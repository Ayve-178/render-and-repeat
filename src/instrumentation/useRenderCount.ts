import { useMetricsSnapshot } from "./RenderTracker";

/**
 * Read the recorded render count for a labeled component in the current
 * RenderTracker scope. Recording is done by wrapping the component in
 * <Tracked label="...">; this hook is the read side for badges and panels.
 */
export function useRenderCount(label: string): number {
  const snapshot = useMetricsSnapshot();
  return snapshot.components.find((c) => c.label === label)?.renders ?? 0;
}
