import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import User from "../models/User.js";
import { extractTextFromFile } from "../services/pdfParser.js";
import { analyzeAndBoostResume } from "../services/atsEngine.js";
import { generateBoostedPdf } from "../services/pdfGenerator.js";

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
    textPreview: (user.originalResume?.rawText || "").slice(0, 600),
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
      if (typeof credentials.linkedinEmail === "string") {
        user.credentials.linkedinEmail = credentials.linkedinEmail.trim();
      }
      if (typeof credentials.indeedEmail === "string") {
        user.credentials.indeedEmail = credentials.indeedEmail.trim();
      }
      if (typeof credentials.naukriEmail === "string") {
        user.credentials.naukriEmail = credentials.naukriEmail.trim();
      }
      if (typeof credentials.hasLinkedInSecret === "boolean") {
        user.credentials.hasLinkedInSecret = credentials.hasLinkedInSecret;
      }
      if (typeof credentials.hasIndeedSecret === "boolean") {
        user.credentials.hasIndeedSecret = credentials.hasIndeedSecret;
      }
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
      return res.status(400).json({ error: "Please attach a PDF or DOCX resume file." });
    }

    const user = await getOrCreateDefaultUser();
    const targetRole = (req.body?.targetRole || user.targetRole || "").trim();
    const jobDescription = (req.body?.jobDescription || "").trim();

    const rawText = await extractTextFromFile(req.file.path, req.file.originalname);

    user.originalResume = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      rawText,
      uploadedAt: new Date(),
    };
    if (targetRole) user.targetRole = targetRole;

    const atsReport = await analyzeAndBoostResume({
      resumeText: rawText,
      targetRole,
      jobDescription,
      userProfile: user,
      mode: "check",
    });

    user.latestAtsReport = {
      ...atsReport,
      boostedPdfPath: "",
      boostedPdfFilename: "",
    };
    await user.save();

    res.json({
      user: toPublicUser(user),
      atsReport: user.latestAtsReport,
      parsedTextPreview: rawText.slice(0, 600),
      message: "Resume uploaded and analyzed.",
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

    const atsReport = await analyzeAndBoostResume({
      resumeText: rawText,
      targetRole,
      jobDescription,
      userProfile: user,
      mode: "boost",
    });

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
      atsReport: user.latestAtsReport,
      boostedPdfUrl: boostedPdfFilename ? `/api/resume/download/${boostedPdfFilename}` : "",
      pdfWarning,
      message: pdfWarning
        ? "Resume boosted, but PDF export needs Playwright Chromium."
        : "Resume boosted and PDF generated.",
    });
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

  return res.download(resolved, safeName);
};