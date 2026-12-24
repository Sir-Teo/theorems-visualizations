// Models for VCALC 7.1–7.4: line integrals round a closed curve, strips and tiles inside it, winding numbers, signed area, maps, the polar planimeter.
// A closed curve is a list of points [x, y] joined by straight edges, the last one to the first.
export const PI = Math.PI, TAU = 2 * PI, RAD = PI / 180;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n, i));
const G3 = [[-Math.sqrt(0.6), 5 / 18], [0, 8 / 18], [Math.sqrt(0.6), 5 / 18]], G4 = [[-0.8611363115940526, 0.17392742256872692], [-0.33998104358485626, 0.32607257743127307], [0.33998104358485626, 0.32607257743127307], [0.8611363115940526, 0.17392742256872692]];

/* ── curves ── */
/** Closed smooth curve through the given points (Catmull–Rom), as a polygon with m edges for each point. */
export function spline(P, m = 24) {
  const n = P.length, out = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]];
    for (let j = 0; j < m; j++) { const t = j / m; out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); }
  }
  return out;
}
/** The points of a curve and the length walked at each of them; the first point comes again at the end. */
export function walk(C) { const at = [0], pts = [...C, C[0]]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { at, pts, length: at[at.length - 1] }; }
/** First part of the walk, up to the share u of the length: its points. */
export function firstPart(W, u) { const s = u * W.length, out = [W.pts[0]]; for (let i = 1; i < W.pts.length; i++) { if (W.at[i] <= s) { out.push(W.pts[i]); continue; } const t = (s - W.at[i - 1]) / (W.at[i] - W.at[i - 1]); if (t > 0) out.push([0, 1].map((k) => W.pts[i - 1][k] + t * (W.pts[i][k] - W.pts[i - 1][k]))); break; } return out; }
/** ∫ P dx + Q dy along one straight edge, by Gauss’s rule with three points. */
export const work = (F, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; let s = 0; for (const [g, w] of G3) { const t = (1 + g) / 2, [p, q] = F(a[0] + t * dx, a[1] + t * dy); s += w * (p * dx + q * dy); } return s; };
/** ∫ F·n ds = ∫ P dy − Q dx along one straight edge; n points to the right of the direction of travel. */
export const outflow = (F, a, b) => work((x, y) => { const [p, q] = F(x, y); return [-q, p]; }, a, b);
/** Running line integral at every corner of the walk. */
export function running(F, C) { const pts = [...C, C[0]], out = [0]; for (let i = 1; i < pts.length; i++) out.push(out[i - 1] + work(F, pts[i - 1], pts[i])); return out; }
export const loopWork = (F, C) => running(F, C).at(-1);
export const loopFlux = (F, C) => { let s = 0; for (let i = 0; i < C.length; i++) s += outflow(F, C[i], C[(i + 1) % C.length]); return s; };

