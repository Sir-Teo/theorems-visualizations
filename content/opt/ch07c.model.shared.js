// Models for OPT 7.10 (stochastic gradients), 7.11 (coordinate descent), 7.12 (Nelder–Mead) and 7.14 (Robbins & Monro). No drawing here.
import { WEIGHT, MPG10 } from './ch07c.data.shared.js';
import { mulberry } from './ch02.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const mean = (a, f = (x) => x) => a.reduce((s, x, i) => s + f(x, i), 0) / a.length;
/** Whole numbers 1 … n, evenly spread on a log axis, always with both ends. */
export function logInts(n, per = 24) { const out = [1]; for (let k = 1; ; k++) { const m = Math.round(10 ** (k / per)); if (m >= n) break; if (m > out.at(-1)) out.push(m); } if (n > 1) out.push(n); return out; }

/* ── 7.10 a line through the cars, one car a step ── */
export const N = WEIGHT.length, Y = MPG10.map((m) => m / 10), wBar = mean(WEIGHT), wSd = Math.sqrt(mean(WEIGHT, (w) => (w - wBar) ** 2)), Z = WEIGHT.map((w) => (w - wBar) / wSd);
/** Least-squares line mpg = BEST[0] + BEST[1]·z in the standardised weight z; the matrix of second derivatives is the unit matrix. */
export const BEST = [mean(Y), mean(Y, (y, i) => y * Z[i])], REST = Y.map((y, i) => y - BEST[0] - BEST[1] * Z[i]), LEAST = mean(REST, (r) => r * r) / 2;
export const loss = (p, q) => LEAST + ((p - BEST[0]) ** 2 + (q - BEST[1]) ** 2) / 2;
const M4 = seq(0, 4, 4, (k) => mean(Z, (z) => z ** k)), R3 = seq(0, 3, 3, (k) => mean(Z, (z, i) => REST[i] * z ** k)), C2 = seq(0, 2, 2, (k) => mean(Z, (z, i) => REST[i] ** 2 * z ** k));
export const NOISE = C2;
/** One step for the exact mean m and second moments S = [s11, s12, s22] of the distance from BEST, over all draws. */
export function momentStep(m, S, g) { const g2 = g * g, T = [0, 1, 2].map((j) => S[j] * (1 - 2 * g) + g2 * (S[0] * M4[j] + 2 * S[1] * M4[j + 1] + S[2] * M4[j + 2] + C2[j] - 2 * (m[0] * R3[j] + m[1] * R3[j + 1]))); return [[m[0] * (1 - g), m[1] * (1 - g)], T]; }
/** Where the second moments settle for a constant step (solve three linear equations); null when they grow without limit. */
export function settle(g) {
  if (g >= LIMIT) return null;
  const A = [0, 1, 2].map((j) => [0, 1, 2].map((k) => (j === k ? 2 / g : 0) - (k === 1 ? 2 : 1) * M4[j + k])), b = [...C2];
  for (let i = 0; i < 3; i++) for (let r = i + 1; r < 3; r++) { const f = A[r][i] / A[i][i]; for (let k = i; k < 3; k++) A[r][k] -= f * A[i][k]; b[r] -= f * b[i]; }
  const s = [0, 0, 0]; for (let i = 2; i >= 0; i--) s[i] = (b[i] - A[i].reduce((t, a, k) => t + (k > i ? a * s[k] : 0), 0)) / A[i][i]; return s;
}
const growth = (g) => { let S = [1, 0, 1], r = 0; for (let k = 0; k < 400; k++) { const T = [0, 1, 2].map((j) => S[j] * (1 - 2 * g) + g * g * (S[0] * M4[j] + 2 * S[1] * M4[j + 1] + S[2] * M4[j + 2])); r = T[0] + T[2]; S = T.map((t) => t / r); } return r; };
/** Largest constant step for which the mean square stays bounded. */
export const LIMIT = (() => { let a = 0.1, b = 1.5; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (growth(c) < 1) a = c; else b = c; } return a; })();
export const FROM = [10, 5];
export const stepSize = (rule, g, n) => (rule === 'fall' ? g / (1 + g * (n - 1)) : g);
/** One run of n steps, and the exact expected gap at the steps `at`. `mom` keeps the exact m1, m2, S11, S12, S22 of every step, `car` the car drawn. */
export function sgd(rule, g, n, seed) {
  const r = mulberry(seed), p = new Float64Array(n + 1), q = new Float64Array(n + 1), at = logInts(n), gap = [], exact = [], [A0, A1, A2, A3, A4] = M4, [, , T2, T3] = R3, [N0, N1, N2] = C2; let m0 = FROM[0] - BEST[0], m1 = FROM[1] - BEST[1], a = m0 * m0, b = m0 * m1, d = m1 * m1, k = 0; const mom = new Float64Array(5 * (n + 1)), car = new Uint16Array(n + 1); [p[0], q[0]] = FROM; mom.set([m0, m1, a, b, d]);
  for (let i = 1; i <= n; i++) {
    const c = Math.floor(N * r()), s = stepSize(rule, g, i), e = s * (p[i - 1] + q[i - 1] * Z[c] - Y[c]); p[i] = p[i - 1] - e; q[i] = q[i - 1] - e * Z[c]; car[i] = c;
    const s2 = s * s, u = 1 - 2 * s, x = u * a + s2 * (a * A0 + 2 * b * A1 + d * A2 + N0), y = u * b + s2 * (a * A1 + 2 * b * A2 + d * A3 + N1 - 2 * m1 * T2), z = u * d + s2 * (a * A2 + 2 * b * A3 + d * A4 + N2 - 2 * (m0 * T2 + m1 * T3)); a = x; b = y; d = z; m0 = Math.abs(m0) < 1e-150 ? 0 : m0 * (1 - s); m1 = Math.abs(m1) < 1e-150 ? 0 : m1 * (1 - s); // momentStep, written out for speed (R3[0] = R3[1] = 0)
    const j = 5 * i; mom[j] = m0; mom[j + 1] = m1; mom[j + 2] = a; mom[j + 3] = b; mom[j + 4] = d;
    if (i === at[k]) { gap.push([i, loss(p[i], q[i]) - LEAST]); exact.push([i, (a + d) / 2]); k++; }
  }
  return { p, q, gap, exact, car, mom, n, m: [m0, m1], S: [a, b, d] };
}

