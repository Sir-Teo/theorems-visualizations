// Models for DEMO 7.1, 7.2, 7.3 and 7.11. No drawing here. Rates are per person and year; z = ln(income per head / reference income).

/** Births = deaths = 34 per 1,000 at the reference income (our choice; it cancels from every result about income). */
export const BASE = 0.034;
const near = (a, b) => Math.abs(a - b) < 1e-9;

/* ── 7.1 ── */
/** One event at year 0 in an economy at rest (income 1, population 1). sb, sd: birth and death responses per unit of ln y.
 *  kind: 'methods' (A times 1+size), 'epidemic' (share `size` of people lost), 'deaths' (death curve up by `size`), 'births' (birth curve down by `size`). */
export function shock(kind, size, sb, sd, a = 0.5) {
  const s = sb + sd, k = (1 - a) * s, lnA = kind === 'methods' ? Math.log(1 + size) : 0;
  const z0 = kind === 'epidemic' ? -(1 - a) * Math.log(1 - size) : lnA, up = kind === 'deaths' ? size : 0, down = kind === 'births' ? size : 0, push = up + down;
  const end = s > 0 ? push / s : push ? Infinity : z0;
  const z = (t) => (t < 0 ? 0 : s > 0 ? end + (z0 - end) * Math.exp(-k * t) : z0 + (1 - a) * push * t);
  const births = (x) => BASE - down + sb * x, deaths = (x) => BASE + up - sd * x;
  return {
    z0, end, k, half: k > 0 ? Math.LN2 / k : Infinity, z, births, deaths,
    income: (t) => Math.exp(z(t)), people: (t) => (t < 0 ? 1 : Math.exp((lnA - z(t)) / (1 - a))),
    endPeople: end === Infinity ? 0 : Math.exp((lnA - end) / (1 - a)), endRate: end === Infinity ? null : births(end),
  };
}

/** Ceiling on natural increase in the second view of 7.1. */
export const CEILING = 0.03;
/** z' = g − (1 − a) min(s z, ceiling). Kinds: returns, repels, rises, stays, still (flat above a level). */
export function trap(g, a, s, cap = CEILING) {
  const land = 1 - a < 1e-9 ? 0 : 1 - a, speed = (z) => g - land * Math.min(s * z, cap), room = land * cap;
  let kind, at = null;
  if (!land || near(s, 0)) kind = g > 1e-12 ? 'rises' : 'stays';
  else if (near(g, room)) { kind = s > 0 ? 'ceiling' : 'edge'; at = cap / s; }
  else if (g > room) kind = 'rises';
  else { kind = s > 0 ? 'returns' : 'repels'; at = g / (land * s); }
  return { kind, at, speed, growth: (z) => Math.min(s * z, cap) };
}
/** Path of z from z0, one value for each year, classical Runge–Kutta. */
export function trapPath(T, z0, years) {
  const out = new Float64Array(years + 1), f = T.speed; out[0] = z0;
  for (let i = 0; i < years; i++) { const z = out[i], k1 = f(z), k2 = f(z + k1 / 2), k3 = f(z + k2 / 2), k4 = f(z + k3); out[i + 1] = z + (k1 + 2 * k2 + 2 * k3 + k4) / 6; }
  return out;
}

/** Least squares line of y on x, with correlation. */
export function line(x, y) {
  const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let xx = 0, xy = 0, yy = 0;
  for (let i = 0; i < n; i++) { xx += (x[i] - mx) ** 2; xy += (x[i] - mx) * (y[i] - my); yy += (y[i] - my) ** 2; }
  const slope = xx ? xy / xx : 0; return { slope, at: (q) => my + slope * (q - mx), r: xx && yy ? xy / Math.sqrt(xx * yy) : 0, mx, my, n };
}

