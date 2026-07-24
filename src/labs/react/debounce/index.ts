import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const debounceLab: LabDefinition = {
  slug: "debounce",
  title: "Debounced input",
  tagline: "Run expensive work once the user pauses, not on every keystroke.",
  category: "react",
  topic: "responsiveness",
  difficulty: "beginner",
  problem: `Wiring an expensive action — a network request, a heavy filter — directly to an input means it fires on every single keystroke. Type "hello" and you've triggered five searches when you only cared about the last one.

Type into both boxes. The unoptimized search runs on every keystroke. The optimized one debounces: each keystroke resets a 350ms timer, and the search only runs once you pause. Watch the Results render count — the debounced side barely moves.

Debouncing (wait for a pause) and throttling (run at most once per interval) are the classic tools for taming high-frequency events like typing, scrolling, and resizing.`,
  whatChanged: `The optimized version adds a \`useEffect\` that starts a 350ms \`setTimeout\` copying \`query\` into a separate \`debounced\` state (clearing the timer on each keystroke) and passes \`debounced\` to \`<Results>\`. The memoized results therefore re-render only once the user pauses, not on every keystroke.`,
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  sourceRef: "src/labs/react/debounce",
};
