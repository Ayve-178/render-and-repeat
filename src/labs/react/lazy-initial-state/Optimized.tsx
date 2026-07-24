"use client";

import { useRef, useState } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";
import type { LabVariantProps } from "@/labs/types";
import { buildInitial } from "./heavyInit";
import { Panel } from "./Panel";

export default function Optimized({ controls }: LabVariantProps) {
  const size = Number(controls.size ?? 20000);
  const initRuns = useRef(0);

  // Lazy initializer: React calls this function only on the first render, so the
  // expensive work runs once. Later re-renders (typing) skip it entirely.
  const [value] = useState(() => {
    initRuns.current += 1;
    return buildInitial(size);
  });

  const [text, setText] = useState("");

  return (
    <Tracked label="Render">
      <Panel
        value={value}
        initRuns={initRuns.current}
        text={text}
        onText={setText}
      />
    </Tracked>
  );
}
