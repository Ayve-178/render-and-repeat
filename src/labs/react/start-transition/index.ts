import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const useTransitionLab: LabDefinition = {
  slug: "use-transition",
  title: "useTransition",
  tagline: "Mark a heavy update as a transition so typing stays responsive.",
  category: "react",
  topic: "responsiveness",
  difficulty: "advanced",
  problem: `Not every state update is equally urgent. The text you type must appear instantly; the expensive list that re-filters from it can afford to lag a frame. By default React commits both together, so the heavy work blocks the keystroke.

Type quickly into both boxes. The unoptimized version updates the query and re-renders the heavy list synchronously, so the input stutters. The optimized version keeps the input on its own urgent state and wraps the list update in \`startTransition\`, marking it non-urgent — React keeps the box responsive, renders the list at lower priority, and can drop stale intermediate renders. \`isPending\` tells you while it's catching up.

This is the sibling of the useDeferredValue lab: \`useDeferredValue\` defers a *value*, \`useTransition\` defers an *update* you trigger — and hands you a pending flag.`,
  whatChanged: `The single \`query\` state splits into an urgent \`input\` (drives the box) and a transitioned \`query\` (drives the list). \`startTransition(() => setQuery(value))\` marks the heavy list update as non-urgent, so React keeps the input responsive and can skip stale list renders while \`isPending\` is true.`,
  controls: [
    {
      id: "rows",
      label: "List size",
      type: "number",
      defaultValue: 4000,
      min: 1000,
      max: 12000,
      step: 1000,
    },
  ],
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  scoreBy: "time",
  sourceRef: "src/labs/react/start-transition",
};
