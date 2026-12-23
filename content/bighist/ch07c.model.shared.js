// Models for BIGHIST 7.7-7.9. No DOM. Rates of the epidemic: Gani & Leach 2001. Carbon response: Joos et al. 2013.
import { COOK_BORAH, RECORDED, POTATO, TRADE, CO2, CO2_START, CO2_STEP, FILTERS } from './ch07c.data.shared.js';

/* ── 7.7 ── */
/** Share of the rise in mean ln population that a coefficient and a land share explain (Nunn & Qian 2009, Table 5). */
export const potatoEffect = (beta, suit = POTATO.suit) => { const effect = beta * suit, gap = POTATO.after - POTATO.before; return { effect, share: effect / gap, factor: Math.exp(effect), without: POTATO.after - effect }; };
/** 95% interval, and whether it leaves out zero. */
export const interval = (est, se) => { const lo = est - 1.96 * se, hi = est + 1.96 * se; return { lo, hi, t: est / se, clear: lo > 0 || hi < 0 }; };
/** People embarked up to the end of a year (thousands), spreading each century total evenly over its years. */
export const embarkedBy = (year) => TRADE.centuries.reduce((s, [a, b, n]) => s + (n * Math.min(b - a + 1, Math.max(0, year - a + 1))) / (b - a + 1), 0);
export const yearlyRate = ([a, b, n]) => (1000 * n) / (b - a + 1);

/* ── 7.8 ── */
export const SMALLPOX = { alpha: 0.0685, gamma: 0.116 }; // per day: latent 14.6 days, infectious 8.6 days
/** Share of all people infected when a fraction s0 is susceptible: the root of z = s0 (1 - exp(-R0 z)); 0 if R0 s0 <= 1. */
export function attack(R0, s0 = 1) {
  if (R0 * s0 <= 1) return 0;
  let lo = 0, hi = s0; for (let i = 0; i < 50; i++) { const z = (lo + hi) / 2; if (s0 * (1 - Math.exp(-R0 * z)) > z) lo = z; else hi = z; }
  return (lo + hi) / 2;
}
/** SEIR epidemic with a share `immune` at the start; fatality f of those infected die. Shares of the first population, one row per `every` days. */
export function seir({ R0, immune = 0, f = 0.3, days = 400, dt = 0.25, seed = 1e-4, alpha = SMALLPOX.alpha, gamma = SMALLPOX.gamma }) {
  let y = [1 - immune - seed, seed, 0, 0]; const F = ([S, E, I]) => { const n = R0 * gamma * S * I; return [-n, n - alpha * E, alpha * E - gamma * I, gamma * I]; }, add = (a, b, h) => a.map((v, i) => v + h * b[i]), rows = [], per = Math.round(1 / dt); let peak = [0, 0];
  for (let k = 0; k <= days * per; k++) {
    if (k % per === 0) rows.push({ t: k * dt, S: y[0], ill: y[1] + y[2], I: y[2], R: (1 - f) * y[3], D: f * y[3], immune }); if (y[2] > peak[0]) peak = [y[2], k * dt];
    const a = F(y), b = F(add(y, a, dt / 2)), c = F(add(y, b, dt / 2)), d = F(add(y, c, dt)); y = y.map((v, i) => v + (dt / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i]));
  }
  const before = rows.at(-1); return { rows, peak: peak[0], peakDay: peak[1], infected: 1 - immune - before.S, dead: before.D };
}
export const WAVE_R0 = 5, BIRTHS = 0.045, FIRST = 1518, MID = 1595, LAST = 1605; // Zambardino’s range is for 1595, Cook & Borah’s last figure for 1605
const ATTACK = Array.from({ length: 401 }, (_, i) => attack(WAVE_R0, i / 400)); // attack rate by susceptible share, for quick maps
const hit = (s) => { const u = Math.min(400, Math.max(0, s * 400)), i = Math.min(399, Math.floor(u)); return ATTACK[i] + (u - i) * (ATTACK[i + 1] - ATTACK[i]); };
/** Dates and names of the epidemics of a scenario: the recorded ones, one disease returning, or a new disease each time. */
export function schedule(kind, gap = 15) {
  if (kind === 'record') return RECORDED.map(([y, k, name]) => [y, k, name]);
  const out = []; for (let y = 1520, i = 0; y <= LAST; y += gap, i++) out.push([y, kind === 'same' ? 'a' : `n${i}`, '']); return out;
}
/**
 * A population through a series of epidemics. Between them it changes at rate g (a year); births (BIRTHS a year) are susceptible to all.
 * Survivors of a disease stay immune to it. Returns the path as shares of the population of 1518, the share infected in each epidemic,
 * and the share left in MID and in LAST (after an epidemic of that same year).
 */
