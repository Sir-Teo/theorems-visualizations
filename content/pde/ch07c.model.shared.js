// Models for PDE 7.9–7.12: Laplace eigenvalues of polygons by spectral elements, tones of rectangles, discs, sectors and ellipses, and the transplantation between two drums.
// λ is always the eigenvalue of −Δ, never its square root. A 'fixed' edge is a Dirichlet edge (u = 0), a 'free' edge a Neumann edge (no slope across the edge).
const { PI } = Math;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ── Dense symmetric matrices, row by row in Float64Arrays ── */
/** A = L Lᵀ in place (lower triangle). */
export function chol(A, n) {
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = A[i * n + j]; const a = i * n, b = j * n; for (let k = 0; k < j; k++) s -= A[a + k] * A[b + k]; if (i === j) { if (!(s > 0)) throw new Error('matrix is not positive definite'); A[a + i] = Math.sqrt(s); } else A[a + j] = s / A[b + j]; }
  return A;
}
/** x ← L⁻¹x and x ← L⁻ᵀx for one vector. */
export function lower(L, n, x) { for (let i = 0; i < n; i++) { let s = x[i]; const a = i * n; for (let k = 0; k < i; k++) s -= L[a + k] * x[k]; x[i] = s / L[a + i]; } return x; }
export function upper(L, n, x) { for (let i = n - 1; i >= 0; i--) { const s = (x[i] /= L[i * n + i]), a = i * n; for (let k = 0; k < i; k++) x[k] -= L[a + k] * s; } return x; }
/** All eigenvalues of a symmetric matrix, rising, with vectors in the rows of `vec` (Householder reduction, then implicit QL). A is destroyed. */
export function symEig(A, n, vectors = true) {
  const d = new Float64Array(n), e = new Float64Array(n), z = A, at = (i, j) => i * n + j;
  for (let i = n - 1; i > 0; i--) {
    const l = i - 1; let h = 0, scale = 0;
    if (l > 0) {
      for (let k = 0; k <= l; k++) scale += Math.abs(z[at(i, k)]);
      if (scale === 0) e[i] = z[at(i, l)];
      else {
        for (let k = 0; k <= l; k++) { z[at(i, k)] /= scale; h += z[at(i, k)] ** 2; }
        let f = z[at(i, l)]; const g0 = f >= 0 ? -Math.sqrt(h) : Math.sqrt(h); e[i] = scale * g0; h -= f * g0; z[at(i, l)] = f - g0; f = 0;
        for (let j = 0; j <= l; j++) { if (vectors) z[at(j, i)] = z[at(i, j)] / h; let g = 0; for (let k = 0; k <= j; k++) g += z[at(j, k)] * z[at(i, k)]; for (let k = j + 1; k <= l; k++) g += z[at(k, j)] * z[at(i, k)]; e[j] = g / h; f += e[j] * z[at(i, j)]; }
        const hh = f / (h + h);
        for (let j = 0; j <= l; j++) { const f2 = z[at(i, j)], g = (e[j] -= hh * f2); for (let k = 0; k <= j; k++) z[at(j, k)] -= f2 * e[k] + g * z[at(i, k)]; }
      }
    } else e[i] = z[at(i, l)];
    d[i] = h;
  }
  d[0] = 0; e[0] = 0;
  for (let i = 0; i < n; i++) {
    if (vectors) { if (d[i]) for (let j = 0; j < i; j++) { let g = 0; for (let k = 0; k < i; k++) g += z[at(i, k)] * z[at(k, j)]; for (let k = 0; k < i; k++) z[at(k, j)] -= g * z[at(k, i)]; } d[i] = z[at(i, i)]; z[at(i, i)] = 1; for (let j = 0; j < i; j++) z[at(j, i)] = z[at(i, j)] = 0; } else d[i] = z[at(i, i)];
  }
  if (vectors) for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const t = z[at(i, j)]; z[at(i, j)] = z[at(j, i)]; z[at(j, i)] = t; } // rows are vectors from here on
  for (let i = 1; i < n; i++) e[i - 1] = e[i]; e[n - 1] = 0;
  for (let l = 0; l < n; l++) for (let it = 0; ; it++) {
    let m = l; for (; m < n - 1; m++) { const dd = Math.abs(d[m]) + Math.abs(d[m + 1]); if (Math.abs(e[m]) <= 2.3e-16 * dd) break; } if (m === l) break; if (it > 60) throw new Error('no convergence');
    let g = (d[l + 1] - d[l]) / (2 * e[l]), r = Math.hypot(g, 1); g = d[m] - d[l] + e[l] / (g + (g >= 0 ? r : -r)); let s = 1, c = 1, p = 0, i = m - 1;
    for (; i >= l; i--) {
      let f = s * e[i]; const b = c * e[i]; e[i + 1] = r = Math.hypot(f, g); if (r === 0) { d[i + 1] -= p; e[m] = 0; break; } s = f / r; c = g / r; g = d[i + 1] - p; r = (d[i] - g) * s + 2 * c * b; p = s * r; d[i + 1] = g + p; g = c * r - b;
      if (vectors) { const a = i * n, q = a + n; for (let k = 0; k < n; k++) { f = z[q + k]; z[q + k] = s * z[a + k] + c * f; z[a + k] = c * z[a + k] - s * f; } }
    }
    if (r === 0 && i >= l) continue; d[l] -= p; e[l] = g; e[m] = 0;
  }
  const order = Array.from(d.keys()).sort((a, b) => d[a] - d[b]); return { values: order.map((i) => d[i]), vec: vectors ? order.map((i) => z.slice(i * n, i * n + n)) : null };
}
/** K x = λ M x, both symmetric, M positive definite. K and M are kept. */
export function pencil(K, M, n, vectors = true) {
  const L = chol(M.slice(), n), C = K.slice(), row = new Float64Array(n);
  for (let j = 0; j < n; j++) lower(L, n, C.subarray(j * n, j * n + n)); // rows: C = K L⁻ᵀ
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const t = C[i * n + j]; C[i * n + j] = C[j * n + i]; C[j * n + i] = t; }
  for (let j = 0; j < n; j++) lower(L, n, C.subarray(j * n, j * n + n));
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { row[0] = (C[i * n + j] + C[j * n + i]) / 2; C[i * n + j] = C[j * n + i] = row[0]; }
  const r = symEig(C, n, vectors); if (vectors) r.vec.forEach((x) => upper(L, n, x)); return r;
}

