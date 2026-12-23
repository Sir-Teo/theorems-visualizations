// Models for SOC 7.1–7.3. Plain functions without drawing; every random draw comes from a seed.
import { CARDS } from './ch07.data.shared.js';

/** 32-bit generator (mulberry32) and a table of standard normal numbers made from it. */
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function normals(n, seed) { const R = rng(seed), z = new Float64Array(n); for (let i = 0; i < n; i += 2) { const r = Math.sqrt(-2 * Math.log(1 - R())), q = 2 * Math.PI * R(); z[i] = r * Math.cos(q); if (i + 1 < n) z[i + 1] = r * Math.sin(q); } return z; }
/** Error function (Abramowitz & Stegun 7.1.26, error below 2e-7). */
export function erf(x) { const s = Math.sign(x), t = 1 / (1 + 0.3275911 * Math.abs(x)); return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }
export const mean = (x) => { let s = 0; for (const a of x) s += a; return s / x.length; };
/** Middle value of a sorted list. */
export const middle = (x) => { const m = x.length >> 1; return x.length % 2 ? x[m] : (x[m - 1] + x[m]) / 2; };
export const median = (x) => middle(Float64Array.from(x).sort());
/** Average squared distance from the mean: divided by n, not n − 1. */
export const variance = (x) => { const m = mean(x); let s = 0; for (const a of x) s += (a - m) ** 2; return s / x.length; };

/* ── 7.2 The identity ── */
export function split(x, truth) { const m = mean(x), crowd = (m - truth) ** 2, diversity = variance(x); let s = 0; for (const a of x) s += (a - truth) ** 2; return { m, crowd, diversity, average: s / x.length }; }
/** Share of the list strictly closer to the truth than `at` is. */
export function closer(x, truth, at) { const d = Math.abs(at - truth); let k = 0; for (const a of x) if (Math.abs(a - truth) < d - 1e-9) k++; return k; }
/** Ten made-up guesses, all too high, and three ways to make them more diverse; `amount` runs from 0 to 10. */
export const TRUTH10 = 100, TEN = [103, 107, 110, 112, 114, 116, 118, 121, 123, 126], FLIPS = [9, 0, 7, 2, 5, 4, 8, 1, 6, 3];
export function widen(way, amount) {
  const m = mean(TEN);
  if (way === 'stretch') return TEN.map((x) => m + (x - m) * (1 + amount / 5));
  if (way === 'wild') return TEN.map((x, i) => (i === 9 ? x + 6 * amount : x));
  const turned = new Set(FLIPS.slice(0, Math.round(amount))); return TEN.map((x, i) => (turned.has(i) ? 2 * TRUTH10 - x : x));
}

/* ── 7.1 Groups drawn from the cards ── */
export const CROWD = { n: CARDS.length, mean: mean(CARDS), median: middle(CARDS), sd: Math.sqrt(variance(CARDS)) };
export const SIZES = [1, 3, 5, 9, 15, 25, 51, 101, 201, 401, 787]; // odd, so that a group has one middle card
/** `groups` groups of n cards drawn with replacement: the mean and the median of each. */
export function drawGroups(n, groups, seed) {
  const R = rng(seed), N = CARDS.length, hits = new Uint16Array(N), means = new Float64Array(groups), medians = new Float64Array(groups), half = (n + 1) / 2;
  for (let g = 0; g < groups; g++) { hits.fill(0); let s = 0; for (let i = 0; i < n; i++) { const k = (R() * N) | 0; hits[k]++; s += CARDS[k]; } let c = 0, k = -1; while (c < half) c += hits[++k]; means[g] = s / n; medians[g] = CARDS[k]; }
  return { means, medians };
}
const logFact = (() => { const f = new Float64Array(800); for (let i = 1; i < 800; i++) f[i] = f[i - 1] + Math.log(i); return f; })();
/** Root-mean-square miss of the mean and of the median of n cards (n odd), exact for drawing with replacement. */
export function typicalMiss(n, truth) {
  const N = CARDS.length, half = (n + 1) / 2; let last = 0, s = 0;
  for (let i = 0; i < N; i++) { // chance that at least half of the group lies at or below card i
    if (i + 1 < N && CARDS[i + 1] === CARDS[i]) continue; const p = (i + 1) / N; let c = 0; if (p === 1) c = 1; else for (let k = half; k <= n; k++) c += Math.exp(logFact[n] - logFact[k] - logFact[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p));
    s += (c - last) * (CARDS[i] - truth) ** 2; last = c;
  }
  return { mean: Math.hypot(CROWD.mean - truth, CROWD.sd / Math.sqrt(n)), median: Math.sqrt(s) };
}
export const rms = (x, truth) => { let s = 0; for (const a of x) s += (a - truth) ** 2; return Math.sqrt(s / x.length); };
/** Sampling error of the mean of a crowd as large as Galton's, in lb. */
export const LUCK = CROWD.sd / Math.sqrt(CROWD.n);
/** Chance that such a mean lies within `reach` lb of the truth if all share an error of typical size `shared` lb. */
export const hitChance = (reach, shared) => erf(reach / Math.hypot(shared, LUCK) / Math.SQRT2);

