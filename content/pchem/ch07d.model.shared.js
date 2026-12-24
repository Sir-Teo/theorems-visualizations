// Models for PCHEM 7.12 to 7.15: one acid with water, buffers, titration, silver chloride. Ideal solutions unless a function says otherwise.
// Table values are a few cited facts: Goldberg, Kishore & Lennen 2002 (pK), Marshall & Franck 1981 (Kw), Clark 1922 (indicators),
// Forbes & Cole 1921 (solubility), constants for silver chloride from the USGS files wateq4f.dat and minteq.v4.dat.
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(i === n ? b : a + ((b - a) * i) / n));
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const log10 = Math.log10, LN10 = Math.LN10, PKA = 4.756, KW = 1e-14, STRONG = Infinity;
/** The share of an acid that has given its proton away, at hydrogen-ion concentration h. */
export const ionised = (Ka, h) => (Ka === STRONG ? 1 : Ka / (Ka + h));

/** Charge balance. `extra` = strong-base cations minus strong-acid anions (mol/L), C mol/L of an acid in all forms:
 *  h + extra = Kw/h + C·ionised. The left side minus the right rises with h, so there is exactly one root; it is found by halving in pH. */
export function solve(extra, C, Ka, Kw = KW) {
  let lo = -2, hi = 20;
  for (let i = 0; i < 70; i++) { const p = (lo + hi) / 2, h = 10 ** -p; if (h + extra - Kw / h - C * ionised(Ka, h) > 0) lo = p; else hi = p; }
  const pH = (lo + hi) / 2, h = 10 ** -pH; return { pH, h, oh: Kw / h, a: ionised(Ka, h) };
}

/* 7.12 */
export const dilute = (c, Ka, water = true) => solve(0, c, Ka, water ? KW : 0);
export const HARNED = [4.781, 4.77, 4.762, 4.758, 4.756, 4.756, 4.757, 4.762, 4.769, 4.777, 4.787, 4.799, 4.812].map((pK, i) => [5 * i, pK]); // °C, pK
const R = 8.314462618, T0 = 298.15, ZERO = 273.15;
/** pK of acetic acid from the values at 25 °C; dCp = 0 gives the straight van 't Hoff line. */
export const pKat = (t, dH = -410, dCp = -142) => { const T = t + ZERO; return PKA - (-(dH / R) * (1 / T - 1 / T0) + (dCp / R) * (T0 / T - 1 + Math.log(T / T0))) / LN10; };
/** Density of water in g/cm3 near 1 bar: a parabola through 0, 25 and 60 °C values is not enough; this is Kell's rational form. */
export const density = (t) => (999.83952 + 16.945176 * t - 7.9870401e-3 * t ** 2 - 46.170461e-6 * t ** 3 + 105.56302e-9 * t ** 4 - 280.54253e-12 * t ** 5) / (1 + 16.87985e-3 * t) / 1000;
export const pKwAt = (t) => { const T = t + ZERO; return -(-4.098 - 3245.2 / T + 2.2362e5 / T ** 2 - 3.984e7 / T ** 3 + (13.957 - 1262.3 / T + 8.5641e5 / T ** 2) * log10(density(t))); };
export const warm = (t, c) => ({ ...solve(0, c, 10 ** -pKat(t), 10 ** -pKwAt(t)), neutral: pKwAt(t) / 2 });

/* 7.13 */
/** n mol/L of strong acid (negative: strong base) put into a buffer made of ca acid and cb salt. */
export const buffer = (ca, cb, n, Ka) => solve(cb - n, ca + cb, Ka);
export const formula = (ca, cb, n, pKa) => (cb - n > 0 && ca + n > 0 ? pKa + log10((cb - n) / (ca + n)) : null);
export const capacity = (h, C, Ka) => LN10 * (h + KW / h + (C * Ka * h) / (Ka + h) ** 2);
/** A buffer of total C set to pH `at`, then given n mol/L of strong acid: how far does the pH fall? */
export function fall(at, C, pKa, n) { const h = 10 ** -at, Ka = 10 ** -pKa, extra = KW / h - h + C * ionised(Ka, h); return at - solve(extra - n, C, Ka).pH; }
export function bestPKa(at, C, n) { const g = (5 ** 0.5 - 1) / 2; let a = at - 2, b = at + 2; for (let i = 0; i < 60; i++) { const p = b - g * (b - a), q = a + g * (b - a); if (fall(at, C, p, n) < fall(at, C, q, n)) b = q; else a = p; } return (a + b) / 2; }
export const ACIDS = [['acetic acid', 4.756], ['carbonic acid', 6.351], ['dihydrogen phosphate', 7.198], ['ammonium', 9.245]];

