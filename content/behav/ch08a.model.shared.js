// Models for BEHAV 8.1, 8.2, 8.7 and 8.8. No drawing here.

/* ── 8.1 ── */
/** The six dishes: `fit` is the relative chance that a dish will do for a diner (invented numbers). */
export const DISHES = [
  { name: 'curry', veg: true, fit: 1.1 }, { name: 'beans', veg: true, fit: 0.75 }, { name: 'pasta', veg: true, fit: 0.95 },
  { name: 'fish', veg: false, fit: 0.9 }, { name: 'ham', veg: false, fit: 1.05 }, { name: 'beef', veg: false, fit: 1.25 },
];
/** Choices from a line of dishes. A share `quick` of the diners walk along and take the first dish that will do (each dish independently with chance easy·fit);
 *  if none will do they join the others, who look at everything and take a dish in proportion to its fit. Returns the shares taken by dish number. */
export function lineShares(order, quick, easy) {
  const total = DISHES.reduce((s, d) => s + d.fit, 0), calm = DISHES.map((d) => d.fit / total), first = DISHES.map(() => 0); let left = 1;
  for (const j of order) { const q = Math.min(1, easy * DISHES[j].fit); first[j] = left * q; left *= 1 - q; }
  const early = first.map((x) => quick * x), looked = calm.map((x) => (1 - quick + quick * left) * x);
  return { early, looked, calm, share: early.map((x, j) => x + looked[j]) };
}
export const vegShare = (share) => share.reduce((s, x, j) => s + (DISHES[j].veg ? x : 0), 0);
/** Part of the meals that end on another dish than if everybody looked at everything. */
export const moved = (r) => r.share.reduce((s, x, j) => s + Math.abs(x - r.calm[j]), 0) / 2;
export function orders(n = 6) { const out = []; (function go(a, rest) { if (!rest.length) out.push(a); rest.forEach((x, i) => go([...a, x], rest.filter((_, k) => k !== i))); })([], Array.from({ length: n }, (_, i) => i)); return out; }
const ALL = orders();
/** Vegetarian share and moved part for all 720 orders. */
export function allLines(quick, easy) { const veg = new Float64Array(720), shift = new Float64Array(720); ALL.forEach((o, i) => { const r = lineShares(o, quick, easy); veg[i] = vegShare(r.share); shift[i] = moved(r); }); return { veg, shift, mean: veg.reduce((a, b) => a + b, 0) / 720, low: Math.min(...veg), high: Math.max(...veg), least: Math.min(...shift) }; }
/** Availability: a share `open` takes any dish with equal chance; of the rest a share `keen` always takes a vegetarian one. */
export const available = (x, open, keen) => (1 - open) * keen + open * x;
/** Equal pull for each dish of a kind: the vegetarian share when one vegetarian dish pulls w times as much as another dish. */
export const evenPull = (x, w) => (w * x) / (w * x + 1 - x);
export const pullFrom = (x, share) => (share * (1 - x)) / ((1 - share) * x);

