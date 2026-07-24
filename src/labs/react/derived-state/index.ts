import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const derivedStateLab: LabDefinition = {
  slug: "derived-state",
  title: "Derived state",
  tagline:
    "Compute values during render instead of syncing them into state with an effect.",
  category: "react",
  topic: "render-scope",
  difficulty: "beginner",
  problem: `A common reflex is to store a value you can compute — a filtered list, a formatted string — in its own state and keep it in sync with a useEffect. But that effect runs *after* render and calls setState, which triggers a second render. Every update now costs two.

Type in the box. The unoptimized version keeps the filtered list in state and syncs it in an effect, so each keystroke commits twice — watch the render count climb in twos. The optimized version computes the filtered list directly during render, so each keystroke commits once.

If you can calculate it from props or state you already have, calculate it during render. State is for values you can't derive.`,
  whatChanged: `The \`filtered\` list stops living in \`useState\` synced by a \`useEffect\` and is computed directly during render. Removing the effect's follow-up \`setState\` means each keystroke commits once instead of twice.`,
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  sourceRef: "src/labs/react/derived-state",
};
