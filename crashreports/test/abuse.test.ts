import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adminCookie, makeApp } from './helpers.ts';
import { loadConfig } from '../src/config.ts';
import { hashToken } from '../src/auth.ts';
import { MumbotNotifier } from '../src/mumbot.ts';
import { ABUSE_ID_RE, AbuseReports, abuseCard, newAbuseId, validateAbuseReport } from '../src/abuse.ts';

const quiet = { log() {}, warn() {} };
const csrf = { 'x-crashreports-csrf': '1' };

/** The example of the spec's wire contract (section 5). */
const sampleAbuse = (over: Record<string, unknown> = {}) => ({
  v: 1,
  reason: 'harassment',
  comment: 'Keeps sending this to everyone.',
  email: 'me@example.org',
  server: { host: 'voice.example.org', port: 64738, name: 'Example Voice' },
  channel: 'Lobby',
  target: {
    name: 'SomeUser',
    cert_hash: '0123456789abcdef0123456789abcdef01234567',
    registered: false,
    comment: 'Their profile comment, as plain text',
  },
  message: { text: 'The reported message', sent_at: '2026-12-08T09:58:12Z', chat: 'channel' },
  truncated: false,
  client: { app: 'mumcord-mobile', version: '0.2.0', platform: 'ios', os_version: '18.2' },
  ...over,
});

