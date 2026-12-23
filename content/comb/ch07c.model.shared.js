// Exact models for COMB 7.8–7.11 and 7.13: symmetric polynomials, Gauss's reduction, Newton's identities, Schur polynomials, weighted path families.
// A polynomial is a Map from an exponent key 'a,b,c' to a BigInt. Partitions are arrays of falling positive parts, listed (d), ..., (1,…,1).
import { partitions, conjugate, sum, range } from './ch06.shared.js';
import { rational, add as qadd, mul as qmul, sub as qsub, div as qdiv, approximate } from '../circ/ch06.exact.shared.js';

export { partitions, conjugate, sum, range, rational, qadd, qmul, qsub, qdiv, approximate };
export const Q0 = rational(0), Q1 = rational(1);
export const isZero = (q) => q.n === 0n, isWhole = (q) => q.d === 1n, qeq = (a, b) => a.n === b.n && a.d === b.d;
export function perms(n) { const out = []; const go = (a, rest) => { if (!rest.length) out.push(a); rest.forEach((x, i) => go([...a, x], [...rest.slice(0, i), ...rest.slice(i + 1)])); }; go([], range(n)); return out; }
export const signOf = (p) => { let s = 1; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) s = -s; return s; };

/* ── polynomials ── */
export const keyOf = (a) => a.join(','), exps = (k) => k.split(',').map(Number);
export const constant = (n, c = 1n) => new Map(c ? [[keyOf(Array(n).fill(0)), BigInt(c)]] : []);
const put = (P, k, c) => { const s = (P.get(k) ?? 0n) + c; if (s) P.set(k, s); else P.delete(k); };
export function padd(A, B, c = 1n) { const P = new Map(A); for (const [k, x] of B) put(P, k, x * BigInt(c)); return P; }
export function pmul(A, B) { const P = new Map(), b = [...B].map(([k, x]) => [exps(k), x]); for (const [k, x] of A) { const a = exps(k); for (const [e, y] of b) put(P, a.map((v, i) => v + e[i]).join(','), x * y); } return P; }
export const ppow = (A, m, n) => { let P = constant(n); for (let i = 0; i < m; i++) P = pmul(P, A); return P; };
export const psame = (A, B) => A.size === B.size && [...A].every(([k, x]) => B.get(k) === x);
/** Rename the variables: the exponent of x_i goes to x_perm[i]. */
export function permute(A, perm) { const P = new Map(); for (const [k, x] of A) { const e = exps(k), f = Array(e.length); e.forEach((v, i) => { f[perm[i]] = v; }); P.set(keyOf(f), x); } return P; }
export const swapPerm = (n, i) => range(n).map((k) => (k === i ? i + 1 : k === i + 1 ? i : k));
/** The first neighbouring exchange that changes A, with the two monomials whose coefficients differ; null when A is symmetric. */
export function asymmetry(A, n) { for (let i = 0; i < n - 1; i++) { const B = permute(A, swapPerm(n, i)); for (const k of lexKeys(new Map([...A, ...B]))) if ((A.get(k) ?? 0n) !== (B.get(k) ?? 0n)) { const e = exps(k); [e[i], e[i + 1]] = [e[i + 1], e[i]]; return { i, a: k, b: keyOf(e), ca: A.get(k) ?? 0n, cb: B.get(k) ?? 0n }; } } return null; }
export const lexCmp = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i]; return 0; }; // the first monomial in the order comes first
export const lexKeys = (A) => [...A.keys()].map(exps).sort(lexCmp).map(keyOf);
export const degreeOf = (k) => sum(exps(k));
/** All exponent vectors of degree d in n variables, in lexicographic order. */
export function exponents(n, d) { if (n === 1) return [[d]]; const out = []; for (let a = d; a >= 0; a--) for (const t of exponents(n - 1, d - a)) out.push([a, ...t]); return out; }
export function evalQ(A, xs) { let s = Q0; for (const [k, c] of A) { let t = rational(c); exps(k).forEach((e, i) => { for (let j = 0; j < e; j++) t = qmul(t, xs[i]); }); s = qadd(s, t); } return s; }

