// Models for GEO 7.1 (Rayleigh–Kuo) and 7.6 (Miles–Howard). No drawing here.
// Units: 7.1 speeds in U₀ and lengths in L (half the channel, or the L of sech²(y/L)); β is βL²/U₀. 7.6 speeds in U₀ (half the velocity difference), lengths in h (half the layer).
const TAU = 2 * Math.PI, sech2 = (y) => 1 / Math.cosh(y) ** 2;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ── 7.1: a jet between two walls ── */
export const NODES = [-1, -0.5, 0, 0.5, 1];
/** Preset winds by their values at NODES. The first is exactly (1 + cos πy)/2, the second exactly sin(πy/2). */
export const PRESETS = { jet: [0, 0.5, 1, 0.5, 0], shear: [-1, -Math.SQRT1_2, 0, Math.SQRT1_2, 1], west: [0, -0.5, -1, -0.5, 0], flat: [0.3, 0.7, 0.85, 0.7, 0.3] };
/** Smooth wind through five values. jet-like: Σ aⱼ cos(jπ(y+1)/2), which has no slope at the walls. */
export function wind(values) {
  const a = NODES.map((_, j) => (values.reduce((s, u, i) => s + (i % 4 ? 1 : 0.5) * u * Math.cos((j * i * Math.PI) / 4), 0) * (j % 4 ? 1 : 0.5)) / 2), sum = (y, p) => a.reduce((s, c, j) => s + c * (p ? -(((j * Math.PI) / 2) ** 2) : 1) * Math.cos((j * Math.PI * (y + 1)) / 2), 0);
  return { a, U: (y) => sum(y, 0), curve: (y) => sum(y, 1) };
}
/** β − U″ on a grid: least and greatest value, and the places where it changes sign. */
export function gradient(w, beta, n = 400) {
  const y = Array.from({ length: n + 1 }, (_, i) => -1 + (2 * i) / n), q = y.map((s) => beta - w.curve(s)), lo = Math.min(...q), hi = Math.max(...q), eps = 1e-6 * Math.max(1, hi - lo), zeros = [];
  if (lo < -eps && hi > eps) for (let i = 1; i <= n; i++) if (q[i - 1] * q[i] < 0 || (q[i - 1] === 0 && q[i] !== 0 && i > 1)) zeros.push(y[i - 1] + ((y[i] - y[i - 1]) * q[i - 1]) / (q[i - 1] - q[i] || 1));
  return { lo, hi, changes: lo < -eps && hi > eps, zeros };
}
/** Tables of U and β − U″ on n steps between the walls, for Numerov's method. */
export function tables(w, beta, n) { const U = new Float64Array(n + 1), G = new Float64Array(n + 1); for (let i = 0; i <= n; i++) { const y = -1 + (2 * i) / n; U[i] = w.U(y); G[i] = beta - w.curve(y); } return { U, G, n, h: 2 / n }; }
const out = [0, 0];
/** ψ at the far wall, for (U − c)(ψ″ − k²ψ) + (β − U″)ψ = 0 started from ψ = 0. A growing wave makes it zero. */
export function wall(T, k, cr, ci) {
  const { U, G, n, h } = T, f = (h * h) / 12, k2 = k * k; let pr = 0, pi = 0, wr = h, wi = 0, br = 0, bi = 0; // w = (1 − h²Q/12)ψ
  for (let i = 1; i <= n; i++) {
    const a = U[i] - cr, d = a * a + ci * ci, qr = k2 - (G[i] * a) / d, qi = (-G[i] * ci) / d, er = 1 - f * qr, ei = -f * qi, m = er * er + ei * ei, sr = (wr * er + wi * ei) / m, si = (wi * er - wr * ei) / m;
    if (i === n) { out[0] = sr; out[1] = si; return out; }
    br = 2 * wr - pr + h * h * (qr * sr - qi * si); bi = 2 * wi - pi + h * h * (qr * si + qi * sr); pr = wr; pi = wi; wr = br; wi = bi;
  }
  return out;
}
/** Secant search for a zero of a complex function near c. */
export function secant(F, c, d = 0.01, it = 14, tol = 1e-9, floor = -Infinity) { // a tiny step far from a zero is not a zero: the last line of the loop checks
  let [ar, ai] = c, br = ar + d, bi = ai + d / 2, [fr, fi] = F(ar, ai), [gr, gi] = F(br, bi);
  for (let i = 0; i < it; i++) {
    const dr = gr - fr, di = gi - fi, m = dr * dr + di * di; if (!(m > 0)) return null;
    const qr = (gr * dr + gi * di) / m, qi = (gi * dr - gr * di) / m, sr = br - ar, si = bi - ai; let xr = qr * sr - qi * si, xi = qr * si + qi * sr; const s = Math.hypot(xr, xi); if (s > 0.3) { xr *= 0.3 / s; xi *= 0.3 / s; }
    ar = br; ai = bi; fr = gr; fi = gi; br -= xr; bi -= xi; if (!Number.isFinite(br + bi)) return null; [gr, gi] = F(br, bi); if (s < tol) { const [er, ei] = F(br + d, bi); return Math.hypot(gr, gi) < 0.05 * Math.hypot(er, ei) ? [br, bi] : null; } if (bi < floor) return null;
  }
  return null;
}
/** Below this growth rate (U₀/L) nothing is claimed: the method integrates along real y and is not sharp there. */
export const FAINT = 0.005;
/** Growth rate and speed of the fastest-growing wave at each wavenumber of ks (0 where no growth above FAINT was found). */
export function growthCurve(w, beta, ks, halve = 0, extra = []) {
  const g = gradient(w, beta); if (!g.changes) return ks.map((k) => ({ k, s: 0, c: null }));
  const A = tables(w, beta, 120), B = tables(w, beta, 640), umin = Math.min(...A.U), umax = Math.max(...A.U), R = umax - umin; if (R < 0.02) return ks.map((k) => ({ k, s: 0, c: null }));
  const seeds = extra.slice(); for (const y of g.zeros) for (const ci of [0.012, 0.04, 0.1, 0.22]) seeds.push([w.U(y), ci * R]); /* near-neutral waves move with the wind where β − U″ = 0 */ seeds.push([umin - 0.04 * R, 0.05 * R], [umin - 0.02 * R, 0.02 * R], [umin + 0.03 * R, 0.04 * R], [umax - 0.03 * R, 0.04 * R], [umin + 0.03 * R, 0.015 * R], [umin + 0.07 * R, 0.02 * R], [umax - 0.07 * R, 0.02 * R]); for (const ci of [0.08, 0.25]) for (const a of [0.12, 0.31, 0.5, 0.69, 0.88]) seeds.push([umin + a * R, ci * R]);
  const best = ks.map(() => null), tryAt = (i, s) => {
    const k = ks[i], r = secant((x, y) => wall(A, k, x, y), s, 0.01 * R, 12, 1e-4, -0.3 * R); if (!r || r[1] < 0.2 * (FAINT / k)) return;
    const e = secant((x, y) => wall(B, k, x, y), r, 0.002 * R, 8, 1e-7); if (e && k * e[1] >= FAINT && e[1] < R && e[0] < umax + 0.01 && e[0] > umin - Math.abs(beta) && (!best[i] || e[1] > best[i][1])) best[i] = e;
  };
  ks.forEach((_, i) => seeds.forEach((s) => tryAt(i, s)));
  for (let i = 1; i < ks.length; i++) if (best[i - 1]) tryAt(i, best[i - 1]); for (let i = ks.length - 2; i >= 0; i--) if (best[i + 1]) tryAt(i, best[i + 1]);
  let row = ks.map((k, i) => ({ k, s: best[i] ? k * best[i][1] : 0, c: best[i] }));
  // halve the steps `halve` times, following the waves already found
  for (let h = 0; h < halve; h++) { const next = [row[0]]; for (let i = 1; i < row.length; i++) { const k = (row[i - 1].k + row[i].k) / 2; let c = null; for (const s of [row[i - 1].c, row[i].c]) if (s) { const e = secant((x, y) => wall(B, k, x, y), s, 0.002 * R, 10, 1e-7); if (e && k * e[1] >= FAINT && e[1] < R && e[0] < umax + 0.01 && (!c || e[1] > c[1])) c = e; } next.push({ k, s: c ? k * c[1] : 0, c }, row[i]); } row = next; }
  return row;
}
/** Number of growing waves with Im c > floor at wavenumber k, by the argument principle. Slow; used to test growthCurve. */
export function countRoots(w, beta, k, floor, n = 1500) {
  const T = tables(w, beta, n), umin = Math.min(...T.U), umax = Math.max(...T.U), a = umin - Math.abs(beta) - 0.1, b = umax + Math.abs(beta) + 0.1, top = (b - a) / 2 + 0.2, pts = [], N = 400; let turn = 0;
  for (let i = 0; i < N; i++) pts.push([a + ((b - a) * i) / N, floor]); for (let i = 0; i < 80; i++) pts.push([b, floor + (top * i) / 80]); for (let i = 0; i < 80; i++) pts.push([b - ((b - a) * i) / 80, floor + top]); for (let i = 0; i < 80; i++) pts.push([a, floor + top - (top * i) / 80]); pts.push(pts[0]);
  const at = (p) => { const f = wall(T, k, ...p); return Math.atan2(f[1], f[0]); }, wrap = (d) => d - TAU * Math.round(d / TAU), arc = (p, q, u, v, deep) => { const d = wrap(v - u); if (deep > 12 || (Math.abs(d) < 0.7 && deep > 0)) return d; const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], w2 = at(m); return arc(p, m, u, w2, deep + 1) + arc(m, q, w2, v, deep + 1); };
  let u = at(pts[0]); for (let i = 1; i < pts.length; i++) { const z = at(pts[i]); turn += arc(pts[i - 1], pts[i], u, z, 0); u = z; } return Math.round(turn / TAU);
}
/** The same small wave followed in time: ∂ₜq + ikUq + ik(β − U″)ψ = 0 with q = ψ″ − k²ψ, from a fixed first disturbance.
 *  Stops before the finest ripples that shear makes slip through the grid (0.7 of the time at which they would return as a false echo), or when the wave's largest speed reaches `cap` (U₀), or at time T. Also the north–south shift η of marked fluid: ∂ₜη + ikUη = ikψ. */
