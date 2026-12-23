import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/climate/ch08d.model.shared.js';
import { CORES, SEDIMENT_1263, SHELLS_1262, SHIFTS, ZONE14, EDGE_CURVES, PLANETS } from '../content/climate/ch08d.data.shared.js';
import { petmViz, zoneViz, CLUES, NOW_RATE, limeBefore, START_1262, SEEN, BAND_RUNS, bandRun, isoLine } from '../content/climate/ch08d.viz.js';
import part from '../content/climate/ch08-d.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b} ± ${tol}`);
const text = (n) => { const l = part.items.find((i) => i.num === n); return ['statement', 'idea', 'caption', 'scope'].map((k) => l[k]).join('\n'); };

/** Run a view without a browser: controls by label, last readout and legend, handles, shared state. */
function mount(viz) {
  const controls = {}, log = { nan: 0 }, handles = [], shared = {}; let draw, reader, legend; const byKey = [];
  const stage = (o) => new Proxy({ el: { style: {} } }, { get: (t, k) => (k in t ? t[k] : k === 'X' || k === 'Y' ? (x) => x : k === 'handle' ? (x, y) => { const h = { x, y, dragging: false, set(a, b) { assert.ok(Number.isFinite(a) && Number.isFinite(b)); this.x = a; this.y = b; } }; handles.push(h); return h; } : (...a) => { const flat = (x) => { if (typeof x === 'number') { if (Number.isNaN(x)) log.nan++; } else if (Array.isArray(x)) x.forEach(flat); }; if (k === 'clip') a[0](); else a.forEach(flat); return undefined; }) });
  const add = (label, value, extra = {}) => { const c = { label, value, el: { hidden: false }, set(x) { this.value = x; }, ...extra }; byKey.push(c); controls[label] ??= c; return c; };
  viz({ slider: (l, a, b, x, o = {}) => add(l, x, { a, b, fmt: o.fmt }), toggle: (l, x) => add(l, x), select: (l, o, x, q = {}) => add(l, x, { options: o.map((z) => z.value), onChange: q.onChange }), button: (l) => add(l, 0), stage, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { reader = f; }, color: () => '#000', onCleanup() {}, invalidate() {}, shareState: (k, o) => { shared[k] = o; } });
  return { controls, all: byKey, handles, shared, read(set = {}) { for (const [k, x] of Object.entries(set)) { assert.ok(controls[k], k); controls[k].value = x; } draw(); const s = reader(); assert.ok(!/NaN|undefined|Infinity|null|object/.test(s), s); assert.equal(log.nan, 0, `NaN drawn: ${s}`); for (const c of byKey) if (c.fmt) assert.ok(!/NaN|undefined/.test(c.fmt(c.value))); return s; }, legend: () => legend.map((r) => r[1]) };
}
const MASS = 'carbon released (PgC)', SRC = 'δ¹³C of its source (‰)', YEARS = 'duration of the release (years)', WARM = 'warming for doubled CO₂ (°C)', CLUE = 'second clue in the map', MUD = 'mud gathering in 1000 years (cm)';

