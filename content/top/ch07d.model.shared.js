// Models for TOP 7.13 (generic nowhere differentiability), 7.14 (covering dimension) and 7.15 (embedding in R^(2m+1)). Plain functions, no drawing.
export { segSeg } from './ch04.shared.js';
import { segSeg, segDist } from './ch04.shared.js';

export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/** Seeded numbers in [0,1) (mulberry32, 32 bits; two draws give 53). */
export function random(seed) { let a = (seed * 2654435761) >>> 0; const w = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) >>> 0; }; return () => ((w() >>> 5) * 67108864 + (w() >>> 6)) / 9007199254740992; }

/* ── 7.13: polygons, saw-teeth, and the sets E_n ── */
/** Saw-teeth with M teeth on [0,1]: values from −1 to 1, slope ±4M, a peak at 0. */
export const tooth = (M, x) => { if (!M) return 0; const u = M * x; return 4 * Math.abs(u - Math.floor(u) - 0.5) - 1; };
/** A polygon as two arrays; x runs from 0 to 1. */
export const polygon = (f, n) => { const x = new Float64Array(n + 1), y = new Float64Array(n + 1); for (let i = 0; i <= n; i++) { x[i] = i / n; y[i] = f(x[i]); } return { x, y }; };
export function valueAt(P, t) { let a = 0, b = P.x.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P.x[m] <= t) a = m; else b = m; } const w = (t - P.x[a]) / (P.x[b] - P.x[a]); return P.y[a] + w * (P.y[b] - P.y[a]); }
export function steepest(P) { let L = 0; for (let i = 1; i < P.x.length; i++) L = Math.max(L, Math.abs((P.y[i] - P.y[i - 1]) / (P.x[i] - P.x[i - 1]))); return L; }
/** P plus M teeth reaching from −eps to eps. The corners of both are kept, so the result is exact. */
export function addTeeth(P, eps, M) {
  if (!M) return P; const n = P.x.length, x = new Float64Array(n + 2 * M + 1), y = new Float64Array(n + 2 * M + 1); let i = 0, k = 0, c = 0;
  while (i < n || k <= 2 * M) { const a = i < n ? P.x[i] : 2, b = k <= 2 * M ? k / (2 * M) : 2, near = Math.abs(a - b) < 1e-13; const t = near || a < b ? a : b; let base; if (near || a < b) base = P.y[i]; else { const w = (t - P.x[i - 1]) / (P.x[i] - P.x[i - 1]); base = P.y[i - 1] + w * (P.y[i] - P.y[i - 1]); } x[c] = t; y[c] = base + eps * (near || b < a ? (k % 2 ? -1 : 1) : tooth(M, t)); c++; if (near || a < b) i++; if (near || b < a) k++; }
  return { x: x.slice(0, c), y: y.slice(0, c) };
}
/**
 * E_n is the set of f with a calm point x in [0, 1−1/n]: |f(x+h)−f(x)| ≤ n·h for every h in (0, 1−x].
 * The least change of f (in the sup metric) that makes x calm is (R⁺+R⁻)/2, where R± is the largest value of ±(f(x+h)−f(x))−n·h, or 0.
 * Returns the smallest such cost over all x, that is the distance from f to E_n, where it is reached, and the smallest and the largest cost in each of `bins` strips.
 */
