// Models for BEHAV 8.5, 8.6 and 8.9. Plain functions without a browser; tested in tests/wave-behav8c.test.mjs.
import { FITTED, GIVING, HOMES, JAM, PILES, REVIEW, SCHULTZ, SELECTION, WEIGHTS } from './ch08c.data.shared.js';

/* ── chance ── */
export function rng(seed) { let a = (seed * 2654435761) >>> 0; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; u.normal = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); return u; }
/** Normal distribution function (series near 0, continued fraction in the tail). */
export function Phi(x) { const a = Math.abs(x); let q; if (a < 3) { let t = a, s = a; for (let k = 1; k < 60; k++) { t *= (a * a) / (2 * k + 1); s += t; } q = 0.5 - s * Math.exp(-a * a / 2) / Math.sqrt(2 * Math.PI); } else { let f = 0; for (let k = 40; k > 0; k--) f = k / (a + f); q = Math.exp(-a * a / 2) / Math.sqrt(2 * Math.PI) / (a + f); } return x > 0 ? 1 - q : q; }

/* ── 8.5 ── */
/** One printed cell: change, its standard error from the printed paired t, and the 95% half-width. */
export function cell(when, side, note) { const [n, a, sa, b, sb, t] = SCHULTZ[when][side][note], change = b - a, se = Math.abs(change) / t; return { n, a, sa, b, sb, t, change, se }; }
/** What the face adds: difference between the two changes, with its standard error (independent groups). */
export function faceEffect(when, side) { const p = cell(when, side, 'plain'), f = cell(when, side, 'face'); return { gain: f.change - p.change, se: Math.hypot(p.se, f.se) }; }
/** Correlation between the two readings over all homes that got the same kind of letter, rebuilt from the printed errors and t values. */
export function printedLikeness(note) { let n = 0, A = 0, B = 0; const c = ['above', 'below'].map((s) => cell('short', s, note)); c.forEach((x) => { n += x.n; A += x.n * x.a; B += x.n * x.b; }); A /= n; B /= n; let v1 = 0, v2 = 0, w = 0; c.forEach((x) => { const s1 = x.sa ** 2 * x.n, s2 = x.sb ** 2 * x.n, sd = x.se ** 2 * x.n; v1 += x.n * (s1 + (x.a - A) ** 2); v2 += x.n * (s2 + (x.b - B) ** 2); w += x.n * ((s1 + s2 - sd) / 2 + (x.a - A) * (x.b - B)); }); return w / Math.sqrt(v1 * v2); }
const WIDE = Math.sqrt(Math.log(1 + (HOMES.sd / HOMES.mean) ** 2)), CENTRE = Math.log(HOMES.mean) - WIDE ** 2 / 2;
/** Correlation of the logarithms of two readings whose correlation in kWh is r (both lognormal with the printed mean and spread). */
export const logLikeness = (r) => Math.log(1 + r * (Math.exp(WIDE ** 2) - 1)) / WIDE ** 2;
/** Expected movement of homes first read above or below the average, when both readings are lognormal with correlation `like` (of the logs) and the letter pulls each home a share `pull` of its distance to the average. */
export function expectedMove(like, pull = 0) { const s = WIDE, up = Phi(-s / 2), M = HOMES.mean, a1 = (M * Phi(s / 2)) / up, b1 = (M * Phi(-s / 2)) / (1 - up), a2 = (M * Phi(like * s - s / 2)) / up, b2 = (M * Phi(s / 2 - like * s)) / (1 - up); return { above: a2 - a1 - pull * (a1 - M), below: b2 - b1 - pull * (b1 - M), first: { above: a1, below: b1 }, chance: { above: a2 - a1, below: b2 - b1 }, share: up }; }
/** One street of homes, read twice. */
export function street(n, like, pull, seed) { const r = rng(seed), homes = []; for (let i = 0; i < n; i++) { const u = r.normal(), w = like * u + Math.sqrt(1 - like * like) * r.normal(), a = Math.exp(CENTRE + WIDE * u); homes.push([a, Math.max(0, Math.exp(CENTRE + WIDE * w) - pull * (a - HOMES.mean))]); } const M = homes.reduce((s, h) => s + h[0], 0) / n, side = (f) => { const q = homes.filter(f), m = (k) => q.reduce((s, h) => s + h[k], 0) / q.length; return { n: q.length, a: m(0), b: m(1), change: m(1) - m(0) }; }; return { homes, mean: M, above: side((h) => h[0] > M), below: side((h) => h[0] <= M) }; }
/** Typical spread of one home's change between the two readings, in % of mean use (from the printed t values, all four cells). */
export const CHANGE_SD = (() => { let n = 0, s = 0; for (const a of ['above', 'below']) for (const f of ['plain', 'face']) { const c = cell('short', a, f); n += c.n; s += c.n * c.se ** 2 * c.n; } return (100 * Math.sqrt(s / n)) / HOMES.mean; })();
/** 95% half-width (in % of use) of a trial with half its homes in a control group. */
export const trialError = (homes) => (1.96 * 2 * CHANGE_SD) / Math.sqrt(homes);
/** Chance that such a trial shows a true saving of `effect` % beyond its 95% error, and the homes needed for a chance of 50 or 80%. */
export const power = (homes, effect) => Phi((1.96 * effect) / trialError(homes) - 1.96);
export const homesFor = (effect, chance) => ((2 * CHANGE_SD * (1.96 + { 50: 0, 80: 0.8416 }[chance])) / effect) ** 2;
/** Saving in % at year t: full while reports come, then decaying by a share per year. */
export const saving = (t, stop, decay, full) => (t <= stop ? full : full * (1 - decay) ** (t - stop));
/** Saving added up from the stop until year `end`, in % × years. */
export const savedAfter = (years, decay, full) => (decay === 0 ? full * years : (full * (1 - (1 - decay) ** years)) / -Math.log(1 - decay));

