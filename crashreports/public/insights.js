// The Insights view: the optional data donation (GET /api/admin/telemetry, …/groups, …/raw), on sub-pages
// (#/insights/<page>), optionally filtered to one group (?by=cpu_model&name=…).
// Plain JS and hand-built SVG; uses h(), $() and api() from app.js. All text goes through textContent.
'use strict';

let insightsDays = 30;
let insightsData = null;
/** The same period without the filter, for the "all reports" notes; null when no filter is set. */
let insightsAll = null;
let insightsPage = 'overview';
/** { by, name } when the pages show one group only (one model, one codec, …). */
let insightsFilter = null;

const SVG = 'http://www.w3.org/2000/svg';
function s(tag, attrs, ...children) {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v !== undefined && v !== null && v !== false) el.setAttribute(k, String(v));
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

const nf = new Intl.NumberFormat('en');
const num = (n, digits = 0) => (n === null || n === undefined ? '–' : new Intl.NumberFormat('en', { maximumFractionDigits: digits }).format(n));
const dayLabel = (day) => new Date(day + 'T00:00:00Z').toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
function duration(sec) {
  if (sec === null || sec === undefined) return '–';
  if (sec < 90) return `${Math.round(sec)} s`;
  if (sec < 5400) return `${Math.round(sec / 60)} min`;
  return `${num(sec / 3600, 1)} h`;
}

// ---------- tooltip ----------

function showTip(ev, title, rows) {
  const tip = $('tip');
  tip.replaceChildren(
    h('b', {}, title),
    ...rows.map(([label, value, cls]) => h('span', {}, h('span', {}, cls ? h('i', { class: cls }) : null, label), h('strong', {}, value))),
  );
  tip.classList.add('show');
  const r = tip.getBoundingClientRect();
  let x = ev.clientX + 14;
  if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - 14;
  tip.style.left = `${Math.max(8, x)}px`;
  tip.style.top = `${Math.max(8, Math.min(innerHeight - r.height - 8, ev.clientY - r.height - 12))}px`;
}
const hideTip = () => $('tip').classList.remove('show');

// ---------- charts ----------

/** A "nice" axis maximum and its ticks for values from 0 to max. */
function scale(max, ticks = 3) {
  if (!(max > 0)) return { top: 1, steps: [0, 1] };
  const raw = max / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((m) => m >= raw);
  const top = Math.ceil(max / step) * step;
  const steps = [];
  for (let v = 0; v <= top + step / 2; v += step) steps.push(Math.round(v * 1000) / 1000);
  return { top, steps };
}

/** Draws into `box` now and again whenever its width changes. */
function responsive(box, draw) {
  let last = 0;
  const run = () => {
    const w = Math.floor(box.clientWidth);
    if (!w || w === last) return;
    last = w;
    box.replaceChildren(draw(w));
  };
  new ResizeObserver(run).observe(box);
  requestAnimationFrame(run);
  return box;
}

/** A bar with a rounded top, anchored to the baseline. */
function barPath(x, y, w, hgt, round) {
  const r = Math.min(round ? 4 : 0, w / 2, hgt);
  return `M${x},${y + hgt}V${y + r}a${r},${r} 0 0 1 ${r},${-r}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}V${y + hgt}Z`;
}

/** Days on the x-axis, two stacked series per day. `series` is [[key, label, class], …] from the baseline up. */
function stackedBars(rows, series) {
  return responsive(h('div', { class: 'chart' }), (W) => {
    const H = 220, L = 34, R = 4, T = 8, B = 22;
    const { top, steps } = scale(Math.max(...rows.map((r) => series.reduce((n, [k]) => n + r[k], 0))));
    const pw = W - L - R, ph = H - T - B;
    const slot = pw / rows.length;
    const bw = Math.max(2, Math.min(24, slot - Math.min(4, slot * 0.3)));
    const y = (v) => T + ph - (v / top) * ph;
    const every = Math.ceil(rows.length / Math.max(2, Math.floor(pw / 70)));
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': series.map(([, l]) => l).join(' and ') + ' per day' });
    for (const v of steps) svg.append(s('line', { class: 'grid-line', x1: L, x2: W - R, y1: y(v), y2: y(v) }), s('text', { class: 'axis', x: L - 8, y: y(v) + 3.5, 'text-anchor': 'end' }, nf.format(v)));
    rows.forEach((r, i) => {
      const x = L + i * slot + (slot - bw) / 2;
      const g = s('g', { class: 'col' });
      let base = 0;
      const live = series.filter(([k]) => r[k] > 0);
      live.forEach(([k, , cls], j) => {
        const y1 = y(base + r[k]), y0 = y(base);
        // 2px of surface between the stacked parts
        const gap = j > 0 ? 2 : 0;
        const hgt = Math.max(1, y0 - y1 - gap);
        g.append(s('path', { class: cls, d: barPath(x, y1, bw, hgt, j === live.length - 1) }));
        base += r[k];
      });
      const hit = s('rect', { class: 'hit', x: L + i * slot, y: T, width: slot, height: ph });
      hit.addEventListener('pointermove', (ev) => {
        g.classList.add('on');
        showTip(ev, dayLabel(r.day), [...series].reverse().map(([k, label, cls]) => [label, nf.format(r[k]), cls]));
      });
      hit.addEventListener('pointerleave', () => { g.classList.remove('on'); hideTip(); });
      g.append(hit);
      svg.append(g);
      if ((rows.length - 1 - i) % every === 0) svg.append(s('text', { class: 'axis', x: x + bw / 2, y: H - 6, 'text-anchor': 'middle' }, dayLabel(r.day)));
    });
    return svg;
  });
}

