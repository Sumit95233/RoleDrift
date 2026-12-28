import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Pause, Play, Sparkles } from "lucide-react";

const SAMPLES = {
  "Data Analyst": {
    rawNum: 54,
    newNum: 91,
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
    rawNum: 51,
    newNum: 89,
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
    rawNum: 48,
    newNum: 86,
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

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Choreographed cinema sweep timeline (seconds)
const PHASE_SWEEP_TO_AI = 1.3;    // smooth laser scan revealing AI Rewrite (100% -> 0%)
const PHASE_HOLD_AI = 1.55;       // pause so viewer reads the crisp boosted resume
const PHASE_SWEEP_TO_RAW = 0.95;  // quick smooth reset back to Raw (0% -> 100%)
const PHASE_HOLD_RAW = 0.7;       // brief pause on raw draft before next scan
const CYCLE_TOTAL = PHASE_SWEEP_TO_AI + PHASE_HOLD_AI + PHASE_SWEEP_TO_RAW + PHASE_HOLD_RAW;

/**
 * Full-range 0% <-> 100% interactive Before/After resume rewrite scrubber.
 * Zero-rerender GPU DOM animation during both manual drag and choreographed Auto demo:
 * easeInOutCubic laser sweeps, live trailing scan wake, real-time morphing ATS score,
 * and automatic role cycling when Auto plays continuously.
 */
export default function ResumeDiffScrubber({ className = "", customDiff = null }) {
  const containerRef = useRef(null);
  const leftLayerRef = useRef(null);
  const handleRef = useRef(null);
  const wakeRef = useRef(null);
  const rangeRef = useRef(null);
  const pctBadgeRef = useRef(null);
  const liveScoreRef = useRef(null);
  const splitRef = useRef(48);
  const draggingRef = useRef(false);
  const roleRef = useRef("Data Analyst");
  const roleKeysRef = useRef(Object.keys(SAMPLES));
  const scoresRef = useRef({ raw: 54, boosted: 91 });
  const stageRafRef = useRef(0);

  const [role, setRole] = useState("Data Analyst");
  const [dragging, setDragging] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [snapState, setSnapState] = useState(50);

  const hasCustom = Boolean(customDiff?.before && customDiff?.after);
  const roleKeys = hasCustom ? ["Your Resume", ...Object.keys(SAMPLES)] : Object.keys(SAMPLES);
  const effectiveRole = role === "Your Resume" && !hasCustom ? "Data Analyst" : role;
  const current = SAMPLES[effectiveRole] || SAMPLES["Data Analyst"];
  const useReal = effectiveRole === "Your Resume" && hasCustom;

  roleRef.current = effectiveRole;
  roleKeysRef.current = roleKeys;
  scoresRef.current = useReal
    ? { raw: Number(customDiff?.rawScore) || 72, boosted: Number(customDiff?.boostedScore) || 91 }
    : { raw: current.rawNum, boosted: current.newNum };

  // Direct DOM painter: zero React re-renders per frame!
  const paintSplit = useCallback((pct, wakeStrength = 0, wakeDir = -1, animate = false) => {
    const clamped = Math.min(100, Math.max(0, pct));
    splitRef.current = clamped;

    const ease = animate ? "240ms cubic-bezier(0.22, 1, 0.36, 1)" : "none";
    if (leftLayerRef.current) {
      leftLayerRef.current.style.transition = animate ? `clip-path ${ease}` : "none";
      leftLayerRef.current.style.clipPath = `inset(0 ${(100 - clamped).toFixed(3)}% 0 0)`;
    }
    if (handleRef.current) {
      handleRef.current.style.transition = animate ? `left ${ease}` : "none";
      handleRef.current.style.left = `${clamped.toFixed(3)}%`;
    }
    if (wakeRef.current) {
      const w = Math.max(0, Math.min(1, wakeStrength));
      wakeRef.current.style.transition = animate ? `left ${ease}` : "none";
      wakeRef.current.style.opacity = w.toFixed(3);
      wakeRef.current.style.background =
        wakeDir < 0
          ? "linear-gradient(90deg, rgba(16,245,160,0.46) 0%, rgba(16,245,160,0.14) 45%, transparent 100%)"
          : "linear-gradient(270deg, rgba(255,23,56,0.48) 0%, rgba(255,98,46,0.14) 45%, transparent 100%)";
      wakeRef.current.style.left = `${clamped.toFixed(3)}%`;
      wakeRef.current.style.transform = wakeDir < 0 ? "translateX(0)" : "translateX(-100%)";
    }
    if (rangeRef.current) {
      rangeRef.current.value = String(Math.round(clamped));
    }
    if (pctBadgeRef.current) {
      pctBadgeRef.current.textContent = `${Math.round(clamped)}%`;
    }
    if (liveScoreRef.current) {
      const { raw, boosted } = scoresRef.current;
      const aiReveal = (100 - clamped) / 100;
      const morphed = Math.round(raw + (boosted - raw) * aiReveal);
      liveScoreRef.current.textContent = `${morphed}% ATS`;
      liveScoreRef.current.style.color = aiReveal > 0.55 ? "#10f5a0" : aiReveal > 0.25 ? "#ffb268" : "#ff8598";
    }
  }, []);

  // Re-paint cleanly whenever active role switches
  useEffect(() => {
    paintSplit(splitRef.current, 0, -1, false);
  }, [effectiveRole, paintSplit]);

  const setSplitSmooth = useCallback(
    (target) => {
      paintSplit(target, 0, target < splitRef.current ? -1 : 1, true);
      setSnapState(target);
      // snapState updates aria-valuenow on the arrow handle button
    },
    [paintSplit]
  );

  const updateFromClientX = useCallback(
    (clientX) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const dir = pct < splitRef.current ? -1 : 1;
      paintSplit(pct, 0.55, dir, false);
      // aria-valuenow updates cleanly on pointerup via snapState
    },
    [paintSplit]
  );

  // Window pointer drag so dragging past either edge smoothly reaches exact 0% / 100%
  useEffect(() => {
    if (!dragging) return undefined;
    draggingRef.current = true;
    const prevUserSelect = document.body.style.userSelect;
    const prevCursor = document.body.style.cursor;
    document.body.style.userSelect = "none";
    document.body.style.cursor = "grabbing";
    const onMove = (e) => updateFromClientX(e.clientX);
    const onUp = () => {
      draggingRef.current = false;
      paintSplit(splitRef.current, 0, -1, false);
      setDragging(false);
      setSnapState(Math.round(splitRef.current));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    return () => {
      draggingRef.current = false;
      document.body.style.userSelect = prevUserSelect;
      document.body.style.cursor = prevCursor;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [dragging, paintSplit, updateFromClientX]);

  // Choreographed Auto-Sweep Cinema Demo (easeInOutCubic + holds + live score morph + role cycle)
  useEffect(() => {
    if (!autoPlay || dragging) {
      paintSplit(splitRef.current, 0, -1, false);
      return undefined;
    }

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setAutoPlay(false);
      paintSplit(0, 0, -1, true);
      return undefined;
    }

    let rafId = 0;
    let last = performance.now();
    // Start smoothly sweeping toward AI Rewrite right away from whatever position user clicked at!
    let introActive = splitRef.current > 2 && splitRef.current < 98;
    let introFrom = splitRef.current;
    let introElapsed = 0;
    const introDur = Math.max(0.45, (introFrom / 100) * PHASE_SWEEP_TO_AI);
    let elapsed = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (introActive) {
        introElapsed += dt;
        const p = Math.min(1, introElapsed / introDur);
        const eased = easeInOutCubic(p);
        const pct = introFrom * (1 - eased);
        const wake = Math.sin(p * Math.PI) * 0.95;
        paintSplit(pct, wake, -1, false);
        if (p >= 1) {
          introActive = false;
          // Jump cleanly into the AI HOLD phase right after revealing AI Rewrite!
          elapsed = PHASE_SWEEP_TO_AI;
        }
      } else {
        elapsed += dt;
        if (elapsed >= CYCLE_TOTAL) {
          elapsed -= CYCLE_TOTAL;
          // Auto-cycle to next role tab smoothly while stopped at 100% raw draft
          const keys = roleKeysRef.current;
          if (keys.length > 1) {
            const idx = keys.indexOf(roleRef.current);
            const nextRole = keys[(idx + 1) % keys.length];
            setRole(nextRole);
          }
        }

        if (elapsed < PHASE_SWEEP_TO_AI) {
          const p = elapsed / PHASE_SWEEP_TO_AI;
          const pct = 100 * (1 - easeInOutCubic(p));
          paintSplit(pct, Math.sin(p * Math.PI), -1, false);
        } else if (elapsed < PHASE_SWEEP_TO_AI + PHASE_HOLD_AI) {
          paintSplit(0, 0, -1, false);
        } else if (elapsed < PHASE_SWEEP_TO_AI + PHASE_HOLD_AI + PHASE_SWEEP_TO_RAW) {
          const p = (elapsed - PHASE_SWEEP_TO_AI - PHASE_HOLD_AI) / PHASE_SWEEP_TO_RAW;
          const pct = 100 * easeInOutCubic(p);
          paintSplit(pct, Math.sin(p * Math.PI) * 0.8, 1, false);
        } else {
          paintSplit(100, 0, 1, false);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(stageRafRef.current);
    };
  }, [autoPlay, dragging, paintSplit]);

  const stopAuto = () => {
    setAutoPlay(false);
    paintSplit(splitRef.current, 0, -1, false);
  };

  return (
    <div className={`plasma-panel plasma-corners flex flex-col min-w-0 overflow-hidden rounded-2xl px-3.5 py-4 sm:px-8 sm:py-6 ${className}`}>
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
          {/* Live morphing ATS score telemetry pill */}
          <span
            ref={liveScoreRef}
            className="rounded-md border border-white/10 bg-[#0d0407] px-2 py-1 font-mono text-[10px] font-bold text-[#ffb268]"
          >
            {Math.round(scoresRef.current.raw + (scoresRef.current.boosted - scoresRef.current.raw) * 0.52)}% ATS
          </span>
          <span
            ref={pctBadgeRef}
            className="w-10 rounded-md border border-[#ff2a4a]/30 bg-[#140508] px-1.5 py-1 text-center font-mono text-[10px] font-bold text-[#ff937d]"
          >
            48%
          </span>
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            aria-pressed={autoPlay}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
              autoPlay
                ? "border-[#10f5a0]/70 bg-[#10f5a0]/16 text-[#10f5a0] shadow-[0_0_20px_-6px_rgba(16,245,160,0.75)]"
                : "border-[#ff2a4a]/40 bg-[#ff1738]/14 text-[#ff8a75] hover:border-[#ff5e3a] hover:bg-[#ff1738]/24 hover:text-white"
            }`}
          >
            {autoPlay ? (
              <>
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10f5a0]" />
                <Pause className="h-3 w-3" />
                Scanning
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current" />
                Auto
              </>
            )}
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
              onClick={() => {
                stopAuto();
                setRole(rk);
              }}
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
                stopAuto();
                setSplitSmooth(snap.val);
              }}
              className={`rounded-md border px-2 py-0.5 font-semibold transition ${
                !autoPlay && Math.abs(snapState - snap.val) < 4
                  ? "border-[#ff5e3a] bg-[#ff1738]/22 text-white"
                  : "border-[#ff2a4a]/22 bg-[#0b0306] text-[#9a7c82] hover:text-white"
              }`}
            >
              {snap.label}
            </button>
          ))}
        </div>
      </div>

      {/* Full-range 0-100% scrubber viewport (outer wrapper lets glowing handle stay unclipped at exact 0% and 100%) */}
      <div
        ref={containerRef}
        className="relative min-h-[348px] flex-1 rounded-xl sm:min-h-[268px]"
      >
        <div className="relative h-full min-h-[348px] overflow-hidden rounded-xl sm:min-h-[268px] border border-[#ff2a4a]/28 bg-[#07110d]">
        {/* RIGHT/BASE LAYER — AI REWRITE */}
        <div className="absolute inset-0 flex flex-col justify-between gap-2 bg-[#07110d] bg-[linear-gradient(135deg,rgba(16,245,160,0.12)_0%,rgba(7,17,13,0)_62%)] px-3.5 py-3.5 sm:px-8 sm:py-6">
          <div className="flex items-center justify-end">
            <span className="inline-flex items-center gap-1.5 rounded border border-[#10f5a0]/45 bg-[#10f5a0]/12 px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase text-[#10f5a0] sm:px-2 sm:text-[10px]">
              <Sparkles className="h-3 w-3" />
              {useReal ? "Your Boosted Summary" : `AI Rewrite · ${current.newScore}`}
            </span>
          </div>

          {useReal ? (
            <div className="space-y-3 text-[11px] leading-[1.45] text-[#e8fff6] sm:text-[13px] sm:leading-relaxed">
              <p className="border-l-2 border-[#10f5a0] pl-3">{customDiff.after}</p>
            </div>
          ) : (
            <div className="space-y-3 text-[11px] leading-[1.45] text-[#e8fff6] sm:text-[13px] sm:leading-relaxed">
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
              <div className="flex flex-wrap gap-1 pt-0.5 font-mono text-[9px] sm:gap-1.5 sm:pt-1 sm:text-[10px]">
                {current.newTags.map((k) => (
                  <span key={k} className="rounded border border-[#10f5a0]/35 bg-[#10f5a0]/10 px-2 py-0.5 text-[#aaffde]">
                    {k}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="text-right font-mono text-[8.5px] uppercase leading-tight tracking-wider text-[#10f5a0]/85 sm:text-[10px]">
            Zero fabricated roles &middot; Single-column A4 ready
          </p>
        </div>

        {/* LEFT/CLIPPED LAYER — RAW REJECTED DRAFT */}
        <div
          ref={leftLayerRef}
          style={{ clipPath: "inset(0 52% 0 0)" }}
          className="absolute inset-0 z-10 flex flex-col justify-between gap-2 bg-[#140508] bg-[linear-gradient(135deg,rgba(255,23,56,0.18)_0%,rgba(20,5,8,0)_62%)] px-3.5 py-3.5 will-change-[clip-path] sm:px-8 sm:py-6"
        >
          <div className="flex items-center justify-start">
            <span className="rounded border border-[#ff2a4a]/45 bg-[#ff1738]/16 px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase text-[#ff8598] sm:px-2 sm:text-[10px]">
              {useReal ? "Your Original Summary" : `Raw Draft · ${current.rawScore}`}
            </span>
          </div>

          {useReal ? (
            <div className="space-y-3 text-[11px] leading-[1.45] text-[#e6c2c8] sm:text-[13px] sm:leading-relaxed">
              <p className="border-l-2 border-[#ff2a4a]/70 pl-3">{customDiff.before}</p>
            </div>
          ) : (
            <div className="space-y-3 text-[11px] leading-[1.45] text-[#e6c2c8] sm:text-[13px] sm:leading-relaxed">
              <p className="border-l-2 border-[#ff2a4a]/70 pl-3 line-through decoration-[#ff2a4a]/45">
                {current.rawLead}
              </p>
              <p className="border-l-2 border-[#ff2a4a]/70 pl-3">{current.rawBody}</p>
              <div className="flex flex-wrap gap-1 pt-0.5 font-mono text-[9px] sm:gap-1.5 sm:pt-1 sm:text-[10px]">
                {current.rawTags.map((k) => (
                  <span key={k} className="rounded border border-[#ff2a4a]/35 bg-[#ff1738]/12 px-2 py-0.5 text-[#ff9aa8]">
                    {k}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="font-mono text-[8.5px] uppercase leading-tight tracking-wider text-[#ff7086]/85 sm:text-[10px]">
            Filtered out by parser before human review
          </p>
        </div>

          {/* Trailing plasma scan wake clipped inside viewport edges */}
          <div
            ref={wakeRef}
            style={{ opacity: 0, width: "120px", left: "48%" }}
            className="pointer-events-none absolute inset-y-0 z-20 will-change-[opacity,left]"
          />
        </div>

        {/* FULL 0-100% UNCLIPPED GLOWING PLASMA LASER HANDLE */}
        <div
          ref={handleRef}
          style={{ left: "48%" }}
          className="pointer-events-none absolute inset-y-0 z-30 -translate-x-1/2 will-change-[left]"
        >
          <div
            className={`h-full w-[2px] transition-colors ${
              autoPlay
                ? "bg-gradient-to-b from-[#10f5a0] via-[#ffffff] to-[#ff1738] shadow-[0_0_20px_#10f5a0,0_0_12px_#ff1738]"
                : "bg-gradient-to-b from-[#ff1738] via-[#fff2ea] to-[#ff622e] shadow-[0_0_16px_#ff1738,0_0_6px_#ff7a3d]"
            }`}
          />
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              stopAuto();
              setDragging(true);
            }}
            onKeyDown={(e) => {
              stopAuto();
              if (e.key === "ArrowLeft") setSplitSmooth(Math.max(0, splitRef.current - 5));
              if (e.key === "ArrowRight") setSplitSmooth(Math.min(100, splitRef.current + 5));
              if (e.key === "Home") setSplitSmooth(0);
              if (e.key === "End") setSplitSmooth(100);
            }}
            role="slider"
            aria-label="Drag arrows to compare raw resume against AI rewrite"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={snapState}
            title="Drag to compare"
            className={`pointer-events-auto absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 touch-none select-none items-center justify-center rounded-full border text-white transition-transform focus:outline-none focus:ring-2 focus:ring-white/80 ${
              autoPlay
                ? "cursor-grab scale-105 border-[#aaffde] bg-gradient-to-br from-[#0ea572] via-[#ff3a4a] to-[#ff622e] shadow-[0_0_30px_rgba(16,245,160,0.65),0_0_22px_rgba(255,23,56,0.75)]"
                : dragging
                  ? "cursor-grabbing scale-110 border-white bg-gradient-to-br from-[#ff1738] to-[#ff622e] shadow-[0_0_32px_rgba(255,23,56,0.98)]"
                  : "cursor-grab scale-100 border-white/75 bg-gradient-to-br from-[#ff1738] to-[#ff622e] shadow-[0_0_26px_rgba(255,23,56,0.9)] hover:scale-105"
            }`}
          >
            <ArrowLeftRight className="h-4 w-4 pointer-events-none" />
          </button>
        </div>
      </div>

      {/* Native accessible full-width range bar synced directly via ref */}
      <div className="mt-3 flex items-center gap-2 font-mono text-[9px] uppercase text-[#9a7c82] sm:gap-3 sm:text-[10px]">
        <span className="shrink-0 whitespace-nowrap text-[#10f5a0]">&larr; AI</span>
        <input
          ref={rangeRef}
          type="range"
          min={0}
          max={100}
          step={1}
          defaultValue={48}
          onChange={(e) => {
            stopAuto();
            const val = Number(e.target.value);
            paintSplit(val, 0, val < splitRef.current ? -1 : 1, false);
            setSnapState(val);
            // snapState keeps slider ARIA value in sync
          }}
          aria-label="Scrubber position percentage"
          className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[#ff1738]"
        />
        <span className="shrink-0 whitespace-nowrap text-[#ff8598]">Raw &rarr;</span>
      </div>
    </div>
  );
}
