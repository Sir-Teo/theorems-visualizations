import test from 'node:test'; import assert from 'node:assert/strict'; import { statSync } from 'node:fs';
import * as M from '../content/ml/ch08b.model.shared.js'; import * as V from '../content/ml/ch08b.viz.js'; import { SPECT } from '../content/ml/ch08b.data.shared.js'; import chapter from '../content/ml/ch08-b.js'; import syllabus from '../content/ml/syllabus.js';
import { tightBox, ermRect, trainErr } from '../content/ml/ch02.shared.js';
const item = Object.fromEntries(chapter.items.map((i) => [i.num, i])), text = (n) => [item[n].statement, item[n].idea, item[n].caption, item[n].scope].join('\n'), says = (n, ...parts) => parts.forEach((p) => assert.ok(text(n).includes(p), `${n} says ${p}`));

test('plan: number, kind, name, planned deps', () => {
  const rows = []; const walk = (x) => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if (typeof x.num === 'string' && x.kind) rows.push(x); Object.values(x).forEach(walk); } }; walk(syllabus);
  for (const n of ['8.1c', '8.1d', '8.1e', '8.1f']) { const p = rows.find((r) => r.num === n && r.name === item[n].name); assert.ok(p, n); assert.equal(item[n].kind, p.kind); p.deps.forEach((d) => assert.ok(item[n].deps.includes(d), `${n} ${d}`)); assert.equal(!!item[n].verify, !!p.verify); }
});

test('the seeded generator: each of the first six draws is uniform over seeds, also for small seeds', () => {
  const sum = [0, 0, 0, 0, 0, 0]; for (let s = 1; s <= 200; s++) { const r = M.coin(s); for (let k = 0; k < 6; k++) sum[k] += r(); }
  sum.forEach((x, k) => assert.ok(Math.abs(x / 200 - 0.5) < 0.07, `draw ${k + 1}: mean ${x / 200}`));
  const P = Array.from({ length: 50 }, (_, s) => M.plane(s + 1, 40)); assert.ok(P.filter((p) => p.X[0] < 0.05).length < 10, 'first plane point not stuck at the left edge');
});

test('SPECT: counts, one pass, exact minimiser, branch and bound against plain search', () => {
  assert.equal(SPECT.length, 80); assert.ok(SPECT.every((w) => /^[01]{23}$/.test(w))); assert.ok(statSync(new URL('../content/ml/ch08b.data.shared.js', import.meta.url)).size < 10000);
  const R = M.SPECT_ROWS; assert.equal(R.filter((r) => r.y).length, 40);
  const el = M.eliminate(R, 22); assert.deepEqual(M.literals(el), ['¬F17', '¬F18']); assert.deepEqual(M.mistakes(R, el), { fp: 30, fn: 0, e: 30 });
  const ex = M.exactERM(R, 22); assert.equal(ex.e, 15); assert.deepEqual(M.literals(ex.c), ['¬F11', '¬F13', '¬F16']); assert.equal(M.mistakes(R, ex.c).e, 15); assert.equal(ex.leaves, 127663);
  for (let n = 1; n <= 11; n++) { const a = M.exactERM(R, n), b = M.exhaustive(R, n); assert.equal(a.e, b.e, `n ${n}`); assert.equal(b.count, 3 ** n + 1); assert.ok(a.leaves <= 3 ** n); }
  // the bitset search against plain search on random small samples, including ties and empty classes
  const r = M.coin(9); for (let t = 0; t < 60; t++) { const n = 1 + Math.floor(r() * 7), m = Math.floor(r() * 40), rows = Array.from({ length: m }, () => ({ x: Math.floor(r() * 2 ** n), y: r() < 0.5 })); assert.equal(M.exactERM(rows, n).e, M.exhaustive(rows, n).e); }
  says('8.1c', '¬F17 ∧ ¬F18', '30 patients', '15 mistakes'); assert.equal(3 ** 22 + 1, 31381059610);
});

