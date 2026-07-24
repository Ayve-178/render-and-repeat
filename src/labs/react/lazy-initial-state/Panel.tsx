/** Shared presentation for both variants — identical UI, different init wiring. */
export function Panel({
  value,
  initRuns,
  text,
  onText,
}: {
  value: number;
  initRuns: number;
  text: string;
  onText: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <input
        type="text"
        value={text}
        onChange={(e) => onText(e.target.value)}
        placeholder="Type here — this state is unrelated to the initializer"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />

      <div className="rounded-lg border border-border bg-background p-4">
        <p className="text-sm text-muted">Initial value (checksum)</p>
        <p className="text-2xl font-semibold tabular-nums text-foreground">
          {value}
        </p>
        <p className="mt-2 text-sm text-muted">
          Initializer ran{" "}
          <span
            data-testid="init-runs"
            suppressHydrationWarning
            className="font-semibold text-foreground"
          >
            {initRuns}
          </span>
          ×
        </p>
      </div>
    </div>
  );
}
