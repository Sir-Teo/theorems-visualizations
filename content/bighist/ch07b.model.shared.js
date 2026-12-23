// Pure models for Big History 7.3, 7.4 and 7.6. No drawing, no hidden randomness.
import { ENGLAND } from './ch06.data.shared.js';
import { CONFLICT, ROSES } from './ch07b.data.shared.js';

/* ── tools ────────────────────────────────────────────────────────────────── */
/** Uniform numbers from a seed (mulberry32) and standard normals from them. */
export function rand(seed) {
  let a = seed >>> 0, spare = null;
  const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const normal = () => { if (spare !== null) { const s = spare; spare = null; return s; } const r = Math.sqrt(-2 * Math.log(1 - u())), f = 2 * Math.PI * u(); spare = r * Math.sin(f); return r * Math.cos(f); };
  return { u, normal };
}
export const mean = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i]; return s / x.length; };
export const centre = (x) => { const m = mean(x); return Float64Array.from(x, (v) => v - m); };
export function standard(x) { const y = centre(x), s = Math.sqrt(y.reduce((a, v) => a + v * v, 0) / y.length) || 1; return y.map((v) => v / s); }
/** q-quantile of numbers already sorted upwards, by linear interpolation. */
export const quantile = (s, q) => { const p = q * (s.length - 1), i = Math.floor(p); return s[i] + (p - i) * ((s[i + 1] ?? s[i]) - s[i]); };
const table = (n, w) => Float64Array.from({ length: n }, (_, d) => w(d));
const KERNEL = { exp: (h) => (d) => Math.exp(-d / h), gauss: (h) => (d) => Math.exp(-0.5 * (d / h) ** 2) };
/** Weighted running mean; weights fall off with distance and are rescaled at the ends. `past` uses earlier values only. h in steps. */
export function smooth(x, kind, h, past = false) {
  const n = x.length, w = table(n, KERNEL[kind](h)), out = new Float64Array(n);
  for (let i = 0; i < n; i++) { let s = 0, t = 0; for (let j = 0; j < (past ? i + 1 : n); j++) { const k = w[Math.abs(i - j)]; s += k * x[j]; t += k; } out[i] = s / t; }
  return out;
}
/** Solve a small linear system by elimination. */
export function solve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
  const x = new Array(n); for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; } return x;
}
/** Least squares: rows of regressors, response; returns coefficients and residual sum of squares. */
export function lsq(X, y) {
  const m = X[0].length, A = Array.from({ length: m }, () => new Array(m).fill(0)), b = new Array(m).fill(0);
  X.forEach((r, i) => { for (let p = 0; p < m; p++) { b[p] += r[p] * y[i]; for (let q = 0; q < m; q++) A[p][q] += r[p] * r[q]; } });
  const c = solve(A, b); return { c, rss: X.reduce((s, r, i) => s + (y[i] - r.reduce((a, v, p) => a + v * c[p], 0)) ** 2, 0) };
}