/* ── Spectral elements: polynomials of degree p on quadrilaterals, joined without gaps ── */
const legendre = (p, x) => { let a = 1, b = x; if (p === 0) return [1, 0]; for (let k = 1; k < p; k++) { const c = ((2 * k + 1) * x * b - k * a) / (k + 1); a = b; b = c; } return [b, a]; };
const RULE = {};
/** Nodes for polynomials of degree p on [−1, 1], ends included; Gauss points and weights; values B and slopes D of the basis at those points. */
export function rule(p, extra = 2) {
  const key = `${p}|${extra}`; if (RULE[key]) return RULE[key]; const nodes = [], g = [], w = [], q = p + 1 + extra;
  for (let i = 0; i <= p; i++) { let x = -Math.cos((PI * i) / p); if (i && i < p) for (let k = 0; k < 60; k++) { const [P, Q] = legendre(p, x), d1 = (p * (Q - x * P)) / (1 - x * x), d2 = (2 * x * d1 - p * (p + 1) * P) / (1 - x * x), s = d1 / d2; x -= s; if (Math.abs(s) < 1e-15) break; } nodes.push(i === 0 ? -1 : i === p ? 1 : x); }
  for (let i = 0; i < q; i++) { let x = -Math.cos((PI * (i + 0.75)) / (q + 0.5)), d = 1; for (let k = 0; k < 60; k++) { const [P, Q] = legendre(q, x); d = (q * (Q - x * P)) / (1 - x * x); const s = P / d; x -= s; if (Math.abs(s) < 1e-15) break; } g.push(x); w.push(2 / ((1 - x * x) * d * d)); }
  const bary = nodes.map((a, i) => nodes.reduce((t, b, j) => (j === i ? t : t / (a - b)), 1));
  const slope = nodes.map((a, i) => nodes.map((b, j) => (i === j ? 0 : bary[j] / bary[i] / (a - b)))); slope.forEach((r, i) => { r[i] = -r.reduce((s, x) => s + x, 0); });
  const values = (x, out = new Float64Array(p + 1)) => { let s = 0; for (let j = 0; j <= p; j++) { const d = x - nodes[j]; if (Math.abs(d) < 1e-14) { out.fill(0); out[j] = 1; return out; } out[j] = bary[j] / d; s += out[j]; } for (let j = 0; j <= p; j++) out[j] /= s; return out; };
  const B = g.map((x) => values(x)), D = B.map((r) => nodes.map((_, j) => r.reduce((s, x, i) => s + x * slope[i][j], 0))); return (RULE[key] = { p, q, nodes, g, w, B, D, values });
}
const corner = (Q, s, t) => { const a = (1 - s) * (1 - t) / 4, b = (1 + s) * (1 - t) / 4, c = (1 + s) * (1 + t) / 4, d = (1 - s) * (1 + t) / 4; return [a * Q[0][0] + b * Q[1][0] + c * Q[2][0] + d * Q[3][0], a * Q[0][1] + b * Q[1][1] + c * Q[2][1] + d * Q[3][1]]; };
/**
 * Stiffness K = ∫∇φᵢ·∇φⱼ and mass M = ∫φᵢφⱼ on convex quadrilaterals. `fixed(x, y)` marks nodes where u = 0.
 * The trial functions are continuous and vanish on the fixed edges, so each value is an upper bound up to quadrature and rounding.
 */
