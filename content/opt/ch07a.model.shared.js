// Models for OPT 7.1–7.4 and 7.13: descent directions, line searches, gradient descent and its flow. Pure functions, no drawing.
// Every surface carries its exact smoothness constant L (the gradient is L-Lipschitz) or L = Infinity where none exists.
import { CAR_WEIGHT, CAR_MPG10 } from './ch07.data.shared.js';
import { besselJ } from '../ode/ch04.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const RAD = Math.PI / 180;
/** Root of a function that changes sign between a and b. */
export function root(f, a, b) { const up = f(b) > 0; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if ((f(m) > 0) === up) b = m; else a = m; } return (a + b) / 2; }
/** Small seeded generator (mulberry32), uniform on [0, 1). */
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 7.1 ── */
/** hills: the Hessian of 2 sin x cos y has the eigenvalues −2 sin(x ± y), so with the 0.2 of the bowl part they lie in [−1.8, 2.2]. */
export const SURFACES = {
  bowl: { f: (x, y) => 0.5 * (x * x + 4 * y * y), g: (x, y) => [x, 4 * y], L: 4, convex: true, points: [[-1.8, 0.8], [1.2, 1.2], [1.5, -0.3]] },
  hills: { f: (x, y) => 2 * Math.sin(x) * Math.cos(y) + 0.1 * (x * x + y * y), g: (x, y) => [2 * Math.cos(x) * Math.cos(y) + 0.2 * x, -2 * Math.sin(x) * Math.sin(y) + 0.2 * y], L: 2.2, convex: false, points: [[0.9, 0.4], [-0.4, 1.6], [1.6, -1.2]] },
};
/** Everything about a unit direction at `deg` degrees from −∇f: slope, guaranteed length 2cosθ|∇f|/L, and the first length at which the drop has ended. */
export function direction(S, [x, y], deg) {
  const g = S.g(x, y), size = Math.hypot(...g), f0 = S.f(x, y); if (size < 1e-9) return { g, size: 0, f0, d: [Math.cos(deg * RAD), Math.sin(deg * RAD)], cos: 0, slope: 0, safe: 0, end: 0 };
  const cos = Math.abs(Math.abs(deg) - 90) < 1e-9 ? 0 : Math.cos(deg * RAD), sin = Math.sin(deg * RAD), u = [-g[0] / size, -g[1] / size], d = [u[0] * cos - u[1] * sin, u[0] * sin + u[1] * cos], along = (t) => S.f(x + t * d[0], y + t * d[1]) - f0;
  let end = 0, again = null; const safe = Math.max(0, (2 * cos * size) / S.L), dt = 0.01;
  if (cos > 0) { let t = Math.max(safe * 0.999, 1e-9); while (along(t + dt) < 0 && t < 40) t += dt; end = root(along, t, t + dt); }
  else for (let t = dt; t < 9; t += dt) if (along(t) < -1e-9) { again = t; break; } // uphill or level first, yet lower later
  return { g, size, f0, d, cos, slope: -size * cos, safe, end, again, along };
}
/** The three functions of the edge, at the origin with gradient (0, 1). `deg` is the angle below the edge. */
export const EDGE = { up: { q: 1, f: (x, y) => y + x * x }, down: { q: -1, f: (x, y) => y - x * x }, flat: { q: 0, f: (x, y) => y } };
export function edgeRay(q, deg) { const s = deg === 0 ? 0 : Math.sin(deg * RAD), c2 = Math.cos(deg * RAD) ** 2; return { at: (t) => -s * t + q * c2 * t * t, slope: -s, turn: q * s > 0 ? (q * s) / c2 : null }; }
/** f = x² from x = 2. Steps t = 1 − margin (too long) or t = margin (too short) with margin s·r^k: each step multiplies x by ∓(1 − 2s·r^k). */
export function lazyDescent(s, r, long, n = 20) { const x = [2]; for (let k = 0; k < n; k++) x.push(x[k] * (long ? -1 : 1) * (1 - 2 * s * r ** k)); let lim = 2; if (r >= 1) lim = 0; else for (let k = 0; s * r ** k > 1e-18; k++) lim *= 1 - 2 * s * r ** k; return { x, limit: lim * lim }; }

