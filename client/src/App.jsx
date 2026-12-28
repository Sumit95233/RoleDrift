import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowUpRight, Flame } from "lucide-react";
import LandingHero from "./components/LandingHero.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Settings from "./pages/Settings.jsx";
import PlasmaAmbientCanvas from "./components/PlasmaAmbientCanvas.jsx";
import { getHealth } from "./services/api.js";

const NAV_ITEMS = [
  { id: "home", label: "Manifesto", hash: "#overview" },
  { id: "dashboard", label: "Studio", hash: "#workspace" },
  { id: "settings", label: "Controls", hash: "#settings" },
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
  const [scrollPct, setScrollPct] = useState(0);
  const [launchRole, setLaunchRole] = useState("");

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

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const apiOnline = Boolean(health?.status === "ok");

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col bg-[#060204] text-[#fff5f5]">
        <PlasmaAmbientCanvas />

        <header className="sticky top-0 z-40 border-b border-[#ff2a4a]/20 bg-[#070204]/82 backdrop-blur-xl">
          <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
            <button
              type="button"
              onClick={() => goTo("home")}
              className="group flex shrink-0 items-center gap-2.5 text-left"
            >
              <span className="plasma-pulse-dot flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff1e3c] via-[#d90429] to-[#ff6a2a] text-white transition-transform duration-200 group-hover:scale-105">
                <Flame className="h-4 w-4" />
              </span>
              <span className="font-display text-[17px] font-bold tracking-tight text-white">
                JobPilot
              </span>
              <span className="hidden rounded-md border border-[#ff2a4a]/35 bg-[#ff1e3c]/14 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ff8a75] sm:inline-block">
                AI
              </span>
            </button>

            <nav
              aria-label="Primary navigation"
              className="flex items-center gap-1 rounded-full border border-[#ff2a4a]/22 bg-[#110408]/85 p-1 backdrop-blur-md"
            >
              {NAV_ITEMS.map((item) => {
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goTo(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:px-5 sm:text-[13px] ${
                      active ? "text-white" : "text-[#c4a2a8] hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="primary-nav-pill"
                        transition={{ type: "spring", stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#ff1e3c] to-[#ff5e3a] shadow-[0_0_22px_rgba(255,30,60,0.65)]"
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
                className="inline-flex items-center gap-2 rounded-full border border-[#ff2a4a]/22 bg-[#120408]/85 px-3.5 py-1.5 font-mono text-[11px] font-medium text-[#d4b8bc] transition hover:border-[#ff2a4a]/55 hover:text-white"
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
                className="plasma-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold tracking-wide"
              >
                Launch
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Razor-thin glowing horizontal plasma scroll progress beam */}
          <div className="pointer-events-none relative h-[2px] w-full bg-transparent">
            <div
              style={{ width: `${scrollPct}%` }}
              className="h-full bg-gradient-to-r from-[#ff1e3c] via-[#ff5e3a] to-[#ffd2b8] shadow-[0_0_12px_rgba(255,30,60,0.9)] transition-[width] duration-150"
            />
          </div>
        </header>

        <main className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 12, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {activePage === "home" ? (
                <LandingHero
                  health={health}
                  onLaunchWorkspace={(role) => goTo("dashboard", typeof role === "string" ? role : "")}
                  onOpenSettings={() => goTo("settings")}
                />
              ) : activePage === "dashboard" ? (
                <Dashboard health={health} onRefreshHealth={checkHealth} initialRoleQuery={launchRole} onConsumeRoleQuery={() => setLaunchRole("")} />
              ) : (
                <Settings health={health} onRefreshHealth={checkHealth} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="relative z-10 mt-14 border-t border-[#ff2a4a]/20 bg-[#070204]/80 py-7 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 font-mono text-[11px] text-[#9a7c82] sm:px-8 lg:px-12">
            <span className="font-semibold text-[#e6cbd0]">
              JobPilot &mdash; Signal Engine &middot; Gemini 2.5 Flash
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