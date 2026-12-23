// Computational Complexity, chapter 7, lessons 7.1 to 7.4: exact models. Nothing is estimated here; every count is a finished enumeration
// or an exact recurrence, and every permanent and determinant is computed in whole numbers (or in quarters, for the row operation of 7.4).
import { parseBool, truthTable, randomDNF, astText } from './ch03.shared.js';

/** A formula as text; chains of the same “and”, “or” or “exclusive or” need no inner brackets. */
export function formulaText(a, outer = '') {
  if (a.t === 'var' || a.t === 'const' || a.t === 'not') return a.t === 'not' ? `¬${formulaText(a.a, 'not')}` : astText(a);
  const flat = a.t === 'and' || a.t === 'or' || a.t === 'xor', s = `${formulaText(a.a, flat ? a.t : 'other')} ${{ and: '∧', or: '∨', xor: '⊕', imp: '→', iff: '↔' }[a.t]} ${formulaText(a.b, flat ? a.t : 'other')}`;
  return !outer || outer === a.t ? s : `(${s})`;
}
export const popcount = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
/** Small seeded generator (mulberry32) with values in [0, 1). */
export function coin(seed) { let a = (Math.imul(seed, 2654435769) ^ 0x5bd1e995) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 7.1 counting models ── */
export const MAX_VARS = 10;
/** A typed formula: { ok, ast, vars, bits, running, first, count } with running[k] = models among the first k rows; first = -1 if there is none. */
export function countTyped(src) {
  const text = String(src); if (text.length > 200) return { ok: false, error: 'use at most 200 characters' };
  const F = parseBool(text); if (!F.ok) return F;
  if (!F.vars.length) return { ok: false, error: 'use at least one variable' };
  if (F.vars.length > MAX_VARS) return { ok: false, error: `use at most ${MAX_VARS} different letters` };
  const bits = truthTable(F.ast, F.vars), running = [0]; bits.forEach((b, k) => running.push(running[k] + b));
  return { ok: true, ast: F.ast, vars: F.vars, bits, running, first: bits.indexOf(1), count: running.at(-1) };
}
export const DNF_N = 8;
/** m random terms of k distinct literals over DNF_N variables: masks of positive and negative literals. */
export function randomTerms(seed, m, k) { return randomDNF(coin(seed), DNF_N, m, k).map((t) => t.reduce((a, l) => { if (l > 0) a.pos |= 1 << (l - 1); else a.neg |= 1 << (-l - 1); return a; }, { pos: 0, neg: 0 })); }
export const inTerm = (x, t) => (x & t.pos) === t.pos && (x & t.neg) === 0;
/** Union of the terms by looking at every point, and the partial sums of inclusion–exclusion by the number of terms met. */
export function dnfCount(terms, n = DNF_N) {
  const cover = Array.from({ length: 2 ** n }, (_, x) => terms.reduce((a, t) => a + inTerm(x, t), 0)), byOrder = Array(terms.length + 1).fill(0);
  for (let S = 1; S < 2 ** terms.length; S++) { let pos = 0, neg = 0; terms.forEach((t, i) => { if ((S >> i) & 1) { pos |= t.pos; neg |= t.neg; } }); if (!(pos & neg)) byOrder[popcount(S)] += 2 ** (n - popcount(pos | neg)); }
  const partial = []; let s = 0; for (let r = 1; r <= terms.length; r++) { s += (r % 2 ? 1 : -1) * byOrder[r]; partial.push(s); }
  return { cover, count: cover.filter(Boolean).length, sizes: terms.map((t) => 2 ** (n - popcount(t.pos | t.neg))), partial, intersections: 2 ** terms.length - 1 };
}
/** A path 0-1-…-(n-1) with c extra edges between vertices at distance 2 or more, in a seeded order (so that more extra edges only add edges). */
export function chordGraph(n, c, seed) {
  const all = []; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) all.push([i, j]);
  const r = coin(seed); for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return { n, path: Array.from({ length: n - 1 }, (_, i) => [i, i + 1]), chords: all.slice(0, c) };
}
/** Independent sets counted vertex by vertex. After step i the table has one row per possible choice on the vertices that still have a later neighbour;
 * tables[i] lists the rows as [chosen remembered vertices as a bit mask, number of models]. */
