import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Pause, Play, Sparkles } from "lucide-react";

const SAMPLES = {
  "Data Analyst": {
    rawScore: "54% ATS",
    newScore: "91% ATS",
    rawLead:
      "Hardworking fresher looking for a good opportunity as a Data Analyst to use my skills and grow with the company.",
    rawBody:
      "Responsible for making reports and working on Excel sheets and checking database data whenever the manager asked for updates.",
    rawTags: ["No metrics", "Passive opener", "Weak keywords"],
    newLeadTitle: "Data Analyst",
    newLeadHighlight: "SQL, Python, Power BI, and Pandas",
    newLeadRest: "— built automated KPI pipelines replacing 12 hrs/week of manual reporting.",
    newBodyPrefix: "Engineered executive retention dashboards tracking",
    newBodyMetricA: "250k+ rows",
    newBodyMid: ", uncovering drop-off cohorts and lifting forecast accuracy by",
    newBodyMetricB: "18%",
    newTags: ["SQL", "Python", "Power BI", "KPI", "Pandas", "DAX"],
  },
  "Full Stack": {
    rawScore: "51% ATS",
    newScore: "89% ATS",
    rawLead:
      "Passionate web developer seeking a challenging full stack role where I can learn new technologies and contribute.",
    rawBody:
      "Worked on making frontend pages in React and backend APIs in Node.js for a college e-commerce project.",
    rawTags: ["Generic pitch", "Zero scale", "No deployment"],
    newLeadTitle: "Full-Stack Engineer",
    newLeadHighlight: "React, Node.js, Express, and MongoDB",
    newLeadRest: "— shipped production REST APIs serving 1,200+ active users with sub-180ms latency.",
    newBodyPrefix: "Architected JWT auth, cached query layers, and CI/CD pipelines cutting release time by",
    newBodyMetricA: "65%",
    newBodyMid: "across",
    newBodyMetricB: "14 modules",
    newTags: ["React", "Node.js", "MongoDB", "REST API", "CI/CD", "Git"],
  },
  "AI Engineer": {
    rawScore: "48% ATS",
    newScore: "86% ATS",
    rawLead:
      "Interested in AI and machine learning jobs. Good knowledge of Python and did some chatbot tutorials online.",
    rawBody:
      "Used OpenAI API and LangChain to make a simple PDF Q&A chatbot that answers questions from uploaded files.",
    rawTags: ["No evals", "No latency", "Tutorial framing"],
    newLeadTitle: "Applied AI Engineer",
    newLeadHighlight: "Python, RAG, LangChain, and FastAPI",
    newLeadRest: "— deployed hybrid vector search with citation grounding over 50k+ document chunks.",
    newBodyPrefix: "Built automated evaluation suites tracking groundedness and cut hallucination rate by",
    newBodyMetricA: "42%",
    newBodyMid: "at",
    newBodyMetricB: "1.3s p95",
    newTags: ["Python", "RAG", "LLM", "FastAPI", "Vector DB", "Eval"],
  },
};

/**
 * Full-range 0% <-> 100% interactive Before/After resume rewrite scrubber.
 * Uses window pointer listeners + touch-none so dragging never drops mid-swipe,
 * plus 1-click snap buttons, role switcher, and optional auto-sweep playback.
 */
