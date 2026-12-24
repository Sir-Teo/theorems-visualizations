// Models for MATHBIO 7.1–7.4: the SIR equations, offspring laws, small towns, final sizes. Views: ch07.viz.js.
import { BED, BOYS } from './ch07.data.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
/** Seeded uniform numbers in (0, 1). */
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296; }; }

/* ── the SIR equations, in shares of the population ── */
/** Classical Runge–Kutta for S' = −βSI, I' = βSI − γI, R' = γI; n + 1 samples on [0, T]. */
export function sir({ beta, gamma, s0, i0, T, n = 600 }) {
  const sub = Math.max(1, Math.ceil((T / n) * Math.max(beta, gamma) / 0.05)), h = T / n / sub, S = new Float64Array(n + 1), I = new Float64Array(n + 1), R = new Float64Array(n + 1);
  let s = s0, i = i0, r = 1 - s0 - i0; S[0] = s; I[0] = i; R[0] = r;
  for (let k = 1; k <= n; k++) {
    for (let j = 0; j < sub; j++) {
      const f1 = beta * s * i, g1 = gamma * i, s2 = s - (h / 2) * f1, i2 = i + (h / 2) * (f1 - g1), f2 = beta * s2 * i2, g2 = gamma * i2, s3 = s - (h / 2) * f2, i3 = i + (h / 2) * (f2 - g2), f3 = beta * s3 * i3, g3 = gamma * i3, s4 = s - h * f3, i4 = i + h * (f3 - g3), f4 = beta * s4 * i4, g4 = gamma * i4;
      const f = (h / 6) * (f1 + 2 * f2 + 2 * f3 + f4), g = (h / 6) * (g1 + 2 * g2 + 2 * g3 + g4); s -= f; i += f - g; r += g;
    }
    S[k] = s; I[k] = i; R[k] = r;
  }
  return { T, n, S, I, R };
}
/** Straight interpolation in a sampled run. */
export function at(z, a, t) { const x = clamp((t / z.T) * z.n, 0, z.n), k = Math.min(z.n - 1, Math.floor(x)); return a[k] + (x - k) * (a[k + 1] - a[k]); }
/** A round length of time after which fewer than `eps` of the people are infected (or the longest one offered). */
const LENGTHS = [10, 15, 20, 30, 40, 60, 80, 100, 150, 200, 300, 400];
export function lengthOf(beta, gamma, s0, i0, eps = 5e-4) {
  const z = sir({ beta, gamma, s0, i0, T: 400, n: 1600 }); let k = z.n; while (k > 0 && z.I[k] < eps) k--;
  const t = (k + 1) / 4; return LENGTHS.find((x) => x >= t) ?? 400;
}
/** Time at which I stops rising: where βS falls to γ (null if it does not happen by the end). */
export function turning(z, beta, gamma) { const lim = gamma / beta; if (z.S[0] <= lim) return null; for (let k = 1; k <= z.n; k++) if (z.S[k] <= lim) return (z.T / z.n) * (k - 1 + (z.S[k - 1] - lim) / (z.S[k - 1] - z.S[k])); return null; }

/** Newly infected share Z of all people: the positive root of Z = s0(1 − exp(−R0(Z + i0))); 0 if i0 = 0 and R0·s0 ≤ 1. */
export function finalSize(R0, s0 = 1, i0 = 0) {
  if (R0 <= 0 || s0 <= 0 || (i0 === 0 && R0 * s0 <= 1 + 1e-12)) return 0;
  let z = s0; for (let k = 0; k < 200; k++) { const e = s0 * Math.exp(-R0 * (z + i0)), step = (s0 - e - z) / (R0 * e - 1); const next = z - step; if (Math.abs(next - z) < 1e-15) return next; z = next; } return z; // Newton from the right: the function is concave
}
/** Rise of the infected share above its start, per susceptible: 1 − (1 + ln x)/x with x = R0·s0, and 0 for x ≤ 1. */
export const riseLaw = (x) => (x <= 1 ? 0 : 1 - (1 + Math.log(x)) / x);

