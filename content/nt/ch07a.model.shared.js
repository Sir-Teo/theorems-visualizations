// Models for NT 7.1 to 7.4 (lattices, Pick, Blichfeldt, Minkowski). Whole-number arithmetic wherever the claim is about whole numbers.
import { wignerSeitz2 } from '../xtal/ch01.shared.js';

export const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const mod = (a, m) => ((a % m) + m) % m;

/** Three shapes of lattice; the vectors b1, b2 are drawn lengths, det the area of their cell. */
const S3 = Math.sqrt(3);
export const SHAPES = {
  square: { label: 'square', b: [[1, 0], [0, 1]], det: 1 },
  lean: { label: 'leaning', b: [[1.2, 0.2], [0.3, 0.95]], det: 1.08 },
  hex: { label: 'triangular', b: [[1, 0], [0.5, S3 / 2]], det: S3 / 2 },
};
export const toPlane = (B, [i, j]) => [i * B[0][0] + j * B[1][0], i * B[0][1] + j * B[1][1]];
export const toLattice = (B, [x, y]) => { const d = cross(B[0], B[1]); return [cross([x, y], B[1]) / d, cross(B[0], [x, y]) / d]; };
/** Lattice points i·b1 + j·b2 inside a box, as [x, y, i, j]. */
export function pointsIn(B, [x0, x1], [y0, y1]) {
  const c = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map((p) => toLattice(B, p)), out = [];
  const lo = (k) => Math.floor(Math.min(...c.map((p) => p[k]))), hi = (k) => Math.ceil(Math.max(...c.map((p) => p[k])));
  for (let i = lo(0); i <= hi(0); i++) for (let j = lo(1); j <= hi(1); j++) { const [x, y] = toPlane(B, [i, j]); if (x >= x0 && x <= x1 && y >= y0 && y <= y1) out.push([x, y, i, j]); }
  return out;
}

