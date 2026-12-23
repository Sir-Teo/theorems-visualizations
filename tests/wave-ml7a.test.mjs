// UML 7.1, 7.2, 7.3, 7.3a: models against brute force and printed values, and the views run without a browser at the ends of their sliders.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/ml/ch07a.model.shared.js';
import { LADDER, RISK95, RUNS, seedOf } from '../content/ml/ch07.data.shared.js';
import { finiteVC, nflMixture } from '../content/ml/ch06.shared.js';
import { combineViz, layersOf, quantifierViz, shatterViz, splitViz } from '../content/ml/ch07.viz.js';
import part from '../content/ml/ch07.js';
import syllabus from '../content/ml/syllabus.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} is not within ${tol} of ${b}`);
const bits = (h, n) => Array.from({ length: n }, (_, i) => (h >> i) & 1);

test('sign patterns: formula, enumeration, logarithm and VC dimension agree', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((n) => M.signPatterns(10, n)), [2, 20, 92, 260, 512, 764, 932]); assert.equal(M.signPatterns(16, 3), 1152);
  for (let k = 1; k <= 9; k++) for (let n = 0; n <= 6; n++) { const fam = Array.from({ length: 2 ** k }, (_, h) => h).filter((h) => M.changes(bits(h, k)) <= n); assert.equal(fam.length, M.signPatterns(k, n)); near(M.lnSignPatterns(k, n), Math.log(fam.length), 1e-9); if (k <= 7) assert.equal(finiteVC(fam, k).dimension, Math.min(k, n + 1)); const runs = Array.from({ length: 2 ** k }, (_, h) => h).filter((h) => M.runsOfOnes(bits(h, k)) <= n); if (k <= 7) assert.equal(finiteVC(runs, k).dimension, Math.min(k, 2 * n)); assert.ok(M.lnSauer(k, n + 1) >= M.lnSignPatterns(k, n) - 1e-12); }
});

test('polynomials: the drawn one has the promised degree and signs, on uneven points too', () => {
  for (let h = 0; h < 256; h++) { const L = bits(h, 8), xs = [-3, -1, 0, 0.5, 2, 5, 6, 11], p = M.polynomialThrough(xs, L); assert.equal(p.roots.length, M.changes(L)); xs.forEach((x, i) => assert.equal(+(p.at(x) > 0), L[i])); }
});

test('best rules per layer match a search over all labelings', () => {
  const r = M.stream(5); for (let t = 0; t < 60; t++) for (const runs of [false, true]) { const k = 1 + Math.floor(r() * 8), z = Array.from({ length: k }, () => Math.floor(r() * 5)), o = z.map(() => Math.floor(r() * 5)), fit = M.layerFits(z, o, 7, runs), size = runs ? M.runsOfOnes : M.changes, cost = (L) => L.reduce((s, b, i) => s + (b ? z[i] : o[i]), 0);
    for (let n = 0; n <= 7; n++) { let low = Infinity; for (let h = 0; h < 2 ** k; h++) { const L = bits(h, k); if (size(L) <= n) low = Math.min(low, cost(L)); } assert.equal(fit.best[n], low); const L = [...fit.trace(n)]; assert.equal(cost(L), low); assert.ok(size(L) <= n); } }
});

test('certified sizes: definition, monotone gaps, printed values', () => {
  let s = 0; for (let i = 1; i < 1e5; i++) s += M.weight(i); near(s, 1, 1e-4); assert.ok(s < 1);
  for (const e of [0.02, 0.1, 0.12]) for (const n of [0, 3, 7, 40]) { const m = M.certified(e, 0.05, n), d = M.weight(n + 1) * 0.05; assert.ok(M.gapReal(m, n, d) <= e / 2 && M.gapReal(m - 1, n, d) > e / 2); assert.ok(m > M.certifiedKnown(e, 0.05, n)); assert.ok(M.certifiedKnown(e, 0.05, n) > M.floorFor(n)); }
  for (const n of [0, 7, 40]) { let last = Infinity; for (let m = 1; m < 1e7; m = Math.ceil(m * 1.3)) { const g = M.gapReal(m, n, 0.05); assert.ok(g <= last + 1e-12); last = g; assert.ok(m * g * g >= 2, 'the two-sample step needs m·gap² ≥ 2'); } }
  assert.equal(M.gridCertified(0.1, 3, true), 2148); assert.equal(M.gridCertified(0.1, 3, false), 2802); assert.equal(M.certified(0.1, 0.05, 3), 141482);
  assert.deepEqual([1, 2, 5, 10, 100].map((i) => Math.ceil(10 * Math.log((2 * i * i) / 0.05))), [37, 51, 70, 83, 129]);
  for (let n = 0; n <= 60; n++) { const m = M.floorFor(n) - 1; assert.ok(n + 1 >= 2 * m && n + 1 < 2 * (m + 1)); }
});

