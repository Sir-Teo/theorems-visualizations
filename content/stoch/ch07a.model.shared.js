// Models for STOCH 7.1, 7.2, 7.3 and 7.11: small chains solved exactly, and seeded runs of the same chains.
import { erfc } from '../../assets/js/viz/math.js';
import { spectrum } from './ch06.shared.js';

const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/** Seeded uniform numbers in [0, 1) (mulberry32). */
export function stream(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Seeded standard normal numbers (Box–Muller). */
export function normals(seed) { const u = stream(seed); let kept = null; return () => { if (kept !== null) { const z = kept; kept = null; return z; } const r = Math.sqrt(-2 * Math.log(1 - u())), a = 2 * Math.PI * u(); kept = r * Math.sin(a); return r * Math.cos(a); }; }
export const Phi = (x) => 0.5 * erfc(-x / Math.SQRT2);

/* ── The path 0, 1, …, 10 (7.1 and 7.11) ── */
export const N = 11, X = seq(N, (i) => i);
export const normal = (w) => { const s = w.reduce((a, b) => a + b, 0); return w.map((x) => x / s); };
/** Weights of a double well with a barrier of height h (in the exponent) at state 5. */
export const well = (h) => X.map((x) => Math.exp(-h * (((x - 5) / 5) ** 2 - 1) ** 2));
/** Chance that a move from weight a to weight b is accepted. Only the ratio is used. */
export const accept = (a, b) => (b >= a ? 1 : b / a);
/** Moves of the chain. With probability `mirror` propose 10 − x, else x ± 1 with equal chances; proposals off the path are refused. */
export function moves(w, { ratio = true, mirror = 0 } = {}) {
  const m = X.map((x) => { const p = (y, q) => (y < 0 || y > N - 1 ? 0 : q * (ratio ? accept(w[x], w[y]) : 1)); return { down: p(x - 1, (1 - mirror) / 2), up: p(x + 1, (1 - mirror) / 2), flip: 2 * x === N - 1 ? 0 : p(N - 1 - x, mirror) }; }); m.half = (1 - mirror) / 2; return m;
}
export function matrix(m) { return m.map((r, x) => { const row = Array(N).fill(0); if (x) row[x - 1] += r.down; if (x < N - 1) row[x + 1] += r.up; row[N - 1 - x] += r.flip; row[x] += 1 - r.down - r.up - r.flip; return row; }); }
/** States that can be reached for good from x: the closed class (for a path without mirror jumps; weights may be 0). */
export function part(w, start) { let x = start; if (w[x] === 0) { let d = 1; while (d < N && !(w[x - d] > 0) && !(w[x + d] > 0)) d++; const l = w[x - d] > 0, r = w[x + d] > 0; if (l && r) return null; x = l ? x - d : x + d; if (d === N) return null; } let a = x, b = x; while (a > 0 && w[a - 1] > 0) a--; while (b < N - 1 && w[b + 1] > 0) b++; return [a, b]; }

/** Exact description of a reversible chain for the function f(x) = value of x. */
export function solve(P, pi, f = P.map((_, i) => i)) {
  const s = spectrum(P, pi), mean = f.reduce((a, y, i) => a + y * pi[i], 0), n = pi.length;
  const modes = seq(n, (j) => ({ l: s.lambda[j], g: s.functions[j], c: f.reduce((a, y, i) => a + pi[i] * (y - mean) * s.functions[j][i], 0) })).filter((m) => m.l < 1 - 1e-12);
  const variance = modes.reduce((a, m) => a + m.c * m.c, 0), top = Math.max(...modes.map((m) => Math.abs(m.l)));
  return { mean, variance, modes, relaxation: top < 1 ? 1 / (1 - top) : Infinity, tau: modes.reduce((a, m) => a + (m.c * m.c * (1 + m.l)) / (1 - m.l), 0) / variance };
}
/** Expected value of the average of the first n steps (X_1 … X_n) from the start x. */
export const expected = (S, x, n) => S.mean + S.modes.reduce((a, m) => a + (m.c * m.g[x] * m.l * (1 - Math.pow(m.l, n))) / ((1 - m.l) * n), 0);
/** Chance that a chain started at x has not entered the set `goal` within n steps, by repeated squaring. */
export function notYet(P, x, goal, n) {
  const keep = P.map((_, i) => i).filter((i) => !goal(i)); let A = keep.map((i) => keep.map((j) => P[i][j])), v = keep.map(() => 1), k = Math.round(n);
  const mv = (B, u) => B.map((r) => r.reduce((a, y, i) => a + y * u[i], 0)), mm = (B, C) => B.map((r) => C[0].map((_, j) => r.reduce((a, y, i) => a + y * C[i][j], 0)));
  while (k) { if (k & 1) v = mv(A, v); k >>= 1; if (k) A = mm(A, A); } const i = keep.indexOf(x); return i < 0 ? 0 : v[i];
}
/** One seeded run: the states after 1, 2, …, n steps. One random number per step picks the proposal and decides on it. */
export function run(m, x, n, seed, out = new Uint8Array(n)) {
  const u = stream(seed), half = side(m), D = m.map((r) => r.down), U = m.map((r) => half + r.up), F = m.map((r) => 2 * half + r.flip);
  for (let t = 0; t < n; t++) { const z = u(); if (z < half) { if (z < D[x]) x--; } else if (z < 2 * half) { if (z < U[x]) x++; } else if (z < F[x]) x = N - 1 - x; out[t] = x; }
  return out;
}
const side = (m) => m.half ?? 0.5;
/** The state proposed at step t of that run (it may lie off the path). */
export function proposal(m, from, t, seed) { const u = stream(seed); let z = 0; for (let i = 0; i < t; i++) z = u(); const half = side(m); return z < half ? from - 1 : z < 2 * half ? from + 1 : N - 1 - from; }
/** Sums of x and x² after 1·unit, 2·unit, 4·unit, … steps of a run. */
export function marks(path, unit) { const S = [], Q = []; let s = 0, q = 0, next = unit; for (let t = 0; t < path.length; t++) { s += path[t]; q += path[t] * path[t]; if (t + 1 === next) { S.push(s); Q.push(q); next *= 2; } } return { S, Q }; }
/** Work that is spread over frames: `make(i)` for i = 0 … count − 1. */
export function batch(count, make) { const items = []; return { items, count, get done() { return items.length >= count; }, work(ms, now = () => Date.now()) { const end = now() + ms; while (items.length < count) { items.push(make(items.length)); if (now() >= end) break; } } }; }

/* ── 7.2 Random-walk Metropolis for normal targets, exact ── */
/** Mean over the length r of a two-dimensional normal step of the acceptance 2Φ(−ar), and of r² times it. */
const flat = (a) => 1 - a / Math.sqrt(1 + a * a), jump2 = (a) => { const c = 1 + a * a; return 2 - a * (c ** -1.5 + 2 * c ** -0.5); };
/** Target: a normal with standard deviation 1 along its long axis and 1/k across it. The step is σ·N(0, I), or σ times the shape of the target. */
export function plane(sigma, k = 1, shaped = false) {
  if (shaped || k === 1) return { rate: flat(sigma / 2), speed: (sigma * sigma * jump2(sigma / 2)) / 2 };
  const n = 90; let rate = 0, speed = 0; for (let i = 0; i < n; i++) { const t = (Math.PI * (i + 0.5)) / (2 * n), c = Math.cos(t), a = (sigma * Math.hypot(c, k * Math.sin(t))) / 2; rate += flat(a); speed += c * c * jump2(a); }
  return { rate: rate / n, speed: (sigma * sigma * speed) / n };
}
/** Largest value of f on a log grid between lo and hi, refined. */
export function peak(f, lo, hi) { let a = Math.log(lo), b = Math.log(hi), at = a; for (let round = 0; round < 6; round++) { let best = -Infinity; const h = (b - a) / 24; for (let i = 0; i <= 24; i++) { const y = f(Math.exp(a + i * h)); if (y > best) { best = y; at = a + i * h; } } a = at - h; b = at + h; } return Math.exp(at); }
/** A run of the plane sampler. Positions are (along, across) the long axis. The same random numbers serve every step size. */
export function walk(sigma, k, shaped, n, seed, start = [-2.2, 0]) {
  const z = normals(seed), u = stream(seed + 7919), P = [start], tries = [], ok = []; let [x, y] = start;
  for (let t = 0; t < n; t++) { const a = x + sigma * z(), b = y + (sigma * z()) / (shaped ? k : 1), r = Math.exp(0.5 * (x * x + k * k * y * y - a * a - k * k * b * b)), yes = u() < r; tries.push([a, b]); ok.push(yes); if (yes) { x = a; y = b; } P.push([x, y]); }
  return { P, tries, ok };
}
/** d independent standard normals, step σ·N(0, I): acceptance, and mean squared jump per coordinate (its limit for large steps and d is in `limit`). */
export function dimension(d, sigma) {
  const m = Math.sqrt(d), lo = Math.max(0, m - 6.5), hi = m + 6.5, n = 260, h = (hi - lo) / n, g = (r) => (r > 0 ? (d - 1) * Math.log(r) - (r * r) / 2 : d === 1 ? 0 : -Infinity), g0 = g(Math.max(Math.sqrt(d - 1), 1e-9)); let w = 0, A = 0, S = 0;
  for (let i = 0; i <= n; i++) { const r = lo + i * h, p = Math.exp(g(r) - g0) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2), a = 2 * Phi((-sigma * r) / 2); w += p; A += p * a; S += p * a * r * r; }
  return { rate: A / w, speed: (sigma * sigma * S) / w / d };
}
/** The limit of many dimensions: σ = l/√d. */
export const limit = (l) => ({ rate: 2 * Phi(-l / 2), speed: 2 * l * l * Phi(-l / 2) });