/* ── inside a curve ── */
/** Winding number of the curve round a point that is not on it: signed crossings of a ray to the right. */
export function winding(C, x, y) { let w = 0; for (let i = 0; i < C.length; i++) { const [x1, y1] = C[i], [x2, y2] = C[(i + 1) % C.length]; if (y1 <= y !== y2 <= y) { const at = x1 + ((y - y1) * (x2 - x1)) / (y2 - y1); if (at > x) w += y2 > y1 ? 1 : -1; } } return w; }
/** The parts of the horizontal line at height y that lie inside, each with its winding number: [x1, x2, w]. */
export function cut(C, y) {
  const hits = [];
  for (let i = 0; i < C.length; i++) { const [x1, y1] = C[i], [x2, y2] = C[(i + 1) % C.length]; if (y1 <= y !== y2 <= y) hits.push([x1 + ((y - y1) * (x2 - x1)) / (y2 - y1), y2 > y1 ? 1 : -1]); }
  hits.sort((a, b) => a[0] - b[0]); const out = []; let w = 0;
  for (let i = 0; i + 1 < hits.length; i++) { w -= hits[i][1]; if (w && hits[i + 1][0] > hits[i][0]) out.push([hits[i][0], hits[i + 1][0], w]); }
  return out;
}
export const extent = (C, k) => { let a = Infinity, b = -Infinity; for (const p of C) { a = Math.min(a, p[k]); b = Math.max(b, p[k]); } return [a, b]; };
/** ∫ f dx over [a, b] in four parts with four points each. */
const across = (f, a, b) => { let s = 0; const h = (b - a) / 4; for (let i = 0; i < 4; i++) for (const [g, w] of G4) s += w * f(a + (i + (1 + g) / 2) * h); return s * h; };
/** Riemann’s strips: n strips of equal height parallel to the x-axis. Each gives its integral of f, by winding number and with every point once. */
export function strips(C, n, f) {
  const [lo, hi] = extent(C, 1), h = (hi - lo) / n, rows = [], by = {}; let sum = 0, once = 0, area = 0;
  for (let j = 0; j < n; j++) { const y = lo + (j + 0.5) * h, parts = cut(C, y); let q = 0; for (const [a, b, w] of parts) { const s = across((x) => f(x, y), a, b) * h; q += w * s; once += s; area += (b - a) * h; by[w] = (by[w] ?? 0) + s; } sum += q; rows.push({ y, parts, sum }); }
  return { lo, hi, h, rows, sum, once, area, by };
}
/** Fields in the plane with their curl and divergence. */
export const FIELDS = {
  bent: { F: (x, y) => [x - y * y, x * y + x], curl: (x, y) => 1 + 3 * y, div: (x) => 1 + x },
  waves: { F: (x, y) => [Math.sin(2 * y), Math.cos(1.5 * x)], curl: (x, y) => -1.5 * Math.sin(1.5 * x) - 2 * Math.cos(2 * y), div: () => 0 },
  spin: { F: (x, y) => [-y / 2, x / 2], curl: () => 1, div: () => 0 },
  slope: { F: (x, y) => [2 * x * y, x * x], curl: () => 0, div: (x, y) => 2 * y },
  cubic: { F: (x, y) => [x * x * x / 2 + y, x * y * y - 0.3 * y], curl: (x, y) => y * y - 1, div: (x, y) => 1.5 * x * x + 2 * x * y - 0.3 },
};

/* ── a jump, or a steep but smooth step ── */
/** Goes from −1 to 1 over a band of the given width round 0: 0 below the band, 1 above, smooth between (3t² − 2t³). Width 0: a jump. */
export const ramp = (s, width) => { if (!(width > 0)) return Math.sign(s); const t = clamp(s / width + 0.5, 0, 1); return 2 * t * t * (3 - 2 * t) - 1; };
const rampSum = (s, width) => { if (!(width > 0)) return Math.abs(s); if (Math.abs(s) >= width / 2) return Math.abs(s); const t = s / width + 0.5; return width * (2 * t ** 3 - t ** 4 - t + 0.5); };
/** ∮ P dx for P = ramp(y − h): exact on every edge. */
export function jumpWork(C, h, width) { let s = 0; for (let i = 0; i < C.length; i++) { const [x1, y1] = C[i], [x2, y2] = C[(i + 1) % C.length]; s += Math.abs(y2 - y1) < 1e-12 ? (x2 - x1) * ramp(y1 - h, width) : ((x2 - x1) * (rampSum(y2 - h, width) - rampSum(y1 - h, width))) / (y2 - y1); } return s; }
/** Length of the line y = h inside the curve, counted with winding numbers. */
export const chord = (C, h) => cut(C, h).reduce((s, [a, b, w]) => s + w * (b - a), 0);
/** The curl −dP/dy summed over n thin strips inside the band. With a jump there is no band, and no point where the curl is not 0. */
export function jumpInside(C, h, width, n = 60) { if (!(width > 0)) return 0; let s = 0; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; s -= ((12 * t * (1 - t)) / width) * chord(C, h + (t - 0.5) * width) * (width / n); } return s; }

