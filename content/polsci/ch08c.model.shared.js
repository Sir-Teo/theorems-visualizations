// Models for Political Science 8.8 to 8.10: exact divisor methods, Hamilton, the Quota method, quota and paradox tests, random populations, bias.
// A divisor method is given by its rounding points d(0) <= d(1) <= ..., a <= d(a) <= a + 1: the (a+1)-th seat has the priority p/d(a).

/** Exact squares of the rounding points as [numerator, denominator]. */
const SQUARE = { A: (a) => [a * a, 1], D: (a) => [4 * a * a * (a + 1) * (a + 1), (2 * a + 1) ** 2], H: (a) => [a * (a + 1), 1], W: (a) => [(2 * a + 1) ** 2, 4], J: (a) => [(a + 1) ** 2, 1] };
export const NAMES = { A: 'Adams', D: 'Dean', H: 'Hill', W: 'Webster', J: 'Jefferson', L: 'Hamilton', Q: 'Quota method' };
/** Rounding point as a number. `rule`: a letter, a number t for d(a) = a + t, or 'X' for the 1/5, 4/5 rule. */
export function point(rule, a) {
  if (typeof rule === 'number') return a + rule;
  switch (rule) {
    case 'A': return a; case 'J': return a + 1; case 'W': return a + 0.5; case 'H': return Math.sqrt(a * (a + 1)); case 'D': return (a * (a + 1)) / (a + 0.5);
    case 'X': return a % 2 ? a + 0.8 : a + 0.2; default: throw new Error(`no rule ${rule}`);
  }
}
const TABLES = Object.fromEntries(['A', 'D', 'H', 'W', 'J'].map((m) => [m, Float64Array.from({ length: 700 }, (_, a) => point(m, a))]));
const priority = (m, p, a) => { const d = TABLES[m][a]; return d === 0 ? p * 1e30 : p / d; };
/** Sign of p/d(a) - q/d(b) for whole populations. Floats decide unless they nearly agree; then whole numbers do. */
function compare(m, x, p, a, y, q, b) {
  if (Math.abs(x - y) > 1e-11 * Math.max(x, y)) return x - y;
  if (a === b) return p - q;
  const [n, d] = SQUARE[m](a), [k, l] = SQUARE[m](b), z = BigInt(p) ** 2n * BigInt(d) * BigInt(k) - BigInt(q) ** 2n * BigInt(l) * BigInt(n);
  return z > 0n ? 1 : z < 0n ? -1 : 0;
}
/** Divisor method for whole populations, seat by seat. `each(size, seats)` is called after every seat. Equal claims go to the state listed first; `tie` tells it. */
export function divisor(p, h, m, min = 0, each = null) {
  const n = p.length, a = new Array(n).fill(min), v = p.map((x) => priority(m, x, min));
  let last = -1, lastV = 0, lastA = 0;
  if (each) each(n * min, a);
  for (let size = n * min + 1; size <= h; size++) {
    let k = 0; for (let i = 1; i < n; i++) if (compare(m, v[i], p[i], a[i], v[k], p[k], a[k]) > 0) k = i;
    last = k; lastV = v[k]; lastA = a[k]; a[k]++; v[k] = priority(m, p[k], a[k]); if (each) each(size, a);
  }
  let tie = false; if (last >= 0) for (let i = 0; i < n; i++) if (i !== last && compare(m, v[i], p[i], a[i], lastV, p[last], lastA) === 0) tie = true;
  return { a, tie };
}
/** Hamilton (largest remainders) without a minimum, or raised to `min` first. null when the minimum takes too many seats. */
export function hamilton(p, h, min = 0) {
  const P = p.reduce((x, y) => x + y, 0), low = p.map((x) => Math.floor((x * h) / P + 1e-13)), exact = low.map((l, i) => { while (l * P > p[i] * h) l--; while ((l + 1) * P <= p[i] * h) l++; return l; });
  const a = exact.map((x) => Math.max(x, min)), rest = p.map((x, i) => (exact[i] >= min ? x * h - exact[i] * P : -1)), left = h - a.reduce((x, y) => x + y, 0); if (left < 0) return null;
  p.map((_, i) => i).sort((i, j) => rest[j] - rest[i] || i - j).slice(0, left).forEach((i) => a[i]++); return a;
}
/** Balinski and Young's Quota method: each new seat goes to the largest p/(a+1) among states still below their upper quota at the new size. */
export function quotaMethod(p, h, each = null) {
  const P = p.reduce((x, y) => x + y, 0), a = p.map(() => 0);
  for (let t = 1; t <= h; t++) { let k = -1; for (let i = 0; i < p.length; i++) if (a[i] * P < p[i] * t && (k < 0 || p[i] * (a[k] + 1) > p[k] * (a[i] + 1))) k = i; a[k]++; if (each) each(t, a); }
  return a;
}
export const give = (m, p, h) => (m === 'L' ? hamilton(p, h) : m === 'Q' ? quotaMethod(p, h) : divisor(p, h, m).a);
/** Floor and ceiling of the quota h p / P, in whole numbers. */
export function band(p, h, P) { const f = Math.floor((p * h) / P), lo = f * P > p * h ? f - 1 : (f + 1) * P <= p * h ? f + 1 : f; return [lo, lo * P === p * h ? lo : lo + 1]; }
/** For every state +1 above the upper quota, -1 below the lower quota, 0 inside. */
export function breaches(p, a, h) { const P = p.reduce((x, y) => x + y, 0); return p.map((x, i) => { const [lo, hi] = band(x, h, P); return a[i] > hi ? 1 : a[i] < lo ? -1 : 0; }); }

