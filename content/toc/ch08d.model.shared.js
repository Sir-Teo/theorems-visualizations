// TOC 8.12–8.14: models. Exact ranks of small quantum states, certified intervals in whole-number arithmetic, Turing's
// overlapping digits, and decision procedures for λ-terms with the terms that defeat them. Overheads reuse the machines of chapter 7.
import { V, L, A, P, key, size, findRedex, contract, church, churchNum, redexes, fv } from '../pl/ch02.shared.js';

/* ── 8.12 one counter against one tape ── */
/** A Turing machine that reads a number in binary (first digit not 0) and accepts if it is even: walk to the end, step back, look. */
export function lastDigit(w) { let h = 0, n = 0; while (w[h] !== undefined) { h++; n++; } h--; n++; const even = w[h] === '0'; n++; return { steps: n, even }; }
/** A counter machine that holds the number as a count. It knows only: take 1 away, or jump if the counter is 0. */
export function byCounter(N) { let c = N, n = 0, even = true; for (;;) { n++; if (c === 0) return { steps: n, even }; c--; even = !even; } }

/* ── 8.12 a line of qubits ── */
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Is there a two-qubit gate between lines k−1 and k (cut k) in layer j = 1, 2, …? Odd layers join lines 0–1, 2–3, …, even layers 1–2, 3–4, … */
export const joins = (k, j) => (k - j) % 2 === 0;
/** How many gates of the first d layers cross cut k. */
export const crossing = (k, d) => (k % 2 ? Math.ceil(d / 2) : Math.floor(d / 2));
/** The state after d layers. Each layer: a random turn of every qubit, then the gates CZ. Returns the 2ⁿ amplitudes. */
export function runCircuit(n, d, seed = 1) {
  const r = rng(seed), N = 2 ** n, re = new Float64Array(N), im = new Float64Array(N); re[0] = 1;
  for (let j = 1; j <= d; j++) {
    for (let q = 0; q < n; q++) {
      const t = (0.25 + r() * 0.5) * Math.PI / 2, f = r() * 2 * Math.PI, g = r() * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), b = 1 << (n - 1 - q); // [[c, −s e^{ig}], [s e^{if}, c e^{i(f+g)}]]
      const [ar, ai, br, bi, er, ei] = [-s * Math.cos(g), -s * Math.sin(g), s * Math.cos(f), s * Math.sin(f), c * Math.cos(f + g), c * Math.sin(f + g)];
      for (let i = 0; i < N; i++) if (!(i & b)) { const k = i | b, xr = re[i], xi = im[i], yr = re[k], yi = im[k]; re[i] = c * xr + ar * yr - ai * yi; im[i] = c * xi + ar * yi + ai * yr; re[k] = br * xr - bi * xi + er * yr - ei * yi; im[k] = br * xi + bi * xr + er * yi + ei * yr; }
    }
    for (let k = 1; k < n; k++) if (joins(k, j)) { const m = (1 << (n - k)) | (1 << (n - 1 - k)); for (let i = 0; i < N; i++) if ((i & m) === m) { re[i] = -re[i]; im[i] = -im[i]; } }
  }
  return { re, im, n };
}
/** Rank of the state across cut k (k qubits on the left): elimination with full pivoting on the 2^k × 2^(n−k) table of amplitudes. */
export function rankAt({ re, im, n }, k, tol = 1e-9) {
  const R = 2 ** k, C = 2 ** (n - k), a = Float64Array.from(re), b = Float64Array.from(im), used = new Uint8Array(R); let rank = 0, first = 0, last = 0;
  for (; rank < Math.min(R, C); rank++) {
    let p = -1, q = -1, best = 0; for (let i = 0; i < R; i++) if (!used[i]) for (let j = 0; j < C; j++) { const m = a[i * C + j] ** 2 + b[i * C + j] ** 2; if (m > best) { best = m; p = i; q = j; } }
    if (!rank) first = best; if (best <= tol * tol * first) { last = best; break; } used[p] = 1; const pr = a[p * C + q], pi = b[p * C + q];
    for (let i = 0; i < R; i++) if (!used[i]) { const xr = a[i * C + q], xi = b[i * C + q], fr = (xr * pr + xi * pi) / best, fi = (xi * pr - xr * pi) / best; if (fr || fi) for (let j = 0; j < C; j++) { const ur = a[p * C + j], ui = b[p * C + j]; a[i * C + j] -= fr * ur - fi * ui; b[i * C + j] -= fr * ui + fi * ur; } }
  }
  return rank;
}
/** The largest rank that the circuit allows: each crossing gate can double it, and no side has more than its 2^k states. */
export const log2Rank = (n, k, d) => Math.min(crossing(k, d), k, n - k);
/** Numbers stored by a chain of tables, one per qubit: 2 · (rank to the left) · (rank to the right). */
export const chainNumbers = (n, d) => { let s = 0; for (let q = 0; q < n; q++) s += 2 * 2 ** (log2Rank(n, q, d) + log2Rank(n, q + 1, d)); return s; };
export const BYTES = 16; // per complex number

