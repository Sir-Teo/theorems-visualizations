// Models for NT 7.11 to 7.13: Liouville's wall, exponents along convergents, and counts for Khinchin's theorem.
import { abs, commonDigits, eDigits, logBig } from './ch06.shared.js';

export const LN10 = Math.LN10;
/** Seeded generator (mulberry32), strictly between 0 and 1. */
export function generator(seed) { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= (t + Math.imul(t ^ (t >>> 7), t | 61)) | 0; return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296; }; }

/* ── algebraic numbers ── */
const at = (f, x) => { let y = 0; for (let i = f.length - 1; i >= 0; i--) y = y * x + f[i]; return y; };
const slope = (f) => f.slice(1).map((c, i) => c * (i + 1));
/** Integer polynomials (constant term first) and the root meant. All but the last are irreducible of degree n >= 2. */
export const ROOTS = {
  sqrt2: { name: '√2', f: [-2, 0, 1], near: 1.414 }, cbrt2: { name: '∛2', f: [-2, 0, 0, 1], near: 1.26 },
  cos7: { name: '2cos(2π/7)', f: [-1, -2, 1, 1], near: 1.247 }, root5: { name: '⁵√2', f: [-2, 0, 0, 0, 0, 1], near: 1.1487 },
  cbrt3: { name: '∛3', f: [-3, 0, 0, 1], near: 1.442 }, cbrt5: { name: '∛5', f: [-5, 0, 0, 1], near: 1.71 }, half3: { name: '3/2', f: [-3, 2], near: 1.5 },
};
for (const r of Object.values(ROOTS)) { let x = r.near; const d = slope(r.f); for (let i = 0; i < 30; i++) x -= at(r.f, x) / at(d, x); r.x = x; r.n = r.f.length - 1; let m = 0; for (let i = 0; i <= 2000; i++) m = Math.max(m, Math.abs(at(d, x - 1 + i / 1000))); r.slope = m; r.wall = Math.min(1, 1 / m); }
/** The whole number q^n f(p/q). Exact in doubles for q <= 300 and the degrees used here. */
export const whole = (f, p, q) => f.reduce((s, c, i) => s + c * p ** i * q ** (f.length - 1 - i), 0);
export const valueAt = at;
/** Exact partial quotients of the root of f in (a0, a0 + 1): replace x by a + 1/x in the integer polynomial, again and again. */
export function rootQuotients(f, N, a0 = 1) {
  let P = f.map(BigInt); const out = [], sign = (x) => { let y = 0n; for (let i = P.length - 1; i >= 0; i--) y = y * x + P[i]; return y > 0n ? 1 : y < 0n ? -1 : 0; };
  for (let n = 0; n < N; n++) {
    let a = BigInt(a0);
    if (n) { const top = P.at(-1) > 0n ? 1 : -1; let hi = 2n; a = 1n; while (sign(hi) !== top) { a = hi; hi *= 2n; } while (hi - a > 1n) { const m = (a + hi) / 2n; if (sign(m) === top) hi = m; else a = m; } } // one root above 1, so the sign changes once
    out.push(Number(a)); const Q = P.slice(); for (let i = 0; i < Q.length - 1; i++) for (let j = Q.length - 2; j >= i; j--) Q[j] += a * Q[j + 1]; P = Q.reverse();
  }
  return out;
}
/**
 * From partial quotients a_0, a_1, ... (numbers, or {ln} for giants) to ln q_n and ln Theta_n, Theta_n = q_n |q_n x - p_n|.
 * Theta_n = 1/(r_{n+1} + s_n), r the tail [a_{n+1}; a_{n+2}, ...] and s_n = q_{n-1}/q_n. The last `spare` indices are dropped.
 */
export function follow(a, spare = 30) {
  const N = a.length, num = (z) => (typeof z === 'number' ? z : Infinity), ln = (z, s) => (typeof z === 'number' ? Math.log(z + s) : z.ln), r = new Float64Array(N + 1); r[N] = Infinity; for (let i = N - 1; i > 0; i--) r[i] = num(a[i]) + 1 / r[i + 1];
  const lnq = [], lnT = []; let s = 0, L = 0; for (let n = 0; n < N - spare; n++) { if (n) { L += ln(a[n], s); s = 1 / (num(a[n]) + s); } lnq.push(L); lnT.push(typeof a[n + 1] === 'number' ? -Math.log(r[n + 1] + s) : -a[n + 1].ln); }
  return { lnq, lnT };
}
/** Local exponent mu_n: |x - p_n/q_n| = q_n^(-mu_n). Null while q_n = 1. */
export const exponents = ({ lnq, lnT }) => lnq.map((L, i) => (L > 0 ? 2 - lnT[i] / L : null));

