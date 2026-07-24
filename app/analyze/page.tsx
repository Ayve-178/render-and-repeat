import type { Metadata } from "next";
import { AnalyzePanel } from "@/features/analyze/AnalyzePanel";

export const metadata: Metadata = {
  title: "Analyze",
  description:
    "Paste a React component and get AI-powered performance feedback and an optimized rewrite.",
};

export default function AnalyzePage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <header className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          AI Analyzer
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Analyze your component
        </h1>
        <p className="mt-3 text-lg text-muted">
          Paste a React component and get concrete performance findings — wasted
          re-renders, missing memoization, unstable props, and more — plus an
          optimized rewrite you can copy.
        </p>
      </header>

      <div className="mt-10">
        <AnalyzePanel />
      </div>
    </section>
  );
}
