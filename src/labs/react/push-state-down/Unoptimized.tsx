"use client";

import { useState } from "react";
import type { LabVariantProps } from "@/labs/types";
import { ExpensiveSidebar } from "./ExpensiveSidebar";

export default function Unoptimized({ controls }: LabVariantProps) {
  const rows = Number(controls.rows ?? 8);

  // State lives in the parent, so every keystroke re-renders this whole tree —
  // including the expensive sidebar that doesn't use `text` at all.
  const [text, setText] = useState("");

  return (
    <div className="flex flex-col gap-4">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type here — the sidebar re-renders on every keystroke"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      <ExpensiveSidebar rows={rows} />
    </div>
  );
}
