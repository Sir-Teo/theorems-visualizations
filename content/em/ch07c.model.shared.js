// Models for EM 7.9 to 7.12: force between currents, coil pairs, flux through closed surfaces, field lines, circulation.
// SI constants: CODATA 2022. Loop fields use complete elliptic integrals with the parameter m = k².
export const TAU = 2 * Math.PI, MU0 = 1.25663706127e-6, QE = 1.602176634e-19, C = 299792458;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/** Gauss–Legendre nodes and weights on [−1, 1]. */
export function gauss(n) { const x = [], w = []; for (let i = 0; i < n; i++) { let t = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5)), d = 1; for (let k = 0; k < 60; k++) { let a = 1, b = t; for (let j = 2; j <= n; j++) [a, b] = [b, ((2 * j - 1) * t * b - (j - 1) * a) / j]; if (n === 1) { a = 1; b = t; } d = (n * (t * b - a)) / (t * t - 1); const s = b / d; t -= s; if (Math.abs(s) < 1e-15) break; } x.push(t); w.push(2 / ((1 - t * t) * d * d)); } return { x, w }; }
const G6 = gauss(6), G8 = gauss(8), G24 = gauss(24);

/* ── 7.9 ── forces per metre in N/m; currents in A; distances in m */
/** Long parallel wires: positive = attraction. */
export const wireForce = (I1, I2, d, mu = MU0) => (mu * I1 * I2) / (TAU * d);
/** Mean force per metre between two facing straight pieces of length L, as a share of the long-wire law (closed form). */
export const facingShare = (L, d) => L / (Math.hypot(L, d) + d);
/** The same share by summing the field of piece 1 over the points of piece 2; steps grow with the distance from the end (z = d sinh u). */
export function facingShareSum(L, d, cells = 24) { const q = L / d, top = Math.asinh(q), h = top / cells; let s = 0; for (let i = 0; i < cells; i++) for (let k = 0; k < 6; k++) { const u = (i + 0.5 + G6.x[k] / 2) * h, z = Math.sinh(u); s += (G6.w[k] / 2) * h * Math.cosh(u) * (z / Math.hypot(z, 1)); } return s / q; } // both ends give the same half
/** CODATA adjustments: magnetic constant and elementary charge with their standard uncertainties (0 = exact). */
const EXACT = 4 * Math.PI * 1e-7;
export const CODATA = [
  { year: 2010, mu: EXACT, umu: 0, e: 1.602176565e-19, ue: 0.000000035e-19 },
  { year: 2014, mu: EXACT, umu: 0, e: 1.6021766208e-19, ue: 0.0000000098e-19 },
  { year: 2018, mu: 1.25663706212e-6, umu: 0.00000000019e-6, e: QE, ue: 0 },
  { year: 2022, mu: MU0, umu: 0.0000000002e-6, e: QE, ue: 0 },
].map((c) => ({ ...c, shift: c.mu / EXACT - 1, rmu: c.umu / c.mu, re: c.ue / c.e }));
/** Current found from a force per metre F at distance d, and its relative uncertainty for a balance of relative error u. */
export const currentFrom = (F, d, u, c) => ({ I: Math.sqrt((TAU * d * F) / c.mu), rel: 0.5 * Math.hypot(u, c.rmu) });
/** Two equal thin beams, current I each, speed βc, share f of the charge cancelled by opposite charges at rest. N/m; net positive = attraction. */
export function beams(I, d, beta, f) { const magnetic = wireForce(I, I, d), electric = (magnetic * (1 - f) ** 2) / beta ** 2; return { magnetic, electric, net: magnetic - electric }; }

/* ── loop field ── */
/** Circular loop, radius a, plane z = 0, axis z, current 1: [Bρ, Bz] at (ρ, z) in units of μ₀/2π per length. */
export function ring(rho, z, a = 1) {
  const p = Math.abs(rho), al = (a - p) ** 2 + z * z, be = (a + p) ** 2 + z * z, root = Math.sqrt(be); let x = 1, y = Math.sqrt(al / be), s = 1 - al / be, pow = 1; s *= 0.5;
  for (let i = 0; i < 30; i++) { const c = (x - y) / 2, m = (x + y) / 2; y = Math.sqrt(x * y); x = m; pow *= 2; s += 0.5 * pow * c * c; if (c < 1e-9 * x) break; }
  const K = Math.PI / (2 * x), E = K * (1 - s), Bz = (K + ((a * a - p * p - z * z) / al) * E) / root;
  if (p < 1e-4 * a) { const q = a * a + z * z; return [(1.5 * Math.PI * a * a * z * rho) / q ** 2.5, (Math.PI * a * a) / q ** 1.5]; }
  return [((z / rho) * (((a * a + p * p + z * z) / al) * E - K)) / root, Bz];
}

