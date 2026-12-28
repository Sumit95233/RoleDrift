import { useEffect } from "react";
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
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const previewUrl = getResumePreviewUrl(version);
  const downloadUrl = getBoostedDownloadUrl(pdfFilename);
  const inlinePdfUrl = getBoostedDownloadUrl(pdfFilename, { inline: true });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/45 p-3 backdrop-blur-sm sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Tailored resume preview"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#e6e4de] bg-white shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e4de] bg-[#fafaf8] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eef7f1] text-[#166534]">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#141413]">
                    Single-Column ATS Resume Preview
                  </h3>
                  <p className="text-[11px] text-[#5c5b56]">
                    Clean A4 layout &mdash; verified zero multi-column traps
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={inlinePdfUrl || previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d1c9] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] transition hover:bg-[#f3f2ee]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open tab
                </a>
                {downloadUrl && (
                  <a
                    href={downloadUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2a2a28]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PDF
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close preview"
                  className="rounded-lg p-1.5 text-[#5c5b56] transition hover:bg-[#e6e4de] hover:text-[#141413]"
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
    </AnimatePresence>
  );
}