import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { getAllLabs, getLabBySlug, getLabSlugs } from "./registry";
import type { LabCategory, LabDifficulty } from "./types";
import { LAB_TOPICS } from "./topics";

const CATEGORIES: LabCategory[] = ["react", "javascript", "nextjs"];
const DIFFICULTIES: LabDifficulty[] = ["beginner", "intermediate", "advanced"];
const TOPICS = LAB_TOPICS.map((t) => t.id);
const SCORE_BY = ["renders", "time"];

const labs = getAllLabs();

describe("lab registry", () => {
  it("registers at least one lab", () => {
    expect(labs.length).toBeGreaterThan(0);
  });

  it("has unique slugs", () => {
    const slugs = getLabSlugs();
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("resolves every slug back to its lab via getLabBySlug", () => {
    for (const lab of labs) {
      expect(getLabBySlug(lab.slug)).toBe(lab);
    }
  });

  it("returns undefined for an unknown slug", () => {
    expect(getLabBySlug("does-not-exist")).toBeUndefined();
  });

  // Every lab must satisfy the LabDefinition contract — the seam the whole app
  // is built on. A malformed lab would break routing or the landing grid.
  describe.each(labs.map((lab) => [lab.slug, lab] as const))(
    "lab %s",
    (_slug, lab) => {
      it("has the required string fields", () => {
        expect(lab.slug.trim()).not.toBe("");
        expect(lab.title.trim()).not.toBe("");
        expect(lab.tagline.trim()).not.toBe("");
        expect(lab.problem.trim()).not.toBe("");
      });

      it("uses a known category, topic, and difficulty", () => {
        expect(CATEGORIES).toContain(lab.category);
        expect(TOPICS).toContain(lab.topic);
        expect(DIFFICULTIES).toContain(lab.difficulty);
      });

      it("exposes both variants as components", () => {
        expect(typeof lab.variants.unoptimized).toBe("function");
        expect(typeof lab.variants.optimized).toBe("function");
      });

      it("uses a valid scoreBy when set", () => {
        if (lab.scoreBy !== undefined) {
          expect(SCORE_BY).toContain(lab.scoreBy);
        }
      });

      it("points sourceRef at a directory with both variant files", () => {
        if (lab.sourceRef !== undefined) {
          const dir = join(process.cwd(), lab.sourceRef);
          expect(existsSync(dir), `${lab.sourceRef} exists`).toBe(true);
          expect(
            existsSync(join(dir, "Unoptimized.tsx")),
            `${lab.sourceRef}/Unoptimized.tsx exists`,
          ).toBe(true);
          expect(
            existsSync(join(dir, "Optimized.tsx")),
            `${lab.sourceRef}/Optimized.tsx exists`,
          ).toBe(true);
        }
      });
    },
  );
});
