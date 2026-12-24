// NLA 7.5–7.7: GMRES in real and complex arithmetic, best polynomials on point sets, matrices with a prescribed residual curve. No outside data.
import * as M from '../../assets/js/viz/math.js';

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const norm = (v) => { let s = 0; for (const x of v) s += x * x; return Math.sqrt(s); };
export const times = (A, x) => A.map((r) => { let s = 0; for (let j = 0; j < r.length; j++) s += r[j] * x[j]; return s; });
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
const EPS = 1e-13;

/* ── 7.5: GMRES with real numbers ── */

/**
 * Arnoldi with modified Gram–Schmidt and one plane rotation per step. `apply` is the product with A, x0 = 0.
 * h[j] = column j of the Hessenberg matrix; est[k] = residual from the rotations; `end` = the step at which the space stopped growing (or null).
 */
export function gmres(apply, b, K) {
  const beta = norm(b), Q = [Float64Array.from(b, (x) => x / beta)], h = [], R = [], g = [beta], est = [beta], sines = [], cs = []; let end = null;
  for (let k = 0; k < K; k++) {
    const w = Float64Array.from(apply(Q[k])), size = norm(w), col = [];
    for (let j = 0; j <= k; j++) { const c = dot(Q[j], w); col.push(c); for (let i = 0; i < w.length; i++) w[i] -= c * Q[j][i]; }
    let last = norm(w); if (last <= EPS * Math.max(size, 1e-300)) last = 0; col.push(last); h.push(col);
    const r = col.slice(); for (let j = 0; j < k; j++) { const t = cs[j] * r[j] + sines[j] * r[j + 1]; r[j + 1] = -sines[j] * r[j] + cs[j] * r[j + 1]; r[j] = t; }
    const d = Math.hypot(r[k], last), stuck = d <= EPS * Math.max(size, 1e-300), c = stuck ? 0 : r[k] / d, s = stuck ? 1 : last / d; cs.push(c); sines.push(s); r[k] = d; r.length = k + 1; R.push(r);
    g.push(-s * g[k]); g[k] *= c; est.push(Math.abs(g[k + 1])); if (last === 0) { end = k + 1; break; } Q.push(w.map((x) => x / last));
  }
  /** The k numbers y that solve the small problem. */
  const y = (k) => { const m = Math.min(k, R.length), z = Array(m).fill(0); for (let i = m - 1; i >= 0; i--) { let t = g[i]; for (let j = i + 1; j < m; j++) t -= R[j][i] * z[j]; z[i] = Math.abs(R[i][i]) > 0 ? t / R[i][i] : 0; } return z; };
  const x = (k) => { const z = y(k), out = new Float64Array(b.length); z.forEach((c, j) => { for (let i = 0; i < out.length; i++) out[i] += c * Q[j][i]; }); return out; };
  const res = (k) => { const a = apply(x(k)); return Float64Array.from(b, (t, i) => t - a[i]); };
  return { beta, Q, h, est, sines, end, steps: h.length, y, x, res };
}
/** The (k+1) × k matrix of step k. */
export const small = (run, k) => Array.from({ length: k + 1 }, (_, i) => Array.from({ length: k }, (_, j) => run.h[j][i] ?? 0));