/* ── 7.3 (a) Twelve people, five rounds. Estimates are divided by the truth, so the truth is 1.
 * In each round everybody moves the share `give` of the way to the arithmetic mean of the group, as shown in the "average" condition of Lorenz et al.
 * How people move is our assumption, not a measurement. ── */
export const TEAM = 12, ROUNDS = 5, TEAMS = 400;
const noise12 = normals(TEAM * TEAMS, 11);
/** Per group and round: mean and variance of the logs, mean and variance of the raw numbers, and the bracketing number, for a crowd whose log mean is 0. */
export function rounds(spread, give) {
  const K = TEAMS * ROUNDS, out = { logMean: new Float64Array(K), logVar: new Float64Array(K), rawMean: new Float64Array(K), rawVar: new Float64Array(K) }, x = new Float64Array(TEAM);
  for (let g = 0; g < TEAMS; g++) {
    for (let i = 0; i < TEAM; i++) x[i] = Math.exp(spread * noise12[g * TEAM + i]);
    for (let t = 0; t < ROUNDS; t++) {
      let a = 0, b = 0, c = 0, d = 0; for (let i = 0; i < TEAM; i++) { const l = Math.log(x[i]); a += l; b += l * l; c += x[i]; d += x[i] * x[i]; }
      a /= TEAM; c /= TEAM; const k = g * ROUNDS + t; out.logMean[k] = a; out.logVar[k] = Math.max(0, b / TEAM - a * a); out.rawMean[k] = c; out.rawVar[k] = Math.max(0, d / TEAM - c * c);
      for (let i = 0; i < TEAM; i++) x[i] += give * (c - x[i]);
    }
  }
  return out;
}
/** First guesses in the six questions of Lorenz et al. 2011, Table 1: truth, arithmetic mean, geometric mean. */
export const SIX = [[184, 2644, 132], [734, 1959, 338], [10067, 26773, 8178], [198, 838, 174], [639, 1017, 285], [9272, 135051, 6039]];
/** Spread on logs that the two means imply if the guesses are lognormal. */
export const impliedSpread = ([, arithmetic, geometric]) => Math.sqrt(2 * Math.log(arithmetic / geometric));
/** Averages over all groups in round t when the crowd starts with log mean `bias`: collective error and diversity, on logs or on raw numbers. */
export function scores(R, bias, t, logs) { let e = 0, d = 0; const f = Math.exp(bias); for (let g = 0; g < TEAMS; g++) { const k = g * ROUNDS + t; if (logs) { e += (bias + R.logMean[k]) ** 2; d += R.logVar[k]; } else { e += (f * R.rawMean[k] - 1) ** 2; d += f * f * R.rawVar[k]; } } return { error: e / TEAMS, diversity: d / TEAMS }; }
/** The starting bias (log) below which the average helps on logs: error after = error before. */
export function turning(R) { let a = 0, b = 0; for (let g = 0; g < TEAMS; g++) { const u = R.logMean[g * ROUNDS], w = R.logMean[g * ROUNDS + ROUNDS - 1]; a += w * w - u * u; b += w - u; } return b < 1e-12 ? null : { bias: -a / (2 * b), shift: b / TEAMS }; }
/** The twelve paths of one group, rounds × people. */
export function paths(g, bias, spread, give) { let x = Array.from({ length: TEAM }, (_, i) => Math.exp(bias + spread * noise12[g * TEAM + i])); const out = [x]; for (let t = 1; t < ROUNDS; t++) { const m = mean(x); x = x.map((a) => a + give * (m - a)); out.push(x); } return out; }
/** Bracketing number of Lorenz et al.: 6 if the truth lies between the two middle values of 12, 0 if outside all of them. */
export function bracket(x) { let below = 0, equal = 0; for (const a of x) { if (Math.abs(a - 1) < 1e-12) equal++; else if (a < 1) below++; } return Math.min(TEAM / 2, below + equal, TEAM - below); }
export function meanBracket(bias, spread, give, t) { let s = 0; const x = new Float64Array(TEAM); for (let g = 0; g < TEAMS; g++) { for (let i = 0; i < TEAM; i++) x[i] = Math.exp(bias + spread * noise12[g * TEAM + i]); const m = mean(x), keep = (1 - give) ** t; for (let i = 0; i < TEAM; i++) x[i] = m + keep * (x[i] - m); s += bracket(x); } return s / TEAMS; }

