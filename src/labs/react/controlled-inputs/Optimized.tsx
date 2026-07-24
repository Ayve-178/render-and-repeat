"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { LabVariantProps } from "@/labs/types";
import { FormSummary } from "./FormSummary";

export default function Optimized(_props: LabVariantProps) {
  // Uncontrolled: the DOM holds the input's value (defaultValue + ref). Typing
  // doesn't call setState, so the form never re-renders while you type — the
  // summary beside it stays frozen. State only changes on submit.
  const inputRef = useRef<HTMLInputElement>(null);
  const [submitted, setSubmitted] = useState("");

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(inputRef.current?.value ?? "");
      }}
    >
      <div className="flex gap-2">
        <input
          ref={inputRef}
          type="text"
          defaultValue=""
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
