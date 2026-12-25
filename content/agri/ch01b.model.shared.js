// Models for AGRI 1.5–1.7. No drawing here.
import { CROPS, SHARES, STATIONS, STOPS, UGANDA } from './ch01b.data.shared.js';
export { CROPS, SHARES, STATIONS, STOPS, UGANDA };

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const sum = (a) => a.reduce((s, x) => s + x, 0);

/* ── 1.5 One diary, many shares ── */
/** An invented household. kg harvested; days of work by the woman and by the man; who holds the plot, who decides, who sells: W, M or J (jointly).
    kcal per 100 g: FAO, Food Balance Sheets: A Handbook, Annex I. */
export const DIARY = [
  { crop: 'maize', kg: 1200, kcal: 356, W: 93, M: 27, holds: 'M', decides: 'M', sells: 'M' },
  { crop: 'cassava', kg: 1500, kcal: 109, W: 57, M: 3, holds: 'M', decides: 'J', sells: 'W' },
  { crop: 'beans', kg: 250, kcal: 341, W: 32, M: 8, holds: 'J', decides: 'W', sells: 'W' },
  { crop: 'groundnuts', kg: 200, kcal: 414, W: 27, M: 3, holds: 'W', decides: 'W', sells: 'W' },
  { crop: 'tomatoes', kg: 600, kcal: 17, W: 14, M: 26, holds: 'M', decides: 'M', sells: 'M' },
  { crop: 'sweet potatoes', kg: 700, kcal: 92, W: 27, M: 3, holds: 'J', decides: 'J', sells: 'W' },
];
/** The same harvest when each plot has one person for everything. Plots held by the man stay his; the other three are hers. */
export const APART = DIARY.map((p) => { const one = p.holds === 'M' ? 'M' : 'W', n = p.W + p.M; return { ...p, W: one === 'W' ? n : 0, M: one === 'M' ? n : 0, holds: one, decides: one, sells: one }; });
export const RULES = ['hours', 'holds', 'decides', 'sells'], UNITS = ['kg', 'energy', 'plots'];
export const weight = (p, unit) => (unit === 'kg' ? p.kg : unit === 'energy' ? 10 * p.kg * p.kcal : 1);
/** The woman’s part of one plot. joint: what she gets of a plot that is run jointly. */
export const part = (p, rule, joint = 0.5) => (rule === 'hours' ? p.W / (p.W + p.M) : p[rule] === 'W' ? 1 : p[rule] === 'M' ? 0 : joint);
export function share(diary, rule, unit, joint = 0.5) { const w = diary.map((p) => weight(p, unit)); return sum(diary.map((p, i) => w[i] * part(p, rule, joint))) / sum(w); }

/** Every way to count offered on the page, for one treatment of joint plots. */
export const allShares = (diary, joint) => RULES.flatMap((r) => UNITS.map((u) => share(diary, r, u, joint)));

export const COUNTS = { hours: 'hours of crop work', workers: 'farm workers', holders: 'holders', food: 'food grown' };
export const measured = (row, count) => { const x = row[count]; return x == null ? null : Array.isArray(x) ? x[0] : x; };

/* ── 1.6 The farming year ── */
export const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const START = DAYS.map((_, m) => sum(DAYS.slice(0, m)));
export const MONTH = Uint8Array.from({ length: 365 }, (_, d) => START.findLastIndex((s) => s <= d));
export const wrap = (d) => ((d % 365) + 365) % 365, dayOf = ([d, m]) => START[m - 1] + d - 1;
/** Monthly normals spread evenly over the days of each month: rain, demand, mean and lowest temperature. */
export function daily(st) { const of = (f) => Float64Array.from({ length: 365 }, (_, d) => f(MONTH[d])); return { rain: of((m) => st.rain[m] / DAYS[m]), et0: of((m) => st.et0[m] / DAYS[m]), mean: of((m) => (st.tmax[m] + st.tmin[m]) / 2), low: of((m) => st.tmin[m]) }; }
/** Kinds of day: 0 too dry, 1 rain above frac × ET0, 2 living on the soil store, 3 wet enough but too cold.
    irrigation in mm a month of 30 days; store in mm. Rain above the full demand fills the store. */
