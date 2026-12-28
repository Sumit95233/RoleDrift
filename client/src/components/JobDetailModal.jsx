import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Sparkles, X } from "lucide-react";
import { safeExternalUrl } from "../services/api.js";

const matchTone = (score) => {
  if (score >= 76) return "border-[#10f5a0]/45 bg-[#10f5a0]/12 text-[#10f5a0]";
  if (score >= 58) return "border-[#ff9d2e]/45 bg-[#ff9d2e]/12 text-[#ffbd6b]";
  return "border-[#ff2a4a]/30 bg-[#ff1e3c]/10 text-[#ff8570]";
};

export default function JobDetailModal({ job, onClose, onTailor }) {
  useEffect(() => {
    if (!job) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.__roledriftLenis?.stop?.();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      window.__roledriftLenis?.start?.();
    };
  }, [job, onClose]);

  const applyHref = job ? safeExternalUrl(job.applyUrl) : "";

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {job && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-lenis-prevent
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/82 p-2 backdrop-blur-sm sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={job.title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            className="plasma-panel plasma-corners flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-[0_32px_90px_rgba(0,0,0,0.92)]"
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#ff2a4a]/25 bg-[#0c0306] p-5">
              <div>
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                  <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold ${matchTone(job.matchScore)}`}>
                    {job.matchScore}% match
                  </span>
                  <span className="rounded border border-[#ff2a4a]/25 bg-[#1a070d] px-2 py-0.5 font-mono text-[10px] uppercase text-[#c4a2a8]">
                    {job.source}
                  </span>
                  <span className="font-mono text-[10px] text-[#9a7c82]">{job.postedAgo || "Recently"}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-white">{job.title}</h3>
                <p className="mt-0.5 text-xs text-[#c4a2a8]">
                  <span className="font-semibold text-white">{job.company}</span> &middot; {job.location}
                  {job.salary ? ` · ${job.salary}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close job details"
                className="rounded-lg p-1.5 text-[#c4a2a8] hover:bg-[#ff2a4a]/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div data-lenis-prevent className="space-y-4 overflow-y-auto p-5 text-sm">
              {(job.matchedSkills?.length > 0 || job.missingSkills?.length > 0) && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#10f5a0]/25 bg-[#10f5a0]/[0.06] p-3">
                    <p className="mb-1.5 font-mono text-[10px] font-bold uppercase text-[#10f5a0]">
                      Your matching skills
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {job.matchedSkills?.length ? (
                        job.matchedSkills.map((s) => (
                          <span key={s} className="rounded-md border border-[#10f5a0]/30 bg-[#061812]/80 px-2 py-0.5 font-mono text-[10px] text-[#b4ffe3]">
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#9a7c82]">Upload a resume to detect overlaps.</span>
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#ff9d2e]/30 bg-[#ff9d2e]/[0.06] p-3">
                    <p className="mb-1.5 font-mono text-[10px] font-bold uppercase text-[#ff9d2e]">
                      Skills mentioned in role
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {job.missingSkills?.length ? (
                        job.missingSkills.map((s) => (
                          <span key={s} className="rounded-md border border-[#ff9d2e]/35 bg-[#1f0f05]/80 px-2 py-0.5 font-mono text-[10px] text-[#ffd8a8]">
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#9a7c82]">No missing tech tokens detected.</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h4 className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#9a7c82]">
                  Role description
                </h4>
                <div className="whitespace-pre-line rounded-xl border border-[#ff2a4a]/20 bg-[#080204]/85 p-4 text-xs leading-relaxed text-[#e8d5d8]">
                  {job.description || "Open the direct listing to read the full description."}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#ff2a4a]/20 bg-[#0c0306]/95 px-5 py-3.5">
              <button
                type="button"
                onClick={() => {
                  onTailor(job);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#10f5a0]/40 bg-[#10f5a0]/12 px-3.5 py-2 font-mono text-[11px] font-bold uppercase text-[#10f5a0] hover:bg-[#10f5a0]/22"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Tailor resume to JD
              </button>
              {applyHref && (
                <a
                  href={applyHref}
                  target="_blank"
                  rel="noreferrer"
                  className="plasma-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-[11px] font-bold uppercase"
                >
                  Open listing
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}