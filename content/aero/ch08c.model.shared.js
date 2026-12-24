// Models for AERO 8.7, 8.8 and 8.10: weak steady pushes, power-limited flight, Goddard's vertical climb. SI units unless a name says otherwise.
import { CLIMBS, STARRED } from './ch08c.data.shared.js';

export const G0 = 9.80665, MU = 398600.4418e9, LEO = 6778.137e3, GEO = 42164.17e3, EARTH = 6378.137e3, DAY = 86400, YEAR = 365.25 * DAY, FT = 0.3048;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const TAU = 2 * Math.PI;
/** Greatest value of a function with one peak on [a, b], searched evenly in the logarithm. */
export function peak(f, a, b, n = 90) { let p = Math.log(a), q = Math.log(b); const g = (3 - Math.sqrt(5)) / 2; let x = p + g * (q - p), y = q - g * (q - p), fx = f(Math.exp(x)), fy = f(Math.exp(y)); for (let i = 0; i < n; i++) { if (fx > fy) { q = y; y = x; fy = fx; x = p + g * (q - p); fx = f(Math.exp(x)); } else { p = x; x = y; fx = fy; y = q - g * (q - p); fy = f(Math.exp(y)); } } return Math.exp((p + q) / 2); }

/* ── 8.7: the spiral ── */
export const circular = (r) => Math.sqrt(MU / r), SLOW = circular(LEO) - circular(GEO);
/** Two short burns between the circles (a Hohmann transfer): total change of speed, and the time between them. */
export const twoBurns = (() => { const a = (LEO + GEO) / 2; return { dv: circular(LEO) * (Math.sqrt(GEO / a) - 1) + circular(GEO) * (1 - Math.sqrt(LEO / a)), time: Math.PI * Math.sqrt(a ** 3 / MU) }; })();
/** One short burn at the start that gives the energy asked for. */
export const oneBurn = (goal) => Math.sqrt(MU * (2 / LEO - (goal === 'escape' ? 0 : 1 / GEO))) - circular(LEO);
/** A constant push `a` (m/s²) along the motion, from a circle at 400 km, until the energy is that of the goal. Fourth-order steps, `per` to a turn; every `every`-th point is kept, and every point beyond the geostationary height. */
export function spiral(a, goal = 'geo', per = 60, every = 1) {
  const end = goal === 'escape' ? 0 : -MU / 2 / GEO, E0 = -MU / 2 / LEO, rows = [], T = TAU / per / Math.sqrt(MU); let x = LEO, y = 0, u = 0, w = circular(LEO), t = 0, angle = 0, E = E0, r = LEO, s = w;
  const keep = () => rows.push([t, x, y, s, r, angle]); keep();
  for (let i = 1; i < 4e5; i++) {
    const x0 = x, y0 = y, u0 = u, w0 = w, q0 = -MU / (r * r * r), f0 = a / s, a1 = f0 * u0 + q0 * x0, b1 = f0 * w0 + q0 * y0; let dt = Math.min(T * r * Math.sqrt(r), (0.05 * s) / a), F = 0;
    for (let go = 0; go < 6; go++) {
      const h = dt / 2, d = dt / 6; let X = x0 + h * u0, Y = y0 + h * w0, R = X * X + Y * Y, q = -MU / (R * Math.sqrt(R));
      const u2 = u0 + h * a1, w2 = w0 + h * b1; let f = a / Math.sqrt(u2 * u2 + w2 * w2); const a2 = f * u2 + q * X, b2 = f * w2 + q * Y;
      X = x0 + h * u2; Y = y0 + h * w2; R = X * X + Y * Y; q = -MU / (R * Math.sqrt(R)); const u3 = u0 + h * a2, w3 = w0 + h * b2; f = a / Math.sqrt(u3 * u3 + w3 * w3); const a3 = f * u3 + q * X, b3 = f * w3 + q * Y;
      X = x0 + dt * u3; Y = y0 + dt * w3; R = X * X + Y * Y; q = -MU / (R * Math.sqrt(R)); const u4 = u0 + dt * a3, w4 = w0 + dt * b3; f = a / Math.sqrt(u4 * u4 + w4 * w4); const a4 = f * u4 + q * X, b4 = f * w4 + q * Y;
      x = x0 + d * (u0 + 2 * u2 + 2 * u3 + u4); y = y0 + d * (w0 + 2 * w2 + 2 * w3 + w4); u = u0 + d * (a1 + 2 * a2 + 2 * a3 + a4); w = w0 + d * (b1 + 2 * b2 + 2 * b3 + b4);
      r = Math.sqrt(x * x + y * y); s = Math.sqrt(u * u + w * w); F = (s * s) / 2 - MU / r; if (F <= end + 1e-9 * -E0) break; dt *= (end - E) / (F - E);
    }
    const c = x0 * y - y0 * x, g = x0 * x + y0 * y, j = c / g; angle += per >= 40 && g > 0 && j < 0.12 ? j - (j * j * j) / 3 + j ** 5 / 5 - j ** 7 / 7 : Math.atan2(c, g); t += dt; E = F; if (F >= end + 1e-6 * E0) break; if (i % every === 0 || (every < 1e6 && E > 0.15 * E0)) keep();
  }
  keep(); const h = Math.abs(x * w - y * u), e = Math.sqrt(Math.max(0, 1 + (2 * E * h * h) / MU ** 2));
  return { rows, t, dv: a * t, turns: angle / TAU, e, ex: ((s * s - MU / r) * x - (x * u + y * w) * u) / MU, ey: ((s * s - MU / r) * y - (x * u + y * w) * w) / MU, low: (h * h) / MU / (1 + e), high: E < -1 && e < 1 ? (h * h) / MU / (1 - e) : Infinity, r, v: s };
}
/** Share of the starting mass that must be thrown out to gain dv. */
export const thrown = (dv, c) => 1 - Math.exp(-dv / c);
/** Fixed electrical power P (W), of which the share eta reaches the jet: push, flow, propellant and time for a gain dv from the starting mass m0. */
export function electric(P, c, dv, m0, eta = 0.6) { const F = (2 * eta * P) / c, flow = F / c, m = m0 * thrown(dv, c); return { F, flow, m, t: m / flow, energy: (P * m) / flow }; }
export const exhaustOf = (dv, m0, used) => dv / Math.log(m0 / (m0 - used));

