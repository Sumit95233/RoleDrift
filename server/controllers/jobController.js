import { getOrCreateDefaultUser } from "./resumeController.js";
import { REGION_CONFIG, computeJobMatchScore, fetchMatchedJobs } from "../services/jobFetcher.js";

export const getMatchedJobs = async (req, res, next) => {
  try {
    const user = await getOrCreateDefaultUser();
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
    const refresh = req.query.refresh === "true";

    const result = await fetchMatchedJobs({
      query,
      region,
      location,
      remoteOnly,
      postedWithin,
      sort,
      source,
      refresh,
      resumeText: user.originalResume?.rawText || "",
      userSkills: user.skills || [],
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
    const user = await getOrCreateDefaultUser();
    const { title = "", description = "", tags = [], query = "" } = req.body || {};

    if (!title && !description) {
      return res.status(400).json({ error: "Provide a job title or description to score." });
    }

    const matchScore = computeJobMatchScore(
      { title, description, tags },
      user.originalResume?.rawText || "",
      user.skills || [],
      query
    );

    res.json({ matchScore });
  } catch (err) {
    next(err);
  }
};