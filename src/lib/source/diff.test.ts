import { describe, it, expect } from "vitest";
import { diffLines } from "./diff";

describe("diffLines", () => {
  it("marks every line as context when the texts are identical", () => {
    const out = diffLines("a\nb\nc", "a\nb\nc");
    expect(out).toEqual([
      { type: "context", text: "a" },
      { type: "context", text: "b" },
      { type: "context", text: "c" },
    ]);
  });

  it("marks an inserted line as an addition", () => {
    const out = diffLines("a\nc", "a\nb\nc");
    expect(out).toEqual([
      { type: "context", text: "a" },
      { type: "add", text: "b" },
      { type: "context", text: "c" },
    ]);
  });

  it("marks a removed line as a deletion", () => {
    const out = diffLines("a\nb\nc", "a\nc");
    expect(out).toEqual([
      { type: "context", text: "a" },
      { type: "del", text: "b" },
      { type: "context", text: "c" },
    ]);
  });

  it("emits a replacement as a deletion immediately followed by its addition", () => {
    const out = diffLines("a\nx\nc", "a\ny\nc");
    expect(out).toEqual([
      { type: "context", text: "a" },
      { type: "del", text: "x" },
      { type: "add", text: "y" },
      { type: "context", text: "c" },
    ]);
  });

  it("handles one side being empty", () => {
    // "" splits to a single empty line; since it differs from "a" it is a
    // replacement (deletion then addition), in unified order.
    expect(diffLines("", "a")).toEqual([
      { type: "del", text: "" },
      { type: "add", text: "a" },
    ]);
  });
});
