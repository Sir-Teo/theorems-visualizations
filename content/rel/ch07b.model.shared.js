// Models for REL 7.6, 7.7, 7.10 and 7.11: geodesics on surfaces and in Schwarzschild spacetime, proper time, normal coordinates, tides.
// Signature (+,−,−,−), G = c = 1 and M = 1 unless a function says SI. Surfaces in space keep their positive metric.
export const TAU = 2 * Math.PI, RAD = Math.PI / 180, C = 299792458;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => { const n = Math.hypot(...a); return a.map((x) => x / n); };
/** One classical Runge–Kutta step for y' = F(y). */
function rk4(F, y, h) { const n = y.length, at = (k, g) => { const z = new Array(n); for (let i = 0; i < n; i++) z[i] = y[i] + g * k[i]; return z; }, a = F(y), b = F(at(a, h / 2)), c = F(at(b, h / 2)), d = F(at(c, h)), z = new Array(n); for (let i = 0; i < n; i++) z[i] = y[i] + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i]); return z; }

/* ── Surfaces in space, as level sets F = 0 ── each gives grad F and the bilinear form v·(Hess F)·w. */
export const RING = { R: 2, a: 1 }, HILL = { h: 1.1, w: 0.8 };
export const SURFACES = {
  sphere: { grad: (x) => x, hess: (x, v, w) => dot(v, w) },
  cylinder: { grad: (x) => [x[0], x[1], 0], hess: (x, v, w) => v[0] * w[0] + v[1] * w[1] },
  ring: {
    grad: ([x, y, z]) => { const p = Math.hypot(x, y), A = 1 - RING.R / p; return [A * x, A * y, z]; },
    hess: ([x, y], v, w) => { const p = Math.hypot(x, y), A = 1 - RING.R / p, a = (x * v[0] + y * v[1]) / p, b = (x * w[0] + y * w[1]) / p; return a * b + A * (v[0] * w[0] + v[1] * w[1] - a * b) + v[2] * w[2]; },
  },
  saddle: { grad: ([x, y]) => [-x, y, 1], hess: (x, v, w) => v[1] * w[1] - v[0] * w[0] }, // z = (x² − y²)/2
  hill: {
    grad: ([x, y]) => { const q = (2 * HILL.h * Math.exp(-(x * x + y * y) / HILL.w ** 2)) / HILL.w ** 2; return [q * x, q * y, 1]; },
    hess: ([x, y], v, w) => { const q = (2 * HILL.h * Math.exp(-(x * x + y * y) / HILL.w ** 2)) / HILL.w ** 2; return q * (v[0] * w[0] + v[1] * w[1]) - ((2 * q) / HILL.w ** 2) * (x * v[0] + y * v[1]) * (x * w[0] + y * w[1]); },
  },
};
export const hillHeight = (x, y) => HILL.h * Math.exp(-(x * x + y * y) / HILL.w ** 2);
export const ringPoint = (th, ph) => { const W = RING.R + RING.a * Math.cos(th); return [W * Math.cos(ph), W * Math.sin(ph), RING.a * Math.sin(th)]; };
export const ringK = (th) => Math.cos(th) / (RING.a * (RING.R + RING.a * Math.cos(th)));
/** Walk a length s on a surface from x along v, in n steps; `steer` is the geodesic curvature (0 = geodesic). `w` is a tangent arrow carried along by parallel transport.
 *  The acceleration of a geodesic has no part along the surface: x'' = −(v·Hess F·v) grad F / |grad F|². Returns rows [x, v, w]. */
export function walk(name, x, v, s, { steer = 0, n = 300, stop = () => false } = {}) {
  const { grad, hess } = SURFACES[name], out = [[x, v, v]]; let y = [...x, ...v, ...v];
  const F = (y) => { const p = y.slice(0, 3), u = y.slice(3, 6), w = y.slice(6, 9), g = grad(p), G = dot(g, g), a = -hess(p, u, u) / G, b = -hess(p, w, u) / G, t = steer ? cross(g, u).map((q) => (steer * q) / Math.sqrt(G)) : [0, 0, 0]; return [...u, a * g[0] + t[0], a * g[1] + t[1], a * g[2] + t[2], b * g[0], b * g[1], b * g[2]]; };
  for (let i = 0; i < n; i++) { y = rk4(F, y, s / n); if (stop(y)) break; out.push([y.slice(0, 3), y.slice(3, 6), y.slice(6, 9)]); }
  return out;
}
/** Angle in degrees from the carried arrow w to the tangent v, about the surface normal. */
export function drift(name, [x, v, w]) { const n = unit(SURFACES[name].grad(x)); return Math.atan2(dot(cross(w, v), n), dot(v, w)) / RAD; }

