"use client";

import { useMemo, useState } from "react";
import type { LabVariantProps } from "@/labs/types";
import { makeItems } from "./data";
import { List } from "./List";

export default function Unoptimized({ controls }: LabVariantProps) {
  const size = Number(controls.rows ?? 4000);
  const items = useMemo(() => makeItems(size), [size]);
  const [query, setQuery] = useState("");

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter items — try typing fast"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      <p className="font-mono text-[11px] uppercase tracking-wider text-slow">
        List renders on every keystroke
      </p>
      {/* Live query -> the list re-filters and re-renders synchronously. */}
      <List query={query} items={items} />
    </div>
  );
}