const T3 = [[4, 1, 0], [1, 3, 1], [0, 1, 2]], ring = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === (j + 1) % n ? 1 : 0))), e1 = (n) => Array.from({ length: n }, (_, i) => (i ? 0 : 1));
/** Small systems with a known solution (`sol` null: none is singled out). */
export const SYSTEMS = {
  sym: { A: T3, b: [8, 0, 0] },
  tri: { A: [[1, 1, 1], [0, 1, 3], [0, 0, 1]], b: [2, -4, 1] },
  ring: { A: ring(6), b: e1(6).map((x) => 4 * x) },
  error: { A: [[1, 4], [0, 1]], b: [1, 1] },
  stuck: { A: [[0, 1], [0, 0]], b: [1, 0] },
};
export function solveSmall(key) {
  const { A, b } = SYSTEMS[key], n = b.length, run = gmres((x) => times(A, x), b, n), sol = key === 'stuck' ? [0, 1] : M.solve(A, b);
  const rows = Array.from({ length: n + 1 }, (_, k) => { const m = Math.min(k, run.steps), x = run.x(m); return { k, x, res: norm(run.res(m)), err: norm(x.map((t, i) => t - sol[i])) }; });
  return { A, b, n, run, sol, rows };
}
/** The second step as a problem in two numbers: squared residual q(y) = |beta e1 − H y|². */
export function secondStep(key) {
  const { A, b } = SYSTEMS[key], run = gmres((x) => times(A, x), b, 2), H = small(run, 2), best = run.y(2), rest = (y) => H.map((r, i) => (i ? 0 : run.beta) - r[0] * y[0] - r[1] * y[1]);
  const full = (y) => { const x = b.map((_, i) => y[0] * run.Q[0][i] + y[1] * run.Q[1][i]), a = times(A, x); return b.map((t, i) => t - a[i]); };
  return { A, b, run, H, best, rest, full, least: norm(rest(best)) };
}

/** Five-point Laplacian on m × m inner points, without the factor 1/h². */
export const laplace = (m) => (x) => { const y = new Float64Array(m * m); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const p = i * m + j; y[p] = 4 * x[p] - (i ? x[p - m] : 0) - (i < m - 1 ? x[p + m] : 0) - (j ? x[p - 1] : 0) - (j < m - 1 ? x[p + 1] : 0); } return y; };
export const SIDE = 20;
export const LOADS = { all: () => new Float64Array(SIDE * SIDE).fill(1), corner: () => { const b = new Float64Array(SIDE * SIDE); b[2 * SIDE + 2] = 1; return b; } };
/** Exact solution from the known sine eigenvectors. */
export function laplaceSolve(m, b) {
  const S = Array.from({ length: m }, (_, p) => Float64Array.from({ length: m }, (_, i) => Math.sqrt(2 / (m + 1)) * Math.sin(((p + 1) * (i + 1) * Math.PI) / (m + 1)))), lam = S.map((_, p) => 2 - 2 * Math.cos(((p + 1) * Math.PI) / (m + 1)));
  const both = (X) => { const Y = new Float64Array(m * m), Z = new Float64Array(m * m); for (let p = 0; p < m; p++) for (let j = 0; j < m; j++) { let s = 0; for (let i = 0; i < m; i++) s += S[p][i] * X[i * m + j]; Y[p * m + j] = s; } for (let p = 0; p < m; p++) for (let q = 0; q < m; q++) { let s = 0; for (let j = 0; j < m; j++) s += S[q][j] * Y[p * m + j]; Z[p * m + q] = s; } return Z; };
  const c = both(b); for (let p = 0; p < m; p++) for (let q = 0; q < m; q++) c[p * m + q] /= lam[p] + lam[q]; return both(c);
}
export function gridRun(load, K) {
  const b = LOADS[load](), A = laplace(SIDE), run = gmres(A, b, K), sol = laplaceSolve(SIDE, b), b0 = norm(b), e0 = norm(sol);
  const rows = Array.from({ length: K + 1 }, (_, k) => { const x = run.x(k), a = A(x); let r = 0, e = 0, filled = 0; for (let i = 0; i < b.length; i++) { r += (b[i] - a[i]) ** 2; e += (x[i] - sol[i]) ** 2; filled += x[i] !== 0; } return { k, x, res: Math.sqrt(r) / b0, err: Math.sqrt(e) / e0, est: run.est[k] / b0, filled }; });
  return { b, sol, rows };
}

/* ── 7.6: polynomials on a set of points in the complex plane ── */

