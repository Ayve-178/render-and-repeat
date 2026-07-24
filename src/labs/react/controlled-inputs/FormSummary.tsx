"use client";

import { Tracked } from "@/instrumentation/RenderTracker";

/**
 * Stands in for the rest of a form's UI (a live preview, validation summary,
 * other fields). Tracked lives inside it, so it re-renders whenever the form
 * component does.
 */
export function FormSummary({ submitted }: { submitted: string }) {
  return (
    <Tracked
      label="Form"
      className="rounded-lg border border-border bg-background p-3"
    >
      <p className="text-sm text-muted">Last submitted</p>
      <p className="text-lg font-semibold text-foreground">
        {submitted || "—"}
      </p>
      <p className="mt-1 text-xs text-muted">Re-renders whenever the form does.</p>
    </Tracked>
  );
}
