"use client";

import { memo } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";

/** Simulate an expensive render so the list is genuinely costly to re-run. */
function burnCpu(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // Block the main thread to model a heavy component tree.
  }
}

/**
 * A deliberately slow list, memoized on `query`. The unoptimized parent updates
 * `query` urgently on every keystroke; the optimized parent updates it inside a
 * transition, so React can render this at lower priority and skip stale values.
 */
export const List = memo(function List({
  query,
  items,
}: {
  query: string;
  items: string[];
}) {
  const filtered = query ? items.filter((s) => s.includes(query)) : items;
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
