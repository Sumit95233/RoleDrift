import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Sparkles, X } from "lucide-react";
import { safeExternalUrl } from "../services/api.js";

const matchTone = (score) => {
  if (score >= 78) return "bg-[#eef7f1] text-[#166534] ring-[#cce4d4]";
  if (score >= 58) return "bg-[#fef6ec] text-[#b45309] ring-[#f2dfc6]";
  return "bg-[#f3f2ee] text-[#5c5b56] ring-[#e6e4de]";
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
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [job, onClose]);

  const applyHref = job ? safeExternalUrl(job.applyUrl) : "";

  return (
    <AnimatePresence>
      {job && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/45 p-3 backdrop-blur-sm sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={job.title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#e6e4de] bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#e6e4de] bg-[#fafaf8] p-5">
              <div>
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ring-1 ${matchTone(job.matchScore)}`}
                  >
                    {job.matchScore}% match
                  </span>
                  <span className="rounded border border-[#e6e4de] bg-white px-2 py-0.5 font-mono text-[10px] uppercase text-[#5c5b56]">
                    {job.source}
                  </span>
                  <span className="text-[11px] text-[#84827c]">{job.postedAgo || "Recently"}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#141413]">{job.title}</h3>
                <p className="mt-0.5 text-xs text-[#5c5b56]">
                  <span className="font-semibold text-[#141413]">{job.company}</span> &middot;{" "}
                  {job.location}
                  {job.salary ? ` · ${job.salary}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close job details"
                className="rounded-lg p-1.5 text-[#5c5b56] hover:bg-[#e6e4de] hover:text-[#141413]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto p-5 text-sm">
              {(job.matchedSkills?.length > 0 || job.missingSkills?.length > 0) && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#f7faf8] p-3 ring-1 ring-[#dceee2]">
                    <p className="mb-1.5 text-[11px] font-semibold text-[#166534]">
                      Your matching skills
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {job.matchedSkills?.length ? (
                        job.matchedSkills.map((s) => (
                          <span
                            key={s}
                            className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-[#14532d] ring-1 ring-[#d1e7d9]"
                          >
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#84827c]">
                          Upload a resume to detect overlaps.
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#fdf8f2] p-3 ring-1 ring-[#f2dfc6]">
                    <p className="mb-1.5 text-[11px] font-semibold text-[#b45309]">
                      Skills mentioned in role
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {job.missingSkills?.length ? (
                        job.missingSkills.map((s) => (
                          <span
                            key={s}
                            className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-[#92400e] ring-1 ring-[#eed8bc]"
                          >
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#84827c]">
                          No missing tech tokens detected.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h4 className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#84827c]">
                  Role description
                </h4>
                <div className="whitespace-pre-line rounded-xl border border-[#e6e4de] bg-[#fafaf8] p-4 text-xs leading-relaxed text-[#2a2926]">
                  {job.description || "Open the direct listing to read the full description."}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#e6e4de] bg-[#fafaf8] px-5 py-3.5">
              <button
                type="button"
                onClick={() => {
                  onTailor(job);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#eef7f1] px-3.5 py-2 text-xs font-semibold text-[#166534] ring-1 ring-[#cce4d4] hover:bg-[#dff0e5]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Tailor resume to this JD
              </button>
              {applyHref && (
                <a
                  href={applyHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2a2a28]"
                >
                  Open listing
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}