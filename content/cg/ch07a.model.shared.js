// Computational Geometry, chapter 7 (7.1, 7.3, 7.4, 7.5): curves, cascades, hulls, division. Points are [x, y].
// Convention of the chapter: degree n (or p), control points P_0 … P_n, parameter t in [0, 1].
import { hull2, inConvex } from './ch02.shared.js';

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(i === n ? b : a + ((b - a) * i) / n, i));
export const add = (p, q, k = 1) => [p[0] + k * q[0], p[1] + k * q[1]];
export const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
export const mul = (k, p) => [k * p[0], k * p[1]];
export const len = (p) => Math.hypot(p[0], p[1]);
export const crossp = (p, q) => p[0] * q[1] - p[1] * q[0];
export const mix = (p, q, t) => [(1 - t) * p[0] + t * q[0], (1 - t) * p[1] + t * q[1]];
export const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };

/* ── 7.1 ── */
/** One bend of road, q(u) = (4u, 1.1 sin 2πu), with its first two derivatives. */
const W = 2 * Math.PI, AMP = 1.1;
export const road = (u) => [4 * u, AMP * Math.sin(W * u)];
export const road1 = (u) => [4, AMP * W * Math.cos(W * u)];
export const road2 = (u) => [0, -AMP * W * W * Math.sin(W * u)];
/** Composite Simpson rule. */
export function simpson(f, a, b, n = 400) { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; }
export const ROAD_LENGTH = simpson((u) => len(road1(u)), 0, 1, 2000);
/** u = t + a t(1 − t): regular for |a| < 1; for a = ±1 it stands still at one end. Returns [u, u', u'']. */
export const bentClock = (a) => (t) => [t + a * t * (1 - t), 1 + a * (1 - 2 * t), -2 * a];
const CELLS = 400, TABLE = (() => { const S = [0]; for (let i = 0; i < CELLS; i++) S.push(S[i] + simpson((u) => len(road1(u)), i / CELLS, (i + 1) / CELLS, 4)); return S; })();
/** The clock that makes the speed constant: s(u) = L t, inverted by Newton's method. */
export function evenClock(t) {
  const want = clamp(t, 0, 1) * TABLE[CELLS]; let i = 0; while (i < CELLS - 1 && TABLE[i + 1] < want) i++;
  let u = i / CELLS; for (let k = 0; k < 6; k++) u = clamp(u - (TABLE[i] + simpson((x) => len(road1(x)), i / CELLS, u, 4) - want) / len(road1(u)), 0, 1);
  const a = road1(u), b = road2(u), v = len(a), L = TABLE[CELLS]; return [u, L / v, (-L * L * (a[0] * b[0] + a[1] * b[1])) / v ** 4];
}
/** Position, velocity and acceleration of r(t) = q(u(t)) by the chain rule. */
export function ride(clock, t) { const [u, u1, u2] = clock(t), a = road1(u), b = road2(u); return { u, rate: u1, at: road(u), vel: mul(u1, a), acc: add(mul(u1 * u1, b), a, u2), plain: a }; }
export const curvature = (vel, acc) => crossp(vel, acc) / len(vel) ** 3;

/** r(t) = (t³ + bt, t²): b = 0 is the cusp of Barsky and DeRose, b > 0 a hump, b < 0 a loop. */
export const cusp = (b, t) => ({ at: [t ** 3 + b * t, t * t], vel: [3 * t * t + b, 2 * t], acc: [6 * t, 2] });

