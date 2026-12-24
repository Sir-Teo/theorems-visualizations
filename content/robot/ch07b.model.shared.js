// Robotics, chapter 7, part b (lessons 7.6 to 7.10): the calculations. No drawing here; views are in ch07b.viz.js.
import { DEG, TAU, floodTorus, segPointDist, wrap } from './ch01.shared.js';
export { DEG, TAU, wrap };

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ── a binary heap of numbered entries, ordered by f, then by larger g ── */
class Heap {
  constructor() { this.f = []; this.g = []; this.id = []; }
  get size() { return this.f.length; }
  less(i, j) { const d = this.f[i] - this.f[j]; return Math.abs(d) > 1e-10 ? d < 0 : this.g[i] > this.g[j]; }
  swap(i, j) { for (const a of [this.f, this.g, this.id]) { const t = a[i]; a[i] = a[j]; a[j] = t; } }
  push(f, g, id) { let i = this.f.push(f) - 1; this.g.push(g); this.id.push(id); while (i) { const p = (i - 1) >> 1; if (!this.less(i, p)) break; this.swap(i, p); i = p; } }
  pop() {
    const n = this.f.length - 1; this.swap(0, n); const out = [this.f.pop(), this.g.pop(), this.id.pop()];
    for (let i = 0; ;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < n && this.less(l, m)) m = l; if (r < n && this.less(r, m)) m = r; if (m === i) return out; this.swap(i, m); i = m; }
  }
}

/* ── 7.6: the two-link arm with thin links, and round posts {x, y, r} ── */
export const L1 = 1.3, L2 = 1.0; // metres
/** Half of the angle through which a thin link of length l, turning about its end, touches a disc of radius r at distance d. 0: out of reach. π: the pivot is inside the disc. */
export function halfAngle(d, l, r) {
  if (d <= r) return Math.PI;
  if (d > l + r) return 0;
  return d * d <= l * l + r * r ? Math.asin(r / d) : Math.acos(clamp((l * l + d * d - r * r) / (2 * l * d), -1, 1));
}
export const elbow = (a) => [L1 * Math.cos(a), L1 * Math.sin(a)];
export const hand = (a, b) => [L1 * Math.cos(a) + L2 * Math.cos(a + b), L1 * Math.sin(a) + L2 * Math.sin(a + b)];
/** Link 1 meets the post for |θ1 − at| ≤ half, whatever θ2 is. */
export const strip = (p) => ({ at: Math.atan2(p.y, p.x), half: halfAngle(Math.hypot(p.x, p.y), L1, p.r) });
/** At this θ1, link 2 meets the post for |θ2 − at| ≤ half. */
export function slot(p, a) { const e = elbow(a), dx = p.x - e[0], dy = p.y - e[1]; return { at: wrap(Math.atan2(dy, dx) - a), half: halfAngle(Math.hypot(dx, dy), L2, p.r) }; }
/** Distance (m) from each link to the edge of a post. */
export function clearances(a, b, p) { const e = elbow(a), h = hand(a, b), c = [p.x, p.y]; return [segPointDist([0, 0], e, c) - p.r, segPointDist(e, h, c) - p.r]; }
export const armHits = (a, b, posts) => posts.some((p) => Math.min(...clearances(a, b, p)) <= 0);
/** θ1-range over which link 2 can reach the post: {at, half}. */
export function reach(p) { const R = Math.hypot(p.x, p.y), far = L2 + p.r; if (R > L1 + far || L1 > R + far) return null; return { at: Math.atan2(p.y, p.x), half: far >= L1 + R ? Math.PI : Math.acos(clamp((L1 * L1 + R * R - far * far) / (2 * L1 * R), -1, 1)) }; }
/** Outline of the region link 2 blocks: lists of [θ1, middle, half], middle made continuous. Exact at every listed θ1. */
export function band(p, n = 240) {
  const z = reach(p); if (!z) return []; const out = [];
  for (let i = 0; i <= n; i++) { const u = z.half === Math.PI ? -1 + (2 * i) / n : -Math.cos((Math.PI * i) / n), a = z.at + z.half * u, q = slot(p, a), last = out[out.length - 1]; out.push([a, last ? last[1] + wrap(q.at - last[1]) : q.at, q.half]); }
  return out;
}
/** Free θ2-intervals at one θ1 inside [lo, hi], as [from, to] pairs. */
export function freeSlots(posts, a, lo = -Math.PI, hi = Math.PI) {
  const cut = [];
  for (const p of posts) {
    const s = strip(p); if (s.half > 0 && Math.abs(wrap(a - s.at)) <= s.half) return [];
    const q = slot(p, a); if (!(q.half > 0)) continue; if (q.half >= Math.PI) return [];
    for (const k of [-TAU, 0, TAU]) { const x = q.at - q.half + k, y = q.at + q.half + k; if (y > lo && x < hi) cut.push([x, y]); }
  }
  cut.sort((x, y) => x[0] - y[0]); const out = []; let at = lo;
  for (const [x, y] of cut) { if (x > at) out.push([at, x]); at = Math.max(at, y); }
  if (at < hi) out.push([at, hi]);
  return out;
}
/**
 * Connected pieces of the free configurations. Columns of θ1 every 360°/n, plus the middle of every link-1 strip; the
 * θ2-ends of each free slot are exact. Neighbouring columns are joined where their slots overlap. Every piece met by a column counts, however small.
 * stop: joints stop at ±stop. extra: further values of θ1 to look at.
 */
