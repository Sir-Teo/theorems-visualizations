// Models for NLA 7.8 (restarted GMRES), 7.9 (BiCG, BiCGSTAB) and 7.10 (implicitly restarted Arnoldi). Pure functions, no drawing.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / (n || 1)));
export const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
export const size = (a) => Math.sqrt(dot(a, a));
/** Seeded numbers: uniform (mulberry32) and normal (Box and Muller). */
export function random(seed) { let a = (seed * 2654435761) >>> 0; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return { u, normal: () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()) }; }
export const randomVector = (n, seed) => { const r = random(seed); return Float64Array.from({ length: n }, () => r.normal()); };

/* ── Sparse matrices ── */
/** Five-point central differences for −Δu + b·∇u on N × N inner points, times h². The wind is b = (bx, by). */
export function windMatrix(N, bx, by) {
  const n = N * N, h = 1 / (N + 1), W = -1 - (h / 2) * bx, E = -1 + (h / 2) * bx, S = -1 - (h / 2) * by, T = -1 + (h / 2) * by;
  const mul = (w, e, s, t) => (x, y = new Float64Array(n)) => { for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) { let q = 4 * x[k]; if (i) q += w * x[k - 1]; if (i < N - 1) q += e * x[k + 1]; if (j) q += s * x[k - N]; if (j < N - 1) q += t * x[k + N]; y[k] = q; } return y; };
  return { n, N, nnz: 5 * n - 4 * N, times: mul(W, E, S, T), timesT: mul(E, W, T, S) };
}
/** Diagonal blocks [[d, t], [−t, d]]: eigenvalues d ± i t. */
export function blocks(d, turns) {
  const n = 2 * turns.length, mul = (sign) => (x, y = new Float64Array(n)) => { turns.forEach((t, i) => { const a = x[2 * i], b = x[2 * i + 1]; y[2 * i] = d * a + sign * t * b; y[2 * i + 1] = d * b - sign * t * a; }); return y; };
  return { n, nnz: d === 0 ? n : 2 * n, times: mul(1), timesT: mul(-1), self: (x) => d * dot(x, x) }; // x·Ax without the turning part, which cancels exactly
}

/* ── 7.8 ── */
/** GMRES(m): relative residual after every product. With `stop` it also returns the residual vector after that many products. m = Infinity: no restart. */
export function gmres(A, b, m, { tol = 1e-8, max = 2000, stop = Infinity } = {}) {
  const n = A.n, top = size(b), hist = [1]; let r = Float64Array.from(b); if (stop <= 0) return { hist, r, done: false };
  for (;;) {
    const beta = size(r), len = Math.min(m, n, max), V = [r.map((q) => q / beta)], R = [], c = [], s = [], g = [beta]; let j = 0, over = false;
    while (j < len) {
      const w = A.times(V[j]), h = new Float64Array(j + 2), before = size(w); for (let i = 0; i <= j; i++) { const q = dot(V[i], w); h[i] = q; const vi = V[i]; for (let l = 0; l < n; l++) w[l] -= q * vi[l]; } const left = size(w); h[j + 1] = left > 1e-15 * before ? left : 0;
      for (let i = 0; i < j; i++) { const a = h[i], d = h[i + 1]; h[i] = c[i] * a + s[i] * d; h[i + 1] = c[i] * d - s[i] * a; }
      const q = Math.hypot(h[j], h[j + 1]) || 1; c.push(h[j] / q); s.push(h[j + 1] / q); const lucky = h[j + 1] === 0; h[j] = q; R.push(h); g.push(-s[j] * g[j]); g[j] *= c[j]; j++; hist.push(Math.abs(g[j]) / top);
      if (!lucky) V.push(w.map((z) => z / left)); if (hist.at(-1) <= tol || lucky || hist.length > max || hist.length - 1 >= stop) { over = true; break; }
    }
    // the residual comes from the stored basis, V (rotations undone on the last entry), so a restart needs no extra product
    const e = new Float64Array(j + 1); e[j] = g[j]; for (let i = j - 1; i >= 0; i--) { const a = e[i], d = e[i + 1]; e[i] = c[i] * a - s[i] * d; e[i + 1] = s[i] * a + c[i] * d; }
    r = new Float64Array(n); for (let i = 0; i <= j && i < V.length; i++) for (let l = 0; l < n; l++) r[l] += e[i] * V[i][l];
    if (over) return { hist, r, done: hist.at(-1) <= tol };
  }
}
/** Arithmetic of the first k steps of GMRES(m): products, orthogonalisation, and the update at the end of each cycle. */
export function gmresWork(A, m, k) { const n = A.n, one = 2 * A.nnz - n, cyc = (j) => j * one + 2 * n * j * (j + 1) + 3 * n * j + 2 * n * (2 * j + 1); if (!Number.isFinite(m)) return cyc(k); const full = Math.floor(k / m), rest = k - full * m; return full * cyc(m) + (rest ? cyc(rest) : 0); }

