import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/mat/ch07b.model.shared.js';
import * as D from '../content/mat/ch07b.data.shared.js';
import * as V from '../content/mat/ch07b.viz.js';
import chapter from '../content/mat/ch07-b.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b}`);
const items = Object.fromEntries(chapter.items.map((i) => [i.num, i]));

test('Li: S(X), the noses printed in the fact file, inverse of S', () => {
  near(M.S(0.01), 0.1043, 2e-4); near(M.S(0.5), 1.0259, 2e-4); near(M.S(0.99), 1.9474, 2e-4);
  for (const x of [0.002, 0.01, 0.3, 0.77, 0.999]) near(M.shareAt(M.S(x)), x, 2e-4);
  const e = D.STEELS.en8; near(M.nose('P', e).t, 0.38, 0.01); near(M.nose('P', e).T, 566, 2); near(M.nose('B', e).t, 0.81, 0.01); near(M.nose('F', e).t, 2.14, 0.02);
  near(M.holdTime('P', D.STEELS.eut, 704.4, 0.01), 59, 1); near(M.holdTime('P', D.STEELS.eut, 565.6, 0.99), 9.65, 0.1);
  near(M.Ms(e), 325, 2); near(M.Ae1(e), 718, 1); near(M.Ae3(D.STEELS.ncm), 750, 1);
});

test('shares always add up to one and never go negative', () => {
  for (const k of [D.STEELS.mn, D.STEELS.ncm, D.STEELS.en8]) { for (const v of [0.05, 1, 30, 400]) { const z = M.steady(k, v); near(z.F + z.P + z.B + z.M + z.A, 1, 1e-9); for (const p of ['F', 'P', 'B', 'M', 'A']) assert.ok(z[p] >= -1e-12); } for (const T of [350, 480, 560, 690]) for (const t of [0.1, 50, 1e6]) { const z = M.held(k, T, t); near(z.F + z.P + z.B + z.M + z.A, 1, 1e-9); } }
});

/** The sum rule for one reaction alone, added up directly from the times of the formula. */
const ruled = (p, k, v0) => { const top = Math.max(M.Ae3(k), M.Ae1(k)); let sum = 0; for (let T = top; T > M.Ms(k); T -= 0.25) { sum += 0.25 / v0 / M.holdTime(p, k, T - 0.125, 0.01); if (sum >= 1) return T - 0.25; } return null; };
test('7.6 the three starts share one definition: 1% of the whole steel', () => {
  const res = {}; for (const [n, p] of [['en8', 'F'], ['ncm', 'B']]) { const k = D.STEELS[n], top = Math.max(M.Ae3(k), M.Ae1(k)), held = M.heldStarts(p, k); res[n] = D.RATES.map((v) => ({ wrong: V.naive(held, top, v), right: M.steady(k, v).start[p]?.T ?? null, all: M.steady(k, v)[p] })); for (const q of res[n]) { assert.equal(q.right === null, q.all < 0.01); if (q.right) assert.ok(q.right < q.wrong); }
    for (const [t, T] of held.filter((q) => q[0]).filter((_, i) => i % 12 === 0)) { near(M.held(k, T, t)[p], 0.01, 5e-4, `${n} ${T}`); } }
  const e = res.en8, m = D.CCT.en8.F; for (const i of [0, 1, 2, 3, 4]) assert.ok(Math.abs(e[i].right - m[i]) < 12.5); near(m[6] - e[6].right, 36, 1); near(m[7] - e[7].right, 71, 1); near(e[6].wrong - m[6], 2, 1); near(m[7] - e[7].wrong, 17, 1); near(e[8].all, 0.0089, 1e-4); assert.equal(e[8].wrong, null);
});
test('an instant quench adds no ferrite: coupons agree with the hold itself', () => { const k = D.STEELS.mn; for (const T of [700, 720, 735]) for (const t of [30, 300, 3000]) { const rows = M.follow(k, [[0, T], ...M.seq(-2, Math.log10(t), 300, (e) => [10 ** e, T])]).rows; near(M.held(k, T, t).F, rows.at(-1)[2], 0.003, `${T} ${t}`); } });
test('7.8 one second instead of one hour: both rules at their best, and how far the constant moves the answer', () => {
  const hj = (T, C) => (M.hj(T, 1, C) * 1000) / (C - M.HOURS) - 273.15, one = (T, Q) => 1 / (1 / (T + 273.15) - (M.HOURS * Math.LN10 * 8.314) / (Q * 1000)) - 273.15, C = M.seq(8, 60, 52).reduce((a, c) => (M.fitHJ(c).rms < M.fitHJ(a).rms ? c : a)), Q = M.seq(60, 800, 74).reduce((a, c) => (M.fitArr(c).rms < M.fitArr(a).rms ? c : a));
  assert.equal(C, 39); assert.equal(Q, 460); [[300, 358, 353], [330, 391, 389], [360, 424, 425], [400, 468, 474]].forEach(([T, a, b]) => { near(hj(T, C), a, 0.6); near(one(T, Q), b, 0.6); }); near(hj(330, 20), 460, 0.5); near(hj(330, 60), 368, 0.5); assert.ok(M.fitHJ(60).rms < 5.3 && M.fitHJ(20).rms < 6.3);
});
test('a hold follows the formula when one reaction runs alone; the sum rule holds for it on cooling', () => {
  const k = D.STEELS.eut; near(M.hold(k, 600).start / M.holdTime('P', k, 600, 0.01), 1, 0.02); near(M.hold(k, 600).end / M.holdTime('P', k, 600, 0.99), 1, 0.02);
  for (const v of [0.2, 5, 40]) near(M.steady(k, v).start.P.T, ruled('P', k, v) ?? NaN, 3, `v ${v}`);
});

