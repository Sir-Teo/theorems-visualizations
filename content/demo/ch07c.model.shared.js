// Models for DEMO 7.8 to 7.10: stable and projected age structures, births with a feedback from cohort size, and growth rates.
import { AGE_YEARS, GROWTH, LONG, PAST, PEOPLE, TABLES, US } from './ch07c.data.shared.js';

const { exp, log, sqrt } = Math;
export const G = 21, SRB = 1.055;
export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const memo = (make) => { const box = new Map(); return (...args) => { const key = args.join('|'); if (!box.has(key)) { if (box.size > 400) box.clear(); box.set(key, make(...args)); } return box.get(key); }; };
/** Bisection for a function that changes sign once between lo and hi. */
export function root(f, lo, hi, n = 60) { const up = f(hi) > 0; for (let i = 0; i < n; i++) { const m = (lo + hi) / 2; if (f(m) > 0 === up) hi = m; else lo = m; } return (lo + hi) / 2; }

/* ── 7.8 Age structure. Five-year groups; people are spread evenly inside a group. ── */
/** People of age x or more; the first group of n starts at age `from`. */
export function above(n, x, from = 0) { const k = (x - from) / 5, i = clamp(Math.floor(k), 0, n.length - 1); let s = n[i] * (1 - clamp(k - i, 0, 1)); for (let j = i + 1; j < n.length; j++) s += n[j]; return s; }
export function median(n) { const half = sum(n) / 2; let c = 0, i = 0; while (c + n[i] < half) c += n[i++]; return 5 * i + (5 * (half - c)) / n[i]; }
/** Percent aged `border` or more, and such people per 100 aged 15 to `border`. */
export const oldShare = (n, border = 65) => (100 * above(n, border)) / sum(n);
export const oldRatio = (n, border = 65, from = 0) => { const old = above(n, border, from); return (100 * old) / (above(n, 15, from) - old); };

const both = (m, w) => (sum(w) + SRB * sum(m)) / (1 + SRB) / 2000;
/** Years of life expected at birth, both sexes. */
export const TABLE_E0 = TABLES.map(([, , m, w]) => both(m, w));
export const E0 = [TABLE_E0[0], TABLE_E0[3]];
/** A life table for every life expectancy: a mixture of the two nearest of the four tables. */
export function tableAt(e0) { const e = clamp(e0, ...E0); let i = 0; while (i < 2 && e > TABLE_E0[i + 1]) i++; const u = (e - TABLE_E0[i]) / (TABLE_E0[i + 1] - TABLE_E0[i]), mix = (k) => TABLES[i][k].map((x, a) => x + u * (TABLES[i + 1][k][a] - x)); return { m: mix(2), w: mix(3) }; }
/** Shape of births by age: India 1990, scaled to one child per woman. */
const pad = (f) => Array.from({ length: G }, (_, a) => (a >= 2 && a <= 10 ? f[a - 2] / 1000 : 0));
const INDIA = pad(PAST.India.f[PAST.India.years.indexOf(1990)]), SHAPE = INDIA.map((x) => x / (5 * sum(INDIA)));
const mid = (a) => 5 * a + 2.5;
/** The stable population of constant rates: growth rate r a year, men and women by age. */
export const stable = memo((tfr, e0) => {
  const T = tableAt(e0), g = SHAPE.map((s, a) => (tfr * s * T.w[a]) / 1e4 * 5 / (1 + SRB)), F = (r) => { let v = 0; for (let a = 2; a < 11; a++) v += g[a] * exp(-r * mid(a)); return v; };
  const r = root((q) => F(q) - 1, -0.15, 0.15), z = (l, k) => l.map((x, a) => k * x * exp(-r * mid(a))), men = z(T.m, SRB), women = z(T.w, 1), n = men.map((x, a) => x + women[a]);
  return { r, men, women, n, total: sum(n), median: median(n), old: oldShare(n), nrr: F(0) };
});