test('7.1 data: shape, a rerun with other seeds, and the text about the default table', () => {
  assert.equal(RUNS, 400); assert.equal(LADDER.length, 49); assert.equal(LADDER[0], 1); assert.equal(LADDER.at(-1), 94000); assert.ok(LADDER.at(-1) <= 100000 && LADDER.at(-1) > 90000);
  for (const f of ['even', 'noisy', 'heaped']) { assert.equal(RISK95[f].length, 8); RISK95[f].forEach((q, j) => { assert.equal(q.length, 49); near(q.at(-1), M.riskOf(M.opponent(f, j), M.evenRule(24, j)), 1e-3, 'at the largest size the learner has reached the target'); }); }
  for (const [f, j, k] of [['even', 3, 27], ['noisy', 2, 35], ['heaped', 5, 31]]) { const r = M.runsAt(M.opponent(f, j), LADDER[k], 200, 77).map((x) => x.risk).sort((a, b) => b - a); assert.ok(RISK95[f][j][k] <= r[2] + 1e-3 && RISK95[f][j][k] >= r[25] - 1e-3, `${f} ${j}`); }
  const ratio = Array.from({ length: 8 }, (_, i) => M.certified(0.1, 0.05, i) / Math.max(...RISK95.even.map((q, j) => M.neededFrom(LADDER, q, M.riskOf(M.opponent('even', j), M.evenRule(24, i)), 0.1)))); assert.ok(Math.min(...ratio) > 50 && Math.max(...ratio) < 210, ratio.join(' '));
  for (const f in RISK95) for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) for (let e = 0.02; e < 0.121; e += 0.01) { const m = M.neededFrom(LADDER, RISK95[f][j], M.riskOf(M.opponent(f, j), M.evenRule(24, i)), e); assert.ok(m !== null && m <= M.certified(e, 0.05, i)); }
  const D = M.opponent('heaped', 4); near(D.mass.reduce((a, b) => a + b), 1, 1e-12); assert.ok(D.mass.slice(0, 4).reduce((a, b) => a + b) > 0.5);
});

test('7.1 data: the shipped rows come out of risk95 again, and rounding changes no square of the table', () => {
  const F = ['even', 'noisy', 'heaped'], short = LADDER.slice(0, 24); for (const [a, j] of [[0, 3], [1, 1], [2, 6]]) M.risk95(M.opponent(F[a], j), short, RUNS, seedOf(a, j)).forEach((q, k) => near(RISK95[F[a]][j][k], q, 1e-6, `${F[a]} ${j} at ${short[k]}`));
  const step = { even: 0.8 / 24, noisy: 0.4 / 24, heaped: 0.8 / 44 }; // whole numbers of places: exact comparison in integers
  for (const f of F) for (let j = 0; j < 8; j++) { const D = M.opponent(f, j), places = RISK95[f][j].map((q) => { const w = (q - D.flip) / step[f]; near(w, Math.round(w), 1e-3); return Math.round(w); }); for (let i = 0; i < 8; i++) { const h = M.evenRule(24, i), base = M.riskOf(D, h), own = Math.round((base - D.flip) / step[f]); for (let c = 2; c <= 12; c++) { const room = Math.floor((c * (f === 'heaped' ? 440 : 240)) / (f === 'noisy' ? 400 : 800) + 1e-9); let k = LADDER.length; while (k > 0 && places[k - 1] - own <= room) k--; assert.equal(M.neededFrom(LADDER, RISK95[f][j], base, c / 100), LADDER[k], `${f} D${j} h${i} ${c}%`); } } }
  assert.equal(M.neededFrom([10, 20], [0.566667, 0.3], 0.3 + 0.4 * (10 / 24), 0.1), 10, 'an excess of exactly 0.1 is allowed');
});