/** One measure over the days as a line; days without reports leave a gap. */
function lineChart(rows, key, unit, digits = 0) {
  return responsive(h('div', { class: 'chart' }), (W) => {
    const H = 150, L = 34, R = 46, T = 10, B = 22;
    const vals = rows.map((r) => r[key]);
    const { top, steps } = scale(Math.max(0, ...vals.filter((v) => v !== null)), 2);
    const pw = W - L - R, ph = H - T - B;
    const x = (i) => L + (rows.length > 1 ? (i / (rows.length - 1)) * pw : pw / 2);
    const y = (v) => T + ph - (v / top) * ph;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': `${key} per day` });
    for (const v of steps) svg.append(s('line', { class: 'grid-line', x1: L, x2: W - R, y1: y(v), y2: y(v) }), s('text', { class: 'axis', x: L - 8, y: y(v) + 3.5, 'text-anchor': 'end' }, num(v, digits)));
    let d = '', pen = false, lastI = -1;
    vals.forEach((v, i) => {
      if (v === null) return void (pen = false);
      d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      pen = true;
      lastI = i;
    });
    svg.append(s('path', { class: 'line c1', d, fill: 'none' }));
    const every = Math.ceil(rows.length / Math.max(2, Math.floor(pw / 80)));
    rows.forEach((r, i) => { if ((rows.length - 1 - i) % every === 0) svg.append(s('text', { class: 'axis', x: x(i), y: H - 6, 'text-anchor': i === rows.length - 1 ? 'end' : 'middle' }, dayLabel(r.day))); });
    if (lastI >= 0) svg.append(s('circle', { class: 'dot c1', cx: x(lastI), cy: y(vals[lastI]), r: 4 }), s('text', { class: 'end', x: x(lastI) + 9, y: y(vals[lastI]) + 4 }, `${num(vals[lastI], digits)}${unit}`));
    const cross = s('line', { class: 'cross', y1: T, y2: T + ph, visibility: 'hidden' });
    const dot = s('circle', { class: 'dot c1', r: 4, visibility: 'hidden' });
    const hit = s('rect', { class: 'hit', x: L, y: T, width: pw, height: ph });
    hit.addEventListener('pointermove', (ev) => {
      const box = svg.getBoundingClientRect();
      const i = Math.max(0, Math.min(rows.length - 1, Math.round(((ev.clientX - box.left - L) / pw) * (rows.length - 1))));
      const v = vals[i];
      cross.setAttribute('x1', x(i));
      cross.setAttribute('x2', x(i));
      cross.setAttribute('visibility', 'visible');
      dot.setAttribute('visibility', v === null ? 'hidden' : 'visible');
      if (v !== null) { dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(v)); }
      showTip(ev, dayLabel(rows[i].day), [['Median', v === null ? 'no reports' : `${num(v, digits)}${unit}`, 'c1'], ['Reports', nf.format(rows[i].n)]]);
    });
    hit.addEventListener('pointerleave', () => { cross.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); hideTip(); });
    svg.append(cross, dot, hit);
    return svg;
  });
}

/** Named counts as horizontal bars with the number and its share. */
function barList(items, { mono = false, label = (n) => n } = {}) {
  if (!items.length) return h('p', { class: 'empty' }, 'Nothing reported in this period.');
  const total = items.reduce((n, i) => n + i.count, 0);
  const max = Math.max(...items.map((i) => i.count));
  return h('ul', { class: 'bars' }, items.map((i) => {
    const fill = h('span', { class: 'fill' });
    fill.style.width = '0%';
    requestAnimationFrame(() => requestAnimationFrame(() => (fill.style.width = `${(i.count / max) * 100}%`)));
    return h('li', {},
      h('span', { class: mono ? 'name mono' : 'name', title: typeof label(i.name) === 'string' ? label(i.name) : i.name }, label(i.name)),
      h('span', { class: 'val' }, h('b', {}, nf.format(i.count)), `${num((i.count / total) * 100, total >= 1000 ? 1 : 0)}%`),
      h('span', { class: 'track' }, fill));
  }));
}