export function pieces(posts, stop = null, n = 2880, extra = []) {
  const lim = stop ?? Math.PI, A = Array.from({ length: n + 1 }, (_, i) => -lim + (2 * lim * i) / n).concat(extra);
  for (const p of posts) { const s = strip(p); if (s.half > 0) { const a = wrap(s.at); if (Math.abs(a) < lim) A.push(a); } } A.sort((x, y) => x - y);
  const cols = A.map((a) => freeSlots(posts, a, -lim, lim).map(([x, y]) => ({ x, y, up: null, id: undefined }))), root = (s) => { while (s.up) { if (s.up.up) s.up = s.up.up; s = s.up; } return s; }, join = (s, t) => { s = root(s); t = root(t); if (s !== t) s.up = t; };
  const link = (c, d) => { for (const s of c) for (const t of d) if (Math.min(s.y, t.y) - Math.max(s.x, t.x) > 1e-12) join(s, t); };
  for (let i = 1; i < cols.length; i++) link(cols[i - 1], cols[i]);
  if (stop === null) { link(cols[cols.length - 1], cols[0]); for (const c of cols) { const s = c[0], t = c[c.length - 1]; if (s && s.x === -lim && t.y === lim) join(s, t); } }
  const size = new Map(); let total = 0;
  for (let i = 0; i < cols.length; i++) { const w = ((A[Math.min(i + 1, cols.length - 1)] - A[Math.max(i - 1, 0)]) / 2) ; for (const s of cols[i]) { const r = root(s), z = w * (s.y - s.x); size.set(r, (size.get(r) ?? 0) + z); total += z; } }
  const order = [...size].sort((x, y) => y[1] - x[1]); order.forEach(([r], i) => { r.id = i; }); for (const c of cols) for (const s of c) s.id = root(s).id ?? -1;
  return { A, cols, count: order.length, share: order.map((x) => x[1] / (2 * lim) ** 2), free: total / (2 * lim) ** 2 };
}
/** Which piece holds (a, b)? −1 when blocked. */
export function pieceAt(P, a, b) { let lo = 0, hi = P.A.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P.A[m] <= a) lo = m; else hi = m; } const i = a - P.A[lo] < P.A[hi] - a ? lo : hi, s = P.cols[i].find((z) => b >= z.x && b <= z.y); return s ? s.id : -1; }
/** Middle of the widest slot of piece id: a point well inside it. */
export function heart(P, id) { let best = null; P.cols.forEach((c, i) => c.forEach((s) => { if (s.id === id && (!best || s.y - s.x > best[2])) best = [P.A[i], (s.x + s.y) / 2, s.y - s.x]; })); return best; }
/** The usual shortcut: test only the middle of each of N × N cells, then join free neighbours. bad: steps with both ends free and a post between; leaps: [θ1, θ2, along θ1?] of their middles. */
export function sampled(posts, N, stop = null) {
  const lim = stop ?? Math.PI, h = (2 * lim) / N, at = (i) => -lim + (i + 0.5) * h, free = new Uint8Array(N * N), wrapOn = stop === null, SUB = Math.max(4, Math.ceil(h / DEG * 4));
  const slots = Array.from({ length: N }, (_, i) => freeSlots(posts, at(i), -lim, lim)), open = (S, b) => S.some((z) => b >= z[0] && b <= z[1]);
  for (let i = 0; i < N; i++) for (const [x, y] of slots[i]) { const a = Math.max(0, Math.ceil((x + lim) / h - 0.5)), b = Math.min(N - 1, Math.floor((y + lim) / h - 0.5)); for (let j = a; j <= b; j++) free[i + N * j] = 1; }
  let steps = 0; const leaps = [];
  for (let i = 0; i < N; i++) { // θ2-steps: the slots are exact
    for (let j = 0; j < N - (wrapOn ? 0 : 1); j++) { if (!free[i + N * j] || !free[i + N * ((j + 1) % N)]) continue; steps++; const a = at(j), S = slots[i]; if (j + 1 < N ? !S.some((z) => a >= z[0] && a + h <= z[1]) : !(open(S, Math.PI) && open(S, -Math.PI) && S.some((z) => a >= z[0] && z[1] === lim) && S.some((z) => at(0) <= z[1] && z[0] === -lim))) leaps.push([at(i), at(j) + h / 2, false]); }
  }
  for (let i = 0; i < N - (wrapOn ? 0 : 1); i++) { // θ1-steps: looked at in between, at least every quarter degree
    const hit = new Uint8Array(N); for (let k = 1; k < SUB; k++) { const S = freeSlots(posts, wrap(at(i) + (k * h) / SUB), -lim, lim); for (let j = 0, z = 0; j < N; j++) { const b = at(j); while (z < S.length && b > S[z][1]) z++; if (z >= S.length || b < S[z][0]) hit[j] = 1; } }
    for (let j = 0; j < N; j++) if (free[i + N * j] && free[((i + 1) % N) + N * j]) { steps++; if (hit[j]) leaps.push([at(i) + h / 2, at(j), true]); }
  }
  let F; if (wrapOn) F = floodTorus(free, N); else { const M = N + 1, big = new Uint8Array(M * M); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) big[i + M * j] = free[i + N * j]; const f = floodTorus(big, M), lab = new Int16Array(N * N); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) lab[i + N * j] = f.lab[i + M * j]; F = { lab, count: f.count, sizes: f.sizes }; }
  return { N, free, lab: F.lab, count: F.count, sizes: F.sizes, steps, bad: leaps.length, leaps, mids: Array.from({ length: N }, (_, i) => at(i)) };
}
/**
 * Set the pieces found on the cells against the exact ones. E must hold the columns S.mids. joins: some cell piece holds cells of two exact
 * pieces; splits: some exact piece falls into two cell pieces; missed: exact pieces without a cell. color[l]: the exact piece that gives most
 * cells to cell piece l, or a new number when that one is taken by a larger cell piece.
 */
