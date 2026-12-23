// Models for PHYSIO 7.1 to 7.4. Pure functions, no drawing.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ── 7.1 bookkeeping along the tubule ── */
/** What each part does: in − out (positive: given back to the blood; negative: added to the tubule). */
export const returned = (q) => q.slice(0, -1).map((x, i) => x - q[i + 1]);
/** Concentration in the fluid, mmol/L, from a flow in mmol/min and a water flow in mL/min. */
export const conc = (q, water) => (1000 * q) / water;
/** Urine flow when the proximal tubule takes back the share p of the filtrate G, and the rest of the tubule takes back
 *  either a fixed share or a fixed amount, set so that both give the same urine at the reference p0. */
export function urineAfter(G, p, { p0, u0 }, rest) { // u0: urine as a share of the filtrate at p0
  const left = G * (1 - p); return rest === 'share' ? left * (u0 / (1 - p0)) : Math.max(0, left - G * (1 - p0 - u0));
}
/** Mean of 1/N for a lognormal spread: E(G/N) = (G/E(N))·(1 + CV²) if G does not depend on N. */
export const meanOfRatios = (G, N, cv) => (G / N) * (1 + cv * cv);
/** Inverse of the standard normal distribution function (Acklam's rational approximation, error < 1.2e-9). */
export function probit(p) {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572], c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  if (p < 0.02425) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - 0.02425) return -probit(1 - p);
  const q = p - 0.5, r = q * q; return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
/** `n` made-up people with the same total filtration rate G and lognormal nephron numbers (mean N per kidney, spread cv). GFR in mL/min, result in nL/min. */
export function people(n, G, N, cv) {
  const s = Math.sqrt(Math.log(1 + cv * cv)), m = Math.log(N) - s * s / 2;
  return Array.from({ length: n }, (_, i) => { const k = Math.exp(m + s * probit((i + 0.5) / n)); return { N: k, sn: (G * 1e6) / (2 * k) }; });
}

/* ── 7.2 filtration along a glomerular capillary ── */
/** Pull of the plasma proteins, mmHg, from their concentration in g/dL. */
export const oncotic = (c) => 2.1 * c + 0.16 * c * c + 0.009 * c ** 3;
/** Protein concentration at which the pull equals P (bisection). */
export function balanceProtein(P) { let a = 0, b = 60; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (oncotic(m) < P) a = m; else b = m; } return (a + b) / 2; }
/** Largest share of the plasma that can be filtered, however long or leaky the capillary is. */
export const ceiling = ({ dP, CA }) => Math.max(0, 1 - CA / balanceProtein(dP));
/** Solve dQ/dx = −Kf (dP − π(CA·QA/Q)), Q(0) = QA, x from 0 to 1, by RK4.
 *  The capillary filters only where dP exceeds the pull; if it does not at the start, nothing is filtered (backflow is not modelled). */
export function capillary({ QA, Kf, dP, CA }, n = 400, keep = false) {
  const net = (q) => dP - oncotic((CA * QA) / q), h = 1 / n, path = keep ? [{ x: 0, Q: QA, pull: oncotic(CA), net: net(QA) }] : null; let Q = QA;
  const go = net(QA) > 0, f = (q) => -Kf * net(q);
  for (let i = 0; i < n; i++) {
    if (go) { const a = f(Q), b = f(Q + (h / 2) * a), c = f(Q + (h / 2) * b), d = f(Q + h * c); Q += (h / 6) * (a + 2 * b + 2 * c + d); }
    if (keep) path.push({ x: (i + 1) * h, Q, pull: oncotic((CA * QA) / Q), net: net(Q) });
  }
  return { S: QA - Q, FF: 1 - Q / QA, net: Math.max(0, net(Q)), start: net(QA), path };
}
/** Percent change of the filtration rate per percent change of one input. For flow and Kf the two always add up to 1. */
export function weight(p, key, e = 0.005) {
  const at = (k) => capillary({ ...p, [key]: p[key] * k }).S, a = at(1 - e), b = at(1 + e); return a > 0 && b > 0 ? Math.log(b / a) / Math.log((1 + e) / (1 - e)) : NaN;
}
/** The Kf that gives a wanted filtration rate, or NaN if the ceiling forbids it. */
export function kfFor(S, { QA, dP, CA }) {
  if (S >= QA * ceiling({ dP, CA })) return NaN; let a = 0.01, b = 60; for (let i = 0; i < 50; i++) { const m = Math.sqrt(a * b); if (capillary({ QA, Kf: m, dP, CA }, 800).S < S) a = m; else b = m; } return Math.sqrt(a * b);
}
/** Typical (root-mean-square) miss of predictions, as a ratio error in percent. */
export const miss = (pred, real) => 100 * (Math.exp(Math.sqrt(pred.reduce((s, p, i) => s + Math.log(p / real[i]) ** 2, 0) / pred.length)) - 1);