// ---------- building blocks ----------

const panel = (title, sub, ...body) => h('div', { class: 'panel' }, h('h4', {}, title), sub ? h('p', { class: 'sub' }, sub) : null, ...body);
const section = (title, ...body) => h('section', { class: 'ins-section' }, h('h3', {}, title), ...body);

function tile(label, value, unit, note, hero) {
  return h('div', { class: hero ? 'tile hero' : 'tile' },
    h('div', { class: 'k' }, label),
    h('div', { class: 'v' }, value, unit ? h('small', {}, unit) : null),
    note ? h('div', { class: 'd' }, note) : null);
}

/** "+12% vs. the 30 days before" for a count tile. */
function change(now, before, days) {
  if (!before) return now ? 'nothing in the period before' : null;
  const pct = Math.round(((now - before) / before) * 100);
  return [h('b', { class: pct >= 0 ? 'up' : 'down' }, `${pct >= 0 ? '▲ +' : '▼ '}${pct}%`), ` vs. the ${days} days before`];
}
const p95 = (q, unit, digits = 0) => (q.p95 === null ? null : [h('b', {}, `${num(q.p95, digits)}${unit}`), ' at the 95th percentile']);
const OS_NAMES = { windows: 'Windows', macos: 'macOS', linux: 'Linux', freebsd: 'FreeBSD' };
const HEALTH = { good: 'Good', medium: 'Medium', poor: 'Poor' };
const pretty = (code) => { const t = String(code).replace(/[_.-]+/g, ' '); return t.charAt(0).toUpperCase() + t.slice(1); };

function healthPanel(health) {
  const total = health.reduce((n, i) => n + i.count, 0);
  if (!total) return panel('Audio rating', 'The app\'s own rating of the audio path', h('p', { class: 'empty' }, 'Nothing reported in this period.'));
  const ordered = ['good', 'medium', 'poor'].map((k) => ({ name: k, count: health.find((i) => i.name === k)?.count ?? 0 }));
  return panel('Audio rating', 'The app\'s own rating of the audio path, per report',
    h('div', { class: 'status', role: 'img', 'aria-label': ordered.map((i) => `${HEALTH[i.name]} ${i.count}`).join(', ') },
      ordered.filter((i) => i.count).map((i) => { const el = h('span', { class: i.name, title: `${HEALTH[i.name]}: ${nf.format(i.count)}` }); el.style.flexGrow = String(i.count); return el; })),
    h('ul', { class: 'key' }, ordered.map((i) => h('li', { class: i.name }, HEALTH[i.name], h('span', { class: 'val' }, h('b', {}, nf.format(i.count)), `${num((i.count / total) * 100, 1)}%`)))));
}

// ---------- pages, filter and deep links ----------

const INSIGHT_PAGES = [['overview', 'Overview'], ['voice', 'Voice & audio'], ['connections', 'Connections'], ['sharing', 'Sharing'], ['hardware', 'Hardware'], ['systems', 'Systems'], ['compare', 'Compare'], ['raw', 'Raw data']];
const DIM_LABELS = { cpu_model: 'Processor model', cpu: 'Processor series', gpu_model: 'Graphics card model', gpu: 'Graphics card series', ram: 'Memory', os: 'System', os_distro: 'Distribution', os_version: 'System version', app_version: 'App version', transport: 'Transport', realtime: 'Real-time audio', codec: 'Codec', encoder: 'Encoder', resolution: 'Resolution', fps: 'Frame rate', kind: 'Source', mumpeer: 'mumpeer version', arch: 'Architecture' };
const VOICE_DIMS = ['cpu_model', 'cpu', 'gpu_model', 'gpu', 'ram', 'os', 'os_distro', 'os_version', 'app_version', 'transport', 'realtime'];
const SHARE_DIMS = ['codec', 'encoder', 'resolution', 'fps', 'gpu_model', 'gpu', 'cpu_model', 'cpu', 'os', 'os_distro', 'kind', 'app_version', 'mumpeer'];
// [key, heading, unit, digits]; for every column but the count, lower is better
const VOICE_COLS = [['n', 'Reports', '', 0], ['latency', 'Ping', ' ms', 0], ['totalLatency', 'Total latency', ' ms', 0], ['loss', 'Loss', '%', 1], ['jitter', 'Jitter', ' ms', 0], ['processing', 'Processing', ' ms', 1], ['processingMax', 'Slowest block', ' ms', 1], ['dropoutsPerHour', 'Dropouts/h', '', 2], ['lateFramesPerHour', 'Late frames/h', '', 1], ['notGoodPct', 'Not rated good', '%', 1], ['reconnectsPerHour', 'Reconnects/h', '', 2]];
const SHARE_COLS = [['n', 'Shares', '', 0], ['dropped', 'Dropped frames', '%', 1], ['droppedP95', 'Dropped, 95th pct.', '%', 1], ['duration', 'Length', 'time', 0], ['hardwarePct', 'On the graphics card', '%', 1]];
const groupName = (dim, name) => (dim === 'os' ? OS_NAMES[name] ?? name : dim === 'os_version' ? name.replace(/^(\w+)/, (m) => OS_NAMES[m] ?? m) : ['codec', 'transport'].includes(dim) ? name.toUpperCase() : ['encoder', 'kind', 'realtime'].includes(dim) ? pretty(name) : name);