/* ── 7.10 the mean of the cars: error of three step rules ── */
export const VAR = mean(Y, (y) => (y - BEST[0]) ** 2), START = 5, POWER = 0.7;
export const gainAt = (rule, a, n) => (rule === 'const' ? a : rule === 'fall' ? a / n : a * n ** -POWER);
/** Exact mean square error of the last point and of the average of all points so far, at log-spaced n. */
export function exactError(rule, a, n, d0 = START - BEST[0], s2 = VAR) {
  const at = logInts(n, 12), last = [], avg = []; let V = d0 * d0, K = 0, B = 0, k = 0;
  for (let i = 1; i <= n; i++) { const g = gainAt(rule, a, i), f = 1 - g; V = f * f * V + g * g * s2; const c = f * K; K = c + V; B += 2 * c + V; if (i === at[k]) { last.push([i, V]); avg.push([i, B / i / i]); k++; } }
  return { last, avg };
}
/** Runs with random cars: the first one in full, and the mean square error over all of them. */
export function meanRuns(rule, a, n, runs, seed) {
  const r = mulberry(seed), at = logInts(n, 4), last = new Float64Array(at.length), avg = new Float64Array(at.length), first = new Float64Array(n + 1), firstAvg = new Float64Array(n + 1), g = new Float64Array(n + 1); for (let i = 1; i <= n; i++) g[i] = gainAt(rule, a, i);
  for (let j = 0; j < runs; j++) { let x = START, sum = 0, k = 0; for (let i = 1; i <= n; i++) { x -= g[i] * (x - Y[Math.floor(N * r())]); sum += x; if (!j) { first[i] = x; firstAvg[i] = sum / i; } if (i === at[k]) { last[k] += (x - BEST[0]) ** 2 / runs; avg[k] += (sum / i - BEST[0]) ** 2 / runs; k++; } } }
  first[0] = firstAvg[0] = START; return { at, last, avg, first, firstAvg };
}

