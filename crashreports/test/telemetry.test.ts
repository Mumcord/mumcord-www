import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../src/config.ts';
import { compareVersions, quantiles, ramSize, validateInstall, validateMetrics, INSTALL_PER_DAY, METRICS_PER_MINUTE } from '../src/telemetry.ts';
import { adminCookie, makeApp } from './helpers.ts';

const DAY = 86_400_000;
const START = Date.UTC(2026, 11, 15, 13, 37, 42);

function setup() {
  let clock = START;
  const ctx = makeApp({}, { now: () => clock });
  const send = (path: 'install' | 'metrics', body: unknown, ip = '203.0.113.7', type = 'application/json') =>
    ctx.app.request(`/api/v1/telemetry/${path}`, {
      method: 'POST',
      headers: { 'content-type': type, 'x-test-ip': ip },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
  const summary = async (days?: number) =>
    (await (await ctx.app.request(`/api/admin/telemetry${days ? `?days=${days}` : ''}`, { headers: { cookie: 'cr_session=test-session-token' } })).json()) as any;
  const rows = (table: string) => (ctx.store.db.prepare(`SELECT * FROM ${table}`).all() as Record<string, unknown>[]).map((r) => ({ ...r }));
  return { ...ctx, send, summary, rows, tick: (ms: number) => (clock += ms) };
}

const install = (over: Record<string, unknown> = {}) => ({ v: 1, app_version: '0.14.0', os: 'windows', arch: 'x86_64', kind: 'install', ...over });
const metrics = (over: Record<string, unknown> = {}) => ({
  v: 1,
  system: { app_version: '0.14.0', os: 'linux', os_distro: 'Arch Linux', os_version: '6.17', arch: 'x86_64', cpu: 'AMD Ryzen 7', ram_gb: 31.2, gpu: 'NVIDIA GeForce RTX 40' },
  voice: {
    latency_ms: 11.4, packet_loss_pct: 0.26, jitter_ms: 5, transport: 'udp', total_latency_ms: 124.7, jitter_buffer_ms: 0,
    send_bitrate_kbps: 383, server_limit_kbps: 558, audio_health: 'medium', audio_issue: 'high_cpu', dropouts: 0, late_frames: 2,
    concealed_frames: 4, processing_avg_ms: 0.12, processing_max_ms: 10.3, realtime_audio: true,
  },
  connection: { duration_s: 3600, reconnects: 1, error_codes: ['timeout', 'timeout'], mumpeer_version: '0.5.1', mumbot_version: '0.9.0' },
  shares: [{ kind: 'screen', codec: 'av1', width: 1920, height: 1080, fps: 60, encoder: 'hardware', dropped_frames_pct: 0.84, duration_s: 1200 }],
  ...over,
});

test('an install report is stored with the day only, and nothing about the sender', async () => {
  const { send, rows } = setup();
  const res = await send('install', install());
  assert.equal(res.status, 204);
  assert.equal(await res.text(), '');
  assert.deepEqual(rows('telemetry_installs'), [{ day: '2026-12-15', app_version: '0.14.0', os: 'windows', arch: 'x86_64', kind: 'install', from_version: null }]);
});

test('an update needs the version it came from, an install must not have one', async () => {
  const { send } = setup();
  assert.equal((await send('install', install({ kind: 'update', from_version: '0.13.0' }))).status, 204);
  assert.equal((await send('install', install({ kind: 'update' }))).status, 400);
  assert.equal((await send('install', install({ from_version: '0.13.0' }))).status, 400);
});

test('unknown fields are refused, so nothing beyond the list can be sent', async () => {
  const ctx = setup();
  const { rows } = ctx;
  let n = 0;
  const send = (path: 'install' | 'metrics', body: unknown, ip?: string, type?: string) => ctx.send(path, body, ip ?? `198.51.100.${n++}`, type);
  for (const body of [
    install({ install_id: 'abc' }),
    install({ server: 'voice.example.org' }),
    install({ v: 2 }),
    install({ os: 'beos' }),
    install({ app_version: '0.14.0; DROP TABLE' }),
    'not json',
    [],
  ]) {
    assert.equal((await send('install', body)).status, 400, JSON.stringify(body));
  }
  for (const body of [
    metrics({ username: 'tobias' }),
    { ...metrics(), system: { ...metrics().system, hostname: 'pc-1' } },
    { ...metrics(), voice: { cert_hash: '24:79:9e:ec' } },
    { ...metrics(), connection: { server_host: 'voice.example.org' } },
    { ...metrics(), shares: [{ ...metrics().shares[0], window_title: 'x' }] },
    { ...metrics(), system: { ...metrics().system, cpu: 'AMD Ryzen 7 5800X3D\nserial 123' } },
    { ...metrics(), voice: { latency_ms: -1 } },
    { ...metrics(), voice: { realtime_audio: 'yes' } },
    { ...metrics(), connection: { error_codes: ['Could not reach voice.example.org'] } },
    { v: 1 },
  ]) {
    assert.equal((await send('metrics', body)).status, 400, JSON.stringify(body));
  }
  assert.equal((await send('install', install(), '203.0.113.9', 'text/plain')).status, 415);
  assert.equal(rows('telemetry_installs').length + rows('telemetry_metrics').length + rows('telemetry_shares').length, 0);
});

test('a metrics report is made coarse and its shares are stored without a link to it', async () => {
  const { send, rows } = setup();
  assert.equal((await send('metrics', metrics())).status, 204);
  const [m] = rows('telemetry_metrics');
  assert.equal(m.day, '2026-12-15');
  assert.equal(m.ram_gb, 32);
  assert.equal(m.latency_ms, 11);
  assert.equal(m.packet_loss_pct, 0.3);
  assert.equal(m.total_latency_ms, 125);
  assert.equal(m.processing_avg_ms, 0.1);
  assert.equal(m.error_codes, '["timeout"]');
  assert.equal(m.audio_health, 'medium');
  assert.equal(m.audio_issue, 'high_cpu');
  assert.equal(m.realtime_audio, 1);
  assert.equal(m.transport, 'udp');
  assert.equal(m.os_distro, 'Arch Linux');
  const [s] = rows('telemetry_shares');
  assert.deepEqual(Object.keys(s).sort(), ['app_version', 'codec', 'cpu', 'cpu_model', 'day', 'dropped_frames_pct', 'duration_s', 'encoder', 'fps', 'gpu', 'gpu_model', 'height', 'kind', 'mumpeer_version', 'os', 'os_distro', 'width']);
  assert.equal(s.dropped_frames_pct, 0.8);
  // only the system block is required
  assert.equal((await send('metrics', { v: 1, system: { app_version: '0.14.0', os: 'macos', arch: 'aarch64' } })).status, 204);
});

test('no table has a column for an address, an ID or a time of day', () => {
  const { store } = setup();
  for (const table of ['telemetry_installs', 'telemetry_metrics', 'telemetry_shares']) {
    const cols = (store.db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name);
    for (const c of cols) assert.doesNotMatch(c, /ip|addr|id$|uuid|time$|_at$|host|name|cert/, `${table}.${c}`);
  }
});

test('each address has a budget per day for installs and per minute for metrics', async () => {
  const { send, tick } = setup();
  for (let i = 0; i < INSTALL_PER_DAY; i++) assert.equal((await send('install', install())).status, 204);
  const limited = await send('install', install());
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get('retry-after')) > 0);
  assert.equal((await send('install', install(), '203.0.113.99')).status, 204);
  for (let i = 0; i < METRICS_PER_MINUTE; i++) assert.equal((await send('metrics', metrics())).status, 204);
  assert.equal((await send('metrics', metrics())).status, 429);
  tick(61_000);
  assert.equal((await send('metrics', metrics())).status, 204);
  tick(DAY);
  assert.equal((await send('install', install())).status, 204);
});

