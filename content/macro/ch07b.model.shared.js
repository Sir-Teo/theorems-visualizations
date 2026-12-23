// Models for MACRO 7.5–7.8 and 7.11. Goods per year; interest rates in per cent a year; all parameters are teaching values, not estimates.
// The money demand is the one of lesson 5.10 (ch05.shared.js), so both lessons give the same rate.
import { liquidity } from './ch05.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** The economy of the Keynesian cross in this chapter: output 1350. */
export const BASE = { C0: 100, I0: 150, G: 200, T: 150, c: 0.75, Y: 1350 };

/** Income at which planned spending equals output: tax T + tY, investment I + jY, imports mY. */
export const income = ({ C0, c, T = 0, I, G, t = 0, j = 0, m = 0 }) => (C0 - c * T + I + G) / (1 - c * (1 - t) - j + m);

/* ── 7.5 taxes and purchases ── */
export const purchaseMultiplier = (c) => 1 / (1 - c);
export const taxMultiplier = (c) => -c / (1 - c);
/** Rounds of spending after purchases rise by dG and taxes by dT. The state buys in round 1; taxpayers and sellers react from round 2 on. */
export const rounds = (c, dG, dT, n) => Array.from({ length: n }, (_, k) => ({ buy: dG * c ** k, tax: k ? -dT * c ** k : 0 }));
/** Household spending once purchases have changed by dG and taxes by dT. Below zero the straight lines no longer describe an economy. */
export const consumptionAfter = (c, dG, dT) => BASE.Y - BASE.I0 - BASE.G + (c * (dG - dT)) / (1 - c);
/**
 * Purchases and lump-sum taxes both rise by B. `kind` breaks one hypothesis, `x` says how much.
 * Returns the change of income and its parts, dY = dC + dI + dG − dM, or null when no equilibrium exists.
 */
export function balanced(kind, c, x, B = 100) {
  const out = (dY, dC, dI = 0, dG = B, dM = 0) => ({ dY, dC, dI, dG, dM, times: dY / B });
  if (kind === 'invest') { if (c + x > 1 - 1e-9) return null; const dY = ((1 - c) * B) / (1 - c - x); return out(dY, c * (dY - B), x * dY); }
  if (kind === 'imports') { const dY = ((1 - c) * B) / (1 - c + x); return out(dY, c * (dY - B), 0, B, x * dY); }
  if (kind === 'shopping') { const h = c * (1 - x), dY = ((1 - h) * B) / (1 - h), dC = c * (dY - B); return out(dY, dC, 0, B, x * dC); }
  if (kind === 'rate') { const dY = ((1 - c) * B) / (1 - c + x); return out(dY, c * (dY - B), -x * dY); }
  if (kind === 'transfer') { const dY = ((x - c) * B) / (1 - c); return out(dY, (x - c) * B + c * dY, 0, 0); } // x: propensity of those who receive
  if (kind === 'payers') { const dY = ((1 - x) * B) / (1 - c); return out(dY, c * dY - x * B); } // x: propensity of those who pay
  return out(B, 0);
}
/** Income tax T = tY, no lump sum. Before: rate 1/9, revenue 150, purchases 200, income 1350. */
export const T0 = BASE.T / BASE.Y;
export const incomeAtRate = (t, dG) => income({ C0: BASE.C0, c: BASE.c, I: BASE.I0, t, G: BASE.G + dG });
/** The rate at which revenue has risen by exactly dG once income has settled. */
export const balancingRate = (dG) => (BASE.T + dG) / (BASE.Y + dG);

/* ── 7.6 thrift ── */
/** `k` of 100 equal households each cut spending by x at every income; the fall of income is shared equally. j: investment per unit of income. */
export function thrift(k, x, j = 0, c = BASE.c) {
  const dY = (-k * x) / (1 - c - j), each = ((1 - c) * dY) / 100;
  return { dY, saver: x + each, other: each, total: j * dY, wish: k * x };
}
/** Year by year: firms make what was demanded the year before. Spending is cut by s in year 1. */
export function thriftPath(s, j, n, c = BASE.c) {
  const out = [{ Y: BASE.Y, S: 200, plan: 200, stock: 0 }]; let Y = BASE.Y;
  for (let i = 1; i <= n; i++) { const S = 200 + s + (1 - c) * (Y - BASE.Y), plan = 200 + j * (Y - BASE.Y); out.push({ Y, S, plan, stock: S - plan }); Y -= S - plan; }
  return out;
}
/** What a cut s in spending turns into. b: investment gained per point of the interest rate. */
export function wayOut(kind, s, x, c = BASE.c, b = 25) {
  if (kind === 'rate') { const got = Math.min(s, b * x); return { dY: -(s - got) / (1 - c) || 0, lost: s - got, invest: got, abroad: 0, cut: got / b }; }
  if (kind === 'imports') { const dY = -s / (1 - c + x) || 0; return { dY, lost: -(1 - c) * dY || 0, invest: 0, abroad: -x * dY || 0, cut: 0 }; }
  if (kind === 'supply') return { dY: 0, lost: 0, invest: s, abroad: 0, cut: s / b };
  return { dY: -s / (1 - c) || 0, lost: s, invest: 0, abroad: 0, cut: 0 };
}

