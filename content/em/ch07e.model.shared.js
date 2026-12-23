// Models for EM 7.17-7.20: exact field of a circular loop, dipole and pair of poles; a pivoted moment with spin and friction; forces on small loops;
// the Stern-Gerlach plate; multipole terms of a plane loop; precession rates. SI units unless a name says cm.
import { ellipE, ellipK } from '../../assets/js/viz/math.js';
import { CODATA, EARTH, EARTH_RADIUS, PARTICLES, STERN } from './ch07e.data.shared.js';
export const MU0 = CODATA.mu0, TAU = 2 * Math.PI, K4 = MU0 / (4 * Math.PI);
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* ── fields of a loop, a point dipole and two poles; cylindrical (rho, z), moment along +z ── */
/** Circular loop of radius R with current I: [B_rho, B_z] in tesla. */
export function loopB(R, I, rho, z) {
  const p = Math.abs(rho), far = (R + p) ** 2 + z * z, near = (R - p) ** 2 + z * z, k = 4 * R * p / far, c = (MU0 * I) / (TAU * Math.sqrt(far));
  if (p < 1e-5 * R) { const q = R * R + z * z, b = (MU0 * I * R * R) / (2 * q ** 1.5); return [(1.5 * b * z * rho) / q, b]; }
  const K = ellipK(k), E = ellipE(k);
  return [(Math.sign(rho) * c * z * (-K + ((R * R + p * p + z * z) / near) * E)) / p, c * (K + ((R * R - p * p - z * z) / near) * E)];
}
/** Vector potential A_phi of the same loop (T m). */
export function loopA(R, I, rho, z) {
  const far = (R + rho) ** 2 + z * z, k = (4 * R * rho) / far; if (rho === 0) return 0;
  const f = k < 1e-3 ? (Math.PI / 2) * k * k * (1 / 16 + (3 * k) / 64 + (75 * k * k) / 2048) : (1 - k / 2) * ellipK(k) - ellipE(k);
  return ((MU0 * I) / (Math.PI * Math.sqrt(k))) * Math.sqrt(R / rho) * f;
}
export function dipoleB(m, rho, z) { const r2 = rho * rho + z * z, r = Math.sqrt(r2), c = (K4 * m) / (r2 * r2 * r); return [3 * c * rho * z, c * (3 * z * z - r2)]; }
/** Two magnetic poles, +m/d at z = d/2 and -m/d at z = -d/2: the field mu0 H. */
export function poleB(d, m, rho, z) { const q = (K4 * m) / d, a = z - d / 2, b = z + d / 2, A = (rho * rho + a * a) ** 1.5, C = (rho * rho + b * b) ** 1.5; return [q * rho * (1 / A - 1 / C), q * (a / A - b / C)]; }
/** Integral of B_z over a ball of radius a round the centre, in units of mu0 m; exact. Once the ball holds the source: 2/3 for the loop, -1/3 for the poles.
 *  A smaller ball holds no source, so the mean of B in it is B at the centre. (The tests add up the potentials on the surface.) */
export const ballLoop = (R, a) => (2 / 3) * Math.min(1, a / R) ** 3;
export const ballPoles = (d, a) => (-1 / 3) * Math.min(1, (2 * a) / d) ** 3;
/** Field line through (x0, 0), followed upward against F until it comes back to the plane z = 0 or stop() says so. */
export function lineUp(F, x0, h, stop = () => false, n = 1500) {
  const pts = [[x0, 0]]; let x = x0, z = 0; const dir = (a, b) => { const [u, w] = F(a, b), q = Math.hypot(u, w) || 1; return [-u / q, -w / q]; };
  for (let i = 0; i < n; i++) { const [a, b] = dir(x, z), [c, d] = dir(x + (h * a) / 2, z + (h * b) / 2), px = x, pz = z; x += h * c; z += h * d; if (z <= 0 && i > 1) { const t = pz / (pz - z); pts.push([px + t * (x - px), 0]); break; } pts.push([x, z]); if (stop(x, z)) break; }
  return pts;
}
/** Where the loop's line with the same flux number as the dipole line that crosses the plane at xe crosses it, outside the wire. */
export function matchLoop(R, xe) { const want = 1 / (4 * Math.PI * xe), I = 1 / (Math.PI * R * R), f = (x) => (x * loopA(R, I, x, 0)) / MU0 - want; let a = R * (1 + 1e-9), b = Math.max(3 * R, 3 * xe); for (let i = 0; i < 70; i++) { const c = (a + b) / 2; if (f(c) > 0) a = c; else b = c; } return (a + b) / 2; }
/** The same for two poles a distance d apart; null when no line carries that number. */
export function matchPoles(d, xe) { const c = d / xe; return c >= 2 ? null : (d / 2) * Math.sqrt((2 / c) ** 2 - 1); }
/** |B - B_dipole| / |B_dipole| of a loop at distance r and angle th from its axis. */
export function loopError(R, r, th) { const x = r * Math.sin(th), z = r * Math.cos(th), a = loopB(R, 1 / (Math.PI * R * R), x, z), b = dipoleB(1, x, z); return Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.hypot(...b); }