/* ── the five families ── */
export const monoP = (lam, n) => { const P = new Map(); if (lam.length <= n) { const d = [...lam, ...Array(n - lam.length).fill(0)]; for (const e of exponents(n, sum(lam))) if ([...e].sort((a, b) => b - a).every((x, i) => x === d[i])) P.set(keyOf(e), 1n); } return P; };
export const elemP = (k, n) => { const P = new Map(); for (const e of exponents(n, k)) if (e.every((x) => x < 2)) P.set(keyOf(e), 1n); return P; };
export const compP = (k, n) => new Map(exponents(n, k).map((e) => [keyOf(e), 1n]));
export const powP = (k, n) => new Map(range(n).map((i) => [keyOf(range(n).map((j) => (i === j ? k : 0))), 1n]));
const product = (f) => (lam, n) => lam.reduce((P, k) => pmul(P, f(k, n)), constant(n));
export const BASES = ['m', 'e', 'h', 'p', 's'];
export const BUILD = { m: monoP, e: product(elemP), h: product(compP), p: product(powP), s: (lam, n) => schurSum(lam, n) };
/** Coefficients of a symmetric polynomial on the monomial symmetric polynomials of degree d (those with more than n parts are 0). */
export const onM = (A, d, n) => partitions(d).map((mu) => (mu.length > n ? 0n : A.get(keyOf([...mu, ...Array(n - mu.length).fill(0)])) ?? 0n));
const store = new Map(); const kept = (k, f) => { if (!store.has(k)) store.set(k, f()); return store.get(k); };
/** Rows: b_λ written on the m_μ, in n variables. */
export const toM = (b, d, n = d) => kept(`M${b}${d}|${n}`, () => partitions(d).map((lam) => onM(BUILD[b](lam, n), d, n)));
/** Exact inverse of a whole-number matrix by Gauss–Jordan; {det, inv}. */
export function inverseQ(M) { const n = M.length, A = M.map((r, i) => [...r.map((x) => rational(x)), ...range(n).map((j) => (i === j ? Q1 : Q0))]); let det = Q1; for (let c = 0; c < n; c++) { const p = range(n).find((r) => r >= c && !isZero(A[r][c])); if (p === undefined) return { det: Q0, inv: null }; if (p !== c) { [A[p], A[c]] = [A[c], A[p]]; det = qsub(Q0, det); } det = qmul(det, A[c][c]); const q = A[c][c]; A[c] = A[c].map((x) => qdiv(x, q)); for (let r = 0; r < n; r++) if (r !== c && !isZero(A[r][c])) { const f = A[r][c]; A[r] = A[r].map((x, k) => qsub(x, qmul(f, A[c][k]))); } } return { det, inv: A.map((r) => r.slice(n)) }; }
const inverse = (b, d) => kept(`I${b}${d}`, () => inverseQ(toM(b, d)));
export const determinant = (b, d) => inverse(b, d).det;
/** A vector of coefficients on the m's rewritten on basis b (in at least d variables). */
export const rewrite = (vec, b, d) => { const I = inverse(b, d).inv; return partitions(d).map((_, j) => vec.reduce((s, x, i) => (x ? qadd(s, qmul(rational(x), I[i][j])) : s), Q0)); };
export function rankOf(M) { const A = M.map((r) => r.map((x) => rational(x))); let r = 0; for (let c = 0; c < (A[0]?.length ?? 0) && r < A.length; c++) { const p = range(A.length).find((i) => i >= r && !isZero(A[i][c])); if (p === undefined) continue; [A[p], A[r]] = [A[r], A[p]]; for (let i = r + 1; i < A.length; i++) if (!isZero(A[i][c])) { const f = qdiv(A[i][c], A[r][c]); A[i] = A[i].map((x, k) => qsub(x, qmul(f, A[r][k]))); } r++; } return r; }
/** A relation that holds in n < d variables: e_(n+1) e_1^(d−n−1) = 0 written on basis b with whole coprime coefficients. */
export function relation(b, d, n) { const lam = [n + 1, ...Array(d - n - 1).fill(1)], v = rewrite(toM('e', d)[partitions(d).findIndex((p) => keyOf(p) === keyOf(lam))], b, d); const g = (a, c) => { while (c) [a, c] = [c, a % c]; return a < 0n ? -a : a; }; const L = v.reduce((l, q) => (l / g(l, q.d)) * q.d, 1n); return v.map((q) => (q.n * L) / q.d); }

