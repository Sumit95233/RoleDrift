import { useCallback, useEffect, useState } from "react";
import { RefreshCw, X } from "lucide-react";
import AppliedTracker from "../components/AppliedTracker.jsx";
import {
  deleteApplication,
  getApplyLogs,
  saveJobToTracker,
  updateApplicationStatus,
} from "../services/api.js";

export default function TrackerPage({ onOpenStudio, onCountChange }) {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);

  const loadTracker = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getApplyLogs();
      const list = data.applications || [];
      setApplications(list);
      setStats(data.stats || null);
      onCountChange?.(list.length);
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message || "Failed to load tracker." });
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    loadTracker();
  }, [loadTracker]);

  const handleCreate = async (jobPayload) => {
    const data = await saveJobToTracker(jobPayload);
    setBanner({ type: "success", text: data.message || "Application saved to tracker." });
    await loadTracker();
  };

  const handleUpdateApplication = async (id, payload) => {
    try {
      await updateApplicationStatus(id, payload);
      await loadTracker();
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message });
    }
  };

  const handleUpdateStatus = async (id, status) => {
    await handleUpdateApplication(id, { status });
  };

  const handleSaveNotes = async (id, notes) => {
    await handleUpdateApplication(id, { notes });
  };

  const handleDelete = async (id) => {
    try {
      await deleteApplication(id);
      setBanner({ type: "success", text: "Application removed from tracker." });
      await loadTracker();
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.error || err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#ff2a4a]/20 pb-5">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff5e3a]">
            COMMAND PIPELINE // LIVE
          </p>
          <h1 className="mt-1 font-hero text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Application <span className="font-serif-blade text-plasma-gradient text-3xl sm:text-4xl">Tracker</span>
          </h1>
          <p className="mt-1 text-xs text-[#c4a2a8] sm:text-sm">
            See every role you applied to, advance interview stages in 1 click, and never miss a follow-up.
          </p>
        </div>

        <button
          type="button"
          onClick={loadTracker}
          disabled={loading}
          className="plasma-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-mono text-[11px] font-bold uppercase disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Sync Pipeline
        </button>
      </div>

      {banner && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs ${
            banner.type === "error"
              ? "border-[#ff2a4a]/50 bg-[#ff1e3c]/16 text-[#ffb5c0]"
              : "border-[#10f5a0]/45 bg-[#10f5a0]/12 text-[#b8ffe4]"
          }`}
        >
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <AppliedTracker
        applications={applications}
        stats={stats}
        onCreate={handleCreate}
        onUpdateApplication={handleUpdateApplication}
        onUpdateStatus={handleUpdateStatus}
        onSaveNotes={handleSaveNotes}
        onDelete={handleDelete}
        onBrowseJobs={() => onOpenStudio?.()}
      />
    </div>
  );
}
