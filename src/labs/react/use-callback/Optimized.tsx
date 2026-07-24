"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { LabVariantProps } from "@/labs/types";
import { Child } from "./Child";

export default function Optimized(_props: LabVariantProps) {
  const [tick, setTick] = useState(0);
  const [actionRuns, setActionRuns] = useState(0);

  // Stable identity across renders (setActionRuns is stable), so Child's props
  // don't change and React.memo can bail out.
  const onAction = useCallback(() => setActionRuns((r) => r + 1), []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Button size="sm" onClick={() => setTick((t) => t + 1)}>
          Re-render parent ({tick})
        </Button>
        <span className="text-sm text-muted">Action ran {actionRuns}×</span>
      </div>
      <Child onAction={onAction} />
    </div>
  );
}