export function judge(E, S) {
  const N = S.N, where = new Map(E.A.map((a, i) => [a, i])), hold = Array.from({ length: S.count }, () => new Array(E.count).fill(0));
  S.mids.forEach((a, i) => { const c = E.cols[where.get(a)]; let z = 0; for (let j = 0; j < N; j++) { const l = S.lab[i + N * j]; if (l < 0) continue; const b = S.mids[j]; while (z < c.length - 1 && b > c[z].y) z++; hold[l][c[z].id]++; } });
  const joins = hold.some((q) => q.filter(Boolean).length > 1), found = E.share.map((_, k) => hold.filter((q) => q[k]).length), color = []; let next = E.count; const used = new Set();
  S.sizes.map((x, l) => [x, l]).sort((x, y) => y[0] - x[0]).forEach(([, l]) => { const k = hold[l].indexOf(Math.max(...hold[l])); if (used.has(k)) color[l] = next++; else { used.add(k); color[l] = k; } });
  return { joins, splits: found.some((x) => x > 1), missed: found.filter((x) => !x).length, color };
}

/* ── 7.7: A* on a grid ── */
const R2 = Math.SQRT2;
export const GUESS = {
  none: () => 0,
  euclid: (dx, dy) => Math.hypot(dx, dy),
  octile: (dx, dy) => Math.max(dx, dy) + (R2 - 1) * Math.min(dx, dy),
  manhattan: (dx, dy) => dx + dy,
  double: (dx, dy) => 2 * (Math.max(dx, dy) + (R2 - 1) * Math.min(dx, dy)),
};
const MOVES = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
/**
 * A* on W × H cells, free[x + W y] = 1. Closed cells may be reopened. wrap: both sides glued. cut: diagonal steps may pass
 * a blocked corner. can(id, move): extra test of a step. Ties in f go to the larger g. order: cells in the order expanded
 * (goal last), cost in steps of one cell (diagonal √2), path [ids] or null.
 */