test('boxes: the sweep of 2.1b is exact; the tight box is exact only without noise; counts', () => {
  const r = M.coin(4); for (let t = 0; t < 30; t++) { const m = 3 + Math.floor(r() * 9), S = { X: Float64Array.from({ length: m }, r), Y: Float64Array.from({ length: m }, r), L: Uint8Array.from({ length: m }, () => (r() < 0.5 ? 1 : 0)), m };
    let best = S.L.reduce((a, b) => a + b, 0); const xs = [...S.X].sort((a, b) => a - b), ys = [...S.Y].sort((a, b) => a - b); for (const a of xs) for (const b of xs) for (const c of ys) for (const d of ys) if (a <= b && c <= d) { let e = 0; for (let i = 0; i < m; i++) e += (S.X[i] >= a && S.X[i] <= b && S.Y[i] >= c && S.Y[i] <= d ? 1 : 0) !== S.L[i] ? 1 : 0; best = Math.min(best, e); }
    assert.equal(trainErr(ermRect(S), S), best); }
  for (const seed of [1, 2, 3, 4, 5]) { const P = M.plane(seed, 40); const S0 = M.labelled(P, 0); assert.equal(trainErr(tightBox(S0), S0), 0); for (const q of [0.05, 0.1, 0.3]) { const S = M.labelled(P, q); assert.ok(trainErr(ermRect(S), S) <= trainErr(tightBox(S), S)); } }
  const S = M.labelled(M.plane(1, 40), 0.1); assert.deepEqual([trainErr(tightBox(S), S), trainErr(ermRect(S), S)], [11, 3]);
  assert.equal(M.boxCount(12, 2), 6084); assert.equal(M.boxCount(10, 3), 166375); assert.equal(M.boxCount(12, 2) <= 12 ** 4, true);
});

test('Angluin–Laird reduction on the Grötzsch graph: fewest mistakes = smallest vertex cover', () => {
  const G = M.GRAPHS.myciel3, n = G.n, all = (1 << n) - 1; assert.equal(G.edges.length, 20); assert.equal(M.minCover(G), 6);
  const rows = [...Array.from({ length: n }, (_, i) => ({ x: all & ~(1 << i), y: true, w: 1 })), ...G.edges.map(([i, j]) => ({ x: all & ~(1 << i) & ~(1 << j), y: false, w: n + 1 }))];
  let best = Infinity, evals = 0; for (let T = 0; T < 2 ** n; T++) { let e = 0; for (const r of rows) { evals++; if (((r.x & T) === T) !== r.y) e += r.w; } best = Math.min(best, e); }
  assert.equal(best, 6); assert.equal(evals, 63488); says('8.1c', '6 mistakes', '$2^{11}$');
});

