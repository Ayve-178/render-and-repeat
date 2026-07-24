import type { LabDefinition } from "@/labs/types";
import Unoptimized from "./Unoptimized";
import Optimized from "./Optimized";

export const contextLab: LabDefinition = {
  slug: "context-split",
  title: "Context splitting",
  tagline: "Stop unrelated consumers from re-rendering on every context change.",
  category: "react",
  topic: "render-scope",
  difficulty: "intermediate",
  problem: `React Context is convenient, but when a context's value changes, every component that reads that context re-renders — whether or not it uses the part that changed.

Here a single context holds both a count and a name. Click "Increment count": in the unoptimized version the name consumer re-renders too, because the whole context value was replaced. (The consumers are wrapped in React.memo, so the only thing that can re-render them is a context change.)

The optimized version splits the state into two separate contexts. Now incrementing the count only re-renders the count consumer; the name consumer stays put. Splitting contexts by update frequency is one of the cheapest performance wins in a large app.`,
  whatChanged: `Instead of one \`AppContext\` whose value object \`{ count, name }\` is replaced on any change, the state is split into separate \`CountContext\` and \`NameContext\` providers. Incrementing \`count\` now changes only the value \`CountDisplay\` reads, so \`NameDisplay\`'s \`useContext(NameContext)\` doesn't fire and that consumer stays put.`,
  variants: {
    unoptimized: Unoptimized,
    optimized: Optimized,
  },
  sourceRef: "src/labs/react/context",
};
