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
  queued: "bg-[#f3f2ee] text-[#5c5b56] ring-[#d4d1c9]",
  applied: "bg-[#eef7f1] text-[#166534] ring-[#cce4d4]",
  requires_manual_action: "bg-[#fef6ec] text-[#b45309] ring-[#f2dfc6]",
  interview: "bg-[#eff6ff] text-[#1d4ed8] ring-[#bfdbfe]",
  offer: "bg-[#166534] text-white ring-[#166534]",
  rejected: "bg-[#fef2f2] text-[#b91c1c] ring-[#fecaca]",
  skipped: "bg-[#fafaf8] text-[#84827c] ring-[#e6e4de]",
  failed: "bg-[#fef2f2] text-[#991b1b] ring-[#fca5a5]",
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
    { key: "total", label: "Total", value: stats?.total || 0, color: "text-[#141413]" },
    { key: "queued", label: "Queued", value: stats?.queued || 0, color: "text-[#5c5b56]" },
    { key: "applied", label: "Applied", value: stats?.applied || 0, color: "text-[#166534]" },
    { key: "requires_manual_action", label: "Manual", value: stats?.requires_manual_action || 0, color: "text-[#b45309]" },
    { key: "interview", label: "Interview", value: stats?.interview || 0, color: "text-[#1d4ed8]" },
    { key: "offer", label: "Offer", value: stats?.offer || 0, color: "text-[#166534]" },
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
    <section className="paper-card rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5c5b56]">
            Pipeline &middot; MongoDB Persisted
          </p>
          <h2 className="mt-0.5 flex items-center gap-2 font-display text-xl font-bold tracking-tight text-[#141413]">
            <ClipboardList className="h-5 w-5 text-[#166534]" />
            Application Tracker &amp; Logs
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={() => exportTrackerCsv(filtered)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e4de] bg-white px-3 py-1 text-[11px] font-medium text-[#141413] transition hover:bg-[#f3f2ee]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="mb-5 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
        {statCards.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setStatusFilter(s.key === "total" ? "all" : s.key)}
            className={`rounded-xl border px-3 py-2.5 text-center transition ${
              (statusFilter === "all" && s.key === "total") || statusFilter === s.key
                ? "border-[#141413] bg-[#fafaf8]"
                : "border-[#e6e4de] bg-white hover:border-[#cfccc3]"
            }`}
          >
            <div className={`font-mono text-lg font-bold leading-none ${s.color}`}>
              <AnimatedCounter value={s.value} />
            </div>
            <div className="mt-1 text-[10px] font-medium uppercase tracking-wider text-[#84827c]">
              {s.label}
            </div>
          </button>
        ))}
      </div>

      {/* Filter & search controls */}
      {applications.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#84827c]" />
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
              <option key={opt} value={opt}>
                {opt.replaceAll("_", " ")} ({stats?.[opt] || 0})
              </option>
            ))}
          </select>
        </div>
      )}

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d4d1c9] bg-[#fafaf8] py-10 text-center text-xs text-[#5c5b56]">
          No tracked roles yet. Click <strong className="text-[#141413]">Track</strong> to bookmark a job or{" "}
          <strong className="text-[#141413]">Boost &amp; Apply</strong> to generate a tailored PDF and log it here.
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#d4d1c9] bg-[#fafaf8] py-8 text-center text-xs text-[#84827c]">
          No applications match your filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-[#e6e4de] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#84827c]">
              <tr>
                <th className="py-2.5 pr-3">Role / Company</th>
                <th className="px-3 py-2.5">ATS Lift</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">PDF</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f3f2ee]">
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
                  <tr key={app._id} className="align-top transition hover:bg-[#fafaf8]">
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-[#141413]">{app.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#5c5b56]">
                        {app.company} &middot; {app.location}
                        {dateLabel ? ` · ${dateLabel}` : ""}
                      </div>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-3 space-y-2.5 overflow-hidden"
                          >
                            {/* Editable notes */}
                            <div className="rounded-xl border border-[#e6e4de] bg-white p-3">
                              <div className="mb-1.5 flex items-center justify-between gap-2">
                                <label
                                  htmlFor={`note-${app._id}`}
                                  className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#84827c]"
                                >
                                  Notes / Follow-up
                                </label>
                                <button
                                  type="button"
                                  onClick={() => handleSaveNote(app._id)}
                                  className="inline-flex items-center gap-1 rounded-md bg-[#141413] px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-[#2a2a28]"
                                >
                                  {savedNoteId === app._id ? (
                                    <>
                                      <Check className="h-3 w-3" />
                                      Saved
                                    </>
                                  ) : (
                                    <>
                                      <Save className="h-3 w-3" />
                                      Save note
                                    </>
                                  )}
                                </button>
                              </div>
                              <textarea
                                id={`note-${app._id}`}
                                rows={2}
                                value={draftNote}
                                onChange={(e) =>
                                  setNoteDrafts((prev) => ({ ...prev, [app._id]: e.target.value }))
                                }
                                placeholder="Add recruiter contact, referral info, interview date…"
                                className="paper-input text-xs"
                              />
                            </div>

                            {/* Timestamped logs */}
                            {app.logs?.length > 0 && (
                              <ul className="space-y-1 rounded-xl border border-[#e6e4de] bg-[#fafaf8] p-2.5 font-mono text-[10px] leading-relaxed text-[#5c5b56]">
                                {app.logs.map((line, i) => (
                                  <li key={i} className="break-all">
                                    {line}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 font-mono">
                      <span className="text-[#b45309]">{app.originalAtsScore}%</span>
                      <span className="mx-1.5 text-[#84827c]">&rarr;</span>
                      <span className="font-semibold text-[#166534]">{app.boostedAtsScore}%</span>
                    </td>

                    <td className="px-3 py-3">
                      <select
                        value={app.status}
                        onChange={(e) => onUpdateStatus(app._id, e.target.value)}
                        aria-label={`Status for ${app.title}`}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ring-1 focus:outline-none ${
                          STATUS_BADGE[app.status] || STATUS_BADGE.queued
                        }`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-white text-[#141413]">
                            {opt.replaceAll("_", " ")}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-3 py-3">
                      {pdfUrl ? (
                        <a
                          href={pdfUrl}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#eef7f1] px-2.5 py-1 text-[11px] font-semibold text-[#166534] ring-1 ring-[#cce4d4] transition hover:bg-[#dff0e5]"
                        >
                          <Download className="h-3 w-3" />
                          PDF
                        </a>
                      ) : (
                        <span className="text-[#84827c]">&mdash;</span>
                      )}
                    </td>

                    <td className="whitespace-nowrap py-3 pl-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        {applyHref && (
                          <a
                            href={applyHref}
                            target="_blank"
                            rel="noreferrer"
                            title="Open apply URL"
                            aria-label={`Open apply URL for ${app.title}`}
                            className="rounded-lg p-1.5 text-[#5c5b56] transition hover:bg-[#f3f2ee] hover:text-[#141413]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : app._id)}
                          title="Toggle notes & logs"
                          aria-label="Toggle notes and logs"
                          className="rounded-lg p-1.5 text-[#5c5b56] transition hover:bg-[#f3f2ee] hover:text-[#141413]"
                        >
                          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </button>
                        {isConfirmingDelete ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#fef2f2] px-1.5 py-0.5 ring-1 ring-[#fecaca]">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                onDelete(app._id);
                              }}
                              className="text-[10px] font-semibold text-[#b91c1c] hover:underline"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[10px] text-[#5c5b56] hover:text-[#141413]"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(app._id)}
                            title="Remove entry"
                            aria-label={`Delete ${app.title}`}
                            className="rounded-lg p-1.5 text-[#84827c] transition hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                          >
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