test('a hold keeps its result however long the coupon waits', () => { for (const T of [460, 540, 640]) { const a = M.held(D.STEELS.mn, T, 3e3), b = M.held(D.STEELS.mn, T, 3e8); near(a.F, b.F, 0.01); near(a.P, b.P, 0.01); } });

test('the bar: finer grids give the same cooling; close to the checked values', () => {
  const at = (n) => { const q = M.bar(n); return [1.5, 5, 20, 50].map((x) => M.passes(M.coolingAt(x / 1000, q), 700).rate); }, a = at(110), b = at(240); a.forEach((x, i) => near(x / b[i], 1, 0.02)); [370, 80, 9.7, 2.8].forEach((x, i) => near(a[i] / x, 1, 0.04)); M.bar();
  for (const [q, x] of [[1, 353], [4, 57], [16, 7], [40, 2.1]]) near(M.passes(M.coolingAt((q * 25.4) / 16000), 704.4).rate / x, 1, 0.03);
});

test('one factor of about 3 brings the computed bar onto the measured one', () => {
  const miss = (s) => { const all = V.alongBar({ ...D.STEELS.mn, speed: s }); return Math.sqrt(D.JOMINY.plain.reduce((p, [q, h]) => p + (all[q - 1].HV - M.toHV(h)) ** 2, 0) / D.JOMINY.plain.length); };
  near(miss(1), 137, 3); near(miss(3.2), 21, 2); assert.ok(miss(3.2) < miss(2.4) && miss(3.2) < miss(4));
});

test('sum rule: exact when additive, wrong when not, and independent of the step', () => {
  for (const r of M.ramp(0, 2)) near(r[1], r[2], 1e-3); for (const r of M.ramp(100, 2, true)) near(r[1], r[2], 1e-9);
  const a = M.ramp(80, 3).at(-1), b = M.ramp(80, 3, false, 1920).at(-1); near(a[1], b[1], 2e-3); near(a[2], b[2], 2e-3); assert.ok(a[2] - a[1] > 0.4);
});

test('martensite: the published habit plane, a plane left alone, volume', () => {
  const p = M.plate(); [0.197162, 0.796841, 0.571115].forEach((x, i) => near(p.n[i], x, 5e-5)); near((p.angle * 180) / Math.PI, 9.893, 0.002); near(p.m, 0.22344, 2e-5); near(p.shear, 0.22038, 2e-5); near(p.vol, 0.036816, 2e-6); near(M.det(p.F), 1.036816, 2e-6); near(p.g, 0.265, 1e-3); near(p.g2, 0.401, 1e-3);
  const s = M.planeUnder(p.F, p.n); near(s.low, 1, 1e-9); near(s.high, 1, 1e-9); assert.ok(s.move < 1e-9);
  const c = [3, 15, 10], l = Math.hypot(...c); near((Math.acos(M.dot(p.n, c.map((x) => x / l))) * 180) / Math.PI, 2.7, 0.03);
  for (const n of [M.fromDisc(0.2, 0.3), M.fromDisc(-0.5, 0.1), [0, 0, 1]]) assert.ok(M.planeUnder(M.mapOf(0, 0), n).move > 0.13);
  near(M.axial(0.8), 1.036, 5e-4); near(1 - M.marten(100, 163), 0.5, 1e-3); near(M.marten(0, 419), 0.99, 1e-3);
});

