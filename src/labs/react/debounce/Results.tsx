"use client";

import { memo } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";

/**
 * Stands in for an expensive search (an API call or heavy filter). Memoized on
 * `query`, so it only re-renders — i.e. only "runs the search" — when the query
 * it receives changes.
 */
export const Results = memo(function Results({ query }: { query: string }) {
  return (
    <Tracked
      label="Results"
      flash={false}
      className="rounded-lg border border-border bg-background p-4"
    >
      <p className="text-sm text-muted">
        Searching for:{" "}
        <span className="font-mono text-foreground">{query || "—"}</span>
      </p>
      <p className="mt-1 text-xs text-muted">
        Imagine an API request or a heavy filter running here.
      </p>
    </Tracked>
  );
});
