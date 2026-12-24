// Models for FLUID 7.1 to 7.4: Stokes flow past a sphere, a box with moving walls (Navier–Stokes, steady), a shaken gap, drag on a sphere, Couette cells, dissipation.
export const TAU = 2 * Math.PI, RAD = Math.PI / 180;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const root = (f, a, b, n = 80) => { const up = f(a) > 0; for (let i = 0; i < n; i++) { const m = (a + b) / 2; if (f(m) > 0 === up) a = m; else b = m; } return (a + b) / 2; };

/* ── 7.1 Stokes flow past a fixed sphere: radius 1, stream 1 along x, viscosity 1 ── */
/** Speed (u, v) and the two forces per volume in a plane through the axis: visc = |∇²u|, iner = |(u·∇)u|. Real inertia is Re times iner. */
export function sphere(x, y) {
  const r2 = x * x + y * y, r = Math.sqrt(r2), A = 1 / (r2 * r), B = A / r2, C = B / r2, xy = 0.75 * x * y;
  const u = 1 - 0.75 / r - 0.25 * A - 0.75 * x * x * (A - B), v = -xy * (A - B);
  const ux = 0.75 * x * (A + B) - 1.5 * x * (A - B) + 0.75 * x * x * x * (3 * B - 5 * C), uy = 0.75 * y * (A + B) + 0.75 * x * x * y * (3 * B - 5 * C);
  const vx = -0.75 * y * (A - B) + xy * x * (3 * B - 5 * C), vy = -0.75 * x * (A - B) + xy * y * (3 * B - 5 * C);
  return { u, v, visc: 1.5 * Math.hypot(A - 3 * x * x * B, 3 * x * y * B), iner: Math.hypot(u * ux + v * uy, u * vx + v * vy) };
}
export const share = (r, deg) => { const q = sphere(r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)); return q.iner / q.visc; };
/** Distance (in radii) along a ray at which inertia, as computed from the Stokes flow, first equals the viscous force. */
export const equalAt = (Re, deg) => { let a = 1; for (let r = 1.002; r < 1e9; r *= 1.04) { if (Re * share(r, deg) >= 1) return root((x) => Re * share(x, deg) - 1, a, r); a = r; } return Infinity; };
export const sphereStream = (x, y) => { const r = Math.hypot(x, y); return r <= 1 ? 0 : 0.5 * y * y * (1 - 1.5 / r + 0.5 / r ** 3); };

