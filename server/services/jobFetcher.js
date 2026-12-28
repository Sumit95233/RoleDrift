import axios from "axios";
import { KNOWN_TECH_TOKENS, extractResumeSkills, matchesKeyword } from "./atsEngine.js";

const DEFAULT_CACHE_TTL_MS = Number(process.env.FREE_JOBS_CACHE_TTL_MS) || 60 * 1000;
const ATS_CACHE_TTL_MS = 3 * 60 * 1000;
const HTTP_TIMEOUT_MS = 12000;
const HEADERS = {
  "User-Agent": "JobPilotAI/1.0 (real-time personal job finder)",
  Accept: "application/json, application/xml, text/xml;q=0.9, */*;q=0.8",
};

// Per-provider cache so switching region/query/freshness/sort is instantaneous.
const providerCache = new Map();

export const REGION_CONFIG = {
  all: { label: "Worldwide (All)", jobicyGeo: "", terms: [] },
  india: {
    label: "India",
    jobicyGeo: "india",
    terms: [
      "india", "indian", "bengaluru", "bangalore", "blr", "gurugram", "gurgaon",
      "noida", "greater noida", "delhi", "new delhi", "ncr", "mumbai", "bombay",
      "navi mumbai", "thane", "hyderabad", "secunderabad", "pune", "chennai",
      "madras", "kolkata", "calcutta", "ahmedabad", "gandhinagar", "surat",
      "vadodara", "jaipur", "indore", "bhopal", "lucknow", "kanpur", "patna",
      "bihar", "chandigarh", "mohali", "panchkula", "kochi", "cochin",
      "thiruvananthapuram", "trivandrum", "coimbatore", "nagpur", "visakhapatnam",
      "vizag", "bhubaneswar", "guwahati", "dehradun", "ranchi", "jharkhand",
      "raipur", "karnataka", "maharashtra", "telangana", "andhra pradesh",
      "tamil nadu", "kerala", "gujarat", "rajasthan", "uttar pradesh",
      "madhya pradesh", "west bengal", "haryana", "punjab", "odisha", "assam",
      "goa", "uttarakhand", "chhattisgarh", "himachal",
    ],
  },
  usa: {
    label: "United States",
    jobicyGeo: "usa",
    terms: [
      "usa", "u.s.", "u.s.a", "united states", "san francisco", "sf", "bay area",
      "new york", "nyc", "brooklyn", "manhattan", "seattle", "austin", "boston",
      "chicago", "los angeles", "san diego", "san jose", "atlanta", "denver",
      "miami", "dallas", "houston", "philadelphia", "phoenix", "washington dc",
      "washington, dc", "d.c.", "portland", "raleigh", "charlotte", "minneapolis",
      "detroit", "california", "texas", "florida", "illinois", "massachusetts",
      "washington", "colorado", "georgia", "virginia", "north carolina",
      "pennsylvania", "ohio", "michigan", "arizona", "oregon", "utah",
      "new jersey", "maryland", "tennessee", "palo alto", "mountain view",
      "redwood city", "sunnyvale", "bellevue", "boulder",
    ],
  },
  uk: {
    label: "United Kingdom",
    jobicyGeo: "uk",
    terms: [
      "united kingdom", "uk", "u.k.", "great britain", "england", "scotland",
      "wales", "northern ireland", "london", "manchester", "birmingham",
      "bristol", "cambridge", "oxford", "edinburgh", "glasgow", "leeds",
      "liverpool", "belfast", "cardiff",
    ],
  },
  canada: {
    label: "Canada",
    jobicyGeo: "canada",
    terms: [
      "canada", "toronto", "vancouver", "montreal", "ottawa", "waterloo",
      "calgary", "edmonton", "winnipeg", "quebec", "ontario",
      "british columbia", "alberta",
    ],
  },
  germany: {
    label: "Germany",
    jobicyGeo: "germany",
    terms: [
      "germany", "deutschland", "berlin", "munich", "münchen", "hamburg",
      "frankfurt", "cologne", "köln", "stuttgart", "düsseldorf", "dusseldorf",
      "leipzig", "dortmund", "bavaria", "nrw", "bundesweit",
    ],
  },
  europe: {
    label: "Europe (All)",
    jobicyGeo: "europe",
    terms: [
      "europe", "eu", "emea", "germany", "berlin", "munich", "uk",
      "united kingdom", "london", "france", "paris", "netherlands", "amsterdam",
      "ireland", "dublin", "spain", "madrid", "barcelona", "poland", "warsaw",
      "sweden", "stockholm", "portugal", "lisbon", "switzerland", "zurich",
      "zürich", "austria", "vienna", "italy", "milan", "belgium", "brussels",
      "denmark", "copenhagen", "finland", "helsinki", "norway", "oslo",
      "czech", "prague", "romania", "bucharest", "hungary", "budapest",
    ],
  },
  apac: {
    label: "APAC (Asia-Pacific)",
    jobicyGeo: "apac",
    terms: [
      "apac", "asia", "india", "bengaluru", "bangalore", "mumbai", "hyderabad",
      "pune", "delhi", "singapore", "japan", "tokyo", "australia", "sydney",
      "melbourne", "philippines", "manila", "malaysia", "kuala lumpur",
      "indonesia", "jakarta", "vietnam", "thailand", "bangkok", "korea", "seoul",
      "taiwan", "hong kong", "new zealand", "auckland",
    ],
  },
  australia: {
    label: "Australia",
    jobicyGeo: "australia",
    terms: [
      "australia", "sydney", "melbourne", "brisbane", "perth", "adelaide",
      "canberra", "nsw", "victoria", "queensland",
    ],
  },
  singapore: {
    label: "Singapore",
    jobicyGeo: "apac",
    terms: ["singapore"],
  },
  uae: {
    label: "UAE / Middle East",
    jobicyGeo: "",
    terms: ["uae", "united arab emirates", "dubai", "abu dhabi", "sharjah", "qatar", "doha", "saudi", "riyadh"],
  },
  remote_global: {
    label: "Remote Worldwide",
    jobicyGeo: "anywhere",
    terms: ["anywhere in the world", "worldwide", "global", "remote (worldwide)", "remote - global", "all countries", "anywhere"],
  },
};

