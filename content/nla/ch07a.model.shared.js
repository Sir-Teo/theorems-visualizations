// Models for NLA 7.1–7.4: sparse grid matrices and their bills, Krylov vectors, the Arnoldi iteration, Ritz values. No drawing here.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n, i));
export const RAD = Math.PI / 180, EPS = 2 ** -52;
export const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
export const norm = (a) => { let m = 0; for (const x of a) m = Math.max(m, Math.abs(x)); if (m === 0 || !Number.isFinite(m)) return m; let s = 0; for (const x of a) s += (x / m) ** 2; return m * Math.sqrt(s); };
/** Seeded uniform numbers (mulberry32) and normal ones from them. */
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export const gaussVector = (n, seed) => { const r = rng(seed); return Float64Array.from({ length: n }, () => normal(r)); };

/* ── 7.1: grids, storage, bills ── */
/** Nonzeros of the five-point (2D, side m) and seven-point (3D) Laplacian. */
export const gridNnz = (m, dim) => (dim === 2 ? 5 * m * m - 4 * m : 7 * m ** 3 - 6 * m * m);
/** Neighbours of point k (row-major) on an m × m grid, the point itself included, in column order. */
export function stencil(m, k) { const r = Math.floor(k / m), c = k % m, out = []; if (r > 0) out.push(k - m); if (c > 0) out.push(k - 1); out.push(k); if (c < m - 1) out.push(k + 1); if (r < m - 1) out.push(k + m); return out; }
/** Bytes: full table, and compressed rows with 8-byte values, 4-byte column numbers and 4-byte row starts. */
export const denseBytes = (n) => 8 * n * n, sparseBytes = (n, nnz) => 12 * nnz + 4 * (n + 1);
/** Operations of one product Ax with nnz stored entries, and of one step of conjugate gradients (product and 10n for the vectors). */
export const productFlops = (n, nnz) => 2 * nnz - n, stepFlops = (n, nnz) => productFlops(n, nnz) + 10 * n;
export const denseCholesky = (n) => n ** 3 / 3;
/**
 * Measured for this page with SciPy (SuperLU, minimum-degree order): [side, points n, nonzeros of the factor L, Cholesky operations
 * (sum of squared column counts), steps of conjugate gradients to a relative residual of 1e-8 for one random right side].
 */
export const BILLS = {
  2: [[10, 100, 630, 4700, 33], [20, 400, 3672, 48968, 64], [32, 1024, 11508, 216884, 100], [50, 2500, 35943, 1095731, 157], [71, 5041, 82196, 3257882, 219], [100, 10000, 185673, 9827539, 305], [173, 29929, 676401, 56096923, 518], [316, 99856, 2783638, 399073304, 930]],
  3: [[5, 125, 1349, 21349, 21], [7, 343, 6177, 209931, 29], [10, 1000, 33641, 2523449, 41], [14, 2744, 171521, 31406837, 56], [17, 4913, 388471, 98293687, 67], [22, 10648, 1303841, 567188485, 85], [31, 29791, 6501614, 6280480602, 117], [46, 97336, 43345692, 107315788858, 166]],
};
export const bill = (dim, i) => { const [m, n, fill, chol, need] = BILLS[dim][i], nnz = gridNnz(m, Number(dim)); return { m, n, nnz, fill, chol, need, step: stepFlops(n, nnz), dense: denseCholesky(n) }; };

