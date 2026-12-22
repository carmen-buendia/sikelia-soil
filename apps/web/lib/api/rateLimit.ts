interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterMs?: number;
}

async function sharedRateLimit(opts: {
  key: string;
  max: number;
  windowMs: number;
}): Promise<RateLimitResult | null> {
  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;

  try {
    const response = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", opts.key],
        ["PEXPIRE", opts.key, opts.windowMs, "NX"],
        ["PTTL", opts.key],
      ]),
      cache: "no-store",
    });
    if (!response.ok) return null;

    const results = (await response.json()) as Array<
      { result?: number } | null
    >;
    const count = results[0]?.result;
    const ttl = results[2]?.result;
    if (typeof count !== "number") return null;

    return count <= opts.max
      ? { allowed: true }
      : {
          allowed: false,
          retryAfterMs:
            typeof ttl === "number" && ttl >= 0 ? ttl : opts.windowMs,
        };
  } catch {
    return null;
  }
}

export async function rateLimit(opts: {
  key: string;
  max: number;
  windowMs: number;
  requireShared?: boolean;
}): Promise<RateLimitResult> {
  const shared = await sharedRateLimit(opts);
  if (shared) return shared;
  if (opts.requireShared) {
    throw new Error("Shared rate limiting is required but unavailable");
  }

  const now = Date.now();
  const bucket = buckets.get(opts.key);

  if (buckets.size > 10_000) {
    for (const [key, entry] of buckets) {
      if (now > entry.resetAt) buckets.delete(key);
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