/* ── 7.2 ── */
/** A surplus of people (share `extra` above the number the land feeds at the reference income) is worked off by missing births and extra deaths. */
export function brakes(extra, sb, sd, a = 0.5) {
  const s = sb + sd, k = (1 - a) * s, z0 = -(1 - a) * Math.log(1 + extra), z = (t) => z0 * Math.exp(-k * t), people = (t) => Math.exp(-z(t) / (1 - a));
  const gone = (t) => (people(0) - people(t)) / extra;
  return { z0, k, z, people, gone, half: k > 0 ? Math.LN2 / k : Infinity, share: s > 0 ? sb / s : null, births: (t) => BASE + sb * z(t), deaths: (t) => BASE - sd * z(t) };
}
/** Largest departure of a rate from its normal value in the delay model: 24 per 1,000. */
export const LIMIT = 0.024;
const bound = (x, m = LIMIT) => Math.max(-m, Math.min(m, x));
/** z' = −(1 − a)[births(z a lag ago) − deaths(z now)]. The past before year 0 is normal (z = 0). Steps of a quarter of a year (Heun). */
export function delayed(z0, sb, sd, lag, years, a = 0.5, per = 4) {
  const n = years * per, back = lag * per, h = 1 / per, z = new Float64Array(n + 1); z[0] = z0;
  const past = (i, after) => (i < 0 || (i === 0 && !after) ? 0 : z[i]);
  const rate = (now, old) => -(1 - a) * (bound(sb * old) + bound(sd * now));
  for (let i = 0; i < n; i++) {
    if (!back) { const f1 = rate(z[i], z[i]), p = z[i] + h * f1; z[i + 1] = z[i] + (h / 2) * (f1 + rate(p, p)); continue; }
    const f1 = rate(z[i], past(i - back, true)), p = z[i] + h * f1; z[i + 1] = z[i] + (h / 2) * (f1 + rate(p, past(i + 1 - back, false)));
  }
  return { z, per, births: (i) => BASE + bound(sb * (i - back < 0 ? 0 : z[i - back])), deaths: (i) => BASE - bound(sd * z[i]) };
}
/** Limits of the linear law z' = −p z(t) − q z(t − lag): the lag from which it swings, and the lag from which swings no longer die (Infinity if never). */
export function lagLimits(p, q) {
  if (!(q > 0)) return { swing: Infinity, grow: Infinity };
  const f = (T) => q * T * Math.exp(p * T + 1) - 1; let lo = 0, hi = 1 / (Math.E * q); for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
  return { swing: hi, grow: q > p * (1 + 1e-9) ? Math.acos(-p / q) / Math.sqrt(q * q - p * p) : Infinity };
}

/** Correlation of deaths with ln wage in a run of decades; with `bend`, straight lines in time are first taken out of both. */
export function record(rows, detrend) {
  const t = rows.map((_, i) => i); let x = rows.map((r) => Math.log(r.wage)), y = rows.map((r) => r.deaths);
  if (detrend) { const lx = line(t, x), ly = line(t, y); x = x.map((q, i) => q - lx.at(i)); y = y.map((q, i) => q - ly.at(i)); }
  return { x, y, ...line(x, y), free: rows.length - (detrend ? 3 : 2) };
}

/* ── 7.3 ── */
export const FIELDS = 120;
/** Our round numbers: harvests from one field in a year. */
export const METHODS = [
  { key: 'forest', name: 'forest fallow', short: '1 crop in 20 years', cycle: 20, crops: 1 }, { key: 'bush', name: 'shorter fallow', short: '1 crop in 8 years', cycle: 8, crops: 1 },
  { key: 'brief', name: 'brief fallow', short: '1 crop in 3 years', cycle: 3, crops: 1 }, { key: 'every', name: 'every year', short: '1 crop a year', cycle: 1, crops: 1 }, { key: 'double', name: 'two crops', short: '2 crops a year', cycle: 1, crops: 2 },
].map((m, i) => ({ ...m, step: i, most: (FIELDS * m.crops) / m.cycle }));
/** Hours for one harvest, forest fallow = 1; `extra` is added at every step of the list. */
export const hours = (step, extra) => (1 + extra) ** step;
/** Everybody needs one harvest a year and plants no more than needed. */
export function village(people, step, extra) {
  const m = METHODS[step], harvests = Math.min(people, m.most), h = hours(step, extra);
  return { ...m, harvests, food: harvests / people, hours: (h * harvests) / people, perHour: 1 / h, used: Math.min(FIELDS, Math.ceil((harvests * m.cycle) / m.crops - 1e-9)), fed: people <= m.most };
}
/** The method that feeds everybody with least work (ties: the longest fallow); if none does, the one that yields most. */
export function leastWork(people, extra) {
  const able = METHODS.filter((m) => m.most >= people); if (!able.length) return METHODS.length - 1;
  return able.reduce((best, m) => (hours(m.step, extra) < hours(best.step, extra) - 1e-12 ? m : best)).step;
}

