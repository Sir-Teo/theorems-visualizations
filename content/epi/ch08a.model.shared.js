// Models for EPI 8.2 (blinding), 8.4 (Lind), 8.5 (streptomycin: effect and allocation) and 8.12 (re-allotting the 107). Pure functions, no drawing. All people in the simulations are invented.
import { Phi, logChoose, luck, quantile } from './ch07a.model.shared.js';
export { Phi, luck, quantile };
export const Z = 1.959963984540054, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sum = (xs) => xs.reduce((s, x) => s + x, 0);
export const phi = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
/** Repeatable standard normal number k of series `seed` (Box and Muller). */
export const gauss = (seed, k) => Math.sqrt(-2 * Math.log(luck(seed, 2 * k) + 1e-10)) * Math.cos(2 * Math.PI * luck(seed, 2 * k + 1));

/* ── 8.2: two assessors, one trial ── */
/** Spread of an assessor's own error, in standard deviations between patients. Chosen so that two fair assessors agree on 78% of patients, the median of the 12 trials that reported it. */
export const NOISE = 0.55; const S = Math.hypot(1, NOISE);
/** Agreement of two assessors without a lean, when half of the patients are above the line: 1/2 + asin(rho)/pi. */
export const agreement = () => 0.5 + Math.asin(1 / (S * S)) / Math.PI;
/** The line between "improved" and "not improved": 60% of untreated patients are rated not improved. */
export const LINE = -0.2533471031 * S;
/** Long-run share rated "not improved" when the mean state is shifted by m and the rating by r. */
export const notImproved = (m) => Phi((m - LINE) / S);
export const oddsRatio = (p1, p0) => (p1 / (1 - p1)) / (p0 / (1 - p0));
/** Long-run odds ratios of "not improved". drug: what the drug does; care: what patients and carers do because they know; lean: what an assessor who knows does. Half of care and of lean falls on each arm. */
export function longRun(drug, care, lean) {
  const or = (c, l) => oddsRatio(notImproved(-drug - (c + l) / 2), notImproved((c + l) / 2));
  return { drug: or(0, 0), blind: or(care, 0), open: or(care, lean) };
}
/** One simulated trial with n people in each arm: arrays per arm (0 untreated, 1 treated), worst state first. `turned`: ratings that only the lean changed. */
export function ratedTrial(seed, n, drug, care, lean) {
  const arms = [0, 1].map((a) => Array.from({ length: n }, (_, i) => { const k = a * n + i, side = a ? -0.5 : 0.5, z = gauss(seed, 3 * k), x = z - a * drug + side * care, e1 = NOISE * gauss(seed, 3 * k + 1), e2 = NOISE * gauss(seed, 3 * k + 2); const blind = x + e1 > LINE, fair = x + e2 > LINE, open = x + e2 + side * lean > LINE; return { z, x, blind, open, turned: fair !== open }; }).sort((p, q) => q.x - p.x));
  const count = (k) => arms.map((arm) => arm.filter((p) => p[k]).length), all = arms.flat();
  return { arms, n, blind: count('blind'), open: count('open'), turned: all.filter((p) => p.turned).length, agree: all.filter((p) => p.blind === p.open).length / (2 * n) };
}
/** Odds ratio of treated against untreated with 95% limits by the log method; half a person is added to every cell when one is empty. */
export function orInterval([x0, x1], n) { const h = [x0, x1, n - x0, n - x1].some((x) => x === 0) ? 0.5 : 0, a = x1 + h, b = n - x1 + h, c = x0 + h, d = n - x0 + h, l = Math.log((a * d) / (b * c)), se = Math.sqrt(1 / a + 1 / b + 1 / c + 1 / d); return { est: Math.exp(l), lo: Math.exp(l - Z * se), hi: Math.exp(l + Z * se) }; }

/* ── 8.2: response is not effect ── */
/** Symptom scores: usual level N(LEVEL, LSD^2), a first reading with day-to-day swing sd; only readings of `gate` or more are enrolled. Mean fall from the first to an independent later reading. */
export const LEVEL = 55, LSD = 10;
export const fallBack = (gate, sd) => { const t = Math.hypot(LSD, sd), z = (gate - LEVEL) / t; return ((sd * sd) / t) * (phi(z) / (1 - Phi(z))); };
/** The first `n` enrolled people of a series: [first reading, usual level, swing on the later day]. */
export function enrolled(seed, n, gate, sd) { const out = []; for (let k = 0; out.length < n && k < 20000; k++) { const m = LEVEL + LSD * gauss(seed, 3 * k), x = m + sd * gauss(seed, 3 * k + 1); if (x >= gate) out.push([x, m, sd * gauss(seed, 3 * k + 2)]); } return out; }