export function countIndependent({ n, path, chords }) {
  const edges = [...path, ...chords], last = Array(n).fill(-1), nb = Array(n).fill(0);
  for (const [i, j] of edges) { last[i] = Math.max(last[i], j); last[j] = Math.max(last[j], i); nb[i] |= 1 << j; nb[j] |= 1 << i; }
  let table = new Map([[0, 1]]); const rows = [], keep = [], prefix = [], tables = [];
  for (let i = 0; i < n; i++) {
    let mask = 0; for (let k = 0; k <= i; k++) if (last[k] > i) mask |= 1 << k;
    const next = new Map(), add = (s, w) => next.set(s & mask, (next.get(s & mask) ?? 0) + w);
    for (const [s, w] of table) { add(s, w); if (!(s & nb[i])) add(s | (1 << i), w); }
    table = next; tables.push([...table].sort((a, b) => a[0] - b[0])); rows.push(table.size); prefix.push([...table.values()].reduce((a, b) => a + b, 0)); keep.push(Array.from({ length: n }, (_, k) => k).filter((k) => (mask >> k) & 1));
  }
  return { count: prefix.at(-1), prefix, rows, keep, tables, work: rows.reduce((a, b) => a + b, 0) };
}
export function bruteIndependent({ n, path, chords }) { const e = [...path, ...chords].map(([i, j]) => (1 << i) | (1 << j)); let c = 0; for (let s = 0; s < 2 ** n; s++) if (e.every((m) => (s & m) !== m)) c++; return c; }

