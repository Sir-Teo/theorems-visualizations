// Models for EM 8.4, 8.5, 8.6 and 8.8: loops that cancel, magnetised bodies as piles of current rings, a bar and a cut ring in two dimensions, fields at a surface.
// Lengths in cm. Currents in A, M and H in A/cm unless a function says that it uses M as the unit.
import { loop, clamp, lens } from './ch07d.model.shared.js';
export { loop, clamp, lens };
export const TAU = 2 * Math.PI, RAD = Math.PI / 180;
/** Small seeded generator (mulberry32). */
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Gauss–Legendre, 8 points, on [0, 1]. */
const GX = [0.1834346424956498, 0.525532409916329, 0.7966664774136267, 0.9602898564975363], GW = [0.362683783378362, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];
export const GAUSS = GX.flatMap((x, i) => [[(1 - x) / 2, GW[i] / 2], [(1 + x) / 2, GW[i] / 2]]);

/* ── 8.4 ── a plate 6 cm × 4 cm seen along M, cut into square cells; M in units of its greatest value */
export const PLATE = { L: 6, W: 4, M0: 10 }; // M0 in kA/cm, that is 1 MA/m
const bell = (t) => Math.sin(Math.PI * clamp(t, 0, 1)) ** 2;
/** M (0 to 1) at (x, y) of the plate; u = 0 is uniform. */
export const plateM = (shape, u, x, y) => (shape === 'slope' ? 1 - u * (1 - x / PLATE.L) : 1 - u * (1 - bell(x / PLATE.L) * bell(y / PLATE.W)));
/** One square loop of current in each cell. up[j][i]: net current upwards in the wall left of cell i; right[j][i]: net current to the right in the wall below cell j. In units of M0. */
export function cells(shape, u, nx) {
  const d = PLATE.L / nx, ny = Math.round(PLATE.W / d), m = Array.from({ length: ny }, (_, j) => Array.from({ length: nx }, (_, i) => plateM(shape, u, (i + 0.5) * d, (j + 0.5) * d))), at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny ? 0 : m[j][i]);
  // anticlockwise loops: the right side of a cell goes up, its left side down, its bottom side right, its top side left
  return { d, nx, ny, m, up: Array.from({ length: ny }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => at(i - 1, j) - at(i, j))), right: Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx }, (_, i) => at(i, j) - at(i, j - 1))) };
}

/* the same thing with separate round loops: a block |x| < 4, |z| < 2.5, M along z; a thin slice y = 0 is looked at, y pointing into the page */
export const BLOCK = { a: 4, b: 2.5, n0: 3, z: 2 }; // n0 loops of 1 A are pierced per cm of a vertical line where M is greatest, so M = 3 A/cm there; the counting rectangle runs from z = −2 to 2
export const blockM = (shape, x, z) => (Math.abs(x) > BLOCK.a || Math.abs(z) > BLOCK.b ? 0 : shape === 'right' ? (x + 4) / 8 : shape === 'up' ? (z + 2.5) / 5 : shape === 'hump' ? Math.cos((Math.PI * x) / 8) ** 2 : 1);
/** All loops of radius r that cut the plane y = 0: [centre x, half the chord, z]. The left spot carries 1 A out of the page, the right spot 1 A into it. */
export function slice(shape, r, rand) {
  const mean = (BLOCK.n0 / (Math.PI * r * r)) * 2 * r * 4 * BLOCK.a * BLOCK.b, out = []; let t = 0; // a Poisson number of centres, thinned by M
  for (;;) { t -= Math.log(1 - rand()); if (t > mean) return out; const x = BLOCK.a * (2 * rand() - 1), z = BLOCK.b * (2 * rand() - 1), y = r * (2 * rand() - 1), keep = rand(); if (keep < blockM(shape, x, z)) out.push([x, Math.sqrt(r * r - y * y), z]); }
}
export const BINS = 480, EDGE = 6; // bins of 0.025 cm from −6 to 6
/** Net current into the page per bin between z = −2 and 2, for one slice. */
export function spots(list, into = new Float64Array(BINS)) { const k = BINS / (2 * EDGE); for (const [x, c, z] of list) { if (Math.abs(z) > BLOCK.z) continue; into[Math.floor((x + c + EDGE) * k)]++; into[Math.floor((x - c + EDGE) * k)]--; } return into; }
/** Running net current (A) through the rectangle from bin i0 rightwards. */
export const running = (bins, i0) => { const s = new Float64Array(BINS + 1).fill(NaN); s[i0] = 0; for (let i = i0; i < BINS; i++) s[i + 1] = s[i] + bins[i]; return s; };
/** ∫ M dz (A) up a vertical line at x from z = −2 to 2, with M averaged over the width of a loop of radius r. Only the part of the loop above the block counts, |x + r cos f| < 4, so the sum starts and ends exactly at the faces. */
export function lineM(shape, x, r) { const at = (q) => Math.acos(clamp((q - x) / r, -1, 1)), f0 = at(BLOCK.a), f1 = at(-BLOCK.a); let s = 0; for (const [u, h] of GAUSS) { const f = f0 + (f1 - f0) * u, w = (h * (f1 - f0) * 2 * Math.sin(f) ** 2) / Math.PI, X = clamp(x + r * Math.cos(f), -BLOCK.a, BLOCK.a); if (shape === 'up') { for (const [t, g] of GAUSS) s += w * g * blockM(shape, X, -BLOCK.z + 2 * BLOCK.z * t); } else s += w * blockM(shape, X, 0); } return s * BLOCK.n0 * 2 * BLOCK.z; }
/** Many independent slices of the same block, kept apart so that the caller can give an error. */
export function manySlices(shape, r, seed, count = 150, groups = 150) { const rand = random(seed), G = Array.from({ length: groups }, () => new Float64Array(BINS)), first = slice(shape, r, rand); spots(first, G[0]); for (let k = 1; k < count; k++) spots(slice(shape, r, rand), G[k % groups]); return { first, G, count, groups }; }

