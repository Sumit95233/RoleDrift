import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, ClipboardList, Download, Trash2 } from "lucide-react";
import { getBoostedDownloadUrl } from "../services/api.js";
import AnimatedCounter from "./AnimatedCounter.jsx";

const STATUS_BADGE = {
  queued: "bg-slate-500/15 text-slate-300 ring-slate-500/30",
  applied: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  requires_manual_action: "bg-amber-500/15 text-amber-200 ring-amber-500/30",
  interview: "bg-indigo-500/15 text-indigo-300 ring-indigo-500/30",
  offer: "bg-cyan-500/15 text-cyan-200 ring-cyan-500/30",
  rejected: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
  skipped: "bg-slate-700/40 text-slate-400 ring-slate-600/40",
  failed: "bg-red-500/15 text-red-300 ring-red-500/30",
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

export default function AppliedTracker({ applications, stats, onUpdateStatus, onDelete }) {
  const [expandedId, setExpandedId] = useState(null);

  const statCards = [
    { label: "Total", value: stats?.total || 0, color: "text-white" },
    { label: "Applied", value: stats?.applied || 0, color: "text-emerald-300" },
    { label: "Manual", value: stats?.requires_manual_action || 0, color: "text-amber-200" },
    { label: "Interviews", value: stats?.interview || 0, color: "text-cyan-300" },
  ];

  return (
    <section className="glass-panel rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <ClipboardList className="h-5 w-5 text-indigo-400" />
            Application Tracker &amp; Logs
          </h2>
          <p className="text-xs text-slate-400">
            Track ATS score boosts, tailored PDFs, and assisted Playwright execution logs.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2.5">
          {statCards.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-white/[0.08] bg-slate-950/60 px-3.5 py-2 text-center"
            >
              <div className={`font-mono text-lg font-bold leading-none ${s.color}`}>
                <AnimatedCounter value={s.value} />
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-wider text-slate-400">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/35 py-10 text-center text-sm text-slate-400">
          No applications tracked yet. Hit{" "}
          <span className="font-medium text-emerald-300">Boost &amp; Auto-Apply</span> on any job card above.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-white/[0.08] text-slate-400">
              <tr>
                <th className="py-2.5 pr-3 font-medium">Role / Company</th>
                <th className="px-3 py-2.5 font-medium">ATS Lift</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-3 py-2.5 font-medium">Resume</th>
                <th className="py-2.5 pl-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {applications.map((app) => {
                const isOpen = expandedId === app._id;
                const pdfUrl = getBoostedDownloadUrl(app.boostedPdfFilename);
                return (
                  <tr key={app._id} className="align-top text-slate-200 transition hover:bg-white/[0.02]">
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-white">{app.title}</div>
                      <div className="text-slate-400">
                        {app.company} • {app.location}
                      </div>
                      <AnimatePresence initial={false}>
                        {isOpen && app.logs?.length > 0 && (
                          <motion.ul
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2 overflow-hidden space-y-1 rounded-xl border border-white/[0.06] bg-slate-950/90 p-2.5 font-mono text-[11px] text-slate-400"
                          >
                            {app.logs.map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap font-mono">
                      <span className="text-amber-300">{app.originalAtsScore}%</span>
                      <span className="mx-1.5 text-slate-500">→</span>
                      <span className="font-semibold text-emerald-300">{app.boostedAtsScore}%</span>
                    </td>
                    <td className="px-3 py-3">
                      <select
                        value={app.status}
                        onChange={(e) => onUpdateStatus(app._id, e.target.value)}
                        className={`rounded-lg px-2 py-1 text-xs font-medium ring-1 focus:outline-none ${
                          STATUS_BADGE[app.status] || STATUS_BADGE.queued
                        }`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-slate-900 text-slate-100">
                            {opt.replaceAll("_", " ")}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-3">
                      {pdfUrl ? (
                        <a
                          href={pdfUrl}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2 py-1 text-indigo-200 transition hover:bg-indigo-500/25"
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </a>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : app._id)}
                        className="mr-1 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
                        title="Toggle logs"
                      >
                        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(app._id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                        title="Delete entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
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