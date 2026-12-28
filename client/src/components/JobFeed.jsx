import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Globe2,
  Loader2,
  MapPin,
  Radio,
  RefreshCw,
  Send,
} from "lucide-react";
import TiltCard from "./TiltCard.jsx";

const ROLE_PRESETS = [
  { label: "All Roles", value: "" },
  { label: "Data Analyst", value: "Data Analyst" },
  { label: "Full Stack", value: "Full Stack" },
  { label: "React", value: "React" },
  { label: "Python", value: "Python" },
  { label: "AI / ML", value: "AI" },
  { label: "Backend", value: "Backend" },
];

const REGION_OPTIONS = [
  { value: "all", label: "Worldwide (All)" },
  { value: "india", label: "India (IN)" },
  { value: "usa", label: "United States (US)" },
  { value: "uk", label: "United Kingdom (UK)" },
  { value: "canada", label: "Canada (CA)" },
  { value: "germany", label: "Germany (DE)" },
  { value: "europe", label: "Europe (EU/EMEA)" },
  { value: "apac", label: "APAC (Asia-Pacific)" },
  { value: "australia", label: "Australia (AU)" },
  { value: "singapore", label: "Singapore (SG)" },
  { value: "uae", label: "UAE / Middle East" },
  { value: "remote_global", label: "Remote Worldwide" },
];