/* ── 7.2 ── */
/** Functions of the step length t along one ray, with their slope. Used by 7.2 and 7.3. */
export const RAYS = {
  dip: { f: (t) => 1 - t + t * t, d: (t) => -1 + 2 * t, T: 2 },
  waves: { f: (t) => 1.05 - 0.62 * t + 0.21 * t * t + 0.1 * Math.sin(7 * t) - 0.12 * Math.sin(3.5 * t) * 1.6, d: (t) => -0.62 + 0.42 * t + 0.7 * Math.cos(7 * t) - 0.672 * Math.cos(3.5 * t), T: 3 },
  ramp: { f: (t) => 1 - 0.4 * t, d: () => -0.4, T: 3, endless: true },
  log: { f: (t) => 1 - Math.log(1 + t), d: (t) => -1 / (1 + t), T: 3, endless: true },
};
/** Armijo test. A drop that differs from the demand by no more than rounding counts as equal, and equality passes. */
export const passes = (f, slope, a, t) => f(t) - f(0) - a * t * slope <= 1e-13 * (1 + Math.abs(f(0)));
/** Backtracking: list of all trial steps; the last one is accepted. */
export function backtrack(f, slope, a, b, t0 = 1) { const out = [t0]; while (!passes(f, slope, a, out.at(-1)) && out.length < 400) out.push(out.at(-1) * b); return out; }
/** The accepted step is at least this, if the slope of the ray is −1 per unit of t and its curvature never exceeds L. */
export const assured = (a, b, t0, L) => Math.min(t0, (2 * b * (1 - a)) / L);
/** A ray with slope −1 and second derivative L·c·cos(ωt + p), |c| ≤ 1. */
export function wavyRay(L, c, w, p) { const A = (L * c) / w; return (t) => -t + (A / w) * (Math.cos(p) - Math.cos(w * t + p)) - A * Math.sin(p) * t; }
export function wavyRays(n, seed = 7) { const r = rng(seed); return Array.from({ length: n }, () => { const L = 10 ** (-1 + 3 * r()), c = 1 - 0.9 * r() ** 2, w = L * 10 ** (-2 + 2 * r()); return { L, f: wavyRay(L, c, w, (r() - 0.5) * 2) }; }); }
/** A mild version of Rosenbrock's valley (10 where the usual one has 100). Minimum 0 at (1, 1). */
export const valley = { f: (x, y) => (1 - x) ** 2 + 10 * (y - x * x) ** 2, g: (x, y) => [-2 * (1 - x) - 40 * x * (y - x * x), 20 * (y - x * x)] };
/** Gradient descent with backtracking from t = 1 each time, until |∇f| ≤ tol. `trials` counts tested steps, one value of f each. */
export function valleyRun(x, y, a, b, { keep = false, tol = 1e-3, cap = 4000 } = {}) {
  let k = 0, trials = 0, fx = valley.f(x, y); const path = keep ? [[x, y]] : null;
  for (; k < cap; k++) { const [gx, gy] = valley.g(x, y), g2 = gx * gx + gy * gy; if (g2 <= tol * tol) break; let t = 1; for (;;) { trials++; const X = x - t * gx, Y = y - t * gy, F = valley.f(X, Y); if (F <= fx - a * t * g2) { x = X; y = Y; fx = F; break; } t *= b; if (t < 1e-14) return { k, trials, path, done: false }; } if (keep) path.push([x, y]); }
  return { k, trials, path, done: k < cap };
}