/* ── 7.1 ── */
/** Class of the lattice point p modulo the points s·u + t·v: a pair of residues; [0, 0] means p is reached. Needs det(u, v) ≠ 0. */
export function classOf(p, u, v) { const D = cross(u, v), m = Math.abs(D), sg = Math.sign(D); return [mod(sg * cross(p, v), m), mod(sg * cross(u, p), m)]; }
/** The lattice points of the half-open cell { s·u + t·v : 0 ≤ s, t < 1 }: exactly one from each class. `at` gives s·m and t·m. */
export function cellPoints(u, v) {
  const D = cross(u, v), m = Math.abs(D), sg = Math.sign(D), xs = [0, u[0], v[0], u[0] + v[0]], ys = [0, u[1], v[1], u[1] + v[1]], out = []; if (!m) return out;
  for (let i = Math.min(...xs); i <= Math.max(...xs); i++) for (let j = Math.min(...ys); j <= Math.max(...ys); j++) { const s = sg * cross([i, j], v), t = sg * cross(u, [i, j]); if (s >= 0 && s < m && t >= 0 && t < m) out.push({ p: [i, j], at: [s + 0, t + 0] }); }
  return out.sort((a, b) => a.at[0] + a.at[1] - b.at[0] - b.at[1] || a.at[0] - b.at[0]);
}
/** Inverse of the matrix with columns u, v, as whole numbers over the common denominator D. */
export const inverse = (u, v) => ({ D: cross(u, v), rows: [[v[1], -v[0]], [-u[1], u[0]]] });
/** a/b in lowest terms as TeX. */
export function fracTex(a, b) { if (b < 0) [a, b] = [-a, -b]; const g = gcd(a, b) || 1; a /= g; b /= g; return b === 1 ? String(a === 0 ? 0 : a) : `${a < 0 ? '-' : ''}\\tfrac{${Math.abs(a)}}{${b}}`; }
/** All lattices of whole-number points whose cell has area m: spanned by (a, 0) and (b, d) with a·d = m and 0 ≤ b < a. */
export function sublattices(m) { const out = []; for (let d = 1; d <= m; d++) if (m % d === 0) for (let b = 0; b < m / d; b++) out.push([m / d, b, d]); return out; }
export const inSub = ([a, b, d], [x, y]) => y % d === 0 && (x - (y / d) * b) % a === 0;
/** Number of points in an m × m block that lie in both lattices (each lattice contains m·Z², so the block repeats). */
export function shared(A, B, m) { let n = 0; for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) if (inSub(A, [x, y]) && inSub(B, [x, y])) n++; return n; }
/** Lagrange–Gauss reduction of (a, 0), (b, d) in whole numbers: a compact cell for the picture. */
export function shortCell([a, b, d]) {
  let u = [a, 0], v = [b, d]; const q = (p, r) => p[0] * r[0] + p[1] * r[1];
  for (;;) { if (q(v, v) < q(u, u)) [u, v] = [v, u]; const n = Math.round(q(u, v) / q(u, u)); if (!n) return [u, v]; v = [v[0] - n * u[0], v[1] - n * u[1]]; if (q(v, v) >= q(u, u)) return [u, v]; }
}
/** The numbers k + n·x with |n| ≤ N, seen in [0, 1), and their least distance (round the circle). x = √2, or p/q. */
export const LINE = { root2: { label: '√2' }, a: { label: '7/5', p: 7, q: 5 }, b: { label: '17/12', p: 17, q: 12 }, c: { label: '99/70', p: 99, q: 70 } };
export function lineSpot(kind, n) { const { p, q } = LINE[kind]; if (q) return mod(n * p, q) / q; const k = Math.floor(Math.SQRT2 * n); return n === 0 ? 0 : (2 * n * n - k * k) / (Math.SQRT2 * n + k); }
/** Distance of n·x from the nearest whole number, without cancellation. */
export function toWhole(kind, n) { const { p, q } = LINE[kind]; if (q) { const r = mod(n * p, q); return Math.min(r, q - r) / q; } const k = Math.round(Math.SQRT2 * n); return Math.abs(2 * n * n - k * k) / (Math.SQRT2 * n + k); }
/** Least distance between two different numbers of the list, for N = 0…max (difference numbers run up to 2N). */
export function gaps(kind, max) { const out = [1]; let best = 1; for (let N = 1; N <= max; N++) { for (const n of [2 * N - 1, 2 * N]) { const d = toWhole(kind, n); if (d > 0 && d < best) best = d; } out.push(best); } return out; }

