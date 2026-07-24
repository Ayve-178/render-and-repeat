import { Button } from "@/components/ui/Button";

/** Shared presentation for both variants — identical UI, different compute wiring. */
export function Panel({
  text,
  onText,
  result,
  computeCount,
  onReseed,
}: {
  text: string;
  onText: (value: string) => void;
  result: number;
  computeCount: number;
  onReseed: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <input
        type="text"
        value={text}
        onChange={(e) => onText(e.target.value)}
        placeholder="Type here — this state is unrelated to the computation"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />

      <div className="rounded-lg border border-border bg-background p-4">
        <p className="text-sm text-muted">Sorted checksum</p>
        <p className="text-2xl font-semibold tabular-nums text-foreground">
          {result}
        </p>
        <p className="mt-2 text-sm text-muted">
          Heavy sort ran{" "}
          <span
            data-testid="compute-count"
            suppressHydrationWarning
            className="font-semibold text-foreground"
          >
            {computeCount}
          </span>
          ×
        </p>
      </div>

      <Button
        size="sm"
        variant="outline"
        className="self-start"
        onClick={onReseed}
      >
        Change data (forces recompute)
      </Button>
    </div>
  );
}
