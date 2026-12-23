// Extra models for FLUID 9.6–9.8, on top of ch09.shared.js. SI units unless a comment says otherwise.
import { G, dam, root, twoSolitons } from './ch09.shared.js';

/* ── 9.6 Second-order finite volumes for the shallow-water equations (limited slopes, half-step predictor, HLL fluxes, closed ends) ── */
const slope = (a, b) => (a * b <= 0 ? 0 : Math.abs(a) < Math.abs(b) ? a : b), DRY = 1e-7;
/** Advance h (depth) and u (speed) in place by one step no longer than `most`; f is the Darcy friction factor of the bed. Returns the step. */
export function flowStep(h, u, dx, most, f = 0, work = {}) {
  const n = h.length; if (work.n !== n) { work.n = n; for (const k of ['hl', 'ul', 'hr', 'ur', 'A', 'B']) work[k] = new Float64Array(n + 1); } const { hl, ul, hr, ur, A, B } = work;
  let top = 1e-9; for (let i = 0; i < n; i++) if (h[i] > DRY) { const s = Math.abs(u[i]) + (h[i + 1] > DRY && h[i - 1] > DRY ? 1 : 2) * Math.sqrt(G * h[i]); if (s > top) top = s; }
  const dt = Math.min(most, (0.45 * dx) / top), r = dt / (2 * dx);
  for (let i = 0; i < n; i++) { // edge values of cell i after half a step: left edge hl, right edge hr
    const dh = i && i < n - 1 ? slope(h[i] - h[i - 1], h[i + 1] - h[i]) : 0, wet = i && i < n - 1 && h[i - 1] > DRY && h[i + 1] > DRY, du = wet ? slope(u[i] - u[i - 1], u[i + 1] - u[i]) : 0;
    const p = r * (u[i] * dh + h[i] * du), q = r * (u[i] * du + G * dh); hl[i] = Math.max(0, h[i] - dh / 2 - p); hr[i] = Math.max(0, h[i] + dh / 2 - p); ul[i] = u[i] - du / 2 - q; ur[i] = u[i] + du / 2 - q;
  }
  for (let i = 0; i <= n; i++) {
    const a = i ? hr[i - 1] : hl[0], ua = i ? ur[i - 1] : -ul[0], b = i < n ? hl[i] : hr[n - 1], ub = i < n ? ul[i] : -ur[n - 1], wa = a > DRY, wb = b > DRY; if (!wa && !wb) { A[i] = B[i] = 0; continue; }
    const ca = Math.sqrt(G * a), cb = Math.sqrt(G * b), sl = wa ? Math.min(ua - ca, wb ? ub - cb : ua - ca) : ub - 2 * cb, sr = wb ? Math.max(ub + cb, wa ? ua + ca : ub + cb) : ua + 2 * ca, qa = a * ua, qb = b * ub, ma = qa * ua + (G * a * a) / 2, mb = qb * ub + (G * b * b) / 2;
    if (sl >= 0) { A[i] = qa; B[i] = ma; } else if (sr <= 0) { A[i] = qb; B[i] = mb; } else { A[i] = (sr * qa - sl * qb + sl * sr * (b - a)) / (sr - sl); B[i] = (sr * ma - sl * mb + sl * sr * (qb - qa)) / (sr - sl); }
  }
  for (let i = 0; i < n; i++) { const H = Math.max(0, h[i] - (dt / dx) * (A[i + 1] - A[i])); let q = h[i] * u[i] - (dt / dx) * (B[i + 1] - B[i]); h[i] = H; if (H <= DRY) { u[i] = 0; continue; } u[i] = q / H; if (f) u[i] /= 1 + (dt * f * Math.abs(u[i])) / (8 * H); }
  return dt;
}
/** Run from h, u to time T and keep frames+1 equally spaced snapshots. */
export function flowRun({ h, u, dx, T, frames, f = 0 }) {
  const H = Float64Array.from(h), U = Float64Array.from(u), hs = [H.slice()], us = [U.slice()], work = {}; let t = 0;
  for (let k = 1; k <= frames; k++) { const end = (T * k) / frames; while (t < end - 1e-12) t += flowStep(H, U, dx, end - t, f, work); hs.push(H.slice()); us.push(U.slice()); } return { hs, us, dx, T, frames };
}
/** Dam break with water of depth 1 m behind the dam at x = 0 and depth r in front, closed ends at x0 and x1. Stops when the edge passes `stop`, or before the ideal rarefaction meets the end wall. Speeds and times for depth D scale as √D. */
export function breakDam(r, f, { x0 = -20, x1 = 20, n = 400, frames = 160, stop = 18.5 } = {}) {
  const dx = (x1 - x0) / n, d = dam(1, r), dt = (0.98 * -x0) / d.c / frames, xs = Float64Array.from({ length: n }, (_, i) => x0 + (i + 0.5) * dx), h = xs.map((x) => (x < 0 ? 1 : r)), u = new Float64Array(n), hs = [h.slice()], us = [u.slice()], work = {};
  // leading edge: where the depth passes half the height of the bore, or 0.2% of the first depth on a dry bed
  const level = r > 0 ? r + (d.hm - r) / 2 : 0.002, edge = () => { let i = n - 1; while (i >= 0 && h[i] < level) i--; return i < 0 ? 0 : i === n - 1 ? x1 : xs[i] + (dx * (h[i] - level)) / (h[i] - h[i + 1]); }, front = [0]; let t = 0;
  for (let k = 1; k <= frames && front[k - 1] < stop; k++) { while (t < k * dt - 1e-12) t += flowStep(h, u, dx, k * dt - t, f, work); hs.push(h.slice()); us.push(u.slice()); front.push(edge()); }
  return { hs, us, dx, xs, d, front, r, f, dt, T: (hs.length - 1) * dt };
}
/** Mean speed of the front between two distances, in units of √(g × depth behind the dam). null if it never gets there. */
export function frontSpeed({ front, dt }, a = 10, b = 17.5) { const at = (x) => { const i = front.findIndex((q) => q >= x); return i < 1 ? null : (i - 1 + (x - front[i - 1]) / (front[i] - front[i - 1])) * dt; }, p = at(a), q = at(b); return p === null || q === null ? null : (b - a) / (q - p) / Math.sqrt(G); }
/** A wave running right into still water of depth D: depth D + A sech²(x/w), with u = 2√(gh) − 2√(gD) so that one Riemann invariant is uniform. */
export const oneWay = (D, A, w) => { const c0 = Math.sqrt(G * D), h = (x) => D + A / Math.cosh(x / w) ** 2, u = (x) => 2 * (Math.sqrt(G * h(x)) - c0), speed = (x) => 3 * Math.sqrt(G * h(x)) - 2 * c0;
  let worst = 0; for (let i = -400; i <= 400; i++) { const x = (i / 100) * w, e = w * 1e-4; worst = Math.min(worst, (speed(x + e) - speed(x - e)) / (2 * e)); } return { h, u, speed, c0, breaks: worst < 0 ? -1 / worst : Infinity }; };