/** The grid problem of the reach experiment: neighbours of every point, weight of the extra wires, and the source point. */
export function wiredGrid(m, wires) {
  const n = m * m, nb = Array.from({ length: n }, (_, k) => stencil(m, k).filter((j) => j !== k).map((j) => [j, 1])), diag = new Float64Array(n).fill(4), join = (a, b, w) => { nb[a].push([b, w]); nb[b].push([a, w]); diag[a] += w; diag[b] += w; };
  const h = (n - 1) / 2; if (wires === 'one') join(h, n - 1, 1);
  if (wires === 'hub') { for (let k = 0; k < n; k++) if (k !== h && !nb[h].some((q) => q[0] === k)) join(h, k, 0.02); }
  return { m, n, nb, diag, apply: (x) => { const y = new Float64Array(n); for (let k = 0; k < n; k++) { let s = diag[k] * x[k]; for (const [j, w] of nb[k]) s -= w * x[j]; y[k] = s; } return y; } };
}
/** Number of links from the source to every point, by breadth-first search over the pattern of the matrix. */
export function links(G, sources) { const d = new Int32Array(G.n).fill(-1); let front = [...sources]; for (const k of front) d[k] = 0; while (front.length) { const next = []; for (const k of front) for (const [j] of G.nb[k]) if (d[j] < 0) { d[j] = d[k] + 1; next.push(j); } front = next; } return d; }
/** Conjugate gradients from zero, keeping every iterate. */
export function cgRun(G, sources, steps) {
  const n = G.n, b = new Float64Array(n); for (const k of sources) b[k] = 1; let x = new Float64Array(n), r = b.slice(), p = r.slice(), rs = dot(r, r); const X = [x], R = [1], size = Math.sqrt(rs);
  for (let k = 0; k < steps; k++) { const q = G.apply(p), a = rs / dot(p, q); x = x.slice(); for (let i = 0; i < n; i++) { x[i] += a * p[i]; r[i] -= a * q[i]; } const t = dot(r, r); for (let i = 0; i < n; i++) p[i] = r[i] + (t / rs) * p[i]; rs = t; X.push(x); R.push(Math.sqrt(t) / size); }
  return { X, R };
}
export const REACHM = 31, REACHK = 70;
/** The whole experiment: links, iterates, relative error of each, and the part of the true solution (relative size) on points not yet reached. */
export function reach(wires, sources) {
  const G = wiredGrid(REACHM, wires), d = links(G, sources), { X } = cgRun(G, sources, 200), truth = X[200], all = norm(truth), error = [], missing = [], seen = [], filled = [];
  for (let k = 0; k <= REACHK; k++) { let e = 0, m = 0, a = 0, f = 0; for (let i = 0; i < G.n; i++) { e += (X[k][i] - truth[i]) ** 2; if (d[i] >= k) m += truth[i] ** 2; else a++; if (X[k][i] !== 0) f++; } error.push(Math.sqrt(e) / all); missing.push(Math.sqrt(m) / all); seen.push(a); filled.push(f); }
  return { G, d, X, truth, error, missing, seen, filled, far: Math.max(...d), top: Math.max(...truth) };
}

/* ── 7.2: Krylov vectors ── */
const add3 = (A, s) => A.map((r, i) => r.map((x, j) => (i === j ? x + s : x)));
const c40 = Math.cos(40 * RAD), s40 = Math.sin(40 * RAD);
export const SPACE = { diag: [[3, 0, 0], [0, 2, 0], [0, 0, 1]], turn: [[c40, -s40, 0], [s40, c40, 0], [0, 0, 0.5]] };
export const apply3 = (A, x) => A.map((r) => r[0] * x[0] + r[1] * x[1] + r[2] * x[2]);
export const unit = (x) => { const l = norm(x); return l === 0 ? null : x.map((q) => q / l); };
/** Grade of a whole-number vector b for the two matrices above; exact, because each eigen-block is seen or not seen. A shift changes nothing. */
export const grade3 = (kind, b) => (kind === 'diag' ? b.filter((x) => x !== 0).length : (b[0] !== 0 || b[1] !== 0 ? 2 : 0) + (b[2] !== 0 ? 1 : 0));
/** Directions of b, (A+sI)b, (A+sI)²b, …: unit vectors; the list ends if a vector becomes zero. */
export function directions(kind, s, b, count) { const A = add3(SPACE[kind], s), out = []; let u = unit(b); for (let j = 0; j < count && u; j++) { out.push(u); u = unit(apply3(A, u)); } return out; }
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const angle = (a, b) => Math.atan2(norm(cross(a, b)), dot(a, b)) / RAD;