/* ── 7.3 ── */
/** Step lengths in (0, T] that meet both Wolfe conditions, as intervals (scan, then bisection). */
export function windows(R, c1, c2, T = R.T, n = 1500) {
  const s0 = R.d(0), a = (t) => R.f(t) - R.f(0) - c1 * t * s0, b = (t) => c2 * s0 - R.d(t), ok = (t) => a(t) <= 0 && b(t) <= 0, out = []; let from = null, was = false;
  const edge = (p, q) => { const want = ok(q); for (let i = 0; i < 50; i++) { const m = (p + q) / 2; if (ok(m) === want) q = m; else p = m; } return (p + q) / 2; };
  for (let i = 1; i <= n; i++) { const t = (T * i) / n, now = ok(t); if (now && !was) from = i === 1 ? 0 : edge(t - T / n, t); if (!now && was) out.push([from, edge(t - T / n, t)]); was = now; }
  if (was) out.push([from, T]); return out;
}
/** f = ln cosh(2x + y) + ln cosh(x/2 − y): convex, least value 0 at the origin, curvature largest there. */
const cosh = (z) => { const a = Math.abs(z); return a + Math.log1p(Math.exp(-2 * a)) - Math.LN2; };
export const trough = { f: (x, y) => cosh(2 * x + y) + cosh(0.5 * x - y), g: (x, y) => { const p = Math.tanh(2 * x + y), q = Math.tanh(0.5 * x - y); return [2 * p + 0.5 * q, p - q]; }, L: (4.25 + 2) / 2 + Math.hypot((4.25 - 2) / 2, 1.5) };
/** Descent with every direction turned by `deg` from −∇f. rule 'wolfe': bracketing search for both conditions; 'short': t = 1, 1/2, 1/4, … (made shorter if the first condition asks for it). */
export function turnedRun([x, y], deg, c1, c2, rule, n = 1000) {
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), f0 = trough.f(x, y); let sum = 0, f = f0, all = true, stop = n; const path = [[x, y]], S = [0], F = [f0], G = [];
  for (let k = 0; k < n; k++) {
    const [gx, gy] = trough.g(x, y), g = Math.hypot(gx, gy); G.push(g); if (g < 1e-6) { stop = k; break; }
    const d = [-(gx * c - gy * s), -(gx * s + gy * c)], slope = -g * g * c, val = (t) => trough.f(x + t * d[0], y + t * d[1]), a = (t) => val(t) <= f + c1 * t * slope, b = (t) => { const q = trough.g(x + t * d[0], y + t * d[1]); return q[0] * d[0] + q[1] * d[1] >= c2 * slope; };
    let t = 1; if (rule === 'wolfe') { let lo = 0, hi = Infinity; for (let i = 0; i < 80; i++) { if (!a(t)) hi = t; else if (!b(t)) lo = t; else break; t = hi < Infinity ? (lo + hi) / 2 : 2 * t; } } else { t = 0.5 ** k; while (!a(t)) t /= 2; }
    all &&= a(t) && b(t); sum += c * c * g * g; x += t * d[0]; y += t * d[1]; f = trough.f(x, y); path.push([x, y]); S.push(sum); F.push(f);
  }
  const w = (c1 * (1 - c2)) / trough.L; return { path, S, F, G, f0, all, stop, weight: w, bound: f0 / w, cos: c };
}
/** Riemann zeta for s > 1 (Euler–Maclaurin). */
export function zeta(s) { const N = 20; let z = 0; for (let k = 1; k < N; k++) z += k ** -s; return z + N ** (1 - s) / (s - 1) + 0.5 * N ** -s + (s / 12) * N ** (-s - 1) - ((s * (s + 1) * (s + 2)) / 720) * N ** (-s - 3) + ((s * (s + 1) * (s + 2) * (s + 3) * (s + 4)) / 30240) * N ** (-s - 5); }
/** f = |x|²/2 with exact steps and cos θ_k = (k + 2)^−p: |∇f_k|² is the product of 1 − (j + 2)^−2p. Its limit is 0 exactly when 2p ≤ 1. */
export function turningLimit(p) { if (2 * p <= 1) return 0; let s = 0; for (let j = 1; j < 400; j++) { const z = zeta(2 * p * j) - 1; s += z / j; if (z < 1e-17) break; } return Math.exp(-s); }
export function turning(p, n = 1e5, drawn = 1500) {
  let g2 = 1, turn = 0, next = 1; const rows = [], path = [[1, 0]]; let r = 1;
  for (let k = 0; k < n; k++) { const c = (k + 2) ** -p; g2 *= 1 - c * c; turn += Math.asin(c); if (k < drawn) { r = Math.sqrt(g2); path.push([r * Math.cos(turn), r * Math.sin(turn)]); } if (k + 1 >= next || k + 1 === n) { rows.push([k + 1, g2, 1 - g2]); next = Math.max(next + 1, next * 1.06); } }
  return { rows, path, turn, last: g2, limit: turningLimit(p) };
}

