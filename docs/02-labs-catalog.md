# 02 — The labs catalog

Every lab lives in `src/labs/react/<folder>/` and is the **same pattern**: `index.ts` (the
`LabDefinition`), `Unoptimized.tsx` (the slow "before"), `Optimized.tsx` (the fixed "after"), plus
small shared helper files. Both variants receive `{ controls }` and wrap their counted subtree in
`<Tracked label="…">` from [`@/instrumentation/RenderTracker`](../src/instrumentation/RenderTracker.tsx).

## Two gotchas worth pinning up front

- **Folder name ≠ slug for three labs:**
  - `context/` → slug **`context-split`**
  - `use-transition/` → slug **`use-deferred-value`** (const `useDeferredValueLab`; the API it
    teaches is `useDeferredValue`, *not* `useTransition`).
  - `start-transition/` → slug **`use-transition`** (const `useTransitionLab`; this is the actual
    `useTransition` lab — the `use-transition/` folder name was already taken by the deferred-value
    lab above).
- **`Tracked` placement is deliberate.** In memo / use-callback / context / list-keys, `Tracked`
  is placed *inside* the memoized boundary, so a successful memo bail-out also skips the render
  count (a correct memo makes the number freeze — that freeze is the proof). The same idea drives
  the composition labs (push-state-down, children-as-props, controlled-inputs): when the parent
  stops re-rendering, the `Tracked` sibling it renders freezes, *without* any memo. Some heavy
  variants pass `flash={false}` to suppress the visual ring pulse (virtualization, use-transition's
  and start-transition's `List`, debounce's Results).

## At a glance

| # | Folder | slug | Title | Difficulty | Controls | scoreBy |
|---|--------|------|-------|-----------|----------|---------|
| 1 | memo | `memo` | React.memo | beginner | `childCount` | renders |
| 2 | use-memo | `use-memo` | useMemo | beginner | `size` | **time** |
| 3 | virtualization | `virtualization` | List virtualization | intermediate | `rows` | **time** |
| 4 | context | `context-split` | Context splitting | intermediate | — | renders |
| 5 | use-callback | `use-callback` | useCallback | beginner | — | renders |
| 6 | react-compiler | `react-compiler` | React Compiler | intermediate | — | renders |
| 7 | use-transition | `use-deferred-value` | useDeferredValue | advanced | `rows` | renders |
| 8 | list-keys | `list-keys` | List keys | intermediate | — | renders |
| 9 | debounce | `debounce` | Debounced input | beginner | — | renders |
| 10 | push-state-down | `push-state-down` | Push state down | intermediate | `rows` | renders |
| 11 | children-as-props | `children-as-props` | Children as props | intermediate | `rows` | renders |
| 12 | derived-state | `derived-state` | Derived state | beginner | — | renders |
| 13 | lazy-initial-state | `lazy-initial-state` | Lazy initial state | beginner | `size` | **time** |
| 14 | start-transition | `use-transition` | useTransition | advanced | `rows` | **time** |
| 15 | controlled-inputs | `controlled-inputs` | Controlled vs uncontrolled inputs | intermediate | — | renders |

---

## 1. memo — [`src/labs/react/memo/`](../src/labs/react/memo/)

- **Concept:** Stop children re-rendering when their props haven't changed.
- **Control:** `childCount` (number, label "Children", default 8, min 1, max 30, step 1).
- **Before:** plain `function Item({ index })`. When the parent's `tick` state bumps, *every* child
  re-renders.
- **After:** the identical component wrapped in `memo(function Item …)`. `index` is a stable
  primitive, so the shallow prop check passes and children skip re-rendering.
- **Helper:** `ItemBox.tsx` — trivial presentational leaf shared by both variants.

## 2. use-memo — [`src/labs/react/use-memo/`](../src/labs/react/use-memo/)

