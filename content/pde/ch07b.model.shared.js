// Models for PDE 7.5–7.8: drums with known or computed Dirichlet modes, nodal domains, Rayleigh–Ritz on quadrilaterals,
// linear finite elements on a square and an L, and sine series on the square. Everything is Dirichlet: u = 0 on the edge.
import { besselJ } from '../ode/ch04.shared.js';
import { L_MODES } from './ch07b.data.shared.js';

export const PI = Math.PI, PI2 = PI * PI, S3 = Math.sqrt(3), J01 = 2.404825557695773, PLEIJEL = 4 / J01 ** 2, L_TRUE = 9.6397238440219;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n, i));

/* ── numerics ── */
/** Eigenvalues (ascending) and orthonormal eigenvectors (rows of V) of a symmetric matrix, by Householder reduction and implicit QL. A: n×n row-major. */
export function symEig(A, n) {
  const V = Float64Array.from(A), d = new Float64Array(n), e = new Float64Array(n), at = (i, j) => i * n + j; // V holds columns of the transposed matrix, so all inner loops run along rows
  for (let j = 0; j < n; j++) d[j] = V[at(j, n - 1)];
  for (let i = n - 1; i > 0; i--) {
    let scale = 0, h = 0; for (let k = 0; k < i; k++) scale += Math.abs(d[k]);
    if (scale === 0) { e[i] = d[i - 1]; for (let j = 0; j < i; j++) { d[j] = V[at(j, i - 1)]; V[at(j, i)] = 0; V[at(i, j)] = 0; } } else {
      for (let k = 0; k < i; k++) { d[k] /= scale; h += d[k] * d[k]; }
      let f = d[i - 1], g = f > 0 ? -Math.sqrt(h) : Math.sqrt(h); e[i] = scale * g; h -= f * g; d[i - 1] = f - g; for (let j = 0; j < i; j++) e[j] = 0;
      for (let j = 0; j < i; j++) { f = d[j]; V[at(i, j)] = f; const r = j * n; g = e[j] + V[r + j] * f; for (let k = j + 1; k < i; k++) { g += V[r + k] * d[k]; e[k] += V[r + k] * f; } e[j] = g; }
      f = 0; for (let j = 0; j < i; j++) { e[j] /= h; f += e[j] * d[j]; } const hh = f / (h + h); for (let j = 0; j < i; j++) e[j] -= hh * d[j];
      for (let j = 0; j < i; j++) { f = d[j]; g = e[j]; const r = j * n; for (let k = j; k < i; k++) V[r + k] -= f * e[k] + g * d[k]; d[j] = V[r + i - 1]; V[r + i] = 0; }
    }
    d[i] = h;
  }
  for (let i = 0; i < n - 1; i++) {
    V[at(i, n - 1)] = V[at(i, i)]; V[at(i, i)] = 1; const h = d[i + 1], q = (i + 1) * n;
    if (h !== 0) { for (let k = 0; k <= i; k++) d[k] = V[q + k] / h; for (let j = 0; j <= i; j++) { let g = 0; const r = j * n; for (let k = 0; k <= i; k++) g += V[q + k] * V[r + k]; for (let k = 0; k <= i; k++) V[r + k] -= g * d[k]; } }
    for (let k = 0; k <= i; k++) V[q + k] = 0;
  }
  for (let j = 0; j < n; j++) { d[j] = V[at(j, n - 1)]; V[at(j, n - 1)] = 0; } V[n * n - 1] = 1; e[0] = 0;
  for (let i = 1; i < n; i++) e[i - 1] = e[i]; e[n - 1] = 0; let f = 0, tst = 0;
  for (let l = 0; l < n; l++) {
    tst = Math.max(tst, Math.abs(d[l]) + Math.abs(e[l])); let m = l; while (m < n - 1 && Math.abs(e[m]) > 2.2e-16 * tst) m++;
    if (m > l) do {
      let g = d[l], p = (d[l + 1] - g) / (2 * e[l]), r = Math.hypot(p, 1); if (p < 0) r = -r; d[l] = e[l] / (p + r); d[l + 1] = e[l] * (p + r); const dl1 = d[l + 1]; let h = g - d[l]; for (let i = l + 2; i < n; i++) d[i] -= h; f += h;
      p = d[m]; let c = 1, c2 = c, c3 = c, s = 0, s2 = 0; const el1 = e[l + 1];
      for (let i = m - 1; i >= l; i--) { c3 = c2; c2 = c; s2 = s; g = c * e[i]; h = c * p; r = Math.hypot(p, e[i]); e[i + 1] = s * r; s = e[i] / r; c = p / r; p = c * d[i] - s * g; d[i + 1] = h + s * (c * g + s * d[i]); const a = i * n, b = a + n; for (let k = 0; k < n; k++) { h = V[b + k]; V[b + k] = s * V[a + k] + c * h; V[a + k] = c * V[a + k] - s * h; } }
      p = (-s * s2 * c3 * el1 * e[l]) / dl1; e[l] = s * p; d[l] = c * p;
    } while (Math.abs(e[l]) > 2.2e-16 * tst);
    d[l] += f; e[l] = 0;
  }
  const order = Array.from(d.keys()).sort((a, b) => d[a] - d[b]); return { values: order.map((i) => d[i]), vecs: order.map((i) => V.slice(i * n, i * n + n)) };
}
/** Only the lowest `want` pairs of a symmetric matrix: Householder reduction, bisection, inverse iteration. About three times as fast as symEig for the sizes used here. */
export function lowEig(A, n, want) {
  const S = Float64Array.from(A), d = new Float64Array(n), e = new Float64Array(n), refl = [], p = new Float64Array(n); // only the lower triangle of S is kept up to date
  for (let k = n - 1; k > 0; k--) { // row k loses all entries but the one beside the diagonal
    const v = S.slice(k * n, k * n + k), a = v[k - 1]; let g = 0; for (let j = 0; j < k; j++) g += v[j] * v[j]; d[k] = S[k * n + k]; if (g - a * a <= 1e-300) { e[k] = a; refl.push(null); continue; }
    g = a > 0 ? -Math.sqrt(g) : Math.sqrt(g); e[k] = g; v[k - 1] = a - g; const h = g * g - a * g; p.fill(0);
    for (let i = 0; i < k; i++) { const r = i * n, vi = v[i]; let s = S[r + i] * vi; for (let j = 0; j < i; j++) { s += S[r + j] * v[j]; p[j] += S[r + j] * vi; } p[i] += s; }
    let f = 0; for (let i = 0; i < k; i++) { p[i] /= h; f += p[i] * v[i]; } f /= 2 * h; for (let i = 0; i < k; i++) p[i] -= f * v[i];
    for (let i = 0; i < k; i++) { const r = i * n, vi = v[i], pi = p[i]; for (let j = 0; j <= i; j++) S[r + j] -= vi * p[j] + pi * v[j]; }
    refl.push([k, v, h]);
  }
  d[0] = S[0]; let lo = Infinity, hi = -Infinity, size = 0; for (let i = 0; i < n; i++) { const b = Math.abs(e[i]) + Math.abs(i + 1 < n ? e[i + 1] : 0); lo = Math.min(lo, d[i] - b); hi = Math.max(hi, d[i] + b); } size = Math.max(Math.abs(lo), Math.abs(hi));
  const e2 = e.map((x) => x * x), tiny = 1e-16 * size + 1e-300, below = (x) => { let c = 0, q = 1; for (let i = 0; i < n; i++) { q = d[i] - x - (i ? e2[i] / q : 0); if (Math.abs(q) < tiny) q = -tiny; if (q < 0) c++; } return c; };
  const L = new Float64Array(want).fill(lo), H = new Float64Array(want).fill(hi), values = [], vecs = [];
  for (let k = 0; k < want; k++) { let a = k ? Math.max(L[k], values[k - 1]) : L[k], b = H[k]; while (b - a > 2e-16 * size + 4e-16 * Math.abs(a)) { const m = (a + b) / 2; if (m <= a || m >= b) break; const c = below(m); if (c > k) b = m; else a = m; for (let j = k + 1; j < want; j++) if (c > j) H[j] = Math.min(H[j], m); else L[j] = Math.max(L[j], m); } values.push((a + b) / 2); }
  const u = new Float64Array(n), w = new Float64Array(n), z = new Float64Array(n), m = new Float64Array(n), swap = new Uint8Array(n), near = 1e-5 * Math.abs(values[want - 1]); let seed = 1;
  for (let k = 0; k < want; k++) {
    // T − λ = P L U with partial pivoting; u, w, z are the three diagonals of U
    const x = new Float64Array(n), l = values[k]; let q = d[0] - l, r = n > 1 ? e[1] : 0; for (let i = 0; i < n; i++) { seed = (seed * 16807) % 2147483647; x[i] = 0.5 + seed / 2147483647; }
    for (let i = 0; i < n - 1; i++) { const a = e[i + 1], b = d[i + 1] - l, c = i + 2 < n ? e[i + 2] : 0; if (Math.abs(a) > Math.abs(q)) { swap[i] = 1; m[i] = q / a; u[i] = a; w[i] = b; z[i] = c; q = r - m[i] * b; r = -m[i] * c; } else { swap[i] = 0; if (Math.abs(q) < tiny) q = tiny; m[i] = a / q; u[i] = q; w[i] = r; z[i] = 0; q = b - m[i] * r; r = c; } } u[n - 1] = Math.abs(q) < tiny ? tiny : q; w[n - 1] = z[n - 1] = 0;
    for (let it = 0; it < 3; it++) {
      if (it) for (let i = 0; i < n - 1; i++) { if (swap[i]) { const t = x[i]; x[i] = x[i + 1]; x[i + 1] = t - m[i] * x[i]; } else x[i + 1] -= m[i] * x[i]; }
      for (let i = n - 1; i >= 0; i--) x[i] = (x[i] - (i + 1 < n ? w[i] * x[i + 1] : 0) - (i + 2 < n ? z[i] * x[i + 2] : 0)) / u[i];
      let t = 0; for (let i = 0; i < n; i++) t = Math.max(t, Math.abs(x[i])); for (let i = 0; i < n; i++) x[i] /= t;
      for (let j = k - 1; j >= 0 && l - values[j] < near; j--) { let s = 0; for (let i = 0; i < n; i++) s += x[i] * vecs[j][i]; for (let i = 0; i < n; i++) x[i] -= s * vecs[j][i]; }
      t = 0; for (let i = 0; i < n; i++) t += x[i] * x[i]; t = 1 / Math.sqrt(t); for (let i = 0; i < n; i++) x[i] *= t;
    }
    vecs.push(x);
  }
  for (const x of vecs) for (let i = refl.length - 1; i >= 0; i--) { if (!refl[i]) continue; const [k, v, h] = refl[i]; let s = 0; for (let j = 0; j < k; j++) s += v[j] * x[j]; s /= h; for (let j = 0; j < k; j++) x[j] -= s * v[j]; }
  return { values, vecs };
}
/** K v = λ M v for symmetric K and positive definite M; vecs satisfy vᵀMv = 1. With `want`, only the lowest pairs. */
export function pencil(K, M, n, want = n) {
  const L = Float64Array.from(M), C = Float64Array.from(K);
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = L[i * n + j]; for (let k = 0; k < j; k++) s -= L[i * n + k] * L[j * n + k]; L[i * n + j] = i === j ? Math.sqrt(s) : s / L[j * n + j]; }
  const forward = (X) => { for (let i = 0; i < n; i++) { for (let k = 0; k < i; k++) { const f = L[i * n + k]; if (f) for (let c = 0; c < n; c++) X[i * n + c] -= f * X[k * n + c]; } const q = 1 / L[i * n + i]; for (let c = 0; c < n; c++) X[i * n + c] *= q; } };
  const flip = (X) => { for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const t = X[i * n + j]; X[i * n + j] = X[j * n + i]; X[j * n + i] = t; } };
  forward(C); flip(C); forward(C); const E = want < n ? lowEig(C, n, want) : symEig(C, n);
  for (const x of E.vecs) for (let i = n - 1; i >= 0; i--) { let s = x[i]; for (let k = i + 1; k < n; k++) s -= L[k * n + i] * x[k]; x[i] = s / L[i * n + i]; }
  return E;
}
const gaussMemo = new Map();
/** Gauss–Legendre points and weights on [−1, 1]. */
export function gauss(n) {
  if (gaussMemo.has(n)) return gaussMemo.get(n); const x = [], w = [];
  for (let i = 0; i < n; i++) { let z = Math.cos((PI * (i + 0.75)) / (n + 0.5)), d = 1; for (let it = 0; it < 60; it++) { let a = 1, b = z; for (let k = 1; k < n; k++) { const c = ((2 * k + 1) * z * b - k * a) / (k + 1); a = b; b = c; } d = (n * (z * b - a)) / (z * z - 1); const s = b / d; z -= s; if (Math.abs(s) < 1e-15) break; } x.push(z); w.push(2 / ((1 - z * z) * d * d)); }
  const r = { x, w }; gaussMemo.set(n, r); return r;
}
/** Bubble polynomials φ₁…φ_N on [−1, 1], zero at both ends, with ∫φ_a′φ_b′ = 1 or 0; φ_k has degree k + 1. */
export function bubbles(z, N) { const P = [1, z]; for (let k = 1; k <= N; k++) P.push(((2 * k + 1) * z * P[k] - k * P[k - 1]) / (k + 1)); const f = [], d = []; for (let k = 1; k <= N; k++) { const s = Math.sqrt((2 * k + 1) / 2); f.push((P[k + 1] - P[k - 1]) / (s * 2)); d.push(P[k] * s); } return { f, d }; }