test('tempering fits quoted in the text', () => {
  near(M.fitHJ(16).rms, 7.2, 0.05); near(M.fitHJ(20).rms, 6.2, 0.05); near(M.fitHJ(30).rms, 5.1, 0.05); near(M.fitHJ(40).rms, 4.9, 0.05); assert.ok(M.fitArr(500).rms < M.fitHJ(40).rms);
  const best = M.seq(15, 40, 50).reduce((a, c) => (M.fitJudge(c).rms < M.fitJudge(a).rms ? c : a)); near(best, 25.5, 0.6); near(M.HOURS, 3.556, 1e-3);
  M.judgeSeries('hour').forEach((r, i) => near(r[0], M.judgeSeries('second')[i][0], 0.01)); assert.ok(M.reach('Fe', 395, 1) < 2.5e-10 && M.reach('Fe', 420, 1) > 2.5e-10);
});

test('7.6 with early nuclei no slider for a second peak is shown', () => { const p = run(V.barViz), by = (l) => p.controls.find((c) => c.label.startsWith(l)); by('show').value = 'rule'; p.look(); assert.equal(by('distance between').el.hidden, false); by('nuclei').value = 'early'; assert.match(p.look(), /exact/); assert.equal(by('distance between').el.hidden, true); by('show').value = 'real'; by('cooling rate (K/s)').value = 8; assert.match(p.look(), /no start, only 0\.9% in all/); });
test('text: names, dependencies, no TeX eaten', () => { assert.deepEqual(chapter.items.map((i) => i.num), ['7.5', '7.6', '7.7', '7.8']); for (const i of chapter.items) for (const f of ['statement', 'idea', 'caption', 'scope']) assert.ok(i[f].length > 200 && !/[\f\v\b]/.test(i[f])); assert.deepEqual(items['7.7'].deps, ['mat-6.6', 'mat-7.5']); });

/* A stand-in for the page: runs the views and reads the readouts at the ends of every control. */
function run(viz) {
  const controls = [], shares = []; let draw, readout, legend;
  const handler = { get: (o, k) => (k in o ? o[k] : k === 'inv' ? () => [0, 0] : k === 'handle' ? (x, y) => { const h = { x, y, set(a, b) { h.x = a; h.y = b; } }; return h; } : () => 0) }, stage = () => new Proxy({ el: { style: {} }, width: 700, height: 300, ctx: new Proxy({}, { get: () => () => 0, set: () => true }), setView(x, y) { assert.ok([...x, ...(y ?? [])].every(Number.isFinite), 'view'); }, path(p) { p.forEach((q) => q && assert.ok(q.every(Number.isFinite), 'path')); }, dot(...a) { assert.ok(Number.isFinite(a[0]) && Number.isFinite(a[1]), 'dot'); }, raster(f) { f(0.1, 0.2); f(80, 40); } }, handler), stage3 = () => ({ el: { style: {} }, line() {}, dot() {} });
  const ctl = (o) => { const c = { el: { hidden: false }, set(x) { this.value = x; }, ...o }; controls.push(c); return c; };
  viz({ stage, stage3d: stage3, slider: (label, min, max, value, o) => { assert.ok(value >= min && value <= max); return ctl({ kind: 's', label, min, max, value, o }); }, toggle: (label, value) => ctl({ kind: 't', label, value }), select: (label, options, value) => ctl({ kind: 'o', label, options: options.map((q) => q.value), value }), button: (label, f) => { const b = { hidden: false, press: f }; controls.push({ kind: 'b', label, el: b }); return b; }, shareState: (k, o) => shares.push(o), render: (f) => { draw = f; }, readout: (f) => { readout = f; }, legend: (r) => { legend = r; }, invalidate() {}, color: () => '#000', rgb: () => [1, 2, 3], ramp: () => [1, 2, 3] });
  const look = () => { draw(0); const s = readout(); assert.ok(!/NaN|undefined|null|Infinity|\[object/.test(s + JSON.stringify(legend)), s); assert.ok(s.replace(/[*$]/g, '').length <= 330 && s.split('\n').length <= 3, `${s.length}: ${s}`); return s; };
  return { controls, look, shares };
}
test('every readout at the ends of every control', () => {
  for (const viz of [V.tttViz, V.barViz, V.martensiteViz, V.temperViz]) {
    const p = run(viz), mode = p.controls[0]; for (const m of mode.options) { mode.value = m; p.look(); const mine = p.controls.slice(1).filter((c) => !c.el.hidden); for (const c of mine) { const old = c.value; const values = c.kind === 's' ? [c.min, c.max] : c.kind === 'o' ? c.options : c.kind === 't' ? [true, false] : [null]; for (const x of values) { if (c.kind === 'b') c.el.press(); else c.value = x; p.look(); for (const d of mine.filter((e) => e.kind === 's' && e !== c && !e.el.hidden)) { const w = d.value; for (const y of [d.min, d.max]) { d.value = y; p.look(); } d.value = w; } } if (c.kind !== 'b') c.value = old; } }
  }
});
