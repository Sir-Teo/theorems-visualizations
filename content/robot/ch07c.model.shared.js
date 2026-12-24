// Models for ROBOT 7.11 to 7.15: roadmaps for a two-link arm, random trees in a square, rewiring, success counts and bounds, narrow passages.
// Lengths in metres, angles in degrees at the interface. Every collision test on the square is exact for the rectangles drawn.
import { betaI, rng } from '../../assets/js/viz/math.js';

export const DEG = Math.PI / 180;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const range = (n) => Array.from({ length: n }, (_, i) => i);
/** Sorted copy without the default text order; Infinity stays last. */
export const sorted = (a) => Float64Array.from(a).sort();
/** Quantile q of a sorted list: the mean of the two middle values for an even count at q = 0.5, no other interpolation. Works with Infinity. */
export function quant(s, q) { const h = q * s.length, i = Math.floor(h); if (h === i && i > 0 && i < s.length) return s[i - 1] === s[i] ? s[i] : (s[i - 1] + s[i]) / 2; return s[Math.min(s.length - 1, i)]; }
export const finder = (n) => { const up = Int32Array.from({ length: n }, (_, i) => i), find = (a) => { while (up[a] !== a) { up[a] = up[up[a]]; a = up[a]; } return a; }; return { find, join: (a, b) => { const x = find(a), y = find(b); if (x === y) return false; up[x] = y; return true; } }; };

/* ── the square: rectangles [x0, y0, x1, y1]; touching their edge is allowed ── */
export const inside = (x, y) => x >= 0 && x <= 1 && y >= 0 && y <= 1;
export const pointFree = (R, x, y) => { for (const r of R) if (x > r[0] && x < r[2] && y > r[1] && y < r[3]) return false; return true; };
/** Exact: does the segment stay out of the open rectangles? */
export function segFree(R, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  for (const r of R) {
    let lo = 0, hi = 1;
    if (Math.abs(dx) < 1e-14) { if (ax <= r[0] || ax >= r[2]) continue; } else { const u = (r[0] - ax) / dx, v = (r[2] - ax) / dx; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v)); }
    if (Math.abs(dy) < 1e-14) { if (ay <= r[1] || ay >= r[3]) continue; } else { const u = (r[1] - ay) / dy, v = (r[3] - ay) / dy; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v)); }
    if (hi - lo > 1e-12) return false;
  }
  return true;
}

/* ── 7.11: a two-link arm among discs, joint limits ±180° ── */
export const ARM = { l1: 1.3, l2: 1, half: 0.05 };
const REST = [[1.2, 1.2, 0.33], [-1.4, -1.1, 0.38], [0.1, 1.8, 0.35], [-1.55, 0.95, 0.35]];
/** Discs [x, y, radius] in metres. In both scenes four discs stay out of reach of link 1; the fifth is far out in one scene and close to the base in the other. */
export const SCENES = { far: [...REST, [0.8, -1.6, 0.35]], near: [...REST, [0.8, -0.75, 0.12]] };
const toSeg = (ax, ay, bx, by, x, y) => { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - ax - t * dx, y - ay - t * dy); };
export function armPoints(t1, t2) { const a = t1 * DEG, b = (t1 + t2) * DEG, x = ARM.l1 * Math.cos(a), y = ARM.l1 * Math.sin(a); return [[0, 0], [x, y], [x + ARM.l2 * Math.cos(b), y + ARM.l2 * Math.sin(b)]]; }
/** Smallest gap between the arm and a disc, in metres; negative when they overlap. */
export function clearance(discs, t1, t2) {
  const a = t1 * DEG, b = (t1 + t2) * DEG, x = ARM.l1 * Math.cos(a), y = ARM.l1 * Math.sin(a), u = x + ARM.l2 * Math.cos(b), v = y + ARM.l2 * Math.sin(b); let c = Infinity;
  for (const [ox, oy, r] of discs) c = Math.min(c, Math.min(toSeg(0, 0, x, y, ox, oy), toSeg(x, y, u, v, ox, oy)) - r - ARM.half);
  return c;
}
export const TOUCH = 0.0005;
const work = { checks: 0 };
/** Is the straight move in joint space free? No point of the arm moves farther than `bound`, so a position with a larger gap clears a whole stretch: a yes is a proof. Moves that come within 0.5 mm are refused. */
export function moveFree(discs, a, b) {
  const go = (p1, p2, q1, q2) => {
    const m1 = (p1 + q1) / 2, m2 = (p2 + q2) / 2, bound = ((Math.abs(q1 - p1) * (ARM.l1 + ARM.l2) + Math.abs(q2 - p2) * ARM.l2) * DEG) / 2, c = clearance(discs, m1, m2); work.checks++;
    if (c > bound) return true; if (c <= TOUCH) return false; return go(p1, p2, m1, m2) && go(m1, m2, q1, q2);
  };
  return go(a[0], a[1], b[0], b[1]);
}
/** Counts arm positions tested while f runs. */
export function counted(f) { const at = work.checks, value = f(); return { value, checks: work.checks - at }; }
// link 1 meets the enlarged disc at its side when it is long enough, otherwise with its tip
const half = (d, e) => (ARM.l1 ** 2 >= d * d - e * e ? Math.asin(e / d) : Math.acos((d * d + ARM.l1 ** 2 - e * e) / (2 * d * ARM.l1)));
/** Shoulder angles that link 1 can never take because of this disc: [centre, half-width] in degrees, or null when link 1 does not reach it. */
export const blockedBy = (disc) => { const [x, y, r] = disc, d = Math.hypot(x, y); return d - r - ARM.half <= ARM.l1 && d > r + ARM.half ? [Math.atan2(y, x) / DEG, half(d, r + ARM.half) / DEG] : null; };
/**
 * Learning phase. tries random joint pairs; a free one becomes a node and is linked by straight moves to earlier nodes within `reach` degrees.
 * rule: 'all' links to all of them, 'forest' (1996) only to nodes not yet in the same piece, nearest first, 'one' only to the nearest node.
 */