/* ── tiles ── */
/** Cuts the inside of a simple counterclockwise curve by an n × n grid on [−R, R]². Every tile lists its edges; an edge between two tiles is stored once. */
export function tiles(C, n, R = 1.6) {
  const h = (2 * R) / n, col = (x) => clamp(Math.floor((x + R) / h), 0, n - 1), cells = new Map(), edges = [], cell = (i, j) => { const k = j * n + i; if (!cells.has(k)) cells.set(k, { i, j, k, area: 0, mx: 0, my: 0, edges: [] }); return cells.get(k); };
  // rim pieces: every edge of the curve, split where it meets a grid line
  for (let e = 0; e < C.length; e++) {
    const a = C[e], b = C[(e + 1) % C.length], ts = [0, 1];
    for (const k of [0, 1]) { const lo = Math.min(a[k], b[k]), hi = Math.max(a[k], b[k]); for (let g = Math.ceil((lo + R) / h); -R + g * h < hi; g++) { const t = (-R + g * h - a[k]) / (b[k] - a[k]); if (t > 1e-12 && t < 1 - 1e-12) ts.push(t); } }
    ts.sort((x, y) => x - y); const at = (t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
    for (let q = 1; q < ts.length; q++) { if (ts[q] - ts[q - 1] < 1e-12) continue; const p = at(ts[q - 1]), r = at(ts[q]); edges.push({ a: p, b: r, left: cell(col((p[0] + r[0]) / 2), col((p[1] + r[1]) / 2)), right: null }); }
  }
  // shared pieces: the grid lines inside the curve, cut at the crossing grid lines; walked upwards or to the left, so that the first-named tile is on the left
  const flip = C.map(([x, y]) => [y, x]);
  for (let g = 1; g < n; g++) { const c = -R + g * h;
    for (const [x1, x2] of cut(C, c)) for (let i = col(x1); i <= col(x2 - 1e-12); i++) { const p = Math.max(x1, -R + i * h), q = Math.min(x2, -R + (i + 1) * h); if (q - p > 1e-12) edges.push({ a: [q, c], b: [p, c], left: cell(i, g - 1), right: cell(i, g) }); }
    for (const [y1, y2] of cut(flip, c)) for (let j = col(y1); j <= col(y2 - 1e-12); j++) { const p = Math.max(y1, -R + j * h), q = Math.min(y2, -R + (j + 1) * h); if (q - p > 1e-12) edges.push({ a: [c, p], b: [c, q], left: cell(g - 1, j), right: cell(g, j) }); } }
  for (const e of edges) for (const [c, s] of [[e.left, 1], [e.right, -1]]) if (c) { const z = (s * (e.a[0] * e.b[1] - e.b[0] * e.a[1])) / 2; c.area += z; c.mx += (z * (e.a[0] + e.b[0])) / 3; c.my += (z * (e.a[1] + e.b[1])) / 3; c.edges.push([e, s]); }
  const list = [...cells.values()].filter((c) => c.area > 1e-12); for (const c of list) c.mid = [c.mx / c.area, c.my / c.area];
  const x0 = extent(C, 0), y0 = extent(C, 1), m = [(x0[0] + x0[1]) / 2, (y0[0] + y0[1]) / 2]; list.sort((p, q) => Math.hypot(p.mid[0] - m[0], p.mid[1] - m[1]) - Math.hypot(q.mid[0] - m[0], q.mid[1] - m[1]) || p.k - q.k); list.forEach((c, i) => { c.turn = i; });
  return { list, edges, h, n };
}
/** Flux of F out of every tile, and the running totals when the tiles are joined one by one: sum of the tiles, outer edge of the union, divergence × area. */
export function joined(T, { F, div }) {
  for (const e of T.edges) e.flux = outflow(F, e.a, e.b); const sum = [0], rim = [0], dens = [0];
  for (const c of T.list) { c.flux = c.edges.reduce((s, [e, g]) => s + g * e.flux, 0); sum.push(sum.at(-1) + c.flux); dens.push(dens.at(-1) + div(...c.mid) * c.area); }
  for (let k = 1; k <= T.list.length; k++) { let s = 0; for (const e of T.edges) { const L = e.left.turn < k, Rr = e.right ? e.right.turn < k : false; if (L !== Rr) s += L ? e.flux : -e.flux; } rim.push(s); }
  return { sum, rim, dens };
}
/** Flux of a point source of strength m at (x, y) out of the curve: m/2π times the angle that the curve sweeps, seen from the source. */
export function sourceFlux(C, x, y, m) { let s = 0; for (let i = 0; i < C.length; i++) { const [a, b] = C[i], [c, d] = C[(i + 1) % C.length], p = a - x, q = b - y, r = c - x, t = d - y; s += Math.atan2(p * t - q * r, p * r + q * t); } return (m * s) / TAU; }
/** Distance from a point to the curve. */
export const distance = (C, x, y) => { let d = Infinity; for (let i = 0; i < C.length; i++) { const [a, b] = C[i], [c, e] = C[(i + 1) % C.length], u = c - a, w = e - b, t = clamp(((x - a) * u + (y - b) * w) / (u * u + w * w || 1), 0, 1); d = Math.min(d, Math.hypot(a + t * u - x, b + t * w - y)); } return d; };

/* ── a ring of wind sondes ── */
export const RING = 111e3; // radius in metres
/** Horizontal wind (m/s) at (x, y) in units of the ring radius: a steady wind, divergence D and rotation Z (1/s), and a bend B (m/s) that no plane fits. */
export const wind = ({ D, Z = 2e-5, B = 0, U = -7, V = -2 }) => (x, y) => [U + (RING * (D * x - Z * y)) / 2 + B * x * y, V + (RING * (D * y + Z * x)) / 2 + B * (x * x - y * y)];
/** Mean divergence from sondes at the angles A (radians), with winds W: from the mean outward wind, and from the best linear wind. */
export function divergence(A, W) {
  const n = A.length, out = A.map((a, i) => W[i][0] * Math.cos(a) + W[i][1] * Math.sin(a)), ring = (2 / RING) * (out.reduce((s, x) => s + x, 0) / n);
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], r = [[0, 0, 0], [0, 0, 0]];
  A.forEach((a, i) => { const p = [1, Math.cos(a), Math.sin(a)]; for (let j = 0; j < 3; j++) { for (let k = 0; k < 3; k++) M[j][k] += p[j] * p[k]; r[0][j] += p[j] * W[i][0]; r[1][j] += p[j] * W[i][1]; } });
  const solve = (b) => { const m = M.map((q, i) => [...q, b[i]]); for (let i = 0; i < 3; i++) { let p = i; for (let j = i + 1; j < 3; j++) if (Math.abs(m[j][i]) > Math.abs(m[p][i])) p = j; [m[i], m[p]] = [m[p], m[i]]; for (let j = 0; j < 3; j++) if (j !== i) { const f = m[j][i] / m[i][i]; for (let k = i; k < 4; k++) m[j][k] -= f * m[i][k]; } } return m.map((q, i) => q[3] / q[i]); };
  const u = solve(r[0]), w = solve(r[1]); return { out, ring, fit: (u[1] + w[2]) / RING, u, w };
}

