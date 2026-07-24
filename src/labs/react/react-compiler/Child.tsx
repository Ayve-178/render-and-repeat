"use client";

import { Tracked } from "@/instrumentation/RenderTracker";
import { Button } from "@/components/ui/Button";

/**
 * A plain child — NO React.memo. Whether it re-renders is entirely up to the
 * parent: an uncompiled parent hands it a fresh callback every render; a
 * compiler-optimized parent caches the callback and the element for it.
 */
export function Child({ onAction }: { onAction: () => void }) {
  return (
    <Tracked
      label="Child"
      className="rounded-lg border border-border bg-background p-4"
    >
      <div className="flex flex-col items-start gap-2">
        <p className="text-sm font-medium text-foreground">Plain child</p>
        <p className="text-xs text-muted">
          No React.memo. No useCallback. Anywhere.
        </p>
        <Button size="sm" variant="outline" onClick={onAction}>
          Run action
        </Button>
      </div>
    </Tracked>
  );
}
