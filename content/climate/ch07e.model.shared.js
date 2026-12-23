// Models for CLIMATE 7.12 and 7.13. Plain JS, no `v`.
// Carbon: FaIR v1.6.2 default carbon cycle (Apache-2.0; Leach et al. 2021). Climate: the two-layer emulator of AR6 WG1 7.SM.5.2.
export const GT = 3.664; // Gt CO2 in one PgC
export const A = [0.2173, 0.224, 0.2824, 0.2763], TAU = [1e6, 394.4, 36.54, 4.304], C0 = 278, PPM = (5.1352 * 12.011) / 28.97; // PPM: PgC in 1 ppm
export const LAYERS = { C: 7.7, Cd: 147, lam: 1.31, eps: 1.03, kap: 0.88 }, F2X = 3.93, CAP = 97;

/** Factor that stretches all sink times so that a pulse leaves `r` years of airborne carbon in its first century (bisection). */
export function stretch(r) {
  let lo = Math.log(0.01), hi = Math.log(1000);
  for (let i = 0; i < 48; i++) { const x = Math.exp((lo + hi) / 2); let s = 0; for (let k = 0; k < 4; k++) s -= A[k] * TAU[k] * Math.expm1(-100 / (x * TAU[k])); if (x * s < r) lo = Math.log(x); else hi = Math.log(x); }
  return Math.exp((lo + hi) / 2);
}
// The factor depends on r alone, so one table serves every run. Read it linearly in log(stretch).
const R0 = 30, DR = 0.25; let table;
function quick(r) { table ??= Float64Array.from({ length: (CAP - R0) / DR + 2 }, (_, i) => Math.log(stretch(R0 + i * DR))); const x = (r - R0) / DR, i = Math.floor(x); return Math.exp(table[i] + (x - i) * (table[i + 1] - table[i])); }

/** Two-layer climate step of `dt` years with forcing F. */
function warm(s, F, dt, ocean) { const { C, Cd, lam, eps, kap } = LAYERS, m = Math.max(4, Math.ceil(20 * dt)), h = dt / m; for (let i = 0; i < m; i++) { const d = ocean ? s.T - s.Td : 0, T = s.T; s.T += (h * (F - lam * T - kap * d)) / C; s.Td += (h * kap * d) / eps / Cd; } }
const heatGain = (s, F, ocean) => F - LAYERS.lam * s.T - (ocean ? (LAYERS.eps - 1) * (LAYERS.kap / LAYERS.eps) * (s.T - s.Td) : 0);

/**
 * CO2 only. `e`: emission rate (PgC a year) in each step of `dt` years.
 * log: forcing follows the logarithm (else a straight line through the same forcing at doubling); sinks: they weaken (else as strong as at the start);
 * ocean: it takes up heat. Every array starts with the state before the first step.
 */
