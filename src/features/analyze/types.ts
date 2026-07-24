export type Severity = "high" | "medium" | "low";

export interface Finding {
  title: string;
  severity: Severity;
  /** Short kebab-ish label, e.g. "unnecessary-rerender". */
  category: string;
  explanation: string;
  suggestion: string;
}

export interface AnalysisResult {
  /** One-line overall assessment. */
  summary: string;
  findings: Finding[];
  /** The full component rewritten with the fixes applied. */
  optimizedCode: string;
}

/** What the /api/analyze endpoint returns: the model result plus server-highlighted code. */
export interface AnalyzeResponse {
  result: AnalysisResult;
  /** Shiki-highlighted HTML of `result.optimizedCode`. */
  optimizedCodeHtml: string;
}