export function calm(P, n, bins = 0) {
  const { x, y } = P, N = x.length, cut = 1 - 1 / n, up = new Float64Array(N), dn = new Float64Array(N); up[N - 1] = y[N - 1] - n * x[N - 1]; dn[N - 1] = -y[N - 1] - n * x[N - 1];
  for (let i = N - 2; i >= 0; i--) { up[i] = Math.max(up[i + 1], y[i] - n * x[i]); dn[i] = Math.max(dn[i + 1], -y[i] - n * x[i]); }
  const strips = new Float64Array(bins).fill(Infinity), tops = new Float64Array(bins); let d = Infinity, at = 0;
  for (let i = 0; i + 1 < N && x[i] <= cut; i++) { // on one side of the polygon both parts of the cost are straight lines cut off at 0, so the least cost is at an end or where a part reaches 0
    const X = x[i], s = (y[i + 1] - y[i]) / (x[i + 1] - X), a = up[i + 1] - y[i] + n * X, b = dn[i + 1] + y[i] + n * X, ma = n - s, mb = n + s, end = Math.min(x[i + 1], cut) - X, za = -a / ma, zb = -b / mb, lo = Math.min(bins - 1, Math.floor(X * bins)), hi = Math.min(bins - 1, Math.floor((X + end) * bins));
    for (let k = 0; k < 4; k++) { const t = k === 0 ? 0 : k === 1 ? end : k === 2 ? za : zb; if (!(t >= 0 && t <= end)) continue; const u = a + ma * t, w = b + mb * t, c = ((u > 0 ? u : 0) + (w > 0 ? w : 0)) / 2; if (c < d - 1e-13 || (c <= d + 1e-13 && Math.abs(X + t - 0.25) < Math.abs(at - 0.25))) { if (c < d) d = c; at = X + t; } if (bins) { const j = Math.min(bins - 1, Math.floor((X + t) * bins)); if (c < strips[j]) strips[j] = c; if (k < 2 && c > tops[j]) tops[j] = c; } } // the cost is convex on a side, so it is largest at an end
    for (let j = lo + 1; j <= hi && bins; j++) { const t = j / bins - X, u = a + ma * t, w = b + mb * t, c = ((u > 0 ? u : 0) + (w > 0 ? w : 0)) / 2; if (c < strips[j]) strips[j] = c; if (c < strips[j - 1]) strips[j - 1] = c; if (c > tops[j]) tops[j] = c; if (c > tops[j - 1]) tops[j - 1] = c; }
  }
  return { d: d < 1e-12 ? 0 : d, at, strips, tops: tops.map((c) => (c < 1e-12 ? 0 : c)) };
}
/** Largest excess of the graph over the cone of slope n to the right of t, above (+) and below (−). */
export function excess(P, n, t) { const y = valueAt(P, t); let up = 0, dn = 0; for (let i = P.x.length - 1; i >= 0 && P.x[i] > t; i--) { const h = P.x[i] - t; up = Math.max(up, P.y[i] - y - n * h); dn = Math.max(dn, y - P.y[i] - n * h); } return { up: up < 1e-12 ? 0 : up, down: dn < 1e-12 ? 0 : dn }; }
/** For lengths hs in falling order: the largest |f(x+h')−f(x)|/h' over all h' ≥ h. On one side of the polygon the quotient runs one way, so only corners and h itself count: exact. */
export function chords(P, x, hs) { const y = valueAt(P, x), N = P.x.length; let i = N - 1, top = 0; return hs.map((h) => { const X = x + h; while (i >= 0 && P.x[i] >= X && P.x[i] > x) { top = Math.max(top, Math.abs(P.y[i] - y) / (P.x[i] - x)); i--; } let here = 0; if (i >= 0 && i + 1 < N) { const s = (P.y[i + 1] - P.y[i]) / (P.x[i + 1] - P.x[i]); here = P.x[i] <= x ? s : (P.y[i] - y + s * (X - P.x[i])) / h; } return Math.max(top, Math.abs(here)); }); }
/** Number of teeth that surely beats n when no side of f is steeper than L: 4·eps·M − L > n. */
export const teethFor = (n, eps, L) => Math.floor((n + L) / (4 * eps) + 1e-9) + 1;
export const LEVELS = [5, 20, 80];
/** The proof run for `levels`: each step adds teeth half as high as the room left, 2.5 times as many as surely needed to leave E_n. rho is the radius of the closed ball round the new function that avoids all levels so far. */
export function nested(P, levels = LEVELS, room = 0.2) {
  const out = []; let f = P, L = steepest(P), rho = room; for (const n of levels) { const eps = rho / 2, M = Math.ceil((2.5 * (n + L)) / (4 * eps)); f = addTeeth(f, eps, M); L += 4 * eps * M; const { d } = calm(f, n); rho = Math.min(rho - eps, 0.9 * d); out.push({ n, eps, M, d, L, rho, corners: f.x.length, f }); } return out;
}
/** Corners of P + all the teeth inside [a, b], with the levels too fine to draw (tooth narrower than `fine`) left out and their heights added up. */
export function window_(P, teeth, a, b, fine) {
  const big = teeth.filter((t) => t.M && 1 / t.M >= fine), small = teeth.filter((t) => t.M && 1 / t.M < fine), f = (t) => big.reduce((s, z) => s + z.eps * tooth(z.M, t), valueAt(P, t)), xs = [a, b]; let i = 0; while (i < P.x.length && P.x[i] <= a) i++; for (; i < P.x.length && P.x[i] < b; i++) xs.push(P.x[i]);
  for (const z of big) for (let k = Math.floor(a * 2 * z.M) + 1; k < b * 2 * z.M; k++) xs.push(k / (2 * z.M)); xs.sort((p, q) => p - q); const corners = xs.filter((t) => t > a && t < b);
  return { pts: xs.map((t) => [t, f(t)]), blur: small.reduce((s, z) => s + z.eps, 0), corners, hidden: small.length };
}

