// DG 7.1 to 7.4: flat sheets and their flattening, rulings of flat graphs, mean-curvature maps, first and second change of area.
// Convention of the whole chapter: S = −dN, principal curvatures k1, k2, H = (k1 + k2)/2, K = k1·k2 (as in dg-6.7).
import { add, sub, mul, dot, cross, len, unit } from './ch04.shared.js';
export { add, sub, mul, dot, cross, len, unit };
export const TAU = 2 * Math.PI;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n, i));
export const mid = (a, b, t = 0.5) => a.map((x, i) => x + (b[i] - x) * t);
export const det3 = (a, b, c) => dot(a, cross(b, c));

/**
 * Centre c and scale k that keep all points inside a 3D panel of W × H pixels whatever the yaw is, with the runtime's projection
 * (range units to half the shorter side, viewer at distance persp·range).
 */
export function fitView(pts, { W = 285, H = 300, range, persp, pitch }, pad = 12) {
  const lo = [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i]))), hi = [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i]))), c = mid(lo, hi), unitPx = Math.min(W, H) / (2 * range), D = persp * range, cp = Math.abs(Math.cos(pitch)), sp = Math.abs(Math.sin(pitch)); let k = Infinity;
  for (const p of pts) { const r = Math.hypot(p[0] - c[0], p[1] - c[1]), z = Math.abs(p[2] - c[2]), front = r * cp + z * sp; for (const [room, size] of [[W / 2 - pad, r], [H / 2 - pad, z * cp + r * sp]]) if (size > 0) k = Math.min(k, (room * D) / (size * unitPx * D + room * front)); }
  return { c, k };
}

/* ── curvatures measured from any formula by fourth-order differences ── */
const C1 = [[-2, 1 / 12], [-1, -8 / 12], [1, 8 / 12], [2, -1 / 12]], C2 = [[-2, -1 / 12], [-1, 16 / 12], [0, -30 / 12], [1, 16 / 12], [2, -1 / 12]];
/** First and second derivatives of X(u, v), its unit normal (times side), both forms, k1 ≥ k2, H and K. */
export function measure(X, u, v, side = 1, h = 2e-3) {
  const sum = (terms) => { const o = [0, 0, 0]; for (const [w, p] of terms) for (let i = 0; i < 3; i++) o[i] += w * p[i]; return o; };
  const Xu = sum(C1.map(([k, w]) => [w / h, X(u + k * h, v)])), Xv = sum(C1.map(([k, w]) => [w / h, X(u, v + k * h)]));
  const Xuu = sum(C2.map(([k, w]) => [w / (h * h), X(u + k * h, v)])), Xvv = sum(C2.map(([k, w]) => [w / (h * h), X(u, v + k * h)]));
  const Xuv = sum(C1.flatMap(([k, w]) => C1.map(([l, q]) => [(w * q) / (h * h), X(u + k * h, v + l * h)])));
  const n = cross(Xu, Xv), W = len(n), N = mul(n, side / W), E = dot(Xu, Xu), F = dot(Xu, Xv), G = dot(Xv, Xv), e = dot(Xuu, N), f = dot(Xuv, N), g = dot(Xvv, N), D = W * W;
  const H = (G * e + E * g - 2 * F * f) / (2 * D), K = (e * g - f * f) / D;
  // shape operator in an orthonormal tangent frame
  const e1 = mul(Xu, 1 / Math.sqrt(E)), t = sub(Xv, mul(e1, dot(Xv, e1))), l2 = len(t), e2 = mul(t, 1 / l2), a = e / E, b = (f - (F / E) * e) / (Math.sqrt(E) * l2), c = 2 * H - a;
  const m = Math.hypot((a - c) / 2, b), th = 0.5 * Math.atan2(2 * b, a - c), d1 = add(mul(e1, Math.cos(th)), mul(e2, Math.sin(th))), d2 = cross(N, d1);
  return { p: X(u, v), Xu, Xv, N, E, F, G, W, e, f, g, H, K, k1: H + m, k2: H - m, d1, d2 };
}

