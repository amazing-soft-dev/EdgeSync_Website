/**
 * Fixed-window-per-request rate limiting for the form endpoints: at most `limit` submissions
 * per client within `windowMs` (test list R24: 5 per 10 minutes). The store is pluggable:
 * a KV namespace when one is bound, otherwise memory, which only holds within one Worker
 * instance and is a fallback, not a guarantee.
 */

export interface RateStore {
  /** Records one hit for `key` at `now` and returns the hits inside the window, oldest first. */
  hit(key: string, now: number, windowMs: number): Promise<number[]>;
}

export interface RateDecision {
  allowed: boolean;
  /** Seconds until the oldest hit in the window expires, when not allowed. */
  retryAfter: number;
}

export const LIMIT = 5;
export const WINDOW_MS = 10 * 60 * 1000;

export async function checkRate(
  store: RateStore,
  key: string,
  now: number,
  limit = LIMIT,
  windowMs = WINDOW_MS,
): Promise<RateDecision> {
  const hits = await store.hit(key, now, windowMs);
  if (hits.length <= limit) return { allowed: true, retryAfter: 0 };
  // Rejected hits count too. A new request fits once all but limit - 1 hits have left the
  // window, which happens when hits[length - limit] expires.
  const oldestCounted = hits[hits.length - limit];
  return {
    allowed: false,
    retryAfter: Math.max(1, Math.ceil((oldestCounted + windowMs - now) / 1000)),
  };
}

export class MemoryStore implements RateStore {
  #hits = new Map<string, number[]>();

  async hit(key: string, now: number, windowMs: number): Promise<number[]> {
    const recent = (this.#hits.get(key) ?? []).filter((t) => t > now - windowMs);
    recent.push(now);
    this.#hits.set(key, recent);
    return recent;
  }
}

/** The part of a Workers KV namespace the store uses. */
export interface KvLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export class KvStore implements RateStore {
  constructor(private readonly kv: KvLike) {}

  async hit(key: string, now: number, windowMs: number): Promise<number[]> {
    const name = `rate:${key}`;
    let stored: number[] = [];
    try {
      const parsed: unknown = JSON.parse((await this.kv.get(name)) ?? '[]');
      if (Array.isArray(parsed)) stored = parsed.filter((t): t is number => typeof t === 'number');
    } catch {
      stored = [];
    }
    const recent = stored.filter((t) => t > now - windowMs);
    recent.push(now);
    // KV needs a TTL of at least 60 seconds.
    await this.kv.put(name, JSON.stringify(recent), {
      expirationTtl: Math.max(60, Math.ceil(windowMs / 1000)),
    });
    return recent;
  }
}
