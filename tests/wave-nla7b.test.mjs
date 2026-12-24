// NLA 7.5 to 7.7: models against independent facts, numbers quoted in the text, and the readouts at the ends of the controls.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../content/nla/ch07b.model.shared.js';
import * as V from '../content/nla/ch07b.viz.js';
import chapter from '../content/nla/ch07-b.js';
import * as math from '../assets/js/viz/math.js';

const near = (a, b, e, note = '') => assert.ok(Math.abs(a - b) <= e, `${note} ${a} vs ${b}`), nul = (A) => A.map((r) => r.map(() => 0)), rnd = math.rng(3);
/** Least residual by brute force: least squares on the columns Ab, A²b, ... */
const brute = (A, b, k) => { let r = b.slice(), u = b; const Q = []; for (let j = 0; j < k; j++) { let w = H.times(A, u); for (let t = 0; t < 2; t++) for (const q of Q) { const c = math.dot(q, w); w = w.map((x, i) => x - c * q[i]); } const s = H.norm(w); if (s < 1e-10) break; w = w.map((x) => x / s); Q.push(w); const c = math.dot(w, r); r = r.map((x, i) => x - c * w[i]); u = w; } return H.norm(r); };

test('7.5 worked systems', () => {
  const s = H.solveSmall('sym'); [8, 1.940285, 0.681005, 0].forEach((x, k) => near(s.rows[k].res, x, 1e-5)); near(s.run.sines[0], 0.242536, 1e-6); near(s.run.sines[1], 0.350982, 1e-6);
  const t = H.solveSmall('tri'); [21 ** 0.5, 18 ** 0.5, 4.5 ** 0.5, 0].forEach((x, k) => near(t.rows[k].res, x, 1e-12)); [3, -3, 0].forEach((x, i) => near(t.run.res(1)[i], x, 1e-12)); [1.5, 0, 1.5].forEach((x, i) => near(t.run.res(2)[i], x, 1e-12));
  const e = H.solveSmall('error'); near(e.rows[1].res, 0.7845, 1e-4); near(e.rows[0].err, 10 ** 0.5, 1e-12); near(e.rows[1].err, 3.3211, 1e-4);
  const r = H.solveSmall('ring'); for (let k = 0; k < 6; k++) near(r.rows[k].res, 4, 1e-12); near(r.rows[6].res, 0, 1e-12); H.solveSmall('stuck').rows.forEach((q) => near(q.res, 1, 0));
});
test('7.5 the estimate, the true residual and brute force agree; never up', () => {
  for (let q = 0; q < 30; q++) { const n = 7, A = Array.from({ length: n }, () => Array.from({ length: n }, () => rnd.normal())), b = Array.from({ length: n }, () => rnd.normal()), run = H.gmres((x) => H.times(A, x), b, n); for (let k = 0; k <= n; k++) { near(H.norm(run.res(k)), run.est[k], 1e-9); near(run.est[k], k === n ? 0 : brute(A, b, k), 1e-9); if (k) assert.ok(run.est[k] <= run.est[k - 1] + 1e-12); } }
  for (const k of ['sym', 'tri', 'ring']) { const S = H.secondStep(k); for (let i = 0; i < 300; i++) { const y = [rnd.uniform(-8, 8), rnd.uniform(-8, 8)], m = H.norm(S.rest(y)); near(m, H.norm(S.full(y)), 1e-12); assert.ok(m >= S.least); } }
});
test('7.5 the grid: 32 and 40 steps, spreading by one neighbour', () => {
  const a = H.gridRun('all', 80), c = H.gridRun('corner', 80), first = (R, t) => R.rows.findIndex((r) => r.res < t); assert.deepEqual([first(a, 1e-6), first(a, 1e-10), first(c, 1e-6)], [32, 40, 54]);
  a.rows.slice(44).forEach((r) => assert.ok(r.res > 5e-14 && r.res < 2e-13)); assert.ok(a.rows[43].res > 2e-13); const L = H.laplace(20)(a.sol); L.forEach((x) => near(x, 1, 1e-10));
  for (let k = 1; k < 35; k++) { let n = 0; for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) n += Math.abs(i - 2) + Math.abs(j - 2) <= k - 1; assert.equal(c.rows[k].filled, n, `step ${k}`); } assert.equal(c.rows[35].filled, 400);
});
const val = (z, k) => H.bestPoly(z, k, 0.002), pt = (xs) => xs.map((x) => [x, 0]);
test('7.6 best polynomials: published and computed values', () => {
  for (const [r, w] of [[0.25, 0.00391], [0.5, 0.0625], [0.9, 0.6561], [1.1, 1], [1.5, 1]]) near(val(H.ringPoints(1, r), 4).high / w, 1, 0.004); for (const [r, w] of [[0.25, 0.00378], [0.5, 0.0542], [0.9, 0.3544], [1.1, 0.5315], [1.5, 0.7519]]) near(H.diagRun(H.ringPoints(1, r), Array(16).fill(1))[4], w, 6e-5);
  const hang = H.diagRun(H.ringPoints(1, 1.5), Array(16).fill(1)); near(hang[15], 0.7454, 1e-4); assert.equal(hang[16], 0);
  const two = pt([...H.seq(-2, -1, 7), ...H.seq(1, 2, 7)]), one = pt(H.seq(1, 2, 15)); [[2, 0.6], [4, 0.219], [8, 0.0231]].forEach(([k, w]) => near(val(two, k).high / w, 1, 0.006)); [[2, 0.0586], [4, 0.00171], [8, 1.23e-6]].forEach(([k, w]) => near(val(one, k).high / w, 1, 0.006)); assert.equal(val(one, 16).high, 0);
});
test('7.6 bounds close at every setting of the ring; the worst b reaches them; every b stays under; disc rule', () => {
  let most = 0; for (let c = 0.4; c <= 2.5; c += 0.35) for (const r of [0.05, 0.1, 0.5, 0.95, 1, 1.3, 2]) { const z = H.ringPoints(c, r), t = performance.now(); for (let k = 0; k <= 16; k++) { const B = val(z, k); if (!z.some((p) => p[0] === 0 && p[1] === 0)) assert.ok(B.high - B.low <= 0.0021 * B.high, `${c} ${r} ${k}: ${B.low} ${B.high}`); if (r < c) assert.ok(B.high <= 1.003 * (r / c) ** k + 1e-14); const w = z.map(() => rnd.normal() ** 2), run = H.diagRun(z, w); assert.ok(run[k] <= B.high * (1 + 1e-9) + 1e-13, `${c} ${r} ${k} ${run[k]} ${B.high}`); if (B.high > 1e-9) near(H.diagRun(z, B.w)[k] / B.high, 1, 0.0025); } most = Math.max(most, performance.now() - t); } console.log('slowest ring', most.toFixed(0), 'ms');
  for (let q = 0; q < 60; q++) { const z = Array.from({ length: 8 }, () => [rnd.uniform(-2.2, 4.4), rnd.uniform(-2, 2)]); for (let k = 1; k < 8; k++) { const B = val(z, k); assert.ok(B.high - B.low <= 0.01 * B.high, `${B.low} ${B.high} ${B.rounds}`); } }
});
test('7.6 GMRES on a real diagonal matrix equals the polynomial run; singular case', () => {
  const d = [1, 1.3, -2, 3, 0.4], b = [1, 2, -1, 0.5, 1], run = H.gmres((x) => x.map((t, i) => t * d[i]), b, 5), D = H.diagRun(pt(d), b.map((x) => x * x)); for (let k = 0; k < 5; k++) near(run.est[k] / run.beta, D[k], 1e-12); assert.equal(D[5], 0);
  const z = pt([0, 1, 2]), r = H.diagRun(z, [1, 1, 1]); near(r[3], 3 ** -0.5, 1e-9); assert.equal(H.bestPoly(z, 3).high, 1); near(H.diagRun(pt([1, 1, 2]), [1, 1, 1])[2], 0, 0);
});
test('7.6 not normal: true guarantee, singular values', () => {
  const top = H.seq(0, 8, 8, (k) => val(pt(H.LINE), k).high); for (const s of [0, 0.05, 0.5, 1, 2]) { const A = H.tilted(s), K = H.eigenvectorCondition(s); near(H.leastSingular(s, 0, 0, H.LINE, 60), math.svd(A).S.at(-1), 1e-6); for (let q = 0; q < 20; q++) { const b = q ? H.LINE.map(() => rnd.normal()) : H.LINE.map((_, i) => (-1) ** i), run = H.gmres((x) => H.times(A, x), b, 8); for (let k = 0; k < 8; k++) { assert.ok(run.est[k] / run.beta <= K * top[k] * 1.0001 + 1e-12); if (s === 0) assert.ok(run.est[k] / run.beta <= top[k] + 1e-12); } if (!q && s === 2) assert.ok(run.est[7] / run.beta > 0.9); } } near(H.eigenvectorCondition(0), 1, 1e-12);
});
test('7.7 the construction: run, spectrum, 3 by 3 case, triangular form', () => {
  const T = H.build([1, 0.6, 0.2], pt([1, 2, 3])); [[0, -6.2, 22.53625], [1, 9.394113, -30.57056], [0, 1.2, -3.394113]].forEach((r, i) => r.forEach((x, j) => near(T.A[i][j], x, 1e-5))); near(T.b[1], 0.565685, 1e-6);
  const curves = [[1, ...V.FIRST], [1, 1, 1, 1, 1, 1], [1, 0.01, 0.01, 0.01, 0.01, 0.01], [1, 1, 1, 1, 1, 0.01], ...Array.from({ length: 40 }, () => [1, ...Array.from({ length: 5 }, () => 10 ** rnd.uniform(-2, 0)).sort((a, b) => b - a)])];
  for (const f of curves) for (const key in H.SPECTRA) { const roots = H.SPECTRA[key], P = H.build(f, roots), run = H.gmres((x) => H.times(P.A, x), P.b, 6); for (let k = 0; k < 6; k++) near(H.norm(run.res(k)), f[k], 1e-9, key); near(H.norm(run.res(6)), 0, 1e-8, key);
    near(P.A.reduce((t, r, i) => t + r[i], 0), roots.reduce((t, z) => t + z[0], 0), 1e-9); const ev = math.eig(P.A).values, off = Math.max(...ev.map((e) => Math.min(...roots.map((p) => Math.hypot(e.re - p[0], e.im - p[1]))))); assert.ok(off < (key === 'ones' ? 0.03 : 1e-5), `${key} ${off}`);
    const t = H.triangular(P); assert.ok(t.left < 1e-8 * Math.max(1, ...P.A.flat().map(Math.abs)), `${key} ${t.left}`); H.faded(t, 1).res.slice(0, 6).forEach((x, k) => near(x, f[k], 1e-8)); const flat = H.faded(t, 0).res; flat.forEach((x, k) => { if (k < 6) assert.ok(x <= val(roots, k).high + 1e-10, `${key} ${k}`); }); }
  const P = H.build([1, ...V.FIRST], H.SPECTRA.near), S = math.svd(P.A).S; near(S[0] / S[5], 3.31e4, 100); [0, 0, 0.866, 0.4899, 0.0866, 0.05].forEach((x, i) => near(P.b[i], x, 1e-4)); const Q = H.build([1, ...V.FIRST], H.SPECTRA.ones), off = Math.max(...math.eig(Q.A).values.map((e) => Math.hypot(e.re - 1, e.im))); near(off, 0.006, 0.001);
});
/** Runs a view without a browser. */
function run(view) {
  const ctl = {}, share = {}, stages = []; let draw, read, legend = []; const same = (l) => { let k = l; while (ctl[k]) k += '*'; return k; }, add = (l, c) => { ctl[same(l)] = c; c.el = { hidden: false }; return c; };
  const stage = (o) => { const s = { el: { style: {} }, handles: [], canvas: null, o, sx: 40, x: o.x, y: o.y, handle(x, y, h = {}) { const q = { x, y, ...h, visible: true, set(a, b) { q.x = a; q.y = b; } }; s.handles.push(q); return q; }, setView(x, y) { if (x) s.x = x; if (y) s.y = y; } }; const p = new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const z of a.flat(3)) if (typeof z === 'number' && Number.isNaN(z)) throw Error('NaN in ' + String(k)); if (k === 'heat' || k === 'contour') a[0](0.3, 0.2); }) }); stages.push(p); return p; };
  view({ stage, rng: math.rng, invalidate() {}, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, shareState: (k, o) => { share[k] = o; }, slider: (l, min, max, value, o = {}) => add(l, { value, min, max, ...o, go(x) { this.value = x; o.onChange?.(); } }), select: (l, opts, value) => add(l, { value, opts: opts.map((q) => q.value), go(x) { this.value = x; } }), button: (l, fn) => add(l, { fn }) });
  let longest = 0; const go = (note = '') => { draw(); const t = read(); assert.ok(t.length > 20 && !/NaN|undefined|Infinity|null|\de[-+]\d/.test(t), `${note}: ${t}`); assert.ok(t.length <= 262 && t.split('\n').length <= 3, `${t.length}: ${t}`); longest = Math.max(longest, t.length); assert.ok(!/NaN|undefined/.test(JSON.stringify(legend)) && legend.length); return t; };
  return { ctl, share, stages, go, legend: () => legend, longest: () => longest };
}
const every = (r, note) => { for (const [l, c] of Object.entries(r.ctl)) { if (c.el.hidden || l === 'show') continue; if (c.fn) { c.fn(); r.go(l); continue; } const old = c.value; for (const x of c.opts ?? [c.min, c.max, ...(c.int ? H.seq(c.min, c.max, c.max - c.min) : [(c.min + c.max) / 2])]) { c.go(x); r.go(`${note} ${l}=${x}`); } c.go(old); r.go(); } };
test('7.5 readouts', () => { const r = run(V.gmresViz), c = r.ctl; for (const m of c.show.opts) { c.show.go(m); every(r, m); for (const w of c['system*'].opts) { c['system*'].go(w); every(r, m); } for (const w of c['right-hand side b'].opts) for (const q of c.map.opts) { c['right-hand side b'].go(w); c.map.go(q); every(r, m); } }
  c.show.go('steps'); c['system*'].go('error'); c['step k'].go(1); assert.match(r.go(), /0\.784.*3\.32[\s\S]*rose/); c['system*'].go('stuck'); c['step k'].go(2); assert.match(r.go(), /residual \*\*1\.00\*\*/); c['system*'].go('ring'); c['step k'].go(5); assert.match(r.go(), /4\.00[\s\S]*No gain/); c['step k'].go(6); assert.match(r.go(), /\*\*0\*\*[\s\S]*corner/);
  c.show.go('beat'); for (const k of c.system.opts) { c.system.go(k); c['take the solver’s y'].fn(); assert.match(r.go(), /same y/); } });
