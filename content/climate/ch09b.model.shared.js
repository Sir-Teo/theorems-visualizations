// Models for CLIMATE 9.7 (shifted distributions) and 9.9 (trends in noise). Pure functions; no drawing.
import { recharge } from './ch06.shared.js';
import { AR6, DRIVERS, FIRST, POTSDAM, POTSDAM_FIRST, RECORDS } from './ch09b.data.shared.js';

const sum = (a) => { let s = 0; for (const x of a) s += x; return s; };
export const mean = (a) => sum(a) / a.length;

/* ── tails ── */
/** P(Z > z) for a standard normal; Chebyshev fit of erfc with relative error below 1.2e-7. */
export function normTail(z) {
  const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.5 * x), c = [-1.26551223, 1.00002368, 0.37409196, 0.09678418, -0.18628806, 0.27886807, -1.13520398, 1.48851587, -0.82215223, 0.17087277];
  let p = 0; for (let i = 9; i >= 0; i--) p = p * t + c[i];
  const q = 0.5 * t * Math.exp(-x * x + p); return z >= 0 ? q : 1 - q;
}
export const normPdf = (z) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
/** Three shapes for the hottest day of the year, in units of their own scale: tail(z), pdf(z), level(p). */
export const FAMILIES = {
  bounded: gev(-0.28),
  gumbel: gev(0),
  bell: { tail: normTail, pdf: normPdf, level: (p) => { let a = -9, b = 9; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (normTail(m) > p) a = m; else b = m; } return (a + b) / 2; } },
};
/** Generalized extreme-value law with shape xi: F = exp(-(1 + xi z)^(-1/xi)). */
export function gev(xi) {
  const y = (z) => (xi ? (1 + xi * z > 0 ? (1 + xi * z) ** (-1 / xi) : xi < 0 ? 0 : Infinity) : Math.exp(-z));
  return { xi, tail: (z) => -Math.expm1(-y(z)), pdf: (z) => { const q = y(z); return q > 0 && q < 700 ? q ** (1 + xi) * Math.exp(-q) : 0; }, level: (p) => { const q = -Math.log1p(-p); return xi ? (q ** -xi - 1) / xi : -Math.log(q); }, top: xi < 0 ? -1 / xi : Infinity };
}

/* ── 9.7: a daily bell ── */
/** Share of days above old mean + thr, when the mean moves by shift, every place's spread sd grows by the factor 1 + wide,
 *  and (pool > 0) many places are mixed whose local warming scatters normally with standard deviation pool. */
export const bellTail = (thr, shift, sd, wide = 0, pool = 0) => normTail((thr - shift) / Math.hypot(sd * (1 + wide), pool));

/* ── 9.7: AR6 hottest day of the year ── */
/** AR6 median rise (°C) of the once-in-10-year level at a warming w, straight lines between the published levels. */
export function rise10(w) { const p = [[0, 0], ...AR6.i10]; let i = 1; while (i < p.length - 1 && p[i][0] < w) i++; const [a, b] = [p[i - 1], p[i]]; return a[1] + ((b[1] - a[1]) * (w - a[0])) / (b[0] - a[0]); }
/** One law whose centre moves so that its 10-year level rises as AR6 says; the scale grows by `wide` per °C. How often are the old levels passed? */
export function extremes(w, { family = 'bounded', scale = 1.78, wide = 0 } = {}) {
  const f = FAMILIES[family], z10 = f.level(0.1), z50 = f.level(0.02), s = scale * (1 + wide * w), up = rise10(w), old10 = scale * z10, old50 = scale * z50, loc = old10 + up - s * z10;
  return { f, s, loc, old10, old50, f10: 10 * f.tail((old10 - loc) / s), f50: 50 * f.tail((old50 - loc) / s), pdf0: (x) => f.pdf(x / scale) / scale, pdf: (x) => f.pdf((x - loc) / s) / s };
}
/** Root-mean-square misfit (as a factor minus 1) to AR6's ten median frequencies. */
export function misfit(o) { let e = 0; for (const k of ['f10', 'f50']) for (const [w, m] of AR6[k]) e += Math.log(extremes(w, o)[k] / m) ** 2; return Math.exp(Math.sqrt(e / 10)) - 1; }
export function bestScale(family, wide = 0) { let b = [Infinity]; for (let s = 0.6; s <= 3; s += 0.01) { const e = misfit({ family, scale: s, wide }); if (e < b[0]) b = [e, s]; } return Math.round(b[1] * 100) / 100; }

