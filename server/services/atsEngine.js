import crypto from "crypto";
import axios from "axios";

const DEFAULT_MODEL = "gemini-2.5-flash";

export const ROLE_BANKS = [
  {
    label: "Data Analyst",
    match: /(data analyst|business analyst|bi analyst|analytics|power bi|tableau|sql analyst)/i,
    keywords: [
      "SQL", "Python", "Excel", "Power BI", "Tableau", "Pandas", "NumPy",
      "Data Visualization", "Dashboard", "KPI", "Statistics", "ETL",
      "Data Cleaning", "A/B Testing", "EDA", "Data Modeling", "DAX",
      "Forecasting", "Business Intelligence", "Stakeholder Communication",
    ],
  },
  {
    label: "Data Engineer",
    match: /(data engineer|analytics engineer|etl developer|dbt|airflow|spark)/i,
    keywords: [
      "SQL", "Python", "Spark", "Airflow", "dbt", "Snowflake", "BigQuery",
      "ETL", "Kafka", "PostgreSQL", "AWS", "GCP", "Azure", "Docker",
      "Data Warehouse", "Data Modeling", "Terraform", "CI/CD", "Linux", "Git",
    ],
  },
  {
    label: "Applied AI / ML Engineer",
    match: /(data scien|machine learning|ml engineer|ai engineer|rag|llm|nlp|deep learning|genai)/i,
    keywords: [
      "Python", "SQL", "Pandas", "NumPy", "Scikit-learn", "PyTorch",
      "TensorFlow", "NLP", "LLM", "RAG", "LangChain", "Transformers",
      "Vector Database", "FastAPI", "Statistics", "Feature Engineering",
      "Deep Learning", "MLOps", "Docker", "AWS", "Evaluation", "Git",
    ],
  },
  {
    label: "Frontend Engineer",
    match: /(frontend|front-end|react|next\.?js|ui developer|ui engineer)/i,
    keywords: [
      "JavaScript", "TypeScript", "React", "Next.js", "HTML", "CSS",
      "Tailwind CSS", "Redux", "Vite", "REST API", "GraphQL", "Responsive Design",
      "Accessibility", "Performance", "Testing", "Jest", "Playwright", "Git",
    ],
  },
  {
    label: "Backend Engineer",
    match: /(backend|back-end|node\.?js|api engineer|server|java developer|python developer|golang)/i,
    keywords: [
      "Node.js", "Express", "JavaScript", "TypeScript", "Python", "PostgreSQL",
      "MongoDB", "SQL", "Redis", "REST API", "GraphQL", "Microservices",
      "Docker", "Kubernetes", "AWS", "CI/CD", "Authentication", "System Design",
      "Testing", "Git", "Observability",
    ],
  },
  {
    label: "DevOps / Cloud Engineer",
    match: /(devops|cloud|sre|platform engineer|infrastructure|site reliability)/i,
    keywords: [
      "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "CI/CD",
      "GitHub Actions", "Linux", "Bash", "Python", "Prometheus", "Grafana",
      "Networking", "Security", "Load Balancing", "Git",
    ],
  },
  {
    label: "Product Manager",
    match: /(product manager|product owner|apm|product lead)/i,
    keywords: [
      "Roadmap", "PRD", "User Research", "A/B Testing", "Analytics", "SQL",
      "KPI", "OKRs", "Stakeholder Management", "Agile", "Scrum", "Prioritization",
      "Go-to-Market", "Retention", "Funnel", "Figma", "Jira", "Experimentation",
    ],
  },
  {
    label: "Full Stack Engineer",
    match: /(full[\s-]?stack|software engineer|sde|web developer|mern)/i,
    keywords: [
      "JavaScript", "TypeScript", "React", "Node.js", "Express", "MongoDB",
      "PostgreSQL", "SQL", "REST API", "Tailwind CSS", "Next.js", "Git",
      "Docker", "AWS", "CI/CD", "Testing", "System Design", "Agile",
    ],
  },
];

export const KNOWN_TECH_TOKENS = Array.from(
  new Set([
    ...ROLE_BANKS.flatMap((b) => b.keywords),
    "Java", "Go", "Golang", "C++", "C#", ".NET", "Django", "Flask", "FastAPI",
    "Spring Boot", "Vue", "Angular", "Svelte", "Firebase", "Supabase", "Prisma",
    "Mongoose", "MySQL", "SQLite", "Oracle", "Elasticsearch", "RabbitMQ", "Kafka",
    "Nginx", "Linux", "Jenkins", "GitLab", "GitHub", "Jira", "Confluence", "Figma",
    "Postman", "Swagger", "OpenAPI", "OAuth", "JWT", "WebSockets", "S3", "EC2",
    "Lambda", "Cloudflare", "Vercel", "Netlify", "Render", "Datadog", "Sentry",
    "Cypress", "Selenium", "Vitest", "Pytest", "R", "MATLAB", "Scala", "Rust",
    "PHP", "Laravel", "Ruby", "Rails", "Swift", "Kotlin", "Flutter", "React Native",
  ])
);

const ACTION_VERBS = [
  "built", "analyzed", "designed", "developed", "implemented", "automated",
  "optimized", "increased", "reduced", "improved", "led", "created",
  "deployed", "delivered", "engineered", "managed", "visualized", "modeled",
  "launched", "integrated", "streamlined", "orchestrated", "architected",
  "scaled", "forecasted", "queried", "transformed", "spearheaded", "accelerated",
  "refactored", "migrated", "maintained", "resolved", "mentored", "drove",
];

