// Pure models for Big History chapter 6. No drawing, no hidden randomness.
import { ENGLAND, EUROPE_SUMMER, CITIES } from './ch06.data.shared.js';

export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

/* ── 6.1, 6.2, 6.7: Malthusian income dynamics ──────────────────────────────
   Births B + β ln y and deaths D − δ ln y per 1000 a year; income y = A N^(−c), y = 1 a reference basket.
   With s = (β+δ)/1000 the log gap x = ln(y/y*) obeys x' = g − c s x when ln A grows at rate g. */
export const birth = (m, y) => m.B + m.beta * Math.log(y);
export const death = (m, y) => m.D - m.delta * Math.log(y);
export const slope = (m) => (m.beta + m.delta) / 1000;
export const restIncome = (m) => Math.exp((m.D - m.B) / (m.beta + m.delta));
/** Closed-form path from income y0 and population 1; t in years. */
export function malthus(m, y0, t, g = 0) {
  const s = slope(m), k = m.c * s, x0 = Math.log(y0 / restIncome(m)), xs = g / k, e = Math.exp(-k * t);
  const x = xs + (x0 - xs) * e, lnN = s * (xs * t + ((x0 - xs) * (1 - e)) / k);
  return { y: restIncome(m) * Math.exp(x), N: Math.exp(lnN), growth: 1000 * s * x };
}
export const halfLife = (m) => Math.LN2 / (m.c * slope(m));
/** Technology multiplied by `jump` at t = 0 from rest (N = 1), then growing at rate g. */
export function techShock(m, jump, g, t) {
  const y = restIncome(m);
  return t < 0 ? { y, N: 1, growth: 0 } : malthus(m, y * jump, t, g);
}

/* ── England, 1209–1869 ───────────────────────────────────────────────────── */
const at = (key, year) => ENGLAND[key][year - ENGLAND.start] ?? null;
export const england = (year) => ({ year, pop: at('pop', year), craft: at('craft', year), labour: at('labour', year), cost: at('cost', year) });
/** Average over [a, b] of wage/cost, using only years with both. */
export function realWage(who, a, b) {
  const v = [];
  for (let y = a; y <= b; y++) { const w = at(who, y), c = at('cost', y); if (w && c) v.push(w / c); }
  return v.length ? mean(v) : null;
}
export function average(key, a, b) {
  const v = [];
  for (let y = a; y <= b; y++) { const x = at(key, y); if (x) v.push(x); }
  return v.length ? mean(v) : null;
}
/** Decade means; real wage scaled so 1860–69 = 100. */
export function decades(who) {
  const base = realWage(who, 1860, 1869), out = [];
  for (let d = 1210; d <= 1860; d += 10) {
    const w = realWage(who, d, Math.min(d + 9, 1869)), pop = average('pop', d, Math.min(d + 9, 1869));
    if (w) out.push({ year: d, pop, wage: (100 * w) / base });
  }
  return out;
}
export function ols(xs, ys) {
  const mx = mean(xs), my = mean(ys);
  let sxx = 0, sxy = 0, syy = 0;
  xs.forEach((x, i) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (ys[i] - my); syy += (ys[i] - my) ** 2; });
  const b = sxy / sxx;
  return { a: my - b * mx, b, r: sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0, n: xs.length };
}
/** Log–log wage curve ln w = a + b ln N through the decades from `from` up to but excluding `to`. */
export function wageCurve(rows, from, to) {
  const r = rows.filter((d) => d.year >= from && d.year < to);
  return r.length < 3 ? null : { ...ols(r.map((d) => Math.log(d.pop)), r.map((d) => Math.log(d.wage))), rows: r };
}
/** Split of the log change in the real wage since a base window into nominal wage and prices. */
export function decompose(who, year, half = 2, base = [1340, 1347]) {
  const W = average(who, year - half, year + half), P = average('cost', year - half, year + half);
  const W0 = average(who, ...base), P0 = average('cost', ...base);
  const nominal = Math.log(W / W0), prices = Math.log(P / P0);
  return { nominal, prices, real: nominal - prices };
}

