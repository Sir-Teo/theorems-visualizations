// Models for PHIL 7.7 to 7.10: observer-selection arithmetic. Pure functions; no drawing.

/* ── 7.7 the doomsday argument ── */
/** Chance of being born at one given rank, if a total of `total` people will ever live, for three reference classes. */
export function rankChance(total, rank, cls, others = 0) {
  if (total < rank) return 0; // the count alone refutes this future
  return cls === 'born' ? 1 / rank : cls === 'others' ? 1 / (total + others) : 1 / total;
}
/** Chance of the short future after the update; null if the count refutes both futures. */
export function doomPosterior({ prior, short, long, rank, cls = 'humans', others = 0 }) {
  const s = prior * rankChance(short, rank, cls, others), l = (1 - prior) * rankChance(long, rank, cls, others);
  return s + l > 0 ? s / (s + l) : null;
}
/** Totals between `lo` and `hi` with density proportional to N^(-a): share of the weight below N. */
export function powerCdf(N, lo, hi, a) {
  if (N <= lo) return 0; if (N >= hi) return 1; const b = 1 - a, L = Math.log(hi / lo), z = Math.log(N / lo);
  return Math.abs(b) < 1e-9 ? z / L : Math.expm1(b * z) / Math.expm1(b * L);
}
export function powerQuantile(q, lo, hi, a) {
  const b = 1 - a, L = Math.log(hi / lo);
  return Math.abs(b) < 1e-9 ? lo * Math.exp(q * L) : lo * Math.exp(Math.log1p(q * Math.expm1(b * L)) / b);
}
/** Weight per factor of ten at N. */
export function powerPerDecade(N, lo, hi, a) {
  if (N < lo || N > hi) return 0; const b = 1 - a, L = Math.log(hi / lo), z = Math.log(N / lo);
  return Math.LN10 * (Math.abs(b) < 1e-9 ? 1 / L : (b * Math.exp(b * z)) / Math.expm1(b * L));
}
/** Gott's interval for the time still to come, at confidence f. */
export const gott = (age, f) => [(age * (1 - f)) / (1 + f), (age * (1 + f)) / (1 - f)];
/** Is Gott's interval right for a visit at the fraction u of the whole life? */
export const gottHit = (u, f) => u >= (1 - f) / 2 && u <= (1 + f) / 2;
/** Chance that Gott's interval is right for one thing of known age that decays like an atom; x = age / mean life. */
export const decayHit = (x, f) => { const [a, b] = gott(x, f); return Math.exp(-a) - Math.exp(-b); };

/* ── 7.8 self-sampling and self-indication ── */
/** Two worlds: a small one with a observers like you, a big one with b, and m other observers in both.
 *  Returns the chance of the small world [before, on learning that you are one of them, on learning your place]. */
export function threeSteps({ prior, a, b, m = 0, sia = false }) {
  const w = sia ? [prior * (a + m), (1 - prior) * (b + m)] : [prior, 1 - prior], one = [w[0] * (a / (a + m)), w[1] * (b / (b + m))], place = [w[0] / (a + m), w[1] / (b + m)], share = ([x, y]) => x / (x + y);
  return [prior, share(one), share(place)];
}
/** Widths of the two worlds when every world is a column and every observer an equal slice of a column. */
export const columnWidths = ({ prior, a, b, m = 0, sia = false }) => { const w = sia ? [prior * (a + m), (1 - prior) * (b + m)] : [prior, 1 - prior], t = w[0] + w[1]; return [w[0] / t, w[1] / t]; };
/** Chance of the small world given that somebody has exactly your memories; e = chance that one observer has them. */
export function wholeMemories(prior, a, b, e) {
  const some = (n) => (e >= 1 ? 1 : -Math.expm1(n * Math.log1p(-e))), x = prior * some(a), y = (1 - prior) * some(b); return x / (x + y);
}
/** Chance of the small theory; the big one has 10^k times the observers; n experiments favour the small one, each `ratio` to one. */
export function smallTheory({ k, n, ratio = 10, prior = 0.5, sia = false }) {
  const logOdds = Math.log10(prior / (1 - prior)) + n * Math.log10(ratio) - (sia ? k : 0); return 1 / (1 + 10 ** -logOdds);
}

/* ── 7.9 the simulation argument ── */
/** Bostrom's fraction of 2003. */
export const formula2003 = (fp, fi, N) => (fp * fi * N) / (fp * fi * N + 1);
/** Counted share of simulated people: civilisations that run simulations have X unsimulated people each, the others kX. */
export function countedShare(fp, fi, N, k = 1) { const a = fp * fi, real = a + (1 - a) * k; return (a * N) / (a * N + real); }
/** Smallest N that leaves no civilisation mix with both fractions above t and the simulated share below 1 - t. */
export function enoughSimulations(t, k = 1) { const a = t * t; return (((1 - t) / t) * (a + (1 - a) * k)) / a; }
/** Product of the two fractions from which the counted share reaches 1 - t; Infinity if it never does. */
export function productNeeded(t, N, k = 1) { const c = (1 - t) / t; return N < c * (1 - 1e-12) ? Infinity : (c * k) / (N - c + c * k); }
/** Credence that you are simulated. h: chance that there are such simulations; N simulated histories per real one; like: how common our kind of experience is among simulated people compared with unsimulated. */
export function credence(h, N, like = 1) { const x = N / (N + 1), sim = h * x * like; return sim / (sim + h * (1 - x) + (1 - h)); }

