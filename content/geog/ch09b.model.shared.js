// Models for GEOG 9.3–9.5: price competition on a street, Christaller's lattices, and the mean distance of market areas.
// All of it is computed here. The Voronoi step uses the half-plane clip of ch08.shared.js.
import { clip } from './ch08.shared.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sum = (a) => a.reduce((s, x) => s + x, 0);

/* ── 9.3: a street of length 1; carrying the good over the whole street costs 1 ── */
/** Hotelling's price formulas for shops at a from the left end and b from the right end. */
export const hotellingPrices = (a, b) => [1 + (a - b) / 3, 1 - (a - b) / 3];
/** Buyers of the first shop (a from its own end) at its price p against the rival's price q. Within ±d the V's cross between the shops. */
export function buyers(a, b, p, q) { const d = 1 - a - b, gap = q - p; return gap > d + 1e-12 ? 1 : gap < -d - 1e-12 ? 0 : a + (d + gap) / 2; }
/** Limit of the profit when the first shop undercuts: it takes the whole street at just under q − d. */
export const undercut = (a, b, q) => Math.max(0, q - (1 - a - b));
/** Does each shop gain by undercutting, against what it really earns at Hotelling's prices? */
export const tempted = (a, b) => { const [p, q] = hotellingPrices(a, b); return [undercut(a, b, q) > p * buyers(a, b, p, q) + 1e-9, undercut(b, a, p) > q * buyers(b, a, q, p) + 1e-9]; };
/** Condition of d'Aspremont, Gabszewicz and Thisse (Proposition 1, for a + b < 1): an equilibrium in prices exists. */
export const priceEquilibrium = (a, b) => a + b < 1 && (1 + (a - b) / 3) ** 2 >= (4 / 3) * (a + 2 * b) - 1e-9 && (1 + (b - a) / 3) ** 2 >= (4 / 3) * (b + 2 * a) - 1e-9;
export const CUT = 0.01;
/** Best answer of the first shop to the price q when a price cut must be at least CUT. */
export function answer(a, b, q) {
  const d = 1 - a - b, p = clamp((1 + a - b + q) / 2, Math.max(0, q - d), q + d), share = { p, v: p * (a + (d + q - p) / 2), under: false }, low = q - d - CUT;
  return low > 0 && low > share.v + 1e-12 ? { p: low, v: low, under: true } : share;
}
/** The two shops answer each other in turn; A answers first. Rows: [price of A, price of B, who moved, undercut?]. */
export function priceWar(a, b, open, n = 80) { const p = [NaN, open], out = [[NaN, open, 1, false]]; for (let i = 0; i < n; i++) { const w = i % 2, r = w ? answer(b, a, p[0]) : answer(a, b, p[1]); p[w] = r.p; out.push([p[0], p[1], w, r.under]); } return out; }
/** 'settled' when the last ten answers stay within half a price step; otherwise 'moving'. */
export const settled = (war) => [0, 1].every((w) => { const t = war.slice(-10).map((r) => r[w]); return Math.max(...t) - Math.min(...t) < CUT / 2; });