/* ── 7.10 ── coils on one axis: {a: radius, z: place, n: turns}, unit R = 1 */
export const pairOf = (d) => [{ a: 1, z: -d / 2, n: 1 }, { a: 1, z: d / 2, n: 1 }];
/** Maxwell's three coils on one sphere of radius 1; ratio = turns of an outer coil / turns of the middle one (49/64 in Maxwell). */
export const threeOf = (ratio = 49 / 64) => [{ a: 1, z: 0, n: 1 }, { a: Math.sqrt(4 / 7), z: Math.sqrt(3 / 7), n: ratio }, { a: Math.sqrt(4 / 7), z: -Math.sqrt(3 / 7), n: ratio }];
/** Field on the axis in units of μ₀NI/R (closed form). */
export const axisB = (coils, z) => { let s = 0; for (const c of coils) s += (0.5 * c.n * c.a * c.a) / (c.a * c.a + (z - c.z) ** 2) ** 1.5; return s; };
/** Taylor coefficients of the axial field at the centre, relative to the centre value: [1, c1, …, c8]. */
export function taylor(coils, order = 8) { const out = new Array(order + 1).fill(0); for (const c of coils) { const q0 = c.a * c.a + c.z * c.z, q1 = -2 * c.z, f = [q0 ** -1.5]; for (let n = 1; n <= order; n++) f[n] = (-(0.5 + n) * q1 * f[n - 1] - (n + 1) * (f[n - 2] ?? 0)) / (n * q0); // recurrence for (q0 + q1 z + z²)^(−3/2)
  f.forEach((x, n) => { out[n] += 0.5 * c.n * c.a * c.a * x; }); } return out.map((x) => x / out[0]); }
/** Relative departure from the centre value on the axis, free of cancellation close to the centre. */
export function departure(coils, z, T = taylor(coils, 24)) { if (Math.abs(z) < 0.22) { let s = 0; for (let n = T.length - 1; n >= 1; n--) s = (s + T[n]) * z; return s; } return axisB(coils, z) / axisB(coils, 0) - 1; }
/** Half-length of the unbroken stretch around the centre where the axial field stays within the tolerance. */
export function reach(d, tol, step = 0.002) { const c = pairOf(d), T = taylor(c, 24), g = (z) => Math.abs(departure(c, z, T)) - tol; let z = 0; while (z < 4 && g(z + step) <= 0) z += step; let a = z, b = z + step; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (g(m) <= 0) a = m; else b = m; } return a; }
/** The separation with the longest stretch, for a given tolerance. */
export function best(tol) { let b = [1, reach(1, tol)]; for (let pass = 0, h = 0.02, lo = 0.9, hi = 1.6; pass < 4; pass++) { for (let d = lo; d <= hi; d += h) { const r = reach(d, tol); if (r > b[1]) b = [d, r]; } lo = b[0] - h; hi = b[0] + h; h /= 10; } return b; }
/** Off the axis: size of the vector B − B(centre), relative to the centre value. */
export function offCentre(d, rho, z, B0 = axisB(pairOf(d), 0)) { const p = ring(rho, z - d / 2), q = ring(rho, z + d / 2), k = 1 / TAU; return Math.hypot(k * (p[0] + q[0]), k * (p[1] + q[1]) - B0) / B0; }
/** One quarter of the cut plane, tabulated: departure at (ρ, z) up to `wide`, by bilinear look-up. */
export function departureMap(d, wide = 1.6, n = 90) { const T = new Float32Array((n + 1) ** 2), B0 = axisB(pairOf(d), 0); for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) T[i * (n + 1) + j] = Math.min(9, offCentre(d, ((i + 1e-3) * wide) / n, (j * wide) / n, B0)); return (rho, z) => { const x = clamp((Math.abs(rho) / wide) * n, 0, n - 1e-6), y = clamp((Math.abs(z) / wide) * n, 0, n - 1e-6), i = x | 0, j = y | 0, u = x - i, w = y - j, k = i * (n + 1) + j; return (1 - u) * ((1 - w) * T[k] + w * T[k + 1]) + u * ((1 - w) * T[k + n + 1] + w * T[k + n + 2]); }; }
/** Volume (in R³) around the centre where the field vector stays within the tolerance: the table finds the window, the field is then computed afresh inside it. */
export function volume(d, tol, map = departureMap(d, 1.6, 120), n = 80) { let a = 0, b = 0; for (let i = 0; i < 120; i++) for (let j = 0; j < 120; j++) if (map((i * 1.6) / 120, (j * 1.6) / 120) <= tol) { a = Math.max(a, i); b = Math.max(b, j); } const R = Math.min(1.6, ((a + 2) * 1.6) / 120), Z = Math.min(1.6, ((b + 2) * 1.6) / 120), B0 = axisB(pairOf(d), 0); let v = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const r = ((i + 0.5) * R) / n; if (offCentre(d, r, ((j + 0.5) * Z) / n, B0) <= tol) v += (2 * TAU * r * R * Z) / n / n; } return v; }
/** Coil pair at mean separation R with a rectangular winding: depth (radial) and breadth (axial) in units of the mean radius R; returns the coefficient of (z/R)². */
export function thickCurvature(depth, breadth) { let b = 0, c = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const a = 1 + (depth * G8.x[i]) / 2, z = 0.5 + (breadth * G8.x[j]) / 2, w = G8.w[i] * G8.w[j], q = a * a + z * z; b += (w * a * a) / q ** 1.5; c += w * a * a * ((7.5 * z * z) / q ** 3.5 - 1.5 / q ** 2.5); } return c / b; }
/** Depth/breadth that makes that coefficient vanish for a given breadth. */
export function flatRatio(breadth) { let lo = 0.8, hi = 1.4; const s = Math.sign(thickCurvature(lo * breadth, breadth)); for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (Math.sign(thickCurvature(m * breadth, breadth)) === s) lo = m; else hi = m; } return (lo + hi) / 2; }

