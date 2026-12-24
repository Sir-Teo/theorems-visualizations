// Models for ECOL 7.4 (nitrogen boxes), 7.5 (residence times), 7.7 (litter) and 7.9 (carbon boxes). Our own; tests in tests/wave-ecol7b.test.mjs.
import { LIDET, K_CLASS, K_LINE, K_LOG, SOIL_N } from './ch07b.data.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

/* ── 7.4 Nitrogen in boxes: x = [soil, plants, animals, buried] in kg N per hectare ── */
export const NITRO = { up: 0.02, die: 0.25, graze: 0.05, waste: 1, bury: 0, input: 0, leach: 0, per: 0 };
/** Flows (kg N per hectare and year). per > 0: uptake = per · soil · plants instead of up · soil. */
export const flows = (p, [S, P, A]) => ({ up: p.per > 0 ? p.per * S * P : p.up * S, die: p.die * P, graze: p.graze * P, waste: p.waste * A, bury: p.bury * S, input: p.input, leach: p.leach * S });
/** Stocks at rising times (years), from x0 at time 0; fourth-order steps no longer than 0.4 of the shortest time in the system. */
export function nitrogen(over, x0, times) {
  const p = { ...NITRO, ...over }, { up, die, graze, waste, bury, input, leach, per } = p, sum = x0.reduce((a, b) => a + b, 0), fast = Math.max(die + graze, waste, (per > 0 ? per * sum * 2 : up) + bury + leach), longest = 0.4 / fast, out = []; let [S, P, A, B] = x0, t = 0;
  for (const T of times) {
    const n = Math.max(1, Math.ceil((T - t) / longest)), h = (T - t) / n;
    if (h > 0) for (let i = 0; i < n; i++) { let s = S, q = P, a = A, ds = 0, dq = 0, da = 0, db = 0; for (let j = 0; j < 4; j++) { const u = per > 0 ? per * s * q : up * s, w = j === 0 || j === 3 ? 1 : 2, g = j === 2 ? h : h / 2, ks = input - u + die * q + waste * a - (bury + leach) * s, kq = u - (die + graze) * q, ka = graze * q - waste * a; ds += w * ks; dq += w * kq; da += w * ka; db += w * bury * s; s = S + g * ks; q = P + g * kq; a = A + g * ka; } S += (h / 6) * ds; P += (h / 6) * dq; A += (h / 6) * da; B += (h / 6) * db; }
    t = T; out.push([S, P, A, B]);
  }
  return out;
}
/** Where it ends. total: the nitrogen in a closed system. null: no steady state (input without any loss). */
export function resting(over, total) {
  const p = { ...NITRO, ...over }, a = p.graze / p.waste, loss = p.die + p.graze;
  if (p.bury > 0) return p.input ? null : [0, 0, 0, total];
  if (p.per > 0) { const S = loss / p.per, P = Math.max(0, total - S) / (1 + a); return [Math.min(S, total), P, a * P, 0]; }
  const ratio = p.up / loss, S = p.input > 0 || p.leach > 0 ? (p.leach > 0 ? p.input / p.leach : null) : total / (1 + ratio * (1 + a));
  return S === null ? null : [S, ratio * S, ratio * a * S, 0];
}
/** The longest time constant (years) of the linear system; the part that never settles (total of a closed system) is left out. */
export function slowest(over) {
  const p = { ...NITRO, ...over }, u = p.up, d = p.die + p.graze, w = p.waste, l = p.leach; // det(K − λ) = −[(λ+u+l)(λ+d)(λ+w) − u·die·(λ+w) − u·graze·waste]
  const b = u + l + d + w, c = (u + l) * d + (u + l) * w + d * w - u * p.die, e = (u + l) * d * w - u * p.die * w - u * p.graze * w;
  if (l === 0) { const D = b * b - 4 * c; return 1 / (D > 0 ? (2 * c) / (b + Math.sqrt(D)) : b / 2); }
  let x = 0; for (let i = 0; i < 60; i++) x -= (((x + b) * x + c) * x + e) / ((3 * x + 2 * b) * x + c); return -1 / x;
}
/** Smallest change of the soil stock (kg N/ha) that a survey can see, if it falls with the root of the number of pits (our assumption). */
export const visible = (pits) => SOIL_N.detect * Math.sqrt(SOIL_N.pits / pits);

