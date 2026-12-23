// Models for STOCH 7.4 (Ising model), 7.5 (mean-field chain), 7.6 (hard-core model) and 7.9 (monotone coupling from the past). Pure functions, no drawing.
import { ISING, HARD } from './ch07b.data.shared.js';
/** Small seeded generator (mulberry32), the same on every machine. */
export const random = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Mixes two whole numbers into one seed. */
export const mix = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 13; return h >>> 0; };

/* ── The square lattice. Site i = row·L + column ── */
/** Four neighbours of every site. Edge 'wrap': a torus. Any other edge: a frame of held spins, stored as one extra site with number L². */
const nearby = {};
export function neighbours(L, wrap = true) {
  if (nearby[`${L}${wrap}`]) return nearby[`${L}${wrap}`]; const N = L * L, a = new Int32Array(4 * N); for (let i = 0; i < N; i++) { const x = i % L, y = (i - x) / L, at = (p, q) => (wrap ? ((q + L) % L) * L + ((p + L) % L) : p < 0 || q < 0 || p >= L || q >= L ? N : q * L + p); a[4 * i] = at(x + 1, y); a[4 * i + 1] = at(x - 1, y); a[4 * i + 2] = at(x, y + 1); a[4 * i + 3] = at(x, y - 1); } return (nearby[`${L}${wrap}`] = a);
}
/** Heat bath: chance of spin +1 given the sum S of the four neighbours, stored at S + 4. */
export const heatBath = (T) => Float64Array.from({ length: 9 }, (_, k) => 1 / (1 + Math.exp((-2 * (k - 4)) / T)));
/** An Ising run on L × L sites. start: 'plus', 'minus', 'random'. edge: 'wrap', 'plus', 'minus' (held frame). parallel: all sites at once, a wrong rule kept for comparison. */
export function isingRun({ L, T, start = 'plus', edge = 'wrap', seed = 1, parallel = false }) {
  const N = L * L, nb = neighbours(L, edge === 'wrap'), p = heatBath(T), rng = random(mix(seed, 11)), s = new Int8Array(N + 1); s[N] = edge === 'minus' ? -1 : 1;
  const r0 = random(mix(seed, 12)); let M = 0; for (let i = 0; i < N; i++) { s[i] = start === 'plus' ? 1 : start === 'minus' ? -1 : r0() < 0.5 ? 1 : -1; M += s[i]; }
  const next = parallel ? new Int8Array(N) : null, run = { L, N, spins: s, sweeps: 0, get m() { return M / N; } };
  run.sweep = () => {
    if (parallel) { for (let i = 0; i < N; i++) { const S = s[nb[4 * i]] + s[nb[4 * i + 1]] + s[nb[4 * i + 2]] + s[nb[4 * i + 3]]; next[i] = rng() < p[S + 4] ? 1 : -1; } M = 0; for (let i = 0; i < N; i++) { s[i] = next[i]; M += next[i]; } }
    else for (let k = 0; k < N; k++) { const i = (rng() * N) | 0, S = s[nb[4 * i]] + s[nb[4 * i + 1]] + s[nb[4 * i + 2]] + s[nb[4 * i + 3]], z = rng() < p[S + 4] ? 1 : -1; M += z - s[i]; s[i] = z; }
    run.sweeps++;
  };
  /** Energy per site: minus the sum over pairs of neighbours, each pair once, divided by the number of sites. Pairs across a held frame count too. */
  run.energy = () => { let e = 0; for (let i = 0; i < N; i++) { e -= s[i] * (s[nb[4 * i]] + s[nb[4 * i + 2]]); if (edge !== 'wrap') { if (i % L === 0) e -= s[i] * s[N]; if (i < L) e -= s[i] * s[N]; } } return e / N; };
  return run;
}

