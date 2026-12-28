import { Flame, Globe, ShieldCheck, Sparkles, Zap } from "lucide-react";

const ITEMS = [
  { icon: Sparkles, label: "ADAPTIVE AI REWRITE ENGINE", tone: "text-[#ff8570]" },
  { icon: Globe, label: "GREENHOUSE ATS", tone: "text-[#fff5f5]" },
  { icon: Globe, label: "LEVER BOARDS", tone: "text-[#fff5f5]" },
  { icon: Zap, label: "REMOTEOK LIVE JSON", tone: "text-[#10f5a0]" },
  { icon: Globe, label: "WEWORKREMOTELY RSS", tone: "text-[#fff5f5]" },
  { icon: Globe, label: "REMOTIVE API", tone: "text-[#fff5f5]" },
  { icon: Globe, label: "JOBICY GEO FEED", tone: "text-[#fff5f5]" },
  { icon: Globe, label: "HIMALAYAS GLOBAL", tone: "text-[#fff5f5]" },
  { icon: Globe, label: "ARBEITNOW ATS", tone: "text-[#fff5f5]" },
  { icon: Flame, label: "A4 SINGLE-COLUMN PDF FORGE", tone: "text-[#ff9d2e]" },
  { icon: ShieldCheck, label: "ZERO FAKE SKILLS · ZERO PASSWORDS", tone: "text-[#10f5a0]" },
];

export default function PlasmaTicker() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div
      className="relative overflow-hidden border-y border-[#ff2a4a]/25 bg-gradient-to-r from-[#120408] via-[#1c060b] to-[#120408] py-3 [contain:layout_paint_style] shadow-[0_0_28px_-18px_rgba(255,30,60,0.55)]"
      aria-label="Live RoleDrift feed sources ticker"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[#0a0204] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[#0a0204] to-transparent" />

      <div className="plasma-marquee-track items-center gap-8">
        {repeated.map((item, idx) => {
          const Icon = item.icon;
          return (
            <span
              key={`${item.label}-${idx}`}
              className="inline-flex shrink-0 items-center gap-2 font-mono text-[11px] font-bold tracking-[0.18em]"
            >
              <Icon className={`h-3.5 w-3.5 ${item.tone}`} />
              <span className={item.tone}>{item.label}</span>
              <span className="ml-4 inline-block h-1.5 w-1.5 rounded-full bg-[#ff2a4a] shadow-[0_0_8px_#ff2a4a]" />
            </span>
          );
        })}
      </div>
    </div>
  );
}