/* ── 7.5 One tank, three insides. tau = stock/flow; slow pool: share `into` of the flow, share `held` of the stock ── */
export const poolTimes = (tau, into, held) => [(tau * (1 - held)) / (1 - into), (tau * held) / into];
/** Share of a dye still inside t years after it came in with the inflow. */
export function washout(kind, t, tau, into = 0.107, held = 0.933) { if (t < 0) return 1; if (kind === 'mixed') return Math.exp(-t / tau); if (kind === 'pipe') return t < tau ? 1 : 0; const [f, s] = poolTimes(tau, into, held); return (1 - into) * Math.exp(-t / f) + into * Math.exp(-t / s); }
/** Mean time from entry to exit, and mean age of what is inside, of the steady tank. */
export function clocks(kind, tau, into = 0.107, held = 0.933) { if (kind === 'mixed') return { exit: tau, age: tau }; if (kind === 'pipe') return { exit: tau, age: tau / 2 }; const [f, s] = poolTimes(tau, into, held); return { exit: (1 - into) * f + into * s, age: (1 - held) * f + held * s }; }
/** When each of n dye atoms leaves, drawn with the numbers r() in (0, 1). Two pools: also which pool. */
export function exits(kind, n, tau, r, into = 0.107, held = 0.933) { const [f, s] = poolTimes(tau, into, held); return Array.from({ length: n }, () => { const a = r(), b = -Math.log(1 - r()), slow = kind === 'pools' && a < into; return { slow, at: kind === 'pipe' ? tau : b * (kind === 'mixed' ? tau : slow ? s : f) }; }); }
/** Largest gap between the dye and the line exp(−t/guess) from release to `span` years, in share of the dye. */
export function gap(kind, guess, tau, into, held, span = 5 * tau) { let g = 0; for (let i = 0; i <= 400; i++) { const t = span * (i / 400) ** 2, y = Math.exp(-t / guess); g = Math.max(g, Math.abs(washout(kind, t, tau, into, held) - y)); } if (kind === 'pipe') g = Math.max(g, 1 - Math.exp(-tau / guess), Math.exp(-tau / guess)); return g; }
/** The guess with the smallest largest gap: a scan, then a finer scan around it. */
export function bestLine(kind, tau, into, held) { let best = [Infinity, tau]; const scan = (a, b) => { for (let i = 0; i <= 160; i++) { const q = a * (b / a) ** (i / 160), g = gap(kind, q, tau, into, held); if (g < best[0]) best = [g, q]; } }; scan(tau / 1000, tau * 30); const c = best[1]; scan(c / 1.07, c * 1.07); return { gap: best[0], line: best[1] }; }
/** A mixed tank in balance until year 0; from then on the inflow changes by the rate g a year. Inflow at year 0 = 1. */
export function growing(tau, g, t) { const F = Math.exp(g * t), a = 1 / tau + g, M = Math.abs(a) < 1e-9 ? Math.exp(-t / tau) * (tau + t) : tau * Math.exp(-t / tau) + (F - Math.exp(-t / tau)) / a; return { inflow: F, stock: M, outflow: M / tau, byIn: M / F, byOut: tau }; }

/* ── 7.7 Litter ── */
/** Store (t/ha) of a litter layer after t years of steady fall L with loss rate k; the fall stops at year `end`. */
export const store = (L, k, t, end = Infinity) => (t <= end ? (L / k) * -Math.expm1(-k * t) : (L / k) * -Math.expm1(-k * end) * Math.exp(-k * (t - end)));
/** What is left at time t of the litter that fell between a and b. */
export const layer = (L, k, t, a, b) => (t <= a ? 0 : (L / k) * (Math.exp(-k * (t - Math.min(b, t))) - Math.exp(-k * (t - a))));
/** Litter of two kinds: share s with rate k2, the rest with k1. */
export const twoKinds = (s, k1, k2, t) => (1 - s) * Math.exp(-k1 * t) + s * Math.exp(-k2 * t);
/** One k fitted to the yearly bags 1..n: least squares on ln(mass left), through 100% at the start. */
export function fitK(mass, n) { let a = 0, b = 0; for (let t = 1; t <= n; t++) { a -= t * Math.log(mass(t)); b += t * t; } return a / b; }
export const LITTERS = { maple: [4, 'sugar maple'], drypetes: [5, 'Drypetes (a tropical tree)'], oak: [6, 'chestnut oak'], wheat: [7, 'wheat'], pine: [8, 'pine'] };
/** Share of the scatter of the mass left that a straight line on column `col` (2 = temperature, 3 = rain) explains. */
export function lidetLine(litter, col) { const j = LITTERS[litter][0], n = LIDET.length, mx = LIDET.reduce((s, r) => s + r[col], 0) / n, my = LIDET.reduce((s, r) => s + r[j], 0) / n; let xx = 0, xy = 0, yy = 0; for (const r of LIDET) { xx += (r[col] - mx) ** 2; xy += (r[col] - mx) * (r[j] - my); yy += (r[j] - my) ** 2; } return { slope: xy / xx, at: (x) => my + (xy / xx) * (x - mx), r2: (xy * xy) / (xx * yy) }; }
export const kLine = (T) => K_LINE.at0 + K_LINE.slope * T, kLog = (T) => Math.exp(K_LOG.at0 + K_LOG.slope * T);
export const kClass = (T) => K_CLASS.find(([a, b]) => T >= a && T < b) ?? null;