test('the learner of 7.1 does not use the 24 places: unseen places copy the seen one to the left', () => {
  const zero = new Uint32Array(24), one = new Uint32Array(24); one[3] = 9000; zero[10] = 9000; const a = M.learn(zero, one, 18000, M.penalties(18000)); assert.equal(a.degree, 1); assert.deepEqual([...a.labels], Array.from({ length: 24 }, (_, i) => +(i < 10)));
});

test('7.2: promises, tables and Corollary 6.4', () => {
  for (const [a, b, p] of [[5, 0.25, 1], [1, 0.5, 1], [20, 0.45, 1], [20, 3, 0.5], [3, 1.3, 1], [4, 0.5, 0.5]]) for (let n = 1; n <= 40; n++) { let d = -1; while (d < 20000 && M.promised(a, b, p, d + 1) <= n) d++; assert.equal(M.degreeIn(a, b, p, n), d); }
  assert.equal(M.firstBroken(5, 0.25, 1, 5000), 10); assert.equal(M.firstBroken(7, 0, 1, 5000), 7);
  for (let a = 1; a <= 20; a++) for (let i = 0; i <= 60; i++) { const b = i * 0.05; assert.equal(M.firstBroken(a, b, 1, 5000) !== null, b < 0.5 - 1e-9, `${a} ${b}`); assert.ok(M.firstBroken(a, b, 0.5, 5000) !== null); }
  for (const n of [1, 2, 3]) for (const name of Object.keys(M.LEARNERS)) { const T = M.fullTable(name, n); near(T.average, nflMixture(n).mean, 1e-12); assert.ok(T.average >= 0.25 - 1e-12); assert.ok(T.share(T.worst) >= 1 / 7); for (let h = 0; h < T.rows; h++) assert.ok(T.share(h) <= T.share(T.worst) + 1e-12); }
  for (const c of ['poly', 'finite', 'all', 'point']) assert.equal(['one', 'size', 'single'].some((s) => { const q = layersOf(c, s); return q.countable && q.layers.every((l) => l.vc < Infinity); }), c === 'poly' || c === 'finite');
  const ys = [0.1, 1.7, 2.2, 3.9, 4, 5.5, 6.1, 7.3], sets = [0, 1, 2].map((j) => ys.filter((_, i) => (i >> j) & 1)); assert.equal(new Set(ys.map((y) => sets.map((S) => +S.includes(y)).join(''))).size, 8, '2^N real y shatter N finite sets');
});

test('7.3: losses, fits, the chain of the proof', () => {
  for (const g of [0, 0.03, 0.1, 0.4, -0.05]) { let s = 0; for (let i = 0; i < 20000; i++) s += Math.abs(g - M.NOISE * ((2 * (i + 0.5)) / 20000 - 1)); near(M.meanGap(g), s / 20000, 1e-6); }
  const big = M.stairSample(200000, 3); for (const n of [1, 5, 12]) { const h = M.bestStair(n); near(M.stairLoss(h.steps, big.xs, big.ys), h.risk, 0.001); } near(M.MEMO_RISK, 0.43, 1e-6);
  const D = M.stairSample(60, 2), f = M.fitStair(2, D.xs, D.ys); let low = Infinity; for (let a = 0; a < 11; a++) for (let b = 0; b < 11; b++) low = Math.min(low, M.stairLoss([a, b], D.xs, D.ys)); near(f.train, low, 1e-12);
  let broke = 0; for (let s = 1; s <= 150; s++) for (const m of [30, 300]) { const S = M.stairSample(m, s), F = M.combine(S, false), p = F.pick; for (const t of [1, 5]) { const h = M.bestStair(t), g = F.rows[t - 1].gap, c = [p.risk, p.bound, M.stairLoss(h.steps, S.xs, S.ys) + g, h.risk + 2 * g]; assert.ok(c[1] <= c[2] + 1e-9, 'choice of A, always'); if (c[0] > c[1] || c[2] > c[3]) broke++; } } assert.ok(broke <= 30);
  assert.ok(M.combine(M.stairSample(1000, 1), true).pick.n === 13); assert.equal(M.finiteNeed(0.2, 0, 0.05 * 0.25) - M.finiteNeed(0.2, 0, 0.05) > 0, true); near(M.finiteNeed(0.2, 7, 0.01) - M.finiteNeed(0.2, 7, 0.05), 50 * Math.log(5), 1e-9);
});

