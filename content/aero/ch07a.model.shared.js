// Models for AERO 7.1, 7.2, 7.5 and 7.6. SI units unless said otherwise. No drawing here.
import { F1, ICAO, J57_NOZZLE, J57_TABLE } from './ch07.data.shared.js';

export const R = 287, G = 1.4, CP = (G * R) / (G - 1), G0 = 9.80665, FUEL = 43.5e6; // FUEL is the assumed 18,700 Btu/lb
export const LBF = 4.4482216, LB = 0.45359237, PSF = 47.880259, SQFT = 0.09290304, RANKINE = 5 / 9;
const ram = (M) => 1 + 0.2 * M * M, sound = (T) => Math.sqrt(G * R * T);

/* ── 7.1 thrust equation ── */
/** Terms of the balance on a box around the engine; everything in newtons. */
export function terms({ air, fuel = 0, V0, Ve, pe, p0, Ae }) {
  const out = (air + fuel) * Ve, press = (pe - p0) * Ae, back = air * V0;
  return { out, press, back, gross: out + press, net: out + press - back };
}
const HOT = 1.34, CRIT = ((HOT + 1) / 2) ** (HOT / (HOT - 1)); // for the J57 nozzle, as in the fact check
/** The J57 runs in SI. The exit pressure is computed for a convergent nozzle (choked when it can be); Ve is what is then left of the jet thrust. */
export const J57 = J57_TABLE.map((r) => {
  const p0 = r.p0_psf * PSF, T0 = r.T0_R * RANKINE, V0 = r.M0 * sound(T0), air = r.Wa_lb_s * LB, fuel = (r.Wf_lb_hr * LB) / 3600, P9 = r.P9_P1 * p0 * ram(r.M0) ** 3.5, Ae = J57_NOZZLE * SQFT;
  const pe = Math.max(p0, P9 / CRIT), jet = r.Fj_lb * LBF, net = r.Fn_lb * LBF, press = (pe - p0) * Ae, Veff = jet / (air + fuel);
  return { run: r.run, km: (r.alt_ft * 0.3048) / 1000, M: r.M0, p0, T0, V0, air, fuel, P9, T9: r.T9_R * RANKINE, Ae, pe, jet, net, press, Ve: (jet - press) / (air + fuel), Veff, choked: P9 / CRIT > p0, T1: r.T1_R * RANKINE, pi: r.P3_P1, ec: r.eta_c, et: r.eta_t, dp: r.dP_comb, P46: r.P4_P6, P91: r.P9_P1, ideal: r.Fj_ideal_lb * LBF };
});
/** Error of the rule against the tabulated net thrust, with a term left out: root-mean-square share of the net thrust. */
export function ruleError(useRam, usePress) {
  return Math.sqrt(J57.reduce((s, r) => s + (predicted(r, useRam, usePress) / r.net - 1) ** 2, 0) / J57.length);
}
export const predicted = (r, useRam, usePress) => { const t = terms(r); return t.out + (usePress ? t.press : 0) - (useRam ? t.back : 0); };

export const LIP = 0.8, AIR = { p0: 488 * PSF, T0: 401 * RANKINE }; // lip area (m2) is a choice; the air is that of J57 run 27
/** Isentropic subsonic air that far away has speed V0: state at local speed V. */
function state(V0, V) {
  const T = AIR.T0 + (V0 * V0 - V * V) / (2 * CP), p = AIR.p0 * (T / AIR.T0) ** (G / (G - 1));
  return { T, p, rho: p / (R * T) };
}
/** Speed at the lip for a given air flow: subsonic root, or null when the lip cannot pass that much. */
let lastKey = '', lastV = 0;
export function lipSpeed(V0, air) {
  const key = `${V0}|${air}`; if (key === lastKey) return lastV;
  const Tt = AIR.T0 + (V0 * V0) / (2 * CP), top = Math.sqrt((2 * G * R * Tt) / (G + 1)), flow = (V) => state(V0, V).rho * V * LIP;
  lastKey = key; if (flow(top) < air) return (lastV = null);
  let lo = 0, hi = top; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (flow(m) < air) lo = m; else hi = m; }
  return (lastV = (lo + hi) / 2);
}
const ease = (s) => s * s * (3 - 2 * s);
/** The captured stream tube: s = 0 far ahead, s = 1 at the lip. The way the speed changes in between is a drawing choice; the results at the ends do not depend on it. */
export function tube(V0, air, s) {
  const V1 = lipSpeed(V0, air), V = V0 + (V1 - V0) * ease(s), q = state(V0, V), A = V > 0 ? air / (q.rho * V) : Infinity;
  return { V, ...q, A, flow: air * V, push: V > 0 ? (q.p - AIR.p0) * A : 0 };
}
/** Pre-entry force: from the momentum balance, and separately by adding up (p - p0) dA over the wall of the tube from s0 to s. */
export const preEntry = (V0, air, s = 1) => { const q = tube(V0, air, s); return q.flow + q.push - air * V0; };
export function wallForce(V0, air, s0, s, n = 4000) { // midpoint in pressure, exact steps of area; force forward on the tube wall is -(p - p0) dA
  let sum = 0, a = tube(V0, air, s0); for (let i = 1; i <= n; i++) { const b = tube(V0, air, s0 + ((s - s0) * i) / n); sum += ((a.p + b.p) / 2 - AIR.p0) * (b.A - a.A); a = b; } return sum;
}
/** F-1: thrust against outside pressure, from the vacuum value and the exit area only. */
export const F1SI = { sea: F1.sea * LBF, vacuum: F1.vacuum * LBF, area: F1.area * 0.0254 ** 2 }, ATM = 101325;
export const f1Thrust = (p) => F1SI.vacuum - p * F1SI.area;

