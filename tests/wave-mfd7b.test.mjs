import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/mfd/ch07b.model.shared.js';
import chapter from '../content/mfd/ch07-b.js';

const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), TAU = 2 * Math.PI;
const last = (x) => x[x.length - 1][1];

test('7.5: δγ integrates to left minus right for every shape, and the two functions differ by γ', () => {
  for (const [a, b] of [[1, 0], [0, 1], [1, 1], [3, -2]]) for (const w of [0.26, 0.6, 1.04]) for (const use of [0.4, 1]) {
    const f = M.arcs({ a, b, w, use }); near(last(M.running(f.density)), b - a, 1e-6);
    for (let i = 0; i < 200; i++) { const t = -Math.PI / 2 + (i * TAU) / 200; if (f.inU(t) && f.inV(t)) near(f.onU(t) - f.onV(t), f.gamma(t), 1e-12); const h = 1e-5; if (f.inU(t - h) && f.inU(t + h)) near((f.onU(t + h) - f.onU(t - h)) / (2 * h), f.density(t), 1e-3 * (1 + Math.abs(f.density(t)))); }
  }
});
test('7.5: ledgers give the known Betti numbers and are exact', () => {
  const b = (c) => M.ledger(c).map((r) => r.M);
  assert.deepEqual(b(M.COVERS.sphere()), [1, 0, 1]); assert.deepEqual(b(M.COVERS.torus()), [1, 2, 1]); assert.deepEqual(b(M.COVERS.klein()), [1, 1, 0]);
  assert.deepEqual([0, 1, 2, 3, 5].map((m) => b(M.COVERS.strips(m)).slice(0, 2)), [[2, 0], [1, 0], [1, 1], [1, 2], [1, 4]]);
  for (const c of [M.COVERS.sphere(), M.COVERS.torus(), M.COVERS.klein(), M.COVERS.strips(4)]) { const e = (l) => l.reduce((s, x, k) => s + (k % 2 ? -x : x), 0); assert.equal(e(b(c)), e(c.B) - e(c.C)); }
  assert.equal(M.reached(M.COVERS.torus().D[1], 1, 0).yes, false); assert.equal(M.reached(M.COVERS.torus().D[1], 2, 2).yes, true); const r = M.reached(M.COVERS.klein().D[1], 1, 2); assert.deepEqual([r.p - r.q, r.p + r.q], [1, 2]);
});
test('7.6: tables, areas of spheres and period matrices', () => {
  M.bettiTable('torus', 5).forEach((row, i) => assert.deepEqual(row, row.map((_, k) => M.binom(i + 1, k))));
  M.bettiTable('sphere', 5).forEach((row, i) => assert.deepEqual(row, row.map((_, k) => (k === 0 || k === i + 1 ? 1 : 0))));
  [6.283185, 12.566371, 19.739209, 26.318945, 31.006277].forEach((x, i) => near(M.sphereVolume(i + 1), x, 2e-6));
  for (let n = 1; n <= 5; n++) for (let k = 0; k <= n; k++) { const { S, P } = M.periodMatrix(n, k, 0.8); assert.equal(S.length, M.binom(n, k)); P.forEach((r, i) => r.forEach((x, j) => near(x, i === j ? 1 : 0, 1e-12))); }
  near(M.torusPeriod([1, 2], [1, 2], 0.9, 3), M.torusPeriod([1, 2], [1, 2], 0.9, 11), 1e-12);
  for (const [a, b, e, p, q, w] of [[1, -1, 0, 1, 1, 0.6], [2, 0.5, 1, -3, 3, 1.5], [0, 0, 1, 3, 2, 1.5]]) near(M.loopIntegral(a, b, e, p, q, w), TAU * (a * p + b * q), 1e-9);
});
test('7.7: the primitive really has the form as derivative, and closes up only for total 0', () => {
  for (const w of [0, 0.6, 1, 2]) {
    const n = 256, N = n + 1, r = M.chartPrimitive([0.3, 0.7], [0.72, 0.35], w, n), top = M.bump(0, 0, 0, 0, 0.17); near(r.total, 1 - w, 1e-5); near(r.leak, 1 - w, 1e-5);
    let worst = 0; for (let i = 1; i < n; i += 3) for (let j = 1; j < n; j += 3) worst = Math.max(worst, Math.abs(((r.B[(i + 1) * N + j] - r.B[(i - 1) * N + j] + r.A[i * N + j + 1] - r.A[i * N + j - 1]) * n) / 2 - r.f[i * N + j])); assert.ok(worst < 0.02 * top * Math.max(1, w), `residual ${worst}`);
    for (let i = 0; i < N; i += 8) near(r.A[i * N + n], 0, 1e-9); let edge = 0; for (let j = 0; j < N; j++) edge = Math.max(edge, Math.abs(r.B[n * N + j])); if (w === 1) assert.ok(edge < 1e-3); else assert.ok(edge > 0.3);
  }
  near(M.squareIntegral('klein', 1), -1, 1e-3); near(M.squareIntegral('klein', 2), 1, 1e-3); near(M.squareIntegral('torus', 0.75), 1, 1e-3); near(M.squareIntegral('open', 2), 1, 1e-3);
});
test('7.7: Moser flow', () => {
  [[-0.9, -0.690983], [-0.3, 0.096291], [0, 0.350781], [0.4, 0.637459], [0.9, 0.943741]].forEach(([z, w]) => near(M.flow(z, 0.8, 1, 1), w, 1e-6));
  for (const a of [0, 0.4, 0.9]) for (const z of [-0.8, 0, 0.6]) near(M.capMass(M.flow(z, a, 1, 1), a, 1), TAU * (z + 1), 1e-4);
  assert.equal(M.flow(0.9, 0.8, 0.7, 1), null); assert.ok(M.flow(1, 0.8, 1.3, 1) < 0.99); near(M.flow(1, 0.8, 1, 1), 1, 1e-12);
});
test('7.10: products, integrals over cycles, ranks', () => {
  assert.deepEqual(M.productBetti('s2', 's1'), [1, 1, 1, 1]); assert.deepEqual(M.productBetti('s1', 't2'), [1, 3, 3, 1]);
  for (const b of [0, 0.5, 1]) for (const e of [0, 1]) { for (const m of [0, 1, 2]) near(last(M.runningPeriod('circle', m, b, e)), TAU * m, 1e-4); near(last(M.runningPeriod('sphere', 1, b, e)), 2 * TAU, 2e-4); near(last(M.runningPeriod('small', 1, b, e)), 0, 2e-4); near(last(M.runningPeriod('whole', 1, b, e)), 2 * TAU * TAU, 4e-4); }
  for (const s of [4, 12, 20]) { assert.deepEqual(['diagonal', 'order', 'square', 'parity'].map((k) => M.rank(M.table(k, s, s))), [s, s, 3, 2]); assert.ok(M.rank(M.table('order', s, 3)) <= 3); }
  for (const k of ['diagonal', 'order', 'square', 'parity']) for (let s = 4; s <= 20; s++) for (const n of [3, s]) { const A = M.table(k, s, n), r = M.rank(A); assert.equal(M.peel(A, 99).used, r); if (r > 1) assert.ok(M.peel(A, r - 1).wrong > 0); assert.equal(M.peel(A, r).wrong, 0); }
});

