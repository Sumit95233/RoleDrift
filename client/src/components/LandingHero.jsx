import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Database,
  FileCode2,
  FileSignature,
  Flame,
  Globe,
  MessageSquareQuote,
  Radar,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import ValkyrieStage3D from "./ValkyrieStage3D.jsx";
import PlasmaTicker from "./PlasmaTicker.jsx";
import ResumeDiffScrubber from "./ResumeDiffScrubber.jsx";
import LivePulsePreview from "./LivePulsePreview.jsx";
import QuickJdChecker from "./QuickJdChecker.jsx";
import TiltCard from "./TiltCard.jsx";
import AnimatedCounter from "./AnimatedCounter.jsx";
import { fetchJobs, getProfile } from "../services/api.js";

const QUICK_ROLES = ["Data Analyst", "Full Stack", "AI Engineer", "DevOps"];

const FEED_CHIPS = [
  "Greenhouse",
  "Lever",
  "RemoteOK",
  "WWR RSS",
  "Remotive",
  "Jobicy",
  "Himalayas",
  "Arbeitnow",
];

const CAPABILITIES = [
  {
    icon: Sparkles,
    code: "01",
    title: "Truth-locked rewrites",
    desc: "Adaptive AI sharpens weak bullets and highlights proven impact—strictly blocked from fabricating employers, degrees, or fake skills.",
  },
  {
    icon: FileCode2,
    code: "02",
    title: "Parser-proof A4 sheets",
    desc: "Live in-app preview + crisp single-column PDF export via local Chrome or Edge. Zero hidden tables, zero column-read failures.",
  },
  {
    icon: Globe,
    code: "03",
    title: "Direct company feeds",
    desc: "Pulls straight from Greenhouse and Lever career endpoints plus RemoteOK, WWR, Remotive, Jobicy, Himalayas & Arbeitnow.",
  },
  {
    icon: Database,
    code: "04",
    title: "Local MongoDB pipeline",
    desc: "1-click bookmarks, deduplicated application history, editable follow-up notes, status filters, and instant CSV exports.",
  },
];

const SOURCE_MATRIX = [
  { name: "Greenhouse", kind: "Direct ATS", live: "9 Boards" },
  { name: "Lever", kind: "Direct ATS", live: "Meesho+" },
  { name: "RemoteOK", kind: "JSON API", live: "Global" },
  { name: "WWR", kind: "RSS Feed", live: "Fresh" },
  { name: "Remotive", kind: "Public API", live: "Remote" },
  { name: "Jobicy", kind: "Geo API", live: "Regional" },
  { name: "Himalayas", kind: "Public API", live: "Verified" },
  { name: "Arbeitnow", kind: "ATS API", live: "EU/Global" },
];

