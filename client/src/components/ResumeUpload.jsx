import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Loader2, Sparkles, UploadCloud } from "lucide-react";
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
    "w-full rounded-xl border border-white/10 bg-slate-950/65 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-indigo-400 focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

  return (
    <TiltCard maxTilt={3} glowColor="rgba(99, 102, 241, 0.2)" className="p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-white">Resume Upload</h2>
          <p className="text-xs text-slate-400">
            Drop a PDF/DOCX resume and optionally specify your target role.
          </p>
        </div>
        {currentResume?.hasResume && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
            <FileText className="h-3.5 w-3.5" />
            {currentResume.originalName || "Resume loaded"}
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
          className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-9 text-center transition ${
            dragging
              ? "border-cyan-400 bg-cyan-500/10 shadow-[0_0_32px_rgba(34,211,238,0.2)]"
              : "border-white/15 bg-slate-950/40 hover:border-indigo-400/60 hover:bg-indigo-500/5"
          }`}
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 text-cyan-300 ring-1 ring-white/10 transition group-hover:scale-110">
            <UploadCloud className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-slate-100">
            {selectedFile ? selectedFile.name : "Drag & drop your resume here, or click to browse"}
          </p>
          <p className="mt-1 text-xs text-slate-500">PDF, DOCX, or TXT • Max 5 MB</p>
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
            placeholder="Target Role (e.g. Full Stack Engineer)"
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
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:scale-[1.02] hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:scale-100"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
            {uploading ? "Analyzing..." : "Upload & Check ATS"}
          </button>

          <button
            type="button"
            onClick={() => onBoost({ targetRole, jobDescription })}
            disabled={!currentResume?.hasResume || boosting}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:scale-[1.02] hover:from-emerald-500 hover:to-cyan-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:scale-100"
          >
            {boosting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {boosting ? "Boosting..." : "Boost Resume & Export PDF"}
          </button>
        </div>
      </form>
    </TiltCard>
  );
}