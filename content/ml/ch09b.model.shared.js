// Models for ML 9.2, 9.3, 9.3a, 9.3c and 9.3e. Every sign, tie and count of 9.2 and 9.3 is decided in whole numbers.
import { legendre } from './ch07b.model.shared.js';

export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
/** A seeded generator (Lehmer), so that every reader sees the same draws. */
export function random(seed) { let z = ((Math.imul(seed + 1, 48271) >>> 0) % 2147483646) + 1; const next = () => ((z = (z * 48271) % 2147483647) - 1) / 2147483646; for (let i = 0; i < 5; i++) next(); return next; }
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
/** Divide by the common factor; the first entry that is not 0 becomes positive. */
export function reduce(a) { const g = a.reduce(gcd, 0) || 1, s = Math.sign(a.find((x) => x) ?? 1); return a.map((x) => (x * s) / g + 0); }
export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];

/* ── 9.2 and 9.3: lines, directions and labellings ── */
/** Whole-number vector close to 1000·(cos, sin) of an angle in degrees. */
export const ray = (deg) => [Math.round(1000 * Math.cos((deg * Math.PI) / 180)) + 0, Math.round(1000 * Math.sin((deg * Math.PI) / 180)) + 0];
const upper = (u) => (u[1] > 0 || (u[1] === 0 && u[0] > 0) ? 0 : 1);
/**
 * Turn w once round. For the vectors vs, the sign of ⟨w, v⟩ changes only where w is perpendicular to some v.
 * Returns the open arcs between those directions, each with a whole-number w inside it.
 */
export function arcs(vs) {
  const rays = []; for (const [x, y] of vs) for (const u of [[-y, x], [y, -x]]) { const g = gcd(...u); if (!g) continue; const r = [u[0] / g + 0, u[1] / g + 0]; if (!rays.some((q) => q[0] === r[0] && q[1] === r[1])) rays.push(r); }
  if (!rays.length) return [{ from: 0, to: 360, w: [1000, 0] }];
  rays.sort((a, b) => upper(a) - upper(b) || -Math.sign(cross(a, b))); const deg = (u) => ((Math.atan2(u[1], u[0]) * 180) / Math.PI + 360) % 360;
  return rays.map((a, i) => {
    const b = rays[(i + 1) % rays.length], from = deg(a); let to = deg(b); if (to <= from) to += 360;
    let w = ray((from + to) / 2); if (!(cross(a, w) > 0 && (rays.length === 2 || cross(w, b) > 0))) w = rays.length === 2 ? [-a[1], a[0]] : [a[0] + b[0], a[1] + b[1]]; // the rounded middle, or an exact inner vector if it misses
    return { from, to, w };
  });
}
export const signs = (w, xs) => xs.map((x) => Math.sign(dot(w, x)));
/** Labellings as bit masks: bit i is 1 when point i gets +. */
export const maskOf = (s) => s.reduce((m, x, i) => m + (x > 0 ? 2 ** i : 0), 0);
export const signsOf = (m, n) => Array.from({ length: n }, (_, i) => ((m >> i) & 1 ? 1 : -1));
/** 9.2: labellings of plane vectors by lines through the origin: mask → w. */
export function homogeneous(xs) { const out = new Map(); for (const a of arcs(xs)) { const s = signs(a.w, xs); if (s.every(Boolean)) out.set(maskOf(s), a.w); } return out; }
/** Cover's count: N points in general position, lines (planes) through the origin of d-space. */
export function cover(N, d) { let s = 0, b = 1; for (let k = 0; k < d && k < N; k++) { s += b; b = (b * (N - 1 - k)) / (k + 1); } return 2 * Math.round(s); }