/* ── 6.4, 6.11: hyperbolic growth ─────────────────────────────────────────── */
export const hyperbola = (C, t0, k, t) => (t < t0 ? C / (t0 - t) ** k : Infinity);
/** For given t0 the model ln N = ln C − k ln(t0 − t) is linear; k may be held fixed. Points [t, N], all t < t0. */
export function fitHyperbola(pts, t0, k = null) {
  const x = pts.map(([t]) => Math.log(t0 - t)), y = pts.map(([, N]) => Math.log(N));
  let kk = k, a;
  if (k === null) { const f = ols(x, y); kk = -f.b; a = f.a; } else a = mean(y.map((v, i) => v + k * x[i]));
  const rms = Math.sqrt(mean(y.map((v, i) => (v - a + kk * x[i]) ** 2)));
  return { C: Math.exp(a), k: kk, t0, rms };
}
/** Least squares over t0 as well: coarse scan, then golden section around the best cell. */
export function bestHyperbola(pts, k = null, lo = null, hi = 2300) {
  const last = Math.max(...pts.map((p) => p[0])); lo ??= last + 1;
  const f = (t0) => fitHyperbola(pts, t0, k).rms;
  let best = lo;
  for (let t = lo; t <= hi; t += 1) if (f(t) < f(best)) best = t;
  let a = Math.max(last + 0.05, best - 1), b = best + 1; const g = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < 40; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (f(c) < f(d)) b = d; else a = c; }
  return fitHyperbola(pts, (a + b) / 2, k);
}
/** Average continuous growth rate between consecutive points, % a year, at the geometric-mean population. */
export const growthRates = (pts) => pts.slice(1).map(([t, N], i) => ({ t: (t + pts[i][0]) / 2, N: Math.sqrt(N * pts[i][1]), g: (100 * Math.log(N / pts[i][1])) / (t - pts[i][0]) }));

/* ── 6.5: SIR on a network of towns ───────────────────────────────────────── */
const rad = Math.PI / 180;
export function km(a, b) {
  const [l1, p1, l2, p2] = [a[1] * rad, a[2] * rad, b[1] * rad, b[2] * rad];
  return 2 * 6371 * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2));
}
const SEA = [['Constantinople', 'Venice'], ['Constantinople', 'Genoa'], ['Constantinople', 'Pisa'], ['Constantinople', 'Marseilles'], ['Genoa', 'Marseilles'], ['Genoa', 'Pisa'], ['Genoa', 'Ajaccio'], ['Pisa', 'Cagliari'], ['Ajaccio', 'Cagliari'], ['Marseilles', 'Palma'], ['Marseilles', 'Barcelona'], ['Barcelona', 'Palma'], ['Cagliari', 'Palma'], ['Calais', 'London'], ['London', 'Bristol'], ['London', 'Hamburg'], ['Norwich', 'Bremen'], ['Hamburg', 'Visby'], ['Visby', 'Stockholm'], ['Norwich', 'Visby']];
const LAND = [['Pisa', 'Florence'], ['Florence', 'Siena'], ['Florence', 'Bologna'], ['Bologna', 'Padua'], ['Padua', 'Venice'], ['Bologna', 'Milan'], ['Genoa', 'Milan'], ['Marseilles', 'Avignon'], ['Avignon', 'Montpellier'], ['Montpellier', 'Narbonne'], ['Narbonne', 'Perpignan'], ['Perpignan', 'Barcelona'], ['Barcelona', 'Pamplona'], ['Avignon', 'Paris'], ['Paris', 'Calais'], ['London', 'Norwich'], ['London', 'Lincoln'], ['Lincoln', 'York'], ['London', 'Bristol'], ['Hamburg', 'Bremen'], ['Hamburg', 'Magdeburg'], ['Magdeburg', 'Erfurt'], ['Bremen', 'Erfurt'], ['Venice', 'Erfurt']];
const index = new Map(CITIES.map((c, i) => [c[0], i]));
const link = (kind) => ([a, b]) => ({ a: index.get(a), b: index.get(b), kind, km: km(CITIES[index.get(a)], CITIES[index.get(b)]) });
export const LINKS = [...SEA.map(link('sea')), ...LAND.map(link('land'))];
/** Largest root in [0,1) of z = 1 − exp(−R0 z). */
export function finalSize(R0) {
  if (R0 <= 1) return 0;
  let lo = 1e-12, hi = 1; // z − (1 − e^{−R0 z}) is negative just above 0 and positive at 1
  lo = Math.min(0.5, (R0 - 1) / R0 ** 2);
  for (let i = 0; i < 60; i++) { const z = (lo + hi) / 2; if (z - 1 + Math.exp(-R0 * z) < 0) lo = z; else hi = z; }
  return (lo + hi) / 2;
}
export const START = 1347 + 5 / 12; // chosen introduction at Constantinople: 1 June 1347
/** Town SIR in fractions. A link contributes ε·exp(−km/L) of the source's infectives to the force of infection. */
export function plague({ R0, days, sea, land, coupling }, horizon = 2190) {
  const n = CITIES.length, gam = 1 / days, beta = R0 * gam, every = 10; // fourth-order Runge–Kutta, one-day step
  const S = new Float64Array(n).fill(1), I = new Float64Array(n), arrive = new Array(n).fill(null), frames = [];
  I[index.get('Constantinople')] = 1e-4; S[index.get('Constantinople')] -= 1e-4;
  const w = LINKS.map((l) => coupling * Math.exp(-l.km / (l.kind === 'sea' ? sea : land)));
  const F = new Float64Array(n), s1 = new Float64Array(n), i1 = new Float64Array(n), sumS = new Float64Array(n), sumI = new Float64Array(n);
  const stage = (step, weight) => { // slopes at (s1, i1); the next trial point is one `step` along them from (S, I)
    F.set(i1); LINKS.forEach((l, j) => { F[l.a] += w[j] * i1[l.b]; F[l.b] += w[j] * i1[l.a]; });
    for (let i = 0; i < n; i++) { const dS = -beta * s1[i] * F[i], dI = -dS - gam * i1[i]; sumS[i] += weight * dS; sumI[i] += weight * dI; s1[i] = S[i] + step * dS; i1[i] = I[i] + step * dI; }
  };
  for (let d = 0; d <= horizon; d++) {
    for (let i = 0; i < n; i++) if (arrive[i] === null && 1 - S[i] >= 1e-3) arrive[i] = d;
    if (d % every === 0) frames.push({ S: Array.from(S), I: Array.from(I) });
    s1.set(S); i1.set(I); sumS.fill(0); sumI.fill(0);
    stage(0.5, 1); stage(0.5, 2); stage(1, 2); stage(0, 1);
    for (let i = 0; i < n; i++) { S[i] += sumS[i] / 6; I[i] += sumI[i] / 6; }
  }
  return { arrive, frames, every, attack: Array.from(S, (s) => 1 - s) };
}
export const yearOf = (day) => START + day / 365.25;