/** Closed projection from PAST[area].start[from] to 2020. fert, mort: the share (0 to 1) of the change of rates since then that is let through. */
export const counterfactual = memo((area, from, fert, mort) => {
  const P = PAST[area], at = (y) => P.years.indexOf(y), i0 = at(from), out = []; let [men, women] = P.start[from];
  const mix = (a, b, u) => a.map((x, k) => x + u * (b[k] - x)), note = (y) => { const n = men.map((x, a) => x + women[a]); out.push({ year: y, old: oldShare(n), median: median(n), total: sum(n) }); }; note(from);
  for (let y = from; y < 2020; y += 5) {
    const i = at(y + 2), f = pad(mix(P.f[i0], P.f[i], fert)), Lm = mix(P.m[i0], P.m[i], mort), Lw = mix(P.w[i0], P.w[i], mort);
    const age = (n, L) => { const o = new Array(G).fill(0); for (let a = 1; a < 20; a++) o[a] = L[a - 1] ? (n[a - 1] * L[a]) / L[a - 1] : 0; o[20] = !(L[19] + L[20]) ? 0 : ((n[19] + n[20]) * L[20]) / (L[19] + L[20]); return o; };
    const w2 = age(women, Lw), m2 = age(men, Lm), births = 5 * sum(f.map((x, a) => (x * (women[a] + w2[a])) / 2)); w2[0] = (births / (1 + SRB)) * (Lw[0] / 1e4); m2[0] = (births * SRB / (1 + SRB)) * (Lm[0] / 1e4); men = m2; women = w2; note(y + 5);
  }
  return out;
});
export const observed = (area, from) => PAST[area].seen.map((x, i) => ({ year: 1950 + 5 * i, old: x })).filter((q) => q.year >= from);
/** Children per woman and life expectancy in the years of PAST. */
export const rates = (area) => PAST[area].years.map((y, i) => ({ year: y, tfr: (5 * sum(PAST[area].f[i])) / 1000, e0: both(PAST[area].m[i], PAST[area].w[i]) }));

export const border = (year, start, rise) => start + ((year - 1950) / 10) * rise;
/** Old-age ratio through the years, when the border moves. */
export const ratios = memo((region, start, rise) => AGE_YEARS.map((y, i) => [y, oldRatio(PEOPLE[region][i], border(y, start, rise), 15)]));
/** The border that keeps the ratio at its value of 1950 with border `start`. */
export const steady = memo((region, start) => { const goal = oldRatio(PEOPLE[region][0], start, 15); return AGE_YEARS.map((y, i) => [y, root((x) => goal - oldRatio(PEOPLE[region][i], x, 15), 40, 100)]); });

/* ── 7.9 Births that answer to the size of the parents' cohort ── */
export const MEAN = 27, FIRST = 15, LAST = 45;
/** Share of a person's children born at each age 15 to 45: a normal curve about 27, cut and rescaled. */
export const ageing = memo((sd) => { const f = Array.from({ length: LAST - FIRST + 1 }, (_, i) => exp(-((FIRST + i - MEAN) ** 2) / (2 * sd * sd))), s = sum(f); return f.map((x) => x / s); });
/** Children per head of a cohort of size x (1 = normal), for elasticity −beta at x = 1. */
export const answer = (x, beta, form) => (form === 'power' ? x ** -beta : 2 / (1 + x ** (2 * beta)));
export const HIGH = 3, LOW = 1 / 3;
/** Births from year 0: five years with `boom` extra, then B(t) = Σ f(a) B(t−a) m(B(t−a)). Stops outside [LOW, HIGH]. */
export const births = memo((beta, sd, form, boom, years = 330) => {
  const f = ageing(sd), B = new Array(LAST).fill(1), at = (t) => B[t + LAST];
  for (let t = 0; t <= years; t++) { if (t < 5) { B.push(1 + boom); continue; } let s = 0; for (let i = 0; i < f.length; i++) { const x = at(t - FIRST - i); s += f[i] * x * answer(x, beta, form); } B.push(s); if (s > HIGH || s < LOW) return { path: B.slice(LAST), left: t }; }
  return { path: B.slice(LAST), left: null };
});
/** Σ f(a) e^(−sa) and its derivative for s = u + iw. */
function phi(sd, u, w) { let a = 0, b = 0, c = 0, d = 0; ageing(sd).forEach((p, i) => { const x = FIRST + i, q = p * exp(-u * x), re = q * Math.cos(w * x), im = -q * Math.sin(w * x); a += re; b += im; c -= x * re; d -= x * im; }); return [a, b, c, d]; }
/** The smallest beta at which small swings no longer die out, and their period there. */
export const threshold = memo((sd) => { const w = root((q) => phi(sd, 0, q)[1], (0.75 * Math.PI) / MEAN, (1.25 * Math.PI) / MEAN); return { beta: 1 - 1 / phi(sd, 0, w)[0], period: (2 * Math.PI) / w }; });
/** The slowest-fading wave of the linear law (1−beta) φ(s) = 1: period in years and factor from one crest to the next. Null for beta = 1. */
export const wave = memo((beta, sd) => {
  const k = 1 - beta; if (Math.abs(k) < 1e-9) return null; let best = null;
  for (let j = 1; j <= 24; j++) { let u = log(Math.abs(k)) / MEAN, w = 0.02 * j; for (let n = 0; n < 60; n++) { const [a, b, c, d] = phi(sd, u, w), x = k * a - 1, y = k * b, p = k * c, q = k * d, z = p * p + q * q; u -= (x * p + y * q) / z; w -= (y * p - x * q) / z; if (!Number.isFinite(u + w) || Math.abs(u) > 1) break; }
    if (!Number.isFinite(u + w) || w < 0.03 || w > 0.5) continue; const [a, b] = phi(sd, u, w); if (Math.hypot(k * a - 1, k * b) < 1e-9 && (!best || u > best.u + 1e-12)) best = { u, w }; }
  return best && { period: (2 * Math.PI) / best.w, factor: exp((best.u * 2 * Math.PI) / best.w), u: best.u };
});

