// Models for OPT 7.5–7.9: gradient descent with exact constants, exact line search, long steps, changed norms, momentum.
// Everywhere m is the least and L the greatest curvature, κ = L/m, and the gap is f − f*.
import { eig2 } from './ch01.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

/* ── 7.5: fixed step on strongly convex functions (L = 1, so the step h is measured in units of 1/L) ── */
/** Worst factor for the distance in one step; its square is the worst factor for the gap. */
export const rho = (h, m, L = 1) => Math.max(Math.abs(1 - h * m), Math.abs(1 - h * L));
/** Whole steps after which the gap is certainly at most tol times the first gap. Infinity: no guarantee. */
export const stepsFor = (r, tol) => (r >= 1 ? Infinity : r <= 0 ? 1 : Math.max(1, Math.ceil(Math.log(tol) / (2 * Math.log(r)) - 1e-9)));
/** Gradient descent on f = (m x² + y²)/2 from (x, y). */
export function valley(m, h, x, y, n) {
  const out = []; const p = 1 - h * m, q = 1 - h;
  for (let k = 0; k <= n; k++) { out.push({ x, y, d: Math.hypot(x, y), gap: (m * x * x + y * y) / 2 }); x *= p; y *= q; }
  return out;
}
const S3 = 1 / Math.sqrt(3), lncosh = (x) => { const a = Math.abs(x); return a < 1 ? Math.log1p(Math.sinh(a) ** 2) / 2 : a + Math.log1p(Math.exp(-2 * a)) - Math.LN2; };
/** One-variable test functions with greatest curvature 1 and least value 0; dist = distance to the nearest minimiser. */
export const LINE = { // bend: curvature m at 0, rising to 1 far away
  bend: { f: (x, m) => (x * x) / 2 - (1 - m) * lncosh(x), g: (x, m) => x - (1 - m) * Math.tanh(x), dist: Math.abs, strong: true },
  four: { f: (x) => { const a = Math.abs(x); return a <= S3 ? x ** 4 / 4 : S3 ** 4 / 4 + S3 ** 3 * (a - S3) + (a - S3) ** 2 / 2; }, g: (x) => { const a = Math.abs(x); return Math.sign(x) * (a <= S3 ? a ** 3 : S3 ** 3 + a - S3); }, dist: Math.abs, strong: false },
  floor: { f: (x) => Math.max(Math.abs(x) - 1, 0) ** 2 / 2, g: (x) => Math.sign(x) * Math.max(Math.abs(x) - 1, 0), dist: (x) => Math.max(Math.abs(x) - 1, 0), strong: false },
};
export function lineRun(kind, m, h, x, n) { const F = LINE[kind], out = []; for (let k = 0; k <= n; k++) { out.push({ x, gap: F.f(x, m), d: F.dist(x) }); x -= h * F.g(x, m); } return out; }

