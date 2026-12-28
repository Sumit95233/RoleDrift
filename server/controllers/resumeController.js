import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import User from "../models/User.js";
import { extractTextFromFile } from "../services/pdfParser.js";
import { analyzeAndBoostResume, computeAtsCacheKey } from "../services/atsEngine.js";
import { buildResumeHtml, generateBoostedPdf } from "../services/pdfGenerator.js";
import { generateCoverLetter, generateInterviewPrep } from "../services/careerCopilot.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, "..", "uploads");

export const getOrCreateDefaultUser = async () => {
  let user = await User.findOne({ workspaceKey: "default" });
  if (!user) {
    user = await User.create({ workspaceKey: "default" });
  }
  return user;
};

const toPublicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  location: user.location,
  linkedinUrl: user.linkedinUrl,
  portfolioUrl: user.portfolioUrl,
  targetRole: user.targetRole,
  yearsOfExperience: user.yearsOfExperience,
  skills: user.skills,
  originalResume: {
    filename: user.originalResume?.filename || "",
    originalName: user.originalResume?.originalName || "",
    mimeType: user.originalResume?.mimeType || "",
    uploadedAt: user.originalResume?.uploadedAt || null,
    textPreview: (user.originalResume?.rawText || "").slice(0, 2500),
    charCount: (user.originalResume?.rawText || "").length,
    hasResume: Boolean(user.originalResume?.rawText),
  },
  latestAtsReport: user.latestAtsReport || null,
  preferences: user.preferences,
  credentials: {
    linkedinEmail: user.credentials?.linkedinEmail || "",
    indeedEmail: user.credentials?.indeedEmail || "",
    naukriEmail: user.credentials?.naukriEmail || "",
    hasLinkedInSecret: Boolean(user.credentials?.hasLinkedInSecret),
    hasIndeedSecret: Boolean(user.credentials?.hasIndeedSecret),
  },
});


const MAX_CACHE_ENTRIES = 12;

const readCachedReport = (user, key) => {
  const cache = user.atsCache && typeof user.atsCache === "object" ? user.atsCache : {};
  const entry = cache[key];
  return entry && typeof entry === "object" && entry.originalScore !== undefined ? entry : null;
};

const writeCachedReport = (user, key, report) => {
  const prev = user.atsCache && typeof user.atsCache === "object" ? { ...user.atsCache } : {};
  prev[key] = { ...report, updatedAt: new Date() };
  const keys = Object.keys(prev);
  if (keys.length > MAX_CACHE_ENTRIES) {
    keys
      .sort((a, b) => new Date(prev[a]?.updatedAt || 0) - new Date(prev[b]?.updatedAt || 0))
      .slice(0, keys.length - MAX_CACHE_ENTRIES)
      .forEach((oldKey) => delete prev[oldKey]);
  }
  user.atsCache = prev;
  user.markModified("atsCache");
};

const safeUnlink = (filePath) => {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {
    // Ignore cleanup errors.
  }
};

