import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Save, ShieldCheck, SlidersHorizontal, UserCheck } from "lucide-react";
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
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-slate-950/50 px-4 py-3 text-left transition hover:border-white/15"
    >
      <div>
        <div className="text-sm font-medium text-white">{label}</div>
        {hint && <div className="text-xs text-slate-400">{hint}</div>}
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          checked ? "bg-gradient-to-r from-indigo-500 to-cyan-400" : "bg-slate-800"
        }`}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
          className={`inline-block h-4 w-4 rounded-full bg-white shadow ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
    </button>
  );
}

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
          linkedinEmail: user.credentials?.linkedinEmail || "",
          indeedEmail: user.credentials?.indeedEmail || "",
          naukriEmail: user.credentials?.naukriEmail || "",
        });
      } catch (err) {
        setFeedback({
          type: "warning",
          text:
            err.response?.data?.error ||
            "Backend offline — you can preview settings, start server/ to save to MongoDB.",
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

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
        },
        credentials: {
          linkedinEmail: form.linkedinEmail,
          indeedEmail: form.indeedEmail,
          naukriEmail: form.naukriEmail,
        },
      });
      setFeedback({ type: "success", text: "Settings saved successfully." });
    } catch (err) {
      setFeedback({ type: "error", text: err.response?.data?.error || err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-cyan-400" />
        Loading preferences...
      </div>
    );
  }

  const inputClass =
    "rounded-xl border border-white/10 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition focus:border-cyan-400 focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-cyan-500/20";

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6 pb-8">
      <div>
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-indigo-300">
          Preferences
        </span>
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Profile &amp; Automation Rules
        </h2>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-sm ${
            feedback.type === "error"
              ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
              : feedback.type === "warning"
                ? "border-amber-500/40 bg-amber-500/10 text-amber-200"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
          <UserCheck className="h-5 w-5 text-cyan-300" />
          Candidate Profile
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Full Name" className={inputClass} />
          <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="Email Address" className={inputClass} />
          <input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="Phone Number" className={inputClass} />
          <input value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="Current Location" className={inputClass} />
          <input value={form.linkedinUrl} onChange={(e) => update("linkedinUrl", e.target.value)} placeholder="LinkedIn URL" className={inputClass} />
          <input value={form.portfolioUrl} onChange={(e) => update("portfolioUrl", e.target.value)} placeholder="Portfolio / GitHub URL" className={inputClass} />
          <input value={form.targetRole} onChange={(e) => update("targetRole", e.target.value)} placeholder="Default Target Role" className={inputClass} />
          <input type="number" min="0" value={form.yearsOfExperience} onChange={(e) => update("yearsOfExperience", e.target.value)} placeholder="Years of Experience" className={inputClass} />
          <input value={form.skillsText} onChange={(e) => update("skillsText", e.target.value)} placeholder="Core skills (comma-separated, e.g. React, Node.js, MongoDB)" className={`${inputClass} sm:col-span-2`} />
        </div>
      </section>

      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
          <SlidersHorizontal className="h-5 w-5 text-indigo-300" />
          Auto-Apply Rules
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 rounded-xl border border-white/[0.08] bg-slate-950/50 p-3.5 text-xs text-slate-300">
            <div className="flex items-center justify-between">
              <span>Minimum ATS Score</span>
              <span className="font-mono text-sm font-bold text-cyan-300">{form.minAtsScore}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={form.minAtsScore}
              onChange={(e) => update("minAtsScore", Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </label>
          <label className="space-y-1.5 text-xs text-slate-300">
            <span>Max Applications Per Day</span>
            <input type="number" min="1" max="100" value={form.maxApplicationsPerDay} onChange={(e) => update("maxApplicationsPerDay", Number(e.target.value))} className={`w-full ${inputClass}`} />
          </label>
          <input value={form.preferredLocationsText} onChange={(e) => update("preferredLocationsText", e.target.value)} placeholder="Preferred locations (comma-separated)" className={inputClass} />
          <input value={form.jobKeywordsText} onChange={(e) => update("jobKeywordsText", e.target.value)} placeholder="Default job keywords (comma-separated)" className={inputClass} />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Toggle
            checked={form.autoApplyEnabled}
            onChange={(v) => update("autoApplyEnabled", v)}
            label="Auto-Apply"
            hint="Enable workflow"
          />
          <Toggle
            checked={form.autoSubmit}
            onChange={(v) => update("autoSubmit", v)}
            label="Auto-Submit"
            hint="Only if no gate"
          />
          <Toggle
            checked={form.remoteOnly}
            onChange={(v) => update("remoteOnly", v)}
            label="Remote Only"
            hint="Filter feed"
          />
        </div>
      </section>

      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-white">Platform Accounts</h3>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            No plaintext passwords stored
          </span>
        </div>
        <p className="mb-4 text-xs text-slate-400">
          Store account email identifiers only. Sign in directly inside the Playwright window when prompted.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <input value={form.linkedinEmail} onChange={(e) => update("linkedinEmail", e.target.value)} placeholder="LinkedIn email" className={inputClass} />
          <input value={form.indeedEmail} onChange={(e) => update("indeedEmail", e.target.value)} placeholder="Indeed email" className={inputClass} />
          <input value={form.naukriEmail} onChange={(e) => update("naukriEmail", e.target.value)} placeholder="Naukri email" className={inputClass} />
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </form>
  );
}