/* ── 6.7: marriage and fertility ──────────────────────────────────────────── */
/** English births per married woman-year before 1790, ages 20–24 … 40–44 (Flinn, in Clark table 4.1). */
export const MARITAL = [0.43, 0.39, 0.32, 0.24, 0.15];
/** Births from marriage age M to 45 for a wife who survives; ages 15–19 are given the 20–24 rate (an assumption). */
export function marriedBirths(M, rates = MARITAL) {
  let sum = 0;
  [rates[0], ...rates].forEach((r, i) => { const a = 15 + 5 * i; sum += r * Math.max(0, a + 5 - Math.max(M, a)); });
  return sum;
}
export function marriagePattern(M, never) {
  const wife = marriedBirths(M), all = (1 - never) * wife, max = marriedBirths(16);
  return { wife, all, max, late: max - wife, single: never * wife, averted: 1 - all / max };
}

/* ── 6.8: differential reproduction ───────────────────────────────────────── */
/** Net reproduction m(1−z)b(1−d) by group: de la Croix, Schneider & Weisdorf 2018, table D.1. */
export const GROUPS = [['Labourers, servants', 0.80, 0.92, 3.91, 0.75, 2.14, 1.95], ['Husbandmen', 0.77, 0.91, 4.00, 0.75, 2.09, 1.99], ['Craftsmen', 0.73, 0.91, 4.20, 0.74, 2.08, 2.07], ['Traders', 0.74, 0.91, 4.53, 0.74, 2.24, 2.23], ['Farmers', 0.82, 0.87, 4.12, 0.75, 2.21, 2.06], ['Upper class', 0.68, 0.87, 4.57, 0.74, 2.01, 2.24]]
  .map(([name, m, nz, b, nd, n, nbar]) => ({ name, m, nz, b, nd, n, nbar }));
/** Share p of carriers whose children number w times the others'; a child of a carrier keeps the trait with probability h,
    otherwise it draws the trait at the parental population share. Non-carriers' children are treated symmetrically. */
export function transmit(p, w, h) {
  const q = (w * p) / (w * p + 1 - p); // share of children with a carrier parent
  return h * q + (1 - h) * p;
}

