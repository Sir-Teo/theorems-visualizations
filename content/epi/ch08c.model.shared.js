// Models for EPI 8.8 (fixed-effect pooling), 8.9 (random effects) and 8.11 (the seven trials of the Cochrane logo). Pure functions, no drawing.
// Tables are those of ch07b.model.shared.js, [a, b, c, d]: treated with the event, treated without, control with, control without.
import { Z, mantelHaenszel, sum } from './ch07b.model.shared.js';

/* ── chance ── */
/** Seeded uniform numbers (mulberry32). */
export function rng(seed) { let a = (seed * 2654435761) >>> 0; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; u.normal = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); return u; }
/** Student's t with a whole number of degrees of freedom: P(|T| < t), by the finite sums (Abramowitz & Stegun 26.7.3-4). */
export function tInside(t, df) { const th = Math.atan(t / Math.sqrt(df)), c = Math.cos(th), s = Math.sin(th); let term = 1, S = 1; if (df % 2) { if (df === 1) return (2 * th) / Math.PI; term = c; S = c; for (let k = 3; k <= df - 2; k += 2) { term *= ((k - 1) / k) * c * c; S += term; } return (2 / Math.PI) * (th + s * S); } for (let k = 2; k <= df - 2; k += 2) { term *= ((k - 1) / k) * c * c; S += term; } return s * S; }
const T95 = new Map();
/** 97.5% point of Student's t. */
export function t95(df) { if (!T95.has(df)) { let lo = 0, hi = 20; for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; if (tInside(m, df) < 0.95) lo = m; else hi = m; } T95.set(df, (lo + hi) / 2); } return T95.get(df); }

/* ── one trial ── */
export const table = ([, , d1, n1, d0, n0]) => [d1, n1 - d1, d0, n0 - d0];
/** Log ratio y and its variance v; half a person is added to every cell if one cell is 0. kind: 'or' or 'rr'. */
export function effect(t, kind = 'or') { const h = t.some((x) => x === 0) ? 0.5 : 0, [a, b, c, d] = t.map((x) => x + h); return kind === 'or' ? { y: Math.log((a * d) / (b * c)), v: 1 / a + 1 / b + 1 / c + 1 / d, patched: h > 0 } : { y: Math.log(a / (a + b) / (c / (c + d))), v: 1 / a - 1 / (a + b) + 1 / c - 1 / (c + d), patched: h > 0 }; }
export const ratio = (m, se, q = Z) => ({ m, se, est: Math.exp(m), lo: Math.exp(m - q * se), hi: Math.exp(m + q * se) });

