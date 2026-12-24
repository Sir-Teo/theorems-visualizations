// Models for MAT 7.5 to 7.8: Li's transformation times, the sum rule, an end-quenched bar, martensite geometry and tempering.
import { HRC_HV, JUDGE, TEMPER } from './ch07b.data.shared.js';

export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n, i));
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const R = 8.314, QA = 115060;

/* ── Li's S(X) = ∫ dX / [X^(0.4(1−X)) (1−X)^(0.4X)] and its inverse; X = sin²θ removes the end points. ── */
const NS = 1500, SX = new Float64Array(NS + 1), SS = new Float64Array(NS + 1);
for (let i = 1; i <= NS; i++) {
  const mid = ((i - 0.5) / NS) * (Math.PI / 2), x = Math.sin(mid) ** 2, w = 2 * Math.sin(mid) * Math.cos(mid) * (Math.PI / 2 / NS);
  SS[i] = SS[i - 1] + w / (x ** (0.4 * (1 - x)) * (1 - x) ** (0.4 * x)); SX[i] = Math.sin((i / NS) * (Math.PI / 2)) ** 2;
}
SX[NS] = 1;
export const S_END = SS[NS];
const lookup = (xs, ys, x) => { if (x <= xs[0]) return ys[0]; let a = 0, b = xs.length - 1; if (x >= xs[b]) return ys[b]; while (b - a > 1) { const m = (a + b) >> 1; if (xs[m] <= x) a = m; else b = m; } return ys[a] + ((ys[b] - ys[a]) * (x - xs[a])) / (xs[b] - xs[a]); };
export const S = (x) => lookup(SX, SS, x);
const NI = 3000, INV = Float64Array.from({ length: NI + 2 }, (_, i) => lookup(SS, SX, (i / NI) * S_END));
export const shareAt = (s) => { const u = (s / S_END) * NI; if (u >= NI) return 1; const i = Math.floor(u); return INV[i] + (INV[i + 1] - INV[i]) * (u - i); };

