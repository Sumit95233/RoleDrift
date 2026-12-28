import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Cpu,
  Database,
  Download,
  FileCheck2,
  Globe,
  X,
} from "lucide-react";
import ResumeUpload from "../components/ResumeUpload.jsx";
import AtsScoreCard from "../components/AtsScoreCard.jsx";
import ResumePreviewModal from "../components/ResumePreviewModal.jsx";
import JobFeed from "../components/JobFeed.jsx";
import AppliedTracker from "../components/AppliedTracker.jsx";
import {
  applyToJob,
  boostResume,
  deleteApplication,
  fetchJobs,
  getApplyLogs,
  getBoostedDownloadUrl,
  getProfile,
  saveJobToTracker,
  updateApplicationStatus,
  uploadResume,
} from "../services/api.js";

export default function Dashboard({ health, onRefreshHealth }) {
  const [user, setUser] = useState(null);
  const [atsReport, setAtsReport] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [jobMessage, setJobMessage] = useState("");
  const [isSampleJobs, setIsSampleJobs] = useState(false);
  const [relaxedFilters, setRelaxedFilters] = useState([]);
  const [countsBySource, setCountsBySource] = useState({});
  const [syncedAt, setSyncedAt] = useState("");
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);

  const [loadingJobs, setLoadingJobs] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [boosting, setBoosting] = useState(false);
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [savingJobId, setSavingJobId] = useState(null);
  const [banner, setBanner] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewVersion, setPreviewVersion] = useState(0);
  const [tailorPrefill, setTailorPrefill] = useState(null);

  const loadTracker = useCallback(async () => {
    const data = await getApplyLogs();
    setApplications(data.applications || []);
    setStats(data.stats || null);
  }, []);

  const loadJobs = useCallback(async (params = {}) => {
    setLoadingJobs(true);
    try {
      const data = await fetchJobs(params);
      setJobs(data.jobs || []);
      setJobMessage(data.message || "");
      setIsSampleJobs(Boolean(data.isSample));
      setRelaxedFilters(Array.isArray(data.relaxedFilters) ? data.relaxedFilters : []);
      setCountsBySource(data.countsBySource || {});
      setSyncedAt(data.syncedAt || new Date().toISOString());
    } catch (err) {
      setJobMessage(
        err.response?.data?.error ||
          "Start the backend server (cd server && npm run dev) to fetch live free jobs."
      );
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        const [{ user: loadedUser }] = await Promise.all([getProfile(), loadTracker()]);
        setUser(loadedUser);
        setAtsReport(loadedUser?.latestAtsReport || null);
        if (onRefreshHealth) onRefreshHealth();
      } catch (err) {
        setBanner({
          type: "warning",
          text:
            err.response?.data?.error ||
            "Backend API offline — run `npm run dev` inside `server/` with MongoDB running.",
        });
      }
      await loadJobs({ sort: "newest" });
    };
    init();
  }, [loadJobs, loadTracker, onRefreshHealth]);

  const trackedMap = useMemo(() => {
    const map = {};
    for (const app of applications) {
      if (app.externalJobId) map[app.externalJobId] = app.status;
    }
    return map;
  }, [applications]);

  const handleUpload = async ({ file, targetRole, jobDescription }) => {
    setUploading(true);
    setBanner(null);
    try {
      const data = await uploadResume({ file, targetRole, jobDescription });
      setUser(data.user);
      setAtsReport(data.atsReport);
      setPreviewVersion(Date.now());
      setBanner({ type: "success", text: data.message });
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleBoost = async ({ targetRole, jobDescription }) => {
    setBoosting(true);
    setBanner(null);
    try {
      const data = await boostResume({ targetRole, jobDescription });
      if (data.user) setUser(data.user);
      setAtsReport(data.atsReport);
      setPreviewVersion(Date.now());
      setBanner({
        type: data.pdfWarning ? "warning" : "success",
        text: data.pdfWarning ? `${data.message} (${data.pdfWarning})` : data.message,
        pdfUrl: data.atsReport?.boostedPdfFilename
          ? getBoostedDownloadUrl(data.atsReport.boostedPdfFilename)
          : "",
      });
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message });
    } finally {
      setBoosting(false);
    }
  };

  const handleApply = async (job) => {
    setApplyingJobId(job.externalJobId);
    setBanner(null);
    try {
      const data = await applyToJob(job, true);
      await loadTracker();
      setBanner({
        type: "success",
        text: data.message,
        pdfUrl: data.application?.boostedPdfFilename
          ? getBoostedDownloadUrl(data.application.boostedPdfFilename)
          : "",
      });
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message });
    } finally {
      setApplyingJobId(null);
    }
  };

  const handleSaveJob = async (job) => {
    setSavingJobId(job.externalJobId);
    setBanner(null);
    try {
      const data = await saveJobToTracker(job);
      await loadTracker();
      setBanner({
        type: data.alreadyTracked ? "warning" : "success",
        text: data.message,
      });
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message });
    } finally {
      setSavingJobId(null);
    }
  };

  const handleTailorFromJob = (job) => {
    setTailorPrefill({
      targetRole: job.title,
      jobDescription: job.description || "",
      stamp: Date.now(),
    });
    setBanner({
      type: "success",
      text: `Loaded "${job.title}" at ${job.company} into Step 01. Click Boost & Export PDF to tailor your resume.`,
    });
    const el = document.getElementById("resume-upload-panel");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await updateApplicationStatus(id, { status });
      await loadTracker();
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message });
    }
  };

  const handleSaveNotes = async (id, notes) => {
    try {
      await updateApplicationStatus(id, { notes });
      await loadTracker();
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message });
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteApplication(id);
      await loadTracker();
      setBanner({ type: "success", text: "Application removed from tracker." });
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message });
    }
  };

  const hasResume = Boolean(user?.originalResume?.hasResume);
  const hasBoosted = Boolean(atsReport?.rewrittenResume);
  const hasTracked = applications.length > 0;

  const steps = [
    { num: "01", label: "Upload resume", done: hasResume },
    { num: "02", label: "Tailor & export PDF", done: hasBoosted },
    { num: "03", label: "Match & track jobs", done: hasTracked },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Header & system status badges */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#166534]">
            Workspace
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
            Resume Booster &amp; Live Job Radar
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
              health?.dbState === "connected"
                ? "border-[#cce4d4] bg-[#eef7f1] text-[#166534]"
                : "border-[#e6e4de] bg-white text-[#5c5b56]"
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            DB: {health?.dbState || "checking"}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
              health?.aiMode === "gemini"
                ? "border-[#cce4d4] bg-[#eef7f1] text-[#166534]"
                : "border-[#e6e4de] bg-white text-[#5c5b56]"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            {health?.aiMode === "gemini" ? "Gemini AI" : "Heuristic ATS"}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
              health?.pdfReady
                ? "border-[#cce4d4] bg-[#eef7f1] text-[#166534]"
                : "border-[#f2dfc6] bg-[#fef6ec] text-[#b45309]"
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            {health?.pdfReady ? `PDF: ${health.browserLabel}` : "PDF browser missing"}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e4de] bg-white px-2.5 py-1 text-[#5c5b56]">
            <Globe className="h-3.5 w-3.5 text-[#166534]" />
            7 free feeds
          </span>
        </div>
      </div>

      {/* Interactive progress rail */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {steps.map((s) => (
          <div
            key={s.num}
            className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs transition ${
              s.done
                ? "border-[#cce4d4] bg-[#eef7f1] text-[#14532d]"
                : "border-[#e6e4de] bg-white text-[#5c5b56]"
            }`}
          >
            {s.done ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#166534]" />
            ) : (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#d4d1c9] font-mono text-[10px] font-semibold text-[#84827c]">
                {s.num}
              </span>
            )}
            <span className={s.done ? "font-semibold" : "font-medium"}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Status banner */}
      <AnimatePresence>
        {banner && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs sm:text-[13px] ${
              banner.type === "error"
                ? "border-[#fecaca] bg-[#fef2f2] text-[#991b1b]"
                : banner.type === "warning"
                  ? "border-[#f2dfc6] bg-[#fdf8f2] text-[#92400e]"
                  : "border-[#cce4d4] bg-[#eef7f1] text-[#14532d]"
            }`}
          >
            <span className="font-medium">{banner.text}</span>
            <div className="flex items-center gap-2">
              {banner.pdfUrl && (
                <a
                  href={banner.pdfUrl}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#166534] px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-[#14532d]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </a>
              )}
              <button
                type="button"
                onClick={() => setBanner(null)}
                aria-label="Dismiss notification"
                className="rounded p-1 opacity-70 transition hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main 2-column Resume & ATS Studio */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ResumeUpload
          currentResume={user?.originalResume}
          defaultTargetRole={user?.targetRole || ""}
          prefill={tailorPrefill}
          onUpload={handleUpload}
          onBoost={handleBoost}
          onPreview={() => setPreviewOpen(true)}
          hasPreview={hasBoosted}
          uploading={uploading}
          boosting={boosting}
        />
        <AtsScoreCard report={atsReport} onPreview={() => setPreviewOpen(true)} />
      </div>

      {/* Live Job Radar */}
      <JobFeed
        jobs={jobs}
        loading={loadingJobs}
        message={jobMessage}
        isSample={isSampleJobs}
        relaxedFilters={relaxedFilters}
        countsBySource={countsBySource}
        syncedAt={syncedAt}
        applyingJobId={applyingJobId}
        savingJobId={savingJobId}
        trackedMap={trackedMap}
        defaultQuery={user?.targetRole || ""}
        defaultRemoteOnly={Boolean(user?.preferences?.remoteOnly)}
        onSearch={loadJobs}
        onApply={handleApply}
        onSave={handleSaveJob}
        onTailor={handleTailorFromJob}
      />

      {/* Application Tracker */}
      <AppliedTracker
        applications={applications}
        stats={stats}
        onUpdateStatus={handleUpdateStatus}
        onSaveNotes={handleSaveNotes}
        onDelete={handleDelete}
      />

      <ResumePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        pdfFilename={atsReport?.boostedPdfFilename || ""}
        version={previewVersion}
      />
    </div>
  );
}