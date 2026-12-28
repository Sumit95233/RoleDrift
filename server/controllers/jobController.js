import { getOrCreateDefaultUser } from "./resumeController.js";
import { computeJobMatchScore, fetchMatchedJobs } from "../services/jobFetcher.js";

export const getMatchedJobs = async (req, res, next) => {
  try {
    const user = await getOrCreateDefaultUser();
    const query =
      (req.query.query || user.targetRole || user.preferences?.jobKeywords?.[0] || "Software Engineer").trim();
    const location = (req.query.location || user.preferences?.preferredLocations?.[0] || "").trim();
    const remoteOnly =
      req.query.remoteOnly !== undefined
        ? req.query.remoteOnly === "true"
        : Boolean(user.preferences?.remoteOnly);
    const source = (req.query.source || "free").toLowerCase();
    const refresh = req.query.refresh === "true";

    const result = await fetchMatchedJobs({
      query,
      location: remoteOnly ? "" : location,
      remoteOnly,
      source,
      refresh,
      resumeText: user.originalResume?.rawText || "",
      userSkills: user.skills || [],
    });

    res.json(result);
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