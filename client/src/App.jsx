import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import LandingHero from "./components/LandingHero.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Settings from "./pages/Settings.jsx";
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
      <div className="flex min-h-screen flex-col bg-[#fafaf8] text-[#141413]">
        <header className="sticky top-0 z-40 border-b border-[#e6e4de] bg-[#fafaf8]/90 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => goTo("home")}
              className="flex shrink-0 items-center gap-2.5 text-left"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#141413] font-display text-xs font-bold tracking-tight text-white">
                JP
              </span>
              <span className="font-display text-[15px] font-bold tracking-tight text-[#141413]">
                JobPilot
              </span>
              <span className="hidden rounded-full border border-[#e6e4de] bg-white px-2 py-0.5 text-[10px] font-medium text-[#5c5b56] sm:inline-block">
                AI
              </span>
            </button>

            <nav
              aria-label="Primary navigation"
              className="flex items-center gap-0.5 rounded-full border border-[#e6e4de] bg-[#f3f2ee] p-1"
            >
              {NAV_ITEMS.map((item) => {
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goTo(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={`relative rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:px-3.5 sm:text-[13px] ${
                      active ? "text-[#141413]" : "text-[#5c5b56] hover:text-[#141413]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="primary-nav-pill"
                        transition={{ type: "spring", stiffness: 450, damping: 36 }}
                        className="absolute inset-0 rounded-full bg-white shadow-[0_1px_3px_rgba(20,20,19,0.1)]"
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
                className="inline-flex items-center gap-1.5 rounded-full border border-transparent px-2 py-1 text-xs font-medium text-[#5c5b56] transition hover:border-[#e6e4de] hover:bg-white"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    apiOnline
                      ? "bg-[#166534]"
                      : healthError
                        ? "bg-[#b45309]"
                        : "bg-[#84827c]"
                  }`}
                />
                {apiOnline
                  ? `API live · ${health.freeJobSources?.length || 7} feeds`
                  : healthError
                    ? "API offline"
                    : "Checking API…"}
              </button>
              <button
                type="button"
                onClick={() => goTo("dashboard")}
                className="inline-flex items-center gap-1 rounded-full bg-[#141413] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#2a2a28]"
              >
                Open App
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {activePage === "home" ? (
                <LandingHero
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

        <footer className="mt-14 border-t border-[#e6e4de] bg-white/70 py-7">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-[#84827c] sm:px-6">
            <span className="font-medium text-[#5c5b56]">
              JobPilot AI &mdash; Resume ATS Booster &amp; Live Job Finder
            </span>
            <span>
              Sources: Greenhouse/Lever ATS &middot; RemoteOK &middot; WeWorkRemotely &middot; Remotive &middot; Jobicy &middot; Himalayas &middot; Arbeitnow
            </span>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}