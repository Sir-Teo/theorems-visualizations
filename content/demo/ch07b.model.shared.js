// Models for DEMO 7.4–7.7: no drawing here. Data: ch07b.data.shared.js.
import * as D from './ch07b.data.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const mean = (a) => sum(a) / a.length;
const nums = (s) => s.split(' ').map(Number);

/* ── 7.4 The demographic transition ── */
/** Yearly births and deaths per 1,000 people. Sweden: counts divided by the mean of two year-ends. */
const swedish = (() => { const b = nums(D.SWEDEN.births), d = nums(D.SWEDEN.deaths), p = nums(D.SWEDEN.people), years = b.map((_, i) => D.SWEDEN.from + i), mid = p.map((x, i) => (i ? (x + p[i - 1]) / 2 : x - (b[0] - d[0]) / 2)); return { years, b: b.map((x, i) => (1000 * x) / mid[i]), d: d.map((x, i) => (1000 * x) / mid[i]), people: p }; })();
const yearly = (u) => { const b = nums(u.b); return { years: b.map((_, i) => u.from + i), b, d: nums(u.d) }; };
/** Ten-year means, centred; at the ends only the years there are. */
export function smooth(years, x, width = 10) { return years.map((y) => { let s = 0, n = 0; for (let i = 0; i < years.length; i++) if (years[i] >= y - width / 2 && years[i] < y + width / 2) { s += x[i]; n++; } return s / n; }); }
/** First and last year that the ten-year mean at year y uses. */
export function windowOf(years, y, width = 10) { const used = years.filter((t) => t >= y - width / 2 && t < y + width / 2); return [used[0], used.at(-1)]; }
const COUNTRY = { ENG: 'England and Wales', SWE: 'Sweden', IND: 'India', NGA: 'Nigeria' };
export const NATIONS = Object.fromEntries(Object.keys(COUNTRY).map((k) => {
  if (k === 'ENG') { const rows = D.ENGLAND, years = rows.map((r) => (r[0] === 1941 ? 1945 : r[0] + 4.5)); return [k, { name: COUNTRY[k], years, b: rows.map((r) => r[1] ?? NaN), d: rows.map((r) => r[2]), B: rows.map((r) => r[1] ?? NaN), D: rows.map((r) => r[2]), decades: true }]; }
  const z = k === 'SWE' ? swedish : yearly(k === 'IND' ? D.UN.India : D.UN.Nigeria); return [k, { name: COUNTRY[k], ...z, B: smooth(z.years, z.b), D: smooth(z.years, z.d) }];
}));
/** Value of a series at any year inside it, by straight lines; NaN outside. */
export function valueAt(years, x, t) { const n = years.length; if (t < years[0] || t > years[n - 1]) return NaN; let i = 0; while (i < n - 2 && years[i + 1] < t) i++; const f = (t - years[i]) / (years[i + 1] - years[i]); return x[i] + f * (x[i + 1] - x[i]); }
/** The year after which the ten-year mean stays below the level to the end of the record.
 *  { year } or { state: 'early' } (never above in the record) or { state: 'open' } (still above at the end). */
export function lastBelow(years, x, level) { let n = years.length - 1; while (n >= 0 && !Number.isFinite(x[n])) n--; if (x[n] >= level) return { state: 'open' }; let i = n; while (i >= 0 && Number.isFinite(x[i]) && x[i] < level) i--; if (i < 0 || !Number.isFinite(x[i])) return { state: 'early' }; return { year: years[i] + ((x[i] - level) / (x[i] - x[i + 1])) * (years[i + 1] - years[i]) }; }
export function delayAt(key, level) { const c = NATIONS[key], d = lastBelow(c.years, c.D, level), b = lastBelow(c.years, c.B, level); return { d, b, delay: d.year !== undefined && b.year !== undefined ? b.year - d.year : null }; }
/** Factor by which births minus deaths alone multiply the population between the first and the last year with both rates. */
export function naturalFactor(key, to = Infinity) { const c = NATIONS[key]; let s = 0; for (let i = 0; i < c.years.length; i++) if (Number.isFinite(c.b[i]) && c.years[i] <= to) s += ((c.b[i] - c.d[i]) / 1000) * (c.decades ? (i === c.years.length - 1 ? 9 : 10) : 1); return Math.exp(s); }