/* ── 7.1 and 7.4 A square box whose top and left walls slide; steady flow at any Reynolds number that still has a steady answer ── */
export const lid = (s) => 16 * s * s * (1 - s) * (1 - s); // speed of a wall along itself: 1 in the middle, 0 at the corners
/** Fourth-order equation for the stream function on n × n cells; walls enter through ghost points. Returns solve(top, side, Re). */
export function box(n = 40) {
  const m = n - 1, N = m * m, h = 1 / n, w = 2 * m, L = new Float64Array(N * (w + 1)), at = (i, j) => (j - 1) * m + i - 1, inside = (i, j) => i > 0 && j > 0 && i < n && j < n;
  const put = (a, b, x) => { if (b <= a) L[a * (w + 1) + (b - a + w)] += x; };
  for (let j = 1; j < n; j++) for (let i = 1; i < n; i++) {
    const a = at(i, j); put(a, a, 20); for (const [di, dj, c] of [[1, 0, -8], [-1, 0, -8], [0, 1, -8], [0, -1, -8], [1, 1, 2], [1, -1, 2], [-1, 1, 2], [-1, -1, 2]]) if (inside(i + di, j + dj)) put(a, at(i + di, j + dj), c);
    for (const [di, dj] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { const p = i + di, q = j + dj; if (inside(p, q)) put(a, at(p, q), 1); else if (p < 0 || q < 0 || p > n || q > n) put(a, a, 1); }
  }
  const v1 = w + 1; // L[i * v1 + w + (j − i)] holds entry (i, j) of the lower band
  for (let i = 0; i < N; i++) { const io = i * v1 + w - i, j0 = Math.max(0, i - w); for (let j = j0; j <= i; j++) { const jo = j * v1 + w - j; let s = L[io + j]; for (let k = j0 > j - w ? j0 : j - w; k < j; k++) s -= L[io + k] * L[jo + k]; L[io + j] = i === j ? Math.sqrt(s) : s / L[jo + j]; } }
  const back = (b) => {
    for (let i = 0; i < N; i++) { const io = i * v1 + w - i; let s = b[i]; for (let k = Math.max(0, i - w); k < i; k++) s -= L[io + k] * b[k]; b[i] = s / L[io + i]; }
    for (let i = N - 1; i >= 0; i--) { const io = i * v1 + w - i, x = (b[i] /= L[io + i]); for (let k = Math.max(0, i - w); k < i; k++) b[k] -= L[io + k] * x; }
    return b;
  };
  const W = n + 1, wall = seq(0, 1, n, lid), full = (x) => { const P = new Float64Array(W * W); for (let j = 1; j < n; j++) for (let i = 1; i < n; i++) P[j * W + i] = x[at(i, j)]; return P; };
  /** Laplacian of the stream function at all nodes; at the walls from the ghost points. */
  const lap = (P, top, side) => { const Q = new Float64Array(W * W); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const k = j * W + i; Q[k] = i > 0 && j > 0 && i < n && j < n ? (P[k + 1] + P[k - 1] + P[k + W] + P[k - W] - 4 * P[k]) / (h * h) : (i === 0 ? 2 * P[k + 1] - 2 * h * -side * wall[j] : i === n ? 2 * P[k - 1] : 0) / (h * h) + (j === 0 ? 2 * P[k + W] : j === n ? 2 * P[k - W] + 2 * h * top * wall[i] : 0) / (h * h); } return Q; };
  function solve(top, side, Re = 0, start = null, tol = 1e-8) {
    const drive = new Float64Array(N); for (let i = 1; i < n; i++) { drive[at(i, n - 1)] -= 2 * h * top * wall[i]; drive[at(1, i)] += 2 * h * -side * wall[i]; }
    const rest = back(Float64Array.from(drive)); let x = start ? Float64Array.from(start) : Float64Array.from(rest), steps = 0, gap = 0; const X = [], F = [];
    const step = (y) => { const P = full(y), Q = lap(P, top, side), b = Float64Array.from(drive), c = (Re * h * h) / 4; for (let j = 1; j < n; j++) for (let i = 1; i < n; i++) { const k = j * W + i; b[at(i, j)] += c * ((P[k + W] - P[k - W]) * (Q[k + 1] - Q[k - 1]) - (P[k + 1] - P[k - 1]) * (Q[k + W] - Q[k - W])); } return back(b); };
    if (Re > 0) for (; steps < 120; steps++) { // Anderson’s acceleration of the fixed-point iteration
      const g = step(x), f = g.map((q, i) => q - x[i]); gap = Math.sqrt(f.reduce((s, q) => s + q * q, 0) / N); if (gap < tol) { x = g; break; }
      X.push(g); F.push(f); if (X.length > 9) { X.shift(); F.shift(); } const p = X.length - 1; if (!p) { x = g; continue; }
      const D = F.slice(0, p).map((o) => f.map((q, i) => q - o[i])), dot = (a, b) => { let s = 0; for (let i = 0; i < N; i++) s += a[i] * b[i]; return s; }, t = small(D.map((a) => D.map((b) => dot(a, b))), D.map((a) => dot(a, f)));
      x = Float64Array.from(g); for (let k = 0; k < p; k++) for (let i = 0; i < N; i++) x[i] -= t[k] * (g[i] - X[k][i]);
    }
    const P = full(x); return { n, h, W, P, Q: lap(P, top, side), x, top, side, Re, steps, ok: Re === 0 || gap < tol, ...speeds(P, top, side) };
  }
  const speeds = (P, top, side) => { const U = new Float64Array(W * W), V = new Float64Array(W * W); for (let j = 1; j < n; j++) for (let i = 1; i < n; i++) { const k = j * W + i; U[k] = (P[k + W] - P[k - W]) / (2 * h); V[k] = -(P[k + 1] - P[k - 1]) / (2 * h); } for (let i = 0; i <= n; i++) { U[n * W + i] = top * wall[i]; V[i * W] = side * wall[i]; } return { U, V }; };
  return { solve, n, lap };
}
/** Small dense system with a little damping, for the acceleration step. */
function small(A, b) { const n = b.length, M = A.map((r, i) => [...r.map((x, j) => x + (i === j ? 1e-12 * A[i][i] + 1e-300 : 0)), b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[n] / r[i]); }
/** Bilinear reader of a table of nodes on the unit square. */
export const reader = (n, T) => (x, y) => { const a = clamp(x * n, 0, n - 1e-9), b = clamp(y * n, 0, n - 1e-9), i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j, k = j * (n + 1) + i; return (1 - q) * ((1 - p) * T[k] + p * T[k + 1]) + q * ((1 - p) * T[k + n + 1] + p * T[k + n + 2]); };
/** Dissipation in the box (units μU²): ∫ω² over the box, walls with half weight. For walls that only slide along themselves this equals ∫2 e:e. */
export function boxDissipation({ n, h, Q }) { let D = 0; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) D += Q[j * (n + 1) + i] ** 2 * (i % n ? 1 : 0.5) * (j % n ? 1 : 0.5); return D * h * h; }
/** The same from strain rates in the middle of each cell: an independent, coarser sum, used in the tests. */
export function boxStrain({ n, W, h, U, V }) { let D = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * W + i, dx = (T) => (T[k + 1] + T[k + W + 1] - T[k] - T[k + W]) / (2 * h), dy = (T) => (T[k + W] + T[k + W + 1] - T[k] - T[k + 1]) / (2 * h), s = dy(U) + dx(V); D += (2 * dx(U) ** 2 + 2 * dy(V) ** 2 + s * s) * h * h; } return D; }
/** Difference of two box flows, as a flow of its own (it vanishes on the walls if the drives add up). */
export const minus = (a, ...bs) => { const d = (k) => a[k].map((q, i) => bs.reduce((s, b) => s - b[k][i], q)); return { n: a.n, h: a.h, W: a.W, U: d('U'), V: d('V'), P: d('P'), Q: d('Q') }; };
/** Place of the largest |stream function|: the centre of the main eddy, refined by a parabola in each direction. */
export function eye({ n, W, P }) { let k = W + 1; for (let j = 1; j < n; j++) for (let i = 1; i < n; i++) if (Math.abs(P[j * W + i]) > Math.abs(P[k])) k = j * W + i; const fit = (d) => { const a = P[k - d], b = P[k], c = P[k + d], q = a - 2 * b + c; return q ? (a - c) / (2 * q) : 0; }; return [((k % W) + fit(1)) / n, (Math.floor(k / W) + fit(W)) / n, P[k]]; }

