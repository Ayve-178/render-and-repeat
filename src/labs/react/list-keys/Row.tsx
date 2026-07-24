"use client";

import { memo } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";
import type { KeyItem } from "./data";

/**
 * Memoized row — it should only re-render when its `item` actually changes.
 * Whether that happens on reorder depends entirely on the key strategy above it.
 */
export const Row = memo(function Row({ item }: { item: KeyItem }) {
  return (
    <Tracked label="Row" className="rounded-md border border-border bg-background">
      <div className="px-3 py-2 text-sm text-foreground">{item.label}</div>
    </Tracked>
  );
});
