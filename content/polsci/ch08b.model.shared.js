// Models for POLSCI 8.4–8.7: largest remainders and divisor rules with exact comparisons, ranges of divisors, growth and new-state tests, goals and transfers.
// Populations and house sizes are whole numbers with p·h far below 2^53, so quotas split into whole seats and remainders without rounding.
import { C1820, C1890, C1900, C1940, C2020, OKLAHOMA } from './ch08b.data.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sum = (xs) => { let s = 0; for (const x of xs) s += x; return s; };
const table = (c) => ({ house: c.house, names: Object.keys(c.states), p: Object.values(c.states).map((s) => s[0]), law: Object.values(c.states).map((s) => s[1]) });
/** Each census as parallel lists, largest state first. */
export const CENSUS = { 1820: table(C1820), 1890: table(C1890), 1900: table(C1900), 1940: table(C1940), 2020: table(C2020) };
export const CODE = { Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA', Colorado: 'CO', Connecticut: 'CT', Delaware: 'DE', Florida: 'FL', Georgia: 'GA', Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA', Kansas: 'KS', Kentucky: 'KY', Louisiana: 'LA', Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA', Michigan: 'MI', Minnesota: 'MN', Mississippi: 'MS', Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV', 'New Hampshire': 'NH', 'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND', Ohio: 'OH', Oklahoma: 'OK', Oregon: 'OR', Pennsylvania: 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC', 'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX', Utah: 'UT', Vermont: 'VT', Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV', Wisconsin: 'WI', Wyoming: 'WY' };

/* ── divisor rules ── */
/** Squares of the rounding point d(a) between a and a+1 seats, as [numerator, denominator] in whole numbers. */
const SQUARE = { jefferson: (a) => [(a + 1) ** 2, 1], webster: (a) => [(2 * a + 1) ** 2, 4], hill: (a) => [a * (a + 1), 1], dean: (a) => [(2 * a * (a + 1)) ** 2, (2 * a + 1) ** 2], adams: (a) => [a * a, 1] };
/** The rounding point d(a). */
export const point = (rule, a) => { const [n, m] = SQUARE[rule](a); return Math.sqrt(n / m); };
/** Priority p/d(a) for the next seat of a state that holds a seats. */
export const priority = (p, a, rule) => { const d = point(rule, a); return d ? p / d : Infinity; };
/** Sign of p/d(a) − q/d(b); exact where the two are nearly equal. Two states without any seat under a rule with d(0) = 0: the larger one first. */
export function compare(rule, p, a, q, b) {
  const x = priority(p, a, rule), y = priority(q, b, rule); if (x === Infinity && y === Infinity) return Math.sign(p - q); if (x === Infinity || y === Infinity || Math.abs(x - y) > 1e-11 * x) return Math.sign(x - y);
  const B = BigInt, [n, m] = SQUARE[rule](a), [k, l] = SQUARE[rule](b), z = B(p) ** 2n * B(m) * B(k) - B(q) ** 2n * B(l) * B(n); return z > 0n ? 1 : z < 0n ? -1 : 0;
}
/** Seats of a state with p people for the whole-number divisor x. On a rounding point: Jefferson and Webster up, Adams down. */
export function roundAt(rule, p, x) { const n = Math.floor(p / x); if (rule === 'jefferson') return n; if (rule === 'adams') return n * x === p ? n : n + 1; if (rule === 'webster') return 2 * p >= (2 * n + 1) * x ? n + 1 : n; return p / x >= point(rule, n) ? n + 1 : n; }
/**
 * The divisor rule for h seats, at least `min` for each state (h ≥ min·s). Starts from the seats at the divisor P/h and adds or takes seats one at a time.
 * [lo, hi]: the divisors that give these seats. tie: another answer is just as good (lo = hi); ties go to the state earlier in the list.
 */
export function divisor(p, h, rule, min = 0) {
  const s = p.length, x = sum(p) / h, a = p.map((q) => { const n = Math.floor(q / x); return Math.max(min, q / x >= point(rule, n) ? n + 1 : n); }); let n = sum(a);
  const next = () => { let b = 0; for (let i = 1; i < s; i++) if (compare(rule, p[i], a[i], p[b], a[b]) > 0) b = i; return b; }, last = () => { let b = -1; for (let i = 0; i < s; i++) if (a[i] > min && (b < 0 || compare(rule, p[i], a[i] - 1, p[b], a[b] - 1) <= 0)) b = i; return b; };
  while (n < h) { a[next()]++; n++; } while (n > h) { a[last()]--; n--; }
  const up = next(), down = last();
  return { a, up, down, lo: priority(p[up], a[up], rule), hi: down < 0 ? Infinity : priority(p[down], a[down] - 1, rule), tie: down >= 0 && up !== down && compare(rule, p[up], a[up], p[down], a[down] - 1) === 0 };
}
/** Largest remainders. States whose whole seats lie below `min` are raised first and take no part in the hand-out. a is null if the minimum alone uses more than h seats. */
export function hamilton(p, h, min = 0) {
  const P = sum(p), rem = p.map((x) => (x * h) % P), whole = p.map((x, i) => (x * h - rem[i]) / P), raised = whole.map((f) => f < min), a = whole.map((f) => Math.max(f, min)), k = h - sum(a);
  const order = p.map((_, i) => i).filter((i) => !raised[i]).sort((i, j) => rem[j] - rem[i] || i - j); if (k < 0 || k > order.length) return { a: null };
  for (let t = 0; t < k; t++) a[order[t]]++;
  return { a, P, rem, whole, raised, k, order, tie: k > 0 && k < order.length && rem[order[k - 1]] === rem[order[k]], cut: k === 0 ? 1 : k === order.length ? 0 : (rem[order[k - 1]] + rem[order[k]]) / (2 * P) };
}
export const seatsOf = (p, h, rule, min = 0) => (rule === 'hamilton' ? hamilton(p, h, min) : divisor(p, h, rule, min));
/**
 * What is rounded, and where the cut lies. Hamilton: the quota and one common cut in the fractions. Divisor rules: p/x and the state's own rounding point.
 * over = part above the whole number minus the cut: positive means rounded up. x: a divisor to use if it fits.
 */
