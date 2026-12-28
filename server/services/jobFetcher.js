import axios from "axios";

const DEFAULT_CACHE_TTL_MS = Number(process.env.FREE_JOBS_CACHE_TTL_MS) || 5 * 60 * 1000;
const HTTP_TIMEOUT_MS = 15000;
const HEADERS = {
  "User-Agent": "JobPilotAI/1.0 (personal job tracker)",
  Accept: "application/json",
};

const responseCache = new Map();

const SAMPLE_JOBS = [
  {
    externalJobId: "sample-1",
    title: "Full Stack Engineer (React / Node.js)",
    company: "Sample Tech Labs",
    location: "Remote",
    remote: true,
    salary: "Competitive",
    postedAt: new Date().toISOString(),
    source: "sample",
    applyUrl: "https://example.com/jobs/full-stack-engineer",
    tags: ["react", "node.js", "express", "mongodb"],
    description:
      "Build responsive React + Tailwind CSS interfaces and scalable Node.js, Express, and MongoDB APIs.",
  },
];

const stripHtml = (html = "") =>
  String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6])>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();

const toIsoDate = (val) => {
  if (!val) return new Date().toISOString();
  if (typeof val === "number") {
    const ms = val < 1e12 ? val * 1000 : val;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  }
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
};

const formatSalaryRange = (min, max, currency = "") => {
  if (!min && !max) return "";
  const cur = currency ? `${currency} ` : "";
  if (min && max) return `${cur}${Math.round(Number(min)).toLocaleString()}-${Math.round(Number(max)).toLocaleString()}`;
  return `${cur}${Math.round(Number(min || max)).toLocaleString()}`;
};

const extractQueryTerms = (query = "") =>
  query
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !new Set(["the", "and", "for", "job", "jobs", "role", "developer", "engineer"]).has(t));

export const computeJobMatchScore = (job, resumeText = "", userSkills = [], query = "") => {
  const tagsText = Array.isArray(job.tags) ? job.tags.join(" ") : "";
  const haystack = `${job.title} ${tagsText} ${job.description}`.toLowerCase();

  const resumeTerms =
    resumeText
      .toLowerCase()
      .match(/\b(react|node\.?js|express|mongodb|javascript|typescript|tailwind|vite|python|sql|postgres|docker|aws|kubernetes|git|api|next\.?js|playwright|redis|graphql|java|go|golang|c\+\+|django|flask|fastapi|vue|angular|flutter)\b/g) || [];

  const queryTerms = extractQueryTerms(query);
  const skillPool = new Set(
    [...userSkills.map((s) => s.toLowerCase().trim()), ...resumeTerms].filter(Boolean)
  );

  let skillScore = 50;
  if (skillPool.size > 0) {
    let hits = 0;
    for (const term of skillPool) {
      if (haystack.includes(term)) hits += 1;
    }
    skillScore = 40 + (hits / Math.min(skillPool.size, 8)) * 55;
  }

  let queryBonus = 0;
  if (queryTerms.length > 0) {
    const qHits = queryTerms.filter((t) => haystack.includes(t)).length;
    queryBonus = (qHits / queryTerms.length) * 18;
    if (job.title.toLowerCase().includes(query.toLowerCase().trim())) {
      queryBonus += 8;
    }
  }

  return Math.max(35, Math.min(98, Math.round(skillScore * 0.8 + queryBonus)));
};

const fetchFromRemotive = async ({ query }) => {
  const params = { limit: 40 };
  if (query && query.trim().length <= 40) {
    params.search = query.trim();
  }
  const { data } = await axios.get("https://remotive.com/api/remote-jobs", {
    params,
    headers: HEADERS,
    timeout: HTTP_TIMEOUT_MS,
  });

  return (data?.jobs || []).map((item) => ({
    externalJobId: `remotive-${item.id}`,
    title: item.title || "Untitled Role",
    company: item.company_name || "Unknown Company",
    location: item.candidate_required_location || "Remote (Worldwide)",
    remote: true,
    salary: item.salary || "",
    postedAt: toIsoDate(item.publication_date),
    source: "remotive",
    applyUrl: item.url || "",
    tags: Array.isArray(item.tags) ? item.tags.slice(0, 8) : [],
    description: stripHtml(item.description).slice(0, 2200),
  }));
};

