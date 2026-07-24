import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const memoLab: LabDefinition = {
  slug: "memo",
  title: "React.memo",
  tagline: "Stop children from re-rendering when their props haven't changed.",
  category: "react",
  topic: "memoization",
  difficulty: "beginner",
  problem: `When a component re-renders, React re-renders all of its children by default — even children whose props haven't changed. Usually that's cheap. But when children are numerous or expensive, those wasted re-renders add up.

Click "Re-render parent" and watch the Item render counts. In the unoptimized version every child re-renders on every click. In the optimized version each child is wrapped in React.memo, so React skips children whose props are identical — the counts stay flat and the ring never flashes.

React.memo does a shallow comparison of props. It only helps with stable props: primitives, or objects and functions kept stable with useMemo/useCallback. Pass a fresh object or inline function each render and memo silently does nothing.`,
  whatChanged: `The only edit is wrapping the child in \`memo(...)\`. Because \`index\` is a stable primitive, memo's shallow prop check passes on every parent re-render and React skips the child entirely — same markup, but the wasted renders disappear.`,
  controls: [
    {
      id: "childCount",
      label: "Children",
      type: "number",
      defaultValue: 8,
      min: 1,
      max: 30,
      step: 1,
    },
  ],
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  sourceRef: "src/labs/react/memo",
};
