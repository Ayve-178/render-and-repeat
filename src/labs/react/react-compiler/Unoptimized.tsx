"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { LabVariantProps } from "@/labs/types";
import { Child } from "./Child";

export default function Unoptimized(_props: LabVariantProps) {
  "use no memo";
  const [tick, setTick] = useState(0);
  const [runs, setRuns] = useState(0);
  const onAction = () => setRuns((r) => r + 1);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          className="self-start"
          onClick={() => setTick((t) => t + 1)}
        >
          Re-render parent ({tick})
        </Button>
        <span className="text-sm text-muted">Action ran {runs}×</span>
      </div>
      <Child onAction={onAction} />
    </div>
  );
}