/** Whole-number determinant (Bareiss: every division is exact). */
export function det(A) {
  const M = A.map((r) => [...r]), n = M.length; let sign = 1, prev = 1;
  for (let k = 0; k < n - 1; k++) { if (!M[k][k]) { const p = M.findIndex((r, i) => i > k && r[k]); if (p < 0) return 0; [M[k], M[p]] = [M[p], M[k]]; sign = -sign; } for (let i = k + 1; i < n; i++) for (let j = k + 1; j < n; j++) M[i][j] = (M[i][j] * M[k][k] - M[i][k] * M[k][j]) / prev; prev = M[k][k]; }
  return sign * M[n - 1][n - 1] + 0;
}
/** d + 1 vectors in d-space with rank d: the one dependence Σ aᵢxᵢ = 0, in lowest terms. */
export const dependence = (xs) => reduce(xs.map((_, i) => (i % 2 ? -1 : 1) * det(xs.filter((__, j) => j !== i))));
/** The same for three vectors in the plane, also when two or three of them lie on one line through 0. */
export function dependence3(xs) {
  const a = [cross(xs[1], xs[2]), cross(xs[2], xs[0]), cross(xs[0], xs[1])]; if (a.some(Boolean)) return reduce(a);
  const k = xs[0][0] ? 0 : 1; return reduce([xs[1][k], -xs[0][k], 0]); // all on one line: the first two already depend on each other
}
/** Is the labelling ruled out by the dependence a? Then Σ aᵢ⟨w, xᵢ⟩ = 0 would be a sum of terms of one sign, not all 0. */
export const forbids = (a, s) => a.every((x, i) => x * s[i] >= 0) || a.every((x, i) => x * s[i] <= 0);
/** N ≤ d + 1 whole-number vectors in d-space in general position: every d of them independent. Sets whose dependence needs numbers above 99 are passed over, to keep the table readable. */
export function vectors(d, N, seed) {
  for (let t = 0; ; t++) { const r = random(1000 * d + 37 * seed + 7919 * t), xs = Array.from({ length: N }, () => Array.from({ length: d }, () => Math.floor(5 * r()) - 2)); if (N === d ? det(xs) : dependence(xs).every((x) => x && Math.abs(x) < 100)) return xs; }
}
/** d independent vectors: w with ⟨w, xᵢ⟩ a positive multiple of yᵢ, the same for all i (Cramer's rule, whole numbers). */
export function solveSigns(xs, y) { const D = det(xs), s = Math.sign(D); return reducePositive(xs.map((_, j) => s * det(xs.map((x, i) => x.map((q, k) => (k === j ? y[i] : q)))))); }
/** A shorter vector with the same signs, by scaling and rounding. */
export function shorten(w, xs, y) { const top = Math.max(...w.map(Math.abs)); for (let k = 1; k < top && k < 400; k++) { const u = w.map((x) => Math.round((x * k) / top) + 0); if (signs(u, xs).every((s, i) => s === y[i])) return u; } return w; }
const reducePositive = (w) => { const g = w.reduce(gcd, 0) || 1; return w.map((x) => x / g + 0); };
/**
 * d + 1 vectors with the dependence a, and a labelling y that a does not forbid: a w that makes it.
 * Ask for the values vᵢ = yᵢQ where aᵢyᵢ > 0 and yᵢP where aᵢyᵢ < 0 (P, Q: the sums of |aᵢ| on the two sides). Then Σ aᵢvᵢ = 0, so d of the equations ⟨w, xᵢ⟩ = vᵢ give the last one.
 */
export function witness(xs, a, y) { const side = (s) => a.reduce((t, x, i) => t + (x * y[i] * s > 0 ? Math.abs(x) : 0), 0), P = side(1), Q = side(-1); if (!P || !Q) return null; const v = a.map((x, i) => (x * y[i] > 0 ? Q : x ? P : 1) * y[i]), k = a.findIndex((x) => x), keep = (_, i) => i !== k; return solveSigns(xs.filter(keep), v.filter(keep)); }