function postAbuse(app: { request: (p: string, i: RequestInit) => Response | Promise<Response> }, body: unknown, headers: Record<string, string> = {}) {
  return app.request('/api/v1/abuse-reports', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function mumbotFetch() {
  const posts: { message: string }[] = [];
  const fn = (async (_input: string | URL | Request, init?: RequestInit) => {
    posts.push(JSON.parse(String(init?.body)));
    return new Response('{"delivered":true}', { status: 200 });
  }) as typeof fetch;
  return { fn, posts };
}

test('ids are 6 characters of Crockford base32 without I, L, O, U', () => {
  for (let i = 0; i < 500; i++) assert.match(newAbuseId(), ABUSE_ID_RE);
  assert.doesNotMatch('7KQ2XO', ABUSE_ID_RE);
  assert.doesNotMatch('7kq2xd', ABUSE_ID_RE);
});

test('validateAbuseReport takes the spec example and a person report', () => {
  assert.equal(validateAbuseReport(sampleAbuse()).ok, true);
  const person = validateAbuseReport(sampleAbuse({ message: null, comment: null, email: null, channel: null }));
  assert.equal(person.ok, true);
  if (person.ok) assert.equal(person.value.message, null);
  // Optional fields may also be left out.
  const { comment, email, channel, message, ...bare } = sampleAbuse();
  assert.ok(comment && email && channel && message);
  assert.equal(validateAbuseReport({ ...bare, target: { name: 'X', registered: true }, server: { host: '10.0.2.2', port: 1 } }).ok, true);
  // Limits count characters (code points), so 500 emoji fit into the comment.
  assert.equal(validateAbuseReport(sampleAbuse({ comment: '😀'.repeat(500) })).ok, true);
  assert.equal(validateAbuseReport(sampleAbuse({ comment: 'line one\nline two' })).ok, true);
});

test('validateAbuseReport rejects bad input strictly', () => {
  const s = sampleAbuse();
  const cases: [unknown, RegExp][] = [
    [[], /JSON object/],
    [{ ...s, extra: 1 }, /unknown field: extra/],
    [{ ...s, server: { ...s.server, ip: '1.2.3.4' } }, /unknown field: server\.ip/],
    [{ ...s, target: { ...s.target, avatar: 'x' } }, /unknown field: target\.avatar/],
    [{ ...s, message: { ...s.message, id: 3 } }, /unknown field: message\.id/],
    [{ ...s, client: { ...s.client, install_id: 'x' } }, /unknown field: client\.install_id/],
    [{ ...s, v: 2 }, /v must be 1/],
    [{ ...s, reason: 'rude' }, /reason must be one of spam, harassment/],
    [(({ reason, ...r }) => r)(s), /reason is required/],
    [{ ...s, comment: 'x'.repeat(501) }, /comment is longer than 500/],
    [{ ...s, comment: 5 }, /comment must be a string/],
    [{ ...s, comment: 'a\u0000b' }, /comment has control characters/],
    [{ ...s, email: 'two@@example.org' }, /email has an invalid format/],
    [{ ...s, email: 'me @example.org' }, /email has an invalid format/],
    [{ ...s, email: `${'a'.repeat(250)}@x.de` }, /email is longer than 254/],
    [{ ...s, server: { ...s.server, port: 0 } }, /server\.port must be an integer/],
    [{ ...s, server: { ...s.server, port: '64738' } }, /server\.port must be an integer/],
    [{ ...s, server: { ...s.server, host: '' } }, /server\.host must not be empty/],
    [{ ...s, server: { ...s.server, host: 'a b' } }, /server\.host has an invalid format/],
    [{ ...s, server: null }, /server is required/],
    [{ ...s, channel: 'x'.repeat(129) }, /channel is longer than 128/],
    [{ ...s, channel: 'a\nb' }, /channel has control characters/],
    [{ ...s, target: { ...s.target, name: 'x'.repeat(129) } }, /target\.name is longer than 128/],
    [{ ...s, target: { ...s.target, cert_hash: 'ABCDEF0123456789abcdef0123456789abcdef01' } }, /target\.cert_hash has an invalid format/],
    [{ ...s, target: { ...s.target, registered: 'no' } }, /target\.registered must be true or false/],
    [{ ...s, target: { ...s.target, comment: 'x'.repeat(1001) } }, /target\.comment is longer than 1000/],
    [{ ...s, message: { ...s.message, text: 'x'.repeat(2001) } }, /message\.text is longer than 2000/],
    [{ ...s, message: { ...s.message, sent_at: '2026-12-08T09:58:12+01:00' } }, /message\.sent_at has an invalid format/],
    [{ ...s, message: { ...s.message, sent_at: '2026-13-45T09:58:12Z' } }, /message\.sent_at is not a valid time/],
    [{ ...s, message: { ...s.message, chat: 'group' } }, /message\.chat must be one of channel, private/],
    [{ ...s, message: 'hello' }, /message must be an object/],
    [{ ...s, truncated: 'false' }, /truncated must be true or false/],
    [{ ...s, client: { ...s.client, app: 'mumble' } }, /client\.app must be one of/],
    [{ ...s, client: { ...s.client, platform: 'web' } }, /client\.platform must be one of/],
    [{ ...s, client: { ...s.client, version: '1.0; rm' } }, /client\.version has an invalid format/],
    [{ ...s, client: { ...s.client, os_version: 'iOS 18 – beta' } }, /client\.os_version has an invalid format/],
  ];
  for (const [body, re] of cases) {
    const v = validateAbuseReport(body);
    assert.equal(v.ok, false, `accepted: ${JSON.stringify(body).slice(0, 120)}`);
    if (!v.ok) assert.match(v.errors.join('; '), re);
  }
});

test('intake stores a valid report and answers 201 with a short id; no address is kept', async () => {
  const now = Date.parse('2026-12-08T10:15:00Z');
  const { app, store } = makeApp({}, { now: () => now });
  const res = await postAbuse(app, sampleAbuse());
  assert.equal(res.status, 201);
  const body = (await res.json()) as { id: string; received_at: string };
  assert.deepEqual(Object.keys(body).sort(), ['id', 'received_at']);
  assert.match(body.id, ABUSE_ID_RE);
  assert.equal(body.received_at, '2026-12-08T10:15:00.000Z');
  const row = new AbuseReports(store.db).get(body.id)!;
  assert.equal(row.status, 'open');
  assert.equal(row.email, 'me@example.org');
  assert.deepEqual(row.server, { host: 'voice.example.org', port: 64738, name: 'Example Voice' });
  assert.deepEqual(row.message, { text: 'The reported message', sent_at: '2026-12-08T09:58:12Z', chat: 'channel' });
  assert.equal(row.target.registered, false);
  const cols = store.db.prepare(`SELECT name FROM pragma_table_info('abuse_reports')`).all().map((r) => String(r.name));
  assert.ok(!cols.some((c) => /ip|addr/i.test(c)), cols.join(','));
});

test('intake answers 400 with errors, 413 over 16 KiB and 415 without JSON', async () => {
  const { app } = makeApp();
  const bad = await postAbuse(app, sampleAbuse({ reason: 'x', extra: true }));
  assert.equal(bad.status, 400);
  const { errors } = (await bad.json()) as { errors: string[] };
  assert.ok(errors.some((e) => /unknown field: extra/.test(e)));
  assert.ok(errors.some((e) => /reason must be one of/.test(e)));
  assert.equal((await postAbuse(app, '{nope', { 'x-test-ip': 'b' })).status, 400);
  const big = await postAbuse(app, sampleAbuse({ comment: 'x'.repeat(17 * 1024) }), { 'x-test-ip': 'c' });
  assert.equal(big.status, 413);
  assert.deepEqual(await big.json(), { error: 'body too large' });
  const xml = await app.request('/api/v1/abuse-reports', { method: 'POST', body: '<a/>', headers: { 'content-type': 'application/xml', 'x-test-ip': 'd' } });
  assert.equal(xml.status, 415);
});

test('intake allows 3 reports per minute and 20 per day per address', async () => {
  let now = Date.parse('2026-12-08T10:00:00Z');
  const { app } = makeApp({}, { now: () => now });
  const statuses = [];
  for (let i = 0; i < 4; i++) statuses.push((await postAbuse(app, sampleAbuse(), { 'x-test-ip': '192.0.2.1' })).status);
  assert.deepEqual(statuses, [201, 201, 201, 429]);
  const limited = await postAbuse(app, sampleAbuse(), { 'x-test-ip': '192.0.2.1' });
  assert.deepEqual(await limited.json(), { error: 'rate limited' });
  assert.ok(Number(limited.headers.get('retry-after')) > 0);
  assert.equal((await postAbuse(app, sampleAbuse(), { 'x-test-ip': '192.0.2.2' })).status, 201);

  // 3 per minute over several minutes: the 21st of the day is refused.
  let ok = 3;
  while (ok < 25) {
    now += 60_000;
    for (let i = 0; i < 3; i++) {
      const r = await postAbuse(app, sampleAbuse(), { 'x-test-ip': '192.0.2.1' });
      if (r.status === 201) ok++;
      else {
        assert.equal(r.status, 429);
        assert.equal(ok, 20);
        assert.ok(Number(r.headers.get('retry-after')) > 3600, 'waits for the day window');
        return;
      }
    }
  }
  assert.fail('the daily limit never applied');
});

test('each new report posts a card with number, reason and server host only', async () => {
  const { fn, posts } = mumbotFetch();
  const mumbot = new MumbotNotifier({ url: 'http://mumbot:8080/message', token: 'k', channel: '7', fetchFn: fn, log: quiet });
  const { app, notificationsSettled } = makeApp({ origin: 'https://crash.mumcord.app' }, { mumbot });
  const res = await postAbuse(app, sampleAbuse());
  const { id } = (await res.json()) as { id: string };
  await notificationsSettled();
  assert.equal(posts.length, 1);
  const msg = posts[0].message;
  assert.match(msg, new RegExp(`title="New abuse report ${id} · Harassment · voice\\.example\\.org"`));
  assert.match(msg, new RegExp(`url="HTTPS://crash\\.mumcord\\.app/#/abuse/${id}"`));
  for (const secret of ['Keeps sending', 'me@example.org', 'SomeUser', 'The reported message', 'Example Voice', 'Lobby', '0123456789abcdef', 'Their profile']) {
    assert.ok(!msg.includes(secret), `card leaks ${secret}`);
  }
});

test('the card strips markup from the host', () => {
  const card = abuseCard({ id: '7KQ2XD', reason: 'other', server: { host: 'evil"]x[/card]', port: 1, name: null } }, 'https://crash.mumcord.app');
  assert.ok(!/["[\]]/.test(card.title), card.title);
});

test('admin API lists, shows and updates reports with who and when', async () => {
  const now = Date.parse('2026-12-08T11:00:00Z');
  const { app, store } = makeApp({}, { now: () => now });
  const ids: string[] = [];
  for (const over of [{}, { message: null }]) {
    ids.push(((await (await postAbuse(app, sampleAbuse(over), { 'x-test-ip': String(ids.length) })).json()) as { id: string }).id);
  }
  const userId = store.createUser({ username: 'alex', displayName: 'Alex' });
  const token = 'abuse-admin-session';
  store.createSession(hashToken(token), new Date(now + 3_600_000), null, userId);
  const cookie = `cr_session=${token}`;

  assert.equal((await app.request('/api/admin/abuse-reports')).status, 401);
  const list = (await (await app.request('/api/admin/abuse-reports', { headers: { cookie } })).json()) as {
    reports: { id: string; kind: string; status: string }[];
    open: number;
  };
  assert.equal(list.open, 2);
  assert.deepEqual(list.reports.map((r) => r.kind).sort(), ['message', 'person']);
  assert.ok(list.reports.every((r) => r.status === 'open' && !('email' in r) && !('comment' in r)));

  const patch = (id: string, body: unknown) =>
    app.request(`/api/admin/abuse-reports/${id}`, { method: 'PATCH', headers: { cookie, ...csrf, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  assert.equal((await patch(ids[0], { status: 'done' })).status, 400);
  assert.equal((await patch(ids[0], { note: 'x'.repeat(4001) })).status, 400);
  assert.equal((await patch('ZZZZZZ', { status: 'closed' })).status, 404);
  const updated = (await (await patch(ids[0], { status: 'in_progress', note: 'Wrote to the operator.' })).json()) as Record<string, unknown>;
  assert.equal(updated.status, 'in_progress');
  assert.equal(updated.status_by, 'Alex');
  assert.equal(updated.status_at, '2026-12-08T11:00:00.000Z');
  assert.equal(updated.note, 'Wrote to the operator.');
  assert.equal(updated.note_by, 'Alex');

  const open = (await (await app.request('/api/admin/abuse-reports?status=open', { headers: { cookie } })).json()) as { reports: unknown[]; open: number };
  assert.equal(open.reports.length, 1);
  assert.equal(open.open, 1);
  const detail = (await (await app.request(`/api/admin/abuse-reports/${ids[1]}`, { headers: { cookie } })).json()) as Record<string, unknown>;
  assert.equal(detail.message, null);
  assert.equal(detail.email, 'me@example.org');
  assert.equal((await app.request('/api/admin/abuse-reports/ZZZZZZ', { headers: { cookie } })).status, 404);
  // Without the CSRF header a change is refused.
  const noCsrf = await app.request(`/api/admin/abuse-reports/${ids[0]}`, { method: 'PATCH', headers: { cookie: adminCookie(store), 'content-type': 'application/json' }, body: '{"status":"closed"}' });
  assert.equal(noCsrf.status, 403);
});

test('abuse reports are kept 90 days by default and then deleted', async () => {
  assert.equal(loadConfig({}).abuseReportRetentionDays, 90);
  assert.equal(loadConfig({ ABUSE_REPORT_RETENTION_DAYS: '30' }).abuseReportRetentionDays, 30);
  const { app, store } = makeApp();
  const { id } = (await (await postAbuse(app, sampleAbuse())).json()) as { id: string };
  const reports = new AbuseReports(store.db);
  assert.equal(reports.prune(new Date(Date.now() - 90 * 86_400_000)), 0);
  assert.ok(reports.get(id));
  assert.equal(reports.prune(new Date(Date.now() + 1000)), 1);
  assert.equal(reports.get(id), null);
});

test('a taken id is drawn again', () => {
  const { store } = makeApp();
  const reports = new AbuseReports(store.db);
  const v = validateAbuseReport(sampleAbuse());
  assert.ok(v.ok);
  const seq = ['AAAAAA', 'AAAAAA', 'BBBBBB'];
  const a = reports.add(v.value, new Date(), () => seq.shift()!);
  const b = reports.add(v.value, new Date(), () => seq.shift()!);
  assert.equal(a.id, 'AAAAAA');
  assert.equal(b.id, 'BBBBBB');
});
