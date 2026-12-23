// Models for CPLX 7.5 (perfect matchings of plane graphs), 7.6 (random parity constraints, random weights) and 7.7 (parity of counts). Whole numbers wherever a count is printed.

/** Seeded pseudorandom numbers in [0, 1). */
export function random(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 7.5: plane graphs ── */
/** A graph drawn with straight edges: n points, edges [a, b], positions [x, y]. Each connected part gets its own faces; the outer face of a part is the one walked clockwise.
 *  A walk [edge, way] keeps the face on its left, so inner faces are walked anticlockwise; way = 1 means from a to b. */
export function planeGraph(n, edges, pos, spots = null) {
  const at = Array.from({ length: n }, () => []); edges.forEach(([a, b], e) => { at[a].push([b, e]); at[b].push([a, e]); });
  at.forEach((l, i) => l.sort(([p], [q]) => Math.atan2(pos[p][1] - pos[i][1], pos[p][0] - pos[i][0]) - Math.atan2(pos[q][1] - pos[i][1], pos[q][0] - pos[i][0])));
  const part = new Int16Array(n).fill(-1), parts = []; for (let i = 0; i < n; i++) if (part[i] < 0) { const all = [i]; part[i] = parts.length; for (let k = 0; k < all.length; k++) for (const [j] of at[all[k]]) if (part[j] < 0) { part[j] = parts.length; all.push(j); } parts.push(all); }
  const seen = new Uint8Array(2 * edges.length), faces = [];
  for (let e = 0; e < edges.length; e++) for (const way of [1, 0]) {
    if (seen[2 * e + way]) continue; const walk = [], pts = []; let f = e, w = way, area = 0;
    while (!seen[2 * f + w]) { seen[2 * f + w] = 1; walk.push([f, w ? 1 : -1]); const a = edges[f][w ? 0 : 1], b = edges[f][w ? 1 : 0]; pts.push(pos[a]); area += pos[a][0] * pos[b][1] - pos[b][0] * pos[a][1]; const l = at[b], i = l.findIndex(([, g]) => g === f); f = l[(i - 1 + l.length) % l.length][1]; w = edges[f][0] === b ? 1 : 0; }
    faces.push({ walk, pts, area: area / 2, part: part[edges[e][0]] });
  }
  parts.forEach((_, p) => { const own = faces.filter((f) => f.part === p); if (own.length) own.reduce((a, b) => (b.area < a.area ? b : a)).outer = true; });
  const inner = faces.filter((f) => !f.outer); for (const f of inner) f.spot = spots ? roomiest(f, spots) : [0, 1].map((k) => f.pts.reduce((s, p) => s + p[k], 0) / f.pts.length);
  return { n, edges, pos, at, parts, faces, inner };
}
const away = ([x, y], [a, b], [c, d]) => { const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); };
export function inside([x, y], pts) { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on; } return on; }
function roomiest(f, spots) { let best = null, room = -1; for (const s of spots) { if (!inside(s, f.pts)) continue; let r = Infinity; f.pts.forEach((p, i) => { r = Math.min(r, away(s, p, f.pts[(i + 1) % f.pts.length])); }); if (r > room + 1e-9) { room = r; best = s; } } return best; }
/** Arrows that run clockwise round a face: those against the walk. arrow[e] = 1 (a → b), −1 (b → a) or 0 (no arrow yet). */
export const clockwise = (face, arrow) => face.walk.reduce((s, [e, way]) => s + (arrow[e] === -way ? 1 : 0), 0);
const open = (face, arrow) => face.walk.filter(([e]) => !arrow[e]);
/** The rule of Kasteleyn as an algorithm: arrows along a spanning tree of every part, then face by face; each face that has one edge left gets the arrow that makes its clockwise count odd. */
export function orient(G) {
  const arrow = new Int8Array(G.edges.length), tree = [], steps = [];
  for (const all of G.parts) { const seen = new Set([all[0]]), row = [all[0]]; for (let k = 0; k < row.length; k++) for (const [j, e] of G.at[row[k]]) if (!seen.has(j)) { seen.add(j); row.push(j); arrow[e] = G.edges[e][0] === row[k] ? 1 : -1; tree.push(e); } }
  const left = new Set(G.inner), of = G.edges.map(() => []); G.inner.forEach((f) => f.walk.forEach(([e]) => of[e].push(f))); let ready = G.inner.filter((f) => open(f, arrow).length <= 1);
  while (ready.length) { const f = ready.shift(); if (!left.has(f)) continue; left.delete(f); const [last] = open(f, arrow); if (last) { arrow[last[0]] = last[1]; if (clockwise(f, arrow) % 2 === 0) arrow[last[0]] = -last[1]; } steps.push({ face: f, edge: last ? last[0] : -1 }); if (last) for (const g of of[last[0]]) if (left.has(g) && open(g, arrow).length <= 1) ready.push(g); }
  return { arrow, tree: new Set(tree), steps, left: left.size };
}
/** Signed matrix: +1 at (a, b) and −1 at (b, a) for an arrow a → b. */
export function signed(G, arrow) { const A = Array.from({ length: G.n }, () => new Array(G.n).fill(0)); G.edges.forEach(([a, b], e) => { A[a][b] = arrow[e]; A[b][a] = -arrow[e]; }); return A; }
export const PRIMES = [67108859, 67108837];
const power = (b, e, p) => { let r = 1; b %= p; while (e) { if (e & 1) r = (r * b) % p; b = (b * b) % p; e = Math.floor(e / 2); } return r; };
/** Pfaffian of a skew-symmetric whole-number matrix modulo p, by elimination in pairs of rows: about n³/3 multiplications. */
export function pfaffianMod(A, p) {
  const n = A.length; if (n % 2) return 0; const a = A.map((r) => Float64Array.from(r, (x) => ((x % p) + p) % p)); let pf = 1;
  for (let k = 0; k < n; k += 2) {
    let j = k + 1; while (j < n && !a[k][j]) j++; if (j === n) return 0;
    if (j !== k + 1) { [a[j], a[k + 1]] = [a[k + 1], a[j]]; for (const r of a) [r[j], r[k + 1]] = [r[k + 1], r[j]]; pf = (p - pf) % p; }
    pf = (pf * a[k][k + 1]) % p; const inv = power(a[k][k + 1], p - 2, p), u = a[k], w = a[k + 1];
    for (let i = k + 2; i < n; i++) { if (!u[i] && !w[i]) continue; const f = (w[i] * inv) % p, g = p - ((u[i] * inv) % p); for (let c = k + 2; c < n; c++) a[i][c] = (a[i][c] + ((f * u[c] + g * w[c]) % p)) % p; }
  }
  return pf;
}
/** |Pfaffian| exactly, from two primes. Hadamard: det ≤ ∏ √degree, so |Pf| ≤ ∏ degree^¼, far below half the product of the primes for every graph used here. */
export function pfaffian(A) { const [p, q] = PRIMES.map(BigInt), [x, y] = PRIMES.map((r) => BigInt(pfaffianMod(A, r))); const inv = BigInt(power(Number(p % q), Number(q) - 2, Number(q))); let z = x + p * ((((y - x) % q + q) * inv) % q); if (2n * z > p * q) z -= p * q; return Number(z < 0n ? -z : z); }
export const hadamard = (G) => G.at.reduce((s, l) => s * Math.max(1, l.length) ** 0.25, 1);
/** Perfect matchings counted without any sign: give the first free point a partner, in every way, and remember the situations already met. */
export function matchings(G) {
  const order = [], place = new Int16Array(G.n).fill(-1); for (const all of G.parts) { let row = [all[0]]; const seen = new Set(row); for (let k = 0; k < row.length; k++) for (const [j] of G.at[row[k]]) if (!seen.has(j)) { seen.add(j); row.push(j); } const far = row[row.length - 1]; row = [far]; const again = new Set(row); for (let k = 0; k < row.length; k++) for (const [j] of G.at[row[k]]) if (!again.has(j)) { again.add(j); row.push(j); } row.forEach((i) => { place[i] = order.length; order.push(i); }); }
  const next = order.map((i, k) => G.at[i].map(([j, e]) => [place[j] - k, e]).filter(([d]) => d > 0)), width = Math.max(1, ...next.flat().map(([d]) => d)), memo = new Map(); if (width > 30) throw Error('graph too wide for this count');
  const count = (i, m) => { while (m & 1) { m >>>= 1; i++; } if (i >= G.n) return 1; const key = i * 2 ** 31 + m, old = memo.get(key); if (old !== undefined) return old; let s = 0; for (const [d] of next[i]) if (!((m >>> d) & 1)) s += count(i + 1, (m | (1 << d)) >>> 1); memo.set(key, s); return s; };
  const total = G.n ? count(0, 0) : 1;
  /** The matching with number r (0 … total − 1), as a list of edges. */
  const pick = (r) => { const out = []; let i = 0, m = 0; for (;;) { while (m & 1) { m >>>= 1; i++; } if (i >= G.n) return out; for (const [d, e] of next[i]) { if ((m >>> d) & 1) continue; const c = count(i + 1, (m | (1 << d)) >>> 1); if (r < c) { out.push(e); m = (m | (1 << d)) >>> 1; i++; break; } r -= c; } } };
  return { total, pick, met: memo.size, width };
}
/** Sign of a matching in the Pfaffian: (−1)^crossings of the pairs drawn as arcs over 0 … n−1, times the entries (i, j) with i < j. */
export function signOf(G, arrow, M) { let s = 1; const pairs = M.map((e) => { const [a, b] = G.edges[e]; if ((a < b) !== (arrow[e] > 0)) s = -s; return a < b ? [a, b] : [b, a]; }); for (let i = 0; i < pairs.length; i++) for (let j = 0; j < i; j++) { const [a, b] = pairs[i], [c, d] = pairs[j]; if ((a < c && c < b && b < d) || (c < a && a < d && d < b)) s = -s; } return s; }
/** Cycles in the union of two perfect matchings, each with its arrows in one direction and the points inside it. */
export function overlay(G, arrow, A, B) {
  const nextA = new Map(), nextB = new Map(); for (const [M, map] of [[A, nextA], [B, nextB]]) for (const e of M) { const [a, b] = G.edges[e]; map.set(a, [b, e]); map.set(b, [a, e]); }
  const seen = new Set(), cycles = []; for (let i = 0; i < G.n; i++) { if (seen.has(i) || nextA.get(i)[1] === nextB.get(i)[1]) continue; const ids = [], edges = []; let forward = 0, k = i, map = nextA; do { seen.add(k); ids.push(k); const [j, e] = map.get(k); edges.push(e); if ((G.edges[e][0] === k) === (arrow[e] > 0)) forward++; k = j; map = map === nextA ? nextB : nextA; } while (k !== i); const pts = ids.map((q) => G.pos[q]), own = new Set(ids); cycles.push({ ids, edges, forward, odd: forward % 2 === 1, within: G.pos.filter((p, q) => !own.has(q) && inside(p, pts)).length }); }
  return cycles;
}
/** A square board of points: every point, straight edge and diagonal can be there or not. A cell holds no diagonal, / or \, so edges never cross. */
export const board = (W) => ({ W, point: Array(W * W).fill(1), across: Array(W * (W - 1)).fill(1), up: Array(W * (W - 1)).fill(1), cell: Array((W - 1) ** 2).fill(0) });
export const places = (W) => W * W + 2 * W * (W - 1) + (W - 1) ** 2;
/** Place number k of the board: a point, an edge → or ↑, or a cell, with its middle. */
export function place(W, k) { if (k < W * W) return { what: 'point', i: k, at: [k % W, Math.floor(k / W)] }; k -= W * W; if (k < W * (W - 1)) { const x = k % (W - 1), y = Math.floor(k / (W - 1)); return { what: 'across', i: k, at: [x + 0.5, y] }; } k -= W * (W - 1); if (k < W * (W - 1)) return { what: 'up', i: k, at: [k % W, Math.floor(k / W) + 0.5] }; k -= W * (W - 1); return { what: 'cell', i: k, at: [(k % (W - 1)) + 0.5, Math.floor(k / (W - 1)) + 0.5] }; }
export function placeAt(W, x, y) { let best = -1, far = 0.36; for (let k = 0; k < places(W); k++) { const p = place(W, k), d = Math.hypot(p.at[0] - x, p.at[1] - y) + (p.what === 'point' ? 0 : 0.02); if (d < far) { far = d; best = k; } } return best; }
/** What the next change makes of a place: 0 or 1 for a point or an edge, 0, 1 (/) or 2 (\) for a cell; null where nothing can be, because the points an edge or diagonal needs are removed. */
export function nextAt(B, k) {
  const { W, point } = B, p = place(W, k), x = Math.floor(p.at[0]), y = Math.floor(p.at[1]), i = y * W + x; if (p.what === 'point') return 1 - point[p.i];
  if (p.what !== 'cell') return point[i] && point[p.what === 'across' ? i + 1 : i + W] ? 1 - B[p.what][p.i] : null;
  const can = [true, point[i] && point[i + W + 1], point[i + 1] && point[i + W]], now = can[B.cell[p.i]] ? B.cell[p.i] : 0, next = [1, 2].map((s) => (now + s) % 3).find((c) => can[c]); return next ?? null;
}
export function change(B, k) { const p = place(B.W, k), to = nextAt(B, k); if (to === null) return B; const C = { ...B, [p.what]: [...B[p.what]] }; C[p.what][p.i] = to; return C; }
export function boardGraph(B) {
  const { W } = B, id = new Int16Array(W * W).fill(-1), pos = [], edges = []; B.point.forEach((on, i) => { if (on) { id[i] = pos.length; pos.push([i % W, Math.floor(i / W)]); } }); const add = (i, j) => { if (id[i] >= 0 && id[j] >= 0) edges.push([id[i], id[j]]); };
  B.across.forEach((on, k) => { if (on) { const i = Math.floor(k / (W - 1)) * W + (k % (W - 1)); add(i, i + 1); } }); B.up.forEach((on, k) => { if (on) add(k, k + W); }); const spots = []; B.cell.forEach((d, k) => { const x = k % (W - 1), y = Math.floor(k / (W - 1)), i = y * W + x; if (d === 1) add(i, i + W + 1); if (d === 2) add(i + 1, i + W); spots.push([x + 0.5, y + 0.5], ...[[0.3, 0.7], [0.7, 0.3], [0.3, 0.3], [0.7, 0.7]].map(([a, b]) => [x + a, y + b])); });
  return planeGraph(pos.length, edges, pos, spots);
}
/* Polyhedra, drawn through one face (Schlegel diagram). Edges join points at the smallest distance. */
const PHI = (1 + Math.sqrt(5)) / 2, signs = (p) => p.reduce((l, x) => l.flatMap((q) => (x ? [[...q, x], [...q, -x]] : [[...q, 0]])), [[]]), turn = (p) => [p, [p[1], p[2], p[0]], [p[2], p[0], p[1]]];
const POINTS = { cube: () => signs([1, 1, 1]), dodecahedron: () => [...signs([1, 1, 1]), ...turn([0, 1 / PHI, PHI]).flatMap(signs)], c60: () => [[0, 1, 3 * PHI], [1, 2 + PHI, 2 * PHI], [PHI, 2, 2 * PHI + 1]].flatMap((p) => turn(p).flatMap(signs)) };
const LOOK = { cube: { axis: [0, 0, 1], near: 1.75, bend: 1 }, dodecahedron: { axis: [1, 0, PHI], near: 1.49, bend: 0.9 }, c60: { axis: [0, 1, PHI], near: 1.14, bend: 0.65 } };
export function solid(name) {
  const P = POINTS[name](), { axis, near, bend } = LOOK[name], len = Math.hypot(...axis), z = axis.map((x) => x / len), help = Math.abs(z[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => a.map((x) => x / Math.hypot(...a)), x = unit(cross(help, z)), y = cross(z, x);
  const edges = []; let least = Infinity; const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); P.forEach((a, i) => P.forEach((b, j) => { if (j < i) least = Math.min(least, gap(a, b)); })); P.forEach((a, i) => P.forEach((b, j) => { if (i < j && gap(a, b) < 1.01 * least) edges.push([i, j]); }));
  const top = Math.max(...P.map((p) => dot(p, z))), eye = top * near, flat = P.map((p) => { const d = eye - dot(p, z); return [dot(p, x) / d, dot(p, y) / d]; }), far = Math.max(...flat.map((p) => Math.hypot(...p))), pos = flat.map(([a, b]) => { const r = Math.hypot(a, b) / far; return r ? [(a / far) * r ** (bend - 1), (b / far) * r ** (bend - 1)] : [0, 0]; });
  return planeGraph(P.length, edges, pos);
}

/* ── 7.5: signs on a bipartite graph ── */
export const BIPARTITE = { k33: { rows: 3, cells: [0, 1, 2, 3, 4, 5, 6, 7, 8] }, less: { rows: 3, cells: [0, 1, 2, 3, 4, 5, 6, 7] }, heawood: { rows: 7, cells: Array.from({ length: 7 }, (_, i) => [0, 1, 3].map((d) => 7 * i + ((i + d) % 7)).sort((a, b) => a - b)).flat() } };
/** Terms of the determinant of a 0/1 matrix that are not 0: for each, the entries used (as numbers in `cells`) and the sign of the permutation. */
export function terms({ rows: n, cells }) { const at = new Map(cells.map((c, i) => [c, i])), out = []; const go = (row, used, list, sign) => { if (row === n) { out.push({ use: list, sign }); return; } for (let c = 0; c < n; c++) { const i = at.get(row * n + c); if (i === undefined || (used >> c) & 1) continue; let inv = 0; for (let d = c + 1; d < n; d++) inv += (used >> d) & 1; go(row + 1, used | (1 << c), [...list, i], inv % 2 ? -sign : sign); } }; go(0, 0, [], 1); return out; }
export const termSigns = (T, s) => T.map(({ use, sign }) => use.reduce((p, i) => p * s[i], sign));
/** |determinant| for every pattern of signs. Changing the signs of a whole row or column only turns the sign of the determinant, so one pattern per class is enough: entries on a spanning tree are +1, the others run through all signs. */
export function allPatterns(g) {
  const T = terms(g), n = g.rows, join = Array.from({ length: 2 * n }, (_, i) => i), root = (i) => (join[i] === i ? i : root(join[i])), free = []; g.cells.forEach((c, i) => { const a = root(Math.floor(c / n)), b = root(n + (c % n)); if (a === b) free.push(i); else join[a] = b; });
  const counts = new Map(), weight = 2 ** (g.cells.length - free.length); for (let k = 0; k < 2 ** free.length; k++) { const s = Array(g.cells.length).fill(1); free.forEach((i, j) => { if ((k >> j) & 1) s[i] = -1; }); const d = Math.abs(termSigns(T, s).reduce((a, b) => a + b, 0)); counts.set(d, (counts.get(d) ?? 0) + weight); }
  return { counts: [...counts].sort((a, b) => a[0] - b[0]), total: 2 ** g.cells.length, classes: 2 ** free.length, terms: T.length };
}

/* ── 7.6: random parity constraints on six variables ── */
export const N = 6, CELLS = 2 ** N;
export const bits = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
/** All linear subspaces of the 6-bit words, by number r of independent equations, each as a table word → right-hand side (0 … 2^r − 1). The equations are listed in reduced form: a set of leading columns, and free entries behind them. */
let made; export function subspaces() {
  if (made) return made; made = Array.from({ length: N + 1 }, () => []);
  for (let lead = 0; lead < CELLS; lead++) { const cols = [], slots = []; for (let c = 0; c < N; c++) if ((lead >> c) & 1) cols.push(c); cols.forEach((c, i) => { for (let d = c + 1; d < N; d++) if (!((lead >> d) & 1)) slots.push([i, d]); });
    for (let k = 0; k < 2 ** slots.length; k++) { const rows = cols.map((c) => 1 << c); slots.forEach(([i, d], j) => { if ((k >> j) & 1) rows[i] |= 1 << d; }); const t = new Uint8Array(CELLS); for (let c = 0; c < N; c++) { let w = 0; rows.forEach((a, i) => { w |= ((a >> c) & 1) << i; }); const q = 1 << c; for (let x = 0; x < q; x++) t[q + x] = t[x] ^ w; } made[cols.length].push(t); } }
  return made;
}
/** Chance that k random equations in n unknowns have exactly r independent left-hand sides, r = 0 … n. */
export function rankLaw(k, n = N) { let R = [1, ...Array(n).fill(0)]; for (let i = 0; i < k; i++) R = R.map((x, r) => x * 2 ** (r - n) + (r ? R[r - 1] * (1 - 2 ** (r - 1 - n)) : 0)); return R; }
/** For every r: share of the solution sets of r independent equations that hold exactly c members of S (a list of words). Without the shift every right-hand side is 0. */
export function shares(S, shift = true) { return subspaces().map((list, r) => { const h = new Float64Array(S.length + 1), c = new Uint8Array(2 ** r), all = list.length * (shift ? 2 ** r : 1); for (const t of list) { c.fill(0); for (const x of S) c[t[x]]++; if (shift) for (let j = 0; j < c.length; j++) h[c[j]]++; else h[c[0]]++; } return h.map((x) => x / all); }); }
/** Exact law of the number of survivors of S after k random constraints a·x = b, all 2^(7k) choices equally likely. */
export function survivors(sh, k, shift = true) { const R = rankLaw(k), out = new Float64Array(sh[0].length); R.forEach((p, r) => { if (!p) return; const ok = shift ? 2 ** (r - k) : 1; sh[r].forEach((x, c) => { out[c] += p * ok * x; }); out[0] += p * (1 - ok); }); return out; }
/** Lower bound that needs only pairwise independence: |S|p − |S|(|S|−1)p², p = 2^−k. */
export const pairBound = (s, k) => Math.max(0, s / 2 ** k - (s * (s - 1)) / 4 ** k);
/** Values of k with 2^(k−2) ≤ |S| ≤ 2^(k−1). */
export const goodK = (s, n = N) => Array.from({ length: n }, (_, i) => i + 2).filter((k) => s >= 1 && 2 ** (k - 2) <= s && s <= 2 ** (k - 1));
/** k random constraints [a, b] from a seed. The first k of a longer list are the same. */
export function constraints(seed, k, shift = true) { const r = random(seed); return Array.from({ length: k }, () => { const a = Math.floor(r() * CELLS), b = Math.floor(r() * 2); return [a, shift ? b : 0]; }); }
export const obeys = (x, rows) => rows.every(([a, b]) => (bits(a & x) & 1) === b);
export const left = (S, rows) => S.filter((x) => obeys(x, rows)).length;
/** One round of the reduction: guess k in 2 … n+1, draw k constraints, count the survivors. */
export function guess(S, seed) { const r = random(seed ^ 0x5bd1e995), k = 2 + Math.floor(r() * N); return left(S, constraints(seed, k)); }

/* ── 7.6: random weights ── */
const pick2 = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
export const FAMILIES = { pairs: { n: 4, sets: pick2, names: ['1', '2', '3', '4'] }, k4: { n: 6, sets: [[0, 5], [1, 4], [2, 3]], names: ['12', '13', '14', '23', '24', '34'] }, single: { n: 6, sets: [[0], [1], [2], [3], [4], [5]], names: ['1', '2', '3', '4', '5', '6'] } };
/** Exact chance that the lightest set is unique when the weights are drawn from 1 … W. */
export function isolated(name, W) {
  let s = 0; if (name === 'single') { for (let m = 1; m <= W; m++) s += 6 * (W - m) ** 5; return s / W ** 6; }
  if (name === 'pairs') { for (let m = 1; m <= W; m++) s += 6 * (m * m - (m - 1) ** 2) * (W - m) ** 2; return s / W ** 4; }
  const c = (t) => Math.max(0, Math.min(t - 1, 2 * W + 1 - t)); for (let t = 2; t <= 2 * W; t++) { let more = 0; for (let u = t + 1; u <= 2 * W; u++) more += c(u); s += 3 * c(t) * more * more; } return s / W ** 6;
}
export function weigh(name, W, seed) { const F = FAMILIES[name], r = random(seed), w = Array.from({ length: F.n }, () => 1 + Math.floor(r() * W)), sums = F.sets.map((q) => q.reduce((s, i) => s + w[i], 0)), least = Math.min(...sums); return { w, sums, least, winners: sums.filter((x) => x === least).length }; }

/* ── 7.7 ── */
/** Gates of a full binary tree over the leaves: level 0 is the row of leaves, the last level the root. */
export function tree(leaves, rule) { const rows = [leaves]; while (rows[rows.length - 1].length > 1) { const r = rows[rows.length - 1]; rows.push(Array.from({ length: r.length / 2 }, (_, i) => (rule === 'or' ? r[2 * i] | r[2 * i + 1] : r[2 * i] ^ r[2 * i + 1]))); } return rows; }
/* Formulas as functions of a word of n bits; the count goes through all 2^n words. */
export const count = (F) => { let c = 0; for (let x = 0; x < 2 ** F.n; x++) if (F.f(x)) c++; return c; };
export const below = (k, n = 3) => ({ n, f: (x) => x < k }), one = { n: 0, f: () => true };
export const and = (F, G) => ({ n: F.n + G.n, f: (x) => F.f(x & (2 ** F.n - 1)) && G.f(x >> F.n) });
/** One selector bit; variables that one side does not use are held at 0, so that they add no copies. */
export const plus = (F, G) => { const n = Math.max(F.n, G.n); return { n: n + 1, f: (x) => { const y = x >> 1, H = x & 1 ? G : F; return y < 2 ** H.n && H.f(y); } }; };
export const not = (F) => plus(F, one), or = (F, G) => not(and(not(F), not(G)));
/** Chance of at least m successes in t independent tries. */
export function atLeast(m, t, p) { if (m <= 0) return 1; if (m > t || p <= 0) return 0; if (p >= 1) return 1; let s = 0, l = 0; for (let j = 0; j <= t; j++) { if (j) l += Math.log((t - j + 1) / j); if (j >= m) s += Math.exp(l + j * Math.log(p) + (t - j) * Math.log(1 - p)); } return Math.min(1, s); }
/** How many of `runs` series of t tries, each odd with chance p, reach at least m odd tries. */
export function accepted(m, t, p, runs, seed) { const r = random(seed); let c = 0; for (let i = 0; i < runs; i++) { let s = 0; for (let j = 0; j < t; j++) if (r() < p) s++; if (s >= m) c++; } return c; }
/** Number of odd tries out of t that a rule asks for. 'any': one; 'most': more than half; 'cut': more than t(p+q)/2. */
export const needed = (rule, t, p, q) => (rule === 'any' ? 1 : rule === 'most' ? Math.floor(t / 2) + 1 : Math.floor((t * (p + q)) / 2 + 1e-9) + 1);
