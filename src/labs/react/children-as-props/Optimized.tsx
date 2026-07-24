"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import type { LabVariantProps } from "@/labs/types";
import { ExpensiveTree } from "./ExpensiveTree";

// The stateful shell renders whatever children it's given. Because the children
// element is created by the parent (which never re-renders), it keeps a stable
// identity and React skips re-rendering it when the counter changes.
function CounterCard({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center gap-3">
        <Button size="sm" onClick={() => setCount((c) => c + 1)}>
          Bump counter ({count})
        </Button>
        <span className="text-sm text-muted">Unrelated to the tree below</span>
      </div>
      {children}
    </div>
  );
}

export default function Optimized({ controls }: LabVariantProps) {
  const rows = Number(controls.rows ?? 9);

  return (
    <CounterCard>
      <ExpensiveTree rows={rows} />
    </CounterCard>
  );
}