/**
 * Nested least squares: for weights w on the points z, the polynomials p with p(0) = 1 and degree 1..K that make Σ w|p|² least.
 * Returns the values on the points, the recurrence, and err[k] = sqrt(Σ w|p_k|²). This is GMRES for diag(z) with |b_i|² = w_i.
 */
export function leastPolys(z, w, K) {
  const n = z.length, re = z.map((p) => p[0]), im = z.map((p) => p[1]), pr = new Float64Array(n).fill(1), pi = new Float64Array(n), Q = [], rec = [], err = [], P = []; let total = 0; for (const x of w) total += x; err.push(Math.sqrt(total)); P.push([pr.slice(), pi.slice()]);
  let ur = pr, ui = pi;
  for (let k = 0; k < K; k++) {
    const vr = new Float64Array(n), vi = new Float64Array(n), h = []; let before = 0; for (let i = 0; i < n; i++) { vr[i] = re[i] * ur[i] - im[i] * ui[i]; vi[i] = re[i] * ui[i] + im[i] * ur[i]; before += w[i] * (vr[i] ** 2 + vi[i] ** 2); }
    for (let pass = 0; pass < 2; pass++) for (let j = 0; j < k; j++) { const [a, b] = Q[j]; let c = 0, d = 0; for (let i = 0; i < n; i++) { c += w[i] * (a[i] * vr[i] + b[i] * vi[i]); d += w[i] * (a[i] * vi[i] - b[i] * vr[i]); } if (pass) { h[j][0] += c; h[j][1] += d; } else h.push([c, d]); for (let i = 0; i < n; i++) { vr[i] -= c * a[i] - d * b[i]; vi[i] -= c * b[i] + d * a[i]; } }
    let s = 0; for (let i = 0; i < n; i++) s += w[i] * (vr[i] ** 2 + vi[i] ** 2); if (!(s > 1e-26 * before)) break;
    s = Math.sqrt(s); for (let i = 0; i < n; i++) { vr[i] /= s; vi[i] /= s; }
    let c = 0, d = 0; for (let i = 0; i < n; i++) { c += w[i] * (vr[i] * pr[i] + vi[i] * pi[i]); d += w[i] * (vr[i] * pi[i] - vi[i] * pr[i]); }
    let e = 0; for (let i = 0; i < n; i++) { pr[i] -= c * vr[i] - d * vi[i]; pi[i] -= c * vi[i] + d * vr[i]; e += w[i] * (pr[i] ** 2 + pi[i] ** 2); }
    Q.push([vr, vi]); rec.push({ h, s, c: [c, d] }); err.push(Math.sqrt(e)); P.push([pr.slice(), pi.slice()]); ur = vr; ui = vi;
  }
  return { err, P, rec };
}
/** |p(x + iy)| for the polynomial that `leastPolys` built with k steps. */
export function polyAt(rec, k, x, y) {
  const qr = [], qi = []; let pr = 1, pi = 0, ur = 1, ui = 0;
  for (let j = 0; j < Math.min(k, rec.length); j++) { let a = x * ur - y * ui, b = x * ui + y * ur; const { h, s, c } = rec[j]; for (let i = 0; i < j; i++) { a -= h[i][0] * qr[i] - h[i][1] * qi[i]; b -= h[i][0] * qi[i] + h[i][1] * qr[i]; } a /= s; b /= s; qr.push(a); qi.push(b); pr -= c[0] * a - c[1] * b; pi -= c[0] * b + c[1] * a; ur = a; ui = b; }
  return Math.hypot(pr, pi);
}
/** Points without repetitions. */
export const distinct = (z, tol = 1e-9) => z.filter((p, i) => !z.slice(0, i).some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= tol));
const sizes = (P, n) => Array.from({ length: n }, (_, i) => Math.hypot(P[0][i], P[1][i]));
/**
 * Best polynomial of degree k on the points z: least greatest |p| with p(0) = 1. Lawson's reweighting; every round gives
 * a lower bound (the least-squares value) and an upper bound (the greatest |p|). It stops when they agree within `tol`.
 * The weights w of the best lower bound are the squares |b_i|² of a start vector for which GMRES on diag(z) needs the bound (within tol) at step k.
 */
