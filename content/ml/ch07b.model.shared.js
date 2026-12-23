// Exact finite models for ML 7.4, 7.4a, 7.5 and 7.5a. Natural logarithms throughout; every random run has a seed.

/* ── random numbers, layers, weights, penalties ── */
/** Seeded generator (mulberry32). */
export function random(seed) { let a = Math.imul(seed + 1, 0x9e3779b1) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const choose = (n, k) => { let x = 1; for (let j = 1; j <= k; j++) x = (x * (n - k + j)) / j; return Math.round(x); };
/** Labellings of N ordered points with at most n sign changes: what signs of polynomials of degree ≤ n can do there. */
export const layerSize = (N, n) => { let s = 0; for (let i = 0; i <= Math.min(n, N - 1); i++) s += choose(N - 1, i); return 2 * s; };
export const flips = (h) => { let c = 0; for (let i = 1; i < h.length; i++) c += h[i] !== h[i - 1]; return c; };
export const square = (n) => 6 / (Math.PI * n) ** 2, half = (n) => 2 ** -n; // n = 1, 2, 3, …
/** Hoeffding plus a union bound over 2·size events, with failure budget weight·delta. No weight: no guarantee. */
export const penalty = (size, weight, delta, m) => (weight > 0 ? Math.sqrt((Math.log(2 * size) - Math.log(weight) - Math.log(delta)) / (2 * m)) : Infinity);

/* ── 7.4: all 256 labellings of eight points ── */
export const SMALL = 8, DELTA = 0.05;
export const PLACE = [0.10, 0.16, 0.08, 0.14, 0.11, 0.17, 0.09, 0.15], ONES = [0.12, 0.31, 0.78, 0.9, 0.7, 0.22, 0.36, 0.15]; // P(x = i) and P(label 1 | x = i)
const bits = (h) => Array.from({ length: SMALL }, (_, i) => (h >> i) & 1);
export const FAMILY = Array.from({ length: 256 }, (_, h) => { const b = bits(h); return { h, layer: flips(b), risk: b.reduce((s, y, i) => s + PLACE[i] * (y ? 1 - ONES[i] : ONES[i]), 0) }; });
const pick = (cum, u) => { let i = 0; while (i < cum.length - 1 && u >= cum[i]) i++; return i; };
const cumulate = (p) => { let s = 0; return p.map((x) => (s += x)); };
/** Training errors of the 256 labellings on one sample of m. */
export function trainSmall(m, seed) {
  const r = random(seed), cum = cumulate(PLACE), cost = [new Float64Array(SMALL), new Float64Array(SMALL)], out = new Float64Array(256);
  for (let k = 0; k < m; k++) { const i = pick(cum, r()); cost[r() < ONES[i] ? 0 : 1][i]++; }
  for (let i = 0; i < SMALL; i++) out[0] += cost[0][i]; for (let h = 1; h < 256; h++) { const i = 31 - Math.clz32(h); out[h] = out[h ^ (1 << i)] - cost[0][i] + cost[1][i]; } // cost[y][i]: errors at i when the answer is y
  return out.map((x) => x / m);
}
/** For each of R samples and each layer: the largest true risk − training error among labellings with exactly that many changes. */
export function worstGaps(m, R) {
  const G = new Float64Array(R * SMALL).fill(-1); for (let r = 0; r < R; r++) { const t = trainSmall(m, 1000 + r); for (let h = 0; h < 256; h++) { const j = r * SMALL + FAMILY[h].layer, g = FAMILY[h].risk - t[h]; if (g > G[j]) G[j] = g; } } return G;
}
/** Penalty for a labelling with n changes: the best over all layers that contain it (n, n + 1, …). */
export function layerPenalties(weights, delta, m) { const e = weights.map((w, n) => penalty(layerSize(SMALL, n), w, delta, m)); for (let n = SMALL - 2; n >= 0; n--) e[n] = Math.min(e[n], e[n + 1]); return e; }
/** Smallest margin (bound − true risk) in every sample; negative: some bound failed. */
export function margins(G, eps) { const R = G.length / SMALL, out = new Float64Array(R).fill(Infinity); for (let r = 0; r < R; r++) for (let n = 0; n < SMALL; n++) out[r] = Math.min(out[r], eps[n] - G[r * SMALL + n]); return out; }

/* ── 7.4: a list of independent guesses, each a layer of its own ── */
/** P(|k/m − ½| > e) for k ~ Binomial(m, ½), as a function of e. */
export function coinTail(m) { const p = [2 ** -m]; for (let k = 1; k <= m; k++) p.push((p[k - 1] * (m - k + 1)) / k); return (e) => { let s = 0; for (let k = 0; k <= m; k++) if (Math.abs(k / m - 0.5) > e) s += p[k]; return s; }; }
/** Sum of weights, half-widths and exact chance that one of the first n leaves its band. */
export function coinList(weight, delta, m, K) {
  const tail = coinTail(m), sum = [], eps = [], fail = []; let s = 0, ln = 0; for (let n = 1; n <= K; n++) { const w = weight(n), e = penalty(1, w, delta, m); s += w; ln += Math.log1p(-tail(e)); sum.push(s); eps.push(e); fail.push(-Math.expm1(ln)); } return { sum, eps, fail };
}
export function coinSample(m, K, seed) { const r = random(seed), out = []; for (let n = 0; n < K; n++) { let k = 0; for (let i = 0; i < m; i++) k += r() < 0.5; out.push(k / m); } return out; }

/* ── 7.4a and 7.5: sixteen points, layers 0 to 15, exact ERM ── */
export const N = 16, SIZES = Array.from({ length: N }, (_, n) => layerSize(N, n));
export const CUTS = [[], [8], [5, 11], [3, 8, 12], [3, 6, 10, 13], [2, 5, 8, 11, 14], [2, 4, 7, 9, 12, 14]];
export const target = (s) => Array.from({ length: N }, (_, i) => CUTS[s].filter((c) => i >= c).length % 2);
export const EVEN = Array(N).fill(1 / N);
/** Points 1–12 share 1 − q equally, points 13–16 share q. */
export const tilted = (q) => EVEN.map((_, i) => (i < 12 ? (1 - q) / 12 : q / 4));
export const penalties = (m, delta = DELTA, w = square) => SIZES.map((s, n) => penalty(s, w(n + 1), delta, m)); // weight index = degree + 1
/**
 * Exact ERM for all layers. c0[i], c1[i]: how much of label 0 and 1 lies at point i.
 * F[i][b][k]: fewest errors on points i…15 if point i gets label b and at most k changes follow.
 */
export function solve(c0, c1) {
  const F = new Float64Array(N * 2 * N), at = (i, b, k) => (i * 2 + b) * N + k; for (let i = N - 1; i >= 0; i--) for (let b = 0; b < 2; b++) { const c = b ? c0[i] : c1[i]; for (let k = 0; k < N; k++) { let x = 0; if (i < N - 1) { x = F[at(i + 1, b, k)]; if (k) x = Math.min(x, F[at(i + 1, 1 - b, k - 1)]); } F[at(i, b, k)] = c + x; } }
  const errors = Array.from({ length: N }, (_, n) => Math.min(F[at(0, 0, n)], F[at(0, 1, n)])), same = (x, y) => Math.abs(x - y) < 1e-9;
  /** Tie rule: fewest sign changes, then the first labelling in dictionary order (0 before 1, from the left). */
  const labels = (n) => { let k = 0; while (!same(errors[k], errors[n])) k++; let left = errors[n], b = same(F[at(0, 0, k)], left) ? 0 : 1; const h = [b]; for (let i = 0; i < N - 1; i++) { left -= b ? c0[i] : c1[i]; const stay = same(F[at(i + 1, b, k)], left), turn = k > 0 && same(F[at(i + 1, 1 - b, k - 1)], left), next = stay && turn ? 0 : stay ? b : 1 - b; if (next !== b) k--; b = next; h.push(b); } return h; };
  return { errors, labels };
}
export const riskOf = (h, f, noise, p = EVEN) => h.reduce((s, y, i) => s + p[i] * (y === f[i] ? noise : 1 - noise), 0);
/** Lowest true risk in every layer, by the same programme with the true probabilities as costs. */
export function best(f, noise, p = EVEN) { return solve(p.map((x, i) => x * (f[i] ? noise : 1 - noise)), p.map((x, i) => x * (f[i] ? 1 - noise : noise))); }
/** Draw examples one by one; calls look(m) at the sizes asked for. */
export function draw(f, noise, p, sizes, seed, look) { const r = random(seed), cum = cumulate(p), c0 = new Float64Array(N), c1 = new Float64Array(N); let k = 0; for (const m of sizes) { for (; k < m; k++) { const i = pick(cum, r()); (r() < noise ? 1 - f[i] : f[i]) ? c1[i]++ : c0[i]++; } look(m, c0, c1); } }
export function sample(f, noise, m, seed, p = EVEN) { let out; draw(f, noise, p, [m], seed, (_, c0, c1) => { out = { c0, c1 }; }); return out; }
/** Structural risk minimisation: smallest training error + penalty; on a tie the smaller degree. */
export function srm(c0, c1, m, eps) { const S = solve(c0, c1), value = S.errors.map((e, n) => e / m + eps[n]); let n = 0; for (let k = 1; k < N; k++) if (value[k] < value[n]) n = k; return { ...S, value, n, h: S.labels(n) }; }
/** R samples: degree chosen, excess risk of SRM, of ERM in the best rule's own layer, and of ERM over all labellings. */
export function trials(s, noise, m, R) {
  const f = target(s), eps = penalties(m), out = { degree: [], srm: [], known: [], all: [], broken: 0 }; for (let r = 0; r < R; r++) { const { c0, c1 } = sample(f, noise, m, r + 1), S = srm(c0, c1, m, eps), ex = (h) => riskOf(h, f, noise) - noise; out.degree.push(S.n); out.srm.push(ex(S.h)); out.known.push(ex(S.labels(s))); out.all.push(ex(S.labels(N - 1))); if (riskOf(S.h, f, noise) > S.value[S.n]) out.broken++; } return out;
}
export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
export const standardError = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1) / a.length); };