/* ── 7.11 ── closed surface: lengths in cm, currents in A, field in μT, flux in nWb */
const FIELD = MU0 / TAU * 1e6 * 100; // ring() per cm and per A → μT
/** Loops whose axes lie in the plane y = 0: centre (x, z), radius a, tilt of the axis from +z toward +x. */
export const LOOPS = [{ x: -1.5, z: 0, a: 5, tilt: 0, I: 10 }, { x: 8, z: 4, a: 3, tilt: (60 * Math.PI) / 180, I: 8 }];
export const POLE = { x: -8, z: 6.5, flux: 300 }; // imagined magnetic charge: nWb that would leave it
export function loopsField(x, y, z, pole = false, out = [0, 0, 0]) {
  let bx = 0, by = 0, bz = 0; for (const l of LOOPS) { const c = Math.cos(l.tilt), s = Math.sin(l.tilt), dx = x - l.x, dz = z - l.z, u = c * dx - s * dz, w = s * dx + c * dz, rho = Math.hypot(u, y), [br, bw] = ring(rho, w, l.a), k = FIELD * l.I, bu = rho > 1e-9 ? (br * u) / rho : 0; bx += k * (c * bu + s * bw); bz += k * (c * bw - s * bu); by += rho > 1e-9 ? (k * br * y) / rho : 0; }
  if (pole) { const dx = x - POLE.x, dz = z - POLE.z, q = (POLE.flux * 10) / (4 * Math.PI * (dx * dx + y * y + dz * dz) ** 1.5); bx += q * dx; by += q * y; bz += q * dz; } // 1 nWb/cm² = 10 μT
  out[0] = bx; out[1] = by; out[2] = bz; return out;
}
/** Distance of the surface from its centre in the direction n, in cm: three soft lobes in the cut plane. */
export const surfaceRadius = (S, nx, nz) => S.R * (1 + S.dent * (nx ** 3 - 3 * nx * nz * nz));
/** Flux through the closed surface by the midpoint rule: n rows in cos θ, 2n in φ. Returns the net, what goes out, what goes in, and the cells. */
export function flux(S, n, pole = false, keep = false) {
  let out = 0, into = 0; const cells = keep ? new Float32Array(2 * n * n) : null, B = [0, 0, 0], dO = (2 / n) * (TAU / (2 * n));
  for (let i = 0; i < n; i++) { const u = -1 + (2 * (i + 0.5)) / n, s = Math.sqrt(1 - u * u); for (let j = 0; j < 2 * n; j++) { const f = (TAU * (j + 0.5)) / (2 * n), nx = s * Math.cos(f), ny = s * Math.sin(f), r = surfaceRadius(S, nx, u), k = S.R * S.dent, gx = 3 * nx * nx - 3 * u * u, gz = -6 * nx * u, gn = gx * nx + gz * u; loopsField(S.x + r * nx, r * ny, S.z + r * u, pole, B); // area = r² dΩ (n − ∇r/r)
    const q = (r * (B[0] * (r * nx - k * (gx - gn * nx)) + B[1] * (r * ny + k * gn * ny) + B[2] * (r * u - k * (gz - gn * u)))) / 10; if (keep) cells[i * 2 * n + j] = q; if (q > 0) out += q * dO; else into -= q * dO; } }
  return { net: out - into, out, into, gross: (out + into) / 2, cells, n };
}
export const inside = (S, x, y, z) => { const dx = x - S.x, dz = z - S.z, r = Math.hypot(dx, y, dz); return r < 1e-9 || r < surfaceRadius(S, dx / r, dz / r); };
/** Which loops the surface cuts, and how near the nearest wire comes (cm). */
export function cuts(S) { return LOOPS.map((l) => { let hit = 0, near = 99; for (let i = 0; i < 180; i++) { const t = (TAU * i) / 180, u = l.a * Math.cos(t), y = l.a * Math.sin(t), x = l.x + Math.cos(l.tilt) * u, z = l.z - Math.sin(l.tilt) * u, dx = x - S.x, dz = z - S.z, r = Math.hypot(dx, y, dz); if (inside(S, x, y, z)) hit++; near = Math.min(near, Math.abs(r - surfaceRadius(S, dx / r, dz / r))); } return { cut: hit > 0 && hit < 180, in: hit === 180, near }; }); }
/** Distance (cm) from a point of the cut plane to the outline of the surface there; by symmetry the nearest point of the surface lies in that plane. */
export function gapTo(S, p) { let d = 1e9, a; for (let i = 0; i <= 720; i++) { const t = (TAU * i) / 720, x = Math.cos(t), z = Math.sin(t), r = surfaceRadius(S, x, z), b = [S.x + r * x, S.z + r * z]; if (a) d = Math.min(d, toSegment(p.x, p.z, a, b)); a = b; } return d; }
/** Trace a line of a plane field F(x, z) → [Fx, Fz]; stops when it leaves the box, comes back to its start, or reaches a stop point. */
export function traceLine(F, x, z, { size, box = 20, most = 4000, sense = 1, near } = {}) {
  const pts = [[x, z]], dir = (a, b) => { const f = F(a, b), q = Math.hypot(f[0], f[1]) || 1; return [(sense * f[0]) / q, (sense * f[1]) / q]; }, x0 = x, z0 = z; let far = false, end = 'long';
  for (let i = 0; i < most; i++) { const h = size(x, z), a = dir(x, z), b = dir(x + (h / 2) * a[0], z + (h / 2) * a[1]), c = dir(x + (h / 2) * b[0], z + (h / 2) * b[1]), d = dir(x + h * c[0], z + h * c[1]); x += (h / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); z += (h / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); pts.push([x, z]); const r = Math.hypot(x - x0, z - z0); if (r > 4 * h) far = true; if (far && r < 0.8 * h) { pts.push([x0, z0]); end = 'closed'; break; } if (Math.abs(x) > box || Math.abs(z) > box) { end = 'out'; break; } if (near && near(x, z)) { end = 'near'; break; } } return { pts, end };
}