/* ── 7.6: exact line search ── */
/** Factor of the gap in every step in two dimensions; c = ratio of the two gradient components. */
export const zigzag = (kappa, c) => { const s = c - 1 / c; return Number.isFinite(s) ? (kappa - 1) ** 2 / ((kappa + 1) ** 2 + s * s * kappa) : 0; };
export const zigSteps = (kappa, c, tol = 1e-6) => { const f = zigzag(kappa, c); return f <= 0 ? 1 : Math.max(1, Math.ceil(Math.log(tol) / Math.log(f) - 1e-9)); };
/** Exact line search on f = (x² + κ y²)/2 until the gap is below tol of the first. */
export function exactQuad(kappa, x, y, tol = 1e-6, most = 5000) {
  const f = (a, b) => (a * a + kappa * b * b) / 2, out = [{ x, y, gap: f(x, y) }], f0 = out[0].gap;
  while (out.length <= most && out.at(-1).gap > tol * f0) { const g = [x, kappa * y], num = g[0] ** 2 + g[1] ** 2, den = g[0] ** 2 + kappa * g[1] ** 2; if (!(num > 0)) break; const t = num / den; x -= t * g[0]; y -= t * g[1]; const gap = f(x, y); out.push({ x, y, t, gap: gap < 1e-30 * f0 ? 0 : gap }); }
  return out;
}
/** Real roots of a t³ + b t² + c t + d with a > 0, polished by Newton steps. */
export function cubicRoots(a, b, c, d) {
  const p = b / (3 * a), q = c / a, r = d / a, Q = p * p - q / 3, R = (2 * p ** 3 - p * q + r) / 2; let out;
  if (R * R < Q ** 3) { const th = Math.acos(clamp(R / Math.sqrt(Q ** 3), -1, 1)), s = -2 * Math.sqrt(Q); out = [0, 1, 2].map((k) => s * Math.cos((th + 2 * Math.PI * (k - 1)) / 3) - p); }
  else { const A = -Math.sign(R || 1) * Math.cbrt(Math.abs(R) + Math.sqrt(Math.max(0, R * R - Q ** 3))); out = [A + (A ? Q / A : 0) - p]; }
  return out.map((t) => { for (let i = 0; i < 4; i++) { const u = ((a * t + b) * t + c) * t + d, w = (3 * a * t + 2 * b) * t + c; if (!w) break; const s = u / w; if (!Number.isFinite(s)) break; t -= s; } return t; });
}
export const rosen = (x, y) => (1 - x) ** 2 + 100 * (y - x * x) ** 2;
export const rosenGrad = (x, y) => [-2 * (1 - x) - 400 * x * (y - x * x), 200 * (y - x * x)];
/** Steepest descent on Rosenbrock's function; along each line f is a polynomial of degree 4, so its least value is found from a cubic. */
export function exactRosen(x, y, tol = 1e-6, most = 20000) {
  const out = [{ x, y, gap: rosen(x, y) }], f0 = out[0].gap;
  while (out.length <= most && out.at(-1).gap > tol * f0) {
    const [g1, g2] = rosenGrad(x, y), d1 = -g1, d2 = -g2, A = 1 - x, q0 = y - x * x, q1 = d2 - 2 * x * d1, q2 = -d1 * d1; if (Math.hypot(d1, d2) < 1e-14) break;
    const c1 = -2 * A * d1 + 200 * q0 * q1, c2 = 2 * d1 * d1 + 200 * (q1 * q1 + 2 * q0 * q2), c3 = 600 * q1 * q2, c4 = 400 * q2 * q2;
    const ts = (c4 > 1e-300 ? cubicRoots(c4, c3, c2, c1) : [-c1 / c2]).filter((t) => t > 0); if (!ts.length) break;
    const t = ts.reduce((a, b) => (rosen(x + b * d1, y + b * d2) < rosen(x + a * d1, y + a * d2) ? b : a)); const nx = x + t * d1, ny = y + t * d2, gap = rosen(nx, ny); if (!(gap < out.at(-1).gap)) break; x = nx; y = ny; out.push({ x, y, t, gap });
  }
  return out;
}
/** Exact line search followed in the coordinates of the gradient along the eigenvectors. */
export function eigenRun(lambda, g, n) {
  let v = [...g]; const out = []; let gap = v.reduce((s, x, i) => s + (x * x) / lambda[i], 0);
  for (let k = 0; k <= n; k++) {
    let a = 0, b = 0; for (let i = 0; i < v.length; i++) { a += v[i] * v[i]; b += lambda[i] * v[i] * v[i]; }
    const size = Math.sqrt(a), u = v.map((x) => x / size), t = a / b, next = u.map((x, i) => x * (1 - t * lambda[i])); let e0 = 0, e1 = 0; u.forEach((x, i) => { e0 += (x * x) / lambda[i]; e1 += (next[i] * next[i]) / lambda[i]; });
    const factor = e1 / e0; out.push({ u, t, factor, gap }); gap *= factor; v = next;
  }
  return out;
}

