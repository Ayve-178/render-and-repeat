# 04 — The generic lab UI (`src/components/lab/`)

This folder is the **generic renderer**: it reads a `LabDefinition` (see [01-labs-core.md](01-labs-core.md))
and the metrics store (see [03-instrumentation.md](03-instrumentation.md)) and draws a full lab
page. **No per-lab code lives here** — the compare/single branching is driven entirely by the
`LabDefinition` shape plus the `LabView` union.

Every file is `"use client"` **except** `LabCard.tsx` and `Sparkline.tsx` (both server-compatible).

## Composition at a glance

```
LabLayout                       ← header, problem text, control bar, then one of:
├─ view="compare"  → ComparisonView
│                     ├─ VersusScoreboard   (reads BOTH stores)
│                     ├─ VariantStage[un]  ─┐ each: MetricsProvider → CommitProfiler → <Variant/>
│                     └─ VariantStage[op]  ─┘                       → MetricsPanel (outside profiler)
└─ view="unoptimized" | "optimized" → single VariantStage
CodeViewer  (always, at the bottom — the highlighted source tabs)
```

## `types.ts` — the whole file

```ts
/** Which view of a lab is on screen. */
export type LabView = "unoptimized" | "optimized" | "compare";
```

Consumed by `LabLayout` (state), `VariantToggle`, and the compare/single branch.

---

## `LabLayout.tsx` — the generic renderer

- **Props:** `{ lab: LabDefinition; source?: SourceFile[] }` (`source` defaults to `[]`).
- **State it owns:**
  - `view` — `useState<LabView>("compare")` (defaults to Compare).
  - `controls` — `useState<LabControlValues>` initialized lazily from `lab.controls` via
    `Object.fromEntries(lab.controls.map(c => [c.id, c.defaultValue]))`.
  - `setControl(id, value)` merges one value into the `controls` map.
  - `hasControls = (lab.controls?.length ?? 0) > 0`.
- **Renders, reading purely from the contract:**
  - Header: `Badge`s for `lab.category` and `lab.difficulty`, mono `/{lab.slug}`, `lab.title`,
    `lab.tagline`.
  - Problem section: `lab.problem` is `.trim()`-ed and split on blank lines (`/\n\n+/`) into
    paragraphs.
  - Control bar: `VariantToggle` (bound to `view`/`setView`) and, when `hasControls`, a divider +
    `LabControls` (fed `lab.controls`, `controls`, `setControl`).
  - Body: `view === "compare"` → `<ComparisonView lab controls />`; otherwise a single
    `<VariantStage trackerKey={`${lab.slug}-${view}`} Variant={…} />` (unoptimized vs optimized
    picked from `lab.variants`).
  - `<CodeViewer files={source} />` at the bottom.
- **Instrumentation:** none directly — it delegates all measurement to `VariantStage` /
  `ComparisonView`.

## `ComparisonView.tsx` — the side-by-side "versus arena"

- **Props:** `{ lab: LabDefinition; controls: LabControlValues }`.
- **Owns two stores** (created once each via lazy `useState`): `const [storeUn] =
  useState(createMetricsStore)` and `const [storeOp] = useState(createMetricsStore)`. Owning the
  stores *here* (not inside each stage) is the key design point — it lets the scoreboard above read
  both sides.
- **Renders:** `<VersusScoreboard storeUn storeOp scoreBy={lab.scoreBy ?? "renders"} />` on top,
  then a two-column grid (`lg:grid-cols-2`) of two `VariantStage`s — unoptimized
  (`store={storeUn}`, `tone="slow"`) and optimized (`store={storeOp}`, `tone="fast"`), each with
  `trackerKey={`${lab.slug}-<variant>`}`.

## `VariantStage.tsx` — one variant in its own scope

- **Props:** `{ trackerKey; Variant; controls; label?; store?; tone? }` (`tone: "fast" | "slow"`).
- **Renders one variant inside an isolated measurement scope:**
  - `<MetricsProvider key={trackerKey} store={store}>` — keying by `trackerKey` **remounts (resets)**
    the scope when the view/variant changes; passing `store` shares it with the scoreboard,
    otherwise the provider makes its own internal store.
  - Optional `label` header with a tone dot/text (`bg-fast`/`bg-slow`, `text-fast`/`text-slow`).
  - `<CommitProfiler id={trackerKey}>` wrapping `<Variant controls={controls} />` — **only** the
    component under test is inside the profiler.
  - `<MetricsPanel />` under the same provider but **outside** `CommitProfiler` — so reading/
    animating metrics never feeds back into measurement (see the loop discussion in
    [03-instrumentation.md](03-instrumentation.md)).
  - `data-testid="lab-stage"` on the wrapper.

