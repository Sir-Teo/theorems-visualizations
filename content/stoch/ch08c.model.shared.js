// Models for STOCH 8.9 (hitting times on trees), 8.10 (cover times and Matthews' bounds) and 8.11 (Wilson's algorithm).
// A graph is { n, edges: [[a, b], …], at: [[x, y], …], c?: conductances }. No loops, no parallel edges.
import { rng } from './ch07c.model.shared.js';
export { rng };

/** Neighbour lists: for every vertex the pairs [neighbour, edge number]. */
export function neighbours(G) { const nb = Array.from({ length: G.n }, () => []); G.edges.forEach(([a, b], e) => { nb[a].push([b, e]); nb[b].push([a, e]); }); return nb; }
/** Gauss–Jordan inverse of a square matrix with partial pivoting (rows are typed arrays; the input is not changed). */
export function inverse(A) {
  const n = A.length, w = 2 * n, M = A.map((r, i) => { const x = new Float64Array(w); x.set(r); x[n + i] = 1; return x; });
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]]; const top = M[c], d = 1 / top[c]; for (let k = c; k < w; k++) top[k] *= d;
    for (let r = 0; r < n; r++) { if (r === c) continue; const row = M[r], f = row[c]; if (f) for (let k = c; k < w; k++) row[k] -= f * top[k]; }
  }
  return M.map((r) => r.slice(n));
}
/** Solve A x = b by elimination. */
export function solve(A, b) { const n = A.length, M = A.map((r, i) => { const x = new Float64Array(n + 1); x.set(r); x[n] = b[i]; return x; }); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } } const x = new Float64Array(n); for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; } return x; }
/** Inverse of the Laplacian with row and column `root` left out (a grounded inverse), with zeros put back in for the root. */
export function grounded(G, root = 0) {
  const keep = Array.from({ length: G.n }, (_, i) => i).filter((i) => i !== root), pos = new Map(keep.map((v, i) => [v, i])), L = keep.map(() => new Float64Array(keep.length));
  G.edges.forEach(([a, b], e) => { const c = G.c ? G.c[e] : 1, i = pos.get(a), j = pos.get(b); if (i !== undefined) L[i][i] += c; if (j !== undefined) L[j][j] += c; if (i !== undefined && j !== undefined) { L[i][j] -= c; L[j][i] -= c; } });
  const inv = inverse(L), out = Array.from({ length: G.n }, () => new Float64Array(G.n)); keep.forEach((v, i) => keep.forEach((w, j) => { out[v][w] = inv[i][j]; })); return out;
}
/** Effective resistance from a grounded inverse. */
export const resistance = (K, a, b) => K[a][a] + K[b][b] - K[a][b] - K[b][a];