/* ── Geodesics in the plane θ = 90° of Schwarzschild ── y = [t, r, φ, t', r', φ'] */
const lapse = (r) => 1 - 2 / r;
export function planeRHS(y, push = 0) {
  const r = y[1], f = 1 - 2 / r, [, , , a, b, c] = y, out = [a, b, c, (-2 / (r * r * f)) * a * b, (-f / (r * r)) * a * a + (b * b) / (r * r * f) + r * f * c * c, (-2 / r) * b * c];
  if (push) { const vr = b / Math.sqrt(f), vp = r * c, n = Math.hypot(vr, vp) || 1; out[4] -= (push * Math.sqrt(f) * vp) / n; out[5] += (push * vr) / (n * r); } // a sideways thrust: unit vector across the motion, in the plane, at right angles to the tangent
  return out;
}
export const square = (y) => { const f = lapse(y[1]); return f * y[3] ** 2 - y[4] ** 2 / f - y[1] ** 2 * y[5] ** 2; };
export const energy = (y) => lapse(y[1]) * y[3], angular = (y) => y[1] ** 2 * y[5];
export const ORBIT = { r: 10, time: 800, edge: 3 };
/** Orbit started at r = 10 across the radius with angular momentum L per unit mass; RK4 with step h in proper time, up to the last step that ends within `time`. */
export function orbit(L, h, push = 0, time = ORBIT.time) {
  const r = ORBIT.r, E = Math.sqrt(lapse(r) * (1 + (L / r) ** 2)), rows = []; let y = [0, r, 0, E / lapse(r), 0, L / r ** 2]; const n = Math.floor(time / h + 1e-9); rows.push(y);
  for (let i = 0; i < n; i++) { y = rk4((z) => planeRHS(z, push), y, h); if (!(y[1] > ORBIT.edge && Math.abs(square(y)) < 1e6)) return { rows, h, ended: 'in' }; if (y[1] > 400) return { rows, h, ended: 'out' }; rows.push(y); }
  return { rows, h, ended: null };
}
/** [r, φ] of a computed orbit at proper time tau, between its steps by the cubic that fits places and rates at both ends. */
export function orbitAt({ rows, h }, tau) {
  const k = Math.max(0, Math.min(rows.length - 2, Math.floor(tau / h))), a = rows[k], b = rows[k + 1], u = tau / h - k, w = [(1 + 2 * u) * (1 - u) ** 2, u * (1 - u) ** 2 * h, u * u * (3 - 2 * u), u * u * (u - 1) * h];
  return [1, 2].map((j) => w[0] * a[j] + w[1] * a[j + 3] + w[2] * b[j] + w[3] * b[j + 3]);
}
/** For every step of an orbit, its distance from a reference orbit at the same proper time. */
export const strayed = (o, ref) => o.rows.map((y, i) => { const p = xy(y), q = xy([0, ...orbitAt(ref, i * o.h)]); return Math.hypot(p[0] - q[0], p[1] - q[1]); });
export const xy = (y) => [y[1] * Math.cos(y[2]), y[1] * Math.sin(y[2])];
/** A ray or a clock that starts at x = −14, height b, along +x, with speed v (1 = light) for a hovering observer there. Affine parameter λ in units in which that observer finds t̂' = 1. */
export const RAY = { x: -14, step: 0.02, edge: 2.5 };
export function ray(b, v) {
  const r = Math.hypot(RAY.x, b), ph = Math.atan2(b, RAY.x), f = lapse(r), rows = []; let y = [0, r, ph, 1 / Math.sqrt(f), v * Math.sqrt(f) * Math.cos(ph), (-v * Math.sin(ph)) / r]; rows.push(y);
  for (let i = 0; i < 6000; i++) { y = rk4((z) => planeRHS(z), y, RAY.step); if (!(y[1] > RAY.edge)) return { rows, ended: 'in' }; rows.push(y); if (y[1] > r) return { rows, ended: 'out' }; }
  return { rows, ended: 'round' };
}
/** The geodesic equation tested on the same curve with another parameter s (array, increasing): x'' + Γx'x' from differences between neighbours, split into κ x' and the rest. */
export function residual(rows, s) {
  const h = RAY.step, n = rows.length, rate = (i) => (s[i + 1] - s[i - 1]) / (2 * h), T = rows.map((y, i) => (i && i < n - 1 ? [y[3], y[4], y[5]].map((u) => u / rate(i)) : null)), out = [];
  for (let i = 2; i < n - 2; i++) {
    const y = rows[i], z = [y[0], y[1], y[2], ...T[i]], g = planeRHS(z), D = [0, 1, 2].map((k) => (T[i + 1][k] - T[i - 1][k]) / (2 * h * rate(i)) - g[3 + k]), k = D[0] / z[3], f = lapse(y[1]);
    out.push({ i, along: k, across: Math.hypot((D[1] - k * z[4]) / Math.sqrt(f), y[1] * (D[2] - k * z[5])), square: square(z) });
  }
  return out;
}