/* ── Steel: temperatures and times (Li 1998 and Grange as printed by Collins and others 2023, eqs 6 to 14) ── */
export const Ae3 = (k) => ((1570 - 323 * k.C - 25 * k.Mn + 80 * k.Si - 32 * k.Ni - 3 * k.Cr - 32) * 5) / 9;
export const Ae1 = (k) => ((1333 - 25 * k.Mn + 40 * k.Si - 26 * k.Ni + 42 * k.Cr - 32) * 5) / 9;
export const Bs = (k) => 637 - 58 * k.C - 35 * k.Mn - 15 * k.Ni - 34 * k.Cr - 41 * k.Mo;
/** Andrews 1965, linear formula. */
export const Ms = (k) => 539 - 423 * k.C - 30.4 * k.Mn - 17.7 * k.Ni - 12.1 * k.Cr - 7.5 * k.Mo;
export const LAW = {
  F: { a: 0.41, n: 3, top: Ae3, f: (k) => Math.exp(1 + 6.31 * k.C + 1.78 * k.Mn + 0.31 * k.Si + 1.12 * k.Ni + 2.7 * k.Cr + 4.06 * k.Mo) },
  P: { a: 0.32, n: 3, top: Ae1, f: (k) => Math.exp(-4.25 + 4.12 * k.C + 4.36 * k.Mn + 0.44 * k.Si + 1.71 * k.Ni + 3.33 * k.Cr + 5.19 * Math.sqrt(k.Mo)) },
  B: { a: 0.29, n: 2, top: Bs, f: (k) => Math.exp(-10.23 + 10.18 * k.C + 0.85 * k.Mn + 0.55 * k.Ni + 0.9 * k.Cr + 0.36 * k.Mo) },
};
/** Growth of S per second at temperature T (°C); zero above the top of the curve. */
export function rate(p, k, T) { const L = LAW[p], d = L.top(k) - T; return d <= 0 ? 0 : ((k.speed ?? 1) * 2 ** (L.a * k.G) * d ** L.n * Math.exp(-QA / (R * (T + 273.15)))) / L.f(k); }
const tables = new Map();
/** The three rates every degree from 0 to 1000 °C, kept for the last few steels. */
function rateTable(k) { const key = [k.C, k.Si, k.Mn, k.Ni, k.Cr, k.Mo, k.G, k.speed ?? 1].join(); let q = tables.get(key); if (!q) { q = {}; for (const p of ['F', 'P', 'B']) { const L = LAW[p], top = L.top(k), c = ((k.speed ?? 1) * 2 ** (L.a * k.G)) / L.f(k); q[p] = Float64Array.from({ length: 1002 }, (_, T) => (T >= top ? 0 : c * (top - T) ** L.n * Math.exp(-QA / (R * (T + 273.15))))); } if (tables.size > 8) tables.clear(); tables.set(key, q); } return q; }
const read = (tab, T) => { const i = clamp(Math.floor(T), 0, 1000), f = T - i; return tab[i] * (1 - f) + tab[i + 1] * f; };
/** Seconds at temperature T until the share x has formed. */
export const holdTime = (p, k, T, x) => { const r = rate(p, k, T); return r > 0 ? S(x) / r : Infinity; };
/** Most ferrite the lever rule allows: the austenite follows the Ae3 line down to Ae1. */
export function ferriteLimit(k, T) { const c = k.C + (Ae3(k) - Math.max(T, Ae1(k))) / ((323 * 5) / 9); return clamp((c - k.C) / (c - 0.02), 0, 1); }
export const hasFerrite = (k) => Ae3(k) > Ae1(k);
/** The nose: quickest time and its temperature. */
export function nose(p, k, x = 0.01) { const top = LAW[p].top(k); if (p === 'F' && !hasFerrite(k)) return null; const Q = QA / R; let best = [Infinity, 0]; for (let T = 200; T < top; T += 0.5) { const t = holdTime(p, k, T, x); if (t < best[0]) best = [t, T]; } return { t: best[0], T: best[1], Q }; }
export const curve = (p, k, x, low = Ms(k)) => { const top = LAW[p].top(k), out = []; if (p === 'F' && !hasFerrite(k)) return out; for (let i = 0; i <= 90; i++) { const T = top - 0.3 - (top - 0.3 - low) * (i / 90) ** 1.6; if (T < low) break; out.push([holdTime(p, k, T, x), T]); } return out; };

/** Share of martensite (Koistinen and Marburger). */
export const marten = (T, ms, a = 0.011) => (T >= ms ? 0 : 1 - Math.exp(-a * (ms - T)));

/**
 * Follows a temperature history. `path` = [[t, °C], ...], cooling or holding.
 * Ferrite runs on its own clock up to the lever-rule limit; pearlite and bainite share the clock of the austenite that is left.
 * Below Ms the diffusive reactions stop and martensite forms by temperature alone. Returns the shares along the path and the 1% starts.
 */
