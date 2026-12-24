// Models for PCHEM 7.11, 7.17 and 7.18: ammonia at rest and on a catalyst, the note's systems, the circulating loop. T in K, P in atm unless said otherwise.
import { CP700, DHF700, ESTER, LOG_KF } from './ch07e.data.shared.js';

export const R = 8.314462618, LN10 = Math.LN10, ATM = 1.01325, C0 = 273.15;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
/** Root of an increasing function on [a, b]. */
export function root(f, a, b, n = 60) { for (let i = 0; i < n; i++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } return (a + b) / 2; }

/** log10 Kf by a straight line in 1/T between table rows; outside the table the last piece is prolonged. */
export function logKf(sp, T) { const t = LOG_KF[sp]; let i = t.findIndex((r) => r[0] >= T); i = clamp(i < 0 ? t.length - 1 : i, 1, t.length - 1); const [a, x] = t[i - 1], [b, y] = t[i], w = (1 / T - 1 / a) / (1 / b - 1 / a); return x + w * (y - x); }

/* ── ammonia at rest ── */
const ROOT_A = [1.3445, 0.1975, 2.393].map(Math.sqrt); // N2, H2, NH3: Beattie-Bridgeman A, atm L²/mol²
/** Gas with ammonia share y, inert share g, the rest 1 N2 to 3 H2. */
export const gas = (y, g = 0) => [(1 - y - g) / 4, (3 * (1 - y - g)) / 4, y];
/** Kp of ½N2 + 3⁄2H2 = NH3 in 1/atm: ideal (JANAF) or with the Gillespie-Beattie correction, as quoted by Mansson and Andresen 1986, eqs 8 and 9. */
export const kIdeal = (T) => 10 ** logKf('NH3', T) * ATM; // JANAF is for 1 bar
export function kReal(T, P, x) { const s = x[0] * ROOT_A[0] + x[1] * ROOT_A[1] + x[2] * ROOT_A[2], T2 = T * T; return 10 ** (-2.691122 * Math.log10(T) - 5.519265e-5 * T + 2.6899 + 1.848863e-7 * T2 + 2001.6 / T + (0.1191849 / T + 25122730 / (T2 * T2) + (38.76816 * s + 64.49429 * s * s) / T2) * P); }
const quotient = (x, P) => x[2] / (Math.sqrt(x[0]) * x[1] ** 1.5 * P);
/** Share of ammonia at rest. */
export function rest(T, P, { ideal = false, inert = 0 } = {}) { const k = ideal ? kIdeal(T) : 0; return root((y) => { const x = gas(y, inert); return quotient(x, P) / (ideal ? k : kReal(T, P, x)) - 1; }, 0, 1 - inert); }
/** Temperature (K) at which the ideal gas at pressure P has the share y at rest, 298 K to 1,300 K; NaN outside. */
export function sameAt(y, P) { const lo = 298.15, hi = 1300; if (rest(lo, P, { ideal: true }) < y || rest(hi, P, { ideal: true }) > y) return NaN; return root((T) => y - rest(T, P, { ideal: true }), lo, hi, 45); }

