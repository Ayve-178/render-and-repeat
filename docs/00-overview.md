# 00 — Overview: architecture & data flow

## The 30-second mental model

You don't have ~85 unrelated files. You have **one pattern repeated across the labs**,
wrapped in **one generic UI** that renders any lab, fed by **one measurement engine**, with **one
self-contained AI feature** bolted on the side.

Every lab is just a `LabDefinition` object — a slow variant, a fast variant, some explainer text,
and optional control knobs. You drop it into [`src/labs/registry.ts`](../src/labs/registry.ts).
From there the routing, the landing grid, the code viewer, and the render-metrics all read from
that one object automatically. **Adding a lab never means touching the UI.** That is the SOLID
"open for extension, closed for modification" seam the whole app is built on.

## The two roots

```
app/    # Next.js App Router — routes, pages, metadata, error/404, generated favicon + OG image
src/    # everything else, split by responsibility (path alias @/* → src/*)
```

```
src/
├─ labs/                    ★ THE CONTENT — the contract + the labs
│  ├─ types.ts              the LabDefinition contract  → 01-labs-core.md
│  ├─ registry.ts           the one list of all labs    → 01-labs-core.md
│  └─ react/<lab>/          one folder per lab           → 02-labs-catalog.md
├─ instrumentation/         ★ the render-measurement engine → 03-instrumentation.md
├─ components/
│  ├─ lab/                  generic UI that renders ANY lab → 04-lab-ui.md
│  ├─ shell/                header, footer, logo, theme toggle → 05-shell-and-ui.md
│  └─ ui/                   dumb primitives: Button/Badge/Card/Tabs → 05-shell-and-ui.md
├─ features/analyze/        the AI "analyze my component" UI → 06-ai-analyze.md
└─ lib/                     plumbing: source, highlight, theme, query, utils → 07-lib-plumbing.md
```

## The four subsystems

| Subsystem | Where | Job |
|---|---|---|
| **The contract + registry** | `src/labs/types.ts`, `registry.ts` | Define the shape of a lab and hold the one list of them. |
| **The content** | `src/labs/react/<lab>/` | Each lab is an `index.ts` definition + `Unoptimized.tsx` + `Optimized.tsx` + helpers. |
| **The generic renderer** | `src/components/lab/` | Reads a `LabDefinition` and draws the whole page — knows nothing about any specific lab. |
| **The measurement engine** | `src/instrumentation/` | A `<Profiler>` records every commit into a subscribable store; hooks/panels read it out. |
| **The AI feature** | `src/features/analyze/` + `app/api/analyze/route.ts` + `src/lib/ai/analyzer.ts` | Paste a component → Groq/Llama returns findings + an optimized rewrite. |

## End-to-end flow #1 — how a lab becomes a measured page

```
Browser hits /labs/memo
   │
   ▼
app/labs/[slug]/page.tsx  [server]           ← generateStaticParams pre-builds one page per slug
   │  getLabBySlug("memo")  → LabDefinition
   │  getLabSource(lab.sourceRef) → SourceFile[]   (read from disk + Shiki-highlighted at build)
   ▼
src/components/lab/LabLayout.tsx  [client]   ← generic; reads the LabDefinition
   │  view = "compare" (default)
   ▼
ComparisonView                                ← owns TWO metrics stores (un / op)
   ├─ VersusScoreboard  (reads both stores, declares a winner)
   ├─ VariantStage[unoptimized]  ─┐
   └─ VariantStage[optimized]    ─┤ each: MetricsProvider → CommitProfiler → <Variant/>
                                   │                       → MetricsPanel (OUTSIDE the profiler)
                                   ▼
        Variant renders; inside it <Tracked> wraps the counted component
                                   ▼
        React commits → <Profiler> onRender fires → store.recordCommit / recordRender
                                   ▼
        store publishes a new MetricsSnapshot → MetricsPanel & VersusScoreboard re-read via
        useSyncExternalStore → render counts, sparkline, and the versus score update live
```

The crucial subtlety is in that last box: the panel that *reads* the numbers sits **under the
store provider but outside the `<Profiler>`**, so re-rendering the panel does not itself get
measured. Get that wrong and you have an infinite measure→render→measure loop. Full detail in
[03-instrumentation.md](03-instrumentation.md).

## End-to-end flow #2 — the AI analyzer

```
app/analyze/page.tsx  [server]  →  AnalyzePanel  [client]
   │  user pastes a component, clicks Analyze
   ▼
useAnalyze() — a React Query useMutation
   │  POST /api/analyze { code }
   ▼
app/api/analyze/route.ts  [server]           ← validates: key present? JSON ok? length ≤ 20000?
   │  analyzeComponent(code)
   ▼
src/lib/ai/analyzer.ts  [server-only]        ← groq-sdk, model "llama-3.3-70b-versatile",
   │  response_format json_object (forced JSON)   temperature 0.2, max_tokens 8000
   ▼
returns AnalysisResult { summary, findings[], optimizedCode }
   │  route Shiki-highlights optimizedCode → optimizedCodeHtml
   ▼
AnalyzePanel renders findings (severity badges) + the highlighted rewrite (with a copy button)
```

Full detail in [06-ai-analyze.md](06-ai-analyze.md).

## The server/client boundary (a feature, not an accident)

- **Server / build-time only:** reading lab source from disk (`readLabSource.ts`), Shiki
  highlighting (`highlight.ts`), and the LLM call (`analyzer.ts`, all `import "server-only"`). The
  browser never receives Shiki, filesystem access, or the `GROQ_API_KEY`.
- **Client:** every interactive lab, the instrumentation (`"use client"`), the metrics panels,
  the theme toggle, the tabs, and the analyzer panel.
- **Dark-first, no flash:** an inline `themeScript` in `<head>` sets the `.dark` class before first
  paint; `ThemeProvider` then adopts it on mount. See [07-lib-plumbing.md](07-lib-plumbing.md).

## If you want to add a 10th lab

1. Make `src/labs/react/<your-lab>/` with `index.ts` (a `LabDefinition`), `Unoptimized.tsx`,
   `Optimized.tsx`, and any helpers.
2. Add one import + one array entry in [`src/labs/registry.ts`](../src/labs/registry.ts).
3. Done. Routing (`generateStaticParams`), the landing grid, the code viewer, and the metrics all
   pick it up automatically. You wrote zero UI.