const fetchFromArbeitnow = async () => {
  const { data } = await axios.get("https://www.arbeitnow.com/api/job-board-api", {
    params: { page: 1 },
    headers: HEADERS,
    timeout: HTTP_TIMEOUT_MS,
  });

  return (data?.data || []).map((item) => ({
    externalJobId: `arbeitnow-${item.slug}`,
    title: item.title || "Untitled Role",
    company: item.company_name || "Unknown Company",
    location: item.location || (item.remote ? "Remote" : "Unspecified"),
    remote: Boolean(item.remote),
    salary: "",
    postedAt: toIsoDate(item.created_at),
    source: "arbeitnow",
    applyUrl: item.url || "",
    tags: Array.isArray(item.tags) ? item.tags.slice(0, 8) : [],
    description: stripHtml(item.description).slice(0, 2200),
  }));
};

const fetchFromJobicy = async ({ query }) => {
  const params = { count: 40 };
  const q = query.trim();
  // Use single short keyword as Jobicy tag when applicable.
  if (q && !q.includes(" ") && /^[a-z0-9+#.-]{2,20}$/i.test(q)) {
    params.tag = q.toLowerCase();
  }

  const { data } = await axios.get("https://jobicy.com/api/jobs", {
    params,
    headers: HEADERS,
    timeout: HTTP_TIMEOUT_MS,
  });

  return (data?.jobs || []).map((item) => ({
    externalJobId: `jobicy-${item.id}`,
    title: item.jobTitle || "Untitled Role",
    company: item.companyName || "Unknown Company",
    location: item.jobGeo || "Remote",
    remote: true,
    salary: formatSalaryRange(item.annualSalaryMin, item.annualSalaryMax, item.salaryCurrency),
    postedAt: toIsoDate(item.pubDate),
    source: "jobicy",
    applyUrl: item.url || "",
    tags: Array.isArray(item.jobIndustry) ? item.jobIndustry.slice(0, 6) : [],
    description: stripHtml(item.jobDescription || item.jobExcerpt).slice(0, 2200),
  }));
};

const fetchFromHimalayas = async () => {
  const { data } = await axios.get("https://himalayas.app/jobs/api", {
    params: { limit: 40 },
    headers: HEADERS,
    timeout: HTTP_TIMEOUT_MS,
  });

  return (data?.jobs || []).map((item) => {
    const restrictions = Array.isArray(item.locationRestrictions) ? item.locationRestrictions : [];
    const location = restrictions.length > 0 ? `Remote (${restrictions.slice(0, 3).join(", ")})` : "Remote (Worldwide)";
    return {
      externalJobId: `himalayas-${item.guid || item.applicationLink || Math.random()}`,
      title: item.title || "Untitled Role",
      company: item.companyName || "Unknown Company",
      location,
      remote: true,
      salary: formatSalaryRange(item.minSalary, item.maxSalary, item.currency),
      postedAt: toIsoDate(item.pubDate),
      source: "himalayas",
      applyUrl: item.applicationLink || "",
      tags: Array.isArray(item.categories) ? item.categories.slice(0, 8) : [],
      description: stripHtml(item.description || item.excerpt).slice(0, 2200),
    };
  });
};

const fetchFromRapidApi = async ({ query, location, remoteOnly }) => {
  const apiKey = process.env.RAPIDAPI_KEY;
  const host = process.env.RAPIDAPI_HOST || "jsearch.p.rapidapi.com";
  if (!apiKey || apiKey === "your_rapidapi_key_here") return null;

  const { data } = await axios.get(`https://${host}/search`, {
    params: {
      query: `${query} ${location}`.trim(),
      page: "1",
      num_pages: "1",
      remote_jobs_only: remoteOnly ? "true" : "false",
      date_posted: "week",
    },
    headers: { "X-RapidAPI-Key": apiKey, "X-RapidAPI-Host": host },
    timeout: 20000,
  });

  return (data?.data || []).map((item) => ({
    externalJobId: `rapidapi-${item.job_id || Math.random()}`,
    title: item.job_title || "Untitled Role",
    company: item.employer_name || "Unknown Company",
    location:
      item.job_city || item.job_country
        ? [item.job_city, item.job_country].filter(Boolean).join(", ")
        : item.job_is_remote
          ? "Remote"
          : "Unspecified",
    remote: Boolean(item.job_is_remote),
    salary: formatSalaryRange(item.job_min_salary, item.job_max_salary, item.job_salary_currency),
    postedAt: toIsoDate(item.job_posted_at_datetime_utc),
    source: "rapidapi",
    applyUrl: item.job_apply_link || item.job_google_link || "",
    tags: [],
    description: stripHtml(item.job_description).slice(0, 2200),
  }));
};

const fetchFromAdzuna = async ({ query, location }) => {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  const country = process.env.ADZUNA_COUNTRY || "in";
  if (!appId || !appKey) return null;

  const { data } = await axios.get(
    `https://api.adzuna.com/v1/api/jobs/${encodeURIComponent(country)}/search/1`,
    {
      params: { app_id: appId, app_key: appKey, results_per_page: 25, what: query, where: location, sort_by: "date" },
      timeout: 20000,
    }
  );

  return (data?.results || []).map((item) => ({
    externalJobId: `adzuna-${item.id || Math.random()}`,
    title: item.title || "Untitled Role",
    company: item.company?.display_name || "Unknown Company",
    location: item.location?.display_name || "Unspecified",
    remote: /remote/i.test(`${item.title} ${item.location?.display_name}`),
    salary: formatSalaryRange(item.salary_min, item.salary_max),
    postedAt: toIsoDate(item.created),
    source: "adzuna",
    applyUrl: item.redirect_url || "",
    tags: [],
    description: stripHtml(item.description).slice(0, 2200),
  }));
};

const FREE_PROVIDERS = {
  remotive: fetchFromRemotive,
  arbeitnow: fetchFromArbeitnow,
  jobicy: fetchFromJobicy,
  himalayas: fetchFromHimalayas,
};

const deduplicateJobs = (jobs) => {
  const seen = new Set();
  const unique = [];
  for (const job of jobs) {
    const key = `${job.title.toLowerCase().trim()}|${job.company.toLowerCase().trim()}`;
    const urlKey = job.applyUrl ? job.applyUrl.toLowerCase().trim() : "";
    if (seen.has(key) || (urlKey && seen.has(urlKey))) continue;
    seen.add(key);
    if (urlKey) seen.add(urlKey);
    unique.push(job);
  }
  return unique;
};

const filterJobs = (jobs, { query, location, remoteOnly }) => {
  const qLower = query.toLowerCase().trim();
  const qTerms = extractQueryTerms(query);
  const locLower = location.toLowerCase().trim();

  let list = jobs.filter((job) => (remoteOnly ? job.remote : true));

  if (locLower && !remoteOnly) {
    const byLoc = list.filter((job) => {
      const loc = `${job.location}`.toLowerCase();
      return loc.includes(locLower) || (locLower === "remote" && job.remote) || /worldwide|anywhere/i.test(loc);
    });
    if (byLoc.length > 0) list = byLoc;
  }

  if (qLower) {
    const strict = list.filter((job) => {
      const hay = `${job.title} ${(job.tags || []).join(" ")} ${job.description}`.toLowerCase();
      if (hay.includes(qLower)) return true;
      return qTerms.length > 0 && qTerms.some((term) => hay.includes(term));
    });
    if (strict.length > 0) return { filtered: strict, relaxed: false };
  }

  return { filtered: list, relaxed: Boolean(qLower) };
};

export const fetchMatchedJobs = async ({
  query = "Software Engineer",
  location = "",
  remoteOnly = false,
  source = "free",
  refresh = false,
  resumeText = "",
  userSkills = [],
}) => {
  const normalizedSource = ["free", "auto", "all"].includes(source) ? "free" : source;
  const cacheKey = `${normalizedSource}|${query.toLowerCase().trim()}|${location.toLowerCase().trim()}|${remoteOnly}`;

  if (!refresh && responseCache.has(cacheKey)) {
    const cached = responseCache.get(cacheKey);
    if (Date.now() - cached.savedAt < DEFAULT_CACHE_TTL_MS) {
      const jobs = cached.rawJobs
        .map((job) => ({ ...job, matchScore: computeJobMatchScore(job, resumeText, userSkills, query) }))
        .sort((a, b) => b.matchScore - a.matchScore);
      return {
        ...cached.meta,
        jobs,
        cached: true,
      };
    }
  }

  let collected = [];
  const activeSources = [];
  const warnings = [];

  if (normalizedSource === "free") {
    const entries = Object.entries(FREE_PROVIDERS);
    const settled = await Promise.allSettled(
      entries.map(([name, fn]) => fn({ query, location, remoteOnly }).then((items) => ({ name, items })))
    );

    for (let i = 0; i < settled.length; i += 1) {
      const result = settled[i];
      const providerName = entries[i][0];
      if (result.status === "fulfilled" && Array.isArray(result.value.items) && result.value.items.length > 0) {
        activeSources.push(providerName);
        collected.push(...result.value.items);
      } else if (result.status === "rejected") {
        warnings.push(`${providerName}: ${result.reason?.message || "unavailable"}`);
      }
    }
  } else if (FREE_PROVIDERS[normalizedSource]) {
    try {
      const items = await FREE_PROVIDERS[normalizedSource]({ query, location, remoteOnly });
      activeSources.push(normalizedSource);
      collected = items;
    } catch (err) {
      warnings.push(`${normalizedSource}: ${err.message}`);
    }
  } else if (normalizedSource === "rapidapi") {
    try {
      const items = await fetchFromRapidApi({ query, location, remoteOnly });
      if (items) {
        activeSources.push("rapidapi");
        collected = items;
      } else {
        warnings.push("RAPIDAPI_KEY is not set in server/.env (optional — switch to All Free Sources).");
      }
    } catch (err) {
      warnings.push(`rapidapi: ${err.message}`);
    }
  } else if (normalizedSource === "adzuna") {
    try {
      const items = await fetchFromAdzuna({ query, location });
      if (items) {
        activeSources.push("adzuna");
        collected = items;
      } else {
        warnings.push("ADZUNA_APP_ID / ADZUNA_APP_KEY not set in server/.env (optional — switch to All Free Sources).");
      }
    } catch (err) {
      warnings.push(`adzuna: ${err.message}`);
    }
  }

  const isSample = collected.length === 0;
  const deduped = isSample ? SAMPLE_JOBS : deduplicateJobs(collected);
  const { filtered, relaxed } = isSample
    ? { filtered: deduped, relaxed: false }
    : filterJobs(deduped, { query, location, remoteOnly });

  const trimmed = filtered.slice(0, 50);

  const meta = {
    source: activeSources.length > 0 ? activeSources.join(", ") : isSample ? "sample" : normalizedSource,
    sources: activeSources,
    isSample,
    cached: false,
    message: isSample
      ? `Live free feeds returned no jobs (${warnings.join("; ") || "network unavailable"}). Showing sample preview.`
      : relaxed
        ? `Fetched ${trimmed.length} live free jobs from ${activeSources.join(", ")} (no exact match for "${query}", showing closest listings).`
        : `Fetched ${trimmed.length} live free jobs from ${activeSources.join(", ")} — no API key required.`,
  };

  if (!isSample) {
    responseCache.set(cacheKey, { rawJobs: trimmed, meta, savedAt: Date.now() });
  }

  const jobs = trimmed
    .map((job) => ({ ...job, matchScore: computeJobMatchScore(job, resumeText, userSkills, query) }))
    .sort((a, b) => b.matchScore - a.matchScore);

  return { ...meta, jobs };
};