"use client";

import { useMemo, useRef, useState } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";
import type { LabVariantProps } from "@/labs/types";
import { heavySort } from "./heavyCompute";
import { Panel } from "./Panel";

export default function Optimized({ controls }: LabVariantProps) {
  const size = Number(controls.size ?? 20000);
  const [text, setText] = useState("");
  const [seed, setSeed] = useState(1);
  const computeCount = useRef(0);

  // Memoized: the heavy sort only re-runs when its inputs (size, seed) change.
  // Typing in the box re-renders the component but skips the expensive work.
  const result = useMemo(() => {
    computeCount.current += 1;
    return heavySort(size, seed);
  }, [size, seed]);

  return (
    <Tracked label="Render">
      <Panel
        text={text}
        onText={setText}
        result={result}
        computeCount={computeCount.current}
        onReseed={() => setSeed((s) => s + 1)}
      />
    </Tracked>
  );
}