/* ── 7.1 sheets bent without stretching ── */
/** X(a, b, s): the sheet at bend s in [0, 1]; flat(a, b): the same point of the flat sheet. b runs along the rulings. */
export const SHEETS = {
  cylinder: { A: [-2, 2], B: [-1, 1], flat: (a, b) => [a, b], pencil: [[-1.7, -0.8], [1.5, 0.75]],
    X(a, b, s) { const k = (s * TAU) / 4; return k < 1e-6 ? [a, b, 0] : [Math.sin(k * a) / k, b, (1 - Math.cos(k * a)) / k]; } },
  cone: { A: [-TAU / 3, TAU / 3], B: [0.5, 2.1], flat: (a, b) => [b * Math.sin(a), -b * Math.cos(a)], pencil: [[-0.95, 0.9], [0.95, 1.5]],
    X(a, b, s) { const turn = (2 / 3) * TAU, q = turn / (turn + s * (TAU - turn)); return [b * q * Math.sin(a / q), -b * q * Math.cos(a / q), -b * Math.sqrt(Math.max(0, 1 - q * q))]; } },
  // tangent lines of a helix of curvature 1 and torsion tau: the lengths on the sheet do not depend on tau
  tangent: { A: [0, 2.4], B: [0.4, 1.9], flat: (a, b) => [Math.sin(a) + b * Math.cos(a), 1 - Math.cos(a) + b * Math.sin(a)], pencil: [[0.2, 1.6], [1.9, 1.2]],
    // the curve by arc length has radius 1/w² and rises tau/w per unit length, w² = 1 + tau²
    X(a, b, s) { const tau = 0.75 * s, w = Math.hypot(1, tau), w2 = w * w, c = Math.cos(w * a), q = Math.sin(w * a); return [q / w2 + (b * c) / w, (1 - c) / w2 + (b * q) / w, (tau * (a + b)) / w]; } },
};
/** The point of the sheet that lies at flat place (x, y): parameters (a, b). */
export function sheetPlace(key, x, y) {
  if (key === 'cylinder') return [x, y];
  if (key === 'cone') return [Math.atan2(x, -y), Math.hypot(x, y)];
  const S = SHEETS.tangent, d = Math.hypot(x, y - 1), b = Math.sqrt(Math.max(0, d * d - 1)); // tangent length from the unit circle round (0, 1)
  let a = Math.atan2(x, 1 - y) - Math.atan(b); while (a < -1) a += TAU; return [a, b];
}
/** A straight pencil line of the flat sheet, carried to space: its length there, its length on the sheet, the gap of its ends. */
export function pencil(key, s, n = 600) {
  const S = SHEETS[key], [p, q] = S.pencil.map(([a, b]) => S.flat(a, b)), pts = seq(0, 1, n, (t) => S.X(...sheetPlace(key, p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t), s));
  let L = 0; for (let i = 1; i < pts.length; i++) L += len(sub(pts[i], pts[i - 1]));
  return { pts, space: L, sheet: Math.hypot(q[0] - p[0], q[1] - p[1]), gap: len(sub(pts[0], pts[n])), ends: [p, q] };
}

/* ── 7.1 ruled strips and their best flattening ── */
/** Two families of ruled strips β(s) + t·δ(s). circle: δ leans sideways by A and outwards by B (tangents of the angles); helix: δ turns from tangent to principal normal by the angle A. */
export function ruled(kind, A, B = 0) {
  if (kind === 'circle') return { c: 0, beta: (s) => [Math.cos(s), Math.sin(s), 0], delta: (s) => [-A * Math.sin(s) + B * Math.cos(s), A * Math.cos(s) + B * Math.sin(s), 1] };
  const w = Math.hypot(1, 0.5), c = Math.cos(A), q = Math.sin(A);
  return { c: 1, beta: (s) => [Math.cos(s), Math.sin(s), 0.5 * s], delta: (s) => [(-c * Math.sin(s)) / w - q * Math.cos(s), (c * Math.cos(s)) / w - q * Math.sin(s), (c * 0.5) / w] };
}
export const ruledPoint = (R, s, t) => add(R.beta(s), mul(R.delta(s), t));
/** β′, δ, δ′ at s by central differences of the drawn formula. */
export function ruledFrame(R, s, h = 1e-4) { const D = (f) => mul(sub(f(s + h), f(s - h)), 1 / (2 * h)); return { b1: D(R.beta), d: R.delta(s), d1: D(R.delta) }; }
/** det(β′, δ, δ′) of the drawn β and δ, not normalised; the same for every s in both families. */
export function twist(R, s = 0) { const { b1, d, d1 } = ruledFrame(R, s); return det3(b1, d, d1); }
export function ruledK(R, s, t) { const { b1, d, d1 } = ruledFrame(R, s), n = cross(add(b1, mul(d1, t)), d); return -(det3(b1, d, d1) ** 2) / dot(n, n) ** 2; }
/** Turn of the tangent plane about the ruling between places t0 and t, in degrees. */
export function planeTurn(R, s, t0, t) { const { b1, d, d1 } = ruledFrame(R, s), n = (x) => cross(add(b1, mul(d1, x)), d), a = n(t0), b = n(t), e = unit(d); return (Math.atan2(dot(cross(a, b), e), dot(a, b)) * 360) / TAU; }
/** E, F, G of the strip, which depend on t alone in both families. */
export function strip(R, t) { const { b1, d, d1 } = ruledFrame(R, 0), a = add(b1, mul(d1, t)); return { E: dot(a, a), F: dot(a, d), G: dot(d, d), Et: 2 * dot(a, d1) }; }

