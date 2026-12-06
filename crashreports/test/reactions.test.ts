import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { inspect } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { REACTION_IDS, REACTION_PAGES, Reactions, reactionRoutes, reactionSeed } from '../src/reactions.ts';
import { AnonymousRateLimiter, limitAddress } from '../src/ratelimit.ts';
import { loadConfig } from '../src/config.ts';
import { makeApp } from './helpers.ts';

const SITE = 'https://mumcord.app';
const DAY = 86_400_000;
const URL_ = '/api/site/reactions';
const seed = reactionSeed;
type Counts = Record<string, number>;

function setup(siteOrigins?: string[]) {
  let clock = 1_000_000;
  const ctx = makeApp(siteOrigins ? { siteOrigins } : {}, { now: () => clock });
  /** POST a body (an object, or a raw string) as a page of the site would. */
  const send = (body: unknown, ip = '203.0.113.7', headers: Record<string, string> = {}) =>
    ctx.app.request(URL_, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: SITE, 'x-test-ip': ip, ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
  const react = (page: string, id: string, on?: boolean, ip?: string) => send({ page, id, ...(on === undefined ? {} : { on }) }, ip);
  const counts = async (page?: string) => (await (await ctx.app.request(page ? `${URL_}?page=${page}` : URL_)).json()) as Counts;
  const rows = () =>
    (ctx.store.db.prepare('SELECT page, id, count FROM site_reactions ORDER BY page, id').all() as { page: string; id: string; count: number }[]).map((r) => ({ ...r }));
  return { ...ctx, send, react, counts, rows, tick: (ms: number) => (clock += ms) };
}

test('every page has a total for every id, and it starts at its seed', async () => {
  const { app, counts, rows } = setup();
  const res = await app.request(`${URL_}?page=download`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const download = (await res.json()) as Counts;
  assert.deepEqual(Object.keys(download), [...REACTION_IDS]);
  for (const id of REACTION_IDS) assert.equal(download[id], seed('download', id));
  // without a page it is the home page
  assert.deepEqual(await counts(), await counts('home'));
  assert.notDeepEqual(await counts('home'), download);
  // reading stores nothing
  assert.deepEqual(rows(), []);
});

test('seeds: 4 to 30, fixed, different for the chips of one page', () => {
  for (const page of REACTION_PAGES) {
    const seeds = REACTION_IDS.map((id) => seed(page, id));
    for (const s of seeds) assert.ok(Number.isInteger(s) && s >= 4 && s <= 30, `${page}: ${s}`);
    assert.equal(new Set(seeds).size, REACTION_IDS.length, `${page} has two ids with the same seed`);
  }
  // the pages do not all start alike
  assert.ok(new Set(REACTION_PAGES.map((page) => seed(page, 'heart'))).size > 8);
  // pinned: a change of the formula would move every total on the site
  assert.deepEqual([seed('home', 'fire'), seed('home', 'joy'), seed('home', 'heart'), seed('download', 'disk')], [23, 30, 10, 8]);
});

test('a POST adds one on that page only and returns the page\'s totals; the database holds the clicks', async () => {
  const { react, counts, rows } = setup();
  const res = await react('download', 'rocket');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const after = (await res.json()) as Counts;
  assert.equal(after.rocket, seed('download', 'rocket') + 1);
  assert.equal(after.heart, seed('download', 'heart'));
  await react('download', 'rocket', true, '203.0.113.8');
  await react('roadmap', 'rocket', true, '203.0.113.8');
  assert.equal((await counts('download')).rocket, seed('download', 'rocket') + 2);
  assert.equal((await counts('roadmap')).rocket, seed('roadmap', 'rocket') + 1);
  assert.equal((await counts('plugins')).rocket, seed('plugins', 'rocket'));
  assert.deepEqual(rows(), [
    { page: 'download', id: 'rocket', count: 2 },
    { page: 'roadmap', id: 'rocket', count: 1 },
  ]);
});

test('the first version\'s body still works: no page means the home page, no `on` means adding', async () => {
  const { send, counts } = setup();
  const res = await send({ id: 'fire' });
  assert.equal(res.status, 200);
  assert.equal(((await res.json()) as Counts).fire, seed('home', 'fire') + 1);
  assert.equal((await counts('home')).fire, seed('home', 'fire') + 1);
});

test('totals live in the database and survive a restart', () => {
  const db = new DatabaseSync(':memory:');
  const first = new Reactions(db);
  first.add('games', 'trophy');
  first.add('games', 'trophy');
  assert.equal(new Reactions(db).counts('games').trophy, seed('games', 'trophy') + 2);
});

test('the first version\'s table (home page only) is carried over', () => {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE site_reactions (id TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0);
    INSERT INTO site_reactions (id, count) VALUES ('fire', 5), ('heart', 2)`);
  const reactions = new Reactions(db);
  assert.equal(reactions.counts('home').fire, seed('home', 'fire') + 5);
  assert.equal(reactions.counts('home').heart, seed('home', 'heart') + 2);
  assert.equal(reactions.counts('download').heart, seed('download', 'heart'));
  const tables = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all() as { name: string }[]).map((t) => t.name);
  assert.deepEqual(tables, ['site_reactions']);
  // and a second start leaves it alone
  assert.equal(new Reactions(db).counts('home').fire, seed('home', 'fire') + 5);
});

test('taking a reaction back takes one off the total', async () => {
  const { react, counts, rows } = setup();
  await react('themes', 'moon', true, '203.0.113.1');
  await react('themes', 'moon', true, '203.0.113.2');
  const res = await react('themes', 'moon', false, '203.0.113.1');
  assert.equal(res.status, 200);
  assert.equal(((await res.json()) as Counts).moon, seed('themes', 'moon') + 1);
  assert.equal((await counts('themes')).moon, seed('themes', 'moon') + 1);
  assert.deepEqual(rows(), [{ page: 'themes', id: 'moon', count: 1 }]);
});

test('a total never goes below its seed', async () => {
  const { react, counts, rows } = setup();
  // nothing was added: taking back changes nothing and creates no row
  const untouched = await react('mumbot', 'robot', false, '203.0.113.1');
  assert.equal(untouched.status, 200);
  assert.equal(((await untouched.json()) as Counts).robot, seed('mumbot', 'robot'));
  assert.deepEqual(rows(), []);
  // one click added, many clients take one back: it stops at the seed
  await react('mumbot', 'robot', true, '203.0.113.2');
  for (let i = 3; i < 9; i++) assert.equal((await react('mumbot', 'robot', false, `203.0.113.${i}`)).status, 200);
  assert.equal((await counts('mumbot')).robot, seed('mumbot', 'robot'));
  assert.deepEqual(rows(), [{ page: 'mumbot', id: 'robot', count: 0 }]);
});

test('unknown pages, ids and broken bodies are refused and change nothing', async () => {
  const { app, send, react, rows } = setup();
  for (const id of ['unicorn', '🔥', '', 'FIRE', 'constructor', null, 1, ['fire']]) {
    assert.equal((await send({ page: 'home', id })).status, 400, `id ${JSON.stringify(id)}`);
  }
  for (const page of ['nope', '', 'Home', 'home/../x', '__proto__', null, 1, ['home']]) {
    assert.equal((await send({ page, id: 'fire' })).status, 400, `page ${JSON.stringify(page)}`);
  }
  for (const on of ['false', 0, null, 'off']) assert.equal((await send({ page: 'home', id: 'fire', on })).status, 400, `on ${JSON.stringify(on)}`);
  for (const body of ['{"nope":"fire"}', '{not json', 'null', '5', '[]', '"fire"']) assert.equal((await send(body)).status, 400, body);
  assert.equal((await send(`{"id":"fire","pad":"${'x'.repeat(200)}"}`)).status, 413);
  for (const q of ['nope', '', 'home%2F..', '__proto__']) assert.equal((await app.request(`${URL_}?page=${q}`)).status, 400, `GET ${q}`);
  assert.deepEqual(rows(), []);
  // refused requests do not use up the three changes
  for (const id of ['fire', 'joy', 'heart']) assert.equal((await react('home', id)).status, 200);
});

test('three changes per client and page in 24 hours, adding and taking back alike; the fourth gets 429 with the totals', async () => {
  const { react, counts, tick } = setup();
  assert.equal((await react('home', 'fire')).status, 200);
  assert.equal((await react('home', 'fire', false)).status, 200);
  assert.equal((await react('home', 'joy')).status, 200);
  tick(DAY - 60_000);
  const expected = { ...(await counts('home')) };
  assert.equal(expected.fire, seed('home', 'fire'));
  assert.equal(expected.joy, seed('home', 'joy') + 1);
  for (const on of [true, false]) {
    const fourth = await react('home', 'joy', on);
    assert.equal(fourth.status, 429);
    assert.equal(fourth.headers.get('retry-after'), '60');
    assert.deepEqual(await fourth.json(), expected);
  }
  assert.deepEqual(await counts('home'), expected);
  // another client is not affected
  const other = await react('home', 'joy', true, '198.51.100.4');
  assert.equal(other.status, 200);
  assert.equal(((await other.json()) as Counts).joy, seed('home', 'joy') + 2);
});

test('the limit is per page: a client with no changes left on one page still has three on the next', async () => {
  const { react } = setup();
  for (const id of ['fire', 'joy', 'heart']) assert.equal((await react('home', id)).status, 200);
  assert.equal((await react('home', 'fire')).status, 429);
  for (const id of ['disk', 'rocket', 'heart']) assert.equal((await react('download', id)).status, 200);
  assert.equal((await react('download', 'disk', false)).status, 429);
  assert.equal((await react('home', 'fire')).status, 429);
  assert.equal((await react('themes', 'moon')).status, 200);
});

test('the limit is over after 24 hours', async () => {
  const { react, tick } = setup();
  for (let i = 0; i < 3; i++) assert.equal((await react('home', 'heart')).status, 200);
  assert.equal((await react('home', 'heart')).status, 429);
  tick(DAY);
  const again = await react('home', 'heart');
  assert.equal(again.status, 200);
  assert.equal(((await again.json()) as Counts).heart, seed('home', 'heart') + 4);
});

test('limit entries are dropped after 24 hours', () => {
  let clock = 0;
  const limiter = new AnonymousRateLimiter(3, DAY, () => clock);
  limiter.check('203.0.113.7', 'home');
  limiter.check('203.0.113.7', 'home');
  assert.equal(limiter.size, 1);
  clock += DAY / 2;
  limiter.check('203.0.113.7', 'download');
  limiter.check('198.51.100.4', 'home');
  assert.equal(limiter.size, 3);
  clock += DAY / 2;
  limiter.sweep();
  assert.equal(limiter.size, 2);
  clock += DAY / 2;
  limiter.sweep();
  assert.equal(limiter.size, 0);
});

test('the limiter and the database hold no address, only a keyed hash per client and page', async () => {
  const addresses = ['203.0.113.7', '2001:db8:aa:bb:1:2:3:4'];
  const db = new DatabaseSync(':memory:');
  const reactions = new Reactions(db, () => 0);
  const app = reactionRoutes(reactions, { origins: [SITE], clientIp: (c) => c.req.header('x-test-ip') ?? 'ip' });
  for (const ip of addresses) {
    for (const body of ['{"page":"home","id":"fire"}', '{"page":"download","id":"disk"}', '{"page":"download","id":"disk","on":false}']) {
      const res = await app.request('/', { method: 'POST', headers: { 'content-type': 'application/json', origin: SITE, 'x-test-ip': ip }, body });
      assert.equal(res.status, 200);
    }
  }
  const memory = inspect(reactions, { depth: null, showHidden: true, maxArrayLength: null, maxStringLength: null });
  const tables = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all() as { name: string }[]).map((t) => t.name);
  const disk = JSON.stringify(tables.map((t) => db.prepare(`SELECT * FROM ${t}`).all()));
  assert.deepEqual(tables, ['site_reactions']);
  assert.equal(disk, '[[{"page":"home","id":"fire","count":2},{"page":"download","id":"disk","count":0}]]');
  for (const needle of [...addresses, '203.0.113', '2001:db8', 'aa:bb']) {
    assert.ok(!memory.includes(needle), `memory holds ${needle}`);
    assert.ok(!disk.includes(needle), `database holds ${needle}`);
  }
  // what is held: one opaque 256-bit key per client and page
  const keys = [...(reactions as unknown as { limiter: { hits: Map<string, unknown> } }).limiter.hits.keys()];
  assert.equal(keys.length, 4);
  for (const k of keys) assert.match(k, /^[A-Za-z0-9_-]{43}$/);
});

test('the hash secret is random per process: the same address gives another key', () => {
  const keyOf = (l: AnonymousRateLimiter) => [...(l as unknown as { hits: Map<string, unknown> }).hits.keys()][0];
  const a = new AnonymousRateLimiter(3, DAY);
  const b = new AnonymousRateLimiter(3, DAY);
  a.check('203.0.113.7', 'home');
  b.check('203.0.113.7', 'home');
  assert.notEqual(keyOf(a), keyOf(b));
});

test('IPv6 clients are limited by their /64, IPv4-mapped addresses as IPv4', async () => {
  assert.equal(limitAddress('203.0.113.7'), '203.0.113.7');
  assert.equal(limitAddress('2001:db8:aa:bb:1:2:3:4'), '2001:db8:aa:bb::/64');
  assert.equal(limitAddress('2001:0DB8:00aa:00bb::1'), '2001:db8:aa:bb::/64');
  assert.equal(limitAddress('2001:db8::1'), '2001:db8:0:0::/64');
  assert.equal(limitAddress('::1'), '0:0:0:0::/64');
  assert.equal(limitAddress('[2001:db8:aa:bb::1]'), '2001:db8:aa:bb::/64');
  assert.equal(limitAddress('fe80::1%eth0'), 'fe80:0:0:0::/64');
  assert.equal(limitAddress('::ffff:203.0.113.7'), '203.0.113.7');
  assert.equal(limitAddress('::ffff:cb00:7107'), '203.0.113.7');
  assert.equal(limitAddress('64:ff9b::203.0.113.7'), '64:ff9b:0:0::/64');
  assert.equal(limitAddress('unknown'), 'unknown');

  const { react } = setup();
  for (const host of [':1', ':2', 'ffff:ffff:ffff:ffff']) assert.equal((await react('home', 'joy', true, `2001:db8:aa:bb:${host}`)).status, 200);
  assert.equal((await react('home', 'joy', true, '2001:db8:aa:bb:9::9')).status, 429);
  assert.equal((await react('home', 'joy', true, '2001:db8:aa:bc::1')).status, 200);
  for (let i = 0; i < 3; i++) assert.equal((await react('home', 'joy', true, i % 2 ? '::ffff:192.0.2.9' : '192.0.2.9')).status, 200);
  assert.equal((await react('home', 'joy', true, '192.0.2.9')).status, 429);
});

test('a full limiter refuses new clients instead of growing', () => {
  const limiter = new AnonymousRateLimiter(3, DAY, () => 0, 2);
  assert.equal(limiter.check('192.0.2.1', 'home'), 0);
  assert.equal(limiter.check('192.0.2.2', 'home'), 0);
  assert.equal(limiter.check('192.0.2.3', 'home'), 86_400);
  assert.equal(limiter.check('192.0.2.1', 'download'), 86_400);
  assert.equal(limiter.check('192.0.2.1', 'home'), 0);
  assert.equal(limiter.size, 2);
});

test('CORS: the preflight and the answers name the website, nothing else', async () => {
  const { app, react } = setup();
  const pre = await app.request(URL_, {
    method: 'OPTIONS',
    headers: { origin: SITE, 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type' },
  });
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('access-control-allow-origin'), SITE);
  assert.equal(pre.headers.get('access-control-allow-methods'), 'GET, POST');
  assert.equal(pre.headers.get('access-control-allow-headers'), 'Content-Type');
  assert.equal(pre.headers.get('access-control-allow-credentials'), null);
  assert.match(pre.headers.get('vary') ?? '', /Origin/);

  const get = await app.request(`${URL_}?page=home`, { headers: { origin: SITE } });
  assert.equal(get.status, 200);
  assert.equal(get.headers.get('access-control-allow-origin'), SITE);
  const posted = await react('home', 'fire');
  assert.equal(posted.headers.get('access-control-allow-origin'), SITE);
  // 429 is readable by the page too
  await react('home', 'fire');
  await react('home', 'fire');
  const limited = await react('home', 'fire');
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get('access-control-allow-origin'), SITE);
});

test('other origins are refused: preflight, read and change', async () => {
  const { app, send, rows } = setup();
  const body = { page: 'home', id: 'fire' };
  for (const origin of ['https://evil.example', 'http://mumcord.app', 'https://mumcord.app.evil.example', 'null', 'http://localhost:4321']) {
    for (const method of ['OPTIONS', 'GET']) {
      const res = await app.request(`${URL_}?page=home`, { method, headers: { origin, 'access-control-request-method': 'POST' } });
      assert.equal(res.status, 403, `${method} from ${origin}`);
      assert.equal(res.headers.get('access-control-allow-origin'), null);
    }
    for (const on of [true, false]) {
      const res = await send({ ...body, on }, '203.0.113.7', { origin });
      assert.equal(res.status, 403, `POST from ${origin}`);
      assert.equal(res.headers.get('access-control-allow-origin'), null);
    }
  }
  // no Origin at all (not a browser page of the site) cannot change anything either
  const bare = await app.request(URL_, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  assert.equal(bare.status, 403);
  // what a plain HTML form or a "simple" cross-site request can send is not accepted
  for (const type of ['text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data; boundary=x']) {
    assert.equal((await send(body, '203.0.113.7', { 'content-type': type })).status, 415, type);
  }
  assert.deepEqual(rows(), []);
});

test('SITE_ORIGINS adds the dev server', async () => {
  assert.deepEqual(loadConfig({}).siteOrigins, [SITE]);
  const siteOrigins = loadConfig({ SITE_ORIGINS: 'https://mumcord.app, http://localhost:4321/' }).siteOrigins;
  assert.deepEqual(siteOrigins, [SITE, 'http://localhost:4321']);
  const { send } = setup(siteOrigins);
  const res = await send({ page: 'home', id: 'joy' }, '203.0.113.7', { origin: 'http://localhost:4321' });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:4321');
  assert.equal((await send({ page: 'home', id: 'joy' }, '203.0.113.7', { origin: 'http://localhost:4322' })).status, 403);
});

test('the release feed next to it is unaffected', async () => {
  const { app } = setup();
  assert.equal((await app.request('/api/site/releases')).status, 404); // no feed configured in this app
  assert.equal((await app.request('/api/site/reactions/more')).status, 404);
});

// The allowlists mirror the website in the same repository; these two keep them from drifting.
const site = (rel: string) => new URL(`../../${rel}`, import.meta.url);

test('the pages are the website\'s page ids', { skip: !existsSync(site('src/i18n/index.ts')) }, () => {
  const union = /export type PageId =([^;]+);/.exec(readFileSync(site('src/i18n/index.ts'), 'utf8'));
  assert.ok(union, 'PageId not found in src/i18n/index.ts');
  const pageIds = [...union[1].matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...REACTION_PAGES].sort(), pageIds.sort());
});

test('every emoji the website maps to an id is counted here', { skip: !existsSync(site('src/scripts/play.ts')) }, () => {
  const table = /const REACTION_IDS[^=]*=\s*\{([^}]+)\}/.exec(readFileSync(site('src/scripts/play.ts'), 'utf8'));
  assert.ok(table, 'REACTION_IDS not found in src/scripts/play.ts');
  const ids = [...table[1].matchAll(/:\s*"([a-z]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 23);
  assert.deepEqual([...new Set(ids)].sort(), [...REACTION_IDS].sort());
});
