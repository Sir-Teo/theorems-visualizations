// Models for LING 8.10, 8.11, 8.12 and 8.16: logistic fits to counts, intervals for shares, ages against years, and two forecasts from one survey.
import { AGES, CONTEXTS, DECADES, EXAMPLES, NGRAMS, PERIODS, PLAIN, STORES } from './ch08d.data.shared.js';

export const sigmoid = (x) => 1 / (1 + Math.exp(-x)), logit = (p) => Math.log(p / (1 - p));
const sum = (a, f) => a.reduce((s, x, i) => s + f(x, i), 0), softplus = (x) => (x > 0 ? x + Math.log1p(Math.exp(-x)) : Math.log1p(Math.exp(x)));

/* ── counts of a yes/no outcome ── */
/** 95% interval of Wilson for k out of n. */
export function wilson(k, n, z = 1.959964) { if (!n) return [0, 1]; const p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), w = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [k === 0 ? 0 : (c - w) / d, k === n ? 1 : (c + w) / d]; }
const lfact = (() => { const t = [0]; return (n) => { while (t.length <= n) t.push(t[t.length - 1] + Math.log(t.length)); return t[n]; }; })();
/** Fisher's exact test, two-sided: the chance, if both groups had one rate, of a split at least as unlikely as a of m against b of n. */
export function fisher(a, m, b, n) { const K = a + b, lc = (N, k) => lfact(N) - lfact(k) - lfact(N - k), pr = (x) => Math.exp(lc(m, x) + lc(n, K - x) - lc(m + n, K)), p0 = pr(a) * (1 + 1e-9); let s = 0; for (let x = Math.max(0, K - n); x <= Math.min(m, K); x++) { const p = pr(x); if (p <= p0) s += p; } return Math.min(1, s); }