export function elements(quads, p, fixed = () => false) {
  const R = rule(p), { q, w, B, D, nodes } = R, m = p + 1, ids = new Map(), pts = [], cells = [];
  for (const Q of quads) { const c = new Int32Array(m * m); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const [x, y] = corner(Q, nodes[i], nodes[j]), kx = Math.round(x * 1e7), ky = Math.round(y * 1e7); let id; for (let a = -1; a <= 1 && id === undefined; a++) for (let b = -1; b <= 1 && id === undefined; b++) id = ids.get(`${kx + a},${ky + b}`); if (id === undefined) { id = pts.length; pts.push([x, y]); ids.set(`${kx},${ky}`, id); } c[i * m + j] = id; } cells.push(c); }
  const free = new Int32Array(pts.length); let n = 0; pts.forEach(([x, y], i) => { free[i] = fixed(x, y) ? -1 : n++; }); const K = new Float64Array(n * n), M = new Float64Array(n * n), N = m * m, k0 = new Float64Array(N * N), m0 = new Float64Array(N * N), T = Array.from({ length: 5 }, () => new Float64Array(m * m));
  quads.forEach((Q, e) => {
    k0.fill(0); m0.fill(0);
    for (let a = 0; a < q; a++) { // first the sum over one direction, then the other
      T.forEach((t) => t.fill(0));
      for (let b = 0; b < q; b++) {
        const s = R.g[a], t = R.g[b], xs = ((1 - t) * (Q[1][0] - Q[0][0]) + (1 + t) * (Q[2][0] - Q[3][0])) / 4, ys = ((1 - t) * (Q[1][1] - Q[0][1]) + (1 + t) * (Q[2][1] - Q[3][1])) / 4, xt = ((1 - s) * (Q[3][0] - Q[0][0]) + (1 + s) * (Q[2][0] - Q[1][0])) / 4, yt = ((1 - s) * (Q[3][1] - Q[0][1]) + (1 + s) * (Q[2][1] - Q[1][1])) / 4, J = Math.abs(xs * yt - ys * xt), W = w[a] * w[b], ss = (W * (xt * xt + yt * yt)) / J, st = (-W * (xs * xt + ys * yt)) / J, tt = (W * (xs * xs + ys * ys)) / J, Bb = B[b], Db = D[b];
        for (let j = 0; j < m; j++) for (let l = 0; l < m; l++) { const c = j * m + l, bb = Bb[j] * Bb[l]; T[0][c] += ss * bb; T[1][c] += st * Bb[j] * Db[l]; T[2][c] += st * Db[j] * Bb[l]; T[3][c] += tt * Db[j] * Db[l]; T[4][c] += W * J * bb; }
      }
      const [t0, t1, t2, t3, t4] = T, Ba = B[a], Da = D[a];
      for (let i = 0; i < m; i++) for (let k = 0; k <= i; k++) { const dd = Da[i] * Da[k], db = Da[i] * Ba[k], bd = Ba[i] * Da[k], bb = Ba[i] * Ba[k]; for (let j = 0; j < m; j++) { const r = (i * m + j) * N + k * m, c = j * m; for (let l = 0; l < m; l++) { k0[r + l] += dd * t0[c + l] + db * t1[c + l] + bd * t2[c + l] + bb * t3[c + l]; m0[r + l] += bb * t4[c + l]; } } }
    }
    const idx = Array.from(cells[e], (i) => free[i]);
    for (let u = 0; u < N; u++) if (idx[u] >= 0) for (let v = 0; v < N; v++) { if (idx[v] < 0 || idx[v] > idx[u]) continue; const c = ((v / m) | 0) <= ((u / m) | 0) ? u * N + v : v * N + u; K[idx[u] * n + idx[v]] += k0[c]; M[idx[u] * n + idx[v]] += m0[c]; }
  });
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { K[j * n + i] = K[i * n + j]; M[j * n + i] = M[i * n + j]; }
  return { quads, p, cells, pts, free, n, K, M };
}
/** All eigenvalues of the element matrices; vectors belong to the free nodes. */
export const tones = (E, vectors = true) => pencil(E.K, E.M, E.n, vectors);
/** The lowest eigenvalue only, by inverse iteration (fixed edges, so K is positive definite). */
export function ground(E, tol = 1e-11) {
  const { n, K, M } = E, L = chol(K.slice(), n), y = new Float64Array(n); let x = new Float64Array(n).fill(1), last = Infinity, value = 0;
  for (let it = 0; it < 80; it++) { for (let i = 0; i < n; i++) { let s = 0; const a = i * n; for (let k = 0; k < n; k++) s += M[a + k] * x[k]; y[i] = s; } const b = y.slice(); upper(L, n, lower(L, n, y)); let u = 0, l = 0; for (let i = 0; i < n; i++) u += y[i] * b[i]; for (let i = 0; i < n; i++) { let s = 0; const a = i * n; for (let k = 0; k < n; k++) s += M[a + k] * y[k]; l += s * y[i]; } value = u / l; const c = 1 / Math.sqrt(l); x = y.map((t) => t * c); if (Math.abs(last - value) < tol * value) break; last = value; }
  return { value, vec: x };
}
/** The function with the given values at the free nodes, as f(x, y); NaN outside. */
export function field(E, vec) {
  const { quads, p, cells, free } = E, R = rule(p), m = p + 1, U = cells.map((c) => Float64Array.from(c, (i) => (free[i] < 0 ? 0 : vec[free[i]]))), box = quads.map((Q) => [Math.min(...Q.map((a) => a[0])), Math.max(...Q.map((a) => a[0])), Math.min(...Q.map((a) => a[1])), Math.max(...Q.map((a) => a[1]))]), bs = new Float64Array(m), bt = new Float64Array(m); let near = 0;
  const tryIn = (e, x, y) => {
    const Q = quads[e], b = box[e]; if (x < b[0] - 1e-9 || x > b[1] + 1e-9 || y < b[2] - 1e-9 || y > b[3] + 1e-9) return NaN; let s = 0, t = 0;
    for (let k = 0; k < 12; k++) { const [X, Y] = corner(Q, s, t), xs = ((1 - t) * (Q[1][0] - Q[0][0]) + (1 + t) * (Q[2][0] - Q[3][0])) / 4, ys = ((1 - t) * (Q[1][1] - Q[0][1]) + (1 + t) * (Q[2][1] - Q[3][1])) / 4, xt = ((1 - s) * (Q[3][0] - Q[0][0]) + (1 + s) * (Q[2][0] - Q[1][0])) / 4, yt = ((1 - s) * (Q[3][1] - Q[0][1]) + (1 + s) * (Q[2][1] - Q[1][1])) / 4, J = xs * yt - ys * xt, dx = x - X, dy = y - Y, a = (dx * yt - dy * xt) / J, c = (dy * xs - dx * ys) / J; s = clamp(s + a, -1.5, 1.5); t = clamp(t + c, -1.5, 1.5); if (Math.abs(a) + Math.abs(c) < 1e-10) break; }
    if (!(Math.abs(s) <= 1 + 1e-7 && Math.abs(t) <= 1 + 1e-7)) return NaN; R.values(s, bs); R.values(t, bt); const u = U[e]; let z = 0; for (let i = 0; i < m; i++) { let r = 0; const a = i * m; for (let j = 0; j < m; j++) r += bt[j] * u[a + j]; z += bs[i] * r; } return z;
  };
  return (x, y) => { let z = tryIn(near, x, y); if (z === z) return z; for (let e = 0; e < quads.length; e++) { if (e === near) continue; z = tryIn(e, x, y); if (z === z) { near = e; return z; } } return NaN; };
}

