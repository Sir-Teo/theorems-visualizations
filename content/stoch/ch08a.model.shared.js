// Models for STOCH 8.1 to 8.4: finite networks, their walks, voltages, effective resistances and times.
// A network is { n, edges: [[x, y, c], …] } with conductances c ≥ 0; c = 0 means no wire; [x, x, c] is a loop.
// Convention of the chapter: a loop is ONE way out of its node, so it enters c(x), and c_G, once.
import { solveLin } from './ch02.shared.js';
import { stream } from './ch07a.model.shared.js';
export { stream };

/** c(x) for every node, and their sum c_G. */
export function totals({ n, edges }) { const c = new Float64Array(n); for (const [x, y, g] of edges) { c[x] += g; if (y !== x) c[y] += g; } return { c, all: c.reduce((a, b) => a + b, 0) }; }
/** Nodes joined to `from` by wires of positive conductance (true / false for each node). */
export function reach({ n, edges }, from) { const seen = Array(n).fill(false); seen[from] = true; for (let more = true; more;) { more = false; for (const [x, y, g] of edges) if (g > 0 && seen[x] !== seen[y]) { seen[x] = seen[y] = true; more = true; } } return seen; }
/** The part of the network that holds `from`: c_G there, and its number of wires. */
export function partOf(N, from) { const seen = reach(N, from), edges = N.edges.filter(([x, , g]) => g > 0 && seen[x]); return { seen, edges, all: totals({ n: N.n, edges }).all, m: edges.length }; }
/** Transition matrix P(x, y) = c(x, y) / c(x); a node without wires keeps the walker. */
export function matrixOf(N) { const { c } = totals(N), P = Array.from({ length: N.n }, () => new Float64Array(N.n)); for (const [x, y, g] of N.edges) { if (g > 0) { P[x][y] += g / c[x]; if (y !== x) P[y][x] += g / c[y]; } } P.forEach((r, x) => { if (!(c[x] > 0)) r[x] = 1; }); return P; }

/** A fast walker: for every node its ways out (wire number, far end) and running sums of conductance. */
export function walker({ n, edges }) {
  const out = Array.from({ length: n }, () => []); edges.forEach(([x, y, g], e) => { if (g > 0) { out[x].push([y, g, e]); if (y !== x) out[y].push([x, g, e]); } });
  const at = new Int32Array(n + 1); out.forEach((o, x) => { at[x + 1] = at[x] + o.length; }); const to = new Int32Array(at[n]), wire = new Int32Array(at[n]), sum = new Float64Array(at[n]);
  out.forEach((o, x) => { const all = o.reduce((a, w) => a + w[1], 0); let s = 0; o.forEach(([y, g, e], i) => { s += g / all; to[at[x] + i] = y; wire[at[x] + i] = e; sum[at[x] + i] = i === o.length - 1 ? 1 : s; }); });
  /** Index of the way taken from x with the uniform number u; to[] and wire[] tell where it leads. −1 if there is none. */
  const way = (x, u) => { let i = at[x]; if (i === at[x + 1]) return -1; while (u >= sum[i]) i++; return i; };
  return { at, to, wire, way };
}
/** One walk of T steps: how often it was at each node (times 0 … T−1) and how often it took each wire, there (x→y) and back. */
export function census(N, start, T, seed) {
  const W = walker(N), u = stream(seed), visits = new Float64Array(N.n), there = new Float64Array(N.edges.length), back = new Float64Array(N.edges.length); let x = start, last = -1;
  for (let t = 0; t < T; t++) { visits[x]++; const i = W.way(x, u()); if (i < 0) continue; const e = W.wire[i]; if (N.edges[e][0] === x) there[e]++; else back[e]++; last = e; x = W.to[i]; }
  return { visits, there, back, at: x, last };
}

/* ── three states ── */
/** Chain on a triangle without staying: p = [P(1,2), P(2,3), P(3,1)], the rest goes the other way round. */
export function triangle(p) {
  const P = [[0, p[0], 1 - p[0]], [1 - p[1], 0, p[1]], [p[2], 1 - p[2], 0]], A = [[1, 1, 1], [P[0][1], -1, P[2][1]], [P[0][2], P[1][2], -1]], pi = solveLin(A, [1, 0, 0]);
  const flow = [0, 1, 2].map((x) => { const y = (x + 1) % 3; return [pi[x] * P[x][y], pi[y] * P[y][x]]; }); // clockwise 1→2→3→1, and against it
  const turn = (p[0] * p[1] * p[2]) / ((1 - p[0]) * (1 - p[1]) * (1 - p[2]));
  return { P, pi, flow, turn, same: Math.abs(Math.log(turn)) < 1e-12 };
}
/** The third probability that makes the two products equal. */
export const closing = (p, q) => ((1 - p) * (1 - q)) / (p * q + (1 - p) * (1 - q));
/** Carry a conductance round the triangle: wire 1–2 gets 1, each next one follows from c(x, next) = c(before, x)·P(x, next)/P(x, before). */
export function carry(P, laps) { const out = [1]; for (let k = 1; k <= 3 * laps; k++) { const x = k % 3, b = (x + 2) % 3, y = (x + 1) % 3; out.push((out[k - 1] * P[x][y]) / P[x][b]); } return out; }