/* ── 6.9: correlation and its fragility ───────────────────────────────────── */
/** Peasant revolts in Europe 1500–1799 by first year, from Wikipedia's list (rows outside Europe removed). */
export const REVOLTS = [[1511, 'Friuli'], [1514, 'Poor Conrad, Württemberg'], [1514, 'Dózsa, Hungary'], [1515, 'Slovene revolt'], [1515, 'Frisia'], [1524, 'German Peasants’ War'], [1524, 'Dalecarlia'], [1525, 'Palatinate'], [1525, 'Samland'], [1534, 'Skipper Clement, Denmark'], [1540, 'Telemark'], [1542, 'Dacke War, Småland'], [1549, 'Kett, Norfolk'], [1573, 'Croatian–Slovene revolt'], [1594, 'Croquants, France'], [1596, 'Cudgel War, Finland'], [1606, 'Bolotnikov, Russia'], [1626, 'Upper Austria'], [1630, 'Podhale'], [1635, 'Second Slovene revolt'], [1639, 'Va-nu-pieds, Normandy'], [1640, 'Corpus de Sang, Catalonia'], [1648, 'Pokuttia'], [1651, 'Kostka-Napierski, Poland'], [1653, 'Swiss Peasant War'], [1664, 'Varenytsia, Ukraine'], [1664, 'Right-bank Ukraine'], [1666, 'Deineko, Ukraine'], [1667, 'Razin, Russia'], [1669, 'Podhale'], [1687, 'Left-bank Ukraine'], [1704, 'Kuridža, Dalmatia'], [1705, 'Bavaria'], [1707, 'Bulavin, Russia'], [1713, 'Tolmin'], [1743, 'Dalecarlia'], [1765, 'Strilekrigen, Norway'], [1767, 'Klishchyn, Ukraine'], [1768, 'Koliivshchyna, Ukraine'], [1773, 'Pugachev, Russia'], [1784, 'Horea, Transylvania'], [1786, 'Lofthus, Norway'], [1789, 'Turbaii, Ukraine'], [1790, 'Saxony'], [1793, 'Vendée'], [1793, 'Chouans'], [1794, 'Kościuszko, Poland'], [1798, 'Peasants’ War, Low Countries']];
export const summer = (year) => EUROPE_SUMMER.jja[year - EUROPE_SUMMER.start];
/** Consecutive bins of `width` years covering [from, to): mean summer anomaly, revolts begun, and cost-of-living growth (% a year). */
export function climateBins(from, to, width) {
  const out = [];
  for (let a = from; a + width <= to; a += width) {
    const ys = Array.from({ length: width }, (_, i) => a + i);
    const lnP = (y) => Math.log(average('cost', y - 2, y + 2));
    out.push({ year: a, temp: mean(ys.map(summer)), revolts: REVOLTS.filter(([y]) => y >= a && y < a + width).length, prices: (100 * (lnP(a + width) - lnP(a))) / width });
  }
  return out;
}
export function correlate(bins, key) {
  const x = bins.map((b) => b.temp), y = bins.map((b) => b[key]), r = ols(x, y).r, n = x.length;
  let hits = 0; // the other n − 1 circular alignments keep each series' own persistence; matches of either sign count
  for (let k = 1; k < n; k++) if (Math.abs(ols(x, y.map((_, i) => y[(i + k) % n])).r) >= Math.abs(r) - 1e-12) hits++;
  return { r, n, hits, shifts: n - 1 };
}

/* ── 6.10: a fixed-weight basket ──────────────────────────────────────────── */
export const basket = (weights, relatives) => { const w = weights.reduce((a, b) => a + b, 0); return weights.reduce((s, x, i) => s + (x / w) * relatives[i], 0); };
/** Annual index rows with 1451–75 = 100. */
export function centuries(who = 'craft') {
  const W0 = average(who, 1451, 1475), P0 = average('cost', 1451, 1475), out = [];
  for (let y = 1264; y <= 1869; y++) { const e = england(y); if (e[who] && e.cost) out.push({ year: y, price: (100 * e.cost) / P0, wage: (100 * e[who]) / W0, real: (100 * e[who] * P0) / (e.cost * W0), pop: e.pop }); }
  return out;
}
export function smooth(rows, key, half) {
  return rows.map((r) => { const v = rows.filter((q) => Math.abs(q.year - r.year) <= half).map((q) => q[key]); return [r.year, mean(v)]; });
}
