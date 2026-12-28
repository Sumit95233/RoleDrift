import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileSignature,
  Loader2,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";
import { generateCoverLetter, generateInterviewPrep } from "../services/api.js";
import TiltCard from "./TiltCard.jsx";

const CATEGORY_STYLE = {
  Technical: "border-[#38d9ff]/40 bg-[#38d9ff]/12 text-[#80ebff]",
  Project: "border-[#ff5e3a]/40 bg-[#ff1738]/14 text-[#ff937d]",
  Behavioral: "border-[#10f5a0]/40 bg-[#10f5a0]/12 text-[#9fffe0]",
};

export default function CareerCopilot({ hasResume, defaultRole = "", prefill }) {
  const [tab, setTab] = useState("cover");
  const [targetRole, setTargetRole] = useState(defaultRole || "");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [tone, setTone] = useState("sharp");

  const [letterLoading, setLetterLoading] = useState(false);
  const [letterResult, setLetterResult] = useState(null);
  const [copiedLetter, setCopiedLetter] = useState(false);

  const [prepLoading, setPrepLoading] = useState(false);
  const [prepResult, setPrepResult] = useState(null);
  const [openIdx, setOpenIdx] = useState(0);

  const [error, setError] = useState("");

  useEffect(() => {
    if (defaultRole && !targetRole) setTargetRole(defaultRole);
  }, [defaultRole]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!prefill?.stamp) return;
    if (prefill.targetRole) setTargetRole(prefill.targetRole);
    if (prefill.company) setCompany(prefill.company);
    if (prefill.jobDescription) setJobDescription(prefill.jobDescription);
  }, [prefill]);

  const handleCoverLetter = async () => {
    setError("");
    setLetterLoading(true);
    try {
      const data = await generateCoverLetter({ targetRole, company, jobDescription, tone });
      setLetterResult(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLetterLoading(false);
    }
  };

  const handleInterviewPrep = async () => {
    setError("");
    setPrepLoading(true);
    try {
      const data = await generateInterviewPrep({ targetRole, jobDescription });
      setPrepResult(data);
      setOpenIdx(0);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setPrepLoading(false);
    }
  };

  const copyLetter = async () => {
    if (!letterResult?.coverLetter) return;
    try {
      await navigator.clipboard.writeText(
        `Subject: ${letterResult.subject}\n\n${letterResult.coverLetter}`
      );
      setCopiedLetter(true);
      setTimeout(() => setCopiedLetter(false), 1600);
    } catch {
      // Clipboard may be unavailable.
    }
  };

  const downloadLetter = () => {
    if (!letterResult?.coverLetter) return;
    const text = `Subject: ${letterResult.subject}\n\n${letterResult.coverLetter}\n`;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const slug = (company || targetRole || "cover-letter").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    a.download = `roledrift-${slug}-cover-letter.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <TiltCard corners maxTilt={1.2} className="p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff622e]">
            MOD_05 // SIGNAL COPILOT
          </p>
          <h2 className="mt-0.5 flex items-center gap-2 text-xl font-bold text-white">
            <Sparkles className="h-5 w-5 text-[#ff2444]" />
            Cover Letter Forge &amp; Interview Prep Lab
          </h2>
          <p className="mt-0.5 text-xs text-[#c4a2a8]">
            Grounded strictly in your uploaded resume &mdash; click <strong className="text-white">Tailor</strong> on any job card to auto-fill role, company &amp; JD.
          </p>
        </div>

        <div className="flex w-full items-center gap-1 rounded-xl border border-[#ff2a4a]/25 bg-[#0a0305] p-1 font-mono text-[11px] sm:w-auto">
          <button
            type="button"
            onClick={() => setTab("cover")}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition sm:flex-none sm:px-3.5 ${
              tab === "cover"
                ? "bg-gradient-to-r from-[#ff1738] to-[#ff5e2e] text-white shadow-[0_0_16px_rgba(255,23,56,0.5)]"
                : "text-[#c4a2a8] hover:text-white"
            }`}
          >
            <FileSignature className="h-3.5 w-3.5" />
            Cover Letter
          </button>
          <button
            type="button"
            onClick={() => setTab("interview")}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition sm:flex-none sm:px-3.5 ${
              tab === "interview"
                ? "bg-gradient-to-r from-[#ff1738] to-[#ff5e2e] text-white shadow-[0_0_16px_rgba(255,23,56,0.5)]"
                : "text-[#c4a2a8] hover:text-white"
            }`}
          >
            <MessageSquareQuote className="h-3.5 w-3.5" />
            Interview Prep
          </button>
        </div>
      </div>

      {/* Shared inputs */}
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          placeholder="Target role (e.g. Data Analyst)"
          aria-label="Copilot target role"
          className="paper-input"
        />
        <input
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Company name (optional)"
          aria-label="Copilot company name"
          className="paper-input"
        />
        {tab === "cover" ? (
          <select value={tone} onChange={(e) => setTone(e.target.value)} aria-label="Cover letter tone" className="paper-input">
            <option value="sharp">Tone: Sharp &amp; Direct</option>
            <option value="warm">Tone: Warm &amp; Collaborative</option>
            <option value="executive">Tone: Executive Brief</option>
          </select>
        ) : (
          <div className="flex items-center rounded-xl border border-[#ff2a4a]/20 bg-[#0b0306]/70 px-3 py-2 font-mono text-[11px] text-[#9a7c82]">
            Generates 6 tailored Q&amp;As
          </div>
        )}
        <button
          type="button"
          disabled={!hasResume || (tab === "cover" ? letterLoading : prepLoading)}
          onClick={tab === "cover" ? handleCoverLetter : handleInterviewPrep}
          className="plasma-btn-primary redline-clip inline-flex items-center justify-center gap-2 px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider disabled:opacity-45"
        >
          {(tab === "cover" ? letterLoading : prepLoading) ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          {tab === "cover"
            ? letterLoading ? "Drafting…" : "Generate Letter"
            : prepLoading ? "Building…" : "Generate 6 Q&As"}
        </button>
      </div>

      <textarea
        rows={2}
        value={jobDescription}
        onChange={(e) => setJobDescription(e.target.value)}
        placeholder="Paste job description here for sharper tailoring (optional)…"
        aria-label="Copilot job description"
        className="paper-input mb-4 resize-y text-xs"
      />

      {error && (
        <div className="mb-4 rounded-xl border border-[#ff2a4a]/45 bg-[#ff1738]/15 px-3.5 py-2 text-xs text-[#ffb0bc]">
          {error}
        </div>
      )}

      {!hasResume && (
        <div className="rounded-xl border border-dashed border-[#ff2a4a]/25 bg-[#090305]/60 py-6 text-center font-mono text-xs text-[#9a7c82]">
          Upload your resume in MOD_01 first to unlock AI-tailored cover letters &amp; interview prep.
        </div>
      )}

      {/* Results */}
      <AnimatePresence mode="wait">
        {tab === "cover" && letterResult && (
          <motion.div
            key="cover-out"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="space-y-3 rounded-xl border border-[#ff2a4a]/24 bg-[#080204]/90 p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ff2a4a]/18 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#9a7c82]">Subject Line</span>
                <p className="text-sm font-semibold text-white">{letterResult.subject}</p>
              </div>
              <div className="flex items-center gap-2">
                {letterResult.usedFallback ? (
                  <span className="rounded-full border border-[#ff9d2e]/40 bg-[#ff9d2e]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#ffbd6b]">Fallback</span>
                ) : (
                  <span className="rounded-full border border-[#10f5a0]/40 bg-[#10f5a0]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#10f5a0]">AI Tailored</span>
                )}
                <button type="button" onClick={copyLetter} className="plasma-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-mono text-[10px] font-bold uppercase">
                  {copiedLetter ? <Check className="h-3 w-3 text-[#10f5a0]" /> : <Copy className="h-3 w-3" />}
                  {copiedLetter ? "Copied" : "Copy"}
                </button>
                <button type="button" onClick={downloadLetter} className="plasma-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-mono text-[10px] font-bold uppercase">
                  <Download className="h-3 w-3" />
                  .TXT
                </button>
              </div>
            </div>

            <textarea
              rows={9}
              value={letterResult.coverLetter}
              onChange={(e) => setLetterResult((prev) => ({ ...prev, coverLetter: e.target.value }))}
              aria-label="Editable cover letter"
              className="paper-input whitespace-pre-wrap text-[13px] leading-relaxed"
            />

            {letterResult.highlights?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {letterResult.highlights.map((h, i) => (
                  <span key={i} className="rounded-md border border-[#10f5a0]/25 bg-[#10f5a0]/[0.07] px-2.5 py-1 text-[11px] text-[#b8ffe4]">
                    {h}
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {tab === "interview" && prepResult?.questions?.length > 0 && (
          <motion.div
            key="prep-out"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="space-y-2.5"
          >
            {prepResult.questions.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={idx} className="overflow-hidden rounded-xl border border-[#ff2a4a]/22 bg-[#080204]/90">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#ff1738]/[0.06]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${CATEGORY_STYLE[item.category] || CATEGORY_STYLE.Technical}`}>
                        {item.category}
                      </span>
                      <span className="text-xs font-semibold text-white sm:text-sm">{item.question}</span>
                    </div>
                    {isOpen ? <ChevronUp className="h-4 w-4 shrink-0 text-[#c4a2a8]" /> : <ChevronDown className="h-4 w-4 shrink-0 text-[#c4a2a8]" />}
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-2 border-t border-[#ff2a4a]/15 bg-[#0e0407]/80 px-4 py-3 text-xs leading-relaxed"
                      >
                        <p className="text-[#ffd8a8]">
                          <strong className="font-mono text-[10px] uppercase tracking-wider text-[#ff9d2e]">What they listen for: </strong>
                          {item.whatTheyLookFor}
                        </p>
                        <p className="text-[#d4ffef]">
                          <strong className="font-mono text-[10px] uppercase tracking-wider text-[#10f5a0]">Answer framework: </strong>
                          {item.answerFramework}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </TiltCard>
  );
}