test('8.9 carbon and its isotopes are conserved; without a release nothing happens', () => {
  for (const [mass, source, years] of [[500, -70, 100], [3000, -50, 5000], [20000, -5, 300], [20000, -30, 50000]]) { const r = M.release({ mass, source, years }), c = r.check; near((c.held - c.given - c.melted - c.lime) / mass, 0, 1e-3, `${mass}`); for (const q of r) assert.ok(q.ppm > 0 && q.pH > 6 && q.pH < 9 && Number.isFinite(q.d13)); }
  const q = M.release({ mass: 0, source: -50, years: 1000 }); near(q.at(-1).ppm, 900, 3); near(Math.min(...q.map((p) => p.d13)), 0, 0.02);
});
test('8.9 the result does not depend on the time step', () => { for (const o of [{ mass: 3000, source: -50, years: 5000 }, { mass: 12000, source: -11, years: 300 }]) { const a = M.summary(M.release(o)), b = M.summary(M.release({ ...o, fine: 3 })); near(a.ppm / b.ppm, 1, 0.015); near(a.d13 / b.d13, 1, 0.02); near(a.dpH, b.dpH, 0.01); near(a.rise, b.rise, 60); } });
test('8.9 mass balance', () => {
  near(M.BEFORE.all, 33420, 60); near(M.massFor(-60, 3), 1700, 60); near(M.massFor(-25, 3), 4300, 80); assert.ok(M.massFor(-5, 3) > M.massFor(-25, 3) && M.massFor(-25, 3) > M.massFor(-60, 3));
  for (const [M0, d, want] of [[40000, -60, 2069], [40000, -25, 5217], [40000, -11, 13333]]) near(M.massFor(d, 3, M0, 1), want, 2); // values of the fact file
});
test('8.9 comparison with published results not used for the adjustment', () => {
  const s = M.summary(M.release({ mass: 3000, source: -50, years: 5000 })); near(s.ppm / 900 - 1, 0.7, 0.05); assert.ok(s.T > 1 && s.T < 3.5); // Zeebe et al. 2009: CO2 up by less than about 70%, 1 to 3.5 °C
  near(s.rise / 1000, 0.5, 0.1); for (const years of [3000, 20000]) for (const mass of [3000, 10000]) assert.ok(M.summary(M.release({ mass, source: -25, years })).rise < 2000);
  const slow = M.summary(M.release({ mass: 5000, source: -25, years: 20000 })), fast = M.summary(M.release({ mass: 5000, source: -25, years: 200 })); assert.ok(fast.dpH > slow.dpH && fast.rise > slow.rise);
});
test('8.9 lost lime', () => { near(M.lost(0.5, 0.9), 0.889, 0.001); near(M.lost(0.9, 0.9), 0, 1e-12); near(M.lost(0, 0.9), 1, 1e-12); });
test('8.9 the cores', () => {
  assert.deepEqual(CORES.map((c) => c.depth), [1500, 1850, 2600, 3200, 3600]); const low = { 1262: 0.4, 1263: 1.3, 1265: 30, 1266: 0.4, 1267: 0.92 };
  for (const c of CORES) { near(Math.min(...c.lime.map((p) => p[1])), low[c.site], 1e-9); assert.ok(limeBefore(c) > 0.79 && limeBefore(c) < 0.95); assert.ok(c.lime.every((p, i, a) => !i || p[0] >= a[i - 1][0])); }
  near(START_1262, 1.29, 0.09); near(Math.min(...SHELLS_1262.map((p) => p[1])), -0.44, 0.01); assert.ok(!SHELLS_1262.some((p) => p[0] > 0 && p[0] < 60)); near(Math.min(...SEDIMENT_1263.map((p) => p[1])), -0.87, 1e-9);
  const all = [...SHIFTS.walvis, ...SHIFTS.shelf, 2.08, 2.54, 2.59, 2.64, 2.76, 3.28, 12, 7.93]; assert.equal(all.length, 20); assert.equal(all.filter((x) => x >= 2.2 && x <= 4.7).length, 15);
});
test('8.9 readouts at the ends of every slider', () => {
  const v = mount(petmViz);
  for (const c of CORES) for (const h of [-60, 0, 5, 30, 120]) { const s = v.read({ show: 'cores', 'core, by the depth of the sea then': c.site, 'height above the base of the clay (cm)': h }); assert.match(s, /lime/); }
  for (const m of [500, 3000, 20000]) for (const d of [-70, -5]) for (const y of [100, 50000]) for (const w of [1.5, 6.5]) v.read({ show: 'try', [MASS]: m, [SRC]: d, [YEARS]: y, [WARM]: w });
  for (const c of ['pH', 'ppm', 'T']) for (const w of [1.5, 6.5]) for (const y of [100, 50000]) { const s = v.read({ [CLUE]: c, [WARM]: w, [YEARS]: y }); assert.match(s, /purple band/); }
  for (const m of [500, 20000]) for (const y of [100, 5000, 50000]) for (const g of [0.5, 30]) assert.match(v.read({ show: 'fast', [MASS]: m, [YEARS]: y, [MUD]: g, [SRC]: -50 }), /PgC a year/);
  assert.match(v.read({ [MASS]: 11300, [YEARS]: 1000 }), /today’s pace\./); assert.match(v.read({ [MASS]: 20000, [YEARS]: 100 }), /times faster than people emit today/);
});
test('8.9 the isotope band of the map agrees with the gauge at every duration', () => {
  const formula = (s) => M.massFor(s, 3), fall = (mass, source, years, S2) => -M.summary(M.release({ mass, source, years, S2 })).d13;
  for (const [years, S2] of [[100, 3], [1000, 3], [5000, 1.5], [5000, 6.5], [50000, 3]]) {
    const rows = BAND_RUNS.map((q) => bandRun(q, years, S2));
    for (const want of [2.2, 3, 4.7]) for (const [s, m] of isoLine(rows, want).filter((p, i) => i % 10 === 0 && p[1] >= 500 && p[1] <= 20000)) near(fall(m, s, years, S2), want, 0.05, `${years} yr ${s} ‰ ${m}`);
    const mid = isoLine(rows, 3).find((p) => p[0] === -50)[1]; if (years <= 1000) assert.ok(mid < 0.8 * formula(-50)); if (years === 50000) assert.ok(mid > 1.1 * formula(-50));
  }
});
test('8.9 a difference too small to measure is never called visible; no false reason for a missing sample; the lime line is only compared', () => {
  const v = mount(petmViz); for (const m of [500, 1000, 3000]) for (const d of [-5, -6, -11]) for (const g of [0.5, 1.5]) { const s = v.read({ show: 'fast', [MASS]: m, [SRC]: d, [YEARS]: 50000, [MUD]: g }), gap = Number(s.match(/at most ([\d.]+)‰/)[1]); if (gap < SEEN) assert.match(s, /too little to see/); else assert.doesNotMatch(s, /too little/); }
  assert.match(v.read({ [MASS]: 500, [SRC]: -5, [YEARS]: 50000, [MUD]: 0.5 }), /too little to see/);
  const has = (y) => { v.read({ show: 'fast', [YEARS]: y }); return v.legend().some((t) => /5000-year/.test(t)); }; assert.ok(!has(5000) && has(300));
  let none = 0; for (const c of CORES) for (let h = -60; h <= 120; h++) { const s = v.read({ show: 'cores', 'core, by the depth of the sea then': c.site, 'height above the base of the clay (cm)': h }); if (/mud without lime/.test(s)) { none++; assert.ok(Number(s.match(/([\d.]+)% lime\*\*/)[1]) < 10, s); } } assert.ok(none > 0);
  assert.match(v.read({ 'core, by the depth of the sea then': '1263', 'height above the base of the clay (cm)': -60 }), /starts there, at −18\.5 cm.*\n.*within 3 cm here\./s);
  for (const [m, d, y, w] of [[20000, -5, 100, 1.5], [20000, -5, 100, 6.5], [500, -70, 50000, 3]]) assert.doesNotMatch(v.read({ show: 'try', [MASS]: m, [SRC]: d, [YEARS]: y, [WARM]: w }), /cannot|NaN/);
});
test('8.9 the lime line: no release that fits the other clues lifts it by 2 km; the added factor and what it does', () => {
  let most = 0; for (const years of [100, 1000, 5000, 20000]) for (const S2 of [1.5, 3, 4.5, 6.5]) for (const mass of [1500, 3000, 5000, 7000, 10000, 14000, 20000]) { const s = M.summary(M.release({ mass, source: -20, years, S2 })); if (CLUES.filter((c) => c.key === 'T' || c.key === 'pH' || c.key === 'ppm').every((c) => c.get(s) >= c.lo * 0.95 && c.get(s) <= c.hi * 1.05)) most = Math.max(most, s.rise); } assert.ok(most > 300 && most < 1500, `${most}`);
  const factor = (2 / (1 - 0.0833 * 3.8)) ** 2.4; near(factor, 13.2, 0.1); assert.ok(M.before({ ...M.PETM, k: M.PETM.k / factor }).c < 0); for (const f of [0.3, 2]) near(M.summary(M.release({ mass: 3000, source: -50, years: 5000, par: { k: M.PETM.k * f } })).rise, 500, 70);
});
test('8.9 claims in the text', () => {
  const v = mount(petmViz), s = v.read({ show: 'try', [MASS]: 5600, [SRC]: -20, [YEARS]: 9900, [WARM]: 4 }); assert.match(s, /other four clues fit/);
  assert.match(v.read({ [MASS]: 20000, [SRC]: -6, [YEARS]: 1000, [WARM]: 3 }), /passes 3 of the five cores/);
  assert.match(v.read({ show: 'fast', [MASS]: 3000, [SRC]: -50, [YEARS]: 300, [MUD]: 1.5 }), /hard to tell apart/); assert.match(v.read({ [MUD]: 20 }), /could tell them apart/);
  near(NOW_RATE / 1.5, 7.5, 0.1); assert.equal(CLUES.length, 5); for (const w of ['1700', '4300', '33{,}400', '11.3', '15 of the 20']) assert.ok(text('8.9').includes(w), w);
});
test('handles and share links: a restored handle changes nothing unless it is dragged', () => {
  for (const viz of [petmViz, zoneViz]) { const v = mount(viz); v.read(); const old = v.all.map((c) => c.value); for (const h of v.handles) { h.x = -11; h.y = 777; h.onDrag(); } assert.deepEqual(v.all.map((c) => c.value), old); }
  const v = mount(petmViz); v.read({ show: 'try' }); const h = v.handles[0]; h.dragging = true; h.x = -200; h.y = 1e9; h.onDrag(); assert.equal(v.controls[SRC].value, -70); assert.equal(v.controls[MASS].value, 20000);
  const z = mount(zoneViz); z.read(); const st = Object.values(z.shared)[0]; st.set(2); z.read(); near(Math.atan2(z.handles[0].y, z.handles[0].x), 2, 1e-9); assert.equal(st.get(), 2); assert.ok(!st.validate(NaN));
});