const LOCATION_ALIASES = {
  bangalore: ["bangalore", "bengaluru", "blr"],
  bengaluru: ["bengaluru", "bangalore", "blr"],
  blr: ["blr", "bengaluru", "bangalore"],
  gurgaon: ["gurgaon", "gurugram"],
  gurugram: ["gurugram", "gurgaon"],
  delhi: ["delhi", "new delhi", "ncr", "noida", "gurugram", "gurgaon", "faridabad", "ghaziabad"],
  "new delhi": ["new delhi", "delhi", "ncr"],
  ncr: ["ncr", "delhi", "new delhi", "noida", "greater noida", "gurugram", "gurgaon", "faridabad", "ghaziabad"],
  mumbai: ["mumbai", "bombay", "navi mumbai", "thane"],
  bombay: ["bombay", "mumbai"],
  kolkata: ["kolkata", "calcutta"],
  chennai: ["chennai", "madras"],
  kochi: ["kochi", "cochin"],
  trivandrum: ["trivandrum", "thiruvananthapuram"],
  vizag: ["vizag", "visakhapatnam"],
  karnataka: ["karnataka", "bengaluru", "bangalore", "mysuru", "mysore"],
  maharashtra: ["maharashtra", "mumbai", "pune", "nagpur", "thane", "navi mumbai"],
  telangana: ["telangana", "hyderabad", "secunderabad"],
  "tamil nadu": ["tamil nadu", "chennai", "coimbatore", "madurai"],
  "uttar pradesh": ["uttar pradesh", "noida", "greater noida", "lucknow", "kanpur", "ghaziabad"],
  up: ["uttar pradesh", "noida", "greater noida", "lucknow", "kanpur", "ghaziabad"],
  haryana: ["haryana", "gurugram", "gurgaon", "faridabad", "panchkula"],
  "west bengal": ["west bengal", "kolkata", "calcutta"],
  gujarat: ["gujarat", "ahmedabad", "gandhinagar", "surat", "vadodara"],
  rajasthan: ["rajasthan", "jaipur", "udaipur"],
  kerala: ["kerala", "kochi", "cochin", "thiruvananthapuram", "trivandrum"],
  bihar: ["bihar", "patna", "gaya", "muzaffarpur"],
  jharkhand: ["jharkhand", "ranchi", "jamshedpur"],
  punjab: ["punjab", "chandigarh", "mohali", "ludhiana"],
  odisha: ["odisha", "bhubaneswar"],
  assam: ["assam", "guwahati"],
  "madhya pradesh": ["madhya pradesh", "indore", "bhopal"],
  mp: ["madhya pradesh", "indore", "bhopal"],
  "andhra pradesh": ["andhra pradesh", "visakhapatnam", "vizag", "vijayawada"],
  california: ["california", "san francisco", "los angeles", "san diego", "san jose", "bay area", "palo alto", "mountain view"],
  texas: ["texas", "austin", "dallas", "houston", "san antonio"],
  "new york": ["new york", "nyc", "brooklyn", "manhattan"],
  nyc: ["nyc", "new york", "brooklyn", "manhattan"],
  uk: ["uk", "united kingdom", "london", "manchester", "bristol", "cambridge", "edinburgh"],
  usa: ["usa", "u.s.", "united states", "san francisco", "new york", "seattle", "austin", "boston", "chicago", "los angeles"],
};

