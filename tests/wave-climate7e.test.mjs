import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/climate/ch07e.model.shared.js'; import * as V from '../content/climate/ch07e.viz.js';
import { ZEC, CHANCES, BUDGETS, RECORD, NATIONS, WORLD, GCB } from '../content/climate/ch07e.data.shared.js'; import chapter from '../content/climate/ch07-e.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = (n) => { const i = chapter.items.find((x) => x.num === n); return ['statement', 'idea', 'caption', 'scope'].map((k) => i[k]).join(' '); };
const slope = (o, i) => (1000 * o.T[i]) / o.sum[i], steady = (n, o, r = 10) => M.run(new Float64Array(n).fill(r), 1, o);

test('carbon cycle: published start value, conservation, energy balance, step size', () => {
  const x = M.stretch(35); near(x * M.A.reduce((s, a, k) => s + a * M.TAU[k] * (1 - Math.exp(-100 / (x * M.TAU[k]))), 0), 35, 1e-6);
  const o = steady(300), { C, Cd, lam } = M.LAYERS; let heat = 0; for (let i = 1; i <= 300; i++) { near((o.ppm[i] - M.C0) * M.PPM, o.air[i], 1e-9); assert.ok(o.air[i] < o.sum[i] && o.r[i] < M.CAP); heat += o.N[i] + (lam * (o.T[i] - o.T[i - 1])) / 2; } // forcing is constant within a step
  // the heat gained must sit in the two layers: rebuild the deep layer from the surface history
  let Td = 0; for (let i = 1; i <= 300; i++) Td += ((M.LAYERS.kap / M.LAYERS.eps) * ((o.T[i] + o.T[i - 1]) / 2 - Td)) / Cd; near(heat / (C * o.T[300] + Cd * Td), 1, 0.01); assert.ok(lam > 0);
  near(M.run(new Float64Array(1200).fill(10), 0.25).T[1200], o.T[300], 0.02);
});
test('collapse: independent run of the fact checker, eight ways to emit 1000 PgC', () => {
  const t = (e) => M.run(e).T.at(-1), scale = (a) => { const s = a.reduce((x, y) => x + y, 0); return a.map((x) => (1000 * x) / s); }, k = (n, f) => scale(Array.from({ length: n }, (_, i) => f(i)));
  [[k(50, () => 1), 1.68], [k(100, () => 1), 1.65], [k(200, () => 1), 1.62], [k(500, () => 1), 1.61], [k(100, (i) => i + 1), 1.66], [k(100, (i) => 100 - i), 1.63], [k(100, (i) => Math.sin((Math.PI * (i + 0.5)) / 100) ** 2), 1.65], [k(150, (i) => Math.exp(0.022 * i)), 1.65]].forEach(([e, x]) => near(t(e), x, 0.012));
  const p = M.threePaths([6, 19, 11, 5, 4], 100); near(p.total, 1000, 1e-9); near(p.mine.sum.at(-1), p.back.sum.at(-1), 1e-9); near(M.threePaths([100, 100, 100, 100, 100], 10).flat.T.at(-1), 1.47, 0.005); near(M.threePaths([1, 1, 1, 1, 1], 1000).flat.T.at(-1), 1.58, 0.005);
});
test('switches: published-parameter runs, and the bends named in the text', () => {
  const f = steady(300); [[25, 1.88], [50, 1.76], [100, 1.65], [200, 1.53], [300, 1.46]].forEach(([i, x]) => near(slope(f, i), x, 0.006)); near(f.F[300] / f.air[300] / (f.F[50] / f.air[50]), 0.57, 0.005);
  for (const [o, a, b] of [[{ log: false }, 1.51, 1.78], [{ sinks: false }, 1.31, 1.08], [{ ocean: false }, 2.53, 2.2]]) { const r = steady(200, o); near(slope(r, 100), a, 0.006); near(slope(r, 200), b, 0.006); }
  for (const o of [{}, { log: false }, { ocean: false }]) near(steady(300, { ...o, cap: 999 }).T[300], steady(300, o).T[300], 1e-9, 'the cap plays no part up to 3000 PgC');
  for (const i of [50, 150, 300]) near((f.air[i] / f.sum[i]) * (f.F[i] / f.air[i]) * (f.T[i] / f.F[i]), f.T[i] / f.sum[i], 1e-12);
});
test('methane follows the rate', () => {
  const e = new Float64Array(400).fill(100), o = M.runMethane(e); near(o.F.at(-1), (100 * 11.8 * 5.7e-4) / M.CH4.tg, 1e-6); const p = M.threePaths([20, 20, 0, 0, 0].map((x) => x * 40), 100, 'ch4'); assert.ok(p.back.T.at(-1) > 5 * p.mine.T.at(-1));
});
test('zero emissions: table statistics and our run', () => {
  assert.equal(ZEC.length, 18); [[1, -0.01, 0.15], [2, -0.07, 0.19], [3, -0.12, 0.23]].forEach(([k, m, d]) => { const a = ZEC.map((r) => r[k]), q = a.reduce((x, y) => x + y) / 18; near(q, m, 0.0051); near(Math.sqrt(a.reduce((s, x) => s + (x - q) ** 2, 0) / 17), d, 0.0061); });
  assert.deepEqual([ZEC[0][2], ZEC.at(-1)[2]], [-0.36, 0.29]); const s = M.stopRun(1000); assert.ok(s.zec(50) > -0.07 && s.zec(50) < 0); for (const t of [0, 50, 100]) near(s.at('F', t) - s.at('N', t), 1.31 * s.at('T', t), 0.035); // small rest: heat-uptake efficacy
});
test('budgets: worked example and both published tables', () => {
  near(M.probit(0.17), -0.9541653, 1e-6); near(M.probit(0.6), 0.2533471, 1e-6); const w = M.budget({}); near(w.gross, 355.6, 0.1); near(w.left, 136, 0.5); assert.equal(Math.round(BUDGETS.igcc[1.5][2] / 10) * 10, 130); near(M.budget({ warm: 1.26 }).left - w.left, -44, 1); near(BUDGETS.igcc[1.5][2] - 98, 36, 0.6);
  for (const k of ['igcc', 'ar6']) for (const t of Object.keys(BUDGETS[k]).map(Number)) CHANCES.forEach((c, i) => { const e = M.EDITIONS[k], b = M.budget({ target: t, p: c / 100, warm: e.warm, spent: e.spent, other: M.nonCO2(k, t) }).left; near(b, BUDGETS[k][t][i], k === 'igcc' && t <= 2 ? 40 : 0.035 * Math.abs(b) + 30, `${k} ${t} ${c}`); });
  near(M.runsOut(130, 42, 2026), 2029.1, 0.01); near(M.runsOut(130, 42, 2026, true), 2032.2, 0.02); assert.equal(M.runsOut(-50, 42, 2026), 2026); assert.ok(BUDGETS.zec[1.5][3] < 0); assert.equal(GCB[1.5].own, 170);
});
test('budgets rounded to 10 as printed by Forster et al. 2026, Table 8 (50%)', () => { const t = (x) => Math.round(x / 10) * 10; assert.deepEqual([1.5, 1.9].map((l) => BUDGETS.igcc[l].map(t)), [[340, 210, 130, 80, 30], [1510, 1090, 860, 700, 560]]); assert.equal(t(BUDGETS.zec[1.9][0]), 1740); });
test('record and national table', () => {
  assert.equal(RECORD.SUM.length, 126); assert.equal(RECORD.WARM.length, 126); const x = RECORD.SUM.slice(70), y = RECORD.WARM.slice(70), n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; near((3664 * x.reduce((s, a, i) => s + (a - mx) * (y[i] - my), 0)) / x.reduce((s, a) => s + (a - mx) ** 2, 0), 2.36, 0.02);
  for (const [k, v] of Object.entries({ USA: 24, EU: 16, China: 15, India: 4 })) near(NATIONS.find((c) => c.name === k).share[0], v, 0.6); near(WORLD[1], 2730, 10); for (const c of NATIONS) c.share.forEach((s, r) => near((c.each[r] * c.people * 8.162) / WORLD[r], s, 0.12 * s + 0.15, c.name));
  // fossil and land use added year by year from the source file, blanks as 0
  for (const [k, s, e] of [['China', 12.5, 242], ['EU', 11.7, 709], ['Russia', 7.8, 1475], ['Japan', 2.7, 602], ['Indonesia', 3.4, 330], ['Nigeria', 0.5, 60]]) { const c = NATIONS.find((q) => q.name === k); assert.deepEqual([c.share[1], c.each[1]], [s, e], k); }
  for (const c of ['Brazil', 'Indonesia'].map((q) => NATIONS.find((z) => z.name === q))) assert.ok(c.each[1] > 2 * c.each[0]);
});
test('numbers quoted in the text', () => { const a = text('7.12'), b = text('7.13'); for (const s of ['1.65 °C', '1.88', '1.46', '1.58', '1.47', '2.4 °C', '±0.19', '3.664']) assert.ok(a.includes(s), s); for (const s of ['500 Gt', '130 Gt', '360 Gt', '136', '213', '36 Gt', '±550', '±420', '170', '250 Gt']) assert.ok(b.includes(s), s); });
/** Run a view without a browser: returns the readout after setting controls (by the start of their label). */
const reader = (view) => { const ctl = {}; let draw, read, legend; const add = (l, value, o = {}) => (ctl[l] = { value, el: {}, set(x) { this.value = x; o.onChange?.(x); } }), handles = [], shared = {};
  view({ select: (l, _, x, o) => add(ctl[l] ? l + '2' : l, x, o), toggle: (l, x) => add(l, x), button: (l, f) => (ctl[l] = { press: f }), slider: (l, a, b, x, o) => add(l, x, o), color: () => '', stage: () => { const s = { el: { style: {} }, height: 350, handle: (x, y) => { const h = { x, y, set(a, b) { h.x = a; h.y = b; } }; handles.push(h); return h; } }; return new Proxy(s, { get: (o, k) => o[k] ?? (typeof k === 'string' ? (...a) => { const f = (q) => { if (typeof q === 'number') assert.ok(Number.isFinite(q), String(k)); else if (Array.isArray(q)) q.forEach(f); }; a.forEach(f); } : undefined) }); }, legend: (l) => { legend = l; }, shareState: (k, o) => { shared[k] = o; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const go = (set, press) => { for (const [k, x] of Object.entries(set)) { if (k === 'dots') { draw(); handles.forEach((h, i) => { h.y *= x[i]; h.onDrag(); }); } else (ctl[k] ?? ctl[Object.keys(ctl).find((l) => l.startsWith(k))]).set(x); } if (press) ctl[press].press(); draw(); const s = String(read()); assert.ok(!/NaN|undefined|Infinity|--|−−/.test(s + legend.map((q) => q[1]).join()), s); return s; }; return Object.assign(go, { legend: () => legend.map((q) => q[1]), shared }); };
test('readouts stay true at the edges', () => {
  let r = reader(V.tcreViz); assert.match(r({}), /only 2%/); assert.match(r({ 'the same total': 10 }), /outrun the surface/); for (const y of [10, 47, 100, 500]) for (const g of ['co2', 'ch4']) for (let i = 0; i < 6; i++) r({ 'the same total': y, gas: g, 'add the real': i % 2 === 0 }, 'Another shape');
  assert.match(r({ dots: [0, 0, 0, 0, 0], gas: 'co2' }), /Nothing is emitted/); assert.match(r({ gas: 'ch4' }), /Nothing is emitted/);
  r = reader(V.tcreViz); r({ show: 'why' }); for (const l of [true, false]) for (const s of [true, false]) for (const o of [true, false]) for (const t of [100, 1000, 3000]) { const q = r({ 'forcing follows': l, sinks: s, 'the ocean': o, 'look at': t }); if (l && s && o) assert.match(q, /nearly straight/); if (!l && s) assert.match(q, /upwards/); if (l && !s) assert.match(q, /\*\*down\*\*/); if (l && s && !o) assert.match(q, /down|same bend/); }
  r({ show: 'stop' }); for (const T of [250, 1000, 3000]) for (const y of [0, 1, 100]) for (const p of [0, 17]) { const q = r({ 'CO₂ emitted': T, 'years after': y, published: p }); if (!y) assert.match(q, /At the stop/); if (y === 1) assert.match(q, /1 year:/); const [, F, a, b] = q.match(/Forcing ([\d.]+) = ([\d.]+) lost to space \+ ([\d.]+)/); near(+F, +a + +b, 0.011); }
  r = reader(V.budgetViz); assert.match(r({}), /\*\*136 Gt CO₂\*\* from 2026/); assert.match(r({ 'start from': 'ar6' }), /from 2020/); r({ 'start from': 'igcc' }); for (const t of [1.3, 1.5, 2.4]) for (const p of [17, 50, 83]) for (const w of [0.9, 1.24, 1.5]) for (const o of [0, 0.4]) for (const z of [-0.36, 0, 0.36]) { const q = r({ limit: t, chance: p }); r({ 'human-caused': w, 'later warming': o, 'warming after': z }); assert.ok(q); }
  assert.match(r({ limit: 1.3 }), /below zero/); r({}, 'Published values');
  r({ show: 'last' }); for (const b of ['igcc', 'zec', 'ar6']) for (const g of [1.5, 1.6, 2]) for (const e of [10, 60]) for (const w of ['flat', 'fall']) r({ budgets: b, 'limit in': g, 'emissions (': e, emissions: w }); assert.match(r({ budgets: 'zec', 'limit in': 1.5 }), /At 67%: nothing is left/);
  r({ show: 'share' }); for (const k of [0, 1, 2, 3]) for (const s of ['share', 'each']) for (let i = 0; i < 10; i++) r({ count: k, 'sort by': s, 'look at': i });
});
test('“Another shape” is part of the shared state', () => {
  const a = reader(V.tcreViz), b = reader(V.tcreViz); for (let i = 0; i < 3; i++) a({}, 'Another shape'); const s = a.shared['next shape'], q = b.shared['next shape']; assert.equal(s.get(), 3); assert.ok(q.validate(3) && !q.validate(6) && !q.validate(-1) && !q.validate(1.5)); q.set(s.get()); assert.equal(b({}, 'Another shape'), a({}, 'Another shape'));
});
test('7.13 the legend names only blocks that are drawn', () => {
  const r = reader(V.budgetViz), has = (x) => r.legend().some((q) => q.startsWith(x)); r({}); assert.ok(has('room') && has('other gases'));
  r({ 'human-caused': 1.5, 'later warming': 0 }); assert.ok(!has('room') && !has('other gases') && !has('overshoot')); r({ 'later warming': 0.1 }); assert.ok(has('overshoot') && !has('room')); r({ 'warming after': -0.1 }); assert.ok(!has('frame') && !has('overshoot')); r({ 'warming after': -0.2 }); assert.ok(has('frame') && has('room'));
});
