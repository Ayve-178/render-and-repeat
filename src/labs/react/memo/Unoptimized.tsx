"use client";

import { useState } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";
import { Button } from "@/components/ui/Button";
import type { LabVariantProps } from "@/labs/types";
import { ItemBox } from "./ItemBox";

// Not memoized: React re-renders this on every parent render, even though
// `index` never changes. Tracked lives inside it, so each render is counted.
function Item({ index }: { index: number }) {
  return (
    <Tracked
      label="Item"
      className="rounded-lg border border-border bg-background"
    >
      <ItemBox index={index} />
    </Tracked>
  );
}

export default function Unoptimized({ controls }: LabVariantProps) {
  const [tick, setTick] = useState(0);
  const childCount = Number(controls.childCount ?? 8);

  return (
    <div className="flex flex-col gap-4">
      <Button
        size="sm"
        className="self-start"
        onClick={() => setTick((t) => t + 1)}
      >
        Re-render parent ({tick})
      </Button>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {Array.from({ length: childCount }, (_, i) => (
          <Item key={i} index={i} />
        ))}
      </div>
    </div>
  );
}
