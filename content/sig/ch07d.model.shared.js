// Models for SIG 7.12 (rounding), 7.13 (one-bit loops) and 7.16 (few tones from few samples). Pure functions, no drawing.
export const TAU = 2 * Math.PI, dB = (x) => 10 * Math.log10(x);

/** Seeded random numbers in [0, 1) with 53 bits (two draws of mulberry32). */
export function seeded(seed) {
  let a = seed >>> 0;
  const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) >>> 0; };
  return () => ((u() >>> 5) * 67108864 + (u() >>> 6)) / 9007199254740992;
}

const plans = new Map();
/** Factors of every pass one after the other (fast to read), and the pairs to swap at the start. */
const plan = (n) => { if (!plans.has(n)) { const C = new Float64Array(n), S = new Float64Array(n), swap = []; for (let h = 1; h < n; h <<= 1) for (let k = 0; k < h; k++) { C[h + k] = Math.cos((Math.PI * k) / h); S[h + k] = Math.sin((Math.PI * k) / h); } for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) swap.push(i, j); } plans.set(n, { C, S, swap: Int32Array.from(swap) }); } return plans.get(n); };
/** Radix-2 transform in place, X_k = sum x_n exp(-2 pi i k n / N), N a power of two. */
export function fft(re, im) {
  const n = re.length, { C, S, swap } = plan(n);
  for (let s = 0; s < swap.length; s += 2) { const i = swap[s], j = swap[s + 1]; let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  for (let i = 0; i < n; i += 2) { const x = re[i + 1], y = im[i + 1]; re[i + 1] = re[i] - x; im[i + 1] = im[i] - y; re[i] += x; im[i] += y; }
  for (let h = 2; h < n; h <<= 1) for (let i = 0; i < n; i += 2 * h) for (let k = 0; k < h; k++) { const p = i + k, q = p + h, c = C[h + k], s = S[h + k], a = re[q], b = im[q], x = a * c + b * s, y = b * c - a * s; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; }
}
/** Squared transforms of two real records, computed together: [|X|^2, |Y|^2] for 0..N/2. */
export function powers(x, y) {
  const n = x.length, re = new Float64Array(x), im = new Float64Array(y); fft(re, im); const P = new Float64Array(n / 2 + 1), Q = new Float64Array(n / 2 + 1);
  for (let k = 0; k <= n / 2; k++) { const j = (n - k) % n, a = re[k] + re[j], b = im[k] - im[j], c = im[k] + im[j], d = re[j] - re[k]; P[k] = (a * a + b * b) / 4; Q[k] = (c * c + d * d) / 4; }
  return [P, Q];
}

/* ── 7.12 ── */
/** Quantizer with 2^b equal steps between -1 and 1; its levels lie half a step from zero (mid-rise). */
export const stepOf = (b) => 2 / 2 ** b;
export function midRise(x, b) { const D = stepOf(b), top = 1 - D / 2; return Math.min(top, Math.max(-top, D * (Math.floor(x / D) + 0.5))); }
export const rule = (b, below = 0) => 20 * Math.log10(2) * b + dB(1.5) - below;
const SINE = (() => { const n = 1 << 15, g = (Math.sqrt(5) - 1) / 2; return Float64Array.from({ length: n }, (_, i) => Math.sin(TAU * ((i * g) % 1))); })();
/** Signal power over error power (dB) for a sine `below` dB under full scale whose phases never repeat. */
export function snr(b, below = 0) { const A = 10 ** (-below / 20), D = stepOf(b), top = 1 - D / 2; let e2 = 0, s2 = 0, se = 0; for (let i = 0; i < SINE.length; i++) { const x = A * SINE[i], q = Math.min(top, Math.max(-top, D * (Math.floor(x / D) + 0.5))), e = q - x; e2 += e * e; s2 += x * x; se += e * x; } return { snr: dB(s2 / e2), power: (e2 / SINE.length) * 12 / (D * D), corr: se / Math.sqrt(s2 * e2) }; }
/** Error of a sine (0.999 of full scale) with `cycles` cycles in `n` samples, in steps. Values are snapped at 1e-12 so that exact zeros do not depend on rounding. */
export function locked(b, cycles, n, phase) { const D = stepOf(b); return Float64Array.from({ length: n }, (_, i) => { const x = Math.round(0.999 * Math.sin((TAU * ((i * cycles) % n)) / n + phase) * 1e12) / 1e12; return (midRise(x, b) - x) / D; }); }
/** One-sided power lines (they add up to the mean square) of a periodic record, any length n. */
export function lines(e) {
  const n = e.length, out = new Float64Array((n >> 1) + 1);
  if ((n & (n - 1)) === 0 && n > 64) { const [P] = powers(e, new Float64Array(n)); P.forEach((p, k) => { out[k] = (p * (k === 0 || 2 * k === n ? 1 : 2)) / (n * n); }); return out; }
  for (let k = 0; k <= n >> 1; k++) { let a = 0, b = 0; for (let i = 0; i < n; i++) { const w = (TAU * ((i * k) % n)) / n; a += e[i] * Math.cos(w); b += e[i] * Math.sin(w); } out[k] = ((a * a + b * b) * (k === 0 || 2 * k === n ? 1 : 2)) / (n * n); }
  return out;
}
export const meanSquare = (x) => { let s = 0; for (const a of x) s += a * a; return s / x.length; };
/** How many of the strongest lines are needed for 99% of the power, and the share of the strongest one. */
export function crowd(P) { const s = Float64Array.from(P).sort().reverse(), total = s.reduce((a, x) => a + x, 0); let sum = 0, n = 0; while (n < s.length && sum < 0.99 * total) sum += s[n++]; return { top: s[0] / total, n }; }
/** Dropping k bits from whole-number codes: variance and mean of the error, and the model for evenly spread remainders. */
export function dropBits(codes, k) { const D = 2 ** k; let s = 0, s2 = 0; for (const c of codes) { const e = Math.floor(c / D + 0.5) * D - c; s += e; s2 += e * e; } const mean = s / codes.length; return { mean, variance: s2 / codes.length - mean * mean, model: (D * D - 1) / 12 }; }
/** Rounding to whole steps after adding dither: exact mean error and mean-square error for an input x (in steps). d is the distance above the step below. */
export const DITHER = {
  none: { mean: (x) => Math.floor(x + 0.5) - x, square: (x) => (Math.floor(x + 0.5) - x) ** 2, cost: 1 },
  uniform: { mean: () => 0, square: (x) => { const d = x - Math.floor(x); return d * (1 - d); }, cost: 2 },
  triangular: { mean: () => 0, square: () => 0.25, cost: 3 },
};
/** `runs` noisy passes over the same input: first pass, average of all passes, measured mean-square error. */
export function ditherRuns(x, kind, runs, seed) {
  const r = seeded(seed), n = x.length, first = new Float64Array(n), sum = new Float64Array(n); let e2 = 0;
  for (let j = 0; j < runs; j++) for (let i = 0; i < n; i++) { const d = kind === 'none' ? 0 : kind === 'uniform' ? r() - 0.5 : r() + r() - 1, q = Math.floor(x[i] + d + 0.5); if (!j) first[i] = q; sum[i] += q; e2 += (q - x[i]) ** 2; }
  return { first, mean: sum.map((s) => s / runs), square: e2 / (n * runs) };
}

/* ── 7.13 ── whole numbers only: the input is a whole number of units, and full scale is `full` units, so nothing is ever rounded. */
export const FULL = 2 ** 20;
export const sineInput = (n, cycles, A, phase = 0) => Float64Array.from({ length: n }, (_, i) => Math.round(FULL * A * Math.sin((TAU * ((i * cycles) % n)) / n + phase)));
/** Order 0: the sign alone. Order 1: u += f - q. Order 2: two sums, noise shaped by (1 - z^-1)^2. Returns bits (+1, -1) and the state in units of full scale. */
export function modulate(f, order, full = FULL) {
  const n = f.length, q = new Int8Array(n), u = new Float64Array(n); let a = 0, b = 0;
  for (let i = 0; i < n; i++) {
    if (order === 0) { q[i] = f[i] >= 0 ? 1 : -1; a += f[i] - q[i] * full; u[i] = a / full; }
    else if (order === 1) { a += f[i]; q[i] = a >= 0 ? 1 : -1; a -= q[i] * full; u[i] = a / full; }
    else { q[i] = b >= 0 ? 1 : -1; a += f[i] - q[i] * full; b += a - q[i] * full; u[i] = b / full; }
  }
  return { q, u };
}
/** Hump-shaped averaging weights of length W, sum 1, and their total variation, which is twice the peak. */
export function hump(W) { const w = Float64Array.from({ length: W }, (_, i) => 1 - Math.cos((TAU * (i + 0.5)) / W)), s = w.reduce((a, x) => a + x, 0); for (let i = 0; i < W; i++) w[i] /= s; let tv = w[0] + w[W - 1]; for (let i = 1; i < W; i++) tv += Math.abs(w[i] - w[i - 1]); return { w, tv }; }
/** Averages of a repeating record, centred. */
export function smooth(x, w) { const n = x.length, W = w.length, h = W >> 1; return Float64Array.from({ length: n }, (_, i) => { let s = 0; for (let j = 0; j < W; j++) s += w[j] * x[(i + j - h + n) % n]; return s; }); }
export const LONG = 1 << 16, PHASES = 4;
let hann, sines;
/**
 * A tone at about a quarter of the band, sampled `over` times faster than its band needs, through a loop of the given order.
 * snr: in-band signal over in-band rest (dB), mean of 4 starting phases, soft window. rows: [f/fs, power per unit of f/fs, is it the tone?], averaged in bands
 * of equal ratio over the first two phases; integrated from 0 to 1/2 it gives the mean square.
 */
export function shaped(order, over, A, perOctave = 12) {
  const n = LONG, m = n / (2 * over), k = Math.max(5, Math.floor(m * 0.23) | 1); hann ??= Float64Array.from({ length: n }, (_, i) => (1 - Math.cos((TAU * i) / n)) / 2); sines ??= Float64Array.from({ length: n }, (_, i) => Math.sin((TAU * i) / n));
  const run = (p) => { const f = new Float64Array(n), c = Math.cos(p) * A * FULL, d = Math.sin(p) * A * FULL; for (let i = 0; i < n; i++) { const t = (i * k) % n; f[i] = Math.round(c * sines[t] + d * sines[(t + n / 4) % n]); } const q = modulate(f, order).q; for (let i = 0; i < n; i++) f[i] = hann[i] * q[i]; return f; }, all = []; for (let p = 0; p < PHASES; p += 2) all.push(...powers(run(p), run(p + 1)));
  const each = all.map((P) => { let s = 0, t = 0; for (let j = k - 2; j <= k + 2; j++) s += P[j]; for (let j = 3; j <= m; j++) t += P[j]; return dB(s / (t - s)); }), [P, Q] = all, scale = 1 / (n * 0.375), rows = []; // 0.375: mean square of the window
  for (let j = 3; j <= n / 2;) { const tone = Math.abs(j - k) <= 2; let end = tone ? j : Math.min(n / 2, Math.max(j, Math.floor(j * 2 ** (1 / perOctave)))); if (j < k - 2 && end >= k - 2) end = k - 3; let s = 0; for (let i = j; i <= end; i++) s += P[i] + Q[i]; rows.push([Math.sqrt(j * end) / n, (scale * s) / (end - j + 1), tone]); j = end + 1; }
  return { snr: each.reduce((a, x) => a + x, 0) / PHASES, rows, tone: k / n, edge: 1 / (2 * over) };
}
/** Linear model: rounding error of variance 1/3, white, shaped by (1 - z^-1)^L. */
export const modelDensity = (f, L) => (2 / 3) * (2 * Math.sin(Math.PI * f)) ** (2 * L);
export const modelSnr = (L, over, A) => dB((A * A / 2) / (((1 / 3) * Math.PI ** (2 * L)) / ((2 * L + 1) * over ** (2 * L + 1))));
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
/** Constant input a/b: fraction in lowest terms and the period of the first-order loop. */
export function period(a, b) { const g = gcd(a, b) || 1, p = a / g, q = b / g; return { a: p, b: q, length: p % 2 !== 0 && q % 2 !== 0 ? q : 2 * q }; }
/** Smallest period found by running the loop with whole numbers. */
export function measuredPeriod(a, b) { let u = 0, n = 0; do { u += a; u -= (u >= 0 ? 1 : -1) * b; n++; } while (u !== 0 && n < 4 * b + 4); return n; }
/** Lines of the repeating bit pattern for the constant input a/b: [f/fs, amplitude], the constant part left out. */
export function idleLines(a, b) { const P = period(a, b).length, q = modulate(new Float64Array(P).fill(a), 1, b).q, out = []; for (let k = 1; 2 * k <= P; k++) { let c = 0, s = 0; for (let i = 0; i < P; i++) { const w = (TAU * ((i * k) % P)) / P; c += q[i] * Math.cos(w); s += q[i] * Math.sin(w); } out.push([k / P, (Math.hypot(c, s) * (2 * k === P ? 1 : 2)) / P]); } return out; }
/** Mean square of a line: half the squared amplitude, but the whole square for the alternating line at half the rate. */
export const linePower = ([f, a]) => (f > 0.5 - 1e-9 ? a * a : (a * a) / 2);
/** For an input that is no simple fraction: in-band error (rms) left by the first-order loop for a constant input x: tones at the fraction of k(1+x)/2, amplitude 4 sin(pi f)/(pi k). */
export function toneError(x, over, most = 4000) { const d = (1 + x) / 2, edge = 1 / (2 * over); let s = 0; for (let k = 1; k <= most; k++) { const z = k * d, f = Math.abs(z - Math.round(z)); if (f <= edge && f > 1e-12) { const a = (4 * Math.sin(Math.PI * f)) / (Math.PI * k); s += (a * a) / 2; } } return Math.sqrt(s); }

/* ── 7.16 ── */
export const N = 128;
/** Orthonormal cosine tones on the grid: tone j has frequency j/2 Hz, times are (n + 1/2)/128 s. */
export const atom = (j, n) => (j === 0 ? Math.sqrt(1 / N) : Math.sqrt(2 / N) * Math.cos((Math.PI * (((2 * n + 1) * j) % (4 * N))) / (2 * N)));
const BASIS = (() => { const B = new Float64Array(N * N); for (let n = 0; n < N; n++) for (let j = 0; j < N; j++) B[n * N + j] = atom(j, n); return B; })();
/** Which grid times are measured. */
export function pickTimes(m, how, seed) {
  if (how === 'even') return Array.from({ length: m }, (_, i) => Math.floor(((i + 0.5) * N) / m)); if (how === 'burst') return Array.from({ length: m }, (_, i) => ((N - m) >> 1) + i);
  const r = seeded(seed), all = Array.from({ length: N }, (_, i) => i); for (let i = 0; i < m; i++) { const j = i + Math.floor(r() * (N - i)); [all[i], all[j]] = [all[j], all[i]]; } return all.slice(0, m).sort((a, b) => a - b);
}
/** k tones with random places (not the constant), signs and sizes between 0.5 and 1.5. Returned as orthonormal coefficients. */
export function plant(k, seed) { const r = seeded(seed), x = new Float64Array(N), all = Array.from({ length: N - 1 }, (_, i) => i + 1); for (let i = 0; i < k; i++) { const j = i + Math.floor(r() * (N - 1 - i)); [all[i], all[j]] = [all[j], all[i]]; x[all[i]] = (r() < 0.5 ? -1 : 1) * (0.5 + r()) * Math.sqrt(N / 2); } return x; }
export const measure = (x, times) => Float64Array.from(times, (n) => { let s = 0; for (let j = 0; j < N; j++) if (x[j]) s += BASIS[n * N + j] * x[j]; return s; });
const back = (times, y) => { const c = new Float64Array(N); times.forEach((n, i) => { for (let j = 0; j < N; j++) c[j] += BASIS[n * N + j] * y[i]; }); return c; };
/** Least squares: of all signals that fit, the one with the least energy. The rows are orthonormal, so it is the transpose applied to the data. */
export const leastSquares = (times, b) => back(times, b);
/**
 * Of all x with A x = b, one with the least sum of |x_j|. Homotopy: lower lambda in min |Ax-b|^2/2 + lambda |x|_1 from its first useful value to 0;
 * the solution moves along straight pieces, and at each corner one tone enters or leaves. Finite, no step size, no iteration cap to tune.
 * Returns x, the dual vector y with |A^T y| <= 1, its transform z = A^T y, and the checks computed afresh from A.
 */
export function smallestSum(times, b) {
  const m = times.length, G = new Float64Array(N * N); for (const n of times) for (let i = 0; i < N; i++) { const a = BASIS[n * N + i]; for (let j = i; j < N; j++) G[i * N + j] += a * BASIS[n * N + j]; } for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) G[i * N + j] = G[j * N + i];
  const c = back(times, b), x = new Float64Array(N), S = [], sg = [], on = new Uint8Array(N), L = []; let lam = 0, first = 0; for (let j = 0; j < N; j++) if (Math.abs(c[j]) > lam) { lam = Math.abs(c[j]); first = j; }
  const start = lam; if (!(start > 1e-12)) return { x, y: new Float64Array(m), z: new Float64Array(N), steps: 0, ...check(times, b, x, new Float64Array(m)) };
  const factor = (from) => { for (let i = from; i < S.length; i++) { const row = (L[i] = new Float64Array(i + 1)); for (let j = 0; j <= i; j++) { let s = G[S[i] * N + S[j]]; const o = L[j]; for (let t = 0; t < j; t++) s -= row[t] * o[t]; row[j] = i === j ? Math.sqrt(Math.max(s, 1e-14)) : s / o[j]; } } L.length = S.length; };
  const add = (j, s) => { S.push(j); sg.push(s); on[j] = 1; factor(S.length - 1); }; add(first, Math.sign(c[first]));
  let d = [], barred = -1, steps = 0;
  const g = new Float64Array(N);
  while (steps++ < 12 * m) {
    const s = S.length; d = Float64Array.from(sg); for (let i = 0; i < s; i++) { for (let t = 0; t < i; t++) d[i] -= L[i][t] * d[t]; d[i] /= L[i][i]; } for (let i = s - 1; i >= 0; i--) { for (let t = i + 1; t < s; t++) d[i] -= L[t][i] * d[t]; d[i] /= L[i][i]; }
    g.fill(0); for (let i = 0; i < s; i++) { const o = S[i] * N, q = d[i]; for (let j = 0; j < N; j++) g[j] += G[o + j] * q; }
    let step = lam, who = -1, sign = 0, out = -1;
    if (s < m) for (let j = 0; j < N; j++) if (!on[j]) { for (const w of [1, -1]) { const den = 1 - w * g[j]; if (den > 1e-12) { const t = (lam - w * c[j]) / den; if (t < step && (t > 1e-10 * start || (t > -1e-10 * start && j !== barred))) { step = Math.max(t, 0); who = j; sign = w; out = -1; } } } }
    for (let i = 0; i < s; i++) { const t = -x[S[i]] / d[i]; if (t > 1e-12 * start && t < step) { step = t; out = i; who = -1; } }
    for (let i = 0; i < s; i++) x[S[i]] += step * d[i]; for (let j = 0; j < N; j++) c[j] -= step * g[j]; lam -= step; barred = -1;
    if (lam <= 1e-9 * start || (who < 0 && out < 0)) break; if (out >= 0) { const j = S[out]; x[j] = 0; on[j] = 0; barred = j; S.splice(out, 1); sg.splice(out, 1); factor(out); if (!S.length) break; } else add(who, sign);
  }
  const y = Float64Array.from(times, (n) => { let s = 0; for (let i = 0; i < S.length; i++) s += BASIS[n * N + S[i]] * d[i]; return s; });
  return { x, y, z: back(times, y), steps, ...check(times, b, x, y) };
}
/** Fresh checks: relative residual, largest |A^T y|, and the gap between the sum of |x| and the lower bound b.y (relative). */
export function check(times, b, x, y) { const r = measure(x, times); let e = 0, bb = 0, by = 0, sum = 0; for (let i = 0; i < b.length; i++) { e += (r[i] - b[i]) ** 2; bb += b[i] * b[i]; by += b[i] * y[i]; } const z = back(times, y); let top = 0; for (const a of z) top = Math.max(top, Math.abs(a)); for (const a of x) sum += Math.abs(a); return { residual: Math.sqrt(e / (bb || 1)), top, sum, gap: Math.abs(sum - by / Math.max(1, top)) / (sum || 1) }; }
export const missed = (x, truth) => { let a = 0, b = 0; for (let j = 0; j < truth.length; j++) { a += (x[j] - truth[j]) ** 2; b += truth[j] ** 2; } return Math.sqrt(a / (b || 1)); };
/** Largest overlap |<a_i, a_j>| / |a_j|^2 of two measured tones, i and j different. */
export function overlap(times) { const G = new Float64Array(N * N); for (const n of times) for (let i = 0; i < N; i++) { const a = BASIS[n * N + i]; for (let j = 0; j < N; j++) G[i * N + j] += a * BASIS[n * N + j]; } let most = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (i !== j) most = Math.max(most, Math.abs(G[i * N + j]) / G[j * N + j]); return most; }
/** Number of tones for which the overlap alone proves recovery, whatever the places and signs: the largest whole k below (1 + 1/M)/2. */
export const sureTones = (M) => Math.max(0, Math.ceil((1 + 1 / M) / 2 - 1e-9) - 1);
/** One trial with its own times and tones: did the smallest sum return the planted tones? */
export function trial(m, k, seed, how = 'random') { const t = pickTimes(m, how, 2 * seed + 1), x0 = plant(k, 2 * seed + 2), s = smallestSum(t, measure(x0, t)); return { ok: missed(s.x, x0) < 1e-4, s }; }
/** Coefficients on the grid of tones with frequencies between the grid points: tone j moved by `shift` places. */
export function offGrid(tones, shift) { const x = new Float64Array(N), s = Float64Array.from({ length: N }, (_, n) => tones.reduce((a, [j, q]) => a + q * Math.cos((Math.PI * (n + 0.5) * (j + shift)) / N), 0)); for (let n = 0; n < N; n++) for (let j = 0; j < N; j++) x[j] += BASIS[n * N + j] * s[n]; return x; }
/** Share of the energy in the K largest coefficients. */
export const best = (x, K) => { const s = Float64Array.from(x, (a) => a * a).sort().reverse(); let a = 0, b = 0; s.forEach((q, i) => { b += q; if (i < K) a += q; }); return a / b; };
/** Where recovery by the smallest sum changes from usual to rare, for Gaussian matrices of growing size (Amelunxen et al., Prop. 4.5): needed share of samples for a share r of nonzero values. */
export function needed(r) { const q = (t) => { const z = t / Math.SQRT2, u = 1 / (1 + 0.5 * z), erfc = u * Math.exp(-z * z - 1.26551223 + u * (1.00002368 + u * (0.37409196 + u * (0.09678418 + u * (-0.18628806 + u * (0.27886807 + u * (-1.13520398 + u * (1.48851587 + u * (-0.82215223 + u * 0.17087277))))))))); return erfc / 2; }, F = (t) => r * (1 + t * t) + (1 - r) * 2 * ((1 + t * t) * q(t) - (t * Math.exp(-t * t / 2)) / Math.sqrt(TAU)); let a = 0, b = 8; for (let i = 0; i < 60; i++) { const p = a + (b - a) * 0.382, s = a + (b - a) * 0.618; if (F(p) < F(s)) b = s; else a = p; } return F((a + b) / 2); }
export function threshold(m) { let a = 0, b = m / N; for (let i = 0; i < 40; i++) { const r = (a + b) / 2; if (needed(r) < m / N) a = r; else b = r; } return a * N; }
/** 95% range (Wilson) for a share of successes. */
export function wilson(ok, n) { const z = 1.96, p = ok / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [Math.max(0, (c - h) / d), Math.min(1, (c + h) / d)]; }
