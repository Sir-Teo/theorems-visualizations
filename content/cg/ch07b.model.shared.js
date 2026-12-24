// Computational Geometry, chapter 7 (7.6–7.10): splines, joints, conics, patches, subdivision surfaces.
// Convention of the chapter: degree p, order p + 1; control points P_0 … P_n; knots t_0 ≤ … ≤ t_(n+p+1), each end repeated p + 1 times.
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(i === n ? b : a + ((b - a) * i) / n, i));
export const add = (p, q, k = 1) => p.map((x, i) => x + k * q[i]);
export const sub = (p, q) => p.map((x, i) => x - q[i]);
export const mul = (k, p) => p.map((x) => k * x);
export const len = (p) => Math.hypot(...p);
export const mix = (p, q, t) => p.map((x, i) => (1 - t) * x + t * q[i]);
export const cr = (p, q) => p[0] * q[1] - p[1] * q[0];
export const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export const bez = (P, t) => { let R = P; while (R.length > 1) R = R.slice(1).map((q, i) => mix(R[i], q, t)); return R[0]; };
export const bern3 = (t) => { const s = 1 - t; return [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t]; };
export const dbern3 = (t) => { const s = 1 - t; return [-3 * s * s, 3 * s * s - 6 * s * t, 6 * s * t - 3 * t * t, 3 * t * t]; };

/* ── 7.6 B-splines ── */
/** Clamped knots on [0, 1] for n + 1 points of degree p with evenly spaced inner knots. For p = n there is no inner knot: one Bézier curve. */
export const evenKnots = (n, p) => [...Array(p + 1).fill(0), ...Array.from({ length: n - p }, (_, i) => (i + 1) / (n - p + 1)), ...Array(p + 1).fill(1)];
/** The span k with t_k ≤ t < t_(k+1); the last knot belongs to the last span that is not empty. */
export function spanOf(T, p, t) { const n = T.length - p - 2; let k = n; while (k > p && (T[k] > t || T[k] === T[k + 1])) k--; return k; }
export const spansOf = (T, p) => { const out = []; for (let k = p; k <= T.length - p - 2; k++) if (T[k] < T[k + 1]) out.push(k); return out; };
/** de Boor's triangle on span k: rows[j] holds the points number k−p+j … k. */
export function deBoor(T, P, p, t, k = spanOf(T, p, t)) {
  const rows = [P.slice(k - p, k + 1)];
  for (let j = 1; j <= p; j++) { const R = rows[j - 1], next = []; for (let i = k - p + j; i <= k; i++) { const a = (t - T[i]) / (T[i + p + 1 - j] - T[i]), m = i - (k - p + j); next.push(mix(R[m], R[m + 1], a)); } rows.push(next); }
  return { k, rows, at: rows[p][0] };
}
/** All n + 1 basis functions at t by the recurrence; a term over an empty interval is left out. */
export function basisAt(T, p, t) {
  const m = T.length - 1, k = spanOf(T, p, t); let N = Array.from({ length: m }, (_, i) => (i === k ? 1 : 0));
  for (let q = 1; q <= p; q++) N = Array.from({ length: m - q }, (_, i) => { const l = T[i + q] - T[i], r = T[i + q + 1] - T[i + 1]; return (l > 0 ? ((t - T[i]) / l) * N[i] : 0) + (r > 0 ? ((T[i + q + 1] - t) / r) * N[i + 1] : 0); });
  return N;
}
/** m-th derivative of the polynomial piece of span k at t (so both one-sided values at a knot can be had). */
export function pieceDerivative(T, P, p, k, t, m) {
  let c = P.slice(k - p, k + 1), q = p; if (m > p) return P[0].map(() => 0);
  for (; m > 0; m--, q--) c = c.slice(1).map((x, j) => { const i = k - q + 1 + j; return mul(q / (T[i + q] - T[i]), sub(x, c[j])); });
  for (let j = 1; j <= q; j++) c = c.slice(1).map((x, h) => { const i = k - q + j + h; return mix(c[h], x, (t - T[i]) / (T[i + q + 1 - j] - T[i])); });
  return c[0];
}
/** Jump of the derivatives 0 … p at the inner knot of value c. */
export function jumpsAt(T, P, p, c) { const right = spanOf(T, p, c); let left = right - 1; while (T[left] === T[left + 1]) left--; return seq(0, p, p, (m) => sub(pieceDerivative(T, P, p, right, c, m), pieceDerivative(T, P, p, left, c, m))); }
/** Boehm's knot insertion: the same curve on one more knot; new points are averages of two old neighbours. */
export function insertKnot(T, P, p, t) {
  const k = spanOf(T, p, t), Q = [];
  for (let i = 0; i <= P.length; i++) { if (i <= k - p) Q.push(P[i]); else if (i > k) Q.push(P[i - 1]); else Q.push(mix(P[i - 1], P[i], (t - T[i]) / (T[i + p] - T[i]))); }
  return { T: [...T.slice(0, k + 1), t, ...T.slice(k + 1)], P: Q };
}
/** Eleven points, cubic, knots 0…8: r of the seven inner knots stand on the value 4. */
export const REPEATED = { 1: [1, 2, 3, 4, 5, 6, 7], 2: [1, 2, 4, 4, 5, 6, 7], 3: [1, 2, 4, 4, 4, 6, 7], 4: [1, 4, 4, 4, 4, 6, 7] };
export const knotsWith = (r) => [0, 0, 0, 0, ...REPEATED[r], 8, 8, 8, 8];
/** Repeat the knot 4 up to multiplicity r, either by moving knots (another curve) or by insertion (the same curve). */
export function repeatKnot(P, r, keep) { if (!keep) return { T: knotsWith(r), P }; let S = { T: knotsWith(1), P }; for (let i = 1; i < r; i++) S = insertKnot(S.T, S.P, 3, 4); return S; }
/** Number of the control point on the curve when an inner knot c has multiplicity p. */
export const touched = (T, p, c) => T.lastIndexOf(c) - p;