export function bestPoly(z, k, tol = 0.003, most = 600) {
  const n = z.length, one = { low: 1, high: 1, w: z.map(() => 1 / n), rec: [], deg: 0, rounds: 0 };
  if (k === 0) return one; if (z.some((p) => p[0] === 0 && p[1] === 0)) return { ...one, w: z.map((p) => (p[0] === 0 && p[1] === 0 ? 1 : 0)) };
  const few = distinct(z), L0 = leastPolys(few, few.map(() => 1 / few.length), few.length); if (k >= few.length) return { low: 0, high: 0, w: z.map(() => 1 / n), rec: L0.rec, deg: few.length, rounds: 0 };
  let w = z.map(() => 1 / n), best = one, low = 0, hard = w, rounds = 0;
  while (rounds < most) {
    const L = leastPolys(z, w, k), m = sizes(L.P.at(-1), n), top = Math.max(...m); rounds++;
    if (L.err.at(-1) > low) { low = L.err.at(-1); hard = w; } if (top < best.high || best === one) best = { high: Math.min(1, top), rec: L.rec, deg: L.rec.length }; if (best.high - low <= tol * best.high) break;
    let s = 0; const next = w.map((x, i) => { const y = x * m[i]; s += y; return y; }); w = next.map((x) => x / s);
  }
  return { ...best, w: hard, low: Math.min(low, best.high), rounds };
}
export const ringPoints = (c, r, n = 16) => Array.from({ length: n }, (_, j) => [c + r * Math.cos((2 * Math.PI * j) / n), (2 * j) % n === 0 ? 0 : r * Math.sin((2 * Math.PI * j) / n)]);
/** GMRES on diag(z) for a start vector with squared parts w: residuals as shares of the first one, 0 once every distinct value is used up. */
export function diagRun(z, w) { const total = w.reduce((a, b) => a + b, 0), used = distinct(z.filter((_, i) => w[i] > 0)).length, L = leastPolys(z, w.map((x) => x / total), Math.min(used, z.length)), out = L.err.slice(); const zero = z.some((p, i) => w[i] > 0 && p[0] === 0 && p[1] === 0); while (out.length <= z.length) out.push(out.at(-1)); return out.map((x, k) => (k >= used && !zero ? 0 : x)); }

/** Upper bidiagonal matrix: eigenvalues 1 to 2 on the diagonal, s above it. */
export const LINE = seq(1, 2, 7);
export const tilted = (s, d = LINE) => d.map((x, i) => d.map((_, j) => (i === j ? x : j === i + 1 ? s : 0)));
/** Condition number of the matrix of unit eigenvectors, from back substitution. */
export function eigenvectorCondition(s, d = LINE) { const rows = d.map((l, c) => { const v = Array(d.length).fill(0); v[c] = 1; for (let i = c - 1; i >= 0; i--) v[i] = (s * v[i + 1]) / (l - d[i]); const q = norm(v); return v.map((x) => x / q); }), S = M.svd(M.transpose(rows)).S; return S[0] / S.at(-1); }
/** Least singular value of zI − tilted(s): the least change of the matrix that makes z an eigenvalue. Inverse iteration, two bidiagonal solves a round. */
export function leastSingular(s, x, y, d = LINE, rounds = 7) {
  const n = d.length, ar = d.map((l) => x - l); let vr = Array(n).fill(1 / Math.sqrt(n)), vi = Array(n).fill(0), size = 0;
  if (y === 0 && ar.some((a) => Math.abs(a) < 1e-12)) return 0;
  for (let t = 0; t < rounds; t++) {
    // M = zI − A has z − d_i on the diagonal and −s above it. Solve M* u = v downwards, then M v = u upwards.
    const ur = [], ui = []; for (let i = 0; i < n; i++) { const p = vr[i] + (i ? s * ur[i - 1] : 0), q = vi[i] + (i ? s * ui[i - 1] : 0), m = ar[i] ** 2 + y * y; ur[i] = (p * ar[i] - q * y) / m; ui[i] = (q * ar[i] + p * y) / m; }
    const wr = [], wi = []; for (let i = n - 1; i >= 0; i--) { const p = ur[i] + (i < n - 1 ? s * wr[i + 1] : 0), q = ui[i] + (i < n - 1 ? s * wi[i + 1] : 0), m = ar[i] ** 2 + y * y; wr[i] = (p * ar[i] + q * y) / m; wi[i] = (q * ar[i] - p * y) / m; }
    size = Math.hypot(...wr, ...wi); vr = wr.map((a) => a / size); vi = wi.map((a) => a / size);
  }
  return 1 / Math.sqrt(size);
}

