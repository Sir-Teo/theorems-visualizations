import test from 'node:test'; import assert from 'node:assert/strict';
import * as H from '../content/mathbio/ch07c.model.shared.js'; import * as V from '../content/mathbio/ch07c.viz.js'; import part from '../content/mathbio/ch07-c.js'; import syllabus from '../content/mathbio/syllabus.js'; import { domEig } from '../content/mathbio/ch04.shared.js'; import * as M from '../assets/js/viz/math.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(part.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((q) => assert.ok(text[n].includes(q), `${n} says ${q}`)), mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

test('plan: numbers, kinds, names and deps are the frozen ones', () => {
  const plan = JSON.parse(JSON.stringify(syllabus)).chapters.find((c) => c.n === 7); assert.deepEqual(part.items.map((i) => i.num), ['7.9', '7.10', '7.14']); assert.equal(part.title, undefined); assert.equal(part.summary, undefined);
  for (const i of part.items) { const p = plan.items.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d))); p.refs.forEach((r) => assert.ok(i.refs.some((q) => q.startsWith(r)))); }
});
test('7.9 growth, peaks and final size against the published check values', () => {
  [[0, 0.2, 0.153, 45], [2, 0.1217, 0.109, 75.3], [5, 0.0828, 0.076, 110.9], [10, 0.0562, 0.051, 163.3]].forEach(([L, r, top, day]) => {
    near(H.growth(2, L, 5), r, 6e-5); near((1 + r * L) * (1 + r * 5), 2, 2e-3); near(H.measuredGrowth(2, L, 5), H.growth(2, L, 5), 2e-5); const z = H.seir({ R0: 2, L, D: 5, T: H.lasts(2, L, 5) }), i = H.top(z, z.I), x = H.top(z, z.X); near(i.y, top, 6e-4); near(i.t, day, 0.5); near(x.y, 0.1535, 5e-5); near(H.at(z, z.S, x.t), 0.5, 2e-4); near(1 - z.S[z.n], 0.7968, 1e-4);
    const q = (k) => z.S[k] + z.X[k] - Math.log(z.S[k]) / 2; for (const k of [100, 500, 1000, z.n]) near(q(k), q(0), 1e-8);
  });
  const y = H.seir({ R0: 2, L: 10, D: 5, T: 400, first: 'I' }); near(H.top(y, y.I).t, 155.4, 0.1); near(H.top(y, y.I).y, 0.0508, 2e-4); says('7.9', 'from day 45 to day 111', '15.3% to 7.6%');
  for (const R0 of [1.2, 2, 6]) for (const D of [1, 5, 15]) { let last = 1; for (const L of [0, 0.5, 1, 4, 15]) { const h = L || D < 3 ? 0.05 : 0.1, z = H.seir({ R0, L, D, T: H.lasts(R0, L, D), h }), c = H.seir({ R0, L, D, T: H.lasts(R0, L, D) }), i = H.top(z, z.I).y; near(H.top(z, z.X).y, H.ridge(R0), 2e-5); near(1 - z.S[z.n], H.finalSize(R0), 1.5e-3, `${R0} ${D} ${L}`); near(H.top(c, c.I).y, i, 5e-5, 'step'); near(H.measuredGrowth(R0, L, D) / H.growth(R0, L, D), 1, 1e-3); near(H.growth(R0, L, D), L ? H.growth(R0, D, L || 1) : (R0 - 1) / D, 1e-12); assert.ok(i < last); last = i; assert.ok(H.growth(R0, L, D) <= (R0 - 1) / (L + D) + 1e-12); } }
});
test('7.9 a cut on fixed dates breaks the rule', () => {
  const Ls = [0, 1, 2, 5, 15], a = H.totals({ R0: 2, D: 5, cut: 0, from: 60 }, Ls), b = H.totals({ R0: 2, D: 5, cut: 0.6, from: 60 }, Ls); a.forEach(([, z]) => near(z, 0.7968, 1e-4)); near(b[0][1], 0.76, 1e-3); near(b[1][1], 0.594, 1e-3); near(b[3][1], 0.785, 1e-3);
  for (const o of [{ R0: 2, D: 1, cut: 0.9, from: 5 }, { R0: 1.2, D: 15, cut: 0.9, from: 200 }, { R0: 6, D: 2, cut: 0.9, from: 0 }]) for (const L of [0, 1, 15]) { const z = H.seir({ L, ...o, T: H.runTime({ L, ...o }) }), long = H.seir({ L, ...o, T: 2 * H.runTime({ L, ...o }) }); near(z.S[z.n], long.S[long.n], 2e-3, JSON.stringify([o, L])); near(H.totals(o, [L])[0][1], 1 - long.S[long.n], 2e-3); }
});
test('7.10 the matrix', () => {
  const r = H.rng(4); for (let i = 0; i < 300; i++) { const A = [[r(), 3 * r()], [2 * r(), r()]].map((q) => q.map((x) => Math.round(20 * x) / 20)), R = H.radius(A), e = domEig(A); near(R, M.eig(A).values[0].abs(), 1e-9); assert.equal(H.verdict(A), Math.abs(R - 1) < 1e-9 ? 0 : Math.sign(R - 1)); if (H.kind(A) === 'mixing') { near(R, e.lam, 1e-6); near(H.mix(A)[0], e.u[0], 1e-5); } }
  near(H.radius([[0.3, 0.9], [0.9, 0.7]]), 1.42, 3e-3); near(H.radius([[0.2, 3], [0.1, 0.2]]), 0.748, 5e-4); const z = H.generations([[0.2, 3], [0.1, 0.2]], [0, 10], 10); near(z[1][0] + z[1][1], 32, 1e-9); says('7.10', '$R_0$ is 1.42', 'infect 3.2 people each', '$R_0=0.748$', 'between 0.5 and 3');
  assert.equal(H.verdict([[1, 1], [0, 1]]), 0); assert.equal(H.verdict([[0.5, 0.5], [0.5, 0.5]]), 0); assert.equal(H.mix([[0, 0], [0, 0]]), null);
  const A = [[0.6, 0.9], [0.5, 0.4]]; let s = [0, 0]; for (let k = 1; k <= 4000; k++) { const q = H.chanceRun(A, [10, 0], 3, k)[3]; s = [s[0] + q[0] / 4000, s[1] + q[1] / 4000]; } const w = H.generations(A, [10, 0], 3)[3]; near(s[0], w[0], 0.3); near(s[1], w[1], 0.3);
});
test('7.10 two ways to count', () => {
  for (const [m, q, p] of [[0.8, 0.6, 0.5], [0.3, 0.9, 0.9], [2, 0, 0.5], [1.4, 0.5, 0]]) {
    const { R, Q } = H.twoCounts(m, q * p), z = H.splits(m, q, p); near(H.radius(H.nextGeneration(z.same.F, z.same.V)), R, 1e-9); near(H.radius(H.nextGeneration(z.fresh.F, z.fresh.V)), Q, 1e-9); const f = ({ F, V }) => M.eig(F.map((r, i) => r.map((x, j) => x - V[i][j]))).values.map((e) => e.re).sort((a, b) => b - a)[0]; near(f(z.same), H.carrierGrowth(m, q, p), 1e-12); near(f(z.fresh), H.carrierGrowth(m, q, p), 1e-12); assert.equal(Math.sign(H.carrierGrowth(m, q, p)), Math.sign(R - 1)); assert.equal(Math.sign(R - 1), Math.sign(Q - 1));
    if (R > 1) near(H.carrierGrowth(m / R, q, p), 0, 1e-12); const run = H.carrierRun(m, q, p, 50), E = M.expm(z.same.F.map((r, i) => r.map((x, j) => 50 * (x - z.same.V[i][j])))); near(run.at(-1)[1] / (10 * E[0][0]), 1, 1e-6); if (q) near(run.at(-1)[2] / (10 * E[1][0]), 1, 1e-6);
  }
  const { R, Q } = H.twoCounts(0.7, 0.3); near(R, 1, 1e-12); near(Q, 1, 1e-12); assert.ok(1 - 1 / H.twoCounts(0.8, 0.3).Q < 1 - 1 / H.twoCounts(0.8, 0.3).R);
});
test('7.14 the transform', () => {
  for (const [T, c, R] of [[5, 1, 1.5], [5, 0.5, 1.602], [12, 1, 2.2], [12, 0.5, 2.856]]) near(H.reproduction(0.1, T, c), R, 6e-4); near(H.reproduction(0.1, 5, 0.01), Math.exp(0.5), 1e-4);
  const area = (f, r, top) => { let s = 0; const n = 40000; for (let j = 0; j < n; j++) { const a = ((j + 0.5) * top) / n; s += (f(a) * Math.exp(-r * a) * top) / n; } return s; };
  for (const [r, T, c] of [[0.1, 8, 0.5], [0.3, 20, 0.3], [-0.05, 8, 0.5], [0.1, 6, 1]]) { const { k, rate } = H.law(T, c); near(area((a) => H.gammaPdf(a, k, rate), r, 40 * T), 1 / H.reproduction(r, T, c), 1e-4); assert.ok(H.reproduction(r, T, c) <= Math.exp(r * T)); near(H.rateFor(H.reproduction(r, T, c), T, c), r, 1e-12); }
  for (const [L, D] of [[5, 5], [0, 8], [8, 0], [2, 6], [5, 5.0001]]) { near(area((a) => H.seirPdf(a, L, D), 0, 400), 1, 1e-3); near(area((a) => H.seirPdf(a, L, D), 0.08, 400), 1 / ((1 + 0.08 * L) * (1 + 0.08 * D)), 1e-3); near(H.seirReproduction(0.08, L, D), (1 + 0.08 * L) * (1 + 0.08 * D), 1e-12); } near(H.seirReproduction(H.growth(2, 5, 5), 5, 5), 2, 1e-12);
  assert.equal(H.reproduction(-0.06, 20, 1), null); assert.equal(H.reproduction(-0.05, 20, 1), null); assert.ok(H.reproduction(-0.05, 5, 0.5) > H.reproduction(-0.05, 12, 0.5));
});
test('7.14 the forecast follows the law, and a wrong R does not', () => {
  for (const [r, mean, c] of [[0.1, 5, 0.5], [0.1, 12, 0.5], [0.2, 20, 1], [0.02, 2, 0.1], [0.2, 2, 0.1]]) { const R = H.reproduction(r, mean, c); for (const h of [0.25, 0.125]) H.forecast({ r, R, mean, c, h, days: 60 }).forEach(([t, y]) => near(y / Math.exp(r * t), 1, 0.01, `${r} ${mean} ${c} ${t}`)); }
  const R = H.reproduction(0.1, 12, 0.5), z = H.forecast({ r: 0.1, R, mean: 12, c: 0.5, cut: 0.4, days: 200 }), late = Math.log(z.at(-1)[1] / z.at(-201)[1]) / 50; near(late, H.rateFor(0.6 * R, 12, 0.5), 2e-4); near(z[0][1], 0.6, 0.01); assert.ok(1 - 1 / H.reproduction(0.1, 5, 0.5) < 0.4 && 1 - 1 / R > 0.6);
});
test('7.14 looking back: the published example and the simulation', () => {
  const b = H.biased(1.7, 15, 1 / Math.sqrt(3)); near(b.r, 0.0387, 5e-5); near(b.mean, 12.6, 0.05); near(b.R, 1.57, 5e-3); says('7.14', '12.6 days', '$R=1.57$', '$r=0.0387$');
  for (const [R, T, c] of [[1.7, 15, 0.577], [0.7, 15, 0.5], [1, 10, 0.3], [3, 20, 1], [0.7, 20, 1], [3, 3, 0.2]]) { const t0 = performance.now(), z = H.contactWeek({ R, T, c, cases: 20000 / (R < 1 ? 8 : 1), seed: 2 }), q = H.biased(R, T, c); near(mean(z.back) / q.mean, 1, 0.03, `${R} ${T} ${c}`); near(mean(z.ahead) / T, 1, 0.03); near(z.back.length / z.weekCases, 1, 0.05, 'one infector per case'); near(z.ahead.length / z.weekCases, R, 0.05 * R); assert.ok(performance.now() - t0 < 3000); }
  for (const R of [0.7, 0.85]) for (const c of [0.2, 0.5, 1]) { const q = H.biased(R, 10, c); assert.ok(q.R < R && q.mean > 10); } assert.ok(H.reproduction(0.1, 10, 30) < 1.02);
});