/* ── Liouville's series ── */
export const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800, 39916800, 479001600];
export const PLACES = { factorial: (k) => FACT[k], squares: (k) => k * k, stop: (k) => (k <= 4 ? FACT[k] : Infinity) };
/** log10 of q^n |x - p/q| for x = sum of base^(-place k), cut after K terms, q = base^(place K). Null when the cut is the number itself. */
export function cutPower(kind, base, n, K) {
  const g = PLACES[kind], lb = Math.log10(base), next = g(K + 1); if (!Number.isFinite(next)) return null; let rest = 1; for (let k = K + 2; k <= K + 4; k++) rest += base ** -(Math.min(1e6, g(k) ?? 1e6) - next < 0 ? Infinity : (g(k) ?? Infinity) - next);
  return lb * (n * g(K) - next) + Math.log10(rest);
}
/** First K from which every cut lies below 10^(-C) / q^n; null if there is none. */
export function breaksFrom(kind, base, n, C) {
  if (kind === 'stop' || (kind === 'squares' && n > 1)) return null; if (kind === 'squares') { let K = 1; while (cutPower(kind, base, 1, K) >= -C) K = K < 1000 ? K + 1 : Math.max(K + 1, Math.floor((C / Math.log10(base) - 1) / 2) - 1); return K; }
  for (let K = 10; K >= 1; K--) if (cutPower(kind, base, n, K) >= -C) return K + 1; return 1;
}
/** Partial quotients of x = sum 10^(-k!), those common to both ends of [p/q, (p+1)/q], q = 10^9000, the sum cut after 7 terms; they pass the denominator 10^720. */
export function liouvilleQuotients() { const q = 10n ** 9000n; let p = 0n; for (let k = 1; k <= 7; k++) p += 10n ** BigInt(9000 - FACT[k]); return commonDigits({ p, q }, { p: p + 1n, q }, 400).map((a) => (a < 10n ** 300n ? Number(a) : { ln: logBig(abs(a)) })); }
export const eQuotients = (N) => eDigits(N).map(Number);

/**
 * What an average random number shows: mean of mu_n - 2 = -ln Theta_n / ln q_n for large n. Mean of -ln Theta under the limit law with
 * density 1/ln 2 on [0, 1/2] and (1/x - 1)/ln 2 on [1/2, 1], divided by Levy's pi^2/(12 ln 2) for (ln q_n)/n. The answer is TYPICAL/n.
 */
export const TYPICAL = ((Math.LN2 ** 2 / 2 + Math.LN2) / Math.LN2) / (Math.PI ** 2 / (12 * Math.LN2));

/* ── random numbers, uniform in (0, 1), given by their continued fraction ── */
/**
 * If a_1..a_n are known, the tail t = [0; a_{n+1}, ...] of a uniform x has distribution function (1+s)t/(1+st), s = q_{n-1}/q_n.
 * So each quotient can be drawn exactly, one after the other, with small numbers only.
 */
export function randomQuotients(seed, N) { const u = generator(seed), out = [0]; let s = 0; while (out.length < N) { const z = u(), a = Math.floor((1 + s - s * z) / z); out.push(a); s = 1 / (a + s); } return out; }
/** A number built to have exponent 3 at n = 10, 20, 40, 80, 160: there the next quotient is as large as q_n itself. */
export const SPIKES = [10, 20, 40, 80, 160];
export function builtQuotients(N) { const a = randomQuotients(12, N); let s = 0, L = 0; for (let n = 1; n < N; n++) { if (SPIKES.includes(n - 1)) a[n] = L < 30 ? Math.round(Math.exp(L)) : { ln: L }; const v = typeof a[n] === 'number' ? a[n] : Infinity; L += typeof a[n] === 'number' ? Math.log(v + s) : a[n].ln; s = 1 / (v + s); } return a; }

/* ── Khinchin: psi(q) = 1/(q (ln q)^s), reduced solutions of |qx - p| < psi(q), q >= 3 ── */
export const LAST = 1000 * LN10; // ln of the largest denominator followed, 10^1000
export const small = (s) => Math.floor(Math.exp(2 ** (1 / s))); // up to here q psi(q) >= 1/2 and a solution need not be a convergent
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
/**
 * Random numbers one after another from one seed; each call of the returned function adds `count` more. For each number: its value, and
 * ln ln q (`at`) and rho = -ln Theta / ln ln q for the convergents that solve rule s = 0.5 or nearly do. So q solves a rule with s >= 0.5 exactly when rho > s.
 */