/** Embree's two systems, each shifted by s·I. */
export const EMBREE = { one: { A: [[1, 1, 1], [0, 1, 3], [0, 0, 1]], b: [2, -4] }, two: { A: [[1, 2, -2], [0, 2, 4], [0, 0, 3]], b: [3, 1] } };
export const shifted = (A, s) => A.map((r, i) => r.map((q, j) => (i === j ? q + s : q)));
/** Residual sizes, relative to the start, of GMRES(m) for a 3 × 3 system, m = 1, 2 or 3; one entry per step. */
export function small(A, b, m, steps) {
  let [x, y, z] = b; const [[a, d, e], [f, g, h], [k, l, o]] = A, top = Math.hypot(x, y, z), out = [1];
  while (out.length <= steps) {
    const Q = []; let u = x, v = y, w = z;
    for (let j = 0; j < m && out.length <= steps; j++) {
      const p = a * u + d * v + e * w, q = f * u + g * v + h * w, r = k * u + l * v + o * w; u = p; v = q; w = r; let X = p, Y = q, Z = r;
      for (const c of Q) { const t = (X * c[0] + Y * c[1] + Z * c[2]) / c[3]; X -= t * c[0]; Y -= t * c[1]; Z -= t * c[2]; }
      const s = X * X + Y * Y + Z * Z; if (s > 1e-24 * (p * p + q * q + r * r) && s > 0) { const t = (x * X + y * Y + z * Z) / s; Q.push([X, Y, Z, s]); x -= t * X; y -= t * Y; z -= t * Z; }
      out.push(Math.hypot(x, y, z) / top); if (j === 2) { x = y = z = 0; out[out.length - 1] = 0; }
    }
  }
  return out;
}
/** log10 of the relative residual after `steps` products from b = (x, y, 1), with an early stop; m = 1 or 2, no memory used. */
export function smallEnd(A, x, y, m, steps) {
  let z = 1; const [[a, d, e], [, g, h], [, , o]] = A, top = x * x + y * y + 1; // both systems are upper triangular
  for (let n = 0; n < steps; n += m) {
    const p = a * x + d * y + e * z, q = g * y + h * z, r = o * z, s = p * p + q * q + r * r, t = (x * p + y * q + z * r) / s; let X = x - t * p, Y = y - t * q, Z = z - t * r;
    if (m === 2) { let P = a * p + d * q + e * r, Q = g * q + h * r, R = o * r; const c = (P * p + Q * q + R * r) / s; P -= c * p; Q -= c * q; R -= c * r; const S = P * P + Q * Q + R * R; if (S > 0) { const w = (X * P + Y * Q + Z * R) / S; X -= w * P; Y -= w * Q; Z -= w * R; } }
    x = X; y = Y; z = Z; const now = x * x + y * y + z * z; if (now < 1e-16 * top) return -8;
  }
  return Math.log10((x * x + y * y + z * z) / top) / 2;
}
/** Eigenvalues of a symmetric 3 × 3 matrix, smallest first (trigonometric formula). */
export function sym3(M) { const q = (M[0][0] + M[1][1] + M[2][2]) / 3, p1 = M[0][1] ** 2 + M[0][2] ** 2 + M[1][2] ** 2, p = Math.sqrt(((M[0][0] - q) ** 2 + (M[1][1] - q) ** 2 + (M[2][2] - q) ** 2 + 2 * p1) / 6), B = M.map((r, i) => r.map((x, j) => (x - (i === j ? q : 0)) / p)), det = B[0][0] * (B[1][1] * B[2][2] - B[1][2] * B[2][1]) - B[0][1] * (B[1][0] * B[2][2] - B[1][2] * B[2][0]) + B[0][2] * (B[1][0] * B[2][1] - B[1][1] * B[2][0]), f = Math.acos(clamp(det / 2, -1, 1)) / 3; const hi = q + 2 * p * Math.cos(f), lo = q + 2 * p * Math.cos(f + (2 * Math.PI) / 3); return [lo, 3 * q - hi - lo, hi]; }
/** Smallest eigenvalue of (A + Aᵀ)/2, the norm of A, and the factor per step in the bound for the squared residual (null: no guarantee). */
export function guarantee(A) { const M = A.map((r, i) => r.map((q, j) => (q + A[j][i]) / 2)), G = A.map((r, i) => r.map((_, j) => A[0][i] * A[0][j] + A[1][i] * A[1][j] + A[2][i] * A[2][j])), low = sym3(M)[0], norm = Math.sqrt(sym3(G)[2]); return { low, norm, factor: low > 1e-9 ? 1 - (low / norm) ** 2 : null }; }