/* ── 7.2 accepting paths and satisfying assignments ── */
// A machine is { states, start, accept, rules: { state: { symbol: [[write, move, next], …] } } } with one or two options per rule.
// A missing rule rejects. Accepting and rejecting configurations repeat until the last row.
const R = (w, q) => [w, 1, q];
export const NTMS = {
  one: { name: 'mark one 1', states: ['s', 'd', 'yes', 'no'], accept: 'yes', reject: 'no', start: 's', rules: { s: { 0: [R('0', 's')], 1: [R('1', 's'), R('X', 'd')] }, d: { 0: [R('0', 'd')], 1: [R('1', 'd')], _: [['_', 0, 'yes']] } } },
  two: { name: 'mark two 1s', states: ['s', 'm', 'd', 'yes', 'no'], accept: 'yes', reject: 'no', start: 's', rules: { s: { 0: [R('0', 's')], 1: [R('1', 's'), R('X', 'm')] }, m: { 0: [R('0', 'm')], 1: [R('1', 'm'), R('X', 'd')] }, d: { 0: [R('0', 'd')], 1: [R('1', 'd')], _: [['_', 0, 'yes']] } } },
  odd: { name: 'mark an odd number of 1s', states: ['e', 'o', 'yes', 'no'], accept: 'yes', reject: 'no', start: 'e', rules: { e: { 0: [R('0', 'e')], 1: [R('1', 'e'), R('X', 'o')] }, o: { 0: [R('0', 'o')], 1: [R('1', 'o'), R('X', 'e')], _: [['_', 0, 'yes']] } } },
  pair: { name: 'mark a 1 with a 1 after it', states: ['s', 'c', 'd', 'yes', 'no'], accept: 'yes', reject: 'no', start: 's', rules: { s: { 0: [R('0', 's')], 1: [R('1', 's'), R('X', 'c')] }, c: { 1: [R('1', 'd')] }, d: { 0: [R('0', 'd')], 1: [R('1', 'd')], _: [['_', 0, 'yes']] } } },
};
export const options = (m, q, s) => (q === m.accept || q === m.reject ? [[s, 0, q]] : m.rules[q]?.[s] ?? [[s, 0, m.reject]]);
/** All computation paths of T = |input| + 1 steps, by running the machine. A path is { choices: [0 | 1 | null per step], rows: [{ tape, head, state }], accept }. */
export function allPaths(m, input) {
  const T = input.length + 1, out = [];
  (function go(rows, choices) {
    const c = rows.at(-1); if (choices.length === T) { out.push({ choices, rows, accept: c.state === m.accept }); return; }
    const opts = options(m, c.state, c.tape[c.head]);
    opts.forEach(([w, d, q], k) => { const tape = c.tape.slice(); tape[c.head] = w; go([...rows, { tape, head: c.head + d, state: q }], [...choices, opts.length > 1 ? k : null]); });
  })([{ tape: [...input, '_'], head: 0, state: m.start }], []);
  return out;
}
const SYMS = ['0', '1', 'X', '_'];
/** The Cook–Levin formula: variables for symbols, head, state and one choice bit per step. `tidy` adds the clauses that set a choice bit to 0 when the machine has no choice. */
export function tableau(m, input, tidy = true) {
  const T = input.length + 1, L = input.length + 1, Q = m.states, per = L * SYMS.length + L + Q.length, cl = [];
  const C = (t, i, s) => 1 + t * per + i * SYMS.length + SYMS.indexOf(s), H = (t, i) => 1 + t * per + L * SYMS.length + i, S = (t, q) => 1 + t * per + L * SYMS.length + L + Q.indexOf(q), D = (t) => 1 + (T + 1) * per + t, n = (T + 1) * per + T;
  const one = (vs) => { cl.push(vs); for (let a = 0; a < vs.length; a++) for (let b = a + 1; b < vs.length; b++) cl.push([-vs[a], -vs[b]]); };
  for (let t = 0; t <= T; t++) { for (let i = 0; i < L; i++) one(SYMS.map((s) => C(t, i, s))); one(Array.from({ length: L }, (_, i) => H(t, i))); one(Q.map((q) => S(t, q))); }
  [...input, '_'].forEach((s, i) => cl.push([C(0, i, s)])); cl.push([H(0, 0)], [S(0, m.start)], [S(T, m.accept)]);
  for (let t = 0; t < T; t++) for (let i = 0; i < L; i++) for (const s of SYMS) {
    cl.push([H(t, i), -C(t, i, s), C(t + 1, i, s)]);
    for (const q of Q) {
      const here = [-H(t, i), -S(t, q), -C(t, i, s)], opts = options(m, q, s);
      opts.forEach(([w, d, q2], k) => { const pre = opts.length > 1 ? [...here, k ? -D(t) : D(t)] : here; if (i + d >= L) { cl.push(pre); return; } cl.push([...pre, C(t + 1, i, w)], [...pre, H(t + 1, i + d)], [...pre, S(t + 1, q2)]); });
      if (opts.length === 1 && tidy) cl.push([...here, -D(t)]);
    }
  }
  const read = (a) => ({ choices: Array.from({ length: T }, (_, t) => (a[D(t)] > 0 ? 1 : 0)), rows: Array.from({ length: T + 1 }, (_, t) => ({ tape: Array.from({ length: L }, (_, i) => SYMS.find((s) => a[C(t, i, s)] > 0)), head: Array.from({ length: L }, (_, i) => i).find((i) => a[H(t, i)] > 0), state: Q.find((q) => a[S(t, q)] > 0) })) });
  return { n, clauses: cl, first: Array.from({ length: T }, (_, t) => D(t)), read, T, L };
}
/** Every satisfying assignment of a CNF, by unit propagation and branching (variables in `first` are tried first). Assignments are Int8Arrays of ±1. */
export function models(n, clauses, first = []) {
  const occ = Array.from({ length: 2 * n + 2 }, () => []), at = (l) => (l > 0 ? 2 * l : -2 * l + 1), a = new Int8Array(n + 1), out = []; clauses.forEach((c) => c.forEach((l) => occ[at(l)].push(c)));
  const val = (l) => (l > 0 ? a[l] : -a[-l]), order = [...first, ...Array.from({ length: n }, (_, i) => i + 1)];
  const set = (l, trail) => { a[Math.abs(l)] = Math.sign(l); trail.push(Math.abs(l)); };
  const spread = (trail, from) => { for (let k = from; k < trail.length; k++) { const l = a[trail[k]] * trail[k]; for (const c of occ[at(-l)]) { let free = 0, count = 0, sat = false; for (const x of c) { const v = val(x); if (v > 0) { sat = true; break; } if (!v) { free = x; count++; } } if (sat) continue; if (!count) return false; if (count === 1) set(free, trail); } } return true; };
  const undo = (trail, k) => { while (trail.length > k) a[trail.pop()] = 0; };
  const trail = []; for (const c of clauses) if (c.length === 1) { const v = val(c[0]); if (v < 0) return out; if (!v) set(c[0], trail); } if (!spread(trail, 0)) return out;
  (function search() { const v = order.find((x) => !a[x]); if (!v) { out.push(a.slice()); return; } for (const s of [-1, 1]) { const k = trail.length; set(s * v, trail); if (spread(trail, k)) search(); undo(trail, k); } })();
  return out;
}
/** Paths and models together: match[k] = index of the accepting path that model k describes (checked row by row), -1 if none. */
export function matching(id, input, tidy) {
  const m = NTMS[id], paths = allPaths(m, input), F = tableau(m, input, tidy), key = (rows) => rows.map((r) => r.tape.join('') + r.head + r.state).join('|'), where = new Map(paths.map((p, i) => [key(p.rows), i]));
  const sols = models(F.n, F.clauses, F.first).map(F.read), match = sols.map((s) => where.get(key(s.rows)) ?? -1), order = sols.map((_, k) => k).sort((x, y) => match[x] - match[y] || x - y);
  return { paths, accepting: paths.filter((p) => p.accept).length, sols: order.map((k) => sols[k]), match: order.map((k) => match[k]), vars: F.n, clauses: F.clauses.length, T: F.T, L: F.L };
}
/** Splitting x1 ∨ … ∨ xk into three-literal clauses. 'chain' = textbook, 'exact' = each new letter is defined, 'pad' = a two-literal clause filled up with a free letter. */
export function split(kind, k) {
  if (kind === 'pad') return { k: 2, z: 1, clause: [1, 2], clauses: [[1, 2, 3], [1, 2, -3]] };
  const z = (i) => k + i, m = k - 3, clauses = [[1, 2, z(1)]];
  if (kind === 'chain') { for (let i = 1; i < m; i++) clauses.push([-z(i), i + 2, z(i + 1)]); clauses.push([-z(m), k - 1, k]); } else for (let i = 1; i <= m; i++) { const b = i < m ? z(i + 1) : k; clauses.push([-z(i), i + 2, b], [z(i), -(i + 2)], [z(i), -b]); }
  return { k, z: m, clause: Array.from({ length: k }, (_, i) => i + 1), clauses };
}
/** For every setting x of the original letters (x_j = bit j-1): the settings of the new letters that satisfy all short clauses. */
export function extensions(S) {
  const ok = (w) => S.clauses.every((c) => c.some((l) => ((w >> (Math.abs(l) - 1)) & 1) === (l > 0 ? 1 : 0)));
  const list = Array.from({ length: 2 ** S.k }, (_, x) => Array.from({ length: 2 ** S.z }, (_, y) => y).filter((y) => ok(x | (y << S.k))));
  return { list, total: list.reduce((a, l) => a + l.length, 0), models: 2 ** S.k - 1 };
}