export function run(e, dt = 1, { log = true, sinks = true, ocean = true, cap = CAP } = {}) {
  const n = e.length, mk = () => new Float64Array(n + 1), o = { dt, sum: mk(), ppm: mk(), F: mk(), T: mk(), N: mk(), air: mk(), r: mk() }, R = [0, 0, 0, 0], s = { T: 0, Td: 0 }; let sum = 0, air = 0; o.ppm[0] = C0; const fixed = stretch(35);
  for (let i = 0; i < n; i++) {
    const r = Math.min(cap, 35 + 0.019 * (sum - air) + 4.165 * s.T), x = !sinks ? fixed : r <= CAP ? quick(r) : stretch(r); air = 0;
    for (let k = 0; k < 4; k++) { const q = Math.exp(-dt / (x * TAU[k])); R[k] = R[k] * q + A[k] * x * TAU[k] * (1 - q) * e[i]; air += R[k]; }
    sum += e[i] * dt; const c = C0 + air / PPM, F = log ? F2X * Math.log2(c / C0) : F2X * (c / C0 - 1); warm(s, F, dt, ocean);
    o.sum[i + 1] = sum; o.ppm[i + 1] = c; o.F[i + 1] = F; o.T[i + 1] = s.T; o.N[i + 1] = heatGain(s, F, ocean); o.air[i + 1] = air; o.r[i + 1] = r;
  }
  return o;
}
/** Methane: one lifetime (11.8 years) and one forcing per ppb (5.7e-4 W/m2, indirect effects included), AR6 WG1 Table 7.15. `e` in Tg a year; `sum` in Tg. */
export const CH4 = { tau: 11.8, eff: 5.7e-4, tg: (5.1352 * 16.043) / 28.97 };
export function runMethane(e, dt = 1) {
  const n = e.length, o = { dt, sum: new Float64Array(n + 1), T: new Float64Array(n + 1), F: new Float64Array(n + 1) }, s = { T: 0, Td: 0 }, q = Math.exp(-dt / CH4.tau); let b = 0, sum = 0;
  for (let i = 0; i < n; i++) { b = b * q + e[i] * CH4.tau * (1 - q); sum += e[i] * dt; o.F[i + 1] = (CH4.eff * b) / CH4.tg; warm(s, o.F[i + 1], dt, true); o.T[i + 1] = s.T; o.sum[i + 1] = sum; }
  return o;
}
/** Rates in n equal steps of a path given by five equally spaced values joined by straight lines. */
export function rates(knots, n) { return Float64Array.from({ length: n }, (_, i) => { const x = ((i + 0.5) / n) * 4, k = Math.min(3, Math.floor(x)); return knots[k] + (x - k) * (knots[k + 1] - knots[k]); }); }
export const stepsFor = (years) => 4 * Math.ceil(Math.max(100, years) / 4);
/** A path, the same path backwards, and a steady one: three orders of the same tonnes. */
export function threePaths(knots, years, gas = 'co2') {
  const n = stepsFor(years), dt = years / n, mine = rates(knots, n), back = Float64Array.from(mine).reverse(), mean = mine.reduce((a, b) => a + b, 0) / n, go = gas === 'co2' ? (e) => run(e, dt) : (e) => runMethane(e, dt);
  return { n, dt, total: mean * years, mean, e: { mine, back, flat: new Float64Array(n).fill(mean) }, mine: go(mine), back: go(back), flat: go(new Float64Array(n).fill(mean)) };
}
/** Steady `rate` until `total` PgC, then nothing for `after` years. */
export function stopRun(total, rate = 10, after = 110) {
  const n = Math.ceil(total / rate), dt = total / rate / n, years = Math.round(after / dt), o = run([...Array(n).fill(rate), ...Array(years).fill(0)], dt), at = (key, t) => { const x = n + Math.max(0, Math.min(after, t)) / dt, i = Math.min(o.T.length - 2, Math.floor(x)); return o[key][i] + (x - i) * (o[key][i + 1] - o[key][i]); };
  const zec = (y) => { let m = 0; for (let t = -9.5; t < 10; t++) m += at('T', y + t) / 20; return m - o.T[n]; }; // mean of 20 years around year y, as in the published table
  return { ...o, n, at, zec, T0: o.T[n] };
}

/* ── budgets ── */
/** Quantile of the standard normal distribution (Acklam's approximation, relative error about 1e-9). */
export function probit(p) {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572], q = p - 0.5, r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); // central branch: 0.0243 < p < 0.9757
}
export const SLOPE = { mean: 0.45, sd: 0.18 }; // K per 1000 Gt CO2; AR6 likely range 0.27–0.63 read as ± one standard deviation
export const slopeAt = (p) => SLOPE.mean + SLOPE.sd * probit(p);
/** The two editions: warming in the reference decade, CO2 emitted from its middle to the start of the budget, and the start. */
export const EDITIONS = { ar6: { warm: 1.07, spent: 210, from: 2020, decade: '2010–2019' }, igcc: { warm: 1.24, spent: 213, from: 2026, decade: '2016–2025' } };
/** Later non-CO2 warming (K): straight line fitted here to the published 50 % budgets. Only 0.10 K at 1.5 °C (2026) is a published value. */
export const nonCO2 = (edition, target) => (edition === 'ar6' ? 0.105 + 0.222 * (target - 1.5) : 0.1 + 0.167 * (target - 1.5));
/**
 * Remaining budget in Gt CO2. `p`: chance of staying below, from the uncertainty of the slope alone.
 * When no room is left, CO2 must be taken out, and then a *small* slope is the unlucky case.
 */
export function budget({ target = 1.5, p = 0.5, warm: w = 1.24, other = 0.1, zec = 0, spent = 213, esf = 26 }) {
  const room = target - w - other - zec, slope = slopeAt(room >= 0 ? p : 1 - p), gross = (1000 * room) / slope, feedback = esf * Math.max(0, target - w);
  return { room, slope, gross, spent, feedback, left: gross - spent - feedback };
}
/** Date at which a budget is used up: constant emissions, or falling in a straight line to zero exactly then (which takes twice as long). */
export const runsOut = (B, rate, from, line = false) => from + (Math.max(0, B) / rate) * (line ? 2 : 1);