- **Concept:** Skip an expensive recalculation when its inputs haven't changed.
- **Control:** `size` (number, label "Array size", default 20000, min 5000, max 80000, step 5000).
- **Before:** calls `heavySort(size, seed)` directly in the render body → runs on *every* keystroke
  of an unrelated `text` input.
- **After:** `useMemo(() => { computeCount.current += 1; return heavySort(size, seed); }, [size, seed])`
  — re-renders still happen, but the sort only re-runs when `size`/`seed` change.
- **Helpers:** `heavyCompute.ts` exports `heavySort(size, seed): number` (deterministic expensive
  build-and-sort with a strided checksum). `Panel.tsx` is the shared UI (text input, checksum
  readout with `data-testid="compute-count"`, and a "Change data (forces recompute)" reseed button).

## 3. virtualization — [`src/labs/react/virtualization/`](../src/labs/react/virtualization/)

- **Concept:** Render only the rows on screen, not the entire list.
- **Control:** `rows` (number, label "Rows", default 2000, min 500, max 50000, step 500).
- **Before:** maps all `rows` into a scrollable div — every row mounts in the DOM.
- **After:** uses **`react-window`** (v2 API). Imports `List` + `type RowComponentProps`, defines a
  `WindowRow({ index, style })`, and renders
  `<List rowComponent={WindowRow} rowCount={rows} rowHeight={36} rowProps={{}} defaultHeight={320} style={{ height: 320 }} />`
  so only visible rows exist in the DOM. (Newer `List` API, not `FixedSizeList`.)
- **Helper:** `Row.tsx` — shared `Row({ index, style })`; carries a `data-row` attribute (used to
  count DOM rows) and applies the react-window `style` (absolute positioning) when present.

## 4. context — [`src/labs/react/context/`](../src/labs/react/context/)  → slug `context-split`

- **Concept:** Stop unrelated consumers re-rendering on every context change.
- **Controls:** none.
- **Before:** one `AppContext` of `{ count, name }`; both consumers (`CountDisplay`, `NameDisplay`,
  each `memo`-wrapped) read it, so replacing the value object on any change re-renders both.
- **After:** split into two contexts — `CountContext = createContext(0)` and
  `NameContext = createContext("Ada")` — nest both providers; each memoized consumer reads only its
  own context, so incrementing count leaves the name consumer untouched.
- **Helper:** `StatCard.tsx` — shared presentational `StatCard({ label, value })`.

## 5. use-callback — [`src/labs/react/use-callback/`](../src/labs/react/use-callback/)

- **Concept:** Keep a callback's identity stable so a memoized child stays memoized.
- **Controls:** none.
- **Before:** `const onAction = () => setActionRuns(r => r + 1)` defined inline → fresh identity
  every render defeats `Child`'s memo.
- **After:** `useCallback(() => setActionRuns(r => r + 1), [])` → stable identity lets `Child` bail.
- **Helper:** `Child.tsx` — the shared `memo`-wrapped `Child({ onAction })`; re-renders only when
  `onAction`'s identity changes.

## 6. react-compiler — [`src/labs/react/react-compiler/`](../src/labs/react/react-compiler/)

- **Concept:** Let the React Compiler memoize for you — no `memo`, no `useCallback`.
- **Controls:** none.
- **Before/After are byte-for-byte identical except one directive line:** Unoptimized's body starts
  with `"use no memo"` (opts *out*); Optimized's starts with `"use memo"` (opts *in*). Both pass an
  inline `onAction = () => setRuns(r => r + 1)` to a plain child. The compiler directive alone makes
  the optimized child stop re-rendering.
- **Helper:** `Child.tsx` — a **plain** child with **no** `React.memo`, so whether it re-renders is
  decided entirely by the parent's compilation. (This works because the project enables the React
  Compiler in **annotation mode** — see [09-config-and-build.md](09-config-and-build.md).)

## 7. use-transition — [`src/labs/react/use-transition/`](../src/labs/react/use-transition/)  → slug `use-deferred-value`