/* ── Earth ── */
export function earth(i) {
  const [year, g, a, b, ...rest] = EARTH[i], B0 = Math.hypot(g, a, b), deg = [Math.SQRT2 * B0, ...rest[0]], rad = 180 / Math.PI;
  return { year, B0, moment: (4 * Math.PI * EARTH_RADIUS ** 3 * B0 * 1e-9) / MU0, tilt: Math.acos(-g / B0) * rad, lat: 90 - Math.acos(-g / B0) * rad, lon: Math.atan2(-b, -a) * rad, dipole: (r) => deg[0] / r ** 3, rest: (r) => Math.sqrt(deg.slice(1).reduce((s, q, k) => s + (q / r ** (k + 4)) ** 2, 0)) };
}
export const share = (e, r) => { const d = e.dipole(r) ** 2, o = e.rest(r) ** 2; return d / (d + o); };

/* ── 7.18: a pivoted moment ── */
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const COIL = { m: 0.01, I: 1e-7 }; // our choice: 100 turns of 1 cm2 carrying 1 A, on a light frame
/** dL/dt = m x B - c w with L = S n + I w, w = n x dn/dt; released at rest at the angle th0 from B (along z). Rows [t, nx, ny, nz]. */
export function pivot({ B, S = 0, c = 0, th0, T = 20, dt = 0.008, keep = 3 }) {
  const { m, I } = COIL, f = (y) => { const n = [y[0], y[1], y[2]], L = [y[3], y[4], y[5]], s = dot(L, n) / dot(n, n), w = L.map((q, k) => (q - s * n[k]) / I), dn = cross(w, n); return [...dn, m * B * n[1] - c * w[0], -m * B * n[0] - c * w[1], -c * w[2]]; };
  const n0 = [Math.sin(th0), 0, Math.cos(th0)]; let y = [...n0, ...n0.map((q) => S * q)]; const rows = [[0, ...n0]], N = Math.round(T / dt), add = (a, k, h) => a.map((q, i) => q + h * k[i]);
  for (let i = 1; i <= N; i++) { const a = f(y), b = f(add(y, a, dt / 2)), d = f(add(y, b, dt / 2)), e = f(add(y, d, dt)); y = y.map((q, j) => q + (dt / 6) * (a[j] + 2 * b[j] + 2 * d[j] + e[j])); const l = Math.hypot(y[0], y[1], y[2]); y[0] /= l; y[1] /= l; y[2] /= l; if (i % keep === 0) rows.push([i * dt, y[0], y[1], y[2]]); }
  return { rows, state: y, energy: (() => { const n = y.slice(0, 3), L = y.slice(3), s = dot(L, n), w2 = L.reduce((q, l, k) => q + ((l - s * n[k]) / I) ** 2, 0); return 0.5 * I * w2 - m * B * n[2]; })(), spin: dot(y.slice(3), y.slice(0, 3)) };
}
/** How far the angle still swings at the end: height of its last maximum, if the run has gone on for less than 1.5 swings since. Without a swing (it creeps), the last angle.
 *  The release at rest counts as the first maximum. */
export function lastSwing(angle) {
  const tops = [0]; for (let i = 1; i < angle.length - 1; i++) if (angle[i] > angle[i - 1] && angle[i] >= angle[i + 1]) tops.push(i);
  const [a, b] = tops.slice(-2), swing = tops.length > 1 && angle.length - 1 - b < 1.5 * (b - a); return { late: swing ? angle[b] : angle.at(-1), swing };
}

