# 06 — The AI analyzer

A self-contained feature: paste a React component, get performance findings **plus a complete
optimized rewrite**. It spans a client panel, a React Query mutation, a server route, and a
server-only LLM module.

```
AnalyzePanel [client]  →  useAnalyze (React Query mutation)  →  POST /api/analyze [server]
   →  analyzeComponent [server-only]  →  Groq / Llama  →  AnalysisResult
   →  route Shiki-highlights optimizedCode  →  { result, optimizedCodeHtml }  →  panel renders
```

**Provider reality check:** the LLM is **Groq (Llama)** via the `groq-sdk` package. Despite the
app's history (the README notes the provider was swapped Anthropic → Gemini → Groq) there is **no
Anthropic SDK** in the dependencies today. Model: **`llama-3.3-70b-versatile`**. Env var:
**`GROQ_API_KEY`**.

---

## `src/features/analyze/types.ts` — the shapes (pure types)

```ts
type Severity = "high" | "medium" | "low";

interface Finding {
  title: string;
  severity: Severity;
  category: string;      // short kebab-ish label, e.g. "unnecessary-rerender"
  explanation: string;
  suggestion: string;
}

interface AnalysisResult {
  summary: string;        // one-line assessment
  findings: Finding[];
  optimizedCode: string;  // full rewritten component
}

interface AnalyzeResponse {
  result: AnalysisResult;
  optimizedCodeHtml: string;  // Shiki-highlighted HTML of result.optimizedCode
}
```

## `src/features/analyze/AnalyzePanel.tsx` [client]

- **Exports:** `AnalyzePanel()`. File-local `CopyButton({ text })` (not exported).
- Controlled `<textarea>` in `code` state, pre-seeded with a hardcoded `SAMPLE` `ProductList`
  component that deliberately contains anti-patterns (array-index `key={i}`, inline `onSelect`/
  `style` props).
- Clicking calls `analyze.mutate(code)`; button disabled while `analyze.isPending` or code empty;
  label toggles `"Analyzing…"` / `"Analyze component"`. Static caption: **"Powered by Llama on Groq"**.
- On error → `analyze.error.message`. On success → a Summary panel (`data.result.summary`), then
  either "No performance issues found." or a findings list. Each finding shows a severity `Badge`,
  `category`, `title`, `explanation`, and a "Fix:" `suggestion`.
- `severityVariant` maps `high → "slow"`, `medium → "accent"`, `low → "default"` (Badge variants).
- When `data.optimizedCodeHtml` is present, an "Optimized rewrite" section renders it via
  `dangerouslySetInnerHTML` (server pre-highlighted), with a `CopyButton` copying the raw
  `data.result.optimizedCode` to the clipboard (`navigator.clipboard.writeText`, "Copied ✓" for
  1500ms).

## `src/features/analyze/useAnalyze.ts` [client]

- **Exports:** `useAnalyze()` → a TanStack `useMutation<AnalyzeResponse, Error, string>` (data =
  `AnalyzeResponse`, error = `Error`, variable = the `code` string).
- `mutationFn` POSTs `{ code }` as JSON to `/api/analyze`. Parses the response as
  `Partial<AnalyzeResponse> & { error?: string }`. If `!res.ok` or `data.result` is missing, throws
  `new Error(data.error ?? "Analysis failed.")`. Otherwise returns
  `{ result: data.result, optimizedCodeHtml: data.optimizedCodeHtml ?? "" }`.
- (React Query itself is configured in [`QueryProvider`](../src/lib/query/QueryProvider.tsx):
  `retry: 1`, `refetchOnWindowFocus: false` — see [07-lib-plumbing.md](07-lib-plumbing.md).)

## `app/api/analyze/route.ts` [server route handler]

Exports `POST(request: Request)`. Constant `MAX_CODE_LENGTH = 20000`. Guard ladder:

| Condition | Response |
|---|---|
| `process.env.GROQ_API_KEY` unset | `503` — "The analyzer isn't configured. Add a GROQ_API_KEY to enable it." |
| Malformed JSON body | `400` — "Invalid JSON body." |
| `body.code` not a non-empty string | `400` — "Paste a component in the `code` field." |
| `code.length > 20000` | `413` — "Component is too large (max 20000 characters)." |
| success | calls `analyzeComponent(code)`; if `result.optimizedCode`, runs `highlight(result.optimizedCode, "tsx")` → `optimizedCodeHtml`; returns `Response.json({ result, optimizedCodeHtml })`. |
| thrown error | logs `[analyze] failed:` and returns `502` — "The analysis failed. Please try again in a moment." |

Highlighting the rewrite happens **on the server here**, not in the browser.

## `src/lib/ai/analyzer.ts` [server-only]

`import "server-only"` on line 1. Exports `analyzeComponent(code: string): Promise<AnalysisResult>`
(`dedent` is a file-local helper).

- **SDK / provider / model:** `new Groq({ apiKey: process.env.GROQ_API_KEY })`, model
  **`llama-3.3-70b-versatile`**.
- **Params:** `temperature: 0.2`, `max_tokens: 8000`, **`response_format: { type: "json_object" }`**
  — this is how JSON output is forced.
- **Prompt:** a large `SYSTEM_PROMPT` instructs the model to act as a React performance expert
  reviewing one component; enumerates target anti-patterns (unnecessary re-renders, missing
  `React.memo`/`useMemo`/`useCallback`, unstable props, expensive render work, array-index keys,
  unvirtualized long lists, context over-rendering, derived state in `useState`, render-causing
  effects); sets rules (only real issues, code-specific, 1–3 sentence explanations, severity
  ranking, empty findings if none / non-React); requires a **complete** optimized TSX rewrite; and
  specifies the exact JSON output shape. The user message wraps the submitted code in a fenced
  ```` ```tsx ```` block.
- **Response handling:** reads `completion.choices[0]?.message?.content`; throws `"The model
  returned no analysis."` if empty; `JSON.parse`s it as `AnalysisResult`; runs `optimizedCode`
  through `dedent` (strips leading blank lines, trailing whitespace, and common minimum indentation
  so the rewrite pastes cleanly).

## Why this design is clean

The whole LLM dependency is isolated behind one server-only function returning a stable
`AnalysisResult` shape. Swapping providers (as the project already did) touches only
`analyzer.ts` — never the route, the mutation, the panel, or the findings UI.