/** One-sided Jacobi: singular values of the k × k upper-left block of R, largest first. */
export function singular(R, k) {
  const C = Array.from({ length: k }, (_, j) => Float64Array.from({ length: k }, (_, i) => (i <= j ? R[i][j] : 0)));
  for (let sweep = 0; sweep < 30; sweep++) { let off = 0;
    for (let p = 0; p < k; p++) for (let q = p + 1; q < k; q++) { const a = C[p], b = C[q]; let x = 0, y = 0, z = 0; for (let i = 0; i < k; i++) { x += a[i] * a[i]; y += b[i] * b[i]; z += a[i] * b[i]; } if (Math.abs(z) <= 1e-15 * Math.sqrt(x * y) || z === 0) continue; off = 1; const t0 = (y - x) / (2 * z), t = Math.sign(t0 || 1) / (Math.abs(t0) + Math.sqrt(1 + t0 * t0)), c = 1 / Math.sqrt(1 + t * t), s = c * t; for (let i = 0; i < k; i++) { const u = a[i]; a[i] = c * u - s * b[i]; b[i] = s * u + c * b[i]; } }
    if (!off) break; }
  return C.map(norm).sort((a, b) => b - a);
}
/** Triangular factor of the columns V: Gram–Schmidt done twice. */
export function upper(V) { const Q = [], R = V.map(() => new Float64Array(V.length)); V.forEach((v, j) => { const w = Float64Array.from(v); for (let pass = 0; pass < 2; pass++) for (let i = 0; i < j; i++) { const h = dot(Q[i], w); R[i][j] += h; for (let l = 0; l < w.length; l++) w[l] -= h * Q[i][l]; } const h = norm(w); R[j][j] = h; Q.push(h > 0 ? w.map((x) => x / h) : w); }); return R; }
export const LADDERS = {
  wide: { label: '1, 2, …, 100', apply: (x) => x.map((q, i) => (i + 1) * q), start: () => new Float64Array(100).fill(1), n: 100 },
  tight: { label: '100 values from 1 to 1.1', apply: (x) => x.map((q, i) => (1 + (0.1 * i) / 99) * q), start: () => new Float64Array(100).fill(1), n: 100 },
  signs: { label: '100 values from −1 to 1', apply: (x) => x.map((q, i) => (-1 + (2 * i) / 99) * q), start: () => new Float64Array(100).fill(1), n: 100 },
  shift: { label: 'cyclic shift', apply: (x) => x.map((_, i) => x[(i + 99) % 100]), start: () => { const b = new Float64Array(100); b[0] = 1; return b; }, n: 100 },
};
export const MAXK = 30;
/** Raw Krylov vectors of length 1 (stored in 8 or 4 bytes): condition and visible rank of the first k, and all cosines. */
export function wear(kind, digits) {
  const L = LADDERS[kind], keep = digits === 7 ? (x) => x.map(Math.fround) : (x) => x, V = []; let v = L.start(); for (let j = 0; j < MAXK; j++) { const l = norm(v); v = keep(v.map((x) => x / l)); V.push(v); v = keep(L.apply(v)); }
  const R = upper(V), u = digits === 7 ? 2 ** -23 : EPS, cond = [], rank = []; for (let k = 1; k <= MAXK; k++) { const s = singular(R, k), tol = L.n * u * s[0]; rank.push(s.filter((x) => x > tol).length); cond.push(s[k - 1] > 0 ? s[0] / s[k - 1] : Infinity); }
  const Q = arnoldi(L.apply, L.start(), MAXK, 'twice').Q, cos = (A) => A.map((a) => A.map((b) => dot(a, b)));
  const S = upper(Q.slice(0, MAXK)), z = singular(S, MAXK);
  return { cond, rank, raw: cos(V), good: cos(Q.slice(0, MAXK)), goodCond: z[0] / z[MAXK - 1], limit: 1 / u };
}
/** A = [[a,1],[0,a]]: is the solution of Ax = b in K_k? Residual of the best x in K_k, and that x. */
export function plane(a, b, k) {
  const A = (x) => [a * x[0] + x[1], a * x[1]], Ab = A(b), indep = Math.abs(b[0] * Ab[1] - b[1] * Ab[0]) > 1e-12, grade = indep ? 2 : 1, d = Math.min(k, grade);
  const solution = a !== 0 ? [b[0] / a - b[1] / (a * a), b[1] / a] : b[1] === 0 ? [0, b[0]] : null; // for a = 0 the solutions are (anything, b0) if b1 = 0
  let x, residual; if (d === 2 && a !== 0) { x = solution; residual = 0; } else if (d === 2) { x = [0, b[0]]; residual = Math.abs(b[1]); } else { const s = dot(Ab, Ab), c = s === 0 ? 0 : dot(Ab, b) / s; x = [c * b[0], c * b[1]]; const r = [b[0] - c * Ab[0], b[1] - c * Ab[1]]; residual = Math.hypot(...r); if (residual < 1e-12) residual = 0; }
  return { Ab, grade, dim: d, solution, x, image: A(x), residual };
}