/* Runs the views without a browser, to test what the readouts and legends say. */
function run(fn) {
  const controls = [], buttons = {}, stages = [], shared = {}; let draw, read, legend; const add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false, style: {} }, ...o, set: (x) => { c.value = x; } }; controls.push(c); return c; }, noop = () => {};
  const stage = (o) => { const s = { o, el: { style: {} }, xr: o.x, yr: o.y, calls: [], X: (x) => x * 40, Y: (y) => 300 - y * 100, setView(x, y) { s.xr = x; s.yr = y; }, handle: (x, y, q) => ({ x, y, set(a, b) { this.x = a; this.y = b; if (this.visible) s.calls.push(['handle', [a, b, { color: q.color }]]); } }) }; for (const k of ['setLabels', 'setTicks', 'setTitle']) s[k] = noop; for (const k of ['path', 'poly', 'line', 'rect', 'dot', 'circle', 'text', 'tex', 'hline', 'vline', 'vband', 'arrow']) s[k] = (...a) => { s.calls.push([k, a]); }; s.clip = (f) => f(); s.heat = (f, q) => { for (const x of s.xr) for (const y of s.yr) { const z = f(x, y); assert.ok(z >= q.range[0] - 1e-6 && z <= q.range[1] + 1e-6); } s.calls.push(['heat', [q]]); }; s.contour = (f, l, q) => { assert.ok(l.length > 1); s.calls.push(['contour', [q]]); }; stages.push(s); return s; };
  fn({ stage, M, invalidate: noop, shareState: (k, o) => { shared[k] = o; }, select: (l, o, d) => add(l, d, { options: o.map((q) => q.value) }), slider: (l, a, b, d, o = {}) => add(l, d, { a, b, ...o }), button: (l, f) => { buttons[l] = f; return { hidden: false }; }, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const go = (set = {}) => {
    for (const [l, x] of Object.entries(set)) { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); if (c.options) assert.ok(c.options.includes(x), l); c.value = x; } stages.forEach((s) => { s.calls = []; }); draw(0); const out = read(), at = JSON.stringify(set) + out, plain = out.replace(/\*\*|[${}\\]/g, '');
    assert.doesNotMatch(out, /NaN|undefined|Infinity|null|−0(\.0+)?(?![.\d])/, at); assert.ok(plain.length <= 265, `${plain.length} characters ${at}`); assert.ok(out.split('\n').length <= 3); assert.equal(new Set(legend.map((r) => r[1])).size, legend.length);
    const shown = stages.filter((s) => s.el.style.display !== 'none'), used = JSON.stringify(shown.flatMap((s) => s.calls)); for (const r of legend) assert.ok(used.includes(`"${r[0]}"`), `legend ${r[1]} ${at}`);
    const named = new Set([...legend.map((q) => q[0]), 'ink', 'muted']); for (const q of used.matchAll(/"(?:color|fill)":"(\w+)"/g)) assert.ok(named.has(q[1]), `${q[1]} without a legend entry ${at}`);
    for (const s of shown) for (const [k, a] of s.calls) { const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x)); assert.ok(!bad(a), `${k} ${s.o.title} ${at}`); if (k === 'dot' && s.o.axes === 'box') assert.ok(a[0] >= s.xr[0] - 1e-9 && a[0] <= s.xr[1] + 1e-9 && a[1] >= s.yr[0] - 1e-9 && a[1] <= s.yr[1] + 1e-9, `dot off the chart ${s.o.title} ${a.slice(0, 2)} ${at}`); }
    return out;
  };
  return Object.assign(go, { buttons, stages, controls, shared });
}
test('7.9 readouts', () => {
  const r = run(V.latentViz); assert.match(r(), /day \*\*111\*\* at \*\*7\.6%.*day 45 at 15\.3%.*79\.7%\*\* with the wait, 79\.7%/s);
  for (const show of ['wait', 'speed', 'orbit']) for (const R of [1.2, 2, 6]) for (const L of [0, 0.5, 1, 5, 15]) for (const D of [1, 5, 15]) r({ show, '$R_0$': R, latent: L, infectious: D });
  r({ show: 'speed', '$R_0$': 2, latent: 3, infectious: 7 }); r.buttons['swap L and D'](); assert.match(r(), /again/); assert.equal(r.controls.find((c) => c.label.startsWith('latent')).value, 7); r({ latent: 0 }); r.buttons['swap L and D'](); assert.equal(r.controls.find((c) => c.label.startsWith('latent')).value, 0);
  assert.match(r({ show: 'orbit', latent: 5, infectious: 5 }), /79\.7%\*\*, whatever/); assert.match(r({ contacts: 60 }), /78\.5%\*\* infected in the end, against 76\.0%/); const from = r.controls.find((c) => c.label.startsWith('starting')), F = r.stages.find((s) => s.o.title === 'Infected in the end'); assert.equal(from.el.hidden, false); r({ contacts: 0 }); assert.equal(from.el.hidden, true, 'no start day without a cut');
  for (const o of [{ '$R_0$': 2, starting: 60 }, { '$R_0$': 3, starting: 30 }]) for (let l = 0; l <= 15; l += 0.5) { r({ contacts: 60, latent: l, ...o }); const curve = F.calls.find((c) => c[0] === 'path')[1][0], dot = F.calls.find((c) => c[0] === 'dot')[1], p = curve.find(([x]) => Math.abs(x - l) < 1e-9); assert.ok(p, `no point of the curve at L = ${l}`); near(dot[1], p[1], 0.05, 'dot on the curve'); }
  says('7.9', 'The first and the third view start with one infected person in 10,000'); r({ '$R_0$': 2 }); for (const c of [5, 90]) for (const f of [0, 60, 200]) for (const L of [0, 15]) for (const D of [1, 15]) r({ contacts: c, starting: f, latent: L, infectious: D });
});
test('7.10 readouts', () => {
  const r = run(V.matrixViz), k = ['a case in A infects, in A', 'a case in A infects, in B', 'a case in B infects, in A', 'a case in B infects, in B'], put = (x, g = 'A') => r({ ...Object.fromEntries(k.map((l, i) => [l, x[i]])), 'ten first': g });
  assert.match(r(), /1\.422\*\*: above 1.*infect 1\.20 each; the last factor shown is 1\.42/s); r.buttons['a strong first step'](); assert.match(r(), /0\.748\*\*: below 1.*infect 3\.20 each; the last factor shown is 0\.7[45]/s); r.buttons['only across'](); assert.match(r(), /never settles: it jumps between 0\.50 and 3\.00.*1\.50/s);
  for (const x of [0, 0.5, 1, 3]) for (const y of [0, 1, 3]) for (const z of [0, 0.05, 3]) for (const w of [0, 1, 3]) for (const g of ['A', 'B']) put([x, y, z, w], g); assert.match(put([0.5, 0, 0, 2]), /if it reaches both.*never reaches.*0\.50/s); assert.match(put([0, 0, 0, 0]), /infect nobody/); assert.match(put([0.5, 0.5, 0.5, 0.5]), /exactly 1/);
  r({ show: 'legs' }); r.buttons['prevent 1 − 1/R₀'](); assert.match(r(), /42\.3% prevented on people.*still spreads/s); r.buttons['prevent 1 − 1/R₀²'](); assert.match(r(), /66\.7% prevented on people.*stay level/s); r({ bites: 'both' }); r.buttons['prevent 1 − 1/R₀'](); assert.match(r(), /42\.3% prevented on both.*stay level/s);
  for (const a of [0, 0.5, 1, 4]) for (const b of [0, 1, 2, 4]) for (const p of [0, 50, 100]) for (const w of ['one', 'both']) { r({ 'people infected': a, 'mosquitoes infected': b, bites: w, 'share prevented': p }); for (const q of ['prevent 1 − 1/R₀', 'prevent 1 − 1/R₀²']) { r.buttons[q](); r(); } }
  assert.match(r({ show: 'count' }), /1\.143\*\*.*1\.100.*more than 12\.5%.*would say 9\.1%/s); assert.match(r({ 'new people': 0.7 }), /exactly 1/); for (const m of [0.2, 1, 1.05, 3]) for (const q of [0, 5, 90]) for (const p of [0, 5, 90]) for (const c of ['same', 'fresh']) r({ 'new people': m, 'acute cases': q, 'carriers that': p, 'a relapse': c });
});
test('7.14 readouts', () => {
  const r = run(V.eulerLotkaViz); for (const x of [-0.15, -0.06, 0, 0.005, 0.3]) for (const T of [2, 8, 20]) { for (const c of [0.1, 0.5, 1]) r({ 'growth rate': x, 'mean interval': T, 'spread $c$ (': c, intervals: 'gamma' }); for (const l of [0, 50, 100]) r({ intervals: 'seir', 'latent part': l }); } assert.match(r({ intervals: 'gamma', 'mean interval': 20, 'spread $c$ (': 1, 'growth rate': -0.06 }), /not possible.*−0\.050/s);
  assert.match(r({ show: 'twins' }), /1\.60\*\* for disease 1, \*\*2\.86\*\* for disease 2\.\nPreventing 40% \*\*stops\*\* disease 1 and does \*\*not\*\* stop disease 2\.$/); for (const x of [0.02, 0.1, 0.2]) for (const t of [2, 20]) for (const u of [2, 12, 20]) for (const c of [0.1, 1]) for (const e of ['exact', 'line', 'exp']) for (const s of [0, 40, 90]) r({ observed: x, 'disease 1': t, 'disease 2': u, 'spread $c$ of': c, '$R$ from': e, infections: s });
  assert.match(r({ show: 'trace' }), /Growth: 0\.039 per day.*tend to 12\.6 days.*1\.57\*\* instead of 1\.70/s); for (const R of [0.7, 1, 1.05, 3]) for (const T of [3, 20]) for (const c of [0.2, 1]) r({ 'true $R$': R, 'true mean': T, 'true spread': c }); r.buttons['published example'](); for (let i = 0; i < 20; i++) { r.buttons['another week'](); r(); } assert.ok(r.shared.week.validate(5) && !r.shared.week.validate(0.5));
});