/** Two pieces that meet at J = (0, 1), each π/2 long, drawn by arc length σ from 0 to π/2; each returns point, unit tangent, second derivative. */
export const PIECE = Math.PI / 2;
const lineIn = (s) => [[s - PIECE, 1], [1, 0], [0, 0]], arcIn = (s) => [[-Math.cos(s), Math.sin(s)], [Math.sin(s), Math.cos(s)], [Math.cos(s), -Math.sin(s)]];
const arcOut = (s) => [[Math.sin(s), Math.cos(s)], [Math.cos(s), -Math.sin(s)], [-Math.sin(s), -Math.cos(s)]], down = (s) => [[0, 1 - s], [0, -1], [0, 0]];
export const SHAPES = { arcs: [arcIn, arcOut], bend: [lineIn, arcOut], corner: [lineIn, down] };
/** Clocks: share of the piece run, with two derivatives, at local time w in [0, end]. */
const even = (w) => [w, 1, 0];
export const CLOCKS = { even: [even, even, 1], fast: [even, (w) => [2 * w, 2, 0], 0.5], rest: [even, (w) => [w * w, 2 * w, 2], 1], stop: [(w) => [1 - (1 - w) ** 3, 3 * (1 - w) ** 2, -6 * (1 - w)], (w) => [w ** 3, 3 * w * w, 6 * w], 1] };
export function jointState(shape, clock, t) { // t in [0, 1 + end]; the instant 1 belongs to the second piece unless side is given
  return pieceState(shape, clock, t < 1 ? 0 : 1, t < 1 ? t : t - 1);
}
export function pieceState(shape, clock, k, w) { const [c, c1, c2] = CLOCKS[clock][k](w), [at, d, n] = SHAPES[shape][k](c * PIECE), v = c1 * PIECE; return { at, tangent: d, length: (k + c) * PIECE, vel: mul(v, d), acc: add(mul(v * v, n), d, c2 * PIECE), bend: crossp(d, n) }; }
/** How many derivatives agree at the joint: by the clock (C) and by arc length (G), tested up to 2. */
export function jointOrders(shape, clock) {
  const a = pieceState(shape, clock, 0, 1), b = pieceState(shape, clock, 1, 0), same = (p, q) => len(sub(p, q)) < 1e-12;
  const C = same(a.vel, b.vel) ? (same(a.acc, b.acc) ? 2 : 1) : 0, G = same(a.tangent, b.tangent) ? (Math.abs(a.bend - b.bend) < 1e-12 ? 2 : 1) : 0;
  return { C, G, arrive: a, leave: b, regular: len(a.vel) > 0 && len(b.vel) > 0 };
}

/* ── 7.3 ── */
/** All rows of de Casteljau's triangle, from the control points to the curve point. */
export function cascade(P, t) { const rows = [P]; while (rows.at(-1).length > 1) { const R = rows.at(-1), next = []; for (let i = 1; i < R.length; i++) next.push(mix(R[i - 1], R[i], t)); rows.push(next); } return rows; }
const X = new Float64Array(32), Y = new Float64Array(32); // work space of bez
export function bez(P, t) { const s = 1 - t; for (let i = 0; i < P.length; i++) { X[i] = P[i][0]; Y[i] = P[i][1]; } for (let m = P.length - 1; m > 0; m--) for (let i = 0; i < m; i++) { X[i] = s * X[i] + t * X[i + 1]; Y[i] = s * Y[i] + t * Y[i + 1]; } return [X[0], Y[0]]; }
export const bern = (n, i, t) => binom(n, i) * t ** i * (1 - t) ** (n - i);
/** Bézier's functions: f_i = b_i + b_(i+1) + … + b_n. */
export const tail = (n, i, t) => { let s = 0; for (let k = n; k >= i; k--) s += bern(n, k, t); return s; };
/** The same functions from the derivative formula Bézier printed under the name Durand, for n = 3 only (a check). */
export const DURAND3 = [(t) => 3 * t - 3 * t * t + t ** 3, (t) => 3 * t * t - 2 * t ** 3, (t) => t ** 3];

