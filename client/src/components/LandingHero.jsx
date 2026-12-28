import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  FileText,
  Globe,
  Layers,
  Sparkles,
} from "lucide-react";

const PREVIEW_ROLES = {
  "Data Analyst": {
    before: 56,
    after: 74,
    matched: ["SQL", "Python", "Power BI", "Excel", "Pandas", "DAX"],
    missing: ["Tableau", "ETL", "BigQuery"],
    job: {
      title: "Analyst, Financial Operations",
      company: "Razorpay",
      location: "Bengaluru, India",
      posted: "36m ago",
      match: 82,
    },
  },
  "Full Stack": {
    before: 61,
    after: 86,
    matched: ["React", "Node.js", "Express", "MongoDB", "REST API", "Git"],
    missing: ["TypeScript", "Docker", "CI/CD"],
    job: {
      title: "Senior React Full-stack Developer",
      company: "Lemon.io",
      location: "Remote · Global",
      posted: "2h ago",
      match: 88,
    },
  },
  "AI Engineer": {
    before: 52,
    after: 79,
    matched: ["Python", "RAG", "LLM", "FastAPI", "SQL", "Evaluation"],
    missing: ["Kubernetes", "MLOps", "PyTorch"],
    job: {
      title: "Applied AI Engineer",
      company: "Databricks",
      location: "Bengaluru / Remote",
      posted: "4h ago",
      match: 79,
    },
  },
};

const FEATURES = [
  {
    icon: Sparkles,
    title: "Honest ATS analysis",
    desc: "Parses modern PDF, DOCX, and TXT resumes with pdfjs-dist, benchmarks against role-specific skills, and surfaces clear before-and-after diffs without fabricating experience.",
  },
  {
    icon: FileText,
    title: "Clean single-column PDF",
    desc: "Exports recruiter-ready A4 PDFs directly via installed Google Chrome or Edge—no multi-column traps, no broken fonts, and no extra browser downloads.",
  },
  {
    icon: Globe,
    title: "Seven zero-key live feeds",
    desc: "Pulls newly posted openings straight from Greenhouse and Lever career boards, RemoteOK, WeWorkRemotely RSS, Remotive, Jobicy, Himalayas, and Arbeitnow.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Upload your resume",
    desc: "Drop a PDF or DOCX and optionally enter a target role or paste a job description.",
  },
  {
    num: "02",
    title: "Review gaps & export",
    desc: "Inspect matched vs missing keywords, compare rewrite suggestions, and download a clean A4 PDF.",
  },
  {
    num: "03",
    title: "Filter fresh jobs & track",
    desc: "Pick your country, region, and posting window, export CSV shortlists, and track every status.",
  },
];

