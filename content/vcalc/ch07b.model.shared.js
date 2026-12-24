// Models for VCALC 7.5 (Green's theorem with holes), 7.6 (circulation round a puncture) and 7.7 (Cauchy's theorem via Green).
// Edge integrals and area integrals are always computed in two separate ways: Gauss quadrature along the edge, and Gauss quadrature over strips of the region.
export const TAU = 2 * Math.PI;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/** Gauss–Legendre, 5 points on [0, 1]: exact for polynomials up to degree 9. */
const GN = [0.04691007703066802, 0.23076534494715845, 0.5, 0.7692346550528415, 0.953089922969332], GW = [0.11846344252809454, 0.23931433524968324, 0.28444444444444444, 0.23931433524968324, 0.11846344252809454];
export const gauss = (f, a, b) => { let s = 0; for (let i = 0; i < 5; i++) s += GW[i] * f(a + (b - a) * GN[i]); return s * (b - a); };
const panels = (f, a, b, n) => { let s = 0; for (let i = 0; i < n; i++) s += gauss(f, a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n); return s; };

/* ── integrals along a curve ── */
const near = (p, points) => { let d = Infinity; for (const q of points) d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1])); return d; };
/** ∫ F·dr along r(t), t from a to b, with velocity d(t). Pieces longer than 0.3 times their distance to a singular point are halved. */
export function lineIntegral(F, r, d, a, b, singular = [], depth = 0) {
  if (singular.length && depth < 40) { const m = (a + b) / 2, q = r(m), long = Math.hypot(...d(m)) * Math.abs(b - a); if (long > 0.3 * near(q, singular)) return lineIntegral(F, r, d, a, m, singular, depth + 1) + lineIntegral(F, r, d, m, b, singular, depth + 1); }
  return gauss((t) => { const f = F(...r(t)), u = d(t); return f[0] * u[0] + f[1] * u[1]; }, a, b);
}
/** The same along the straight segment from p to q. */
export const segment = (F, p, q, singular) => { const u = [q[0] - p[0], q[1] - p[1]]; return lineIntegral(F, (t) => [p[0] + t * u[0], p[1] + t * u[1]], () => u, 0, 1, singular); };
/** Sums so far along a closed polygon: n + 1 values, the first is 0. */
export function running(F, loop, singular = []) { const out = [0]; loop.forEach((p, i) => out.push(out[i] + segment(F, p, loop[(i + 1) % loop.length], singular))); return out; }
export const arc = (c, r, a, b) => ({ r: (t) => { const w = a + (b - a) * t; return [c[0] + r * Math.cos(w), c[1] + r * Math.sin(w)]; }, d: (t) => { const w = a + (b - a) * t; return [-r * Math.sin(w) * (b - a), r * Math.cos(w) * (b - a)]; } });
/** Once round a circle, counterclockwise. */
export const roundCircle = (F, c, r, singular = []) => { const A = arc(c, r, 0, TAU); let s = 0; for (let i = 0; i < 48; i++) s += lineIntegral(F, A.r, A.d, i / 48, (i + 1) / 48, singular); return s; };