/* ── 8.8 ── */
/** Weighted mean of y with weights v^(-power/2): power 0 = all alike, 2 = inverse variance. The standard error is the true one for these weights. */
export function weighted(y, v, power = 2) { const raw = v.map((x) => x ** (-power / 2)), W = sum(raw), w = raw.map((x) => x / W); return { w, ...ratio(sum(w.map((x, i) => x * y[i])), Math.sqrt(sum(w.map((x, i) => x * x * v[i])))) }; }
/** Peto's one-step odds ratio: events seen minus expected among the treated, over their variance with all margins fixed. */
export function peto(T) { let G = 0, V = 0; for (const [a, b, c, d] of T) { const n = a + b + c + d, m = a + c; if (n < 2) continue; G += a - ((a + b) * m) / n; V += ((a + b) * (c + d) * m * (n - m)) / (n * n * (n - 1)); } return { gap: G, V, ...ratio(G / V, 1 / Math.sqrt(V)) }; }
/** The three recipes for one common odds ratio from the same tables. */
export function threeWays(T) { const e = T.map((t) => effect(t)), mh = mantelHaenszel(T); return { iv: weighted(e.map((x) => x.y), e.map((x) => x.v)), mh: { est: mh.or, lo: mh.lo, hi: mh.hi, m: Math.log(mh.or), se: mh.se }, peto: peto(T) }; }
/** Mantel-Haenszel risk ratio with Greenland-Robins limits. */
export function mhRisk(T) { let R = 0, S = 0, P = 0; for (const [a, b, c, d] of T) { const n1 = a + b, n0 = c + d, n = n1 + n0; R += (a * n0) / n; S += (c * n1) / n; P += (n1 * n0 * (a + c) - a * c * n) / (n * n); } return ratio(Math.log(R / S), Math.sqrt(P / (R * S))); }
/** Risk with treatment, for a risk without and an odds ratio. */
export const riskWith = (p, or) => { const o = (or * p) / (1 - p); return o / (1 + o); };
/** What Peto's recipe tends to in endless trials: expected counts put into the formula. arms: treated per control. */
export function petoLimit(p, or, arms) { const n1 = arms / (1 + arms), n0 = 1 / (1 + arms), a = n1 * riskWith(p, or), m = a + n0 * p; return Math.exp((a - n1 * m) / (n1 * n0 * m * (1 - m))); }
/** Distribution function of a binomial count, long enough that the rest is below 1e-12. */
export function binomTable(n, p) { const out = []; let q = Math.exp(n * Math.log1p(-p)), s = q; if (q === 0) { const mode = Math.floor(n * p), lg = [0]; for (let i = 1; i <= n; i++) lg[i] = lg[i - 1] + Math.log(i); s = 0; for (let k = 0; k <= n; k++) { s += Math.exp(lg[n] - lg[k] - lg[n - k] + k * Math.log(p) + (n - k) * Math.log1p(-p)); out.push(s); if (k > mode && 1 - s < 1e-12) break; } return out; } out.push(s); for (let k = 1; k <= n; k++) { q *= ((n - k + 1) / k) * (p / (1 - p)); s += q; out.push(s); if (1 - s < 1e-12 && k > n * p) break; } return out; }
const draw = (F, u) => { let lo = 0, hi = F.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (F[m] < u) lo = m + 1; else hi = m; } return lo; };
export const SIM = { reps: 400, trials: 20, sizes: [0.4, 0.8, 1.2, 1.6] };
/** The three recipes in one pass, for the simulation: x[i] of n1[i] treated and z[i] of n0[i] controls. Fills out with [log ratio, standard error] by inverse variance, Mantel-Haenszel and Peto. Same formulas as threeWays (tested). */
export function quick(x, n1, z, n0, k, out) {
  let W = 0, S = 0, R = 0, B = 0, PR = 0, mix = 0, QS = 0, G = 0, V = 0;
  for (let i = 0; i < k; i++) { const a = x[i], b = n1[i] - a, c = z[i], d = n0[i] - c, n = n1[i] + n0[i], m = a + c, h = a && b && c && d ? 0 : 0.5, w = 1 / (1 / (a + h) + 1 / (b + h) + 1 / (c + h) + 1 / (d + h)); W += w; S += w * Math.log(((a + h) * (d + h)) / ((b + h) * (c + h))); const r = (a * d) / n, s = (b * c) / n, P = (a + d) / n; R += r; B += s; PR += P * r; mix += P * s + (1 - P) * r; QS += (1 - P) * s; G += a - (n1[i] * m) / n; V += (n1[i] * n0[i] * m * (n - m)) / (n * n * (n - 1)); }
  out[0] = S / W; out[1] = 1 / Math.sqrt(W); out[2] = Math.log(R / B); out[3] = Math.sqrt(PR / (2 * R * R) + mix / (2 * R * B) + QS / (2 * B * B)); out[4] = G / V; out[5] = 1 / Math.sqrt(V); return out;
}
/** 400 invented reviews of 20 trials each, all with the same true odds ratio: what the three recipes make of the same tables. n: mean number of people in a trial. */
export function reviews({ or, risk, arms, n, seed = 1 }) {
  const cls = SIM.sizes.map((s) => { const N = Math.round(n * s), n0 = Math.round(N / (1 + arms)), n1 = N - n0; return { n1, n0, F1: binomTable(n1, riskWith(risk, or)), F0: binomTable(n0, risk) }; }), r = rng(seed), out = { iv: [], mh: [], peto: [] }, fail = { iv: 0, mh: 0, peto: 0 }, x = new Float64Array(SIM.trials), z = new Float64Array(SIM.trials), n1 = new Float64Array(SIM.trials), n0 = new Float64Array(SIM.trials), e = new Float64Array(6), truth = Math.log(or); let events = 0;
  for (let k = 0; k < SIM.reps; k++) { let used = 0; for (let i = 0; i < SIM.trials; i++) { const c = cls[i % 4], a = draw(c.F1, r()), b = draw(c.F0, r()); events += a + b; if (a + b > 0) { x[used] = a; n1[used] = c.n1; z[used] = b; n0[used++] = c.n0; } } quick(x, n1, z, n0, used, e); ['iv', 'mh', 'peto'].forEach((key, j) => { const m = e[2 * j], se = e[2 * j + 1]; if (Number.isFinite(m) && Number.isFinite(se)) out[key].push([m, Math.abs(m - truth) <= Z * se]); else fail[key]++; }); }
  const say = (key) => { const L = out[key]; return { all: L.map((x) => Math.exp(x[0])), mid: L.length ? Math.exp(sum(L.map((x) => x[0])) / L.length) : NaN, cover: L.length ? L.filter((x) => x[1]).length / L.length : NaN, failed: fail[key] }; };
  return { iv: say('iv'), mh: say('mh'), peto: say('peto'), events: events / SIM.reps };
}