- **Concept:** Keep typing smooth while an expensive list catches up in the background.
- **Control:** `rows` (number, label "List size", default 4000, min 1000, max 12000, step 1000).
- **Before:** passes the live `query` straight to `<List>`, re-filtering synchronously on every
  keystroke.
- **After:** `deferredQuery = useDeferredValue(query)`; `isStale = query !== deferredQuery`; the
  input stays bound to the live `query` (responsive) while `<List>` receives `deferredQuery`, plus
  stale-state UI (opacity dim + "updating list…").
- **Helpers:** `data.ts` → `makeItems(size): string[]` (zero-padded "Item NNNNN"). `List.tsx` → a
  deliberately slow `memo`-wrapped `List({ query, items })` that filters and calls `burnCpu(ms)` (a
  `performance.now()` busy-wait scaling with list size, capped at 90ms), showing up to 200 rows.

## 8. list-keys — [`src/labs/react/list-keys/`](../src/labs/react/list-keys/)

- **Concept:** Stable keys so reordering doesn't re-render the whole list.
- **Controls:** none.
- **Before:** maps with `key={index}` — reversing makes each position hold a different item, so
  every memoized `Row` re-renders.
- **After:** maps with `key={item.id}` — React matches rows by identity, keeps their props, and just
  moves DOM nodes, so zero rows re-render.
- **Helpers:** `Row.tsx` → `memo`-wrapped `Row({ item })` typed with `KeyItem`. `data.ts` → exports
  `interface KeyItem { id: number; label: string }` and `initialItems` (Alpha…Foxtrot, ids 1–6).

## 9. debounce — [`src/labs/react/debounce/`](../src/labs/react/debounce/)

- **Concept:** Run expensive work once the user pauses, not on every keystroke.
- **Controls:** none.
- **Before:** binds `query` state directly to `<Results query={query} />`, firing "search" every
  keystroke.
- **After:** keeps a second `debounced` state; a `useEffect` does
  `setTimeout(() => setDebounced(query), 350)` with a `clearTimeout` cleanup on each `query` change,
  plus a `waiting = query !== debounced` flag; `<Results>` gets the debounced value, so the
  memoized results re-render only once typing pauses (350ms).
- **Helper:** `Results.tsx` — `memo`-wrapped `Results({ query })` standing in for an expensive
  API/filter; re-renders only when its `query` prop changes.

## 10. push-state-down — [`src/labs/react/push-state-down/`](../src/labs/react/push-state-down/)

- **Concept:** Move state into a small child so an expensive sibling stops re-rendering.
- **Control:** `rows` (number, label "Sidebar rows", default 8, min 1, max 30, step 1).
- **Before:** the `text` `useState` lives in the parent alongside `<ExpensiveSidebar>`, so every
  keystroke re-renders the parent — and the sidebar with it.
- **After:** the input and its state move into a small `SearchField` leaf; the parent no longer
  re-renders on typing, so the `<ExpensiveSidebar>` it renders freezes — no `memo`.
- **Helper:** `ExpensiveSidebar.tsx` — `Tracked label="Sidebar"` rendering `rows` rows; stands in
  for an expensive sibling that doesn't use the search state.

## 11. children-as-props — [`src/labs/react/children-as-props/`](../src/labs/react/children-as-props/)

- **Concept:** Pass an expensive subtree as `children` so it keeps a stable element and skips re-renders.
- **Control:** `rows` (number, label "Tree cells", default 9, min 3, max 30, step 3).
- **Before:** a counter `useState` and `<ExpensiveTree>` live in the **same** component, so bumping
  the counter re-renders the tree even though it never uses the count.
- **After:** the stateful part becomes a `CounterCard` shell that renders `{children}`; the parent
  passes `<ExpensiveTree>` in as children. The children element is created by a parent that didn't
  re-render, so its identity is stable across the card's re-renders and React skips it — free
  memoization from composition.
- **Helper:** `ExpensiveTree.tsx` — `Tracked label="Expensive tree"` rendering a grid of `rows`
  cells.