/* ── 7.2 propulsive efficiency ── */
/** Same thrust from a jet that is w faster than the flight speed V. Fuel mass and pressure term left out. */
export function jet(F, V, w, rho) { const flow = F / w, Ve = V + w; return { flow, Ve, eta: (2 * V) / (2 * V + w), useful: F * V, wake: (F * w) / 2, area: flow / (rho * Ve) }; }
/** One kg of exhaust, of which the share s was carried on board. x = V/Ve; speeds in units of Ve, energies in units of Ve^2/2. */
export function carried(x, s) { const F = 1 - (1 - s) * x, useful = 2 * F * x, wake = (1 - x) ** 2; return { F, useful, wake, total: useful + wake, eta: useful + wake > 0 ? useful / (useful + wake) : 1 }; } // 0/0 only at x = 1, s = 0, where the limit is 1
/** Energy of the fuel of a J57 run: useful, left in the wake, heat. Shares of fuel power. */
export function budget(r, heat = FUEL) {
  const fuel = r.fuel * heat, gain = 0.5 * (r.air + r.fuel) * r.Veff ** 2 - 0.5 * r.air * r.V0 ** 2, useful = r.net * r.V0;
  return { fuel, gain, useful, th: gain / fuel, pr: useful / gain, all: useful / fuel, froude: 2 / (1 + r.Veff / r.V0) };
}

