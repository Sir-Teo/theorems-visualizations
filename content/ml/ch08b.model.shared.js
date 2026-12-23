// Models for ML 8.1c to 8.1f: agnostic ERM for conjunctions and boxes, the 3-colouring encoding of 3-term DNF,
// lifted clauses for 3-term DNF, and a toy RSA with predictors of the low bit. Data: ch08b.data.shared.js.
import { SPECT } from './ch08b.data.shared.js';

/** A small seeded generator (xorshift32), uniform in [0, 1). The seed is scrambled and the first 16 outputs are discarded,
 * so that seeds 1, 2, 3, … do not start from nearly the same point (plain xorshift from a small seed starts near 0). */
export function coin(seed) { let s = Math.imul((seed >>> 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0 || 1; const next = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; for (let k = 0; k < 16; k++) next(); return next; }
export const popcount = (x) => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return Math.imul((x + (x >>> 4)) & 0xf0f0f0f, 0x1010101) >>> 24; };

/* ── conjunctions on bit vectors: a conjunction is {pos, neg}, masks of the variables that must be 1 and must be 0 ── */
export const sat = (x, c) => (x & c.pos) === c.pos && (x & c.neg) === 0;
/** Mistakes of conjunction c on rows [{x, y}]: false positives and false negatives. */
export function mistakes(rows, c) { let fp = 0, fn = 0; for (const r of rows) { const p = sat(r.x, c); if (p && !r.y) fp++; else if (!p && r.y) fn++; } return { fp, fn, e: fp + fn }; }
/** The one-pass rule of 8.1b: start with all 2n literals, each positive example deletes the literals it makes false. `checks` counts literal tests. */
export function eliminate(rows, n) { const all = n >= 31 ? 0x7fffffff : (1 << n) - 1; let pos = all, neg = all, checks = 0; for (const r of rows) if (r.y) { pos &= r.x; neg &= ~r.x & all; checks += 2 * n; } return { pos, neg, checks }; }
/** Exact agnostic ERM over all conjunctions of literals of the first n variables, by branch and bound.
 * Each variable is left out, required to be 1 or required to be 0; a branch stops when the positives it has already lost exceed the best count found.
 * `leaves` counts the complete conjunctions reached; `nodes` all branches visited. The all-negative rule (a contradiction) is the start. */
export function exactERM(rows, n) {
  if (rows.length > 96) throw Error('at most 96 rows');
  const w = (f) => { const b = [0, 0, 0]; rows.forEach((r, i) => { if (f(r)) b[i >> 5] |= 1 << (i & 31); }); return b; };
  const Y = w((r) => r.y), F1 = Array.from({ length: n }, (_, j) => w((r) => (r.x >> j) & 1)), F0 = Array.from({ length: n }, (_, j) => w((r) => !((r.x >> j) & 1)));
  const P = popcount(Y[0]) + popcount(Y[1]) + popcount(Y[2]);
  let best = P, bp = -1, bn = -1, leaves = 0, nodes = 0;
  const rec = (j, a0, a1, a2, posIn, pos, neg) => {
    nodes++; if (P - posIn > best) return;
    if (j === n) { leaves++; const e = P - posIn + (popcount(a0) + popcount(a1) + popcount(a2) - posIn); if (e < best) { best = e; bp = pos; bn = neg; } return; }
    rec(j + 1, a0, a1, a2, posIn, pos, neg);
    for (const [F, p, q] of [[F1[j], pos | (1 << j), neg], [F0[j], pos, neg | (1 << j)]]) { const b0 = a0 & F[0], b1 = a1 & F[1], b2 = a2 & F[2]; rec(j + 1, b0, b1, b2, popcount(b0 & Y[0]) + popcount(b1 & Y[1]) + popcount(b2 & Y[2]), p, q); }
  };
  const all = w(() => true); rec(0, all[0], all[1], all[2], P, 0, 0);
  return { e: best, c: bp < 0 ? { pos: 1, neg: 1 } : { pos: bp, neg: bn }, leaves, nodes };
}
/** Plain exhaustive search over all 3^n conjunctions (and the contradiction); for checking only. */
export function exhaustive(rows, n) { let best = rows.filter((r) => r.y).length, count = 1; const rec = (j, pos, neg) => { if (j === n) { count++; best = Math.min(best, mistakes(rows, { pos, neg }).e); return; } rec(j + 1, pos, neg); rec(j + 1, pos | (1 << j), neg); rec(j + 1, pos, neg | (1 << j)); }; rec(0, 0, 0); return { e: best, count }; }

/** SPECT training rows. Label y = 1 for a normal diagnosis (OVERALL_DIAGNOSIS = 0); feature F(j+1) is bit j. */
export const SPECT_ROWS = SPECT.map((w) => ({ y: w[0] === '0', x: [...w.slice(1)].reduce((a, b, j) => a | (Number(b) << j), 0) }));
export const SPECT_N = 22;
/** Literals of a conjunction as text, features counted from 1: "F3 ∧ ¬F11". */
export function literals(c, n = SPECT_N) { if (c.pos & c.neg) return ['contradiction']; const out = []; for (let j = 0; j < n; j++) { if ((c.pos >> j) & 1) out.push(`F${j + 1}`); if ((c.neg >> j) & 1) out.push(`¬F${j + 1}`); } return out; }

/* ── boxes in the plane (8.1c, first view) ── */
export const TARGET = { x0: 0.22, y0: 0.3, x1: 0.68, y1: 0.78 };
/** m uniform points in the unit square, labelled by TARGET; point i is flipped when its own uniform u[i] < noise, so that raising the noise only adds flips. */
export function plane(seed, m) { const r = coin(seed), X = new Float64Array(m), Y = new Float64Array(m), U = new Float64Array(m), C = new Uint8Array(m); for (let i = 0; i < m; i++) { X[i] = r(); Y[i] = r(); U[i] = r(); C[i] = X[i] >= TARGET.x0 && X[i] <= TARGET.x1 && Y[i] >= TARGET.y0 && Y[i] <= TARGET.y1 ? 1 : 0; } return { X, Y, U, C, m }; }
export const labelled = (P, noise) => ({ X: P.X, Y: P.Y, m: P.m, L: P.C.map((c, i) => (P.U[i] < noise ? 1 - c : c)) });
/** Number of candidate boxes in n dimensions with sides at data coordinates (m distinct values per axis): (m(m+1)/2)^n. */
export const boxCount = (m, n) => ((m * (m + 1)) / 2) ** n;

/* ── 8.1d: graphs, colourings and 3-term DNF ── */
const myciel3 = () => { const E = [[1, 2], [1, 4], [1, 7], [1, 9], [2, 3], [2, 6], [2, 8], [3, 5], [3, 7], [3, 10], [4, 5], [4, 6], [4, 10], [5, 8], [5, 9], [6, 11], [7, 11], [8, 11], [9, 11], [10, 11]]; return E.map(([a, b]) => [a - 1, b - 1]); };
const ring = (k, r = 1, a0 = Math.PI / 2) => Array.from({ length: k }, (_, i) => [r * Math.cos(a0 + (2 * Math.PI * i) / k), r * Math.sin(a0 + (2 * Math.PI * i) / k)]);
/** The graphs of the page: vertices 0..n−1 with drawing positions, and edges. myciel3 is the Mycielski graph of C5 (Grötzsch graph), generated here, numbered as in the DIMACS file. */
export const GRAPHS = {
  triangle: { n: 3, pos: ring(3), edges: [[0, 1], [1, 2], [0, 2]] },
  'K4 − e': { n: 4, pos: [[-1, 0], [0, 1], [0, -1], [1, 0]], edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3]] },
  C5: { n: 5, pos: ring(5), edges: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 4]] },
  K4: { n: 4, pos: [[0, 0], ...ring(3)], edges: [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [1, 3]] },
  W5: { n: 6, pos: [[0, 0], ...ring(5)], edges: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [2, 3], [3, 4], [4, 5], [1, 5]] },
  myciel3: { n: 11, pos: (() => { const o = ring(5, 1), i = ring(5, 0.48), p = new Array(11); [0, 1, 2, 4, 3].forEach((u, k) => { p[u] = o[k]; p[u + 5] = i[k]; }); p[10] = [0, 0]; return p; })(), /* outer cycle 1-2-3-5-4 of the file; vertex u+5 copies the neighbours of u */ edges: myciel3() },
};
/** Examples of the encoding: v(i) = 0 at i, 1 elsewhere (positive); e(i,j) = 0 at i and j (negative). Bit j is x_(j+1). */
export function examples(G) { const all = (1 << G.n) - 1; return [...Array.from({ length: G.n }, (_, i) => ({ x: all & ~(1 << i), y: true, v: [i] })), ...G.edges.map(([i, j]) => ({ x: all & ~(1 << i) & ~(1 << j), y: false, v: [i, j] }))]; }
/** Term of colour c: the conjunction of x_j over all vertices j that do not have colour c. */
export const termOf = (G, col, c) => ({ pos: col.reduce((a, k, j) => (k === c ? a : a | (1 << j)), 0), neg: 0 });
export const dnfOf = (G, col) => [0, 1, 2].map((c) => termOf(G, col, c));
/** Index of the first term that x satisfies, or −1. */
export const firstTerm = (x, dnf) => dnf.findIndex((t) => sat(x, t));
/** Examples the DNF gets wrong, in order. */
export const wrong = (G, dnf) => examples(G).filter((ex) => (firstTerm(ex.x, dnf) >= 0) !== ex.y);
/** Colouring read off a DNF: vertex i gets the colour of the first term that v(i) satisfies (−1 if none). */
export const decode = (G, dnf) => examples(G).slice(0, G.n).map((ex) => firstTerm(ex.x, dnf));
/** Edges whose two ends have one colour; an end without a colour (−1) counts for no edge. */
export const badEdges = (G, col) => G.edges.filter(([i, j]) => col[i] === col[j] && col[i] >= 0);
/** All 3^n colourings: the number of proper ones, the fewest edges with both ends one colour, and one colouring that attains it. */
export function allColourings(G) {
  const n = G.n, col = new Array(n).fill(0); let proper = 0, fewest = Infinity, best = null, checks = 0;
  for (let k = 0; k < 3 ** n; k++) { let q = k; for (let i = 0; i < n; i++) { col[i] = q % 3; q = Math.floor(q / 3); } let bad = 0; for (const [i, j] of G.edges) { checks++; if (col[i] === col[j]) bad++; } if (!bad) proper++; if (bad < fewest) { fewest = bad; best = col.slice(); } }
  return { proper, fewest, best, count: 3 ** n, checks };
}
/** Minimum vertex cover size by brute force (for the Angluin–Laird reduction on myciel3). */
export function minCover(G) { let best = G.n; for (let s = 0; s < 2 ** G.n; s++) if (G.edges.every(([i, j]) => ((s >> i) | (s >> j)) & 1)) best = Math.min(best, popcount(s)); return best; }

