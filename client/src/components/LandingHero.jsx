import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Cpu,
  Database,
  FileText,
  Flame,
  Globe,
  Layers,
  Radar,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import PlasmaCore3D from "./PlasmaCore3D.jsx";
import PlasmaTicker from "./PlasmaTicker.jsx";
import TiltCard from "./TiltCard.jsx";

const PREVIEW_ROLES = {
  "Data Analyst": {
    before: 72,
    after: 91,
    matched: ["SQL", "Python", "Power BI", "Excel", "Pandas", "DAX"],
    missing: ["Tableau", "ETL", "BigQuery"],
    job: {
      title: "Senior Data Analyst",
      company: "MongoDB",
      location: "Gurugram, India",
      posted: "LIVE",
      match: 86,
    },
  },
  "Full Stack": {
    before: 61,
    after: 89,
    matched: ["React", "Node.js", "Express", "MongoDB", "REST API", "Git"],
    missing: ["TypeScript", "Docker", "CI/CD"],
    job: {
      title: "Full-Stack Engineer",
      company: "Databricks",
      location: "Remote · Global",
      posted: "2h ago",
      match: 88,
    },
  },
  "AI Engineer": {
    before: 54,
    after: 84,
    matched: ["Python", "RAG", "LLM", "FastAPI", "SQL", "Evaluation"],
    missing: ["Kubernetes", "MLOps", "PyTorch"],
    job: {
      title: "Applied AI Engineer",
      company: "Stripe",
      location: "Bengaluru / Remote",
      posted: "3h ago",
      match: 82,
    },
  },
};

const FEATURES = [
  {
    icon: Sparkles,
    tag: "AI_CORE",
    title: "Gemini 2.5 ATS Engine",
    desc: "Boundary-aware skill matching, honest 4-part score telemetry, and line-by-line Before vs After diffs via Google Gemini 2.5 Flash.",
  },
  {
    icon: FileText,
    tag: "PDF_FORGE",
    title: "Single-Column A4 Export",
    desc: "In-app live HTML preview and recruiter-ready A4 PDF export powered directly by installed Google Chrome or Edge.",
  },
  {
    icon: Globe,
    tag: "LIVE_RADAR",
    title: "7 Zero-Key Live Feeds",
    desc: "Per-provider cached aggregation across Greenhouse, Lever, RemoteOK, WWR, Remotive, Jobicy, Himalayas & Arbeitnow.",
  },
  {
    icon: Database,
    tag: "MONGO_LOG",
    title: "MongoDB Flight Tracker",
    desc: "Instant 1-click bookmarking, deduplicated application logs, editable follow-up notes, status filters & CSV export.",
  },
];

const SOURCE_MATRIX = [
  { name: "Greenhouse ATS", kind: "Direct Boards", live: "9 Cos" },
  { name: "Lever Boards", kind: "Direct ATS", live: "Meesho+" },
  { name: "RemoteOK", kind: "JSON API", live: "Global" },
  { name: "WeWorkRemotely", kind: "RSS Feed", live: "Fresh" },
  { name: "Remotive", kind: "Public API", live: "Remote" },
  { name: "Jobicy", kind: "Geo API", live: "Regional" },
  { name: "Himalayas", kind: "Public API", live: "Verified" },
  { name: "Arbeitnow", kind: "ATS API", live: "EU/Global" },
];

const STEPS = [
  {
    num: "01",
    title: "Ignite & Scan",
    desc: "Drop your PDF/DOCX resume and optionally paste a target JD (or hit Tailor on any live job card).",
  },
  {
    num: "02",
    title: "Boost & Forge PDF",
    desc: "Gemini 2.5 Flash sharpens wording without fabricating skills, shows diffs, and exports an A4 PDF.",
  },
  {
    num: "03",
    title: "Lock Targets & Track",
    desc: "Filter India/Global openings, bookmark in 1 click, launch assisted apply, and track every stage.",
  },
];

