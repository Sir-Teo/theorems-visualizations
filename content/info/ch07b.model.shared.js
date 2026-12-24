// Models for INFO 7.4, 7.5, 7.6 and 7.10. Pure functions; all rates in bits, all sources with the units stated.
import { clamp, erfc, lgamma, rng } from '../../assets/js/viz/math.js';
import { binaryEntropy } from './ch05.shared.js';

export { binaryEntropy, clamp, rng };
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const log2 = Math.log2, LN2 = Math.LN2;
const xlog = (p) => (p > 0 ? p * Math.log2(p) : 0);

/* ── 7.4: the Gaussian source, variance 1 ── */
export const gaussR = (D) => (D >= 1 ? 0 : -0.5 * log2(D));
export const gaussD = (R) => 4 ** -R;
export const phi = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
export const upper = (x) => (x === Infinity ? 0 : x === -Infinity ? 1 : 0.5 * erfc(x / Math.SQRT2));
/** Mass of a bell curve between a and b, exact in the tails too. */
export const mass = (a, b) => (a >= 0 ? upper(a) - upper(b) : b <= 0 ? upper(-b) - upper(-a) : 1 - upper(-a) - upper(b));
const edgePhi = (x) => (Number.isFinite(x) ? phi(x) : 0);
/** Cells given by their inner thresholds; points: centroids unless given. Returns cells, squared error and index entropy. */
export function quantizer(cuts, points) {
  const t = [-Infinity, ...cuts, Infinity], cells = []; let H = 0, D = 1;
  for (let i = 0; i + 1 < t.length; i++) { const a = t[i], b = t[i + 1], p = mass(a, b); if (!(p > 0)) continue; const m1 = edgePhi(a) - edgePhi(b), c = points ? points(a, b, i) : m1 / p; cells.push({ a, b, p, c }); H -= xlog(p); D += c * c * p - 2 * c * m1; }
  return { cells, H, D };
}
/** An unlimited row of cells of width s; `edge` puts a border at 0, `mid` rebuilds at the middle of the cell. */
export function equalCells(s, { edge = false, mid = false } = {}) {
  const K = Math.ceil(9.5 / s) + 1, cuts = []; for (let k = -K; k <= K; k++) cuts.push(edge ? k * s : (k + 0.5) * s);
  return quantizer(cuts, mid ? (a, b) => (Number.isFinite(a) ? (Number.isFinite(b) ? (a + b) / 2 : a + s / 2) : b - s / 2) : undefined);
}
/** Best quantizer with N levels: alternate thresholds and centroids until nothing moves (the bell curve has one optimum). */
export function lloydMax(N) {
  let c = Array.from({ length: N }, (_, i) => (3.2 * (2 * i + 1 - N)) / Math.max(N, 2)), out;
  for (let k = 0; k < 6000; k++) { out = quantizer(c.slice(1).map((x, i) => (x + c[i]) / 2)); const n = out.cells.map((z) => z.c); let move = 0; n.forEach((x, i) => { move = Math.max(move, Math.abs(x - c[i])); }); c = n; if (move < 1e-10) break; }
  return out;
}
const equalLevels = (N, h) => { const c = (i) => (i - (N - 1) / 2) * h; return quantizer(Array.from({ length: N - 1 }, (_, i) => c(i) + h / 2), (a, b, i) => c(i)); };
/** Best N levels with one common distance between neighbours. */
export function bestEqual(N) {
  const g = (Math.sqrt(5) - 1) / 2; let a = 0.02, b = 2.5, x = b - g * (b - a), y = a + g * (b - a), fx = equalLevels(N, x).D, fy = equalLevels(N, y).D;
  for (let k = 0; k < 45; k++) if (fx < fy) { b = y; y = x; fy = fx; x = b - g * (b - a); fx = equalLevels(N, x).D; } else { a = x; x = y; fx = fy; y = a + g * (b - a); fy = equalLevels(N, y).D; }
  const h = (a + b) / 2; return { ...equalLevels(N, h), h };
}
/** The channel S' = aS + noise of variance q. */
export const testChannel = (a, q) => ({ D: (1 - a) ** 2 + q, I: a === 0 ? 0 : 0.5 * log2(1 + (a * a) / q), cov: a - a * a - q });
export const lowerBound = (h, D) => h - 0.5 * log2(2 * Math.PI * Math.E * D);
const BUMP = 0.25, BUMP_M = Math.sqrt(1 - BUMP ** 2);
/** Other sources of variance 1; h: differential entropy in bits. */
export const SOURCES = {
  bell: { f: phi, h: 0.5 * log2(2 * Math.PI * Math.E), top: 0.45 },
  uniform: { f: (x) => (Math.abs(x) <= Math.sqrt(3) ? 1 / (2 * Math.sqrt(3)) : 0), h: log2(2 * Math.sqrt(3)), top: 0.34 },
  laplace: { f: (x) => Math.exp(-Math.SQRT2 * Math.abs(x)) / Math.SQRT2, h: log2(Math.E * Math.SQRT2), top: 0.8 },
  bumps: { f: (x) => (phi((x - BUMP_M) / BUMP) + phi((x + BUMP_M) / BUMP)) / (2 * BUMP), top: 0.95 },
};
{ let h = 0; const f = SOURCES.bumps.f; for (let i = 0; i < 6000; i++) h -= xlog(f(-3 + (i + 0.5) / 1000)) / 1000; SOURCES.bumps.h = h; }
/** Straight lines between the rows [D, R] of a table that falls in D. */
export function readTable(rows, D) { if (D >= rows[0][0]) return rows[0][1]; for (let i = 1; i < rows.length; i++) if (D >= rows[i][0]) { const [a, y] = rows[i - 1], [b, z] = rows[i], t = Math.log(a / D) / Math.log(a / b); return y + t * (z - y); } return NaN; }

