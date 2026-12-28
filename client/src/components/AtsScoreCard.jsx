import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Eye,
  Lightbulb,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { getBoostedDownloadUrl } from "../services/api.js";
import AnimatedCounter from "./AnimatedCounter.jsx";
import TiltCard from "./TiltCard.jsx";

function PlasmaGauge({ label, score = 0, tone = "original" }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  const isBoosted = tone === "boosted";
  const strokeColor = isBoosted ? "#ff2a4a" : "#ff9d2e";
  const gradId = isBoosted ? "plasmaGaugeBoost" : "plasmaGaugeBase";
  const glow = isBoosted ? "rgba(255, 34, 68, 0.72)" : "rgba(255, 157, 46, 0.55)";
  const textClass = isBoosted ? "text-[#ff6a55]" : "text-[#ff9d2e]";

  return (
    <div className="flex flex-1 flex-col items-center rounded-xl border border-[#ff2a4a]/22 bg-[#090305]/80 px-3 py-4">
      <div className="relative flex h-28 w-28 items-center justify-center">
        <svg className="spin-slow absolute inset-0 h-full w-full" viewBox="0 0 112 112">
          <circle
            cx="56"
            cy="56"
            r="51"
            fill="none"
            stroke={isBoosted ? "rgba(255,42,74,0.34)" : "rgba(255,157,46,0.28)"}
            strokeWidth="1.5"
            strokeDasharray="3 8"
          />
        </svg>
        <svg className="h-full w-full -rotate-90" viewBox="0 0 112 112">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isBoosted ? "#ff1e3c" : "#d97706"} />
              <stop offset="100%" stopColor={isBoosted ? "#ff9248" : "#ffd06b"} />
            </linearGradient>
          </defs>
          <circle cx="56" cy="56" r={radius} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="7" />
          <motion.circle
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            style={{ filter: `drop-shadow(0 0 8px ${glow})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-mono text-2xl font-bold ${textClass}`}>
            <AnimatedCounter value={safeScore} suffix="%" />
          </span>
          <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-[#9a7c82]">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function AtsScoreCard({ report, onPreview }) {
  const [copiedKw, setCopiedKw] = useState("");

  const copyKeyword = async (kw) => {
    try {
      await navigator.clipboard.writeText(kw);
      setCopiedKw(kw);
      setTimeout(() => setCopiedKw(""), 1200);
    } catch {
      // Clipboard may be unavailable.
    }
  };

  if (!report || (!report.originalScore && !report.boostedScore)) {
    return (
      <TiltCard corners maxTilt={2.2} className="flex flex-col justify-center p-5 sm:p-6">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5e3a]">
          MOD_02 // ATS TELEMETRY
        </p>
        <h2 className="mt-0.5 flex items-center gap-2 font-display text-lg font-bold text-white">
          <Sparkles className="h-4 w-4 text-[#ff2a4a]" />
          Score Report &amp; Rewrite Diffs
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#c4a2a8]">
          Upload your resume to ignite dual plasma ATS gauges, 4-part score telemetry, gap
          keywords, and Gemini-powered before-and-after diffs.
        </p>
        <div className="mt-6 flex items-center gap-3 opacity-65">
          <PlasmaGauge label="BASE" score={0} tone="original" />
          <ArrowRight className="h-4 w-4 shrink-0 text-[#9a7c82]" />
          <PlasmaGauge label="BOOST" score={0} tone="boosted" />
        </div>
      </TiltCard>
    );
  }

  const delta = (report.boostedScore || 0) - (report.originalScore || 0);
  const downloadUrl = getBoostedDownloadUrl(report.boostedPdfFilename);
  const breakdown = Array.isArray(report.scoreBreakdown) ? report.scoreBreakdown : [];
  const hasPreview = Boolean(report.rewrittenResume);

  return (
    <TiltCard animatedBorder corners maxTilt={2.2} className="flex flex-col p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5e3a]">
            MOD_02 // ATS TELEMETRY
          </p>
          <h2 className="mt-0.5 font-display text-lg font-bold text-white">Score Report &amp; Diffs</h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#c4a2a8]">
            <span>
              ROLE: <span className="font-semibold text-white">{report.targetRole || "General"}</span>
            </span>
            {report.usedFallback ? (
              <span className="rounded-full border border-[#ff9d2e]/35 bg-[#ff9d2e]/12 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#ffbd6b]">
                Heuristic
              </span>
            ) : (
              <span className="rounded-full border border-[#10f5a0]/40 bg-[#10f5a0]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#10f5a0] shadow-[0_0_12px_-4px_#10f5a0]">
                Gemini AI
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasPreview && (
            <button
              type="button"
              onClick={onPreview}
              className="plasma-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[10px] font-bold uppercase"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
          )}
          {downloadUrl && (
            <a
              href={downloadUrl}
              className="plasma-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[10px] font-bold uppercase"
            >
              <Download className="h-3.5 w-3.5" />
              PDF
            </a>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <PlasmaGauge label="BASE" score={report.originalScore} tone="original" />
        <ArrowRight className="h-4 w-4 shrink-0 text-[#ff5e3a]" />
        <PlasmaGauge label="BOOST" score={report.boostedScore} tone="boosted" />
      </div>

      {delta > 0 && (
        <div className="mt-3 flex justify-center">
          <span className="rounded-full border border-[#10f5a0]/40 bg-[#10f5a0]/10 px-3.5 py-1 font-mono text-[11px] font-bold text-[#10f5a0] shadow-[0_0_18px_-6px_rgba(16,245,160,0.65)]">
            +{delta} PTS PLASMA LIFT
          </span>
        </div>
      )}

      {breakdown.length > 0 && (
        <div className="mt-4 space-y-2.5 rounded-xl border border-[#ff2a4a]/20 bg-[#080204]/75 p-3.5">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#9a7c82]">
            Score components (original resume)
          </p>
          <div className="space-y-2.5">
            {breakdown.map((item) => {
              const pct = item.max > 0 ? Math.min(100, Math.round((item.score / item.max) * 100)) : 0;
              const barStyle =
                pct >= 70
                  ? "from-[#059669] to-[#10f5a0] shadow-[0_0_10px_rgba(16,245,160,0.45)]"
                  : pct >= 45
                    ? "from-[#d97706] to-[#ff9d2e] shadow-[0_0_10px_rgba(255,157,46,0.45)]"
                    : "from-[#a60828] to-[#ff2a4a] shadow-[0_0_10px_rgba(255,42,74,0.5)]";
              return (
                <div key={item.key || item.label} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-[#fff5f5]">{item.label}</span>
                    <span className="font-mono text-[11px] text-[#9a7c82]">
                      <strong className="text-white">{item.score}</strong>/{item.max}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.65, ease: "easeOut" }}
                      className={`h-full rounded-full bg-gradient-to-r ${barStyle}`}
                    />
                  </div>
                  {item.detail && <p className="text-[11px] text-[#9a7c82]">{item.detail}</p>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#10f5a0]/25 bg-[#10f5a0]/[0.05] p-3.5">
          <h3 className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#10f5a0]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Matched ({report.matchedKeywords?.length || 0})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(report.matchedKeywords || []).length > 0 ? (
              report.matchedKeywords.map((kw) => (
                <span key={kw} className="rounded-md border border-[#10f5a0]/30 bg-[#071913]/80 px-2 py-0.5 font-mono text-[10px] text-[#b4ffe3]">
                  {kw}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#9a7c82]">No matches yet.</span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#ff9d2e]/30 bg-[#ff9d2e]/[0.05] p-3.5">
          <h3 className="mb-2 flex items-center justify-between gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff9d2e]">
            <span className="inline-flex items-center gap-1.5">
              <TriangleAlert className="h-3.5 w-3.5" />
              Gaps ({report.missingKeywords?.length || 0})
            </span>
            {(report.missingKeywords || []).length > 0 && (
              <span className="text-[9px] font-normal text-[#ffbd6b]/80">click copy</span>
            )}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(report.missingKeywords || []).length > 0 ? (
              report.missingKeywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => copyKeyword(kw)}
                  title={`Copy "${kw}"`}
                  className="inline-flex items-center gap-1 rounded-md border border-[#ff9d2e]/35 bg-[#201005]/80 px-2 py-0.5 font-mono text-[10px] text-[#ffd8a8] transition hover:border-[#ff9d2e] hover:bg-[#ff9d2e]/20"
                >
                  {copiedKw === kw && <Check className="h-3 w-3 text-[#10f5a0]" />}
                  {kw}
                </button>
              ))
            ) : (
              <span className="text-xs text-[#9a7c82]">Strong role coverage!</span>
            )}
          </div>
        </div>
      </div>

      {report.suggestions?.length > 0 && (
        <div className="mt-4 rounded-xl border border-[#ff2a4a]/20 bg-[#090305]/70 p-3.5">
          <h3 className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff8570]">
            <Lightbulb className="h-3.5 w-3.5 text-[#ff9d2e]" />
            Actionable recommendations
          </h3>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[#d4b8bc]">
            {report.suggestions.map((tip, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff2a4a] shadow-[0_0_6px_#ff2a4a]" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {report.diffs?.length > 0 && (
        <div className="mt-4 space-y-2.5">
          <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#9a7c82]">
            Before vs after diffs
          </h3>
          <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
            {report.diffs.map((diff, idx) => (
              <div key={`${diff.section}-${idx}`} className="rounded-xl border border-[#ff2a4a]/20 bg-[#0a0305]/80 p-3 text-xs">
                <div className="mb-2 font-mono text-[11px] font-bold uppercase text-[#ff8570]">{diff.section}</div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#ff2a4a]/30 bg-[#ff1e3c]/[0.08] p-2.5 text-[#ffd0d6]">
                    <span className="mb-1 block font-mono text-[9px] font-bold uppercase text-[#ff4d6d]">Before</span>
                    <span className="leading-relaxed">{diff.before}</span>
                  </div>
                  <div className="rounded-lg border border-[#10f5a0]/30 bg-[#10f5a0]/[0.07] p-2.5 text-[#d4ffef]">
                    <span className="mb-1 block font-mono text-[9px] font-bold uppercase text-[#10f5a0]">After</span>
                    <span className="leading-relaxed">{diff.after}</span>
                  </div>
                </div>
                {diff.reason && <p className="mt-2 text-[11px] text-[#9a7c82]">Why: {diff.reason}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {report.summaryChanges && (
        <p className="mt-3 text-[11px] leading-relaxed text-[#9a7c82]">{report.summaryChanges}</p>
      )}
    </TiltCard>
  );
}