/* ── 8.9: crossing times ── */
export const TREES = {
  mixed: { name: 'a mixed tree', n: 15, at: [[2.2, 3], [4.2, 3], [6.2, 3], [8.2, 3], [0.5, 1.4], [0.5, 4.6], [2.4, 5.4], [4.3, 5.1], [6.3, 5.6], [4.2, 1], [2.2, 0.6], [6.2, 0.9], [8.2, 0.6], [9.6, 4.8], [9.6, 1.6]], edges: [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [1, 7], [7, 8], [1, 9], [9, 10], [2, 11], [11, 12], [3, 13], [3, 14]], first: 1, loop: [8, 13] },
  path: { name: 'a path', n: 10, at: Array.from({ length: 10 }, (_, i) => [0.5 + i, i % 2 ? 4.4 : 1.6]), edges: Array.from({ length: 9 }, (_, i) => [i, i + 1]), first: 5, loop: [0, 2] },
  star: { name: 'a star', n: 10, at: [[5, 3], ...Array.from({ length: 9 }, (_, i) => { const a = (2 * Math.PI * i) / 9 + 0.35; return [5 + 4.2 * Math.cos(a), 3 + 2.5 * Math.sin(a)]; })], edges: Array.from({ length: 9 }, (_, i) => [0, i + 1]), first: 0, loop: [1, 2] },
  binary: { name: 'a binary tree', n: 15, at: Array.from({ length: 15 }, (_, i) => { const d = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** d; return [[0.6, 3.2, 6, 9.4][d], 6 - (6 * (k + 0.5)) / 2 ** d]; }), edges: Array.from({ length: 14 }, (_, i) => [(i) >> 1, i + 1]), first: 0, loop: [7, 8] },
};
/** What lies behind v once the edge e = vx is taken away: { bridge, verts, edges }. If x can still be reached, e is no bridge. */
export function behind(G, nb, v, x, e) {
  const seen = new Uint8Array(G.n), stack = [v], verts = []; seen[v] = 1;
  while (stack.length) { const a = stack.pop(); verts.push(a); for (const [b, k] of nb[a]) if (k !== e && !seen[b]) { seen[b] = 1; stack.push(b); } }
  const edges = []; G.edges.forEach(([a, b], k) => { if (k !== e && seen[a] && seen[b]) edges.push(k); }); return { bridge: !seen[x], verts, edges };
}
/** Exact mean number of steps from v to x and, for every edge, the mean number of times it is used on the way (both ways together). */
export function crossing(G, nb, v, x) {
  const keep = Array.from({ length: G.n }, (_, i) => i).filter((i) => i !== x), pos = new Map(keep.map((a, i) => [a, i])), A = keep.map((a) => { const r = new Float64Array(keep.length); r[pos.get(a)] = 1; for (const [b] of nb[a]) if (b !== x) r[pos.get(b)] -= 1 / nb[a].length; return r; });
  const T = A.map((r, i) => A.map((q) => q[i])), b = new Float64Array(keep.length); b[pos.get(v)] = 1; const visits = solve(T, b), use = new Float64Array(G.edges.length); // mean number of visits to every vertex before x
  keep.forEach((a, i) => { for (const [, e] of nb[a]) use[e] += visits[i] / nb[a].length; }); return { mean: visits.reduce((s, z) => s + z, 0), use };
}
/** N walks from v until x: mean, standard error, uses of every edge (mean), and how many walks took 2^j … 2^(j+1) − 1 steps. */
export function crossRuns(G, nb, v, x, N, seed) {
  const R = rng(seed), use = new Float64Array(G.edges.length), bins = new Float64Array(24), W = Math.max(...nb.map((l) => l.length)), deg = Int32Array.from(nb, (l) => l.length), to = new Int32Array(G.n * W), by = new Int32Array(G.n * W); let s = 0, q = 0, least = 0;
  nb.forEach((l, a) => l.forEach(([b, e], k) => { to[a * W + k] = b; by[a * W + k] = e; }));
  for (let i = 0; i < N; i++) { let a = v, t = 0; while (a !== x) { const k = a * W + ((R() * deg[a]) | 0); use[by[k]]++; a = to[k]; t++; } s += t; q += t * t; if (t === 1) least++; bins[31 - Math.clz32(t)]++; }
  const mean = s / N; return { mean, se: N > 1 ? Math.sqrt(Math.max(0, q / N - mean * mean) / (N - 1)) : NaN, use: use.map((z) => z / N), bins: bins.map((z) => z / N), least: least / N, N };
}
/** N walks along a path of bridges, verts[0] to verts[K], cut into sections: at(i, j) gives mean and standard error of the steps from the first visit to verts[i] until the first visit to verts[j]. */
export function legRuns(nb, verts, N, seed) {
  const R = rng(seed), K = verts.length - 1, when = new Float64Array(N * (K + 1)); for (let i = 0; i < N; i++) { let a = verts[0], t = 0; for (let j = 1; j <= K; j++) { while (a !== verts[j]) { const l = nb[a]; a = l[(R() * l.length) | 0][0]; t++; } when[i * (K + 1) + j] = t; } }
  return { at(i, j) { let s = 0, q = 0; for (let w = 0; w < N; w++) { const d = when[w * (K + 1) + j] - when[w * (K + 1) + i]; s += d; q += d * d; } const mean = s / N; return { mean, se: Math.sqrt(Math.max(0, q / N - mean * mean) / (N - 1)) }; } };
}
/** The exact law of the crossing time in the same bins 2^j … 2^(j+1) − 1, j < J. */
export function crossLaw(G, nb, v, x, J = 9) { let p = new Float64Array(G.n); p[v] = 1; const out = new Float64Array(J); for (let t = 1; t < 2 ** J; t++) { const q = new Float64Array(G.n); for (let a = 0; a < G.n; a++) if (p[a]) { const w = p[a] / nb[a].length; for (const [b] of nb[a]) q[b] += w; } out[31 - Math.clz32(t)] += q[x]; q[x] = 0; p = q; } return out; }
/** Steps on the way in from the end of a line (k sections) and on the way out, in a network with E sections. */
export const inward = (k) => k * k;
export const outward = (k, E) => 2 * E * k - k * k;