/* ── 7.5: codebooks ── */
/** Distance of every word of n bits to the nearest word of the book, by spreading out from the book. */
export function distances(book, n) {
  const N = 1 << n, d = new Int8Array(N).fill(-1), queue = new Int32Array(N); let head = 0, tail = 0; for (const w of book) if (d[w] < 0) { d[w] = 0; queue[tail++] = w; }
  while (head < tail) { const w = queue[head++]; for (let b = 0; b < n; b++) { const x = w ^ (1 << b); if (d[x] < 0) { d[x] = d[w] + 1; queue[tail++] = x; } } }
  return d;
}
export const bookError = (d, n) => { let s = 0; for (const x of d) s += x; return s / d.length / n; };
export function randomBook(n, k, seed) { const r = rng(seed * 7919 + n * 101 + k), M = 2 ** k; return Array.from({ length: M }, () => Math.min((1 << n) - 1, Math.floor(r() * (1 << n)))); }
/** Tries `tries` swaps of one word for another and keeps every swap that lowers the error. */
export function improveBook(book, n, tries, seed) {
  const r = rng(seed), out = [...book], N = 1 << n; let best = bookError(distances(out, n), n), kept = 0;
  for (let t = 0; t < tries; t++) { const i = Math.min(out.length - 1, Math.floor(r() * out.length)), old = out[i]; out[i] = Math.min(N - 1, Math.floor(r() * N)); const e = bookError(distances(out, n), n); if (e < best - 1e-12) { best = e; kept++; } else out[i] = old; }
  return { book: out, error: best, kept };
}
/** Send the first k bits as they are and fill up with 0. */
export const prefixBook = (n, k) => Array.from({ length: 2 ** k }, (_, i) => i << (n - k));
export function hammingBook() { const out = []; for (let w = 0; w < 128; w++) { let s = 0; for (let b = 0; b < 7; b++) if ((w >> b) & 1) s ^= b + 1; if (s === 0) out.push(w); } return out; }
/** The D at which h(p) − h(D) = R, for 0 <= R <= h(p), p <= 1/2. */
export function coinD(R, p = 0.5) { const want = binaryEntropy(p) - R; if (want <= 0) return 0; let a = 0, b = p; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (binaryEntropy(m) < want) a = m; else b = m; } return (a + b) / 2; }
export const coinR = (D, p = 0.5) => (D >= Math.min(p, 1 - p) ? 0 : binaryEntropy(p) - binaryEntropy(D));
/** Share of ones in the best reproduction law. */
export const coinLaw = (D, p) => (p === 0.5 ? 0.5 : (p - D) / (1 - 2 * D));
export function binomial(n, p) { const out = new Float64Array(n + 1), c = lgamma(n + 1); if (p <= 0 || p >= 1) { out[p <= 0 ? 0 : n] = 1; return out; } const a = Math.log(p), b = Math.log1p(-p); for (let k = 0; k <= n; k++) out[k] = Math.exp(c - lgamma(k + 1) - lgamma(n - k + 1) + k * a + (n - k) * b); return out; }
/** (1 − F)^M without loss when F is tiny. */
const missAll = (F, M) => (F >= 1 ? 0 : Math.exp(M * Math.log1p(-F)));
/** A whole number of words, rounded down, so that the rate is at most R. */
export const wordsIn = (n, R) => Math.max(1, n * R < 50 ? Math.floor(2 ** (n * R) + 1e-9) : 2 ** (n * R));
/** Mean error per bit over ALL random books: M words of n bits, each bit 1 with chance q; source bits 1 with chance p. Exact. */
export function meanRandom(n, M, q = 0.5, p = 0.5) {
  const one = (law) => { let F = 0, s = 0; for (let d = 0; d < n; d++) { F += law[d]; s += missAll(F, M); } return s / n; };
  if (q === 0.5) return one(binomial(n, 0.5));
  const W = binomial(n, p); let sum = 0, seen = 0;
  for (let w = 0; w <= n; w++) { if (W[w] < 1e-9) continue; const A = binomial(w, 1 - q), B = binomial(n - w, q), law = new Float64Array(n + 1); for (let i = 0; i <= w; i++) { const a = A[i]; if (a < 1e-90) continue; for (let j = 0; j <= n - w; j++) if (B[j] > 1e-90) law[i + j] += a * B[j]; } sum += W[w] * one(law); seen += W[w]; }
  return sum / seen;
}
/** Least error that books of rate R reach in the limit if their bits are 1 with chance q: the bits per symbol needed at error D are max over s of −sD − Σ p log2 Σ q 2^(−s d). */
export function lawFloor(R, q, p) {
  const at = (s) => { const e = 2 ** -s, z0 = 1 - q + q * e, z1 = q + (1 - q) * e, D = ((1 - p) * q * e) / z0 + (p * (1 - q) * e) / z1; return { D, need: -s * D - (1 - p) * log2(z0) - p * log2(z1) }; };
  let a = 0, b = 60; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (at(m).need < R) a = m; else b = m; } return at((a + b) / 2).D;
}
/** Mean squared error per number over random books on a sphere of radius √(n(1 − D)), D = 4^(−R); the source is a unit Gaussian. */
export function sphereRandom(n, M, D) {
  const K = 4000, h = Math.PI / K, c = Math.exp(lgamma(n / 2) - lgamma((n - 1) / 2)) / Math.sqrt(Math.PI), f = (t) => (n === 2 ? c : c * Math.sin(t) ** (n - 2)); let A = 0, last = f(0), loss = 0;
  for (let i = 1; i <= K; i++) { const t = i * h, now = f(t), before = missAll(clamp(A, 0, 1), M) * Math.sin(t - h); A += (h / 6) * (last + 4 * f(t - h / 2) + now); loss += (h / 2) * (before + missAll(clamp(A, 0, 1), M) * Math.sin(t)); last = now; }
  const r = Math.SQRT2 * Math.exp(lgamma((n + 1) / 2) - lgamma(n / 2)); return 2 - D - (2 * Math.sqrt(n * (1 - D)) * r * (1 - loss)) / n;
}
/** Chance that a fixed fair source word has a word of a random book within a share d; and the bits per symbol that one word costs. */
export function coverTable(n, M) { const law = binomial(n, 0.5); let F = 0; return Array.from({ length: Math.floor(n / 2) + 1 }, (_, m) => { F = Math.min(1, F + law[m]); return { d: m / n, F, hit: 1 - missAll(F, M), cost: -log2(F) / n }; }); }
/** The row of such a table that belongs to a share d of wrong bits. */
export const within = (table, d) => table[clamp(Math.floor((d + 1e-12) / (table[1].d - table[0].d) + 1e-9), 0, table.length - 1)];