/* ── 9.7 ── */
/** Depth that keeps the Bernoulli head instead of the momentum, ÷ h1: the wrong rule. */
export const alternate = (F) => (F * F / 4) * (1 + Math.sqrt(1 + 8 / (F * F)));
export const ratio = (F) => (Math.sqrt(1 + 8 * F * F) - 1) / 2;
/** Speed of a jump (downstream positive) when depth H is imposed downstream of a stream h1, u1. */
export const jumpSpeed = (h1, u1, H) => u1 - Math.sqrt((G * H * (h1 + H)) / (2 * h1));
// Kitchen-sink jump. Q in m³/s (whole circle), R in m.
export const LIQUIDS = { water: { rho: 1000, nu: 1.002e-6, gamma: 0.072 }, soap: { rho: 1000, nu: 1.002e-6, gamma: 0.037 }, oil: { rho: 957.5, nu: 44.9e-6, gamma: 0.02 } };
/** Watson's viscous film made by a jet of radius a (a = 0: far from the jet): depth, mean speed, and momentum flux per unit width ÷ density. */
export const film = (Q, nu, r, a = 0) => { const R3 = r ** 3 + (0.567 ** 3 * a * a * Q) / nu, h = ((2 * Math.PI ** 2) / (3 * Math.sqrt(3))) * (nu * R3) / (Q * r); return { h, U: Q / (2 * Math.PI * r * h), M: (0.008378 * Q ** 3) / (nu * r * R3) }; };
/** Bhagat, Wilson & Linden 2020, eq. 3.6: 1/We + 1/Fr² = 1 at the jump. */
export const tensionRadius = (Q, { rho, nu, gamma }) => { const q = (5.78 * gamma ** 2) / (nu * rho * rho * G) / Q, z = 2 * q / (Math.sqrt(q * q + 2 * q) + q); return 0.2705 * (rho * Q ** 3 / (nu * gamma)) ** 0.25 * z ** 0.25; };
/** The two terms of that condition at any radius r, in the paper's own definitions (velocity-profile weights, no jet width): We = (R0/r)⁴ and Fr² = 2q(R0/r)⁸, their eq. 3.5. The sum is 1 at tensionRadius. */
export const claimOne = (Q, { rho, nu, gamma }, r) => { const We = 0.2705 ** 4 * rho * Q ** 3 / (nu * gamma) / r ** 4, Fr2 = 2 * (5.78 * gamma ** 2) / (nu * rho * rho * G) / Q * We * We; return { We, Fr2, sum: 1 / We + 1 / Fr2 }; };
/** Depth of the outer film: laminar spreading to a rim at Rout where the depth is Hrim (Duchesne, Lebon & Limat 2014, eq. 3). */
export const outer = (Q, nu, r, Hrim, Rout = 0.15) => (Hrim ** 4 + ((6 / Math.PI) * nu * Q / G) * Math.log(Rout / r)) ** 0.25;
/** Radius where the film's momentum balances the pressure ½gH² of that outer film. Surface tension does not enter. */
export const gravityRadius = (Q, { nu }, Hrim, Rout = 0.15) => root((R) => film(Q, nu, R).M - (G * outer(Q, nu, R, Hrim, Rout) ** 2) / 2, 1e-4, Rout * 0.999);
export function powerFit(pts) { const n = pts.length, X = pts.map((p) => Math.log(p[0])), Y = pts.map((p) => Math.log(p[1])), mx = X.reduce((a, b) => a + b) / n, my = Y.reduce((a, b) => a + b) / n; let s = 0, t = 0; X.forEach((x, i) => { s += (x - mx) * (Y[i] - my); t += (x - mx) ** 2; }); const b = s / t; return { b, at: (q) => Math.exp(my + b * (Math.log(q) - mx)) }; }

