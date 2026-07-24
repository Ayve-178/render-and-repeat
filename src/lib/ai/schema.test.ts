import { describe, it, expect, vi } from "vitest";
import { parseAnalysisResponse, dedent } from "./schema";

const valid = {
  summary: "One clear issue.",
  findings: [
    {
      title: "Inline object prop",
      severity: "high",
      category: "unstable-props",
      explanation: "A fresh object is passed every render.",
      suggestion: "Hoist it or wrap in useMemo.",
    },
  ],
  optimizedCode: "export function A() { return null; }",
};

describe("parseAnalysisResponse", () => {
  it("accepts a well-formed response", () => {
    const result = parseAnalysisResponse(JSON.stringify(valid));
    expect(result.summary).toBe("One clear issue.");
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0].severity).toBe("high");
  });

  it("normalizes capitalized severity to lower case", () => {
    const result = parseAnalysisResponse(
      JSON.stringify({
        ...valid,
        findings: [{ ...valid.findings[0], severity: "High" }],
      }),
    );
    expect(result.findings[0].severity).toBe("high");
  });

  it("defaults a missing optimizedCode to an empty string", () => {
    const { optimizedCode, ...withoutCode } = valid;
    void optimizedCode;
    const result = parseAnalysisResponse(JSON.stringify(withoutCode));
    expect(result.optimizedCode).toBe("");
  });

  it("throws on invalid JSON", () => {
    expect(() => parseAnalysisResponse("not json {")).toThrow(/invalid JSON/i);
  });

  it("throws when a required field is missing", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const bad = { findings: [], optimizedCode: "" }; // no summary
    expect(() => parseAnalysisResponse(JSON.stringify(bad))).toThrow(
      /malformed/i,
    );
  });

  it("throws when severity is not a known value", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const bad = {
      ...valid,
      findings: [{ ...valid.findings[0], severity: "critical" }],
    };
    expect(() => parseAnalysisResponse(JSON.stringify(bad))).toThrow(
      /malformed/i,
    );
  });
});

describe("dedent", () => {
  it("strips common leading indent and surrounding blank lines", () => {
    expect(dedent("\n    const a = 1;\n    const b = 2;\n")).toBe(
      "const a = 1;\nconst b = 2;",
    );
  });
});
