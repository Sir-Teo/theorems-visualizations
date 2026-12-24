// DG 7.5, 7.8, 7.9, 7.10: models. S = −dN and H = (k₁ + k₂)/2, as in chapter 6.
import { forms, add, sub, mul, dot, cross, len, unit } from './ch06.shared.js';
export { add, sub, mul, dot, cross, len, unit };
export const { PI, sqrt, cos, sin, cosh, sinh, abs, hypot } = Math;

/** Curvature of any patch F(u, w) from its points alone: central differences of step h, then the forms of chapter 6. */
export function measure(F, u, w, h = 2e-3) {
  const p = F(u, w), a = F(u + h, w), b = F(u - h, w), c = F(u, w + h), d = F(u, w - h), k = 1 / (2 * h), q = 1 / (h * h);
  const pp = F(u + h, w + h), pm = F(u + h, w - h), mp = F(u - h, w + h), mm = F(u - h, w - h), three = (f) => [f(0), f(1), f(2)];
  return forms({ p, u: three((i) => (a[i] - b[i]) * k), v: three((i) => (c[i] - d[i]) * k), uu: three((i) => (a[i] - 2 * p[i] + b[i]) * q), vv: three((i) => (c[i] - 2 * p[i] + d[i]) * q), uv: three((i) => (pp[i] - pm[i] - mp[i] + mm[i]) * q / 4) });
}
/** Unit normal X_u × X_w of a patch. */
export function normalAt(F, u, w, h = 1e-4) { return unit(cross(sub(F(u + h, w), F(u - h, w)), sub(F(u, w + h), F(u, w - h)))); }
export function bisect(f, a, b, n = 70) { const s = f(a) > 0; for (let i = 0; i < n; i++) { const m = (a + b) / 2; if (f(m) > 0 === s) a = m; else b = m; } return (a + b) / 2; }

/* ── 7.5: rings of radius 1, separation x = d/R; u = d/(2a) ── */
export const LIMIT_U = bisect((u) => 1 - u * Math.tanh(u), 1, 1.5), LIMIT = (2 * LIMIT_U) / cosh(LIMIT_U);
const spread = (u) => (2 * u) / cosh(u);
export const ringOf = (u) => ({ u, x: spread(u), neck: 1 / cosh(u), area: (2 * u + sinh(2 * u)) / cosh(u) ** 2 }); // area in units of πR²
/** The catenoid through both rings with the wide or the thin neck; null beyond the limit. */
export function ringCatenoid(x, which = 'wide') { if (!(x > 0 && x <= LIMIT)) return null; return ringOf(which === 'wide' ? bisect((u) => x - spread(u), 0, LIMIT_U) : bisect((u) => spread(u) - x, LIMIT_U, 60)); }
export const EVEN = ringOf(bisect((u) => ringOf(u).area - 2, 0.3, LIMIT_U)); // as much area as two discs
/** Separation at which the stable catenoid has the neck c. */
export const separationOf = (c) => 2 * c * Math.acosh(1 / c);
/** r = cosh(cz): curvatures with the outward normal, along the meridian (m) and round the axis (p). */
export function meridian(c, z) { const r = cosh(c * z), L = sqrt(1 + (c * sinh(c * z)) ** 2); return { r, slope: c * sinh(c * z), m: (c * c * r) / L ** 3, p: -1 / (r * L), H: (c * c - 1) / (2 * r * L ** 3) }; }
export const profileSurface = (c) => (u, z) => [cosh(c * z) * cos(u), cosh(c * z) * sin(u), z];
/** Lines through the axis, climbing `climb` per radian; `tilt` is their own slope. */
export const screw = (climb, tilt) => (s, t) => [s * cos(t), s * sin(t), climb * t + tilt * s];
export function screwH(climb, tilt, s) { const W2 = climb * climb + (1 + tilt * tilt) * s * s; return (tilt * (2 * climb * climb + (1 + tilt * tilt) * s * s)) / (2 * W2 ** 1.5); }
/** Turn a point by the angle α round the line through 0 with unit direction k. */
export function turn(p, k, a) { const c = cos(a), s = sin(a); return add(add(mul(p, c), mul(cross(k, p), s)), mul(k, dot(k, p) * (1 - c))); }
/** Height of a point above the nearest sheet of the screw surface. */
export function heightGap([x, y, z], climb, tilt) { let best = Infinity; const s = hypot(x, y), t = Math.atan2(y, x); for (const [r, q] of [[s, t], [-s, t + PI]]) { const h = z - climb * q - tilt * r, turnUp = 2 * PI * climb; best = Math.min(best, abs(h - turnUp * Math.round(h / turnUp))); } return best; }

