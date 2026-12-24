// Models for STOCH 8.5 (cut-sets), 8.6 (planar lattice), 8.7 (flows in space) and 8.8 (trees). Pure functions, no drawing. Resistances in ohms for wires of 1 ohm unless a conductance is given.
/** Small seeded generator (mulberry32), the same on every machine; the same as in ch07b.model.shared.js, repeated here so that the tables of chapter 7 are not loaded. */
export const random = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Mixes two whole numbers into one seed. */
export const mix = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 13; return h >>> 0; };
export const harmonic = (n) => { let s = 0; for (let k = n; k >= 1; k--) s += 1 / k; return s; };

/** Solves the grounded network equations by a Cholesky factorisation that stays inside the envelope of the matrix. wires: flat list i, j, c between unknown nodes; ground[i]: conductance to the earth; every node must be joined to the earth. */
export function grounded(N, wires, ground, current) {
  const first = Int32Array.from({ length: N }, (_, i) => i); for (let e = 0; e < wires.length; e += 3) { const i = Math.max(wires[e], wires[e + 1]), j = Math.min(wires[e], wires[e + 1]); if (j < first[i]) first[i] = j; }
  const at = new Int32Array(N + 1); for (let i = 0; i < N; i++) at[i + 1] = at[i] + i - first[i] + 1; const A = new Float64Array(at[N]), pos = (i, j) => at[i] + j - first[i];
  for (let i = 0; i < N; i++) A[pos(i, i)] = ground[i]; for (let e = 0; e < wires.length; e += 3) { const i = Math.max(wires[e], wires[e + 1]), j = Math.min(wires[e], wires[e + 1]), c = wires[e + 2]; A[pos(i, i)] += c; A[pos(j, j)] += c; A[pos(i, j)] -= c; }
  const x = Float64Array.from(current); for (let i = 0; i < N; i++) { const oi = at[i] - first[i]; for (let j = first[i]; j <= i; j++) { const oj = at[j] - first[j]; let s = A[oi + j]; for (let k = Math.max(first[i], first[j]); k < j; k++) s -= A[oi + k] * A[oj + k]; A[oi + j] = j < i ? s / A[oj + j] : Math.sqrt(s); } let s = x[i]; for (let k = first[i]; k < i; k++) s -= A[oi + k] * x[k]; x[i] = s / A[oi + i]; }
  for (let i = N - 1; i >= 0; i--) { x[i] /= A[at[i + 1] - 1]; for (let k = first[i]; k < i; k++) x[k] -= A[at[i] + k - first[i]] * x[i]; } return x;
}

