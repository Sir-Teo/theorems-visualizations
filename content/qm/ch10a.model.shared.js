// Models for QM 10.1–10.4: exchange of two and three particles, pairs in a box, filling of levels, shots of trapped fermions, small determinants. Lengths in units of the box (or of the trap), ħ = 1.
const { PI, sqrt, sin, cos, exp, abs, hypot, atan2 } = Math;
export const TAU = 2 * PI;
export const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
/** Seeded numbers in (0, 1). */
export function random(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296; }; }
/** Orbital n of a box of length 1. */
export const box = (n, x) => (x <= 0 || x >= 1 ? 0 : Math.SQRT2 * sin(n * PI * x));

/* ── 10.1 ── */
/** ψ = cos t ψ_S + e^{iφ} sin t ψ_A from the box orbitals 1 and 2; angles in whole degrees so that the special cases are exact. */
export const COS = (deg) => { const d = ((deg % 360) + 360) % 360; return d === 90 || d === 270 ? 0 : d === 180 ? -1 : d === 60 || d === 300 ? 0.5 : d === 120 || d === 240 ? -0.5 : cos((d * PI) / 180); };
export const SIN = (deg) => COS(deg - 90);
export const symPart = (x, y) => (box(1, x) * box(2, y) + box(2, x) * box(1, y)) / Math.SQRT2;
export const antiPart = (x, y) => (box(1, x) * box(2, y) - box(2, x) * box(1, y)) / Math.SQRT2;
export function mixed(t, phase) {
  const c = COS(t), s = SIN(t), q = 2 * c * s * COS(phase);
  return { swap: COS(2 * t), density: (x, y) => { const S = symPart(x, y), A = antiPart(x, y); return c * c * S * S + s * s * A * A + q * S * A; }, change: (x, y) => 2 * q * symPart(x, y) * antiPart(x, y), asym: abs(q) * CROSS };
}
/** ∫∫|ψ_S ψ_A|: the half-sum of |ρ(x₁,x₂) − ρ(x₂,x₁)| for t = 45°, φ = 0. ψ_Sψ_A = ½[a²(x₁)b²(x₂) − b²(x₁)a²(x₂)]. */
export const CROSS = (() => { const n = 800; let s = 0; const a = [], b = []; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n; a.push(box(1, x) ** 2); b.push(box(2, x) ** 2); } for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += abs(a[i] * b[j] - b[i] * a[j]); return s / 2 / n / n; })();

/** Three particles in three different orbitals a, b, c. Entry k of a state is the amplitude for "particle 1 in ORDERS[k][0], …". */
export const ORDERS = ['abc', 'bca', 'cab', 'bac', 'acb', 'cba'];
export const exchange = (s, i, j) => { const z = [...s]; [z[i], z[j]] = [z[j], z[i]]; return z.join(''); };
export const swapState = (psi, i, j) => ORDERS.map((s) => psi[ORDERS.indexOf(exchange(s, i, j))]);
export const START = { sym: [1, 1, 1, 1, 1, 1], anti: [1, 1, 1, -1, -1, -1], mixed: [2, -1, -1, 2, -1, -1], plain: [1, 0, 0, 0, 0, 0] }; // integers; norms² 6, 6, 12, 1
export const inner = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0);
/** ⟨P_ij⟩ of a state given by whole numbers. */
export const swapMean = (psi, i, j) => inner(psi, swapState(psi, i, j)) / inner(psi, psi);
/** How many independent states N particles have when each has d one-particle states. */
export const counts = (N, d) => { const all = d ** N, sym = N === 2 ? (d * (d + 1)) / 2 : (d * (d + 1) * (d + 2)) / 6, anti = N === 2 ? (d * (d - 1)) / 2 : (d * (d - 1) * (d - 2)) / 6; return { all, sym, anti, rest: all - sym - anti }; };
/** Legendre polynomial. */
export const legendre = (l, x) => { let p = 1, q = x; if (l === 0) return 1; for (let k = 2; k <= l; k++) [p, q] = [q, ((2 * k - 1) * x * q - (k - 1) * p) / k]; return q; };