export function aStar({ W, H, free, start, goal, guess = 'octile', wrap: glue = false, seam = glue, cut = false, can = null }) {
  const h0 = GUESS[guess], gx = goal % W, gy = (goal - gx) / W, h = (id) => { let dx = Math.abs((id % W) - gx), dy = Math.abs(Math.floor(id / W) - gy); if (seam) { dx = Math.min(dx, W - dx); dy = Math.min(dy, H - dy); } return h0(dx, dy); };
  const g = new Float64Array(W * H).fill(Infinity), from = new Int32Array(W * H).fill(-1), closed = new Uint8Array(W * H), Q = new Heap(), order = [], seen = []; let again = 0;
  if (!free[start] || !free[goal]) return { path: null, cost: Infinity, order, seen, g, again };
  g[start] = 0; Q.push(h(start), 0, start); seen.push([start, 0]);
  while (Q.size) {
    const [, gu, u] = Q.pop(); if (gu > g[u] + 1e-12 || closed[u] === 1) continue; closed[u] = 1; order.push(u); if (u === goal) break;
    const x = u % W, y = (u - x) / W;
    for (let m = 0; m < 8; m++) {
      const [ax, ay] = MOVES[m]; let X = x + ax, Y = y + ay; if (glue) { X = (X + W) % W; Y = (Y + H) % H; } else if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const v = X + W * Y; if (!free[v]) continue; if (ax && ay && !cut && (!free[X + W * y] || !free[x + W * Y])) continue; if (can && !can(u, m)) continue;
      const c = gu + (ax && ay ? R2 : 1); if (c < g[v] - 1e-10) { if (closed[v]) { closed[v] = 0; again++; } if (g[v] === Infinity) seen.push([v, order.length]); g[v] = c; from[v] = u; Q.push(c + h(v), c, v); }
    }
  }
  let path = null; if (closed[goal]) { path = [goal]; while (path[0] !== start) path.unshift(from[path[0]]); }
  return { path, cost: g[goal], order, seen, g, again };
}
export const readMap = (rows) => ({ W: rows[0].length, H: rows.length, free: Uint8Array.from(rows.join(''), (c) => (c === '.' ? 1 : 0)) });

/** The smallest quarrel between "never too large" and "consistent": s, a, b, t with edges s-a 3, s-b 1, b-a 1, a-t 4. */
export const TINY = { nodes: ['s', 'a', 'b', 't'], edges: [['s', 'a', 3], ['s', 'b', 1], ['b', 'a', 1], ['a', 't', 4]], left: { s: 6, b: 5, a: 4, t: 0 } };
export function tinyRun(h, reopen) {
  const g = { s: 0 }, from = {}, closed = new Set(), open = new Set(['s']), log = [];
  while (open.size) {
    const u = [...open].sort((p, q) => g[p] + h[p] - g[q] - h[q] || g[q] - g[p] || TINY.nodes.indexOf(p) - TINY.nodes.indexOf(q))[0]; open.delete(u); closed.add(u); const row = { u, g: g[u], h: h[u], f: g[u] + h[u], refused: null, again: log.some((r) => r.u === u) }; log.push(row);
    if (u === 't') break;
    for (const [p, q, w] of TINY.edges) if (p === u && g[u] + w < (g[q] ?? Infinity)) { if (closed.has(q)) { if (!reopen) { row.refused = { node: q, g: g[u] + w, old: g[q] }; continue; } closed.delete(q); } g[q] = g[u] + w; from[q] = u; open.add(q); }
    row.state = { g: { ...g }, closed: [...closed], open: [...open] };
  }
  const path = ['t']; while (path[0] !== 's') path.unshift(from[path[0]]);
  const len = path.slice(1).reduce((s, q, i) => s + TINY.edges.find((e) => e[0] === path[i] && e[1] === q)[2], 0);
  return { log, path, cost: len };
}
export const tinyFacts = (h) => ({ high: TINY.nodes.filter((n) => h[n] > TINY.left[n]), broken: TINY.edges.filter(([p, q, w]) => h[p] > w + h[q]) });

/**
 * The arm's configurations as N × N cells of 360°/N. The shoulder turns freely (sides glued); the elbow stops at ±stop.
 * A cell is free if the arm is clear at its middle; a step is allowed if the arm is also clear at least every degree along it.
 */
export function armGrid(posts, N, stop = Math.PI) {
  const h = TAU / N, at = (i) => -Math.PI + (i + 0.5) * h, free = new Uint8Array(N * N); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) free[i + N * j] = Math.abs(at(j)) > stop || armHits(at(i), at(j), posts) ? 0 : 1;
  const K = Math.ceil(h / DEG), memo = new Int8Array(N * N * 8);
  const can = (u, m) => { const k = u * 8 + m; if (memo[k]) return memo[k] === 1; const x = u % N, y = (u - x) / N, [ax, ay] = MOVES[m]; let ok = true; for (let i = 1; i < K && ok; i++) if (armHits(at(x) + (ax * h * i) / K, at(y) + (ay * h * i) / K, posts)) ok = false; memo[k] = ok ? 1 : -1; return ok; };
  const cell = (a, b) => Math.min(N - 1, Math.floor((wrap(a) + Math.PI) / h)) + N * Math.min(N - 1, Math.floor((wrap(b) + Math.PI) / h));
  return { N, h, at, free, can, cell };
}
export function armRoute(posts, N, from, to, { guess = 'octile', seam = true, stop = Math.PI } = {}) { const G = armGrid(posts, N, stop), z = aStar({ W: N, H: N, free: G.free, start: G.cell(...from), goal: G.cell(...to), guess, wrap: true, seam, cut: true, can: G.can }); return { ...z, G, degrees: z.cost * (360 / N) }; }
/** The slit between the top of the region link 2 blocks and the elbow stop (rad); negative when closed. */
export const slit = (post, stop) => stop - Math.max(...band(post, 2000).map((q) => q[1] + q[2]));

