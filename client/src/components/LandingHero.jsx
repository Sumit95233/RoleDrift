import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Bot,
  Crosshair,
  FileCheck2,
  Globe2,
  Radar,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Zap,
} from "lucide-react";
import TiltCard from "./TiltCard.jsx";
import AnimatedCounter from "./AnimatedCounter.jsx";

const HeroScene3D = lazy(() => import("./HeroScene3D.jsx"));

const DEPARTURE_TICKER = [
  { code: "BLR", label: "RAZORPAY · GREENHOUSE ATS", status: "LIVE" },
  { code: "IND", label: "DATABRICKS · DATA & AI", status: "SYNCED" },
  { code: "BLR", label: "MEESHO · LEVER BOARD", status: "LIVE" },
  { code: "USA", label: "HIMALAYAS · REMOTE FEED", status: "ZERO-KEY" },
  { code: "GLB", label: "REMOTEOK · JSON STREAM", status: "REAL-TIME" },
  { code: "GLB", label: "WEWORKREMOTELY · RSS", status: "LIVE" },
  { code: "EU", label: "ARBEITNOW · ATS FEED", status: "FREE" },
  { code: "APAC", label: "JOBICY · GEO API", status: "LIVE" },
];

const BENTO_FEATURES = [
  {
    tag: "MOD_01 // PARSER",
    icon: Sparkles,
    title: "Role-Aware ATS Telemetry",
    desc: "Extracts real sections via pdfjs-dist, benchmarks against curated Data, AI/ML, Full-Stack & DevOps keyword banks, and reveals honest before/after diffs.",
    accent: "text-[#c8ff3d] border-[#c8ff3d]/35 bg-[#c8ff3d]/10",
    glow: "rgba(200, 255, 61, 0.16)",
    span: "md:col-span-7",
  },
  {
    tag: "MOD_02 // PDF",
    icon: FileCheck2,
    title: "Single-Column A4 Export",
    desc: "Clean executive PDF exported via Chrome/Edge headless—zero table traps, zero extra downloads.",
    accent: "text-[#ff9f1c] border-[#ff9f1c]/35 bg-[#ff9f1c]/10",
    glow: "rgba(255, 159, 28, 0.16)",
    span: "md:col-span-5",
  },
  {
    tag: "MOD_03 // RADAR",
    icon: Globe2,
    title: "Country, Region & Freshness Radar",
    desc: "Filter live releases across India, USA, UK, Canada, Germany, Europe, APAC, UAE & Remote Worldwide down to the last 1 hour.",
    accent: "text-[#22e58b] border-[#22e58b]/35 bg-[#22e58b]/10",
    glow: "rgba(34, 229, 139, 0.15)",
    span: "md:col-span-5",
  },
  {
    tag: "MOD_04 // LOGS",
    icon: Bot,
    title: "Assisted Flight Apply & Tracker",
    desc: "Launches Chromium/Chrome to fill standard fields, pauses cleanly at login/CAPTCHA gates, and records every ATS score & PDF inside MongoDB.",
    accent: "text-[#f4f4ee] border-[#f4f4ee]/25 bg-[#f4f4ee]/10",
    glow: "rgba(200, 255, 61, 0.12)",
    span: "md:col-span-7",
  },
];

const PHASES = [
  {
    phase: "PHASE 01",
    title: "Scan Cargo (Resume)",
    desc: "Drop your PDF/DOCX onto the scan pad. Extract structured experience, skills & contact metadata instantly.",
    icon: Crosshair,
  },
  {
    phase: "PHASE 02",
    title: "Lock Free Targets",
    desc: "Sweep 7 live feeds simultaneously, dial in country + freshness filters, and rank by exact resume match.",
    icon: Radar,
  },
  {
    phase: "PHASE 03",
    title: "Boost, Export & Track",
    desc: "Generate a clean tailored A4 PDF, export CSV shortlists, and track every stage from Queued to Offer.",
    icon: Zap,
  },
];

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const rise = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