## 12. derived-state — [`src/labs/react/derived-state/`](../src/labs/react/derived-state/)

- **Concept:** Compute values during render instead of syncing them into state with an effect.
- **Controls:** none.
- **Before:** keeps the filtered list in its own `useState` and syncs it with
  `useEffect(() => setFiltered(PRODUCTS.filter(…)), [query])` — each keystroke renders once (query
  changed) then the effect's `setState` renders **again**: two commits per keystroke. (This is the
  one lab that intentionally trips `react-hooks/set-state-in-effect`, so that rule is relaxed for
  `src/labs/**` — see [09-config-and-build.md](09-config-and-build.md).)
- **After:** `const filtered = PRODUCTS.filter(…)` computed directly during render — one commit per
  keystroke.
- **Helpers:** `data.ts` → `PRODUCTS` (20 fruit names). `Panel.tsx` — shared UI (filter input +
  matches list). Both variants wrap in `Tracked label="Render"`.

## 13. lazy-initial-state — [`src/labs/react/lazy-initial-state/`](../src/labs/react/lazy-initial-state/)

- **Concept:** Pass a function to `useState` so an expensive initializer runs once, not every render.
- **Control:** `size` (number, label "Init work size", default 20000, min 5000, max 80000, step 5000).
- **Before:** computes `const initial = buildInitial(size)` in the render body (runs on *every*
  render; `useState(initial)` ignores it after mount) — an unrelated `text` input forces re-renders,
  and an `initRuns` ref counts the wasted calls.
- **After:** `useState(() => { initRuns.current += 1; return buildInitial(size); })` — React calls
  the lazy initializer only on the first render, so typing stops re-paying the setup cost. Render
  counts stay identical; commit time drops.
- **Helpers:** `heavyInit.ts` → `buildInitial(size): number` (deterministic build-and-sort
  checksum). `Panel.tsx` — shared UI (unrelated text input, checksum readout, and "Initializer ran
  N×" with `data-testid="init-runs"`). Both variants wrap in `Tracked label="Render"`.

## 14. start-transition — [`src/labs/react/start-transition/`](../src/labs/react/start-transition/)  → slug `use-transition`

- **Concept:** Mark a heavy update as a transition so typing stays responsive. Sibling of the
  `use-deferred-value` lab — that one defers a *value*, this one defers an *update* you trigger and
  hands back an `isPending` flag.
- **Control:** `rows` (number, label "List size", default 4000, min 1000, max 12000, step 1000).
- **Before:** one `query` state bound to both the input and `<List>`, re-filtering synchronously on
  every keystroke so the input stutters.
- **After:** splits into an urgent `input` and a transitioned `query`; `const [isPending,
  startTransition] = useTransition()`; the change handler does `setInput(value)` then
  `startTransition(() => setQuery(value))`, and `<List>` renders from `query`. `isPending` drives
  the stale UI (opacity dim + "updating list…").
- **Helpers:** `data.ts` → `makeItems(size): string[]`. `List.tsx` → a deliberately slow
  `memo`-wrapped `List({ query, items })` with a `burnCpu(ms)` busy-wait, `flash={false}`, and
  `Tracked label="List"`.

## 15. controlled-inputs — [`src/labs/react/controlled-inputs/`](../src/labs/react/controlled-inputs/)

- **Concept:** An uncontrolled input keeps the form from re-rendering on every keystroke.
- **Controls:** none.
- **Before:** a controlled input (`value` + `onChange` → `useState`), so every keystroke re-renders
  the whole form and the `<FormSummary>` beside it.
- **After:** an uncontrolled input (`ref` + `defaultValue`); typing lives in the DOM and never calls
  `setState`, so the form freezes while typing — `setSubmitted(inputRef.current?.value)` runs only
  on submit.
- **Helper:** `FormSummary.tsx` — `Tracked label="Form"` showing the last submitted value; stands
  in for the rest of a form's UI (preview, validation, other fields).