/* ── polygons ── */
export const signedArea = (loop) => { const [x0, y0] = loop[0]; let s = 0; loop.forEach((p, i) => { const q = loop[(i + 1) % loop.length]; s += (p[0] - x0) * (q[1] - y0) - (q[0] - x0) * (p[1] - y0); }); return s / 2; };
/** Winding number of a closed polygon round p, by counting signed crossings of the ray to the right of p. */
export function winding(loop, p) { let n = 0; loop.forEach((a, i) => { const b = loop[(i + 1) % loop.length]; if (a[1] <= p[1] !== b[1] <= p[1]) { const x = a[0] + ((p[1] - a[1]) * (b[0] - a[0])) / (b[1] - a[1]); if (x > p[0]) n += b[1] > a[1] ? 1 : -1; } }); return n; }
export const gap = (loop, p) => { let d = Infinity; loop.forEach((a, i) => { const b = loop[(i + 1) % loop.length], u = [b[0] - a[0], b[1] - a[1]], l = u[0] ** 2 + u[1] ** 2, t = l ? clamp(((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / l, 0, 1) : 0; d = Math.min(d, Math.hypot(a[0] + t * u[0] - p[0], a[1] + t * u[1] - p[1])); }); return d; };
/** ∬ n·g dA, where n is the total winding number of the closed polygons: strips between neighbouring heights of the corners. */
export function areaIntegral(loops, g) {
  const E = [], ys = []; for (const L of loops) L.forEach((a, i) => { const b = L[(i + 1) % L.length]; ys.push(a[1]); if (a[1] !== b[1]) E.push(a[1] < b[1] ? [a[1], b[1], a[0], b[0], 1] : [b[1], a[1], b[0], a[0], -1]); });
  ys.sort((a, b) => a - b); let sum = 0;
  for (let k = 1; k < ys.length; k++) { const y0 = ys[k - 1], y1 = ys[k]; if (y1 - y0 < 1e-13) continue; const live = E.filter((e) => e[0] <= y0 && e[1] >= y1);
    sum += gauss((y) => { const X = live.map((e) => [e[2] + ((y - e[0]) * (e[3] - e[2])) / (e[1] - e[0]), e[4]]).sort((a, b) => b[0] - a[0]); let n = 0, s = 0; for (let i = 0; i + 1 < X.length; i++) { n += X[i][1]; if (n) s += n * gauss((x) => g(x, y), X[i + 1][0], X[i][0]); } return s; }, y0, y1); }
  return sum;
}
/** A smooth closed curve through the given points (Catmull–Rom), as a polygon that keeps the points themselves. */
export function smooth(pts, k = 24) { const n = pts.length, out = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((j) => pts[(i + j + n) % n]); for (let q = 0; q < k; q++) { const t = q / k; out.push([0, 1].map((w) => 0.5 * (2 * b[w] + (c[w] - a[w]) * t + (2 * a[w] - 5 * b[w] + 4 * c[w] - d[w]) * t * t + (3 * b[w] - a[w] - 3 * c[w] + d[w]) * t ** 3))); } } return out; }

/* ── 7.5 ── */
export const R = 2, HOLES = [{ at: [0.8, 0], r: 0.5 }, { at: [-0.7, 0.6], r: 0.4 }];
export const VORTICES = [{ at: [0.8, 0], g: 3 }, { at: [-0.7, 0.6], g: -1 }];
export const FIELDS = {
  cubic: { F: (x, y) => [-(y ** 3), x ** 3], curl: (x, y) => 3 * (x * x + y * y), singular: [] },
  vortices: { F: (x, y) => { let p = -y / 2, q = x / 2; for (const { at, g } of VORTICES) { const a = x - at[0], b = y - at[1], s = g / (TAU * (a * a + b * b)); p -= s * b; q += s * a; } return [p, q]; }, curl: () => 1, singular: VORTICES.map((w) => w.at) },
};
export const EDGE = 0.1; // least distance kept between a hole and the next edge
/** Push the two holes back until they lie inside the disc and apart. The first argument that was moved gives way. */
export function settle(c, r, moved = 1) {
  const p = c.map((q) => [...q]), inside = (i) => { const l = Math.hypot(...p[i]), most = R - EDGE - r[i]; if (l > most) { p[i][0] *= most / l; p[i][1] *= most / l; } };
  inside(0); inside(1); const need = r[0] + r[1] + EDGE, other = 1 - moved;
  for (let k = 0; k < 400; k++) { let u = [p[moved][0] - p[other][0], p[moved][1] - p[other][1]], l = Math.hypot(...u); if (l >= need - 1e-9) break; if (l < 1e-9) { u = [0, 1]; l = 1; } const s = (need - l + 1e-6) / l, w = k < 60 ? 1 : 0.5; p[moved] = [p[moved][0] + w * s * u[0], p[moved][1] + w * s * u[1]]; if (w < 1) p[other] = [p[other][0] - w * s * u[0], p[other][1] - w * s * u[1]]; if (k > 30) p[moved][1] += 0.01; inside(moved); inside(other); }
  return Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) >= need - 1e-6 ? p : HOLES.map((h) => [...h.at]); // cornered: back to the start places
}
/** ∬ over the disc without the holes, by strips. */
export function regionIntegral(g, holes) {
  const cuts = [-R, R, ...holes.flatMap((h) => [h.at[1] - h.r, h.at[1] + h.r])].sort((a, b) => a - b); let sum = 0;
  for (let k = 1; k < cuts.length; k++) { const a = cuts[k - 1], b = cuts[k]; if (b - a < 1e-13) continue; const m = (a + b) / 2, h = (b - a) / 2;
    sum += panels((t) => { const y = m + h * Math.sin(t), half = (q, r) => Math.sqrt(Math.max(0, r * r - (y - q) ** 2)), w = half(0, R), ends = [-w, ...holes.filter((o) => Math.abs(y - o.at[1]) < o.r).map((o) => [o.at[0] - half(o.at[1], o.r), o.at[0] + half(o.at[1], o.r)]).sort((p, q) => p[0] - q[0]).flat(), w]; let s = 0; for (let i = 0; i < ends.length; i += 2) s += gauss((x) => g(x, y), ends[i], ends[i + 1]); return s * h * Math.cos(t); }, -Math.PI / 2, Math.PI / 2, 24); }
  return sum;
}
export const boundary = (name, holes) => { const { F, singular } = FIELDS[name]; return [roundCircle(F, [0, 0], R, singular), ...holes.map((h) => roundCircle(F, h.at, h.r, singular))]; };
/** Strength of the vortices that lie in the region, and the least distance from a vortex to an edge. */
export const loose = (name, holes) => (name === 'cubic' ? { left: 0, close: Infinity } : { left: VORTICES.reduce((s, w) => s + (holes.some((h) => Math.hypot(w.at[0] - h.at[0], w.at[1] - h.at[1]) < h.r) ? 0 : w.g), 0), close: Math.min(...VORTICES.flatMap((w) => holes.map((h) => Math.abs(Math.hypot(w.at[0] - h.at[0], w.at[1] - h.at[1]) - h.r)))) });
/** The region cut open: one closed walk with the region on the left. The upper hole is joined to the outer edge upwards, the lower one downwards; g is half the width of a cut. */
export function cutWalk(name, holes, g, n = 60) {
  const { F, curl, singular } = FIELDS[name], low = holes[0].at[1] <= holes[1].at[1] ? 0 : 1, up = 1 - low, L = holes[low], U = holes[up], top = (x) => Math.sqrt(R * R - x * x), dip = (h) => Math.sqrt(h.r * h.r - g * g), on = (x, y) => Math.atan2(y, x), turn = (a, b) => (b <= a ? b + TAU : b);
  const line = (p, q) => ({ r: (t) => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])], d: () => [q[0] - p[0], q[1] - p[1]] }), xu = U.at[0], xl = L.at[0], yu = U.at[1] + dip(U), yl = L.at[1] - dip(L), ang = Math.asin(g / U.r), bng = Math.asin(g / L.r);
  const a0 = on(xl + g, -top(xl + g)), a1 = turn(a0, on(xu + g, top(xu + g))), a2 = turn(a0, on(xu - g, top(xu - g))), a3 = turn(a2, on(xl - g, -top(xl - g))), C = [0, 0];
  const parts = [['outer', arc(C, R, a0, a1)], [`cut${up}`, line([xu + g, top(xu + g)], [xu + g, yu])], [`hole${up}`, arc(U.at, U.r, Math.PI / 2 - ang, Math.PI / 2 + ang - TAU)], [`cut${up}`, line([xu - g, yu], [xu - g, top(xu - g)])], ['outer', arc(C, R, a2, a3)], [`cut${low}`, line([xl - g, -top(xl - g)], [xl - g, yl])], [`hole${low}`, arc(L.at, L.r, -Math.PI / 2 - bng, -Math.PI / 2 + bng - TAU)], [`cut${low}`, line([xl + g, yl], [xl + g, -top(xl + g)])]];
  let s = 0, sum = 0; const pieces = parts.map(([who, c]) => { const pts = [], from = sum; let last = null; for (let i = 0; i <= n; i++) { const p = c.r(i / n); if (last) { s += Math.hypot(p[0] - last[0], p[1] - last[1]); sum += lineIntegral(F, c.r, c.d, (i - 1) / n, i / n, singular); } pts.push([p[0], p[1], s, sum]); last = p; } return { who, pts, sum: sum - from }; });
  const strip = (x0, lo, hi) => panels((x) => gauss((y) => curl(x, y), lo(x), hi(x)), x0 - g, x0 + g, 16), bow = (h) => (x) => Math.sqrt(Math.max(0, h.r ** 2 - (x - h.at[0]) ** 2));
  const area = regionIntegral(curl, holes) - (g > 0 ? strip(xu, (x) => U.at[1] + bow(U)(x), top) + strip(xl, (x) => -top(x), (x) => L.at[1] - bow(L)(x)) : 0);
  const cutGap = singular.length ? Math.min(...singular.map(([x, y]) => Math.min(...[[xu, yu, top(xu + g)], [xl, -top(xl + g), yl]].flatMap(([c, lo, hi]) => [c - g, c + g].map((e) => (Math.hypot(x - e, y - clamp(y, lo, hi)))))))) : Infinity;
  // a vortex between the two sides of a cut is outside the cut region
  const between = singular.length ? VORTICES.filter(({ at: [x, y] }) => Math.hypot(x, y) < R && [[U, 1], [L, -1]].some(([h, way]) => Math.abs(x - h.at[0]) < g && way * (y - h.at[1]) > 0 && Math.hypot(x - h.at[0], y - h.at[1]) > h.r)) : [];
  return { pieces, length: s, sum, area, cutGap, low, up, between: between.length, left: loose(name, holes).left - between.reduce((q, w) => q + w.g, 0) };
}
/** Longitude and latitude (degrees) to km on an equal-area map (cylinder on the GRS 80 ellipsoid), measured from the middle of the ring; the picture keeps areas, not shapes. */
export function equalArea(rings) { const a = 6378.137, f = 1 / 298.257222101, e2 = f * (2 - f), e = Math.sqrt(e2), rad = Math.PI / 180, q = (p) => (1 - e2) * (Math.sin(p) / (1 - e2 * Math.sin(p) ** 2) + Math.atanh(e * Math.sin(p)) / e), lat = rings[0].map((p) => p[1]), lon = rings[0].map((p) => p[0]), mid = ((Math.min(...lat) + Math.max(...lat)) / 2) * rad, L0 = (Math.min(...lon) + Math.max(...lon)) / 2, k = Math.cos(mid) / Math.sqrt(1 - e2 * Math.sin(mid) ** 2); // stretched so that shapes are right at the middle latitude
  return rings.map((r) => r.map(([l, p]) => [a * k * (l - L0) * rad, (a * (q(p * rad) - q(mid))) / 2 / k])); }

