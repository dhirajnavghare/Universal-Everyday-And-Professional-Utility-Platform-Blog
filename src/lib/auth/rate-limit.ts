interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const fresh: Bucket = { count: 1, resetAt: now + windowMs };
    buckets.set(key, fresh);
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) {
        if (v.resetAt <= now) buckets.delete(k);
      }
    }
    return { allowed: true, remaining: maxRequests - 1, resetAt: fresh.resetAt };
  }
  if (existing.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }
  existing.count += 1;
  return { allowed: true, remaining: maxRequests - existing.count, resetAt: existing.resetAt };
}

export function clearRateLimitsForTests(): void {
  buckets.clear();
}

export function getClientRateKey(req: Request, scope: string): string {
  // Prefer platform-set single-value headers over spoofable multi-hop X-Forwarded-For left-most entries
  const realIp =
    req.headers.get("cf-connecting-ip")?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    "local";
  return `${scope}:${realIp.slice(0, 64)}`;
}

/**
 * Defense-in-depth rate limit combining client-scoped key and a global scope cap
 * so X-Forwarded-For spoofing cannot bypass brute-force throttling.
 */
export function checkCompositeRateLimit(
  req: Request,
  scope: string,
  perClientMax: number,
  globalMax: number,
  windowMs: number
): { allowed: boolean } {
  const clientOk = checkRateLimit(getClientRateKey(req, scope), perClientMax, windowMs).allowed;
  const globalOk = checkRateLimit(`${scope}:__global__`, globalMax, windowMs).allowed;
  return { allowed: clientOk && globalOk };
}
