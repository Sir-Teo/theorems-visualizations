// Models for ASTRO 7.5 to 7.7. Units are named in every function; no DOM here.
import { BINARIES, GENEVA, O_STARS, TRACKS } from './ch07b.data.shared.js';
import { EKER_MLR } from './source-audit-stellar-models.shared.js';

const PC = 3.0856776e18, YR = 3.15576e7, G = 6.6743e-8, KB = 1.380649e-16, MH = 1.6735575e-24, MSUN = 1.98847e33, RSUN = 6.957e10, C = 2.99792458e10, LSUN = 3.828e33; // cgs

/* ── 7.5 ionised gas ── */
export const ALPHA_B = 2.59e-13;   // cm³/s, recombination to all levels but the lowest, at 10,000 K
export const SIGMA_H = 6.3e-18;    // cm², chance of absorption at 13.6 eV
/** Strömgren radius in pc: photon rate q (1/s), hydrogen density n (1/cm³). */
export const stromgren = (q, n, alpha = ALPHA_B) => Math.cbrt((3 * q) / (4 * Math.PI * n * n * alpha)) / PC;
/** Mean free path in pc of a photon of energy e (in units of 13.6 eV) in neutral hydrogen; σ falls as 1/e³. */
export const freePath = (n, e = 1) => e ** 3 / (n * SIGMA_H) / PC;
/** Recombination time in years. */
export const recombination = (n, alpha = ALPHA_B) => 1 / (n * alpha) / YR;
/** Strömgren's own number for the width of the edge: a = 3 × free path / radius. */
export const sharpness = (q, n, e = 1) => (3 * freePath(n, e)) / stromgren(q, n);
/** Ionised share x from the balance (1 − x)/x² = k. */
export const share = (k) => (k < 1e-8 ? 1 - k : k > 1e8 ? 1 / Math.sqrt(k) : 2 / (1 + Math.sqrt(1 + 4 * k)));
/**
 * Strömgren's equations: with s = r/R and y the share of photons left,
 * (1 − x)/x² = a s²/y and dy/ds = −3 s² x². Midpoint steps in ln y, small where y drops fast.
 * Returns typed arrays s, x, y up to s = smax. `fine` scales the step (for tests).
 */
export function ionisation(a, smax = 1.35, fine = 1) {
  const s = [0], x = [1], y = [1], slope = (q, l) => { const yy = Math.exp(l), z = share((a * q * q) / yy); return (-3 * q * q * z * z) / yy; };
  let q = 0, l = 0;
  while (q < smax && l > -60 && s.length < 20000) {
    const d = slope(q, l), h = Math.min(0.01 * fine, (0.06 * fine) / Math.max(1e-9, -d), smax - q), mid = slope(q + h / 2, l + (d * h) / 2);
    q += h; l += mid * h; s.push(q); y.push(Math.exp(l)); x.push(share((a * q * q) / Math.exp(l)));
  }
  if (q < smax) { s.push(smax); x.push(0); y.push(0); }
  return { s: Float64Array.from(s), x: Float64Array.from(x), y: Float64Array.from(y) };
}
/** Linear reading of a table that rises in `at`. */
export function read(at, val, q) { let lo = 0, hi = at.length - 1; if (q <= at[0]) return val[0]; if (q >= at[hi]) return val[hi]; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (at[m] > q) hi = m; else lo = m; } const w = (q - at[lo]) / (at[hi] - at[lo]); return val[lo] + w * (val[hi] - val[lo]); }
/** Distance (in units of R) at which the ionised share falls through `level`; null if it does not inside the table. */
export function where(sol, level) { for (let i = 1; i < sol.s.length; i++) if (sol.x[i] < level) { const w = (sol.x[i - 1] - level) / (sol.x[i - 1] - sol.x[i]); return sol.s[i - 1] + w * (sol.s[i] - sol.s[i - 1]); } return null; }

