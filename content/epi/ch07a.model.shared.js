// Models for EPI 7.1, 7.2 and 7.6: intervals for ratios, p-value functions, power. Two independent binomial samples; every probability is a full sum over the possible tables.
export const Z = 1.959963984540054, LN2 = Math.LN2;
const LF = new Float64Array(20101); for (let i = 1; i < LF.length; i++) LF[i] = LF[i - 1] + Math.log(i);
export const logChoose = (n, k) => LF[n] - LF[k] - LF[n - k];

/* ── normal law ── */
const phi = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
/** ln of the upper tail Q(x), x ≥ 0: series below 2.5, continued fraction above (never underflows). */
export function logTail(x) {
  if (x < 2.5) { let t = x, s = x; for (let k = 1; k < 80 && t > 1e-17; k++) { t *= (x * x) / (2 * k + 1); s += t; } return Math.log(0.5 - phi(x) * s); }
  let f = 0; for (let k = 90; k > 0; k--) f = k / (x + f);
  return (-x * x) / 2 - 0.5 * Math.log(2 * Math.PI) - Math.log(x + f);
}
export const Phi = (x) => (x > 0 ? 1 - Math.exp(logTail(x)) : Math.exp(logTail(-x)));
export const twoSided = (z) => Math.min(1, 2 * Math.exp(logTail(Math.abs(z))));
/** Surprise −log₂ p of a two-sided p, without underflow. */
export const bitsOf = (z) => Math.max(0, -1 - logTail(Math.abs(z)) / LN2);
export const bits = (p) => (p > 0 ? Math.max(0, -Math.log2(p)) : Infinity);
export function quantile(p) { let a = -9, b = 9; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (Phi(m) < p) a = m; else b = m; } return (a + b) / 2; }

/* ── binomial law ── */
/** P(X = lo + i) for X ~ Bin(n, p), kept out to `w` standard deviations and more. */
export function binomial(n, p, w = 7) {
  const sd = Math.sqrt(n * p * (1 - p)), lo = Math.max(0, Math.floor(n * p - w * sd - 6)), hi = Math.min(n, Math.ceil(n * p + w * sd + 6)), q = new Float64Array(hi - lo + 1), a = Math.log(p), b = Math.log1p(-p);
  for (let x = lo; x <= hi; x++) q[x - lo] = Math.exp(logChoose(n, x) + x * a + (n - x) * b);
  return { lo, hi, q };
}
/** Running sums of a trimmed binomial law: below(x) = P(X ≤ x). */
const summed = (n, p, w) => { const b = binomial(n, p, w), c = new Float64Array(b.q.length); let s = 0; b.q.forEach((v, i) => { s += v; c[i] = s; }); return { ...b, all: s, below: (x) => (x < b.lo ? 0 : x >= b.hi ? s : c[x - b.lo]) }; };
/** Smallest integer in [a, b] with test(x) true, b + 1 if none; test must go from false to true once. */
const first = (a, b, test) => { let lo = a, hi = b + 1; while (lo < hi) { const m = (lo + hi) >> 1; if (test(m)) hi = m; else lo = m + 1; } return lo; };
/** Number of events whose cumulative probability first reaches u. */
export function sampler(n, p) {
  const { lo, hi, q } = binomial(n, p, 9), c = new Float64Array(q.length); let s = 0; q.forEach((v, i) => { s += v; c[i] = s; });
  return (u) => { let a = 0, b = c.length - 1; while (a < b) { const m = (a + b) >> 1; if (c[m] >= u) b = m; else a = m + 1; } return Math.min(hi, lo + a); };
}
/** Repeatable uniforms: study k of a series always has the same luck. */
export function luck(seed, k) { let t = (Math.imul(seed + 1, 0x9e3779b1) ^ Math.imul(k + 1, 0x85ebca6b)) >>> 0; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; t = Math.imul(t ^ (t >>> 14), 0xc2b2ae35); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; }

