import { useEffect, useRef, useState } from "react";

export default function AnimatedCounter({ value = 0, duration = 650, suffix = "" }) {
  const [display, setDisplay] = useState(Number(value) || 0);
  const prevRef = useRef(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const initial = prevRef.current;
    prevRef.current = target;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || initial === target) {
      setDisplay(target);
      return undefined;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(initial + (target - initial) * eased));
      if (progress < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}