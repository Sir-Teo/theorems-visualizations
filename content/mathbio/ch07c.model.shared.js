// Models for MATHBIO 7.9 (latent period), 7.10 (next-generation matrix) and 7.14 (growth rate and R). Plain functions; days as the unit of time.
import { gammaP, lgamma } from '../../assets/js/viz/math.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
/** Seeded numbers strictly between 0 and 1. */
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296; }; }
const normal = (r) => Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r());
export function poisson(r, m) { if (m > 2000) return Math.max(0, Math.round(m + Math.sqrt(m) * normal(r))); let n = 0; while (m > 20) { m -= 20; n += poisson(r, 20); } if (m <= 0) return n; let p = Math.exp(-m), c = p, k = 0; const u = r(); while (u > c && k < 200) { k++; p *= m / k; c += p; } return n + k; }
/** One draw from a gamma law of shape k >= 1 and mean k (Marsaglia and Tsang). */
export function gammaDraw(r, k) { const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { const x = normal(r), w = 1 + c * x; if (w <= 0) continue; const y = w ** 3; if (Math.log(r()) < 0.5 * x * x + d - d * y + d * Math.log(y)) return d * y; } }

/* ── 7.9 ── */
/** Early growth rate per day: the root r of (1 + rL)(1 + rD) = R0 that is larger than -1/L and -1/D. */
export function growth(R0, L, D) { const b = L + D, d = Math.sqrt(b * b + 4 * L * D * (R0 - 1)); return (2 * (R0 - 1)) / (b + d); }
export const SEED = 1e-4, CUT_DAYS = 30;
/** SEIR in shares of the population. The first cases, a share `seed`, are just infected ('E') or already infectious ('I').
    cut: share of contacts avoided from day `from` for CUT_DAYS days. RK4 with steps of h days; the switches of the cut are met exactly by whole steps. */