/* ── 8.13 intervals: exact fractions, or whole multiples of 2^−B rounded outwards ── */
const B = 160n, ONE = 1n << B;
const floorDiv = (a, b) => (a >= 0n ? a / b : -((-a + b - 1n) / b)), ceilDiv = (a, b) => -floorDiv(-a, b);
/** 1/1! + … + 1/N! and the bound 0 < rest < 1/(N!·N). */
function eFrac(N) { let num = 0n, f = 1n; for (let k = 1n; k <= BigInt(N); k++) { num = num * k + 1n; f *= k; } num += f; return { lo: [num, f], hi: [num * BigInt(N) + 1n, f * BigInt(N)] }; } // num/f = 1 + Σ 1/k!, k = 1…N; the 1 of 1/0! is included
/** Σ (−1)^i / ((2i+1) x^(2i+1)), N terms, and the partial sum with one term more: arctan(1/x) lies between them. */
function atanPair(x, N) { let num = 0n, den = 1n; const add = (i) => { const d = BigInt(2 * i + 1) * x ** BigInt(2 * i + 1); num = num * d + (i % 2 ? -1n : 1n) * den; den *= d; }; for (let i = 0; i < N; i++) add(i); const a = [num, den]; add(N); const b = [num, den]; return N % 2 ? { lo: b, hi: a } : { lo: a, hi: b }; }
const lin = (p, [a, b], q, [c, d]) => [p * a * d + q * c * b, b * d];
function piFrac(N) { const a = atanPair(5n, N), b = atanPair(239n, N); return { lo: lin(16n, a.lo, -4n, b.hi), hi: lin(16n, a.hi, -4n, b.lo) }; }
/** Halving: is the middle above or below √2? Its square against 2 decides, so no digit ever waits. */
function rootFrac(N) { let a = 1n; for (let i = 0; i < N; i++) { a = 2n * a + 1n; if (a * a > 2n << BigInt(2 * i + 2)) a -= 1n; } return { lo: [a, 1n << BigInt(N)], hi: [a + 1n, 1n << BigInt(N)] }; }
/** H_n − ln n lies above γ by more than 1/(2n+2) and by less than 1/(2n). n = 2^N; ln 2 = Σ 1/(k·2^k). */
const LN2 = (() => { let lo = 0n; for (let k = 1n; k <= 170n; k++) lo += ONE / (k << k); return [lo, lo + 200n]; })();
const H = [[0n, 0n, 0]]; // running sums of 1/k, rounded down and up, kept at n = 2^N
function harmonic(N) { while (H.length <= N + 1) { let [lo, hi, n] = H[H.length - 1]; const to = 2 ** (H.length - 1); while (n < to) { n++; const q = ONE / BigInt(n); lo += q; hi += q + 1n; } H.push([lo, hi, n]); } return H[N + 1]; }
function gammaFrac(N) { const [lo, hi, n] = harmonic(N), m = BigInt(n), k = BigInt(N); return { lo: [lo - k * LN2[1] - ceilDiv(ONE, 2n * m), ONE], hi: [hi - k * LN2[0] - floorDiv(ONE, 2n * m + 2n), ONE] }; }
/** One half, known only through ever narrower intervals around it. */
const halfFrac = (N) => { const d = 3n ** BigInt(N); return { lo: [d - 1n, 2n * d], hi: [d + 1n, 2n * d] }; };
export const NUMBERS = { e: eFrac, pi: piFrac, root: rootFrac, gamma: gammaFrac, half: halfFrac };
const scaled = ([a, b], k) => floorDiv(a << BigInt(k), b), cells = (I, k) => [scaled(I.lo, k), ceilDiv(I.hi[0] << BigInt(k), I.hi[1]) - 1n]; // cells of width 2^−k that meet the open interval
/** Number of binary digits after the point that are the same for every number strictly inside the interval. */
export function certified(I) { let k = 0; for (;;) { const [a, b] = cells(I, k + 1); if (a !== b) return k; k++; if (k > 150) return k; } }
/** Digits after the point, k of them, of the lower end (certified when k is). */
export function bits(I, k) { const a = scaled(I.lo, k), whole = a >> BigInt(k); return { whole: Number(whole), text: k ? (a - (whole << BigInt(k))).toString(2).padStart(k, '0') : '' }; }
export const ratio = ([a, b], shift = 0n) => { const s = 60n, q = floorDiv(a << (s + shift), b); return Number(q) / 2 ** 60; };
/** Where the interval lies in its cell of width 2^−k, as numbers from 0 to 1 (0.5 is the border between the next digits). */
export function inCell(I, k) { const c = scaled(I.lo, k), f = ([a, b]) => ratio([(a << BigInt(k)) - c * b, b]); return [f(I.lo), f(I.hi)]; }
export const width = (I) => { const [a, b] = lin(1n, I.hi, -1n, I.lo); const s = b.toString(2).length - a.toString(2).length; return { log2: Math.log2(Number(((a << BigInt(s + 60)) / b)) / 2 ** 60) - s }; };