/* ── 7.8: shortest paths among convex polygons (corners counter-clockwise) ── */
/** Does the segment pass through the open inside of a convex polygon? Touching its rim is allowed. */
export function through(a, b, P) {
  let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], L = Math.hypot(ex, ey), c = (ex * (a[1] - p[1]) - ey * (a[0] - p[0])) / L - 1e-9, d = (ex * dy - ey * dx) / L;
    if (Math.abs(d) < 1e-12) { if (c <= 0) return false; } else if (d > 0) t0 = Math.max(t0, -c / d); else t1 = Math.min(t1, -c / d);
    if (t1 - t0 <= 1e-9) return false;
  }
  return true;
}
export const within = (p, P) => through([p[0] - 1e-7, p[1]], [p[0] + 1e-7, p[1]], P) && through([p[0], p[1] - 1e-7], [p[0], p[1] + 1e-7], P);
/** Visibility graph of s, t and all corners, and the shortest path in it. */
export function seeGraph(s, t, polys) {
  const V = [s, t, ...polys.flat()], n = V.length, E = [], D = new Float64Array(n * n).fill(Infinity);
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (!polys.some((P) => through(V[i], V[j], P))) { E.push([j, i]); D[i * n + j] = D[j * n + i] = dist(V[i], V[j]); }
  const d = new Float64Array(n).fill(Infinity), from = new Int32Array(n).fill(-1), done = new Uint8Array(n); d[0] = 0;
  for (; ;) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && d[i] < Infinity && (u < 0 || d[i] < d[u])) u = i; if (u < 0) break; done[u] = 1; for (let v = 0; v < n; v++) if (d[u] + D[u * n + v] < d[v] - 1e-12) { d[v] = d[u] + D[u * n + v]; from[v] = u; } }
  let path = null; if (d[1] < Infinity) { path = [1]; while (path[0] !== 0) path.unshift(from[path[0]]); }
  return { V, E, path: path?.map((i) => V[i]) ?? null, length: d[1] };
}
/** Directions of the 4-, 8-, 16- and 32-neighbour moves, and the worst ratio each can give in open ground, 1/cos(half the widest gap). */
export const FANS = (() => { const all = [[1, 0], [1, 1], [2, 1], [1, 2], [3, 1], [1, 3], [3, 2], [2, 3]], pick = { 4: 1, 8: 2, 16: 4, 32: 8 }, out = {}; for (const [k, n] of Object.entries(pick)) { const S = new Map(); for (const [a, b] of all.slice(0, n)) for (const [x, y] of [[a, b], [b, a]]) for (const sx of [1, -1]) for (const sy of [1, -1]) S.set(`${sx * x || 0},${sy * y || 0}`, [sx * x || 0, sy * y || 0]); const L = [...S.values()], A = L.map(([x, y]) => Math.atan2(y, x)).sort((x, y) => x - y); let gap = 0; A.forEach((x, i) => { gap = Math.max(gap, i ? x - A[i - 1] : x + TAU - A[A.length - 1]); }); out[k] = { moves: L, worst: 1 / Math.cos(gap / 2) }; } return out; })();
/** Shortest path on a square grid of spacing h over [0, size]², as a generator that pauses every `slice` cells. Every step is tested exactly against the polygons. */
export function* gridSearch(s, t, polys, h, fan, size = 10, slice = 1500) {
  const m = Math.round(size / h) + 1, id = (p) => Math.round(p[0] / h) + m * Math.round(p[1] / h), box = polys.map((P) => [Math.min(...P.map((p) => p[0])), Math.max(...P.map((p) => p[0])), Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[1]))]);
  const g = new Float64Array(m * m).fill(Infinity), from = new Int32Array(m * m).fill(-1), done = new Uint8Array(m * m), Q = new Heap(), goal = id(t), mv = FANS[fan].moves.map(([a, b]) => [a, b, h * Math.hypot(a, b)]), xy = (u) => [(u % m) * h, Math.floor(u / m) * h], a = [0, 0], b = [0, 0]; let n = 0;
  g[id(s)] = 0; Q.push(0, 0, id(s));
  while (Q.size) {
    const [, d, u] = Q.pop(); if (done[u]) continue; done[u] = 1; if (u === goal) break; if (++n % slice === 0) yield n; const x = u % m, y = (u - x) / m;
    for (const [ax, ay, w] of mv) {
      const X = x + ax, Y = y + ay; if (X < 0 || Y < 0 || X >= m || Y >= m) continue; const v = X + m * Y; if (done[v] || d + w >= g[v] - 1e-12) continue;
      a[0] = x * h; a[1] = y * h; b[0] = X * h; b[1] = Y * h; let hit = false; for (let k = 0; k < polys.length && !hit; k++) { const B = box[k]; if (Math.max(a[0], b[0]) <= B[0] || Math.min(a[0], b[0]) >= B[1] || Math.max(a[1], b[1]) <= B[2] || Math.min(a[1], b[1]) >= B[3]) continue; hit = through(a, b, polys[k]); }
      if (hit) continue; g[v] = d + w; from[v] = u; Q.push(d + w, d + w, v);
    }
  }
  let path = null; if (g[goal] < Infinity) { path = [goal]; while (from[path[0]] >= 0) path.unshift(from[path[0]]); }
  return { length: g[goal], path: path?.map(xy) ?? null, cells: n };
}
export function gridNow(...args) { const it = gridSearch(...args); for (; ;) { const z = it.next(); if (z.done) return z.value; } }