export default function ResumeDiffScrubber({ className = "", customDiff = null }) {
  const containerRef = useRef(null);
  const [role, setRole] = useState("Data Analyst");
  const [split, setSplit] = useState(48);
  const [dragging, setDragging] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const dirRef = useRef(1);

  const updateFromClientX = useCallback((clientX) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setSplit(Math.min(100, Math.max(0, pct)));
  }, []);

  // Keep dragging smoothly even when cursor leaves the box edge (fixes stuck slider!)
  useEffect(() => {
    if (!dragging) return undefined;
    const onMove = (e) => updateFromClientX(e.clientX);
    const onUp = () => setDragging(false);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [dragging, updateFromClientX]);

  // Optional smooth auto-sweep demo
  useEffect(() => {
    if (!autoPlay || dragging) return undefined;
    let rafId = 0;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setSplit((prev) => {
        let next = prev + dirRef.current * dt * 42;
        if (next >= 100) {
          next = 100;
          dirRef.current = -1;
        } else if (next <= 0) {
          next = 0;
          dirRef.current = 1;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [autoPlay, dragging]);

  const active = SAMPLES[role];
  const useReal = role === "Your Resume" && customDiff?.before && customDiff?.after;
  const pctLabel = Math.round(split);

  const roleKeys = customDiff?.before && customDiff?.after
    ? ["Your Resume", ...Object.keys(SAMPLES)]
    : Object.keys(SAMPLES);

  const effectiveRole = role === "Your Resume" && !useReal ? "Data Analyst" : role;
  const current = SAMPLES[effectiveRole] || active;

  return (
    <div className={`plasma-panel plasma-corners flex flex-col rounded-2xl p-5 sm:p-6 ${className}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff622e]">
            Live Rewrite Scrubber
          </p>
          <h3 className="mt-0.5 text-base font-bold text-white sm:text-lg">
            Slide 0% &ndash; 100% to compare raw draft vs AI rewrite
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-md border border-[#ff2a4a]/30 bg-[#140508] px-2 py-1 font-mono text-[10px] font-bold text-[#ff937d]">
            {pctLabel}%
          </span>
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#ff2a4a]/35 bg-[#ff1738]/12 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#ff8a75] transition hover:border-[#ff5e3a] hover:text-white"
          >
            {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {autoPlay ? "Pause" : "Auto"}
          </button>
        </div>
      </div>

      {/* Role preset tabs + quick snap buttons */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {roleKeys.map((rk) => (
            <button
              key={rk}
              type="button"
              onClick={() => setRole(rk)}
              className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
                effectiveRole === rk
                  ? "bg-[#ff1738]/24 text-white ring-1 ring-[#ff2a4a]/60"
                  : "bg-white/[0.04] text-[#b8979d] hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              {rk}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 font-mono text-[10px]">
          {[
            { label: "AI Rewrite", val: 0 },
            { label: "50/50", val: 50 },
            { label: "Raw", val: 100 },
          ].map((snap) => (
            <button
              key={snap.label}
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setSplit(snap.val);
              }}
              className={`rounded-md border px-2 py-0.5 font-semibold transition ${
                Math.abs(split - snap.val) < 4
                  ? "border-[#ff5e3a] bg-[#ff1738]/22 text-white"
                  : "border-[#ff2a4a]/22 bg-[#0b0306] text-[#9a7c82] hover:text-white"
              }`}
            >
              {snap.label}
            </button>
          ))}
        </div>
      </div>

      {/* Full-range 0-100% scrubber track */}
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          setAutoPlay(false);
          setDragging(true);
          updateFromClientX(e.clientX);
        }}
        onKeyDown={(e) => {
          setAutoPlay(false);
          if (e.key === "ArrowLeft") setSplit((s) => Math.max(0, s - 5));
          if (e.key === "ArrowRight") setSplit((s) => Math.min(100, s + 5));
          if (e.key === "Home") setSplit(0);
          if (e.key === "End") setSplit(100);
        }}
        tabIndex={0}
        role="slider"
        aria-label="Compare raw resume against AI rewrite"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pctLabel}
        className="relative min-h-[268px] flex-1 cursor-ew-resize touch-none select-none overflow-hidden rounded-xl border border-[#ff2a4a]/28 bg-[#07110d] focus:outline-none focus:ring-2 focus:ring-[#ff2a4a]/55"
      >
        {/* RIGHT/BASE LAYER — GEMINI 2.5 REWRITE */}
        <div className="absolute inset-0 flex flex-col justify-between bg-[#07110d] bg-[linear-gradient(135deg,rgba(16,245,160,0.12)_0%,rgba(7,17,13,0)_62%)] p-5 sm:p-6">
          <div className="flex items-center justify-end">
            <span className="inline-flex items-center gap-1.5 rounded border border-[#10f5a0]/45 bg-[#10f5a0]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#10f5a0]">
              <Sparkles className="h-3 w-3" />
              {useReal ? "Your Boosted Summary" : `AI Rewrite · ${current.newScore}`}
            </span>
          </div>

          {useReal ? (
            <div className="space-y-3 text-xs leading-relaxed text-[#e8fff6] sm:text-[13px]">
              <p className="border-l-2 border-[#10f5a0] pl-3">{customDiff.after}</p>
            </div>
          ) : (
            <div className="space-y-3 text-xs leading-relaxed text-[#e8fff6] sm:text-[13px]">
              <p className="border-l-2 border-[#10f5a0] pl-3">
                <strong className="text-white">{current.newLeadTitle}</strong> specializing in{" "}
                <span className="text-[#10f5a0]">{current.newLeadHighlight}</span>{" "}
                {current.newLeadRest}
              </p>
              <p className="border-l-2 border-[#10f5a0] pl-3">
                {current.newBodyPrefix}{" "}
                <strong className="text-[#10f5a0]">{current.newBodyMetricA}</strong>{" "}
                {current.newBodyMid}{" "}
                <strong className="text-[#10f5a0]">{current.newBodyMetricB}</strong>.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1 font-mono text-[10px]">
                {current.newTags.map((k) => (
                  <span key={k} className="rounded border border-[#10f5a0]/35 bg-[#10f5a0]/10 px-2 py-0.5 text-[#aaffde]">
                    {k}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="text-right font-mono text-[10px] uppercase tracking-wider text-[#10f5a0]/85">
            Zero fabricated roles &middot; Single-column A4 ready
          </p>
        </div>

        {/* LEFT/CLIPPED LAYER — RAW REJECTED DRAFT */}
        <div
          style={{
            clipPath: `inset(0 ${100 - split}% 0 0)`,
            transition: dragging || autoPlay ? "none" : "clip-path 240ms cubic-bezier(0.22,1,0.36,1)",
          }}
          className="absolute inset-0 z-10 flex flex-col justify-between bg-[#140508] bg-[linear-gradient(135deg,rgba(255,23,56,0.18)_0%,rgba(20,5,8,0)_62%)] p-5 sm:p-6"
        >
          <div className="flex items-center justify-start">
            <span className="rounded border border-[#ff2a4a]/45 bg-[#ff1738]/16 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#ff8598]">
              {useReal ? "Your Original Summary" : `Raw Draft · ${current.rawScore}`}
            </span>
          </div>

          {useReal ? (
            <div className="space-y-3 text-xs leading-relaxed text-[#e6c2c8] sm:text-[13px]">
              <p className="border-l-2 border-[#ff2a4a]/70 pl-3">{customDiff.before}</p>
            </div>
          ) : (
            <div className="space-y-3 text-xs leading-relaxed text-[#e6c2c8] sm:text-[13px]">
              <p className="border-l-2 border-[#ff2a4a]/70 pl-3 line-through decoration-[#ff2a4a]/45">
                {current.rawLead}
              </p>
              <p className="border-l-2 border-[#ff2a4a]/70 pl-3">{current.rawBody}</p>
              <div className="flex flex-wrap gap-1.5 pt-1 font-mono text-[10px]">
                {current.rawTags.map((k) => (
                  <span key={k} className="rounded border border-[#ff2a4a]/35 bg-[#ff1738]/12 px-2 py-0.5 text-[#ff9aa8]">
                    {k}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="font-mono text-[10px] uppercase tracking-wider text-[#ff7086]/85">
            Filtered out by parser before human review
          </p>
        </div>

        {/* FULL 0-100% GLOWING PLASMA HANDLE */}
        <div
          style={{
            left: `${split}%`,
            transition: dragging || autoPlay ? "none" : "left 240ms cubic-bezier(0.22,1,0.36,1)",
          }}
          className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
        >
          <div className="h-full w-[2px] bg-gradient-to-b from-[#ff1738] via-[#fff2ea] to-[#ff622e] shadow-[0_0_16px_#ff1738,0_0_6px_#ff7a3d]" />
          <div
            className={`absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/75 bg-gradient-to-br from-[#ff1738] to-[#ff622e] text-white shadow-[0_0_28px_rgba(255,23,56,0.95)] transition-transform ${
              dragging ? "scale-110" : "scale-100"
            }`}
          >
            <ArrowLeftRight className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Native accessible full-width range bar synced directly below for effortless 0-100% scrubbing */}
      <div className="mt-3 flex items-center gap-3 font-mono text-[10px] uppercase text-[#9a7c82]">
        <span className="text-[#10f5a0]">AI Rewrite</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(split)}
          onChange={(e) => {
            setAutoPlay(false);
            setSplit(Number(e.target.value));
          }}
          aria-label="Scrubber position percentage"
          className="h-1.5 flex-1 cursor-pointer accent-[#ff1738]"
        />
        <span className="text-[#ff8598]">Raw</span>
      </div>
    </div>
  );
}