// Models for SPORT 1.9 to 1.11: hopscotch plans as graphs, counts from the Ethnographic Atlas, marks and metres, a small argument map.
import { FAMILIES, CODED } from './ch01c.data.shared.js';

/** Small seeded generator (mulberry32), numbers in [0, 1). */
export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ── 1.9 plans ── */
const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
/** A box cut by its two diagonals, as beds bottom, left, right, top. */
const cross = (a, b, c, d) => { const m = [(a + c) / 2, (b + d) / 2]; return { bottom: [[a, b], [c, b], m], left: [[a, d], [a, b], m], right: [[c, b], [c, d], m], top: [[c, d], [a, d], m] }; };
const sector = (i, n, r) => { const a = (k) => -Math.PI / 2 + (2 * Math.PI * k) / n, p = [[r, r]]; for (let j = 0; j <= 8; j++) { const t = a(i + j / 8); p.push([r + r * Math.cos(t), r + r * Math.sin(t)]); } return p; };
const cap = (y, w, h) => { const p = []; for (let j = 0; j <= 16; j++) { const t = (Math.PI * j) / 16; p.push([w / 2 + (w / 2) * Math.cos(t), y + h * Math.sin(t)]); } return p; };
const two = cross(0, 0, 4, 4), eight = cross(0, 1, 4, 5), seven = cross(0, 2.8, 4, 5.2);
/** beds[i] is bed i+1; landings lists the beds touched at each landing, in the order of the rule or of the numbers. */
export const PLANS = {
  1: { name: 'Fig. 1, a column', place: 'Crockham Hill, Kent', beds: [0, 1, 2, 3, 4].map((i) => rect(0, i, 4, i + 1)), out: [[1], [2], [3], [4], [5]], back: true, rule: 'hop from 1 to 5 and back' },
  2: { name: 'Fig. 2, a cut square', place: 'Crockham Hill, Kent', beds: [two.bottom, two.right, two.top, two.left], out: [[1], [2], [3], [4]], back: false, rule: 'hop from 1 to 4, and out' },
  3: { name: 'Fig. 3, singles and pairs', place: 'Crockham Hill, Kent', beds: [rect(1, 0, 3, 1.5), rect(2, 1.5, 4, 3), rect(0, 1.5, 2, 3), rect(1, 3, 3, 4.5), rect(2, 4.5, 4, 6), rect(0, 4.5, 2, 6)], out: [[1], [2, 3], [4], [5, 6]], back: true, rule: 'one foot in 2 and one in 3, the same in 5 and 6; jump round; go back' },
  4: { name: 'Fig. 4, a round', place: 'Crockham Hill, Kent', beds: [...Array(8)].map((_, i) => sector(i, 8, 2)), out: [...Array(8)].map((_, i) => [i + 1]), back: false, rule: 'hop from 1 to 8, and out' },
  7: { name: 'Fig. 7, twelve beds', place: 'a London pavement', beds: [rect(0, 0, 2, 1.4), rect(2, 0, 4, 1.4), rect(0, 1.4, 2, 2.8), rect(2, 1.4, 4, 2.8), seven.bottom, seven.left, seven.right, seven.top, rect(0, 5.2, 2, 6.6), rect(2, 5.2, 4, 6.6), rect(0, 6.6, 2, 8), rect(2, 6.6, 4, 8)], extra: cap(8, 4, 1.3), out: [...Array(12)].map((_, i) => [i + 1]), back: false, rule: null },
  8: { name: 'Fig. 8, a mixed plan', place: 'Roxton, near St Neots', beds: [rect(0, 0, 4, 1), eight.bottom, eight.left, eight.right, eight.top, rect(0, 5, 4, 6), rect(0, 6, 4, 7)], out: [[1], [2], [3], [4], [5], [6], [7]], back: true, rule: 'hop into each division and back' },
  10: { name: 'Fig. 10, a ladder', place: 'a London street', beds: [0, 1, 2, 3].flatMap((i) => [rect(0, 1.5 * i, 2, 1.5 * i + 1.5), rect(2, 1.5 * i, 4, 1.5 * i + 1.5)]), extra: cap(6, 4, 1), out: [...Array(8)].map((_, i) => [i + 1]), back: false, rule: null },
};
const sides = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
/** Length of the stretch that two sides have in common. */
function overlap([a, b], [c, d]) {
  const ux = b[0] - a[0], uy = b[1] - a[1], L = Math.hypot(ux, uy); if (L < 1e-9) return 0; const x = ux / L, y = uy / L, off = (p) => Math.abs((p[0] - a[0]) * y - (p[1] - a[1]) * x), at = (p) => (p[0] - a[0]) * x + (p[1] - a[1]) * y;
  if (off(c) > 1e-6 || off(d) > 1e-6) return 0; const s = [at(c), at(d)].sort((m, n) => m - n); return Math.max(0, Math.min(L, s[1]) - Math.max(0, s[0]));
}
/** Pairs of beds (numbers from 1) that share a stretch of side. A common corner is not enough. */
export function contacts(beds) { const e = []; for (let i = 0; i < beds.length; i++) for (let j = i + 1; j < beds.length; j++) if (sides(beds[i]).some((s) => sides(beds[j]).some((t) => overlap(s, t) > 0.02))) e.push([i + 1, j + 1]); return e; }
export const corners = (a, b) => a.some((p) => b.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6));
/** Sides to cross from bed `from` to every bed; index 0 is unused. */
export function distances(n, edges, from) { const d = Array(n + 1).fill(Infinity), q = [from]; d[from] = 0; for (const u of q) for (const [a, b] of edges) { const w = a === u ? b : b === u ? a : 0; if (w && d[w] === Infinity) { d[w] = d[u] + 1; q.push(w); } } return d; }
export const diameter = (n, edges) => Math.max(...Array.from({ length: n }, (_, i) => Math.max(...distances(n, edges, i + 1).slice(1))));
export const centre = (p) => { let A = 0, x = 0, y = 0; for (const [a, b] of sides(p)) { const c = a[0] * b[1] - b[0] * a[1]; A += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c; } return [x / (3 * A), y / (3 * A)]; };
/** Everything the page needs about a plan. */
export function study(plan) {
  const n = plan.beds.length, edges = contacts(plan.beds), far = distances(n, edges, 1), mid = plan.beds.map(centre), has = (a, b) => edges.some(([p, q]) => (p === a && q === b) || (p === b && q === a));
  const layers = []; for (let i = 1; i <= n; i++) (layers[far[i]] ??= []).push(i); layers.forEach((l) => l.sort((a, b) => mid[a - 1][0] - mid[b - 1][0]));
  const at = Array(n + 1); layers.forEach((l, y) => l.forEach((b, k) => { at[b] = [k - (l.length - 1) / 2, y]; }));
  const trip = [[], ...plan.out, ...(plan.back ? plan.out.slice(0, -1).reverse() : []), []];
  const jumps = plan.out.slice(1).map((l, i) => ({ from: plan.out[i], to: l, side: plan.out[i].some((a) => l.some((b) => has(a, b))) })).filter((j) => !j.side);
  return { n, edges, far, mid, at, layers, trip, jumps, diameter: diameter(n, edges), closed: has(1, n) };
}