/* the box on the floor: x from 0 to 1, y from 0 to 4, height H */
export const BOX = { s: [-1, 1.2, 0.5], t: [2, 2.8, 0.3], w: 1, len: 4 };
export const lengthOf = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]), 0);
export const overTop = (H, y1, y2) => [BOX.s, [0, y1, H], [BOX.w, y2, H], BOX.t];
/** Unfold front ground, top and back ground into one plane: distances of the two edges from s, and the straight line. */
export function unfold(H) { const { s, t, w } = BOX, a = Math.hypot(s[0], H - s[2]), b = Math.hypot(t[0] - w, H - t[2]), U = a + w + b, dy = t[1] - s[1]; return { a, b, U, y1: s[1] + (dy * a) / U, y2: s[1] + (dy * (a + w)) / U, length: Math.hypot(U, dy) }; }
/** Shortest way round one side (yc = 0 or 4): the same unfolding about the two upright edges. */
export function roundSide(yc) { const { s, t, w } = BOX, a = Math.hypot(s[0], s[1] - yc), b = Math.hypot(t[0] - w, t[1] - yc), U = a + w + b, dz = t[2] - s[2]; return { length: Math.hypot(U, dz), path: [s, [0, yc, s[2] + (dz * a) / U], [w, yc, s[2] + (dz * (a + w)) / U], t] }; }
/** The best path that may bend only at the corners of the box. */
export function cornersOnly(H) {
  const { s, t, w, len } = BOX, V = [s, t]; for (const x of [0, w]) for (const y of [0, len]) for (const z of [0, H]) V.push([x, y, z]);
  const clear = (a, b) => { let t0 = 0, t1 = 1; const hi = [w, len, H]; for (let i = 0; i < 3; i++) { const d = b[i] - a[i]; if (Math.abs(d) < 1e-12) { if (a[i] <= 1e-9 || a[i] >= hi[i] - 1e-9) return true; } else { const u = (1e-9 - a[i]) / d, v = (hi[i] - 1e-9 - a[i]) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } } return t1 - t0 < 1e-9; };
  const n = V.length, d = new Array(n).fill(Infinity), from = [], done = []; d[0] = 0; for (; ;) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && d[i] < Infinity && (u < 0 || d[i] < d[u])) u = i; if (u < 0) break; done[u] = true; for (let v = 0; v < n; v++) if (clear(V[u], V[v])) { const c = d[u] + lengthOf([V[u], V[v]]); if (c < d[v] - 1e-12) { d[v] = c; from[v] = u; } } }
  const path = [1]; while (path[0]) path.unshift(from[path[0]]); return { length: d[1], path: path.map((i) => V[i]) };
}

/* ── 7.9 and 7.10: rolling downhill ── */
/**
 * Follow the steepest descent of U from q0 by steps of length ≤ step, halved whenever a step does not lower U.
 * Ends at the goal (within near) or where steps of 10⁻⁶ no longer lower U. {path, arrived, end}
 */
export function descend(U, grad, q0, goal, { step = 0.03, near = 0.03, max = 4000 } = {}) {
  let q = q0.slice(), u = U(q[0], q[1]), h = step; const path = [q];
  for (let n = 0; n < max; n++) {
    if (dist(q, goal) < near) { path.push(goal); return { path, arrived: true, end: goal }; }
    const g = grad(q[0], q[1]), m = Math.hypot(g[0], g[1]); if (!(m > 1e-9)) break;
    const mx = q[0] - (0.5 * h * g[0]) / m, my = q[1] - (0.5 * h * g[1]) / m, k = grad(mx, my), M = Math.hypot(k[0], k[1]); let x = q[0] - (h * k[0]) / M, y = q[1] - (h * k[1]) / M, v = U(x, y);
    if (!(v < u - 0.2 * h * m) || !(k[0] * g[0] + k[1] * g[1] > 0)) { h /= 2; if (h < 1e-6) break; continue; }
    q = [x, y]; u = v; path.push(q); h = Math.min(step, h * 1.5);
  }
  return { path, arrived: false, end: q };
}

