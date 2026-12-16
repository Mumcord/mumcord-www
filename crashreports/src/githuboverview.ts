// Open issues and pull requests of the whole GitHub organisation, per repository, for the "GitHub" view.
// Every item says where it comes from: the core team, a bot, or somebody outside ("external"), so that
// contributions from third parties stand out. Read with one search over the organisation and cached.
import { getJson, type GithubApi } from './githubstats.ts';
import { isBot } from './githubhook.ts';

export type Origin = 'team' | 'bot' | 'external';

export interface OverviewItem {
  number: number;
  title: string;
  url: string;
  kind: 'issue' | 'pr';
  draft: boolean;
  author: string;
  origin: Origin;
  created_at: string;
  updated_at: string;
  comments: number;
  labels: string[];
}

export interface OverviewCounts {
  issues: number;
  prs: number;
  external: number;
  bot: number;
  team: number;
}

export interface OverviewRepo extends OverviewCounts {
  name: string;
  url: string;
  items: OverviewItem[];
}

export interface Overview {
  org: string;
  fetched_at: string;
  /** True when the organisation has more open issues or pull requests than one search returns (1000 each). */
  truncated: boolean;
  totals: OverviewCounts;
  repos: OverviewRepo[];
}

interface SearchItem {
  number?: number;
  title?: string;
  html_url?: string;
  repository_url?: string;
  user?: { login?: string; type?: string };
  author_association?: string;
  pull_request?: unknown;
  draft?: boolean;
  created_at?: string;
  updated_at?: string;
  comments?: number;
  labels?: ({ name?: string } | string)[];
}

/** What GitHub says about the author's tie to the repository; these three can push to it. */
const TEAM_ASSOCIATIONS = new Set(['OWNER', 'MEMBER', 'COLLABORATOR']);
const ITEM_URL = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/(?:issues|pull)\/\d+$/;
const PAGE_SIZE = 100;
/** GitHub search returns at most 1000 results. */
const MAX_PAGES = 10;

export function originOf(user: SearchItem['user'], association: string | undefined, team: ReadonlySet<string>): Origin {
  if (isBot(user)) return 'bot';
  if (TEAM_ASSOCIATIONS.has(association ?? '') || team.has((user?.login ?? '').toLowerCase())) return 'team';
  return 'external';
}

const emptyCounts = (): OverviewCounts => ({ issues: 0, prs: 0, external: 0, bot: 0, team: 0 });

function count(c: OverviewCounts, item: OverviewItem): void {
  if (item.kind === 'pr') c.prs++;
  else c.issues++;
  c[item.origin]++;
}

/** Builds the overview from raw search items; `team` holds lower-case logins of the core team. */
export function buildOverview(org: string, items: SearchItem[], team: ReadonlySet<string>, now: Date, truncated = false): Overview {
  const repos = new Map<string, OverviewRepo>();
  const totals = emptyCounts();
  for (const raw of items) {
    const name = raw.repository_url?.split('/').pop();
    if (!name || typeof raw.number !== 'number' || !raw.html_url || !ITEM_URL.test(raw.html_url)) continue;
    const item: OverviewItem = {
      number: raw.number,
      title: String(raw.title ?? '').slice(0, 300),
      url: raw.html_url,
      kind: raw.pull_request ? 'pr' : 'issue',
      draft: raw.draft === true,
      author: String(raw.user?.login ?? 'unknown').slice(0, 100),
      origin: originOf(raw.user, raw.author_association, team),
      created_at: String(raw.created_at ?? ''),
      updated_at: String(raw.updated_at ?? ''),
      comments: typeof raw.comments === 'number' ? raw.comments : 0,
      labels: (raw.labels ?? []).map((l) => (typeof l === 'string' ? l : (l.name ?? ''))).filter(Boolean).slice(0, 8),
    };
    let repo = repos.get(name);
    if (!repo) {
      repo = { name, url: `https://github.com/${encodeURIComponent(org)}/${encodeURIComponent(name)}`, ...emptyCounts(), items: [] };
      repos.set(name, repo);
    }
    repo.items.push(item);
    count(repo, item);
    count(totals, item);
  }
  // The newest item is always on top; repositories with outside items first, then the busiest.
  for (const repo of repos.values()) repo.items.sort((a, b) => b.created_at.localeCompare(a.created_at) || b.number - a.number);
  const list = [...repos.values()].sort(
    (a, b) => b.external - a.external || b.issues + b.prs - (a.issues + a.prs) || a.name.localeCompare(b.name),
  );
  return { org, fetched_at: now.toISOString(), truncated, totals, repos: list };
}

/** Members of the organisation the token can see (public ones without a token); empty when the call fails. */
async function fetchMembers(api: GithubApi, org: string): Promise<string[]> {
  try {
    const members = await getJson<{ login?: string }[]>(api, `/orgs/${encodeURIComponent(org)}/members?per_page=100`);
    return members.map((m) => (m.login ?? '').toLowerCase()).filter(Boolean);
  } catch {
    return [];
  }
}

export async function fetchOverview(api: GithubApi, org: string, coreTeam: string[], now: Date): Promise<Overview> {
  // Two searches: with some tokens GitHub refuses a query that names neither `is:issue` nor `is:pull-request`.
  const items: SearchItem[] = [];
  let truncated = false;
  for (const kind of ['is:issue', 'is:pull-request']) {
    const q = encodeURIComponent(`org:${org} ${kind} is:open archived:false`);
    let total = 0;
    let got = 0;
    for (let page = 1; page <= MAX_PAGES; page++) {
      const r = await getJson<{ total_count?: number; items?: SearchItem[] }>(
        api,
        `/search/issues?q=${q}&sort=created&order=desc&per_page=${PAGE_SIZE}&page=${page}`,
      );
      total = r.total_count ?? 0;
      const list = r.items ?? [];
      // The kind comes from the search that found the item, whatever the item itself carries.
      items.push(...list.map((it) => ({ ...it, pull_request: kind === 'is:pull-request' ? (it.pull_request ?? {}) : undefined })));
      got += list.length;
      if (list.length < PAGE_SIZE || got >= total) break;
    }
    if (total > got) truncated = true;
  }
  const team = new Set([...coreTeam.map((l) => l.toLowerCase()), ...(await fetchMembers(api, org))]);
  return buildOverview(org, items, team, now, truncated);
}

export interface GithubOverviewOptions {
  api: GithubApi;
  org: string;
  coreTeam: string[];
  now?: () => number;
  /** How long an answer is reused. */
  ttlMs?: number;
  /** Shortest time between two reads of GitHub, also for a forced refresh. */
  minIntervalMs?: number;
}

/** Cached reader: one read of GitHub serves everybody for `ttlMs`; concurrent callers share one request. */
export class GithubOverview {
  private cached: Overview | null = null;
  private cachedAt = 0;
  private pending: Promise<Overview> | null = null;
  private readonly opts: GithubOverviewOptions;

  constructor(opts: GithubOverviewOptions) {
    this.opts = opts;
  }

  get(force = false): Promise<Overview> {
    const now = (this.opts.now ?? Date.now)();
    const age = now - this.cachedAt;
    const maxAge = force ? (this.opts.minIntervalMs ?? 30_000) : (this.opts.ttlMs ?? 5 * 60_000);
    if (this.cached && age < maxAge) return Promise.resolve(this.cached);
    this.pending ??= fetchOverview(this.opts.api, this.opts.org, this.opts.coreTeam, new Date(now))
      .then((o) => {
        this.cached = o;
        this.cachedAt = now;
        return o;
      })
      .finally(() => {
        this.pending = null;
      });
    return this.pending;
  }
}
