"use client";

import { MetricsProvider, CommitProfiler } from "@/instrumentation/RenderTracker";
import type { MetricsStore } from "@/instrumentation/metricsStore";
import type { LabVariant, LabControlValues } from "@/labs/types";
import { MetricsPanel } from "./MetricsPanel";

/**
 * Renders a single variant in its own measurement scope. The variant under test
 * sits in a CommitProfiler; the MetricsPanel is under the same provider but
 * OUTSIDE that profiler, so reading metrics never feeds back into measuring
 * them. When `store` is supplied (versus arena) it's shared with the scoreboard.
 */
export function VariantStage({
  trackerKey,
  Variant,
  controls,
  label,
  store,
  tone,
}: {
  trackerKey: string;
  Variant: LabVariant;
  controls: LabControlValues;
  label?: string;
  store?: MetricsStore;
  tone?: "fast" | "slow";
}) {
  const toneClass =
    tone === "fast"
      ? "text-fast"
      : tone === "slow"
        ? "text-slow"
        : "text-muted";

  return (
    <MetricsProvider key={trackerKey} store={store}>
      <div className="flex flex-col gap-4" data-testid="lab-stage">
        <div className="rounded-xl border border-border bg-surface p-4">
          {label && (
            <div className="mb-3 flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  tone === "fast"
                    ? "bg-fast"
                    : tone === "slow"
                      ? "bg-slow"
                      : "bg-muted"
                }`}
              />
              <span
                className={`font-mono text-[11px] font-medium uppercase tracking-[0.2em] ${toneClass}`}
              >
                {label}
              </span>
            </div>
          )}
          <CommitProfiler id={trackerKey}>
            <Variant controls={controls} />
          </CommitProfiler>
        </div>
        <MetricsPanel />
      </div>
    </MetricsProvider>
  );
}