const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a < 0n ? -a : a; };
const bits = (x) => (x < 0n ? -x : x).toString(2).length;
/** Quotient of two whole numbers, rounded to a double. */
export function toDouble(a, b) {
  if (a === 0n) return 0; const neg = a < 0n !== b < 0n; if (a < 0n) a = -a; if (b < 0n) b = -b;
  const k = 66 - (bits(a) - bits(b)), q = k >= 0 ? (a << BigInt(k)) / b : a / (b << BigInt(-k)), x = Number(q | 1n) * 2 ** -k; return neg ? -x : x;
}
/** A double as whole number times a power of two: [m, e]. */
const F64 = new Float64Array(1), U64 = new BigUint64Array(F64.buffer);
export function split64(x) { F64[0] = x; const u = U64[0], e = Number((u >> 52n) & 2047n), f = u & 0xfffffffffffffn, m = e ? f | 0x10000000000000n : f; return [u >> 63n ? -m : m, (e || 1) - 1075]; }
/** p(t) = Π (t − k/n), k = 1 … n: exact coefficients in both bases, rounded once to doubles, and once more by converting the rounded ones. */
export function wilkinson(n) {
  let a = [1n]; for (let k = 1; k <= n; k++) { const b = new Array(a.length + 1).fill(0n); a.forEach((x, i) => { b[i + 1] += x; b[i] -= BigInt(k) * x; }); a = b; }
  const N = BigInt(n), D = N ** N, A = a.map((x, k) => x * N ** BigInt(k)); // coefficient of t^k is A[k] / D
  let M = 1n; const C = (m, k) => BigInt(binom(m, k)); for (let k = 0; k <= n; k++) M = (M * C(n, k)) / gcd(M, C(n, k));
  const c = seq(0, n, n, (j) => { let s = 0n; for (let k = 0; k <= j; k++) s += C(j, k) * (M / C(n, k)) * A[k]; return toDouble(s, D * M); }), power = A.map((x) => toDouble(x, D));
  const converted = seq(0, n, n, (j) => { let s = 0; for (let k = 0; k <= j; k++) s += (binom(j, k) / binom(n, k)) * power[k]; return s; });
  return { n, power, c, converted };
}
export const horner = (a, t) => { let h = 0; for (let k = a.length - 1; k >= 0; k--) h = h * t + a[k]; return h; };
export function castel(c, t) { const b = Float64Array.from(c), s = 1 - t; for (let m = b.length - 1; m > 0; m--) for (let i = 0; i < m; i++) b[i] = s * b[i] + t * b[i + 1]; return b[0]; }
/** Exact p(t) at the double t, and a function that gives the exact error of any double. */
export function exactly(n, t) {
  const [m, e] = split64(t), S = BigInt(-e), one = 1n << S, N = BigInt(n); let P = 1n; for (let k = 1n; k <= N; k++) P *= m * N - k * one;
  const D = N ** N << (S * N); return { value: toDouble(P, D), error: (x) => { const [g, h] = split64(x), num = h >= 0 ? (g << BigInt(h)) * D - P : g * D - (P << BigInt(-h)); return toDouble(num, h >= 0 ? D : D << BigInt(-h)); } };
}
export const conditions = (w, t) => { let P = 0, B = 0; for (let k = 0; k <= w.n; k++) { P += Math.abs(w.power[k]) * t ** k; B += Math.abs(w.c[k]) * bern(w.n, k, t); } return { P, B }; };
/** About 250 values of t in [0, 1] for the roots k/n: midpoints of equal cells whose borders include every root, so none is favoured; t = 1 is added. */
export const betweenRoots = (n) => { const N = n * Math.round(250 / n); return [...Array.from({ length: N }, (_, j) => (j + 0.5) / N), 1]; };
/** The three routes at the points ts: values and exact errors. */
export function routes(w, ts) { return ts.map((t) => { const x = exactly(w.n, t), h = horner(w.power, t), b = castel(w.c, t), k = castel(w.converted, t); return { t, p: x.value, h, b, k, eh: x.error(h), eb: x.error(b), ek: x.error(k), ...conditions(w, t) }; }); }

