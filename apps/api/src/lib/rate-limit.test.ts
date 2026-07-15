import { describe, expect, test } from "bun:test";
import { rateLimit } from "./rate-limit";

describe("rateLimit", () => {
  test("allows under limit then blocks", () => {
    const key = `t-${crypto.randomUUID()}`;
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    const blocked = rateLimit(key, 2, 60_000);
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });
});