/* ── Proper time ── */
/** Hovering, orbiting and thrown clocks that part and meet at r0; the trip lasts one turn of the orbit. */
export function threeClocks(r0) {
  const dt = TAU * r0 ** 1.5, table = (x, n = 240) => { const rm = r0 / x, e = Math.acos(Math.sqrt(x)), k = Math.sqrt(1 - 2 / rm), S = Math.sqrt(rm ** 3 / 2), rate = (h) => { const c = Math.cos(h) ** 2; return [2 * S * c, (2 * S * k * c) / (1 - 2 / (rm * c)), rm * c]; }; let t = 0, tau = 0, a = rate(-e); const rows = [[0, 0, r0]], d = (2 * e) / n; for (let i = 0; i < n; i++) { const h = -e + i * d, m = rate(h + d / 2), b = rate(h + d); tau += (d / 6) * (a[0] + 4 * m[0] + b[0]); t += (d / 6) * (a[1] + 4 * m[1] + b[1]); rows.push([t, tau, b[2]]); a = b; } return { rows, t, tau, rm }; };
  let lo = 0.02, hi = 0.98; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (table(m, 60).t > dt) lo = m; else hi = m; }
  const T = table((lo + hi) / 2); return { dt, hover: dt * Math.sqrt(1 - 2 / r0), orbit: dt * Math.sqrt(1 - 3 / r0), thrown: T.tau, top: T.rm, rows: T.rows };
}
/** Longest proper time along a given path in a static field when the trip must last T: lengths l' and lapse f at equal steps d of the path parameter (midpoints). dt = E l'/√(f(E²−f)). Null if even light is too slow. */
export function bestTiming(l, f, d, T) {
  const top = Math.max(...f), sum = (q) => { let s = 0; for (let i = 0; i < l.length; i++) s += (l[i] * Math.sqrt(top + q)) / Math.sqrt(f[i] * (top + q - f[i])); return s * d; };
  if (sum(1e9) > T) return null; let lo = -40, hi = 20; for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; if (sum(Math.exp(m)) > T) lo = m; else hi = m; }
  const q = top + Math.exp((lo + hi) / 2); let tau = 0; for (let i = 0; i < l.length; i++) tau += (l[i] * Math.sqrt(f[i])) / Math.sqrt(q - f[i]); return tau * d;
}
export const LAP = { r: 10 };
export const inPlaneAngle = (r) => 360 / Math.sqrt(1 - 6 / r); // first conjugate point for bends within the plane (Sokołowski)
/** Proper time of an orbit piece of `deg` degrees at r = 10, bent by e: kind 'out' tilts it out of its plane by e·sin(πs) rad, 'in' changes r by the factor 1 + e·sin(2πs). Trip time stays that of the orbit. */
export function bentOrbit(kind, deg, e, n = 160) {
  const r = LAP.r, P = deg * RAD, T = P * r ** 1.5, l = new Float64Array(n), f = new Float64Array(n), d = 1 / n;
  for (let i = 0; i < n; i++) { const s = (i + 0.5) / n; if (kind === 'out') { const a = Math.PI * s; l[i] = r * Math.hypot(e * Math.PI * Math.cos(a), P * Math.cos(e * Math.sin(a))); f[i] = lapse(r); } else { const a = TAU * s, R = r * (1 + e * Math.sin(a)); f[i] = lapse(R); l[i] = Math.hypot((r * e * TAU * Math.cos(a)) / Math.sqrt(f[i]), R * P); } }
  return bestTiming(l, f, d, T);
}
export const orbitTau = (deg) => deg * RAD * LAP.r ** 1.5 * Math.sqrt(1 - 3 / LAP.r);
/** Flat universe closed with length L: path x = nLt/T + w sin(2πt/T) from (0, x) to (T, x) after n turns. Largest |w| for a clock, and the proper time. */
export const widest = (T, L, n) => Math.max(0, (T - n * L) / TAU);
export function woundTime(T, L, n, w, m = 400) { let s = 0; for (let i = 0; i < m; i++) { const v = (n * L) / T + ((TAU * w) / T) * Math.cos((TAU * (i + 0.5)) / m); s += Math.sqrt(Math.max(0, 1 - v * v)); } return (s * T) / m; }