/* ── 7.7 joints ── */
export const LINED = 1e-9; // two numbers of size about 1 that differ by less count as equal
/** End data of a cubic piece that is run in time h: velocity, acceleration and signed curvature at its start (side 0) or end (side 1). */
export function endData(P, side, h = 1) {
  const [a, b, c] = side ? [P[3], P[2], P[1]] : P, s = side ? -1 : 1, leg = mul(s, sub(b, a)), v = mul(3 / h, leg), acc = mul(6 / (h * h), add(sub(c, mul(2, b)), a));
  return { v, acc, leg: len(leg), dir: mul(1 / len(leg), leg), k: cr(v, acc) / len(v) ** 3 };
}
/** What the joint of L (time 1) and R (time h) is: corner angle in degrees, and the highest C and G order among 0, 1, 2. */
export function jointOf(L, R, h = 1) {
  const l = endData(L, 1), r = endData(R, 0, h), same = (x, y) => Math.abs(x - y) <= LINED * Math.max(1, Math.abs(x), Math.abs(y)), both = (p, q) => len(sub(p, q)) <= LINED * Math.max(1, len(p), len(q));
  const sin = cr(l.dir, r.dir), cos = dot(l.dir, r.dir), G1 = Math.abs(sin) < LINED && cos > 0, C1 = both(l.v, r.v), G2 = G1 && same(l.k, r.k), C2 = C1 && both(l.acc, r.acc);
  return { l, r, corner: (Math.atan2(sin, cos) * 180) / Math.PI, ratio: r.leg / l.leg, G: G2 ? 2 : G1 ? 1 : 0, C: C2 ? 2 : C1 ? 1 : 0 };
}
/** Move the first points of R as little as the aim asks: 'line' keeps the leg's length, 'speed' equals the velocities, 'bend' the curvatures, 'force' the accelerations. */
export function fixJoint(L, R, h, aim) {
  const J = R[0], l = endData(L, 1), leg = aim === 'line' || (aim === 'bend' && jointOf(L, R, h).G >= 1) ? len(sub(R[1], J)) : aim === 'bend' ? len(sub(R[1], J)) : l.leg * h, a = mul(leg, l.dir), Q1 = add(J, a);
  if (aim === 'force') return [J, Q1, add(add(mul(2, Q1), J, -1), l.acc, (h * h) / 6), R[3]];
  if (aim !== 'bend') return [J, Q1, R[2], R[3]];
  const n = [-l.dir[1], l.dir[0]], b = sub(R[2], Q1), want = 1.5 * l.k * leg * leg; // a × b = 3/2 κ |a|³, so the part of b along n is 3/2 κ |a|²
  return [J, Q1, add(R[2], n, want - dot(b, n)), R[3]];
}
/** Curvature along a chain of cubics: rows {s, at, n, k} with arc length s; n is the left normal. */
export function combOf(pieces, N = 40) {
  let s = 0; return pieces.map((P) => { let last = null; return seq(0, 1, N, (t) => { const B = bern3(t), D = dbern3(t), at = [0, 0], v = [0, 0], S = 1 - t, a = [0, 0]; for (let c = 0; c < 2; c++) { for (let i = 0; i < 4; i++) { at[c] += B[i] * P[i][c]; v[c] += D[i] * P[i][c]; } a[c] = 6 * (S * (P[2][c] - 2 * P[1][c] + P[0][c]) + t * (P[3][c] - 2 * P[2][c] + P[1][c])); } if (last) s += len(sub(at, last)); last = at; const w = len(v); return { s, at, n: w ? [-v[1] / w, v[0] / w] : [0, 0], k: w > 1e-9 ? cr(v, a) / w ** 3 : NaN }; }); });
}
export const chain = (P) => { const out = []; for (let i = 0; i + 3 < P.length; i += 3) out.push(P.slice(i, i + 4)); return out; };
/** A polished sheet z = h(x), the same for every y, seen from straight above; oblique light tubes on a ceiling at height CEILING. */
export const CEILING = 2, BEFORE = 0.2, TUBES = 0.6, REACH = 0.8;
/** Height and slope: curvature BEFORE (downwards) left of 0; right of 0 a corner of slope −tan(corner), curvature `after`, and a small cubic term, so that the pieces differ even when the curvature agrees. */
export const sheet = (x, after, corner) => { const m = Math.tan((corner * Math.PI) / 180); return x < 0 ? [(-BEFORE * x * x) / 2, -BEFORE * x] : [-m * x - (after * x * x) / 2 - 0.02 * x ** 3, -m - after * x - 0.06 * x * x]; };
/** Ceiling point seen in the sheet at x: a ray straight down leaves at twice the angle of the normal. */
export const seenAt = (x, after, corner) => { const [z, d] = sheet(x, after, corner); return x - ((CEILING - z) * 2 * d) / (1 - d * d); };
/** Tubes lie along X + Y = const, so stripe number m has its middle at y = m·TUBES − X(x). Slope of the stripe just before and after the joint, in degrees. */
export function stripeKink(after, corner) { const e = 1e-6, f = (x) => seenAt(x, after, corner), a = -(f(-e) - f(-2 * e)) / e, b = -(f(2 * e) - f(e)) / e; return { before: (Math.atan(a) * 180) / Math.PI, after: (Math.atan(b) * 180) / Math.PI, step: corner === 0 ? 0 : f(-1e-12) - f(1e-12) }; }