const matchesGeoTerm = (locationText, term) => {
  const hay = String(locationText || "").toLowerCase();
  const needle = String(term || "").toLowerCase().trim();
  if (!hay || !needle) return false;
  const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Always enforce word boundaries so "india" never matches "indiana", "la" never matches "atlanta", "uk" never matches "ukraine"
  return new RegExp(`(?<![a-z0-9])${esc}(?![a-z0-9])`, "i").test(hay);
};

const expandLocationTerms = (input) => {
  const raw = String(input || "").toLowerCase().trim();
  if (!raw) return [];
  if (LOCATION_ALIASES[raw]) return LOCATION_ALIASES[raw];
  return [raw];
};

const FRESHNESS_MS = {
  any: null,
  "1h": 60 * 60 * 1000,
  "6h": 6 * 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
  "3d": 3 * 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
};

const GREENHOUSE_BOARDS = [
  { slug: "razorpaysoftwareprivatelimited", company: "Razorpay" },
  { slug: "stripe", company: "Stripe" },
  { slug: "databricks", company: "Databricks" },
  { slug: "mongodb", company: "MongoDB" },
  { slug: "cloudflare", company: "Cloudflare" },
  { slug: "gitlab", company: "GitLab" },
  { slug: "coinbase", company: "Coinbase" },
  { slug: "airbnb", company: "Airbnb" },
  { slug: "figma", company: "Figma" },
];

const LEVER_BOARDS = [{ slug: "meesho", company: "Meesho" }];

const SAMPLE_JOBS = [
  {
    externalJobId: "sample-1",
    title: "Data Analyst (SQL / Python / Power BI)",
    company: "Sample Analytics Labs",
    location: "Bengaluru, India",
    remote: true,
    salary: "Competitive",
    postedAt: new Date().toISOString(),
    source: "sample",
    applyUrl: "https://example.com/jobs/data-analyst",
    tags: ["sql", "python", "power bi", "dashboard"],
    description: "Analyze product and revenue datasets using SQL, Python, and Power BI dashboards to support executive KPI tracking.",
  },
];

const sanitizeHttpUrl = (url = "") => {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : "";
  } catch {
    return "";
  }
};

const stableHash = (str = "") => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
};

const stripCdata = (v = "") => v.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, "$1").trim();