/* ── a drum with four corners ── */
/** The bilinear map from [−1,1]² to the quadrilateral with corners P (anticlockwise from lower left). */
export const quadMap = (P) => (a, b) => { const w = [(1 - a) * (1 - b), (1 + a) * (1 - b), (1 + a) * (1 + b), (1 - a) * (1 + b)]; return [0, 1].map((k) => (w[0] * P[0][k] + w[1] * P[1][k] + w[2] * P[2][k] + w[3] * P[3][k]) / 4); };
/** Its inverse by Newton steps; null outside. */
export function quadInverse(P) {
  const c = [0, 1].map((k) => [(P[0][k] + P[1][k] + P[2][k] + P[3][k]) / 4, (-P[0][k] + P[1][k] + P[2][k] - P[3][k]) / 4, (-P[0][k] - P[1][k] + P[2][k] + P[3][k]) / 4, (P[0][k] - P[1][k] + P[2][k] - P[3][k]) / 4]);
  return (x, y) => { for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4]; if ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]) < 0) return null; }
    let a = 0, b = 0; for (let it = 0; it < 12; it++) { const fx = c[0][0] + c[0][1] * a + c[0][2] * b + c[0][3] * a * b - x, fy = c[1][0] + c[1][1] * a + c[1][2] * b + c[1][3] * a * b - y, xa = c[0][1] + c[0][3] * b, xb = c[0][2] + c[0][3] * a, ya = c[1][1] + c[1][3] * b, yb = c[1][2] + c[1][3] * a, D = xa * yb - xb * ya, da = (fx * yb - fy * xb) / D, db = (fy * xa - fx * ya) / D; a -= da; b -= db; if (Math.abs(da) + Math.abs(db) < 1e-9) break; }
    return [clamp(a, -1, 1), clamp(b, -1, 1)]; };
}
export const area = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + (p[0] * q[1] - q[0] * p[1]) / 2; }, 0);
/** Smallest of the four corner turns (twice a triangle area) ÷ the drum's area: positive for a convex shape. */
export const convexity = (P) => { const A = area(P); return Math.min(...P.map((p, i) => { const q = P[(i + 1) % 4], r = P[(i + 2) % 4]; return ((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0])) / A; })); };
/** Stiffness K and mass M of the N × Nb products φ_a(ξ)φ_b(η) on the quadrilateral, and the integral of each. Row a·Nb + b. */
export function quadMatrices(P, N, Nb = N) {
  const G = gauss(N + 6), Q = gauss(Nb + 6), q = G.x.length, qb = Q.x.length, B = G.x.map((z) => bubbles(z, N)), C = Q.x.map((z) => bubbles(z, Nb)), n = N * Nb, K = new Float64Array(n * n), Ms = new Float64Array(n * n), F = new Float64Array(n), g = [0, 1, 2, 3].map(() => new Float64Array(q * qb));
  for (let i = 0; i < q; i++) for (let j = 0; j < qb; j++) {
    const a = G.x[i], b = Q.x[j], d = (k) => [((1 - b) * (P[1][k] - P[0][k]) + (1 + b) * (P[2][k] - P[3][k])) / 4, ((1 - a) * (P[3][k] - P[0][k]) + (1 + a) * (P[2][k] - P[1][k])) / 4], [xa, xb] = d(0), [ya, yb] = d(1), J = xa * yb - xb * ya, w = G.w[i] * Q.w[j], z = i * qb + j;
    g[0][z] = (w * (xb * xb + yb * yb)) / J; g[1][z] = (-w * (xa * xb + ya * yb)) / J; g[2][z] = (w * (xa * xa + ya * ya)) / J; g[3][z] = w * J;
  }
  const t = [0, 1, 2, 3, 4].map(() => new Float64Array(qb));
  for (let a = 0; a < N; a++) {
    for (let b = 0; b < Nb; b++) { let s = 0; for (let i = 0; i < q; i++) for (let j = 0; j < qb; j++) s += g[3][i * qb + j] * B[i].f[a] * C[j].f[b]; F[a * Nb + b] = s; }
    for (let c = 0; c <= a; c++) {
      for (const x of t) x.fill(0);
      for (let i = 0; i < q; i++) { const f = B[i].f, d = B[i].d, dd = d[a] * d[c], df = d[a] * f[c], fd = f[a] * d[c], ff = f[a] * f[c]; for (let j = 0; j < qb; j++) { const z = i * qb + j; t[0][j] += dd * g[0][z]; t[1][j] += df * g[1][z]; t[2][j] += fd * g[1][z]; t[3][j] += ff * g[2][z]; t[4][j] += ff * g[3][z]; } }
      for (let b = 0; b < Nb; b++) for (let e = 0; e < Nb; e++) { let k = 0, m = 0; for (let j = 0; j < qb; j++) { const f = C[j].f, d = C[j].d; k += t[0][j] * f[b] * f[e] + t[1][j] * f[b] * d[e] + t[2][j] * d[b] * f[e] + t[3][j] * d[b] * d[e]; m += t[4][j] * f[b] * f[e]; } const r = a * Nb + b, s = c * Nb + e; K[r * n + s] = K[s * n + r] = k; Ms[r * n + s] = Ms[s * n + r] = m; }
    }
  }
  return { K, M: Ms, F, n, N };
}
/** Ritz modes of the quadrilateral drum. Values are bounds from above up to the quadrature of the stiffness. */
export function quadDrum(P, N = 12, want = N * N) { const m = quadMatrices(P, N), E = pencil(m.K, m.M, m.n, want); return { ...m, ...E, P, area: area(P) }; }
/** The four angles of a drum in degrees. */
export const angles = (P) => P.map((p, i) => { const a = P[(i + 3) % 4], b = P[(i + 1) % 4], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]]; return (Math.atan2(v[0] * u[1] - v[1] * u[0], u[0] * v[0] + u[1] * v[1]) * 180) / PI; });
/** Distances between the middles of opposite sides: along ξ, along η. */
export const spans = (P) => [[1, 2, 0, 3], [2, 3, 0, 1]].map(([a, b, c, d]) => Math.hypot(...[0, 1].map((k) => (P[a][k] + P[b][k] - P[c][k] - P[d][k]) / 2)));
/** Lowest modes of a drum of four corners with a basis fitted to its shape: the products φ_aφ_b with the least (a/length)² + (b/width)². One result for each size of the basis; vecs refer to the box N × Nb, row a·Nb + b. */
export function fittedDrum(P, sizes, want) {
  const L = spans(P), most = Math.max(...sizes), list = []; for (let a = 1; a <= 40; a++) for (let b = 1; b <= 40; b++) list.push([(a / L[0]) ** 2 + (b / L[1]) ** 2, a, b]); list.sort((x, y) => x[0] - y[0] || x[1] - y[1]); list.length = most;
  const N = Math.max(...list.map((q) => q[1])), Nb = Math.max(...list.map((q) => q[2])), all = quadMatrices(P, N, Nb), row = list.map(([, a, b]) => (a - 1) * Nb + b - 1);
  return sizes.map((n) => { const K = new Float64Array(n * n), M = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { K[i * n + j] = all.K[row[i] * all.n + row[j]]; M[i * n + j] = all.M[row[i] * all.n + row[j]]; } const E = pencil(K, M, n, want); return { values: E.values, vecs: E.vecs.map((v) => { const c = new Float64Array(all.n); for (let i = 0; i < n; i++) c[row[i]] = v[i]; return c; }), N, Nb }; });
}
/** Values of Σ c_ab φ_a(ξ)φ_b(η) on a grid of (m+1)² nodes, row i along ξ. */
export function onGrid(c, N, m, Nb = N) {
  const B = seq(-1, 1, m, (z) => bubbles(z, N).f), C = N === Nb ? B : seq(-1, 1, m, (z) => bubbles(z, Nb).f), U = new Float64Array((m + 1) ** 2), t = new Float64Array(Nb);
  for (let i = 0; i <= m; i++) { t.fill(0); for (let a = 0; a < N; a++) { const f = B[i][a]; for (let b = 0; b < Nb; b++) t[b] += f * c[a * Nb + b]; } for (let j = 0; j <= m; j++) { let s = 0; for (let b = 0; b < Nb; b++) s += t[b] * C[j][b]; U[i * (m + 1) + j] = i && j && i < m && j < m ? s : 0; } }
  return U;
}

