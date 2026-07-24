import "server-only";
import { readdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { highlight, highlightSplit } from "./highlight";
import type { LabSource, SourceFile } from "./types";

const UNOPTIMIZED = "Unoptimized.tsx";
const OPTIMIZED = "Optimized.tsx";

// Show the two variants first; other files (shared helpers) follow.
const PRIORITY = ["Unoptimized.tsx", "Optimized.tsx"];

function rank(file: string) {
  const i = PRIORITY.indexOf(file);
  return i === -1 ? PRIORITY.length : i;
}

/**
 * Read a lab's source files from disk and highlight them. Runs at build time
 * during static generation, so the highlighted HTML is baked into the page and
 * there is no filesystem access (or Shiki) at runtime. Returns [] on any error
 * so a bad `sourceRef` never breaks the build.
 */
export async function getLabSource(sourceRef: string): Promise<LabSource> {
  try {
    const dir = join(process.cwd(), sourceRef);
    const entries = await readdir(dir);

    const files = entries
      .filter((f) => /\.(tsx?|jsx?)$/.test(f) && f !== "index.ts")
      .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));

    const raw = new Map<string, string>();
    const result: SourceFile[] = [];
    for (const name of files) {
      const code = (await readFile(join(dir, name), "utf8")).trimEnd();
      raw.set(name, code);
      const lang = extname(name) === ".ts" ? "ts" : "tsx";
      result.push({ name, html: await highlight(code, lang) });
    }

    // The side-by-side puts the slow and fast variants line-for-line so the one
    // change that separates them is directly comparable. Only labs with the
    // canonical Unoptimized/Optimized pair get one.
    const before = raw.get(UNOPTIMIZED);
    const after = raw.get(OPTIMIZED);
    const split =
      before != null && after != null
        ? { html: await highlightSplit(before, after, "tsx") }
        : null;

    return { files: result, split };
  } catch {
    return { files: [], split: null };
  }
}