/* ── 7.6 ── */
export const P0 = [-0.9, 0], P1 = [0.9, 0];
const at = (p, f) => (x, y) => f(x - p[0], y - p[1]);
const VORTEX = (x, y) => { const r = x * x + y * y; return [-y / r, x / r]; };
export const PUNCTURED = {
  vortex: { F: at(P0, VORTEX), points: [P0], gamma: [TAU] },
  source: { F: at(P0, (x, y) => { const r = x * x + y * y; return [x / r, y / r]; }), points: [P0], gamma: [0] },
  dipole: { F: at(P0, (x, y) => { const r = (x * x + y * y) ** 2; return [(x * x - y * y) / r, (2 * x * y) / r]; }), points: [P0], gamma: [0] },
  two: { F: (x, y) => { const a = VORTEX(x - P0[0], y - P0[1]), b = VORTEX(x - P1[0], y - P1[1]); return [a[0] - b[0] / 2, a[1] - b[1] / 2]; }, points: [P0, P1], gamma: [TAU, -Math.PI] },
};
const ring = (n, f) => Array.from({ length: n }, (_, i) => f((TAU * i) / n));
/** Eight points for each ready-made loop. */
export const LOOPS = {
  once: ring(8, (t) => [P0[0] + (1.05 + 0.18 * Math.cos(2 * t + 0.6)) * Math.cos(t), 0.1 + (1.05 + 0.18 * Math.cos(2 * t + 0.6)) * Math.sin(t)]),
  beside: ring(8, (t) => [1.5 + 0.75 * Math.cos(t), 0.95 + 0.6 * Math.sin(t)]),
  twice: ring(8, (t) => { const r = 0.98 + 0.42 * Math.cos(t); return [P0[0] + r * Math.cos(2 * t), 0.05 + r * Math.sin(2 * t)]; }),
  through: ring(8, (t) => { const w = t - (9 * TAU) / 16, m = (9 * Math.cos(TAU / 16) - Math.cos((3 * TAU) / 16)) / 8; return [P0[0] + m - Math.cos(w), -Math.sin(w)]; }), // the smooth curve meets P0 half-way between two of the points, so no handle covers it
  eight: ring(8, (t) => [1.75 * Math.cos(t + TAU / 16), 1.25 * Math.sin(2 * (t + TAU / 16))]).reverse(),
};
/** Loop integral of a punctured field, leaving out the parts within `skip` of a puncture (0 = nothing left out). */
export function withoutNear(F, loop, p, skip) { let s = 0; loop.forEach((a, i) => { const b = loop[(i + 1) % loop.length], u = [b[0] - a[0], b[1] - a[1]], w = [a[0] - p[0], a[1] - p[1]], A = u[0] ** 2 + u[1] ** 2, B = u[0] * w[0] + u[1] * w[1], C = w[0] ** 2 + w[1] ** 2 - skip * skip, D = B * B - A * C, go = (t0, t1) => { if (t1 > t0) s += segment(F, [a[0] + t0 * u[0], a[1] + t0 * u[1]], [a[0] + t1 * u[0], a[1] + t1 * u[1]], [p]); }; if (!A) return; if (D <= 0) return go(0, 1); const e = Math.sqrt(D); go(0, clamp((-B - e) / A, 0, 1)); go(clamp((-B + e) / A, 0, 1), 1); }); return s; }
/** Two circles: how they lie to each other. */
export function pose(a, ra, b, rb) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]), t = 1e-9; return d > ra + rb + t ? 'apart' : d < Math.abs(ra - rb) - t ? 'nested' : d < t && Math.abs(ra - rb) < t ? 'same' : Math.abs(d - ra - rb) <= t || Math.abs(d - Math.abs(ra - rb)) <= t ? 'touch' : 'cross'; }
export const CENTRAL = { F: VORTEX, points: [[0, 0]] };
/** Vortex with a core: circulation TAU (1 − exp(−r²/c²)) on the circle of radius r. c = 0 gives the bare vortex. */
export const coreShare = (r, c) => (c > 0 ? -Math.expm1(-(r * r) / (c * c)) : 1);
export const coreField = (c) => (x, y) => { const s = x * x + y * y; if (!s) return c > 0 ? [0, 0] : [NaN, NaN]; const k = c > 0 ? -Math.expm1(-s / (c * c)) / s : 1 / s; return [-y * k, x * k]; };
export const coreCurl = (c) => (x, y) => (c > 0 ? (2 / (c * c)) * Math.exp(-(x * x + y * y) / (c * c)) : 0);
/** ∬ of the curl over the ring a < r < b, in polar strips. */
export const ringCurl = (c, a, b) => { const g = coreCurl(c); return c > 0 ? panels((r) => r * TAU * g(r, 0), a, b, 40) : 0; };