test('a body over the limit is refused', async () => {
  const { send } = setup();
  assert.equal((await send('metrics', JSON.stringify(metrics()) + ' '.repeat(9000))).status, 413);
});

test('the summary needs a session and gives totals, medians and the period before', async () => {
  const { app, send, summary, tick, store } = setup();
  assert.equal((await app.request('/api/admin/telemetry')).status, 401);
  const cookie = adminCookie(store);
  await send('install', install(), 'a');
  tick(-40 * DAY); // one report in the period before
  await send('install', install({ kind: 'update', from_version: '0.12.1' }), 'b');
  tick(40 * DAY);
  for (const [i, ms] of [10, 20, 90].entries()) {
    await send('metrics', { ...metrics(), voice: { ...metrics().voice, latency_ms: ms, audio_health: i ? 'good' : 'poor' } }, `m${i}`);
  }
  const s = await summary();
  assert.equal(s.days, 30);
  assert.equal(s.from, '2026-11-16');
  assert.equal(s.to, '2026-12-15');
  assert.deepEqual(s.totals, { installs: 1, updates: 0, metrics: 3, shares: 3 });
  assert.deepEqual(s.previous, { installs: 0, updates: 1, metrics: 0, shares: 0 });
  assert.equal(s.perDay.length, 30);
  assert.deepEqual(s.perDay.at(-1), { day: '2026-12-15', installs: 1, updates: 0, metrics: 3 });
  assert.deepEqual(s.voice.latency, { n: 3, median: 20, p95: 90 });
  assert.deepEqual(s.voice.health, [{ name: 'good', count: 2 }, { name: 'poor', count: 1 }]);
  assert.deepEqual(s.voice.issues, [{ name: 'high_cpu', count: 3 }]);
  assert.deepEqual(s.voice.realtime, [{ name: 'on', count: 3 }]);
  assert.equal(s.voice.lateFramesPerHour, 2);
  assert.equal(s.connections.reconnectsPerHour, 1);
  assert.equal(s.connections.withReconnect, 3);
  assert.deepEqual(s.connections.errors, [{ name: 'timeout', count: 3 }]);
  assert.deepEqual(s.ram, [{ name: '32', count: 3 }]);
  assert.deepEqual(s.shares.resolutions, [{ name: '1920×1080', count: 3 }]);
  assert.deepEqual(s.retention, { installDays: 365, metricsDays: 90 });
  // three reports are below the smallest group that gets values of its own
  const groups = async (query: string) => (await (await app.request(`/api/admin/telemetry/groups?${query}`, { headers: { cookie } })).json()) as any;
  assert.deepEqual(await groups('kind=voice&by=cpu'), { kind: 'voice', by: 'cpu', days: 30, q: '', minGroup: 5, groups: [], hidden: 1 });
  for (let i = 0; i < 4; i++) {
    await send('metrics', { ...metrics(), system: { ...metrics().system, cpu: 'Intel Core i5', cpu_model: 'Intel Core i5-12400F' } }, `n${i}`);
  }
  for (let i = 0; i < 5; i++) {
    await send('metrics', { ...metrics(), system: { ...metrics().system, cpu_model: 'AMD Ryzen 7 5800X3D' }, voice: { latency_ms: 8 }, shares: [] }, `x${i}`);
  }
  assert.deepEqual((await groups('kind=voice&by=os_distro&q=arch')).groups.map((g: any) => [g.name, g.n]), [['Arch Linux', 12]]);
  assert.deepEqual((await groups('kind=shares&by=os_distro')).groups.map((g: any) => g.name), ['Arch Linux']);
  const os = await groups('kind=voice&by=os');
  assert.deepEqual(os.groups.map((g: any) => [g.name, g.n, g.lateFramesPerHour]), [['linux', 12, 2]]);
  // the search finds a model by a part of its name; the group below five is only counted
  const found = await groups('kind=voice&by=cpu_model&q=x3D');
  assert.deepEqual(found.groups.map((g: any) => [g.name, g.n, g.latency]), [['AMD Ryzen 7 5800X3D', 5, 8]]);
  assert.equal((await groups('kind=voice&by=cpu_model')).hidden, 1);
  assert.deepEqual((await groups('kind=shares&by=codec')).groups.map((g: any) => [g.name, g.n, g.dropped, g.hardwarePct]), [['av1', 7, 0.8, 100]]);
  assert.equal((await app.request('/api/admin/telemetry/groups?kind=voice&by=codec', { headers: { cookie } })).status, 400);
  assert.equal((await app.request('/api/admin/telemetry/groups?kind=voice&by=cpu')).status, 401);
  // the summary narrowed to one model
  const one = await (await app.request('/api/admin/telemetry?by=cpu_model&name=AMD%20Ryzen%207%205800X3D', { headers: { cookie } })).json() as any;
  assert.deepEqual(one.filter, { by: 'cpu_model', name: 'AMD Ryzen 7 5800X3D' });
  assert.equal(one.totals.metrics, 5);
  assert.equal(one.voice.latency.median, 8);
  assert.equal(one.totals.installs, 0);
  // raw rows, searched
  const raw = await (await app.request('/api/admin/telemetry/raw?table=metrics&q=12400', { headers: { cookie } })).json() as any;
  assert.equal(raw.total, 4);
  assert.equal(raw.rows[0].cpu_model, 'Intel Core i5-12400F');
  assert.ok(raw.columns.includes('day') && !raw.columns.includes('id'));
  assert.equal(((await (await app.request('/api/admin/telemetry/raw?table=shares', { headers: { cookie } })).json()) as any).total, 7);
  assert.equal((await app.request('/api/admin/telemetry/raw?table=users', { headers: { cookie } })).status, 400);
  assert.equal((await app.request('/api/admin/telemetry/raw')).status, 401);
  assert.equal((await summary(90)).totals.updates, 1);
  assert.equal((await summary(12)).days, 30);
});

