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

function ScoreGauge({ label, score = 0, tone = "original" }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  const isBoosted = tone === "boosted";
  const strokeColor = isBoosted ? "#166534" : "#d97706";
  const trackColor = isBoosted ? "#dceee2" : "#f5e3cc";
  const textColor = isBoosted ? "text-[#166534]" : "text-[#b45309]";

  return (
    <div className="flex flex-1 flex-col items-center rounded-xl border border-[#e6e4de] bg-[#fafaf8] px-3 py-4">
      <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radius} fill="none" stroke={trackColor} strokeWidth="7" />
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-mono text-xl font-bold sm:text-2xl ${textColor}`}>
            <AnimatedCounter value={safeScore} suffix="%" />
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-[#84827c]">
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
      <section className="paper-card flex flex-col justify-center rounded-2xl p-5 sm:p-6">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#b45309]">
          Step 02 &middot; ATS Breakdown
        </p>
        <h2 className="mt-0.5 flex items-center gap-2 font-display text-lg font-bold tracking-tight text-[#141413]">
          <Sparkles className="h-4 w-4 text-[#166534]" />
          Score Report &amp; Rewrite Diffs
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5c5b56]">
          Upload a PDF, DOCX, or TXT resume to inspect your honest ATS breakdown, missing role
          keywords, and before-and-after phrasing improvements.
        </p>
        <div className="mt-6 flex items-center gap-3 opacity-65">
          <ScoreGauge label="Original" score={0} tone="original" />
          <ArrowRight className="h-4 w-4 shrink-0 text-[#84827c]" />
          <ScoreGauge label="Tailored" score={0} tone="boosted" />
        </div>
      </section>
    );
  }

  const delta = (report.boostedScore || 0) - (report.originalScore || 0);
  const downloadUrl = getBoostedDownloadUrl(report.boostedPdfFilename);
  const breakdown = Array.isArray(report.scoreBreakdown) ? report.scoreBreakdown : [];
  const hasPreview = Boolean(report.rewrittenResume);

  return (
    <section className="paper-card flex flex-col rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#b45309]">
            Step 02 &middot; ATS Breakdown
          </p>
          <h2 className="mt-0.5 font-display text-lg font-bold tracking-tight text-[#141413]">
            Score Report &amp; Diffs
          </h2>
          <p className="mt-0.5 text-xs text-[#5c5b56]">
            Target: <span className="font-medium text-[#141413]">{report.targetRole || "General"}</span>
            {report.usedFallback ? (
              <span className="ml-1.5 rounded-full bg-[#f3f2ee] px-2 py-0.5 text-[10px] font-medium text-[#5c5b56]">
                Heuristic audit
              </span>
            ) : (
              <span className="ml-1.5 rounded-full bg-[#eef7f1] px-2 py-0.5 text-[10px] font-medium text-[#166534]">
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d1c9] bg-white px-3 py-1.5 text-xs font-semibold text-[#141413] transition hover:bg-[#f3f2ee]"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
          )}
          {downloadUrl && (
            <a
              href={downloadUrl}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#166534] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#14532d]"
            >
              <Download className="h-3.5 w-3.5" />
              PDF
            </a>
          )}
        </div>
      </div>

      {/* Dual gauges */}
      <div className="flex items-center gap-3">
        <ScoreGauge label="Original" score={report.originalScore} tone="original" />
        <ArrowRight className="h-4 w-4 shrink-0 text-[#84827c]" />
        <ScoreGauge label="Tailored" score={report.boostedScore} tone="boosted" />
      </div>

      {delta > 0 && (
        <div className="mt-3 flex justify-center">
          <span className="rounded-full bg-[#eef7f1] px-3 py-1 font-mono text-[11px] font-semibold text-[#166534] ring-1 ring-[#cce4d4]">
            +{delta} pts projected lift from structure &amp; phrasing
          </span>
        </div>
      )}

      {/* Honest 4-part score breakdown */}
      {breakdown.length > 0 && (
        <div className="mt-5 space-y-2.5 rounded-xl border border-[#e6e4de] bg-[#fafaf8] p-3.5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#84827c]">
            Score components (original resume)
          </p>
          <div className="space-y-2">
            {breakdown.map((item) => {
              const pct = item.max > 0 ? Math.min(100, Math.round((item.score / item.max) * 100)) : 0;
              const barColor = pct >= 70 ? "bg-[#166534]" : pct >= 45 ? "bg-[#d97706]" : "bg-[#b91c1c]";
              return (
                <div key={item.key || item.label} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-[#141413]">{item.label}</span>
                    <span className="font-mono text-[11px] text-[#5c5b56]">
                      <strong className="text-[#141413]">{item.score}</strong>/{item.max}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e6e4de]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.55, ease: "easeOut" }}
                      className={`h-full rounded-full ${barColor}`}
                    />
                  </div>
                  {item.detail && <p className="text-[11px] text-[#84827c]">{item.detail}</p>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Matched vs Missing keywords */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-[#f7faf8] p-3.5 ring-1 ring-[#dceee2]">
          <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#166534]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Matched ({report.matchedKeywords?.length || 0})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(report.matchedKeywords || []).length > 0 ? (
              report.matchedKeywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-[#14532d] ring-1 ring-[#d1e7d9]"
                >
                  {kw}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#84827c]">No keyword matches yet.</span>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-[#fdf8f2] p-3.5 ring-1 ring-[#f2dfc6]">
          <h3 className="mb-2 flex items-center justify-between gap-1.5 text-[11px] font-semibold text-[#b45309]">
            <span className="inline-flex items-center gap-1.5">
              <TriangleAlert className="h-3.5 w-3.5" />
              Gaps ({report.missingKeywords?.length || 0})
            </span>
            {(report.missingKeywords || []).length > 0 && (
              <span className="text-[10px] font-normal text-[#92400e]/80">click to copy</span>
            )}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(report.missingKeywords || []).length > 0 ? (
              report.missingKeywords.map((kw) => {
                const isCopied = copiedKw === kw;
                return (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => copyKeyword(kw)}
                    title={`Copy "${kw}"`}
                    className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-[#92400e] ring-1 ring-[#eed8bc] transition hover:bg-[#fef6ec]"
                  >
                    {isCopied && <Check className="h-3 w-3 text-[#166534]" />}
                    {kw}
                  </button>
                );
              })
            ) : (
              <span className="text-xs text-[#84827c]">Strong role coverage!</span>
            )}
          </div>
        </div>
      </div>

      {/* Actionable Suggestions */}
      {report.suggestions?.length > 0 && (
        <div className="mt-4 rounded-xl border border-[#e6e4de] bg-[#fafaf8] p-3.5">
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
            <Lightbulb className="h-3.5 w-3.5 text-[#b45309]" />
            Actionable recommendations
          </h3>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[#5c5b56]">
            {report.suggestions.map((tip, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#166534]" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Before vs After Diffs */}
      {report.diffs?.length > 0 && (
        <div className="mt-4 space-y-2.5">
          <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#84827c]">
            Before vs after diffs
          </h3>
          <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {report.diffs.map((diff, idx) => (
              <div
                key={`${diff.section}-${idx}`}
                className="rounded-xl border border-[#e6e4de] bg-white p-3 text-xs"
              >
                <div className="mb-2 font-semibold text-[#141413]">{diff.section}</div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg bg-[#fef2f2] p-2.5 text-[#7f1d1d] ring-1 ring-[#fecaca]">
                    <span className="mb-1 block font-mono text-[9px] font-bold uppercase tracking-wider text-[#b91c1c]">
                      Before
                    </span>
                    <span className="leading-relaxed">{diff.before}</span>
                  </div>
                  <div className="rounded-lg bg-[#eef7f1] p-2.5 text-[#14532d] ring-1 ring-[#cce4d4]">
                    <span className="mb-1 block font-mono text-[9px] font-bold uppercase tracking-wider text-[#166534]">
                      After
                    </span>
                    <span className="leading-relaxed">{diff.after}</span>
                  </div>
                </div>
                {diff.reason && <p className="mt-2 text-[11px] text-[#5c5b56]">Why: {diff.reason}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {report.summaryChanges && (
        <p className="mt-3 text-[11px] leading-relaxed text-[#84827c]">{report.summaryChanges}</p>
      )}
    </section>
  );
}