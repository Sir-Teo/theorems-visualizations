// Models of MACRO 8.1 to 8.4. No drawing here. Rates are in percentage points; all parameters are chosen for teaching.
import { SLOPES, START } from './ch07c.model.shared.js';

/* ── 8.1: aggregate demand from the IS–LM economy of 7.9 ── */
/** Spending that depends neither on income nor on the interest rate: C0 − cT + I0 + G. */
export const A0 = START.C0 - SLOPES.c * START.T + START.I0 + START.G, FULL = START.Y;
/**
 * Output and nominal rate for a price level P; the rate cannot fall below zero.
 * A: fixed spending, M: money in money units. Extras: debt D (spending changes by −D(1/P − 1)), wealth w (a share w of M/P is spent), e: expected inflation in points.
 */
export function demand(P, o = {}) {
  const { normal, floor, M, k, h } = lines(o), x = 1 / P, low = floor[0] + floor[1] * x;
  if (k * low <= M * x) return { Y: low, i: 0, held: true };
  const Y = normal[0] + normal[1] * x; return { Y, i: (k * Y - M * x) / h, held: false };
}
/** Output is a straight line in x = 1/P twice over: [constant, slope] with a free rate, and with the rate at zero. */
export function lines({ A = A0, M = START.M, b = SLOPES.b, h = SLOPES.h, k = SLOPES.k, c = SLOPES.c, D = 0, w = 0, e = 0 } = {}) {
  const fixed = A + D + b * e, slope = w * M - D, s = 1 - c, d = s + (b * k) / h;
  return { normal: [fixed / d, (slope + (b * M) / h) / d], floor: [fixed / s, slope / s], M, k, h };
}
/** Every price level that gives the output `goal`: `at` lists single ones (highest first), `all` a whole stretch [lowest, highest] on which output equals the goal. */
export function pricesFor(goal, o = {}) {
  const { normal, floor, M, k } = lines(o), at = []; let all = null; const tol = 1e-9;
  // the rate is zero where k·floor(x) ≤ M·x; gap(x) = k·floor(x) − M·x is a straight line too
  const g0 = k * floor[0], g1 = k * floor[1] - M, held = (x) => g0 + g1 * x <= tol * M, free = (x) => g0 + g1 * x >= -tol * M, edge = g1 === 0 ? null : -g0 / g1;
  for (const [[a, s], ok] of [[normal, free], [floor, held]]) {
    if (Math.abs(s) < tol) { if (Math.abs(a - goal) < tol * goal) { const far = ok(1e9), near = ok(1e-9); if (far && near) all = [0, Infinity]; else if (edge > 0) { const q = far ? [0, 1 / edge] : [1 / edge, Infinity]; all = all ? [0, Infinity] : q; } } continue; }
    const x = (goal - a) / s; if (x > 0 && ok(x) && !at.some((p) => Math.abs(p * x - 1) < 1e-9)) at.push(1 / x);
  }
  return { at: all ? at.filter((p) => p < all[0] * (1 - 1e-9) || p > all[1] * (1 + 1e-9)) : at.sort((p, q) => q - p), all };
}
/** Smallest and largest output that any price level can bring (limits included; ±Infinity when there is none), and whether the largest is only approached as P grows without end. */
export function reach(o = {}) {
  const { normal, floor, M, k } = lines(o), g0 = k * floor[0], g1 = k * floor[1] - M, x = -g0 / g1, end = ([a, s]) => (Math.abs(s) < 1e-9 ? a : s > 0 ? Infinity : -Infinity);
  const ys = [g0 > 0 ? normal[0] : floor[0], end(g1 < 0 ? floor : normal)]; if (x > 0 && Number.isFinite(x)) ys.push(floor[0] + floor[1] * x); const most = Math.max(...ys); return [Math.min(...ys), most, most === ys[0] && (g0 > 0 ? normal : floor)[1] < -1e-9];
}
/** The same start for every response h of money demand: money is chosen so that Y = 1400 and i = 10% at P = 1. */
export const moneyFor = (h) => SLOPES.k * START.Y - h * START.r;
export const elasticity = (h) => { const { normal: [a, s] } = lines({ h, M: moneyFor(h) }); return -s / (a + s); };

/* ── 8.2: the flexible economy of 5.5, Y = A·K^0.3·L^0.7 with M·V = P·Y ── */
export const LABOUR = 0.7, Y_START = 10 ** 0.3, SPENDING = 200;
/**
 * Factors relative to the start: m money, a technology, k capital, l normal work. `pass`: share of a price change that wages follow (1 = flexible).
 * Wages are set for the resources at hand and the old amount of money; firms then hire up to the point where the last hour pays its wage.
 */
export function supply({ m = 1, a = 1, k = 1, l = 1, pass = 1 } = {}) {
  const star = a * k ** (1 - LABOUR) * l ** LABOUR, up = m ** ((LABOUR * (1 - pass)) / (1 - LABOUR * pass)), y = star * up, p = m / y, before = 1 / star, wage = (p / before) ** pass;
  return { star, y, p, hours: l * up ** (1 / LABOUR), W: wage * (star / l) * before, real: (wage * (star / l) * before) / p, Y: Y_START * y, Ystar: Y_START * star, P: (SPENDING / Y_START) * p };
}