/* ── 7.3: England ─────────────────────────────────────────────────────────── */
export const TRENDS = ['linear', 'quadratic', 'cubic', 'band'];
/** The slow part that a choice of detrending removes, and what is left. 'band' subtracts a Gaussian average with standard deviation `long` from one with standard deviation `short`. */
export function detrend(x, kind, step = 1, short = 20, long = 100) {
  if (kind === 'band') { const trend = smooth(x, 'gauss', long / step), s = smooth(x, 'gauss', short / step); return { trend, rest: s.map((v, i) => v - trend[i]) }; }
  const p = TRENDS.indexOf(kind) + 1, n = x.length, X = Array.from({ length: n }, (_, i) => Array.from({ length: p + 1 }, (_, k) => (-1 + (2 * i) / (n - 1)) ** k)), { c } = lsq(X, x), trend = Float64Array.from(X, (r) => r.reduce((s, v, k) => s + v * c[k], 0));
  return { trend, rest: Float64Array.from(x, (v, i) => v - trend[i]) };
}
/** 1 in every year with armed internal conflict; `split` counts only the fighting years of the Wars of the Roses. */
export function conflictYears(split = false) {
  const on = new Float64Array(ENGLAND.pop.length), rows = split ? [...CONFLICT.filter(([a]) => a !== 1455), ...ROSES] : CONFLICT;
  for (const [a, b] of rows) for (let y = a; y <= b; y++) on[y - ENGLAND.start] = 1;
  return on;
}
/** ln of the craftsman's real wage, gaps filled by straight lines in the wage, smoothed with a 5-year Gaussian. */
function realWage() {
  const w = ENGLAND.craft.map((a, i) => (a && ENGLAND.cost[i] ? a / ENGLAND.cost[i] : null)), known = w.flatMap((v, i) => (v === null ? [] : [i]));
  let k = 0; const full = w.map((v, i) => { if (v !== null) return v; while (k < known.length - 1 && known[k + 1] < i) k++; const a = known[k], b = known[k + 1]; return i < a ? w[a] : b === undefined ? w[a] : w[a] + ((w[b] - w[a]) * (i - a)) / (b - a); });
  return smooth(full, 'gauss', 5).map(Math.log);
}
let kept; // the three smoothed records do not depend on any control except the coding of 1455–85
export function england(split = false) {
  kept ??= { pop: Float64Array.from(ENGLAND.pop, Math.log), wage: realWage() };
  const key = split ? 'fighting' : 'span'; kept[key] ??= { years: conflictYears(split), war: smooth(conflictYears(split), 'exp', 20) };
  return { pop: kept.pop, wage: kept.wage, ...kept[key] };
}
export const slice = (x, from, to) => x.slice(from - ENGLAND.start, to - ENGLAND.start + 1);
export function correlation(a, b, lag) {
  const n = a.length, i0 = Math.max(0, -lag), i1 = Math.min(n, n - lag), m = i1 - i0; let x = 0, y = 0, xx = 0, yy = 0, xy = 0;
  for (let i = i0; i < i1; i++) { const p = a[i], q = b[i + lag]; x += p; y += q; xx += p * p; yy += q * q; xy += p * q; }
  return (m * xy - x * y) / Math.sqrt((m * xx - x * x) * (m * yy - y * y));
}
/** Correlation of a(t) with b(t + lag) for lags lo, lo + every, …, hi; a positive lag means that b comes later. Running totals leave only one sum per lag. */
export function lagCurve(a, b, lo, hi, every = 1) {
  const n = a.length, run = (x) => { const s = new Float64Array(n + 1), q = new Float64Array(n + 1); for (let i = 0; i < n; i++) { s[i + 1] = s[i] + x[i]; q[i + 1] = q[i] + x[i] * x[i]; } return [s, q]; }, [A, AA] = run(a), [B, BB] = run(b), out = new Float64Array(Math.floor((hi - lo) / every) + 1);
  for (let k = 0; k < out.length; k++) {
    const lag = lo + k * every, i0 = Math.max(0, -lag), i1 = Math.min(n, n - lag), m = i1 - i0; let xy = 0; for (let i = i0; i < i1; i++) xy += a[i] * b[i + lag];
    const x = A[i1] - A[i0], y = B[i1 + lag] - B[i0 + lag], xx = AA[i1] - AA[i0], yy = BB[i1 + lag] - BB[i0 + lag]; out[k] = (m * xy - x * y) / Math.sqrt((m * xx - x * x) * (m * yy - y * y));
  }
  return out;
}
export function best(curve, lo, sign, from = lo) { let k = from - lo; for (let i = k; i < curve.length; i++) if (sign * curve[i] > sign * curve[k]) k = i; return { lag: lo + k, r: curve[k] }; }
/** Series with the same strength at every period as x but random phases (only the slowest `keep` waves, which hold nearly all of a smooth record). */
export function surrogates(x, count, r, keep = 40) {
  const n = x.length, C = table(n, (i) => Math.cos((2 * Math.PI * i) / n)), S = table(n, (i) => Math.sin((2 * Math.PI * i) / n)), K = Math.min(keep, Math.floor((n - 1) / 2)), amp = new Float64Array(K + 1);
  for (let k = 1; k <= K; k++) { let a = 0, b = 0; for (let t = 0, j = 0; t < n; t++) { a += x[t] * C[j]; b += x[t] * S[j]; j += k; if (j >= n) j -= n; } amp[k] = (2 * Math.hypot(a, b)) / n; }
  return Array.from({ length: count }, () => { const y = new Float64Array(n); for (let k = 1; k <= K; k++) { const p = 2 * Math.PI * r.u(), a = amp[k] * Math.cos(p), b = amp[k] * Math.sin(p); for (let t = 0, j = 0; t < n; t++) { y[t] += a * C[j] - b * S[j]; j += k; if (j >= n) j -= n; } } return y; });
}
const REACH = 150;
/** Everything the lag view needs for one set of choices. The wage should move against population at any lag; conflict should follow it. */
export function lagStudy({ other, from, trend, split }, count = 200) {
  const E = england(split), a = detrend(slice(E.pop, from, 1800), trend), b = detrend(slice(E[other], from, 1800), trend), sign = other === 'war' ? 1 : -1, lo = -REACH, start = other === 'war' ? 0 : lo;
  const curve = lagCurve(a.rest, b.rest, lo, REACH), top = best(curve, lo, sign, start), r = rand(7), made = surrogates(b.rest, count, r).map((s) => { let m = -2; for (const c of lagCurve(a.rest, s, start, REACH, 3)) m = Math.max(m, sign * c); return m; }).sort((p, q) => p - q);
  const all = TRENDS.map((k) => best(lagCurve(detrend(slice(E.pop, from, 1800), k).rest, detrend(slice(E[other], from, 1800), k).rest, lo, REACH), lo, sign, start));
  return { a, b, sign, lo, hi: REACH, start, curve, top, all, limit: sign * quantile(made, 0.95), hits: made.filter((m) => m >= sign * top.r).length, count, corner: Math.abs(top.lag) >= REACH - 1, z: [standard(a.rest), standard(b.rest)] };
}

