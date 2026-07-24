import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const pushStateDownLab: LabDefinition = {
  slug: "push-state-down",
  title: "Push state down",
  tagline:
    "Move state into a small child so an expensive sibling stops re-rendering.",
  category: "react",
  topic: "render-scope",
  difficulty: "intermediate",
  problem: `When state lives high in the tree, every update re-renders everything below it — even siblings that don't use that state. A search box at the top of a page can re-render an expensive sidebar on every keystroke, for no reason.

Type in the box. In the unoptimized version the state lives in the parent, so the whole tree — including the expensive sidebar — re-renders on every keystroke and the sidebar's render count climbs. In the optimized version the input and its state move into a small leaf component, so typing only re-renders that field. The parent never re-renders, so the sidebar it renders stays frozen.

Colocating state with the part of the UI that actually uses it is the cheapest optimization there is — no memo required.`,
  whatChanged: `The text \`useState\` moves out of the parent and into a small \`SearchField\` leaf. Typing now updates state inside \`SearchField\` only, so the parent stops re-rendering — and the \`ExpensiveSidebar\` it renders freezes, without a single \`memo\`.`,
  controls: [
    {
      id: "rows",
      label: "Sidebar rows",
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
  sourceRef: "src/labs/react/push-state-down",
};