## `VariantToggle.tsx` — the view-mode switch

- **Props:** `{ value: LabView; onChange: (v: LabView) => void }`.
- A controlled `Tabs` with three `TabsTrigger`s: `unoptimized` / `optimized` / `compare`. No metrics
  access — purely drives `LabLayout`'s `view` state.

## `MetricsPanel.tsx` — the per-scope HUD

- **Props:** none — reads the enclosing scope's store via context.
- **Hooks:** `snap = useMetricsSnapshot()` (live snapshot); `store = useMetricsStore()` (only for
  the Reset button → `store.reset()`).
- **Renders:** three `Metric` tiles — "Renders" (`useCountUp(snap.totalRenders)`, accent),
  "Commits" (`useCountUp(snap.totalCommits)`), "Last" (`snap.lastCommit?.actualDuration`, unit
  `ms`); a "Commit time" section with `snap.totalCommits` frames and
  `<Sparkline data={snap.recent} />`; and, when `snap.components.length > 0`, per-component rows
  (`label`, `renders` with `data-testid={`stat-${label}`}`, and a bar scaled to the busiest
  component, `maxComponent = Math.max(1, …renders)`).

## `VersusScoreboard.tsx` — head-to-head scoring

- **Props:** `{ storeUn: MetricsStore; storeOp: MetricsStore; scoreBy?: "renders" | "time" }`
  (default `"renders"`).
- **Hooks:** reads **both** stores via `useStoreSnapshot(storeUn)` and `useStoreSnapshot(storeOp)`.
- **Logic:** picks the metric by `scoreBy` (`totalDuration` for `"time"`, else `totalRenders`);
  lower-is-better → higher score; computes
  `reduction = worse > 0 ? Math.round(100 * (worse - better) / worse) : 0` and `optWins = valOp <
  valUn`. Banner: when `reduction > 0`, shows a trophy + `Optimized does {reduction}% {noun}` where
  `noun` is `"less render time"` (time) or `"fewer renders"`; otherwise prompts "Interact with a
  lab to see the difference." Renders two `SideScore`s (each animates via `useCountUp`) around a
  "vs" label.

## `Sparkline.tsx` — minimal SVG line (server-compatible)

- **Props:** `{ data: number[]; className? }`. Pure, no hooks/state. `viewBox` 100×28; renders an
  empty `<svg>` when `data.length < 2`, else a `<polyline>` with `stroke="currentColor"` (color set
  by the caller via `text-*`, e.g. `text-accent`) and `vectorEffect="non-scaling-stroke"`.
  `aria-hidden`. `MetricsPanel` feeds it `snap.recent`.

## `LabControls.tsx` — declarative control renderer

- **Props:** `{ controls: LabControl[]; values: LabControlValues; onChange: (id, value) => void }`.
  Fully controlled. Maps each `LabControl` by `type`:
  - `"number"` → a `−`/`+` stepper, clamped to `min`/`max` with `step ?? 1`, showing
    `num.toLocaleString()`.
  - `"toggle"` → a checkbox bound to `Boolean(value)`.
  - `"select"` → a `<select>` over `control.options`.
- Drives `LabLayout`'s `setControl`. No metrics access.

## `CodeViewer.tsx` — source tabs

- **Props:** `{ files: SourceFile[] }`. Returns `null` when empty. Otherwise a `Tabs` (default
  `files[0].name`) with one `TabsContent` per file, injected via
  `dangerouslySetInnerHTML={{ __html: file.html }}` — the HTML was Shiki-highlighted at **build
  time** (see [07-lib-plumbing.md](07-lib-plumbing.md)), so no highlighter ships to the browser.

## `LabCard.tsx` — the grid card (server component)

- **Props:** `{ lab: LabDefinition }`. A Next.js `<Link href={`/labs/${lab.slug}`}>` card with
  `Badge`s (category, difficulty), `lab.title`, `lab.tagline`, and a hover "Open lab →". Reads only
  static fields; used by the home page and the `/labs` index.

## `useCountUp.ts` — number animation hook

- **Signature:** `useCountUp(target: number, duration = 480): number`. Animates from the previous
  value toward `target` with easeOutCubic via `requestAnimationFrame`, keeps a `displayRef` in sync
  in an effect (to avoid read/write during render), cancels the RAF on cleanup, bails when `from ===
  target`. Used by `MetricsPanel` and `VersusScoreboard`. No store dependency.