/* ── 7.10 observation selection ── */
/** One cast: creatures with length in inches and a fixed fate number; `small` of them are under two inches. */
export function sea(rng, small, large = 34) {
  const rows = []; for (let i = 0; i < large; i++) rows.push({ len: 2 + 8 * rng() ** 1.7, fate: rng() }); for (let i = 0; i < small; i++) rows.push({ len: 0.4 + 1.6 * rng(), fate: rng() }); return rows;
}
export const caught = (fish, limit, leak) => fish.len >= limit || fish.fate < leak;
/** Typical error (standard deviation) of the estimate caught / leak, when a net holds each of `real` creatures with the chance `leak`. */
export const leakyError = (real, leak) => Math.sqrt((real * (1 - leak)) / leak);
/** Chance that the marksmen meant to miss, for a reader who counts being alive as evidence. */
export const meantToMiss = (prior, n, miss) => prior / (prior + (1 - prior) * miss ** n);
export const DOUBLE_SIX = 1 / 36;
/** Chance of "many rolls" against "one roll" after seeing a double six. */
export function manyRolls(prior, N, called) {
  const many = called ? -Math.expm1(N * Math.log1p(-DOUBLE_SIX)) : DOUBLE_SIX; return (prior * many) / (prior * many + (1 - prior) * DOUBLE_SIX);
}
/** Vacuum energy after Martel, Shapiro and Weinberg (1998), shape s = 1. x = vacuum density over its mean for the flat prior. */
export const MEAN_VACUUM = (() => { // mean of rho_V in units of sigma^3 rho: E[d^3] (500/729) I1/I0 for half-Gaussian d
  const i0 = Math.log(2) - 0.5, i1 = 47 / 60 - Math.log(2); return ((15 / 2) * (500 / 729) * i1) / (i0 * Math.sqrt(2 / Math.PI)); })();
const threshold = (x) => Math.cbrt((729 * x * MEAN_VACUUM) / 500);
const simpson = (f, a, b, n) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };
/** Share of matter that ends in bound objects. */
export const bound = (x) => { const t = threshold(x); return Math.sqrt(2 / Math.PI) * simpson((d) => Math.exp((-d * d) / 2) * (d ? d / (d + t) : 1), t, t + 9, 240); };
/** Chance of a value above x, flat prior, from the closed inner integral of the paper. */
export function aboveFlat(x) {
  const t = threshold(x), I = (u) => (1 - u * u) / 2 - (1 - u) + Math.log(2 / (1 + u)); return simpson((d) => (d ? d ** 3 * Math.exp((-d * d) / 2) * I(t / d) : 0), t, t + 9, 400) / (2 * I(0));
}
const LO = Math.log(1e-6), HI = Math.log(60), STEPS = 700, grid = (() => { let g; return () => (g ??= Float64Array.from({ length: STEPS + 1 }, (_, i) => bound(Math.exp(LO + ((HI - LO) * i) / STEPS)))); })();
/** Distribution of observed values for a prior density proportional to x^a (a > -1): cumulative share, quantile and density per decade. */
export function vacuum(a) {
  const F = grid(), h = (HI - LO) / STEPS, g = (i) => F[i] * Math.exp((a + 1) * (LO + i * h)), cum = new Float64Array(STEPS + 1); cum[0] = (g(0)) / (a + 1); // below the table nearly all matter ends in bound objects
  for (let i = 1; i <= STEPS; i++) cum[i] = cum[i - 1] + ((g(i - 1) + g(i)) * h) / 2; const total = cum[STEPS];
  const below = (x) => { const u = (Math.log(x) - LO) / h; if (u <= 0) return (cum[0] * Math.exp((a + 1) * u * h)) / total; if (u >= STEPS) return 1; const i = Math.floor(u), t = u - i; return (cum[i] + (g(i) * t + (g(i + 1) - g(i)) * t * t / 2) * h) / total; };
  const quantile = (q) => { if (q * total <= cum[0]) return Math.exp(LO + Math.log((q * total) / cum[0]) / (a + 1)); let lo = LO, hi = HI; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (below(Math.exp(m)) < q) lo = m; else hi = m; } return Math.exp((lo + hi) / 2); };
  const perDecade = (x) => { const u = (Math.log(x) - LO) / h, i = Math.max(0, Math.min(STEPS - 1, Math.floor(u))), t = u - i, f = u < 0 ? 1 : F[i] + (F[i + 1] - F[i]) * t; return (Math.LN10 * f * x ** (a + 1)) / total; };
  return { below, quantile, perDecade, bound: (x) => { const u = (Math.log(x) - LO) / h, i = Math.max(0, Math.min(STEPS - 1, Math.floor(u))); return u < 0 ? 1 : F[i] + (F[i + 1] - F[i]) * (u - i); } };
}
