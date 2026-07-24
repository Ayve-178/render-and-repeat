import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const reactCompilerLab: LabDefinition = {
  slug: "react-compiler",
  title: "React Compiler",
  tagline: "Let the compiler memoize for you — no memo, no useCallback.",
  category: "react",
  topic: "memoization",
  difficulty: "intermediate",
  problem: `React 19's compiler can memoize your components automatically, removing most of the need for React.memo, useMemo and useCallback.

Both sides here run the exact same naive code — an inline callback handed to a plain child with no manual memoization. The only difference is a single directive: the optimized side is marked "use memo", so the React Compiler analyzes it and inserts the memoization for you. The child stops re-rendering, with zero manual work.

Open the source below: the two files are identical except for that one line. This is where React performance is heading — write straightforward code and let the compiler optimize it.`,
  whatChanged: `The only edit is changing the top-of-function directive from \`"use no memo"\` to \`"use memo"\`. That opts the otherwise-identical code into the React Compiler, which auto-caches the inline \`onAction\` and the \`<Child>\` element, so the plain (non-\`memo\`) child stops re-rendering on every parent click.`,
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  sourceRef: "src/labs/react/react-compiler",
};
