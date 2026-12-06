import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inspect } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { Reactions, reactionRoutes } from '../src/reactions.ts';
import { AnonymousRateLimiter, limitAddress } from '../src/ratelimit.ts';
import { loadConfig } from '../src/config.ts';
import { makeApp } from './helpers.ts';

const SITE = 'https://mumcord.app';
const DAY = 86_400_000;
const URL_ = '/api/site/reactions';

function setup(siteOrigins?: string[]) {
  let clock = 1_000_000;
  const ctx = makeApp(siteOrigins ? { siteOrigins } : {}, { now: () => clock });
  const react = (id: unknown, ip = '203.0.113.7', headers: Record<string, string> = {}) =>
    ctx.app.request(URL_, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: SITE, 'x-test-ip': ip, ...headers },
      body: typeof id === 'string' && id.startsWith('{') ? id : JSON.stringify({ id }),
    });
  const counts = async () => (await (await ctx.app.request(URL_)).json()) as Record<string, number>;
  return { ...ctx, react, counts, tick: (ms: number) => (clock += ms) };
}

test('counts start at zero, a POST adds one and returns the new counts', async () => {
  const { app, react, counts } = setup();
  const empty = await app.request(URL_);
  assert.equal(empty.status, 200);
  assert.equal(empty.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await empty.json(), { fire: 0, joy: 0, heart: 0 });

  const res = await react('fire');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await res.json(), { fire: 1, joy: 0, heart: 0 });
  assert.deepEqual(await (await react('heart')).json(), { fire: 1, joy: 0, heart: 1 });
  assert.deepEqual(await (await react('fire', '203.0.113.8')).json(), { fire: 2, joy: 0, heart: 1 });
  assert.deepEqual(await counts(), { fire: 2, joy: 0, heart: 1 });
});

test('counts live in the database and survive a restart', () => {
  const db = new DatabaseSync(':memory:');
  const first = new Reactions(db);
  first.add('joy');
  first.add('joy');
  assert.deepEqual(new Reactions(db).counts(), { fire: 0, joy: 2, heart: 0 });
});

test('unknown ids and broken bodies are refused and count nothing', async () => {
  const { react, counts } = setup();
  for (const id of ['rocket', '🔥', '', 'FIRE', 'constructor', null, 1, ['fire']]) {
    const res = await react(id);
    assert.equal(res.status, 400, `id ${JSON.stringify(id)}`);
  }
  assert.equal((await react('{"nope":"fire"}')).status, 400);
  assert.equal((await react('{not json')).status, 400);
  assert.equal((await react(`{"id":"fire","pad":"${'x'.repeat(200)}"}`)).status, 413);
  assert.deepEqual(await counts(), { fire: 0, joy: 0, heart: 0 });
  // refused requests do not use up the three reactions
  for (const id of ['fire', 'joy', 'heart']) assert.equal((await react(id)).status, 200);
});

test('three reactions per client in 24 hours, the fourth gets 429 with the current counts', async () => {
  const { react, tick } = setup();
  for (const id of ['fire', 'joy', 'heart']) assert.equal((await react(id)).status, 200);
  tick(DAY - 60_000);
  const fourth = await react('fire');
  assert.equal(fourth.status, 429);
  assert.equal(fourth.headers.get('retry-after'), '60');
  assert.deepEqual(await fourth.json(), { fire: 1, joy: 1, heart: 1 });
  // another client is not affected
  const other = await react('fire', '198.51.100.4');
  assert.equal(other.status, 200);
  assert.deepEqual(await other.json(), { fire: 2, joy: 1, heart: 1 });
});

test('the limit is over after 24 hours', async () => {
  const { react, tick } = setup();
  for (let i = 0; i < 3; i++) assert.equal((await react('heart')).status, 200);
  assert.equal((await react('heart')).status, 429);
  tick(DAY);
  const again = await react('heart');
  assert.equal(again.status, 200);
  assert.deepEqual(await again.json(), { fire: 0, joy: 0, heart: 4 });
});

test('limit entries are dropped after 24 hours', () => {
  let clock = 0;
  const limiter = new AnonymousRateLimiter(3, DAY, () => clock);
  limiter.check('203.0.113.7');
  clock += DAY / 2;
  limiter.check('198.51.100.4');
  assert.equal(limiter.size, 2);
  clock += DAY / 2;
  limiter.sweep();
  assert.equal(limiter.size, 1);
  clock += DAY / 2;
  limiter.sweep();
  assert.equal(limiter.size, 0);
});