/* ── 8.5 ── bodies of revolution with uniform M along z, volume that of a sphere of radius 1. Fields: B/µ0 and H in units of M */
export const BODY = {
  sphere: () => ({ a: 1, b: 1, r: (z) => Math.sqrt(Math.max(0, 1 - z * z)) }),
  spheroid: (q) => { const a = q ** (-1 / 3), b = q ** (2 / 3); return { a, b, r: (z) => a * Math.sqrt(Math.max(0, 1 - (z / b) ** 2)) }; },
  cylinder: (q) => { const a = (2 / (3 * q)) ** (1 / 3), b = a * q; return { a, b, r: () => a }; }, // 2πa²b = 4π/3
};
export const inside = (S, rho, z) => Math.abs(z) < S.b && Math.abs(rho) < S.r(z);
/** A pile of N discs of equal thickness; each is replaced by a ring that carries M × thickness. */
export const pile = (S, N) => { const h = (2 * S.b) / N, z = Float64Array.from({ length: N }, (_, i) => -S.b + (i + 0.5) * h); return { N, h, z, a: z.map((q) => S.r(q)) }; };
/** [Bz, Bρ, ψ] of the pile per µ0M; ψ = ρAφ. */
export function pileAt(P, rho, z) { let b = 0, q = 0, s = 0; for (let i = 0; i < P.N; i++) { const l = loop(rho, z - P.z[i], P.a[i]); b += l[0]; q += l[1]; s += l[2]; } return [b * P.h, q * P.h, rho * s * P.h]; }
/** The same on the axis, without elliptic integrals. */
export const axisAt = (P, z) => { let s = 0; for (let i = 0; i < P.N; i++) { const a = P.a[i], d = z - P.z[i], q = a * a + d * d; s += (a * a) / (2 * q * Math.sqrt(q)); } return s * P.h; };
/** Table of the pile’s field for 0 ≤ ρ, |z| ≤ far (mirror symmetry in z). The grid is finest near the centre: place = sinh(step). own = ρ²/2 − ψ is the flux of −H inside the body; it has its own table because it is a small difference in a long body. */
export function pileMap(P, n = 48, far = 5) {
  const w = n + 1, T = [0, 1, 2, 3].map(() => new Float32Array(w * w)), d = Math.asinh(far) / n, X = Float64Array.from({ length: w }, (_, i) => Math.sinh(i * d)); X[0] = 1e-4;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const e = pileAt(P, X[i], j ? X[j] : 0); e.push((X[i] * X[i]) / 2 - e[2]); for (let k = 0; k < 4; k++) T[k][j * w + i] = e[k]; }
  const cell = (x) => { const i = clamp(Math.floor(Math.asinh(x) / d), 0, n - 1); return [i, clamp((x - X[i]) / (X[i + 1] - X[i]), 0, 1)]; };
  const read = (A, odd) => (rho, z) => { const [i, p] = cell(Math.abs(rho)), [j, q] = cell(Math.abs(z)), o = j * w + i; return ((1 - q) * ((1 - p) * A[o] + p * A[o + 1]) + q * ((1 - p) * A[o + w] + p * A[o + w + 1])) * (odd && z < 0 ? -1 : 1); };
  return { Bz: read(T[0]), Br: read(T[1], true), psi: read(T[2]), own: read(T[3]) };
}
/** The exact field of the uniformly magnetised unit sphere: [Bz, Bρ]/µ0M. Inside 2/3; outside the dipole. */
export const sphereB = (rho, z) => { const r = Math.hypot(rho, z); return r < 1 ? [2 / 3, 0] : [(3 * z * z - r * r) / (3 * r ** 5), (3 * z * rho) / (3 * r ** 5)]; };
/** Demagnetising factor of a spheroid along its axis; q = length ÷ diameter. */
export function factor(q) { if (Math.abs(q - 1) < 1e-3) return 1 / 3 - (4 / 15) * (q - 1); if (q > 1) { const e = Math.sqrt(1 - 1 / (q * q)); return ((1 - e * e) / e ** 3) * (Math.atanh(e) - e); } const e = Math.sqrt(1 / (q * q) - 1); return ((1 + e * e) / e ** 3) * (e - Math.atan(e)); }
/** Cylinder: B/µ0M on the axis; q = length ÷ diameter, zeta = distance from the middle ÷ half the length. */
export const cylinderAxis = (q, zeta) => 0.5 * ((q * (1 + zeta)) / Math.hypot(1, q * (1 + zeta)) + (q * (1 - zeta)) / Math.hypot(1, q * (1 - zeta)));