/* ── 8.9 ── */
/** Cochran's Q about the inverse-variance mean, I² from it, and the spread tau² by DerSimonian-Laird. */
export function spread(y, v) { const k = y.length; let W = 0, W2 = 0, S = 0; for (let i = 0; i < k; i++) { const w = 1 / v[i]; W += w; W2 += w * w; S += w * y[i]; } const m = S / W; let Q = 0; for (let i = 0; i < k; i++) Q += (y[i] - m) ** 2 / v[i]; return { k, Q, df: k - 1, I2: Q > 0 ? Math.max(0, 1 - (k - 1) / Q) : 0, dl: k > 1 ? Math.max(0, (Q - k + 1) / (W - W2 / W)) : 0 }; }
/** Restricted log-likelihood of tau² (up to a constant). */
export function restricted(y, v, t2) { let W = 0, S = 0, L = 0; for (let i = 0; i < y.length; i++) { const w = 1 / (v[i] + t2); W += w; S += w * y[i]; L += Math.log(w); } const m = S / W; let q = 0; for (let i = 0; i < y.length; i++) q += (y[i] - m) ** 2 / (v[i] + t2); return 0.5 * (L - Math.log(W) - q); }
/** REML estimate of tau²: scan, then golden section. */
export function reml(y, v) { const top = 4 * Math.max(...y.map((x) => Math.abs(x)), 0.1) ** 2, N = 60, at = (i) => top * (i / N) ** 3; let k = 0, best = -Infinity; for (let i = 0; i <= N; i++) { const f = restricted(y, v, at(i)); if (f > best) { best = f; k = i; } } let lo = at(Math.max(0, k - 1)), hi = at(Math.min(N, k + 1)); const G = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 80; i++) { const a = hi - G * (hi - lo), b = lo + G * (hi - lo); if (restricted(y, v, a) >= restricted(y, v, b)) hi = b; else lo = a; } const t = (lo + hi) / 2; return t < 1e-9 ? 0 : t; }
/** Random-effects mean for a given tau²: weights, normal interval, Hartung-Knapp interval (t with k - 1), and the 95% prediction interval with t on k - 1: `predict` with the plain standard error, `predictHk` with that of Hartung and Knapp, so that each contains the interval of the mean it goes with. */
export function random(y, v, t2) { const k = y.length; let W = 0, S = 0; for (let i = 0; i < k; i++) { const w = 1 / (v[i] + t2); W += w; S += w * y[i]; } const m = S / W, se = 1 / Math.sqrt(W); let q = 0; for (let i = 0; i < k; i++) q += (y[i] - m) ** 2 / (v[i] + t2); const hk = k > 1 ? Math.sqrt(q / (k - 1)) : NaN; return { w: v.map((x) => 1 / (x + t2) / W), t2, normal: ratio(m, se), hk: k > 1 ? ratio(m, se * hk, t95(k - 1)) : null, factor: hk, predict: k > 1 ? ratio(m, Math.sqrt(t2 + se * se), t95(k - 1)) : null, predictHk: k > 1 ? ratio(m, Math.sqrt(t2 + (se * hk) ** 2), t95(k - 1)) : null }; }
/** Variance of a log odds ratio in a trial of n people, half in each arm, at a risk of 10% in both. */
export const varianceOf = (n) => (4 / n) * (1 / 0.1 + 1 / 0.9);
/** Fixed standard normal numbers for `draws` invented reviews of up to 30 trials: one for the truth of a trial, one for its chance error. */
export const noise = (seed, draws, most = 30) => { const r = rng(seed), n = draws * most, a = new Float64Array(n), b = new Float64Array(n); for (let i = 0; i < n; i++) { a[i] = r.normal(); b[i] = r.normal(); } return { a, b, draws, most }; };
/** I² of every draw, sorted, for k equal trials with spread tau and error variance s2. */
export function shares(N, k, tau, s2) { const out = new Float64Array(N.draws), s = Math.sqrt(s2); for (let d = 0; d < N.draws; d++) { let S = 0, SS = 0; for (let i = 0; i < k; i++) { const y = tau * N.a[d * N.most + i] + s * N.b[d * N.most + i]; S += y; SS += y * y; } const Q = (SS - (S * S) / k) / s2; out[d] = Q > k - 1 ? 1 - (k - 1) / Q : 0; } return out.sort(); }
/** Standard errors of k trials: all 0.2, or the first ten times as large in people. */
export const errorsOf = (k, big) => Array.from({ length: k }, (_, i) => (big && i === 0 ? 0.04 / 10 : 0.04));
export const METHODS = ['fixed', 'normal', 'hk'];
/** Of the invented reviews (true mean 0): how often each 95% interval misses 0; with `keep`, the first intervals themselves. */
export function misses(N, k, tau, big, keep = 0) {
  const v0 = errorsOf(k, big)[0], v = 0.04, s0 = Math.sqrt(v0), s = Math.sqrt(v), miss = { fixed: 0, normal: 0, hk: 0 }, rows = [], y = new Float64Array(k), q = t95(k - 1), A = 1 / v0 + (k - 1) / v, A2 = 1 / v0 ** 2 + (k - 1) / v ** 2; let zero = 0;
  for (let d = 0; d < N.draws; d++) {
    const at = d * N.most; let rest = 0, squares = 0; for (let i = 0; i < k; i++) { y[i] = tau * N.a[at + i] + (i ? s : s0) * N.b[at + i]; if (i) { rest += y[i]; squares += y[i] * y[i]; } } const about = (m, a, b) => (y[0] - m) ** 2 * a + (squares - 2 * m * rest + (k - 1) * m * m) * b, m0 = (y[0] / v0 + rest / v) / A, Q = about(m0, 1 / v0, 1 / v), t2 = Math.max(0, (Q - k + 1) / (A - A2 / A)); if (t2 === 0) zero++;
    const a = 1 / (v0 + t2), b = 1 / (v + t2), W = a + (k - 1) * b, m = (y[0] * a + rest * b) / W, h0 = Z / Math.sqrt(A), h1 = Z / Math.sqrt(W), h2 = q * Math.sqrt(Math.max(0, about(m, a, b)) / (k - 1) / W); if (Math.abs(m0) > h0) miss.fixed++; if (Math.abs(m) > h1) miss.normal++; if (Math.abs(m) > h2) miss.hk++; if (d < keep) rows.push({ mid: { fixed: m0, normal: m, hk: m }, half: { fixed: h0, normal: h1, hk: h2 } });
  }
  for (const x of METHODS) miss[x] /= N.draws; return { miss, rows, zero: zero / N.draws };
}