/* 7.9: U = ½ (distance to goal)² + ½ η (1/ρ − 1/ρ₀)² for every body nearer than ρ₀ (stiffness 1 N/m) */
export const GOAL = [3, 0], LINE = -2.5;
const disc = (cx, cy, R) => (x, y) => { const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) || 1e-12; return [r - R, dx / r, dy / r]; };
const wall = (S) => (x, y) => { let best = [Infinity, 0, 0]; for (const [ax, ay, bx, by] of S) { const ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0, 1), dx = x - ax - t * ex, dy = y - ay - t * ey, r = Math.hypot(dx, dy); if (r < best[0]) best = [r, dx / (r || 1e-12), dy / (r || 1e-12)]; } return best; };
/** Obstacles facing the robot: size is the radius of the disc, or half the width of the wall; gap is the opening between two discs of radius 0.5. */
export function scene(kind, size) {
  if (kind === 'disc') return { kind, size, front: -size, bodies: [disc(0, 0, size)] };
  if (kind === 'gap') return { kind, size, front: 0, bodies: [disc(0, 0.5 + size / 2, 0.5), disc(0, -0.5 - size / 2, 0.5)] };
  const S = [[1, -size, 1, size]]; if (kind === 'pocket') S.push([1, size, 0, size], [1, -size, 0, -size]); return { kind, size, front: 1, bodies: [wall(S)], S };
}
export function potential(sc, eta, reachOf) {
  const U = (x, y) => { let u = 0.5 * ((x - GOAL[0]) ** 2 + (y - GOAL[1]) ** 2); for (const b of sc.bodies) { const r = b(x, y)[0]; if (r <= 0) return Infinity; if (r < reachOf) u += 0.5 * eta * (1 / r - 1 / reachOf) ** 2; } return u; };
  const grad = (x, y) => { let gx = x - GOAL[0], gy = y - GOAL[1]; for (const b of sc.bodies) { const [r, nx, ny] = b(x, y); if (r > 0 && r < reachOf) { const f = (eta * (1 / r - 1 / reachOf)) / (r * r); gx -= f * nx; gy -= f * ny; } } return [gx, gy]; };
  return { U, grad };
}
/** First point on the centre line, going towards the goal, where the pull forward stops: {x, side} with side the sideways curvature of U; null if the pull never stops. */
export function balance(sc, eta, reachOf) {
  const { grad } = potential(sc, eta, reachOf), end = sc.kind === 'gap' ? 1.2 : sc.front - 1e-4, f = (x) => grad(x, 0)[0]; let a = LINE;
  for (let i = 1; i <= 4000; i++) { const b = LINE + ((end - LINE) * i) / 4000; if (f(b) >= 0) { let lo = a, hi = b; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } const x = (lo + hi) / 2, h = 1e-4; return { x, side: (grad(x, h)[1] - grad(x, -h)[1]) / (2 * h) }; } a = b; }
  return null;
}
export const STARTS = Array.from({ length: 41 }, (_, i) => (i - 20) / 10);
export const runs = (sc, eta, reachOf) => { const { U, grad } = potential(sc, eta, reachOf); return STARTS.map((y) => ({ y, ...descend(U, grad, [LINE, y], GOAL) })); };

