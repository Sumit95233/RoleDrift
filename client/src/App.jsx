import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Flame } from "lucide-react";
import Lenis from "lenis";
import LandingHero from "./components/LandingHero.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Settings from "./pages/Settings.jsx";
import TrackerPage from "./pages/TrackerPage.jsx";
import PlasmaAmbientCanvas from "./components/PlasmaAmbientCanvas.jsx";
import { getApplyLogs, getHealth } from "./services/api.js";

const NAV_ITEMS = [
  { id: "home", label: "Manifesto", hash: "#overview" },
  { id: "dashboard", label: "Studio", hash: "#workspace" },
  { id: "tracker", label: "Tracker", hash: "#tracker" },
  { id: "settings", label: "Controls", hash: "#settings" },
];

const pageFromHash = () => {
  const hash = (window.location.hash || "").toLowerCase();
  if (hash === "#workspace" || hash === "#dashboard") return "dashboard";
  if (hash === "#tracker" || hash === "#applications") return "tracker";
  if (hash === "#settings") return "settings";
  return "home";
};

export default function App() {
  const [activePage, setActivePage] = useState(pageFromHash);
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(false);
  const [launchRole, setLaunchRole] = useState("");
  const [trackerCount, setTrackerCount] = useState(0);
  const progressRef = useRef(null);
  const lenisRef = useRef(null);

  const checkHealth = useCallback(async () => {
    try {
      const data = await getHealth();
      setHealth(data);
      setHealthError(false);
    } catch {
      setHealth(null);
      setHealthError(true);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    getApplyLogs().then((d) => setTrackerCount((d.applications || []).length)).catch(() => {});
    const onHashChange = () => setActivePage(pageFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [checkHealth]);

  // Butter-smooth inertia wheel scrolling via Lenis (auto-disabled for reduced motion)
  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      lerp: 0.095,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1.0,
    });
    lenisRef.current = lenis;
    window.__roledriftLenis = lenis;

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      if (window.__roledriftLenis === lenis) delete window.__roledriftLenis;
    };
  }, []);

  // Zero-rerender GPU scroll-progress beam (pure transform: scaleX, zero React setState!)
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const bar = progressRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, (window.scrollY || 0) / max));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [activePage]);

  const goTo = (page, roleQuery = "") => {
    if (roleQuery) setLaunchRole(roleQuery);
    setActivePage(page);
    const target = NAV_ITEMS.find((n) => n.id === page)?.hash || "#overview";
    if (window.location.hash !== target) {
      window.history.pushState(null, "", target);
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 0.75 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const apiOnline = Boolean(health?.status === "ok");

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#060204] text-[#fff5f5]">
        <PlasmaAmbientCanvas />

        <header
          style={{ transform: "translateZ(0)" }}
          className="sticky top-0 z-40 border-b border-[#ff2a4a]/26 bg-[#070204] shadow-[0_12px_30px_-14px_rgba(0,0,0,0.95)] will-change-transform"
        >
          <div className="mx-auto max-w-[1800px] px-3 sm:px-7 lg:px-10">
            <div className="flex h-[54px] items-center justify-between gap-2 md:h-[68px] md:gap-4">
              <button type="button" onClick={() => goTo("home")} className="group flex shrink-0 items-center gap-2 text-left md:gap-2.5">
                <span className="plasma-pulse-dot flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff1e3c] via-[#d90429] to-[#ff6a2a] text-white transition-transform duration-200 group-hover:scale-105 md:h-9 md:w-9">
                  <Flame className="h-4 w-4" />
                </span>
                <span className="font-display text-[15px] font-bold tracking-tight text-white md:text-[17px]">RoleDrift</span>
                <span className="hidden rounded-md border border-[#ff2a4a]/35 bg-[#ff1e3c]/14 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ff8a75] sm:inline-block">AI</span>
              </button>

              <nav aria-label="Primary navigation" className="hidden items-center gap-1 rounded-full border border-[#ff2a4a]/22 bg-[#110408]/95 p-1 md:flex">
                {NAV_ITEMS.map((item) => {
                  const active = activePage === item.id;
                  return (
                    <button key={item.id} type="button" onClick={() => goTo(item.id)} aria-current={active ? "page" : undefined} className={`relative rounded-full px-5 py-1.5 text-[13px] font-semibold transition-colors ${active ? "text-white" : "text-[#c4a2a8] hover:text-white"}`}>
                      {active && <motion.span layoutId="primary-nav-pill" transition={{ type: "spring", stiffness: 460, damping: 34 }} className="absolute inset-0 rounded-full bg-gradient-to-r from-[#ff1e3c] to-[#ff5e3a] shadow-[0_0_20px_rgba(255,30,60,0.58)]" />}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        {item.label}
                        {item.id === "tracker" && trackerCount > 0 && <span className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] font-bold leading-none ${active ? "bg-white/25 text-white" : "bg-[#ff1738]/24 text-[#ff9b82]"}`}>{trackerCount}</span>}
                      </span>
                    </button>
                  );
                })}
              </nav>

              <button type="button" onClick={checkHealth} title={apiOnline ? "Backend healthy — click to refresh" : "Backend offline — click to retry"} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#ff2a4a]/22 bg-[#120408]/95 px-2.5 py-1 font-mono text-[9.5px] font-medium text-[#d4b8bc] transition hover:border-[#ff2a4a]/55 hover:text-white md:gap-2 md:px-3.5 md:py-1.5 md:text-[11px]">
                <span className={`h-2 w-2 rounded-full ${apiOnline ? "bg-[#10f5a0] shadow-[0_0_10px_#10f5a0]" : healthError ? "bg-[#ff9d2e] shadow-[0_0_10px_#ff9d2e]" : "bg-[#9a7c82]"}`} />
                <span className="hidden sm:inline">{apiOnline ? (health?.aiMode === "gemini" ? "ENGINE · LIVE" : "API · 7 FEEDS") : healthError ? "API OFFLINE" : "SYNCING…"}</span>
                <span className="sm:hidden">{apiOnline ? "LIVE" : healthError ? "OFFLINE" : "SYNC"}</span>
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="pb-2.5 md:hidden">
              <div className="grid grid-cols-4 gap-0.5 rounded-full border border-[#ff2a4a]/22 bg-[#110408]/95 p-1">
                {NAV_ITEMS.map((item) => {
                  const active = activePage === item.id;
                  return (
                    <button key={item.id} type="button" onClick={() => goTo(item.id)} aria-current={active ? "page" : undefined} className={`relative min-w-0 rounded-full px-1 py-1.5 text-center text-[11px] font-semibold transition-colors ${active ? "text-white" : "text-[#c4a2a8] hover:text-white"}`}>
                      {active && <motion.span layoutId="primary-nav-pill-mobile" transition={{ type: "spring", stiffness: 460, damping: 34 }} className="absolute inset-0 rounded-full bg-gradient-to-r from-[#ff1e3c] to-[#ff5e3a] shadow-[0_0_16px_rgba(255,30,60,0.52)]" />}
                      <span className="relative z-10 inline-flex items-center justify-center gap-1 truncate">
                        {item.label}
                        {item.id === "tracker" && trackerCount > 0 && <span className={`rounded-full px-1 py-0.5 font-mono text-[8px] font-bold leading-none ${active ? "bg-white/25 text-white" : "bg-[#ff1738]/24 text-[#ff9b82]"}`}>{trackerCount}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>

          {/* Pure GPU scaleX plasma scroll progress beam (zero React re-renders, zero reflow) */}
          <div className="pointer-events-none relative h-[2px] w-full overflow-hidden bg-transparent">
            <div
              ref={progressRef}
              style={{ transform: "scaleX(0)" }}
              className="h-full w-full origin-left bg-gradient-to-r from-[#ff1e3c] via-[#ff5e3a] to-[#ffd2b8] shadow-[0_0_10px_rgba(255,30,60,0.85)] will-change-transform"
            />
          </div>
        </header>

        <main className="relative z-10 mx-auto w-full min-w-0 max-w-[1800px] flex-1 px-3 py-5 sm:px-7 sm:py-7 lg:px-10 lg:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {activePage === "home" ? (
                <LandingHero
                  health={health}
                  onLaunchWorkspace={(role) => goTo("dashboard", typeof role === "string" ? role : "")}
                  onOpenSettings={() => goTo("settings")}
                />
              ) : activePage === "dashboard" ? (
                <Dashboard
                  health={health}
                  onRefreshHealth={checkHealth}
                  initialRoleQuery={launchRole}
                  onConsumeRoleQuery={() => setLaunchRole("")}
                  onOpenTracker={() => goTo("tracker")}
                  onTrackerCountChange={setTrackerCount}
                />
              ) : activePage === "tracker" ? (
                <TrackerPage
                  onOpenStudio={() => goTo("dashboard")}
                  onCountChange={setTrackerCount}
                />
              ) : (
                <Settings health={health} onRefreshHealth={checkHealth} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="relative z-10 mt-14 border-t border-[#ff2a4a]/20 bg-[#070204]/95 py-7">
          <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-3 px-4 font-mono text-[11px] text-[#9a7c82] sm:px-7 lg:px-10">
            <span className="font-semibold text-[#e6cbd0]">
              RoleDrift &mdash; AI Career &amp; Live Job Engine
            </span>
            <span>
              Greenhouse/Lever ATS &middot; RemoteOK &middot; WWR &middot; Remotive &middot; Jobicy &middot; Himalayas &middot; Arbeitnow
            </span>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
