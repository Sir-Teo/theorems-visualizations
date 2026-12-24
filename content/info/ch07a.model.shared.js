// Rate–distortion theory, models for INFO 7.1–7.3. Everything is computed here; all rates are in bits per source letter.
import { clamp, h2, sum } from './ch01.shared.js';

export { clamp, h2, sum };
export const log2 = Math.log2, seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const ones = (x) => { let k = 0; while (x) { x &= x - 1; k++; } return k; };
export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const xlog = (x, y) => (x > 0 ? x * log2(x / y) : 0);

/* ── 7.1: codes for words of four bits ── */
/** Cost of writing the bits y for the bits x: a lost 1 costs `lost`, a false 1 costs 1. Sum over the letters, not yet the mean. */
export const wordCost = (x, y, lost) => lost * ones(x & ~y) + ones(y & ~x);
const tables = new Map();
/** For each of the 65,536 sets of code words and each word, the least cost. */
export function leastCosts(lost) {
  if (tables.has(lost)) return tables.get(lost);
  const T = new Uint8Array(65536 * 16).fill(255), d = Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => wordCost(x, y, lost)));
  for (let m = 1; m < 65536; m++) { const low = 31 - Math.clz32(m & -m), rest = 16 * (m & (m - 1)), at = 16 * m, row = d[low]; for (let x = 0; x < 16; x++) T[at + x] = Math.min(T[rest + x], row[x]); }
  tables.set(lost, T); return T;
}
export const wordChance = (p) => Array.from({ length: 16 }, (_, x) => p ** ones(x) * (1 - p) ** (4 - ones(x)));
export const wordsOf = (mask) => seq(0, 15, 15).filter((x) => mask & (1 << x));
/** A code given by a set of words: encoder = cheapest code word, first one at a tie. */
export function fourCode(mask, p, lost) {
  const words = wordsOf(mask), P = wordChance(p), to = seq(0, 15, 15, (x) => words.reduce((a, y) => (wordCost(x, y, lost) < wordCost(x, a, lost) ? y : a), words[0]));
  return { words, to, M: words.length, R: log2(words.length) / 4, D: sum(to.map((y, x) => P[x] * wordCost(x, y, lost))) / 4 };
}
/** The best set of M words for every M, by trying all 65,535 sets. */
export function bestFour(p, lost) {
  const T = leastCosts(lost), P = wordChance(p), out = Array.from({ length: 17 }, () => ({ D: Infinity, mask: 0 }));
  for (let m = 1; m < 65536; m++) { let s = 0; const at = 16 * m; for (let x = 0; x < 16; x++) s += P[x] * T[at + x]; const o = out[ones(m)]; if (s < o.D - 1e-12) { o.D = s; o.mask = m; } }
  return out.slice(1).map((o, i) => ({ M: i + 1, R: log2(i + 1) / 4, D: o.D / 4, mask: o.mask }));
}

/* ── 7.1: two levels ±a for a Gaussian signal ── */
export const phi = (x) => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
/** Normal distribution function by its series; exact to about 1e-13 for |x| < 6. */
export function Phi(x) { let term = x, s = x; for (let k = 1; k < 200 && Math.abs(term) > 1e-17; k++) { term *= x * x / (2 * k + 1); s += term; } return 0.5 + s * phi(x); }
export const TOL = 0.5;
export const MEASURES = {
  square: { of: (e) => e * e, mean: (a) => 1 - 2 * a * Math.sqrt(2 / Math.PI) + a * a, best: Math.sqrt(2 / Math.PI) },
  abs: { of: Math.abs, mean: (a) => 2 * (a * (2 * Phi(a) - 1.5) + 2 * phi(a) - phi(0)), best: 0.6744897501960817 },
  miss: { of: (e) => (Math.abs(e) > TOL ? 1 : 0), mean: (a) => 1 - 2 * (Phi(a + TOL) - Phi(Math.max(0, a - TOL))), best: TOL },
};
export function normals(n, seed) { const r = rng(seed), out = []; while (out.length < n) { const u = Math.sqrt(-2 * Math.log(1 - r())), t = 2 * Math.PI * r(); out.push(u * Math.cos(t), u * Math.sin(t)); } return out.slice(0, n); }

