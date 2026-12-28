import axios from "axios";

const DEFAULT_CACHE_TTL_MS = Number(process.env.FREE_JOBS_CACHE_TTL_MS) || 60 * 1000;
const HTTP_TIMEOUT_MS = 12000;
const HEADERS = {
  "User-Agent": "JobPilotAI/1.0 (real-time personal job finder)",
  Accept: "application/json, application/xml, text/xml;q=0.9, */*;q=0.8",
};

const responseCache = new Map();

export const REGION_CONFIG = {
  all: { label: "Worldwide (All)", jobicyGeo: "", terms: [] },
  india: {
    label: "India",
    jobicyGeo: "india",
    terms: [
      "india", "bengaluru", "bangalore", "gurugram", "gurgaon", "noida",
      "delhi", "new delhi", "mumbai", "hyderabad", "pune", "chennai",
      "kolkata", "ahmedabad", "karnataka", "maharashtra", "telangana",
      "haryana", "apac", "anywhere in the world", "worldwide",
    ],
  },
  usa: {
    label: "United States",
    jobicyGeo: "usa",
    terms: [
      "usa", "united states", "u.s.", "san francisco", "new york", "nyc",
      "seattle", "austin", "boston", "chicago", "los angeles", "atlanta",
      "denver", "california", "texas", "north america", "americas",
      "anywhere in the world", "worldwide",
    ],
  },
  uk: {
    label: "United Kingdom",
    jobicyGeo: "uk",
    terms: ["united kingdom", "uk", "london", "manchester", "bristol", "cambridge", "edinburgh", "emea", "europe", "anywhere in the world", "worldwide"],
  },
  canada: {
    label: "Canada",
    jobicyGeo: "canada",
    terms: ["canada", "toronto", "vancouver", "montreal", "ottawa", "waterloo", "north america", "anywhere in the world", "worldwide"],
  },
  germany: {
    label: "Germany",
    jobicyGeo: "germany",
    terms: ["germany", "berlin", "munich", "hamburg", "frankfurt", "cologne", "europe", "emea", "anywhere in the world", "worldwide"],
  },
  europe: {
    label: "Europe (All)",
    jobicyGeo: "europe",
    terms: [
      "europe", "eu", "emea", "germany", "berlin", "uk", "london", "france",
      "paris", "netherlands", "amsterdam", "ireland", "dublin", "spain",
      "madrid", "barcelona", "poland", "warsaw", "sweden", "portugal",
      "anywhere in the world", "worldwide",
    ],
  },
  apac: {
    label: "APAC (Asia-Pacific)",
    jobicyGeo: "apac",
    terms: [
      "apac", "asia", "india", "bengaluru", "bangalore", "singapore",
      "japan", "tokyo", "australia", "sydney", "melbourne", "philippines",
      "malaysia", "indonesia", "vietnam", "anywhere in the world", "worldwide",
    ],
  },
  australia: {
    label: "Australia",
    jobicyGeo: "australia",
    terms: ["australia", "sydney", "melbourne", "brisbane", "perth", "apac", "anywhere in the world", "worldwide"],
  },
  singapore: {
    label: "Singapore",
    jobicyGeo: "apac",
    terms: ["singapore", "apac", "sea", "southeast asia", "anywhere in the world", "worldwide"],
  },
  uae: {
    label: "UAE / Middle East",
    jobicyGeo: "",
    terms: ["uae", "united arab emirates", "dubai", "abu dhabi", "middle east", "emea", "anywhere in the world", "worldwide"],
  },
  remote_global: {
    label: "Remote Worldwide",
    jobicyGeo: "anywhere",
    terms: ["anywhere", "worldwide", "global", "remote (worldwide)", "remote - global", "all countries"],
  },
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
    description: "Analyze product and revenue datasets with SQL, Python, and Power BI dashboards.",
  },
];

const stripCdata = (v = "") => v.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, "$1").trim();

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