export function followWave(w, beta, k, { n = 140, T = 40, dt = 0.1, every = 2, start = 0.02, cap = 0.3 } = {}) {
  const { U, G, h } = tables(w, beta, n), m = n + 1, y = Array.from({ length: m }, (_, i) => -1 + (2 * i) / n), qr = new Float64Array(m), qi = new Float64Array(m), er = new Float64Array(m), ei = new Float64Array(m), pr = new Float64Array(m), pi = new Float64Array(m), cp = new Float64Array(m), d0 = 1 / (h * h), dg = -2 * d0 - k * k;
  for (let i = 1; i < n; i++) cp[i] = d0 / (dg - d0 * (i > 1 ? cp[i - 1] : 0));
  const solve = (r, p) => { p[0] = p[n] = 0; for (let i = 1; i < n; i++) p[i] = (r[i] - d0 * p[i - 1]) * (cp[i] / d0); for (let i = n - 2; i > 0; i--) p[i] -= cp[i] * p[i + 1]; };
  for (let i = 1; i < n; i++) qr[i] = Math.cos((Math.PI * y[i]) / 2) + 0.5 * Math.sin(Math.PI * y[i]); // a broad bump, not symmetric
  const size = () => { let s = 0; for (let i = 0; i < n; i++) s = Math.max(s, k * Math.hypot(pr[i], pi[i]), Math.hypot(pr[i + 1] - pr[i], pi[i + 1] - pi[i]) / h); return s; };
  solve(qr, pr); { const s = start / size(); for (let i = 0; i < m; i++) { qr[i] *= s; pr[i] *= s; } } const energy = () => { let s = 0; for (let i = 0; i < n; i++) s += (pr[i + 1] - pr[i]) ** 2 / h + (pi[i + 1] - pi[i]) ** 2 / h + k * k * h * (pr[i] ** 2 + pi[i] ** 2); return s; };
  const S = [qr, qi, er, ei], K = Array.from({ length: 4 }, () => S.map(() => new Float64Array(m))), X = S.map(() => new Float64Array(m)), frames = [], rate = (s, o) => { solve(s[0], pr); solve(s[1], pi); for (let i = 0; i < m; i++) { const g = k * G[i], u = k * U[i]; o[0][i] = u * s[1][i] + g * pi[i]; o[1][i] = -u * s[0][i] - g * pr[i]; o[2][i] = u * s[3][i] - k * pi[i]; o[3][i] = -u * s[2][i] + k * pr[i]; } };
  const keep = (t) => { solve(qr, pr); solve(qi, pi); frames.push({ t, e: energy(), size: size(), pr: Float64Array.from(pr), pi: Float64Array.from(pi), er: Float64Array.from(er), ei: Float64Array.from(ei) }); return frames.at(-1).size >= cap; };
  let full = keep(0); let steep = 0; for (let i = 1; i <= n; i++) steep = Math.max(steep, Math.abs(U[i] - U[i - 1]) / h);
  const steps = Math.round(Math.min(T, (0.7 * TAU) / (k * steep * h + 1e-9)) / (dt * every)) * every;
  for (let s = 1; s <= steps && !full; s++) {
    rate(S, K[0]); for (const [j, c] of [[1, dt / 2], [2, dt / 2], [3, dt]]) { for (let q = 0; q < 4; q++) for (let i = 0; i < m; i++) X[q][i] = S[q][i] + c * K[j - 1][q][i]; rate(X, K[j]); }
    for (let q = 0; q < 4; q++) for (let i = 0; i < m; i++) S[q][i] += (dt / 6) * (K[0][q][i] + 2 * K[1][q][i] + 2 * K[2][q][i] + K[3][q][i]);
    if (s % every === 0) full = keep(s * dt);
  }
  return { y, U, n, frames, end: frames.at(-1).t, full, dt: dt * every };
}
/** Growth rate measured from the wave energy over the last `span` time units of a run. */
export function measuredRate(run, span = 10) { const b = run.frames.at(-1), i = Math.max(0, run.frames.length - 1 - Math.round(span / run.dt)), a = run.frames[i]; return b.t > a.t ? Math.log(b.e / a.e) / (2 * (b.t - a.t)) : 0; }
/** Lin, Yang & Zhu, Theorem 4.2: unstable band of k for U = (1 + cos πy)/2, for 0 < β ≤ (√3 − 1)π²/4. */
export const cosineBand = (beta) => [Math.PI * Math.sqrt(1 - (Math.sqrt(9 / 16 - beta / Math.PI ** 2) + 0.25) ** 2), (Math.sqrt(3) * Math.PI) / 2];