/* ── 8.6 ── two dimensions: everything runs on for ever into the page */
export const BAR = { w: 2, h: 1, wire: 3.6, core: 0.3 }; // half width, half height, place and radius of the wire
/** Strip of current K (A/cm, out of the page) at height y0, |x| < w: [Hx, Hy, A] with A the flux function, Hx = ∂A/∂y. */
const band = (x, y, w, K) => { const a = x + w, b = x - w, k = K / TAU, A = Math.atan2(a, Math.abs(y)) - Math.atan2(b, Math.abs(y)), l = a * a + y * y, m = b * b + y * y; return [-k * Math.sign(y) * A, (k / 2) * Math.log(l / m), -k * ((a * Math.log(l) - b * Math.log(m)) / 2 - (a - b) + Math.abs(y) * A)]; };
/** Bar with M along x (A/cm) and a wire with I (A, out of the page): B/µ0, H and the flux function of B/µ0. */
export function barAt(x, y, M, I) {
  const t = band(x, y - BAR.h, BAR.w, M), u = band(x, y + BAR.h, BAR.w, -M), dx = x - BAR.wire, s = dx * dx + y * y, c = BAR.core ** 2, k = I / TAU / Math.max(s, c), inn = Math.abs(x) < BAR.w && Math.abs(y) < BAR.h, bx = t[0] + u[0] - k * y, by = t[1] + u[1] + k * dx;
  return { bx, by, hx: bx - (inn ? M : 0), hy: by, inn, A: t[2] + u[2] - (I / TAU) * (s > c ? Math.log(s) / 2 : Math.log(BAR.core) - (1 - s / c) / 2) };
}
/** Ring magnet between radii 2 and 3.5 cm, M round the ring (A/cm, anticlockwise), with a gap of full angle gap (degrees) at the right, wound evenly all the way round with NI (A). */
export const RING = { r1: 2, r2: 3.5 };
export function ringAt(x, y, M, gap, NI) {
  const g = (gap * RAD) / 2, r = Math.hypot(x, y), f = Math.atan2(y, x), body = r > RING.r1 && r < RING.r2, inn = body && Math.abs(f) > g; let hx = 0, hy = 0;
  if (gap > 0) for (const s of [1, -1]) { // pole faces: s = 1 is the lower face, where M leaves the metal
    const c = Math.cos(g), q = -s * Math.sin(g), U = x * c + y * q, V = -x * q + y * c, a = U - RING.r1, b = U - RING.r2, k = (s * M) / TAU, hu = (k / 2) * Math.log((a * a + V * V) / (b * b + V * V)), hv = k * Math.sign(V) * (Math.atan2(a, Math.abs(V)) - Math.atan2(b, Math.abs(V))); hx += hu * c - hv * q; hy += hu * q + hv * c; }
  if (body) { const h = NI / TAU / (r * r); hx -= h * y; hy += h * x; }
  return { hx, hy, bx: hx - (inn ? (M * y) / r : 0), by: hy + (inn ? (M * x) / r : 0), inn };
}
/** Anticlockwise line sums of H and of B/µ0 (A) round a circle, from angle a0; cuts are the angles where the field jumps. */
export function around(F, cx, cy, r, cuts = [], a0 = 0, n = 72) {
  const at = [...cuts.map((c) => ((((c - a0) % TAU) + TAU) % TAU)), ...Array.from({ length: n + 1 }, (_, i) => (i / n) * TAU)].sort((p, q) => p - q).filter((p, i, s) => !i || p - s[i - 1] > 1e-9), rows = [[0, 0, 0]]; let H = 0, B = 0;
  for (let i = 1; i < at.length; i++) { const d = at[i] - at[i - 1]; for (const [t, w] of GAUSS) { const f = a0 + at[i - 1] + t * t * (3 - 2 * t) * d, c = Math.cos(f), s = Math.sin(f), e = F(cx + r * c, cy + r * s), g = w * 6 * t * (1 - t) * d * r; H += g * (e.hy * c - e.hx * s); B += g * (e.by * c - e.bx * s); } rows.push([at[i], H, B]); } // points crowd towards the cuts, where the field has a logarithm
  return { rows, H, B };
}
/** Where a circle meets the outline of the bar and the wire. */
export function barCuts(cx, cy, r) { const out = []; for (const y of [BAR.h, -BAR.h]) { const s = (y - cy) / r; if (Math.abs(s) < 1) out.push(Math.asin(s), Math.PI - Math.asin(s)); } for (const x of [BAR.w, -BAR.w]) { const c = (x - cx) / r; if (Math.abs(c) < 1) out.push(Math.acos(c), -Math.acos(c)); } const d = Math.hypot(BAR.wire - cx, cy), q = (d * d + r * r - BAR.core ** 2) / (2 * d * r); if (d > 0 && Math.abs(q) < 1) { const f = Math.atan2(-cy, BAR.wire - cx); out.push(f + Math.acos(q), f - Math.acos(q)); } return out; }
/** Current counted from the drawing: length of the two faces inside the circle, and the share of the wire inside it. */
export function barCount(cx, cy, r, M, I) { const len = (y) => { const q = r * r - (y - cy) ** 2; if (q <= 0) return 0; const h = Math.sqrt(q); return Math.max(0, Math.min(BAR.w, cx + h) - Math.max(-BAR.w, cx - h)); }; const share = lens(Math.hypot(BAR.wire - cx, cy), r, BAR.core) / (Math.PI * BAR.core ** 2); return { free: I * share, bound: M * (len(BAR.h) - len(-BAR.h)), share, out: M * len(BAR.h), into: M * len(-BAR.h) }; }
export const ringCount = (r, M, gap, NI) => { const on = r > RING.r1 && r < RING.r2; return { free: on ? NI : 0, bound: on ? M * r * (360 - gap) * RAD : 0 }; };
/** Follow a field from (x, y), forward (dir 1) or backward, in steps of ds, longer in proportion to the distance beyond 3.5 cm from the centre. stop(x, y) ends the line. */
export function trace(F, x, y, dir, step, n, stop) { const P = [[x, y]], u = (a, b) => { const [p, q] = F(a, b), l = Math.hypot(p, q) || 1; return [(dir * p) / l, (dir * q) / l]; }; for (let i = 0; i < n; i++) { const ds = step * Math.max(1, Math.hypot(x, y) / 3.5), k = u(x, y), m = u(x + (ds / 2) * k[0], y + (ds / 2) * k[1]); x += ds * m[0]; y += ds * m[1]; P.push([x, y]); if (stop(x, y, i)) break; } return P; }