export const computeJobMatchScore = (job, resumeText = "", userSkills = [], query = "") => {
  const tagsText = Array.isArray(job.tags) ? job.tags.join(" ") : "";
  const haystack = `${job.title} ${tagsText} ${job.description}`.toLowerCase();

  const resumeTerms =
    resumeText
      .toLowerCase()
      .match(
        /\b(sql|python|excel|power\s?bi|tableau|pandas|numpy|statistics|etl|dashboard|kpi|react|node\.?js|express|mongodb|postgresql|javascript|typescript|tailwind|vite|docker|aws|kubernetes|git|api|next\.?js|playwright|redis|graphql|java|go|golang|c\+\+|django|flask|fastapi|llm|rag|pytorch|tensorflow|scikit-learn|nlp|spark|airflow|dbt|snowflake|bigquery)\b/g
      ) || [];

  const queryTerms = extractQueryTerms(query);
  const skillPool = new Set(
    [...userSkills.map((s) => s.toLowerCase().trim()), ...resumeTerms].filter(Boolean)
  );

  let skillScore = 48;
  if (skillPool.size > 0) {
    let hits = 0;
    for (const term of skillPool) {
      if (haystack.includes(term)) hits += 1;
    }
    skillScore = 38 + (hits / Math.min(skillPool.size, 8)) * 58;
  }

  let queryBonus = 0;
  if (queryTerms.length > 0) {
    const qHits = queryTerms.filter((t) => haystack.includes(t)).length;
    queryBonus = (qHits / queryTerms.length) * 16;
    if (query.trim() && job.title.toLowerCase().includes(query.toLowerCase().trim())) {
      queryBonus += 10;
    }
  }

  return Math.max(32, Math.min(98, Math.round(skillScore * 0.8 + queryBonus)));
};

const fetchFromRemotive = async ({ query }) => {
  const params = { limit: 50 };
  if (query && query.trim().length <= 40) params.search = query.trim();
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
    description: stripHtml(item.description).slice(0, 1800),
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
    description: stripHtml(item.description).slice(0, 1800),
  }));
};

const fetchFromJobicy = async ({ query, region }) => {
  const params = { count: 50 };
  const geo = REGION_CONFIG[region]?.jobicyGeo;
  if (geo) params.geo = geo;
  const q = query.trim();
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
    description: stripHtml(item.jobDescription || item.jobExcerpt).slice(0, 1800),
  }));
};

const fetchFromHimalayas = async () => {
  const { data } = await axios.get("https://himalayas.app/jobs/api", {
    params: { limit: 50 },
    headers: HEADERS,
    timeout: HTTP_TIMEOUT_MS,
  });

  return (data?.jobs || []).map((item) => {
    const restrictions = Array.isArray(item.locationRestrictions) ? item.locationRestrictions : [];
    const location =
      restrictions.length > 0 ? `Remote (${restrictions.slice(0, 4).join(", ")})` : "Remote (Worldwide)";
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
      description: stripHtml(item.description || item.excerpt).slice(0, 1800),
    };
  });
};

const fetchFromRemoteOk = async () => {
  const { data } = await axios.get("https://remoteok.com/api", {
    headers: HEADERS,
    timeout: HTTP_TIMEOUT_MS,
  });
  const list = Array.isArray(data) ? data.filter((item) => item && item.position && item.id) : [];

  return list.slice(0, 75).map((item) => ({
    externalJobId: `remoteok-${item.id}`,
    title: item.position || "Untitled Role",
    company: item.company || "Unknown Company",
    location: item.location?.trim() || "Remote (Worldwide)",
    remote: true,
    salary: formatSalaryRange(item.salary_min, item.salary_max, "USD"),
    postedAt: toIsoDate(item.epoch || item.date),
    source: "remoteok",
    applyUrl: item.apply_url || item.url || "",
    tags: Array.isArray(item.tags) ? item.tags.slice(0, 8) : [],
    description: stripHtml(item.description).slice(0, 1800),
  }));
};

const extractTag = (xml, tag) => {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = xml.match(re);
  return match ? stripCdata(match[1]) : "";
};

const fetchFromWeWorkRemotely = async () => {
  const { data } = await axios.get("https://weworkremotely.com/remote-jobs.rss", {
    headers: HEADERS,
    timeout: HTTP_TIMEOUT_MS,
    responseType: "text",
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
    const link = extractTag(xml, "link") || extractTag(xml, "guid");
    const category = stripHtml(extractTag(xml, "category"));

    return {
      externalJobId: `wwr-${link || idx}`,
      title: title || "Remote Role",
      company,
      location,
      remote: true,
      salary: "",
      postedAt: toIsoDate(extractTag(xml, "pubDate")),
      source: "wwr",
      applyUrl: link,
      tags: category ? [category] : ["remote"],
      description: stripHtml(extractTag(xml, "description")).slice(0, 1800),
    };
  });
};