/* ── 8.13 Turing's overlapping digits ── */
/** Digits c_r ∈ {0,1} of Σ(2c_r − 1)(2/3)^r that fit EVERY number of the interval [a, b] (exact fractions with denominator 3^r).
 *  printed: digits that stand already and are kept; only new ones are added. They must fit a wider interval around [a, b]. */
export function overlapDigits(a, b, printed = [], max = 60) { // a, b: [num, den] BigInt fractions inside [−2, 2]
  const out = []; let [an, ad] = a, [bn, bd] = b;
  for (const c of printed) { const r = BigInt(out.length + 1), q = 3n ** r, p = (c ? -1n : 1n) * 2n ** r; an = an * q + p * ad; ad *= q; bn = bn * q + p * bd; bd *= q; out.push(c); }
  for (let r = out.length + 1; r <= max; r++) { const p = 2n ** BigInt(r), q = 3n ** BigInt(r); if (an * q >= -p * ad) { out.push(1); an = an * q - p * ad; ad *= q; bn = bn * q - p * bd; bd *= q; } else if (bn * q <= p * bd) { out.push(0); an = an * q + p * ad; ad *= q; bn = bn * q + p * bd; bd *= q; } else break; }
  return out;
}
/** The machine that reads the approximations of x = num/den one after another, the k-th within 2^−k, and prints: what stands after 1, 2, …, k of them. */
export function overlapRun(num, den, k) { const out = []; let c = []; for (let i = 1; i <= k; i++) { const h = 2n ** BigInt(i); c = overlapDigits([num * h - den, den * h], [num * h + den, den * h], c); out.push(c); } return out; }
export const overlapRange = (c) => { let s = 0; c.forEach((x, i) => { s += (2 * x - 1) * (2 / 3) ** (i + 1); }); const t = 2 * (2 / 3) ** c.length; return [s - t, s + t]; };