export function season(st, { frac = 0.5, store = 0, cold = 6.5, irrigation = 0 } = {}) {
  const D = daily(st), kind = new Uint8Array(365), extra = irrigation / 30; let W = 0;
  for (let t = 0; t < 3 * 365; t++) { const d = t % 365, gain = D.rain[d] + extra - D.et0[d], wet = D.rain[d] + extra > frac * D.et0[d] + 1e-12; let k = wet ? 1 : 0;
    if (!wet && W > 0 && W + gain >= -1e-12) k = 2; W = clamp(W + gain, 0, store); if (k && D.mean[d] < cold) k = 3; kind[d] = k; }
  return kind;
}
/** Runs of growing days (kinds 1 and 2) around the year: [first day, length]. */
export function runs(kind) {
  const ok = Array.from(kind, (k) => k === 1 || k === 2), n = ok.length; if (ok.every(Boolean)) return [[0, n]]; const out = [];
  for (let d = 0; d < n; d++) if (ok[d] && !ok[(d + n - 1) % n]) { let l = 1; while (ok[(d + l) % n]) l++; out.push([d, l]); }
  return out;
}
/** Crop coefficient on day t of a crop of L days: flat, rising, flat, falling (FAO Paper 56), stages stretched to L. */
export function coefficient(crop, t, L) {
  const n = sum(crop.stages), [a, b, c] = crop.stages.map((s) => (s / n) * L), [k0, k1, k2] = crop.kc, x = t + 0.5;
  return x < a ? k0 : x < a + b ? k0 + ((x - a) / b) * (k1 - k0) : x < a + b + c ? k1 : k1 + ((x - a - b - c) / (L - a - b - c)) * (k2 - k1);
}
export const CAP = 100, BARE = 0.3;
/** Rain whose rising limb comes `late` days later while its end stays: on each day the smaller of the usual rain and the rain of `late` days before. */
export const lateRain = (rain, late) => (late ? rain.map((x, d) => Math.min(x, rain[wrap(d - late)])) : rain);
/** Share of its water demand that a crop gets, from rain, irrigation and a soil store of 100 mm. Bare soil loses 0.3 × ET0 before sowing.
    Returns the sums of the budget too: rain + irrigation + store at sowing = used + lost + store at harvest. */
export function water(st, crop, sow, L, { late = 0, irrigation = 0 } = {}, D = daily(st), rain = lateRain(D.rain, late)) {
  let W = 0;
  for (let t = -365; t < 0; t++) { const d = wrap(sow + t); W = clamp(W + rain[d] - BARE * D.et0[d], 0, CAP); }
  let demand = 0, used = 0, came = 0, lost = 0, cold = 0, frost = 0, dry = 0; const W0 = W;
  for (let t = 0; t < L; t++) { const d = wrap(sow + t), need = coefficient(crop, t, L) * D.et0[d], add = rain[d] + irrigation / 30, use = Math.min(need, W + add); let left = W + add - use; if (left > CAP) { lost += left - CAP; left = CAP; } W = left; demand += need; used += use; came += add; if (use < 0.5 * need) dry++; if (D.mean[d] < 6.5) cold++; if (D.low[d] < 0) frost++; }
  return { ratio: used / demand, demand, used, came, lost, W0, W1: W, cold, frost, dry };
}
/** The share for sowing on every day of the year (steps of `step` days). */
export function sowing(st, crop, L, o, step = 1) { const D = daily(st), f = lateRain(D.rain, o?.late), out = []; for (let d = 0; d < 365; d += step) out.push([d, water(st, crop, d, L, o, D, f)]); return out; }
export const inWindow = (d, [a, b]) => wrap(d - dayOf(a)) <= wrap(dayOf(b) - dayOf(a));

/** A year of eating from the store, day by day, 1 October to 30 September, repeated until every year is the same.
    harvest (in months of full need, at most 12), early: the part of it that comes on 1 August; loss: per cent of the store a month; ration: part of the need eaten. */
export const EARLY = 304, NEED = 12 / 365;
export function larder({ harvest, early = 0, loss = 0, ration = 1 }) {
  const keep = (1 - loss / 100) ** NEED; let S = 0, out;
  for (let y = 0; y < 60; y++) { const level = new Float64Array(365), fed = new Float64Array(365), from = S; let eaten = 0, lost = 0, empty = 0;
    for (let t = 0; t < 365; t++) { if (t === 0) S += harvest * (1 - early); if (t === EARLY) S += harvest * early; level[t] = S; let eat = Math.min(S, NEED * ration); if (S - eat < 1e-9) eat = S; S -= eat; eaten += eat; fed[t] = eat / NEED; const gone = S * (1 - keep); S -= gone; lost += gone; if (fed[t] < ration * (1 - 1e-6)) empty++; }
    out = { level, fed, eaten, lost, empty, from, to: S, ration, missing: 12 - eaten }; if (Math.abs(S - from) < 1e-9) break; }
  return out;
}
/** The largest ration, the same every day, that never empties the store in a year which repeats itself. */
export function evenLarder({ harvest, early = 0, loss = 0 }) {
  const keep = (1 - loss / 100) ** NEED, year = keep ** 365;
  const path = (S0, r) => { const level = new Float64Array(365); let S = S0, lost = 0, low = Infinity; for (let t = 0; t < 365; t++) { if (t === 0) S += harvest * (1 - early); if (t === EARLY) S += harvest * early; level[t] = S; S -= r * NEED; low = Math.min(low, S); lost += S * (1 - keep); S *= keep; } return { level, end: S, lost, low }; };
  const start = (r) => (loss ? path(0, r).end / (1 - year) : -Math.min(0, path(0, r).low)); let lo = 0, hi = Math.min(1, harvest / 12);
  if (loss) for (let i = 0; i < 60; i++) { const r = (lo + hi) / 2; if (path(start(r), r).low >= 0) lo = r; else hi = r; } else lo = hi;
  const from = start(lo), p = path(from, lo); return { level: p.level.map((x) => Math.max(0, x)), fed: new Float64Array(365).fill(lo), eaten: 12 * lo, lost: p.lost, empty: 0, from, to: p.end, ration: lo, missing: 12 - 12 * lo };
}