/* ── 7.3: how sure is a lag? ──────────────────────────────────────────────── */
export const WAVE = { period: 220, lag: 60, step: 5, hold: 0.95, reach: 110 };
/** Noise for `runs` pairs of records of `cycles` cycles; kept apart from the noise level so that moving that slider is cheap. */
export function noisePairs(cycles, runs, seed) {
  const { period, step, hold } = WAVE, n = Math.round((cycles * period) / step), r = rand(seed), f = hold ** step, g = Math.sqrt(1 - f * f);
  const one = () => { const z = new Float64Array(n); z[0] = r.normal(); for (let i = 1; i < n; i++) z[i] = f * z[i - 1] + g * r.normal(); return z; };
  return Array.from({ length: runs }, () => [one(), one()]);
}
export function lagRun([p, q], noise) {
  const { period, lag, step, reach } = WAVE, a = p.map((z, i) => Math.sin((2 * Math.PI * i * step) / period) + noise * z), b = q.map((z, i) => Math.sin((2 * Math.PI * (i * step - lag)) / period) + noise * z), L = reach / step;
  const c = lagCurve(a, b, -L, L), top = best(c, -L, 1), k = top.lag + L; let d = 0; // the peak of the parabola through the three highest points
  if (k > 0 && k < c.length - 1) { const u = c[k - 1] - 2 * c[k] + c[k + 1]; if (u < 0) d = (0.5 * (c[k - 1] - c[k + 1])) / u; }
  return { a, b, lag: (top.lag + d) * step };
}