/* ── 7.5 drums ── */
const group = (list) => { const out = []; list.forEach((x, i) => { const g = out.at(-1); if (g && Math.abs(x.lambda / g.lambda - 1) < 1e-9) { g.last = i + 1; g.modes.push(x); } else out.push({ lambda: x.lambda, first: i + 1, last: i + 1, modes: [x] }); }); return out; };
/** The groups of equal eigenvalues whose first index is at most top; both members of a pair are always kept. */
const early = (list, top) => group(list.sort((a, b) => a.lambda - b.lambda)).filter((g) => g.first <= top);
const squareList = () => { const l = []; for (let m = 1; m < 9; m++) for (let k = 1; k < 9; k++) l.push({ lambda: PI2 * (m * m + k * k), m, k }); return l.sort((a, b) => a.lambda - b.lambda || a.m - b.m); };
const triList = () => { const l = []; for (let m = 1; m < 8; m++) for (let k = m; k < 9; k++) for (const part of m === k ? [0] : [0, 1]) l.push({ lambda: ((16 * PI2) / 9) * (m * m + m * k + k * k), m, k, part }); return l; };
/** All Bessel functions J_0…J_top at one x, by downward recurrence. */
export function besselRow(x, top) { const out = new Float64Array(top + 1); if (x === 0) { out[0] = 1; return out; } let start = 2 * Math.ceil((Math.max(top, x) + 12 + 6 * Math.sqrt(Math.max(top, x))) / 2), a = 0, b = 1e-300, sum = 0; for (let k = start; k > 0; k--) { const c = (2 * k * b) / x - a; a = b; b = c; if (k - 1 <= top) out[k - 1] = b; if ((k - 1) % 2 === 0) sum += k === 1 ? b : 2 * b; if (Math.abs(b) > 1e250) { a /= 1e250; b /= 1e250; sum /= 1e250; for (let i = k - 1; i <= top; i++) out[i] /= 1e250; } } for (let i = 0; i <= top; i++) out[i] /= sum; return out; }
/** Every zero j_{m,k} < X of J_m, m ≥ 0, sorted: [{m, k, j}]. */
export function discZeros(X) {
  const top = Math.ceil(X), out = [], count = new Array(top + 1).fill(0), h = 0.2; let old = besselRow(h, top + 1);
  for (let x = 2 * h; x < X + h; x += h) { const now = besselRow(x, top + 1); for (let m = 0; m <= Math.min(top, x); m++) if (old[m] * now[m] < 0) { let j = x - (h * now[m]) / (now[m] - old[m]); for (let it = 0; it < 5; it++) { const r = besselRow(j, m + 1), s = r[m] / ((m / j) * r[m] - r[m + 1]); j -= s; if (Math.abs(s) < 1e-11) break; } count[m]++; if (j < X) out.push({ m, k: count[m], j }); } old = now; }
  return out.sort((a, b) => a.j - b.j);
}
const discList = () => discZeros(10.2).flatMap(({ m, k, j }) => (m ? [0, 1] : [0]).map((part) => ({ lambda: j * j, m, k, j, part })));
const lList = () => L_MODES.flatMap((q) => (q.pair ? [0, 1].map((part) => ({ lambda: PI2 * (q.pair[0] ** 2 + q.pair[1] ** 2), m: q.pair[part], k: q.pair[1 - part] })) : [q]));
export const OUTLINE = { square: [[0, 0], [1, 0], [1, 1], [0, 1]], triangle: [[0, 0], [1, 0], [0.5, S3 / 2]], L: [[-1, -1], [0, -1], [0, 0], [1, 0], [1, 1], [-1, 1]], disc: seq(0, 2 * PI, 96, (t) => [Math.cos(t), Math.sin(t)]) };
/** Mode of the equilateral triangle of side 1: the wave with vector k, folded by the six symmetries of a corner; part 0 or 1. */
export function triangleMode({ m, k, part }) {
  const z = (2 * PI) / S3, q = [(z * (m + 2 * k)) / S3, z * m], a1 = [0, 1], a2 = [S3 / 2, -0.5], flip = (p, a) => { const d = 2 * (p[0] * a[0] + p[1] * a[1]); return [p[0] - d * a[0], p[1] - d * a[1]]; };
  const s1 = flip(q, a1), s2 = flip(q, a2), s12 = flip(s1, a2), s21 = flip(s2, a1), W = [[q, 1], [s1, -1], [s2, -1], [s12, 1], [s21, 1], [flip(s12, a1), -1]];
  return (x, y) => { let s = 0; for (const [p, sign] of W) { const t = p[0] * x + p[1] * y; s += sign * (part ? Math.cos(t) : Math.sin(t)); } return s; };
}
/** Mode of the L: Fourier–Bessel functions about the inner corner, coefficients in the data file. */
export function lMode(q) {
  if (!q.c) return (x, y) => Math.sin(q.m * PI * x) * Math.sin(q.k * PI * y);
  const s = Math.sqrt(q.lambda), n = 480, R = Math.SQRT2, T = q.c.map((c, i) => { const nu = (2 * q.orders[i]) / 3, scale = c / besselJ(nu, s * R); return Float64Array.from(seq(0, 1, n, (t) => scale * besselJ(nu, s * R * t))); });
  return (x, y) => { const r = Math.min(1, Math.hypot(x, y) / R) * n, i = clamp(Math.floor(r), 1, n - 2), f = r - i, a = Math.atan2(y, x), th = a < -1e-12 ? a + 2 * PI : Math.max(0, a); let u = 0; const w0 = (-f * (f - 1) * (f - 2)) / 6, w1 = ((f + 1) * (f - 1) * (f - 2)) / 2, w2 = (-(f + 1) * f * (f - 2)) / 2, w3 = ((f + 1) * f * (f - 1)) / 6;
    for (let j = 0; j < T.length; j++) { const t = T[j]; u += (w0 * t[i - 1] + w1 * t[i] + w2 * t[i + 1] + w3 * t[i + 2]) * Math.sin((2 * q.orders[j] * th) / 3); } return u; }; // four-point interpolation in r
}
/** A drum: groups of eigenvalues, the modes as functions, and a node grid that follows its edges. */
export function drum(kind, top = 20) {
  if (kind === 'square') { const m = 120; return { kind, groups: early(squareList(), top), mode: (q) => (x, y) => Math.sin(q.m * PI * x) * Math.sin(q.k * PI * y), grid: { m, k: m, at: (i, j) => [i / m, j / m], inside: () => true, index: (x, y) => (x < 0 || y < 0 || x > 1 || y > 1 ? null : [x * m, y * m]) } }; }
  if (kind === 'triangle') { const m = 144; return { kind, groups: early(triList(), top), mode: triangleMode, grid: { m, k: m, at: (i, j) => [(i + j / 2) / m, (j * S3) / 2 / m], inside: (i, j) => i + j <= m, tri: true, index: (x, y) => { const j = (2 * y) / S3, i = x - j / 2; return i < 0 || j < 0 || i + j > 1 ? null : [i * m, j * m]; } } }; }
  if (kind === 'L') { const m = 160, half = m / 2; return { kind, groups: early(lList(), top), mode: lMode, grid: { m, k: m, at: (i, j) => [i / half - 1, j / half - 1], inside: (i, j) => i <= half || j >= half, index: (x, y) => (Math.abs(x) > 1 || Math.abs(y) > 1 || (x > 0 && y < 0) ? null : [(x + 1) * half, (y + 1) * half]) } }; }
  const m = 90, k = 144; return { kind, groups: early(discList(), top), mode: (q) => { const T = seq(0, q.j, 400, (x) => besselJ(q.m, x)); return (x, y) => { const r = clamp(Math.hypot(x, y), 0, 1) * 400, i = Math.min(399, Math.floor(r)), a = q.m * Math.atan2(y, x); return (T[i] + (T[i + 1] - T[i]) * (r - i)) * (q.part ? Math.sin(a) : Math.cos(a)); }; }, grid: { m, k, wrap: true, at: (i, j) => [(i / m) * Math.cos((2 * PI * j) / k), (i / m) * Math.sin((2 * PI * j) / k)], inside: () => true, index: (x, y) => { const r = Math.hypot(x, y), a = Math.atan2(y, x); return r > 1 ? null : [r * m, ((a < 0 ? a + 2 * PI : a) * k) / (2 * PI)]; } } };
}
export function quadGrid(P, m = 96) { const f = quadMap(P), back = quadInverse(P); return { m, k: m, at: (i, j) => f((2 * i) / m - 1, (2 * j) / m - 1), inside: () => true, index: (x, y) => { const q = back(x, y); return q && [((q[0] + 1) * m) / 2, ((q[1] + 1) * m) / 2]; } }; }
/** Values on the nodes of a grid, largest size 1; edge nodes exactly 0. */
export function sample(grid, f) { const { m, k } = grid, U = new Float64Array((m + 1) * (k + 1)).fill(NaN); let most = 0; for (let i = 0; i <= m; i++) for (let j = 0; j <= k; j++) if (grid.inside(i, j)) { const u = f(...grid.at(i, j)); U[i * (k + 1) + j] = u; if (Math.abs(u) > most) most = Math.abs(u); } for (let i = 0; i < U.length; i++) U[i] /= most; return U; }
/** Nodal domains: connected sets of nodes with one sign. Neighbours are joined along grid lines only, so parts that meet in a point stay apart; crumbs of a few nodes with tiny values are not counted. */
export function domains(grid, U, zero = 1e-7) {
  const { m, k } = grid, w = k + 1, label = new Int32Array(U.length), out = [], stack = new Int32Array(U.length), sign = (x) => (x > zero ? 1 : x < -zero ? -1 : 0), last = grid.wrap ? k - 1 : k;
  for (let s = 0; s < U.length; s++) {
    const g = sign(U[s]); if (!g || label[s] || s % w > last) continue; const id = out.length + 1, d = { id, sign: g, size: 0, top: 0, node: s }; let n = 0; stack[n++] = s; label[s] = id;
    while (n) { const c = stack[--n], i = Math.floor(c / w), j = c % w; d.size++; if (Math.abs(U[c]) > d.top) { d.top = Math.abs(U[c]); d.node = c; } const go = (q) => { if (!label[q] && sign(U[q]) === g) { label[q] = id; stack[n++] = q; } }; if (i) go(c - w); if (i < m) go(c + w); if (j) go(c - 1); else if (grid.wrap) go(c + k - 1); if (j < last) go(c + 1); else if (grid.wrap) go(c - k + 1); }
    if (grid.wrap) for (let i = 1; i <= m; i++) label[i * w + k] = label[i * w]; out.push(d);
  }
  const keep = out.filter((d) => d.size > 5 || d.top > 0.02); return { count: keep.length, list: keep, label, total: out.length };
}
/** Area that belongs to each node of a drum of four corners. */
export function nodeAreas(P, m) { const f = quadMap(P), A = new Float64Array((m + 1) ** 2), e = 1e-3; for (let i = 0; i <= m; i++) for (let j = 0; j <= m; j++) { const a = (2 * i) / m - 1, b = (2 * j) / m - 1, p = f(a + e, b), q = f(a - e, b), r = f(a, b + e), s = f(a, b - e); A[i * (m + 1) + j] = ((((p[0] - q[0]) * (r[1] - s[1]) - (p[1] - q[1]) * (r[0] - s[0])) / (4 * e * e)) * 4) / (m * m); } return A; }
/** Removes false crumbs from a computed mode. By Faber–Krahn (7.11) every true piece of a mode with eigenvalue λ has at least the area π j₀₁²/λ, so a piece with less than half of that is an error of the computation: its nodes take the sign of the nearest true piece. */
export function tidy(grid, U, areas, lambda) {
  const F = domains(grid, U), size = new Float64Array(F.total + 1), least = (0.5 * PI * J01 ** 2) / lambda; for (let i = 0; i < U.length; i++) size[F.label[i]] += areas[i]; let false_ = 0; for (let i = 1; i < size.length; i++) if (size[i] < least) false_++; if (!false_) return { U, F };
  const w = grid.k + 1, V = U.slice(), sign = new Int8Array(U.length), line = []; for (let i = 0; i < U.length; i++) if (F.label[i] && size[F.label[i]] >= least) { sign[i] = U[i] > 0 ? 1 : -1; line.push(i); }
  for (let h = 0; h < line.length; h++) { const c = line[h], i = Math.floor(c / w), j = c % w, go = (q) => { if (F.label[q] && !sign[q]) { sign[q] = sign[c]; V[q] = sign[c] * Math.max(1e-6, Math.abs(U[q])); line.push(q); } }; if (i) go(c - w); if (i < grid.m) go(c + w); if (j) go(c - 1); if (j < grid.k) go(c + 1); }
  return { U: V, F: domains(grid, V) };
}
/** For corners on the 0.01 grid: the squared sides [a², b²] in units of 10⁻⁴ if the drum is exactly a rectangle, else null. */
export function rectangle(P) { const q = P.map((p) => p.map((x) => Math.round(100 * x))), a = [0, 1].map((k) => q[1][k] - q[0][k]), b = [0, 1].map((k) => q[3][k] - q[0][k]); return [0, 1].every((k) => q[2][k] - q[3][k] === a[k]) && a[0] * b[0] + a[1] * b[1] === 0 ? [a[0] ** 2 + a[1] ** 2, b[0] ** 2 + b[1] ** 2] : null; }
/** Allowed drums: angles from 45° to 140°, and not too thin; within these the first 20 values are right to better than 1%. */
export const allowed = (P) => { const g = angles(P); return area(P) > 0.1 && Math.min(...g) >= 45 && Math.max(...g) <= 140 && area(P) / Math.max(...spans(P)) ** 2 > 0.36; };
/** The first 20 places of a drum of four corners, grouped, with counts and what is not sure about them. rough: a quick version while a corner moves.
 *  g.error: how much the value still fell when the basis grew from 104 to 150 functions; g.unsure: the count changes with the basis or with a change of 0.3%; g.close: this place and the one before cannot be told apart. */