/* ── 7.1: measured winds ── */
/** Northward gradient of absolute vorticity (10⁻¹¹ per metre and second) for an eastward wind u (m/s) at latitudes lat (degrees, evenly spaced): the planet's part and the wind's part. Ends are null. */
export function vorticityGradient(lat, u) {
  const R = 6.371e6, W = 7.2921e-5, rad = Math.PI / 180, d = (lat[1] - lat[0]) * rad, M = u.map((x, i) => x * Math.cos(lat[i] * rad)), z = u.slice(1).map((_, i) => -(M[i + 1] - M[i]) / (R * d * Math.cos(((lat[i] + lat[i + 1]) / 2) * rad)));
  return { planet: lat.map((p) => (2 * W * Math.cos(p * rad) * 1e11) / R), wind: lat.map((_, i) => (i === 0 || i === lat.length - 1 ? null : ((z[i] - z[i - 1]) * 1e11) / (R * d))) };
}

/* ── shooting along a path bent off the real axis (sech² jet and stratified layers) ── */
const cosh = (a, b) => [Math.cosh(a) * Math.cos(b), Math.sinh(a) * Math.sin(b)], sinh = (a, b) => [Math.sinh(a) * Math.cos(b), Math.cosh(a) * Math.sin(b)];
const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, root = ([a, b]) => { const r = Math.hypot(a, b), x = Math.sqrt(Math.max(0, (r + a) / 2)), y = Math.sqrt(Math.max(0, (r - a) / 2)); return [x, b < 0 ? -y : y]; };
/** Path tables: dz/dt, U, U″ and S = sech² (real and imaginary parts in turn) at every half step. jet: from −9 to the centre; layer: from −9 to 9. */
function path(kind, N) {
  const jet = kind !== 'layer', a = -9, b = jet ? 0 : 9, H = (b - a) / N, P = { N, H, kind }, flat = { d: [], U: [], C: [], S: [] };
  for (let i = 0; i <= 2 * N; i++) {
    const t = a + (i * H) / 2; let z, d; if (jet) { const g = (kind === 'real' ? 0 : 0.35) * Math.E * Math.exp(-t * t); z = [t, -g * t * t]; d = [1, -g * (2 * t - 2 * t ** 3)]; } else { const g = 0.5 / Math.cosh(t / 1.5); z = [t, -g]; d = [1, (g * Math.tanh(t / 1.5)) / 1.5]; }
    const c = cosh(...z), S = div([1, 0], mul(c, c)), T = div(sinh(...z), c), S2 = mul(S, S); flat.d.push(...d); flat.S.push(...S); flat.U.push(...(jet ? S : T)); flat.C.push(...(jet ? [4 * S[0] - 6 * S2[0], 4 * S[1] - 6 * S2[1]] : mul([-2 * S[0], -2 * S[1]], T)));
  }
  for (const q in flat) P[q] = Float64Array.from(flat[q]); return P;
}
const PATHS = {}, pathOf = (kind, N) => (PATHS[kind + N] ??= path(kind, N));
/** End value that vanishes for a wave: jet, ψ′(0) (meander, 'sinuous') or ψ(0) ('varicose'); layer, ψ′ + kψ at the far side. Q = k² − (β − U″)/(U − c) − J S/(U − c)². */
function shoot(P, { k, beta = 0, J = 0, varicose = false }, cr, ci) {
  const { N, H, d, U, C, S } = P, jet = P.kind !== 'layer', kk = k * k; let qr = 0, qi = 0;
  const Q = (i) => { const u = U[2 * i] - cr, v = U[2 * i + 1] - ci, m = u * u + v * v, a = C[2 * i] - beta, b = C[2 * i + 1], tr = (a * u + b * v) / m, ti = (b * u - a * v) / m; qr = kk + tr; qi = ti; if (J) { const sr = (S[2 * i] * u + S[2 * i + 1] * v) / m, si = (S[2 * i + 1] * u - S[2 * i] * v) / m; qr -= (J * (sr * u + si * v)) / m; qi -= (J * (si * u - sr * v)) / m; } };
  const m = jet ? root([kk + (beta * cr) / (cr * cr + ci * ci), (-beta * ci) / (cr * cr + ci * ci)]) : [k, 0]; let p = 1, r = 0, f = m[0], g = m[1]; // ψ = p + ir, dψ/dz = f + ig
  Q(0); let ar = qr, ai = qi; const h = H / 2, tame = Math.exp(-k * H); // a fixed factor, so that the end value stays a smooth function of c
  for (let i = 0; i < N; i++) {
    const j = 2 * i, x0 = d[2 * j], y0 = d[2 * j + 1], x1 = d[2 * j + 2], y1 = d[2 * j + 3], x2 = d[2 * j + 4], y2 = d[2 * j + 5]; Q(j + 1); const br = qr, bi = qi; Q(j + 2); const er = qr, ei = qi;
    let u = ar * p - ai * r, v = ar * r + ai * p; const p1 = x0 * f - y0 * g, r1 = x0 * g + y0 * f, f1 = x0 * u - y0 * v, g1 = x0 * v + y0 * u;
    let P0 = p + h * p1, R0 = r + h * r1, F0 = f + h * f1, G0 = g + h * g1; u = br * P0 - bi * R0; v = br * R0 + bi * P0; const p2 = x1 * F0 - y1 * G0, r2 = x1 * G0 + y1 * F0, f2 = x1 * u - y1 * v, g2 = x1 * v + y1 * u;
    P0 = p + h * p2; R0 = r + h * r2; F0 = f + h * f2; G0 = g + h * g2; u = br * P0 - bi * R0; v = br * R0 + bi * P0; const p3 = x1 * F0 - y1 * G0, r3 = x1 * G0 + y1 * F0, f3 = x1 * u - y1 * v, g3 = x1 * v + y1 * u;
    P0 = p + H * p3; R0 = r + H * r3; F0 = f + H * f3; G0 = g + H * g3; u = er * P0 - ei * R0; v = er * R0 + ei * P0; const p4 = x2 * F0 - y2 * G0, r4 = x2 * G0 + y2 * F0, f4 = x2 * u - y2 * v, g4 = x2 * v + y2 * u, w = H / 6;
    p += w * (p1 + 2 * p2 + 2 * p3 + p4); r += w * (r1 + 2 * r2 + 2 * r3 + r4); f += w * (f1 + 2 * f2 + 2 * f3 + f4); g += w * (g1 + 2 * g2 + 2 * g3 + g4); ar = er; ai = ei;
p *= tame; r *= tame; f *= tame; g *= tame;
  }
  if (!jet) return [f + k * p, g + k * r]; return varicose ? [p, r] : [f, g];
}
const SEEDS = { real: [[0.45, 0.15]], jet: [[0.35, 0.03], [0.45, 0.15], [0.25, 0.25], [0.1, 0.35], [0.6, 0.05], [0.7, 0.1], [0.15, 0.06], [-0.1, 0.15]], layer: [[0, 0.6], [0, 0.3], [0, 0.12], [0, 0.04], [0, 0.85]], swell: [[0.9, 0.05], [0.8, 0.13], [0.7, 0.08], [0.62, 0.07], [0.54, 0.02], [0.96, 0.01], [0.88, 0.01]] };
/** More first guesses for meanders with 0 ≤ β < 2/3: at and just above the speed c₀ of the exact neutral wave at the long-wave end, where growing waves are slow and easily missed. */
const longEnd = (beta) => { if (!(beta >= 0 && beta < 2 / 3)) return []; const c = (4 - Math.sqrt(16 - 24 * beta)) / 12; return [0, 0.02, 0.05, 0.1].flatMap((d) => [0.001, 0.005, 0.02, 0.05].map((b) => [c + d, b])); };
export const seedsFor = (kind, { beta = 0, J = 0, varicose = false }) => (kind !== 'jet' ? SEEDS[kind] : varicose ? SEEDS.swell : J ? SEEDS.jet : [...SEEDS.jet, ...longEnd(beta)]);
/** Fastest wave of a sech² jet (kind 'jet') or a tanh layer (kind 'layer'): { s: growth rate, c } or s = 0. For the jet, a meander unless o.varicose (a wave that swells and pinches the jet). */
export function mode(kind, o, seeds = seedsFor(kind, o), N = kind === 'layer' ? 300 : 220) {
  const P = pathOf(kind, N), seen = []; let best = null;
  for (const s of seeds) { const r = secant((x, y) => shoot(P, o, x, y), s, 0.01, 16, 1e-8); if (r && r[1] > 1e-5 && r[1] < 1 && r[0] < 1.5 && (kind === 'layer' || r[0] > 0.01) && !(kind === 'layer' && Math.abs(r[0]) > 1e-3 && !o.travel)) { seen.push(r); if (!best || r[1] > best[1]) best = r; } }
  return { s: best ? o.k * best[1] : 0, c: best, seen };
}
/** Exact neutral meanders of the eastward sech² jet: ψ = sech², k² = 6c, β = c(4 − 6c). */
export const neutral = (c) => ({ k: Math.sqrt(6 * c), beta: c * (4 - 6 * c) });
/** Exact boundary of the tanh layer: Ri = k(1 − k). */
export const layerEdge = (k) => k * (1 - k);
/** Local Richardson number for U = tanh z or sech² z with buoyancy Ri tanh z. */
export const localRi = (kind, Ri, z) => (kind === 'layer' ? Ri * Math.cosh(z) ** 2 : (Ri * Math.cosh(z) ** 4) / (4 * Math.sinh(z) ** 2));