/* ── 7.7: convex, not strongly convex (L = 1, start at distance R = 1) ── */
export const tight = (n, h = 1) => 1 / (4 * n * h + 2), classic = (n) => 1 / (2 * n);
/** Exact worst case for the constant step h in (0, 2) (Kim). */
export const worstConst = (n, h) => Math.max(1 / (1 + 2 * n * h), Math.abs(1 - h) ** (2 * n)) / 2;
/** Constant step with the least worst case when n is known. */
export function bestConst(n) { let a = 1, b = 2; for (let i = 0; i < 60; i++) { const h = (a + b) / 2; if (1 / (1 + 2 * n * h) > (h - 1) ** (2 * n)) a = h; else b = h; } const h = (a + b) / 2; return { h, value: worstConst(n, h) }; }
export const SILVER = 1 + Math.SQRT2;
export const silverStep = (i) => { let e = 0; while (i % 2 === 0) { i /= 2; e++; } return 1 + SILVER ** (e - 1); };
export const silverBound = (k) => 1 / (1 + Math.sqrt(4 * SILVER ** (2 * k) - 3));
export const HUBER = (w) => ({ f: (x) => { const a = Math.abs(x); return a <= w ? (x * x) / 2 : w * a - (w * w) / 2; }, g: (x) => clamp(x, -w, w) });
/** The function that is worst after N steps of length 1/L, run from x = 1: exactly x_k = 1 − k/(2N + 1), and the minimum from step 2N + 1 on. */
export function worstRun(N, n) { const w = 1 / (2 * N + 1), gap = new Float64Array(n + 1), xs = new Float64Array(n + 1); for (let k = 0; k <= Math.min(n, 2 * N); k++) { xs[k] = (2 * N + 1 - k) * w; gap[k] = w * xs[k] - (w * w) / 2; } return { gap, xs }; }
/** |x|^p / (p(p−1)) on [−1, 1]; its greatest curvature there is 1. */
export const POWER = (p) => ({ f: (x) => Math.abs(x) ** p / (p * (p - 1)), g: (x) => (Math.sign(x) * Math.abs(x) ** (p - 1)) / (p - 1) });
/** e^−x: greatest curvature 1 for x ≥ 0, least value 0 never reached. */
export const DECAY = { f: (x) => Math.exp(-x), g: (x) => -Math.exp(-x) };
export function run1(F, x, n, step = () => 1) { const gap = new Float64Array(n + 1), xs = new Float64Array(n + 1); for (let k = 0; k <= n; k++) { xs[k] = x; gap[k] = F.f(x); x -= step(k + 1) * F.g(x); } return { gap, xs }; }