export function fit(xs, ys) { const n = xs.length, a = sum(xs) / n, b = sum(ys) / n; let p = 0, q = 0, s = 0; xs.forEach((x, i) => { p += (x - a) ** 2; q += (ys[i] - b) ** 2; s += (x - a) * (ys[i] - b); }); const slope = s / p; return { slope, cut: b - slope * a, r: s / sqrt(p * q), at: (x) => b + slope * (x - a) }; }
/** Line through the US years 1950 to `last`; correlations up to and after that year (null if fewer than 5 years are left). */
export const usFit = memo((last) => { const k = last - 1949, one = US.slice(0, k), two = US.slice(k), L = fit(one.map((q) => q[0]), one.map((q) => q[1])); return { ...L, after: two.length >= 5 ? fit(two.map((q) => q[0]), two.map((q) => q[1])).r : null, line: US.map((q) => L.at(q[0])) }; });

/* ── 7.10 Growth ── */
/** Yearly figures of the world, or of the world without China. rate: 100 ln(next January / this January); births and deaths per 100 people. */
export const record = memo((without) => {
  const { world: W, china: C } = GROWTH, k = without ? 1 : 0, jan = W.jan.map((x, i) => x - k * C.jan[i]);
  return Array.from({ length: 151 }, (_, i) => { const add = jan[i + 1] - jan[i], rate = 100 * log(jan[i + 1] / jan[i]), people = Math.abs(rate) > 1e-9 ? (100 * add) / rate : jan[i]; return { year: 1950 + i, jan: jan[i], people, add, rate, births: (100 * (W.b[i] - k * C.b[i])) / people, deaths: (100 * (W.d[i] - k * C.d[i])) / people }; });
});
export const top = (rows, key) => rows.reduce((b, q) => (q[key] > b[key] ? q : b));
/** Growth rate r0 (% a year) in year t0, falling by `fall` points every ten years. */
export function falling(p0, t0, r0, fall) {
  const r = r0 / 100, k = fall / 1000, rate = (t) => r - k * (t - t0), people = (t) => p0 * exp(r * (t - t0) - (k * (t - t0) ** 2) / 2);
  return { rate: (t) => 100 * rate(t), people, add: (t) => rate(t) * people(t), addTop: k === 0 ? null : r > sqrt(k) ? t0 + (r - sqrt(k)) / k : t0, peopleTop: k === 0 ? null : t0 + r / k };
}
/** Mean growth between listed years: reconstructions before 1950, then UN years in steps of five. */
export const eras = (() => { const w = record(false), un = [...Array.from({ length: 15 }, (_, i) => 1950 + 5 * i), 2024].map((y) => [y, w[y - 1950].jan]), join = (a, sure) => a.slice(1).map((q, i) => ({ from: a[i][0], to: q[0], sure, people: sqrt(a[i][1] * q[1]), rate: (100 * log(q[1] / a[i][1])) / (q[0] - a[i][0]) })); return [...join([...LONG, un[0]], false), ...join(un, true)]; })();
/** The law “rate = c times people”, started at p0 billion in t0; c in % a year per billion. It has no value from `end` on. */
export const hyperbola = (p0, t0, c) => ({ end: t0 + 100 / (c * p0), at: (t) => p0 / (1 - (c / 100) * p0 * (t - t0)) });