/* ── 7.4 ── */
const lnc = cosh;
export const BOWLS = {
  even: { f: (x, y) => 0.5 * (x * x + 4 * y * y), g: (x, y) => [x, 4 * y], L: 4 },
  flat: { f: (x, y) => lnc(x) + 4 * lnc(y), g: (x, y) => [Math.tanh(x), 4 * Math.tanh(y)], L: 4 },
  steep: { f: (x, y) => 0.5 * x * x + 0.25 * y ** 4, g: (x, y) => [x, y ** 3], L: Infinity },
};
/** Fixed step h = H/100 from (X/20, Y/20). `fate` comes from the law, not from the finished run: 'smooth', 'zigzag', 'forever', 'apart'. */
export function fixedRun(key, X, Y, H, n = 30) {
  const S = BOWLS[key], h = H / 100; let x = X / 20, y = Y / 20; const path = [[x, y]], F = [S.f(x, y)]; for (let k = 0; k < n; k++) { const g = S.g(x, y); x -= h * g[0]; y -= h * g[1]; const f = S.f(x, y); if (!(f < 1e12)) break; path.push([x, y]); F.push(f); }
  let fate; if (Y === 0) fate = 'smooth'; // the steep direction is never met; here every h ≤ 0.8 is below 2/1
  else if (key === 'even') fate = H <= 25 ? 'smooth' : H < 50 ? 'zigzag' : H === 50 ? 'forever' : 'apart';
  else if (key === 'flat') fate = H <= 25 ? 'smooth' : H <= 50 ? 'zigzag' : 'forever';
  else { const q = H * Y * Y; fate = q <= 40000 ? 'smooth' : q < 80000 ? 'zigzag' : q === 80000 ? 'forever' : 'apart'; } // h·y² against 1 and 2, in whole numbers
  return { S, h, path, F, fate, cut: path.length <= n };
}
/** Steepening bowl, h·y² < 2: how often y changes sign. While h·y² > 1 each step jumps across; afterwards the factor 1 − h·y² stays in [0, 1). */
export function crossings(Y, H) { const h = H / 100; let y = Y / 20, n = 0; while (h * y * y > 1 + 1e-12 && n < 1e6) { y *= 1 - h * y * y; n++; } return n; }
/** Largest step (not reached) with which the steepening bowl's run from (X/20, Y/20) closes in: 2 for the x part, 2/y² for the y part. */
export const steepLimit = (X, Y) => Math.min(X ? 2 : Infinity, Y ? 800 / (Y * Y) : Infinity);
/** Least squares mpg = a + b·z for the 398 cars, f = half the mean squared error. z = (weight − shift)/unit. */
const N = CAR_WEIGHT.length, mean = (f) => { let s = 0; for (let i = 0; i < N; i++) s += f(CAR_WEIGHT[i], CAR_MPG10[i] / 10); return s / N; };
const W1 = mean((w) => w), SD = Math.sqrt(mean((w) => (w - W1) ** 2));
export const UNITS = { lb: { shift: 0, unit: 1 }, klb: { shift: 0, unit: 1000 }, std: { shift: W1, unit: SD } };
export function carFit(key) {
  const { shift, unit } = UNITS[key], z = (w) => (w - shift) / unit, m1 = key === 'std' ? 0 : mean((w) => z(w)), m2 = key === 'std' ? 1 : mean((w) => z(w) ** 2), y1 = mean((w, y) => y), y2 = mean((w, y) => y * y), zy = mean((w, y) => z(w) * y);
  const det = m2 - m1 * m1, b = (zy - m1 * y1) / det, a = y1 - b * m1, r = Math.hypot((m2 - 1) / 2, m1), L = (1 + m2) / 2 + r, m = det / L, v = key === 'std' ? [0, 1] : [m1, L - 1].map((q, _, u) => q / Math.hypot(...u)), w = [-v[1], v[0]];
  const e0 = [-a, -b], p = e0[0] * v[0] + e0[1] * v[1], q = e0[0] * w[0] + e0[1] * w[1], best = y2 - a * y1 - b * zy, pow = (s, k) => Math.sign(s) ** k * Math.abs(s) ** k;
  const at = (share, k) => { const h = (2 * share) / L, P = p * pow(1 - 2 * share, k), Q = q * (h * m < 0.5 ? Math.exp(k * Math.log1p(-h * m)) : pow(1 - h * m, k)); return { a: a + P * v[0] + Q * w[0], b: b + P * v[1] + Q * w[1], extra: L * P * P + m * Q * Q }; }; // exact after k steps from a = b = 0
  return { a, b, L, m, kappa: L / m, best, at, shift, unit, z, perLb: b / unit, base: a - (b * shift) / unit };
}
/** Fewest steps after which the mean squared error is within `tol` of the best one; Infinity if the run does not converge. */
export function stepsTo(C, share, tol) { if (share >= 1) return Infinity; let hi = 1; while (C.at(share, hi).extra > tol && hi < 1e15) hi *= 2; let lo = 0; while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (C.at(share, m).extra > tol) lo = m; else hi = m; } return hi; }
/** Two equations x² + y² = 4 and xy = c, joined as Cauchy did: u = p² + q². */
export const joint = (c) => ({ f: (x, y) => (x * x + y * y - 4) ** 2 + (x * y - c) ** 2, g: (x, y) => { const p = x * x + y * y - 4, q = x * y - c; return [4 * p * x + 2 * q * y, 4 * p * y + 2 * q * x]; }, least: c > 2 ? 0.8 * (c - 2) ** 2 : 0 });
export function cauchyRun(c, [x, y], rule, theta, n = 60) {
  const U = joint(c), path = [[x, y]], F = [U.f(x, y)];
  for (let k = 0; k < n; k++) {
    const [X, Y] = U.g(x, y), g2 = X * X + Y * Y, u = F.at(-1); if (g2 < 1e-24 || u < 1e-28) break; let t = theta;
    if (rule === 'third') t = u / g2;
    if (rule === 'line') { // along the ray p and q are quadratic in t, so the slope of u is a cubic: its first zero
      const p0 = x * x + y * y - 4, p1 = -2 * (x * X + y * Y), p2 = g2, q0 = x * y - c, q1 = -(x * Y + y * X), q2 = X * Y, D = (s) => (p0 + p1 * s + p2 * s * s) * (p1 + 2 * p2 * s) + (q0 + q1 * s + q2 * s * s) * (q1 + 2 * q2 * s);
      let b = 1e-4; while (D(b) > 0) b /= 2; while (D(b) < 0) b *= 1.05; t = root(D, b / 1.05, b); }
    x -= t * X; y -= t * Y; const f = U.f(x, y); if (!(f < 1e12)) return { path, F, burst: true }; path.push([x, y]); F.push(f);
  }
  return { path, F, burst: false };
}
/** What became of rule 1: 'there' (u < 10⁻¹⁰), 'held' at a zero gradient with u > 0, or still on its 'way'. The run is continued to tell the last two apart. */
export function lineFate(c, p, F) { if (F.at(-1) < 1e-10) return 'there'; const R = cauchyRun(c, p, 'line', 0, 1500), [X, Y] = joint(c).g(...R.path.at(-1)); return R.F.at(-1) > 1e-3 && Math.hypot(X, Y) < 1e-5 ? 'held' : 'way'; }