test('7.3a runs: target reached, small samples favour the plain learner, large ones do not', () => {
  const R = M.gridRuns(3, 200, 1), avg = (r, k) => r[k].reduce((s, x) => s + x.excess, 0) / 200; assert.ok(avg(R[0], 'weighted') > avg(R[0], 'plain')); assert.ok(avg(R[3], 'weighted') < 0.05); assert.ok(R.slice(8).every((r) => avg(r, 'weighted') < 1e-9)); assert.ok(R[0].weighted.reduce((s, x) => s + x.degree, 0) / 200 < 2);
  for (let d = 0; d <= 6; d++) assert.equal(M.changes(M.gridRule(d)), d); for (let j = 0; j < 8; j++) assert.equal(M.changes(M.evenRule(24, j)), j);
});

/** A stand-in for the runtime: controls hold values, stages swallow drawing and record points that leave the panel. */
function run(viz) {
  const ctl = {}, off = [], state = {}, marks = []; let draw, say, legend = [];
  const stage = (o) => { let [x, y] = [o.x, o.y]; const s = { el: { style: {} }, setView: (a, b) => { x = a; y = b; assert.ok([...a, ...b].every(Number.isFinite) && a[1] > a[0] && b[1] > b[0], o.title); }, dot: (a, b, q) => { marks.push([o.title, 'dot', [a, b, q], y]); const e = 1e-6; assert.ok(Number.isFinite(a) && Number.isFinite(b)); if (a < x[0] - e || a > x[1] + e || b < y[0] - e || b > y[1] + e) off.push([o.title, a, b, x, y]); }, path: (p) => p.forEach((q) => assert.ok(q === null || q.every(Number.isFinite))), clip: (f) => f(), onClick: () => {} }; return new Proxy(s, { get: (t, k) => t[k] ?? ((...a) => { marks.push([o.title, k, a, y]); a.forEach((z) => { if (typeof z === 'number') assert.ok(!Number.isNaN(z), `${o.title} ${String(k)}`); if (typeof z === 'string') assert.ok(!/NaN|undefined|Infinity/.test(z), z); }); }) }); };
  const make = (n, c) => { assert.ok(!ctl[n], `control named twice: ${n}`); c.el = {}; ctl[n] = c; return c; };
  const v = { stage, slider: (n, lo, hi, x, o = {}) => make(n, { lo, hi, int: o.int, value: x, set(q) { this.value = q; } }), toggle: (n, x) => make(n, { value: x, options: [false, true] }), select: (n, o, x) => make(n, { value: x, options: o.map((q) => q.value ?? q) }), button: (n, f) => make(n, { click: f }), invalidate() {}, shareState(k, a) { state[k] = a; assert.ok(a.validate(a.get())); }, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { say = f; } };
  viz(v); const go = () => { off.length = 0; marks.length = 0; draw(); const t = say(), plain = t.replace(/\\[a-z]+|[$*{}\\]/g, ''); assert.ok(t.length > 40 && !/NaN|undefined|Infinity|−0\b(?!\.)|\b1 (examples|points|steps|intervals|runs|layers)\b|[Tt]hese 1 |any 1 |sign never|no interval must/.test(t), t); assert.ok(plain.length <= 290 && t.split('\n').length <= 3, `${plain.length}: ${plain}`); assert.deepEqual(off, [], t); for (const r of legend) assert.ok(r[0] && r[1]); return t; };
  return { ctl, go, legend: () => legend, state, marks };
}
for (const [name, viz] of [['7.1', quantifierViz], ['7.2', splitViz], ['7.3', combineViz], ['7.3a', shatterViz]]) test(`${name}: every mode and pair of slider ends draws and speaks`, () => {
  const { ctl, go } = run(viz), all = Object.entries(ctl).filter(([n, c]) => n !== 'show' && !c.click), vals = (z) => z.options ?? [z.lo, z.int ? Math.round((z.lo + z.hi) / 2) : (z.lo + z.hi) / 2, z.hi];
  for (const m of ctl.show.options) { ctl.show.value = m; go(); const live = all.filter(([, c]) => !c.el.hidden && !/^label of point/.test(c.name ?? '')), keep = all.map(([, c]) => c.value); live.forEach(([, c], a) => live.slice(a + 1).forEach(([, d]) => { for (const p of vals(c)) for (const q of vals(d)) { c.value = p; d.value = q; go(); } all.forEach(([, z], i) => { z.value = keep[i]; }); })); }
});