test('7.6 readouts', () => { const r = run(V.polynomialViz), c = r.ctl; for (const m of c.show.opts) { c.show.go(m); for (const b of ['ones', 'draw', 'worst']) { c['start b'].go(b); if (b !== 'worst') c['start b*'].go(b); every(r, m); } }
  c.show.go('ring'); c['start b'].go('ones'); c['radius r'].go(1); c['centre c'].go(1); c['step k'].go(16); assert.match(r.go(), /singular.*0\.25/s); c['radius r'].go(1.5); c['step k'].go(4); assert.match(r.go(), /0\.752/); c['step k'].go(16); assert.match(r.go(), /\*\*0\*\*/);
  c.show.go('own'); c['far from 0'].fn(); c['step k'].go(3); r.go(); const get = () => Number(/worst b would leave (\d+\.\d+)/.exec(r.go())[1]); const far = get(); c['on both sides of 0'].fn(); const sides = get(); c['around 0'].fn(); const round = get(); assert.ok(far < 0.05 && sides < 0.7 && sides < round, `${far} ${sides} ${round}`); r.share['random start'].set({ seed: 7 }); assert.equal(r.share['random start'].get().seed, 7); });
test('7.6 shares below rounding are not printed, and the bound never exceeds the disc rule', () => { const r = run(V.polynomialViz), c = r.ctl; for (const [a, b] of [[2.5, 0.05], [1, 0.05], [0.4, 0.05], [2.5, 0.3]]) for (const w of ['ones', 'draw', 'worst']) for (let k = 0; k <= 16; k++) { c['centre c'].go(a); c['radius r'].go(b); c['start b'].go(w); c['step k'].go(k); const t = r.go(); assert.ok(!/·10⁻(1[4-9]|[2-9]\d)[^\d]*b/.test(t.split('\n')[0]), t); if (k < 16) { const low = (b / a) ** k < 1e-13; assert.equal(/worst b would leave below 10⁻¹³/.test(t), low, t); if ((b / a) ** k < 0.9e-12) assert.match(t, /below the chart/); if ((b / a) ** k > 1.1e-12) assert.doesNotMatch(t, /below the chart/); } }
  c.show.go('own'); c['eigenvalue no.'].go(1); r.stages[0].handles.forEach((h, i) => h.set(4 + i / 1000, 0)); c['step k'].go(7); assert.match(r.go(), /below 10⁻¹³[\s\S]*rounding/); });