/** 9.3: every labelling of points in the plane that a line makes: mask → { n, c, gap }, where + means ⟨n, p⟩ > c. Keeps the line with the widest gap found. */
export function halfplanes(ps) {
  const out = new Map(), diff = []; ps.forEach((p, i) => ps.slice(i + 1).forEach((q) => diff.push([p[0] - q[0], p[1] - q[1]])));
  for (const { w } of arcs(diff)) {
    const h = ps.map((p, i) => ({ i, v: dot(w, p) })).sort((a, b) => a.v - b.v), len = Math.hypot(...w); let m = 2 ** ps.length - 1;
    const add = (mask, c, gap) => { if (!(out.get(mask)?.gap >= gap)) out.set(mask, { n: w, c, gap }); };
    add(m, h[0].v - 0.8 * len, 0); h.forEach((q, k) => { m -= 2 ** q.i; const next = h[k + 1]; add(m, next ? (q.v + next.v) / 2 : q.v + 0.8 * len, next ? (next.v - q.v) / len : 0); });
  }
  return out;
}
/** Orientation of three points: 0 when they lie on one line. */
const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** Whole numbers aᵢ, not all 0, with Σ aᵢ = 0 and Σ aᵢpᵢ = 0; null when there are none (three points that make a triangle). With a mask: one that forbids this labelling. */
export function affine(ps, mask) {
  const N = ps.length, put = (idx, v) => { const a = Array(N).fill(0); idx.forEach((i, k) => { a[i] = v[k]; }); return reduce(a); };
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) for (let k = j + 1; k < N; k++) if (!area(ps[i], ps[j], ps[k])) { const t = ps[i][0] !== ps[j][0] || ps[i][0] !== ps[k][0] ? 0 : 1, [x, y, z] = [ps[i][t], ps[j][t], ps[k][t]]; const a = put([i, j, k], [y - z, z - x, x - y]); if (mask === undefined || forbids(a, signsOf(mask, N))) return a; }
  if (N < 4) return null; const [a, b, c, d] = ps; return put([0, 1, 2, 3], [area(b, c, d), -area(a, c, d), area(a, b, d), -area(a, b, c)]);
}
/** Radon's split from the signs of a, and the common point of the two hulls. */
export function radon(ps, mask) {
  const a = affine(ps, mask); if (!a) return null; const I = [], J = [], O = []; a.forEach((x, i) => (x > 0 ? I : x < 0 ? J : O).push(i)); const s = I.reduce((t, i) => t + a[i], 0);
  return { a, I, J, O, point: [0, 1].map((k) => I.reduce((t, i) => t + a[i] * ps[i][k], 0) / s) };
}

/* ── 9.3a: one line, two losses ── */
export const at = (L, x) => L.a + L.b * x;
export function squares(xs, ys) { const mx = mean(xs), my = mean(ys); let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; }); const b = sxx ? sxy / sxx : 0; return { a: my - b * mx, b }; }
export const mse = (L, xs, ys) => mean(xs.map((x, i) => (at(L, x) - ys[i]) ** 2));
export const mae = (L, xs, ys) => mean(xs.map((x, i) => Math.abs(at(L, x) - ys[i])));
/** Least absolute deviations, by trying the lines through every two points with different x: one of them is always a minimiser. */
export function absolute(xs, ys) { let best = null, low = Infinity; for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) { if (xs[i] === xs[j]) continue; const b = (ys[j] - ys[i]) / (xs[j] - xs[i]), L = { a: ys[i] - b * xs[i], b }, e = mae(L, xs, ys); if (e < low - 1e-9) { low = e; best = L; } } return best ?? squares(xs, ys); }
/** The same minimum for many points: turn the line about one point to its best slope (a weighted median), then about the next point it meets. */
export function absoluteFast(xs, ys) {
  const n = xs.length, order = Array.from({ length: n }, (_, i) => i); let best = null, low = Infinity;
  const turn = (p) => { const S = order.filter((i) => xs[i] !== xs[p]).map((i) => ({ i, s: (ys[i] - ys[p]) / (xs[i] - xs[p]), w: Math.abs(xs[i] - xs[p]) })).sort((u, v) => u.s - v.s), half = S.reduce((t, q) => t + q.w, 0) / 2; let t = 0; for (const q of S) { t += q.w; if (t >= half) return q; } return null; };
  for (let k = 0; k < Math.min(n, 8); k++) { let p = Math.floor((k * n) / Math.min(n, 8)), last = Infinity; for (let step = 0; step < 60; step++) { const q = turn(p); if (!q) break; const L = { a: ys[p] - q.s * xs[p], b: q.s }, e = mae(L, xs, ys); if (e < low - 1e-9) { low = e; best = L; } if (e >= last - 1e-12) break; last = e; p = q.i; } }
  return best ?? squares(xs, ys);
}
/** m birds without replacement. */
export function pickSome(n, m, seed) { const r = random(seed), a = Array.from({ length: n }, (_, i) => i); for (let i = 0; i < m; i++) { const j = i + Math.floor(r() * (n - i)); [a[i], a[j]] = [a[j], a[i]]; } return { train: a.slice(0, m).sort((x, y) => x - y), rest: a.slice(m).sort((x, y) => x - y) }; }

