// Models for MFD 7.5, 7.6, 7.7 and 7.10. Everything here is computed from definitions; no result of a theorem is put in.
export const TAU = 2 * Math.PI;
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n, i));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ── exact ranks and small helpers ── */
/** Rank of a matrix of whole numbers, by elimination in fractions kept whole (BigInt). */
export function rank(A) {
  const M = A.map((r) => r.map(BigInt)); let r = 0; const cols = M[0]?.length ?? 0;
  for (let c = 0; c < cols && r < M.length; c++) {
    const p = M.findIndex((row, i) => i >= r && row[c] !== 0n); if (p < 0) continue; [M[r], M[p]] = [M[p], M[r]];
    for (let i = r + 1; i < M.length; i++) if (M[i][c] !== 0n) { const a = M[r][c], b = M[i][c]; for (let j = c; j < cols; j++) M[i][j] = M[i][j] * a - M[r][j] * b; }
    r++;
  }
  return r;
}
export const binom = (n, k) => { if (k < 0 || k > n) return 0; let b = 1; for (let i = 0; i < k; i++) b = (b * (n - i)) / (i + 1); return Math.round(b); };
export function subsets(n, k) { const out = []; const go = (from, s) => { if (s.length === k) { out.push(s); return; } for (let i = from; i <= n; i++) go(i + 1, [...s, i]); }; go(1, []); return out; }
export function det(A) { const n = A.length; if (!n) return 1; if (n === 1) return A[0][0]; if (n === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0]; let s = 0; for (let j = 0; j < n; j++) if (A[0][j]) s += (j % 2 ? -1 : 1) * A[0][j] * det(A.slice(1).map((r) => r.filter((_, i) => i !== j))); return s; }

/* ── 7.5 the circle covered by two arcs ── */
const tail = (x) => (x > 0 ? Math.exp(-1 / x) : 0), dtail = (x) => (x > 0 ? Math.exp(-1 / x) / (x * x) : 0);
/** Smooth step from 0 (u ≤ 0) to 1 (u ≥ 1), and its derivative. */
export const step = (u) => { if (u <= 0) return 0; if (u >= 1) return 1; const a = tail(u), b = tail(1 - u); return a / (a + b); };
export const dstep = (u) => { if (u <= 0 || u >= 1) return 0; const a = tail(u), b = tail(1 - u); return (dtail(u) * b + a * dtail(1 - u)) / (a + b) ** 2; };
/** U = (−w, π+w), V = (π−w, 2π+w), angles counter-clockwise. (a, b): the values of γ on the right and on the left overlap. `use`: the share of each overlap in which the partition changes. */
export function arcs({ a, b, w, use }) {
  const h = w * use, turn = (t) => { const x = (t + Math.PI / 2) % TAU; return (x < 0 ? x + TAU : x) - Math.PI / 2; }; // in [−π/2, 3π/2)
  const chiV = (t) => { const x = turn(t); return x < Math.PI / 2 ? 1 - step((x + h) / (2 * h)) : step((x - Math.PI + h) / (2 * h)); };
  const dchiV = (t) => { const x = turn(t); return x < Math.PI / 2 ? -dstep((x + h) / (2 * h)) / (2 * h) : dstep((x - Math.PI + h) / (2 * h)) / (2 * h); };
  const inU = (t) => { const x = turn(t); return x > -w && x < Math.PI + w; }, inV = (t) => { const x = turn(t); return x < w || x > Math.PI - w; };
  const gamma = (t) => { const x = turn(t); return Math.abs(x) < w ? a : Math.abs(x - Math.PI) < w ? b : 0; };
  return { chiV, inU, inV, gamma, onU: (t) => chiV(t) * gamma(t), onV: (t) => -(1 - chiV(t)) * gamma(t), wrongU: (t) => (1 - chiV(t)) * gamma(t), density: (t) => dchiV(t) * gamma(t) };
}
/** Running integral of a density round the circle, from −90°, by the midpoint rule. */
export function running(f, n = 1440) { const out = [[-Math.PI / 2, 0]]; let s = 0; for (let i = 0; i < n; i++) { s += f(-Math.PI / 2 + ((i + 0.5) * TAU) / n) * (TAU / n); out.push([-Math.PI / 2 + ((i + 1) * TAU) / n, s]); } return out; }

