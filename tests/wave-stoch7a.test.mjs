import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/stoch/ch07a.model.shared.js'; import { TABLE } from '../content/stoch/ch07.data.shared.js'; import * as V from '../content/stoch/ch07.viz.js'; import chapter from '../content/stoch/ch07.js'; import syllabus from '../content/stoch/syllabus.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));
const mul = (p, P) => P[0].map((_, j) => p.reduce((a, x, i) => a + x * P[i][j], 0)), sum = (a) => a.reduce((x, y) => x + y, 0);

test('plan: title, numbers, kinds, names and dependencies', () => {
  const plan = (syllabus.chapters ?? syllabus.default?.chapters).find((c) => c.n === 7); assert.equal(chapter.title, plan.title); assert.deepEqual(chapter.items.map((i) => i.num), ['7.1', '7.2', '7.3', '7.11']);
  for (const i of chapter.items) { const p = plan.items.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d))); p.refs.forEach((d) => assert.ok(i.refs.includes(d))); const words = i.statement.replace(/\$\$[^]*?\$\$/g, ' ').split(/\s+/).length; assert.ok(words > 55 && words < 150, `${i.num}: ${words} words`); }
});
test('7.1: the double well, exact', () => {
  [[0, 24.687, 0.909], [2, 92.3, 0.652], [4, 425.57, 0.474], [6, 2292.5, 0.362], [8, 13628, 0.284], [10, 85997, 0.226]].forEach(([h, t, a]) => { const w = M.well(h), pi = M.normal(w), m = M.moves(w), S = M.solve(M.matrix(m), pi); near(S.relaxation / t, 1, 1e-4); near(sum(m.map((r, i) => pi[i] * (r.up + r.down))), a, 6e-4); near(S.mean, 5, 1e-9); });
  const w = M.well(10), P = M.matrix(M.moves(w)); near(M.notYet(P, 0, (i) => i > 5, 20000), 0.8694, 1e-4); near(M.expected(M.solve(P, M.normal(w)), 0, 20000), 0.752, 1e-3); says('7.1', '86 000', '87%');
});
test('7.1: expected averages agree with powers of the matrix; stationarity; bound of LPW', () => {
  for (const w of [[1, 2, 4, 7, 9, 8, 5, 3, 2, 1, 1], M.well(3)]) for (const mirror of [0, 0.1]) { const P = M.matrix(M.moves(w, { mirror })), pi = M.normal(w), S = M.solve(P, pi); mul(pi, P).forEach((x, i) => near(x, pi[i], 1e-14)); P.forEach((r, i) => { near(sum(r), 1, 1e-14); r.forEach((x, j) => near(pi[i] * x, pi[j] * P[j][i], 1e-15)); }); let p = M.X.map((i) => +(i === 2)), s = 0; for (let t = 1; t <= 50; t++) { p = mul(p, P); s += sum(p.map((x, i) => x * i)); near(s / t, M.expected(S, 2, t), 1e-9); } }
  // without the rule: uniform; a zero weight cuts the path
  mul(Array(11).fill(1 / 11), M.matrix(M.moves(M.well(4), { ratio: false }))).forEach((x) => near(x, 1 / 11, 1e-15)); assert.deepEqual(M.part([1, 2, 0, 3, 4, 0, 0, 1, 1, 1, 1], 0), [0, 1]); assert.deepEqual(M.part([0, 0, 2, 3, 0, 0, 0, 1, 1, 1, 1], 0), [2, 3]);
  // two states that always flip: averages converge, the law does not
  const F = [[0, 1], [1, 0]]; assert.deepEqual(mul(mul([1, 0], F), F), [1, 0]);
});
test('7.1: seeded runs follow the matrix, and the proposal shown is the one used', () => {
  const w = [1, 2, 4, 7, 9, 8, 5, 3, 2, 1, 1], pi = M.normal(w); for (const mirror of [0, 0.1]) { const m = M.moves(w, { mirror }), n = 400000, path = M.run(m, 0, n, 5), c = Array(11).fill(0); path.forEach((x) => c[x]++); c.forEach((x, i) => near(x / n, pi[i], 0.006)); for (let t = 2; t < 400; t++) { const a = path[t - 2], b = path[t - 1], y = M.proposal(m, a, t, 5); assert.ok(b === a || b === y); } }
  const m = M.moves(M.well(10)); let stay = 0; for (let i = 1; i <= 400; i++) if (!M.run(m, 0, 20000, 50000 + i).some((x) => x > 5)) stay++; near(stay / 400, 0.8694, 0.055);
});
test('7.2: acceptance and squared jump, closed form against integrals, table and simulation', () => {
  for (const s of [0.1, 1, 1.7, 6]) { const a = M.plane(s), b = M.dimension(2, s); near(a.rate, b.rate, 1e-5); near(a.speed, b.speed, 1e-5); near(M.plane(s, 1.0000001).speed, a.speed, 1e-5); near(M.dimension(1, s).rate, (2 / Math.PI) * Math.atan(2 / s), 1e-6); }
  near(M.plane(1.7).rate, 0.3524, 1e-4); for (const s of [0.03, 1.2, 30]) { let a = 0, b = 0; const n = 20000; for (let i = 0; i < n; i++) { const t = (2 * Math.PI * i) / n, h = (s * Math.hypot(Math.cos(t), 10 * Math.sin(t))) / 2; a += (1 - h / Math.sqrt(1 + h * h)) / n; b += h / n; } near(M.plane(s, 10).rate, a, 1e-7); } near(M.peak((s) => M.plane(s).speed, 0.1, 10), 1.7075, 1e-3); TABLE.forEach((r) => near(M.dimension(r.d, r.sigma).rate, r.rate, 0.003)); assert.equal(TABLE.length, 10);
  [[1, 0.4389], [10, 0.2593], [20, 0.2466], [100, 0.2364]].forEach(([d, a]) => near(M.dimension(d, M.peak((s) => M.dimension(d, s).speed, 0.05, 6)).rate, a, 3e-4)); const l = M.peak((x) => M.limit(x).speed, 0.5, 8); near(l, 2.3812, 1e-3); near(M.limit(l).rate, 0.2338, 1e-4); near(M.limit(l).speed, 1.32573, 1e-5); says('7.2', '2.38', '0.234', '35%', '44%');
  for (const [s, k, sh] of [[1, 5, false], [0.6, 10, false], [1.7, 6, true]]) { const n = 200000, R = M.walk(s, k, sh, n, 3), E = M.plane(s, k, sh); near(R.ok.filter(Boolean).length / n, E.rate, 0.006); let q = 0; for (let i = 0; i < n; i++) q += (R.P[i + 1][0] - R.P[i][0]) ** 2; near(q / n / E.speed, 1, 0.04); }
});
test('7.2: throwing refusals away', () => {
  const G = M.three([1, 2, 3]); [0.25, 0.375, 0.375].forEach((x, i) => near(G.dropped[i], x, 1e-12)); near(G.mean, 7 / 3, 1e-12); near(G.wrong, 2.125, 1e-12); near(G.rate, 2 / 3, 1e-12); mul(G.pi, G.P).forEach((x, i) => near(x, G.pi[i], 1e-14));
  const J = G.P.map((r, i) => r.map((x, j) => (i === j ? 0 : x / G.leave[i]))); mul(G.dropped, J).forEach((x, i) => near(x, G.dropped[i], 1e-14)); M.three([4, 4, 4]).dropped.forEach((x) => near(x, 1 / 3, 1e-12));
});
test('7.3: rates of the normal pair and of the table', () => {
  for (const r of [0.5, 0.9, 0.99]) { const P = M.pair(r), d = M.drift(P, [-3, -3], 9, false); near(d[1][0], -3 * r, 1e-12); near(d[3][0] / d[1][0], r * r, 1e-12); const q = M.drift(P, [-3, -3], 5, true); near(q[4][0] / q[3][0], (1 + r) / 2, 1e-12); }
  near(M.relax(0.9).random, 20, 1e-9); near(M.relax(0.95).order, 20.51, 0.01); assert.equal(M.pair(0.95, 45).r, 0); near(M.pair(0.95, 90).r, -0.95, 1e-12);
  // correlation of the turned coordinates from the covariance; long runs keep the target
  const t = (20 * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t), R = 0.8; near(M.pair(R, 20).r, (R * (c * c - s * s)) / Math.sqrt((1 + 2 * R * c * s) * (1 - 2 * R * c * s)), 1e-12); for (const random of [false, true]) { const Z = M.zigzag(M.pair(R, 20), [0, 0], 200000, random, 9); near(sum(Z.map((p) => p[0] ** 2)) / Z.length, 1, 0.06); near(sum(Z.map((p) => p[0] * p[1])) / Z.length, R, 0.06); }
  const T = M.table(0.05); [[0.9, 0.05, 0.05, 0], [0.45, 0.1, 0, 0.45], [0.45, 0, 0.1, 0.45], [0, 0.05, 0.05, 0.9]].forEach((r, i) => r.forEach((x, j) => near(T.P[i][j], x, 1e-12))); near(M.solve(T.P, T.pi, [0, 1, 1, 2]).relaxation, M.relax(T.r).random, 1e-6);
  // by turns: distance from the target falls by r² per sweep
  const L = M.lawOf(T, 20, false); near((0.45 - L[12][3]) / (0.45 - L[10][3]), 0.64, 1e-6); const Z = M.table(0); M.lawOf(Z, 50, true).forEach((p) => assert.equal(p[0], 1)); mul(Z.pi, Z.P).forEach((x, i) => near(x, Z.pi[i], 1e-15)); const h = M.tableRuns(T, 20, true, 20000, 4), e = M.lawOf(T, 20, true); h.forEach((x, i) => near(x, e[i][3], 0.015));
});
test('7.11: autocorrelation time, batches, R-hat', () => {
  [[0, 1], [0.5, 3], [0.9, 19], [0.98, 99], [-0.5, 1 / 3]].forEach(([f, t]) => near(M.tauOf(f), t, 1e-9)); near(M.tauN(0.9, 1000), 18.82, 0.005); near(M.tauN(0.98, 1000), 94.1, 0.01); [[10, 7.276], [50, 15.42], [500, 18.64]].forEach(([b, t]) => near(M.tauN(0.9, b), t, 0.005)); says('7.11', '18.82');
  const noise = Float64Array.from({ length: 1e6 }, M.normals(2)), x = M.memoryRuns(0.8, 1000, 1000, noise); for (const b of [1, 20, 200]) { let v = 0; for (let r = 0; r < 1000; r++) v += M.batches(x, b, r * 1000, 1000).se ** 2 / 1000; near(Math.sqrt(v) / M.reported(0.8, 1000, b), 1, 0.05); } let v = 0; for (let r = 0; r < 1000; r++) v += M.batches(x, 1, r * 1000, 1000).mean ** 2 / 1000; near(v / (M.tauN(0.8, 1000) / 1000), 1, 0.12);
  const a = M.autocorrelation(x.subarray(0, 1000)), w = M.windowed(a); assert.equal(a[0], 1); near(w[999], 0, 1e-9); assert.ok(M.geyer(a) > 2);
  const hat = (c) => { const q = M.halves(c); return M.rhat(q.S, q.Q, q.n); }; near(hat([[1, 2, 3, 4, 5, 6, 7, 8], [8, 7, 6, 5, 4, 3, 2, 1]]), 1.98746, 1e-5); near(hat([[0, 1, 0, 1, 0, 1, 0, 1], [1, 0, 1, 0, 1, 0, 1, 0]]), 0.866025, 1e-6);
  const m = M.moves(M.well(10)); let low = 0; for (let i = 0; i < 500; i++) if (hat([0, 1, 2, 3].map((j) => M.run(m, 0, 20000, 100000 + 4 * i + j))) < 1.01) low++; near(low / 500, 0.61, 0.06, 'about 6 of 10');
});