/** Lines of B/µ0 (B true) or of H of the cut ring, each as [points, direction]. A line ends on a pole face or where it closes; far out it is followed to 200 cm, so that none stops inside a picture. */
export function ringLines(M, gap, NI, B) {
  const F = (x, y) => { const e = ringAt(x, y, M, gap, NI); return B ? [e.bx, e.by] : [e.hx, e.hy]; }, out = [], seeds = [2.12, 2.44, 2.75, 3.06, 3.38], far = (p, q) => Math.hypot(p, q) > 200;
  if (B) { for (const x of seeds) for (const d of [1, -1]) out.push([trace(F, -x, 0, d, 0.04, 2500, (p, q, i) => far(p, q) || (i > 2 && d * q > 0)), d]); } // up and down are mirror images, so both halves end on the line y = 0
  else if (!gap) { if (NI) for (const x of seeds) out.push([trace(F, -x, 0, 1, 0.04, Math.round((TAU * x) / 0.04), () => false), 1]); }
  else { const a = (gap * RAD) / 2, c = Math.cos(a), s = Math.sin(a); for (const x of seeds) for (const w of [0.012, -0.012]) { const x0 = x * c + w * s, y0 = -x * s + w * c, h = F(x0, y0), dir = w < 0 && h[1] * c + h[0] * s > 0 ? -1 : 1; out.push([trace(F, x0, y0, dir, 0.03, 3000, (p, q, i) => { const U = p * c + q * s, V = -p * s + q * c; return far(p, q) || (i > 30 && Math.hypot(p - x0, q - y0) < 0.03) || (Math.abs(V) < 0.035 && U > RING.r1 && U < RING.r2) || (i > 12 && Math.abs(p * s + q * c) < 0.035 && p * c - q * s > RING.r1 && p * c - q * s < RING.r2); }), dir]); } } // in the metal a strong winding turns H towards the lower face: then the line is followed backwards, and may return to another part of the same face
  return out;
}

