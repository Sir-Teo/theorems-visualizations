// Models for UML 7.1, 7.2, 7.3 and 7.3a. Natural logarithms throughout. Nothing here is fitted: every bound has explicit constants.
import { choose } from './ch06.shared.js';

/** xorshift32, uniform in [0, 1): fast enough for millions of draws, and the same in Node and in the browser. */
export function stream(seed) { let x = (Math.imul(seed + 1, 2654435761) >>> 0) || 1; for (let i = 0; i < 8; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; } return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; }
const lnSum = (terms) => { const top = Math.max(...terms); return top + Math.log(terms.reduce((s, t) => s + Math.exp(t - top), 0)); };
const lnChooses = (N, k) => { const out = [0]; for (let i = 1; i <= Math.min(k, N); i++) out.push(out[i - 1] + Math.log((N - i + 1) / i)); return out; };

/* ── polynomial sign rules on the line ── */
/** Rules 1[p(x) > 0] with degree ≤ n label k points of a line with at most n changes: 2·Σ_{i≤n} C(k−1, i) patterns. */
export const signPatterns = (k, n) => 2 * Array.from({ length: Math.min(n, k - 1) + 1 }, (_, i) => choose(k - 1, i)).reduce((a, b) => a + b, 0);
export const lnSignPatterns = (k, n) => Math.LN2 + lnSum(lnChooses(k - 1, n));
/** Sauer: a class of VC dimension d makes at most Σ_{i≤d} C(k, i) patterns on k points. */
export const lnSauer = (k, d) => lnSum(lnChooses(k, d));
/** Weight of layer index i = 1, 2, …; the sum over all i is exactly 1. */
export const weight = (i) => 6 / (Math.PI ** 2 * i * i);
/** Two-sample bound: P(sup|L_S − L_D| > gap) ≤ 4·(patterns on 2m points)·exp(−m·gap²/8) = delta. */
export const vcGap = (m, lnGrowth, delta) => Math.sqrt((8 * (Math.log(4) + lnGrowth - Math.log(delta))) / m);
export const gapReal = (m, n, delta) => vcGap(m, lnSignPatterns(2 * m, n), delta);
/** Smallest m with f(m) ≤ level, f falling. */
export function firstBelow(f, level) { let hi = 1; while (f(hi) > level && hi < 1e15) hi *= 2; let lo = hi / 2; if (hi === 1) return 1; while (hi - lo > 1) { const mid = Math.floor((lo + hi) / 2); if (f(mid) <= level) hi = mid; else lo = mid; } return hi; }
/** Certified sizes. With the weight: the learner does not know the degree. Without: it is told "degree at most n". */
export const certified = (eps, delta, n) => firstBelow((m) => gapReal(m, n, weight(n + 1) * delta), eps / 2);
export const certifiedKnown = (eps, delta, n) => firstBelow((m) => gapReal(m, n, delta), eps / 2);
export const certifiedVC = (eps, delta, d, index) => firstBelow((m) => vcGap(m, lnSauer(2 * m, d), weight(index) * delta), eps / 2);
/** For eps < 1/8 and delta < 1/7: whatever the learner, some rule of degree ≤ n needs at least this many examples (Corollary 6.4). */
export const floorFor = (n) => Math.floor((n + 1) / 2) + 1;

/**
 * Best labelings of points in order with at most 0, 1, …, top changes, by dynamic programming.
 * `zero[i]`, `one[i]`: how many examples at point i have label 0 or 1. Returns the least number of mistakes for each number of changes, and `trace(k)`.
 * `runs`: count runs of ones (unions of intervals) instead of changes.
 */
