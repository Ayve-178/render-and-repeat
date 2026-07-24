"use client";

import { useMemo, useState } from "react";
import { useLocalStorage } from "@/lib/storage/useLocalStorage";
import type { LabDefinition, LabControlValues } from "@/labs/types";
import { LAB_TOPIC_SHORT } from "@/labs/topics";
import type { LabSource } from "@/lib/source/types";
import { Badge } from "@/components/ui/Badge";
import { VariantToggle } from "./VariantToggle";
import { VariantStage } from "./VariantStage";
import { ComparisonView } from "./ComparisonView";
import { LabControls } from "./LabControls";
import { CodeViewer } from "./CodeViewer";
import type { LabView } from "./types";

/**
 * Generic runner for any lab. Owns the view mode and control values, then
 * delegates rendering to the shared stage/comparison components. Because it
 * works purely off the LabDefinition contract, it renders every lab the same
 * way — no per-lab code lives here.
 */
export function LabLayout({
  lab,
  source = { files: [], split: null },
}: {
  lab: LabDefinition;
  source?: LabSource;
}) {
  const [view, setView] = useState<LabView>("compare");

  const defaults = useMemo<LabControlValues>(
    () =>
      Object.fromEntries(
        (lab.controls ?? []).map((control) => [
          control.id,
          control.defaultValue,
        ]),
      ),
    [lab.controls],
  );

  // Persist each lab's knob positions so returning to a lab restores them.
  const [stored, setStored] = useLocalStorage<LabControlValues>(
    `rr:lab:${lab.slug}:controls`,
    defaults,
  );
  // Merge over defaults so a newly-added control still has a value.
  const controls = useMemo<LabControlValues>(
    () => ({ ...defaults, ...stored }),
    [defaults, stored],
  );

  const setControl = (id: string, value: number | boolean | string) =>
    setStored((prev) => ({ ...prev, [id]: value }));

  const hasControls = (lab.controls?.length ?? 0) > 0;

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header>
        <div className="flex items-center gap-2">
          <Badge variant="accent">{LAB_TOPIC_SHORT[lab.topic]}</Badge>
          <Badge variant="outline">{lab.difficulty}</Badge>
          <span className="font-mono text-xs text-muted">/{lab.slug}</span>
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {lab.title}
        </h1>
        <p className="mt-2 text-lg text-muted">{lab.tagline}</p>
      </header>

      <section className="mt-6 space-y-3 border-l-2 border-accent/40 pl-4 text-sm leading-relaxed text-muted">
        {lab.problem
          .trim()
          .split(/\n\n+/)
          .map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
      </section>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-xl border border-border bg-surface px-4 py-3">
        <VariantToggle value={view} onChange={setView} />
        {hasControls && lab.controls && (
          <>
            <span className="hidden h-8 w-px bg-border sm:block" />
            <LabControls
              controls={lab.controls}
              values={controls}
              onChange={setControl}
            />
          </>
        )}
      </div>

      <div className="mt-6">
        {view === "compare" ? (
          <ComparisonView lab={lab} controls={controls} />
        ) : (
          <VariantStage
            trackerKey={`${lab.slug}-${view}`}
            Variant={
              view === "unoptimized"
                ? lab.variants.unoptimized
                : lab.variants.optimized
            }
            controls={controls}
          />
        )}
      </div>

      <CodeViewer
        files={source.files}
        split={source.split}
        whatChanged={lab.whatChanged}
      />
    </article>
  );
}
