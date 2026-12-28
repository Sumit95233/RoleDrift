import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from "framer-motion";
import { Crosshair, Radar, SlidersHorizontal, Terminal } from "lucide-react";
import LandingHero from "./components/LandingHero.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Settings from "./pages/Settings.jsx";

const NAV_ITEMS = [
  { id: "home", label: "Flight Deck", icon: Radar },
  { id: "dashboard", label: "Workspace", icon: Terminal },
  { id: "settings", label: "Config", icon: SlidersHorizontal },
];

function LiveClock() {
  const [timeStr, setTimeStr] = useState("");
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-IN", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="hidden items-center gap-2 rounded-full border border-[#f4f4ee]/10 bg-[#0e110c]/90 px-3 py-1 font-mono text-[11px] text-[#8a9285] lg:flex">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c8ff3d] opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#c8ff3d]" />
      </span>
      <span className="text-[#f4f4ee]">{timeStr}</span>
      <span>IST</span>
    </div>
  );
}

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const goTo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[#070806] text-[#f4f4ee]">
        {/* Global Tactical Backdrop */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="radar-grid absolute inset-0" />
          <div className="scanline-overlay absolute inset-0" />
          <div className="beacon-blob absolute -right-40 top-10 h-[28rem] w-[28rem] rounded-full bg-[#c8ff3d]/[0.07] blur-[140px]" />
          <div className="beacon-blob absolute -left-32 bottom-0 h-[26rem] w-[26rem] rounded-full bg-[#ff9f1c]/[0.06] blur-[140px]" />
        </div>

        {/* Sticky Cockpit Header */}
        <header className="sticky top-0 z-40 border-b border-[#f4f4ee]/[0.07] bg-[#070806]/82 backdrop-blur-xl">
          {/* Scroll-linked Acid-Lime Progress Beam */}
          <motion.div
            style={{ scaleX }}
            className="h-[2px] w-full origin-left bg-gradient-to-r from-[#c8ff3d] via-[#ff9f1c] to-[#c8ff3d]"
          />

          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={() => goTo("home")}
              className="group flex items-center gap-3 text-left"
            >
              <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#c8ff3d]/50 bg-[#c8ff3d]/10 text-[#c8ff3d] shadow-[0_0_24px_rgba(200,255,61,0.2)] transition group-hover:bg-[#c8ff3d] group-hover:text-[#070806]">
                <Crosshair className="h-5 w-5 transition-transform duration-500 group-hover:rotate-90" />
              </div>
              <div>
                <h1 className="font-display text-base font-extrabold leading-none tracking-tight text-[#f4f4ee]">
                  JOBPILOT<span className="text-[#c8ff3d]">.AI</span>
                </h1>
                <p className="mt-1 hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[#8a9285] sm:block">
                  ATS TELEMETRY • LIVE RADAR
                </p>
              </div>
            </button>

            <div className="flex items-center gap-3">
              <LiveClock />
              <nav className="relative flex items-center gap-1 rounded-xl border border-[#f4f4ee]/[0.09] bg-[#0e110c]/90 p-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goTo(item.id)}
                      className={`relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition sm:px-3.5 ${
                        active ? "text-[#070806]" : "text-[#8a9285] hover:text-[#f4f4ee]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="cockpit-nav-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#c8ff3d] shadow-[0_0_24px_rgba(200,255,61,0.4)]"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5" />
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </header>

        {/* Animated Page Container */}
        <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {activePage === "home" ? (
                <LandingHero
                  onLaunchWorkspace={() => goTo("dashboard")}
                  onOpenSettings={() => goTo("settings")}
                />
              ) : activePage === "dashboard" ? (
                <Dashboard />
              ) : (
                <Settings />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Tactical Footer */}
        <footer className="relative z-10 border-t border-[#f4f4ee]/[0.07] bg-[#070806]/75 py-6 text-xs text-[#8a9285]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
            <span className="font-mono uppercase tracking-wider">
              JOBPILOT.AI // SYS.READY
            </span>
            <span className="font-mono text-[11px]">
              FEEDS: <span className="text-[#c8ff3d]">ATS</span> · REMOTEOK · WWR · REMOTIVE · JOBICY · HIMALAYAS · ARBEITNOW
            </span>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}