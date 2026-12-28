import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Download, Sparkles, TriangleAlert } from "lucide-react";
import { getBoostedDownloadUrl } from "../services/api.js";
import TiltCard from "./TiltCard.jsx";
import AnimatedCounter from "./AnimatedCounter.jsx";

function AltimeterGauge({ label, score = 0, tone = "original" }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  const isBoosted = tone === "boosted";
  const strokeColor = isBoosted ? "#c8ff3d" : "#ff9f1c";
  const glow = isBoosted ? "rgba(200, 255, 61, 0.45)" : "rgba(255, 159, 28, 0.35)";

  return (
    <div className="flex flex-1 flex-col items-center rounded-2xl border border-[#f4f4ee]/[0.08] bg-[#070806]/75 p-4">
      <div className="relative flex h-28 w-28 items-center justify-center">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 112 112">
          <circle
            cx="56"
            cy="56"
            r="51"
            fill="none"
            stroke="rgba(244,244,238,0.16)"
            strokeWidth="2"
            strokeDasharray="2 6"
          />
          <circle cx="56" cy="56" r={radius} fill="none" stroke="rgba(244,244,238,0.08)" strokeWidth="7" />
          <motion.circle
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            style={{ filter: `drop-shadow(0 0 7px ${glow})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-mono text-2xl font-bold ${isBoosted ? "text-[#c8ff3d]" : "text-[#ff9f1c]"}`}>
            <AnimatedCounter value={safeScore} suffix="%" />
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#8a9285]">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function AtsScoreCard({ report }) {
  if (!report || (!report.originalScore && !report.boostedScore)) {
    return (
      <TiltCard corners maxTilt={2.5} glowColor="rgba(255, 159, 28, 0.14)" className="flex flex-col justify-center p-5 sm:p-6">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c8ff3d]">
          MOD_02 // TELEMETRY
        </span>
        <h2 className="mt-0.5 flex items-center gap-2 font-display text-lg font-bold text-[#f4f4ee]">
          <Sparkles className="h-4 w-4 text-[#c8ff3d]" />
          ATS Score &amp; Diff View
        </h2>
        <p className="mt-2 text-sm text-[#a8b0a2]">
          Upload your resume to activate cockpit ATS altimeter gauges, gap analysis, and rewrite diffs.
        </p>
        <div className="mt-6 flex items-center gap-3 opacity-60">
          <AltimeterGauge label="BASE" score={0} tone="original" />
          <ArrowRight className="h-5 w-5 shrink-0 text-[#6f776a]" />
          <AltimeterGauge label="BOOST" score={0} tone="boosted" />
        </div>
      </TiltCard>
    );
  }

  const delta = (report.boostedScore || 0) - (report.originalScore || 0);
  const downloadUrl = getBoostedDownloadUrl(report.boostedPdfFilename);

  return (
    <TiltCard corners maxTilt={2.5} glowColor="rgba(200, 255, 61, 0.14)" className="p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c8ff3d]">
            MOD_02 // TELEMETRY
          </span>
          <h2 className="font-display text-lg font-bold text-[#f4f4ee]">
            ATS Score &amp; Diff View
          </h2>
          <p className="font-mono text-[11px] text-[#8a9285]">
            ROLE: <span className="text-[#f4f4ee]">{report.targetRole || "General"}</span>
            {report.usedFallback && " • HEURISTIC MODE (GEMINI KEY OPTIONAL)"}
          </p>
        </div>

        {downloadUrl && (
          <a
            href={downloadUrl}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#c8ff3d]/40 bg-[#c8ff3d]/10 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8ff3d] transition hover:bg-[#c8ff3d] hover:text-[#070806]"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </a>
        )}
      </div>

      <div className="flex items-center gap-3">
        <AltimeterGauge label="BASE" score={report.originalScore} tone="original" />
        <ArrowRight className="h-5 w-5 shrink-0 text-[#8a9285]" />
        <AltimeterGauge label="BOOST" score={report.boostedScore} tone="boosted" />
      </div>

      {delta > 0 && (
        <div className="mt-3 flex justify-center">
          <span className="rounded-full border border-[#c8ff3d]/35 bg-[#c8ff3d]/10 px-3 py-1 font-mono text-[11px] font-bold text-[#c8ff3d]">
            +{delta} PTS PROJECTED LIFT
          </span>
        </div>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#f4f4ee]/[0.08] bg-[#070806]/65 p-3.5">
          <h3 className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#c8ff3d]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            MATCHED ({report.matchedKeywords?.length || 0})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(report.matchedKeywords || []).length > 0 ? (
              report.matchedKeywords.map((kw) => (
                <span key={kw} className="rounded bg-[#c8ff3d]/12 px-2 py-0.5 font-mono text-[11px] text-[#dcfca1]">
                  {kw}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#6f776a]">No matches yet.</span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#f4f4ee]/[0.08] bg-[#070806]/65 p-3.5">
          <h3 className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#ff9f1c]">
            <TriangleAlert className="h-3.5 w-3.5" />
            MISSING ({report.missingKeywords?.length || 0})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(report.missingKeywords || []).length > 0 ? (
              report.missingKeywords.map((kw) => (
                <span key={kw} className="rounded bg-[#ff9f1c]/15 px-2 py-0.5 font-mono text-[11px] text-[#ffcb7d]">
                  {kw}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#6f776a]">Strong coverage!</span>
            )}
          </div>
        </div>
      </div>

      {report.diffs?.length > 0 && (
        <div className="mt-5 space-y-2.5">
          <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a9285]">
            REWRITE DIFFS // BEFORE VS AFTER
          </h3>
          {report.diffs.map((diff, idx) => (
            <div key={`${diff.section}-${idx}`} className="rounded-xl border border-[#f4f4ee]/[0.08] bg-[#070806]/65 p-3 text-xs">
              <div className="mb-2 font-mono text-[11px] font-bold uppercase text-[#c8ff3d]">
                {diff.section}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-[#ff4d4d]/25 bg-[#ff4d4d]/[0.06] p-2.5 text-[#d7d7cf]">
                  <span className="mb-1 block font-mono text-[9px] font-bold uppercase text-[#ff7676]">
                    BEFORE
                  </span>
                  {diff.before}
                </div>
                <div className="rounded-lg border border-[#c8ff3d]/25 bg-[#c8ff3d]/[0.06] p-2.5 text-[#f4f4ee]">
                  <span className="mb-1 block font-mono text-[9px] font-bold uppercase text-[#c8ff3d]">
                    AFTER
                  </span>
                  {diff.after}
                </div>
              </div>
              {diff.reason && <p className="mt-2 text-[#8a9285]">WHY: {diff.reason}</p>}
            </div>
          ))}
        </div>
      )}
    </TiltCard>
  );
}