/** Three states with weights w: propose either other state with probability 1/2. */
export function three(w) {
  const pi = normal(w), P = pi.map((a, i) => pi.map((b, j) => (i === j ? 0 : accept(a, b) / 2))); P.forEach((r, i) => { r[i] = 1 - r.reduce((a, b) => a + b, 0); });
  const leave = P.map((r, i) => 1 - r[i]), dropped = normal(pi.map((p, i) => p * leave[i])), mean = (q) => q.reduce((a, p, i) => a + p * (i + 1), 0); return { pi, P, leave, dropped, mean: mean(pi), wrong: mean(dropped), rate: pi.reduce((a, p, i) => a + p * leave[i], 0) };
}
export function threeRun(P, n, seed) { const u = stream(seed), states = new Uint8Array(n), moved = new Uint8Array(n); let x = 0; for (let t = 0; t < n; t++) { const a = (x + 1) % 3, b = (x + 2) % 3, z = u(); let y = x; if (z < P[x][a]) y = a; else if (z < P[x][a] + P[x][b]) y = b; moved[t] = y === x ? 0 : 1; x = y; states[t] = x; } return { states, moved }; }

/* ── 7.3 One coordinate at a time ── */
/** Two-dimensional normal, variances 1, correlation rho. Coordinates are measured along the direction `turn` (degrees) and across it. */
export function pair(rho, turn = 0) {
  const t = (turn * Math.PI) / 180, dirs = [[Math.cos(t), Math.sin(t)], [-Math.sin(t), Math.cos(t)]], q = 1 / (1 - rho * rho), Q = ([x, y]) => [q * (x - rho * y), q * (y - rho * x)];
  const s = dirs.map((u) => { const g = Q(u); return { u, g, c: u[0] * g[0] + u[1] * g[1] }; }), r = (rho * Math.cos(2 * t)) / Math.sqrt(1 - (rho * Math.sin(2 * t)) ** 2);
  return { s, r: Math.abs(r) < 1e-12 ? 0 : r };
}
/** Redraw the coordinate i from its law given the other one; z = 0 gives the conditional mean. */
export function redraw([x, y], { u, g, c }, z = 0) { const k = -(g[0] * x + g[1] * y) / c + z / Math.sqrt(c); return [x + k * u[0], y + k * u[1]]; }
/** Relaxation times in single updates for the correlation r of the two coordinates used. */
export const relax = (r) => ({ order: 2 / (1 - r * r), random: 2 / (1 - Math.abs(r)) });
/** Exact mean position after 0 … n updates. */
export function drift(model, start, n, random) { const out = [start]; let p = start; for (let t = 0; t < n; t++) { if (random) { const a = redraw(p, model.s[0]), b = redraw(p, model.s[1]); p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } else p = redraw(p, model.s[t % 2]); out.push(p); } return out; }
export function zigzag(model, start, n, random, seed) { const z = normals(seed), u = stream(seed + 104729), P = [start]; let p = start; for (let t = 0; t < n; t++) { p = redraw(p, model.s[random ? (u() < 0.5 ? 0 : 1) : t % 2], z()); P.push(p); } return P; }