/** A made-up transition. Both rates fall on straight lines; deaths start to fall in year 0. Times in years, rates per 1,000. */
export function transition({ high = 35, low = 10, end = low, deathYears = 100, start = 60, birthYears = 80 }) {
  const ramp = (t, a, w, x, y) => (t <= a ? x : t >= a + w ? y : x + ((t - a) / w) * (y - x)), d = (t) => ramp(t, 0, deathYears, high, low), b = (t) => ramp(t, start, birthYears, high, end);
  const knots = [0, deathYears, start, start + birthYears].sort((p, q) => p - q), last = knots[3], first = knots[0], delay = start + birthYears / 2 - deathYears / 2;
  /** log of the multiple at time t since the first change, exact for straight pieces */
  const grown = (t) => { let s = 0; const cuts = [first, ...knots.filter((k) => k > first && k < t), t]; if (t <= first) return 0; for (let i = 1; i < cuts.length; i++) s += ((cuts[i] - cuts[i - 1]) * (b(cuts[i]) - d(cuts[i]) + b(cuts[i - 1]) - d(cuts[i - 1]))) / 2000; return s; };
  return { b, d, first, last, delay, grown, factor: Math.exp(grown(last)), rule: Math.exp(((high - low) * delay) / 1000), after: end - low };
}

