// Builds src/lib/world-map.json: the world (Equal Earth) and Europe enlarged (Lambert azimuthal
// equal-area), from Natural Earth via world-atlas. Usage: node gen.mjs <out.json> [worldRes=50]
import fs from "node:fs";
// Needs d3-geo, topojson-client and world-atlas (not dependencies of the site): install them
// somewhere and point MAP_DEPS at that node_modules folder.
const F = process.env.MAP_DEPS ?? new URL("./node_modules", import.meta.url).pathname;
const d3 = await import(`${F}/d3-geo/src/index.js`);
const topojson = await import(`${F}/topojson-client/src/index.js`);
const out = process.argv[2];
const WORLD_RES = process.argv[3] ?? "50";
const load = (r) => JSON.parse(fs.readFileSync(`${F}/world-atlas/countries-${r}m.json`, "utf8"));
const orig = JSON.parse(fs.readFileSync(new URL("./world-map.orig.json", import.meta.url), "utf8"));
const NAMES = orig.countries.map((c) => c.name);

const CC = Object.fromEntries(
  `Fiji FJ|Tanzania TZ|W. Sahara EH|Canada CA|United States of America US|Kazakhstan KZ|Uzbekistan UZ|Papua New Guinea PG|Indonesia ID|Argentina AR|Chile CL|Dem. Rep. Congo CD|Somalia SO|Kenya KE|Sudan SD|Chad TD|Haiti HT|Dominican Rep. DO|Russia RU|Bahamas BS|Falkland Is. FK|Norway NO|Greenland GL|Fr. S. Antarctic Lands TF|Timor-Leste TL|South Africa ZA|Lesotho LS|Mexico MX|Uruguay UY|Brazil BR|Bolivia BO|Peru PE|Colombia CO|Panama PA|Costa Rica CR|Nicaragua NI|Honduras HN|El Salvador SV|Guatemala GT|Belize BZ|Venezuela VE|Guyana GY|Suriname SR|France FR|Ecuador EC|Puerto Rico PR|Jamaica JM|Cuba CU|Zimbabwe ZW|Botswana BW|Namibia NA|Senegal SN|Mali ML|Mauritania MR|Benin BJ|Niger NE|Nigeria NG|Cameroon CM|Togo TG|Ghana GH|Côte d'Ivoire CI|Guinea GN|Guinea-Bissau GW|Liberia LR|Sierra Leone SL|Burkina Faso BF|Central African Rep. CF|Congo CG|Gabon GA|Eq. Guinea GQ|Zambia ZM|Malawi MW|Mozambique MZ|eSwatini SZ|Angola AO|Burundi BI|Israel IL|Lebanon LB|Madagascar MG|Palestine PS|Gambia GM|Tunisia TN|Algeria DZ|Jordan JO|United Arab Emirates AE|Qatar QA|Kuwait KW|Iraq IQ|Oman OM|Vanuatu VU|Cambodia KH|Thailand TH|Laos LA|Myanmar MM|Vietnam VN|North Korea KP|South Korea KR|Mongolia MN|India IN|Bangladesh BD|Bhutan BT|Nepal NP|Pakistan PK|Afghanistan AF|Tajikistan TJ|Kyrgyzstan KG|Turkmenistan TM|Iran IR|Syria SY|Armenia AM|Sweden SE|Belarus BY|Ukraine UA|Poland PL|Austria AT|Hungary HU|Moldova MD|Romania RO|Lithuania LT|Latvia LV|Estonia EE|Germany DE|Bulgaria BG|Greece GR|Turkey TR|Albania AL|Croatia HR|Switzerland CH|Luxembourg LU|Belgium BE|Netherlands NL|Portugal PT|Spain ES|Ireland IE|New Caledonia NC|Solomon Is. SB|New Zealand NZ|Australia AU|Sri Lanka LK|China CN|Taiwan TW|Italy IT|Denmark DK|United Kingdom GB|Iceland IS|Azerbaijan AZ|Georgia GE|Philippines PH|Malaysia MY|Brunei BN|Slovenia SI|Finland FI|Slovakia SK|Czechia CZ|Eritrea ER|Japan JP|Paraguay PY|Yemen YE|Saudi Arabia SA|Cyprus CY|Morocco MA|Egypt EG|Libya LY|Ethiopia ET|Djibouti DJ|Uganda UG|Rwanda RW|Bosnia and Herz. BA|Macedonia MK|Serbia RS|Montenegro ME|Kosovo XK|Trinidad and Tobago TT|S. Sudan SS`
    .split("|")
    .map((s) => [s.slice(0, -3), s.slice(-2)]),
);
const NO_CODE = new Set(["N. Cyprus", "Somaliland"]);
for (const n of NAMES) if (!CC[n] && !NO_CODE.has(n)) throw new Error("no code: " + n);

// Tiny countries the outlines lack (or that would be a speck): a dot at the capital.
const DOTS = { MT: [14.5146, 35.8989], SG: [103.8198, 1.3521], LI: [9.5209, 47.141], MC: [7.4246, 43.7384], SM: [12.4578, 43.9424], VA: [12.4534, 41.9029], HK: [114.1694, 22.3193] };