/* ── 7.2 ── */
const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
export const onSegment = (p, a, b) => turn(a, b, p) === 0 && p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]) && p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]);
/** Do two closed segments meet, and do they really cross? Whole numbers only. */
export function meet(a, b, c, d) { const s = (x) => Math.sign(x), o = [turn(a, b, c), turn(a, b, d), turn(c, d, a), turn(c, d, b)].map(s); if (o[0] * o[1] < 0 && o[2] * o[3] < 0) return 'cross'; return onSegment(c, a, b) || onSegment(d, a, b) || onSegment(a, c, d) || onSegment(b, c, d) ? 'touch' : ''; }
/** 'ok' for a simple polygon; 'cross', 'touch' (the edge meets itself) or 'flat' otherwise. */
export function simple(P) {
  const n = P.length; let bad = '';
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n], c = P[(i + 2) % n]; if (a[0] === b[0] && a[1] === b[1]) return 'touch'; if (n > 2 && turn(a, b, c) === 0 && (c[0] - b[0]) * (a[0] - b[0]) + (c[1] - b[1]) * (a[1] - b[1]) > 0) bad ||= 'touch';
    for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; const m = meet(a, b, P[j], P[(j + 1) % n]); if (m === 'cross') return 'cross'; if (m) bad = 'touch'; }
  }
  return bad || (area2(P) === 0 ? 'flat' : 'ok');
}
/** Twice the signed area (shoelace). */
export const area2 = (P) => P.reduce((s, p, i) => s + cross(p, P[(i + 1) % P.length]), 0);
export const onEdge = (p, P) => P.some((a, i) => onSegment(p, a, P[(i + 1) % P.length]));
/** Winding number of a point that is not on the edge. */
export function winding(p, P) { let w = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if (a[1] <= p[1] && b[1] > p[1] && turn(a, b, p) > 0) w++; else if (a[1] > p[1] && b[1] <= p[1] && turn(a, b, p) < 0) w--; }); return w; }
/** Grid points inside a region with holes and on its boundary, and twice its area; holes must lie inside without touching. */
export function countPoints(P, holes = []) {
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), inside = [], edge = [];
  for (let x = Math.min(...xs); x <= Math.max(...xs); x++) for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
    const p = [x, y]; if (onEdge(p, P) || holes.some((h) => onEdge(p, h) && winding(p, P))) edge.push(p); else if (winding(p, P) && !holes.some((h) => winding(p, h))) inside.push(p);
  }
  return { inside, edge, I: inside.length, B: edge.length, twice: Math.abs(area2(P)) - holes.reduce((s, h) => s + Math.abs(area2(h)), 0) };
}
/** Do the holes lie strictly inside P and apart from each other? */
export function holesFit(P, holes) {
  const apart = (A, B) => A.every((a, i) => B.every((b, j) => !meet(a, A[(i + 1) % A.length], b, B[(j + 1) % B.length])));
  return holes.every((h, i) => apart(h, P) && winding(h[0], P) !== 0 && holes.every((g, j) => j === i || (apart(h, g) && winding(h[0], g) === 0)));
}
/** Area covered by a polygon that may cross itself (winding number not 0), by slabs between all corner and crossing heights. */
export function covered(P) {
  const E = P.map((a, i) => [a, P[(i + 1) % P.length]]), hs = new Set(P.map((p) => p[1]));
  for (const [a, b] of E) for (const [c, d] of E) if (meet(a, b, c, d) === 'cross') { const t = turn(c, d, a) / (turn(c, d, a) - turn(c, d, b)); hs.add(a[1] + t * (b[1] - a[1])); }
  const H = [...hs].sort((p, q) => p - q); let s = 0;
  for (let k = 1; k < H.length; k++) { const y = (H[k] + H[k - 1]) / 2, xs = E.filter(([a, b]) => (a[1] - y) * (b[1] - y) < 0).map(([a, b]) => [a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), Math.sign(b[1] - a[1])]).sort((p, q) => p[0] - q[0]); let w = 0; xs.forEach(([x, g], i) => { w += g; if (w && xs[i + 1]) s += (xs[i + 1][0] - x) * (H[k] - H[k - 1]); }); }
  return s;
}
const clean = (P) => P.filter((p, i) => turn(P[(i + P.length - 1) % P.length], p, P[(i + 1) % P.length]) !== 0);
/** A straight cut between two corners that stays inside; the one that halves the area best. */
function diagonal(P) {
  const n = P.length, dbl = P.map(([x, y]) => [2 * x, 2 * y]), all = Math.abs(area2(P)); let best = null;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue; const a = P[i], b = P[j];
    if (P.some((c, k) => { const d = P[(k + 1) % n], own = [i, j].includes(k) || [i, j].includes((k + 1) % n); return own ? (![i, j].includes(k) && onSegment(c, a, b)) || (![i, j].includes((k + 1) % n) && onSegment(d, a, b)) : meet(a, b, c, d); })) continue;
    if (!winding([a[0] + b[0], a[1] + b[1]], dbl)) continue;
    const one = Math.abs(area2(P.slice(i, j + 1))), off = Math.abs(2 * one - all); if (!best || off < best.off) best = { off, i, j };
  }
  return best;
}
/** One cut of a piece along grid points: { path, parts } or null when the piece is an empty triangle. */
export function cutOnce(P) {
  P = clean(P);
  if (P.length > 3) { const { i, j } = diagonal(P); return { path: [P[i], P[j]], parts: [P.slice(i, j + 1), [...P.slice(j), ...P.slice(0, i + 1)]] }; }
  const c = countPoints(P); let pick = null;
  for (const p of c.edge) for (let i = 0; i < 3; i++) { const a = P[i], b = P[(i + 1) % 3], o = P[(i + 2) % 3]; if ((p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1]) || !onSegment(p, a, b)) continue; const off = Math.abs(2 * p[0] - a[0] - b[0]) + Math.abs(2 * p[1] - a[1] - b[1]); if (!pick || off < pick.off) pick = { off, a, b, o, p }; }
  if (pick) return { path: [pick.o, pick.p], parts: [[pick.o, pick.a, pick.p], [pick.o, pick.p, pick.b]] };
  if (!c.I) return null;
  const m = [P[0][0] + P[1][0] + P[2][0], P[0][1] + P[1][1] + P[2][1]], p = c.inside.slice().sort((q, r) => Math.hypot(3 * q[0] - m[0], 3 * q[1] - m[1]) - Math.hypot(3 * r[0] - m[0], 3 * r[1] - m[1]))[0];
  return { path: [P[0], p, P[1]], parts: [[P[0], P[1], p], [P[0], p, P[1], P[2]]] };
}
/** All cuts, always of the largest piece, until only empty triangles are left. Row k holds the pieces after k cuts. */
export function allCuts(P) {
  const rows = [{ pieces: [clean(P)], cut: null }]; let size = [Math.abs(area2(P))];
  for (;;) {
    const { pieces } = rows.at(-1), k = size.indexOf(Math.max(...size)); if (size[k] === 1) return rows;
    const cut = cutOnce(pieces[k]); if (!cut) return rows; size = [...size.slice(0, k), ...cut.parts.map((q) => Math.abs(area2(q))), ...size.slice(k + 1)]; rows.push({ pieces: [...pieces.slice(0, k), ...cut.parts, ...pieces.slice(k + 1)], cut: { ...cut, whole: pieces[k], at: k } });
  }
}
/** Pick's count I + B/2 − 1, doubled to stay whole. */
export const twicePick = (c, h = 0) => 2 * c.I + c.B - 2 + 2 * h;
/** Grid points of t·T, where T is Reeve's tetrahedron (0,0,0), (1,0,0), (0,1,0), (1,1,r). */
export function reeve(r, t = 1) { const inside = [], edge = []; for (let x = 0; x <= t; x++) for (let y = 0; y <= t; y++) for (let z = 0; z <= t * r; z++) { const f = [z, r * x - z, r * y - z, t * r - r * (x + y) + z]; if (Math.min(...f) >= 0) (Math.min(...f) > 0 ? inside : edge).push([x, y, z]); } return { inside, edge, volume: (t ** 3 * r) / 6 }; }