/** Dimensions of the long sequence. B[k], C[k]: dimensions for the two pieces together and for the overlap; D[k]: matrix of the difference map B[k] → C[k], rows for the overlap. */
export function ledger({ B, C, D }) {
  const r = B.map((b, k) => (b && C[k] ? rank(D[k]) : 0));
  return B.map((b, k) => { const from = k ? C[k - 1] - r[k - 1] : 0, on = b - r[k]; return { M: from + on, fromDelta: from, restricts: on, B: b, C: C[k], r: r[k], toDelta: C[k] - r[k] }; });
}
export const COVERS = {
  strips: (m) => ({ B: [2, 0, 0], C: [m, 0, 0], D: [Array.from({ length: m }, () => [1, -1]), [], []] }),
  sphere: () => ({ B: [2, 0, 0], C: [1, 1, 0], D: [[[1, -1]], [], []] }),
  torus: () => ({ B: [2, 2, 0], C: [2, 2, 0], D: [[[1, -1], [1, -1]], [[1, -1], [1, -1]], []] }),
  klein: () => ({ B: [2, 2, 0], C: [2, 2, 0], D: [[[1, -1], [1, -1]], [[1, -1], [1, 1]], []] }),
};
/** Is (x, y) in the image of the 2 × 2 difference map in degree 1? */
export function reached(D, x, y) { const d = det(D); return d ? { yes: true, p: (x * D[1][1] - y * D[0][1]) / d, q: (D[0][0] * y - D[1][0] * x) / d } : { yes: rank([[...D[0], x], [...D[1], y]]) === rank(D), left: y - x }; }

/* ── 7.6 spheres and tori ── */
/** Betti numbers row by row, each from the row above by one Mayer–Vietoris step. */
export function bettiTable(kind, max) {
  const rows = [];
  for (let n = 1; n <= max; n++) {
    if (n === 1) { rows.push([1, 1]); continue; }
    const p = rows[n - 2], at = (k) => p[k] ?? 0;
    rows.push(kind === 'torus' ? seq(0, n, n, (k) => at(k) + at(k - 1)) : seq(0, n, n, (k) => (k === 0 ? 1 : k === 1 ? 0 : at(k - 1))));
  }
  return rows;
}
/** Integral of the area form over S^n, built from slices: vol(Sⁿ) = vol(Sⁿ⁻¹) ∫ sinⁿ⁻¹. */
export function sphereVolume(n, m = 200) { let v = 2; for (let j = 1; j <= n; j++) { let s = 0; for (let i = 0; i <= m; i++) s += (i === 0 || i === m ? 1 : i % 2 ? 4 : 2) * (j === 1 ? 1 : Math.sin((i * Math.PI) / m) ** (j - 1)); v *= (s * Math.PI) / (3 * m); } return v; }
/** ∫ over the bent subtorus T_J of dθ_I, in units of (2π)^k. Point s ↦ θ_j = s_j + e sin(s_next) for j in J, θ_i = e sin(s_1) for the others. Every variable enters with frequency 1, so three points per direction make the rule exact up to rounding. */
export function torusPeriod(I, J, e, q = 3) {
  const k = J.length; if (!k) return 1; let sum = 0; const total = q ** k, s = new Array(k);
  for (let c = 0; c < total; c++) {
    for (let j = 0, x = c; j < k; j++, x = Math.floor(x / q)) s[j] = ((x % q) * TAU) / q + 0.3 * (j + 1);
    sum += det(I.map((i) => { const at = J.indexOf(i), row = new Array(k).fill(0); if (at < 0) row[0] = e * Math.cos(s[0]); else { row[at] = 1; if (k > 1) row[(at + 1) % k] += e * Math.cos(s[(at + 1) % k]); } return row; }));
  }
  return sum / total;
}
export function periodMatrix(n, k, e) { const S = subsets(n, k); return { S, P: S.map((I) => S.map((J) => torusPeriod(I, J, e))) }; }
/** Loop on the flat torus with windings p, q; `bend` is the size of a wiggle that closes up. */
export const torusLoop = (p, q, bend) => (s) => [1 + TAU * p * s + bend * Math.sin(TAU * s), 0.7 + TAU * q * s + bend * (Math.cos(TAU * s) - 1)];
/** F with α = dF on the unrolled plane: α = a dθ₁ + b dθ₂ + e d(sin θ₁ cos θ₂). */
export const torusF = (a, b, e) => (x, y) => a * x + b * y + e * Math.sin(x) * Math.cos(y);
export function loopIntegral(a, b, e, p, q, bend, n = 720) {
  let sum = 0; const at = torusLoop(p, q, bend);
  for (let i = 0; i < n; i++) { const s = i / n, [x, y] = at(s), dx = TAU * p + bend * TAU * Math.cos(TAU * s), dy = TAU * q - bend * TAU * Math.sin(TAU * s); sum += (a + e * Math.cos(x) * Math.cos(y)) * dx + (b - e * Math.sin(x) * Math.sin(y)) * dy; }
  return sum / n;
}