/* ── 8.2 and 8.4: the record ── */
export const quarter = (US, name) => (Number(name.slice(0, 4)) - US.first) * 4 + Number(name.at(-1)) - 1;
export const nameOf = (US, i) => `${US.first + Math.floor(i / 4)}Q${(i % 4) + 1}`;
export const timeOf = (US, i) => US.first + i / 4 + 0.125;
export const gap = (US, i) => (US.potential[i] === null ? null : 100 * (US.gdp[i] / US.potential[i] - 1));
/** Growth since 2005Q1 (= 100) of real GDP, of today's potential and of an older estimate, at the j-th quarter after 2005Q1. */
export function since2005(US, VINTAGES, which, j) {
  const z = quarter(US, '2005Q1'), actual = (100 * US.gdp[z + j]) / US.gdp[z], potential = which === 'now' ? (100 * US.potential[z + j]) / US.potential[z] : VINTAGES[which][j];
  return { actual, potential, change: 100 * (actual / potential - 1) };
}
/** Output after a peak against a straight line (in logs) through the `years` before it, and against today's CBO potential; the peak is 100. */
export function recovery(US, peak, years, ahead) {
  const z = quarter(US, peak), n = Math.min(4 * years, z), xs = Array.from({ length: n + 1 }, (_, i) => i - n), ys = xs.map((x) => Math.log(US.gdp[z + x])), mx = xs.reduce((s, x) => s + x, 0) / xs.length, my = ys.reduce((s, x) => s + x, 0) / ys.length;
  const g = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0), line = (x) => (100 * Math.exp(my + g * (x - mx))) / US.gdp[z], last = Math.min(ahead, US.gdp.length - 1 - z), out = [];
  for (let x = -n; x <= last; x++) { const y = (100 * US.gdp[z + x]) / US.gdp[z], t = line(x), pot = US.potential[z + x], q = pot === null ? null : (100 * pot) / US.gdp[z]; out.push({ x, y, trend: t, potential: q, off: 100 * (y / t - 1), gap: gap(US, z + x), price: 100 * (US.deflator[z + x] / US.deflator[z] - 1) }); }
  return { rows: out, n, last, growth: 100 * (Math.exp(4 * g) - 1), at: (x) => out[x + n] };
}

/* ── 8.3: firms that fixed their price in advance ── */
/** Slope dP/dY of the short-run curve in logs: a(1 − s)/s; infinite when nobody is fixed. */
export const slopeOf = (s, a) => (s <= 0 ? Infinity : (a * (1 - s)) / s);
/** A change m of nominal spending (%), of which the share `known` was expected when prices were fixed. */
export function push({ s, a, m, known = 0 }) {
  const pe = known * m, slope = slopeOf(s, a), y = slope === Infinity ? 0 : (m - pe) / (1 + slope), p = m - y; return { pe, y, p, wish: p + a * y, slope };
}
/** Share of a small push that ends in output. */
export const realShare = (s, a) => (s <= 0 ? 0 : s / (s + a * (1 - s)));
/** Price level p(t) after a lasting change of nominal spending by m (%) at quarter 0, announced `ahead` quarters before. The share `l` of firms acts each quarter. */
export function overTime({ l, a, m, ahead = 0, last = 24 }) {
  const K = (a * l * l) / (1 - l), root = 1 + K / 2 - Math.sqrt(K + (K * K) / 4), rows = []; let p = 0, old = 0;
  for (let t = -ahead - 1; t <= last; t++) {
    const now = t >= 0 ? m : 0;
    if (t >= -ahead) p = root * p + (1 - root) * m * (t < 0 ? root ** -t : 1); // reset prices look ahead: the change counts with root^(quarters to go)
    const know = t < -ahead ? 0 : 1 - (1 - l) ** (t + ahead + 1), q = (know * a * now) / (1 - (1 - a) * know), prev = rows.at(-1);
    rows.push({ t, m: now, price: { p, y: now - p, d: p - old }, info: { p: q, y: now - q, d: q - (prev?.info.p ?? 0) } }); old = p;
  }
  return rows;
}
/** Quarter with the largest price change of a path, in size. */
export const peakOf = (rows, key) => rows.reduce((b, r) => (Math.abs(r[key].d) > Math.abs(b[key].d) + 1e-12 ? r : b));

/* ── 8.4: period by period ── */
/** Gap and price level (%) after a lasting change m of nominal spending. rule: 'last' (expect the last price level), 'trend' (extrapolate the last change), 'known' (foreseen). `scar`: share of the gap by which potential moves before the next period; oneWay: only when the gap is negative. */
export function dynamics({ m, k, rule = 'last', scar = 0, oneWay = false, n = 20 }) {
  const rows = [{ t: -1, y: 0, p: 0, pe: 0, star: 0, gap: 0 }]; let p1 = 0, p2 = 0, star = 0;
  for (let t = 0; t <= n; t++) { const pe = rule === 'known' ? m - star : rule === 'trend' ? 2 * p1 - p2 : p1, p = (pe + k * (m - star)) / (1 + k), y = m - p, gap = y - star; rows.push({ t, y, p, pe, star, gap }); p2 = p1; p1 = p; if (!oneWay || gap < 0) star += scar * gap; }
  return rows;
}
/** Where output ends when potential follows the gap. */
export const scarEnd = (m, k, scar, oneWay = false) => (oneWay && m > 0 ? 0 : scar === 0 ? 0 : (m * scar) / (k + scar));
/** Economy of 8.1 with prices that move by half the gap: P = Pe(1 + 0.5(Y − 1400)/1400), Pe the last price level. Started at P = 1. */
export function falling(A, n = 20, speed = 0.5) {
  const rows = [{ t: -1, P: 1, Y: FULL, i: START.r, held: false }]; let Pe = 1;
  for (let t = 0; t <= n; t++) { let lo = Pe * 0.3, hi = Pe * 2; for (let j = 0; j < 60; j++) { const q = (lo + hi) / 2; if (q > Pe * (1 + (speed * (demand(q, { A }).Y - FULL)) / FULL)) hi = q; else lo = q; } const P = (lo + hi) / 2; rows.push({ t, P, ...demand(P, { A }) }); Pe = P; }
  return rows;
}