/* ── Exact results for the infinite lattice, J = k_B = 1 ── */
export const TC = 2 / Math.log(1 + Math.SQRT2);
/** Size of the magnetisation of the infinite lattice. */
export const M0 = (T) => (T >= TC ? 0 : (1 - Math.sinh(2 / T) ** -4) ** 0.125);
/** Complete elliptic integral K with modulus k (not k²), by the arithmetic–geometric mean. */
export function ellipticK(k) { let a = 1, b = Math.sqrt(1 - k * k); for (let i = 0; i < 40 && Math.abs(a - b) > 1e-15; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return Math.PI / (2 * a); }
/** Energy per site of the infinite lattice. */
export function onsager(T) { const K = 1 / T, c = 2 * Math.tanh(2 * K) ** 2 - 1; return Math.abs(c) < 1e-9 ? -Math.SQRT2 : -(1 + (2 / Math.PI) * c * ellipticK(Math.min(1 - 1e-16, (2 * Math.sinh(2 * K)) / Math.cosh(2 * K) ** 2))) / Math.tanh(2 * K); }

/* ── Exact results for the small torus from the complete table of configurations ── */
/** g rows [unlike pairs, plus spins up to N/2, how many configurations]; the other half follows by turning all spins over. */
const table = {}; const full = (L) => (table[L] ??= ISING[L].flatMap(([b, k, g]) => (2 * k === L * L ? [[b, k, g]] : [[b, k, g], [b, L * L - k, g]])));
/** Exact law on the L × L torus (L = 4, 6 or 8): mean energy per site, mean |m|, mean m², law of the number of plus spins, law of the number of unlike pairs. */
export function exactTorus(L, T) {
  const N = L * L, plus = new Float64Array(N + 1), unlike = new Float64Array(2 * N + 1); let Z = 0, e = 0, a = 0, q = 0;
  for (const [b, k, g] of full(L)) { const w = g * Math.exp((-2 * b) / T), m = (2 * k - N) / N; Z += w; e += w * (2 * b - 2 * N); a += w * Math.abs(m); q += w * m * m; plus[k] += w; unlike[b] += w; }
  return { energy: e / Z / N, absM: a / Z, m2: q / Z, plus: plus.map((x) => x / Z), unlike: unlike.map((x) => x / Z) };
}

/** Mean of the later half of a record with a rough error from ten blocks. */
export function laterHalf(a, n = a.length) { const from = n >> 1, len = n - from; if (len < 10) return { mean: len ? a.slice(from, n).reduce((s, x) => s + x, 0) / len : NaN, error: NaN }; const B = Array.from({ length: 10 }, (_, j) => { const lo = from + Math.floor((j * len) / 10), hi = from + Math.floor(((j + 1) * len) / 10); let s = 0; for (let i = lo; i < hi; i++) s += a[i]; return s / (hi - lo); }), mean = B.reduce((s, x) => s + x, 0) / 10; return { mean, error: Math.sqrt(B.reduce((s, x) => s + (x - mean) ** 2, 0) / 90) }; }

/* ── 7.5: the mean-field model. The number k of plus spins among n is itself a chain that moves by one ── */
export function meanField(n, beta) {
  const plus = (x) => 1 / (1 + Math.exp(-2 * beta * x)), up = new Float64Array(n + 1), down = new Float64Array(n + 1), logw = new Float64Array(n + 1); let c = 0;
  for (let k = 0; k <= n; k++) { const s = (2 * k - n) / n; up[k] = ((n - k) / n) * plus(s + 1 / n); down[k] = (k / n) * (1 - plus(s - 1 / n)); logw[k] = c + (beta * (2 * k - n) ** 2) / (2 * n); c += Math.log((n - k) / (k + 1)); }
  const top = Math.max(...logw); let Z = 0; for (let k = 0; k <= n; k++) Z += Math.exp(logw[k] - top); const pi = logw.map((x) => Math.exp(x - top) / Z); return { n, beta, up, down, pi, logpi: logw.map((x) => x - top - Math.log(Z)) };
}
/** Mean number of single-spin updates from all plus until the magnetisation is zero or less: a sum of positive terms, safe for astronomically long times. */
export function crossingTime({ n, down, logpi }) { let total = 0, tail = 0; const stop = Math.floor(n / 2); for (let k = n; k > stop; k--) { tail = k === n ? 1 : 1 + tail * Math.exp(logpi[k + 1] - logpi[k]); total += tail / down[k]; } return total; }
/** Bottleneck ratio of 5.10 for the set of negative magnetisation, and the lower bound 1/(4Φ) for the mixing time. */
export function bottleneck({ n, up, pi }) { const last = Math.ceil(n / 2) - 1; let mass = 0; for (let k = 0; k <= last; k++) mass += pi[k]; const phi = (pi[last] * up[last]) / mass; return { phi, mass, bound: 1 / (4 * phi) }; }
/** Positive root of tanh(βx) = x, or 0. */
export function spontaneous(beta) { if (beta <= 1) return 0; let a = 1e-9, b = 1; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (Math.tanh(beta * c) > c) a = c; else b = c; } return (a + b) / 2; }
/** Height of the barrier per spin for large n: φ(well) subtracted from φ(middle), 0 for β ≤ 1. */
export function rate(beta) { const x = spontaneous(beta), H = (c) => (c <= 0 || c >= 1 ? 0 : -c * Math.log(c) - (1 - c) * Math.log(1 - c)); return x ? H((1 + x) / 2) + (beta * x * x) / 2 - Math.log(2) : 0; }
/** The chain folded at zero: a step to negative magnetisation is replaced by its mirror image. States: |2k − n| from (n odd ? 1 : 0). */
export function folded(ch) {
  const { n, up, down, pi } = ch, lo = Math.ceil(n / 2), size = n - lo + 1, P = Array.from({ length: size }, () => new Float64Array(size)), w = new Float64Array(size);
  for (let k = lo; k <= n; k++) { const i = k - lo; w[i] = pi[k] * (2 * k === n ? 1 : 2); if (k < n) P[i][i + 1] += up[k]; if (k > lo) P[i][i - 1] += down[k]; else if (2 * k === n) P[i][i + 1] += down[k]; /* k − 1 is the mirror image of k + 1 */ else P[i][i] += down[k]; P[i][i] += 1 - up[k] - down[k]; } return { P, pi: w };
}
export const matrix = ({ n, up, down }) => Array.from({ length: n + 1 }, (_, k) => { const r = new Float64Array(n + 1); if (k < n) r[k + 1] = up[k]; if (k) r[k - 1] = down[k]; r[k] = 1 - up[k] - down[k]; return r; });
const square = (A) => { const n = A.length, B = A.map(() => new Float64Array(n)); for (let i = 0; i < n; i++) { const a = A[i], b = B[i]; let s = 0; for (let k = 0; k < n; k++) { const x = a[k]; if (x > 1e-300) { const c = A[k]; for (let j = 0; j < n; j++) b[j] += x * c[j]; } } for (let j = 0; j < n; j++) s += b[j]; for (let j = 0; j < n; j++) b[j] /= s; } return B; };
const push = (v, A) => { const n = v.length, w = new Float64Array(n); for (let i = 0; i < n; i++) { const x = v[i]; if (x > 1e-300) { const a = A[i]; for (let j = 0; j < n; j++) w[j] += x * a[j]; } } return w; };
/** Distance in total variation from π after t updates from the last state, at t = 1, 1.25, 1.5, 1.75, 2, … times powers of two up to 2^most. Stops once it is below 1e-3. rows: [t, distance]. law(t): the exact law after t updates. mix: the first t with distance ≤ 1/4. */
export function approach(P, pi, most = 40) {
  let A = P, v = new Float64Array(pi.length); v[pi.length - 1] = 1; const tv = (u) => { let s = 0; for (let i = 0; i < u.length; i++) s += Math.abs(u[i] - pi[i]); return s / 2; }, out = [[0, tv(v)]], pow = [P]; for (let j = 1; j < 3; j++) pow.push(square(pow[j - 1]));
  let one = push(v, P); for (let t = 1; t <= 4; t++) { out.push([t, tv(one)]); one = push(one, P); } let at = push(v, pow[2]);
  for (let j = 2; j < most; j++) { const q = pow[j - 2]; let u = at; for (let k = 1; k <= 4; k++) { u = push(u, q); out.push([2 ** j * (1 + k / 4), tv(u)]); } at = u; if (out[out.length - 1][1] < 1e-3) break; pow.push(square(pow[pow.length - 1])); }
  const law = (t) => { let u = v; for (let j = 0; 2 ** j <= t; j++) if (Math.floor(t / 2 ** j) % 2) { if (j >= pow.length) return pi; u = push(u, pow[j]); } return u; };
  let u = v, mix = tv(v) > 0.25 ? 1 : 0; if (mix) for (let j = pow.length - 1; j >= 0; j--) { const w = push(u, pow[j]); if (tv(w) > 0.25) { u = w; mix += 2 ** j; } } return { rows: out, law, distance: (t) => tv(law(t)), mix };
}
/** Simulated walk of the magnetisation chain. */
export function walk(ch, k0, seed) { const rng = random(mix(seed, 21)); let k = k0; return () => { const u = rng(); if (u < ch.up[k]) k++; else if (u > 1 - ch.down[k]) k--; return k; }; }
/** Simulated crossings: times from all plus to magnetisation ≤ 0. */
export function crossings(ch, runs, seed) { const out = [], stop = ch.n / 2; for (let r = 0; r < runs; r++) { const step = walk(ch, ch.n, mix(seed, r)); let t = 0; do t++; while (step() > stop); out.push(t); } return out; }