/* ── 7.11 one axis at a time ── */
const soft = (x, t) => (x > t ? x - t : x < -t ? x + t : 0);
export const CENTRE = 1;
/** The three functions. `line(p, d)` is the exact step to the lowest point from p along the unit vector d. */
export const LANDS = {
  cross: (e) => ({ f: (x, y) => Math.abs(x - y) + (e / 2) * ((x - CENTRE) ** 2 + (y - CENTRE) ** 2), best: [CENTRE, CENTRE], line: ([x, y], [dx, dy]) => { const k = dx - dy, u = x - y, c = (x - CENTRE) * dx + (y - CENTRE) * dy; if (Math.abs(k) < 1e-12) return -c; for (const s of [1, -1]) { const t = -c - (s * k) / e; if ((u + k * t) * s > 0) return t; } return -u / k; } }),
  along: (c) => { const f = (x, y) => Math.abs(x) + Math.abs(y) + (x - y - 1) ** 2 + (x + y - c) ** 2 / 2, y = soft((4 * c - 5) / 3, 1) * 0.375, x = soft(y + 2 + c, 1) / 3; return { f, best: [x, y], line: ([p, q], [dx]) => (dx ? soft(q + 2 + c, 1) / 3 - p : soft(p + c - 2, 1) / 3 - q) }; },
  smooth: (r) => ({ f: (x, y) => ((x - CENTRE) ** 2 + (y - CENTRE) ** 2) / 2 + r * (x - CENTRE) * (y - CENTRE), best: [CENTRE, CENTRE], line: ([x, y], [dx]) => (dx ? CENTRE - r * (y - CENTRE) - x : CENTRE - r * (x - CENTRE) - y) }),
};
export const axes = (deg) => { if (deg === 45) return [[Math.SQRT1_2, Math.SQRT1_2], [-Math.SQRT1_2, Math.SQRT1_2]]; const t = (deg * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t); return [[c, s], [-s, c]]; };
/** Half-length, in x and in y, of the piece of the crease where both searches stop. */
export const stallHalf = (e, deg) => (deg === 45 ? 0 : Math.tan(((45 - deg) * Math.PI) / 180) / e);
export function coordinate(land, start, dirs, n) {
  const pts = [[...start]]; for (let k = 0; k < n; k++) { const p = pts[k], d = dirs[k % 2], t = land.line(p, d), q = [p[0] + t * d[0], p[1] + t * d[1]]; if (Math.abs(q[0] - q[1]) < 1e-11) q[0] = q[1]; pts.push(Math.abs(t) < 1e-11 ? [...p] : q); } return pts;
}

/* ── 7.11 Powell's cycle ── */
export const powell = (x) => -(x[0] * x[1] + x[1] * x[2] + x[0] * x[2]) + x.reduce((s, v) => s + Math.max(Math.abs(v) - 1, 0) ** 2, 0);
export const powellGrad = (x) => x.map((v, i) => v - (x[0] + x[1] + x[2]) + 2 * Math.sign(v) * Math.max(Math.abs(v) - 1, 0));
/** Each coordinate is stored as sign and excess, x = s(1 + e), so that tiny excesses keep all their figures. A step puts x_i at sign(S)(1 + |S|/2), S the sum of the other two. */
export function powellRun(eps, shift, n, order = 'cyclic', seed = 1) {
  const r = mulberry(seed), s = [-1, 1, -1], e = [eps, eps / 2 + shift, eps / 4], pt = () => s.map((q, i) => q * (1 + e[i])), out = [{ x: pt(), e: [...e], i: -1 }]; let left = null;
  for (let k = 0; k < n; k++) {
    const i = order === 'cyclic' ? k % 3 : Math.floor(3 * r()), a = (i + 1) % 3, b = (i + 2) % 3, S = s[a] === s[b] ? s[a] * (2 + e[a] + e[b]) : s[a] * (e[a] - e[b]);
    if (S !== 0) { s[i] = Math.sign(S); e[i] = Math.abs(S) / 2; } if (left === null && s[0] === s[1] && s[1] === s[2]) left = k + 1; out.push({ x: pt(), e: [...e], i });
  } return { pts: out, left };
}