export function crowdStream(seed) {
  const u = generator(seed), A = new Float64Array(4000), S = new Float64Array(4000), base = new Float64Array(4000), prod = new Float64Array(4000); // ln q_n = base + ln prod: few logarithms
  return (count) => {
    const at = [], rho = [], from = [0], xs = [];
    for (let j = 0; j < count; j++) {
      let n = 0, s = 0, l = 0, P = 1, spare = 0; while (spare < 25 && n < 3998) { S[n] = s; base[n] = l; prod[n] = P; const z = u(), a = Math.floor((1 + s - s * z) / z); A[++n] = a; P *= a + s; s = 1 / (a + s); if (P > 1e40) { l += Math.log(P); P = 1; } if (l > LAST) spare++; }
      let r = Infinity; const keep = []; for (let i = n - 1; i >= 0; i--) { r = A[i + 1] + 1 / r; const t = r + S[i]; if (t * t > base[i]) { const L = base[i] + Math.log(prod[i]); if (L > 1 && L <= LAST) { const w = Math.log(L); keep.push(w, Math.log(t) / w); } } } xs.push(1 / r); for (let i = keep.length - 2; i >= 0; i -= 2) { at.push(keep[i]); rho.push(keep[i + 1]); } from.push(at.length);
    }
    return { at, rho, from, xs, count };
  };
}
export const crowd = (seed, count) => crowdStream(seed)(count);
/** ln ln q of every reduced solution, number by number, in rising order. */
export function solutions(C, s) {
  const lim = small(s), edge = lim >= 3 ? Math.log(Math.log(lim + 0.5)) : 0; return C.xs.map((x, j) => { const out = []; for (let q = 3; q <= lim; q++) { const p = Math.round(q * x); if (Math.abs(q * x - p) < 1 / (q * Math.log(q) ** s) && gcd(p, q) === 1) out.push(Math.log(Math.log(q))); } for (let i = C.from[j]; i < C.from[j + 1]; i++) if (C.at[i] > edge && C.rho[i] > s) out.push(C.at[i]); return out; });
}
/** The same for one given number (quotients from a_0 = its whole part). */
export function solutionsOf(a, x, s) { const { lnq, lnT } = follow(a), at = [], rho = []; lnq.forEach((l, i) => { if (l > 1 && l <= LAST) { const w = Math.log(l); at.push(w); rho.push(-lnT[i] / w); } }); return solutions({ at, rho, from: [0, at.length], xs: [x], count: 1 }, s)[0]; }
const CUT = 100000, PHI = (() => { const f = Uint32Array.from({ length: CUT + 1 }, (_, i) => i); for (let p = 2; p <= CUT; p++) if (f[p] === p) for (let k = p; k <= CUT; k += p) f[k] -= f[k] / p; return f; })(), LNQ = Float64Array.from({ length: CUT + 1 }, (_, q) => Math.log(q));
export const totients = PHI;
const area = (a, b, s) => (Math.abs(s - 1) < 1e-9 ? b - a : (Math.exp((1 - s) * b) - Math.exp((1 - s) * a)) / (1 - s)); // integral of dL / L^s with a, b = ln L
/** Expected number of reduced solutions with 3 <= q <= Q as a function of ln ln Q: the exact sum up to 10^5, then phi(q)/q replaced by its mean 6/pi^2. */
export function expected(s) { const sum = new Float64Array(CUT + 1); for (let q = 3; q <= CUT; q++) sum[q] = sum[q - 1] + (2 * PHI[q]) / (q * q * LNQ[q] ** s); const w0 = Math.log(LNQ[CUT]); return { to: (w) => (w <= w0 ? sum[Math.min(CUT, Math.floor(Math.exp(Math.exp(w)) + 1e-9))] : sum[CUT] + (12 / Math.PI ** 2) * area(w0, w, s)), limit: s > 1 ? sum[CUT] + ((12 / Math.PI ** 2) * Math.exp((1 - s) * w0)) / (s - 1) : Infinity }; }
export const upTo = (list, w) => { let n = 0; while (n < list.length && list[n] <= w + 1e-12) n++; return n; };
export function summary(counts) { const n = counts.length, mean = counts.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(counts.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)), z = [...counts].sort((a, b) => a - b), q = (p) => z[Math.min(n - 1, Math.floor(p * n))]; return { mean, sd, se: sd / Math.sqrt(n), low: q(0.05), high: q(0.95) }; }
/** Mean and middle 90% of the counts up to each w of a rising list: the same numbers as `summary`, without sorting. */
export function bands(set, ws) {
  const n = set.length, k = new Uint32Array(n), top = Math.max(0, ...set.map((z) => z.length)), h = new Uint32Array(top + 1); h[0] = n; let sum = 0;
  const q = (p) => { let left = Math.min(n - 1, Math.floor(p * n)), c = 0; while (left >= h[c]) left -= h[c++]; return c; };
  return ws.map((w) => { for (let j = 0; j < n; j++) while (k[j] < set[j].length && set[j][k[j]] <= w + 1e-12) { h[k[j]]--; h[++k[j]]++; sum++; } return { mean: sum / n, low: q(0.05), high: q(0.95) }; });
}

/* ── the example of Duffin and Schaeffer, one block ── */
export const divisors = (N) => Array.from({ length: N - 1 }, (_, i) => i + 2).filter((q) => N % q === 0);
/** psi(q) = e q/N for the divisors q > 1 of N. Every interval |x - p/q| < psi(q)/q then has the same half-width e/N. */
export function block(N, e) { const d = divisors(N); return { d, all: d.reduce((s, q) => s + (2 * e * q) / N, 0), reduced: d.reduce((s, q) => s + (2 * e * PHI[q]) / N, 0), union: 2 * e, half: e / N }; }
