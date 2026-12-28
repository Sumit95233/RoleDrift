import { useEffect, useState } from "react";
import { ArrowUpRight, Clock, MapPin, Radio } from "lucide-react";
import { fetchJobs } from "../services/api.js";

const FALLBACK_ROWS = [
  { externalJobId: "f1", title: "Senior Data Analyst", company: "MongoDB", location: "Gurugram", postedAgo: "LIVE", matchScore: 81, source: "ats" },
  { externalJobId: "f2", title: "Python Coding AI Trainer", company: "Code4AI", location: "Worldwide", postedAgo: "LIVE", matchScore: 78, source: "wwr" },
  { externalJobId: "f3", title: "Applied AI Engineer", company: "Databricks", location: "Remote", postedAgo: "LIVE", matchScore: 76, source: "ats" },
];

export default function LivePulsePreview({ onOpenWorkspace }) {
  const [rows, setRows] = useState(FALLBACK_ROWS);
  const [isReal, setIsReal] = useState(false);

  useEffect(() => {
    let active = true;
    fetchJobs({ sort: "match", region: "all" })
      .then((data) => {
        if (!active || !Array.isArray(data?.jobs) || data.jobs.length === 0) return;
        setRows(data.jobs.slice(0, 4));
        setIsReal(!data.isSample);
      })
      .catch(() => {
        // Keep clean fallback preview if backend is offline.
      });
    return () => { active = false; };
  }, []);

  return (
    <div className="plasma-panel plasma-corners flex h-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#10f5a0]">
            Live Signal Intercept
          </p>
          <h3 className="mt-0.5 text-base font-bold text-white sm:text-lg">
            Real listings matched against your profile right now
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10f5a0]/40 bg-[#10f5a0]/12 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#10f5a0]">
          <Radio className="h-3 w-3 animate-pulse" />
          {isReal ? "Live Feed" : "Preview"}
        </span>
      </div>

      <div className="divide-y divide-[#ff2a4a]/15 rounded-xl border border-[#ff2a4a]/20 bg-[#080204]/80">
        {rows.map((job) => (
          <button
            key={job.externalJobId}
            type="button"
            onClick={() => onOpenWorkspace(job.title)}
            className="group flex w-full min-w-0 items-center justify-between gap-2.5 px-3 py-3 text-left transition hover:bg-[#ff1738]/[0.07] sm:gap-3 sm:px-4 sm:py-3.5"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate text-sm font-semibold text-white transition group-hover:text-[#ff937d]">
                  {job.title}
                </span>
                <span className="rounded border border-[#ff2a4a]/25 bg-[#18060c] px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#c4a2a8]">
                  {job.source}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px] text-[#9a7c82]">
                <span className="text-[#e6cbd0]">{job.company}</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-[#ff5e3a]" />
                  {job.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {job.postedAgo || "Recent"}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <span className="rounded-full border border-[#10f5a0]/45 bg-[#10f5a0]/12 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#10f5a0]">
                {job.matchScore}%
              </span>
              <ArrowUpRight className="h-4 w-4 text-[#9a7c82] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}