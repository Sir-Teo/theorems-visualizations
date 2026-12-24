import test from 'node:test'; import assert from 'node:assert/strict';
import * as H from '../content/info/ch07a.model.shared.js'; import * as V from '../content/info/ch07.viz.js'; import chapter from '../content/info/ch07.js'; import syllabus from '../content/info/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`);
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...q) => { for (const x of q) assert.ok(text[n].includes(x), `${n}: ${x}`); };
/** Independent check: alternating minimisation for a given slope; returns the point reached and a certified lower bound for R at that D. */
function alternate(P, d, s, rounds = 4000) {
  const m = d[0].length; let r = Array(m).fill(1 / m), Q; for (let k = 0; k < rounds; k++) { Q = d.map((row) => { const w = row.map((x, j) => r[j] * Math.exp(-s * x)), z = H.sum(w); return w.map((x) => x / z); }); r = r.map((_, j) => H.sum(P.map((p, i) => p * Q[i][j]))); }
  const Z = d.map((row) => H.sum(row.map((x, j) => r[j] * Math.exp(-s * x)))), c = Math.max(...r.map((_, j) => H.sum(P.map((p, i) => (p * Math.exp(-s * d[i][j])) / Z[i])))), z = H.channel(P, Q, d);
  return { ...z, bound: (D) => (-s * D - H.sum(P.map((p, i) => p * Math.log(Z[i]))) - Math.log(c)) / Math.LN2 };
}

