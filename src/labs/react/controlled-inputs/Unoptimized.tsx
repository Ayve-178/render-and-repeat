"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { LabVariantProps } from "@/labs/types";
import { FormSummary } from "./FormSummary";

export default function Unoptimized(_props: LabVariantProps) {
  // Controlled: every keystroke sets React state, so the whole form re-renders —
  // and the expensive summary beside the input re-renders with it.
  const [value, setValue] = useState("");
  const [submitted, setSubmitted] = useState("");

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(value);
      }}
    >
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Type your name…"
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
        <Button size="sm" type="submit">
          Submit
        </Button>
      </div>
      <FormSummary submitted={submitted} />
    </form>
  );
}