export function roadmap(discs, reach, seed, rule, tries) {
  const r = rng(seed), Q = [], at = [], from = [], to = [], len = [], cost = new Float64Array(tries + 1), start = work.checks, U = finder(tries);
  for (let i = 1; i <= tries; i++) {
    const q = [360 * r() - 180, 360 * r() - 180]; work.checks++;
    if (clearance(discs, q[0], q[1]) > TOUCH) {
      const k = Q.length, near = []; for (let j = 0; j < k; j++) { const d = Math.hypot(Q[j][0] - q[0], Q[j][1] - q[1]); if (d <= reach) near.push([d, j]); } near.sort((a, b) => a[0] - b[0]);
      for (const [d, j] of rule === 'one' ? near.slice(0, 1) : near) { if (rule === 'forest' && U.find(j) === U.find(k)) continue; if (moveFree(discs, Q[j], q)) { from.push(j); to.push(k); len.push(d); U.join(j, k); } }
      Q.push(q); at.push(i);
    }
    cost[i] = work.checks - start;
  }
  return { Q, at, from, to, len, cost, reach, discs };
}
/** How many entries of a rising list are at most n. */
export const upTo = (a, n) => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] <= n) lo = m + 1; else hi = m; } return lo; };
/** The map after n tries: its nodes, links and pieces. */
export function mapAt(G, n) {
  const N = upTo(G.at, n), U = finder(N); let E = 0; while (E < G.to.length && G.to[E] < N) { U.join(G.from[E], G.to[E]); E++; }
  const size = new Map(); for (let i = 0; i < N; i++) { const f = U.find(i); size.set(f, (size.get(f) ?? 0) + 1); }
  let big = -1, most = 0; for (const [f, s] of size) if (s > most) { most = s; big = f; } return { N, E, U, pieces: size.size, most, big };
}
const gates = (G, N, q) => { const near = []; for (let j = 0; j < N; j++) { const d = Math.hypot(G.Q[j][0] - q[0], G.Q[j][1] - q[1]); if (d <= G.reach) near.push([d, j]); } return near.sort((a, b) => a[0] - b[0]); };
/** Query phase: link both ends to every node in reach and take the shortest route in the graph. Returns null or { path, length }. */
export function ask(G, m, s, g) {
  if (clearance(G.discs, ...s) <= TOUCH || clearance(G.discs, ...g) <= TOUCH) return { bad: true };
  const S = gates(G, m.N, s).filter(([, j]) => moveFree(G.discs, s, G.Q[j])), T = gates(G, m.N, g).filter(([, j]) => moveFree(G.discs, g, G.Q[j])), N = m.N, near = Math.hypot(s[0] - g[0], s[1] - g[1]);
  if (near <= G.reach && moveFree(G.discs, s, g)) return { path: [s, g], length: near, S, T };
  const roots = new Set(S.map((x) => m.U.find(x[1]))); if (!T.some((x) => roots.has(m.U.find(x[1])))) return { path: null, S, T };
  const adj = range(N).map(() => []); for (let e = 0; e < m.E; e++) { adj[G.from[e]].push([G.to[e], G.len[e]]); adj[G.to[e]].push([G.from[e], G.len[e]]); }
  const D = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), done = new Uint8Array(N); S.forEach(([d, j]) => { D[j] = d; });
  for (;;) { let u = -1; for (let i = 0; i < N; i++) if (!done[i] && D[i] < Infinity && (u < 0 || D[i] < D[u])) u = i; if (u < 0) break; done[u] = 1; for (const [w, l] of adj[u]) if (D[u] + l < D[w]) { D[w] = D[u] + l; prev[w] = u; } }
  let best = Infinity, end = -1; for (const [d, j] of T) if (D[j] + d < best) { best = D[j] + d; end = j; } const path = [g]; for (let i = end; i >= 0; i = prev[i]) path.push(G.Q[i]); path.push(s); return { path: path.reverse(), length: best, S, T };
}
/** Random questions: pairs of free arm positions, from a random sequence of their own. */
export function questions(discs, count, seed) { const r = rng(seed), out = [], one = () => { for (;;) { const q = [Math.round(360 * r() - 180), Math.round(360 * r() - 180)]; if (clearance(discs, ...q) > 0.01) return q; } }; while (out.length < count) out.push([one(), one()]); return out; }
/** For each question the number of tries after which this map answers it (Infinity: not within the map). costs[i] lists [node, arm positions tested to link an end of question i to it]. */
export function answeredAt(G, Q) {
  const N = G.Q.length, costs = [], ends = Q.map(([s, g]) => {
    const list = []; costs.push(list); const f = (q) => { const out = []; for (const [, j] of gates(G, N, q).sort((a, b) => a[1] - b[1])) { const c = counted(() => moveFree(G.discs, q, G.Q[j])); list.push([j, c.checks]); if (c.value) out.push(j); } return out; };
    return { S: f(s), T: f(g), direct: Math.hypot(s[0] - g[0], s[1] - g[1]) <= G.reach && moveFree(G.discs, s, g) };
  }), U = finder(N), when = ends.map((e) => (e.direct ? 0 : Infinity)); let e = 0;
  for (let k = 0; k < N; k++) {
    while (e < G.to.length && G.to[e] === k) { U.join(G.from[e], k); e++; }
    ends.forEach((q, i) => { if (when[i] < Infinity || !q.S.length || !q.T.length || q.S[0] > k || q.T[0] > k) return; const roots = new Set(); for (const j of q.S) { if (j > k) break; roots.add(U.find(j)); } for (const j of q.T) { if (j > k) break; if (roots.has(U.find(j))) { when[i] = G.at[k]; break; } } });
  }
  return { when, costs };
}
export const askCost = (list, N) => list.reduce((s, [j, c]) => s + (j < N ? c : 0), 0);