/* ── 8.6 ── */
/** Wilson 95% interval of a share x/n when neighbouring shoppers count for less: n is divided by `alike`. */
export function wilson(x, n, alike = 1) { const m = n / alike, p = x / n, z = 1.96, d = 1 + (z * z) / m, c = (p + (z * z) / (2 * m)) / d, h = (z / d) * Math.sqrt((p * (1 - p)) / m + (z * z) / (4 * m * m)); return [Math.max(0, c - h), Math.min(1, c + h)]; }
export const JAM_VIEWS = { stop: ['stopped', 'passed'], buy: ['bought', 'stopped'], all: ['bought', 'passed'] };
/** The two shares, their intervals and the Newcombe 95% interval of the difference (24 jams minus 6 jams). */
export function jam(view, alike = 1) { const [top, base] = JAM_VIEWS[view], one = (k) => { const x = JAM[k][top], n = JAM[k][base]; return { x, n, p: x / n, ci: wilson(x, n, alike) }; }, many = one('many'), few = one('few'), d = many.p - few.p; return { many, few, d, lo: d - Math.hypot(many.p - many.ci[0], few.ci[1] - few.p), hi: d + Math.hypot(many.ci[1] - many.p, few.p - few.ci[0]) }; }
/** Pearson's chi-square of a 2×2 table. */
export function chi2(a, b, c, d) { const n = a + b + c + d; return (n * (a * d - b * c) ** 2) / ((a + b) * (c + d) * (a + c) * (b + d)); }

/** Random-effects mean (DerSimonian–Laird). */
export function pool(y, v) { const k = y.length; if (!k) return null; let w = 0, w2 = 0, wy = 0; for (let i = 0; i < k; i++) { const q = 1 / v[i]; w += q; w2 += q * q; wy += q * y[i]; } let Q = 0; for (let i = 0; i < k; i++) Q += (y[i] - wy / w) ** 2 / v[i]; const tau2 = k > 1 ? Math.max(0, (Q - (k - 1)) / (w - w2 / w)) : 0; let s = 0, sy = 0; for (let i = 0; i < k; i++) { const q = 1 / (v[i] + tau2); s += q; sy += q * y[i]; } const outside = y.filter((x, i) => Math.abs(x - sy / s) > 1.96 * Math.sqrt(v[i])).length; return { k, mean: sy / s, se: 1 / Math.sqrt(s), tau: Math.sqrt(tau2), I2: Q > 0 ? Math.max(0, 1 - (k - 1) / Q) : 0, Q, outside }; }
/** An invented literature: 63 tests, 5,036 people as in the 2010 review. d > 0 means that more options did harm. In hard choices the true effect is +gap/2, in easy ones −gap/2, plus a spread between tests. */
export function tests(gap, hardShare, spread, seed) { const r = rng(seed), k = REVIEW.conditions, raw = Array.from({ length: k }, () => Math.exp(0.6 * r.normal())), total = raw.reduce((a, b) => a + b), left = REVIEW.people - 20 * k, order = Array.from({ length: k }, (_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), hard = new Set(order.slice(0, Math.round(k * hardShare))); return raw.map((w, i) => { const n = Math.round(20 + (left * w) / total), se = 2 / Math.sqrt(n), h = hard.has(i), truth = (h ? 1 : -1) * gap / 2 + spread * r.normal(); return { n, se, hard: h, truth, d: truth + se * r.normal() }; }); }

/** Freeman–Tukey angle of a share x out of n (average of the two arcsines) and its variance. */
export const angle = (p, n) => 0.5 * (Math.asin(Math.sqrt((p * n) / (n + 1))) + Math.asin(Math.sqrt((p * n + 1) / (n + 1)))), angleVar = (n) => 1 / (4 * n + 2);
/** Mixed-effects line of the angle on set size (or on its log), between-study variance by REML (golden section on its logarithm). */
export function line(rows, map = (x) => x) {
  const y = rows.map((r) => angle(r[3], r[2])), v = rows.map((r) => angleVar(r[2])), x = rows.map((r) => map(r[1])), k = rows.length;
  const fit = (l) => { const t = Math.exp(l); let s = 0, sx = 0, sy = 0, xx = 0, xy = 0, lw = 0; for (let i = 0; i < k; i++) { const w = 1 / (v[i] + t); s += w; sx += w * x[i]; sy += w * y[i]; xx += w * x[i] * x[i]; xy += w * x[i] * y[i]; lw += Math.log(w); } const D = s * xx - sx * sx, b = (s * xy - sx * sy) / D, a = (sy - b * sx) / s; let q = 0; for (let i = 0; i < k; i++) q += (y[i] - a - b * x[i]) ** 2 / (v[i] + t); return { a, b, se: Math.sqrt(s / D), tau2: t, f: 0.5 * (-lw + Math.log(D) + q), cov: [xx / D, -sx / D, s / D] }; };
  let lo = -14, hi = 0; const g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 60; i++) { const a = hi - g * (hi - lo), b = lo + g * (hi - lo); if (fit(a).f < fit(b).f) hi = b; else lo = a; } const z = fit((lo + hi) / 2), back = (u) => Math.sin(Math.min(Math.PI / 2, Math.max(0, u))) ** 2;
  return { ...z, at: (n) => back(z.a + z.b * map(n)), band: (n) => { const q = map(n), m = z.a + z.b * q, e = 1.96 * Math.sqrt(z.cov[0] + 2 * q * z.cov[1] + q * q * z.cov[2]); return [back(m - e), back(m + e)]; } };
}
export const GIVING_SETS = { all: () => true, one: (r) => r[0].startsWith('Scheibehenne'), inside: (r) => r[0].startsWith('Soyer'), small: (r) => r[2] < 400 };
export const giving = (set) => GIVING.filter(GIVING_SETS[set]);

