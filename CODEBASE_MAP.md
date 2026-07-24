# Render & Repeat — Codebase Map

A reading guide to your own codebase. Start at [`src/labs/types.ts`](src/labs/types.ts).

---

## The 30-second mental model

You don't have ~90 unrelated files. You have **one pattern repeated across the labs**,
wrapped in **one generic UI** that renders any lab, fed by **one measurement engine**.

Every lab is just a `LabDefinition` object — a slow version, a fast version, and some text.
You drop it into `registry.ts`. From there the routing, the landing grid, the code viewer, and
the render-metrics all read from that one object automatically. **Adding a lab never means
touching the UI.** That's the SOLID "open for extension, closed for modification" seam the whole
app is built on.

---

## Read it in this order

Don't open files alphabetically — follow the data. Roughly 8 files and you'll understand
everything else by analogy.

| # | File | Why |
|---|------|-----|
| 1 | `src/labs/types.ts` | **The contract.** The shape every lab must have (slug, title, two variants, control knobs). Read the comments — they explain *why*. Everything downstream depends on this. |
| 2 | `src/labs/registry.ts` | **The one list** of all labs + three lookup helpers. The single source of truth. |
| 3 | `src/labs/react/memo/` | **One real lab, end to end:** `index.ts` (definition) + `Unoptimized.tsx` (slow) + `Optimized.tsx` (fix). This is the pattern *every lab* follows. |
| 4 | `app/labs/[slug]/page.tsx` | **How a lab becomes a page.** Looks up a lab by slug, reads its source from disk, hands it to the generic layout. Pre-builds a page per lab. |
| 5 | `src/components/lab/LabLayout.tsx` | **The generic renderer.** Reads a `LabDefinition` and renders the whole page. Knows nothing about any specific lab. |
| 6 | `src/instrumentation/RenderTracker.tsx` | **The measurement core.** `MetricsProvider` (holds data) is split from `CommitProfiler` (measures) so reading the numbers doesn't itself trigger renders. The trickiest, most important idea in the app. |
| 7 | `src/instrumentation/metricsStore.ts` | **Where the numbers live** — a tiny subscribable store React reads without looping. |
| 8 | *the rest, by analogy* | The other labs (same pattern), the `ui/` primitives, the `analyze/` AI feature. You already have the map. |

---

## The folder tree

Two roots: `app/` is Next.js routes & pages; `src/` is everything else, split by responsibility.

```
app/                        # routes & pages (Next.js App Router)
├─ layout.tsx               # root shell: fonts, theme, header, footer
├─ page.tsx                 # home / landing
├─ globals.css              # design tokens + Tailwind theme
├─ icon.tsx · opengraph-image.tsx   # favicon + social card (generated)
├─ error.tsx · not-found.tsx        # error & 404 screens
├─ labs/
│  ├─ page.tsx              # the labs index grid
│  └─ [slug]/ page.tsx      # one lab page (built per-lab)
├─ analyze/ page.tsx        # AI component analyzer page
├─ about/ page.tsx          # about the project
└─ api/ analyze/route.ts    # backend endpoint for the AI

src/
├─ labs/                    # ★ THE CONTENT — the performance labs
│  ├─ types.ts              # the LabDefinition contract
│  ├─ registry.ts           # the one list of all labs
│  └─ react/{memo, use-memo, virtualization, context,
│            use-callback, react-compiler, use-transition,
│            list-keys, debounce}/   # one folder each
├─ components/
│  ├─ lab/                  # generic UI that renders ANY lab
│  ├─ shell/                # header, footer, logo, theme toggle
│  └─ ui/                   # dumb primitives: Button, Badge…
├─ instrumentation/         # ★ the render-measurement engine
├─ features/analyze/        # AI "analyze my component" feature
└─ lib/                     # plumbing: source, theme, query, ai, utils
```

---

## Every file, in plain language

### `src/labs/` — the content: the labs + their contract  ⭐ core