/* ── 8.13 a list, its diagonal, and a cover ── */
const DP = 60, TEN = 10n ** BigInt(DP);
const isqrt = (n) => { let x = 1n << BigInt((n.toString(2).length + 1) >> 1); for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; } };
const root = (n) => isqrt(BigInt(n) * TEN * TEN), dec = ({ lo }) => lo[0] * TEN / lo[1];
/** Numbers between 0 and 1 for which we can write a digit-printing program: [name, first 60 decimals as one whole number]. */
export const LIST = [
  ['√2 − 1', root(2)], ['π − 3', dec(piFrac(50))], ['e − 2', dec(eFrac(60))], ['1/3', TEN / 3n], ['ln 2', LN2[0] * TEN / ONE],
  ['√5 − 2', root(5)], ['1/7', TEN / 7n], ['1/√2', isqrt(TEN * TEN / 2n)], ['√3 − 1', root(3)], ['1/2', TEN / 2n],
].map(([name, x]) => [name, (x % TEN).toString().padStart(DP, '0')]);
export const LISTDIGITS = 40; // ln 2 is known here to about 47 decimals
/** Another number for the list: in place n one more than the digit of row n there, and 1 after an 8 or a 9. So it has no 0 and no 9. Beyond the rows: 5. */
export const other = (c) => (c === undefined ? '5' : +c < 8 ? String(+c + 1) : '1');
export const diagonal = (rows) => Array.from({ length: LISTDIGITS }, (_, i) => other(rows[i]?.[i])).join('');
/** The list with j diagonal numbers put in front, one after another. */
export function listWith(j) { let rows = LIST.map(([name, d]) => ({ name, d: d.slice(0, LISTDIGITS) })); for (let i = 1; i <= j; i++) rows = [{ name: `new no. ${i}`, d: diagonal(rows.map((r) => r.d)), extra: true }, ...rows]; return rows; }
/** Intervals of length ε/2ⁿ round the n-th number, cut to [0, 1]; the length of their union; and a test for a point. */
export function cover(xs, eps) {
  const I = xs.map((x, i) => { const h = eps / 2 ** (i + 2); return [Math.max(0, x - h), Math.min(1, x + h)]; }), S = [...I].sort((a, b) => a[0] - b[0]); const U = []; for (const [a, b] of S) { const t = U[U.length - 1]; if (t && a <= t[1]) t[1] = Math.max(t[1], b); else U.push([a, b]); }
  return { I, U, total: U.reduce((s, [a, b]) => s + b - a, 0), hit: (x) => { let l = 0, h = U.length; while (l < h) { const m = (l + h) >> 1; if (U[m][1] < x) l = m + 1; else h = m; } return l < U.length && U[l][0] <= x; } }; // U is sorted and its pieces are apart
}
/** Behind the ten of the table: what follows the point in √6, √7, √8, √10, …, without the square numbers. All 200 are different. */
export const LONGLIST = [...LIST.map(([, d]) => Number(`0.${d}`)), ...Array.from({ length: 220 }, (_, i) => i + 6).filter((a) => !Number.isInteger(Math.sqrt(a))).slice(0, 190).map((a) => Math.sqrt(a) - Math.floor(Math.sqrt(a)))];
export const darts = (n, seed = 7) => { const r = rng(seed); return Array.from({ length: n }, r); };