function insightsHash(page = insightsPage, filter = insightsFilter) {
  const q = filter ? `?by=${encodeURIComponent(filter.by)}&name=${encodeURIComponent(filter.name)}` : '';
  return `#/insights/${page}${q}`;
}

/** Opens the page and filter the hash names: #/insights/voice?by=cpu_model&name=AMD%20Ryzen%207%205800X3D */
async function openInsights() {
  const m = /^#\/insights(?:\/([a-z]+))?(?:\?(.*))?$/.exec(location.hash) ?? [];
  const page = INSIGHT_PAGES.some(([k]) => k === m[1]) ? m[1] : 'overview';
  const params = new URLSearchParams(m[2] ?? '');
  const filter = params.get('by') && params.get('name') && DIM_LABELS[params.get('by')] ? { by: params.get('by'), name: params.get('name') } : null;
  const reload = !insightsData || JSON.stringify(filter) !== JSON.stringify(insightsFilter);
  insightsPage = page;
  insightsFilter = filter;
  $('ins-nav').replaceChildren(...INSIGHT_PAGES.map(([k, label]) => h('a', { href: insightsHash(k), 'aria-current': k === page ? 'page' : null }, label)));
  const chip = $('ins-filter');
  chip.hidden = !filter;
  if (filter) chip.replaceChildren(h('span', {}, h('small', {}, DIM_LABELS[filter.by]), groupName(filter.by, filter.name)), h('a', { href: insightsHash(page, null), class: 'x', 'aria-label': 'Remove the filter', title: 'Remove the filter' }, '×'));
  if (reload) await loadInsights();
  else renderInsights();
}

async function loadInsights() {
  const f = insightsFilter ? `&by=${encodeURIComponent(insightsFilter.by)}&name=${encodeURIComponent(insightsFilter.name)}` : '';
  [insightsData, insightsAll] = await Promise.all([
    api('GET', `/api/admin/telemetry?days=${insightsDays}${f}`),
    insightsFilter ? api('GET', `/api/admin/telemetry?days=${insightsDays}`) : null,
  ]);
  renderInsights();
}

async function setInsightsRange(days) {
  insightsDays = days;
  for (const b of $('ins-range').children) b.setAttribute('aria-pressed', String(Number(b.dataset.days) === days));
  await loadInsights();
}

/** The link that filters every page to one group. */
const filterLink = (by, name, label = groupName(by, name)) => h('a', { class: 'pick', href: insightsHash('overview', { by, name }), title: 'Show only these reports' }, label);

// ---------- group tables: compare, and find a model ----------

const tableState = {};
/**
 * A sortable table of groups from /groups with a search field. The sorted column carries bars so the
 * ranking reads at a glance; a click on a name filters all pages to that group.
 */