const WEAK_OPENERS = [
  { pattern: /^responsible for\s+/i, replacement: "Led and delivered " },
  { pattern: /^worked on\s+/i, replacement: "Developed " },
  { pattern: /^helped (?:with|to)\s+/i, replacement: "Contributed to and improved " },
  { pattern: /^assisted (?:in|with)\s+/i, replacement: "Supported delivery of " },
  { pattern: /^handled\s+/i, replacement: "Managed " },
  { pattern: /^tasked with\s+/i, replacement: "Executed " },
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "will", "have", "your",
  "you", "are", "our", "who", "all", "can", "into", "more", "about", "work",
  "team", "role", "experience", "years", "strong", "using", "build", "design",
  "skills", "ability", "working", "required", "preferred", "plus", "good", "must",
  "looking", "candidate", "responsibilities", "qualifications", "including",
  "knowledge", "across", "within", "excellent", "great", "company", "business",
  "position", "based", "join", "help", "support", "environment", "opportunity",
  "remote", "full", "time", "part", "level", "senior", "junior", "ensure",
  "understand", "related", "their", "them", "they", "been", "being", "also",
  "other", "some", "such", "well", "very", "high", "like", "make", "made",
  "need", "needs", "shall", "would", "could", "should", "what", "when", "where",
  "which", "while", "through", "between", "after", "before", "during", "under",
  "above", "apply", "please", "degree", "bachelor", "master", "computer",
]);

const escapeRegExp = (str = "") => String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const KEYWORD_ALIASES = {
  sql: ["sql", "mysql", "postgresql", "postgres", "t-sql", "pl/sql", "sqlite", "bigquery", "snowflake"],
  "node.js": ["node.js", "nodejs", "node js"],
  "next.js": ["next.js", "nextjs", "next js"],
  "tailwind css": ["tailwind css", "tailwindcss", "tailwind"],
  "rest api": ["rest api", "restful api", "rest apis", "restful"],
  "ci/cd": ["ci/cd", "cicd", "ci-cd", "continuous integration"],
  "a/b testing": ["a/b testing", "ab testing", "a/b test", "split testing"],
  "data visualization": ["data visualization", "data visualisation", "visualization", "visualizations"],
  "data cleaning": ["data cleaning", "data wrangling", "data preprocessing"],
  etl: ["etl", "extract transform load", "data extraction & transformation", "data integration"],
  eda: ["eda", "exploratory data analysis"],
  statistics: ["statistics", "statistical analysis", "descriptive statistics", "hypothesis testing"],
  "business intelligence": ["business intelligence"],
  "power bi": ["power bi", "powerbi"],
  "data modeling": ["data modeling", "data modelling", "data model", "data models", "star schema"],
  "vector database": ["vector database", "vector db", "pinecone", "chromadb", "chroma", "weaviate", "qdrant", "faiss"],
  "scikit-learn": ["scikit-learn", "sklearn"],
  go: ["golang"],
  "react native": ["react native", "react-native"],
};

const regexCache = new Map();

const buildBoundaryRegex = (term = "") => {
  const key = term.toLowerCase().trim();
  if (regexCache.has(key)) return regexCache.get(key);

  const escaped = escapeRegExp(key).replace(/\s+/g, "\\s+");
  let pattern;
  if (key === "sql") {
    pattern = `(?<![a-z0-9])sql(?![a-z0-9])`;
  } else if (key === "c#") {
    pattern = `(?<![a-z0-9])c#(?![a-z0-9])`;
  } else if (key === "c++") {
    pattern = `(?<![a-z0-9])c\\+\\+(?![a-z0-9])`;
  } else if (key === ".net") {
    pattern = `(?:(?<![a-z0-9])|(?<=\\basp)|(?<=\\bvb))\\.net(?![a-z0-9])`;
  } else if (key === "java") {
    pattern = `(?<![a-z0-9])java(?!script|[a-z0-9])`;
  } else {
    pattern = `(?<![a-z0-9])${escaped}(?![a-z0-9])`;
  }

  const re = new RegExp(pattern, "i");
  regexCache.set(key, re);
  return re;
};

/**
 * Accurate keyword matcher avoiding false substring hits
 * (e.g., "AI" in "email", "SQL" in "NoSQL", "Java" in "JavaScript", "Git" in "digital").
 */
