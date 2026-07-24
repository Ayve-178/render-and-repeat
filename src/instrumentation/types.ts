/** React Profiler commit phase. */
export type CommitPhase = "mount" | "update" | "nested-update";

/** One commit, as reported by React's <Profiler> onRender callback. */
export interface CommitSample {
  phase: CommitPhase;
  /** ms React actually spent rendering this commit's subtree. */
  actualDuration: number;
  /** ms it would take without memoization (the "worst case" baseline). */
  baseDuration: number;
  /** React's commitTime, used for ordering. */
  timestamp: number;
}

/** Per-component render tally, keyed by a human label. */
export interface ComponentStat {
  label: string;
  /** Number of commits that re-rendered this component. */
  renders: number;
  /** actualDuration of this component's most recent commit. */
  lastDuration: number;
}

/** Immutable view of everything measured within one RenderTracker scope. */
export interface MetricsSnapshot {
  /** Commits of the whole tracked tree. */
  totalCommits: number;
  /** Sum of all per-component renders. */
  totalRenders: number;
  /** Cumulative actualDuration (ms) across all commits. */
  totalDuration: number;
  components: ComponentStat[];
  lastCommit: CommitSample | null;
  /** Recent commit durations (ms), newest last, for sparklines. */
  recent: number[];
}