/* ── 8.1e: lifted clauses ── */
/** All clauses of 1 to 3 distinct literals over n variables; tautologies (x and ¬x together) are left out unless `taut`. Each is {pos, neg}: true at x when x has a 1 in pos or a 0 in neg. */
export function clauses(n, taut = false) {
  const lits = []; for (let j = 0; j < n; j++) lits.push([j, 1], [j, 0]); const out = [];
  const add = (ls) => { let pos = 0, neg = 0; for (const [j, b] of ls) { if (b) pos |= 1 << j; else neg |= 1 << j; } if (!taut && (pos & neg)) return; out.push({ pos, neg }); };
  for (let a = 0; a < lits.length; a++) { add([lits[a]]); for (let b = a + 1; b < lits.length; b++) { add([lits[a], lits[b]]); for (let c = b + 1; c < lits.length; c++) add([lits[a], lits[b], lits[c]]); } }
  return out;
}
export const clauseTrue = (x, c, all) => (x & c.pos) !== 0 || (~x & all & c.neg) !== 0;
/** Number of clauses with 1–3 distinct literals that are not tautologies: 2n + 4·C(n,2) + 8·C(n,3). */
export const clauseCount = (n) => 2 * n + 2 * n * (n - 1) + (4 * n * (n - 1) * (n - 2)) / 3;
/** The hidden target (x1 ∧ ¬x2) ∨ (x3 ∧ x4 ∧ ¬x5) ∨ (¬x6 ∧ x7), as terms {pos, neg}. */
export const TERMS = [{ pos: 0b1, neg: 0b10 }, { pos: 0b1100, neg: 0b10000 }, { pos: 0b1000000, neg: 0b100000 }];
export const target = (x) => TERMS.some((t) => sat(x, t));
/** Clauses implied by the target: a non-tautological clause of at most 3 literals is implied exactly when it shares a literal with each term. */
export const implied = (c) => TERMS.every((t) => (c.pos & t.pos) || (c.neg & t.neg));
/** Clauses of 1–3 literals on distinct variables, in a fixed order, with a slot number each: a < b < c, n stands for "no variable"; bit k of s says that the k-th literal is positive. */
export function clauseIndex(n) {
  const N1 = n + 1, slot = (a, b, c, s) => ((a * N1 + b) * N1 + c) * 8 + s, list = [];
  const mk = (vars, s) => { let pos = 0, neg = 0; vars.forEach((j, k) => { if ((s >> k) & 1) pos |= 1 << j; else neg |= 1 << j; }); list.push({ pos, neg, slot: slot(vars[0], vars[1] ?? n, vars[2] ?? n, s) }); };
  for (let a = 0; a < n; a++) { for (let s = 0; s < 2; s++) mk([a], s); for (let b = a + 1; b < n; b++) { for (let s = 0; s < 4; s++) mk([a, b], s); for (let c = b + 1; c < n; c++) for (let s = 0; s < 8; s++) mk([a, b, c], s); } }
  /** Slots of the clauses that are false at x: every clause made of literals false at x (x_j false when bit j is 0). */
  const falseAt = (x, f) => { const sg = (j) => 1 - ((x >> j) & 1); for (let a = 0; a < n; a++) { const sa = sg(a); f(slot(a, n, n, sa)); for (let b = a + 1; b < n; b++) { const sb = sa | (sg(b) << 1); f(slot(a, b, n, sb)); for (let c = b + 1; c < n; c++) f(slot(a, b, c, sb | (sg(c) << 2))); } } };
  return { list, falseAt, size: N1 * N1 * N1 * 8 };
}
/**
 * Elimination on lifted examples for n variables, with mMax uniform training points and nTest uniform test points.
 * Every clause gets its deletion time: the index of the first positive example that makes it false (Infinity if none does).
 * A test point p gets T = the largest deletion time among the clauses false at p: the learned 3-CNF says yes at p from m = T on.
 * Returns per-m curves: kept clauses, positives seen, errors on test points not yet seen in training and on those already seen.
 * The algorithm evaluates all N clauses on each positive example (N per example in `cost`); this code visits only the clauses false there, which gives the same result.
 */
