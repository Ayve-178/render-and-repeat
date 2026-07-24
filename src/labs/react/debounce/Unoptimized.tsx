"use client";

import { useState } from "react";
import type { LabVariantProps } from "@/labs/types";
import { Results } from "./Results";

export default function Unoptimized(_props: LabVariantProps) {
  const [query, setQuery] = useState("");

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search — the query fires on every keystroke"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      <p className="font-mono text-[11px] uppercase tracking-wider text-slow">
        Searches on every keystroke
      </p>
      <Results query={query} />
    </div>
  );
}
