// Models for LING 9.1–9.3: trees from shared changes, waves over villages, lines on a map. No drawing here.
import { LANGS, CHANGES, ROMANCE, GROUPS, CELLS } from './ch09.data.shared.js';

/** A small seeded generator of numbers in [0, 1). */
export const rng = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ── 9.1: groups made by shared changes ── */
export const NL = LANGS.length;
/** The listed changes as { id, name, what, reads, y: Set, n: Set }: languages that show it, and that surely lack it. */
export const LIST = CHANGES.map(([id, name, what, marks, reads]) => ({ id, name, what, reads, y: new Set([...marks].flatMap((c, i) => (c === 'y' ? [i] : []))), n: new Set([...marks].flatMap((c, i) => (c === 'n' ? [i] : []))) }));
export const ownChange = (marked) => ({ id: 'own', name: 'your own change', y: new Set(marked), n: new Set(LANGS.map((_, i) => i).filter((i) => !marked.includes(i))) });
/** Three witnesses that no tree can hold both changes, each made once and never lost: [only a, only b, both], or null. */
export function conflict(a, b) { const only = (p, q) => [...p.y].find((i) => q.n.has(i)), x = only(a, b), y = only(b, a), z = [...a.y].find((i) => b.y.has(i)); return x === undefined || y === undefined || z === undefined ? null : [x, y, z]; }
/** Groups of a list of changes without conflicts. A language without evidence joins a group when a smaller group that overlaps it, and has no member that lacks the change, brings it in. */
export function groups(changes) {
  const G = changes.map((c) => ({ c, set: new Set(c.y) }));
  for (let moved = true; moved;) { moved = false; for (const g of G) for (const h of G) { if (g === h || [...h.set].some((i) => g.c.n.has(i)) || ![...h.set].some((i) => g.set.has(i)) || [...h.set].every((i) => g.set.has(i))) continue; const mutual = ![...g.set].some((i) => h.c.n.has(i)); if (mutual && h.set.size > g.set.size) continue; h.set.forEach((i) => g.set.add(i)); moved = true; } }
  return G;
}
const inside = (a, b) => [...a].every((i) => b.has(i)), apart = (a, b) => ![...a].some((i) => b.has(i));
/** Do the completed groups of these changes lie inside or beside each other? Changes may fit pair by pair and still fail together, when languages without evidence would have to be filled in for one change against another. */
const nested = (changes) => { const G = groups(changes).map((g) => g.set); return G.every((a, i) => G.slice(0, i).every((b) => inside(a, b) || inside(b, a) || apart(a, b))); };
/** The tree that a list of changes draws. Changes are taken in order; one that conflicts with an earlier one, or does not fit all of them together, is left out. Returns { root, order, left, taken }. */
export function treeOf(changes, n = NL) {
  const taken = [], left = []; for (const c of changes) (c.y.size && !taken.some((d) => conflict(c, d)) && nested([...taken, c]) ? taken : left).push(c);
  const nodes = []; for (const { c, set } of groups(taken)) { const same = nodes.find((q) => q.set.size === set.size && inside(set, q.set)); if (same) same.by.push(c); else if (set.size > 1 && set.size < n) nodes.push({ set, by: [c], kids: [] }); }
  nodes.sort((a, b) => a.set.size - b.set.size); const root = { set: new Set(Array.from({ length: n }, (_, i) => i)), by: [], kids: [] };
  nodes.forEach((q, k) => { q.up = nodes.slice(k + 1).find((p) => p.set.size > q.set.size && inside(q.set, p.set)) ?? root; q.up.kids.push(q); });
  for (const p of [...nodes, root]) { const held = new Set(p.kids.flatMap((k) => [...k.set])); for (const i of p.set) if (!held.has(i)) p.kids.push({ leaf: i, set: new Set([i]), up: p }); p.kids.sort((a, b) => Math.min(...a.set) - Math.min(...b.set)); }
  const order = []; let deep = 0; (function walk(q, d) { q.depth = d; deep = Math.max(deep, d); if (q.leaf !== undefined) order.push(q.leaf); else q.kids.forEach((k) => walk(k, d + 1)); })(root, 0);
  return { root, order, left, taken, deep };
}
/** Fewest events that make the six Romance changes when the pair `sister` (or no pair) has a common ancestor of its own: one for its own changes, two for each other. */
export const romance = (sister) => ROMANCE.map(([pair]) => (pair === sister ? 1 : 2));

