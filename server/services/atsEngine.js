import axios from "axios";

const DEFAULT_MODEL = "gemini-2.5-flash";

const COMMON_ROLE_KEYWORDS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Express",
  "MongoDB",
  "SQL",
  "REST API",
  "Git",
  "Docker",
  "CI/CD",
  "AWS",
  "Testing",
  "Agile",
  "System Design",
  "Performance",
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "will", "have", "your",
  "you", "are", "our", "who", "all", "can", "into", "more", "about", "work",
  "team", "role", "experience", "years", "strong", "using", "build", "design",
  "skills", "ability", "working", "required", "preferred", "plus", "good", "must",
]);

const extractCandidateKeywords = (targetRole = "", jobDescription = "") => {
  const combined = `${targetRole} ${jobDescription}`.trim();
  if (!combined) return COMMON_ROLE_KEYWORDS;

  const foundKnown = COMMON_ROLE_KEYWORDS.filter((kw) =>
    combined.toLowerCase().includes(kw.toLowerCase())
  );

  const tokens = combined
    .replace(/[^a-zA-Z0-9+#./\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t.toLowerCase()));

  const unique = new Map();
  for (const kw of [...foundKnown, ...tokens]) {
    const key = kw.toLowerCase();
    if (!unique.has(key)) unique.set(key, kw);
    if (unique.size >= 18) break;
  }

  return unique.size > 0 ? Array.from(unique.values()) : COMMON_ROLE_KEYWORDS;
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
  const lowerResume = resumeText.toLowerCase();
  const keywords = extractCandidateKeywords(targetRole, jobDescription);
  const matchedKeywords = keywords.filter((kw) => lowerResume.includes(kw.toLowerCase()));
  const missingKeywords = keywords.filter((kw) => !lowerResume.includes(kw.toLowerCase()));

  const ratio = keywords.length > 0 ? matchedKeywords.length / keywords.length : 0.5;
  const lengthBonus = Math.min(15, Math.floor(resumeText.length / 250));
  const originalScore = Math.max(35, Math.min(88, Math.round(30 + ratio * 55 + lengthBonus)));
  const addedKeywords = missingKeywords.slice(0, 6);
  const boostedScore = Math.min(96, Math.max(originalScore + 12, originalScore + addedKeywords.length * 2));

  const lines = resumeText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  return {
    targetRole: targetRole || userProfile.targetRole || "Software Engineer",
    originalScore,
    boostedScore,
    matchedKeywords,
    missingKeywords,
    addedKeywords,
    suggestions: [
      "Add measurable metrics (percentages, latency, revenue, or user impact) to bullet points.",
      missingKeywords.length > 0
        ? `Incorporate truthful experience with: ${missingKeywords.slice(0, 5).join(", ")}.`
        : "Keep tailoring your summary to match the exact job title and tech stack.",
      "Configure GEMINI_API_KEY in server/.env to enable full LLM rewriting and diff analysis.",
    ],
    summaryChanges:
      "Generated a deterministic keyword-based ATS preview (GEMINI_API_KEY not configured yet). No fabricated skills were added.",
    diffs: [
      {
        section: "Summary",
        before: lines.slice(0, 2).join(" ") || "Generic professional summary.",
        after: `Results-focused ${targetRole || userProfile.targetRole || "Software Engineer"} experienced in ${
          matchedKeywords.slice(0, 5).join(", ") || "full-stack engineering"
        }, focused on delivering reliable and measurable product outcomes.`,
        reason: "Aligns the opening summary directly with the target role and matched keywords.",
      },
    ],
    rewrittenResume: {
      fullName: userProfile.name || lines[0] || "Candidate Name",
      contact: [userProfile.email, userProfile.phone, userProfile.location, userProfile.linkedinUrl]
        .filter(Boolean)
        .join(" | "),
      targetTitle: targetRole || userProfile.targetRole || "Software Engineer",
      summary: `Results-driven ${targetRole || userProfile.targetRole || "Software Engineer"} with hands-on experience in ${
        matchedKeywords.slice(0, 6).join(", ") || "modern software development"
      }.`,
      skills: Array.from(new Set([...(userProfile.skills || []), ...matchedKeywords])),
      experience: [
        {
          role: targetRole || userProfile.targetRole || "Experience",
          company: "Extracted from uploaded resume",
          period: "",
          bullets: lines.slice(0, 8),
        },
      ],
      education: [],
      projects: [],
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
  if (!text) {
    throw new Error("Gemini API returned an empty response.");
  }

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

  const prompt = `
You are an expert ATS (Applicant Tracking System) evaluator and technical resume editor.
Analyze the candidate's resume honestly against the target role and job description.
STRICT RULE: Never fabricate employers, degrees, certifications, metrics, or skills not supported by the original resume. Only improve wording, structure, clarity, action verbs, and natural keyword alignment.

Target Role: ${targetRole || userProfile.targetRole || "General Software / Tech Role"}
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
    ]
  }
}
`.trim();

  try {
    const parsed = await callGemini(prompt);
    if (!parsed) {
      return buildFallbackReport({ resumeText, targetRole, jobDescription, userProfile });
    }

    return {
      targetRole: targetRole || userProfile.targetRole || "",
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
    return buildFallbackReport({ resumeText, targetRole, jobDescription, userProfile });
  }
};