export const matchesKeyword = (text = "", keyword = "") => {
  if (!text || !keyword) return false;
  const kwLower = String(keyword).toLowerCase().trim();
  if (!kwLower) return false;

  if (kwLower === "go") {
    return /(?<![a-z0-9])golang(?![a-z0-9])/i.test(text) || /(?<![a-z0-9])Go(?![a-z0-9])/.test(text);
  }
  if (kwLower === "excel") {
    return /(?<![a-z0-9])excel(?![a-z0-9])(?!\s+(?:at|in|with|under|as|by|even|beyond|further|globally|fast)\b)/i.test(text);
  }
  if (kwLower === "r") {
    return /\b(?:r\s+(?:programming|language|scripts?|packages?|markdown)|rstudio)\b/i.test(text) || /(?:python|sql|sas|matlab|scala)\s*[,/&]\s*R(?![a-z0-9+#])|\bR\s*[,/&]\s*(?:python|sql|sas|matlab|scala)\b/.test(text);
  }

  const variants = KEYWORD_ALIASES[kwLower] || [kwLower];
  return variants.some((v) => buildBoundaryRegex(v).test(text));
};

export const extractResumeSkills = (text = "") => {
  if (!text) return [];
  const found = [];
  for (const token of KNOWN_TECH_TOKENS) {
    if (matchesKeyword(text, token)) {
      found.push(token);
    }
  }
  return Array.from(new Set(found));
};

const detectTargetRole = (targetRole = "", resumeText = "") => {
  if (targetRole?.trim()) return targetRole.trim();
  const sample = resumeText.slice(0, 1000);
  for (const bank of ROLE_BANKS) {
    if (bank.match.test(sample)) return bank.label;
  }
  return "Software Engineer";
};

const extractJdFrequentTerms = (jobDescription = "") => {
  if (!jobDescription?.trim()) return [];
  const counts = new Map();
  const words = jobDescription
    .replace(/[^a-zA-Z0-9+#./\s-]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^[./-]+|[./-]+$/g, "").trim())
    .filter((w) => w.length >= 4 && !/^\d+$/.test(w) && !STOP_WORDS.has(w.toLowerCase()));

  for (const word of words) {
    const key = word.toLowerCase();
    counts.set(key, { label: word, count: (counts.get(key)?.count || 0) + 1 });
  }

  return Array.from(counts.values())
    .filter((entry) => entry.count >= 2)
    .sort((a, b) => b.count - a.count)
    .map((entry) => entry.label)
    .slice(0, 12);
};

const extractCandidateKeywords = (targetRole = "", jobDescription = "", resumeText = "") => {
  const roleContext = `${targetRole} ${jobDescription}`.trim();

  let bankKeywords = [];
  for (const bank of ROLE_BANKS) {
    if (bank.match.test(roleContext) || (!targetRole && bank.match.test(resumeText.slice(0, 1000)))) {
      bankKeywords = [...bank.keywords];
      break;
    }
  }
  if (bankKeywords.length === 0) {
    bankKeywords = ROLE_BANKS[ROLE_BANKS.length - 1].keywords;
  }

  const jdKnown = jobDescription
    ? KNOWN_TECH_TOKENS.filter((kw) => matchesKeyword(jobDescription, kw))
    : [];
  const jdFrequent = extractJdFrequentTerms(jobDescription);

  const unique = new Map();
  for (const kw of [...jdKnown, ...bankKeywords, ...jdFrequent]) {
    const key = kw.toLowerCase();
    if (!unique.has(key)) unique.set(key, kw);
    if (unique.size >= 20) break;
  }
  return Array.from(unique.values());
};

const DATE_RANGE_REGEX =
  /\b(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|(?:19|20)\d{2})\s*(?:[-–—to]+)\s*(?:present|current|now|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|(?:19|20)\d{2})\b/i;

const groupExperienceEntries = (lines = [], fallbackRole = "") => {
  if (!lines.length) return [];
  const entries = [];
  let current = null;
  const isBullet = (l) => /^[•*\-–▪●‣]\s*/.test(l);
  const cleanBullet = (l) => l.replace(/^[•*\-–▪●‣]\s*/, "").trim();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const dateMatch = line.match(DATE_RANGE_REGEX);
    const looksLikeHeader =
      !isBullet(line) &&
      line.length <= 120 &&
      (Boolean(dateMatch) || (/(\||—|–| at | @ )/.test(line) && line.length <= 95 && !/[.!?]$/.test(line)));

    if (looksLikeHeader) {
      if (current && (current.bullets.length || current.role)) entries.push(current);
      const period = dateMatch ? dateMatch[0].trim() : "";
      const withoutDate = period
        ? line.replace(DATE_RANGE_REGEX, "").replace(/[|,\-–—]+\s*$/, "").trim()
        : line;
      const parts = withoutDate.split(/\s*(?:\||—|–| at | @ )\s*/).filter(Boolean);
      current = {
        role: (parts[0] || fallbackRole || "Experience").slice(0, 90),
        company: (parts.slice(1).join(" · ") || "").slice(0, 90),
        period,
        bullets: [],
      };
      continue;
    }

    const cleaned = cleanBullet(line);
    if (cleaned.length <= 6) continue;
    if (!current) current = { role: fallbackRole || "Experience", company: "", period: "", bullets: [] };
    current.bullets.push(cleaned);
  }

  if (current && (current.bullets.length || current.role)) entries.push(current);
  return entries.slice(0, 5).map((e) => ({ ...e, bullets: e.bullets.slice(0, 6) }));
};

const groupProjectEntries = (lines = []) => {
  if (!lines.length) return [];
  const entries = [];
  let current = null;
  const isBullet = (l) => /^[•*\-–▪●‣]\s*/.test(l);
  const cleanBullet = (l) => l.replace(/^[•*\-–▪●‣]\s*/, "").trim();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const looksLikeTitle =
      !isBullet(line) &&
      line.length >= 3 &&
      line.length <= 95 &&
      !/[.!?]$/.test(line) &&
      (/\||:|—|–|\(/.test(line) || line.split(/\s+/).length <= 8);

    if (looksLikeTitle && (!current || current.bullets.length > 0)) {
      if (current) entries.push(current);
      const parts = line.split(/\s*(?:\||:|—|–)\s*/).filter(Boolean);
      current = {
        name: (parts[0] || line).slice(0, 80),
        tech: (parts.slice(1).join(" · ") || "").slice(0, 90),
        bullets: [],
      };
      continue;
    }

    const cleaned = cleanBullet(line);
    if (cleaned.length <= 3) continue;
    if (!current) current = { name: "Selected Projects", tech: "", bullets: [] };
    const prev = current.bullets[current.bullets.length - 1];
    const isContinuation =
      !isBullet(line) &&
      prev &&
      (!/[.!?]$/.test(prev) || /^[a-z(,;:]/.test(cleaned));
    if (isContinuation) {
      current.bullets[current.bullets.length - 1] = `${prev} ${cleaned}`.replace(/\s+/g, " ").trim();
    } else {
      current.bullets.push(cleaned);
    }
  }

  if (current) entries.push(current);
  return entries.slice(0, 5).map((p) => ({ ...p, bullets: p.bullets.slice(0, 5) }));
};

const improveBulletWording = (bullet = "") => {
  let updated = bullet.trim();
  for (const rule of WEAK_OPENERS) {
    if (rule.pattern.test(updated)) {
      updated = updated.replace(rule.pattern, rule.replacement);
      break;
    }
  }
  return updated;
};

const parseResumeStructure = (resumeText = "", userProfile = {}, roleTitle = "") => {
  const lines = resumeText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const emailMatch = resumeText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = resumeText.match(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3,4}\)[\s.-]?|\d{3,5}[\s.-])\d{3,5}[\s.-]?\d{3,4}\b|\+?\d{10,13}\b/
  );
  const linkedinMatch = resumeText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const githubMatch = resumeText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);

  const fullName =
    userProfile.name ||
    lines.find((l) => l.length >= 3 && l.length <= 44 && !/@|\d{4}|http|linkedin|github|resume|cv/i.test(l)) ||
    "Candidate Name";

  const contact = [
    userProfile.email || emailMatch?.[0],
    userProfile.phone || phoneMatch?.[0],
    userProfile.location,
    userProfile.linkedinUrl || linkedinMatch?.[0],
    userProfile.portfolioUrl || githubMatch?.[0],
  ]
    .filter(Boolean)
    .join("  |  ");

  const sectionBuckets = {
    summary: [],
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
  };

  let active = "summary";
  for (const line of lines.slice(1)) {
    const clean = line.replace(/[:\-–—|]+$/g, "").trim();
    if (/^(professional\s+|career\s+)?(summary|objective|profile|about(\s+me)?)$/i.test(clean)) {
      active = "summary";
      continue;
    }
    if (/^(technical\s+|core\s+|key\s+)?(skills|technologies|tech stack|tools|competencies)$/i.test(clean)) {
      active = "skills";
      continue;
    }
    if (/^(work\s+|professional\s+|relevant\s+)?(experience|employment|internships?|career history)$/i.test(clean)) {
      active = "experience";
      continue;
    }
    if (/^(key\s+|selected\s+|academic\s+|personal\s+)?projects?$/i.test(clean)) {
      active = "projects";
      continue;
    }
    if (/^(education|academics?|academic background|qualifications?)$/i.test(clean)) {
      active = "education";
      continue;
    }
    if (/^(certifications?|certificates?|licenses?|awards?|achievements?|honors?)$/i.test(clean)) {
      active = "certifications";
      continue;
    }
    if (emailMatch?.[0] && line.includes(emailMatch[0])) continue;
    if (phoneMatch?.[0] && line.replace(/\s+/g, "").includes(phoneMatch[0].replace(/\s+/g, "")) && line.length < 70) continue;
    sectionBuckets[active].push(line);
  }

  const parsedSkills = sectionBuckets.skills
    .join(", ")
    .split(/[,•|;\n]+/)
    .map((s) => s.replace(/^[^:]+:\s*/, "").trim())
    .filter((s) => s.length >= 2 && s.length <= 36 && !/^\d+$/.test(s));

  const detectedKnown = extractResumeSkills(resumeText);

  const skills = Array.from(
    new Set([...(userProfile.skills || []), ...parsedSkills, ...detectedKnown])
  ).slice(0, 26);

  const experience = groupExperienceEntries(sectionBuckets.experience, roleTitle);
  const projects = groupProjectEntries(sectionBuckets.projects);
  const educationLines = sectionBuckets.education.filter((l) => l.length > 4).slice(0, 5);
  const certificationLines = sectionBuckets.certifications
    .map((l) => l.replace(/^[•*\-–▪●‣]\s*/, "").trim())
    .filter((l) => l.length > 4)
    .slice(0, 8);

  const summary =
    sectionBuckets.summary.join(" ").slice(0, 460) ||
    `Detail-oriented ${roleTitle} skilled in ${skills.slice(0, 6).join(", ") || "analytical and engineering workflows"}, focused on delivering measurable, business-ready impact.`;

  return {
    fullName,
    contact,
    targetTitle: roleTitle,
    summary,
    skills,
    experience,
    projects,
    education: educationLines.map((line) => ({ degree: line, school: "", period: "" })),
    certifications: certificationLines,
  };
};