/** Two sisters A and B split `t` millennia ago, C split off `T` ago; A loses words at rate a, every other line at rate r. Expected shares, and lists of words made with fixed random numbers. */
export const shares = (a, t, r = 0.15, T = 3) => ({ AB: Math.exp(-(a + r) * t), BC: Math.exp(-2 * r * T), AC: Math.exp(-a * t - r * (2 * T - t)) });
export const flipRate = (t, r = 0.15, T = 3) => (r * (2 * T - t)) / t;
export function wordLists(a, t, seed, n = 200, r = 0.15, T = 3) {
  const g = rng(seed), wait = () => -Math.log(1 - g());
  return Array.from({ length: n }, () => { const S = wait() / r < T - t, A = wait() / a < t, B = wait() / r < t, C = wait() / r < T; return { AB: !A && !B, BC: !S && !B && !C, AC: !S && !A && !C, made: S && !A && !B }; });
}

/* ── 9.2: waves over villages ── */
export const LAND = { w: 100, h: 62 };
/** Villages on a map of LAND km, kept apart from each other. */
export function villages(n, seed) { const g = rng(seed), P = []; for (let gap = 12, tries = 0; P.length < n; tries++) { const p = [4 + g() * (LAND.w - 8), 4 + g() * (LAND.h - 8)]; if (P.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) >= gap)) P.push(p); if (tries > 400) { tries = 0; gap *= 0.96; } } return P.toSorted((a, b) => a[0] - b[0]); }
/** Groups of a splitting history: the villages are cut in two by a line, and each part again, until every village is alone. Contact ends at every cut. */
export function splitting(P, seed) { const g = rng(seed), out = []; (function cut(ids, top) { if (!top && ids.length > 1) out.push(ids); if (ids.length < 2) return; const a = g() * Math.PI, key = (i) => P[i][0] * Math.cos(a) + P[i][1] * Math.sin(a), s = ids.toSorted((i, j) => key(i) - key(j)), k = clamp(Math.round(s.length * (0.3 + 0.4 * g())), 1, s.length - 1); cut(s.slice(0, k)); cut(s.slice(k)); })(P.map((_, i) => i), true); return out; }
/** `n` changes. Each is a wave with chance `mix` (0–1): it starts in a random village and reaches all villages within a random distance up to `reach` km; otherwise it is made by one group of the splitting history. Changes found in one village or in all are drawn again. */
export function history(P, parts, { n, mix, reach, seed }) {
  const out = []; for (let k = 0; k < n; k++) { const g = rng(seed * 1009 + k), wave = g() < mix; if (!wave) { const ids = parts[Math.floor(g() * parts.length)]; out.push({ has: new Set(ids) }); continue; }
    for (let i = 0; i < 400; i++) { const c = Math.floor(g() * P.length), r = g() * reach, ids = P.flatMap((p, j) => (Math.hypot(p[0] - P[c][0], p[1] - P[c][1]) <= r ? [j] : [])); if (ids.length > 1 && ids.length < P.length) { out.push({ has: new Set(ids), c, r }); break; } } }
  return out;
}
/** Pairs of changes, how many of them no one tree can hold, and how many different groups the changes make. Sets of up to 60 villages. */
export function clash(H) {
  const m = H.map(({ has }) => { let a = 0, b = 0; for (const i of has) if (i < 30) a |= 1 << i; else b |= 1 << (i - 30); return [a, b]; }); let pairs = 0, bad = 0;
  for (let i = 0; i < m.length; i++) for (let j = 0; j < i; j++) { pairs++; const [a, b] = m[i], [c, d] = m[j]; if (((a & c) || (b & d)) && ((a & ~c) || (b & ~d)) && ((c & ~a) || (d & ~b))) bad++; }
  return { pairs, bad, groups: new Set(m.map((x) => x.join())).size };
}
/** Share of the changes in which villages i and j differ. */
export const differ = (H, i, j) => (H.length ? H.filter(({ has }) => has.has(i) !== has.has(j)).length / H.length : 0);

