import { z } from "zod";
import type { AnalysisResult } from "@/features/analyze/types";

/**
 * The model is instructed to return this exact shape, but an LLM can drift —
 * miss a field, rename a key, capitalize severity. We validate its JSON before
 * it reaches the UI so a malformed reply fails cleanly instead of rendering
 * garbage. Kept free of `server-only`/SDK imports so it is unit-testable.
 */
const severitySchema = z.preprocess(
  (value) => (typeof value === "string" ? value.toLowerCase() : value),
  z.enum(["high", "medium", "low"]),
);

const findingSchema = z.object({
  title: z.string(),
  severity: severitySchema,
  category: z.string(),
  explanation: z.string(),
  suggestion: z.string(),
});

export const analysisSchema = z.object({
  summary: z.string(),
  findings: z.array(findingSchema),
  // Missing/empty rewrites are tolerated — the UI just shows no optimized code.
  optimizedCode: z.string().default(""),
});

/**
 * Parse and validate the model's raw text response into an AnalysisResult, or
 * throw a descriptive error the caller can turn into a 502.
 */
export function parseAnalysisResponse(text: string): AnalysisResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("The model returned invalid JSON.");
  }

  const parsed = analysisSchema.safeParse(raw);
  if (!parsed.success) {
    console.error(
      "[analyze] model response failed validation:",
      parsed.error.issues,
    );
    throw new Error("The model returned a malformed analysis.");
  }

  const result: AnalysisResult = parsed.data;
  result.optimizedCode = dedent(result.optimizedCode);
  return result;
}

/** Strip a leading blank line, trailing whitespace, and any common indent the
 *  model wrapped the code block in, so it pastes cleanly. */
export function dedent(code: string): string {
  const lines = code.replace(/^\n+/, "").replace(/\s+$/, "").split("\n");
  const indents = lines
    .filter((line) => line.trim().length > 0)
    .map((line) => line.match(/^ */)?.[0].length ?? 0);
  const min = indents.length > 0 ? Math.min(...indents) : 0;
  return lines.map((line) => line.slice(min)).join("\n");
}