export function standing(p, h, rule, min = 0, x = 0) {
  const r = seatsOf(p, h, rule, min); let value, cut;
  if (rule === 'hamilton') { value = p.map((q) => (q * h) / r.P); cut = p.map(() => r.cut); } else { const top = Number.isFinite(r.hi) ? r.hi : 2 * r.lo, use = x >= r.lo && x <= top ? x : (r.lo + top) / 2; r.x = use; value = p.map((q) => q / use); cut = value.map((q) => point(rule, Math.floor(q)) - Math.floor(q)); }
  const frac = rule === 'hamilton' ? r.rem.map((q) => q / r.P) : value.map((q) => q - Math.floor(q));
  return { ...r, value, frac, cut, over: frac.map((f, i) => f - cut[i]), raised: r.raised ?? value.map((q, i) => (frac[i] >= cut[i] ? Math.floor(q) + 1 : Math.floor(q)) < min) };
}

/* ── 8.4 ── */
/** Pairs [i, j]: i grew at least as fast as j, yet i loses a seat and j gains one. */
export function reversals(p0, a0, p1, a1) { const out = []; for (let i = 0; i < p0.length; i++) if (a1[i] < a0[i]) for (let j = 0; j < p0.length; j++) if (a1[j] > a0[j] && p1[i] * p0[j] >= p1[j] * p0[i]) out.push([i, j]); return out; }
export const START = [82, 13, 5];
/** Growth in steps of half a per cent: a whole number of people for every k. */
export const grown = (base, k) => base * (200 + k);
/** Three states, state 1 fixed; ks, kt: growth of states 2 and 3 in half per cents. 2 reversal, 1 seats move without one, 0 the same seats, −1 a tie. */
export function growthMap(base, h, rule, from, to) {
  const n = to - from + 1, out = new Int8Array(n * n), before = seatsOf(base, h, rule), a = [0, 0, 0], g = [0, 0, 0], p = [0, 0, 0], d = rule === 'hamilton' ? null : Float64Array.from({ length: h + 1 }, (_, i) => point(rule, i));
  p[0] = grown(base[0], 0);
  for (let u = 0; u < n; u++) for (let w = 0; w < n; w++) {
    g[1] = from + u; g[2] = from + w; p[1] = grown(base[1], g[1]); p[2] = grown(base[2], g[2]); let tie = false;
    if (!d) { const P = p[0] + p[1] + p[2], r0 = (p[0] * h) % P, r1 = (p[1] * h) % P, r2 = (p[2] * h) % P; a[0] = (p[0] * h - r0) / P; a[1] = (p[1] * h - r1) / P; a[2] = (p[2] * h - r2) / P; const k = h - a[0] - a[1] - a[2], top = Math.max(r0, r1, r2), low = Math.min(r0, r1, r2), mid = r0 + r1 + r2 - top - low;
      if (k === 1) { tie = top === mid; a[r0 === top ? 0 : r1 === top ? 1 : 2]++; } else if (k === 2) { tie = mid === low; const l = r2 === low ? 2 : r1 === low ? 1 : 0; for (let i = 0; i < 3; i++) if (i !== l) a[i]++; }
    } else { a[0] = a[1] = a[2] = 0; let x = p[0] / d[0], y = p[1] / d[0], z = p[2] / d[0], got = 0; for (let t = 0; t < h; t++) { const b = x >= y && x >= z ? 0 : y >= z ? 1 : 2; got = b === 0 ? x : b === 1 ? y : z; a[b]++; const v = p[b] / d[a[b]]; if (b === 0) x = v; else if (b === 1) y = v; else z = v; } const next = Math.max(x, y, z); tie = got !== Infinity && got - next < 1e-11 * got; }
    let v = tie ? -1 : 0; if (!tie) for (let i = 0; i < 3; i++) { if (a[i] !== before.a[i] && !v) v = 1; if (a[i] < before.a[i]) for (let j = 0; j < 3; j++) if (a[j] > before.a[j] && g[i] >= g[j]) v = 2; }
    out[w * n + u] = v;
  }
  return out;
}
/** Three states with 100 (thousand) people, no two alike, no tie at h seats. */
export function otherStart(seed) { let s = seed * 7919 + 13; const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; for (;;) { const b = 6 + Math.floor(30 * r()), c = 3 + Math.floor((b - 4) * r()); if (c < b && 100 - b - c > b) return [100 - b - c, b, c]; } }