const legendre = (n, x) => { const p = [1, x], d = [0, 1]; for (let k = 2; k <= n; k++) { p[k] = ((2 * k - 1) * x * p[k - 1] - (k - 1) * p[k - 2]) / k; d[k] = d[k - 2] + (2 * k - 1) * p[k - 1]; } return { p, d }; };
const gaussCache = {};
/** Gauss–Legendre nodes and weights on [−1, 1]. */
export function gauss(n) {
  return (gaussCache[n] ??= (() => { const x = [], w = []; for (let i = 0; i < n; i++) { let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5)); for (let k = 0; k < 60; k++) { const { p, d } = legendre(n, z); const dz = p[n] / d[n]; z -= dz; if (Math.abs(dz) < 1e-15) break; } const { d } = legendre(n, z); x.push(z); w.push(2 / ((1 - z * z) * d[n] ** 2)); } return { x, w }; })());
}
function cholesky(A, n) { for (let j = 0; j < n; j++) { for (let k = 0; k < j; k++) { const q = A[j * n + k]; if (q) for (let i = j; i < n; i++) A[i * n + j] -= A[i * n + k] * q; } const r = 1 / Math.sqrt(A[j * n + j]); for (let i = j; i < n; i++) A[i * n + j] *= r; } return A; }
function cholSolve(L, n, b) { for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i * n + k] * b[k]; b[i] = s / L[i * n + i]; } for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < n; k++) s -= L[k * n + i] * b[k]; b[i] = s / L[i * n + i]; } return b; }
/**
 * The flattening of the strip S × T with the smallest root-mean-square strain that the search finds.
 * The flat map is a polynomial of degree ns × nt; strains are σ1 − 1 and σ2 − 1, σ the singular values of its differential
 * in orthonormal frames. The search alternates between the nearest rotation at every node and a linear least-squares step.
 */
export function flatten(R, S, T, { ns = 8, nt = 6, rounds = 130, tol = 1e-9 } = {}) {
  const gs = gauss(ns + 5), gt = gauss(nt + 5), hs = (S[1] - S[0]) / 2, ht = (T[1] - T[0]) / 2, nb = (ns + 1) * (nt + 1) - 1, m = gs.x.length * gt.x.length;
  const B1 = new Float64Array(m * nb), B2 = new Float64Array(m * nb), w = new Float64Array(m), cs = new Float64Array(m), sn = new Float64Array(m), K = new Float64Array(nb * nb);
  const PS = gs.x.map((x) => legendre(ns, x)), PT = gt.x.map((x) => legendre(nt, x)), lean = (t) => { const { E, F, G } = strip(R, t); return Math.atan2(Math.sqrt(E * G - F * F), F); }, lean0 = lean((T[0] + T[1]) / 2); let q = 0, area = 0;
  gs.x.forEach((x, i) => gt.x.forEach((y, j) => {
    const t = (T[0] + T[1]) / 2 + ht * y, { E, F, G, Et } = strip(R, t), W = Math.sqrt(E * G - F * F), r = 1 / Math.sqrt(E), a = -F / (E * (W * r)), b = 1 / (W * r); w[q] = gs.w[i] * gt.w[j] * W; area += w[q];
    let c = 0; for (let k = 0; k <= ns; k++) for (let l = 0; l <= nt; l++) { if (!k && !l) continue; const ds = (PS[i].d[k] * PT[j].p[l]) / hs, dt = (PS[i].p[k] * PT[j].d[l]) / ht; B1[q * nb + c] = ds * r; B2[q * nb + c] = ds * a + dt * b; c++; }
    const th = (-Et / (2 * W)) * hs * x - lean(t) + lean0; cs[q] = Math.cos(th); sn[q] = Math.sin(th); q++;
  }));
  for (let p = 0; p < m; p++) for (let a = 0; a < nb; a++) { const x = w[p] * B1[p * nb + a], y = w[p] * B2[p * nb + a]; for (let b = 0; b <= a; b++) K[a * nb + b] += x * B1[p * nb + b] + y * B2[p * nb + b]; }
  cholesky(K, nb); let X = new Float64Array(nb), Y = new Float64Array(nb), energy = Infinity, last = Infinity, round = 0, since = 0; const pc = cs.slice(), ps = sn.slice();
  for (; round < rounds; round++) {
    X = new Float64Array(nb); Y = new Float64Array(nb);
    for (let p = 0; p < m; p++) { const c = w[p] * cs[p], s = w[p] * sn[p]; for (let a = 0; a < nb; a++) { const x = B1[p * nb + a], y = B2[p * nb + a]; X[a] += c * x - s * y; Y[a] += s * x + c * y; } }
    cholSolve(K, nb, X); cholSolve(K, nb, Y); let e = 0, move = 0;
    for (let p = 0; p < m; p++) {
      let a = 0, b = 0, c = 0, d = 0; for (let k = 0; k < nb; k++) { const x = B1[p * nb + k], y = B2[p * nb + k]; a += X[k] * x; b += X[k] * y; c += Y[k] * x; d += Y[k] * y; }
      const z = Math.hypot(a + d, c - b), u = (a + d) / z, v = (c - b) / z; move = Math.max(move, Math.abs(u - cs[p]) + Math.abs(v - sn[p])); cs[p] = u; sn[p] = v; e += w[p] * ((a - u) ** 2 + (b + v) ** 2 + (c - v) ** 2 + (d - u) ** 2);
    }
    energy = e; if (move < tol) { round++; break; }
    since = e > last ? 0 : since + 1; last = e; const b = since / (since + 3); // extrapolate the turning angles; start again whenever the strain grows
    for (let p = 0; p < m; p++) { const u = cs[p], v = sn[p], x = b * (v * pc[p] - u * ps[p]); pc[p] = u; ps[p] = v; const c = Math.cos(x), q = Math.sin(x); cs[p] = u * c - v * q; sn[p] = v * c + u * q; }
  }
  const at = (s, t) => {
    const x = (s - (S[0] + S[1]) / 2) / hs, y = (t - (T[0] + T[1]) / 2) / ht, P = legendre(ns, x), Q = legendre(nt, y), { E, F, G } = strip(R, t), W = Math.sqrt(E * G - F * F), r = 1 / Math.sqrt(E), u = -F / (E * (W * r)), v = 1 / (W * r);
    let c = 0, px = 0, py = 0, a = 0, b = 0, g = 0, d = 0; for (let k = 0; k <= ns; k++) for (let l = 0; l <= nt; l++) { if (!k && !l) continue; const f = P.p[k] * Q.p[l], ds = (P.d[k] * Q.p[l]) / hs, dt = (P.p[k] * Q.d[l]) / ht, f1 = ds * r, f2 = ds * u + dt * v; px += X[c] * f; py += Y[c] * f; a += X[c] * f1; b += X[c] * f2; g += Y[c] * f1; d += Y[c] * f2; c++; }
    const plus = Math.hypot(a + d, g - b) / 2, minus = Math.hypot(a - d, g + b) / 2; return { p: [px, py], big: plus + minus, small: plus - minus };
  };
  return { at, rms: Math.sqrt(energy / (2 * area)), rounds: round, done: round < rounds };
}

