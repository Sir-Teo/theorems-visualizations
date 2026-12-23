// Models for NT 7.7–7.10: boxes and coverings, errors of fractions, continued fractions with bounded terms, Markov triples.
// Whole numbers decide every tie, sign and count that the text calls exact; floating point is used for drawing and for values far from a tie.
import { surd, digits, eDigits } from './ch06.shared.js';

export const PHI = (1 + Math.sqrt(5)) / 2, HURWITZ = 1 / Math.sqrt(5), LOG_PHI = Math.log(PHI);
export const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return Math.abs(a); };

/* ── 7.7 ── */
/** Multiples k·α for k = first … N, their fractional parts and boxes [i/N, (i+1)/N). α = {num, den} is exact; α = {x} is an irrational in floating point (fine for the N ≤ 24 used here). */
export function multiples(alpha, N, first = 0) {
  const out = [];
  for (let k = first; k <= N; k++) {
    if (alpha.den) { const t = k * alpha.num, whole = Math.floor(t / alpha.den), r = t - whole * alpha.den; out.push({ k, whole, frac: r / alpha.den, box: Math.floor((r * N) / alpha.den) }); }
    else { const t = k * alpha.x, whole = Math.floor(t); out.push({ k, whole, frac: t - whole, box: Math.floor((t - whole) * N) }); }
  }
  return out;
}
/** The first point that falls into a box already taken, with the earlier one: q = j − i and p give |qα − p| < 1/N. */
export function sharedBox(points) { const seen = new Map(); for (const b of points) { const a = seen.get(b.box); if (a) return { i: a.k, j: b.k, box: b.box, q: b.k - a.k, p: b.whole - a.whole }; seen.set(b.box, b); } return null; }
/** Distance from qα to the nearest whole number p, with p. */
export function nearest(alpha, q) { if (alpha.den) { const t = q * alpha.num, p = Math.floor((2 * t + alpha.den) / (2 * alpha.den)); return { q, p, err: Math.abs(t - p * alpha.den) / alpha.den }; } const t = q * alpha.x, p = Math.round(t); return { q, p, err: Math.abs(t - p) }; }

/** The intervals |x − p/q| ≤ c/(qN), q ≤ N, reduced p/q in [0, 1], with c = j/200, laid over [0, 1]. Endpoints are fractions with small whole numbers, so touching is decided exactly. */
export function cover(N, j) {
  const rows = [], less = (a, b) => a[0] * b[1] < b[0] * a[1];
  for (let q = 1; q <= N; q++) for (let p = 0; p <= q; p++) if (gcd(p, q) === 1) rows.push({ p, q, lo: [200 * p * N - j, 200 * q * N], hi: [200 * p * N + j, 200 * q * N] });
  const sorted = [...rows].sort((a, b) => a.lo[0] * b.lo[1] - b.lo[0] * a.lo[1]); let reach = [0, 1]; const gaps = [], touch = []; let started = false;
  for (const r of sorted) { if (started) { if (less(reach, r.lo)) gaps.push([reach, r.lo]); else if (!less(r.lo, reach)) touch.push(reach); } started = true; if (less(reach, r.hi)) reach = r.hi; }
  return { rows, gaps, touch, missed: gaps.reduce((s, [a, b]) => s + b[0] / b[1] - a[0] / a[1], 0) };
}

/** For each q ≤ Q the nearest p, whether p/q is reduced, and whether |α − p/q| < 1/q², that is q·|qα − p| < 1 (exact for a rational α). For q = 1 the whole numbers on both sides of a non-whole α satisfy this, so both are listed; for q ≥ 2 only the nearest p can (|qα − p| < 1/q ≤ 1/2). */
export function plane(alpha, Q) {
  const out = [];
  for (let q = 1; q <= Q; q++) { let p, err, under; if (alpha.den) { const t = q * alpha.num; p = Math.floor((2 * t + alpha.den) / (2 * alpha.den)); const d = Math.abs(t - p * alpha.den); err = d / alpha.den / q; under = q * d < alpha.den; } else { const t = q * alpha.x; p = Math.round(t); const d = Math.abs(t - p); err = d / q; under = q * d < 1; } out.push({ p, q, err, under, reduced: gcd(p, q) === 1 }); if (q === 1 && err) { const far = 1 - err; out.push({ p: p + ((alpha.den ? alpha.num / alpha.den : alpha.x) > p ? 1 : -1), q, err: far, under: true, reduced: true }); } }
  return out;
}

/* ── continued fractions ── */
/** Θ_n = q_n²|x − p_n/q_n| = 1/([a_{n+1}; a_{n+2}, …] + [0; a_n, …, a_1]) from the partial quotients a_0, a_1, … (numbers). `parts` gives the three pieces of 1/Θ_n. */
export function parts(a, n, tail = 60) { let x = 0; for (let k = Math.min(a.length - 1, n + 1 + tail); k > n + 1; k--) x = 1 / (a[k] + x); let y = 0; for (let k = 1; k <= n; k++) y = 1 / (a[k] + y); return { a: a[n + 1], tail: x, head: y }; }
export const theta = (a, n, tail) => { const p = parts(a, n, tail); return 1 / (p.a + p.tail + p.head); };
export const thetas = (a, count) => Array.from({ length: count }, (_, n) => theta(a, n));
export const surdTerms = (D, count) => digits(surd(D), count).map(Number);
export const eTerms = (count) => eDigits(count).map(Number);
export const ones = (count) => Array(count).fill(1);
/** Runs of consecutive values above a limit: the length of the longest one. */
export const longestRun = (flags) => { let best = 0, now = 0; for (const f of flags) { now = f ? now + 1 : 0; if (now > best) best = now; } return best; };

