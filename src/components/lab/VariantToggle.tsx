"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import type { LabView } from "./types";

export function VariantToggle({
  value,
  onChange,
}: {
  value: LabView;
  onChange: (value: LabView) => void;
}) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as LabView)}>
      <TabsList>
        <TabsTrigger value="unoptimized">Unoptimized</TabsTrigger>
        <TabsTrigger value="optimized">Optimized</TabsTrigger>
        <TabsTrigger value="compare">Compare</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