/* ── 7.6: independent Gaussian parts ── */
/** Level L with Σ min(L, s) = D; every part gets error min(L, s). */
export function reverseFill(vars, D) {
  const total = vars.reduce((a, b) => a + b, 0), up = [...vars].sort((a, b) => a - b); let L = up.at(-1), used = 0; if (D < total) for (let i = 0; i < up.length; i++) { const l = (D - used) / (up.length - i); if (l <= up[i]) { L = l; break; } used += up[i]; }
  const errors = vars.map((s) => Math.min(L, s)); return { L, errors, bits: errors.map((e, i) => (e < vars[i] ? 0.5 * log2(vars[i] / e) : 0)), D: errors.reduce((a, b) => a + b, 0) };
}
export const splitBits = (vars, errors) => vars.map((s, i) => (errors[i] < s ? 0.5 * log2(s / errors[i]) : 0));
export const total = (xs) => xs.reduce((a, b) => a + b, 0);
/** Spectrum of a sequence of variance 1 with neighbour correlation r, at frequency w. */
export const markovSpectrum = (r, w) => (1 - r * r) / (1 - 2 * r * Math.cos(w) + r * r);
/** Level over the spectrum: mean error and rate per sample over evenly spaced frequencies. */
export function spectrum(r, N = 1000) { return Float64Array.from({ length: N }, (_, i) => markovSpectrum(r, ((i + 0.5) * Math.PI) / N)); }
export function spectrumFill(spec, L) { let D = 0, R = 0; for (const s of spec) { D += Math.min(L, s); if (s > L) R += 0.5 * log2(s / L); } return { D: D / spec.length, R: R / spec.length }; }
export function spectrumLevel(spec, D) { let a = 0, b = Math.max(...spec); if (D >= 1) return b; for (let k = 0; k < 44; k++) { const m = (a + b) / 2; if (spectrumFill(spec, m).D < D) a = m; else b = m; } return (a + b) / 2; }