export function ownDrum(P, rough = false) {
  const m = rough ? 48 : 72, grid = quadGrid(P, m), sides = rectangle(P), groups = [], degrees = rough ? [0, 45, 90, 135] : seq(0, 175, 35, (t) => Math.round(t));
  if (sides) {
    const [A, B] = sides, list = []; for (let a = 1; a < 24; a++) for (let b = 1; b < 24; b++) list.push([a * a * B + b * b * A, a, b]); list.sort((x, y) => x[0] - y[0] || x[1] - y[1]); // whole numbers, so equality is exact
    list.forEach(([key, a, b], i) => { const g = groups.at(-1); if (g?.key === key) { g.last = i + 1; g.U.push([a, b]); } else if (i < 20) groups.push({ key, lambda: (PI2 * 1e4 * key) / (A * B), first: i + 1, last: i + 1, U: [[a, b]], error: 0 }); else groups.push({ key: -1 }); }); while (groups.at(-1).key === -1) groups.pop();
    for (const g of groups) { const pair = g.U; g.U = pair.map(([a, b]) => { const s = seq(0, m, m, (i) => (i % m ? Math.sin((a * PI * i) / m) : 0)), t = seq(0, m, m, (i) => (i % m ? Math.sin((b * PI * i) / m) : 0)), U = new Float64Array((m + 1) ** 2); s.forEach((x, i) => t.forEach((y, j) => { U[i * (m + 1) + j] = Math.abs(x * y) < 1e-12 ? 0 : x * y; })); return U; }); if (pair.length === 1) g.lo = g.hi = pair[0][0] * pair[0][1]; else { const W = new Float64Array(g.U[0].length), c = degrees.map((t) => { const p = COS(t), q = COS(t - 90); for (let i = 0; i < W.length; i++) W[i] = p * g.U[0][i] + q * g.U[1][i]; return domains(grid, W).count; }); g.lo = Math.min(...c); g.hi = Math.max(...c); } }
    return { grid, groups, exact: true, rough };
  }
  const areas = nodeAreas(P, m), D = fittedDrum(P, rough ? [70] : [104, 150], 21), E = D.at(-1), low = D[0], unit = (U) => { let t = 0; for (const x of U) t = Math.max(t, Math.abs(x)); for (let i = 0; i < U.length; i++) U[i] /= t; return U; }, nodes = (d, n) => unit(onGrid(d.vecs[n], d.N, m, d.Nb)); let first = null;
  for (let n = 0; n < 20; n++) {
    const lambda = E.values[n], raw = nodes(E, n), T = tidy(grid, raw, areas, lambda), g = { lambda, first: n + 1, last: n + 1, U: [T.U], lo: T.F.count, hi: T.F.count, error: rough ? 0 : low.values[n] / lambda - 1 }; first ??= T.U;
    if (!rough) { const c = [T.F.count, tidy(grid, nodes(low, n), areas, lambda).F.count, ...[-0.003, 0.003].map((s) => tidy(grid, raw.map((x, i) => x + s * Math.abs(first[i])), areas, lambda).F.count)]; g.lo = Math.min(...c); g.hi = Math.max(...c); g.unsure = g.lo !== g.hi; if (n) g.close = lambda - E.values[n - 1] < Math.max(g.error, groups[n - 1].error) * lambda; }
    groups.push(g);
  }
  return { grid, groups, exact: false, rough };
}
/** Zero lines of the grid function as short segments in x, y. */
export function zeroLines(grid, U, level = 0) {
  const { m, k } = grid, w = k + 1, out = [], cut = (a, b, u, z) => { const t = u / (u - z); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  for (let i = 0; i < m; i++) for (let j = 0; j < k; j++) for (const T of [[[i, j], [i + 1, j], [i, j + 1]], [[i + 1, j + 1], [i, j + 1], [i + 1, j]]]) { const u = T.map(([a, b]) => U[a * w + b] - level); if (u.some((x) => !Number.isFinite(x))) continue; const s = u.map((x) => (x > 1e-9 ? 1 : x < -1e-9 ? -1 : 0)), z = []; for (let e = 0; e < 3; e++) { const f = (e + 1) % 3; if (s[e] === 0) z.push(grid.at(...T[e])); else if (s[e] * s[f] < 0) z.push(cut(grid.at(...T[e]), grid.at(...T[f]), u[e], u[f])); } if (z.length === 2 && (s.some((x) => x > 0) || s.some((x) => x < 0))) out.push(z); }
  return out;
}
/** Smallest and largest count over all mixtures of a repeated eigenvalue, whole degrees. */
export function scan(D, g) { const f = g.modes.map((q) => sample(D.grid, D.mode(q))); let lo = 1e9, hi = 0; const U = new Float64Array(f[0].length), all = []; for (let t = 0; t < 180; t++) { const c = COS(t), s = COS(t - 90); for (let i = 0; i < U.length; i++) U[i] = c * f[0][i] + s * f[1][i]; const n = domains(D.grid, U).count; all.push(n); lo = Math.min(lo, n); hi = Math.max(hi, n); } return { lo, hi, all }; }
/** Cosine of whole degrees, exact where it is 0, ±1 and equal to the sine at 45°. */
export const COS = (deg) => { const d = ((deg % 360) + 360) % 360; return d === 90 || d === 270 ? 0 : d > 180 ? COS(360 - d) : d > 90 ? -COS(180 - d) : d === 45 ? Math.SQRT1_2 : Math.cos((d * PI) / 180); };
/** First two modes of the triangle and their ratio (Bérard & Helffer). */
export const triPhi1 = (x, y) => -8 * Math.sin((2 * PI * y) / S3) * Math.sin(PI * (x + y / S3)) * Math.sin(PI * (x - y / S3));
export const triRatio = (x, y) => 2 * Math.cos((2 * PI * x) / 3) * (Math.cos((2 * PI * x) / 3) + Math.cos((2 * PI * y) / S3)) - 1;
/** Pieces of the string sin 2πx + a sin πx on (0, 1). */
export const stringPieces = (a) => (Math.abs(a) < 2 ? 2 : 1);

/** Rectangle of sides r and 1 with r = tick + √2/1000, so that r² is irrational and no eigenvalue repeats. The first n modes: [m, k]. */
export function rectangleModes(r, n) { let L = (4 * n) / (PI * r) + 8 * Math.sqrt(n / r) + 20, l = []; for (;;) { l = []; for (let m = 1; (m * m) / (r * r) + 1 <= L; m++) for (let k = 1; (m * m) / (r * r) + k * k <= L; k++) l.push([m, k, (m * m) / (r * r) + k * k]); if (l.length >= n) break; L *= 1.2; } return l.sort((a, b) => a[2] - b[2]).slice(0, n); }
/** [{n, pieces, m, k}] by first index; a disc mode with m ≥ 1 takes two places. */
export const rectangleCounts = (r, n) => rectangleModes(r, n).map(([m, k], i) => ({ n: i + 1, pieces: m * k, m, k }));
export function discCounts(n) { const out = []; let i = 1; for (const { m, k, j } of discZeros(2 * Math.sqrt(n) + 6)) { if (i > n) break; out.push({ n: i, pieces: m ? 2 * m * k : k, m, k, j }); i += m ? 2 : 1; } return out; }

/* ── 7.6 ── */
export const PEGS = [-0.5, 0, 0.5];
/** Bubble coefficients of the polynomial of degree 4 that is 1 at peg a, 0 at the other two and at both ends. */
const cardinal = (() => { const A = PEGS.map((z) => bubbles(z, 3).f), out = []; for (let a = 0; a < 3; a++) { const M = A.map((r, i) => [...r, i === a ? 1 : 0]); for (let c = 0; c < 3; c++) { let p = c; for (let r = c; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]; } } out.push(M.map((r, i) => r[3] / r[i])); } return out; })();
/** Coefficients in the N² bubble space of the sheet with heights h (row a·3 + b: peg a along ξ, b along η). */
export function sheet(h, N) { const c = new Float64Array(N * N); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c[i * N + j] += h[a * 3 + b] * cardinal[a][i] * cardinal[b][j]; return c; }
export const form = (A, x, y, n) => { let s = 0; for (let i = 0; i < n; i++) if (x[i]) { let t = 0; for (let j = 0; j < n; j++) if (y[j]) t += A[i * n + j] * y[j]; s += x[i] * t; } return s; };
/** Rayleigh quotient of the sheet h lifted by the constant c, and the share of ∫w² in each true mode (for c = 0). */
export function quotient(D, h, lift = 0) {
  const c = sheet(h, D.N), top = form(D.K, c, c, D.n), mass = form(D.M, c, c, D.n); let vol = 0; for (let i = 0; i < D.n; i++) vol += c[i] * D.F[i]; const bottom = mass + 2 * lift * vol + lift * lift * D.area;
  const Mc = new Float64Array(D.n); for (let i = 0; i < D.n; i++) if (c[i]) for (let j = 0; j < D.n; j++) Mc[j] += c[i] * D.M[i * D.n + j];
  return { c, R: bottom > 0 ? top / bottom : NaN, top, bottom, share: D.vecs.map((v) => { let s = 0; for (let i = 0; i < D.n; i++) s += v[i] * Mc[i]; return mass > 0 ? (s * s) / mass : 0; }) };
}
/** The 9 × 9 matrices of the peg space. */
export function pegSpace(D) { const E = Array.from({ length: 9 }, (_, i) => sheet(Array.from({ length: 9 }, (_, j) => +(i === j)), D.N)), K = new Float64Array(81), M = new Float64Array(81); for (let i = 0; i < 9; i++) for (let j = 0; j <= i; j++) { K[i * 9 + j] = K[j * 9 + i] = form(D.K, E[i], E[j], D.n); M[i * 9 + j] = M[j * 9 + i] = form(D.M, E[i], E[j], D.n); } return { K, M }; }
const unit = (h) => { const m = h.reduce((a, x) => (Math.abs(x) > Math.abs(a) ? x : a), 0); return m ? Array.from(h, (x) => x / Math.abs(m)) : h; };
/** One step downhill: the best sheet in the plane of h and the direction in which its quotient falls fastest. */
export function downhill(S, h) {
  const { K, M } = S, row = (A, x) => Array.from({ length: 9 }, (_, i) => { let s = 0; for (let j = 0; j < 9; j++) s += A[i * 9 + j] * x[j]; return s; }), Kh = row(K, h), Mh = row(M, h), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), R = dot(h, Kh) / dot(h, Mh), g = Kh.map((x, i) => x - R * Mh[i]); if (Math.sqrt(dot(g, g)) < 1e-10 * R * Math.sqrt(dot(Mh, Mh))) return Array.from(h);
  const Kg = row(K, g), Mg = row(M, g), a = dot(h, Kh), b = dot(h, Kg), c = dot(g, Kg), p = dot(h, Mh), q = dot(h, Mg), r = dot(g, Mg), E = pencil([a, b, b, c], [p, q, q, r], 2), v = E.vecs[0], out = h.map((x, i) => v[0] * x + v[1] * g[i]), sign = dot(out, h) < 0 ? -1 : 1; return unit(out.map((x) => sign * x));
}
export const bestPegs = (S, h) => { const E = pencil(S.K, S.M, 9), v = Array.from(E.vecs[0]), s = v.reduce((a, x, i) => a + x * h[i], 0) < 0 || (h.every((x) => !x) && v[4] < 0) ? -1 : 1; return unit(v.map((x) => s * x)); };