/** Every 3-term DNF with any literals over n ≤ 6 variables: does one fit the examples of G? Each decoded colouring must be proper. */
function anyDNF(G) {
  const ex = M.examples(G), n = G.n, terms = []; for (let k = 0; k < 3 ** n; k++) { let q = k, pos = 0, neg = 0; for (let j = 0; j < n; j++) { const d = q % 3; q = Math.floor(q / 3); if (d === 1) pos |= 1 << j; if (d === 2) neg |= 1 << j; } terms.push({ pos, neg }); }
  const ok = terms.filter((t) => !ex.some((e) => !e.y && M.sat(e.x, t))), cov = ok.map((t) => ex.reduce((a, e, i) => (e.y && M.sat(e.x, t) ? a | (1 << i) : a), 0)), full = (1 << n) - 1; let found = 0;
  for (let a = 0; a < ok.length; a++) for (let b = a; b < ok.length; b++) { for (let c = b; c < ok.length; c++) if ((cov[a] | cov[b] | cov[c]) === full) { found++; const d = [ok[a], ok[b], ok[c]]; assert.equal(M.wrong(G, d).length, 0); assert.equal(M.badEdges(G, M.decode(G, d)).length, 0); if (found > 300) return true; } }
  return found > 0;
}
test('8.1d: colourings and formulas agree; the recolouring caught by one example', () => {
  const want = { triangle: [6, true], 'K4 − e': [6, true], C5: [30, true], K4: [0, false], W5: [0, false], myciel3: [0, false] };
  for (const [g, [k, yes]] of Object.entries(want)) { const G = M.GRAPHS[g], r = M.allColourings(G); assert.equal(r.proper, k, g); for (let s = 0; s < 3 ** G.n && s < 3000; s += 7) { const col = Array.from({ length: G.n }, (_, i) => Math.floor(s / 3 ** i) % 3), bad = M.badEdges(G, col).length; assert.equal(M.wrong(G, M.dnfOf(G, col)).length, bad); } if (G.n <= 6) assert.equal(anyDNF(G), yes, g); }
  for (let mask = 0; mask < 64; mask++) { const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], G = { n: 4, edges: pairs.filter((_, i) => (mask >> i) & 1) }; assert.equal(anyDNF(G), M.allColourings(G).proper > 0); }
  // an uncoloured end (−1) makes no edge "alike": every single-literal edit of the formula, on every graph
  for (const [name, G0] of Object.entries(M.GRAPHS)) { const D = M.dnfOf(G0, M.allColourings(G0).best); for (let k = 0; k < 3; k++) for (let j = 0; j < G0.n; j++) for (const w of ['out', 'x', 'not']) { const b = 1 << j, t = D[k], E = D.slice(); E[k] = { pos: w === 'x' ? t.pos | b : t.pos & ~b, neg: w === 'not' ? t.neg | b : t.neg & ~b }; const got = M.decode(G0, E), want = G0.edges.filter(([a, c]) => got[a] >= 0 && got[a] === got[c]).length; assert.equal(M.badEdges(G0, got).length, want, name); if (!M.wrong(G0, E).length) assert.ok(!got.includes(-1) && want === 0, name); } }
  assert.equal(M.badEdges(M.GRAPHS['K4 − e'], [0, 1, 2, -1]).length, 0); assert.equal(M.badEdges(M.GRAPHS['K4 − e'], [0, -1, -1, 2]).length, 0);
  const G = M.GRAPHS['K4 − e'], col = M.allColourings(G).best; assert.equal(M.badEdges(G, col).length, 0); const c2 = col.slice(); c2[0] = col[1]; const w = M.wrong(G, M.dnfOf(G, c2)); assert.equal(w.length, 1); assert.equal(w[0].x, 0b1100); says('8.1d', '(0,0,1,1)');
});

