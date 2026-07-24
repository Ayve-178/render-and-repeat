"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { LAB_TOPICS, type LabTopic } from "@/labs/topics";
import type { LabSummary } from "@/labs/types";
import { LabCard } from "./LabCard";

type Filter = LabTopic | "all";

/**
 * Client-side topic filter for the labs index. Takes the serializable lab
 * summaries (no component variants), renders a row of segmented chips, and
 * filters the grid in place.
 */
export function LabsBrowser({ labs }: { labs: LabSummary[] }) {
  const [active, setActive] = useState<Filter>("all");

  const chips = useMemo(
    () => [
      { id: "all" as const, label: "All", count: labs.length },
      ...LAB_TOPICS.map((t) => ({
        id: t.id,
        label: t.label,
        count: labs.filter((l) => l.topic === t.id).length,
      })),
    ],
    [labs],
  );

  const filtered =
    active === "all" ? labs : labs.filter((l) => l.topic === active);

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter labs by topic"
        className="flex flex-wrap gap-2"
      >
        {chips.map((chip) => {
          const isActive = active === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(chip.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                isActive
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border text-muted hover:border-accent/40 hover:text-foreground",
              )}
            >
              {chip.label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs tabular-nums",
                  isActive
                    ? "bg-accent/15 text-accent"
                    : "bg-surface-muted text-muted",
                )}
              >
                {chip.count}
              </span>
            </button>
          );
        })}
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((lab) => (
          <li key={lab.slug}>
            <LabCard lab={lab} />
          </li>
        ))}
      </ul>
    </div>
  );
}