export default function LandingHero({ onLaunchWorkspace, onOpenSettings }) {
  const [selectedRole, setSelectedRole] = useState("Data Analyst");
  const sample = PREVIEW_ROLES[selectedRole];

  return (
    <div className="space-y-20 pb-6 sm:space-y-24">
      {/* Editorial Hero — fits cleanly inside desktop viewports */}
      <section className="grid items-center gap-10 pt-2 lg:grid-cols-12 lg:gap-12 lg:pt-8">
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e6e4de] bg-white px-3 py-1 text-xs font-medium text-[#5c5b56]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#166534]" />
            Free &amp; open-source · No API key required
          </div>

          <h1 className="font-display text-[2.4rem] font-bold leading-[1.08] tracking-[-0.035em] text-[#141413] sm:text-5xl lg:text-[3.35rem]">
            Tailor your resume to{" "}
            <span className="font-serif-accent font-normal italic text-[#166534]">
              real jobs
            </span>{" "}
            as they go live.
          </h1>

          <p className="max-w-xl text-[15px] leading-relaxed text-[#5c5b56] sm:text-base">
            Upload a PDF or DOCX to get an honest ATS breakdown, export a clean single-column
            resume, and filter newly posted jobs across India, the US, Europe, and remote boards.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onLaunchWorkspace}
              className="group inline-flex items-center gap-2 rounded-xl bg-[#141413] px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#2a2a28]"
            >
              Open Workspace
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-2 rounded-xl border border-[#d4d1c9] bg-white px-5 py-3 text-sm font-medium text-[#141413] transition hover:bg-[#f3f2ee]"
            >
              Configure rules
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#e6e4de] pt-5 text-xs text-[#5c5b56]">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-[#166534]" />7 live free sources
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-[#166534]" />
              Country &amp; 1h freshness filters
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-[#166534]" />
              MongoDB persistence
            </span>
          </div>
        </div>

        {/* Interactive Product Preview Card */}
        <div className="lg:col-span-6">
          <div className="paper-card rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e4de] pb-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#84827c]">
                  Sample Workspace Snapshot
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#141413]">
                  Role-aware ATS &amp; live match preview
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-[#f3f2ee] p-1">
                {Object.keys(PREVIEW_ROLES).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                      selectedRole === role
                        ? "bg-white text-[#141413] shadow-[0_1px_2px_rgba(20,20,19,0.08)]"
                        : "text-[#5c5b56] hover:text-[#141413]"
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
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="mt-5 space-y-5"
              >
                {/* Score bars */}
                <div className="space-y-3">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-[#5c5b56]">Original resume</span>
                      <span className="font-mono font-semibold text-[#b45309]">{sample.before}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#f3f2ee]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${sample.before}%` }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                        className="h-full rounded-full bg-[#d97706]"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#141413]">After tailored rewrite</span>
                      <span className="font-mono font-semibold text-[#166534]">
                        {sample.after}% (+{sample.after - sample.before})
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#f3f2ee]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${sample.after}%` }}
                        transition={{ duration: 0.55, ease: "easeOut" }}
                        className="h-full rounded-full bg-[#166534]"
                      />
                    </div>
                  </div>
                </div>

                {/* Keyword pills */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#f7faf8] p-3 ring-1 ring-[#dceee2]">
                    <p className="mb-2 text-[11px] font-semibold text-[#166534]">Matched skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {sample.matched.map((k) => (
                        <span
                          key={k}
                          className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-[#14532d] ring-1 ring-[#d1e7d9]"
                        >
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#fdf8f2] p-3 ring-1 ring-[#f2dfc6]">
                    <p className="mb-2 text-[11px] font-semibold text-[#b45309]">Gaps to add</p>
                    <div className="flex flex-wrap gap-1.5">
                      {sample.missing.map((k) => (
                        <span
                          key={k}
                          className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-[#92400e] ring-1 ring-[#eed8bc]"
                        >
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Example live match row */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e6e4de] bg-[#fafaf8] px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#141413]">
                      {sample.job.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5c5b56]">
                      {sample.job.company} · {sample.job.location} · {sample.job.posted}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#eef7f1] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#166534] ring-1 ring-[#cce4d4]">
                    {sample.job.match}% match
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Clean 3-column Capabilities */}
      <section className="space-y-8 border-t border-[#e6e4de] pt-14">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
            Built for practical job searches
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
            Everything you need, nothing distracting.
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="paper-card paper-card-hover rounded-2xl p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3f2ee] text-[#141413]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-[#141413]">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5c5b56]">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Minimal 3-step workflow */}
      <section className="space-y-8 border-t border-[#e6e4de] pt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
            How it works
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5c5b56]">
            <Layers className="h-3.5 w-3.5 text-[#166534]" />
            Local-first · Your files stay on your machine
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.num} className="border-t-2 border-[#141413] pt-4">
              <span className="font-mono text-xs font-semibold text-[#84827c]">{step.num}</span>
              <h3 className="mt-2 font-display text-base font-semibold text-[#141413]">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5c5b56]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quiet CTA Banner */}
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-[#e6e4de] bg-[#f3f2ee] p-7 sm:p-10">
        <div className="max-w-lg space-y-1.5">
          <h2 className="font-display text-xl font-bold tracking-tight text-[#141413] sm:text-2xl">
            Ready to review your resume?
          </h2>
          <p className="text-sm text-[#5c5b56]">
            Open the workspace to check your ATS score, download a tailored PDF, and browse live
            openings in India and worldwide.
          </p>
        </div>
        <button
          type="button"
          onClick={onLaunchWorkspace}
          className="inline-flex items-center gap-2 rounded-xl bg-[#141413] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#2a2a28]"
        >
          Open Workspace
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
}