/* ── 7.3: waves out of a filter ───────────────────────────────────────────── */
export const GRID = 5; // years between the values that are filtered
export const bandpass = (x, short, long, step = GRID) => { const s = smooth(x, 'gauss', short / step), l = smooth(x, 'gauss', long / step); return s.map((v, i) => v - l[i]); };
/** Where the curve turns from below to above zero, in steps, and the mean distance between those points in years. */
export function waves(y, step = GRID) {
  const up = []; for (let i = 1; i < y.length; i++) if (y[i - 1] < 0 && y[i] >= 0) up.push(i - y[i] / (y[i] - y[i - 1]));
  const gaps = up.slice(1).map((u, i) => (u - up[i]) * step); return { up, gaps, length: gaps.length ? mean(gaps) : null };
}
/** A record in which every value is `hold` times the one before plus a fresh random step; hold = 1 is a random walk. */
export function wander(n, hold, r) { const x = new Float64Array(n); x[0] = hold < 1 ? r.normal() / Math.sqrt(1 - hold * hold) : 0; for (let i = 1; i < n; i++) x[i] = hold * x[i - 1] + r.normal(); return x; }
/** A Gaussian average of standard deviation h keeps the share exp(−2(πh/T)²) of a wave of period T: one half at this multiple of h. */
export const HALF_GAIN = Math.PI * Math.sqrt(2 / Math.LN2);
/** The period that the filter itself lets through best. */
export function favourite(short, long) { const g = (T) => Math.exp(-2 * ((Math.PI * short) / T) ** 2) - Math.exp(-2 * ((Math.PI * long) / T) ** 2); let b = 20; for (let T = 20; T < 1500; T += 1) if (g(T) > g(b)) b = T; return b; }
/** Lengths of the waves in chance records, all filtered with one table of weights; those with fewer than two rises have none. */
export function filterMany(records, short, long, step = GRID) {
  const n = records[0].length, W = new Float64Array(n * n), add = (h, sign) => { const k = table(n, KERNEL.gauss(h / step)); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < n; j++) s += k[Math.abs(i - j)]; for (let j = 0; j < n; j++) W[i * n + j] += (sign * k[Math.abs(i - j)]) / s; } }, out = [], y = new Float64Array(n);
  add(short, 1); add(long, -1);
  for (const x of records) { for (let i = 0, p = 0; i < n; i++) { let s = 0; for (let j = 0; j < n; j++) s += W[p++] * x[j]; y[i] = s; } const L = waves(y, step).length; if (L) out.push(L); }
  return out.sort((a, b) => a - b);
}
export function persistence(x) { const y = centre(x); let a = 0, b = 0; for (let i = 0; i < y.length; i++) { b += y[i] * y[i]; if (i) a += y[i] * y[i - 1]; } return a / b; }
/** Lag-one persistence raised for the known downward bias of short records. */
export const unbiased = (x) => { const r = persistence(x); return Math.max(0, Math.min(0.97, r + (1 + 4 * r) / x.length)); };