/* 7.14: 25 mL of acid of concentration ca, base cb, volumes in mL */
export const VA = 25;
export const titrate = (V, ca, cb, Ka) => solve((cb * V) / (VA + V), (ca * VA) / (VA + V), Ka);
/** The volume of base that brings the flask to a given pH; negative when the acid alone is already above it, Infinity when the base cannot reach it. */
export function volumeAt(pH, ca, cb, Ka) { const h = 10 ** -pH, d = h - KW / h; return cb + d <= 0 ? Infinity : (VA * (ca * ionised(Ka, h) - d)) / (cb + d); }
/** name, first and last pH of the change, colours below and above. */
export const INDICATORS = [['thymol blue, first change', 1.2, 2.8, 'red', 'gold'], ['bromphenol blue', 3, 4.6, 'gold', 'blue'], ['methyl orange', 3.1, 4.4, 'red', 'gold'], ['methyl red', 4.4, 6, 'red', 'gold'], ['bromcresol purple', 5.4, 7, 'gold', 'purple'], ['bromthymol blue', 6, 7.6, 'gold', 'blue'], ['phenol red', 6.6, 8.2, 'gold', 'red'], ['cresol red', 7.2, 8.8, 'gold', 'red'], ['thymol blue, second change', 8.2, 9.8, 'gold', 'blue'], ['phenolphthalein', 8.3, 10, null, 'pink']];
export const UNKNOWN = { A: { ca: 0.0832, pKa: 4.85 }, B: { ca: 0.052, pKa: 2.2 }, C: { ca: 0.0716, pKa: 9.1 } }, BASE = 0.1, STEP = 0.5;
/** Invented meter readings: exact pH plus an error of up to 0.02, written with two decimals. */
export function readings(key) { const u = UNKNOWN[key]; let x = key.charCodeAt(0) * 7919; const r = () => (x = (x * 48271) % 2147483647) / 2147483647; return seq(0, 40, 40 / STEP, (V) => [V, Math.round(100 * (titrate(V, u.ca, BASE, 10 ** -u.pKa).pH + 0.02 * (2 * r() - 1))) / 100]); }
export const slopes = (rows) => rows.slice(1).map(([V, p], i) => [(V + rows[i][0]) / 2, (p - rows[i][1]) / (V - rows[i][0])]);
export const readAt = (rows, V) => { const i = clamp(Math.floor(V / STEP), 0, rows.length - 2), f = V / STEP - i; return rows[i][1] * (1 - f) + rows[i + 1][1] * f; };
/** pKa from one reading with the exact balance, when the end point Ve gives the amount of acid. */
export function pKaFrom(pH, V, Ve) { const h = 10 ** -pH, d = h - KW / h, t = VA + V, A = (BASE * V) / t + d, HA = (BASE * Ve) / t - A; return A > 0 && HA > 0 ? pH - log10(A / HA) : null; }

/* 7.15, mol/L */
export const KSP = 10 ** -9.75;
export const CONSTANTS = { wateq4f: [3.27, 5.27, 5.29, 5.51], minteq: [3.31, 5.25, 5.2, 5.51] };
export const AUTHORS = 6.3e-7; // Forbes and Cole's constant for "dissolved molecules + colloidal + precipitated"
export const FORBES = [[3.86, 0.00072], [9.24, 0.00091], [17.58, 0.00131], [36.54, 0.00189], [88.44, 0.00361], [355.6, 0.0174], [511.2, 0.028], [974.7, 0.0806]].map(([c, s]) => [c / 1000, s / 1000]);
/** Davies: log10 of the activity coefficient of an ion of charge 1 at ionic strength I. */
export const davies = (I) => -0.509 * (Math.sqrt(I) / (1 + Math.sqrt(I)) - 0.3 * I);
/** Silver in each form at free chloride c over solid AgCl: [Ag+, AgCl, AgCl2-, AgCl3 2-, AgCl4 3-]. law: ksp, aq, all, authors. I: ionic strength for activity corrections (0 = ideal). */
export function forms(c, law = 'all', set = 'wateq4f', I = 0) {
  const b = CONSTANTS[set].map((k) => 10 ** k), g = I ? 10 ** davies(I) : 1, on = law === 'all' || law === 'authors';
  return [KSP / (c * g * g), law === 'ksp' ? 0 : law === 'authors' ? AUTHORS : KSP * b[0], on ? KSP * b[1] * c : 0, on ? (KSP * b[2] * c * c) / g ** 2 : 0, on ? (KSP * b[3] * c ** 3) / g ** 6 : 0];
}
export const sum = (a) => a.reduce((s, x) => s + x, 0);
/** NaCl at x mol/L over solid AgCl. The solid gives as much chloride (all forms) as silver, which fixes the free chloride c. */
export function dissolve(x, law = 'all', set = 'wateq4f', active = false) {
  const I = active ? x : 0; let lo = -9, hi = 1;
  for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2, c = 10 ** m, f = forms(c, law, set, I); if (c + f[1] + 2 * f[2] + 3 * f[3] + 4 * f[4] - x - sum(f) > 0) hi = m; else lo = m; }
  const c = 10 ** ((lo + hi) / 2), f = forms(c, law, set, I); return { c, f, S: sum(f) };
}
export function least(law = 'all', set = 'wateq4f') { let best = [0, 1]; for (let e = -4; e <= -1; e += 0.002) { const S = dissolve(10 ** e, law, set).S; if (S < best[1]) best = [10 ** e, S]; } return best; }
/** Mixed silver and chloride (mol/L in the mixture), simple law: how much falls out as solid? */
export function mix(ag, cl) { const Q = ag * cl; if (Q <= KSP) return { Q, solid: 0, ag, cl }; const s = ag + cl, solid = (s - Math.sqrt((ag - cl) ** 2 + 4 * KSP)) / 2; return { Q, solid, ag: ag - solid, cl: cl - solid }; }