/** Two yes/no coordinates; cells 00, 01, 10, 11 (first digit: x) with probabilities 1/2 − e, e, e, 1/2 − e. */
export function table(e) {
  const pi = [0.5 - e, e, e, 0.5 - e], one = (bit) => pi.map((_, i) => { const j = i ^ bit, row = [0, 0, 0, 0], s = pi[i] + pi[j]; row[i] = s ? pi[i] / s : 1; row[j] = s ? pi[j] / s : 0; return row; }), Px = one(2), Py = one(1);
  return { pi, Px, Py, P: Px.map((r, i) => r.map((x, j) => (x + Py[i][j]) / 2)), r: 1 - 4 * e };
}
/** Exact law after 0 … n updates from 00. */
export function lawOf(T, n, random) { const out = [[1, 0, 0, 0]]; for (let t = 0; t < n; t++) { const M = random ? T.P : t % 2 ? T.Py : T.Px, p = out[t]; out.push([0, 1, 2, 3].map((j) => p.reduce((a, q, i) => a + q * M[i][j], 0))); } return out; }
/** Share of `count` seeded runs in the cell 11 after 0 … n updates. */
export function tableRuns(T, n, random, count, seed) { const u = stream(seed), hit = new Float64Array(n + 1); for (let k = 0; k < count; k++) { let x = 0; for (let t = 0; t < n; t++) { const bit = (random ? u() < 0.5 : t % 2 === 0) ? 2 : 1, y = x ^ bit, M = bit === 2 ? T.Px : T.Py; if (u() < M[x][y]) x = y; if (x === 3) hit[t + 1]++; } } return Array.from(hit, (h) => h / count); }