/** A smooth hump on [0,1]: x(1−x)(1 + s(x−½)), highest at p, scaled to height 1; |p − ½| ≤ 0.2 keeps it positive. */
export function hump(p) { const s = -(1 - 2 * p) / ((1 - 2 * p) * (p - 0.5) + p * (1 - p)), f = (x) => x * (1 - x) * (1 + s * (x - 0.5)), top = f(p); return { s, f: (x) => f(x) / top, d: (x) => ((1 - 2 * x) * (1 + s * (x - 0.5)) + x * (1 - x) * s) / top }; }
/** Two sheets on the unit square, products of humps with tops at A and B: the plane they span. */
export function plane(A, B) {
  const G = gauss(8), x = G.x.map((z) => (z + 1) / 2), w = G.w.map((z) => z / 2), H = [A, B].map((P) => P.map(hump)), I = (f) => x.reduce((s, z, i) => s + w[i] * f(z), 0), G2 = gauss(24), first = (h) => G2.x.reduce((s, z, i) => s + (G2.w[i] / 2) * h.f((z + 1) / 2) * Math.sin((PI * (z + 1)) / 2), 0);
  const K = [], M = []; for (const a of H) for (const b of H) { const m = [0, 1].map((k) => I((z) => a[k].f(z) * b[k].f(z))), d = [0, 1].map((k) => I((z) => a[k].d(z) * b[k].d(z))); M.push(m[0] * m[1]); K.push(d[0] * m[1] + m[0] * d[1]); }
  const n = [Math.sqrt(M[0]), Math.sqrt(M[3])], sc = [n[0] * n[0], n[0] * n[1], n[0] * n[1], n[1] * n[1]], k = K.map((x, i) => x / sc[i]), m = M.map((x, i) => x / sc[i]), one = H.map((h, i) => (first(h[0]) * first(h[1])) / n[i]);
  const det = m[0] * m[3] - m[1] * m[2], same = det < 1e-9, R = (t) => { const c = Math.cos(t), s = Math.sin(t); return (k[0] * c * c + 2 * k[1] * c * s + k[3] * s * s) / (m[0] * c * c + 2 * m[1] * c * s + m[3] * s * s); }, free = ((Math.atan2(one[0], -one[1]) % PI) + PI) % PI;
  const E = same ? null : pencil(k, m, 2); return { R, same, free, low: E?.values[0], high: E?.values[1], tHigh: E && ((Math.atan2(E.vecs[1][1], E.vecs[1][0]) % PI) + PI) % PI, value: (t, x, y) => (Math.cos(t) * H[0][0].f(x) * H[0][1].f(y)) / n[0] + (Math.sin(t) * H[1][0].f(x) * H[1][1].f(y)) / n[1] };
}