/** The published test cloud: photon rate 1/s, density 1/cm³, sound speed inside in km/s, α in cm³/s. */
export const TEST = { q: 1e49, n: 5.21e-21 / MH, inside: 12.85, alpha: 2.7e-13, cloud: 2.87 };
TEST.R = stromgren(TEST.q, TEST.n, TEST.alpha); TEST.trec = recombination(TEST.n, TEST.alpha);
const KMS = (1e5 * YR * 1e6) / PC; // km/s in pc per million years
/** Radius (pc) while the ball fills with ions, gas at rest: t in years. */
export const filling = (t, R = TEST.R, trec = TEST.trec) => R * Math.cbrt(-Math.expm1(-t / trec));
/** Spitzer's formula: t in years after the filling. */
export const spitzer = (t, R = TEST.R, ci = TEST.inside) => R * (1 + (7 * ci * KMS * (t / 1e6)) / (4 * R)) ** (4 / 7);
/** Radius (pc) at which the pressures inside and outside are equal; co = sound speed of the cloud, km/s. */
export const stall = (co, R = TEST.R, ci = TEST.inside) => R * (ci / co) ** (4 / 3);
/** Expansion with the pressure of the cloud pushing back (their eq. 8, Raga's extension of Spitzer): dR/dt = ci [q^(3/4) − (co/ci)² q^(−3/4)], q = R0/R.
    RK4 in log time from 1 year. Returns t (years) and R (pc). */
export function expansion(co, tEnd = 3e6, n = 400) {
  const R0 = TEST.R, c = TEST.inside * KMS, back = (co / TEST.inside) ** 2, speed = (r) => { const q = (R0 / r) ** 0.75; return c * Math.max(0, q - back / q); };
  const t = new Float64Array(n + 1), R = new Float64Array(n + 1), step = Math.log(tEnd) / n; let r = R0; t[0] = 1; R[0] = r;
  for (let i = 1; i <= n; i++) { t[i] = Math.exp(i * step); const h = (t[i] - t[i - 1]) / 1e6, a = speed(r), b = speed(r + (h * a) / 2), d = speed(r + (h * b) / 2), e = speed(r + h * d); r += (h * (a + 2 * b + 2 * d + e)) / 6; R[i] = r; }
  return { t, R };
}
/** Photon rate (1/s) that keeps a shell between radii ri and ro (pc) at electron density n ionised. */
export const shellNeed = (ri, ro, n) => (4 / 3) * Math.PI * (ro ** 3 - ri ** 3) * PC ** 3 * n * n * ALPHA_B;
/** Mass of ionised gas in solar masses, with helium: 1.4 hydrogen masses per electron. */
export const shellMass = (ri, ro, n) => ((4 / 3) * Math.PI * (ro ** 3 - ri ** 3) * PC ** 3 * n * 1.4 * MH) / MSUN;
/** Length (pc) of the line of sight inside the shell, at distance b from the centre on the sky. */
export const chord = (b, ri, ro) => (b >= ro ? 0 : 2 * (Math.sqrt(ro * ro - b * b) - (b < ri ? Math.sqrt(ri * ri - b * b) : 0)));
export const ROSETTE = { ri: 7, ro: 19, n: 13.5 };
export { O_STARS };

