import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Loader2, ScanLine, Sparkles, UploadCloud } from "lucide-react";
import TiltCard from "./TiltCard.jsx";

export default function ResumeUpload({
  currentResume,
  onUpload,
  onBoost,
  uploading,
  boosting,
}) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [targetRole, setTargetRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [dragging, setDragging] = useState(false);

  const handleFile = (file) => {
    if (!file) return;
    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    await onUpload({ file: selectedFile, targetRole, jobDescription });
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const inputClass =
    "w-full rounded-xl border border-[#f4f4ee]/10 bg-[#070806]/80 px-3.5 py-2.5 text-sm text-[#f4f4ee] placeholder:text-[#6f776a] transition focus:border-[#c8ff3d] focus:bg-[#070806] focus:outline-none focus:ring-2 focus:ring-[#c8ff3d]/15";

  return (
    <TiltCard corners maxTilt={2.5} glowColor="rgba(200, 255, 61, 0.14)" className="p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ff9f1c]">
            MOD_01 // CARGO SCAN
          </span>
          <h2 className="font-display text-lg font-bold text-[#f4f4ee]">Resume Upload</h2>
        </div>
        {currentResume?.hasResume && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c8ff3d]/35 bg-[#c8ff3d]/10 px-3 py-1 font-mono text-[11px] font-medium text-[#c8ff3d]">
            <FileText className="h-3.5 w-3.5" />
            {currentResume.originalName || "LOADED"}
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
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
          className={`group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed px-4 py-9 text-center transition ${
            dragging
              ? "border-[#c8ff3d] bg-[#c8ff3d]/10 shadow-[0_0_32px_rgba(200,255,61,0.18)]"
              : "border-[#f4f4ee]/15 bg-[#070806]/65 hover:border-[#c8ff3d]/60 hover:bg-[#c8ff3d]/[0.04]"
          }`}
        >
          {(dragging || uploading || boosting) && (
            <div
              aria-hidden="true"
              className="laser-scan-bar pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#c8ff3d] to-transparent shadow-[0_0_20px_#c8ff3d]"
            />
          )}

          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#c8ff3d]/35 bg-[#c8ff3d]/10 text-[#c8ff3d] transition group-hover:scale-110">
            {uploading || boosting ? (
              <ScanLine className="h-6 w-6 animate-pulse" />
            ) : (
              <UploadCloud className="h-6 w-6" />
            )}
          </div>
          <p className="text-sm font-medium text-[#f4f4ee]">
            {selectedFile ? selectedFile.name : "Drop PDF, DOCX, or TXT resume — or click to browse"}
          </p>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[#8a9285]">
            pdfjs-dist parser • Max 5 MB
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />
        </motion.div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Target Role (e.g. Data Analyst)"
            className={inputClass}
          />
          <input
            type="text"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste job description (optional)"
            className={inputClass}
          />
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="submit"
            disabled={!selectedFile || uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#f4f4ee] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#070806] transition hover:scale-[1.02] hover:bg-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
            {uploading ? "Scanning..." : "Upload & Scan"}
          </button>

          <button
            type="button"
            onClick={() => onBoost({ targetRole, jobDescription })}
            disabled={!currentResume?.hasResume || boosting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#c8ff3d] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#070806] shadow-[0_8px_28px_-8px_rgba(200,255,61,0.5)] transition hover:scale-[1.02] hover:bg-[#d8ff70] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
          >
            {boosting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {boosting ? "Boosting..." : "Boost & Export PDF"}
          </button>
        </div>
      </form>
    </TiltCard>
  );
}