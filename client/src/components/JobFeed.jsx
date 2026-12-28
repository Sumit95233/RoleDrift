import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Globe2,
  Loader2,
  MapPin,
  Radar,
  Radio,
  RefreshCw,
  Send,
} from "lucide-react";
import TiltCard from "./TiltCard.jsx";

const ROLE_PRESETS = [
  { label: "ALL", value: "" },
  { label: "DATA ANALYST", value: "Data Analyst" },
  { label: "FULL STACK", value: "Full Stack" },
  { label: "REACT", value: "React" },
  { label: "PYTHON", value: "Python" },
  { label: "AI / ML", value: "AI" },
  { label: "BACKEND", value: "Backend" },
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
  if (score >= 80) return "border-[#c8ff3d]/45 bg-[#c8ff3d]/15 text-[#c8ff3d]";
  if (score >= 60) return "border-[#ff9f1c]/40 bg-[#ff9f1c]/15 text-[#ffcb7d]";
  return "border-[#f4f4ee]/15 bg-[#f4f4ee]/[0.06] text-[#d5d8d0]";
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
  a.download = `jobpilot-radar-${new Date().toISOString().slice(0, 10)}.csv`;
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
    onSearch({ query, region, location, postedWithin, sort, source, remoteOnly, refresh: true, ...overrides });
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
      // Clipboard may be unavailable.
    }
  };

  const fieldClass =
    "rounded-xl border border-[#f4f4ee]/10 bg-[#070806]/85 px-3 py-2 text-xs sm:text-sm text-[#f4f4ee] placeholder:text-[#6f776a] transition focus:border-[#c8ff3d] focus:outline-none focus:ring-2 focus:ring-[#c8ff3d]/15";

  const sourceEntries = Object.entries(countsBySource || {});

  return (
    <section className="cockpit-panel hud-corners rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c8ff3d]">
            MOD_03 // LIVE SCANNER
          </span>
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#f4f4ee]">
            <Radar className="h-5 w-5 text-[#c8ff3d]" />
            Real-Time Job Radar
          </h2>
          <p className="text-xs text-[#8a9285]">
            7 zero-key live feeds: Direct Greenhouse/Lever ATS, RemoteOK, WWR RSS, Remotive, Jobicy, Himalayas &amp; Arbeitnow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLivePoll((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
              livePoll
                ? "border-[#c8ff3d] bg-[#c8ff3d]/15 text-[#c8ff3d]"
                : "border-[#f4f4ee]/12 bg-[#070806]/60 text-[#8a9285] hover:text-[#f4f4ee]"
            }`}
          >
            <Radio className={`h-3.5 w-3.5 ${livePoll ? "animate-pulse" : ""}`} />
            {livePoll ? "AUTO-SYNC 60S" : "AUTO-SYNC OFF"}
          </button>

          {jobs.length > 0 && (
            <button
              type="button"
              onClick={() => exportCsv(jobs)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#f4f4ee]/12 bg-[#070806]/60 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#f4f4ee] transition hover:border-[#ff9f1c]/50 hover:text-[#ff9f1c]"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
          )}

          {isSample ? (
            <span className="rounded-full border border-[#ff9f1c]/40 bg-[#ff9f1c]/15 px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#ff9f1c]">
              SAMPLE
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22e58b]/35 bg-[#22e58b]/10 px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#22e58b]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22e58b]" />
              LIVE FREE
            </span>
          )}
        </div>
      </div>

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
              className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider transition ${
                active
                  ? "border-[#c8ff3d] bg-[#c8ff3d] text-[#070806]"
                  : "border-[#f4f4ee]/10 bg-[#070806]/60 text-[#8a9285] hover:border-[#c8ff3d]/40 hover:text-[#f4f4ee]"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Role / skill (e.g. Data Analyst)"
          className={`lg:col-span-2 ${fieldClass}`}
        />

        <div className="relative flex items-center">
          <Globe2 className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#c8ff3d]" />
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
              <option key={opt.value} value={opt.value} className="bg-[#0e110c]">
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
            <option key={opt.value} value={opt.value} className="bg-[#0e110c]">
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#c8ff3d] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#070806] shadow-[0_8px_24px_-8px_rgba(200,255,61,0.5)] transition hover:scale-[1.02] hover:bg-[#d8ff70] active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          SCAN
        </button>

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
            <option key={opt.value} value={opt.value} className="bg-[#0e110c]">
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
          <option value="newest" className="bg-[#0e110c]">Sort: Newest First</option>
          <option value="match" className="bg-[#0e110c]">Sort: Best Match</option>
        </select>

        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#f4f4ee]/10 bg-[#070806]/80 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-[#a8b0a2]">
          <input
            type="checkbox"
            checked={remoteOnly}
            onChange={(e) => {
              const checked = e.target.checked;
              setRemoteOnly(checked);
              runSearch({ remoteOnly: checked });
            }}
            className="accent-[#c8ff3d]"
          />
          Remote Only
        </label>
      </form>

      <div className="mb-4 space-y-2">
        {message && (
          <p className="rounded-xl border border-[#f4f4ee]/[0.08] bg-[#070806]/70 px-3.5 py-2 font-mono text-[11px] text-[#a8b0a2]">
            {message}
          </p>
        )}
        {sourceEntries.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {sourceEntries.map(([src, cnt]) => (
              <span
                key={src}
                className="rounded border border-[#f4f4ee]/10 bg-[#070806]/70 px-2 py-0.5 font-mono text-[10px] uppercase text-[#8a9285]"
              >
                {src}: <strong className="text-[#c8ff3d]">{cnt}</strong>
              </span>
            ))}
          </div>
        )}
      </div>

      {loading && jobs.length === 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-2xl border border-[#f4f4ee]/[0.06] bg-[#f4f4ee]/[0.03]" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <p className="py-10 text-center font-mono text-xs uppercase tracking-wider text-[#8a9285]">
          NO TARGETS FOUND — SWITCH REGION TO WORLDWIDE OR CLICK SCAN.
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
                transition={{ duration: 0.25, delay: Math.min(idx * 0.02, 0.22) }}
              >
                <TiltCard maxTilt={2.2} glowColor="rgba(200, 255, 61, 0.12)" className="h-full p-4">
                  <div className="flex h-full flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                            {job.isNew && (
                              <span className="rounded bg-[#c8ff3d] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#070806]">
                                NEW
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8a9285]">
                              <Clock className="h-3 w-3 text-[#ff9f1c]" />
                              {job.postedAgo || "Recently"}
                            </span>
                            <span className="rounded border border-[#f4f4ee]/12 bg-[#070806]/70 px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#a8b0a2]">
                              {job.source}
                            </span>
                          </div>
                          <h3 className="text-sm font-semibold leading-snug text-[#f4f4ee]">{job.title}</h3>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#8a9285]">
                            <span className="font-medium text-[#f4f4ee]/85">{job.company}</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-[#ff9f1c]" />
                              {job.location}
                            </span>
                            {job.salary && <span className="font-mono text-[11px] text-[#22e58b]">{job.salary}</span>}
                          </div>
                        </div>
                        <span className={`shrink-0 rounded-lg border px-2 py-0.5 font-mono text-[11px] font-bold ${matchTone(job.matchScore)}`}>
                          {job.matchScore}%
                        </span>
                      </div>

                      {job.tags?.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {job.tags.slice(0, 4).map((tag) => (
                            <span key={tag} className="rounded border border-[#f4f4ee]/10 bg-[#070806]/60 px-2 py-0.5 font-mono text-[10px] text-[#a8b0a2]">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {job.description && (
                        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#8a9285]">
                          {job.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={isApplying}
                        onClick={() => onApply(job)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#c8ff3d] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#070806] transition hover:bg-[#d8ff70] active:scale-[0.98] disabled:opacity-50"
                      >
                        {isApplying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3 w-3" />}
                        {isApplying ? "WORKING..." : "BOOST & APPLY"}
                      </button>
                      {job.applyUrl && (
                        <>
                          <a
                            href={job.applyUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#f4f4ee]/12 bg-[#070806]/70 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#f4f4ee] transition hover:border-[#ff9f1c]/50 hover:text-[#ff9f1c]"
                          >
                            OPEN
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(job)}
                            className="inline-flex items-center rounded-lg border border-[#f4f4ee]/10 bg-[#070806]/60 px-2.5 py-1.5 text-xs text-[#8a9285] transition hover:text-[#c8ff3d]"
                            title="Copy job link"
                          >
                            {isCopied ? <Check className="h-3 w-3 text-[#c8ff3d]" /> : <Copy className="h-3 w-3" />}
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