test('7.2: the proposal decides what throwing refusals away does', () => {
  // neighbours on the line A–B–C instead of "either other state": the same weights, other shares
  const pi = [1 / 6, 1 / 3, 1 / 2], leave = [1 / 2, 1 / 2 + 1 / 4, 1 / 3]; near(leave[0] * pi[0], 1 / 12, 1e-12); M.normal(pi.map((p, i) => p * leave[i])).forEach((x, i) => near(x, [1 / 6, 1 / 2, 1 / 3][i], 1e-12)); [1, 0.75, 0.5].forEach((x, i) => near(M.three([1, 2, 3]).leave[i], x, 1e-12)); says('7.2', 'each with chance ½', 'rescaled to sum to 1');
});
test('7.3: what one more update does to the mean position', () => {
  for (const r of [0, 0.5, 0.95]) { const s = (p) => p[0] + p[1], a = M.drift(M.pair(r), [-3, -3], 9, false).map(s), b = M.drift(M.pair(r), [-3, -3], 9, true).map(s); for (let t = 1; t < 8; t++) near(a[t + 2], r * r * a[t], 1e-12); for (let t = 0; t < 9; t++) near(b[t + 1], (b[t] * (1 + r)) / 2, 1e-12); } near(M.drift(M.pair(0.5), [-3, -3], 2, true)[2][0] / -3, 0.5625, 1e-12);
});
/** Run a view without a browser: controls by the start of their label; collects readout, legend and what is drawn. */
function mount(viz) {
  const C = [], stages = [], shared = {}; let rows, draw, read; const used = new Set(), add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false }, set(x) { c.value = x; }, ...o }; C.push(c); return c; };
  const stage = (o) => { const s = { o, el: { style: {} }, view: [o.x, o.y] }; stages.push(s); const px = new Proxy(s, { get: (t, k) => { if (k in t) return t[k]; if (k === 'setView') return (x, y) => { assert.ok([...x, ...y].every(Number.isFinite) && x[1] > x[0] && y[1] > y[0], `${o.title} view`); t.view = [x, y]; }; if (k === 'clip') return (f) => f(); if (k === 'onClick') return (f) => { t.click = f; };
    return (...a) => { if (t.el.style.display === 'none') return; const bad = JSON.stringify(a, (q, z) => (typeof z === 'number' && !Number.isFinite(z) ? 'BAD' : z)); assert.ok(!/BAD|NaN|undefined|Infinity/.test(bad), `${o.title} ${String(k)} ${bad.slice(0, 160)}`); const st = a.find((z) => z && !Array.isArray(z) && typeof z === 'object') ?? {}; if (!(k === 'path' && !a[0].length) && !(k === 'dots' && !a[0].length)) [st.color, st.fill].forEach((c) => typeof c === 'string' && used.add(c)); if (k === 'dot') { const [[x0, x1], [y0, y1]] = t.view; assert.ok(a[0] >= x0 && a[0] <= x1 && (a[1] >= y0 && a[1] <= y1), `${o.title}: dot off the chart ${a[0]} ${a[1]} in ${t.view}`); } if (k === 'heat') assert.ok(Number.isFinite(a[0](0.3, 0.2))); }; } }); return px; };
  viz({ stage, select: (l, o, x, q) => add(l, x, { options: o.map((z) => z.value), ...q }), slider: (l, a, b, x, o = {}) => add(l, x, { min: a, max: b, ...o }), toggle: (l, x) => add(l, x, { options: [false, true] }), button: (l, f) => Object.assign(add(l), { press: f, hidden: false }), shareState: (k, o) => { shared[k] = o; }, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, onCleanup() {}, invalidate() {}, fmt: (x, d) => String(+x.toPrecision(d)), fix: (x, d) => x.toFixed(d) });
  const find = (l) => C.find((c) => c.label.startsWith(l)); return { C, stages, shared, set(o) { for (const [k, x] of Object.entries(o)) { const c = find(k); assert.ok(c, k); c.value = x; c.onChange?.(x); } return this; }, press(l) { find(l).press(); return this; }, go(tag = '') { used.clear(); draw(); const t = read(); assert.ok(!/NaN|undefined|Infinity|null/.test(t), t); const n = t.replace(/\*\*/g, '').length; assert.ok(n <= 265, `${tag} ${n}: ${t}`); assert.ok(t.split('\n').length <= 3, t); const L = new Set(rows.map((r) => r[0])); for (const c of L) assert.ok(used.has(c), `${tag}: legend ${c} but not drawn`); for (const c of used) assert.ok(L.has(c) || ['ink', 'faint', 'muted'].includes(c), `${tag}: ${c} drawn, not in the legend`); return t; } };
}
const vary = (view, base, grid) => { let n = 0; const keys = Object.keys(grid), rec = (i, o) => { if (i === keys.length) { view.set({ ...base, ...o }); view.go(JSON.stringify(o)); n++; return; } for (const x of grid[keys[i]]) rec(i + 1, { ...o, [keys[i]]: x }); }; rec(0, {}); return n; };
test('7.1 view at the ends', () => {
  const v = mount(V.chainViz); assert.match(v.go(), /exact mean of the target \*\*4\.49/); vary(v, { show: 'build' }, { 'state to change': [0, 5, 10], 'its weight': [0, 1, 10], 'use the ratio': [true, false], 'steps taken': [1, 2, 100000] });
  const z = mount(V.chainViz); for (let i = 0; i <= 10; i++) z.set({ 'state to change': i, 'its weight': 0 }); assert.match(z.go(), /no target/); z.set({ 'state to change': 7, 'its weight': 3, 'steps taken': 100000 }); assert.match(z.go(), /Only one state/); z.set({ 'use the ratio': false }); assert.match(z.go(), /tends to 5\.00/);
  const c = mount(V.chainViz); c.set({ 'state to change': 6, 'its weight': 0, 'steps taken': 100000 }); assert.match(c.go(), /never leaves states 0–5/); c.stages[1].click(3, 0.1); assert.notEqual(c.shared.weights.get().w[3], 7); assert.ok(!c.shared.weights.validate({ w: [1] }));
  const w = mount(V.chainViz); w.set({ show: 'calm' }); assert.match(w.go(), /85\u00a0997/); assert.match(w.go(), /91%/); vary(w, {}, { 'height of': [0, 10], 'better design': [false, true], 'start in': [0, 5, 10], 'length of': [0, 10], 'throw away': [false, true] }); w.set({ 'height of': 10, 'start in': 0, 'length of': 7, 'better design': true, 'throw away': false }); assert.match(w.go(), /\*\*0\*\* ended/);
  w.set({ 'better design': false, 'throw away': false, 'length of': 7 }); const far = (t) => +/\*\*(\d+)\*\* ended/.exec(t)[1], a = far(w.go()); w.set({ 'throw away': true }); assert.ok(a > 190 && far(w.go()) > 190, 'burn-in does not free it');
});
test('7.2 view at the ends', () => {
  const v = mount(V.metropolisViz); v.go(); vary(v, {}, { 'step size': [0.03, 1.7, 30], 'target: ': [1, 10], 'give the step': [false, true], 'proposals made': [1, 60, 2000] });
  vary(v, { show: 'count' }, { 'weight of A': [1, 9], 'weight of B': [1, 9], 'weight of C': [1, 9], 'steps of': [40, 30000] }); v.set({ 'weight of A': 1, 'weight of B': 2, 'weight of C': 3 }); assert.match(v.go(), /2\.333.*2\.125/s); vary(v, { show: 'rate' }, { 'number of': [1, 2, 7, 10, 100], 'acceptance rate you': [3, 23, 95] });
});
test('7.2 view: a run without an accepted move', () => {
  const v = mount(V.metropolisViz); v.set({ show: 'count', 'weight of A': 9, 'weight of B': 1, 'weight of C': 1, 'steps of': 40 }); v.shared.seed.set({ n: 226 }); assert.match(v.go(), /no accepted move/); v.shared.seed.set({ n: 1 }); assert.doesNotMatch(v.go(), /no accepted move/);
});
test('Run starts again at the end; one more is off there', () => {
  const real = [globalThis.setInterval, globalThis.clearInterval]; let tick = null; globalThis.setInterval = (f) => { tick = f; return 1; }; globalThis.clearInterval = () => { tick = null; };
  try { for (const [viz, set, name, first, last, more] of [[V.chainViz, {}, 'steps taken', 1, 100000, 'One step'], [V.metropolisViz, {}, 'proposals made', 1, 2000, 'One prop'], [V.gibbsViz, {}, 'single updates', 0, 200, 'One update'], [V.gibbsViz, { show: 'wall' }, 'single updates made', 0, 100, 'One update']]) {
    const v = mount(viz), c = (l) => v.C.find((x) => x.label.startsWith(l)); v.set({ ...set, [name]: last }); v.go(); assert.equal(c(more).disabled, true); v.press('Run'); assert.equal(c(name).value, first, name); v.go(); assert.equal(c(more).disabled, false); let k = 0; while (tick && k++ < 5000) tick(); assert.equal(c(name).value, last); assert.equal(c('Run').textContent, 'Run'); } } finally { [globalThis.setInterval, globalThis.clearInterval] = real; }
});
test('7.3 view at the ends', () => {
  const z = mount(V.gibbsViz); z.set({ correlation: 0.5, 'single updates': 2, 'order of': 'random' }); assert.match(z.go(), /\*\*56%\*\*[^]*\(1 \+ ρ\)\/2 = 0\.750/); z.set({ 'order of': 'in' }); assert.match(z.go(), /ρ² = 0\.250/);
  const v = mount(V.gibbsViz); v.go(); vary(v, {}, { show: ['zig', 'turn'], correlation: [0, 0.5, 0.99], 'turn the two': [0, 45, 90], 'order of': ['in', 'random'], 'single updates': [0, 1, 200] }); vary(v, { show: 'wall' }, { 'chance of each': [0, 0.01, 0.25], 'order of': ['in', 'random'], 'single updates made': [0, 1, 100] }); v.set({ 'chance of each': 0 }); assert.match(v.go(), /no single update can ever leave/);
});
test('7.11 view at the ends', () => {
  const v = mount(V.errorViz); v.go(); vary(v, {}, { 'memory φ': [-0.5, 0, 0.9, 0.98], 'length of': [0, 5, 12] }); vary(v, { show: 'memory' }, { 'memory φ': [-0.5, 0, 0.9, 0.98], 'sum up': [1, 40, 999], definition: ['stat', 'phys'] }); assert.match(v.go(), /always exactly 0/); { const z = mount(V.errorViz); z.set({ show: 'memory', 'memory φ': -0.5, 'sum up': 1 }); assert.match(z.go(), /τ = \*\*−0\.04\*\*[^]*stops too early or is swamped/); } for (let i = 0; i < 6; i++) { v.press('Another run'); v.go(); }
  vary(v, { show: 'chains' }, { 'height of': [0, 10], starts: ['same', 'ends'] }); v.set({ 'height of': 10, starts: 'same' }); const t = v.go(); assert.match(t, /true mean \*\*5\*\*/); const k = +/\*\*(\d+)\*\* have/.exec(t)[1]; assert.ok(k > 45 && k < 75); v.set({ starts: 'ends' }); assert.match(v.go(), /\*\*0\*\* have/);
});
