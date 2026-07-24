import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const useDeferredValueLab: LabDefinition = {
  slug: "use-deferred-value",
  title: "useDeferredValue",
  tagline: "Keep typing smooth while an expensive list catches up in the background.",
  category: "react",
  topic: "responsiveness",
  difficulty: "advanced",
  problem: `Some updates are urgent (the text you type) and some aren't (re-filtering a huge list). By default React treats them the same, so an expensive render blocks the input and typing feels laggy.

Type quickly into both boxes. The unoptimized list re-filters and re-renders on every keystroke, so the work piles up. The optimized version wraps the filter input in useDeferredValue: the input updates immediately while the list renders from a deferred value at lower priority — React even skips intermediate values when you're typing fast, so the list re-renders far fewer times.

useDeferredValue and useTransition are React's concurrent tools for exactly this: keep the interface responsive by letting non-urgent work fall behind, then catch up.`,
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
  whatChanged: `The edit derives \`const deferredQuery = useDeferredValue(query)\` and passes that to \`<List>\` instead of the live \`query\`. The input keeps updating from \`query\` immediately while React renders the expensive memoized list from the lower-priority deferred value, letting it skip intermediate keystrokes so the list re-renders far fewer times.`,
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  sourceRef: "src/labs/react/use-transition",
};