/* ── signed area ── */
/** The terms ½(x_i y_{i+1} − x_{i+1} y_i), taken from the origin o. */
export const terms = (P, o = [0, 0]) => P.map((p, i) => { const q = P[(i + 1) % P.length]; return ((p[0] - o[0]) * (q[1] - o[1]) - (q[0] - o[0]) * (p[1] - o[1])) / 2; });
export const shoelace = (P) => terms(P, P[0]).reduce((s, x) => s + x, 0);
/** Area of the regions of each winding number, without the shoelace: slabs between the heights of all corners and crossings, where every edge is straight and none cross. */
export function regions(P) {
  const ys = P.map((p) => p[1]), n = P.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = P[i], b = P[(i + 1) % n], c = P[j], d = P[(j + 1) % n], den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (!den) continue; const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den, u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den; if (t > 0 && t < 1 && u > 0 && u < 1) ys.push(a[1] + t * (b[1] - a[1])); }
  ys.sort((a, b) => a - b); const by = {}; for (let i = 1; i < ys.length; i++) { const h = ys[i] - ys[i - 1]; if (h < 1e-12) continue; for (const [a, b, w] of cut(P, (ys[i] + ys[i - 1]) / 2)) by[w] = (by[w] ?? 0) + (b - a) * h; }
  for (const w of Object.keys(by)) if (by[w] < 1e-9) delete by[w]; return by;
}
export const total = (by) => Object.entries(by).reduce((s, [w, a]) => s + Number(w) * a, 0);
/** The same sum in numbers with 24 binary digits (32-bit), every product and sum rounded. */
export function short(P, shift, bits = 32) {
  const f = bits === 32 ? Math.fround : (x) => x, Q = P.map((p) => p.map(f)), o = shift ? Q[0] : [0, 0], S = Q.map((p) => [f(p[0] - o[0]), f(p[1] - o[1])]); let s = 0;
  const rows = S.map((p, i) => { const q = S[(i + 1) % S.length], a = f(p[0] * q[1]), b = f(q[0] * p[1]), d = f(a - b); s = f(s + d); return { a, b, d, exact: p[0] * q[1] - q[0] * p[1] }; }); return { rows, area: f(s / 2) };
}
/** Step between neighbouring numbers near x: 24 or 53 binary digits. */
export const ulp = (x, bits = 32) => 2 ** (Math.floor(Math.log2(Math.abs(x))) - (bits === 32 ? 23 : 52));

