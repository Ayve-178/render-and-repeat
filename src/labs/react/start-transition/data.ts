/** Build a large, filterable list of labels. */
export function makeItems(size: number): string[] {
  return Array.from(
    { length: size },
    (_, i) => `Item ${String(i).padStart(5, "0")}`,
  );
}