/* ── 7.5 Economics or diffusion? A made-up country ── */
export function rng(seed) { let a = seed >>> 0; const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); return r; }
export const LAND = { w: 24, h: 16, n: 384 };
const { w: W, h: H, n: N } = LAND;
const standard = (x) => { const m = mean(x), s = Math.sqrt(mean(x.map((y) => (y - m) ** 2))); return x.map((y) => (y - m) / s); };
function blur(x, times) { let a = x; for (let k = 0; k < times; k++) a = a.map((_, i) => { const c = i % W, r = (i / W) | 0; let s = 0, n = 0; for (const [p, q] of [[c, r], [c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1]]) if (p >= 0 && p < W && q >= 0 && q < H) { s += a[q * W + p]; n++; } return s / n; }); return a; }
/** Language of each district: 0 west, 1 east, 192 districts each, with a winding border. */
export const LANGUAGE = (() => { const score = Array.from({ length: N }, (_, i) => (i % W) + 2.2 * Math.sin(((i / W) | 0) * 0.55 + 0.6)), order = score.map((_, i) => i).sort((a, b) => score[a] - score[b] || a - b), out = Array(N).fill(0); order.slice(N / 2).forEach((i) => { out[i] = 1; }); return out; })();
const BUMPS = (() => { const r = rng(75), raw = standard(blur(Array.from({ length: N }, () => r.normal()), 3)), rest = [0, 1].map((g) => mean(raw.filter((_, i) => LANGUAGE[i] === g))); return standard(raw.map((x, i) => x - rest[LANGUAGE[i]])); })();
const NOISE = (() => { const r = rng(1890); return standard(Array.from({ length: N }, () => r.normal())); })();
/** Schooling in per cent. tie: 0 = not linked to language, 1 = decided by it. */
export const schooling = (tie) => { const g = LANGUAGE.map((l) => (l ? -1 : 1)), free = Math.sqrt(1 - tie * tie); return g.map((x, i) => 22 + 7 * (tie * x + free * BUMPS[i])); };
/** Years until word from one district in the far west has come to each district; crossing the border costs extra. */
export const REACH = (() => { const r = rng(1870), cost = Array.from({ length: N }, () => 0.6 + 0.8 * r()), t = Array(N).fill(Infinity), done = Array(N).fill(false); t[8 * W + 2] = 0; for (;;) { let i = -1; for (let j = 0; j < N; j++) if (!done[j] && t[j] < Infinity && (i < 0 || t[j] < t[i])) i = j; if (i < 0) break; done[i] = true; const c = i % W, q = (i / W) | 0; for (const [a, b] of [[c - 1, q], [c + 1, q], [c, q - 1], [c, q + 1]]) if (a >= 0 && a < W && b >= 0 && b < H) { const j = b * W + a, e = (cost[i] + cost[j]) / 2 + (LANGUAGE[i] === LANGUAGE[j] ? 0 : 12); if (t[i] + e < t[j]) t[j] = t[i] + e; } } return t; })();
const REACH_Z = standard(REACH);
/** Year in which births inside marriage have fallen by 10%: the mix says how much of the cause is contact (0 to 1). */
export const dates = (tie, mix) => { const s = schooling(tie), z = s.map((x) => (x - 22) / 7), raw = z.map((x, i) => (1 - mix) * -x + mix * REACH_Z[i]), k = standard(raw); return k.map((x, i) => 1900 + 11 * x + 3 * NOISE[i]); };
/** Ordinary least squares with a constant. Returns coefficients (constant first), standard errors and R². */
export function ols(xs, y) {
  const n = y.length, p = xs.length + 1, my = mean(y), ms = xs.map(mean), A = xs.map((a, i) => xs.map((b, j) => { let s = 0; for (let k = 0; k < n; k++) s += (a[k] - ms[i]) * (b[k] - ms[j]); return s; })), c = xs.map((a, i) => { let s = 0; for (let k = 0; k < n; k++) s += (a[k] - ms[i]) * (y[k] - my); return s; });
  const det = xs.length === 1 ? A[0][0] : A[0][0] * A[1][1] - A[0][1] ** 2, size = xs.length === 1 ? 1 : A[0][0] * A[1][1]; if (!(det > 1e-9 * size) || n <= p) return null;
  const inv = xs.length === 1 ? [[1 / det]] : [[A[1][1] / det, -A[0][1] / det], [-A[0][1] / det, A[0][0] / det]], b = inv.map((row) => sum(row.map((v, j) => v * c[j]))); let sse = 0, sst = 0; for (let k = 0; k < n; k++) { let e = y[k] - my; sst += e * e; for (let j = 0; j < b.length; j++) e -= b[j] * (xs[j][k] - ms[j]); sse += e * e; }
  const s2 = sse / (n - p); return { b, a: my - sum(b.map((v, j) => v * ms[j])), se: inv.map((row, j) => Math.sqrt(s2 * row[j])), r2: 1 - sse / sst, df: n - p };
}
/** What the reader can learn from the map: schooling and date, inside each language and in all. */
export function readMap(tie, mix) { const s = schooling(tie), t = dates(tie, mix), l = LANGUAGE, parts = [0, 1].map((g) => { const at = l.map((x, i) => (x === g ? i : -1)).filter((i) => i >= 0), xs = at.map((i) => s[i]), ys = at.map((i) => t[i]); return { mean: mean(ys), fit: tie > 0.9999 ? null : ols([xs], ys), lo: Math.min(...xs), hi: Math.max(...xs) }; }); return { s, t, parts, lang: ols([l], t).r2, school: ols([s], t).r2, both: tie > 0.9999 ? null : ols([s, l], t), gap: parts[1].mean - parts[0].mean }; }