/* ── 7.6: the hard-core model ── */
/** A run on the L × L torus with fugacity λ. Site (x, y) is even when x + y is even. */
export function hardRun({ L, lambda, start = 'empty', seed = 1 }) {
  const N = L * L, nb = neighbours(L), rng = random(mix(seed, 31)), p = lambda / (1 + lambda), s = new Uint8Array(N), side = new Uint8Array(N), count = [0, 0]; for (let i = 0; i < N; i++) { side[i] = ((i % L) + Math.floor(i / L)) % 2; if (start === (side[i] ? 'odd' : 'even')) { s[i] = 1; count[side[i]]++; } }
  const run = { L, N, s, side, sweeps: 0, get density() { return (count[0] + count[1]) / N; }, get order() { return (2 * (count[0] - count[1])) / N; } };
  run.sweep = () => { for (let k = 0; k < N; k++) { const i = (rng() * N) | 0, z = rng() < p && !(s[nb[4 * i]] | s[nb[4 * i + 1]] | s[nb[4 * i + 2]] | s[nb[4 * i + 3]]) ? 1 : 0; if (z !== s[i]) { count[side[i]] += z - s[i]; s[i] = z; } } run.sweeps++; }; return run;
}
/** Exact law on the L × L torus (L = 4, 6, 8, 10): density, mean of |even − odd| ÷ (N/2), and the law of even − odd (index shifted by N/2). */
export function exactHard(L, lambda) { const H = (L * L) / 2, law = new Float64Array(2 * H + 1); let Z = 0, d = 0, a = 0; const lg = Math.log(lambda), top = H * Math.max(0, lg); for (const [e, o, g] of HARD[L]) { const w = g * Math.exp((e + o) * lg - top) * (e === o ? 1 : 2); Z += w; d += w * (e + o); a += w * Math.abs(e - o); law[H + e - o] += w / 2; law[H - e + o] += w / 2; } return { density: d / Z / (2 * H), order: a / Z / H, law: law.map((x) => x / Z) }; }
/** Threshold of the infinite D-regular tree. */
export const treeThreshold = (D) => (D - 1) ** (D - 1) / (D - 2) ** D;
/** Ratios occupied : empty at the top of a tree whose vertices have D − 1 children, with the vertices of generation n forced to be occupied. R[0] = ∞, R[k + 1] = λ/(1 + R[k])^(D−1). */
export function treeRatios(D, lambda, n) { const R = [Infinity]; for (let k = 0; k < n; k++) R.push(lambda / (1 + R[k]) ** (D - 1)); return R; }
/** Chance that the centre of the D-regular tree is occupied; the forced generation lies n ≥ 1 steps away. */
export const centre = (D, lambda, R, n) => { const x = lambda / (1 + R[n - 1]) ** D; return x / (1 + x); };