/** Share of the street of shop i when all prices are equal; shops at one place divide their buyers. */
export function shareOf(xs, i) { const x = xs[i]; let l = -1, r = 2, n = 0; for (const y of xs) { if (Math.abs(y - x) < 1e-9) n++; else if (y < x) l = Math.max(l, y); else r = Math.min(r, y); } return ((r > 1 ? 1 : (x + r) / 2) - (l < 0 ? 0 : (x + l) / 2)) / n; }
export const STEP = 0.01, WORTH = 0.02;
/** Best new place of shop i, others fixed: next to a rival (STEP away), on it, or in the middle of a gap. */
export function bestPlace(xs, i) {
  const rest = xs.filter((_, j) => j !== i).sort((a, b) => a - b), now = shareOf(xs, i), best = { i, x: xs[i], share: now }, y = xs.slice();
  const test = (x) => { if (x < 0 || x > 1) return; y[i] = x; const v = shareOf(y, i); if (v > best.share + 1e-9) { best.x = x; best.share = v; } };
  for (const q of rest) { test(q - STEP); test(q + STEP); test(q); } for (let j = 0; j + 1 < rest.length; j++) test((rest[j] + rest[j + 1]) / 2);
  return { ...best, gain: best.share - now };
}
/** The shop that would gain most by moving. */
export function restless(xs) { let m; xs.forEach((_, i) => { const b = bestPlace(xs, i); if (!m || b.gain > m.gain + 1e-9) m = b; }); return m; }
/** Up to n moves, each by the shop that gains most, while a move wins more than WORTH of the street. */
export function moves(start, n = 80) { const rows = [start.slice()], who = []; for (let k = 0; k < n; k++) { const xs = rows.at(-1), m = restless(xs); if (m.gain <= WORTH + 1e-9) break; const y = xs.slice(); y[m.i] = m.x; rows.push(y); who.push(m.i); } return { rows, who, rest: rows.length <= n }; }
/** Longest walk of any buyer to the nearest shop. */
export const longestWalk = (xs) => { const s = xs.slice().sort((a, b) => a - b); return Math.max(s[0], 1 - s.at(-1), ...s.slice(1).map((x, i) => (x - s[i]) / 2)); };
/** Mean walk to the nearest shop for buyers spread evenly. */
export function meanWalk(xs) { const s = xs.slice().sort((a, b) => a - b); let t = s[0] ** 2 / 2 + (1 - s.at(-1)) ** 2 / 2; for (let i = 0; i + 1 < s.length; i++) t += (s[i + 1] - s[i]) ** 2 / 4; return t; }
export const evenShops = (n) => Array.from({ length: n }, (_, i) => (2 * i + 1) / (2 * n));
/** Places from which no shop can gain, for equal fixed prices (Eaton and Lipsey; none for three). */
export const RESTING = { 2: [0.5, 0.5], 3: null, 4: [0.25, 0.25, 0.75, 0.75], 5: [1 / 6, 1 / 6, 0.5, 5 / 6, 5 / 6] };

