"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { LabVariantProps } from "@/labs/types";
import { ExpensiveTree } from "./ExpensiveTree";

export default function Unoptimized({ controls }: LabVariantProps) {
  const rows = Number(controls.rows ?? 9);

  // The counter state and the expensive tree live in the SAME component, so
  // bumping the counter re-renders the tree too — even though it never uses it.
  const [count, setCount] = useState(0);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center gap-3">
        <Button size="sm" onClick={() => setCount((c) => c + 1)}>
          Bump counter ({count})
        </Button>
        <span className="text-sm text-muted">
          Unrelated to the tree below
        </span>
      </div>
      <ExpensiveTree rows={rows} />
    </div>
  );
}
