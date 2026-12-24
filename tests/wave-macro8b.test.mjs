import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/macro/ch08b.model.shared.js';
import { CYCLE, LUCAS, US } from '../content/macro/ch08b.data.shared.js';
import chapter from '../content/macro/ch08-b.js';
import syllabus from '../content/macro/syllabus.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
const list = (xs, ys, e) => ys.forEach((y, i) => near(xs[i], y, e));
/** Runs a view without a browser. Drawing does nothing, but every number given to a stage must be finite. */
function mount(viz) {
  const controls = []; let draw, read, rows = [];
  const stage = () => { const real = { el: { style: {} }, width: 500, setView(x, y) { for (const q of [...x, ...y]) assert.ok(Number.isFinite(q)); assert.ok(x[1] > x[0] && y[1] > y[0]); }, clip: (f) => f(), fn: (f, o) => { assert.ok(Number.isFinite(f(3))); assert.ok(o.color); } }; return new Proxy(real, { get: (t, k) => t[k] ?? ((...a) => { for (const q of a.flat(3)) if (typeof q === 'number') assert.ok(Number.isFinite(q), `${String(k)} got ${q}`); }) }); };
  const add = (label, value, o = {}) => { const c = { label, value, el: {}, set(x) { this.value = x; }, ...o }; controls.push(c); return c; };
  const v = { stage, select: (l, options, value) => add(l, value, { options: options.map((q) => q.value ?? q) }), slider: (l, min, max, value, o) => add(l, value, { min, max, fmt: o?.fmt }), toggle: (l, value) => add(l, value, { options: [true, false] }), button: (l, f) => add(l, null, { press: f }), legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, shareState() {} };
  viz(v); const by = (l) => { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  return { controls, by, rows: () => rows, run(o = {}) { for (const [l, x] of Object.entries(o)) by(l).value = x; draw(); const s = read(); assert.ok(s && !/NaN|undefined|null\b|Infinity|−0(\.0+)?(?![\d.])|by 0\.0+%/.test(s), s); assert.ok(s.replace(/\*\*/g, '').length <= 290, `${s.length}: ${s}`); return s; } };
}
const item = (n) => chapter.items.find((q) => q.num === n);

test('entries keep the frozen fields of the syllabus', () => {
  const plan = syllabus.chapters.flatMap((c) => c.items ?? c).filter((q) => ['8.5', '8.6', '8.7', '8.8'].includes(q.num)); assert.equal(plan.length, 4); assert.deepEqual(Object.keys(chapter).sort(), ['chapter', 'collection', 'items']);
  for (const p of plan) { const it = item(p.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); for (const d of p.deps) assert.ok(it.deps.includes(d)); for (const r of p.refs) assert.ok(it.refs.some((q) => q.startsWith(r)), r); }
});

test('8.5: the crossing, the sign rule and the bind of policy', () => {
  for (const k of [0, 0.5, 2]) for (const [d, s] of [[5, 0], [-6, 5], [0, 5], [3, -4]]) { const q = M.cross(d, s, k); near(q.y + q.p, d); near(q.p, k * q.y + s); near(q.y, (d - s) / (1 + k)); near(q.p, (k * d + s) / (1 + k)); }
  assert.equal(M.signs(...Object.values(M.cross(5, 0, 0.5))), 'demand'); assert.equal(M.signs(...Object.values(M.cross(0, 5, 0.5))), 'supply'); assert.equal(M.signs(...Object.values(M.cross(5, 0, 0))), 'none');
  near(M.cross(0, 5, 0.5).y, -10 / 3); near(M.cross(5, 5, 0.5).p, 5); const hold = M.cross(-10, 5, 0.5); near(hold.p, 0); near(hold.y, -10);
  const t = M.twoYears(10, 0, 0.5); near(t.one.y, 6.667, 1e-3); near(t.one.p, 3.333, 1e-3); near(t.two.y, 4.444, 1e-3); near(t.two.p, 5.556, 1e-3); assert.equal(M.signs(t.two.y - t.one.y, t.two.p - t.one.p), 'supply');
});

test('8.5: the US numbers in the text', () => {
  const i = (q) => M.quarterIndex(US, q), pc = (xs, a, b) => 100 * (xs[i(b)] / xs[i(a)] - 1); assert.equal(US.gdp.length, 319); for (const k of ['deflator', 'jobless', 'crude']) assert.equal(US[k].length, 319); assert.equal(M.quarterName(US, i('2026Q3')), '2026Q3'); assert.equal(i('2026Q3'), 318);
  near(pc(US.gdp, '1973Q4', '1975Q1'), -3.1, 0.06); near(pc(US.deflator, '1973Q4', '1975Q1'), 13, 0.05); near(pc(US.gdp, '2007Q4', '2009Q2'), -3.8, 0.05); near(pc(US.deflator, '2007Q4', '2009Q2'), 1.6, 0.05); near(US.crude[i('1975Q1')] / US.crude[i('1973Q4')], 1.63, 0.01); near(pc(US.deflator, '1971Q4', '1972Q4'), 4.45, 0.02); near(pc(US.deflator, '1972Q4', '1973Q4'), 6.79, 0.02);
  const w = M.windowOf(US, i('1973Q4'), 5, 8); near(w.growth, -2.6, 0.06); assert.ok(w.x < 0 && w.y > 0); const g = M.windowOf(US, i('2007Q4'), 6, 8); assert.ok(g.x < 0 && g.y < 0);
  const a = M.windowOf(US, i('1972Q4'), 4, 8), b = M.windowOf(US, i('1972Q4'), 4, 12); assert.equal(M.signs(a.x, a.y), 'supply'); assert.equal(M.signs(b.x, b.y), 'demand');
  const s = M.shares(US, M.windows(US, 1, 8)); assert.deepEqual(s.map((q) => q.n), [74, 47, 132, 27]); list(s.map((q) => q.share), [0.42, 0.32, 0.51, 0.56], 0.0051); list(M.shares(US, M.windows(US, 1, 12)).map((q) => q.share), [0.49, 0.25, 0.5, 0.54], 0.0051);
  assert.equal(M.windowSign(M.windowOf(US, i('1972Q4'), 1, 12)), 'none'); assert.equal(M.windowSign(b), 'demand'); assert.equal(M.windowSign({ x: 0.0951, y: 5 }), 'demand'); assert.equal(M.windowSign({ x: 0.0949, y: 5 }), 'none');
});

test('8.6: weight, slope and limits of Lucas’s model', () => {
  for (const [sx, pi, share] of [[1, 0.666, 0.004], [5, 0.639, 0.115], [10, 0.5, 0.5], [20, 0.133, 0.923]]) { const e = M.islands(sx, 5, 2); near(e.pi, pi, 6e-4); near(e.general, share, 6e-4); near(e.pi, (e.q * 2) / (1 + e.q * 2), 1e-9); }
  assert.ok(M.islands(5, 8, 2).pi > M.islands(5, 2, 2).pi); near(M.piOf(1e-12, 0.01, 2), 2 / 3, 1e-6);
  // the best share of 200 000 simulated prices is 1 − θ, and the error formula holds
  const e = M.islands(10, 5, 2), pts = M.encounters(200000, 9, e.s, 5); let a = 0, b = 0, c = 0; for (const p of pts) { const x = p.general + p.local; a += x * p.general; b += x * x; c += (p.general - 0.3 * x) ** 2; } near(a / b, e.general, 6e-3); near(c / pts.length, M.guessError(0.3, e.s, 5), 0.25);
  const z = M.balanced(40); near(M.mean(z), 0, 1e-12); near(M.sd(z), 1, 1e-12);
});

test('8.6: the 18 countries', () => {
  assert.equal(LUCAS.length, 18); const calm = LUCAS.filter((r) => r[2] < 0.01), col = (R, j) => R.map((r) => r[j]); assert.equal(calm.length, 16); near(M.corr(col(LUCAS, 2), col(LUCAS, 3)), -0.67, 5e-3); near(M.corr(col(calm, 2), col(calm, 3)), -0.2, 5e-3); near(M.fitLucas(LUCAS).loss, 0.48, 5e-3); assert.ok(Math.min(...col(LUCAS, 2)) === LUCAS.find((r) => r[0] === 'United Kingdom')[2]);
  const spread = (R) => { const m = M.mean(col(R, 3)); return R.reduce((s, r) => s + (r[3] - m) ** 2, 0); }; near(spread(calm) + spread(LUCAS.filter((r) => r[2] >= 0.01)), 0.504, 1e-3);
});

test('8.7: private loss of second order, social loss of first order', () => {
  for (const [e, b, own, social] of [[5, 1.1, 0.0033, 1.01], [5, 1.5, 0.0358, 1.05], [5, 2, 0.0829, 1.1], [5, 3, 0.178, 1.197], [1000, 2, 0.125, 0.13]]) { const q = M.losses(-0.05, e, b); near(q.own, own, 6e-4); near(q.social, social, 6e-3); near(M.bestPrice(M.freeOutput(e, b), e, b), 1, 1e-12); }
  for (const [e, b] of [[2, 1.1], [5, 2], [11, 3], [51, 1.5]]) { near(M.losses(-1e-3, e, b).own / (100 * M.ownCoefficient(e, b) * 1e-6), 1, 0.01); near(M.losses(-1e-5, e, b).social / (100 * 1e-5 / e), 1, 0.01); }
  // the best price is the best on a grid
  const m = 0.76, p = M.bestPrice(m, 5, 2); for (const d of [-0.1, -0.01, 0.01, 0.1]) assert.ok(M.gain(p + d, m, 5, 2) < M.gain(p, m, 5, 2)); const up = M.losses(0.05, 5, 2); near(up.social, -0.9, 1e-3);
  for (const [r, x, b] of [[13, 13.28, 2], [7, 6.73, 3], [302, 302.2, 1.1]]) near(M.losses(-0.05, 5, b).social / M.losses(-0.05, 5, b).own, x, 0.1), assert.equal(Math.round(x), r);
  const stop = M.breakPoint(0.1, 5, 2); near(M.losses(-stop, 5, 2).own, 0.1, 1e-9);
});

test('8.7: my gain grows with the number of others that have moved', () => {
  for (const [e, b, x] of [[5, 1.5, -0.05], [5, 2, 0.1], [2, 1.1, -0.2], [1000, 3, -0.03], [21, 1.1, 0.2]]) { let last = -1; for (let i = 0; i <= 20; i++) { const q = M.crowd(i / 20, x, e, b); near(q.q, q.P * M.bestPrice(q.m, e, b), 1e-6); assert.ok(q.gain >= last - 1e-9, `${e} ${b} ${x} ${i}`); last = q.gain; } near(M.crowd(0, x, e, b).gain, M.losses(x, e, b).own, 1e-6); near(M.crowd(1, x, e, b).output, 1, 1e-6); }
  near(M.crowd(1, -0.05, 5, 1.5).gain, 1.518, 1e-3);
});

test('8.8: the linear solution satisfies the model, and the filter is the right one', () => {
  for (const rho of [0, 0.5, 0.95, 0.99]) for (const lab of [0, 0.5, 2, Infinity]) { const m = M.solveRBC(rho, lab), { a, beta, wear } = M.CAL, r = 1 / beta - 1 + wear, z = 1, k = 0.7, v = (X, K = k, Z = z) => X[0] * K + X[1] * Z, k2 = m.P * k + m.Q * z; near(v(m.y), z + a * k + (1 - a) * v(m.h), 1e-9); near(v(m.y), m.cy * v(m.c) + m.iy * v(m.i), 1e-9); near(k2, (1 - wear) * k + wear * v(m.i), 1e-9); near(v(m.c, k2, rho) - v(m.c), beta * r * (v(m.y, k2, rho) - k2), 1e-9); if (lab) near(v(m.h) / lab, v(m.y) - v(m.h) - v(m.c), 1e-9); assert.ok(Math.abs(m.P) < 1); }
  const m = M.solveRBC(0.95, 0.69 / 0.31, { a: 0.4, beta: 0.987, wear: 0.012 }); near(m.P, 0.971, 1e-3); near(m.Q, 0.078, 1e-3); near(m.y[1], 1.49, 0.01); near(m.i[1], 6.49, 0.01); const big = M.average(m, 0.7, 150); list(big.sd, [1.31, 0.31, 5.76, 0.72, 0.6], 0.06); for (const [i, x] of [1.35, 0.33, 5.95, 0.77, 0.61].entries()) near(big.sd[i], x, 0.21);
  const x = Array.from(M.normals(4, 60)), c = M.hp(x), t = x.map((q, i) => q - c[i]), D = (y, i) => (i < 0 || i > 57 ? 0 : y[i] - 2 * y[i + 1] + y[i + 2]); for (let i = 0; i < 60; i++) near(c[i], 1600 * (D(t, i - 2) - 2 * D(t, i - 1) + D(t, i)), 1e-7); for (const q of M.hp(x.map((_, i) => 3 + 2 * i))) near(q, 0, 1e-7);
});

test('8.8: the numbers quoted for model and data', () => {
  const us = (a, n) => M.moments(M.usCycle(US.gdp, CYCLE, a, n)); for (const k of ['consumption', 'investment', 'hours', 'productivity']) assert.equal(CYCLE[k].length, 264);
  const a = us(0, 120), b = us(120, 144), c = us(0, 150); list(a.sd, [1.75, 0.91, 7.3, 1.88, 1.23], 6e-3); list(b.sd, [0.99, 0.62, 5.18, 1.67, 0.84], 6e-3); near(a.corr[4], 0.63, 6e-3); near(b.corr[4], -0.12, 6e-3); near(c.corr[4], 0.62, 6e-3);
  const m = M.average(M.solveRBC(0.95, 2), 0.7, 120); near(m.sd[0], 1.27, 6e-3); near(m.sd[3], 0.62, 6e-3); near(m.corr[4], 0.98, 6e-3); near(M.average(M.solveRBC(0.95, 2), 0.35, 120).sd[0], m.sd[0] / 2, 1e-9); assert.equal(M.average(M.solveRBC(0.95, 0), 0.7, 120).corr[3], null);
  for (const l of [0.5, 3, Infinity]) assert.ok(M.average(M.solveRBC(0.95, l), 0.7, 120).corr[4] > 0.85);
});

test('8.8: without a wedge any pull harms, with one the sign turns', () => {
  for (const rho of [0, 0.5, 0.95, 0.99]) for (const z of [-3, -0.5, 0.5, 3]) { const f = M.smoothing(rho, z, 0); near(f.loss(0), 0, 1e-12); for (const s of [-0.5, 0.05, 0.5, 1, 1.5]) assert.ok(f.loss(s) > 0, `${rho} ${z} ${s}`); }
  assert.ok(M.smoothing(0.95, -1, 0.2).loss(0.5) < 0); assert.ok(M.smoothing(0.95, 1, 0.2).loss(0.5) > 0); near(M.smoothing(0.95, -1, 0.1, 400).loss(0.5), M.smoothing(0.95, -1, 0.1, 1500).loss(0.5), 2e-3);
  // the market’s path is that of the linear model, with and without a wedge
  for (const t of [0, 0.3]) { const f = M.smoothing(0.95, -1, t).free, r = M.response(M.solveRBC(0.95, 2), -1, 40); list(f, r.map((q) => q.h), 0.012); }
  const r = M.response(M.solveRBC(0.95, 2), -1, 40).map((q) => q.c), low = r.indexOf(Math.min(...r)); assert.ok(low > 5);
});

test('every view speaks truly at the ends of its controls', () => {
  for (const it of chapter.items) {
    const w = mount(it.viz), sliders = w.controls.filter((c) => c.max !== undefined), choices = w.controls.filter((c) => c.options), buttons = w.controls.filter((c) => c.press), start = w.controls.map((c) => c.value), reset = () => w.controls.forEach((c, i) => { c.value = start[i]; });
    for (const m of w.controls[0].options) {
      const at = (f) => { reset(); w.controls[0].value = m; f(); return w.run(); }; at(() => {});
      for (const s of sliders) for (const x of [s.min, s.max]) { at(() => { s.value = x; }); for (const q of sliders) for (const y of [q.min, q.max]) at(() => { s.value = x; q.value = y; }); }
      for (const c of choices.slice(1)) for (const o of c.options) for (const s of sliders) at(() => { c.value = o; s.value = s.max; }); for (const b of buttons) at(b.press);
      assert.equal(new Set(w.rows().map((r) => JSON.stringify([r[0], r[2] ?? null]))).size, w.rows().length, it.num + m);
    }
  }
  const s = mount(item('8.5').viz); assert.match(s.run({ show: 'mix' }), /falls by 3\.3%.*rises by 3\.3%.*opposite/); s.by('A boom').press(); assert.match(s.run(), /\+6\.7% → \+4\.4%.*looks like supply/); assert.match(s.run({ show: 'policy' }), /needs \+5%.*need −10%/); assert.match(s.run({ 'slope of': 0 }), /supply is flat/); assert.match(s.run({ show: 'us' }), /Supply-like/);
  assert.match(s.run({ 'first quarter': M.quarterIndex(US, '1972Q4'), length: 1, 'compared with': 12 }), /\(−0\.06 points\).*no sign/);
  const l = mount(item('8.6').viz); assert.match(l.run({ show: 'money', 'growth everybody': 10, 'growth of': 10 }), /stays normal/); l.by('Best fit').press(); assert.match(l.run({ show: 'test' }), /formula \*\*0\.48\*\*, two plain means 0\.50/);
  const u = mount(item('8.7').viz); assert.match(u.run({ show: 'order' }), /0\.083.*loses \*\*1\.10%\*\*, 13 times/);
  u.by('Halve').press(); assert.equal(u.by('money').value, -2.5); assert.match(u.run(), /−2\.5%.*0\.021%\*\*.*loses \*\*0\.52%/); for (let j = 0; j < 9; j++) u.by('Halve').press(); assert.equal(u.by('money').value, -5 / 32); u.run();
  assert.match(u.run({ money: 5 }), /gains \*\*0\.90%/); assert.match(u.run({ 'demand elasticity': 9 }), /loses \*\*0\.12%/); assert.match(u.run({ money: 20, 'demand elasticity': 5 }), /neither gains nor loses\. With half the shock: .* a gain of/); assert.match(u.run({ money: -5, 'demand elasticity': 3, show: 'crowd' }), /“nobody” and “all” can both last/); const r = mount(item('8.8').viz); assert.match(r.run({ show: 'us' }), /0\.98.*0\.63/);
});