/** One census, one method, every House size from n (or 1) to `max`: seats per state and size. */
export function sweep(p, max, m, min = 0) {
  const n = p.length, rows = Array.from({ length: max + 1 }, () => null);
  if (m === 'L') { for (let h = Math.max(1, n * min); h <= max; h++) rows[h] = hamilton(p, h, min); } else if (m === 'Q') quotaMethod(p, max, (h, a) => { rows[h] = a.slice(); }); else divisor(p, max, m, min, (h, a) => { rows[h] = a.slice(); });
  return rows;
}

/* ── triangle of all populations ── */
/** Cells of the triangle of three shares: whole numbers with the sum 3N, exact centres of N² small triangles. */
export function cells(N) { const out = []; for (let i = 0; i < N; i++) for (let j = 0; i + j < N; j++) { const k = N - 1 - i - j; out.push([3 * i + 1, 3 * j + 1, 3 * k + 1, 1]); if (k > 0) out.push([3 * i + 2, 3 * j + 2, 3 * (k - 1) + 2, -1]); } return out; }
/** Three populations with any whole sum, joined by a fourth state that holds w per cent of everybody. */
export const withFourth = (p, w) => { const S = p[0] + p[1] + p[2]; return w ? [...p.map((x) => x * (100 - w)), S * w] : p.slice(); };
/** +1, -1 or 0 for each cell: some state above its upper or below its lower quota. Floating point; a quota this close to a whole number counts as whole. */
export function scan(list, w, h, m) {
  const d = points(m, h), n = w ? 4 : 3, a = new Int32Array(4), S = new Float64Array(4), out = new Int8Array(list.length); S[3] = w / 100;
  for (let c = 0; c < list.length; c++) { const p = list[c], sum = p[0] + p[1] + p[2]; for (let i = 0; i < 3; i++) S[i] = ((1 - S[3]) * p[i]) / sum; quick(S, 0, n, h, d, 0, a); for (let i = 0; i < n; i++) { const q = S[i] * h; if (a[i] > Math.ceil(q - 1e-9)) { out[c] = 1; break; } if (a[i] < Math.floor(q + 1e-9)) out[c] = -1; } }
  return out;
}

