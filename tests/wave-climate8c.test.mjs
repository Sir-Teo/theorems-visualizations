import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/climate/ch08c.model.shared.js'; import * as V from '../content/climate/ch08c.viz.js'; import * as D from '../content/climate/ch08c.data.shared.js';
import { stommelEquilibria } from '../content/climate/ch05.shared.js'; import chapter from '../content/climate/ch08-c.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = (n) => { const i = chapter.items.find((x) => x.num === n); return ['statement', 'idea', 'caption', 'scope'].map((k) => i[k]).join('\n'); };
/** Run a view without a browser: controls are plain objects, stages accept every call and check that coordinates are finite. */
function mount(viz) {
  const C = {}, H = [], calls = { n: 0 }; let draw, read, legend; const el = () => ({ style: {}, hidden: false });
  const stage = () => { const s = { el: el() }; return new Proxy(s, { get: (o, k) => k in o ? o[k] : k === 'handle' ? (x, y, q) => { const h = { x, y, dragging: false, visible: true, move(a) { [h.x, h.y] = q.constrain(a, y); } }; H.push(h); return h; } : k === 'clip' ? (f) => f() : (...a) => { calls.n++; const bad = (v) => (typeof v === 'number' ? !Number.isFinite(v) : Array.isArray(v) ? v.some(bad) : false); assert.ok(!bad(a.slice(0, 4)), `${String(k)} gets a non-finite number`); } }); };
  const v = { stage, slider: (l, a, b, x, o) => (C[l] = { value: x, min: a, max: b, el: el(), o }), select: (l, opt, x) => (C[l] = { value: x, opt: opt.map((q) => q.value ?? q), el: el() }), toggle: (l, x) => (C[l] = { value: x, opt: [true, false], el: el() }), legend: (q) => { legend = q; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, shareState() {} };
  viz(v); return { C, H, set(o) { for (const [k, x] of Object.entries(o)) { assert.ok(C[k], k); C[k].value = x; } return this; }, run() { draw(); const t = read(); assert.ok(t.length > 40 && !/NaN|undefined|Infinity|null|--|−−/.test(t), t); assert.ok(legend.length); return t; } };
}
/** Every combination of the ends and defaults of the visible controls. */
function sweep(w) { const keys = Object.keys(w.C).filter((k) => k !== 'show' && !w.C[k].el.hidden), out = []; const go = (i) => { if (i === keys.length) { out.push([Object.fromEntries(keys.map((k) => [k, w.C[k].value])), w.run()]); return; } const c = w.C[keys[i]], d = c.value; for (const x of c.opt ?? [...new Set([c.min, d, c.max])]) { c.value = x; go(i + 1); } c.value = d; }; go(0); return out; }

test('8.6 data and correlations: published landmarks', () => {
  assert.equal(V.TEMP.length, 4000); near(Math.max(...V.TEMP), 4.4, 0.1); near(M.mean(V.TEMP.slice(95, 115)), -9.39, 0.1); const ppm = V.CO2.map((r) => r[1]); near(Math.min(...ppm), 171.6, 0.01); near(Math.max(...ppm), 298.6, 0.01);
  V.CO2.forEach((r, i) => i && assert.ok(r[0] >= V.CO2[i - 1][0])); const lgm = V.CO2.filter((r) => r[0] >= 19 && r[0] <= 23).map((r) => r[1]); near(M.mean(lgm), 188.3, 0.3);
  const r = (a, b, w) => { const q = M.cells(V.TEMP, V.CO2, a, b, w); return M.fit(q.map((x) => x[0]), q.map((x) => x[1])); }; near(r(0, 800, 1).r, 0.9, 0.005); assert.ok(r(0, 800, 1).n > 690 && r(0, 800, 1).n < 710); near(r(105, 130, 1).slope, 3.5, 0.1); near(r(0, 800, 1).slope, 8, 0.1); assert.ok(r(105, 130, 1).r > 0.85);
  const gap = D.CORE.filter((q) => q[2] > 5).map((q) => q[1] - q[2]); assert.ok(Math.min(...gap) > 1.55 && Math.max(...gap) < 5.25, `${Math.min(...gap)} ${Math.max(...gap)}`); D.CORE.forEach((q, i) => i && assert.ok(q[1] > D.CORE[i - 1][1] && q[2] > D.CORE[i - 1][2]));
  const best = (c) => M.lagCurve(V.TEMP, c, 1, 790, V.LAGS).reduce((p, q) => (q[1] > p[1] ? q : p)); near(best(V.CO2)[0] - best(V.CO2_AS_ICE)[0], 3, 0.3);
  const made = V.CO2.map(([a]) => [a, 0]); const T = Float64Array.from({ length: 4000 }, (_, i) => Math.sin((0.1 + 0.2 * i) / 5)); made.forEach((q) => { q[1] = Math.sin((q[0] + 2) / 5); }); near(M.lagCurve(T, made, 1, 150, V.LAGS).reduce((p, q) => (q[1] > p[1] ? q : p))[0], 2, 0.01, 'a delay of 2000 years built in is found');
});
test('8.6 toy: exact delay and swing agree with a numerical run; the delay ignores the warming', () => {
  for (const [g, tc] of [[0, 0.6], [0.4, 0.6], [0.6, 5]]) { const K = M.knownWorld(g, tc); let T = 0, C = 0; const dt = 0.01, w = (2 * Math.PI) / 100; let mt = [0, 0], mc = [0, 0]; for (let t = 0; t < 400; t += dt) { const a = Math.cos(w * t) + g * C - T, b = (T - C) / tc; T += dt * a; C += dt * b; if (t > 250 && t < 350) { if (T > mt[0]) mt = [T, t]; if (C > mc[0]) mc = [C, t]; } } near(mt[0], K.T, 0.01); near(mc[0], K.C, 0.01); near(mc[1] - mt[1], K.lag, 0.05); near(K.lag, M.knownWorld(0, tc).lag, 1e-12); }
});
test('8.8 budget and loop against the sources', () => {
  const on = Object.fromEntries(Object.keys(M.PARTS).map((k) => [k, true])), B = M.budget(on, 3); near(B.F, -8.4, 0.05); near(B.sdF, 2, 1e-9); near(M.PARTS.co2, -2.3, 0.01); near(M.PARTS.co2 / B.F, 0.27, 0.005); near(B.T, -6.3, 0.05); near(M.budget({ co2: true, gases: true }, 3).T, -2.4, 0.05);
  near(0.5 * 340 * 0.7 * (0.018835 ** 2 - 0.016702 ** 2), M.PARTS.orbit, 0.002); // eccentricity 21 ka and now, La2004
  for (const [p, s, k] of [[-6.2, 3, 19], [-7, 5, 25], [-3, 2, 5], [-5, 4, 0]]) { const L = M.loop(p, s, k); near((s / 4) * (p + 4 * Math.log2(L.C / 280)), L.T, 1e-9, 'both rules hold'); let T = (s * p) / 4; for (let i = 0; i < 4; i++) { near(L.round(i), T, 1e-9); T = (s / 4) * (p + 4 * Math.log2((280 * Math.exp((k * T) / 280)) / 280)); } }
  const Z = V.cycle(3, 3.2, true).filter((z) => z.t >= 19 && z.t <= 23), m = (f) => M.mean(Z.map(f)); near(m((z) => z.co2), -2.08, 0.01); near(m((z) => z.other), -0.65, 0.01); near(m((z) => z.sheet), -5.3, 0.1); near(m((z) => z.T), -6, 0.1); near(V.LOCAL, 1.56, 0.005);
});
test('8.11 jumps, seesaw and ocean', () => {
  assert.equal(V.JUMPS.length, 17); V.JUMPS.forEach((j) => { assert.ok(j.rise >= 20 && j.rise <= 200 && j.d > 2.2 && j.d < 5.5 && j.stay > j.rise, JSON.stringify(j)); assert.ok(j.d / j.dT < 0.45); });
  const J = (n) => V.JUMPS[n - 1], raw = (a, b) => V.NORTH.filter((p) => p[0] < a + 1e-6 && p[0] > b - 1e-6).map((p) => p[1]); near(J(16).d, 3.8, 0.1); near(J(16).stay, 120, 20); near(J(13).stay, 120, 20); assert.ok(J(13).again && J(16).again);
  V.JUMPS.forEach((j) => { const q = raw(j.t1, j.t1 - j.stay / 1000 + 0.04), half = (j.y0 + j.y1) / 2; let cold = 0; for (const x of q) { cold = x < j.y0 + 0.25 * j.d ? cold + 1 : 0; assert.ok(cold < 4, `event ${j.n}: cold for 80 years before the quoted time`); } assert.ok(M.mean(raw(j.t1, j.t1 - 0.08)) > half, `event ${j.n} is warm after the ramp`); });
  const misses = (s) => V.JUMPS.filter((j) => Math.abs(j.d / s - j.dT) > 3).length; assert.equal(misses(0.8), 17); assert.ok(V.JUMPS.every((j) => j.d / 0.8 < j.dT)); assert.equal(misses(0.35), 3); assert.ok(misses(0.52) > 8);
  for (let s = 0.15; s < 1; s += 0.01) assert.ok(V.JUMPS.some((j) => Math.abs(j.d / s - j.dT) > 3), 'no slope suits all');
  for (const c of ['edc', 'edml']) { const z = V.seesaw(c, 0).r, w = V.seesaw(c, 2).r; assert.ok(w > z + 0.4 && w > 0.5); } assert.ok(V.seesaw('edc', 0).r < -0.2);
  const c = M.reservoir(new Float64Array(400).fill(1), 1, 0.05); near(c[0], -1, 1e-9); near(M.reservoir([...new Array(20).fill(1), ...new Array(200).fill(0)], 1, 0.05)[0], -(1 - Math.exp(-1)), 1e-9);
  const f = (o) => M.ocean({ mid: 1.7, period: 200, wobble: 0, ...o }).flips.map((q) => q[1]); assert.deepEqual(f({ swing: 0.8 }), ['off', 'on', 'off', 'on', 'off', 'on']); assert.deepEqual(f({ swing: 0.6 }), []); assert.deepEqual(f({ swing: 0.65, mid: 1.9 }), ['off']); const strong = (R) => stommelEquilibria(R).some((q) => q.f < 0 && q.type !== 'saddle'); assert.ok(strong(V.EDGE - 0.002) && !strong(V.EDGE + 0.002));
});
test('readouts stay true at the ends', () => {
  let w = mount(V.togetherViz); for (const [a, b] of [[-800, 0], [-130, -105], [-50, -50], [0, 0], [-800, -799], [-801, 5], [-12, -40]]) { w.H[0].move(a); w.H[1].move(b); for (const [, t] of sweep(w)) if (a === b) assert.match(t, /Fewer than three/); }
  for (const m of ['lag', 'first']) { w.set({ show: m }).run(); sweep(w); }
  w = mount(V.amplifierViz); w.run(); for (const [o, t] of sweep(w)) { const n = Object.values(o).filter((x) => x === true).length; if (!n) assert.match(t, /Nothing is switched on/); else if (/colder at/.test(t)) { const T = Number(t.match(/so \*\*([\d.]+) K/)[1]); assert.equal(/lies in the assessed/.test(t), T >= 5 && T <= 7, t); } }
  for (const m of ['cycle', 'loop']) { w.set({ show: m }).run(); for (const [, t] of sweep(w)) if (m === 'cycle') { const T = Number(t.match(/\*\*([\d.]+) K/)[1]); assert.equal(/lies in/.test(t), T >= 5 && T <= 7, t); } }
  w = mount(V.abruptViz); w.run(); for (let i = 1; i <= 17; i++) w.set({ 'event number': i }).run(); for (const m of ['south', 'ocean']) { w.set({ show: m }).run(); for (const [o, t] of sweep(w)) if (m === 'ocean') { if (!o['random wobble'] && o['average freshwater'] + o['slow swing of the freshwater'] < 2.3) assert.match(t, /No flip/); assert.equal(/No flip/.test(t), !/jumps are possible/.test(t)); } }
  for (const [mid, swing] of [[1.7, 0.65], [1.4, 0.95], [1.5, 0.85], [1.6, 0.75], [1.8, 0.55], [1.9, 0.45], [2, 0.35]]) assert.match(w.set({ 'average freshwater': mid, 'slow swing of the freshwater': swing, 'random wobble': 0 }).run(), /No flip.*\n.*passes the edge, but too briefly/);
  assert.match(w.set({ 'average freshwater': 1.7, 'slow swing of the freshwater': 0.6 }).run(), /never reaches the edge/);
  w = mount(V.togetherViz); w.H[0].move(-130); w.H[1].move(-105); assert.match(w.run(), /whole record: 8\.0\).*CO₂ moves much less than usual/); w.set({ show: 'lag', 'compare over': 'start', 'date the air': 'own' }); assert.match(w.run(), /cannot explain this/); w.set({ show: 'first', 'turning point': 3 }); assert.match(w.run(), /−71 to 411/);
});
test('numbers in the text', () => {
  for (const [n, list] of Object.entries({ 8.6: ['0.90', '427 ppm', '172 to 299', '1600 to 5200', '532 to 174', '−71 to 411', '2 ppm at first and about 9'], 8.8: ['5 to 7 K', '−2.3 of −8.4', '1.56', '57 ppm', '240 ppm'], '8.11': ['5 to 16.5 °C', '122 ± 24', '190 to 225 ppm', '0.52', 'near 0.35'] })) for (const x of list) assert.ok(text(n).includes(x), `${n}: ${x}`);
});
