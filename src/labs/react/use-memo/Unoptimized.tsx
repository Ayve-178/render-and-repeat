"use client";

import { useRef, useState } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";
import type { LabVariantProps } from "@/labs/types";
import { heavySort } from "./heavyCompute";
import { Panel } from "./Panel";

export default function Unoptimized({ controls }: LabVariantProps) {
  const size = Number(controls.size ?? 20000);
  const [text, setText] = useState("");
  const [seed, setSeed] = useState(1);
  const computeCount = useRef(0);

  // No memoization: the heavy sort runs on EVERY render, including when only the
  // unrelated `text` state changed.
  computeCount.current += 1;
  const result = heavySort(size, seed);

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
