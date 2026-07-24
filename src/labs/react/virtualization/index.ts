import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const virtualizationLab: LabDefinition = {
  slug: "virtualization",
  title: "List virtualization",
  tagline: "Render only the rows on screen, not the entire list.",
  category: "react",
  topic: "big-lists",
  difficulty: "intermediate",
  problem: `Rendering a long list puts every single row in the DOM, even the thousands you can't see. That means a slow initial mount, a bloated DOM, and janky scrolling.

Virtualization (or "windowing") renders only the rows currently visible, plus a small buffer, and reuses them as you scroll. The unoptimized list below mounts every row; the optimized one uses react-window to keep just a handful in the DOM.

Turn the row count up and scroll each list. The unoptimized side's mount time climbs and its scrolling stutters, while the windowed list stays instant no matter how many rows you ask for.`,
  controls: [
    {
      id: "rows",
      label: "Rows",
      type: "number",
      defaultValue: 2000,
      min: 500,
      max: 50000,
      step: 500,
    },
  ],
  whatChanged: `The manual \`Array.from({ length: rows }).map(...)\` that mounts every \`Row\` is replaced with react-window's \`<List rowComponent={WindowRow} rowCount={rows} rowHeight={36} />\`. It keeps only the rows inside the 320px viewport in the DOM and recycles them as you scroll, so mount time and DOM size stop scaling with \`rows\`.`,
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  scoreBy: "time",
  sourceRef: "src/labs/react/virtualization",
};