test('8.1e: clause counts, the target’s 12 clauses, the fast elimination against a plain one, the bounds quoted', () => {
  for (const [n, a, b, c] of [[3, 216, 41, 26], [6, 1728, 298, 232], [10, 8000, 1350, 1160], [8, 4096, 696, 576], [14, 21952, 3682, 3304]]) { assert.equal((2 * n) ** 3, a); assert.equal(M.clauses(n, true).length, b); assert.equal(M.clauses(n).length, c); assert.equal(M.clauseCount(n), c); assert.equal(M.clauseIndex(n).list.length, c); }
  assert.equal(M.clauses(14).filter(M.implied).length, 12); for (let x = 0; x < 2 ** 7; x++) assert.equal(M.target(x), M.clauses(7).filter(M.implied).every((c) => M.clauseTrue(x, c, 127)));
  const n = 10, L = M.lifted(n, 3, 300, 500), C = M.clauses(n), all = (1 << n) - 1, r = M.coin(3), draw = () => Math.floor(r() * (all + 1)), S = Array.from({ length: 300 }, draw), P = Array.from({ length: 500 }, draw);
  for (const m of [0, 5, 20, 60, 150, 300]) { const keep = C.filter((c) => S.slice(0, m).every((x) => !M.target(x) || M.clauseTrue(x, c, all))); assert.equal(L.kept[m], keep.length); const seen = new Set(S.slice(0, m)); let eu = 0, nu = 0; for (const p of P) { const yes = keep.every((c) => M.clauseTrue(p, c, all)); if (yes && !M.target(p)) assert.fail('false positive'); if (!seen.has(p)) { nu++; if (yes !== M.target(p)) eu++; } } assert.equal(L.nUnseen[m], nu); if (nu) assert.ok(Math.abs(L.unseen[m] - eu / nu) < 1e-12); assert.equal(L.covered(m), seen.size); }
  const q = M.bounds(14, 0.1, 0.05); assert.deepEqual([q.dnf, q.lifted], [492, 22932]); says('8.1e', '22,932 against 492', '21,952', '3682', '3304', '12');
  const L14 = M.lifted(14, 1); assert.equal(L14.kept[1000], 12); assert.equal(L14.fp[1000], 0); assert.ok(L14.nUnseen[1000] > 1800); const L8 = M.lifted(8, 1); assert.ok(L8.covered(1000) >= 250 && L8.nUnseen[1000] < 50);
  // this page's lifted bound lies below the printed n³ ln(1/δ)/ε at every slider position; the book's own count, (2n)³ ln 3 + ln(1/δ), lies above it unless δ < about 1.5e-4
  for (let n = 5; n <= 20; n++) for (let e = 0.01; e <= 0.3001; e += 0.01) for (let i = 0; i <= 40; i++) { const d = 0.001 * 200 ** (i / 40), b = M.bounds(n, e, d); assert.ok(b.lifted < b.printed, `${n} ${e} ${d}`); const book = ((2 * n) ** 3 * Math.log(3) + Math.log(1 / d)) / e; assert.ok(book > b.printed); }
  for (const n of [5, 14, 20]) { const book = (d) => (2 * n) ** 3 * Math.log(3) + Math.log(1 / d), pr = (d) => n ** 3 * Math.log(1 / d); assert.ok(book(2e-4) > pr(2e-4) && book(1.4e-4) < pr(1.4e-4)); }
  assert.equal(M.bounds(14, 0.1, 0.05).printed, 82203); says('8.1e', '22,932 against 82,203', '1.5\\cdot10^{-4}');
  // one run under the uniform distribution, n = 14, seeds 1 to 40: the first m from which no unseen test point is wrong
  const stopAt = (L) => { let k = L.mMax; while (k > 0 && !(L.unseen[k - 1] > 0)) k--; return k; }, st = Array.from({ length: 40 }, (_, s) => stopAt(M.lifted(14, s + 1, 2000, 1000)));
  assert.deepEqual([Math.min(...st), Math.max(...st)], [161, 443]); says('8.1e', 'between 161 and 443');
  [5, 10, 20].forEach((k, i) => { const b = M.bounds(k, 0.1, 0.05); assert.deepEqual([b.dnf, b.lifted, b.printed], [[195, 932, 3745], [360, 8071, 29958], [690, 68791, 239659]][i]); });
});

test('8.1f: the RSA example, squares, balance, predictors', () => {
  assert.equal(M.enc(920), 948); assert.equal(M.dec(948), 920); assert.equal(M.power(920, 17).mults, 5); assert.equal(M.power(948, 157).mults, 11); assert.equal(M.UNITS.length, 2668); assert.equal(M.UNITS.filter((x) => x & 1).length, 1334); assert.equal(M.trialSteps(2773), 46);
  assert.equal((17 * 157) % 2668, 1); const plain = [920, 1900, 112, 1200, 718, 505, 1100, 2015, 13, 500], cipher = [948, 2342, 1084, 1444, 2663, 2390, 778, 774, 219, 1655]; plain.forEach((x, i) => assert.equal(M.enc(x), cipher[i]));
  for (const x of M.UNITS.slice(0, 300)) { const sq = M.squares(M.enc(x)); assert.equal(sq.length, 13); let p = 1; [0, 2, 3, 4, 7].forEach((k) => { p = (p * sq[k]) % 2773; }); assert.equal(p, x); }
  assert.equal(M.UNITS.filter((x) => (x & 1) === (M.enc(x) & 1)).length, 1284); says('8.1f', '1284', '46 trial divisions', '5 multiplications', '11');
  const o = M.order(1); for (const m of [0, 10, 1000, 2667]) { const P = M.predictors(o, m); assert.equal(P.nT, 2668 - m); assert.equal(P.rows.length, 4); assert.equal(P.rows[3][1], 1); } assert.equal(M.tableScore(o, 2668), 1); assert.equal(M.tableScore(o, 0), 0.5);
  // the split without repetition: a rule that bets on the training majority is never above 1/2 on the rest
  for (let s = 1; s <= 60; s++) for (const m of [10, 1000, 2600]) { const q = M.order(s), odd = q.slice(0, m).filter((x) => x & 1).length, maj = odd * 2 >= m ? 1 : 0, rest = q.slice(m); assert.ok(rest.filter((x) => (x & 1) === maj).length * 2 <= rest.length); }
  let below = 0; for (let s = 1; s <= 200; s++) { const P = M.predictors(M.order(s), 100), b = 2 * Math.sqrt(0.25 / P.nT); if (P.rows[2][1] < 0.5 - b) below++; } assert.equal(below, 67); says('8.1f', '67 of 200', '1384', '1334');
});

