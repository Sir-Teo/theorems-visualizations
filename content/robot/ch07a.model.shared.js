// Models for Robotics 7.1–7.4: timing laws, speed profiles, via points and the fastest timing along a path. Own code; the tests check it against published values.
export const TAU = 2 * Math.PI, RAD = Math.PI / 180;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ── 7.1: polynomial timing laws on the unit interval ── */
export const LAWS = {
  cubic: { s: [(u) => u * u * (3 - 2 * u), (u) => 6 * u * (1 - u), (u) => 6 - 12 * u, () => -12], speed: 1.5, acc: 6 },
  quintic: { s: [(u) => u ** 3 * (10 - 15 * u + 6 * u * u), (u) => 30 * (u * (1 - u)) ** 2, (u) => 60 * u * (1 - u) * (1 - 2 * u), (u) => 60 * (1 - 6 * u + 6 * u * u)], speed: 15 / 8, acc: 10 / Math.sqrt(3) },
};
/** Shortest time for a turn D with speed limit V and acceleration limit A, and the two bounds it comes from. */
export function shortest(law, D, V, A) { const L = LAWS[law], bySpeed = (L.speed * D) / V, byAcc = Math.sqrt((L.acc * D) / A); return { bySpeed, byAcc, T: Math.max(bySpeed, byAcc) }; }
/** The turn, in units of V²/A, at which both laws need the same time: quintic held by speed, cubic by acceleration. */
export const EQUAL_TURN = 6 / (15 / 8) ** 2;
/** Swing left in an undamped springy tool after the move, as a share of the turn. w = 2π × (own swings during the move). */
export function leftover(law, w) {
  const h = w / 2, s = Math.sin(h), c = Math.cos(h);
  if (law === 'cubic') return h < 0.02 ? 1 : Math.abs((24 * (s - h * c)) / w ** 3); // 12 ∫ x sin(wx) over the whole move, divided by w
  if (h < 0.3) return 1 - (w * w) / 56; // first terms of the series
  return Math.abs((2 / w) * (120 * (3 * h * h * s - h ** 3 * c + 6 * h * c - 6 * s) - 30 * w * w * (s - h * c)) / w ** 4);
}
/** Bending of the tool, tip minus hand, as a share of the turn, at time u (move from 0 to 1): y'' + w²y = −s''. Exact stepwise solution. */
export function springRun(law, w, end = 2, n = 1600) {
  const f = (u) => (u < 1 ? -LAWS[law].s[2](u) : 0), h = 1 / Math.round(n / end), N = Math.round(end / h), out = [[0, 0]]; let y = 0, v = 0; const c = Math.cos(w * h), s = Math.sin(w * h);
  for (let i = 0; i < N; i++) { // forcing linear within the step
    const u = i * h, f0 = i * h < 1 - 1e-12 ? -LAWS[law].s[2](u) : 0, f1 = i * h < 1 - 1e-12 ? -LAWS[law].s[2](u + h) : f(u + h), k = (f1 - f0) / h, p = f0 / w ** 2, q = k / w ** 2, a = y - p, b = (v - q) / w;
    y = p + q * h + a * c + b * s; v = q - a * w * s + b * w * c; out.push([u + h, y, v]);
  }
  return out;
}

