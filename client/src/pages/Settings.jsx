import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Cpu,
  Database,
  FileCheck2,
  Loader2,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
} from "lucide-react";
import { getProfile, saveSettings } from "../services/api.js";
import TiltCard from "../components/TiltCard.jsx";

const toCommaString = (arr) => (Array.isArray(arr) ? arr.join(", ") : "");
const fromCommaString = (str) =>
  str.split(",").map((s) => s.trim()).filter(Boolean);

function Toggle({ checked, onChange, label, hint }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-[#ff2a4a]/22 bg-[#090305]/80 px-4 py-3 text-left transition hover:border-[#ff5e3a]/55"
    >
      <div>
        <div className="font-mono text-xs font-bold uppercase tracking-wider text-white">{label}</div>
        {hint && <div className="mt-0.5 text-[11px] text-[#9a7c82]">{hint}</div>}
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          checked
            ? "bg-gradient-to-r from-[#ff1e3c] to-[#ff5e3a] shadow-[0_0_16px_rgba(255,30,60,0.65)]"
            : "bg-white/15"
        }`}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 520, damping: 32 }}
          className={`inline-block h-4 w-4 rounded-full bg-white shadow ${checked ? "translate-x-6" : "translate-x-1"}`}
        />
      </span>
    </button>
  );
}

function Field({ id, label, hint, className = "", children }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={id} className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#c4a2a8]">
        {label}{hint && <span className="ml-1 font-normal normal-case text-[#9a7c82]">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

export default function Settings({ health, onRefreshHealth }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    linkedinUrl: "",
    portfolioUrl: "",
    targetRole: "",
    yearsOfExperience: 0,
    skillsText: "",
    autoApplyEnabled: false,
    autoSubmit: false,
    minAtsScore: 75,
    maxApplicationsPerDay: 10,
    remoteOnly: false,
    preferredLocationsText: "Remote",
    jobKeywordsText: "",
    excludedCompaniesText: "",
    linkedinEmail: "",
    indeedEmail: "",
    naukriEmail: "",
  });

  useEffect(() => {
    const load = async () => {
      try {
        const { user } = await getProfile();
        setForm({
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || "",
          location: user.location || "",
          linkedinUrl: user.linkedinUrl || "",
          portfolioUrl: user.portfolioUrl || "",
          targetRole: user.targetRole || "",
          yearsOfExperience: user.yearsOfExperience || 0,
          skillsText: toCommaString(user.skills),
          autoApplyEnabled: Boolean(user.preferences?.autoApplyEnabled),
          autoSubmit: Boolean(user.preferences?.autoSubmit),
          minAtsScore: user.preferences?.minAtsScore ?? 75,
          maxApplicationsPerDay: user.preferences?.maxApplicationsPerDay ?? 10,
          remoteOnly: Boolean(user.preferences?.remoteOnly),
          preferredLocationsText: toCommaString(user.preferences?.preferredLocations),
          jobKeywordsText: toCommaString(user.preferences?.jobKeywords),
          excludedCompaniesText: toCommaString(user.preferences?.excludedCompanies),
          linkedinEmail: user.credentials?.linkedinEmail || "",
          indeedEmail: user.credentials?.indeedEmail || "",
          naukriEmail: user.credentials?.naukriEmail || "",
        });
        if (onRefreshHealth) onRefreshHealth();
      } catch (err) {
        setFeedback({ type: "warning", text: err.response?.data?.error || "Backend offline — start server/ to save settings." });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [onRefreshHealth]);

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await saveSettings({
        name: form.name,
        email: form.email,
        phone: form.phone,
        location: form.location,
        linkedinUrl: form.linkedinUrl,
        portfolioUrl: form.portfolioUrl,
        targetRole: form.targetRole,
        yearsOfExperience: Number(form.yearsOfExperience) || 0,
        skills: fromCommaString(form.skillsText),
        preferences: {
          autoApplyEnabled: form.autoApplyEnabled,
          autoSubmit: form.autoSubmit,
          minAtsScore: Number(form.minAtsScore) || 0,
          maxApplicationsPerDay: Number(form.maxApplicationsPerDay) || 10,
          remoteOnly: form.remoteOnly,
          preferredLocations: fromCommaString(form.preferredLocationsText),
          jobKeywords: fromCommaString(form.jobKeywordsText),
          excludedCompanies: fromCommaString(form.excludedCompaniesText),
        },
        credentials: {
          linkedinEmail: form.linkedinEmail,
          indeedEmail: form.indeedEmail,
          naukriEmail: form.naukriEmail,
        },
      });
      setDirty(false);
      setFeedback({ type: "success", text: "Profile and preferences saved cleanly." });
    } catch (err) {
      setFeedback({ type: "error", text: err.response?.data?.error || err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 font-mono text-xs uppercase tracking-widest text-[#c4a2a8]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#ff2a4a]" />
        LOADING CONFIG…
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-20 sm:pb-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff5e3a]">
            ENGINE CONTROLS
          </p>
          <h1 className="mt-0.5 font-hero text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Engine <span className="font-serif-blade text-plasma-gradient text-3xl sm:text-4xl">Controls</span>
          </h1>
        </div>
        {dirty && (
          <span className="rounded-full border border-[#ff9d2e]/45 bg-[#ff9d2e]/14 px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#ffbd6b]">
            Unsaved changes
          </span>
        )}
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm ${
            feedback.type === "error"
              ? "border-[#ff2a4a]/50 bg-[#ff1e3c]/18 text-[#ffb5c0]"
              : feedback.type === "warning"
                ? "border-[#ff9d2e]/45 bg-[#ff9d2e]/14 text-[#ffd8a8]"
                : "border-[#10f5a0]/45 bg-[#10f5a0]/12 text-[#b8ffe4]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <TiltCard corners maxTilt={1.8} className="p-5 sm:p-6">
        <h2 className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#ff8570]">
          System Diagnostics
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#ff2a4a]/20 bg-[#080204]/80 p-3.5 text-xs">
            <div className={`flex items-center gap-1.5 font-mono font-bold ${health?.dbState === "connected" ? "text-[#10f5a0]" : "text-[#ff9d2e]"}`}>
              <Database className="h-3.5 w-3.5" />{health?.dbEngine === "neon" ? "Neon Postgres" : "MongoDB"}
            </div>
            <p className="mt-1 text-[#c4a2a8]">
              {health?.dbState === "connected"
                ? (health?.dbEngine === "neon" ? "Connected (Vercel Neon Cloud DB) and persisting data." : "Connected and persisting data.")
                : health?.isCloud
                  ? health?.dbState === "error"
                    ? "Connection failed — check Atlas MONGO_URI & 0.0.0.0/0 IP access."
                    : "Pending MONGO_URI — add MongoDB Atlas URI in Vercel roledrift-api env vars."
                  : "Not connected — start MongoDB."}
            </p>
          </div>
          <div className="rounded-xl border border-[#ff2a4a]/20 bg-[#080204]/80 p-3.5 text-xs">
            <div className="flex items-center gap-1.5 font-mono font-bold text-[#ff6a55]">
              <Cpu className="h-3.5 w-3.5" />ATS Engine
            </div>
            <p className="mt-1 text-[#c4a2a8]">
              {health?.aiMode === "gemini" ? "Neural rewrite engine live & connected." : "Heuristic mode (configure API key in server/.env)."}
            </p>
          </div>
          <div className="rounded-xl border border-[#ff2a4a]/20 bg-[#080204]/80 p-3.5 text-xs">
            <div className={`flex items-center gap-1.5 font-mono font-bold ${health?.pdfReady || health?.isCloud ? "text-[#10f5a0]" : "text-[#ff9d2e]"}`}>
              <FileCheck2 className="h-3.5 w-3.5" />PDF Export
            </div>
            <p className="mt-1 text-[#c4a2a8]">
              {health?.pdfReady
                ? `Ready via ${health.browserLabel}.`
                : health?.isCloud
                  ? "Cloud A4 HTML Preview active (use Print -> Save as PDF)."
                  : "Install Chrome/Edge or Playwright Chromium."}
            </p>
          </div>
        </div>
      </TiltCard>

      <TiltCard corners maxTilt={1.6} className="p-5 sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-white">
          <UserCheck className="h-4 w-4 text-[#ff2a4a]" />
          Candidate Profile
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="full-name" label="Full name"><input id="full-name" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your full name" className="paper-input" /></Field>
          <Field id="email" label="Email address"><input id="email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" className="paper-input" /></Field>
          <Field id="phone" label="Phone number"><input id="phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 98765 43210" className="paper-input" /></Field>
          <Field id="location" label="Current location"><input id="location" value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="Bengaluru, India" className="paper-input" /></Field>
          <Field id="linkedin" label="LinkedIn URL"><input id="linkedin" value={form.linkedinUrl} onChange={(e) => update("linkedinUrl", e.target.value)} placeholder="https://linkedin.com/in/..." className="paper-input" /></Field>
          <Field id="portfolio" label="Portfolio / GitHub"><input id="portfolio" value={form.portfolioUrl} onChange={(e) => update("portfolioUrl", e.target.value)} placeholder="https://github.com/..." className="paper-input" /></Field>
          <Field id="target-role" label="Default target role"><input id="target-role" value={form.targetRole} onChange={(e) => update("targetRole", e.target.value)} placeholder="Data Analyst" className="paper-input" /></Field>
          <Field id="yoe" label="Years of experience"><input id="yoe" type="number" min="0" value={form.yearsOfExperience} onChange={(e) => update("yearsOfExperience", e.target.value)} className="paper-input" /></Field>
          <Field id="skills" label="Core skills" hint="(comma-separated)" className="sm:col-span-2">
            <input id="skills" value={form.skillsText} onChange={(e) => update("skillsText", e.target.value)} placeholder="SQL, Python, Power BI, React, Node.js" className="paper-input" />
          </Field>
        </div>
      </TiltCard>

      <TiltCard corners maxTilt={1.6} className="p-5 sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-white">
          <SlidersHorizontal className="h-4 w-4 text-[#ff5e3a]" />
          Job Radar &amp; Apply Rules
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-[#ff2a4a]/22 bg-[#080204]/80 p-3.5">
            <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase text-[#c4a2a8]">
              <span>Min ATS Score</span>
              <span className="text-sm font-bold text-[#ff5e3a]">{form.minAtsScore}%</span>
            </div>
            <input type="range" min="0" max="100" value={form.minAtsScore} onChange={(e) => update("minAtsScore", Number(e.target.value))} aria-label="Minimum ATS score threshold" className="w-full accent-[#ff2a4a]" />
          </div>
          <Field id="max-apps" label="Max applications / day"><input id="max-apps" type="number" min="1" max="100" value={form.maxApplicationsPerDay} onChange={(e) => update("maxApplicationsPerDay", Number(e.target.value))} className="paper-input" /></Field>
          <Field id="pref-loc" label="Preferred locations" hint="(comma-separated)"><input id="pref-loc" value={form.preferredLocationsText} onChange={(e) => update("preferredLocationsText", e.target.value)} placeholder="Remote, Bengaluru" className="paper-input" /></Field>
          <Field id="keywords" label="Default job keywords" hint="(comma-separated)"><input id="keywords" value={form.jobKeywordsText} onChange={(e) => update("jobKeywordsText", e.target.value)} placeholder="Data Analyst, BI, SQL" className="paper-input" /></Field>
          <Field id="excluded" label="Excluded companies" hint="(hidden from Job Radar)" className="sm:col-span-2">
            <input id="excluded" value={form.excludedCompaniesText} onChange={(e) => update("excludedCompaniesText", e.target.value)} placeholder="e.g. Acme Staffing, SpamCorp" className="paper-input" />
          </Field>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Toggle checked={form.autoApplyEnabled} onChange={(v) => update("autoApplyEnabled", v)} label="Auto-Apply" hint="Assisted workflow" />
          <Toggle checked={form.autoSubmit} onChange={(v) => update("autoSubmit", v)} label="Auto-Submit" hint="Only if no gate" />
          <Toggle checked={form.remoteOnly} onChange={(v) => update("remoteOnly", v)} label="Remote Only" hint="Default filter" />
        </div>
      </TiltCard>

      <TiltCard corners maxTilt={1.6} className="p-5 sm:p-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-white">Platform Account Identifiers</h2>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#10f5a0]/35 bg-[#10f5a0]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#10f5a0]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero plaintext passwords
          </span>
        </div>
        <p className="mb-4 text-xs text-[#9a7c82]">
          Email identifiers only. Sign in directly inside the browser on any login/MFA wall.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="li-email" label="LinkedIn email"><input id="li-email" value={form.linkedinEmail} onChange={(e) => update("linkedinEmail", e.target.value)} placeholder="you@email.com" className="paper-input" /></Field>
          <Field id="indeed-email" label="Indeed email"><input id="indeed-email" value={form.indeedEmail} onChange={(e) => update("indeedEmail", e.target.value)} placeholder="you@email.com" className="paper-input" /></Field>
          <Field id="naukri-email" label="Naukri email"><input id="naukri-email" value={form.naukriEmail} onChange={(e) => update("naukriEmail", e.target.value)} placeholder="you@email.com" className="paper-input" /></Field>
        </div>
      </TiltCard>

      <div className="sticky bottom-3 z-20 flex justify-end sm:bottom-4">
        <button type="submit" disabled={saving} className="plasma-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider shadow-[0_12px_32px_rgba(0,0,0,0.85)] disabled:opacity-50 sm:w-auto">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "SAVING…" : "SAVE CONFIG"}
        </button>
      </div>
    </form>
  );
}