/* ── ammonia on iron: a model of the rate ── */
export const ALPHA = 0.654, K0 = 6.5e13, EA = 159400; // ChemCatChem 2024, e202400890: kmol/(m³ h) and J/mol
/** kmol NH3 made per m³ of catalyst and hour; pressures in atm stand in for activities. */
export function rate(T, P, y, act = 1) { const x = gas(y), k = act * K0 * Math.exp(-EA / (R * T)), K = kReal(T, P, x), h = (x[1] * P) ** 3 / (y * P) ** 2; return 2 * k * (K * K * x[0] * P * h ** ALPHA - h ** (ALPHA - 1)); }
/** Moles of NH3 per mole of gas counted as elements (n), from the share y, and back. */
export const amount = (y) => y / (1 + y), share = (n) => n / (1 - n);
/** Share of ammonia at the end of a bed held at T. sv: m³ of gas (0 °C, 1 atm, counted as elements) per m³ of catalyst and hour. */
export function outlet(T, P, sv, act = 1, y0 = 0.02, n = 240) {
  const goal = rest(T, P), a = amount(y0), b = amount(goal), tau = 22.414 / sv; let v = 0, last = 1 / rate(T, P, y0, act), y = y0; if (Math.abs(b - a) < 1e-9) return goal;
  for (let i = 1; i < n; i++) { const z = share(a + ((b - a) * i) / n), r = 1 / rate(T, P, z, act), d = (((last + r) / 2) * (b - a)) / n; if (v + d >= tau) return y + (z - y) * (tau - v) / d; v += d; last = r; y = z; } return y;
}
/** Temperature rise per mole of NH3 made per mole of elements put in, for a bed without cooling; heat and heat capacities at 700 K, ideal gas. */
export const heatPer = (n) => -DHF700 / ((1 - 2 * n) * (0.25 * CP700.N2 + 0.75 * CP700.H2) + n * CP700.NH3);
/** Beds in a row with equal amounts of catalyst; each keeps its own heat, and between beds the gas is cooled to the inlet temperature (K). */
export function beds(Tin, P, sv, count, act = 1, y0 = 0.02, steps = 400) {
  const tau = 22.414 / sv / count, out = []; let n = amount(y0);
  for (let j = 0; j < count; j++) { let T = Tin, v = 0; const path = [[0, T, share(n)]];
    const f = (nn, TT) => rate(TT, P, share(nn), act);
    for (let i = 0; i < steps * 20 && v < tau - 1e-15; i++) { const r = f(n, T); if (Math.abs(r) < 1e-7) break;
      let h = Math.min(tau - v, tau / steps, 0.0007 / Math.abs(r)); const nm = n + (r * h) / 2, Tm = T + (heatPer(n) * r * h) / 2, rm = f(nm, Tm);
      if (rm * r < 0 || Math.abs(rm - r) > 0.5 * Math.abs(r)) { h /= 8; const q = f(n + (r * h) / 2, T + (heatPer(n) * r * h) / 2); const dn = q * h; T += heatPer(n) * dn; n += dn; } else { const dn = rm * h; T += heatPer(nm) * dn; n += dn; } v += h; path.push([v / tau, T, share(n)]); }
    path.push([1, T, share(n)]); out.push(path); }
  return out;
}

/* ── the note of 1884 ── */
/** T in K, p in bar. share: part changed; edge: pressure at which a change without a mixture is complete. */
export const split = (K, p) => root((a) => (a / (1 - a)) * Math.sqrt((a * p) / (2 + a)) - K, 0, 1, 70); // CO2 = CO + ½O2
export const SYSTEMS = {
  co2: { kind: 'gas', T: [900, 3000], start: 2600, logK: (T) => logKf('CO', T) - logKf('CO2', T), share: (T, p) => split(10 ** SYSTEMS.co2.logK(T), p) },
  hi: { kind: 'gas', T: [500, 1300], start: 700, logK: (T) => -2 * logKf('HI', T), share: (T) => { const s = 2 * 10 ** (SYSTEMS.hi.logK(T) / 2); return s / (1 + s); } },
  chalk: { kind: 'all', T: [800, 1300], start: 1150, logK: (T) => logKf('LIME', T) + logKf('CO2', T) - logKf('CALCITE', T) },
  water: { kind: 'all', T: [275, 460], start: 360, logK: (T) => logKf('STEAM', T) - logKf('WATER', T) },
};
for (const s of [SYSTEMS.chalk, SYSTEMS.water]) { s.edge = (T) => 10 ** s.logK(T); s.at = (p) => root((T) => s.logK(T) - Math.log10(p), s.T[0], s.T[1]); s.share = (T, p) => (p < s.edge(T) ? 1 : 0); }
/** Heat taken up, J/mol, from two rows of ln K. */
export const heatOf = (key, T, d = 40) => (R * LN10 * (SYSTEMS[key].logK(T + d) - SYSTEMS[key].logK(T - d))) / (1 / (T - d) - 1 / (T + d));
const esterK = (pct) => (pct / (100 - pct)) ** 2;
export const ESTER_HEAT = (R * Math.log(esterK(ESTER[1][1]) / esterK(ESTER[0][1]))) / (1 / ESTER[0][0] - 1 / ESTER[1][0]);
/** Reactions in the plane (heat taken up ÷ RT, gas molecules made). Each written so that the first letter is the start. */
export const PLANE = [
  { key: 'water', T: 373, a: heatOf('water', 373, 25) / (R * 373), g: 1 }, { key: 'chalk', T: 1160, a: heatOf('chalk', 1100, 90) / (R * 1160), g: 1 },
  { key: 'co2', T: 2600, a: heatOf('co2', 2600, 90) / (R * 2600), g: 0.5 }, { key: 'hi', T: 700, a: heatOf('hi', 700, 90) / (R * 700), g: 0 }, { key: 'ester', T: 298, a: ESTER_HEAT / (R * 298), g: 0 },
  { key: 'nh3', T: 700, a: (-2 * DHF700) / (R * 700), g: 2 }, { key: 'carbon', T: 1000, a: -111983 / (R * 1000), g: 0.5 },
];
/** ln(K/Q) just after both causes: temperature times (1+h), pressure times c, composition unchanged. Heat of reaction taken as constant. */
export const push = (s, h, c) => (s.a * h) / (1 + h) - s.g * Math.log(c);
/** Split CO2, chilled from T1 to T2 at 1 bar without reacting, then a part w of the change allowed. Free energy above rest and heat given off so far, kJ per mole of CO2. */
export function gCO2(T, a) { const n = [1 - a, a, a / 2], N = 1 + a / 2, mu0 = [0, -SYSTEMS.co2.logK(T) * LN10, 0]; return (R * T * (a * mu0[1] + n.reduce((s, x) => s + (x > 0 ? x * Math.log(x / N) : 0), 0))) / 1000; }
export function chill(T1, T2, w) { const a1 = SYSTEMS.co2.share(T1, 1), a2 = SYSTEMS.co2.share(T2, 1), a = w === 1 ? a2 : a1 + w * (a2 - a1); return { a1, a2, a, g: gCO2(T2, a) - gCO2(T2, a2), g1: gCO2(T2, a1) - gCO2(T2, a2), heat: (a1 - a) * 283 }; }

