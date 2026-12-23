import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/climate/ch07b.model.shared.js'; import * as V from '../content/climate/ch07b.viz.js'; import chapter from '../content/climate/ch07-b.js';
import { C13_MLO, CO2, EMISSIONS, FLASKS, ISOTOPES, LONG, NINO, OXYGEN } from '../content/climate/ch07b.data.shared.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));

test('data: complete, in order, published values', () => {
  assert.equal(LONG.mlo.length, 825); near(LONG.mlo[0][1], 315.71, 1e-9); near(LONG.mlo.at(-1)[1], 429.18, 1e-9); near(LONG.mlo.at(-1)[0], 2026 + 10.5 / 12, 1e-9); assert.equal(LONG.brw.length, 628); assert.equal(LONG.spo.length, 591);
  for (const d of [...Object.values(LONG), ...FLASKS.map((s) => s.data), NINO, C13_MLO]) d.forEach((p, i) => assert.ok(Number.isFinite(p[1]) && (!i || p[0] > d[i - 1][0])));
  assert.equal(ISOTOPES.length, 174); assert.equal(CO2.length, 176); assert.equal(EMISSIONS.length, 176); near(CO2[109], 315.98, 1e-9); near(CO2[175], 427.35, 1e-9); near(ISOTOPES[0][0], -6.59, 1e-9); near(ISOTOPES[173][0], -8.63, 1e-9); near(Math.max(...ISOTOPES.map((r) => r[1])), 684.2, 0.05); assert.equal(ISOTOPES.findIndex((r) => r[1] === 684.2), 115);
  assert.deepEqual(M.STATIONS.map((s) => s.lat), [...M.STATIONS.map((s) => s.lat)].sort((a, b) => b - a)); says('7.10', '315.98 ppm (1959)', '427.35 ppm (2025)', '429.18');
  near((CO2[119] - CO2[109]) / 10, 0.86, 0.005); near((CO2[169] - CO2[159]) / 10, 2.4, 0.005);
});
test('split: recovers a made-up record, and adds up', () => {
  const t = LONG.mlo.map((p) => p[0]), f = (q) => 330 + 1.5 * (q - 1992) + 0.01 * (q - 1992) ** 2 + 3 * Math.cos(2 * Math.PI * q) - Math.sin(4 * Math.PI * q);
  for (const trend of ['curve', 'window']) near(M.split(t.map((q) => [q, f(q)]), { trend, H: 2 }).rms, 0, trend === 'curve' ? 1e-6 : 0.02);
  for (const trend of ['line', 'curve', 'window']) for (const H of [0, 2]) { const s = M.split(LONG.mlo, { trend, H }); LONG.mlo.forEach((p, i) => near(s.base[i] + s.cycle[i] + s.rest[i], p[1], 1e-9)); }
});
test('Mauna Loa fits as checked independently', () => {
  [[1, 0.956], [2, 0.768], [3, 0.766]].forEach(([H, r]) => near(M.split(LONG.mlo, { H }).rms, r, 0.002)); const s = M.split(LONG.mlo, { H: 2 }).at(0); near(s.swing, 6.36, 0.06); near(s.tHigh * 365, 137, 4); near(s.tLow * 365, 273, 4);
  const w = M.STATIONS.find((q) => q.id === 'brw'); near(M.windowFit(w.data, 2016, 6).swing, 18.1, 0.06); near(M.windowFit(LONG.spo, 2016, 6).swing, 1.2, 0.06);
  for (const [id, s, e, k] of [['brw', 0.83, 0.09, 24], ['mlo', 0.17, 0.04, 17]]) { const z = M.swings(LONG[id], 6); near(z.line.slope * 10, s, 0.005); near(z.line.se * 10, e, 0.005); near(100 * (z.line.at(z.points.at(-1).mid) / z.line.at(z.points[0].mid) - 1), k, 0.5); } for (let w = 4; w <= 10; w++) assert.ok(!M.swings(LONG.spo, w).clear); assert.ok(M.swings(LONG.brw, 6).clear && M.swings(LONG.mlo, 6).clear);
});
test('a trend in the swing needs six windows and a 99% range without zero', () => {
  const station = (id) => M.STATIONS.find((s) => s.name.startsWith(id)).data; for (const [name, w, n] of [['Kiritimati', 6, 3], ['Mace Head', 9, 3], ['Syowa', 9, 3], ['Cold Bay', 10, 3], ['Cape Grim', 7, 5]]) { const z = M.swings(station(name), w); assert.equal(z.points.length, n); assert.equal(z.line, null, name); }
  let some = 0; for (const s of M.STATIONS) for (let w = 4; w <= 10; w++) { const z = M.swings(s.data, w); if (!z.line) continue; some++; assert.ok(z.points.length >= 6 && z.line.se * 10 > 0.02); assert.ok(z.range > 2.9 * z.line.se); } assert.ok(some > 40);
});
test('slow wiggles: judged without the season, whatever season was fitted', () => {
  for (const id of ['brw', 'mlo', 'spo']) for (const trend of ['line', 'curve']) for (const H of [0, 1, 2, 4]) for (const grow of [false, true]) assert.ok(M.split(LONG[id], { trend, H, grow }).likeness > 0.6);
  for (const H of [0, 2]) near(M.split(LONG.mlo, { trend: 'window', width: 1.5, H }).likeness, 0, 0.06); for (const H of [1, 2, 4]) assert.ok(M.split(LONG.mlo, { trend: 'window', width: 15, H }).likeness > 0.65);
  // El Niño in CO₂ as the running sum of the index four months earlier: how much of it a window leaves in the rest, compared with the cubic
  const at = new Map(NINO.map(([t, x]) => [Math.round(t * 12 - 0.5), x])), sum = new Map(); let s = 0; for (let k = 1957.75 * 12; k < 2027 * 12; k++) sum.set(k, (s += at.get(k - 4) / 12));
  const t = LONG.mlo.map((p) => p[0]), y = t.map((q) => sum.get(Math.round(q * 12 - 0.5))), rms = (a) => Math.sqrt(a.reduce((p, q) => p + q * q, 0) / a.length), all = M.split(t.map((q, i) => [q, y[i]]), { H: 0 }).rms, left = (w) => { const z = M.smooth(t, y, w); return rms(y.map((x, i) => x - z[i])) / all; };
  assert.ok(left(1.5) < 0.05 && left(4) < 0.2 && left(8) > 0.3 && left(15) > 0.45);
});
test('growth agrees with the NOAA table; El Niño leads', () => {
  const g = M.yearlyGrowth(LONG.mlo), noaa = { 1959: 0.94, 1973: 1.18, 1987: 2.06, 1998: 2.97, 2015: 2.95, 2016: 3.03, 2022: 1.85, 2023: 3.31, 2024: 3.33, 2025: 2.23 }; assert.equal(g.length, 67); g.forEach(([y, x]) => { if (noaa[y]) near(x, noaa[y], 0.08, y); });
  const r = (k, skip) => M.ninoFit(g, NINO, k, skip).r, all = Array.from({ length: 31 }, (_, i) => [i - 12, r(i - 12)]).slice(1).sort((a, b) => b[1] - a[1]); assert.ok([3, 4].includes(all[0][0])); assert.ok(r(-6) < 0.1); assert.ok(r(4, (y) => y >= 1991 && y <= 1993) > r(4) + 0.1);
});
test('carbon model: conservation, resolution, steady state', () => {
  for (const parts of [M.recorded(), ...Object.keys(M.SUSPECTS).map((k) => M.accuse(k, 600))]) for (const q of M.run(parts)) near(q.air + q.sea + q.land, q.dug, 1e-8);
  const still = M.run([]).at(-1); near(still.ppm, CO2[0], 1e-9); near(still.d13, -6.59, 1e-9); near(still.D14, ISOTOPES[0][1], 1e-6); near(M.run([], { swap: 0 }).at(-1).D14, ISOTOPES[0][1], 1e-6);
  const a = M.run(M.recorded()).at(-1), b = M.run(M.recorded(), { steps: 20, nz: 40 }).at(-1); near(a.ppm, b.ppm, 0.4); near(a.d13, b.d13, 0.01); near(a.D14, b.D14, 0.7); near(a.o2 / b.o2, 1, 0.003);
  near(M.run(M.recorded(), { swap: 0 }).at(-1).ppm, a.ppm, 1e-9); near(M.PER_MEG * 10.5 * 1.38, 32.6, 0.1);
});
test('recorded emissions fit all records; AR6 and published anchors', () => {
  const r = M.run(M.recorded()), J = M.judge(r); assert.ok(Object.values(J).every((q) => q.ok)); near(r[169].sea, 173, 23); near(J.co2.model, 421, 1); near(J.c13.model, -8.63, 0.05); near(r[165].D14, -130, 25, 'Graven 2020 without bombs, 2015'); near(M.BOOKS.fossil, 478, 1); near(M.BOOKS.land, 241, 1); near(J.o2.seen, -21.1, 0.05);
  let sea = 0; for (let y = 160; y < 170; y++) sea += EMISSIONS[y][3] / 10; near((r[170].sea - r[160].sea) / 10, sea, 0.4); near(ISOTOPES[100][1] - ISOTOPES[0][1], -17.8, 0.1); says('7.11', 'about 18‰ from 1850', '+684‰ (1965)', 'about 21 per meg', '−8.6‰ by 2023');
});
test('each suspect fails as the text says', () => {
  const v = (who, a, d) => { const J = M.judge(M.run(M.accuse(who, a, d))); return [J.co2, J.c13, J.c14, J.o2].map((q) => (q.ok ? 1 : 0)).join(''); };
  assert.equal(v('volcano', 515), '1010'); assert.equal(v('volcano', 515, -12), '1010'); assert.equal(v('sea', 520), '1000'); assert.equal(v('plants', 1105), '1101'); assert.equal(v('fossil', 515), '1111'); says('7.11', 'about 515 PgC', 'twice as much');
});
test('mixing numbers and the two paths', () => {
  near(M.mixed(CO2[0] + 279 / M.PGC_PER_PPM, -26), -12.7, 0.15); near(((591 * 0.995) / 870 - 1) * 1000, -323, 2); near(M.naiveSource(), -13.3, 0.05); const L = M.yearlyLoop(LONG.mlo, C13_MLO); near(L.source, -27, 0.1); assert.ok(L.slope < 0);
  const r = M.run(M.recorded(), { swap: 0 }).at(-1); near(r.d13, -14.9, 0.05); near(r.D14, -460, 1); near(r.added, 720, 0.5); near(r.air, 282.5, 0.6); near((CO2[173] - CO2[0]) * M.PGC_PER_PPM, 283, 0.5); let sea = 0; for (let y = 0; y < 173; y++) sea += EMISSIONS[y][3]; near(r.dug - 282.7 - sea, 6.4, 0.5); near(r.land, 16, 0.5); says('7.11', '283 PgC', '720 PgC', '−15‰ and −460‰', '+16 PgC', 'about +6'); says('7.11', 'about −13‰', '−27‰', 'about −320‰');
});
test('what moves radiocarbon', () => {
  for (const y of [1958, 1975, 2010]) { const p = M.pushes(y, 10); near(p.seen, p.fossil + p.rest, 1e-9); } assert.ok(M.pushes(1980, 10).rest < 0 && M.pushes(1995, 10).rest > 0); near(M.pushes(1990, 10).rest, 0, 1.5);
  let low = 1970; for (let y = 1970; y <= 2023; y++) if (M.atoms(y) < M.atoms(low)) low = y; for (let y = 1993; y <= 2003; y++) near(M.atoms(y) / M.atoms(low), 1, 0.004, y); assert.ok(M.atoms(1988) > M.atoms(low) * 1.02 && M.atoms(2023) > M.atoms(2003) * 1.03); for (let y = 2003; y < 2023; y++) assert.ok(M.atoms(y + 1) > M.atoms(y) * 0.9998); says('7.11', 'hardly changed from about 1993 to 2003');
});
/** Run a view without a browser: set controls by the start of their label, get readout, legend and the stages with their calls. */
function mount(view) {
  const c = {}, stages = []; let legend, draw, read; const add = (l, x, o = {}) => (c[l] = { value: x, el: {}, set(y) { this.value = y; o.onChange?.(); } });
  view({ select: (l, _, x, o) => add(l, x, o), toggle: (l, x, o) => add(l, x, o), slider: (l, a, b, x, o) => Object.assign(add(l, x, o), { min: a, max: b }), stage: (o) => { const s = { el: { style: {} }, xr: o.x, yr: o.y, o, calls: [] }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'setView') { t.xr = a[0]; t.yr = a[1]; } t.calls.push([k, ...a]); }) }); }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  return (set) => { for (const [k, x] of Object.entries(set)) { const key = Object.keys(c).find((q) => q.startsWith(k)); assert.ok(key, k); c[key].value = x; } stages.forEach((s) => { s.calls.length = 0; }); draw(); return { text: read(), legend, on: stages.filter((s) => s.el.style.display !== 'none'), c }; };
}
/** Every colour of the legend is drawn, every coloured mark is in the legend, no number is broken. */
const sound = (r, tag) => {
  assert.ok(!/NaN|undefined|Infinity|−0\.0*(?![0-9])/.test(r.text), `${tag}: ${r.text}`); const used = new Set(); for (const s of r.on) { assert.ok([...s.xr, ...s.yr].every(Number.isFinite) && s.yr[1] > s.yr[0]); for (const [, ...a] of s.calls) for (const x of a) if (x && typeof x === 'object' && typeof x.color === 'string') used.add(x.color); }
  const named = new Set(r.legend.map((l) => l[0])); named.forEach((n) => assert.ok(used.has(n), `${tag}: ${n} in the legend, not drawn`)); used.forEach((u) => assert.ok(named.has(u) || ['faint', 'ink', 'muted', 'green', 'red'].includes(u), `${tag}: ${u} drawn, not in the legend`));
};
test('7.10: views at the ends and in awkward combinations', () => {
  const go = mount(V.keelingViz); for (const station of ['brw', 'mlo', 'spo']) for (const trend of ['line', 'curve', 'window']) for (const waves of [0, 1, 4]) for (const span of [6, 69]) for (const w of [1.5, 15]) sound(go({ show: 'split', station, trend, waves, 'years shown': span, 'window of': w, 'let the season': span === 6 }), `${station} ${trend} ${waves}`);
  assert.match(go({ station: 'mlo', trend: 'curve', waves: 1, 'let the season': false }).text, /not caught/); assert.match(go({ waves: 2 }).text, /it is caught/); assert.match(go({ trend: 'line' }).text, /bends/); for (const station of ['brw', 'mlo', 'spo']) for (const trend of ['line', 'curve', 'window']) { assert.match(go({ station, trend, waves: 0 }).text, /still in the rest/); assert.match(go({ station, trend, waves: 3 }).text, /it is caught/); }
  for (let k = 0; k < M.STATIONS.length; k++) for (const y of [1962, 1984, 2016, 2023]) for (const w of [4, 10]) sound(go({ show: 'places', 'north to south': k, 'six years': y, 'length of': w }), `${k} ${y}`);
  assert.match(go({ 'north to south': 0, 'six years': 1962 }).text, /too few months/); assert.match(go({ 'north to south': 9, 'six years': 2016, 'length of': 6 }).text, /Only 3 separate windows of 6 years: too few/);
  for (const waves of [0, 1, 2, 4]) { assert.match(go({ show: 'split', station: 'mlo', trend: 'window', 'window of': 15, waves }).text, /shorter ones stay in the rest\. Part of the El Niño/); const r = go({ 'window of': 1.5, waves }).text; assert.match(r, /Most of the El Niño wiggles have gone/); assert.ok(!/cannot follow/.test(r)); }
  assert.match(go({ trend: 'curve', waves: 0 }).text, /still in the rest\. It hides/); const months = go({ show: 'growth' }).c['El Niño index taken earlier by (months)'], g = M.yearlyGrowth(LONG.mlo); for (let k = months.min; k <= months.max; k++) assert.ok(M.ninoFit(g, NINO, k).rows.every((r) => Number.isFinite(r.x)), `index complete at ${k}`);
  for (const k of [-11, -1, 0, 1, 4, 18]) for (const calm of [false, true]) sound(go({ show: 'growth', 'El Niño index': k, 'leave out': calm }), `lag ${k}`);
});
test('7.11: views at the ends and in awkward combinations', () => {
  const go = mount(V.suessViz); for (const w of ['volcano', 'sea', 'plants', 'fossil', 'books']) for (const a of [0, 515, 1105, 1200]) for (const d of [0, 1]) sound(go({ show: 'suspects', source: w, 'carbon added': a, 'δ¹³C of the volcanic': d ? 0 : -12, 'δ¹³C of the fuel': d ? -19 : -44 }), `${w} ${a}`);
  assert.match(go({ source: 'volcano', 'carbon added': 515 }).text, /carbon-13 and oxygen fail\*\*/); assert.match(go({ source: 'books', 'δ¹³C of the fuel': -26 }).text, /All four records fit/); assert.match(go({ source: 'plants', 'carbon added': 1105 }).text, /carbon-14 fails/); assert.match(go({ show: 'mixing', 'simple mixing': -26, 'two-way': 0 }).text, /−14\.9‰\*\* in 2023, below the −12\.7‰ .* all 720 PgC .* the 283 PgC that stayed/);
  for (const s of [-40, -27, -13.5, 0]) for (const x of [0, 50, 100]) sound(go({ show: 'mixing', 'simple mixing': s, 'two-way': x }), `${s} ${x}`);
  for (let y = 1955; y <= 2018; y++) for (const near of [false, true]) { const r = go({ show: 'bomb', 'ten years': y, 'look closely': near }); sound(r, `bomb ${y}`); const n = r.text.match(/Fossil carbon alone: \*\*([+−][\d.]+)\*\*; everything else: \*\*([+−]?[\d.]+)\*\*/); assert.ok(n, r.text); if (/holds against/.test(r.text)) assert.ok(n[2].startsWith('+') && / fell from/.test(r.text), r.text); }
});