/* ── 8.14 λ-terms ── */
export const NUM = (n) => church(n);
/** Does every λ bind a variable that occurs? Church's rules of 1936 ask for this. */
export const strict = (t) => (t.t === 'v' ? true : t.t === 'a' ? strict(t.f) && strict(t.a) : fv(t.b).has(t.x) && strict(t.b));
/** Reduce by the leftmost redex first. rep: the first step at which an earlier term is back; sizes and redexes per step. */
export function trace(t0, { max = 300, maxSize = 6000, keep = false, strat = 'normal', repeats = true } = {}) {
  const seen = new Map(), sizes = [], red = [], states = [], paths = []; let t = t0, rep = null, done = false;
  for (let i = 0; ; i++) {
    sizes.push(size(t)); red.push(redexes(t).length); if (keep) states.push(t);
    if (repeats && rep === null) { const k = key(t); if (seen.has(k)) { rep = { at: i, first: seen.get(k) }; if (keep) break; } else seen.set(k, i); }
    const p = findRedex(t, strat); if (p === null) { done = true; break; } if (i >= max || sizes[i] > maxSize) break; paths.push(p); t = contract(t, p);
  }
  return { sizes, red, rep, done, steps: sizes.length - 1, end: t, states, paths };
}
const I_ = L('z', V('z')), W2 = L('x', A(V('x'), V('x'))), W3 = P('λx. x x x');
/** The term built against a clock of s steps: n I a, which stops after exactly n + 2 steps. */
export const slow = (s) => { const n = Math.max(1, s - 1); return { n, term: A(A(church(n), I_), V('a')), steps: n + 2 }; };
/** A term that doubles n times and then stops. */
export const swell = (n) => A(A(church(n), W2), V('a'));
/** Another term that only grows: (λx. x x x x) applied to itself. After k steps its size is 17 + 18k, with one redex, at the front. */
export const FOUR = P('(λx. x x x x) (λx. x x x x)');
export const fourTrace = (k = 300) => ({ sizes: Array.from({ length: k + 1 }, (_, i) => 17 + 18 * i), red: Array(k + 1).fill(1), rep: null, done: false, steps: k });
/** The terms on trial. why: how we know. */
export const TRIAL = [
  { name: 'a a', term: P('a a') }, { name: 'I a', term: P('(λz. z) a') }, { name: '2 + 3', term: P('(λm n f x. m f (n f x)) 2 3') }, { name: '2 × 3', term: P('(λm n f. m (n f)) 2 3') },
  { name: '4 ω a', term: swell(4) }, { name: '2 2 2', term: P('2 2 2') }, { name: 'ω 3', term: P('(λx. x x) 3') }, { name: '3 2 2', term: P('3 2 2') },
  { name: 'ω ω', term: A(W2, W2), never: 'after 1 step the same term is back' }, { name: 'B B B', term: P('(λx y. x y x) (λx y. x y x) (λx y. x y x)'), never: 'after 2 steps the same term is back' },
  { name: 'δ δ', term: A(W3, W3), never: 'the front stays δ δ; one more δ at every step' }, { name: 'Y f', term: P('(λf. (λx. f (x x)) (λx. f (x x))) f'), never: 'it only grows: f (f (f …))' },
];
/** [a, k] stands for k equal entries. */
export const unpack = (o) => { const un = (a) => a.flatMap((x) => (Array.isArray(x) ? Array(x[1]).fill(x[0]) : [x])); const sizes = un(o.sizes); return { ...o, sizes, red: un(o.red), stops: o.steps, steps: sizes.length - 1 }; };
/** What a procedure sees after at most s steps. */
export const look = (tr, s) => { const k = Math.min(s, tr.steps), done = tr.done && tr.steps <= s, r = !!tr.rep && tr.rep.at <= s; return { d: done ? 1 : 0, r: r ? 1 : 0, z: tr.sizes[k], a: tr.sizes[0], n: tr.red[k] }; };
export const RULES = {
  look: { name: 'look, do not reduce', says: (tr) => tr.steps === 0 && tr.done },
  clock: { name: 'no, if it still runs', says: (tr, s) => !!look(tr, s).d },
  watch: { name: 'no, only if a term comes back', says: (tr, s) => { const o = look(tr, s); return !!o.d || !o.r; } },
};
/* The diagonal */
/** Closed terms in normal form, in our order. */
export const FORMS = ['λx. x', 'λn f x. f (n f x)', 'λx. x (λy. y y) (λy. y y)', 'λn f. n (n f)', 'λx. x (λy. y)', 'λx. x 2', 'λx. x (λy. y) 3', 'λn f x. n f (n f x)'];
export const cell = (i, k, o) => { const tr = trace(A(P(FORMS[i]), church(k)), { max: 5000, maxSize: 20000, ...o }), n = tr.done ? churchNum(tr.end) : -1; return { ...tr, value: n >= 0 ? n : null }; };
/** E asks the procedure about its own case. Every step counts on every open clock, also the steps of the procedure itself. */
export function meetItself(kind, s, cap = 2000) {
  const clocks = []; let ticks = 0, deepest = 0;
  const tick = () => { ticks++; if (ticks > cap) throw 'cap'; for (const c of clocks) { if (c.left === 0) throw c; c.left--; } };
  const ask = () => { if (kind === 'look') return false; const c = { left: s }, at = clocks.length; clocks.push(c); deepest = Math.max(deepest, at + 1); try { E(); return true; } catch (x) { if (x !== c) throw x; return kind === 'watch'; } finally { clocks.length = at; } };
  const E = () => { for (let up = 1; ; up++) { tick(); if (!ask()) { tick(); return up; } } }; // “yes”: evaluate E at this place again and add 1
  const says = ask(); ticks = 0; deepest = 0; let value = null; try { value = E(); } catch (x) { if (x !== 'cap') throw x; }
  return { says, value, ticks: value === null ? null : ticks, deepest };
}