/* ── 1.9 bending a column of eight ── */
export const ORDERS = { row: [0, 1, 2, 3, 4, 5, 6, 7], up: [0, 7, 1, 6, 2, 5, 3, 4], third: [0, 3, 6, 1, 4, 7, 2, 5] }; // ORDERS.x[k] = place of number k+1
/** Eight beds along an arc that turns through `turn` (0 to 1) of a full circle; half = half the width of a bed. */
export function bent(turn, half, n = 8) {
  const k = (2 * Math.PI * turn) / n, pt = (s, o) => (k < 1e-9 ? [o, s] : [(1 / k + o) * Math.cos(k * s) - 1 / k, (1 / k + o) * Math.sin(k * s)]), beds = [];
  for (let i = 0; i < n; i++) { const a = [], b = []; for (let j = 0; j <= 8; j++) { a.push(pt(i + j / 8, half)); b.push(pt(i + j / 8, -half)); } beds.push([...a, ...b.reverse()]); }
  const all = beds.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; const move = (p) => [p[0] - cx, p[1] - cy];
  return { beds: beds.map((p) => p.map(move)), mids: beds.map((_, i) => move(pt(i + 0.5, 0))) };
}
export const chain = (n, ring) => [...Array(n - 1)].map((_, i) => [i + 1, i + 2]).concat(ring ? [[1, n]] : []);
/** Sides crossed from each number to the next, and from the last number back to 1. */
export function walk(order, ring) { const n = order.length, e = chain(n, ring), d = order.map((_, i) => distances(n, e, i + 1)); return order.map((p, i) => d[p][order[(i + 1) % n] + 1]); }