/* ── 7.9 ── */
/** BiCG. hist[k]: relative residual after k steps (2k products). keep: also return the unit residuals of both families. */
export function bicg(A, b, { shadow = b, tol = 1e-8, max = 1000, keep = 0 } = {}) {
  const n = A.n, top = size(b), r = Float64Array.from(b), q = Float64Array.from(shadow), p = r.slice(), P = q.slice(), hist = [1], fam = [], sham = []; let rho = dot(q, r), broke = null; const save = () => { if (fam.length < keep) { const a = size(r), c = size(q); fam.push(r.map((x) => x / a)); sham.push(q.map((x) => x / c)); } }; save();
  while (hist.length <= max && hist.at(-1) > tol) {
    const u = A.times(p), U = A.timesT(P), d = dot(P, u); if (d === 0) { broke = 'pivot'; break; } const a = rho / d; for (let i = 0; i < n; i++) { r[i] -= a * u[i]; q[i] -= a * U[i]; } hist.push(size(r) / top); save();
    if (hist.at(-1) <= tol) break; const t = dot(q, r); if (t === 0) { broke = 'rho'; break; } const c = t / rho; rho = t; for (let i = 0; i < n; i++) { p[i] = r[i] + c * p[i]; P[i] = q[i] + c * P[i]; }
  }
  return { hist, broke, done: hist.at(-1) <= tol, fam, sham };
}
/** BiCGSTAB. hist[j]: relative residual after j products; odd entries are the half steps. omega[k]: smoothing factors. */
export function stab(A, b, { shadow = b, tol = 1e-8, max = 1000 } = {}) {
  const n = A.n, top = size(b), r = Float64Array.from(b), p = r.slice(), hist = [1], omega = []; let rho = dot(shadow, r), broke = null;
  for (let k = 0; k < max; k++) {
    const u = A.times(p), d = dot(shadow, u); if (d === 0) { broke = 'pivot'; break; } const a = rho / d; for (let i = 0; i < n; i++) r[i] -= a * u[i]; hist.push(size(r) / top); if (hist.at(-1) <= tol) break;
    const t = A.times(r), e = A.self ? A.self(r) : dot(t, r); if (e === 0) { broke = 'omega'; break; } const w = e / dot(t, t); omega.push(w); for (let i = 0; i < n; i++) r[i] -= w * t[i]; hist.push(size(r) / top); if (hist.at(-1) <= tol) break;
    const next = dot(shadow, r); if (next === 0) { broke = 'rho'; break; } const c = (next / rho) * (a / w); rho = next; for (let i = 0; i < n; i++) p[i] = r[i] + c * (p[i] - w * u[i]);
  }
  return { hist, broke, omega, done: hist.at(-1) <= tol };
}
export const TURNS = [1, 2, 3, 4, 5];
/** Arithmetic per method, from the operations in the code above. */
export const bicgWork = (A, k) => k * (2 * (2 * A.nnz - A.n) + 14 * A.n), stabWork = (A, products) => (products / 2) * (2 * (2 * A.nnz - A.n) + 20 * A.n);