const stripHtml = (html = "") =>
  String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const toIsoDate = (val) => {
  if (!val) return null;
  if (typeof val === "number") {
    const ms = val < 1e12 ? val * 1000 : val;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

const formatRelativeTime = (isoString) => {
  if (!isoString) return { ageMinutes: 999999, postedAgo: "Recently", isNew: false };
  const diffMs = Math.max(0, Date.now() - new Date(isoString).getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 2) return { ageMinutes: mins, postedAgo: "Just now", isNew: true };
  if (mins < 60) return { ageMinutes: mins, postedAgo: `${mins}m ago`, isNew: true };
  const hours = Math.floor(mins / 60);
  if (hours < 24) return { ageMinutes: mins, postedAgo: `${hours}h ago`, isNew: true };
  const days = Math.floor(hours / 24);
  if (days < 30) return { ageMinutes: mins, postedAgo: `${days}d ago`, isNew: days <= 1 };
  const months = Math.floor(days / 30);
  return { ageMinutes: mins, postedAgo: `${months}mo ago`, isNew: false };
};

const formatSalaryRange = (min, max, currency = "") => {
  const nMin = Number(min) || 0;
  const nMax = Number(max) || 0;
  if (!nMin && !nMax) return "";
  const cur = currency ? `${currency} ` : "$";
  if (nMin && nMax) return `${cur}${Math.round(nMin).toLocaleString()}-${Math.round(nMax).toLocaleString()}`;
  return `${cur}${Math.round(nMin || nMax).toLocaleString()}`;
};

const extractQueryTerms = (query = "") =>
  query
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !new Set(["the", "and", "for", "job", "jobs", "role", "senior", "junior"]).has(t));

/**
 * Accurate job match details using boundary-aware skill matching.
 */
export const computeJobMatchDetails = (job, resumeText = "", userSkills = [], query = "") => {
  const tagsText = Array.isArray(job.tags) ? job.tags.join(" ") : "";
  const haystack = `${job.title || ""} ${tagsText} ${job.description || ""}`;

  const resumePool = Array.from(
    new Set([
      ...userSkills.map((s) => String(s).trim()).filter(Boolean),
      ...extractResumeSkills(resumeText),
    ])
  );

  // Deduplicate case-insensitively while preserving display casing
  const userSkillMap = new Map();
  for (const s of resumePool) {
    const k = s.toLowerCase();
    if (!userSkillMap.has(k)) userSkillMap.set(k, s);
  }

  const matchedSkills = [];
  for (const [, label] of userSkillMap) {
    if (matchesKeyword(haystack, label)) {
      matchedSkills.push(label);
    }
  }

  const jobTechTokens = KNOWN_TECH_TOKENS.filter((token) => matchesKeyword(haystack, token));
  const missingSkills = jobTechTokens.filter((token) => !userSkillMap.has(token.toLowerCase()));

  let skillScore = 46;
  if (jobTechTokens.length > 0 && userSkillMap.size > 0) {
    const overlap = jobTechTokens.filter((t) => userSkillMap.has(t.toLowerCase())).length;
    skillScore = 34 + (overlap / Math.max(4, Math.min(jobTechTokens.length, 6))) * 60;
  } else if (userSkillMap.size > 0) {
    skillScore = 38 + (matchedSkills.length / Math.min(userSkillMap.size, 7)) * 52;
  }

  const queryTerms = extractQueryTerms(query);
  let queryBonus = 0;
  if (queryTerms.length > 0) {
    const qHits = queryTerms.filter((t) => haystack.toLowerCase().includes(t)).length;
    queryBonus = (qHits / queryTerms.length) * 14;
    if (query.trim() && (job.title || "").toLowerCase().includes(query.toLowerCase().trim())) {
      queryBonus += 8;
    }
  }

  const matchScore = Math.max(28, Math.min(98, Math.round(skillScore * 0.84 + queryBonus)));

  return {
    matchScore,
    matchedSkills: matchedSkills.slice(0, 8),
    missingSkills: missingSkills.slice(0, 8),
  };
};

export const computeJobMatchScore = (job, resumeText = "", userSkills = [], query = "") =>
  computeJobMatchDetails(job, resumeText, userSkills, query).matchScore;

const withProviderCache = async (key, ttlMs, refresh, fetcher) => {
  if (!refresh && providerCache.has(key)) {
    const hit = providerCache.get(key);
    if (Date.now() - hit.savedAt < ttlMs) return hit.data;
  }
  const data = await fetcher();
  if (Array.isArray(data) && data.length > 0) {
    providerCache.set(key, { data, savedAt: Date.now() });
  }
  return data;
};

const fetchFromRemotive = async ({ query, refresh }) => {
  const cleanQuery = query && query.trim().length <= 40 ? query.trim().toLowerCase() : "";
  return withProviderCache(`remotive:${cleanQuery || "all"}`, DEFAULT_CACHE_TTL_MS, refresh, async () => {
    const params = { limit: 60 };
    if (cleanQuery) params.search = cleanQuery;
    const { data } = await axios.get("https://remotive.com/api/remote-jobs", {
      params, headers: HEADERS, timeout: HTTP_TIMEOUT_MS,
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
      applyUrl: sanitizeHttpUrl(item.url),
      tags: Array.isArray(item.tags) ? item.tags.slice(0, 8) : [],
      description: stripHtml(item.description).slice(0, 2600),
    }));
  });
};

const fetchFromArbeitnow = async ({ refresh }) =>
  withProviderCache("arbeitnow:all", DEFAULT_CACHE_TTL_MS, refresh, async () => {
    const { data } = await axios.get("https://www.arbeitnow.com/api/job-board-api", {
      params: { page: 1 }, headers: HEADERS, timeout: HTTP_TIMEOUT_MS,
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
      applyUrl: sanitizeHttpUrl(item.url),
      tags: Array.isArray(item.tags) ? item.tags.slice(0, 8) : [],
      description: stripHtml(item.description).slice(0, 2600),
    }));
  });

const fetchFromJobicy = async ({ query, region, refresh }) => {
  const geo = REGION_CONFIG[region]?.jobicyGeo || "";
  const q = query.trim();
  const tag = q && !q.includes(" ") && /^[a-z0-9+#.-]{2,20}$/i.test(q) ? q.toLowerCase() : "";
  return withProviderCache(`jobicy:${geo || "all"}:${tag || "all"}`, DEFAULT_CACHE_TTL_MS, refresh, async () => {
    const params = { count: 50 };
    if (geo) params.geo = geo;
    if (tag) params.tag = tag;
    const { data } = await axios.get("https://jobicy.com/api/jobs", {
      params, headers: HEADERS, timeout: HTTP_TIMEOUT_MS,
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
      applyUrl: sanitizeHttpUrl(item.url),
      tags: Array.isArray(item.jobIndustry) ? item.jobIndustry.slice(0, 6) : [],
      description: stripHtml(item.jobDescription || item.jobExcerpt).slice(0, 2600),
    }));
  });
};