/* ── 8.9 ── */
const quantile = (q, u) => { const t = u * (q.length - 1), i = Math.min(q.length - 2, Math.floor(t)); return Math.exp(Math.log(q[i]) + (t - i) * Math.log(q[i + 1] / q[i])); };
/** Trials drawn from the fitted model: effects as in one set of trials, sizes (standard errors, number of arms) as in one set. `even` spreads sizes and bells evenly (a low-discrepancy sequence), for steadier averages. */
export function trials(effects, sizes, count, seed, even = false) { const r = rng(seed), F = FITTED[effects], Z = PILES[sizes], arms = Z.arms.flatMap(([a, n]) => Array(n).fill(a)), out = []; for (let i = 0; i < count; i++) { const pick = (g) => (even ? (0.5 + i * g) % 1 : r()), k = arms[Math.floor(pick(0.8191725134) * arms.length)], se = quantile(Z.se, pick(0.6710436067)), [m, between, within] = F.bells[pick(0.5497004779) < F.first ? 0 : 1], base = m + between * r.normal(), y = []; for (let j = 0; j < k; j++) y.push(base + within * r.normal() + se * r.normal()); out.push({ se, y, seen: y.some((q) => q / se >= 1.96), luck: r() }); } return out; }
/** Mean of all arms, and mean of the published ones when a trial without a positive significant arm is published with chance g. `expected` uses the chance itself instead of a draw. */
export function sums(list) { let a = 0, n = 0, b = 0, m = 0, t = 0; for (const q of list) { const s = q.y.reduce((x, y) => x + y, 0); if (q.seen) { a += s; n += q.y.length; t++; } else { b += s; m += q.y.length; } } return { all: (a + b) / (n + m), mean: (g) => (a + g * b) / (n + g * m), trials: list.length, seen: t, out: (g) => (t + g * (list.length - t)) / list.length }; }
export const journalOf = (list, g) => list.filter((q) => q.seen || q.luck < g);
export const armMean = (list) => { let s = 0, n = 0; for (const q of list) for (const y of q.y) { s += y; n++; } return s / n; };

const place = (x) => { const t = Math.min(1, Math.max(WEIGHTS[0], x)); let i = 0; while (i < WEIGHTS.length - 2 && t > WEIGHTS[i + 1]) i++; return [i, (t - WEIGHTS[i]) / (WEIGHTS[i + 1] - WEIGHTS[i])]; };
const read = (T, a, b) => { const [i, s] = place(a), [j, t] = place(b); return (1 - s) * ((1 - t) * T[i][j] + t * T[i][j + 1]) + s * ((1 - t) * T[i + 1][j] + t * T[i + 1][j + 1]); };
/** Selection model at two publication weights (read between table points; exact at the best fit): mean effect, loss of log-likelihood, and the number of effects that must have been measured. */
export function undo(group, some, wrong) { const g = SELECTION[group], [s, n, w] = g.counts, top = Math.abs(some - g.best.some) < 1e-6 && Math.abs(wrong - g.best.wrong) < 1e-6; return { mu: top ? g.best.mu : read(g.mu, some, wrong), gap: read(g.gap, some, wrong), measured: s + n / some + w / wrong }; }
/** Two free weights: a fit is rejected at 5% if its log-likelihood lies 3.00 below the best (half of 5.99). */
export const REJECT = 2.996;