/* ── 7.6 the wall ── */
export const WALL_E = 45.48;
/** Opacity rules κ = κ0 ρ^d T^b (cm²/g). The first is the H⁻ fit of Bell & Lin; the others are set equal to it at the photosphere of the same star at 2 solar radii. */
export const RULES = { fit: { d: 1 / 3, b: 10 }, steep: { d: 1, b: 9 }, kramers: { d: 1, b: -3.5 } };
const MU = 1.24, KAPPA0 = 1e-36;
/** Photosphere pressure (P κ = 2g/3) for mass m, radius r (solar), temperature T. */
function pressure(m, r, T, { d, b }, lnK0) { const g = (G * m * MSUN) / (r * RSUN) ** 2, gas = (MU * MH) / (KB * T); return Math.exp((Math.log((2 / 3) * g) - lnK0 - b * Math.log(T) - d * Math.log(gas)) / (1 + d)); }
/** Hayashi's number E for a star of mass m, radius r (solar) and surface temperature T. */
export function hayashiE(m, r, T, rule = 'fit', factor = 1) {
  const q = RULES[rule], lnK0 = lnKappa(m, rule) + Math.log(factor), P = pressure(m, r, T, q, lnK0);
  return (4 * Math.PI * G ** 1.5 * ((MU * MH) / KB) ** 2.5 * Math.sqrt(m * MSUN) * (r * RSUN) ** 1.5 * P) / T ** 2.5;
}
const pins = new Map();
function lnKappa(m, rule) {
  if (rule === 'fit') return Math.log(KAPPA0); const key = `${m}|${rule}`; if (pins.has(key)) return pins.get(key);
  const T = wall(m, 2, 'fit'), P = pressure(m, 2, T, RULES.fit, Math.log(KAPPA0)), rho = (P * MU * MH) / (KB * T), k = Math.log(KAPPA0) + Math.log(rho) / 3 + 10 * Math.log(T), q = RULES[rule], out = k - q.d * Math.log(rho) - q.b * Math.log(T); pins.set(key, out); return out;
}
/** Power of T in E: E ∝ T^p. */
export const steepness = (rule) => { const { d, b } = RULES[rule]; return -2.5 + (d - b) / (1 + d); };
/** Surface temperature (K) at which E = 45.48. E is a power of T, so one step is exact. */
export function wall(m, r = 2, rule = 'fit', factor = 1) { const T = 4000; return T * (WALL_E / hayashiE(m, r, T, rule, factor)) ** (1 / steepness(rule)); }
/** Slope d log L / d log T of the line, Infinity if it is exactly vertical. */
export const wallSlope = (rule) => { const { d } = RULES[rule], p = 1.5 - 2 / (1 + d); return Math.abs(p) < 1e-12 ? Infinity : 2 / (p / -steepness(rule)) + 4; };
export const logLOf = (r, T) => 2 * Math.log10(r) + 4 * Math.log10(T / 5772);
export const radiusOf = (logL, T) => 10 ** (logL / 2) * (5772 / T) ** 2;

/** Unpacked tracks: arrays of log age, log L, log T and convective share. */
export const STARS = TRACKS.map((s) => { const n = s.p.length / 4, get = (k) => Float64Array.from({ length: n }, (_, i) => s.p[4 * i + k]); return { m: s.m, rc: s.rc, back: s.back ?? null, ms: s.ms, end: s.end, x: s.x, la: get(0), L: get(1), T: get(2), c: get(3) }; });
export function at(star, age) { const la = Math.log10(age); return { L: read(star.la, star.L, la), T: read(star.la, star.T, la), c: read(star.la, star.c, la) }; }
/** Kelvin by which the surface warms between the first radiative core and the end of shrinking (highest value on the way); null without a core. */
export function swing(star) { if (!star.rc) return null; const T0 = 10 ** at(star, star.rc * 1e6).T; let top = 10 ** at(star, star.ms * 1e6).T; star.la.forEach((la, i) => { if (la > Math.log10(star.rc * 1e6) && la < Math.log10(star.ms * 1e6)) top = Math.max(top, 10 ** star.T[i]); }); return Math.max(0, top - T0); }
/** Temperatures (K) of the simple wall and of the full model at one million years, both at the radius r of the full model; E of the full model by the simple rule;
    want: factor on the opacity that puts the wall on the full model. E falls with T in every rule, so the hotter star always has the smaller E. */
export function against(star, rule = 'fit', factor = 1) { const o = at(star, 1e6), T = 10 ** o.T, r = radiusOf(o.L, T), wallT = wall(star.m, r, rule, factor); return { T, r, logL: o.L, wallT, E: hayashiE(star.m, r, T, rule, factor), want: factor * (T / wallT) ** (steepness(rule) * (1 + RULES[rule].d)) }; }
export const contractionUnit = (G * MSUN * MSUN) / (2 * RSUN * LSUN) / YR; // GM²/(2RL) for the Sun, years
/** Hayashi's clock, eq. 2: age = C/(1 − α) with C = GM²/(2RL) and L ∝ R^(−α). α = −3/2 in the paper on the vertical part, 1/2 on the radiative one. */
export const hayashiAge = (m, logL, T, alpha) => (contractionUnit * m * m) / radiusOf(logL, T) / 10 ** logL / (1 - alpha);
/** Fit of log L against log age between two ages. */
export function fallRate(star, from, to) { const xs = [], ys = []; for (let i = 0; i <= 60; i++) { const la = Math.log10(from) + (i / 60) * Math.log10(to / from); xs.push(la); ys.push(read(star.la, star.L, la)); } return line(xs, ys).slope; }

