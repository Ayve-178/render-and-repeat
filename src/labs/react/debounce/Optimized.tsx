"use client";

import { useEffect, useState } from "react";
import type { LabVariantProps } from "@/labs/types";
import { Results } from "./Results";

export default function Optimized(_props: LabVariantProps) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");

  // Debounce: only commit the query 350ms after the user stops typing. Each
  // keystroke cancels the previous timer.
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 350);
    return () => clearTimeout(timer);
  }, [query]);

  const waiting = query !== debounced;

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search — the query is debounced"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      <p
        className={`font-mono text-[11px] uppercase tracking-wider ${
          waiting ? "text-accent" : "text-fast"
        }`}
      >
        {waiting ? "waiting for you to stop typing…" : "debounced — one search per pause"}
      </p>
      <Results query={debounced} />
    </div>
  );
}
