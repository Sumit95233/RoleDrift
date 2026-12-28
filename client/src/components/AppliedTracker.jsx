import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Download,
  ExternalLink,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import { getBoostedDownloadUrl, safeExternalUrl } from "../services/api.js";
import AnimatedCounter from "./AnimatedCounter.jsx";

const STATUS_BADGE = {
  queued: "bg-white/[0.08] text-[#d4b8bc] ring-white/20",
  applied: "bg-[#10f5a0]/14 text-[#10f5a0] ring-[#10f5a0]/45",
  requires_manual_action: "bg-[#ff9d2e]/15 text-[#ffbd6b] ring-[#ff9d2e]/45",
  interview: "bg-[#38d9ff]/15 text-[#7ce8ff] ring-[#38d9ff]/45",
  offer: "bg-gradient-to-r from-[#ff1e3c] to-[#ff6a2a] text-white ring-[#ff6a2a]/60",
  rejected: "bg-[#ff1e3c]/16 text-[#ff7086] ring-[#ff2a4a]/45",
  skipped: "bg-white/[0.04] text-[#9a7c82] ring-white/10",
  failed: "bg-[#ff1e3c]/22 text-[#ff7086] ring-[#ff2a4a]/55",
};

const STATUS_OPTIONS = [
  "queued",
  "applied",
  "requires_manual_action",
  "interview",
  "offer",
  "rejected",
  "skipped",
  "failed",
];

const exportTrackerCsv = (apps = []) => {
  if (!apps.length) return;
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["Title", "Company", "Location", "Status", "Base ATS %", "Boosted ATS %", "Source", "Notes", "Apply URL", "Updated"];
  const rows = apps.map((a) =>
    [a.title, a.company, a.location, a.status, a.originalAtsScore, a.boostedAtsScore, a.source, a.notes, a.applyUrl, a.updatedAt]
      .map(esc)
      .join(",")
  );
  const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const el = document.createElement("a");
  el.href = url;
  el.download = `jobpilot-tracker-${new Date().toISOString().slice(0, 10)}.csv`;
  el.click();
  URL.revokeObjectURL(url);
};