/* ── 7.2 flat graphs z = f(x, y) with exact derivatives ── */
/** h with h″(q) = exp(−a/q) for q > 0 and h = 0 for q ≤ 0: smooth, and flat to every order at 0. */
const BEND = 0.3, G24 = gauss(24);
export function flatBend(q) { if (q <= 0) return [0, 0, 0]; let h = 0, d = 0; for (let i = 0; i < 24; i++) { const t = (q * (1 + G24.x[i])) / 2, e = (Math.exp(-BEND / t) * G24.w[i] * q) / 2; d += e; h += (q - t) * e; } return [h, d, Math.exp(-BEND / q)]; }
const linear = (dir, g) => (x, y) => { const [f, d, dd] = g(dir[0] * x + dir[1] * y); return [f, d * dir[0], d * dir[1], dd * dir[0] ** 2, dd * dir[0] * dir[1], dd * dir[1] ** 2]; };
/** Y·g(X/Y): a cone with its vertex at X = Y = 0. */
const conical = (g) => (X, Y) => { const q = X / Y, [f, d, dd] = g(q); return [Y * f, d, f - q * d, dd / Y, (-q * dd) / Y, (q * q * dd) / Y]; };
const ANG = 0.45, twoCone = conical((q) => flatBend(q).map((x) => 0.8 * x)), oneCone = conical((q) => [0.45 * q * q, 0.9 * q, 0.9]);
export const FLAPS = [90, 210, 330].map((d) => [Math.cos((d * TAU) / 360), Math.sin((d * TAU) / 360)]);
const flap = FLAPS.map((d) => linear(d, (t) => flatBend(t - 0.5).map((x) => 11 * x)));
/** The curve (R cos φ, R sin φ, climb·R·φ) round (x0, y0) seen from above: sheet C lies on its tangent lines. */
export const HELIX = { x0: 0.35, y0: 1.55, R: 0.5, climb: 0.45 };
/** The angle φ of the point where the tangent line through (x, y) touches. */
const touching = (x, y) => { const X = x - HELIX.x0, Y = y - HELIX.y0; return Math.atan2(Y, X) - Math.acos(HELIX.R / Math.hypot(X, Y)); };
/** Each: jet(x, y) = [f, fx, fy, fxx, fxy, fyy], the sheet's outline, and the exact kind of the pieces. */
export const FLATS = {
  cylinder: { kind: 'cylinder', box: [1, 0.9], jet: linear([Math.cos(ANG), Math.sin(ANG)], (u) => [0.35 * u * u + 0.08 * u ** 3, 0.7 * u + 0.24 * u * u, 0.7 + 0.48 * u]) },
  cone: { kind: 'cone', box: [1, 0.9], vertex: [0.3, -1.45], jet: (x, y) => oneCone(x - 0.3, y + 1.45) },
  tangent: { kind: 'tangent', box: [1, 0.9], edge: (p) => [HELIX.x0 + HELIX.R * Math.cos(p), HELIX.y0 + HELIX.R * Math.sin(p)], touch: touching,
    jet(x, y) { // at distance t (from above) along the tangent that touches at φ: height climb·(Rφ + t), gradient climb·(tangent), second derivatives (climb/t)·n nᵀ
      const p = touching(x, y), t = Math.sqrt((x - HELIX.x0) ** 2 + (y - HELIX.y0) ** 2 - HELIX.R ** 2), c = Math.cos(p), s = Math.sin(p), a = HELIX.climb, b = a / t; return [a * (HELIX.R * p + t), -a * s, a * c, b * c * c, b * c * s, b * s * s]; } },
  two: { kind: 'two', box: [1, 0.6], jet(x, y) { if (x === 0) return [0, 0, 0, 0, 0, 0]; const up = x > 0, j = twoCone(Math.abs(x), up ? 1 + y : 1 - y); return up ? j : [j[0], -j[1], -j[2], j[3], j[4], j[5]]; } },
  flaps: { kind: 'flaps', disc: 1, jet(x, y) { const o = [0, 0, 0, 0, 0, 0]; for (const f of flap) f(x, y).forEach((q, i) => { o[i] += q; }); return o; } },
};
export const spoiled = (S, eps) => (eps ? (x, y) => { const j = S.jet(x, y); return [j[0] + (eps * (x * x + y * y)) / 2, j[1] + eps * x, j[2] + eps * y, j[3] + eps, j[4], j[5] + eps]; } : S.jet);
export const onSheet = (S, x, y, e = 1e-9) => (S.disc ? Math.hypot(x, y) <= S.disc + e : Math.abs(x) <= S.box[0] + e && Math.abs(y) <= S.box[1] + e);
/** H, K for the upward normal. */
export function graphCurvature([, p, q, r, s, t]) { const w2 = 1 + p * p + q * q; return { H: ((1 + q * q) * r - 2 * p * q * s + (1 + p * p) * t) / (2 * w2 ** 1.5), K: (r * t - s * s) / (w2 * w2) }; }
/** Directions (dx, dy) with zero normal curvature: none, one or two. planar: all second derivatives are zero. */
export function asymptotic([, , , r, s, t], flat = false) {
  if (r === 0 && s === 0 && t === 0) return { planar: true, dirs: [] };
  if (flat) return { dirs: [Math.abs(r) > Math.abs(t) ? [-s, r] : [t, -s]].map((d) => { const l = Math.hypot(...d); return [d[0] / l, d[1] / l]; }) }; // r·t = s² by the formula of the sheet
  const D = s * s - r * t; if (D < 0) return { dirs: [] };
  const m = (r + t) / 2, a = 0.5 * Math.atan2(2 * s, r - t), R = Math.hypot((r - t) / 2, s), c = clamp(-m / R, -1, 1), b = 0.5 * Math.acos(c); return { dirs: [a + b, a - b].map((z) => [Math.cos(z), Math.sin(z)]) };
}
/** Follow the asymptotic direction from (x, y) both ways to the edge of the sheet, step by step (Runge–Kutta). */
export function follow(S, jet, x, y, flat, which = 0, h = 0.02) {
  const at = asymptotic(jet(x, y), flat); if (!at.dirs.length) return { planar: !!at.planar, pts: null };
  const start = at.dirs[which] ?? at.dirs[0], side = (sign) => {
    let p = [x, y], d = mul2(start, sign), pts = [], ends = 'edge';
    const dir = (z, near) => { const a = asymptotic(jet(z[0], z[1]), flat); if (!a.dirs.length) return null; let best = null, bv = -1; for (const e of a.dirs) { const c = e[0] * near[0] + e[1] * near[1]; if (Math.abs(c) > bv) { bv = Math.abs(c); best = c < 0 ? [-e[0], -e[1]] : e; } } return best; };
    for (let i = 0; i < 400; i++) {
      const step = (q) => { const k1 = dir(p, d); if (!k1) return null; const k2 = dir(ad2(p, k1, q / 2), k1); if (!k2) return null; const k3 = dir(ad2(p, k2, q / 2), k2); if (!k3) return null; const k4 = dir(ad2(p, k3, q), k3); if (!k4) return null; return [[p[0] + (q * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])) / 6, p[1] + (q * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])) / 6], k4]; };
      let z = step(h); if (!z) { ends = 'stopped'; break; }
      if (!onSheet(S, ...z[0], 0)) { let a = 0, b = h; for (let k = 0; k < 30; k++) { const c = (a + b) / 2, y2 = step(c); if (y2 && onSheet(S, ...y2[0], 0)) a = c; else b = c; } z = step(a); if (z) pts.push(z[0]); break; }
      [p, d] = z; pts.push(p);
    }
    return { pts, ends };
  };
  const a = side(1), b = side(-1), pts = [...b.pts.reverse(), [x, y], ...a.pts], z = pts.map(([u, v]) => [u, v, jet(u, v)[0]]), i0 = b.pts.length;
  let chord = 0; const p = pts[0], q = pts[pts.length - 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L > 0) for (const c of pts) chord = Math.max(chord, Math.abs((c[0] - p[0]) * (q[1] - p[1]) - (c[1] - p[1]) * (q[0] - p[0])) / L);
  let l = 0; const arc = z.map((c, i) => (i ? (l += len(sub(c, z[i - 1]))) : 0)), a0 = arc[i0]; return { planar: false, pts, space: z, i0, arc: arc.map((c) => c - a0), bow: chord, length: l, stopped: a.ends === 'stopped' || b.ends === 'stopped' };
}
const mul2 = (a, c) => [a[0] * c, a[1] * c], ad2 = (a, b, c) => [a[0] + b[0] * c, a[1] + b[1] * c];
/** 1/H along a followed ruling, its best straight line and where that line reaches zero (the focal point). */
export function focal(jet, path) {
  const y = path.pts.map((p) => 1 / graphCurvature(jet(...p)).H), n = y.length, x = path.arc, x0 = x[0], x1 = x[n - 1], y0 = y[0], y1 = y[n - 1], slope = (y1 - y0) / (x1 - x0), size = Math.max(Math.abs(y0), Math.abs(y1)); let off = 0; for (let i = 0; i < n; i++) off = Math.max(off, Math.abs(y[i] - y0 - slope * (x[i] - x0)) / size);
  const parallel = Math.abs(slope) * (x1 - x0) < 1e-7 * size, zero = parallel ? null : x0 - y0 / slope, a = path.space[0], b = path.space[n - 1], point = parallel ? null : mid(a, b, (zero - x0) / (x1 - x0)); return { y, slope, off, parallel, zero, point };
}
/** Classify the sheet near (x, y) from three neighbouring rulings, by the behaviour of the focal point. */
export function classify(S, jet, x, y, eta = 1e-3) {
  const c = follow(S, jet, x, y, true); if (c.planar) return { type: 'planar', path: null };
  const f = focal(jet, c), k = c.i0, d = asymptotic(jet(x, y), true).dirs[0], nb = [-eta, eta].map((e) => { const p = [x - d[1] * e, y + d[0] * e]; return onSheet(S, ...p) ? p : null; }).filter(Boolean).map((p) => { const q = follow(S, jet, ...p, true); return q.pts ? { p, path: q, f: focal(jet, q) } : null; });
  const out = { path: c, f, dir: d, type: 'mixed', move: null };
  if (nb.length === 0 || nb.some((q) => !q)) return out;
  if (f.parallel && nb.every((q) => q.f.parallel)) return { ...out, type: 'cylinder' };
  if (f.parallel || nb.some((q) => q.f.parallel)) return out;
  const u = nb[0], w = nb.length > 1 ? nb[1] : { p: [x, y], f }, gap = Math.hypot(w.p[0] - u.p[0], w.p[1] - u.p[1]), m = sub(w.f.point, u.f.point), move = len(m) / gap, e = unit(sub(c.space[c.space.length - 1], c.space[0]));
  return { ...out, type: move < 1e-4 ? 'cone' : 'tangent', move, along: move < 1e-4 ? null : Math.abs(dot(unit(m), e)) };
}

