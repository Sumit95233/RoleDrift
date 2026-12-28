import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Loader2, ScanSearch, TriangleAlert } from "lucide-react";
import { scoreJobDescription } from "../services/api.js";
import TiltCard from "./TiltCard.jsx";

export default function QuickJdChecker({ onOpenStudio }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleCheck = async (e) => {
    e.preventDefault();
    if (!title.trim() && !description.trim()) {
      setError("Paste a job title or description to score against your resume.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const data = await scoreJobDescription({ title, description, query: title });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const sampleFill = () => {
    setTitle("Senior Data Analyst");
    setDescription(
      "Looking for a Data Analyst experienced in SQL, Python, Power BI, Tableau, Pandas, ETL pipelines, BigQuery, A/B Testing, and executive KPI dashboarding."
    );
  };

  return (
    <TiltCard animatedBorder corners maxTilt={1.2} className="p-4 sm:p-8">
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff622e]">
            Instant Utility
          </p>
          <h2 className="font-hero text-xl font-bold tracking-tight text-white sm:text-2xl">
            Check any JD <span className="font-serif-blade text-plasma-gradient text-2xl sm:text-3xl">in 1 second.</span>
          </h2>
          <p className="text-xs leading-relaxed text-[#c4a2a8] sm:text-sm">
            Paste a live LinkedIn, Naukri, or Greenhouse job description to see your exact overlap
            with your uploaded resume &mdash; zero extra clicks.
          </p>
          <button
            type="button"
            onClick={sampleFill}
            className="mt-1 inline-flex items-center gap-1 rounded-lg border border-[#ff2a4a]/30 bg-[#ff1738]/10 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff937d] transition hover:border-[#ff5e3a] hover:text-white"
          >
            Try Sample JD
          </button>
        </div>

        <form onSubmit={handleCheck} className="space-y-3 lg:col-span-8">
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Job title (e.g. Data Analyst)"
              aria-label="Quick checker job title"
              className="paper-input sm:col-span-2"
            />
            <button
              type="submit"
              disabled={loading}
              className="plasma-btn-primary redline-clip inline-flex items-center justify-center gap-2 px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ScanSearch className="h-3.5 w-3.5" />}
              {loading ? "Scoring…" : "Score Match"}
            </button>
          </div>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Paste requirements or full job description here…"
            aria-label="Quick checker job description"
            className="paper-input resize-y text-xs"
          />

          {error && (
            <p className="rounded-lg border border-[#ff2a4a]/40 bg-[#ff1738]/15 px-3 py-2 text-xs text-[#ffb0bc]">
              {error}
            </p>
          )}

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid gap-3 rounded-xl border border-[#ff2a4a]/25 bg-[#080204]/90 p-4 sm:grid-cols-12 sm:items-center"
              >
                <div className="flex flex-col items-center justify-center sm:col-span-3 sm:border-r sm:border-[#ff2a4a]/18 sm:pr-4">
                  <span
                    className={`font-mono text-3xl font-bold ${
                      result.matchScore >= 75
                        ? "text-[#10f5a0]"
                        : result.matchScore >= 55
                          ? "text-[#ff9d2e]"
                          : "text-[#ff5e3a]"
                    }`}
                  >
                    {result.matchScore}%
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-[#9a7c82]">
                    Match Score
                  </span>
                </div>

                <div className="space-y-2 sm:col-span-6">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-[#10f5a0]">
                      <CheckCircle2 className="h-3 w-3" />Matched:
                    </span>
                    {result.matchedSkills?.length ? (
                      result.matchedSkills.map((s) => (
                        <span key={s} className="rounded border border-[#10f5a0]/30 bg-[#10f5a0]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#b4ffe3]">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-[#9a7c82]">None detected</span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-[#ff9d2e]">
                      <TriangleAlert className="h-3 w-3" />Missing:
                    </span>
                    {result.missingSkills?.length ? (
                      result.missingSkills.map((s) => (
                        <span key={s} className="rounded border border-[#ff9d2e]/30 bg-[#ff9d2e]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#ffd8a8]">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-[#9a7c82]">Strong coverage!</span>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3 sm:text-right">
                  <button
                    type="button"
                    onClick={() => onOpenStudio(title)}
                    className="plasma-btn-secondary inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 font-mono text-[10px] font-bold uppercase sm:w-auto"
                  >
                    Tailor
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </TiltCard>
  );
}