/* ── 7.3 permanents and gadgets ── */
/** Permanent by rows over sets of used columns (sparse matrices with up to 30 rows). */
export function per(A) {
  const n = A.length; let table = new Map([[0, 1]]);
  for (const row of A) { const next = new Map(); for (const [m, w] of table) for (let j = 0; j < n; j++) if (row[j] && !((m >> j) & 1)) { const k = m | (1 << j); next.set(k, (next.get(k) ?? 0) + w * row[j]); } table = next; for (const [k, w] of table) if (!w) table.delete(k); }
  return table.get(2 ** n - 1) ?? 0;
}
/** All cycle covers with nonzero weight, as permutations i → p[i]. */
export function covers(A) { const n = A.length, out = [], p = []; (function go(i, used, w) { if (i === n) { out.push({ p: p.slice(), w }); return; } for (let j = 0; j < n; j++) if (A[i][j] && !((used >> j) & 1)) { p[i] = j; go(i + 1, used | (1 << j), w * A[i][j]); } })(0, 0, 1); return out; }
export const cycles = (p) => { const seen = new Set(), out = []; p.forEach((_, i) => { if (seen.has(i)) return; const c = []; for (let j = i; !seen.has(j); j = p[j]) { seen.add(j); c.push(j); } out.push(c); }); return out; };
export const sign = (p) => (cycles(p).reduce((a, c) => a + c.length - 1, 0) % 2 ? -1 : 1);
/** Determinant in whole numbers (Bareiss elimination, BigInt). */
export function det(M) { const n = M.length, A = M.map((r) => r.map(BigInt)); let s = 1n, prev = 1n; for (let k = 0; k < n - 1; k++) { let p = k; while (p < n && !A[p][k]) p++; if (p === n) return 0; if (p !== k) { [A[k], A[p]] = [A[p], A[k]]; s = -s; } for (let i = k + 1; i < n; i++) for (let j = k + 1; j < n; j++) A[i][j] = (A[i][j] * A[k][k] - A[i][k] * A[k][j]) / prev; prev = A[k][k]; } return Number(s * A[n - 1][n - 1]); }
/** The clause component of Ben-Dor and Halevi (their appendix A). Inputs 1, 2, 3 enter nodes 0, 1, 2; their outputs leave nodes 4, 3, 2. */
export const CLAUSE = [[1, 0, 0, 0, 2, 0, 0], [0, 1, 0, 3, 0, 0, 0], [0, 0, 0, -1, -1, 1, 1], [0, 0, -1, 2, -1, 1, 1], [0, 0, -1, -1, 1, 1, 1], [0, 0, 1, 1, 1, 2, -1], [0, 0, 1, 1, 1, 0, 1]];
export const IN = [0, 1, 2], OUT = [4, 3, 2];
export const unsigned = CLAUSE.map((r) => r.map(Math.abs));
/** What is left of the component when the inputs in the set `a` and the outputs in the set `b` (bit masks) are used from outside: columns of entered nodes and rows of left nodes go. */
export function inside(a, b, G = CLAUSE) { const cols = new Set(IN.filter((_, i) => (a >> i) & 1)), rows = new Set(OUT.filter((_, i) => (b >> i) & 1)); return G.filter((_, i) => !rows.has(i)).map((r) => r.filter((_, j) => !cols.has(j))); }
export function patternValue(a, b, G = CLAUSE) { if (popcount(a) !== popcount(b)) return null; const c = covers(inside(a, b, G)); return { n: c.length, plus: c.filter((x) => x.w > 0).reduce((s, x) => s + x.w, 0), minus: c.filter((x) => x.w < 0).reduce((s, x) => s + x.w, 0), sum: c.reduce((s, x) => s + x.w, 0) }; }
/** "1 2 -3, -1 2 3" → clauses; up to 3 clauses of 1 to 3 literals over x1, x2, x3. */
export function parseClauses(src) {
  const parts = String(src).split(/[,;]/).map((s) => s.trim()); if (!parts.length || parts.length > 3 || parts.some((p) => !p)) return { ok: false, error: 'give 1 to 3 clauses, with commas between them' };
  const cl = []; for (const p of parts) { const t = p.split(/\s+/); if (t.length > 3 || t.some((x) => !/^[-−]?[123]$/.test(x))) return { ok: false, error: 'a clause has 1 to 3 of the numbers 1, 2, 3, with a minus for “not”' }; cl.push(t.map((x) => Number(x.replace('−', '-')))); }
  return { ok: true, clauses: cl, n: Math.max(...cl.flat().map(Math.abs)) };
}
/** The graph of a formula: nodes 0..n-1 for the variables, then 7 per clause. From node x a true-cycle runs through the clauses that contain x, a false-cycle through those that contain ¬x. `only` (a bit mask) keeps one of the two first edges at each variable. */
export function formulaMatrix(n, cl, only = null, G = CLAUSE) {
  const N = n + 7 * cl.length, M = Array.from({ length: N }, () => Array(N).fill(0));
  cl.forEach((_, j) => { for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) M[n + 7 * j + r][n + 7 * j + c] = G[r][c]; });
  for (let x = 1; x <= n; x++) for (const s of [1, -1]) {
    let cur = x - 1, start = true; const go = (to) => { if (!(start && only !== null && ((only >> (x - 1)) & 1) !== (s > 0 ? 1 : 0))) M[cur][to]++; start = false; };
    cl.forEach((c, j) => c.forEach((l, k) => { if (l === s * x) { go(n + 7 * j + IN[k]); cur = n + 7 * j + OUT[k]; } })); go(x - 1);
  }
  return M;
}
export const satisfies = (cl, a) => cl.map((c) => c.some((l) => ((a >> (Math.abs(l) - 1)) & 1) === (l > 0 ? 1 : 0)));
export function formulaSums(n, cl) { const M = formulaMatrix(n, cl), sums = Array.from({ length: 2 ** n }, (_, a) => per(formulaMatrix(n, cl, a))); return { M, per: per(M), det: det(M), sums, count: sums.filter((_, a) => satisfies(cl, a).every(Boolean)).length }; }