/* ── 1.7 Forty farms ── */
export const N = 40, TYPICAL = 300, BASE = 1000, SPREAD = 0.3, [A0, A1] = [0.05, 2];
/** Fixed random numbers: position of the log area, true scatter, error of the area, error of the sample square. */
export function draws(rng, sets, n = N) { const m = sets * n, u = new Float64Array(m), e = new Float64Array(m), a = new Float64Array(m), s = new Float64Array(m); for (let i = 0; i < m; i++) { u[i] = Math.log(A0) + rng() * Math.log(A1 / A0); e[i] = SPREAD * rng.normal(); a[i] = rng.normal(); s[i] = rng.normal(); } return { u, e, a, s, sets, n }; }
export const nearest = (q, sack) => Math.max(1, Math.floor(q / sack + 0.5)) * sack, upward = (q, sack) => Math.ceil(q / sack - 1e-12) * sack;
/** Log of the harvest that goes into the books, from the true log harvest (kg). */
export function booked(how, lq, { sack, pull, z = 0, cut = 0.5 }) { return how === 'scale' ? lq : how === 'square' ? lq + cut * z : how === 'near' ? Math.log(nearest(Math.exp(lq), sack)) : how === 'up' ? Math.log(upward(Math.exp(lq), sack)) : (1 - pull) * lq + pull * Math.log(TYPICAL); }
export function slope(x, y, from = 0, n = x.length) { let mx = 0, my = 0, sxy = 0, sxx = 0; for (let i = from; i < from + n; i++) { mx += x[i]; my += y[i]; } mx /= n; my /= n; for (let i = from; i < from + n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; } return { b: sxy / sxx, a: my - (sxy / sxx) * mx }; }
/** Log area and log yield as measured, for all draws. True yield = 1,000 kg/ha × area^b × scatter. */
export function measure(d, { how, sack = 50, pull = 0.7, b = 0, guess = 0 }) {
  const m = d.u.length, x = new Float64Array(m), y = new Float64Array(m), t = new Float64Array(m);
  for (let i = 0; i < m; i++) { t[i] = Math.log(BASE) + b * d.u[i] + d.e[i]; x[i] = d.u[i] + guess * d.a[i]; y[i] = booked(how, t[i] + d.u[i], { sack, pull, z: d.s[i] }) - x[i]; }
  return { x, y, t };
}
export function slopes(d, o) { const { x, y } = measure(d, o), out = new Float64Array(d.sets); for (let k = 0; k < d.sets; k++) out[k] = slope(x, y, k * d.n, d.n).b; return out.sort(); }
export const middle95 = (s) => [s[Math.floor(0.025 * s.length)], s[Math.ceil(0.975 * s.length) - 1]];

/** Yield of a square plot of A ha whose rim, w metres wide, yields k times the inside. */
export function rimFactor(A, w, k) { const side = 100 * Math.sqrt(A), inner = Math.max(0, side - 2 * w) ** 2 / side ** 2; return inner + (1 - inner) * k; }
/** Work per ha falls with size as A^(−a); yield rises with work per ha to the power g. All relative to a 1-ha plot. */
export function real(A, { w, k, a, g }) { const rim = rimFactor(A, w, k) / rimFactor(1, w, k), days = A ** -a, land = rim * days ** g; return { land, day: land / days, days }; }
/** Slope over areas spread evenly on the log scale between 0.05 and 2 ha. */
export function meanSlope(f, n = 400) { const x = [], y = []; for (let i = 0; i < n; i++) { const u = Math.log(A0) + ((i + 0.5) / n) * Math.log(A1 / A0); x.push(u); y.push(Math.log(f(Math.exp(u)))); } return slope(x, y).b; }
/** What the two-number story predicts for a row of the Uganda table. */
export const predict = (row, { b, pull }) => (row.how === 'report' ? (1 + b) * (1 - pull) - 1 : b);
export const gaps = (o) => UGANDA.map((r) => Math.abs(predict(r, o) - r.slope));