/* ── 7.8: other norms ── */
/** Boyd and Vandenberghe's example e^(x₁+3x₂−0.1) + e^(x₁−3x₂−0.1) + e^(−x₁−0.1) in its own coordinates. */
const E1 = Math.exp(-0.1);
export const boyd = (x, y) => E1 * (Math.exp(x + 3 * y) + Math.exp(x - 3 * y) + Math.exp(-x));
export const boydGrad = (x, y) => { const a = E1 * Math.exp(x + 3 * y), b = E1 * Math.exp(x - 3 * y), c = E1 * Math.exp(-x); return [a + b - c, 3 * (a - b)]; };
export const boydHess = (x, y) => { const a = E1 * Math.exp(x + 3 * y), b = E1 * Math.exp(x - 3 * y), c = E1 * Math.exp(-x); return [[a + b + c, 3 * (a - b)], [3 * (a - b), 9 * (a + b)]]; };
export const BOYD_MIN = { x: -Math.LN2 / 2, y: 0, f: 2 * Math.SQRT2 * E1 };
export const inv2 = ([[a, b], [c, d]]) => { const D = a * d - b * c; return [[d / D, -b / D], [-c / D, a / D]]; };
export const mul = ([[a, b], [c, d]], [x, y]) => [a * x + b * y, c * x + d * y];
/** Symmetric matrix with determinant 1 whose long curvature axis has ratio r, turned by the angle t; pow = 1, ½, −½, −1. */
export function shape(r, t, pow = 1) { const c = Math.cos(t), s = Math.sin(t), a = r ** (-pow / 2), b = r ** (pow / 2); return [[a * c * c + b * s * s, (a - b) * c * s], [(a - b) * c * s, a * s * s + b * c * c]]; }
/** κ of the Hessian H in the coordinates x′ = P^½ x. */
export function kappaIn(H, r, t) { const Q = shape(r, t, -0.5), A = [mul(H, [Q[0][0], Q[1][0]]), mul(H, [Q[0][1], Q[1][1]])], M = [[Q[0][0] * A[0][0] + Q[0][1] * A[0][1], Q[0][0] * A[1][0] + Q[0][1] * A[1][1]], [Q[1][0] * A[0][0] + Q[1][1] * A[0][1], Q[1][0] * A[1][0] + Q[1][1] * A[1][1]]]; const { l1, l2 } = eig2(M); return l2 / l1; }
/** The page turns the example by 30° so that no coordinate axis is special: value, gradient and Hessian in page coordinates. */
export const TURN = Math.PI / 6;
const C0 = Math.cos(TURN), S0 = Math.sin(TURN), own = (x, y) => [C0 * x + S0 * y, C0 * y - S0 * x], page = (x, y) => [C0 * x - S0 * y, S0 * x + C0 * y];
export const land = (x, y) => boyd(...own(x, y)), landGrad = (x, y) => page(...boydGrad(...own(x, y)));
export const landHess = (x, y) => { const [[a, b], [, d]] = boydHess(...own(x, y)), p = C0 * C0 * a - 2 * C0 * S0 * b + S0 * S0 * d, q = S0 * S0 * a + 2 * C0 * S0 * b + C0 * C0 * d, r = C0 * S0 * (a - d) + (C0 * C0 - S0 * S0) * b; return [[p, r], [r, q]]; };
const M0 = page(-Math.LN2 / 2, 0); export const LAND_MIN = { x: M0[0], y: M0[1], f: BOYD_MIN.f }, LAND_START = page(-1, 1);
/** Point in direction a (radians) from the minimum on the level curve with the given gap. */
export function onLevel(a, gap) { const c = Math.cos(a), s = Math.sin(a); let lo = 0, hi = 0.1; while (land(LAND_MIN.x + hi * c, LAND_MIN.y + hi * s) - LAND_MIN.f < gap) hi *= 2; for (let i = 0; i < 40; i++) { const r = (lo + hi) / 2; if (land(LAND_MIN.x + r * c, LAND_MIN.y + r * s) - LAND_MIN.f < gap) lo = r; else hi = r; } return [LAND_MIN.x + hi * c, LAND_MIN.y + hi * s]; }
/** Direction of steepest descent at a gradient g. kind: 'oval' (norm with matrix P), 'one' (ℓ₁ norm), 'newton' (P = Hessian here). */
export function direction(kind, g, Pinv, H) { if (kind === 'one') return Math.abs(g[0]) >= Math.abs(g[1]) ? [-g[0], 0] : [0, -g[1]]; const d = mul(kind === 'newton' ? inv2(H) : Pinv, g); return [-d[0], -d[1]]; }
/** Descent on Boyd's function with exact line search in the chosen norm until the gap is below tol. */
export function normRun(kind, r, t, x, y, tol = 1e-10, most = 3000) {
  const Pinv = shape(r, t, -1), out = [{ x, y, gap: land(x, y) - LAND_MIN.f }];
  while (out.length <= most && out.at(-1).gap > tol) {
    const d = direction(kind, landGrad(x, y), Pinv, landHess(x, y)), slope = (s) => { const g = landGrad(x + s * d[0], y + s * d[1]); return g[0] * d[0] + g[1] * d[1]; };
    let a = 0, b = 1e-3 / Math.hypot(...d) + 1e-300; while (slope(b) < 0) { a = b; b *= 2; if (b > 1e12) break; }
    for (let i = 0; i < 60 && b - a > 1e-16 * b; i++) { const c = (a + b) / 2; if (slope(c) < 0) a = c; else b = c; }
    const s = (a + b) / 2; x += s * d[0]; y += s * d[1]; out.push({ x, y, gap: Math.max(0, land(x, y) - LAND_MIN.f) });
  }
  return out;
}
/** The same with backtracking (α = 0.1, β = 0.7) and trial step 1, as Boyd and Vandenberghe set it. */
export function normBacktrack(P, x, y, n) { const Pinv = inv2(P), out = [boyd(x, y) - BOYD_MIN.f]; for (let k = 0; k < n; k++) { const g = boydGrad(x, y), d = mul(Pinv, g).map((z) => -z), s = g[0] * d[0] + g[1] * d[1], f = boyd(x, y); let t = 1; while (t > 1e-14 && !(boyd(x + t * d[0], y + t * d[1]) <= f + 0.1 * t * s)) t *= 0.7; x += t * d[0]; y += t * d[1]; out.push(boyd(x, y) - BOYD_MIN.f); } return out; }