/* ── 7.1: the boarding school ── */
/** Infectious boys on days 0 … 13, with β and γ per day and `imm` boys immune before the start; i0 boys on day 0. */
export function school(beta, gamma, imm, i0, steps = 10) {
  let s = BOYS - imm - i0, i = i0; const h = 1 / steps, out = [i0], b = beta / BOYS;
  for (let d = 1; d < BED.length; d++) { for (let k = 0; k < steps; k++) { const f1 = b * s * i, a1 = f1 - gamma * i, s2 = s - (h / 2) * f1, i2 = i + (h / 2) * a1, f2 = b * s2 * i2, a2 = f2 - gamma * i2, s3 = s - (h / 2) * f2, i3 = i + (h / 2) * a2, f3 = b * s3 * i3, a3 = f3 - gamma * i3, s4 = s - h * f3, i4 = i + h * a3, f4 = b * s4 * i4, a4 = f4 - gamma * i4; s -= (h / 6) * (f1 + 2 * f2 + 2 * f3 + f4); i += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4); } out.push(i); }
  return out;
}
/** Root-mean-square distance to the boys in bed, 23 January to 4 February (13 days). */
export function schoolError(beta, gamma, imm, i0, steps = 10) { const z = school(beta, gamma, imm, i0, steps); let e = 0; for (let d = 1; d < z.length; d++) e += (z[d] - BED[d]) ** 2; return Math.sqrt(e / (z.length - 1)); }
/** Boys ever infected in the model, those of day 0 included. */
export const schoolTotal = (beta, gamma, imm, i0) => i0 + BOYS * finalSize(beta / gamma, (BOYS - imm - i0) / BOYS, i0 / BOYS);
/** β/γ for which the model infects exactly `ill` boys; null if there are too few susceptibles. */
export function ratioFor(ill, imm, i0) { const S = BOYS - imm - i0, Z = ill - i0; return Z >= S ? null : (-Math.log(1 - Z / S) * BOYS) / ill; }
/** Downhill simplex in few dimensions. */
export function minimise(f, x0, steps = 400) {
  const n = x0.length; let P = [x0, ...x0.map((_, i) => x0.map((v, j) => (i === j ? v * 1.2 + 0.02 : v)))], F = P.map(f);
  for (let it = 0; it < steps; it++) {
    const o = [...F.keys()].sort((a, b) => F[a] - F[b]); P = o.map((i) => P[i]); F = o.map((i) => F[i]); if (F[n] - F[0] < 1e-10) break;
    const c = P[0].map((_, j) => P.slice(0, n).reduce((s, x) => s + x[j], 0) / n), to = (k) => c.map((v, j) => v + k * (P[n][j] - v)), r = to(-1), fr = f(r);
    if (fr < F[0]) { const e = to(-2), fe = f(e); [P[n], F[n]] = fe < fr ? [e, fe] : [r, fr]; } else if (fr < F[n - 1]) { P[n] = r; F[n] = fr; } else { const q = to(0.5), fq = f(q); if (fq < F[n]) { P[n] = q; F[n] = fq; } else for (let i = 1; i <= n; i++) { P[i] = P[i].map((v, j) => (v + P[0][j]) / 2); F[i] = f(P[i]); } }
  }
  const i = F.indexOf(Math.min(...F)); return { x: P[i], f: F[i] };
}
/** Least-squares β, γ and day-0 number for a given number of immune boys. */
export function schoolFit(imm) { const { x, f } = minimise((p) => (p[0] < 0.5 || p[0] > 4.5 || p[1] < 0.1 || p[1] > 1.2 || p[2] < 0.02 || p[2] > 10 ? 1e6 + p.reduce((s, q) => s + Math.abs(q), 0) : schoolError(p[0], p[1], imm, p[2])), [2 + imm / 250, 0.45 - imm / 1800, 0.6]); return { beta: x[0], gamma: x[1], i0: x[2], error: f }; }