/** Runs a view without a browser. Every stage call is accepted; controls can be set from the test. */
function mount(viz) {
  const ctl = {}, fns = {}, legend = []; const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
  const stage = () => new Proxy({ el: { style: {} }, width: 300, height: 300, ctx }, { get: (o, k) => (k in o ? o[k] : k === 'inv' ? (x, y) => [x, y] : k === 'handle' ? (x, y) => ({ x, y }) : k === 'clip' ? (f) => f() : k === 'X' || k === 'Y' ? (x) => x : () => {}) });
  const add = (label, value) => (ctl[label] = { value, el: {}, set(x) { this.value = x; } });
  const v = { stage, slider: (l, a, b, x) => Object.assign(add(l, x), { min: a, max: b }), select: (l, o, x) => Object.assign(add(l, x), { options: o.map((q) => q.value ?? q) }), toggle: (l, x) => Object.assign(add(l, x), { options: [false, true] }), button: (l, f) => Object.assign(add(l), { press: f }), shareState() {}, legend: (r) => { legend.push(r); }, color: () => '', render: (f) => { fns.draw = f; }, readout: (f) => { fns.read = f; }, invalidate() {}, onCleanup() {} };
  viz(v); return { ctl, read() { fns.draw(0); return fns.read(); }, legend };
}
test('readouts at the ends of all controls: finite, short, not empty', () => {
  for (const item of chapter.items) for (const mode of mount(item.viz).ctl.show.options) {
    const names = Object.keys(mount(item.viz).ctl);
    const see = (r, what) => { const s = r.read(); assert.ok(s.length > 20 && !/NaN|undefined|null|Infinity/.test(s), `${item.num} ${mode} ${what}: ${s}`); assert.ok(s.replace(/\\[a-z]+|[${}*]/g, '').length < 300, `${item.num} ${mode} ${what} long ${s.length}: ${s}`); };
    for (const l of names) for (const l2 of names) { const c0 = mount(item.viz).ctl; for (const x of c0[l].options ?? [c0[l].min, c0[l].max]) for (const y of c0[l2].options ?? [c0[l2].max]) { if (l === 'show' || l2 === 'show' || x === undefined || y === undefined) continue; const r = mount(item.viz); r.ctl.show.value = mode; r.ctl[l].value = x; r.ctl[l2].value = y; see(r, `${l}=${x} ${l2}=${y}`); } }
  }
});
test('numbers quoted in captions follow from the views', () => {
  const [mv, bt, tp, kf] = chapter.items.map((i) => i.viz); let r = mount(mv); assert.match(r.read(), /\*\*−1\.000\*\*/); r.ctl['value on the right overlap'].value = 3; r.ctl['value on the left overlap'].value = -2; assert.match(r.read(), /\*\*−5\.000\*\*/);
  r = mount(bt); r.ctl.show.value = 'loops'; r.ctl['times round in θ₁, p'].value = 1; assert.match(r.read(), /gives 0, yet the form is not exact/);
  r = mount(tp); r.ctl.show.value = 'flow'; assert.match(r.read(), /0\.351.*6\.283.*6\.283/); r = mount(tp); r.ctl.show.value = 'carry'; r.ctl.manifold.value = 'klein'; r.ctl['how far the bump is carried'].value = 24; assert.match(r.read(), /−1\.00/);
  r = mount(kf); assert.match(r.read(), /\*\*1\*\*/);
});
test('7.7 view: only drawn circles are counted, and the second lap on the Klein bottle is told as it is', () => {
  const at = (a, total, time) => { const r = mount(chapter.items[2].viz); r.ctl.show.value = 'flow'; r.ctl['a, tilt of the second density'].value = a; r.ctl['total of the second density (first = 100)'].value = total; r.ctl['time of the flow (%)'].value = time; return r.read(); };
  assert.match(at(0.8, 95, 5), /no drawn circle has reached it yet/); assert.match(at(0.8, 70, 100), /2 circles have already gone, and one more has just reached it/); assert.match(at(0.8, 90, 100), /the first circle has just reached it/); assert.match(at(0.8, 70, 0), /will run over it/); assert.match(at(0.8, 130, 100), /tears a hole/);
  for (const a of [0, 0.3, 0.8, 0.9]) for (let total = 70; total < 100; total += 5) { let gone = 0, just = 0; for (let i = 1; i <= 9; i++) { const over = 2 * TAU * (total / 100) - TAU * (i / 5); if (Math.abs(over) < 1e-9) just++; else if (over < 0) gone++; } const s = at(a, total, 100); assert.match(s, gone ? new RegExp(`${gone} circles? ha`) : just ? /first circle has just/ : /no drawn circle/, `${a} ${total}`); assert.equal(/one more has just|first circle has just/.test(s), just === 1, `${a} ${total} ${s}`); } // area to the south against the whole second mass
  const klein = (i) => { const r = mount(chapter.items[2].viz); r.ctl.show.value = 'carry'; r.ctl.manifold.value = 'klein'; r.ctl['how far the bump is carried'].value = i; return r.read(); };
  for (let i = 25; i <= 48; i++) { const s = klein(i), x = M.squareIntegral('klein', i / 24, 40); assert.match(s, i === 48 ? /After two laps it is positive/ : Math.abs(x) < 0.98 ? /second time/ : x < 0 ? /still negative|second time/ : /positive again|second time/, `${i} ${x} ${s}`); }
});
test('7.10: an exact part changes the way on every cycle, not the end', () => {
  for (const [kind, m, b] of [['circle', 0, 0], ['circle', 1, 0], ['circle', 2, 1], ['sphere', 1, 0], ['sphere', 1, 0.5], ['sphere', 1, 1], ['small', 1, 0], ['small', 1, 1], ['whole', 1, 0]]) { const p = M.runningPeriod(kind, m, b, 0), q = M.runningPeriod(kind, m, b, 1); assert.ok(Math.max(...p.map((z, i) => Math.abs(z[1] - q[i][1]))) > 0.3, `${kind} ${m} ${b}`); near(last(p), last(q), 4e-4); }
});