const fetchFromHimalayas = async ({ refresh }) =>
  withProviderCache("himalayas:all", DEFAULT_CACHE_TTL_MS, refresh, async () => {
    const { data } = await axios.get("https://himalayas.app/jobs/api", {
      params: { limit: 60 }, headers: HEADERS, timeout: HTTP_TIMEOUT_MS,
    });
    return (data?.jobs || []).map((item) => {
      const restrictions = Array.isArray(item.locationRestrictions) ? item.locationRestrictions : [];
      const location = restrictions.length > 0 ? `Remote (${restrictions.slice(0, 4).join(", ")})` : "Remote (Worldwide)";
      const rawId = item.guid || item.applicationLink || `${item.companyName}|${item.title}`;
      return {
        externalJobId: `himalayas-${stableHash(String(rawId))}`,
        title: item.title || "Untitled Role",
        company: item.companyName || "Unknown Company",
        location,
        remote: true,
        salary: formatSalaryRange(item.minSalary, item.maxSalary, item.currency),
        postedAt: toIsoDate(item.pubDate),
        source: "himalayas",
        applyUrl: sanitizeHttpUrl(item.applicationLink),
        tags: Array.isArray(item.categories) ? item.categories.slice(0, 8) : [],
        description: stripHtml(item.description || item.excerpt).slice(0, 2600),
      };
    });
  });

const fetchFromRemoteOk = async ({ refresh }) =>
  withProviderCache("remoteok:all", DEFAULT_CACHE_TTL_MS, refresh, async () => {
    const { data } = await axios.get("https://remoteok.com/api", {
      headers: HEADERS, timeout: HTTP_TIMEOUT_MS,
    });
    const list = Array.isArray(data) ? data.filter((item) => item && item.position && item.id) : [];
    return list.slice(0, 80).map((item) => ({
      externalJobId: `remoteok-${item.id}`,
      title: item.position || "Untitled Role",
      company: item.company || "Unknown Company",
      location: item.location?.trim() || "Remote (Worldwide)",
      remote: true,
      salary: formatSalaryRange(item.salary_min, item.salary_max, "USD"),
      postedAt: toIsoDate(item.epoch || item.date),
      source: "remoteok",
      applyUrl: sanitizeHttpUrl(item.apply_url || item.url),
      tags: Array.isArray(item.tags) ? item.tags.slice(0, 8) : [],
      description: stripHtml(item.description).slice(0, 2600),
    }));
  });

const extractTag = (xml, tag) => {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = xml.match(re);
  return match ? stripCdata(match[1]) : "";
};

const fetchFromWeWorkRemotely = async ({ refresh }) =>
  withProviderCache("wwr:all", DEFAULT_CACHE_TTL_MS, refresh, async () => {
    const { data } = await axios.get("https://weworkremotely.com/remote-jobs.rss", {
      headers: HEADERS, timeout: HTTP_TIMEOUT_MS, responseType: "text",
    });
    const items = String(data).match(/<item>[\s\S]*?<\/item>/gi) || [];
    return items.slice(0, 80).map((xml, idx) => {
      const rawTitle = stripHtml(extractTag(xml, "title"));
      const colonIdx = rawTitle.indexOf(":");
      const company = colonIdx > 0 ? rawTitle.slice(0, colonIdx).trim() : "Remote Company";
      const title = colonIdx > 0 ? rawTitle.slice(colonIdx + 1).trim() : rawTitle;
      const regionText = stripHtml(extractTag(xml, "region"));
      const countryText = stripHtml(extractTag(xml, "country"));
      const location = regionText || countryText.slice(0, 60) || "Remote (Worldwide)";
      const link = sanitizeHttpUrl(extractTag(xml, "link") || extractTag(xml, "guid"));
      const category = stripHtml(extractTag(xml, "category"));
      return {
        externalJobId: `wwr-${stableHash(link || `${company}|${title}|${idx}`)}`,
        title: title || "Remote Role",
        company,
        location,
        remote: true,
        salary: "",
        postedAt: toIsoDate(extractTag(xml, "pubDate")),
        source: "wwr",
        applyUrl: link,
        tags: category ? [category] : ["remote"],
        description: stripHtml(extractTag(xml, "description")).slice(0, 2600),
      };
    });
  });