/* ── 8.8: power-limited flight ── */
/** Speed that sets the scale: alpha in kg per W, time in s. */
export const scaleSpeed = (time, alpha, eta = 0.6) => Math.sqrt((2 * eta * time) / alpha);
/** Shares of the starting mass at exhaust speed x, in units of the scale speed; u = dv, d = loss speed in the same units. */
export function shares(u, x, d = 0) { const prop = 1 - Math.exp(-u / x), plant = (x * x + d * d) * prop; return { prop, plant, left: 1 - prop - plant }; }
export const bestX = (u, d = 0) => peak((x) => shares(u, x, d).left, 0.4 * Math.hypot(1, d), 30); // below this the share is negative and only creeps up to zero
/** Largest gain of speed for which anything is left, in units of the scale speed. */
export const limitU = (d = 0) => { const reach = (x) => x * Math.log(1 + 1 / (x * x + d * d)); return reach(peak(reach, 1e-3, 100)); };
export const LEAST = (() => { let x = 1.6; for (let i = 0; i < 60; i++) x = 2 * (1 - Math.exp(-x)); return 1 / x; })(); // c/dv for least jet energy
/** Share of the jet's energy that ends as motion of the craft, for z = c/dv, starting from rest. */
export const kept = (z) => 1 / (z * z * Math.expm1(1 / z));
/** A plan whose push per mass runs as 1 + k(2τ-1) over the trip, with the best power plant for it. Speeds in units of the scale speed. */
export function plan(u, k, n = 60) {
  const q = 1 + (k * k) / 3, root = Math.sqrt(q) * u; if (root >= 1) return { left: 0, rows: null };
  const mu = root - root * root, sum = (t) => (k ? ((1 + k * (2 * t - 1)) ** 3 - (1 - k) ** 3) / (6 * k) : t);
  return { left: (1 - root) ** 2, plant: mu, rows: seq(0, 1, n, (t) => { const b = 1 + ((u * u) / mu) * sum(t), pace = 1 + k * (2 * t - 1), c = ((mu / u) * b) / pace, v = u * (t + k * (t * t - t)); return [t, c, v, 1 / b, pace]; }) };
}
/** The same trip with one exhaust speed x: [time, exhaust speed, speed gained, mass]. */
export const steady = (u, x, n = 60) => { const p = 1 - Math.exp(-u / x); return seq(0, 1, n, (t) => { const m = 1 - p * t; return [t, x, -x * Math.log(m), m]; }); };