/* ── 7.6: billows. Two-dimensional, viscous, Boussinesq: ζ = u_z − w_x = ∇²ψ, Dζ/Dt = −b_x + ν∇²ζ, Db/Dt = κ∇²b ── */
/** Arakawa's Jacobian (energy- and enstrophy-conserving), Fourier in x and a tridiagonal solve in z; walls without friction at ±H. Not run in the page: it made the frames in ch07.data.shared.js, and the tests rerun it. */
export function billows({ Ri, k = 0.45, Re = 1000, nx = 64, nz = 64, H = TAU / k / 2, dt = 0.1, T = 100, frames = 16, start = 0.02, steady = false }) {
  const L = TAU / k, dx = L / nx, dz = (2 * H) / nz, m = nz + 1, size = nx * m, I = (i, j) => j * nx + i, z = Array.from({ length: m }, (_, j) => -H + j * dz), zeta = new Float64Array(size), b = new Float64Array(size), psi = new Float64Array(size), nu = 1 / Re;
  const base = z.map((s) => sech2(s)), bb = z.map((s) => Ri * Math.tanh(s));
  for (let j = 0; j < m; j++) for (let i = 0; i < nx; i++) { const g = start * Math.exp(-z[j] * z[j]) * Math.cos(k * i * dx); zeta[I(i, j)] = base[j] + g; b[I(i, j)] = bb[j]; }
  // Poisson: discrete Fourier transform in x (radix 2), Thomas in z
  const cr = new Float64Array(nx), ci = new Float64Array(nx), R = new Float64Array(size), M = new Float64Array(size), rev = Array.from({ length: nx }, (_, i) => { let r = 0; for (let q = 1, v = i; q < nx; q <<= 1, v >>= 1) r = (r << 1) | (v & 1); return r; });
  const cs = Float64Array.from({ length: nx / 2 }, (_, i) => Math.cos((TAU * i) / nx)), sn = Float64Array.from({ length: nx / 2 }, (_, i) => Math.sin((TAU * i) / nx));
  const fft = (inv) => { for (let i = 0; i < nx; i++) if (rev[i] > i) { let t = cr[i]; cr[i] = cr[rev[i]]; cr[rev[i]] = t; t = ci[i]; ci[i] = ci[rev[i]]; ci[rev[i]] = t; } for (let len = 2; len <= nx; len <<= 1) for (let s = 0; s < nx; s += len) for (let q = 0; q < len / 2; q++) { const w = (q * nx) / len, c = cs[w], e = inv ? sn[w] : -sn[w], a = s + q, d = a + len / 2, xr = cr[d] * c - ci[d] * e, xi = cr[d] * e + ci[d] * c; cr[d] = cr[a] - xr; ci[d] = ci[a] - xi; cr[a] += xr; ci[a] += xi; } };
  const cp = Array.from({ length: nx }, (_, q) => { const l = (2 - 2 * Math.cos((TAU * q) / nx)) / (dx * dx), D = -2 / (dz * dz) - l, c = new Float64Array(m); for (let j = 1; j < nz; j++) c[j] = 1 / (dz * dz) / (D - (j > 1 ? c[j - 1] : 0) / (dz * dz)); return c; });
  const poisson = (src) => {
    for (let j = 1; j < nz; j++) { for (let i = 0; i < nx; i++) { cr[i] = src[I(i, j)]; ci[i] = 0; } fft(false); for (let i = 0; i < nx; i++) { R[I(i, j)] = cr[i]; M[I(i, j)] = ci[i]; } }
    for (let q = 0; q < nx; q++) for (const A of [R, M]) { const c = cp[q], e = 1 / (dz * dz); A[I(q, 0)] = A[I(q, nz)] = 0; for (let j = 1; j < nz; j++) A[I(q, j)] = (A[I(q, j)] - e * A[I(q, j - 1)]) * (c[j] / e); for (let j = nz - 2; j > 0; j--) A[I(q, j)] -= c[j] * A[I(q, j + 1)]; }
    for (let j = 0; j < m; j++) { for (let i = 0; i < nx; i++) { cr[i] = R[I(i, j)]; ci[i] = M[I(i, j)]; } fft(true); for (let i = 0; i < nx; i++) psi[I(i, j)] = cr[i] / nx; }
  };
  const rate = (Z, B, dZ, dB) => {
    poisson(Z); const e = 1 / (12 * dx * dz), X = 1 / (dx * dx), Y = 1 / (dz * dz);
    for (let j = 1; j < nz; j++) for (let i = 0; i < nx; i++) {
      const w = i ? i - 1 : nx - 1, o = i < nx - 1 ? i + 1 : 0, r = j * nx, u = r + nx, d = r - nx, p = psi, jac = (a) => (p[o + r] - p[w + r]) * (a[i + u] - a[i + d]) - (p[i + u] - p[i + d]) * (a[o + r] - a[w + r]) + p[o + r] * (a[o + u] - a[o + d]) - p[w + r] * (a[w + u] - a[w + d]) - p[i + u] * (a[o + u] - a[w + u]) + p[i + d] * (a[o + d] - a[w + d]) + a[i + u] * (p[o + u] - p[w + u]) - a[i + d] * (p[o + d] - p[w + d]) - a[o + r] * (p[o + u] - p[o + d]) + a[w + r] * (p[w + u] - p[w + d]);
      const n = i + r; dZ[n] = e * jac(Z) - (B[o + r] - B[w + r]) / (2 * dx) + nu * ((Z[o + r] - 2 * Z[n] + Z[w + r]) * X + (Z[i + u] - 2 * Z[n] + Z[i + d]) * Y - (steady ? (base[j + 1] - 2 * base[j] + base[j - 1]) * Y : 0)); dB[n] = e * jac(B) + nu * ((B[o + r] - 2 * B[n] + B[w + r]) * X + (B[i + u] - 2 * B[n] + B[i + d]) * Y - (steady ? (bb[j + 1] - 2 * bb[j] + bb[j - 1]) * Y : 0));
    }
  };
  const K = Array.from({ length: 4 }, () => [new Float64Array(size), new Float64Array(size)]), XZ = new Float64Array(size), XB = new Float64Array(size), out = [], log = [], amp = () => { poisson(zeta); let s = 0, a = 0; for (let j = 1; j < nz; j++) { let mean = 0; for (let i = 0; i < nx; i++) mean += psi[I(i, j)] / nx; for (let i = 0; i < nx; i++) { const o = I((i + 1) % nx, j); s += ((psi[o] - psi[I(i, j)]) / dx) ** 2; a++; } } return Math.sqrt(s / a); };
  const steps = Math.round(T / dt), every = Math.round(steps / (frames - 1));
  for (let n = 0; n <= steps; n++) {
    if (n % every === 0) out.push({ t: n * dt, b: Float64Array.from(b), zeta: Float64Array.from(zeta) }); if (n % 5 === 0) log.push([n * dt, amp()]); if (n === steps) break;
    rate(zeta, b, ...K[0]); for (const [j, c] of [[1, dt / 2], [2, dt / 2], [3, dt]]) { for (let q = 0; q < size; q++) { XZ[q] = zeta[q] + c * K[j - 1][0][q]; XB[q] = b[q] + c * K[j - 1][1][q]; } rate(XZ, XB, ...K[j]); }
    for (let q = 0; q < size; q++) { zeta[q] += (dt / 6) * (K[0][0][q] + 2 * K[1][0][q] + 2 * K[2][0][q] + K[3][0][q]); b[q] += (dt / 6) * (K[0][1][q] + 2 * K[1][1][q] + 2 * K[2][1][q] + K[3][1][q]); }
  }
  return { z, nx, nz, dx, dz, H, L, frames: out, log };
}
/** Growth rate of the r.m.s. vertical speed between times a and b, from samples every `step`. */
export function slope(wave, a, b, step = 2) { const p = wave.map((w, i) => [i * step, Math.log(w)]).filter((q) => q[0] >= a && q[0] <= b), mx = p.reduce((s, q) => s + q[0], 0) / p.length, my = p.reduce((s, q) => s + q[1], 0) / p.length; return p.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0) / p.reduce((s, q) => s + (q[0] - mx) ** 2, 0); }
/** Read a table of rows (values y0 + j·dy) and columns (x0 + i·dx) between its points; 0 outside. */
export const reader = (T, x0, dx, y0, dy) => (x, y) => { const u = (x - x0) / dx, w = (y - y0) / dy, i = Math.min(T[0].length - 2, Math.floor(u + 1e-9)), j = Math.min(T.length - 2, Math.floor(w + 1e-9)); if (i < 0 || j < 0 || u > T[0].length - 1 + 1e-6 || w > T.length - 1 + 1e-6) return 0; const p = u - i, q = w - j; return (1 - q) * ((1 - p) * T[j][i] + p * T[j][i + 1]) + q * ((1 - p) * T[j + 1][i] + p * T[j + 1][i + 1]); };
