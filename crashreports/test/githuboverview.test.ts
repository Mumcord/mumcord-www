import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildOverview, originOf, GithubOverview } from '../src/githuboverview.ts';
import { makeApp, adminCookie } from './helpers.ts';

const item = (repo: string, number: number, over: Record<string, unknown> = {}) => ({
  number,
  title: `Item ${number}`,
  html_url: `https://github.com/Mumcord/${repo}/issues/${number}`,
  repository_url: `https://api.github.com/repos/Mumcord/${repo}`,
  user: { login: 'alice', type: 'User' },
  author_association: 'MEMBER',
  created_at: `2026-12-${String(number).padStart(2, '0')}T10:00:00Z`,
  updated_at: '2026-12-15T10:00:00Z',
  comments: 0,
  labels: [{ name: 'bug' }],
  ...over,
});

const ITEMS = [
  item('mumcord', 1),
  item('mumcord', 2, { user: { login: 'stranger', type: 'User' }, author_association: 'NONE' }),
  item('mumcord', 3, { pull_request: {}, draft: true, html_url: 'https://github.com/Mumcord/mumcord/pull/3' }),
  item('mumquiz', 4, { pull_request: {}, user: { login: 'dependabot[bot]', type: 'Bot' }, author_association: 'CONTRIBUTOR', html_url: 'https://github.com/Mumcord/mumquiz/pull/4' }),
  item('mumquiz', 5, { pull_request: {}, user: { login: 'dependabot[bot]', type: 'Bot' }, author_association: 'CONTRIBUTOR', html_url: 'https://github.com/Mumcord/mumquiz/pull/5' }),
  item('mumbot', 6, { user: { login: 'bob', type: 'User' }, author_association: 'CONTRIBUTOR' }),
  item('mumbot', 7, { html_url: 'javascript:alert(1)' }),
];

function githubFetch(calls: string[], members: unknown = [{ login: 'Bob' }]): typeof fetch {
  return (async (input: RequestInfo | URL) => {
    const url = String(input);
    calls.push(url);
    if (url.includes('/search/issues')) {
      // Like GitHub with some tokens: a query without the kind is refused.
      const prs = url.includes('is%3Apull-request');
      if (!prs && !url.includes('is%3Aissue')) return new Response('Query must include is:issue or is:pull-request', { status: 422 });
      const items = ITEMS.filter((i) => !!(i as { pull_request?: unknown }).pull_request === prs);
      return Response.json({ total_count: items.length, items });
    }
    if (url.includes('/members')) return members === null ? new Response('no', { status: 403 }) : Response.json(members);
    return new Response('not found', { status: 404 });
  }) as typeof fetch;
}

test('origin: bots, the core team and everybody else', () => {
  const team = new Set(['carol']);
  assert.equal(originOf({ login: 'dependabot[bot]', type: 'Bot' }, 'CONTRIBUTOR', team), 'bot');
  assert.equal(originOf({ login: 'renovate[bot]', type: 'User' }, 'NONE', team), 'bot');
  for (const a of ['OWNER', 'MEMBER', 'COLLABORATOR']) assert.equal(originOf({ login: 'x', type: 'User' }, a, team), 'team');
  assert.equal(originOf({ login: 'Carol', type: 'User' }, 'CONTRIBUTOR', team), 'team');
  for (const a of ['CONTRIBUTOR', 'FIRST_TIME_CONTRIBUTOR', 'NONE', undefined]) assert.equal(originOf({ login: 'x', type: 'User' }, a, team), 'external');
});

test('overview: counts per repository, the newest item on top, repositories with outside items first', () => {
  const o = buildOverview('Mumcord', ITEMS, new Set(), new Date('2026-12-16T00:00:00Z'));
  assert.deepEqual(o.totals, { issues: 3, prs: 3, external: 2, bot: 2, team: 2 });
  assert.deepEqual(o.repos.map((r) => r.name), ['mumcord', 'mumbot', 'mumquiz']);
  const mumcord = o.repos[0];
  assert.deepEqual({ issues: mumcord.issues, prs: mumcord.prs, external: mumcord.external, team: mumcord.team }, { issues: 2, prs: 1, external: 1, team: 2 });
  assert.deepEqual(mumcord.items.map((i) => i.number), [3, 2, 1]);
  assert.equal(mumcord.items[0].kind, 'pr');
  assert.equal(mumcord.items[0].draft, true);
  assert.equal(mumcord.items[1].origin, 'external');
  assert.deepEqual(mumcord.items[0].labels, ['bug']);
  // The item with a link that is not a GitHub issue or pull request is left out.
  assert.equal(o.repos[1].items.length, 1);
});

test('overview: a listed member or a configured login counts as core team', async () => {
  const calls: string[] = [];
  const reader = new GithubOverview({ api: { fetchFn: githubFetch(calls) }, org: 'Mumcord', coreTeam: ['Stranger'] });
  const o = await reader.get();
  assert.equal(o.totals.external, 0);
  assert.equal(o.totals.team, 4);
  assert.match(calls[0], /q=org%3AMumcord%20is%3Aissue%20is%3Aopen%20archived%3Afalse/);
  assert.match(calls[1], /q=org%3AMumcord%20is%3Apull-request%20is%3Aopen%20archived%3Afalse/);
});

test('overview: cached for five minutes, a forced refresh waits 30 seconds, a failing member list is ignored', async () => {
  const calls: string[] = [];
  let now = 1_000_000;
  const reader = new GithubOverview({ api: { fetchFn: githubFetch(calls, null) }, org: 'Mumcord', coreTeam: [], now: () => now });
  const [a, b] = await Promise.all([reader.get(), reader.get()]);
  assert.equal(a, b);
  assert.equal(a.totals.external, 2);
  const searches = () => calls.filter((c) => c.includes('/search/')).length;
  assert.equal(searches(), 2);
  now += 10_000;
  await reader.get(true);
  assert.equal(searches(), 2);
  now += 25_000;
  await reader.get();
  assert.equal(searches(), 2);
  await reader.get(true);
  assert.equal(searches(), 4);
  now += 5 * 60_000;
  await reader.get();
  assert.equal(searches(), 6);
});

test('overview route: needs a session, answers the overview, reports a GitHub failure as 502', async () => {
  const calls: string[] = [];
  const { app, store } = makeApp({}, { fetchFn: githubFetch(calls) });
  assert.equal((await app.request('/api/admin/github/overview')).status, 401);
  const cookie = adminCookie(store);
  const res = await app.request('/api/admin/github/overview', { headers: { cookie } });
  assert.equal(res.status, 200);
  const body = (await res.json()) as any;
  assert.equal(body.org, 'Mumcord');
  assert.equal(body.repos.length, 3);
  assert.equal((await app.request('/static/github.js')).status, 200);

  const broken = makeApp({}, { fetchFn: (async () => new Response('rate limited', { status: 403 })) as typeof fetch });
  const fail = await broken.app.request('/api/admin/github/overview', { headers: { cookie: adminCookie(broken.store) } });
  assert.equal(fail.status, 502);
});
