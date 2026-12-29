/** Fixed-window limiter held in memory, so limits apply per running container. */
export function createRateLimiter({
  limit,
  windowMs,
  maxKeys = 5000,
}: {
  limit: number;
  windowMs: number;
  maxKeys?: number;
}) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return function check(key: string, now = Date.now()): { allowed: boolean; retryAfter: number } {
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      if (hits.size >= maxKeys) {
        for (const [k, value] of hits) if (value.resetAt <= now) hits.delete(k);
        // Still full of live entries: drop the oldest rather than grow without bound.
        if (hits.size >= maxKeys) hits.delete(hits.keys().next().value!);
      }
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfter: 0 };
    }
    entry.count += 1;
    return { allowed: entry.count <= limit, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
  };
}

/**
 * Picks the address added by the outermost proxy we control. Entries further left are supplied
 * by the client and cannot be trusted. Without a trusted proxy every visitor shares one bucket.
 */
export function clientAddress(forwardedFor: string | null, trustedProxies: number): string {
  const chain = (forwardedFor ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  if (trustedProxies === 0) return 'shared';
  return chain.at(-trustedProxies) ?? 'shared';
}