/* ── 7.4: the periodogram and its nulls ───────────────────────────────────── */
export const bins = (x, width) => Float64Array.from({ length: Math.floor(x.length / width) }, (_, i) => { let s = 0; for (let j = 0; j < width; j++) s += x[i * width + j]; return s; });
/** Reader of the share of the variance held by each period n·dt/k that is at least `floor`. Records of one length share its tables. */
export function spectrum(n, dt, floor = 10) {
  const K = Math.floor(Math.min(n / 2, (n * dt) / floor) + 1e-9), C = table(n, (i) => Math.cos((2 * Math.PI * i) / n)), S = table(n, (i) => Math.sin((2 * Math.PI * i) / n)), periods = Float64Array.from({ length: K }, (_, i) => (n * dt) / (i + 1));
  const read = (x, skip = 0) => { // x may have any mean; the slowest `skip` waves are taken out and the rest rescaled
    const m = mean(x), p = new Float64Array(K); let total = 0; for (let t = 0; t < n; t++) total += (x[t] - m) ** 2;
    for (let k = 1; k <= K; k++) { let a = 0, b = 0; for (let t = 0, j = 0; t < n; t++) { a += x[t] * C[j]; b += x[t] * S[j]; j += k; if (j >= n) j -= n; } p[k - 1] = (a * a + b * b) * (2 * k === n ? 1 : 2) / n; }
    for (let k = 0; k < skip; k++) { total -= p[k]; p[k] = 0; } for (let k = 0; k < K; k++) p[k] /= total; return p;
  };
  return { n, dt, K, periods, read };
}
/** Chance records: the same numbers in random order, or red noise with the persistence of the record. */
export function nullRecord(x, kind, r) {
  const n = x.length; if (kind === 'shuffle') { const y = Float64Array.from(x); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r.u() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } return y; }
  return wander(n, unbiased(x), r);
}
/** Spectra of many chance records, made in batches so that a page can draw the first answer at once: call add(count) until `P` is long enough. */
export function nullStudy(x, dt, kind, skip, seed, floor = 10) {
  const S = spectrum(x.length, dt, floor), r = rand(seed), P = [], sum = new Float64Array(S.K);
  return { S, P, real: S.read(x, skip), first: nullRecord(x, kind, rand(seed)), get avg() { return sum.map((v) => v / P.length); }, add(count) { for (let i = 0; i < count; i++) { const p = S.read(nullRecord(x, kind, r), skip); for (let k = 0; k < S.K; k++) sum[k] += p[k]; P.push(p); } return this; } };
}
/** Strongest peak with a period between lo and hi, measured against what the null expects there on average, and how many chance records do as well. */
export function peakTest(study, lo, hi, skip = 0) {
  const { S, P, avg, real } = study;
  const ks = []; S.periods.forEach((T, k) => { if (T >= lo && T <= hi && k >= skip) ks.push(k); }); if (!ks.length) return null;
  const top = (p) => { let m = -1; for (const k of ks) m = Math.max(m, p[k] / avg[k]); return m; }, value = top(real), at = ks.find((k) => real[k] / avg[k] === value), made = Float64Array.from(P, top).sort();
  return { value, period: S.periods[at], k: at, share: real[at], made, hits: made.filter((m) => m >= value).length, count: P.length, need: quantile(made, 0.95), choices: ks.length };
}
/* power: a sine of known period hidden in red noise. The test sees only the record: it estimates the persistence and compares with noise of that persistence. */
const HOLDS = [0, 0.15, 0.3, 0.45, 0.6, 0.7, 0.8, 0.9];
/** 5% limits of the strongest share within 20% of 50 years, for noise of each persistence in HOLDS, by record length in 5-year steps. Made once by `limitsOf(20,000 runs)`; a test repeats it. */
const LIMITS = {
  20: [2.9735, 3.6176, 4.1623, 4.6618, 5.1057, 5.2714, 5.2282, 5.1073], 46: [3.6138, 4.4595, 5.2103, 6.0364, 6.445, 6.4106, 5.8224, 4.9624],
  92: [4.2944, 5.2696, 6.2641, 7.1045, 7.216, 6.8796, 5.829, 4.1312], 200: [5.0714, 6.3236, 7.4535, 8.2992, 8.5436, 7.6922, 6.0861, 3.8445],
};
/** Tests are added in batches, so that a page can draw the first answer at once: call add(count) until `trials` is long enough. */
export function powerBench(years, period = 50, hold = 0.6, seed = 5, dt = 5) {
  const n = Math.round(years / dt), r = rand(seed), C = table(n, (i) => Math.cos((2 * Math.PI * i) / n)), S = table(n, (i) => Math.sin((2 * Math.PI * i) / n)), ks = []; for (let k = 1; k <= n / 2; k++) { const T = (n * dt) / k; if (T >= 0.8 * period && T <= 1.2 * period) ks.push(k); }
  const dft = (x) => ks.map((k) => { let a = 0, b = 0; for (let t = 0, j = 0; t < n; t++) { a += x[t] * C[j]; b += x[t] * S[j]; j += k; if (j >= n) j -= n; } return [a, b]; }), dot = (x, y, s = 0) => { let q = 0; for (let t = s; t < n; t++) q += x[t] * y[t - s]; return q; };
  const limitsOf = (runs, r = rand(1)) => HOLDS.map((h) => { const m = Float64Array.from({ length: runs }, () => { const x = centre(wander(n, h, r)), v = dot(x, x); return Math.max(...dft(x).map(([a, b]) => a * a + b * b)) / v; }).sort(); return quantile(m, 0.95); });
  const limits = LIMITS[n] ?? limitsOf(2000), limit = (h) => { let i = 0; while (i < HOLDS.length - 2 && HOLDS[i + 1] < h) i++; const u = Math.min(1, (h - HOLDS[i]) / (HOLDS[i + 1] - HOLDS[i])); return limits[i] + u * (limits[i + 1] - limits[i]); };
  // everything is linear or quadratic in the size of the wave, so one pass per run serves every size
  const sd = Math.sqrt(1 - hold * hold), trials = [], trial = () => { const p = 2 * Math.PI * r.u(), e = centre(wander(n, hold, r).map((v) => v * sd)), w = centre(Float64Array.from({ length: n }, (_, t) => Math.sin((2 * Math.PI * t * dt) / period + p))); return { e, w, E: dft(e), W: dft(w), ee: dot(e, e), ew: dot(e, w), ww: dot(w, w), e1: dot(e, e, 1), x1: dot(e, w, 1) + dot(w, e, 1), w1: dot(w, w, 1) }; };
  const seen = (q, A) => { const v = q.ee + 2 * A * q.ew + A * A * q.ww, rho = (q.e1 + A * q.x1 + A * A * q.w1) / v, h = Math.max(0, Math.min(0.9, rho + (1 + 4 * rho) / n)); let m = 0; for (let i = 0; i < ks.length; i++) m = Math.max(m, (q.E[i][0] + A * q.W[i][0]) ** 2 + (q.E[i][1] + A * q.W[i][1]) ** 2); return { stat: m / v, need: limit(h), found: m / v >= limit(h) }; };
  return { n, dt, ks, trials, seen, limits, limitsOf, power: (A) => trials.reduce((s, q) => s + (seen(q, A).found ? 1 : 0), 0) / trials.length, add(count) { for (let i = 0; i < count; i++) trials.push(trial()); return this; } };
}

