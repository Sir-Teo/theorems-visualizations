import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/pchem/ch07b.model.shared.js';
import * as D from '../content/pchem/ch07b.data.shared.js';
import * as V from '../content/pchem/ch07b.viz.js';

const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b} ± ${e}`);
const K = (T) => Math.exp(M.lnK('n2o4', T)), AM = M.RX.nh3.nu;

test('constants from JANAF agree with the Gibbs energies and with the quoted numbers', () => {
  near(K(298.15), Math.exp(-4729 / (M.R * 298.15)), 3e-4); near(K(298.15), 0.149, 5e-4); near(K(320), 0.715, 5e-4);
  near(K(298.15) / M.asPressure(298.15), 0.00599, 2e-5); near(M.asPressure(298.15), 24.79, 0.001);
  near(M.lnK('nh3', 700), -9.344, 0.002); near(M.lnK('nh3', 500), 2 * M.lnK('half', 500), 1e-12);
  assert.equal(M.lnK('shift', 600, 1), M.lnK('shift', 600, 37));
});

test('7.4: the slope of G vanishes on the curve, and the lowest G gives the same place as the rates', () => {
  for (const T of [290, 320, 360]) for (const [a, b] of [...V.STARTS, [2.5, 3], [0.1, 0]]) {
    const s = 2 * a + b, k = K(T), [x, y] = M.relax(a, b, k, 200); near((y * y) / x / k, 1, 1e-9); near(2 * x + y, s, 1e-9);
    // Helmholtz energy at fixed volume (in RT·bar units): sum p(ln p − 1) + p(N2O4)·ln K; search its minimum without using Q = K
    const F = (u) => { const w = (s - u) / 2; return w * (Math.log(w) - 1) + w * Math.log(k) + u * (Math.log(u) - 1); }; let lo = 1e-9, hi = s - 1e-9; for (let i = 0; i < 100; i++) { const c = lo + (hi - lo) / 3, d = hi - (hi - lo) / 3; if (F(c) < F(d)) hi = d; else lo = c; }
    near((lo + hi) / 2, y, 1e-5);
    const [x6, y6] = M.relax(a, b, k, 10); near((y6 * y6) / x6 / k, 1, 0.001);
  }
  const [a, b] = M.relax(2, 0.5, 0.7, 0.3), h = 1e-5, n = M.relax(2, 0.5, 0.7, 0.3 + h); near((n[1] - b) / h, 2 * (a - (b * b) / 0.7), 1e-3);
});

test('7.4: Guldberg and Waage', () => {
  assert.deepEqual(D.PRINTED.map(([a, b]) => M.converted(a, b, 4)), [40, 50, 70, 30, 40, 0]); // their column "calculé"
  const clean = D.RUNS.filter((_, i) => ![0, 1, 3, 4, 5].includes(i)); const miss = (d, k) => M.rms(d.map(([a, b, x]) => x - M.converted(a, b, k))); near(miss(D.PRINTED, 4), 0.9, 0.05); near(miss(D.RUNS, 4), 3.6, 0.05); assert.equal(D.RUNS.length, 22);
  const best = M.seq(1, 8, 700).reduce((p, k) => (miss(D.RUNS, k) < miss(D.RUNS, p) ? k : p)); near(best, 4.1, 0.05); near(M.seq(1, 8, 700).reduce((p, k) => (miss(clean, k) < miss(clean, p) ? k : p)), 4.1, 0.05); // without the impure carbonate
  const same = D.RUNS.filter((r) => r[0] === 200 && r[1] === 25).map((r) => r[2]); near(Math.max(...same) - Math.min(...same), 7.1, 1e-9);
  assert.ok(D.WATER.every((r, i) => !i || r[1] < D.WATER[i - 1][1]));
});

test('7.5: the standard state changes K and not the mixture', () => {
  for (const r of Object.keys(M.RX)) for (const T of [300, 500, 700]) for (const p of [0.1, 1, 100]) { const w = M.RX[r], e = [0.01, 1, 24, 1000].map((p0) => M.settle({ nu: w.nu, n: w.start, lnk: M.lnK(r, T, p0), T, p, p0 }).e); e.forEach((x) => near(x, e[0], 1e-9)); }
  near(M.settle({ nu: [-1, 2], n: [1, 0], lnk: M.lnK('n2o4', 298.15), T: 298.15, p: 1 }).e, 0.189, 5e-4);
  near(M.alpha(298.15, 10), 0.061, 5e-4); near(M.settle({ nu: AM, n: [1, 3, 0], lnk: M.lnK('nh3', 500), T: 500, p: 30 }).e, M.settle({ nu: M.RX.half.nu, n: [1, 3, 0], lnk: M.lnK('half', 500), T: 500, p: 30 }).e / 2, 1e-9);
  const f = D.DENSITY.map(M.fromDensity); near(f[0].a, 0.1996, 1e-4); near(f[9].a, 0.9267, 1e-4); assert.equal(f.filter((g) => g.a >= 1).length, 2); f.filter((g) => g.a < 1).forEach((g) => assert.ok(g.low < g.Kp && g.Kp < g.high));
});

test('7.7: signs of every disturbance, and softer in both pairs', () => {
  for (const x of [0.3, 0.5, 2, 3]) { const u = x > 1 ? 1 : -1, s = (w) => Math.sign(M.jolt(w, x).e); assert.equal(s('NO2'), -u); assert.equal(s('N2O4'), u); assert.equal(s('V'), u); assert.equal(s('p'), -u); for (const w of ['V', 'p', 'NO2', 'N2O4']) { const r = M.jolt(w, x).rest; near((r.pB * r.pB) / r.pA, K(320), 1e-6); } }
  assert.ok(M.jolt('T', 340).e > 0 && M.jolt('T', 300).e < 0); assert.equal(M.jolt('V', 1).e, 0); near(M.jolt('p', 2).rest.p, 2, 1e-9);
  const v = M.jolt('V', 0.5); assert.ok(v.jolted.c > v.rest.c && v.rest.c > v.before.c && v.jolted.p > v.rest.p);
  for (let T = 285; T < 400; T += 5) { assert.ok(M.softness(T) > 1 && M.heatRatio(T) > 1); assert.ok(M.squeeze(T, 0.5).free < 2 && M.under(T, 2).free < 0.5 && M.under(T, 2).x < M.under(T, 2).x0); }
  near(M.softness(320), 1.12, 0.002); near(M.heatRatio(320), 9.3, 0.1); near(M.alpha(320, 1), 0.39, 0.002); near(M.warm(320, M.heated(320, 10)).free, 10, 1e-6);
  const h = 1e-4; near(-(Math.log(M.under(320, 1 + h).free) - Math.log(M.under(320, 1 - h).free)) / (2 * h), M.softness(320), 1e-4);
  const u = M.squeeze(320, 0.4); near(M.under(320, u.free).free, 0.4, 1e-9);
});

test('7.8: published shifts, the finite border, argon', () => {
  const s = (x, d, h = 'p') => M.shiftOf(M.mixture(x), AM, [d, 0, 0], 0, h);
  near(s(0.4, 0.001), 1.19e-5, 1e-8); near(s(0.4, 0.1), 7.78e-4, 1e-6); near(s(0.4, 1), -3.2e-3, 1e-5); near(s(0.499, 0.001), 6.02e-8, 1e-10); near(s(0.501, 0.001), -9.94e-8, 1e-10); assert.equal(s(0.4, 0.5), 0);
  for (let i = 5; i <= 95; i++) for (const d of [0.001, 0.03, 0.3, 1.7, 10]) { const x = i / 100, b = M.border(x); if (Math.abs(d - b) > 1e-9) assert.equal(Math.sign(s(x, d)), d > b ? -1 : 1); assert.ok(s(x, d, 'V') > 0); assert.ok(M.shiftOf(M.mixture(x), AM, [0, d, 0], 0, 'p') > 0); assert.ok(M.shiftOf(M.mixture(x), AM, [0, 0, d], 0, 'p') < 0); }
  for (const [r, sign] of [['n2o4', 1], ['nh3', -1], ['shift', 0]]) { const w = M.RX[r], b = M.settle({ nu: w.nu, n: w.start, lnk: M.lnK(r, 500), T: 500, p: 5 }); assert.equal(M.shiftOf(b.n, w.nu, [], 2, 'V'), 0); assert.equal(Math.sign(M.shiftOf(b.n, w.nu, [], 2, 'p')), sign); const again = M.settle({ nu: w.nu, n: b.n, lnk: M.lnK(r, 500), T: 500, p: 5, inert: 2 }); near(again.e, M.shiftOf(b.n, w.nu, [], 2, 'p'), 1e-9); }
});

test('7.8: the boxes are as wide as the printed volumes say', () => {
  run(V.exceptions, (ctls, now, stages) => { const [, rx, dose] = ctls, Z = stages[0]; for (const r of rx.opts) for (const d of [0, 0.1, 1.5, dose.b]) { rx.value = r; dose.value = d; Z.walls.length = Z.notes.length = 0; now(); const [rigid, piston] = Z.walls.map((x) => x - Z.X(0.01)), said = Number(Z.notes.find((t) => /volume/.test(t)).match(/[\d.]+/)[0]); near(piston / rigid, said, 0.0051); assert.ok(piston <= Z.X(0.98) - Z.X(0.01) + 1e-9); } });
});

/** Runs a view on a stand-in for the runtime and collects the readout and every drawn number. */
function run(view, visit) {
  const ctls = [], stages = [], el = () => ({ hidden: false, style: {} }); let draw, read;
  const walls = [], notes = [], ctx = new Proxy({ fillRect: (x) => walls.push(x) }, { get: (t, k) => t[k] ?? (() => {}), set: (t, k, x) => { t[k] = x; return true; } });
  const stage = (o) => { let X = o.x, Y = o.y; const s = { el: el(), ctx, walls, notes, text: (t) => notes.push(String(t)), title: o.title, X: (x) => 300 * (x - X[0]) / (X[1] - X[0]), Y: (y) => 300 - 300 * (y - Y[0]) / (Y[1] - Y[0]), setView: (a, b) => { X = a; Y = b; assert.ok([...a, ...b].every(Number.isFinite) && a[1] > a[0] && b[1] > b[0], `view ${a} ${b}`); }, clip: (f) => f(), heat: (f) => { for (const x of [0.001, 0.5, 10]) for (const y of [0.05, 0.5, 0.95]) assert.ok(Number.isFinite(f(x, y))); }, dot: (x, y) => { assert.ok(Number.isFinite(x) && Number.isFinite(y), `dot ${x} ${y} on ${o.title}`); if (s.el.style.display !== 'none') assert.ok(x >= X[0] - 1e-9 && x <= X[1] + 1e-9 && y >= Y[0] - 1e-9 && y <= Y[1] + 1e-9, `dot ${x}, ${y} off the chart ${o.title}`); }, path: (p) => p.forEach((q) => assert.ok(q.every(Number.isFinite))) }; const z = new Proxy(s, { get: (t, k) => t[k] ?? (() => {}) }); stages.push(z); return z; };
  const v = { stage, slider: (label, a, b, x, o = {}) => { const c = { kind: 's', label, a, b, value: x, o, el: el() }; ctls.push(c); return c; }, select: (label, opts, x) => { const c = { kind: 'c', label, opts: opts.map((q) => q.value ?? q), value: x, el: el() }; ctls.push(c); return c; }, toggle: (label, x) => { const c = { kind: 't', label, value: x, el: el() }; ctls.push(c); return c; }, legend: (r) => assert.ok(r.length), render: (f) => { draw = f; }, readout: (f) => { read = f; }, color: () => '', rng: () => Math.random, invalidate: () => {} };
  view(v); visit(ctls, () => { draw(); return read(); }, stages);
}
test('every view: readouts stay short, finite and true to form at the ends of all controls', () => {
  for (const view of [V.massAction, V.standards, V.leChatelier, V.exceptions]) { const seen = new Set(); run(view, (ctls, now) => {
    const picks = ctls.filter((c) => c.kind !== 's'), walk = (i) => { if (i < picks.length) { const c = picks[i], old = c.value; for (const x of c.kind === 't' ? [false, true] : c.opts) { c.value = x; walk(i + 1); } c.value = old; return; }
      now(); const S = ctls.filter((c) => c.kind === 's' && !c.el.hidden), keep = S.map((c) => c.value), vals = (c) => [c.a, keep[S.indexOf(c)], c.b, ...(c.label.startsWith('times') ? [1] : [])];
      const inner = (j) => { if (j < S.length) { for (const x of vals(S[j])) { S[j].value = x; inner(j + 1); } S[j].value = keep[j]; return; } const t = now(), plain = t.replace(/\*\*|\$/g, ''); seen.add(t); assert.ok(!/NaN|undefined|Infinity|−0(?![.\d])|\bnull/.test(t), t); assert.ok(plain.length <= 300, `${plain.length}: ${t}`); };
      inner(0); }; walk(0); }); if (process.env.SHOW) console.log([...seen].sort((a, b) => b.length - a.length).filter((_, i) => i < 4 || i % Number(process.env.SHOW) === 0).join('\n\n')); }
});