/* ── 7.3: the Arnoldi iteration ── */
/**
 * k steps of Arnoldi; mode 'classic', 'modified' or 'twice' (modified, repeated once). H has k + 1 rows. Stops at step j (stop = j) when
 * the new length is below 1e-12 of |A q_j|, unless stopping is switched off.
 */
export function arnoldi(apply, b, k, mode = 'twice', { stop = true } = {}) {
  const l = norm(b), Q = [Float64Array.from(b, (x) => x / l)], H = Array.from({ length: k + 1 }, () => new Float64Array(k));
  for (let j = 0; j < k; j++) {
    const w = Float64Array.from(apply(Q[j])), size = norm(w);
    if (mode === 'classic') { const h = Q.map((q) => dot(q, w)); Q.forEach((q, i) => { H[i][j] = h[i]; for (let l = 0; l < w.length; l++) w[l] -= h[i] * q[l]; }); }
    else for (let pass = 0; pass < (mode === 'twice' ? 2 : 1); pass++) Q.forEach((q, i) => { const h = dot(q, w); H[i][j] += h; for (let l = 0; l < w.length; l++) w[l] -= h * q[l]; });
    const h = norm(w); if (h === 0 || (stop && h < 1e-12 * size)) return { Q, H, stop: j + 1 }; H[j + 1][j] = h; Q.push(w.map((x) => x / h));
  }
  return { Q, H, stop: 0 };
}
const times = (A) => (x) => Float64Array.from(A, (r) => dot(r, x));
const chain = seq(0, 5, 5, (i) => seq(0, 5, 5, (j) => (i === j ? 2 : Math.abs(i - j) === 1 ? -1 : 0)));
export const STEPPED = {
  small: { label: '3 × 3', A: [[1, 1, 1], [0, 1, 3], [0, 0, 1]], b: [1, 1, 1] },
  mixed: { label: '6 × 6, no pattern', A: [[2, -1, 0, 3, 1, 0], [1, 1, -2, 0, 0, 2], [0, 3, 1, 1, -1, 0], [-1, 0, 2, 2, 0, 1], [0, 1, 0, -2, 1, 3], [2, 0, 1, 0, -1, 1]], b: [1, 0, 2, -1, 1, 1] },
  chain: { label: 'chain, start at one end', A: chain, b: [1, 0, 0, 0, 0, 0] },
  mirror: { label: 'chain, mirror-symmetric start', A: chain, b: [1, 0, 0, 0, 0, 1] },
};
/** Every elementary step of modified Gram–Schmidt Arnoldi, as frames. */
export function arnoldiFrames(key) {
  const { A, b } = STEPPED[key], n = A.length, mul = times(A), H = Array.from({ length: n + 1 }, () => new Array(n).fill(null)), Q = [], frames = [], push = (o) => frames.push({ H: H.map((r) => r.slice()), Q: Q.map((q) => [...q]), ...o });
  Q.push(Float64Array.from(b, (x) => x / norm(b))); push({ kind: 'start', line: 1, k: 0, lengths: [] });
  for (let k = 0; k < n; k++) {
    let w = mul(Q[k]); const size = norm(w), lengths = [size]; push({ kind: 'apply', line: 3, k, w: [...w], lengths: [...lengths] });
    for (let i = 0; i <= k; i++) { let h = dot(Q[i], w); if (Math.abs(h) < 1e-13 * size) h = 0; H[i][k] = h; w = w.map((x, l) => x - h * Q[i][l]); lengths.push(norm(w)); push({ kind: 'subtract', line: [5, 6], k, i, h, w: [...w], lengths: [...lengths] }); }
    const h = norm(w); if (h < 1e-12 * size) { H[k + 1][k] = 0; push({ kind: 'stop', line: 8, k, h: 0, lengths: [...lengths] }); break; }
    H[k + 1][k] = h; Q.push(w.map((x) => x / h)); push({ kind: 'scale', line: [7, 9], k, h, w: [...w], lengths: [...lengths] });
  }
  return frames;
}
/** Largest entry of |A Q_k − Q_(k+1) H̃_k| over the finished columns. */
export function gapOf(key, frame) { const mul = times(STEPPED[key].A), done = frame.kind === 'scale' || frame.kind === 'stop' ? frame.k + 1 : frame.k; let m = 0; for (let j = 0; j < done; j++) { const w = mul(frame.Q[j]); for (let l = 0; l < w.length; l++) { let s = 0; for (let i = Math.min(j + 1, frame.Q.length - 1); i >= 0; i--) s += frame.H[i][j] * frame.Q[i][l]; m = Math.max(m, Math.abs(w[l] - s)); } } return { done, gap: m }; }