function groupTable(id, kind, dims, cols, title, hint) {
  const st = (tableState[id] ??= { dim: dims[0], sort: 'n', q: '' });
  const box = h('div', { class: 'panel compare' });
  const body = h('div', {});
  const search = h('input', { type: 'search', placeholder: id.startsWith('systems') ? 'Search, e.g. Arch or Windows 11' : id === 'models' ? 'Search, e.g. 5800X3D or RTX 4070' : 'Search groups', value: st.q, autocomplete: 'off', 'aria-label': 'Search groups' });
  let timer, data = null;
  const draw = () => {
    if (!data) return;
    const rows = [...data.groups].sort((a, b) => (b[st.sort] ?? -1) - (a[st.sort] ?? -1));
    const max = Math.max(0, ...rows.map((r) => r[st.sort] ?? 0));
    const cell = (r, [key, , unit, digits]) => {
      const v = r[key];
      const text = v === null || v === undefined ? '–' : unit === 'time' ? duration(v) : `${num(v, digits)}${unit}`;
      if (key !== st.sort) return h('td', { class: 'num' }, text);
      const bar = h('i', {});
      bar.style.width = `${max > 0 && v ? Math.max(2, (v / max) * 100) : 0}%`;
      return h('td', { class: 'num sorted' }, text, h('span', { class: 'cellbar' }, bar));
    };
    const hidden = data.hidden ? `${nf.format(data.hidden)} more ${data.hidden === 1 ? 'group has' : 'groups have'} fewer than ${data.minGroup} reports and no values of ${data.hidden === 1 ? 'its' : 'their'} own.` : '';
    body.replaceChildren(
      rows.length
        ? h('div', { class: 'scroll-x' }, h('table', { class: 'mini cmp' },
            h('thead', {}, h('tr', {}, h('th', {}, DIM_LABELS[st.dim]),
              cols.map(([key, label]) => h('th', { class: 'num', 'aria-sort': key === st.sort ? 'descending' : null },
                h('button', { type: 'button', class: 'sort', onclick: () => { st.sort = key; draw(); } }, label, key === st.sort ? ' ↓' : ''))))),
            h('tbody', {}, rows.map((r) => h('tr', {}, h('td', {}, filterLink(st.dim, r.name)), cols.map((c) => cell(r, c)))))))
        : h('p', { class: 'empty' }, st.q ? `Nothing with at least ${data.minGroup} reports matches "${st.q}".` : `No group has ${data.minGroup} reports or more in this period.`),
      h('p', { class: 'sub foot' }, `${nf.format(rows.length)} ${rows.length === 1 ? 'group' : 'groups'}. ${hidden}`));
  };
  const load = async () => {
    const params = new URLSearchParams({ kind, by: st.dim, days: insightsDays });
    if (st.q) params.set('q', st.q);
    data = await api('GET', `/api/admin/telemetry/groups?${params}`);
    draw();
  };
  search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { st.q = search.value.trim(); load().catch((e) => toast(e.message, true)); }, 220); });
  const seg = h('div', { class: 'seg wrap', role: 'group', 'aria-label': 'Group by' });
  const drawSeg = () => seg.replaceChildren(...dims.map((key) => h('button', { type: 'button', 'aria-pressed': String(key === st.dim), onclick: () => { st.dim = key; drawSeg(); load().catch((e) => toast(e.message, true)); } }, DIM_LABELS[key])));
  drawSeg();
  box.append(
    h('div', { class: 'compare-head' }, h('div', {}, h('h4', {}, title), h('p', { class: 'sub' }, hint)), search),
    dims.length > 1 ? seg : null, body);
  load().catch((e) => toast(e.message, true));
  return box;
}

// ---------- raw data ----------

const rawState = { table: 'metrics', q: '', offset: 0 };
const RAW_TABLES = [['metrics', 'Connection reports'], ['shares', 'Shares'], ['installs', 'Installs and updates']];
function rawPage() {
  const st = rawState;
  const body = h('div', {});
  const search = h('input', { type: 'search', placeholder: 'Search rows, e.g. 5800X3D or timeout', value: st.q, autocomplete: 'off', 'aria-label': 'Search rows' });
  let timer;
  const load = async () => {
    const params = new URLSearchParams({ table: st.table, days: insightsDays, offset: st.offset });
    if (st.q) params.set('q', st.q);
    const d = await api('GET', `/api/admin/telemetry/raw?${params}`);
    const go = (offset) => { st.offset = offset; load().catch((e) => toast(e.message, true)); };
    body.replaceChildren(
      d.rows.length
        ? h('div', { class: 'scroll-x' }, h('table', { class: 'mini raw' },
            h('thead', {}, h('tr', {}, d.columns.map((c) => h('th', {}, c.replace(/_/g, ' '))))),
            h('tbody', {}, d.rows.map((r) => h('tr', {}, d.columns.map((c) => h('td', { class: r[c] === null ? 'nil' : null }, r[c] === null ? '–' : r[c])))))))
        : h('p', { class: 'empty' }, 'No rows match.'),
      h('div', { class: 'pager' },
        h('span', { class: 'sub' }, d.total ? `${nf.format(d.offset + 1)}–${nf.format(d.offset + d.rows.length)} of ${nf.format(d.total)} rows, newest day first` : ''),
        h('button', { type: 'button', class: 'ghost', disabled: d.offset === 0, onclick: () => go(Math.max(0, d.offset - d.page)) }, '← Newer'),
        h('button', { type: 'button', class: 'ghost', disabled: d.offset + d.rows.length >= d.total, onclick: () => go(d.offset + d.page) }, 'Older →')));
  };
  search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { st.q = search.value.trim(); st.offset = 0; load().catch((e) => toast(e.message, true)); }, 220); });
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Table' });
  const drawSeg = () => seg.replaceChildren(...RAW_TABLES.map(([key, label]) => h('button', { type: 'button', 'aria-pressed': String(key === st.table), onclick: () => { st.table = key; st.offset = 0; drawSeg(); load().catch((e) => toast(e.message, true)); } }, label)));
  drawSeg();
  load().catch((e) => toast(e.message, true));
  return [h('div', { class: 'panel compare' },
    h('div', { class: 'compare-head' },
      h('div', {}, h('h4', {}, 'Stored rows, as they are'), h('p', { class: 'sub' }, 'Every row the service keeps for the chosen period. A row has the day it arrived and no ID, address or time; shares are stored apart from the report they came with. The filter above does not apply here.')),
      search),
    seg, body)];
}