/* ── 7.8 ── */
export const enneper = (u, v) => [u - u ** 3 / 3 + u * v * v, -v + v ** 3 / 3 - v * u * u, u * u - v * v];
export const SHAPES = {
  enneper: { label: 'Enneper', F: (u, v) => enneper(u, -v), U: 0.9, V: 0.9, range: 1.75, tall: 0.81, minimal: true },
  catenoid: { label: 'catenoid', F: (u, v) => [cosh(v) * cos(u), cosh(v) * sin(u), v], U: PI, V: 1.2, range: 2.1, tall: 1.2, minimal: true },
  helicoid: { label: 'helicoid', F: (u, v) => [sinh(v) * cos(u), sinh(v) * sin(u), u], U: 2.2, V: 1.25, range: 2.5, tall: 2.2, minimal: true, always: true },
  bowl: { label: 'bowl', F: (u, v) => [u, v, (u * u + 2 * v * v) / 2 - 0.6], U: 1.1, V: 1.1, range: 1.8, tall: 1.22 },
  sphere: { label: 'sphere', F: (u, v) => [cos(v) * cos(u), cos(v) * sin(u), sin(v)], U: PI, V: 1.3, range: 1.35, tall: 1, round: true },
};
export const stretched = (F, k) => (u, v) => { const p = F(u, v); return [p[0], p[1], k * p[2]]; };
/** Largest change of an angle between two directions when lengths grow by s₁ and s₂ along perpendicular axes (degrees). */
export const angleError = (s1, s2) => { const a = abs(s1), b = abs(s2); return a + b === 0 ? NaN : (360 / PI) * Math.asin(Math.min(1, abs(a - b) / (a + b))); };
/** g = zⁿ, h′ = zⁿ: Enneper's surface for n = 1, a flat point at 0 for n ≥ 2. */
export const flower = (n) => (x, y) => { const r = hypot(x, y), t = Math.atan2(y, x), m = 2 * n + 1, q = r ** m / m; return [(r * cos(t) - q * cos(m * t)) / 2, -(r * sin(t) + q * sin(m * t)) / 2, (r ** (n + 1) * cos((n + 1) * t)) / (n + 1)]; };
export const fromStereo = ([a, b]) => { const q = a * a + b * b; return [(2 * a) / (1 + q), (2 * b) / (1 + q), (q - 1) / (1 + q)]; };

