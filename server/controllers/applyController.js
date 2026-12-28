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

const upsertApplicationRecord = async ({ userId, externalJobId, fields }) => {
  if (externalJobId) {
    const existing = await Application.findOne({ userId, externalJobId });
    if (existing) {
      Object.assign(existing, {
        ...fields,
        logs: [...(existing.logs || []), ...(fields.logs || [])].slice(-40),
        notes: existing.notes || fields.notes || "",
      });
      await existing.save();
      return { record: existing, updated: true };
    }
  }
  const record = await Application.create({ userId, externalJobId: externalJobId || "", ...fields });
  return { record, updated: false };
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
      logs.push(`[${new Date().toISOString()}] ATS tailored: ${originalAtsScore}% -> ${boostedAtsScore}%`);

      if (report.rewrittenResume) {
        try {
          const pdf = await generateBoostedPdf(
            report.rewrittenResume,
            `${job.company || "job"}-${job.title || "role"}`
          );
          boostedPdfPath = pdf.outputPath;
          boostedPdfFilename = pdf.filename;
          logs.push(`[${new Date().toISOString()}] Generated tailored PDF: ${pdf.filename}`);
        } catch (pdfErr) {
          logs.push(`[${new Date().toISOString()}] PDF generation skipped: ${pdfErr.message}`);
        }
      }
    } catch (atsErr) {
      logs.push(`[${new Date().toISOString()}] ATS boost warning: ${atsErr.message}`);
    }
  }

  const minScore = Number(user.preferences?.minAtsScore) || 0;
  if (boostedAtsScore < minScore) {
    logs.push(
      `[${new Date().toISOString()}] Skipped: ATS score (${boostedAtsScore}%) is below minimum threshold (${minScore}%).`
    );
    const { record } = await upsertApplicationRecord({
      userId: user._id,
      externalJobId: job.externalJobId || "",
      fields: {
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
      },
    });
    return record;
  }

  const applyResult = await runAutoApply({
    job,
    user,
    boostedPdfPath,
    autoSubmit: Boolean(user.preferences?.autoSubmit),
  });

  const combinedLogs = [...logs, ...applyResult.logs];

  const { record } = await upsertApplicationRecord({
    userId: user._id,
    externalJobId: job.externalJobId || "",
    fields: {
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
    },
  });
  return record;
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

export const saveTrackedJob = async (req, res, next) => {
  try {
    const user = await getOrCreateDefaultUser();
    const { job } = req.body || {};

    if (!job?.title || !job?.company) {
      return res.status(400).json({ error: "Job object with title and company is required." });
    }

    const existing = job.externalJobId
      ? await Application.findOne({ userId: user._id, externalJobId: job.externalJobId })
      : null;

    if (existing) {
      return res.json({
        application: existing,
        alreadyTracked: true,
        message: `${job.title} at ${job.company} is already in your tracker (${existing.status.replaceAll("_", " ")}).`,
      });
    }

    const application = await Application.create({
      userId: user._id,
      externalJobId: job.externalJobId || "",
      title: job.title.trim(),
      company: job.company.trim(),
      location: job.location || "Remote",
      source: job.source || "manual",
      applyUrl: job.applyUrl || "",
      salary: job.salary || "",
      jobDescription: job.description || "",
      originalAtsScore: Number(job.matchScore) || 0,
      boostedAtsScore: user.latestAtsReport?.boostedScore || Number(job.matchScore) || 0,
      boostedPdfPath: user.latestAtsReport?.boostedPdfPath || "",
      boostedPdfFilename: user.latestAtsReport?.boostedPdfFilename || "",
      status: "queued",
      logs: [`[${new Date().toISOString()}] Saved to tracker from Job Radar.`],
    });

    res.status(201).json({
      application,
      alreadyTracked: false,
      message: `Saved "${application.title}" at ${application.company} to tracker.`,
    });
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
    res.status(201).json({
      application,
      message: `Application updated — status: ${application.status.replaceAll("_", " ")}.`,
    });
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

    res.status(201).json({ processed: results.length, applications: results });
  } catch (err) {
    next(err);
  }
};

export const updateApplication = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid application ID." });
    }

    const user = await getOrCreateDefaultUser();
    const existing = await Application.findOne({ _id: req.params.id, userId: user._id });
    if (!existing) {
      return res.status(404).json({ error: "Application not found." });
    }

    if (typeof req.body?.status === "string") {
      existing.status = req.body.status;
      if (req.body.status === "applied" && !existing.appliedAt) {
        existing.appliedAt = new Date();
      }
    }
    if (typeof req.body?.notes === "string") {
      existing.notes = req.body.notes.slice(0, 2000);
    }

    await existing.save();
    res.json({ application: existing });
  } catch (err) {
    next(err);
  }
};

export const deleteApplication = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid application ID." });
    }

    const user = await getOrCreateDefaultUser();
    const deleted = await Application.findOneAndDelete({ _id: req.params.id, userId: user._id });
    if (!deleted) {
      return res.status(404).json({ error: "Application not found." });
    }

    res.json({ message: "Application removed." });
  } catch (err) {
    next(err);
  }
};