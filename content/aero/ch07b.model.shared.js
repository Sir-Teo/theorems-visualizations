// Models for AERO 7.3 and 7.4: momentum theory of a thin disk. SI units unless said.
import { DESCENT, FREE, GROUND, HOVER } from './ch07b.data.shared.js';

export const RHO = 1.225, BETZ = 16 / 27;
export const lerp = (xs, ys, x) => { for (let i = 1; i < xs.length; i++) if (x <= xs[i] && x >= xs[i - 1]) return xs[i] === xs[i - 1] ? ys[i] : ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / (xs[i] - xs[i - 1]); return NaN; };

/* ── 7.3 ── A stream of far speed V passes a disk of area A at speed u and ends at speed W, at ambient pressure again. `loss`: share of the energy given (by the disk, or by the air if W < V) that friction behind the disk turns to heat. */
/** Pressure jump across the disk from Bernoulli's law on both sides (positive: the disk pushes the air on). */
export const jump = (V, W, loss = 0, rho = RHO) => { const e = 0.5 * rho * (W * W - V * V); return e > 0 ? e / (1 - loss) : e * (1 - loss); };
/** Force on the air from the momentum balance. */
export const push = (V, W, u, A, rho = RHO) => rho * A * u * (W - V);
/** The only disk speed that satisfies both balances (any speed does if W = V; then the mean is returned). */
export const diskSpeed = (V, W, loss = 0) => (W === V ? V : jump(V, W, loss, 1) / (W - V));
/** Speed along the axis: exact at the three stations; between them the shape for a lightly loaded disk (a tube of ring vortices), x in disk radii. */
export const rise = (x) => x / Math.hypot(1, x);
export const speedAt = (x, V, u, W) => (x < 0 ? V + (u - V) * (1 + rise(x)) : u + (W - u) * rise(x));
export const radiusAt = (x, V, u, W) => Math.sqrt(u / speedAt(x, V, u, W));
/** Pressure above ambient along the stream. Friction is spread like the change of speed behind the disk. */
export function pressureAt(x, V, u, W, loss = 0, rho = RHO) { const s = speedAt(x, V, u, W); if (x < 0) return 0.5 * rho * (V * V - s * s); const J = jump(V, W, loss, rho), heat = J - 0.5 * rho * (W * W - V * V); return 0.5 * rho * (V * V - s * s) + J - heat * rise(x); }
/** Positions at equal time steps of air leaving x0, times counted in radii/unit speed. Returns pos(time). */
export function traveller(x0, x1, V, u, W, n = 400) { const X = new Float64Array(n + 1), T = new Float64Array(n + 1), h = (x1 - x0) / n; for (let i = 0; i <= n; i++) { X[i] = x0 + i * h; if (i) T[i] = T[i - 1] + h / speedAt(X[i] - h / 2, V, u, W); }
  const at = (t) => { let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (T[m] <= t) a = m; else b = m; } return X[a] + ((X[b] - X[a]) * (t - T[a])) / (T[b] - T[a]); }; return { at, total: T[n] }; }

/** The wind (speed 1, energy 1 per disk area) shared out, when `share` of the slowing happens before the disk and the wake keeps the speed k. */
export function windBudget(k, share = 0.5) { const u = 1 - share * (1 - k), work = 2 * u * u * (1 - k), wake = u * k * k, round = 1 - u; return { u, work, wake, round, heat: 1 - round - wake - work, given: u * (1 - k * k) }; }
/** The wake speed at which the disk's work is greatest, and that work: 8/(27 share), for share ≥ 1/3. */
export const bestWake = (share = 0.5) => ({ k: 1 - 1 / (3 * share), work: 8 / (27 * share) });

/** Propeller: thrust coefficient T/(rho n²D⁴) and advance ratio J = V/(nD) give the wake speed and the ideal efficiency. */
export const loading = (J, CT) => CT / (J * J);
export const wakeRatio = (load) => Math.sqrt(1 + (8 / Math.PI) * load);
export const idealEta = (load) => 2 / (1 + wakeRatio(load));
export function shaft([J, eta, CT]) { const load = loading(J, CT), ideal = idealEta(load), wake = eta / ideal - eta; return { J, eta, CT, load, ideal, ratio: wakeRatio(load), wake, rest: 1 - eta - wake }; }

