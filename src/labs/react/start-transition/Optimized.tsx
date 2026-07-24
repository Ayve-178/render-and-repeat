"use client";

import { useMemo, useState, useTransition } from "react";
import type { LabVariantProps } from "@/labs/types";
import { makeItems } from "./data";
import { List } from "./List";

export default function Optimized({ controls }: LabVariantProps) {
  const size = Number(controls.rows ?? 4000);
  const items = useMemo(() => makeItems(size), [size]);

  // Split the one piece of state in two: `input` is urgent (drives the box),
  // `query` is transitioned (drives the heavy list).
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  const onChange = (value: string) => {
    setInput(value); // urgent: the input updates immediately
    startTransition(() => setQuery(value)); // non-urgent: list catches up
  };

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        value={input}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Filter items — try typing fast"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      <p
        className={`font-mono text-[11px] uppercase tracking-wider ${
          isPending ? "text-accent" : "text-fast"
        }`}
      >
        {isPending
          ? "updating list…"
          : "input is urgent, list update is a transition"}
      </p>
      <div
        className={
          isPending ? "opacity-50 transition-opacity" : "transition-opacity"
        }
      >
        <List query={query} items={items} />
      </div>
    </div>
  );
}
