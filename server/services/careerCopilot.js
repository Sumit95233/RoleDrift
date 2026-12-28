import axios from "axios";

const DEFAULT_MODEL = "gemini-2.5-flash";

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
    throw new Error("Could not parse JSON from Gemini response.");
  }
};

const callGemini = async (prompt, { temperature = 0.35, json = true } = {}) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") return null;

  const primary = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const models = Array.from(new Set([primary, "gemini-flash-latest", "gemini-3-flash-preview", "gemini-3.1-flash-lite", "gemini-flash-lite-latest"]));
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
            temperature,
            ...(json ? { responseMimeType: "application/json" } : {}),
          },
        },
        { timeout: 35000 }
      );

      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("Gemini returned an empty response.");
      return json ? safeParseJson(text) : text.trim();
    } catch (err) {
      lastErr = err;
      const code = err.response?.status;
      if (code === 503 || code === 429 || code === 404) {
        console.warn(`Gemini model "${model}" returned ${code}, trying fallback model...`);
        continue;
      }
      throw err;
    }
  }
  throw lastErr || new Error("All Gemini models unavailable.");
};

const fallbackCoverLetter = ({ targetRole, company, userProfile = {} }) => {
  const name = userProfile.name || "Candidate";
  const roleLabel = targetRole || "this role";
  const companyLabel = company || "your team";
  const skills = Array.isArray(userProfile.skills) && userProfile.skills.length
    ? userProfile.skills.slice(0, 5).join(", ")
    : "modern analytical and technical workflows";

  return {
    subject: `Application for ${roleLabel} — ${name}`,
    coverLetter: `Hi ${companyLabel} Hiring Team,

I'm writing to apply for the ${roleLabel} position. My background focuses on ${skills}, where I prioritize turning ambiguous problems into clear, reliable deliverables and measurable outcomes.

In my recent work and projects, I have consistently built end-to-end solutions, documented my decisions cleanly, and focused on practical business impact rather than busywork. I'd welcome the chance to bring that same execution speed and rigor to ${companyLabel}.

Happy to share my portfolio and walk through relevant projects in detail. Thanks for your time and consideration.

Best regards,
${name}${userProfile.email ? `\n${userProfile.email}` : ""}`,
    highlights: ["Truthful fallback template — add GEMINI_API_KEY for full tailored prose"],
    usedFallback: true,
  };
};

export const generateCoverLetter = async ({
  resumeText,
  targetRole = "",
  company = "",
  jobDescription = "",
  tone = "sharp",
  userProfile = {},
}) => {
  if (!resumeText?.trim()) {
    throw new Error("Upload a resume first so the cover letter reflects your real experience.");
  }

  const toneMap = {
    sharp: "confident, crisp, direct, zero buzzword fluff, ~190 words",
    warm: "personable, collaborative, enthusiastic yet grounded, ~210 words",
    executive: "strategic, concise, outcomes-first, senior tone, ~180 words",
  };
  const chosenTone = toneMap[tone] || toneMap.sharp;

  const prompt = `
You are an expert technical career writer. Write a truthful, zero-fluff cover letter grounded STRICTLY in the candidate's resume below.
STRICT RULE: Never fabricate employers, degrees, metrics, projects, or skills not supported by the resume. Do NOT use clichés like "I am excited to apply" or "passionate self-starter".

Tone: ${chosenTone}
Target Role: ${targetRole || "Relevant role matching resume"}
Company: ${company || "Hiring Team"}
Candidate Name: ${userProfile.name || "Candidate"}
Job Description:
${jobDescription || "Not provided — align with strong standards for the Target Role."}

Candidate Resume:
${resumeText.slice(0, 6000)}

Return ONLY valid JSON:
{
  "subject": string,
  "coverLetter": string (plain text paragraphs separated by blank lines),
  "highlights": string[] (3 short bullets explaining what resume proof was emphasized)
}
`.trim();

  try {
    const parsed = await callGemini(prompt, { temperature: 0.4, json: true });
    if (!parsed?.coverLetter) return fallbackCoverLetter({ targetRole, company, userProfile });
    return {
      subject: String(parsed.subject || `Application — ${targetRole || "Role"}`),
      coverLetter: String(parsed.coverLetter),
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights.slice(0, 4) : [],
      usedFallback: false,
    };
  } catch (err) {
    console.warn("Gemini cover letter failed, using fallback:", err.message);
    return fallbackCoverLetter({ targetRole, company, userProfile });
  }
};

const fallbackInterviewPrep = ({ targetRole = "this role" }) => ({
  questions: [
    {
      category: "Technical",
      question: `Walk through the core workflow or query you'd write first when solving a real problem as a ${targetRole}.`,
      whatTheyLookFor: "Structured problem decomposition, edge-case awareness, and clarity on trade-offs.",
      answerFramework: "Clarify inputs & metric -> outline baseline approach -> describe validation & performance checks.",
    },
    {
      category: "Project",
      question: "Pick your strongest project on your resume. What broke first, and how did you fix it?",
      whatTheyLookFor: "Genuine ownership, debugging discipline, and concrete before/after impact.",
      answerFramework: "State context -> name the bottleneck -> show exact action you took -> quantify the outcome.",
    },
    {
      category: "Behavioral",
      question: "Tell me about a time requirements were ambiguous or changed halfway through.",
      whatTheyLookFor: "Calm stakeholder communication, fast prioritization, and adaptability.",
      answerFramework: "Use STAR: Situation -> Task -> Action (how you aligned stakeholders) -> Result.",
    },
  ],
  usedFallback: true,
});

export const generateInterviewPrep = async ({
  resumeText,
  targetRole = "",
  jobDescription = "",
}) => {
  if (!resumeText?.trim()) {
    throw new Error("Upload a resume first so interview questions target your actual projects.");
  }

  const prompt = `
You are a senior hiring manager preparing realistic interview questions for a candidate.
Generate EXACTLY 6 high-signal interview questions tailored to the candidate's ACTUAL resume and target role:
- 2 "Technical"
- 2 "Project" (referencing specific projects/experience from the resume)
- 2 "Behavioral"

Target Role: ${targetRole || "Role matching resume"}
Job Description:
${jobDescription || "Not provided — use industry standards for the Target Role."}

Candidate Resume:
${resumeText.slice(0, 6000)}

Return ONLY valid JSON:
{
  "questions": [
    {
      "category": "Technical" | "Project" | "Behavioral",
      "question": string,
      "whatTheyLookFor": string (1 crisp sentence),
      "answerFramework": string (short actionable bullet-style guide referencing candidate strengths, zero fabricated metrics)
    }
  ]
}
`.trim();

  try {
    const parsed = await callGemini(prompt, { temperature: 0.35, json: true });
    if (!Array.isArray(parsed?.questions) || parsed.questions.length === 0) {
      return fallbackInterviewPrep({ targetRole });
    }
    return {
      questions: parsed.questions.slice(0, 6).map((q) => ({
        category: ["Technical", "Project", "Behavioral"].includes(q.category) ? q.category : "Technical",
        question: String(q.question || ""),
        whatTheyLookFor: String(q.whatTheyLookFor || ""),
        answerFramework: String(q.answerFramework || ""),
      })),
      usedFallback: false,
    };
  } catch (err) {
    console.warn("Gemini interview prep failed, using fallback:", err.message);
    return fallbackInterviewPrep({ targetRole });
  }
};