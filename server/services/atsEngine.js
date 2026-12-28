import axios from "axios";

const DEFAULT_MODEL = "gemini-2.5-flash";

const ROLE_BANKS = [
  {
    match: /(data analyst|business analyst|bi analyst|analytics|power bi|tableau)/i,
    keywords: [
      "SQL", "Python", "Excel", "Power BI", "Tableau", "Pandas", "NumPy",
      "Data Visualization", "Dashboard", "KPI", "Statistics", "ETL",
      "Data Cleaning", "A/B Testing", "BigQuery", "Snowflake", "DAX",
      "Looker", "Forecasting", "SQL Joins", "Google Analytics", "Matplotlib",
    ],
  },
  {
    match: /(data scien|machine learning|ml engineer|ai engineer|rag|llm|nlp|deep learning)/i,
    keywords: [
      "Python", "SQL", "Pandas", "NumPy", "Scikit-learn", "PyTorch",
      "TensorFlow", "NLP", "LLM", "RAG", "LangChain", "Transformers",
      "Vector Database", "FastAPI", "Statistics", "Feature Engineering",
      "Deep Learning", "MLOps", "Docker", "AWS", "Evaluation", "Git",
    ],
  },
  {
    match: /(frontend|front-end|react|next\.?js|ui developer)/i,
    keywords: [
      "JavaScript", "TypeScript", "React", "Next.js", "HTML", "CSS",
      "Tailwind CSS", "Redux", "Vite", "REST API", "GraphQL", "Responsive Design",
      "Accessibility", "Performance", "Testing", "Jest", "Playwright", "Git",
    ],
  },
  {
    match: /(backend|back-end|node\.?js|api engineer|server)/i,
    keywords: [
      "Node.js", "Express", "JavaScript", "TypeScript", "Python", "PostgreSQL",
      "MongoDB", "SQL", "Redis", "REST API", "GraphQL", "Microservices",
      "Docker", "Kubernetes", "AWS", "CI/CD", "Authentication", "System Design",
      "Testing", "Git", "Observability",
    ],
  },
  {
    match: /(devops|cloud|sre|platform engineer|infrastructure)/i,
    keywords: [
      "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "CI/CD",
      "GitHub Actions", "Linux", "Bash", "Python", "Prometheus", "Grafana",
      "Networking", "Security", "Load Balancing", "Git",
    ],
  },
  {
    match: /(full[\s-]?stack|software engineer|sde|web developer|mern)/i,
    keywords: [
      "JavaScript", "TypeScript", "React", "Node.js", "Express", "MongoDB",
      "PostgreSQL", "SQL", "REST API", "Tailwind CSS", "Next.js", "Git",
      "Docker", "AWS", "CI/CD", "Testing", "System Design", "Agile",
    ],
  },
];

const ACTION_VERBS = [
  "built", "analyzed", "designed", "developed", "implemented", "automated",
  "optimized", "increased", "reduced", "improved", "led", "created",
  "deployed", "delivered", "engineered", "managed", "visualized", "modeled",
  "launched", "integrated", "streamlined", "orchestrated", "architected",
  "scaled", "forecasted", "queried", "transformed",
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "will", "have", "your",
  "you", "are", "our", "who", "all", "can", "into", "more", "about", "work",
  "team", "role", "experience", "years", "strong", "using", "build", "design",
  "skills", "ability", "working", "required", "preferred", "plus", "good", "must",
  "looking", "candidate", "responsibilities", "qualifications", "including",
  "knowledge", "across", "within", "ability", "excellent", "great",
]);

const KNOWN_TECH_TOKENS = Array.from(
  new Set(ROLE_BANKS.flatMap((b) => b.keywords))
);

const detectTargetRole = (targetRole = "", resumeText = "") => {
  if (targetRole?.trim()) return targetRole.trim();
  const sample = resumeText.slice(0, 800);
  for (const bank of ROLE_BANKS) {
    if (bank.match.test(sample)) {
      if (/data analyst|business analyst/i.test(sample)) return "Data Analyst";
      if (/machine learning|ai engineer|rag|llm/i.test(sample)) return "Applied AI / ML Engineer";
      if (/frontend|react/i.test(sample)) return "Frontend Engineer";
      if (/backend|node/i.test(sample)) return "Backend Engineer";
      if (/devops|cloud/i.test(sample)) return "DevOps / Cloud Engineer";
      return "Full Stack Engineer";
    }
  }
  return "Software Engineer";
};