/* ── 7.8 conics ── */
export const conicPoint = (P, w, a, b) => { const c = [w[0] * a * a, 2 * w[1] * a * b, w[2] * b * b], W = c[0] + c[1] + c[2]; return [(c[0] * P[0][0] + c[1] * P[1][0] + c[2] * P[2][0]) / W, (c[0] * P[0][1] + c[1] * P[1][1] + c[2] * P[2][1]) / W]; };
export const conicAt = (P, w, t) => conicPoint(P, w, 1 - t, t);
/** Denominator on the whole projective line: t = sin θ/(sin θ + cos θ), scaled so that it stays finite; θ from 0 to 90° is the arc. */
export const denominator = (w, th) => { const a = Math.cos(th), b = Math.sin(th); return w[0] * a * a + 2 * w[1] * a * b + w[2] * b * b; };
export function kindOf(w) { const d = w[1] * w[1] - w[0] * w[2]; return w[1] === 0 ? 'line' : Math.abs(d) < 1e-12 ? 'parabola' : d < 0 ? 'ellipse' : 'hyperbola'; }
/** Zeros of the denominator as angles θ in [0, π); for positive weights they lie beyond 90°. */
export function zerosOf(w) { const d = w[1] * w[1] - w[0] * w[2], out = Math.abs(d) < 1e-12 ? [-w[1] / w[2]] : d < 0 ? [] : [(-w[1] + Math.sqrt(d)) / w[2], (-w[1] - Math.sqrt(d)) / w[2]]; return out.map((q) => { const th = Math.atan(q); return th < 0 ? th + Math.PI : th; }).sort((x, y) => x - y); }
/** Arc of opening angle deg on the unit circle, symmetric about 45°: its control triangle. */
export const arcTriangle = (deg) => { const h = (deg * Math.PI) / 360, m = Math.PI / 4; return [[Math.cos(m - h), Math.sin(m - h)], [Math.cos(m) / Math.cos(h), Math.sin(m) / Math.cos(h)], [Math.cos(m + h), Math.sin(m + h)]]; };
export const circleWeight = (deg, w2) => Math.cos((deg * Math.PI) / 360) * Math.sqrt(w2);
/** Largest relative radius error of the rational arc, sampled; the middle is a sample. */
export const arcError = (P, w, n = 400) => { let lo = 0, hi = 0; for (let i = 0; i <= n; i++) { const e = len(conicAt(P, w, i / n)) - 1; lo = Math.min(lo, e); hi = Math.max(hi, e); } return Math.max(hi, -lo); };
/** Cubic for one of n equal arcs of the unit circle, from angle 0, with legs of length h. */
export const cubicArc = (n, h) => { const a = (2 * Math.PI) / n, c = Math.cos(a), s = Math.sin(a); return [[1, 0], [1, h], [c + h * s, s - h * c], [c, s]]; };
export const midLeg = (n) => (4 / 3) * Math.tan(Math.PI / (2 * n));
/** Radius minus 1 without cancellation: with u = 4t(1−t), r² − 1 is a polynomial in u; here directly from the control points in the arc's own frame. */
export function radiusError(n, h, t) { const [x, y] = bez(cubicArc(n, h), t), q = (x - 1) * (x + 1) + y * y; return q / (1 + Math.sqrt(1 + q)); }
/** Smallest and largest error; each extreme of the samples is refined by a parabola through its neighbours. */
export function errorRange(n, h, N = 200) {
  const e = seq(0, 1, N, (t) => radiusError(n, h, t)), peak = (g) => { let k = 0; for (let i = 1; i <= N; i++) if (g * e[i] > g * e[k]) k = i; if (k === 0 || k === N) return e[k]; const d = e[k - 1] - 2 * e[k] + e[k + 1]; return d ? e[k] - (e[k + 1] - e[k - 1]) ** 2 / (8 * d) : e[k]; };
  const lo = Math.min(0, peak(-1)), hi = Math.max(0, peak(1)); return { lo, hi, max: Math.max(hi, -lo) };
}
/** The leg with the smallest largest error: raising h moves every radius out, so stop where the two sides are equal. */
export function bestLeg(n) { let a = 0.95 * midLeg(n), b = 1.01 * midLeg(n); for (let i = 0; i < 48; i++) { const h = (a + b) / 2, r = errorRange(n, h); if (r.hi > -r.lo) b = h; else a = h; } return (a + b) / 2; }