/* ── 7.10: Blahut–Arimoto for R(D) ── */
export const CASES = {
  coin: { p: [0.8, 0.2], d: [[0, 1], [1, 0]], out: ['0', '1'], src: ['0', '1'] },
  three: { p: [0.6, 0.3, 0.1], d: [[0, 1, 1], [1, 0, 1], [1, 1, 0]], out: ['a', 'b', 'c'], src: ['a', 'b', 'c'] },
  erase: { p: [0.5, 0.5], d: [[0, 1, 0.25], [1, 0, 0.25]], out: ['0', '1', '?'], src: ['0', '1'] },
  alarm: { p: [0.9, 0.1], d: [[0, 1], [10, 0]], out: ['well', 'alarm'], src: ['well', 'alarm'] },
};
/** Everything about weights q at slope s: the channel, its error and rate, and the two bounds on R at this error. */
export function state({ p, d }, s, q) {
  const J = q.length, z = p.map((_, i) => { let u = 0; for (let j = 0; j < J; j++) u += q[j] * 2 ** (-s * d[i][j]); return u; }), W = p.map((_, i) => q.map((x, j) => (x * 2 ** (-s * d[i][j])) / z[i])), c = q.map((_, j) => { let u = 0; p.forEach((x, i) => { u += (x * 2 ** (-s * d[i][j])) / z[i]; }); return u; });
  let D = 0, B = 0; p.forEach((x, i) => { B -= x * log2(z[i]); W[i].forEach((w, j) => { D += x * w * d[i][j]; }); }); const lag = B; B -= s * D; const gain = q.reduce((a, x, j) => a + (x > 0 ? x * c[j] * log2(c[j]) : 0), 0);
  return { q, W, c, D, R: Math.max(0, B - gain), low: B - log2(Math.max(...c)), line: lag - log2(Math.max(...c)), s };
}
export const step = (q, c) => { const n = q.map((x, j) => x * c[j]), t = total(n); return n.map((x) => x / t); };
/** The run from start weights: the states with the step numbers `keep` (rising), each with its number k. */
export function run(problem, s, q0, keep) { let q = q0, k = 0; return keep.map((m) => { q = weightsAfter(problem, s, q, m - k); k = m; return { k, ...state(problem, s, q) }; }); }
/** Weights after k steps, without keeping the states in between. */
export function weightsAfter({ p, d }, s, q0, K) {
  const I = p.length, J = q0.length, E = new Float64Array(I * J); for (let i = 0; i < I; i++) for (let j = 0; j < J; j++) E[i * J + j] = 2 ** (-s * d[i][j]);
  const q = Float64Array.from(q0), c = new Float64Array(J); for (let k = 0; k < K; k++) { c.fill(0); for (let i = 0; i < I; i++) { let u = 0; for (let j = 0; j < J; j++) u += q[j] * E[i * J + j]; const w = p[i] / u; for (let j = 0; j < J; j++) c[j] += w * E[i * J + j]; } let t = 0; for (let j = 0; j < J; j++) t += q[j] *= c[j]; for (let j = 0; j < J; j++) q[j] /= t; } return [...q];
}
/** Solves A x = b in place for a small matrix stored in rows (partial pivoting); the answer is left in b. */
function solve(A, b, n) {
  for (let k = 0; k < n; k++) { let m = k; for (let i = k + 1; i < n; i++) if (Math.abs(A[i * n + k]) > Math.abs(A[m * n + k])) m = i; if (m !== k) { for (let j = k; j < n; j++) { const t = A[k * n + j]; A[k * n + j] = A[m * n + j]; A[m * n + j] = t; } const t = b[k]; b[k] = b[m]; b[m] = t; } for (let i = k + 1; i < n; i++) { const f = A[i * n + k] / A[k * n + k]; if (f) { for (let j = k; j < n; j++) A[i * n + j] -= f * A[k * n + j]; b[i] -= f * b[k]; } } }
  for (let i = n - 1; i >= 0; i--) { let u = b[i]; for (let j = i + 1; j < n; j++) u -= A[i * n + j] * b[j]; b[i] = u / A[i * n + i]; }
}
/** The optimum at slope s, found without the slow steps: Newton on Σ p log z + μ Σ log q, with μ lowered to 1e-11. The bounds in `state` certify the result. */
export function optimum(problem, s) {
  const { p, d } = problem, I = p.length, J = d[0].length, n = J + 1, E = new Float64Array(I * J), z = new Float64Array(I), g = new Float64Array(J), A = new Float64Array(n * n), y = new Float64Array(n); let q = new Float64Array(J).fill(1 / J), x = new Float64Array(J);
  p.forEach((_, i) => { const lo = Math.min(...d[i]); for (let j = 0; j < J; j++) E[i * J + j] = 2 ** (-s * (d[i][j] - lo)); });
  const value = (w, mu) => { let u = 0; for (let i = 0; i < I; i++) { let t = 0; for (let j = 0; j < J; j++) t += E[i * J + j] * w[j]; z[i] = t; u += p[i] * Math.log(t); } for (let j = 0; j < J; j++) u += mu * Math.log(w[j]); return u; };
  for (let mu = 0.1; mu > 5e-12; mu /= 8) for (let k = 0; k < 40; k++) {
    const now = value(q, mu); A.fill(0); // unknowns: relative changes y (dq = q·y) and the multiplier of Σ dq = 0
    for (let j = 0; j < J; j++) { g[j] = mu; for (let i = 0; i < I; i++) { const w = (E[i * J + j] * q[j]) / z[i]; g[j] += p[i] * w; for (let l = 0; l < J; l++) A[j * n + l] += (p[i] * w * E[i * J + l] * q[l]) / z[i]; } A[j * n + j] += mu; A[j * n + J] = A[J * n + j] = q[j]; y[j] = g[j]; }
    y[J] = 0; solve(A, y, n); let least = 0, gain = 0; for (let j = 0; j < J; j++) { least = Math.min(least, y[j]); gain += y[j] * g[j]; } let t = least < 0 ? Math.min(1, -0.95 / least) : 1;
    for (;;) { for (let j = 0; j < J; j++) x[j] = q[j] * (1 + t * y[j]); if (t < 1e-12 || value(x, mu) >= now + 1e-4 * t * gain - 1e-15) break; t /= 2; }
    const S = x.reduce((a, b) => a + b, 0); for (let j = 0; j < J; j++) x[j] /= S; [q, x] = [x, q]; if (gain < 1e-15) break;
  }
  const out = state(problem, s, [...q]); return { ...out, q: out.q.map((w) => (w < 1e-7 ? 0 : w)) };
}
/** Smallest and largest useful error. */
export const ends = ({ p, d }) => ({ min: total(p.map((x, i) => x * Math.min(...d[i]))), max: Math.min(...d[0].map((_, j) => total(p.map((x, i) => x * d[i][j])))) });
/** Reads "0.6 0.3 0.1" and "0 1 1 / 1 0 1 / 1 1 0"; returns {problem} or {error}. */
export function readProblem(a, b) {
  const row = (t) => t.trim().split(/[\s,;]+/).filter(Boolean).map(Number), p = row(a), d = b.split('/').map(row), J = d[0].length;
  if (p.length < 2 || p.length > 5 || p.some((x) => !Number.isFinite(x) || x <= 0)) return { error: 'give 2 to 5 positive chances for the source letters' };
  if (d.length !== p.length) return { error: `the costs need ${p.length} rows, one for each source letter, with / between them` };
  if (J < 2 || J > 5 || d.some((r) => r.length !== J || r.some((x) => !Number.isFinite(x) || x < 0 || x > 20))) return { error: 'every row needs the same 2 to 5 costs, each from 0 to 20' };
  const t = total(p), names = 'abcde'; return { problem: { p: p.map((x) => x / t), d, src: [...names].slice(0, p.length), out: [...'12345'].slice(0, J) } };
}
/** For fair bits with a third letter '?' of cost e < 1/2: the point where the curve 1 − h(D) turns into a straight line to (e, 0). */
export function eraseCorner(e) { let a = 1e-12, b = e; for (let k = 0; k < 80; k++) { const m = (a + b) / 2; if (coinR(m) > log2((1 - m) / m) * (e - m)) b = m; else a = m; } const D = (a + b) / 2; return { D, R: coinR(D), slope: log2((1 - D) / D) }; }
export const eraseCase = (e) => ({ ...CASES.erase, d: [[0, 1, e], [1, 0, e]] });
/** Weights over a fine row of values: 48 source cells, 49 candidate points, stored after the step numbers `marks`. */
export function condense(kind, s, marks) {
  const I = 48, J = 49, [a, b, sd] = kind === 'uniform' ? [0, 1, 0] : [-4, 4, 1], h = (b - a) / I, x = Array.from({ length: I }, (_, i) => a + (i + 0.5) * h), y = Array.from({ length: J }, (_, j) => a + j * h); let p = x.map((t) => (sd ? phi(t) : 1)); const t = total(p); p = p.map((u) => u / t);
  const E = new Float64Array(I * J), d2 = new Float64Array(I * J); for (let i = 0; i < I; i++) for (let j = 0; j < J; j++) { d2[i * J + j] = (x[i] - y[j]) ** 2; E[i * J + j] = Math.exp(-s * LN2 * d2[i * J + j]); }
  const q = new Float64Array(J).fill(1 / J), c = new Float64Array(J), rows = []; let k = 0;
  for (const m of marks) { let D = 0, B = 0; for (;;) { c.fill(0); const last = k === m; for (let i = 0; i < I; i++) { let u = 0; const o = i * J; for (let j = 0; j < J; j++) u += q[j] * E[o + j]; const w = p[i] / u; if (last) { B -= p[i] * log2(u); let e = 0; for (let j = 0; j < J; j++) e += q[j] * E[o + j] * d2[o + j]; D += w * e; } for (let j = 0; j < J; j++) c[j] += w * E[o + j]; } if (last) break; for (let j = 0; j < J; j++) q[j] *= c[j]; k++; } let top = 0, g = 0; for (let j = 0; j < J; j++) { top = Math.max(top, c[j]); g += q[j] > 0 ? q[j] * c[j] * log2(c[j]) : 0; } rows.push({ k, q: Float64Array.from(q), D, R: Math.max(0, B - s * D - g), low: B - s * D - log2(top) }); }
  return { x, y, p, rows };
}
/** Separate bands: runs of neighbouring points above a third of the mean weight, with mean place, weight, ends and number of points. */
export function peaks(q, y) { const out = [], cut = 1 / (3 * q.length); let z = null; for (let j = 0; j <= q.length; j++) if (j < q.length && q[j] > cut) { z ??= { w: 0, at: 0, from: y[j], n: 0 }; z.w += q[j]; z.at += q[j] * y[j]; z.to = y[j]; z.n++; } else if (z) { out.push({ ...z, at: z.at / z.w }); z = null; } return out; }