export function follow(k, path, { keep = true } = {}) {
  const ms = Ms(k), fer = hasFerrite(k), table = rateTable(k); let sF = 0, sY = 0, F = 0, P = 0, B = 0, M = 0, y = 0, low = Infinity; const start = {}, rows = [];
  const mark = (name, share, was, t, T, dt, dT) => { if (!start[name] && share >= 0.01) { const back = (share - 0.01) / (share - was); start[name] = { t: t - back * dt, T: T - back * dT }; } };
  if (keep) rows.push([path[0][0], path[0][1], 0, 0, 0, 0]);
  for (let i = 1; i < path.length; i++) {
    const [t0, T0] = path[i - 1], [t1, T1] = path[i], n = clamp(Math.ceil(Math.abs(T1 - T0) / 4), 1, 60);
    for (let j = 1; j <= n; j++) {
      const dt = (t1 - t0) / n, T = T0 + ((T1 - T0) * (j - 0.5)) / n, end = T0 + ((T1 - T0) * j) / n, t = t0 + ((t1 - t0) * j) / n;
      const F0 = F, P0 = P, B0 = B, M0 = M, dT = (T1 - T0) / n;
      if (T > ms) {
        if (fer && y < 1 && dt > 0) { sF += read(table.F, T) * (1 - y) * dt; const goal = shareAt(sF) * ferriteLimit(k, T); if (goal > F) F = Math.min(goal, 1 - P - B); }
        const rp = read(table.P, T), rb = read(table.B, T); if (rp + rb > 0) { sY += (rp + rb) * dt; const next = shareAt(sY), left = 1 - F - P - B, take = y < 1 ? (left * (next - y)) / (1 - y) : 0; P += (take * rp) / (rp + rb); B += (take * rb) / (rp + rb); y = next; }
      }
      if (end < ms && end < low) { low = end; const rest = Math.max(0, 1 - F - P - B); M = rest * marten(end, ms); }
      mark('F', F, F0, t, end, dt, dT); mark('P', P, P0, t, end, dt, dT); mark('B', B, B0, t, end, dt, dT); mark('M', M, M0, t, end, dt, dT);
    }
    if (keep) rows.push([t1, T1, F, P, B, M]);
  }
  return { F, P, B, M, A: Math.max(0, 1 - F - P - B - M), start, rows };
}
/** After an instant quench, `t` seconds at `T`, then an instant quench to room temperature. */
export function held(k, T, t) { const from = Math.min(t, quickest(k, T)), path = [[0, T], ...(from < t ? seq(0, 1, 400, (u) => [from * (t / from) ** u, T]) : [[t, T]]), [t, 20]]; return follow(k, path, { keep: false }); }
/** Shortest time (s) in which 0.3% of anything forms at T. */
function quickest(k, T) { return Math.min(...['F', 'P', 'B'].map((p) => (p === 'F' && !hasFerrite(k) ? Infinity : holdTime(p, k, T, 0.003)))); }
/** Times (s) of 1%, 50% and 99% transformation of a coupon held at T; null where that share is never reached. */
export function hold(k, T) { const quick = quickest(k, T); if (!Number.isFinite(quick)) return { start: null, half: null, end: null }; const path = [[0, T], ...seq(0, 9, 360, (e) => [quick * 10 ** e, T])], rows = follow(k, path).rows, at = (x) => { for (let i = 1; i < rows.length; i++) { const a = rows[i - 1][2] + rows[i - 1][3] + rows[i - 1][4], b = rows[i][2] + rows[i][3] + rows[i][4]; if (b >= x) return rows[i - 1][0] + ((x - a) / (b - a)) * (rows[i][0] - rows[i - 1][0]); } return null; }; return { start: at(0.01), half: at(0.5), end: at(0.99) }; }
/** For each temperature of a hold, [seconds until a structure makes up 1% of the steel, °C], by the same bookkeeping as on cooling; null where it never does. */
export function heldStarts(p, k) { const top = LAW[p].top(k), low = Ms(k) + 1, out = []; for (let T = top - 0.5; T > low; T -= 3) { const q = quickest(k, T), s = Number.isFinite(q) ? follow(k, [[0, T], ...seq(0, 5, 120, (e) => [q * 10 ** e, T])], { keep: false }).start[p] : null; out.push([s ? s.t : null, T]); } return out; }
/** Steady cooling at `v` K/s from T0 to 20 °C. */
export const steady = (k, v, T0 = Math.max(Ae3(k), Ae1(k))) => follow(k, seq(0, 1, 720, (u) => [((T0 - 20) * u) / v, T0 - (T0 - 20) * u]));

