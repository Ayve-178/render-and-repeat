# 08 — App routes (`app/`, Next.js App Router)

Every user-facing route lives here. All routes are **Server Components except `error.tsx`** (which
must be a client component). The root layout wires in the theme, React Query, and chrome.

```
app/
├─ layout.tsx              root shell (fonts, theme script, providers, header/footer)
├─ page.tsx                /            home / landing
├─ labs/
│  ├─ page.tsx             /labs        the index grid
│  └─ [slug]/
│     ├─ page.tsx          /labs/:slug  one lab page (SSG, one per slug)
│     └─ loading.tsx       skeleton while the lab page loads
├─ analyze/page.tsx        /analyze     the AI analyzer page
├─ about/page.tsx          /about       project + stack
├─ error.tsx               [client] error boundary
├─ not-found.tsx           404
├─ icon.tsx                generated favicon (next/og)
├─ opengraph-image.tsx     generated social card (next/og)
└─ globals.css             design tokens (see 09-config-and-build.md)
```

---

## `layout.tsx` — root shell [server]

- Exports `metadata`: title default `"Render & Repeat — A React Performance Playground"`, template
  `"%s · Render & Repeat"`, plus a description.
- Loads Geist / Geist_Mono (`next/font/google`) into CSS vars `--font-geist-sans` /
  `--font-geist-mono`.
- `<html lang="en" suppressHydrationWarning>`; injects `themeScript` via `dangerouslySetInnerHTML`
  in `<head>` to apply the saved theme **before first paint** (no flash — see
  [07-lib-plumbing.md](07-lib-plumbing.md)).
- Provider nesting: `ThemeProvider` → `QueryProvider` → `Header` / `<main id="main-content">` /
  `Footer`. Includes a "Skip to content" a11y link. Body is `flex min-h-dvh flex-col`.

## `page.tsx` — home `/` [server]

Calls `getAllLabs()`. Renders the hero ("See the re-render. / Prove the fix."), a three-step "How it
works" section (local `Step` helper), and a grid of `LabCard`. CTAs link to `/labs` and `/analyze`.

## `labs/page.tsx` — labs index `/labs` [server]

Exports `metadata` (title `"Labs"`). Calls `getAllLabs()`, renders a grid of `LabCard`, with an
empty-state fallback ("No labs yet — the first one lands in Phase 2.").

## `labs/[slug]/page.tsx` — lab detail `/labs/:slug` [server, async] ⭐

The bridge from data to page. Next.js specifics:

- **`export const dynamicParams = false`** — a non-registered slug returns a real 404 instead of
  attempting a dynamic render.
- **`generateStaticParams()`** returns `{ slug }` for every registered lab → **SSG, one static page
  per lab**.
- **`generateMetadata({ params })`** — async, awaits `params`, returns the lab's `title` + `tagline`
  (or `{}` if not found).
- Body: `params` is typed `Promise<{ slug: string }>` (awaited). Looks up the lab via
  `getLabBySlug`; `notFound()` if missing. Reads highlighted source via `getLabSource(lab.sourceRef)`
  and renders `<LabLayout lab={lab} source={…} />` (see [04-lab-ui.md](04-lab-ui.md)).

## `labs/[slug]/loading.tsx` [server]

Skeleton placeholders (`animate-pulse` / `bg-surface-muted`) shown while the lab page loads.

## `analyze/page.tsx` — `/analyze` [server]

Exports `metadata` (title `"Analyze"`). Renders a header + the client `AnalyzePanel` (see
[06-ai-analyze.md](06-ai-analyze.md)).

## `about/page.tsx` — `/about` [server]

Exports `metadata` (title `"About"`). Static content from local arrays: `DECISIONS` (engineering
decisions, rendered as cards) and `STACK` (`"Next.js (App Router)"`, `"React 19 + React Compiler"`,
`"TypeScript"`, `"Tailwind v4"`, `"React Query"`, `"Shiki"`, `"Groq (Llama)"`, rendered as `Badge`s).

## `error.tsx` — error boundary [client] (`"use client"`)

`Error({ error, reset })` — renders "Something went wrong" with a `Button onClick={reset}` ("Try
again"). Error type `Error & { digest?: string }`. **This is the only route that is a client
component** (Next.js requires error boundaries to be client components).

## `not-found.tsx` — 404 [server]

Big "404", a message, and a `Button asChild` wrapping `<Link href="/">Back home</Link>`.

## `icon.tsx` — generated favicon [server, `next/og`]

`import { ImageResponse } from "next/og"`. Exports `size = { width: 32, height: 32 }`,
`contentType = "image/png"`. Renders a gradient tile (`linear-gradient(135deg, #a78bfa, #22d3ee)`)
with rising white bars — matching the `Logo`.

## `opengraph-image.tsx` — social card [server, `next/og`]

Exports `size = { width: 1200, height: 630 }`, `contentType = "image/png"`, `alt = "Render & Repeat
— A React Performance Playground"`. Renders the branded card ("See the re-render. / Prove the fix.")
on `#07080c`.