/* ── 7.5 turbojet ── */
/* Real parts use air with a heat capacity that grows with temperature: the textbook polynomial for air, 273 to 1800 K, J/(kg K). */
const [A0, A1, A2, A3] = [28.11, 0.1967e-2, 0.4802e-5, -1.966e-9].map((a) => (a * 1000) / 28.97), REF = 288.15;
export const heatCapacity = (T) => A0 + T * (A1 + T * (A2 + T * A3));
const enthalpy0 = (T) => T * (A0 + T * (A1 / 2 + T * (A2 / 3 + (T * A3) / 4))), phi = (T) => A0 * Math.log(T) + T * (A1 + T * (A2 / 2 + (T * A3) / 3));
const HREF = enthalpy0(REF); export const enthalpy = (T) => enthalpy0(T) - HREF;
const newton = (f, y, T) => { for (let i = 0; i < 12; i++) { const d = (f(T) - y) / (f === phi ? heatCapacity(T) / T : heatCapacity(T)); T = Math.max(40, T - d); if (Math.abs(d) < 1e-9 * T) break; } return T; };
export const REAL_GAS = { h: enthalpy, T: (h) => newton(enthalpy, h, REF + h / 1080), after: (T, ratio) => newton(phi, phi(T) + R * Math.log(ratio), T * ratio ** 0.27), ratio: (Ta, Tb) => Math.exp((phi(Tb) - phi(Ta)) / R), s: (T) => phi(T) - phi(REF) };
export const PERFECT_GAS = { h: (T) => CP * (T - REF), T: (h) => REF + h / CP, after: (T, ratio) => T * ratio ** ((G - 1) / G), ratio: (Ta, Tb) => (Tb / Ta) ** (G / (G - 1)), s: (T) => CP * Math.log(T / REF) };
export const REAL = { ec: 0.86, et: 0.9, en: 0.98, eb: 0.99, dp: 0.05 }, IDEAL = { ec: 1, et: 1, en: 1, eb: 1, dp: 0 };
/** Turbojet station by station, per kg of air, full expansion in the nozzle. parts = IDEAL uses a perfect gas and no fuel mass. Returns {fail} when the engine cannot run. */
export function turbojet({ M, T0 = 220, p0 = 1, pi, T4, parts = REAL, ideal = parts === IDEAL }) {
  const gas = ideal ? PERFECT_GAS : REAL_GAS, V = M * sound(T0), h0 = gas.h(T0), h2 = h0 + (V * V) / 2, T2 = gas.T(h2), P2 = p0 * gas.ratio(T0, T2), P3 = P2 * pi, h3 = h2 + (gas.h(gas.after(T2, pi)) - h2) / parts.ec, T3 = gas.T(h3), P4 = P3 * (1 - parts.dp), h4 = gas.h(T4);
  if (T3 >= T4 - 1e-9) return { fail: 'hot', T2, T3, P2, P3, V, h0 };
  const f = ideal ? 0 : (h4 - h3) / (parts.eb * FUEL - h4), q = ideal ? h4 - h3 : f * FUEL, h5 = h4 - (h3 - h2) / (1 + f), h5s = h4 - (h4 - h5) / parts.et, T5 = gas.T(h5), T5s = h5s > -250e3 ? gas.T(h5s) : 0;
  const P5 = T5s > 0 ? P4 / gas.ratio(T5s, T4) : 0; if (!(P5 > p0)) return { fail: 'turbine', T2, T3, P2, P3, V, f, h0 };
  const h9 = h5 - parts.en * (h5 - gas.h(gas.after(T5, p0 / P5))), T9 = gas.T(h9), Ve = Math.sqrt(2 * (h5 - h9)), gain = ((1 + f) * Ve * Ve - V * V) / 2, F = (1 + f) * Ve - V;
  return { V, T0, p0, T2, P2, T3, P3, T4, P4, T5, P5, T9, P9: p0, Ve, f, q, gain, F, h0, h9, th: gain / q, all: (F * V) / q, pr: gain > 0 ? (F * V) / gain : NaN, gas, spec: F > 0 ? q / FUEL / F : Infinity, burnt: ideal ? 1 : parts.eb };
}
/** Entropy above the outside air, J/(kg K). */
export const entropy = (c, T, P) => c.gas.s(T) - c.gas.s(c.T0) - R * Math.log(P / c.p0);
export const TOP = 100; // largest compressor pressure ratio looked at
/** Pressure ratio (1.5 to TOP, log steps) with the largest value of a quantity; null when the engine never gives thrust. `end` marks a maximum at the edge of the range. */
export function bestRatio(key, o, n = 240) {
  let best = null; for (let i = 0; i <= n; i++) { const pi = 1.5 * (TOP / 1.5) ** (i / n), c = turbojet({ ...o, pi }); if (c.fail || !(c.F > 0)) continue; if (!best || c[key] > best.value) best = { pi, value: c[key], end: i === n }; } return best;
}
/** Predict a J57 run from flight state, compressor ratio, air and fuel flow only; the numbers of the parts are the caller's. Convergent nozzle, choked when it can be. */
export function predictJ57(r, { ec, et, dp = 0.055, eb = 0.99, cv = 0.975 }) {
  const g = REAL_GAS, h2 = g.h(r.T1), P1 = r.p0 * ram(r.M) ** 3.5, h3 = h2 + (g.h(g.after(r.T1, r.pi)) - h2) / ec, f = r.fuel / r.air, h4 = (h3 + f * eb * FUEL) / (1 + f), T4 = g.T(h4), h5 = h4 - (h3 - h2) / (1 + f), h5s = h4 - (h4 - h5) / et;
  if (h5s < -200e3) return null; const drop = g.ratio(g.T(h5s), T4), P9 = (P1 * r.pi * (1 - dp)) / drop, T9 = g.T(h5); if (!(P9 > r.p0)) return null;
  const crit = CRIT, pe = Math.max(r.p0, P9 / crit), Te = g.after(T9, pe / P9), Ve = Math.sqrt(2 * (h5 - g.h(Te))), area = (R * Te) / (pe * Ve);
  const jetPer = (1 + f) * cv * (Ve + (pe - r.p0) * area); return { T3: g.T(h3), T4, T9, P9, drop, jet: jetPer * r.air, net: (jetPer - r.V0) * r.air };
}
export const J57_FIT = { ec: J57.reduce((s, r) => s + r.ec, 0) / J57.length, et: J57.filter((r) => r.et).reduce((s, r) => s + r.et, 0) / J57.filter((r) => r.et).length };