const fetchRawDirectAtsPool = async (refresh) =>
  withProviderCache("ats:raw-pool", ATS_CACHE_TTL_MS, refresh, async () => {
    const boardTasks = [
      ...GREENHOUSE_BOARDS.map((b) =>
        axios
          .get(`https://boards-api.greenhouse.io/v1/boards/${b.slug}/jobs`, {
            headers: HEADERS, timeout: HTTP_TIMEOUT_MS,
          })
          .then(({ data }) =>
            (data?.jobs || []).map((j) => {
              const loc = j.location?.name || "Global";
              const dept = j.metadata?.find((m) => /department/i.test(m.name))?.value;
              return {
                externalJobId: `gh-${b.slug}-${j.id}`,
                title: j.title || "Untitled Role",
                company: b.company,
                location: loc,
                remote: /remote|anywhere|distributed|home/i.test(loc),
                salary: "",
                postedAt: toIsoDate(j.first_published || j.updated_at),
                source: "ats",
                applyUrl: sanitizeHttpUrl(j.absolute_url),
                tags: ["greenhouse", b.company.toLowerCase(), ...(typeof dept === "string" ? [dept] : [])],
                description: `${b.company} direct career opening (${loc}). Updated ${j.updated_at || "recently"}. Open the direct Greenhouse link for full requirements.`,
              };
            })
          )
      ),
      ...LEVER_BOARDS.map((b) =>
        axios
          .get(`https://api.lever.co/v0/postings/${b.slug}?mode=json`, {
            headers: HEADERS, timeout: HTTP_TIMEOUT_MS,
          })
          .then(({ data }) =>
            (Array.isArray(data) ? data : []).map((j) => {
              const loc = j.categories?.location || "India";
              return {
                externalJobId: `lever-${b.slug}-${j.id}`,
                title: j.text || "Untitled Role",
                company: b.company,
                location: loc,
                remote: /remote|anywhere/i.test(loc),
                salary: "",
                postedAt: toIsoDate(j.createdAt),
                source: "ats",
                applyUrl: sanitizeHttpUrl(j.hostedUrl),
                tags: ["lever", b.company.toLowerCase(), j.categories?.team || ""].filter(Boolean),
                description: `${b.company} direct career opening in ${j.categories?.department || "Tech"} (${loc}). Open the direct Lever link for full requirements.`,
              };
            })
          )
      ),
    ];

    const settled = await Promise.allSettled(boardTasks);
    const pool = [];
    let firstErr = "";
    for (const s of settled) {
      if (s.status === "fulfilled" && Array.isArray(s.value)) pool.push(...s.value);
      else if (s.status === "rejected" && !firstErr) firstErr = s.reason?.message || "unavailable";
    }
    if (pool.length === 0 && firstErr) throw new Error(firstErr);
    return pool;
  });

const fetchFromDirectAts = async ({ query, region, refresh }) => {
  let all = [...(await fetchRawDirectAtsPool(refresh))];
  const qLower = query.toLowerCase().trim();
  const qTerms = extractQueryTerms(query);
  const regionTerms = REGION_CONFIG[region]?.terms || [];

  if (regionTerms.length > 0) {
    all = all.filter((j) => regionTerms.some((t) => matchesGeoTerm(j.location, t)));
  }
  if (qLower && all.length > 0) {
    const byQuery = all.filter((j) => {
      const hay = `${j.title} ${j.company} ${(j.tags || []).join(" ")}`.toLowerCase();
      return hay.includes(qLower) || (qTerms.length > 0 && qTerms.some((t) => hay.includes(t)));
    });
    if (byQuery.length > 0) all = byQuery;
  }

  return all
    .sort((a, b) => new Date(b.postedAt || 0).getTime() - new Date(a.postedAt || 0).getTime())
    .slice(0, 80);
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
      date_posted: "today",
    },
    headers: { "X-RapidAPI-Key": apiKey, "X-RapidAPI-Host": host },
    timeout: 20000,
  });

  return (data?.data || []).map((item) => ({
    externalJobId: `rapidapi-${item.job_id || stableHash(`${item.employer_name}|${item.job_title}`)}`,
    title: item.job_title || "Untitled Role",
    company: item.employer_name || "Unknown Company",
    location:
      item.job_city || item.job_country
        ? [item.job_city, item.job_country].filter(Boolean).join(", ")
        : item.job_is_remote ? "Remote" : "Unspecified",
    remote: Boolean(item.job_is_remote),
    salary: formatSalaryRange(item.job_min_salary, item.job_max_salary, item.job_salary_currency),
    postedAt: toIsoDate(item.job_posted_at_datetime_utc),
    source: "rapidapi",
    applyUrl: sanitizeHttpUrl(item.job_apply_link || item.job_google_link),
    tags: [],
    description: stripHtml(item.job_description).slice(0, 2600),
  }));
};