/* ── 7.3 surfaces for the map of H ── */
const TOR = [1.1, 0.5];
/** X(u, v) before the stretch, ranges, the side of N and words for both sides (null: up or down depends on the place), whether H = 0 is exact at stretch 1 (or at every stretch). */
export const MAPS = {
  catenoid: { zero: 'one', U: [0, TAU], V: [-1.1, 1.1], nu: 48, nv: 18, side: 1, normal: ['away from the axis', 'towards the axis'], X: (u, v) => [Math.cosh(v) * Math.cos(u), Math.cosh(v) * Math.sin(u), v] },
  helicoid: { zero: 'all', U: [-Math.PI, Math.PI], V: [-1.4, 1.4], nu: 40, nv: 20, side: -1, normal: null, X: (u, v) => [v * Math.cos(u), v * Math.sin(u), 0.45 * u] },
  enneper: { zero: 'one', U: [0, TAU], V: [0.001, 1], nu: 44, nv: 16, side: 1, normal: ['up at the centre', 'down at the centre'], X: (a, r) => { const u = r * Math.cos(a), v = r * Math.sin(a); return [1.1 * (u - u ** 3 / 3 + u * v * v), 1.1 * (-v + v ** 3 / 3 - v * u * u), 1.1 * (u * u - v * v)]; } },
  scherk: { zero: 'one', U: [-1.3, 1.3], V: [-1.3, 1.3], nu: 30, nv: 30, side: 1, normal: ['upwards', 'downwards'], X: (x, y) => [x, y, Math.log(Math.cos(y) / Math.cos(x))] },
  sphere: { zero: null, U: [0, TAU], V: [-1.5, 1.5], nu: 40, nv: 22, side: 1, normal: ['outwards', 'inwards'], X: (u, v) => [1.2 * Math.cos(v) * Math.cos(u), 1.2 * Math.cos(v) * Math.sin(u), 1.2 * Math.sin(v)] },
  torus: { zero: null, U: [0, TAU], V: [-Math.PI, Math.PI], nu: 48, nv: 22, side: 1, normal: ['outwards', 'inwards'], X: (u, v) => [(TOR[0] + TOR[1] * Math.cos(v)) * Math.cos(u), (TOR[0] + TOR[1] * Math.cos(v)) * Math.sin(u), TOR[1] * Math.sin(v)] },
};
export const stretched = (key, q) => { const f = MAPS[key].X; return q === 1 ? f : (u, v) => { const p = f(u, v); return [p[0], p[1], q * p[2]]; }; };
/** H, k1, k2 on a grid of cells: the values that colour the map and give the cloud of dots. */
export function mapOf(key, q, side = 1) {
  const M = MAPS[key], X = stretched(key, q), nu = M.nu, nv = M.nv, H = new Float64Array(nu * nv), k = []; let lo = Infinity, hi = -Infinity;
  const turn = ['catenoid', 'sphere', 'torus'].includes(key), row = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { // surfaces of revolution: one column is enough
    const v = M.V[0] + ((M.V[1] - M.V[0]) * (j + 0.5)) / nv, u = M.U[0] + ((M.U[1] - M.U[0]) * (i + 0.5)) / nu, z = turn && i ? row[j] : measure(X, u, v, side * M.side); if (!i) row[j] = z;
    H[j * nu + i] = z.H; lo = Math.min(lo, z.H); hi = Math.max(hi, z.H); if (!turn || !i) k.push([z.k1, z.k2]);
  }
  return { H, lo, hi, k, nu, nv };
}
/** The circle of curvature k in the direction d at p, as an arc of half-length L. */
export function sectionArc(z, d, k, L = 0.75, n = 24) { return seq(-L, L, n, (s) => { const a = k * s, x = Math.abs(a) < 1e-9 ? s : Math.sin(a) / k, y = Math.abs(a) < 1e-9 ? 0 : (1 - Math.cos(a)) / k; return add(z.p, add(mul(d, x), mul(z.N, y))); }); }
export const normalCurvature = (z, phi) => z.k1 * Math.cos(phi) ** 2 + z.k2 * Math.sin(phi) ** 2;