/* ── one table: x1 of n1 against x0 of n0 ── */
/** Log interval (Katz), with h added to counts and sizes. null when a count is zero and h = 0. */
export function logInterval(x1, n1, x0, n0, h = 0) {
  if (h === 0 && (x1 === 0 || x0 === 0)) return null;
  const l = Math.log(((x1 + h) / (n1 + h)) / ((x0 + h) / (n0 + h))), se = Math.sqrt(Math.max(0, 1 / (x1 + h) - 1 / (n1 + h) + 1 / (x0 + h) - 1 / (n0 + h)));
  return { est: Math.exp(l), lo: Math.exp(l - Z * se), hi: Math.exp(l + Z * se), l, se };
}
/** Score statistic (squared) for the hypothesis p1/p0 = r; the variance is taken at the best fit with that ratio. 0 when the table has no events. */
export function score(x1, n1, x0, n0, r) {
  const c = x1 + x0; if (!c) return 0;
  const A = (n1 + n0) * r, B = n1 * r + x1 + n0 + x0 * r, p0 = Math.min(1, 1 / r, (2 * c) / (B + Math.sqrt(Math.max(0, B * B - 4 * A * c)))), p1 = Math.min(1, r * p0), v = (p1 * (1 - p1)) / n1 + (r * r * p0 * (1 - p0)) / n0, d = x1 / n1 - (r * x0) / n0;
  return Math.abs(d) < 1e-13 ? 0 : v > 0 ? (d * d) / v : Infinity;
}
export function scoreInterval(x1, n1, x0, n0) {
  if (!x1 && !x0) return { est: NaN, lo: 0, hi: Infinity };
  const est = x0 ? x1 / n1 / (x0 / n0) : Infinity, f = (u) => score(x1, n1, x0, n0, Math.exp(u)) > Z * Z, mid = est === 0 ? -14 : est === Infinity ? 14 : Math.log(est);
  const edge = (side) => { let a = mid, b = mid, step = 0.5; do { a = b; b += side * step; step *= 1.6; if (Math.abs(b) > 16) return side > 0 ? Infinity : 0; } while (!f(b)); for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (f(m)) b = m; else a = m; } return Math.exp((a + b) / 2); };
  return { est, lo: est === 0 ? 0 : edge(-1), hi: est === Infinity ? Infinity : edge(1) };
}
export const METHODS = ['log', 'half', 'score'];
export const interval = (kind, x1, n1, x0, n0) => (kind === 'score' ? scoreInterval(x1, n1, x0, n0) : logInterval(x1, n1, x0, n0, kind === 'half' ? 0.5 : 0));
/** Verdict on one table: 0 covers, −1 the interval lies wholly below r, 1 wholly above, 2 there is no interval. */
export function verdict(kind, x1, n1, x0, n0, r) {
  if (kind === 'score') return score(x1, n1, x0, n0, r) <= Z * Z ? 0 : x1 / n1 > (r * x0) / n0 ? 1 : -1;
  const h = kind === 'half' ? 0.5 : 0; if (!h && (!x1 || !x0)) return 2;
  const d = Math.log(((x1 + h) * (n0 + h)) / ((n1 + h) * (x0 + h) * r)), v = 1 / (x1 + h) - 1 / (n1 + h) + 1 / (x0 + h) - 1 / (n0 + h);
  return d * d <= Z * Z * v + 1e-12 ? 0 : d > 0 ? 1 : -1;
}
/** Exact coverage of the ratio r when the recorded risks are p1 and p0: shares {cover, low, high, none}. For a given exposed count the verdict changes only twice as the other count grows (above, covers, below), so two searches replace a sum over every table. */
export function coverage(kind, n, p1, p0, r) {
  const A = binomial(n, p1, 7), B = summed(n, p0, 7); let low = 0, cover = 0, high = 0, none = 0, all = 0;
  A.q.forEach((a, i) => {
    const x = A.lo + i; all += a * B.all; if (kind === 'log' && !x) { none += a * B.all; return; }
    const zero = a * B.below(0), v0 = verdict(kind, x, n, 0, n, r); if (v0 === 2) none += zero; else if (v0 > 0) high += zero; else if (v0 < 0) low += zero; else cover += zero; // no case among the unexposed: on its own
    const u = first(1, n, (y) => verdict(kind, x, n, y, n, r) <= 0), w = first(u, n, (y) => verdict(kind, x, n, y, n, r) < 0), start = B.below(0);
    high += a * (B.below(u - 1) - start); cover += a * (B.below(w - 1) - B.below(u - 1)); low += a * (B.all - B.below(w - 1));
  });
  return { low: low / all, cover: cover / all, high: high / all, none: none / all };
}
/** Median of upper limit / lower limit over the possible tables that have an interval (large designs: every few counts, which is enough for a smooth quantity). */
export function medianWidth(kind, n, p1, p0) {
  const A = binomial(n, p1, 4), B = binomial(n, p0, 4), rows = [], di = Math.ceil(A.q.length / 45), dj = Math.ceil(B.q.length / 45);
  for (let i = 0; i < A.q.length; i += di) for (let j = 0; j < B.q.length; j += dj) { const w = A.q[i] * B.q[j]; if (w < 3e-7) continue; const c = interval(kind, A.lo + i, n, B.lo + j, n); if (c) rows.push([c.hi === Infinity || c.lo === 0 ? Infinity : c.hi / c.lo, w]); }
  return weightedMedian(rows);
}
export function weightedMedian(rows) { rows.sort((a, b) => a[0] - b[0]); const half = rows.reduce((s, r) => s + r[1], 0) / 2; let s = 0; for (const [x, w] of rows) { s += w; if (s >= half) return x; } return NaN; }