test('retention: old rows go, each kind after its own period', async () => {
  const { send, rows, tick, store } = setup();
  const { Telemetry } = await import('../src/telemetry.ts');
  const t = new Telemetry(store.db);
  await send('install', install());
  await send('metrics', metrics());
  tick(100 * DAY);
  await send('install', install(), 'later');
  const now = START + 100 * DAY;
  assert.equal(t.prune(new Date(now - 365 * DAY), new Date(now - 90 * DAY)), 2);
  assert.equal(rows('telemetry_installs').length, 2);
  assert.equal(rows('telemetry_metrics').length, 0);
  assert.equal(rows('telemetry_shares').length, 0);
  assert.equal(loadConfig({}).telemetryInstallRetentionDays, 365);
  assert.equal(loadConfig({ TELEMETRY_METRICS_RETENTION_DAYS: '30' }).telemetryMetricsRetentionDays, 30);
});

test('helpers: RAM sizes, quantiles and version order', () => {
  assert.deepEqual([3, 7.6, 15.9, 31, 40, 4096].map(ramSize), [2, 8, 16, 32, 32, 256]);
  assert.deepEqual(quantiles([]), { n: 0, median: null, p95: null });
  assert.deepEqual(quantiles([5, 1, 3, 2, 4]), { n: 5, median: 3, p95: 5 });
  assert.deepEqual(['0.9.0', '0.14.0', '0.13.1', '0.13.0'].sort(compareVersions), ['0.9.0', '0.13.0', '0.13.1', '0.14.0']);
  assert.equal(validateInstall(install()).ok, true);
  assert.equal(validateInstall(install({ os: 'freebsd' })).ok, true);
  assert.equal(validateMetrics(metrics({ system: { ...metrics().system, os: 'freebsd', os_distro: 'FreeBSD 14.3' } })).ok, true);
  assert.equal(validateInstall(install({ os: 'openbsd' })).ok, false);
  assert.equal(validateMetrics(metrics()).ok, true);
});