/* ── 9.7: Potsdam ── */
const summers = POTSDAM.map((row) => Int16Array.from({ length: 92 }, (_, i) => parseInt(row.slice(2 * i, 2 * i + 2), 36)));
export const POTSDAM_YEARS = summers.length;
/** Thirty summers from `year`: values in tenths of °C, mean and standard deviation in °C. */
export function summerDays(year, n = 30) {
  const days = summers.slice(year - POTSDAM_FIRST, year - POTSDAM_FIRST + n).flatMap((d) => Array.from(d)), m = mean(days), sd = Math.sqrt(sum(days.map((x) => (x - m) ** 2)) / days.length);
  const count = new Float64Array(502); for (const x of days) count[x]++; for (let i = 500; i >= 0; i--) count[i] += count[i + 1]; // count[k]: days with at least k tenths
  return { days, n, mean: m / 10, sd: sd / 10, max: Math.max(...days) / 10, count };
}
/** Days per summer at or above T (°C) if the period had been moved to mean m and stretched by k about its own mean. */
export function daysAbove(P, T, m = P.mean, k = 1) { const need = Math.ceil((P.mean + (T - m) / k) * 10 - 1e-6); return P.count[Math.max(0, Math.min(501, need))] / P.n; }
export const hotDaysByYear = (T) => summers.map((d) => { let c = 0; for (const x of d) if (x >= T * 10 - 1e-6) c++; return c; });

/* ── 9.9: noise and trends ── */
/** Correlation of the noise with itself k years apart: fading memory phi^k. */
export const fading = (phi) => (k) => phi ** Math.abs(k);
/** The recharge oscillator of 6.7 kicked by random winds: exact yearly steps of its surface temperature. */
export function swing(feedback = 0) {
  const step = recharge(1, { feedback }), other = recharge(1, { feedback, seed: 'recharged ocean' }), M = [[step.T, other.T], [step.h, other.h]], [[a, b], [c, d]] = step.A; // M maps one year to the next
  // stationary covariance P of dx = A x dt + (kicks on T only): A P + P A' = −(1, 0; 0, 0)
  const D = 2 * a * (2 * d * (a + d)) - 2 * b * (2 * d * c), u = [-(2 * d * (a + d) - 2 * b * c) / D, (2 * d * c) / D, (-2 * c * c) / D], P = [1, u[1] / u[0], u[2] / u[0]];
  const next = (v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]], rho = [1]; let v = [P[0], P[1]]; for (let k = 1; k < 60; k++) { v = next(v); rho.push(v[0]); }
  return { rho: (k) => rho[Math.abs(k)], period: step.period, growth: step.growth, P, M };
}
/** Standard deviation of the fitted slope (per decade) of L years of noise with unit standard deviation. */
export function slopeSD(L, rho) { let s = 0; const m = (L - 1) / 2, d = (L * (L * L - 1)) / 12; for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) s += (i - m) * (j - m) * rho(i - j); return (10 * Math.sqrt(s)) / d; }
/** Chance that one given window of L years shows a trend at or below `limit` (°C per decade). */
export const windowChance = (L, limit, trend, sd, rho) => { const s = sd * slopeSD(L, rho); return s > 0 ? normTail((trend - limit) / s) : trend <= limit ? 1 : 0; };
/** Lower-triangular factor of the correlation matrix of n years. */
function factor(rho, n) { const A = Array.from({ length: n }, () => new Float64Array(n)); for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = rho(i - j); for (let k = 0; k < j; k++) s -= A[i][k] * A[j][k]; A[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / A[j][j]; } return A; }
const random = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export function whiteNoise(n, seed) { const r = random(seed), o = new Float64Array(n); for (let i = 0; i < n; i += 2) { const q = Math.sqrt(-2 * Math.log(1 - r())), a = 2 * Math.PI * r(); o[i] = q * Math.cos(a); if (i + 1 < n) o[i + 1] = q * Math.sin(a); } return o; }
/** One world: n years of noise with unit standard deviation. */
export function worldNoise(rho, n, seed) { const A = factor(rho, n), e = whiteNoise(n, Math.imul(seed + 1, 0x9e3779b1)); return Array.from(A, (row, i) => { let s = 0; for (let k = 0; k <= i; k++) s += row[k] * e[k]; return s; }); }
/** Slopes (per decade) of every window of L values, by running sums. */
export function windowTrends(y, L) { const n = y.length, d = (L * (L * L - 1)) / 12, out = new Float64Array(n - L + 1); let s = 0, t = 0; for (let i = 0; i < L; i++) { s += y[i]; t += i * y[i]; } for (let i = 0; ; i++) { out[i] = (10 * (t - ((L - 1) / 2) * s)) / d; if (i + L >= n) return out; s += y[i + L] - y[i]; t += L * y[i + L] - s; } }
let draws; const WORLDS = 2000, YEARS = 51;
/** In many worlds of 51 years: the lowest slope of any window of L years, per unit of noise. chance(L, x) = share of worlds with one at or below x. */
export function manyWorlds(rho, lengths) {
  draws ??= whiteNoise(WORLDS * YEARS, 20251); const A = factor(rho, YEARS), rows = A.map((row) => { let k = 0; while (Math.abs(row[k]) < 1e-9) k++; return k; }), y = new Float64Array(YEARS), low = new Map(lengths.map((L) => [L, new Float64Array(WORLDS)]));
  for (let w = 0; w < WORLDS; w++) {
    for (let i = 0; i < YEARS; i++) { let s = 0; const row = A[i]; for (let k = rows[i]; k <= i; k++) s += row[k] * draws[w * YEARS + k]; y[i] = s; }
    for (const L of lengths) { let s = 0, t = 0, m = Infinity; const h = (L - 1) / 2; for (let i = 0; i < L; i++) { s += y[i]; t += i * y[i]; } for (let i = 0; ; i++) { const q = t - h * s; if (q < m) m = q; if (i + L >= YEARS) break; s += y[i + L] - y[i]; t += L * y[i + L] - s; } low.get(L)[w] = (120 * m) / (L * (L * L - 1)); }
  }
  return { worlds: WORLDS, years: YEARS, chance: (L, limit) => { let c = 0; for (const m of low.get(L)) if (m <= limit) c++; return c / WORLDS; } };
}
export const anyChance = (many, L, limit, trend, sd) => (sd > 0 ? many.chance(L, (limit - trend) / sd) : trend <= limit ? 1 : 0);

