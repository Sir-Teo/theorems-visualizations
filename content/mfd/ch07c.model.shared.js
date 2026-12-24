// Models for Manifolds 7.8 (degree), 7.9 (linking integral) and 7.12 (de Rham's theorem on a surface with two holes). Plain functions, no drawing.
export const TAU = 2 * Math.PI;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* ── 7.8: f(z) = product of (z − a) over `A` times product of conj(z − b) over `B` ── */
const OUT = { re: 0, im: 0, zr: 0, zi: 0, cr: 0, ci: 0, J: 0, size: 0 };
/** Value, the two derivatives f_z and f_z̄, and the Jacobian J = |f_z|² − |f_z̄|². The answer is one object used again by the next call: read it at once. */
export function product(A, B, x, y) {
  let pr = 1, pi = 0, dpr = 0, dpi = 0, qr = 1, qi = 0, dqr = 0, dqi = 0, t;
  for (let i = 0; i < A.length; i++) { const a = A[i], u = x - a[0], w = y - a[1]; t = dpr * u - dpi * w + pr; dpi = dpr * w + dpi * u + pi; dpr = t; t = pr * u - pi * w; pi = pr * w + pi * u; pr = t; }
  for (let i = 0; i < B.length; i++) { const b = B[i], u = x - b[0], w = y - b[1]; t = dqr * u - dqi * w + qr; dqi = dqr * w + dqi * u + qi; dqr = t; t = qr * u - qi * w; qi = qr * w + qi * u; qr = t; }
  const p = dpr * dpr + dpi * dpi, q = qr * qr + qi * qi;
  const m = (pr * pr + pi * pi) * (dqr * dqr + dqi * dqi); OUT.re = pr * qr + pi * qi; OUT.im = pi * qr - pr * qi; OUT.zr = dpr * qr + dpi * qi; OUT.zi = dpi * qr - dpr * qi; OUT.cr = pr * dqr + pi * dqi; OUT.ci = pi * dqr - pr * dqi; OUT.J = p * q - m; OUT.size = p * q + m; return OUT;
}
/** Radius that holds every solution of f(z) = w with |w| ≤ m. */
export const reach = (A, B, m) => Math.max(0, ...[...A, ...B].map((a) => Math.hypot(a[0], a[1]))) + m ** (1 / (A.length + B.length));
/** All z with f(z) = w: Newton's method from a net of starting points. Each comes with its sign (0 if the point is critical). */
export function preimages(A, B, w, net = 32) {
  if (w[0] === 0 && w[1] === 0) return [...A, ...B].filter((a, i, L) => !L.slice(0, i).some((b) => b[0] === a[0] && b[1] === a[1])).map(([x, y]) => { const f = product(A, B, x, y); return { x, y, sign: Math.abs(f.J) < 1e-9 ? 0 : Math.sign(f.J) }; });
  const R = reach(A, B, Math.hypot(w[0], w[1])) + 1e-3, out = [];
  for (let i = 0; i < net; i++) for (let j = 0; j < net; j++) {
    let x = -R + ((i + 0.51) * 2 * R) / net, y = -R + ((j + 0.47) * 2 * R) / net, ok = false;
    for (let k = 0; k < 30; k++) {
      const f = product(A, B, x, y), r = f.re - w[0], s = f.im - w[1]; if (Math.abs(f.J) < 1e-14) break;
      const dx = (-(f.zr * r + f.zi * s) + f.cr * r + f.ci * s) / f.J, dy = (-(f.zr * s - f.zi * r) + f.ci * r - f.cr * s) / f.J, len = Math.hypot(dx, dy);
      if (len < 1e-11) { ok = Math.hypot(r, s) < 1e-8; break; } const cut = Math.min(1, R / len / 2); x += dx * cut; y += dy * cut; if (Math.hypot(x, y) > 2 * R) break;
    }
    if (ok && !out.some((p) => Math.hypot(p.x - x, p.y - y) < 1e-6)) { const f = product(A, B, x, y); out.push({ x, y, sign: Math.abs(f.J) < 1e-5 * f.size ? 0 : Math.sign(f.J) }); }
  }
  return out.sort((p, q) => p.x - q.x);
}
/** Numbers of preimages with sign + and − for all values on the line Im w = h, counted on n × n × 2 triangles. */
export function countsOnLine(A, B, h, lo, hi, bins = 240, n = 150) {
  const R = reach(A, B, Math.hypot(Math.max(-lo, hi), h)) * 1.04, U = new Float64Array((n + 1) ** 2), V = new Float64Array((n + 1) ** 2), plus = new Float64Array(bins + 1), minus = new Float64Array(bins + 1);
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const f = product(A, B, -R + (2 * R * i) / n + 1.3e-7, -R + (2 * R * j) / n + 0.7e-7); U[i * (n + 1) + j] = f.re; V[i * (n + 1) + j] = f.im - h; }
  const tri = (a, b, c) => {
    const s = (V[a] > 0) + (V[b] > 0) + (V[c] > 0); if (s === 0 || s === 3) return; const cut = []; for (const [p, q] of [[a, b], [b, c], [c, a]]) if (V[p] > 0 !== V[q] > 0) cut.push(U[p] + ((U[q] - U[p]) * V[p]) / (V[p] - V[q]));
    const det = (U[b] - U[a]) * (V[c] - V[a]) - (U[c] - U[a]) * (V[b] - V[a]), bin = (x) => clamp(Math.ceil(((x - lo) / (hi - lo)) * bins - 0.5), 0, bins), T = det > 0 ? plus : minus; T[bin(Math.min(...cut))]++; T[bin(Math.max(...cut))]--;
  };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; tri(a, b, b + 1); tri(a, b + 1, a + 1); }
  const out = []; let p = 0, m = 0; for (let k = 0; k < bins; k++) { p += plus[k]; m += minus[k]; out.push([lo + ((hi - lo) * (k + 0.5)) / bins, p, m]); } return out;
}
/** The fold J = 0 as short pieces: [z, z′, f(z), f(z′)] on an n × n net of the square |x|, |y| ≤ R. */
export function folds(A, B, R, n = 110) {
  const at = (i, j) => [-R + (2 * R * i) / n + 1.1e-7, -R + (2 * R * j) / n + 2.3e-7], J = new Float64Array((n + 1) ** 2), out = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) J[i * (n + 1) + j] = product(A, B, ...at(i, j)).J;
  const f = (p) => { const q = product(A, B, p[0], p[1]); return [q.re, q.im]; }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const T of [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]]) { const v = T.map(([a, b]) => J[a * (n + 1) + b]), cut = []; for (let k = 0; k < 3; k++) { const m = (k + 1) % 3; if (v[k] > 0 !== v[m] > 0) { const t = v[k] / (v[k] - v[m]), p = at(...T[k]), q = at(...T[m]); cut.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } } if (cut.length === 2) out.push([...cut, f(cut[0]), f(cut[1])]); }
  return out;
}
/** Sphere point of the plane point w; the north pole is infinity, the unit circle the equator. */
export const onSphere = (x, y, r = 1) => { const q = x * x + y * y; return Number.isFinite(q) ? [(2 * r * x) / (1 + q), (2 * r * y) / (1 + q), (r * (q - 1)) / (1 + q)] : [0, 0, r]; };
const G1 = 0.5 - 0.5 / Math.sqrt(3), G2 = 0.5 + 0.5 / Math.sqrt(3);
/** Integral of f*ω over the sector 0 ≤ arg z ≤ θ, over 4π, for ω = 4λ²/(1+λ²|w−c|²)² du∧dv: the round area form for c = 0, λ = 1, gathered round c for larger λ. Also the same without signs. */
export function sectorArea(A, B, c, lam, nTheta = 360, nPhi = 40, fine = 0.6, depth = 12) {
  const out = [[0, 0, 0]], h = Math.PI / nPhi, k = TAU / nTheta, l2 = lam * lam, far = Math.max(...[...A, ...B].map((z) => Math.hypot(z[0], z[1]))), size = Math.hypot(c[0], c[1]); let s = 0, u = 0;
  // cell from (a, b), h wide in the polar angle and k in the longitude: cut into four while the part of ω that its image may cover is large, then 2 × 2 Gauss points
    // near infinity |f| ≥ (|z| − far)^(number of factors) keeps the image away from c
  const cell = (a, b, h, k, left) => {
    const r = Math.tan((a + h / 2) / 2), t = b + k / 2, g = product(A, B, r * Math.cos(t), r * Math.sin(t)), wide = Math.sqrt(g.size) * Math.max((h * (1 + r * r)) / 2, r * k), near = Math.max(0, Math.hypot(g.re - c[0], g.im - c[1]) - 1.2 * wide, Math.max(0, Math.tan(a / 2) - far) ** (A.length + B.length) - size);
    if (left && (2 * lam * wide) / (1 + l2 * near * near) > fine) { for (const p of [a, a + h / 2]) for (const q of [b, b + k / 2]) cell(p, q, h / 2, k / 2, left - 1); return; }
    for (const p of [G1, G2]) for (const q of [G1, G2]) { const half = (a + p * h) / 2, r = Math.tan(half), t = b + q * k, f = product(A, B, r * Math.cos(t), r * Math.sin(t)), m = 1 + l2 * ((f.re - c[0]) ** 2 + (f.im - c[1]) ** 2), d = ((4 * l2 * f.J) / (m * m)) * r * (0.5 / Math.cos(half) ** 2) * h * k * 0.25; s += d; u += Math.abs(d); }
  };
  for (let i = 0; i < nTheta; i++) { for (let j = 0; j < nPhi; j++) cell(j * h, i * k, h, k, depth); out.push([(i + 1) * k, s / (4 * Math.PI), u / (4 * Math.PI)]); }
  return out;
}
/** The signed integral over the sector once more, by Stokes on its two edges: ω = d(2ρ²/(1+ρ²) dφ) with ρ = λ|w−c|. For the tests. */
export function sectorByEdges(A, B, c, lam, theta, n = 40000) {
  const ray = (t) => { let s = 0; for (let i = 0; i < n; i++) { const half = ((i + 0.5) * Math.PI) / 2 / n, r = Math.tan(half), x = Math.cos(t), y = Math.sin(t), f = product(A, B, r * x, r * y), a = f.re - c[0], b = f.im - c[1], du = f.zr * x - f.zi * y + f.cr * x + f.ci * y, dv = f.zr * y + f.zi * x + f.ci * x - f.cr * y; s += ((lam * lam * (a * dv - b * du)) / (1 + lam * lam * (a * a + b * b)) / Math.cos(half) ** 2) * (Math.PI / 2 / n); } return s / TAU; };
  return ray(0) - ray(theta) + ((A.length - B.length) * theta) / TAU;
}
/** (1−t)z + t z²: solutions of f(z) = w for real w > 0 (one if t = 0). */
export const leakRoots = (t, w = 1) => (t === 0 ? [w] : [((t - 1) + Math.sqrt((1 - t) ** 2 + 4 * t * w)) / (2 * t), ((t - 1) - Math.sqrt((1 - t) ** 2 + 4 * t * w)) / (2 * t)]);
/** Share (over 4π) of the pulled-back area of (1−t)z + t z² that lies in |z| ≤ R: by Stokes a circle integral of |f|²/(1+|f|²) d arg f, over 2π. */
export function leakShare(t, R = 10, n = 720) { let s = 0; for (let i = 0; i < n; i++) { const a = ((i + 0.5) * TAU) / n, x = R * Math.cos(a), y = R * Math.sin(a), u = (1 - t) * x + t * (x * x - y * y), v = (1 - t) * y + 2 * t * x * y, dr = 1 - t + 2 * t * x, di = 2 * t * y, q = u * u + v * v, zr = -y, zi = x, du = dr * zr - di * zi, dv = dr * zi + di * zr; s += (u * dv - v * du) / (1 + q); } return s / n; }

