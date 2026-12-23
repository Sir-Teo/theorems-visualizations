// Models for CLIMATE 9.3, 9.4 and 9.8. Plain JS, no `v`.
import { twoBox, at } from './ch03.shared.js';
import { FORCING, EMISSIONS } from './ch09c.data.shared.js';

/* ── 9.3: the window-grey atmosphere of Goessling & Bathiany (2016), Earth Syst. Dynam. 7, 697, eqs 27, 30, 31, 32, 36 ──
   h = 1 − p/p_s; a = optical depth of the opaque band; b = share of the surface radiation in the open window. */
export const SIGMA = 5.670374e-8, SUN = SIGMA * 255 ** 4;
export function windowGrey(a, b, sun = 1) {
  const Te = 255 * sun ** 0.25, Ts = Te * ((a + 2) / (2 + b * a)) ** 0.25, T = (h) => Ts * ((a * (1 - h) + 1) / (a + 2)) ** 0.25;
  const open = b * SIGMA * Ts ** 4; // straight out through the window; the opaque band must carry the rest of the absorbed sunlight
  return { a, b, Ts, T, top: T(1), out: SUN * sun, open, band: SUN * sun - open };
}

/* ── 9.4: two-layer climate emulator (AR6 WG1 7.SM.5.2) and the carbon cycle of FaIR v1.6.2 (Leach et al. 2021; carbon.py, Apache-2.0) ── */
export const F2X = 3.93, LAYERS = { C: 7.7, Cd: 147, kappa: 0.88, eps: 1.03 };
const A = [0.2173, 0.224, 0.2824, 0.2763], TAU = [1e6, 394.4, 36.54, 4.304], GTC = 5.1352 * 12.011 / 28.97, TO_C = 12.011 / 44.009;
/** Effective forcing of CO2: Meinshausen et al. (2020) Table 3 with N2O fixed at 330 ppb, times AR6's 1.05 for adjustments; zero at 278.3 ppm. */
const raw = (c) => (5.2488 - 2.4785e-7 * (c - 277.15) ** 2 + 7.5906e-4 * (c - 277.15) - 2.1492e-3 * Math.sqrt(330)) * Math.log(c / 277.15) * 1.05;
export const co2Forcing = (c) => raw(c) - raw(278.3);
export function co2At(F) { let c = 278.3 * 2 ** (F / F2X); for (let i = 0; i < 6; i++) c -= (co2Forcing(c) - F) / ((co2Forcing(c + 0.5) - co2Forcing(c - 0.5))); return c; }
/** The factor that stretches all four sink times, so that a pulse leaves `r` years of airborne carbon in its first century. */
export function stretch(r) {
  let lo = Math.log(0.01), hi = Math.log(60);
  for (let i = 0; i < 26; i++) { const x = Math.exp((lo + hi) / 2); let s = 0; for (let k = 0; k < 4; k++) s += A[k] * TAU[k] * -Math.expm1(-100 / (x * TAU[k])); if (x * s < r) lo = Math.log(x); else hi = Math.log(x); }
  return Math.exp((lo + hi) / 2);
}
const start = (ecs) => ({ lam: F2X / ecs, R: [0, 0, 0, 0], sum: 0, T: 0, Td: 0 });
function warm(s, F) { const { C, Cd, kappa, eps } = LAYERS; let m = 0; for (let i = 0; i < 10; i++) { const q = kappa * (s.T - s.Td); s.T += (0.1 * (F - s.lam * s.T - q)) / C; s.Td += (0.1 * q) / eps / Cd; m += s.T / 10; } return m; }
/** One year of the carbon cycle: with `e` (GtCO2) it returns the new ppm; with a target ppm it finds the emission that gives it. */
function carbon(s, e, target) {
  const airborne = s.R[0] + s.R[1] + s.R[2] + s.R[3], x = stretch(Math.min(97, 35 + 0.019 * (s.sum - airborne) + 4.165 * s.T)); let keep = 0, gain = 0;
  const d = TAU.map((t, k) => { const q = Math.exp(-1 / (x * t)); keep += s.R[k] * q; const g = A[k] * x * t * (1 - q); gain += g; return [q, g]; });
  const c = target === undefined ? e * TO_C : ((target - 278.3) * GTC - keep) / gain;
  s.R = s.R.map((r, k) => r * d[k][0] + d[k][1] * c); s.sum += c; return { ppm: 278.3 + (s.R[0] + s.R[1] + s.R[2] + s.R[3]) / GTC, e: c / TO_C };
}
/** 1750–2014: CO2 follows the AR6 forcing; the emissions that the carbon cycle needs for it are a result, not an input. */
export function history(ecs = 3) {
  const s = start(ecs), T = [], ppm = [], F = []; let base = 0;
  FORCING.histCO2.forEach((f, i) => { const c = carbon(s, 0, Math.max(278.3, co2At(f))); ppm.push(c.ppm); const all = f + FORCING.histOther[i]; F.push(all); const m = warm(s, all); T.push(m); if (i >= 100 && i <= 150) base += m / 51; });
  return { s, T: T.map((x) => x - base), base, ppm, F, sum: s.sum / TO_C };
}
const clone = (s) => ({ ...s, R: [...s.R] });
/** 2015–2100 from yearly emissions `e(year)` in GtCO2, with all other forcings of scenario `other`. */
export function project(e, other, H) {
  const s = clone(H.s), out = { years: [], e: [], ppm: [], F: [], T: [] };
  for (let y = 2015; y <= 2100; y++) { const E = e(y), c = carbon(s, E), F = co2Forcing(c.ppm) + FORCING.other[other][y - 2015]; out.years.push(y); out.e.push(E); out.ppm.push(c.ppm); out.F.push(F); out.T.push(warm(s, F) - H.base); }
  out.mean = (a, b) => { let m = 0; for (let y = a; y <= b; y++) m += (y < 2015 ? H.T[y - 1750] : out.T[y - 2015]) / (b - a + 1); return m; };
  out.total = (a, b) => { let m = 0; for (let y = a; y <= b; y++) m += out.e[y - 2015]; return m; };
  return out;
}
/** Straight lines between points [[year, value], …]. */
export const through = (pts) => (y) => { let i = 1; while (i < pts.length - 1 && y > pts[i][0]) i++; const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + ((q - p) * (y - a)) / (b - a); };
export const scenario = (k) => through(EMISSIONS.years.map((y, i) => [y, EMISSIONS[k][i]]));