/* ── 7.7 top forms ── */
const HAT2 = 0.4665123931783; // integral of exp(−1/(1−r²)) over the unit disc
const HAT1 = 0.4439938161681; // and over (−1, 1)
export const hat = (r2) => (r2 < 1 ? Math.exp(-1 / (1 - r2)) : 0);
/** Bump of integral 1 about (cx, cy), radius R. */
export const bump = (x, y, cx, cy, R) => hat(((x - cx) ** 2 + (y - cy) ** 2) / (R * R)) / (HAT2 * R * R);
/** Compactly supported primitive in one chart. f = bump(P) − weight·bump(Q) on [0,1]²; η = B dy − A dx with
    g(x) = ∫f dy, G = ∫g dx, B = G(x)χ(y), A(x, y) = ∫(f − gχ) dy. Then dη = f dx∧dy. */
export function chartPrimitive(P, Q, weight, n = 128, R = 0.17) {
  const h = 1 / n, N = n + 1, f = new Float64Array(N * N), A = new Float64Array(N * N), B = new Float64Array(N * N), chi = new Float64Array(N); let cs = 0;
  for (let j = 0; j < N; j++) { chi[j] = hat(((j * h - 0.5) / 0.12) ** 2) / (HAT1 * 0.12); cs += chi[j] * h; } for (let j = 0; j < N; j++) chi[j] /= cs;
  let G = 0, before = 0, total = 0, most = 0;
  for (let i = 0; i < N; i++) {
    let g = 0; for (let j = 0; j < N; j++) { const v = bump(i * h, j * h, ...P, R) - weight * bump(i * h, j * h, ...Q, R); f[i * N + j] = v; g += v * h; }
    if (i) G += ((g + before) * h) / 2; before = g; total += g * h;
    let a = 0, last = 0; for (let j = 0; j < N; j++) { const v = f[i * N + j] - g * chi[j]; if (j) a += ((v + last) * h) / 2; last = v; A[i * N + j] = a; B[i * N + j] = G * chi[j]; most = Math.max(most, Math.hypot(a, G * chi[j])); }
  }
  const look = (T) => (x, y) => { if (x < 0 || y < 0 || x > 1 || y > 1) return 0; const u = Math.min(n - 1e-9, x * n), v = Math.min(n - 1e-9, y * n), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j; return (1 - s) * ((1 - t) * T[i * N + j] + t * T[i * N + j + 1]) + s * ((1 - t) * T[(i + 1) * N + j] + t * T[(i + 1) * N + j + 1]); };
  return { n, f, A, B, total, leak: G, most, at: look(f), size: (x, y) => Math.hypot(look(A)(x, y), look(B)(x, y)) };
}
/** Bump carried along a chain of charts. Coefficient against dx∧dy of the drawn square [0,1]². t = laps. */
export const CARRY = { y: 0.28, x: 0.25, R: 0.15 };
export function carried(space, t) {
  const { y, x, R } = CARRY;
  if (space === 'open') { const X = 1 - (1 - x) * 2 ** (-2 * t), r = Math.min(R, 0.8 * (1 - X)); return { X, r, y, peak: 1 / (r * r), at: (u, v) => bump(u, v, X, y, r) * r * r }; }
  const X = x + t, flip = space === 'klein';
  const at = (u, v) => { let s = 0; for (let n = -1; n <= 4; n++) { const odd = flip && Math.abs(n) % 2 === 1; s += (odd ? -1 : 1) * bump(u + n, odd ? 1 - v : v, X, y, R); } return s * R * R; };
  const lap = Math.floor(X), odd = flip && lap % 2 === 1; return { X, r: R, y, at, peak: 1 / (R * R), here: [X - lap, odd ? 1 - y : y], sign: odd ? -1 : 1 };
}
/** Integral over the square of the coefficient drawn there. */
export function squareIntegral(space, t, n = 100) { const c = carried(space, t); if (space === 'open') { let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += c.at(c.X + ((2 * (i + 0.5)) / n - 1) * c.r, c.y + ((2 * (j + 0.5)) / n - 1) * c.r); return (s * 4) / (n * n); } let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += c.at((i + 0.5) / n, (j + 0.5) / n); return (s * c.peak) / (n * n); }