// ---------- the pages ----------

/** "all reports: 106 ms" under a tile when a filter is set. */
function versus(pick, unit, digits = 0) {
  if (!insightsAll) return null;
  const v = pick(insightsAll);
  return v === null || v === undefined ? null : ['all reports: ', h('b', {}, `${num(v, digits)}${unit}`)];
}
const note = (...parts) => { const p = parts.filter(Boolean); return p.length ? p.flatMap((x, i) => (i ? [' · ', x] : [x])).flat() : null; };
const linked = (by) => ({ label: (n) => (n === 'Other' ? 'Other' : filterLink(by, n)) });

const PAGES = {
  overview(d) {
    const v = d.voice;
    return [
      h('div', { class: 'grid tiles' },
        tile('New installs', nf.format(d.totals.installs), null, change(d.totals.installs, d.previous.installs, d.days), true),
        tile('Updates', nf.format(d.totals.updates), null, change(d.totals.updates, d.previous.updates, d.days), true),
        tile('Connection reports', nf.format(d.totals.metrics), null, change(d.totals.metrics, d.previous.metrics, d.days), true),
        tile('Screen and camera shares', nf.format(d.totals.shares), null, change(d.totals.shares, d.previous.shares, d.days), true)),
      h('div', { class: 'grid wide' },
        panel('Installs and updates per day', 'One report per install or update, counted by the day it arrived (UTC)',
          h('div', { class: 'legend' }, h('span', {}, h('i', { class: 'c1' }), 'New installs'), h('span', {}, h('i', { class: 'c2' }), 'Updates')),
          stackedBars(d.perDay, [['installs', 'New installs', 'c1'], ['updates', 'Updates', 'c2']]),
          h('details', { class: 'astable' }, h('summary', {}, 'Show as table'),
            h('div', { class: 'scroll' }, h('table', { class: 'mini' },
              h('thead', {}, h('tr', {}, h('th', {}, 'Day'), h('th', { class: 'num' }, 'Installs'), h('th', { class: 'num' }, 'Updates'), h('th', { class: 'num' }, 'Connection reports'))),
              h('tbody', {}, [...d.perDay].reverse().map((r) => h('tr', {}, h('td', {}, r.day), h('td', { class: 'num' }, r.installs), h('td', { class: 'num' }, r.updates), h('td', { class: 'num' }, r.metrics)))))))),
        panel('Versions in use', 'Install, update and connection reports by app version', barList(d.versions, { mono: true, ...linked('app_version') }))),
      section('At a glance',
        h('div', { class: 'grid tiles' },
          tile('Total latency, mouth to ear', num(v.totalLatency.median), 'ms', note(p95(v.totalLatency, ' ms'), versus((a) => a.voice.totalLatency.median, ' ms'))),
          tile('Packet loss', num(v.loss.median, 1), '%', note(p95(v.loss, '%', 1), versus((a) => a.voice.loss.median, '%', 1))),
          tile('Reconnects', num(d.connections.reconnectsPerHour, 2), 'per hour', versus((a) => a.connections.reconnectsPerHour, '', 2)),
          tile('Dropped frames in shares', num(d.shares.dropped.median, 1), '%', note(p95(d.shares.dropped, '%', 1), versus((a) => a.shares.dropped.median, '%', 1)))),
        h('div', { class: 'grid cols' },
          healthPanel(v.health),
          panel('Operating system', null, barList(d.os, { label: (n) => filterLink('os', n) })),
          panel('Updated from', 'The version people had before an update', barList(d.updatesFrom, { mono: true })))),
    ];
  },

  voice(d) {
    const v = d.voice;
    return [
      h('div', { class: 'grid tiles' },
        tile('Ping to the server', num(v.latency.median), 'ms', note(p95(v.latency, ' ms'), versus((a) => a.voice.latency.median, ' ms')), true),
        tile('Total latency, mouth to ear', num(v.totalLatency.median), 'ms', note(p95(v.totalLatency, ' ms'), versus((a) => a.voice.totalLatency.median, ' ms')), true),
        tile('Packet loss', num(v.loss.median, 1), '%', note(p95(v.loss, '%', 1), versus((a) => a.voice.loss.median, '%', 1)), true),
        tile('Jitter', num(v.jitter.median), 'ms', note(p95(v.jitter, ' ms'), versus((a) => a.voice.jitter.median, ' ms')), true)),
      h('div', { class: 'grid cols' },
        panel('Ping', 'Median per day, ms', lineChart(v.perDay, 'latency', ' ms')),
        panel('Packet loss', 'Median per day, %', lineChart(v.perDay, 'loss', '%', 1)),
        panel('Jitter', 'Median per day, ms', lineChart(v.perDay, 'jitter', ' ms'))),
      h('div', { class: 'grid cols' },
        healthPanel(v.health),
        panel('Why audio was not rated good', 'The reason the app showed, per report', barList(v.issues, { label: pretty })),
        panel('By app version', 'Medians of the newest versions',
          v.byVersion.length
            ? h('table', { class: 'mini' },
                h('thead', {}, h('tr', {}, h('th', {}, 'Version'), h('th', { class: 'num' }, 'Reports'), h('th', { class: 'num' }, 'Ping'), h('th', { class: 'num' }, 'Loss'), h('th', { class: 'num' }, 'Jitter'))),
                h('tbody', {}, v.byVersion.map((r) => h('tr', {}, h('td', {}, filterLink('app_version', r.version)), h('td', { class: 'num' }, nf.format(r.n)), h('td', { class: 'num' }, `${num(r.latency)} ms`), h('td', { class: 'num' }, `${num(r.loss, 1)}%`), h('td', { class: 'num' }, `${num(r.jitter)} ms`)))))
            : h('p', { class: 'empty' }, 'Nothing reported in this period.'))),
      section('Audio engine',
        h('div', { class: 'grid tiles' },
          tile('Audio dropouts', num(v.dropoutsPerHour, 2), 'per hour', note('over all connected time', versus((a) => a.voice.dropoutsPerHour, '', 2))),
          tile('Late audio frames', num(v.lateFramesPerHour, 1), 'per hour', note('arrived after their slot', versus((a) => a.voice.lateFramesPerHour, '', 1))),
          tile('Bridged audio frames', num(v.concealedFramesPerHour, 1), 'per hour', note('filled in for missing ones', versus((a) => a.voice.concealedFramesPerHour, '', 1))),
          tile('Audio processing', num(v.processingAvg.median, 1), 'ms', note(v.processingMax.median === null ? null : [h('b', {}, `${num(v.processingMax.median, 1)} ms`), ' slowest block (median)'], versus((a) => a.voice.processingAvg.median, ' ms', 1))),
          tile('Jitter buffer', num(v.jitterBuffer.median), 'ms', p95(v.jitterBuffer, ' ms')),
          tile('Send bitrate', num(v.sendBitrate.median), 'kbit/s', v.serverLimit.median === null ? null : [h('b', {}, `${num(v.serverLimit.median)} kbit/s`), ' median server limit'])),
        h('div', { class: 'grid two' },
          panel('Transport', 'How voice reached the server', barList(v.transport, { label: (n) => filterLink('transport', n) })),
          panel('Real-time audio thread', 'Whether the system granted real-time priority', barList(v.realtime, { label: (n) => filterLink('realtime', n) })))),
    ];
  },

  connections(d) {
    const c = d.connections;
    return [
      h('div', { class: 'grid tiles' },
        tile('Connection reports', nf.format(d.totals.metrics), null, change(d.totals.metrics, d.previous.metrics, d.days), true),
        tile('Time connected', duration(c.duration.median), null, c.duration.p95 === null ? null : [h('b', {}, duration(c.duration.p95)), ' at the 95th percentile'], true),
        tile('Reconnects', num(c.reconnectsPerHour, 2), 'per hour', note(d.totals.metrics ? [h('b', {}, `${num((c.withReconnect / d.totals.metrics) * 100, 1)}%`), ' of connections had one'] : null, versus((a) => a.connections.reconnectsPerHour, '', 2)), true)),
      h('div', { class: 'grid cols' },
        panel('Error codes', 'Why connections failed or dropped', barList(c.errors, { label: pretty })),
        panel('mumpeer on the server', 'Relay version, where the server has one', barList(c.mumpeer, { mono: true })),
        panel('Mumbot on the server', 'Bot version, where the server has one', barList(c.mumbot, { mono: true }))),
    ];
  },

  sharing(d) {
    const sh = d.shares;
    return [
      h('div', { class: 'grid tiles' },
        tile('Shares', nf.format(d.totals.shares), null, change(d.totals.shares, d.previous.shares, d.days), true),
        tile('Dropped frames', num(sh.dropped.median, 1), '%', note(p95(sh.dropped, '%', 1), versus((a) => a.shares.dropped.median, '%', 1)), true),
        tile('Length of a share', duration(sh.duration.median), null, sh.duration.p95 === null ? null : [h('b', {}, duration(sh.duration.p95)), ' at the 95th percentile'], true)),
      h('div', { class: 'grid two' },
        panel('What was shared', null, barList(sh.kinds, { label: (n) => filterLink('kind', n) })),
        panel('Encoder', 'Graphics card or processor', barList(sh.encoders, { label: (n) => filterLink('encoder', n) }))),
      h('div', { class: 'grid cols' },
        panel('Codec', null, barList(sh.codecs, linked('codec'))),
        panel('Resolution', null, barList(sh.resolutions, { mono: true, ...linked('resolution') })),
        panel('Frame rate', null, barList(sh.fps, { label: (n) => filterLink('fps', `${n} fps`) }))),
      section('Compare shares',
        groupTable('sharing', 'shares', SHARE_DIMS, SHARE_COLS, 'Shares by …', 'Medians per group. Click a column to sort, a name to see only those reports.')),
    ];
  },

  hardware(d) {
    return [
      groupTable('models', 'voice', ['cpu_model', 'gpu_model', 'cpu', 'gpu'], VOICE_COLS, 'Find a model', 'Type part of a processor or graphics card name. Click a name to open every page for that model alone.'),
      section('What people run',
        h('div', { class: 'grid cols' },
          panel('Processor series', null, barList(d.cpu, linked('cpu'))),
          panel('Graphics card series', null, barList(d.gpu, linked('gpu'))),
          panel('Memory', 'Rounded to common sizes', barList(d.ram, { label: (n) => filterLink('ram', `${n} GB`) })))),
    ];
  },

  systems(d) {
    const share = (items, name) => { const t = items.reduce((n, i) => n + i.count, 0); const c = items.find((i) => i.name === name)?.count ?? 0; return t ? num((c / t) * 100, 0) : '–'; };
    return [
      h('div', { class: 'grid tiles' },
        tile('Windows', share(d.os, 'windows'), '%', 'of all reports', true),
        tile('Linux', share(d.os, 'linux'), '%', 'of all reports', true),
        tile('macOS', share(d.os, 'macos'), '%', 'of all reports', true),
        tile('FreeBSD', share(d.os, 'freebsd'), '%', 'of all reports', true),
        tile('Distributions and editions', nf.format(d.distro.filter((i) => i.name !== 'Other').length), null, 'with reports in this period', true)),
      groupTable('systems', 'voice', ['os_distro', 'os', 'os_version'], VOICE_COLS, 'Find a system', 'Type part of a distribution or edition, e.g. Arch or Windows 11. Click a name to open every page for that system alone.'),
      section('What people run',
        h('div', { class: 'grid cols' },
          panel('Operating system', null, barList(d.os, { label: (n) => filterLink('os', n) })),
          panel('Distribution', 'Linux distribution or system edition', barList(d.distro, linked('os_distro'))),
          panel('Architecture', null, barList(d.arch, { mono: true })))),
      section('Shares by system',
        groupTable('systems-shares', 'shares', ['os_distro', 'os'], SHARE_COLS, 'Screen sharing and cameras by system', 'Medians per group. Click a column to sort, a name to see only those reports.')),
    ];
  },

  compare() {
    return [
      groupTable('cmp-voice', 'voice', VOICE_DIMS, VOICE_COLS, 'Voice and audio by …', 'Medians per group. Click a column to sort, a name to see only those reports.'),
      groupTable('cmp-shares', 'shares', SHARE_DIMS, SHARE_COLS, 'Screen sharing and cameras by …', 'Medians per group. Click a column to sort, a name to see only those reports.'),
    ];
  },

  raw: rawPage,
};

