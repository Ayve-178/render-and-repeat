import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const listKeysLab: LabDefinition = {
  slug: "list-keys",
  title: "List keys",
  tagline: "Use stable keys so reordering doesn't re-render the whole list.",
  category: "react",
  topic: "big-lists",
  difficulty: "intermediate",
  problem: `Keys tell React which list item is which across renders. Using the array index as the key ties a row to its position, not its identity — so when the list reorders, every position now holds a different item and React re-renders (and re-mounts state for) every row.

Click "Reverse order" on both lists. With key = index, all six rows re-render. With key = item.id, React matches rows by identity, keeps their props, and simply moves the DOM nodes — zero rows re-render.

Index keys are also a classic source of bugs: local state (inputs, focus, selection) follows the position instead of the item. Reach for a stable id whenever a list can reorder, insert, or remove.`,
  whatChanged: `The only change is the key: \`key={index}\` becomes \`key={item.id}\`. Stable identity keys let React match each memoized \`Row\` to the same item across a reorder and just move the DOM node, so no row's \`item\` prop changes and none of them re-render.`,
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  sourceRef: "src/labs/react/list-keys",
};