/* ── 7.4 ── */
export const hullOf = (P) => hull2(P).map((i) => P[i]);
const toSegment = (q, a, b) => { const d = sub(b, a), l = d[0] ** 2 + d[1] ** 2, k = l ? clamp(((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1]) / l, 0, 1) : 0; return len(sub(q, add(a, d, k))); };
/** Distance of q from the convex region H (0 inside). */
export function outside(H, q) { if (H.length > 2 && inConvex(H, q)) return 0; let m = Infinity; H.forEach((a, i) => { m = Math.min(m, toSegment(q, a, H[(i + 1) % H.length])); }); return m; }
/** The four blending functions of a uniform Catmull–Rom piece, which runs from P1 to P2. */
export const catmull = (t) => [(-t + 2 * t * t - t ** 3) / 2, (2 - 5 * t * t + 3 * t ** 3) / 2, (t + 4 * t * t - 3 * t ** 3) / 2, (-t * t + t ** 3) / 2];
export const bernShares = (n) => (t) => seq(0, n, n, (i) => bern(n, i, t));
/** Shares of a rational quadratic with weights 1, w, 1. */
export const conicShares = (w) => (t) => { const a = (1 - t) ** 2, b = 2 * w * t * (1 - t), c = t * t, d = a + b + c; return [a / d, b / d, c / d]; };
export const blend = (P, s) => { let x = 0, y = 0; s.forEach((k, i) => { x += k * P[i][0]; y += k * P[i][1]; }); return [x, y]; };
export const boxOf = (P) => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, y] of P) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); } return [a, b, c, d]; };
/** Real roots in (0, 1) of A t² + B t + C, without cancellation. */
export function roots01(A, B, C) { const keep = (x) => x.filter((t) => t > 0 && t < 1); if (A === 0) return B === 0 ? [] : keep([-C / B]); const D = B * B - 4 * A * C; if (D < 0) return []; const q = -(B + (B < 0 ? -1 : 1) * Math.sqrt(D)) / 2; return keep(q === 0 ? [0] : [q / A, C / q]); }
/** The exact box of a cubic: end points and the places where x' or y' is zero. */
export function exactBox(P) { const at = [P[0], P[3]]; for (const k of [0, 1]) { const [a, b, c] = [1, 2, 3].map((i) => P[i][k] - P[i - 1][k]); roots01(a - 2 * b + c, 2 * (b - a), a).forEach((t) => at.push(bez(P, t))); } return boxOf(at); }
export const corners = ([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]];
/** The box of the control points along the chord P0P3, as four corners. */
export function turnedBox(P) { const d = sub(P.at(-1), P[0]), l = len(d) || 1, e = l > 1e-9 ? mul(1 / l, d) : [1, 0], f = [-e[1], e[0]], Q = P.map((p) => [p[0] * e[0] + p[1] * e[1], p[0] * f[0] + p[1] * f[1]]); return corners(boxOf(Q)).map(([x, y]) => add(mul(x, e), f, y)); }
/** Do two convex polygons share a point? Separating axes; touching counts. */
export function convexMeet(A, B) {
  for (const [P, Q] of [[A, B], [B, A]]) for (let i = 0; i < P.length; i++) { const e = sub(P[(i + 1) % P.length], P[i]); for (const n of P.length > 2 ? [[e[1], -e[0]]] : [[e[1], -e[0]], e]) { let a = -Infinity, b = Infinity; for (const p of P) a = Math.max(a, p[0] * n[0] + p[1] * n[1]); for (const q of Q) b = Math.min(b, q[0] * n[0] + q[1] * n[1]); if (b > a) return false; } }
  return true;
}
/** Does the cubic meet the box? Halving with box tests, down to pieces of 1e-7. */
export function curveMeets(P, r) { const b = boxOf(P); if (b[0] > r[2] || b[2] < r[0] || b[1] > r[3] || b[3] < r[1]) return false; const inside = (p) => p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3]; if (inside(P[0]) || inside(P.at(-1))) return true; if (Math.max(b[2] - b[0], b[3] - b[1]) < 1e-7) return true; const [L, R] = cut(P, 0.5); return curveMeets(L, r) || curveMeets(R, r); }
/** Shares of all window positions (a grid of centres over the frame) that each test lets through. */
export function census(P, half, frame, nx = 32, ny = 22) {
  const B = corners(boxOf(P)), T = turnedBox(P), H = hullOf(P), E = corners(exactBox(P)), n = [0, 0, 0, 0, 0];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = frame[0] + ((i + 0.5) * (frame[2] - frame[0])) / nx, y = frame[1] + ((j + 0.5) * (frame[3] - frame[1])) / ny, r = [x - half, y - half, x + half, y + half], R = corners(r); if (!convexMeet(B, R)) continue; n[0]++; if (convexMeet(T, R)) n[1]++; if (convexMeet(E, R)) n[2]++; if (!convexMeet(H, R)) continue; n[3]++; if (curveMeets(P, r)) n[4]++; }
  return n.map((x) => x / (nx * ny));
}

