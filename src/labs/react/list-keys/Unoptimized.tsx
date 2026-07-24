"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { LabVariantProps } from "@/labs/types";
import { initialItems } from "./data";
import { Row } from "./Row";

export default function Unoptimized(_props: LabVariantProps) {
  const [items, setItems] = useState(initialItems);

  return (
    <div className="flex flex-col gap-3">
      <Button
        size="sm"
        className="self-start"
        onClick={() => setItems((prev) => [...prev].reverse())}
      >
        Reverse order
      </Button>
      <p className="font-mono text-[11px] uppercase tracking-wider text-slow">
        key = index
      </p>
      <div className="flex flex-col gap-1.5">
        {/* Index keys: after a reorder each position holds a different item, so
            every memoized row re-renders. */}
        {items.map((item, index) => (
          <Row key={index} item={item} />
        ))}
      </div>
    </div>
  );
}