/* ── 7.9: linking ── */
/** Integral of (r1−r2)·(dr1×dr2)/|r1−r2|³ over two straight pieces k→k2 and l→l2, over 4π (exact: a signed solid angle). */
export function pairLink(k, k2, l, l2) {
  const a = sub(l, k), b = sub(l, k2), c = sub(l2, k2), d = sub(l2, k), A = Math.hypot(...a), B = Math.hypot(...b), C = Math.hypot(...c), D = Math.hypot(...d), ca = dot(c, a), n = cross(c, a);
  return (Math.atan2(dot(b, n), A * B * C + dot(a, b) * C + ca * B + dot(b, c) * A) - Math.atan2(dot(d, n), C * D * A + dot(c, d) * A + ca * D + dot(d, a) * C)) / TAU;
}
/** Table of all pairs of edges of two closed polygons, and its sum. */
export function linkTable(P, Q) { const T = new Float64Array(P.length * Q.length); let s = 0; for (let i = 0; i < P.length; i++) for (let j = 0; j < Q.length; j++) { const v = pairLink(P[i], P[(i + 1) % P.length], Q[j], Q[(j + 1) % Q.length]); T[i * Q.length + j] = v; s += v; } return { T, sum: s }; }
export const linking = (P, Q) => linkTable(P, Q).sum;
/** The same double integral by a plain sum over n × m points of the smooth curves; `third` = −1 gives the numerator with the third bracket's sign as printed in 1877 (in Gauss's order r'−r). */
export function pointSum(f, g, n, m = n, third = 1) {
  const e = 1e-5, tab = (h, N) => Array.from({ length: N }, (_, i) => { const t = ((i + 0.5) * TAU) / N, p = h(t), u = h(t + e), w = h(t - e); return [p, u.map((q, k) => (q - w[k]) / (2 * e))]; }), F = tab(f, n), G = tab(g, m); let s = 0;
  for (const [p, dp] of F) for (const [q, dq] of G) { const d = sub(p, q), x = cross(dp, dq); s += (d[0] * x[0] + d[1] * x[1] + third * d[2] * x[2]) / Math.hypot(...d) ** 3; }
  return (s * TAU * TAU) / (n * m * 4 * Math.PI);
}
const segDist = (p, p2, q, q2) => { // shortest distance of two segments
  const u = sub(p2, p), v = sub(q2, q), w = sub(p, q), a = dot(u, u), b = dot(u, v), c = dot(v, v), d = dot(u, w), e = dot(v, w), D = a * c - b * b; let s = D > 1e-12 ? clamp((b * e - c * d) / D, 0, 1) : 0, t = clamp((b * s + e) / c, 0, 1); s = clamp((b * t - d) / a, 0, 1); return Math.hypot(w[0] + s * u[0] - t * v[0], w[1] + s * u[1] - t * v[1], w[2] + s * u[2] - t * v[2]);
};
export function gap(P, Q) { let m = Infinity; for (let i = 0; i < P.length; i++) for (let j = 0; j < Q.length; j++) m = Math.min(m, segDist(P[i], P[(i + 1) % P.length], Q[j], Q[(j + 1) % Q.length])); return m; }
export const polygon = (f, n) => Array.from({ length: n }, (_, i) => f((TAU * i) / n));
const { cos, sin } = Math;
/** The curves on offer. `second(x)` is pushed along the x axis; `third` stays. `touch`: all x at which the first two smooth curves meet, solved by hand. */
export const CURVES = {
  ring: { first: (t) => [cos(t), sin(t), 0], second: (x) => (t) => [x + cos(t), 0, sin(t)], touch: [-2, 0, 2], n: 48, m: 48 },
  twice: { first: (t) => [cos(t), sin(t), 0], second: (x) => (t) => { const r = 1 + 0.22 * cos(t); return [x + r * cos(2 * t), 0.22 * sin(t), r * sin(2 * t)]; }, touch: [-2.22, -1.78, -0.22, 1 - Math.sqrt(1 - 0.22 ** 2), 0.22, 1 + Math.sqrt(1 - 0.22 ** 2)], n: 48, m: 96 },
  three: { first: (t) => [2 * cos(t), sin(t), 0], second: (x) => (t) => [x + sin(t), 0, 2 * cos(t)], third: (t) => [0, 2 * cos(t), sin(t)], touch: [-3, -1, 1, 3], n: 48, m: 48 },
};
/** Two linked circles, turned by 0.7 about z and then tilted by `a` about x. */
export const tilted = (a) => { const turn = ([x, y, z]) => { const X = x * cos(0.7) - y * sin(0.7), Y = x * sin(0.7) + y * cos(0.7); return [X, Y * cos(a) - z * sin(a), Y * sin(a) + z * cos(a)]; }; return [(t) => turn([cos(t), sin(t), 0]), (t) => turn([1 + cos(t), 0, sin(t)])]; };

