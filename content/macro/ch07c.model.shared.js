// Models for MACRO 7.9, 7.10 and 7.16. All parameters are chosen for teaching; none is estimated. Rates are in percentage points.

/* ── 7.9: IS–LM in levels and as changes from a start ── */
export const START = { Y: 1400, r: 10, C: 1100, I: 100, G: 200, T: 200, M: 500, C0: 200, I0: 300 };
export const SLOPES = { c: 0.75, b: 20, k: 0.5, h: 20 };
/** Levels: Y = C0 + c(Y − T) + I0 − b r + G and M/P = kY − h r. */
export function levels({ G = 200, T = 200, M = 500, C0 = 200, I0 = 300, c = 0.75, b = 20, k = 0.5, h = 20 } = {}) {
  const Y = (C0 - c * T + I0 + G + (b * M) / h) / (1 - c + (b * k) / h), r = (k * Y - M) / h;
  return { Y, r, C: C0 + c * (Y - T), I: I0 - b * r, G };
}
/** Output per unit of extra spending when the rate does not move. */
export const alpha = (c) => 1 / (1 - c);
/**
 * Changes from the start. dG: government purchases, dM: real money supply, dL: money people want to hold beyond kY − hi, dPi: expected inflation.
 * The IS curve uses the real rate i − π, the money market the nominal rate i. rule: 'money' (M/P fixed), 'nominal' (i fixed) or 'real' (i − π fixed).
 */
export function policy({ dG = 0, dM = 0, dL = 0, dPi = 0, c = 0.75, b = 20, k = 0.5, h = 20, rule = 'money' } = {}) {
  let y, i, m = dM;
  if (rule === 'money') { y = (dG + b * dPi - (b * (dL - dM)) / h) / (1 - c + (b * k) / h); i = (k * y + dL - dM) / h; }
  else { i = rule === 'real' ? dPi : 0; y = alpha(c) * (dG - b * (i - dPi)); m = k * y + dL - h * i; }
  const real = i - dPi, I = -b * real;
  return { y, i, real, I, C: c * y, G: dG, m, atOldRate: alpha(c) * dG, throughI: alpha(c) * I };
}
/** Rates on the two curves at an output change y (nominal, as changes). */
export const isRate = (y, { dG = 0, dPi = 0, c, b }) => dPi + (dG - (1 - c) * y) / b;
export const lmRate = (y, { dM = 0, dL = 0, k, h }) => (k * y + dL - dM) / h;
/** One more unit of G with M/P fixed: output, rate and investment. */
export function perUnit({ c, b, k, h }) { const D = 1 - c + (b * k) / h; return { Y: 1 / D, r: k / h / D, I: -(b * k) / h / D }; }

/* ── 7.10: the same economy in a slump, with a floor under the rate ── */
export const SLUMP = { Y0: 1200, full: 1400, M0: 620, h: 20, k: 0.5, a: 4, b: 20 };
/** IS: Y = 1200 + 4 dG − 80 i. Money: i = max(floor, (kY − M)/h). */
export function trap({ M = SLUMP.M0, dG = 0, floor = 0 } = {}) {
  const { Y0, h, k, a, b } = SLUMP, s = a * b, free = (Y0 + a * dG + (s * M) / h) / (1 + (s * k) / h), i = (k * free - M) / h;
  const held = i <= floor + 1e-9;
  return held ? { Y: Y0 + a * dG - s * floor, i: floor, held, idle: M - (k * (Y0 + a * dG - s * floor) - h * floor) } : { Y: free, i, held, idle: 0 };
}
/** Output at which the flat part of the curve ends. */
export const flatEnd = (M, floor) => (M + SLUMP.h * floor) / SLUMP.k;

