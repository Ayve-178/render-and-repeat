"use client";

import { memo } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";

/** Simulate an expensive render, like the React docs' useDeferredValue example. */
function burnCpu(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // Block the main thread to model a genuinely heavy component tree.
  }
}

/**
 * A deliberately slow list. Memoized on `query`, so it only re-renders when the
 * query it's given changes — the unoptimized parent passes the live query, the
 * optimized parent passes a deferred one, which lets React skip intermediate
 * values while you type fast.
 */
export const List = memo(function List({
  query,
  items,
}: {
  query: string;
  items: string[];
}) {
  const filtered = query ? items.filter((s) => s.includes(query)) : items;
  // Cost scales with the list size so the "List size" control changes the lag.
  burnCpu(Math.min(90, items.length / 80));
  const shown = filtered.slice(0, 200);

  return (
    <Tracked label="List" flash={false}>
      <div className="h-56 overflow-auto rounded-lg border border-border bg-background">
        <p className="sticky top-0 bg-background px-3 py-1.5 font-mono text-xs text-muted">
          {filtered.length} matches
        </p>
        {shown.map((label, i) => (
          <div key={i} className="px-3 py-1 text-sm text-foreground">
            {label}
          </div>
        ))}
      </div>
    </Tracked>
  );
});