/* ── 7.11 Error bars ── */
/** X_{t+1} = φX_t + √(1 − φ²)·noise, started in its stationary law: mean 0, variance 1, autocorrelation φ^t. */
export const tauOf = (f) => (1 + f) / (1 - f);
/** n times the exact variance of the mean of n draws. */
export const tauN = (f, n) => tauOf(f) - (2 * f * (1 - f ** n)) / (n * (1 - f) ** 2);
/** `runs` runs of n draws each, from one block of noise. */
export function memoryRuns(f, n, runs, noise) { const x = new Float64Array(n * runs), s = Math.sqrt(1 - f * f); for (let r = 0; r < runs; r++) { let y = noise[r * n]; x[r * n] = y; for (let t = 1; t < n; t++) { y = f * y + s * noise[r * n + t]; x[r * n + t] = y; } } return x; }
/** Mean and standard error from batches of length b (as many whole batches as fit, counted from the end). */
export function batches(x, b, from = 0, n = x.length) {
  const a = Math.floor(n / b), first = from + n - a * b, m = new Float64Array(a); let mean = 0; for (let k = 0; k < a; k++) { let s = 0; for (let i = first + k * b; i < first + (k + 1) * b; i++) s += x[i]; m[k] = s / b; mean += m[k] / a; }
  let v = 0; for (const y of m) v += (y - mean) ** 2; return { mean, means: m, se: a > 1 ? Math.sqrt(v / (a - 1) / a) : NaN, first };
}
/** Exact root of the mean squared standard error that batches of length b report for n draws. */
export const reported = (f, n, b) => { const a = Math.floor(n / b); return Math.sqrt((tauN(f, b) / b - tauN(f, a * b) / (a * b)) / (a - 1)); };
/** Autocorrelations at lags 0 … n − 1, estimated from one run (sums divided by n). */
export function autocorrelation(x) { const n = x.length; let m = 0; for (const y of x) m += y / n; const z = Float64Array.from(x, (y) => y - m), r = new Float64Array(n); for (let k = 0; k < n; k++) { let s = 0; for (let i = 0; i + k < n; i++) s += z[i] * z[i + k]; r[k] = s; } const v = r[0]; for (let k = 0; k < n; k++) r[k] = v > 0 ? r[k] / v : 0; return r; }
/** 1 + 2·(sum of the first W autocorrelations), for every W. */
export function windowed(r) { const out = new Float64Array(r.length); let s = 1; out[0] = 1; for (let k = 1; k < r.length; k++) { s += 2 * r[k]; out[k] = s; } return out; }
/** Geyer's cut for reversible chains: the last lag before the first pair ρ_2k + ρ_2k+1 that is not positive. */
export function geyer(r) { let k = 0; while (2 * k + 1 < r.length && r[2 * k] + r[2 * k + 1] > 0) k++; return Math.max(0, 2 * k - 1); }
/** Split R-hat from the half-chains: sums S and sums of squares Q of m halves with n draws each. */
export function rhat(S, Q, n) { const m = S.length, mu = S.map((s) => s / n), all = mu.reduce((a, b) => a + b, 0) / m, B = (n * mu.reduce((a, b) => a + (b - all) ** 2, 0)) / (m - 1), W = Q.reduce((a, q, i) => a + (q - n * mu[i] * mu[i]) / (n - 1), 0) / m; return W > 0 ? Math.sqrt(((n - 1) / n) + B / n / W) : B > 0 ? Infinity : NaN; }
/** Four chains of `n` steps: halves for the split R-hat. */
export function halves(paths) { const S = [], Q = [], n = paths[0].length / 2; for (const p of paths) for (const a of [0, n]) { let s = 0, q = 0; for (let i = a; i < a + n; i++) { s += p[i]; q += p[i] * p[i]; } S.push(s); Q.push(q); } return { S, Q, n }; }