/* ── random populations ── */
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** `draws` sets of n shares, all sets of shares equally likely, each sorted from large to small. */
export function shares(n, draws, seed = 8) {
  const r = rng(seed), out = new Float64Array(n * draws), x = new Float64Array(n);
  for (let d = 0; d < draws; d++) { let S = 0; for (let i = 0; i < n; i++) { x[i] = -Math.log((Math.floor(r() * 2097152) + r()) / 2097152 || 1e-16); S += x[i]; } x.sort(); for (let i = 0; i < n; i++) out[d * n + i] = x[n - 1 - i] / S; }
  return out;
}
/** Fast divisor method for one row of shares: round the quota, then move single seats. Writes to `a`. */
export function quick(S, at, n, h, d, min, a) {
  let sum = 0;
  for (let i = 0; i < n; i++) { const q = S[at + i] * h, k = Math.floor(q); let x = q > d[k] ? k + 1 : k; if (x < min) x = min; a[i] = x; sum += x; }
  while (sum < h) { let k = 0, best = -1; for (let i = 0; i < n; i++) { const v = d[a[i]] === 0 ? 1e30 * S[at + i] : S[at + i] / d[a[i]]; if (v > best) { best = v; k = i; } } a[k]++; sum++; }
  while (sum > h) { let k = -1, best = Infinity; for (let i = 0; i < n; i++) if (a[i] > min) { const v = d[a[i] - 1] === 0 ? 1e30 * S[at + i] : S[at + i] / d[a[i] - 1]; if (v < best) { best = v; k = i; } } a[k]--; sum--; }
}
function quickHamilton(S, at, n, h, min, a) {
  let left = h; const r = new Float64Array(n);
  for (let i = 0; i < n; i++) { const q = S[at + i] * h, k = Math.floor(q); a[i] = Math.max(k, min); r[i] = k >= min ? q - k : -1; left -= a[i]; }
  while (left > 0) { let k = 0; for (let i = 1; i < n; i++) if (r[i] > r[k]) k = i; a[k]++; r[k] = -2; left--; }
  // the minimum can take more seats than there are: then the smallest claims above it give way
  while (left < 0) { let k = -1; for (let i = 0; i < n; i++) if (a[i] > min && (k < 0 || S[at + i] * h - a[i] < S[at + k] * h - a[k])) k = i; a[k]--; left++; }
}
export const points = (rule, h) => Float64Array.from({ length: h + 3 }, (_, a) => point(rule, a));
/** Mean of seats minus quota by rank of size, with its standard error. */
export function bias(S, n, draws, h, rule, min = 0) {
  const d = rule === 'L' ? null : points(rule, h), a = new Int32Array(n), m = new Float64Array(n), s = new Float64Array(n);
  for (let k = 0; k < draws; k++) { if (d) quick(S, k * n, n, h, d, min, a); else quickHamilton(S, k * n, n, h, min, a); for (let i = 0; i < n; i++) { const e = a[i] - S[k * n + i] * h; m[i] += e; s[i] += e * e; } }
  return Array.from(m, (x, i) => { const mean = x / draws; return { mean, se: Math.sqrt(Math.max(0, s[i] / draws - mean * mean) / (draws - 1)) }; });
}
/** Schuster, Pukelsheim, Drton and Draper: seat bias of the k-th largest of l parties for d(a) = a + t in a very large House. */
export const formula = (t, l, k) => { let s = -1; for (let j = k; j <= l; j++) s += 1 / j; return (t - 0.5) * s; };
/** How many of the draws break quota, and the last one that does. */
export function count(S, n, from, to, h, rule) {
  const d = points(rule, h), a = new Int32Array(n); let hits = 0, last = -1;
  for (let k = from; k < to; k++) { quick(S, k * n, n, h, d, 0, a); for (let i = 0; i < n; i++) { const q = S[k * n + i] * h; if (a[i] > Math.ceil(q) || a[i] < Math.floor(q)) { hits++; last = k; break; } } }
  return { hits, last };
}
/** 95% interval for a share, after Wilson. */
export function wilson(k, n) { const z = 1.96, p = k / n, c = (p + (z * z) / (2 * n)) / (1 + (z * z) / n), w = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n); return [k ? c - w : 0, k === n ? 1 : c + w]; }

/* ── Balinski and Young's pair of censuses ── */
export const PAIRS = { 100: [[3006, 400, 400, 394], [2394, 1197, 303, 306]], 60: [[602, 80, 80, 78], [478, 239, 61, 62]] };
/** All answers within quota. */
export function answers(p, h) { const P = p.reduce((x, y) => x + y, 0), out = [], go = (i, a, left) => { if (i === p.length) { if (!left) out.push(a); return; } const [lo, hi] = band(p[i], h, P); for (let x = hi; x >= lo; x--) if (x <= left) go(i + 1, [...a, x], left - x); }; go(0, [], h); return out; }
/** Pairs [i, j]: i grew by the larger factor and lost seats while j gained. */
export function paradoxes(p, q, a, b) { const out = []; for (let i = 0; i < p.length; i++) for (let j = 0; j < p.length; j++) if (i !== j && b[i] < a[i] && b[j] > a[j] && q[i] * p[j] > q[j] * p[i]) out.push([i, j]); return out; }
/** Pairs [i, j]: i is larger than j but has fewer seats. */
export function disorder(p, a) { const out = []; for (let i = 0; i < p.length; i++) for (let j = 0; j < p.length; j++) if (p[i] > p[j] && a[i] < a[j]) out.push([i, j]); return out; }

