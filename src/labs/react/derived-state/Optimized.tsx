"use client";

import { useState } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";
import type { LabVariantProps } from "@/labs/types";
import { PRODUCTS } from "./data";
import { Panel } from "./Panel";

export default function Optimized(_props: LabVariantProps) {
  const [query, setQuery] = useState("");

  // Derived during render — no extra state, no effect. One commit per keystroke.
  const filtered = PRODUCTS.filter((p) =>
    p.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Tracked label="Render">
      <Panel query={query} onQuery={setQuery} results={filtered} />
    </Tracked>
  );
}