/* ── maps ── */
const A = 6378.137, E2 = 0.00669438002290, E = Math.sqrt(E2); // GRS80 ellipsoid, km
/** Distance from the equator on the equal-area cylinder, for unit radius. */
const qOf = (lat) => { const s = Math.sin(lat * RAD); return ((1 - E2) * (s / (1 - E2 * s * s) - Math.log((1 - E * s) / (1 + E * s)) / (2 * E))) / 2; };
export const DEGREE = 111.2; // km for one degree, the usual rough figure
/** Three ways to put longitude and latitude on paper, in km. 'area' keeps every area; it is stretched so that shapes are right at the middle latitude. */
export function mapped(ring, kind) {
  const [a, b] = extent(ring, 1), [l0, l1] = extent(ring, 0), mid = (a + b) / 2, lon = (l0 + l1) / 2, s = Math.sin(mid * RAD), k = Math.cos(mid * RAD) / Math.sqrt(1 - E2 * s * s);
  return ring.map(([x, y]) => (kind === 'square' ? [(x - lon) * DEGREE, (y - mid) * DEGREE] : kind === 'squeezed' ? [(x - lon) * DEGREE * Math.cos(mid * RAD), (y - mid) * DEGREE] : [(x - lon) * RAD * A * k, ((qOf(y) - qOf(mid)) * A) / k]));
}
/** Keep n of the corners, evenly by number. */
export const thin = (ring, n) => Array.from({ length: n }, (_, i) => ring[Math.floor((i * ring.length) / n)]);

/* ── the polar planimeter ── */
/** Elbow for a tracer at T; the pole is at 0. side = 1 or −1: which way the elbow bends. Null if the arms cannot reach. */
export function elbow([x, y], a, l, side) { const d = Math.hypot(x, y); if (d > a + l || d < Math.abs(a - l) || d === 0) return null; const g = Math.atan2(y, x) + side * Math.acos(clamp((a * a + d * d - l * l) / (2 * a * d), -1, 1)), Q = [a * Math.cos(g), a * Math.sin(g)]; return { Q, u: [(x - Q[0]) / l, (y - Q[1]) / l] }; }
/** Follows the closed curve C (points in cm, pole at 0), n steps for each edge. roll: motion of the wheel across the arm; slip: along the arm, added up without sign; drift: along the arm, with sign. */
export function trace(C, { a, l, c, side = 1 }, steps = 4) {
  const roll = [0], slip = [0], turn = [0], drift = [0]; let before = null, r = 0, s = 0, t = 0, g = 0, ok = true;
  for (let i = 0; i < C.length; i++) { const p = C[i], q = C[(i + 1) % C.length];
    for (let j = i ? 1 : 0; j <= steps; j++) { const e = elbow([p[0] + (j / steps) * (q[0] - p[0]), p[1] + (j / steps) * (q[1] - p[1])], a, l, side); if (!e) { ok = false; break; } const W = [e.Q[0] + c * e.u[0], e.Q[1] + c * e.u[1]];
      if (before) { const m = [e.u[0] + before.u[0], e.u[1] + before.u[1]], k = Math.hypot(...m), dx = W[0] - before.W[0], dy = W[1] - before.W[1], along = (m[0] * dx + m[1] * dy) / k; r += (m[0] * dy - m[1] * dx) / k; s += Math.abs(along); g += along; t += Math.atan2(before.u[0] * e.u[1] - before.u[1] * e.u[0], before.u[0] * e.u[0] + before.u[1] * e.u[1]); } before = { W, u: e.u }; }
    if (!ok) break; roll.push(r); slip.push(s); turn.push(t); drift.push(g); }
  return { ok, roll, slip, turn, drift };
}
/** Area of the circle on which the wheel does not turn. */
export const baseArea = (a, l, c) => PI * (a * a + l * l - 2 * c * l);
/** What a wheel with a crooked axis records on the same tour. */
export const crooked = (R, angle) => R.roll.at(-1) * Math.cos(angle) - R.drift.at(-1) * Math.sin(angle);
export const blob = (x, y, s, n = 720) => seq(0, TAU, n, (t) => { const r = s * (1 + 0.3 * Math.cos(3 * t) + 0.15 * Math.sin(2 * t)); return [x + r * Math.cos(t), y + r * Math.sin(t)]; }).slice(0, -1);
export const flower = (r, w, dx = 0, n = 720) => seq(0, TAU, n, (t) => { const q = r * (1 + w * Math.cos(3 * t)); return [dx + q * Math.cos(t), q * Math.sin(t)]; }).slice(0, -1);
