import Link from "next/link";
import type { LabSummary } from "@/labs/types";
import { LAB_TOPIC_SHORT } from "@/labs/topics";
import { Badge } from "@/components/ui/Badge";

/** Shared lab card used by the landing page and the labs index. */
export function LabCard({ lab }: { lab: LabSummary }) {
  return (
    <Link
      href={`/labs/${lab.slug}`}
      className="group flex h-full flex-col rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent/50"
    >
      <div className="flex items-center gap-2">
        <Badge variant="accent">{LAB_TOPIC_SHORT[lab.topic]}</Badge>
        <Badge variant="outline">{lab.difficulty}</Badge>
      </div>
      <h3 className="mt-3 text-base font-semibold text-foreground transition-colors group-hover:text-accent">
        {lab.title}
      </h3>
      <p className="mt-1 flex-1 text-sm text-muted">{lab.tagline}</p>
      <span className="mt-4 flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-accent">
        Open lab
        <span
          aria-hidden
          className="transition-transform group-hover:translate-x-0.5"
        >
          →
        </span>
      </span>
    </Link>
  );
}