/* ── odds ratio of a 2 × 2 table (a, b exposed cases and controls; c, d unexposed) ── */
export function oddsIntervals(a, b, c, d) {
  const none = !(a && b && c && d), or = b * c ? (a * d) / (b * c) : a * d ? Infinity : NaN;
  let raw = null, turned = null, log = null;
  if (!none) { const se = Math.sqrt(1 / a + 1 / b + 1 / c + 1 / d), k = Z * se; raw = [or * (1 - k), or * (1 + k)]; turned = [or / (1 + k), k < 1 ? or / (1 - k) : Infinity]; log = [or * Math.exp(-k), or * Math.exp(k)]; }
  return { or, raw, turned, log, exact: exactOdds(a, b, c, d) };
}
/** Exact conditional limits: all margins fixed, noncentral hypergeometric law, 2.5% in each tail. */
export function exactOdds(a, b, c, d) {
  const n1 = a + b, n0 = c + d, m = a + c, lo = Math.max(0, m - n0), hi = Math.min(n1, m); if (lo === hi) return null;
  const w = []; for (let k = lo; k <= hi; k++) w.push(logChoose(n1, k) + logChoose(n0, m - k));
  const tail = (u, up) => { let top = -Infinity; w.forEach((v, i) => { top = Math.max(top, v + (lo + i) * u); }); let s = 0, t = 0; w.forEach((v, i) => { const q = Math.exp(v + (lo + i) * u - top); s += q; if (up ? lo + i >= a : lo + i <= a) t += q; }); return t / s; };
  const root = (up) => { let x = -40, y = 40; for (let i = 0; i < 60; i++) { const g = (x + y) / 2, t = tail(g, up); if (up ? t < 0.025 : t > 0.025) x = g; else y = g; } return Math.exp((x + y) / 2); };
  return [a === lo ? 0 : root(true), a === hi ? Infinity : root(false)];
}

/* ── four tests of "no difference" on one table ── */
export function tests(x1, n1, x0, n0) {
  const m = x1 + x0, N = n1 + n0, wald = logInterval(x1, n1, x0, n0), D = Math.abs(x1 * (n0 - x0) - x0 * (n1 - x1)), k = N / (n1 * n0 * m * (N - m)), ok = m > 0 && m < N;
  let obs = 0, fisher = 0; const at = (j) => Math.exp(logChoose(n1, j) + logChoose(n0, m - j) - logChoose(N, m)); obs = at(x1);
  for (let j = Math.max(0, m - n0); j <= Math.min(n1, m); j++) { const q = at(j); if (q <= obs * (1 + 1e-7)) fisher += q; }
  return { chi: ok ? twoSided(Math.sqrt(D * D * k)) : null, fisher: Math.min(1, fisher), yates: ok ? twoSided(Math.sqrt(k) * Math.max(0, D - N / 2)) : null, wald: wald && wald.se > 0 ? twoSided(wald.l / wald.se) : null };
}

