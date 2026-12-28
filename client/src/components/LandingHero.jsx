import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Crosshair,
  Database,
  FileCode2,
  Flame,
  Globe,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import ValkyrieStage3D from "./ValkyrieStage3D.jsx";
import PlasmaTicker from "./PlasmaTicker.jsx";
import ResumeDiffScrubber from "./ResumeDiffScrubber.jsx";
import LivePulsePreview from "./LivePulsePreview.jsx";
import QuickJdChecker from "./QuickJdChecker.jsx";
import { getProfile } from "../services/api.js";
import TiltCard from "./TiltCard.jsx";

const QUICK_ROLES = ["Data Analyst", "Full Stack", "AI Engineer", "DevOps"];

const CAPABILITIES = [
  {
    icon: Sparkles,
    code: "01",
    title: "Truth-locked rewrites",
    desc: "Gemini 2.5 Flash tightens bullets and surfaces real strengths—strictly forbidden from inventing employers, degrees, or fake skills.",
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
  const [realDiff, setRealDiff] = useState(null);

  useEffect(() => {
    let ok = true;
    getProfile().then(({ user }) => {
      const d = user?.latestAtsReport?.diffs?.[0];
      if (ok && d?.before && d?.after) setRealDiff(d);
    }).catch(() => {});
    return () => { ok = false; };
  }, []);
  const geminiLive = health?.aiMode === "gemini";

  return (
    <div className="space-y-12 pb-10 sm:space-y-16">
      {/* FULL-BLEED CINEMATIC 3D CANYON & HELIX HERO (ZERO GENERIC 2-COL SPLIT!) */}
      <section className="relative -mx-5 -mt-8 flex min-h-[78vh] flex-col justify-between overflow-hidden border-b border-[#ff2a4a]/22 sm:-mx-8 lg:-mx-12 lg:-mt-10">
        {/* Live 3D WebGL world stretching wall-to-wall */}
        <ValkyrieStage3D className="absolute inset-0 z-0 h-full w-full" />

        {/* Subtle radial readability vignette centered behind typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_62%_56%_at_50%_46%,rgba(5,1,3,0.72)_0%,rgba(5,1,3,0.28)_55%,rgba(5,1,3,0.68)_100%)]"
        />

        {/* Top hairline coordinate metadata */}
        <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 pt-6 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#c4a2a8] sm:px-8 lg:px-12">
          <span className="inline-flex items-center gap-2">
            <span className="plasma-pulse-dot h-1.5 w-1.5 rounded-full bg-[#ff1738]" />
            {geminiLive ? "GEMINI 2.5 FLASH · ARMED" : "HEURISTIC ENGINE · READY"}
          </span>
          <span className="hidden items-center gap-2 text-[#ff937d] sm:inline-flex">
            <Crosshair className="h-3 w-3" />
            CLICK ANYWHERE TO RIPPLE THE WAVE FIELD
          </span>
          <span className="text-[#10f5a0]">7 / 7 FEEDS &middot; LIVE</span>
        </div>

        {/* Centered monumental editorial-brutalist poster */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto my-auto flex max-w-5xl flex-col items-center px-5 py-12 text-center sm:px-8"
        >
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#ff2a4a]/35 bg-[#120408]/75 px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ff9b82] backdrop-blur-md">
            <Flame className="h-3 w-3 text-[#ff1738]" />
            JobPilot &middot; Signal Engine
          </span>

          <h1 className="font-hero text-[clamp(1.75rem,3.95vw,3.55rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-white drop-shadow-[0_10px_40px_rgba(0,0,0,0.9)]">
            Stop sending dead PDFs.
            <span className="font-serif-blade text-plasma-gradient mt-1 block text-[clamp(2.8rem,6.8vw,5.6rem)] leading-[0.98] tracking-[-0.01em]">
              Outrank every queue.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-[#e4cbd0] sm:text-base">
            Most resumes get killed by automated parsers before a human glances at line two.
            JobPilot rewrites yours against live job descriptions, renders a clean A4 sheet, and
            tracks <span className="font-semibold text-white">550+ open roles</span> across seven
            direct feeds.
          </p>

          {/* UNIQUE INTERACTIVE COMMAND LAUNCH BAR */}
          <div className="plasma-panel plasma-border-anim mt-8 flex w-full max-w-2xl flex-wrap items-center justify-between gap-2 rounded-2xl p-2 sm:flex-nowrap">
            <div className="flex flex-1 flex-wrap items-center gap-1 px-1">
              {QUICK_ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setPickedRole(role)}
                  className={`rounded-xl px-3 py-2 font-mono text-[11px] font-semibold transition ${
                    pickedRole === role
                      ? "bg-[#ff1738]/22 text-white ring-1 ring-[#ff2a4a]/60"
                      : "text-[#b8979d] hover:bg-white/[0.05] hover:text-white"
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

        {/* Bottom docked architectural 3-zone strip */}
        <div className="relative z-10 border-t border-[#ff2a4a]/20 bg-[#070204]/72 backdrop-blur-md">
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-[#ff2a4a]/15 px-5 font-mono text-[11px] sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 lg:px-12">
            <div className="flex items-center justify-between py-3 sm:justify-center sm:gap-3">
              <span className="text-[#ff622e]">01</span>
              <span className="uppercase tracking-wider text-[#e6cbd0]">Parse PDF / DOCX / TXT</span>
            </div>
            <div className="flex items-center justify-between py-3 sm:justify-center sm:gap-3">
              <span className="text-[#ff622e]">02</span>
              <span className="uppercase tracking-wider text-[#e6cbd0]">Gemini 2.5 Diff &amp; A4 Export</span>
            </div>
            <div className="flex items-center justify-between py-3 sm:justify-center sm:gap-3">
              <span className="text-[#10f5a0]">03</span>
              <span className="uppercase tracking-wider text-[#e6cbd0]">Filter 7 Feeds &amp; Track</span>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH MARQUEE */}
      <PlasmaTicker />

      {/* ASYMMETRIC BENTO — DRAGGABLE SCRUBBER (7) + LIVE REAL /API/JOBS INTERCEPT (5) */}
      <section className="grid items-stretch gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ResumeDiffScrubber className="h-full" customDiff={realDiff} />
        </div>
        <div className="lg:col-span-5">
          <LivePulsePreview onOpenWorkspace={(role) => onLaunchWorkspace(role)} />
        </div>
      </section>

      <QuickJdChecker onOpenStudio={(role) => onLaunchWorkspace(role)} />

      {/* 4-COLUMN ARCHITECTURAL CAPABILITIES */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#ff2a4a]/18 pb-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff622e]">
              Why JobPilot Works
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

      {/* ORIGINAL CLOSING BANNER */}
      <section className="plasma-panel plasma-border-anim flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-2xl p-8 sm:p-10">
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
          className="plasma-btn-primary redline-clip inline-flex items-center gap-2 px-7 py-4 text-xs font-bold uppercase tracking-wider"
        >
          Launch Studio
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
}