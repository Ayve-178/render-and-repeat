# 07 — Lib plumbing (`src/lib/`)

Cross-cutting infrastructure: reading + highlighting source, theme, React Query setup, and a
class-merge util. Three of these are **server-only**; the rest are client or isomorphic.

```
src/lib/
├─ ai/analyzer.ts          → covered in 06-ai-analyze.md
├─ source/
│  ├─ readLabSource.ts     [server-only] read a lab's files from disk
│  ├─ highlight.ts         [server-only] Shiki highlighting
│  └─ types.ts             SourceFile shape
├─ theme/
│  ├─ ThemeProvider.tsx    [client] runtime light/dark state
│  └─ theme-script.ts      inline no-flash pre-paint script (a string)
├─ query/QueryProvider.tsx [client] React Query client
└─ utils/cn.ts             class-name merge helper
```

---

## `source/` — build-time source reading & highlighting

### `readLabSource.ts` [server-only]
`import "server-only"`; uses `node:fs/promises` (`readdir`, `readFile`) and `node:path`.

- **Export:** `getLabSource(sourceRef: string): Promise<SourceFile[]>`.
- Resolves `join(process.cwd(), sourceRef)`, lists the directory, filters to `.tsx/.ts/.jsx/.js`
  **excluding `index.ts`**, and sorts by a `PRIORITY` ranking: `Unoptimized.tsx` first, then
  `Optimized.tsx`, then the rest alphabetically (`localeCompare`). For each file: reads UTF-8,
  picks lang `"ts"` for `.ts` else `"tsx"`, and highlights via `highlight(code.trimEnd(), lang)`,
  pushing `{ name, html }`.
- **Returns `[]` on any error**, so a bad `sourceRef` never breaks the build.
- **When:** at **build time** during static generation. The highlighted HTML is baked into the page;
  no filesystem access or Shiki runs at request time in the browser.

### `highlight.ts` [server-only]
`import "server-only"`. Highlighter is **Shiki** (`getSingletonHighlighter`).

- **Export:** `highlight(code: string, lang: "tsx" | "ts"): Promise<string>`.
- Gets a singleton highlighter configured with dual themes `["github-light", "github-dark"]` and
  langs `["tsx", "ts"]`. Calls `codeToHtml` with `themes: { light: "github-light", dark:
  "github-dark" }` and `defaultColor: "light"`. Dual-theme means Shiki emits `--shiki-dark` CSS
  variables that the `.dark .shiki` rule in `globals.css` activates — so one highlight serves both
  light and dark.
- Invoked by `getLabSource` (build) and by the analyze route (server, per request) for the AI
  rewrite.

### `types.ts`
`interface SourceFile { name: string; html: string }` — a single source file pre-highlighted to
HTML at build time. Consumed by `CodeViewer` (see [04-lab-ui.md](04-lab-ui.md)).

---

## `theme/` — dark-first theming with no flash

### `theme-script.ts`
Exports `themeScript` — a **raw string** (an IIFE) injected via `dangerouslySetInnerHTML` in the
root layout's `<head>`, so it runs **synchronously before first paint** and prevents theme FOUC.

- Reads `localStorage.getItem('theme')`. **Dark is the default:** `isDark = stored ? stored ===
  'dark' : true` — it only goes light when explicitly chosen. Applies via
  `document.documentElement.classList.toggle('dark', isDark)`. On any exception it falls back to
  adding `.dark`.

### `ThemeProvider.tsx` [client]
- **Exports:** `type Theme = "light" | "dark"`, `ThemeProvider({ children })`, `useTheme()`.
- **Context value:** `{ theme: Theme; toggle: () => void; setTheme: (theme: Theme) => void }`.
- Initializes state to `"light"`, then on mount (`useEffect`) **adopts whatever the pre-paint script
  put on `<html>`** by checking `document.documentElement.classList.contains("dark")` — a one-time
  hydration sync. So the script's dark-default is what actually paints first; the provider just
  catches up.
- `setTheme` sets state, toggles the `.dark` class on `<html>`, and persists
  `localStorage.setItem("theme", next)` (try/catch). `toggle` flips based on the current DOM `.dark`
  class. `useTheme()` throws `"useTheme must be used within a ThemeProvider"` outside the provider.

---

## `query/QueryProvider.tsx` [client]

- **Export:** `QueryProvider({ children })`.
- Creates **one** TanStack `QueryClient` lazily via `useState(() => new QueryClient({...}))` (stable
  across renders) with `defaultOptions.queries = { retry: 1, refetchOnWindowFocus: false }`, and
  wraps children in `QueryClientProvider`. Mounted in the root layout; the only consumer today is
  the analyzer's `useAnalyze` mutation.

## `utils/cn.ts` [isomorphic]

- **Export:** `cn(...inputs: ClassValue[])` → `twMerge(clsx(inputs))`. `clsx` handles conditional/
  array/object class inputs; `tailwind-merge` dedupes conflicting Tailwind utilities so the last
  wins (e.g. `px-4` + `px-6` → `px-6`). Used by every UI primitive.
