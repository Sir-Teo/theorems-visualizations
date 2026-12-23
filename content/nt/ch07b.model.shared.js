// Models for NT 7.5 (sums of squares from a lattice), 7.6 (circle problem), 7.14 (simultaneous approximation).
import { twoSquares } from './ch05.shared.js';

export const { PI } = Math;
export const mod = (a, n) => ((a % n) + n) % n;

/* ── 7.5 ── whole numbers only */
/** Least u with u² ≡ −1 (mod n), or −1 if there is none. */
export function rootOfMinusOne(n) { for (let u = 0; u < n; u++) if ((u * u + 1) % n === 0) return u; return -1; }
/** First pair (a, b), b ≤ a, with a² + b² ≡ −1 (mod n), or null. */
export function pairForMinusOne(n) { for (let a = 0; a < n; a++) for (let b = 0; b <= a; b++) if ((a * a + b * b + 1) % n === 0) return [a, b]; return null; }
/** All nonzero points (a, b) of the lattice a ≡ u b (mod n) in the square |a|, |b| ≤ half, the shortest first. */
export function latticePoints(n, u, half) {
  const out = [], H = Math.floor(half);
  for (let b = -H; b <= H; b++) for (let a = -H + mod(u * b + H, n); a <= H; a += n) if (a || b) out.push({ a, b, k: (a * a + b * b) / n });
  return out.sort((p, q) => p.k - q.k || Math.atan2(q.b, q.a) - Math.atan2(p.b, p.a));
}
/** Shortest vector of the four-square lattice above (z, w): x ≡ a z + b w, y ≡ b z − a w (mod n), both taken as near to 0 as possible. */
export function above(n, a, b, z, w) { const near = (r) => { const m = mod(r, n); return 2 * m > n ? m - n : m; }, x = near(a * z + b * w), y = near(b * z - a * w); return { v: [x, y, z, w], k: (x * x + y * y + z * z + w * w) / n }; }
/** Volume of the ball with R² = t·n, divided by 2^d · (index of the lattice): Minkowski needs more than 1. */
export const fill = (squares, t) => (squares === 2 ? (PI * t) / 4 : (PI * PI * t * t) / 32);
export const FORCED = { 2: 4 / PI, 4: (4 * Math.SQRT2) / PI }; // R²/n at which that quotient is 1
export const HERMITE = { 2: Math.sqrt(4 / 3), 4: (4 / 3) ** 1.5 };
/** What the lattice says about n: 'works' (there is a root), 'silent' (no root, yet n is a sum), 'none' (n is not a sum). */
export const verdict = (squares, n) => ((squares === 2 ? rootOfMinusOne(n) >= 0 : pairForMinusOne(n)) ? 'works' : squares === 2 && !twoSquares(n).length ? 'none' : 'silent');

