import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/climate/ch07c.model.shared.js'; import * as V from '../content/climate/ch07c.viz.js'; import * as MATH from '../assets/js/viz/math.js';
import { CELLS, STATIONS, AIR, PROFILES } from '../content/climate/ch07c.data.shared.js';
export const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`);
/** Run a view without a browser. Records every drawn call; set controls by the start of their label. */
export function mount(view) {
  const cs = [], log = []; let draw, read; const add = (l, value, o, extra = {}) => { const c = { label: l, value, el: { hidden: false }, set(x) { this.value = x; }, ...extra }; cs.push(c); return c; };
  const stage = (o) => { const s = { o, el: { style: {} }, xr: o.x, yr: o.y, bounds: { x: o.x, y: o.y }, setView: (x, y) => { s.xr = x; s.yr = y; } }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (s.el.style.display !== 'none') log.push([o.title, k, a, s]); return s; }), set: (t, k, x) => { t[k] = x; return true; } }); };
  const v = { M: MATH, stage, select: (l, o, d) => add(l, d, o, { options: o }), slider: (l, a, b, d) => add(l, d, null, { min: a, max: b }), toggle: (l, d) => add(l, d), legend: (x) => { v.shown = x; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, ramp: () => [0, 0, 0], globe: () => ({ handle: (lon, lat) => (v.probe = { lon, lat }), invert: () => null, draw() {} }) };
  view(v); const find = (l) => { const c = cs.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  return { v, cs, log, run: (o = {}) => { for (const [k, x] of Object.entries(o)) find(k).value = x; log.length = 0; draw(); const r = read(); assert.ok(!/NaN|undefined|Infinity|null/.test(r), r); for (const [t, k, a] of log) assert.ok(!/NaN/.test(JSON.stringify(a, (_, x) => (typeof x === 'number' && !Number.isFinite(x) ? 'NaN' : x))), `${t} ${k}`); return r; } };
}
export const VIEWS = { henry: V.henryViz, revelle: V.revelleViz, acid: V.acidViz, pump: V.pumpViz };

test('constants and published check values (Guide to Best Practices, ch. 5; S = 35, 25 °C)', () => {
  const c = M.constants(25, 35); near(Math.log(c.K0), -3.5617, 1e-4); near(Math.log10(c.K1 / 1e6), -5.8472, 1e-4); near(Math.log10(c.K2 / 1e6), -8.966, 1e-4); near(Math.log(c.KB / 1e6), -19.7964, 1e-4); near(Math.log(c.KW / 1e12), -30.434, 5e-4); near(c.KA, 6.482e-7 * 1e12, 500);
  near(M.vapour(25, 0) * 101.325, 3.1698, 2e-4); near(M.wet(420, 25), 407, 0.5); near(1 - c.K0 / M.constants(25, 0).K0, 0.166, 0.002); near(M.constants(21, 35).K0 / M.constants(0, 35).K0, 0.5, 0.005);
  [[0, 62.9], [15, 37.5], [30, 25.2]].forEach(([t, k]) => near(M.constants(t, 35).K0 * 1000, k, 0.05));
});
test('the solver: published equilibria, round trips, conservation of carbon and charge', () => {
  near(M.fromP(308, 2300, M.constants(18, 35)).DIC / M.fromP(280, 2300, M.constants(18, 35)).DIC - 1, 0.0099, 1e-4);
  for (const [p, T, pH, om] of [[280, 0, 8.17, 1.81], [420, 0, 8.01, 1.31], [800, 0, 7.75, 0.75], [800, 28, 7.79, 2.32], [560, 20, 7.92, 2.26], [280, 20, 8.17, 3.59]]) { const w = M.fromP(p, 2300, M.constants(T, 35)); near(w.pH, pH, 0.012); near(w.omega, om, 0.006); }
  for (const [T, a, b] of [[0, 13.5, 16.1], [10, 10.9, 13], [20, 9.2, 10.7], [28, 8.2, 9.3]]) { const c = M.constants(T, 35); near(M.revelle(M.fromP(280, 2300, c).DIC, 2300, c), a, 0.06); near(M.revelle(M.fromP(420, 2300, c).DIC, 2300, c), b, 0.06); }
  for (const T of [0, 30]) for (const S of [0, 5, 35, 40]) for (const p of [5, 280, 5000, 1e6]) for (const A of [0, 50, 2600]) { const c = M.constants(T, S), w = M.fromP(p, A, c), u = M.fromC(w.DIC, A, c); near(w.TA, A, 1e-5 * (A + w.H + 1)); near(u.p / p, 1, 1e-5); near(w.co2 + w.hco3 + w.co3, w.DIC, 1e-9 * w.DIC); }
  for (const q of CELLS) { const c = M.constants(q.T, q.S), b = M.buffer(M.fromC(q.DIC, q.TA, c), c); near(b / M.revelle(q.DIC, q.TA, c), 1, 2e-5); assert.ok(b > 7); }
  const w = M.fromP(280, 2300, M.constants(20, 35)); near(w.hco3 / w.DIC, 0.88, 0.005); near(w.co3 / w.DIC, 0.12, 0.005); near(w.co2 / w.DIC, 0.0046, 1e-4); // the shares in the statement of 7.4
  near(M.pAt(1, 2295, M.constants(-1, 34)), 540, 1); near(M.pAt(1, 2100, M.constants(-1, 30)), 413, 1);
});
test('added carbon is accounted for to the last part', () => {
  for (const T of [0, 30]) for (const A of [0, 100, 1200, 2600]) for (const x of [1, 100, 400]) { const c = M.constants(T, 35), a = M.fromP(280, A, c), f = V.fates(a, M.fromC(a.DIC + x, A, c)); near(Object.values(f).reduce((p, q) => p + q, 0), x, 1e-4); for (const k in f) assert.ok(f[k] > -2e-3, `${k} ${T} ${A} ${x} ${f[k]}`); assert.equal(V.hundred(Object.values(f)).reduce((p, q) => p + q, 0), 100); }
});
test('warmed layer: 4% per kelvin, two thirds from solubility, a year against weeks; step size does not matter', () => {
  const z = M.warmed({ T0: 20, dT: 5, depth: 50 }), n = M.warmed({ T0: 20, dT: 5, depth: 50, steps: 1200 }); near(Math.log(z.jump.p / 400) / 5, 0.0408, 0.0005); near(Math.log(z.alone / 400) / Math.log(z.jump.p / 400), 0.65, 0.01); near(z.tau, 305, 1); near(z.inert, 16.7, 0.1); near(z.path.at(-1), n.path.at(-1), 1e-4); near((z.w0.DIC - z.end.DIC) / z.w0.DIC / 5, 0.004, 1e-4);
  const y = M.warmed({ T0: 8, dT: -8, depth: 20 }), y2 = M.warmed({ T0: 8, dT: -8, depth: 20, steps: 3000 }); near(y.path[60], y2.path[600], 0.02); assert.ok(y.path.at(-1) > y.path[0]);
});
test('three-box ocean: published pumps, conserved carbon, published switches', () => {
  const g = (o) => M.threeBox({ ppm: 280, ...o }).gradient; near(g(), 332.2, 1.5); near(g({ tissue: false, shells: false }), 141.1, 1.5); near(g({ shells: false, Tl: 10, Th: 10 }), 116.7, 0.3); near(g({ tissue: false, Tl: 10, Th: 10 }), 81.8, 0.3); near(g({ piston: 90 }), 329.7, 1.5); near(M.REFERENCE.P[1], 1.485, 1e-3); near(M.REFERENCE.P[2], 2.146, 1e-3);
  const o = { shells: false, Tl: 10, Th: 10 }, t = M.threeBox({ ppm: 280, ...o }).total; near(M.threeBox({ total: t, ...o, Ph: 0.0615 }).ppm, 164, 0.5); near(M.threeBox({ total: t, ...o, polar: 1e-6, Ph: 0 }).ppm, 142, 0.5);
  const off = { tissue: false, shells: false }; near(M.pumps(off).ppm, 427, 0.5); near(M.pumps({ Th: 21.5 }).ppm, 489, 0.6); near(M.pumps({ ...off, Th: 21.5 }).ppm, 708, 0.6); near(M.pumps({ shells: false }).ppm, 270, 0.5); near(M.pumps({ tissue: false }).ppm, 444, 0.5); near(M.pumps({ shells: false, perP: -15 }).ppm, 258, 0.6); near(M.pumps({ tissue: false, perP: 65 }).ppm, 465, 0.6); // nitrate counted with the soft tissue
  near(2280 / 1930, 1.18, 0.005); near(M.REFERENCE.C[2] / M.REFERENCE.C[0], 1.18, 0.01);
  for (const x of [off, {}, { used: 0, polar: 3 }, { used: 1, polar: 300 }, { used: 1, polar: 3 }, { Tl: 35.5, Th: 16 }]) { const z = M.pumps(x); assert.ok(z.ok); near(z.total / M.REFERENCE.total, 1, 1e-6); assert.ok(z.P[1] >= 0); near((z.C[2] - z.C[1]) * 80e6 * 1025 * 3.156e7 * (x.polar === undefined ? 1 : (20 + x.polar) / 80) * 1e-6 * M.PG, z.export[0] + z.export[1], 1e-6); } // Q (C_d − C_h) = F
  near(M.REFERENCE.total * M.PG, 36471, 2); near(M.pumps({ Tl: 22.5, Th: 3 }).ppm - 280, 10.5, 0.1); near(V.needed('t'), 12.4, 0.2);
});
test('measurements: sizes, plausible values, trends of Bates et al. (2014) within the errors', () => {
  assert.ok(CELLS.length > 1200); for (const c of CELLS) assert.ok(c.TA > 800 && c.DIC > 800 && c.T > -2.5 && c.T < 34 && c.S > 5 && Math.abs(c.lat) < 90); assert.equal(AIR.first + AIR.ppm.length - 1, 2025); near(AIR.ppm.at(-1), 427.35, 0.01);
  for (const [k, [p, e]] of Object.entries(V.BATES)) { const R = STATIONS[k].filter((r) => r[0] < 2013), t = M.trend(R.map((r) => r[0]), R.map((r) => M.fromC(r[4], r[3], M.constants(r[1], r[2])).pH)); assert.ok(Math.abs(t.slope - p) < 2 * Math.hypot(e, t.err), k + t.slope); }
  const x = PROFILES.npac.find((r) => r[0] === 1000); assert.deepEqual(x.slice(2, 6), [2841, 2352.8, 2372.8, 3]); const s = M.split(PROFILES.npac).find((r) => r.z === 3250); near(s.soft + s.shell + s.rest, s.gain, 1e-9); near(s.soft, 301, 1); near(M.split(PROFILES.natl).find((r) => r.z === 3250).soft, 151, 1);
});
test('trend: exact on a made-up line with a yearly cycle', () => { const t = Array.from({ length: 200 }, (_, i) => 1990 + i * 0.13), f = M.trend(t, t.map((x) => 3 - 0.02 * (x - 2000) + 0.5 * Math.sin(2 * Math.PI * x))); near(f.slope, -0.02, 1e-9); near(f.at(2000), 3, 1e-6); });

/** Points drawn as single dots stay inside their panel. */
const inside = (w) => { for (const [t, k, a, s] of w.log) if (k === 'dot' && s.xr) assert.ok(a[0] >= s.xr[0] - 1e-9 && a[0] <= s.xr[1] + 1e-9 && a[1] >= s.yr[0] - 1e-9 && a[1] <= s.yr[1] + 1e-9, `${t} ${a.slice(0, 2)} outside ${s.xr} ${s.yr}`); };
/** Every colour of the legend is drawn. */
const legendTrue = (w) => { const used = JSON.stringify(w.log.map((l) => l[2])); for (const e of w.v.shown) assert.ok(used.includes(`"${e[0]}"`) || e[0] === 'red', `legend: ${e[1]}`); };
test('every view at every corner of its controls: finite numbers, points inside, legends true', () => {
  for (const [name, view] of Object.entries(VIEWS)) { const w = mount(view); for (const mode of w.cs[0].options.map((o) => o.value)) {
    w.run({ show: mode }); const vis = w.cs.slice(1).filter((c) => !c.el.hidden), values = vis.map((c) => (c.options ? c.options.map((o) => o.value) : c.min === undefined ? [true, false] : [c.min, c.value, c.max])), keep = vis.map((c) => c.value), n = values.reduce((a, b) => a * b.length, 1), step = Math.max(1, Math.floor(n / 90));
    for (let i = 0; i < n; i += step) { let q = i; vis.forEach((c, j) => { c.value = values[j][q % values[j].length]; q = Math.floor(q / values[j].length); }); w.run(); inside(w); legendTrue(w); }
    vis.forEach((c, j) => { c.value = keep[j]; }); } }
});
test('readouts say what the text says', () => {
  const h = mount(V.henryViz); assert.match(h.run({ salinity: 0 }), /few ions form: 8\d% of the carbon is gas/); assert.match(h.run({ show: 'warm' }), /4\.0% per kelvin.*65%/); assert.match(h.run({ sudden: 0 }), /nothing moves/); assert.match(h.run({ show: 'sea' }), /about \*\*12 K\*\*[^]*\+33/);
  const c = mount(V.revelleViz); assert.match(c.run({ show: 'add', alkalinity: 0 }), /near 1/); assert.match(c.run({ show: 'map' }), /1\.0% of carbon/); c.v.probe.lon = 20; c.v.probe.lat = 15; assert.match(c.run(), /on land/);
  const a = mount(V.acidViz); assert.match(a.run({ show: 'acid' }), /still basic/); assert.match(a.run({ 'CO₂ pressure': 1e6 }), /really is acid/); assert.match(a.run({ show: 'zones' }), /none south of 60°S/); assert.match(a.run({ same: true, 'CO₂ in': 427 }), /none\*\* north/); assert.match(a.run({ show: 'seen', quantity: 'pH' }), /−0\.017 ± 0\.001/); assert.match(a.run({ station: 'IcelandSea', quantity: 'omega', 'trend from': 2005, 'trend to': 2012 }), /no clear trend/);
  const p = mount(V.pumpViz); assert.match(p.run({ soft: false, shells: false, temperature: 21.5 }), /708 ppm[^]*gradient is gone/); assert.match(p.run({ shells: true, temperature: 2 }), /444 ppm/); assert.match(p.run({ show: 'poles', 'polar phosphate': 100 }), /148 ppm/);
});
test('sentences that depend on the state agree with the numbers beside them', () => {
  const c = mount(V.revelleViz), factor = (r) => Number(r.match(/start, \*\*([\d.]+)\*\* now/)[1]);
  for (const T of [0, 20, 30]) for (const A of [0, 50, 100, 150, 2300]) for (const x of [1, 100, 400]) { const r = c.run({ show: 'add', temperature: T, alkalinity: A, 'CO₂ added': x }); assert.equal(/near 1,/.test(r), factor(r) < 1.25, r); }
  c.run({ temperature: 20, alkalinity: 50, 'CO₂ added': 1 }); assert.ok(c.log.find((l) => l[0].startsWith('Pressure runs') && l[1] === 'path')[2][0].filter((q) => q[0] <= 5).length > 20); // the curve is there for small additions too
  c.run({ temperature: 0, alkalinity: 2300, 'CO₂ added': 400 }); assert.ok(!c.v.shown.some((e) => e[0] === 'orange'));
  assert.match(c.run({ show: 'kinds', temperature: 20, alkalinity: 50, 'CO₂ pressure': 100 }), /very little carbon\.\*\*/);
  const polar = (p) => Number(c.run({ show: 'map', water: 'air', 'CO₂ in': p }).match(/beyond 60° latitude (\d+\.\d)/)[1]), tropics = (p) => Number(c.run({ 'CO₂ in': p }).match(/equator (\d+\.\d)/)[1]);
  assert.ok(polar(600) - polar(280) > tropics(600) - tropics(280)); assert.ok(polar(V.CREST) >= Math.max(...[600, 750, 800, 900, 950, 1200].map(polar))); assert.ok(polar(1200) < polar(V.CREST) && tropics(1200) > tropics(1000));
  assert.match(c.run({ 'CO₂ in': 1200 }), /already below its highest value of 19\.3/); assert.doesNotMatch(c.run({ 'CO₂ in': 800 }), /already below/);
  const a = mount(V.acidViz); for (let T = 0; T <= 30; T++) for (const p of [420, 3000, 3300, 4000, 4500, 4700, 4900, 5000, 5400, 11000, 18000, 1e6]) { const r = a.run({ show: 'acid', temperature: T, 'CO₂ pressure (': p }), [x, z] = [r.match(/pH \*\*([\d.]+)/), r.match(/neutral here: pH ([\d.]+)/)].map((q) => Number(q[1])); assert.equal(/still basic/.test(r), x > z, r); assert.equal(/acid/.test(r), x < z, r); assert.equal(/elow pH 7/.test(r.replace('not below pH 7', '')), x > z && x < 7, r); }
  assert.match(a.run({ temperature: 0 }), /neutral at about 3300 µatm and reaches pH 7 at about 4700/); assert.match(a.run({ show: 'seen' }), /−0\.016 ± 0\.002 per decade \(95% range\)/);
  const p = mount(V.pumpViz), dots = (x0, col) => p.log.filter(([t, k, q]) => k === 'dot' && q[2].color === col && t.startsWith('The three') && (q[0] > 7) === x0).length;
  for (const u of [0, 7.7, 60, 100]) for (const f of [3, 60, 300]) { const r = p.run({ show: 'poles', 'polar phosphate': u, exchange: f }), ppm = Number(r.match(/\*\*(\d+) ppm/)[1]); for (const s of [true, false]) { const g = dots(s, 'green'), q = dots(s, 'purple'); assert.ok(g + q <= 100 && Math.abs(q - (g + q) / 5) <= 0.5, `${g} ${q}`); } assert.ok(!/escapes before/.test(r) || ppm >= 300, r); }
  p.run({ show: 'pumps', shells: false }); assert.equal(dots(false, 'purple'), 0); assert.ok(dots(false, 'green') > 0); p.run({ shells: true, soft: false }); assert.equal(dots(false, 'green'), 0);
  assert.match(p.run({ show: 'real', where: 'npac' }), /has 131 µmol\/kg/); assert.match(p.run({ where: 'south' }), /Pacific sector[^]*as cold as the deep/); assert.doesNotMatch(p.run({ where: 'nsub' }), /cold alone|no gradient/);
  const top = p.run({ show: 'pumps', soft: false, shells: false }); assert.match(top, /holds 131 /);
  const h = mount(V.henryViz); h.run({ show: 'sea', warming: 14 }); const [, , q, s] = h.log.find((l) => l[1] === 'dot'); assert.ok(q[1] < s.yr[1] - 0.05 * (s.yr[1] - s.yr[0]));
});