/* ── 10.2 ── */
/** ∫ of φ_a φ_b from u to v in the box. */
const prim = (a, b, x) => (a === b ? x - sin(2 * a * PI * x) / (2 * a * PI) : sin((a - b) * PI * x) / ((a - b) * PI) - sin((a + b) * PI * x) / ((a + b) * PI));
export const overlap = (a, b, u, v) => prim(a, b, v) - prim(a, b, u);
/** Density of a pair in two different box orbitals; e = +1, 0, −1 for symmetric, labelled (averaged over the labels), antisymmetric. */
export const pairDensity = (a, b, e, x, y) => { const p = box(a, x) * box(b, y), q = box(b, x) * box(a, y); return e ? (p + e * q) ** 2 / 2 : (p * p + q * q) / 2; };
export const oneDensity = (a, b, x) => (box(a, x) ** 2 + box(b, x) ** 2) / 2;
/** Chance that both are in the same half; exact. */
export const sameHalf = (a, b, e) => 0.5 + 2 * e * (((a - b) % 2 === 0) ? 0 : overlap(a, b, 0, 0.5)) ** 2;
/** Chance of a separation below D: closed inner integral, Simpson outside with the kinks at D and 1 − D as nodes. */
export function nearChance(a, b, e, D = 0.1) {
  const f = (x) => { const u = Math.max(0, x - D), v = Math.min(1, x + D), A = overlap(a, a, u, v), B = overlap(b, b, u, v), C = overlap(a, b, u, v), p = box(a, x), q = box(b, x); return (p * p * B + q * q * A) / 2 + e * p * q * C; };
  const simpson = (u, v, n = 200) => { const h = (v - u) / n; let s = f(u) + f(v); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(u + i * h); return (s * h) / 3; };
  return simpson(0, D) + simpson(D, 1 - D) + simpson(1 - D, 1);
}
/** Pairs drawn from the exact density by rejection: each candidate is a labelled pair, kept with chance ρ/(2ρ_labelled). */
export function drawPairs(a, b, e, count, seed) {
  const r = random(seed), one = (n) => { for (;;) { const x = r(); if (r() * 2 < box(n, x) ** 2) return x; } }, out = [];
  while (out.length < count) { let x = one(a), y = one(b); if (r() < 0.5) [x, y] = [y, x]; if (!e || 2 * r() * pairDensity(a, b, 0, x, y) < pairDensity(a, b, e, x, y)) out.push([x, y]); }
  return out;
}
/** Two bell-shaped orbitals (spread of each density σ = 1) at distance L. S = ⟨a|b⟩. */
const bell = (x) => exp((-x * x) / 4) / 2 / sqrt(PI); // normal density of variance 2
export const packets = (L) => { const S = exp((-L * L) / 8), s2 = S * S; return { S, factor: 2 / (1 + s2), mean2: (e) => (e < 0 && L === 0 ? NaN : (2 + L * L + 2 * e * s2) / (1 + e * s2)), gap: (e, d) => (e < 0 && L === 0 ? NaN : (bell(d - L) + bell(d + L) + 2 * e * s2 * bell(d)) / (1 + e * s2)) }; }; // gap: density of d = |x₁ − x₂| ≥ 0