/** Vickers hardness of the mixture (Blondeau and others, as printed by Collins and others, eqs A11 to A14); v700 in K/s. Austenite left over is counted as martensite. */
export function hardness(k, z, v700) {
  const v = Math.log10(v700 * 3600), { C, Si, Mn, Ni, Cr, Mo } = k;
  const Hfp = 42 + 223 * C + 53 * Si + 30 * Mn + 12.6 * Ni + 7 * Cr + 19 * Mo + (10 - 19 * Si + 4 * Ni + 8 * Cr) * v;
  const Hb = -323 + 185 * C + 330 * Si + 153 * Mn + 65 * Ni + 144 * Cr + 191 * Mo + (89 + 53 * C - 55 * Si - 22 * Mn - 10 * Ni - 20 * Cr - 33 * Mo) * v;
  const Hm = 127 + 949 * C + 27 * Si + 11 * Mn + 8 * Ni + 16 * Cr + 21 * v;
  return { Hfp, Hb, Hm, HV: Hfp * (z.F + z.P) + Hb * z.B + Hm * (z.M + z.A) };
}
export const toHV = (hrc) => lookup(HRC_HV.map((r) => r[0]), HRC_HV.map((r) => r[1]), hrc);

/* ── The end-quenched bar: 1D conduction by a fully implicit scheme ── */
export const BAR = { L: 0.1016, d: 0.0254, k: 30, rho: 7800, c: 650, h: 15000, T0: 870, air: 25, water: 20 };
let barMemo;
/** Temperatures of the bar: times t[i], positions x[j] (m), T[i][j]. Water at x = 0, air and radiation at the side. */
export function bar(n = 110) {
  if (barMemo && barMemo.n === n) return barMemo;
  // cells grow away from the quenched end
  const { L, d, k, rho, c, h, T0, air, water } = BAR, g = 1 + 3.4 / n, w0 = (L * (g - 1)) / (g ** n - 1), dx = Float64Array.from({ length: n }, (_, j) => w0 * g ** j), x = new Float64Array(n); let e = 0; for (let j = 0; j < n; j++) { x[j] = e + dx[j] / 2; e += dx[j]; }
  let T = new Float64Array(n).fill(T0), time = 0, dt = 0.004; const t = [0], out = [T], a = new Float64Array(n), b = new Float64Array(n), cc = new Float64Array(n), r = new Float64Array(n), face = Float64Array.from({ length: n + 1 }, (_, j) => (j === 0 ? 1 / (1 / h + dx[0] / (2 * k)) : j === n ? 0 : k / ((dx[j - 1] + dx[j]) / 2)));
  while (time < 1500) {
    for (let j = 0; j < n; j++) { const cap = (rho * c * dx[j]) / dt, Tk = T[j] + 273.15, Ta = air + 273.15, side = ((10 + 0.8 * 5.67e-8 * (Tk * Tk + Ta * Ta) * (Tk + Ta)) * 4 * dx[j]) / d; a[j] = -(j ? face[j] : 0); cc[j] = -face[j + 1]; b[j] = cap + face[j] + face[j + 1] + side; r[j] = cap * T[j] + side * air + (j ? 0 : face[0] * water); }
    for (let j = 1; j < n; j++) { const q = a[j] / b[j - 1]; b[j] -= q * cc[j - 1]; r[j] -= q * r[j - 1]; } const N = new Float64Array(n); N[n - 1] = r[n - 1] / b[n - 1]; for (let j = n - 2; j >= 0; j--) N[j] = (r[j] - cc[j] * N[j + 1]) / b[j];
    time += dt; T = N; t.push(time); out.push(N); dt = Math.min(dt * 1.03, 0.01 + time / 60);
  }
  return (barMemo = { n, t, x, T: out });
}
/** Cooling curve [[t, °C]] at a distance x in metres. */
export function coolingAt(x, q = bar()) { let j = 0; while (j < q.n - 2 && q.x[j + 1] < x) j++; const f = (x - q.x[j]) / (q.x[j + 1] - q.x[j]); const out = []; let last = Infinity; for (let i = 0; i < q.t.length; i++) { const T = q.T[i][j] * (1 - f) + q.T[i][j + 1] * f; if (last - T >= 3 || i === 0 || i === q.t.length - 1) { out.push([q.t[i], T]); last = T; } } return out; }
/** Time at which a falling curve passes T, and the rate there in K/s. */
export function passes(path, T) { for (let i = 1; i < path.length; i++) if (path[i][1] <= T) { const [t0, a] = path[i - 1], [t1, b] = path[i]; return { t: t0 + ((a - T) / (a - b)) * (t1 - t0), rate: (a - b) / (t1 - t0) }; } return null; }