/* ── the circulating loop ── */
/** Vapour pressure of ammonia, atm, 240 K to 371 K: Stull 1947, as given in the NIST Chemistry WebBook. */
export const vapour = (T) => 10 ** (4.86886 - 1113.928 / (T - 10.409)) / ATM;
/** The loop at steady pressure. Elements and argon come in as fresh gas; near: part of the way to rest reached in one pass; cold: cooler in K; ar: argon share of the fresh gas; vent: part of the circulating gas let out per round.
 *  One mole of gas is kept in the loop. Rows: NH3 made and caught (moles), its share before and after the converter, argon share g before the pass; elements bought, lost and inside, in moles of N2 + H2. */
export function loop({ T, P, near, cold, ar = 0, vent = 0, passes = 60 }) {
  const left = Math.min(1, vapour(cold) / P), rows = []; let el = 1 - ar, inert = ar, nh3 = 0, caught = 0, fresh = 1 - ar, lost = 0; // el: moles counted as N2 + H2
  for (let i = 1; i <= passes; i++) {
    const g = inert / (el + inert + nh3), yin = nh3 / (el + inert + nh3);
    // rest state of this gas: x moles of NH3 formed from 2x of elements
    const total = (x) => el - 2 * x + inert + nh3 + x, y = (x) => (nh3 + x) / total(x);
    const xe = root((x) => { const N = total(x), q = [(el - 2 * x) / (4 * N), (3 * (el - 2 * x)) / (4 * N), y(x)]; return quotient(q, P) / kReal(T, P, q) - 1; }, -nh3 * 0.999999, el / 2 * 0.999999, 44);
    const x = near * xe; el -= 2 * x; nh3 += x; const out = nh3 / (el + inert + nh3);
    const dry = el + inert, keep = out > left ? (left * dry) / (1 - left) : nh3, got = nh3 - keep; nh3 = keep; caught += got;
    lost += vent * (el + 2 * nh3); el *= 1 - vent; inert *= 1 - vent; nh3 *= 1 - vent; // lost: moles of elements, free or in NH3
    // fresh gas brings the amount of gas back to one mole
    const add = Math.max(0, 1 - (el + inert + nh3)); el += add * (1 - ar); inert += add * ar; fresh += add * (1 - ar); rows.push({ i, yin, out, made: x, got, caught, g, fresh, lost, inside: el + 2 * nh3 });
  }
  return { rows, left };
}
/** One charge of gas without fresh supply, pressure held: part turned into liquid ammonia after each pass. */
export function charge({ T, P, near, cold, passes = 40 }) {
  const left = Math.min(1, vapour(cold) / P); let el = 1, nh3 = 0, caught = 0; const rows = [];
  const goal = rest(T, P);
  for (let i = 1; i <= passes; i++) { const n0 = nh3 / (el + 2 * nh3), ne = goal / (1 + goal), n = n0 + near * (ne - n0), E = el + 2 * nh3; nh3 = n * E; el = E - 2 * nh3; const out = nh3 / (el + nh3), keep = out > left ? (left * el) / (1 - left) : nh3; caught += nh3 - keep; nh3 = keep; rows.push({ i, out, caught: 2 * caught, y0: n0 / (1 - n0) }); }
  return { rows, left, goal };
}
