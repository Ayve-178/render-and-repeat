"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/a11y/usePrefersReducedMotion";

/**
 * Animates a number toward `target` (easeOutCubic) whenever it changes. Used for
 * the HUD readouts so metrics tick up instead of snapping. Reduced-motion users
 * get the final value immediately instead of an animated tween.
 */
export function useCountUp(target: number, duration = 480): number {
  const [display, setDisplay] = useState(target);
  const displayRef = useRef(target);
  const reducedMotion = usePrefersReducedMotion();

  // Keep the ref in sync without reading/writing it during render.
  useEffect(() => {
    displayRef.current = display;
  }, [display]);

  useEffect(() => {
    // Honor reduced motion: skip the tween entirely; the hook returns `target`
    // directly below, so no animation runs.
    if (reducedMotion) return;

    const from = displayRef.current;
    if (from === target) return;

    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (target - from) * eased));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, reducedMotion]);

  return reducedMotion ? target : display;
}
