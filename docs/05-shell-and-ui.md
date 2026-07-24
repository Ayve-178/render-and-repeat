# 05 — Shell & UI primitives

Two folders: `src/components/shell/` (the app chrome) and `src/components/ui/` (dumb, style-only
building blocks reused everywhere). The UI primitives carry no app logic — safe to read last.

---

## `src/components/shell/` — the chrome

### `Header.tsx` [server]
Sticky, blurred top bar. Local `navLinks`: `/labs` "Labs", `/analyze` "Analyze", `/about` "About".
Renders the `Logo` + wordmark linking to `/`, and the `ThemeToggle`. No props.

### `Footer.tsx` [server]
Contains a placeholder `DEVELOPER` constant (`name: "Your Name"`, `github`/`linkedin` placeholder
URLs — **marked "⬇️ EDIT ME"**, so this is the spot to put real credit before shipping). Shows a
stack line "Next.js · React 19 · Tailwind · Shiki" plus GitHub/LinkedIn links. No props.

### `Logo.tsx` [server]
- **Props:** `{ className?: string }`. Pure inline SVG (`viewBox 0 0 32 32`): a gradient tile
  (`--accent-strong` → `--cyan`) with four varied-height white bars — a bar-chart mark. `role="img"`,
  `aria-label="Render and Repeat"`. The same mark is reused for the favicon and OG image (see
  [08-app-routes.md](08-app-routes.md)).

### `ThemeToggle.tsx` [client]
Uses `useTheme()` from [`@/lib/theme/ThemeProvider`](../src/lib/theme/ThemeProvider.tsx). Renders a
`Button variant="ghost" size="icon"` that toggles the theme, showing an inline `SunIcon`/`MoonIcon`
with an `aria-label`/`title` reflecting the current theme. No props.

---

## `src/components/ui/` — the dumb primitives

All are thin styled wrappers composed with the `cn()` class-merge helper (see
[07-lib-plumbing.md](07-lib-plumbing.md)). They map `variant`/`size` props to the design tokens
defined in `globals.css` (see [09-config-and-build.md](09-config-and-build.md)).

### `Button.tsx` [server-compatible]
- **Props** (`extends ButtonHTMLAttributes`): `variant?: "primary" | "secondary" | "outline" |
  "ghost"` (default `primary`), `size?: "sm" | "md" | "lg" | "icon"` (default `md`), `type` (default
  `"button"`), `asChild?: boolean` (default `false`), plus native props/children.
- **`asChild`:** when true and the child is a valid element, it `cloneElement`s the button classes
  onto that child — this is how a `<Link>` gets styled as a button (used by `not-found.tsx`,
  `LabCard`, CTAs).

### `Badge.tsx` [server-compatible]
- **Props** (`extends HTMLAttributes<HTMLSpanElement>`): `variant?: "default" | "accent" | "fast" |
  "slow" | "outline"` (default `default`). Renders a rounded-full, mono, uppercase pill; variants
  map to token colors (`accent`/`fast`/`slow` rings). Used for categories, difficulties, severities,
  and the about-page stack.

### `Card.tsx` [server-compatible]
Exports `Card`, `CardHeader`, `CardTitle` (`<h3>`), `CardDescription` (`<p>`), `CardContent` — each
a thin styled wrapper over the native element. `Card` = rounded border on `bg-surface`.

### `Tabs.tsx` [client]
Context-based (`TabsContext` + an internal `useTabs` hook that throws if used outside `<Tabs>`).
- `Tabs` — props `value?` (controlled), `defaultValue?` (`""`), `onValueChange?`, `className?`,
  `children`. Supports controlled *and* uncontrolled use.
- `TabsList` — `role="tablist"` container.
- `TabsTrigger` — props `value: string`; `role="tab"`, `aria-selected`, accent-token active styling.
- `TabsContent` — props `value: string`; renders `role="tabpanel"` only when active, else `null`.

Used by `VariantToggle` (the view switch) and `CodeViewer` (the source tabs) in the lab UI, and by
`AnalyzePanel` indirectly nowhere — it's a general primitive.
