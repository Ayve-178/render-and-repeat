"use client";

import {
  useMetricsSnapshot,
  useMetricsStore,
} from "@/instrumentation/RenderTracker";
import { useCountUp } from "./useCountUp";
import { Sparkline } from "./Sparkline";

/**
 * Cockpit HUD for one measurement scope. Purely presentational — it subscribes
 * to the snapshot and animates the numbers; it has no idea how they're produced.
 */
export function MetricsPanel() {
  const snap = useMetricsSnapshot();
  const store = useMetricsStore();

  const renders = useCountUp(snap.totalRenders);
  const commits = useCountUp(snap.totalCommits);
  const lastMs = snap.lastCommit ? snap.lastCommit.actualDuration : 0;
  const maxComponent = Math.max(1, ...snap.components.map((c) => c.renders));

  return (
    <div className="hud-panel rounded-xl border border-border p-4">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse-soft" />
          Profiler
        </span>
        <button
          onClick={() => store.reset()}
          className="font-mono text-[11px] uppercase tracking-wider text-muted transition-colors hover:text-foreground"
        >
          Reset
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <Metric label="Renders" value={renders} accent />
        <Metric label="Commits" value={commits} />
        <Metric label="Last" value={lastMs ? lastMs.toFixed(1) : "0.0"} unit="ms" />
      </div>

      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-muted">
          <span>Commit time</span>
          <span>{snap.totalCommits} frames</span>
        </div>
        <Sparkline data={snap.recent} className="h-8 w-full text-accent" />
      </div>

      {snap.components.length > 0 && (
        <ul className="mt-4 space-y-2.5">
          {snap.components.map((component) => (
            <li key={component.label}>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">{component.label}</span>
                <span
                  data-testid={`stat-${component.label}`}
                  className="font-mono font-semibold text-foreground"
                >
                  {component.renders}
                </span>
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-500"
                  style={{
                    width: `${(component.renders / maxComponent) * 100}%`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Metric({
  label,
  value,
  unit,
  accent,
}: {
  label: string;
  value: number | string;
  unit?: string;
  accent?: boolean;
}) {
  return (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
        {label}
      </div>
      <div
        className={`mt-0.5 font-mono text-2xl font-semibold tabular-nums ${
          accent ? "text-accent" : "text-foreground"
        }`}
      >
        {value}
        {unit && <span className="ml-0.5 text-xs text-muted">{unit}</span>}
      </div>
    </div>
  );
}