/** Point of a Kepler ellipse (Sun at the origin) at true anomaly ν; angles of the element list in degrees. */
export function orbit([, a, e, i, om, w]) {
  const D = Math.PI / 180, I = i * D, O = om * D, W = w * D, P = [cos(O) * cos(W) - sin(O) * sin(W) * cos(I), sin(O) * cos(W) + cos(O) * sin(W) * cos(I), sin(W) * sin(I)], Q = [-cos(O) * sin(W) - sin(O) * cos(W) * cos(I), -sin(O) * sin(W) + cos(O) * cos(W) * cos(I), cos(W) * sin(I)], normal = cross(P, Q);
  const far = (n) => { const x = dot(n, P), y = dot(n, Q); return (a * (1 - e * e)) / (1 + e * x / Math.hypot(x, y)); }; // distance from the Sun in a direction of the orbit's plane
  return { P, Q, normal, far, at: (E) => [0, 1, 2].map((k) => a * (cos(E) - e) * P[k] + a * Math.sqrt(1 - e * e) * sin(E) * Q[k]) };
}
/** Gauss's test: distances of both orbits at the two ends of their common line of nodes; linked if the order differs. The sign follows our formula. */
export function nodes(o1, o2) {
  const N = cross(o1.normal, o2.normal), L = Math.hypot(...N), n = N.map((x) => x / L), m = n.map((x) => -x), one = [o1.far(n), o2.far(n)], two = [o1.far(m), o2.far(m)], a = one[1] < one[0], b = two[1] < two[0];
  return { n, one, two, linked: a !== b, lk: a === b ? 0 : a ? 1 : -1 };
}

