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
  Radio,
  RefreshCw,
  Search,
  Send,
  Sparkles,
} from "lucide-react";
import { safeExternalUrl } from "../services/api.js";
import JobDetailModal from "./JobDetailModal.jsx";

const ROLE_PRESETS = [
  { label: "All", value: "" },
  { label: "Data Analyst", value: "Data Analyst" },
  { label: "Full Stack", value: "Full Stack" },
  { label: "React", value: "React" },
  { label: "Python", value: "Python" },
  { label: "AI / ML", value: "AI" },
  { label: "Backend", value: "Backend" },
  { label: "DevOps", value: "DevOps" },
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
  if (score >= 78) return "bg-[#eef7f1] text-[#166534] ring-[#cce4d4]";
  if (score >= 58) return "bg-[#fef6ec] text-[#b45309] ring-[#f2dfc6]";
  return "bg-[#f3f2ee] text-[#5c5b56] ring-[#e6e4de]";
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
  a.download = `jobpilot-jobs-${new Date().toISOString().slice(0, 10)}.csv`;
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
  const [visibleCount, setVisibleCount] = useState(12);
  const [livePoll, setLivePoll] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [activeJob, setActiveJob] = useState(null);

  const runSearch = (overrides = {}, forceRefresh = false) => {
    setVisibleCount(12);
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
    <section className="paper-card rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#166534]">
            Step 03 &middot; Live Job Radar
          </p>
          <h2 className="mt-0.5 font-display text-xl font-bold tracking-tight text-[#141413]">
            Fresh Openings Across 7 Free Feeds
          </h2>
          <p className="mt-0.5 text-xs text-[#5c5b56]">
            Direct Greenhouse &amp; Lever boards, RemoteOK, WeWorkRemotely RSS, Remotive, Jobicy, Himalayas &amp; Arbeitnow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLivePoll((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
              livePoll
                ? "border-[#cce4d4] bg-[#eef7f1] text-[#166534]"
                : "border-[#e6e4de] bg-white text-[#5c5b56] hover:text-[#141413]"
            }`}
          >
            <Radio className={`h-3.5 w-3.5 ${livePoll ? "animate-pulse" : ""}`} />
            {livePoll ? "Auto-sync 60s" : "Auto-sync off"}
          </button>

          {filteredJobs.length > 0 && (
            <button
              type="button"
              onClick={() => exportCsv(filteredJobs)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e4de] bg-white px-3 py-1 text-[11px] font-medium text-[#141413] transition hover:bg-[#f3f2ee]"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
          )}

          {isSample ? (
            <span className="rounded-full bg-[#fef6ec] px-2.5 py-1 text-[11px] font-semibold text-[#b45309] ring-1 ring-[#f2dfc6]">
              Sample fallback
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef7f1] px-2.5 py-1 text-[11px] font-semibold text-[#166534] ring-1 ring-[#cce4d4]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#166534]" />
              Live{syncedLabel ? ` · ${syncedLabel}` : ""}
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
              className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                active
                  ? "border-[#141413] bg-[#141413] text-white"
                  : "border-[#e6e4de] bg-[#fafaf8] text-[#5c5b56] hover:border-[#cfccc3] hover:text-[#141413]"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Filter form */}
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
          <Globe2 className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#166534]" />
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
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City / State"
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
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#141413] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2a2a28] disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          Refresh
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
            <option key={opt.value} value={opt.value}>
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

        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#dcd9d0] bg-[#fafaf8] px-3 py-2 text-xs font-medium text-[#5c5b56]">
          <input
            type="checkbox"
            checked={remoteOnly}
            onChange={(e) => {
              const checked = e.target.checked;
              setRemoteOnly(checked);
              runSearch({ remoteOnly: checked });
            }}
            className="h-3.5 w-3.5 rounded accent-[#166534]"
          />
          Remote only
        </label>

        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#84827c]" />
          <input
            type="text"
            value={localFilter}
            onChange={(e) => setLocalFilter(e.target.value)}
            placeholder="Filter results…"
            aria-label="Filter loaded jobs"
            className="paper-input pl-8"
          />
        </div>
      </form>

      {/* Status & source counters */}
      <div className="mb-4 space-y-2">
        {message && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs ${
              relaxedFilters.length > 0 || isSample
                ? "border-[#f2dfc6] bg-[#fdf8f2] text-[#92400e]"
                : "border-[#e6e4de] bg-[#fafaf8] text-[#5c5b56]"
            }`}
          >
            <span>{message}</span>
            {relaxedFilters.length > 0 && (
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold ring-1 ring-[#eed8bc]">
                Widened: {relaxedFilters.join(", ")}
              </span>
            )}
          </div>
        )}
        {sourceEntries.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {sourceEntries.map(([src, cnt]) => (
              <span
                key={src}
                className="rounded-md border border-[#e6e4de] bg-[#fafaf8] px-2 py-0.5 font-mono text-[10px] uppercase text-[#5c5b56]"
              >
                {src}: <strong className="text-[#141413]">{cnt}</strong>
              </span>
            ))}
            <span className="ml-auto text-[11px] text-[#84827c]">
              Showing {displayedJobs.length} of {filteredJobs.length}
            </span>
          </div>
        )}
      </div>

      {/* Cards */}
      {loading && jobs.length === 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-2xl border border-[#e6e4de] bg-[#f3f2ee]/70" />
          ))}
        </div>
      ) : displayedJobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d4d1c9] bg-[#fafaf8] py-12 text-center">
          <p className="text-sm font-medium text-[#141413]">No roles match those filters.</p>
          <p className="mt-1 text-xs text-[#84827c]">
            Try lowering Min Match %, clearing the quick filter, or switching Region to Worldwide.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-3.5 md:grid-cols-2">
            {displayedJobs.map((job, idx) => {
              const isApplying = applyingJobId === job.externalJobId;
              const isSaving = savingJobId === job.externalJobId;
              const isCopied = copiedId === job.externalJobId;
              const trackedStatus = trackedMap[job.externalJobId];
              const applyHref = safeExternalUrl(job.applyUrl);

              return (
                <motion.article
                  key={job.externalJobId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(idx * 0.015, 0.16) }}
                  className="paper-card paper-card-hover flex h-full flex-col justify-between gap-3 rounded-2xl p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                          {job.isNew && (
                            <span className="rounded bg-[#166534] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white">
                              New
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#84827c]">
                            <Clock className="h-3 w-3" />
                            {job.postedAgo || "Recently"}
                          </span>
                          <span className="rounded border border-[#e6e4de] bg-[#fafaf8] px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#5c5b56]">
                            {job.source}
                          </span>
                          {trackedStatus && (
                            <span className="rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10px] font-semibold capitalize text-[#1d4ed8] ring-1 ring-[#bfdbfe]">
                              {trackedStatus.replaceAll("_", " ")}
                            </span>
                          )}
                        </div>
                        <h3 className="text-[14px] font-semibold leading-snug text-[#141413]">
                          {job.title}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5c5b56]">
                          <span className="font-medium text-[#141413]">{job.company}</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-[#84827c]" />
                            {job.location}
                          </span>
                          {job.salary && (
                            <span className="font-mono text-[11px] font-medium text-[#166534]">
                              {job.salary}
                            </span>
                          )}
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold ring-1 ${matchTone(job.matchScore)}`}
                        title="Resume match score"
                      >
                        {job.matchScore}%
                      </span>
                    </div>

                    {(job.matchedSkills?.length > 0 || job.tags?.length > 0) && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {(job.matchedSkills || []).slice(0, 3).map((skill) => (
                          <span
                            key={`m-${skill}`}
                            className="rounded-md bg-[#eef7f1] px-2 py-0.5 text-[10px] font-medium text-[#166534]"
                          >
                            {skill}
                          </span>
                        ))}
                        {(job.tags || [])
                          .filter((t) => !(job.matchedSkills || []).some((m) => m.toLowerCase() === t.toLowerCase()))
                          .slice(0, 2)
                          .map((tag) => (
                            <span
                              key={`t-${tag}`}
                              className="rounded-md border border-[#e6e4de] bg-[#fafaf8] px-2 py-0.5 text-[10px] text-[#5c5b56]"
                            >
                              {tag}
                            </span>
                          ))}
                      </div>
                    )}

                    {job.description && (
                      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#5c5b56]">
                        {job.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 border-t border-[#f3f2ee] pt-3">
                    <button
                      type="button"
                      disabled={isApplying}
                      onClick={() => onApply(job)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#2a2a28] disabled:opacity-50"
                    >
                      {isApplying ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                      {isApplying ? "Applying…" : "Boost & Apply"}
                    </button>

                    <button
                      type="button"
                      onClick={() => onTailor(job)}
                      title="Load this role and job description into the ATS resume editor"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#eef7f1] px-2.5 py-1.5 text-[11px] font-semibold text-[#166534] ring-1 ring-[#cce4d4] transition hover:bg-[#dff0e5]"
                    >
                      <Sparkles className="h-3 w-3" />
                      Tailor
                    </button>

                    <button
                      type="button"
                      disabled={isSaving || Boolean(trackedStatus)}
                      onClick={() => onSave(job)}
                      title={trackedStatus ? "Already in Application Tracker" : "Bookmark to Tracker"}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                        trackedStatus
                          ? "border-[#e6e4de] bg-[#fafaf8] text-[#84827c]"
                          : "border-[#dcd9d0] bg-white text-[#141413] hover:bg-[#f3f2ee]"
                      }`}
                    >
                      {isSaving ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : trackedStatus ? (
                        <BookmarkCheck className="h-3 w-3 text-[#166534]" />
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
                        title="View full description & skill breakdown"
                        className="rounded-lg p-1.5 text-[#5c5b56] transition hover:bg-[#f3f2ee] hover:text-[#141413]"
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
                            title="Open apply link"
                            className="rounded-lg p-1.5 text-[#5c5b56] transition hover:bg-[#f3f2ee] hover:text-[#141413]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(job)}
                            aria-label="Copy apply link"
                            title="Copy apply link"
                            className="rounded-lg p-1.5 text-[#5c5b56] transition hover:bg-[#f3f2ee] hover:text-[#141413]"
                          >
                            {isCopied ? <Check className="h-3.5 w-3.5 text-[#166534]" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {filteredJobs.length > visibleCount && (
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + 12)}
                className="rounded-xl border border-[#d4d1c9] bg-white px-4 py-2 text-xs font-semibold text-[#141413] transition hover:bg-[#f3f2ee]"
              >
                Load 12 more ({filteredJobs.length - visibleCount} remaining)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredJobs.length)}
                className="rounded-xl px-3 py-2 text-xs font-medium text-[#5c5b56] transition hover:text-[#141413]"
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