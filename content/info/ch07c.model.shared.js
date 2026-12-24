// Computation for INFO 7.7 (Lloyd–Max), 7.8 (k-means for a Gaussian plane) and 7.9 (transform coding). No drawing here.
export const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
/** A small seeded generator of numbers in [0, 1), and normal deviates from it. */
export const random = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export const db = (x) => 10 * Math.log10(x);

/* ── the normal law ── */
const ROOT = Math.sqrt(2 * Math.PI);
export const phi = (z) => Math.exp((-z * z) / 2) / ROOT;
/** Standard normal distribution function: series near 0, continued fraction in the tails; about 15 digits. */
export function Phi(z) {
  const a = Math.abs(z); if (a > 38) return z > 0 ? 1 : 0;
  if (a < 3) { let term = a, s = a; for (let k = 3; term > 1e-17 * s && k < 200; k += 2) { term *= (a * a) / k; s += term; } const p = phi(a) * s; return z < 0 ? 0.5 - p : 0.5 + p; }
  let f = 0; for (let k = a < 5 ? 60 : 24; k >= 1; k--) f = k / (a + f); const q = phi(a) / (a + f); return z < 0 ? q : 1 - q;
}

/* ── 7.7: densities on the line. cum(x) = [mass, first moment, second moment] to the left of x, exact ── */
export function mixture(parts) {
  return { f: (x) => parts.reduce((s, [w, m, d]) => s + (w * phi((x - m) / d)) / d, 0), lo: -Infinity, hi: Infinity,
    cum(x) { let a = 0, b = 0, c = 0; for (const [w, m, d] of parts) { if (x === Infinity) { a += w; b += w * m; c += w * (m * m + d * d); continue; } if (x === -Infinity) continue; const z = (x - m) / d, P = Phi(z), p = phi(z); a += w * P; b += w * (m * P - d * p); c += w * (m * m * P - 2 * m * d * p + d * d * (P - z * p)); } return [a, b, c]; } };
}
/** Two-sided exponential law with variance 1. */
export function laplace() {
  const k = Math.SQRT2, left = (x) => { const e = Math.exp(k * x) / 2; return [e, e * (x - 1 / k), e * (x * x - (2 * x) / k + 2 / (k * k))]; };
  return { f: (x) => (k / 2) * Math.exp(-k * Math.abs(x)), lo: -Infinity, hi: Infinity, cum(x) { if (x === -Infinity) return [0, 0, 0]; if (x === Infinity) return [1, 0, 1]; if (x <= 0) return left(x); const [a, b, c] = left(-x); return [1 - a, b, 1 - c]; } };
}
/** A drawn density: straight lines between heights at equally spaced places, scaled to mass 1. */
export function drawn(heights, lo, hi) {
  const n = heights.length - 1, h = (hi - lo) / n, at = (i) => lo + i * h, area = heights.reduce((s, y, i) => s + (i && i < n ? y : y / 2), 0) * h, y = heights.map((q) => q / area);
  // On one piece f = p + q·x. Integrals from the left end a to x:
  const piece = (i, x) => { const a = at(i), q = (y[i + 1] - y[i]) / h, p = y[i] - q * a, d = (k) => (x ** k - a ** k) / k; return [p * d(1) + q * d(2), p * d(2) + q * d(3), p * d(3) + q * d(4)]; }, sums = [[0, 0, 0]];
  for (let i = 0; i < n; i++) { const e = piece(i, at(i + 1)); sums.push(sums[i].map((s, k) => s + e[k])); }
  return { f(x) { if (x < lo || x > hi) return 0; const i = Math.min(n - 1, Math.floor((x - lo) / h)), u = (x - at(i)) / h; return y[i] * (1 - u) + y[i + 1] * u; }, lo, hi,
    cum(x) { if (x <= lo) return [0, 0, 0]; if (x >= hi) return sums[n]; const i = Math.min(n - 1, Math.floor((x - lo) / h)), e = piece(i, x); return sums[i].map((s, k) => s + e[k]); } };
}
const EMPTY = 1e-13;
/** Thresholds halfway between neighbouring levels. */
export const midpoints = (y) => y.slice(1).map((b, i) => (y[i] + b) / 2);
/** [mass, mean, second moment] of each cell between the thresholds; mean = null for a cell without mass. */
export function cells(P, t) { const c = [P.cum(-Infinity), ...t.map(P.cum), P.cum(Infinity)]; return c.slice(1).map((e, i) => { const m = Math.max(0, e[0] - c[i][0]); return [m, m > EMPTY ? (e[1] - c[i][1]) / m : null, e[2] - c[i][2]]; }); }
/** Mean squared error of levels y used on the cells cut at t. */
export const errorOf = (P, y, t = midpoints(y)) => cells(P, t).reduce((s, [m, a, b], i) => s + (a === null ? 0 : b - 2 * y[i] * a * m + y[i] * y[i] * m), 0);
/** Levels at the means of their cells; an empty cell keeps its level. */
export const centroids = (P, y, t) => cells(P, t).map((c, i) => c[1] ?? y[i]);
/** One round: thresholds to midpoints, then levels to means. */
export const round = (P, y) => centroids(P, y, midpoints(y));
/** Rounds until no level moves by more than tol. */
export function settle(P, y0, { tol = 1e-10, most = 20000 } = {}) { let y = [...y0]; for (let n = 1; n <= most; n++) { const z = round(P, y), move = Math.max(...z.map((a, i) => Math.abs(a - y[i]))); y = z; if (move <= tol) return { y, rounds: n, rest: true }; } return { y, rounds: most, rest: false }; }
/** The place with share u of the mass to its left. */
export function quantile(P, u, a = -12, b = 12) { let lo = Math.max(P.lo, a), hi = Math.min(P.hi, b); for (let i = 0; i < 60; i++) { const c = (lo + hi) / 2; if (P.cum(c)[0] < u) lo = c; else hi = c; } return (lo + hi) / 2; }
/**
 * The best N levels. Dynamic programming covers every set of thresholds on a fine grid (the best place of the last threshold moves
 * right with the end of the range, so each row is filled by halving). Its winner and levels spread evenly are both refined; the lower error stays.
 */
