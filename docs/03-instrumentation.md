# 03 — The instrumentation engine

`src/instrumentation/` is a React render-measurement toolkit built on React's `<Profiler>` and
`useSyncExternalStore`. It cleanly separates three concerns: **measuring** (a Profiler firing
`onRender`), **storing** (a framework-agnostic subscribable store), and **reading** (hooks/panels).

Files: [`RenderTracker.tsx`](../src/instrumentation/RenderTracker.tsx),
[`metricsStore.ts`](../src/instrumentation/metricsStore.ts),
[`types.ts`](../src/instrumentation/types.ts),
[`useRenderCount.ts`](../src/instrumentation/useRenderCount.ts),
[`useCommitTimings.ts`](../src/instrumentation/useCommitTimings.ts),
[`useFps.ts`](../src/instrumentation/useFps.ts).

---

## The core idea: measure *commits*, not *renders*

React runs a **render phase** (compute the tree — can run twice under StrictMode, can be thrown
away) then a **commit phase** (apply to the DOM — the real change). `<Profiler>` fires its
`onRender` callback **only on a commit**. That's why this app uses it instead of a manual
render-phase counter:

- A manual counter double-counts under StrictMode and counts throwaway renders → the numbers lie.
- The Profiler counts only committed work → the numbers are true.
- When a component is correctly memoized it **bails out before committing** → `onRender` doesn't
  fire → the count freezes. **That frozen number is the proof the optimization worked.**

## `types.ts` — the data shapes (pure types, no runtime)

| Type | Shape | Meaning |
|---|---|---|
| `CommitPhase` | `"mount" \| "update" \| "nested-update"` | Mirrors React Profiler's `phase` arg. |
| `CommitSample` | `{ phase, actualDuration, baseDuration, timestamp }` | One commit as reported by `onRender`. |
| `ComponentStat` | `{ label, renders, lastDuration }` | Per-component tally, keyed by label. |
| `MetricsSnapshot` | `{ totalCommits, totalRenders, totalDuration, components: ComponentStat[], lastCommit: CommitSample \| null, recent: number[] }` | Immutable view of everything measured in one scope. |

In `CommitSample`: `actualDuration` = ms React actually spent on this commit's subtree;
`baseDuration` = estimated ms *without* memoization (the worst-case baseline); `timestamp` =
React's `commitTime`. `recent` is a rolling window of recent commit durations for the sparkline.

## `metricsStore.ts` — the subscribable store

Framework-agnostic — it knows nothing about React; it just exposes the `subscribe` + `getSnapshot`
shape `useSyncExternalStore` expects, so labs/panels depend on an abstraction, not a concrete
backend.

**`createMetricsStore(): MetricsStore`** — factory building a store over closure state:

```ts
interface MetricsStore {
  recordRender(label: string, sample: CommitSample): void;  // per-component (from <Tracked>)
  recordCommit(sample: CommitSample): void;                 // whole-tree (from CommitProfiler)
  reset(): void;
  subscribe(listener: () => void): () => void;              // returns an unsubscribe fn
  getSnapshot(): MetricsSnapshot;
}
```

Internal state per instance: a `Map<string, ComponentStat>` keyed by label; counters
`totalCommits` / `totalRenders` / `totalDuration`; `lastCommit`; a `recent: number[]` capped at
`RECENT_LIMIT = 28`; a cached `snapshot` (starts as the `EMPTY_SNAPSHOT` constant); and a
`Set` of listeners.

- **`commitSnapshot()`** (private) rebuilds a *fresh* `snapshot` object (`components:
  Array.from(stats.values())`, `recent: recent.slice()`) then notifies every listener. A new
  reference is produced **only when data changes**; `getSnapshot()` otherwise returns the *same*
  reference. This reference stability is essential — returning an unstable reference between
  mutations would make `useSyncExternalStore` believe the snapshot changed on every render and loop
  forever (the code comments call this out explicitly).