/* ── 7.7: a matrix for every nonincreasing curve ── */

export const N = 6;
const pairs = (c, r) => [30, 90, 150].flatMap((a) => [[c + r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)], [c + r * Math.cos((a * Math.PI) / 180), -r * Math.sin((a * Math.PI) / 180)]]).map((p) => p.map((x) => (Math.abs(x) < 1e-15 ? 0 : x)));
export const SPECTRA = { ones: seq(0, 1, 5, () => [1, 0]), near: seq(0, 5, 5, (j) => [1 + j / 10, 0]), wide: seq(1, 6, 5, (x) => [x, 0]), ring: pairs(0, 1) };
/** Ascending coefficients of Π (z − λ_i), complex pairs. */
const fromRoots = (roots) => roots.reduce((p, [a, b]) => { const q = Array.from({ length: p.length + 1 }, () => [0, 0]); p.forEach(([x, y], i) => { q[i + 1][0] += x; q[i + 1][1] += y; q[i][0] -= a * x - b * y; q[i][1] -= a * y + b * x; }); return q; }, [[1, 0]]);
/**
 * Greenbaum, Pták and Strakoš, eqs. (3)–(10), with the unit vectors as basis v1..vn. f[0] ≥ … ≥ f[n−1] > 0.
 * Returns A (real), b and g, where g[k] is the part of b along v_(k+1).
 */