export function bestLevels(P, N, [a, b], G = 800) {
  const x = seq(a, b, G, (u) => u), c = x.map((u, i) => P.cum(i === 0 ? -Infinity : i === G ? Infinity : u)), [m0, m1, m2] = [0, 1, 2].map((k) => Float64Array.from(c, (q) => q[k])), cost = (i, j) => { const m = m0[j] - m0[i]; return m > EMPTY ? Math.max(0, m2[j] - m2[i] - (m1[j] - m1[i]) ** 2 / m) : 0; };
  let F = Float64Array.from(x, (_, j) => cost(0, j)); const back = [];
  for (let k = 2; k <= N; k++) {
    const E = new Float64Array(G + 1).fill(Infinity), from = new Int32Array(G + 1);
    const fill = (lo, hi, p, q) => { if (lo > hi) return; const j = (lo + hi) >> 1; let w = p; for (let i = p; i <= Math.min(q, j - 1); i++) { const d = F[i] + cost(i, j); if (d < E[j]) { E[j] = d; w = i; } } from[j] = w; fill(lo, j - 1, p, w); fill(j + 1, hi, w, q); };
    fill(k, G, k - 1, G - 1); F = E; back.push(from);
  }
  const t = []; let j = G; for (let k = back.length - 1; k >= 0; k--) { j = back[k][j]; t.unshift(x[j]); }
  const mid = [a, ...t, b], starts = [centroids(P, mid.slice(1).map((u, i) => (u + mid[i]) / 2), t)]; if (N > 1) starts.push(seq(a + 0.1, b - 0.1, N - 1, (u) => u));
  return starts.map((y0) => { const { y } = settle(P, y0, { tol: 1e-9, most: 1500 }); return { y, error: errorOf(P, y) }; }).reduce((p, q) => (q.error < p.error ? q : p));
}
/** Best N levels for the unit Gaussian by Newton's method on "level = mean of its cell" (the equations have a three-diagonal matrix). */
const GAUSS = mixture([[1, 0, 1]]), KNOWN = [];
export function gaussLevels(N) {
  if (KNOWN[N]) return KNOWN[N];
  let y = seq(0, 1, N - 1 || 1, (u) => u).slice(0, N).map((_, i) => Math.sqrt(3) * quantile(GAUSS, (i + 0.5) / N) * (N > 2 ? 1 : 0.8));
  for (let it = 0; it < 60; it++) {
    const t = midpoints(y), c = cells(GAUSS, t), lo = [], di = [], up = [], r = [];
    for (let i = 0; i < N; i++) { const [m, a] = c[i], l = i ? (phi(t[i - 1]) * (a - t[i - 1])) / m / 2 : 0, h = i < N - 1 ? (phi(t[i]) * (t[i] - a)) / m / 2 : 0; lo.push(-l); up.push(-h); di.push(1 - l - h); r.push(a - y[i]); }
    for (let i = 1; i < N; i++) { const k = lo[i] / di[i - 1]; di[i] -= k * up[i - 1]; r[i] -= k * r[i - 1]; } const d = Array(N); for (let i = N - 1; i >= 0; i--) d[i] = (r[i] - (i < N - 1 ? up[i] * d[i + 1] : 0)) / di[i];
    let s = 1; const next = () => y.map((u, i) => u + s * d[i]); while (next().some((u, i, z) => i && u <= z[i - 1])) s /= 2; y = next(); if (Math.max(...d.map(Math.abs)) < 1e-13) break;
  }
  y = y.map((u, i) => (u - y[N - 1 - i]) / 2); const c = cells(GAUSS, midpoints(y)); return (KNOWN[N] = { y, error: errorOf(GAUSS, y), entropy: -c.reduce((s, [m]) => s + m * Math.log2(m), 0) });
}
/** N equally spaced levels, centred on 0, with the best spacing for the unit Gaussian (golden section search). */
const EVEN = [];
export const evenly = (N, s) => Array.from({ length: N }, (_, i) => (i - (N - 1) / 2) * s);
export function bestEven(N) { if (EVEN[N]) return EVEN[N]; if (N === 1) return (EVEN[1] = { y: [0], step: 0, error: 1 }); const g = (Math.sqrt(5) - 1) / 2, f = (s) => errorOf(GAUSS, evenly(N, s)); let a = 1 / N, b = 12 / N; for (let i = 0; i < 60; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (f(c) < f(d)) b = d; else a = c; } const step = (a + b) / 2; return (EVEN[N] = { y: evenly(N, step), step, error: f(step) }); }
/** Two levels only: the error as a function of the threshold (levels at the two means), and the next threshold of the method. */
export const twoError = (P, t) => cells(P, [t]).reduce((s, [m, a, b]) => s + (a === null ? 0 : b - a * a * m), 0);
export const nextThreshold = (P, t) => { const [l, r] = cells(P, [t]); return l[1] === null || r[1] === null ? t : (l[1] + r[1]) / 2; };
/** All thresholds in [a, b] that the method leaves in place, with their kind: 'low' (a local minimum of the error) or 'top' (the method runs away from it). */
export function restPoints(P, [a, b], n = 1200) {
  const g = (t) => nextThreshold(P, t) - t, x = seq(a, b, n, (u) => u + 1e-7 * Math.SQRT2), out = []; let last = g(x[0]);
  for (let i = 1; i <= n; i++) { const now = g(x[i]); if (last * now < 0) { let lo = x[i - 1], hi = x[i]; for (let k = 0; k < 50; k++) { const c = (lo + hi) / 2; if (g(c) * last > 0) lo = c; else hi = c; } const t = (lo + hi) / 2; out.push({ t: Math.abs(t) < 1e-9 ? 0 : t, error: twoError(P, t), kind: last > 0 ? 'low' : 'top' }); } last = now; }
  return out;
}
/** Is the logarithm of f concave on [a, b]? Checked at n places. */
export function logConcave(f, a, b, n = 600) { const h = (b - a) / n; let p = Math.log(f(a)), q = Math.log(f(a + h)); for (let i = 2; i <= n; i++) { const r = Math.log(f(a + i * h)); if (p + r - 2 * q > 1e-9) return false; p = q; q = r; } return true; }