/* ── 7.9 patches ── */
/** Point, S_u and S_v of the bicubic patch G[i][j] (i along u, j along v). */
export function patchAt(G, u, v) {
  const A = bern3(u), B = bern3(v), a = dbern3(u), b = dbern3(v), p = [0, 0, 0], pu = [0, 0, 0], pv = [0, 0, 0];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const q = G[i][j], w = A[i] * B[j], wu = a[i] * B[j], wv = A[i] * b[j]; for (let c = 0; c < 3; c++) { p[c] += w * q[c]; pu[c] += wu * q[c]; pv[c] += wv * q[c]; } }
  return { p, u: pu, v: pv, n: cross3(pu, pv) };
}
/** The two orders: curves along u first and then along v, or the other way round. first[k] are the four points of the last curve. */
export const twoOrders = (G, u, v) => { const rows = [0, 1, 2, 3].map((j) => bez(G.map((r) => r[j]), u)), cols = G.map((r) => bez(r, v)); return { rows, cols, a: bez(rows, v), b: bez(cols, u) }; };
/** One-variable functions of the two surfaces of the page: Bernstein cubics, or cubic B-splines on seven points (four spans). */
export const KNOT7 = evenKnots(6, 3);
export const blend = (kind, t) => (kind === 'bezier' ? bern3(t) : basisAt(KNOT7, 3, t));
/** Shares of the parameter square where the weight of point (i, j) is above `level`, and where it is not zero (midpoint grid). */
export function weightShare(kind, i, j, level = 0.01, n = 400) { const A = seq(0.5 / n, 1 - 0.5 / n, n - 1, (t) => blend(kind, t)), a = A.map((r) => r[i]), b = A.map((r) => r[j]); let over = 0, on = 0, peak = 0; for (const x of a) for (const y of b) { const w = x * y; if (w > level) over++; if (w > 0) on++; if (w > peak) peak = w; } return { over: over / n / n, on: on / n / n, peak }; }
export const peakOf = (i) => (i === 0 || i === 3 ? 1 : 4 / 9);
/** Quarter turn of an outline of points [r, height]: four patches per cubic, circle legs of length k·r. */
export function turned(outline, k) {
  const out = [], Q = [[[1, 0], [1, k], [k, 1], [0, 1]], [[0, 1], [-k, 1], [-1, k], [-1, 0]], [[-1, 0], [-1, -k], [-k, -1], [0, -1]], [[0, -1], [k, -1], [1, -k], [1, 0]]];
  chain(outline).forEach((row, ring) => Q.forEach((c, quarter) => out.push({ ring, quarter, G: c.map(([x, y]) => row.map(([r, z]) => [r * x, r * y, z])) }))); return out;
}
/** Handle or spout: inner and outer line in the plane y = 0, two middle columns moved sideways by w. */
export function tube(inner, outer, side) { const out = [], w = (i) => (Array.isArray(side) ? side[i] : side), a = chain(inner.map((p, i) => [...p, w(i)])), b = chain(outer.map((p, i) => [...p, w(i)])); a.forEach((A, ring) => [-1, 1].forEach((s, half) => out.push({ ring, quarter: half, G: [0, 1, 2, 3].map((c) => A.map((_, j) => { const [x, z, d] = (c < 2 ? A : b[ring])[j]; return [x, c === 1 || c === 2 ? s * d : 0, z]; })) }))); return out; }
/** Angle in degrees between the tangent planes of two patches at a common point. */
export const planeAngle = (m, n) => { const c = len(cross3(m, n)), d = Math.abs(dot(m, n)); return (Math.atan2(c, d) * 180) / Math.PI; };