/* ── 1.9 own a bed ── */
/** Longest run of neighbouring owned beds; on a ring the run may pass from the last bed to the first. */
export function run(mask, n, ring) { if (mask === (1 << n) - 1) return n; let best = 0, c = 0; for (let i = 0; i < (ring ? 2 * n : n); i++) { c = (mask >> (i % n)) & 1 ? c + 1 : 0; if (c > best) best = c; } return best; }
export const bits = (m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
/** For each number of owned beds: ways that leave a way through, and all ways. */
export function census(n, reach, ring) { const open = Array(n + 1).fill(0), all = Array(n + 1).fill(0); for (let m = 0; m < 1 << n; m++) { const b = bits(m); all[b]++; if (run(m, n, ring) <= reach) open[b]++; } return { open, all, total: open.reduce((a, b) => a + b, 0), most: open.reduce((a, x, i) => (x ? i : a), 0) }; }

/* ── 1.10 the Atlas ── */
export const ATLAS = FAMILIES.flatMap(([count, text]) => { const f = text.split(' ').map((t) => { const [a, m] = t.split('*'); return { region: a[0], level: +a[1], code: +a[2], n: m ? +m : 1 }; }); return Array.from({ length: count }, () => f); });
export const REGIONS = { all: 'NSAEPUM', noN: 'SAEPUM', N: 'N', S: 'S', A: 'A', E: 'E', P: 'P' };
const SETS = { strategy: { printed: '5678', exchanged: '4678' }, chance: { printed: '3478', exchanged: '3578' } };
export const played = (code, reading, game = 'strategy') => SETS[game][reading].includes(String(code));
/** The families left in a region, as rows [levels, yes, n]. */
export const families = (region, reading, game) => ATLAS.map((f) => f.filter((s) => REGIONS[region].includes(s.region)).map((s) => [s.level, played(s.code, reading, game), s.n])).filter((f) => f.length);
export function levels(fs) { const yes = [0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0]; for (const f of fs) for (const [l, y, k] of f) { n[l] += k; if (y) yes[l] += k; } return { yes, n }; }
/** [many levels & yes, many & no, few & yes, few & no]; "many" means at least `cut` levels. */
export function fourfold({ yes, n }, cut) { const t = [0, 0, 0, 0]; for (let l = 0; l < 5; l++) { const k = l >= cut ? 0 : 2; t[k] += yes[l]; t[k + 1] += n[l] - yes[l]; } return t; }
/** Yule’s Q, or null when a whole row or column is empty. */
export function yule([a, b, c, d]) { const p = a * d, q = b * c; return p + q > 0 ? (p - q) / (p + q) : null; }
/** One society drawn from every family, `times` times: the fourfold tables. */
export function onePerFamily(fs, cut, times, seed) {
  const r = rng(seed), size = fs.map((f) => f.reduce((a, s) => a + s[2], 0)), out = [];
  for (let k = 0; k < times; k++) { const t = [0, 0, 0, 0]; fs.forEach((f, i) => { let x = r() * size[i], j = 0; while (j < f.length - 1 && x >= f[j][2]) { x -= f[j][2]; j++; } t[(f[j][0] >= cut ? 0 : 2) + (f[j][1] ? 0 : 1)]++; }); out.push(t); }
  return out;
}
/** Exact chances of each number of hits (many levels & yes) when the games codes are shuffled inside every family. */
export function shuffled(fs, cut) {
  let p = [1]; for (const f of fs) { let N = 0, K = 0, m = 0; for (const [l, y, n] of f) { N += n; if (y) K += n; if (l >= cut) m += n; }
    const h = []; let w = 1; const lo = Math.max(0, m + K - N), hi = Math.min(m, K); let s = 0; for (let k = lo; k <= hi; k++) { h[k] = w; s += w; w *= ((K - k) * (m - k)) / ((k + 1) * (N - K - m + k + 1)); }
    const q = Array(p.length + hi).fill(0); for (let i = 0; i < p.length; i++) for (let k = lo; k <= hi; k++) q[i + k] += (p[i] * h[k]) / s; p = q; }
  return p;
}
/** Table after a doubt has been let in; share is between 0 and 1. The result is the expected table. */
export function doubt(kind, t, share, extra = [0, 0]) {
  const [a, b, c, d] = t, s = share;
  if (kind === 'flip') return [a * (1 - s) + b * s, b * (1 - s) + a * s, c * (1 - s) + d * s, d * (1 - s) + c * s];
  if (kind === 'missed') return [a, b, c + d * s, d * (1 - s)];
  return [a + extra[0] * s, b + extra[0] * (1 - s), c + extra[1] * s, d + extra[1] * (1 - s)]; // 'uncoded'
}
/** Societies with a code for levels but none for games: [many levels, few levels]. */
export function uncoded(region, cut, { n }) { const r = [0, 0]; for (let l = 0; l < 5; l++) { let k = -n[l]; for (const x of REGIONS[region]) k += CODED[x][l]; r[l >= cut ? 0 : 1] += k; } return r; }
/** Share of random mistakes: middle 90% of Q over `times` runs. */
export function flipBand(t, share, times, seed) { const r = rng(seed), qs = []; for (let k = 0; k < times; k++) { const m = t.map((n) => { let c = 0; for (let i = 0; i < n; i++) if (r() < share) c++; return c; }), q = yule([t[0] - m[0] + m[1], t[1] - m[1] + m[0], t[2] - m[2] + m[3], t[3] - m[3] + m[2]]); if (q !== null) qs.push(q); } qs.sort((x, y) => x - y); return qs.length ? [qs[Math.floor(0.05 * qs.length)], qs[Math.ceil(0.95 * qs.length) - 1]] : null; }

/* ── 1.11 metres and marks ── */
export const K = 120, METRE = 1.8; // FIS rules of 2008, hills with a K point from 100 m to below 170 m
export const far = (d) => 60 + METRE * (d - K);
/** Highest and lowest of five struck out, the other three added. */
export function style(marks) { const s = marks.map((m, i) => [m, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); return { sum: s[1][0] + s[2][0] + s[3][0], low: s[0][1], high: s[4][1] }; }
export const total = (D, S, w) => Math.max(0, D + w * S);
/** Weight at which two jumps are level, or null (never, or always). */
export const flip = (a, b) => { const s = b.S - a.S, w = Math.round(1e6 * (a.D - b.D)) / Math.round(1e6 * s); return s !== 0 && w >= 0 ? w : null; };
/** Ten invented jumps; tie from −1 to 1 says how far long jumps are also well held. */
export function field(seed, tie, n = 10) {
  const r = rng(seed), normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), half = (x) => Math.round(2 * x) / 2, out = [];
  for (let i = 0; i < n; i++) { const a = normal(), b = normal(), noise = [0, 0, 0, 0, 0].map(normal), z = tie * a + Math.sqrt(Math.max(0, 1 - tie * tie)) * b, d = half(Math.min(138, Math.max(104, 121 + 6 * a))), marks = noise.map((e) => half(Math.min(20, Math.max(13, 17.3 + 0.9 * z + 0.3 * e)))); out.push({ i, d, marks, D: far(d), S: style(marks).sum }); }
  return out;
}
const near = (x, y) => Math.abs(x - y) < 1e-7;
/** Rank of every jump at weight w; equal totals share the better place. */
export const ranks = (jumps, w) => { const t = jumps.map((j) => j.D + w * j.S); return t.map((x) => 1 + t.filter((y) => y > x && !near(x, y)).length); };
/** Winners as the weight grows from 0 without limit: [{ i, from, to }]; jumps alike in both count as one. */
export function winners(jumps) {
  let cur = jumps.reduce((a, b) => (b.D > a.D + 1e-9 || (near(b.D, a.D) && b.S > a.S) ? b : a)), w = 0; const out = [];
  for (;;) { let next = null, at = Infinity; for (const j of jumps) if (j.S > cur.S) { const x = (cur.D - j.D) / (j.S - cur.S); if (x < at - 1e-9 || (near(x, at) && j.S > next.S)) { at = x; next = j; } } out.push({ i: cur.i, from: w, to: at }); if (!next) return out; cur = next; w = at; }
}

/** Places for the numbers of dots (all in pixels): beside the dot, clear of every dot and of the numbers already placed; box = [left, top, right, bottom]. */
export function spots(points, box) {
  const done = []; for (const [x, y] of points) {
    let best = null, least = Infinity;
    for (const far of [13, 18, 24, 31]) for (let k = 0; k < 16; k++) {
      const a = (Math.PI * k) / 8 - Math.PI / 4, p = [x + far * Math.cos(a), y + far * Math.sin(a)], miss = (q, gap) => Math.max(0, gap - Math.hypot(p[0] - q[0], p[1] - q[1]));
      const out = p[0] < box[0] + 8 || p[0] > box[2] - 8 || p[1] < box[1] + 8 || p[1] > box[3] - 8, cost = (out ? 1000 : 0) + 20 * points.reduce((s, q) => s + miss(q, 12.9), 0) + 20 * done.reduce((s, q) => s + miss(q, 16), 0) + far + 0.01 * k;
      if (cost < least) { least = cost; best = p; }
    }
    done.push(best);
  }
  return done;
}

/* ── 1.11 an argument map ── */
/** answers: the arguments (or the claim) that this one speaks against; reason: a reason for the claim. */
export const ARGUMENTS = [
  { id: 'james', who: 'James', year: '1963', reason: true, says: 'sport is made to be beautiful and shows drama' },
  { id: 'judged', who: 'judged', year: 'sports', reason: true, says: 'in skating and gymnastics the manner decides' },
  { id: 'beyond', who: 'Best', year: '1978', against: 'claim', says: 'art is about something beyond itself, sport is not' },
  { id: 'vivas', who: 'Vivas', year: '1959', against: 'claim', says: 'sport cannot be watched apart from the contest' },
  { id: 'best', who: 'Best', year: '1974', against: 'james', says: 'athletes prefer an ugly win to a graceful defeat' },
  { id: 'spec', who: 'C. & McF.', year: '2017', against: 'judged', says: 'marks reward prescribed moves, and winning stays the aim' },
  { id: 'krein', who: 'Krein', year: '2008', against: 'beyond', says: 'sport too carries meanings from outside it' },
  { id: 'mumford', who: 'Mumford', year: '2012', against: 'vivas', says: 'a purist watches for quality, whoever wins' },
  { id: 'kupfer', who: 'Kupfer', year: '1975', against: 'best', says: 'sport can have two aims at once, winning and beauty' },
  { id: 'abstract', who: 'C. & McF.', year: '2017', against: 'mumford', says: 'then you watch an abstraction, not the sport' },
];
/** Which accepted arguments still stand (an argument falls when a standing one answers it), and what becomes of the claim. */
export function weigh(accepted) {
  const on = new Set(accepted), memo = {}, stands = (id) => (memo[id] ??= on.has(id) && !ARGUMENTS.some((a) => a.against === id && stands(a.id)));
  const up = ARGUMENTS.filter((a) => stands(a.id)).map((a) => a.id), objection = ARGUMENTS.filter((a) => a.against === 'claim' && stands(a.id)).map((a) => a.id), reason = ARGUMENTS.filter((a) => a.reason && stands(a.id)).map((a) => a.id);
  return { up, objection, reason, verdict: objection.length ? 'falls' : reason.length ? 'stands' : 'open' };
}
/** Arguments whose single switch would change the verdict. */
export const hinges = (accepted) => { const v = weigh(accepted).verdict; return ARGUMENTS.filter((a) => weigh(accepted.includes(a.id) ? accepted.filter((x) => x !== a.id) : [...accepted, a.id]).verdict !== v).map((a) => a.id); };
