// Rate limit a finestra scorrevole, in memoria. Protegge da raffiche accidentali o abusi per istanza serverless.
// Non sostituisce un limite condiviso (es. Vercel WAF o KV): vedi README, sezione sicurezza.
type Bucket = number[];

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 5000;

export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number };

export function checkRateLimit(key: string, limit: number, windowMs: number, now = Date.now()): RateLimitResult {
  const recent = (buckets.get(key) ?? []).filter((time) => now - time < windowMs);

  if (recent.length >= limit) {
    buckets.set(key, recent);
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000)) };
  }

  recent.push(now);
  buckets.set(key, recent);

  if (buckets.size > MAX_KEYS) {
    for (const [storedKey, times] of buckets) {
      if (!times.some((time) => now - time < windowMs)) buckets.delete(storedKey);
    }
  }

  return { allowed: true };
}

export function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

export function resetRateLimits() {
  buckets.clear();
}
