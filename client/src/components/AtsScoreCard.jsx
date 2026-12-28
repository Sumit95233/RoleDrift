import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Eye,
  GitCompareArrows,
  Lightbulb,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { getBoostedDownloadUrl } from "../services/api.js";
import AnimatedCounter from "./AnimatedCounter.jsx";
import TiltCard from "./TiltCard.jsx";

const cleanAdvice = (text = "") =>
  String(text)
    .replace(/Configure a free GEMINI_API_KEY in server\/\.env \(Google AI Studio\) to unlock full LLM line-by-line bullet rewriting\./gi, "Run a fresh Boost & Export PDF when the neural rewrite engine is live to unlock line-by-line bullet upgrades.")
    .replace(/\(no GEMINI_API_KEY configured\)/gi, "(offline smart-audit fallback)")
    .replace(/GEMINI_API_KEY/gi, "AI Engine key");

function PlasmaGauge({ label, score = 0, tone = "original" }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  const isBoosted = tone === "boosted";
  const gradId = isBoosted ? "plasmaGaugeBoost" : "plasmaGaugeBase";
  const glow = isBoosted ? "rgba(255, 34, 68, 0.72)" : "rgba(255, 157, 46, 0.55)";
  const textClass = isBoosted ? "text-[#ff6a55]" : "text-[#ff9d2e]";

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center rounded-xl border border-[#ff2a4a]/22 bg-[#090305]/85 px-2 py-3 sm:px-3 sm:py-3.5">
      <div className="relative flex h-[86px] w-[86px] items-center justify-center sm:h-28 sm:w-28">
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
          <span className={`font-mono text-xl font-bold sm:text-2xl ${textClass}`}>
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

/**
 * ROW 1 RIGHT: Compact equal-height ATS Telemetry card matching MOD_01 edge-to-edge.
 */
export default function AtsScoreCard({ report, onPreview }) {
  const [viewAfter, setViewAfter] = useState(true);
  if (!report || (!report.originalScore && !report.boostedScore)) {
    return (
      <TiltCard corners maxTilt={2.2} className="flex h-full flex-col justify-center p-5 sm:p-6">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5e3a]">
          MOD_02 // ATS TELEMETRY
        </p>
        <h2 className="mt-0.5 flex items-center gap-2 font-display text-lg font-bold text-white">
          <Sparkles className="h-4 w-4 text-[#ff2a4a]" />
          Score Report &amp; Breakdown
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#c4a2a8]">
          Upload your resume to ignite dual plasma ATS gauges, 4-part score telemetry, matched
          skills, gap keywords, and before-and-after rewrite diffs.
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
  const origBreakdown = Array.isArray(report.scoreBreakdown) ? report.scoreBreakdown : [];
  const boostBreakdown = Array.isArray(report.boostedScoreBreakdown) ? report.boostedScoreBreakdown : [];
  const hasBoostBreakdown = boostBreakdown.length > 0;
  const breakdown = hasBoostBreakdown && viewAfter ? boostBreakdown : origBreakdown;
  const origMap = Object.fromEntries(origBreakdown.map((b) => [b.key, b.score]));
  const hasPreview = Boolean(report.rewrittenResume);

  return (
    <TiltCard animatedBorder corners maxTilt={2.2} className="flex h-full flex-col p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5e3a]">
            MOD_02 // ATS TELEMETRY
          </p>
          <h2 className="mt-0.5 font-display text-lg font-bold text-white">Score Report &amp; Breakdown</h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#c4a2a8]">
            <span>
              ROLE: <span className="font-semibold text-white">{report.targetRole || "General"}</span>
            </span>
            {report.usedFallback ? (
              <span className="rounded-full border border-[#ff9d2e]/35 bg-[#ff9d2e]/12 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#ffbd6b]">
                Smart Audit
              </span>
            ) : (
              <span className="rounded-full border border-[#10f5a0]/40 bg-[#10f5a0]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#10f5a0] shadow-[0_0_12px_-4px_#10f5a0]">
                AI Rewrite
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
        <div className="flex flex-col items-center gap-1.5">
          <ArrowRight className="h-4 w-4 shrink-0 text-[#ff5e3a]" />
          {delta > 0 && (
            <span className="whitespace-nowrap rounded-full border border-[#10f5a0]/40 bg-[#10f5a0]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[#10f5a0]">
              +{delta}
            </span>
          )}
        </div>
        <PlasmaGauge label="BOOST" score={report.boostedScore} tone="boosted" />
      </div>

      {breakdown.length > 0 && (
        <div className="mt-4 flex flex-1 flex-col justify-center space-y-2.5 rounded-xl border border-[#ff2a4a]/20 bg-[#080204]/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#9a7c82]">
              Score components ({hasBoostBreakdown && viewAfter ? "after boost" : "original resume"})
            </p>
            {hasBoostBreakdown && (
              <div className="inline-flex rounded-md border border-[#ff2a4a]/22 bg-[#0e0306] p-0.5 font-mono text-[9px] uppercase">
                <button type="button" onClick={() => setViewAfter(false)} className={`rounded px-2 py-0.5 font-bold ${!viewAfter ? "bg-[#ff9d2e]/24 text-[#ffd08a]" : "text-[#9a7c82] hover:text-white"}`}>Original</button>
                <button type="button" onClick={() => setViewAfter(true)} className={`rounded px-2 py-0.5 font-bold ${viewAfter ? "bg-[#10f5a0]/20 text-[#10f5a0]" : "text-[#9a7c82] hover:text-white"}`}>After</button>
              </div>
            )}
          </div>
          <div className="space-y-3">
            {breakdown.map((item) => {
              const pct = item.max > 0 ? Math.min(100, Math.round((item.score / item.max) * 100)) : 0;
              const barStyle =
                pct >= 70
                  ? "from-[#059669] to-[#10f5a0]"
                  : pct >= 45
                    ? "from-[#d97706] to-[#ff9d2e]"
                    : "from-[#a60828] to-[#ff2a4a]";
              return (
                <div key={item.key || item.label} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-[#fff5f5]">{item.label}</span>
                    <span className="font-mono text-[11px] text-[#9a7c82]">
                      {hasBoostBreakdown && viewAfter && item.score > (origMap[item.key] ?? item.score) && (
                        <span className="mr-1.5 rounded bg-[#10f5a0]/15 px-1 py-0.5 text-[9px] font-bold text-[#10f5a0]">+{item.score - (origMap[item.key] ?? 0)}</span>
                      )}<strong className="text-white">{item.score}</strong>/{item.max}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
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
    </TiltCard>
  );
}

/**
 * ROW 2 & ROW 3: Full-width symmetrical bento underneath Row 1 so zero dark void exists under MOD_01.
 */
export function AtsDetailsBento({ report }) {
  const [copiedKw, setCopiedKw] = useState("");

  if (!report || (!report.originalScore && !report.boostedScore)) return null;

  const copyKeyword = async (kw) => {
    try {
      await navigator.clipboard.writeText(kw);
      setCopiedKw(kw);
      setTimeout(() => setCopiedKw(""), 1200);
    } catch {
      // Clipboard may be unavailable.
    }
  };

  const matched = report.matchedKeywords || [];
  const missing = report.missingKeywords || [];
  const tips = (report.suggestions || []).map(cleanAdvice).filter(Boolean);
  const summaryNote = cleanAdvice(report.summaryChanges || "");
  const diffs = report.diffs || [];

  return (
    <div className="space-y-6">
      <div className="grid items-stretch gap-6 lg:grid-cols-12">
        {/* LEFT HALF: Matched Skills & Missing Gaps */}
        <TiltCard maxTilt={2} className="flex h-full min-w-0 flex-col p-4 sm:p-6 lg:col-span-6">
          <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5e3a]">
            Keyword Intelligence
          </p>
          <div className="grid flex-1 gap-3.5 sm:grid-cols-2">
            <div className="flex flex-col rounded-xl border border-[#10f5a0]/25 bg-[#10f5a0]/[0.05] p-3.5">
              <h3 className="mb-2.5 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#10f5a0]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Matched ({matched.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {matched.length > 0 ? (
                  matched.map((kw) => (
                    <span key={kw} className="rounded-md border border-[#10f5a0]/30 bg-[#071913]/90 px-2 py-0.5 font-mono text-[10px] text-[#b4ffe3]">
                      {kw}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[#9a7c82]">No matches yet.</span>
                )}
              </div>
            </div>

            <div className="flex flex-col rounded-xl border border-[#ff9d2e]/30 bg-[#ff9d2e]/[0.05] p-3.5">
              <h3 className="mb-2.5 flex items-center justify-between gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff9d2e]">
                <span className="inline-flex items-center gap-1.5">
                  <TriangleAlert className="h-3.5 w-3.5" />
                  Gaps ({missing.length})
                </span>
                {missing.length > 0 && (
                  <span className="text-[9px] font-normal text-[#ffbd6b]/80">click copy</span>
                )}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {missing.length > 0 ? (
                  missing.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => copyKeyword(kw)}
                      title={`Copy "${kw}"`}
                      className="inline-flex items-center gap-1 rounded-md border border-[#ff9d2e]/35 bg-[#201005]/90 px-2 py-0.5 font-mono text-[10px] text-[#ffd8a8] transition hover:border-[#ff9d2e] hover:bg-[#ff9d2e]/20"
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
        </TiltCard>

        {/* RIGHT HALF: Actionable Recommendations */}
        <TiltCard maxTilt={2} className="flex h-full min-w-0 flex-col justify-between p-4 sm:p-6 lg:col-span-6">
          <div>
            <p className="mb-3 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff8570]">
              <Lightbulb className="h-3.5 w-3.5 text-[#ff9d2e]" />
              Actionable Recommendations
            </p>
            {tips.length > 0 ? (
              <ul className="space-y-2.5 text-xs leading-relaxed text-[#e0c8cc] sm:text-[13px]">
                {tips.map((tip, i) => (
                  <li key={i} className="flex gap-2.5 rounded-lg border border-[#ff2a4a]/14 bg-[#0a0305]/80 px-3 py-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff2a4a] shadow-[0_0_6px_#ff2a4a]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#9a7c82]">Strong draft — paste a specific JD to unlock deeper targeted tips.</p>
            )}
          </div>
          {summaryNote && (
            <p className="mt-3 border-t border-[#ff2a4a]/16 pt-2.5 text-[11px] leading-relaxed text-[#9a7c82]">
              {summaryNote}
            </p>
          )}
        </TiltCard>
      </div>

      {/* FULL-WIDTH BEFORE/AFTER DIFFS (when available) */}
      {diffs.length > 0 && (
        <TiltCard maxTilt={1.5} className="p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff622e]">
              <GitCompareArrows className="h-3.5 w-3.5" />
              Before vs After Rewrite Diffs ({diffs.length})
            </h3>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {diffs.map((diff, idx) => (
              <div key={`${diff.section}-${idx}`} className="flex flex-col justify-between rounded-xl border border-[#ff2a4a]/20 bg-[#0a0305]/85 p-3.5 text-xs">
                <div>
                  <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff8570]">
                    {diff.section}
                  </div>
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
                </div>
                {diff.reason && <p className="mt-2 text-[11px] text-[#9a7c82]">Why: {diff.reason}</p>}
              </div>
            ))}
          </div>
        </TiltCard>
      )}
    </div>
  );
}