/* ── Polygons ── */
export const area = (P) => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0) / 2;
export const perimeter = (P) => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + Math.hypot(b[0] - a[0], b[1] - a[1]); }, 0);
export const centroid = (P) => { let x = 0, y = 0; const A = area(P); P.forEach((a, i) => { const b = P[(i + 1) % P.length], c = a[0] * b[1] - a[1] * b[0]; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c; }); return [x / (6 * A), y / (6 * A)]; };
/** Is every turn at a corner to the left by more than a hair, so that the polygon is convex and runs anticlockwise? */
export const convex = (P, eps = 1e-3) => P.every((b, i) => { const a = P[(i + P.length - 1) % P.length], c = P[(i + 1) % P.length], u = [b[0] - a[0], b[1] - a[1]], w = [c[0] - b[0], c[1] - b[1]]; return u[0] * w[1] - u[1] * w[0] > eps * (Math.hypot(...u) * Math.hypot(...w) + 1e-12); }) && Math.abs(P.reduce((s, b, i) => { const a = P[(i + P.length - 1) % P.length], c = P[(i + 1) % P.length]; return s + Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])); }, 0) - 2 * PI) < 1e-6;
/** Can the centre of gravity see every edge from the inside? */
export const starry = (P, eps = 0.02) => { const A = area(P); if (!(A > 1e-3)) return false; const c = centroid(P); return P.every((a, i) => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = (a[0] - c[0]) * (b[1] - c[1]) - (a[1] - c[1]) * (b[0] - c[0]); return L > 0.02 * Math.sqrt(A) && t > eps * L * Math.sqrt(A); }); };
/** Three quadrilaterals for each triangle from the centre to an edge. */
export function fan(P) { const c = centroid(P), mid = (...q) => [q.reduce((s, a) => s + a[0], 0) / q.length, q.reduce((s, a) => s + a[1], 0) / q.length], out = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], m = mid(a, b, c), ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); out.push([a, ab, m, ca], [ab, b, bc, m], [ca, m, bc, c]); }); return out; }
/** Does the point lie on the outline? */
export const onEdge = (P) => { const E = P.map((a, i) => { const b = P[(i + 1) % P.length]; return [a[0], a[1], b[0] - a[0], b[1] - a[1], Math.hypot(b[0] - a[0], b[1] - a[1])]; }); return (x, y) => E.some(([u, v, p, q, L]) => Math.abs((x - u) * q - (y - v) * p) < 1e-7 * L && (x - u) * p + (y - v) * q > -1e-7 && (x - u) * p + (y - v) * q < L * L + 1e-7); };
export const regular = (n, R = 1) => Array.from({ length: n }, (_, i) => { const a = PI / 2 + PI / n + (2 * PI * i) / n; return [R * Math.cos(a), R * Math.sin(a)]; });
/** Lowest eigenvalue of a polygon with fixed edges, whose centre of gravity sees all of it. */
export function polygonGround(P, p = 5) { const E = elements(fan(P), p, onEdge(P)), g = ground(E); return { value: g.value, E, vec: g.vec }; }
/** Low eigenvalues of one convex quadrilateral with all edges fixed or all free. */
export function quadTones(Q, free, p = 12, vectors = true) { const E = elements([Q], p, free ? () => false : onEdge(Q)), r = tones(E, vectors); if (free) r.values[0] = 0; return { ...r, E }; }