/* ── 7.3 clearance ── */
/** One substance. G: filtration rate; R: plasma flow (mL/min); free: share not bound; back: share of the filtered amount taken back;
 *  add: share removed by secretion from the plasma that was not filtered. P in mg/mL. Rates in mg/min. */
export function handle({ G, R, P, free, back, add }) {
  const filtered = G * free * P, taken = back * filtered, secreted = add * (R * P - filtered), out = filtered - taken + secreted; return { filtered, taken, secreted, out, C: out / P };
}
/** Urea in the last part of the tubule: `start` mL/min of clearance enters with a water flow W0; the water falls evenly to the urine flow V, and urea leaks out
 *  in proportion to (fluid − plasma) concentration with conductance A (mL/min). Returns rows [place 0…1, water flow, urea flow ÷ plasma concentration]; the last is the urea clearance.
 *  A model made for this lesson: start (75% of the filtered urea) and W0 are chosen; A is then set so that 0.6% of the filtrate as urine gives 34% of the filtered urea (Layton 2019, Table 3). */
export const UREA = { G: 105, start: 0.75 * 105, W0: 18, A: 4.47 };
export function ureaPath(V, { start, W0, A } = UREA, n = 2000) { // M: urea flow ÷ plasma concentration
  let M = start; const path = [[0, W0, M]]; const h = 1 / n, f = (x, m) => -A * (m / (W0 + (V - W0) * x) - 1);
  for (let i = 0; i < n; i++) { const x = i * h, a = f(x, M), b = f(x + h / 2, M + (h / 2) * a), c = f(x + h / 2, M + (h / 2) * b), d = f(x + h, M + h * c); M += (h / 6) * (a + 2 * b + 2 * c + d); if ((i + 1) % (n / 50) === 0) path.push([x + h, W0 + (V - W0) * (x + h), M]); }
  return path;
}
export const ureaClearance = (V, o, n) => ureaPath(V, o, n).at(-1)[2];

/* ── 7.4 the four conditions ── */
const HALF = 150, HALF2 = 30, P0 = 1; // mg/min filtered at which transport is half full; mg/mL at which the two errors cancel
/** Rates in mg/min for a plasma concentration P (mg/mL). `s` is the strength 0…1 of the broken condition. */
export function marker(kind, s, G, P) {
  const load = G * P, sat = (K) => (load * K) / (K + load), F0 = 105 * P0, match = (HALF / (HALF + F0)) / (HALF2 / (HALF2 + F0));
  const filtered = load * (kind === 'bound' ? 1 - s : 1), taken = kind === 'back' || kind === 'both' ? s * sat(HALF) : 0;
  const added = kind === 'add' ? s * sat(HALF) : kind === 'both' ? s * match * sat(HALF2) : 0, lost = kind === 'lost' ? s * filtered : 0;
  const out = filtered - taken + added - lost; return { load, filtered, taken, added, lost, out, C: P > 0 ? out / P : NaN };
}
/** Constant infusion into one well-mixed volume Vd (mL): Vd dP/dt = I − G·P. Time in min, I in mg/min, P in mg/mL. */
export const plasmaAt = (t, { G, Vd, I, start }) => { const s = I / G; return s + (start - s) * Math.exp((-G * t) / Vd); };
/** Amount filtered (mg) between two times. */
export const filteredBetween = (a, b, o) => { const s = o.I / o.G, k = o.G / o.Vd; return o.G * (s * (b - a) + ((o.start - s) * (Math.exp(-k * a) - Math.exp(-k * b))) / k); };
/** Rules for filtration rate by age. */
export const RULES = { old: () => 125, flat: () => 107.3, bent: (a) => (a <= 40 ? 107.3 : 107.3 * 0.988 ** (a - 40)) };
/** Weighted straight line through {x, y, se}. */
export function lineFit(d) { let s = 0, sx = 0, sy = 0, xx = 0, xy = 0; for (const { x, y, se } of d) { const w = 1 / se ** 2; s += w; sx += w * x; sy += w * y; xx += w * x * x; xy += w * x * y; } const b = (s * xy - sx * sy) / (s * xx - sx * sx); return { a: (sy - b * sx) / s, b }; }
/** Root-mean-square distance of the group means from a rule, in standard errors. */
export const inErrors = (d, f) => Math.sqrt(d.reduce((s, { x, y, se }) => s + ((y - f(x)) / se) ** 2, 0) / d.length);