/* ── 7.18: force on a small moment on the axis of one coil, or of a Helmholtz pair ── */
export const SOURCE = { R: 0.05, NI: 1000 };
/** Field (Bx, By, Bz) of the coils at a point; the second coil sits at z = R. */
export function coilB(two, x, y, z) { const p = Math.hypot(x, y), a = loopB(SOURCE.R, SOURCE.NI, p, z), b = two ? loopB(SOURCE.R, SOURCE.NI, p, z - SOURCE.R) : [0, 0], q = p ? (a[0] + b[0]) / p : 0; return [q * x, q * y, a[1] + b[1]]; }
const one = (z) => { const { R, NI } = SOURCE, q = R * R + z * z, b = (MU0 * NI * R * R) / (2 * q ** 1.5); return [b, (-3 * z * b) / q]; };
export const axisB = (two, z) => { const a = one(z), b = two ? one(z - SOURCE.R) : [0, 0]; return [a[0] + b[0], a[1] + b[1]]; };
export const FIXED = 0.01, ALPHA = FIXED / axisB(false, 0)[0];
/** Dipole formula: [F_x, F_z] on a fixed moment tilted by th, or on an induced one (m = alpha B, straight). */
export function pull(two, z, { induced = false, th = 0 } = {}) { const [B, G] = axisB(two, z), m = induced ? ALPHA * B : FIXED; return induced ? [0, m * G] : [-0.5 * m * Math.sin(th) * G, m * Math.cos(th) * G]; }
/** The same force added up from I dl x B on a flat ring of radius a. */
export function pullSum(two, z, a, { induced = false, th = 0 } = {}, n = 72) {
  const m = induced ? ALPHA * axisB(two, z)[0] : FIXED, t = induced ? 0 : th, I = m / (Math.PI * a * a), u = [Math.cos(t), 0, -Math.sin(t)], F = [0, 0, 0];
  for (let i = 0; i < n; i++) { const q = (TAU * (i + 0.5)) / n, c = Math.cos(q), s = Math.sin(q), dl = u.map((e, k) => (-s * e + (k === 1 ? c : 0)) * ((TAU * a) / n)), f = cross(dl, coilB(two, a * c * u[0], a * s, z + a * c * u[2])); for (let k = 0; k < 3; k++) F[k] += I * f[k]; }
  return [F[0], F[2]];
}

/* ── 7.18: Stern and Gerlach ── */
const MASS = STERN.mass * CODATA.u, VT = Math.sqrt((2 * CODATA.kB * STERN.temperature) / MASS);
export const RMS = VT * Math.SQRT2;
/** Gradient in T/m at a distance (mm) from the edge: straight lines between the measured points on log-log paper. */
export function gradient(x) { const P = STERN.gradient; let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]], t = Math.log(x / a[0]) / Math.log(b[0] / a[0]); return 1000 * a[1] * (b[1] / a[1]) ** t; }
/** Sideways shift (mm) at the plate of silver with moment muB along the gradient G (T/m) and speed v. */
export const bend = (G, v, y = STERN.length + STERN.after) => { const a = (CODATA.muB * G) / MASS, L = STERN.length, t = Math.min(y, L) / v; return 1000 * (0.5 * a * t * t + a * t * (Math.max(0, y - L) / v)); };
/** Speeds that cut the beam (density v^3 exp(-v^2/VT^2)) into n equal parts. */
export function speeds(n = 400) { const cdf = (s) => 1 - (1 + s * s) * Math.exp(-s * s); return seq(n, (i) => { let a = 0, b = 6; for (let k = 0; k < 50; k++) { const c = (a + b) / 2; if (cdf(c) < (i + 0.5) / n) a = c; else b = c; } return VT * a; }); }
export const widths = (slit) => [slit * (1 + STERN.plate / STERN.slits), Math.sqrt((4 * STERN.pinhole) / Math.PI) * (STERN.plate / STERN.slits)]; // shadow of the slit, blur by the pinhole (mm)
/** The beam's cross-section: a box of width p blurred by a box of width q (area 1), and its running integral. */
function shadow(p, q) { const s = (p + q) / 2, d = Math.abs(p - q) / 2, ramp = (x) => Math.max(0, x), bowl = (x) => ramp(x) ** 2 / 2, mix = (f) => (x) => (f(x + s) - f(x + d) - f(x - d) + f(x - s)) / (p * q); return { pdf: mix(ramp), cdf: mix(bowl) }; }
const SPEEDS = speeds();
/** Silver on the plate against height z (mm), area 1. free: moments point in every direction (classical), else along or against the field. */
export function plate({ G, slit, free = false, on = true, zs }) {
  const [p, q] = widths(slit), S = shadow(p, q); if (!on) return zs.map(S.pdf); const D = SPEEDS.map((v) => bend(G, v));
  return zs.map((z) => { let s = 0; for (const d of D) s += free ? (S.cdf(z + d) - S.cdf(z - d)) / (2 * d) : (S.pdf(z - d) + S.pdf(z + d)) / 2; return s / D.length; });
}

