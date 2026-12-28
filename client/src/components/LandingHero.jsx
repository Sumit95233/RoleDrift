import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  FileText,
  Globe,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import TiltCard from "./TiltCard.jsx";
import AnimatedCounter from "./AnimatedCounter.jsx";

const HeroScene3D = lazy(() => import("./HeroScene3D.jsx"));

const MARQUEE_ITEMS = [
  "REMOTIVE • ZERO KEY",
  "ARBEITNOW • LIVE ATS",
  "JOBICY • REMOTE GLOBAL",
  "HIMALAYAS • SALARY TAGS",
  "PLAYWRIGHT PDF EXPORT",
  "AI ATS DIFF ENGINE",
  "MONGODB TRACKER",
  "100% RESPONSIVE UI",
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI ATS Resume Booster",
    desc: "Upload PDF or DOCX, inspect missing keywords, and view crisp before-vs-after rewrite diffs with projected ATS lift.",
    accent: "from-indigo-500 to-violet-500",
    glow: "rgba(99, 102, 241, 0.25)",
    badge: "Zero Hallucination",
  },
  {
    icon: Globe,
    title: "7x Free Real-Time Feeds",
    desc: "Aggregates Direct Greenhouse/Lever ATS, RemoteOK, WWR RSS, Remotive, Jobicy, Himalayas & Arbeitnow with country, region & freshness filters.",
    accent: "from-cyan-500 to-blue-500",
    glow: "rgba(34, 211, 238, 0.22)",
    badge: "No API Key",
  },
  {
    icon: FileText,
    title: "Clean ATS PDF Generator",
    desc: "Exports tailored, single-column recruiter-ready PDFs directly through headless Chromium for every target role.",
    accent: "from-emerald-500 to-teal-500",
    glow: "rgba(16, 185, 129, 0.22)",
    badge: "Instant Export",
  },
  {
    icon: ClipboardList,
    title: "Smart Apply Tracker",
    desc: "Track statuses from queued to offer, inspect expandable Playwright run logs, and download role-matched resumes anytime.",
    accent: "from-fuchsia-500 to-pink-500",
    glow: "rgba(217, 70, 239, 0.22)",
    badge: "Full History",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Upload & Analyze",
    desc: "Drop your resume PDF/DOCX and target role. Get an instant baseline ATS score and keyword gap breakdown.",
    icon: FileText,
  },
  {
    num: "02",
    title: "Boost & Match Free Jobs",
    desc: "Tailor bullets with AI diffs, export a clean PDF, and pull live jobs from 4 zero-key public APIs ranked by fit.",
    icon: Zap,
  },
  {
    num: "03",
    title: "Assist & Track Progress",
    desc: "Trigger assisted Playwright form fills (pausing cleanly for login/CAPTCHA) and track every application status.",
    icon: Bot,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

export default function LandingHero({ onLaunchWorkspace, onOpenSettings }) {
  return (
    <div className="space-y-20 pb-10">
      {/* HERO SECTION */}
      <section className="relative grid min-h-[78vh] items-center gap-10 pt-4 lg:grid-cols-12 lg:gap-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="relative z-10 space-y-6 lg:col-span-6"
        >
          <motion.div variants={itemVariants}>
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-200 shadow-[0_0_24px_rgba(99,102,241,0.2)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              7 Free Live Feeds • Direct ATS • Zero Key
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl xl:text-6xl"
          >
            Land Faster With{" "}
            <span className="text-gradient">3D AI Career Precision</span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            Upload your resume, boost ATS scores with honest before-vs-after diffs, discover live jobs
            from free public boards, and track every application in one ultra-smooth workspace.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onLaunchWorkspace}
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_36px_-10px_rgba(99,102,241,0.7)] transition hover:scale-[1.02] hover:shadow-[0_16px_44px_-10px_rgba(34,211,238,0.65)] active:scale-[0.98]"
            >
              Launch Workspace
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="glass-panel inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-white/20 hover:text-white"
            >
              <ShieldCheck className="h-4 w-4 text-cyan-300" />
              Configure Rules
            </button>
          </motion.div>

          {/* Compact stats bar */}
          <motion.div
            variants={itemVariants}
            className="grid max-w-lg grid-cols-3 gap-4 border-t border-white/[0.08] pt-6"
          >
            <div>
              <div className="font-display text-2xl font-bold text-white sm:text-3xl">
                <AnimatedCounter value={7} suffix="+" />
              </div>
              <p className="text-xs text-slate-400">Free Job Feeds</p>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-emerald-300 sm:text-3xl">
                ₹<AnimatedCounter value={0} />
              </div>
              <p className="text-xs text-slate-400">API Key Cost</p>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-cyan-300 sm:text-3xl">
                <AnimatedCounter value={60} suffix="fps" />
              </div>
              <p className="text-xs text-slate-400">3D WebGL Motion</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Live 3D Orbital Canvas + Floating HUD Cards */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex min-h-[380px] items-center justify-center sm:min-h-[450px] lg:col-span-6 lg:min-h-[520px]"
        >
          {/* Ambient radial glow behind canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-indigo-600/25 via-cyan-500/15 to-purple-600/25 blur-3xl"
          />

          <Suspense
            fallback={
              <div className="flex h-[380px] w-full items-center justify-center">
                <div className="h-44 w-44 animate-pulse rounded-full bg-indigo-500/20 blur-2xl" />
              </div>
            }
          >
            <HeroScene3D className="h-[380px] w-full sm:h-[450px] lg:h-[520px]" />
          </Suspense>

          {/* Floating HUD Card 1 — ATS Score Lift */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            className="glass-panel pointer-events-none absolute left-1 top-6 hidden rounded-2xl px-4 py-3 sm:block"
          >
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              ATS Score Lift
            </div>
            <div className="mt-1 flex items-baseline gap-2 font-mono">
              <span className="text-sm text-amber-300 line-through">68%</span>
              <ArrowRight className="h-3 w-3 text-slate-500" />
              <span className="text-lg font-bold text-emerald-300">92%</span>
            </div>
          </motion.div>

          {/* Floating HUD Card 2 — Live Free Job Match */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 6.2, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            className="glass-panel pointer-events-none absolute bottom-6 right-1 hidden rounded-2xl px-4 py-3 sm:block"
          >
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-300">
              <Briefcase className="h-3.5 w-3.5 text-cyan-300" />
              Live Match Found
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-white">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>Full Stack • Remote</span>
              <span className="rounded bg-indigo-500/25 px-1.5 py-0.5 font-mono text-[10px] text-indigo-200">
                94%
              </span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* MARQUEE STRIP */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02] py-3.5">
        <div className="marquee-track gap-8 text-xs font-semibold tracking-[0.2em] text-slate-400">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
              <span className="hover:text-cyan-300 transition-colors">{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500/60" />
            </span>
          ))}
        </div>
      </div>

      {/* 3D BENTO FEATURES */}
      <section className="space-y-8">
        <div className="text-center">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
            Platform Architecture
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Everything Built For Speed &amp; Signal
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
            Hover any card for interactive 3D depth. Every module connects seamlessly to your Express +
            MongoDB backend.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {FEATURES.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                <TiltCard glowColor={feat.glow} className="h-full p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feat.accent} text-white shadow-lg`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-white">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{feat.desc}</p>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3-STEP PIPELINE */}
      <section className="space-y-8">
        <div className="text-center">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-indigo-300">
            Workflow
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            From Resume To Tracked Application
          </h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <TiltCard maxTilt={4} className="h-full p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-3xl font-bold text-indigo-400/70">
                      {step.num}
                    </span>
                    <Icon className="h-5 w-5 text-cyan-300" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.desc}</p>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* BOTTOM CTA */}
      <motion.section
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55 }}
        className="glass-panel relative overflow-hidden rounded-3xl p-8 text-center sm:p-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[60%] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500/30 via-cyan-400/25 to-purple-500/30 blur-3xl"
        />
        <div className="relative z-10 mx-auto max-w-2xl space-y-4">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready To Pilot Your Next Role?
          </h2>
          <p className="text-sm text-slate-300 sm:text-base">
            Open the live workspace to upload your resume, boost your ATS score, and pull real jobs
            with zero API keys.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onLaunchWorkspace}
              className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-xl transition hover:scale-[1.03] hover:bg-indigo-50 active:scale-[0.98]"
            >
              Open Live Workspace
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </motion.section>
    </div>
  );
}