/* ── 7.7 ── */
/** Triangle mesh of the unit square or of the L of three unit squares, n cells per unit side, every cell cut by its rising diagonal. crowd: nodes at distance d (largest coordinate) from the inner corner move to d². */
export function mesh(kind, n, crowd = false) {
  const L = kind === 'L', w = L ? 2 * n : n, id = new Int32Array((w + 1) ** 2).fill(-1), X = [], Y = [], free = [], T = [], inside = (i, j) => !L || i <= n || j >= n, edge = (i, j) => i === 0 || j === 0 || i === w || j === w || (L && ((i === n && j <= n) || (j === n && i >= n)));
  let u = 0; for (let i = 0; i <= w; i++) for (let j = 0; j <= w; j++) if (inside(i, j)) { let x = L ? i / n - 1 : i / n, y = L ? j / n - 1 : j / n; if (L && crowd) { const d = Math.max(Math.abs(x), Math.abs(y)); x *= d; y *= d; } id[i * (w + 1) + j] = X.length; X.push(x); Y.push(y); free.push(edge(i, j) ? -1 : u++); }
  for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) { if (L && i >= n && j < n) continue; const a = id[i * (w + 1) + j], b = id[(i + 1) * (w + 1) + j], c = id[(i + 1) * (w + 1) + j + 1], d = id[i * (w + 1) + j + 1]; T.push([a, b, c], [a, c, d]); }
  let h = 0; for (const t of T) for (let k = 0; k < 3; k++) h = Math.max(h, Math.hypot(X[t[k]] - X[t[(k + 1) % 3]], Y[t[k]] - Y[t[(k + 1) % 3]])); return { X, Y, T, free, unknowns: u, h, kind, n };
}
/** Element matrices: [i, j, k_ij, m_ij] for linear elements ('P1'), the same with the mass put on the nodes ('lumped'). */
export function assemble(G, lumped = false) {
  const I = [], J = [], K = [], M = []; for (const t of G.T) { const x = t.map((q) => G.X[q]), y = t.map((q) => G.Y[q]), A = Math.abs((x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])) / 2, b = [y[1] - y[2], y[2] - y[0], y[0] - y[1]], c = [x[2] - x[1], x[0] - x[2], x[1] - x[0]]; for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) { const i = G.free[t[p]], j = G.free[t[q]]; if (i < 0 || j < 0) continue; I.push(i); J.push(j); K.push((b[p] * b[q] + c[p] * c[q]) / (4 * A)); M.push(lumped ? (p === q ? A / 3 : 0) : (A / 12) * (p === q ? 2 : 1)); } }
  return { I, J, K, M, n: G.unknowns };
}
/** Least eigenvalue and its vector by inverse iteration with a banded Cholesky factor. */
export function lowest({ I, J, K, M, n }, rounds = 60) {
  let b = 0; for (let e = 0; e < I.length; e++) b = Math.max(b, I[e] - J[e]); const w = b + 1, A = new Float64Array(n * w); for (let e = 0; e < I.length; e++) if (I[e] >= J[e]) A[I[e] * w + J[e] - I[e] + b] += K[e]; // row i holds columns i−b … i
  for (let i = 0; i < n; i++) for (let j = Math.max(0, i - b); j <= i; j++) { let s = A[i * w + j - i + b]; for (let k = Math.max(0, i - b), p = i * w + k - i + b, q = j * w + k - j + b; k < j; k++, p++, q++) if (k >= j - b) s -= A[p] * A[q]; A[i * w + j - i + b] = i === j ? Math.sqrt(s) : s / A[j * w + b]; }
  let x = new Float64Array(n).fill(1), lam = 0; for (let r = 0; r < rounds; r++) { const f = new Float64Array(n); for (let e = 0; e < I.length; e++) f[I[e]] += M[e] * x[J[e]]; let xm = 0; for (let i = 0; i < n; i++) xm += f[i] * x[i]; const y = f.slice(); for (let i = 0; i < n; i++) { let s = y[i]; for (let k = Math.max(0, i - b); k < i; k++) s -= A[i * w + k - i + b] * y[k]; y[i] = s / A[i * w + b]; } for (let i = n - 1; i >= 0; i--) { y[i] /= A[i * w + b]; const s = y[i]; for (let k = Math.max(0, i - b); k < i; k++) y[k] -= A[i * w + k - i + b] * s; }
    let My = 0, Ky = 0; for (let i = 0; i < n; i++) Ky += y[i] * f[i]; const g = new Float64Array(n); for (let e = 0; e < I.length; e++) g[I[e]] += M[e] * y[J[e]]; for (let i = 0; i < n; i++) My += y[i] * g[i]; const next = Ky / My, q = 1 / Math.sqrt(My); x = y.map((z) => z * q); const done = Math.abs(next - lam) < 1e-13 * next; lam = next; if (done) break; }
  return { lambda: lam, x };
}
/** Ritz values on the unit square for the functions φ_a(x)φ_b(y) in the list [[a, b], …]. */
export function ritzSquare(list) { const n = list.length, N = Math.max(...list.flat()), D = squareMatrices(N), K = new Float64Array(n * n), M = new Float64Array(n * n); list.forEach(([a, b], i) => list.forEach(([c, d], j) => { M[i * n + j] = D.m[a - 1][c - 1] * D.m[b - 1][d - 1]; K[i * n + j] = +(a === c) * 2 * D.m[b - 1][d - 1] + D.m[a - 1][c - 1] * +(b === d) * 2; })); return pencil(K, M, n); }
const lineMemo = new Map();
/** ∫φ_aφ_b over [0,1] for bubbles stretched to that interval; ∫φ_a′φ_b′ is 2 or 0. */
function squareMatrices(N) { if (!lineMemo.has(N)) { const G = gauss(N + 3), B = G.x.map((z) => bubbles(z, N).f); lineMemo.set(N, { m: Array.from({ length: N }, (_, a) => Array.from({ length: N }, (_, b) => G.x.reduce((s, _x, i) => s + (G.w[i] / 2) * B[i][a] * B[i][b], 0))) }); } return lineMemo.get(N); }
export const DEGREES = (() => { const l = []; for (let s = 2; s <= 8; s++) for (let a = 1; a < s; a++) l.push([a, s - a]); return l; })(); // 28 functions by total degree

