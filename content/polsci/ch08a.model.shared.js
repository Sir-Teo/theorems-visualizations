// Models for POLSCI 8.1–8.3: quotas, largest remainders, divisor rules for comparison, sweeps over house sizes, three-state geometry.
// Populations and house sizes are whole numbers with p·h far below 2^53, so quotas are split into whole seats and remainders without rounding.
import { CENSUS, NAMES } from './ch08.data.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const sum = (xs) => xs.reduce((a, b) => a + b, 0);

/** One census as parallel lists, largest state first. */
export function census(year) {
  const { house, states } = CENSUS[year], codes = Object.keys(states).sort((a, b) => states[b][0] - states[a][0]);
  return { year, house, codes, names: codes.map((c) => NAMES[c]), p: codes.map((c) => states[c][0]), law: codes.map((c) => states[c][1]), P: sum(codes.map((c) => states[c][0])) };
}
export const SMALL = { year: 'small', house: 10, codes: ['A', 'B', 'C'], names: ['State A', 'State B', 'State C'], p: [4400, 3400, 2200], P: 10000 };

/** Exact split of the quota h·p/P: whole seats and remainder rem/P. */
export function quotas(p, h) {
  const P = sum(p), rem = p.map((x) => (x * h) % P), floor = p.map((x, i) => (x * h - rem[i]) / P);
  return { P, h, rem, floor, ceil: floor.map((f, i) => f + (rem[i] > 0 ? 1 : 0)), q: p.map((x) => (x * h) / P), frac: rem.map((r) => r / P) };
}
/** Every quota rounded to the nearest whole number (a half goes up). */
export const nearest = (p, h) => { const z = quotas(p, h); return z.floor.map((f, i) => f + (2 * z.rem[i] >= z.P ? 1 : 0)); };
/** Miss of nearest rounding, sum of seats minus h, for h = lo..hi. */
export const misses = (p, lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => ({ h: lo + i, miss: sum(nearest(p, lo + i)) - lo - i }));

/**
 * Hamilton's rule. States whose whole seats lie below `min` are raised first and take no part in the hand-out.
 * k: seats left over; order: the states that take part, largest remainder first; got[i]: received a left-over seat. a is null if the minimum alone uses more than h seats.
 */
export function hamilton(p, h, min = 0) {
  const z = quotas(p, h), raised = z.floor.map((f) => f < min), base = z.floor.map((f) => Math.max(f, min)), k = h - sum(base);
  const order = p.map((_, i) => i).filter((i) => !raised[i]).sort((i, j) => z.rem[j] - z.rem[i] || i - j), got = p.map(() => false);
  if (k >= 0) order.slice(0, k).forEach((i) => { got[i] = true; });
  return { ...z, raised, base, k, order, got, tie: k > 0 && k < order.length && z.rem[order[k - 1]] === z.rem[order[k]], a: k < 0 || k > order.length ? null : base.map((b, i) => b + (got[i] ? 1 : 0)) };
}

/** Squared rounding points of three divisor rules, used only to compare: the state with the largest p/d(a) gets the next seat. */
const POINT = { webster: (a) => (a + 0.5) ** 2, hill: (a) => a * (a + 1), jefferson: (a) => (a + 1) ** 2 };
/** Priority of each state for its next seat, given its a seats. */
export const priority = (p, a, rule) => p.map((x, i) => { const d = POINT[rule](a[i]); return d ? x / Math.sqrt(d) : Infinity; });
export function divisor(p, h, rule, min = 1) { return sweep(p, h, h, rule, min)[0].a; }