/* ── 7.10 subdivision surfaces ── */
const key = (a, b) => (a < b ? a * 1048576 + b : b * 1048576 + a);
/** Edges of a closed mesh: ends and the two faces beside each; also faces and edges at each vertex. */
export function links({ V, F }) {
  const id = new Map(), E = [], vf = V.map(() => []), ve = V.map(() => []);
  F.forEach((f, k) => f.forEach((a, i) => { const b = f[(i + 1) % f.length], q = key(a, b); vf[a].push(k); if (!id.has(q)) { id.set(q, E.length); ve[a].push(E.length); ve[b].push(E.length); E.push([a, b, k, -1]); } else E[id.get(q)][3] = k; }));
  return { E, vf, ve, edge: (a, b) => id.get(key(a, b)) };
}
const mean = (list) => { const s = [0, 0, 0]; for (const p of list) for (let c = 0; c < 3; c++) s[c] += p[c]; return mul(1 / list.length, s); };
/** One step of Catmull and Clark on a closed mesh. Old vertices keep their numbers; then come edge points, then face points. */
export function catmullClark(M) {
  const { V, F } = M, { E, vf, ve, edge } = links(M), fp = F.map((f) => mean(f.map((i) => V[i]))), ep = E.map(([a, b, f, g]) => mean([V[a], V[b], fp[f], fp[g]]));
  const vp = V.map((S, i) => { const N = ve[i].length, Q = mean(vf[i].map((f) => fp[f])), R = mean(ve[i].map((e) => mul(0.5, add(V[E[e][0]], V[E[e][1]])))); return S.map((x, c) => (Q[c] + 2 * R[c] + (N - 3) * x) / N); });
  const nV = V.length, nE = E.length, out = []; F.forEach((f, k) => f.forEach((a, i) => { const b = f[(i + 1) % f.length], z = f[(i + f.length - 1) % f.length]; out.push([a, nV + edge(a, b), nV + nE + k, nV + edge(z, a)]); }));
  return { V: [...vp, ...ep, ...fp], F: out };
}
export const loopWeight = (N) => { const c = 3 / 8 + Math.cos((2 * Math.PI) / N) / 4; return c * c + 3 / 8; };
export const splitQuads = ({ V, F }) => ({ V, F: F.flatMap((f) => f.slice(2).map((_, i) => [f[0], f[i + 1], f[i + 2]])) });
/** One step of Loop's scheme on a closed triangle mesh. */
export function loopStep(M) {
  const { V, F } = M, { E, ve, edge } = links(M), far = (f, a, b) => F[f].find((i) => i !== a && i !== b);
  const ep = E.map(([a, b, f, g]) => { const c = V[far(f, a, b)], d = V[far(g, a, b)]; return V[a].map((x, i) => (3 * (x + V[b][i]) + c[i] + d[i]) / 8); });
  const vp = V.map((S, i) => { const N = ve[i].length, a = loopWeight(N), Q = mean(ve[i].map((e) => V[E[e][0] === i ? E[e][1] : E[e][0]])); return S.map((x, c) => a * x + (1 - a) * Q[c]); }), n = V.length;
  return { V: [...vp, ...ep], F: F.flatMap(([a, b, c]) => { const x = n + edge(a, b), y = n + edge(b, c), z = n + edge(c, a); return [[a, x, z], [x, b, y], [z, y, c], [x, y, z]]; }) };
}
/** Limit positions of all vertices. Catmull–Clark needs a mesh of quads only. */
export function limits(M, scheme) {
  const { V, F } = M, { E, vf, ve } = links(M);
  return V.map((S, i) => {
    const N = ve[i].length, ring = [0, 0, 0]; ve[i].forEach((e) => { const o = V[E[e][0] === i ? E[e][1] : E[e][0]]; for (let c = 0; c < 3; c++) ring[c] += o[c]; });
    if (scheme === 'loop') { const beta = (1 - loopWeight(N)) / N, w = 1 / (N + 3 / (8 * beta)); return S.map((x, c) => (1 - N * w) * x + w * ring[c]); }
    const diag = [0, 0, 0]; vf[i].forEach((f) => { const o = V[F[f][(F[f].indexOf(i) + 2) % 4]]; for (let c = 0; c < 3; c++) diag[c] += o[c]; }); return S.map((x, c) => (N * N * x + 4 * ring[c] + diag[c]) / (N * (N + 5)));
  });
}
export const valences = (M) => links(M).ve.map((e) => e.length);
export const countOf = (M) => { const { E } = links(M); return { V: M.V.length, E: E.length, F: M.F.length, chi: M.V.length - E.length + M.F.length }; };
export function volume({ V, F }) { let s = 0; for (const f of F) for (let i = 2; i < f.length; i++) s += dot(V[f[0]], cross3(V[f[i - 1]], V[f[i]])); return s / 6; }
const grid = (nu, nv, f) => ({ V: seq(0, nu - 1, nu - 1).flatMap((i) => seq(0, nv - 1, nv - 1, (j) => f(i, j))), F: seq(0, nu - 1, nu - 1).flatMap((i) => seq(0, nv - 1, nv - 1, (j) => { const a = (x, y) => ((x + nu) % nu) * nv + ((y + nv) % nv); return [a(i, j), a(i + 1, j), a(i + 1, j + 1), a(i, j + 1)]; })) });
/** Block of unit cubes: outer faces only, turned outwards. */
function cubes(cells) { const has = new Set(cells.map(String)), id = new Map(), V = [], F = [], at = (p) => { const k = String(p); if (!id.has(k)) { id.set(k, V.length); V.push(p); } return id.get(k); }; for (const [x, y, z] of cells) for (let a = 0; a < 3; a++) for (const s of [0, 1]) { const n = [x, y, z]; n[a] += s ? 1 : -1; if (has.has(String(n))) continue; const b = (a + 1) % 3, c = (a + 2) % 3, q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => { const p = [x, y, z]; p[a] += s; p[b] += i; p[c] += j; return p; }); F.push((s ? q : q.reverse()).map(at)); } return { V, F }; }
const centred = (M, k) => { const m = [0, 1, 2].map((c) => (Math.min(...M.V.map((p) => p[c])) + Math.max(...M.V.map((p) => p[c]))) / 2); return { V: M.V.map((p) => mul(k, sub(p, m))), F: M.F }; };
const around = (n, r, z, turn = 0) => seq(0, n - 1, n - 1, (i) => [r * Math.cos((2 * Math.PI * i) / n + turn), r * Math.sin((2 * Math.PI * i) / n + turn), z]);
export const MESHES = {
  cube: { label: 'cube', mesh: centred(cubes([[0, 0, 0]]), 2) },
  tetra: { label: 'tetrahedron', mesh: { V: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((p) => mul(1.15, p)), F: [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]] } },
  corner: { label: 'L of three cubes', mesh: centred(cubes([[0, 0, 0], [1, 0, 0], [0, 0, 1]]), 1.15) },
  pyramids: { label: 'five-sided double pyramid', mesh: { V: [...around(5, 1.35, 0), [0, 0, 1.4], [0, 0, -1.4]], F: seq(0, 4, 4).flatMap((i) => [[i, (i + 1) % 5, 5], [(i + 1) % 5, i, 6]]) } },
  ring: { label: 'ring', mesh: grid(6, 3, (i, j) => { const a = (Math.PI * i) / 3, b = (2 * Math.PI * j) / 3 + Math.PI / 3, r = 1.15 + 0.75 * Math.cos(b); return [r * Math.cos(a), r * Math.sin(a), 0.75 * Math.sin(b)]; }) },
};
/** The levels of one mesh, with limit positions. A mesh with other faces than quads takes its limits from the next level, where old vertices keep their numbers. */
export function levels(name, scheme, top = 4) {
  const start = scheme === 'loop' ? splitQuads(MESHES[name].mesh) : MESHES[name].mesh, step = scheme === 'loop' ? loopStep : catmullClark, L = [start]; for (let k = 0; k < top; k++) L.push(step(L[k]));
  const quads = start.F.every((f) => f.length === 4), lim = L.map((M, k) => (scheme === 'loop' || quads || k > 0 ? limits(M, scheme) : null)); if (!lim[0]) lim[0] = lim[1].slice(0, start.V.length);
  const regular = scheme === 'loop' ? 6 : 4; return L.map((M, k) => ({ ...M, limit: lim[k], odd: valences(M).flatMap((n, i) => (n === regular ? [] : [i])), count: countOf(M), off: Math.max(...M.V.slice(0, start.V.length).map((p, i) => len(sub(p, lim[0][i])))) }));
}

