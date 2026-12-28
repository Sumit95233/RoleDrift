import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Eye,
  FileText,
  Loader2,
  ScanLine,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import TiltCard from "./TiltCard.jsx";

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
    ? new Date(currentResume.uploadedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })
    : "";

  return (
    <TiltCard corners maxTilt={2.2} className="flex h-full flex-col p-5 sm:p-6">
      <div id="resume-upload-panel" className="scroll-mt-28 mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5e3a]">
            MOD_01 // RESUME INGEST
          </p>
          <h2 className="mt-0.5 font-display text-lg font-bold tracking-tight text-white">
            Upload &amp; Tailor Resume
          </h2>
        </div>

        {currentResume?.hasResume && (
          <span
            title={currentResume.originalName}
            className="inline-flex max-w-[230px] items-center gap-1.5 rounded-full border border-[#10f5a0]/35 bg-[#10f5a0]/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#10f5a0]"
          >
            <FileText className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{currentResume.originalName || "LOADED"}</span>
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col space-y-4">
        <motion.div
          animate={{ scale: dragging ? 1.015 : 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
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
          className={`group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
            dragging
              ? "border-[#ff2a4a] bg-[#ff1e3c]/15 shadow-[0_0_40px_rgba(255,30,60,0.3)]"
              : selectedFile
                ? "border-[#10f5a0]/60 bg-[#10f5a0]/[0.06]"
                : "border-[#ff2a4a]/28 bg-[#090305]/70 hover:border-[#ff5e3a]/70 hover:bg-[#ff1e3c]/[0.06]"
          }`}
        >
          {(dragging || busy) && (
            <div aria-hidden="true" className="laser-scan-bar pointer-events-none absolute inset-0 z-10">
              <div className="relative h-[3px] w-full -translate-y-1/2 bg-gradient-to-r from-transparent via-[#ff1e3c] to-transparent shadow-[0_0_22px_#ff1e3c,0_0_10px_#ff9a52]">
                <div className="mx-auto h-[1px] w-2/3 bg-gradient-to-r from-transparent via-[#fff0e6] to-transparent" />
                <div className="absolute inset-x-0 top-1/2 h-9 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(255,34,68,0.34)_0%,transparent_70%)]" />
              </div>
            </div>
          )}

          <div
            className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl border transition duration-200 group-hover:scale-110 ${
              selectedFile
                ? "border-[#10f5a0]/45 bg-[#10f5a0]/12 text-[#10f5a0]"
                : "border-[#ff2a4a]/40 bg-[#ff1e3c]/15 text-[#ff5e3a] shadow-[0_0_24px_-6px_rgba(255,30,60,0.7)]"
            }`}
          >
            {busy ? <ScanLine className="h-6 w-6 animate-pulse" /> : <UploadCloud className="h-6 w-6" />}
          </div>

          {selectedFile ? (
            <div className="flex items-center gap-2">
              <span className="max-w-[240px] truncate text-sm font-semibold text-white">
                {selectedFile.name}
              </span>
              <span className="font-mono text-[11px] text-[#10f5a0]">
                ({Math.max(1, Math.round(selectedFile.size / 1024))} KB)
              </span>
              <button
                type="button"
                onClick={clearSelectedFile}
                aria-label="Clear selected file"
                className="rounded-full p-0.5 text-[#c4a2a8] transition hover:bg-[#ff2a4a]/25 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <p className="text-sm font-medium text-[#fff5f5]">
              Drop PDF, DOCX, or TXT &mdash; or{" "}
              <span className="text-[#ff6a45] underline decoration-[#ff2a4a]/60 underline-offset-2">
                browse files
              </span>
            </p>
          )}
          <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#9a7c82]">
            pdfjs-dist / mammoth &middot; Max 5 MB
            {uploadedLabel && currentResume?.hasResume ? ` · Last ${uploadedLabel}` : ""}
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
          <p className="flex items-center gap-1.5 rounded-lg border border-[#ff2a4a]/45 bg-[#ff1e3c]/15 px-3 py-2 text-xs text-[#ffb0bc]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {fileError}
          </p>
        )}

        <div className="space-y-1.5">
          <label htmlFor="target-role-input" className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#c4a2a8]">
            Target role
          </label>
          <input
            ref={roleInputRef}
            id="target-role-input"
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Data Analyst, Full Stack Engineer, AI Engineer"
            className="paper-input"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="jd-textarea" className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#c4a2a8]">
              Job Description <span className="font-normal text-[#9a7c82]">(optional)</span>
            </label>
            <div className="flex items-center gap-2">
              {jdWordCount > 0 && (
                <span className="font-mono text-[10px] text-[#ff8570]">{jdWordCount} words</span>
              )}
              {jobDescription && (
                <button
                  type="button"
                  onClick={() => setJobDescription("")}
                  className="font-mono text-[10px] font-medium text-[#9a7c82] transition hover:text-white"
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
            placeholder="Paste a real JD here, or click 'Tailor' on any role in Job Radar below…"
            className="paper-input resize-y text-[13px]"
          />
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
          <button
            type="submit"
            disabled={!selectedFile || uploading}
            className="plasma-btn-secondary inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
            {uploading ? "Scanning…" : "Upload & Scan"}
          </button>

          <button
            type="button"
            onClick={() => onBoost({ targetRole, jobDescription })}
            disabled={!currentResume?.hasResume || boosting}
            className="plasma-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            {boosting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {boosting ? "Forging PDF…" : "Boost & Export PDF"}
          </button>

          {hasPreview && (
            <button
              type="button"
              onClick={onPreview}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#10f5a0]/40 bg-[#10f5a0]/10 px-3.5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#10f5a0] transition hover:bg-[#10f5a0]/20 sm:w-auto"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
          )}
        </div>

        {currentResume?.hasResume && currentResume?.textPreview && (
          <div className="border-t border-[#ff2a4a]/20 pt-3">
            <button
              type="button"
              onClick={() => setShowParsedText((v) => !v)}
              className="flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#c4a2a8] transition hover:text-white"
            >
              <span>
                Verify extracted text
                {currentResume.charCount ? (
                  <span className="ml-1.5 text-[#9a7c82]">({currentResume.charCount.toLocaleString()} chars)</span>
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
                  className="mt-2 max-h-44 overflow-auto whitespace-pre-wrap rounded-xl border border-[#ff2a4a]/20 bg-[#070204]/90 p-3 font-mono text-[11px] leading-relaxed text-[#d4b8bc]"
                >
                  {currentResume.textPreview}
                  {currentResume.charCount > currentResume.textPreview.length ? "\n…(truncated preview)" : ""}
                </motion.pre>
              )}
            </AnimatePresence>
          </div>
        )}
      </form>
    </TiltCard>
  );
}