test('readouts say what the text says', () => {
  const A = run(quantifierViz); assert.match(A.go(), /141\u00a0482 examples.*about 870/); A.ctl['$m$ may depend on'].value = 'pac'; assert.match(A.go(), /at least 5 .*not PAC learnable/s);
  const B = run(splitViz); assert.match(B.go(), /This split works/); B.ctl['split it'].value = 'one'; assert.match(B.go(), /This split fails/); for (const c of ['all', 'point']) for (const s of ['one', 'size', 'single']) { B.ctl['class of rules'].value = c; B.ctl['split it'].value = s; assert.match(B.go(), /\*\*no\*\* countable split/); }
  B.ctl.show.value = 'promise'; assert.match(B.go(), /Impossible/); B.ctl['extra examples per step'].value = 0.5; assert.match(B.go(), /breaks at no level/); B.ctl.show.value = 'trap'; B.ctl['Opponent takes the worst row'].click(); assert.match(B.go(), /broken.*every\*\* learner/s); B.ctl['promised $\\varepsilon$'].value = 0.125; assert.match(B.go(), /not inside the box/);
  const C = run(combineViz); assert.match(C.go(), /784 .*\*\*970\*\*/); C.ctl.show.value = 'work'; assert.match(C.go(), /chain holds/); C.ctl['add a lookup table and give it a curve it has not earned'].value = true; assert.match(C.go(), /\*\*false\*\*/); C.ctl['examples $m$'].value = 20; assert.match(C.go(), /too loose/);
  const D = run(shatterViz); assert.match(D.go(), /16 of 16.*shattered/s); D.ctl['points on the line'].value = 5; D.ctl['Alternate the labels'].click(); assert.match(D.go(), /must miss at least 1 point\..*30 of 32/s); D.ctl.rules.value = 'runs'; D.ctl['points on the line'].value = 6; assert.match(D.go(), /64 of 64/); D.ctl['points on the line'].value = 7; D.ctl['Alternate the labels'].click(); assert.match(D.go(), /127 of 128/);
});

test('7.1 views: single runs in words, the frame follows the class, the default runs really vary', () => {
  const { ctl, go, marks, legend } = run(quantifierViz); ctl['$m$ may depend on'].value = 'pac';
  for (const top of [0, 2, 7, 8, 40]) { ctl['class: all degrees up to'].value = top; go(); const frame = marks.find((q) => q[1] === 'rect' && q[2][4]?.color === 'ink')[2]; assert.deepEqual(frame.slice(0, 4), [0, 7 - Math.min(top, 7), 8, 8]); assert.equal(/not shown/.test(legend().map((q) => q[1]).join()), top > 7); }
  ctl.show.value = 'runs'; const m = ctl['examples $m$']; assert.equal(+go().match(/(\d+) of 100 runs/)[1], 20); m.value = 700; assert.ok(+go().match(/(\d+) of 100 runs/)[1] <= 5); m.value = 600; for (const j of [0, 1, 2, 4, 5, 6, 7]) { ctl['opponent $\\mathcal D$: number of sign changes'].value = j; assert.match(go(), /\*\*0 of 100/); }
  let single = 0; for (const q of [1, 2, 10, 100, 300, 600]) for (let i = 0; i < 8; i += 1) for (let j = 0; j < 8; j++) { m.value = q; ctl['compete with $h$ of degree'].value = i; ctl['opponent $\\mathcal D$: number of sign changes'].value = j; if (/one run ends below/.test(go())) single++; } assert.ok(single > 0);
});

