/**
 * Deterministic, genuinely expensive work: build a large array and sort it.
 * Same inputs always produce the same output, so it's a fair thing to memoize.
 */
export function heavySort(size: number, seed: number): number {
  const arr = new Array<number>(size);
  for (let i = 0; i < size; i++) {
    arr[i] = (i * 9301 + seed * 49297) % 233280;
  }
  arr.sort((a, b) => a - b);

  const stride = Math.max(1, Math.floor(size / 1000));
  let checksum = 0;
  for (let i = 0; i < arr.length; i += stride) checksum += arr[i];
  return checksum;
}