/* ── 8.4: twelve men, six pairs ── */
const choose = (n, k) => (k < 0 || k > n ? 0 : Math.round(Math.exp(logChoose(n, k))));
/** 12 men in 6 pairs at random, k of them "much better": chance that both men of one named pair are among them, and that both men of some pair are. Whole numbers, exact. */
export function pairChance(k) { const all = choose(12, k); let any = 0; for (let j = 1; j <= 6; j++) any += (j % 2 ? 1 : -1) * choose(6, j) * choose(12 - 2 * j, k - 2 * j); return { all, named: choose(10, k - 2) / all, any: any / all, namedWays: choose(10, k - 2), anyWays: any }; }
/** Random deal number d: the pair (0 to 5) of each man. */
export function deal(seed, d) { const seats = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]; for (let i = 11; i > 0; i--) { const j = Math.floor(luck(seed + d * 13, i) * (i + 1)); [seats[i], seats[j]] = [seats[j], seats[i]]; } return seats; }
/** Men 0 to k-1 are the better ones. Which pairs are entirely better? */
export const wholePairs = (seats, k) => { const n = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < k; i++) n[seats[i]]++; return n.map((x) => x === 2); };
/** Lower 95% limit (Clopper and Pearson) of a recovery share when all n of n recover. */
export const allLimit = (n) => 0.025 ** (1 / n);

/* ── 8.5: intervals for x1 of n1 against x0 of n0, at any confidence ── */
export const wilson = (x, n, z = Z) => { const p = x / n, d = 1 + (z * z) / n, m = (p + (z * z) / (2 * n)) / d, h = (z / d) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [m - h, m + h]; };
export function wald(x1, n1, x0, n0, z = Z) { const a = x1 / n1, b = x0 / n0, h = z * Math.sqrt((a * (1 - a)) / n1 + (b * (1 - b)) / n0); return [a - b - h, a - b + h]; }
export function newcombe(x1, n1, x0, n0, z = Z) { const a = x1 / n1, b = x0 / n0, [l1, u1] = wilson(x1, n1, z), [l0, u0] = wilson(x0, n0, z), d = a - b; return [d - Math.hypot(a - l1, u0 - b), d + Math.hypot(u1 - a, b - l0)]; }
export const agrestiCaffo = (x1, n1, x0, n0, z = Z) => wald(x1 + 1, n1 + 2, x0 + 1, n0 + 2, z);
/** Miettinen and Nurminen: all differences that a score test does not reject; variance at the best fit with that difference, times N/(N-1). */
export function miettinen(x1, n1, x0, n0, z = Z) {
  const N = n1 + n0, d = x1 / n1 - x0 / n0;
  const stat = (D) => { let a = Math.max(0, -D), b = Math.min(1, 1 - D); const slope = (p) => { const q = p + D, g = (x, n, r) => (r <= 0 ? (x ? Infinity : -n) : r >= 1 ? (n - x ? -Infinity : n) : x / r - (n - x) / (1 - r)); return g(x0, n0, p) + g(x1, n1, q); }; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (slope(m) > 0) a = m; else b = m; } const p = (a + b) / 2, q = clamp(p + D, 0, 1), v = ((q * (1 - q)) / n1 + (p * (1 - p)) / n0) * (N / (N - 1)); return v > 0 ? (d - D) / Math.sqrt(v) : Math.abs(d - D) < 1e-12 ? 0 : Infinity * Math.sign(d - D); };
  const edge = (far) => { let a = d, b = far; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (Math.abs(stat(m)) > z) b = m; else a = m; } return (a + b) / 2; };
  return [edge(-1 + 1e-9), edge(1 - 1e-9)];
}
export function ratioInterval(x1, n1, x0, n0, z = Z) { const l = Math.log((x1 / n1) / (x0 / n0)), se = Math.sqrt(1 / x1 - 1 / n1 + 1 / x0 - 1 / n0); return { est: Math.exp(l), lo: Math.exp(l - z * se), hi: Math.exp(l + z * se) }; }