/** Matrix from [row, column, value] triples. */
export const sparseApply = (T) => (x) => { const y = new Float64Array(x.length); for (const [i, j, a] of T) y[i] += a * x[j]; return y; };
export function quietMatrix(n = 100, seed = 3) { const r = rng(seed), A = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => (i === j ? 2 : 0) + 0.05 * normal(r))); return { apply: times(A), b: gaussVector(n, seed + 1), n }; }
export const LOSSK = 40;
/** Loss of orthogonality after k = 1..LOSSK vectors, the largest |q_i·q_j| of two different ones among them (closest), the table of |q_i·q_j| and the relation A Q = Q H, for one way of subtracting. */
export function loss(P, mode) {
  const { Q, H } = arnoldi(P.apply, P.b, LOSSK, mode, { stop: false }), G = Q.map((a, i) => Q.map((b, j) => Math.abs(dot(a, b) - (i === j ? 1 : 0)))), size = [], closest = []; let s = 0, top = 0;
  for (let k = 0; k < Q.length; k++) { for (let i = 0; i < k; i++) { s += 2 * G[i][k] ** 2; top = Math.max(top, G[i][k]); } s += G[k][k] ** 2; size.push(Math.sqrt(s)); closest.push(top); }
  const relation = []; let worst = 0; for (let j = 0; j < Q.length - 1; j++) { const w = P.apply(Q[j]); const size = norm(w); let top = 0; const sum = new Float64Array(w.length); for (let i = j + 1; i >= 0; i--) for (let l = 0; l < w.length; l++) sum[l] += H[i][j] * Q[i][l]; for (let l = 0; l < w.length; l++) top += (w[l] - sum[l]) ** 2; worst = Math.max(worst, Math.sqrt(top) / size); relation.push(worst); }
  return { G, size, closest, relation, Q, H };
}

