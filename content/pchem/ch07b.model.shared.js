// Models for PCHEM 7.4, 7.5, 7.7 and 7.8: ideal-gas equilibria. Pressures in bar, volumes in litres, amounts in mol, energies in J.
import { BAROMETER, CP, D0, DH, LOG_KF } from './ch07b.data.shared.js';

export const R = 8.31446261815324, RB = R / 100, LN10 = Math.LN10, ATM = 1.01325; // RB in L bar/(K mol)
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

/** Reactions: species and stoichiometric numbers, and the stoichiometric starting mixture. */
export const RX = {
  n2o4: { sp: ['N2O4', 'NO2'], nu: [-1, 2], start: [1, 0] },
  nh3: { sp: ['N2', 'H2', 'NH3'], nu: [-1, -3, 2], start: [1, 3, 0] },
  half: { sp: ['N2', 'H2', 'NH3'], nu: [-0.5, -1.5, 1], start: [0.5, 1.5, 0] },
  shift: { sp: ['CO', 'H2O', 'CO2', 'H2'], nu: [-1, -1, 1, 1], start: [1, 1, 0, 0] },
};
export const total = (a) => a.reduce((s, x) => s + x, 0);
/** ln Kf from the table: straight lines in 1/T between the rows. */
function lnKf(sp, T) { const t = LOG_KF[sp]; if (!t) return 0; let i = 0; while (i < t.length - 2 && T > t[i + 1][0]) i++; const [a, u] = t[i], [b, w] = t[i + 1]; return LN10 * (u + ((w - u) * (1 / T - 1 / a)) / (1 / b - 1 / a)); }
/** ln K at temperature T for gases referred to the standard pressure p0 (bar). */
export const lnK = (rx, T, p0 = 1) => { const { sp, nu } = RX[rx]; return total(nu.map((n, i) => n * lnKf(sp[i], T))) - total(nu) * Math.log(p0); };
/** Standard pressure that is the same state as the standard concentration c0 (mol/L) at T. */
export const asPressure = (T, c0 = 1) => c0 * RB * T;