/* ── resistance ── */
/** Everything from one inverse, grounded at a node of the part that holds `from` (never a pseudo-inverse). R(x, y) is Infinity between parts. */
export function network(N, from = 0) {
  const { seen, edges, all, m } = partOf(N, from), ids = [], pos = new Int32Array(N.n).fill(-1); seen.forEach((s, x) => { if (s && x !== from) { pos[x] = ids.length; ids.push(x); } });
  const k = ids.length, A = Array.from({ length: k }, () => new Float64Array(k)); for (const [x, y, g] of edges) { if (x === y) continue; const i = pos[x], j = pos[y]; if (i >= 0) A[i][i] += g; if (j >= 0) A[j][j] += g; if (i >= 0 && j >= 0) { A[i][j] -= g; A[j][i] -= g; } }
  // Gauss–Jordan in place; the matrix is symmetric and positive definite, so no pivoting is needed
  for (let p = 0; p < k; p++) { const r = A[p], d = 1 / r[p]; r[p] = 1; for (let j = 0; j < k; j++) r[j] *= d; for (let i = 0; i < k; i++) if (i !== p) { const f = A[i][p]; if (f) { const s = A[i]; s[p] = 0; for (let j = 0; j < k; j++) s[j] -= f * r[j]; } } }
  const G = (x, y) => (pos[x] < 0 || pos[y] < 0 ? 0 : A[pos[x]][pos[y]]), c = totals({ n: N.n, edges }).c;
  const R = (x, y) => (x === y ? 0 : seen[x] && seen[y] ? G(x, x) + G(y, y) - 2 * G(x, y) : Infinity);
  /** Voltage at x when a unit current enters at a and leaves at z, with z at 0. */
  const V = (a, z, x) => G(x, a) - G(x, z) - G(z, a) + G(z, z);
  /** Mean number of steps from a to z: half the sum of c(x)·[R(a,z) + R(z,x) − R(x,a)]. */
  const hit = (a, z) => { if (a === z) return 0; const r = R(a, z); let s = 0; for (let x = 0; x < N.n; x++) if (seen[x]) s += c[x] * (r + R(z, x) - R(x, a)); return s / 2; };
  return { seen, edges, all, m, c, R, V, hit, commute: (a, z) => all * R(a, z), escape: (a, z) => 1 / (c[a] * R(a, z)) };
}
/** Resistance between a and z after a wire of conductance g is added between x and y (both in the same part): the rank-one formula. */
export function withWire(S, a, z, x, y, g) { const d = S.V(a, z, x) - S.V(a, z, y); return S.R(a, z) - (g * d * d) / (1 + g * S.R(x, y)); }

/** `count` tries from a until z: number of visits to a in each (the one at time 0 included). */
export function visitsBefore(N, a, z, count, seed) { const W = walker(N), u = stream(seed), out = new Int32Array(count); for (let k = 0; k < count; k++) { let x = a, v = 1; for (;;) { x = W.to[W.way(x, u())]; if (x === z) break; if (x === a) v++; } out[k] = v; } return out; }
/** `count` round trips a → b → a, one after the other: steps there and steps back. */
export function trips(N, a, b, count, seed, out = { there: [], back: [] }) { const W = walker(N), u = stream(seed); let x = a; const leg = (to) => { let t = 0; while (x !== to) { x = W.to[W.way(x, u())]; t++; } return t; }; for (let k = 0; k < count; k++) { out.there.push(leg(b)); out.back.push(leg(a)); } return out; }
/** Mean and standard error of the mean. */
export function meanOf(xs) { const n = xs.length; let m = 0; for (const x of xs) m += x / n; let s = 0; for (const x of xs) s += (x - m) ** 2; return { mean: m, error: Math.sqrt(s / Math.max(1, n - 1) / n) }; }
/** Fewest wires from `from` to every node (Infinity if cut off). */
export function hops({ n, edges }, from) { const d = Array(n).fill(Infinity), q = [from], nb = Array.from({ length: n }, () => []); edges.forEach(([x, y, g]) => { if (g > 0) { nb[x].push(y); nb[y].push(x); } }); d[from] = 0; for (const x of q) for (const y of nb[x]) if (d[y] === Infinity) { d[y] = d[x] + 1; q.push(y); } return d; }

