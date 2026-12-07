import { describe, expect, it } from 'vitest';
import { KvStore, MemoryStore, checkRate, type KvLike } from '../../src/lib/rate-limit';

const MIN = 60_000;

class FakeKv implements KvLike {
  data = new Map<string, string>();
  ttls = new Map<string, number | undefined>();
  async get(key: string) {
    return this.data.get(key) ?? null;
  }
  async put(key: string, value: string, options?: { expirationTtl?: number }) {
    this.data.set(key, value);
    this.ttls.set(key, options?.expirationTtl);
  }
}

describe.each([
  ['memory', () => new MemoryStore()],
  ['KV', () => new KvStore(new FakeKv())],
])('rate limit with the %s store', (_, makeStore) => {
  it('allows 5 hits in 10 minutes and refuses the 6th', async () => {
    const store = makeStore();
    const results = [];
    for (let i = 0; i < 6; i++) results.push((await checkRate(store, 'ip', i * MIN)).allowed);
    expect(results).toEqual([true, true, true, true, true, false]);
  });

  it('forgets hits older than the window', async () => {
    const store = makeStore();
    for (let i = 0; i < 5; i++) await checkRate(store, 'ip', 0);
    expect((await checkRate(store, 'ip', 10 * MIN)).allowed).toBe(true);
  });
});

describe('KV store', () => {
  it('keeps keys only as long as the window, never under 60 seconds', async () => {
    const kv = new FakeKv();
    await new KvStore(kv).hit('ip', 0, 10 * MIN);
    expect(kv.ttls.get('rate:ip')).toBe(600);
    await new KvStore(kv).hit('ip2', 0, 1000);
    expect(kv.ttls.get('rate:ip2')).toBe(60);
  });

  it('starts over when the stored value is corrupt', async () => {
    const kv = new FakeKv();
    kv.data.set('rate:ip', '{oops');
    expect(await new KvStore(kv).hit('ip', 5, 10 * MIN)).toEqual([5]);
  });
});