/* ── 9.4: triangular lattice of villages, i·u + j·w with |u| = |w| = D and 60° between them ── */
export const D = 7, S3 = Math.sqrt(3), TURN = { 3: [1, 1], 4: [2, 0], 7: [2, 1] };
/** Highest order of village (i, j), at most `top`: how often it can be divided by the Eisenstein number of norm k. */
export function orderOf(i, j, k, top) { const [a, b] = TURN[k]; let m = 0; while (m < top) { const x = i * (a + b) + j * b, y = j * a - i * b; if (x % k || y % k) break; i = x / k; j = y / k; m++; } return m; }
export const spacing = (k, m) => D * k ** (m / 2);
export const cellArea = (k, m) => (S3 / 2) * D * D * k ** m;
/** Angle by which the lattice of order m is turned (radians). */
export const turnOf = (k, m) => m * Math.atan2((TURN[k][1] * S3) / 2, TURN[k][0] + TURN[k][1] / 2);
/** Villages within `reach` km of the middle; `rough` (0–1) moves each by up to rough·D in a fixed random direction. */
export function villages(k, reach, top, rough = 0) {
  const n = Math.ceil((reach / D) * 1.2) + 1, out = []; let s = 20933; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const r = Math.sqrt(rnd()), q = 2 * Math.PI * rnd(), x = D * (i + j / 2), y = (D * S3 * j) / 2; if (x * x + y * y > reach * reach) continue; out.push({ x: x + rough * D * r * Math.cos(q), y: y + rough * D * r * Math.sin(q), m: orderOf(i, j, k, top) }); }
  return out;
}
/** Nearest-centre areas of the points within `keep` of the middle. Rivals farther than `near` are ignored. */
export function areas(points, near, keep) {
  return points.filter((p) => p.x * p.x + p.y * p.y <= keep * keep).map((p) => {
    let cell = [[p.x - near, p.y - near], [p.x + near, p.y - near], [p.x + near, p.y + near], [p.x - near, p.y + near]];
    const by = []; for (const q of points) { const e = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (e > 1e-12 && e < near * near) by.push([e, q]); } by.sort((a, b) => a[0] - b[0]);
    for (const [e, q] of by) { if (e > 4 * Math.max(...cell.map((c) => (c[0] - p.x) ** 2 + (c[1] - p.y) ** 2))) break; cell = clip(cell, 2 * (q.x - p.x), 2 * (q.y - p.y), q.x * q.x + q.y * q.y - p.x * p.x - p.y * p.y); }
    return { p, cell, sides: tidy(cell).length };
  });
}
/** Drop corners that coincide after clipping, so sides can be counted. */
export const tidy = (cell) => cell.filter((c, i) => { const q = cell[(i + 1) % cell.length]; return Math.hypot(c[0] - q[0], c[1] - q[1]) > 1e-6; });
/** Part of a hexagon of area 1 that lies within r of its centre. */
export function hexWithin(r) { const h = 1 / Math.sqrt(2 * S3), R = (2 * h) / S3; if (r <= h) return Math.PI * r * r; if (r >= R) return 1; const q = Math.acos(h / r); return Math.PI * r * r - 6 * (r * r * q - h * Math.sqrt(r * r - h * h)); }
/** A good with a range (km) and a threshold (buyers), sold to `density` people per km². Which order of centre can sell it? */
export function sellGood(k, range, need, density, top = 5) {
  const rows = Array.from({ length: top + 1 }, (_, m) => { const A = cellArea(k, m), within = hexWithin(range / Math.sqrt(A)); return { m, area: A, within, buyers: density * A * within }; }), order = rows.findIndex((r) => r.buyers >= need);
  return { rows, order, most: density * Math.PI * range * range };
}
/** Best hexagon round the origin for towns given as [east, north]: ring radius, turn and typical (root mean square) miss. */
export function fitRing(towns) {
  const s = towns.slice().sort((p, q) => Math.atan2(p[0], p[1]) - Math.atan2(q[0], q[1])), n = s.length; let best = { miss: Infinity };
  for (let r = 0; r < n; r++) { let re = 0, im = 0, ss = 0; for (let i = 0; i < n; i++) { const p = s[(r + i) % n], a = (-i * Math.PI) / 3, c = Math.cos(a), z = Math.sin(a); re += p[1] * c - p[0] * z; im += p[1] * z + p[0] * c; ss += p[0] ** 2 + p[1] ** 2; } const R = Math.hypot(re, im) / n, miss = Math.sqrt(Math.max(0, ss / n - R * R)); if (miss < best.miss) best = { miss, R, turn: Math.atan2(im, re) }; }
  return best;
}
export const ringCorner = (R, turn, j) => [R * Math.sin(turn + (j * Math.PI) / 3), R * Math.cos(turn + (j * Math.PI) / 3)];
/** Give each town its own corner of the ring so that the typical miss is least. */
export function matchRing(towns, R, turn) {
  const cost = towns.map((p) => Array.from({ length: 6 }, (_, j) => { const c = ringCorner(R, turn, j); return (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; })); let best = Infinity, pick;
  const go = (i, used, total, at) => { if (total >= best) return; if (i === towns.length) { best = total; pick = at.slice(); return; } for (let j = 0; j < 6; j++) if (!((used >> j) & 1)) { at[i] = j; go(i + 1, used | (1 << j), total + cost[i][j], at); } }; go(0, 0, 0, []);
  return { corner: pick, off: pick.map((j, i) => Math.sqrt(cost[i][j])), miss: Math.sqrt(best / towns.length) };
}
/** Mean distance to the nearest other point. */
export const meanNearest = (p) => sum(p.map((a, i) => { let m = Infinity; for (let j = 0; j < p.length; j++) if (j !== i) m = Math.min(m, (a[0] - p[j][0]) ** 2 + (a[1] - p[j][1]) ** 2); return Math.sqrt(m); })) / p.length;
/** Convex hull, anticlockwise. */
export function hull(pts) { const s = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), turn = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]), half = (w) => { const o = []; for (const p of w) { while (o.length > 1 && turn(o.at(-2), o.at(-1), p) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return [...half(s), ...half(s.slice().reverse())]; }
/** Mean distance to the nearest point, in units of the square root of (area of the points' own hull ÷ their number). */
export const evenness = (p) => meanNearest(p) / Math.sqrt(Math.abs(signedArea(hull(p))) / p.length);
/** East and north in km from (lat0, lon0), with true distances and directions from that point. */
export function toPlane(lat, lon, lat0, lon0) { const q = Math.PI / 180, a = lat0 * q, b = lat * q, l = (lon - lon0) * q, z = Math.acos(Math.min(1, Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(l))), w = Math.atan2(Math.sin(l) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(l)); return [6371 * z * Math.sin(w), 6371 * z * Math.cos(w)]; }

/* ── 9.5: exact integrals over polygons, seen from a centre c ── */
/** Mean distance of the closest possible area (a disc) and of regular tiles, for area 1. */
export const MEAN = { triangle: (2 * S3 + Math.log(2 + S3)) / (9 * 3 ** 0.25), square: (Math.SQRT2 + Math.log(1 + Math.SQRT2)) / 6, hexagon: ((4 + 3 * Math.log(3)) / 12) * Math.sqrt(2 / (3 * S3)), disc: 2 / (3 * Math.sqrt(Math.PI)) };
/** Regular n-gon of area 1 about the origin, first corner at angle q. */
export const regular = (n, q = 0) => { const R = Math.sqrt(2 / (n * Math.sin((2 * Math.PI) / n))); return Array.from({ length: n }, (_, i) => [R * Math.cos(q + (2 * Math.PI * i) / n), R * Math.sin(q + (2 * Math.PI * i) / n)]); };
export const NGON = { triangle: 3, square: 4, hexagon: 6 };
/** Loop over the edges as seen from c: foot distance h, unit normal, and the angles from the foot to both ends (signed). */
function edges(poly, [cx, cy], f) { for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], ex = q[0] - p[0], ey = q[1] - p[1], L = Math.hypot(ex, ey); if (L < 1e-12) continue; const tx = ex / L, ty = ey / L, nx = ty, ny = -tx, h = (p[0] - cx) * nx + (p[1] - cy) * ny; if (Math.abs(h) < 1e-12) continue; f(h, (p[0] - cx) * tx + (p[1] - cy) * ty, (q[0] - cx) * tx + (q[1] - cy) * ty, nx, ny, tx, ty); } }
/** Sum of straight-line distances to c over a polygon listed anticlockwise. */
export function distanceSum(poly, c) { let t = 0; edges(poly, c, (h, u, v) => { const H = Math.abs(h), F = (s) => (s * Math.hypot(H, s)) / (H * H) + Math.asinh(s / H); t += ((h * H * H) / 6) * (F(v) - F(u)); }); return t; }
/** Area of the polygon within r of c. */
export function areaWithin(poly, c, r) {
  let t = 0; edges(poly, c, (h, u, v) => { const H = Math.abs(h), sg = Math.sign(h); if (r <= H) { t += (sg * r * r * (Math.atan(v / H) - Math.atan(u / H))) / 2; return; } const s = Math.sqrt(r * r - H * H), F = (x) => { const y = clamp(x, -s, s); return (H * y) / 2 + (r * r * (Math.atan(x / H) - Math.atan(y / H))) / 2; }; t += sg * (F(v) - F(u)); }); return t;
}
/** One Weiszfeld step over an area: it never lengthens the sum of distances to c. */
export function pull(polys, c) { let gx = 0, gy = 0, w = 0; for (const poly of polys) edges(poly, c, (h, u, v, nx, ny, tx, ty) => { const H = Math.abs(h), L = Math.asinh(v / H) - Math.asinh(u / H), S = Math.hypot(H, v) / H - Math.hypot(H, u) / H; w += h * L; gx += ((h * H) / 2) * (Math.sign(h) * nx * L + tx * S); gy += ((h * H) / 2) * (Math.sign(h) * ny * L + ty * S); }); return w > 1e-12 ? [c[0] + gx / w, c[1] + gy / w] : c; }
export const signedArea = (p) => sum(p.map((a, i) => { const b = p[(i + 1) % p.length]; return a[0] * b[1] - a[1] * b[0]; })) / 2;
/** Distance along a street grid (|x| + |y|): sum over a polygon round the origin. Exact, because it is linear in each quarter. */
export function gridSum(poly) { let t = 0; for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const q = clip(clip(poly, -sx, 0, 0), 0, -sy, 0); if (q.length < 3) continue; for (let i = 1; i + 1 < q.length; i++) { const A = signedArea([q[0], q[i], q[i + 1]]), x = (q[0][0] + q[i][0] + q[i + 1][0]) / 3, y = (q[0][1] + q[i][1] + q[i + 1][1]) / 3; t += A * (sx * x + sy * y); } } return t; }
export function gridWithin(poly, r) { let q = poly; for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) q = q.length ? clip(q, a, b, r) : q; return q.length > 2 ? signedArea(q) : 0; }
/** Mean distance and share within r for a regular tile of area 1 turned by q; metric 'line' or 'grid'. */
export const tileMean = (shape, q, metric) => { const p = regular(NGON[shape], q); return metric === 'grid' ? gridSum(p) : distanceSum(p, [0, 0]); };
export const tileWithin = (shape, q, metric, r) => { const p = regular(NGON[shape], q); return metric === 'grid' ? gridWithin(p, r) : areaWithin(p, [0, 0], r); };
/** The best single area of size 1: a disc for straight lines, a diamond for a street grid. */
export const ballMean = (metric) => (metric === 'grid' ? Math.SQRT2 / 3 : MEAN.disc), ballWithin = (metric, r) => Math.min(1, metric === 'grid' ? 2 * r * r : Math.PI * r * r);