export const CHAIN = 24;
/** Changes along a chain of villages: each covers the villages within a random distance (up to `reach` steps) of a random point, which may lie beyond the ends. A row holds the first and the last village reached. */
export function chain(reach, n = 200, seed = 5) { const g = rng(seed), out = []; for (let k = 0; k < n; k++) for (let i = 0; i < 999; i++) { const c = -reach + g() * (CHAIN - 1 + 2 * reach), r = g() * reach, a = Math.max(0, Math.ceil(c - r)), b = Math.min(CHAIN - 1, Math.floor(c + r)); if (a <= b && b - a < CHAIN - 1) { out.push([a, b]); break; } } return out; }
/** Which village's speech each village uses, when village f has taken over w neighbours on each side. */
export const speech = (f, w) => Array.from({ length: CHAIN }, (_, i) => (Math.abs(i - f) <= w ? f : i));
export const chainDiffer = (H, i, j) => H.filter(([a, b]) => (i >= a && i <= b) !== (j >= a && j <= b)).length / H.length;

/** The first `k` groups of the islands, strongest first: which of them one tree can hold if each is kept unless it crosses a stronger one that was kept. */
export function islands(k) { const kept = []; return GROUPS.slice(0, k).map(([weight, ids]) => { const s = new Set(ids), against = kept.find((q) => ids.some((i) => q.has(i)) && !ids.every((i) => q.has(i)) && ![...q].every((i) => s.has(i))); if (!against) kept.push(s); return { weight, ids, fits: !against, against: against && GROUPS.findIndex(([, x]) => x.length === against.size && x.every((i) => against.has(i))) }; }); }

/* ── 9.3: lines on a map ── */
export const WORDS = ['pop', 'soda', 'coke', 'other'];
/** Two borders to draw. `along` is the coordinate in which the line runs; a cell lies on the `word` side when it is on that side of the line. */
export const BORDERS = {
  coke: { word: 'coke', k: 5, along: 1, lo: -107, hi: -76, from: 29, to: 42, knots: [-106, -98.5, -91, -83.5, -76], side: -1, ends: [24, 49] },
  soda: { word: 'soda', k: 4, along: 0, lo: 37, hi: 44, from: -89, to: -69, knots: [37, 38.75, 40.5, 42.25, 44], side: 1, ends: [-90, -66] },
};
const at = (c, b) => [c[b.along] + 0.5, c[1 - b.along] + 0.5];
/** The cells of a border: those between its ends. */
export const cellsOf = (b) => CELLS.filter((c) => { const [s, q] = at(c, b); return s >= b.lo && s <= b.hi && q >= b.ends[0] && q <= b.ends[1]; });
/** The line through values y at the knots, joined by straight pieces. */
export const lineAt = (b, y, s) => { const x = b.knots; let i = 0; while (i < x.length - 2 && s > x[i + 1]) i++; const t = clamp((s - x[i]) / (x[i + 1] - x[i]), 0, 1); return y[i] + t * (y[i + 1] - y[i]); };
/** Answers on the wrong side of a line given as a function of the coordinate along it. */
export function wrong(b, f) { let bad = 0, all = 0, cells = 0; for (const c of cellsOf(b)) { const [s, q] = at(c, b), on = (q - f(s)) * b.side > 0, w = c[b.k]; all += c[2]; const lead = Math.max(...c.slice(3)) === w; bad += on ? c[2] - w : w; if (on !== lead) cells++; } return { bad, all, cells, n: cellsOf(b).length }; }
/** The best line that crosses every row (or column) of cells once: for each row the cut with the fewest wrong answers. Exact, by trying every cut. */
export function bestLine(b, places = false) { const rows = new Map(); for (const c of cellsOf(b)) { const [s, q] = at(c, b); if (!rows.has(s)) rows.set(s, []); const lead = Math.max(...c.slice(3)) === c[b.k]; rows.get(s).push(places ? [q, 1, Number(lead)] : [q, c[2], c[b.k]]); } const cut = new Map(); let bad = 0; for (const [s, r] of rows) { r.sort((p, q) => p[0] - q[0]); let best = [Infinity, 0]; for (let k = 0; k <= r.length; k++) { const z = r.reduce((a, [, n, w], i) => a + ((i >= k ? 1 : -1) * b.side > 0 ? n - w : w), 0); if (z < best[0]) best = [z, k === 0 ? r[0][0] - 0.5 : k === r.length ? r.at(-1)[0] + 0.5 : (r[k - 1][0] + r[k][0]) / 2]; } bad += best[0]; cut.set(s, best[1]); } return { bad, cut }; }
/** Cells along a parallel or a meridian, in order. dir: 'we' or 'sn'. */
export const walk = (dir, line) => CELLS.filter((c) => c[dir === 'we' ? 0 : 1] === line).toSorted((a, b) => (dir === 'we' ? a[1] - b[1] : a[0] - b[0]));
/** Distance in km between neighbouring cells. */
export const stepKm = (dir, line) => (dir === 'we' ? 111.2 * Math.cos(((line + 0.5) * Math.PI) / 180) : 111.2);
/** 95% interval of Wilson for k of n. */
export function wilson(k, n, z = 1.96) { const p = k / n, d = 1 + (z * z) / n, m = (p + (z * z) / (2 * n)) / d, h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d; return [Math.max(0, m - h), Math.min(1, m + h)]; }