| File | What it does |
|------|--------------|
| `types.ts` | **The contract.** Defines `LabDefinition` — the exact shape every lab must have. The seam that makes the app extensible. |
| `registry.ts` | **The one list.** Imports all lab definitions into a single array and exposes lookups (`getAllLabs`, `getLabBySlug`). Add a lab? Edit only this file. |
| `react/<lab>/index.ts` | **A lab's definition** — its title, explainer text, control knobs, and which two components are the slow/fast versions. |
| `…/Unoptimized.tsx` | **The "before"** — the deliberately slow version that demonstrates the problem. |
| `…/Optimized.tsx` | **The "after"** — the same component with the fix applied. |
| `…/<helpers>` | Small support files per lab (e.g. `ItemBox`, `Row`, `heavyCompute.ts`, `data.ts`). |

**The labs** (each is the same folder pattern):

| Lab | What it teaches |
|-----|-----------------|
| `memo` | Stop children re-rendering when props haven't changed (`React.memo`). |
| `use-memo` | Skip an expensive recalculation on every render. |
| `virtualization` | Render only visible rows in a huge list (react-window). |
| `context` | Stop a context change re-rendering the whole tree. |
| `use-callback` | Keep a function reference stable so memo actually works. |
| `react-compiler` | Let the React Compiler auto-memoize for you. |
| `use-transition` | Keep typing responsive with `useDeferredValue`. |
| `list-keys` | Why the right `key` prevents wasted DOM work. |
| `debounce` | Fire expensive work once the user pauses, not on every keystroke. |

### `src/components/lab/` — generic UI that can render any lab

| File | What it does |
|------|--------------|
| `LabLayout.tsx` | **The generic renderer.** ⭐ Reads a `LabDefinition` and lays out the whole lab page. Knows nothing about any specific lab. |
| `ComparisonView.tsx` | Shows slow and fast versions **side by side**, each with its own metrics. |
| `VariantStage.tsx` | Renders **one** variant inside the measurement wrapper (single-view toggle). |
| `VariantToggle.tsx` | The "Compare / Unoptimized / Optimized" switcher. |
| `LabControls.tsx` | Renders the knobs a lab declares (stepper, toggles, dropdowns) from data. |
| `MetricsPanel.tsx` | The live readout: render count, commit time, activity chart. |
| `VersusScoreboard.tsx` | The gamified "slow vs fast" scoreboard that declares a winner. |
| `Sparkline.tsx` | Tiny inline chart of recent render times. |
| `CodeViewer.tsx` | Tabbed viewer showing each variant's real source, syntax-highlighted. |
| `LabCard.tsx` | A lab's card on the landing/index grid. |
| `useCountUp.ts` | Hook that animates a number counting up (used in metrics). |
| `types.ts` | Shared UI-only types (e.g. the view-mode union). |

### `src/instrumentation/` — the render-measurement engine  ⭐ core

| File | What it does |
|------|--------------|
| `RenderTracker.tsx` | **The measurement core.** ⭐ Provides `MetricsProvider` (holds data), `CommitProfiler` / `Tracked` (React Profilers that record each render), and the hooks to read it. Splits "holding data" from "measuring" to avoid an infinite loop. |
| `metricsStore.ts` | **Where numbers live.** ⭐ A plain subscribable store React reads via `useSyncExternalStore`. Framework-agnostic on purpose. |
| `types.ts` | The shapes for a metrics snapshot and a single commit sample. |
| `useRenderCount.ts` | Hook: how many times has this component rendered. |
| `useCommitTimings.ts` | Hook: recent commit durations. |
| `useFps.ts` | Measures live frames-per-second for the smoothness readout. |

### `app/` — the routes and pages users actually visit

