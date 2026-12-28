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
            "Backend API offline — run `npm run dev` inside `server/` with MongoDB connected.",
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
          <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#c8ff3d]">
            COMMAND CENTER // LIVE
          </span>
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#f4f4ee] sm:text-3xl">
            Mission Workspace
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 uppercase ${
              health?.dbState === "connected"
                ? "border-[#c8ff3d]/35 bg-[#c8ff3d]/10 text-[#c8ff3d]"
                : "border-[#f4f4ee]/10 bg-[#0e110c] text-[#8a9285]"
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            DB: {health?.dbState || "CONNECTING"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff9f1c]/35 bg-[#ff9f1c]/10 px-3 py-1 uppercase text-[#ff9f1c]">
            <Globe className="h-3.5 w-3.5" />
            7 FEEDS LIVE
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
                ? "border-[#ff4d4d]/40 bg-[#ff4d4d]/10 text-[#ff9d9d]"
                : banner.type === "warning"
                  ? "border-[#ff9f1c]/40 bg-[#ff9f1c]/10 text-[#ffcb7d]"
                  : "border-[#c8ff3d]/40 bg-[#c8ff3d]/10 text-[#dcfca1]"
            }`}
          >
            <span>{banner.text}</span>
            {banner.pdfUrl && (
              <a
                href={banner.pdfUrl}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#c8ff3d] px-3 py-1 font-mono text-[11px] font-bold uppercase text-[#070806] transition hover:bg-[#d8ff70]"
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