/* ── 7.4: Ritz values ── */
/** Eigenvalues of an upper Hessenberg (or any, after reduction) real matrix, by the shifted QR algorithm in complex arithmetic: [[re, im], …]. */
export function hessEig(H0, k = H0.length) {
  const R = Array.from({ length: k }, (_, i) => Float64Array.from({ length: k }, (_, j) => (i <= j + 1 ? H0[i][j] : 0))), I = Array.from({ length: k }, () => new Float64Array(k)), out = []; let hi = k - 1, it = 0;
  const c = new Float64Array(k), sr = new Float64Array(k), si = new Float64Array(k);
  while (hi >= 0) {
    let l = hi; while (l > 0) { const s = Math.abs(R[l][l]) + Math.abs(I[l][l]) + Math.abs(R[l - 1][l - 1]) + Math.abs(I[l - 1][l - 1]); if (Math.hypot(R[l][l - 1], I[l][l - 1]) <= 1e-16 * (s || 1e-300)) { R[l][l - 1] = I[l][l - 1] = 0; break; } l--; }
    if (l === hi) { out.push([R[hi][hi], I[hi][hi]]); hi--; it = 0; continue; }
    // Wilkinson shift: eigenvalue of the last 2 × 2 block nearest to its corner entry
    const ar = R[hi - 1][hi - 1], ai = I[hi - 1][hi - 1], dr = R[hi][hi], di = I[hi][hi], br = R[hi - 1][hi], bi = I[hi - 1][hi], cr = R[hi][hi - 1], ci = I[hi][hi - 1];
    const pr = (ar - dr) / 2, pi = (ai - di) / 2, qr = pr * pr - pi * pi + br * cr - bi * ci, qi = 2 * pr * pi + br * ci + bi * cr, m = Math.hypot(qr, qi); let ur = Math.sqrt(Math.max(0, (m + qr) / 2)), ui = Math.sqrt(Math.max(0, (m - qr) / 2)) * (qi < 0 ? -1 : 1); if (pr * ur + pi * ui < 0) { ur = -ur; ui = -ui; }
    const er = pr + ur, ei = pi + ui, ee = er * er + ei * ei, gr = br * cr - bi * ci, gi = br * ci + bi * cr; let zr = dr, zi = di; if (ee > 0) { zr -= (gr * er + gi * ei) / ee; zi -= (gi * er - gr * ei) / ee; } if (++it % 11 === 0) { zr += Math.hypot(cr, ci); it > 400 && (() => { throw new Error('no convergence'); })(); }
    for (let i = l; i <= hi; i++) { R[i][i] -= zr; I[i][i] -= zi; }
    for (let j = l; j < hi; j++) { // rotation from the left on rows j, j+1
      const xr = R[j][j], xi = I[j][j], yr = R[j + 1][j], yi = I[j + 1][j], a = Math.hypot(xr, xi), t = Math.hypot(a, yr, yi); if (t === 0) { c[j] = 1; sr[j] = si[j] = 0; continue; } let fr = 1, fi = 0; if (a > 0) { fr = xr / a; fi = xi / a; } c[j] = a / t; sr[j] = (fr * yr + fi * yi) / t; si[j] = (fi * yr - fr * yi) / t; // s = phase(x)·conj(y)/t
      const A = R[j], B = I[j], C = R[j + 1], D = I[j + 1], cc = c[j], s1 = sr[j], s2 = si[j]; for (let q = j; q <= hi; q++) { const a1 = A[q], b1 = B[q], c1 = C[q], d1 = D[q]; A[q] = cc * a1 + s1 * c1 - s2 * d1; B[q] = cc * b1 + s1 * d1 + s2 * c1; C[q] = cc * c1 - s1 * a1 - s2 * b1; D[q] = cc * d1 - s1 * b1 + s2 * a1; }
    }
    for (let j = l; j < hi; j++) { const cc = c[j], s1 = sr[j], s2 = si[j]; for (let q = l; q <= Math.min(j + 1, hi); q++) { const a1 = R[q][j], b1 = I[q][j], c1 = R[q][j + 1], d1 = I[q][j + 1]; R[q][j] = cc * a1 + s1 * c1 + s2 * d1; I[q][j] = cc * b1 + s1 * d1 - s2 * c1; R[q][j + 1] = cc * c1 - s1 * a1 + s2 * b1; I[q][j + 1] = cc * d1 - s1 * b1 - s2 * a1; } }
    for (let i = l; i <= hi; i++) { R[i][i] += zr; I[i][i] += zi; }
  }
  return out;
}
/** Reduce a full real matrix to upper Hessenberg form (Householder), for its eigenvalues only. */
export function reduce(A0) {
  const n = A0.length, A = A0.map((r) => Float64Array.from(r));
  for (let k = 0; k < n - 2; k++) { const v = new Float64Array(n); let s = 0; for (let i = k + 1; i < n; i++) { v[i] = A[i][k]; s += v[i] ** 2; } s = Math.sqrt(s); if (s === 0) continue; v[k + 1] += v[k + 1] < 0 ? -s : s; const vv = dot(v, v); const w = new Float64Array(n); for (let i = k + 1; i < n; i++) if (v[i]) { const r = A[i]; for (let j = 0; j < n; j++) w[j] += v[i] * r[j]; } for (let i = k + 1; i < n; i++) { const f = (2 * v[i]) / vv, r = A[i]; for (let j = 0; j < n; j++) r[j] -= f * w[j]; } for (let i = 0; i < n; i++) { const r = A[i]; let q = 0; for (let j = k + 1; j < n; j++) q += r[j] * v[j]; q *= 2 / vv; for (let j = k + 1; j < n; j++) r[j] -= q * v[j]; } }
  return A;
}
/**
 * |last entry| of the unit eigenvector of H_k for the eigenvalue t. H_k has no zero under its diagonal, so there is one eigenvector per
 * eigenvalue, also for a multiple one: set y_k = 1 and read y_(k−1), …, y_1 from rows k, …, 2 of (H − t)y = 0.
 */
