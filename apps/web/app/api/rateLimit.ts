// apps/web/lib/api/rateLimit.ts

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterMs?: number;
}

/**
 * Rate limiter en memoria. Suficiente para dev y para una sola instancia.
 * En Vercel serverless multi-worker: cada worker tiene su propio Map →
 * el límite real es N workers × max. Para producción multi-tenant estricta
 * usar Upstash Redis o similar. Para el MVP ya evita abuso trivial.
 */
export function rateLimit(opts: {
  key: string;
  max: number;
  windowMs: number;
}): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(opts.key);

  // Poda periódica para no acumular entradas huérfanas en dev
  if (buckets.size > 10_000) {
    for (const [k, b] of buckets) {
      if (now > b.resetAt) buckets.delete(k);
    }
  }

  if (!bucket || now > bucket.resetAt) {
    buckets.set(opts.key, { count: 1, resetAt: now + opts.windowMs });
    return { allowed: true };
  }

  bucket.count += 1;
  if (bucket.count <= opts.max) return { allowed: true };
  return { allowed: false, retryAfterMs: bucket.resetAt - now };
}