/* ── 9.8: the same two layers through chapter 3's twoBox (gamma = kappa in the surface equation) with part of the forcing hidden ── */
const box = { C: LAYERS.C, Cd: LAYERS.Cd, gam: LAYERS.kappa / LAYERS.eps };
/** AR6 total forcing of a scenario at year y (W/m²), linear between mid-years. */
export function totalForcing(k) {
  const F = [...FORCING.histCO2.map((f, i) => f + FORCING.histOther[i]), ...FORCING.co2[k].map((f, i) => f + FORCING.other[k][i])];
  return (y) => { const x = Math.max(0, Math.min(F.length - 1.001, y - 1750)), i = Math.floor(x); return F[i] + (x - i) * (F[i + 1] - F[i]); };
}
/** Temperature above the 1850–1900 mean for a forcing history F(year); returns a reader T(year). */
export function response(F, ecs = 3, end = 2150) {
  const s = twoBox((t) => F(1750 + t), F2X / ecs, box, end - 1750, 0.1); let b = 0; for (let i = 0; i < 51; i++) b += at(s, s.T, 100.5 + i) / 51;
  return (y) => at(s, s.T, y - 1750) - b;
}
/**
 * Hidden forcing (W/m²) of an imaginary programme: from `begin` it hides `share` of the forcing added since then.
 * `ending`: 'stop' (aerosol fades with e-folding `fade` years), 'phase' (wound down in a straight line over `phase` years),
 * 'gap' (fades for `gap` months, then rebuilt with a time constant of 0.25 years).
 */