export default function LandingHero({ health, onLaunchWorkspace, onOpenSettings }) {
  const [selectedRole, setSelectedRole] = useState("Data Analyst");
  const sample = PREVIEW_ROLES[selectedRole];
  const geminiLive = health?.aiMode === "gemini";

  return (
    <div className="space-y-14 pb-8 sm:space-y-20">
      {/* EDGE-TO-EDGE 3D HYPER-REACTOR HERO */}
      <section className="grid items-center gap-8 pt-1 lg:grid-cols-12 lg:gap-6">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6 lg:col-span-6 xl:col-span-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ff2a4a]/45 bg-[#ff1e3c]/14 px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff937d] shadow-[0_0_24px_-6px_rgba(255,30,60,0.6)]">
              <span className="plasma-pulse-dot h-2 w-2 rounded-full bg-[#ff2a4a]" />
              {geminiLive ? "Gemini 2.5 Flash · Armed & Live" : "Plasma Core · 7 Free Feeds Live"}
            </div>
            <span className="rounded-full border border-[#10f5a0]/35 bg-[#10f5a0]/10 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#10f5a0]">
              PDF Ready
            </span>
          </div>

          <h1 className="font-hero text-[2.45rem] font-extrabold leading-[1.03] tracking-[-0.03em] text-[#fff5f5] sm:text-5xl xl:text-[3.75rem]">
            Forge Your
            <br />
            Resume.{" "}
            <span className="text-plasma-gradient block">
              Dominate
              <br />
              Live Jobs.
            </span>
          </h1>

          <p className="max-w-xl text-[15px] leading-relaxed text-[#d4b8bc] sm:text-base">
            A 3D-accelerated AI career reactor powered by{" "}
            <span className="font-semibold text-white">Gemini 2.5 Flash</span>, honest ATS gap
            telemetry, single-column A4 PDF export, and{" "}
            <span className="font-semibold text-white">7 real-time global job feeds</span>.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onLaunchWorkspace}
              className="plasma-btn-primary group inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold tracking-wide"
            >
              <Zap className="h-4 w-4" />
              Enter Workspace
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="plasma-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold"
            >
              System Config
            </button>
          </div>

          {/* Glass KPI Telemetry Deck */}
          <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Live Feeds", val: "7 / 7", col: "text-[#ff5e3a]" },
              { label: "Active Roles", val: "550+", col: "text-[#10f5a0]" },
              { label: "AI Engine", val: geminiLive ? "GEM-2.5" : "HEUR", col: "text-white" },
              { label: "PDF Forge", val: "A4", col: "text-[#ff9d2e]" },
            ].map((k) => (
              <div
                key={k.label}
                className="plasma-panel rounded-xl px-3.5 py-3 transition hover:border-[#ff5e3a]/55"
              >
                <div className={`font-mono text-lg font-bold leading-none ${k.col}`}>{k.val}</div>
                <div className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#9a7c82]">
                  {k.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* MASSIVE FULL-WIDTH 3D HYPER-REACTOR STAGE */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-6 xl:col-span-7"
        >
          <div className="relative mx-auto h-[420px] w-full max-w-[740px] sm:h-[520px] xl:h-[590px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(255,26,56,0.44)_0%,rgba(255,84,32,0.19)_36%,transparent_70%)] blur-3xl"
            />
            <PlasmaCore3D className="absolute inset-0 h-full w-full" />

            {/* 4 Corner Floating 3D Telemetry HUD Badges */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.1, repeat: Infinity, ease: "easeInOut" }}
              className="plasma-panel pointer-events-none absolute left-2 top-4 z-20 rounded-xl px-3.5 py-2.5 sm:left-4 sm:top-6"
            >
              <div className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#ff8570]">
                ATS BOOST
              </div>
              <div className="font-mono text-base font-bold text-[#10f5a0]">72% → 91%</div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 9, 0] }}
              transition={{ duration: 4.7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="plasma-panel pointer-events-none absolute right-2 top-4 z-20 rounded-xl px-3.5 py-2.5 sm:right-4 sm:top-8"
            >
              <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#ff8570]">
                <Cpu className="h-3 w-3 text-[#ff2a4a]" />
                {geminiLive ? "GEMINI 2.5" : "HEURISTIC"}
              </div>
              <div className="font-mono text-xs font-bold text-white">CORE ONLINE</div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 5.1, repeat: Infinity, ease: "easeInOut", delay: 0.9 }}
              className="plasma-panel pointer-events-none absolute bottom-14 left-2 z-20 hidden rounded-xl px-3.5 py-2 sm:block sm:left-4"
            >
              <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#38d9ff]">
                <Radar className="h-3 w-3" />
                RADAR LOCK
              </div>
              <div className="font-mono text-xs font-bold text-white">7/7 FEEDS SYNCED</div>
            </motion.div>

            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1.3 }}
              className="plasma-panel pointer-events-none absolute bottom-14 right-2 z-20 hidden rounded-xl px-3.5 py-2 sm:block sm:right-4"
            >
              <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#ff9d2e]">
                <Activity className="h-3 w-3" />
                ACCRETION
              </div>
              <div className="font-mono text-xs font-bold text-white">GLSL 60 FPS</div>
            </motion.div>

            <div className="plasma-panel pointer-events-none absolute bottom-2 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ffd1c9]">
              <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#ff2a4a]" />
              Move to orbit &middot; Click core for dual shockwave
            </div>
          </div>
        </motion.div>
      </section>

      {/* FULL-WIDTH INFINITE PLASMA TICKER */}
      <PlasmaTicker />

      {/* INTERACTIVE 3D TELEMETRY SNAPSHOT */}
      <section>
        <TiltCard animatedBorder corners maxTilt={1.8} className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ff2a4a]/20 pb-5">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5e3a]">
                Interactive Telemetry Preview
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                Role-aware ATS lift &amp; live skill radar
              </h2>
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-[#ff2a4a]/25 bg-[#0a0305]/90 p-1">
              {Object.keys(PREVIEW_ROLES).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
                    selectedRole === role
                      ? "bg-gradient-to-r from-[#ff1e3c] to-[#ff5e3a] text-white shadow-[0_0_16px_rgba(255,30,60,0.55)]"
                      : "text-[#c4a2a8] hover:text-white"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedRole}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="mt-6 grid items-center gap-6 lg:grid-cols-12"
            >
              <div className="space-y-4 lg:col-span-6">
                <div>
                  <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                    <span className="text-[#c4a2a8]">ORIGINAL SCORE</span>
                    <span className="font-bold text-[#ff9d2e]">{sample.before}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#1f0a10]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${sample.before}%` }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-[#d97706] to-[#ff9d2e] shadow-[0_0_14px_rgba(255,157,46,0.6)]"
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                    <span className="font-semibold text-white">AFTER PLASMA BOOST</span>
                    <span className="font-bold text-[#10f5a0]">
                      {sample.after}% (+{sample.after - sample.before})
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#1f0a10]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${sample.after}%` }}
                      transition={{ duration: 0.65, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-[#ff1e3c] via-[#ff5e3a] to-[#10f5a0] shadow-[0_0_18px_rgba(16,245,160,0.55)]"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#ff2a4a]/25 bg-[#0c0306]/85 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{sample.job.title}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#9a7c82]">
                      {sample.job.company} &middot; {sample.job.location} &middot; {sample.job.posted}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#10f5a0]/45 bg-[#10f5a0]/12 px-3 py-1 font-mono text-xs font-bold text-[#10f5a0]">
                    {sample.job.match}%
                  </span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
                <div className="rounded-xl border border-[#10f5a0]/25 bg-[#10f5a0]/[0.06] p-4">
                  <p className="mb-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#10f5a0]">
                    Matched Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {sample.matched.map((k) => (
                      <span key={k} className="rounded-md border border-[#10f5a0]/30 bg-[#081a14]/70 px-2 py-0.5 font-mono text-[11px] text-[#b4ffe3]">
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-[#ff9d2e]/30 bg-[#ff9d2e]/[0.06] p-4">
                  <p className="mb-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff9d2e]">
                    Gap Keywords
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {sample.missing.map((k) => (
                      <span key={k} className="rounded-md border border-[#ff9d2e]/35 bg-[#211005]/70 px-2 py-0.5 font-mono text-[11px] text-[#ffd8a8]">
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </TiltCard>
      </section>

      {/* 4-COLUMN EDGE-TO-EDGE REACTOR MODULES */}
      <section className="space-y-6">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#ff5e3a]">
            Reactor Modules
          </p>
          <h2 className="mt-1.5 font-hero text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Full-stack power across every stage.
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
              >
                <TiltCard corners maxTilt={4.8} className="h-full p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#ff2a4a]/40 bg-[#ff1e3c]/15 text-[#ff5e3a] shadow-[0_0_24px_-6px_rgba(255,30,60,0.65)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#9a7c82]">
                      {feat.tag}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-base font-bold text-white">{feat.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#c4a2a8]">{feat.desc}</p>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 8-CARD LIVE SOURCE SIGNAL MATRIX */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#10f5a0]">
              Connected Signal Matrix
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
              Zero-key official feeds streaming in real time
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#9a7c82]">Cached · Deduplicated · Region-aware</span>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
          {SOURCE_MATRIX.map((src) => (
            <TiltCard key={src.name} maxTilt={6} className="p-3.5 text-center">
              <div className="mx-auto mb-2 h-2 w-2 rounded-full bg-[#10f5a0] shadow-[0_0_10px_#10f5a0]" />
              <div className="truncate font-display text-xs font-bold text-white">{src.name}</div>
              <div className="mt-0.5 font-mono text-[9px] uppercase text-[#9a7c82]">{src.kind}</div>
              <div className="mt-1.5 rounded bg-[#ff1e3c]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#ff8570]">
                {src.live}
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* 3-STEP PIPELINE */}
      <section className="space-y-6 border-t border-[#ff2a4a]/20 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-hero text-3xl font-extrabold tracking-tight text-white">
            Execution Protocol
          </h2>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#c4a2a8]">
            <Layers className="h-3.5 w-3.5 text-[#ff2a4a]" />
            Local-first &middot; Zero plaintext passwords
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.num} className="plasma-panel rounded-2xl border-t-2 border-t-[#ff2a4a] p-5">
              <span className="font-mono text-xs font-bold text-[#ff5e3a]">STEP_{step.num}</span>
              <h3 className="mt-2 font-display text-lg font-bold text-white">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#c4a2a8]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL PLASMA CTA */}
      <section className="plasma-panel plasma-border-anim flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-2xl p-8 sm:p-10">
        <div className="max-w-xl space-y-2">
          <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff8570]">
            <Flame className="h-3.5 w-3.5 text-[#ff2a4a]" />
            Reactor Ready
          </div>
          <h2 className="font-hero text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Ignite your next offer.
          </h2>
          <p className="text-sm text-[#d4b8bc]">
            Jump into the live workspace to run Gemini 2.5 Flash resume boosts, preview your A4
            PDF, and lock fresh roles across 7 real-time feeds.
          </p>
          <div className="flex items-center gap-2 pt-1 font-mono text-[11px] text-[#10f5a0]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero anti-bot bypasses &middot; Official APIs only
          </div>
        </div>
        <button
          type="button"
          onClick={onLaunchWorkspace}
          className="plasma-btn-primary inline-flex items-center gap-2 rounded-xl px-7 py-4 text-sm font-bold"
        >
          Launch Workspace
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
}