/* ── 7.12 and 7.14: trees in the unit square ── */
/**
 * A tree that can be grown point by point. rule: 'rrt' links to the nearest node, 'parent' chooses the best parent in the ball, 'star' also rewires.
 * ball(k) is the radius of the neighbourhood when k nodes exist. add(x, y) returns what happened.
 */
export function tree({ rects = [], start, step, rule = 'rrt', ball = () => 0, room = 5000, log = false }) {
  const X = new Float64Array(room), Y = new Float64Array(room), C = new Float64Array(room), P = new Int32Array(room).fill(-1), kids = rule === 'star' ? range(room).map(() => null) : null, B = 20, box = range(B * B).map(() => []), cell = (t) => clamp(Math.floor(t * B), 0, B - 1), moves = []; let n = 1;
  X[0] = start[0]; Y[0] = start[1]; box[cell(Y[0]) * B + cell(X[0])].push(0);
  const nearest = (x, y) => { let best = Infinity, at = -1; const cx = cell(x), cy = cell(y); for (let ring = 0; ring < B; ring++) { if (at >= 0 && best <= ((ring - 1) / B) ** 2) break; for (let j = cy - ring; j <= cy + ring; j++) if (j >= 0 && j < B) for (let i = cx - ring; i <= cx + ring; i += j === cy - ring || j === cy + ring ? 1 : Math.max(1, 2 * ring)) if (i >= 0 && i < B) for (const k of box[j * B + i]) { const d = (X[k] - x) ** 2 + (Y[k] - y) ** 2; if (d < best || (d === best && k < at)) { best = d; at = k; } } } return [at, Math.sqrt(best)]; };
  const around = (x, y, r) => { const out = []; for (let j = cell(y - r); j <= cell(y + r); j++) for (let i = cell(x - r); i <= cell(x + r); i++) for (const k of box[j * B + i]) { const a = X[k] - x, b = Y[k] - y, d = a * a + b * b; if (d <= r * r) out.push([k, Math.sqrt(d)]); } return out; };
  /** What would happen: nothing is stored. */
  const plan = (x, y, how = rule) => {
    const [near, far] = nearest(x, y), t = far <= step ? 1 : step / far, q = t === 1 ? [x, y] : [X[near] + t * (x - X[near]), Y[near] + t * (y - Y[near])], d = t === 1 ? far : step; if (!segFree(rects, X[near], Y[near], q[0], q[1])) return { near, far, q, ok: false };
    const r = how === 'rrt' ? 0 : Math.min(ball(n), step), hood = how === 'rrt' ? [] : around(q[0], q[1], r).filter(([k]) => segFree(rects, X[k], Y[k], q[0], q[1])); let parent = near, cost = C[near] + d; for (const [k, e] of hood) if (C[k] + e < cost) { parent = k; cost = C[k] + e; }
    const gain = how === 'star' ? hood.filter(([k, e]) => k !== parent && cost + e < C[k] - 1e-12).map(([k, e]) => [k, cost + e]) : []; return { near, far, q, d, ok: true, r, hood, parent, cost, gain };
  };
  const add = (x, y, how = rule) => {
    const p = plan(x, y, how); if (!p.ok) return p; const k = n++; X[k] = p.q[0]; Y[k] = p.q[1]; C[k] = p.cost; P[k] = p.parent; box[cell(Y[k]) * B + cell(X[k])].push(k); if (kids) (kids[p.parent] ??= []).push(k);
    const gain = []; for (const [j, c] of p.gain) { if (c >= C[j] - 1e-12) continue; gain.push([j, c]); const cut = c - C[j], old = kids[P[j]]; old.splice(old.indexOf(j), 1); if (log) moves.push([k, j]); P[j] = k; (kids[k] ??= []).push(j); const todo = [j]; while (todo.length) { const u = todo.pop(); C[u] += cut; if (kids[u]) todo.push(...kids[u]); } }
    return { ...p, gain, k };
  };
  return { X, Y, C, P, add, plan, nearest, moves, get n() { return n; } };
}
/** Path from the root to node k in a parent list. */
export function trail(T, k, P = T.P) { const out = []; for (let i = k; i >= 0; i = P[i]) out.push([T.X[i], T.Y[i]]); return out.reverse(); }
/** The naive rival: a node chosen with equal chances moves one step in a random direction. */
export function naiveTree(start, step, tries, seed) { const r = rng(seed), X = [start[0]], Y = [start[1]], P = [-1], at = [0]; for (let i = 1; i <= tries; i++) { const k = Math.floor(r() * X.length), a = 2 * Math.PI * r(), x = X[k] + step * Math.cos(a), y = Y[k] + step * Math.sin(a); if (inside(x, y)) { X.push(x); Y.push(y); P.push(k); at.push(i); } } return { X, Y, P, at }; }
export function plainTree(start, step, tries, seed) { const r = rng(seed), T = tree({ start, step, room: tries + 1 }), at = [0]; for (let i = 1; i <= tries; i++) { const x = r(), y = r(); T.add(x, y); at.push(i); } return { X: T.X, Y: T.Y, P: T.P, at }; }
/** Share of the square farther than d from the nodes, after every try, measured on an m × m raster of cell centres. */
export function beyond(T, tries, d, m = 100) { const seen = new Uint8Array(m * m), out = new Float64Array(tries + 1); let left = m * m, k = 0; for (let i = 0; i <= tries; i++) { for (; k < T.at.length && T.at[k] <= i; k++) { const x = T.X[k] * m - 0.5, y = T.Y[k] * m - 0.5, r = d * m; for (let b = Math.max(0, Math.ceil(y - r)); b <= Math.min(m - 1, Math.floor(y + r)); b++) { const h = Math.sqrt(Math.max(0, r * r - (b - y) ** 2)); for (let a = Math.max(0, Math.ceil(x - h)); a <= Math.min(m - 1, Math.floor(x + h)); a++) if (!seen[b * m + a]) { seen[b * m + a] = 1; left--; } } } out[i] = left / (m * m); } return out; }
/** Voronoi cells of the nodes inside the unit square (the region the random points come from). */
export function cells(X, Y, n) {
  const out = []; for (let i = 0; i < n; i++) { let c = [[0, 0], [1, 0], [1, 1], [0, 1]]; const order = []; for (let j = 0; j < n; j++) if (j !== i) { const d = (X[j] - X[i]) ** 2 + (Y[j] - Y[i]) ** 2; if (d > 0) order.push([d, j]); } order.sort((a, b) => a[0] - b[0]);
    for (const [d, j] of order) { let far = 0; for (const p of c) far = Math.max(far, (p[0] - X[i]) ** 2 + (p[1] - Y[i]) ** 2); if (d > 4 * far) break; const a = X[j] - X[i], b = Y[j] - Y[i], e = (X[j] ** 2 + Y[j] ** 2 - X[i] ** 2 - Y[i] ** 2) / 2, q = []; c.forEach((p, k) => { const s = c[(k + 1) % c.length], u = a * p[0] + b * p[1] - e, w = a * s[0] + b * s[1] - e; if (u <= 0) q.push(p); if (u * w < 0) { const t = u / (u - w); q.push([p[0] + t * (s[0] - p[0]), p[1] + t * (s[1] - p[1])]); } }); c = q; }
    out.push(c); }
  return out;
}
export const area = (c) => { let s = 0; c.forEach((p, i) => { const q = c[(i + 1) % c.length]; s += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(s) / 2; };

/** Worlds of 7.12: start, goal ball and rectangles. */
export const FLOORS = {
  open: { rects: [[0.45, 0.35, 0.55, 0.65]], start: [0.15, 0.5], goal: [0.85, 0.5] },
  pocket: { rects: [[0.3, 0.68, 0.62, 0.72], [0.3, 0.28, 0.62, 0.32], [0.58, 0.28, 0.62, 0.72]], drawn: [[0.3, 0.68, 0.62, 0.72], [0.3, 0.28, 0.62, 0.32], [0.58, 0.32, 0.62, 0.68]], start: [0.42, 0.5], goal: [0.85, 0.5] },
};
export const GOAL = 0.05;
/** RRT until the goal ball is reached or the tries run out; with chance bias the random point is the goal itself. Three random numbers per try, so the same seed gives the same points for every bias. */
export function reachGoal({ rects, start, goal }, step, bias, tries, seed) {
  const r = rng(seed), T = tree({ rects, start, step, room: tries + 1 }), at = [0]; let first = Infinity, end = -1;
  for (let i = 1; i <= tries; i++) { const x = r(), y = r(), aim = r() < bias, p = aim ? T.add(...goal) : T.add(x, y); if (p.ok) { at.push(i); if (Math.hypot(p.q[0] - goal[0], p.q[1] - goal[1]) < GOAL) { first = i; end = p.k; break; } } }
  return { T, at, first, end };
}

/** Shortest length from s to the goal ball: straight lines through corners of the rectangles (Dijkstra). */
export function shortest(rects, s, g) { const V = [s, g, ...rects.flatMap(([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]]).filter((p) => pointFree(rects, ...p))], D = V.map((_, i) => (i ? Infinity : 0)), done = V.map(() => false), prev = V.map(() => -1); for (;;) { let u = -1; V.forEach((_, i) => { if (!done[i] && D[i] < Infinity && (u < 0 || D[i] < D[u])) u = i; }); if (u < 0) return null; if (u === 1) break; done[u] = true; V.forEach((q, j) => { const l = Math.hypot(q[0] - V[u][0], q[1] - V[u][1]); if (!done[j] && D[u] + l < D[j] && segFree(rects, ...V[u], ...q)) { D[j] = D[u] + l; prev[j] = u; } }); } const path = []; for (let i = 1; i >= 0; i = prev[i]) path.unshift(V[i]); return { path, length: D[1] - GOAL }; }

/* ── 7.13: success and bounds ── */
export const mazeWalls = (door) => door > 0 ? [[0.32, 0, 0.34, 0.85 - door / 2], [0.32, 0.85 + door / 2, 0.34, 1], [0.66, 0, 0.68, 0.15 - door / 2], [0.66, 0.15 + door / 2, 0.68, 1]] : [[0.32, 0, 0.34, 1], [0.66, 0, 0.68, 1]];
export const START = [0.1, 0.1], END = [0.9, 0.9];
export const PRM_LINK = 0.15, RRT_STEP = 0.05;
/** PRM with all free links up to `reach`; first = number of random points after which start and goal are in one piece. */
export function prmRun(rects, reach, tries, seed, stop = true, s = START, g = END) {
  const r = rng(seed), X = [s[0], g[0]], Y = [s[1], g[1]], at = [0, 0], E = [], U = finder(tries + 2); let first = Infinity;
  if (Math.hypot(s[0] - g[0], s[1] - g[1]) <= reach && segFree(rects, ...s, ...g)) { U.join(0, 1); E.push([0, 1]); first = 0; }
  for (let i = 1; i <= tries && !(stop && first < Infinity); i++) { const x = r(), y = r(); if (!pointFree(rects, x, y)) continue; const k = X.length; for (let j = 0; j < k; j++) { const d = Math.hypot(X[j] - x, Y[j] - y); if (d <= reach && segFree(rects, X[j], Y[j], x, y)) { E.push([j, k]); U.join(j, k); } } X.push(x); Y.push(y); at.push(i); if (first === Infinity && U.find(0) === U.find(1)) first = i; }
  return { X, Y, at, E, first };
}
/** Exact (Clopper-Pearson) 95% interval for a success rate, k of n. */
export function interval(k, n) { const solve = (f) => { let a = 0, b = 1; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (f(m)) a = m; else b = m; } return (a + b) / 2; }; return [k === 0 ? 0 : solve((p) => betaI(k, n - k + 1, p) < 0.025), k === n ? 1 : solve((p) => 1 - betaI(k + 1, n - k, p) > 0.025)]; }
/** P(Bin(k, p) < m), summed in logarithms. */
export function fewer(k, p, m) { if (k < m) return 1; const l = Math.log(p) - Math.log1p(-p); let t = k * Math.log1p(-p), top = t; const L = [t]; for (let i = 1; i < m; i++) { t += Math.log((k - i + 1) / i) + l; L.push(t); if (t > top) top = t; } let s = 0; for (const x of L) s += Math.exp(x - top); return Math.min(1, s * Math.exp(top)); }
/** A path through the middle of both doors that is level while it passes them, with its length and its exact clearance. */
export function doorPath(door) { const h = 0.04, p = [START, [0.32 - h, 0.85], [0.34 + h, 0.85], [0.66 - h, 0.15], [0.68 + h, 0.15], END]; let L = 0, gap = Infinity; const R = mazeWalls(door); p.forEach((b, i) => { if (!i) return; const a = p[i - 1]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); for (const [x0, y0, x1, y1] of R) for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) if (y > 0 && y < 1) gap = Math.min(gap, toSeg(...a, ...b, x, y)); for (const q of [a, b]) gap = Math.min(gap, q[0], q[1], 1 - q[0], 1 - q[1]); }); return { p, L, gap }; }
export const freeShare = (door) => 1 - 2 * 0.02 * (1 - door);
/** Kavraki and Latombe 1998, Theorem 4.5.4, in the plane: failure after s free nodes, all visible pairs linked. */
export const prmBound = (door) => { const { L, gap } = doorPath(door), a = Math.PI / 4 / freeShare(door); return { L, gap, a, fail: (s) => Math.min(1, ((2 * L) / gap) * Math.exp(-a * gap * gap * s)) }; };
/** Kleinbort et al., Theorem 1, for the square: failure after k random points; `tail` is the binomial sum in the proof, `closed` its last line. That line bounds the sum only when its terms still grow up to the m-th, so below k = m/p it promises nothing (1). */
export const rrtBound = (door) => { const { L, gap } = doorPath(door), nu = Math.min(gap, GOAL, RRT_STEP), m = Math.ceil((5 * L) / nu), p = Math.PI * (nu / 5) ** 2; let lf = 0; for (let i = 2; i < m; i++) lf += Math.log(i); return { L, gap, nu, m, p, tail: (k) => fewer(Math.floor(k), p, m), closed: (k) => (k < m / p ? 1 : Math.min(1, Math.exp(Math.log(m) - lf + m * Math.log(k) - p * k))) }; };
/** Smallest whole x with f(x) <= y for a falling f. */
export function reachLevel(f, y, hi = 1e12) { let a = 1, b = hi; while (b - a > 1) { const m = Math.floor((a + b) / 2); if (f(m) <= y) b = m; else a = m; } return b; }