const fetchFromAdzuna = async ({ query, location, region }) => {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) return null;

  const countryMap = { india: "in", usa: "us", uk: "gb", canada: "ca", germany: "de", australia: "au", singapore: "sg" };
  const country = countryMap[region] || process.env.ADZUNA_COUNTRY || "in";

  const { data } = await axios.get(
    `https://api.adzuna.com/v1/api/jobs/${encodeURIComponent(country)}/search/1`,
    {
      params: { app_id: appId, app_key: appKey, results_per_page: 25, what: query, where: location, sort_by: "date" },
      timeout: 20000,
    }
  );

  return (data?.results || []).map((item) => ({
    externalJobId: `adzuna-${item.id || stableHash(`${item.company?.display_name}|${item.title}`)}`,
    title: item.title || "Untitled Role",
    company: item.company?.display_name || "Unknown Company",
    location: item.location?.display_name || "Unspecified",
    remote: /remote/i.test(`${item.title} ${item.location?.display_name}`),
    salary: formatSalaryRange(item.salary_min, item.salary_max),
    postedAt: toIsoDate(item.created),
    source: "adzuna",
    applyUrl: sanitizeHttpUrl(item.redirect_url),
    tags: [],
    description: stripHtml(item.description).slice(0, 2600),
  }));
};

