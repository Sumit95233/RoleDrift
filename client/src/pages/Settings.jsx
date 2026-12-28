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

const toCommaString = (arr) => (Array.isArray(arr) ? arr.join(", ") : "");
const fromCommaString = (str) =>
  str
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

function Toggle({ checked, onChange, label, hint }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-[#e6e4de] bg-[#fafaf8] px-4 py-3 text-left transition hover:border-[#cfccc3]"
    >
      <div>
        <div className="text-xs font-semibold text-[#141413]">{label}</div>
        {hint && <div className="mt-0.5 text-[11px] text-[#84827c]">{hint}</div>}
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          checked ? "bg-[#166534]" : "bg-[#d4d1c9]"
        }`}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 520, damping: 32 }}
          className={`inline-block h-4 w-4 rounded-full bg-white shadow ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
    </button>
  );
}

function Field({ id, label, hint, className = "", children }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={id} className="block text-xs font-medium text-[#5c5b56]">
        {label}
        {hint && <span className="ml-1 font-normal text-[#84827c]">{hint}</span>}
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
        setFeedback({
          type: "warning",
          text: err.response?.data?.error || "Backend offline — start server/ to save settings.",
        });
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
      setFeedback({ type: "success", text: "Profile and preferences saved to MongoDB." });
    } catch (err) {
      setFeedback({ type: "error", text: err.response?.data?.error || err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-xs font-medium text-[#5c5b56]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#166534]" />
        Loading profile settings…
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#166534]">
            Configuration
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
            Profile &amp; Application Rules
          </h1>
        </div>
        {dirty && (
          <span className="rounded-full bg-[#fef6ec] px-3 py-1 text-[11px] font-semibold text-[#b45309] ring-1 ring-[#f2dfc6]">
            Unsaved changes
          </span>
        )}
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm ${
            feedback.type === "error"
              ? "border-[#fecaca] bg-[#fef2f2] text-[#991b1b]"
              : feedback.type === "warning"
                ? "border-[#f2dfc6] bg-[#fdf8f2] text-[#92400e]"
                : "border-[#cce4d4] bg-[#eef7f1] text-[#14532d]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* System Diagnostics */}
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <h2 className="mb-3 font-display text-sm font-bold text-[#141413]">System Diagnostics</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#e6e4de] bg-[#fafaf8] p-3.5 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[#141413]">
              <Database className="h-3.5 w-3.5 text-[#166534]" />
              MongoDB
            </div>
            <p className="mt-1 text-[#5c5b56]">
              {health?.dbState === "connected" ? "Connected and persisting data." : "Not connected — start MongoDB."}
            </p>
          </div>
          <div className="rounded-xl border border-[#e6e4de] bg-[#fafaf8] p-3.5 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[#141413]">
              <Cpu className="h-3.5 w-3.5 text-[#166534]" />
              ATS Engine
            </div>
            <p className="mt-1 text-[#5c5b56]">
              {health?.aiMode === "gemini"
                ? `Gemini AI active (${health.geminiModel}).`
                : "Heuristic mode. Add free GEMINI_API_KEY in server/.env for LLM rewrites."}
            </p>
          </div>
          <div className="rounded-xl border border-[#e6e4de] bg-[#fafaf8] p-3.5 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[#141413]">
              <FileCheck2 className="h-3.5 w-3.5 text-[#166534]" />
              PDF Export
            </div>
            <p className="mt-1 text-[#5c5b56]">
              {health?.pdfReady
                ? `Ready via ${health.browserLabel}.`
                : "Install Chrome/Edge or run npx playwright install chromium."}
            </p>
          </div>
        </div>
      </section>

      {/* Candidate Profile */}
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-[#141413]">
          <UserCheck className="h-4 w-4 text-[#166534]" />
          Candidate Profile
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="full-name" label="Full name">
            <input id="full-name" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your full name" className="paper-input" />
          </Field>
          <Field id="email" label="Email address">
            <input id="email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" className="paper-input" />
          </Field>
          <Field id="phone" label="Phone number">
            <input id="phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 98765 43210" className="paper-input" />
          </Field>
          <Field id="location" label="Current location">
            <input id="location" value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="Bengaluru, India" className="paper-input" />
          </Field>
          <Field id="linkedin" label="LinkedIn URL">
            <input id="linkedin" value={form.linkedinUrl} onChange={(e) => update("linkedinUrl", e.target.value)} placeholder="https://linkedin.com/in/..." className="paper-input" />
          </Field>
          <Field id="portfolio" label="Portfolio / GitHub URL">
            <input id="portfolio" value={form.portfolioUrl} onChange={(e) => update("portfolioUrl", e.target.value)} placeholder="https://github.com/..." className="paper-input" />
          </Field>
          <Field id="target-role" label="Default target role">
            <input id="target-role" value={form.targetRole} onChange={(e) => update("targetRole", e.target.value)} placeholder="Data Analyst" className="paper-input" />
          </Field>
          <Field id="yoe" label="Years of experience">
            <input id="yoe" type="number" min="0" value={form.yearsOfExperience} onChange={(e) => update("yearsOfExperience", e.target.value)} className="paper-input" />
          </Field>
          <Field id="skills" label="Core skills" hint="(comma-separated)" className="sm:col-span-2">
            <input id="skills" value={form.skillsText} onChange={(e) => update("skillsText", e.target.value)} placeholder="SQL, Python, Power BI, React, Node.js" className="paper-input" />
          </Field>
        </div>
      </section>

      {/* Auto-Apply Rules */}
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-[#141413]">
          <SlidersHorizontal className="h-4 w-4 text-[#b45309]" />
          Job Radar &amp; Apply Rules
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-[#e6e4de] bg-[#fafaf8] p-3.5">
            <div className="flex items-center justify-between text-xs font-medium text-[#5c5b56]">
              <span>Minimum ATS score to proceed</span>
              <span className="font-mono text-sm font-bold text-[#166534]">{form.minAtsScore}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={form.minAtsScore}
              onChange={(e) => update("minAtsScore", Number(e.target.value))}
              aria-label="Minimum ATS score threshold"
              className="w-full accent-[#166534]"
            />
          </div>

          <Field id="max-apps" label="Max applications per day">
            <input id="max-apps" type="number" min="1" max="100" value={form.maxApplicationsPerDay} onChange={(e) => update("maxApplicationsPerDay", Number(e.target.value))} className="paper-input" />
          </Field>

          <Field id="pref-loc" label="Preferred locations" hint="(comma-separated)">
            <input id="pref-loc" value={form.preferredLocationsText} onChange={(e) => update("preferredLocationsText", e.target.value)} placeholder="Remote, Bengaluru" className="paper-input" />
          </Field>

          <Field id="keywords" label="Default job keywords" hint="(comma-separated)">
            <input id="keywords" value={form.jobKeywordsText} onChange={(e) => update("jobKeywordsText", e.target.value)} placeholder="Data Analyst, BI, SQL" className="paper-input" />
          </Field>

          <Field id="excluded" label="Excluded companies" hint="(hidden from Job Radar)" className="sm:col-span-2">
            <input id="excluded" value={form.excludedCompaniesText} onChange={(e) => update("excludedCompaniesText", e.target.value)} placeholder="e.g. Acme Staffing, SpamCorp" className="paper-input" />
          </Field>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Toggle checked={form.autoApplyEnabled} onChange={(v) => update("autoApplyEnabled", v)} label="Auto-Apply" hint="Enable assisted workflow" />
          <Toggle checked={form.autoSubmit} onChange={(v) => update("autoSubmit", v)} label="Auto-Submit" hint="Only if no login/CAPTCHA" />
          <Toggle checked={form.remoteOnly} onChange={(v) => update("remoteOnly", v)} label="Remote Only" hint="Default feed filter" />
        </div>
      </section>

      {/* Platform Accounts */}
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#141413]">Platform Account Identifiers</h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#eef7f1] px-2.5 py-0.5 text-[11px] font-semibold text-[#166534] ring-1 ring-[#cce4d4]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero plaintext passwords
          </span>
        </div>
        <p className="mb-4 text-xs text-[#5c5b56]">
          Stores email identifiers only. Sign in directly in the browser when a site requires login or MFA.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="li-email" label="LinkedIn email">
            <input id="li-email" value={form.linkedinEmail} onChange={(e) => update("linkedinEmail", e.target.value)} placeholder="you@email.com" className="paper-input" />
          </Field>
          <Field id="indeed-email" label="Indeed email">
            <input id="indeed-email" value={form.indeedEmail} onChange={(e) => update("indeedEmail", e.target.value)} placeholder="you@email.com" className="paper-input" />
          </Field>
          <Field id="naukri-email" label="Naukri email">
            <input id="naukri-email" value={form.naukriEmail} onChange={(e) => update("naukriEmail", e.target.value)} placeholder="you@email.com" className="paper-input" />
          </Field>
        </div>
      </section>

      <div className="sticky bottom-4 flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#141413] px-6 py-3 text-xs font-semibold text-white shadow-lg transition hover:bg-[#2a2a28] disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}