/** Many words with two forms each on a map of cells. Everybody moves towards the form that most people around use; talk across the river counts `pass` (0–1) as much. After Burridge 2017, on a grid of our own. */
export const GRID = { nx: 36, ny: 22, river: 24, waist: 11 };
export const isLand = (shape, x, y) => { if (shape === 'plain') return true; const d = Math.abs(x + 0.5 - GRID.waist), k = Math.max(0, 10 - 2.2 * d); return y >= k && y < GRID.ny - k; };
export function talk({ shape, pass, rounds, words = 40, seed = 1 }) {
  const { nx, ny, river } = GRID, id = new Int16Array(nx * ny).fill(-1), X = [], Y = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (isLand(shape, x, y)) { id[y * nx + x] = X.length; X.push(x); Y.push(y); }
  const n = X.length, start = new Int32Array(n + 1), to = [], w = []; for (let i = 0; i < n; i++) { let sum = 0; const s = to.length; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = X[i] + dx, y = Y[i] + dy; if (x < 0 || y < 0 || x >= nx || y >= ny || id[y * nx + x] < 0) continue; const z = (dx || dy ? (dx && dy ? 0.7 : 1) : 1) * ((x < river) !== (X[i] < river) ? pass : 1); to.push(id[y * nx + x]); w.push(z); sum += z; } for (let k = s; k < w.length; k++) w[k] /= sum; start[i + 1] = to.length; }
  const T = Int16Array.from(to), W = Float32Array.from(w), form = []; let u = new Float32Array(n), z = new Float32Array(n);
  for (let f = 0; f < words; f++) { const g = rng(seed * 131 + f); for (let i = 0; i < n; i++) u[i] = g() < 0.5 ? 0 : 1; for (let t = 0; t < rounds; t++) { for (let i = 0; i < n; i++) { let m = 0; for (let k = start[i]; k < start[i + 1]; k++) m += W[k] * u[T[k]]; const a = m * m, b = (1 - m) * (1 - m); z[i] = a / (a + b); } [u, z] = [z, u]; } form.push(Uint8Array.from(u, (q) => (q > 0.5 ? 1 : 0))); }
  return { id, X, Y, n, form };
}
/** At least INLAND places from every shore? Near a shore few lines run along it, so such borders are no fair comparison for the river. */
export const INLAND = 5;
export const inland = (shape, x, y, d = INLAND) => x >= d && y >= d && x < GRID.nx - d && y < GRID.ny - d && Array.from({ length: (2 * d + 1) ** 2 }, (_, k) => isLand(shape, x - d + (k % (2 * d + 1)), y - d + Math.floor(k / (2 * d + 1)))).every(Boolean);
/** Lines between neighbouring cells: [x, y, 0 | 1 (border to the east | to the north), number of words that differ], and the mean number at the river, at the waist and, for comparison, at the other east–west borders inland. */
export function bundles(R, shape) {
  const { nx, ny, river, waist } = GRID, edges = [], sum = { river: [0, 0], waist: [0, 0], rest: [0, 0] };
  for (let i = 0; i < R.n; i++) for (const e of [0, 1]) { const x = R.X[i] + (e ? 0 : 1), y = R.Y[i] + e; if (x >= nx || y >= ny) continue; const j = R.id[y * nx + x]; if (j < 0) continue; let c = 0; for (const f of R.form) c += f[i] !== f[j]; edges.push([R.X[i], R.Y[i], e, c]); const where = !e && x === river ? 'river' : shape === 'waist' && !e && Math.abs(x - waist) <= 1 ? 'waist' : !e && inland(shape, x - 1, y) && inland(shape, x, y) ? 'rest' : null; if (where) { sum[where][0] += c; sum[where][1]++; } }
  const mean = Object.fromEntries(Object.entries(sum).map(([k, [a, b]]) => [k, b ? a / b : null])); return { edges, mean, alive: R.form.filter((f) => f.some((q) => q !== f[0])).length };
}