/* ── 7.2: how many does a case infect? ── */
export function poisson(r, m) { let n = 0; while (m > 20) { m -= 20; n += poisson(r, 20); } let p = Math.exp(-m), u = r(), c = p, k = 0; while (u > c && k < 200) { k++; p *= m / k; c += p; } return n + k; }
function normal(r) { return Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()); }
/** Gamma number with shape k and mean k (Marsaglia and Tsang's method). */
export function gammaDraw(r, k) { if (k < 1) return gammaDraw(r, k + 1) * r() ** (1 / k); const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { const x = normal(r), w = 1 + c * x; if (w <= 0) continue; const y = w ** 3; if (Math.log(r()) < 0.5 * x * x + d - d * y + d * Math.log(y)) return d * y; } }
/** Cases caused by n cases together: Poisson if k is infinite, else negative binomial with mean nR and dispersion nk. */
export const offspring = (r, R, k, n = 1) => (n === 0 ? 0 : poisson(r, Number.isFinite(k) ? (gammaDraw(r, n * k) * R) / k : n * R));
/** Chance that a case infects 0, 1, …, max others. */
export function offspringLaw(R, k, max) { const out = [Number.isFinite(k) ? (1 + R / k) ** -k : Math.exp(-R)]; for (let j = 1; j <= max; j++) out.push(out[j - 1] * (Number.isFinite(k) ? ((k + j - 1) / j) * (R / (R + k)) : R / j)); return out; }
/** Chance that the chain started by one case dies out: the smallest root of q = g(q). */
export function extinction(R, k) {
  if (R <= 1) return 1; const g = (s) => (Number.isFinite(k) ? (1 + (R / k) * (1 - s)) ** -k : Math.exp(R * (s - 1))), d = (s) => (Number.isFinite(k) ? R * (1 + (R / k) * (1 - s)) ** (-k - 1) : R * g(s));
  let q = 0; for (let i = 0; i < 200; i++) { const next = q - (g(q) - q) / (d(q) - 1); if (Math.abs(next - q) < 1e-15) return next; q = next; } return q; // Newton from the left: g is convex
}
/** Share of `runs` introductions that die out; a run counts as surviving once later extinction has a chance below 0.001. */
export function introductions(R, k, runs, seed) { const r = rng(seed), q = extinction(R, k), enough = q < 1 ? Math.ceil(Math.log(1e-3) / Math.log(q)) : Infinity; let dead = 0; for (let j = 0; j < runs; j++) { let n = 1; while (n > 0 && n < enough) n = offspring(r, R, k, n); if (n === 0) dead++; } return dead / runs; }
/** One infectious person: meetings at rate c per day for `days` days, each infects with chance p; a share `immune` of the people met is immune. */
export function diary(r, c, p, days, immune) { const out = []; let t = 0; for (;;) { t -= Math.log(r()) / c; if (t > days) return out; const hit = r() < p, safe = r() < immune; out.push({ t, y: r(), kind: hit ? (safe ? 'spared' : 'infected') : 'nothing' }); } }
/** Counts of many such people; `random` durations are exponential with mean `days`. */
export function manyCases(c, p, days, random, immune, runs, seed) { const r = rng(seed), rate = c * p * (1 - immune), counts = []; let sum = 0; for (let j = 0; j < runs; j++) { const end = random ? -days * Math.log(r()) : days; let t = 0, n = 0; if (rate > 0) for (;;) { t -= Math.log(r()) / rate; if (t > end) break; n++; } counts[n] = (counts[n] ?? 0) + 1; sum += n; } return { counts: Array.from(counts, (x) => x ?? 0), mean: sum / runs }; }
/** A transmission tree from one case, generation by generation; stops before a generation would exceed `most` cases in total. */
export function tree(R, k, generations, seed, most = 700) {
  const r = rng(seed), gens = [[{ parent: -1, kids: 0, first: 0 }]]; let total = 1, full = false;
  for (let g = 0; g < generations; g++) { const next = []; for (const [j, a] of gens[g].entries()) { a.first = next.length; a.kids = offspring(r, R, k); for (let i = 0; i < a.kids; i++) next.push({ parent: j, kids: 0, first: 0 }); } if (total + next.length > most) { full = true; for (const a of gens[g]) a.open = true; break; } if (!next.length) break; gens.push(next); total += next.length; }
  return { gens, total, full };
}
/** Angles for a radial tree: every branch gets room in proportion to its tips. */
export function radial(gens) { for (let g = gens.length - 1; g >= 0; g--) for (const a of gens[g]) { a.tips = 0; if (g + 1 < gens.length) for (let i = 0; i < a.kids; i++) a.tips += gens[g + 1][a.first + i].tips; if (!a.tips) a.tips = 1; } const root = gens[0][0]; root.a0 = 0; root.a1 = 2 * Math.PI; for (let g = 0; g + 1 < gens.length; g++) for (const a of gens[g]) { let x = a.a0; for (let i = 0; i < a.kids; i++) { const b = gens[g + 1][a.first + i]; b.a0 = x; x += ((a.a1 - a.a0) * b.tips) / a.tips; b.a1 = x; } } return gens; }