const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
/** Least squares mpg = a + b·weight: exact answer and moments. */
export function lineFit(w, y) { const mw = mean(w), my = mean(y), vw = mean(w.map((x) => (x - mw) ** 2)), c = mean(w.map((x, i) => (x - mw) * (y[i] - my))), b = c / vw, a = my - b * mw; return { n: w.length, mw, my, vw, a, b, mse: mean(w.map((x, i) => (y[i] - a - b * x) ** 2)) }; }
/** The problem that gradient descent sees when weight is given in units of u pounds, with or without the mean taken out. Loss = half the mean squared error. */
export function lineProblem(F, u, centred) {
  const mu = centred ? 0 : F.mw / u, s2 = F.vw / (u * u), tr = 1 + mu * mu + s2, L = (tr + Math.sqrt(Math.max(0, tr * tr - 4 * s2))) / 2, m = s2 / L, v = mu ? [mu, L - 1] : s2 > 1 ? [0, 1] : [1, 0], n = Math.hypot(...v), top = [v[0] / n, v[1] / n], low = [-top[1], top[0]];
  const start = [centred ? F.my : F.a, F.b * u], E = [low[0] * start[0] + low[1] * start[1], top[0] * start[0] + top[1] * start[1]]; // best minus start (start is a = b = 0)
  const r = (2 * m) / (m + L), at = (k) => { const p = r >= 1 ? (k ? 0 : 1) : Math.exp(k * Math.log1p(-r)), q = k % 2 ? -p : p, el = E[0] * p, et = E[1] * q, ea = low[0] * el + top[0] * et, eb = low[1] * el + top[1] * et, A = start[0] - ea, B = (start[1] - eb) / u; return { a: centred ? A - B * F.mw : A, b: B, extra: m * el * el + L * et * et }; };
  return { m, L, kappa: L / m, h: 2 / (m + L), at };
}
export function twoFit(w, h, y) { const mw = mean(w), mh = mean(h), my = mean(y), cov = (p, a, q, b) => mean(p.map((x, i) => (x - a) * (q[i] - b))); const S = [[cov(w, mw, w, mw), cov(w, mw, h, mh)], [cov(w, mw, h, mh), cov(h, mh, h, mh)]], c = [cov(w, mw, y, my), cov(h, mh, y, my)], b = mul(inv2(S), c); return { n: w.length, S, b, corr: S[0][1] / Math.sqrt(S[0][0] * S[1][1]), var: cov(y, my, y, my), left: cov(y, my, y, my) - b[0] * c[0] - b[1] * c[1] }; }
/** Two predictors with means taken out; kind: 'none', 'diag' (divide by the diagonal of H), 'full' (P = H). Returns the problem in the coordinates in which the method is plain gradient descent. */
export function twoProblem(F, u, kind) {
  const H = [[F.S[0][0] / (u * u), F.S[0][1] / u], [F.S[0][1] / u, F.S[1][1]]], b = [F.b[0] * u, F.b[1]];
  if (kind === 'none') return { H, target: b, ...span(H) };
  if (kind === 'diag') { const d = [Math.sqrt(H[0][0]), Math.sqrt(H[1][1])]; const G = [[1, F.corr], [F.corr, 1]]; return { H: G, target: [b[0] * d[0], b[1] * d[1]], ...span(G) }; }
  const r = Math.sqrt(H[0][0]), q = H[0][1] / r, p = Math.sqrt(H[1][1] - q * q); return { H: [[1, 0], [0, 1]], target: [r * b[0] + q * b[1], p * b[1]], m: 1, L: 1, kappa: 1 };
}
const span = (H) => { const tr = H[0][0] + H[1][1], D = H[0][0] * H[1][1] - H[0][1] ** 2, L = (tr + Math.sqrt((H[0][0] - H[1][1]) ** 2 + 4 * H[0][1] ** 2)) / 2, m = D / L; return { m, L, kappa: L / m }; };
export function twoRun(P, n) { let e = P.target.map((x) => -x); const h = 2 / (P.m + P.L), out = []; for (let k = 0; k <= n; k++) { const g = mul(P.H, e); out.push({ x: e[0] + P.target[0], y: e[1] + P.target[1], gap: (e[0] * g[0] + e[1] * g[1]) / 2 }); e = [e[0] - h * g[0], e[1] - h * g[1]]; } return out; }