/* ── 7.14: covers and their order ── */
/** Tiles of the unit square in whole units: a tile is 200 wide, there are N in a row, every second row is shifted by `shift` per cent of a tile, and each tile is enlarged by `grow` per cent on every side. grow = 0: closed tiles; grow > 0: open ones. */
export const TILE = 200;
export function bricks(N, shift, grow) { const S = N * TILE, d = 2 * grow, out = []; for (let j = 0; j < N; j++) { const s = j % 2 ? 2 * shift : 0; for (let i = s ? -1 : 0; i < N; i++) { const x0 = Math.max(0, i * TILE + s - d), x1 = Math.min(S, (i + 1) * TILE + s + d), y0 = Math.max(0, j * TILE - d), y1 = Math.min(S, (j + 1) * TILE + d); if (x0 < x1) out.push([x0, x1, y0, y1]); } } return { S, tiles: out, closed: grow === 0 }; }
const sorted = (a) => [...new Set(a)].sort((p, q) => p - q);
/** How many tiles lie over each cell between neighbouring tile edges; `order` is the largest number at one point (for closed tiles the points on the edges count). */
export function depth({ S, tiles, closed }) {
  const xs = sorted([0, S, ...tiles.flatMap((t) => [t[0], t[1]])]), ys = sorted([0, S, ...tiles.flatMap((t) => [t[2], t[3]])]), ix = new Map(xs.map((x, i) => [x, i])), iy = new Map(ys.map((y, i) => [y, i])), W = xs.length, H = ys.length, make = (e) => { const g = new Int16Array((W + 1) * (H + 1)); for (const t of tiles) { const a = ix.get(t[0]), b = ix.get(t[1]) + e, c = iy.get(t[2]), d = iy.get(t[3]) + e; g[c * (W + 1) + a]++; g[c * (W + 1) + b]--; g[d * (W + 1) + a]--; g[d * (W + 1) + b]++; } for (let y = 0; y <= H; y++) for (let x = 1; x <= W; x++) g[y * (W + 1) + x] += g[y * (W + 1) + x - 1]; for (let y = 1; y <= H; y++) for (let x = 0; x <= W; x++) g[y * (W + 1) + x] += g[(y - 1) * (W + 1) + x]; return g; };
  const cells = make(0), area = []; for (let j = 0; j + 1 < H; j++) for (let i = 0; i + 1 < W; i++) { const k = cells[j * (W + 1) + i]; area[k] = (area[k] ?? 0) + (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j]); }
  let order = 0; const deep = []; const g = closed ? make(1) : cells; for (let j = 0; j < H - (closed ? 0 : 1); j++) for (let i = 0; i < W - (closed ? 0 : 1); i++) { const k = g[j * (W + 1) + i]; if (k > order) { order = k; deep.length = 0; } if (k === order) deep.push(closed ? [xs[i], ys[j]] : [(xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2]); }
  return { xs, ys, at: (i, j) => cells[j * (W + 1) + i], area: Array.from(area, (a) => (a ?? 0) / (S * S)), order, deep };
}
/** The same along a curve cut into N equal pieces. */
export function pieces(N, grow) { const S = N * TILE, d = 2 * grow; return { S, tiles: range(N).map((i) => [Math.max(0, i * TILE - d), Math.min(S, (i + 1) * TILE + d)]), closed: grow === 0 }; }
export function depthLine({ S, tiles, closed }) { const xs = sorted([0, S, ...tiles.flat()]), at = xs.slice(1).map((x, i) => tiles.filter((t) => t[0] < x && t[1] > xs[i]).length), area = []; at.forEach((k, i) => { area[k] = (area[k] ?? 0) + (xs[i + 1] - xs[i]) / S; }); const order = Math.max(...(closed ? xs.map((x) => tiles.filter((t) => t[0] <= x && x <= t[1]).length) : at)); return { xs, at, area: Array.from(area, (a) => a ?? 0), order }; }