/* ── 7.10: Krugman 1998, eqs (6) and (7): two dates, sticky price now ── */
export const KRUGMAN = { D: 0.95, rho: 2, P: 1, later: 0.9, full: 1, M0: 0.9 };
/** Price level later: money later over output later. A share `lasting` of the rise in money is believed to stay. */
export const priceLater = (M, lasting) => 1 + lasting * (M / KRUGMAN.M0 - 1);
export const spendingAt = (i, Pl) => KRUGMAN.later * (Pl / (KRUGMAN.D * KRUGMAN.P * (1 + i))) ** (1 / KRUGMAN.rho);
export const rateFor = (y, Pl) => ((KRUGMAN.later / y) ** KRUGMAN.rho * Pl) / (KRUGMAN.D * KRUGMAN.P) - 1;
export function krugman(M, lasting) {
  const Pl = priceLater(M, lasting), cap = spendingAt(0, Pl), want = Math.min(M / KRUGMAN.P, cap);
  if (want >= KRUGMAN.full - 1e-12) return { Pl, cap, y: 1, i: null, state: 'full' };
  return M / KRUGMAN.P > cap ? { Pl, cap, y: cap, i: 0, state: 'trap' } : { Pl, cap, y: M / KRUGMAN.P, i: rateFor(M / KRUGMAN.P, Pl), state: 'normal' };
}
/** Later price level at which spending reaches capacity with a zero rate. */
export const PRICE_NEEDED = KRUGMAN.D * (KRUGMAN.full / KRUGMAN.later) ** KRUGMAN.rho;

/* ── 7.10: Eggertsson and Woodford 2003, the slump that ends by chance ── */
export const EW = { sigma: 0.5, kappa: 0.02, beta: 0.99, low: -2, normal: 4 };
/** Largest chance of staying for which the solution carried forward from the end of the slump is bounded. */
export const P_LIMIT = (() => { const { sigma: s, kappa: k, beta: B } = EW, q = 1 + B + s * k; return (q - Math.sqrt(q * q - 4 * B)) / (2 * B); })();
/** Gap (%) and inflation (% a year) while the natural rate is low. `stay`: chance per quarter that it stays low; target in % a year. */
export function slump(stay, target, low = EW.low) {
  const { sigma: s, kappa: k, beta: B } = EW, pH = target / 400, xH = ((1 - B) * pH) / k, i = Math.max(0, (target + low) / 100);
  if (target + low >= 0) return { gap: 100 * xH, infl: target, rate: target + low, after: 100 * xH, expected: target, bound: false };
  const v1 = (1 - stay) * xH + s * ((1 - stay) * pH + low / 400 - i / 4), v2 = B * (1 - stay) * pH, det = (1 - stay) * (1 - B * stay) - s * k * stay;
  const x = ((1 - B * stay) * v1 + s * stay * v2) / det, p = (k * v1 + (1 - stay) * v2) / det;
  return { gap: 100 * x, infl: 400 * p, rate: 0, after: 100 * xH, expected: 400 * (stay * p + (1 - stay) * pH), bound: true };
}

/* ── 7.16: the three equation systems, as changes from I = 100 and i = 4% ── */
export const HICKS = { I: 100, i: 4, X: 20, s: 0.25, beta: 2.5, k: 0.5, lambda: 5, sigmaI: 0.5 };
/** system 'special': M = L(i); 'general': M = L(I, i); 'all': income and interest in all three. J: inducement to invest, m: money, a: income in the investment function. */
export function hicks({ system = 'general', J = 0, m = 0, a = 0, follow = false } = {}) {
  const { s, beta, k, lambda } = HICKS, kk = system === 'special' ? 0 : k, aa = system === 'all' ? a : 0, sig = system === 'all' ? HICKS.sigmaI : 0;
  const slope = s - aa, B = beta + sig;
  if (follow) { const y = J / slope; return { y, x: 0, m: kk * y, slope, B, kk, aa, sig }; }
  const y = (J + (B * m) / lambda) / (slope + (B * kk) / lambda), x = (kk * y - m) / lambda;
  return { y, x, m, slope, B, kk, aa, sig };
}
export const DEPRESSION = { J: -16, floor: 2 };
/** Two reasons for a level curve, started from the same slump. `special`: no income in money demand. `flat`: a normal LL that stops at a floor. */
export function twoFlats({ dJ = 0, m = 0 } = {}) {
  const { s, beta, k, lambda, I, i } = HICKS, J = DEPRESSION.J + dJ, x0 = DEPRESSION.floor - i, spend = (x) => I + (J - beta * x) / s;
  const special = { i: DEPRESSION.floor - m / lambda, I: spend(x0 - m / lambda) };
  const y = (J + (beta * m) / lambda) / (s + (beta * k) / lambda), x = (k * y - m) / lambda, held = x <= x0 + 1e-9;
  return { special, flat: held ? { i: DEPRESSION.floor, I: spend(x0), held } : { i: i + x, I: I + y, held }, end: I + (m + lambda * x0) / k };
}
