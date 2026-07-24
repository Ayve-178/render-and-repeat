"use client";

import { useState } from "react";
import type { LabVariantProps } from "@/labs/types";
import { ExpensiveSidebar } from "./ExpensiveSidebar";

// The text state now lives in this small leaf. Typing re-renders only the field,
// so the parent — and the sidebar it renders — never re-render.
function SearchField() {
  const [text, setText] = useState("");
  return (
    <input
      type="text"
      value={text}
      onChange={(e) => setText(e.target.value)}
      placeholder="Type here — only this field re-renders now"
      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    />
  );
}

export default function Optimized({ controls }: LabVariantProps) {
  const rows = Number(controls.rows ?? 8);

  return (
    <div className="flex flex-col gap-4">
      <SearchField />
      <ExpensiveSidebar rows={rows} />
    </div>
  );
}
