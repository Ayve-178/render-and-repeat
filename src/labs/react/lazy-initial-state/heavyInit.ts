/**
 * Deterministic, genuinely expensive setup work — the kind you might do to build
 * a component's initial state (seed a large structure, precompute an index).
 * Same input always produces the same output.
 */
export function buildInitial(size: number): number {
  const arr = new Array<number>(size);
  for (let i = 0; i < size; i++) {
    arr[i] = (i * 7919 + 104729) % 233280;
  }
  arr.sort((a, b) => a - b);

  const stride = Math.max(1, Math.floor(size / 1000));
  let checksum = 0;
  for (let i = 0; i < arr.length; i += stride) checksum += arr[i];
  return checksum;
}