/* ── 8.2: a round plate cut into squares ── */
export const PATCH = { x: -0.4, y: -0.1, r: 0.4 };
/** Lattice points (i/n, j/n) less than 1 − 1/(2n) from the centre; the first point beyond catches the walk, so on average it stops close to the unit circle. Wires with both ends in the patch have conductance k, all others 1. */
export function plate(n, k = 1) {
  const id = new Map(), at = [], key = (i, j) => (j + 2 * n) * 4 * n + i + 2 * n, inside = (i, j) => i * i + j * j < (n - 0.5) ** 2, soft = (i, j) => (i / n - PATCH.x) ** 2 + (j / n - PATCH.y) ** 2 < PATCH.r ** 2;
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (inside(i, j)) { id.set(key(i, j), at.length); at.push([i, j]); }
  const N = at.length, rim = [], rimId = new Map(), to = new Int32Array(4 * N), g = new Float64Array(4 * N), sum = new Float64Array(4 * N); // to ≥ 0: a node; −1 − r: rim point r
  at.forEach(([i, j], x) => { let all = 0; [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([a, b], q) => { const u = i + a, v = j + b, h = key(u, v); let y = id.get(h); if (y === undefined) { if (!rimId.has(h)) { rimId.set(h, rim.length); rim.push(Math.atan2(v, u)); } y = -1 - rimId.get(h); } to[4 * x + q] = y; g[4 * x + q] = y >= 0 && soft(i, j) && soft(u, v) ? k : 1; all += g[4 * x + q]; }); let s = 0; for (let q = 0; q < 4; q++) { s += g[4 * x + q] / all; sum[4 * x + q] = q === 3 ? 1 : s; } });
  // banded Cholesky factor of the matrix of the inner nodes
  let w = 0; for (let e = 0; e < 4 * N; e++) if (to[e] >= 0) w = Math.max(w, Math.abs((e >> 2) - to[e])); const B = w + 1, L = new Float64Array(N * B); // L[x·B + (y − x + w)]
  for (let x = 0; x < N; x++) { let d = 0; for (let q = 0; q < 4; q++) { const y = to[4 * x + q]; d += g[4 * x + q]; if (y >= 0 && y < x) L[x * B + y - x + w] -= g[4 * x + q]; } L[x * B + w] = d; }
  for (let x = 0; x < N; x++) { const X = x * B + w - x; for (let y = Math.max(0, x - w); y <= x; y++) { const Y = y * B + w - y; let s = L[X + y]; for (let z = Math.max(0, x - w); z < y; z++) s -= L[X + z] * L[Y + z]; L[X + y] = y === x ? Math.sqrt(s) : s / L[Y + y]; } }
  return { n, N, at, rim, to, g, sum, L, B, w, node: (x, y) => id.get(key(Math.round(x * n), Math.round(y * n))) };
}
/** Is the direction θ on the live arc of `wide` radians centred on 90°? One end belongs to it, the other does not. */
export const onArc = (theta, wide) => { const t = theta - Math.PI / 2 + wide / 2 + 1e-9, full = 2 * Math.PI; return t - full * Math.floor(t / full) < wide; };
/** Voltages at the inner nodes: 1 V on the live arc, 0 V on the rest of the rim. */
export function voltages(p, wide) {
  const { N, to, g, L, w, B } = p, live = p.rim.map((t) => onArc(t, wide)), h = new Float64Array(N); for (let e = 0; e < 4 * N; e++) if (to[e] < 0 && live[-1 - to[e]]) h[e >> 2] += g[e];
  for (let x = 0; x < N; x++) { let s = h[x]; const X = x * B + w - x; for (let y = Math.max(0, x - w); y < x; y++) s -= L[X + y] * h[y]; h[x] = s / L[X + x]; }
  for (let x = N - 1; x >= 0; x--) { const X = x * B + w - x, v = h[x] / L[X + x]; h[x] = v; for (let y = Math.max(0, x - w); y < x; y++) h[y] -= L[X + y] * v; }
  return h;
}
/** Walk number `i` from a node to the rim: the rim point it ends on; the places passed go into `path` if one is given. */
export function toRim(p, start, seed, i, path) { const u = stream(seed * 100003 + i), { to, sum } = p; let x = start; if (path) path.push(p.at[x]); for (;;) { const z = u(); let e = 4 * x; while (z >= sum[e]) e++; const y = to[e]; if (y < 0) { if (path) { const [a, b] = p.at[x], q = e - 4 * x; path.push([a + [1, 0, -1, 0][q], b + [0, 1, 0, -1][q]]); } return -1 - y; } x = y; if (path) path.push(p.at[x]); } }
/** Chance that Brownian motion from (x, y) leaves the unit disc through the arc: (angle under which the arc is seen)/π − (its length)/(2π). */
export function brownian(x, y, wide) { if (wide >= 2 * Math.PI - 1e-12) return 1; const a = Math.PI / 2 - wide / 2, b = Math.PI / 2 + wide / 2, A = Math.atan2(Math.sin(a) - y, Math.cos(a) - x), C = Math.atan2(Math.sin(b) - y, Math.cos(b) - x), seen = C - A - 2 * Math.PI * Math.floor((C - A) / (2 * Math.PI)); return seen / Math.PI - wide / (2 * Math.PI); }

