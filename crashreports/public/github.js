// The "GitHub" view: open issues and pull requests of every repository of the organisation.
// Items from outside the core team are marked and get a list of their own; the newest item is always on top. Uses $, h, api, ago and toast from app.js.
'use strict';

let githubData = null;
let githubOrigin = 'all';
const githubOpen = new Set();
const GH_SHOWN = 6;
const ORIGIN_LABEL = { external: 'From outside', team: 'Core team', bot: 'Bot' };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function setGithubBadge(d) {
  const badge = $('github-external');
  badge.hidden = !d || d.totals.external === 0;
  if (d) {
    badge.textContent = String(d.totals.external);
    badge.title = `${plural(d.totals.external, 'open item', 'open items')} from outside the core team`;
  }
}

/** Fills the count next to the "GitHub" tab after sign-in; stays quiet when GitHub cannot be read. */
async function loadGithubBadge() {
  try {
    githubData = await api('GET', '/api/admin/github/overview');
    setGithubBadge(githubData);
  } catch {
    /* the view itself reports the error */
  }
}

async function loadGithub(refresh = false) {
  githubData = await api('GET', `/api/admin/github/overview${refresh ? '?refresh=1' : ''}`);
  setGithubBadge(githubData);
  renderGithub();
}

async function openGithub() {
  if (githubData) renderGithub();
  else $('github').replaceChildren(h('p', { class: 'muted' }, 'Reading GitHub…'));
  try {
    await loadGithub();
  } catch (e) {
    if (!githubData) $('github').replaceChildren(h('div', { class: 'panel ins-empty' }, h('h2', {}, 'GitHub did not answer'), h('p', {}, e.message)));
    throw e;
  }
}

function ghTile(label, value, note, cls) {
  return h('div', { class: `tile${cls ? ' ' + cls : ''}` }, h('div', { class: 'k' }, label), h('div', { class: 'v' }, String(value)), note ? h('div', { class: 'd' }, note) : null);
}

/** One bar split by where the items come from, with the counts written next to it. */
function originBar(c) {
  const total = c.external + c.team + c.bot;
  const parts = ['external', 'team', 'bot'].filter((o) => c[o] > 0);
  return h('div', { class: 'gh-split' },
    h('div', { class: 'gh-bar', role: 'img', 'aria-label': parts.map((o) => `${ORIGIN_LABEL[o]}: ${c[o]}`).join(', ') },
      // The width is set through the style object: the page's CSP refuses style attributes.
      ...parts.map((o) => { const seg = h('span', { class: `gh-seg ${o}`, title: `${ORIGIN_LABEL[o]}: ${c[o]}` }); seg.style.flexGrow = String(c[o] / total); return seg; })),
    h('div', { class: 'gh-legend' }, ...parts.map((o) => h('span', { class: o }, h('i', {}), `${c[o]} ${ORIGIN_LABEL[o].toLowerCase()}`))));
}

function itemRow(item, repo) {
  return h('li', { class: `gh-item ${item.origin}` },
    h('span', { class: `gh-kind ${item.kind}` }, item.kind === 'pr' ? 'PR' : 'Issue'),
    h('div', { class: 'gh-main' },
      h('a', { href: item.url, target: '_blank', rel: 'noopener noreferrer' }, h('span', { class: 'gh-num' }, `${repo ? repo + ' ' : ''}#${item.number}`), ' ', item.title),
      h('div', { class: 'gh-meta' },
        item.origin !== 'team' ? h('span', { class: `badge ${item.origin === 'external' ? 'new' : 'ignored'}` }, ORIGIN_LABEL[item.origin]) : null,
        item.draft ? h('span', { class: 'badge' }, 'Draft') : null,
        h('span', {}, item.author),
        h('span', { title: fmtTime(item.updated_at) }, `updated ${ago(item.updated_at)}`),
        h('span', { title: fmtTime(item.created_at) }, `opened ${ago(item.created_at)}`),
        item.comments ? h('span', {}, plural(item.comments, 'comment', 'comments')) : null,
        ...item.labels.map((l) => h('span', { class: 'gh-label' }, l)))));
}

