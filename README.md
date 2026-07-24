# Render & Repeat

**A React performance playground.** Interactive labs that *measure* React's rendering behavior in real time — so every optimization comes with the numbers to prove it, plus a head-to-head score and an AI component analyzer.

🔗 **Live:** _Deploy to Vercel and add the URL here (see [Build & deploy](#build--deploy))._

<!-- Once deployed, capture the memo lab's versus scoreboard to docs/screenshot.png
     and uncomment: ![Render & Repeat](./docs/screenshot.png) -->

---

## Why

Ten people can build "here's how `useMemo` works." Almost nobody builds "here's `useMemo`, **and here's the live proof it cut renders by 99%.**" That proof — the instrumentation and the head-to-head score — is the whole point of this project.

Each lab isolates one performance idea, runs the naive and optimized versions **side by side**, and measures React's actual rendering via the `<Profiler>` API.

## Features

- **Performance labs** — `React.memo`, `useMemo`, `useCallback`, list virtualization, context splitting, the **React Compiler**, `useDeferredValue`, list keys, and debouncing. Each is a self-contained before/after.
- **Live instrumentation** — per-component render counts (StrictMode-accurate, straight from `<Profiler>`), commit timings, a sparkline, and a render-flash overlay.
- **Versus scoreboard** — unoptimized vs optimized scored live, with an animated "X% fewer renders / less time" callout.
- **Source viewer** — each lab's real source, syntax-highlighted at build time with Shiki, theme-aware.
- **AI analyzer** — paste any component and get performance findings **plus an optimized rewrite** (Groq / Llama, free tier). Responses are schema-validated and the endpoint is rate-limited.
- **Cockpit UI** — dark-first design with a neon HUD, animated metrics, light/dark toggle, and a favicon. Motion honors `prefers-reduced-motion`.

## Architecture highlights

| Decision | Why it matters |
|---|---|
| **Lab registry** — every lab satisfies one `LabDefinition` contract and registers in a single array | Routing, the landing grid, and `generateStaticParams` all read from it. Adding a lab is one folder + one line — Open/Closed in practice. |
| **Profiler-based counting** — render counts come from `<Profiler>`'s commit callback, not render-phase counters | Accurate under StrictMode's double-invoke; a memoized component simply stops committing, and that freeze *is* the proof. |
| **Provider / profiler split** — the metrics reader lives under the store's context but outside the measured `Profiler` | Prevents an infinite measure→render→measure loop. |
| **Build-time code viewing** — lab source is read from disk and highlighted with Shiki during SSG | Zero highlighter on the client; the code shown can never drift from the code that runs. |
| **React Compiler in annotation mode** | The compiler lab shows the compiler optimizing naive code, while every other lab stays deliberately unoptimized. |
| **Provider-swappable AI** — the LLM call is isolated in one server-only module behind a stable interface | The provider was swapped (Anthropic → Gemini → Groq) without touching the route, the UI, or the findings shape. |

## Tech stack

Next.js (App Router) · React 19 + React Compiler · TypeScript · Tailwind v4 · React Query · Shiki · Groq (Llama)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Enabling the AI analyzer (optional, free)

1. Get a free key at **[console.groq.com/keys](https://console.groq.com/keys)** (no credit card).
2. Add it to `.env.local`:
   ```
   GROQ_API_KEY=gsk_your_key_here
   ```
3. Restart the dev server. Without a key, the analyzer shows a "not configured" message and the rest of the app works normally.

> The analyzer endpoint validates the model's JSON with Zod and is rate-limited per IP (10 requests/minute) so a public deploy can't burn the free quota.

## Testing

```bash
npm test          # Vitest unit + contract tests (metrics store, diff, lab registry, analyzer schema, rate limiter)
npm run test:e2e  # Playwright: proves the memo lab's optimized render count freezes
```

The e2e suite runs against a dev server (React's `<Profiler>` is active in development). It starts one automatically; if a dev server is already running on another port, point Playwright at it with `PW_PORT=<port> npm run test:e2e`.

## Build & deploy

```bash
npm run build   # runs `next build --profile` so React's profiling build ships (metrics need it)
npm run start
```

**Deploy to Vercel:**
1. Push to GitHub and import the repo at [vercel.com/new](https://vercel.com/new).
2. Add environment variables under **Project → Settings → Environment Variables**:
   - `GROQ_API_KEY` — enables the AI analyzer (never commit it — `.env.local` is gitignored).
   - `NEXT_PUBLIC_SITE_URL` — your deployed origin (e.g. `https://your-app.vercel.app`), used for absolute URLs in `sitemap.xml` / `robots.txt`.
3. Deploy. Page analytics are collected via [Vercel Analytics](https://vercel.com/analytics) (cookieless) — enable it for the project.

> **Note:** the build uses `next build --profile` on purpose — React's `<Profiler>` `onRender` is a no-op in a standard production build, and the render metrics are this app's core feature.

## License

MIT