/* ── 7.7 lifetimes ── */
/** Ordinary least squares y = slope·x + cut, with the standard error of the slope and the scatter. */
export function line(xs, ys) { const n = xs.length; if (n < 3) return null; let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += xs[i] / n; my += ys[i] / n; } let a = 0, b = 0; for (let i = 0; i < n; i++) { a += (xs[i] - mx) ** 2; b += (xs[i] - mx) * (ys[i] - my); } const slope = b / a, cut = my - slope * mx; let e = 0; for (let i = 0; i < n; i++) e += (ys[i] - cut - slope * xs[i]) ** 2; const scatter = Math.sqrt(e / (n - 2)); return { n, slope, cut, scatter, se: scatter / Math.sqrt(a) }; }
export const PAIRS = Array.from({ length: BINARIES.length / 2 }, (_, i) => [Math.log10(BINARIES[2 * i]), BINARIES[2 * i + 1], BINARIES[2 * i]]);
/** Slope of log L on log M for the measured stars with lo < M ≤ hi. */
export const slopeIn = (lo, hi) => { const q = PAIRS.filter((p) => p[2] > lo && p[2] <= hi); return line(q.map((p) => p[0]), q.map((p) => p[1])); };
/** Slope of brightness and power k of the model lifetimes over one and the same range: the part of the window lo to hi that the table of lifetimes and the mean lines cover.
    null if that part is narrower than a factor of 1.3 or holds fewer than 8 stars. */
export function compare(lo, hi) { const a = Math.max(0.8, lo), b = Math.min(31, hi); if (b / a < 1.3) return null; const fit = slopeIn(a, b); return !fit || fit.n < 8 ? null : { a, b, fit, k: -Math.log(lifetime(b) / lifetime(a)) / Math.log(b / a) }; }
/** The rule of thumb: years. */
export const rule = (m, power = 2.5) => 1e10 * m ** -power;
/** Hydrogen-burning times: [mass, years]. Low masses from the SPOTS tracks where the hydrogen runs out, the rest from the Geneva table. */
export const SPOTS_LIFE = TRACKS.filter((s) => s.end).map((s) => [s.m, s.end * 1e9]);
export const GRID = GENEVA.map(([m, a, b]) => [m, a * 1e6, b * 1e6]).sort((p, q) => p[0] - q[0]);
/** Log-log reading of the Geneva table between 0.8 and 120 solar masses; null outside. */
export function lifetime(m, spin = false) { if (m < 0.8 || m > 120) return null; return 10 ** read(GRID.map((g) => Math.log10(g[0])), GRID.map((g) => Math.log10(g[spin ? 2 : 1])), Math.log10(m)); }
/** Local power k in life ∝ M^(−k) from the table, over a factor of 1.5 in mass centred on m. */
export function localPower(m, spin = false) { const w = Math.sqrt(1.5), a = Math.max(0.8, m / w), b = Math.min(120, m * w); return -Math.log(lifetime(b, spin) / lifetime(a, spin)) / Math.log(b / a); }
/** Measured mean luminosity (log10, solar) at mass m from the six lines of Eker et al.; null outside 0.179 to 31. */
export function meanL(m) { if (m < 0.179 || m > 31) return null; const q = EKER_MLR.find((s) => m <= s.hi) ?? EKER_MLR.at(-1); return q.a * Math.log10(m) + q.b; }
/** Share of the star's mass turned from hydrogen to helium if it shines at logL for t years; 0.7% of that mass becomes light. */
export const burnt = (m, logL, years) => (10 ** logL * LSUN * years * YR) / (0.007 * m * MSUN * C * C);
/** Age (billion years) at which the hydrogen at the centre is gone inside the model; 15, the end of the tables, if under 1% is left there; else null. */
export const gone = (star) => star.end ?? (star.x.at(-1) < 0.01 ? 15 : null);
/** Rough end of the hydrogen (years) by a straight line through the last 7.5 billion years of a track; null if it is gone inside the model. */
export function straight(star) { if (gone(star)) return null; const x = star.x, b = x[30], a = x[15]; return (15 + (7.5 * b) / (a - b)) * 1e9; }
export const NOW = 13.8e9; // age of the Universe, years
