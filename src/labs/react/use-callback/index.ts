import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const useCallbackLab: LabDefinition = {
  slug: "use-callback",
  title: "useCallback",
  tagline: "Keep callback identity stable so memoized children stay memoized.",
  category: "react",
  topic: "memoization",
  difficulty: "beginner",
  problem: `React.memo compares props by identity. A function defined inside a component gets a brand-new identity on every render, so passing an inline callback to a memoized child quietly defeats the memoization — the child re-renders every time the parent does.

Click "Re-render parent". In the unoptimized version the memoized child re-renders on every click, because it receives a fresh onAction function each time. In the optimized version onAction is wrapped in useCallback, so its identity stays stable and the child skips the re-render.

This is the other half of React.memo: memoizing a child only pays off when the props you hand it are stable too.`,
  whatChanged: `The edit wraps the handler in \`useCallback(() => setActionRuns((r) => r + 1), [])\`. The empty dependency array gives \`onAction\` one stable identity across renders, so the \`memo\`-wrapped \`Child\`'s shallow prop check passes and it skips re-rendering when only the parent's \`tick\` changes.`,
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  sourceRef: "src/labs/react/use-callback",
};
