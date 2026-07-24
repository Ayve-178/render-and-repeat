"use client";

import {
  createContext,
  Profiler,
  useCallback,
  useContext,
  useRef,
  useState,
  useSyncExternalStore,
  type ProfilerOnRenderCallback,
  type ReactNode,
} from "react";
import { createMetricsStore, type MetricsStore } from "./metricsStore";
import type { MetricsSnapshot } from "./types";
import { usePrefersReducedMotion } from "@/lib/a11y/usePrefersReducedMotion";

const MetricsContext = createContext<MetricsStore | null>(null);

/** Access the metrics store for the enclosing scope. */
export function useMetricsStore(): MetricsStore {
  const store = useContext(MetricsContext);
  if (!store) {
    throw new Error("useMetricsStore must be used within a <MetricsProvider>");
  }
  return store;
}

/** Subscribe to the live metrics snapshot for the enclosing scope. */
export function useMetricsSnapshot(): MetricsSnapshot {
  return useStoreSnapshot(useMetricsStore());
}

/** Subscribe to any metrics store (used by the arena to read both sides). */
export function useStoreSnapshot(store: MetricsStore): MetricsSnapshot {
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );
}

/**
 * Provides an isolated metrics store to a subtree. Deliberately does NOT render
 * a Profiler: metric *readers* (e.g. MetricsPanel) must live under the provider
 * but OUTSIDE the measured region. If a reader sat inside the Profiler, its
 * store-driven re-renders would themselves be measured, firing onRender again in
 * an endless loop.
 *
 * Mount a fresh provider (e.g. keyed by variant) to reset the scope.
 */
export function MetricsProvider({
  children,
  store,
}: {
  children: ReactNode;
  /** Provide a store to share it with an outer scope (e.g. the versus arena). */
  store?: MetricsStore;
}) {
  // Lazy useState initializer creates the fallback store exactly once.
  const [internalStore] = useState(createMetricsStore);
  const activeStore = store ?? internalStore;
  return (
    <MetricsContext.Provider value={activeStore}>
      {children}
    </MetricsContext.Provider>
  );
}

/**
 * Wraps the measured region in a Profiler that records whole-tree commits.
 * Place ONLY the component under test inside — keep metric readers outside.
 */
export function CommitProfiler({
  id = "root",
  children,
}: {
  id?: string;
  children: ReactNode;
}) {
  const store = useMetricsStore();

  const onRender = useCallback<ProfilerOnRenderCallback>(
    (_id, phase, actualDuration, baseDuration, _startTime, commitTime) => {
      store.recordCommit({ phase, actualDuration, baseDuration, timestamp: commitTime });
    },
    [store],
  );

  return (
    <Profiler id={id} onRender={onRender}>
      {children}
    </Profiler>
  );
}

/**
 * Wrap the render you want to measure. Its Profiler fires onRender once per real
 * commit of this subtree — accurate under StrictMode.
 *
 * IMPORTANT: place Tracked *inside* the component you memoize, not around it. If
 * it wraps a memoized child (`<Tracked><Memoed/></Tracked>`), Tracked itself
 * still re-renders when the parent does and the count ticks up even though the
 * child correctly bailed. Put it inside so memo's bail-out also skips the
 * Profiler.
 *
 * On each commit it flashes an accent ring on its wrapper, so re-renders are
 * visible on screen. Pass `flash={false}` to opt out.
 */
export function Tracked({
  label,
  children,
  className,
  flash = true,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  flash?: boolean;
}) {
  const store = useMetricsStore();
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  const onRender = useCallback<ProfilerOnRenderCallback>(
    (_id, phase, actualDuration, baseDuration, _startTime, commitTime) => {
      store.recordRender(label, {
        phase,
        actualDuration,
        baseDuration,
        timestamp: commitTime,
      });
      // The render-flash is decorative — reduced-motion users rely on the count
      // instead, so skip the WAAPI pulse for them. Uses an outline (not a box
      // shadow) so the flash reads as a crisp accent border.
      if (flash && !reducedMotion) {
        // Guarded for non-DOM environments (e.g. jsdom in tests). The element
        // carries a transparent solid outline (see style below); we flash its
        // color so the re-render shows as a crisp accent border, no shadow.
        ref.current?.animate?.(
          [
            { outlineColor: "var(--accent)" },
            { outlineColor: "transparent" },
          ],
          { duration: 520, easing: "cubic-bezier(0.22,1,0.36,1)" },
        );
      }
    },
    [store, label, flash, reducedMotion],
  );

  return (
    <Profiler id={label} onRender={onRender}>
      <div
        ref={ref}
        className={className}
        style={{
          outline: "2px solid transparent",
          outlineOffset: "2px",
        }}
      >
        {children}
      </div>
    </Profiler>
  );
}
