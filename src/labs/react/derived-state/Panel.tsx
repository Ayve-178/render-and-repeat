/** Shared presentation for both variants — identical UI, different wiring. */
export function Panel({
  query,
  onQuery,
  results,
}: {
  query: string;
  onQuery: (value: string) => void;
  results: string[];
}) {
  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        placeholder="Filter products…"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      <div className="rounded-lg border border-border bg-background p-3">
        <p className="mb-2 text-sm text-muted">
          {results.length} match{results.length === 1 ? "" : "es"}
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {results.map((p) => (
            <li
              key={p}
              className="rounded bg-surface-muted px-2 py-1 text-sm text-foreground"
            >
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