/* ── Rectangles ── */
/** Eigenvalues up to `top` of the a × b rectangle, rising, as [λ, m, n]. */
export function boxTones(a, b, top, free = false) { const out = [], s = free ? 0 : 1; for (let m = s; ; m++) { const u = (m * PI) / a; if (u * u > top) break; for (let n = s; ; n++) { const z = u * u + ((n * PI) / b) ** 2; if (z > top) break; out.push([z, m, n]); } } return out.sort((x, y) => x[0] - y[0]); }
/** The longest rectangle of width w that fits along the diagonal of the unit square. */
export const diagonal = (w) => { const L = Math.SQRT2 - w, c = Math.SQRT1_2, f = (s, t) => [0.5 + c * (s * L - t * w) / 2, 0.5 + c * (s * L + t * w) / 2]; return [f(-1, -1), f(1, -1), f(1, 1), f(-1, 1)]; };

/* ── Discs and sectors ── */
/** J₀(x) … J_n(x) by the recurrence run downwards. */
export function besselRow(n, x) { const J = new Float64Array(n + 2); if (x === 0) { J[0] = 1; return J; } const top = 2 * Math.ceil((Math.max(n, x) + 18 + 3 * Math.cbrt(Math.max(n, x) + 1)) / 2); let a = 0, b = 1e-300, s = 0; for (let k = top; k > 0; k--) { const c = ((2 * k) / x) * b - a; a = b; b = c; if (k - 1 <= n + 1) J[k - 1] = c; if ((k - 1) % 2 === 0) s += k === 1 ? c : 2 * c; if (Math.abs(b) > 1e200) { a *= 1e-200; b *= 1e-200; s *= 1e-200; for (let i = k - 1; i <= n + 1; i++) J[i] *= 1e-200; } } for (let i = 0; i < J.length; i++) J[i] /= s; return J; }
/**
 * Tones of the unit disc with √λ ≤ top, rising, as [λ, m, k]: k-th positive zero of J_m (fixed edge) or of J_m′ (free edge, where the constant has λ = 0).
 * For m > 0 each one is listed twice, as m and −m, for the cosine and the sine.
 */