export function shade(F, { begin = 2030, stop = 2060, share = 1, ending = 'stop', phase = 50, gap = 6, fade = 1 }) {
  const F0 = F(begin), full = (y) => (y < begin ? 0 : share * Math.max(0, F(y) - F0)), M = full(stop);
  return (y) => {
    if (y < stop) return full(y); const t = y - stop;
    if (ending === 'phase') return M * Math.max(0, 1 - t / phase);
    const left = (x) => (fade > 0 ? Math.exp(-x / fade) : 0);
    if (ending === 'stop' || t < gap / 12) return M * left(t);
    return full(y) * (1 - (1 - left(gap / 12)) * Math.exp(-(t - gap / 12) / 0.25));
  };
}
/** Least-squares slope of yearly means of T over [a, b), in K per decade. */
export function slope(T, a, b) { let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; for (let y = a; y < b; y++) { const x = y + 0.5, z = T(x); n++; sx += x - a; sy += z; sxx += (x - a) ** 2; sxy += (x - a) * z; } return (10 * (n * sxy - sx * sy)) / (n * sxx - sx * sx); }
/** GeoMIP G2: CO2 grows 1 % a year, sunlight is dimmed to cancel it, and is restored at once in year `stop`. */
export function g2(stop, ecs = 3) {
  const G = (t) => F2X * Math.log2(1.01) * Math.max(0, t), lam = F2X / ecs, a = twoBox(G, lam, box, 71, 0.05), b = twoBox((t) => (t < stop - 1e-9 ? 0 : G(t)), lam, box, stop + 21, 0.05), long = twoBox(G, lam, box, stop + 21, 0.05), free = (t) => at(long, long.T, t), held = (t) => at(b, b.T, t);
  const slow = slope((t) => at(a, a.T, t), 0, 70), fast = slope(held, stop, stop + 10); let e = stop; const gap = (t) => free(t) - held(t), g0 = gap(stop); while (e < stop + 21 && gap(e) > g0 / Math.E) e += 0.05;
  return { free, held, slow, fast, factor: fast / slow, fold: e - stop, gap0: g0 };
}
/** A run shaped like McCusker et al. (2014): from 2035 SRM returns the forcing within 3 years to its 1970–1999 mean, until 2060. */
export function shutoff(ecs = 3) {
  const F = totalForcing('ssp585'); let F0 = 0; for (let y = 1970; y < 2000; y++) F0 += F(y) / 30;
  const hide = (y) => { const h = Math.max(0, F(Math.min(y, 2060)) - F0) * Math.min(1, Math.max(0, (y - 2035) / 3)); return y < 2060 ? h : h * Math.exp(-(y - 2060)); }, T = response((y) => F(y) - hide(y), ecs, 2085);
  return { T, five: slope(T, 2060, 2065), twenty: slope(T, 2060, 2080) };
}

/* ── trends of yearly records ── */
function line(pts) {
  const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n; let sxx = 0, sxy = 0; for (const [x, y] of pts) { sxx += (x - mx) ** 2; sxy += (x - mx) * (y - my); }
  const k = sxy / sxx, r = pts.map(([x, y]) => y - my - k * (x - mx)); return { n, mx, my, sxx, k, r, ss: r.reduce((s, e) => s + e * e, 0) };
}
/** Correlation from one year to the next about the trend line; (n r + 2)/(n − 4) removes most of the low bias of a short series. */
export function memory(pts) { const { n, r, ss } = line(pts); let s1 = 0; for (let i = 1; i < n; i++) if (pts[i][0] - pts[i - 1][0] === 1) s1 += r[i] * r[i - 1]; return n > 4 && ss > 0 ? Math.max(0, Math.min(0.9, ((n * s1) / ss + 2) / (n - 4))) : 0; }
/** 97.5 % point of Student's t for d ≥ 3 degrees of freedom, d not necessarily whole (Cornish–Fisher series). */
export const student = (d) => { const z = 1.959964; return z + (z ** 3 + z) / (4 * d) + (5 * z ** 5 + 16 * z ** 3 + 3 * z) / (96 * d * d) + (3 * z ** 7 + 19 * z ** 5 + 17 * z ** 3 - 15 * z) / (384 * d ** 3); };
/**
 * Straight-line fit to [year, value] pairs with a 95 % range for noise whose correlation is rho^(years apart). A short piece cannot
 * show its own memory, so pass `rho` from the longest record. With M the matrix that takes out the line and R the correlations:
 * E(sum of squares) = σ² tr(MR), degrees of freedom = tr(MR)²/tr(MRMR), var(slope) = σ² x'Rx/(x'x)².
 */
export function trend(pts, rho = null) {
  if (pts.length < 5) return null; const { n, mx, my, sxx, k, ss } = line(pts), q = rho ?? memory(pts), x = pts.map((p) => p[0] - mx), R = x.map((a) => x.map((b) => q ** Math.abs(a - b)));
  const one = x.map((_, j) => R.reduce((s, row) => s + row[j], 0)), lin = x.map((_, j) => R.reduce((s, row, i) => s + x[i] * row[j], 0)), MR = R.map((row, i) => row.map((z, j) => z - one[j] / n - (x[i] * lin[j]) / sxx));
  let tr = 0, tr2 = 0, v = 0; for (let i = 0; i < n; i++) { tr += MR[i][i]; v += (x[i] * lin[i]) / sxx ** 2; for (let j = 0; j < n; j++) tr2 += MR[i][j] * MR[j][i]; }
  return { slope: 10 * k, err: 10 * student(Math.max(3, (tr * tr) / tr2)) * Math.sqrt((ss / tr) * v), at: (t) => my + k * (t - mx), rho: q };
}
