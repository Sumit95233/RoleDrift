import { useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, ExternalLink, Loader2, MapPin, RefreshCw, Send } from "lucide-react";
import TiltCard from "./TiltCard.jsx";

const matchTone = (score) => {
  if (score >= 80) return "border-emerald-400/35 bg-emerald-500/15 text-emerald-300";
  if (score >= 60) return "border-indigo-400/35 bg-indigo-500/15 text-indigo-200";
  return "border-white/15 bg-white/[0.06] text-slate-300";
};

export default function JobFeed({
  jobs,
  loading,
  message,
  isSample,
  applyingJobId,
  onSearch,
  onApply,
}) {
  const [query, setQuery] = useState("Software Engineer");
  const [location, setLocation] = useState("");
  const [source, setSource] = useState("free");
  const [remoteOnly, setRemoteOnly] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ query, location, remoteOnly, source, refresh: true });
  };

  const fieldClass =
    "rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20";

  return (
    <section className="glass-panel rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Briefcase className="h-5 w-5 text-cyan-300" />
            Matched Job Feed
          </h2>
          <p className="text-xs text-slate-400">
            Free live feeds from Remotive, Arbeitnow, Jobicy &amp; Himalayas (zero API key required).
          </p>
        </div>
        {isSample ? (
          <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-200">
            Sample Preview
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            100% Free Live Feed
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mb-4 flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Role or keyword (e.g. React, Node, Python)"
          className={`min-w-[180px] flex-1 ${fieldClass}`}
        />
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Location (optional)"
          disabled={remoteOnly}
          className={`min-w-[130px] flex-1 disabled:opacity-45 ${fieldClass}`}
        />
        <select
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className={fieldClass}
        >
          <option value="free" className="bg-slate-900">All Free Sources</option>
          <option value="remotive" className="bg-slate-900">Remotive (Free)</option>
          <option value="arbeitnow" className="bg-slate-900">Arbeitnow (Free)</option>
          <option value="jobicy" className="bg-slate-900">Jobicy (Free)</option>
          <option value="himalayas" className="bg-slate-900">Himalayas (Free)</option>
          <option value="rapidapi" className="bg-slate-900">RapidAPI (Optional Key)</option>
          <option value="adzuna" className="bg-slate-900">Adzuna (Optional Key)</option>
        </select>
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={remoteOnly}
            onChange={(e) => setRemoteOnly(e.target.checked)}
            className="accent-cyan-400"
          />
          Remote
        </label>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Fetch
        </button>
      </form>

      {message && (
        <p className="mb-4 rounded-xl border border-white/[0.08] bg-slate-950/60 px-3.5 py-2 text-xs text-slate-300">
          {message}
        </p>
      )}

      {loading && jobs.length === 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-400">
          No jobs found yet. Try another keyword or click Fetch.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((job, idx) => {
            const isApplying = applyingJobId === job.externalJobId;
            return (
              <motion.div
                key={job.externalJobId}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: Math.min(idx * 0.04, 0.28) }}
              >
                <TiltCard maxTilt={2.5} glowColor="rgba(34, 211, 238, 0.16)" className="h-full p-4">
                  <div className="flex h-full flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold leading-snug text-white">{job.title}</h3>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                            <span className="font-medium text-slate-200">{job.company}</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-cyan-400" />
                              {job.location}
                            </span>
                            {job.salary && <span className="text-emerald-300">{job.salary}</span>}
                          </div>
                        </div>
                        <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${matchTone(job.matchScore)}`}>
                          {job.matchScore}%
                        </span>
                      </div>

                      {job.tags?.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[10px] uppercase text-indigo-200">
                            {job.source}
                          </span>
                          {job.tags.slice(0, 4).map((tag) => (
                            <span key={tag} className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-300">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {job.description && (
                        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                          {job.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={isApplying}
                        onClick={() => onApply(job)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:scale-[1.03] active:scale-[0.98] disabled:opacity-50"
                      >
                        {isApplying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                        {isApplying ? "Applying..." : "Boost & Auto-Apply"}
                      </button>
                      {job.applyUrl && (
                        <a
                          href={job.applyUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.1]"
                        >
                          Open
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}