export function layerFits(zero, one, top, runs = false) {
  const N = zero.length, K = top + 1, cost = new Float64Array(2 * K).fill(Infinity), next = new Float64Array(2 * K), from = new Uint8Array(N * 2 * K);
  const step = (a, b) => (a === b ? 0 : runs ? (b === 1 ? 1 : 0) : 1);
  cost[0] = one[0]; if (!runs) cost[1] = zero[0]; else if (K > 1) cost[2 + 1] = zero[0];
  for (let i = 1; i < N; i++) {
    for (let k = 0; k < K; k++) for (let b = 0; b < 2; b++) { const pay = b ? zero[i] : one[i], stay = cost[2 * k + b], j = k - step(1 - b, b), move = j < 0 ? Infinity : cost[2 * j + 1 - b]; if (move < stay) { next[2 * k + b] = move + pay; from[(i * K + k) * 2 + b] = 1; } else { next[2 * k + b] = stay + pay; from[(i * K + k) * 2 + b] = 0; } }
    cost.set(next);
  }
  const best = [], at = []; let low = Infinity, where = null;
  for (let k = 0; k < K; k++) { for (let b = 0; b < 2; b++) if (cost[2 * k + b] < low) { low = cost[2 * k + b]; where = [k, b]; } best.push(low); at.push(where); }
  return { best, used: (k) => at[k][0], trace(k) { let [q, b] = at[k]; const out = new Uint8Array(N); for (let i = N - 1; i >= 0; i--) { out[i] = b; if (i && from[(i * K + q) * 2 + b]) { q -= step(1 - b, b); b = 1 - b; } } return out; } };
}
export const changes = (labels) => { let c = 0; for (let i = 1; i < labels.length; i++) if (labels[i] !== labels[i - 1]) c++; return c; };
export const runsOfOnes = (labels) => { let c = 0; for (let i = 0; i < labels.length; i++) if (labels[i] && !(i && labels[i - 1])) c++; return c; };

/** Labels on `points` places with `degree` changes, spread as evenly as whole places allow; the first run has label 0. */
export const evenRule = (points, degree) => Uint8Array.from({ length: points }, (_, i) => Math.floor(((i + 0.5) * (degree + 1)) / points) % 2);

/* ── 7.1: one learner on the whole real line ── */
export const PLACES = 24, DELTA = 0.05, DEGREES = 8;
const FLIP = { even: 0.1, noisy: 0.3, heaped: 0.1 };
/** Opponent j of a family: labels follow the rule with j changes, some are flipped; the family fixes the flips and how the mass lies on 24 places. */
export function opponent(family, j) { const raw = Array.from({ length: PLACES }, (_, i) => (family === 'heaped' && i < 4 ? 6 : 1)), sum = raw.reduce((a, b) => a + b, 0); return { flip: FLIP[family], mass: raw.map((q) => q / sum), rule: evenRule(PLACES, j) }; }
export const riskOf = (D, labels) => D.mass.reduce((s, q, i) => s + q * (labels[i] === D.rule[i] ? D.flip : 1 - D.flip), 0);
/** Penalties of the first 24 layers at sample size m. */
export const penalties = (m) => Array.from({ length: PLACES }, (_, n) => gapReal(m, n, weight(n + 1) * DELTA));
/**
 * The learner: for each degree the fewest mistakes on the sample, plus the penalty of that degree; the smallest sum wins, ties go to the lower degree.
 * It sees only sampled places. Between two of them a change is put just before the right one, so it needs no knowledge of the 24 places.
 */