/* ── 8.10: Goddard's climb, straight up, in his own units (feet, seconds, pounds, poundals) ── */
export const G = 32.17, TARGETS = CLIMBS.map((c) => c[1]);
const P_NODES = [[500, 22.1], [800, 60], [950, 95], [1050, 153], [1100, 167], [1250, 250], [1450, 339], [1650, 439], [1900, 603], [2100, 745], [2400, 973.05]].map(([v, p]) => [v, Math.log(v), Math.log(p)]);
const SLOPES = (() => { const n = P_NODES.length, d = P_NODES.slice(1).map((b, i) => (b[2] - P_NODES[i][2]) / (b[1] - P_NODES[i][1])); return P_NODES.map((_, i) => (i === 0 ? 2 : i === n - 1 ? d[n - 2] : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))); })(); // a smooth rising curve through the nodes, in logarithms
/** Air resistance on one square inch at sea-level density. Up to 2,400 ft/s our curve through the means of his Table V; above, his formula (8). */
export function resistance(v) { if (v <= 500) return 22.1 * (v / 500) ** 2; if (v >= 2400) return 6.432e-5 * v * v * (v / 1120) ** 0.375 + 480; let i = 1; while (P_NODES[i][0] < v) i++; const a = P_NODES[i - 1], b = P_NODES[i]; const w = b[1] - a[1], t = (Math.log(v) - a[1]) / w; return Math.exp(a[2] * (1 + 2 * t) * (1 - t) ** 2 + SLOPES[i - 1] * w * t * (1 - t) ** 2 + b[2] * t * t * (3 - 2 * t) + SLOPES[i] * w * t * t * (t - 1)); }
const D_NODES = [[0, 1], [2500, 0.93], [10000, 0.735], [20000, 0.525], [35000, 0.285], [45000, 0.178], [65000, 0.068], [85000, 0.0265], [105000, 0.0135], [125000, 0.0075]];
/** Density as a share of that at sea level: our curve through the means of his Table IV; above 125,000 ft it halves every 3.5 miles, as he assumed. */
export function density(h) { if (h >= 125000) return 0.0075 * 2 ** (-(h - 125000) / 18480); let i = 1; while (D_NODES[i][0] < h) i++; const [a, p] = D_NODES[i - 1], [b, q] = D_NODES[i]; return p * (q / p) ** ((h - a) / (b - a)); }
/** Speed taken by gravity and air for each foot climbed at speed v (1/s), for one square inch per pound. */
export const toll = (h, v, air = 1) => (G + (air ? resistance(v) * density(h) : 0)) / v;
/** The speed with the least toll at height h: the best of a fine search over all speeds, then refined. */
export function easiest(h) { let k = 0, best = Infinity; for (let i = 0; i <= 260; i++) { const f = toll(h, 200 * 10 ** (i / 130)); if (f < best) { best = f; k = i; } } return peak((v) => -toll(h, v), 200 * 10 ** ((k - 1) / 130), 200 * 10 ** ((k + 1) / 130), 24); }
const STEP = 250, TOP = 2.4e6, CELLS = TOP / STEP; let easy = null;
/** That speed on a grid of 250 ft, from searches every 1,000 ft; above 160,000 ft, in very thin air, it grows as the inverse root of the density. */
export const easiestTable = () => { if (!easy) { easy = new Float64Array(CELLS + 1); const K = seq(0, 160000, 160, easiest); for (let i = 0; i <= CELLS; i++) { const k = Math.floor(i / 4); easy[i] = k >= 160 ? (i === 640 ? K[160] : easy[i - 1] * 2 ** (STEP / 18480 / 2)) : K[k + 1] / K[k] > 1.15 ? K[k] : K[k] + ((K[k + 1] - K[k]) * (i % 4)) / 4; } } return easy; };
/** The three kinds of climb at pace 1: speed at height h. `a` is Goddard's acceleration above 125,000 ft. */
export function pace(kind, a) {
  if (kind === 'best') { const T = easiestTable(); return (i) => T[i]; }
  if (kind === 'steady') return (i) => Math.sqrt(2 * 50 * i * STEP);
  return (i) => { const h = i * STEP; let v = 0, z = 0; for (const [top, w] of STARRED) { if (h <= top) return Math.sqrt(v * v + ((w * w - v * v) * (h - z)) / (top - z)); v = w; z = top; } return Math.sqrt(v * v + 2 * (a || 50) * (h - z)); };
}
const needs = new Map(); let thick = null, press = null;
const air0 = (i) => { if (!thick) thick = Float64Array.from({ length: CELLS + 1 }, (_, k) => density((k + 0.5) * STEP)); return thick[i]; };
const push = (v) => { if (!press) press = Float64Array.from({ length: 12001 }, (_, k) => resistance(5 * k)); const x = v / 5, k = Math.floor(x); return k < 12000 ? press[k] + (press[k + 1] - press[k]) * (x - k) : resistance(v); };
/** Speed that is just enough, engine off, to coast from each height to the target. */
export function coast(target, air = 1) { const key = `${target}|${air}`; if (!needs.has(key)) { const n = Math.min(CELLS, Math.floor(target / STEP)), out = new Float64Array(CELLS + 1); let e = 0, h = target; const go = (z) => { const parts = h > 6e5 ? 1 : 5, d = (h - z) / parts; if (d <= 0) return; for (let j = 0; j < parts; j++) { const k = e + G * d; e += 2 * (G + (air ? push(Math.sqrt(k)) * density(h - d / 2) : 0)) * d; h -= d; } }; for (let i = n; i >= 0; i--) { go(i * STEP); out[i] = Math.sqrt(e); } needs.set(key, out); } return needs.get(key); }
/** Climb at `f` times the pace until coasting is enough. Returns the speed to be paid for, its parts, and the path [height, speed]. The starting mass per final mass is exp(total/c). */
export function climb(kind, target, f = 1, air = 1, a = 0, keep = false) {
  const at = pace(kind, a), need = coast(target, air), rows = []; let v = 0, gravity = 0, drag = 0, i = 0;
  for (; i <= CELLS; i++) {
    const w = Math.max(v, f * at(i)), z = need[i]; if (w >= z) { v = Math.max(v, z); if (keep) rows.push([i * STEP, v]); break; } if (keep) rows.push([i * STEP, w]);
    const next = Math.max(w, f * at(i + 1)), m = (w + next) / 2, dt = STEP / m; gravity += G * dt; if (air) drag += push(m) * air0(i) * dt; v = w;
  }
  return { total: v + gravity + drag, speed: v, gravity, drag, height: i * STEP, open: i > CELLS, rows };
}
export const massOf = (total, c) => Math.exp(total / c);
/** His own interval rule, eq. (6): mass at the start of an interval for one pound at its end. */
export const interval = (a, t, ratio, c) => (1 + ratio) * Math.exp(((a + G) * t) / c) - ratio;