/* ── 7.19: multipole terms of a plane loop. Points in cm, current 1 A; A in units of mu0/4pi A ── */
/** Closed smooth curve through the points; per straight pieces between neighbours. */
export function smooth(P, per = 16) { const n = P.length, out = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]]; for (let k = 0; k < per; k++) { const t = k / per; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } return out; }
/** Pieces [x, y, dx, dy] of the curve, about the origin o; skip leaves out the first pieces (a cut wire). */
export const pieces = (C, o = [0, 0], skip = 0) => C.map((a, i) => { const b = C[(i + 1) % C.length]; return [(a[0] + b[0]) / 2 - o[0], (a[1] + b[1]) / 2 - o[1], b[0] - a[0], b[1] - a[1]]; }).slice(skip);
/** Moments of the enclosed area with its winding number: I * area (A cm2) and I * integral of x, y (A cm3). */
export function moments(C, o = [0, 0]) { let m = 0, px = 0, py = 0; C.forEach((a, i) => { const b = C[(i + 1) % C.length], x = a[0] - o[0], y = a[1] - o[1], u = b[0] - o[0], w = b[1] - o[1], q = x * w - u * y; m += q / 2; px += (q * (x + u)) / 6; py += (q * (y + w)) / 6; }); return { m, p: [px, py] }; }
/** Integrals of r'^n P_n(cos) dl' for n = 0..3 along the unit direction u: they give the terms of A after division by r^(n+1). */
export function terms(W, u) { const T = [[0, 0], [0, 0], [0, 0], [0, 0]]; for (const [x, y, a, b] of W) { const c = x * u[0] + y * u[1], s = x * x + y * y, f = [1, c, (3 * c * c - s) / 2, (5 * c * c * c - 3 * c * s) / 2]; for (let n = 0; n < 4; n++) { T[n][0] += f[n] * a; T[n][1] += f[n] * b; } } return T; }
export function exactA(W, x, y) { let a = 0, b = 0; for (const [p, q, c, d] of W) { const r = Math.hypot(x - p, y - q); a += c / r; b += d / r; } return [a, b]; }
export const DIRS = seq(24, (i) => [Math.cos((TAU * (i + 0.5)) / 24), Math.sin((TAU * (i + 0.5)) / 24)]);
/** Root-mean-square over the directions in the plane: |A|, the sizes of the terms, and what is left after monopole + dipole, and after one term more. */
export function expansion(W, r, T = DIRS.map((u) => terms(W, u))) {
  let A = 0, e1 = 0, e2 = 0; const size = [0, 0, 0, 0];
  DIRS.forEach((u, i) => { const a = exactA(W, r * u[0], r * u[1]), t = T[i].map((q, n) => [q[0] / r ** (n + 1), q[1] / r ** (n + 1)]); A += a[0] ** 2 + a[1] ** 2; t.forEach((q, n) => { size[n] += q[0] ** 2 + q[1] ** 2; }); const p = [0, 1].map((k) => a[k] - t[0][k] - t[1][k]); e1 += p[0] ** 2 + p[1] ** 2; e2 += (p[0] - t[2][0]) ** 2 + (p[1] - t[2][1]) ** 2; });
  const f = (x) => Math.sqrt(x / DIRS.length); return { A: f(A), size: size.map(f), dipole: f(e1), next: f(e2) };
}
/** Two coaxial loops of radius R at z = s/2 (current I) and -s/2 (current c I): field on the axis, and the power of r with which it changes. */
export function pairAxis(R, s, c, I, z) { const f = (h, i) => { const q = R * R + h * h, b = (MU0 * i * R * R) / (2 * q ** 1.5); return [b, (-3 * h * b) / q]; }, a = f(z - s / 2, I), b = f(z + s / 2, c * I), B = a[0] + b[0]; return { B, power: (z * (a[1] + b[1])) / B, dipole: (MU0 * I * (1 + c) * R * R) / (2 * z ** 3), quad: (3 * MU0 * I * (1 - c) * R * R * s) / (4 * z ** 4) }; }

/* ── 7.20 ── */
/** gamma/2pi in Hz/T, with the sign of the moment relative to the spin. */
export const gyro = (key) => { const p = PARTICLES[key]; return p.moment / (p.spin * CODATA.hbar) / TAU; };
export const G_E = (2 * -PARTICLES.electron.moment) / CODATA.muB, G_P = (2 * PARTICLES.proton.moment) / CODATA.muN;
export const cyclotron = (m, B = 1) => (CODATA.e * B) / m / TAU;
/** Angle from B after a turn phi with Landau-Lifshitz damping a: tan(th/2) shrinks by exp(-a phi). */
export const damped = (th0, a, phi) => 2 * Math.atan(Math.tan(th0 / 2) * Math.exp(-a * phi));
