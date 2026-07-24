/**
 * A tiny in-memory fixed-window rate limiter. It guards the paid /api/analyze
 * endpoint against casual abuse without any external service.
 *
 * Caveat: state lives in the module, so on serverless it is per-instance — a
 * best-effort speed bump, not a distributed quota. If real enforcement is
 * needed later, swap `rateLimit` for an Upstash/Redis-backed check behind the
 * same signature; callers won't change.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

export interface RateLimitOptions {
  /** Max requests allowed per window. */
  limit?: number;
  /** Window length in milliseconds. */
  windowMs?: number;
}

export interface RateLimitResult {
  ok: boolean;
  limit: number;
  remaining: number;
  /** Epoch ms when the current window resets. */
  resetAt: number;
  /** Seconds until reset, for a Retry-After header. */
  retryAfterSec: number;
}

const DEFAULT_LIMIT = 10;
const DEFAULT_WINDOW_MS = 60_000;

// Exported so tests can reset state between cases.
export const buckets = new Map<string, Bucket>();

/** Drop windows that have fully expired so the map can't grow unbounded. */
function prune(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function rateLimit(
  key: string,
  { limit = DEFAULT_LIMIT, windowMs = DEFAULT_WINDOW_MS }: RateLimitOptions = {},
): RateLimitResult {
  const now = Date.now();

  // Opportunistic cleanup, cheap because the map is small in practice.
  if (buckets.size > 10_000) prune(now);

  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;

  const remaining = Math.max(0, limit - bucket.count);
  const retryAfterSec = Math.max(0, Math.ceil((bucket.resetAt - now) / 1000));

  return {
    ok: bucket.count <= limit,
    limit,
    remaining,
    resetAt: bucket.resetAt,
    retryAfterSec,
  };
}

/**
 * Best-effort client identifier from proxy headers. Vercel and most proxies set
 * `x-forwarded-for` (client is the first entry). Falls back to `x-real-ip`, then
 * a shared "unknown" bucket so missing headers can't bypass the limit entirely.
 */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