/* ── 8.5: who gets in, when the next allocation is known ── */
/** Severity as seen at the door is N(0, 1); chance of death within six months, whatever the arm: there is NO drug effect here. The intercept makes the mean over all callers 14/52. */
export const STEEP = 1.2, BASE = 14 / 52;
const logistic = (x) => 1 / (1 + Math.exp(-x)), grid = Array.from({ length: 1600 }, (_, i) => -8 + (i + 0.5) / 100);
export const INTERCEPT = (() => { let a = -6, b = 2; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (sum(grid.map((x) => (phi(x) * logistic(m + STEEP * x)) / 100)) < BASE) a = m; else b = m; } return (a + b) / 2; })();
export const deathRisk = (x) => logistic(INTERCEPT + STEEP * x);
export const ILL = 2 * sum(grid.filter((x) => x > 0).map((x) => (phi(x) * deathRisk(x)) / 100)), WELL = 2 * BASE - ILL;
/** Long-run risk difference (drug arm minus control) when a share q of callers of the wrong kind is turned away. q > 0: more-ill callers are kept from the drug and less-ill ones from the control arm; q < 0: the reverse. */
export const doorBias = (q) => (-q * (ILL - WELL)) / (2 - Math.abs(q));
const POOL = 420, READY = 235, SIZE = 107; let pool, poolSeed; export const TRIALS = 500;
const fill = (P, k) => { P.x[k] = gauss(P.seed, k); P.u[k] = luck(P.seed + 7, k); P.dies[k] = luck(P.seed + 13, k) < deathRisk(P.x[k]) ? 1 : 0; P.coin[k] = luck(P.seed + 11, k) < 0.5 ? 1 : 0; };
/** Callers of all trials: severity, chance to be turned away, fate, next random place. The last ones of each trial are hardly ever needed and are drawn on demand. */
function callers(seed) { if (seed !== poolSeed) { const n = TRIALS * POOL; pool ??= { x: new Float32Array(n), u: new Float32Array(n), dies: new Uint8Array(n), coin: new Uint8Array(n) }; pool.seed = seed; pool.x.fill(NaN); for (let t = 0; t < TRIALS; t++) for (let i = 0; i < READY; i++) fill(pool, t * POOL + i); poolSeed = seed; } return pool; }
/** Is this caller turned away, given the arm that waits (1 drug, 0 control)? */
const refused = (x, u, arm, q) => q !== 0 && (arm === (q > 0 ? 1 : 0) ? x > 0 : x < 0) && u < Math.abs(q);
/** Fill one trial of 107. how: 'alternate' | 'open' (random list anybody can read) | 'sealed'. Turned-away callers use up no place on the list. */
function admit(P, t, how, q, log) {
  const lean = how === 'sealed' ? 0 : q, n = [0, 0], dead = [0, 0], ill = [0, 0]; let turned = 0;
  for (let i = 0, slot = 0; i < POOL && slot < SIZE; i++) { const k = t * POOL + i, s = t * POOL + slot; if (Number.isNaN(P.x[k])) fill(P, k); const arm = how === 'alternate' ? 1 - (slot % 2) : P.coin[s], out = refused(P.x[k], P.u[k], arm, lean); log?.push({ x: P.x[k], arm, out }); if (out) { turned++; continue; } n[arm]++; dead[arm] += P.dies[k]; ill[arm] += P.x[k]; slot++; }
  return { n, dead, turned, ill: ill.map((s, a) => s / n[a]), diff: dead[1] / n[1] - dead[0] / n[0] };
}
/** Differences in deaths (drug minus control, in points) of 500 simulated trials without any drug effect, and the first of them caller by caller. */
export function doorTrials(seed, how, q) { const P = callers(seed), log = [], out = new Float64Array(TRIALS); let first; for (let t = 0; t < TRIALS; t++) { const r = admit(P, t, how, q, t ? null : log); if (!t) first = r; out[t] = 100 * r.diff; } return { diffs: out, first, log }; }

/* ── 8.12: re-allotting ── */
/** P(j of the m events fall among the n1), all n = n1 + n0 people dealt at random. */
export const hyper = (j, m, n1, n0) => (j < 0 || j > m || j > n1 || m - j > n0 ? 0 : Math.exp(logChoose(n1, j) + logChoose(n0, m - j) - logChoose(n1 + n0, m)));
/** Exact tail on the side of x, and the two-sided p that adds every split no more likely than the one seen. */
export function splitTest(x, m, n1, n0) { const mean = (m * n1) / (n1 + n0), low = x <= mean, at = hyper(x, m, n1, n0); let one = 0, two = 0; for (let j = 0; j <= m; j++) { const p = hyper(j, m, n1, n0); if (low ? j <= x : j >= x) one += p; if (p <= at * (1 + 1e-7)) two += p; } return { mean, low, one: Math.min(1, one), two: Math.min(1, two) }; }
/** Re-allotment number d: how many of the m events come among the n1 (draws without replacement). With `seats`, also who sits where: people 0 to m-1 have the event. */
export function reallot(seed, d, m, n1, n0, seats) { let left = n1, all = n1 + n0, x = 0; for (let i = 0; i < all; ) { const people = all - i, go = luck(seed + 31 * d, i) * people < left; if (go) { left--; if (i < m) x++; } seats?.push(go ? 1 : 0); i++; if (!seats && i >= m) break; } return x; }
/** Chance that a random patient of arm A did better than a random one of arm B, ties half (Mann and Whitney). Lists run from best to worst. */
export function better(A, B) { let s = 0; A.forEach((a, i) => B.forEach((b, j) => { s += a * b * (i < j ? 1 : i === j ? 0.5 : 0); })); return s / (sum(A) * sum(B)); }