/* ── 7.2: trapezoid, triangle, S-curve, two joints ── */
export function trapezoid(D, V, A) {
  if (!(D > 0)) return { T: 0, ta: 0, vp: 0, coast: 0, v: () => 0, x: () => 0, a: () => 0 };
  const full = V * V <= A * D * (1 + 1e-12), vp = full ? V : Math.sqrt(A * D), ta = vp / A, coast = full ? Math.max(0, D / V - V / A) : 0, T = 2 * ta + coast;
  return { T, ta, vp, coast, v: (t) => (t <= 0 || t >= T ? 0 : Math.min(A * t, vp, A * (T - t))), a: (t) => (t < 0 || t >= T ? 0 : t < ta ? A : t < T - ta ? 0 : -A), x: (t) => (t <= 0 ? 0 : t >= T ? D : t < ta ? (A * t * t) / 2 : t < T - ta ? vp * (t - ta / 2) : D - (A * (T - t) ** 2) / 2) };
}
/** Slowest cruise that ends at time T with acceleration A: v = (AT − √(A²T² − 4AD))/2. */
export function stretched(D, A, T) { if (!(D > 0)) return trapezoid(0, 1, 1); const v = (A * T - Math.sqrt(Math.max(0, (A * T) ** 2 - 4 * A * D))) / 2; return trapezoid(D, v, A); }
/** Two joints turning D = [D1, D2] with limits V, A. how: 'alone' | 'finish' | 'line'. */
export function together(D, V, A, how) {
  const own = D.map((d, i) => trapezoid(d, V[i], A[i])), late = Math.max(...own.map((p) => p.T));
  if (how === 'alone') return { joints: own, T: late, own };
  if (how === 'finish') return { joints: D.map((d, i) => stretched(d, A[i], late)), T: late, own };
  const on = [0, 1].filter((i) => D[i] > 0), v = Math.min(...on.map((i) => V[i] / D[i])), a = Math.min(...on.map((i) => A[i] / D[i])), s = trapezoid(1, v, a);
  const sets = (k) => on.filter((i) => (k === 'v' ? V[i] / D[i] <= v * (1 + 1e-9) : A[i] / D[i] <= a * (1 + 1e-9)));
  return { joints: D.map((d) => ({ T: s.T, vp: d * s.vp, ta: s.ta, coast: s.coast, v: (t) => d * s.v(t), x: (t) => d * s.x(t), a: (t) => d * s.a(t) })), T: s.T, own, v, a, s, setsV: sets('v'), setsA: sets('a') };
}
/** Largest distance (degrees) of the joint path from the straight line between its ends. */
export function offLine(run, D, n = 400) { const L = Math.hypot(...D); let m = 0; if (L) for (let i = 1; i < n; i++) { const t = (run.T * i) / n; m = Math.max(m, Math.abs(run.joints[0].x(t) * D[1] - run.joints[1].x(t) * D[0]) / L); } return m; }
/** Speed profile with jerk limit J as well: all cases, from rest to rest. Returns pieces [duration, jerk]. */
export function sCurve(D, V, A, J) {
  const ramp = (v) => (v * J >= A * A ? { tj: A / J, ta: v / A + A / J } : { tj: Math.sqrt(v / J), ta: 2 * Math.sqrt(v / J) });
  let r = ramp(V), vp = V, coast = D / V - r.ta;
  if (coast < 0) { vp = D >= (2 * A ** 3) / J ** 2 ? (-(A * A) / J + Math.sqrt((A * A / J) ** 2 + 4 * A * D)) / 2 : (D / 2) ** (2 / 3) * J ** (1 / 3); r = ramp(vp); coast = 0; }
  const hold = Math.max(0, r.ta - 2 * r.tj), pieces = [[r.tj, J], [hold, 0], [r.tj, -J], [coast, 0], [r.tj, -J], [hold, 0], [r.tj, J]], T = 2 * r.ta + coast;
  const at = (t) => { let x = 0, v = 0, a = 0, left = Math.min(Math.max(t, 0), T), j = 0; for (const [d, k] of pieces) { const h = Math.min(d, left); x += v * h + (a * h * h) / 2 + (k * h ** 3) / 6; v += a * h + (k * h * h) / 2; a += k * h; left -= h; if (h > 0) j = k; if (left <= 0) break; } return { x, v, a, j }; };
  return { T, vp, tj: r.tj, ta: r.ta, hold, coast, ap: J * r.tj, pieces, at };
}

