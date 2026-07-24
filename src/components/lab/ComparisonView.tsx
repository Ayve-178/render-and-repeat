"use client";

import { useState } from "react";
import { createMetricsStore } from "@/instrumentation/metricsStore";
import type { LabDefinition, LabControlValues } from "@/labs/types";
import { VariantStage } from "./VariantStage";
import { VersusScoreboard } from "./VersusScoreboard";

/**
 * The versus arena: both variants run in isolated scopes whose stores are owned
 * here, so the scoreboard on top can read both sides and score them head to head.
 */
export function ComparisonView({
  lab,
  controls,
}: {
  lab: LabDefinition;
  controls: LabControlValues;
}) {
  // Lazy useState initializers create each store exactly once.
  const [storeUn] = useState(createMetricsStore);
  const [storeOp] = useState(createMetricsStore);

  return (
    <div className="flex flex-col gap-4">
      <VersusScoreboard
        storeUn={storeUn}
        storeOp={storeOp}
        scoreBy={lab.scoreBy ?? "renders"}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <VariantStage
          trackerKey={`${lab.slug}-unoptimized`}
          store={storeUn}
          Variant={lab.variants.unoptimized}
          controls={controls}
          label="Unoptimized"
          tone="slow"
        />
        <VariantStage
          trackerKey={`${lab.slug}-optimized`}
          store={storeOp}
          Variant={lab.variants.optimized}
          controls={controls}
          label="Optimized"
          tone="fast"
        />
      </div>
    </div>
  );
}
