import "server-only";
import { getSingletonHighlighter } from "shiki";
import { diffLines } from "./diff";

const THEMES = { light: "github-light", dark: "github-dark" } as const;

function highlighter() {
  return getSingletonHighlighter({
    themes: ["github-light", "github-dark"],
    langs: ["tsx", "ts"],
  });
}

/**
 * Highlight code to HTML at build time. Uses a dual theme so the same markup
 * works in light and dark: Shiki emits `--shiki-dark` CSS variables that our
 * `.dark .shiki` rule (in globals.css) activates.
 */
export async function highlight(
  code: string,
  lang: "tsx" | "ts",
): Promise<string> {
  const hl = await highlighter();
  return hl.codeToHtml(code, {
    lang,
    themes: THEMES,
    defaultColor: "light",
  });
}

/** Highlight a file and return one `<span class="line">…</span>` per source line. */
async function highlightLines(
  code: string,
  lang: "tsx" | "ts",
): Promise<string[]> {
  const hl = await highlighter();
  const html = hl.codeToHtml(code, { lang, themes: THEMES, defaultColor: "light" });
  const inner = html.match(/<code[^>]*>([\s\S]*?)<\/code>/)?.[1] ?? "";
  return inner.split("\n");
}

const markChanged = (line: string) =>
  line.replace('class="line"', 'class="line changed"');
const EMPTY_LINE = '<span class="line empty"></span>';

/**
 * Build a side-by-side before/after of the two variants at build time. Each
 * file is highlighted independently (so tokenization is correct), then the line
 * diff is laid out into two aligned columns: a changed line and its replacement
 * share a row, and a column with no counterpart gets a blank filler row so the
 * two sides stay lined up. The `.split-*` rules in globals.css paint the
 * removed/added tints and handle the responsive stacking.
 */
export async function highlightSplit(
  unoptimizedCode: string,
  optimizedCode: string,
  lang: "tsx" | "ts",
): Promise<string> {
  const [oldLines, newLines] = await Promise.all([
    highlightLines(unoptimizedCode, lang),
    highlightLines(optimizedCode, lang),
  ]);

  const left: string[] = [];
  const right: string[] = [];
  let oi = 0;
  let ni = 0;
  let dels: number[] = [];
  let adds: number[] = [];

  // Zip a run of deletions against the additions that replace it so changed
  // lines share a row; any surplus on either side is padded with blank rows.
  const flush = () => {
    const rows = Math.max(dels.length, adds.length);
    for (let k = 0; k < rows; k++) {
      left.push(dels[k] !== undefined ? markChanged(oldLines[dels[k]]) : EMPTY_LINE);
      right.push(adds[k] !== undefined ? markChanged(newLines[adds[k]]) : EMPTY_LINE);
    }
    dels = [];
    adds = [];
  };

  for (const op of diffLines(unoptimizedCode, optimizedCode)) {
    if (op.type === "context") {
      flush();
      left.push(oldLines[oi++]);
      right.push(newLines[ni++]);
    } else if (op.type === "del") {
      dels.push(oi++);
    } else {
      adds.push(ni++);
    }
  }
  flush();

  return (
    `<div class="split-diff">` +
    `<div class="split-pane split-old">` +
    `<div class="split-label">Unoptimized</div>` +
    `<pre class="shiki shiki-split"><code>${left.join("")}</code></pre>` +
    `</div>` +
    `<div class="split-pane split-new">` +
    `<div class="split-label">Optimized</div>` +
    `<pre class="shiki shiki-split"><code>${right.join("")}</code></pre>` +
    `</div>` +
    `</div>`
  );
}