/* ── 8.2 ── */
/** A default that `happy` of the people want. The others gain from leaving; their gains, in minutes they would spend, are exponential with mean `stake`. */
export function exits(happy, cost, stake) { const go = Math.exp(-cost / stake); return { want: happy, left: (1 - happy) * go, stuck: (1 - happy) * (1 - go), stay: 1 - (1 - happy) * go }; }
/** The share who like the default if `stay` of the people are seen to stay at this cost; null if no share can explain it. */
export const happyFor = (stay, cost, stake) => { const h = 1 - (1 - stay) * Math.exp(cost / stake); return h >= -1e-9 ? Math.max(0, h) : null; };
/** Whole people that add up to n (largest remainders). */
export function people(parts, n = 100) { const raw = parts.map((p) => p * n), out = raw.map((x) => Math.floor(x + 1e-9)); let rest = n - out.reduce((a, b) => a + b, 0); raw.map((x, i) => [x - out[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (rest > 0) { out[i]++; rest--; } }); return out; }
/** Mean approval inside and outside a group of policies, for one country column. */
export function groupMeans(policies, inside, col) { const avg = (l) => (l.length ? l.reduce((s, p) => s + p.ok[col], 0) / l.length : null); return [avg(policies.filter((p) => inside.has(p.n))), avg(policies.filter((p) => !inside.has(p.n)))]; }

/* ── 8.7 ── */
/** Weight on the tax from the effect of a tax-inclusive tag: 1 − θ = (fall in sales ÷ mean ÷ tax) ÷ elasticity. Error by propagation. */
export function weight([effect, se], mean, tax, elasticity, seE = 0) { const v = -effect / mean / (tax / 100), miss = v / elasticity; return { visible: v, theta: 1 - miss, se: Math.hypot(se / mean / (tax / 100) / elasticity, (miss * seE) / elasticity) }; }
/** The same test on the full curve (1 + θ·tax)^−ε: the weight at which the measured fall ends on the curve of full attention, and how many standard errors θ = 0 ends above it. */
export function weightOnCurve([effect, se], mean, tax, elasticity) { const t = tax / 100, f = 1 + effect / mean; return { theta: ((1 + t) * f ** (1 / elasticity) - 1) / t, zero: (f - (1 + t) ** -elasticity) / (se / mean) }; }
/** Weight from two taxes: response to the tax hidden until the till, divided by the response to the tax inside the price. */
export function ratio([s, ss], [e, se]) { const t = s / e; return { theta: t, se: Math.hypot(ss / e, (t * se) / e) }; }
/** Sales relative to no tax, when buyers feel the price p(1 + θ·tax). */
export const sales = (theta, tax, elasticity) => (1 + theta * tax) ** -elasticity;

/* ── 8.8 ── */
/** A chain of steps [minutes]. At each step a share `snag` is lost whatever its length, and the rest go on with chance exp(−minutes ÷ patience). */
export function chain(minutes, snag, patience) { let p = 1; const after = [1]; for (const m of minutes) { p *= (1 - snag) * Math.exp(-m / patience); after.push(p); } return { after, share: p, minutes: minutes.reduce((a, b) => a + b, 0) }; }

const DV = 0.2, V0 = -24, N = 420, Z = 24; // grid of the monthly net value of a subscription, from −24 to +60 standard steps
const PHI = (x) => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804014327 * Math.exp((-x * x) / 2), p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
/** Einav, Klopack and Mahoney's model of a subscription, on a grid instead of simulated customers. The net value v follows v' = ρv + noise (standard deviation 1) and starts
 *  as an exponential with mean η. Each month a share λ takes a decision and leaves if v < 0; every `every` months all decide. Returns the share still paying in each month. */
export function keepPaying({ rho, eta }, lambda, every = 0, months = 120) {
  const sub = 20, T = new Float64Array((sub + 1) * (2 * Z + 1)); // chance to land in a cell, for `sub` positions of the centre inside a cell
  for (let i = 0; i <= sub; i++) for (let k = -Z; k <= Z; k++) T[i * (2 * Z + 1) + k + Z] = PHI((k + 0.5 - i / sub) * DV) - PHI((k - 0.5 - i / sub) * DV);
  let a = new Float64Array(N), b = new Float64Array(N); const paid = [1], first = Math.round(-V0 / DV), at = new Float64Array(N);
  // First month exactly: exponential start, integrated finely, then one step of noise.
  const spread = (centre, mass, to) => { const c = Math.min(N - 1, Math.max(0, (centre - V0) / DV - 0.5)), j = Math.floor(c), row = Math.round((c - j) * sub) * (2 * Z + 1); for (let k = -Z; k <= Z; k++) { const m = Math.min(N - 1, Math.max(0, j + k)); to[m] += mass * T[row + k + Z]; } };
  for (let i = 0; i < 400; i++) spread(rho * -eta * Math.log(1 - (i + 0.5) / 400), 1 / 400, a);
  for (let i = 0; i < N; i++) at[i] = rho * (V0 + (i + 0.5) * DV);
  for (let t = 1; t <= months; t++) {
    if (t > 1) { b.fill(0); for (let i = 0; i < N; i++) if (a[i] > 1e-12) spread(at[i], a[i], b); [a, b] = [b, a]; }
    const look = every && t % every === 0 ? 1 : lambda; let sum = 0;
    for (let i = 0; i < first; i++) a[i] *= 1 - look;
    for (let i = 0; i < N; i++) sum += a[i];
    paid.push(sum);
  }
  return paid;
}
/** Discounted number of paid months, 1% a month as in the paper; the month of signing up counts as paid. */
export const revenue = (paid, months = 120) => { let s = 0; for (let t = 0; t < months; t++) s += paid[t] / 1.01 ** t; return s; };