export function discTones(top, free = false) {
  const h = 0.1, N = Math.ceil(top) + 2, out = []; let last = null; const pick = (J, m) => (free ? (m ? (J[m - 1] - J[m + 1]) / 2 : -J[1]) : J[m]), order = Math.floor(top), count = new Int32Array(order + 1), add = (z, m) => { count[m]++; out.push([z * z, m, count[m]]); if (m) out.push([z * z, -m, count[m]]); };
  if (free) add(0, 0);
  for (let i = 1; i <= Math.ceil(top / h) + 1; i++) { const x = i * h, J = besselRow(N, x); if (last) for (let m = 0; m <= order; m++) { let fa = pick(last, m), fb = pick(J, m); if (fa * fb < 0) { let a = x - h, b = x; for (let k = 0; k < 60 && b - a > 1e-12; k++) { let c = b - (fb * (b - a)) / (fb - fa); if (!(c > a && c < b)) c = (a + b) / 2; const fc = pick(besselRow(m + 1, c), m); if (fc === 0) { a = b = c; break; } if (fc * fb < 0) { a = b; fa = fb; } else fa /= 2; b = c; fb = fc; if (a > b) { const t = a, u = fa; a = b; fa = fb; b = t; fb = u; } } const z = (a + b) / 2; if (z <= top) add(z, m); } } last = J; }
  return out.sort((a, b) => a[0] - b[0]);
}
/** The curve under which the dots of the disc lie: k ≤ G(m) + ¼ (fixed) or ¾ (free) nearly; its area over −x ≤ m ≤ x is x²/4. */
export const discCurve = (m, x) => { const a = Math.abs(m); return a >= x ? 0 : (Math.sqrt(x * x - a * a) - a * Math.acos(a / x)) / PI; };
export const J01 = 2.404825557695773, J11 = 3.8317059702075125, J21 = 5.135622301840683, J31 = 6.380161895923984, SLOW = 1.8411837813406593; // zeros of J0, J1, J2, J3 and of J1′

/* ── Counting ── */
/** How many of the rising values are ≤ L (with multiplicity). */
export function upTo(list, L) { let a = 0, b = list.length; while (a < b) { const m = (a + b) >> 1; if (list[m] <= L) a = m + 1; else b = m; } return a; }
export const weyl = (A, L, x, free = false) => ({ area: (A * x) / (4 * PI), two: (A * x) / (4 * PI) + ((free ? 1 : -1) * L * Math.sqrt(x)) / (4 * PI) });

/* ── Shapes at equal area ── */
/** λ₁·area of the ellipse with axis ratio s: trial functions (1 − r²)·x²ⁱy²ʲ on the disc, stretched. */
const disc = (() => { let T; return (deg) => { if (T?.deg === deg) return T; const f = []; for (let i = 0; i <= deg; i++) for (let j = 0; i + j <= deg; j++) f.push([2 * i, 2 * j]); const n = f.length, X = new Float64Array(n * n), Y = X.slice(), M = X.slice(), R = rule(2 * deg + 3), na = 4 * deg + 8; for (let a = 0; a < R.q; a++) for (let b = 0; b < na; b++) { const r = (R.g[a] + 1) / 2, t = ((b + 0.5) * PI) / 2 / na, w = R.w[a] * r, x = r * Math.cos(t), y = r * Math.sin(t), q = 1 - r * r, v = f.map(([i, j]) => { const z = x ** i * y ** j; return [q * z, -2 * x * z + (i ? q * i * x ** (i - 1) * y ** j : 0), -2 * y * z + (j ? q * j * x ** i * y ** (j - 1) : 0)]; }); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { M[i * n + j] += w * v[i][0] * v[j][0]; X[i * n + j] += w * v[i][1] * v[j][1]; Y[i * n + j] += w * v[i][2] * v[j][2]; } } return (T = { deg, f, n, X, Y, M }); }; })();
export function ellipse(s, deg = 5) { const T = disc(deg), K = T.X.map((x, i) => x / s + T.Y[i] * s), r = pencil(K, T.M, T.n), c = r.vec[0], a = Math.sqrt(s); return { value: PI * r.values[0], a, b: 1 / a, at: (x, y) => { const X = x / a, Y = y * a, q = 1 - X * X - Y * Y; if (q < 0) return NaN; let z = 0; T.f.forEach(([i, j], k) => { z += c[k] * X ** i * Y ** j; }); return q * z; } }; }
/** Values of λ·area for two separate discs that share one area as t : 1 − t (first `count` tones of the pair). */
export function twoDiscs(t, count = 3) { const out = []; for (const [s, side] of [[t, 0], [1 - t, 1]]) if (s > 1e-9) for (const [z, m] of [[J01, 1], [J11, 2], [J21, 2]]) for (let i = 0; i < m; i++) out.push([(PI * z * z) / s, side, i]); return out.sort((a, b) => a[0] - b[0]).slice(0, count); }

