import { useRef, useState } from "react";
import { ArrowLeftRight, Sparkles } from "lucide-react";

/**
 * Interactive drag-to-compare Before vs After resume rewrite scrubber.
 * Drag the glowing red plasma divider left/right to reveal the Gemini rewrite.
 */
export default function ResumeDiffScrubber({ className = "" }) {
  const containerRef = useRef(null);
  const [split, setSplit] = useState(52);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = (clientX) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.min(92, Math.max(8, pct)));
  };

  return (
    <div className={`plasma-panel plasma-corners flex flex-col rounded-2xl p-5 sm:p-6 ${className}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff622e]">
            Live Rewrite Scrubber
          </p>
          <h3 className="mt-0.5 text-base font-bold text-white sm:text-lg">
            Drag to compare raw draft vs Gemini 2.5 rewrite
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff2a4a]/35 bg-[#ff1738]/12 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-[#ff8a75]">
          <ArrowLeftRight className="h-3 w-3" />
          Drag Slider
        </span>
      </div>

      <div
        ref={containerRef}
        onPointerDown={(e) => {
          setDragging(true);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setSplit((s) => Math.max(8, s - 6));
          if (e.key === "ArrowRight") setSplit((s) => Math.min(92, s + 6));
        }}
        tabIndex={0}
        role="slider"
        aria-label="Compare raw resume against Gemini rewrite"
        aria-valuemin={8}
        aria-valuemax={92}
        aria-valuenow={Math.round(split)}
        className="relative min-h-[250px] flex-1 cursor-ew-resize select-none overflow-hidden rounded-xl border border-[#ff2a4a]/25 bg-[#080204] focus:outline-none focus:ring-2 focus:ring-[#ff2a4a]/50"
      >
        {/* RIGHT/BASE LAYER — GEMINI 2.5 REWRITE */}
        <div className="absolute inset-0 flex flex-col justify-between bg-[#07110d] bg-[linear-gradient(135deg,rgba(16,245,160,0.12)_0%,rgba(7,17,13,0)_60%)] p-5 sm:p-6">
          <div className="flex items-center justify-end">
            <span className="inline-flex items-center gap-1.5 rounded border border-[#10f5a0]/45 bg-[#10f5a0]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#10f5a0]">
              <Sparkles className="h-3 w-3" />
              Gemini 2.5 · 91% ATS
            </span>
          </div>
          <div className="space-y-3 text-xs leading-relaxed text-[#e8fff6] sm:text-[13px]">
            <p className="border-l-2 border-[#10f5a0] pl-3">
              <strong className="text-white">Data Analyst</strong> specializing in{" "}
              <span className="text-[#10f5a0]">SQL, Python, Power BI, and Pandas</span> — built
              automated KPI pipelines replacing 12 hrs/week of manual reporting.
            </p>
            <p className="border-l-2 border-[#10f5a0] pl-3">
              Engineered executive retention dashboards tracking <strong className="text-[#10f5a0]">250k+ rows</strong>,
              uncovering drop-off cohorts and lifting forecast accuracy by <strong className="text-[#10f5a0]">18%</strong>.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1 font-mono text-[10px]">
              {["SQL", "Python", "Power BI", "KPI", "Pandas", "DAX"].map((k) => (
                <span key={k} className="rounded border border-[#10f5a0]/35 bg-[#10f5a0]/10 px-2 py-0.5 text-[#aaffde]">
                  {k}
                </span>
              ))}
            </div>
          </div>
          <p className="text-right font-mono text-[10px] uppercase tracking-wider text-[#10f5a0]/80">
            Zero fabricated roles &middot; Single-column A4 ready
          </p>
        </div>

        {/* LEFT/CLIPPED LAYER — RAW REJECTED DRAFT */}
        <div
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          className="absolute inset-0 z-10 flex flex-col justify-between bg-[#140508] bg-[linear-gradient(135deg,rgba(255,23,56,0.18)_0%,rgba(20,5,8,0)_62%)] p-5 sm:p-6"
        >
          <div className="flex items-center justify-start">
            <span className="rounded border border-[#ff2a4a]/45 bg-[#ff1738]/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#ff8598]">
              Raw Draft · 54% ATS
            </span>
          </div>
          <div className="space-y-3 text-xs leading-relaxed text-[#e6c2c8] sm:text-[13px]">
            <p className="border-l-2 border-[#ff2a4a]/70 pl-3 line-through decoration-[#ff2a4a]/45">
              Hardworking fresher looking for a good opportunity as a Data Analyst to use my
              skills and grow with the company.
            </p>
            <p className="border-l-2 border-[#ff2a4a]/70 pl-3">
              Responsible for making reports and working on Excel sheets and checking database
              data whenever the manager asked for updates.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1 font-mono text-[10px]">
              {["No metrics", "Passive opener", "Missing role keywords"].map((k) => (
                <span key={k} className="rounded border border-[#ff2a4a]/35 bg-[#ff1738]/12 px-2 py-0.5 text-[#ff9aa8]">
                  {k}
                </span>
              ))}
            </div>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#ff7086]/80">
            Filtered out by parser before human review
          </p>
        </div>

        {/* GLOWING CRIMSON PLASMA DIVIDER HANDLE */}
        <div
          style={{ left: `${split}%` }}
          className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
        >
          <div className="h-full w-[2px] bg-gradient-to-b from-[#ff1738] via-[#fff2ea] to-[#ff622e] shadow-[0_0_16px_#ff1738,0_0_6px_#ff7a3d]" />
          <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-gradient-to-br from-[#ff1738] to-[#ff622e] text-white shadow-[0_0_24px_rgba(255,23,56,0.9)]">
            <ArrowLeftRight className="h-4 w-4" />
          </div>
        </div>
      </div>
    </div>
  );
}