/* ── 7.8: k words for a round Gaussian in the plane ── */
/**
 * Mass and centre of every nearest-word cell under the unit Gaussian. In each direction the nearest word is the upper envelope of
 * straight lines r·(u·c) − |c|²/2, so the radial integrals are exact; only the angle is summed (the number of directions is a multiple of k).
 */
export function gaussCells(C, dirs = 360) {
  const k = C.length, M = k * Math.ceil(dirs / k), mass = new Float64Array(k), mx = new Float64Array(k), my = new Float64Array(k), h = C.map(([x, y]) => (x * x + y * y) / 2), Q = Math.sqrt(Math.PI / 2);
  let near = 0; for (let i = 1; i < k; i++) if (h[i] < h[near]) near = i;
  for (let j = 0; j < M; j++) {
    const a = (2 * Math.PI * (j + 0.5)) / M, ux = Math.cos(a), uy = Math.sin(a); let i = near, r = 0, e0 = 1, e1 = 0;
    for (let guard = 0; guard <= k; guard++) {
      const s = ux * C[i][0] + uy * C[i][1]; let next = -1, best = Infinity, slope = 0;
      for (let q = 0; q < k; q++) { const g = ux * C[q][0] + uy * C[q][1] - s; if (g > 1e-12) { const at = Math.max(r, (h[q] - h[i]) / g); if (at < best - 1e-12 || (at < best + 1e-12 && g > slope)) { best = at; next = q; slope = g; } } }
      const end = next < 0 || best > 9, f0 = end ? 0 : Math.exp((-best * best) / 2), f1 = end ? Q : Q * (2 * Phi(best) - 1) - best * f0;
      mass[i] += e0 - f0; mx[i] += (f1 - e1) * ux; my[i] += (f1 - e1) * uy; if (end) break; i = next; r = best; e0 = f0; e1 = f1;
    }
  }
  let cross = 0; for (let i = 0; i < k; i++) { mass[i] /= M; mx[i] /= M; my[i] /= M; cross += 2 * h[i] * mass[i] - 2 * (C[i][0] * mx[i] + C[i][1] * my[i]); }
  return { mass, mx, my, error: (2 + cross) / 2 };
}
/** One round on the Gaussian itself: every word to the centre of its cell. */
export function planeRound(C, dirs) { const g = gaussCells(C, dirs); return C.map((c, i) => (g.mass[i] > EMPTY ? [g.mx[i] / g.mass[i], g.my[i] / g.mass[i]] : c)); }
export const moved = (A, B) => Math.max(...A.map((a, i) => Math.hypot(a[0] - B[i][0], a[1] - B[i][1])));
export function planeSettle(C, { tol = 1e-5, most = 3000, dirs = 360 } = {}) { let n = 0, z; for (; n < most; n++) { z = planeRound(C, dirs); const d = moved(C, z); C = z; if (d < tol) break; } return { C, rounds: n + 1, error: gaussCells(C, dirs).error }; }
/** The cell polygons inside the square of half side L. */
export function voronoi(C, L) {
  return C.map((p, i) => { let V = [[-L, -L], [L, -L], [L, L], [-L, L]];
    for (let j = 0; j < C.length && V.length; j++) { const q = C[j], a = q[0] - p[0], b = q[1] - p[1]; if (j === i) continue; if (!a && !b) { if (j < i) V = []; continue; } const c = (q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2) / 2, val = (z) => a * z[0] + b * z[1] - c, out = []; for (let n = 0; n < V.length; n++) { const u = V[n], w = V[(n + 1) % V.length], fu = val(u), fw = val(w); if (fu <= 0) out.push(u); if (fu * fw < 0) { const s = fu / (fu - fw); out.push([u[0] + s * (w[0] - u[0]), u[1] + s * (w[1] - u[1])]); } } V = out; }
    return V; });
}
/** n points of the Gaussian from a seed, and k of them as first words. */
export const sample = (n, seed) => { const r = random(seed); return Array.from({ length: n }, () => [normal(r), normal(r)]); };
/** Lloyd's method on a finite set of points, from k of the points; error = mean squared distance per coordinate. */
export function trainOn(X, k, most = 400) {
  const n = X.length, x = Float64Array.from(X, (p) => p[0]), y = Float64Array.from(X, (p) => p[1]), a = x.slice(0, k), b = y.slice(0, k), own = new Int32Array(n).fill(-1); let error = 0, rounds = 0;
  for (; rounds < most; rounds++) {
    let change = 0; error = 0; const s = new Float64Array(k), t = new Float64Array(k), m = new Float64Array(k);
    for (let i = 0; i < n; i++) { let c = 0, d = Infinity; for (let j = 0; j < k; j++) { const u = x[i] - a[j], v = y[i] - b[j], e = u * u + v * v; if (e < d) { d = e; c = j; } } if (own[i] !== c) { own[i] = c; change++; } error += d; s[c] += x[i]; t[c] += y[i]; m[c]++; }
    if (!change) break; for (let j = 0; j < k; j++) if (m[j]) { a[j] = s[j] / m[j]; b[j] = t[j] / m[j]; }
  }
  return { C: Array.from(a, (u, j) => [u, b[j]]), error: error / n / 2, rounds };
}

