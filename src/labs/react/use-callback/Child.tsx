"use client";

import { memo } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";
import { Button } from "@/components/ui/Button";

/**
 * The same memoized child for both variants. Because Tracked lives inside the
 * memoized boundary, a successful memo bail-out also skips the render count. The
 * only thing that decides whether it re-renders is the identity of `onAction`.
 */
export const Child = memo(function Child({
  onAction,
}: {
  onAction: () => void;
}) {
  return (
    <Tracked
      label="Child"
      className="rounded-lg border border-border bg-background p-4"
    >
      <div className="flex flex-col items-start gap-2">
        <p className="text-sm font-medium text-foreground">Memoized child</p>
        <p className="text-xs text-muted">
          Re-renders only when a prop changes identity.
        </p>
        <Button size="sm" variant="outline" onClick={onAction}>
          Run action
        </Button>
      </div>
    </Tracked>
  );
});
