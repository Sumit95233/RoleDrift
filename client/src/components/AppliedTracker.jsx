import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, ClipboardList, Download, Trash2 } from "lucide-react";
import { getBoostedDownloadUrl } from "../services/api.js";
import AnimatedCounter from "./AnimatedCounter.jsx";

const STATUS_BADGE = {
  queued: "bg-[#f4f4ee]/10 text-[#d5d8d0] ring-[#f4f4ee]/20",
  applied: "bg-[#c8ff3d]/15 text-[#c8ff3d] ring-[#c8ff3d]/40",
  requires_manual_action: "bg-[#ff9f1c]/15 text-[#ffcb7d] ring-[#ff9f1c]/40",
  interview: "bg-[#22e58b]/15 text-[#22e58b] ring-[#22e58b]/40",
  offer: "bg-[#c8ff3d] text-[#070806] ring-[#c8ff3d]",
  rejected: "bg-[#ff4d4d]/15 text-[#ff7676] ring-[#ff4d4d]/35",
  skipped: "bg-[#f4f4ee]/5 text-[#8a9285] ring-[#f4f4ee]/10",
  failed: "bg-[#ff4d4d]/20 text-[#ff7676] ring-[#ff4d4d]/40",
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
    { label: "TOTAL", value: stats?.total || 0, color: "text-[#f4f4ee]" },
    { label: "APPLIED", value: stats?.applied || 0, color: "text-[#c8ff3d]" },
    { label: "MANUAL", value: stats?.requires_manual_action || 0, color: "text-[#ff9f1c]" },
    { label: "INTERVIEW", value: stats?.interview || 0, color: "text-[#22e58b]" },
  ];

  return (
    <section className="cockpit-panel hud-corners rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ff9f1c]">
            MOD_04 // FLIGHT LOG
          </span>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#f4f4ee]">
            <ClipboardList className="h-5 w-5 text-[#c8ff3d]" />
            Application Tracker &amp; Logs
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2.5">
          {statCards.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-[#f4f4ee]/[0.08] bg-[#070806]/80 px-3.5 py-2 text-center"
            >
              <div className={`font-mono text-lg font-bold leading-none ${s.color}`}>
                <AnimatedCounter value={s.value} />
              </div>
              <div className="mt-1 font-mono text-[9px] tracking-[0.18em] text-[#8a9285]">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#f4f4ee]/12 bg-[#070806]/50 py-10 text-center font-mono text-xs uppercase tracking-wider text-[#8a9285]">
          NO LOGGED MISSIONS — HIT <span className="text-[#c8ff3d]">BOOST &amp; APPLY</span> ON ANY RADAR TARGET.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-[#f4f4ee]/[0.09] font-mono text-[10px] uppercase tracking-[0.16em] text-[#8a9285]">
              <tr>
                <th className="py-2.5 pr-3">ROLE / COMPANY</th>
                <th className="px-3 py-2.5">ATS LIFT</th>
                <th className="px-3 py-2.5">STATUS</th>
                <th className="px-3 py-2.5">PDF</th>
                <th className="py-2.5 pl-3 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f4f4ee]/[0.06]">
              {applications.map((app) => {
                const isOpen = expandedId === app._id;
                const pdfUrl = getBoostedDownloadUrl(app.boostedPdfFilename);
                return (
                  <tr key={app._id} className="align-top text-[#f4f4ee] transition hover:bg-[#c8ff3d]/[0.02]">
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-[#f4f4ee]">{app.title}</div>
                      <div className="text-[#8a9285]">
                        {app.company} • {app.location}
                      </div>
                      <AnimatePresence initial={false}>
                        {isOpen && app.logs?.length > 0 && (
                          <motion.ul
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2 overflow-hidden space-y-1 rounded-xl border border-[#f4f4ee]/[0.07] bg-[#070806] p-2.5 font-mono text-[11px] text-[#8a9285]"
                          >
                            {app.logs.map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap font-mono">
                      <span className="text-[#ff9f1c]">{app.originalAtsScore}%</span>
                      <span className="mx-1.5 text-[#6f776a]">→</span>
                      <span className="font-bold text-[#c8ff3d]">{app.boostedAtsScore}%</span>
                    </td>
                    <td className="px-3 py-3">
                      <select
                        value={app.status}
                        onChange={(e) => onUpdateStatus(app._id, e.target.value)}
                        className={`rounded-lg px-2 py-1 font-mono text-[10px] font-bold uppercase ring-1 focus:outline-none ${
                          STATUS_BADGE[app.status] || STATUS_BADGE.queued
                        }`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-[#0e110c] text-[#f4f4ee]">
                            {opt.replaceAll("_", " ")}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-3">
                      {pdfUrl ? (
                        <a
                          href={pdfUrl}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#c8ff3d]/12 px-2 py-1 font-mono text-[10px] font-bold text-[#c8ff3d] transition hover:bg-[#c8ff3d] hover:text-[#070806]"
                        >
                          <Download className="h-3 w-3" />
                          PDF
                        </a>
                      ) : (
                        <span className="text-[#6f776a]">—</span>
                      )}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : app._id)}
                        className="mr-1 rounded-lg p-1.5 text-[#8a9285] transition hover:bg-[#f4f4ee]/10 hover:text-[#c8ff3d]"
                        title="Toggle logs"
                      >
                        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(app._id)}
                        className="rounded-lg p-1.5 text-[#8a9285] transition hover:bg-[#ff4d4d]/15 hover:text-[#ff7676]"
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