/** Chance of being occupied in generation g = 0 … last around the centre of the D-regular tree, when every vertex of generation n is forced to be occupied. */
export function shells(D, lambda, R, n, last) { const out = []; let U = null; for (let g = 0; g <= Math.min(n, last); g++) { if (g === n) { out.push(1); break; } const below = 1 + R[n - g - 1]; if (g === 0) { const x = lambda / below ** D; out.push(x / (1 + x)); U = lambda / below ** (D - 1); } else { const x = lambda / (below ** (D - 1) * (1 + U)); out.push(x / (1 + x)); U = lambda / (below ** (D - 2) * (1 + U)); } } return out; }

/* ── 7.9: monotone coupling from the past ── */
/** One sweep of the shared rule applied to several configurations. The numbers depend only on the seed and on the sweep's place in time. */
export function sharedSweep(configs, nb, p, seed) { const N = configs[0].length, rng = random(seed); for (let k = 0; k < N; k++) { const i = (rng() * N) | 0, u = rng(); for (const s of configs) s[i] = u < p[s[nb[4 * i]] + s[nb[4 * i + 1]] + s[nb[4 * i + 2]] + s[nb[4 * i + 3]] + 4] ? 1 : -1; } }
const total = (s) => { let m = 0; for (let i = 0; i < s.length; i++) m += s[i]; return m; }, differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) n += a[i] !== b[i]; return n; };
/** The two extreme chains from sweep −T0 to 0. fresh: other random numbers for every lookback (wrong). track: keep both magnetisations. */
export function sandwich({ L, T, seed, back, fresh = false, track = false }) {
  const N = L * L, nb = neighbours(L), p = heatBath(T), hi = new Int8Array(N).fill(1), lo = new Int8Array(N).fill(-1), up = [1], down = [-1], key = fresh ? mix(seed, 1000 + back) : seed; let met = null, gap = N, A = N, B = -N;
  for (let t = back; t >= 1; t--) {
    if (met !== null) { sharedSweep([hi], nb, p, mix(key, t)); if (track) { up.push(total(hi) / N); down.push(up[up.length - 1]); } continue; }
    const rng = random(mix(key, t)); // the same draws as in sharedSweep, with running totals
    for (let k = 0; k < N; k++) { const i = (rng() * N) | 0, u = rng(), j = 4 * i, a = nb[j], b = nb[j + 1], c = nb[j + 2], d = nb[j + 3], x = u < p[hi[a] + hi[b] + hi[c] + hi[d] + 4] ? 1 : -1, y = u < p[lo[a] + lo[b] + lo[c] + lo[d] + 4] ? 1 : -1; A += x - hi[i]; B += y - lo[i]; gap += (x - y - hi[i] + lo[i]) / 2; hi[i] = x; lo[i] = y; }
    if (gap === 0) met = t - 1; if (track) { up.push(A / N); down.push(B / N); }
  }
  if (met !== null) lo.set(hi); return { hi, lo, back, gap: differ(hi, lo), met, up, down }; // met: the two chains are equal from sweep −met on
}
/** Doubling lookbacks 1, 2, 4, … sweeps. Returns null when they have not met within `limit` sweeps. */
export function exactSample(o, limit) { for (let back = 1; back <= limit; back *= 2) { const r = sandwich({ ...o, back }); if (r.gap === 0) return r; } return null; }
/** Wrong rule: run forward and stop at the first single update after which the two chains agree. */
export function stopAtMeeting({ L, T, seed }, limit = 1e5) { const N = L * L, nb = neighbours(L), p = heatBath(T), hi = new Int8Array(N).fill(1), lo = new Int8Array(N).fill(-1), rng = random(mix(seed, 77)); let gap = N; for (let k = 1; k <= limit * N; k++) { const i = (rng() * N) | 0, u = rng(), S = 4 * i, d = hi[i] !== lo[i]; hi[i] = u < p[hi[nb[S]] + hi[nb[S + 1]] + hi[nb[S + 2]] + hi[nb[S + 3]] + 4] ? 1 : -1; lo[i] = u < p[lo[nb[S]] + lo[nb[S + 1]] + lo[nb[S + 2]] + lo[nb[S + 3]] + 4] ? 1 : -1; gap += (hi[i] !== lo[i]) - d; if (!gap) return { hi, updates: k }; } return null; }
/** Number of unlike neighbour pairs on the torus. */
export function unlikePairs(s, L) { let b = 0; for (let i = 0; i < s.length; i++) { const x = i % L; b += (s[i] !== s[x === L - 1 ? i - L + 1 : i + 1]) + (s[i] !== s[i + L < s.length ? i + L : x]); } return b; }
/** Total variation between counts and a law, and its mean for `n` perfect independent draws (normal approximation for each bin). */
export const distance = (counts, law, n) => { let s = 0; for (let i = 0; i < law.length; i++) s += Math.abs((counts[i] ?? 0) / n - law[i]); return s / 2; };
export const chanceDistance = (law, n) => { let s = 0; for (const p of law) s += Math.min(2 * p * (1 - p), Math.sqrt((2 * p * (1 - p)) / (Math.PI * n))); return s / 2; };