/* ── 10.3 ── */
export const LEVELS = 8;
export const KINDS = { one: 1, two: 2, bose: Infinity };
/** Lowest energy of N independent particles in the box, in units of E₁, with room for `room` in each level. */
export const ground = (N, room) => { let E = 0, n = 1, left = N; while (left > 0) { const k = Math.min(room, left); E += k * n * n; left -= k; n++; } return E; };
export const energy = (occ) => occ.reduce((s, k, i) => s + k * (i + 1) ** 2, 0);
/** Orbitals of the round trap in two dimensions, shell by shell: x^i y^j Hermite functions with real polynomials (H₀ = 1, H₁ = √2 x, H₂ = (2x² − 1)/√2). */
const herm = [() => 1, (x) => Math.SQRT2 * x, (x) => (2 * x * x - 1) / Math.SQRT2];
const SHELL = [[0, 0], [1, 0], [0, 1], [2, 0], [1, 1], [0, 2]];
export const trapPoly = (N, x, y) => SHELL.slice(0, N).map(([i, j]) => herm[i](x) * herm[j](y));
/** One-particle density of the filled trap; its integral is N. */
export const trapDensity = (N, x, y) => (trapPoly(N, x, y).reduce((s, q) => s + q * q, 0) * exp(-x * x - y * y)) / PI;
const TABLE = herm.map((h) => { const n = 2400, c = new Float64Array(n + 1); for (let i = 0; i < n; i++) { const x = -5 + (10 * (i + 0.5)) / n; c[i + 1] = c[i] + h(x) ** 2 * exp(-x * x); } return c.map((q) => q / c[n]); });
const draw1 = (k, u) => { const c = TABLE[k]; let a = 0, b = c.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (c[m] <= u) a = m; else b = m; } return -5 + (10 * (a + (u - c[a]) / (c[b] - c[a]))) / (c.length - 1); };
/**
 * `count` pictures of N trapped particles, flat [x, y, …]. fermi: exact draws from |determinant|² (one place after the other, each new one with the
 * directions of the earlier ones projected out). Otherwise every particle of a picture is drawn alone from the same one-particle density.
 */
export function shots(N, count, fermi, seed = 1) {
  const r = random(seed), out = new Float64Array(2 * N * count), B = Array.from({ length: N }, () => new Float64Array(N));
  for (let s = 0; s < count; s++) for (let k = 0; k < N; k++) for (;;) {
    const [i, j] = SHELL[Math.floor(r() * N)], x = draw1(i, r()), y = draw1(j, r());
    if (fermi) { const f = trapPoly(N, x, y); let all = 0; for (const q of f) all += q * q; const g = f; for (let m = 0; m < k; m++) { let d = 0; for (let q = 0; q < N; q++) d += g[q] * B[m][q]; for (let q = 0; q < N; q++) g[q] -= d * B[m][q]; } let left = 0; for (const q of g) left += q * q; if (r() * all >= left) continue; const z = 1 / sqrt(left); for (let q = 0; q < N; q++) B[k][q] = g[q] * z; }
    out[2 * (s * N + k)] = x; out[2 * (s * N + k) + 1] = y; break;
  }
  return out;
}
/** Centre every picture, and turn it so that the m-fold sum Σ r² e^{imθ} points along the positive y-axis (m = 3 for three particles, 5 for six). */
export function align(P, N, turn = true) {
  const m = N === 3 ? 3 : 5, out = new Float64Array(P.length), n = P.length / 2 / N;
  for (let s = 0; s < n; s++) { let X = 0, Y = 0; const o = 2 * s * N; for (let k = 0; k < N; k++) { X += P[o + 2 * k] / N; Y += P[o + 2 * k + 1] / N; }
    let a = 0, b = 0; for (let k = 0; k < N; k++) { const x = P[o + 2 * k] - X, y = P[o + 2 * k + 1] - Y; const g = x * x + y * y, h = m * atan2(y, x); a += g * cos(h); b += g * sin(h); }
    const t = turn ? PI / 2 - atan2(b, a) / m : 0, c = cos(t), d = sin(t); for (let k = 0; k < N; k++) { const x = P[o + 2 * k] - X, y = P[o + 2 * k + 1] - Y; out[o + 2 * k] = c * x - d * y; out[o + 2 * k + 1] = d * x + c * y; } }
  return out;
}
/** Angles (0–180°) between two particles of one centred picture, all pairs, counted in `bins`. For N = 6 the innermost particle is left out. */
export function pairAngles(P, N, bins = 18) {
  const A = align(P, N, false), h = new Float64Array(bins), n = P.length / 2 / N; let total = 0;
  for (let s = 0; s < n; s++) { const q = []; for (let k = 0; k < N; k++) { const x = A[2 * (s * N + k)], y = A[2 * (s * N + k) + 1]; q.push([hypot(x, y), atan2(y, x)]); } if (N === 6) { q.sort((u, w) => u[0] - w[0]); q.shift(); } for (let i = 0; i < q.length; i++) for (let j = 0; j < i; j++) { let d = abs(q[i][1] - q[j][1]); if (d > PI) d = TAU - d; h[Math.min(bins - 1, Math.floor((d / PI) * bins))]++; total++; } }
  return Array.from(h, (x) => x / total);
}
/** Most probable places: a triangle for N = 3; a pentagon with one in the middle for N = 6 (radii where |determinant|² is largest). */
export const BEST = { 3: { ring: sqrt(2 / 3), m: 3, middle: false }, 6: { ring: sqrt(1.6), m: 5, middle: true } };
export const det = (A) => { const M = A.map((r) => [...r]), n = M.length; let d = 1; for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (abs(M[k][i]) > abs(M[p][i])) p = k; if (M[p][i] === 0) return 0; if (p !== i) { [M[p], M[i]] = [M[i], M[p]]; d = -d; } d *= M[i][i]; for (let k = i + 1; k < n; k++) { const f = M[k][i] / M[i][i]; for (let j = i; j < n; j++) M[k][j] -= f * M[i][j]; } } return d; };
export const ringPoints = (N, r) => { const { m, middle } = BEST[N], p = Array.from({ length: m }, (_, k) => [r * cos(PI / 2 + (TAU * k) / m), r * sin(PI / 2 + (TAU * k) / m)]); return middle ? [[0, 0], ...p] : p; };
/** log |determinant|² of a picture. */
export const trapWeight = (pts) => 2 * Math.log(abs(det(pts.map(([x, y]) => trapPoly(pts.length, x, y))))) - pts.reduce((s, [x, y]) => s + x * x + y * y, 0);