/* ── 8.11 ── */
/** For all orders in which k trials can arrive: does the pooled upper limit lie below 1 after the first n? Every order is a chain of subsets, so 2^k pools are enough. */
export function allOrders(T) {
  const k = T.length, below = new Uint8Array(1 << k); for (let m = 1; m < 1 << k; m++) below[m] = mantelHaenszel(T.filter((_, i) => m & (1 << i))).hi < 1 ? 1 : 0;
  const size = (m) => { let c = 0; for (; m; m &= m - 1) c++; return c; }, clear = Array(k + 1).fill(0), groups = Array(k + 1).fill(0); for (let m = 1; m < 1 << k; m++) { groups[size(m)]++; clear[size(m)] += below[m]; }
  // orders by the step after which the limit stays below 1 for good, and orders in which it had been below and came back
  const settled = Array(k + 2).fill(0); let back = 0, total = 0; const walk = (m, n, last, was, ret) => { if (n === k) { total++; settled[below[m] ? last + 1 : k + 1]++; if (ret) back++; return; } for (let i = 0; i < k; i++) if (!(m & (1 << i))) { const q = m | (1 << i); walk(q, n + 1, below[q] ? last : n + 1, was || below[q], ret || (was && !below[q])); } }; walk(0, 0, 0, 0, false);
  return { share: clear.map((c, n) => (n ? c / groups[n] : 0)), settled, back, total };
}
/** Pool published ratios with limits: [estimate, lower, upper]. */
export function poolPublished(R) { const y = R.map((r) => Math.log(r[0])), v = R.map((r) => (Math.log(r[2] / r[1]) / (2 * Z)) ** 2), s = spread(y, v); return { ...weighted(y, v), ...s }; }