const safeParseJson = (rawText = "") => {
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("Could not parse structured JSON from Gemini response.");
  }
};

const METRIC_PATTERN = /\b(?:\d+(?:\.\d+)?%|\$\d[\d,.]*|₹\d[\d,.]*|\d+x|(?!20[1-3]\d\b|19\d{2}\b)\d[\d,.]*\+?\s*(?:[a-z&-]+\s+){0,3}(?:users|rows|records|orders|titles|datasets|problems|queries|clients|hours|days|months|years|projects|models|reports|requests|customers|teams|tickets|dashboards|apis|endpoints|features|metrics|sales|kpis?|k|m))\b/gi;

const computeBreakdown = ({ resumeText, keywords, matchedKeywords }) => {
  const keywordScore = Math.round(
    keywords.length > 0 ? (matchedKeywords.length / keywords.length) * 45 : 22
  );

  const metricsMatches = resumeText.match(METRIC_PATTERN) || [];
  const metricsCount = metricsMatches.length;
  const metricScore = Math.min(20, Math.round(metricsCount * 3.5));

  const verbHits = ACTION_VERBS.filter((v) => buildBoundaryRegex(v).test(resumeText)).length;
  const verbScore = Math.min(15, Math.round(verbHits * 1.9));

  const structureChecks = [
    { ok: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(resumeText), label: "email" },
    { ok: /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3,4}\)[\s.-]?|\d{3,5}[\s.-])\d{3,5}[\s.-]?\d{3,4}|\+?\d{10,13}/.test(resumeText), label: "phone" },
    { ok: /linkedin/i.test(resumeText), label: "LinkedIn" },
    { ok: /skill/i.test(resumeText), label: "Skills section" },
    { ok: /experience|internship|employment|projects?/i.test(resumeText), label: "Experience / Projects section" },
    { ok: /project/i.test(resumeText), label: "Projects section" },
    { ok: /education|b\.?tech|b\.?sc|bachelor|master|university|college/i.test(resumeText), label: "Education section" },
    { ok: resumeText.length >= 650 && resumeText.length <= 9500, label: "Optimal length" },
  ];
  const passedChecks = structureChecks.filter((c) => c.ok).length;
  const missingStructure = structureChecks.filter((c) => !c.ok).map((c) => c.label);
  const structureScore = Math.round((passedChecks / structureChecks.length) * 20);

  const total = Math.max(18, Math.min(98, keywordScore + metricScore + verbScore + structureScore));

  return {
    total,
    metricsCount,
    verbHits,
    missingStructure,
    scoreBreakdown: [
      {
        key: "keywords",
        label: "Keyword Relevance",
        score: keywordScore,
        max: 45,
        detail: `${matchedKeywords.length} of ${keywords.length} role/JD terms matched`,
      },
      {
        key: "metrics",
        label: "Quantified Impact",
        score: metricScore,
        max: 20,
        detail: `${metricsCount} measurable metric${metricsCount === 1 ? "" : "s"} detected`,
      },
      {
        key: "verbs",
        label: "Action Verbs",
        score: verbScore,
        max: 15,
        detail: `${verbHits} strong ownership verb${verbHits === 1 ? "" : "s"} found`,
      },
      {
        key: "structure",
        label: "ATS Structure",
        score: structureScore,
        max: 20,
        detail:
          missingStructure.length === 0
            ? "All core ATS sections detected"
            : `Missing: ${missingStructure.slice(0, 3).join(", ")}`,
      },
    ],
  };
};