/* ── 7.1 A gap whose upper wall is shaken: u = Re[e^{iωt} sinh(λy)/sinh λ], λ² = iN, N = ρh²ω/μ ── */
export function shaken(N) {
  const k = Math.sqrt(N / 2), big = (y) => { const c = Math.exp(k * (y - 1)), d = Math.exp(-2 * k * y), e = Math.exp(-2 * k), a = [c * (1 - d) * Math.cos(k * y), c * (1 + d) * Math.sin(k * y)], b = [(1 - e) * Math.cos(k), (1 + e) * Math.sin(k)], q = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / q, (a[1] * b[0] - a[0] * b[1]) / q]; };
  return { at: big, u: (y, ph) => { const [p, q] = big(y); return p * Math.cos(ph) - q * Math.sin(ph); }, off: Math.max(...seq(0, 1, 200, (y) => { const [p, q] = big(y); return Math.hypot(p - y, q); })) };
}

/* ── 7.2 Drag on a sphere ── */
export const g = 9.81, AIR = { mu: 1.81e-5, rho: 1.2, free: 0.066e-6 }, WATER = 998, STEEL = 7800, HONEY = 1420;
/** Empirical fit (Schiller and Naumann) for drag ÷ Stokes drag; Re built with the diameter. */
export const excess = (Re) => 1 + 0.15 * Re ** 0.687;
/** Millikan’s fit: drag ÷ Stokes drag is 1 / slip(l/a). */
export const slip = (Kn) => 1 + Kn * (0.864 + 0.29 * Math.exp(-1.25 / Kn));
export const stokesSpeed = (a, d, mu) => (2 / 9) * d * g * a * a / mu;
/** Final speed with the empirical fit, and slip if a free path is given. */
export function fallSpeed(a, { solid, fluid, mu, free = 0 }) { const S = stokesSpeed(a, solid - fluid, mu), s = free ? slip(free / a) : 1, U = root((x) => (x * excess((2 * a * fluid * x) / mu)) / s - S, 0, S * s); return { U, S, Re: (2 * a * fluid * U) / mu, ReS: (2 * a * fluid * S) / mu, slip: s }; }
export const cd = (Re) => (24 / Re) * excess(Re);
/** Sphere of radius 1 moving at speed 1 (viscosity 1) in fluid at rest, alone or at the centre of a fixed sphere of radius b. Stream function sin²θ (A/r + Br + Cr² + Dr⁴). */
export function creeping({ b = Infinity, bubble = false } = {}) {
  const f = [(r) => 1 / r, (r) => r, (r) => r * r, (r) => r ** 4], d = [(r) => -1 / (r * r), () => 1, (r) => 2 * r, (r) => 4 * r ** 3], dd = [(r) => 2 / r ** 3, () => 0, () => 2, (r) => 12 * r * r], use = b < Infinity ? 4 : 2;
  const skin = bubble ? (k) => -dd[k](1) + 2 * d[k](1) - 2 * f[k](1) : (k) => d[k](1), rows = [seq(0, use - 1, use - 1, (k) => f[Math.round(k)](1)), seq(0, use - 1, use - 1, (k) => skin(Math.round(k)))], rhs = [0.5, bubble ? 0 : 1];
  if (use === 4) { rows.push([0, 1, 2, 3].map((k) => f[k](b)), [0, 1, 2, 3].map((k) => d[k](b))); rhs.push(0, 0); }
  const c = [...small2(rows, rhs), 0, 0].slice(0, 4), F = (r) => c.reduce((s, q, k) => s + (q ? q * f[k](r) : 0), 0), F1 = (r) => c.reduce((s, q, k) => s + (q ? q * d[k](r) : 0), 0), F2 = c.reduce((s, q, k) => s + (q ? q * dd[k](1) : 0), 0);
  const press = 2 * c[1] + 20 * c[3], pull = 2 * (2 * F1(1) - 4 * F(1)), shear = -F2 + 2 * F1(1) - 2 * F(1); // on r = 1: p = press cosθ, 2∂u_r/∂r = pull cosθ, σ_rθ = shear sinθ
  return { c, press, pull, shear, factor: c[1] / 0.75, speed: (r, th) => [(2 * F(r) * Math.cos(th)) / (r * r), (-F1(r) * Math.sin(th)) / r],
    /** Force along the axis against the motion, from the front pole (θ = 0) to angle θ: [pressure, viscous stress]. */
    upTo: (th) => { const k = (2 * Math.PI * (1 - Math.cos(th) ** 3)) / 3; return [press * k, -pull * k + shear * 2 * Math.PI * (2 / 3 - Math.cos(th) + Math.cos(th) ** 3 / 3)]; } };
}
function small2(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[n] / r[i]); }
export const cage = (l) => (4 * (1 - l ** 5)) / (4 - 9 * l + 10 * l ** 3 - 9 * l ** 5 + 4 * l ** 6);