/* ── 7.3: a town of N people ── */
/** Exact law of the total number of cases (first case included) for one introduction into N − 1 susceptibles. */
export function townLaw(N, R0) { const P = new Float64Array(N + 2), next = new Float64Array(N + 2), out = new Float64Array(N + 1); P[1] = 1; for (let s = N - 1; s >= 0; s--) { const p = (R0 * s) / (R0 * s + N); next.fill(0); for (let i = N - s; i >= 1; i--) { next[i + 1] += P[i] * p; P[i - 1] += P[i] * (1 - p); } out[N - s] = P[0]; P.set(next); } return out; }
/** One random epidemic; time in mean infectious periods. */
export function townRun(N, R0, r, tMax) { let s = N - 1, i = 1, t = 0; const path = [[0, 1]]; while (i > 0) { const a = (R0 * s * i) / N, b = i; t -= Math.log(r()) / (a + b); if (r() * (a + b) < a) { s--; i++; } else i--; if (t <= tMax) path.push([t, i]); } return { path, total: N - s, end: t }; }

/* ── 7.4: other courses of disease, and two groups ── */
/** Disease with a latent stage (mean L) and m equal infectious stages (mean 1 in all). `care`: transmission is divided by 1 + care·I. Returns cumulative new infections. */
export function course({ R0, L, m, care = 0, i0 = 1e-4, T, h = 0.02, every = 10 }) {
  const K = m + 1, a = L > 0 ? 1 / L : 0, x = new Float64Array(K), k1 = new Float64Array(K), k2 = new Float64Array(K), k3 = new Float64Array(K), k4 = new Float64Array(K), y = new Float64Array(K), Z = [], New = [], ts = []; let s = 1 - i0; x[1] = i0;
  const flow = (S, u) => { let I = 0; for (let j = 1; j < K; j++) I += u[j]; return (R0 * S * I) / (1 + care * I); }, F = (S, u, out) => { const f = flow(S, u); if (L > 0) { out[0] = f - a * u[0]; out[1] = a * u[0] - m * u[1]; } else { out[0] = 0; out[1] = f - m * u[1]; } for (let j = 2; j < K; j++) out[j] = m * (u[j - 1] - u[j]); return f; }, steps = Math.round(T / h), mix = (k, c) => { for (let j = 0; j < K; j++) y[j] = x[j] + c * k[j]; return y; };
  for (let n = 0; n <= steps; n++) { if (n % every === 0) { ts.push(n * h); Z.push(1 - i0 - s); New.push(flow(s, x)); } const f1 = F(s, x, k1), f2 = F(s - (h / 2) * f1, mix(k1, h / 2), k2), f3 = F(s - (h / 2) * f2, mix(k2, h / 2), k3), f4 = F(s - h * f3, mix(k3, h), k4); s -= (h / 6) * (f1 + 2 * f2 + 2 * f3 + f4); for (let j = 0; j < K; j++) x[j] += (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }
  let left = 0; for (const u of x) left += u; return { ts, Z, New, left };
}
/** Expected infectiousness at age τ of an infection (area R0): R0 times the chance to be infectious then. */
export function infectiousness(R0, L, m, T, n = 200) { const erl = (t) => { let p = Math.exp(-m * t), c = p; for (let j = 1; j < m; j++) { p *= (m * t) / j; c += p; } return c; }; return seq(0, T, n, (t) => { if (!L) return [t, R0 * erl(t)]; const q = 200; let sum = 0; for (let j = 0; j < q; j++) { const u = ((j + 0.5) * t) / q; sum += (Math.exp(-u / L) / L) * erl(t - u) * (t / q); } return [t, R0 * sum]; }); }
/** Two groups: a share p of the people makes `ratio` times as many contacts as the rest; a share `own` of all contacts stays in the group. Scaled so that the dominant eigenvalue is R0. */
export function groups({ R0, p, ratio, own }) {
  const P = [p, 1 - p], a = [ratio, 1], mean = p * ratio + 1 - p, K = [0, 1].map((i) => [0, 1].map((j) => a[i] * (own * (i === j ? 1 : 0) + ((1 - own) * P[i] * a[j]) / mean))), tr = K[0][0] + K[1][1], det = K[0][0] * K[1][1] - K[0][1] * K[1][0], rho = tr / 2 + Math.sqrt(Math.max(0, (tr * tr) / 4 - det)), q = R0 / rho;
  const force = (u) => { const pool = (P[0] * a[0] * u[0] + P[1] * a[1] * u[1]) / mean; return [0, 1].map((i) => q * a[i] * (own * u[i] + (1 - own) * pool)); }; // u: infected share inside each group
  let z = [1, 1]; if (R0 <= 1 + 1e-12) z = [0, 0]; else for (let k = 0; k < 4000; k++) { const f = force(z), next = f.map((x) => 1 - Math.exp(-x)), d = Math.abs(next[0] - z[0]) + Math.abs(next[1] - z[1]); z = next; if (d < 1e-13) break; }
  return { P, a, z, total: P[0] * z[0] + P[1] * z[1], force, K: K.map((row) => row.map((x) => x * q)) };
}
/** The same two groups by integration in time (constant recovery rate 1): infected shares at the end. */
export function groupsRun(o, i0 = 1e-7, h = 0.02) { const g = groups(o); let s = [1 - i0, 1 - i0], u = [i0, i0]; const F = (S, I) => { const f = g.force(I); return [[-S[0] * f[0], -S[1] * f[1]], [S[0] * f[0] - I[0], S[1] * f[1] - I[1]]]; }, add = (x, k, c) => [x[0] + c * k[0], x[1] + c * k[1]]; let t = 0; while (t < 2000 && (t < 5 || Math.max(...u) > 1e-9)) { const A = F(s, u), B = F(add(s, A[0], h / 2), add(u, A[1], h / 2)), C = F(add(s, B[0], h / 2), add(u, B[1], h / 2)), D = F(add(s, C[0], h), add(u, C[1], h)); s = s.map((x, j) => x + (h / 6) * (A[0][j] + 2 * B[0][j] + 2 * C[0][j] + D[0][j])); u = u.map((x, j) => x + (h / 6) * (A[1][j] + 2 * B[1][j] + 2 * C[1][j] + D[1][j])); t += h; } return { z: s.map((x) => 1 - x), total: g.P[0] * (1 - s[0]) + g.P[1] * (1 - s[1]) }; }
