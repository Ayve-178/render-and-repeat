# 09 — Config, build & design system

The root-level config that ties the app together — and the one non-obvious build detail that the
whole metrics feature depends on.

---

## `package.json`

- **name** `render-and-repeat`, **version** `0.1.0`, `private: true`.
- **Scripts:**

  | Script | Command | Note |
  |---|---|---|
  | `dev` | `next dev` | |
  | `build` | **`next build --profile`** | ⚠️ see below — this is deliberate. |
  | `start` | `next start` | |
  | `lint` | `eslint` | |

- **Key dependencies:**

  | Package | Version | Role |
  |---|---|---|
  | `next` | `16.2.10` | App Router framework. |
  | `react` / `react-dom` | `19.2.4` | React 19. |
  | `@tanstack/react-query` | `^5.101.2` | The analyzer mutation. |
  | `react-window` | `^2.2.7` | The virtualization lab (v2 `List` API). |
  | `shiki` | `^4.3.1` | Build-time syntax highlighting. |
  | `groq-sdk` | `^1.3.0` | The LLM provider (**no Anthropic SDK present**). |
  | `clsx` / `tailwind-merge` | `^2.1.1` / `^3.6.0` | The `cn()` helper. |

- **devDependencies:** `tailwindcss` `^4` + `@tailwindcss/postcss` `^4`, **`babel-plugin-react-compiler`
  `^1.0.0`**, `eslint` `^9` + `eslint-config-next` `16.2.10`, `typescript` `^5`, `@types/node`
  `^20`, `@types/react` / `@types/react-dom` `^19`.

## ⚠️ Why `build` uses `--profile`

React's `<Profiler>` `onRender` callback is a **no-op in a standard production build**. The render
metrics are this app's entire point, so the build ships React's **profiling build** via
`next build --profile`. Without it, a deployed site would show zeros. (Also noted in the README.)

## `next.config.ts`

Typed `NextConfig`. Enables the **React Compiler in annotation mode**:

```ts
reactCompiler: { compilationMode: "annotation" }
```

Only components/hooks marked with the `"use memo"` directive get compiled. This is what lets the
**react-compiler lab** show the compiler optimizing naive code (its Optimized variant is marked
`"use memo"`) while every *other* lab stays deliberately unoptimized. See
[02-labs-catalog.md](02-labs-catalog.md#6-react-compiler).

## `tsconfig.json`

- **Path alias:** `"@/*"` → `"./src/*"` (the single alias used everywhere in this KB).
- `target: ES2017`, `module: esnext`, `moduleResolution: bundler`, `strict: true`, `noEmit: true`,
  `jsx: react-jsx`, `incremental: true`, Next.js TS plugin enabled. `include` covers `.next/types`
  and `.next/dev/types`; excludes `node_modules`.

## `eslint.config.mjs`

Flat config via `defineConfig`, composing `eslint-config-next/core-web-vitals` and
`eslint-config-next/typescript`. `globalIgnores` for `.next/**`, `out/**`, `build/**`,
`next-env.d.ts`. Custom rules:

- `@typescript-eslint/no-unused-vars` → `warn` with `argsIgnorePattern`/`varsIgnorePattern` `"^_"`
  (so the ignored Profiler args `_id`/`_startTime` don't warn).
- Override for `src/labs/**`: `react-hooks/refs` **and** `react-hooks/set-state-in-effect` turned
  **off** — labs deliberately demonstrate non-idiomatic patterns: mutating refs during render to
  visualize render counts (e.g. `computeCount.current += 1`), and the `derived-state` lab syncs
  derived data in a `useEffect` to show *why you shouldn't*.

## `app/globals.css` — the design system

- `@import "tailwindcss"` (Tailwind v4, no config file — theme lives in CSS).
- **Class-based dark mode:** `@custom-variant dark (&:where(.dark, .dark *))`. Dark is the default
  "cockpit" experience (applied pre-paint by `themeScript`); light is the fallback.
- **Tokens as CSS variables** on `:root` (light), overridden under `.dark`: `--background`,
  `--surface`, `--surface-muted`, `--foreground`, `--muted`, `--border`, `--accent`,
  `--accent-strong`, `--accent-foreground`, `--cyan`, `--fast`, `--slow`, `--grid-line`,
  `--hud-glow`. Example: `--accent` is `#7c5cff` (light) / `#8b5cf6` (dark). The `--fast` / `--slow`
  tokens color the optimized/unoptimized sides throughout the lab UI.
- **`@theme inline`** maps tokens to Tailwind color utilities (`--color-accent: var(--accent)`, so
  `text-accent`/`bg-fast`/etc. work) and wires fonts (`--font-sans: var(--font-geist-sans)`,
  `--font-mono: var(--font-geist-mono)`).
- **Utility classes / animations:** `.cockpit-grid` (blueprint grid), `.glow-accent`, `.text-glow`,
  `.hud-panel`; keyframes `rise` / `pulse-soft` / `sweep` (`.animate-rise`, `.animate-pulse-soft`);
  Shiki styling `.shiki` with `.dark` `--shiki-dark` overrides (the dual-theme hook from
  [07-lib-plumbing.md](07-lib-plumbing.md)); and a `prefers-reduced-motion` block that nearly-zeroes
  animation/transition durations.

## Environment variables

| Var | Where used | Effect if missing |
|---|---|---|
| `GROQ_API_KEY` | `app/api/analyze/route.ts` (checked), `src/lib/ai/analyzer.ts` (consumed) | Analyzer returns `503` "not configured"; the rest of the app works normally. |

Set it in `.env.local` for dev (gitignored) and in the Vercel dashboard for production. Per
[../TODO.md](../TODO.md), deploying to Vercel + setting this var is the one remaining unchecked task.