/** Cells of the points nearest to each centre inside the unit square. */
export function voronoi(centres) {
  return centres.map((p, i) => { let w = [[0, 0], [1, 0], [1, 1], [0, 1]]; centres.forEach((q, j) => { if (i === j || !w.length) return; const nx = q[0] - p[0], ny = q[1] - p[1], c = (q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2) / 2; if (Math.hypot(nx, ny) < 1e-12) { if (j < i) w = []; return; } const out = []; w.forEach((a, k) => { const b = w[(k + 1) % w.length], u = nx * a[0] + ny * a[1] - c, v = nx * b[0] + ny * b[1] - c; if (u <= 0) out.push(a); if ((u < 0 && v > 0) || (u > 0 && v < 0)) out.push([a[0] + ((b[0] - a[0]) * u) / (u - v), a[1] + ((b[1] - a[1]) * u) / (u - v)]); }); w = out; }); return w; });
}
const TIE = 1e-9;
/** Tiles that hold a point: centres at the least distance, ties within 1e-9 counted as ties; two centres at one place count once. */
export function holders(centres, p) { const d = centres.map((c) => Math.hypot(c[0] - p[0], c[1] - p[1])), m = Math.min(...d); return range(centres.length).filter((i) => d[i] <= m + TIE && !centres.some((c, j) => j < i && Math.hypot(c[0] - centres[i][0], c[1] - centres[i][1]) < 1e-12)); }
/** The tile cover of the reader: cells, order, deepest points, which sides each tile meets, and the three colours of the proof. */
export function ownCover(centres) {
  const cells = voronoi(centres), corner = []; let order = 0; for (const w of cells) for (const p of w) { const h = holders(centres, p); order = Math.max(order, h.length); if (h.length > 1 && !corner.some((c) => Math.hypot(c.p[0] - p[0], c.p[1] - p[1]) < 1e-7)) corner.push({ p, h }); }
  const sides = cells.map((w) => ({ left: w.some((p) => p[0] < TIE), right: w.some((p) => p[0] > 1 - TIE), bottom: w.some((p) => p[1] < TIE), top: w.some((p) => p[1] > 1 - TIE) })), across = range(cells.length).filter((i) => (sides[i].left && sides[i].right) || (sides[i].bottom && sides[i].top)), colour = sides.map((s) => (s.left ? 0 : s.bottom ? 1 : 2));
  return { cells, order: Math.max(order, 1), deep: corner.filter((c) => c.h.length === order && order > 2).map((c) => c.p), meet: corner.filter((c) => new Set(c.h.map((i) => colour[i])).size === 3).map((c) => c.p), sides, across, colour };
}
/** Sperner's count: k×k squares cut in two; every corner takes the colour of a tile that holds it. Returns the labels, the triangles that show all three colours, the walk through the “doors” (edges that join the first two colours) as short segments, and the doors on the border. */
export function sperner(centres, colour, k) { const lab = range((k + 1) ** 2).map((c) => colour[holders(centres, [(c % (k + 1)) / k, Math.floor(c / (k + 1)) / k])[0]]), full = [], walk = [], at = (c) => [(c % (k + 1)) / k, Math.floor(c / (k + 1)) / k], mid = (ps) => [0, 1].map((d) => ps.reduce((s, p) => s + p[d], 0) / ps.length), gates = []; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const a = j * (k + 1) + i; for (const t of [[a, a + 1, a + k + 2], [a, a + k + 2, a + k + 1]]) { const p = t.map(at), all = new Set(t.map((c) => lab[c])).size === 3, doors = [0, 1, 2].filter((e) => lab[t[e]] + lab[t[(e + 1) % 3]] === 1).map((e) => mid([p[e], p[(e + 1) % 3]])); if (all) { full.push(p); walk.push([doors[0], mid(p)]); } else if (doors.length) walk.push(doors); doors.forEach((d) => { if (d.some((z) => z === 0 || z === 1)) gates.push(d); }); } } return { lab, full, walk, gates }; }