- **`recordRender(label, sample)`** — bumps that label's `ComponentStat` (`renders += 1`,
  `lastDuration = actualDuration`), `totalRenders += 1`, sets `lastCommit`, then `commitSnapshot()`.
- **`recordCommit(sample)`** — `totalCommits += 1`, `totalDuration += actualDuration`, sets
  `lastCommit`, pushes `actualDuration` into `recent` (dropping the oldest past 28), then
  `commitSnapshot()`.
- Notifying listeners in these writes is safe because `onRender` runs in the **commit** phase, not
  during render.

## `RenderTracker.tsx` — wiring the store into React (`"use client"`)

Defines `MetricsContext = createContext<MetricsStore | null>(null)`.

| Export | Kind | What it does |
|---|---|---|
| `useMetricsStore()` | hook | Reads context; throws `"useMetricsStore must be used within a <MetricsProvider>"` if null. |
| `useMetricsSnapshot()` | hook | `useStoreSnapshot(useMetricsStore())`. |
| `useStoreSnapshot(store)` | hook | `useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)` (3rd arg = server/hydration snapshot). Lets the arena read *any* store. |
| `MetricsProvider({ children, store? })` | component | Publishes a store via context. Creates a fallback store **once** with a lazy `useState(createMetricsStore)`; `activeStore = store ?? internalStore`. **Renders NO Profiler** (see below). Passing `store` lets a subtree share an outer scope's store. |
| `CommitProfiler({ id = "root", children })` | component | Wraps the measured region: `<Profiler id={id} onRender={…}>`. Its `onRender` calls `store.recordCommit({ phase, actualDuration, baseDuration, timestamp: commitTime })`. Records whole-tree commits. |
| `Tracked({ label, children, className?, flash = true })` | component | `<Profiler id={label} onRender={…}>` around a `<div ref>`. `onRender` calls `store.recordRender(label, …)`. When `flash`, plays a WAAPI accent-ring box-shadow pulse (520ms) so re-renders are *visible*; `ref.current?.animate?.()` is optional-chained to guard jsdom. Pass `flash={false}` to opt out. |

### Profiler callback → CommitSample mapping

React calls `onRender(id, phase, actualDuration, baseDuration, startTime, commitTime)`. This code
ignores `id` (`_id`) and `startTime` (`_startTime`) and maps:

```
phase          → CommitSample.phase
actualDuration → CommitSample.actualDuration
baseDuration   → CommitSample.baseDuration
commitTime     → CommitSample.timestamp
```

## ⭐ Why the provider is split from the profiler

`MetricsProvider` deliberately renders **no** Profiler. That lets a metrics *reader* (e.g.
`MetricsPanel`) sit **under the provider but OUTSIDE the measured region**. If a reader lived
*inside* the Profiler, then every new snapshot would re-render the reader → that re-render commits →
`onRender` fires → records another sample → publishes another snapshot → re-renders the reader →
… an **endless measure→render→measure loop**. The fix is structural: only the component-under-test
goes inside `CommitProfiler`/`Tracked`; the panels live beside it under the same provider. This is
the single most important idea in the app.

**Related `Tracked` correctness rule:** put `<Tracked>` *inside* the component you memoize, not
wrapped around a memoized child. If it wraps a memoized child, `Tracked` itself still re-renders
when the parent does and the count ticks up even though the child correctly bailed. Inside, memo's
bail-out also skips the Profiler, so the count honestly freezes.

## The read-side hooks

| Hook | Returns | Computes |
|---|---|---|
| `useRenderCount(label)` | `number` | `snapshot.components.find(c => c.label === label)?.renders ?? 0`. |
| `useCommitTimings()` | `{ totalCommits, lastCommit, lastDuration }` | Whole-tree commit count, the last `CommitSample`, and its `actualDuration` (or null). |
| `useFps(active = true)` | `number` | Rolling FPS via `requestAnimationFrame`, updated ~2 Hz (only when accumulated `elapsed >= 500ms`) to stay cheap; paused when `active` is false. **Standalone** — does not touch the store, context, or Profiler. |
