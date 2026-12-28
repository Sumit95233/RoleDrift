import { useEffect, useRef } from "react";

/**
 * Full-viewport ambient red plasma ember layer (lightweight 2D Canvas).
 * Runs smoothly behind every route without competing with WebGL.
 */
export default function PlasmaAmbientCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize, { passive: true });

    const count = Math.min(72, Math.floor((width * height) / 24000));
    const embers = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 2.2,
      vy: 0.18 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.28,
      alpha: 0.18 + Math.random() * 0.55,
      hue: Math.random() > 0.35 ? "255,34,64" : "255,106,52",
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      frame += 0.016;

      for (const e of embers) {
        if (!prefersReduced) {
          e.y -= e.vy;
          e.x += e.vx + Math.sin(frame + e.phase) * 0.18;
          if (e.y < -12) {
            e.y = height + 12;
            e.x = Math.random() * width;
          }
          if (e.x < -12) e.x = width + 12;
          if (e.x > width + 12) e.x = -12;
        }

        const glowAlpha = e.alpha * (0.72 + 0.28 * Math.sin(frame * 2.1 + e.phase));
        const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 5.2);
        grad.addColorStop(0, `rgba(${e.hue},${glowAlpha})`);
        grad.addColorStop(0.35, `rgba(${e.hue},${glowAlpha * 0.32})`);
        grad.addColorStop(1, `rgba(${e.hue},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 5.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Deep radial crimson plasma nebula blooms */}
      <div className="absolute -top-48 left-1/2 h-[640px] w-[960px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,22,58,0.22)_0%,rgba(140,6,28,0.1)_42%,transparent_72%)] blur-3xl" />
      <div className="absolute right-[-140px] top-[28%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,82,42,0.14)_0%,rgba(190,10,40,0.08)_45%,transparent_72%)] blur-3xl" />
      <div className="absolute bottom-[-160px] left-[-120px] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,20,58,0.14)_0%,transparent_70%)] blur-3xl" />
      {/* Subtle architectural cyber grid */}
      <div className="plasma-grid-bg absolute inset-0" />
      {/* Floating glowing embers */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}