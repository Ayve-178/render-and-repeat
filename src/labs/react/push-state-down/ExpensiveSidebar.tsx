"use client";

import { Tracked } from "@/instrumentation/RenderTracker";

/**
 * Stands in for an expensive sibling that doesn't use the search state at all.
 * Tracked lives inside it, so if the parent stops re-rendering, this freezes.
 */
export function ExpensiveSidebar({ rows }: { rows: number }) {
  return (
    <Tracked
      label="Sidebar"
      className="rounded-lg border border-border bg-background p-3"
    >
      <p className="mb-2 text-sm font-medium text-foreground">
        Expensive sidebar
      </p>
      <ul className="space-y-1">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="text-sm text-muted">
            Row #{i}
          </li>
        ))}
      </ul>
    </Tracked>
  );
}