test('the limiter and the database hold no address, only a keyed hash', async () => {
  const addresses = ['203.0.113.7', '2001:db8:aa:bb:1:2:3:4'];
  const db = new DatabaseSync(':memory:');
  const reactions = new Reactions(db, () => 0);
  const app = reactionRoutes(reactions, { origins: [SITE], clientIp: (c) => c.req.header('x-test-ip') ?? 'ip' });
  for (const ip of addresses) {
    const res = await app.request('/', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: SITE, 'x-test-ip': ip },
      body: '{"id":"fire"}',
    });
    assert.equal(res.status, 200);
  }
  const memory = inspect(reactions, { depth: null, showHidden: true, maxArrayLength: null, maxStringLength: null });
  const tables = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all() as { name: string }[]).map((t) => t.name);
  const disk = JSON.stringify(tables.map((t) => db.prepare(`SELECT * FROM ${t}`).all()));
  assert.deepEqual(tables, ['site_reactions']);
  assert.equal(disk, '[[{"id":"fire","count":2}]]');
  for (const needle of [...addresses, '203.0.113', '2001:db8', 'aa:bb']) {
    assert.ok(!memory.includes(needle), `memory holds ${needle}`);
    assert.ok(!disk.includes(needle), `database holds ${needle}`);
  }
  // what is held: one opaque 256-bit key per client
  const keys = [...(reactions as unknown as { limiter: { hits: Map<string, unknown> } }).limiter.hits.keys()];
  assert.equal(keys.length, 2);
  for (const k of keys) assert.match(k, /^[A-Za-z0-9_-]{43}$/);
});

test('the hash secret is random per process: the same address gives another key', () => {
  const keyOf = (l: AnonymousRateLimiter) => [...(l as unknown as { hits: Map<string, unknown> }).hits.keys()][0];
  const a = new AnonymousRateLimiter(3, DAY);
  const b = new AnonymousRateLimiter(3, DAY);
  a.check('203.0.113.7');
  b.check('203.0.113.7');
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
  for (const host of [':1', ':2', 'ffff:ffff:ffff:ffff']) assert.equal((await react('joy', `2001:db8:aa:bb:${host}`)).status, 200);
  assert.equal((await react('joy', '2001:db8:aa:bb:9::9')).status, 429);
  assert.equal((await react('joy', '2001:db8:aa:bc::1')).status, 200);
  for (let i = 0; i < 3; i++) assert.equal((await react('joy', i % 2 ? '::ffff:192.0.2.9' : '192.0.2.9')).status, 200);
  assert.equal((await react('joy', '192.0.2.9')).status, 429);
});

test('a full limiter refuses new clients instead of growing', () => {
  const limiter = new AnonymousRateLimiter(3, DAY, () => 0, 2);
  assert.equal(limiter.check('192.0.2.1'), 0);
  assert.equal(limiter.check('192.0.2.2'), 0);
  assert.equal(limiter.check('192.0.2.3'), 86_400);
  assert.equal(limiter.check('192.0.2.1'), 0);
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

  const get = await app.request(URL_, { headers: { origin: SITE } });
  assert.equal(get.status, 200);
  assert.equal(get.headers.get('access-control-allow-origin'), SITE);
  const posted = await react('fire');
  assert.equal(posted.headers.get('access-control-allow-origin'), SITE);
  // 429 is readable by the page too
  await react('fire');
  await react('fire');
  const limited = await react('fire');
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get('access-control-allow-origin'), SITE);
});

test('other origins are refused: preflight, read and count', async () => {
  const { app, react, counts } = setup();
  for (const origin of ['https://evil.example', 'http://mumcord.app', 'https://mumcord.app.evil.example', 'null', 'http://localhost:4321']) {
    for (const method of ['OPTIONS', 'GET']) {
      const res = await app.request(URL_, { method, headers: { origin, 'access-control-request-method': 'POST' } });
      assert.equal(res.status, 403, `${method} from ${origin}`);
      assert.equal(res.headers.get('access-control-allow-origin'), null);
    }
    const res = await react('fire', '203.0.113.7', { origin });
    assert.equal(res.status, 403, `POST from ${origin}`);
    assert.equal(res.headers.get('access-control-allow-origin'), null);
  }
  // no Origin at all (not a browser page of the site) cannot count either
  const bare = await app.request(URL_, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"id":"fire"}' });
  assert.equal(bare.status, 403);
  // what a plain HTML form or a "simple" cross-site request can send is not accepted
  for (const type of ['text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data; boundary=x']) {
    assert.equal((await react('fire', '203.0.113.7', { 'content-type': type })).status, 415, type);
  }
  assert.deepEqual(await counts(), { fire: 0, joy: 0, heart: 0 });
});

test('SITE_ORIGINS adds the dev server', async () => {
  assert.deepEqual(loadConfig({}).siteOrigins, [SITE]);
  const siteOrigins = loadConfig({ SITE_ORIGINS: 'https://mumcord.app, http://localhost:4321/' }).siteOrigins;
  assert.deepEqual(siteOrigins, [SITE, 'http://localhost:4321']);
  const { react } = setup(siteOrigins);
  const res = await react('joy', '203.0.113.7', { origin: 'http://localhost:4321' });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:4321');
  assert.equal((await react('joy', '203.0.113.7', { origin: 'http://localhost:4322' })).status, 403);
});

test('the release feed next to it is unaffected', async () => {
  const { app } = setup();
  assert.equal((await app.request('/api/site/releases')).status, 404); // no feed configured in this app
  assert.equal((await app.request('/api/site/reactions/more')).status, 404);
});
