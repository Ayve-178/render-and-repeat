export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="h-5 w-40 animate-pulse rounded bg-surface-muted" />
      <div className="mt-4 h-9 w-72 max-w-full animate-pulse rounded bg-surface-muted" />
      <div className="mt-6 h-40 w-full animate-pulse rounded-xl bg-surface-muted" />
    </div>
  );
}
