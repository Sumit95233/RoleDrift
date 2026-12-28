import { useEffect, useRef } from "react";

const buildGlowSprite = (rgb) => {
  const s = 32;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const gctx = c.getContext("2d");
  if (!gctx) return c;
  const g = gctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, `rgba(${rgb},0.92)`);
  g.addColorStop(0.35, `rgba(${rgb},0.28)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  gctx.fillStyle = g;
  gctx.fillRect(0, 0, s, s);
  return c;
};

/**
 * Ultra-light Crimson Plasma Ambient Atmosphere:
 * - Zero CSS blur-3xl filters (smooth multi-stop radial gradients instead = 0 GPU blur cost)
 * - Pre-rendered 32x32 glow sprites via drawImage (no per-frame createRadialGradient)
 * - GPU translate3d cursor aura with damped settlement
 * - Automatically pauses while tab is hidden
 */
export default function PlasmaAmbientCanvas() {
  const canvasRef = useRef(null);
  const auraRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d", { alpha: true });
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

    const spriteCrimson = buildGlowSprite("255,28,58");
    const spriteEmber = buildGlowSprite("255,98,46");

    const count = Math.min(34, Math.max(16, Math.floor((width * height) / 42000)));
    const embers = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 11 + Math.random() * 14,
      vy: 0.22 + Math.random() * 0.42,
      vx: (Math.random() - 0.5) * 0.16,
      alpha: 0.18 + Math.random() * 0.34,
      sprite: idx % 3 === 0 ? spriteEmber : spriteCrimson,
      phase: Math.random() * Math.PI * 2,
    }));

    const mouse = { x: width * 0.5, y: height * 0.35, tx: width * 0.5, ty: height * 0.35 };
    const onPointer = (e) => {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let rafId = 0;
    let active = !document.hidden;
    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      frame += 0.015;

      if (!prefersReduced && auraRef.current) {
        const dx = mouse.tx - mouse.x;
        const dy = mouse.ty - mouse.y;
        if (Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3) {
          mouse.x += dx * 0.08;
          mouse.y += dy * 0.08;
          auraRef.current.style.transform = `translate3d(${(mouse.x - 320).toFixed(1)}px, ${(mouse.y - 320).toFixed(1)}px, 0)`;
        }
      }

      for (let i = 0; i < embers.length; i += 1) {
        const e = embers[i];
        if (!prefersReduced) {
          e.y -= e.vy;
          e.x += e.vx + Math.sin(frame + e.phase) * 0.12;
          if (e.y < -24) {
            e.y = height + 24;
            e.x = Math.random() * width;
          }
          if (e.x < -24) e.x = width + 24;
          if (e.x > width + 24) e.x = -24;
        }
        ctx.globalAlpha = e.alpha * (0.72 + 0.28 * Math.sin(frame * 1.6 + e.phase));
        ctx.drawImage(e.sprite, e.x - e.size * 0.5, e.y - e.size * 0.5, e.size, e.size);
      }
      ctx.globalAlpha = 1;

      if (!prefersReduced && active) rafId = requestAnimationFrame(draw);
    };

    const onVis = () => {
      active = !document.hidden;
      if (active && !prefersReduced) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    draw();

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ contain: "strict" }}
      aria-hidden="true"
    >
      {/* Pure radial gradient atmospheric curtains — silky soft with ZERO blur-3xl GPU cost */}
      <div className="absolute -top-56 left-1/2 h-[720px] w-[1400px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(255,22,56,0.2)_0%,rgba(140,6,26,0.08)_44%,transparent_72%)]" />
      <div className="absolute -left-56 top-[16%] h-[780px] w-[620px] bg-[radial-gradient(ellipse_at_center,rgba(255,24,56,0.16)_0%,rgba(120,4,22,0.06)_48%,transparent_72%)]" />
      <div className="absolute -right-56 top-[16%] h-[780px] w-[620px] bg-[radial-gradient(ellipse_at_center,rgba(255,64,34,0.15)_0%,rgba(140,8,28,0.06)_48%,transparent_72%)]" />

      {/* Subtle architectural cyber grid */}
      <div className="plasma-grid-bg absolute inset-0 opacity-75" />

      {/* Subtle 3D horizon grid at viewport base */}
      <div
        className="absolute inset-x-0 bottom-0 h-[30vh] opacity-22"
        style={{
          perspective: "560px",
          maskImage: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 90%)",
          WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 90%)",
        }}
      >
        <div
          className="h-full w-full"
          style={{
            transform: "rotateX(72deg) scale(1.6)",
            transformOrigin: "bottom center",
            backgroundImage:
              "linear-gradient(rgba(255,36,68,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,36,68,0.18) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
          }}
        />
      </div>

      {/* Smooth cursor-following radial plasma aura — zero filter blur */}
      <div
        ref={auraRef}
        className="hidden h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(255,30,60,0.1)_0%,rgba(255,80,44,0.03)_38%,transparent_68%)] will-change-transform md:block"
      />

      {/* Refined sprite-accelerated embers */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