/** Two rings round a vertex of valence N. Catmull–Clark: centre, N edge points, N diagonal points, N second points on the spokes, 2N points beside them. */
export function starMatrix(N, scheme, a = loopWeight(N)) {
  const n = 1 + (scheme === 'loop' ? 3 : 5) * N, A = Array.from({ length: n }, () => new Float64Array(n)), put = (r, list) => list.forEach(([c, w]) => { A[r][c] += w; }), at = (b, i) => 1 + b * N + ((i % N) + N) % N;
  if (scheme === 'loop') {
    A[0][0] = a; for (let i = 0; i < N; i++) { const p = (j) => at(0, i + j), q = (j) => at(1, i + j), r = at(2, i); put(0, [[p(0), (1 - a) / N]]); put(p(0), [[0, 3 / 8], [p(0), 3 / 8], [p(1), 1 / 8], [p(-1), 1 / 8]]); put(q(0), [[p(0), 3 / 8], [p(1), 3 / 8], [0, 1 / 8], [q(0), 1 / 8]]); put(r, [[p(0), 5 / 8], ...[0, p(-1), p(1), q(0), q(-1), r].map((c) => [c, 1 / 16])]); }
    return A;
  }
  // e edge point, f diagonal, s second point on the spoke, l and m its neighbours towards face i and face i − 1
  A[0][0] = 1 - 7 / (4 * N); for (let i = 0; i < N; i++) {
    const e = (j) => at(0, i + j), f = (j) => at(1, i + j), s = at(2, i), l = at(3, i), m = at(4, i); put(0, [[e(0), 3 / (2 * N * N)], [f(0), 1 / (4 * N * N)]]);
    put(e(0), [[0, 3 / 8], [e(0), 3 / 8], [e(1), 1 / 16], [e(-1), 1 / 16], [f(0), 1 / 16], [f(-1), 1 / 16]]); put(f(0), [[0, 1 / 4], [e(0), 1 / 4], [e(1), 1 / 4], [f(0), 1 / 4]]);
    // the old edge point e(i) is a regular vertex with neighbours 0, s, f(i), f(i−1) and diagonals e(i+1), e(i−1), l, m
    put(s, [[e(0), 9 / 16], [0, 3 / 32], [s, 3 / 32], [f(0), 3 / 32], [f(-1), 3 / 32], [e(1), 1 / 64], [e(-1), 1 / 64], [l, 1 / 64], [m, 1 / 64]]);
    // edge e(i)–f(i), between faces (0, e(i), f(i), e(i+1)) and (e(i), s, l, f(i)); edge e(i)–f(i−1) likewise
    put(l, [[e(0), 3 / 8], [f(0), 3 / 8], [0, 1 / 16], [e(1), 1 / 16], [s, 1 / 16], [l, 1 / 16]]); put(m, [[e(0), 3 / 8], [f(-1), 3 / 8], [0, 1 / 16], [e(-1), 1 / 16], [s, 1 / 16], [m, 1 / 16]]);
  }
  return A;
}
export const apply = (A, X) => A.map((r) => { const o = new Float64Array(X[0].length); for (let j = 0; j < r.length; j++) if (r[j]) for (let c = 0; c < o.length; c++) o[c] += r[j] * X[j][c]; return Array.from(o); });
/** Faces of the star for drawing. */
export const starFaces = (N, scheme) => seq(0, N - 1, N - 1).flatMap((i) => { const at = (b, j) => 1 + b * N + ((j % N) + N) % N; return scheme === 'loop' ? [[0, at(0, i), at(0, i + 1)], [at(0, i), at(1, i), at(0, i + 1)], [at(0, i), at(2, i), at(1, i)], [at(0, i + 1), at(1, i), at(2, i + 1)]] : [[0, at(0, i), at(1, i), at(0, i + 1)], [at(0, i), at(2, i), at(3, i), at(1, i)], [at(0, i + 1), at(1, i), at(4, i + 1), at(2, i + 1)]]; });
export const lambdaOf = (N, scheme) => { const c = Math.cos((2 * Math.PI) / N); return scheme === 'loop' ? 3 / 8 + c / 4 : (c + 5 + Math.sqrt((c + 9) * (c + 1))) / 16; };
/** Second-order eigenvalue μ: the largest size below λ that acts on quadratic data. Catmull–Clark: Fourier index 2 by the closed form, or index 0; Loop: index 2, index 0 (λ²) or 1/8 from the second ring. */
export function muOf(N, scheme) {
  const c = Math.cos((4 * Math.PI) / N); if (scheme === 'loop') return Math.max(N > 3 ? 3 / 8 + c / 4 : 0, lambdaOf(N, scheme) ** 2, 1 / 8);
  // index 0: vertex, edge, diagonal with 1 − 7/(4N), 3/(2N), 1/(4N); 3/8, 1/2, 1/8; 1/4, 1/2, 1/4. One root is 1, the others solve x² − (trace − 1) x + det = 0.
  const v = 1 - 7 / (4 * N), e = 3 / (2 * N), d = 1 / (4 * N), T = v + 3 / 4 - 1, D = v * (1 / 8 - 1 / 16) - e * (3 / 32 - 1 / 32) + d * (3 / 16 - 1 / 8), zero = (T + Math.sqrt(Math.max(0, T * T - 4 * D))) / 2;
  return Math.max(N > 3 ? (c + 5 + Math.sqrt((c + 9) * (c + 1))) / 16 : 0, zero);
}
/** Limit height functional of the centre (left eigenvector of 1). */
export function limitOf(X, N, scheme) { const s = (a) => { let t = X[0].map(() => 0); for (let i = 0; i < N; i++) t = add(t, X[1 + a * N + i]); return t; }; if (scheme === 'loop') { const w = 1 / (N + 3 / ((8 * (1 - loopWeight(N))) / N)); return add(mul(1 - N * w, X[0]), s(0), w); } return mul(1 / (N * (N + 5)), add(add(mul(N * N, X[0]), s(0), 4), s(1))); }
/** An uneven start: a star in the plane with bent heights; `r` gives numbers in [0, 1). */
export function startStar(N, scheme, r) {
  const X = [[0, 0, 0.35]], put = (rad, ang) => { const a = ang + 0.12 * (r() - 0.5), q = rad * (1 + 0.24 * (r() - 0.5)), x = q * Math.cos(a), y = q * Math.sin(a); X.push([x, y, 0.42 * x * x - 0.3 * y * y + 0.16 * x * y + 0.2 * x + 0.12 * (r() - 0.5)]); }, w = (2 * Math.PI) / N;
  const rings = scheme === 'loop' ? [[1, 0], [1.75, 0.5], [2, 0]] : [[1, 0], [1.42, 0.5], [2, 0], [2.25, 0.3], [2.25, -0.3]]; for (const [rad, off] of rings) for (let i = 0; i < N; i++) put(rad, (i + off) * w); return X;
}
/** Star after k steps, seen through the microscope: limit point at 0, tangent plane removed, across divided by λ^k and up by λ^(2k). `bend` is the size of the rest divided by the mean square distance. */
export function microscope(N, scheme, r, top) {
  const A = starMatrix(N, scheme), l = lambdaOf(N, scheme), out = []; let X = startStar(N, scheme, r); const c = limitOf(X, N, scheme);
  for (let k = 0; k <= top; k++) {
    const s = l ** -k, Y = X.map((p) => mul(s, sub(p, c))); let xx = 0, xy = 0, yy = 0, xz = 0, yz = 0; for (const [x, y, z] of Y) { xx += x * x; xy += x * y; yy += y * y; xz += x * z; yz += y * z; }
    const D = xx * yy - xy * xy, a = (xz * yy - yz * xy) / D, b = (yz * xx - xz * xy) / D, Z = Y.map(([x, y, z]) => [x, y, (z - a * x - b * y) * s]); let big = 0, sq = 0; Z.forEach(([x, y, z]) => { big += z * z; sq += x * x + y * y; }); out.push({ P: Z, bend: Math.sqrt(big / Z.length) / (sq / Z.length) }); X = apply(A, X);
  }
  return out;
}
/** Loop's rule with any vertex weight a: raised centre over a flat regular ring; `point` is the height of the centre over the ring divided by the ring's radius. */
export function spike(N, a, top, h = 0.8) { const l = lambdaOf(N, 'loop'); return seq(0, top, top, (k) => h * ((a - 3 / 8) / l) ** k); }
/** The same, by applying the rule to the points themselves. */
export function spikeRun(N, a, top, h = 0.8) { let c = h, ring = seq(0, N - 1, N - 1, (i) => [Math.cos((2 * Math.PI * i) / N), Math.sin((2 * Math.PI * i) / N), 0]); const out = [], turn = (i) => ring[((i % N) + N) % N]; for (let k = 0; k <= top; k++) { const m = ring.reduce((s, p) => s + p[2], 0) / N; out.push((c - m) / Math.hypot(ring[0][0], ring[0][1])); const next = ring.map((p, i) => p.map((x, q) => (3 * (x + (q === 2 ? c : 0)) + turn(i + 1)[q] + turn(i - 1)[q]) / 8)); c = a * c + (1 - a) * m; ring = next; } return out; }
export const weightBounds = (N) => { const c = Math.cos((2 * Math.PI) / N) / 4; return [-c, 3 / 4 + c]; };
