/**
 * The "kind of optimization" a lab teaches — a topic axis distinct from the
 * technology `LabCategory` and the `LabDifficulty` badge. Used to filter the
 * labs index and to label cards.
 */
export type LabTopic =
  | "memoization"
  | "render-scope"
  | "big-lists"
  | "responsiveness";

export interface LabTopicMeta {
  id: LabTopic;
  /** Full label, for the filter chips. */
  label: string;
  /** Compact label, for lab cards. */
  short: string;
}

/** Display order of the topics in the filter. */
export const LAB_TOPICS: LabTopicMeta[] = [
  { id: "memoization", label: "Memoization & caching", short: "Memoization" },
  { id: "render-scope", label: "Render scope", short: "Render scope" },
  { id: "big-lists", label: "Big lists & the DOM", short: "Big lists" },
  { id: "responsiveness", label: "Responsiveness", short: "Responsiveness" },
];

export const LAB_TOPIC_SHORT: Record<LabTopic, string> = Object.fromEntries(
  LAB_TOPICS.map((t) => [t.id, t.short]),
) as Record<LabTopic, string>;