const buildFallbackReport = ({ resumeText, targetRole, jobDescription, userProfile = {} }) => {
  const resolvedRole = detectTargetRole(targetRole, resumeText);
  const keywords = extractCandidateKeywords(resolvedRole, jobDescription, resumeText);

  const matchedKeywords = keywords.filter((kw) => matchesKeyword(resumeText, kw));
  const missingKeywords = keywords.filter((kw) => !matchesKeyword(resumeText, kw));

  const { total: originalScore, metricsCount, verbHits, missingStructure, scoreBreakdown } =
    computeBreakdown({ resumeText, keywords, matchedKeywords });

  const parsedResume = parseResumeStructure(resumeText, userProfile, resolvedRole);

  const topMatched = matchedKeywords.slice(0, 6);
  const enhancedSummary = `${resolvedRole} with hands-on experience in ${
    topMatched.join(", ") || parsedResume.skills.slice(0, 6).join(", ") || "analytical and technical problem-solving"
  }. Focused on translating complex requirements into reliable, well-structured deliverables and measurable outcomes.`;

  let strengthenedBulletCount = 0;
  const bulletDiffs = [];

  const updatedExperience = parsedResume.experience.map((exp) => ({
    ...exp,
    bullets: exp.bullets.map((b) => {
      const next = improveBulletWording(b);
      if (next !== b) {
        strengthenedBulletCount += 1;
        if (bulletDiffs.length < 2) {
          bulletDiffs.push({
            section: exp.company ? `Experience · ${exp.company}` : "Experience Bullet",
            before: b,
            after: next,
            reason: "Replaces passive opener with a direct, ATS-friendly ownership verb.",
          });
        }
      }
      return next;
    }),
  }));

  const updatedProjects = parsedResume.projects.map((proj) => ({
    ...proj,
    bullets: proj.bullets.map((b) => {
      const next = improveBulletWording(b);
      if (next !== b) {
        strengthenedBulletCount += 1;
        if (bulletDiffs.length < 3) {
          bulletDiffs.push({
            section: `Project · ${proj.name}`,
            before: b,
            after: next,
            reason: "Leads with an action verb so recruiters scan impact faster.",
          });
        }
      }
      return next;
    }),
  }));

  const structureGain = missingStructure.length > 0 ? Math.min(6, missingStructure.length * 2) : 2;
  const verbGain = Math.min(5, strengthenedBulletCount * 2 + (verbHits < 6 ? 2 : 1));
  const alignmentGain = topMatched.length > 0 ? 4 : 2;
  const boostedScore = Math.min(95, originalScore + Math.min(14, structureGain + verbGain + alignmentGain));
  const recommendedKeywords = missingKeywords.slice(0, 8);

  const diffs = [
    {
      section: "Professional Summary",
      before: parsedResume.summary.slice(0, 260) || "Generic or missing summary section.",
      after: enhancedSummary,
      reason: `Positions your opening pitch directly for "${resolvedRole}" and surfaces your verified skills at the top of the page.`,
    },
    ...bulletDiffs,
  ];

  if (metricsCount < 3) {
    diffs.push({
      section: "Quantified Impact Tip",
      before: `${metricsCount} measurable metric${metricsCount === 1 ? "" : "s"} detected across bullets.`,
      after: "Pattern: Action Verb + Tool/Method + Verified Outcome (e.g., \"Automated weekly SQL reporting, cutting manual prep time by 40%\").",
      reason: "ATS ranking and hiring managers strongly favor concrete numbers over task descriptions.",
    });
  }

  const suggestions = [
    missingKeywords.length > 0
      ? `Only if you genuinely have hands-on experience, work these role terms into projects or skills: ${recommendedKeywords.slice(0, 6).join(", ")}.`
      : "Excellent keyword alignment for this role — paste a specific Job Description to check company-exact terms.",
    metricsCount < 3
      ? "Add at least 3 quantified outcomes (%, hours saved, revenue/cost impact, records processed, accuracy lift)."
      : "Strong metric density — surface your highest-impact quantified bullets at the top of each role.",
    ...(missingStructure.length > 0
      ? [`Consider adding missing ATS elements: ${missingStructure.slice(0, 4).join(", ")}.`]
      : []),
    "Run a fresh Boost & Export PDF when the neural rewrite engine is available to unlock line-by-line bullet upgrades.",
  ];

  return {
    targetRole: resolvedRole,
    originalScore,
    boostedScore,
    scoreBreakdown,
    matchedKeywords,
    missingKeywords,
    addedKeywords: [],
    recommendedKeywords,
    suggestions,
    summaryChanges:
      "Smart audit fallback used. Restructured into clean single-column ATS format and tightened summary/openers — zero skills or employers fabricated.",
    diffs,
    rewrittenResume: {
      ...parsedResume,
      summary: enhancedSummary,
      experience: updatedExperience,
      projects: updatedProjects,
    },
    usedFallback: true,
    updatedAt: new Date(),
  };
};