/* ── 7.6 ── */
/** N(t) for t = 0…T: the number of whole-number points with x² + y² ≤ t. */
export function counts(T) {
  const N = new Int32Array(T + 1), top = Math.floor(Math.sqrt(T)); N[0] = 1;
  for (let x = 1; x <= top; x++) for (let y = 0, s = x * x; s <= T; s += 2 * y + 1, y++) N[s] += 4;
  for (let t = 1; t <= T; t++) N[t] += N[t - 1];
  return N;
}
/** Whole part of r², treating a value within rounding of a whole number as that number. */
export const square = (r) => { const s = r * r, n = Math.round(s); return Math.abs(s - n) < 1e-9 * (1 + n) ? n : Math.floor(s); };
/** N(r) for one whole or real r, by columns. */
export function countDisc(r) { const t = square(r); let n = 0, y = Math.floor(Math.sqrt(t)); for (let x = 0; x * x <= t; x++) { while (x * x + y * y > t) y--; n += (2 * y + 1) * (x ? 2 : 1); } return n; }
export const isSum = (N, t) => t === 0 || N[t] > N[t - 1];
export const slack = (r) => Math.SQRT2 * PI * r + PI / 2; // half-diagonal bound for |E|
export const gaussSlack = (r) => 4 + 8 * PI * r; // Gauss's 4 + 4l squares for a curve of length l, with l = 2πr
/** Unit squares round whole-number points that the circle of radius r cuts through. */
export function cutSquares(r) { const out = [], R = Math.ceil(r + 1); for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) { const ax = Math.abs(x), ay = Math.abs(y), near = Math.hypot(Math.max(0, ax - 0.5), Math.max(0, ay - 0.5)), far = Math.hypot(ax + 0.5, ay + 0.5); if (near < r && r < far) out.push([x, y]); } return out; }
/** Highest and lowest E(r) in `bins` equal steps of log r from 1 to √T, jumps included, and the mean of E² over each step (weight dt, t = r²). */
export function envelope(N, bins) {
  const T = N.length - 1, end = Math.sqrt(T), out = [], E = (t, at) => N[Math.min(T, Math.floor(at))] - PI * t;
  for (let i = 0; i < bins; i++) {
    const a = end ** (i / bins), b = i === bins - 1 ? end : end ** ((i + 1) / bins), ta = a * a, tb = Math.min(T, b * b); let hi = E(ta, ta), lo = hi, hr = a, lr = a, sum = 0, from = ta;
    const seg = (to, n) => { const p = n - PI * from, q = n - PI * to; sum += ((to - from) * (p * p + p * q + q * q)) / 3; from = to; };
    for (let t = Math.floor(ta) + 1; t <= tb; t++) { const before = N[t - 1] - PI * t, after = N[t] - PI * t; if (before < lo) { lo = before; lr = Math.sqrt(t); } if (after > hi) { hi = after; hr = Math.sqrt(t); } seg(t, N[t - 1]); }
    const n = N[Math.floor(from)], last = n - PI * tb; if (last < lo) { lo = last; lr = b; } if (tb > from) seg(tb, n);
    out.push({ r: Math.sqrt(a * b), hi, hr, lo, lr, rms: Math.sqrt(sum / (tb - ta)) });
  }
  return out;
}
/** Whole radii 1…R: [log10 r, log10 |E|, r, |E|]. */
export const wholeRadii = (R) => Array.from({ length: R }, (_, i) => { const r = i + 1, e = Math.abs(countDisc(r) - PI * r * r); return [Math.log10(r), Math.log10(e), r, e]; });
/** Largest |E| at any real radius up to r, read at `n` radii spaced evenly in log r. */
export function records(N, n) {
  const T = N.length - 1, end = Math.sqrt(T), out = []; let best = 1, t = 0;
  for (let i = 0; i <= n; i++) { const r = i === n ? end : end ** (i / n), s = Math.min(T, r * r); for (; t + 1 <= s; ) { t++; best = Math.max(best, PI * t - N[t - 1], N[t] - PI * t); } const now = Math.max(best, PI * s - N[Math.floor(s)]); out.push([Math.log10(r), Math.log10(now), r, now]); }
  return out;
}
/** Least-squares line through the points with a ≤ r ≤ b. */
export function slopeOf(P, a, b) { let n = 0, X = 0, Y = 0, XX = 0, XY = 0; const lo = a * (1 - 1e-12), hi = b * (1 + 1e-12); for (const [x, y, r] of P) if (r >= lo && r <= hi) { n++; X += x; Y += y; XX += x * x; XY += x * y; } const k = (n * XY - X * Y) / (n * XX - X * X); return { n, k, c: (Y - k * X) / n }; }