/* ── 10.4 ── */
/** Rows = particles at xs, columns = orbitals ns. */
export const rowsAt = (ns, xs) => xs.map((x) => ns.map((n) => box(n, x)));
/** The six ways to give three particles three orbitals: [column of particle 1, 2, 3], sign. */
export const PERMS = [[[0, 1, 2], 1], [[1, 2, 0], 1], [[2, 0, 1], 1], [[0, 2, 1], -1], [[1, 0, 2], -1], [[2, 1, 0], -1]];
export const products = (A, signs = true) => PERMS.map(([p, s]) => (signs ? s : 1) * A[0][p[0]] * A[1][p[1]] * A[2][p[2]]);
/** Two orbitals turned in their own plane by whole-degree angles; the change of basis has determinant cos(α − β). */
export const turned = (al, be) => [[COS(al), -SIN(be)], [SIN(al), COS(be)]]; // columns = new orbitals in terms of φ₁, φ₂
export const pairPhi = (A, x, y) => { const f = (k, z) => A[0][k] * box(1, z) + A[1][k] * box(2, z); return (f(0, x) * f(1, y) - f(1, x) * f(0, y)) / Math.SQRT2; };
/** Two fermions in four orbitals, amplitudes c₁₂ … c₃₄ with Σc² = 1: the test number, and how full the best orbitals are (each value occurs twice). */
export const PAIRS = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
export const twoOf = (t, partner) => PAIRS.map(([i, j]) => (i === 1 && j === 2 ? COS(t) : `${i}${j}` === partner ? SIN(t) : 0));
export const plucker = (c) => c[0] * c[5] - c[1] * c[4] + c[2] * c[3];
export const natural = (c) => { const p = plucker(c), q = sqrt(Math.max(0, 1 - 4 * p * p)); return [(1 + q) / 2, (1 + q) / 2, (1 - q) / 2, (1 - q) / 2]; };
export const filling = (c) => [1, 2, 3, 4].map((o) => PAIRS.reduce((s, z, k) => s + (z.includes(o) ? c[k] ** 2 : 0), 0));