/* ── Normal coordinates ── */
/** The ring along its meridian from tube angle th0: squared length across, in normal coordinates and in the ring's own angles (both 1 at the point), at signed distance s. */
export function across(th0, s) { const n = Math.max(20, Math.ceil(Math.abs(s) * 60)); let y = [0, 1, th0]; for (let i = 0; i < n; i++) y = rk4(([J, p, th]) => [p, -ringK(th) * J, 1], y, s / n); const W = RING.R + Math.cos(th0 + s), W0 = RING.R + Math.cos(th0); return { normal: (y[0] / s) ** 2 - 1, angles: (W / W0) ** 2 - 1 }; }
/** Christoffel symbols of Schwarzschild applied twice to a vector u at [t, r, θ, φ]. */
function gammaUU([, r, th], [a, b, c, d]) { const f = 1 - 2 / r, s = Math.sin(th), q = Math.cos(th); return [(2 * a * b) / (r * r * f), (f * a * a) / (r * r) - (b * b) / (r * r * f) - r * f * (c * c + s * s * d * d), (2 * b * c) / r - s * q * d * d, (2 * b * d) / r + ((2 * q) / s) * c * d]; }
const ETA = [1, -1, -1, -1];
/** End point of the geodesic that leaves r0 (equator, frame of a hovering observer: time, outward, two sideways) with tangent X, after unit parameter. */
export function exponential(r0, X, n = 20) { const f = lapse(r0), g = Math.sqrt(f); let y = [0, r0, Math.PI / 2, 0, X[0] / g, X[1] * g, X[2] / r0, X[3] / r0]; const F = (z) => { const u = z.slice(4), a = gammaUU(z, u); return [u[0], u[1], u[2], u[3], -a[0], -a[1], -a[2], -a[3]]; }; for (let i = 0; i < n; i++) y = rk4(F, y, 1 / n); return y.slice(0, 4); }
/** (g − η)/q² at the point q·dir of normal coordinates, measured by differencing neighbouring geodesics (fourth order): `one` at that point, `both` averaged with the opposite point. */
export function measureBoth(r0, dir, q) {
  const h = 0.02, at = (X) => { const J = [0, 1, 2, 3].map((k) => { const go = (d) => { const p = X.slice(); p[k] += d; return exponential(r0, p); }, a = go(h), b = go(-h), c = go(2 * h), d = go(-2 * h); return a.map((x, i) => (8 * (x - b[i]) - (c[i] - d[i])) / (12 * h)); }), [, r, th] = exponential(r0, X), f = lapse(r), G = [f, -1 / f, -r * r, -((r * Math.sin(th)) ** 2)]; return J.map((u, a) => J.map((w, b) => (G[0] * u[0] * w[0] + G[1] * u[1] * w[1] + G[2] * u[2] * w[2] + G[3] * u[3] * w[3] - (a === b ? ETA[a] : 0)) / (q * q))); };
  const one = at(dir.map((x) => q * x)), B = at(dir.map((x) => -q * x)); return { one, both: one.map((row, i) => row.map((x, j) => (x + B[i][j]) / 2)) };
}
export const measuredMetric = (r0, dir, q, both = false) => measureBoth(r0, dir, q)[both ? 'both' : 'one'];
/** Riemann tensor R_abcd (all indices down, +−−−) of Schwarzschild in the hovering frame, in units M/r³. */
export const RIEMANN = (() => { const R = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => [0, 0, 0, 0]))); for (const [a, b, v] of [[0, 1, 2], [0, 2, -1], [0, 3, -1], [2, 3, -2], [1, 2, 1], [1, 3, 1]]) { R[a][b][a][b] = R[b][a][b][a] = v; R[a][b][b][a] = R[b][a][a][b] = -v; } return R; })();
/** −(1/3) R_manb n^a n^b in units M/r³. */
export const predictedMetric = (n) => [0, 1, 2, 3].map((m) => [0, 1, 2, 3].map((k) => { let s = 0; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) s += RIEMANN[m][a][k][b] * n[a] * n[b]; return -s / 3; }));
export const largest = (A) => Math.max(...A.flat().map(Math.abs));