/* ── 7.1: known codes used backwards, on fair bits ── */
const binom = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return Math.round(c); };
const majority = (n) => ({ n, k: 1, D: sum(seq(0, n, n, (w) => binom(n, w) * Math.min(w, n - w))) / 2 ** n / n });
const perfect = (n, k, t) => ({ n, k, D: sum(seq(0, t, t, (w) => binom(n, w) * w)) / 2 ** (n - k) / n });
export const CODES = { m2: majority(2), m3: majority(3), m4: majority(4), m5: majority(5), m7: majority(7), h7: perfect(7, 4, 1), g23: perfect(23, 12, 3), h15: perfect(15, 11, 1), h31: perfect(31, 26, 1) };
for (const c of Object.values(CODES)) c.R = c.k / c.n;
const GOLAY = 0b101011100011; // x^11 + x^9 + x^7 + x^6 + x^5 + x + 1
const golayRest = (x) => { for (let i = 22; i >= 11; i--) if (x & (1 << i)) x ^= GOLAY << (i - 11); return x; };
let golayTable;
const golayError = (s) => { if (!golayTable) { golayTable = new Int32Array(2048); for (let a = 0; a < 23; a++) { golayTable[golayRest(1 << a)] = 1 << a; for (let b = 0; b < a; b++) { const y = (1 << a) | (1 << b); golayTable[golayRest(y)] = y; for (let c = 0; c < b; c++) golayTable[golayRest(y | (1 << c))] = y | (1 << c); } } } return golayTable[s]; };
/** Encode one block of bits: the bits sent and the block written by the decoder. */
export function encodeBlock(key, x) {
  const { n, k } = CODES[key];
  if (key[0] === 'm') { const w = sum(x), b = 2 * w === n ? x[0] : Number(2 * w > n); return { sent: [b], y: x.map(() => b) }; }
  if (key === 'g23') { const w = x.reduce((s, b, i) => s | (b << (22 - i)), 0), y = w ^ golayError(golayRest(w)), out = x.map((_, i) => (y >> (22 - i)) & 1); return { sent: out.slice(0, k), y: out }; }
  const s = x.reduce((q, b, i) => (b ? q ^ (i + 1) : q), 0), y = x.slice(); if (s) y[s - 1] ^= 1; return { sent: y.filter((_, i) => i & (i + 1)), y };
}
export const inCode = (key, y) => encodeBlock(key, y).y.every((b, i) => b === y[i]);

/* ── 7.2: information, distortion and exact solutions ── */
/** Mean cost, mutual information and output law of a test channel Q (rows: source letters). */
export function channel(P, Q, d) {
  const m = Q[0].length, r = Array.from({ length: m }, (_, j) => sum(P.map((p, i) => p * Q[i][j])));
  return { r, D: sum(P.map((p, i) => p * sum(Q[i].map((q, j) => q * d[i][j])))), I: Math.max(0, sum(P.map((p, i) => p * sum(Q[i].map((q, j) => xlog(q, r[j])))))) };
}
export const pairCost = (lost) => [[0, 1], [lost, 0]];
/** I and D of the channel 0→1 with chance a, 1→0 with chance b, for P(1) = p. */
export function pairAt(p, lost, a, b) { const r = (1 - p) * a + p * (1 - b); return { D: (1 - p) * a + p * lost * b, I: Math.max(0, (1 - p) * (xlog(a, r) + xlog(1 - a, 1 - r)) + p * (xlog(1 - b, r) + xlog(b, 1 - r))) }; }
export const pairMax = (p, lost) => Math.min(p * lost, 1 - p);
const bySlope = (p, lost, s) => {
  const u = Math.exp(-s), w = Math.exp(-s * lost), det = -Math.expm1(-s * (1 + lost)), Z0 = ((1 - p) * det) / -Math.expm1(-s * lost), Z1 = (p * det) / -Math.expm1(-s), r0 = (Z0 - Z1 * u) / det, r1 = (Z1 - Z0 * w) / det;
  return r0 <= 0 || r1 <= 0 ? null : { a: (r1 * u) / Z0, b: (r0 * w) / Z1, s };
};
/** The best test channel for two letters and budget D, from the exact equations for a given slope. */
export function pairBest(p, lost, D) {
  if (D >= pairMax(p, lost) - 1e-12) return p * lost <= 1 - p ? { a: 0, b: 1, R: 0, s: 0 } : { a: 1, b: 0, R: 0, s: 0 };
  if (D <= 0) return { a: 0, b: 0, R: h2(p), s: Infinity };
  let lo = -14, hi = 7, z = null; for (let i = 0; i < 52; i++) { const m = (lo + hi) / 2, q = bySlope(p, lost, Math.exp(m)); if (!q || pairAt(p, lost, q.a, q.b).D > D) lo = m; else { hi = m; z = q; } }
  return { ...z, R: pairAt(p, lost, z.a, z.b).I };
}
export function pairCurve(p, lost, n = 60) { const top = pairMax(p, lost); return seq(0, 1, n, (t) => { const D = top * t * t; return [D, pairBest(p, lost, D).R]; }); }