const r1 = (n) => Math.round(n * 10) / 10;

// ── projections ──────────────────────────────────────────────────────
const LAT_N = 84, LAT_S = -57.5;
const world = d3.geoEqualEarth().fitWidth(960, { type: "Sphere" });
{
  const top = world([0, LAT_N])[1] - 3;
  const [tx, ty] = world.translate();
  world.translate([tx, ty - top]);
}
const WORLD_H = Math.ceil(world([0, LAT_S])[1] + 3);

const EU_W = 600, EU_PAD = 10;
const euFit = { type: "MultiPoint", coordinates: [[-24.6, 65.4], [-16, 66.6], [-9.5, 37], [-5.6, 36], [14.4, 35.75], [24.8, 34.9], [33, 34.55], [44.8, 37.2], [44.8, 39.7], [40.2, 49.6], [25.8, 71.2], [31.1, 70.4], [31.6, 62.9]] };
const europe = d3.geoAzimuthalEqualArea().rotate([-13, -53]).fitWidth(EU_W - 2 * EU_PAD, euFit);
{
  const [[x0, y0]] = d3.geoPath(europe).bounds(euFit);
  const [tx, ty] = europe.translate();
  europe.translate([tx + EU_PAD - x0, ty + EU_PAD - y0]);
}
const EU_H = Math.ceil(d3.geoPath(europe).bounds(euFit)[1][1] + EU_PAD);
const europeRaw = d3.geoAzimuthalEqualArea().rotate(europe.rotate()).scale(europe.scale()).translate(europe.translate());
europe.clipExtent([[-4, -4], [EU_W + 4, EU_H + 4]]);

// ── simplify a topology arc by arc, measured in a projection's pixels, so shared borders stay shared ──
function decodeArcs(t) {
  const { scale: [kx, ky], translate: [dx, dy] } = t.transform;
  return t.arcs.map((arc) => { let x = 0, y = 0; return arc.map(([a, b]) => { x += a; y += b; return [x * kx + dx, y * ky + dy]; }); });
}
function dp(points, proj, tol) {
  const n = points.length;
  if (n <= 2) return points;
  const P = points.map((p) => proj(p) ?? [1e9, 1e9]);
  const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1;
  const stack = [[0, n - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = P[a], [bx, by] = P[b];
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
    let max = -1, at = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = P[i];
      let d;
      if (len2 === 0) d = Math.hypot(px - ax, py - ay);
      else { const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)); d = Math.hypot(px - ax - t * dx, py - ay - t * dy); }
      if (d > max) { max = d; at = i; }
    }
    if (max > tol) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return points.filter((_, i) => keep[i]);
}
function simplified(t, proj, tol) {
  return { type: "Topology", objects: t.objects, arcs: decodeArcs(t).map((a) => dp(a, proj, tol)) };
}
const features = (t) => new Map(topojson.feature(t, t.objects.countries).features.map((f) => [f.properties.name, f]));

// ── projected rings of a geometry (after clipping), for areas and label points ──
function rings(projection, geometry) {
  const out = []; let cur;
  const ctx = { moveTo(x, y) { cur = [[x, y]]; out.push(cur); }, lineTo(x, y) { cur.push([x, y]); }, closePath() {}, arc() {}, beginPath() {} };
  d3.geoPath(projection, ctx)(geometry);
  return out.filter((r) => r.length >= 3);
}
const inside = (rs, x, y) => {
  let c = false;
  for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const edgeDist = (rs, x, y) => {
  let m = Infinity;
  for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [ax, ay] = r[j], [bx, by] = r[i];
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0;
    m = Math.min(m, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return m;
};
// The point deepest inside a shape (a coarse pole of inaccessibility): where a label or tooltip points.
function innerPoint(rs) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of rs) for (const [x, y] of r) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  let best = [(x0 + x1) / 2, (y0 + y1) / 2], bd = -1, step = Math.max(x1 - x0, y1 - y0) / 24 || 1;
  const scan = (cx, cy, half, s) => {
    for (let x = cx - half; x <= cx + half + 1e-9; x += s) for (let y = cy - half; y <= cy + half + 1e-9; y += s) {
      if (!inside(rs, x, y)) continue;
      const d = edgeDist(rs, x, y);
      if (d > bd) { bd = d; best = [x, y]; }
    }
  };
  scan((x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0) / 2, step);
  for (let k = 0; k < 3; k++) { const b = best; scan(b[0], b[1], step, step / 4); step /= 4; }
  return best.map(r1);
}

// One Polygon per part; parts that simplification flattened (a ring of under three corners, which d3
// would read as "everything else on the globe") are dropped.
const polygons = (f) =>
  (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates)
    .map((c) => ({ type: "Polygon", coordinates: c.filter((r) => new Set(r.map(String)).size >= 3) }))
    .filter((g) => g.coordinates.length && new Set(g.coordinates[0].map(String)).size >= 3 && d3.geoArea(g) < 2);