/* ── 7.7 ── */
const O = [0, 0];
/** f(x, y, s) → [u, v]; the four partial derivatives [u_x, u_y, v_x, v_y]. */
export const FUNCTIONS = {
  square: { f: (x, y) => [x * x - y * y, 2 * x * y], d: (x, y) => [2 * x, -2 * y, 2 * y, 2 * x], holo: true, poles: [] },
  exp: { f: (x, y) => [Math.exp(x) * Math.cos(y), Math.exp(x) * Math.sin(y)], d: (x, y) => { const a = Math.exp(x) * Math.cos(y), b = Math.exp(x) * Math.sin(y); return [a, -b, b, a]; }, holo: true, poles: [] },
  inverse: { f: (x, y) => { const r = x * x + y * y; return [x / r, -y / r]; }, d: (x, y) => { const r = (x * x + y * y) ** 2, a = (y * y - x * x) / r, b = (2 * x * y) / r; return [a, -b, b, a]; }, holo: true, poles: [O] },
  inverse2: { f: (x, y) => { const r = (x * x + y * y) ** 2; return [(x * x - y * y) / r, (-2 * x * y) / r]; }, d: (x, y) => { const r = (x * x + y * y) ** 3, a = (-2 * (x ** 3 - 3 * x * y * y)) / r, b = (2 * (3 * x * x * y - y ** 3)) / r; return [a, -b, b, a]; }, holo: true, poles: [O] },
  bar: { f: (x, y) => [x, -y], d: () => [1, 0, 0, -1], holo: false, poles: [] },
  abs2: { f: (x, y) => [x * x + y * y, 0], d: (x, y) => [2 * x, 2 * y, 0, 0], holo: false, poles: [] },
  mix: { f: (x, y, s) => [x * x - y * y + s * x, 2 * x * y - s * y], d: (x, y, s) => [2 * x + s, -2 * y, 2 * y, 2 * x - s], holo: false, poles: [] },
};
export const isHolo = (k, s) => FUNCTIONS[k].holo || (k === 'mix' && s === 0);
/** f dz = (u dx − v dy) + i (v dx + u dy): the two real fields. */
export const realField = (k, s) => { const { f } = FUNCTIONS[k]; return (x, y) => { const [u, v] = f(x, y, s); return [u, -v]; }; };
export const imagField = (k, s) => { const { f } = FUNCTIONS[k]; return (x, y) => { const [u, v] = f(x, y, s); return [v, u]; }; };
/** Integrands of the two area integrals; `part` 1 or 2 gives one term only, 0 both. */
export const greenReal = (k, s, part = 0) => { const { d } = FUNCTIONS[k]; return (x, y) => { const [, uy, vx] = d(x, y, s); return part === 1 ? -vx : part === 2 ? -uy : -vx - uy; }; };
export const greenImag = (k, s, part = 0) => { const { d } = FUNCTIONS[k]; return (x, y) => { const [ux, , , vy] = d(x, y, s); return part === 1 ? ux : part === 2 ? -vy : ux - vy; }; };
export const SHAPES = {
  blob: ring(8, (t) => { const r = 1.05 + 0.16 * Math.cos(2 * t - 0.5) + 0.1 * Math.sin(3 * t); return [0.45 + r * Math.cos(t), 0.2 + r * Math.sin(t)]; }),
  circle: ring(8, (t) => [1.2 * Math.cos(t), 1.2 * Math.sin(t)]),
  eight: ring(8, (t) => [-0.3 + 1.6 * Math.cos(t + TAU / 16), 1.1 * Math.sin(2 * (t + TAU / 16))]).reverse(),
};
export const HALF = 2; // the small squares fill |x|, |y| < HALF
/** Loop integral of f dz round each small square, divided by 2i × its area: the mean of ∂f/∂z̄ over the square. */
export function squares(k, s, n) { const h = (2 * HALF) / n, A = realField(k, s), B = imagField(k, s), { poles } = FUNCTIONS[k], out = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = -HALF + i * h, y = -HALF + j * h, q = [[x, y], [x + h, y], [x + h, y + h], [x, y + h]], re = running(A, q, poles)[4], im = running(B, q, poles)[4]; out.push({ x: x + h / 2, y: y + h / 2, h, q, value: [im / (2 * h * h), -re / (2 * h * h)], pole: poles.some((p) => Math.abs(p[0] - x - h / 2) < h / 2 && Math.abs(p[1] - y - h / 2) < h / 2) }); } return out; }