export function build(f, roots) {
  const n = f.length, g = f.map((x, k) => Math.sqrt(Math.max(0, x * x - (f[k + 1] ?? 0) ** 2))), c = fromRoots(roots).map((z) => z[0]), A = Array.from({ length: n }, () => Array(n).fill(0));
  for (let j = 0; j < n - 2; j++) A[j + 1][j] = 1; // v_j goes to v_(j+1)
  for (let i = 0; i < n; i++) A[i][n - 2] = -c[0] * g[i] - (i < n - 1 ? c[i + 1] : 0); // the last basis vector goes to the companion combination of b, v1, ..., v_(n−1)
  for (let i = 0; i < n; i++) { let t = i === 0 ? 1 : 0; for (let k = 0; k < n - 1; k++) t -= g[k] * A[i][k]; A[i][n - 1] = t / g[n - 1]; } // from A b = v1
  return { A, b: g.slice(), g, roots };
}
/** GMRES residuals for a complex matrix (Ar + i Ai) and start (br + i bi): each step removes the part along a new direction of A K_k. */
export function residuals(Ar, Ai, br, bi) {
  const n = br.length, Q = [], out = [Math.hypot(...br, ...bi)], parts = []; let ur = br.map((x) => x / out[0]), ui = bi.map((x) => x / out[0]); const rr = br.slice(), ri = bi.slice();
  for (let k = 0; k < n; k++) {
    const vr = Array(n).fill(0), vi = Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { vr[i] += Ar[i][j] * ur[j] - Ai[i][j] * ui[j]; vi[i] += Ar[i][j] * ui[j] + Ai[i][j] * ur[j]; }
    const before = Math.hypot(...vr, ...vi); for (let pass = 0; pass < 2; pass++) for (const [a, b] of Q) { let c = 0, d = 0; for (let i = 0; i < n; i++) { c += a[i] * vr[i] + b[i] * vi[i]; d += a[i] * vi[i] - b[i] * vr[i]; } for (let i = 0; i < n; i++) { vr[i] -= c * a[i] - d * b[i]; vi[i] -= c * b[i] + d * a[i]; } }
    const s = Math.hypot(...vr, ...vi); if (!(s > 1e-11 * before)) break; for (let i = 0; i < n; i++) { vr[i] /= s; vi[i] /= s; }
    let c = 0, d = 0; for (let i = 0; i < n; i++) { c += vr[i] * rr[i] + vi[i] * ri[i]; d += vr[i] * ri[i] - vi[i] * rr[i]; } for (let i = 0; i < n; i++) { rr[i] -= c * vr[i] - d * vi[i]; ri[i] -= c * vi[i] + d * vr[i]; }
    Q.push([vr, vi]); parts.push(Math.hypot(c, d)); out.push(k === n - 1 ? 0 : Math.hypot(...rr, ...ri)); ur = vr; ui = vi;
  }
  return { res: out, parts };
}
/** Triangular form A = Q (D + U) Q*: the subspaces span{w1..wj}, w_j = Π_(i>j) (A − λ_i) b, are kept by A, and D holds the eigenvalues in the given order. */
export function triangular({ A, b, roots }) {
  const n = b.length, W = roots.map((_, j) => { let r = b.slice(), m = Array(n).fill(0); for (let i = n - 1; i > j; i--) { const [p, q] = roots[i], x = times(A, r), y = times(A, m), a = r, c = m; r = x.map((t, l) => t - p * a[l] + q * c[l]); m = y.map((t, l) => t - p * c[l] - q * a[l]); const s = Math.hypot(...r, ...m); r = r.map((t) => t / s); m = m.map((t) => t / s); } return [r, m]; }), Q = [];
  for (const [r0, m0] of W) { let r = r0.slice(), m = m0.slice(); for (let pass = 0; pass < 2; pass++) for (const [a, c] of Q) { let x = 0, y = 0; for (let i = 0; i < n; i++) { x += a[i] * r[i] + c[i] * m[i]; y += a[i] * m[i] - c[i] * r[i]; } for (let i = 0; i < n; i++) { r[i] -= x * a[i] - y * c[i]; m[i] -= x * c[i] + y * a[i]; } } const s = Math.hypot(...r, ...m); Q.push([r.map((t) => t / s), m.map((t) => t / s)]); }
  const T = Q.map(() => Array.from({ length: n }, () => [0, 0])); let left = 0;
  Q.forEach(([a, c], j) => { const x = times(A, a), y = times(A, c); Q.forEach(([p, q], i) => { let u = 0, v = 0; for (let l = 0; l < n; l++) { u += p[l] * x[l] + q[l] * y[l]; v += p[l] * y[l] - q[l] * x[l]; } if (i <= j) T[i][j] = i === j ? roots[j].slice() : [u, v]; if (i > j) left = Math.max(left, Math.hypot(u, v)); else if (i === j) left = Math.max(left, Math.hypot(u - roots[j][0], v - roots[j][1])); }); });
  const c = Q.map(([p, q]) => { let u = 0, v = 0; for (let l = 0; l < n; l++) { u += p[l] * b[l]; v -= q[l] * b[l]; } return [u, v]; });
  return { T, c, Q, left };
}
/** GMRES for Q (D + t U) Q* and the same b; t = 1 is A, t = 0 a normal matrix with the same eigenvalues. */
export const faded = ({ T, c }, t) => { const F = (q) => T.map((r, i) => r.map((z, j) => (i === j ? z[q] : t * z[q]))); return residuals(F(0), F(1), c.map((z) => z[0]), c.map((z) => z[1])); };
