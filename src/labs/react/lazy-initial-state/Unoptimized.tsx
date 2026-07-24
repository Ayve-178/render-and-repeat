"use client";

import { useRef, useState } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";
import type { LabVariantProps } from "@/labs/types";
import { buildInitial } from "./heavyInit";
import { Panel } from "./Panel";

export default function Unoptimized({ controls }: LabVariantProps) {
  const size = Number(controls.size ?? 20000);
  const initRuns = useRef(0);

  // Anti-pattern: buildInitial(size) is CALLED on every render. useState ignores
  // the result after mount, but the expensive work still runs each time — so
  // unrelated re-renders (typing) keep re-paying the initialization cost.
  initRuns.current += 1;
  const initial = buildInitial(size);
  const [value] = useState(initial);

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