export default function AppliedTracker({ applications, stats, onUpdateStatus, onSaveNotes, onDelete }) {
  const [expandedId, setExpandedId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [noteDrafts, setNoteDrafts] = useState({});
  const [savedNoteId, setSavedNoteId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const statCards = [
    { key: "total", label: "Total", value: stats?.total || 0, color: "text-white" },
    { key: "queued", label: "Queued", value: stats?.queued || 0, color: "text-[#d4b8bc]" },
    { key: "applied", label: "Applied", value: stats?.applied || 0, color: "text-[#10f5a0]" },
    { key: "requires_manual_action", label: "Manual", value: stats?.requires_manual_action || 0, color: "text-[#ff9d2e]" },
    { key: "interview", label: "Interview", value: stats?.interview || 0, color: "text-[#38d9ff]" },
    { key: "offer", label: "Offer", value: stats?.offer || 0, color: "text-[#ff5e3a]" },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (!q) return true;
      return `${a.title} ${a.company} ${a.location} ${a.notes || ""}`.toLowerCase().includes(q);
    });
  }, [applications, statusFilter, search]);

  const handleSaveNote = async (appId) => {
    const notes = noteDrafts[appId] ?? "";
    await onSaveNotes(appId, notes);
    setSavedNoteId(appId);
    setTimeout(() => setSavedNoteId(null), 1500);
  };

  return (
    <section className="plasma-panel plasma-corners rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5e3a]">
            MOD_04 // FLIGHT LOG
          </p>
          <h2 className="mt-0.5 flex items-center gap-2 font-display text-xl font-bold text-white">
            <ClipboardList className="h-5 w-5 text-[#ff2a4a]" />
            Application Tracker &amp; Logs
          </h2>
        </div>

        {filtered.length > 0 && (
          <button
            type="button"
            onClick={() => exportTrackerCsv(filtered)}
            className="plasma-btn-secondary inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        )}
      </div>

      <div className="mb-5 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
        {statCards.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setStatusFilter(s.key === "total" ? "all" : s.key)}
            className={`rounded-xl border px-3 py-2.5 text-center transition ${
              (statusFilter === "all" && s.key === "total") || statusFilter === s.key
                ? "border-[#ff2a4a] bg-[#ff1e3c]/14 shadow-[0_0_20px_-8px_rgba(255,30,60,0.7)]"
                : "border-[#ff2a4a]/18 bg-[#090305]/75 hover:border-[#ff2a4a]/45"
            }`}
          >
            <div className={`font-mono text-lg font-bold leading-none ${s.color}`}>
              <AnimatedCounter value={s.value} />
            </div>
            <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#9a7c82]">{s.label}</div>
          </button>
        ))}
      </div>

      {applications.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9a7c82]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role, or notes…"
              aria-label="Search applications"
              className="paper-input pl-8 text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter applications by status"
            className="paper-input w-auto text-xs"
          >
            <option value="all">All statuses ({applications.length})</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt.replaceAll("_", " ")} ({stats?.[opt] || 0})</option>
            ))}
          </select>
        </div>
      )}

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#ff2a4a]/30 bg-[#090305]/60 py-10 text-center font-mono text-xs text-[#c4a2a8]">
          NO LOGGED TARGETS &mdash; HIT <span className="text-[#ff5e3a]">TRACK</span> OR{" "}
          <span className="text-[#ff5e3a]">BOOST &amp; APPLY</span> ON ANY JOB RADAR CARD.
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#ff2a4a]/25 bg-[#090305]/50 py-8 text-center font-mono text-xs text-[#9a7c82]">
          No applications match your filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-[#ff2a4a]/20 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#9a7c82]">
              <tr>
                <th className="py-2.5 pr-3">Role / Company</th>
                <th className="px-3 py-2.5">ATS Lift</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">PDF</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ff2a4a]/10">
              {filtered.map((app) => {
                const isOpen = expandedId === app._id;
                const pdfUrl = getBoostedDownloadUrl(app.boostedPdfFilename);
                const applyHref = safeExternalUrl(app.applyUrl);
                const draftNote = noteDrafts[app._id] !== undefined ? noteDrafts[app._id] : app.notes || "";
                const isConfirmingDelete = confirmDeleteId === app._id;
                const dateLabel = app.updatedAt
                  ? new Date(app.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })
                  : "";

                return (
                  <tr key={app._id} className="align-top transition hover:bg-[#ff1e3c]/[0.04]">
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-white">{app.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#c4a2a8]">
                        {app.company} &middot; {app.location}{dateLabel ? ` · ${dateLabel}` : ""}
                      </div>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-3 space-y-2.5 overflow-hidden"
                          >
                            <div className="rounded-xl border border-[#ff2a4a]/22 bg-[#080204]/90 p-3">
                              <div className="mb-1.5 flex items-center justify-between gap-2">
                                <label htmlFor={`note-${app._id}`} className="font-mono text-[10px] font-bold uppercase text-[#ff8570]">
                                  Notes / Follow-up
                                </label>
                                <button
                                  type="button"
                                  onClick={() => handleSaveNote(app._id)}
                                  className="plasma-btn-primary inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
                                >
                                  {savedNoteId === app._id ? (<><Check className="h-3 w-3" />Saved</>) : (<><Save className="h-3 w-3" />Save</>)}
                                </button>
                              </div>
                              <textarea
                                id={`note-${app._id}`}
                                rows={2}
                                value={draftNote}
                                onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [app._id]: e.target.value }))}
                                placeholder="Add recruiter contact, referral info, interview date…"
                                className="paper-input text-xs"
                              />
                            </div>
                            {app.logs?.length > 0 && (
                              <ul className="space-y-1 rounded-xl border border-[#ff2a4a]/18 bg-[#070204] p-2.5 font-mono text-[10px] leading-relaxed text-[#b4949a]">
                                {app.logs.map((line, i) => (<li key={i} className="break-all">{line}</li>))}
                              </ul>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 font-mono">
                      <span className="text-[#ff9d2e]">{app.originalAtsScore}%</span>
                      <span className="mx-1.5 text-[#9a7c82]">&rarr;</span>
                      <span className="font-bold text-[#10f5a0]">{app.boostedAtsScore}%</span>
                    </td>

                    <td className="px-3 py-3">
                      <select
                        value={app.status}
                        onChange={(e) => onUpdateStatus(app._id, e.target.value)}
                        aria-label={`Status for ${app.title}`}
                        className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase ring-1 focus:outline-none ${STATUS_BADGE[app.status] || STATUS_BADGE.queued}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt.replaceAll("_", " ")}</option>
                        ))}
                      </select>
                    </td>

                    <td className="px-3 py-3">
                      {pdfUrl ? (
                        <a href={pdfUrl} className="inline-flex items-center gap-1 rounded-lg border border-[#10f5a0]/35 bg-[#10f5a0]/12 px-2.5 py-1 font-mono text-[10px] font-bold text-[#10f5a0] hover:bg-[#10f5a0]/22">
                          <Download className="h-3 w-3" />PDF
                        </a>
                      ) : (
                        <span className="text-[#9a7c82]">&mdash;</span>
                      )}
                    </td>

                    <td className="whitespace-nowrap py-3 pl-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        {applyHref && (
                          <a href={applyHref} target="_blank" rel="noreferrer" title="Open apply URL" className="rounded-lg p-1.5 text-[#c4a2a8] hover:bg-[#ff2a4a]/20 hover:text-white">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <button type="button" onClick={() => setExpandedId(isOpen ? null : app._id)} title="Toggle notes & logs" className="rounded-lg p-1.5 text-[#c4a2a8] hover:bg-[#ff2a4a]/20 hover:text-white">
                          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </button>
                        {isConfirmingDelete ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#ff2a4a]/45 bg-[#ff1e3c]/20 px-2 py-0.5 font-mono">
                            <button type="button" onClick={() => { setConfirmDeleteId(null); onDelete(app._id); }} className="text-[10px] font-bold text-[#ff7086] hover:underline">Delete</button>
                            <button type="button" onClick={() => setConfirmDeleteId(null)} className="text-[10px] text-[#d4b8bc] hover:text-white">Cancel</button>
                          </span>
                        ) : (
                          <button type="button" onClick={() => setConfirmDeleteId(app._id)} title="Remove entry" className="rounded-lg p-1.5 text-[#9a7c82] hover:bg-[#ff1e3c]/20 hover:text-[#ff7086]">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}