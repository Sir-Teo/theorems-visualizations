// Models for AERO 8.1 (rocket equation), 8.2 (its tyranny), 8.3 (the budget to orbit) and 8.9 (Tsiolkovsky 1903). SI units unless said otherwise.
import { APOLLO, BUDGETS, TABLE_1903 } from './ch08.data.shared.js';
import { G0 } from './ch07a.model.shared.js';
export { APOLLO, BUDGETS, G0, TABLE_1903 };
export const DEG = Math.PI / 180;
export const lerp = (rows, x) => { if (x <= rows[0][0]) return rows[0][1]; for (let i = 1; i < rows.length; i++) if (x <= rows[i][0]) return rows[i - 1][1] + ((rows[i][1] - rows[i - 1][1]) * (x - rows[i - 1][0])) / (rows[i][0] - rows[i - 1][0]); return rows.at(-1)[1]; };

/* ── 8.1 ── */
/** n packets take the mass from 1 to 1/R. Speeds in units of c, the speed of a packet relative to the rocket after (a) or before (b) the throw. share: every packet the same fraction of the mass left, else the same mass. */
export function packets(R, n, share = false) {
  const out = [{ m: 1, a: 0, b: 0 }], f = 1 - R ** (-1 / n), dm = (1 - 1 / R) / n; let a = 0, b = 0;
  for (let k = 1; k <= n; k++) { const m0 = out[k - 1].m, m = share ? R ** (-k / n) : 1 - k * dm, d = share ? m0 * f : dm, before = b; a += d / m0; b += d / m; out.push({ m, d, a, b, ga: a - 1, gb: before - 1 }); }
  return out; // ga, gb: speed of the packet as seen from the starting point
}
/** Total momentum of rocket and packets; must stay 0. */
export const momentum = (P, key) => P.at(-1).m * P.at(-1)[key] + P.slice(1).reduce((s, p) => s + p.d * p[key === 'a' ? 'ga' : 'gb'], 0);
export const SCHEDULES = {
  steady: { f: (t) => t, d: () => 1 },
  hard: { f: (t) => 1 - (1 - t) ** 2, d: (t) => 2 * (1 - t) },
  bursts: { f: (t) => { const x = Math.min(4.9999999, t * 5), i = Math.floor(x), y = Math.min(1, 2 * (x - i)); return t >= 1 ? 1 : (i + y * y * (3 - 2 * y)) / 5; }, d: (t) => { const x = Math.min(4.9999999, t * 5), y = 2 * (x - Math.floor(x)); return y < 1 ? 12 * y * (1 - y) : 0; } },
};
/** Speed after the fraction s of the lost mass has gone: exhaust speed runs from c0 to c1 evenly with the mass lost, the fraction loose falls off without speed. Closed form of the integral of (1 - loose) c dm/m. */
export function gain(s, { R, c0, c1, loose }) { const D = 1 - 1 / R, m = 1 - D * s, L = Math.log(1 / m); return (1 - loose) * (c0 * L + ((c1 - c0) / D) * (L - D * s)); }