/* ── 7.9: complex numbers [re, im], polynomials (ascending), rational functions c·∏ pₖ^eₖ ── */
export const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cadd = (a, b) => [a[0] + b[0], a[1] + b[1]], cabs = (a) => hypot(a[0], a[1]);
export const cinv = (a) => { const q = a[0] * a[0] + a[1] * a[1]; return [a[0] / q, -a[1] / q]; }, cis = (t) => [cos(t), sin(t)];
export const cpow = (a, n) => { if (n === 1) return a; if (n === 2) return cmul(a, a); let r = [1, 0], b = n < 0 ? cinv(a) : a; for (let k = abs(n); k; k >>= 1) { if (k & 1) r = cmul(r, b); b = cmul(b, b); } return r; };
export const evalPoly = (p, z) => { let r = p[p.length - 1]; for (let i = p.length - 2; i >= 0; i--) r = cadd(cmul(r, z), p[i]); return r; };
const pmul = (a, b) => { const r = Array.from({ length: a.length + b.length - 1 }, () => [0, 0]); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] = cadd(r[i + j], cmul(x, y)); })); return r; };
const key = (p) => p.map((q) => q.map((x) => x.toPrecision(12)).join()).join('|');
const Z = [[0, 0], [1, 0]], MAX = 12;
/** Tidy a product: constants into c, powers of z split off, leading coefficient 1, equal factors joined. */
function product(c, list) {
  const out = new Map(), put = (p, e) => { const k = key(p), o = out.get(k); if (o) o.e += e; else out.set(k, { p, e }); };
  for (const { p: q, e } of list) { let p = q, low = 0; const big = Math.max(...p.map(cabs)); p = p.map((x) => (cabs(x) < 1e-13 * big ? [0, 0] : x)); while (p.length > 1 && !cabs(p[p.length - 1])) p = p.slice(0, -1); while (!cabs(p[low])) low++; p = p.slice(low); if (low) put(Z, e * low); const lead = p[p.length - 1]; c = cmul(c, cpow(lead, e)); if (p.length > 1) put(p.map((x) => cmul(x, cinv(lead))), e); }
  return { c, f: [...out.values()].filter((x) => x.e) };
}
export const rmul = (a, b) => product(cmul(a.c, b.c), [...a.f, ...b.f]), rpow = (a, n) => product(cpow(a.c, n), a.f.map(({ p, e }) => ({ p, e: e * n }))), rconst = (c) => ({ c, f: [] });
const expand = (c, f) => { let r = [c]; for (const { p, e } of f) for (let i = 0; i < e; i++) { r = pmul(r, p); if (r.length > 4 * MAX) throw new Error('the powers are too high'); } return r; };
export function radd(a, b) {
  if (!cabs(a.c)) return b; if (!cabs(b.c)) return a;
  const den = new Map(); for (const { p, e } of [...a.f, ...b.f]) if (e < 0) { const k = key(p); den.set(k, { p, e: Math.max(den.get(k)?.e ?? 0, -e) }); }
  const top = (r) => { const m = product(r.c, [...r.f, ...den.values()]); return expand(m.c, m.f); }, x = top(a), y = top(b), s = Array.from({ length: Math.max(x.length, y.length) }, (_, i) => cadd(x[i] ?? [0, 0], y[i] ?? [0, 0])), big = Math.max(...x.map(cabs), ...y.map(cabs));
  if (s.every((q) => cabs(q) < 1e-13 * big)) return rconst([0, 0]);
  return product([1, 0], [{ p: s, e: 1 }, ...[...den.values()].map(({ p, e }) => ({ p, e: -e }))]);
}
export const evalR = (r, z) => { let v = r.c; for (const { p, e } of r.f) v = cmul(v, cpow(evalPoly(p, z), e)); return v; };
/** Read a formula in z built with + − * / ^ (whole powers), brackets, numbers and i. Throws a short message. */
export function parseR(src) {
  const s = src.replace(/\s+/g, '').replace(/−/g, '-').replace(/·/g, '*'); let i = 0; const fail = (m) => { throw new Error(m); };
  if (!s) fail('empty formula'); if (s.length > 80) fail('formula too long');
  const sum = () => { let a = term(); while (s[i] === '+' || s[i] === '-') { const op = s[i++], b = term(); a = radd(a, op === '+' ? b : rmul(b, rconst([-1, 0]))); } return a; };
  const term = () => { let a = sign(); for (;;) { if (s[i] === '*') { i++; a = rmul(a, sign()); } else if (s[i] === '/') { i++; const b = sign(); if (!cabs(b.c)) fail('division by zero'); a = rmul(a, rpow(b, -1)); } else if (/[zi(]/.test(s[i] ?? '')) a = rmul(a, power()); else return a; } };
  const sign = () => { if (s[i] === '-') { i++; return rmul(sign(), rconst([-1, 0])); } if (s[i] === '+') { i++; return sign(); } return power(); };
  const power = () => { const a = atom(); if (s[i] !== '^') return a; i++; const m = /^(-?\d+|\(-?\d+\))/.exec(s.slice(i)); if (!m) fail('powers must be whole numbers'); if (s[i + m[0].length] === '.') fail('powers must be whole numbers'); i += m[0].length; const n = Number(m[0].replace(/[()]/g, '')); if (abs(n) > MAX) fail(`powers up to ${MAX} only`); if (!cabs(a.c)) return n > 0 ? a : fail('division by zero'); return rpow(a, n); };
  const atom = () => { const ch = s[i]; if (ch === '(') { i++; const a = sum(); if (s[i] !== ')') fail('a bracket is not closed'); i++; return a; } if (ch === 'z') { i++; return { c: [1, 0], f: [{ p: Z, e: 1 }] }; } if (ch === 'i') { i++; return rconst([0, 1]); } const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) fail(ch ? `cannot read “${ch}”` : 'the formula ends too early'); i += m[0].length; return rconst([Number(m[0]), 0]); };
  const r = sum(); if (i < s.length) fail(`cannot read “${s[i]}”`); if (!r.c.every(Number.isFinite)) fail('numbers too large'); return r;
}
/** Roots of a polynomial with leading coefficient 1 (Durand–Kerner), close ones joined: [{z, m}]. */
export function polyRoots(p) {
  const n = p.length - 1, R = 1 + Math.max(...p.slice(0, n).map(cabs)); let z = Array.from({ length: n }, (_, k) => mul2(cis(0.4 + (2 * PI * k) / n), R * 0.6));
  for (let it = 0; it < 400; it++) { let move = 0; z = z.map((x, k) => { let q = [1, 0]; z.forEach((y, j) => { if (j !== k) q = cmul(q, [x[0] - y[0], x[1] - y[1]]); }); const d = cmul(evalPoly(p, x), cinv(cabs(q) ? q : [1e-30, 0])); move = Math.max(move, cabs(d)); return [x[0] - d[0], x[1] - d[1]]; }); if (move < 1e-15 * R) break; }
  return cluster(z.map((x) => ({ z: x, m: 1 })), 1e-3 * Math.min(1, R));
}
const mul2 = (a, k) => [a[0] * k, a[1] * k];
function cluster(list, tol) { const out = []; for (const { z, m } of list) { const o = out.find((q) => cabs([q.z[0] - z[0], q.z[1] - z[1]]) < tol); if (o) { const w = abs(m) + o.w; o.z = [(o.z[0] * o.w + z[0] * abs(m)) / w, (o.z[1] * o.w + z[1] * abs(m)) / w]; o.w = w; o.m += m; } else out.push({ z: z.slice(), m, w: abs(m) }); } return out; }
export const divisor = (r) => cluster(r.f.flatMap(({ p, e }) => polyRoots(p).map(({ z, m }) => ({ z, m: m * e }))), 1e-3);
const GX = [0.1834346424956498, 0.525532409916329, 0.7966664774136267, 0.9602898564975363], GW = [0.362683783378362, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];
/** Everything about data g, h′ (dh = h′ dz): zeros, poles, ends, branch points, loop integrals, and ∫φ along segments. */
export function weierstrass(g, h) {
  if (!cabs(g.c)) throw new Error('g must not be 0'); if (!cabs(h.c)) throw new Error('h′ must not be 0');
  const A = rmul(h, rpow(g, -1)), B = rmul(h, g), G = divisor(g), D = divisor(h), apart = (p, q) => hypot(p[0] - q[0], p[1] - q[1]), at = (L, z) => L.find((q) => apart(q.z, z) < 2e-3)?.m ?? 0;
  /** (φ₁, φ₂, φ₃) at z as six real numbers: real and imaginary parts in turn. */
  const factors = [...new Map([...A.f, ...B.f, ...h.f].map((q) => [key(q.p), q.p])).values()], powers = [A, B, h].map((r) => factors.map((p) => r.f.find((q) => key(q.p) === key(p))?.e ?? 0));
  const phi = (z) => { const v = factors.map((p) => evalPoly(p, z)), of = (r, e) => { let x = r.c; for (let k = 0; k < v.length; k++) if (e[k]) x = cmul(x, cpow(v[k], e[k])); return x; }, a = of(A, powers[0]), b = of(B, powers[1]), c = of(h, powers[2]); return [(a[0] - b[0]) / 2, (a[1] - b[1]) / 2, -(a[1] + b[1]) / 2, (a[0] + b[0]) / 2, c[0], c[1]]; };
  const places = []; for (const { z } of [...G, ...D]) if (!places.some((q) => apart(q, z) < 2e-3)) places.push(z);
  const points = places.map((z) => { const og = at(G, z), oh = at(D, z); return { z, og, oh, order: oh - abs(og) }; });
  const gain = (s, f, d, q) => { for (let i = 0; i < 6; i += 2) { s[i] += q * (f[i] * d[0] - f[i + 1] * d[1]); s[i + 1] += q * (f[i] * d[1] + f[i + 1] * d[0]); } };
  /** Complex ∫ φ dz along the straight segment a → b (Gauss, `half` × 2 nodes). */
  const segment = (a, b, half = 4) => { const s = [0, 0, 0, 0, 0, 0], d = [b[0] - a[0], b[1] - a[1]], [X, w] = GAUSS[half]; for (let k = 0; k < 2 * half; k++) { const t = 0.5 + (k < half ? X[k] : -X[k - half]) / 2; gain(s, phi([a[0] + d[0] * t, a[1] + d[1] * t]), d, w[k % half] / 2); } return s; };
  const loop = (c, r, n = 96) => { const s = [0, 0, 0, 0, 0, 0]; let size = 0; for (let k = 0; k < n; k++) { const q = cis((2 * PI * k) / n), f = phi([c[0] + r * q[0], c[1] + r * q[1]]), d = [(-r * q[1] * 2 * PI) / n, (r * q[0] * 2 * PI) / n]; gain(s, f, d, 1); size += hypot(...f) * cabs(d); } return s.map((x) => (abs(x) < 1e-10 * size ? 0 : x)); };
  const ends = points.filter((q) => q.order < 0); for (const e of ends) { e.r = 0.5 * Math.min(1, ...points.filter((q) => q !== e).map((q) => apart(q.z, e.z))); e.loop = loop(e.z, e.r); }
  const sum = (L) => L.reduce((x, q) => x + q.m, 0), far = -sum(D) - 2 - abs(sum(G)); // order of the metric at infinity: < 0 means an end there too
  return { g, h, phi, segment, points, ends, far, branch: points.filter((q) => q.order > 0) };
}
const GAUSS = { 2: [[0.3399810435848563, 0.8611363115940526], [0.6521451548625461, 0.3478548451374538]], 4: [GX, GW] };
/** Real point from complex integrals: turn the data by θ, multiply the third entry by `spoil`. */
export const pose = (s, theta, spoil = 1) => { const c = cos(theta), d = sin(theta); return [c * s[0] - d * s[1], c * s[2] - d * s[3], spoil * (c * s[4] - d * s[5])]; };
/** Period vector of an end; exact zeros of cos and sin at quarter turns are kept. */
export const quarter = (deg) => (deg % 90 ? (deg * PI) / 180 : (deg / 90) * PI / 2);
export const period = (end, deg) => { const c = deg % 180 === 90 ? 0 : cos((deg * PI) / 180), d = deg % 180 === 0 ? 0 : sin((deg * PI) / 180), L = end.loop; return [c * L[0] - d * L[1], c * L[2] - d * L[3], c * L[4] - d * L[5]]; };
export const closes = (W, deg) => W.ends.every((e) => period(e, deg).every((x) => x === 0));
/** The surface near z₀ from integrals alone: patch (x, y) ↦ point, with z₀ at 0. */
export const near = (W, z, theta = 0, spoil = 1) => (x, y) => pose(W.segment(z, [z[0] + x, z[1] + y]), theta, spoil);
/** H and K of the surface near z, measured from its points at two step lengths and extrapolated. The steps shrink near ends and branch points. `L` is the length on the surface that belongs to the distance `room` in the plane; |H|·L below the error of the method counts as 0. */
export function measureAt(W, z, theta = 0, spoil = 1) {
  const room = Math.min(1, ...[...W.ends, ...W.branch].map((e) => hypot(e.z[0] - z[0], e.z[1] - z[1]))), h = 2e-3 * room, F = near(W, z, theta, spoil), a = measure(F, 0, 0, h), b = measure(F, 0, 0, h / 2), L = sqrt(b.area) * room, better = (p, q) => q + (q - p) / 3, H = better(a.H, b.H), K = better(a.K, b.K);
  return { N: b.N, H: abs(H) * L < 1e-9 + 0.01 * abs(a.H - b.H) * L ? 0 : H, K: abs(K) * L * L < 1e-8 ? 0 : K, rawH: H, L };
}
/** Nodes over |z| ≤ size (or 1/size ≤ |z| ≤ size if 0 is an end) with their complex integrals, grown edge by edge from one node. */
export function growSheet(W, size, nr = 18, na = 60, hole = 0.25) {
  const middle = W.ends.some((e) => cabs(e.z) < 1e-6), t0 = middle ? Math.atan(1 / size) : 0.02, t1 = Math.atan(size), R = Array.from({ length: nr + 1 }, (_, i) => Math.tan(t0 + ((t1 - t0) * i) / nr)), others = W.ends.filter((e) => cabs(e.z) >= 1e-6);
  const id = (i, j) => i * (na + 1) + j, N = (nr + 1) * (na + 1), z = new Array(N), X = new Array(N).fill(null), holeOf = (e) => (hole * (1 + cabs(e.z) ** 2)) / 2;
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) z[id(i, j)] = mul2(cis((2 * PI * (j % na)) / na), R[i]);
  // nodes just inside a hole move out to its rim, so that the sheet ends in a smooth edge
  const free = (p) => others.every((e) => hypot(p[0] - e.z[0], p[1] - e.z[1]) > holeOf(e)), open = z.map(free);
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const n = id(i, j); if (open[n]) continue; let beside = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (i + a >= 0 && i + a <= nr && open[id(i + a, (j + b + na) % na)]) beside = true; if (!beside) continue; const e = others.find((q) => hypot(z[n][0] - q.z[0], z[n][1] - q.z[1]) <= holeOf(q)), d = [z[n][0] - e.z[0], z[n][1] - e.z[1]], l = cabs(d); if (l > 1e-9) z[n] = [e.z[0] + (d[0] / l) * holeOf(e) * 1.0001, e.z[1] + (d[1] / l) * holeOf(e) * 1.0001]; }
  const ok = z.map((p) => others.every((e) => hypot(p[0] - e.z[0], p[1] - e.z[1]) > holeOf(e))), first = id(middle ? nr >> 1 : 0, 0), edges = new Map(), six = (a, k) => a.map((x) => k * x);
  const go = (a, b) => { const lo = Math.min(a, b), k = lo * N + Math.max(a, b); let e = edges.get(k); if (!e) { e = W.segment(z[lo], z[Math.max(a, b)], 2); edges.set(k, e); } return a === lo ? e : six(e, -1); };
  const clear = (a, b) => others.every((e) => { const p = z[a], d = [z[b][0] - p[0], z[b][1] - p[1]], q = d[0] * d[0] + d[1] * d[1], t = q ? Math.max(0, Math.min(1, ((e.z[0] - p[0]) * d[0] + (e.z[1] - p[1]) * d[1]) / q)) : 0; return hypot(p[0] + t * d[0] - e.z[0], p[1] + t * d[1] - e.z[1]) > 0.75 * holeOf(e); }); // no edge may cut across a hole
  const start = ok[first] ? first : ok.indexOf(true); if (start < 0) return null; const queue = [start]; X[start] = [0, 0, 0, 0, 0, 0];
  for (let q = 0; q < queue.length; q++) { const a = queue[q], i = Math.floor(a / (na + 1)), j = a % (na + 1); for (const [k, l] of [[i, j + 1], [i, j - 1], [i + 1, j], [i - 1, j]]) { if (k < 0 || k > nr || l < 0 || l > na) continue; const b = id(k, l); if (!ok[b] || X[b] || !clear(a, b)) continue; const e = go(a, b); X[b] = X[a].map((x, m) => x + e[m]); queue.push(b); } }
  const quads = []; for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const c = [id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)]; if (c.every((k, m) => X[k] && clear(k, c[(m + 1) % 4]))) quads.push({ c, gaps: c.map((a, k) => { const b = c[(k + 1) % 4], e = go(a, b); return e.map((x, m) => X[b][m] - X[a][m] - x); }) }); }
  return { X, z, quads, middle, inner: middle ? R[0] : 0, holeOf, id, nr, na };
}
/** The sheet in space: points, unbroken cells, centre and half-size. */
export function sheetAt(S, theta, spoil = 1) {
  const X = S.X.map((s) => s && pose(s, theta, spoil)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of X) if (p) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
  const mid = lo.map((x, k) => (x + hi[k]) / 2), reach = Math.max(...lo.map((x, k) => hi[k] - x)) / 2 || 1;
  return { X, mid, reach, cells: S.quads.filter((q) => q.gaps.every((e) => len(pose(e, theta, spoil)) < 4e-3 * reach)).map((q) => q.c) };
}