export const getProfile = async (_req, res, next) => {
  try {
    const user = await getOrCreateDefaultUser();
    res.json({ user: toPublicUser(user) });
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const user = await getOrCreateDefaultUser();
    const {
      name,
      email,
      phone,
      location,
      linkedinUrl,
      portfolioUrl,
      targetRole,
      yearsOfExperience,
      skills,
      preferences,
      credentials,
    } = req.body || {};

    if (typeof name === "string") user.name = name.trim();
    if (typeof email === "string") user.email = email.trim();
    if (typeof phone === "string") user.phone = phone.trim();
    if (typeof location === "string") user.location = location.trim();
    if (typeof linkedinUrl === "string") user.linkedinUrl = linkedinUrl.trim();
    if (typeof portfolioUrl === "string") user.portfolioUrl = portfolioUrl.trim();
    if (typeof targetRole === "string") user.targetRole = targetRole.trim();
    if (yearsOfExperience !== undefined) user.yearsOfExperience = Math.max(0, Number(yearsOfExperience) || 0);
    if (Array.isArray(skills)) {
      user.skills = skills.map((s) => String(s).trim()).filter(Boolean);
    }

    if (preferences && typeof preferences === "object") {
      user.preferences = {
        ...user.preferences.toObject(),
        ...(typeof preferences.autoApplyEnabled === "boolean"
          ? { autoApplyEnabled: preferences.autoApplyEnabled }
          : {}),
        ...(typeof preferences.autoSubmit === "boolean"
          ? { autoSubmit: preferences.autoSubmit }
          : {}),
        ...(preferences.minAtsScore !== undefined
          ? { minAtsScore: Math.max(0, Math.min(100, Number(preferences.minAtsScore) || 0)) }
          : {}),
        ...(preferences.maxApplicationsPerDay !== undefined
          ? {
              maxApplicationsPerDay: Math.max(
                1,
                Math.min(100, Number(preferences.maxApplicationsPerDay) || 10)
              ),
            }
          : {}),
        ...(typeof preferences.remoteOnly === "boolean"
          ? { remoteOnly: preferences.remoteOnly }
          : {}),
        ...(Array.isArray(preferences.preferredLocations)
          ? { preferredLocations: preferences.preferredLocations.map((v) => String(v).trim()).filter(Boolean) }
          : {}),
        ...(Array.isArray(preferences.jobKeywords)
          ? { jobKeywords: preferences.jobKeywords.map((v) => String(v).trim()).filter(Boolean) }
          : {}),
        ...(Array.isArray(preferences.excludedCompanies)
          ? { excludedCompanies: preferences.excludedCompanies.map((v) => String(v).trim()).filter(Boolean) }
          : {}),
      };
    }

    if (credentials && typeof credentials === "object") {
      if (typeof credentials.linkedinEmail === "string") user.credentials.linkedinEmail = credentials.linkedinEmail.trim();
      if (typeof credentials.indeedEmail === "string") user.credentials.indeedEmail = credentials.indeedEmail.trim();
      if (typeof credentials.naukriEmail === "string") user.credentials.naukriEmail = credentials.naukriEmail.trim();
      if (typeof credentials.hasLinkedInSecret === "boolean") user.credentials.hasLinkedInSecret = credentials.hasLinkedInSecret;
      if (typeof credentials.hasIndeedSecret === "boolean") user.credentials.hasIndeedSecret = credentials.hasIndeedSecret;
    }

    await user.save();
    res.json({ user: toPublicUser(user), message: "Settings saved." });
  } catch (err) {
    next(err);
  }
};

export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Please attach a PDF, DOCX, or TXT resume file." });
    }

    let rawText = "";
    try {
      rawText = await extractTextFromFile(req.file.path, req.file.originalname);
    } catch (parseErr) {
      safeUnlink(req.file.path);
      parseErr.status = 400;
      throw parseErr;
    }

    const user = await getOrCreateDefaultUser();
    const targetRole = (req.body?.targetRole || user.targetRole || "").trim();
    const jobDescription = (req.body?.jobDescription || "").trim();

    user.originalResume = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      rawText,
      uploadedAt: new Date(),
    };
    if (targetRole) user.targetRole = targetRole;

    const cacheKey = computeAtsCacheKey({
      resumeText: rawText,
      targetRole,
      jobDescription,
      userProfile: user,
      mode: "check",
    });
    let atsReport = readCachedReport(user, cacheKey);
    const cacheHit = Boolean(atsReport);
    if (!atsReport) {
      atsReport = await analyzeAndBoostResume({
        resumeText: rawText,
        targetRole,
        jobDescription,
        userProfile: user,
        mode: "check",
      });
      if (!atsReport.usedFallback) writeCachedReport(user, cacheKey, atsReport);
    }

    user.latestAtsReport = {
      ...atsReport,
      boostedPdfPath: "",
      boostedPdfFilename: "",
    };
    await user.save();

    res.json({
      user: toPublicUser(user),
      atsReport: user.latestAtsReport,
      parsedTextPreview: rawText.slice(0, 2500),
      cacheHit,
      message: cacheHit ? "Same resume detected — restored exact deterministic ATS score." : "Resume uploaded and analyzed.",
    });
  } catch (err) {
    next(err);
  }
};

