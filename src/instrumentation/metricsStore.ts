import type {
  CommitSample,
  ComponentStat,
  MetricsSnapshot,
} from "./types";

/**
 * A framework-agnostic, subscribable store for render metrics. It exposes the
 * shape `useSyncExternalStore` expects (subscribe + getSnapshot) so React UI can
 * read it without the store knowing anything about React. This is the seam that
 * lets labs and panels depend on an abstraction rather than a concrete
 * measurement backend.
 */
export interface MetricsStore {
  /** Record a per-component render (called from a <Tracked> Profiler). */
  recordRender(label: string, sample: CommitSample): void;
  /** Record a whole-tree commit (called from the RenderTracker Profiler). */
  recordCommit(sample: CommitSample): void;
  reset(): void;
  subscribe(listener: () => void): () => void;
  getSnapshot(): MetricsSnapshot;
}

const RECENT_LIMIT = 28;

const EMPTY_SNAPSHOT: MetricsSnapshot = {
  totalCommits: 0,
  totalRenders: 0,
  totalDuration: 0,
  components: [],
  lastCommit: null,
  recent: [],
};

export function createMetricsStore(): MetricsStore {
  const stats = new Map<string, ComponentStat>();
  let totalCommits = 0;
  let totalRenders = 0;
  let totalDuration = 0;
  let lastCommit: CommitSample | null = null;
  const recent: number[] = [];
  // Cached snapshot: getSnapshot must return a stable reference between
  // mutations or useSyncExternalStore will loop.
  let snapshot: MetricsSnapshot = EMPTY_SNAPSHOT;
  const listeners = new Set<() => void>();

  function commitSnapshot() {
    snapshot = {
      totalCommits,
      totalRenders,
      totalDuration,
      components: Array.from(stats.values()),
      lastCommit,
      recent: recent.slice(),
    };
    for (const listener of listeners) listener();
  }

  return {
    recordRender(label, sample) {
      const existing = stats.get(label);
      if (existing) {
        existing.renders += 1;
        existing.lastDuration = sample.actualDuration;
      } else {
        stats.set(label, {
          label,
          renders: 1,
          lastDuration: sample.actualDuration,
        });
      }
      totalRenders += 1;
      lastCommit = sample;
      // Safe to notify: onRender runs in the commit phase, not during render.
      commitSnapshot();
    },

    recordCommit(sample) {
      totalCommits += 1;
      totalDuration += sample.actualDuration;
      lastCommit = sample;
      recent.push(sample.actualDuration);
      if (recent.length > RECENT_LIMIT) recent.shift();
      commitSnapshot();
    },

    reset() {
      stats.clear();
      totalCommits = 0;
      totalRenders = 0;
      totalDuration = 0;
      lastCommit = null;
      recent.length = 0;
      commitSnapshot();
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    getSnapshot() {
      return snapshot;
    },
  };
}
