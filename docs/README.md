# Render & Repeat — Knowledge Base

A folder-by-folder, file-by-file reference for this codebase. Every page below is grounded in
the actual source (exports, props, and real identifiers), not a summary of a summary.

> **What the app is:** a React performance playground. Interactive labs each show a slow
> and a fast version of one optimization *side by side* and **measure React's real rendering**
> via the `<Profiler>` API — so every fix comes with the numbers proving it. Plus an AI analyzer
> that critiques a pasted component. Stack: **Next.js 16 · React 19 + React Compiler · Tailwind v4
> · TypeScript · React Query · Shiki · Groq (Llama)**.

## How to read this KB

If you read the files in order, each one builds on the last. If you only have ten minutes, read
`00-overview.md` and `01-labs-core.md` — everything else is detail you can look up.

| # | Page | What it covers |
|---|------|----------------|
| — | [00-overview.md](00-overview.md) | The mental model, the architecture seam, and the end-to-end data flow. **Start here.** |
| 1 | [01-labs-core.md](01-labs-core.md) | `src/labs/types.ts` (the `LabDefinition` contract) + `registry.ts`. The single source of truth. |
| 2 | [02-labs-catalog.md](02-labs-catalog.md) | Every lab — slug, knobs, and the exact before/after technique of each. |
| 3 | [03-instrumentation.md](03-instrumentation.md) | `src/instrumentation/` — the render-measurement engine and why it can't loop. |
| 4 | [04-lab-ui.md](04-lab-ui.md) | `src/components/lab/` — the generic renderer that draws any lab. |
| 5 | [05-shell-and-ui.md](05-shell-and-ui.md) | `src/components/shell/` + `ui/` — chrome and dumb primitives. |
| 6 | [06-ai-analyze.md](06-ai-analyze.md) | The AI analyzer, end to end: panel → mutation → route → Groq. |
| 7 | [07-lib-plumbing.md](07-lib-plumbing.md) | `src/lib/` — source reading, syntax highlighting, theme, React Query, utils. |
| 8 | [08-app-routes.md](08-app-routes.md) | Every route in `app/` (App Router) and how a lab becomes a page. |
| 9 | [09-config-and-build.md](09-config-and-build.md) | `package.json`, Next/TS/ESLint config, the design tokens, and the `--profile` build. |

## The three things to remember

1. **A lab is data, not code.** Each lab is a `LabDefinition` object; one generic UI renders any
   of them. That's why there are near-identical per-lab folders and *zero* per-lab UI code.
2. **Measuring must not cause renders.** The metrics *reader* lives under the store provider but
   *outside* the `<Profiler>`, or reading a number would trigger the render that re-measures it —
   an infinite loop. See [03-instrumentation.md](03-instrumentation.md).
3. **Server vs client is deliberate.** Reading source, Shiki highlighting, and the LLM call run on
   the server / at build time. The browser never ships the highlighter, the filesystem, or the key.

## Conventions used in this KB

- File links are relative to the repo root (e.g. [`src/labs/types.ts`](../src/labs/types.ts)).
- `[server]` / `[client]` marks each React component's environment (`"use client"` = client).
- "Ground truth as of" the working tree on branch `master`; all content was read from source,
  not inferred. If code changes, update the matching KB page.