/* ── 9.3c: polynomials of the year ── */
export const scaled = (year) => (year - 1937.5) / 87.5; // 1850 … 2025 → −1 … 1
const table = (t, most) => Float64Array.from(t.flatMap((x) => legendre(x, Math.max(1, most)).slice(0, most + 1)));
/**
 * Exact least squares, the stable way: Legendre polynomials, orthogonalised twice. One pass gives the coefficients c for every degree 0…most,
 * with the root-mean-square miss on the years used (train) and on the others (rest).
 */
export function degrees(t, y, train, most) {
  const inside = new Set(train), rest = t.map((_, i) => i).filter((i) => !inside.has(i)), top = Math.min(most, train.length - 1), n = top + 1, m = train.length, A = table(t, top), Q = [], R = [], qy = [], out = [];
  for (let j = 0; j < n; j++) {
    const v = Float64Array.from(train, (i) => A[i * n + j]), r = Array(n).fill(0); for (let pass = 0; pass < 2; pass++) for (let k = 0; k < j; k++) { let d = 0; for (let i = 0; i < m; i++) d += v[i] * Q[k][i]; r[k] += d; for (let i = 0; i < m; i++) v[i] -= d * Q[k][i]; }
    const len = Math.hypot(...v); for (let i = 0; i < m; i++) v[i] /= len; r[j] = len; Q.push(v); R.push(r); let s = 0; for (let i = 0; i < m; i++) s += v[i] * y[train[i]]; qy.push(s);
    const c = Array(j + 1).fill(0); for (let k = j; k >= 0; k--) { let z = qy[k]; for (let q = k + 1; q <= j; q++) z -= R[q][k] * c[q]; c[k] = z / R[k][k]; }
    const miss = (I) => { let e = 0; for (const i of I) { let z = -y[i]; for (let k = 0; k <= j; k++) z += c[k] * A[i * n + k]; e += z * z; } return I.length ? Math.sqrt(e / I.length) : 0; };
    out.push({ n: j, c, train: j === m - 1 ? 0 : miss(train), rest: miss(rest) }); // a curve through all m points misses none
  }
  return out;
}
/** The value at scaled time x of a fit with Legendre coefficients c. */
export const curve = (c, x) => { const P = legendre(x, Math.max(1, c.length - 1)); let s = 0; for (let k = 0; k < c.length; k++) s += c[k] * P[k]; return s; };
/** The same problem the short way: form AᵀA and solve by elimination in ordinary double precision. basis: 'year', 'scaled' or 'legendre'. */
export function normalFit(years, y, degree, basis) {
  const n = degree + 1, row = (year) => { const x = basis === 'year' ? year : scaled(year); if (basis === 'legendre') return legendre(x, Math.max(1, degree)).slice(0, n); const r = [1]; for (let k = 1; k < n; k++) r.push(r[k - 1] * x); return r; }, A = years.map(row);
  const M = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (__, j) => A.reduce((s, r) => s + r[i] * r[j], 0)), A.reduce((s, r, q) => s + r[i] * y[q], 0)]);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = i + 1; r < n; r++) { const f = M[r][i] / M[i][i]; for (let j = i; j <= n; j++) M[r][j] -= f * M[i][j]; } }
  const c = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * c[j]; c[i] = s / M[i][i]; }
  const value = (year) => dot(row(year), c); return { c, value, rms: Math.sqrt(mean(years.map((q, i) => (value(q) - y[i]) ** 2))) };
}

