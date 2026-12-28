import mongoose from "mongoose";
import Application from "../models/Application.js";
import { getOrCreateDefaultUser } from "./resumeController.js";
import { analyzeAndBoostResume } from "../services/atsEngine.js";
import { generateBoostedPdf } from "../services/pdfGenerator.js";
import { runAutoApply } from "../services/autoApplier.js";

const buildStats = (applications) => {
  const stats = {
    total: applications.length,
    applied: 0,
    queued: 0,
    requires_manual_action: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
    skipped: 0,
    failed: 0,
  };
  for (const app of applications) {
    if (stats[app.status] !== undefined) stats[app.status] += 1;
  }
  return stats;
};

const processSingleApplication = async ({ user, job, boostBeforeApply = true }) => {
  const logs = [];
  let originalAtsScore = Number(job.matchScore) || user.latestAtsReport?.originalScore || 0;
  let boostedAtsScore = user.latestAtsReport?.boostedScore || originalAtsScore;
  let boostedPdfPath = user.latestAtsReport?.boostedPdfPath || "";
  let boostedPdfFilename = user.latestAtsReport?.boostedPdfFilename || "";

  if (boostBeforeApply && user.originalResume?.rawText) {
    try {
      const report = await analyzeAndBoostResume({
        resumeText: user.originalResume.rawText,
        targetRole: job.title,
        jobDescription: job.description || "",
        userProfile: user,
        mode: "boost",
      });
      originalAtsScore = report.originalScore;
      boostedAtsScore = report.boostedScore;
      logs.push(`ATS tailored: ${originalAtsScore}% -> ${boostedAtsScore}%`);

      if (report.rewrittenResume) {
        try {
          const pdf = await generateBoostedPdf(
            report.rewrittenResume,
            `${job.company || "job"}-${job.title || "role"}`
          );
          boostedPdfPath = pdf.outputPath;
          boostedPdfFilename = pdf.filename;
          logs.push(`Generated tailored PDF: ${pdf.filename}`);
        } catch (pdfErr) {
          logs.push(`PDF generation skipped: ${pdfErr.message}`);
        }
      }
    } catch (atsErr) {
      logs.push(`ATS boost warning: ${atsErr.message}`);
    }
  }

  const minScore = Number(user.preferences?.minAtsScore) || 0;
  if (boostedAtsScore < minScore) {
    logs.push(`Skipped because ATS score (${boostedAtsScore}%) is below threshold (${minScore}%).`);
    return Application.create({
      userId: user._id,
      externalJobId: job.externalJobId || "",
      title: job.title || "Untitled Role",
      company: job.company || "Unknown Company",
      location: job.location || "Remote",
      source: job.source || "manual",
      applyUrl: job.applyUrl || "",
      salary: job.salary || "",
      jobDescription: job.description || "",
      originalAtsScore,
      boostedAtsScore,
      boostedPdfPath,
      boostedPdfFilename,
      status: "skipped",
      logs,
    });
  }

  const applyResult = await runAutoApply({
    job,
    user,
    boostedPdfPath,
    autoSubmit: Boolean(user.preferences?.autoSubmit),
  });

  const combinedLogs = [...logs, ...applyResult.logs];

  return Application.create({
    userId: user._id,
    externalJobId: job.externalJobId || "",
    title: job.title || "Untitled Role",
    company: job.company || "Unknown Company",
    location: job.location || "Remote",
    source: job.source || "manual",
    applyUrl: job.applyUrl || "",
    salary: job.salary || "",
    jobDescription: job.description || "",
    originalAtsScore,
    boostedAtsScore,
    boostedPdfPath,
    boostedPdfFilename,
    status: applyResult.status,
    logs: combinedLogs,
    appliedAt: applyResult.status === "applied" ? new Date() : null,
  });
};

export const getApplicationLogs = async (_req, res, next) => {
  try {
    const user = await getOrCreateDefaultUser();
    const applications = await Application.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    res.json({ applications, stats: buildStats(applications) });
  } catch (err) {
    next(err);
  }
};

export const triggerAutoApply = async (req, res, next) => {
  try {
    const user = await getOrCreateDefaultUser();
    const { job, boostBeforeApply = true } = req.body || {};

    if (!job?.title || !job?.company) {
      return res.status(400).json({ error: "Job object with title and company is required." });
    }

    const application = await processSingleApplication({ user, job, boostBeforeApply });
    res.status(201).json({ application, message: `Application status: ${application.status}` });
  } catch (err) {
    next(err);
  }
};

export const triggerBatchApply = async (req, res, next) => {
  try {
    const user = await getOrCreateDefaultUser();
    const jobs = Array.isArray(req.body?.jobs) ? req.body.jobs : [];
    const boostBeforeApply = req.body?.boostBeforeApply !== false;

    if (jobs.length === 0) {
      return res.status(400).json({ error: "Provide at least one job in the jobs array." });
    }

    const limit = Math.min(jobs.length, Number(user.preferences?.maxApplicationsPerDay) || 10);
    const results = [];

    for (const job of jobs.slice(0, limit)) {
      if (!job?.title || !job?.company) continue;
      const record = await processSingleApplication({ user, job, boostBeforeApply });
      results.push(record);
    }

    res.status(201).json({
      processed: results.length,
      applications: results,
    });
  } catch (err) {
    next(err);
  }
};

export const updateApplication = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid application ID." });
    }

    const updates = {};
    if (typeof req.body?.status === "string") updates.status = req.body.status;
    if (typeof req.body?.notes === "string") updates.notes = req.body.notes;

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({ error: "Application not found." });
    }

    res.json({ application });
  } catch (err) {
    next(err);
  }
};

export const deleteApplication = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid application ID." });
    }

    const deleted = await Application.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Application not found." });
    }

    res.json({ message: "Application removed." });
  } catch (err) {
    next(err);
  }
};