/* ── 7.14 ── */
export const DIGITS = 60, ONE = 10n ** BigInt(DIGITS);
const root = (n, k) => { let lo = 0n, hi = BigInt(n) * ONE; const goal = BigInt(n) * ONE ** BigInt(k); while (lo < hi) { const m = (lo + hi + 1n) / 2n; if (m ** BigInt(k) <= goal) lo = m; else hi = m - 1n; } return lo; };
const arctanOf = (inv) => { const S = ONE * 10n ** 10n, q = BigInt(inv); let term = S / q, sum = term, k = 1n; while (term) { term = -term / (q * q); k += 2n; sum += term / k; } return sum; };
const euler = () => { const S = ONE * 10n ** 10n; let term = S, sum = S, k = 1n; while (term) { term /= k++; sum += term; } return sum / 10n ** 10n; };
/** 2 cos(2π/7) is the root of y³ + y² − 2y − 1 between 1 and 2; cos(4π/7) = 2cos²(2π/7) − 1. */
const heptagon = () => { let lo = ONE, hi = 2n * ONE; const f = (y) => y ** 3n + y ** 2n * ONE - 2n * y * ONE * ONE - ONE ** 3n; while (hi - lo > 1n) { const m = (lo + hi) / 2n; if (f(m) <= 0n) lo = m; else hi = m; } return lo; };
const c7 = heptagon(), r2 = root(2, 2);
/** Each number as { big: 60 digits after the point, x: double } or, exactly, { num, den }. */
const real = (big) => ({ big, x: Number(big) / Number(ONE) }), frac = (num, den) => ({ num, den, big: (BigInt(num) * ONE) / BigInt(den), x: num / den });
export const PAIRS = {
  roots: { name: '√2 and √3', short: ['√2', '√3'], n: [real(r2), real(root(3, 2))] },
  cubic: { name: '∛2 and ∛4', short: ['∛2', '∛4'], n: [real(root(2, 3)), real(root(4, 3))] },
  seven: { name: 'cos 2π/7 and cos 4π/7', short: ['cos 2π/7', 'cos 4π/7'], n: [real(c7 / 2n), real((c7 * c7) / (2n * ONE) - ONE)] },
  pie: { name: 'π and e', short: ['π', 'e'], n: [real((4n * (4n * arctanOf(5) - arctanOf(239))) / 10n ** 10n), real(euler())] },
  twins: { name: '√2 and 2√2', short: ['√2', '2√2'], n: [real(r2), real(2n * r2)] },
  ratios: { name: '3/7 and 5/11', short: ['3/7', '5/11'], n: [frac(3, 7), frac(5, 11)] },
};
/** q·α minus the nearest whole number; exact up to one rounding for fractions, within 10⁻⁹ for q ≤ 10⁶ otherwise. */
export function off(num, q) { if (num.den) { const m = mod(q * num.num, num.den); return (2 * m > num.den ? m - num.den : m) / num.den; } const y = q * num.x; return y - Math.round(y); }
/** The box of side 1/T that holds the fractional part of l·α. */
export const boxOf = (num, l, T) => (num.den ? Math.floor((mod(l * num.num, num.den) * T) / num.den) : Math.floor((l * num.x - Math.floor(l * num.x)) * T));
export const part = (num, l) => (num.den ? mod(l * num.num, num.den) / num.den : l * num.x - Math.floor(l * num.x));
/** One scan of q = 1…Q: records of the larger error, of each error alone, and every q whose larger error is below q^(−1/2). */
export function scan(pair, Q) {
  const [A, B] = pair.n, both = [], first = [], second = [], good = []; let e = 9, f = 9, g = 9;
  for (let q = 1; q <= Q; q++) { const x = Math.abs(off(A, q)), y = Math.abs(off(B, q)), m = x > y ? x : y; if (m < e) { e = m; both.push([q, m]); } if (x < f) { f = x; first.push([q, x]); } if (y < g) { g = y; second.push([q, y]); } if (q * m * m < 1) good.push([q, m]); }
  return { both, first, second, good };
}
export const upTo = (list, N) => { let r = null; for (const p of list) if (p[0] <= N) r = p; else break; return r; };
/** All q ≤ N whose point lies in the square |x|, |y| ≤ w round the corner. */
export function nearCorner(pair, N, w) { const [A, B] = pair.n, out = []; for (let q = 1; q <= N; q++) { const x = off(A, q); if (x > w || x < -w) continue; const y = off(B, q); if (y <= w && y >= -w) out.push([x, y, q]); } return out; }
/** Dirichlet's boxes: drop the points of l = 0, 1, …, up to `n` of them, into T×T boxes; `hit` is the first pair that shares one. */
export function boxes(pair, T, n) { const seen = new Map(), P = []; let hit = null; for (let l = 0; l < n; l++) { const [i, j] = pair.n.map((a) => boxOf(a, l, T)), key = i * T + j; P.push({ l, i, j, x: part(pair.n[0], l), y: part(pair.n[1], l) }); if (seen.has(key)) hit ??= [seen.get(key), l]; else seen.set(key, l); } return { P, hit, used: seen.size }; }