/* ── 8.10: cover times ── */
const complete = (n) => { const e = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) e.push([a, b]); return e; };
const around = (n, x = 0, y = 0, r = 1, t0 = Math.PI / 2) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(t0 - (2 * Math.PI * i) / n), y + r * Math.sin(t0 - (2 * Math.PI * i) / n)]);
const chain = (n) => Array.from({ length: n - 1 }, (_, i) => [i, i + 1]);
export function lattice(w, h) { const at = [], edges = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { at.push([w > 1 ? (2 * i) / (w - 1) - 1 : 0, (2 * j) / (w - 1) - (h - 1) / (w - 1)]); if (i) edges.push([j * w + i - 1, j * w + i]); if (j) edges.push([(j - 1) * w + i, j * w + i]); } return { n: w * h, at, edges }; }
export const COVERS = [
  { key: 'k8', name: 'all joined, 8', n: 8, at: around(8), edges: complete(8) },
  { key: 'star', name: 'star, 8', n: 8, at: [[0, 0], ...around(7)], edges: Array.from({ length: 7 }, (_, i) => [0, i + 1]) },
  { key: 'g3', name: 'grid 3 × 3', ...lattice(3, 3) },
  { key: 'g34', name: 'grid 4 × 3', ...lattice(4, 3) },
  { key: 'ring', name: 'ring, 8', n: 8, at: around(8), edges: [...chain(8), [7, 0]] },
  { key: 'path', name: 'path, 8', n: 8, at: Array.from({ length: 8 }, (_, i) => [(2 * i) / 7 - 1, i % 2 ? 0.7 : -0.7]), edges: chain(8) },
  { key: 'tail', name: 'five joined, tail', n: 10, at: [...around(5, -0.62, 0, 0.42, Math.PI)], edges: [...complete(5), [0, 5], [5, 6], [6, 7], [7, 8], [8, 9]] },
  { key: 'one', name: 'one-way ring, 8', n: 8, at: around(8), edges: [...chain(8), [7, 0]], oneWay: true },
];
{ const t = COVERS.find((g) => g.key === 'tail'); t.at = [...around(5, -0.55, 0, 0.45, 0), ...Array.from({ length: 5 }, (_, i) => [0.12 + 0.22 * i, i % 2 ? -0.5 : 0.5])]; t.start = 1; }
/** Transition matrix of the simple walk (or of the one-way ring). */
export function matrixOf(G) { const P = Array.from({ length: G.n }, () => new Float64Array(G.n)); G.edges.forEach(([a, b]) => { P[a][b] = 1; if (!G.oneWay) P[b][a] = 1; }); P.forEach((r) => { const s = r.reduce((x, y) => x + y, 0); for (let i = 0; i < r.length; i++) r[i] /= s; }); return P; }
/** Exact mean cover time from every start: solve for the pairs (set seen, place), the largest sets first. */
export function coverTimes(P) {
  const n = P.length, full = (1 << n) - 1, E = new Array(full + 1); E[full] = new Float64Array(n);
  for (let S = full - 1; S > 0; S--) { const v = []; for (let i = 0; i < n; i++) if (S >> i & 1) v.push(i); const A = v.map((a, i) => { const r = new Float64Array(v.length); v.forEach((b, j) => { r[j] = -P[a][b]; }); r[i] += 1; return r; }), b = v.map((a) => { let s = 1; for (let w = 0; w < n; w++) if (P[a][w] && !(S >> w & 1)) s += P[a][w] * E[S | 1 << w][w]; return s; }), x = solve(A, b), out = new Float64Array(n); v.forEach((a, i) => { out[a] = x[i]; }); E[S] = out; }
  return Array.from({ length: n }, (_, i) => E[1 << i][i]);
}
/** Mean time to reach the set B (a bit mask) from every state. */
export function reachSet(P, B) { const n = P.length, v = []; for (let i = 0; i < n; i++) if (!(B >> i & 1)) v.push(i); const x = solve(v.map((a, i) => { const r = new Float64Array(v.length); v.forEach((b, j) => { r[j] = -P[a][b]; }); r[i] += 1; return r; }), v.map(() => 1)), out = new Float64Array(n); v.forEach((a, i) => { out[a] = x[i]; }); return out; }
/** H[a][b]: mean number of steps from a to b. */
export function hitting(P) { const n = P.length, H = P.map(() => new Float64Array(n)); for (let b = 0; b < n; b++) reachSet(P, 1 << b).forEach((t, a) => { H[a][b] = t; }); return H; }
export const harmonic = (n) => { let s = 0; for (let k = n; k > 0; k--) s += 1 / k; return s; };
/** Largest, smallest and plain average mean hitting time between different states; Matthews' upper bound and the best lower bound over all sets. */
export function matthews(H) {
  const n = H.length; let most = 0, least = Infinity, sum = 0; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) { most = Math.max(most, H[a][b]); least = Math.min(least, H[a][b]); sum += H[a][b]; }
  const mean = sum / (n * (n - 1)); let low = 0, set = 0, inside = 0;
  for (let S = 1; S < 1 << n; S++) { const v = []; for (let i = 0; i < n; i++) if (S >> i & 1) v.push(i); if (v.length < 2) continue; let m = Infinity; for (const a of v) for (const b of v) if (a !== b && H[a][b] < m) m = H[a][b]; const z = m * harmonic(v.length - 1); if (z > low + 1e-9) { low = z; set = S; inside = m; } }
  return { most, least, mean, up: most * harmonic(n - 1), low, set, inside, wrong: mean * harmonic(n - 1) };
}
/** Exact mean of the extra time when a random k-th state is added to the list, k = 1 … n − 1, from start x (inclusion and exclusion over the first arrivals). */
export function extraTimes(P, x) {
  const n = P.length, others = []; for (let i = 0; i < n; i++) if (i !== x) others.push(i); const m = others.length, sum = new Float64Array(m + 1), cnt = new Float64Array(m + 1);
  for (let S = 1; S < 1 << m; S++) { let B = 0, k = 0; for (let i = 0; i < m; i++) if (S >> i & 1) { B |= 1 << others[i]; k++; } sum[k] += reachSet(P, B)[x]; cnt[k]++; }
  const T = [0]; for (let k = 1; k <= m; k++) { let s = 0, c = 1; for (let j = 1; j <= k; j++) { c = (c * (k - j + 1)) / j; s += (j % 2 ? 1 : -1) * c * (sum[j] / cnt[j]); } T.push(s); } return T.slice(1).map((t, i) => t - T[i]);
}
/** One walk from x until all states are seen: the step at which each state was first seen. */
export function coverWalk(next, n, x, R) { const first = new Int32Array(n).fill(-1); first[x] = 0; let left = n - 1, a = x, t = 0; while (left) { const l = next[a]; a = l[(R() * l.length) | 0]; t++; if (first[a] < 0) { first[a] = t; left--; } } return first; }
export const stepsOut = (G) => { const nb = Array.from({ length: G.n }, () => []); G.edges.forEach(([a, b]) => { nb[a].push(b); if (!G.oneWay) nb[b].push(a); }); return nb; };
export function shuffled(list, R) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** N walks with a fresh random list each: mean cover time with standard error, mean extra time for the k-th on the list, share of runs in which it had extra time at all. */
export function coverRuns(next, n, x, N, seed) {
  const R = rng(seed), others = Array.from({ length: n }, (_, i) => i).filter((i) => i !== x), extra = new Float64Array(n - 1), square = new Float64Array(n - 1), late = new Float64Array(n - 1); let s = 0, q = 0;
  for (let i = 0; i < N; i++) { const f = coverWalk(next, n, x, R), o = shuffled(others, R); let T = 0; o.forEach((v, k) => { if (f[v] > T) { const d = f[v] - T; extra[k] += d; square[k] += d * d; late[k]++; T = f[v]; } }); s += T; q += T * T; }
  const mean = s / N, err = (a, b) => Math.sqrt(Math.max(0, b / N - (a / N) ** 2) / (N - 1)); return { mean, se: err(s, q), extra: extra.map((z) => z / N), extraSe: extra.map((z, k) => err(z, square[k])), late: late.map((z) => z / N), N };
}
/** One walk on the n × n square with opposite sides joined; the step at which each cell was first seen, and the cells in that order. */
export function torusWalk(n, seed) {
  const R = rng(seed), first = new Int32Array(n * n).fill(-1), order = new Int32Array(n * n); let x = n >> 1, y = n >> 1, t = 0, k = 1; first[y * n + x] = 0; order[0] = y * n + x;
  while (k < n * n) { const d = (R() * 4) | 0; if (d === 0) x = x + 1 === n ? 0 : x + 1; else if (d === 1) x = x ? x - 1 : n - 1; else if (d === 2) y = y + 1 === n ? 0 : y + 1; else y = y ? y - 1 : n - 1; t++; const c = y * n + x; if (first[c] < 0) { first[c] = t; order[k++] = c; } }
  return { first, order, steps: t, n };
}
/** Largest mean hitting time on that square: to the opposite cell, by the exact finite Fourier sum. */
export function torusHit(n) { const h = n >> 1, c = Float64Array.from({ length: n }, (_, i) => Math.cos((2 * Math.PI * i) / n)), z = (i) => (i * h) % n; let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i || j) s += (1 - c[(z(i) + z(j)) % n]) / (2 - c[i] - c[j]); return 2 * s; }
/** The yardstick n² (ln n)². */
export const yard = (n) => (n * Math.log(n)) ** 2;

