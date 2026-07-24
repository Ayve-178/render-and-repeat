"use client";

import { Tracked } from "@/instrumentation/RenderTracker";

/**
 * Stands in for an expensive subtree that doesn't depend on the parent's state.
 * Tracked lives inside it, so if its element identity stays stable across the
 * stateful parent's re-renders, this freezes.
 */
export function ExpensiveTree({ rows }: { rows: number }) {
  return (
    <Tracked
      label="Expensive tree"
      className="rounded-lg border border-border bg-background p-3"
    >
      <p className="mb-2 text-sm font-medium text-foreground">Expensive tree</p>
      <div className="grid grid-cols-3 gap-1.5">
        {Array.from({ length: rows }, (_, i) => (
          <span
            key={i}
            className="rounded bg-surface-muted px-2 py-1 text-center text-xs text-muted"
          >
            #{i}
          </span>
        ))}
      </div>
    </Tracked>
  );
}