test('plan is kept', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7); assert.equal(chapter.title, plan.title); assert.deepEqual(chapter.items.map((i) => i.num), ['7.1', '7.2', '7.3']);
  for (const i of chapter.items) { const p = plan.items.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); const words = i.statement.replace(/\$\$[^]*?\$\$/g, '').split(/\s+/).length; assert.ok(words >= 60 && words <= 150, `${i.num} statement ${words} words`); }
});
test('7.1: codes for fair bits, by the table and by coding every block', () => {
  for (const [k, R, D] of [['m2', 0.5, 0.25], ['m3', 1 / 3, 0.25], ['m4', 0.25, 0.3125], ['m5', 0.2, 0.3125], ['m7', 1 / 7, 0.34375], ['h7', 0.571429, 0.125], ['h15', 0.733333, 0.0625], ['h31', 0.83871, 0.03125], ['g23', 0.521739, 0.124023]]) {
    const c = H.CODES[k]; near(c.R, R, 1e-6); near(c.D, D, 1e-6); assert.ok(c.R > H.binaryRate(0.5, c.D) && c.R <= 1 - 2 * c.D + 1e-12);
    const r = H.rng(5), all = c.n <= 15, N = all ? 2 ** c.n : 4000, books = new Set(); let bad = 0, most = 0; for (let i = 0; i < N; i++) { const x = Array.from({ length: c.n }, (_, j) => (all ? (i >> j) & 1 : Number(r() < 0.5))), z = H.encodeBlock(k, x), e = x.filter((b, j) => b !== z.y[j]).length; assert.equal(z.sent.length, c.k); assert.ok(H.inCode(k, z.y)); books.add(z.y.join('')); bad += e; most = Math.max(most, e); }
    if (all) { near(bad / N / c.n, D, 1e-12); assert.equal(books.size, 2 ** c.k); } else { near(bad / N / c.n, D, 0.003); assert.equal(most, k === 'g23' ? 3 : 1); }
  }
});
test('7.1: four-bit codes', () => {
  for (const [p, l] of [[0.5, 1], [0.5, 10], [0.2, 1], [0.1, 10]]) { const best = H.bestFour(p, l), curve = (D) => H.pairBest(p, l, D).R; best.forEach((o, i) => { const z = H.fourCode(o.mask, p, l); assert.equal(z.M, i + 1); near(z.D, o.D, 1e-12); assert.ok(z.R >= curve(z.D) - 1e-9, `${p} ${l} ${i}`); if (i) assert.ok(o.D < best[i - 1].D); }); near(best[0].D, H.pairMax(p, l), 1e-12); near(best[15].D, 0, 1e-12); }
  near(H.bestFour(0.5, 1)[3].D, 0.1875, 1e-12); assert.deepEqual(H.wordsOf(H.bestFour(0.5, 10)[0].mask), [15]); near(H.fourCode(1 | (1 << 15), 0.5, 1).D, 0.3125, 1e-12); assert.equal(new Set(H.seq(0, 15, 15, (x) => H.fourCode(1 << x, 0.5, 1).D)).size, 1); H.bestFour(0.5, 1).forEach((o) => assert.equal(o.M > 8 && o.M < 16, o.R > 1 - 2 * o.D + 1e-9)); says('7.1', '0.1875', '0.25', '1111', '9 to 15');
});
test('7.1: mean, median and window; the averages by summation', () => {
  const S = H.MEASURES; near(S.square.mean(S.square.best), 0.36338, 1e-6); near(S.abs.mean(S.square.best), 0.482624, 1e-6); near(S.square.mean(S.abs.best), 0.378607, 1e-6); near(S.abs.mean(S.abs.best), 0.473222, 1e-6);
  for (const k of Object.keys(S)) for (const a of [0, 0.3, 0.5, 1.1, 2]) { let s = 0; const h = 1e-4; for (let x = h / 2; x < 9; x += h) s += 2 * H.phi(x) * S[k].of(x - a) * h; near(S[k].mean(a), s, 2e-4, k + a); assert.ok(S[k].mean(a) >= S[k].mean(S[k].best) - 1e-12); }
  assert.ok(H.normals(60, 4).every((x) => Math.abs(x) < 3.2)); says('7.1', '0.798 to 0.674');
});
test('7.2: two letters, against the alternating algorithm and a certified bound', () => {
  for (const [p, l] of [[0.5, 1], [0.2, 1], [0.1, 10], [0.3, 4], [0.7, 3], [0.95, 10]]) for (const s of [0.6, 1.5, 3]) { const z = alternate([1 - p, p], H.pairCost(l), s); if (z.I < 1e-6) continue; const b = H.pairBest(p, l, z.D); near(b.R, z.I, 1e-4, `${p} ${l} ${s}`); assert.ok(b.R >= z.bound(z.D) - 1e-9); const q = H.pairAt(p, l, b.a, b.b); near(q.D, z.D, 1e-6); near(H.channel([1 - p, p], [[1 - b.a, b.a], [b.b, 1 - b.b]], H.pairCost(l)).I, q.I, 1e-12); }
  for (const p of [0.05, 0.2, 0.5, 0.8]) for (const D of [0, 0.01, 0.04, 0.1, 0.3, 0.5]) near(H.pairBest(p, 1, D).R, H.binaryRate(p, D), 1e-9, `${p} ${D}`);
  near(H.pairMax(0.1, 10), 0.9, 1e-12); assert.deepEqual([H.pairBest(0.1, 10, 0.9).a, H.pairBest(0.1, 10, 0.9).b], [1, 0]);
  const r = H.rng(3); for (let i = 0; i < 4000; i++) { const p = 0.05 + 0.9 * r(), l = 1 + Math.floor(10 * r()), z = H.pairAt(p, l, r(), r()); assert.ok(z.I >= H.pairBest(p, l, z.D).R - 1e-9); }
});
test('7.2: the other costs', () => {
  for (const [k, o, ss] of [['letters', { b: 3 }, [1, 3]], ['letters', { b: 10 }, [2, 4]], ['wheel', {}, [0.5, 2, 6]], ['half', {}, [0.4, 1.5, 4]], ['ask', { e: 0.25 }, [3, 4]], ['ask', { e: 0.6 }, [1, 3]]]) { const c = H.costCase(k, o); for (const s of ss) { const z = alternate(c.P, c.d, s, 6000); near(c.rate(z.D), z.I, 2e-3, `${k} ${s}`); assert.ok(c.rate(z.D) >= z.bound(z.D) - 1e-9); } }
  for (const [k, o] of [['letters', { b: 2 }], ['letters', { b: 12 }], ['wheel', {}], ['half', {}], ['ask', { e: 0.1 }], ['ask', { e: 0.25 }], ['ask', { e: 0.5 }], ['ask', { e: 0.6 }]]) { const c = H.costCase(k, o), lo = H.sum(c.P.map((p, i) => p * Math.min(...c.d[i]))), hi = Math.min(...c.d[0].map((_, j) => H.sum(c.P.map((p, i) => p * c.d[i][j])))); near(c.lo, lo, 1e-12); near(c.hi, hi, 1e-12); let last = Infinity, slope = -Infinity; H.seq(0, 1, 40, (t) => { const D = lo + t * (hi - lo), z = H.channel(c.P, c.best(D), c.d); near(z.D, D, 1e-9, k); near(z.I, c.rate(D), 1e-9, k); if (last < Infinity) { assert.ok(z.I < last); assert.ok(z.I - last >= slope - 1e-9); slope = z.I - last; } last = z.I; }); near(last, 0, 1e-9); }
  for (const [b, D, R] of [[3, 0.1, 1.016], [3, 0.3, 0.4037], [10, 0.1, 2.5359], [10, 0.3, 1.4897], [100, 0.1, 5.5119], [100, 0.3, 3.7738]]) near(H.costCase('letters', { b }).rate(D), R, 6e-5); near(H.costCase('letters', { b: 7 }).rate(0), Math.log2(7), 1e-12);
  near(H.askTouch(0.25), 0.0803566, 1e-7); near(1 - H.h2(H.askTouch(0.25)), 0.5965655, 1e-7); near(H.askTouch(0.1), 0.000985, 1e-6); near(H.askTouch(0.3), 0.141721, 1e-6); says('7.2', '$D=0.080$');
});
test('7.2: a mixture never passes the chord', () => {
  const d = [[0, 1, 0.25], [1, 0, 0.25]], P = [0.5, 0.5]; for (const [k, [A, B]] of Object.entries(H.MIXES)) for (const t of [0, 0.2, 0.5, 0.9, 1]) { const u = H.channel(P, A, d), w = H.channel(P, B, d), z = H.channel(P, H.mixOf(A, B, t), d), chord = (1 - t) * u.I + t * w.I; near(z.D, (1 - t) * u.D + t * w.D, 1e-12); assert.ok(z.I <= chord + 1e-12); if (k === 'ask') near(z.I, chord, 1e-12); if (k === 'flip' && t === 0.5) near(z.I, 0, 1e-12); if (z.D < 0.25) assert.ok(z.I >= H.costCase('ask', { e: 0.25 }).rate(z.D) - 1e-9); }
});
test('7.3: formula, both directions, and the symmetric rival', () => {
  for (const [p, D, R, r, one, zero] of [[0.2, 0.1, 0.252933, 0.125, 0.4375, 0.015625], [0.3, 0.1, 0.412295, 0.25, 0.25, 0.035714], [0.1, 0.05, 0.182599, 0.055556, 0.472222, 0.003086]]) { const m = H.binaryJoint(p, D); near(H.binaryRate(p, D), R, 1e-6); near(H.jointInfo(m), R, 1e-6); near(m[0][1] + m[1][1], r, 1e-6); near(m[1][0] / p, one, 1e-6); near(m[0][1] / (1 - p), zero, 1e-6); near(m[1][0] / (1 - r), D, 1e-6); near(m[0][1] / r, D, 1e-6); } near(H.binaryRate(0.5, 0.11), 0.500084, 1e-6);
  for (let p = 0.02; p < 0.99; p += 0.04) for (const D of [0.01, 0.1, 0.3, 0.5]) { const best = H.jointInfo(H.binaryJoint(p, D)), even = H.jointInfo(H.binaryJoint(p, D, false)); near(best, H.binaryRate(p, D), 1e-9); assert.ok(even >= best - 1e-12); if (Math.abs(p - 0.5) > 0.03 && D < 0.5) assert.ok(even > best + 1e-9); } says('7.3', '43.8%', '1.6%');
});
test('7.3: share of ones, counted and in the limit', () => {
  // brute force for short words: words within 2 letters of a code word with W ones, among words with 4 ones of 12
  const n = 12, z = H.countCosts(4 / 12, 2 / 12, n); for (let W = 0; W <= n; W++) { const c = 2 ** W - 1; let near2 = 0, all = 0; for (let x = 0; x < 4096; x++) if (H.ones(x) === 4) { all++; if (H.ones(x ^ c) <= 2) near2++; } if (near2) near(z.costs[W], Math.log2(all / near2) / n, 1e-12); else assert.equal(z.costs[W], null); }
  for (const [p, D] of [[0.2, 0.1], [0.4, 0.15], [0.7, 0.2]]) { const r = (p - D) / (1 - 2 * D), R = H.binaryRate(p, D); near(H.shareCost(p, D, r), R, 1e-12); H.seq(0, 1, 200, (w) => { const x = H.shareCost(p, D, w); assert.ok(x === null || x >= R - 1e-12); }); let old = 1; for (const N of [100, 300, 1000]) { const c = H.countCosts(p, D, N).costs, m = Math.min(...c.filter((x) => x !== null)); assert.ok(m >= R && m - R < old); old = m - R; c.forEach((x, i) => { const y = H.shareCost(p, D, i / N); if (x === null) assert.equal(y, null); else assert.ok(x >= y - 0.7 / N, `${N} ${i}`); }); } assert.ok(old < 0.005); }
});
test('7.3: real codes for a biased source', () => {
  for (const n of [7, 15, 31]) { const A = H.hammingWeights(n); near(H.sum(A) / 2 ** H.CODES[`h${n}`].k, 1, 1e-12); near(A[3], (n * (n - 1)) / 6, 0); }
  for (const p of [0.1, 0.2, 0.5, 0.8]) for (const k of ['m3', 'm4', 'm5', 'h7']) { const { n } = H.CODES[k], use = {}; let D = 0; for (let x = 0; x < 2 ** n; x++) { const b = Array.from({ length: n }, (_, j) => (x >> j) & 1), q = p ** H.sum(b) * (1 - p) ** (n - H.sum(b)), y = H.encodeBlock(k, b).y; use[y.join('')] = (use[y.join('')] ?? 0) + q; D += (q * b.filter((c, j) => c !== y[j]).length) / n; } const z = H.biasedCode(k, p); near(z.D, D, 1e-12, k); near(z.R, -H.sum(Object.values(use).map((q) => q * Math.log2(q))) / n, 1e-12, k); near(H.sum(z.use), 1, 1e-12); }
  const simple = (p, D) => H.h2(p) * (1 - D / Math.min(p, 1 - p)); for (let i = 2; i <= 98; i++) { const p = i / 100; for (let n = 2; n <= 24; n++) { const z = H.clearLone(n, p); near(H.sum(z.use), 1, 1e-9); assert.ok(z.R >= H.binaryRate(p, z.D) - 1e-12); assert.ok(z.R < simple(p, z.D), `${p} ${n}`); } for (const k of ['m3', 'm5', 'h7', 'h15', 'h31']) { const z = H.biasedCode(k, p); assert.ok(z.R >= H.binaryRate(p, z.D) - 1e-12, `${k} ${p}`); } }
  for (const k of ['h7', 'h15']) { const z = H.biasedCode(k, 0.2); assert.ok(z.R > simple(0.2, z.D)); }
});

