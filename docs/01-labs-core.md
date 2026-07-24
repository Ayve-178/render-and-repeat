# 01 — Labs core: the contract & the registry

This is the architectural heart of the app. Two files define the "seam" that makes everything
else generic.

- [`src/labs/types.ts`](../src/labs/types.ts) — the `LabDefinition` contract every lab satisfies.
- [`src/labs/registry.ts`](../src/labs/registry.ts) — the one list of labs + lookup helpers.

---

## `src/labs/types.ts` — the contract

Imports `ComponentType` from React. Everything downstream (routing, the landing grid, the code
viewer, the metrics UI) depends only on the shapes below — never on a specific lab.

### Type aliases & unions

| Type | Definition | Notes |
|---|---|---|
| `LabCategory` | `"react" \| "javascript" \| "nextjs"` | Broad tech bucket. JS/Next buckets are planned; today all labs are `"react"`. |
| `LabDifficulty` | `"beginner" \| "intermediate" \| "advanced"` | Shown as a badge on cards/headers. |
| `LabControlValues` | `Record<string, number \| boolean \| string>` | Live values for a lab's knobs, keyed by `LabControl.id`. |
| `LabVariant` | `ComponentType<LabVariantProps>` | A slow or fast component. |

### `interface LabControl` — one declarative knob

Labs describe controls as **data**; the generic UI ([`LabControls.tsx`](../src/components/lab/LabControls.tsx))
renders the widgets. A lab never wires up its own control UI.

```ts
interface LabControl {
  id: string;
  label: string;
  type: "number" | "toggle" | "select";
  defaultValue: number | boolean | string;
  min?: number;    // for type: "number"
  max?: number;
  step?: number;
  options?: { label: string; value: string }[];  // for type: "select"
}
```

### `interface LabVariantProps` — what every variant receives

```ts
interface LabVariantProps {
  controls: LabControlValues;   // the live knob values
}
```

### `interface LabVariants` — the toggleable dimension

```ts
interface LabVariants {
  unoptimized: LabVariant;   // the deliberately-slow "before"
  optimized: LabVariant;     // the "after" with the fix applied
}
```

### `interface LabDefinition` — the full contract ⭐

```ts
interface LabDefinition {
  slug: string;            // unique URL segment, e.g. "memo" → /labs/memo
  title: string;
  tagline: string;         // one-line hook on cards and headers
  category: LabCategory;
  difficulty: LabDifficulty;
  problem: string;         // "why it's slow / why the fix works", authored as markdown
  controls?: LabControl[]; // optional declarative knobs shared by both variants
  variants: LabVariants;   // { unoptimized, optimized }
  scoreBy?: "renders" | "time";  // which metric the versus scoreboard compares (default "renders")
  sourceRef?: string;      // repo-relative path to the variant source, for the code viewer
}
```

**`scoreBy` matters:** `"renders"` (default) suits labs about *wasted re-renders* (memo,
useCallback, context, list-keys). `"time"` suits labs where both sides render equally often but do
different amounts of *work per render* (useMemo, virtualization). See which labs set it in
[02-labs-catalog.md](02-labs-catalog.md).

---

## `src/labs/registry.ts` — the one list

Imports the lab definitions and holds them in a private array **in registration order**:

```
memoLab, useMemoLab, virtualizationLab, contextLab, useCallbackLab,
reactCompilerLab, useDeferredValueLab, listKeysLab, debounceLab
```

> Naming gotcha: the import from `./react/use-transition` is named **`useDeferredValueLab`** (the
> folder is called `use-transition` but the API it actually teaches is `useDeferredValue`). The
> import from `./react/context` is **`contextLab`**. See the folder-vs-slug table in the catalog.

### Dev-only duplicate-slug guard

```ts
if (process.env.NODE_ENV !== "production") {
  const seen = new Set<string>();
  for (const lab of labs) {
    if (seen.has(lab.slug)) console.warn(`[registry] Duplicate lab slug: "${lab.slug}"`);
    seen.add(lab.slug);
  }
}
```

Why it exists: `getLabBySlug` uses `Array.find`, which returns the *first* match and silently
ignores the rest. Two labs sharing a slug would make one lab permanently unreachable with **no
error** — its route would render the other lab. This block turns that silent failure into a loud
dev-console warning. It is gated behind `NODE_ENV` so it costs nothing in production and gets
dead-code-eliminated by the bundler (the condition folds to `if (false)`).

### Exports

| Function | Returns | Purpose |
|---|---|---|
| `getAllLabs()` | `LabDefinition[]` | The full array. Used by the home page and `/labs` index. |
| `getLabBySlug(slug)` | `LabDefinition \| undefined` | `labs.find(l => l.slug === slug)`. Used by the lab route. |
| `getLabSlugs()` | `string[]` | `labs.map(l => l.slug)`. |

**To add a lab:** edit only this file (one import + one array entry). Nothing else changes.