/* ── 7.12: surface of a 5 × 3 × 1 block with two square holes ── */
export const HOLES = [[1.5, 1.5], [3.5, 1.5]];
const solid = (i, j, k) => k === 0 && i >= 0 && i < 5 && j >= 0 && j < 3 && !(j === 1 && (i === 1 || i === 3));
function build() {
  const V = [], id = new Map(), F = [], E = [], eid = new Map();
  const vert = (p) => { const key = p.map((q) => Math.round(2 * q)).join(); if (!id.has(key)) { id.set(key, V.length); V.push(p); } return id.get(key); };
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if (solid(i, j, 0)) for (let ax = 0; ax < 3; ax++) for (const s of [0, 1]) {
    const nb = [i, j, 0]; nb[ax] += s ? 1 : -1; if (solid(...nb)) continue; const u = (ax + 1) % 3, w = (ax + 2) % 3;
    for (let p = 0; p < 2; p++) for (let q = 0; q < 2; q++) { const at = (a, b) => { const x = [i, j, 0]; x[ax] += s; x[u] += (p + a) / 2; x[w] += (q + b) / 2; return vert(x); }, c = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)]; if (!s) c.reverse(); F.push([c[0], c[1], c[2]], [c[0], c[2], c[3]]); }
  }
  const edge = (a, b) => { const k = a < b ? `${a},${b}` : `${b},${a}`; if (!eid.has(k)) { eid.set(k, E.length); E.push(a < b ? [a, b] : [b, a]); } return [eid.get(k), a < b ? 1 : -1]; };
  const FE = F.map(([a, b, c]) => [edge(a, b), edge(b, c), edge(c, a)]), near = V.map(() => []); E.forEach(([a, b], e) => { near[a].push([b, e, 1]); near[b].push([a, e, -1]); });
  const sides = E.map(() => []); FE.forEach((t, f) => t.forEach(([e, s]) => sides[e].push([f, s])));
  return { V, F, E, FE, near, sides, id: (p) => id.get(p.map((q) => Math.round(2 * q)).join()), edge };
}
export const MESH = build();
/** Closed chain (one whole number per edge) through the corners given, along the grid. */
function chain(corners) { const c = new Int32Array(MESH.E.length); corners.forEach((p, k) => { const q = corners[(k + 1) % corners.length], n = Math.round(2 * Math.max(...p.map((x, i) => Math.abs(q[i] - x)))); let a = MESH.id(p); for (let s = 1; s <= n; s++) { const b = MESH.id(p.map((x, i) => x + ((q[i] - x) * s) / n)), [e, g] = MESH.edge(a, b); c[e] += g; a = b; } }); return c; }
const box = (x0, x1, y0, y1, z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], hoop = (x0, x1, y) => [[x0, y, 0], [x0, y, 1], [x1, y, 1], [x1, y, 0]];
export const CYCLES = { a1: chain(box(1, 2, 1, 2, 1)), a2: chain(box(3, 4, 1, 2, 1)), b1: chain(hoop(0, 1, 1.5).reverse()), b2: chain(hoop(4, 5, 1.5)), rim: chain(box(0, 5, 0, 3, 1)), bar: chain(hoop(2, 3, 1.5)), waist: chain([[2.5, 0, 0], [2.5, 3, 0], [2.5, 3, 1], [2.5, 0, 1]]) };
/** Four closed forms as edge integrals: turning round hole i, over 2π; linking with a core curve inside ring i. */
function forms() {
  const turn = ([cx, cy]) => MESH.E.map(([a, b]) => { const p = MESH.V[a], q = MESH.V[b], x = p[0] - cx, y = p[1] - cy, u = q[0] - cx, w = q[1] - cy; return Math.atan2(x * w - y * u, x * u + y * w) / TAU; });
  const core = [box(0.5, 2.3, 0.5, 2.5, 0.5), box(2.7, 4.5, 0.5, 2.5, 0.5)], link = (C) => MESH.E.map(([a, b]) => C.reduce((s, p, k) => s + pairLink(MESH.V[a], MESH.V[b], p, C[(k + 1) % 4]), 0));
  return [turn(HOLES[0]), turn(HOLES[1]), link(core[0]), link(core[1])];
}
export const FORMS = forms();
export const period = (form, c) => { let s = 0; for (let e = 0; e < c.length; e++) if (c[e]) s += c[e] * form[e]; return s; };
/** A bumpy function on the surface and its differential; and x dy, which is not closed. */
export const BUMP = MESH.V.map(([x, y, z]) => 0.16 * sin(1.7 * x + 0.4) * cos(1.3 * y) + 0.1 * z * cos(x - y));
export const EXACT = MESH.E.map(([a, b]) => BUMP[b] - BUMP[a]);
export const NOTCLOSED = MESH.E.map(([a, b]) => ((MESH.V[a][0] + MESH.V[b][0]) / 2) * (MESH.V[b][1] - MESH.V[a][1]));
export const combine = (c, exact = 0) => MESH.E.map((_, e) => c[0] * FORMS[0][e] + c[1] * FORMS[1][e] + c[2] * FORMS[2][e] + c[3] * FORMS[3][e] + exact * EXACT[e]);
/** Values of the closed form on each triangle as a tangent vector in space (constant there). */
export function arrows(form) {
  return MESH.F.map(([a, b, c], f) => { const A = MESH.V[a], u = sub(MESH.V[b], A), w = sub(MESH.V[c], A), [e1, , e3] = MESH.FE[f], p = e1[1] * form[e1[0]], q = -e3[1] * form[e3[0]], uu = dot(u, u), uw = dot(u, w), ww = dot(w, w), D = uu * ww - uw * uw, s = (p * ww - q * uw) / D, t = (q * uu - p * uw) / D; return [0, 1, 2].map((k) => s * u[k] + t * w[k]); });
}
/** Push a closed chain over triangles: `steps` times add ± the boundary of a triangle that touches it, with a taste for lengths near twice `goal` (the length at the start). */
export function push(c, steps, rand, goal) {
  const x = Int32Array.from(c), len = () => x.reduce((s, q) => s + Math.abs(q), 0), start = goal ?? len();
  for (let k = 0; k < steps; k++) { let best = null; const long = len(); for (let tries = 0; tries < 24; tries++) { const on = []; for (let e = 0; e < x.length; e++) if (x[e]) on.push(e); if (!on.length) return x; const e = on[Math.floor(rand() * on.length)], [f, s] = MESH.sides[e][rand() < 0.5 ? 0 : 1], g = -s * Math.sign(x[e]); let d = 0, twice = 0; for (const [q, r] of MESH.FE[f]) { d += Math.abs(x[q] + g * r) - Math.abs(x[q]); if (Math.abs(x[q] + g * r) > 1) twice = 9; } const cost = (long < 2 * start ? -0.7 : 3) * d + 4 * rand() + twice; if (!best || cost < best.cost) best = { cost, f, g }; } for (const [q, r] of MESH.FE[best.f]) x[q] += best.g * r; }
  return x;
}
/** Try to integrate a form to a function: walk outwards from one corner and add up. Returns the values and, for each edge, the misfit h(b) − h(a) − form(edge). */
export function potential(form) {
  const h = new Float64Array(MESH.V.length).fill(NaN), queue = [MESH.id([0, 0, 1])]; h[queue[0]] = 0;
  for (let k = 0; k < queue.length; k++) for (const [b, e, s] of MESH.near[queue[k]]) if (Number.isNaN(h[b])) { h[b] = h[queue[k]] + s * form[e]; queue.push(b); }
  return { h, miss: MESH.E.map(([a, b], e) => h[b] - h[a] - form[e]) };
}
/** Coefficients c with M c = target, by elimination; null if M is singular. */
export function solve(M, target) { const n = M.length, A = M.map((r, i) => [...r, target[i]]); for (let k = 0; k < n; k++) { let p = k; for (let i = k; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i; if (Math.abs(A[p][k]) < 1e-9) return null; [A[k], A[p]] = [A[p], A[k]]; for (let i = 0; i < n; i++) if (i !== k) { const q = A[i][k] / A[k][k]; for (let j = k; j <= n; j++) A[i][j] -= q * A[k][j]; } } return A.map((r, i) => r[n] / r[i]); }
