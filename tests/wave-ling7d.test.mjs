import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as M from '../content/ling/ch07d.model.shared.js'; import * as V from '../content/ling/ch07d.viz.js';
import { GRID, BENNETT, POSITIONS, ALTERNATIONS, ALT_CHANCE, ALT_ALL9, ENTROPY, DERIVED, PAIR_SIZES, GROWTH_SIZES, POOLS } from '../content/ling/ch07d.data.shared.js';
import { LINB } from '../content/ling/ch07d.glyphs.shared.js'; import chapter from '../content/ling/ch07-d.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join(' ')]));
test('Kober: the rule links ten signs into five rows and two columns, as in the grid of 1948', () => {
  assert.deepEqual(M.GROUPS.map((g) => g[0].join('-')), ['ru-ki-to', 'ko-no-so', 'a-mi-ni-so', 'ri-jo-no', 'qa-mo', 'da-wo']); assert.deepEqual(M.GROUPS[2].slice(1).map((g) => g.join('-')), ['a-mi-ni-si-ja', 'a-mi-ni-si-jo']);
  const Z = M.linkGrid(M.RULE_LINKS); assert.deepEqual([Z.signs.length, Z.rows, Z.cols, Z.clashes.length], [10, 5, 2, 0]);
  for (const [a, b, t] of M.RULE_LINKS) { assert.ok(M.support(a, b, t).length); assert.equal(t === 'C' ? M.cons(a) === M.cons(b) : M.vow(a) === M.vow(b), true); }
  for (const s of Z.signs) for (const q of Z.signs) if (s < q) { assert.equal(Z.row.get(s) === Z.row.get(q), M.cons(s) === M.cons(q)); assert.equal(Z.col.get(s) === Z.col.get(q), M.vow(s) === M.vow(q)); }
  assert.ok(M.linkGrid([...M.RULE_LINKS, ['ti', 'si', 'C']]).clashes.length > 0, 'a false link breaks the grid'); assert.equal(M.support('ti', 'si', 'C').length, 0);
  assert.deepEqual(M.support('ja', 'jo', 'C'), [[0], [1], [2], [3], [4], [5]]); assert.deepEqual(M.support('to', 'ti', 'C'), [[0]]); assert.equal(M.support('to', 'ja', 'C').length, 0); assert.equal(M.support('ja', 'jo', 'V').length, 0); assert.ok(M.isKober(Z));
  // a grid of the same size with wrong pairs is consistent but is not Kober's
  const wrong = M.linkGrid([['ti', 'so', 'C'], ['si', 'to', 'C'], ['ni', 'no', 'C'], ['mi', 'mo', 'C'], ['wi', 'wo', 'C'], ...['si', 'ni', 'mi', 'wi'].map((s) => ['ti', s, 'V']), ...['so', 'no', 'mo', 'wo'].map((s) => ['to', s, 'V'])]); assert.deepEqual([wrong.signs.length, wrong.rows, wrong.cols, wrong.clashes.length], [10, 5, 2, 0]); assert.ok(!M.isKober(wrong)); assert.ok(!M.isKober(M.linkGrid(M.RULE_LINKS.slice(0, 8))));
});
test('Work Note 17: 43 signs, columns as checked against today’s values', () => {
  assert.equal(GRID.length, 43); const good = (c, v) => { const q = GRID.filter((g) => g[2] === c); return [q.filter((g) => M.vow(g[0]) === v).length, q.length]; };
  assert.deepEqual([good(0, 'i'), good(1, 'o'), good(2, 'e'), good(3, 'o'), good(4, 'a')], [[8, 11], [9, 10], [7, 9], [1, 1], [10, 12]]); for (const s of ['a', 'mi', 'ni', 'so', 'ko', 'no', 'ri', 'pa', 'i', 'to']) assert.ok(M.cellOf(s)); assert.equal(M.cellOf('tu'), undefined);
});
test('names: only the accepted four give no contradiction; wrong starts read few words', () => {
  const A = M.allStarts(), zero = A.filter((a) => !a.clashes); assert.equal(A.length, 360); assert.equal(zero.length, 1); assert.deepEqual(zero[0].names, M.RIGHT);
  const known = (S, g) => M.tryWords(S, g).filter((x) => x[2]).length, right = known(M.spread(M.RIGHT)), all = A.map((a) => known(a.S)); assert.equal(right, 8); assert.ok(Math.max(...all) === right && all.filter((n) => n <= 1).length > 240);
  assert.deepEqual(M.agreement(M.spread(M.RIGHT)), [20, 18]); const G = M.spread(M.RIGHT, true); assert.equal(G.clashes, 0); assert.deepEqual(M.agreement(G), [34, 28]); assert.ok(known(G, true) > 2 * right - 1);
  assert.equal(Object.keys(M.WORDS).length, 40); assert.match(text['7.6'], /40 test words/); for (const n of M.NAME_WORDS) assert.ok(!(n.join('-') in M.WORDS));
  const S = M.spread(['Amnisos', null, null, null]); assert.equal(S.full('mo'), 'mo'); assert.equal(S.full('to'), null); assert.ok(M.spread(['Amnisos', 'Tylissos', null, null]).clashes > 0);
});
test('evidence counts agree with the fact file', () => {
  const p = Object.fromEntries(POSITIONS.map((x) => [x[0], x])); assert.deepEqual([p.a, p.e, p.o, p.u].map((x) => x.slice(1)), [[441, 405], [262, 187], [166, 102], [242, 19]]); assert.deepEqual(ALTERNATIONS[8], [9, 3, 3, 0]); assert.deepEqual(ALTERNATIONS[0].slice(0, 3), [1, 309, 31]); for (const r of ALTERNATIONS.slice(1)) assert.ok(r[1] <= ALTERNATIONS[r[0] - 2][1]);
  assert.equal(ALT_CHANCE.length, 9); near(ALT_CHANCE[0][0], 0.062, 0.002); near(ALT_CHANCE[0][1], 0.29, 0.005); near(ALT_CHANCE[2][1], 0.434, 0.005); for (let k = 1; k < 9; k++) assert.ok(ALT_CHANCE[k][1] > ALT_CHANCE[k - 1][1], 'frequent last signs share vowels'); assert.deepEqual(ALT_ALL9, [11, 3, 7]); assert.match(text['7.6'], /540 word pairs[^]*11 pairs do, and only 3/);
  assert.deepEqual(M.starters(0.6).hits, ['a', 'e', 'o']); assert.deepEqual(M.starters(0.6).missed, ['i', 'u']); assert.ok(M.starters(0.6).wrong.includes('au') && M.starters(0.6).wrong.includes('a3')); assert.equal(M.NAMES.Aptara, 'a pa ta wa'); assert.deepEqual([BENNETT.ti, BENNETT.to, BENNETT.a], [37, 5, 8]);
});
test('entropy: exact cases, an independent count, shuffling, and published control values', () => {
  const s = (...a) => a.map((x) => Int32Array.from(x)); near(M.condEntropy(s([0, 1, 2, 0, 1, 2, 0])), 0, 1e-12); near(M.condEntropy(s([0, 0], [0, 1], [1, 0], [1, 1])), 1, 1e-12); near(M.condEntropy(s([5, 3], [5, 3], [5, 3], [5, 4], [7, 7])), 0.8 * 0.811278, 1e-5);
  const q = M.samplePairs('english', 600, M.rng(3)), C = new Map(), F = new Map(); let n = 0; for (const x of q) for (let i = 1; i < x.length; i++) { const k = `${x[i - 1]} ${x[i]}`; C.set(k, (C.get(k) ?? 0) + 1); F.set(x[i - 1], (F.get(x[i - 1]) ?? 0) + 1); n++; } let h = 0; for (const [k, c] of C) h -= (c / n) * Math.log2(c / F.get(+k.split(' ')[0])); assert.equal(n, 600); near(M.condEntropy(q), h, 1e-9);
  // fact file, 600 pairs, other random draws
  for (const [k, a, d] of [['vai', 1.15, 2.06], ['chinese', 1.51, 0.4], ['sumerian', 1.82, 0.34], ['english', 2.79, 0.77], ['greek', 2.71, 0.85], ['hebrew', 3.22, 0.34], ['indus', 2.24, 0.46], ['voynich', 1.96, 1.54], ['totem', 2.15, 0.29], ['kudurru', 2.84, 0.6], ['weather', 2.11, 0.76], ['barn', 1.3, 1.72], ['zipf', 2.78, 0], ['uniform', 1.78, 0], ['linearA', 3, 0.34], ['linearB', 3.04, 0.27]]) { const m = M.mean(k, 600); near(m.h, a, 0.1, k); near(m.s - m.h, d, 0.12, k); }
  near(M.TRUE_ENTROPY.zipf, 4.028, 0.001); near(M.TRUE_ENTROPY.uniform, 7.707, 0.001); for (const n of M.SIZES) { assert.equal(M.mean('rigid', n).h, 0); assert.equal(M.measure('rigid', n, 1).h, 0, 'no rounding noise'); } for (const k of ['zipf', 'uniform']) for (const n of M.SIZES) { const m = M.mean(k, n); assert.ok(m.h < M.TRUE_ENTROPY[k] - 0.5); near(m.s - m.h, 0, 0.02, `${k} ${n}: without order there is no drop`); }
});
test('the stored entropy means follow from the model and the pools', () => {
  for (const [k, n, runs, e] of [['chinese', 50, 400, 0.05], ['hebrew', 100, 200, 0.05], ['indus', 200, 100, 0.05], ['zipf', 400, 60, 0.06], ['voynich', 600, 40, 0.05]]) { const a = M.measure(k, n, runs), b = M.mean(k, n); near(a.h, b.h, e, k); near(a.s, b.s, e, k); }
  assert.deepEqual(Object.keys(ENTROPY).sort(), Object.keys(M.SYSTEMS).sort()); for (const [k, a] of Object.entries(ENTROPY)) { assert.equal(a.length, M.SIZES.length); if (POOLS[k]) a.forEach((x, i) => assert.equal(x === null, M.corpus(k).pairs < M.SIZES[i], k)); }
});
test('no band separates writing from the rest, at any sample size open to all systems', () => {
  for (const f of [(m) => m.h, (m) => m.s - m.h]) for (const n of [50, 100, 200, 400, 600]) { const pts = Object.entries(M.SYSTEMS).filter(([, x]) => x[1] !== 'u').map(([k, x]) => { const m = M.mean(k, n); assert.ok(m, k + n); return [f(m), x[1] === 'w']; }), b = M.bestBand(pts); assert.equal(pts.length, 16); assert.ok(b.both < 0.9 && b.both >= 0.5, `${n} ${b.both}`); near(M.score(pts, b.lo, b.hi).both, b.both, 1e-12); }
  near(M.score([[1, true], [2, false]], 0, 3).both, 0.5, 1e-12);
});
test('growth curves: counts of the fact file; every pool fits its table', () => {
  const at = (k, n) => M.growth(k)[GROWTH_SIZES.indexOf(n)]; for (const [k, n, c, e] of [['indus', 600, 149, 6], ['chinese', 600, 250, 10], ['totem', 1000, 309, 10], ['weather', 1000, 13, 0.5], ['english', 600, 24, 1], ['linearA', 1000, 81, 2], ['linearB', 600, 68, 1]]) near(at(k, n)[0], c, e, k);
  assert.equal(at('indus', 1500), null); assert.equal(ENTROPY.linearA[PAIR_SIZES.indexOf(2000)], null); assert.ok(DERIVED.linearA.g && DERIVED.linearB.g); for (const k of Object.keys(POOLS)) assert.ok(M.corpus(k).K <= 512 && M.corpus(k).pairs >= 600, k);
  const c = M.corpus('indus'); assert.equal(c.tokens, 1265); assert.equal(c.seqs.length, 206); assert.equal(c.K, 209);
});
test('tripod tablet: exact chances against counting and simulation', () => {
  assert.equal(M.ENTRIES.length, 7); assert.equal(M.TABLET_SIGNS.length, 24); assert.equal(M.KEY_SIGNS.length, 8); for (const s of M.TABLET_SIGNS) assert.ok(LINB[s], s); for (const s of Object.keys(BENNETT)) assert.ok(LINB[s], s);
  const a = M.deals(false), b = M.deals(true), sum = (x) => x.reduce((p, q) => p + q, 0); assert.equal(sum(a), 5040); assert.equal(sum(b), 5040); assert.equal(5040 / a[7], 630); assert.equal(5040 / b[7], 2520); assert.equal(a[6], 0); near(a.reduce((s, x, i) => s + i * x, 0) / 5040, (4 + 4 + 4 + 1) / 7, 1e-12); assert.match(text['7.11'], /1 of 630/);
  const r = M.rng(9); for (const k of [2, 6, 12]) { let all = 0, fit = 0; const N = 20000; for (let i = 0; i < N; i++) { const m = M.garble(k, r); if (!i) { assert.equal([...m].filter(([x, y]) => x !== y).length, k); for (const [x, y] of m) assert.equal(m.get(y), x, 'values are exchanged in pairs'); } const f = M.ENTRIES.filter((e) => M.fits(e, m)).length; fit += f; all += f === 7; } near(all / N, M.allFit(k), 0.012); near(fit / N, M.meanFit(k), 0.05); }
  assert.equal(M.allFit(0), 1); assert.equal(M.meanFit(0), 7); assert.equal(M.allFit(24), 0);
});
test('spelling: shapes and luck', () => {
  assert.equal(M.shapes('ka-ko'), 225); assert.equal(M.shapes('ti-ri-po'), 1500); assert.ok(M.SAME > 1 / 61 && M.SAME < 0.03); near(M.luck(3, 1) / M.SAME ** 3, 1, 1e-3);
  const uses = POSITIONS.reduce((s, p) => s + p[1], 0), q = POSITIONS.map((p) => p[1] / uses), exact = (n, D, w = 1) => (n ? q.reduce((s, x) => s + exact(n - 1, D, w * x), 0) : -w * Math.expm1(D * Math.log1p(-w))); for (const [n, D] of [[1, 10], [2, 266], [2, 1000], [2, 10000], [3, 810], [3, 100000]]) near(M.luck(n, D) / exact(n, D), 1, 1e-3, `${n} ${D}`);
  near(M.luck(2, 1000), 0.382, 0.001); near(M.luck(3, 100000), 0.578, 0.001); near(M.luck(2, 266), 0.13, 0.004); near(M.luck(3, 810), 0.0105, 0.0001); for (let n = 1; n < 6; n++) assert.ok(M.luck(n, 1000) > M.luck(n + 1, 1000)); assert.ok(M.luck(2, 1000) > 0.3 && M.luck(4, 1000) < 0.001);
});
/** Run a view without a browser: returns a function that sets controls (by the start of their label), draws, and gives the readout and the legend. */
const reader = (view, W = 285) => {
  const ctl = {}, stages = [], clicks = []; let draw, read, legend; const noop = () => {}, ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 7 }) : noop), set: () => true }); const add = (label, value) => (ctl[label] = { value, el: {}, set(x) { this.value = x; } });
  const stage = (o) => { const s = { el: { style: {} }, ctx, width: W, height: o.height * 0.72, X: (x) => 40 + ((x - (o.x?.[0] ?? 0)) / ((o.x?.[1] ?? 100) - (o.x?.[0] ?? 0))) * (W - 52), Y: (y) => y, onClick: (f) => clicks.push(f), setView: (x, y) => { for (const v of [...x, ...y]) assert.ok(Number.isFinite(v)); } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const v of a.flat(3)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${String(k)} got ${v}`); }), set: (t, k, v) => { t[k] = v; return true; } }); };
  globalThis.Path2D ??= class {}; view({ select: (l, _, x) => add(l, x), slider: (l, a, b, x) => add(l, x), toggle: (l, x) => add(l, x), button: (l, f) => (ctl[l] = { press: f }), stage, shareState: noop, onCleanup: noop, invalidate: noop, color: () => '', legend: (e) => { legend = e; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const run = (set = {}) => { for (const [k, x] of Object.entries(set)) { const c = ctl[Object.keys(ctl).find((l) => l.startsWith(k))]; assert.ok(c, k); if (c.press) for (let i = 0; i < x; i++) c.press(); else c.set(x); } draw(); const t = read(); assert.doesNotMatch(t, /undefined|NaN|Infinity|Computing/, t); return Object.assign(new String(t), { legend }); }; run.clicks = clicks; return run;
};
const say = (r, set) => String(r(set));
test('readouts of 7.6 at the edges', () => {
  for (const w of [285, 600]) { const r = reader(V.gridViz, w); assert.match(say(r), /4 signs stand in 2 rows and 3 columns/); assert.match(say(r, { 'add a': 20 }), /5 rows and 2 columns[^]*7 guesses[^]*Kober printed in 1948/); assert.match(say(r, { clear: 1 }), /No links yet/); const one = say(r, { 'add a': 1, 'show the': true }); assert.match(one, /2 signs stand in 1 row and 2 columns/); assert.match(one, /1 of 1 link agrees/); }
  { const r = reader(V.gridViz); say(r, { clear: 1 }); const at = { ja: [124, 61], jo: [124, 86], ti: [98, 61], so: [240, 35] }, click = (s) => r.clicks[0]((at[s][0] - 40) / 2.33, at[s][1]); // pixels on a panel 285 wide
     r({ 'the two signs': 'C' }); click('ja'); click('jo'); assert.match(say(r), /Supported: they replace each other after the same stem in all six groups/); click('ti'); click('so'); const t = say(r); assert.match(t, /Nothing in these six groups[^]*1 of the 2 links has no support/); assert.doesNotMatch(t, /Kober printed/); }
  const r = reader(V.gridViz); let s = r({ show: 'names' }); assert.match(String(s), /No contradiction/); assert.ok(!s.legend.some((e) => e[0] === 'red')); assert.match(say(r, { 'word 3': 'Tylissos', 'word 4': 'Phaistos' }), /only one without a contradiction[^]*Signs with a full value: 20; 18 have/);
  s = r({ 'word 3': 'Rhaukos' }); assert.match(String(s), /contradictions?\.\*\* For example, (row|column) \d+ would have/); assert.ok(s.legend.some((e) => e[0] === 'red')); assert.match(say(r, { 'word 1': 'none', 'word 2': 'none', 'word 3': 'none', 'word 4': 'none' }), /No names given/); const only = say(r, { 'then try': true }); assert.match(only, /No town names given: the sounds come from the Greek words alone\. \*\*No contradiction/); assert.doesNotMatch(only, /no sounds/); say(r, { 'word 1': 'Kydonia', 'word 2': 'Rhaukos', 'word 3': 'Rhaukos', 'word 4': 'Rhaukos', 'then try': true });
  assert.match(say(r, { show: 'stats', plain: 0.95, last: 9 }), /0 of the 5 plain vowels\*\* are among[^]*Also caught: au[^]*share two or more signs[^]*\*\*3 of 3\*\*[^]*chance 55%/); assert.match(say(r, { plain: 0.3, last: 1 }), /31 of 309\*\* share a consonant \(10%; chance 6%\), 97 a vowel \(31%; chance 29%\)/); assert.match(say(r, { last: 3 }), /24 a vowel \(47%; chance 43%\)/);
});
test('readouts of 7.10 at every size and system', () => {
  const r = reader(V.entropyViz); for (const k of ['english', 'chinese', 'sumerian', 'indus', 'voynich', 'totem', 'weather', 'zipf', 'uniform', 'rigid']) for (const n of [0, 4, 7]) for (const m of [false, true]) { const t = say(r, { signs: k, shuffle: m, neighbouring: n }); assert.doesNotMatch(t, /e[-−]\d/); if (k === 'rigid' && !m) assert.match(t, /\*\*0 bits\*\*, so here the next sign is certain/); }
  assert.match(say(r, { signs: 'indus', neighbouring: 7 }), /Only 1059 pairs exist here, so the sample stops at 1000/);
  for (const c of ['h', 'd']) for (const n of [0, 4]) for (const [a, b] of c === 'h' ? [[0, 0], [0, 4], [4, 0], [4, 4], [1, 3]] : [[-0.2, -0.2], [-0.2, 2.2], [2.2, -0.2], [2.2, 2.2], [0, 1]]) { const t = say(r, { show: 'line', compare: c, 'pairs taken': n, ...(c === 'h' ? { 'writing lies': a, 'and below': b } : { 'drop of': a, 'its drop': b }) }), q = t.match(/\*\*(\d) of 8\*\* writing[^]*\*\*(\d) of 8\*\*[^]*score (\d+)%/); assert.ok(q, t); near((+q[1] + +q[2]) / 16, q[3] / 100, 0.006); assert.doesNotMatch(t, /-\d/, 'true minus signs'); if (b - a > 2) assert.match(t, /8 of 8\*\* writing[^]*0 of 8[^]*inside your band/); // the best band that is quoted can be set, and scores what is said
    const z = t.match(/samples (\d+)% \((−?[\d.]+) to (−?[\d.]+)\)/), at = [z[2], z[3]].map((x) => +x.replace('−', '-')), best = say(r, c === 'h' ? { 'writing lies': at[0], 'and below': at[1] } : { 'drop of': at[0], 'its drop': at[1] }); assert.equal(best.match(/score (\d+)%/)[1], z[1]); }
  assert.match(say(r, { compare: 'h', 'pairs taken': 4, 'writing lies': 0, 'and below': 4 }), /\*\*8 of 8\*\* writing systems lie inside and \*\*0 of 8/); for (let i = 1; i < GROWTH_SIZES.length; i++) say(r, { show: 'growth', 'signs read': i });
});
test('readouts of 7.11 at the edges, and matching by hand', () => {
  const r = reader(V.tripodViz); assert.match(say(r), /all seven/); assert.match(say(r, { 'pairs of': 12 }), /0 of 7[^]*in no case/); for (let k = 1; k < 12; k++) { const t = say(r, { 'pairs of': k, 'swap others': 1 }); assert.match(t, new RegExp(`^${2 * k} of the 24`)); }
  assert.match(say(r, { show: 'deal', 'as on': 1 }), /7 of 7[^]*1 in 630/); assert.match(say(r, { 'one or': true }), /1 in 2520/); for (let i = 0; i < 30; i++) say(r, { 'deal at': 1 });
  say(r, { 'as on': 1 }); const h = (560 * 0.72) / 7; const at = (x, i) => r.clicks[0](x, (i + 0.5) * h); // X() of the test stage: 40 + 2.33 x
  at(5, 0); assert.match(say(r), /Holding ti-ri-po-de/); at(95, 3); assert.match(say(r), /\*\*5 of 7\*\*/);
  for (const w of ['ko-wo', 'ka-ko', 'pa-te', 'ti-ri-po', 'qe-to-ro-we']) for (const d of [10, 1000, 100000]) say(r, { show: 'loose', spelling: w, 'Greek words': d }); assert.match(say(r, { spelling: 'pa-te' }), /pantes/); assert.match(say(r, { spelling: 'qe-to-ro-we', 'Greek words': 1000 }), /real evidence/);
});
test('no non-commercial data shipped: the word lists behind Linear A and B stay out', () => { const t = fs.readFileSync(new URL('../content/ling/ch07d.data.shared.js', import.meta.url), 'utf8'); assert.ok(!('linearA' in POOLS) && !('linearB' in POOLS)); assert.match(t, /Apache License 2\.0/); });
