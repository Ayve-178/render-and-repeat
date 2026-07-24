"use client";

import { useDeferredValue, useMemo, useState } from "react";
import type { LabVariantProps } from "@/labs/types";
import { makeItems } from "./data";
import { List } from "./List";

export default function Optimized({ controls }: LabVariantProps) {
  const size = Number(controls.rows ?? 4000);
  const items = useMemo(() => makeItems(size), [size]);
  const [query, setQuery] = useState("");

  // The input uses the live query (stays responsive); the expensive list filters
  // on the deferred value, so React can render it at lower priority and skip
  // intermediate values while you're still typing.
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter items — try typing fast"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      <p
        className={`font-mono text-[11px] uppercase tracking-wider ${
          isStale ? "text-accent" : "text-fast"
        }`}
      >
        {isStale ? "updating list…" : "list is deferred, input stays responsive"}
      </p>
      <div className={isStale ? "opacity-50 transition-opacity" : "transition-opacity"}>
        <List query={deferredQuery} items={items} />
      </div>
    </div>
  );
}