/* ── 7.3: cubic pieces through via points ── */
/** Slopes at the via points for one coordinate. rule: 'near' | 'rest' (spline, still at both ends) | 'natural' (spline, no end acceleration). */
export function slopes(ts, ys, rule) {
  const n = ts.length, h = ts.slice(1).map((t, i) => t - ts[i]), d = h.map((x, i) => (ys[i + 1] - ys[i]) / x);
  if (rule === 'near') return ys.map((_, i) => (i === 0 || i === n - 1 ? 0 : (ys[i + 1] - ys[i - 1]) / (ts[i + 1] - ts[i - 1])));
  const a = Array(n).fill(0), b = Array(n).fill(1), c = Array(n).fill(0), r = Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) { a[i] = h[i]; b[i] = 2 * (h[i - 1] + h[i]); c[i] = h[i - 1]; r[i] = 3 * (h[i - 1] * d[i] + h[i] * d[i - 1]); }
  if (rule === 'natural') { b[0] = b[n - 1] = 2; c[0] = a[n - 1] = 1; r[0] = 3 * d[0]; r[n - 1] = 3 * d[n - 2]; }
  for (let i = 1; i < n; i++) { const q = a[i] / b[i - 1]; b[i] -= q * c[i - 1]; r[i] -= q * r[i - 1]; }
  const s = Array(n); for (let i = n - 1; i >= 0; i--) s[i] = (r[i] - (i < n - 1 ? c[i] * s[i + 1] : 0)) / b[i]; return s;
}
/** Value (k = 0) or k-th derivative of the cubic piece from (y0, m0) to (y1, m1) of duration h, at time t inside the piece. */
export function piece(y0, y1, m0, m1, h, t, k = 0) {
  const a2 = (3 * (y1 - y0) - (2 * m0 + m1) * h) / h ** 2, a3 = (2 * (y0 - y1) + (m0 + m1) * h) / h ** 3;
  return k === 0 ? y0 + t * (m0 + t * (a2 + t * a3)) : k === 1 ? m0 + t * (2 * a2 + 3 * a3 * t) : k === 2 ? 2 * a2 + 6 * a3 * t : 6 * a3;
}
/** Jump of the acceleration at each inner via point. */
export function accJumps(ts, ys, m) { const out = []; for (let i = 1; i < ts.length - 1; i++) out.push(piece(ys[i], ys[i + 1], m[i], m[i + 1], ts[i + 1] - ts[i], 0, 2) - piece(ys[i - 1], ys[i], m[i - 1], m[i], ts[i] - ts[i - 1], ts[i] - ts[i - 1], 2)); return out; }
/** Integral of the squared acceleration. */
export function effort(ts, ys, m) { let E = 0; for (let i = 0; i < ts.length - 1; i++) { const h = ts[i + 1] - ts[i], p = piece(ys[i], ys[i + 1], m[i], m[i + 1], h, 0, 2), q = piece(ys[i], ys[i + 1], m[i], m[i + 1], h, h, 2); E += (h * (p * p + p * q + q * q)) / 3; } return E; }
/** Largest distance between two curves (lists of coordinates with their slopes), segment by segment. */
export function changes(ts, Y0, M0, Y1, M1, n = 80) {
  return ts.slice(1).map((_, i) => { const h = ts[i + 1] - ts[i]; let m = 0; for (let k = 0; k <= n; k++) { const t = (h * k) / n; m = Math.max(m, Math.hypot(...Y0.map((_, c) => piece(Y1[c][i] - Y0[c][i], Y1[c][i + 1] - Y0[c][i + 1], M1[c][i] - M0[c][i], M1[c][i + 1] - M0[c][i + 1], h, t)))); } return m; });
}

