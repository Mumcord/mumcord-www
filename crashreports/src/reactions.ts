// Shared reaction counter for the home page of mumcord.app: three chips, one number each, the
// same for every visitor. A reaction can only be added, never taken back. Which reactions a
// visitor clicked is remembered by their browser alone; this service keeps three numbers and
// nothing about who clicked.
import type { DatabaseSync } from 'node:sqlite';
import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { AnonymousRateLimiter } from './ratelimit.ts';

export const REACTION_IDS = ['fire', 'joy', 'heart'] as const;
export type ReactionId = (typeof REACTION_IDS)[number];
export type ReactionCounts = Record<ReactionId, number>;

/** Reactions one client may add in 24 hours. */
export const REACTIONS_PER_DAY = 3;
const DAY_MS = 86_400_000;
/** `{"id":"heart"}` is 14 bytes. */
const MAX_BODY = 128;
/** Clients the limit tracks at once; past that new clients are refused, so the memory stays bounded. */
const MAX_CLIENTS = 50_000;

const isReactionId = (v: unknown): v is ReactionId => (REACTION_IDS as readonly unknown[]).includes(v);

export class Reactions {
  private db: DatabaseSync;
  private limiter: AnonymousRateLimiter;

  constructor(db: DatabaseSync, now: () => number = Date.now) {
    this.db = db;
    this.limiter = new AnonymousRateLimiter(REACTIONS_PER_DAY, DAY_MS, now, MAX_CLIENTS);
    db.exec(`CREATE TABLE IF NOT EXISTS site_reactions (
      id TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 0
    )`);
  }

  counts(): ReactionCounts {
    const counts: ReactionCounts = { fire: 0, joy: 0, heart: 0 };
    const rows = this.db.prepare('SELECT id, count FROM site_reactions').all() as { id: string; count: number }[];
    for (const row of rows) if (isReactionId(row.id)) counts[row.id] = row.count;
    return counts;
  }

  add(id: ReactionId): ReactionCounts {
    this.db
      .prepare('INSERT INTO site_reactions (id, count) VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET count = count + 1')
      .run(id);
    return this.counts();
  }

  /**
   * 0 when this client may add a reaction now, otherwise the seconds to wait. The address is
   * hashed for the lookup and not kept (see AnonymousRateLimiter).
   */
  admit(address: string): number {
    return this.limiter.check(address);
  }

  /** Drops the limit entries whose 24 hours are over. */
  sweep(): void {
    this.limiter.sweep();
  }
}

export interface ReactionRouteOptions {
  /** Origins whose pages may read and add reactions (the website, plus the dev server when set). */
  origins: string[];
  /** Client address for the limit; used for one lookup, never stored or logged. */
  clientIp: (c: Context) => string;
}

/** GET, POST and the CORS preflight on `/`, mounted under /api/site/reactions. */
export function reactionRoutes(reactions: Reactions, opts: ReactionRouteOptions): Hono {
  const r = new Hono();
  const allowed = new Set(opts.origins);
  const refused = (c: Context) => c.json({ error: 'origin not allowed' }, 403);

  // Only pages of the website may call this from a browser. A request that names another origin
  // is refused, and without the Access-Control header the browser refuses the preflight too.
  r.use('*', async (c, next) => {
    c.header('Vary', 'Origin');
    c.header('Cache-Control', 'no-store');
    const origin = c.req.header('origin');
    if (origin !== undefined) {
      if (!allowed.has(origin)) return refused(c);
      c.header('Access-Control-Allow-Origin', origin);
    }
    await next();
  });

  r.options('/', (c) => {
    c.header('Access-Control-Allow-Methods', 'GET, POST');
    c.header('Access-Control-Allow-Headers', 'Content-Type');
    c.header('Access-Control-Max-Age', '86400');
    return c.body(null, 204);
  });

  r.get('/', (c) => c.json(reactions.counts()));

  r.post(
    '/',
    bodyLimit({ maxSize: MAX_BODY, onError: (c) => c.json({ error: 'body too large' }, 413) }),
    async (c) => {
      // A browser names its origin on every POST. JSON is required because a page of another
      // site cannot send it without the preflight above; a plain HTML form cannot send it at all.
      if (c.req.header('origin') === undefined) return refused(c);
      const type = (c.req.header('content-type') ?? '').split(';')[0].trim().toLowerCase();
      if (type !== 'application/json') return c.json({ error: 'content type must be application/json' }, 415);
      let id: unknown;
      try {
        id = ((await c.req.json()) as { id?: unknown } | null)?.id;
      } catch {
        return c.json({ error: 'invalid JSON' }, 400);
      }
      if (!isReactionId(id)) return c.json({ error: 'unknown reaction' }, 400);
      const wait = reactions.admit(opts.clientIp(c));
      if (wait > 0) {
        c.header('Retry-After', String(wait));
        return c.json(reactions.counts(), 429);
      }
      return c.json(reactions.add(id));
    },
  );

  return r;
}