function renderInsights() {
  const d = insightsData;
  const root = $('insights');
  if (!d) return;
  const any = d.totals.installs + d.totals.updates + d.totals.metrics + d.totals.shares + d.previous.metrics + d.previous.installs + d.previous.updates;
  if (!any && insightsPage !== 'raw') {
    root.replaceChildren(h('div', { class: 'card ins-empty' },
      h('h2', {}, d.filter ? 'No reports for this selection' : 'No reports yet'),
      h('p', {}, d.filter
        ? 'Nothing in this period matches the filter. Remove it or pick a longer period.'
        : 'Nothing has arrived in this period. Reports come only from people who switched on "Help improve Mumcord" in the app; it is off by default.'),
      d.filter ? null : h('p', { class: 'sub' }, 'The app sends to POST /api/v1/telemetry/install and POST /api/v1/telemetry/metrics. The README describes both.')));
    return;
  }
  root.replaceChildren(
    ...PAGES[insightsPage](d),
    h('p', { class: 'ins-note' },
      `${dayLabel(d.from)} to ${dayLabel(d.to)} (UTC). Reports carry no ID and only the day they arrived, so they cannot be linked to each other or to a person. `,
      `Install and update reports are deleted after ${d.retention.installDays} days, measurements after ${d.retention.metricsDays} days.`));
}