export function learn(zero, one, m, pen) {
  const seen = []; for (let i = 0; i < zero.length; i++) if (zero[i] + one[i] > 0) seen.push(i);
  if (!seen.length) return { degree: 0, labels: new Uint8Array(zero.length) };
  let top = seen.length - 1; const flat = Math.min(seen.reduce((s, i) => s + zero[i], 0), seen.reduce((s, i) => s + one[i], 0)) / m + pen[0]; while (top > 0 && pen[top] >= flat) top--;
  const fit = layerFits(seen.map((i) => zero[i]), seen.map((i) => one[i]), top); let pick = 0, low = Infinity; for (let n = 0; n <= top; n++) { const v = fit.best[n] / m + pen[n]; if (v < low - 1e-12) { low = v; pick = n; } }
  const t = fit.trace(pick), labels = new Uint8Array(zero.length); let q = 0; for (let i = 0; i < zero.length; i++) { while (q + 1 < seen.length && seen[q + 1] <= i) q++; labels[i] = t[q]; } return { degree: fit.used(pick), labels, bound: low };
}
export function drawer(D, r) { const slots = 1024, alias = new Uint8Array(slots), cut = []; let s = 0; for (const q of D.mass) { s += q; cut.push(s); } for (let i = 0, j = 0; i < slots; i++) { while (cut[j] < i / slots) j++; alias[i] = j; } return (zero, one, count) => { for (let t = 0; t < count; t++) { const u = r(); let j = alias[Math.floor(u * slots)]; while (j < cut.length - 1 && cut[j] <= u) j++; if ((r() < D.flip) !== (D.rule[j] === 1)) one[j]++; else zero[j]++; } }; }
/** Independent runs at one sample size: risk of the output and the chosen degree. */
export function runsAt(D, m, runs, seed) { const pen = penalties(m), out = []; for (let k = 0; k < runs; k++) { const zero = new Uint32Array(PLACES), one = new Uint32Array(PLACES); drawer(D, stream(seed * 1000 + k))(zero, one, m); const a = learn(zero, one, m, pen); out.push({ risk: riskOf(D, a.labels), degree: a.degree, labels: a.labels, zero, one }); } return out; }
/** For each size of the ladder the risk that at least 95% of the runs stay at or below. The runs are growing samples. This made ch07.data.shared.js (seed of an opponent: see there). */
export function risk95(D, ladder, runs, seed) {
  const pens = ladder.map(penalties), all = ladder.map(() => []);
  for (let k = 0; k < runs; k++) { const zero = new Uint32Array(PLACES), one = new Uint32Array(PLACES), draw = drawer(D, stream(seed * 1000 + k)); ladder.forEach((m, a) => { draw(zero, one, m - (a ? ladder[a - 1] : 0)); all[a].push(riskOf(D, learn(zero, one, m, pens[a]).labels)); }); }
  return all.map((r) => r.sort((a, b) => b - a)[Math.floor(runs * 0.05)]);
}
/** Smallest tested size from which on the 95% value of the risk stays within eps of the comparator's risk. `null`: not within the tested sizes. Risks move in steps of at least 0.4/24, stored ones are rounded to 6 digits: hence the tolerance. */
export function neededFrom(ladder, q95, target, eps) { let k = ladder.length; while (k > 0 && q95[k - 1] - target <= eps + 1e-5) k--; return k === ladder.length ? null : ladder[k]; }

/* ── 7.2 ── */
/** A promise "m(d) = ⌈a + b·d^p⌉ examples suffice to compete with any rule of degree d". H_n = rules whose number is ≤ n. Returns the largest degree in H_n, −1 if empty. */
export const promised = (a, b, p, d) => Math.max(1, Math.ceil(a + b * d ** p - 1e-9));
export function degreeIn(a, b, p, n) { if (promised(a, b, p, 0) > n) return -1; if (b === 0) return Infinity; let d = Math.floor(Math.max(0, (n - a) / b) ** (1 / p)) + 2; while (d > 0 && promised(a, b, p, d) > n) d--; return d; }
/** First n for which H_n shatters 2n points: there the promise cannot be kept (eps < 1/8, delta < 1/7). */
export function firstBroken(a, b, p, upTo) { for (let n = 1; n <= upTo; n++) if (degreeIn(a, b, p, n) + 1 >= 2 * n) return n; return null; }
export const LEARNERS = {
  zero: (seen) => seen.map((s) => (s < 0 ? 0 : s)),
  most: (seen) => { const o = seen.filter((s) => s === 1).length, z = seen.filter((s) => s === 0).length; return seen.map((s) => (s < 0 ? +(o > z) : s)); },
  near: (seen) => seen.map((s, i) => { if (s >= 0) return s; for (let d = 1; d < seen.length; d++) { if (seen[i - d] >= 0) return seen[i - d]; if (seen[i + d] >= 0) return seen[i + d]; } return 0; }),
  flip: (seen) => { const o = seen.reduce((a, s) => a + (s === 1), 0); return seen.map((s) => (s < 0 ? (o + 1) % 2 : s)); },
};
/** Every labeling of 2n points against every possible sample of n draws: number of wrong points of the learner's answer. Exact, no chance. */
export function fullTable(name, n) {
  const P = 2 * n, rows = 2 ** P, cols = P ** n, wrong = new Uint8Array(rows * cols), rule = LEARNERS[name];
  for (let c = 0; c < cols; c++) { const draws = []; let q = c; for (let t = 0; t < n; t++) { draws.push(q % P); q = Math.floor(q / P); } for (let h = 0; h < rows; h++) { const seen = Array(P).fill(-1); for (const i of draws) seen[i] = (h >> i) & 1; const out = rule(seen); let w = 0; for (let i = 0; i < P; i++) w += out[i] !== ((h >> i) & 1); wrong[h * cols + c] = w; } }
  const tail = [], mean = []; for (let h = 0; h < rows; h++) { const hist = Array(P + 1).fill(0); for (let c = 0; c < cols; c++) hist[wrong[h * cols + c]]++; mean.push(hist.reduce((s, k, w) => s + (k * w) / P, 0) / cols); tail.push(Array.from({ length: P + 1 }, (_, w) => hist.slice(w).reduce((a, b) => a + b, 0) / cols)); }
  const share = (h) => tail[h][Math.ceil(P / 8)]; let worst = 0; for (let h = 1; h < rows; h++) if (share(h) > share(worst) + 1e-12 || (Math.abs(share(h) - share(worst)) < 1e-12 && mean[h] > mean[worst] + 1e-12)) worst = h;
  return { P, rows, cols, wrong, tail, mean, worst, share, average: mean.reduce((a, b) => a + b, 0) / rows };
}