/* ── 7.9: 8 × 8 blocks, four transforms ── */
const S = 8;
const cosines = () => seq(0, 7, 7, (u) => seq(0, 7, 7, (x) => (u ? 0.5 : Math.SQRT1_2 / 2) * Math.cos(((2 * x + 1) * u * Math.PI) / 16)));
const unit = () => seq(0, 7, 7, (u) => seq(0, 7, 7, (x) => (u === x ? 1 : 0)));
/** Eigenvectors (as rows, largest value first) and eigenvalues of a small symmetric matrix, by Jacobi rotations. */
export function eigen(A) {
  const n = A.length, B = A.map((r) => [...r]), V = A.map((_, i) => A.map((_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 40; sweep++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { off += B[p][q] ** 2; if (Math.abs(B[p][q]) < 1e-300) continue; const t0 = (B[q][q] - B[p][p]) / (2 * B[p][q]), t = (t0 < 0 ? -1 : 1) / (Math.abs(t0) + Math.sqrt(t0 * t0 + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c; for (let k = 0; k < n; k++) { const a = B[k][p], b = B[k][q]; B[k][p] = c * a - s * b; B[k][q] = s * a + c * b; } for (let k = 0; k < n; k++) { const a = B[p][k], b = B[q][k]; B[p][k] = c * a - s * b; B[q][k] = s * a + c * b; const d = V[p][k], e = V[q][k]; V[p][k] = c * d - s * e; V[q][k] = s * d + c * e; } } if (off < 1e-20) break; }
  const order = B.map((_, i) => i).sort((i, j) => B[j][j] - B[i][i]); return { values: order.map((i) => B[i][i]), vectors: order.map((i) => V[i]) };
}
/** Variances of the outputs of an orthogonal matrix T for a chain with correlation rho between neighbours. */
export const chainVariances = (T, rho) => T.map((c) => c.reduce((s, a, i) => s + c.reduce((r, b, j) => r + a * b * rho ** Math.abs(i - j), 0), 0));
export const chainKlt = (rho, n = 8) => eigen(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => rho ** Math.abs(i - j)))).values;
/** Arithmetic over geometric mean, in dB. */
export const gain = (v) => db(v.reduce((a, b) => a + b, 0) / v.length) - (10 / Math.LN10) * (v.reduce((a, b) => a + Math.log(b), 0) / v.length);
/** The covariance of the 8 places in a row (or in a column) of the blocks, about the mean of each place. */
function lineCovariance(P, w, h, down) { const m = new Float64Array(S), C = Array.from({ length: S }, () => new Float64Array(S)), n = (w * h) / S; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[(down ? y : x) & 7] += P[y * w + x] / n; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (down ? y : x) & 7, a = P[y * w + x] - m[i]; for (let j = i; j < S; j++) C[i][j] += (a * (P[down ? (y - i + j) * w + x : y * w + x - i + j] - m[j])) / n; } for (let i = 0; i < S; i++) for (let j = 0; j < i; j++) C[i][j] = C[j][i]; return C.map((r) => Array.from(r)); }
/** Pairs [matrix for rows, matrix for columns]: 'none', 'dct', or 'fit' (the separable KLT of this picture). */
export function transformOf(kind, P, w, h) { if (kind === 'none') return [unit(), unit()]; if (kind === 'dct') return [cosines(), cosines()]; return [eigen(lineCovariance(P, w, h, false)).vectors, eigen(lineCovariance(P, w, h, true)).vectors]; }
/** All coefficients, 64 per block, index 8·v + u with v for the columns. The mean level 128 is taken off first. */
export function analyse(P, w, h, [A, B]) {
  const F = new Float64Array(w * h), T = new Float64Array(64); let k = 0;
  for (let by = 0; by < h; by += S) for (let bx = 0; bx < w; bx += S, k += 64) { for (let y = 0; y < S; y++) for (let u = 0; u < S; u++) { let s = 0; for (let x = 0; x < S; x++) s += A[u][x] * (P[(by + y) * w + bx + x] - 128); T[8 * y + u] = s; } for (let u = 0; u < S; u++) for (let v = 0; v < S; v++) { let s = 0; for (let y = 0; y < S; y++) s += B[v][y] * T[8 * y + u]; F[k + 8 * v + u] = s; } }
  return F;
}
/** Mean-free variance of each of the 64 coefficients over all blocks. */
export function variances(F) { const n = F.length / 64, m = new Float64Array(64), v = new Float64Array(64); for (let i = 0; i < F.length; i++) m[i & 63] += F[i] / n; for (let i = 0; i < F.length; i++) v[i & 63] += (F[i] - m[i & 63]) ** 2 / n; return Array.from(v); }
/** Round every coefficient to a multiple of the step: entropy of each coefficient (bits), bits per pixel, mean squared error per pixel. */
export function coded(F, step) {
  const n = F.length / 64, bits = Array(64); let err = 0;
  for (let c = 0; c < 64; c++) { const seen = new Map(); for (let i = c; i < F.length; i += 64) { const q = Math.round(F[i] / step), d = F[i] - q * step; err += d * d; seen.set(q, (seen.get(q) ?? 0) + 1); } let H = 0; for (const m of seen.values()) H -= (m / n) * Math.log2(m / n); bits[c] = H + 0; }
  return { bits, rate: bits.reduce((a, b) => a + b, 0) / 64, mse: err / F.length };
}
/** The picture from rounded coefficients, as whole grey values. */
export function rebuild(F, step, w, h, [A, B]) {
  const P = new Uint8Array(w * h), T = new Float64Array(64), K = new Float64Array(64), a = Float64Array.from(A.flat()), b = Float64Array.from(B.flat()); let k = 0;
  for (let by = 0; by < h; by += S) for (let bx = 0; bx < w; bx += S, k += 64) {
    T.fill(0); for (let i = 0; i < 64; i++) { const q = Math.round(F[k + i] / step) * step; if (!q) continue; const u = i & 7, v = i & 56; for (let y = 0; y < S; y++) T[8 * y + u] += b[v + y] * q; }
    for (let y = 0; y < S; y++) { K.fill(0, 0, S); for (let u = 0; u < S; u++) { const q = T[8 * y + u]; if (q) for (let x = 0; x < S; x++) K[x] += a[8 * u + x] * q; } for (let x = 0; x < S; x++) P[(by + y) * w + bx + x] = Math.min(255, Math.max(0, Math.round(K[x] + 128))); }
  }
  return P;
}
/** Reverse water-filling for Gaussian parts with these variances and mean error D: the level and the bits of each part. */
export function pour(v, D) { const mean = v.reduce((a, b) => a + b, 0) / v.length; if (D >= mean) return { level: Math.max(...v), bits: v.map(() => 0), rate: 0 }; let lo = 0, hi = Math.max(...v); for (let i = 0; i < 80; i++) { const c = (lo + hi) / 2; if (v.reduce((s, x) => s + Math.min(x, c), 0) / v.length < D) lo = c; else hi = c; } const level = (lo + hi) / 2, bits = v.map((x) => (x > level ? Math.log2(x / level) / 2 : 0)); return { level, bits, rate: bits.reduce((a, b) => a + b, 0) / v.length }; }
/** Two values turned by an angle (degrees). Gaussian pair with correlation rho: bits for error D in each output, coded separately. */
export const turnedVariances = (rho, deg) => { const s = rho * Math.sin((2 * deg * Math.PI) / 180); return [1 + s, 1 - s]; };
export const turnedBits = (rho, deg, D) => turnedVariances(rho, deg).map((v) => Math.max(0, Math.log2(v / D) / 2));
/** Two fair signs: the values of each output with their chances, and its entropy. Whole degrees, 0 to 90. */
export function signOutputs(deg) { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [[c, s], [-s, c]].map(([p, q]) => { const m = new Map(); for (const x of [-1, 1]) for (const y of [-1, 1]) { const z = Math.round((p * x + q * y) * 1e9) / 1e9 + 0; m.set(z, (m.get(z) ?? 0) + 0.25); } const list = [...m].sort((u, w) => u[0] - w[0]); return { list, bits: -list.reduce((t, [, w]) => t + w * Math.log2(w), 0) }; }); }