/* ── 7.11 ── loop of radius 1 with current 1 and a wire along its axis with current k */
/** One trip of a field line around the loop wire, from (r0, z = 0) back to z = 0 at r < 1: points [r, z, turn per unit k]. */
export function trip(r0, fine = 0.04) {
  const f = (r, z) => { const [a, b] = ring(r, z), q = Math.hypot(a, b); return [a / q, b / q, 1 / (r * r * q * TAU)]; }, pts = [[r0, 0, 0]]; let y = [r0, 0, 0];
  for (let i = 0; i < 6000; i++) { const h = fine * Math.hypot(y[0] - 1, y[1]) * (y[0] < 0.15 ? 0.5 : 1), step = (s) => { const a = f(y[0], y[1]), b = f(y[0] + (s / 2) * a[0], y[1] + (s / 2) * a[1]), c = f(y[0] + (s / 2) * b[0], y[1] + (s / 2) * b[1]), d = f(y[0] + s * c[0], y[1] + s * c[1]); return y.map((v, j) => v + (s / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); }; let n = step(h); if (i > 3 && y[1] < 0 && n[1] >= 0 && n[0] < 1) { let a = 0, b = h; for (let k = 0; k < 45; k++) { const m = (a + b) / 2; if (step(m)[1] < 0) a = m; else b = m; } n = step((a + b) / 2); pts.push(n); return { pts, turn: n[2], r: n[0] }; } y = n; pts.push(y); } return null;
}

/** First trip, among n, after which a line that turns by `step` per trip is back at its start, having gone round at least once; 0 if none. */
export function closesAfter(step, n) { for (let i = 1; i <= n; i++) { const x = i * step; if (x > 0.5 && Math.abs(x - Math.round(x)) < 1e-6) return i; } return 0; }
/** A current ratio of at most 1 that closes a line with `turn` per trip at ratio 1, and the trips it takes: at least 4, more if the line turns slowly. */
export const closing = (turn) => { const n = Math.max(4, Math.ceil(1 / turn)); return { n, k: 1 / (n * turn) }; };

/* ── 7.11 ── two loops of radius 1 at z = ∓b, currents 1 and q */
export const twoField = (q, b) => (x, z) => { const s = x < 0 ? -1 : 1, p = ring(Math.abs(x), z + b), u = ring(Math.abs(x), z - b); return [s * (p[0] + q * u[0]), p[1] + q * u[1]]; };
const onAxis = (q, b, z) => (1 + (z + b) ** 2) ** -1.5 + q * (1 + (z - b) ** 2) ** -1.5;
/** Field on the axis in units of the lower loop's own centre field. */
export const twoAxis = onAxis;
/** Zeros on the axis within ±wide; s = +1 where axis lines run into the zero, −1 where they start from it. */
export function axisZeros(q, b, wide = 400) { if (q >= 0) return []; const k = (-1 / q) ** (2 / 3), out = []; // (1 + (z−b)²)·… is a quadratic: (1+(z−b)²) = (−q)^(2/3)(1+(z+b)²)
  const m = 1 / k, A = 1 - m, B = -2 * b * (1 + m), D = (1 + b * b) * (1 - m); let r; if (Math.abs(A) < 1e-9) r = [0]; else { const disc = B * B - 4 * A * D; if (disc < 0) return []; const s = Math.sqrt(disc), t = -0.5 * (B + Math.sign(B) * s); r = [t / A, D / t]; } for (const z of r) if (Math.abs(z) <= wide) out.push({ z, s: onAxis(q, b, z - 1e-4) > onAxis(q, b, z + 1e-4) ? 1 : -1 }); return out.sort((a, c) => a.z - c.z); }

/* ── 7.12 ── long straight wires along z at (x, y) in cm; currents in A; circulation in μT·m */
export const PER_AMP = MU0 * 1e6; // μ₀ × 1 A in μT·m
/** Field in μT of long straight wires. */
export function wiresField(W, x, y) { let bx = 0, by = 0; for (const w of W) { const dx = x - w.x, dy = y - w.y, q = (20 * PER_AMP * w.I * 5) / (TAU * (dx * dx + dy * dy)); bx -= q * dy; by += q * dx; } return [bx, by]; }
/** Closed smooth curve through the points (Catmull–Rom), `per` pieces between neighbours; the last point repeats the first. */
export function closedCurve(P, per = 20) { const n = P.length, out = []; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; for (let j = 0; j < per; j++) { const t = j / per, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } out.push(out[0].slice()); return out; }
const toSegment = (x, y, p, q) => { const ux = q[0] - p[0], uy = q[1] - p[1], L = ux * ux + uy * uy, t = L ? clamp(((x - p[0]) * ux + (y - p[1]) * uy) / L, 0, 1) : 0; return Math.hypot(p[0] + t * ux - x, p[1] + t * uy - y); };
/** ∮B·dl for one wire of 1 A, by summing B·dl over the pieces of the curve (6 Gauss points, more pieces near the wire): running total in μT·m, one value per point. */
export function circulation(curve, w) { const run = new Float64Array(curve.length), one = [{ ...w, I: 1 }]; for (let i = 1; i < curve.length; i++) { const p = curve[i - 1], q = curve[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), near = toSegment(w.x, w.y, p, q), cut = clamp(Math.ceil((0.7 * L) / Math.max(near, 1e-3)), 1, 200); let s = 0; for (let c = 0; c < cut; c++) for (let k = 0; k < 6; k++) { const t = (c + 0.5 + G6.x[k] / 2) / cut, B = wiresField(one, p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])); s += ((G6.w[k] / 2) * (B[0] * (q[0] - p[0]) + B[1] * (q[1] - p[1]))) / cut; } run[i] = run[i - 1] + s / 100; } return run; }
export const distanceTo = (curve, w) => { let d = 1e9; for (let i = 1; i < curve.length; i++) d = Math.min(d, toSegment(w.x, w.y, curve[i - 1], curve[i])); return d; };
/** How often the curve goes round the point, anticlockwise positive: signed crossings of the ray toward +x. No field is used. */
export function winding(curve, w) { let n = 0; for (let i = 1; i < curve.length; i++) { const [x0, y0] = curve[i - 1], [x1, y1] = curve[i]; if ((y0 <= w.y) !== (y1 <= w.y)) { const x = x0 + ((w.y - y0) / (y1 - y0)) * (x1 - x0); if (x > w.x) n += y1 > y0 ? 1 : -1; } } return n; }

