// PCHEM 7.1–7.3 and 7.6: Gibbs energies of reacting mixtures. Energies in kJ/mol, pressures in bar, p° = 1 bar.
// Ideal gases throughout; pure solids are incompressible. Chosen table values, with their sources:
//   NIST-JANAF tables N-007 (NO2), N-032 (N2O4), H-083 (NH3), doi 10.18434/T42S31: the few numbers used here only.
//   USGS Bulletin 2131 (Robie and Hemingway 1995, public domain): Gibbs energies of formation of calcite, lime, CO2.
//   C. R. Acad. Sci. 64 (1867) p. 240, Deville and Troost: density of the vapour relative to air (public domain).
import { rng } from '../../assets/js/viz/math.js';

export const R = 8.314462618e-3, T0 = 298.15, NA = 6.02214076e23, LN10 = Math.LN10;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(i === n ? b : a + ((b - a) * i) / n));
const xlogx = (x) => (x > 0 ? x * Math.log(x) : 0);
/** Root of an increasing function on (a, b); returns an end only when the sign never changes. */
export function root(f, a, b) { for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (m === a || m === b) return m; if (f(m) > 0) b = m; else a = m; } return (a + b) / 2; }

/* ── N2O4 ⇌ 2 NO2 ── */
export const GF = { N2O4: 97.787, NO2: 51.258 }, HF = { N2O4: 9.079, NO2: 33.095 };
export const DG0 = 2 * GF.NO2 - GF.N2O4, DH0 = 2 * HF.NO2 - HF.N2O4;
/** Standard reaction Gibbs energy at T when the reaction enthalpy is taken as constant (Gibbs–Helmholtz). */
export const dGstd = (T) => (T === T0 ? DG0 : DH0 + ((DG0 - DH0) * T) / T0);
export const Kof = (dG, T = T0) => Math.exp(-dG / (R * T));
/** Chemical potentials in a mixture of n1 mol N2O4 and n2 mol NO2 at p, T0. */
export const potentials = (n1, n2, p) => { const n = n1 + n2; return { N2O4: GF.N2O4 + R * T0 * Math.log((n1 / n) * p), NO2: GF.NO2 + R * T0 * Math.log((n2 / n) * p) }; };
/** Total Gibbs energy of the mixture (elements in their standard states count as zero). */
export const totalG = (n1, n2, p) => { const n = n1 + n2; return n1 * GF.N2O4 + n2 * GF.NO2 + R * T0 * ((n ? n * Math.log(p) - xlogx(n) : 0) + xlogx(n1) + xlogx(n2)); };
/** Fraction of N2O4 dissociated at equilibrium, starting from pure N2O4 at total pressure p. */
export const alphaEq = (K, p) => Math.sqrt(K / (K + 4 * p));
/** Extent at equilibrium for any start and any way of writing the equation: nu = [ν of N2O4, ν of NO2]. */
export function extentEq(a, b, p, nu) {
  const [lo, hi] = range(a, b, nu), rise = (x) => { const m = potentials(a + nu[0] * x, b + nu[1] * x, p); return nu[0] * m.N2O4 + nu[1] * m.NO2; };
  return root(rise, lo, hi);
}
/** Smallest and largest extent: where one of the two amounts reaches zero. */
export function range(a, b, nu) { const x = [-a / nu[0], -b / nu[1]].sort((p, q) => p - q); return x.map((q) => q + 0); }
/** t in °C and density relative to air at the pressure of the day (747–764 mm of mercury). */
export const DEVILLE = [[26.7, 2.65], [35.4, 2.53], [39.8, 2.46], [49.6, 2.27], [60.2, 2.08], [70, 1.92], [80.6, 1.8], [90, 1.72], [100.1, 1.68], [111.3, 1.65], [121.5, 1.62], [135, 1.6], [154, 1.58], [183.2, 1.57]];
export const FULL = 3.179; // relative density if every molecule were N2O4
export const extentFromDensity = (D) => FULL / D - 1;
/** G(ξ) from 1 mol N2O4 at T and 1 bar, relative to ξ = 0. */
export const relG = (x, T, p = 1) => x * dGstd(T) + R * T * (xlogx(1 - x) + xlogx(2 * x) - xlogx(1 + x) + x * Math.log(p));

/* ── 7.2 ── */
/** Reaction Gibbs energy from the partial pressures, and the same slope from total Gibbs energies: a small step at fixed T, p. */
export const drG = (p1, p2, T) => dGstd(T) + R * T * Math.log((p2 * p2) / p1);
/** Closed vessel, fixed T and V: how far (in bar) the reaction still goes, + forward. */
export const closedShift = (p1, p2, T) => { const K = Kof(dGstd(T), T); return root((x) => 2 * Math.log(p2 + 2 * x) - Math.log(p1 - x) - Math.log(K), -p2 / 2, p1); };
/** log10 of the formation constant of NH3 (for one mole of NH3), JANAF H-083. */
export const NH3 = [[298.15, 2.867], [300, 2.818], [400, 0.776], [500, -0.501], [600, -1.382], [700, -2.029], [800, -2.524], [900, -2.916], [1000, -3.234]];
/** ΔG° of N2 + 3 H2 ⇌ 2 NH3 at a temperature of the table. */
export const ammoniaG = (T) => -2 * R * T * LN10 * NH3.find((r) => r[0] === T)[1];
/** The parts of ΔrG for N2 + 3 H2 ⇌ 2 NH3 at pressures p = [N2, H2, NH3]. */
export function ammoniaParts(p, T) { const nu = [-1, -3, 2], std = ammoniaG(T), parts = nu.map((v, i) => v * R * T * Math.log(p[i])); return { std, parts, sum: std + parts[0] + parts[1] + parts[2], lnQ: (parts[0] + parts[1] + parts[2]) / (R * T) }; }
/** Pressures after the reaction has come to rest in a closed vessel at fixed T and V. */
export function ammoniaRest(p, T) { const lnK = -ammoniaG(T) / (R * T), x = root((q) => 2 * Math.log(p[2] + 2 * q) - Math.log(p[0] - q) - 3 * Math.log(p[1] - 3 * q) - lnK, -p[2] / 2, Math.min(p[0], p[1] / 3)); return { x, p: [p[0] - x, p[1] - 3 * x, p[2] + 2 * x] }; }

