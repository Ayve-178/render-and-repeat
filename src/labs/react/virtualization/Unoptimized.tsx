"use client";

import { Tracked } from "@/instrumentation/RenderTracker";
import type { LabVariantProps } from "@/labs/types";
import { Row } from "./Row";

export default function Unoptimized({ controls }: LabVariantProps) {
  const rows = Number(controls.rows ?? 2000);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted">
        All{" "}
        <span className="font-semibold text-foreground">
          {rows.toLocaleString()}
        </span>{" "}
        rows are mounted in the DOM.
      </p>
      <Tracked label="List" flash={false}>
        <div className="h-80 overflow-auto rounded-lg border border-border bg-background">
          {Array.from({ length: rows }, (_, i) => (
            <Row key={i} index={i} />
          ))}
        </div>
      </Tracked>
    </div>
  );
}
