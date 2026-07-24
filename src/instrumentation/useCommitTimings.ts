import { useMetricsSnapshot } from "./RenderTracker";
import type { CommitSample } from "./types";

interface CommitTimings {
  /** Number of commits of the whole tracked tree. */
  totalCommits: number;
  lastCommit: CommitSample | null;
  /** actualDuration (ms) of the most recent commit, if any. */
  lastDuration: number | null;
}

/** Read whole-tree commit timings for the current RenderTracker scope. */
export function useCommitTimings(): CommitTimings {
  const snapshot = useMetricsSnapshot();
  return {
    totalCommits: snapshot.totalCommits,
    lastCommit: snapshot.lastCommit,
    lastDuration: snapshot.lastCommit?.actualDuration ?? null,
  };
}