/* ── 8.5 cut-sets ── */
/** An n × n grid of nodes, a in the lower left corner, z in the upper right. `route` marks the wires along the left side and the top, whose conductance the view can change (in the bridge: the upper left wire). */
export function gridNet(n) { const nodes = [], wires = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { nodes.push([x, y]); const i = y * n + x; if (x + 1 < n) wires.push({ from: i, to: i + 1, route: y === n - 1, level: x + y, square: Math.max(x + 1, y) === y ? 0 : x + 1 }); if (y + 1 < n) wires.push({ from: i, to: i + n, route: x === 0, level: x + y, square: Math.max(x, y + 1) === x ? 0 : y + 1 }); } return { nodes, wires, a: 0, z: n * n - 1, n }; }
export const NETS = {
  grid4: gridNet(4), grid3: gridNet(3),
  bridge: { nodes: [[0, 1], [1.5, 2], [1.5, 0], [3, 1]], wires: [{ from: 0, to: 1, route: true, level: 0, square: 1 }, { from: 0, to: 2, level: 0, square: 1 }, { from: 1, to: 2, level: -1, square: 0 }, { from: 1, to: 3, level: 1, square: 0 }, { from: 2, to: 3, level: 1, square: 0 }], a: 0, z: 3, n: 0 },
};
/** Resistance between a and z when wire e has conductance c[e]. */
export function resistance(net, c) { const at = net.nodes.map((_, i) => (i === net.z ? -1 : i < net.z ? i : i - 1)), N = net.nodes.length - 1, w = [], g = new Float64Array(N), b = new Float64Array(N); net.wires.forEach((e, k) => { const i = at[e.from], j = at[e.to]; if (i < 0) g[j] += c[k]; else if (j < 0) g[i] += c[k]; else w.push(i, j, c[k]); }); b[at[net.a]] = 1; return grounded(N, w, g, b)[at[net.a]]; }
/** A path from a to z that avoids all wires with blocked(k), as a list of nodes, or null if there is none. */
export function pathAround(net, blocked) { const from = new Map([[net.a, null]]), queue = [net.a]; for (const x of queue) { if (x === net.z) { const p = []; for (let y = x; y !== null; y = from.get(y)) p.push(y); return p.reverse(); } net.wires.forEach((e, k) => { if (blocked(k)) return; const y = e.from === x ? e.to : e.to === x ? e.from : -1; if (y >= 0 && !from.has(y)) { from.set(y, x); queue.push(y); } }); } return null; }
/** Every painted cut: its total conductance, the path that leaks through it (null for a real cut) and the resistance it proves. */
export function judge(net, paint, c, cuts = 6) { const list = []; for (let k = 1; k <= cuts; k++) { const own = paint.map((p, e) => (p === k ? e : -1)).filter((e) => e >= 0); if (!own.length) continue; const total = own.reduce((s, e) => s + c[e], 0), leak = pathAround(net, (e) => paint[e] === k); list.push({ k, size: own.length, total, leak, share: leak ? 0 : 1 / total }); } return { list, bound: list.reduce((s, x) => s + x.share, 0) }; }
/** The triangle: a direct wire of 1 ohm beside two wires of r1 and r2 ohms; the direct wire is split at the fraction s. */
export function triangle(r1, r2, s) { const both = (x, y) => 1 / (1 / x + 1 / y); return { R: both(1, r1 + r2), one: Math.max(both(1, r1), both(1, r2)), split: both(s, r1) + both(1 - s, r2), twice: both(1, r1) + both(1, r2), best: r1 / (r1 + r2) }; }
/** Corner to corner of the n × n grid. By symmetry the diagonal has half the voltage, so only the near half is solved; and the nodes i and d − i at distance d have the same voltage, so each such pair is one unknown and its wires count twice. energy[k]: energy of the unit current in the wires from distance k to k + 1. */
export function corner(n) {
  const at = [0]; for (let d = 0; d < n - 1; d++) at.push(at[d] + (d >> 1) + 1); const id = (d, i) => at[d] + Math.min(i, d - i), N = at[n - 1], w = [], g = new Float64Array(N), b = new Float64Array(N); b[0] = 1;
  const each = (d, f) => { for (let i = 0; 2 * i <= d; i++) for (const j of [i, i + 1]) f(i, j, 2 * i === d ? 1 : 2); }; for (let d = 0; d < n - 1; d++) each(d, (i, j, m) => { if (d + 1 < n - 1) w.push(id(d, i), id(d + 1, j), m); else g[id(d, i)] += m; });
  const v = grounded(N, w, g, b), V = (d, i) => (d === n - 1 ? 0 : v[id(d, i)]), half = []; for (let d = 0; d < n - 1; d++) { let s = 0; each(d, (i, j, m) => { s += m * (V(d, i) - V(d + 1, j)) ** 2; }); half.push(s); } return { R: 2 * v[0], energy: [...half, ...half.slice().reverse()] };
}
export const cornerSize = (n, k) => 2 * Math.min(k + 1, 2 * n - 2 - k); // wires from distance k to k + 1