/* ── 7.4 permanent and determinant ── */
export const addRow = (A, t) => A.map((r, i) => (i === 1 ? r.map((x, j) => x + t * A[0][j]) : r));
/** Sum over permutations, with and without sign; exact for entries that are multiples of 1/4. */
export function twoSums(A) { const terms = covers(A.map((r) => r.map((x) => (x === 0 ? 1e-300 : x)))).map(({ p }) => ({ p, sign: sign(p), w: p.reduce((a, j, i) => a * A[i][j], 1) })); return { terms, per: terms.reduce((a, t) => a + t.w, 0), det: terms.reduce((a, t) => a + t.sign * t.w, 0) }; }
export function lnFact(n) { let s = 0; for (let k = 2; k <= n; k++) s += Math.log(k); return s; }
/** Multiplications (and divisions) of each method, as base-10 logarithms: expansion n!(n-1), Ryser with Gray code (2^n-1)(n-1), the ±1 formula 2^(n-1)(n-1), elimination (n³-n)/3 + n-1. */
export const work = (n) => ({ expand: lnFact(n) / Math.LN10 + Math.log10(n - 1), ryser: Math.log10((2 ** n - 1) * (n - 1)), plusminus: Math.log10(2 ** (n - 1) * (n - 1)), gauss: Math.log10((n ** 3 - n) / 3 + n - 1) });
/** Ryser's formula and the ±1 formula with one column (row) changed per step, counting every multiplication and addition. */
export function ryserGray(A) { const n = A.length, s = Array(n).fill(0); let mul = 0, add = 0, tot = 0, g = 0; for (let k = 1; k < 2 ** n; k++) { const j = 31 - Math.clz32(k & -k); g ^= 1 << j; const u = (g >> j) & 1 ? 1 : -1; for (let i = 0; i < n; i++) { s[i] += u * A[i][j]; add++; } let p = s[0]; for (let i = 1; i < n; i++) { p *= s[i]; mul++; } tot += (n - popcount(g)) % 2 ? -p : p; add++; } return { value: tot, mul, add }; }
export function plusMinus(A) { const n = A.length, s = A[0].map((_, j) => A.reduce((a, r) => a + r[j], 0)), d = Array(n).fill(1); let add = n * (n - 1), mul = 0; const prod = () => { let p = s[0]; for (let j = 1; j < n; j++) { p *= s[j]; mul++; } return p; }; let tot = prod(), u = 1; for (let k = 1; k < 2 ** (n - 1); k++) { const i = 32 - Math.clz32(k & -k); d[i] = -d[i]; for (let j = 0; j < n; j++) { s[j] += 2 * d[i] * A[i][j]; add++; } u = -u; tot += u * prod(); add++; } return { value: tot / 2 ** (n - 1), mul, add }; }
export function gaussWork(n) { let c = 0; for (let k = 0; k < n; k++) { for (let i = k + 1; i < n; i++) c += 1 + (n - k - 1); } return c + n - 1; }
/** A matrix of size 2^n - 1 whose determinant is (-1)^(n-1) per(X): the nodes are the subsets of columns, the full set glued to the empty one. */
export function latticeMatrix(X) { const n = X.length, N = 2 ** n - 1, M = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => (i === j && i ? 1 : 0))); for (let S = 0; S < N; S++) for (let j = 0; j < n; j++) if (!((S >> j) & 1)) { const T = S | (1 << j); M[S][T === N ? 0 : T] += X[popcount(S)][j]; } return M; }
/** Wu et al. 2016, Table I / SVII: seconds for one permanent by Ryser's formula on one node of Tianhe-2. */
export const TIANHE = [[25, 1.9642], [26, 3.7839], [27, 7.6726], [28, 15.9046], [29, 31.8353], [30, 68.1029], [31, 143.1606]];
