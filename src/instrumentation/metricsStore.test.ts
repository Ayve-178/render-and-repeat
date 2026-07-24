import { describe, it, expect, vi } from "vitest";
import { createMetricsStore } from "./metricsStore";
import type { CommitSample } from "./types";

function sample(overrides: Partial<CommitSample> = {}): CommitSample {
  return {
    phase: "update",
    actualDuration: 1,
    baseDuration: 2,
    timestamp: 0,
    ...overrides,
  };
}

describe("createMetricsStore", () => {
  it("starts empty", () => {
    const store = createMetricsStore();
    const snap = store.getSnapshot();
    expect(snap.totalCommits).toBe(0);
    expect(snap.totalRenders).toBe(0);
    expect(snap.totalDuration).toBe(0);
    expect(snap.components).toEqual([]);
    expect(snap.lastCommit).toBeNull();
    expect(snap.recent).toEqual([]);
  });

  it("tallies per-component renders under one label", () => {
    const store = createMetricsStore();
    store.recordRender("Item", sample({ actualDuration: 3 }));
    store.recordRender("Item", sample({ actualDuration: 5 }));

    const snap = store.getSnapshot();
    expect(snap.totalRenders).toBe(2);
    expect(snap.components).toHaveLength(1);
    expect(snap.components[0]).toMatchObject({
      label: "Item",
      renders: 2,
      lastDuration: 5,
    });
  });

  it("accumulates commit totals and caps the recent buffer at 28", () => {
    const store = createMetricsStore();
    for (let i = 0; i < 30; i++) {
      store.recordCommit(sample({ actualDuration: i }));
    }

    const snap = store.getSnapshot();
    expect(snap.totalCommits).toBe(30);
    expect(snap.recent).toHaveLength(28);
    // Newest-last, oldest dropped: values 2..29 survive.
    expect(snap.recent[0]).toBe(2);
    expect(snap.recent.at(-1)).toBe(29);
  });

  it("returns a stable snapshot reference until the next mutation", () => {
    const store = createMetricsStore();
    const first = store.getSnapshot();
    expect(store.getSnapshot()).toBe(first); // no loop for useSyncExternalStore

    store.recordCommit(sample());
    const second = store.getSnapshot();
    expect(second).not.toBe(first);
    expect(store.getSnapshot()).toBe(second);
  });

  it("notifies subscribers on mutation and stops after unsubscribe", () => {
    const store = createMetricsStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.recordCommit(sample());
    store.recordRender("Item", sample());
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    store.recordCommit(sample());
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("reset clears every metric and notifies", () => {
    const store = createMetricsStore();
    store.recordCommit(sample({ actualDuration: 4 }));
    store.recordRender("Item", sample());

    const listener = vi.fn();
    store.subscribe(listener);
    store.reset();

    const snap = store.getSnapshot();
    expect(snap.totalCommits).toBe(0);
    expect(snap.totalRenders).toBe(0);
    expect(snap.totalDuration).toBe(0);
    expect(snap.components).toEqual([]);
    expect(snap.recent).toEqual([]);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
