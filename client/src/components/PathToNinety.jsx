import { useState } from "react";
import { Check, CheckCircle2, Link2, Loader2, Sparkles, Target, TrendingUp } from "lucide-react";
import TiltCard from "./TiltCard.jsx";

export default function PathToNinety({ report, user, boosting = false, onApplyUpgrades }) {
  const [linkedinUrl, setLinkedinUrl] = useState(user?.linkedinUrl || "");
  const [portfolioUrl, setPortfolioUrl] = useState(user?.portfolioUrl || "");
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [achievementsText, setAchievementsText] = useState("");

  if (!report || (!report.originalScore && !report.boostedScore)) return null;

  const currentScore = Number(report.boostedScore) || 0;
  const gapToNinety = Math.max(0, 90 - currentScore);
  const breakdown = (report.boostedScoreBreakdown?.length ? report.boostedScoreBreakdown : report.scoreBreakdown) || [];
  const structItem = breakdown.find((b) => b.key === "structure");
  const missingLinkedIn = Boolean(structItem?.detail?.toLowerCase().includes("linkedin")) && !user?.linkedinUrl;
  const missingKeywords = Array.isArray(report.missingKeywords) ? report.missingKeywords : [];

  const toggleSkill = (sk) => {
    setSelectedSkills((prev) =>
      prev.includes(sk) ? prev.filter((s) => s !== sk) : [...prev, sk]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const achievements = achievementsText
      .split("\n")
      .map((l) => l.replace(/^[•*\-]\s*/, "").trim())
      .filter(Boolean);

    await onApplyUpgrades({
      linkedinUrl: linkedinUrl.trim(),
      portfolioUrl: portfolioUrl.trim(),
      verifiedSkills: selectedSkills,
      verifiedAchievements: achievements,
    });
    setSelectedSkills([]);
    setAchievementsText("");
  };

  const hasChanges = Boolean(
    linkedinUrl.trim() ||
    portfolioUrl.trim() ||
    selectedSkills.length > 0 ||
    achievementsText.trim().length > 0
  );

  return (
    <TiltCard maxTilt={1.5} corners className="p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#10f5a0]">
            <Target className="h-3.5 w-3.5" />
            Honest Path to 90+
          </p>
          <h3 className="mt-0.5 font-display text-lg font-bold text-white">
            {gapToNinety === 0 ? (
              <span className="inline-flex items-center gap-2 text-[#10f5a0]">
                <CheckCircle2 className="h-5 w-5" />
                90+ Achieved &mdash; Verified Score: {currentScore}%
              </span>
            ) : (
              <>
                Real Score: <span className="text-[#ff6a55]">{currentScore}%</span> &middot; Add verified items to earn{" "}
                <span className="text-[#10f5a0]">+{gapToNinety} pts</span>
              </>
            )}
          </h3>
          <p className="mt-0.5 text-xs text-[#c4a2a8]">
            Zero fake scores &mdash; tick only real skills &amp; enter genuine outcomes to push your rewritten PDF higher legitimately.
          </p>
        </div>

        <span className="rounded-full border border-[#10f5a0]/35 bg-[#10f5a0]/10 px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#10f5a0]">
          Truth-Locked Engine
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 lg:grid-cols-12">
        {/* Column 1: Profile Links auto-attached to PDF */}
        <div className="space-y-2.5 rounded-xl border border-[#ff2a4a]/20 bg-[#090205]/85 p-4 lg:col-span-4">
          <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff8570]">
            <Link2 className="h-3.5 w-3.5" />
            Auto-Attach Contact Links
          </p>
          <div>
            <label className="mb-1 block font-mono text-[9px] uppercase text-[#c4a2a8]">
              LinkedIn URL {missingLinkedIn ? <span className="text-[#ff9d2e]">(missing +pts)</span> : ""}
            </label>
            <input
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/your-name"
              className="paper-input py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[9px] uppercase text-[#c4a2a8]">
              GitHub / Portfolio URL
            </label>
            <input
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://github.com/your-username"
              className="paper-input py-1.5 text-xs"
            />
          </div>
        </div>

        {/* Column 2: Tick verified missing role skills */}
        <div className="space-y-2.5 rounded-xl border border-[#ff9d2e]/25 bg-[#090205]/85 p-4 lg:col-span-4">
          <p className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ffbd6b]">
            <span>Tick Verified Skills Only</span>
            {selectedSkills.length > 0 && (
              <span className="text-[#10f5a0]">{selectedSkills.length} selected</span>
            )}
          </p>
          <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto pr-1">
            {missingKeywords.length > 0 ? (
              missingKeywords.map((sk) => {
                const active = selectedSkills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleSkill(sk)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10px] transition ${
                      active
                        ? "border-[#10f5a0] bg-[#10f5a0]/18 text-[#c9ffea]"
                        : "border-[#ff9d2e]/30 bg-[#1a0c04]/80 text-[#ffd8a8] hover:border-[#ff9d2e]"
                    }`}
                  >
                    {active && <Check className="h-3 w-3 text-[#10f5a0]" />}
                    {sk}
                  </button>
                );
              })
            ) : (
              <span className="text-xs text-[#10f5a0]">All target keywords covered!</span>
            )}
          </div>
        </div>

        {/* Column 3: Real project outcomes / metrics */}
        <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#10f5a0]/25 bg-[#07110d]/85 p-4 lg:col-span-4">
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#10f5a0]">
              <TrendingUp className="h-3.5 w-3.5" />
              Real Outcomes / Metrics
            </p>
            <textarea
              rows={3}
              value={achievementsText}
              onChange={(e) => setAchievementsText(e.target.value)}
              placeholder={"One genuine bullet per line, e.g.\nReduced weekly Excel reporting from 4 hrs to 30 mins\nTracked 12+ KPIs across 5 sales regions"}
              className="paper-input py-1.5 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={boosting || !hasChanges}
            className="plasma-btn-primary redline-clip inline-flex w-full items-center justify-center gap-1.5 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-45"
          >
            {boosting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {boosting ? "Re-Boosting..." : "Apply & Re-Boost Score"}
          </button>
        </div>
      </form>
    </TiltCard>
  );
}
