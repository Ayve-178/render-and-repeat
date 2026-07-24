import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { rateLimit, clientKey, buckets } from "./rate-limit";

beforeEach(() => buckets.clear());
afterEach(() => vi.useRealTimers());

describe("rateLimit", () => {
  it("allows requests up to the limit, then blocks", () => {
    const opts = { limit: 3, windowMs: 1000 };
    expect(rateLimit("a", opts).ok).toBe(true);
    expect(rateLimit("a", opts).ok).toBe(true);
    const third = rateLimit("a", opts);
    expect(third.ok).toBe(true);
    expect(third.remaining).toBe(0);
    expect(rateLimit("a", opts).ok).toBe(false); // 4th over the limit of 3
  });

  it("tracks separate keys independently", () => {
    const opts = { limit: 1, windowMs: 1000 };
    expect(rateLimit("a", opts).ok).toBe(true);
    expect(rateLimit("b", opts).ok).toBe(true);
    expect(rateLimit("a", opts).ok).toBe(false);
  });

  it("resets after the window elapses", () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const opts = { limit: 1, windowMs: 1000 };
    expect(rateLimit("a", opts).ok).toBe(true);
    expect(rateLimit("a", opts).ok).toBe(false);

    vi.setSystemTime(1001);
    expect(rateLimit("a", opts).ok).toBe(true);
  });

  it("reports a Retry-After that shrinks as the window elapses", () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const opts = { limit: 1, windowMs: 10_000 };
    expect(rateLimit("a", opts).retryAfterSec).toBe(10);

    vi.setSystemTime(4000);
    expect(rateLimit("a", opts).retryAfterSec).toBe(6);
  });
});

describe("clientKey", () => {
  it("uses the first x-forwarded-for entry", () => {
    const h = new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2" });
    expect(clientKey(h)).toBe("1.1.1.1");
  });

  it("falls back to x-real-ip", () => {
    const h = new Headers({ "x-real-ip": "3.3.3.3" });
    expect(clientKey(h)).toBe("3.3.3.3");
  });

  it("falls back to a shared bucket when no ip headers are present", () => {
    expect(clientKey(new Headers())).toBe("unknown");
  });
});
