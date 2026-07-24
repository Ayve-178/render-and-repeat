import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const lazyInitialStateLab: LabDefinition = {
  slug: "lazy-initial-state",
  title: "Lazy initial state",
  tagline:
    "Pass a function to useState so an expensive initializer runs once, not every render.",
  category: "react",
  topic: "memoization",
  difficulty: "beginner",
  problem: `\`useState(expensiveThing())\` looks like it runs the expensive setup once. It doesn't. The argument is a plain expression, so it's evaluated on *every* render — React just ignores the result after the first. If that setup is costly, every unrelated re-render re-pays for it.

Type in the box (unrelated state). In the unoptimized version the initializer is called inline, so "Initializer ran" climbs on every keystroke and each render's commit time stays high. In the optimized version the initializer is passed as a function — \`useState(() => expensiveThing())\` — so React calls it only on mount and typing stays cheap.

Both render the same number of times; only the wasted initialization work disappears. Render counts stay identical, commit time drops.`,
  whatChanged: `The expensive \`buildInitial(size)\` call moves from an inline argument — \`useState(buildInitial(size))\` — into a lazy initializer — \`useState(() => buildInitial(size))\`. React runs it only on the first render, so unrelated re-renders stop re-computing the initial state.`,
  controls: [
    {
      id: "size",
      label: "Init work size",
      type: "number",
      defaultValue: 20000,
      min: 5000,
      max: 80000,
      step: 5000,
    },
  ],
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  scoreBy: "time",
  sourceRef: "src/labs/react/lazy-initial-state",
};