/* ── 8.6 the square lattice ── */
/** Is a wire still there? Every wire has one fixed random number, so removing more keeps all earlier gaps. dir 0: to x + 1, dir 1: to y + 1. */
export const kept = (x, y, dir, removed, seed) => removed <= 0 || mix(mix(mix(seed, x + 500), y + 500), dir + 11) / 4294967296 >= removed;
/** The box |x|, |y| ≤ n with its edge joined to one earth: resistance from the centre, voltages for one ampere, wires in every cut. */
export function planeBox(n, removed = 0, seed = 1) {
  const L = 2 * n + 1, at = (x, y) => (y + n) * L + x + n, inside = (x, y) => Math.max(Math.abs(x), Math.abs(y)) < n, cuts = new Array(n).fill(0); for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) for (const dir of [0, 1]) { const p = x + 1 - dir, q = y + dir; if (p > n || q > n || !kept(x, y, dir, removed, seed)) continue; const k = Math.max(Math.abs(x), Math.abs(y)), m = Math.max(Math.abs(p), Math.abs(q)); if (k !== m) cuts[Math.min(k, m)]++; }
  const id = new Int32Array(L * L).fill(-1), list = [[0, 0]], seen = new Uint8Array(L * L); seen[at(0, 0)] = 1; let out = false; for (const [x, y] of list) for (const [p, q, ok] of [[x + 1, y, kept(x, y, 0, removed, seed)], [x - 1, y, kept(x - 1, y, 0, removed, seed)], [x, y + 1, kept(x, y, 1, removed, seed)], [x, y - 1, kept(x, y - 1, 1, removed, seed)]]) if (ok) { if (!inside(p, q)) out = true; else if (!seen[at(p, q)]) { seen[at(p, q)] = 1; list.push([p, q]); } }
  const volts = new Float64Array(L * L), bound = cuts.reduce((s, c) => s + 1 / c, 0); if (!out) { list.forEach(([x, y]) => { volts[at(x, y)] = NaN; }); return { n, R: Infinity, volts, cuts, bound, L }; }
  list.sort((p, q) => p[1] - q[1] || p[0] - q[0]); list.forEach(([x, y], i) => { id[at(x, y)] = i; }); const w = [], g = new Float64Array(list.length), b = new Float64Array(list.length); b[id[at(0, 0)]] = 1;
  list.forEach(([x, y], i) => { for (const [p, q, ok, fwd] of [[x + 1, y, kept(x, y, 0, removed, seed), true], [x - 1, y, kept(x - 1, y, 0, removed, seed), false], [x, y + 1, kept(x, y, 1, removed, seed), true], [x, y - 1, kept(x, y - 1, 1, removed, seed), false]]) if (ok) { if (!inside(p, q)) g[i] += 1; else if (fwd) w.push(i, id[at(p, q)], 1); } });
  const v = grounded(list.length, w, g, b); list.forEach(([x, y], i) => { volts[at(x, y)] = v[i]; }); return { n, R: v[id[at(0, 0)]], volts, cuts, bound, L };
}
/** Sum of 1/(4(2k+1)), k < n: what the square cuts prove for the full lattice. */
export const planeBound = (n) => { let s = 0; for (let k = n - 1; k >= 0; k--) s += 1 / (4 * (2 * k + 1)); return s; };
export const BOX = 0.269401; // R − ln(n)/(2π) for large n, read from our own table at n = 200
export const planeLaw = (n) => Math.log(n) / (2 * Math.PI) + BOX;
/** log10 of the half-width at which the walk reaches the edge before returning with chance p. */
export const reach = (p) => ((1 / (4 * p) - BOX) * 2 * Math.PI) / Math.LN10;
/** One walk from the origin: true if it reaches the edge of the box before it returns. */
export function excursion(n, rng) { let x = 0, y = 0, bits = 0, word = 0; for (;;) { if (!bits) { word = rng() * 65536 | 0; bits = 8; } const d = word & 3; word >>= 2; bits--; if (d === 0) x++; else if (d === 1) x--; else if (d === 2) y++; else y--; if (x === n || x === -n || y === n || y === -n) return true; if (x === 0 && y === 0) return false; } }

