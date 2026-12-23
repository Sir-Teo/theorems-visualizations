import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/ml/ch08a.model.shared.js'; import { ANIMALS, ATTR } from '../content/ml/ch08.data.shared.js'; import * as V from '../content/ml/ch08.viz.js'; import chapter from '../content/ml/ch08.js'; import syllabus from '../content/ml/syllabus.js';
import { ermRect } from '../content/ml/ch02.shared.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = (n) => { const i = chapter.items.find((x) => x.num === n); return [i.statement, i.idea, i.caption, i.scope].join(' '); };
const X = ANIMALS.map((a) => a.x), label = (t) => ANIMALS.map((a) => (a.type === t ? 1 : 0)), lit = (l) => (l & 1 ? 'not ' : '') + ATTR[l >> 1], file = M.shuffled(101, 0);
test('frozen fields agree with the syllabus', () => {
  const plan = (syllabus.default ?? syllabus).chapters.find((c) => c.n === 8); assert.equal(chapter.title, plan.title);
  for (const i of chapter.items) { const q = plan.items.find((x) => x.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], q[k]); for (const d of q.deps) assert.ok(i.deps.includes(d), d); for (const r of q.refs) assert.ok(i.refs.includes(r), r); }
});
test('8.1: a real run never beats its bound, finds a fitting rule, and matches the closed count', () => {
  for (const p of ['conj', 'box']) for (const how of ['pass', 'search']) for (const n of [1, 2, 4, 6]) for (const eps of [0.1, 0.5]) { const c = M.trainCost(p, how, n, eps); if (c > 6) continue; const r = M.countRun(p, how, n, eps, 3); assert.ok(r.ops <= 10 ** c * 1.0000001, [p, how, n]); assert.ok(r.ops > 0.2 * 10 ** c); assert.equal(r.mistakes, 0); }
  let total = 0; const n = 5; for (let c = 0; c < 3 ** n; c++) { let q = c, len = 0; while (q) { if (q % 3) len++; q = Math.floor(q / 3); } total += 1 + len; } near(M.trainCost('conj', 'search', n, 0.1), Math.log10(M.examples('conj', n, 0.1) * (total + 1)), 1e-9); // direct sum over the class
  let boxes = 0; for (let a = 0; a < 20; a++) for (let b = a; b < 20; b++) boxes++; assert.equal(boxes, (20 * 21) / 2);
  assert.equal(M.examples('conj', 10, 0.1), 140); near(10 ** M.trainCost('conj', 'pass', 10, 0.1), 1540, 1e-6); near(M.lnConj(2), Math.log(10), 1e-12);
});
test('8.1: doubling separates the two kinds; no budget holds the search', () => {
  const ratio = (h, n) => M.trainCost('conj', h, 2 * n, 0.1) - M.trainCost('conj', h, n, 0.1); for (const n of [5, 10, 20, 40]) assert.ok(ratio('pass', n) <= Math.log10(4) + 0.01); assert.ok(ratio('search', 20) > ratio('search', 10) + 3);
  for (let k = 1; k <= 12; k++) for (const p of ['conj', 'box']) for (const e of [0.5, 0.1, 0.001]) { const n = M.leaves(p, e, k); assert.ok(n >= 1 && n < 60, [p, e, k, n]); const over = (q) => M.trainCost(p, 'search', q, e) - 3 - k * Math.log10(q); for (let q = n; q < 120; q++) assert.ok(over(q) > 0); if (n > 1) assert.ok(over(n - 1) <= 0); }
  for (const n of [1, 3, 7]) near((M.trainCost('box', 'search', n, 1e-6) - M.trainCost('box', 'search', n, 1e-5)), 2 * n + 1, 0.01); // power of 1/ε
  for (const [, t, p] of M.twoPhases(1, 0.5)) assert.ok(t >= 0 && p >= 0); const T = M.twoPhases(10, 0.1); assert.equal(T[2][1], T[3][1]); assert.equal(T[2][2], T[1][1]);
  const a = M.seqCost('n', 20, 0.1), b = M.seqCost('two', 20, 0.1); assert.ok(b.m / a.m < 3 && b.cost - a.cost > 4);
});
test('8.1a: count, consistency and the proof step in every dimension; published counts of the fact file', () => {
  for (const n of [1, 2, 5, 12]) for (const m of [4, 5, 60, 200]) for (const s of [1, 4, 9]) { const w = M.boxWorld(n, m, s), P = w.pos.length; assert.equal(P, Math.ceil(m / 2)); assert.equal(w.ops, m + 2 * n * P); assert.equal(w.mistakes, 0); for (let j = 0; j < n; j++) assert.ok(w.lo[j] >= w.a[j] && w.hi[j] <= w.b[j]); assert.ok(w.neg.every((x) => x.every((t) => t >= 0 && t <= 1))); }
  assert.equal(50 + 4 * 13, 102); assert.deepEqual(ermRect({ X: [0.1, 0.5], Y: [0.1, 0.5], L: [0, 0], m: 2 }), { t: 'none' });
});
test('8.1b: Zoo results of the fact file, any order, and the converse', () => {
  assert.equal(ANIMALS.length, 101); assert.equal(new Set(X.map((x) => x.join(''))).size, 53); assert.ok(X.every((x) => x.length === 15));
  const want = { 1: [5, 333, 0], 2: [10, 236, 0], 4: [11, 179, 0], 3: [8, 76, 1], 6: [10, 111, 2] };
  for (const [t, [len, ops, bad]] of Object.entries(want)) { const y = label(Number(t)), E = M.eliminate(X, y, file); assert.deepEqual([E.h.length, E.ops, M.mistakes(E.h, X, y)], [len, ops, bad]); for (let s = 1; s < 20; s++) assert.deepEqual(M.eliminate(X, y, M.shuffled(101, s)).h, E.h); assert.ok(E.ops <= 30 + 15 * (y.reduce((a, b) => a + b, 0) - 1)); }
  assert.deepEqual(M.eliminate(X, label(1), file).h.map(lit).sort(), ['backbone', 'breathes', 'milk', 'not feathers', 'not venomous']); assert.equal(30 + 15 * 40, 630); assert.equal(M.mistakes([6], X, label(1)), 0); // milk alone
  assert.equal(M.eliminate(X, label(1), file).left[1], 15); const E = M.eliminate(X, label(3), file); assert.deepEqual(ANIMALS.filter((a, i) => M.says(E.h, X[i]) && a.type !== 3).map((a) => a.name), ['newt']); assert.equal(ANIMALS.find((a) => a.name === 'platypus').x[10], 0);
  const r = M.rand(5); for (let q = 0; q < 300; q++) { const pts = Array.from({ length: 1 + Math.floor(r() * 7) }, () => [Array.from({ length: 4 }, () => (r() < 0.5 ? 1 : 0)), r() < 0.5 ? 1 : 0]), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), h = M.eliminate(xs, ys, xs.map((_, i) => i)).h, all = M.fitting(pts, 4); assert.equal(M.mistakes(h, xs, ys) === 0, all.length > 0); for (const c of all) if (c) for (let p = 0; p < 16; p++) { const x = [8, 4, 2, 1].map((b) => (p & b ? 1 : 0)); if (M.says(h, x)) assert.ok(M.says(c, x)); } }
  assert.equal(M.fitting([], 5).length, 244);
});
test('8.1b: exact best conjunction equals one pass for reptiles and insects; one wrong label', () => {
  // exact search over all conjunctions: every one is determined by the set it accepts; branch over attributes with bitsets of animals
  const best = (y) => { const uniq = new Map(); X.forEach((x, i) => { const k = x.join(''), q = uniq.get(k) ?? [x, 0, 0]; q[1 + (y[i] ? 0 : 1)]++; uniq.set(k, q); }); const U = [...uniq.values()], P = U.reduce((a, u) => a + u[1], 0); let b = P; const go = (j, live) => { const neg = live.reduce((a, u) => a + u[2], 0), pos = live.reduce((a, u) => a + u[1], 0); if (P - pos >= b) return; if (neg + P - pos < b) b = neg + P - pos; for (let k = j; k < 15; k++) for (const v of [0, 1]) { const n = live.filter((u) => u[0][k] === v); if (n.length < live.length) go(k + 1, n); } }; go(0, U); return b; };
  assert.equal(best(label(3)), 1); assert.equal(best(label(6)), 2);
  for (const t of [1, 2, 4]) { const base = label(t), e = ANIMALS.map((_, i) => { const y = base.slice(); y[i] ^= 1; return M.mistakes(M.eliminate(X, y, file).h, X, y); }); ANIMALS.forEach((a, i) => { if (base[i]) assert.ok(e[i] <= 1, a.name); }); assert.ok(Math.max(...e) >= 39); }
});
test('8.2: exact witness counts: brute force, published values, floor 3/4', () => {
  const brute = (n, t) => { let c = 0; for (let a = 1; a < n; a++) if (M.isWitness(a, n, t)) c++; return c; };
  for (let n = 3; n < 1500; n += 2) for (const t of ['mr', 'fermat']) assert.equal(M.witnesses(n, t), brute(n, t), `${n} ${t}`); for (const n of [8911, 12403, 15841, 18721]) for (const t of ['mr', 'fermat']) assert.equal(M.witnesses(n, t), brute(n, t));
  for (const [n, w] of [[9, 6], [561, 550], [2773, 2770], [8911, 7128], [12403, 9360], [7919, 0]]) assert.equal(M.witnesses(n), w);
  let low = 0, all = 0; for (let n = 9; n <= 20001; n += 2) { const w = M.witnesses(n); if (!w) continue; all++; assert.ok(4 * w >= 3 * (n - 1)); if (4 * w === 3 * (n - 1)) assert.equal(n, 9); if (2 * M.witnesses(n, 'fermat') < n - 1) low++; } assert.deepEqual([all, low], [7739, 9]); near(M.witnesses(8911, 'fermat') / 8910, 0.2, 1e-12); near(M.witnesses(15841, 'fermat') / 15840, 0.18, 0.005);
});
test('8.2: repetition', () => {
  assert.equal(M.missed(0.5, 10), 2 ** -10); assert.equal(M.missed(0.3, 9, 'same'), 0.7); assert.equal(M.runsNeeded(0.5, 1e-6), 20); assert.equal(M.runsNeeded(2 / 3, 1e-6), 13); assert.equal(M.runsNeeded(0.5, 0.25), 2);
  for (const p of [0.02, 0.4, 0.5, 0.7]) for (const k of [1, 2, 5, 8]) { let s = 0; for (let b = 0; b < 2 ** k; b++) { let c = 0; for (let j = 0; j < k; j++) c += (b >> j) & 1; if (c <= k / 2) s += p ** c * (1 - p) ** (k - c); } near(M.missed(p, k, 'most'), s, 1e-12); }
  assert.ok(M.missed(0.4, 39, 'most') > M.missed(0.4, 5, 'most')); for (const p of [0.05, 0.5, 0.9]) assert.ok(M.runsNeeded(p, 1e-6) <= Math.ceil(Math.log(1e6) / p));
  const E = M.experiments(8911, 'fermat', 4000, 3, 1); near(E.at.filter((a) => a > 3).length / 4000, 0.512, 0.03); assert.ok(M.experiments(7919, 'mr', 50, 10, 1).at.every((a) => a === 11));
});
test('numbers quoted in the text', () => { for (const [n, ...q] of [['8.1b', '333', '630', '53 different', '101 rows'], ['8.2', '1 draw in 5', '18%']]) for (const s of q) assert.ok(text(n).includes(s), n + ' ' + s); });
/** Runs a view without a browser: controls hold values, stages accept every call. */
function fake(viz, width = 400) {
  const C = {}, share = {}, press = {}; let draw, out, key = []; const noop = () => px, fin = (...a) => a.forEach((q) => assert.ok(Number.isFinite(q), 'mark ' + a)), clean = (s) => assert.ok(!/NaN|undefined|Infinity|null/.test(s), s);
  const px = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : k === 'width' ? width : k === 'height' ? 300 : k === 'X' || k === 'Y' ? (x) => (fin(x), x) : k === 'text' || k === 'textPx' ? (s, x, y) => { clean(String(s)); fin(x, y); } : k === 'dot' ? (x, y) => fin(x, y) : k === 'rect' ? (a, b, c, d) => fin(a, b, c, d) : k === 'path' ? (a) => { for (const q of a) if (q) fin(q[0], q[1]); } : k === 'el' ? { style: {} } : k === 'ctx' ? px : k === 'handle' ? (x, y) => ({ x, y, set() {} }) : noop), set: () => true });
  const c = (l, value, o = {}) => (C[l] = { value, o, el: {}, set(x) { this.value = Math.min(this.max ?? x, Math.max(this.min ?? x, x)); } });
  viz({ color: () => '', stage: () => px, shareState: (k, o) => { share[k] = o; }, select: (l, opts, x) => Object.assign(c(l, x), { options: opts.map((q) => q.value) }), slider: (l, a, b, x, o) => Object.assign(c(l, x, o), { min: a, max: b }), button: (l, f) => { press[l] = f; return { el: {} }; }, legend: (k) => { key = k; k.forEach((q) => clean(q[1])); }, render: (f) => { draw = f; }, readout: (f) => { out = f; } });
  return { C, share, press, legend: () => key, read: () => { draw(); const t = out(); clean(t); const plain = t.replace(/\*\*/g, ''); assert.ok(plain.length <= 262, `${plain.length}: ${plain}`); assert.ok(!/\b1 (examples|literals|mistakes|operations|runs|draws|flipped labels|positive examples)\b/.test(plain), plain); return plain; } };
}
test('views: every choice at slider ends gives finite marks and a short clean text', () => {
  for (const viz of [V.costViz, V.boxViz, V.literalViz, V.rpViz]) {
    const { C, read, press } = fake(viz), all = Object.values(C), sel = all.filter((c) => c.options), sl = all.filter((c) => 'min' in c); let n = 0;
    const each = (i, f) => { if (i === sel.length) return f(); for (const o of sel[i].options) { sel[i].value = o; each(i + 1, f); } };
    const base = sl.map((s) => s.value); each(0, () => { sl.forEach((s, i) => { s.value = base[i]; }); read(); for (const [i, s] of sl.entries()) { for (const x of [s.min, s.max]) { s.value = x; read(); n++; } s.value = base[i]; } }); for (const end of ['min', 'max']) { sl.forEach((s) => { s.value = s[end]; }); each(0, read); } assert.ok(n > 10); for (const f of Object.values(press)) { f(); each(0, read); }
  }
});
test('views: verdicts', () => {
  const Z = fake(V.literalViz); Z.C['examples read'].value = 101; assert.match(Z.read(), /0 positive and 0 negative wrong.*It fits every label; literals looked at: 333/); Z.C['positive means'].value = '3'; assert.match(Z.read(), /0 positive and 1 negative.*no conjunction fits/); Z.C['examples read'].value = 0; Z.read(); assert.ok(!Z.legend().some((q) => q[0] === 'red')); Z.C['positive means'].value = '1';
  let jumps = 0; while (Z.C['examples read'].value < 101) { Z.press['to the next deletion'](); jumps++; assert.ok(jumps < 30); } assert.ok(jumps > 5); Z.C.show.value = 'own'; Z.press['one that no conjunction fits'](); assert.match(Z.read(), /No conjunction fits/); Z.press.empty(); assert.match(Z.read(), /0 examples.*244 of 244/s);
  const B = fake(V.boxViz); B.C.show.value = 'flip'; assert.match(B.read(), /1 flipped label\. The one-pass box makes 12 mistakes, the best box 1\..*no longer the best/s); assert.equal(B.C.example.value, 11); B.press['undo all flips'](); assert.match(B.read(), /makes 0 mistakes.*Some box fits every label/s); B.press['flip the farthest outside point'](); assert.equal(B.C.example.value, 11); assert.match(B.read(), /no longer the best/); B.press['no positive example'](); assert.match(B.read(), /No positive example/); assert.ok(B.share['flipped labels'].validate(B.share['flipped labels'].get())); assert.ok(!B.share['flipped labels'].validate([99]));
  const R = fake(V.rpViz); R.press['7919'](); assert.match(R.read(), /is prime/); R.press['8911'](); R.C.test.value = 'fermat'; assert.match(R.read(), /1782 of 8910/); R.C.show.value = 'repeat'; assert.match(R.read(), /you need 20 runs/);
  const L = fake(V.costViz); assert.match(L.read(), /140 examples.*1540/); L.C.show.value = 'later'; assert.match(L.read(), /2 of the four/); for (const n of [1, 2, 3, 4, 5, 6, 7]) { L.C['dimension n'].value = n; assert.match(L.read(), /all four/); } L.C['dimension n'].value = 8; assert.match(L.read(), /2 of the four/);
  L.C['dimension n'].value = 9; L.C['budget exponent k'].value = 6; L.C['accuracy 1/ε'].value = 300; assert.match(L.read(), /needs slightly more than that/); assert.ok(!/ 1 times/.test(L.read()));
  const O = fake(V.boxViz); O.C['examples read, m'].value = 1; assert.match(O.read(), /= 1 operation;/);
});
test('8.2: a share or chance below 1 never prints as 100% or 1', () => {
  const R = fake(V.rpViz); R.C.show.value = 'all';
  for (const t of ['mr', 'fermat']) { R.C.test.value = t; for (let n = 9; n <= 20001; n += 398) { const w = M.witnesses(n, t); if (!w) continue; R.C['odd number n'].value = (n - 1) / 2; assert.equal(/: 100\.0+%/.test(R.read()), w === n - 1, `${n} ${t}`); } }
  R.C.test.value = 'mr'; R.C['odd number n'].value = 10000; assert.match(R.read(), /20,001: 99\.990%/); assert.equal(M.witnesses(20001), 19998);
  let top = 0; for (let n = 9; n <= 20001; n += 2) for (const t of ['mr', 'fermat']) { const w = M.witnesses(n, t); if (w && w < n - 1) top = Math.max(top, w / (n - 1)); } assert.ok((100 * top).toFixed(3) !== '100.000');
  R.C.show.value = 'repeat'; R.C['decide by'].value = 'most'; R.C['chance p that a run says YES'].value = 0.02; for (const k of [2, 40]) { R.C['runs k'].value = k; assert.match(R.read(), /missed with chance more than 0\.999\./); }
});
test('numbers of the captions', () => {
  assert.deepEqual([1, 3, 9, 39].map((k) => M.missed(0.4, k, 'most').toFixed(2)), ['0.60', '0.65', '0.73', '0.90']); assert.ok(M.missed(0.4, 2, 'most') > M.missed(0.4, 3, 'most'));
  assert.deepEqual([M.seqCost('n', 60, 0.1).m, M.seqCost('two', 60, 0.1).m], [1557, 9056]); near(10 ** M.seqCost('n', 60, 0.1).cost, 93420, 1e-3); near(M.seqCost('two', 60, 0.1).cost, 22, 0.05);
  const E = M.experiments(12403, 'mr', 16, 40, 16); E.draws.forEach((d, i) => d.forEach((a, j) => { assert.ok(a >= 1 && a < 12403); assert.equal(M.isWitness(a, 12403), E.cells[i][j]); }));
});