/* ── power for two risks, equal groups of n, two-sided 5% ── */
/** Normal formula: pooled variance under "no difference", separate variances under the truth; both tails. */
export function powerFormula(n, p1, p0, z = Z) {
  const m = (p1 + p0) / 2, sp = Math.sqrt((2 * m * (1 - m)) / n), sd = Math.sqrt((p1 * (1 - p1) + p0 * (1 - p0)) / n), d = Math.abs(p1 - p0);
  return Phi((d - z * sp) / sd) + Phi((-d - z * sp) / sd);
}
export function sizeFor(p1, p0, power, z = Z) { if (Math.abs(p1 - p0) < 1e-9) return Infinity; const m = (p1 + p0) / 2; return (z * Math.sqrt(2 * m * (1 - m)) + quantile(power) * Math.sqrt(p1 * (1 - p1) + p0 * (1 - p0))) ** 2 / (p1 - p0) ** 2; }
export const corrected = (n, d) => (n / 4) * (1 + Math.sqrt(1 + 4 / (n * d))) ** 2;
/** Smallest |x1 − x0| that is significant for a given total m = x1 + x0. */
const chiCut = (n, m) => (m > 0 && m < 2 * n ? Z * Math.sqrt((m * (2 * n - m)) / (2 * n)) : Infinity);
function fisherCut(n, m) {
  const top = Math.min(n, m), l0 = logChoose(2 * n, m), at = (k) => (k > top ? 0 : Math.exp(logChoose(n, k) + logChoose(n, m - k) - l0)); // both tails are equal, because the groups are
  let k = Math.min(top, Math.ceil((m + chiCut(n, m)) / 2)); if (!(k > m / 2)) return Infinity;
  let q = at(k), tail = 0; for (let j = k, w = q; j <= top && w > 1e-18; j++) { tail += w; w *= ((n - j) * (m - j)) / ((j + 1) * (n - m + j + 1)); }
  while (2 * tail > 0.05) { tail -= at(k); k++; if (k > top) return Infinity; }
  while (k - 1 > m / 2 && 2 * (tail + at(k - 1)) <= 0.05) { k--; tail += at(k); }
  return 2 * k - m;
}
/** The border depends on n and m only, never on the risks: keep it once found. */
const BORDERS = new Map(); function fisherBorder(n, m) { let c = BORDERS.get(n); if (!c) { if (BORDERS.size > 200) BORDERS.clear(); BORDERS.set(n, (c = new Float64Array(2 * n + 1))); } return c[m] || (c[m] = fisherCut(n, m) - 1e-9); }
/** Exact power, all tables included: for each unexposed count the significant exposed counts lie outside two borders. test: 'chi' (Pearson, no correction) or 'fisher'. */
export function powerExact(n, p1, p0, test = 'chi') { return design(n, p1, p0, test).power; }
/** The significant results of a design: their probability, side, and the median of their risk ratios. With equal risks the two sides are equally likely, so a common median has no definite side: then it is the median of the ratios above 1 (among those below 1 it is one over that, by symmetry). */
export function design(n, p1, p0, test = 'chi') {
  const A = summed(n, p1, 7), B = summed(n, p0, 7), cut = test === 'chi' ? (m) => chiCut(n, m) : (m) => fisherBorder(n, m), rows = []; let up = 0, down = 0; const all = A.all * B.all;
  let U = -1, L = -1; // both borders only move up as the unexposed count grows
  B.q.forEach((b, j) => { const y = B.lo + j; if (U < 0) { U = first(y, n, (x) => x - y > cut(x + y)); L = first(0, y, (x) => !(y - x > cut(x + y))) - 1; } else { while (U <= n && !(U - y > cut(U + y))) U++; while (L < y && y - L - 1 > cut(L + 1 + y)) L++; } const a = A.all - A.below(U - 1), c = A.below(L); up += b * a; down += b * c; rows.push([y, b, L, U]); });
  const half = p1 === p0 ? down + up / 2 : (up + down) / 2, upTo = (t) => { let s = 0; for (const [y, b, L, U] of rows) { const x = Math.floor(t * y + 1e-9); s += b * A.below(Math.min(x, L)); if (y && x >= U) s += b * (A.below(x) - A.below(U - 1)); } return s; };
  let median = NaN; if (test === 'chi' && half > 0) { if (upTo(0) >= half) median = 0; else if (upTo(n) < half) median = Infinity; else { let a = 0, b = n; for (let i = 0; i < 70 && b - a > 1e-10 * b; i++) { const g = (a + b) / 2; if (upTo(g) >= half) b = g; else a = g; } median = b; } }
  return { power: (up + down) / all, up: up / all, down: down / all, median, A, B };
}
export const significant = (n, x, y) => Math.abs(x - y) > chiCut(n, x + y);
/** Power "observed" after the study: the z of the test taken as if it were the truth. */
export const observedPower = (z) => Phi(Math.abs(z) - Z) + Phi(-Math.abs(z) - Z);
/** The same read from a table of steps 0.005 (error below 1e-5), for sums over many tables. */
const STEPS = Float64Array.from({ length: 2002 }, (_, i) => observedPower(i / 200)); export const observedFast = (z) => { if (z >= 10) return 1; const i = Math.floor(z * 200); return STEPS[i] + (z * 200 - i) * (STEPS[i + 1] - STEPS[i]); };
/** A study without any case (or with nothing but cases) gives no test at all. */
export const testable = (n, x, y) => x + y > 0 && x + y < 2 * n;
/** Bin of width 5 points for an observed power; the smallest possible value, exactly 5%, belongs to 5–10%. */
export const binOf = (o) => Math.min(19, Math.floor(20 * o + 1e-9));
export const zOf = (n, x, y) => (x + y > 0 && x + y < 2 * n ? Math.abs(x - y) / Math.sqrt(((x + y) * (2 * n - x - y)) / (2 * n)) : 0);
/** Gelman and Carlin's closed forms for a normal estimate with effect / standard error = l. */
export function typeSM(l) { const Q = (x) => Phi(-x), a = Q(Z - l), b = Q(Z + l), power = a + b; return { power, S: b / power, M: (phi(Z - l) + l * a + phi(Z + l) - l * b) / (l * power) }; }