/* ── 7.3 Couette cells. Lengths in mm unless said otherwise ── */
export const CELL = { a: 30, b: 50 }, LIMIT = 71.7; // LIMIT: Ωa(b−a)/ν at which Taylor vortices begin for a/b = 0.6
/** Part of the inner wall’s turning that the ring at radius r makes, in Stokes flow with the outer wall at rest. */
export const ring = (r, { a, b } = CELL) => (r ** -2 - b ** -2) / (a ** -2 - b ** -2);
export const strain = (r, turns, { a, b } = CELL) => (TAU * turns * 2 * r ** -2) / (a ** -2 - b ** -2);
/** Fixed list of normal random numbers (Box–Muller on a small generator). */
export function normals(n, seed = 7) { const z = new Float32Array(n); let s = seed >>> 0; const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; for (let i = 0; i < n; i += 2) { const r = Math.sqrt(-2 * Math.log(1 - u())), a = TAU * u(); z[i] = r * Math.cos(a); if (i + 1 < n) z[i + 1] = r * Math.sin(a); } return z; }
/** A blob of dye turned and turned back, with diffusion D (mm²/s); T seconds each way in K steps. Positions are kept at every step. */
export function trip({ D, T, turns, K = 80, count = 700, at = 40, size = 3, noise }) {
  const { a, b } = CELL, R = new Float32Array((2 * K + 1) * count), A = new Float32Array((2 * K + 1) * count), miss = [], s = Math.sqrt((2 * D * T) / K), W = (TAU * turns) / K, start = -Math.PI / 2;
  const line = a ** -2 - b ** -2, turn = (r) => (1 / (r * r) - 1 / (b * b)) / line; let q = 0; const r = new Float64Array(count), th = new Float64Array(count), r0 = new Float64Array(count), t0 = new Float64Array(count), w0 = new Float64Array(count);
  for (let i = 0; i < count; i++) { const d = size * Math.sqrt((i + 0.5) / count), f = i * 2.399963229728653, x = d * Math.cos(f), y = -at + d * Math.sin(f); r0[i] = r[i] = Math.hypot(x, y); t0[i] = th[i] = Math.atan2(y, x); w0[i] = turn(r[i]); R[i] = r[i]; A[i] = th[i]; }
  miss.push([0, 0, 0]);
  for (let k = 1; k <= 2 * K; k++) { const w = k <= K ? W : -W, sum = k <= K ? W * k : W * (2 * K - k); let along = 0, across = 0; for (let i = 0; i < count; i++) { const o = r[i]; let n = o + s * noise[q++] + ((D * T) / K) / o; if (n < a) n = 2 * a - n; if (n > b) n = 2 * b - n; th[i] += w * 0.5 * (turn(o) + turn(n)) + (s * noise[q++]) / o; r[i] = n; R[k * count + i] = n; A[k * count + i] = th[i]; across += (n - r0[i]) ** 2; along += (r0[i] * (th[i] - t0[i] - sum * w0[i])) ** 2; } miss.push([(k * T) / K, Math.sqrt(along / count), Math.sqrt(across / count)]); }
  return { R, A, count, K, miss, start };
}
/** The same miss for a uniform shear that reaches strain S after T seconds and runs back: standard deviations along and across the stream (mm). */
export function missLaw(D, T, S, t) { const G = t <= T ? t / T : 2 - t / T, sum = t <= T ? (T * G ** 3) / 3 : (T * (G ** 3 + 2 * (1 - G) ** 3)) / 3; return [Math.sqrt(2 * D * (t + S * S * sum)), Math.sqrt(2 * D * t)]; }
/** Fluid with inertia between the cylinders, flow staying circular: angle turned by each ring (in turns) while the inner wall makes N turns in T s, comes back, and stops. nu in mm²/s. Below LIMIT the rest lasts 8 decay times, so that the fluid really is at rest at the end. */
export function heavy({ nu, T, turns, cells = 60, steps = 160 }) {
  const { a, b } = CELL, h = (b - a) / cells, dt = T / steps, tau = (b - a) ** 2 / (Math.PI ** 2 * nu), rest = swirl({ nu, T, turns }) > LIMIT ? clamp(8 * tau, 0.2 * T, 3 * T) : Math.max(8 * tau, 0.2 * T), M = 2 * steps + Math.ceil(rest / dt), r = seq(a, b, cells), v = new Float64Array(cells + 1), X = new Float64Array(cells + 1), rows = [new Float32Array(cells + 1)], c = new Float64Array(cells + 1), d = new Float64Array(cells + 1), k = (nu * dt) / (h * h), w = (TAU * turns * a) / T;
  for (let n = 1; n <= M; n++) { v[0] = n <= steps ? w : n <= 2 * steps ? -w : 0; c[0] = 0; d[0] = v[0]; for (let i = 1; i < cells; i++) { const lo = -k * (1 - h / (2 * r[i])), up = -k * (1 + h / (2 * r[i])), q = 1 + k * (2 + (h * h) / (r[i] * r[i])) - lo * c[i - 1]; c[i] = up / q; d[i] = (v[i] - lo * d[i - 1]) / q; } v[cells] = 0; for (let i = cells - 1; i > 0; i--) v[i] = d[i] - c[i] * v[i + 1]; const row = new Float32Array(cells + 1); for (let i = 0; i <= cells; i++) { X[i] += v[i] * dt; row[i] = X[i] / (TAU * r[i]); } rows.push(row); }
  return { r, rows, dt, steps, end: M * dt, tau };
}
export const swirl = ({ nu, T, turns }) => (((TAU * turns) / T) * CELL.a * (CELL.b - CELL.a)) / nu;

