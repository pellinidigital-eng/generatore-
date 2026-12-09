import test from "node:test";
import assert from "node:assert/strict";
import { checkRateLimit, resetRateLimits } from "../lib/rate-limit.ts";

test("rate limit blocks after the limit and recovers after the window", () => {
  resetRateLimits();
  const t0 = 1_000_000;
  for (let i = 0; i < 3; i++) assert.equal(checkRateLimit("k", 3, 60_000, t0 + i).allowed, true);
  const blocked = checkRateLimit("k", 3, 60_000, t0 + 10);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1 && blocked.retryAfterSeconds <= 60);
  assert.equal(checkRateLimit("other", 3, 60_000, t0 + 10).allowed, true);
  assert.equal(checkRateLimit("k", 3, 60_000, t0 + 61_000).allowed, true);
});
