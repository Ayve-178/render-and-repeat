"use client";

import { Button } from "@/components/ui/Button";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center sm:py-32">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slow">
        Runtime error
      </p>
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Something went wrong
      </h1>
      <p className="text-muted">
        An unexpected error occurred while rendering this page.
      </p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