/* ── Tides ── SI */
export const GM = { earth: 3.98600435507e14, sun: 1.32712440041279419e20 }, EARTH = { mean: 6371008.4, equator: 6378136.6 }, EOTVOS = 1e-9; // JPL DE440 and JPL planetary parameters
export const stretch = (r, gm = GM.earth) => (2 * gm) / r ** 3; // s⁻², outward; the two sideways values are −half of it
/** Accelerations per unit gap (up–down, sideways, sideways) in units of GM/R³ in and around a uniform ball, at x = r/R. */
export const ballTides = (x) => (x < 1 ? [-1, -1, -1] : [2 / x ** 3, -1 / x ** 3, -1 / x ** 3]);
/** The same for a freely falling observer outside a black hole, in units 1/M²: radial fall, or a circular orbit (outward, along the orbit, out of its plane). */
export function holeTides(r, circular) { const k = 1 / r ** 3, q = circular ? 3 / (r - 3) : 0; return [(2 + q) * k, -k, -(1 + q) * k]; }
/** Gap in time when the gradient g (s⁻²; positive pulls apart) stays the same. Difference from the start, divided by the start; accurate for tiny values. */
export const gapGrowth = (g, t) => { const u = Math.sqrt(Math.abs(g)) * t; return g >= 0 ? 2 * Math.sinh(u / 2) ** 2 : -2 * Math.sin(u / 2) ** 2; };
/** Rosi et al. 2015: vertical gradients (1e-6 s⁻², acceleration counted downward, height upward) between neighbouring atom clouds, and their distance. */
export const ROSI = { lower: [-4.112, 0.008], upper: [0.223, 0.003], apart: [0.3098, 0.0002], change: [13.99, 0.03], simulated: 13.97 };
/** Two geodesics that start side by side and parallel, a straight-line gap w apart, on sphere, cylinder or saddle. Rows [s, gap, gap by ξ'' = −Kξ]. */
export function neighbours(name, w, s, n = 260) {
  const h = w / 2, start = name === 'sphere' ? (e) => [[Math.sqrt(1 - h * h), e * h, 0], [0, 0, 1]] : name === 'cylinder' ? (e) => [[1, 0, e * h], [0, 1, 0]] : (e) => [[0, e * h, -(h * h) / 2], [1, 0, 0]];
  const A = walk(name, ...start(1), s, { n }), B = walk(name, ...start(-1), s, { n }), axis = name === 'sphere' ? 1 : name === 'cylinder' ? 2 : 1;
  const mid = name === 'saddle' ? walk('saddle', [0, 0, 0], [1, 0, 0], s, { n }) : null, K = (x) => (name === 'sphere' ? 1 : name === 'cylinder' ? 0 : -1 / (1 + x * x) ** 2);
  let y = [w, 0, 0]; const law = [w]; for (let i = 0; i < n; i++) { y = rk4(([g, p, x]) => [p, -K(x) * g, name === 'saddle' ? 1 / Math.sqrt(1 + x * x) : 0], y, s / n); law.push(y[0]); }
  return { A, B, mid, rows: A.map((a, i) => [(i * s) / n, a[0][axis] - B[i][0][axis], law[i]]), K: A.map((_, i) => K(mid ? mid[i][0][0] : 0)) };
}