/** Second burn of the third stage of Apollo 11: flat path at 185 km and 7793.1 m/s at the start; thrust `nose` degrees below the velocity; round Earth. */
export const MU = 3.986004418e14, EARTH = 6378137, BURN = { m0: APOLLO.masses.again[1], m1: APOLLO.masses.againEnd[1], T: APOLLO.masses.againEnd[0] - APOLLO.masses.again[0], h: 185e3, v: APOLLO.parked.speed };
export function secondBurn(isp, { gravity = true, nose = 3, n = 200 } = {}) {
  const c = isp * G0, flow = (BURN.m0 - BURN.m1) / BURN.T, dt = BURN.T / n, a = nose * DEG;
  const f = (t, [v, g, h]) => { const F = (c * flow) / (BURN.m0 - flow * t), r = EARTH + h, w = MU / (r * r); return gravity ? [F * Math.cos(a) - w * Math.sin(g), -(F * Math.sin(a)) / v + (v / r - w / v) * Math.cos(g), v * Math.sin(g), w * Math.sin(g), F * (1 - Math.cos(a))] : [F, 0, 0, 0, 0]; };
  let y = [BURN.v, 0, BURN.h, 0, 0]; const out = [[0, ...y]];
  for (let i = 0; i < n; i++) { const t = i * dt, add = (k, s) => y.map((q, j) => q + s * k[j]), k1 = f(t, y), k2 = f(t + dt / 2, add(k1, dt / 2)), k3 = f(t + dt / 2, add(k2, dt / 2)), k4 = f(t + dt, add(k3, dt)); y = y.map((q, j) => q + (dt / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); out.push([t + dt, ...y]); }
  return out; // t, speed, path angle, height, gravity loss, steering loss
}
export const FLOWN = APOLLO.left.speed - APOLLO.parked.speed, BURN_RATIO = BURN.m0 / BURN.m1;

/* ── 8.2 ── */
/** Shares of the start mass for a speed dv, exhaust speed c and inert share eps = structure / (structure + propellant). payload < 0: impossible. */
export function shares(dv, c, eps) { const propellant = 1 - Math.exp(-dv / c), structure = (eps / (1 - eps)) * propellant; return { ratio: Math.exp(dv / c), propellant, structure, payload: 1 - propellant - structure }; }
export const limit = (c, eps) => c * Math.log(1 / eps);
/** Real stages with a payload P (kg) on top, alone. c1: the first stage's mean in flight; thrust: mass flow times impulse at the start (first, third), or printed (second). */
const M_ = APOLLO.masses, flow1 = (M_.release[1] - M_.centre[1]) / (M_.centre[0] - M_.release[0]), flow3 = (M_.third[1] - M_.thirdEnd[1]) / (M_.thirdEnd[0] - M_.third[0]);
export const C2 = APOLLO.impulse2.reduce((s, x) => s + x, 0) / 5, C3 = APOLLO.impulse3 * G0;

/* ── 8.3 ── */
/** Ideal gain of the first stage up to time t: integral of c(t) dm/m with the flow constant between the weighed moments. */
export function firstStage(t, shift = 0) {
  let sum = 0; for (const [[t0, m0], [t1, m1]] of [[M_.release, M_.centre], [M_.centre, M_.outboard]]) { const end = Math.min(t, t1), n = 400; if (end <= t0) break; const k = (m0 - m1) / (t1 - t0), dt = (end - t0) / n; for (let i = 0; i < n; i++) { const tm = t0 + (i + 0.5) * dt; sum += ((lerp(APOLLO.impulse1, tm) + shift) * k * dt) / (m0 - k * (tm - t0)); } }
  return sum;
}
export const C1 = firstStage(999) / Math.log(M_.release[1] / M_.outboard[1]);
export const STAGES = APOLLO.stages.map((s, i) => ({ ...s, c: [C1, C2, C3][i], thrust: [flow1 * APOLLO.impulse1[0][1], APOLLO.thrust2, flow3 * C3][i], inert: s.empty / s.full }));
export const alone = (s, P) => s.c * Math.log((s.full + P) / (s.empty + P));
export const lift = (s, P) => s.thrust / ((s.full + P) * G0);
/** Largest payload (kg) that still reaches dv, or null when even none does not. */
export const carries = (s, dv) => { const R = Math.exp(dv / s.c), P = (s.full - R * s.empty) / (R - 1); return P >= 0 ? P : null; };

const FLOW2 = [[166.2, 1239], [460.62, 4093107 / 4150.2], [498, 3082769 / 4150.2], [548.22, 0]]; // relative flows of the second stage (report pp. 6-5 to 6-7), scaled below to the mass really burnt
/** Ideal speed gained since lift-off, as [t, dv]; drops: count the parts thrown away as if they were exhaust of the next engine. */
export function ideal(drops = false) {
  const out = [...Array.from({ length: 41 }, (_, i) => 0.3 + 4 * i), M_.centre[0]].sort((a, b) => a - b).map((t) => [t, firstStage(t)]); /* the kink where the centre engine stops is a point of its own */ let v = firstStage(161.63), m = M_.second[1]; out.push([161.63, v]);
  if (drops) { v += C2 * Math.log(M_.outboard[1] / m); } out.push([166.2, v]);
  const burnt = M_.second[1] - M_.secondEnd[1] - 8024, plan = FLOW2.slice(0, 3).reduce((s, [t, q], i) => s + q * (FLOW2[i + 1][0] - t), 0), k = burnt / plan, todo = APOLLO.dropped.slice(), marks = [...FLOW2.map((q) => q[0]), ...todo.map((q) => q[0]), 460.6, 548.2, ...Array.from({ length: 94 }, (_, i) => 170 + 4 * i)].sort((a, b) => a - b);
  for (let i = 1; i < marks.length; i++) { const t = marks[i], q = FLOW2.findLast((z) => z[0] <= marks[i - 1] + 1e-9)[1] * k, next = m - q * (t - marks[i - 1]); v += C2 * Math.log(m / next); m = next; if (todo.length && t >= todo[0][0] - 1e-9) { const less = todo.shift()[1]; if (drops) v += C2 * Math.log(m / (m - less)); m -= less; } out.push([t, v]); }
  if (drops) v += C3 * Math.log(m / M_.third[1]); out.push([554.7, v]);
  const q = (M_.third[1] - M_.thirdEnd[1]) / (M_.thirdEnd[0] - M_.third[0]); for (let t = 558; t <= 702; t += 4) { const s = Math.min(t, 699.34); out.push([s, v + C3 * Math.log(M_.third[1] / (M_.third[1] - q * (s - 554.7)))]); }
  return out;
}
export const SPIN = 408; // speed of the ground at the Cape, m/s
const LAYER = [[0, 288.15, -6.5, 1.225], [11, 216.65, 0], [20, 216.65, 1], [32, 228.65, 2.8], [47, 270.65, 0], [51, 270.65, -2.8], [71, 214.65, -2]], K = 34.16319;
LAYER.forEach((q, i) => { if (i) { const [h0, T0, L, r0] = LAYER[i - 1], d = q[0] - h0; q[3] = L ? r0 * (T0 / (T0 + L * d)) ** (1 + K / L) : r0 * Math.exp((-K * d) / T0); } });
/** Density of the standard atmosphere (kg/m3) at geometric height z (m); nothing above 86 km. */
export function density(z) { if (z >= 86000) return 0; const H = (6356.766 * Math.max(0, z)) / 1000 / (6356.766 + Math.max(0, z) / 1000); let i = LAYER.length - 1; while (i && H < LAYER[i][0]) i--; const [h0, T0, L, r0] = LAYER[i], d = H - h0; return L ? r0 * (T0 / (T0 + L * d)) ** (1 + K / L) : r0 * Math.exp((-K * d) / T0); }

export const TOY = { c: 3000, R: 4, load: 340, cd: 0.3 }; TOY.ideal = TOY.c * Math.log(TOY.R); // load: start mass over frontal area, kg/m2 for each metre of length
/** One stage from rest along a straight line `angle` degrees above the horizontal over flat ground. n0: thrust / start weight; hold: thrust is throttled so that thrust / weight keeps this value; length in m; air: with drag.
 The thrust is tilted up just enough to hold the line: sin(alpha) = g cos(angle) / (F/m). Integrates speed, distance, gravity loss, drag loss, steering loss. */
export function fly({ n0, angle, length = 30, air = true, hold = false, n = 240 }) {
  const { c, R, load, cd } = TOY, g = G0, sg = angle >= 90 ? 1 : Math.sin(angle * DEG), cg = angle >= 90 ? 0 : Math.cos(angle * DEG), k0 = (n0 * g) / c, T = hold ? Math.log(R) / k0 : (1 - 1 / R) / k0, dt = T / n, B = air ? (0.5 * cd) / (load * length) : 0;
  const mass = (t) => (hold ? Math.exp(-k0 * t) : 1 - k0 * t);
  const f = (t, v, s) => { const m = mass(t), a = hold ? n0 * g : (n0 * g) / m, sin = Math.min(1, (g * cg) / a), steer = a * (1 - Math.sqrt(1 - sin * sin)), D = B ? (B * density(s * sg) * v * v) / m : 0; return [a - steer - g * sg - D, v, g * sg, D, steer]; };
  let y = [0, 0, 0, 0, 0]; const out = [[0, ...y]];
  for (let i = 0; i < n; i++) { const t = i * dt, at = (k, q) => f(t + q, Math.max(0, y[0] + q * k[0]), y[1] + q * k[1]), k1 = f(t, y[0], y[1]), k2 = at(k1, dt / 2), k3 = at(k2, dt / 2), k4 = at(k3, dt); y = y.map((q, j) => q + (dt / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); out.push([t + dt, ...y]); }
  return { rows: out, T, mass, end: { v: y[0], s: y[1], gravity: y[2], drag: y[3], steering: y[4] }, sg, cg };
}

/* ── 8.9 ── */
export const V1 = 5700, LANDMARKS = [{ v: 7880, x: 3, name: 'almost orbit' }, { v: 11100, x: 6, name: 'nearly escape' }, { v: 30038, x: 193, name: 'as the Earth round the Sun' }];
export const speed = (x, c = V1) => c * Math.log(1 + x);
export const needs = (V, c = V1) => Math.exp(V / c) - 1;
/** Share of the energy of the explosives that ends as motion of the rocket. misprint: the factor as set in the 1995 reprint. */
export const useful = (x, misprint = false) => (misprint ? x : 1 / x) * Math.log(1 + x) ** 2;
/** Energy that each kilogram of exhaust keeps, in units of c^2/2, when y (explosives burnt so far / rocket) of x are gone. */
export const kept = (x, y) => (1 - Math.log((1 + x) / (1 + x - y))) ** 2;
export const PEAK = (() => { let a = 1, b = 10; for (let i = 0; i < 80; i++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; if (useful(p) < useful(q)) a = p; else b = q; } return (a + b) / 2; })();
/** His flight with constant thrust per mass p = k g, V the speed without gravity: straight up, or level with the thrust tilted to carry the weight. */
export const G1903 = 9.81;
export function flight1903(V, k) { const p = k * G1903, t = V / p, up = V * (1 - 1 / k); return { V, t, up, h: (up * t) / 2, level: V * Math.sqrt(1 - 1 / (k * k)) }; }