/** Where the tangent from (e, 0) touches 1 − h(D): the start of the straight piece when "?" costs e. */
export function askTouch(e) { if (e >= 0.5) return 0.5; let lo = 1e-12, hi = 0.5; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if ((1 - e) * log2(1 - m) + e * log2(m) < -1) lo = m; else hi = m; } return (lo + hi) / 2; }
const WHEEL = [0, 0.5, 1, 1, 0.5];
/** The cases of the second view: source law, costs, range of D, and the best channel for a given D. */
export function costCase(kind, o = {}) {
  if (kind === 'letters') {
    const b = o.b, P = Array(b).fill(1 / b);
    return { P, d: P.map((_, i) => P.map((_, j) => Number(i !== j))), lo: 0, hi: 1 - 1 / b, best: (D) => P.map((_, i) => P.map((_, j) => (i === j ? 1 - D : D / (b - 1)))), rate: (D) => log2(b) - h2(D) - D * log2(b - 1) };
  }
  if (kind === 'ask') {
    const e = o.e, D0 = askTouch(e), hi = Math.min(e, 0.5), R0 = 1 - h2(D0);
    return { P: [0.5, 0.5], d: [[0, 1, e], [1, 0, e]], lo: 0, hi, touch: D0 < hi ? [D0, R0] : null, best: (D) => { const t = D <= D0 ? 0 : (D - D0) / (hi - D0), q = Math.min(D, D0); return [[(1 - t) * (1 - q), (1 - t) * q, t], [(1 - t) * q, (1 - t) * (1 - q), t]]; }, rate: (D) => (D <= D0 ? 1 - h2(D) : (R0 * (hi - D)) / (hi - D0)) };
  }
  if (kind === 'wheel') {
    const P = Array(5).fill(0.2), row = (s) => { const w = WHEEL.map((x) => Math.exp(-s * x)), z = sum(w); return w.map((x) => x / z); }, mean = (q) => sum(q.map((x, i) => x * WHEEL[i]));
    const at = (D) => { if (D <= 0) return [1, 0, 0, 0, 0]; if (D >= 0.6 - 1e-12) return P; let lo = 0, hi = 200; for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; if (mean(row(m)) > D) lo = m; else hi = m; } return row(hi); };
    return { P, d: P.map((_, i) => P.map((_, j) => WHEEL[(j - i + 5) % 5])), lo: 0, hi: 0.6, best: (D) => { const q = at(D); return P.map((_, i) => P.map((_, j) => q[(j - i + 5) % 5])); }, rate: (D) => log2(5) + sum(at(D).map((x) => xlog(x, 1))) };
  }
  // −1, 0, 1 written with −½ and +½ only
  const P = Array(3).fill(1 / 3); return { P, d: [[1, 2], [1, 1], [2, 1]], lo: 1, hi: 4 / 3, best: (D) => { const e = clamp(1.5 * (D - 1), 0, 0.5); return [[1 - e, e], [0.5, 0.5], [e, 1 - e]]; }, rate: (D) => (2 / 3) * (1 - h2(clamp(1.5 * (D - 1), 0, 0.5))) };
}
export const MIXES = { flip: [[[1, 0, 0], [0, 1, 0]], [[0, 1, 0], [1, 0, 0]]], sided: [[[1, 0, 0], [0.6, 0.4, 0]], [[0.9, 0.1, 0], [0, 1, 0]]], ask: [[[1, 0, 0], [0, 1, 0]], [[0, 0, 1], [0, 0, 1]]] };
export const mixOf = (A, B, t) => A.map((row, i) => row.map((q, j) => (1 - t) * q + t * B[i][j]));