/* ── 8.2: a half-line with a drift ── */
/** Chance to reach 0 before N from x, with probability p of a step to the right: the voltage with 1 V at 0 and 0 V at N. */
export function lineVolt(p, N, x) { const r = (1 - p) / p; if (Math.abs(r - 1) < 1e-12) return 1 - x / N; if (r < 1) return (r ** x - r ** N) / (1 - r ** N); const s = 1 / r; return (1 - s ** (N - x)) / (1 - s ** N); }
/** Chance ever to reach 0 on the endless line. */
export const lineEver = (p, x) => (p <= 0.5 ? 1 : ((1 - p) / p) ** x);
/** Share of `count` walks from x that reach 0 before N. */
export function lineRuns(p, N, x, count, seed) { const u = stream(seed); let hits = 0; for (let k = 0; k < count; k++) { let y = x; while (y > 0 && y < N) y += u() < p ? 1 : -1; if (y === 0) hits++; } return hits / count; }

/* ── networks with names ── */
const unit = (list) => list.map(([a, b]) => [a, b, 1]);
export const SMALL = {
  square: { name: 'square', n: 4, at: [[-1, 1], [1, 1], [1, -1], [-1, -1]], edges: unit([[0, 1], [1, 2], [2, 3], [3, 0]]) },
  grid: { name: '3 × 4 grid', n: 12, at: Array.from({ length: 12 }, (_, i) => [(i % 4) - 1.5, 1 - Math.floor(i / 4)]), edges: unit(Array.from({ length: 12 }, (_, i) => [i % 4 < 3 && [i, i + 1], i < 8 && [i, i + 4]].filter(Boolean)).flat()) },
  towns: { name: 'two towns, one road', n: 8, at: [[-1.75, 0.85], [-2, -0.75], [-0.65, -0.95], [-0.5, 0.45], [0.5, -0.45], [0.65, 0.95], [2, 0.75], [1.75, -0.85]], edges: unit([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3], [3, 4], [4, 5], [4, 6], [4, 7], [5, 6], [5, 7], [6, 7]]) },
};
/** Wire sets on nine dots, numbered 0 … 8 row by row. */
export const NINE = { square: [[0, 1], [1, 4], [3, 4], [0, 3]], star: [[4, 3], [4, 1], [4, 5]], path: [[0, 1], [1, 2]], grid: [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((i) => [i % 3 < 2 && [i, i + 1], i < 6 && [i, i + 3]].filter(Boolean)) };
export const nine = (wires) => ({ n: 9, edges: unit(wires) });
/** All wires that could be added to the part that holds a, with the round trip a–b after each, shortest first. */
export function choices(wires, a, b) { const N = nine(wires), S = network(N, a), now = S.commute(a, b), has = new Set(wires.map(([x, y]) => 9 * Math.min(x, y) + Math.max(x, y))), out = []; for (let x = 0; x < 9; x++) for (let y = x + 1; y < 9; y++) if (!has.has(9 * x + y) && (S.seen[x] || S.seen[y])) { const T = network(nine([...wires, [x, y]]), a); out.push({ x, y, time: T.commute(a, b), R: T.R(a, b), all: T.all }); } return { now, R: S.R(a, b), all: S.all, list: out.sort((p, q) => p.time - q.time || p.x - q.x || p.y - q.y) }; }