test('the page has the Insights tab and the service serves its script and the fonts', async () => {
  const { app, store } = setup();
  assert.match(await (await app.request('/')).text(), /id="view-insights" href="#\/insights\/overview"/);
  const api = await (await app.request('/help/api', { headers: { cookie: adminCookie(store) } })).text();
  for (const path of ['/api/v1/telemetry/install', '/api/v1/telemetry/metrics', '/api/admin/telemetry/groups', '/api/admin/telemetry/raw']) assert.ok(api.includes(path), path);
  const js = await app.request('/static/insights.js');
  assert.equal(js.status, 200);
  assert.match(js.headers.get('content-type') ?? '', /javascript/);
  const font = await app.request('/static/fonts/archivo-latin-wght-normal.woff2');
  assert.equal(font.status, 200);
  assert.equal(font.headers.get('content-type'), 'font/woff2');
});

test('robots.txt forbids every path and every answer asks not to be indexed', async () => {
  const { app } = setup();
  const robots = await app.request('/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(robots.headers.get('content-type') ?? '', /text\/plain/);
  assert.equal(await robots.text(), 'User-agent: *\nDisallow: /\n');
  for (const path of ['/', '/robots.txt', '/help/api', '/healthz', '/static/style.css']) {
    assert.equal((await app.request(path)).headers.get('x-robots-tag'), 'noindex, nofollow, noarchive', path);
  }
});