/* ── radial flows: the angle, seen from the origin, of the unit square (or segment) that crosses a wire at its middle ── */
const tilt = (u, v, d) => Math.atan2(u * v, d * Math.sqrt(d * d + u * u + v * v));
/** Flow along the wire from (x, y, z) to (x+1, y, z), as a share of the whole sphere. Other directions follow by changing the order of the coordinates. */
export const spaceFlow = (x, y, z) => { const d = Math.abs(x + 0.5), s = Math.sign(x + 0.5); return (s * (tilt(y + 0.5, z + 0.5, d) - tilt(y - 0.5, z + 0.5, d) - tilt(y + 0.5, z - 0.5, d) + tilt(y - 0.5, z - 0.5, d))) / (4 * Math.PI); };
export const planeFlow = (x, y) => { const d = Math.abs(x + 0.5), s = Math.sign(x + 0.5); return (s * (Math.atan((y + 0.5) / d) - Math.atan((y - 0.5) / d))) / (2 * Math.PI); };
/** The six flows out of a node, in the order +x, −x, +y, −y, +z, −z. */
export const nodeFlows = (x, y, z) => [spaceFlow(x, y, z), -spaceFlow(x - 1, y, z), spaceFlow(y, z, x), -spaceFlow(y - 1, z, x), spaceFlow(z, x, y), -spaceFlow(z - 1, x, y)];
/** Squares of the plane flow: cross[k] over the wires from box k to box k + 1, surf[k] over the wires lying in the edge of box k. */
let planeSums = null; export const PLANE_TO = 500;
export function planeShells() { if (planeSums) return planeSums; const cross = [], surf = []; for (let k = 0; k < PLANE_TO; k++) { let c = planeFlow(k, 0) ** 2, s = 0; for (let j = 1; j <= k; j++) c += 2 * planeFlow(k, j) ** 2; for (let x = 0; x < k; x++) s += planeFlow(x, k) ** 2; cross.push(4 * c); surf.push(8 * s); } return (planeSums = { cross, surf }); }
/** Energy of the radial flow up to box n, without the wires that lie in its edge. weight(k): conductance of the wires from box k − 1 to k and of those in the edge of box k. */
export function shellEnergies({ cross, surf }, to, weight = () => 1) { const out = [0]; let s = 0; for (let n = 1; n <= to; n++) { s += (n > 1 ? surf[n - 1] / weight(n - 1) : 0) + cross[n - 1] / weight(n); out.push(s); } return out; }
/** A share α sent straight along the axes, the rest radially: energy added by box k → k + 1 beyond (1 − α)² times the radial part. dim 2 or 3. */
export const axisExtra = (dim, k, a) => 2 * a * (1 - a) * (dim === 3 ? spaceFlow(k, 0, 0) : planeFlow(k, 0)) + (a * a) / (2 * dim);
/** Lattice values in space (Watson's integral in its gamma-function form, OEIS A086231). */
export const VISITS = 1.516386059151978, SPACE_R = VISITS / 6, SPACE_CUTS = (Math.PI * Math.PI) / 48, RETURN3 = 1 - 1 / VISITS;
/** Wires in the cut from box k to k + 1 in a slab of 2h + 1 layers, and the sum of their reciprocals up to box 10^e. */
export const slabCut = (h, k) => (k < h ? 6 * (2 * k + 1) ** 2 : 4 * (2 * k + 1) * (2 * h + 1));
/** Sum of 1/(2k+1) for k < n, also for huge n = 10^e. */
export const oddSum = (n) => { if (n < 200) { let s = 0; for (let k = 0; k < n; k++) s += 1 / (2 * k + 1); return s; } return (Math.log(n) + 0.5772156649015329) / 2 + Math.LN2 + 1 / (48 * n * n); };
export function slabBound(h, n) { let s = 0; for (let k = 0; k < Math.min(h, n); k++) s += 1 / slabCut(h, k); return n > h ? s + (oddSum(n) - oddSum(h)) / (4 * (2 * h + 1)) : s; }