/** Census of 1900 carried forward t years at each state's yearly growth from 1890 to 1900. Utah has no count of 1890 here and is held fixed. */
const old = Object.fromEntries(CENSUS[1890].names.map((n, i) => [n, CENSUS[1890].p[i]]));
export const RATE = CENSUS[1900].names.map((n, i) => (old[n] ? (CENSUS[1900].p[i] / old[n]) ** 0.1 : 1));
export const projected = (t) => CENSUS[1900].p.map((x, i) => Math.round(x * RATE[i] ** t));

/* ── 8.5 ── */
/** Old states before, and after a newcomer with q people and m extra seats has joined. kind: 'same', 'moved' (newcomer got m, old seats changed), 'other' (newcomer got another number), 'tie'. */
export function join(p, h, q, m, rule, min = 0, before = seatsOf(p, h, rule, min)) {
  const after = seatsOf([...p, q], h + m, rule, min), a = after.a.slice(0, -1), got = after.a[p.length], moved = a.map((x, i) => x - before.a[i]);
  return { before: before.a, after: a, got, moved, kind: before.tie || after.tie ? 'tie' : got !== m ? 'other' : moved.some(Boolean) ? 'moved' : 'same' };
}
/** Fair share of a newcomer at the old number of people per seat, and the same rounded to the nearest whole number (at least one). */
export const fairShare = (p, h, q) => (q * h) / sum(p);
export const fairSeats = (p, h, q) => Math.max(1, Math.floor((2 * q * h + sum(p)) / (2 * sum(p))));
export { OKLAHOMA };

/* ── 8.6 ── */
/** Three things an allotment can keep small. */
export const GOALS = {
  jefferson: (p, a) => { let z = 0; for (let i = 0; i < p.length; i++) z = Math.max(z, a[i] / p[i]); return z; },
  webster: (p, a) => { const P = sum(p), h = sum(a); let z = 0; for (let i = 0; i < p.length; i++) z += p[i] * (a[i] / p[i] - h / P) ** 2; return z; },
  adams: (p, a) => { let z = 0; for (let i = 0; i < p.length; i++) z = Math.max(z, p[i] / a[i]); return z; },
};
/** Every transfer of one seat from i to j (i keeps at least one), with the change of the goal in per cent. Changes below 1e-9 % count as none. */
export function transfers(p, a, goal) { const f = GOALS[goal], now = f(p, a), out = [], b = [...a]; for (let i = 0; i < p.length; i++) if (a[i] > 1) for (let j = 0; j < p.length; j++) if (i !== j) { b[i]--; b[j]++; const d = 100 * (f(p, b) / now - 1); out.push({ i, j, d: Math.abs(d) < 1e-9 ? 0 : d }); b[i]++; b[j]--; } return out; }
/** Best transfers one after the other, until none improves the goal. */
export function walk(p, a, goal) { const path = [{ a: [...a] }]; for (;;) { const now = path[path.length - 1].a, t = transfers(p, now, goal).reduce((m, z) => (z.d < m.d ? z : m), { d: 0 }); if (t.d === 0 || path.length > 60) return path; const b = [...now]; b[t.i]--; b[t.j]++; path.push({ a: b, i: t.i, j: t.j, d: t.d }); } }

/* ── 8.7 ── */
/** The seats given out from a minimum of one each, in order of priority, for ranks from..to. */
export function priorityList(p, rule, from, to) { const a = p.map(() => 1), v = p.map((q) => priority(q, 1, rule)), out = []; for (let rank = p.length + 1; rank <= to; rank++) { let b = 0; for (let i = 1; i < p.length; i++) if (v[i] > v[b] || (v[i] === v[b] && p[i] > p[b])) b = i; a[b]++; if (rank >= from) out.push({ rank, i: b, seat: a[b], value: v[b] }); v[b] = priority(p[b], a[b], rule); } return out; }
/** Smallest change of the population of state i that brings one more (dir 1) or one fewer (dir −1) seat than now, others unchanged; null beyond the limit. */
export function peopleNeeded(p, h, rule, i, dir, limit) {
  const now = divisor(p, h, rule, 1).a[i], ok = (c) => { const q = [...p]; q[i] += dir * c; const s = divisor(q, h, rule, 1).a[i]; return dir > 0 ? s > now : s < now; };
  if (!ok(limit)) return null; let lo = 0, hi = limit; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ok(m)) hi = m; else lo = m; } return dir * hi;
}
/** Three ways to measure how unequal two states are. */
export const MEASURES = {
  size: (p, a, q, b) => Math.abs(p / a - q / b),
  relative: (p, a, q, b) => { const x = p / a, y = q / b; return Math.abs(x - y) / Math.min(x, y); },
  share: (p, a, q, b) => Math.abs(a / p - b / q),
};
