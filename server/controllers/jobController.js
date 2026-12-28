import { getDbEngine, getOrCreateDefaultUser } from "../config/store.js";
import { REGION_CONFIG, computeJobMatchDetails, fetchMatchedJobs } from "../services/jobFetcher.js";

const getSafeUser = async () => {
  if (getDbEngine() === "unconfigured") return { targetRole: "", skills: [], originalResume: {}, preferences: {} };
  try {
    return await getOrCreateDefaultUser();
  } catch {
    return { targetRole: "", skills: [], originalResume: {}, preferences: {} };
  }
};

export const getMatchedJobs = async (req, res, next) => {
  try {
    const user = await getSafeUser();
    const query =
      req.query.query !== undefined
        ? String(req.query.query).trim()
        : (user.targetRole || user.preferences?.jobKeywords?.[0] || "").trim();
    const region = String(req.query.region || "all").toLowerCase();
    const location = String(req.query.location || "").trim();
    const remoteOnly = req.query.remoteOnly === "true";
    const postedWithin = String(req.query.postedWithin || "any").toLowerCase();
    const sort = String(req.query.sort || "newest").toLowerCase();
    const source = String(req.query.source || "free").toLowerCase();
    const minMatch = Math.max(0, Math.min(100, Number(req.query.minMatch) || 0));
    const refresh = req.query.refresh === "true";

    const result = await fetchMatchedJobs({
      query,
      region,
      location,
      remoteOnly,
      postedWithin,
      sort,
      source,
      minMatch,
      refresh,
      resumeText: user.originalResume?.rawText || "",
      userSkills: user.skills || [],
      excludedCompanies: user.preferences?.excludedCompanies || [],
    });

    res.json({
      ...result,
      availableRegions: Object.entries(REGION_CONFIG).map(([value, cfg]) => ({
        value,
        label: cfg.label,
      })),
    });
  } catch (err) {
    next(err);
  }
};

export const matchSingleJob = async (req, res, next) => {
  try {
    const user = await getSafeUser();
    const { title = "", description = "", tags = [], query = "" } = req.body || {};

    if (!title && !description) {
      return res.status(400).json({ error: "Provide a job title or description to score." });
    }

    const details = computeJobMatchDetails(
      { title, description, tags },
      user.originalResume?.rawText || "",
      user.skills || [],
      query
    );

    res.json(details);
  } catch (err) {
    next(err);
  }
};