/** Seats for every house size lo..hi. Hamilton is computed afresh at each size; a divisor rule adds one seat at a time. */
export function sweep(p, lo, hi, rule, min = 1) {
  if (rule === 'hamilton') return Array.from({ length: hi - lo + 1 }, (_, i) => ({ h: lo + i, a: hamilton(p, lo + i, min).a }));
  const a = p.map(() => min), value = priority(p, a, rule), out = [];
  for (let h = sum(a); h <= hi; h++) {
    if (h >= lo) out.push({ h, a: [...a] });
    let best = 0; for (let i = 1; i < p.length; i++) if (value[i] > value[best] || (value[i] === value[best] && p[i] > p[best])) best = i;
    a[best]++; const d = POINT[rule](a[best]); value[best] = d ? p[best] / Math.sqrt(d) : Infinity;
  }
  return out;
}
/** All steps h−1 → h at which a state has fewer seats than before. */
export const losses = (rows) => rows.slice(1).flatMap(({ h, a }, t) => a.flatMap((x, i) => (x < rows[t].a[i] ? [{ h, i, from: rows[t].a[i], to: x }] : [])));

/** Three ways to measure how far whole seats are from exact proportion. Shares and districts: standard deviation in % of the mean, over persons and over districts. */
export const GOALS = {
  quota: (p, a) => { const { q } = quotas(p, sum(a)); return sum(a.map((x, i) => Math.abs(x - q[i]))); },
  square: (p, a) => { const { q } = quotas(p, sum(a)); return sum(a.map((x, i) => (x - q[i]) ** 2)); },
  shares: (p, a) => { const { q, P } = quotas(p, sum(a)); return 100 * Math.sqrt(sum(a.map((x, i) => p[i] * (x / q[i] - 1) ** 2)) / P); },
  districts: (p, a) => { const h = sum(a), { q } = quotas(p, h); return a.some((x) => x === 0) ? Infinity : 100 * Math.sqrt(sum(a.map((x, i) => x * (q[i] / x - 1) ** 2)) / h); },
};
/** The allotment that is best for each goal, at least one seat per state. */
export const bestFor = (p, h) => ({ quota: hamilton(p, h, 1).a, shares: divisor(p, h, 'webster'), districts: divisor(p, h, 'hill') });

/** Change of a goal when state i gives one seat to state j (NaN on the diagonal and where i would be left with none). */
export function swaps(p, a, goal) {
  const f = GOALS[goal], now = f(p, a), out = p.map(() => new Array(p.length).fill(NaN));
  for (let i = 0; i < p.length; i++) if (a[i] > 1) for (let j = 0; j < p.length; j++) if (i !== j) { const b = [...a]; b[i]--; b[j]++; const d = f(p, b) - now; out[i][j] = Math.abs(d) < 1e-9 ? 0 : d; }
  return out;
}