/* ── 7.9 Carbon in five boxes: air, surface sea, deep sea, plants, soil (Gt C) ── */
export const START = [591, 900, 37000, 450, 1650], GROWTH = 56.5, SEA = 54, DEEP = 60, PLANT = 0.4, BUFFER = 10, PAST = 174, ALL = 700;
/** Emissions (Gt C) of each year: PAST years growing at rate g and summing to ALL; then `after`: 'grow', 'hold' or 'fall' (in a straight line to zero over `fall` years). */
export function emissions(g, after, fall, years) { const e = seq(0, PAST - 1, PAST - 1, (i) => Math.exp(g * i)), s = ALL / e.reduce((a, b) => a + b, 0), last = e[PAST - 1] * s; return Float64Array.from({ length: years }, (_, y) => (y < PAST ? e[y] * s : after === 'grow' ? last * Math.exp(g * (y - PAST + 1)) : after === 'hold' ? last : Math.max(0, last * (1 - (y - PAST + 1) / (fall + 1))))); }
/** Yearly states of the five boxes under the emissions e. */
export function carbon(e, { plant = PLANT, buffer = BUFFER } = {}) {
  const [A0, M0, D0, V0, S0] = START, kv = GROWTH / V0, ks = GROWTH / S0, n = 4, h = 1 / n, out = [START.slice()], k = [0, 1, 2, 3].map(() => new Float64Array(5)), z = new Float64Array(5); let x = Float64Array.from(START);
  const f = (q, E, d) => { const np = GROWTH * (1 + plant * Math.log(q[0] / A0)), sea = SEA * (q[0] / A0 - 1 - buffer * (q[1] / M0 - 1)), down = DEEP * (q[1] / M0 - q[2] / D0); d[0] = E - sea - np + ks * q[4]; d[1] = sea - down; d[2] = down; d[3] = np - kv * q[3]; d[4] = kv * q[3] - ks * q[4]; };
  for (let y = 0; y < e.length; y++) { for (let i = 0; i < n; i++) { f(x, e[y], k[0]); for (let j = 0; j < 5; j++) z[j] = x[j] + (h / 2) * k[0][j]; f(z, e[y], k[1]); for (let j = 0; j < 5; j++) z[j] = x[j] + (h / 2) * k[1][j]; f(z, e[y], k[2]); for (let j = 0; j < 5; j++) z[j] = x[j] + h * k[2][j]; f(z, e[y], k[3]); for (let j = 0; j < 5; j++) x[j] += (h / 6) * (k[0][j] + 2 * k[1][j] + 2 * k[2][j] + k[3][j]); } out.push(Array.from(x)); }
  return out;
}
/** Change during year y (1 = first year): air, sea (both boxes), land (plants and soil). */
export const yearOf = (run, y) => { const a = run[y], b = run[y - 1]; return { air: a[0] - b[0], sea: a[1] + a[2] - b[1] - b[2], land: a[3] + a[4] - b[3] - b[4] }; };
/** Land alone: plant growth rises by the share `up` over `ramp` years, then stays; the death rate of plants rises by `death` in the same way. */
export function landLag(up, death, ramp, years = 250) {
  const V0 = START[3], S0 = START[4], kv = GROWTH / V0, ks = GROWTH / S0, r = (t) => (t <= 0 ? (ramp ? 0 : 1) : ramp ? Math.min(1, t / ramp) : 1), n = 8, h = 1 / n, out = []; let V = V0, S = S0;
  const grow = (t) => GROWTH * (1 + up * r(t)), die = (t) => kv * (1 + death * r(t)), f = (t, v, s) => [grow(t) - die(t) * v, die(t) * v - ks * s], put = (y) => { const g = grow(y), d = ks * S; out.push({ grow: g, decay: d, sink: g - d, plants: V, soil: S, more: V + S - V0 - S0 }); }; put(0);
  for (let y = 0; y < years; y++) { for (let i = 0; i < n; i++) { const t = y + i * h, a = f(t, V, S), b = f(t + h / 2, V + (h / 2) * a[0], S + (h / 2) * a[1]), c = f(t + h / 2, V + (h / 2) * b[0], S + (h / 2) * b[1]), d = f(t + h, V + h * c[0], S + h * c[1]); V += (h / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); S += (h / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); } put(y + 1); }
  return { rows: out, end: V0 * ((1 + up) / (1 + death) - 1) + S0 * up };
}