/* ── 7.3: a biased bit ── */
export const binaryRate = (p, D) => (D >= Math.min(p, 1 - p) ? 0 : h2(p) - h2(D));
/** Joint chances m[source][written]. best: the optimal channel; otherwise both source letters are flipped with chance D. */
export function binaryJoint(p, D, best = true) {
  const e = Math.min(p, 1 - p); if (!best) return [[(1 - p) * (1 - D), (1 - p) * D], [p * D, p * (1 - D)]];
  if (D >= e) return p <= 0.5 ? [[1 - p, 0], [p, 0]] : [[0, 1 - p], [0, p]];
  const r = (p - D) / (1 - 2 * D); return [[(1 - r) * (1 - D), r * D], [(1 - r) * D, r * (1 - D)]];
}
export const jointInfo = (m) => { const a = m.map(sum), b = [m[0][0] + m[1][0], m[0][1] + m[1][1]]; return Math.max(0, sum(m.flatMap((row, i) => row.map((x, j) => xlog(x, a[i] * b[j]))))); };
/** Bits per letter for code words with a share w of ones, long words: null when no such word can come within D. */
export function shareCost(p, D, w) {
  if (Math.abs(p - w) > D + 1e-12) return null; if (p + w - 2 * p * w <= D) return 0;
  const j = (p + w - D) / 2; return jointInfo([[1 - p - w + j, w - j], [p - j, j]].map((r) => r.map((x) => Math.max(0, x))));
}
/** The same by exact counting for words of n letters: −log₂ of the share of the source words with K ones that one code word with W ones can serve. */
export function countCosts(p, D, n) {
  const L = new Float64Array(n + 1); for (let i = 1; i <= n; i++) L[i] = L[i - 1] + Math.log(i); const C = (a, b) => L[a] - L[b] - L[a - b], K = Math.round(n * p), most = Math.floor(n * D + 1e-9), all = C(n, K);
  return { K, most, costs: seq(0, n, n, (W) => { const top = Math.min(K, W), low = Math.max(0, K + W - n, Math.ceil((K + W - most) / 2)); if (low > top) return null; if (low === Math.max(0, K + W - n)) return 0; let m = -Infinity; const t = []; for (let j = low; j <= top; j++) { const x = C(W, j) + C(n - W, K - j) - all; t.push(x); if (x > m) m = x; } return Math.max(0, -(m + Math.log(t.reduce((s, x) => s + Math.exp(x - m), 0))) / Math.LN2 / n); }) };
}
/** Known codes on a biased source, exactly. The rate is the entropy of the code word per letter, which 4.6 shows can be reached over long runs. */
export function biasedCode(key, p) {
  const { n, k } = CODES[key], chance = (w) => (w < 0 || w > n ? 0 : p ** w * (1 - p) ** (n - w)), use = new Array(n + 1).fill(0); let H = 0, D = 0;
  if (key[0] === 'm') { let one = 0; for (let w = 0; w <= n; w++) { const q = binom(n, w) * chance(w), up = 2 * w > n ? 1 : 2 * w === n ? 0.5 : 0; one += q * up; D += (q * Math.min(w, n - w)) / n; } use[0] = 1 - one; use[n] = one; H = h2(one); }
  else { const A = hammingWeights(n); let stay = 0; A.forEach((many, w) => { const q = chance(w) + w * chance(w - 1) + (n - w) * chance(w + 1); use[w] = many * q; stay += many * chance(w); if (many && q > 0) H -= many * q * log2(q); }); D = Math.max(0, 1 - stay) / n; }
  return { n, k, use, R: H / n, D };
}
/** A code made for a rare letter: a block with exactly one rare letter is written as a block without any, every other block is kept. */
export function clearLone(n, p) {
  const q = Math.min(p, 1 - p), chance = (w) => q ** w * (1 - q) ** (n - w), one = n * chance(1), none = chance(0) + one, use = seq(0, n, n, (w) => (w ? binom(n, w) * chance(w) : none)); use[1] = 0;
  let H = none > 0 ? -none * log2(none) : 0; for (let w = 2; w <= n; w++) if (chance(w) > 0) H -= use[w] * log2(chance(w));
  return { n, use, R: H / n, D: one / n };
}
/** Number of words of each weight in the Hamming code of length n, by the usual recurrence. */
export function hammingWeights(n) { const A = [1, 0]; for (let w = 2; w <= n; w++) A[w] = Math.round((binom(n, w - 1) - A[w - 1] - (n - w + 2) * A[w - 2]) / w); return A; }