const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const half = (a, b) => { let q = (2n * a + b) / (2n * b); if ((2n * a + b) % (2n * b) < 0n) q -= 1n; return q; }; // nearest whole number to a/b, b > 0
/** Gram–Schmidt in whole numbers: d_i = product of the first i squared lengths, L[i][j] = d_(j+1)·μ_ij. */
function gram(B) { const d = [1n], L = [[], [], []]; for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) { let u = dot(B[i], B[j]); for (let k = 0; k < j; k++) u = (d[k + 1] * u - L[i][k] * L[j][k]) / d[k]; if (j < i) L[i][j] = u; else d.push(u); } return { d, L }; }
/** LLL (δ = 3/4) for three rows of whole numbers, every length exact. Returns the basis at the start and after each swap, the last one size-reduced. */
export function lll(rows) {
  let B = rows.map((r) => r.slice()), k = 1, swaps = 0, G = gram(B); const film = [B.map((r) => r.slice())];
  while (k < 3) {
    for (let j = k - 1; j >= 0; j--) { const q = half(G.L[k][j], G.d[j + 1]); if (q) { B[k] = B[k].map((x, i) => x - q * B[j][i]); G = gram(B); } }
    const { d, L } = G;
    if (4n * d[k + 1] * d[k - 1] >= 3n * d[k] * d[k] - 4n * L[k][k - 1] * L[k][k - 1]) k++;
    else { [B[k], B[k - 1]] = [B[k - 1], B[k]]; swaps++; film.push(B.map((r) => r.slice())); G = gram(B); k = Math.max(1, k - 1); }
  }
  film[film.length - 1] = B; return { basis: B, swaps, film };
}
/** Input of Proposition (1.39) of Lenstra, Lenstra & Lovász for two numbers and ε = 10^(−k): rows e1, e2 and (−α, −β, c) with c just below 2^(−3/2)·ε³, all multiplied by UNIT.
 *  The factor 77 makes 3/7 and 5/11 exact; the other numbers are cut after 60 digits. */
export const C0 = 353553390n, UNIT = 77n * ONE; // 2^(−3/2) = 0.35355339059…, cut after nine digits
const scaled = (a) => (a.den ? (BigInt(a.num) * UNIT) / BigInt(a.den) : a.big * 77n);
export const approxLattice = (pair, k) => { const c = (C0 * UNIT) / 10n ** BigInt(9 + 3 * k); return { c, rows: [[UNIT, 0n, 0n], [0n, UNIT, 0n], [-scaled(pair.n[0]), -scaled(pair.n[1]), c]] }; };
/** The bound of the theorem for two numbers and ε = 10^(−k): whole part of 2^(3/2)·10^(2k), the integer square root of 8·10^(4k). */
export function promisedQ(k) { const n = 8n * 10n ** BigInt(4 * k); let x = 3n * 10n ** BigInt(2 * k); for (;;) { const y = (x + n / x) / 2n; if (y >= x) return x; x = y; } }
/** Real length of an integer row, as a double. */
export const size = (r) => Math.hypot(...r.map((x) => Number(x) / Number(UNIT)));
/** The approximation a row stands for: q, and the errors of qα and qβ with the sign of q > 0. */
export const reading = (r, c) => { const s = r[2] < 0n ? -1n : 1n; return { q: (s * r[2]) / c, x: -Number(s * r[0]) / Number(UNIT), y: -Number(s * r[1]) / Number(UNIT) }; };
/** Squared length of the shortest nonzero vector. For an LLL-reduced basis of rank 3, coefficients beyond ±3 cannot give a shorter one. */
export function shortest(B) { let best = null; for (let i = -3n; i <= 3n; i++) for (let j = -3n; j <= 3n; j++) for (let k = -3n; k <= 3n; k++) if (i || j || k) { const v = [0, 1, 2].map((t) => i * B[0][t] + j * B[1][t] + k * B[2][t]), s = dot(v, v); if (best === null || s < best) best = s; } return best; }
export const norm2 = (v) => dot(v, v);
