import { useEffect, useRef } from "react";

export default function TiltCard({
  children,
  className = "",
  maxTilt = 4.5,
  corners = false,
  animatedBorder = false,
  glowColor = "rgba(255, 36, 68, 0.22)",
  hover = true,
}) {
  const ref = useRef(null);
  const spotRef = useRef(null);
  const rectRef = useRef(null);
  const rafRef = useRef(0);
  const nextRef = useRef(null);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const handleEnter = () => {
    if (ref.current) rectRef.current = ref.current.getBoundingClientRect();
  };

  const handleMove = (e) => {
    const el = ref.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || window.matchMedia?.("(hover: none)").matches) return;
    if (!rectRef.current) rectRef.current = el.getBoundingClientRect();
    const rect = rectRef.current;
    if (!rect.width || !rect.height) return;
    nextRef.current = {
      px: (e.clientX - rect.left) / rect.width,
      py: (e.clientY - rect.top) / rect.height,
    };
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const p = nextRef.current;
      if (!p || !ref.current) return;
      const rx = (0.5 - p.py) * maxTilt * 2;
      const ry = (p.px - 0.5) * maxTilt * 2;
      ref.current.style.transition = "transform 85ms ease-out";
      ref.current.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(0)`;
      if (spotRef.current) {
        spotRef.current.style.opacity = "1";
        spotRef.current.style.background = `radial-gradient(380px circle at ${(p.px * 100).toFixed(1)}% ${(p.py * 100).toFixed(1)}%, ${glowColor}, transparent 62%)`;
      }
    });
  };

  const handleLeave = () => {
    rectRef.current = null;
    nextRef.current = null;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    if (ref.current) {
      ref.current.style.transition = "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)";
      ref.current.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0)";
    }
    if (spotRef.current) spotRef.current.style.opacity = "0";
  };

  return (
    <div
      ref={ref}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ transform: "perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0)" }}
      className={`plasma-panel ${hover ? "plasma-panel-hover" : ""} ${corners ? "plasma-corners" : ""} ${animatedBorder ? "plasma-border-anim" : ""} min-w-0 overflow-hidden rounded-2xl ${className}`}
    >
      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200"
      />
      <div className="relative z-10 h-full min-w-0">{children}</div>
    </div>
  );
}