test('7.7 a small random part: the runs return to the made curve, as the caption says', () => {
  const f = [1, ...V.FIRST], gap = (key, p) => { const P = H.build(f, H.SPECTRA[key]), r = math.rng(5), g = Array.from({ length: 200 }, () => { const u = Array.from({ length: 6 }, () => r.normal()), l = H.norm(u), b = P.b.map((x, i) => (1 - p) * x + (p * u[i]) / l), z = H.norm(b), e = H.gmres((x) => H.times(P.A, x), b.map((x) => x / z), 6).est; return Math.max(...f.map((x, k) => Math.abs(Math.log10(e[k] / x)))); }).sort((a, b) => a - b); return g[100]; };
  assert.ok(gap('ring', 0.01) < 0.05); assert.ok(gap('wide', 0.01) > 2 * gap('wide', 1)); assert.ok(gap('wide', 1e-6) > 0.3 && gap('wide', 1e-7) < 0.15); for (const k in H.SPECTRA) assert.ok(gap(k, 1e-8) < 0.02, k);
});
test('7.7 readouts', () => { const r = run(V.anyCurveViz), c = r.ctl; for (const m of c.show.opts) { c.show.go(m); for (const s of c['six eigenvalues'].opts) { c['six eigenvalues'].go(s); for (const shape of ['no gain until step 6', 'steady fall', 'late fall']) { c[shape].fn(); every(r, m); } } }
  c.show.go('fade'); c['part above the diagonal that is kept (%)'].go(0); for (const s of c['six eigenvalues'].opts) { c['six eigenvalues'].go(s); assert.match(r.go(), /normal\*\* and obeys/); }
  c.show.go('draw'); c['late fall'].fn(); c['step to change'].go(2); c['residual after that step'].go(0.3); r.go(); assert.deepEqual(r.stages[0].handles.map((h) => h.y), [1, 0.3, 0.3, 0.1, 0.05]); });
test('text: lessons as planned, curly quotes', () => { assert.deepEqual(chapter.items.map((i) => i.num), ['7.5', '7.6', '7.7']); for (const i of chapter.items) for (const f of ['statement', 'idea', 'caption', 'scope']) assert.ok(!/['"]/.test(i[f].replace(/\$[^$]*\$/g, '')), `${i.num} ${f}`); });