/* ── three states ── */
/** Fewest and most seats each state can get, over all ways to break ties. w: whole numbers. */
export function range3(w, h) {
  const W = w[0] + w[1] + w[2], lo = [0, 0, 0], r = [0, 0, 0]; let k = h; for (let i = 0; i < 3; i++) { r[i] = (w[i] * h) % W; lo[i] = (w[i] * h - r[i]) / W; k -= lo[i]; }
  const hi = [...lo]; for (let i = 0; i < 3; i++) { let above = 0, equal = 0; for (let j = 0; j < 3; j++) { if (r[j] > r[i]) above++; else if (r[j] === r[i]) equal++; } if (above + equal <= k) { lo[i]++; hi[i]++; } else if (above < k) hi[i]++; }
  return { lo, hi };
}
/** The states that lose a seat from h to h+1 whatever way ties are broken. */
export const losers3 = (w, h) => { const a = range3(w, h), b = range3(w, h + 1); return [0, 1, 2].filter((i) => b.hi[i] < a.lo[i]); };
/** Fast form of the same test for points of the plane without ties: does some state lose from H to H+1? Shares x + y + z = 1. */
const seat = [0, 0, 0], after = [0, 0, 0];
function fill3(x, y, z, H, out) { const a = x * H, b = y * H, c = z * H, i = Math.floor(a), j = Math.floor(b), l = Math.floor(c), k = H - i - j - l, f = a - i, g = b - j, e = c - l; out[0] = i; out[1] = j; out[2] = l; if (k === 1) out[f > g ? (f > e ? 0 : 2) : g > e ? 1 : 2]++; else if (k === 2) { out[0]++; out[1]++; out[2]++; out[f < g ? (f < e ? 0 : 2) : g < e ? 1 : 2]--; } }
export function loses3(x, y, H) { const z = 1 - x - y; fill3(x, y, z, H, seat); fill3(x, y, z, H + 1, after); return after[0] < seat[0] || after[1] < seat[1] || after[2] < seat[2]; }
/** Tenths of a per cent [A, B] for a tapped point of the plane. A tap where some state loses goes to the nearest such setting within one point, if there is one: strips can be thinner than the rounding. */
export function tapped3(a, b, H) {
  const A = clamp(Math.round(1000 * a), 10, 980), B = clamp(Math.round(1000 * b), 10, 990 - A), lost = (p, q) => losers3([p, q, 1000 - p - q], H).length > 0; if (!loses3(a, b, H) || lost(A, B)) return [A, B];
  let best = [A, B], far = Infinity; for (let p = A - 10; p <= A + 10; p++) for (let q = B - 10; q <= B + 10; q++) { const x = p - 1000 * a, y = q - 1000 * b, d = x * x + x * y + y * y; if (d < far && p >= 10 && q >= 10 && p + q <= 990 && lost(p, q)) { far = d; best = [p, q]; } }
  return best;
}
/** Chance of a loss from H to H+1 when all shares are equally likely, H ≥ 3 (McCune 2026, Theorem 1). */
export const chance3 = (H) => (H % 3 === 1 ? ((H - 1) * (H + 2) * (H * H + H - 4)) / (36 * H * H * (H + 1) ** 2) : ((H + 3) * (H - 2)) / (36 * H * (H + 1)));
/** The same chance counted over n points spread evenly over the triangle of shares (an additive sequence, folded into the triangle). */
export function counted3(H, n = 40000) {
  const g = 1.324717957244746; let hit = 0;
  for (let k = 1; k <= n; k++) { let x = (0.5 + k / g) % 1, y = (0.5 + k / (g * g)) % 1; if (x + y > 1) { x = 1 - x; y = 1 - y; } if (loses3(x, y, H)) hit++; }
  return hit / n;
}
/** Borders between the regions of equal answer for H seats, as segments of shares [[a, b], [a, b]]: hexagons round the whole-number points, cut by the triangle. */
export function borders3(H) {
  const out = [], add = (p, q) => out.push([[p[0] / H, p[1] / H], [q[0] / H, q[1] / H]]);
  for (let i = 0; i < H; i++) for (let j = 0; i + j < H; j++) { const c = [i + 1 / 3, j + 1 / 3], down = (x, y) => [x + 2 / 3, y + 2 / 3]; add(c, i + j < H - 1 ? down(i, j) : [i + 0.5, j + 0.5]); add(c, j ? down(i, j - 1) : [i + 0.5, 0]); add(c, i ? down(i - 1, j) : [0, j + 0.5]); }
  return out;
}

/** Long-run share of losing steps for sizes p1 > p2 > p3 (parts of 1) with no rational relation (Janson & Linusson 2011). */
export const longRunLaw = (s) => { const [x, y, z] = [...s].sort((a, b) => b - a); return ((x - z) * (y - z)) / 3; };
/** Whole-number weights: percentages as they stand, or moved by up to 0.11 of a point, to avoid simple ratios. HAIR was found by a search over random triples: for all 4851 whole-percent settings the count after 20,000 steps is within 0.15 percentage points of the law (tested). */
const HAIR = [955384, -1044726, 89342];
export const weights3 = (pct, nudge) => (nudge ? pct.map((x, i) => x * 1e7 + HAIR[i]) : pct);
/** Running count of losses per state for the steps 1→2, …, N→N+1; kept at the given sizes. */
export function longRun(w, N) {
  const count = [0, 0, 0], out = { h: [], n: [[], [], []] }; let next = 1, a = range3(w, 1);
  for (let h = 1; h <= N; h++) { const b = range3(w, h + 1); for (let i = 0; i < 3; i++) if (b.hi[i] < a.lo[i]) count[i]++; a = b; if (h >= next || h === N) { out.h.push(h); for (let i = 0; i < 3; i++) out.n[i].push(count[i]); next = Math.max(h + 1, Math.ceil(h * 1.05)); } }
  return out;
}