/** Extent at rest from amounts n (inert gas: extra). hold: {p} or {V}. lnk refers to the standard pressure p0. Bisection on ln Q − ln K, which rises with the extent. */
export function settle({ nu, n, lnk, T, p, V, p0 = 1, inert = 0 }) {
  const dn = total(nu), nt = total(n) + inert;
  const f = (e) => { let s = -lnk; for (let i = 0; i < n.length; i++) s += nu[i] * Math.log(n[i] + nu[i] * e); return dn ? s + dn * (V ? Math.log((RB * T) / (V * p0)) : Math.log(p / (p0 * (nt + dn * e)))) : s; };
  let lo = -Infinity, hi = Infinity; nu.forEach((v, i) => { if (v > 0) lo = Math.max(lo, -n[i] / v); else hi = Math.min(hi, -n[i] / v); });
  for (let k = 0; k < 90; k++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
  const e = (lo + hi) / 2, m = n.map((x, i) => x + nu[i] * e), N = nt + dn * e;
  return V ? { e, n: m, V, p: (N * RB * T) / V } : { e, n: m, p, V: (N * RB * T) / p };
}

/* ── 7.4 ── */
/** N2O4 = 2 NO2 in a closed vessel with rates k·pA and k·pB²/K (the picture of 1879); t in units of 1/k. Exact solution. */
export function relax(a, b, K, t) { const s = 2 * a + b, q = Math.sqrt(1 + (8 * s) / K), hi = (2 * s) / (1 + q), lo = (-K * (1 + q)) / 4, z = ((b - hi) / (b - lo)) * Math.exp(-q * t), y = (hi - lo * z) / (1 - z); return [(s - y) / 2, y]; }
/** Guldberg and Waage's equation (4): amount converted from Q of K2CO3 and Q1 of K2SO4, ratio k = k'/k. */
export const converted = (Q, Q1, k) => Math.max(0, (Q - k * Q1) / (1 + k));
export const rms = (d) => Math.sqrt(total(d.map((x) => x * x)) / d.length);

/* ── 7.5 ── */
/** One flask of 1867: density → degree of dissociation → Kp and Kc, with the range from the last printed digit and the barometer. */
export function fromDensity([c, D]) {
  const T = c + 273.15, one = (d, P) => { const a = D0 / d - 1; return { a, Kp: a < 1 ? (4 * a * a * P) / (1 - a * a) : Infinity }; }, mid = one(D, (BAROMETER[0] + BAROMETER[1]) / 2);
  return { c, D, T, a: mid.a, Kp: mid.Kp, low: one(D + 0.005, BAROMETER[0]).Kp, high: one(D - 0.005, BAROMETER[1]).Kp, factor: asPressure(T) };
}
/** Degree of dissociation of N2O4 at pressure P. */
export const alpha = (T, P) => { const K = Math.exp(lnK('n2o4', T)); return Math.sqrt(K / (K + 4 * P)); };

/* ── 7.7 ── */
export const T0 = 320, P0 = 1;
/** A cylinder with N2O4 and NO2 at rest (1 mol N2O4 put in, 320 K, 1 bar), one sudden change, and the new rest. what: 'NO2' | 'N2O4' | 'V' | 'p' multiply that quantity by f; 'T' sets the temperature f. */
export function jolt(what, f) {
  const nu = RX.n2o4.nu, a = settle({ nu, n: [1, 0], lnk: lnK('n2o4', T0), T: T0, p: P0 }), n = a.n.slice(); let T = T0, V = a.V, p;
  if (what === 'N2O4') n[0] *= f; else if (what === 'NO2') n[1] *= f; else if (what === 'V') V *= f; else if (what === 'p') { p = P0 * f; V /= f; } else T = f;
  const state = (m, v, t) => { const u = (RB * t) / v; return { n: m, V: v, T: t, pA: m[0] * u, pB: m[1] * u, p: (m[0] + m[1]) * u, c: m[1] / v }; };
  const same = what === 'T' ? f === T0 : f === 1, r = same ? { e: 0, n, V } : settle({ nu, n, lnk: lnK('n2o4', T), T, ...(p ? { p } : { V }) });
  return { before: state(a.n, a.V, T0), jolted: state(n, V, T), rest: state(r.n, r.V, T), e: r.e, heat: r.e * (DH + (2 * CP.NO2 - CP.N2O4) * (T - 298.15)) };
}
/** The same cylinder, started at temperature T and 1 bar, with its composition frozen or free. */
export function squeeze(T, V) { const nu = RX.n2o4.nu, a = settle({ nu, n: [1, 0], lnk: lnK('n2o4', T), T, p: P0 }); const r = settle({ nu, n: a.n, lnk: lnK('n2o4', T), T, V: V * a.V }); return { frozen: 1 / V, free: r.p, x0: a.n[1] / 2, x: r.n[1] / 2 }; }
/** Volume (relative to the start) at pressure p with free composition. */
export function under(T, p) { const x = alpha(T, p), x0 = alpha(T, 1); return { frozen: 1 / p, free: (1 + x) / ((1 + x0) * p), x0, x }; }
/** Heat (kJ) to bring the cylinder at 1 bar from T to T2, composition frozen or free; heat capacities constant. */
export function warm(T, T2) { const x0 = alpha(T, 1), x = alpha(T2, 1), cp = (1 - x0) * CP.N2O4 + 2 * x0 * CP.NO2, frozen = (cp * (T2 - T)) / 1000; return { frozen, free: frozen + ((x - x0) * (DH + (2 * CP.NO2 - CP.N2O4) * (T2 - 298.15))) / 1000, x0, x, cp }; }
/** Temperature reached with the heat q (kJ) and free composition. */
export function heated(T, q) { let lo = 200, hi = 700; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (warm(T, m).free > q) hi = m; else lo = m; } return (lo + hi) / 2; }
/** Small-step response with free over frozen composition: volume per pressure, and heat per degree. */
export const softness = (T) => { const a = alpha(T, 1); return 1 + (a * (1 - a)) / 2; };
export const heatRatio = (T) => { const d = 0.01, u = warm(T, T + d), l = warm(T, T - d); return (u.free - l.free) / (u.frozen - l.frozen); };

/* ── 7.8 ── */
/** ln Q − ln K just after adding `add` mol to a mixture that was at rest, constant T. Constant p counts the total, constant V does not. */
export const jump = (n, nu, add, inert, hold) => total(n.map((x, i) => nu[i] * Math.log1p((add[i] ?? 0) / x))) - (hold === 'p' ? total(nu) * Math.log1p((total(add) + inert) / total(n)) : 0);
/** Extent of the shift that follows, exact for ideal gases; positive = towards the products. */
export function shiftOf(n, nu, add, inert, hold) {
  const dn = total(nu), nt = total(n), more = total(add) + inert, f = (e) => { let s = 0; for (let i = 0; i < n.length; i++) s += nu[i] * Math.log1p(((add[i] ?? 0) + nu[i] * e) / n[i]); return hold === 'p' ? s - dn * Math.log1p((more + dn * e) / nt) : s; }, f0 = f(0);
  if (Math.abs(f0) < 1e-12) return 0;
  let lo = 0, hi = 0; if (f0 > 0) { lo = -Infinity; nu.forEach((v, i) => { if (v > 0) lo = Math.max(lo, -(n[i] + (add[i] ?? 0)) / v); }); } else { hi = Infinity; nu.forEach((v, i) => { if (v < 0) hi = Math.min(hi, -(n[i] + (add[i] ?? 0)) / v); }); }
  for (let k = 0; k < 70; k++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
/** 1 mol of ammonia mixture at rest with mole fraction x of N2, the rest half H2 and half NH3. */
export const mixture = (x) => [x, (1 - x) / 2, (1 - x) / 2];
/** Dose of N2 per mole of mixture above which the shift goes to the left, at constant T and p. */
export const border = (x) => Math.max(0, 1 / x - 2);