test('8.10 published limits', () => {
  const at = (n, T = 5780) => M.distance(1, M.edge(n, T)); near(at('venus'), 0.75, 0.001); near(at('runaway'), 0.95, 0.001); near(at('max'), 1.676, 0.001); near(at('mars'), 1.768, 0.001); near(at('runaway5'), 0.917, 0.001); near(at('runaway01'), 1.005, 0.001);
  for (const [T, a, b] of [[2600, 0.913, 0.223], [3400, 0.93, 0.244], [4500, 0.975, 0.285], [7200, 1.296, 0.436]]) { near(M.edge('runaway', T), a, 0.002); near(M.edge('max', T), b, 0.002); }
  for (const [who, d] of Object.entries(M.INNER)) if (who !== 'yang13') near(M.distance(1, M.inner(who, 5780)), d, 0.001, who); near(M.flux(0.75, 1.524), 0.323, 0.001); assert.equal(Object.keys(ZONE14).length, 6);
  assert.ok(M.inner('yang13', 3000) > 1.5 * M.inner('leconte13', 3000)); assert.equal(M.inner('yang13', 5780), M.inner('leconte13', 5780));
});
test('8.10 curves close the energy balance and give the edges of the column model', () => {
  for (const m of ['0.1', '1', '5']) for (const [k, X] of [['hot', EDGE_CURVES.hotT], ['cold', EDGE_CURVES.coldP]]) { const [o, a, s] = EDGE_CURVES[m][k]; assert.ok(o.length === X.length && a.length === X.length && s.length === X.length); X.forEach((x, i) => near(o[i] / (s[i] * (1 - a[i]) * M.QUARTER), 1, 0.012, `${m} ${k} ${x}`)); }
  assert.equal(M.hotBalance(1).state, 'runaway'); assert.equal(M.hotBalance(1.107).state, 'runaway'); near(M.hotBalance(0.9).T, 274, 1); assert.equal(M.coldBalance(0.355).state, 'none'); near(M.coldBalance(0.43).p, 2.2, 0.15); near(Math.max(...EDGE_CURVES['1'].hot[0]), 279.4, 0.1); near(M.coldBalance(0.3).low, 0.356, 0.001);
});
test('8.10 the planets', () => {
  const ok = PLANETS.filter((p) => p[1] >= 2600); assert.equal(PLANETS.length - ok.length, 7); const n = (who, w) => ok.filter((p) => w.includes(M.placeOf(p[2], p[1], who))).length; assert.equal(n('leconte13', ['in']), 28); assert.equal(n('leconte13', ['in', 'edge']), 45); assert.ok(n('kopparapu13', ['in']) <= 28 && n('wolf13', ['in']) >= 28 && n('yang13', ['in']) > 40);
  for (const p of PLANETS) assert.ok(/^[MSLE]$/.test(p[5]) && /^[TRV]$/.test(p[6]) && p[2] > 0);
});
test('8.10 readouts at the ends', () => {
  const v = mount(zoneViz), D = 'distance of the planet (AU)'; assert.match(v.read(), /place of Earth.*Inside the zone/);
  for (const star of ['sun', 'young', 'k442', 'prox', 'own']) for (const d of [0.01, 1, 1.524, 1.7, 6]) for (const who of Object.keys(M.INNER)) for (const m of ['0.1', '1', '5']) { const s = v.read({ show: 'belt', star, [D]: d, 'hot edge after': who, planet: m }), z = s.match(/Strict zone: ([\d.]+) AU to ([\d.]+) AU; generous: ([\d.]+) AU to ([\d.]+)/).slice(1).map(Number); assert.ok(z[2] <= z[0] && z[0] < z[1] && z[1] < z[3], s); }
  for (const L of [0.001, 10]) for (const T of [2600, 7200]) v.read({ star: 'own', 'brightness of the star (Sun = 1)': L, 'temperature of the star (K)': T });
  const stars = v.all.filter((c) => c.label === 'starlight (Earth = 1)'); for (const m of ['0.1', '1', '5']) for (const e of ['hot', 'cold']) for (const f of [0, 0.3, 0.6, 1]) { for (const c of stars) c.value = c.a + f * (c.b - c.a); v.read({ show: 'why', edge: e, planet: m }); }
  for (let i = 1; i <= PLANETS.length; i++) for (const o of [true, false]) v.read({ show: 'real', 'look at planet no.': i, 'only planets with a measured mass': o, 'hot edge after': i % 2 ? 'yang13' : 'kasting93' });
  assert.match(v.read({ show: 'belt', star: 'prox', [D]: 6 }), /1\/24,000 of\*\* the starlight/); for (const star of ['sun', 'k442', 'prox']) for (const d of [0.01, 0.05, 0.2, 1, 3, 6]) assert.doesNotMatch(v.read({ star, [D]: d }), /\*\*0(\.0+)? times/);
  for (const who of Object.keys(M.INNER)) { const s = v.read({ show: 'real', 'only planets with a measured mass': true, 'hot edge after': who }), k = PLANETS.filter((p) => p[1] >= 2600 && p[5] === 'M' && M.placeOf(p[2], p[1], who) === 'in').length; assert.ok(s.includes(`**${k} planets with a measured mass**`), s); }
  assert.ok(M.edge('max', 5780) < 0.43 && M.placeOf(0.431, 5780) === 'in'); near(M.coldBalance(0.431).p, 2, 0.3);
  assert.match(v.read({ show: 'belt', star: 'young', [D]: 1.524, 'hot edge after': 'leconte13', planet: '1' }), /Between the strict/);
});
test('fields', () => { assert.equal(part.items.length, 2); for (const i of part.items) { const w = i.statement.replace(/\$\$[\s\S]*?\$\$/g, '').split(/\s+/).length; assert.ok(w >= 60 && w <= 150, `${i.num} ${w}`); assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(text(i.num))); } });