export default function LandingHero({ onLaunchWorkspace, onOpenSettings }) {
  return (
    <div className="space-y-20 pb-12">
      {/* TACTICAL HERO */}
      <section className="relative grid min-h-[79vh] items-center gap-10 pt-4 lg:grid-cols-12 lg:gap-6">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="relative z-10 space-y-6 lg:col-span-6"
        >
          <motion.div variants={rise} className="inline-flex items-center gap-2.5 rounded-full border border-[#c8ff3d]/30 bg-[#c8ff3d]/[0.07] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c8ff3d]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#c8ff3d]" />
            SYS.ONLINE // 7 LIVE FEEDS • ₹0 KEY
          </motion.div>

          <motion.h1
            variants={rise}
            className="text-4xl font-extrabold uppercase leading-[0.98] tracking-[-0.03em] text-[#f4f4ee] sm:text-6xl xl:text-[4.25rem]"
          >
            Pilot Your <br />
            <span className="text-acid">Next Offer</span>
          </motion.h1>

          <motion.p
            variants={rise}
            className="max-w-lg text-sm leading-relaxed text-[#a8b0a2] sm:text-base"
          >
            A tactical ATS command center built for speed. Scan your resume, lock onto newly
            released roles across 7 free public feeds &amp; direct company ATS boards, export clean
            A4 PDFs, and log every mission.
          </motion.p>

          <motion.div variants={rise} className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onLaunchWorkspace}
              className="group inline-flex items-center gap-2 rounded-xl bg-[#c8ff3d] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[#070806] shadow-[0_14px_40px_-10px_rgba(200,255,61,0.55)] transition hover:scale-[1.03] hover:bg-[#d8ff70] active:scale-[0.98]"
            >
              Launch Cockpit
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="cockpit-panel inline-flex items-center gap-2 rounded-xl px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#f4f4ee] transition hover:border-[#ff9f1c]/50 hover:text-[#ff9f1c]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Flight Rules
            </button>
          </motion.div>

          {/* Telemetry Readout Strip */}
          <motion.div
            variants={rise}
            className="grid max-w-lg grid-cols-3 gap-4 border-t border-[#f4f4ee]/[0.09] pt-6"
          >
            <div>
              <div className="font-mono text-2xl font-bold text-[#c8ff3d] sm:text-3xl">
                0<AnimatedCounter value={7} />
              </div>
              <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8a9285]">
                Live Feeds
              </div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold text-[#ff9f1c] sm:text-3xl">
                ₹<AnimatedCounter value={0} />
              </div>
              <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8a9285]">
                API Cost
              </div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold text-[#f4f4ee] sm:text-3xl">
                <AnimatedCounter value={360} suffix="°" />
              </div>
              <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8a9285]">
                3D Radar
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right: 3D Radar Terrain Deck */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="hud-corners relative flex min-h-[380px] items-center justify-center overflow-hidden rounded-3xl border border-[#f4f4ee]/[0.08] bg-[#0b0d09]/65 sm:min-h-[460px] lg:col-span-6 lg:min-h-[520px]"
        >
          <Suspense
            fallback={
              <div className="flex h-[420px] w-full items-center justify-center">
                <div className="h-36 w-36 animate-pulse rounded-full border border-[#c8ff3d]/30" />
              </div>
            }
          >
            <HeroScene3D className="h-[380px] w-full sm:h-[460px] lg:h-[520px]" />
          </Suspense>

          {/* Top-left coordinate stamp */}
          <div className="pointer-events-none absolute left-4 top-4 rounded-lg border border-[#f4f4ee]/10 bg-[#070806]/75 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#8a9285] backdrop-blur-md">
            <span className="text-[#c8ff3d]">RADAR</span> · SWEEP 360° · ACTIVE
          </div>

          {/* Floating telemetry card — bottom-left */}
          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="cockpit-panel pointer-events-none absolute bottom-4 left-4 hidden rounded-xl px-3.5 py-2.5 sm:block"
          >
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#8a9285]">
              ATS LIFT TELEMETRY
            </div>
            <div className="mt-1 flex items-baseline gap-2 font-mono">
              <span className="text-xs text-[#ff9f1c] line-through">56%</span>
              <span className="text-[#8a9285]">→</span>
              <span className="text-base font-bold text-[#c8ff3d]">74%+</span>
            </div>
          </motion.div>

          {/* Floating telemetry card — bottom-right */}
          <motion.div
            animate={{ y: [0, 7, 0] }}
            transition={{ duration: 5.8, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="cockpit-panel pointer-events-none absolute bottom-4 right-4 hidden rounded-xl px-3.5 py-2.5 sm:block"
          >
            <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[#22e58b]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22e58b]" />
              TARGET LOCKED
            </div>
            <div className="mt-1 font-mono text-xs text-[#f4f4ee]">
              RAZORPAY · BLR · <span className="text-[#ff9f1c]">36m</span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* AIRPORT DEPARTURE BOARD TICKER */}
      <div className="overflow-hidden rounded-xl border border-[#f4f4ee]/[0.08] bg-[#0e110c]/90 py-3">
        <div className="ticker-track gap-8 font-mono text-[11px] tracking-[0.14em]">
          {[...DEPARTURE_TICKER, ...DEPARTURE_TICKER].map((item, idx) => (
            <div key={idx} className="inline-flex items-center gap-3 whitespace-nowrap">
              <span className="rounded bg-[#ff9f1c]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#ff9f1c]">
                {item.code}
              </span>
              <span className="text-[#f4f4ee]/85">{item.label}</span>
              <span className="rounded border border-[#c8ff3d]/35 bg-[#c8ff3d]/10 px-1.5 py-0.5 text-[9px] font-bold text-[#c8ff3d]">
                {item.status}
              </span>
              <span className="ml-4 text-[#f4f4ee]/20">//</span>
            </div>
          ))}
        </div>
      </div>

      {/* ASYMMETRIC HUD BENTO GRID */}
      <section className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#ff9f1c]">
              AVIONICS SUITE
            </span>
            <h2 className="mt-1.5 text-3xl font-extrabold uppercase tracking-tight text-[#f4f4ee] sm:text-4xl">
              Engineered For Signal
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#8a9285] sm:text-sm">
            Every subsystem runs cleanly against your local Express + MongoDB stack with zero paid
            job APIs required.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-12">
          {BENTO_FEATURES.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className={feat.span}
              >
                <TiltCard corners glowColor={feat.glow} className="h-full p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${feat.accent}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8a9285]">
                      {feat.tag}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-[#f4f4ee] sm:text-2xl">
                    {feat.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#a8b0a2]">{feat.desc}</p>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3-PHASE FLIGHT PLAN */}
      <section className="space-y-8">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#c8ff3d]">
            MISSION SEQUENCE
          </span>
          <h2 className="mt-1.5 text-3xl font-extrabold uppercase tracking-tight text-[#f4f4ee] sm:text-4xl">
            Three Steps To Takeoff
          </h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {PHASES.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.phase}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: i * 0.1 }}
              >
                <TiltCard maxTilt={4} corners className="h-full p-6">
                  <div className="flex items-center justify-between border-b border-[#f4f4ee]/[0.08] pb-4">
                    <span className="font-mono text-xs font-bold tracking-[0.2em] text-[#c8ff3d]">
                      {step.phase}
                    </span>
                    <Icon className="h-4 w-4 text-[#ff9f1c]" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-[#f4f4ee]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#a8b0a2]">{step.desc}</p>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* FINAL LAUNCH CTA */}
      <motion.section
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.5 }}
        className="cockpit-panel hud-corners relative overflow-hidden rounded-3xl p-8 sm:p-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#c8ff3d]/15 blur-[100px]"
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#ff9f1c]">
              <ShieldCheck className="h-4 w-4" />
              No API Key • Zero Cost • Full Local Control
            </div>
            <h2 className="text-3xl font-extrabold uppercase tracking-tight text-[#f4f4ee] sm:text-4xl">
              Cleared For Takeoff
            </h2>
            <p className="text-sm text-[#a8b0a2]">
              Jump into the Workspace to inspect your boosted Data Analyst ATS score, download your
              tailored A4 PDF, and scan fresh live jobs across India &amp; Worldwide.
            </p>
          </div>
          <button
            type="button"
            onClick={onLaunchWorkspace}
            className="group inline-flex items-center gap-2 rounded-xl bg-[#c8ff3d] px-7 py-4 font-mono text-xs font-bold uppercase tracking-wider text-[#070806] shadow-[0_14px_40px_-10px_rgba(200,255,61,0.5)] transition hover:scale-[1.03] hover:bg-[#d8ff70] active:scale-[0.98]"
          >
            Enter Workspace
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </motion.section>
    </div>
  );
}