import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Download, ExternalLink, FileText, X } from "lucide-react";
import { getBoostedDownloadUrl, getResumePreviewUrl } from "../services/api.js";

export default function ResumePreviewModal({ open, onClose, pdfFilename = "", version = 0 }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.__roledriftLenis?.stop?.();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      window.__roledriftLenis?.start?.();
    };
  }, [open, onClose]);

  const previewUrl = getResumePreviewUrl(version);
  const downloadUrl = getBoostedDownloadUrl(pdfFilename);
  const inlinePdfUrl = getBoostedDownloadUrl(pdfFilename, { inline: true });

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          data-lenis-prevent
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/82 p-2 backdrop-blur-sm sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Tailored resume preview"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            className="plasma-panel plasma-corners flex h-[min(92dvh,920px)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl shadow-[0_32px_90px_rgba(0,0,0,0.92)]"
          >
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#ff2a4a]/25 bg-[#0c0306] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#ff2a4a]/40 bg-[#ff1e3c]/15 text-[#ff5e3a]">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-white">
                    Single-Column A4 ATS Resume Preview
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#9a7c82]">
                    Clean print-ready sheet &middot; Zero multi-column traps
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={inlinePdfUrl || previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="plasma-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[10px] font-bold uppercase"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Tab
                </a>
                {downloadUrl && (
                  <a
                    href={downloadUrl}
                    className="plasma-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[10px] font-bold uppercase"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PDF
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close preview"
                  className="rounded-lg border border-[#ff2a4a]/30 bg-[#1a070d] p-1.5 text-[#f0d8dc] transition hover:border-[#ff5e3a] hover:bg-[#ff2a4a]/25 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <iframe
              title="Tailored Resume HTML Preview"
              src={previewUrl}
              sandbox="allow-same-origin"
              className="h-full w-full flex-1 border-0 bg-[#f3f2ee]"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
