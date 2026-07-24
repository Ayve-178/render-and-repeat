"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function getSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(QUERY).matches;
}

// SSR default: assume motion is fine, then correct on the client after mount.
function getServerSnapshot(): boolean {
  return false;
}

/**
 * Whether the user has asked the OS to reduce motion. CSS handles declarative
 * animations globally, but JS-driven motion (the metric count-up, the WAAPI
 * render-flash) must read this and opt out explicitly.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