/** Two regions of 100 km²: a square, and seven hexagons. Each is a list of convex pieces. */
export const REGIONS = (() => { const s = Math.sqrt(100 / 7), dist = s * Math.sqrt(2 / S3), hex = regular(6, Math.PI / 6).map(([x, y]) => [x * s, y * s]), mid = [[5, 5], ...Array.from({ length: 6 }, (_, i) => [5 + dist * Math.cos((i * Math.PI) / 3), 5 + dist * Math.sin((i * Math.PI) / 3)])]; return { square: { pieces: [[[0, 0], [10, 0], [10, 10], [0, 10]]] }, seven: { pieces: mid.map(([x, y]) => hex.map(([u, w]) => [x + u, y + w])), centres: mid } }; })();
export const inside = (region, x, y) => REGIONS[region].pieces.some((P) => P.every((p, i) => { const q = P[(i + 1) % P.length]; return (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]) >= -1e-9; }));
/** Nearest point of the region. */
export function intoRegion(region, x, y) { if (inside(region, x, y)) return [x, y]; let best = [Infinity]; for (const P of REGIONS[region].pieces) P.forEach((p, i) => { const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], t = clamp(((x - p[0]) * ex + (y - p[1]) * ey) / (ex * ex + ey * ey), 0, 1), u = p[0] + t * ex, w = p[1] + t * ey, e = (u - x) ** 2 + (w - y) ** 2; if (e < best[0]) best = [e, u, w]; }); return [best[1], best[2]]; }
/** Each centre's part of the region, as convex pieces. A second centre at the same place gets nothing. */
export const divide = (region, pts) => pts.map((p, i) => REGIONS[region].pieces.map((P) => { let c = P; for (let j = 0; j < pts.length && c.length; j++) { if (j === i) continue; const q = pts[j]; if (q[0] === p[0] && q[1] === p[1]) { if (j < i) c = []; continue; } c = clip(c, 2 * (q[0] - p[0]), 2 * (q[1] - p[1]), q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2); } return c; }).filter((c) => c.length > 2));
export const regionMean = (cells, pts) => sum(cells.map((C, i) => sum(C.map((c) => distanceSum(c, pts[i]))))) / 100;
export const regionWithin = (cells, pts, r) => sum(cells.map((C, i) => sum(C.map((c) => areaWithin(c, pts[i], r))))) / 100;
/** Fejes Tóth's floor for n centres in 100 km²: every buyer in a regular hexagon of area 100/n. */
export const floorMean = (n) => MEAN.hexagon * Math.sqrt(100 / n);
/** Move every centre to a better place for its own area, then let buyers choose again. */
export function improve(region, pts, rounds = 1) { let p = pts.map((q) => q.slice()); for (let k = 0; k < rounds; k++) { const cells = divide(region, p); p = p.map((c, i) => { if (!cells[i].length) return c; let z = c; for (let s = 0; s < 4; s++) z = pull(cells[i], z); return intoRegion(region, ...z); }); } return p; }
export function scatter(region, n, seed) { let s = (seed * 7919 + 13) % 2147483647; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd(); const out = []; while (out.length < n) { const x = -1.3 + 12.6 * rnd(), y = -1.3 + 12.6 * rnd(); if (inside(region, x, y) && out.every((p) => Math.hypot(p[0] - x, p[1] - y) > 0.6)) out.push([x, y]); } return out; }