/* ── 7.4a: least squares, outside the theorem ── */
export const CUBIC = [0.1, -0.35, 0.25, 0.9], SIGMA = 0.25, RARE = 1 / 1000, POINTS = 20; // Legendre coefficients of the true curve
export const legendre = (x, n) => { const P = [1, x]; for (let k = 1; k < n; k++) P.push(((2 * k + 1) * x * P[k] - k * P[k - 1]) / (k + 1)); return P.slice(0, n + 1); };
export const curve = (c, x) => legendre(x, Math.max(1, c.length - 1)).reduce((s, P, k) => s + P * (c[k] ?? 0), 0);
/** Twenty points; with probability 1/1000 each a label gets a jolt of ±B. */
export function points(B, seed) { const r = random(seed), out = []; for (let i = 0; i < POINTS; i++) { const x = 2 * r() - 1, z = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), hit = r() < RARE, sign = r() < 0.5 ? -1 : 1; out.push({ x, y: curve(CUBIC, x) + SIGMA * z + (hit ? sign * B : 0), hit }); } return out; }
/** Least squares by orthogonalisation; returns Legendre coefficients, training mean square and the exact true mean square. */
export function leastSquares(data, degree, B) {
  const A = data.map((d) => legendre(d.x, Math.max(1, degree)).slice(0, degree + 1)), n = degree + 1, Q = [], Rm = Array.from({ length: n }, () => Array(n).fill(0)), qy = [], y = data.map((d) => d.y);
  for (let j = 0; j < n; j++) { const v = A.map((r) => r[j]); for (let pass = 0; pass < 2; pass++) for (let k = 0; k < j; k++) { const d = v.reduce((s, x, i) => s + x * Q[k][i], 0); Rm[k][j] += d; for (let i = 0; i < v.length; i++) v[i] -= d * Q[k][i]; } const l = Math.hypot(...v); Rm[j][j] = l; Q.push(v.map((x) => x / l)); qy.push(y.reduce((s, x, i) => s + x * Q[j][i], 0)); }
  const c = Array(n).fill(0); for (let j = n - 1; j >= 0; j--) { let s = qy[j]; for (let k = j + 1; k < n; k++) s -= Rm[j][k] * c[k]; c[j] = s / Rm[j][j]; }
  const train = mean(data.map((d) => (d.y - curve(c, d.x)) ** 2)); let wrong = 0; for (let k = 0; k < Math.max(n, 4); k++) wrong += ((c[k] ?? 0) - (CUBIC[k] ?? 0)) ** 2 / (2 * k + 1); // Legendre polynomials are orthogonal on [−1, 1]
  return { c, train, risk: wrong + SIGMA ** 2 + RARE * B * B };
}

