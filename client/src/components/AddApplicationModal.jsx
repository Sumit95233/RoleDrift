import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, Loader2, Plus, X } from "lucide-react";

const SOURCES = ["LinkedIn", "Naukri", "Internshala", "Indeed", "Wellfound", "Company Site", "Referral", "Other"];
const INITIAL_STAGES = [
  { value: "queued", label: "Saved / To Apply" },
  { value: "applied", label: "Applied" },
  { value: "screening", label: "Screening / OA" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

const EMPTY = {
  title: "",
  company: "",
  location: "Remote",
  source: "LinkedIn",
  status: "applied",
  salary: "",
  applyUrl: "",
  recruiterContact: "",
  followUpDate: "",
  notes: "",
};

export default function AddApplicationModal({ open, onClose, onCreate }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.__roledriftLenis?.stop?.();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      window.__roledriftLenis?.start?.();
    };
  }, [open, onClose]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.company.trim()) {
      setErr("Role title and company name are required.");
      return;
    }
    setErr("");
    setSaving(true);
    try {
      await onCreate({
        title: form.title.trim(),
        company: form.company.trim(),
        location: form.location.trim() || "Remote",
        source: form.source,
        status: form.status,
        salary: form.salary.trim(),
        applyUrl: form.applyUrl.trim(),
        recruiterContact: form.recruiterContact.trim(),
        followUpDate: form.followUpDate || null,
        notes: form.notes.trim(),
      });
      setForm(EMPTY);
      onClose();
    } catch (error) {
      setErr(error?.response?.data?.error || error.message || "Could not save application.");
    } finally {
      setSaving(false);
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-lenis-prevent
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Add job application"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/82 p-2 backdrop-blur-sm sm:p-6"
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            data-lenis-prevent
            className="plasma-panel plasma-corners flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-[0_32px_90px_rgba(0,0,0,0.92)]"
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#ff2a4a]/25 bg-[#0c0306] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#ff2a4a]/40 bg-[#ff1e3c]/16 text-[#ff5e3a]">
                  <Briefcase className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-white">Log Job Application</h3>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#9a7c82]">
                    Track applications from LinkedIn, Naukri, referrals &amp; direct portals
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close add application modal"
                className="rounded-lg border border-[#ff2a4a]/30 bg-[#1a070d] p-1.5 text-[#f0d8dc] transition hover:border-[#ff5e3a] hover:bg-[#ff2a4a]/25 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3.5 overflow-y-auto p-5 sm:grid-cols-2">
              {err && (
                <div className="rounded-xl border border-[#ff2a4a]/50 bg-[#ff1e3c]/15 px-3.5 py-2 text-xs text-[#ffb5c0] sm:col-span-2">
                  {err}
                </div>
              )}

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#c4a2a8]">
                  Role Title *
                </label>
                <input required value={form.title} onChange={set("title")} placeholder="e.g. Data Analyst" className="paper-input text-xs" />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#c4a2a8]">
                  Company *
                </label>
                <input required value={form.company} onChange={set("company")} placeholder="e.g. Razorpay" className="paper-input text-xs" />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#c4a2a8]">
                  Current Stage
                </label>
                <select value={form.status} onChange={set("status")} className="paper-input text-xs">
                  {INITIAL_STAGES.map((st) => (
                    <option key={st.value} value={st.value}>{st.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#c4a2a8]">
                  Source Platform
                </label>
                <select value={form.source} onChange={set("source")} className="paper-input text-xs">
                  {SOURCES.map((src) => (
                    <option key={src} value={src}>{src}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#c4a2a8]">
                  Location
                </label>
                <input value={form.location} onChange={set("location")} placeholder="Bengaluru / Remote" className="paper-input text-xs" />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#c4a2a8]">
                  Salary / CTC (optional)
                </label>
                <input value={form.salary} onChange={set("salary")} placeholder="e.g. 8-12 LPA" className="paper-input text-xs" />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#c4a2a8]">
                  Follow-up Date (optional)
                </label>
                <input type="date" value={form.followUpDate} onChange={set("followUpDate")} className="paper-input text-xs" />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#c4a2a8]">
                  Recruiter / Referral Contact
                </label>
                <input value={form.recruiterContact} onChange={set("recruiterContact")} placeholder="Name, email, or LinkedIn" className="paper-input text-xs" />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#c4a2a8]">
                  Job Listing URL (optional)
                </label>
                <input type="url" value={form.applyUrl} onChange={set("applyUrl")} placeholder="https://..." className="paper-input text-xs" />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#c4a2a8]">
                  Notes / Interview Round / Prep
                </label>
                <textarea rows={3} value={form.notes} onChange={set("notes")} placeholder="Applied via referral, SQL test link expected Friday..." className="paper-input text-xs" />
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#ff2a4a]/20 bg-[#0c0306] px-5 py-3.5">
              <button type="button" onClick={onClose} className="plasma-btn-secondary rounded-xl px-4 py-2 font-mono text-[11px] font-bold uppercase">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="plasma-btn-primary redline-clip inline-flex items-center gap-1.5 px-5 py-2 font-mono text-[11px] font-bold uppercase disabled:opacity-60">
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                Save to Tracker
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