/* ── The sum rule tested with nucleation and growth that peak at different temperatures ── */
export const BELL = { mid: 600, wide: 45, from: 720, to: 480 };
const bell = (T, c) => Math.exp(-(((T - c) / BELL.wide) ** 2) / 2);
/**
 * Nuclei appear at speed I(T) and grow at speed G(T); d = distance (K) between the two peaks, `early`: all nuclei exist at the start.
 * Cooling at `v` K/s; returns [T, exact share, share by the sum rule, nucleation, growth].
 */
export function ramp(d, v, early = false, n = 480) {
  const { mid, from, to } = BELL, dT = (from - to) / n, dt = dT / v, k = 0.0006, rows = [[from, 0, 0, bell(from, mid - d / 2), bell(from, mid + d / 2)]]; let m0 = 0, m1 = 0, m2 = 0, m3 = 0, sum = 0; if (early) m0 = 1;
  for (let i = 1; i <= n; i++) {
    const T = from - (i - 0.5) * dT, I = early ? 0 : 0.03 * bell(T, mid - d / 2), G = bell(T, mid + d / 2), g = G * dt, nu = I * dt;
    // moments of the radii: every radius grows by g; new nuclei are spread evenly over the step
    m3 += 3 * g * m2 + 3 * g * g * m1 + g ** 3 * m0 + (nu * g ** 3) / 4; m2 += 2 * g * m1 + g * g * m0 + (nu * g * g) / 3; m1 += g * m0 + (nu * g) / 2; m0 += nu;
    // one temperature: extended share = (t/τ)^4, or (t/τ)^3 for early nuclei; the rule adds dt/τ
    sum += early ? (k * 30) ** (1 / 3) * G * dt : ((k * I * G ** 3) / 4) ** 0.25 * dt; const ext = early ? k * 30 * m3 : k * m3;
    rows.push([from - i * dT, 1 - Math.exp(-ext), 1 - Math.exp(-(sum ** (early ? 3 : 4))), early ? 0 : bell(from - i * dT, mid - d / 2), bell(from - i * dT, mid + d / 2)]);
  }
  return rows;
}
export const whenShare = (rows, col, x) => { for (let i = 1; i < rows.length; i++) if (rows[i][col] >= x) { const a = rows[i - 1], b = rows[i], f = (x - a[col]) / (b[col] - a[col]); return a[0] + f * (b[0] - a[0]); } return null; };