| File | What it does |
|------|--------------|
| `layout.tsx` | **The root shell.** [server] Loads fonts, applies theme before paint, mounts data provider, wraps pages with header/footer. |
| `page.tsx` | The **home page** / landing. |
| `labs/page.tsx` | The **labs index** — the grid of all lab cards, read from the registry. |
| `labs/[slug]/page.tsx` | **One lab page.** [server] Looks up the lab by URL, reads its source, hands it to `LabLayout`. Pre-builds a static page per lab. |
| `labs/[slug]/loading.tsx` | The skeleton shown while a lab page loads. |
| `analyze/page.tsx` | The **AI analyzer** page — paste a component, get feedback + an optimized rewrite. |
| `about/page.tsx` | About the project — the engineering decisions and stack. |
| `api/analyze/route.ts` | **The AI backend.** [server] Receives your code, calls the AI, highlights the rewrite, returns the result. Where the API key is used (server-only). |
| `error.tsx` | Friendly screen shown when a page throws. |
| `not-found.tsx` | The 404 page. |
| `globals.css` | The design system: color tokens, Tailwind theme, base styles. |
| `icon.tsx` · `opengraph-image.tsx` | The generated favicon and social-share preview card. |

### `src/features/analyze/` — the AI "analyze my component" feature

| File | What it does |
|------|--------------|
| `AnalyzePanel.tsx` | **The UI.** [client] Textarea, "Analyze" button, findings list with severity badges, optimized-rewrite block with copy button. |
| `useAnalyze.ts` | The hook that sends your code to the backend and tracks loading/error/result state. |
| `types.ts` | The shapes of a finding and the full analysis response. |

### `src/lib/` — plumbing: source reading, theme, data, AI, utils

| File | What it does |
|------|--------------|
| `ai/analyzer.ts` | **The AI call.** [server] Talks to Groq (Llama), builds the prompt, forces JSON output, returns analysis + optimized code. Provider-swappable, isolated here. |
| `source/readLabSource.ts` | [server] Reads a lab's real source files from disk at build time so the code viewer shows actual code. |
| `source/highlight.ts` | [server] Syntax-highlights code (Shiki) at build time — no highlighter ships to the browser. |
| `source/types.ts` | The shape of a highlighted source file. |
| `theme/ThemeProvider.tsx` | [client] Holds the light/dark state and lets components toggle it. |
| `theme/theme-script.ts` | The inline script that applies the saved theme **before** first paint (no flash). |
| `query/QueryProvider.tsx` | [client] Sets up React Query (used by the analyzer's request). |
| `utils/cn.ts` | One-liner helper to merge CSS class names cleanly. |

### `src/components/shell/` & `ui/` — chrome and reusable primitives

| File | What it does |
|------|--------------|
| `shell/Header.tsx` | Top navigation bar. |
| `shell/Footer.tsx` | Footer — includes the understated "built by" developer credit with your GitHub/LinkedIn. |
| `shell/Logo.tsx` | The brand mark — the gradient tile with varied-height stat bars. |
| `shell/ThemeToggle.tsx` | The light/dark switch button. |
| `ui/Button.tsx` · `Badge.tsx` · `Card.tsx` · `Tabs.tsx` | **Dumb primitives** — small, style-only building blocks reused everywhere. No app logic — safe to read last. |

---

## If you only remember three things

1. **A lab is data, not code.** Each lab is a `LabDefinition` object; the UI is generic and
   renders any of them. That's why there are near-identical per-lab folders and zero per-lab UI code.

2. **Measuring must not cause renders.** The trickiest bug the app solves: reading the render
   counts can itself trigger renders, looping forever. The fix is the `MetricsProvider` /
   `CommitProfiler` split in `RenderTracker.tsx`. If one file rewards slow reading, it's that one.

3. **Server vs client is deliberate.** Reading source, highlighting code, and the AI call all run
   on the server / at build — the browser never sees Shiki, the filesystem, or your API key. The
   interactive labs are client components. That boundary is a feature, not an accident.

---

## A good exercise

Once you've read the 8 core files, try to explain to yourself **how you'd add a 10th lab.**
If you can say *"make a folder with an `index.ts` + two variants, add one line to `registry.ts`,
done"* — you've understood the architecture.