/* ── 8.11: spanning trees ── */
/** Wilson's algorithm, one frame a step, on a square lattice with a pile of arrows at every vertex. Arrow number i of vertex v depends on (seed, v, i) only,
 *  so that two runs with different orders of starting points can use the very same arrows. */
export function arrowOf(seed, v, i, degree) { let t = (Math.imul(seed, 0x9E3779B1) ^ Math.imul(v + 1, 0x85EBCA6B) ^ Math.imul(i + 1, 0xC2B2AE35)) >>> 0; t = Math.imul(t ^ (t >>> 15), 0x2C1B3C6D); t = Math.imul(t ^ (t >>> 12), 0x297A2D39); t = (t ^ (t >>> 15)) >>> 0; return Math.floor((t / 4294967296) * degree); }
export function wilsonFilm(G, nb, root, order, seed) {
  const used = new Int32Array(G.n), inTree = new Uint8Array(G.n), parent = new Int32Array(G.n).fill(-1); inTree[root] = 1; const steps = [];
  for (const s of order) { if (inTree[s]) continue; let a = s; const path = [s], where = new Map([[s, 0]]); while (!inTree[a]) { const b = nb[a][arrowOf(seed, a, used[a], nb[a].length)][0], at = where.get(b); if (inTree[b]) { path.push(b); for (let i = 0; i + 1 < path.length; i++) { inTree[path[i]] = 1; parent[path[i]] = path[i + 1]; } steps.push({ from: a, to: b, join: path.slice() }); break; } if (at !== undefined) { const loop = path.slice(at); loop.forEach((v) => used[v]++); path.slice(at + 1).forEach((v) => where.delete(v)); path.length = at + 1; steps.push({ from: a, to: b, loop }); } else { where.set(b, path.length); path.push(b); steps.push({ from: a, to: b }); } a = b; } }
  return { steps, parent, used, order };
}
/** The state after k steps of a film: tree (parents), present path, loop closed by the last step, arrows thrown away at every vertex. */
export function filmAt(film, n, root, k) {
  const parent = new Int32Array(n).fill(-1), used = new Int32Array(n); let path = [], last = null, loops = 0;
  for (let i = 0; i < k; i++) { const s = film.steps[i]; if (!path.length) path = [s.from]; if (s.join) { for (let j = 0; j + 1 < s.join.length; j++) parent[s.join[j]] = s.join[j + 1]; path = []; } else if (s.loop) { s.loop.forEach((v) => used[v]++); path.length = path.indexOf(s.to) + 1; loops++; } else path.push(s.to); last = s; }
  return { parent, used, path, last, loops };
}
/** Mean number of steps of Wilson's algorithm with this root: sum over v of c(v) R(v, root). */
export function wilsonCost(G, root, K = grounded(G, root)) { const w = new Float64Array(G.n); G.edges.forEach(([a, b], e) => { const c = G.c ? G.c[e] : 1; w[a] += c; w[b] += c; }); let s = 0; for (let v = 0; v < G.n; v++) s += w[v] * K[v][v]; return s; }