/* ── 7.14 ── */
export const BLOCK = [[0.4, 0.3, 0.6, 0.75]], FROM = [0.1, 0.5], TO = [0.9, 0.5], STEP = 0.1;
export const BEST = 2 * Math.hypot(0.3, 0.2) + 0.2 - GOAL;
/** The constant of the 2011 paper must exceed this value. */
export const GAMMA0 = Math.sqrt(3) * Math.sqrt((1 - 0.2 * 0.45) / Math.PI);
export const ballOf = (scale = 1.1, power = 0.5) => (k) => (k < 2 ? STEP : scale * GAMMA0 * (Math.log(k) / k) ** power);
/** One run with n random points. best[i] is the shortest length to a node in the goal ball after i points. */
export function growth(rule, n, seed, scale = 1.1, power = 0.5, log = false) {
  const r = rng(seed), T = tree({ rects: BLOCK, start: FROM, step: STEP, rule, ball: ballOf(scale, power), room: n + 1, log }), at = [0], G = [], best = new Float64Array(n + 1).fill(Infinity), who = new Int32Array(n + 1).fill(-1), first = new Int32Array(n + 1).fill(-1); let turned = 0;
  for (let i = 1; i <= n; i++) { const p = T.add(r(), r()); if (p.ok) { at.push(i); first[p.k] = p.parent; if (Math.hypot(p.q[0] - TO[0], p.q[1] - TO[1]) < GOAL) G.push(p.k); turned += p.gain.length; } let b = Infinity, w = -1; for (const k of G) if (T.C[k] < b) { b = T.C[k]; w = k; } best[i] = b; who[i] = w; }
  return { T, at, best, who, turned, first };
}
/** Parents after n random points, from the parents at birth and the log of changes (run made with log = true). */
export function parentsAt(run, n) { const N = upTo(run.at, n), P = run.first.slice(0, N); for (const [k, j] of run.T.moves) { if (k >= N) break; P[j] = k; } return P; }