/** Stokes flow between two circles that turn about their own centres (inner radius a, outer b, centres e apart), in closed form with bipolar coordinates.
 *  (α, β): x + iy = i c cot((β + iα)/2), circles are α = const; h = (cosh α − cos β)/c and hψ = f(α) + g(α) cos β with four functions in each of f and g. */
export function offCentre(e, a = 30, b = 50) {
  const x1 = (b * b - a * a - e * e) / (2 * e), x2 = x1 + e, c = Math.sqrt(x1 * x1 - a * a), a1 = Math.asinh(c / a), a2 = Math.asinh(c / b); // centres at x1 (inner) and x2 (outer) on the axis
  const f = [[Math.cosh, Math.sinh], [Math.sinh, Math.cosh], [(s) => s * Math.cosh(s), (s) => Math.cosh(s) + s * Math.sinh(s)], [(s) => s * Math.sinh(s), (s) => Math.sinh(s) + s * Math.cosh(s)]];
  const G = [[() => 1, () => 0], [(s) => s, () => 1], [(s) => Math.cosh(2 * s), (s) => 2 * Math.sinh(2 * s)], [(s) => Math.sinh(2 * s), (s) => 2 * Math.cosh(2 * s)]], zero = [0, 0, 0, 0];
  /** speeds: of the inner and outer wall along themselves. Unknown: 4 + 4 coefficients and the wall values K1, K2 of ψ. */
  const flow = (u1, u2) => { const rows = [], rhs = [], add = (r, q) => { rows.push(r); rhs.push(q); };
    for (const [s, u, k] of [[a1, u1, 0], [a2, u2, 1]]) { const K = (q) => [k ? 0 : q, k ? q : 0]; add([...f.map((p) => p[0](s)), ...zero, ...K(-Math.cosh(s) / c)], 0); add([...zero, ...G.map((p) => p[0](s)), ...K(1 / c)], 0); add([...f.map((p) => p[1](s)), ...zero, ...K(-Math.sinh(s) / c)], u); add([...zero, ...G.map((p) => p[1](s)), 0, 0], 0); }
    add([0, 0, 0, 0, 0, 0, 0, 0, 0, 1], 0); add([0, 0, 1, 0, 0, 1, 0, 0, 0, 0], 0); return small2(rows, rhs); };
  const cell = { a, b, e, c, a1, a2, x1, x2, inner: flow(1, 0), outer: flow(0, 1) };
  /** ψ and velocity (counterclockwise positive) at (α, β) for the coefficients q. The velocity is d(α, β)/dt = h² (−ψ_β, ψ_α) in bipolar coordinates. */
  cell.psi = (q, al, be) => { let F = 0, H = 0; for (let k = 0; k < 4; k++) { F += q[k] * f[k][0](al); H += q[k + 4] * G[k][0](al); } return ((F + H * Math.cos(be)) * c) / (Math.cosh(al) - Math.cos(be)); };
  cell.rate = (q, al, be) => { const E = Math.exp(al), I = 1 / E, C = (E + I) / 2, S = (E - I) / 2, C2 = 2 * C * C - 1, S2 = 2 * S * C, cb = Math.cos(be), sb = Math.sin(be), h = (C - cb) / c, F = q[0] * C + q[1] * S + al * (q[2] * C + q[3] * S), F1 = q[0] * S + q[1] * C + q[2] * (C + al * S) + q[3] * (S + al * C), H = q[4] + q[5] * al + q[6] * C2 + q[7] * S2, H1 = q[5] + 2 * q[6] * S2 + 2 * q[7] * C2, U = F + H * cb; return [h * H * sb + (U * sb) / c, h * (F1 + H1 * cb) - (U * S) / c]; }; // h²ψ_α = h(hψ)_α − h_α(hψ), and the same for β
  cell.to = (x, y) => { const X = x + x2, d = (X * X + y * y + c * c); return [Math.atanh((2 * c * X) / d), Math.atan2(2 * c * y, X * X + y * y - c * c)]; }; // x, y from the centre of the outer circle
  cell.from = (al, be) => { const k = c / (Math.cosh(al) - Math.cos(be)); return [k * Math.sinh(al) - x2, k * Math.sin(be)]; };
  return cell;
}
/** Dye in a cell whose inner circle sits e mm off centre. Legs: inner wall by `inner` turns, outer wall by `outer` turns, then both back, in reverse order or in the order in which they came. Keeps every position (mm, from the centre of the outer circle). */
export function voyage({ e, inner, outer, back = 'reverse', K = 48, count = 260, at = [0, -40], size = 4 }) {
  const { a, b } = CELL, C = e > 0 ? offCentre(e) : null, A = (s) => ({ q: C?.inner, S: s * TAU * inner * a, w: (r) => ring(r) / a }), B = (s) => ({ q: C?.outer, S: s * TAU * outer * b, w: (r) => (1 - ring(r)) / b }), legs = [A(1), B(1), ...(back === 'reverse' ? [B(-1), A(-1)] : [A(-1), B(-1)])];
  const X = new Float32Array((4 * K + 1) * count), Y = new Float32Array((4 * K + 1) * count), P = [];
  for (let i = 0; i < count; i++) { const d = size * Math.sqrt((i + 0.5) / count), f = i * 2.399963229728653, x = at[0] + d * Math.cos(f), y = at[1] + d * Math.sin(f); X[i] = x; Y[i] = y; P.push(C ? C.to(x, y) : [Math.hypot(x, y), Math.atan2(y, x)]); }
  legs.forEach((L, l) => { for (let k = 1; k <= K; k++) for (let i = 0; i < count; i++) { const p = P[i], j = (l * K + k) * count + i; if (!C) { p[1] += (L.S / K) * L.w(p[0]); X[j] = p[0] * Math.cos(p[1]); Y[j] = p[0] * Math.sin(p[1]); continue; }
    const n = Math.max(1, Math.ceil((Math.abs(L.S) / K) / 12)), h = L.S / K / n; if (h) for (let m = 0; m < n; m++) { const k1 = C.rate(L.q, p[0], p[1]), k2 = C.rate(L.q, p[0] + (h / 2) * k1[0], p[1] + (h / 2) * k1[1]), k3 = C.rate(L.q, p[0] + (h / 2) * k2[0], p[1] + (h / 2) * k2[1]), k4 = C.rate(L.q, p[0] + h * k3[0], p[1] + h * k3[1]); p[0] += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); p[1] += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); }
    [X[j], Y[j]] = C.from(p[0], p[1]); } });
  let s = 0, far = 0; const z = 4 * K * count; for (let i = 0; i < count; i++) { const d = Math.hypot(X[z + i] - X[i], Y[z + i] - Y[i]); s += d; far = Math.max(far, d); }
  return { X, Y, K, count, mean: s / count, far };
}