/** Run a view without a browser: finite numbers, dots on the panel, legend colours drawn, a short clean readout. */
function run(viz) {
  const ctl = {}, share = {}, used = new Set(); let draw, read, rows = []; const deep = (x) => { if (typeof x === 'number') assert.ok(Number.isFinite(x), 'not finite'); else if (Array.isArray(x)) x.forEach(deep); };
  const ctx = new Proxy({}, { set: (t, k, val) => { if (k === 'fillStyle' || k === 'strokeStyle') used.add(val); t[k] = val; return true; }, get: (t, k) => (k in t ? t[k] : () => {}) });
  const stage = (o) => { const el = { style: {} }, s = { o, el, view: [o.x, o.y], width: 600, height: o.height ?? 310, ctx }; return new Proxy(s, { get: (t, k) => { if (k in t) return t[k]; const [vx, vy] = t.view; if (k === 'X') return (x) => ((x - vx[0]) / (vx[1] - vx[0])) * 600; if (k === 'Y') return (y) => ((vy[1] - y) / (vy[1] - vy[0])) * t.height; if (k === 'setView') return (x, y) => { deep([x, y]); assert.ok(x[1] > x[0] && y[1] > y[0]); t.view = [x, y]; }; if (['onClick', 'setTicks'].includes(k)) return () => {};
    if (k === 'raster') return (f) => { assert.notEqual(el.style.display, 'none'); for (let i = 0; i < 300; i++) for (let j = 0; j < 300; j++) { const c = f(vx[0] + (vx[1] - vx[0]) * ((i + 0.5) / 300), vy[0] + (vy[1] - vy[0]) * ((j + 0.5) / 300)); if (c) deep(c); } };
    return (...a) => { deep(a.filter((q) => typeof q === 'number' || Array.isArray(q)).flatMap((q) => (Array.isArray(q) ? q.flat(2) : q)).filter((q) => q !== null)); assert.notEqual(el.style.display, 'none', `${o.title} is hidden`); const st = a.find((q) => q && typeof q === 'object' && !Array.isArray(q)) ?? {}; const lin = !o.xlog && !o.ylog;
      if (k === 'dot' && lin) { const e = 1e-9; assert.ok(a[0] >= t.view[0][0] - e && a[0] <= t.view[0][1] + e && a[1] >= t.view[1][0] - e && a[1] <= t.view[1][1] + e, `${o.title}: dot off the panel ${a[0]} ${a[1]}`); }
      if (k === 'dot' && !lin) { assert.ok(a[0] >= vx[0] * 0.999 && a[0] <= vx[1] * 1.001 && a[1] >= vy[0] * 0.999 && a[1] <= vy[1] * 1.001, `${o.title}: dot off the log panel ${a[0]} ${a[1]}`); }
      if (k !== 'text') { used.add(st.color); used.add(st.fill); } }; } }); };
  const add = (l, value, extra) => (ctl[l] = { value, el: {}, set(x) { this.value = x; }, ...extra });
  viz({ stage, color: (c) => c, rgb: (c) => { used.add(c); return [0, 0, 0, 1]; }, mix: (a) => a, invalidate: () => {}, onCleanup: () => {}, select: (l, o, x, q = {}) => add(l, x, { options: o.map((y) => y.value), pick(y) { this.value = y; q.onChange?.(y); } }), slider: (l, min, max, x, o = {}) => add(l, x, { min, max, fmt: o.fmt }), button: (l, f) => add(l, null, { press: f }), shareState: (k, o) => { share[k] = o; }, legend: (r) => { rows = r; }, readout: (f) => { read = f; }, render: (f) => { draw = f; } });
  return { ctl, share, go() { used.clear(); const t = performance.now(); draw(); const ms = performance.now() - t, out = read(); assert.ok(!/NaN|undefined|Infinity|null|ERROR|−0\.0+\b/.test(out), out); assert.ok(out.replace(/\*\*|\$[^$]*\$/g, 'xxxx').length <= 262, `${out.length}: ${out}`); for (const [c, l] of rows) assert.ok(used.has(c), `legend "${l}" (${c}) is not drawn: ${out}`); Object.values(ctl).forEach((c) => c.fmt?.(c.value)); return Object.assign(new String(out), { ms }); } };
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
test('8.1c view', async () => {
  const R = run(V.hardViz), c = R.ctl; for (const q of [0, 0.01, 0.1, 0.3]) for (const m of [20, 40, 80]) for (const s of [1, 2, 9]) { c['labels flipped at random'].value = q; c['points m'].value = m; R.share['plane sample'].set(s); const out = String(R.go()); if (q === 0) assert.match(out, /both are minimisers/); }
  R.share['plane sample'].set(1); c['labels flipped at random'].value = 0.1; c['points m'].value = 40; assert.match(String(R.go()), /4 labels flipped of 40.*11 mistakes.*3 mistakes/);
  c.show.value = 'spect'; assert.match(String(R.go()), /empty.*40 mistakes/); c['one pass (rule of 8.1b)'].press(); assert.match(String(R.go()), /30 mistakes/); c['exact minimiser'].press(); assert.match(String(R.go()), /15 mistakes/); const kept = R.share.conjunction.get(); assert.ok(R.share.conjunction.validate(kept));
  c.feature.value = 5; c['condition on this feature'].pick('1'); c.feature.value = 5; c['condition on this feature'].pick('0'); assert.ok(/¬F5/.test(String(R.go()))); for (let j = 1; j <= 22; j++) { c.feature.value = j; c['condition on this feature'].pick(j % 2 ? '1' : '0'); } R.go(); c['clear all conditions'].press(); R.share.conjunction.set({ pos: 1, neg: 1 }); assert.match(String(R.go()), /nobody passes/);
  c.show.value = 'cost'; R.go(); await wait(400); for (const n of [1, 13, 22]) for (const m of [10, 40, 1000]) { c['features used, n'].value = n; c['points per box search, m'].value = m; const out = String(R.go()); assert.match(out, /mistakes/); } c['features used, n'].value = 22; assert.match(String(R.go()), /127,663.*15 mistakes.*30/);
});
test('8.1d view', () => {
  const R = run(V.dnfViz), c = R.ctl; assert.match(String(R.go()), /Consistent/);
  c.vertex.value = 1; c['give it the next colour'].press(); let out = String(R.go()); for (let k = 0; k < 3; k++) { if (/Caught/.test(out)) break; c['give it the next colour'].press(); out = String(R.go()); } assert.match(out, /Caught/);
  for (const g of Object.keys(M.GRAPHS)) { c.graph.pick(g); for (const md of ['build', 'back', 'none']) { c.show.value = md; for (const k of [0, 1, 31]) { c['examples checked'].value = k; c.vertex.value = 11; R.go(); c.vertex.value = 1; R.go(); } } c.show.value = 'back'; for (let j = 1; j <= M.GRAPHS[g].n; j++) for (const t of ['0', '1', '2']) { c.vertex.value = j; c.term.value = t; c['literal of xⱼ in it'].pick(['out', 'x', 'not'][j % 3]); R.go(); } c['terms from the colouring'].press(); R.go(); }
  c.graph.pick('K4 − e'); c.show.value = 'back'; c['terms from the colouring'].press(); c.vertex.value = 1; c.term.value = '0'; c['literal of xⱼ in it'].pick('not'); out = String(R.go()); assert.match(out, /1 vertex gets no colour; no edge has both ends alike/); assert.doesNotMatch(out, /\d+ edges? ha(s|ve) both/);
  for (const g of Object.keys(M.GRAPHS)) { c.graph.pick(g); c.show.value = 'back'; for (let j = 1; j <= M.GRAPHS[g].n; j++) for (const t of ['0', '1', '2']) for (const w of ['x', 'not']) { c['terms from the colouring'].press(); c.vertex.value = j; c.term.value = t; c['literal of xⱼ in it'].pick(w); const o = String(R.go()), k = /(\d+) edges? ha/.exec(o), got = M.decode(M.GRAPHS[g], R.share['colouring and terms'].get().dnf), want = M.GRAPHS[g].edges.filter(([a, b]) => got[a] >= 0 && got[a] === got[b]).length; assert.equal(k ? Number(k[1]) : 0, want, o); } }
  c.graph.pick('K4'); c.show.value = 'none'; assert.match(String(R.go()), /none proper/); c.graph.pick('C5'); assert.match(String(R.go()), /30 proper/);
  const s = R.share['colouring and terms']; assert.ok(s.validate(s.get())); assert.ok(!s.validate({ col: [0, 1], dnf: [] }));
});
test('8.1e view', async () => {
  const R = run(V.liftViz), c = R.ctl; for (const m of [0, 1, 100, 300, 1000]) { c['training examples m'].value = m; const out = String(R.go()); if (m === 1000) assert.match(out, /12 of 3304 clauses kept/); }
  c.show.value = 'test'; c['variables n'].value = 14; c['training examples m'].value = 1; assert.match(String(R.go()), /the 1 example covers .* of the 2000 test points were seen/); for (const n of [6, 8, 14, 16]) for (const m of [0, 1, 100, 1000]) { c['variables n'].value = n; c['training examples m'].value = m; R.go(); }
  c.show.value = 'price'; R.go(); await wait(600); for (const e of [0.01, 0.1, 0.3]) for (const d of [0.001, 0.2]) { c['accuracy ε'].value = e; c['confidence δ'].value = d; R.go(); } c['accuracy ε'].value = 0.1; c['confidence δ'].value = 0.05; assert.match(String(R.go()), /492 examples.*22,932.*uniform points \(any ε, δ\): no wrong unseen test point from m = 378 on/);
});
test('8.1f view', () => {
  const R = run(V.trapViz), c = R.ctl; assert.match(String(R.go()), /920.*948.*5 multiplications.*920 in 11/);
  for (const md of ['pairs', 'learn', 'toy']) { c.show.value = md; for (const m of [0, 1, 1000, 2667, 2668]) for (const x of [1, 47, 920, 2772]) { c['pairs made, m'].value = m; c['input x'].value = x; R.go(); } }
  c.show.value = 'learn'; c['pairs made, m'].value = 2668; assert.match(String(R.go()), /no fresh input/);
  for (const m of [2569, 2600, 2667]) { c['pairs made, m'].value = m; const o = String(R.go()); assert.match(o, /too few fresh inputs for a test/); assert.doesNotMatch(o, /band|±/); } c['pairs made, m'].value = 2667; assert.match(String(R.go()), /only 1 fresh ciphertext:/);
  c['pairs made, m'].value = 2568; assert.match(String(R.go()), /100 fresh ciphertexts; a fair coin lands in 0\.5 ± 0\.100/); c['pairs made, m'].value = 1; assert.match(String(R.go()), /^1 pair, 2667 fresh ciphertexts/);
  c.show.value = 'toy'; c['pairs made, m'].value = 1; assert.match(String(R.go()), /A table of 1 pair is right/); c['pairs made, m'].value = 2668; c.show.value = 'toy'; assert.match(String(R.go()), /46 divisions.*1\.000/);
});