/** Technology answers density: A = N^phi, so y = N^(phi − (1 − a)); people grow at eta ln y. */
export function answer(phi, a, eta = 0.02) {
  const raw = phi - (1 - a), e = near(raw, 0) ? 0 : raw;
  return { e, people: (n0, t) => Math.exp(Math.log(n0) * Math.exp(e * eta * t)), income: (n) => n ** e, half: e < 0 ? Math.LN2 / (-e * eta) : Infinity };
}
/** More minds: A grows at the rate g N^phi. State z = ln y, m = ln N. Stops at `top` (ln y) or after `years`. */
export function minds(phi, g, { a = 0.5, eta = 0.02, years = 3000, top = Math.log(100), fine = 1 } = {}) {
  const f = (z, m) => [g * Math.exp(phi * m) - (1 - a) * eta * z, eta * z]; const out = [[0, 0, 0]]; let t = 0, z = 0, m = 0, kept = 0;
  while (t < years - 1e-9 && z < top) {
    const pace = g * Math.exp(phi * m) + Math.abs(eta * z), h = Math.min(2 / fine, 0.02 / fine / (pace + 1e-9), years - t);
    const [a1, b1] = f(z, m), [a2, b2] = f(z + (h * a1) / 2, m + (h * b1) / 2), [a3, b3] = f(z + (h * a2) / 2, m + (h * b2) / 2), [a4, b4] = f(z + h * a3, m + h * b3);
    z += (h * (a1 + 2 * a2 + 2 * a3 + a4)) / 6; m += (h * (b1 + 2 * b2 + 2 * b3 + b4)) / 6; t += h;
    if (t - out[kept][0] >= 4 || z - out[kept][1] > 0.04) { out.push([t, z, m]); kept++; }
  }
  if (out[kept][0] < t) out.push([t, z, m]);
  return { path: out, away: z >= top, year: t };
}

/* ── 7.11 ── */
export const STEP = 25;
/** Ln of the two rows after t years. rule: 'equal' (one more ration in every 25 years) or 'rate' (rate per year). */
export const rows = (t, doubling, rule, rate) => ({ people: (Math.LN2 * t) / doubling, food: rule === 'equal' ? Math.log(1 + t / STEP) : rate * t });
/** Year from which people stay ahead of food: 0 if from the start, null if never, 'level' if the rows are equal. */
export function overtaken(doubling, rule, rate) {
  const r = Math.LN2 / doubling;
  if (rule !== 'equal') return Math.abs(r - rate) < 1e-12 ? 'level' : r > rate ? 0 : null;
  if (r >= 1 / STEP) return 0;
  const f = (t) => r * t - Math.log(1 + t / STEP); let hi = STEP; while (f(hi) <= 0) hi *= 2; let lo = 1 / r - STEP; // f falls until 1/r − 25, then rises
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } return hi;
}
/** Two checks working on people whose food grows by equal additions. Rates answer only when the ration is below the first one.
 *  prevent, misery: change of the birth and death rate per unit of ln(ration); births answer after `lag` years. Births 47.7 and deaths 20 per 1,000 when unchecked. */
export const FREE = Math.LN2 / STEP, FREE_DEATHS = 0.02;
export function checked(prevent, misery, lag, years = 300, per = 4) {
  const n = years * per, back = Math.round(lag * per), h = 1 / per, u = new Float64Array(n + 1), food = (i) => Math.log(1 + (i * h) / STEP); // u = ln(people)
  const want = (i) => (i < 0 ? 0 : Math.max(0, u[i] - food(i))), cut = (w) => Math.min(FREE + FREE_DEATHS, prevent * w);
  const speed = (now, old) => FREE - cut(old) - misery * now;
  for (let i = 0; i < n; i++) {
    const w = want(i), f1 = speed(w, back ? want(i - back) : w), p = Math.max(0, u[i] + h * f1 - food(i + 1));
    u[i + 1] = u[i] + (h / 2) * (f1 + speed(p, back ? want(i + 1 - back) : p));
  }
  return { u, per, food, births: (i) => FREE + FREE_DEATHS - cut(want(i - back)), deaths: (i) => FREE_DEATHS + misery * want(i), ration: (i) => Math.exp(food(i) - u[i]) };
}