/* ── 7.13 ── */
/** Gradient descent and the exact flow on ½(x² + 10y²) from (1, 1). */
export const SLOW = 1, FAST = 10, G0 = Math.hypot(SLOW, FAST);
export const flowAt = (t) => [Math.exp(-SLOW * t), Math.exp(-FAST * t)];
export function shadow(h, T) { const n = Math.floor(T / h + 1e-9), P = [[1, 1]]; let far = 0, at = 0; for (let k = 1; k <= n; k++) { const [x, y] = P[k - 1]; P.push([x * (1 - h * SLOW), y * (1 - h * FAST)]); const [X, Y] = flowAt(k * h), e = Math.hypot(P[k][0] - X, P[k][1] - Y); if (e > far) { far = e; at = k; } } const end = flowAt(n * h); return { P, n, far, at, last: Math.hypot(P[n][0] - end[0], P[n][1] - end[1]), bound: 0.5 * h * FAST * T * G0 }; }
/** f = (x² − 1)²/4: flow x' = x − x³ and steps of length h. */
export const wellFlow = (x, t) => (x === 0 ? 0 : (x * Math.exp(t)) / Math.sqrt(1 + x * x * Math.expm1(2 * t)));
/** 1 or −1: the valley reached; 0: stays on the hill; 2: never settles; 3: runs away. Decided by the law, for h < 1.59:
 *  a step multiplies x by 1 + h − h·x². Once 0 < x² < 1 + 1/h the sign is kept for ever; the valley floors attract for h ≤ 1 (at h = 1 slowly) and repel for h > 1. */
