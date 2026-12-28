import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Download, Sparkles, TriangleAlert } from "lucide-react";
import { getBoostedDownloadUrl } from "../services/api.js";
import TiltCard from "./TiltCard.jsx";
import AnimatedCounter from "./AnimatedCounter.jsx";

function RadialGauge({ label, score = 0, tone = "original" }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  const isBoosted = tone === "boosted";
  const strokeColor = isBoosted ? "#34d399" : "#fbbf24";
  const glow = isBoosted ? "rgba(52, 211, 153, 0.35)" : "rgba(251, 191, 36, 0.25)";

  return (
    <div className="flex flex-1 flex-col items-center rounded-2xl border border-white/[0.08] bg-slate-950/50 p-4">
      <div className="relative flex h-28 w-28 items-center justify-center">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 110 110">
          <circle cx="55" cy="55" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
          <motion.circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
            style={{ filter: `drop-shadow(0 0 8px ${glow})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-mono text-2xl font-bold ${isBoosted ? "text-emerald-300" : "text-amber-300"}`}>
            <AnimatedCounter value={safeScore} suffix="%" />
          </span>
          <span className="text-[10px] uppercase tracking-widest text-slate-400">{label}</span>
        </div>
      </div>
    </div>
  );
}

export default function AtsScoreCard({ report }) {
  if (!report || (!report.originalScore && !report.boostedScore)) {
    return (
      <TiltCard maxTilt={3} glowColor="rgba(34, 211, 238, 0.18)" className="flex flex-col justify-center p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-cyan-300" />
          <h2 className="text-lg font-semibold text-white">ATS Score &amp; Diff View</h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Upload your resume to unlock animated ATS gauges, matched/missing keywords, and side-by-side
          AI rewrite diffs.
        </p>
        <div className="mt-6 flex items-center gap-3 opacity-60">
          <RadialGauge label="Original" score={0} tone="original" />
          <ArrowRight className="h-5 w-5 shrink-0 text-slate-600" />
          <RadialGauge label="Boosted" score={0} tone="boosted" />
        </div>
      </TiltCard>
    );
  }

  const delta = (report.boostedScore || 0) - (report.originalScore || 0);
  const downloadUrl = getBoostedDownloadUrl(report.boostedPdfFilename);

  return (
    <TiltCard maxTilt={3} glowColor="rgba(16, 185, 129, 0.2)" className="p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Sparkles className="h-5 w-5 text-cyan-300" />
            ATS Score &amp; Diff View
          </h2>
          <p className="text-xs text-slate-400">
            Role: {report.targetRole || "General Software Role"}
            {report.usedFallback && " • Keyword preview (add GEMINI_API_KEY for full LLM rewrite)"}
          </p>
        </div>

        {downloadUrl && (
          <a
            href={downloadUrl}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-white/[0.12]"
          >
            <Download className="h-3.5 w-3.5 text-emerald-300" />
            Download PDF
          </a>
        )}
      </div>

      <div className="flex items-center gap-3">
        <RadialGauge label="Original" score={report.originalScore} tone="original" />
        <ArrowRight className="h-5 w-5 shrink-0 text-slate-500" />
        <RadialGauge label="Boosted" score={report.boostedScore} tone="boosted" />
      </div>

      {delta > 0 && (
        <div className="mt-3 flex justify-center">
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 font-mono text-xs font-semibold text-emerald-300">
            +{delta} pts projected lift
          </span>
        </div>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/[0.07] bg-slate-950/55 p-3.5">
          <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Matched ({report.matchedKeywords?.length || 0})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(report.matchedKeywords || []).length > 0 ? (
              report.matchedKeywords.map((kw) => (
                <span key={kw} className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-200">
                  {kw}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500">No matches yet.</span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-slate-950/55 p-3.5">
          <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-amber-300">
            <TriangleAlert className="h-3.5 w-3.5" />
            Missing ({report.missingKeywords?.length || 0})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(report.missingKeywords || []).length > 0 ? (
              report.missingKeywords.map((kw) => (
                <span key={kw} className="rounded-md bg-amber-500/15 px-2 py-0.5 text-xs text-amber-200">
                  {kw}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500">Great coverage!</span>
            )}
          </div>
        </div>
      </div>

      {report.diffs?.length > 0 && (
        <div className="mt-5 space-y-2.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">
            Before vs After Rewrite Diffs
          </h3>
          {report.diffs.map((diff, idx) => (
            <div key={`${diff.section}-${idx}`} className="rounded-xl border border-white/[0.07] bg-slate-950/55 p-3 text-xs">
              <div className="mb-2 font-semibold text-cyan-300">{diff.section}</div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 p-2.5 text-slate-300">
                  <span className="mb-1 block font-mono text-[10px] uppercase text-rose-300">Before</span>
                  {diff.before}
                </div>
                <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-2.5 text-slate-100">
                  <span className="mb-1 block font-mono text-[10px] uppercase text-emerald-300">After</span>
                  {diff.after}
                </div>
              </div>
              {diff.reason && <p className="mt-2 text-slate-400">Why: {diff.reason}</p>}
            </div>
          ))}
        </div>
      )}
    </TiltCard>
  );
}