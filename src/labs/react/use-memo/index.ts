import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const useMemoLab: LabDefinition = {
  slug: "use-memo",
  title: "useMemo",
  tagline: "Skip expensive recalculations when the inputs haven't changed.",
  category: "react",
  topic: "memoization",
  difficulty: "beginner",
  problem: `Some values are expensive to derive — sorting a large array, running a heavy calculation. By default that work happens on every render, even when the inputs to the calculation never changed.

Type in the box. It changes unrelated state, so the component re-renders — and in the unoptimized version the heavy sort runs again on every keystroke (watch "Heavy sort ran" climb and the commit time stay high). In the optimized version the result is wrapped in useMemo with the right dependencies, so typing re-renders the component but skips the expensive work.

Notice the render counts are identical in both — useMemo doesn't stop re-renders, it stops re-computation. Only reach for it when the work is genuinely expensive and its inputs change less often than the component renders.`,
  controls: [
    {
      id: "size",
      label: "Array size",
      type: "number",
      defaultValue: 20000,
      min: 5000,
      max: 80000,
      step: 5000,
    },
  ],
  whatChanged: `The heavy \`heavySort(size, seed)\` call is wrapped in \`useMemo(() => heavySort(size, seed), [size, seed])\`. Typing still updates the unrelated \`text\` state and re-renders the component, but React returns the cached sort instead of recomputing, so keystrokes stay cheap — render counts stay identical, only the recomputation disappears.`,
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  scoreBy: "time",
  sourceRef: "src/labs/react/use-memo",
};
