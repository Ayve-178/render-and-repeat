"use client";

import { useEffect, useState } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";
import type { LabVariantProps } from "@/labs/types";
import { PRODUCTS } from "./data";
import { Panel } from "./Panel";

export default function Unoptimized(_props: LabVariantProps) {
  const [query, setQuery] = useState("");

  // Anti-pattern: the derived list is kept in its own state and synced with an
  // effect. Each keystroke renders once (query changed), then the effect's
  // setState renders AGAIN — two commits per keystroke.
  const [filtered, setFiltered] = useState<string[]>(PRODUCTS);
  useEffect(() => {
    setFiltered(
      PRODUCTS.filter((p) => p.toLowerCase().includes(query.toLowerCase())),
    );
  }, [query]);

  return (
    <Tracked label="Render">
      <Panel query={query} onQuery={setQuery} results={filtered} />
    </Tracked>
  );
}