/* ── Two drums from seven tiles ── */
// Same place in the list of corners = same point of the tile. Legs have length 1. Side k lies opposite corner k.
export const TILES = {
  A: [[[0, 0], [1, 0], [0, 1]], [[1, -1], [1, 0], [2, -1]], [[2, -2], [1, -2], [2, -1]], [[0, 0], [-1, 0], [0, -1]], [[0, 0], [1, 0], [0, -1]], [[1, -1], [1, -2], [2, -1]], [[1, -1], [1, 0], [0, -1]]],
  B: [[[0, 0], [1, 0], [0, 1]], [[1, -1], [1, -2], [0, -1]], [[0, 0], [1, 0], [0, -1]], [[1, 1], [1, 0], [0, 1]], [[1, -1], [1, 0], [0, -1]], [[1, -1], [1, -2], [2, -1]], [[0, 0], [-1, 0], [0, 1]]],
};
export const OUTLINE = { A: [[-1, 0], [0, -1], [1, -1], [1, -2], [2, -2], [2, -1], [0, 1], [0, 0]], B: [[-1, 0], [0, 0], [0, -1], [1, -2], [2, -1], [1, -1], [1, 1], [0, 1]] };
/** Row: tile of B; column: tile of A. For fixed edges; for free edges take all signs plus. */
export const CARRY = [[0, 1, 1, 0, 1, 0, 0], [1, -1, 0, 1, 0, 0, 0], [1, 0, -1, 0, 0, 0, 1], [0, -1, 0, 0, 0, 1, 1], [-1, 0, 0, 0, 1, -1, 0], [0, 0, 0, -1, 1, 0, -1], [0, 0, -1, 1, 0, 1, 0]];
/** next[k][i]: the tile across side k of tile i, or i itself where that side is an outer edge. */
export const neighbours = (T) => [0, 1, 2].map((k) => T.map((t, i) => { const s = [t[(k + 1) % 3], t[(k + 2) % 3]].map(String), j = T.findIndex((u, n) => n !== i && [u[(k + 1) % 3], u[(k + 2) % 3]].map(String).every((c, q) => c === s[q])); return j < 0 ? i : j; }));
export const NEXT = { A: neighbours(TILES.A), B: neighbours(TILES.B) };
/**
 * The check of all sides of drum B, by the signs alone. Fold the neighbour's sum over the common side: in drum A a piece continues as the piece across its side k, or, at an outer edge, as minus itself (fixed) or plus itself (free).
 * A seam is good if this turns the sum of one tile into the sum of the other; an outer edge is good if it turns the sum into its own negative (fixed) or into itself (free).
 */