/* ── 8.11: logistic curves ── */
/** One data series: t in years from 1550, k successes of n. */
export const SERIES = CONTEXTS.map((c) => c.rows.map(([p, n], i) => ({ t: (PERIODS[i][0] + PERIODS[i][1]) / 2 - 1550, n, k: Math.round(p * n) })));
export const PLAINS = PLAIN.map(([a, b, k, o]) => ({ t: (a + b) / 2 - 1550, n: k + o, k }));
const like = (rows, s, c) => sum(rows, (r) => { const e = s * r.t + c; return r.k * e - r.n * softplus(e); });
const full = (rows) => sum(rows, (r) => (r.k > 0 ? r.k * Math.log(r.k / r.n) : 0) + (r.k < r.n ? (r.n - r.k) * Math.log(1 - r.k / r.n) : 0));
/** The best intercept for a fixed slope: the expected number of successes must equal the number counted. */
function intercept(rows, s) { const K = sum(rows, (r) => r.k); let lo = -60, hi = 60; for (let i = 0; i < 60; i++) { const c = (lo + hi) / 2; if (sum(rows, (r) => r.n * sigmoid(s * r.t + c)) < K) lo = c; else hi = c; } return (lo + hi) / 2; }
const pull = (rows, s, c) => sum(rows, (r) => r.t * (r.k - r.n * sigmoid(s * r.t + c)));
/** Best common slope of several series, each with its own intercept (the likelihood has one maximum). */
export function common(sets) { let lo = -0.3, hi = 0.3; for (let i = 0; i < 46; i++) { const s = (lo + hi) / 2; if (sum(sets, (r) => pull(r, s, intercept(r, s))) > 0) lo = s; else hi = s; } return atSlope(sets, (lo + hi) / 2); }
export function atSlope(sets, s) { const c = sets.map((r) => intercept(r, s)); return { s: sets.map(() => s), c, L: sum(sets, (r, i) => like(r, s, c[i])) }; }
export function separate(sets) { const f = sets.map((r) => common([r])); return { s: f.map((x) => x.s[0]), c: f.map((x) => x.c[0]), L: sum(f, (x) => x.L) }; }
/** Standard error of the slope of one series at its best fit. */
export function slopeError(rows, s, c) { let a = 0, b = 0, d = 0; for (const r of rows) { const p = sigmoid(s * r.t + c), w = r.n * p * (1 - p); a += w; b += w * r.t; d += w * r.t * r.t; } return Math.sqrt(a / (a * d - b * b)); }
/** Tail of the chi-square law for 4 degrees of freedom. */
export const chi4 = (x) => Math.exp(-x / 2) * (1 + x / 2);
/** Tail of the F law for 4 and d degrees of freedom. */
export const f4 = (x, d) => { const q = d / (d + 4 * x); return q ** (d / 2) * (1 + (d / 2) * (1 - q)); };
/** Fit the first `cut` periods with one slope and with five. */
export function doFit(cut) {
  const sets = SERIES.map((r) => r.slice(0, cut)), one = common(sets), own = separate(sets), ratio = Math.max(0, 2 * (own.L - one.L)), top = sum(sets, full), dfOne = 5 * cut - 6, dfOwn = 5 * cut - 10, misfit = 2 * (top - one.L), missOwn = 2 * (top - own.L);
  // The counts scatter more than independent sentences would. All ranges are widened by the square root of the misfit per spare number, and the test is repeated with it.
  const wide = Math.max(1, misfit / dfOne), wideOwn = Math.max(1, missOwn / dfOwn), limit = 3.841 * wide;
  // the range of common slopes that the likelihood ratio does not reject at 5%
  const drop = (s) => 2 * (one.L - atSlope(sets, s).L) - limit, edge = (a, b) => { for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if (drop(m) > 0) b = m; else a = m; } return (a + b) / 2; };
  return { cut, sets, one, own, ratio, p: chi4(ratio), gain: 8 - ratio, tokens: sum(sets, (r) => sum(r, (x) => x.n)), pWide: f4(ratio / 4 / wideOwn, dfOwn), limit, misfit, missOwn, dfOne, dfOwn, range: [edge(one.s[0], one.s[0] / 9), edge(one.s[0], one.s[0] * 3)], err: own.s.map((s, i) => slopeError(sets[i], s, own.c[i]) * Math.sqrt(wideOwn)) };
}
const kept = new Map(); export const fits = (cut) => { if (!kept.has(cut)) kept.set(cut, doFit(cut)); return kept.get(cut); };
/** Years a logistic curve with this slope needs from 10% to 90%. */
export const span = (s) => (2 * Math.log(9)) / s;
/** The plain statements: a logistic curve through the first k periods. */
export const plainFit = (k) => { const f = common([PLAINS.slice(0, k)]); return { s: f.s[0], c: f.c[0] }; };

/* ── 8.10 ── */
export const kindOf = ([motion, intent]) => (motion == null ? null : motion ? 'motion' : intent == null ? null : intent ? 'plan' : 'fate');
/** The earliest sentence of a kind and the next one, among the old texts, under the reader's answers. */
export function first(answers, kind) { const ys = EXAMPLES.filter((e, i) => e.year < 1750 && kindOf(answers[i] ?? []) === kind).map((e) => e.year); return ys.length ? { year: ys[0], next: ys[1] } : null; }
export const growth = (word, a, b) => NGRAMS[word][DECADES.indexOf(b)] / NGRAMS[word][DECADES.indexOf(a)];

/* ── 8.12: age, year of birth, year of survey ── */
/** Log-odds of the new form: g per ten years of birth, a per ten years of youth, c per ten calendar years. Centred on people aged 40 in the survey of 1962, so that g and a draw the same picture of that survey. */
export const newForm = (year, age, { g, a, c }) => sigmoid(-0.4 + (g * (year - age - 1922)) / 10 - (a * (age - 40)) / 10 + (c * (year - 1962)) / 10);
/** What surveys can show: difference between ages in one survey, between surveys at one age, and between surveys for the same people. */
export const slopes = ({ g, a, c }) => ({ apparent: g + a, real: g + c, same: c - a });
/** The three ways to give the same table of ages and years with one of the causes set to zero, if inside the sliders. */
export function twins({ g, a, c }, max = 1) { const A = g + a, R = g + c, r = (x) => Math.round(x * 100) / 100, all = [{ g: r(R), a: r(A - R), c: 0 }, { g: r(A), a: 0, c: r(R - A) }, { g: 0, a: r(A), c: r(R) }]; return all.filter((q) => Object.values(q).every((x) => Math.abs(x) <= max + 1e-9) && Math.abs(q.g - g) > 1e-6); }

