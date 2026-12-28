import { useEffect, useRef } from "react";

/**
 * Cinema-grade Crimson Plasma Ambient Atmosphere:
 * - Soft symmetric left & right glowing plasma edge curtains
 * - Smooth damped mouse-reactive radial magma aura
 * - Subtle receding 3D perspective floor grid
 * - Refined floating ember particles (clean, crisp, never noisy)
 */
export default function PlasmaAmbientCanvas() {
  const canvasRef = useRef(null);
  const auraRef = useRef(null);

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

    const count = Math.min(58, Math.floor((width * height) / 28000));
    const embers = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.9,
      vy: 0.2 + Math.random() * 0.48,
      vx: (Math.random() - 0.5) * 0.2,
      alpha: 0.16 + Math.random() * 0.42,
      hue: idx % 3 === 0 ? "255,98,46" : "255,28,58",
      phase: Math.random() * Math.PI * 2,
    }));

    const mouse = { x: width * 0.5, y: height * 0.35, tx: width * 0.5, ty: height * 0.35 };
    const onPointer = (e) => {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let rafId = 0;
    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      frame += 0.014;

      if (!prefersReduced) {
        mouse.x += (mouse.tx - mouse.x) * 0.065;
        mouse.y += (mouse.ty - mouse.y) * 0.065;
        if (auraRef.current) {
          auraRef.current.style.transform = `translate3d(${mouse.x - 320}px, ${mouse.y - 320}px, 0)`;
        }
      }

      for (const e of embers) {
        if (!prefersReduced) {
          e.y -= e.vy;
          e.x += e.vx + Math.sin(frame + e.phase) * 0.15;
          if (e.y < -16) {
            e.y = height + 16;
            e.x = Math.random() * width;
          }
          if (e.x < -16) e.x = width + 16;
          if (e.x > width + 16) e.x = -16;
        }

        const glowAlpha = e.alpha * (0.72 + 0.28 * Math.sin(frame * 1.9 + e.phase));
        const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 5.2);
        grad.addColorStop(0, `rgba(${e.hue},${glowAlpha})`);
        grad.addColorStop(0.35, `rgba(${e.hue},${glowAlpha * 0.26})`);
        grad.addColorStop(1, `rgba(${e.hue},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 5.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) rafId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Luxury symmetric atmospheric glows across full viewport width */}
      <div className="absolute -top-52 left-1/2 h-[640px] w-[1240px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,22,56,0.22)_0%,rgba(140,6,26,0.1)_46%,transparent_72%)] blur-3xl" />
      <div className="absolute left-[-180px] top-[18%] h-[680px] w-[520px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,24,56,0.18)_0%,rgba(120,4,22,0.08)_48%,transparent_74%)] blur-3xl" />
      <div className="absolute right-[-180px] top-[18%] h-[680px] w-[520px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,64,34,0.18)_0%,rgba(140,8,28,0.08)_48%,transparent_74%)] blur-3xl" />

      {/* Subtle architectural cyber grid */}
      <div className="plasma-grid-bg absolute inset-0 opacity-75" />

      {/* Clean subtle 3D horizon grid at viewport base */}
      <div
        className="absolute inset-x-0 bottom-0 h-[32vh] opacity-25"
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
              "linear-gradient(rgba(255,36,68,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,36,68,0.2) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
          }}
        />
      </div>

      {/* Smooth cursor-following crimson plasma aura */}
      <div
        ref={auraRef}
        className="hidden h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(255,30,60,0.12)_0%,rgba(255,80,44,0.04)_40%,transparent_70%)] blur-3xl will-change-transform md:block"
      />

      {/* Refined floating embers */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}