/* ── 7.9: momentum. y = x_k + b (x_k − x_{k−1}); x_{k+1} = x_k + β (x_k − x_{k−1}) − α ∇f(x_k or y) ── */
export function tuned(kappa) { const s = Math.sqrt(kappa); return { gd: { a: 2 / (kappa + 1), b: 0, look: false, rate: (kappa - 1) / (kappa + 1) }, hb: { a: 4 / (s + 1) ** 2, b: ((s - 1) / (s + 1)) ** 2, look: false, rate: (s - 1) / (s + 1) }, nag: { a: 1 / kappa, b: (s - 1) / (s + 1), look: true, rate: 1 - 1 / s } }; }
/** Asymptotic factor of the distance for one curvature λ: spectral radius of the two-step recurrence. */
export function factorAt({ a, b, look }, lam) { const p = 1 - a * lam, tr = look ? (1 + b) * p : p + b, det = look ? b * p : b, D = tr * tr - 4 * det; return D < 0 ? Math.sqrt(det) : (Math.abs(tr) + Math.sqrt(D)) / 2; }
/** f = Σ λ_i x_i²/2, relative to the start. Stops when it stays below tol for good or after most steps. */
export function momentumRun({ a, b, look }, lam, x0, most, tol = 0) {
  let x = [...x0], old = [...x0]; const F = (z) => { let s = 0; for (let i = 0; i < z.length; i++) s += lam[i] * z[i] * z[i]; return s; }, f0 = F(x), gap = [1]; let hit = null;
  for (let k = 1; k <= most; k++) { const n = x.map((xi, i) => { const move = b * (xi - old[i]), at = look ? xi + move : xi; return xi + move - a * lam[i] * at; }); old = x; x = n; const g = F(x) / f0; gap.push(g); if (hit === null && g <= tol) hit = k; }
  return { gap, hit, top: gap.reduce((p, q) => Math.max(p, q), 0) };
}
/** Lessard, Recht and Packard's function: slope 25 x, x + 24, 25 x − 24. m = 1, L = 25. */
export const kink = { g: (x) => (x < 1 ? 25 * x : x < 2 ? x + 24 : 25 * x - 24), f: (x) => (x < 1 ? 12.5 * x * x : x < 2 ? 0.5 * x * x + 24 * x - 12 : 12.5 * x * x - 24 * x + 36) };
export function kinkRun({ a, b, look }, x0, n) { let x = x0, old = x0; const out = [x]; for (let k = 0; k < n; k++) { const move = b * (x - old), z = x + move - a * kink.g(look ? x + move : x); old = x; x = z; out.push(x); } return out; }
/** 0 = settled at the minimum, p > 0 = repeats every p steps, −1 = neither within n steps. */
export function kinkFate(par, x0, n = 3000) { const xs = kinkRun(par, x0, n), tail = xs.slice(-60); if (tail.every((x) => Math.abs(x) < 1e-6)) return 0; for (let p = 1; p <= 24; p++) if (tail.slice(p).every((x, i) => Math.abs(x - tail[i]) < 1e-7)) return p; return -1; }
/** The chain f = (L/4)(½[x₁² + Σ(x_i − x_{i+1})² + x_n²] − x₁) with L = 1. Everything exact in n. */
export function chain(n) {
  const best = seq(1, n, n - 1, (i) => 1 - i / (n + 1)), low = (-1 + 1 / (n + 1)) / 8, R2 = best.reduce((s, x) => s + x * x, 0);
  const f = (x) => { let s = x[0] ** 2 + x[n - 1] ** 2; for (let i = 0; i + 1 < n; i++) s += (x[i] - x[i + 1]) ** 2; return (s / 2 - x[0]) / 4; }, g = (x) => x.map((v, i) => (2 * v - (i ? x[i - 1] : 0) - (i + 1 < n ? x[i + 1] : 0) - (i ? 0 : 1)) / 4);
  /** No method whose steps are built from the gradients seen so far can have a smaller gap after k steps. */
  const floor = (k) => (k >= n ? 0 : (1 / (k + 1) - 1 / (n + 1)) / 8);
  return { n, best, low, R2, f, g, floor };
}
export function chainRun(C, kind, steps) {
  let x = Array(C.n).fill(0), old = x, a = 1; const out = [{ x, gap: C.f(x) - C.low }];
  for (let k = 0; k < steps; k++) { let y = x; if (kind === 'nag') { const next = (1 + Math.sqrt(4 * a * a + 1)) / 2; if (k) { const b = (a - 1) / next; y = x.map((v, i) => v + b * (v - old[i])); a = next; } } const g = C.g(y); old = x; x = y.map((v, i) => v - g[i]); out.push({ x, gap: Math.max(0, C.f(x) - C.low) }); }
  return out;
}
