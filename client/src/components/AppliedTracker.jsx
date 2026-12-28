import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Download,
  ExternalLink,
  Kanban,
  List,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import { getBoostedDownloadUrl, safeExternalUrl } from "../services/api.js";
import AnimatedCounter from "./AnimatedCounter.jsx";
import AddApplicationModal from "./AddApplicationModal.jsx";

const PIPELINE_STAGES = [
  { key: "queued", label: "Saved", short: "Saved", color: "#d4b8bc" },
  { key: "applied", label: "Applied", short: "Applied", color: "#10f5a0" },
  { key: "screening", label: "Screening / OA", short: "Screen", color: "#ff9d2e" },
  { key: "interview", label: "Interview", short: "Interview", color: "#38d9ff" },
  { key: "offer", label: "Offer", short: "Offer", color: "#ff5e3a" },
];

const NEXT_STAGE = {
  queued: "applied",
  requires_manual_action: "applied",
  applied: "screening",
  screening: "interview",
  interview: "offer",
};

const BOARD_COLUMNS = [
  { key: "queued", label: "Saved / Manual", match: ["queued", "requires_manual_action"], tone: "border-white/20 text-[#d4b8bc]" },
  { key: "applied", label: "Applied", match: ["applied"], tone: "border-[#10f5a0]/40 text-[#10f5a0]" },
  { key: "screening", label: "Screening / OA", match: ["screening"], tone: "border-[#ff9d2e]/40 text-[#ffbd6b]" },
  { key: "interview", label: "Interview", match: ["interview"], tone: "border-[#38d9ff]/40 text-[#7ce8ff]" },
  { key: "offer", label: "Offers", match: ["offer"], tone: "border-[#ff5e3a]/50 text-[#ff937d]" },
  { key: "closed", label: "Rejected / Closed", match: ["rejected", "skipped", "failed"], tone: "border-[#ff2a4a]/35 text-[#ff7086]" },
];

const STATUS_BADGE = {
  queued: "bg-white/[0.08] text-[#d4b8bc] ring-white/20",
  applied: "bg-[#10f5a0]/14 text-[#10f5a0] ring-[#10f5a0]/45",
  screening: "bg-[#ff9d2e]/15 text-[#ffbd6b] ring-[#ff9d2e]/45",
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
  "screening",
  "requires_manual_action",
  "interview",
  "offer",
  "rejected",
  "skipped",
  "failed",
];

const STAGE_INDEX = { queued: 0, requires_manual_action: 0, applied: 1, screening: 2, interview: 3, offer: 4 };

