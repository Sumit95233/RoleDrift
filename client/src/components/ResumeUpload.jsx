import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Eye,
  FileText,
  Loader2,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";

const ALLOWED_EXTS = [".pdf", ".docx", ".txt"];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export default function ResumeUpload({
  currentResume,
  defaultTargetRole = "",
  prefill,
  onUpload,
  onBoost,
  onPreview,
  hasPreview = false,
  uploading,
  boosting,
}) {
  const fileInputRef = useRef(null);
  const roleInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [targetRole, setTargetRole] = useState(defaultTargetRole || "");
  const [jobDescription, setJobDescription] = useState("");
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState("");
  const [showParsedText, setShowParsedText] = useState(false);

  useEffect(() => {
    if (defaultTargetRole && !targetRole) {
      setTargetRole(defaultTargetRole);
    }
  }, [defaultTargetRole]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!prefill?.stamp) return;
    if (prefill.targetRole) setTargetRole(prefill.targetRole);
    if (prefill.jobDescription) setJobDescription(prefill.jobDescription);
    roleInputRef.current?.focus({ preventScroll: true });
  }, [prefill]);

  const validateAndSelect = (file) => {
    setFileError("");
    if (!file) return;
    const lower = file.name.toLowerCase();
    const validExt = ALLOWED_EXTS.some((ext) => lower.endsWith(ext));
    if (!validExt) {
      setFileError("Unsupported file type. Upload a PDF, DOCX, or TXT resume.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setFileError("File exceeds the 5 MB limit. Compress your PDF or upload DOCX.");
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    validateAndSelect(e.dataTransfer.files?.[0]);
  };

  const clearSelectedFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    setFileError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    await onUpload({ file: selectedFile, targetRole, jobDescription });
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const jdWordCount = jobDescription.trim() ? jobDescription.trim().split(/\s+/).length : 0;
  const busy = uploading || boosting;
  const uploadedLabel = currentResume?.uploadedAt
    ? new Date(currentResume.uploadedAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <section id="resume-upload-panel" className="paper-card flex flex-col rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#166534]">
            Step 01 &middot; Resume Input
          </p>
          <h2 className="mt-0.5 font-display text-lg font-bold tracking-tight text-[#141413]">
            Upload &amp; Tailor Resume
          </h2>
        </div>

        {currentResume?.hasResume && (
          <span
            title={currentResume.originalName}
            className="inline-flex max-w-[230px] items-center gap-1.5 rounded-full bg-[#eef7f1] px-2.5 py-1 text-[11px] font-medium text-[#166534] ring-1 ring-[#cce4d4]"
          >
            <FileText className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{currentResume.originalName || "Resume loaded"}</span>
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col space-y-4">
        {/* Dropzone */}
        <motion.div
          animate={{ scale: dragging ? 1.01 : 1 }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          aria-label="Upload resume file"
          className={`group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed px-4 py-7 text-center transition ${
            dragging
              ? "border-[#166534] bg-[#eef7f1]"
              : selectedFile
                ? "border-[#166534]/50 bg-[#f7faf8]"
                : "border-[#d4d1c9] bg-[#fafaf8] hover:border-[#141413]/40 hover:bg-[#f3f2ee]/60"
          }`}
        >
          {busy && <div className="shimmer-bar absolute inset-x-0 top-0 h-1" aria-hidden="true" />}

          <div
            className={`mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl transition ${
              selectedFile || dragging
                ? "bg-[#eef7f1] text-[#166534]"
                : "bg-white text-[#141413] ring-1 ring-[#e6e4de] group-hover:ring-[#cfccc3]"
            }`}
          >
            {busy ? (
              <Loader2 className="h-5 w-5 animate-spin text-[#166534]" />
            ) : (
              <UploadCloud className="h-5 w-5" />
            )}
          </div>

          {selectedFile ? (
            <div className="flex items-center gap-2">
              <span className="max-w-[260px] truncate text-sm font-medium text-[#141413]">
                {selectedFile.name}
              </span>
              <span className="font-mono text-[11px] text-[#5c5b56]">
                ({Math.max(1, Math.round(selectedFile.size / 1024))} KB)
              </span>
              <button
                type="button"
                onClick={clearSelectedFile}
                aria-label="Clear selected file"
                className="rounded-full p-0.5 text-[#84827c] transition hover:bg-[#e6e4de] hover:text-[#141413]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <p className="text-sm font-medium text-[#141413]">
              Drop PDF, DOCX, or TXT resume &mdash; or{" "}
              <span className="text-[#166534] underline decoration-[#166534]/40 underline-offset-2">
                browse files
              </span>
            </p>
          )}
          <p className="mt-1 text-xs text-[#84827c]">
            Parsed cleanly via pdfjs-dist / mammoth &middot; Max 5 MB
            {uploadedLabel && currentResume?.hasResume ? ` · Last upload ${uploadedLabel}` : ""}
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={(e) => validateAndSelect(e.target.files?.[0])}
            className="hidden"
          />
        </motion.div>

        {fileError && (
          <p className="flex items-center gap-1.5 rounded-lg bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c] ring-1 ring-[#fecaca]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {fileError}
          </p>
        )}

        {/* Target role */}
        <div className="space-y-1.5">
          <label htmlFor="target-role-input" className="block text-xs font-medium text-[#5c5b56]">
            Target role
          </label>
          <input
            ref={roleInputRef}
            id="target-role-input"
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Data Analyst, Full Stack Engineer, Applied AI Engineer"
            className="paper-input"
          />
        </div>

        {/* Job description textarea */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="jd-textarea" className="text-xs font-medium text-[#5c5b56]">
              Job description <span className="font-normal text-[#84827c]">(optional, improves keyword match)</span>
            </label>
            <div className="flex items-center gap-2">
              {jdWordCount > 0 && (
                <span className="font-mono text-[10px] text-[#84827c]">{jdWordCount} words</span>
              )}
              {jobDescription && (
                <button
                  type="button"
                  onClick={() => setJobDescription("")}
                  className="text-[11px] font-medium text-[#84827c] transition hover:text-[#141413]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <textarea
            id="jd-textarea"
            rows={4}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste a real job description here, or click 'Tailor' on any role in Job Radar below…"
            className="paper-input resize-y text-[13px]"
          />
        </div>

        {/* Actions */}
        <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="submit"
            disabled={!selectedFile || uploading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#d4d1c9] bg-white px-4 py-2.5 text-xs font-semibold text-[#141413] transition hover:bg-[#f3f2ee] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
            {uploading ? "Analyzing…" : "Upload & Analyze"}
          </button>

          <button
            type="button"
            onClick={() => onBoost({ targetRole, jobDescription })}
            disabled={!currentResume?.hasResume || boosting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#141413] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2a2a28] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {boosting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {boosting ? "Tailoring PDF…" : "Boost & Export PDF"}
          </button>

          {hasPreview && (
            <button
              type="button"
              onClick={onPreview}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#eef7f1] px-3.5 py-2.5 text-xs font-semibold text-[#166534] ring-1 ring-[#cce4d4] transition hover:bg-[#dff0e5]"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
          )}
        </div>

        {/* Collapsible parsed text inspector */}
        {currentResume?.hasResume && currentResume?.textPreview && (
          <div className="border-t border-[#e6e4de] pt-3">
            <button
              type="button"
              onClick={() => setShowParsedText((v) => !v)}
              className="flex w-full items-center justify-between text-xs font-medium text-[#5c5b56] transition hover:text-[#141413]"
            >
              <span>
                Verify extracted text
                {currentResume.charCount ? (
                  <span className="ml-1.5 font-mono text-[10px] text-[#84827c]">
                    ({currentResume.charCount.toLocaleString()} chars)
                  </span>
                ) : null}
              </span>
              {showParsedText ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            <AnimatePresence initial={false}>
              {showParsedText && (
                <motion.pre
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2 max-h-44 overflow-auto whitespace-pre-wrap rounded-xl border border-[#e6e4de] bg-[#fafaf8] p-3 font-mono text-[11px] leading-relaxed text-[#5c5b56]"
                >
                  {currentResume.textPreview}
                  {currentResume.charCount > currentResume.textPreview.length ? "\n…(truncated preview)" : ""}
                </motion.pre>
              )}
            </AnimatePresence>
          </div>
        )}
      </form>
    </section>
  );
}