export function seams(T, free = false) { const out = [], s0 = free ? 1 : -1; for (let k = 0; k < 3; k++) for (let i = 0; i < 7; i++) { const j = NEXT.B[k][i]; if (j < i) continue; const turned = new Array(7).fill(0); T[i].forEach((c, a) => { const b = NEXT.A[k][a]; turned[b] += b === a ? s0 * c : c; }); const want = j === i ? T[i].map((c) => s0 * c) : T[j]; out.push({ side: k, i, j, outer: j === i, ok: turned.every((c, a) => c === want[a]) }); } return out; }
/** Each tile carries values at 66 points, crowded towards its sides so that the polynomial of degree ten through them does not swing. Entries: weights of the three corners. */
export const DEG = 10, PLACE = (() => { const v = rule(DEG).nodes.map((x) => (1 + x) / 2), out = []; for (let a = 0; a <= DEG; a++) for (let b = 0; b <= DEG - a; b++) { const c = DEG - a - b; out.push([(1 + 2 * v[a] - v[b] - v[c]) / 3, (1 + 2 * v[b] - v[a] - v[c]) / 3, (1 + 2 * v[c] - v[a] - v[b]) / 3]); } return out; })();
const P0 = new Float64Array(DEG + 1), P1 = new Float64Array(DEG + 1), rise = (z, out) => { const x = 2 * z - 1; out[0] = 1; out[1] = x; for (let k = 1; k < DEG; k++) out[k + 1] = ((2 * k + 1) * x * out[k] - k * out[k - 1]) / (k + 1); return out; };
/** Matrix that turns 66 values into the coefficients of Pᵢ(2a − 1)·Pⱼ(2b − 1). */
const TURN = (() => { const n = PLACE.length, A = PLACE.map(([a, b], r) => { rise(a, P0); rise(b, P1); const row = new Float64Array(2 * n); let k = 0; for (let i = 0; i <= DEG; i++) for (let j = 0; j <= DEG - i; j++) row[k++] = P0[i] * P1[j]; row[n + r] = 1; return row; }); for (let c = 0; c < n; c++) { let p = c; for (let r = c; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c]; for (let k = c; k < 2 * n; k++) A[c][k] /= d; for (let r = 0; r < n; r++) if (r !== c && A[r][c]) { const f = A[r][c]; for (let k = c; k < 2 * n; k++) A[r][k] -= f * A[c][k]; } } return A.map((r) => r.slice(n)); })();
/** Coefficients for all seven tiles from 7 × 66 values. */
export const coefficients = (values) => { const out = new Float64Array(462); for (let t = 0; t < 7; t++) for (let i = 0; i < 66; i++) { let s = 0; for (let k = 0; k < 66; k++) s += TURN[i][k] * values[66 * t + k]; out[66 * t + i] = s; } return out; };
/** The function on tile t at the weights (a, b, 1 − a − b) of its corners. */
export function inTile(coef, t, a, b) { rise(a, P0); rise(b, P1); let z = 0, n = 66 * t; for (let i = 0; i <= DEG; i++) { let s = 0; for (let j = 0; j <= DEG - i; j++) s += coef[n++] * P1[j]; z += s * P0[i]; } return z; }
/** Weights of the corners at a point of the plane. */
export const weights = ([p, q, r], x, y) => { const d = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), b = ((x - p[0]) * (r[1] - p[1]) - (y - p[1]) * (r[0] - p[0])) / d, c = ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) / d; return [1 - b - c, b, c]; };
/** The function on a drum given by its 7 × 66 coefficients; NaN outside. `only(i)` can leave tiles out. */
export const onDrum = (tiles, coef, only = () => true) => (x, y) => { for (let i = 0; i < 7; i++) { const [a, b, c] = weights(tiles[i], x, y); if (a > -1e-9 && b > -1e-9 && c > -1e-9) return only(i) ? inTile(coef, i, a, b) : NaN; } return NaN; };
/** Values on drum B made from values on drum A. */
export function carry(values, T = CARRY) { const out = new Float64Array(462); for (let i = 0; i < 7; i++) for (let a = 0; a < 7; a++) if (T[i][a]) for (let k = 0; k < 66; k++) out[66 * i + k] += T[i][a] * values[66 * a + k]; return out; }
/** Largest jump of the function across the seams of a drum, and largest value on its outer edge, read at the grid points. */
export function mismatch(name, values) { let seam = 0, edge = 0; NEXT[name].forEach((next, k) => next.forEach((j, i) => PLACE.forEach((w, n) => { if (w[k] > 1e-12) return; if (j === i) edge = Math.max(edge, Math.abs(values[66 * i + n])); else seam = Math.max(seam, Math.abs(values[66 * i + n] - values[66 * j + n])); }))); return { seam, edge }; }
/** Sum of e^(−λt) over a list of eigenvalues λ. */
export const heatTrace = (list, t) => list.reduce((s, z) => s + Math.exp(-z * t), 0);
/** Contribution of a corner with inner angle a (radians) to the constant term. */
export const cornerTerm = (a) => (PI * PI - a * a) / (24 * PI * a);
