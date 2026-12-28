import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowUpRight, Flame } from "lucide-react";
import LandingHero from "./components/LandingHero.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Settings from "./pages/Settings.jsx";
import PlasmaAmbientCanvas from "./components/PlasmaAmbientCanvas.jsx";
import PlasmaSideRails from "./components/PlasmaSideRails.jsx";
import { getHealth } from "./services/api.js";

const NAV_ITEMS = [
  { id: "home", label: "Overview", hash: "#overview" },
  { id: "dashboard", label: "Workspace", hash: "#workspace" },
  { id: "settings", label: "Settings", hash: "#settings" },
];

const pageFromHash = () => {
  const hash = (window.location.hash || "").toLowerCase();
  if (hash === "#workspace" || hash === "#dashboard") return "dashboard";
  if (hash === "#settings") return "settings";
  return "home";
};

export default function App() {
  const [activePage, setActivePage] = useState(pageFromHash);
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(false);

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
    const onHashChange = () => setActivePage(pageFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [checkHealth]);

  const goTo = (page) => {
    setActivePage(page);
    const target = NAV_ITEMS.find((n) => n.id === page)?.hash || "#overview";
    if (window.location.hash !== target) {
      window.history.pushState(null, "", target);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const apiOnline = Boolean(health?.status === "ok");

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col bg-[#050203] text-[#fff5f5]">
        <PlasmaAmbientCanvas />
        <PlasmaSideRails health={health} activePage={activePage} />

        <header className="sticky top-0 z-40 border-b border-[#ff2a4a]/20 bg-[#080204]/78 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-[1520px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 xl:px-14">
            <button
              type="button"
              onClick={() => goTo("home")}
              className="group flex shrink-0 items-center gap-2.5 text-left"
            >
              <span className="plasma-pulse-dot relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff1e3c] via-[#d90429] to-[#ff6a2a] text-white transition-transform duration-200 group-hover:scale-105">
                <Flame className="h-4.5 w-4.5" />
              </span>
              <span className="font-hero text-[16px] font-extrabold tracking-tight text-[#fff5f5]">
                JobPilot
              </span>
              <span className="hidden rounded-full border border-[#ff2a4a]/40 bg-[#ff1e3c]/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ff8570] sm:inline-block">
                AI
              </span>
            </button>

            <nav
              aria-label="Primary navigation"
              className="flex items-center gap-0.5 rounded-full border border-[#ff2a4a]/25 bg-[#120509]/80 p-1 backdrop-blur-md"
            >
              {NAV_ITEMS.map((item) => {
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goTo(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:text-[13px] ${
                      active ? "text-white" : "text-[#c4a2a8] hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="primary-nav-pill"
                        transition={{ type: "spring", stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#ff1e3c] to-[#ff5e3a] shadow-[0_0_20px_rgba(255,30,60,0.65)]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="hidden items-center gap-3 md:flex">
              <button
                type="button"
                onClick={checkHealth}
                title={apiOnline ? "Backend healthy — click to refresh" : "Backend offline — click to retry"}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#ff2a4a]/25 bg-[#140509]/80 px-3 py-1 font-mono text-[11px] font-medium text-[#d4b8bc] transition hover:border-[#ff2a4a]/60 hover:text-white"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    apiOnline
                      ? "bg-[#10f5a0] shadow-[0_0_10px_#10f5a0]"
                      : healthError
                        ? "bg-[#ff9d2e] shadow-[0_0_10px_#ff9d2e]"
                        : "bg-[#9a7c82]"
                  }`}
                />
                {apiOnline
                  ? health?.aiMode === "gemini"
                    ? "GEMINI · LIVE"
                    : "API · 7 FEEDS"
                  : healthError
                    ? "API OFFLINE"
                    : "SYNCING…"}
              </button>
              <button
                type="button"
                onClick={() => goTo("dashboard")}
                className="plasma-btn-primary inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-bold tracking-wide"
              >
                Launch
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </header>

        <main className="relative z-10 mx-auto w-full max-w-[1520px] flex-1 px-4 py-7 sm:px-6 lg:px-8 xl:px-14">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {activePage === "home" ? (
                <LandingHero
                  health={health}
                  onLaunchWorkspace={() => goTo("dashboard")}
                  onOpenSettings={() => goTo("settings")}
                />
              ) : activePage === "dashboard" ? (
                <Dashboard health={health} onRefreshHealth={checkHealth} />
              ) : (
                <Settings health={health} onRefreshHealth={checkHealth} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="relative z-10 mt-14 border-t border-[#ff2a4a]/20 bg-[#080204]/75 py-7 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-3 px-4 font-mono text-[11px] text-[#9a7c82] sm:px-6 lg:px-8 xl:px-14">
            <span className="font-semibold text-[#d4b8bc]">
              JOBPILOT AI // CRIMSON PLASMA ENGINE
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