test('7.2 promise: the grey legend entry appears exactly when a grey dot does', () => {
  const { ctl, go, marks, legend } = run(splitViz); ctl.show.value = 'promise'; let without = 0;
  for (const a of [1, 5, 20]) for (let b = 0; b <= 60; b += 4) for (const p of [1, 0.5]) for (const n of [1, 10, 39, 40]) { ctl['promise for degree 0'].value = a; ctl['extra examples per step'].value = b * 0.05; ctl['steps are counted in'].value = p; ctl['level $n$'].value = n; go(); const dot = marks.some((q) => q[1] === 'dot' && q[2][2]?.color === 'muted'), named = legend().some((q) => q[0] === 'muted'); assert.equal(named, dot, [a, b, p, n].join()); if (!named) without++; } assert.ok(without > 0);
});

test('7.3: single-function layers as the caption says, and no bar of the chain is cut', () => {
  const part2 = (n) => { const b = Math.ceil(M.finiteNeed(0.2, 0, 0.05)), all = Math.ceil(M.finiteNeed(0.2, 0, M.weight(n) * 0.05)); return (all - b) / all; }; near(part2(5), 0.5, 0.005); assert.ok(part2(4) < 0.5 && part2(6) > 0.5 && part2(12) < 0.65);
  const { ctl, go, marks } = run(combineViz); ctl['layers in the union'].value = 1; ctl['compete with $h$ in layer'].value = 1; assert.match(go(), /This one layer uses 61%/); ctl['weights fixed beforehand'].value = 'equal'; assert.match(go(), /Nothing extra/);
  ctl.show.value = 'work'; for (const m of [20, 25, 31, 60, 20000]) for (let t = 1; t <= 12; t++) for (const b of [false, true]) { ctl['examples $m$'].value = m; ctl['compete with $h$ in layer'].value = t; ctl['add a lookup table and give it a curve it has not earned'].value = b; go(); const bars = marks.filter((q) => q[0] === 'The chain of the proof' && q[1] === 'rect'); assert.equal(bars.length, 4); for (const q of bars) assert.ok(q[2][3] <= 0.93 * q[3][1], 'room for the number above the bar'); }
});

test('7.3a: alternating labels with a double root, readouts at the ends, certified size of the learner shown', () => {
  assert.deepEqual([-1, 0, 1].map((x) => +(x * x > 0)), [1, 0, 1]); assert.equal(M.gridCertifiedPlain(0.1), 2956); assert.equal(M.gridCertifiedPlain(0.1), Math.ceil(200 * (16 * Math.log(2) + Math.log(40))));
  const { ctl, go, marks } = run(shatterViz), n = ctl['at most $n$ (degree, or intervals)'], k = ctl['points on the line']; k.value = 1; n.value = 0; ctl['label of point 1'].value = false; assert.match(go(), /never change sign.*this point is \*\*shattered.*any single point/s);
  ctl.rules.value = 'runs'; assert.match(go(), /need no interval; the empty rule is enough.*every single point/s); k.value = 3; ctl['Alternate the labels'].click(); assert.match(go(), /the empty rule must miss at least 2 points/);
  ctl.show.value = 'learn'; ctl['the learner'].value = 'plain'; for (let d = 0; d <= 6; d++) { ctl['degree of the target'].value = d; ctl['the learner'].value = 'plain'; assert.match(go(), /2\u00a0956 examples \(the same for every degree/); assert.ok(marks.some((q) => q[1] === 'vline' && q[2][0] === 2956)); ctl['the learner'].value = 'weighted'; go(); assert.ok(marks.some((q) => q[1] === 'vline' && q[2][0] === M.gridCertified(0.1, d, false) && q[2][0] < 4000)); }
});

test('frozen fields agree with the plan', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7); assert.equal(part.title, plan.title); assert.equal(part.summary, plan.summary);
  assert.deepEqual(part.items.map((i) => i.num), ['7.1', '7.2', '7.3', '7.3a']); for (const it of part.items) { const p = plan.items.find((q) => q.num === it.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); for (const d of p.deps) assert.ok(it.deps.includes(d)); assert.equal(!!it.verify, !!p.verify); }
});