/* ── 7.6 turbofan ── */
export const CORE = { M: 0.8, T0: 219, p0: 23840, pi: 30, T4: 1500 }, NET = 5100 * LBF; // cruise at 35,000 ft; net thrust as in the NASA study
/** Energy the core gas can still give after driving its own compressor: kinetic energy of the lone core jet, J per kg of core air. */
export function core(o = {}) { const c = turbojet({ ...CORE, ...o }); return { E: (c.Ve * c.Ve) / 2, V: c.V, q: c.q, c }; }
/** Share x of E goes to the fan through parts of efficiency eta; bypass ratio B. Fuel mass left out of the jets. */
export function split(k, B, x, eta) {
  const Vc = Math.sqrt(2 * k.E * (1 - x)), Vf = B > 0 ? Math.sqrt(k.V ** 2 + (2 * eta * x * k.E) / B) : k.V, F = Vc - k.V + B * (Vf - k.V), useful = F * k.V, wake = ((Vc - k.V) ** 2 + B * (Vf - k.V) ** 2) / 2, lost = (1 - eta) * x * k.E;
  return { Vc, Vf, F, useful, wake, lost, gain: k.E - k.V ** 2 / 2, pr: useful / (useful + wake), all: useful / k.q };
}
/** Best share: the fan jet then has eta times the speed of the core jet. Zero when even that is not faster than the flight speed. */
export function bestShare(k, B, eta) { return B > 0 ? Math.max(0, (B * (eta * eta - (k.V * k.V) / (2 * k.E))) / (eta + B * eta * eta)) : 0; }
/** Fan pressure ratio that gives the fan jet its speed (loss-free fan duct). */
export const fanRatio = (Vf, V, T0) => ((T0 + Vf ** 2 / (2 * CP)) / (T0 + V ** 2 / (2 * CP))) ** (G / (G - 1));
export const SIZE = { mach: 0.6, open: 0.91, nacelle: 1.2, ld: 18 };
const FACE = (() => { const Tt = CORE.T0 * ram(CORE.M), P = CORE.p0 * ram(CORE.M) ** 3.5, T = Tt / ram(SIZE.mach), p = P / ram(SIZE.mach) ** 3.5; return ((p / (R * T)) * SIZE.mach * sound(T)) * SIZE.open; })(); // kg/s per m2 of fan
export const Q = 0.7 * CORE.p0 * CORE.M ** 2;
/** Engine with best split, sized so that the thrust left after nacelle drag and the drag caused by its weight is NET. cd: drag coefficient on the nacelle's front area; heavy: tonnes per m2 of fan. */
export function sized(k, B, eta, cd, heavy) {
  const x = bestShare(k, B, eta), s = split(k, B, x, eta), perArea = Q * cd * SIZE.nacelle ** 2 + (heavy * 1000 * G0) / SIZE.ld, cost = ((1 + B) / FACE) * perArea; // N per kg/s of core air
  const left = s.F - cost; if (left <= 0) return { x, ...s, left, fuel: Infinity, fan: Infinity };
  const flow = NET / left, area = (flow * (1 + B)) / FACE; return { x, ...s, left, flow, fan: Math.sqrt((4 * area) / Math.PI), drag: area * Q * cd * SIZE.nacelle ** 2, weight: area * heavy * 1000, weightDrag: (area * heavy * 1000 * G0) / SIZE.ld, fuel: (flow * k.q) / FUEL, bare: k.q / FUEL / s.F, fpr: fanRatio(s.Vf, k.V, CORE.T0) };
}
/** Bypass ratio (0 to 40) with the least fuel. */
export function bestBypass(k, eta, cd, heavy) { let b = 0, f = Infinity; for (let i = 0; i <= 400; i++) { const q = sized(k, i / 10, eta, cd, heavy); if (q.fuel < f) { f = q.fuel; b = i / 10; } } return { B: b, fuel: f, end: b >= 40 }; }
/** Jet mixing noise standing still, at equal thrust, in dB against the same core without a fan: sum of rho A V^8 = flow times V^7 over both jets. */
export function noise(B, eta) { const Vc = 1 / Math.sqrt(1 + B * eta), Vf = eta * Vc; return 10 * Math.log10((Vc ** 7 + B * Vf ** 7) / (Vc + B * Vf)); }
export const median = (a) => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : NaN; };
/** Least squares of log fuel per thrust on log(1 + bypass): slope and standard deviation of the misfit. */
export function trend(rows) {
  const X = rows.map((r) => Math.log(1 + r.bpr)), Y = rows.map((r) => Math.log(r.fuel)), n = rows.length, mx = X.reduce((a, b) => a + b, 0) / n, my = Y.reduce((a, b) => a + b, 0) / n, sxx = X.reduce((s, x) => s + (x - mx) ** 2, 0), slope = X.reduce((s, x, i) => s + (x - mx) * (Y[i] - my), 0) / sxx, res = Y.map((y, i) => y - my - slope * (X[i] - mx));
  return { slope, at: (B) => Math.exp(my + slope * (Math.log(1 + B) - mx)), sd: Math.sqrt(res.reduce((s, e) => s + e * e, 0) / Math.max(1, n - 2)), spread: Math.sqrt(sxx / n) };
}
export const engines = (big, lo, hi) => ICAO.filter((r) => (!big || r.F >= 89) && r.opr >= lo && r.opr < hi);
