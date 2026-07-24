"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Measures the browser's frame rate via requestAnimationFrame. Useful for labs
 * where the payoff is a responsive UI during heavy work (e.g. useTransition).
 * State updates at ~2 Hz, not every frame, so the meter itself stays cheap.
 *
 * @param active Pause the loop when false (e.g. lab not visible).
 */
export function useFps(active = true): number {
  const [fps, setFps] = useState(0);
  const rafRef = useRef(0);
  const framesRef = useRef(0);
  const lastSampleRef = useRef(0);

  useEffect(() => {
    if (!active) return;

    let running = true;
    lastSampleRef.current = performance.now();
    framesRef.current = 0;

    const tick = (now: number) => {
      if (!running) return;
      framesRef.current += 1;
      const elapsed = now - lastSampleRef.current;
      if (elapsed >= 500) {
        setFps(Math.round((framesRef.current * 1000) / elapsed));
        framesRef.current = 0;
        lastSampleRef.current = now;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [active]);

  return fps;
}