/* ── 7.4: fastest timing along a fixed path, arm of two uniform rods in a horizontal plane ── */
export const ARM = { m1: 2, m2: 1.5, l1: 1, l2: 0.8 };
export function tip(q, p = ARM) { const a = [p.l1 * Math.cos(q[0]), p.l1 * Math.sin(q[0])]; return [a, [a[0] + p.l2 * Math.cos(q[0] + q[1]), a[1] + p.l2 * Math.sin(q[0] + q[1])]]; }
/** Joint angles, q' and q'' with respect to s on the straight line P0 → P1 (elbow angle positive). */
export function onLine(P0, P1, s, p = ARM) {
  const { l1, l2 } = p, d = [P1[0] - P0[0], P1[1] - P0[1]], x = P0[0] + s * d[0], y = P0[1] + s * d[1], q2 = Math.acos((x * x + y * y - l1 * l1 - l2 * l2) / (2 * l1 * l2)), q1 = Math.atan2(y, x) - Math.atan2(l2 * Math.sin(q2), l1 + l2 * Math.cos(q2)), a = q1, b = q1 + q2, ca = l1 * Math.cos(a), sa = l1 * Math.sin(a), cb = l2 * Math.cos(b), sb = l2 * Math.sin(b), det = l1 * l2 * Math.sin(q2);
  const solve = (u, w) => [(cb * u + sb * w) / det, (-(ca + cb) * u - (sa + sb) * w) / det], qs = solve(d[0], d[1]), w = qs[0] + qs[1], qss = solve(ca * qs[0] ** 2 + cb * w * w, sa * qs[0] ** 2 + sb * w * w);
  return { q: [q1, q2], qs, qss };
}
/** m(s) and c(s) in τ = m s'' + c s'²; there is no gravity term in a horizontal plane. */
export function reduced(P0, P1, s, p = ARM) {
  const { q, qs, qss } = onLine(P0, P1, s, p), A = (p.m1 * p.l1 ** 2) / 3 + p.m2 * (p.l1 ** 2 + p.l2 ** 2 / 3), B = (p.m2 * p.l2 ** 2) / 3, D = (p.m2 * p.l1 * p.l2) / 2, c = Math.cos(q[1]), h = D * Math.sin(q[1]), M = [[A + 2 * D * c, B + D * c], [B + D * c, B]], mul = (v) => M.map((r) => r[0] * v[0] + r[1] * v[1]), e = mul(qss);
  return { q, m: mul(qs), c: [e[0] - h * (2 * qs[0] * qs[1] + qs[1] ** 2), e[1] + h * qs[0] ** 2] };
}
/** Largest x = s'² for which some s'' obeys every row a s'' + b x + e ≤ 0. */
function largest(rows) {
  let H = Infinity; const put = (k, r) => { if (k > 1e-14) H = Math.min(H, -r / k); };
  for (const [a, b, e] of rows) if (Math.abs(a) < 1e-12) put(b, e);
  for (const [a, b, e] of rows) if (a > 1e-12) for (const [a2, b2, e2] of rows) if (a2 < -1e-12) put(b / a - b2 / a2, e / a - e2 / a2);
  return Math.max(0, H);
}
/** Smallest and largest admissible s'' at given x. */
export function range(rows, x) { let lo = -Infinity, hi = Infinity; for (const [a, b, e] of rows) { if (a > 1e-12) hi = Math.min(hi, -(b * x + e) / a); else if (a < -1e-12) lo = Math.max(lo, -(b * x + e) / a); } return [lo, hi]; }
export const speedLimit = (rows) => Math.sqrt(largest(rows));
export const limits = (m, c, tau) => [0, 1].flatMap((i) => [[m[i], c[i], -tau[i]], [-m[i], -c[i], -tau[i]]]);
/** Is the straight line inside the reach, away from the straight and the folded arm, and long enough? */
export function usable(P0, P1, p = ARM) { const d = [P1[0] - P0[0], P1[1] - P0[1]], L = Math.hypot(...d); if (L < 0.3) return 'short'; const t = clamp(-(P0[0] * d[0] + P0[1] * d[1]) / L ** 2, 0, 1); if (Math.hypot(P0[0] + t * d[0], P0[1] + t * d[1]) < p.l1 - p.l2 + 0.15) return 'folded'; return Math.max(Math.hypot(...P0), Math.hypot(...P1)) > p.l1 + p.l2 - 0.05 ? 'far' : ''; }
/**
 * Fastest timing on a grid of N steps (reachability analysis: a backward pass of the speeds from which the end can still be reached,
 * then a forward pass with the largest admissible s''). Torque rows are imposed at the middle of each step.
 */
export function fastest(P0, P1, tau, N = 400, p = ARM) {
  const D = 1 / N, mid = [], K = new Float64Array(N + 1), x = new Float64Array(N + 1), u = new Float64Array(N), top = new Uint8Array(N), t = new Float64Array(N + 1), torque = [], curve = [];
  for (let i = 0; i <= N; i++) { const r = reduced(P0, P1, i / N, p); curve.push(Math.sqrt(largest(limits(r.m, r.c, tau)))); if (i < N) { const z = reduced(P0, P1, (i + 0.5) / N, p); mid.push(z); z.rows = limits(z.m, z.c, tau).map(([a, b, e]) => [a + D * b, b, e]); } }
  for (let i = N - 1; i >= 0; i--) K[i] = largest([...mid[i].rows, [2 * D, 1, -K[i + 1]], [-2 * D, -1, 0]]);
  for (let i = 0; i < N; i++) {
    const [lo, hi] = range(mid[i].rows, x[i]), cap = (K[i + 1] - x[i]) / (2 * D); top[i] = hi <= cap ? 1 : 0; u[i] = Math.max(Math.min(hi, cap), lo, -x[i] / (2 * D)); x[i + 1] = Math.max(0, x[i] + 2 * D * u[i]);
    t[i + 1] = t[i] + (2 * D) / (Math.sqrt(x[i]) + Math.sqrt(x[i + 1])); const xm = (x[i] + x[i + 1]) / 2; torque.push([0, 1].map((k) => mid[i].m[k] * u[i] + mid[i].c[k] * xm));
  }
  return { N, x, u, t, T: t[N], speed: Array.from(x, Math.sqrt), curve, torque, top, mid, K };
}