/* 7.10: round world of radius 1 with round holes [x, y, r]; ψ = k ln γ − ln β has the same critical points as φ */
export const WORLDS = {
  one: { goal: [0.7, 0], holes: [[0, 0, 0.3]] },
  two: { goal: [0.7, 0], holes: [[-0.1, 0.32, 0.25], [-0.1, -0.32, 0.25]] },
  five: { goal: [0.75, 0.05], holes: [[-0.05, 0.35, 0.22], [-0.05, -0.3, 0.22], [0.45, -0.45, 0.15], [-0.55, 0.05, 0.18], [0.35, 0.6, 0.12]] },
};
export const inWorld = (W, x, y, m = 0) => 1 - Math.hypot(x, y) > m && W.holes.every((o) => Math.hypot(x - o[0], y - o[1]) - o[2] > m);
export const psi = (W, k, x, y) => { let b = 1 - x * x - y * y; if (b <= 0) return Infinity; let s = Math.log(b); for (const o of W.holes) { b = (x - o[0]) ** 2 + (y - o[1]) ** 2 - o[2] * o[2]; if (b <= 0) return Infinity; s += Math.log(b); } return k * Math.log((x - W.goal[0]) ** 2 + (y - W.goal[1]) ** 2) - s; };
/** Gradient and second derivatives of ψ: [gx, gy, hxx, hxy, hyy]. */
export function psi2(W, k, x, y, out = new Float64Array(5)) {
  let dx = x - W.goal[0], dy = y - W.goal[1], r = dx * dx + dy * dy, gx = (2 * k * dx) / r, gy = (2 * k * dy) / r, a = 2 * k * (1 / r - (2 * dx * dx) / (r * r)), b = (-4 * k * dx * dy) / (r * r), c = 2 * k * (1 / r - (2 * dy * dy) / (r * r));
  r = 1 - x * x - y * y; gx += (2 * x) / r; gy += (2 * y) / r; a += 2 / r + (4 * x * x) / (r * r); b += (4 * x * y) / (r * r); c += 2 / r + (4 * y * y) / (r * r);
  for (const o of W.holes) { dx = x - o[0]; dy = y - o[1]; r = dx * dx + dy * dy - o[2] * o[2]; gx -= (2 * dx) / r; gy -= (2 * dy) / r; a -= 2 / r - (4 * dx * dx) / (r * r); b += (4 * dx * dy) / (r * r); c -= 2 / r - (4 * dy * dy) / (r * r); }
  out[0] = gx; out[1] = gy; out[2] = a; out[3] = b; out[4] = c; return out;
}
/** Critical points of ψ by Newton's method from many starts. The goal (a minimum of φ) is not in the list. */
export function critical(W, k, n = 30) {
  const seeds = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) seeds.push([-1 + (2 * i + 1) / n, -1 + (2 * j + 1) / n]);
  for (const o of W.holes) for (const f of [1.004, 1.02, 1.07, 1.18]) for (let i = 0; i < 36; i++) seeds.push([o[0] + o[2] * f * Math.cos((TAU * i) / 36), o[1] + o[2] * f * Math.sin((TAU * i) / 36)]);
  const out = [], z = new Float64Array(5);
  for (let [x, y] of seeds) {
    if (!inWorld(W, x, y) || dist([x, y], W.goal) < 1e-6) continue; let ok = false;
    for (let it = 0; it < 45; it++) { psi2(W, k, x, y, z); const D = z[2] * z[4] - z[3] * z[3]; if (!D) break; let sx = -(z[4] * z[0] - z[3] * z[1]) / D, sy = -(z[2] * z[1] - z[3] * z[0]) / D; const m = Math.hypot(sx, sy); if (m > 0.03) { sx *= 0.03 / m; sy *= 0.03 / m; } x += sx; y += sy; if (!inWorld(W, x, y)) break; if (m < 1e-12) { ok = true; break; } }
    if (!ok || out.some((c) => Math.hypot(c.x - x, c.y - y) < 1e-6)) continue; psi2(W, k, x, y, z); const D = z[2] * z[4] - z[3] * z[3]; out.push({ x, y, type: D < 0 ? 'saddle' : z[2] > 0 ? 'min' : 'max' });
  }
  return out;
}
export const tally = (list, W) => { const n = (t) => list.filter((c) => c.type === t).length, f = n('min'), s = n('saddle'), m = n('max'); return { false: f, saddles: s, maxima: m, sum: 1 + f - s + m, due: 1 - W.holes.length }; };
/** φ = (γᵏ/(γᵏ + β))^(1/k): 1 − φ and |∇φ|, computed through logarithms so that nothing is rounded away. */
export function phi(W, k, x, y) { const p = psi(W, k, x, y); if (p === Infinity) return { low: 0, slope: 0 }; if (p === -Infinity) return { low: 1, slope: 0 }; const e = Math.exp(-p), z = psi2(W, k, x, y), low = -Math.expm1(-Math.log1p(e) / k); return { low, slope: ((1 - low) / k) * (e === Infinity ? 1 : e / (1 + e)) * Math.hypot(z[0], z[1]) }; }
export const slide = (W, k, q0, o = {}) => descend((x, y) => psi(W, k, x, y), (x, y) => psi2(W, k, x, y), q0, W.goal, { step: 0.02, near: 0.02, ...o });
/** Starting points spread evenly over the free part of the world. */
export const spread = (W, n = 170, m = 0.02) => Array.from({ length: n }, (_, i) => { const r = 0.98 * Math.sqrt((i + 0.5) / n), a = i * Math.PI * (3 - Math.sqrt(5)); return [r * Math.cos(a), r * Math.sin(a)]; }).filter(([x, y]) => inWorld(W, x, y, m) && dist([x, y], W.goal) > 0.03);