/** Layers of unit cubes, whole units of 1/40. Rows of a layer may be shifted by half a cube; every second layer is moved by (a, b)/20. Cubes of the two layers that hold the point (x, y) of their common plane. */
export const CUBE = 40;
export function layer(rows, a = 0, b = 0) { const out = []; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) out.push([i * CUBE + (rows && j & 1 ? CUBE / 2 : 0) + 2 * a, j * CUBE + 2 * b]); return out; }
export const over = (L, x, y) => L.filter(([p, q]) => p <= x && x <= p + CUBE && q <= y && y <= q + CUBE);
/** Largest number of closed cubes at one point, and where, for a layer pattern that repeats after one cube to the right and two upwards. */
export function stack(rows, a, b) { const A = layer(rows), B = layer(rows, a, b), xs = sorted([...A, ...B].map((c) => c[0]).filter((x) => x >= -20 && x < 20)), ys = sorted([...A, ...B].map((c) => c[1]).filter((y) => y >= -40 && y < 40)); let best = { count: 0 }; for (const y of ys) for (const x of xs) { const lower = over(A, x, y), upper = over(B, x, y), count = lower.length + upper.length; if (count > best.count || (count === best.count && Math.abs(x) + Math.abs(y) < Math.abs(best.x) + Math.abs(best.y))) best = { count, x, y, lower, upper }; } return best; }

/** stack(rows, a, b).count for a = 0…20 (place in the string) and b = 0…20 (number of the string); rows straight, rows shifted. */
const T = (first, mid, last) => range(21).map((b) => (b === 0 ? first : b === 20 ? last : mid));
export const SHIFTS = [T('866666666666666666668', '655555555555555555556', '866666666666666666668'), T('655555555565555555556', '544444444454444444445', '655555555565555555556')];