/* ── 7.5 ── */
/** Left and right control polygons of the two parts at t. */
export function cut(P, t) { const rows = cascade(P, t); return [rows.map((r) => r[0]), rows.map((r) => r.at(-1)).reverse()]; }
export function cutAll(P, t, level) { let S = [P]; for (let k = 0; k < level; k++) S = S.flatMap((p) => cut(p, t)); return S; }
/** N(n) = ⌊n/2⌋⌈n/2⌉ / 2n. */
export const constant = (n) => (Math.floor(n / 2) * Math.ceil(n / 2)) / (2 * n);
export const CONSTANT = { 2: '1/4', 3: '1/3', 4: '1/2', 5: '3/5', 6: '3/4', 7: '6/7' };
export const bend = (P) => { let m = 0; for (let i = 2; i < P.length; i++) m = Math.max(m, Math.hypot(P[i][0] - 2 * P[i - 1][0] + P[i - 2][0], P[i][1] - 2 * P[i - 1][1] + P[i - 2][1])); return m; };
/** Point of the control polygon at the parameter t, vertices at i/n. */
export const onPolygon = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n + 1e-12)); return mix(P[i], P[i + 1], clamp(t * n - i, 0, 1)); };
/** Largest distance between curve and polygon at equal parameters: samples in each leg, both ends included, then golden section. */
export function gap(P, samples = 8) {
  const n = P.length - 1, g = (i, w) => len(sub(bez(P, (i + w) / n), mix(P[i], P[i + 1], w))); let best = 0, at = 0; const G = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < n; i++) { let k = 0, m = -1; for (let j = 0; j <= samples; j++) { const x = g(i, j / samples); if (x > m) { m = x; k = j; } if (x > best) { best = x; at = (i + j / samples) / n; } }
    if (m < 0.8 * best) continue; // this leg cannot hold the largest distance
    let a = Math.max(0, k - 1) / samples, b = Math.min(samples, k + 1) / samples; for (let q = 0; q < 16; q++) { const c = b - G * (b - a), d = a + G * (b - a); if (g(i, c) > g(i, d)) b = d; else a = c; } const w = (a + b) / 2, x = g(i, w); if (x > best + 1e-13) { best = x; at = (i + w) / n; } }
  return { value: best, at };
}
/** Largest distance, level by level, of the curve from its polygons, with the bound N(n) · largest second difference. */
export function descent(P, t, levels) { let S = [P]; const out = []; for (let k = 0; k <= levels; k++) { let d = 0, b = 0; for (const p of S) { d = Math.max(d, gap(p).value); b = Math.max(b, bend(p)); } out.push({ level: k, pieces: S.length, gap: d, bound: constant(P.length - 1) * b }); if (k < levels) S = S.flatMap((p) => cut(p, t)); } return out; }
/** Largest distance of a curve point from the nearest point of the polygon (400 samples). */
export function nearest(P) { let m = 0; for (let k = 0; k <= 400; k++) { const q = bez(P, k / 400); let d = Infinity; for (let i = 1; i < P.length; i++) d = Math.min(d, toSegment(q, P[i - 1], P[i])); m = Math.max(m, d); } return m; }
/** n + 1 points whose second differences are all equal, inside the frame. */
export const evenBend = (n) => seq(0, n, n, (i) => { const x = i / n; return [1 + 8 * x, 1.2 + 4 * (1 - 4 * (x - 0.5) ** 2)]; });