const square = (r) => [[-r, -r], [-r, r], [r, r], [r, -r]];
export const SMALL = {
  k4: { name: '4 vertices, all joined', n: 4, at: square(1), edges: [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]] },
  chord: { name: 'square with a diagonal', n: 4, at: square(1), edges: [[0, 1], [1, 2], [2, 3], [0, 3], [0, 2]] },
  grid: { name: 'grid 3 × 3', ...lattice(3, 3) },
};
/** All spanning trees as bit masks over the edges, in increasing order. */
export function allTrees(G) {
  const m = G.edges.length, out = []; const go = (e, mask, lab, k) => { if (k === G.n - 1) { out.push(mask); return; } if (e === m || m - e < G.n - 1 - k) return; const [a, b] = G.edges[e]; if (lab[a] !== lab[b]) { const from = lab[a], to = lab[b]; go(e + 1, mask | 1 << e, lab.map((l) => (l === from ? to : l)), k + 1); } go(e + 1, mask, lab, k); };
  go(0, 0, Array.from({ length: G.n }, (_, i) => i), 0); return out.sort((a, b) => a - b);
}
const labels = (G, mask) => { let lab = Array.from({ length: G.n }, (_, i) => i); G.edges.forEach(([a, b], e) => { if (mask >> e & 1) { const p = lab[a], q = lab[b]; lab = lab.map((l) => (l === p ? q : l)); } }); return lab; };
/** Exact chances of the trees when edges are added one by one, each time uniformly among those `allowed`; Map from tree to chance. */
function addingLaw(G, allowed) { let now = new Map([[0, 1]]); for (let k = 1; k < G.n; k++) { const next = new Map(); for (const [mask, p] of now) { const ok = allowed(mask); for (const e of ok) next.set(mask | 1 << e, (next.get(mask | 1 << e) ?? 0) + p / ok.length); } now = next; } return now; }
/** Edges in random order, skipping those that would close a loop. */
export const shuffleLaw = (G) => addingLaw(G, (mask) => { const lab = labels(G, mask); return G.edges.map((_, e) => e).filter((e) => lab[G.edges[e][0]] !== lab[G.edges[e][1]]); });
/** Growing from vertex 0: each time a random edge that leads out of the tree. */
export const growLaw = (G) => addingLaw(G, (mask) => { const lab = labels(G, mask); return G.edges.map((_, e) => e).filter((e) => (lab[G.edges[e][0]] === lab[0]) !== (lab[G.edges[e][1]] === lab[0])); });
/** One tree by each method; every sampler returns [mask, steps]. Order and root are fixed: they do not matter for the first two. */
export function sampler(G, method, R) {
  const nb = neighbours(G), n = G.n, m = G.edges.length, next = new Int32Array(n), via = new Int32Array(n), seen = new Uint8Array(n), list = Int32Array.from({ length: m }, (_, i) => i), lab = new Int32Array(n), deg = Int32Array.from(nb, (l) => l.length), to = new Int32Array(n * 8), by = new Int32Array(n * 8);
  nb.forEach((l, a) => l.forEach(([b, e], k) => { to[8 * a + k] = b; by[8 * a + k] = e; }));
  if (method === 'wilson') return () => { let mask = 0, t = 0; seen.fill(0); seen[0] = 1; for (let s = 1; s < n; s++) { let a = s; while (!seen[a]) { const k = 8 * a + ((R() * deg[a]) | 0); via[a] = by[k]; a = next[a] = to[k]; t++; } a = s; while (!seen[a]) { seen[a] = 1; mask |= 1 << via[a]; a = next[a]; } } return [mask, t]; };
  if (method === 'first') return () => { let mask = 0, t = 0, left = n - 1, a = 0; seen.fill(0); seen[0] = 1; while (left) { const k = 8 * a + ((R() * deg[a]) | 0); t++; a = to[k]; if (!seen[a]) { seen[a] = 1; mask |= 1 << by[k]; left--; } } return [mask, t]; };
  if (method === 'shuffle') return () => { for (let i = 0; i < n; i++) lab[i] = i; let mask = 0, got = 0; for (let i = 0; got < n - 1; i++) { const j = i + ((R() * (m - i)) | 0), e = list[j]; list[j] = list[i]; list[i] = e; const p = lab[G.edges[e][0]], q = lab[G.edges[e][1]]; if (p !== q) { mask |= 1 << e; got++; for (let v = 0; v < n; v++) if (lab[v] === p) lab[v] = q; } } return [mask, 0]; };
  return () => { seen.fill(0); seen[0] = 1; let mask = 0; for (let k = 1; k < n; k++) { let c = 0; for (let e = 0; e < m; e++) if (seen[G.edges[e][0]] !== seen[G.edges[e][1]]) list[c++] = e; const e = list[(R() * c) | 0]; mask |= 1 << e; seen[G.edges[e][0]] = seen[G.edges[e][1]] = 1; } for (let e = 0; e < m; e++) list[e] = e; return [mask, 0]; };
}
/** Counts how often each tree of the list comes up. at(N) gives the counts after N draws; the draws go on where they stopped, and a state is kept every 500. */
export function counter(G, trees, method, seed) {
  const go = sampler(G, method, rng(seed)), at = new Map(trees.map((t, i) => [t, i])), now = new Int32Array(trees.length), kept = [[now.slice(), 0]], log = []; let steps = 0;
  return { at(N) { while (log.length < N) { const [mask, t] = go(), i = at.get(mask); now[i]++; steps += t; log.push([i, t]); if (log.length % 500 === 0) kept.push([now.slice(), steps]); } const k = Math.floor(N / 500), counts = Float64Array.from(kept[k][0]); let s = kept[k][1]; for (let j = 500 * k; j < N; j++) { counts[log[j][0]]++; s += log[j][1]; } return { counts, steps: s / N, N }; } };
}
export const tally = (G, trees, method, N, seed) => counter(G, trees, method, seed).at(N);
export const chiSquare = (counts, N) => { const e = N / counts.length; return counts.reduce((s, c) => s + (c - e) ** 2 / e, 0); };
/** Half the width of the range drawn around a fair share of 1: two standard errors of a count in N draws from n equal trees. */
export const band = (N, n) => 2 * Math.sqrt((n / N) * (1 - 1 / n));
/** The exact chance that such a count leaves the range (binomial law, summed outwards from its middle). */
export function leaves(N, n) { const b = band(N, n), q = 1 / (n - 1), m = Math.floor(N / n), out = (k) => Math.abs((k * n) / N - 1) > b; let all = 0, off = 0; const add = (k, w) => { all += w; if (out(k)) off += w; }; for (let k = m, w = 1; k <= N && w > 1e-15; k++) { add(k, w); w *= ((N - k) / (k + 1)) * q; } for (let k = m, w = 1; k > 0 && w > 1e-15; k--) { w *= k / ((N - k + 1) * q); add(k - 1, w); } return off / all; }
/** Wilson's algorithm on a network with conductances: how often each edge lies in the tree in N runs, and the last tree.
 *  With `sure` (a list of bridges) these edges are put into every tree at once, and the walks run on the rest: the law stays the same. */
