/**
 * Absolute site origin, used for sitemap/robots/canonical URLs. Set
 * NEXT_PUBLIC_SITE_URL in the environment once deployed; falls back to localhost
 * for development. Any trailing slash is trimmed so `${SITE_URL}/path` is clean.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");