/** Division of two curves at the same time: keep the pairs whose boxes meet. levels[k] = { tested, pairs }, pairs = [i, j, box, box]. */
export function pairs(P, Q, depth) {
  const tree = (P0) => { const L = [[P0]]; for (let k = 0; k < depth; k++) L.push(L[k].flatMap((p) => cut(p, 0.5))); return L.map((r) => r.map((p) => ({ p, b: boxOf(p) }))); }, A = tree(P), B = tree(Q);
  const meet = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3], levels = [{ tested: 1, pairs: meet(A[0][0].b, B[0][0].b) ? [[0, 0]] : [] }];
  for (let k = 1; k <= depth; k++) { const next = []; let tested = 0; for (const [i, j] of levels[k - 1].pairs) for (const x of [0, 1]) for (const y of [0, 1]) { tested++; if (meet(A[k][2 * i + x].b, B[k][2 * j + y].b)) next.push([2 * i + x, 2 * j + y]); } levels.push({ tested, pairs: next }); }
  return { A, B, levels };
}
/** Crossings: Newton's method from every pair left at the last level; a root counts if the curves cross there at a real angle. */
export function crossings(P, Q, tree) {
  const K = tree.levels.length - 1, h = 2 ** -K, dP = P.slice(1).map((p, i) => mul(P.length - 1, sub(p, P[i]))), dQ = Q.slice(1).map((p, i) => mul(Q.length - 1, sub(p, Q[i]))), out = [];
  for (const [i, j] of tree.levels[K].pairs) { let s = (i + 0.5) * h, t = (j + 0.5) * h, ok = false; for (let q = 0; q < 12; q++) { const F = sub(bez(P, s), bez(Q, t)), a = bez(dP, s), b = bez(dQ, t), D = crossp(a, b), l = len(a) * len(b); if (!(Math.abs(D) > 1e-5 * l)) { ok = false; break; } s -= crossp(F, b) / D; t += crossp(a, F) / D; if (!(Math.abs(s - i * h) < 8 * h && Math.abs(t - j * h) < 8 * h)) { ok = false; break; } ok = len(F) < 1e-11; if (ok) break; }
    if (ok && s >= -1e-12 && s <= 1 + 1e-12 && t >= -1e-12 && t <= 1 + 1e-12 && !out.some((o) => Math.abs(o.s - s) < 1e-7 && Math.abs(o.t - t) < 1e-7)) out.push({ s, t, at: bez(P, s) }); }
  return out;
}
/** Pairs of one level that contain a crossing. */
export const holds = (list, X, k) => list.filter(([i, j]) => X.some(({ s, t }) => s >= i / 2 ** k - 1e-12 && s <= (i + 1) / 2 ** k + 1e-12 && t >= j / 2 ** k - 1e-12 && t <= (j + 1) / 2 ** k + 1e-12)).length;
/** Pairs of one level, in groups, that lie apart from every crossing found: a pair joins a group if both its indices are within `link` of a member. */
export function apart(list, X, k, link = 4) {
  const left = new Set(list), stack = list.filter((p) => holds([p], X, k)); stack.forEach((p) => left.delete(p));
  while (stack.length) { const [i, j] = stack.pop(); for (const p of left) if (Math.abs(p[0] - i) <= link && Math.abs(p[1] - j) <= link) { left.delete(p); stack.push(p); } }
  return left.size;
}