export function seir({ R0, L, D, T, h = 0.1, seed = SEED, first = 'E', cut = 0, from = 0 }) {
  const n = Math.round(T / h), S = new Float64Array(n + 1), E = new Float64Array(n + 1), I = new Float64Array(n + 1), g = 1 / D, c = L > 0 ? 1 / L : 0, k0 = Math.round(from / h), k1 = Math.round((from + CUT_DAYS) / h);
  let s = 1 - seed, e = L > 0 && first === 'E' ? seed : 0, i = seed - e;
  for (let k = 0; k <= n; k++) {
    S[k] = s; E[k] = e; I[k] = i; const b = R0 * g * (k >= k0 && k < k1 ? 1 - cut : 1);
    if (L > 0) {
      const a1 = b * s * i, b1 = c * e, c1 = g * i, s2 = s - (h / 2) * a1, e2 = e + (h / 2) * (a1 - b1), i2 = i + (h / 2) * (b1 - c1), a2 = b * s2 * i2, b2 = c * e2, c2 = g * i2, s3 = s - (h / 2) * a2, e3 = e + (h / 2) * (a2 - b2), i3 = i + (h / 2) * (b2 - c2), a3 = b * s3 * i3, b3 = c * e3, c3 = g * i3, s4 = s - h * a3, e4 = e + h * (a3 - b3), i4 = i + h * (b3 - c3), a4 = b * s4 * i4, b4 = c * e4, c4 = g * i4;
      const p = (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4), q = (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4), u = (h / 6) * (c1 + 2 * c2 + 2 * c3 + c4); s -= p; e += p - q; i += q - u;
    } else {
      const a1 = b * s * i, c1 = g * i, s2 = s - (h / 2) * a1, i2 = i + (h / 2) * (a1 - c1), a2 = b * s2 * i2, c2 = g * i2, s3 = s - (h / 2) * a2, i3 = i + (h / 2) * (a2 - c2), a3 = b * s3 * i3, c3 = g * i3, s4 = s - h * a3, i4 = i + h * (a3 - c3), a4 = b * s4 * i4, c4 = g * i4;
      const p = (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4), u = (h / 6) * (c1 + 2 * c2 + 2 * c3 + c4); s -= p; i += p - u;
    }
  }
  return { h, T, n, S, E, I, X: E.map((x, k) => x + I[k]) };
}
export function at(z, a, t) { const x = clamp(t / z.h, 0, z.n), k = Math.min(z.n - 1, Math.floor(x)); return a[k] + (x - k) * (a[k + 1] - a[k]); }
/** Time and height of the highest point (a parabola through three samples). */
export function top(z, a) { let k = 0; for (let j = 1; j <= z.n; j++) if (a[j] > a[k]) k = j; if (k === 0 || k === z.n) return { t: k * z.h, y: a[k] }; const u = a[k - 1], m = a[k], w = a[k + 1], q = u - 2 * m + w, d = q ? (0.5 * (u - w)) / q : 0; return { t: (k + d) * z.h, y: m - 0.25 * (u - w) * d }; }
/** Share infected in the whole epidemic when a share `seed` starts it: the root of 1 - z = (1 - seed) e^{-R0 z}. */
export function finalSize(R0, seed = SEED) { let lo = 0, hi = 1; for (let k = 0; k < 80; k++) { const z = (lo + hi) / 2; if (1 - z - (1 - seed) * Math.exp(-R0 * z) > 0) lo = z; else hi = z; } return (lo + hi) / 2; }
/** Highest share infected (waiting or infectious) from the conserved quantity S + E + I - ln(S)/R0; R0 > 1. */
export const ridge = (R0, seed = SEED) => 1 - (1 + Math.log(R0 * (1 - seed))) / R0;
/** Days until the epidemic is over (fewer than a few in 100,000 still infected), a little generous. */
export function lasts(R0, L, D) { const z = finalSize(R0), a = growth(R0, L, D), b = -growth(R0 * (1 - z), L, D); return Math.log(1 / SEED) / a + Math.log(1 / SEED) / b + 3 * (L + D); }
/** A round end for the time axis. */
export function roundUp(x) { const p = 10 ** Math.floor(Math.log10(x)); for (const q of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (q * p >= x - 1e-9) return q * p; return 10 * p; }
/** Growth rate measured on a run from a very small seed: slope of ln(E + I) while the infected share goes from 1e-8 to 1e-7 (seed 1e-10). */
export function measuredGrowth(R0, L, D) { const r = growth(R0, L, D), T = Math.log(1e4) / r + 5 * (L + D), z = seir({ R0, L, D, T, h: clamp(T / 4000, 0.02, 0.1), seed: 1e-10 }), cross = (y) => { let k = 1; while (k < z.n && z.X[k] < y) k++; const a = Math.log(z.X[k - 1]), b = Math.log(z.X[k]); return z.h * (k - 1 + (Math.log(y) - a) / (b - a)); }; return Math.log(10) / (cross(1e-7) - cross(1e-8)); }
/** Long enough for the epidemic to end, with a cut as well: while contacts are cut the infection can shrink, and it needs time to come back. */
export const runTime = ({ R0, L, D, cut = 0, from = 0 }) => lasts(R0, L, D) + (cut ? Math.max(0, from + CUT_DAYS) + (CUT_DAYS / Math.max(L, D)) / growth(R0, L, D) : 0);
/** Total infected for each latent time in Ls when contacts are cut for a while. */
export function totals({ R0, D, cut, from }, Ls) { return Ls.map((L) => { const z = seir({ R0, L, D, T: runTime({ R0, L, D, cut, from }), h: 0.2, cut, from }); return [L, 1 - z.S[z.n]]; }); }

/* ── 7.10 ── K = [[a, b], [c, d]]: column = the group of the case, row = the group of the people it infects. */
export function radius([[a, b], [c, d]]) { return (a + d) / 2 + Math.sqrt(((a - d) / 2) ** 2 + b * c); }
/** Exact verdict for entries that are whole twentieths: 1, 0 or -1 for R0 above, equal to or below 1. */
export function verdict(K) { const [[a, b], [c, d]] = K.map((r) => r.map((x) => Math.round(20 * x))), m = Math.max(a, d); if (m > 20) return 1; const q = (20 - a) * (20 - d) - b * c; return q < 0 ? 1 : q === 0 ? 0 : -1; }
/** Shares of the two groups in the long run (the eigenvector for R0), or null when it is not unique or R0 = 0. */
export function mix(K) { const R = radius(K), [[a, b], [c, d]] = K; if (R < 1e-9) return null; let v = [b, R - a]; if (v[0] + v[1] < 1e-9) v = [R - d, c]; if (v[0] + v[1] < 1e-9) return null; const s = v[0] + v[1]; return v.map((x) => x / s); }
/** Expected cases in generations 0 to n. */
export function generations(K, x0, n) { const out = [x0]; for (let j = 0; j < n; j++) { const [x, y] = out[j]; out.push([K[0][0] * x + K[0][1] * y, K[1][0] * x + K[1][1] * y]); } return out; }
/** One random outbreak: every case infects a Poisson number of people in each group. */
export function chanceRun(K, x0, n, seed) { const r = rng(seed * 7919 + 5), out = [x0]; for (let j = 0; j < n; j++) { const [x, y] = out[j]; out.push([poisson(r, K[0][0] * x + K[0][1] * y), poisson(r, K[1][0] * x + K[1][1] * y)]); } return out; }
/** Kinds of a 2 x 2 matrix that matter for the approach to R0. */
export function kind([[a, b], [c, d]]) { return b * c > 0 ? (a + d > 0 ? 'mixing' : 'alternating') : 'one-way'; }

/** Acute cases and silent carriers. b: new people infected in one acute spell; x: chance that a spell is followed by a relapse.
    Counting a relapse as the same infection gives R = b/(1 - x); counting it as a new one gives R' = b + x. */
export const twoCounts = (b, x) => ({ R: b / (1 - x), Q: b + x });
export const ACUTE = 5, CARRY = 60;
/** Rates per day of F and V for both ways of counting. q: share of acute cases that become carriers; p: chance that a carrier relapses. */
export function splits(b, q, p) { const g = 1 / ACUTE, w = p / CARRY, out = 1 / CARRY; return { same: { F: [[b * g, 0], [0, 0]], V: [[g, -w], [-q * g, out]] }, fresh: { F: [[b * g, w], [0, 0]], V: [[g, 0], [-q * g, out]] } }; }
export function nextGeneration(F, V) { const [[a, b], [c, d]] = V, D = a * d - b * c, W = [[d / D, -b / D], [-c / D, a / D]]; return F.map((r) => [0, 1].map((j) => r[0] * W[0][j] + r[1] * W[1][j])); }
/** Growth rate per day: larger eigenvalue of F - V, the same for both ways of counting. */
export function carrierGrowth(b, q, p) { const { F, V } = splits(b, q, p).same; return radius(F.map((r, i) => r.map((x, j) => x - V[i][j]))); }
/** [t, acute, carriers] from 10 acute cases, by the exact exponential of the 2 x 2 matrix F - V. */
export function carrierRun(b, q, p, T, n = 200) {
  const { F, V } = splits(b, q, p).same, A = F.map((r, i) => r.map((x, j) => x - V[i][j])), m = (A[0][0] + A[1][1]) / 2, k = Math.sqrt(((A[0][0] - A[1][1]) / 2) ** 2 + A[0][1] * A[1][0]);
  return seq(0, T, n, (t) => { const e1 = Math.exp((m + k) * t), e2 = Math.exp((m - k) * t), ch = (e1 + e2) / 2, sh = k > 1e-9 ? (e1 - e2) / (2 * k) : t * Math.exp(m * t); return [t, 10 * (ch + sh * (A[0][0] - m)), 10 * sh * A[1][0]]; });
}

/* ── 7.14 ── Gamma intervals with mean T and spread c (standard deviation divided by mean): shape 1/c^2, rate 1/(T c^2). */
export const law = (T, c) => ({ k: 1 / (c * c), rate: 1 / (T * c * c) });
export function gammaPdf(a, k, rate) { return a < 0 ? 0 : a === 0 ? (k > 1 ? 0 : k === 1 ? rate : Infinity) : Math.exp(k * Math.log(rate) + (k - 1) * Math.log(a) - rate * a - lgamma(k)); }
/** Two waits in a row, exponential with means L and D: the intervals of the SEIR model. */
export function seirPdf(a, L, D) { if (a < 0) return 0; const lo = Math.min(L, D), hi = Math.max(L, D); if (lo < 1e-9) return Math.exp(-a / hi) / hi; if (hi - lo < 1e-5 * hi) return (a / hi ** 2) * Math.exp(-a / hi); return (Math.exp(-a / hi) - Math.exp(-a / lo)) / (hi - lo); }
/** R from the growth rate r; null if r is at or below the lowest rate that these intervals allow. */
export const reproduction = (r, T, c) => (r <= -law(T, c).rate ? null : c === 0 ? Math.exp(r * T) : Math.exp(law(T, c).k * Math.log1p(r / law(T, c).rate)));
export const seirReproduction = (r, L, D) => (1 + r * L <= 0 || 1 + r * D <= 0 ? null : (1 + r * L) * (1 + r * D));
/** Growth rate from R > 0. */
export const rateFor = (R, T, c) => law(T, c).rate * Math.expm1(Math.log(R) * c * c);
/** Forecast by the renewal equation i(t) = R ∫ g(a) i(t - a) da. Before day 0, i(t) = e^{rt}; from day 0 on every case infects R(1 - cut) people.
    Returns [day, new cases] for days 0 to T, in steps of h. The share of g in the first half step is solved for, not left out. */
export function forecast({ r, R, mean, c, cut = 0, days = 60, h = 0.25 }) {
  const { k, rate } = law(mean, c), longest = Math.ceil((mean * (1 + 12 * c)) / h) + 40, w = new Float64Array(longest + 1); let last = 0; for (let j = 0; j <= longest; j++) { const q = gammaP(k, rate * (j + 0.5) * h); w[j] = q - last; last = q; }
  const n = Math.round(days / h), i = new Float64Array(n + 1), past = new Float64Array(n + 1); // past[j]: infections on day j h by people infected before day 0
  for (let j = 0; j <= n; j++) { let s = 0; for (let m = j; m <= longest; m++) s += w[m] * (m === j ? 0.5 : 1) * Math.exp(r * (j - m) * h); past[j] = s; }
  const q = R * (1 - cut); for (let j = 0; j <= n; j++) { let s = past[j]; for (let m = 0; m < j; m++) if (j - m <= longest) s += i[m] * w[j - m] * (m === 0 ? 0.5 : 1); i[j] = (q * s) / (1 - q * w[0] * (j === 0 ? 0.5 : 1)); }
  return Array.from(i, (y, j) => [j * h, y]);
}
export const WEEK = 7;
/** Cases whose number per day follows e^{rt}; each infects a Poisson number (mean R) of people after independent gamma intervals.
    Returns, for the people infected in one week (days 0 to 7), the intervals back to the person who infected them and forward to the people they infect. */
export function contactWeek({ R, T, c, cases = 1000, seed = 1 }) {
  const r = rateFor(R, T, c), { k, rate } = law(T, c), g = rng(seed * 7919 + 3), back = [], ahead = [], pairsBack = [], pairsAhead = []; let weekCases = 0;
  // the parent of a case of this week was infected at most `far` days earlier, but for one in ten thousand
  let far = T; while (gammaP(k, (rate + r) * far) < 1 - 1e-4) far += T / 2;
  const mass = (a, b) => (Math.abs(r) < 1e-9 ? b - a : (Math.exp(r * b) - Math.exp(r * a)) / r), per = cases / mass(0, WEEK), n = poisson(g, Math.min(2e6, per * mass(-far, WEEK)));
  for (let j = 0; j < n; j++) { const u = g(), t = Math.abs(r) < 1e-9 ? -far + u * (WEEK + far) : Math.log(Math.exp(-r * far) + u * (Math.exp(r * WEEK) - Math.exp(-r * far))) / r, here = t >= 0; if (here) weekCases++; const kids = poisson(g, R); for (let q = 0; q < kids; q++) { const a = gammaDraw(g, k) / rate, s = t + a; if (s >= 0 && s < WEEK) { back.push(a); pairsBack.push([t, s]); } if (here) { ahead.push(a); pairsAhead.push([t, s]); } } }
  return { r, back, ahead, pairsBack, pairsAhead, weekCases };
}
/** Mean of the intervals seen backwards, and the R that follows if they are taken for the true ones (null if there is none). */
export function biased(R, T, c) { const r = rateFor(R, T, c), { k, rate } = law(T, c), q = 1 + r / (rate + r); return { r, mean: k / (rate + r), R: q > 0 ? q ** k : null }; }
