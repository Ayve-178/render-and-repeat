import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const controlledInputsLab: LabDefinition = {
  slug: "controlled-inputs",
  title: "Controlled vs uncontrolled inputs",
  tagline:
    "An uncontrolled input keeps the form from re-rendering on every keystroke.",
  category: "react",
  topic: "render-scope",
  difficulty: "intermediate",
  problem: `A controlled input binds its value to React state and updates it on every keystroke. That's convenient — but each keystroke re-renders the whole form, and everything in it. When you don't need the value on every character (you only need it on submit), that's a lot of wasted renders.

Type in both boxes, then submit. The unoptimized form uses a controlled input, so the summary beside it re-renders on every keystroke — the count climbs as you type. The optimized form uses an uncontrolled input (a \`ref\` + \`defaultValue\`): the DOM owns the value, typing doesn't touch React state, and the form stays frozen until you submit.

Controlled inputs are the right default — but when you only read the value occasionally, uncontrolled inputs skip the per-keystroke render entirely.`,
  whatChanged: `The input drops its \`value\`/\`onChange\` state binding for a \`defaultValue\` plus a \`ref\`. The DOM now owns the value, so typing no longer calls \`setState\` — the form (and the summary beside it) stops re-rendering on every keystroke, and state changes only on submit.`,
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  sourceRef: "src/labs/react/controlled-inputs",
};
