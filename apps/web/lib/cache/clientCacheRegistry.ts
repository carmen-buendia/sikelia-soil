// apps/web/lib/cache/clientCacheRegistry.ts
"use client";

type Invalidator = () => void;

const invalidators = new Set<Invalidator>();

/**
 * Register a cache invalidator function. Invoked when
 * `invalidateAllClientCaches()` is called.
 */
export function registerCacheInvalidator(fn: Invalidator): () => void {
  invalidators.add(fn);
  return () => {
    invalidators.delete(fn);
  };
}

/**
 * Clear ALL registered client-side module-level caches.
 *
 * Call on:
 *  - /login, /register page mount (prevents user A's data leaking
 *    into user B's session through Next.js client-side routing)
 *  - logout (before redirect)
 *  - after configuring/updating the farm boundary
 *  - after saving/deleting Copernicus credentials
 */
export function invalidateAllClientCaches(): void {
  for (const fn of invalidators) {
    try {
      fn();
    } catch (e) {
      console.warn("[cache] invalidator failed:", e);
    }
  }
}