const callGemini = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") return null;

  const primary = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const models = Array.from(
    new Set(["gemini-flash-latest", "gemini-3-flash-preview", primary, "gemini-3.1-flash-lite", "gemini-flash-lite-latest"])
  );
  let lastErr;

  for (const model of models) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const { data } = await axios.post(
        endpoint,
        {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0,
            responseMimeType: "application/json",
          },
        },
        { timeout: 20000 }
      );

      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("Gemini API returned an empty response.");
      return safeParseJson(text);
    } catch (err) {
      lastErr = err;
      const code = err.response?.status;
      const isTimeoutOrNet = err.code === "ECONNABORTED" || err.code === "ETIMEDOUT" || /timeout/i.test(err.message || "");
      if (isTimeoutOrNet || [404, 429, 500, 502, 503, 504].includes(code)) {
        console.warn(`Gemini ATS model "${model}" returned ${code}, trying fallback...`);
        continue;
      }
      throw err;
    }
  }
  throw lastErr || new Error("All Gemini models unavailable.");
};

const BULLET_VERB_UPGRADES = [
  [/^responsible for\s+(?:making|creating|building)\s+/i, "Engineered and delivered "],
  [/^responsible for\s+/i, "Led and delivered "],
  [/^worked on\s+/i, "Developed "],
  [/^helped (?:with|to)\s+/i, "Collaborated to deliver "],
  [/^assisted (?:in|with)\s+/i, "Supported delivery of "],
  [/^made\s+/i, "Built "],
  [/^used\s+(.+?)\s+to\s+/i, "Applied $1 to "],
  [/^performed\s+/i, "Executed and analyzed "],
  [/^cleaned data\b/i, "Automated data cleaning"],
  [/^cleaned\s+/i, "Streamlined and cleaned "],
  [/^visualized\s+/i, "Designed and visualized "],
  [/^modeled\s+/i, "Architected and modeled "],
  [/^created\s+/i, "Engineered "],
  [/^built\s+/i, "Designed and built "],
  [/^analyzed\s+/i, "Analyzed and synthesized "],
];

const polishBulletVerbs = (rewritten = {}) => {
  if (!rewritten || typeof rewritten !== "object") return rewritten;
  const upgrade = (b = "") => {
    let out = String(b).trim();
    for (const [rx, rep] of BULLET_VERB_UPGRADES) {
      if (rx.test(out)) {
        out = out.replace(rx, rep);
        break;
      }
    }
    return out;
  };
  const upgradeEntries = (arr) =>
    Array.isArray(arr)
      ? arr.map((e) => ({ ...e, bullets: Array.isArray(e.bullets) ? e.bullets.map(upgrade) : [] }))
      : [];

  // Ensure summary uses crisp ownership verbs while keeping every fact intact
  let summary = String(rewritten.summary || "").trim();
  summary = summary.replace(/\bSeeking a\b/gi, "Targeting a").replace(/\bwith hands-on experience in\b/gi, "delivering data solutions with");

  return {
    ...rewritten,
    summary,
    experience: upgradeEntries(rewritten.experience),
    projects: upgradeEntries(rewritten.projects),
  };
};

const enrichContact = (rewritten = {}, userProfile = {}) => {
  if (!rewritten || typeof rewritten !== "object") return rewritten;
  const parts = String(rewritten.contact || "")
    .split(/\s*[·•|]\s*/)
    .map((x) => x.trim())
    .filter(Boolean);
  const hay = parts.join(" ").toLowerCase();
  const addIfMissing = (val, token) => {
    const clean = String(val || "").trim();
    if (!clean) return;
    if (!hay.includes(clean.toLowerCase()) && !(token && hay.includes(token))) {
      parts.push(clean);
    }
  };
  addIfMissing(userProfile.email, "@");
  addIfMissing(userProfile.phone, "");
  addIfMissing(userProfile.location, "");
  addIfMissing(userProfile.linkedinUrl, "linkedin.com");
  addIfMissing(userProfile.portfolioUrl, "github.com");
  return { ...rewritten, contact: parts.join(" · ") };
};

const flattenRewrittenText = (r = {}) => {
  if (!r || typeof r !== "object") return "";
  const chunks = [
    r.fullName || "",
    r.targetTitle || "",
    r.contact || "",
    r.summary ? `SUMMARY\n${r.summary}` : "",
    Array.isArray(r.skills) && r.skills.length ? `SKILLS\n${r.skills.join(", ")}` : "",
    Array.isArray(r.experience) && r.experience.length
      ? `EXPERIENCE\n${r.experience.flatMap((e) => [e.role, e.company, e.period, ...(e.bullets || [])]).filter(Boolean).join("\n")}`
      : "",
    Array.isArray(r.projects) && r.projects.length
      ? `PROJECTS\n${r.projects.flatMap((pr) => [pr.name, pr.tech, ...(pr.bullets || [])]).filter(Boolean).join("\n")}`
      : "",
    Array.isArray(r.education) && r.education.length
      ? `EDUCATION\n${r.education.flatMap((ed) => [ed.degree, ed.school, ed.period]).filter(Boolean).join("\n")}`
      : "",
    Array.isArray(r.certifications) && r.certifications.length
      ? `CERTIFICATIONS\n${r.certifications.join("\n")}`
      : "",
  ];
  return chunks.filter(Boolean).join("\n");
};