/* ── Martensite as geometry ── */
const mul = (A, B) => A.map((r) => B[0].map((_, j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
export const act = (A, v) => A.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const tr = (A) => [0, 1, 2].map((i) => [A[0][i], A[1][i], A[2][i]]);
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
export const det = (A) => dot(A[0], cross(A[1], A[2]));
export const BAIN = [1.136071, 1.136071, 0.803324];
const B0 = [[BAIN[0], 0, 0], [0, BAIN[1], 0], [0, 0, BAIN[2]]], r2 = Math.SQRT1_2;
/** The slip that leaves the lattice as it is: shear g on (101) along [−1 0 1]. */
const inner = (g) => { const n = [r2, 0, r2], s = [-r2, 0, r2]; return [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) + g * s[i] * n[j])); };
export const strained = (g) => mul(B0, inner(g));
/** Eigen-decomposition of a symmetric 3×3 matrix by Jacobi turns, ascending. */
function eig(A0) { let A = A0.map((r) => r.slice()), V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; for (let s = 0; s < 40; s++) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) { if (Math.abs(A[p][q]) < 1e-16) continue; const th = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(th), z = Math.sin(th), J = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; J[p][p] = c; J[q][q] = c; J[p][q] = z; J[q][p] = -z; A = mul(tr(J), mul(A, J)); V = mul(V, J); } return [0, 1, 2].map((i) => ({ value: A[i][i], vector: [V[0][i], V[1][i], V[2][i]] })).sort((a, b) => a.value - b.value); }
/** Middle principal stretch, squared, minus one: zero when some plane is left undistorted. */
export const middle = (g) => { const E = strained(g); return eig(mul(tr(E), E))[1].value - 1; };
/** Planes that E leaves undistorted (exact only where middle(g) = 0). */
export function undistorted(g) { const E = strained(g), [a, , c] = eig(mul(tr(E), E)), p = Math.sqrt(Math.max(0, 1 - a.value)), q = Math.sqrt(Math.max(0, c.value - 1)); return [1, -1].map((s) => unit(a.vector.map((x, i) => p * x + s * q * c.vector[i]))); }
/** Rotation as a matrix from an axis and an angle. */
export function turn(axis, w) { const [x, y, z] = axis, c = Math.cos(w), s = Math.sin(w), t = 1 - c; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; }
/** The rotation that puts plane n back after E: it takes the images of two vectors of the plane to the vectors themselves. */
function putBack(E, n) { const u = unit(cross(n, Math.abs(n[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0])), w = cross(n, u), a = act(E, u), b = act(E, w), A = [unit(a), null, null], e3 = unit(cross(a, b)); A[2] = e3; A[1] = cross(e3, A[0]); const P = [u, null, n]; P[1] = cross(n, u); const Rm = mul(tr(P), A), ang = Math.acos(clamp((Rm[0][0] + Rm[1][1] + Rm[2][2] - 1) / 2, -1, 1)), s = 2 * Math.sin(ang); return { axis: unit([(Rm[2][1] - Rm[1][2]) / s, (Rm[0][2] - Rm[2][0]) / s, (Rm[1][0] - Rm[0][1]) / s]), angle: ang }; }
const root = (f, a, b) => { let lo = a, hi = b; const s = Math.sign(f(a)); for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === s) lo = m; else hi = m; } return (lo + hi) / 2; };
let plateMemo;
/** The solution drawn: the smaller inner shear and the variant whose habit plane is (0.197 0.797 0.571). */
export function plate() {
  if (plateMemo) return plateMemo; const g = root(middle, 0.05, 0.33), g2 = root(middle, 0.33, 0.7), E = strained(g), list = undistorted(g).map((n) => (n[2] < 0 ? n.map((x) => -x) : n)), h = list.map((n) => ({ n, rot: putBack(E, n) }));
  const pick = h[0], F = mul(turn(pick.rot.axis, pick.rot.angle), E), d = act(F, pick.n).map((x, i) => x - pick.n[i]), m = Math.hypot(...d), vol = dot(d, pick.n), shear = Math.sqrt(m * m - vol * vol);
  return (plateMemo = { g, g2, both: h, n: pick.n, axis: pick.rot.axis, angle: pick.rot.angle, F, m, vol, shear });
}
/** The map after inner shear g and the share `f` of the final rotation. */
export const mapOf = (g, f) => { const p = plate(); return mul(turn(p.axis, p.angle * f), strained(g)); };
/** What M does to the plane with unit normal n: least and greatest stretch in it, tilt of the plane, greatest displacement of a unit vector in it. */
export function planeUnder(M, n) {
  const u = unit(cross(n, Math.abs(n[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0])), w = cross(n, u), a = act(M, u), b = act(M, w), da = a.map((x, i) => x - u[i]), db = b.map((x, i) => x - w[i]);
  const two = (p, q) => { const A = dot(p, p), B = dot(q, q), C = dot(p, q), m = (A + B) / 2, r = Math.hypot((A - B) / 2, C); return [Math.sqrt(Math.max(0, m - r)), Math.sqrt(m + r)]; }, st = two(a, b);
  return { u, w, a, b, low: st[0], high: st[1], tilt: Math.acos(clamp(Math.abs(dot(unit(cross(a, b)), n)), -1, 1)), move: two(da, db)[1] };
}
/** Stereographic projection, upper half. */
export const onDisc = (n) => { const s = n[2] < 0 ? -1 : 1; return [(s * n[0]) / (1 + s * n[2]), (s * n[1]) / (1 + s * n[2])]; };
export const fromDisc = (x, y) => { const r = x * x + y * y; return [(2 * x) / (1 + r), (2 * y) / (1 + r), (1 - r) / (1 + r)]; };

/** Axial ratio c/a of martensite, the classical X-ray line (Nolze and others, eq. 1); x in weight per cent. */
export const axial = (x) => (2.861 + 0.116 * x) / (2.861 - 0.013 * x);

/* ── Tempering ── */
export const HOURS = Math.log10(3600);
/** Hollomon–Jaffe parameter in thousands: T in kelvin, t in hours, C for hours. */
export const hj = (T, t, C) => ((T + 273.15) * (C + Math.log10(t))) / 1000;
function line(xs, ys) { const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n; let sxx = 0, sxy = 0; xs.forEach((x, i) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (ys[i] - my); }); const b = sxy / sxx, a = my - b * mx; return { a, b, rms: Math.sqrt(ys.reduce((s, y, i) => s + (y - a - b * xs[i]) ** 2, 0) / n) }; }
/** Straight line HV = a + b·P through the eleven measured values. */
export const fitHJ = (C) => line(TEMPER.map(([T, t]) => hj(T, t, C)), TEMPER.map((r) => r[2]));
/** One activation energy Q (kJ/mol): HV = a + b·[log t − Q/(2.303 R T)]. */
export const arr = (T, t, Q) => Math.log10(t) - (Q * 1000) / (Math.LN10 * R * (T + 273.15));
export const fitArr = (Q) => line(TEMPER.map(([T, t]) => arr(T, t, Q)), TEMPER.map((r) => r[2]));
/** Judge: value (1 strength, 2 toughness) of a series on the parameter P with C = 16 and seconds. */
export const judgeP = (T, t) => ((T + 273.15) * (16 + Math.log10(t))) / 1000;
export const judgeSeries = (name) => JUDGE[name].map(([T, s, e]) => [judgeP(T, name === 'hour' ? 3600 : 1), s, e, T]);
export function atP(name, P, col) { const q = judgeSeries(name); return lookup(q.map((r) => r[0]), q.map((r) => r[col]), P); }
export const tempFor = (P, t) => (P * 1000) / (16 + Math.log10(t)) - 273.15;