/* ── 7.10: triangulated films ── */
/** Square mesh m × m over the corners c, bump in z; the boundary runs along straight wires. */
export function squareMesh(c, m, bump = 0) {
  const id = (i, j) => i * (m + 1) + j, P = [], fixed = [], T = [];
  for (let i = 0; i <= m; i++) for (let j = 0; j <= m; j++) { const s = i / m, t = j / m; P.push([0, 1, 2].map((k) => (1 - s) * (1 - t) * c[0][k] + s * (1 - t) * c[1][k] + s * t * c[2][k] + (1 - s) * t * c[3][k] + (k === 2 ? bump * sin(PI * s) * sin(PI * t) : 0))); fixed.push(i === 0 || j === 0 || i === m || j === m); }
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) T.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
  return { P, T, fixed };
}
/** Disc mesh: centre and nr circles of na points; F(r, t) places them, r = 1 is the wire. */
export function discMesh(F, nr, na) {
  const P = [F(0, 0)], fixed = [false], T = [], id = (i, j) => 1 + (i - 1) * na + (j % na);
  for (let i = 1; i <= nr; i++) for (let j = 0; j < na; j++) { P.push(F(i / nr, (2 * PI * j) / na)); fixed.push(i === nr); }
  for (let j = 0; j < na; j++) T.push([0, id(1, j), id(1, j + 1)]);
  for (let i = 1; i < nr; i++) for (let j = 0; j < na; j++) T.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
  return { P, T, fixed };
}
export const meshArea = (P, T) => { let A = 0; for (const [a, b, c] of T) A += len(cross(sub(P[b], P[a]), sub(P[c], P[a]))) / 2; return A; };
/** Neighbour structure, made once per mesh: edges, the row of each free vertex, and the width of the band of the matrix. */
function layout({ P, T, fixed }) {
  const n = P.length, edges = new Map(), of = T.map((t) => t.map((_, k) => { const a = t[(k + 1) % 3], b = t[(k + 2) % 3], q = Math.min(a, b) * n + Math.max(a, b); if (!edges.has(q)) edges.set(q, edges.size); return edges.get(q); })), E = [...edges.keys()].map((q) => [Math.floor(q / n), q % n]);
  let size = 0; const row = fixed.map((f) => (f ? -1 : size++)), band = Math.max(1, ...E.filter(([a, b]) => row[a] >= 0 && row[b] >= 0).map(([a, b]) => row[b] - row[a]));
  return { of, E, row, size, band };
}
/** One step of Pinkall and Polthier: with cotangent weights of the present mesh solve Σ w (p − q) = 0 at each free vertex (Cholesky, inside the band), then go the share `s` of the way. */
export function relaxStep(mesh, P, s = 1) {
  const { of, E, row, size, band } = (mesh.layout ??= layout(mesh)), W = band + 1, w = new Float64Array(E.length), L = new Float64Array(size * W), R = [0, 1, 2].map(() => new Float64Array(size)); // L[i * W + d]: row i, column i − d
  mesh.T.forEach((t, q) => { for (let k = 0; k < 3; k++) { const o = P[t[k]], a = sub(P[t[(k + 1) % 3]], o), b = sub(P[t[(k + 2) % 3]], o); w[of[q][k]] += dot(a, b) / (2 * len(cross(a, b))); } });
  // unknown: the shift of each free vertex; right side: the pull Σ w (q − p) on it
  E.forEach(([a, b], e) => { const i = row[a], j = row[b]; if (i >= 0) L[i * W] += w[e]; if (j >= 0) L[j * W] += w[e]; if (i >= 0 && j >= 0) L[j * W + j - i] -= w[e]; for (let k = 0; k < 3; k++) { const pull = w[e] * (P[b][k] - P[a][k]); if (i >= 0) R[k][i] += pull; if (j >= 0) R[k][j] -= pull; } });
  let force = 0; for (const r of R) for (const x of r) force += x * x;
  for (let i = 0; i < size; i++) for (let j = Math.max(0, i - band); j <= i; j++) { let x = L[i * W + i - j]; for (let k = Math.max(0, i - band); k < j; k++) x -= L[i * W + i - k] * L[j * W + j - k]; L[i * W + i - j] = i === j ? sqrt(x) : x / L[j * W]; }
  for (const r of R) { for (let i = 0; i < size; i++) { let x = r[i]; for (let d = 1; d <= band && d <= i; d++) x -= L[i * W + d] * r[i - d]; r[i] = x / L[i * W]; } for (let i = size - 1; i >= 0; i--) { r[i] /= L[i * W]; for (let d = 1; d <= band && d <= i; d++) r[i - d] -= L[i * W + d] * r[i]; } }
  return { P: P.map((p, v) => (row[v] < 0 ? p.slice() : p.map((x, k) => x + s * R[k][row[v]]))), force: sqrt(force) };
}
/** A film that settles, computed only as far as it is asked for. */
export function film(mesh, share) { const steps = [{ P: mesh.P, A: meshArea(mesh.P, mesh.T) }]; return { mesh, steps, at(k) { while (steps.length <= k) { const q = relaxStep(mesh, steps[steps.length - 1].P, share); steps[steps.length - 1].force = q.force; steps.push({ P: q.P, A: meshArea(q.P, mesh.T) }); } return steps[k]; } }; }
export const TETRA = [[1, 1, 1], [-1, 1, -1], [-1, -1, 1], [1, -1, -1]].map((p) => p.map((x) => x / (2 * Math.SQRT2)));
/** Settled area for four unit wires on m × m cells. */
export function relaxedFrame(m, tol = 1e-9) { const mesh = squareMesh(TETRA, m); let P = mesh.P, A = meshArea(P, mesh.T); for (let k = 0; k < 400; k++) { P = relaxStep(mesh, P).P; const B = meshArea(P, mesh.T); if (A - B < tol) return { A: B, P, mesh, k }; A = B; } return { A, P, mesh, k: 400 }; }
export const SADDLE = 0.6403946, LEAST = 0.639633; // four unit wires: exact area of the bilinear saddle; limit of our meshes
export const enneperArea = (R) => (PI * ((1 + R * R) ** 3 - 1)) / 3;
/** Enneper's piece r ≤ R, pushed along its normal by `push` in the middle. */
export function enneperMesh(R, push, nr = 9, na = 32) { return discMesh((r, t) => { const u = r * R * cos(t), v = r * R * sin(t), q = (r * R) ** 2, N = [-2 * u / (1 + q), 2 * v / (1 + q), (1 - q) / (1 + q)]; return add(enneper(u, v), mul(N, push * (1 - r * r))); }, nr, na); }