/** Merging: a level of births inside marriage with known effects of schooling and language. */
export const SIZES = [1, 2, 4, 8, 16, 32], TRUE = { school: -0.8, language: 6, noise: 9, tie: 0.5 };
const T975 = { 381: 1.9662, 189: 1.9726, 93: 1.9858, 45: 2.0141, 21: 2.0796, 9: 2.2622 };
const TILE = { 1: [1, 1], 2: [2, 1], 4: [2, 2], 8: [4, 2], 16: [4, 4], 32: [8, 4] };
/** Block number of each district. how: 'near' tiles of the map, 'random', 'language' random inside each language. */
export function blocks(how, size, seed) {
  if (how === 'near') { const [a, b] = TILE[size]; return Array.from({ length: N }, (_, i) => Math.floor(((i / W) | 0) / b) * (W / a) + Math.floor((i % W) / a)); }
  const r = rng(seed * 7919 + size), order = Array.from({ length: N }, (_, i) => [i, how === 'language' ? LANGUAGE[i] * 2 + r() : r()]).sort((p, q) => p[1] - q[1]), out = Array(N); order.forEach(([i], k) => { out[i] = Math.floor(k / size); }); return out;
}
const merge = (x, id, size) => { const s = new Float64Array(N / size); for (let i = 0; i < N; i++) s[id[i]] += x[i]; return Array.from(s, (v) => v / size); };
const LEVEL_SCHOOL = schooling(TRUE.tie);
export const levels = (seed) => { const r = rng(seed * 104729 + 3); return LEVEL_SCHOOL.map((s, i) => 62 + TRUE.school * (s - 22) + TRUE.language * (LANGUAGE[i] - 0.5) + TRUE.noise * r.normal()); };
/** One made-up country with this seed, merged into blocks. */
export function mergeFit(how, size, seed) { const id = blocks(how, size, seed), y = merge(levels(seed), id, size), s = merge(LEVEL_SCHOOL, id, size), l = merge(LANGUAGE, id, size), fit = ols([s, l], y), t = T975[fit.df]; return { id, y, s, l, ...fit, t, found: fit.b.map((b, j) => Math.abs(b) > t * fit.se[j]) }; }
/** Out of `runs` countries with the same true effects: in how many does the 5% test find each effect? */
export function power(how, size, runs = 200) { const hit = [0, 0]; for (let k = 1; k <= runs; k++) mergeFit(how, size, 1000 + k).found.forEach((f, j) => { hit[j] += f ? 1 : 0; }); return hit; }
/** 47 Swiss districts about 1888: our own regression results. */
export const SWISS = { cells: D.SWISS_CELLS, fits: D.SWISS_FITS, sd: { religion: 41.705, schooling: 9.615, farming: 22.711 }, names: { religion: ['religion'], schooling: ['schooling'], both: ['religion', 'schooling'], farming: ['religion', 'schooling', 'farming'] } };
export const SWISS_T = { 47: { 1: 2.0141, 2: 2.0154, 3: 2.0167 }, 24: { 1: 2.0739, 2: 2.0796, 3: 2.086 }, 16: { 1: 2.1448, 2: 2.1604, 3: 2.1788 }, 12: { 1: 2.2281, 2: 2.2622, 3: 2.306 }, 8: { 1: 2.4469, 2: 2.5706, 3: 2.7764 } };

/* ── 7.6 The second demographic transition ── */
export const YEARS = D.FAMILY_YEARS, FAMILY = D.FAMILY;
export const BREAKS = ['FRA', 'GRC', 'NLD']; // a jump in one year between 2020 and 2023: marked as a break by Eurostat for Greece only, read as one by us for the other two
export const FIXED = Object.keys(FAMILY).filter((c) => YEARS.every((y, i) => y < 1975 || y > 2020 || FAMILY[c][2][i]));
export const REGIONS = { nordic: 'Nordic', west: 'western Europe', south: 'southern Europe', east: 'eastern Europe', asia: 'Japan', other: 'other' };
export const at = (c, year) => FAMILY[c][2][YEARS.indexOf(year)] || null;
export function correlation(pts) { const mx = mean(pts.map((p) => p[0])), my = mean(pts.map((p) => p[1])); let a = 0, b = 0, c = 0; for (const [x, y] of pts) { a += (x - mx) ** 2; b += (y - my) ** 2; c += (x - mx) * (y - my); } const r = c / Math.sqrt(a * b), z = Math.atanh(r), h = 1.95996 / Math.sqrt(pts.length - 3); return { r, slope: c / a, icept: my - (c / a) * mx, lo: Math.tanh(z - h), hi: Math.tanh(z + h), n: pts.length }; }
export const across = (year, without = '') => correlation(FIXED.filter((c) => FAMILY[c][1] !== without).map((c) => at(c, year)));
export const FAMILY_FIXED_YEARS = YEARS.filter((y) => y >= 1975 && y <= 2020);
/** The four boxes: fertility below `low`, share above `high`. */
export function boxes(year, low, high) { const out = { both: [], onlyLow: [], onlyHigh: [], neither: [] }; for (const c of Object.keys(FAMILY)) { const p = at(c, year); if (!p) continue; const a = p[1] < low, b = p[0] > high; out[a && b ? 'both' : a ? 'onlyLow' : b ? 'onlyHigh' : 'neither'].push(c); } return out; }

