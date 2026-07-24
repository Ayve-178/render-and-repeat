"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { LabVariantProps } from "@/labs/types";
import { initialItems } from "./data";
import { Row } from "./Row";

export default function Optimized(_props: LabVariantProps) {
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
      <p className="font-mono text-[11px] uppercase tracking-wider text-fast">
        key = item.id
      </p>
      <div className="flex flex-col gap-1.5">
        {/* Stable keys: React matches rows by id, keeps each row's props, and
            just moves the DOM nodes — no row re-renders. */}
        {items.map((item) => (
          <Row key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