/** Quadratic through all ten strengths of Judge and others on T(C + log t), t in hours; returns the scatter in GPa and the curve. */
export function fitJudge(C) {
  const pts = [...JUDGE.hour.map(([T, s]) => [hj(T, 1, C), s]), ...JUDGE.second.map(([T, s]) => [hj(T, 1 / 3600, C), s])], x0 = pts.reduce((s, p) => s + p[0], 0) / 10, w = Math.max(...pts.map((p) => Math.abs(p[0] - x0))), A = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  for (const [x, y] of pts) { const u = (x - x0) / w, b = [1, u, u * u]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) A[i][j] += b[i] * b[j]; A[i][3] += b[i] * y; } }
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) if (k !== i) { const q = A[k][i] / A[i][i]; for (let j = i; j < 4; j++) A[k][j] -= q * A[i][j]; }
  const c = [0, 1, 2].map((i) => A[i][3] / A[i][i]), f = (x) => { const u = (x - x0) / w; return c[0] + c[1] * u + c[2] * u * u; }; return { f, pts, rms: Math.sqrt(pts.reduce((s, [x, y]) => s + (y - f(x)) ** 2, 0) / 10) };
}
/** Distance √(Dt) in metres that carbon or iron atoms reach in ferrite; D0 and Q as used in MAT 2.7. */
export const reach = (what, T, hours) => { const [D0, Q] = what === 'C' ? [6.2e-7, 80000] : [2.8e-4, 251000]; return Math.sqrt(D0 * Math.exp(-Q / (R * (T + 273.15))) * hours * 3600); };