/* ── 7.4 Dissipation: a channel of height 1 and period 1, mean speed 1, viscosity 1 ── */
const PI = Math.PI, SIZES = [0.03, 0.02, 0.005]; // stream-function amplitude of one step of each added flow
/** Velocity gradients at (x, y): base flow (flux, slip) plus sin²(πy) × (a + b cos 2πx + c sin 4πx). */
export function channel({ add = [0, 0, 0], flux = 1, slip = 0 } = {}) {
  const [a, b, c] = add.map((k, i) => k * SIZES[i]);
  return (x, y) => {
    const Y = Math.sin(PI * y) ** 2, Y1 = PI * Math.sin(2 * PI * y), Y2 = 2 * PI * PI * Math.cos(2 * PI * y), p = 2 * PI, q = 4 * PI, X = a + b * Math.cos(p * x) + c * Math.sin(q * x), X1 = -b * p * Math.sin(p * x) + c * q * Math.cos(q * x), X2 = -b * p * p * Math.cos(p * x) - c * q * q * Math.sin(q * x), f = flux * (1 - slip);
    return { psi: flux * slip * y + f * (3 * y * y - 2 * y ** 3) + Y * X, u: flux * slip + 6 * f * y * (1 - y) + Y1 * X, v: -Y * X1, ux: Y1 * X1, uy: 6 * f * (1 - 2 * y) + Y2 * X, vx: -Y * X2 };
  };
}
export const heating = (q) => 4 * q.ux * q.ux + (q.uy + q.vx) ** 2; // 2 e:e with v_y = −u_x
export function channelLoss(o, n = 32) { const f = channel(o), G = 0.5 / Math.sqrt(3); let D = 0; for (let j = 0; j < n; j++) for (const g2 of [-G, G]) for (let i = 0; i < n; i++) D += heating(f(i / n, (j + 0.5 + g2) / n)); return D / (2 * n * n); } // Gauss points in y, even spacing along the period
/** Drag ÷ (μU) of an ellipsoid with semi-axes a (along the motion), b, c: 16π / (∫ds/Δ + a²∫ds/((a² + s)Δ)). */
export function ellipsoid(a, b, c, n = 160) { let S = 0; const top = Math.max(a, b, c); for (let i = 0; i < n; i++) { const w = ((i + 0.5) / n) * (PI / 2), t = Math.tan(w), s = top * top * t * t, ds = 2 * top * top * t * (1 + t * t) * (PI / 2 / n); S += (ds / Math.sqrt((a * a + s) * (b * b + s) * (c * c + s))) * (1 + (a * a) / (a * a + s)); } return (16 * PI) / S; }