/* ── 7.3 ── */
export const RAYS = 8, FINE = 64;
/** Outline of a blob round the origin from eight radii, smooth between them. */
export function blob(rho) { return Array.from({ length: FINE }, (_, k) => { const q = (k * RAYS) / FINE, i = Math.floor(q), f = q - i, [a, b, c, d] = [-1, 0, 1, 2].map((o) => rho[(i + o + RAYS) % RAYS]), r = Math.max(0.25 * Math.min(b, c), b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))), w = (2 * Math.PI * k) / FINE; return [r * Math.cos(w), r * Math.sin(w)]; }); }
export const polyArea = (P) => Math.abs(area2(P)) / 2;
/** The radii scaled so that the blob has the wanted area. */
export function withArea(rho, A) { const s = Math.sqrt(A / polyArea(blob(rho))); return rho.map((r) => r * s); }
/** Pull ray k to length R while the others shrink or grow together so that the area stays A. */
export function pull(rho, k, R, A) { const f = (x) => { const q = rho.slice(); q[k] = x; return withArea(q, A); }, top = Math.max(...rho.filter((_, i) => i !== k)); let lo = 0.12 * top, hi = 5 * top; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m)[k] < R) lo = m; else hi = m; } return f(lo); }
/** Do X and some X + v (v a nonzero lattice vector) share inner points? For equal outlines this happens exactly when the outlines cross. */
export function overlaps(P, B) {
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), n = P.length;
  for (const [vx, vy, i, j] of pointsIn(B, [-w, w], [0, h])) {
    if (j < 0 && i <= 0) continue; if (i === 0 && j === 0) continue; const hits = [];
    for (let a = 0; a < n; a++) { const p = P[a], q = P[(a + 1) % n], x0 = Math.min(p[0], q[0]) - vx, x1 = Math.max(p[0], q[0]) - vx, y0 = Math.min(p[1], q[1]) - vy, y1 = Math.max(p[1], q[1]) - vy;
      for (let b = 0; b < n; b++) { const r = P[b], s = P[(b + 1) % n]; if ((r[0] < x0 && s[0] < x0) || (r[0] > x1 && s[0] > x1) || (r[1] < y0 && s[1] < y0) || (r[1] > y1 && s[1] > y1)) continue; const R = [r[0] + vx, r[1] + vy], S = [s[0] + vx, s[1] + vy], o1 = turn(p, q, R), o2 = turn(p, q, S), o3 = turn(R, S, p), o4 = turn(R, S, q); if (o1 * o2 < 0 && o3 * o4 < 0) { const t = o3 / (o3 - o4); hits.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } } }
    if (hits.length) return { v: [i, j], mid: hits[0] };
  }
  return null;
}
/** The area (in cells) at which this shape, growing from its centre, first meets a shifted copy of itself. */
export function critical(rho, shape) { const { b, det } = SHAPES[shape], P = blob(rho), a = polyArea(P); let lo = 0.05, hi = 1.02; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2, s = Math.sqrt((m * det) / a); if (overlaps(P.map(([x, y]) => [s * x, s * y]), b)) hi = m; else lo = m; } return (lo + hi) / 2; }
/** Fold the outline P into one cell. Rows of the cell are cut into intervals exactly; `share[k]` is the part of the cell covered k times, `deep` a deepest place. */
export function fold(P, B, rows = 400) {
  const Q = P.map((p) => toLattice(B, p)), n = Q.length, t0 = Math.min(...Q.map((q) => q[1])), t1 = Math.max(...Q.map((q) => q[1])), share = [0], line = []; let deep = { k: 0, free: 0 };
  for (let r = 0; r < rows; r++) {
    const t = (r + 0.5) / rows, ev = [];
    for (let j = Math.floor(t0 - t); j <= Math.ceil(t1 - t); j++) {
      const y = t + j; line.length = 0; for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; if (a[1] <= y !== b[1] <= y) line.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); } line.sort((x, z) => x - z);
      for (let i = 0; i + 1 < line.length; i += 2) for (let c = Math.floor(line[i]); c < line[i + 1]; c++) ev.push([Math.max(line[i] - c, 0), 1], [Math.min(line[i + 1] - c, 1), -1]);
    }
    ev.sort((x, z) => x[0] - z[0] || x[1] - z[1]); let k = 0, at = 0;
    for (const [x, g] of [...ev, [1, 0]]) { const w = x - at; if (w > 0) { share[k] = (share[k] ?? 0) + w / rows; const free = Math.min(w / 2, t, 1 - t); if (k > deep.k || (k === deep.k && free > deep.free)) deep = { k, free, s: (x + at) / 2, t }; } k += g; at = x; }
  }
  for (let k = 0; k < share.length; k++) share[k] ??= 0;
  return { share, deep };
}
export function inside(p, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > p[1] !== P[j][1] > p[1] && p[0] < ((P[j][0] - P[i][0]) * (p[1] - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
/** All points of the blob that fold onto the place (s, t) of the cell. */
export function above([s, t], P, B) { const Q = P.map((p) => toLattice(B, p)), out = [], r = (k) => [Math.floor(Math.min(...Q.map((q) => q[k]))) - 1, Math.ceil(Math.max(...Q.map((q) => q[k])))]; const [i0, i1] = r(0), [j0, j1] = r(1); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const p = toPlane(B, [s + i, t + j]); if (inside(p, P)) out.push({ p, cell: [i, j] }); } return out; }
/** Random radii from a seeded source. */
export const randomRho = (rng) => Array.from({ length: RAYS }, () => 0.25 + 0.95 * rng());
/** The unit cell with part of its edge, on a grid of twentieths: how many of its points lie over (s, t)? */
export const EDGE = 20;
export const CELLS = { all: { label: 'with all its edges', has: (x, y) => x >= 0 && x <= EDGE && y >= 0 && y <= EDGE }, half: { label: 'two edges left off', has: (x, y) => x >= 0 && x < EDGE && y >= 0 && y < EDGE }, none: { label: 'without its edges', has: (x, y) => x > 0 && x < EDGE && y > 0 && y < EDGE } };
export function over(kind, s, t) { const out = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const p = [(s % EDGE) + EDGE * i, (t % EDGE) + EDGE * j]; if (CELLS[kind].has(...p)) out.push(p); } return out; }

/* ── 7.4 ── */
const ngon = (n, turn0 = 0) => Array.from({ length: n }, (_, i) => [Math.cos(turn0 + (2 * Math.PI * i) / n), Math.sin(turn0 + (2 * Math.PI * i) / n)]);
const sides = (P) => P.map((a, i) => { const b = P[(i + 1) % P.length], n = [b[1] - a[1], a[0] - b[0]], d = n[0] * a[0] + n[1] * a[1]; return [n[0] / d, n[1] / d]; });
const body = (P) => ({ P, area: polyArea(P), g: ((S) => (x, y) => { let m = 0; for (const n of S) m = Math.max(m, n[0] * x + n[1] * y); return m; })(sides(P)) });
const DISC = { P: ngon(180), area: Math.PI, g: (x, y) => Math.hypot(x, y) };
const TILE = Object.fromEntries(Object.entries(SHAPES).map(([k, s]) => { const P = wignerSeitz2(...s.b).poly; return [k, body(P.filter((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-9; }))]; }));
export const BODIES = { disc: 'disc', box: 'square', hex: 'hexagon', tile: 'the lattice’s own tile' };
/** A convex body symmetric about the origin; g is its gauge: p lies inside when g(p) < 1. */
export const bodyOf = (kind, shape) => (kind === 'disc' ? DISC : kind === 'box' ? SQUARE : kind === 'hex' ? HEX : TILE[shape]);
const SQUARE = { P: [[1, 1], [-1, 1], [-1, -1], [1, -1]], area: 4, g: (x, y) => Math.max(Math.abs(x), Math.abs(y)) }, HEX = body(ngon(6));
/** The body stretched k times along one axis, k times thinner across it, turned by `deg`, with area A (in cells of the lattice). */
export function placed(kind, shape, k, deg, A) {
  const K = bodyOf(kind, shape), s = Math.sqrt((A * SHAPES[shape].det) / K.area), w = (deg * Math.PI) / 180, c = deg === 90 ? 0 : Math.cos(w), n = deg === 180 ? 0 : Math.sin(w);
  return { P: K.P.map(([x, y]) => [s * (c * k * x - (n * y) / k), s * (n * k * x + (c * y) / k)]), gauge: (x, y) => K.g((c * x + n * y) / (k * s), ((c * y - n * x) * k) / s), reach: (k * s) / K.g(1, 0) };
}
/** Area (in cells) at which the growing body first meets a nonzero lattice point, and the points it then meets. Minkowski: never above 4. */
export function firstHit(kind, shape, k, deg) {
  const K = placed(kind, shape, k, deg, 1), { b } = SHAPES[shape]; let best = Infinity, at = [];
  for (let i = 0; i <= 7; i++) for (let j = i ? -7 : 1; j <= 7; j++) { const a = K.gauge(i * b[0][0] + j * b[1][0], i * b[0][1] + j * b[1][1]) ** 2; if (a < best * (1 - 1e-12)) { best = a; at = [[i, j], [-i, -j]]; } else if (a <= best * (1 + 1e-12)) at.push([i, j], [-i, -j]); }
  return { area: best, at };
}
/** Nonzero lattice points inside the body and on its edge; "on the edge" within one part in 10¹². */
export function caught(K, shape, box = 7) { const { b } = SHAPES[shape], inner = [], rim = []; for (let i = -box; i <= box; i++) for (let j = -box; j <= box; j++) if (i || j) { const p = toPlane(b, [i, j]), g = K.gauge(...p); if (Math.abs(g - 1) <= 1e-12) rim.push(p); else if (g < 1) inner.push(p); } return { inner, rim }; }
/** Does the lattice point v lie on the edge of K (so that K/2 and v + K/2 only touch)? The same tolerance as in caught(). */
export const touching = (K, v) => Math.abs(K.gauge(...v) - 1) <= 1e-12;
/** For the proof: x, y in K/2 with x − y = v. Moved off the middle so that 2x and −2y are two different points. Copies that only touch share a point when the edge belongs to K; then x = v/2. */
export function twoPoints(K, v, edge = false) {
  if (touching(K, v)) return edge ? { x: v.map((q) => q / 2), y: v.map((q) => -q / 2) } : null;
  if (K.gauge(...v) > 1) return null; let best = [0, 0], most = 0;
  for (let q = 0; q < 24; q++) { const n = [Math.cos((Math.PI * q) / 24), Math.sin((Math.PI * q) / 24)], free = (s) => K.gauge(v[0] + s * n[0], v[1] + s * n[1]) < 1 && K.gauge(v[0] - s * n[0], v[1] - s * n[1]) < 1; let lo = 0, hi = 8; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (free(m)) lo = m; else hi = m; } if (lo > most * 1.05) { most = lo; best = n; } }
  const w = best.map((n) => 0.4 * most * n); return { x: [v[0] / 2 + w[0], v[1] / 2 + w[1]], y: [-v[0] / 2 + w[0], -v[1] / 2 + w[1]] };
}
/** Not symmetric about a grid point: the open box |x| < w/2, 0 < y < 1. */
export const strip = (w) => ({ P: [[-w / 2, 0], [w / 2, 0], [w / 2, 1], [-w / 2, 1]], area: w, has: (x, y) => Math.abs(x) < w / 2 && y > 0 && y < 1 });
/** Symmetric but not convex: the square |x|, |y| ≤ R with a narrow wedge cut away just before and behind every grid point that can be seen from 0. */
export const SLIT = { half: (2.5 * Math.PI) / 180, from: 0.93 };
export function slitSquare(R) {
  const rim = (w) => R / Math.max(Math.abs(Math.cos(w)), Math.abs(Math.sin(w))), at = (r, w) => [r * Math.cos(w), r * Math.sin(w)], dirs = [], n = Math.floor(R);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (gcd(i, j) === 1) dirs.push([i, j]);
  const ev = dirs.map((d) => ({ w: Math.atan2(d[1], d[0]), d })); [1, 3, -1, -3].forEach((q) => { if (!dirs.some((d) => Math.abs(Math.atan2(d[1], d[0]) - (q * Math.PI) / 4) < SLIT.half)) ev.push({ w: (q * Math.PI) / 4 }); });
  ev.sort((a, b) => a.w - b.w); const P = ev.flatMap(({ w, d }) => { if (!d) return [at(rim(w), w)]; const r = SLIT.from * Math.hypot(...d); return [at(rim(w - SLIT.half), w - SLIT.half), at(r, w - SLIT.half), at(r, w + SLIT.half), at(rim(w + SLIT.half), w + SLIT.half)]; });
  return { P, area: polyArea(P), slits: dirs.length, has: (x, y) => inside([x, y], P) };
}
/** Nonzero grid points in a centred box |x| < a, |y| < b (or ≤ with its edge). */
export function gridCount(a, b, closed = false) { const n = (r) => (closed ? Math.floor(r) : Math.ceil(r) - 1); return (2 * n(a) + 1) * (2 * n(b) + 1) - 1; }