const fetchFromDirectAts = async ({ query, region }) => {
  const qLower = query.toLowerCase().trim();
  const qTerms = extractQueryTerms(query);
  const regionTerms = REGION_CONFIG[region]?.terms || [];

  const boardTasks = [
    ...GREENHOUSE_BOARDS.map((b) =>
      axios
        .get(`https://boards-api.greenhouse.io/v1/boards/${b.slug}/jobs`, {
          headers: HEADERS,
          timeout: HTTP_TIMEOUT_MS,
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
              applyUrl: j.absolute_url || "",
              tags: ["greenhouse", b.company.toLowerCase(), ...(typeof dept === "string" ? [dept] : [])],
              description: `${b.company} direct career opening (${loc}). Updated ${j.updated_at || "recently"}.`,
            };
          })
        )
    ),
    ...LEVER_BOARDS.map((b) =>
      axios
        .get(`https://api.lever.co/v0/postings/${b.slug}?mode=json`, {
          headers: HEADERS,
          timeout: HTTP_TIMEOUT_MS,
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
              applyUrl: j.hostedUrl || "",
              tags: ["lever", b.company.toLowerCase(), j.categories?.team || ""].filter(Boolean),
              description: `${b.company} direct career opening in ${j.categories?.department || "Tech"} (${loc}).`,
            };
          })
        )
    ),
  ];

  const settled = await Promise.allSettled(boardTasks);
  let all = [];
  for (const s of settled) {
    if (s.status === "fulfilled" && Array.isArray(s.value)) all.push(...s.value);
  }

  // Pre-filter large ATS pool so we return freshest matching roles cleanly.
  if (regionTerms.length > 0) {
    const byRegion = all.filter((j) =>
      regionTerms.some((t) => j.location.toLowerCase().includes(t))
    );
    if (byRegion.length > 0) all = byRegion;
  }

  if (qLower) {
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
    description: stripHtml(item.job_description).slice(0, 1800),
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
    description: stripHtml(item.description).slice(0, 1800),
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

const applyFilters = (jobs, { query, region, location, remoteOnly, postedWithin }) => {
  const notes = [];
  let list = jobs.filter((job) => (remoteOnly ? job.remote : true));

  // Region / country filter
  const regionTerms = REGION_CONFIG[region]?.terms || [];
  if (regionTerms.length > 0) {
    const byRegion = list.filter((job) => {
      const loc = `${job.location} ${job.source === "remoteok" ? "worldwide" : ""}`.toLowerCase();
      return regionTerms.some((term) => loc.includes(term));
    });
    if (byRegion.length > 0) {
      list = byRegion;
    } else {
      notes.push(`No exact ${REGION_CONFIG[region]?.label || region} matches — showing broader listings.`);
    }
  }

  // City / state custom filter
  const locLower = location.toLowerCase().trim();
  if (locLower) {
    const byLoc = list.filter((job) => `${job.location}`.toLowerCase().includes(locLower));
    if (byLoc.length > 0) list = byLoc;
    else notes.push(`No exact "${location}" matches.`);
  }

  // Keyword query filter
  const qLower = query.toLowerCase().trim();
  const qTerms = extractQueryTerms(query);
  if (qLower) {
    const byQuery = list.filter((job) => {
      const hay = `${job.title} ${job.company} ${(job.tags || []).join(" ")} ${job.description}`.toLowerCase();
      if (hay.includes(qLower)) return true;
      return qTerms.length > 0 && qTerms.some((term) => hay.includes(term));
    });
    if (byQuery.length > 0) list = byQuery;
    else notes.push(`No exact "${query}" match — showing closest fresh roles.`);
  }

  // Freshness filter
  const maxAgeMs = FRESHNESS_MS[postedWithin] ?? null;
  if (maxAgeMs) {
    const cutoff = Date.now() - maxAgeMs;
    const fresh = list.filter((job) => job.postedAt && new Date(job.postedAt).getTime() >= cutoff);
    if (fresh.length > 0) {
      list = fresh;
    } else {
      notes.push(`No jobs inside last ${postedWithin} window — showing newest available.`);
    }
  }

  return { filtered: list, notes };
};

export const fetchMatchedJobs = async ({
  query = "",
  region = "all",
  location = "",
  remoteOnly = false,
  postedWithin = "any",
  sort = "newest",
  source = "free",
  refresh = false,
  resumeText = "",
  userSkills = [],
}) => {
  const normalizedSource = ["free", "auto", "all"].includes(source) ? "free" : source;
  const normalizedRegion = REGION_CONFIG[region] ? region : "all";
  const cacheKey = `${normalizedSource}|${normalizedRegion}|${query.toLowerCase().trim()}|${location.toLowerCase().trim()}|${remoteOnly}|${postedWithin}`;

  if (!refresh && responseCache.has(cacheKey)) {
    const cached = responseCache.get(cacheKey);
    if (Date.now() - cached.savedAt < DEFAULT_CACHE_TTL_MS) {
      const jobs = enrichAndSort(cached.rawJobs, { resumeText, userSkills, query, sort });
      return { ...cached.meta, jobs, cached: true };
    }
  }

  let collected = [];
  const activeSources = [];
  const warnings = [];

  if (normalizedSource === "free") {
    const entries = Object.entries(FREE_PROVIDERS);
    const settled = await Promise.allSettled(
      entries.map(([name, fn]) =>
        fn({ query, region: normalizedRegion, location, remoteOnly }).then((items) => ({ name, items }))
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
      const items = await FREE_PROVIDERS[normalizedSource]({
        query,
        region: normalizedRegion,
        location,
        remoteOnly,
      });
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
      } else {
        warnings.push("RAPIDAPI_KEY not configured (optional — switch to All 7 Free Sources).");
      }
    } catch (err) {
      warnings.push(`rapidapi: ${err.message}`);
    }
  } else if (normalizedSource === "adzuna") {
    try {
      const items = await fetchFromAdzuna({ query, location, region: normalizedRegion });
      if (items) {
        activeSources.push("adzuna");
        collected = items;
      } else {
        warnings.push("ADZUNA keys not configured (optional — switch to All 7 Free Sources).");
      }
    } catch (err) {
      warnings.push(`adzuna: ${err.message}`);
    }
  }

  const isSample = collected.length === 0;
  const deduped = isSample ? SAMPLE_JOBS : deduplicateJobs(collected);
  const { filtered, notes } = isSample
    ? { filtered: deduped, notes: [] }
    : applyFilters(deduped, {
        query,
        region: normalizedRegion,
        location,
        remoteOnly,
        postedWithin,
      });

  const sortedPreview = enrichAndSort(filtered, { resumeText, userSkills, query, sort }).slice(0, 60);

  const countsBySource = {};
  for (const job of sortedPreview) {
    countsBySource[job.source] = (countsBySource[job.source] || 0) + 1;
  }

  const regionLabel = REGION_CONFIG[normalizedRegion]?.label || "Worldwide";
  const baseMessage = isSample
    ? `Live feeds unavailable (${warnings.join("; ") || "network error"}). Showing sample preview.`
    : `Live: ${sortedPreview.length} jobs for ${regionLabel} across ${activeSources.length} free source${
        activeSources.length === 1 ? "" : "s"
      } (${activeSources.join(", ")}) — zero API keys.`;

  const meta = {
    source: activeSources.length > 0 ? activeSources.join(", ") : isSample ? "sample" : normalizedSource,
    sources: activeSources,
    countsBySource,
    totalFetched: deduped.length,
    region: normalizedRegion,
    isSample,
    cached: false,
    message: notes.length ? `${baseMessage} ${notes.join(" ")}` : baseMessage,
  };

  if (!isSample) {
    responseCache.set(cacheKey, { rawJobs: filtered.slice(0, 120), meta, savedAt: Date.now() });
  }

  return { ...meta, jobs: sortedPreview };
};

const enrichAndSort = (jobs, { resumeText, userSkills, query, sort }) => {
  const enriched = jobs.map((job) => {
    const rel = formatRelativeTime(job.postedAt);
    return {
      ...job,
      matchScore: computeJobMatchScore(job, resumeText, userSkills, query),
      ageMinutes: rel.ageMinutes,
      postedAgo: rel.postedAgo,
      isNew: rel.isNew,
    };
  });

  if (sort === "match") {
    return enriched.sort(
      (a, b) => b.matchScore - a.matchScore || a.ageMinutes - b.ageMinutes
    );
  }
  return enriched.sort(
    (a, b) => a.ageMinutes - b.ageMinutes || b.matchScore - a.matchScore
  );
};