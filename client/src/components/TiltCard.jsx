import { useRef, useState } from "react";

export default function TiltCard({
  children,
  className = "",
  maxTilt = 4.5,
  corners = false,
  animatedBorder = false,
  glowColor = "rgba(255, 36, 68, 0.24)",
  hover = true,
}) {
  const ref = useRef(null);
  const [transform, setTransform] = useState("perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0)");
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e) => {
    const el = ref.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * maxTilt * 2;
    const ry = (px - 0.5) * maxTilt * 2;
    setTransform(`perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(0)`);
    setSpot({ x: px * 100, y: py * 100, active: true });
  };

  const handleLeave = () => {
    setTransform("perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0)");
    setSpot((s) => ({ ...s, active: false }));
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform,
        transition: spot.active
          ? "transform 95ms ease-out"
          : "transform 460ms cubic-bezier(0.22, 1, 0.36, 1)",
        transformStyle: "preserve-3d",
      }}
      className={`plasma-panel ${hover ? "plasma-panel-hover" : ""} ${corners ? "plasma-corners" : ""} ${animatedBorder ? "plasma-border-anim" : ""} overflow-hidden rounded-2xl ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(400px circle at ${spot.x}% ${spot.y}%, ${glowColor}, transparent 60%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}