/* ── 7.8: the golden ratio, exactly ── */
/** F_n²|φ − F_{n+1}/F_n| − 1/√5 = −(−1)ⁿ φ^(−2n)/√5: the size, and the sign from the parity of n. */
export const goldenGap = (n) => ({ above: n % 2 === 1, size: Math.exp(-2 * n * LOG_PHI) * HURWITZ });
export const goldenTheta = (n) => HURWITZ + (n % 2 ? 1 : -1) * goldenGap(n).size;
/** Number of reduced fractions p/q with q²|φ − p/q| < 1/√5 − δ, for 0 < δ. All of them are convergents (the constant is below 1/2), and only even n can count. */
export function goldenCount(delta) { let c = 0; for (let n = 2; goldenGap(n).size > delta; n += 2) c++; return c; }
export function fibonacci(n) { let a = 0n, b = 1n; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; }

/* ── periodic blocks: the exact limit value ── */
/** L² = num/den² for x = [block, block, …]: L = limsup 1/(q²|x − p/q|) = max over the positions of √disc / C, where the block product is [[A, B], [C, E]] and disc = (A + E)² − 4·(−1)^length. Exact while the entries stay below 2^26. */
export function blockValue(block) {
  const n = block.length; let disc = 0, C = Infinity, at = 0; const each = [];
  for (let s = 0; s < n; s++) { let A = 1, B = 0, c = 0, E = 1; for (let i = 0; i < n; i++) { const d = block[(s + i) % n]; [A, B] = [A * d + B, A]; [c, E] = [c * d + E, c]; } disc = (A + E) ** 2 - 4 * (n % 2 ? -1 : 1); each.push(c); if (c < C) { C = c; at = s; } }
  return { num: disc, den: C, L: Math.sqrt(disc) / C, at, each: each.map((c) => Math.sqrt(disc) / c) };
}
/** The Markov number m with L² = 9 − 4/m², if L < 3; otherwise null. */
export function markovOf({ num, den }) { const r = 9 * den * den - num; if (r <= 0) return null; const m2 = (4 * den * den) / r, m = Math.round(Math.sqrt(m2)); return m * m * r === 4 * den * den ? m : NaN; }
export const lowerBound = (M) => 1 / Math.sqrt(M * M + 4 * M);
/** Does the block reach the smallest limit constant 1/√(M² + 4M) possible for its largest term M? (exact) */
export const isWorst = (block) => { const M = Math.max(...block), b = blockValue(block); return b.num === b.den * b.den * (M * M + 4 * M); };
/** Limit values L of all blocks up to a given length with terms 1 … M; `m` is the largest term. Each value appears once per largest term, with the shortest length that gives it. */
export function blockCloud(M, longest) {
  const seen = new Map(), w = [];
  const visit = (len) => { if (w.length === len) { const m = Math.max(...w), b = blockValue(w), key = `${m}|${(b.num / (b.den * b.den)).toPrecision(12)}`; if (!seen.has(key)) seen.set(key, { m, L: b.L, len }); return; } for (let d = 1; d <= M; d++) { if (w.length && d < w[0]) continue; w.push(d); visit(len); w.pop(); } }; // a block may start with its smallest term: rotations have the same value
  for (let len = 1; len <= longest; len++) visit(len);
  return [...seen.values()];
}

/* ── 7.10: Markov triples in whole numbers ── */
export const isMarkov = ([x, y, z]) => x * x + y * y + z * z === 3n * x * y * z;
const sorted = (t) => [...t].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
/** Replace one entry (0 smallest, 1 middle, 2 largest of the sorted triple) by the other root of the quadratic: x → 3yz − x. */
export function jump(t, i) { const u = [...t], [y, z] = u.filter((_, k) => k !== i); u[i] = 3n * y * z - u[i]; return sorted(u); }
/** Triple reached from (1, 2, 5) by a word of 's' (replace the smallest) and 'm' (replace the middle one). */
export const walk = (word) => [...word].reduce((t, c) => jump(t, c === 's' ? 0 : 1), [1n, 2n, 5n]);
export function triplesUpTo(limit) { const out = [[1n, 1n, 1n], [1n, 1n, 2n]], go = (t) => { if (t[2] > limit) return; out.push(t); go(jump(t, 0)); go(jump(t, 1)); }; go([1n, 2n, 5n]); return out.sort((a, b) => (a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : 0)); }
/** log10 of a positive BigInt. */
export function log10(n) { const s = n.toString(); return Math.log10(Number(s.slice(0, 15))) + Math.max(0, s.length - 15); }
/** L = √(9 − 4/m²) and log10(3 − L), without cancellation: 3 − L = (4/m²)/(3 + L). */
export function lagrange(m) { const lg = log10(m), r = 4 * 10 ** (-2 * lg), L = Math.sqrt(9 - r); return { L, logGap: Math.log10(4) - 2 * lg - Math.log10(3 + L) }; }
/** A root of the Markov form m X² + (3m − 2k)XY + ((k² + 1)/m − 3k)Y² with k·y ≡ x (mod m): its periodic block of partial quotients. */
export function markovBlock([x, y, m]) { let k = 0n; if (m > 1n) while ((k * y - x) % m !== 0n) k++; const s = surd(9n * m * m - 4n, -(3n * m - 2n * k), 2n * m); return { k, form: [m, 3n * m - 2n * k, (k * k + 1n) / m - 3n * k], block: s.period.map(Number) }; }
export const ZAGIER = 0.1807171047; // constant of the counting law, as printed by Risager 2026
export const countLaw = (x) => ZAGIER * Math.log(3 * x) ** 2;
export const FREIMAN = (2221564096 + 283748 * Math.sqrt(462)) / 491993569;