/* ── 7.4 area of a pushed surface of revolution ── */
/** r(z), r′, r″ with N away from the axis. Half-height h. */
export const PROFILES = {
  catenoid: (z) => [Math.cosh(z), Math.sinh(z), Math.cosh(z)], cylinder: () => [1, 0, 0], barrel: (z) => { const r = Math.sqrt(1.69 - z * z); return [r, -z / r, -1.69 / r ** 3]; }, cone: (z) => [1.1 + 0.4 * z, 0.4, 0],
};
export function profileData(kind, z) { const [r, d, dd] = PROFILES[kind](z), w = Math.hypot(1, d), kv = dd / w ** 3, ku = -1 / (r * w); return { r, d, w, ku, kv, H: (ku + kv) / 2, K: ku * kv }; }
/** The reader's bump at height c, half-width w, varying round the axis: (1 − s²)³·(1 + m·cos(qθ))/(1 + m), s = (z − c)/w. */
export function bump({ c, w, q, m }) { return (z, th) => { const s = (z - c) / w; if (Math.abs(s) >= 1) return [0, 0, 0]; const g = 1 - s * s, k = 1 / (1 + m), a = (1 + m * Math.cos(q * th)) * k; return [g ** 3 * a, ((-6 * s * g * g) / w) * a, -(g ** 3) * m * q * Math.sin(q * th) * k]; }; }
/** Quadrature nodes over the support of the bump: z by Gauss, the angle by equal steps (exact enough for these waves). */
export function pressSetup(kind, b, nz = 32, na = 48) {
  const phi = bump(b), G = gauss(nz), rows = []; for (let i = 0; i < nz; i++) { const z = b.c + b.w * G.x[i], P = profileData(kind, z); for (let j = 0; j < na; j++) { const th = (TAU * j) / na, [f, fz, ft] = phi(z, th); rows.push([f, ft / P.r, fz / P.w, P.ku, P.kv, (P.r * P.w * G.w[i] * b.w * TAU) / na, P.H, P.K]); } } return rows;
}
/** Exact change of area of X + tφN: |X_u × X_v| = area·√(a²b² + b²c² + a²d²), a = 1 − tφk_u, b = 1 − tφk_v, c, d the slopes of tφ. */
export function areaChange(rows, t) { let s = 0; for (const [f, fu, fv, ku, kv, w] of rows) { const a = 1 - t * f * ku, b = 1 - t * f * kv, c = t * fu, d = t * fv; const q = a * a * b * b + b * b * c * c + a * a * d * d - 1; s += (w * q) / (1 + Math.sqrt(1 + q)); } return s; }
export const firstLaw = (rows) => rows.reduce((s, [f, , , , , w, H]) => s - 2 * w * H * f, 0);
/** A″(0) = ∫(|∇φ|² + 2Kφ²); with H = 0 this is ∫(|∇φ|² − |A|²φ²). */
export const secondLaw = (rows) => rows.reduce((s, [f, fu, fv, , , w, , K]) => s + w * (fu * fu + fv * fv + 2 * K * f * f), 0);
export const slopeOf = (rows, h = 1e-3) => (8 * (areaChange(rows, h) - areaChange(rows, -h)) - (areaChange(rows, 2 * h) - areaChange(rows, -2 * h))) / (12 * h);
export const curveOf = (rows, h = 4e-3) => (-areaChange(rows, 2 * h) + 16 * areaChange(rows, h) + 16 * areaChange(rows, -h) - areaChange(rows, -2 * h)) / (12 * h * h);
export function bandArea(kind, h) { const G = gauss(40); let s = 0; for (let i = 0; i < 40; i++) { const [r, d] = PROFILES[kind](h * G.x[i]); s += G.w[i] * h * TAU * r * Math.hypot(1, d); } return s; }