/* ── 7.15: crossings, gaps, and simplices in general position ── */
const complete = (n) => range(n).flatMap((i) => range(n - i - 1).map((j) => [i, i + j + 1]));
export const GRAPHS = { K4: { n: 4, edges: complete(4) }, K5: { n: 5, edges: complete(5) }, K33: { n: 6, edges: range(9).map((k) => [Math.floor(k / 3), 3 + (k % 3)]) }, K7: { n: 7, edges: complete(7) } };
for (const G of Object.values(GRAPHS)) G.pairs = G.edges.flatMap((e, i) => G.edges.slice(i + 1).map((f, j) => [i, i + 1 + j]).filter(([a, b]) => !G.edges[a].some((v) => G.edges[b].includes(v))));
/** Pairs of edges without a common end that cross in the plane, and whether a vertex lies on an edge or on another vertex (within 1e-7). */
export function drawing(G, p) { const cross = G.pairs.filter(([a, b]) => segSeg(p[G.edges[a][0]], p[G.edges[a][1]], p[G.edges[b][0]], p[G.edges[b][1]])); const touch = G.edges.some(([a, b]) => range(G.n).some((c) => c !== a && c !== b && segDist(p[c], p[a], p[b]) < 1e-7)) || range(G.n).some((a) => range(a).some((b) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]) < 1e-7)); return { cross, touch }; }
/** Where two crossing segments meet, as shares s and t of their lengths. */
export function crossing(p, q, r, s) { const a = [q[0] - p[0], q[1] - p[1]], b = [s[0] - r[0], s[1] - r[1]], c = [r[0] - p[0], r[1] - p[1]], D = a[0] * b[1] - a[1] * b[0]; return Math.abs(D) < 1e-15 ? null : { s: (c[0] * b[1] - c[1] * b[0]) / D, t: (c[0] * a[1] - c[1] * a[0]) / D }; }
/** Least distance between two segments in space. */
export function gap3(p, q, r, s) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], u = sub(q, p), v = sub(s, r), w = sub(p, r), a = dot(u, u), b = dot(u, v), c = dot(v, v), d = dot(u, w), e = dot(v, w), D = a * c - b * b, far = (x, y) => { const z = [w[0] + x * u[0] - y * v[0], w[1] + x * u[1] - y * v[1], w[2] + x * u[2] - y * v[2]]; return Math.sqrt(dot(z, z)); };
  const tries = [0, 1].flatMap((x) => [[x, c ? clamp((e + x * b) / c, 0, 1) : 0], [a ? clamp((x * b - d) / a, 0, 1) : 0, x]]); if (D > 1e-14 * a * c) { const x = (b * e - c * d) / D, y = (a * e - b * d) / D; if (x > 0 && x < 1 && y > 0 && y < 1) tries.push([x, y]); } return Math.min(...tries.map(([x, y]) => far(x, y)));
}
export const places = (n, r) => range(n).map(() => [0.05 + 0.9 * r(), 0.05 + 0.9 * r()]);
/** Crossing numbers of `runs` drawings with random vertices: counts[c]. */
export function tally(G, runs, seed = 1) {
  const r = random(seed), out = [], x = new Float64Array(G.n), y = new Float64Array(G.n), list = G.pairs.map(([a, b]) => [...G.edges[a], ...G.edges[b]]), side = (a, b, c) => (x[b] - x[a]) * (y[c] - y[a]) - (y[b] - y[a]) * (x[c] - x[a]) > 0;
  for (let k = 0; k < runs; k++) { for (let i = 0; i < G.n; i++) { x[i] = r(); y[i] = r(); } let c = 0; for (const [a, b, p, q] of list) if (side(a, b, p) !== side(a, b, q) && side(p, q, a) !== side(p, q, b)) c++; out[c] = (out[c] ?? 0) + 1; } return Array.from(out, (z) => z ?? 0);
}

