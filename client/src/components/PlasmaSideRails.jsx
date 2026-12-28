import { useEffect, useState } from "react";

const PAGE_CODE = { home: "OVR", dashboard: "WKS", settings: "CFG" };

export default function PlasmaSideRails({ health, activePage = "home" }) {
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [activePage]);

  const geminiLive = health?.aiMode === "gemini";
  const dbOk = health?.dbState === "connected";
  const eqDelays = [0, 0.2, 0.45, 0.15, 0.6, 0.35, 0.5];

  return (
    <>
      {/* Left Reactor Telemetry Rail (visible on 2xl or >=1280px wide viewports) */}
      <aside
        aria-hidden="true"
        className="pointer-events-none fixed left-3 top-24 bottom-8 z-20 hidden w-9 flex-col items-center justify-between py-2 xl:flex"
      >
        <div className="flex flex-col items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#ff2a4a] shadow-[0_0_12px_#ff2a4a] plasma-pulse-dot" />
          <span className="font-mono text-[9px] font-bold tracking-[0.28em] text-[#ff8570]/80 [writing-mode:vertical-rl] rotate-180">
            CORE // 60FPS
          </span>
        </div>

        {/* Vertical precision tick ruler */}
        <div className="flex flex-col items-center gap-2.5 opacity-60">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className={`block h-[1.5px] rounded-full ${
                i % 3 === 0 ? "w-5 bg-[#ff2a4a]" : "w-2.5 bg-[#ff5e3a]/50"
              }`}
            />
          ))}
        </div>

        {/* Live plasma equalizer bars */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-10 items-end gap-[3px]">
            {eqDelays.map((d, i) => (
              <span
                key={i}
                style={{ animationDelay: `${d}s`, height: `${22 + (i % 3) * 8}px` }}
                className="plasma-eq-bar w-[2.5px] rounded-full bg-gradient-to-t from-[#ff1e3c] via-[#ff5e3a] to-[#ffd0c2]"
              />
            ))}
          </div>
          <span className="font-mono text-[8px] font-bold tracking-[0.24em] text-[#9a7c82] [writing-mode:vertical-rl] rotate-180">
            7/7 FEEDS
          </span>
        </div>
      </aside>

      {/* Right Scroll & Status Telemetry Rail */}
      <aside
        aria-hidden="true"
        className="pointer-events-none fixed right-3 top-24 bottom-8 z-20 hidden w-9 flex-col items-center justify-between py-2 xl:flex"
      >
        <div className="flex flex-col items-center gap-2">
          <span className="rounded border border-[#ff2a4a]/40 bg-[#18060c]/85 px-1 py-1.5 font-mono text-[9px] font-bold tracking-[0.2em] text-[#ff8570] [writing-mode:vertical-rl]">
            {PAGE_CODE[activePage] || "OVR"}
          </span>
        </div>

        {/* Live Scroll Progress Plasma Beam */}
        <div className="flex flex-col items-center gap-2">
          <span className="font-mono text-[9px] font-bold text-[#ff8570]">{scrollPct}%</span>
          <div className="relative h-44 w-[3px] overflow-hidden rounded-full bg-white/[0.08]">
            <div
              style={{ height: `${scrollPct}%` }}
              className="absolute inset-x-0 top-0 rounded-full bg-gradient-to-b from-[#ff1e3c] via-[#ff5e3a] to-[#ffd2b8] shadow-[0_0_12px_#ff2a4a] transition-[height] duration-150"
            />
          </div>
          <span className="font-mono text-[8px] tracking-[0.22em] text-[#9a7c82] [writing-mode:vertical-rl]">
            SCROLL
          </span>
        </div>

        {/* System live micro beacons */}
        <div className="flex flex-col items-center gap-2.5 font-mono text-[8px] font-bold tracking-wider">
          <span className={`h-2 w-2 rounded-full ${geminiLive ? "bg-[#ff5e3a] shadow-[0_0_10px_#ff5e3a]" : "bg-[#9a7c82]"}`} />
          <span className={`h-2 w-2 rounded-full ${dbOk ? "bg-[#10f5a0] shadow-[0_0_10px_#10f5a0]" : "bg-[#ff9d2e]"}`} />
          <span className="text-[#9a7c82] [writing-mode:vertical-rl] rotate-180">
            {geminiLive ? "GEM-2.5" : "HEUR"}
          </span>
        </div>
      </aside>
    </>
  );
}