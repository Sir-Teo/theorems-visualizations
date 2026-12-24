// Models for EM 8.13–8.15: a small body in the field of a coil, shells of high permeability, a superconducting sphere, slab and plane.
// SI units inside; lengths of the coil lesson in mm where the name says so.
export const MU0 = 1.25663706127e-6; // CODATA 2022, N/A²
export const G = 9.81;
export const TAU = 2 * Math.PI;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ── 8.13 ── a coil as an even sheet of current: radius a, length L, z from its centre. Fields are per µ0 n I, the field of an endless coil. */
/** Bulirsch's complete elliptic integral cel(kc, p, c, s). */
export function cel(kc, p, c, s) {
  if (kc === 0) return NaN; let k = Math.abs(kc), pp = p, cc = c, ss = s, em = 1;
  if (p > 0) { pp = Math.sqrt(p); ss = s / pp; } else { let f = kc * kc, q = 1 - f, g = 1 - pp; f -= pp; q *= ss - c * pp; pp = Math.sqrt(f / g); cc = (c - ss) / g; ss = -q / (g * g * pp) + cc * pp; }
  let f = cc; cc += ss / pp; let g = k / pp; ss = 2 * (ss + f * g); pp += g; g = em; em += k; let kk = k;
  while (Math.abs(g - k) > g * 1e-9) { k = 2 * Math.sqrt(kk); kk = k * em; f = cc; cc += ss / pp; g = kk / pp; ss = 2 * (ss + f * g); pp += g; g = em; em += k; }
  return ((Math.PI / 2) * (ss + cc * em)) / (em * (em + pp));
}
/** [Bz, Br] off the axis (Derby and Olbert's form). Not for points on the winding itself. */
export function sheetCoil(r, z, a, L) {
  const p = z + L / 2, m = z - L / 2, g = (a - r) / (a + r), P = Math.hypot(p, a + r), M = Math.hypot(m, a + r), kp = Math.hypot(p, a - r) / P, km = Math.hypot(m, a - r) / M;
  const bz = (a / (a + r)) * ((p / P) * cel(kp, g * g, 1, g) - (m / M) * cel(km, g * g, 1, g)), br = (a / P) * cel(kp, 1, 1, -1) - (a / M) * cel(km, 1, 1, -1);
  return [bz / Math.PI, br / Math.PI];
}
/** On the axis: [B, B', B''], per radius for the slopes when a = 1. */
export function onAxis(z, a, L) {
  let b = 0, d = 0, e = 0; for (const [u, s] of [[(z + L / 2) / a, 1], [(z - L / 2) / a, -1]]) { const q = 1 + u * u, w = Math.sqrt(q); b += (s * u) / w / 2; d += s / (q * w) / 2; e -= (s * 3 * u) / (q * q * w) / 2; } return [b, d / a, e / (a * a)];
}
/** The two conditions of Berry and Geim: D1 = B'² + BB'' (up and down), D2 = B'² − 2BB'' (sideways). */
export const conditions = ([b, d, e]) => [d * d + b * e, d * d - 2 * b * e];
const bisect = (f, a, b) => { let fa = f(a); for (let i = 0; i < 80; i++) { const m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } return (a + b) / 2; };
/** Lower edge, turning point of the slope, upper edge of the stable zone above the centre (same unit as a and L). */
export function zone(a, L) {
  const f = (i) => (z) => { const x = onAxis(z, a, L); return i === 0 ? x[2] : conditions(x)[i - 1]; }, first = (g) => { const h = a / 50; let z = 1e-9 * a, y = g(z); for (let k = 0; k < 1e6; k++) { const n = g(z + h); if (y * n < 0) return bisect(g, z, z + h); z += h; y = n; } return NaN; };
  const mid = L > 6 * a ? bisect(f(0), L / 2 - a, L / 2 + a) : first(f(0)); // B'' < 0 in the middle, > 0 far away
  return { z1: bisect(f(1), Math.max(1e-9 * a, mid - 0.6 * a), mid), zi: mid, z2: bisect(f(2), mid, mid + 0.8 * a) };
}
/** The coil of the first two pictures: diameter/length 0.1, as in Berry and Geim's example. Lengths in mm. */
export const COIL = { a: 20, L: 400 };
export const TOP = COIL.L / 2;
/** Field in the middle of that coil, per µ0 n I. */
export const MID = onAxis(0, COIL.a, COIL.L)[0];
export const EDGE = zone(COIL.a, COIL.L);
/** Balance: |χ| B B' = µ0 ρ g. For a height z (mm): the value of |χ|B0²/ρ (SI) that balances there. */
export const needed = (z) => { const [b, d] = onAxis(z, COIL.a, COIL.L); return (MU0 * G * MID * MID) / Math.abs(b * d * 1000); };
/** Strength q in mm: energy ÷ weight = height + q·(B/B0)². */
export const strength = (chi, B0, rho = 1000) => ((chi * B0 * B0) / (2 * MU0 * rho * G)) * 1000;
/** (B/B0)² at r, z in mm. */
export const b2 = (r, z) => { const [x, y] = sheetCoil(Math.abs(r), z, COIL.a, COIL.L); return (x * x + y * y) / (MID * MID); };
/** Heights where a diamagnetic body of strength q balances on the axis near the top end: [lower, upper]; none if q is too small. */
export function balance(q) {
  const f = (z) => { const [b, d] = onAxis(z, COIL.a, COIL.L); return 1 + (2 * q * b * d) / (MID * MID); }; if (f(EDGE.z1) > 0) return []; let hi = EDGE.z1; while (f(hi) <= 0) hi += 5; let lo = EDGE.z1; while (f(lo) <= 0 && lo > 0) lo -= 5; return [bisect(f, Math.max(lo, 0), EDGE.z1), bisect(f, EDGE.z1, hi)];
}
/** What becomes of a body of strength q: 'falls' (no balance), 'floats', 'slips' (balance, but unstable sideways). */
export const fate = (q) => { const z = balance(q); return z.length === 0 ? 'falls' : z[1] < EDGE.z2 ? 'floats' : 'slips'; };
/** Damped run of a bead let go at rest at (r, z) mm. Ends: 'fell' (lower end of the window), 'up' (upper end), 'left' (out over the rim), 'wall', 'rest', or 'moving' after `most` seconds. */
export function letGo(q, r0, z0, { drag = 8, dt = 0.001, most = 4, wall = COIL.a - 1.5, low = TOP - 26, high = TOP + 22 } = {}) {
  const g = G * 1000, h = 0.01, pull = (r, z) => [(-g * q * (b2(r + h, z) - b2(r - h, z))) / (2 * h), -g * (1 + (q * (b2(r, z + h) - b2(r, z - h))) / (2 * h))]; let r = r0, z = z0, u = 0, w = 0, n = 0, end = 'moving', t = 0; const path = [[r, z]];
  while (t < most) { const [fr, fz] = pull(r, z); u = (u + dt * fr) / (1 + dt * drag); w = (w + dt * fz) / (1 + dt * drag); r += dt * u; z += dt * w; t += dt; n++; if (n % 8 === 0) path.push([r, z]); if (z <= low) { end = 'fell'; break; } if (Math.abs(r) >= COIL.a + 3) { end = 'left'; break; } if (z < TOP && Math.abs(r) >= wall) { end = 'wall'; break; } if (z >= high) { end = 'up'; break; } if (n % 50 === 0 && Math.hypot(u, w) < 0.02 && Math.hypot(fr, fz) < 1) { end = 'rest'; break; } }
  path.push([r, z]); return { path, end, t, r, z };
}
/** (B/B0)² on a grid of 0.5 mm: r from 0 to 19 mm, height from the top end −26 to +22 mm. */
export const TABLE = { dr: 0.5, nr: 39, nz: 97, z0: TOP - 26 };
let table; export const grid = () => { if (!table) { const { dr, nr, nz, z0 } = TABLE; table = new Float64Array(nr * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nr; i++) table[j * nr + i] = b2(i * dr, z0 + j * dr); } return table; };
/** The pocket round the resting place: all cells that can be reached without climbing over the lowest pass. Returns { level, mask }. */
export function pocket(q, z) {
  const T = grid(), { dr, nr, nz, z0 } = TABLE, U = (k) => z0 + Math.floor(k / nr) * dr + q * T[k], start = clamp(Math.round((z - z0) / dr), 0, nz - 1) * nr, seen = new Uint8Array(nr * nz), heap = [start], order = []; seen[start] = 1; let level = -Infinity, cut = 0, out = false;
  while (heap.length && !out) { let b = 0; for (let i = 1; i < heap.length; i++) if (U(heap[i]) < U(heap[b])) b = i; const k = heap.splice(b, 1)[0], i = k % nr, j = (k - i) / nr; if (U(k) > level) { level = U(k); cut = order.length; } if (i === nr - 1 || j === 0 || j === nz - 1) { out = true; break; } order.push(k); for (const [p, s] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { if (p < 0) continue; const n = s * nr + p; if (!seen[n]) { seen[n] = 1; heap.push(n); } } }
  return { level, inside: order.slice(0, cut) }; // cells reached after the pass was crossed are not in the pocket
}
/** Curvatures of energy ÷ weight at a balance point z on the axis, in 1/m: up-down, sideways (x), sideways (y), and their sum. sign = −1 diamagnet (z > 0), +1 paramagnet (z < 0). */
export function curvatures(z, sign) { const x = onAxis(z, COIL.a, COIL.L), [d1, d2] = conditions(x), s = (-sign * 1000) / Math.abs(x[0] * x[1]); return { up: s * d1, side: (s * d2) / 4, sum: s * d1 + (s * d2) / 2 }; }

/* ── 8.14 ── shells of constant µr in a uniform field across them; radii in any one unit */
/** layers: [[inner, outer], ...] from the inside out, all of permeability mu. dim 3 = sphere, 2 = long tube across the field. Fields per applied field. */
export function shells(layers, mu, dim) {
  const k = dim - 1, R = layers.flat(), M = R.map((_, i) => (i % 2 ? mu : 1)).concat(1); let A = 1, B = 0; const c = [[1, 0]];
  R.forEach((r, i) => { const m1 = M[i], m2 = M[i + 1], w = r ** -dim, P = A + B * w, F = (m1 / m2) * (A - k * B * w); A = (k * P + F) / dim; B = ((P - F) / dim) / w; c.push([A, B]); });
  const S = A, reg = c.map(([a, b]) => [a / S, b / S]), at = (r) => { let i = 0; while (i < R.length && r > R[i]) i++; return i; };
  const parts = (r, i = at(r)) => { const [a, b] = reg[i], w = b * r ** -dim; return [M[i] * (a - k * w), M[i] * (a + w)]; }; // B along the radius (× cos θ) and across it (× sin θ)
  return { S, R, M, reg, at, parts, inside: 1 / S,
    flux: (r, i = at(r)) => { const [a, b] = reg[i]; return M[i] * (a * r ** k - k * b / r); }, // times sin θ (tube) or sin²θ (sphere, per ½)
    rms: (r, i) => { const [p, q] = parts(r, i); return dim === 2 ? Math.sqrt((p * p + q * q) / 2) : Math.sqrt((p * p + 2 * q * q) / 3); },
    most: Math.max(...layers.map((l, j) => Math.abs(parts(l[0], 2 * j + 1)[1]))) }; // strongest B in the metal: at the inner face, a quarter turn from the field direction
}
/** One field line that starts at height y far away (per outer radius units): points of its left half, r from far to its nearest point. */
export function lineOf(F, dim, y, far, n = 60) {
  const want = dim === 2 ? Math.abs(y) : y * y, edges = [...F.R, far], pts = []; if (y === 0) return [[-far, 0], [0, 0]];
  for (let i = edges.length - 1; i >= 0; i--) {
    const hi = edges[i], lo = i ? edges[i - 1] : 0; if (F.flux(hi, i) <= want) break; let end = lo; const turns = (i ? F.flux(lo, i) : 0) < want;
    if (turns) { let a = lo, b = hi; for (let q = 0; q < 60; q++) { const m = (a + b) / 2; if (F.flux(m, i) < want) a = m; else b = m; } end = b; }
    for (let q = 0; q <= n; q++) { const r = end + (hi - end) * (1 - q / n) ** 3, s = clamp(want / F.flux(r, i), 0, 1), sn = dim === 2 ? s : Math.sqrt(s); pts.push([-r * Math.sqrt(Math.max(0, 1 - sn * sn)), Math.sign(y) * r * sn]); } // points lie closer together near the turning point
    if (turns) break;
  }
  return pts;
}
export const wall = (inner, t) => [[inner, inner + t]];
/** n equal walls of total metal thickness T, separated by air gaps. */
export const stack = (inner, T, n, gap) => Array.from({ length: n }, (_, i) => { const a = inner + i * (T / n + gap); return [a, a + T / n]; });

/* ── 8.15 ── fields as multiples of the critical field at 0 K, temperatures as multiples of Tc */
/** Assumed shape of the critical curve. */
export const critical = (T) => (T >= 1 ? 0 : 1 - T * T);
/** State of an ideal type I sphere in an applied field B: 'free' of flux, at the 'edge' (exactly 2/3 of the critical field), 'part' normal, or 'normal'. Equality is judged to one part in 10⁹, so that rounding does not decide it. */
export const sphereState = (B, T) => { const c = critical(T), e = 1e-9 * c; return B >= c - e ? 'normal' : 1.5 * B > c + e ? 'part' : 1.5 * B >= c - e ? 'edge' : 'free'; };
/** Mean field inside that sphere, without surface energy. */
export const insideSphere = (B, T) => { const s = sphereState(B, T); return s === 'normal' ? B : s === 'part' ? Math.min(B, 3 * B - 2 * critical(T)) : 0; };
/** Normal layers for the picture: one round each line of B, `gap` apart and `share` of the height; [lower, upper] edges in sphere radii. One thin layer in the middle if the flux is too weak for a line. */
export const layers = (share, gap) => { const mid = []; for (let y = gap / 2; y < 1; y += gap) mid.push(y, -y); return (mid.length ? mid.map((y) => [y - (share * gap) / 2, y + (share * gap) / 2]) : [[-share, share]]).map(([a, b]) => [Math.max(-1, a), Math.min(1, b)]); };
export const PATH = { warm: 1.3, cold: 0.4 };
/** The run: p from 0 to 3. first = 'field': field on, cool, field off. first = 'cool': cool, field on, field off. */
export function run(first, p, Ba) {
  const { warm, cold } = PATH, u = (k) => clamp(p - k, 0, 1), mix = (x) => warm + (cold - warm) * x, off = 1 - u(2), T = mix(first === 'field' ? u(1) : u(0)), B = Ba * (first === 'field' ? u(0) : u(1)) * off;
  const frozen = T >= 1 ? B : first === 'field' ? Ba : 0; // the imagined perfect conductor keeps the flux it had when it passed Tc
  return { T, B, sc: insideSphere(B, T), pc: frozen };
}
/** Flux function of a sphere of radius 1 with an even field Bi inside and applied field B outside, as (signed root): y·√G. */
export const sphereRoot = (B, Bi) => (x, y) => { const r = Math.hypot(x, y), g = r <= 1 ? Bi : B + (Bi - B) / (r * r * r); return y * Math.sqrt(Math.max(0, g)); };
/** Field outside and inside the same sphere: [along the field, across it]. */
export const sphereField = (B, Bi) => (x, y) => { const r = Math.hypot(x, y); if (r <= 1) return [Bi, 0]; const m = (Bi - B) / 2, w = 1 / r ** 5; return [B + m * (3 * x * x - r * r) * w, m * 3 * x * y * w]; };
/** Slab of thickness d in a field along its faces: B/B0 at distance x from the middle; mean field; apparent susceptibility. */
export const slab = (x, d, l) => { const a = Math.abs(x) / l, b = d / 2 / l; return Math.exp(a - b) * (1 + Math.exp(-2 * a)) / (1 + Math.exp(-2 * b)); };
export const slabMean = (d, l) => ((2 * l) / d) * Math.tanh(d / 2 / l);
/** A small upright magnet above a flat, wide superconductor: moment and mass of a 12.7 mm × 12.7 mm cylinder (Derby and Olbert, table II). */
export const MAGNET = { m: 1.76, mass: 0.0121, size: 12.7 };
const K = (MU0 * MAGNET.m ** 2) / (32 * Math.PI), W = MAGNET.mass * G;
/** Energy ÷ weight in mm at sideways shift x and height h (mm). h0 = height at which it was cooled (null: no flux let in). down = true: the superconductor is above, h counts downwards. */
export function perch(x, h, h0, down = false) { const X = x / 1000, H = h / 1000; let e = K / H ** 3; if (h0 !== null) { const D = H + h0 / 1000, q = X * X + D * D; e += (8 * K * (q - 3 * D * D)) / q ** 2.5; } return (e / W) * 1000 + (down ? -h : h); }
/** Force ÷ weight [sideways, away from the surface]. */
export function push(x, h, h0, down = false) { const X = x / 1000, H = h / 1000; let fx = 0, fh = (3 * K) / H ** 4; if (h0 !== null) { const D = H + h0 / 1000, q = X * X + D * D, a = 8 * K; fx -= a * (2 * X * q ** -2.5 - 5 * X * (q - 3 * D * D) * q ** -3.5); fh -= a * (-4 * D * q ** -2.5 - 5 * D * (q - 3 * D * D) * q ** -3.5); } return [fx / W, fh / W + (down ? 1 : -1)]; }
/** Height at which the magnet rests at shift x: the outermost stable balance below `top` mm that is met when coming from the cooling height; null if there is none. */
export function perchHeight(h0, down = false, x = 0) {
  if (h0 === null) return down ? null : (((3 * K) / W) ** 0.25) * 1000; const f = (h) => push(x, h, h0, down)[1]; // force away from the surface; stable where it changes from + to −
  const sgn = f(h0) >= 0 ? 1 : -1; let a = h0; for (let i = 0; i < 4000; i++) { const b = a + sgn * 0.05; if (b < 0.5 || b > 150) return null; if (f(b) * sgn <= 0) return bisect(f, a, b); a = b; } return null;
}
/** Flux frozen in the surface within a distance r (mm) of the axis, any unit; it grows out to √2·h0 and shrinks beyond. */
export const frozenFlux = (r, h0) => (r * r) / (r * r + h0 * h0) ** 1.5;
/** Distances from the axis that cut this flux into equal steps (first after half a step). The closer the magnet was, the more there are. */
export function frozenSpots(h0, step = 0.0045) { const out = [], top = Math.SQRT2 * h0; for (let f = step / 2; f < frozenFlux(top, h0); f += step) out.push(bisect((r) => frozenFlux(r, h0) - f, 0, top)); return out; }
/** Field in the plane through the magnet: magnet at (x, h) upright, its moving mirror image, and the frozen image at (0, −h0). Units arbitrary. */
export function perchField(X, Z, x, h, h0) { let bx = 0, bz = 0; if (Z < 0) return [0, 0]; for (const [u, w, s] of h0 === null ? [[x, h, 1], [x, -h, -1]] : [[x, h, 1], [x, -h, -1], [0, -h0, 1]]) { const p = X - u, q = Z - w, r2 = p * p + q * q, r5 = r2 ** 2.5; bx += (s * 3 * p * q) / r5; bz += (s * (3 * q * q - r2)) / r5; } return [bx, bz]; }