/* ── 7.6: an invented world in which the truth is known ───────────────────── */
export const WORLD = { regions: 12, centuries: 40, span: 4 };
const logistic = (z) => 1 / (1 + Math.exp(-z));
/** Twelve regions grow from small to large societies. Belief starts `lead` centuries before (positive) or after (negative) the fastest growth.
    Records begin once complexity passes `literate`; from then on a present belief is written down, an absent one only with chance `noted`. */
export function world(lead, literate, noted, seed = 4) {
  const r = rand(seed), rows = [];
  for (let k = 0; k < WORLD.regions; k++) {
    const mid = 13 + (15 * k) / 11 + 1.5 * (r.u() - 0.5), top = 0.62 + 0.34 * r.u(), base = 0.06 + 0.1 * r.u(), onset = mid - lead + 3 * (r.u() - 0.5), start = literate + 0.1 * (r.u() - 0.5), cells = [];
    for (let c = 0; c < WORLD.centuries; c++) { const size = base + (top - base) * logistic((c - mid) / (WORLD.span / 2)) + 0.02 * r.normal(), belief = c >= onset ? 1 : 0, luck = r.u(); cells.push({ size: Math.max(0.02, Math.min(1, size)), belief, seen: size >= start && (belief ? luck < 0.95 : luck < noted) ? belief : null }); }
    rows.push({ mid, onset, cells, first: cells.findIndex((q) => q.seen === 1) });
  }
  return rows;
}
/** Logistic regression of 0/1 answers on one number, with a very weak pull to zero so that perfectly separated data still give an answer. */
export function logit(xs, ys, pull = 1e-3) {
  let a = 0, b = 0; for (let it = 0; it < 40; it++) { let g0 = -pull * a, g1 = -pull * b, h00 = pull, h01 = 0, h11 = pull; for (let i = 0; i < xs.length; i++) { const p = logistic(a + b * xs[i]), w = p * (1 - p), e = ys[i] - p; g0 += e; g1 += e * xs[i]; h00 += w; h01 += w * xs[i]; h11 += w * xs[i] * xs[i]; } const d = h00 * h11 - h01 * h01, u = (h11 * g0 - h01 * g1) / d, v = (h00 * g1 - h01 * g0) / d, s = Math.min(1, 6 / Math.hypot(u, v / 3)); a += s * u; b += s * v; if (Math.abs(u) + Math.abs(v) < 1e-7) break; }
  return { a, b, at: (x) => logistic(a + b * x) };
}
/** The curve that each treatment of the unknown cells gives; `truth` uses what really happened. */
export function readWorld(rows, how) {
  const x = [], y = []; for (const q of rows) for (const c of q.cells) { const v = how === 'truth' ? c.belief : c.seen ?? { absent: 0, present: 1, drop: null }[how]; if (v !== null) { x.push(c.size); y.push(v); } }
  return { ...logit(x, y), known: x.length, zeros: y.filter((v) => !v).length };
}
/** Complexity at which a fitted curve says that belief is as likely as not; null when the curve never crosses one half between 0 and 1. */
export function half({ a, b }) { const x = -a / b; return b > 0 && x >= 0 && x <= 1 ? x : null; }
/* Equation 2 of Turchin and colleagues 2022, one step per century. Scale joins the logarithms of population, territory and largest settlement,
   put on the range of log10 population: 3 matches about 1,000 people, 6 about a million. */
export function scalePath({ yieldT, level, arrive, steps, start = 3 }) { const out = [start]; for (let t = 0; t < steps; t++) { const s = out[t]; out.push(-0.24 + 1.2 * s - 0.04 * s * s + 0.1 * yieldT + 0.00002 * 100 * t + 0.16 * (t >= arrive ? level : 0)); } return out; }