export function waves(list, f, g) {
  let P = 1, t = FIRST, mid = null; const at = () => { mid ??= P * Math.exp(g * (MID - t)); }, M = {}, path = [[t, 1]], hits = [], move = (to) => { const T = to - t; P *= Math.exp(g * T); for (const k in M) M[k] *= Math.exp(-BIRTHS * T); t = to; }; // M: immune share of the living; births dilute it
  for (const [year, key, name] of list) { if (year > MID) at(); move(year); path.push([year, P]); const m = M[key] ?? 0, z = hit(1 - m), dead = f * z; M[key] = (m + (1 - f) * z) / (1 - dead); P *= 1 - dead; path.push([year, P]); hits.push({ year, name, infected: z, dead }); }
  at(); move(LAST); path.push([LAST, P]); return { path, hits, mid, left: P };
}
export const RECORD_LEFT = COOK_BORAH.at(-1)[1] / COOK_BORAH[0][1];
/** Fatality needed for `target` of the people to be left (when: 'mid' = 1595, 'left' = 1605), with growth g between epidemics; null if even 100% is not enough. */
export function fatalityFor(list, g, target, when = 'left') { if (waves(list, 0.999, g)[when] > target) return null; let lo = 0, hi = 0.999; if (waves(list, 0, g)[when] <= target) return 0; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (waves(list, m, g)[when] > target) lo = m; else hi = m; } return (lo + hi) / 2; }
/** Loss in % from a starting number to an end number. */
export const loss = (start, end) => 100 * (1 - end / start);

/* ── 7.9 ── */
export const PGC_PER_PPM = 2.12;
/** Share of a pulse of CO2 still in the air after t years (Joos et al. 2013, Table 5; fitted for a present-day background). */
export const airborne = (t) => 0.2173 + 0.224 * Math.exp(-t / 394.4) + 0.2824 * Math.exp(-t / 36.54) + 0.2763 * Math.exp(-t / 4.304);
const IRF = Float64Array.from({ length: 400 }, (_, i) => airborne(i + 0.5));
/** Share of the hundred-year uptake that regrowing land takes up in its year `age` (Koch et al.: 20 years at full rate, 80 at 8%). */
export const regrowth = (age) => (age < 0 || age >= 100 ? 0 : age < 20 ? 1 / 26.4 : 0.08 / 26.4);
/**
 * People to carbon to air. dead: millions; ha: hectares a person; tc: tonnes of carbon a hectare gains in 100 years; ramp: years over which land falls idle from `start`.
 * Yearly rows: uptake (PgC a year), cum (PgC), naive and air (fall of CO2 in ppm without and with the answer of ocean and other land).
 */
export function carbon({ dead, ha, tc, ramp, start = 1520, end = 1720 }) {
  const area = dead * ha, total = (area * tc) / 1000, n = end - start, up = new Float64Array(n + 1), rows = [{ year: start, uptake: 0, cum: 0, naive: 0, air: 0 }]; let cum = 0; // Mha × t/ha = Mt; /1000 = PgC
  for (let i = 0; i < n; i++) { let u = 0; for (let j = 0; j < ramp && j <= i; j++) u += regrowth(i - j); up[i] = (u * total) / ramp; cum += up[i]; let air = 0; for (let j = 0; j <= i; j++) air += up[j] * IRF[i - j]; rows.push({ year: start + i + 1, uptake: up[i], cum, naive: cum / PGC_PER_PPM, air: air / PGC_PER_PPM }); }
  return { area, total, rows, at: (y) => rows[Math.max(0, Math.min(n, y - start))], mean: (a, b) => { let s = 0; for (let y = a; y < b; y++) s += up[y - start]; return s / (b - a); } };
}
/** Land uptake from cooling: dT (K) times gamma (PgC per K), and what plants lose because CO2 fell, both spread over a century (PgC a year). */
export const cooling = (dT, gamma) => (dT * gamma) / 100;
export const CO2_LOSS = 0.068; // 6.8 PgC over the 1500s (Koch et al. 2019, §7.3)
const read = (key, t) => { const a = CO2[key], u = Math.min(a.length - 1, Math.max(0, (t - CO2_START) / CO2_STEP)), i = Math.min(a.length - 2, Math.floor(u)); return a[i] === null || a[i + 1] === null ? null : a[i] + (u - i) * (a[i + 1] - a[i]); };
export const co2 = read;
export const LAW_SPREAD = 8; // years, full width at half height of the gas ages in one Law Dome layer (King et al. 2024)
const bins = (key) => { const w = FILTERS[key], s = w.reduce((a, b) => a + b, 0), mean = w.reduce((a, b, i) => a + 2 * i * b, 0) / s; return { w: w.map((x) => x / s), mean }; };
export const AGES = { wais: bins('wais'), sky: bins('sky') };
/** Law Dome seen through the Skytrain spread of ages, stretched about its mean to the given width (years, full width at half height). 27 = Skytrain itself. */
export function smoothed(width) {
  const { w, mean } = AGES.sky, k = width / 27; return (t) => (width === 0 ? read('law', t) : w.reduce((s, x, i) => s + x * read('law', t + (mean - 2 * i) * k), 0));
}
/** Depth and shape of the fall in a series f between two years: highest value before, lowest value, and the rise in the 50 years after the lowest. */
export function dip(f, a = 1500, b = 1700, after = 50) {
  let lo = [a, Infinity], hi = [a, -Infinity]; for (let t = a; t <= b; t += 2) { const y = f(t); if (y !== null && y < lo[1]) lo = [t, y]; } for (let t = a; t <= lo[0]; t += 2) { const y = f(t); if (y !== null && y > hi[1]) hi = [t, y]; }
  const next = f(lo[0] + after); return { high: hi, low: lo, fall: hi[1] - lo[1], years: lo[0] - hi[0], rebound: next === null ? null : next - lo[1] };
}