const extractCandidateKeywords = (targetRole = "", jobDescription = "", resumeText = "") => {
  const roleContext = `${targetRole} ${jobDescription}`.trim();
  const lowerCtx = roleContext.toLowerCase();

  let bankKeywords = [];
  for (const bank of ROLE_BANKS) {
    if (bank.match.test(roleContext) || (!targetRole && bank.match.test(resumeText.slice(0, 900)))) {
      bankKeywords = [...bank.keywords];
      break;
    }
  }
  if (bankKeywords.length === 0) {
    bankKeywords = ROLE_BANKS[ROLE_BANKS.length - 1].keywords;
  }

  const jdKnown = jobDescription
    ? KNOWN_TECH_TOKENS.filter((kw) => lowerCtx.includes(kw.toLowerCase()))
    : [];

  const jdTokens = jobDescription
    ? jobDescription
        .replace(/[^a-zA-Z0-9+#./\s-]/g, " ")
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 4 && !STOP_WORDS.has(t.toLowerCase()))
        .slice(0, 20)
    : [];

  const unique = new Map();
  for (const kw of [...jdKnown, ...bankKeywords, ...jdTokens]) {
    const key = kw.toLowerCase();
    if (!unique.has(key)) unique.set(key, kw);
    if (unique.size >= 18) break;
  }
  return Array.from(unique.values());
};

const parseResumeStructure = (resumeText = "", userProfile = {}, roleTitle = "") => {
  const lines = resumeText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const emailMatch = resumeText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = resumeText.match(/(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{4}/);
  const linkedinMatch = resumeText.match(/linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const githubMatch = resumeText.match(/github\.com\/[a-zA-Z0-9_-]+/i);

  const fullName =
    userProfile.name ||
    lines.find((l) => l.length >= 3 && l.length <= 42 && !/@|\d{5}|http/i.test(l)) ||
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
    const clean = line.replace(/[:\-–|]+$/g, "").trim();
    if (/^(professional\s+)?(summary|objective|profile|about)$/i.test(clean)) {
      active = "summary";
      continue;
    }
    if (/^(technical\s+|core\s+)?(skills|technologies|tech stack|tools)$/i.test(clean)) {
      active = "skills";
      continue;
    }
    if (/^(work\s+|professional\s+)?(experience|employment|internships?)$/i.test(clean)) {
      active = "experience";
      continue;
    }
    if (/^(key\s+|selected\s+|academic\s+)?projects?$/i.test(clean)) {
      active = "projects";
      continue;
    }
    if (/^(education|academics?)$/i.test(clean)) {
      active = "education";
      continue;
    }
    if (/^(certifications?|certificates?|awards?|achievements?)$/i.test(clean)) {
      active = "certifications";
      continue;
    }
    if (emailMatch?.[0] && line.includes(emailMatch[0])) continue;
    sectionBuckets[active].push(line);
  }

  const parsedSkills = sectionBuckets.skills
    .join(", ")
    .split(/[,•|;]+/)
    .map((s) => s.replace(/^[^:]+:\s*/, "").trim())
    .filter((s) => s.length >= 2 && s.length <= 36);

  const detectedKnown = KNOWN_TECH_TOKENS.filter((kw) =>
    resumeText.toLowerCase().includes(kw.toLowerCase())
  );

  const skills = Array.from(
    new Set([...(userProfile.skills || []), ...parsedSkills, ...detectedKnown])
  ).slice(0, 24);

  const cleanBullet = (l) => l.replace(/^[•*\-–▪●]\s*/, "").trim();

  const experienceBullets = sectionBuckets.experience.map(cleanBullet).filter((l) => l.length > 8).slice(0, 12);
  const projectBullets = sectionBuckets.projects.map(cleanBullet).filter((l) => l.length > 8).slice(0, 10);
  const educationLines = sectionBuckets.education.filter((l) => l.length > 4).slice(0, 5);
  const certificationLines = sectionBuckets.certifications.map(cleanBullet).filter((l) => l.length > 4).slice(0, 6);

  const summary =
    sectionBuckets.summary.join(" ").slice(0, 420) ||
    `Detail-oriented ${roleTitle} skilled in ${skills.slice(0, 6).join(", ") || "data & software engineering"}, focused on delivering measurable, business-ready impact.`;

  return {
    fullName,
    contact,
    targetTitle: roleTitle,
    summary,
    skills,
    experience: experienceBullets.length
      ? [{ role: roleTitle, company: "", period: "", bullets: experienceBullets }]
      : [],
    projects: projectBullets.length
      ? [{ name: "Selected Projects", tech: "", bullets: projectBullets }]
      : [],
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
  return JSON.parse(cleaned);
};

const buildFallbackReport = ({ resumeText, targetRole, jobDescription, userProfile = {} }) => {
  const resolvedRole = detectTargetRole(targetRole, resumeText);
  const lowerResume = resumeText.toLowerCase();
  const keywords = extractCandidateKeywords(resolvedRole, jobDescription, resumeText);

  const matchedKeywords = keywords.filter((kw) => lowerResume.includes(kw.toLowerCase()));
  const missingKeywords = keywords.filter((kw) => !lowerResume.includes(kw.toLowerCase()));

  // Honest weighted ATS score calculation
  const keywordScore = keywords.length > 0 ? (matchedKeywords.length / keywords.length) * 45 : 22;
  const metricsCount = (resumeText.match(/\b\d+(?:\.\d+)?%|\$\d+|₹\d+|\b\d+x\b|\b\d{2,}\+?\s*(?:users|rows|records|queries|clients|hours|days|projects|models|reports)\b/gi) || []).length;
  const metricScore = Math.min(18, metricsCount * 3);
  const verbCount = ACTION_VERBS.filter((v) => new RegExp(`\\b${v}\\b`, "i").test(resumeText)).length;
  const verbScore = Math.min(15, verbCount * 1.8);

  const structureChecks = [
    /@/.test(resumeText),
    /(?:\+?\d{1,3}[\s-]?)?\d{8,12}/.test(resumeText),
    /linkedin/i.test(resumeText),
    /skill/i.test(resumeText),
    /experience|internship/i.test(resumeText),
    /project/i.test(resumeText),
    /education/i.test(resumeText),
    resumeText.length >= 600,
  ];
  const structureScore = (structureChecks.filter(Boolean).length / structureChecks.length) * 22;

  const originalScore = Math.max(28, Math.min(91, Math.round(keywordScore + metricScore + verbScore + structureScore)));
  const addedKeywords = missingKeywords.slice(0, 6);
  const boostedScore = Math.min(96, Math.max(originalScore + 10, originalScore + Math.min(18, addedKeywords.length * 3 + 4)));

  const parsedResume = parseResumeStructure(resumeText, userProfile, resolvedRole);
  const enhancedSummary = `Results-driven ${resolvedRole} with hands-on experience in ${
    matchedKeywords.slice(0, 6).join(", ") || parsedResume.skills.slice(0, 6).join(", ") || "analytical problem-solving"
  }. Proven ability to translate raw data and requirements into clean workflows, dashboards, and measurable business outcomes.`;

  const diffs = [
    {
      section: "Professional Summary",
      before: parsedResume.summary.slice(0, 260) || "Generic or missing summary section.",
      after: enhancedSummary,
      reason: `Aligns your opening pitch directly with "${resolvedRole}" and surfaces your highest-signal matched skills immediately for ATS parsers.`,
    },
  ];

  if (missingKeywords.length > 0) {
    diffs.push({
      section: "Skills Coverage",
      before: `Currently highlights ${matchedKeywords.slice(0, 6).join(", ") || "basic keywords"} (${matchedKeywords.length}/${keywords.length} role terms).`,
      after: `Recommended truthful additions (only if you have experience): ${missingKeywords.slice(0, 6).join(", ")}.`,
      reason: "Closing core skill gaps improves ATS keyword recall without fabricating credentials.",
    });
  }

  if (metricsCount < 3) {
    diffs.push({
      section: "Impact Metrics",
      before: "Few quantified outcomes detected in bullet points.",
      after: "Format bullets as: Action Verb + Tool/Method + Quantified Result (e.g., \"Automated SQL reporting pipeline, cutting weekly manual work by 40%\").",
      reason: "Recruiters and ATS ranking models weigh measurable impact far higher than responsibility lists.",
    });
  }

  const suggestions = [
    missingKeywords.length > 0
      ? `Add truthful experience covering: ${missingKeywords.slice(0, 5).join(", ")}.`
      : "Strong role keyword coverage — paste a specific Job Description to check exact gap keywords.",
    metricsCount < 3
      ? "Add 3+ quantified metrics (%, ₹/$, hours saved, records processed, accuracy lift) to bullets."
      : "Nice metric density — make sure top achievements appear in the first 3 lines of each role.",
    "Add a free GEMINI_API_KEY in server/.env (from Google AI Studio) to unlock full LLM line-by-line rewriting.",
  ];

  return {
    targetRole: resolvedRole,
    originalScore,
    boostedScore,
    matchedKeywords,
    missingKeywords,
    addedKeywords,
    suggestions,
    summaryChanges:
      "Analyzed using role-aware ATS heuristics (no GEMINI_API_KEY configured). Zero fabricated skills or jobs were added.",
    diffs,
    rewrittenResume: {
      ...parsedResume,
      summary: enhancedSummary,
    },
    usedFallback: true,
    updatedAt: new Date(),
  };
};

const callGemini = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return null;
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const { data } = await axios.post(
    endpoint,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    },
    { timeout: 45000 }
  );

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini API returned an empty response.");
  return safeParseJson(text);
};

export const analyzeAndBoostResume = async ({
  resumeText,
  targetRole = "",
  jobDescription = "",
  userProfile = {},
  mode = "boost",
}) => {
  if (!resumeText?.trim()) {
    throw new Error("Resume text is empty. Please upload a valid resume first.");
  }

  const resolvedRole = detectTargetRole(targetRole, resumeText);

  const prompt = `
You are an expert ATS (Applicant Tracking System) evaluator and technical resume editor.
Analyze the candidate's resume honestly against the target role and job description.
STRICT RULE: Never fabricate employers, degrees, certifications, metrics, or skills not supported by the original resume. Only improve wording, structure, clarity, action verbs, and natural keyword alignment.

Target Role: ${resolvedRole}
Mode: ${mode}
Job Description:
${jobDescription || "Not provided — evaluate against strong industry standards for the Target Role."}

Original Resume:
${resumeText}

Return ONLY valid JSON with this exact shape:
{
  "originalScore": number (0-100),
  "boostedScore": number (0-100),
  "matchedKeywords": string[],
  "missingKeywords": string[],
  "addedKeywords": string[],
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
      return buildFallbackReport({ resumeText, targetRole: resolvedRole, jobDescription, userProfile });
    }

    return {
      targetRole: resolvedRole,
      originalScore: Math.max(0, Math.min(100, Number(parsed.originalScore) || 0)),
      boostedScore: Math.max(0, Math.min(100, Number(parsed.boostedScore) || 0)),
      matchedKeywords: Array.isArray(parsed.matchedKeywords) ? parsed.matchedKeywords : [],
      missingKeywords: Array.isArray(parsed.missingKeywords) ? parsed.missingKeywords : [],
      addedKeywords: Array.isArray(parsed.addedKeywords) ? parsed.addedKeywords : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      summaryChanges: parsed.summaryChanges || "",
      diffs: Array.isArray(parsed.diffs) ? parsed.diffs : [],
      rewrittenResume: parsed.rewrittenResume || null,
      usedFallback: false,
      updatedAt: new Date(),
    };
  } catch (err) {
    console.warn("Gemini ATS engine failed, using fallback scoring:", err.message);
    return buildFallbackReport({ resumeText, targetRole: resolvedRole, jobDescription, userProfile });
  }
};