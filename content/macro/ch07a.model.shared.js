// Models for MACRO 7.1–7.4. Textbook constructions; every assumption that carries a result is a parameter or is named here.

/* ── 7.1 prices ── */
/** Mean life of a price in months, if changes come at any moment at a steady rate and a share f of prices changes at least once in a month (f as a fraction). With one chance a month, as in passThrough, the mean is 1/f. */
export const lifetime = (f) => (f <= 0 ? Infinity : f >= 1 ? 0 : -1 / Math.log(1 - f));
/** Share of prices still unchanged after t months. */
export const unchanged = (f, t) => (1 - f) ** t;
/** A one-off rise of money. groups: [[weight, f], …]; follow: weight that a firm gives to the average price when it sets its own (0: goes straight to the new level).
 *  Returns for months 0…n the share of the full (logarithmic) rise that the average price has made, and the aim of the firms that set prices in each month. */
export function passThrough(groups, n, follow = 0) {
  const W = groups.reduce((s, g) => s + g[0], 0), x = groups.map(() => 0), share = [0], aim = [0];
  for (let t = 1; t <= n; t++) { const a = 1 - follow + follow * share[t - 1]; let s = 0; groups.forEach(([w, f], i) => { x[i] += f * (a - x[i]); s += w * x[i]; }); aim.push(a); share.push(s / W); }
  return { share, aim };
}
/** Levels relative to the start. g: money after / before; velocity is constant, so spending = g. sells: do firms sell all that is asked at the posted price? */
export function levels(g, share, sells = true) { const P = g ** share, asked = g / P, Y = sells ? asked : Math.min(1, asked); return { P, asked, Y, unmet: asked - Y }; }

/* ── straight lines ── */
/** Least squares through points [x, y], each point counted once. */
export function line(pts) {
  const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n; let xx = 0, xy = 0, yy = 0;
  for (const [x, y] of pts) { xx += (x - mx) ** 2; xy += (x - mx) * (y - my); yy += (y - my) ** 2; }
  const slope = xy / xx; return { n, mx, my, slope, start: my - slope * mx, r2: (xy * xy) / (xx * yy) };
}

/* ── 7.3 the cross ── */
export const CROSS = { C0: 100, T: 150, G: 200 }; // our numbers, any unit of money a year
/** Planned spending when output (= income) is Y. */
export const planned = (Y, c, I) => CROSS.C0 + c * (Y - CROSS.T) + I + CROSS.G;
export const balance = (c, I) => (CROSS.C0 - c * CROSS.T + I + CROSS.G) / (1 - c);
/** The distance to the balance is multiplied by this at every step. */
export const factor = (c, phi) => 1 - phi * (1 - c);
/** 'steady' (factor in [0, 1)), 'over' (−1, 0), 'cycle' (−1), 'away' (below −1), judged with a tolerance of rounding only. */
export function kind(c, phi) { const q = factor(c, phi); return Math.abs(q + 1) < 1e-9 ? 'cycle' : q < -1 ? 'away' : q < -1e-9 ? 'over' : 'steady'; }
/** Output step by step: firms change output by phi × (planned spending − output). Stops when output would be negative (beyond rounding) or above `top`. */
export function steps(Y0, c, I, phi, n, top = Infinity) {
  const Y = [Y0]; for (let k = 0; k < n; k++) { const y = Y[k] + phi * (planned(Y[k], c, I) - Y[k]); if (y < -1e-6 || y > top) return { Y, left: true }; Y.push(Math.max(0, y)); } return { Y, left: false };
}

/* ── 7.4 the multiplier ── */
/** 1/(1 − c(1 − t) + m): t, share of extra income taxed; m, share of extra income spent on imports. */
export const multiplier = (c, t = 0, m = 0) => 1 / (1 - c * (1 - t) + m);
/** Rounds of an outlay of `first`: income earned at home, then what is saved, taxed, spent abroad and spent at home out of it. */
export function rounds(first, n, c, t = 0, m = 0) {
  const out = []; let income = first; for (let i = 0; i < n; i++) { const tax = t * income, abroad = m * income, saved = (1 - c) * (1 - t) * income, home = income - tax - abroad - saved; out.push({ income, tax, abroad, saved, home }); income = home; } return out;
}
/** Income above its old level in period p = 1, 2, …, one round to a period: a purchase made once, or in every period. */
export const extra = (first, p, c, always) => { if (!always) return first * c ** (p - 1); let s = 0; for (let i = 0; i < p; i++) s += first * c ** i; return s; };
/** Jobs. first: outlay a year; a1, a2: output per worker a year in the industries that get the outlay and in those that serve the later rounds. */
export function jobs(first, c, a1, a2) { const k = multiplier(c), direct = first / a1, later = ((k - 1) * first) / a2; return { k, direct, later, total: direct + later, kJobs: 1 + ((k - 1) * a1) / a2 }; }