/* ── 7.12 ── a piece of wire from z = −l to l, current 1 upward; circle of radius 1 at height z0; answers in units of μ₀I (or I) */
export const pieceLaw = (l, z0 = 0) => 0.5 * ((z0 + l) / Math.hypot(z0 + l, 1) - (z0 - l) / Math.hypot(z0 - l, 1));
/** Circulation by Biot–Savart, summing pieces of the wire. */
export function pieceSum(l, z0 = 0, cells = 60) { let s = 0; const lo = -l, h = (2 * l) / cells; for (let i = 0; i < cells; i++) for (let k = 0; k < 6; k++) { const z = lo + (i + 0.5 + G6.x[k] / 2) * h; s += ((G6.w[k] / 2) * h) / (1 + (z - z0) ** 2) ** 1.5; } return s / 2; }
export const BACK = 6; // the return path runs at this distance
const straight = (p, a, b) => { const u = [0, 1, 2].map((i) => b[i] - a[i]), L = Math.hypot(...u), e = u.map((x) => x / L), r = [0, 1, 2].map((i) => p[i] - a[i]), t = r[0] * e[0] + r[1] * e[1] + r[2] * e[2], q = r.map((x, i) => x - t * e[i]), s2 = q[0] ** 2 + q[1] ** 2 + q[2] ** 2; if (s2 < 1e-18) return [0, 0, 0]; const s = Math.sqrt(s2), k = (t / Math.hypot(t, s) + (L - t) / Math.hypot(L - t, s)) / (2 * s2); return [k * (e[1] * q[2] - e[2] * q[1]), k * (e[2] * q[0] - e[0] * q[2]), k * (e[0] * q[1] - e[1] * q[0])]; };
/** Circulation (in μ₀I) of the closed rectangle: the piece, across at the top, down at x = BACK, back at the bottom. */
export function circuitSum(l, z0 = 0, n = 1440) { const P = [[0, 0, -l], [0, 0, l], [BACK, 0, l], [BACK, 0, -l], [0, 0, -l]]; let s = 0; for (let i = 0; i < n; i++) { const f = (TAU * (i + 0.5)) / n, p = [Math.cos(f), Math.sin(f), z0]; for (let k = 0; k < 4; k++) { const B = straight(p, P[k], P[k + 1]); s += (B[1] * p[0] - B[0] * p[1]) / n; } } return s; } // B in μ₀I/2π
/** Surface with the circle as its rim, pushed up into half an ellipsoid of height h: current of the wire through it, and ε₀ × rate of change of the electric flux from the charge that gathers at the ends, both in units of I, upward. */
export function through(l, z0, h) {
  const top = z0 + h, wire = z0 > -l && z0 < l && top < l ? 1 : z0 <= -l && top > -l && top < l ? 1 : 0; let e = 0; const cells = 24; // charge +It at z = l, −It at z = −l
  for (let c = 0; c < cells; c++) for (let k = 0; k < 24; k++) { const t = ((c + 0.5 + G24.x[k] / 2) / cells) * (Math.PI / 2), w = (G24.w[k] / 2 / cells) * (Math.PI / 2), r = Math.sin(t), z = z0 + h * Math.cos(t), nr = h * Math.sin(t) * r, nz = Math.cos(t) * r; for (const [q, zq] of [[1, l], [-1, -l]]) { const dz = z - zq, d = Math.hypot(r, dz) ** 3; e += (w * 0.5 * q * (r * nr + dz * nz)) / d; } }
  return { wire, field: e };
}