/* ── five states: the second census answers the reader's first ── */
export const FIVE = [824, 44, 44, 44, 44];
/** Gölz, Peters and Procaccia: with 9 seats for the first state the other seat-holder grows to 222; with 8 the two states without a seat shrink to 1. */
export function reply(first) { return first[0] === 9 ? FIVE.map((x, i) => (i && first[i] ? 222 : x)) : FIVE.map((x, i) => (i && !first[i] ? 1 : x)); }
/** The plain paradox: i did not shrink and lost, j did not grow and gained. */
export function plain(p, q, a, b) { const out = []; for (let i = 0; i < p.length; i++) for (let j = 0; j < p.length; j++) if (i !== j && b[i] < a[i] && b[j] > a[j] && q[i] >= p[i] && q[j] <= p[j]) out.push([i, j]); return out; }

/* ── bias in the box of quotients ── */
/** Share of the box [d(a-1), d(a)] × [d(b-1), d(b)] of quotients in which the smaller state (b seats) has more seats per person. */
export function smallShare(rule, a, b) {
  const x0 = point(rule, a - 1), x1 = point(rule, a), y0 = point(rule, b - 1), y1 = point(rule, b), k = b / a; if (Math.abs((y0 + y1) * a - (x0 + x1) * b) < 1e-9) return 0.5;
  const prim = (x) => { const y = k * x; return y <= y0 ? 0 : y >= y1 ? ((y1 - y0) ** 2) / (2 * k) + (y1 - y0) * (x - y1 / k) : ((y - y0) ** 2) / (2 * k); };
  return (prim(x1) - prim(x0)) / ((x1 - x0) * (y1 - y0));
}
/** Two states with whole populations share 1 to `max` seats: every answer (two at a tie). */
export function twoStates(rule, p, q, max) {
  const out = []; let a = 0, b = 0; const v = (x, k) => { const d = point(rule, k); return d === 0 ? x * 1e30 : x / d; };
  for (let h = 1; h <= max; h++) { const x = v(p, a), y = v(q, b), tie = Math.abs(x - y) < 1e-11 * x; if (tie) { out.push([[a + 1, b], [a, b + 1]]); if (h < max) { a++; b++; h++; out.push([[a, b]]); } } else { if (x > y) a++; else b++; out.push([[a, b]]); } }
  return out;
}
/** A larger answer that divides into a smaller one, which the rule then does not give: [larger, smaller expected, given]. */
export function outOfProportion(list) {
  for (let h = list.length; h > 1; h--) { if (list[h - 1].length > 1) continue; const [a, b] = list[h - 1][0]; for (let g = h - 1; g >= 1; g--) if ((a * g) % h === 0 && (b * g) % h === 0) { const want = [(a * g) / h, (b * g) / h], got = list[g - 1]; if (got.length > 1 || got[0][0] !== want[0]) return { big: [a, b], want, got: got[0] }; } }
  return null;
}
/** Balinski and Young's test: states with a quota of at least 1/2, smallest third against largest third, percentage advantage of the small. */
export function thirds(p, h, m) {
  const P = p.reduce((x, y) => x + y, 0), a = m === 'L' ? hamilton(p, h, 1) : divisor(p, h, m, 1).a, keep = p.map((x, i) => [x, a[i]]).filter((r) => 2 * r[0] * h >= P).sort((x, y) => y[0] - x[0]), k = Math.floor(keep.length / 3), rate = (l) => l.reduce((s, r) => s + r[1], 0) / l.reduce((s, r) => s + r[0], 0), S = rate(keep.slice(-k)), L = rate(keep.slice(0, k));
  return (100 * (S - L)) / Math.min(S, L);
}
