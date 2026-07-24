import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const childrenAsPropsLab: LabDefinition = {
  slug: "children-as-props",
  title: "Children as props",
  tagline:
    "Pass an expensive subtree as children so it keeps a stable element and skips re-renders.",
  category: "react",
  topic: "render-scope",
  difficulty: "intermediate",
  problem: `Sometimes an expensive subtree has to live *inside* a component that owns some state — a counter, a color, a hover flag. When that state changes the whole component re-renders, dragging the expensive subtree along with it, even though the subtree doesn't use the state.

Bump the counter. In the unoptimized version the counter state and the expensive tree live in the same component, so every click re-renders the tree and its count climbs. In the optimized version the stateful part becomes a shell that renders \`{children}\`, and the parent passes the tree in as children. React sees the same children element each time the shell re-renders, so it skips the tree entirely.

This is memoization you get for free from composition: an element created by a component that didn't re-render keeps its identity, and React bails out.`,
  whatChanged: `The counter state moves into a \`CounterCard\` shell that renders \`{children}\`. The parent passes \`<ExpensiveTree />\` as those children, so its element identity stays stable across the card's re-renders and React skips it — no \`memo\` needed.`,
  controls: [
    {
      id: "rows",
      label: "Tree cells",
      type: "number",
      defaultValue: 9,
      min: 3,
      max: 30,
      step: 3,
    },
  ],
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  sourceRef: "src/labs/react/children-as-props",
};