/* ── 7.4 the catenoid between equal rings: stability ── */
/** φ = (cos(πz/2h) + c·cos(3πz/2h))·cos(qθ), zero on both rings. */
export const wave = (h, c) => (z) => { const a = Math.PI / (2 * h); return [Math.cos(a * z) + c * Math.cos(3 * a * z), -a * Math.sin(a * z) - 3 * a * c * Math.sin(3 * a * z)]; };
/** ∫|∇φ|² and ∫|A|²φ² on the catenoid |z| < h (in these coordinates the metric factor cancels). */
export function balance(h, c, q) { const G = gauss(40), f = wave(h, c), k = q ? Math.PI : TAU; let g = 0, a = 0; for (let i = 0; i < 40; i++) { const z = h * G.x[i], [p, d] = f(z), w = G.w[i] * h * k; g += w * (d * d + q * q * p * p); a += (w * 2 * p * p) / Math.cosh(z) ** 2; } return { grow: g, gain: a, second: g - a, ratio: g / a }; }
export function waveRows(h, c, q, nz = 40, na = 24) { const f = wave(h, c), G = gauss(nz), rows = []; for (let i = 0; i < nz; i++) { const z = h * G.x[i], P = profileData('catenoid', z), [p, d] = f(z); for (let j = 0; j < na; j++) { const th = (TAU * j) / na, a = Math.cos(q * th); rows.push([p * a, (-p * q * Math.sin(q * th)) / P.r, (d * a) / P.w, P.ku, P.kv, (P.r * P.w * G.w[i] * h * TAU) / na, P.H, P.K]); } } return rows; }
/** Smallest possible ratio ∫|∇φ|²/∫|A|²φ²: φ″ + μ·2 sech²z·φ = 0, even, φ(±h) = 0. By shooting. */
export function bestRatio(h) {
  const end = (m) => { const n = 80, d = h / n; let y = 1, p = 0; const F = (z, u) => (-2 * m * u) / Math.cosh(z) ** 2; for (let i = 0; i < n; i++) { const z = i * d, a1 = p, b1 = F(z, y), a2 = p + (d / 2) * b1, b2 = F(z + d / 2, y + (d / 2) * a1), a3 = p + (d / 2) * b2, b3 = F(z + d / 2, y + (d / 2) * a2), a4 = p + d * b3, b4 = F(z + d, y + d * a3); y += (d * (a1 + 2 * a2 + 2 * a3 + a4)) / 6; p += (d * (b1 + 2 * b2 + 2 * b3 + b4)) / 6; if (y < 0) return -1; } return y; };
  let lo = 0, hi = 1; while (end(hi) > 0) hi *= 2; for (let k = 0; k < 44; k++) { const m = (lo + hi) / 2; if (end(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2;
}
/** Where 1 − z·tanh z, the push that a change of scale gives, reaches zero: the last stable half-height. */
export const LAST = (() => { let a = 1, b = 1.5; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (1 - m * Math.tanh(m) > 0) a = m; else b = m; } return a; })();
/** Area of the catenoid |z| < h over the area of the two discs in its rings. */
export const discRatio = (h) => (h + Math.sinh(h) * Math.cosh(h)) / Math.cosh(h) ** 2;
export const EVEN = (() => { let a = 0.3, b = 1; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (discRatio(m) < 1) a = m; else b = m; } return a; })();