/* ── 7.10 ── */
/** Brusselator, linearised: two substances on 10 × 10 inner points of a plate, sides 0.5 and 0.5·stretch. Parameters of the test matrix RDB200. */
export function plate(stretch = 1, N = 10) {
  const B = 5.45, C = 2, m = N * N, k = (D, L) => (D * (N + 1) ** 2) / (L * L), ax = k(0.004, 0.5), ay = k(0.004, 0.5 * stretch), bx = 2 * ax, by = 2 * ay;
  const times = (x, y = new Float64Array(2 * m)) => { for (let j = 0, i = 0; j < N; j++) for (let q = 0; q < N; q++, i++) for (const [o, cx, cy] of [[0, ax, ay], [m, bx, by]]) { let s = -2 * (cx + cy) * x[o + i]; if (q) s += cx * x[o + i - 1]; if (q < N - 1) s += cx * x[o + i + 1]; if (j) s += cy * x[o + i - N]; if (j < N - 1) s += cy * x[o + i + N]; y[o + i] = s + (o ? -B * x[i] - C * C * x[m + i] : (B - 1) * x[i] + C * C * x[m + i]); } return y; };
  // exact eigenvalues: one 2 × 2 block for each sine wave of the plate
  const eig = []; for (let p = 1; p <= N; p++) for (let q = 1; q <= N; q++) { const w = (c, j) => 4 * c * Math.sin((j * Math.PI) / (2 * (N + 1))) ** 2, d = w(ax, p) + w(ay, q), a = B - 1 - d, c = -C * C - 2 * d, h = (a + c) / 2, D = ((a - c) / 2) ** 2 - B * C * C, z = Math.sqrt(Math.abs(D)); if (D < 0) eig.push([h, z], [h, -z]); else eig.push([h + z, 0], [h - z, 0]); }
  return { n: 2 * m, times, eig: eig.sort((x, y) => y[0] - x[0] || y[1] - x[1]) };
}
/** Random walk on the triangle i + j ≤ M: from a place on level s = i + j go down with probability s/M, up with the rest, split equally between the places there. Entry (to, from), so columns add up to 1. */
export function walk(M = 15) {
  const at = (i, j) => { const s = i + j; return (s * (s + 1)) / 2 + j; }, n = at(0, M) + 1, places = [], to = [], from = [], val = [];
  for (let s = 0; s <= M; s++) for (let j = 0; j <= s; j++) { const i = s - j, a = at(i, j); places[a] = [i, j]; const down = [i && [i - 1, j], j && [i, j - 1]].filter(Boolean); for (const q of down) { to.push(at(...q)); from.push(a); val.push(s / M / down.length); } if (s < M) for (const q of [[i + 1, j], [i, j + 1]]) { to.push(at(...q)); from.push(a); val.push((M - s) / M / 2); } }
  return { n, places, to, from, val, times: (x, y = new Float64Array(n)) => { y.fill(0); for (let k = 0; k < val.length; k++) y[to[k]] += val[k] * x[from[k]]; return y; } };
}
/** Eigenvalues of a complex upper Hessenberg matrix (rows of re, im), shifted QR with deflation. */
export function hessValues(Hr, Hi, m) {
  const a = Hr.map((r) => Float64Array.from(r)), b = Hi.map((r) => Float64Array.from(r)), out = []; let hi = m - 1, it = 0;
  while (hi >= 0) {
    let lo = hi; while (lo > 0) { const s = Math.abs(a[lo][lo]) + Math.abs(b[lo][lo]) + Math.abs(a[lo - 1][lo - 1]) + Math.abs(b[lo - 1][lo - 1]); if (Math.hypot(a[lo][lo - 1], b[lo][lo - 1]) <= 2.2e-16 * (s || 1)) { a[lo][lo - 1] = b[lo][lo - 1] = 0; break; } lo--; }
    if (lo === hi) { out.push([a[hi][hi], b[hi][hi]]); hi--; it = 0; continue; }
    it++; if (it > 200) throw new Error('eigenvalue iteration did not settle');
    let sr, si; if (it % 12 === 0) { sr = a[hi][hi] + Math.hypot(a[hi][hi - 1], b[hi][hi - 1]); si = b[hi][hi]; } else { // Wilkinson's shift
      const pr = (a[hi - 1][hi - 1] - a[hi][hi]) / 2, pi = (b[hi - 1][hi - 1] - b[hi][hi]) / 2, u = a[hi - 1][hi], ui = b[hi - 1][hi], w = a[hi][hi - 1], wi = b[hi][hi - 1], qr = u * w - ui * wi, qi = u * wi + ui * w; let [dr, di] = csqrt(pr * pr - pi * pi + qr, 2 * pr * pi + qi); if (pr * dr + pi * di < 0) { dr = -dr; di = -di; } const tr = pr + dr, ti = pi + di, t2 = tr * tr + ti * ti || 1e-300; sr = a[hi][hi] - (qr * tr + qi * ti) / t2; si = b[hi][hi] - (qi * tr - qr * ti) / t2; }
    sweep(a, b, sr, si, lo, hi, null, null, lo, hi);
  }
  return out;
}
const csqrt = (x, y) => { const r = Math.hypot(x, y), p = Math.sqrt((r + Math.abs(x)) / 2); if (!p) return [0, 0]; return x >= 0 ? [p, y / (2 * p)] : [Math.abs(y) / (2 * p), y < 0 ? -p : p]; };
/** One QR step H − σI = QR, H ← RQ + σI by Givens rotations on rows lo..hi; Q is multiplied into (P, S) when given. */
function sweep(a, b, sr, si, lo, hi, P, S) {
  const m = hi - lo, cs = new Float64Array(m), wr = new Float64Array(m), wi = new Float64Array(m); for (let i = lo; i <= hi; i++) { a[i][i] -= sr; b[i][i] -= si; }
  for (let k = lo; k < hi; k++) {
    const xr = a[k][k], xi = b[k][k], yr = a[k + 1][k], yi = b[k + 1][k], X = Math.hypot(xr, xi), r = Math.hypot(X, yr, yi); let c, ur, ui; // u = conj(phase of x) · y / r
    if (r === 0) { c = 1; ur = ui = 0; } else if (X === 0) { c = 0; ur = yr / r; ui = yi / r; } else { c = X / r; ur = (yr * xr + yi * xi) / (X * r); ui = (yi * xr - yr * xi) / (X * r); } const q = k - lo; cs[q] = c; wr[q] = ur; wi[q] = ui;
    for (let j = k; j <= hi; j++) { const p = a[k][j], pi = b[k][j], t = a[k + 1][j], ti = b[k + 1][j]; a[k][j] = c * p + ur * t + ui * ti; b[k][j] = c * pi + ur * ti - ui * t; a[k + 1][j] = c * t - (ur * p - ui * pi); b[k + 1][j] = c * ti - (ur * pi + ui * p); }
  }
  const right = (A, B, rows, k) => { const q = k - lo, c = cs[q], ur = wr[q], ui = wi[q]; for (let i = 0; i < rows; i++) { const p = A[i][k], pi = B[i][k], t = A[i][k + 1], ti = B[i][k + 1]; A[i][k] = c * p + ur * t - ui * ti; B[i][k] = c * pi + ur * ti + ui * t; A[i][k + 1] = c * t - (ur * p + ui * pi); B[i][k + 1] = c * ti - (ur * pi - ui * p); } };
  for (let k = lo; k < hi; k++) { for (let i = lo; i <= Math.min(k + 1, hi); i++) { const q = k - lo, c = cs[q], ur = wr[q], ui = wi[q], p = a[i][k], pi = b[i][k], t = a[i][k + 1], ti = b[i][k + 1]; a[i][k] = c * p + ur * t - ui * ti; b[i][k] = c * pi + ur * ti + ui * t; a[i][k + 1] = c * t - (ur * p + ui * pi); b[i][k + 1] = c * ti - (ur * pi - ui * p); } if (P) right(P, S, P.length, k); }
  for (let i = lo; i <= hi; i++) { a[i][i] += sr; b[i][i] += si; }
}
/** Unit eigenvector of a real Hessenberg matrix for the value (x, y), by two steps of inverse iteration. */
export function hessVector(H, m, x, y) {
  let scale = 0; for (let i = 0; i < m; i++) for (let j = Math.max(0, i - 1); j < m; j++) scale = Math.max(scale, Math.abs(H[i][j])); const eps = 1e-15 * scale; let vr = new Float64Array(m).fill(1), vi = new Float64Array(m);
  for (let pass = 0; pass < 3; pass++) {
    const a = Array.from({ length: m }, (_, i) => Float64Array.from({ length: m }, (_, j) => (j >= i - 1 ? H[i][j] - (i === j ? x : 0) : 0))), b = Array.from({ length: m }, (_, i) => { const r = new Float64Array(m); r[i] = -y; return r; });
    for (let k = 0; k < m - 1; k++) { if (Math.hypot(a[k + 1][k], b[k + 1][k]) > Math.hypot(a[k][k], b[k][k])) { [a[k], a[k + 1]] = [a[k + 1], a[k]]; [b[k], b[k + 1]] = [b[k + 1], b[k]]; [vr[k], vr[k + 1]] = [vr[k + 1], vr[k]]; [vi[k], vi[k + 1]] = [vi[k + 1], vi[k]]; } if (Math.hypot(a[k][k], b[k][k]) < eps) { a[k][k] = eps; b[k][k] = 0; } const d = a[k][k] ** 2 + b[k][k] ** 2, fr = (a[k + 1][k] * a[k][k] + b[k + 1][k] * b[k][k]) / d, fi = (b[k + 1][k] * a[k][k] - a[k + 1][k] * b[k][k]) / d; for (let j = k; j < m; j++) { const p = a[k][j], q = b[k][j]; a[k + 1][j] -= fr * p - fi * q; b[k + 1][j] -= fr * q + fi * p; } const p = vr[k], q = vi[k]; vr[k + 1] -= fr * p - fi * q; vi[k + 1] -= fr * q + fi * p; }
    if (Math.hypot(a[m - 1][m - 1], b[m - 1][m - 1]) < eps) { a[m - 1][m - 1] = eps; b[m - 1][m - 1] = 0; }
    for (let i = m - 1; i >= 0; i--) { let p = vr[i], q = vi[i]; for (let j = i + 1; j < m; j++) { p -= a[i][j] * vr[j] - b[i][j] * vi[j]; q -= a[i][j] * vi[j] + b[i][j] * vr[j]; } const d = a[i][i] ** 2 + b[i][i] ** 2; vr[i] = (p * a[i][i] + q * b[i][i]) / d; vi[i] = (q * a[i][i] - p * b[i][i]) / d; }
    let s = 0; for (let i = 0; i < m; i++) s += vr[i] ** 2 + vi[i] ** 2; s = Math.sqrt(s); vr = vr.map((q) => q / s); vi = vi.map((q) => q / s);
  }
  return [vr, vi];
}
export const KEYS = { right: (z) => z[0], modulus: (z) => Math.hypot(...z) };
/** Implicitly restarted Arnoldi with exact shifts, real matrix, no locking. One record per build: products so far, Ritz values (wanted first), residuals of the wanted, shifts used next, Ritz vectors when `vectors`. */
export function iram(A, start, k, m, { key = 'right', tol = 1e-10, max = 60, vectors = false } = {}) {
  const n = A.n, want = KEYS[key], V = [], H = Array.from({ length: m }, () => new Float64Array(m)), out = []; let f = Float64Array.from(start), products = 0, from = 0, done = false;
  const extend = () => { for (let j = from; j < m; j++) { const beta = size(f); if (j) H[j][j - 1] = beta; V[j] = f.map((q) => q / beta); f = A.times(V[j]); products++; for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= j; i++) { const q = dot(V[i], f), vi = V[i]; H[i][j] += q; for (let l = 0; l < n; l++) f[l] -= q * vi[l]; } } };
  for (let build = 0; ; build++) {
    extend(); const zero = H.map(() => new Float64Array(m)), vals = hessValues(H, zero, m), last = size(f); vals.sort((a, b) => { const d = want(b) - want(a); return Math.abs(d) > 1e-9 * (1 + Math.abs(want(a))) ? d : b[0] - a[0] || b[1] - a[1]; });
    const pair = (i) => i < m && Math.abs(vals[i - 1][1]) > 1e-9 && Math.abs(vals[i - 1][0] - vals[i][0]) + Math.abs(vals[i - 1][1] + vals[i][1]) < 1e-6 * (1 + Math.hypot(...vals[i])) , keepN = pair(k) && pairStart(vals, k) ? k + 1 : k;
    const ys = vals.slice(0, k).map((z) => hessVector(H, m, ...z)), res = ys.map(([a, b]) => last * Math.hypot(a[m - 1], b[m - 1])); done = res.every((q, i) => q <= tol * Math.max(Math.hypot(...vals[i]), 1e-3));
    const rec = { products, vals, res, keep: keepN, shifts: done || keepN >= m ? [] : vals.slice(keepN) }; if (vectors) rec.vecs = ys.map(([a]) => { const x = new Float64Array(n); for (let j = 0; j < m; j++) for (let l = 0; l < n; l++) x[l] += a[j] * V[j][l]; const s = size(x) || 1; return x.map((q) => q / s); }); out.push(rec);
    if (done || build >= max || keepN >= m) return { builds: out, done, m, k };
    // p shifted QR steps on H; for a shift list closed under conjugation Q is real up to the phase of each column
    const a = H.map((r) => Float64Array.from(r)), b = zero, P = H.map((_, i) => { const r = new Float64Array(m); r[i] = 1; return r; }), S = H.map(() => new Float64Array(m)); for (const z of rec.shifts) sweep(a, b, z[0], z[1], 0, m - 1, P, S);
    const Q = H.map(() => new Float64Array(m)); for (let j = 0; j < m; j++) { let big = 0, pr = 1, pi = 0; for (let i = 0; i < m; i++) { const q = Math.hypot(P[i][j], S[i][j]); if (q > big) { big = q; pr = P[i][j] / q; pi = S[i][j] / q; } } for (let i = 0; i < m; i++) Q[i][j] = P[i][j] * pr + S[i][j] * pi; }
    const kk = keepN, W = []; for (let j = 0; j <= kk; j++) { const x = new Float64Array(n); for (let i = 0; i < m; i++) { const q = Q[i][j], vi = V[i]; if (q) for (let l = 0; l < n; l++) x[l] += q * vi[l]; } W.push(x); }
    const G = H.map(() => new Float64Array(m)), HQ = H.map((r) => { const y = new Float64Array(m); for (let j = 0; j <= kk; j++) { let s = 0; for (let l = 0; l < m; l++) s += r[l] * Q[l][j]; y[j] = s; } return y; }); for (let i = 0; i <= kk; i++) for (let j = 0; j < kk; j++) { let s = 0; for (let l = 0; l < m; l++) s += Q[l][i] * HQ[l][j]; G[i][j] = i <= j + 1 ? s : 0; }
    const g = G[kk][kk - 1], t = Q[m - 1][kk - 1]; f = f.map((q, l) => q * t + g * W[kk][l]); for (let i = 0; i < m; i++) { H[i].fill(0); if (i < kk) for (let j = 0; j < kk; j++) H[i][j] = G[i][j]; } for (let j = 0; j < kk; j++) V[j] = W[j]; from = kk;
  }
}
/** True when position k (1-based count) holds the first of a conjugate pair, so that a cut after k would split it. */
function pairStart(vals, k) { let i = 0; while (i < k) { const two = Math.abs(vals[i][1]) > 1e-9 && i + 1 < vals.length; if (two && i + 1 === k) return true; i += two ? 2 : 1; } return false; }
/** Arnoldi without restart, checked every second product: the Ritz pairs nearest to the given true values, and their largest relative residual. */
export function plainArnoldi(A, start, targets, upTo, tol = 1e-10) {
  const n = A.n, V = [], H = Array.from({ length: upTo }, () => new Float64Array(upTo)), out = []; let f = Float64Array.from(start);
  for (let j = 0; j < upTo; j++) {
    const beta = size(f); if (j) H[j][j - 1] = beta; V[j] = f.map((q) => q / beta); f = A.times(V[j]); for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= j; i++) { const q = dot(V[i], f), vi = V[i]; H[i][j] += q; for (let l = 0; l < n; l++) f[l] -= q * vi[l]; }
    const m = j + 1; if (m < targets.length + 2 || m % 2) continue; const last = size(f);
    const res = targets.map((z) => { let [x, y] = z, a, b; for (let pass = 0; pass < 2; pass++) { [a, b] = hessVector(H, m, x, y); let p = 0, q = 0; for (let i = 0; i < m; i++) { let u = 0, w = 0; for (let l = Math.max(0, i - 1); l < m; l++) { u += H[i][l] * a[l]; w += H[i][l] * b[l]; } p += a[i] * u + b[i] * w; q += a[i] * w - b[i] * u; } x = p; y = q; } [a, b] = hessVector(H, m, x, y); return (last * Math.hypot(a[m - 1], b[m - 1])) / Math.max(Math.hypot(x, y), 1e-3); });
    out.push([m, Math.max(...res)]); if (out.at(-1)[1] <= tol) break;
  }
  return out;
}
/** The 64 positive eigenvalues of walk(15), computed with LAPACK, 7 digits. The spectrum is symmetric about 0, and 0 itself has multiplicity 8. */
const HALF = [1, 0.9748209, 0.9146291, 0.8666667, 0.8549343, 0.8176113, 0.7919065, 0.7333333, 0.7293666, 0.7280197, 0.6866788, 0.6622128, 0.6313583, 0.6041024, 0.6, 0.5943229, 0.5555094, 0.5367924, 0.5215779, 0.5112994, 0.4770135, 0.4666667, 0.4523961, 0.4427985, 0.4228604, 0.4198912, 0.3873632, 0.3773897, 0.3573245, 0.3425414, 0.3376558, 0.3333333, 0.3052937, 0.3037134, 0.2825645, 0.2763883, 0.2587174, 0.2586824, 0.2280721, 0.2269514, 0.2078465, 0.2042172, 0.2, 0.1871764, 0.1837546, 0.1563435, 0.1526863, 0.1420634, 0.1414083, 0.1301805, 0.1246167, 0.113703, 0.0941089, 0.0891447, 0.0762936, 0.0720075, 0.069539, 0.0666667, 0.061567, 0.0522184, 0.0477894, 0.0417211, 0.0302468, 0.0179357];
export const WALK_VALUES = [...HALF, ...Array(8).fill(0), ...HALF.map((q) => -q).reverse()];
/** The walk with the total mass taken out after every product: what exact arithmetic would do from a start of total mass 0. */
export const massless = (W) => ({ ...W, times: (x) => { const y = W.times(x), mean = y.reduce((a, b) => a + b, 0) / W.n; return y.map((q) => q - mean); } });

/** log10 of |ψ(z)|, ψ(z) = ∏ (z − μ) over the shifts, summed as logarithms. */
export function filterLog(shifts, x, y = 0) { let s = 0, q = 1; for (let i = 0; i < shifts.length; i++) { q *= (x - shifts[i][0]) ** 2 + (y - shifts[i][1]) ** 2 + 1e-24; if (i % 6 === 5) { s += Math.log10(q); q = 1; } } return (s + Math.log10(q)) / 2; }