/* ── 7.3: staircases with a bounded loss ── */
export const LEVELS = 11, STAIRS = 12, STAIR_DELTA = 0.05, NOISE = 0.1;
export const truth = (x) => 0.15 + 0.7 * x ** 1.5;
/** Mean of |v − f − U| for U uniform on [−NOISE, NOISE]. */
export const meanGap = (g) => { const a = Math.abs(g); return a >= NOISE ? a : (a * a + NOISE * NOISE) / (2 * NOISE); };
/** Hoeffding and a union over K functions, loss in [0, 1]. `lnK` may be large. */
export const finiteGap = (m, lnK, delta) => Math.sqrt((lnK + Math.log(2 / delta)) / (2 * m));
export const finiteNeed = (eps, lnK, delta) => (2 * (lnK + Math.log(2 / delta))) / (eps * eps);
const FINE = 2520; // slices of the unit interval in the numerical integral, at least this many
/** risk[n][cell][level]: contribution of a cell to the true risk. */
export const stairRisk = (() => { const table = {}; return (n) => { if (table[n]) return table[n]; const out = []; for (let c = 0; c < n; c++) { const row = []; for (let v = 0; v < LEVELS; v++) { let s = 0; const k = Math.ceil(FINE / n); for (let i = 0; i < k; i++) s += meanGap(v / (LEVELS - 1) - truth((c + (i + 0.5) / k) / n)); row.push(s / (k * n)); } out.push(row); } return (table[n] = out); }; })();
export const bestStair = (n) => { const steps = stairRisk(n).map((row) => row.indexOf(Math.min(...row))); return { steps, risk: steps.reduce((s, v, c) => s + stairRisk(n)[c][v], 0) }; };
export const stairLoss = (steps, xs, ys) => { let s = 0; for (let i = 0; i < xs.length; i++) s += Math.abs(steps[Math.min(steps.length - 1, Math.floor(xs[i] * steps.length))] / (LEVELS - 1) - ys[i]); return s / xs.length; };
export function stairSample(m, seed) { const r = stream(seed), xs = new Float64Array(m), ys = new Float64Array(m); for (let i = 0; i < m; i++) { xs[i] = r(); ys[i] = truth(xs[i]) + NOISE * (2 * r() - 1); } return { xs, ys }; }
/** Exact empirical best staircase with n steps: cell by cell, lowest level wins ties. */
export function fitStair(n, xs, ys) { const cost = new Float64Array(n * LEVELS); for (let i = 0; i < xs.length; i++) { const c = Math.min(n - 1, Math.floor(xs[i] * n)) * LEVELS; for (let v = 0; v < LEVELS; v++) cost[c + v] += Math.abs(v / (LEVELS - 1) - ys[i]); } const steps = []; let train = 0; for (let c = 0; c < n; c++) { let k = 0; for (let v = 1; v < LEVELS; v++) if (cost[c * LEVELS + v] < cost[c * LEVELS + k] - 1e-12) k = v; steps.push(k); train += cost[c * LEVELS + k]; } return { steps, train: train / xs.length, risk: steps.reduce((s, v, c) => s + stairRisk(n)[c][v], 0) }; }
/** The combined learner on one sample. `memo`: a lookup table is added as layer 13 and wrongly given the curve of a single function. */
export function combine(sample, memo) {
  const { xs, ys } = sample, m = xs.length, rows = []; for (let n = 1; n <= STAIRS; n++) { const f = fitStair(n, xs, ys), gap = finiteGap(m, n * Math.log(LEVELS), weight(n) * STAIR_DELTA); rows.push({ n, ...f, gap, bound: f.train + gap }); }
  if (memo) { const gap = finiteGap(m, 0, weight(STAIRS + 1) * STAIR_DELTA); rows.push({ n: STAIRS + 1, steps: null, train: 0, risk: MEMO_RISK, gap, bound: gap }); }
  return { rows, pick: rows.reduce((a, b) => (b.bound < a.bound - 1e-12 ? b : a)) };
}
/** The lookup table answers 0 at every place it has not seen; a new place has probability 1 of being unseen. */
export const MEMO_RISK = (() => { let s = 0; for (let i = 0; i < FINE; i++) s += truth((i + 0.5) / FINE); return s / FINE; })();