export const analyzeAndBoostResume = async ({
  resumeText,
  targetRole = "",
  jobDescription = "",
  userProfile = {},
  verifiedSkills = [],
  verifiedAchievements = [],
  mode = "boost",
}) => {
  if (!resumeText?.trim()) {
    throw new Error("Resume text is empty. Please upload a valid resume first.");
  }

  const cleanVerifiedSkills = Array.isArray(verifiedSkills) ? verifiedSkills.map((v) => String(v).trim()).filter(Boolean) : [];
  const cleanAchievements = Array.isArray(verifiedAchievements) ? verifiedAchievements.map((v) => String(v).trim()).filter(Boolean) : [];
  const profileExtras = [
    userProfile?.linkedinUrl ? `LinkedIn: ${userProfile.linkedinUrl}` : "",
    userProfile?.portfolioUrl ? `Portfolio: ${userProfile.portfolioUrl}` : "",
    cleanVerifiedSkills.length ? `Candidate-verified additional skills: ${cleanVerifiedSkills.join(", ")}` : "",
    cleanAchievements.length ? `Candidate-verified project outcomes / metrics:\n${cleanAchievements.map((a) => "- " + a).join("\n")}` : "",
  ].filter(Boolean).join("\n");
  const augmentedResumeText = profileExtras ? `${resumeText}\n\nADDITIONAL VERIFIED PROFILE INFO:\n${profileExtras}` : resumeText;

  const resolvedRole = detectTargetRole(targetRole, resumeText);
  const candidateKeywords = extractCandidateKeywords(resolvedRole, jobDescription, augmentedResumeText);
  const localMatched = candidateKeywords.filter((kw) => matchesKeyword(resumeText, kw));
  const localBreakdown = computeBreakdown({
    resumeText,
    keywords: candidateKeywords,
    matchedKeywords: localMatched,
  }).scoreBreakdown;

  const prompt = `
You are an expert ATS (Applicant Tracking System) evaluator and technical resume editor.
Analyze the candidate's resume honestly against the target role and job description.
STRICT RULE: Never fabricate employers, degrees, certifications, metrics, or skills not supported by the original resume. Merge any wrapped PDF line fragments into single crisp bullets, fix duplicate words in the summary, start every bullet with a strong power action verb (Engineered, Delivered, Automated, Architected, Analyzed, Built, Optimized), keep EVERY real number/metric from the original resume (e.g., 15,000+ records, 7,000+ titles), NEVER drop, shorten, or omit any exact skill or phrase that already appears in the original resume (for example, keep exact 'Data Visualization' rather than shortening to 'Visualization'). Rewrite every bullet using strong ownership verbs while preserving EVERY single real number, count, dataset size, and coding-problem stat (e.g., 3 projects, 7,000+ titles, 15,000+ records, 400+ problems).

Target Role: ${resolvedRole}
Mode: ${mode}
Job Description:
${jobDescription || "Not provided — evaluate against strong industry standards for the Target Role."}

Original Resume:
${augmentedResumeText}

Return ONLY valid JSON with this exact shape:
{
  "originalScore": number (0-100),
  "boostedScore": number (0-100),
  "matchedKeywords": string[],
  "missingKeywords": string[],
  "addedKeywords": string[],
  "recommendedKeywords": string[],
  "suggestions": string[],
  "summaryChanges": string,
  "diffs": [
    { "section": string, "before": string, "after": string, "reason": string }
  ],
  "rewrittenResume": {
    "fullName": string,
    "contact": string,
    "targetTitle": string,
    "summary": string,
    "skills": string[],
    "experience": [
      { "role": string, "company": string, "period": string, "bullets": string[] }
    ],
    "projects": [
      { "name": string, "tech": string, "bullets": string[] }
    ],
    "education": [
      { "degree": string, "school": string, "period": string }
    ],
    "certifications": string[]
  }
}
`.trim();

  try {
    const parsed = await callGemini(prompt);
    if (!parsed) {
      {
        const fb = buildFallbackReport({ resumeText: augmentedResumeText, targetRole: resolvedRole, jobDescription, userProfile });
        if (fb.rewrittenResume) {
          fb.rewrittenResume = enrichContact(fb.rewrittenResume, userProfile);
          if (cleanVerifiedSkills.length) {
            const existingLower = new Set((fb.rewrittenResume.skills || []).map((x) => String(x).toLowerCase()));
            const add = cleanVerifiedSkills.filter((sk) => !existingLower.has(sk.toLowerCase()));
            fb.rewrittenResume.skills = [...(fb.rewrittenResume.skills || []), ...add];
          }
          if (cleanAchievements.length) {
            const existingProjs = Array.isArray(fb.rewrittenResume.projects) ? [...fb.rewrittenResume.projects] : [];
            if (existingProjs.length > 0) {
              existingProjs[0] = { ...existingProjs[0], bullets: [...(existingProjs[0].bullets || []), ...cleanAchievements] };
            } else {
              existingProjs.push({ name: "Verified Key Outcomes", tech: "", bullets: cleanAchievements });
            }
            fb.rewrittenResume.projects = existingProjs;
          }
          const rwText = flattenRewrittenText(fb.rewrittenResume);
          const rwMatched = candidateKeywords.filter((kw) => matchesKeyword(rwText, kw));
          const rwCalc = computeBreakdown({ resumeText: rwText, keywords: candidateKeywords, matchedKeywords: rwMatched });
          fb.boostedScoreBreakdown = rwCalc.scoreBreakdown;
          fb.boostedScore = Math.max(fb.originalScore, rwCalc.total);
        }
        return fb;
      }
    }

    const enrichedRewritten = parsed.rewrittenResume ? enrichContact(parsed.rewrittenResume, userProfile) : null;
    const polishedRewritten = enrichedRewritten ? polishBulletVerbs(enrichedRewritten) : null;
    // Never allow AI rewriting to accidentally DROP a real keyword the candidate already had!
    if (polishedRewritten) {
      let rwPreviewText = flattenRewrittenText(polishedRewritten);
      // 1) Restore any accidentally dropped real matched keywords
      if (localMatched.length) {
        const dropped = localMatched.filter((kw) => !matchesKeyword(rwPreviewText, kw));
        if (dropped.length) {
          polishedRewritten.skills = Array.from(new Set([...(polishedRewritten.skills || []), ...dropped]));
        }
      }
      // 2) Preserve any real quantified achievement dropped by the LLM while tightening prose
      const origStats = Array.from(new Set((resumeText.match(METRIC_PATTERN) || []).map((x) => x.trim())));
      const rwStatsCount = (rwPreviewText.match(METRIC_PATTERN) || []).length;
      if (origStats.length > rwStatsCount) {
        const rwLower = rwPreviewText.toLowerCase();
        const missingStats = origStats.filter((st) => !rwLower.includes(st.toLowerCase().slice(0, 8)));
        if (missingStats.length > 0 && missingStats.some((st) => /\d/.test(st))) {
          const statNote = `Key verified scale & volume: ${missingStats.slice(0, 4).join(", ")}.`;
          polishedRewritten.summary = [polishedRewritten.summary, statNote].filter(Boolean).join(" ").trim();
        }
      }
    }
    if (polishedRewritten && cleanVerifiedSkills.length) {
      const existingLower = new Set((polishedRewritten.skills || []).map((x) => String(x).toLowerCase()));
      polishedRewritten.skills = [
        ...(polishedRewritten.skills || []),
        ...cleanVerifiedSkills.filter((sk) => !existingLower.has(sk.toLowerCase())),
      ];
    }
    const rwText = polishedRewritten ? flattenRewrittenText(polishedRewritten) : augmentedResumeText;
    const rwMatched = candidateKeywords.filter((kw) => matchesKeyword(rwText, kw));
    const rwMissing = candidateKeywords.filter((kw) => !matchesKeyword(rwText, kw));
    const origCalc = computeBreakdown({ resumeText, keywords: candidateKeywords, matchedKeywords: localMatched });
    const rwCalc = computeBreakdown({ resumeText: rwText, keywords: candidateKeywords, matchedKeywords: rwMatched });
    const realOrig = Math.max(0, Math.min(100, origCalc.total));
    const realBoost = Math.max(realOrig, Math.min(98, rwCalc.total));

    return {
      targetRole: resolvedRole,
      originalScore: realOrig,
      boostedScore: realBoost,
      scoreBreakdown: origCalc.scoreBreakdown,
      boostedScoreBreakdown: rwCalc.scoreBreakdown,
      matchedKeywords: rwMatched.length ? rwMatched : (Array.isArray(parsed.matchedKeywords) ? parsed.matchedKeywords : []),
      missingKeywords: rwMissing,
      addedKeywords: cleanVerifiedSkills,
      recommendedKeywords: rwMissing.slice(0, 10),
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      summaryChanges: parsed.summaryChanges || "",
      diffs: Array.isArray(parsed.diffs) ? parsed.diffs : [],
      rewrittenResume: polishedRewritten,
      usedFallback: false,
      updatedAt: new Date(),
    };
  } catch (err) {
    console.warn("Gemini ATS engine failed, using fallback scoring:", err.message);
    {
        const fb = buildFallbackReport({ resumeText: augmentedResumeText, targetRole: resolvedRole, jobDescription, userProfile });
        if (fb.rewrittenResume) {
          fb.rewrittenResume = enrichContact(fb.rewrittenResume, userProfile);
          if (cleanVerifiedSkills.length) {
            const existingLower = new Set((fb.rewrittenResume.skills || []).map((x) => String(x).toLowerCase()));
            const add = cleanVerifiedSkills.filter((sk) => !existingLower.has(sk.toLowerCase()));
            fb.rewrittenResume.skills = [...(fb.rewrittenResume.skills || []), ...add];
          }
          if (cleanAchievements.length) {
            const existingProjs = Array.isArray(fb.rewrittenResume.projects) ? [...fb.rewrittenResume.projects] : [];
            if (existingProjs.length > 0) {
              existingProjs[0] = { ...existingProjs[0], bullets: [...(existingProjs[0].bullets || []), ...cleanAchievements] };
            } else {
              existingProjs.push({ name: "Verified Key Outcomes", tech: "", bullets: cleanAchievements });
            }
            fb.rewrittenResume.projects = existingProjs;
          }
          const rwText = flattenRewrittenText(fb.rewrittenResume);
          const rwMatched = candidateKeywords.filter((kw) => matchesKeyword(rwText, kw));
          const rwCalc = computeBreakdown({ resumeText: rwText, keywords: candidateKeywords, matchedKeywords: rwMatched });
          fb.boostedScoreBreakdown = rwCalc.scoreBreakdown;
          fb.boostedScore = Math.max(fb.originalScore, rwCalc.total);
        }
        return fb;
      }
  }
};

export const computeAtsCacheKey = ({
  resumeText = "",
  targetRole = "",
  jobDescription = "",
  userProfile = {},
  verifiedSkills = [],
  verifiedAchievements = [],
  mode = "boost",
}) => {
  const norm = (str) => String(str || "").replace(/\s+/g, " ").trim().toLowerCase();
  const payload = JSON.stringify({
    v: 1, // bump whenever scoring rubric changes
    mode,
    resume: norm(resumeText),
    role: norm(targetRole || detectTargetRole(targetRole, resumeText)),
    jd: norm(jobDescription),
    linkedin: norm(userProfile?.linkedinUrl),
    portfolio: norm(userProfile?.portfolioUrl),
    skills: [...(verifiedSkills || [])].map(norm).filter(Boolean).sort(),
    achievements: [...(verifiedAchievements || [])].map(norm).filter(Boolean).sort(),
  });
  return crypto.createHash("sha256").update(payload).digest("hex").slice(0, 32);
};
