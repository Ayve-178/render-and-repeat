"use client";

import { memo, useState } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";
import { Button } from "@/components/ui/Button";
import type { LabVariantProps } from "@/labs/types";
import { ItemBox } from "./ItemBox";

// Same component, wrapped in React.memo. `index` is a stable primitive, so the
// shallow prop comparison passes and React skips re-rendering on parent updates.
// Because Tracked is inside the memoized boundary, the bail-out also skips its
// Profiler — the render count stays flat.
const Item = memo(function Item({ index }: { index: number }) {
  return (
    <Tracked
      label="Item"
      className="rounded-lg border border-border bg-background"
    >
      <ItemBox index={index} />
    </Tracked>
  );
});

export default function Optimized({ controls }: LabVariantProps) {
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
