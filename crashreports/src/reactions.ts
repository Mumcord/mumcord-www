// Shared reaction counter for mumcord.app: the chips under pictures and titles show one total per
// page and reaction, the same for every visitor. A click adds one, a second click on the same
// chip takes it back. Which reactions a visitor clicked is remembered by their browser alone;
// this service keeps the totals and nothing about who clicked.
import { createHash } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { AnonymousRateLimiter } from './ratelimit.ts';

/** The site's pages (`PageId` in src/i18n/index.ts of the website). */
export const REACTION_PAGES = [
  'home', 'features', 'games', 'themes', 'roadmap', 'changelog', 'download', 'server', 'mumbot', 'plugins',
  'mumpeer', 'mumquiz', 'mobile', 'share', 'hwcodec', 'protocol', 'bgmatte', 'overlay', 'languages', 'compare', 'imprint', 'privacy',
] as const;

/**
 * Short names of the emoji the chips use (the emoji themselves are in src/scripts/play.ts of the
 * website), and four spares at the end. Append only: the seed of an id depends on its place.
 */
export const REACTION_IDS = [
  'fire', 'joy', 'heart', 'rocket', 'eyes', 'headphones', 'disk', 'crab', 'star', 'sparkles',
  'party', 'trophy', 'brain', 'robot', 'note', 'dice', 'gamepad', 'palette', 'rainbow', 'moon',
  'camera', 'screen', 'lock', 'thumbsup', 'clap', 'mic', 'bolt',
] as const;

export type ReactionPage = (typeof REACTION_PAGES)[number];
export type ReactionId = (typeof REACTION_IDS)[number];
export type ReactionCounts = Record<ReactionId, number>;

/** Changes (adding or taking back) one client may make on one page in 24 hours. */
export const REACTION_CHANGES_PER_DAY = 3;
const DAY_MS = 86_400_000;
/** `{"page":"changelog","id":"headphones","on":false}` is 50 bytes. */
const MAX_BODY = 128;
/** Client-and-page pairs the limit tracks at once; past that new ones are refused, so the memory stays bounded. */
const MAX_LIMIT_KEYS = 100_000;

const SEED_MIN = 4;
const SEED_SPAN = 27;

const isPage = (v: unknown): v is ReactionPage => (REACTION_PAGES as readonly unknown[]).includes(v);
const isReactionId = (v: unknown): v is ReactionId => (REACTION_IDS as readonly unknown[]).includes(v);

/**
 * What a total starts at before anybody clicked: a fixed number from 4 to 30 that follows from
 * the page and the reaction alone, so nothing is configured or stored. A hash of the page picks
 * where the page starts in that range and each id takes its own step from there, which gives the
 * chips of one page different numbers (the first 27 ids never share one).
 */
export function reactionSeed(page: ReactionPage, id: ReactionId): number {
  const start = createHash('sha256').update(page).digest().readUInt32BE(0);
  return SEED_MIN + ((start + 7 * REACTION_IDS.indexOf(id)) % SEED_SPAN);
}

export class Reactions {
  private db: DatabaseSync;
  private limiter: AnonymousRateLimiter;

  constructor(db: DatabaseSync, now: () => number = Date.now) {
    this.db = db;
    this.limiter = new AnonymousRateLimiter(REACTION_CHANGES_PER_DAY, DAY_MS, now, MAX_LIMIT_KEYS);
    // The first version counted the home page only, one row per id: those rows become the home page's.
    const columns = db.prepare('PRAGMA table_info(site_reactions)').all() as { name: string }[];
    const legacy = columns.length > 0 && !columns.some((c) => c.name === 'page');
    if (legacy) db.exec('ALTER TABLE site_reactions RENAME TO site_reactions_v1');
    // `count` is the clicks alone; the seed is added when the totals are read.
    db.exec(`CREATE TABLE IF NOT EXISTS site_reactions (
      page TEXT NOT NULL,
      id TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (page, id)
    )`);
    if (legacy) {
      db.exec(`INSERT INTO site_reactions (page, id, count) SELECT 'home', id, count FROM site_reactions_v1;
        DROP TABLE site_reactions_v1`);
    }
  }

  /** The totals of one page: seed plus clicks, for every id. */
  counts(page: ReactionPage): ReactionCounts {
    const counts = Object.fromEntries(REACTION_IDS.map((id) => [id, reactionSeed(page, id)])) as ReactionCounts;
    const rows = this.db.prepare('SELECT id, count FROM site_reactions WHERE page = ?').all(page) as { id: string; count: number }[];
    for (const row of rows) if (isReactionId(row.id)) counts[row.id] += row.count;
    return counts;
  }

  add(page: ReactionPage, id: ReactionId): ReactionCounts {
    this.db
      .prepare('INSERT INTO site_reactions (page, id, count) VALUES (?, ?, 1) ON CONFLICT(page, id) DO UPDATE SET count = count + 1')
      .run(page, id);
    return this.counts(page);
  }

  /** Takes one click back. Never below zero clicks, so a total cannot fall under its seed. */
  remove(page: ReactionPage, id: ReactionId): ReactionCounts {
    this.db.prepare('UPDATE site_reactions SET count = count - 1 WHERE page = ? AND id = ? AND count > 0').run(page, id);
    return this.counts(page);
  }

  /**
   * 0 when this client may change a reaction on this page now, otherwise the seconds to wait.
   * Address and page are hashed for the lookup; the address is not kept (see AnonymousRateLimiter).
   */
  admit(address: string, page: ReactionPage): number {
    return this.limiter.check(address, page);
  }

  /** Drops the limit entries whose 24 hours are over. */
  sweep(): void {
    this.limiter.sweep();
  }
}

export interface ReactionRouteOptions {
  /** Origins whose pages may read and change reactions (the website, plus the dev server when set). */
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

  // Without `page` it is the home page, as in the first version.
  r.get('/', (c) => {
    const page = c.req.query('page') ?? 'home';
    if (!isPage(page)) return c.json({ error: 'unknown page' }, 400);
    return c.json(reactions.counts(page));
  });

  r.post(
    '/',
    bodyLimit({ maxSize: MAX_BODY, onError: (c) => c.json({ error: 'body too large' }, 413) }),
    async (c) => {
      // A browser names its origin on every POST. JSON is required because a page of another
      // site cannot send it without the preflight above; a plain HTML form cannot send it at all.
      if (c.req.header('origin') === undefined) return refused(c);
      const type = (c.req.header('content-type') ?? '').split(';')[0].trim().toLowerCase();
      if (type !== 'application/json') return c.json({ error: 'content type must be application/json' }, 415);
      let body: { page?: unknown; id?: unknown; on?: unknown };
      try {
        body = ((await c.req.json()) ?? {}) as typeof body;
      } catch {
        return c.json({ error: 'invalid JSON' }, 400);
      }
      const { page = 'home', id, on = true } = body;
      if (!isPage(page)) return c.json({ error: 'unknown page' }, 400);
      if (!isReactionId(id)) return c.json({ error: 'unknown reaction' }, 400);
      if (typeof on !== 'boolean') return c.json({ error: 'on must be true or false' }, 400);
      const wait = reactions.admit(opts.clientIp(c), page);
      if (wait > 0) {
        c.header('Retry-After', String(wait));
        return c.json(reactions.counts(page), 429);
      }
      return c.json(on ? reactions.add(page, id) : reactions.remove(page, id));
    },
  );

  return r;
}