/* ── 7.5 ── */
/** Enough examples (not: needed) for excess risk eps against layer n: with the layer known, and with weight w as well. */
export const enough = (size, eps, delta, w = 1) => Math.ceil((2 * (Math.log((2 * size) / delta) - Math.log(w))) / eps ** 2 - 1e-9);
export const extra = (w, eps) => (-2 * Math.log(w)) / eps ** 2;
export const RUNS = 40, STEPS = Array.from({ length: 31 }, (_, i) => Math.round(10 ** (1 + i / 10))); // 10 to 10 000, ten to a decade
/** Forty growing samples: at each size the degree chosen and its true risk. */
export function growth(q, noise = 0.1) { const f = target(3), p = tilted(q), P = STEPS.map((m) => penalties(m)), degree = [], risk = []; for (let r = 0; r < RUNS; r++) { const d = [], e = []; let j = 0; draw(f, noise, p, STEPS, 500 + r, (m, c0, c1) => { const S = srm(c0, c1, m, P[j++]); d.push(S.n); e.push(riskOf(S.h, f, noise, p)); }); degree.push(d); risk.push(e); } return { degree, risk, best: best(f, noise, p).errors }; }

/* ── 7.5a: classes on the points 0, 1, 2, … ── */
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, runs = (y) => y.filter((b, i) => b && !y[i - 1]).length;
/** makes(K, y): can the class give the points K (increasing) the labels y? Together with the VC dimension. */
export const KINDS = {
  changes: { name: (r) => `at most ${plural(r, 'sign change')}`, vc: (r) => r + 1, makes: (r, K, y) => flips(y) <= r },
  intervals: { name: (r) => (r === 1 ? 'one interval of 1s' : `at most ${r} intervals of 1s`), vc: (r) => 2 * r, makes: (r, K, y) => runs(y) <= r },
  ones: { name: (r) => `at most ${plural(r, 'point')} with label 1`, vc: (r) => r, makes: (r, K, y) => y.filter(Boolean).length <= r },
  period: { name: (r) => (r === 1 ? 'the two constant functions' : `repeats after ${r} points`), vc: (r) => r, makes: (r, K, y) => K.every((x, i) => K.every((z, j) => (x - z) % r !== 0 || y[i] === y[j])) },
  start: { name: (r) => `anything on the first ${r === 1 ? 'point' : `${r} points`}, then 0`, vc: (r) => r, makes: (r, K, y) => K.every((x, i) => x < r || !y[i]) },
  all: { name: () => 'all functions', vc: () => Infinity, makes: () => true },
};
const word = (code, n) => Array.from({ length: n }, (_, i) => (code >> (n - 1 - i)) & 1);
/** Every labelling of K in dictionary order, and whether the class makes it. */
export const table = ({ kind, r }, K) => Array.from({ length: 2 ** K.length }, (_, c) => { const y = word(c, K.length); return { y, made: KINDS[kind].makes(r, K, y) }; });
/** Blocks K₁, K₂, … of VC + 1 fresh points each; on each block the first labelling the class does not make. */
export function diagonal(list) { const g = [], blocks = []; for (const c of list) { const d = KINDS[c.kind].vc(c.r); if (d === Infinity) { blocks.push({ K: [], tiles: table(c, [0, 1, 2].map((i) => g.length + i)), vc: d }); continue; } const K = Array.from({ length: d + 1 }, (_, i) => g.length + i), tiles = table(c, K), pick_ = tiles.findIndex((t) => !t.made); g.push(...tiles[pick_].y); blocks.push({ K, tiles, vc: d, pick: pick_ }); } return { g, blocks }; }
/** A member of the class that agrees with g on as many of the points 0…L−1 as possible. */
export function closest({ kind, r }, g) {
  const L = g.length; if (kind === 'all') return [...g]; if (kind === 'start') return g.map((y, i) => (i < r ? y : 0)); if (kind === 'ones') { let left = r; return g.map((y) => (y && left ? (left--, 1) : 0)); }
  if (kind === 'period') return g.map((_, i) => { let s = 0; for (let j = i % r; j < L; j += r) s += g[j] ? 1 : -1; return s > 0 ? 1 : 0; });
  const states = kind === 'changes' ? r + 1 : 2 * r + 1; let out = null; // a walk through states 0…: the label flips at every step to the next state
  for (const first of kind === 'changes' ? [0, 1] : [0]) { let row = Array(states).fill(Infinity); const back = []; row[0] = 0; for (let i = 0; i < L; i++) { const next = [], from = []; for (let s = 0; s < states; s++) { let e = Infinity, w = s; for (let q = i ? Math.max(0, s - 1) : 0; q <= s; q++) if (row[q] < e && (i || q === 0) && (i || kind !== 'changes' || s === 0) && (i || s <= 1)) { e = row[q]; w = q; } next.push(e + (((s + first) % 2) !== g[i] ? 1 : 0)); from.push(w); } row = next; back.push(from); } let s = row.indexOf(Math.min(...row)); const errors = row[s], h = Array(L); for (let i = L - 1; i >= 0; i--) { h[i] = (s + first) % 2; s = back[i][s]; } if (!out || errors < out.errors) out = { errors, h }; }
  return out.h;
}
/** P(x = i) = (1 − t) tⁱ with mean position 1/(1 − t) counted from 1. Chance that a new point is not among m seen. */
export function unseen(meanPlace, m) { const t = 1 - 1 / meanPlace, last = t > 0 ? Math.ceil(-40 / Math.log(t)) : 1; let p = 1 - t, s = 0; for (let i = 0; i < last; i++) { s += p >= 1 ? (m ? 0 : 1) : p * Math.exp(m * Math.log1p(-p)); p *= t; } return s; }
/** Memorize (0 at unseen points), true function 1 everywhere, uniform law on 2m points: exact expected error after m examples. */
export const chased = (m) => (1 - 1 / (2 * m)) ** m;
/** The same law, labels by fair coins: expected error of every learner, so a lower bound for some labelling picked after m. */
export const cornered = (m) => chased(m) / 2;