export function lifted(n, seed, mMax = 1000, nTest = 2000) {
  const { list, falseAt, size } = clauseIndex(n), all = 2 ** n, r = coin(seed), draw = () => Math.floor(r() * all);
  const S = Array.from({ length: mMax }, draw), Ty = S.map(target), del = new Float64Array(size).fill(Infinity);
  S.forEach((x, i) => { if (Ty[i]) falseAt(x, (k) => { if (del[k] === Infinity) del[k] = i + 1; }); });
  const first = new Map(); S.forEach((x, i) => { if (!first.has(x)) first.set(x, i + 1); });
  const P = Array.from({ length: nTest }, draw), T = P.map((p) => { let t = 0; falseAt(p, (k) => { if (del[k] > t) t = del[k]; }); return t; });
  const L = mMax + 2, d = { eu: new Int32Array(L), es: new Int32Array(L), nu: new Int32Array(L), fp: new Int32Array(L) }, span = (a, from, to) => { if (from > mMax || to < from) return; a[from]++; a[Math.min(to, mMax) + 1]--; };
  P.forEach((p, i) => { const s = first.get(p) ?? Infinity, t = T[i]; span(d.nu, 0, s - 1); if (target(p)) { span(d.eu, 0, Math.min(t, s) - 1); span(d.es, s, t - 1); } else { span(d.eu, t, s - 1); span(d.es, Math.max(t, s), Infinity); span(d.fp, t, Infinity); } });
  const run = (a) => { const o = new Int32Array(mMax + 1); let c = 0; for (let m = 0; m <= mMax; m++) o[m] = c += a[m]; return o; };
  const eu = run(d.eu), es = run(d.es), nu = run(d.nu), fp = run(d.fp), kept = new Int32Array(mMax + 1), pos = new Int32Array(mMax + 1), delAt = new Int32Array(mMax + 2);
  const clauseDel = list.map((c) => del[c.slot]); for (const t of clauseDel) if (t !== Infinity) delAt[t]++;
  kept[0] = list.length; for (let m = 1; m <= mMax; m++) { kept[m] = kept[m - 1] - delAt[m]; pos[m] = pos[m - 1] + (Ty[m - 1] ? 1 : 0); }
  const unseen = Float64Array.from(nu, (u, m) => (u ? eu[m] / u : NaN)), seen = Float64Array.from(nu, (u, m) => (nTest - u ? es[m] / (nTest - u) : NaN));
  const cover = new Int32Array(mMax + 1); for (const t of first.values()) cover[t]++; for (let m = 1; m <= mMax; m++) cover[m] += cover[m - 1];
  const overall = Float64Array.from(eu, (x, m) => (x + es[m]) / nTest);
  return { list, clauseDel, kept, pos, unseen, seen, overall, nUnseen: nu, fp, nTest, mMax, n, N: list.length, cost: (m) => pos[m] * list.length, seenAt: (x) => first.get(x) ?? Infinity, covered: (m) => cover[Math.min(m, mMax)] };
}
/** Sample sizes from the finite-class bound m ≥ (ln|H| + ln(1/δ))/ε, rounded up: 3-term DNF (|H| ≤ 3^(3n)), lifted conjunctions (|H| ≤ 2^N), and the book's printed n³ ln(1/δ)/ε. */
export const bounds = (n, eps, delta) => ({ dnf: Math.ceil((3 * n * Math.log(3) + Math.log(1 / delta)) / eps), lifted: Math.ceil((clauseCount(n) * Math.LN2 + Math.log(1 / delta)) / eps), printed: Math.ceil((n ** 3 * Math.log(1 / delta)) / eps) });