const FREE_PROVIDERS = {
  ats: fetchFromDirectAts,
  remoteok: fetchFromRemoteOk,
  wwr: fetchFromWeWorkRemotely,
  remotive: fetchFromRemotive,
  jobicy: fetchFromJobicy,
  himalayas: fetchFromHimalayas,
  arbeitnow: fetchFromArbeitnow,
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

const applyFilters = (jobs, { query, region, location, remoteOnly, postedWithin, excludedCompanies = [] }) => {
  const notes = [];
  const relaxedFilters = [];
  const excludedSet = new Set(excludedCompanies.map((c) => String(c).toLowerCase().trim()).filter(Boolean));

  let list = jobs.filter((job) => {
    if (excludedSet.size > 0) {
      const comp = (job.company || "").toLowerCase();
      for (const ex of excludedSet) {
        if (comp.includes(ex)) return false;
      }
    }
    return remoteOnly ? job.remote : true;
  });

  const regionTerms = REGION_CONFIG[region]?.terms || [];
  if (regionTerms.length > 0) {
    list = list.filter((job) => regionTerms.some((term) => matchesGeoTerm(job.location, term)));
    if (list.length === 0) {
      notes.push(`No exact ${REGION_CONFIG[region]?.label || region} openings in live feeds right now.`);
      return { filtered: [], notes, relaxedFilters };
    }
  }

  const locTerms = expandLocationTerms(location);
  if (locTerms.length > 0) {
    list = list.filter((job) => locTerms.some((term) => matchesGeoTerm(job.location, term)));
    if (list.length === 0) {
      notes.push(`No exact "${location.trim()}" openings right now — clear City/State or try a nearby metro.`);
      return { filtered: [], notes, relaxedFilters };
    }
  }

  const qLower = query.toLowerCase().trim();
  const qTerms = extractQueryTerms(query);
  if (qLower) {
    const byQuery = list.filter((job) => {
      const hay = `${job.title} ${job.company} ${(job.tags || []).join(" ")} ${job.description}`.toLowerCase();
      if (hay.includes(qLower)) return true;
      return qTerms.length > 0 && qTerms.some((term) => hay.includes(term));
    });
    if (byQuery.length > 0) list = byQuery;
    else {
      relaxedFilters.push("query");
      notes.push(`No exact "${query}" match — showing closest fresh roles.`);
    }
  }

  const maxAgeMs = FRESHNESS_MS[postedWithin] ?? null;
  if (maxAgeMs && list.length > 0) {
    const cutoff = Date.now() - maxAgeMs;
    const fresh = list.filter((job) => job.postedAt && new Date(job.postedAt).getTime() >= cutoff);
    if (fresh.length > 0) list = fresh;
    else {
      relaxedFilters.push("postedWithin");
      notes.push(`No roles posted inside last ${postedWithin} — showing newest available.`);
    }
  }

  return { filtered: list, notes, relaxedFilters };
};

const enrichAndSort = (jobs, { resumeText, userSkills, query, sort, minMatch = 0 }) => {
  let enriched = jobs.map((job) => {
    const rel = formatRelativeTime(job.postedAt);
    const details = computeJobMatchDetails(job, resumeText, userSkills, query);
    return {
      ...job,
      matchScore: details.matchScore,
      matchedSkills: details.matchedSkills,
      missingSkills: details.missingSkills,
      ageMinutes: rel.ageMinutes,
      postedAgo: rel.postedAgo,
      isNew: rel.isNew,
    };
  });

  if (minMatch > 0) {
    const above = enriched.filter((j) => j.matchScore >= minMatch);
    if (above.length > 0) enriched = above;
  }

  if (sort === "match") {
    return enriched.sort((a, b) => b.matchScore - a.matchScore || a.ageMinutes - b.ageMinutes);
  }
  return enriched.sort((a, b) => a.ageMinutes - b.ageMinutes || b.matchScore - a.matchScore);
};

export const fetchMatchedJobs = async ({
  query = "",
  region = "all",
  location = "",
  remoteOnly = false,
  postedWithin = "any",
  sort = "newest",
  source = "free",
  minMatch = 0,
  refresh = false,
  resumeText = "",
  userSkills = [],
  excludedCompanies = [],
}) => {
  const normalizedSource = ["free", "auto", "all"].includes(source) ? "free" : source;
  const normalizedRegion = REGION_CONFIG[region] ? region : "all";

  let collected = [];
  const activeSources = [];
  const warnings = [];

  if (normalizedSource === "free") {
    const entries = Object.entries(FREE_PROVIDERS);
    const settled = await Promise.allSettled(
      entries.map(([name, fn]) =>
        fn({ query, region: normalizedRegion, location, remoteOnly, refresh }).then((items) => ({ name, items }))
      )
    );
    for (let i = 0; i < settled.length; i += 1) {
      const res = settled[i];
      const name = entries[i][0];
      if (res.status === "fulfilled" && Array.isArray(res.value.items) && res.value.items.length > 0) {
        activeSources.push(name);
        collected.push(...res.value.items);
      } else if (res.status === "rejected") {
        warnings.push(`${name}: ${res.reason?.message || "unavailable"}`);
      }
    }
  } else if (FREE_PROVIDERS[normalizedSource]) {
    try {
      const items = await FREE_PROVIDERS[normalizedSource]({ query, region: normalizedRegion, location, remoteOnly, refresh });
      if (items.length > 0) activeSources.push(normalizedSource);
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
      } else warnings.push("RAPIDAPI_KEY not configured (switch to All 7 Free Live Feeds).");
    } catch (err) {
      warnings.push(`rapidapi: ${err.message}`);
    }
  } else if (normalizedSource === "adzuna") {
    try {
      const items = await fetchFromAdzuna({ query, location, region: normalizedRegion });
      if (items) {
        activeSources.push("adzuna");
        collected = items;
      } else warnings.push("ADZUNA keys not configured (switch to All 7 Free Live Feeds).");
    } catch (err) {
      warnings.push(`adzuna: ${err.message}`);
    }
  }

  const isSample = collected.length === 0;
  const deduped = isSample ? SAMPLE_JOBS : deduplicateJobs(collected);
  const { filtered, notes, relaxedFilters } = isSample
    ? { filtered: deduped, notes: [], relaxedFilters: [] }
    : applyFilters(deduped, { query, region: normalizedRegion, location, remoteOnly, postedWithin, excludedCompanies });

  const sortedPreview = enrichAndSort(filtered, { resumeText, userSkills, query, sort, minMatch }).slice(0, 72);

  const countsBySource = {};
  for (const job of sortedPreview) {
    countsBySource[job.source] = (countsBySource[job.source] || 0) + 1;
  }

  const regionLabel = REGION_CONFIG[normalizedRegion]?.label || "Worldwide";
  const baseMessage = isSample
    ? `Live feeds unavailable (${warnings.join("; ") || "network error"}). Showing sample preview.`
    : `${sortedPreview.length} role${sortedPreview.length === 1 ? "" : "s"} for ${regionLabel} across ${activeSources.length} free feed${activeSources.length === 1 ? "" : "s"} (${activeSources.join(", ")}).`;

  return {
    source: activeSources.length > 0 ? activeSources.join(", ") : isSample ? "sample" : normalizedSource,
    sources: activeSources,
    countsBySource,
    totalFetched: deduped.length,
    region: normalizedRegion,
    isSample,
    relaxedFilters,
    warnings,
    syncedAt: new Date().toISOString(),
    message: notes.length ? `${baseMessage} ${notes.join(" ")}` : baseMessage,
    jobs: sortedPreview,
  };
};