/* ── 9.9: the measured record ── */
export const LAST = FIRST + RECORDS.hadcrut.length - 1;
export function line(y, from = 0, n = y.length) { let a = 0, b = 0; const h = (n - 1) / 2; for (let i = 0; i < n; i++) { a += y[from + i]; b += (i - h) * y[from + i]; } const slope = b / ((n * (n * n - 1)) / 12), m = a / n; return { slope, decade: slope * 10, at: (year) => m + slope * (year - FIRST - from - h) }; }
/** Straight line 1975–2025 with the scatter about it and its correlation from one year to the next. */
export function steady(y) { const L = line(y), r = y.map((v, i) => v - L.at(FIRST + i)), ss = sum(r.map((x) => x * x)); let c = 0; for (let i = 1; i < r.length; i++) c += r[i] * r[i - 1]; return { ...L, sd: Math.sqrt(ss / (r.length - 2)), phi: c / ss }; }
/** Least squares: temperature = a + b·year + three coefficients × (El Niño, volcanoes, Sun). error: standard errors of the coefficients for leftover scatter independent from year to year. */
export function explain(y) {
  const keys = ['nino', 'volcano', 'sun'], X = y.map((_, i) => [1, i - 25, ...keys.map((k) => DRIVERS[k][i])]), n = 5, A = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => sum(X.map((r) => r[i] * r[j]))), sum(X.map((r, k) => r[i] * y[k])), ...Array.from({ length: n }, (_, j) => +(i === j))]);
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i] / A[i][i]; for (let j = i; j <= 2 * n; j++) A[k][j] -= f * A[i][j]; } }
  const c = A.map((r, i) => r[n] / r[i]), s2 = sum(X.map((r, k) => (y[k] - sum(r.map((x, i) => x * c[i]))) ** 2)) / (y.length - n), error = Object.fromEntries(keys.map((k, j) => [k, Math.sqrt((s2 * A[j + 2][n + 3 + j]) / A[j + 2][j + 2])])), parts = Object.fromEntries(keys.map((k, j) => { const m = mean(DRIVERS[k]); return [k, DRIVERS[k].map((x) => c[j + 2] * (x - m))]; }));
  return { coef: { nino: c[2], volcano: c[3], sun: c[4] }, error, decade: c[1] * 10, parts, without: (on) => y.map((v, i) => v - sum(keys.filter((k) => on[k]).map((k) => parts[k][i]))) };
}
