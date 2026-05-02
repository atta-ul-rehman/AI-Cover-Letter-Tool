import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_SECONDS } from '@/lib/constants';

// ─── In-memory fallback (development) ────────────────────────────────────────

interface Entry {
  count: number;
  resetAt: number;
}

const store = new Map<string, Entry>();

/**
 * Simple in-memory rate limiter for local development.
 * Falls back to this when Upstash env vars are not configured.
 *
 * @param key - Identifier (e.g. IP address)
 * @returns { success: true } if allowed, { success: false } if rate limited
 */
function inMemoryLimit(key: string): { success: boolean } {
  const now = Date.now();
  const windowMs = RATE_LIMIT_WINDOW_SECONDS * 1000;

  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true };
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return { success: false };
  }

  entry.count += 1;
  return { success: true };
}

// ─── Upstash (production) ─────────────────────────────────────────────────────

let upstashRatelimit: ((key: string) => Promise<{ success: boolean }>) | null = null;

/**
 * Lazily initialises the Upstash rate limiter if env vars are present.
 */
async function getUpstashLimiter() {
  if (upstashRatelimit) return upstashRatelimit;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) return null;

  const { Ratelimit } = await import('@upstash/ratelimit');
  const { Redis } = await import('@upstash/redis');

  const redis = new Redis({ url, token });
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(RATE_LIMIT_MAX, `${RATE_LIMIT_WINDOW_SECONDS}s`),
  });

  upstashRatelimit = (key: string) => limiter.limit(key);
  return upstashRatelimit;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Checks whether a request identified by `key` is within the rate limit.
 * Uses Upstash in production, in-memory fallback in development.
 *
 * @param key - Unique identifier, typically an IP address
 * @returns { success: boolean } — false means rate limit exceeded
 */
export async function checkRateLimit(key: string): Promise<{ success: boolean }> {
  const limiter = await getUpstashLimiter();
  if (limiter) return limiter(key);
  return inMemoryLimit(key);
}