/* ── 7.12 Nelder–Mead ── */
export const FIELDS = {
  valley: { f: (x, y) => (1 - x) ** 2 + 100 * (y - x * x) ** 2, best: [1, 1], least: 0, start: [[[-1.2, 1], [-1, 1], [-1.2, 1.2]], [[-1.5, 0.2], [-0.9, -0.3], [-1.1, 0.5]], [[0.3, 1.9], [0.8, 2], [0.4, 1.5]]] },
  bowl: { f: (x, y) => 2 * x * x + 3 * y * y + x * y - 3 * x + 5 * y, best: [1, -1], least: -4, start: [[[0, 0.5], [0.25, -0.75], [-0.8, 0]], [[-1.4, 0.9], [-1.1, 1.3], [-0.8, 0.8]], [[1.5, 1.4], [1.7, 0.9], [1.2, 1.1]]] },
};
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Our version. Points are sorted by value, ties keep their order. Returns every triangle with what was tried on it. */
export function nelderMead(f, start, n) {
  let T = start.map((p) => ({ p: [...p], f: f(...p) })), calls = 3; const at = (p) => { calls++; return { p, f: f(...p) }; }, out = [];
  for (let k = 0; k <= n; k++) {
    T = [...T].sort((a, b) => a.f - b.f); const [b, s, w] = T, row = { T, calls, move: null, tried: [] }; out.push(row); if (k === n) break;
    const m = mix(b.p, s.p, 0.5), r = at(mix(w.p, m, 2)); row.m = m; row.tried.push({ ...r, name: 'R' });
    if (r.f < b.f) { const e = at(mix(w.p, m, 3)); row.tried.push({ ...e, name: 'E' }); row.move = e.f < r.f ? 'expand' : 'reflect'; T = [b, s, e.f < r.f ? e : r]; } else if (r.f < s.f) { row.move = 'reflect'; T = [b, s, r]; } else {
      const out1 = r.f < w.f, c = at(mix(w.p, m, out1 ? 1.5 : 0.5)); row.tried.push({ ...c, name: 'C' });
      if (out1 ? c.f <= r.f : c.f < w.f) { row.move = out1 ? 'outside' : 'inside'; T = [b, s, c]; } else { row.move = 'shrink'; T = [b, at(mix(b.p, s.p, 0.5)), at(mix(b.p, w.p, 0.5))]; }
    }
  } return out;
}
/** McKinnon's functions: θφ|x|^τ + y + y² for x ≤ 0 and θx^τ + y + y² for x ≥ 0. */
export const L1 = (1 + Math.sqrt(33)) / 8, L2 = (1 - Math.sqrt(33)) / 8, MCK = { 1: [15, 10], 2: [6, 60], 3: [6, 400] };
export const mckinnon = (tau) => { const [th, ph] = MCK[tau]; return (x, y) => { const a = Math.abs(x), p = tau === 1 ? a : tau === 2 ? a * a : a * a * a; return (x < 0 ? th * ph : th) * p + y + y * y; }; };
export const vertex = (n) => [L1 ** n, L2 ** n];
/** The exact triangle after n steps: best (0,0), second, worst, and the two trial points. */
export function exactTriangle(tau, n) { const f = mckinnon(tau), w = vertex(n), s = vertex(n + 1), r = [-(L1 ** n) * (1 - L1), -(L2 ** n) * (1 - L2)], c = vertex(n + 2); return { w, s, r, c, fw: f(...w), fs: f(...s), fr: f(...r), fc: f(...c) }; }
/** Longest side of a triangle. */
export const sizeOf = (T) => Math.max(...[[0, 1], [0, 2], [1, 2]].map(([i, j]) => Math.hypot(T[i].p[0] - T[j].p[0], T[i].p[1] - T[j].p[1])));
/** McKinnon's start in double precision, third corner raised by `shift`: best corner and size at each step, and the first step that is not an inside contraction (-1 if none). */
export function mckinnonRun(tau, shift, n) { const run = nelderMead(mckinnon(tau), [[0, 0], [1, 1], [L1, L2 + shift]], n); return { best: run.map((q) => q.T[0].p), size: run.map((q) => sizeOf(q.T)), broken: run.findIndex((q) => q.move && q.move !== 'inside') + 1 || -1 }; }

/* ── 7.14 Robbins & Monro ── */
export const CENTRE50 = 1, response = (x) => 1 / (1 + Math.exp(CENTRE50 - x)), rootOf = (alpha) => CENTRE50 + Math.log(alpha / (1 - alpha)), slopeOf = (alpha) => alpha * (1 - alpha);
/** Σ n^−p over all n ≥ 1 for p > 1 (sum plus Euler–Maclaurin tail). */
export function zeta(p) { if (p <= 1) return Infinity; const m = 30; let s = 0; for (let n = 1; n < m; n++) s += n ** -p; return s + m ** (1 - p) / (p - 1) + m ** -p / 2 + (p * m ** (-p - 1)) / 12 - (p * (p + 1) * (p + 2) * m ** (-p - 3)) / 720; }
const table = (a, p, n) => { const g = new Float64Array(n + 1); for (let i = 1; i <= n; i++) g[i] = a * i ** -p; return g; };
export function robbins(alpha, a, p, x0, n, seed) { const r = mulberry(seed), g = table(a, p, n), x = new Float64Array(n + 1), y = new Uint8Array(n + 1); x[0] = x0; for (let i = 1; i <= n; i++) { y[i] = r() < response(x[i - 1]) ? 1 : 0; x[i] = x[i - 1] + g[i] * (alpha - y[i]); } return { x, y }; }
export function robbinsMany(alpha, a, p, x0, n, runs, seed) {
  const r = mulberry(seed), g = table(a, p, n), at = logInts(n, 4), mse = new Float64Array(at.length), end = new Float64Array(runs), root = rootOf(alpha);
  for (let j = 0; j < runs; j++) { let x = x0, k = 0; for (let i = 1; i <= n; i++) { x += g[i] * (alpha - (r() * (1 + Math.exp(CENTRE50 - x)) < 1 ? 1 : 0)); if (i === at[k]) { mse[k] += (x - root) ** 2 / runs; k++; } } end[j] = x; } return { at, mse, end, root };
}