export function lastEntry(H, k, [tr, ti]) {
  const x = new Float64Array(k), y = new Float64Array(k); x[k - 1] = 1;
  for (let i = k - 1; i > 0; i--) {
    let a = tr * x[i] - ti * y[i], b = tr * y[i] + ti * x[i]; for (let q = i; q < k; q++) { a -= H[i][q] * x[q]; b -= H[i][q] * y[q]; }
    x[i - 1] = a / H[i][i - 1]; y[i - 1] = b / H[i][i - 1]; const s = Math.hypot(x[i - 1], y[i - 1]); if (s > 1e100) for (let q = i - 1; q < k; q++) { x[q] /= s; y[q] /= s; }
  }
  return Math.hypot(x[k - 1], y[k - 1]) / Math.hypot(norm(x), norm(y));
}
/** Hessenberg matrix with ones under the diagonal whose leading blocks have the prescribed eigenvalues (sets[k−1] has k real numbers). */
export function prescribed(sets) {
  const n = sets.length, H = Array.from({ length: n }, () => new Float64Array(n)), P = [[1]]; // ascending coefficients
  for (let k = 1; k <= n; k++) { let p = [1]; for (const t of sets[k - 1]) { const q = new Array(p.length + 1).fill(0); p.forEach((a, i) => { q[i + 1] += a; q[i] -= t * a; }); p = q; } const r = [0, ...P[k - 1]].map((a, i) => a - p[i]); for (let i = k; i >= 1; i--) { const c = r[i - 1]; H[i - 1][k - 1] = c; P[i - 1].forEach((a, j) => { r[j] -= c * a; }); } P.push(p); if (k < n) H[k][k - 1] = 1; }
  return H;
}
export const WISHES = [[5], [4, 6], [3, 5, 7], [2, 4, 6, 8], [1, 1.1, 1.2, 1.3, 1.4]];
/** The four test matrices of the first mode. `spectrum` is sorted from the outside in where that has a meaning. */
export const HUNTS = {
  row: () => { const d = [...seq(0, 1, 98), 1.2]; return { real: true, n: 100, max: 60, spectrum: d.map((x) => [x, 0]), apply: (x) => x.map((q, i) => d[i] * q), b: new Float64Array(100).fill(1) }; },
  cloud: () => { const n = 100, r = rng(5), A = Array.from({ length: n }, () => Float64Array.from({ length: n }, () => normal(r) / Math.sqrt(n) + 2 / n)); return { n, max: 60, spectrum: hessEig(reduce(A)), apply: times(A), b: gaussVector(n, 6) }; },
  shift: () => ({ n: 8, max: 8, spectrum: seq(0, 7, 7, (j) => [[1, 0], [Math.SQRT1_2, Math.SQRT1_2], [0, 1], [-Math.SQRT1_2, Math.SQRT1_2], [-1, 0], [-Math.SQRT1_2, -Math.SQRT1_2], [0, -1], [Math.SQRT1_2, -Math.SQRT1_2]][j]), apply: (x) => x.map((_, i) => x[(i + 7) % 8]), b: Float64Array.from([1, 0, 0, 0, 0, 0, 0, 0]) }),
  wish: () => { const H = prescribed(WISHES); return { real: true, n: 5, max: 5, spectrum: WISHES[4].map((x) => [x, 0]), apply: times(H), b: Float64Array.from([1, 0, 0, 0, 0]) }; },
};
export const away = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Ritz values for k = 1..max, each with its residual |h y_k|. */
export function hunt(P) {
  const { H, stop } = arnoldi(P.apply, P.b, Math.min(P.max, P.n)), top = stop || P.max, sets = []; for (let k = 1; k <= top; k++) { const h = H[k]?.[k - 1] ?? 0, sub = k === stop ? 0 : h; sets.push(hessEig(H, k).map((t) => ({ t, get residual() { const y = sub === 0 ? 0 : sub * lastEntry(H, k, t); Object.defineProperty(this, 'residual', { value: y }); return y; } }))); }
  return { H, stop, sets };
}
/** For one eigenvalue: error of the nearest Ritz value, and that value's residual, at every step. */
export const trace = (R, target) => R.sets.map((s) => { let best = s[0]; for (const q of s) if (away(q.t, target) < away(best.t, target)) best = q; return { error: away(best.t, target), residual: best.residual, t: best.t }; });