export const boostResume = async (req, res, next) => {
  try {
    const user = await getOrCreateDefaultUser();
    const rawText = user.originalResume?.rawText;

    if (!rawText) {
      return res.status(400).json({ error: "Upload a resume before running ATS boost." });
    }

    const targetRole = (req.body?.targetRole || user.targetRole || "").trim();
    const jobDescription = (req.body?.jobDescription || "").trim();
    const label = req.body?.company
      ? `resume-${req.body.company}-${targetRole || "role"}`
      : `resume-${targetRole || "boosted"}`;

    if (targetRole && req.body?.targetRole) {
      user.targetRole = targetRole;
    }
    if (typeof req.body?.linkedinUrl === "string" && req.body.linkedinUrl.trim()) {
      user.linkedinUrl = req.body.linkedinUrl.trim();
    }
    if (typeof req.body?.portfolioUrl === "string" && req.body.portfolioUrl.trim()) {
      user.portfolioUrl = req.body.portfolioUrl.trim();
    }
    const verifiedSkills = Array.isArray(req.body?.verifiedSkills)
      ? req.body.verifiedSkills.map((v) => String(v).trim()).filter(Boolean)
      : [];
    const verifiedAchievements = Array.isArray(req.body?.verifiedAchievements)
      ? req.body.verifiedAchievements.map((v) => String(v).trim()).filter(Boolean)
      : [];
    if (verifiedSkills.length > 0) {
      const merged = Array.from(new Set([...(user.skills || []), ...verifiedSkills]));
      user.skills = merged;
    }

    const cacheKey = computeAtsCacheKey({
      resumeText: rawText,
      targetRole,
      jobDescription,
      userProfile: user,
      verifiedSkills,
      verifiedAchievements,
      mode: "boost",
    });
    let atsReport = readCachedReport(user, cacheKey);
    const cacheHit = Boolean(atsReport);
    if (!atsReport) {
      atsReport = await analyzeAndBoostResume({
        resumeText: rawText,
        targetRole,
        jobDescription,
        userProfile: user,
        verifiedSkills,
        verifiedAchievements,
        mode: "boost",
      });
      if (!atsReport.usedFallback) writeCachedReport(user, cacheKey, atsReport);
    }

    let boostedPdfPath = "";
    let boostedPdfFilename = "";
    let pdfWarning = "";

    if (atsReport.rewrittenResume) {
      try {
        const pdfResult = await generateBoostedPdf(atsReport.rewrittenResume, label);
        boostedPdfPath = pdfResult.outputPath;
        boostedPdfFilename = pdfResult.filename;
      } catch (err) {
        pdfWarning = err.message;
      }
    }

    user.latestAtsReport = {
      ...atsReport,
      boostedPdfPath,
      boostedPdfFilename,
    };
    await user.save();

    res.json({
      user: toPublicUser(user),
      atsReport: user.latestAtsReport,
      boostedPdfUrl: boostedPdfFilename ? `/api/resume/download/${boostedPdfFilename}` : "",
      cacheHit,
      pdfWarning,
      message: pdfWarning
        ? "Resume tailored, but PDF export needs Chrome/Edge or Playwright Chromium."
        : "Resume tailored and ATS-safe PDF exported.",
    });
  } catch (err) {
    next(err);
  }
};

export const previewBoostedResume = async (_req, res, next) => {
  try {
    const user = await getOrCreateDefaultUser();
    const rewritten = user.latestAtsReport?.rewrittenResume;
    if (!rewritten) {
      return res.status(404).send("<html><body style='font-family:sans-serif;padding:32px;color:#5c5b56'>No tailored resume generated yet. Upload a resume and click Boost &amp; Export PDF.</body></html>");
    }
    const html = buildResumeHtml(rewritten, { preview: true });
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(html);
  } catch (err) {
    next(err);
  }
};

export const downloadBoostedResume = (req, res) => {
  const safeName = path.basename(req.params.filename || "");
  if (!safeName || !safeName.toLowerCase().endsWith(".pdf")) {
    return res.status(400).json({ error: "Invalid filename." });
  }

  const resolved = path.resolve(uploadsDir, safeName);
  if (!resolved.startsWith(uploadsDir + path.sep) || !fs.existsSync(resolved)) {
    return res.status(404).json({ error: "Requested PDF not found." });
  }

  if (req.query.inline === "true") {
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
    return res.sendFile(resolved);
  }

  return res.download(resolved, safeName);
};

export const createCoverLetter = async (req, res, next) => {
  try {
    const user = await getOrCreateDefaultUser();
    const rawText = user.originalResume?.rawText || "";
    if (!rawText) {
      return res.status(400).json({ error: "Upload a resume before generating a cover letter." });
    }
    const result = await generateCoverLetter({
      resumeText: rawText,
      targetRole: (req.body?.targetRole || user.targetRole || "").trim(),
      company: (req.body?.company || "").trim(),
      jobDescription: (req.body?.jobDescription || "").trim(),
      tone: ["sharp", "warm", "executive"].includes(req.body?.tone) ? req.body.tone : "sharp",
      userProfile: user,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const createInterviewPrep = async (req, res, next) => {
  try {
    const user = await getOrCreateDefaultUser();
    const rawText = user.originalResume?.rawText || "";
    if (!rawText) {
      return res.status(400).json({ error: "Upload a resume before generating interview questions." });
    }
    const result = await generateInterviewPrep({
      resumeText: rawText,
      targetRole: (req.body?.targetRole || user.targetRole || "").trim(),
      jobDescription: (req.body?.jobDescription || "").trim(),
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
};