/* Runs the views without a browser, to test what readouts and legends say. */
function run(fn) {
  const controls = [], buttons = {}, stages = []; let draw, read, legend, slow = 0;
  const add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false }, ...o, set: (x) => { c.value = o.int ? Math.round(x) : x; } }; controls.push(c); return c; }, ctx = new Proxy({}, { get: () => () => {}, set: () => true });
  const stage = (o) => { const s = { o, ctx, el: { style: {} }, xr: o.x, yr: o.y, calls: [], handles: [], X: (x) => ((x - s.xr[0]) / (s.xr[1] - s.xr[0])) * 300, Y: (y) => ((s.yr[1] - y) / (s.yr[1] - s.yr[0])) * 300, setTitle: (q) => { s.title = q; }, setView: (x, y) => { s.xr = x; s.yr = y; }, clip: (f) => f(), heat: (f, q) => { for (const x of s.xr) for (const y of s.yr) assert.ok(Number.isFinite(f(x, y))); s.calls.push(['heat', [{ color: q.color }]]); }, handle: (x, y, q) => { const h = { x, y, ...q, set: (a, b) => { h.x = a; h.y = b; } }; s.handles.push(h); return h; } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { t.calls.push([k, a]); }), set: (t, k, x) => { t[k] = x; return true; } }); };
  fn({ stage, color: (c) => { stages.used?.add(c); return c; }, select: (l, o, d) => add(l, d, { options: o.map((q) => q.value ?? q) }), slider: (l, a, b, d, o = {}) => add(l, d, { min: a, max: b, int: o.int }), button: (l, f) => { buttons[l] = f; return { hidden: false }; }, invalidate() {}, shareState() {}, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const go = (set = {}) => {
    for (const [l, x] of Object.entries(set)) { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); if (c.options) assert.ok(c.options.includes(x), x); else assert.ok(x >= c.min && x <= c.max, `${l} ${x}`); c.value = x; } stages.forEach((s) => { s.calls = []; }); stages.used = new Set(); const t0 = performance.now(); draw(); slow = Math.max(slow, performance.now() - t0); const out = read(), at = JSON.stringify(set) + out, plain = out.replace(/\*\*|\$|\\[a-z]+|\\/g, '');
    assert.doesNotMatch(out, /NaN|undefined|Infinity|null|−0(\.0+)?(?![.\d])/, at); assert.ok(plain.length <= 290, `${plain.length} characters ${at}`);
    const shown = stages.filter((s) => s.el.style.display !== 'none'), used = JSON.stringify(shown.flatMap((s) => [...s.calls, ...s.handles.map((h) => ({ color: h.color }))])) + [...stages.used].map((c) => `"${c}"`).join();
    for (const r of legend) assert.ok(used.includes(`"${r[0]}"`), `legend ${r[1]} ${at}`); const named = new Set([...legend.map((q) => q[0]), 'ink', 'muted', 'faint', 'grid', 'panel']); for (const q of used.matchAll(/"(?:color|fill)":"(\w+)"/g)) assert.ok(named.has(q[1]), `${q[1]} without a legend entry ${at}`);
    for (const s of shown) for (const [k, a] of s.calls) { const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x)); assert.ok(!bad(a), `${k} ${at}`); if (k === 'dot') assert.ok(a[0] >= s.xr[0] - 1e-9 && a[0] <= s.xr[1] + 1e-9 && a[1] >= s.yr[0] - 1e-9 && a[1] <= s.yr[1] + 1e-9, `dot off the chart ${at}`); }
    return out;
  };
  return { go, buttons, controls, slowest: () => slow };
}
test('7.1 view', () => {
  const r = run(V.codesViz); assert.match(r.go(), /4 code words[^]*0\.500[^]*reaches \$D\$ = 0\.1875/); for (const l of [1, 10]) for (const p of [0.1, 0.5, 0.9]) { r.buttons['best code of this size'](); assert.match(r.go({ show: 'own', 'a lost': l, 'share of ones': p }), /No other set/); } for (const w of [0, 5, 15]) { r.go({ word: w }); r.buttons['take or drop this word'](); r.go(); }
  for (const k of Object.keys(H.CODES)) assert.match(r.go({ show: 'long', code: k }), /The floor/); for (const k of ['square', 'abs', 'miss']) for (const a of [0, 0.5, 0.8, 2]) r.go({ show: 'measure', 'one error': k, 'the two levels': a });
});
test('7.2 view', () => {
  const r = run(V.rateViz); for (const p of [0.05, 0.4, 0.5, 0.95]) for (const l of [1, 10]) for (const D of [0, 0.01, 0.15, 0.6, 1]) { r.go({ 'share of ones': p, 'a lost': l, budget: D }); r.buttons['go to the cheapest'](); assert.match(r.go(), /keeps the budget/); } assert.match(r.go({ 'share of ones': 0.1, 'a lost': 10, budget: 0.9 }), /always write “1”/); for (const x of [0, 1]) for (const y of [0, 1]) r.go({ 'chance that 0': x, 'chance that 1': y });
  for (const w of [0, 1, 40, 99, 100]) { for (const e of [0.1, 0.25, 0.5, 0.6]) r.go({ show: 'cost', costs: 'ask', 'cost of': e, 'budget between': w }); for (const b of [2, 5, 12]) r.go({ costs: 'letters', 'number of letters': b }); r.go({ costs: 'wheel' }); r.go({ costs: 'half' }); for (const k of ['sided', 'flip', 'ask']) r.go({ show: 'mix', 'the two': k, 'use of': w }); }
});
test('7.3 view', () => {
  const r = run(V.binaryViz); for (const p of [0.02, 0.2, 0.5, 0.51, 0.98]) for (const D of [0, 0.01, 0.1, 0.2, 0.49, 0.5]) { for (const how of ['best', 'even']) r.go({ show: 'back', 'share of ones in the source': p, allowed: D, 'test channel': how }); for (const n of [100, 1000]) for (const w of [0, 12, 20, 100]) r.go({ show: 'share', 'letters per word': n, 'share of ones in the code': w }); } for (const p of [0.02, 0.2, 0.5, 0.98]) for (const k of ['lone', 'm3', 'm5', 'h7', 'h15', 'h31']) for (const s of [2, 24]) r.go({ show: 'real', 'share of ones in the source': p, code: k, 'letters per block': s });
  // the caption in order, without resetting: back to the best channel, D up to p, then the code words with the values named there
  r.go({ show: 'back', 'share of ones in the source': 0.2, allowed: 0.1, 'test channel': 'even' }); assert.doesNotMatch(r.go({ allowed: 0.2 }), /No bits/); assert.match(r.go({ 'test channel': 'best' }), /No bits are needed/); const bits = (w) => Number(r.go({ show: 'share', 'letters per word': 100, 'share of ones in the source': 0.2, allowed: 0.1, 'share of ones in the code': w }).match(/at least \*\*([\d.]+)/)[1]); assert.ok(bits(12) < bits(13) && bits(13) < bits(20) && bits(10) > bits(12)); assert.match(r.go({ 'share of ones in the code': 5 }), /none comes within/); says('7.3', 'Go back to *the best one* and raise', '12 or 13%', '$p=0.2$ and $D=0.1$ again');
  // tiny values: the threshold is printed as 0.0001, not as 0.00009999999999999999
  assert.match(r.go({ show: 'real', 'share of ones in the source': 0.5, code: 'lone', 'letters per block': 24 }), /\$D\$ < 0\.0001,/); for (const p of [0.02, 0.5, 0.98]) for (const D of [0, 0.01, 0.5]) assert.doesNotMatch(r.go({ show: 'back', 'share of ones in the source': p, allowed: D, 'test channel': 'even' }), /9{5}/);
  assert.ok(r.slowest() < 200, `slowest draw ${r.slowest()} ms`);
});