/** Second mode: eight eigenvalues and the weights of b on them; |p(A)b| for a monic p with the given zeros. */
export const EIGHT = [-3, -2.4, -1.5, -0.6, 0.4, 1.1, 2, 3], STARTS = { even: { label: 'the same on all eight', w: EIGHT.map(() => 1) }, right: { label: 'mostly on the right half', w: EIGHT.map((x) => (x > 0 ? 1 : 0.1)) }, four: { label: 'only on four of them', w: [1, 0, 0, 1, 0, 1, 0, 1] } };
export const grade8 = (key) => STARTS[key].w.filter((x) => x !== 0).length;
export function monic(key, roots) { const w = STARTS[key].w, l = norm(w); return norm(EIGHT.map((x, i) => (w[i] / l) * roots.reduce((p, r) => p * (x - r), 1))); }
export function ritz8(key, k) { const { H } = arnoldi((x) => x.map((q, i) => EIGHT[i] * q), Float64Array.from(STARTS[key].w), k); return hessEig(H, k).map((t) => t[0]).sort((a, b) => a - b); }

/** Third mode: eigenvalues −1 … 1 in equal steps on the diagonal and one number g on the diagonal above; residual and true distance of every Ritz value. */
export const LEAN = 40, LEANVALUES = seq(-1, 1, LEAN - 1);
export function lean(g, k, seed = 1) { const apply = (x) => x.map((q, i) => LEANVALUES[i] * q + (i + 1 < LEAN ? g * x[i + 1] : 0)), { H, Q } = arnoldi(apply, gaussVector(LEAN, seed), k), pts = hessEig(H, k).map((t) => { let d = Infinity; for (const x of LEANVALUES) d = Math.min(d, Math.hypot(t[0] - x, t[1])); return { t, residual: H[k][k - 1] * lastEntry(H, k, t), distance: d }; }); return { pts, H, Q, apply }; }
