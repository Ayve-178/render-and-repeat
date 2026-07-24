import type { ComponentType } from "react";
import type { LabTopic } from "./topics";

/** Broad technology bucket. Extra buckets are planned (JS, Next.js, ...). */
export type LabCategory = "react" | "javascript" | "nextjs";

export type LabDifficulty = "beginner" | "intermediate" | "advanced";

/**
 * A single declarative knob a lab exposes (e.g. "row count", "compiler on").
 * Labs describe their controls as data; the generic lab UI renders them, so a
 * lab never wires up its own control widgets.
 */
export interface LabControl {
  id: string;
  label: string;
  type: "number" | "toggle" | "select";
  defaultValue: number | boolean | string;
  /** For `type: "number"`. */
  min?: number;
  max?: number;
  step?: number;
  /** For `type: "select"`. */
  options?: { label: string; value: string }[];
}

/** Runtime values for a lab's controls, keyed by `LabControl.id`. */
export type LabControlValues = Record<string, number | boolean | string>;

/** Props the generic lab runner passes to every variant. */
export interface LabVariantProps {
  controls: LabControlValues;
}

export type LabVariant = ComponentType<LabVariantProps>;

/** The toggleable dimension: the slow version and its optimized counterpart. */
export interface LabVariants {
  unoptimized: LabVariant;
  optimized: LabVariant;
}

/**
 * The contract every lab satisfies. This is the seam that makes the playground
 * extensible: adding a lab means authoring one of these and registering it —
 * routing, navigation, and the landing grid all read from this shape and never
 * need to change.
 */
export interface LabDefinition {
  /** Unique URL segment, e.g. "memo" -> /labs/memo. */
  slug: string;
  title: string;
  /** One-line hook shown on cards and headers. */
  tagline: string;
  category: LabCategory;
  /** The kind of optimization this lab teaches (filter axis on the labs index). */
  topic: LabTopic;
  difficulty: LabDifficulty;
  /** "Why it's slow / why the fix works" explainer, authored as markdown. */
  problem: string;
  /**
   * A short (1-2 sentence) "what changed & why" note shown above the diff. It
   * calls out the exact edit that turns the unoptimized variant into the
   * optimized one — the functional lesson, not the surrounding demo scaffolding.
   */
  whatChanged?: string;
  /** Optional declarative knobs shared by both variants. */
  controls?: LabControl[];
  variants: LabVariants;
  /**
   * Which metric the versus scoreboard compares. "renders" (default) suits labs
   * about wasted re-renders; "time" suits labs where both sides render equally
   * but do different amounts of work (e.g. useMemo, virtualization).
   */
  scoreBy?: "renders" | "time";
  /** Repo-relative path to the variant source, for the code viewer. */
  sourceRef?: string;
}

/**
 * The serializable subset of a lab used by cards and the client-side filter —
 * everything except the component variants, so it can cross the server/client
 * boundary.
 */
export type LabSummary = Pick<
  LabDefinition,
  "slug" | "title" | "tagline" | "category" | "topic" | "difficulty"
>;