/* ── 8.1f: toy RSA (Rivest, Shamir and Adleman 1978, §VIII) ── */
export const RSA = { p: 47, q: 59, N: 2773, phi: 2668, e: 17, d: 157 };
/** x^k mod N by square and multiply; also returns the number of multiplications. */
export function power(x, k, N = RSA.N) { let r = 1, b = x % N, mults = 0, first = true; for (let bit = Math.floor(Math.log2(k)); bit >= 0; bit--) { if (!first) { r = (r * r) % N; mults++; } if ((k >> bit) & 1) { if (first) { r = b; first = false; } else { r = (r * b) % N; mults++; } } } return { value: r, mults }; }
export const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
export const UNITS = Array.from({ length: RSA.N }, (_, x) => x).filter((x) => gcd(x, RSA.N) === 1);
export const enc = (x) => power(x, RSA.e).value, dec = (c) => power(c, RSA.d).value;
/** Kearns and Valiant's example: c and its successive squares c, c^2, c^4, …, ⌈log2 N⌉ + 1 numbers in all. */
export const squares = (c) => { const out = [c % RSA.N]; for (let i = 0; i < Math.ceil(Math.log2(RSA.N)); i++) out.push((out[i] * out[i]) % RSA.N); return out; };
const BITS = Math.ceil(Math.log2(RSA.N));
/** A shuffled order of the units for a seed: the first m are the training x, the rest give fresh test inputs. */
export function order(seed) { const r = coin(seed), a = UNITS.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Predictors of the low bit of x from c = x^e mod N, trained on the first m of `ord` and scored on the rest (sampling without repetition).
 * A rule that bets on the training majority of x's low bit is left out: odd and even x are exactly balanced (1334 each), so on the rest it is always at or below 1/2. */
export function predictors(ord, m) {
  const train = ord.slice(0, m).map((x) => [enc(x), x & 1]), test = ord.slice(m).map((x) => [enc(x), x & 1]), nT = test.length;
  const sortedC = train.map((t) => t[0]).sort((a, b) => a - b), lab = new Map(train);
  const nearNum = (c) => { if (!m) return 0; let lo = 0, hi = sortedC.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (sortedC[mid] < c) lo = mid + 1; else hi = mid; } let b = sortedC[lo]; if (lo > 0 && c - sortedC[lo - 1] <= b - c) b = sortedC[lo - 1]; return lab.get(b); };
  const nearBits = (c) => { if (!m) return 0; let bd = 99, votes = 0, cnt = 0; for (const [tc, y] of train) { const d = popcount(tc ^ c); if (d < bd) { bd = d; votes = y; cnt = 1; } else if (d === bd) { votes += y; cnt++; } } return votes * 2 > cnt ? 1 : 0; }; // a tie says 0, a fixed default that does not depend on the training labels
  const score = (f) => (nT ? test.filter(([c, y]) => f(c) === y).length / nT : NaN);
  return { m, nT, rows: [['nearest c, as a number', score(nearNum)], ['nearest c, in its 12 bits', score(nearBits)], ['low bit of c or its flip', score(m && train.filter(([c, y]) => (c & 1) === y).length * 2 < m ? (c) => 1 - (c & 1) : (c) => c & 1)], ['with the key d', score((c) => dec(c) & 1)]], bits: BITS };
}
/** A table of the first m pairs of `ord`: right on every input it has seen; on the others it says 0 (a fixed guess, so that the split does not bias it). Share right over all units. */
export function tableScore(ord, m) { return (m + ord.slice(m).filter((x) => !(x & 1)).length) / ord.length; }
/** Trial division: the number of divisors tried, from 2 up, before a factor of N is found. */
export function trialSteps(N) { for (let k = 2; k * k <= N; k++) if (N % k === 0) return k - 1; return null; }