export function wellEnd(x, h, n = 5000) { if (x === 0) return 0; if (Math.abs(x) === 1) return x; if (h * (x * x - 1) > 2 + 1e-9) return 3; for (let k = 0; k < n; k++) { if (h * (x * x - 1) < 1 - 1e-9) return h <= 1 ? Math.sign(x) : 2; x = wellStep(x, h); if (x === 0) return 0; } return 2; }
/** One step. If h(x² − 1) = 1 it lands on the hill exactly; the rounding error must not choose a side. */
export function wellStep(x, h) { return Math.abs(h * (x * x - 1) - 1) < 1e-9 ? 0 : x * (1 + h - h * x * x); }
/** How often the steps cross the hill before they keep to one side. */
export function wellCrossings(x, h, n = 5000) { let c = 0; for (let k = 0; k < n && h * (x * x - 1) > 1; k++) { const z = wellStep(x, h); if (z * x < 0) c++; x = z; if (Math.abs(x) > 50) break; } return c; }
/** Nesterov's scheme on f = x²/2 from 1, with momentum (k − 1)/(k + 2); the value x_k belongs to the time k√s. */
export function momentum(s, T) { const n = Math.floor(T / Math.sqrt(s) + 1e-9), x = [1]; let y = 1; for (let k = 1; k <= n; k++) { x.push(y * (1 - s)); y = x[k] + ((k - 1) / (k + 2)) * (x[k] - x[k - 1]); } return x; }
export const limitCurve = (t) => (t < 1e-9 ? 1 : (2 * besselJ(1, t)) / t);
export function momentumGap(s, T) { const x = momentum(s, T), r = Math.sqrt(s); let far = 0; x.forEach((q, k) => { far = Math.max(far, Math.abs(q - limitCurve(k * r))); }); return far; }
