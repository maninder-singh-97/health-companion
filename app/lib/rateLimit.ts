// In-memory rate limiter. Note: Vercel serverless instances are ephemeral
// and can scale to multiple concurrent instances, so this only limits abuse
// within a single warm instance — it's a defense-in-depth layer on top of
// the auth check, not a hard guarantee. A shared store (e.g. Upstash Redis)
// would be needed for a strict limit across all instances.
const requestLog = new Map<string, number[]>();

export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (requestLog.get(key) || []).filter((t) => now - t < windowMs);

  if (timestamps.length >= limit) {
    requestLog.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  requestLog.set(key, timestamps);
  return true;
}
