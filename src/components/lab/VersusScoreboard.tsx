"use client";

import { useStoreSnapshot } from "@/instrumentation/RenderTracker";
import type { MetricsStore } from "@/instrumentation/metricsStore";
import { useCountUp } from "./useCountUp";

type ScoreBy = "renders" | "time";

/** Lower is better -> higher score. */
function score(self: number, other: number): number {
  if (self <= 0 && other <= 0) return 100;
  const best = Math.min(self, other);
  if (self <= best) return 100;
  return Math.max(0, Math.round((100 * best) / self));
}

export function VersusScoreboard({
  storeUn,
  storeOp,
  scoreBy = "renders",
}: {
  storeUn: MetricsStore;
  storeOp: MetricsStore;
  scoreBy?: ScoreBy;
}) {
  const un = useStoreSnapshot(storeUn);
  const op = useStoreSnapshot(storeOp);

  const valUn = scoreBy === "time" ? un.totalDuration : un.totalRenders;
  const valOp = scoreBy === "time" ? op.totalDuration : op.totalRenders;

  const scoreUn = score(valUn, valOp);
  const scoreOp = score(valOp, valUn);

  const worse = Math.max(valUn, valOp);
  const better = Math.min(valUn, valOp);
  const reduction = worse > 0 ? Math.round((100 * (worse - better)) / worse) : 0;
  const optWins = valOp < valUn;

  const noun = scoreBy === "time" ? "less render time" : "fewer renders";
  const format = (v: number) =>
    scoreBy === "time" ? `${v.toFixed(1)}ms` : `${v}`;

  return (
    <div className="hud-panel rounded-xl border border-border p-5">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <SideScore
          label="Unoptimized"
          score={scoreUn}
          detail={format(valUn)}
          winner={!optWins && valOp !== valUn}
          tone="slow"
        />
        <span className="font-mono text-xs uppercase tracking-[0.35em] text-muted">
          vs
        </span>
        <SideScore
          label="Optimized"
          score={scoreOp}
          detail={format(valOp)}
          winner={optWins}
          tone="fast"
          align="right"
        />
      </div>

      <div
        className={`mt-4 flex items-center justify-center gap-2 rounded-lg border py-2 text-sm font-medium transition-colors ${
          reduction > 0
            ? "border-fast/30 bg-fast/10 text-fast"
            : "border-border bg-surface-muted text-muted"
        }`}
      >
        {reduction > 0 ? (
          <>
            <TrophyIcon />
            Optimized does <span className="font-mono">{reduction}%</span> {noun}
          </>
        ) : (
          <span className="font-mono text-xs uppercase tracking-wider">
            Interact with a lab to see the difference
          </span>
        )}
      </div>
    </div>
  );
}

function SideScore({
  label,
  score,
  detail,
  winner,
  tone,
  align = "left",
}: {
  label: string;
  score: number;
  detail: string;
  winner: boolean;
  tone: "fast" | "slow";
  align?: "left" | "right";
}) {
  const animated = useCountUp(score);
  const toneClass = winner
    ? tone === "fast"
      ? "text-fast"
      : "text-slow"
    : "text-foreground";

  return (
    <div className={align === "right" ? "text-right" : "text-left"}>
      <div
        className={`flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted ${
          align === "right" ? "justify-end" : ""
        }`}
      >
        {winner && align === "left" && <TrophyIcon />}
        {label}
        {winner && align === "right" && <TrophyIcon />}
      </div>
      <div
        className={`mt-1 font-mono text-4xl font-bold tabular-nums ${toneClass}`}
      >
        {animated}
      </div>
      <div className="font-mono text-xs text-muted">{detail}</div>
    </div>
  );
}

function TrophyIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}