/* ── 7.8 ── */
/** ∫ over cell i of c cells of √2 sin mπx, for m = 1…K. */
export const cellSines = (c, K) => Array.from({ length: K }, (_, m) => Float64Array.from({ length: c }, (_, i) => (Math.SQRT2 * (Math.cos(((m + 1) * PI * i) / c) - Math.cos(((m + 1) * PI * (i + 1)) / c))) / ((m + 1) * PI)));
/** Coefficients d_mk of a function that is constant on each of c × c cells: exact. */
export function cellCoefficients(F, c, S) { const K = S.length, T = new Float64Array(K * c), D = new Float64Array(K * K); for (let m = 0; m < K; m++) for (let i = 0; i < c; i++) { const s = S[m][i]; for (let j = 0; j < c; j++) T[m * c + j] += s * F[i * c + j]; } for (let m = 0; m < K; m++) for (let k = 0; k < K; k++) { let s = 0; for (let j = 0; j < c; j++) s += T[m * c + j] * S[k][j]; D[m * K + k] = s; } return D; }
/** Partial sum with m, k ≤ top on g × g points at the middles of equal cells. */
export function partialSum(D, K, top, g) { const B = Array.from({ length: top }, (_, m) => Float64Array.from({ length: g }, (_, i) => Math.SQRT2 * Math.sin((m + 1) * PI * ((i + 0.5) / g)))), T = new Float64Array(top * g), U = new Float64Array(g * g); for (let m = 0; m < top; m++) for (let k = 0; k < top; k++) { const d = D[m * K + k]; if (d) for (let j = 0; j < g; j++) T[m * g + j] += d * B[k][j]; } for (let m = 0; m < top; m++) for (let i = 0; i < g; i++) { const b = B[m][i]; for (let j = 0; j < g; j++) U[i * g + j] += b * T[m * g + j]; } return U; }
/** Sum of the sine series of the constant 1 on (0, 1), waves up to K. */
export function flatSum(K, x) { let s = 0; for (let m = 1; m <= K; m += 2) s += Math.sin(m * PI * x) / m; return (4 / PI) * s; }
export function sineIntegral(x) { const n = Math.max(20, Math.ceil(x * 6)) * 2, h = x / n; let s = 1 + (x ? Math.sin(x) / x : 1); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * (Math.sin(i * h) / (i * h)); return x ? (s * h) / 3 : 0; }
export const GIBBS = (2 / PI) * sineIntegral(PI);