export default function LandingHero({ health, onLaunchWorkspace, onOpenSettings }) {
  const [pickedRole, setPickedRole] = useState("Data Analyst");
  const heroSectionRef = useRef(null);
  const heroDeckRef = useRef(null);
  const [realDiff, setRealDiff] = useState(null);
  const [topLiveJob, setTopLiveJob] = useState({
    title: "Senior Data Analyst",
    company: "MongoDB",
    location: "Gurugram",
    matchScore: 86,
    source: "ats",
  });
  const aiArmed = health?.aiMode === "gemini";

  useEffect(() => {
    let ok = true;
    getProfile()
      .then(({ user }) => {
        const d = user?.latestAtsReport?.diffs?.[0];
        if (ok && d?.before && d?.after) setRealDiff(d);
      })
      .catch(() => {});

    fetchJobs({ sort: "match", region: "all" })
      .then((data) => {
        const first = data?.jobs?.[0];
        if (ok && first?.title) setTopLiveJob(first);
      })
      .catch(() => {});
    return () => { ok = false; };
  }, []);

  // Zero-rerender GPU parallax glide as user scrolls out of the 3D hero
  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const deck = heroDeckRef.current;
      const sec = heroSectionRef.current;
      if (!deck || !sec) return;
      const y = window.scrollY || 0;
      const h = sec.offsetHeight || 820;
      if (y > h + 40) return;
      const ratio = Math.min(1, Math.max(0, y / h));
      deck.style.transform = `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0)`;
      deck.style.opacity = String(Math.max(0.25, 1 - ratio * 0.85).toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="space-y-12 pb-10 sm:space-y-16">
      {/* FULL-VIEWPORT, WALL-TO-WALL, PACKED 3D HERO STAGE */}
      <section ref={heroSectionRef} className="relative -mx-3 -mt-5 flex min-h-[calc(100svh-104px)] flex-col justify-between overflow-hidden border-b border-[#ff2a4a]/24 [contain:layout_paint] sm:-mx-7 sm:-mt-7 md:min-h-[calc(100vh-70px)] lg:-mx-10 lg:-mt-8">
        {/* Live 3D WebGL Canyon & Helix spanning 100% width & height */}
        <ValkyrieStage3D className="absolute inset-0 z-0 h-full w-full" />

        {/* Readability vignette centered behind copy while flanks stay luminous */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_80%_54%_at_50%_48%,rgba(4,1,2,0.88)_0%,rgba(5,1,3,0.52)_50%,rgba(5,1,3,0.22)_78%,rgba(5,1,3,0.68)_100%)] sm:bg-[radial-gradient(ellipse_48%_44%_at_50%_49%,rgba(4,1,2,0.84)_0%,rgba(5,1,3,0.44)_48%,rgba(5,1,3,0.16)_72%,rgba(5,1,3,0.58)_100%)]"
        />

        {/* Top hairline metadata bar */}
        <div className="pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-2 px-3 pt-4 font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] text-[#c4a2a8] sm:px-7 sm:pt-5 sm:text-[10px] sm:tracking-[0.22em] lg:px-10">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#ff2a4a]/25 bg-[#0d0306]/90 px-2.5 py-1 sm:gap-2 sm:px-3">
            <span className="plasma-pulse-dot h-1.5 w-1.5 rounded-full bg-[#ff1738]" />
            {aiArmed ? "NEURAL REWRITE · ARMED" : "SMART AUDIT · READY"}
          </span>

          <span className="whitespace-nowrap rounded-full border border-[#10f5a0]/30 bg-[#07140f]/92 px-2.5 py-1 text-[#10f5a0] sm:px-3">7 / 7 FEEDS &middot; LIVE</span>
        </div>

        {/* 3-COLUMN FULL-WIDTH HERO FILL (Left Glass Deck + Center Poster + Right Live Deck) */}
        <div ref={heroDeckRef} className="relative z-10 my-auto grid w-full items-center gap-6 px-4 py-8 will-change-transform sm:px-7 lg:px-10 xl:grid-cols-12 xl:gap-7">
          {/* LEFT FLANK — ATS Lift + Feed Pulse */}
          <motion.div
            initial={{ opacity: 0, x: -22 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="hidden xl:col-span-3 xl:block"
          >
            <div className="cockpit-wing-left flex flex-col gap-4">
            <div className="plasma-panel plasma-corners rounded-2xl p-4">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                <span className="text-[#ff8a75]">ATS Score Lift</span>
                <span className="rounded bg-[#10f5a0]/15 px-1.5 py-0.5 font-bold text-[#10f5a0]">+37 PTS</span>
              </div>
              <div className="mt-3 space-y-2.5">
                <div>
                  <div className="mb-1 flex justify-between font-mono text-[10px] text-[#c4a2a8]">
                    <span>Raw Draft</span><span className="text-[#ff9d2e]"><AnimatedCounter value={54} suffix="%" /></span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <motion.div initial={{ width: 0 }} animate={{ width: "54%" }} transition={{ duration: 0.9, ease: "easeOut" }} className="h-full rounded-full bg-gradient-to-r from-[#d97706] to-[#ff9d2e] shadow-[0_0_10px_rgba(255,157,46,0.5)]" />
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between font-mono text-[10px] text-white">
                    <span>Tailored PDF</span><span className="font-bold text-[#10f5a0]"><AnimatedCounter value={91} suffix="%" /></span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <motion.div initial={{ width: 0 }} animate={{ width: "91%" }} transition={{ duration: 1.15, ease: [0.22,1,0.36,1] }} className="h-full rounded-full bg-gradient-to-r from-[#ff1738] via-[#ff622e] to-[#10f5a0] shadow-[0_0_16px_rgba(16,245,160,0.7)]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="plasma-panel plasma-corners rounded-2xl p-4">
              <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5 text-[#10f5a0]">
                  <Radar className="h-3.5 w-3.5" />
                  Active Feeds
                </span>
                <span className="text-[#9a7c82]">550+ roles</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {FEED_CHIPS.map((name) => (
                  <div
                    key={name}
                    className="flex items-center gap-1.5 rounded-lg border border-[#ff2a4a]/18 bg-[#0b0306]/80 px-2 py-1.5 font-mono text-[10px] text-[#e6cbd0]"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#10f5a0] shadow-[0_0_6px_#10f5a0]" />
                    <span className="truncate">{name}</span>
                  </div>
                ))}
              </div>
            </div>
            </div>
          </motion.div>

          {/* CENTERPIECE MONUMENTAL POSTER */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto flex w-full min-w-0 max-w-4xl flex-col items-center text-center xl:col-span-6"
          >
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#ff2a4a]/35 bg-[#120408]/92 px-3 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.15em] text-[#ff9b82] sm:mb-4 sm:gap-2 sm:px-4 sm:py-1.5 sm:text-[10px] sm:tracking-[0.22em]">
              <Flame className="h-3 w-3 text-[#ff1738]" />
              RoleDrift &middot; Career Signal Engine
            </span>

            <h1 className="font-hero text-[clamp(1.22rem,2.7vw,2.65rem)] font-extrabold leading-[1.15] tracking-[-0.03em] text-white drop-shadow-[0_12px_40px_rgba(0,0,0,0.9)]">
              Stop sending dead PDFs.
              <span className="font-serif-blade text-plasma-gradient mt-1 block text-[clamp(2.3rem,5.3vw,4.9rem)] leading-[0.98] tracking-[-0.01em]">
                Outrank every queue.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-[13px] leading-relaxed text-[#e8ced3] sm:mt-5 sm:text-base">
              Most resumes die in automated parsers before a human glances at line two. RoleDrift
              rewrites yours against live descriptions, renders a razor-clean A4 sheet, and tracks{" "}
              <span className="font-semibold text-white">550+ real roles</span> across seven direct
              feeds.
            </p>

            {/* Interactive Role Command Bar */}
            <div className="plasma-panel plasma-border-anim mt-6 flex w-full max-w-2xl flex-col items-stretch gap-2 rounded-2xl p-2 sm:mt-7 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-between">
              <div className="grid flex-1 grid-cols-2 gap-1 sm:flex sm:flex-wrap sm:items-center sm:px-1">
                {QUICK_ROLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setPickedRole(role)}
                    className={`rounded-xl px-3 py-2 font-mono text-[11px] font-semibold transition ${
                      pickedRole === role
                        ? "bg-[#ff1738]/24 text-white ring-1 ring-[#ff2a4a]/65"
                        : "text-[#c4a2a8] hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onLaunchWorkspace(pickedRole)}
                className="plasma-btn-primary redline-clip inline-flex w-full shrink-0 items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider sm:w-auto"
              >
                Open Studio
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>

          {/* RIGHT FLANK — Live Intercept Job + Output Arsenal */}
          <motion.div
            initial={{ opacity: 0, x: 22 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="hidden xl:col-span-3 xl:block"
          >
            <div className="cockpit-wing-right flex flex-col gap-4">
            <button
              type="button"
              onClick={() => onLaunchWorkspace(topLiveJob.title)}
              className="plasma-panel plasma-panel-hover group rounded-2xl p-4 text-left"
            >
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5 text-[#10f5a0]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10f5a0]" />
                  Top Live Match
                </span>
                <span className="rounded border border-[#10f5a0]/40 bg-[#10f5a0]/12 px-2 py-0.5 font-bold text-[#10f5a0]">
                  {topLiveJob.matchScore}%
                </span>
              </div>
              <div className="mt-2.5 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white transition group-hover:text-[#ff937d]">
                    {topLiveJob.title}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-[#c4a2a8]">
                    {topLiveJob.company} &middot; {topLiveJob.location}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#9a7c82] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
              </div>
              <div className="mt-2.5 inline-block rounded border border-[#ff2a4a]/22 bg-[#16060b] px-2 py-0.5 font-mono text-[9px] uppercase text-[#ff937d]">
                Source: {topLiveJob.source}
              </div>
            </button>

            <div className="plasma-panel plasma-corners space-y-2 rounded-2xl p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#ff8a75]">
                Studio Output Kit
              </div>
              {[
                { icon: CheckCircle2, label: "Single-Col A4 PDF", status: "Ready" },
                { icon: FileSignature, label: "Tailored Cover Letter", status: "Ready" },
                { icon: MessageSquareQuote, label: "6-Q Interview Prep", status: "Ready" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#ff2a4a]/16 bg-[#0b0306]/80 px-2.5 py-2 text-xs"
                  >
                    <span className="inline-flex items-center gap-2 text-[#f0dadc]">
                      <Icon className="h-3.5 w-3.5 text-[#ff5e3a]" />
                      {item.label}
                    </span>
                    <span className="font-mono text-[9px] font-bold uppercase text-[#10f5a0]">
                      {item.status}
                    </span>
                  </div>
                );
              })}
            </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom docked full-width 3-zone strip */}
        <div className="relative z-10 border-t border-[#ff2a4a]/22 bg-[#080205]/94">
          <div className="grid grid-cols-1 divide-y divide-[#ff2a4a]/16 px-4 font-mono text-[10px] sm:grid-cols-3 sm:text-[11px] sm:divide-x sm:divide-y-0 sm:px-7 lg:px-10">
            <div className="flex items-center justify-between py-3 sm:justify-center sm:gap-3">
              <span className="font-bold text-[#ff622e]">01</span>
              <span className="uppercase tracking-wider text-[#e6cbd0]">Parse PDF / DOCX / TXT</span>
            </div>
            <div className="flex items-center justify-between py-3 sm:justify-center sm:gap-3">
              <span className="font-bold text-[#ff622e]">02</span>
              <span className="uppercase tracking-wider text-[#e6cbd0]">Smart Rewrite &amp; A4 Export</span>
            </div>
            <div className="flex items-center justify-between py-3 sm:justify-center sm:gap-3">
              <span className="font-bold text-[#10f5a0]">03</span>
              <span className="uppercase tracking-wider text-[#e6cbd0]">Filter 7 Feeds &amp; Track</span>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-BLEED INFINITE MARQUEE */}
      <div className="-mx-3 sm:-mx-7 lg:-mx-10">
        <PlasmaTicker />
      </div>

      {/* ASYMMETRIC BENTO — 0-100% DRAGGABLE SCRUBBER (7) + LIVE SIGNAL INTERCEPT (5) */}
      <section className="grid items-stretch gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <ResumeDiffScrubber className="h-full" customDiff={realDiff} />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <LivePulsePreview onOpenWorkspace={(role) => onLaunchWorkspace(role)} />
        </div>
      </section>

      {/* INSTANT UTILITY — QUICK JD CHECKER */}
      <QuickJdChecker onOpenStudio={(role) => onLaunchWorkspace(role)} />

      {/* 4-COLUMN ARCHITECTURAL CAPABILITIES */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#ff2a4a]/18 pb-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff622e]">
              Why RoleDrift Works
            </p>
            <h2 className="mt-1 font-hero text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Zero fluff. <span className="font-serif-blade text-plasma-gradient text-3xl sm:text-4xl">Pure signal.</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="plasma-btn-secondary rounded-xl px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider"
          >
            Engine Controls
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {CAPABILITIES.map((c, idx) => {
            const Icon = c.icon;
            return (
              <motion.div
                key={c.code}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.38, delay: idx * 0.06 }}
              >
                <TiltCard maxTilt={4} className="h-full p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#ff622e]">{c.code}</span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#ff2a4a]/35 bg-[#ff1738]/14 text-[#ff622e]">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                  </div>
                  <h3 className="mt-5 text-base font-bold text-white">{c.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#c4a2a8]">{c.desc}</p>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 8-SOURCE LIVE SIGNAL MATRIX */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#10f5a0]">
            Connected Official Sources
          </p>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#9a7c82]">
            Per-provider cache &middot; No scraping &middot; Zero keys
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
          {SOURCE_MATRIX.map((src) => (
            <TiltCard key={src.name} maxTilt={5} className="p-3.5 text-center">
              <div className="mx-auto mb-2 h-1.5 w-1.5 rounded-full bg-[#10f5a0] shadow-[0_0_8px_#10f5a0]" />
              <div className="truncate text-xs font-bold text-white">{src.name}</div>
              <div className="mt-0.5 font-mono text-[9px] uppercase text-[#9a7c82]">{src.kind}</div>
              <div className="mt-2 rounded bg-[#ff1738]/14 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#ff937d]">
                {src.live}
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* CLOSING BANNER */}
      <section className="plasma-panel plasma-border-anim flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-2xl p-5 sm:gap-6 sm:p-10">
        <div className="max-w-xl space-y-2">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff8a75]">
            Ready when you are
          </p>
          <h2 className="font-hero text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Stop guessing. <span className="font-serif-blade text-plasma-gradient text-3xl sm:text-4xl">Ship a sharper resume.</span>
          </h2>
          <p className="text-sm text-[#d4b8bc]">
            Drop your current PDF in Signal Studio, compare the exact diff, and export a clean
            recruiter-ready sheet in under ten seconds.
          </p>
          <div className="flex items-center gap-2 pt-1 font-mono text-[11px] text-[#10f5a0]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Local-first privacy &middot; Your files stay on your machine
          </div>
        </div>
        <button
          type="button"
          onClick={() => onLaunchWorkspace("")}
          className="plasma-btn-primary redline-clip inline-flex w-full items-center justify-center gap-2 px-7 py-3.5 text-xs font-bold uppercase tracking-wider sm:w-auto sm:py-4"
        >
          Launch Studio
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
}