/* ── 8.8 ── */
export const MU0 = 1.25663706127e-6;
/** B (T) below the surface: size B1, at an angle alpha (degrees) from the normal, tilted to the right. Free surface current K (A/m) out of the page: H∥ above = H∥ below − K. */
export function cross(mu1, mu2, B1, graze, K = 0) { const g = graze * RAD, n = B1 * Math.sin(g), t1 = B1 * Math.cos(g), h1 = graze === 90 ? 0 : t1 / (MU0 * mu1), h2 = h1 - K, t2 = MU0 * mu2 * h2; return { n, t1: graze === 90 ? 0 : t1, t2, h1, h2, alpha: 90 - graze, beta: Math.atan2(t2, n) / RAD, B2: Math.hypot(n, t2) }; }
/** Sphere of radius 1, relative permeability mu. 'field': in a uniform field along z. 'coil': a small coil (dipole along z) at its centre. Flux function and [Br, Bθ] of B, in units of the applied field, or of µ0m/4π. */
export function iron(kind, mu) {
  const K = (mu - 1) / (mu + 2), D = (3 * mu) / (mu + 2), field = kind === 'field';
  const at = (r, th, side) => { const c = Math.cos(th), s = Math.sin(th), inn = side ? side === 'in' : r < 1; if (field) return inn ? [D * c, -D * s] : [c * (1 + (2 * K) / r ** 3), -s * (1 - K / r ** 3)]; return inn ? [mu * c * (2 / r ** 3 - 2 * K), mu * s * (1 / r ** 3 + 2 * K)] : [(2 * D * c) / r ** 3, (D * s) / r ** 3]; };
  const psi = (rho, z, side) => { const r = Math.hypot(rho, z) || 1e-9, q = rho * rho, inn = side ? side === 'in' : r < 1; if (field) return (q / 2) * (inn ? D : 1 + (2 * K) / r ** 3); return inn ? mu * q * (1 / r ** 3 - K) : (D * q) / r ** 3; }; // with a side given, the formula of that side is continued across the surface
  return { at, psi, K, D };
}
/** Values of the flux function for the lines inside the ball round a coil: the lines that cross the surface (shares of D) while µr is at most 10, and lines that close inside (shares of µ). Above 10 the crossing lines crowd at the rim and on the axis. */
export const coilLevels = (mu, D) => [...(mu <= 10 ? [0.1, 0.3, 0.5, 0.7, 0.9].map((q) => q * D) : []), ...[0.35, 0.8, 1.6, 3.2].map((q) => q * mu).filter((q) => q > 1.05 * D)];
/** Ends of an arrow along the field [normal, tangential], wholly inside the unit ball, near the place at angle t from the pole: [tail x, tail y, tip x, tip y]. */
export const innerArrow = (t, [n, s], mid = 0.78, half = 0.2) => { const x = Math.sin(t), y = Math.cos(t), l = Math.hypot(n, s) || 1, p = (half * (n * x + s * y)) / l, q = (half * (n * y - s * x)) / l; return [mid * x - p, mid * y - q, mid * x + p, mid * y + q]; };
/** Angle (0 to 90 degrees) between a field [normal, tangential] and the normal line. */
export const fromNormal = ([n, t]) => Math.atan2(Math.abs(t), Math.abs(n)) / RAD;
