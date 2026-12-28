import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Database, Download, Globe } from "lucide-react";
import ResumeUpload from "../components/ResumeUpload.jsx";
import AtsScoreCard from "../components/AtsScoreCard.jsx";
import JobFeed from "../components/JobFeed.jsx";
import AppliedTracker from "../components/AppliedTracker.jsx";
import {
  applyToJob,
  boostResume,
  deleteApplication,
  fetchJobs,
  getApplyLogs,
  getBoostedDownloadUrl,
  getHealth,
  getProfile,
  updateApplicationStatus,
  uploadResume,
} from "../services/api.js";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [health, setHealth] = useState(null);
  const [atsReport, setAtsReport] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [jobMessage, setJobMessage] = useState("");
  const [isSampleJobs, setIsSampleJobs] = useState(false);
  const [countsBySource, setCountsBySource] = useState({});
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);

  const [loadingJobs, setLoadingJobs] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [boosting, setBoosting] = useState(false);
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [banner, setBanner] = useState(null);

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
      setCountsBySource(data.countsBySource || {});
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
        const [healthData, { user: loadedUser }] = await Promise.all([
          getHealth(),
          getProfile(),
          loadTracker(),
        ]);
        setHealth(healthData);
        setUser(loadedUser);
        setAtsReport(loadedUser?.latestAtsReport || null);
      } catch (err) {
        setBanner({
          type: "warning",
          text:
            err.response?.data?.error ||
            "Backend API offline — run `npm run dev` inside `server/` with MongoDB connected for full persistence.",
        });
      }
      await loadJobs({ sort: "newest" });
    };
    init();
  }, [loadJobs, loadTracker]);

  const handleUpload = async ({ file, targetRole, jobDescription }) => {
    setUploading(true);
    setBanner(null);
    try {
      const data = await uploadResume({ file, targetRole, jobDescription });
      setUser(data.user);
      setAtsReport(data.atsReport);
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
      setAtsReport(data.atsReport);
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
      setBanner({ type: "success", text: data.message });
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message });
    } finally {
      setApplyingJobId(null);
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

  const handleDelete = async (id) => {
    try {
      await deleteApplication(id);
      await loadTracker();
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message });
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
            Command Center
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Live Career Workspace
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium ${
              health?.dbState === "connected"
                ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                : "border-white/10 bg-white/[0.04] text-slate-400"
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            MongoDB: {health?.dbState || "connecting..."}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-medium text-cyan-200">
            <Globe className="h-3.5 w-3.5" />
            7 Free Live Feeds Active
          </span>
        </div>
      </div>

      <AnimatePresence>
        {banner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm backdrop-blur-md ${
              banner.type === "error"
                ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
                : banner.type === "warning"
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-200"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
            }`}
          >
            <span>{banner.text}</span>
            {banner.pdfUrl && (
              <a
                href={banner.pdfUrl}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-emerald-500"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </a>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-6 lg:grid-cols-2">
        <ResumeUpload
          currentResume={user?.originalResume}
          onUpload={handleUpload}
          onBoost={handleBoost}
          uploading={uploading}
          boosting={boosting}
        />
        <AtsScoreCard report={atsReport} />
      </div>

      <JobFeed
        jobs={jobs}
        loading={loadingJobs}
        message={jobMessage}
        isSample={isSampleJobs}
        countsBySource={countsBySource}
        applyingJobId={applyingJobId}
        onSearch={loadJobs}
        onApply={handleApply}
      />

      <AppliedTracker
        applications={applications}
        stats={stats}
        onUpdateStatus={handleUpdateStatus}
        onDelete={handleDelete}
      />
    </div>
  );
}