/* ── 7.15: two rooms joined by a corridor ── */
export const WALL = [0.4, 0.6], LINK = 0.4;
/** Free in d dimensions: outside the wall, or in the hole. thin = number of cross directions in which the hole is narrow (width w); it is open in the others. */
export const roomFree = (q, w, thin) => { if (q[0] <= WALL[0] || q[0] >= WALL[1]) return true; for (let i = 1; i <= thin; i++) if (Math.abs(q[i] - 0.5) > w / 2) return false; return true; };
export function roomLink(a, b, w, thin) { const d = b[0] - a[0]; let lo = 0, hi = 1; if (Math.abs(d) < 1e-14) { if (a[0] <= WALL[0] || a[0] >= WALL[1]) return true; } else { const u = (WALL[0] - a[0]) / d, v = (WALL[1] - a[0]) / d; lo = Math.max(0, Math.min(u, v)); hi = Math.min(1, Math.max(u, v)); if (hi - lo <= 1e-12) return true; } for (let i = 1; i <= thin; i++) { const s = b[i] - a[i]; if (Math.abs(a[i] + lo * s - 0.5) > w / 2 + 1e-12 || Math.abs(a[i] + hi * s - 0.5) > w / 2 + 1e-12) return false; } return true; }
/** 0 left room, 1 corridor, 2 right room. */
export const roomSide = (q) => (q[0] <= WALL[0] ? 0 : q[0] < WALL[1] ? 1 : 2);
const gauss = (r) => { const u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
/** One try in the plane. bridge: a random point and one near it (Gaussian, 0.1 m); both must collide and the middle must be free. Returns the point (or null), the tested points and the pair. */
export function draw(r, w, bridge) {
  const x = r(), y = r(); if (!bridge) return { q: roomFree([x, y], w, 1) ? [x, y] : null, tests: 1 };
  const u = x + 0.1 * gauss(r), v = y + 0.1 * gauss(r); if (roomFree([x, y], w, 1)) return { q: null, tests: 1 }; if (!inside(u, v) || roomFree([u, v], w, 1)) return { q: null, tests: 2 }; const m = [(x + u) / 2, (y + v) / 2], ok = roomFree(m, w, 1); return { q: ok ? m : null, tests: 3, pair: ok ? [[x, y], [u, v]] : null };
}
/** Roadmap between (0.1, 0.5) and (0.9, 0.5) in the plane. E keeps only the links that joined two pieces and those that leave a room; how: 'uniform' or 'mix' (half of the tries are bridge tries). */
export function gapRun(w, how, tries, seed, reach = LINK, stop = true) {
  const r = rng(seed), Q = [[0.1, 0.5], [0.9, 0.5]], at = [0, 0], from = [0, 0], pairs = [], E = [], U = finder(tries + 2); let first = Infinity, tests = 0, links = 0, done = null;
  for (let i = 1; i <= tries && !(stop && first < Infinity); i++) { const b = how === 'mix' && r() < 0.5, t = draw(r, w, b); tests += t.tests; if (!t.q) continue; const k = Q.length, q = t.q; for (let j = 0; j < k; j++) if (Math.hypot(Q[j][0] - q[0], Q[j][1] - q[1]) <= reach) { links++; if (roomLink(Q[j], q, w, 1)) { const cross = roomSide(Q[j]) !== roomSide(q); if (U.join(j, k) || cross) E.push([j, k, cross]); } } Q.push(q); at.push(i); from.push(b ? 1 : 0); if (t.pair) pairs.push([i, ...t.pair]); if (first === Infinity && U.find(0) === U.find(1)) { first = i; done = { tries: i, tests, links, nodes: Q.length - 2 }; } }
  return { Q, at, from, pairs, E, first, done };
}
/** Tries until the rooms are linked in d dimensions (uniform points). */
export function roomsRun(d, w, thin, tries, seed, reach = LINK) {
  const r = rng(seed), X = range(d).map(() => new Float64Array(tries + 2)), U = finder(tries + 2), s = Array(d).fill(0.5), a = Array(d), b = Array(d), R2 = reach * reach; X.forEach((c, i) => { c[0] = i ? 0.5 : 0.1; c[1] = i ? 0.5 : 0.9; }); let k = 2;
  for (let i = 1; i <= tries; i++) { for (let j = 0; j < d; j++) s[j] = r(); if (!roomFree(s, w, thin)) continue; for (let j = 0; j < k; j++) { let e = 0; for (let c = 0; c < d && e <= R2; c++) e += (X[c][j] - s[c]) ** 2; if (e > R2) continue; const side = (s[0] < WALL[0] && X[0][j] < WALL[0]) || (s[0] > WALL[1] && X[0][j] > WALL[1]); if (!side) { for (let c = 0; c < d; c++) { a[c] = X[c][j]; b[c] = s[c]; } if (!roomLink(a, b, w, thin)) continue; } U.join(j, k); } for (let c = 0; c < d; c++) X[c][k] = s[c]; k++; if (U.find(0) === U.find(1)) return i; }
  return Infinity;
}
/** Two discs of radius 1 whose edges cross in a gap of width g: centres at ±c, gap on x = 0. */
export const discs = (g) => ({ c: Math.sqrt(1 - (g * g) / 4), half: Math.PI - (Math.asin(g / 2) - (g / 4) * Math.sqrt(4 - g * g)) });
/** Share of the free space seen from p = (x, y), on a raster of m cells per metre; seen(q) tells single points. */
export function sees(p, q, g) { const { c } = discs(g), inD = (z, s) => (z[0] - s * c) ** 2 + z[1] ** 2 <= 1 + 1e-12; if (!((inD(p, -1) || inD(p, 1)) && (inD(q, -1) || inD(q, 1)))) return false; if (p[0] * q[0] >= 0) return true; const t = p[0] / (p[0] - q[0]); return Math.abs(p[1] + t * (q[1] - p[1])) <= g / 2; }
/** Chance that a random point of the left half sees a random point of the right half: an integral over all lines through the gap. */
export function gapChance(g, n = 200) { const { c, half } = discs(g), arm = (y, a) => { const u = Math.cos(a), v = Math.sin(a), b = -u * c + y * v, e = c * c + y * y - 1; return -b + Math.sqrt(b * b - e); }; let s = 0; for (let i = 0; i < n; i++) { const y = g * ((i + 0.5) / n - 0.5); for (let j = 0; j < n; j++) { const a = Math.PI * ((j + 0.5) / n - 0.5), A = arm(-y, a), B = arm(y, a); s += (Math.cos(a) * A * B * (A + B)) / 2; } } return (s * (g / n) * (Math.PI / n)) / (half * half); }
/** The part of the far half that p sees through the gap: its outline and its area, by angles between the two ends of the gap. */
export function lookThrough(p, g, n = 120) {
  const { c } = discs(g), s = p[0] <= 0 ? 1 : -1, x = Math.max(1e-9, Math.abs(p[0])), y = p[1], a0 = Math.atan2(-g / 2 - y, x), a1 = Math.atan2(g / 2 - y, x), out = []; let sum = 0;
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n, u = Math.cos(a), v = Math.sin(a), b = -u * (x + c) + v * y, r = -b + Math.sqrt(Math.max(0, b * b - ((x + c) ** 2 + y * y - 1))), near = x / u; out.push([s * (r * u - x), y + r * v]); sum += ((i === 0 || i === n ? 0.5 : 1) * (r * r - near * near)) / 2; }
  return { outline: [[0, -g / 2], ...out, [0, g / 2]], area: (sum * (a1 - a0)) / n };
}
/** Points along a polyline at equal distances of at most `gap`. */
export function along(p, gap) { const out = [p[0]]; let left = gap; p.forEach((b, i) => { if (!i) return; const a = p[i - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = left; while (t <= l) { out.push([a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l]); t += gap; } left = t - l; }); return out; }
/** Shortest route from node 0 to node 1 in a PRM run. */
export function route(Z) { const n = Z.X.length, adj = range(n).map(() => []); for (const [a, b] of Z.E) { const l = Math.hypot(Z.X[a] - Z.X[b], Z.Y[a] - Z.Y[b]); adj[a].push([b, l]); adj[b].push([a, l]); } const D = new Float64Array(n).fill(Infinity), P = new Int32Array(n).fill(-1), done = new Uint8Array(n); D[0] = 0; for (;;) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && D[i] < Infinity && (u < 0 || D[i] < D[u])) u = i; if (u < 0) return null; if (u === 1) return trail(Z, 1, P); done[u] = 1; for (const [w, l] of adj[u]) if (D[u] + l < D[w]) { D[w] = D[u] + l; P[w] = u; } } }
/** Raster (m × m cell centres) of the points within d of the nodes made by the first `tries` tries. */
export function near(T, tries, d, m) { const seen = new Uint8Array(m * m), N = upTo(T.at, tries); for (let k = 0; k < N; k++) { const x = T.X[k] * m - 0.5, y = T.Y[k] * m - 0.5, r = d * m; for (let b = Math.max(0, Math.ceil(y - r)); b <= Math.min(m - 1, Math.floor(y + r)); b++) { const h = Math.sqrt(Math.max(0, r * r - (b - y) ** 2)); for (let a = Math.max(0, Math.ceil(x - h)); a <= Math.min(m - 1, Math.floor(x + h)); a++) seen[b * m + a] = 1; } } return seen; }
export const stream = (seed) => rng(seed);