/* ── reading a typed polynomial ── */
export const LETTERS = ['x', 'y', 'z', 'w'];
export const MAXDEG = 6;
const SUP = { '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6 };
/** Returns {P} or {error}. Whole-number coefficients, the first n letters, + − · ^ and brackets; all terms of one degree from 1 to MAXDEG. */
export function parsePoly(src, n) {
  const s = String(src ?? '').replace(/\*\*/g, '^').replace(/[−–]/g, '-').replace(/[·×]/g, '*'); let i = 0;
  const ws = () => { while (/\s/.test(s[i] ?? '')) i++; }, peek = () => { ws(); return s[i]; }, bad = (m) => { throw new Error(m); };
  const top = (P) => { let d = 0; for (const k of P.keys()) d = Math.max(d, degreeOf(k)); if (d > 12) bad('the degree is too high'); return P; };
  const atom = () => { const c = peek(); if (c === '(') { i++; const P = expr(); if (peek() !== ')') bad('a bracket is not closed'); i++; return P; } const num = /^\d+/.exec(s.slice(i)); if (num) { i += num[0].length; if (s[i] === '.') bad('use whole numbers'); if (num[0].length > 4) bad('use numbers up to 9999'); return constant(n, BigInt(num[0])); } const v = LETTERS.indexOf(c); if (v >= 0) { if (v >= n) bad(`the letter ${c} is not among the ${n} variables`); i++; return new Map([[keyOf(range(n).map((j) => (j === v ? 1 : 0))), 1n]]); } return bad(c === undefined ? 'something is missing at the end' : `cannot read “${c}”`); };
  const power = () => { let P = atom(); for (;;) { const c = peek(); if (c in SUP) { i++; P = top(ppow(P, SUP[c], n)); } else if (c === '^') { i++; ws(); const m = /^\d+/.exec(s.slice(i)); if (!m) bad('a power must be a whole number'); if (Number(m[0]) > 8) bad('the degree is too high'); i += m[0].length; P = top(ppow(P, Number(m[0]), n)); } else return P; } };
  const term = () => { let P = power(); for (;;) { const c = peek(); if (c === '*') { i++; P = top(pmul(P, power())); } else if (c !== undefined && /[\d(a-z]/i.test(c)) P = top(pmul(P, power())); else return P; } };
  const expr = () => { let sgn = 1n; while (peek() === '-' || peek() === '+') { if (s[i] === '-') sgn = -sgn; i++; } let P = padd(new Map(), term(), sgn); while (peek() === '+' || peek() === '-') { let g = s[i] === '-' ? -1n : 1n; i++; while (peek() === '-') { g = -g; i++; } P = padd(P, term(), g); } return P; };
  try {
    if (String(src).length > 160) bad('the text is too long'); if (peek() === undefined) bad('nothing typed'); const P = expr(); if (peek() !== undefined) bad(`cannot read “${peek()}”`);
    if (!P.size) bad('everything cancels: this is 0'); const ds = [...new Set([...P.keys()].map(degreeOf))]; if (ds.length > 1) bad(`its terms have different degrees (${ds.sort().join(' and ')}); give one degree at a time`);
    if (ds[0] < 1) bad('a constant needs no reduction'); if (ds[0] > MAXDEG) bad(`its degree is ${ds[0]}; this page goes up to ${MAXDEG}`); return { P, d: ds[0] };
  } catch (e) { return { error: e.message }; }
}

/* ── Gauss's reduction ── */
/** e_1^a1 … e_n^an as a polynomial. */
export const elemProduct = (a, n) => a.reduce((P, m, i) => pmul(P, ppow(elemP(i + 1, n), m, n)), constant(n));
/** Steps {lead, coef, pow, terms, before, after}. A step with a negative power is not carried out: {blocked: true}. */
export function reduce(P, n) { const steps = []; let R = P; while (R.size) { const lead = exps(lexKeys(R)[0]), coef = R.get(keyOf(lead)), pow = lead.map((x, i) => x - (lead[i + 1] ?? 0)); if (pow.some((x) => x < 0)) { steps.push({ lead, coef, pow, terms: R.size, before: R, blocked: true }); break; } const after = padd(R, elemProduct(pow, n), -coef); steps.push({ lead, coef, pow, terms: R.size, before: R, after }); R = after; } return steps; }
export const rebuild = (steps, n) => steps.reduce((P, s) => padd(P, elemProduct(s.pow, n), s.coef), new Map());

/* ── Newton's identities ── */
/** Gaussian integers as pairs of BigInt. */
export const gi = (a, b = 0) => [BigInt(a), BigInt(b)], gadd = (a, b) => [a[0] + b[0], a[1] + b[1]], gmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], gscale = (a, c) => [a[0] * c, a[1] * c];
/** e_0..e_n of the numbers z (any ring given by add, mul, one, zero). */
export function elementary(z, { add, mul, one, zero }) { let e = [one]; for (const r of z) e = range(e.length + 1).map((k) => { let s = e[k] ?? zero; if (k) s = add(s, mul(r, e[k - 1])); return s; }); return e; }
export const GAUSS = { add: gadd, mul: gmul, one: gi(1), zero: gi(0) }, BIG = { add: (a, b) => a + b, mul: (a, b) => a * b, one: 1n, zero: 0n };
export function powerSums(z, K, { add, mul, zero, one }) { let w = z.map(() => one); const p = [null]; for (let k = 1; k <= K; k++) { w = w.map((x, i) => mul(x, z[i])); p.push(w.reduce(add, zero)); } return p; }
/** The terms of Newton's identity number k for the scaled whole numbers z: p_k, −e1 p_(k−1), +e2 p_(k−2), … and, if k ≤ n, (−1)^k k e_k. last: the factor on that final term. */
export function newtonTerms(z, k, last = k) { const n = z.length, e = elementary(z, GAUSS), p = powerSums(z, k, GAUSS), out = []; for (let j = 0; j < k && j <= n; j++) out.push({ j, kind: 'p', value: gscale(gmul(e[j], p[k - j]), j % 2 ? -1n : 1n) }); if (k <= n) out.push({ j: k, kind: 'e', value: gscale(e[k], (k % 2 ? -1n : 1n) * BigInt(last)) }); return out; }
/** Coefficients from power sums, exactly: k e_k = p_1 e_(k−1) − p_2 e_(k−2) + … */
export function toCoefficientsBig(p) { const e = [1n]; for (let k = 1; k < p.length; k++) { let s = 0n; for (let j = 1; j <= k; j++) s += (j % 2 ? 1n : -1n) * p[j] * e[k - j]; if (s % BigInt(k)) throw Error('not whole'); e.push(s / BigInt(k)); } return e; }
/** The same with every result rounded to `digits` significant decimal digits (17: plain doubles). p holds rounded numbers. */
export const rounder = (digits) => (digits >= 17 ? (x) => x : (x) => (Number.isFinite(x) ? Number(x.toPrecision(digits)) : x));
export function toCoefficientsRounded(p, digits = 17) { const r = rounder(digits), e = [1]; for (let k = 1; k < p.length; k++) { let s = 0; for (let j = 1; j <= k; j++) s = r(s + r((j % 2 ? 1 : -1) * p[j] * e[k - j])); e.push(r(s / k)); } return e; }
/** One route each for whole roots: exact, through rounded power sums, and by multiplying out the factors with the same rounding. */
export function routes(roots, digits = 17) { const r = rounder(digits), N = roots.length, big = roots.map(BigInt), exact = elementary(big, BIG), ps = powerSums(big, N, BIG), p = ps.map((x) => (x === null ? 0 : r(Number(x)))), via = toCoefficientsRounded(p, digits), direct = elementary(roots, { add: (a, b) => r(a + b), mul: (a, b) => r(a * b), one: 1, zero: 0 }); return { exact, ps, p, via, direct }; }
/** Relative error |a − x|/|x| of a double a against a whole number x ≠ 0. */
export function relErr(a, x) { if (!Number.isFinite(a)) return Infinity; return Math.abs(approximate(qdiv(qsub(asRational(a), rational(x)), rational(x)))); }
const asRational = (a) => { let e = 0; while (!Number.isInteger(a)) { a *= 2; e++; } return rational(BigInt(a), 2n ** BigInt(e)); };

/* ── tableaux ── */
/** Fillings of the shape with 1..n, rows weakly rising; columns strictly rising (semistandard), or only weakly when strict is false. */
export function fillings(lam, n, strict = true) { const out = [], T = lam.map(() => []), go = (i, j) => { if (i === lam.length) { out.push(T.map((r) => r.slice())); return; } const [ni, nj] = j + 1 < lam[i] ? [i, j + 1] : [i + 1, 0]; const lo = Math.max(j ? T[i][j - 1] : 1, i ? T[i - 1][j] + (strict ? 1 : 0) : 1); for (let x = lo; x <= n; x++) { T[i][j] = x; T[i].length = j + 1; go(ni, nj); } T[i].length = j; }; if (!lam.length) return [[]]; go(0, 0); return out; }
export const ssyt = (lam, n) => kept(`T${lam}|${n}`, () => fillings(lam, n));
export const content = (T, n) => { const c = Array(n).fill(0); T.flat().forEach((x) => c[x - 1]++); return c; };
export const weightSum = (Ts, n) => { const P = new Map(); for (const T of Ts) put(P, keyOf(content(T, n)), 1n); return P; };
export function schurSum(lam, n) { return weightSum(ssyt(lam, n), n); }
export const isSemistandard = (T) => T.every((r, i) => r.every((x, j) => (!j || r[j - 1] <= x) && (!i || (T[i - 1][j] ?? Infinity) < x)));
/** Entries k and k+1 that are free: no partner k+1 below, or k above, in the same column. */
export function freeCells(T, k) { return T.map((r, i) => r.map((x, j) => (x === k && T[i + 1]?.[j] !== k + 1) || (x === k + 1 && T[i - 1]?.[j] !== k))); }
export function benderKnuth(T, k) { const F = freeCells(T, k); return T.map((r, i) => { const at = r.map((_, j) => j).filter((j) => F[i][j]), b = at.filter((j) => r[j] === k + 1).length, out = r.slice(); at.forEach((j, t) => { out[j] = t < b ? k : k + 1; }); return out; }); }
/** Number of semistandard tableaux: product over cells of (n + j − i)/hook. */
export function hookContent(lam, n) { const c = conjugate(lam); let a = 1n, b = 1n; lam.forEach((r, i) => range(r).forEach((j) => { a *= BigInt(n + j - i); b *= BigInt(r - j + c[j] - i - 1); })); return a / b; }
/** The alternant det(x_i^(a_j)) as a polynomial. */
export const alternant = (a) => { const P = new Map(); for (const s of perms(a.length)) put(P, keyOf(s.map((j) => a[j])), BigInt(signOf(s))); return P; };
export const shifted = (lam, n) => range(n).map((j) => (lam[j] ?? 0) + n - 1 - j);

/* ── determinants of h's and e's ── */
/** h_k or e_k at rational x; 0 for k < 0. */
export function seriesQ(kind, K, xs) { let a = [Q1, ...Array(K).fill(Q0)]; for (const x of xs) { if (kind === 'h') for (let k = 1; k <= K; k++) a[k] = qadd(a[k], qmul(x, a[k - 1])); else for (let k = K; k >= 1; k--) a[k] = qadd(a[k], qmul(x, a[k - 1])); } return (k) => (k < 0 || k > K ? Q0 : a[k]); }
/** Index matrix λ_i − i + j; mirrored: the common slip λ_i + i − j. */
export const jtIndex = (lam, mirrored = false) => lam.map((l, i) => lam.map((_, j) => (mirrored ? l + i - j : l - i + j)));
/** Terms of the determinant of kind(index) over all permutations; the sum is exact. */
export function jtTerms(lam, xs, kind = 'h', mirrored = false) { const shape = kind === 'h' ? lam : conjugate(lam), I = jtIndex(shape, mirrored), g = seriesQ(kind, Math.max(1, sum(lam)), xs), V = I.map((r) => r.map(g)); const terms = perms(shape.length).map((s) => ({ s, sign: signOf(s), value: s.reduce((q, j, i) => qmul(q, V[i][j]), rational(signOf(s))) })); return { I, V, terms, det: terms.reduce((a, t) => qadd(a, t.value), Q0) }; }
export function jtPoly(lam, n, kind = 'h') { const shape = kind === 'h' ? lam : conjugate(lam), f = kind === 'h' ? compP : elemP, I = jtIndex(shape); let P = new Map(); for (const s of perms(shape.length)) { let T = constant(n); s.forEach((j, i) => { const k = I[i][j]; T = k < 0 ? new Map() : pmul(T, f(k, n)); }); P = padd(P, T, BigInt(signOf(s))); } return P; }

/* ── weighted path families: source A_a = (−a, 1), sink B_i = (λ_i − i, n), a and i from 1; a right step at height y has weight x_y ── */
/** Heights of `len` right steps, weakly rising. */
const climbs = (len, n) => kept(`C${len}|${n}`, () => { if (len < 0) return []; const out = [], go = (a, lo) => { if (a.length === len) { out.push(a); return; } for (let y = lo; y <= n; y++) go([...a, y], y); }; go([], 1); return out; });
/** Points of the path from source a (0-based) with right steps at these heights, up to height n. */
export function pathPoints(a, steps, n) { let x = -a - 1, y = 1; const pts = [[x, y]]; for (const h of steps) { while (y < h) pts.push([x, ++y]); pts.push([++x, y]); } while (y < n) pts.push([x, ++y]); return pts; }
/** The family {end, steps}: end[a] = sink of source a, steps[a] = heights of its right steps. All families, disjoint ones included. */
export function families(lam, n) { return kept(`F${lam}|${n}`, () => { const out = []; for (const end of perms(lam.length)) { const lists = end.map((i, a) => climbs(lam[i] - i + a, n)); const go = (a, steps) => { if (a === lists.length) { out.push({ end, sign: signOf(end), steps }); return; } for (const s of lists[a]) go(a + 1, [...steps, s]); }; go(0, []); } return out; }); }
export const familyKey = (F) => `${F.end}|${F.steps.map((s) => s.join('.')).join('|')}`;
export const familyWeight = (F, n) => { const c = Array(n).fill(0); F.steps.flat().forEach((y) => c[y - 1]++); return c; };
/** The rule: lowest source a whose path meets another; its first shared vertex v; the lowest other source b through v. null if disjoint. */
export function meeting(F, n) { const P = F.steps.map((s, a) => pathPoints(a, s, n)), sets = P.map((p) => new Set(p.map(keyOf))); for (let a = 0; a < P.length; a++) for (let t = 0; t < P[a].length; t++) { const k = keyOf(P[a][t]), b = sets.findIndex((S, j) => j !== a && S.has(k)); if (b >= 0) return { a, b, v: P[a][t], ta: t, tb: P[b].findIndex((q) => keyOf(q) === k) }; } return null; }
/** Exchange the parts after v. */
export function swapTails(F, n) { const m = meeting(F, n); if (!m) return null; const cut = (s, a) => { const x = m.v[0] + a + 1; return [s.slice(0, x), s.slice(x)]; }; const [a0, a1] = cut(F.steps[m.a], m.a), [b0, b1] = cut(F.steps[m.b], m.b), steps = F.steps.slice(), end = F.end.slice(); steps[m.a] = [...a0, ...b1]; steps[m.b] = [...b0, ...a1]; [end[m.a], end[m.b]] = [end[m.b], end[m.a]]; return { end, sign: -F.sign, steps }; }
/** All families in the order survivors, then partners side by side. */
export function ledger(lam, n) { return kept(`L${lam}|${n}`, () => { const all = families(lam, n), at = new Map(all.map((F, i) => [familyKey(F), i])), alone = [], pairs = [], seen = new Set(); all.forEach((F, i) => { if (seen.has(i)) return; const G = swapTails(F, n); if (!G) { alone.push(F); return; } const j = at.get(familyKey(G)); seen.add(i); seen.add(j); pairs.push(F.sign > 0 ? [F, all[j]] : [all[j], F]); }); return { all, alone, pairs, order: [...alone, ...pairs.flat()] }; }); }
