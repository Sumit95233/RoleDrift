import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Cpu,
  Database,
  Download,
  FileCheck2,
  Globe,
  X,
} from "lucide-react";
import ResumeUpload from "../components/ResumeUpload.jsx";
import AtsScoreCard, { AtsDetailsBento } from "../components/AtsScoreCard.jsx";
import PathToNinety from "../components/PathToNinety.jsx";
import ResumePreviewModal from "../components/ResumePreviewModal.jsx";
import JobFeed from "../components/JobFeed.jsx";
import CareerCopilot from "../components/CareerCopilot.jsx";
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

export default function Dashboard({ health, onRefreshHealth, initialRoleQuery = "", onConsumeRoleQuery, onOpenTracker, onTrackerCountChange }) {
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
  const initialQueryRef = useRef(initialRoleQuery);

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
      const initQuery = (initialQueryRef.current || "").trim(); await loadJobs({ sort: "newest", ...(initQuery ? { query: initQuery } : {}) }); if (initQuery && onConsumeRoleQuery) onConsumeRoleQuery();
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

  const handleApplyUpgrades = async ({ linkedinUrl, portfolioUrl, verifiedSkills, verifiedAchievements }) => {
    setBoosting(true);
    setBanner(null);
    try {
      const data = await boostResume({
        targetRole: user?.targetRole || "",
        linkedinUrl,
        portfolioUrl,
        verifiedSkills,
        verifiedAchievements,
      });
      setUser(data.user);
      setPreviewVersion(Date.now());
      setBanner({
        type: data.pdfWarning ? "warning" : "success",
        text: `Re-boosted with your verified updates — real ATS score: ${data.atsReport?.originalScore}% → ${data.atsReport?.boostedScore}%.`,
        pdfUrl: data.boostedPdfUrl ? getBoostedDownloadUrl(data.atsReport?.boostedPdfFilename) : "",
      });
      onRefreshHealth?.();
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message || "Re-boost failed." });
    } finally {
      setBoosting(false);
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
      setBanner({ type: data.alreadyTracked ? "warning" : "success", text: data.message });
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message });
    } finally {
      setSavingJobId(null);
    }
  };

  const handleTailorFromJob = (job) => {
    setTailorPrefill({
      targetRole: job.title,
      company: job.company || "",
      jobDescription: job.description || "",
      stamp: Date.now(),
    });
    setBanner({
      type: "success",
      text: `Loaded "${job.title}" at ${job.company} into MOD_01. Click Boost & Export PDF to tailor.`,
    });
    const el = document.getElementById("resume-upload-panel");
    if (el) {
      if (window.__roledriftLenis) window.__roledriftLenis.scrollTo(el, { offset: -110, duration: 0.7 });
      else el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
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
    { num: "02", label: "Boost & export PDF", done: hasBoosted },
    { num: "03", label: "Match & track jobs", done: hasTracked },
  ];

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff5e3a]">
            SIGNAL STUDIO // LIVE
          </p>
          <h1 className="mt-0.5 font-hero text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Signal <span className="font-serif-blade text-plasma-gradient text-3xl sm:text-4xl">Studio</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
              health?.dbState === "connected"
                ? "border-[#10f5a0]/40 bg-[#10f5a0]/10 text-[#10f5a0]"
                : "border-[#ff2a4a]/25 bg-[#12060a] text-[#c4a2a8]"
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            DB: {health?.dbState || "SYNC"}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
              health?.aiMode === "gemini"
                ? "border-[#ff5e3a]/50 bg-[#ff1e3c]/18 text-[#ff9b80] shadow-[0_0_16px_-6px_#ff2a4a]"
                : "border-[#ff2a4a]/25 bg-[#12060a] text-[#c4a2a8]"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            {health?.aiMode === "gemini" ? "AI ENGINE" : "HEURISTIC"}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
              health?.pdfReady
                ? "border-[#10f5a0]/40 bg-[#10f5a0]/10 text-[#10f5a0]"
                : "border-[#ff9d2e]/40 bg-[#ff9d2e]/12 text-[#ffbd6b]"
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            {health?.pdfReady ? `PDF: ${health.browserLabel}` : "PDF MISSING"}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff2a4a]/30 bg-[#12060a]/80 px-2.5 py-1 text-[#d4b8bc]">
            <Globe className="h-3.5 w-3.5 text-[#ff5e3a]" />
            7 FEEDS
          </span>
        </div>
      </div>

      {/* 3-Step Reactor Progress Rail */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {steps.map((s) => (
          <div
            key={s.num}
            className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-wider transition ${
              s.done
                ? "border-[#10f5a0]/35 bg-[#10f5a0]/[0.08] text-[#b4ffe3]"
                : "border-[#ff2a4a]/20 bg-[#0d0407]/80 text-[#9a7c82]"
            }`}
          >
            {s.done ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10f5a0]" />
            ) : (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#ff2a4a]/35 text-[10px] font-bold text-[#ff8570]">
                {s.num}
              </span>
            )}
            <span className={s.done ? "font-bold" : "font-medium"}>{s.label}</span>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {banner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs sm:text-sm ${
              banner.type === "error"
                ? "border-[#ff2a4a]/55 bg-[#ff1e3c]/18 text-[#ffb5c0]"
                : banner.type === "warning"
                  ? "border-[#ff9d2e]/45 bg-[#ff9d2e]/14 text-[#ffd8a8]"
                  : "border-[#10f5a0]/45 bg-[#10f5a0]/12 text-[#b8ffe4]"
            }`}
          >
            <span className="font-medium">{banner.text}</span>
            <div className="flex items-center gap-2">
              {banner.pdfUrl && (
                <a
                  href={banner.pdfUrl}
                  className="plasma-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-[10px] font-bold uppercase"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </a>
              )}
              <button type="button" onClick={() => setBanner(null)} aria-label="Dismiss" className="rounded p-1 opacity-70 hover:opacity-100">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid items-stretch gap-5 sm:gap-6 lg:grid-cols-12">
        <div className="min-w-0 scroll-mt-28 lg:col-span-5">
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
        </div>
        <div className="min-w-0 lg:col-span-7"><AtsScoreCard report={atsReport} onPreview={() => setPreviewOpen(true)} /></div>
      </div>

      <PathToNinety report={atsReport} user={user} boosting={boosting} onApplyUpgrades={handleApplyUpgrades} />

      <AtsDetailsBento report={atsReport} />

      <CareerCopilot hasResume={hasResume} defaultRole={user?.targetRole || ""} prefill={tailorPrefill} />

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
        defaultQuery={initialRoleQuery || user?.targetRole || ""}
        defaultRemoteOnly={Boolean(user?.preferences?.remoteOnly)}
        onSearch={loadJobs}
        onApply={handleApply}
        onSave={handleSaveJob}
        onTailor={handleTailorFromJob}
      />

      <section className="plasma-panel plasma-corners flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 sm:p-6">
        <div className="space-y-1">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5e3a]">
            MOD_04 // LIVE APPLICATION TRACKER
          </p>
          <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <ClipboardList className="h-5 w-5 text-[#ff2a4a]" />
            {stats?.total || applications.length} Tracked &middot; {stats?.applied || 0} Applied &middot; {stats?.screening || 0} Screening &middot; {stats?.interview || 0} Interviews &middot; {stats?.offer || 0} Offers
          </h3>
          <p className="text-xs text-[#c4a2a8]">
            Open the dedicated Tracker Board to advance stages in 1 click, log external LinkedIn/Naukri jobs, and track follow-ups.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenTracker?.()}
          className="plasma-btn-primary redline-clip inline-flex w-full items-center justify-center gap-2 px-5 py-3 font-mono text-[11px] font-bold uppercase tracking-wider sm:w-auto"
        >
          Open Full Tracker
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      <ResumePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        pdfFilename={atsReport?.boostedPdfFilename || ""}
        version={previewVersion}
      />
    </div>
  );
}