/* ── 7.3a: sixteen places, exact best rules ── */
export const GRID = 16, GRID_FLIP = 0.1, GRID_LADDER = [10, 20, 30, 50, 80, 120, 200, 300, 500, 800, 1300, 2000, 3000];
const CUTS = [[], [8], [5, 11], [3, 8, 12], [3, 6, 10, 13], [3, 5, 8, 11, 14], [2, 4, 7, 9, 12, 14]];
export const gridRule = (degree) => Uint8Array.from({ length: GRID }, (_, i) => CUTS[degree].filter((c) => i >= c).length % 2);
export const gridPenalty = (m, n) => finiteGap(m, Math.log(signPatterns(GRID, n)), weight(n + 1) * DELTA);
export const gridCertified = (eps, n, known) => Math.ceil(finiteNeed(eps, Math.log(signPatterns(GRID, n)), known ? DELTA : weight(n + 1) * DELTA));
/** Certified size of the learner that only counts mistakes: Hoeffding and a union over all 2^GRID rules, so the same for every target degree. */
export const gridCertifiedPlain = (eps) => Math.ceil(finiteNeed(eps, GRID * Math.LN2, DELTA));
/** Smallest value of mistakes/m + penalty; ties go to the lower degree. Without penalties the learner only counts mistakes. */
const choosePenalised = (fit, m, pen) => { let pick = 0, low = Infinity; for (let n = 0; n < fit.best.length; n++) { const v = fit.best[n] / m + (pen ? pen[n] : 0); if (v < low - 1e-12) { low = v; pick = n; } } return { degree: fit.used(pick), labels: fit.trace(pick) }; };
/** `runs` growing samples; at each size of the ladder both learners answer. Excess = risk above the target's own 10%. */
export function gridRuns(degree, runs, seed) {
  const rule = gridRule(degree), pens = GRID_LADDER.map((m) => Array.from({ length: GRID }, (_, n) => gridPenalty(m, n))), out = GRID_LADDER.map((m) => ({ m, weighted: [], plain: [], sample: null }));
  for (let k = 0; k < runs; k++) { const r = stream(seed * 1000 + k), zero = new Uint32Array(GRID), one = new Uint32Array(GRID); let have = 0; out.forEach((row, at) => { for (; have < row.m; have++) { const i = Math.floor(r() * GRID); if ((r() < GRID_FLIP) !== (rule[i] === 1)) one[i]++; else zero[i]++; } if (!k) row.sample = { zero: Uint32Array.from(zero), one: Uint32Array.from(one) }; const fit = layerFits(zero, one, GRID - 1); for (const [name, pen] of [['weighted', pens[at]], ['plain', null]]) { const a = choosePenalised(fit, row.m, pen); let miss = 0; for (let i = 0; i < GRID; i++) miss += a.labels[i] !== rule[i]; row[name].push({ degree: a.degree, labels: a.labels, excess: ((1 - 2 * GRID_FLIP) * miss) / GRID }); } }); }
  return out;
}
/** Roots halfway between neighbours with different labels; the sign on the far right is that of the last label. */
export function polynomialThrough(xs, labels) { const roots = []; for (let i = 1; i < xs.length; i++) if (labels[i] !== labels[i - 1]) roots.push((xs[i] + xs[i - 1]) / 2); const s = labels[labels.length - 1] ? 1 : -1; return { roots, at: (x) => roots.reduce((p, q) => p * (x - q), s) }; }