/* ── 7.7 Very low fertility ── */
const G = 21, SRB = 1.055;
export const PLACES = { KOR: 'South Korea', JPN: 'Japan', USA: 'United States' };
export const PEOPLE = Object.fromEntries(Object.keys(PLACES).map((k) => { const p = D.PEOPLE[k], f = p.asfr.map((x) => x / 1000), tfr = 5 * sum(f); return [k, { ...p, tfr, unit: f.map((x) => x / tfr) }]; }));
/** The age pattern of births, moved by whole and part groups; earlier < 0 years. */
export function pattern(k, shift = 0) { const u = PEOPLE[k].unit; if (!shift) return u; const s = shift / 5, lo = Math.floor(s), f = s - lo, g = (i) => (i >= 0 && i < G ? u[i] : 0); return u.map((_, i) => (1 - f) * g(i - lo) + f * g(i - lo - 1)); }
/** Daughters that reach the ages of motherhood, per woman, and what follows for ever after. */
export function generation(k, tfr, shift = 0) {
  const u = pattern(k, shift), L = PEOPLE[k].Lw, terms = u.map((x, i) => (tfr * x * L[i]) / (1 + SRB)), nrr = sum(terms), age = sum(terms.map((x, i) => x * (5 * i + 2.5))) / nrr; let lo = -0.2, hi = 0.2; for (let i = 0; i < 80; i++) { const r = (lo + hi) / 2, v = sum(terms.map((x, j) => x * Math.exp(-r * (5 * j + 2.5)))); if (v > 1) lo = r; else hi = r; } const r = (lo + hi) / 2;
  return { nrr, age, r, halving: r < 0 ? Math.LN2 / -r : null, rule: nrr < 1 ? (age * Math.LN2) / Math.log(1 / nrr) : null };
}
export const replacement = (k, shift = 0) => 1 / generation(k, 1, shift).nrr;
/** Five-year steps from 2025. path(year) = children per woman; migrants = thousand a year, aged 20–34, half of them women. */
export function project({ place = 'KOR', path, migrants = 0, steps = 15 }) {
  const { unit, Lm, Lw } = PEOPLE[place]; let m = [...PEOPLE[place].men], w = [...PEOPLE[place].women]; const rows = [{ year: 2025, m, w, total: (sum(m) + sum(w)) / 1000 }];
  const older = (n, L) => { const o = new Array(G).fill(0); for (let i = 1; i < G; i++) o[i] = (n[i - 1] * L[i]) / L[i - 1]; o[G - 1] = ((n[G - 2] + n[G - 1]) * L[G - 1]) / (L[G - 2] + L[G - 1]); return o; };
  for (let k = 0; k < steps; k++) { const f = path(2025 + 5 * k), w2 = older(w, Lw), m2 = older(m, Lm); for (const i of [4, 5, 6]) { w2[i] += (5 * migrants) / 6; m2[i] += (5 * migrants) / 6; } let births = 0; for (let i = 0; i < G; i++) births += (5 * f * unit[i] * (w[i] + w2[i])) / 2; w2[0] = ((births / (1 + SRB)) * Lw[0]) / 5; m2[0] = ((births * SRB) / (1 + SRB)) * (Lm[0] / 5); m = m2; w = w2; rows.push({ year: 2030 + 5 * k, m, w, births: births / 5, total: (sum(m) + sum(w)) / 1000 }); }
  return rows;
}
export const old = (row) => (100 * (sum(row.m.slice(13)) + sum(row.w.slice(13)))) / (1000 * row.total);
/** Low fertility until `year`, replacement after it: sizes then, 75 years later and when all has settled. */
export function waiting(low, year, place = 'KOR') { const rep = replacement(place), rows = project({ place, path: (y) => (y < year ? low : rep), steps: 100 }), i = (year - 2025) / 5; return { rows, then: rows[i].total, later: rows[i + 15].total, final: mean(rows.slice(-8).map((r) => r.total)) }; }
export const UN_KOREA = D.UN_KOREA, KOREA_PAST = D.KOREA_PAST;
