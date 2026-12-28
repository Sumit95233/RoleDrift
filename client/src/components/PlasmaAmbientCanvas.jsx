import { useEffect, useRef } from "react";

/**
 * Full-viewport ambient Crimson Plasma Reactor field:
 * - Mouse-reactive damped glowing plasma aura
 * - Floating glowing ember orbs & vertical plasma spark streaks
 * - Subtle 3D perspective receding crimson horizon grid along bottom edges
 * - Radial magma nebula blooms filling extreme left/right widescreen edges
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

    const count = Math.min(110, Math.floor((width * height) / 16500));
    const embers = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 2.5,
      vy: 0.25 + Math.random() * 0.72,
      vx: (Math.random() - 0.5) * 0.32,
      alpha: 0.2 + Math.random() * 0.58,
      hue: idx % 3 === 0 ? "255,106,48" : idx % 5 === 0 ? "255,210,190" : "255,30,60",
      phase: Math.random() * Math.PI * 2,
      streak: idx % 6 === 0,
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
      frame += 0.016;

      if (!prefersReduced) {
        mouse.x += (mouse.tx - mouse.x) * 0.075;
        mouse.y += (mouse.ty - mouse.y) * 0.075;
        if (auraRef.current) {
          auraRef.current.style.transform = `translate3d(${mouse.x - 260}px, ${mouse.y - 260}px, 0)`;
        }
      }

      for (const e of embers) {
        if (!prefersReduced) {
          e.y -= e.vy;
          e.x += e.vx + Math.sin(frame + e.phase) * 0.2;
          if (e.y < -24) {
            e.y = height + 24;
            e.x = Math.random() * width;
          }
          if (e.x < -20) e.x = width + 20;
          if (e.x > width + 20) e.x = -20;
        }

        const glowAlpha = e.alpha * (0.72 + 0.28 * Math.sin(frame * 2.2 + e.phase));

        if (e.streak) {
          const sGrad = ctx.createLinearGradient(e.x, e.y, e.x, e.y + 26);
          sGrad.addColorStop(0, `rgba(${e.hue},${glowAlpha * 0.85})`);
          sGrad.addColorStop(1, `rgba(${e.hue},0)`);
          ctx.strokeStyle = sGrad;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.x, e.y + 26);
          ctx.stroke();
        } else {
          const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 5.6);
          grad.addColorStop(0, `rgba(${e.hue},${glowAlpha})`);
          grad.addColorStop(0.32, `rgba(${e.hue},${glowAlpha * 0.32})`);
          grad.addColorStop(1, `rgba(${e.hue},0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.r * 5.6, 0, Math.PI * 2);
          ctx.fill();
        }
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
      {/* Edge-to-edge radial crimson magma nebula blooms */}
      <div className="absolute -top-48 left-1/2 h-[680px] w-[1160px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,22,58,0.26)_0%,rgba(145,6,28,0.12)_45%,transparent_72%)] blur-3xl" />
      <div className="absolute -left-36 top-[16%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(255,34,64,0.19)_0%,rgba(170,10,36,0.08)_46%,transparent_72%)] blur-3xl" />
      <div className="absolute -right-36 top-[22%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(255,84,42,0.18)_0%,rgba(190,10,40,0.09)_46%,transparent_72%)] blur-3xl" />
      <div className="absolute -bottom-48 left-1/2 h-[540px] w-[1280px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,26,60,0.18)_0%,transparent_68%)] blur-3xl" />

      {/* Subtle architectural cyber grid */}
      <div className="plasma-grid-bg absolute inset-0" />

      {/* 3D perspective receding horizon plasma floor */}
      <div
        className="absolute inset-x-0 bottom-0 h-[36vh] opacity-30"
        style={{
          perspective: "560px",
          maskImage: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 92%)",
          WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 92%)",
        }}
      >
        <div
          className="h-full w-full"
          style={{
            transform: "rotateX(72deg) scale(1.6)",
            transformOrigin: "bottom center",
            backgroundImage:
              "linear-gradient(rgba(255,36,68,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(255,36,68,0.24) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* Subtle animated CRT plasma scanline texture */}
      <div className="plasma-subtle-scan absolute inset-0 opacity-60" />

      {/* Smooth cursor-following crimson aura */}
      <div
        ref={auraRef}
        className="hidden h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,36,68,0.15)_0%,rgba(255,94,58,0.06)_38%,transparent_68%)] blur-2xl will-change-transform md:block"
      />

      {/* Rising plasma embers & sparks */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}