/* ── 7.3 (b) Forty people in a network, two revisions: R' = a R + (1 − a) × mean of the neighbours (Becker, Brackbill & Centola 2017). ── */
export const NET = 40, NETS = 400;
const noise40 = normals(NET * NETS, 23), luck40 = (() => { const R = rng(29); return Float64Array.from({ length: NET * NETS }, () => R()); })();
/** Own weights: average `own`; `link` = 0 makes them random, 1 gives the firmest place to the most accurate first guess. */
export function network(g, kind, bias, spread, own, link) {
  const first = Array.from({ length: NET }, (_, i) => Math.exp(bias + spread * noise40[g * NET + i])), order = first.map((x, i) => [Math.abs(x - 1), i]).sort((a, b) => a[0] - b[0]), place = new Array(NET); order.forEach(([, i], r) => { place[i] = 1 - r / (NET - 1); });
  const half = 0.8 * Math.min(own, 1 - own), a = first.map((_, i) => own + half * (2 * ((1 - link) * luck40[g * NET + i] + link * place[i]) - 1)); let x = first, y;
  for (let t = 0; t < 2; t++) { let all = 0; for (const q of x) all += q; y = x.map((q, i) => a[i] * q + (1 - a[i]) * (kind === 'ring' ? (x[(i + 1) % NET] + x[(i + 2) % NET] + x[(i + NET - 1) % NET] + x[(i + NET - 2) % NET]) / 4 : i ? x[0] : (all - q) / (NET - 1))); x = y; }
  return { first, last: x, own: a };
}
/** Average absolute misses before and after over all groups; `side` keeps only the groups whose hub pulls the mean toward (1) or away from (−1) the truth. */
export function netScores(kind, bias, spread, own, link) {
  const make = () => ({ groups: 0, before: [0, 0, 0, 0], after: [0, 0, 0, 0] }), all = make(), toward = make(), away = make();
  const four = (x) => { const m = mean(x); let e = 0; for (const a of x) e += Math.abs(a - 1); return [Math.abs(m - 1), Math.abs(median(x) - 1), e / NET, Math.sqrt(variance(x))]; };
  for (let g = 0; g < NETS; g++) { const q = network(g, kind, bias, spread, own, link), b = four(q.first), a = four(q.last), m = mean(q.first), side = (q.first[0] - m) * (1 - m) > 0 ? toward : away; for (const s of [all, side]) { s.groups++; for (let k = 0; k < 4; k++) { s.before[k] += b[k]; s.after[k] += a[k]; } } }
  const change = (s) => (s.groups ? s.before.map((b, k) => 100 * (s.after[k] / b - 1)) : null); return { all: change(all), toward: change(toward), away: change(away), nToward: toward.groups };
}
/** Published changes in percent (Becker et al. 2017, Results): mean, median, individual error, standard deviation. */
export const BECKER = { ring: [-10, -12, -23, -43], toward: [-43, -48], away: [19, 32] };

/* ── 7.3 (c) One loud voice: crowd answer w a₁ + (1 − w) mean, 50 people, truth 1 (Almaatouq et al. 2022). ── */
export const LOUD = 50, TRIALS = 3000, SPREADS = Array.from({ length: 16 }, (_, i) => 0.15 * (i + 1));
const noise50 = normals(LOUD * TRIALS, 37);
/** For log mean 0: the loud person's first guess and the group's mean in every trial. */
export function loudSample(spread) { const one = new Float64Array(TRIALS), avg = new Float64Array(TRIALS); for (let j = 0; j < TRIALS; j++) { let s = 0; for (let i = 0; i < LOUD; i++) s += Math.exp(spread * noise50[j * LOUD + i]); one[j] = Math.exp(spread * noise50[j * LOUD]); avg[j] = s / LOUD; } return { one, avg }; }
/** Share of trials in which the loud voice brings the answer closer to the truth. */
export function loudWins(S, bias, w) { const f = Math.exp(bias); let k = 0; for (let j = 0; j < TRIALS; j++) if (Math.abs(f * (w * S.one[j] + (1 - w) * S.avg[j]) - 1) < Math.abs(f * S.avg[j] - 1)) k++; return k / TRIALS; }
/** Median absolute miss of the crowd's answer over the trials. */
export function loudMedian(S, bias, w) { const f = Math.exp(bias), d = new Float64Array(TRIALS); for (let j = 0; j < TRIALS; j++) d[j] = Math.abs(f * (w * S.one[j] + (1 - w) * S.avg[j]) - 1); return middle(d.sort()); }
/** Exact root-mean-square miss of the crowd's answer for lognormal guesses. */
export function loudMiss(spread, bias, w) { const m = Math.exp(bias + spread ** 2 / 2), v = m * m * (Math.exp(spread ** 2) - 1); return Math.hypot(m - 1, Math.sqrt(v * (w * w + (2 * w * (1 - w)) / LOUD + (1 - w) ** 2 / LOUD))); }
