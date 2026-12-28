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
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-[#f4f4ee]/[0.08] bg-[#070806]/75 px-4 py-3 text-left transition hover:border-[#c8ff3d]/35"
    >
      <div>
        <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#f4f4ee]">
          {label}
        </div>
        {hint && <div className="mt-0.5 text-[11px] text-[#8a9285]">{hint}</div>}
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          checked ? "bg-[#c8ff3d]" : "bg-[#1e221b]"
        }`}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 520, damping: 32 }}
          className={`inline-block h-4 w-4 rounded-full shadow ${
            checked ? "translate-x-6 bg-[#070806]" : "translate-x-1 bg-[#8a9285]"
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
          text: err.response?.data?.error || "Backend offline — start server/ to persist settings.",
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
      setFeedback({ type: "success", text: "Flight rules saved successfully." });
    } catch (err) {
      setFeedback({ type: "error", text: err.response?.data?.error || err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 font-mono text-xs uppercase tracking-widest text-[#8a9285]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#c8ff3d]" />
        LOADING CONFIG...
      </div>
    );
  }

  const inputClass =
    "rounded-xl border border-[#f4f4ee]/10 bg-[#070806]/80 px-3.5 py-2.5 text-sm text-[#f4f4ee] placeholder:text-[#6f776a] transition focus:border-[#c8ff3d] focus:bg-[#070806] focus:outline-none focus:ring-2 focus:ring-[#c8ff3d]/15";

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6 pb-8">
      <div>
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#ff9f1c]">
          SYSTEM CONFIG
        </span>
        <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#f4f4ee] sm:text-3xl">
          Pilot Profile &amp; Flight Rules
        </h2>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-sm ${
            feedback.type === "error"
              ? "border-[#ff4d4d]/40 bg-[#ff4d4d]/10 text-[#ff9d9d]"
              : feedback.type === "warning"
                ? "border-[#ff9f1c]/40 bg-[#ff9f1c]/10 text-[#ffcb7d]"
                : "border-[#c8ff3d]/40 bg-[#c8ff3d]/10 text-[#dcfca1]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <section className="cockpit-panel hud-corners rounded-2xl p-5 sm:p-6">
        <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-[#f4f4ee]">
          <UserCheck className="h-5 w-5 text-[#c8ff3d]" />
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
          <input value={form.skillsText} onChange={(e) => update("skillsText", e.target.value)} placeholder="Core skills (comma-separated, e.g. SQL, Python, Power BI)" className={`${inputClass} sm:col-span-2`} />
        </div>
      </section>

      <section className="cockpit-panel hud-corners rounded-2xl p-5 sm:p-6">
        <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-[#f4f4ee]">
          <SlidersHorizontal className="h-5 w-5 text-[#ff9f1c]" />
          Auto-Apply Rules
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 rounded-xl border border-[#f4f4ee]/[0.08] bg-[#070806]/75 p-3.5 text-xs text-[#a8b0a2]">
            <div className="flex items-center justify-between font-mono uppercase">
              <span>Min ATS Score</span>
              <span className="text-sm font-bold text-[#c8ff3d]">{form.minAtsScore}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={form.minAtsScore}
              onChange={(e) => update("minAtsScore", Number(e.target.value))}
              className="w-full accent-[#c8ff3d]"
            />
          </label>
          <label className="space-y-1.5 font-mono text-[11px] uppercase text-[#8a9285]">
            <span>Max Applications / Day</span>
            <input type="number" min="1" max="100" value={form.maxApplicationsPerDay} onChange={(e) => update("maxApplicationsPerDay", Number(e.target.value))} className={`w-full font-sans ${inputClass}`} />
          </label>
          <input value={form.preferredLocationsText} onChange={(e) => update("preferredLocationsText", e.target.value)} placeholder="Preferred locations (comma-separated)" className={inputClass} />
          <input value={form.jobKeywordsText} onChange={(e) => update("jobKeywordsText", e.target.value)} placeholder="Default job keywords (comma-separated)" className={inputClass} />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Toggle checked={form.autoApplyEnabled} onChange={(v) => update("autoApplyEnabled", v)} label="Auto-Apply" hint="Enable workflow" />
          <Toggle checked={form.autoSubmit} onChange={(v) => update("autoSubmit", v)} label="Auto-Submit" hint="Only if no gate" />
          <Toggle checked={form.remoteOnly} onChange={(v) => update("remoteOnly", v)} label="Remote Only" hint="Filter feed" />
        </div>
      </section>

      <section className="cockpit-panel hud-corners rounded-2xl p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-[#f4f4ee]">Platform Accounts</h3>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#c8ff3d]/35 bg-[#c8ff3d]/10 px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#c8ff3d]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero plaintext passwords
          </span>
        </div>
        <p className="mb-4 text-xs text-[#8a9285]">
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
          className="inline-flex items-center gap-2 rounded-xl bg-[#c8ff3d] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#070806] shadow-[0_12px_32px_-8px_rgba(200,255,61,0.5)] transition hover:scale-[1.02] hover:bg-[#d8ff70] active:scale-[0.98] disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "SAVING..." : "SAVE CONFIG"}
        </button>
      </div>
    </form>
  );
}