/** A vector a ≠ 0 with sum a_i = 0 and sum a_i p_i = 0 for d+2 points of R^d (Radon). Null if the points are too special. */
export function radon(pts, d) { const n = pts.length, A = [Array(n).fill(1), ...range(d).map((k) => pts.map((p) => p[k]))].map((r) => [...r]), piv = []; let r = 0; for (let c = 0; c < n && r <= d; c++) { let b = r; for (let i = r; i <= d; i++) if (Math.abs(A[i][c]) > Math.abs(A[b][c])) b = i; if (Math.abs(A[b][c]) < 1e-11) continue; [A[r], A[b]] = [A[b], A[r]]; for (let i = 0; i <= d; i++) if (i !== r) { const f = A[i][c] / A[r][c]; if (f) for (let j = c; j < n; j++) A[i][j] -= f * A[r][j]; } piv.push(c); r++; } const free = range(n).filter((c) => !piv.includes(c)); if (free.length !== 1) return null; const a = Array(n).fill(0); a[free[0]] = 1; piv.forEach((c, i) => { a[c] = -A[i][free[0]] / A[i][c]; }); const s = a.reduce((q, x) => q + Math.max(0, x), 0); return a.map((x) => x / s); }
export function det(M) { const A = M.map((r) => [...r]), n = A.length; let D = 1; for (let c = 0; c < n; c++) { let b = c; for (let i = c; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[b][c])) b = i; if (!A[b][c]) return 0; if (b !== c) { [A[c], A[b]] = [A[b], A[c]]; D = -D; } D *= A[c][c]; for (let i = c + 1; i < n; i++) { const f = A[i][c] / A[c][c]; for (let j = c; j < n; j++) A[i][j] -= f * A[c][j]; } } return D; }
const lifted = (p, d) => [1, ...p.slice(0, d)];
/** 2m+3 random points of R^(2m+1), and a second place for the first of them (same last coordinate). */
export function cloud(m, seed) { const r = random(1000 * m + seed), pts = range(2 * m + 3).map(() => range(2 * m + 1).map(() => 2 * r() - 1)); return { m, pts, to: [...range(2 * m).map(() => 2 * r() - 1), pts[0][2 * m]] }; }
export const moved = (C, t) => C.pts.map((p, i) => (i ? p : p.map((x, k) => x + t * (C.to[k] - x))));
/** One row for each vertex left out: the other 2m+2 points of R^(2m) split in one way into two groups whose hulls meet. Two m-simplices meet exactly when the split is m+1 against m+1. `gap` is the difference of the last coordinates at that point. */
export function sheet(m, pts) { return pts.map((_, out) => { const keep = range(pts.length).filter((i) => i !== out), a = radon(keep.map((i) => pts[i]), 2 * m), coef = Array(pts.length).fill(0); if (!a) return { out, coef, meets: false, special: true, plus: 0 }; keep.forEach((i, k) => { coef[i] = a[k]; }); const plus = a.filter((x) => x > 0).length, meets = plus === m + 1 && a.filter((x) => x < 0).length === m + 1; return { out, coef, plus, meets, gap: meets ? Math.abs(keep.reduce((s, i, k) => s + a[k] * pts[i][2 * m], 0)) : null }; }); }
export const meeting = (m, pts) => sheet(m, pts).filter((r) => r.meets).length;
const roots = (C, d, size) => { const P0 = moved(C, 0), P1 = moved(C, 1), others = range(C.pts.length - 1).map((i) => i + 1), out = [], leave = C.pts.length - size, pick = leave === 1 ? others.map((a) => [a]) : others.flatMap((a) => others.filter((b) => b > a).map((b) => [a, b])); for (const gone of pick) { const keep = range(C.pts.length).filter((i) => !gone.includes(i)), a = det(keep.map((i) => lifted(P0[i], d))), b = det(keep.map((i) => lifted(P1[i], d))); if (a * b < 0) out.push({ t: a / (a - b), gone, keep }); } return out; };
/** Moments of the walk at which the number of meeting pairs may change: 2m+1 of the points lie in one hyperplane of R^(2m). Between two of them the count is constant. */
export function staircase(C) { const { m } = C, ts = [0, ...sorted(roots(C, 2 * m, 2 * m + 1).map((r) => r.t)), 1]; const steps = []; for (let i = 0; i + 1 < ts.length; i++) { const c = meeting(m, moved(C, (ts[i] + ts[i + 1]) / 2)), last = steps.at(-1); if (last && last.count === c) last.to = ts[i + 1]; else steps.push({ from: ts[i], to: ts[i + 1], count: c }); } return steps; }
/** With the last coordinate: single moments at which two m-simplices do meet in R^(2m+1). */
export const badMoments = (C) => roots(C, 2 * C.m + 1, 2 * C.m + 2).filter(({ t, gone }) => { const r = sheet(C.m, moved(C, t))[gone[0]]; return r.meets && r.gap < 1e-6; }).map((r) => r.t).sort((a, b) => a - b);
/** Smallest height gap among the pairs that meet in the first 2m coordinates. */
export const least = (rows) => rows.reduce((g, r) => (r.meets ? Math.min(g, r.gap) : g), Infinity);
export function spread(m, runs, extra = false, seed = 1) { const out = []; let zero = 0, gap = Infinity; for (let k = 0; k < runs; k++) { const rows = sheet(m, cloud(m, seed + k).pts), c = rows.filter((r) => r.meets).length; out[c] = (out[c] ?? 0) + 1; if (extra) { const g = least(rows); gap = Math.min(gap, g); if (g < 1e-9) zero++; } } return { counts: Array.from(out, (x) => x ?? 0), zero, gap }; }