function repoPanel(repo) {
  const items = githubOrigin === 'all' ? repo.items : repo.items.filter((i) => i.origin === githubOrigin);
  if (!items.length) return null;
  const open = githubOpen.has(repo.name);
  const shown = open ? items : items.slice(0, GH_SHOWN);
  return h('div', { class: `panel gh-repo${repo.external ? ' has-external' : ''}` },
    h('div', { class: 'gh-repo-head' },
      h('h4', {}, h('a', { href: repo.url, target: '_blank', rel: 'noopener noreferrer' }, repo.name)),
      h('span', { class: 'gh-count' }, h('b', {}, String(repo.issues)), repo.issues === 1 ? ' issue' : ' issues'),
      h('span', { class: 'gh-count' }, h('b', {}, String(repo.prs)), repo.prs === 1 ? ' pull request' : ' pull requests'),
      repo.external ? h('span', { class: 'badge new' }, `${repo.external} from outside`) : null),
    originBar(repo),
    h('ul', { class: 'gh-list' }, ...shown.map((i) => itemRow(i))),
    items.length > GH_SHOWN
      ? h('button', { class: 'ghost gh-more', type: 'button', onclick: () => { if (open) githubOpen.delete(repo.name); else githubOpen.add(repo.name); renderGithub(); } },
          open ? 'Show fewer' : `Show all ${items.length}`)
      : null);
}

function renderGithub() {
  const d = githubData;
  for (const b of $('gh-filter').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.origin === githubOrigin));
  if (!d) return;
  const t = d.totals;
  const total = t.issues + t.prs;
  if (!total) {
    $('github').replaceChildren(h('div', { class: 'panel ins-empty' }, h('h2', {}, 'Nothing open'), h('p', {}, `No repository of ${d.org} has an open issue or pull request.`)));
    return;
  }
  const outside = d.repos.flatMap((r) => r.items.filter((i) => i.origin === 'external').map((i) => ({ item: i, repo: r.name })))
    .sort((a, b) => b.item.created_at.localeCompare(a.item.created_at));
  const panels = d.repos.map(repoPanel).filter(Boolean);
  $('github').replaceChildren(
    h('div', { class: 'grid tiles' },
      ghTile('From outside', t.external, t.external ? `in ${plural(d.repos.filter((r) => r.external).length, 'repository', 'repositories')}` : 'nobody is waiting', 'hero gh-outside'),
      ghTile('Open issues', t.issues, `in ${plural(d.repos.filter((r) => r.issues).length, 'repository', 'repositories')}`),
      ghTile('Open pull requests', t.prs, `in ${plural(d.repos.filter((r) => r.prs).length, 'repository', 'repositories')}`),
      ghTile('From bots', t.bot, 'dependency updates and the like'),
      ghTile('From the core team', t.team, `${Math.round((t.team / total) * 100)}% of everything open`)),
    githubOrigin === 'all' && outside.length
      ? h('section', { class: 'ins-section' }, h('h3', {}, 'Waiting from outside'),
          h('div', { class: 'panel gh-repo has-external' },
            h('p', { class: 'sub muted' }, 'Opened by people who are neither in the core team nor a bot. They wait for an answer from you.'),
            h('ul', { class: 'gh-list' }, ...outside.map(({ item, repo }) => itemRow(item, repo)))))
      : null,
    h('section', { class: 'ins-section' }, h('h3', {}, 'Repositories'),
      panels.length ? h('div', { class: 'grid two' }, ...panels) : h('p', { class: 'muted' }, 'No open item matches this filter.')),
    h('p', { class: 'ins-note' },
      `Read from GitHub ${ago(d.fetched_at)} and kept for five minutes. Core team: members of ${d.org} and people who can push to the repository. `,
      d.truncated ? 'GitHub returned only the 1000 most recently updated items.' : ''));
}