/** Moser's flow on the unit sphere for densities 1 and c(1 + a z) against the area. A latitude circle at height z moves with v_z = −f(z)/ρ_t(z), f(z) = ∫₋₁^z (ρ₁ − ρ₀). A circle that reaches the north pole is gone (null). */
export const moser = (a, c) => { const f = (z) => c * (z + 1 + (a * (z * z - 1)) / 2) - (z + 1); return { f, rho: (z, t) => 1 - t + t * c * (1 + a * z), mass: (z, t) => TAU * (z + 1 + t * f(z)) }; };
export function flow(z, a, c, t, n = 200) {
  if (z <= -1) return -1; const M = moser(a, c), v = (y, s) => { const u = clamp(y, -1, 1); return -M.f(u) / M.rho(u, s); }, h = t / n;
  for (let i = 0; i < n; i++) { const s = i * h, k1 = v(z, s), k2 = v(z + (h * k1) / 2, s + h / 2), k3 = v(z + (h * k2) / 2, s + h / 2), k4 = v(z + h * k3, s + h); z += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6; if (z > 1 + 1e-9) return null; }
  return z;
}
/** Mass of ω₁ below height z, by direct summation over thin bands. */
export function capMass(z, a, c, n = 400) { let s = 0; const h = (z + 1) / n; for (let i = 0; i < n; i++) s += c * (1 + a * (-1 + (i + 0.5) * h)); return TAU * s * h; }

/* ── 7.10 products ── */
export const SPACES = {
  s1: { name: 'S¹', tex: 'S^1', dim: 1, gens: [['1', 0], ['d\\theta', 1]] },
  s2: { name: 'S²', tex: 'S^2', dim: 2, gens: [['1', 0], ['\\sigma', 2]] },
  s3: { name: 'S³', tex: 'S^3', dim: 3, gens: [['1', 0], ['\\nu', 3]] },
  t2: { name: 'T²', tex: 'T^2', dim: 2, gens: [['1', 0], ['d\\theta_1', 1], ['d\\theta_2', 1], ['d\\theta_{12}', 2]] },
  g2: { name: 'two-holed torus', tex: '\\Sigma_2', dim: 2, gens: [['1', 0], ['a_1', 1], ['b_1', 1], ['a_2', 1], ['b_2', 1], ['\\sigma', 2]] },
  p2: { name: 'plane minus 2 points', tex: '\\R^2\\!\\setminus 2', dim: 2, gens: [['1', 0], ['c_1', 1], ['c_2', 1]] },
};
export const betti = (s) => seq(0, SPACES[s].dim, SPACES[s].dim, (k) => SPACES[s].gens.filter((g) => g[1] === k).length);
export function productBetti(m, n) { const a = betti(m), b = betti(n), out = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return out; }