export const EDGES = [12.5, 32.5, 52.5, 72.5], FIRST = 1962;
export const shareOf = (store) => { const n = sum(AGES[store], (x) => x[2]); return AGES[store].map((x) => x[2] / n); };
/** Who was in which group in 1962? Weight of each 1962 group, and of people then too young, among the staff of a later year, if the mix of ages stays as it was. */
export function weights(store, year) { const w = shareOf(store), out = [0, 0, 0, 0]; w.forEach((q, i) => { const lo = EDGES[i] - (year - FIRST), hi = lo + 20; for (let j = 0; j < 3; j++) out[j] += (q * Math.max(0, Math.min(hi, EDGES[j + 1]) - Math.max(lo, EDGES[j]))) / 20; out[3] += (q * Math.max(0, Math.min(hi, EDGES[0]) - lo)) / 20; }); return out; }
/** Forecast of the share with r every time. keep: everyone keeps the speech of 1962 and newcomers have share x; otherwise the pattern of ages repeats itself. sd comes from the small groups of 1962. */
export function forecast(store, year, keep, x) { const p = AGES[store].map((q) => q[0] / 100), w = keep ? weights(store, year) : [...shareOf(store), 0]; return { mean: sum(p, (q, i) => q * w[i]) + w[3] * x, sd: Math.sqrt(sum(p, (q, i) => (w[i] ** 2 * q * (1 - q)) / AGES[store][i][2])), fresh: w[3] }; }
/** Share with r at each age in a later year under the same two ideas. */
export function atAge(store, year, age, keep, x) { const then = keep ? age - (year - FIRST) : age; if (then < EDGES[0]) return x; return AGES[store][then < EDGES[1] ? 0 : then < EDGES[2] ? 1 : 2][0] / 100; }
/** The share among newcomers that would give the observed value exactly. */
export const needed = (store, year, seen) => { const f = forecast(store, year, true, 0); return f.fresh > 0 ? (seen - f.mean) / f.fresh : NaN; };
/** Its standard error, from the small groups of 1962 and, if n is known, from the later count. With a second survey: the error of the difference (the groups of 1962 are the same people in both). */
export function needError(store, [year, seen, n], other) { const part = ([y, q, m], sign) => { const w = weights(store, y); return { pull: w.slice(0, 3).map((x) => (sign * x) / w[3]), own: m ? (q * (1 - q)) / m / w[3] ** 2 : 0 }; }, A = part([year, seen, n], 1), B = other ? part(other, -1) : { pull: [0, 0, 0], own: 0 }; return Math.sqrt(A.own + B.own + sum(AGES[store], ([p, , m], i) => ((A.pull[i] + B.pull[i]) ** 2 * (p / 100) * (1 - p / 100)) / m)); }

/* ── 8.16 ── */
/** [heard, not heard, doubtful, no answer] among the first `m` people of a random order of those asked. */
export function asked(row, order, part) { const n = row[0] + row[1] + row[2] + row[3], m = Math.max(1, Math.round(n * part)), out = [0, 0, 0, 0]; for (let i = 0; i < m; i++) { let q = order[i], j = 0; while (q >= row[j]) { q -= row[j]; j++; } out[j]++; } return out; }
/** Successes and total, with the doubtful cases left out, or counted as r, or as no r. */
export const count = ([r, o, d], rule) => (rule === 'r' ? [r + d, r + o + d] : rule === 'no' ? [r, r + o + d] : [r, r + o]);
export const orderOf = (n, rnd) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const TOTALS = [0, 1, 2, 3].map((i) => STORES.reduce(([a, b], s) => [a + s.rows[i][0], b + s.rows[i][0] + s.rows[i][1]], [0, 0]));
export const people = (pct, n) => Math.round((pct * n) / 100);