/* ── 9.3e: logistic loss and likelihood, by two separate formulas ── */
export const sigma = (z) => 1 / (1 + Math.exp(-z));
const softplus = (z) => (z > 30 ? z : Math.log1p(Math.exp(z)));
/** Logistic loss: the mean of ln(1 + exp(−y w x)). */
export const logisticLoss = (w, xs, ys) => mean(xs.map((x, i) => softplus(-ys[i] * w * x)));
/** Likelihood: multiply the probabilities that the model gives to the labels seen. */
export const likelihood = (w, xs, ys) => xs.reduce((p, x, i) => p * (ys[i] > 0 ? sigma(w * x) : 1 - sigma(w * x)), 1);
export const LINE = { x: [-2, -1, 1, 3], y: [-1, -1, 1, 1] }, EXTRA = { x: [...LINE.x, -0.5], y: [...LINE.y, 1] };
export function minimiser(xs, ys) { let w = 0; for (let k = 0; k < 60; k++) { let g = 0, h = 0; xs.forEach((x, i) => { const p = sigma(ys[i] * w * x); g -= ys[i] * x * (1 - p); h += x * x * p * (1 - p); }); const s = g / h; w -= s; if (Math.abs(s) < 1e-14) break; } return w; }
/** Gradient descent on the summed loss, step 0.1, from w = 0; w after each of the numbers of steps asked for. */
export function descent(xs, ys, at) { const out = []; let w = 0, t = 0; for (const T of at) { for (; t < T; t++) { let g = 0; for (let i = 0; i < xs.length; i++) g += (ys[i] * xs[i]) / (1 + Math.exp(ys[i] * w * xs[i])); w += 0.1 * g; } out.push(w); } return out; }

/* Two-parameter fit: k of n marked at temperature T, chance σ(α + β(T − 65)). */
export function fitLogit(T, k, n) {
  let a = 0, b = 0, V; for (let it = 0; it < 80; it++) { let g0 = 0, g1 = 0, h00 = 0, h01 = 0, h11 = 0; T.forEach((t, i) => { const x = t - 65, p = sigma(a + b * x), r = k[i] - n[i] * p, q = n[i] * p * (1 - p); g0 += r; g1 += r * x; h00 += q; h01 += q * x; h11 += q * x * x; }); const D = h00 * h11 - h01 * h01; V = [h11 / D, -h01 / D, h00 / D]; const da = V[0] * g0 + V[1] * g1, db = V[1] * g0 + V[2] * g1; a += da; b += db; if (Math.abs(da) + Math.abs(db) < 1e-13) break; }
  return { a, b, V, intercept: a - 65 * b, se: Math.sqrt(V[2]), nll: nll(a, b, T, k, n), T, k, n };
}
const nll = (a, b, T, k, n) => T.reduce((s, t, i) => { const z = a + b * (t - 65); return s + k[i] * softplus(-z) + (n[i] - k[i]) * softplus(z); }, 0);
/** Estimate and 95% Wald interval at temperature t. */
export function wald(F, t) { const x = t - 65, z = F.a + F.b * x, s = Math.sqrt(F.V[0] + 2 * x * F.V[1] + x * x * F.V[2]); return { p: sigma(z), low: sigma(z - 1.959964 * s), high: sigma(z + 1.959964 * s) }; }
/** 95% interval by the likelihood itself: every value at t that costs at most 1.92 in log-likelihood once the slope is refitted. */
export function profile(F, t) {
  const { T, k, n } = F, z0 = F.a + F.b * (t - 65);
  const cost = (z) => { let lo = -12, hi = 12; for (let it = 0; it < 48; it++) { const b = (lo + hi) / 2; let g = 0; for (let i = 0; i < T.length; i++) g += (k[i] - n[i] * sigma(z + b * (T[i] - t))) * (T[i] - t); if (g > 0) lo = b; else hi = b; } const b = (lo + hi) / 2; return nll(z + b * (65 - t), b, T, k, n) - F.nll - 1.920729; }; // the slope: a falling derivative, halved down
  const edge = (dir) => { let a = z0, step = 0.5; while (cost(a + dir * step) < 0 && step < 200) { a += dir * step; step *= 1.5; } let b = a + dir * step; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (cost(m) < 0) a = m; else b = m; } return sigma((a + b) / 2); };
  return { p: sigma(z0), low: edge(-1), high: edge(1) };
}