const formatDate = (val) => {
  if (!val) return "";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

const toDateInput = (val) => {
  if (!val) return "";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
};

const getFollowUpBadge = (app) => {
  if (!app.followUpDate || ["rejected", "skipped", "offer"].includes(app.status)) return null;
  const due = new Date(app.followUpDate);
  if (Number.isNaN(due.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDay = new Date(due);
  dueDay.setHours(0, 0, 0, 0);
  const diffDays = Math.round((dueDay - today) / 86400000);
  if (diffDays < 0) return { label: `Overdue ${Math.abs(diffDays)}d`, cls: "border-[#ff2a4a]/50 bg-[#ff1e3c]/18 text-[#ff8598]" };
  if (diffDays === 0) return { label: "Follow-up today", cls: "border-[#ff9d2e]/50 bg-[#ff9d2e]/16 text-[#ffd08a]" };
  return { label: `Follow-up ${formatDate(due)}`, cls: "border-white/15 bg-white/[0.05] text-[#c4a2a8]" };
};

const exportTrackerCsv = (apps = []) => {
  if (!apps.length) return;
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["Title", "Company", "Location", "Status", "Applied Date", "Follow-up Date", "Recruiter Contact", "Salary", "Base ATS %", "Boosted ATS %", "Source", "Notes", "Apply URL", "Updated"];
  const rows = apps.map((a) =>
    [a.title, a.company, a.location, a.status, a.appliedAt ? formatDate(a.appliedAt) : "", a.followUpDate ? toDateInput(a.followUpDate) : "", a.recruiterContact || "", a.salary || "", a.originalAtsScore, a.boostedAtsScore, a.source, a.notes, a.applyUrl, a.updatedAt]
      .map(esc)
      .join(",")
  );
  const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const el = document.createElement("a");
  el.href = url;
  el.download = `roledrift-tracker-${new Date().toISOString().slice(0, 10)}.csv`;
  el.click();
  URL.revokeObjectURL(url);
};

function StageStepper({ status, onSelectStage, compact = false }) {
  const closed = ["rejected", "skipped", "failed"].includes(status);
  const currentIdx = STAGE_INDEX[status] ?? -1;

  return (
    <div className="flex items-center gap-1" title={closed ? `Closed (${status})` : "Click any stage to update progress"}>
      {PIPELINE_STAGES.map((st, idx) => {
        const done = !closed && currentIdx >= idx;
        const active = !closed && currentIdx === idx;
        return (
          <div key={st.key} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onSelectStage(st.key)}
              aria-label={`Move to ${st.label}`}
              title={`Set stage: ${st.label}`}
              className={`rounded-full transition ${compact ? "h-2.5 w-2.5" : "h-3 w-3"} ${
                active ? "scale-125 ring-2 ring-white/80" : done ? "opacity-95 hover:scale-110" : "bg-white/[0.12] hover:bg-white/30"
              }`}
              style={done ? { backgroundColor: st.color } : undefined}
            />
            {idx < PIPELINE_STAGES.length - 1 && (
              <span className={`h-[2px] rounded-full ${compact ? "w-2.5" : "w-3.5"} ${!closed && currentIdx > idx ? "bg-[#10f5a0]/70" : "bg-white/[0.08]"}`} />
            )}
          </div>
        );
      })}
      {!compact && (
        <span className="ml-1.5 font-mono text-[9px] uppercase tracking-wider text-[#9a7c82]">
          {closed ? status : `${currentIdx + 1}/5`}
        </span>
      )}
    </div>
  );
}

export default function AppliedTracker({
  applications = [],
  stats,
  onCreate,
  onUpdateApplication,
  onUpdateStatus,
  onSaveNotes,
  onDelete,
  onBrowseJobs,
}) {
  const [viewMode, setViewMode] = useState("board");
  const [addOpen, setAddOpen] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState({});
  const [savedId, setSavedId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const sources = useMemo(
    () => Array.from(new Set(applications.map((a) => a.source).filter(Boolean))).sort(),
    [applications]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (sourceFilter !== "all" && a.source !== sourceFilter) return false;
      if (!q) return true;
      return `${a.title} ${a.company} ${a.location} ${a.source} ${a.recruiterContact || ""} ${a.notes || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [applications, statusFilter, sourceFilter, search]);

  const statCards = [
    { key: "total", label: "Total Logged", value: stats?.total ?? applications.length, color: "text-white" },
    { key: "queued", label: "Saved", value: (stats?.queued || 0) + (stats?.requires_manual_action || 0), color: "text-[#d4b8bc]" },
    { key: "applied", label: "Applied", value: stats?.applied || 0, color: "text-[#10f5a0]" },
    { key: "screening", label: "Screening / OA", value: stats?.screening || 0, color: "text-[#ff9d2e]" },
    { key: "interview", label: "Interviews", value: stats?.interview || 0, color: "text-[#38d9ff]" },
    { key: "offer", label: "Offers", value: stats?.offer || 0, color: "text-[#ff5e3a]" },
  ];

  const totalForFunnel = Math.max(1, applications.length);
  const funnelSegments = [
    { label: "Saved", count: (stats?.queued || 0) + (stats?.requires_manual_action || 0), cls: "bg-[#8d6e74]" },
    { label: "Applied", count: stats?.applied || 0, cls: "bg-[#10f5a0]" },
    { label: "Screening", count: stats?.screening || 0, cls: "bg-[#ff9d2e]" },
    { label: "Interview", count: stats?.interview || 0, cls: "bg-[#38d9ff]" },
    { label: "Offer", count: stats?.offer || 0, cls: "bg-gradient-to-r from-[#ff1738] to-[#ff6a2a]" },
    { label: "Rejected", count: (stats?.rejected || 0) + (stats?.failed || 0), cls: "bg-[#7f1d2d]" },
  ].filter((s) => s.count > 0);

  const patchDetails = async (appId, payload) => {
    if (onUpdateApplication) await onUpdateApplication(appId, payload);
    else if (payload.notes !== undefined) await onSaveNotes(appId, payload.notes);
  };

  const getDraft = (app) =>
    drafts[app._id] || {
      notes: app.notes || "",
      recruiterContact: app.recruiterContact || "",
      followUpDate: toDateInput(app.followUpDate),
    };

  const setDraftField = (app, field, val) => {
    setDrafts((prev) => ({ ...prev, [app._id]: { ...getDraft(app), [field]: val } }));
  };

  const handleSaveDetails = async (app) => {
    const d = getDraft(app);
    await patchDetails(app._id, {
      notes: d.notes,
      recruiterContact: d.recruiterContact,
      followUpDate: d.followUpDate || null,
    });
    setSavedId(app._id);
    setTimeout(() => setSavedId(null), 1500);
  };

  return (
    <section className="space-y-5">
      <div className="plasma-panel plasma-corners min-w-0 overflow-hidden rounded-2xl p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5e3a]">
              MOD_04 // APPLICATION PIPELINE
            </p>
            <h2 className="mt-0.5 flex items-center gap-2 font-display text-xl font-bold text-white sm:text-2xl">
              <ClipboardList className="h-5 w-5 text-[#ff2a4a]" />
              Job Application Tracker
            </h2>
            <p className="mt-1 text-xs text-[#c4a2a8]">
              Track every role you saved, applied to, screened, interviewed for, and received offers from &mdash; saved to cloud database.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-[#ff2a4a]/24 bg-[#0b0306] p-1 font-mono text-[10px]">
              <button
                type="button"
                onClick={() => setViewMode("board")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-bold uppercase transition ${
                  viewMode === "board" ? "bg-[#ff1738]/24 text-white ring-1 ring-[#ff2a4a]/60" : "text-[#9a7c82] hover:text-white"
                }`}
              >
                <Kanban className="h-3.5 w-3.5" />
                Board
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-bold uppercase transition ${
                  viewMode === "list" ? "bg-[#ff1738]/24 text-white ring-1 ring-[#ff2a4a]/60" : "text-[#9a7c82] hover:text-white"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
            </div>
            {filtered.length > 0 && (
              <button type="button" onClick={() => exportTrackerCsv(filtered)} className="plasma-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-[10px] font-bold uppercase">
                <Download className="h-3.5 w-3.5" />
                CSV
              </button>
            )}
            {onCreate && (
              <button type="button" onClick={() => setAddOpen(true)} className="plasma-btn-primary redline-clip inline-flex items-center gap-1.5 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider">
                <Plus className="h-3.5 w-3.5" />
                Add Job
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {statCards.map((s) => {
            const active = (statusFilter === "all" && s.key === "total") || statusFilter === s.key;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setStatusFilter(s.key === "total" ? "all" : s.key)}
                className={`rounded-xl border px-3 py-3 text-left transition ${
                  active ? "border-[#ff2a4a] bg-[#ff1e3c]/16 shadow-[0_0_20px_-10px_rgba(255,30,60,0.75)]" : "border-[#ff2a4a]/18 bg-[#090305]/85 hover:border-[#ff2a4a]/45"
                }`}
              >
                <div className={`font-mono text-2xl font-bold leading-none ${s.color}`}>
                  <AnimatedCounter value={s.value} />
                </div>
                <div className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#9a7c82]">{s.label}</div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-[#ff2a4a]/18 bg-[#080204]/85 p-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
            <span className="font-bold uppercase tracking-[0.18em] text-[#c4a2a8]">Pipeline Conversion Funnel</span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[#d4b8bc]">Submitted: <strong className="text-white">{stats?.totalSubmitted || 0}</strong></span>
              <span className="text-[#10f5a0]">Response: <strong>{stats?.responseRate || 0}%</strong></span>
              <span className="text-[#38d9ff]">Interview: <strong>{stats?.interviewRate || 0}%</strong></span>
              <span className="text-[#ff7086]">Rejected: <strong>{stats?.rejected || 0}</strong></span>
              {(stats?.dueFollowUps || 0) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#ff9d2e]/50 bg-[#ff9d2e]/15 px-2 py-0.5 text-[#ffd08a]">
                  <AlertCircle className="h-3 w-3" />
                  {stats.dueFollowUps} Follow-up Due
                </span>
              )}
            </div>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
            {applications.length === 0 ? (
              <div className="h-full w-full bg-gradient-to-r from-[#ff2a4a]/10 via-white/[0.04] to-transparent" />
            ) : (
              funnelSegments.map((seg) => (
                <div key={seg.label} title={`${seg.label}: ${seg.count}`} style={{ width: `${(seg.count / totalForFunnel) * 100}%` }} className={`h-full transition-[width] duration-500 ${seg.cls}`} />
              ))
            )}
          </div>
        </div>

        {applications.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className="relative w-full min-w-0 sm:min-w-[220px] sm:flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9a7c82]" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search company, role, recruiter, or notes…" aria-label="Search applications" className="paper-input pl-8 text-xs" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter applications by status" className="paper-input w-full text-xs sm:w-auto">
              <option value="all">All stages ({applications.length})</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt.replaceAll("_", " ")} ({stats?.[opt] || 0})</option>
              ))}
            </select>
            {sources.length > 1 && (
              <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} aria-label="Filter applications by source" className="paper-input w-full text-xs sm:w-auto">
                <option value="all">All sources</option>
                {sources.map((src) => (<option key={src} value={src}>{src}</option>))}
              </select>
            )}
          </div>
        )}
      </div>

      {applications.length === 0 ? (
        <div className="plasma-panel flex flex-col items-center justify-center rounded-2xl border-dashed border-[#ff2a4a]/35 px-6 py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ff2a4a]/35 bg-[#ff1738]/12 text-[#ff5e3a]">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h3 className="font-display text-lg font-bold text-white">No applications tracked yet</h3>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#c4a2a8]">
            Log jobs you already applied to on LinkedIn, Naukri, or company portals &mdash; or click <strong className="text-[#ff8570]">Track</strong> on any role inside Signal Studio Job Radar.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {onCreate && (
              <button type="button" onClick={() => setAddOpen(true)} className="plasma-btn-primary redline-clip inline-flex items-center gap-1.5 px-5 py-2.5 font-mono text-[11px] font-bold uppercase">
                <Plus className="h-3.5 w-3.5" /> Add First Job
              </button>
            )}
            {onBrowseJobs && (
              <button type="button" onClick={onBrowseJobs} className="plasma-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 font-mono text-[11px] font-bold uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#ff5e3a]" /> Browse Job Radar
              </button>
            )}
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="plasma-panel rounded-2xl py-10 text-center font-mono text-xs text-[#9a7c82]">
          No applications match your current search or filter.
        </div>
      ) : viewMode === "board" ? (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          {BOARD_COLUMNS.map((col) => {
            const colApps = filtered.filter((a) => col.match.includes(a.status));
            return (
              <div key={col.key} className="flex min-h-[260px] flex-col rounded-2xl border border-[#ff2a4a]/18 bg-[#090205]/85 p-3">
                <div className={`mb-3 flex items-center justify-between border-b pb-2 font-mono text-[10px] font-bold uppercase tracking-wider ${col.tone}`}>
                  <span>{col.label}</span>
                  <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-white">{colApps.length}</span>
                </div>
                <div className="flex flex-1 flex-col gap-2.5">
                  {colApps.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-white/[0.07] py-6 text-center font-mono text-[10px] text-[#6e555b]">Empty</div>
                  ) : (
                    colApps.map((app) => {
                      const next = NEXT_STAGE[app.status];
                      const followUp = getFollowUpBadge(app);
                      const applyHref = safeExternalUrl(app.applyUrl);
                      const isExpanded = expandedId === app._id;
                      const draft = getDraft(app);
                      return (
                        <div key={app._id} className="rounded-xl border border-[#ff2a4a]/22 bg-[#120408]/95 p-3 transition hover:border-[#ff5e3a]/55">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-white" title={app.title}>{app.title}</p>
                              <p className="mt-0.5 truncate text-[11px] text-[#c4a2a8]">{app.company}</p>
                            </div>
                            <span className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#ff9b82]">{app.source}</span>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[9px] text-[#9a7c82]">
                            <span>{app.location}</span>
                            {app.salary && <span className="text-[#10f5a0]">&middot; {app.salary}</span>}
                          </div>
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <StageStepper compact status={app.status} onSelectStage={(st) => onUpdateStatus(app._id, st)} />
                            {app.boostedAtsScore > 0 && <span className="font-mono text-[9px] font-bold text-[#10f5a0]">{app.boostedAtsScore}%</span>}
                          </div>
                          {followUp && (
                            <div className={`mt-2 inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[9px] ${followUp.cls}`}>
                              <CalendarClock className="h-2.5 w-2.5" />{followUp.label}
                            </div>
                          )}
                          <div className="mt-2.5 flex items-center justify-between gap-1 border-t border-white/[0.07] pt-2">
                            {next ? (
                              <button type="button" onClick={() => onUpdateStatus(app._id, next)} className="inline-flex items-center gap-1 rounded-lg bg-[#ff1738]/18 px-2 py-1 font-mono text-[9px] font-bold uppercase text-[#ff9b82] transition hover:bg-[#ff1738]/32 hover:text-white">
                                {next}<ArrowRight className="h-2.5 w-2.5" />
                              </button>
                            ) : (
                              <span className="font-mono text-[9px] uppercase text-[#6e555b]">{formatDate(app.updatedAt)}</span>
                            )}
                            <div className="flex items-center gap-0.5">
                              {applyHref && (
                                <a href={applyHref} target="_blank" rel="noreferrer" title="Open listing" className="rounded p-1 text-[#9a7c82] hover:bg-white/[0.07] hover:text-white"><ExternalLink className="h-3 w-3" /></a>
                              )}
                              <button type="button" onClick={() => setExpandedId(isExpanded ? null : app._id)} title="Edit details & timeline" className="rounded p-1 text-[#9a7c82] hover:bg-white/[0.07] hover:text-white">
                                {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                              </button>
                              <button type="button" onClick={() => (confirmDeleteId === app._id ? (setConfirmDeleteId(null), onDelete(app._id)) : setConfirmDeleteId(app._id))} title={confirmDeleteId === app._id ? "Click again to delete" : "Remove"} className={`rounded p-1 ${confirmDeleteId === app._id ? "bg-[#ff1e3c]/30 text-[#ff8598]" : "text-[#9a7c82] hover:bg-[#ff1e3c]/20 hover:text-[#ff7086]"}`}>
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-2.5 space-y-2 overflow-hidden border-t border-[#ff2a4a]/20 pt-2.5">
                                <select value={app.status} onChange={(e) => onUpdateStatus(app._id, e.target.value)} className="paper-input py-1 text-[11px]">
                                  {STATUS_OPTIONS.map((opt) => (<option key={opt} value={opt}>{opt.replaceAll("_", " ")}</option>))}
                                </select>
                                <input type="date" value={draft.followUpDate} onChange={(e) => setDraftField(app, "followUpDate", e.target.value)} className="paper-input py-1 text-[11px]" />
                                <input value={draft.recruiterContact} onChange={(e) => setDraftField(app, "recruiterContact", e.target.value)} placeholder="Recruiter / referral" className="paper-input py-1 text-[11px]" />
                                <textarea rows={2} value={draft.notes} onChange={(e) => setDraftField(app, "notes", e.target.value)} placeholder="Notes / round details…" className="paper-input py-1 text-[11px]" />
                                <button type="button" onClick={() => handleSaveDetails(app)} className="plasma-btn-primary inline-flex w-full items-center justify-center gap-1 rounded-lg py-1.5 font-mono text-[10px] font-bold uppercase">
                                  {savedId === app._id ? (<><Check className="h-3 w-3" />Saved</>) : (<><Save className="h-3 w-3" />Save Details</>)}
                                </button>
                                {app.stageHistory?.length > 0 && (
                                  <ul className="space-y-1 rounded-lg bg-[#070204] p-2 font-mono text-[9px] text-[#9a7c82]">
                                    {[...app.stageHistory].reverse().slice(0, 5).map((ev, i) => (
                                      <li key={i} className="flex justify-between gap-2"><span className="text-[#e6cbd0]">{ev.status.replaceAll("_", " ")}</span><span>{formatDate(ev.at)}</span></li>
                                    ))}
                                  </ul>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="plasma-panel overflow-x-auto rounded-2xl p-4 sm:p-5">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="border-b border-[#ff2a4a]/20 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#9a7c82]">
              <tr>
                <th className="py-2.5 pr-3">Role / Company</th>
                <th className="px-3 py-2.5">Progress</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Follow-up</th>
                <th className="px-3 py-2.5">ATS Lift</th>
                <th className="px-3 py-2.5">PDF</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ff2a4a]/10">
              {filtered.map((app) => {
                const isOpen = expandedId === app._id;
                const pdfUrl = getBoostedDownloadUrl(app.boostedPdfFilename);
                const applyHref = safeExternalUrl(app.applyUrl);
                const draft = getDraft(app);
                const followUp = getFollowUpBadge(app);
                const dateLabel = formatDate(app.appliedAt || app.createdAt);
                return (
                  <tr key={app._id} className="align-top transition hover:bg-[#ff1e3c]/[0.04]">
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-white">{app.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#c4a2a8]">{app.company} &middot; {app.location}{app.salary ? ` · ${app.salary}` : ""}{dateLabel ? ` · ${dateLabel}` : ""}</div>
                      <span className="mt-1 inline-block rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#ff9b82]">{app.source}</span>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-3 space-y-2.5 overflow-hidden">
                            <div className="grid gap-2.5 rounded-xl border border-[#ff2a4a]/22 bg-[#080204]/95 p-3 sm:grid-cols-2">
                              <div>
                                <label className="mb-1 flex items-center gap-1 font-mono text-[9px] font-bold uppercase text-[#ff8570]"><UserRound className="h-3 w-3" /> Recruiter / Referral</label>
                                <input value={draft.recruiterContact} onChange={(e) => setDraftField(app, "recruiterContact", e.target.value)} placeholder="Name, email, LinkedIn…" className="paper-input py-1.5 text-xs" />
                              </div>
                              <div>
                                <label className="mb-1 flex items-center gap-1 font-mono text-[9px] font-bold uppercase text-[#ff8570]"><CalendarClock className="h-3 w-3" /> Follow-up Date</label>
                                <input type="date" value={draft.followUpDate} onChange={(e) => setDraftField(app, "followUpDate", e.target.value)} className="paper-input py-1.5 text-xs" />
                              </div>
                              <div className="sm:col-span-2">
                                <div className="mb-1 flex items-center justify-between">
                                  <label className="font-mono text-[9px] font-bold uppercase text-[#ff8570]">Notes / Interview Prep</label>
                                  <button type="button" onClick={() => handleSaveDetails(app)} className="plasma-btn-primary inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[10px] font-bold uppercase">
                                    {savedId === app._id ? (<><Check className="h-3 w-3" />Saved</>) : (<><Save className="h-3 w-3" />Save</>)}
                                  </button>
                                </div>
                                <textarea rows={2} value={draft.notes} onChange={(e) => setDraftField(app, "notes", e.target.value)} placeholder="Interview date, round feedback, referral notes…" className="paper-input text-xs" />
                              </div>
                            </div>
                            {app.stageHistory?.length > 0 && (
                              <div className="rounded-xl border border-[#10f5a0]/20 bg-[#07110d]/90 p-3">
                                <p className="mb-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#10f5a0]">Stage Timeline</p>
                                <ul className="space-y-1 font-mono text-[10px] text-[#c4e8da]">
                                  {[...app.stageHistory].reverse().map((ev, i) => (
                                    <li key={i} className="flex items-center justify-between gap-3"><span><strong className="uppercase text-white">{ev.status.replaceAll("_", " ")}</strong>{ev.note ? ` — ${ev.note}` : ""}</span><span className="shrink-0 text-[#7fa997]">{formatDate(ev.at)}</span></li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {app.logs?.length > 0 && (
                              <ul className="space-y-1 rounded-xl border border-[#ff2a4a]/18 bg-[#070204] p-2.5 font-mono text-[10px] leading-relaxed text-[#b4949a]">
                                {app.logs.map((line, i) => (<li key={i} className="break-all">{line}</li>))}
                              </ul>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </td>
                    <td className="px-3 py-3"><StageStepper status={app.status} onSelectStage={(st) => onUpdateStatus(app._id, st)} /></td>
                    <td className="px-3 py-3">
                      <select value={app.status} onChange={(e) => onUpdateStatus(app._id, e.target.value)} aria-label={`Status for ${app.title}`} className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase ring-1 focus:outline-none ${STATUS_BADGE[app.status] || STATUS_BADGE.queued}`}>
                        {STATUS_OPTIONS.map((opt) => (<option key={opt} value={opt}>{opt.replaceAll("_", " ")}</option>))}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">{followUp ? <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] ${followUp.cls}`}><CalendarClock className="h-3 w-3" />{followUp.label}</span> : <span className="text-[#6e555b]">&mdash;</span>}</td>
                    <td className="whitespace-nowrap px-3 py-3 font-mono"><span className="text-[#ff9d2e]">{app.originalAtsScore}%</span><span className="mx-1.5 text-[#9a7c82]">&rarr;</span><span className="font-bold text-[#10f5a0]">{app.boostedAtsScore}%</span></td>
                    <td className="px-3 py-3">{pdfUrl ? <a href={pdfUrl} className="inline-flex items-center gap-1 rounded-lg border border-[#10f5a0]/35 bg-[#10f5a0]/12 px-2.5 py-1 font-mono text-[10px] font-bold text-[#10f5a0] hover:bg-[#10f5a0]/22"><Download className="h-3 w-3" />PDF</a> : <span className="text-[#9a7c82]">&mdash;</span>}</td>
                    <td className="whitespace-nowrap py-3 pl-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        {applyHref && <a href={applyHref} target="_blank" rel="noreferrer" title="Open listing" className="rounded-lg p-1.5 text-[#c4a2a8] hover:bg-[#ff2a4a]/20 hover:text-white"><ExternalLink className="h-3.5 w-3.5" /></a>}
                        <button type="button" onClick={() => setExpandedId(isOpen ? null : app._id)} title="Toggle details & timeline" className="rounded-lg p-1.5 text-[#c4a2a8] hover:bg-[#ff2a4a]/20 hover:text-white">{isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</button>
                        {confirmDeleteId === app._id ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#ff2a4a]/45 bg-[#ff1e3c]/20 px-2 py-0.5 font-mono">
                            <button type="button" onClick={() => { setConfirmDeleteId(null); onDelete(app._id); }} className="text-[10px] font-bold text-[#ff7086] hover:underline">Delete</button>
                            <button type="button" onClick={() => setConfirmDeleteId(null)} className="text-[10px] text-[#d4b8bc] hover:text-white">Cancel</button>
                          </span>
                        ) : (
                          <button type="button" onClick={() => setConfirmDeleteId(app._id)} title="Remove" className="rounded-lg p-1.5 text-[#9a7c82] hover:bg-[#ff1e3c]/20 hover:text-[#ff7086]"><Trash2 className="h-3.5 w-3.5" /></button>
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

      <AddApplicationModal open={addOpen} onClose={() => setAddOpen(false)} onCreate={onCreate || (async () => {})} />
    </section>
  );
}