export function wilsonShares(G, all, root, N, seed, sure = []) {
  const cut = new Set(sure), nb = cut.size ? all.map((l) => l.filter(([, e]) => !cut.has(e))) : all;
  const R = rng(seed), n = G.n, m = G.edges.length, hit = new Float64Array(m), next = new Int32Array(n), via = new Int32Array(n), seen = new Uint8Array(n), last = new Uint8Array(m); let steps = 0;
  const to = nb.map((l) => Int32Array.from(l, (z) => z[0])), by = nb.map((l) => Int32Array.from(l, (z) => z[1])), cum = nb.map((l) => { let s = 0; const c = l.map(([, e]) => (s += G.c ? G.c[e] : 1)); return Float64Array.from(c, (z) => z / s); });
  for (let i = 0; i < N; i++) { seen.fill(0); seen[root] = 1; if (i === N - 1) last.fill(0); for (let s = 0; s < n; s++) { let a = s; if (!nb[s].length) continue; while (!seen[a]) { const c = cum[a], u = R(); let k = 0; while (k < c.length - 1 && u >= c[k]) k++; next[a] = to[a][k]; via[a] = by[a][k]; a = to[a][k]; steps++; } a = s; while (!seen[a]) { seen[a] = 1; hit[via[a]]++; if (i === N - 1) last[via[a]] = 1; a = next[a]; } } }
  sure.forEach((e) => { hit[e] = N; last[e] = 1; }); return { share: hit.map((z) => z / N), last, steps: steps / N, N };
}
