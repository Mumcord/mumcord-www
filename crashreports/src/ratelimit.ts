import { createHmac, randomBytes } from 'node:crypto';
import { isIP } from 'node:net';

/** Fixed-window, in-memory rate limiter keyed by an opaque string (the client IP; never persisted). */
export class RateLimiter {
  private hits = new Map<string, { windowStart: number; count: number }>();
  private limit: number;
  private windowMs: number;
  private now: () => number;
  private maxKeys: number;

  /** `maxKeys` caps how many clients are tracked at once; when full, new clients are refused until entries expire. */
  constructor(limit: number, windowMs = 60_000, now: () => number = Date.now, maxKeys = Infinity) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.now = now;
    this.maxKeys = maxKeys;
  }

  /** Returns 0 when allowed, otherwise the seconds until the window resets. */
  check(key: string): number {
    const t = this.now();
    if (this.hits.size > 10_000) this.sweep(t);
    const e = this.hits.get(key);
    if (!e || t - e.windowStart >= this.windowMs) {
      if (!e && this.hits.size >= this.maxKeys) return Math.ceil(this.windowMs / 1000);
      this.hits.set(key, { windowStart: t, count: 1 });
      return 0;
    }
    if (e.count >= this.limit) return Math.ceil((e.windowStart + this.windowMs - t) / 1000);
    e.count++;
    return 0;
  }

  /** Drops every entry whose window is over. */
  sweep(t = this.now()): void {
    for (const [k, e] of this.hits) if (t - e.windowStart >= this.windowMs) this.hits.delete(k);
  }

  /** Number of clients currently tracked. */
  get size(): number {
    return this.hits.size;
  }
}

/**
 * The address a client is limited by: IPv4 as it is, IPv6 cut to its /64 (one line gets a whole
 * /64, so single addresses would not limit anything). IPv4-mapped IPv6 counts as the IPv4 address.
 */
export function limitAddress(address: string): string {
  const a = address.trim().replace(/^\[|\]$/g, '').replace(/%.*$/, '').toLowerCase();
  if (isIP(a) !== 6) return a;
  let s = a;
  if (s.includes('.')) {
    // dotted IPv4 tail (::ffff:192.0.2.1) as two groups
    const cut = s.lastIndexOf(':') + 1;
    const [b0, b1, b2, b3] = s.slice(cut).split('.').map(Number);
    s = `${s.slice(0, cut)}${((b0 << 8) | b1).toString(16)}:${((b2 << 8) | b3).toString(16)}`;
  }
  const [head, tail] = s.split('::');
  const h = head ? head.split(':') : [];
  const t = tail ? tail.split(':') : [];
  const gap = tail === undefined ? 0 : 8 - h.length - t.length;
  const g = [...h, ...Array<string>(gap).fill('0'), ...t].map((x) => parseInt(x, 16));
  if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) return `${g[6] >> 8}.${g[6] & 255}.${g[7] >> 8}.${g[7] & 255}`;
  return `${g.slice(0, 4).map((x) => x.toString(16)).join(':')}::/64`;
}

/**
 * Rate limiter that never holds a client address: the key is an HMAC-SHA256 of the address (and
 * of the scope, when one budget per client and scope is wanted) under a random secret. The secret
 * is made when the process starts, lives only in memory and is not written anywhere, so the keys
 * mean nothing outside this process and are gone with it.
 */
export class AnonymousRateLimiter extends RateLimiter {
  private secret = randomBytes(32);

  check(address: string, scope = ''): number {
    return super.check(createHmac('sha256', this.secret).update(`${limitAddress(address)}\n${scope}`).digest('base64url'));
  }
}
