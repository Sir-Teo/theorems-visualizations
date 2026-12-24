// Models for SOC 8.9 and 8.10: Braess's network of 1968, closures under a demand curve, and tolls. Flows in thousand cars an hour, times in minutes.
const clip = (x, a, b) => Math.min(b, Math.max(a, x));

/* Braess: narrow roads 10f, wide roads 50 + f, link 10 + f. Symmetric: y cars on each of the two old ways, z on the way over the link. */
export const outer = (d, z) => 50 + 5.5 * d + 4.5 * z; // time of an old way
export const inner = (d, z) => 10 + 10 * d + 11 * z; // time of the way over the link
/** Equilibrium when the way over the link costs `extra` more in tolls than an old way. */
export function settle(d, extra = 0) { const z = clip((40 - extra - 4.5 * d) / 6.5, 0, d); return { z, y: (d - z) / 2, old: outer(d, z), fresh: inner(d, z), mean: mean(d, z) }; }
export const mean = (d, z) => (d > 0 ? ((d - z) * outer(d, z) + z * inner(d, z)) / d : 50);
/** Flow over the link that makes the sum of all travel times least (convex in z). */
export const best = (d) => clip((40 - 9 * d) / 13, 0, d);
export const HURTS = [80 / 31, 80 / 9];

/* Trip time at equilibrium against total traffic: the open network, without the link, without the wide road A–work. */
export const openTime = (d) => (d <= 40 / 11 ? 10 + 21 * d : d < 80 / 9 ? settle(d).old : 50 + 5.5 * d);
const lostWide = (d) => { const z = clip((40 + d) / 12, 0, d); return { z, time: z < d ? 50 + 11 * d - z : 10 + 21 * d }; };
export const CLOSED = { link: (d) => 50 + 5.5 * d, wide: (d) => lostWide(d).time };
/** Flows on the three ways [over A, over B, over the link] after the closure. */
export const flowsAfter = (d, cut) => { if (cut === 'link') return [d / 2, d / 2, 0]; const { z } = lostWide(d); return [0, d - z, z]; };

/** Drivers change ways day by day: each day a share RATE per minute of advantage moves over (Smith's rule). Cars on the link after 0, 1, … days. */
export const RATE = 0.006;
export function days(d, n, steps = 20) {
  const out = [0]; let z = 0;
  for (let i = 0; i < n; i++) { for (let k = 0; k < steps; k++) { const gain = outer(d, z) - inner(d, z); z = clip(z + (RATE / steps) * gain * (gain > 0 ? d - z : 2 * z), 0, d); } out.push(z); }
  return out;
}

/** Closure under a falling demand curve d = q(1 + shift) + answer·(T0 − T), which passes through today's point (q, T0) when shift = 0. */
export const EPS = 1e-7;
export function closure(q, answer, shift, cut) {
  const T0 = openTime(q), S = CLOSED[cut], top = q * (1 + shift) + answer * T0; let Q = q * (1 + shift);
  if (answer > 0) { let lo = 0, hi = top; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; if (m + answer * S(m) < top) lo = m; else hi = m; } Q = (lo + hi) / 2; }
  const T1 = S(Q), dQ = Math.abs(Q - q) < EPS ? 0 : Q - q, dT = Math.abs(T1 - T0) < EPS ? 0 : T1 - T0, road = S(Q) - openTime(Q);
  return { T0, T1, Q, dQ, dT, own: Math.abs(road) < EPS ? 0 : road, demand: (x, s = shift) => (answer ? T0 + (q * (1 + s) - x) / answer : null) };
}
/** What the two signs prove when trip time never falls with traffic: 'yes' the closure itself saves time, 'no' it does not (both at the new traffic), 'open' they prove nothing. */
export const signs = (dQ, dT) => (dT < 0 && dQ >= 0 ? 'yes' : dT >= 0 && dQ <= 0 ? 'no' : 'open');

/* Tolls on that network. Marginal-cost tolls worked out for traffic D: flow × slope on every road, at the best flows. */
export function marginalTolls(D) { const z = best(D), y = (D - z) / 2, f = y + z; return { narrow: 10 * f, wide: y, link: z, old: 10 * f + y, fresh: 20 * f + z }; }
export function tolled(d, tolls, size = 1) { const e = settle(d, size * (tolls.fresh - tolls.old)); return { ...e, toll: (size * ((d - e.z) * tolls.old + e.z * tolls.fresh)) / d }; }
export const LINK_ONLY = { narrow: 0, wide: 0, link: 1, old: 0, fresh: 1 };

/* Two roads, 1,000 drivers: a highway that takes 60 min × (share of drivers on it), a bypass that always takes 60 min. 300 drivers value a minute r times as much as the other 700. */
export const WORTH = 0.2, FEW = 0.3;
export function twoRoads(toll, r = 1) {
  const a = 60 * WORTH, x = toll <= a * (1 - FEW) ? 1 - toll / a : toll >= a * r * (1 - FEW) ? Math.max(0, 1 - toll / (a * r)) : FEW;
  const group = (share, w) => { const time = 60 * (share * x + 1 - share), paid = share * toll; return { share, time, value: w * time, paid, before: 60 * w }; };
  const few = group(Math.min(x, FEW) / FEW, WORTH * r), many = group(Math.max(0, x - FEW) / (1 - FEW), WORTH);
  return { x, time: 60 * (x * x + 1 - x), worth: (FEW * few.value + (1 - FEW) * many.value) / (WORTH * (FEW * r + 1 - FEW)), back: toll * x, few, many, all: { time: 60 * (x * x + 1 - x), value: WORTH * 60 * (x * x + 1 - x), paid: x * toll, before: 60 * WORTH } };
}
/** Tolls [from, to] for the least total time, and for the least total value of the time lost. */
export const LEAST_TIME = 6;
export const leastWorth = (r) => (r < 7 / 3 ? [12 * (0.35 + 0.15 * r), 12 * (0.35 + 0.15 * r)] : [8.4, 8.4 * r]);

/* Constant elasticity: traffic = traffic of 2005 × (trip cost with charge ÷ without)^(−e). */
export const predicted = (base, trip, charge, e) => base * ((trip + charge) / trip) ** -e;
export function fitElasticity(series, trip, charge, last = series.length - 1) { let a = 0, b = 0; for (let i = 1; i <= last; i++) { const u = Math.log((trip + charge[i]) / trip); a -= u * Math.log(series[i] / series[0]); b += u * u; } return a / b; }
