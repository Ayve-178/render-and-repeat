"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAnalyze } from "./useAnalyze";
import type { AnalysisResult, Finding, Severity } from "./types";

const MAX_LENGTH = 20000;

const SAMPLE = `function ProductList({ products }) {
  const [query, setQuery] = useState("");

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      {filtered.map((p, i) => (
        <ProductCard
          key={i}
          product={p}
          onSelect={() => console.log(p.id)}
          style={{ padding: 8 }}
        />
      ))}
    </div>
  );
}`;

const CHECKS = [
  "Unnecessary re-renders",
  "Missing React.memo / useMemo / useCallback",
  "Unstable props — inline objects, arrays, functions",
  "Expensive work during render",
  "Array-index keys on dynamic lists",
  "Long lists rendered without virtualization",
  "Context values that over-render consumers",
  "Derived state stored in useState",
];

type SeverityStyle = {
  label: string;
  dot: string;
  chip: string;
  bar: string;
};

const SEVERITY: Record<Severity, SeverityStyle> = {
  high: {
    label: "High",
    dot: "bg-slow",
    chip: "border-slow/30 bg-slow/10 text-slow",
    bar: "border-l-slow",
  },
  medium: {
    label: "Medium",
    dot: "bg-amber-500",
    chip: "border-amber-500/30 bg-amber-500/10 text-amber-500",
    bar: "border-l-amber-500",
  },
  low: {
    label: "Low",
    dot: "bg-muted",
    chip: "border-border bg-surface-muted text-muted",
    bar: "border-l-border",
  },
};

export function AnalyzePanel() {
  const [code, setCode] = useState(SAMPLE);
  const analyze = useAnalyze();
  const data = analyze.data;

  const overLimit = code.length > MAX_LENGTH;
  const canAnalyze =
    !analyze.isPending && code.trim().length > 0 && !overLimit;

  return (
    <div className="flex flex-col gap-6">
      {/* Editor */}
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-muted px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted">component.tsx</span>
            <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted">
              TSX
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => setCode(SAMPLE)}
              className="font-medium text-muted transition-colors hover:text-foreground"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setCode("")}
              className="font-medium text-muted transition-colors hover:text-foreground"
            >
              Clear
            </button>
            <span
              className={`font-mono ${overLimit ? "text-slow" : "text-muted"}`}
            >
              {code.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}
            </span>
          </div>
        </div>
        <textarea
          id="component-code"
          aria-label="Component source"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          rows={18}
          placeholder="Paste a React component here…"
          className="block w-full resize-y bg-transparent p-4 font-mono text-sm leading-relaxed text-foreground placeholder:text-muted/60 focus:outline-none"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button onClick={() => analyze.mutate(code)} disabled={!canAnalyze}>
          {analyze.isPending ? (
            <>
              <Spinner />
              Analyzing…
            </>
          ) : (
            <>
              <SparkleIcon className="h-4 w-4" />
              Analyze component
            </>
          )}
        </Button>
        <span className="text-sm text-muted">
          {overLimit
            ? "Component is too large — trim it under the limit."
            : "Findings plus an optimized rewrite, in a few seconds."}
        </span>
      </div>

      {/* Results */}
      {analyze.isError ? (
        <ErrorState message={analyze.error.message} />
      ) : analyze.isPending ? (
        <LoadingState />
      ) : data ? (
        <Results result={data.result} optimizedCodeHtml={data.optimizedCodeHtml} />
      ) : (
        <EmptyState />
      )}
    </div>
  );
}

function Results({
  result,
  optimizedCodeHtml,
}: {
  result: AnalysisResult;
  optimizedCodeHtml: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <SummaryBar result={result} />

      {result.findings.length > 0 && (
        <ul className="flex flex-col gap-3">
          {result.findings.map((finding, i) => (
            <FindingCard key={i} finding={finding} />
          ))}
        </ul>
      )}

      {optimizedCodeHtml && (
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="flex items-center justify-between border-b border-border bg-surface-muted px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-muted">Optimized.tsx</span>
              <span className="rounded border border-accent/30 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                Rewrite
              </span>
            </div>
            <CopyButton text={result.optimizedCode} />
          </div>
          <div dangerouslySetInnerHTML={{ __html: optimizedCodeHtml }} />
        </div>
      )}
    </div>
  );
}

function SummaryBar({ result }: { result: AnalysisResult }) {
  const total = result.findings.length;
  const counts: Record<Severity, number> = { high: 0, medium: 0, low: 0 };
  for (const f of result.findings) counts[f.severity] += 1;

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-foreground">
          {total === 0
            ? "No performance issues found"
            : `${total} finding${total === 1 ? "" : "s"}`}
        </p>
        {total > 0 && (
          <div className="flex items-center gap-3 text-xs">
            {(["high", "medium", "low"] as const)
              .filter((s) => counts[s] > 0)
              .map((s) => (
                <span key={s} className="flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${SEVERITY[s].dot}`}
                  />
                  <span className="text-muted">
                    {counts[s]} {SEVERITY[s].label.toLowerCase()}
                  </span>
                </span>
              ))}
          </div>
        )}
      </div>
      {result.summary && (
        <p className="mt-2 text-sm text-muted">{result.summary}</p>
      )}
    </div>
  );
}

function FindingCard({ finding }: { finding: Finding }) {
  const sev = SEVERITY[finding.severity];
  return (
    <li
      className={`rounded-xl border border-border border-l-4 bg-surface p-4 ${sev.bar}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${sev.chip}`}
        >
          {sev.label}
        </span>
        <span className="font-mono text-xs text-muted">{finding.category}</span>
      </div>
      <h3 className="mt-2.5 font-semibold text-foreground">{finding.title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        {finding.explanation}
      </p>
      <div className="mt-3 rounded-lg border border-accent/20 bg-accent-soft px-3 py-2 text-sm">
        <span className="font-semibold text-accent">Fix</span>
        <span className="ml-2 text-foreground">{finding.suggestion}</span>
      </div>
    </li>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-border p-6">
      <p className="text-sm font-semibold text-foreground">
        What the analyzer checks for
      </p>
      <ul className="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
        {CHECKS.map((c) => (
          <li key={c} className="flex items-start gap-2 text-sm text-muted">
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <span>{c}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs text-muted">
        Paste a component above and hit{" "}
        <span className="font-medium text-foreground">Analyze component</span> to
        get findings and an optimized rewrite.
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <div className="flex items-center gap-3 text-sm text-muted">
        <Spinner />
        Analyzing your component…
      </div>
      <div className="mt-5 space-y-3">
        {[100, 92, 80].map((w) => (
          <div
            key={w}
            className="h-3.5 animate-pulse rounded bg-surface-muted"
            style={{ width: `${w}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slow/30 bg-slow/10 p-4 text-sm text-slow">
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        className="mt-0.5 h-4 w-4 shrink-0"
        aria-hidden
      >
        <circle cx="10" cy="10" r="8" />
        <path d="M10 6v5M10 14h.01" />
      </svg>
      <span>{message}</span>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // Clipboard blocked (e.g. insecure context) — no-op.
        }
      }}
      className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted transition-colors hover:text-accent"
    >
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}

function Spinner() {
  return (
    <span
      className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
      aria-hidden
    />
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M4 10.5l3.5 3.5L16 5.5" />
    </svg>
  );
}

function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden>
      <path d="M10 1.5l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" />
    </svg>
  );
}