/** S² × S¹ : ψ = polar angle, φ = longitude, θ on the circle. Forms with an exact part e·d(...):
    1: dθ + e d(cos ψ sin θ);  2: sin ψ dψ∧dφ + e d(sin²ψ cos θ dφ);  3: sin ψ dψ∧dφ∧dθ + e d(sin²ψ dφ∧dθ) = (1 + 2e cos ψ) sin ψ dψ∧dφ∧dθ.
    Cycles: circle ψ(s), θ = 2πms + ...; graph θ = f(ψ) over the sphere; a small sphere round a point of the axis; all of it. Returns the running integral. */
export const PSI = 1.15;
export const cycles = {
  circle: (m, bend) => { const swing = m === 1 ? 0.7 * bend : 0.28 + 0.42 * bend, slide = m ? 0.9 * bend : 0.9; return { deg: 1, at: (s) => [PSI + swing * Math.cos(TAU * s), 0.9 + TAU * m * s + slide * Math.sin(TAU * s)] }; },
  sphere: (m, bend) => ({ deg: 2, at: (s) => [Math.PI * s, Math.PI + 2.2 * bend * Math.cos(2 * Math.PI * s)] }),
  small: (m, bend) => ({ deg: 2, at: (s) => [(0.35 + 0.5 * bend) * Math.sin(Math.PI * s), Math.PI - (1.1 + 1.2 * bend) * Math.cos(Math.PI * s)] }),
};
export function runningPeriod(kind, m, bend, e, n = 600) {
  const out = [[0, 0]]; let sum = 0;
  if (kind === 'whole') { for (let i = 0; i < n; i++) { const p = ((i + 0.5) * Math.PI) / n; sum += ((1 + 2 * e * Math.cos(p)) * Math.sin(p) * TAU * TAU * Math.PI) / n; out.push([(i + 1) / n, sum]); } return out; }
  const { deg, at } = cycles[kind](m, bend);
  for (let i = 0; i < n; i++) {
    const s = (i + 0.5) / n, h = 1e-4, [p, t] = at(s), [p1, t1] = at(s + h), [p0, t0] = at(s - h), dp = (p1 - p0) / (2 * h), dt = (t1 - t0) / (2 * h);
    sum += (deg === 1 ? dt + e * (-Math.sin(p) * Math.sin(t) * dp + Math.cos(p) * Math.cos(t) * dt) : TAU * (Math.sin(p) * dp + e * (2 * Math.sin(p) * Math.cos(p) * Math.cos(t) * dp - Math.sin(p) ** 2 * Math.sin(t) * dt))) / n; out.push([(i + 1) / n, sum]);
  }
  return out;
}

/** Functions on pairs of whole numbers, and how many products a(m)b(n) they need. */
export const TARGETS = {
  diagonal: (m, n) => (m === n ? 1 : 0),
  order: (m, n) => (m >= n ? 1 : 0),
  square: (m, n) => (m - n) ** 2,
  parity: (m, n) => ((m + n) % 2 ? 0 : 1),
};
export const table = (key, M, N) => Array.from({ length: M }, (_, m) => Array.from({ length: N }, (_, n) => TARGETS[key](m, n)));
/** Take away products one by one (cross through the largest remaining entry); each step lowers the rank by exactly one. Returns what is left after r steps. */
export function peel(A, r) {
  const R = A.map((x) => [...x]), big = Math.max(...A.flat().map(Math.abs), 1); let used = 0;
  while (used < r) {
    let p = 0, q = 0, best = 0; R.forEach((row, i) => row.forEach((x, j) => { if (Math.abs(x) > best + 1e-12 * big) { best = Math.abs(x); p = i; q = j; } })); if (best <= 1e-9 * big) break;
    const col = R.map((row) => row[q]), row = [...R[p]], d = R[p][q]; for (let i = 0; i < R.length; i++) for (let j = 0; j < row.length; j++) { R[i][j] -= (col[i] * row[j]) / d; if (Math.abs(R[i][j]) <= 1e-9 * big) R[i][j] = 0; } used++;
  }
  return { left: R, used, wrong: R.flat().filter((x) => x !== 0).length };
}