/* ── 7.7 IS ── the curve is held at (1350, 6 %) for every c and b */
export const R0 = 6;
export const investment = (r, b) => BASE.I0 + b * (R0 - r);
export const isIncome = (r, { c = BASE.c, b = 25, dG = 0, dT = 0 } = {}) => BASE.Y + (dG - c * dT + b * (R0 - r)) / (1 - c);
/** Planned spending at output Y and real rate r. */
export const planned = (Y, r, { c = BASE.c, b = 25, dG = 0, dT = 0 } = {}) => BASE.Y + c * (Y - BASE.Y) + dG - c * dT + b * (R0 - r);
/** Points of interest per unit of income; −Infinity for b = 0. */
export const isSlope = (c, b) => -(1 - c) / b;

/* ── 7.8 LM ── M/P = k Y e^(−h i), i a fraction in the model, per cent here */
export const KY = 0.5, H = 5;
export const lmRate = (Y, M, P = 1, k = KY, h = H) => 100 * liquidity(M, P, Y, k, h).i;
export const moneyWanted = (Y, i, k = KY, h = H) => liquidity(1, 1, Y, k, h).demand(i / 100);
/** Slope of the LM curve in points per unit of income where the rate is positive. */
export const lmSlope = (Y, h = H) => 100 / (h * Y);
/** Where IS and LM cross for expected inflation zero (real rate = nominal rate). */
export function cross(M, { dG = 0, b = 25, c = BASE.c, k = KY } = {}) {
  let lo = 0, hi = 40; const gap = (i) => isIncome(i, { dG, b, c }); if (gap(0) <= M / k) return { i: 0, Y: gap(0) };
  for (let n = 0; n < 60; n++) { const i = (lo + hi) / 2; if (lmRate(gap(i), M, 1, k) > i) lo = i; else hi = i; }
  const i = (lo + hi) / 2; return { i, Y: gap(i) };
}

/** Is the rate i the clearing rate to the nearest step of the slider (0.05 points)? */
export const RATE_STEP = 0.05;
export const clears = (Y, i, M = 500) => Math.abs(i - lmRate(Y, M)) <= RATE_STEP / 2 + 1e-9;

/* ── 7.11 multiplier and accelerator ── a and b are whole thousandths, so every verdict is exact */
/** Accelerator on consumption: Y = 1 + α(1+β)Y₁ − αβY₂. On output: Y = 1 + (α+v)Y₁ − vY₂. Returns both coefficients times 10⁶. */
export const coefficients = (a, b, on = 'consumption') => (on === 'output' ? { p: 1000 * (a + b), q: 1000 * b } : { p: a * (1000 + b), q: a * b });
/** wave: −1 none, 0 double root, +1 oscillation; grow: −1 dies out, 0 constant, +1 grows. */
export function verdict(a, b, on) {
  const { p, q } = coefficients(a, b, on), P = BigInt(p), D = 4n * BigInt(q) * 1000000n - P * P, s = (x) => (x > 0n ? 1 : x < 0n ? -1 : 0);
  return { wave: s(D), grow: q === 1000000 ? 0 : q > 1000000 ? 1 : -1 };
}
/** Roots of z² − pz + q. */
export function roots(a, b, on) {
  const { p, q } = coefficients(a, b, on), P = p / 1e6, Q = q / 1e6, w = verdict(a, b, on).wave;
  if (w > 0) { const re = P / 2, im = Math.sqrt(Math.max(0, Q - re * re)), size = Math.sqrt(Q); return { complex: true, z: [[re, im], [re, -im]], size, period: (2 * Math.PI) / Math.atan2(im, re) }; }
  const d = w === 0 ? 0 : Math.sqrt(Math.max(0, (P * P) / 4 - Q)), big = P / 2 + d; return { complex: false, z: [[big, 0], [big ? Q / big : 0, 0]], size: big, period: Infinity };
}
/** Income in periods 0…n in whole-number arithmetic; `start` (whole) is the income of the two periods before the state starts to spend 1 a period. */
export function path(a, b, n, on, start = 0) {
  const { p, q } = coefficients(a, b, on), E = 1000000n, P = BigInt(p), Q = BigInt(q), out = [start]; let x = BigInt(start), y = x, scale = 1n; // x, y: the last two incomes times scale
  for (let i = 0; i < n; i++) { const z = scale * E + P * y - Q * x; x = y * E; y = z; scale *= E; out.push(ratio(y, scale)); }
  return out;
}
function ratio(num, den) { const neg = num < 0n, m = neg ? -num : num, whole = m / den, rest = ((m % den) * 1000000000000000n) / den; const v = Number(whole) + Number(rest) / 1e15; return neg ? -v : v; }
/** The curve that parts smooth from waving paths, as the propensity α for a given accelerator. */
export const waveLine = (x, on) => (on === 'output' ? 2 * Math.sqrt(x) - x : (4 * x) / (1 + x) ** 2);
/** With a ceiling on output and a floor under investment ; `on` as above. */
export function bounded(alpha, beta, ceiling, floor, n, start = 0, on = 'consumption') {
  let y2 = start, y1 = start; const out = [{ Y: start, I: 0, hit: '' }];
  for (let i = 0; i < n; i++) { const raw = (on === 'output' ? beta : beta * alpha) * (y1 - y2), I = Math.max(-floor, raw), want = 1 + alpha * y1 + I, Y = Math.min(ceiling, want); out.push({ Y, I, hit: want > ceiling ? 'top' : raw < -floor ? 'low' : '' }); y2 = y1; y1 = Y; }
  return out;
}