/* ── 7.3 ── */
export const shareB = (dG, T = T0) => 1 / (1 + Math.exp(dG / (R * T)));
/** Number of hits among n trials with chance q ≤ 1/2: exact for small means, normal approximation for large ones. */
export function binomial(r, n, q) {
  if (n * q > 200) { const z = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); return clamp(Math.round(n * q + z * Math.sqrt(n * q * (1 - q))), 0, n); }
  let u = r(), k = 0, w = Math.exp(n * Math.log1p(-q)); while (u > w && k < n) { u -= w; w *= ((n - k) / (k + 1)) * (q / (1 - q)); k++; if (w < 1e-300 && k > n * q) break; } return k;
}
/** Repeated counts of n molecules from A ⇌ B at equilibrium; each gives −RT ln(B/A). Counts without A or without B give only a limit. */
export function countRuns(dG, n, runs, seed) {
  const r = rng(seed), b = shareB(dG), out = [], q = Math.min(b, shareB(-dG)); let none = 0;
  for (let i = 0; i < runs; i++) { const few = binomial(r, n, q), B = b <= 0.5 ? few : n - few; if (B === 0 || B === n) none++; else out.push(-R * T0 * Math.log(B / (n - B))); }
  return { found: out.sort((x, y) => x - y), none };
}
/** Standard error of −RT ln(B/A) to first order in the counts. */
export const countError = (dG, n) => R * T0 / Math.sqrt(n * shareB(dG) * shareB(-dG));
/** Mole fraction of NH3 from 3 H2 + 1 N2 at p bar. The equation is written `form` times N2 + 3 H2 ⇌ 2 NH3 and has the constant e^lnK. */
export function ammoniaShare(lnK, form, p) {
  const s = Math.sign(form), f = (x) => { const n = 4 - 2 * x, l = 2 * Math.log((2 * x * p) / n) - Math.log(((1 - x) * p) / n) - 3 * Math.log((3 * (1 - x) * p) / n); return s * (form * l - lnK); }; // the quotient of the equation as written
  const x = root(f, 0, 1); return (2 * x) / (4 - 2 * x);
}

/* ── 7.6 ── */
/** A ⇌ B in one phase, 1 mol: G − G(pure A). chi measures how much A and B avoid each other (regular solution). */
export const phaseG = (x, dG, mixed, chi = 0) => x * dG + (mixed ? R * T0 * (xlogx(x) + xlogx(1 - x) + chi * x * (1 - x)) : 0);
/** Slope of phaseG at log10(B/A) = z; stays exact near both ends. */
export const phaseSlope = (z, dG, mixed, chi = 0) => dG + (mixed ? R * T0 * (LN10 * z + chi * Math.tanh((-LN10 * z) / 2)) : 0);
export const shareAt = (z) => 1 / (1 + 10 ** -z);
/** All points of zero slope, as z = log10(B/A), in rising order. */
export function stationary(dG, chi) {
  const f = (z) => phaseSlope(z, dG, true, chi), end = Math.abs(dG) / (R * T0 * LN10) + 3, cuts = [-end];
  if (chi > 2) { const m = Math.sqrt(1 - 2 / chi), z = Math.log10((1 + m) / (1 - m)); cuts.push(-z, z); } cuts.push(end);
  const out = []; for (let i = 0; i + 1 < cuts.length; i++) { const up = f(cuts[i]) <= f(cuts[i + 1]) ? 1 : -1; if (up * f(cuts[i]) <= 0 && up * f(cuts[i + 1]) >= 0) out.push(root((z) => up * f(z), cuts[i], cuts[i + 1])); }
  return out;
}
/** ΔfG° in kJ/mol of calcite, lime and CO2 at T (K), USGS Bulletin 2131. */
export const LIME = [[800, -999, -550.3, -395.6], [900, -973.8, -539.9, -395.7], [1000, -948.7, -529.4, -395.9], [1100, -923.7, -518.9, -396], [1200, -898.2, -507.7, -396.1]];
/** ΔG° of CaCO3 → CaO + CO2, straight between the rows of the table. */
export function limeG(T) { const i = clamp(Math.floor(T / 100) - 8, 0, 3), g = (r) => r[2] + r[3] - r[1], f = (T - LIME[i][0]) / 100; return g(LIME[i]) * (1 - f) + g(LIME[i + 1]) * f; }
export const limeP = (T) => Kof(limeG(T), T);
/** Closed vessel of V litres holding 1 mol CaCO3 at first and no gas: extent at rest. */
export const limeClosed = (T, V) => Math.min(1, (limeP(T) * V) / (10 * R * T));
/** Helmholtz energy of the closed vessel relative to the start; its slope is limeG + RT ln(p/p°). RT/V in bar: 10·R·T/V (R in kJ). */
export const limeA = (x, T, V) => (x > 0 ? x * (limeG(T) - R * T + R * T * Math.log((x * 10 * R * T) / V)) : 0);
