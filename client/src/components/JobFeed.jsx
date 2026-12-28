import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Globe2,
  Loader2,
  MapPin,
  Radar,
  Radio,
  RefreshCw,
  Search,
  Send,
  Sparkles,
} from "lucide-react";
import { safeExternalUrl } from "../services/api.js";
import JobDetailModal from "./JobDetailModal.jsx";
import TiltCard from "./TiltCard.jsx";

const ROLE_PRESETS = [
  { label: "ALL", value: "" },
  { label: "DATA ANALYST", value: "Data Analyst" },
  { label: "FULL STACK", value: "Full Stack" },
  { label: "REACT", value: "React" },
  { label: "PYTHON", value: "Python" },
  { label: "AI / ML", value: "AI" },
  { label: "BACKEND", value: "Backend" },
  { label: "DEVOPS", value: "DevOps" },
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
  if (score >= 76) return "border-[#10f5a0]/50 bg-[#10f5a0]/12 text-[#10f5a0] shadow-[0_0_14px_-6px_#10f5a0]";
  if (score >= 58) return "border-[#ff9d2e]/50 bg-[#ff9d2e]/12 text-[#ffbd6b]";
  return "border-[#ff2a4a]/35 bg-[#ff1e3c]/12 text-[#ff8570]";
};

const exportCsv = (jobs = []) => {
  if (!jobs.length) return;
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["Title", "Company", "Location", "Remote", "Posted", "Match %", "Matched Skills", "Source", "Salary", "Apply URL"];
  const rows = jobs.map((j) =>
    [j.title, j.company, j.location, j.remote ? "Yes" : "No", j.postedAgo || j.postedAt, j.matchScore, (j.matchedSkills || []).join("; "), j.source, j.salary, j.applyUrl]
      .map(escape)
      .join(",")
  );
  const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `roledrift-jobs-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

export default function JobFeed({
  jobs,
  loading,
  message,
  isSample,
  relaxedFilters = [],
  countsBySource,
  syncedAt,
  applyingJobId,
  savingJobId,
  trackedMap = {},
  defaultQuery = "",
  defaultRemoteOnly = false,
  onSearch,
  onApply,
  onSave,
  onTailor,
}) {
  const [query, setQuery] = useState(defaultQuery);
  const [region, setRegion] = useState("all");
  const [location, setLocation] = useState("");
  const [postedWithin, setPostedWithin] = useState("any");
  const [sort, setSort] = useState("newest");
  const [source, setSource] = useState("free");
  const [remoteOnly, setRemoteOnly] = useState(Boolean(defaultRemoteOnly));
  const [minMatch, setMinMatch] = useState(0);
  const [localFilter, setLocalFilter] = useState("");
  const [visibleCount, setVisibleCount] = useState(15);
  const [livePoll, setLivePoll] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [activeJob, setActiveJob] = useState(null);

  useEffect(() => { if (defaultQuery && !query) setQuery(defaultQuery); }, [defaultQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  const runSearch = (overrides = {}, forceRefresh = false) => {
    setVisibleCount(15);
    onSearch({ query, region, location, postedWithin, sort, source, remoteOnly, minMatch, refresh: forceRefresh, ...overrides });
  };

  useEffect(() => {
    if (!livePoll) return undefined;
    const id = setInterval(() => {
      if (!loading) {
        onSearch({ query, region, location, postedWithin, sort, source, remoteOnly, minMatch, refresh: true });
      }
    }, 60000);
    return () => clearInterval(id);
  }, [livePoll, loading, query, region, location, postedWithin, sort, source, remoteOnly, minMatch, onSearch]);

  const filteredJobs = useMemo(() => {
    const q = localFilter.trim().toLowerCase();
    return jobs.filter((j) => {
      if (minMatch > 0 && (j.matchScore || 0) < minMatch) return false;
      if (!q) return true;
      const hay = `${j.title} ${j.company} ${j.location} ${(j.tags || []).join(" ")} ${(j.matchedSkills || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [jobs, localFilter, minMatch]);

  const displayedJobs = filteredJobs.slice(0, visibleCount);
  const sourceEntries = Object.entries(countsBySource || {});

  const handleCopy = async (job) => {
    const safeUrl = safeExternalUrl(job.applyUrl);
    if (!safeUrl) return;
    try {
      await navigator.clipboard.writeText(safeUrl);
      setCopiedId(job.externalJobId);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard may be unavailable.
    }
  };

  const syncedLabel = syncedAt
    ? new Date(syncedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "";

  return (
    <section className="plasma-panel plasma-corners min-w-0 overflow-hidden rounded-2xl p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5e3a]">
            MOD_03 // LIVE SCANNER
          </p>
          <h2 className="mt-0.5 flex items-center gap-2 font-display text-xl font-bold tracking-tight text-white">
            <Radar className="h-5 w-5 text-[#ff2a4a]" />
            Real-Time Job Radar
          </h2>
          <p className="mt-0.5 text-xs text-[#c4a2a8]">
            7 zero-key live feeds: Greenhouse/Lever ATS, RemoteOK, WWR RSS, Remotive, Jobicy, Himalayas &amp; Arbeitnow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLivePoll((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
              livePoll
                ? "border-[#ff2a4a] bg-[#ff1e3c]/20 text-[#ff8570] shadow-[0_0_16px_-4px_#ff2a4a]"
                : "border-[#ff2a4a]/25 bg-[#0a0305]/70 text-[#c4a2a8] hover:text-white"
            }`}
          >
            <Radio className={`h-3.5 w-3.5 ${livePoll ? "animate-pulse" : ""}`} />
            {livePoll ? "Auto-sync 60s" : "Auto-sync off"}
          </button>

          {filteredJobs.length > 0 && (
            <button
              type="button"
              onClick={() => exportCsv(filteredJobs)}
              className="plasma-btn-secondary inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
          )}

          {isSample ? (
            <span className="rounded-full border border-[#ff9d2e]/45 bg-[#ff9d2e]/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#ffbd6b]">
              Sample
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10f5a0]/40 bg-[#10f5a0]/12 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#10f5a0] shadow-[0_0_14px_-6px_#10f5a0]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10f5a0]" />
              LIVE{syncedLabel ? ` · ${syncedLabel}` : ""}
            </span>
          )}
        </div>
      </div>

      <div className="no-scrollbar mb-3 flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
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
              className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider transition ${
                active
                  ? "border-[#ff5e3a] bg-gradient-to-r from-[#ff1e3c] to-[#ff5e3a] text-white shadow-[0_0_16px_-4px_rgba(255,30,60,0.75)]"
                  : "border-[#ff2a4a]/20 bg-[#0b0306]/70 text-[#c4a2a8] hover:border-[#ff5e3a]/55 hover:text-white"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch({}, true);
        }}
        className="mb-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Role or skill (e.g. Data Analyst)"
          aria-label="Job search query"
          className="paper-input lg:col-span-2"
        />

        <div className="relative flex items-center">
          <Globe2 className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#ff5e3a]" />
          <select
            value={region}
            onChange={(e) => {
              const val = e.target.value;
              setRegion(val);
              runSearch({ region: val });
            }}
            aria-label="Country or region"
            className="paper-input pl-8"
          >
            {REGION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City / State (e.g. Bengaluru, UP)"
          aria-label="City or state filter"
          className="paper-input"
        />

        <select
          value={postedWithin}
          onChange={(e) => {
            const val = e.target.value;
            setPostedWithin(val);
            runSearch({ postedWithin: val });
          }}
          aria-label="Posting freshness window"
          className="paper-input"
        >
          {FRESHNESS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <button
          type="submit"
          disabled={loading}
          className="plasma-btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          SCAN
        </button>

        <select
          value={source}
          onChange={(e) => {
            const val = e.target.value;
            setSource(val);
            runSearch({ source: val });
          }}
          aria-label="Job feed source"
          className="paper-input lg:col-span-2"
        >
          {SOURCE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => {
            const val = e.target.value;
            setSort(val);
            runSearch({ sort: val });
          }}
          aria-label="Sort jobs"
          className="paper-input"
        >
          <option value="newest">Sort: Newest first</option>
          <option value="match">Sort: Best match</option>
        </select>

        <select
          value={minMatch}
          onChange={(e) => setMinMatch(Number(e.target.value))}
          aria-label="Minimum match score"
          className="paper-input"
        >
          <option value={0}>Match: Any %</option>
          <option value={50}>Match: 50%+</option>
          <option value={65}>Match: 65%+</option>
          <option value={80}>Match: 80%+</option>
        </select>

        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#ff2a4a]/24 bg-[#080305]/82 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-[#d4b8bc]">
          <input
            type="checkbox"
            checked={remoteOnly}
            onChange={(e) => {
              const checked = e.target.checked;
              setRemoteOnly(checked);
              runSearch({ remoteOnly: checked });
            }}
            className="h-3.5 w-3.5 accent-[#ff2a4a]"
          />
          Remote only
        </label>

        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#9a7c82]" />
          <input
            type="text"
            value={localFilter}
            onChange={(e) => setLocalFilter(e.target.value)}
            placeholder="Filter loaded…"
            aria-label="Filter loaded jobs"
            className="paper-input pl-8"
          />
        </div>
      </form>

      <div className="mb-4 space-y-2">
        {message && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 font-mono text-[11px] ${
              relaxedFilters.length > 0 || isSample
                ? "border-[#ff9d2e]/40 bg-[#ff9d2e]/10 text-[#ffd8a8]"
                : "border-[#ff2a4a]/20 bg-[#0a0305]/75 text-[#d4b8bc]"
            }`}
          >
            <span>{message}</span>
            {relaxedFilters.length > 0 && (
              <span className="rounded-full border border-[#ff9d2e]/40 bg-[#201005] px-2 py-0.5 text-[10px] font-bold">
                Widened: {relaxedFilters.join(", ")}
              </span>
            )}
          </div>
        )}
        {sourceEntries.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {sourceEntries.map(([src, cnt]) => (
              <span key={src} className="rounded border border-[#ff2a4a]/20 bg-[#0c0306]/80 px-2 py-0.5 font-mono text-[10px] uppercase text-[#c4a2a8]">
                {src}: <strong className="text-[#ff6a55]">{cnt}</strong>
              </span>
            ))}
            <span className="ml-auto font-mono text-[10px] text-[#9a7c82]">
              SHOWING {displayedJobs.length} / {filteredJobs.length}
            </span>
          </div>
        )}
      </div>

      {loading && jobs.length === 0 ? (
        <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-2xl border border-[#ff2a4a]/15 bg-[#ff1e3c]/[0.05]" />
          ))}
        </div>
      ) : displayedJobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#ff2a4a]/30 bg-[#090305]/60 px-6 py-12 text-center">
          <p className="font-mono text-xs text-[#e6cbd0]">
            No exact openings found for{" "}
            <strong className="text-white">{REGION_OPTIONS.find((o) => o.value === region)?.label || region}</strong>
            {location.trim() ? <> &middot; <strong className="text-[#ff8570]">{location.trim()}</strong></> : null}.
          </p>
          <p className="mt-1 font-mono text-[10px] text-[#9a7c82]">
            Strict country/state filter active &mdash; foreign &amp; generic worldwide jobs are hidden.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {location.trim() && (
              <button
                type="button"
                onClick={() => {
                  setLocation("");
                  runSearch({ location: "" });
                }}
                className="plasma-btn-secondary rounded-lg px-3 py-1.5 font-mono text-[10px] font-bold uppercase"
              >
                Clear City / State
              </button>
            )}
            {region !== "all" && (
              <button
                type="button"
                onClick={() => {
                  setRegion("all");
                  setLocation("");
                  runSearch({ region: "all", location: "" });
                }}
                className="plasma-btn-primary rounded-lg px-3 py-1.5 font-mono text-[10px] font-bold uppercase"
              >
                Show Worldwide
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {displayedJobs.map((job, idx) => {
              const isApplying = applyingJobId === job.externalJobId;
              const isSaving = savingJobId === job.externalJobId;
              const isCopied = copiedId === job.externalJobId;
              const trackedStatus = trackedMap[job.externalJobId];
              const applyHref = safeExternalUrl(job.applyUrl);

              return (
                <motion.div
                  key={job.externalJobId}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: Math.min(idx * 0.015, 0.16) }}
                >
                  <TiltCard maxTilt={2.6} className="h-full p-3.5 sm:p-4">
                    <div className="flex h-full flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="min-w-0">
                            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                              {job.isNew && (
                                <span className="rounded bg-gradient-to-r from-[#ff1e3c] to-[#ff5e3a] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white shadow-[0_0_10px_rgba(255,30,60,0.6)]">
                                  New
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#9a7c82]">
                                <Clock className="h-3 w-3 text-[#ff5e3a]" />
                                {job.postedAgo || "Recently"}
                              </span>
                              <span className="rounded border border-[#ff2a4a]/22 bg-[#16060b] px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#c4a2a8]">
                                {job.source}
                              </span>
                              {trackedStatus && (
                                <span className="rounded-full border border-[#38d9ff]/40 bg-[#38d9ff]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#7ce8ff]">
                                  {trackedStatus.replaceAll("_", " ")}
                                </span>
                              )}
                            </div>
                            <h3 className="text-[14px] font-semibold leading-snug text-white">{job.title}</h3>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#c4a2a8]">
                              <span className="font-semibold text-[#fff5f5]">{job.company}</span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-[#ff5e3a]" />
                                {job.location}
                              </span>
                              {job.salary && <span className="font-mono text-[11px] font-semibold text-[#10f5a0]">{job.salary}</span>}
                            </div>
                          </div>
                          <span className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold ${matchTone(job.matchScore)}`}>
                            {job.matchScore}%
                          </span>
                        </div>

                        {(job.matchedSkills?.length > 0 || job.tags?.length > 0) && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {(job.matchedSkills || []).slice(0, 3).map((skill) => (
                              <span key={`m-${skill}`} className="rounded border border-[#10f5a0]/30 bg-[#10f5a0]/10 px-2 py-0.5 font-mono text-[10px] text-[#9fffe0]">
                                {skill}
                              </span>
                            ))}
                            {(job.tags || [])
                              .filter((t) => !(job.matchedSkills || []).some((m) => m.toLowerCase() === t.toLowerCase()))
                              .slice(0, 2)
                              .map((tag) => (
                                <span key={`t-${tag}`} className="rounded border border-[#ff2a4a]/20 bg-[#140509]/80 px-2 py-0.5 font-mono text-[10px] text-[#c4a2a8]">
                                  {tag}
                                </span>
                              ))}
                          </div>
                        )}

                        {job.description && (
                          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#b4949a]">{job.description}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 border-t border-[#ff2a4a]/15 pt-3">
                        <button
                          type="button"
                          disabled={isApplying}
                          onClick={() => onApply(job)}
                          className="plasma-btn-primary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider disabled:opacity-50"
                        >
                          {isApplying ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                          {isApplying ? "Working…" : "Boost & Apply"}
                        </button>

                        <button
                          type="button"
                          onClick={() => onTailor(job)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#10f5a0]/35 bg-[#10f5a0]/10 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase text-[#10f5a0] transition hover:bg-[#10f5a0]/20"
                        >
                          <Sparkles className="h-3 w-3" />
                          Tailor
                        </button>

                        <button
                          type="button"
                          disabled={isSaving || Boolean(trackedStatus)}
                          onClick={() => onSave(job)}
                          className="plasma-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase disabled:opacity-55"
                        >
                          {isSaving ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : trackedStatus ? (
                            <BookmarkCheck className="h-3 w-3 text-[#10f5a0]" />
                          ) : (
                            <Bookmark className="h-3 w-3" />
                          )}
                          {trackedStatus ? "Saved" : "Track"}
                        </button>

                        <div className="ml-auto flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setActiveJob(job)}
                            aria-label={`View details for ${job.title}`}
                            className="rounded-lg p-1.5 text-[#c4a2a8] transition hover:bg-[#ff2a4a]/20 hover:text-white"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          {applyHref && (
                            <>
                              <a
                                href={applyHref}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`Open ${job.title} externally`}
                                className="rounded-lg p-1.5 text-[#c4a2a8] transition hover:bg-[#ff2a4a]/20 hover:text-white"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() => handleCopy(job)}
                                aria-label="Copy apply link"
                                className="rounded-lg p-1.5 text-[#c4a2a8] transition hover:bg-[#ff2a4a]/20 hover:text-white"
                              >
                                {isCopied ? <Check className="h-3.5 w-3.5 text-[#10f5a0]" /> : <Copy className="h-3.5 w-3.5" />}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>

          {filteredJobs.length > visibleCount && (
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + 15)}
                className="plasma-btn-secondary rounded-xl px-4 py-2 font-mono text-[11px] font-bold uppercase"
              >
                Load 15 more ({filteredJobs.length - visibleCount} left)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredJobs.length)}
                className="px-3 py-2 font-mono text-[11px] font-semibold uppercase text-[#c4a2a8] hover:text-white"
              >
                Show all
              </button>
            </div>
          )}
        </>
      )}

      <JobDetailModal job={activeJob} onClose={() => setActiveJob(null)} onTailor={onTailor} />
    </section>
  );
}