/* ── 7.4 ── */
export function hover(mass, D, rho, g) { const T = mass * g, A = (Math.PI * D * D) / 4, v = Math.sqrt(T / (2 * rho * A)); return { T, A, v, P: T * v, flow: rho * A * v, load: T / A }; }
/** Ideal torque (= power) coefficient of a hovering rotor. */
export const idealCQ = (CT) => CT ** 1.5 / Math.SQRT2;
export const merit = (CT, CQ) => idealCQ(CT) / CQ;
/** Two-part estimate: k times the ideal, plus the torque measured at zero thrust. */
export const twoPart = (CT, zero, k = 1) => k * idealCQ(CT) + zero;
const line = (x, y) => { const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let a = 0, b = 0; x.forEach((q, i) => { a += (q - mx) * (y[i] - my); b += (q - mx) ** 2; }); return [a / b, my - (a / b) * mx]; };
/** Typical miss in % (root mean square of the relative error) over the rows with thrust. */
export const miss = (rows, f) => { const r = rows.filter((x) => x[1] > 0); return 100 * Math.sqrt(r.reduce((s, x) => s + (f(x[1]) / x[2] - 1) ** 2, 0) / r.length); };
/** The rival: the straight line torque = a + b·thrust, both numbers free, with the least typical miss (as `miss` counts it: least squares of (a + b·t)/q − 1). */
export function rival(rows) { let uu = 0, uw = 0, ww = 0, u1 = 0, w1 = 0; for (const [, t, q] of rows) if (t > 0) { const u = 1 / q, w = t / q; uu += u * u; uw += u * w; ww += w * w; u1 += u; w1 += w; } const det = uu * ww - uw * uw, a = (u1 * ww - uw * w1) / det, b = (uu * w1 - uw * u1) / det; return (t) => a + b * t; }
export const bestK = (blades) => { const { rows } = HOVER[blades]; return line(rows.map((r) => idealCQ(r[1])), rows.map((r) => r[2])); };

/** Ground: thrust carried at a given torque above the zero-lift torque, by straight lines between the readings. */
export const HEIGHTS = [0.25, 0.5, 1, 1.5, 2];
export const carried = (rows, q) => lerp(rows.map((r) => r[1]), rows.map((r) => r[0]), q);
export const reference = { two: GROUND[2], open: FREE };
export const groundGain = (h, q, ref) => carried(GROUND[h], q) / carried(reference[ref], q);
/** Cheeseman and Bennett's rule for hover, thrust near the ground ÷ thrust far from it at the same power; no value at or below z/R = 1/4. */
export const imageRule = (h) => (h > 0.25 ? 1 / (1 - 1 / (4 * h) ** 2) : NaN);

/** Vertical flight, unit: the induced speed in hover. d = speed of descent (negative: climb). Momentum theory has a one-way stream only for d ≤ 0 and d ≥ 2. */
export const induced = (d) => (d <= 0 ? d / 2 + Math.sqrt((d * d) / 4 + 1) : d >= 2 ? d / 2 - Math.sqrt((d * d) / 4 - 1) : NaN);
/** Air speed through the rotor far on the inflow side above, at the disk and far below, counted downwards, seen from the rotor. */
export const stations = (d, v) => [-d, v - d, 2 * v - d];
export const oneWay = (s) => s.every((x) => x >= -1e-9) || s.every((x) => x <= 1e-9);
/** Mean of a run's hover readings of the torque above that at zero thrust; null if the run has no torques. */
export const hoverTorque = (rows) => { const z = rows.filter((r) => r[0] === 0 && r[2] !== null); return z.length ? z.reduce((s, r) => s + r[2], 0) / z.length : null; };
/** All readings of one rotor: { d, v, p, run, rpm, twice } with p = torque above that at zero thrust ÷ its hover value in the same run; twice: that hover value is a mean of two readings. */
export const descent = Object.fromEntries(Object.entries(DESCENT).map(([k, { runs }]) => [k, runs.flatMap(({ run, rpm, rows }) => { const h = hoverTorque(rows), twice = rows.filter((r) => r[0] === 0).length > 1; return rows.map(([d, v, q]) => ({ d, v, p: q === null ? null : q / h, run, rpm, twice })); }).sort((a, b) => a.d - b.d)]));
/** The nearest reading that has both numbers. */
export const nearest = (rows, d) => rows.filter((r) => r.v !== null && r.p !== null).reduce((a, r) => (Math.abs(r.d - d) < Math.abs(a.d - d) - 1e-9 ? r : a));
/** Induced speed in hover (m/s) of the 6 ft rotors at thrust coefficient 0.002: tip speed · sqrt(CT/2). */
export const hoverUnit = (rpm) => ((2 * Math.PI * rpm) / 60) * 0.9144 * Math.sqrt(0.001);
/** Roughly by how much a stream of Mach number m changes the density of the gas, as a share (good for small m only). */
export const squeeze = (m) => (m * m) / 2;
export const peak = (rows) => rows.reduce((a, r) => (r.v > a.v ? r : a));