/* ── 9.8 ── */
export const solitary = (a, h) => ({ K: Math.sqrt((3 * a) / h ** 3) / 2, c: Math.sqrt(G * h) * (1 + a / (2 * h)) }); // η = a sech²(K(x − ct))
/** Two overtaking solitary waves on depth h, heights a1 > a2 (m). x is measured in a frame moving at √(gh); at t = 0 the overtaking is half done. */
export function overtake(a1, a2, h) {
  const k = [a1, a2].map((a) => Math.sqrt((3 * a) / h)), c0 = Math.sqrt(G * h), L = Math.log((k[0] + k[1]) / (k[0] - k[1])), v = [a1, a2].map((a) => (c0 * a) / (2 * h));
  return { eta: (x, t) => ((2 * h) / 3) * twoSolitons(k[0], k[1], x / h, (c0 * t) / (6 * h), L, L), v, c0, k, shift: [(2 * L * h) / k[0], (-2 * L * h) / k[1]], single: (i, x, t, x0) => [a1, a2][i] / Math.cosh((k[i] * (x - v[i] * t - x0)) / (2 * h)) ** 2 };
}
/** Korteweg–de Vries on a ring of length 2, u_t + uu_x + δ²u_xxx = 0 from cos πx: a stepper that keeps its own state (Fourier, integrating factor, RK4). */
export function ring(delta = 0.022, n = 256, dt = 1e-3) {
  const m = Math.floor(n / 3), bits = Math.log2(n), rev = Uint16Array.from({ length: n }, (_, i) => { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); return r; }), C = Float64Array.from({ length: n / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / n)), S = Float64Array.from({ length: n / 2 }, (_, i) => Math.sin((2 * Math.PI * i) / n));
  const P = new Float64Array(n), Q = new Float64Array(n), X = new Float64Array(n), Y = new Float64Array(n);
  const transform = (a, b, p, q, sign) => { for (let i = 0; i < n; i++) { p[rev[i]] = a[i]; q[rev[i]] = b[i]; } for (let H = 1; H < n; H *= 2) { const st = n / (2 * H); for (let i = 0; i < n; i += 2 * H) for (let j = 0; j < H; j++) { const c = C[j * st], s = sign * S[j * st], u = i + j, w = u + H, xr = p[w] * c - q[w] * s, xi = p[w] * s + q[w] * c; p[w] = p[u] - xr; q[w] = q[u] - xi; p[u] += xr; q[u] += xi; } } };
  const N = (a, b, oa, ob) => { X.fill(0); Y.fill(0); for (let k = 0; k <= m; k++) { X[k] = a[k]; Y[k] = b[k]; if (k) { X[n - k] = a[k]; Y[n - k] = -b[k]; } } transform(X, Y, P, Q, 1); for (let i = 0; i < n; i++) { X[i] = (P[i] * P[i]) / 2; Y[i] = 0; } transform(X, Y, P, Q, -1); for (let k = 0; k <= m; k++) { const K = (Math.PI * k) / n; oa[k] = K * Q[k]; ob[k] = -K * P[k]; } };
  const E = (h) => [Float64Array.from({ length: m + 1 }, (_, k) => Math.cos(delta * delta * (Math.PI * k) ** 3 * h)), Float64Array.from({ length: m + 1 }, (_, k) => Math.sin(delta * delta * (Math.PI * k) ** 3 * h))], [c1, s1] = E(dt / 2), mk = () => [new Float64Array(m + 1), new Float64Array(m + 1)], [a, b] = mk(), k1 = mk(), k2 = mk(), k3 = mk(), k4 = mk(), w = mk(), z = mk(); a[1] = 0.5; let steps = 0; // Fourier coefficients ÷ n
  const turn = ([p, q], o) => { for (let k = 0; k <= m; k++) { const x = p[k] * c1[k] - q[k] * s1[k]; o[1][k] = p[k] * s1[k] + q[k] * c1[k]; o[0][k] = x; } }, mix = (o, p, q, s) => { for (let k = 0; k <= m; k++) { o[0][k] = p[0][k] + s * q[0][k]; o[1][k] = p[1][k] + s * q[1][k]; } }, u = [a, b];
  return {
    get time() { return steps * dt; },
    step() { N(a, b, ...k1); mix(w, u, k1, dt / 2); turn(w, w); N(...w, ...k2); turn(u, z); mix(w, z, k2, dt / 2); N(...w, ...k3); mix(w, z, k3, dt); turn(w, w); N(...w, ...k4);
      for (const i of [0, 1]) for (let k = 0; k <= m; k++) w[i][k] = u[i][k] + (dt / 6) * k1[i][k]; turn(w, w); for (const i of [0, 1]) for (let k = 0; k <= m; k++) w[i][k] += (dt / 3) * (k2[i][k] + k3[i][k]); turn(w, w); for (const i of [0, 1]) for (let k = 0; k <= m; k++) u[i][k] = w[i][k] + (dt / 6) * k4[i][k]; steps++; },
    /** Values on the grid x = 2i/n. */
    values() { X.fill(0); Y.fill(0); for (let k = 0; k <= m; k++) { X[k] = a[k]; Y[k] = b[k]; if (k) { X[n - k] = a[k]; Y[n - k] = -b[k]; } } transform(X, Y, P, Q, 1); return P.slice(); },
    /** Share of ∫u² held by the first harmonics. */
    shares(j = 3) { let s = 0; for (let k = 1; k <= m; k++) s += a[k] ** 2 + b[k] ** 2; return Array.from({ length: j }, (_, i) => (a[i + 1] ** 2 + b[i + 1] ** 2) / s); },
    total() { let s = 0; for (let k = 1; k <= m; k++) s += 2 * (a[k] ** 2 + b[k] ** 2); return s; },
  };
}
