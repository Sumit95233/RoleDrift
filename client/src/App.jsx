import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { LayoutDashboard, Rocket, Settings as SettingsIcon, Sparkles } from "lucide-react";
import LandingHero from "./components/LandingHero.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Settings from "./pages/Settings.jsx";

const NAV_ITEMS = [
  { id: "home", label: "Overview", icon: Sparkles },
  { id: "dashboard", label: "Workspace", icon: LayoutDashboard },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

export default function App() {
  const [activePage, setActivePage] = useState("home");

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[#04060e] text-slate-100">
        {/* Global ambient background */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="cyber-grid absolute inset-0" />
          <div className="aurora-blob absolute -left-32 -top-24 h-96 w-96 rounded-full bg-indigo-600/18 blur-[120px]" />
          <div className="aurora-blob-delay absolute -right-24 top-20 h-80 w-80 rounded-full bg-cyan-500/14 blur-[110px]" />
          <div className="aurora-blob absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-purple-600/12 blur-[120px]" />
        </div>

        {/* Glassmorphic sticky header */}
        <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#04060e]/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={() => setActivePage("home")}
              className="group flex items-center gap-2.5 text-left"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-white shadow-[0_0_24px_rgba(99,102,241,0.5)] transition group-hover:scale-105">
                <Rocket className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-display text-base font-bold leading-none tracking-tight text-white">
                  JobPilot <span className="text-cyan-300">AI</span>
                </h1>
                <p className="mt-1 hidden text-[11px] text-slate-400 sm:block">
                  3D ATS Booster • Free Live Job Finder
                </p>
              </div>
            </button>

            <nav className="relative flex items-center gap-1 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActivePage(item.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`relative flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium transition sm:text-sm ${
                      active ? "text-white" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600/90 to-cyan-500/80 shadow-[0_4px_20px_rgba(99,102,241,0.45)]"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4" />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        {/* Main animated view switcher */}
        <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {activePage === "home" ? (
                <LandingHero
                  onLaunchWorkspace={() => {
                    setActivePage("dashboard");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  onOpenSettings={() => {
                    setActivePage("settings");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              ) : activePage === "dashboard" ? (
                <Dashboard />
              ) : (
                <Settings />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="relative z-10 border-t border-white/[0.06] bg-[#04060e]/60 py-6 text-center text-xs text-slate-500">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
            <span>JobPilot AI — Built with React, Vite, Tailwind CSS, Three.js &amp; Framer Motion</span>
            <span className="font-mono text-slate-400">7 Free Live Feeds: Direct ATS • RemoteOK • WWR RSS • Remotive • Jobicy • Himalayas • Arbeitnow</span>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}