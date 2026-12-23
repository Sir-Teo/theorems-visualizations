// Models for EPI 8.6 (cluster and crossover trials) and 8.7 (planned looks and stopping rules). Pure functions, no drawing.
import { betaI, erfc, lgamma, rng } from '../../assets/js/viz/math.js';

export const Z = 1.959963984540054, sum = (xs) => { let s = 0; for (const x of xs) s += x; return s; }, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), upper = (z) => 0.5 * erfc(z / Math.SQRT2), twoSided = (z) => 2 * upper(Math.abs(z));
/** Root of an increasing function by halving. */
export const solveUp = (f, lo, hi, n = 60) => { for (let i = 0; i < n; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
/** z with P(N > z) = p. */
export const zAbove = (p) => solveUp((z) => p - upper(z), -10, 40, 70);
export const tTwoSided = (t, df) => (Number.isFinite(t) ? betaI(df / 2, 0.5, df / (df + t * t)) : 0);
const tLimits = new Map();
/** Two-sided 5% limit of Student's t. */
export const tLimit = (df) => { if (!tLimits.has(df)) tLimits.set(df, solveUp((t) => 0.05 - tTwoSided(t, df), 0, 40, 50)); return tLimits.get(df); };

/* ── 8.6: villages ── */
export const designEffect = (m, icc) => 1 + (m - 1) * icc;
/** Independent people that m people of one village are worth; never more than 1/icc. */
export const worth = (m, icc) => m / designEffect(m, icc);
/** Chance that a z-test which counts people singly calls a true null significant: equal villages, normal village averages, known variance. */
export const naiveAlarm = (m, icc) => 2 * upper(Z / Math.sqrt(designEffect(m, icc)));
/** Ill people in one village of m. Village risks follow a beta curve with mean p, chosen so that two neighbours correlate by exactly icc. */
export function villagePmf(m, p, icc) {
  const q = new Float64Array(m + 1), choose = (x) => lgamma(m + 1) - lgamma(x + 1) - lgamma(m - x + 1);
  if (icc < 1e-9) { for (let x = 0; x <= m; x++) q[x] = Math.exp(choose(x) + x * Math.log(p) + (m - x) * Math.log(1 - p)); return q; }
  const a = p * (1 - icc) / icc, b = (1 - p) * (1 - icc) / icc, c = lgamma(a + b) - lgamma(a) - lgamma(b) - lgamma(m + a + b);
  for (let x = 0; x <= m; x++) q[x] = Math.exp(choose(x) + lgamma(x + a) + lgamma(m - x + b) + c); return q;
}
const convolve = (f, g) => { const h = new Float64Array(f.length + g.length - 1); for (let i = 0; i < f.length; i++) { const x = f[i]; if (x > 0) for (let j = 0; j < g.length; j++) h[i + j] += x * g[j]; } return h; };
/** Exact distribution of the difference in ill people between two groups of k villages, index shifted by k m. */
export function differencePmf(k, m, p, icc) {
  const one = villagePmf(m, p, icc); let arm = one; for (let i = 1; i < k; i++) arm = convolve(arm, one);
  return convolve(arm, Float64Array.from(arm).reverse());
}
/** Limit for the difference in risk when k m people a side are taken as independent and the risk p is known. */
export const singleLimit = (k, m, p) => Z * Math.sqrt((2 * p * (1 - p)) / (k * m));
/** Exact share of trials without any effect whose difference passes that limit. */
export function exactAlarm(k, m, p, icc) { const d = differencePmf(k, m, p, icc), n = k * m, lim = singleLimit(k, m, p) * n; let s = 0; for (let i = 0; i < d.length; i++) if (Math.abs(i - n) > lim) s += d[i]; return s; }
/** t for village averages: groups are lists of k values. All averages equal inside both groups: 0 if the groups agree, else infinite. */
export function villageT(a, b) {
  const k = a.length, A = sum(a) / k, B = sum(b) / k; let v = 0; for (const x of a) v += (x - A) ** 2; for (const x of b) v += (x - B) ** 2;
  const se = Math.sqrt((2 * v) / (2 * k - 2) / k); return se > 1e-12 ? (A - B) / se : Math.abs(A - B) < 1e-12 ? 0 : Infinity;
}
const SIMS = 8000; let draws = null;
const uniforms = () => { if (!draws) { const r = rng(8606); draws = Float64Array.from({ length: SIMS * 24 }, () => r()); } return draws; };
/** Simulated trials without effect: how often village averages differ "significantly" at 1.96 and at the t limit. */
export function averageAlarms(k, m, p, icc) {
  const q = villagePmf(m, p, icc), F = new Float64Array(m + 1), U = uniforms(), lim = tLimit(2 * k - 2); let c = 0; for (let x = 0; x <= m; x++) F[x] = c += q[x]; F[m] = 2;
  const start = new Uint16Array(257); for (let i = 0, x = 0; i <= 256; i++) { while (F[x] < i / 256) x++; start[i] = x; }
  const draw = (u) => { let x = start[(u * 256) | 0]; while (F[x] < u) x++; return x; }; let z = 0, t = 0;
  for (let s = 0, o = 0; s < SIMS; s++, o += 24) {
    let a = 0, b = 0, aa = 0, bb = 0; for (let j = 0; j < k; j++) { const x = draw(U[o + j]), y = draw(U[o + 12 + j]); a += x; b += y; aa += x * x; bb += y * y; }
    const v = k * (aa + bb) - a * a - b * b, d = Math.abs(a - b), T = d === 0 ? 0 : v <= 0 ? Infinity : (d * Math.sqrt(k - 1)) / Math.sqrt(v); if (T > Z) z++; if (T > lim) t++;
  }
  return { z: z / SIMS, t: t / SIMS, n: SIMS };
}
/** Ill people in the 2k villages of one simulated trial; the same trial number keeps its luck when the sliders move. */
export function oneTrial(seed, k, m, p, icc) { const r = rng(1000 + seed), u = Array.from({ length: 24 }, () => r()), q = villagePmf(m, p, icc), draw = (x) => { let c = 0; for (let i = 0; i < m; i++) { c += q[i]; if (x < c) return i; } return m; }; return [0, 12].map((o) => Array.from({ length: k }, (_, j) => draw(u[o + j]))); }
/** Power of the t-test on village averages: k villages a side, m people each, true difference d in standard deviations of single people. */
export function villagePower(k, m, icc, d) {
  const df = 2 * k - 2, c = tLimit(df), shift = d * Math.sqrt((k * worth(m, icc)) / 2), w = 8 / Math.sqrt(2 * df), a = Math.max(0, 1 - w), b = 1 + w, n = 96, h = (b - a) / n, l0 = Math.LN2 + (df / 2) * Math.log(df / 2) - lgamma(df / 2);
  let s = 0; for (let i = 0; i <= n; i++) { const x = a + i * h; if (x <= 0) { continue; } const f = Math.exp(l0 + (df - 1) * Math.log(x) - (df * x * x) / 2); s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * f * (upper(c * x - shift) + upper(c * x + shift)); }
  return (s * h) / 3;
}
/** Fewest villages a side for this power (at least 2). */
export function villagesNeeded(m, icc, d, power = 0.8) { const z = Z + zAbove(1 - power); let k = Math.max(2, Math.floor((2 * z * z) / (d * d * worth(m, icc))) - 1); while (villagePower(k, m, icc, d) < power) k++; while (k > 2 && villagePower(k - 1, m, icc, d) >= power) k--; return k; }
/** The same with villages of endless size: only the differences between villages are left. */
export const villagesFloor = (icc, d) => villagesNeeded(1e12, icc, d);
/** Risk ratio with 95% limits, variance of its logarithm multiplied by `design`. */
export function riskRatio([a, c], [n, m], design = 1) { const rr = a / n / (c / m), se = Math.sqrt(design * (1 / a - 1 / n + 1 / c - 1 / m)); return { rr, se, lo: rr * Math.exp(-Z * se), hi: rr * Math.exp(Z * se) }; }

/* ── 8.6: crossover. Outcome in standard deviations of single measurements; n people in each order; within-person correlation r ── */
export const PERIOD = 4;
/** Effect of a drug taken from `from` to `from + PERIOD` at time t: it builds up and fades with one half-life; 1 at the end of the period. */
export const drugAt = (t, from, half) => { const k = Math.LN2 / half, full = -Math.expm1(-k * PERIOD); return t <= from ? 0 : t <= from + PERIOD ? -Math.expm1(-k * (t - from)) / full : Math.exp(-k * (t - from - PERIOD)); };
/** Share of the effect still there at the end of the second period. */
export const leftOver = (wash, half) => 2 ** (-(wash + PERIOD) / half);
/** Mean and standard error of the two estimates from 2n people: each person against himself or herself, and first period only. */
export const crossover = (n, r, tau, carry) => ({ paired: { mean: tau - carry / 2, se: Math.sqrt((1 - r) / n) }, first: { mean: tau, se: Math.sqrt(2 / n) } });
export const saving = (r) => 2 / (1 - r);
const G = 160;
/** Chances that each analysis rejects "no effect in the period of treatment", known variance: exact, by one integral over the carry-over test. */
export function twoStage(n, r, tau, carry, limit = zAbove(0.05)) {
  const mc = (carry * Math.sqrt(n)) / (2 * Math.sqrt(1 + r)), md = (tau - carry / 2) / Math.sqrt((1 - r) / n), a = Math.sqrt((1 + r) / 2), b = Math.sqrt((1 - r) / 2), m1 = tau / Math.sqrt(2 / n);
  const out = (z) => upper(Z - z) + upper(Z + z), part = (lo, hi) => { const h = (hi - lo) / G; let s = 0; for (let i = 0; i <= G; i++) { const x = lo + i * h, mean = m1 + a * (x - mc); s += (i === 0 || i === G ? 1 : i % 2 ? 4 : 2) * phi(x - mc) * (upper((Z - mean) / b) + upper((Z + mean) / b)); } return (s * h) / 3; };
  const hiEnd = Math.max(limit, mc + 9), loEnd = Math.min(-limit, mc - 9), found = upper(limit - mc) + upper(limit + mc), viaFirst = part(limit, hiEnd) + part(loEnd, -limit), paired = out(md);
  return { two: viaFirst + (1 - found) * paired, paired, first: out(m1), found, firstIfFound: viaFirst / found };
}
/** One trial as a pair of test results, from two independent standard normal numbers. */
export function trialPoint(e1, e2, n, r, tau, carry) { const z = (carry * Math.sqrt(n)) / (2 * Math.sqrt(1 + r)) + e1, d = (tau - carry / 2) / Math.sqrt((1 - r) / n) + e2, a = Math.sqrt((1 + r) / 2), b = Math.sqrt((1 - r) / 2); return { carry: z, paired: d, first: a * z + b * d }; }

/* ── 8.7: a trial of N = 500 people, two equal groups, known variance. Z(t) at the share t of all people; S = Z sqrt(t) is a walk with drift eta ── */
export const PEOPLE = 500;
/** Drift: the mean of Z at the end, for a true difference d in standard deviations. */
export const driftOf = (d) => (d * Math.sqrt(PEOPLE)) / 2;
/** Estimated difference (in standard deviations) that belongs to Z at the share t. */
export const estimateOf = (z, t) => (2 * z) / Math.sqrt(PEOPLE * t);
const rules = new Map();
/** Gauss-Legendre points and weights on [-1, 1]. */
export function gauss(n) {
  if (rules.has(n)) return rules.get(n); const x = new Float64Array(n), w = new Float64Array(n);
  for (let i = 0; i < n; i++) { let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5)), d = 1; for (let it = 0; it < 50; it++) { let p = 1, q = 0; for (let j = 1; j <= n; j++) { const s = q; q = p; p = ((2 * j - 1) * z * q - (j - 1) * s) / j; } d = (n * (z * p - q)) / (z * z - 1); const step = p / d; z -= step; if (Math.abs(step) < 1e-15) break; } x[i] = z; w[i] = 2 / ((1 - z * z) * d * d); }
  const r = { x, w }; rules.set(n, r); return r;
}
/** The walk that has not yet crossed: weights on a grid. `advance` moves it to a look and cuts off what lies beyond the limit there. */
const START = { t: 0, s: Float64Array.of(0), w: Float64Array.of(1) };
function leave(state, t, z, eta) { const dt = t - state.t, sd = Math.sqrt(dt), b = z * Math.sqrt(t); let up = 0, down = 0, eUp = 0, eDown = 0; for (let i = 0; i < state.s.length; i++) { const m = state.s[i] + eta * dt, a = (b - m) / sd, c = (b + m) / sd, pa = upper(a), pc = upper(c); up += state.w[i] * pa; down += state.w[i] * pc; eUp += state.w[i] * (m * pa + sd * phi(a)); eDown += state.w[i] * (m * pc - sd * phi(c)); } return { up, down, eUp: eUp / t, eDown: eDown / t }; }
function advance(state, t, z, eta, n) {
  const dt = t - state.t, sd = Math.sqrt(dt), b = z * Math.sqrt(t), g = gauss(n), lo = Math.max(-b, eta * t - 8 * Math.sqrt(t)), hi = Math.min(b, eta * t + 8 * Math.sqrt(t)), s = new Float64Array(n), w = new Float64Array(n), c = 1 / (sd * Math.sqrt(2 * Math.PI)), h = -0.5 / dt, L = state.s.length;
  for (let j = 0; j < n; j++) { const x = (lo + hi) / 2 + ((hi - lo) / 2) * g.x[j]; let f = 0; for (let i = 0; i < L; i++) { const e = x - state.s[i] - eta * dt; f += state.w[i] * Math.exp(h * e * e); } s[j] = x; w[j] = f * c * g.w[j] * (hi - lo) / 2; }
  return { t, s, w };
}
/** Exact running of a plan: limits z[k] for |Z| at the shares t[k], drift eta. Chances of crossing up or down at each look and the mean estimate (as a multiple of the drift unit) there. */
export function runPlan(t, z, eta = 0, n = 96) {
  let state = START; const up = [], down = [], eUp = [], eDown = []; t.forEach((q, k) => { const o = leave(state, q, z[k], eta); up.push(o.up); down.push(o.down); eUp.push(o.eUp); eDown.push(o.eDown); state = advance(state, q, z[k], eta, n); });
  const stay = sum(state.w); let end = 0; for (let i = 0; i < state.s.length; i++) end += state.w[i] * state.s[i]; const all = up.map((x, k) => x + down[k]);
  return { up, down, all, crossed: sum(all), stay, eUp, eDown, eStay: end / t.at(-1), looks: sum(all.map((x, k) => x * (k + 1))) + stay * t.length };
}
export const evenly = (k) => Array.from({ length: k }, (_, i) => (i + 1) / k);
const SHAPES = { single: () => Z, pocock: (c) => c, obf: (c, t) => c / Math.sqrt(t), peto: (c, t, last) => (last ? Z : 3) }, constants = new Map();
/** The constant that gives 5% false alarms with k evenly spaced looks. */
export function constant(rule, k) {
  if (rule === 'single' || rule === 'peto') return Z; const key = rule + k; if (constants.has(key)) return constants.get(key); const t = evenly(k), f = (c) => runPlan(t, t.map((q) => SHAPES[rule](c, q)), 0, 64).crossed - 0.05;
  let a = Z, b = rule === 'obf' ? 2.1 : 2.6, fa = f(a), fb = f(b); for (let i = 0; i < 12 && Math.abs(fb) > 1e-10 && fa !== fb; i++) { const c = b - (fb * (b - a)) / (fb - fa); a = b; fa = fb; b = c; fb = f(c); } constants.set(key, b); return b;
}
/** Limits of a rule built for k even looks, read at the shares t. */
export const limits = (rule, k, t = evenly(k)) => { const c = constant(rule, k); return t.map((q, i) => SHAPES[rule](c, q, i === t.length - 1)); };
const Q4 = 2.241402727604947; // z(0.9875)
/** Share of all trials without effect that may have been stopped by the share t (both sides together, 2.5% planned on each side). */
export const SPEND = { obf: (t) => (t <= 0 ? 0 : 4 * upper(Q4 / Math.sqrt(t))), pocock: (t) => 0.05 * Math.log(1 + (Math.E - 1) * t) };
/** Limits that spend the 5% by this plan, whatever the times of the looks. */
export function spendLimits(kind, t, n = 96) { let state = START, spent = 0; const z = []; t.forEach((q, k) => { const want = SPEND[kind](q) - spent, c = solveUp((x) => { const o = leave(state, q, x, 0); return want - o.up - o.down; }, 0, 12, 44); z.push(c); spent = SPEND[kind](q); if (k < t.length - 1) state = advance(state, q, c, 0, n); }); return z; }
/** Times of k looks, moved early (power above 1) or late (below 1); the last is always at the end. */
export const lookTimes = (k, power) => Array.from({ length: k }, (_, i) => ((i + 1) / k) ** power);
/** Simulated trials without effect, as standard walks with 100 steps of 5 people; a drift is added when read. */
export const STEPS = 100; const many = new Map();
export function walks(count, seed = 87) { const key = `${count}|${seed}`; if (!many.has(key)) { const r = rng(seed), W = new Float32Array(count * STEPS); for (let i = 0; i < count; i++) { let s = 0; for (let j = 0; j < STEPS; j++) { s += r.normal() / Math.sqrt(STEPS); W[i * STEPS + j] = s; } } many.set(key, W); } return many.get(key); }
/** First look at which walk i crosses: { look, z }, look = 0 if it never does (z is then the last value). */
export function firstCross(W, i, t, z, eta) { let v = 0; for (let k = 0; k < t.length; k++) { const j = Math.round(t[k] * STEPS); v = (W[i * STEPS + j - 1] + eta * t[k]) / Math.sqrt(t[k]); if (Math.abs(v) > z[k]) return { look: k + 1, z: v }; } return { look: 0, z: v }; }
/** A plan seen through its estimates, as multiples of the truth: at each look in favour, all early stops in favour, trials that ran to the end, and all. `wrong`: share stopped early on the wrong side. */
export function exaggeration(t, z, eta, n = 96) {
  const P = runPlan(t, z, eta, n), K = t.length, at = P.up.map((p, k) => ({ p, ratio: p > 0 ? P.eUp[k] / p / eta : NaN })), early = sum(P.up.slice(0, K - 1)), eEarly = sum(P.eUp.slice(0, K - 1)), all = (sum(P.eUp) + sum(P.eDown) + P.eStay) / eta, wrong = sum(P.down.slice(0, K - 1)), end = 1 - early - wrong, rest = (P.eUp[K - 1] + P.eDown[K - 1] + P.eStay) / end / eta;
  return { at, early, earlyRatio: early > 0 ? eEarly / early / eta : NaN, all, wrong, end, rest, power: sum(P.up), looks: P.looks };
}