const FRESHNESS_OPTIONS = [
  { value: "any", label: "Any time" },
  { value: "1h", label: "Last 1 hour" },
  { value: "6h", label: "Last 6 hours" },
  { value: "24h", label: "Last 24 hours" },
  { value: "3d", label: "Last 3 days" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
];

const SOURCE_OPTIONS = [
  { value: "free", label: "All 7 Free Live Feeds" },
  { value: "ats", label: "Direct ATS (Greenhouse/Lever)" },
  { value: "remoteok", label: "RemoteOK (Live JSON)" },
  { value: "wwr", label: "WeWorkRemotely (RSS)" },
  { value: "remotive", label: "Remotive (Free API)" },
  { value: "jobicy", label: "Jobicy (Geo API)" },
  { value: "himalayas", label: "Himalayas (Free API)" },
  { value: "arbeitnow", label: "Arbeitnow (ATS API)" },
  { value: "rapidapi", label: "RapidAPI (Optional Key)" },
  { value: "adzuna", label: "Adzuna (Optional Key)" },
];

const matchTone = (score) => {
  if (score >= 80) return "border-emerald-400/35 bg-emerald-500/15 text-emerald-300";
  if (score >= 60) return "border-indigo-400/35 bg-indigo-500/15 text-indigo-200";
  return "border-white/15 bg-white/[0.06] text-slate-300";
};

const exportCsv = (jobs = []) => {
  if (!jobs.length) return;
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["Title", "Company", "Location", "Remote", "Posted", "Match %", "Source", "Salary", "Apply URL"];
  const rows = jobs.map((j) =>
    [j.title, j.company, j.location, j.remote ? "Yes" : "No", j.postedAgo || j.postedAt, j.matchScore, j.source, j.salary, j.applyUrl]
      .map(escape)
      .join(",")
  );
  const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `jobpilot-jobs-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

export default function JobFeed({
  jobs,
  loading,
  message,
  isSample,
  countsBySource,
  applyingJobId,
  onSearch,
  onApply,
}) {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("all");
  const [location, setLocation] = useState("");
  const [postedWithin, setPostedWithin] = useState("any");
  const [sort, setSort] = useState("newest");
  const [source, setSource] = useState("free");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [livePoll, setLivePoll] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const runSearch = (overrides = {}) => {
    onSearch({
      query,
      region,
      location,
      postedWithin,
      sort,
      source,
      remoteOnly,
      refresh: true,
      ...overrides,
    });
  };

  useEffect(() => {
    if (!livePoll) return undefined;
    const id = setInterval(() => {
      onSearch({ query, region, location, postedWithin, sort, source, remoteOnly, refresh: true });
    }, 60000);
    return () => clearInterval(id);
  }, [livePoll, query, region, location, postedWithin, sort, source, remoteOnly, onSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch();
  };

  const handleCopy = async (job) => {
    if (!job.applyUrl) return;
    try {
      await navigator.clipboard.writeText(job.applyUrl);
      setCopiedId(job.externalJobId);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard may be blocked on insecure origins.
    }
  };

  const fieldClass =
    "rounded-xl border border-white/10 bg-slate-950/75 px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20";

  const sourceEntries = Object.entries(countsBySource || {});

  return (
    <section className="glass-panel rounded-2xl p-5 sm:p-6">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Briefcase className="h-5 w-5 text-cyan-300" />
            Real-Time Job Radar
          </h2>
          <p className="text-xs text-slate-400">
            7 zero-key live feeds: Direct Greenhouse/Lever ATS, RemoteOK, WeWorkRemotely RSS, Remotive, Jobicy, Himalayas &amp; Arbeitnow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLivePoll((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
              livePoll
                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20"
            }`}
          >
            <Radio className={`h-3.5 w-3.5 ${livePoll ? "animate-pulse text-emerald-400" : ""}`} />
            {livePoll ? "Live Auto-Sync (60s)" : "Auto-Sync Off"}
          </button>

          {jobs.length > 0 && (
            <button
              type="button"
              onClick={() => exportCsv(jobs)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-200 transition hover:bg-white/[0.1]"
            >
              <Download className="h-3.5 w-3.5 text-cyan-300" />
              Export CSV
            </button>
          )}

          {isSample ? (
            <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-200">
              Sample Preview
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              100% Free Live
            </span>
          )}
        </div>
      </div>

      {/* Role preset chips */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {ROLE_PRESETS.map((preset) => {
          const active = query.toLowerCase() === preset.value.toLowerCase();
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setQuery(preset.value);
                runSearch({ query: preset.value });
              }}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                active
                  ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200"
                  : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Filter Form */}
      <form onSubmit={handleSubmit} className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Role / skill (e.g. Data Analyst)"
          className={`lg:col-span-2 ${fieldClass}`}
        />

        <div className="relative flex items-center">
          <Globe2 className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-cyan-300" />
          <select
            value={region}
            onChange={(e) => {
              const val = e.target.value;
              setRegion(val);
              runSearch({ region: val });
            }}
            className={`w-full pl-8 ${fieldClass}`}
          >
            {REGION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-slate-900">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City / State (optional)"
          className={fieldClass}
        />

        <select
          value={postedWithin}
          onChange={(e) => {
            const val = e.target.value;
            setPostedWithin(val);
            runSearch({ postedWithin: val });
          }}
          className={fieldClass}
        >
          {FRESHNESS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-slate-900">
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Scan Live
        </button>

        {/* Secondary filter row */}
        <select
          value={source}
          onChange={(e) => {
            const val = e.target.value;
            setSource(val);
            runSearch({ source: val });
          }}
          className={`lg:col-span-2 ${fieldClass}`}
        >
          {SOURCE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-slate-900">
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => {
            const val = e.target.value;
            setSort(val);
            runSearch({ sort: val });
          }}
          className={fieldClass}
        >
          <option value="newest" className="bg-slate-900">Sort: Newest First</option>
          <option value="match" className="bg-slate-900">Sort: Best Match</option>
        </select>

        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={remoteOnly}
            onChange={(e) => {
              const checked = e.target.checked;
              setRemoteOnly(checked);
              runSearch({ remoteOnly: checked });
            }}
            className="accent-cyan-400"
          />
          Remote Only
        </label>
      </form>

      {/* Status + Live source counts */}
      <div className="mb-4 space-y-2">
        {message && (
          <p className="rounded-xl border border-white/[0.08] bg-slate-950/60 px-3.5 py-2 text-xs text-slate-300">
            {message}
          </p>
        )}
        {sourceEntries.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {sourceEntries.map(([src, cnt]) => (
              <span
                key={src}
                className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] uppercase text-slate-300"
              >
                {src}: <strong className="text-cyan-300">{cnt}</strong>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Job Cards */}
      {loading && jobs.length === 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-400">
          No jobs matched right now. Try switching Region to Worldwide or clicking Scan Live.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((job, idx) => {
            const isApplying = applyingJobId === job.externalJobId;
            const isCopied = copiedId === job.externalJobId;
            return (
              <motion.div
                key={job.externalJobId}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.025, 0.25) }}
              >
                <TiltCard maxTilt={2.5} glowColor="rgba(34, 211, 238, 0.16)" className="h-full p-4">
                  <div className="flex h-full flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="mb-1 flex flex-wrap items-center gap-1.5">
                            {job.isNew && (
                              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-500/30">
                                NEW
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
                              <Clock className="h-3 w-3 text-cyan-400" />
                              {job.postedAgo || "Recently"}
                            </span>
                            <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[9px] uppercase text-indigo-200">
                              {job.source}
                            </span>
                          </div>
                          <h3 className="text-sm font-semibold leading-snug text-white">{job.title}</h3>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                            <span className="font-medium text-slate-200">{job.company}</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-cyan-400" />
                              {job.location}
                            </span>
                            {job.salary && <span className="font-medium text-emerald-300">{job.salary}</span>}
                          </div>
                        </div>
                        <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${matchTone(job.matchScore)}`}>
                          {job.matchScore}%
                        </span>
                      </div>

                      {job.tags?.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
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
                        <>
                          <a
                            href={job.applyUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.1]"
                          >
                            Apply
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(job)}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-white/[0.08]"
                            title="Copy job link"
                          >
                            {isCopied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                          </button>
                        </>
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