// Path data as short as it gets: tenths of a pixel, relative moves, no separator that can be left out.
const num = (t) => { const neg = t < 0; t = Math.abs(t); const i = Math.floor(t / 10), f = t % 10; return (neg ? "-" : "") + (i || !f ? i : "") + (f ? "." + f : ""); };
function compact(rs) {
  let out = "";
  for (const r of rs) {
    const P = r.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]);
    let [px, py] = P[0], seg = "", dot = false, n = 0;
    for (let i = 1; i < P.length; i++) {
      const dx = P[i][0] - px, dy = P[i][1] - py;
      if (!dx && !dy) continue;
      for (const v of [dx, dy]) {
        const t = num(v);
        seg += (seg === "" || t[0] === "-" || (t[0] === "." && dot) ? "" : " ") + t;
        dot = t.includes(".");
      }
      px = P[i][0]; py = P[i][1]; n++;
    }
    if (n >= 2) out += "M" + P[0][0] / 10 + "," + P[0][1] / 10 + "l" + seg + "z";
  }
  return out;
}

function draw(projection, feature, minArea) {
  const path = d3.geoPath(projection).digits(1);
  const parts = polygons(feature).map((g) => ({ g, a: Math.abs(path.area(g)) })).filter((p) => p.a > 0).sort((a, b) => b.a - a.a);
  if (!parts.length) return null;
  const keep = parts.filter((p, i) => i === 0 || p.a >= minArea);
  const d = compact(keep.flatMap((p) => rings(projection, p.g)));
  if (!d) return null;
  return { d, c: innerPoint(rings(projection, keep[0].g)), main: keep[0].g };
}

// ── world ────────────────────────────────────────────────────────────
const tWorld = WORLD_RES === "110" ? load(110) : simplified(load(50), (p) => world(p), 0.42);
const fWorld = features(tWorld);
const tEurope = simplified(load(50), (p) => europeRaw(p), 0.36);
const fEurope = features(tEurope);

const countries = NAMES.map((name) => {
  const fw = fWorld.get(name);
  if (!fw) throw new Error("not in world set: " + name);
  const w = draw(world, fw, WORLD_RES === "110" ? 0 : 0.7);
  const c = { cc: CC[name] ?? null, name, d: w.d, c: w.c };
  const fe = fEurope.get(name);
  if (!fe) throw new Error("not in europe set: " + name);
  const e = draw(europe, fe, 0.5);
  if (e) {
    // "whole": the main body lies inside the Europe view, so that panel is the place to read it.
    const [[x0, y0], [x1, y1]] = d3.geoPath(europeRaw).bounds(e.main);
    const whole = x0 >= 0 && y0 >= 0 && x1 <= EU_W && y1 <= EU_H;
    const area = Math.abs(d3.geoPath(europe).area(e.main));
    if (whole || area > 12) Object.assign(c, { e: e.d, ec: e.c, whole });
  }
  return c;
});

const dots = Object.fromEntries(Object.entries(DOTS).map(([k, ll]) => {
  const w = world(ll).map(r1), e = europeRaw(ll).map(r1);
  const inEu = e[0] > 0 && e[1] > 0 && e[0] < EU_W && e[1] < EU_H;
  return [k, inEu ? { w, e } : { w }];
}));

// ── furniture: the sea, a faint grid, the frame of the Europe view on the world ──
const line = (pts) => "M" + pts.map((p) => p.map(r1).join(",")).join("L");
const seq = (a, b, s) => { const o = []; for (let v = a; s > 0 ? v <= b + 1e-9 : v >= b - 1e-9; v += s) o.push(v); return o; };
const sea = line([
  ...seq(LAT_N, LAT_S, -1.5).map((la) => world([180, la])),
  ...seq(LAT_S, LAT_N, 1.5).map((la) => world([-180, la])),
]) + "Z";
const worldGrid = [
  ...seq(-150, 150, 30).map((lo) => line(seq(LAT_S, LAT_N, 1.5).map((la) => world([lo, la])))),
  ...[-30, 0, 30, 60].map((la) => line([world([-180, la]), world([180, la])])),
].join("");
const euGrid = d3.geoPath(europe).digits(1)(d3.geoGraticule().step([10, 10])()) ?? "";
const edge = (a, b, n = 24) => seq(0, n - 1, 1).map((i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
const frame = line([...edge([0, 0], [EU_W, 0]), ...edge([EU_W, 0], [EU_W, EU_H]), ...edge([EU_W, EU_H], [0, EU_H]), ...edge([0, EU_H], [0, 0])].map((p) => world(europeRaw.invert(p)))) + "Z";

const data = {
  world: { width: 960, height: WORLD_H, sea, grid: worldGrid, frame },
  europe: { width: EU_W, height: EU_H, grid: euGrid },
  countries,
  dots,
};
fs.writeFileSync(out, JSON.stringify(data));
const sum = (k) => countries.reduce((a, c) => a + (c[k]?.length ?? 0), 0);
console.log({ WORLD_RES, WORLD_H, EU_H, worldChars: sum("d"), europeChars: sum("e"), inEurope: countries.filter((c) => c.e).length, whole: countries.filter((c) => c.whole).map((c) => c.cc).join(" "), partial: countries.filter((c) => c.e && !c.whole).map((c) => c.name).join(", "), bytes: fs.statSync(out).size, dots });