/* ── 8.8 trees ── */
/** Children of every vertex at level i. every: b at each level; rare: b at the levels 1, 2, 4, 8, … below the root (one elsewhere); bush: a line. */
export const children = (kind, b, i) => (kind === 'bush' ? 1 : kind === 'every' ? b : ((i + 1) & i) === 0 ? b : 1); // the vertices of level i + 1 are the children
export function levels(kind, b, to) { const size = [1], R = [0]; for (let i = 0; i < to; i++) { size.push(size[i] * children(kind, b, i)); R.push(R[i] + 1 / size[i + 1]); } return { size, R }; }
/** R from the root to infinity. */
export const treeLimit = (kind, b) => (kind === 'bush' || b === 1 ? Infinity : kind === 'every' ? 1 / (b - 1) : b > 2 ? 1 / (b - 2) : Infinity);
/** Share of walks that reach level M before they come back to the root; `leaves` extra dead ends hang on every vertex. Only the level matters, by symmetry. */
export function climbs(kind, b, leaves, M, walks, seed) { const rng = random(seed), up = Array.from({ length: M }, (_, i) => children(kind, b, i)); let won = 0; for (let w = 0; w < walks; w++) { if (rng() * (up[0] + leaves) >= up[0]) continue; let i = 1; while (i > 0 && i < M) { const u = rng() * (up[i] + 1 + leaves); if (u < up[i]) i++; else if (u < up[i] + 1) i--; } if (i === M) won++; } return won / walks; }
/** The 1–3 tree. Vertices of level n are numbered j = 0, 1, …, 2ⁿ − 1 from the right-hand side. From level 1 on the right half has three children each, the left half one; the root has two. */
export const kids13 = (n, j) => (n === 0 ? [0, 1] : j < 2 ** (n - 1) ? [3 * j, 3 * j + 1, 3 * j + 2] : [j + 2 ** n]);
/** Resistance from the root to level N; a wire that ends at level n has resistance λⁿ. */
export function tree13(N, lambda = 1) { const r = Array.from({ length: N + 1 }, (_, n) => lambda ** n); let C = null; for (let n = N - 1; n >= 0; n--) { const D = new Float64Array(2 ** n), half = 2 ** (n - 1), below = C, branch = (j) => (below ? 1 / (r[n + 1] + 1 / below[j]) : 1 / r[n + 1]); if (n === 0) return 1 / (branch(0) + branch(1)); for (let j = 0; j < D.length; j++) D[j] = j < half ? branch(3 * j) + branch(3 * j + 1) + branch(3 * j + 2) : branch(j + 2 ** n); C = D; } return 0; }
/** The b-children tree with the same pull: every level n adds (λ/b)ⁿ. */
export const pulledR = (b, N, lambda) => { let s = 0; for (let n = 1; n <= N; n++) s += (lambda / b) ** n; return s; };
/** Energy, below a vertex, of a unit flow that splits equally at every fork, down to level N. */
export function equalSplit(n, j, N) { if (n >= N) return 0; if (n > 0 && j >= 2 ** (n - 1)) return N - n; const k = kids13(n, j); return k.reduce((s, c) => s + (1 + equalSplit(n + 1, c, N)) / k.length ** 2, 0); }
/** Energy down to level N of the unit flow on the 1–3 tree that sends the share w to the right-hand child at every fork of the right-hand edge and splits equally everywhere else. table[n][N − n]: equalSplit of the vertices 1 and 2 of level n, added. */
export function spineEnergy(w, N, table) { let mass = 1, s = 0; for (let n = 0; n < N; n++) { const right = mass * w, rest = mass - right; if (n === 0) s += right * right + rest * rest * N; else s += right * right + (rest / 2) ** 2 * (2 + table[n + 1][N - n - 1]); mass = right; } return s; }
