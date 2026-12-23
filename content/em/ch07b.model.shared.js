// Models for EM 7.5–7.8. SI units unless a comment says otherwise.
export const MU0 = 1.25663706127e-6, K0 = MU0 / (4 * Math.PI), QE = 1.602176634e-19, NAV = 6.02214076e23, EPS0 = 8.8541878188e-12, TAU = 2 * Math.PI, RAD = Math.PI / 180; // CODATA 2022
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a);
const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];

/* ── 7.5 Hall effect ── A long strip: current along x, B along z (toward the reader), y across the strip. Each kind of carrier: q = ±e, number density n, mobility mu;
   its mean velocity obeys v = ±mu (E + v × B) (scattering time independent of energy). */
export function velocity(sign, mu, Ex, Ey, B) { const b = mu * B, u = sign * mu, d = 1 + b * b, s = sign * b; return [(u * Ex + s * u * Ey) / d, (u * Ey - s * u * Ex) / d]; }
/** Current density [Jx, Jy] of all carriers. */
export function flow(kinds, Ex, Ey, B) { const J = [0, 0]; for (const k of kinds) { const v = velocity(k.sign, k.mu, Ex, Ey, B); J[0] += k.sign * k.n * QE * v[0]; J[1] += k.sign * k.n * QE * v[1]; } return J; }
/** The strip after charge has built up to the fraction f of its final value, at a fixed current density Jx. f = 1: nothing flows across. */
export function strip(kinds, B, Jx, f = 1) {
  const [a, b] = flow(kinds, 1, 0, B), [c, d] = flow(kinds, 0, 1, B), final = (-b * Jx) / (a * d - b * c), Ey = f * final, Ex = (Jx - c * Ey) / a; // Jx = a Ex + c Ey, Jy = b Ex + d Ey
  return { Ex, Ey, final, rate: (d - (b * c) / a), v: kinds.map((k) => velocity(k.sign, k.mu, Ex, Ey, B)), R: B ? final / (Jx * B) : NaN };
}
/** Hall coefficient of two kinds at once: closed form, at field B. p holes, n electrons. */
export const twoKinds = (p, n, mh, me, B) => { const a = mh * me * B; return (p * mh * mh - n * me * me + (p - n) * a * a) / (QE * ((p * mh + n * me) ** 2 + ((p - n) * a) ** 2)); };
/** Free electrons per volume: density in g/cm³, atomic number, its ratio to the molar mass in mol/g, valence. The first and the third number are from NIST, X-Ray Mass Attenuation Coefficients,
    Table 1 (https://physics.nist.gov/PhysRefData/XrayMassCoef/tab1.html, read 2026-12-23; “some density values are only nominal”); the valence is our choice. */
export const METALS = { Li: [0.534, 3, 0.43221, 1], Na: [0.971, 11, 0.47847, 1], Cu: [8.96, 29, 0.45636, 1], Ag: [10.5, 47, 0.43572, 1], Au: [19.32, 79, 0.40108, 1], Mg: [1.74, 12, 0.49373, 2], Zn: [7.133, 30, 0.45879, 2], Cd: [8.65, 48, 0.427, 2], Al: [2.699, 13, 0.48181, 3] };
export const freeR = (el) => { const m = METALS[el]; return m ? -1 / (((m[3] * m[0] * 1e6 * NAV * m[2]) / m[1]) * QE) / 1e-11 : null; }; // in 1e-11 m³/C

/* ── 7.6 force on a wire ── planar wire [[x, y], …] in metres; B = (Bx, 0, Bz) with Bz = Bz0 (1 + g x) in the plane of the wire. */
export function smooth(P, closed = false, per = 16) { // Catmull–Rom through the points
  const n = P.length, at = (i) => (closed ? P[(i + n) % n] : i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= n ? [2 * P[n - 1][0] - P[n - 2][0], 2 * P[n - 1][1] - P[n - 2][1]] : P[i]), out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let j = 0; j < per; j++) { const t = j / per; out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } }
  out.push(closed ? out[0].slice() : P[n - 1].slice()); return out;
}
/** Force on each straight piece, their sum, and the torque about the middle of the wire. Exact for a field linear in x (force: the field at the middle of the piece). */
export function wireForce(path, I, Bx, Bz, g = 0) {
  const c = path.reduce((s, p) => [s[0] + p[0] / path.length, s[1] + p[1] / path.length], [0, 0]), bits = [], F = [0, 0, 0], N = [0, 0, 0];
  for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], f = cross([b[0] - a[0], b[1] - a[1], 0], [Bx, 0, Bz * (1 + g * mid[0])]).map((x) => x * I), n = cross([mid[0] - c[0], mid[1] - c[1], 0], f); bits.push({ mid, f }); for (let k = 0; k < 3; k++) { F[k] += f[k]; N[k] += n[k]; } }
  return { bits, F, N, centre: c };
}
export const area = (path) => { let s = 0; for (let i = 1; i < path.length; i++) s += path[i - 1][0] * path[i][1] - path[i][0] * path[i - 1][1]; return s / 2; };

/* ── 7.7 Biot–Savart ── */
/** Term of one straight piece a → b at p, for 1 A: exact integral of dl × R / R³ times µ0/4π. */
export function segB(a, b, p) { const r1 = sub(p, a), r2 = sub(p, b), l1 = len(r1), l2 = len(r2), den = l1 * l2 * (l1 * l2 + dot3(r1, r2)); if (den === 0) return [0, 0, 0]; const k = (K0 * (l1 + l2)) / den; return cross(r1, r2).map((x) => x * k); } // a point on the piece itself gets no share from it
export const pathB = (path, p) => { let B = [0, 0, 0]; for (let i = 1; i < path.length; i++) B = add(B, segB(path[i - 1], path[i], p)); return B; };
/** Cut a polyline of points [x, y, z] into m pieces of equal length; each piece is a list of points. */
export function pieces(path, m) {
  const L = []; let total = 0; for (let i = 1; i < path.length; i++) { const d = len(sub(path[i], path[i - 1])); L.push(d); total += d; } if (!(total > 0)) return { parts: [], total: 0 };
  const parts = [[path[0]]], step = total / m; let run = 0, next = step;
  for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], d = L[i - 1]; while (parts.length < m && run + d > next + 1e-12) { const t = (next - run) / d, q = a.map((x, k) => x + t * (b[k] - x)); parts[parts.length - 1].push(q); parts.push([q]); next += step; } parts[parts.length - 1].push(b); run += d; }
  return { parts, total };
}
export const distanceTo = (path, p) => { let best = Infinity; for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], d = [b[0] - a[0], b[1] - a[1]], l = d[0] ** 2 + d[1] ** 2, t = l ? clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l, 0, 1) : 0; best = Math.min(best, Math.hypot(a[0] + t * d[0] - p[0], a[1] + t * d[1] - p[1], p[2] ?? 0)); } return best; };
const GX = [0.1834346424956498, 0.525532409916329, 0.7966664774136267, 0.9602898564975363], GW = [0.362683783378362, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];
/** Ampère's force between elements, summed over one straight piece a → b (1 A), on an element ds at p (1 A): −(µ0/4π) r̂/r² [2 ds·ds′ − 3 (r̂·ds)(r̂·ds′)], r̂ from ds′ to ds. */
export function segAmpere(a, b, p, ds) {
  const d = sub(b, a), l = len(d); if (!l) return [0, 0, 0]; const u = clamp(dot3(sub(p, a), d) / (l * l), 0, 1), h = Math.max(1e-9, len(sub(p, add(a, d, u)))), n = clamp(Math.ceil((1.5 * l) / h), 1, 60); let F = [0, 0, 0];
  for (let j = 0; j < n; j++) for (let g = 0; g < 8; g++) { const x = GX[g >> 1] * (g & 1 ? 1 : -1), w = GW[g >> 1] / 2 / n, r = sub(p, add(a, d, (j + (1 + x) / 2) / n)), R = len(r), e = r.map((q) => q / R); F = add(F, e, (-K0 * w * (2 * dot3(ds, d) - 3 * dot3(e, ds) * dot3(e, d))) / (R * R)); }
  return F;
}
/** Bent wire of 1820: two half-lines leave the point M at angle i above and below the horizontal, away from a needle at distance c on the other side.
    One arm summed numerically (s = c·t/(1 − t)); result divided by the straight wire (i = 90°) of the same current. */
export function bentWire(i, n = 400) { const c = Math.cos(i), s = Math.sin(i); let z = 0; for (let j = 0; j < n; j++) for (let g = 0; g < 8; g++) { const t = (j + (1 + GX[g >> 1] * (g & 1 ? 1 : -1)) / 2) / n, q = t / (1 - t), r2 = 1 + q * q + 2 * q * c; z += ((GW[g >> 1] / 2 / n) * s) / (r2 * Math.sqrt(r2)) / (1 - t) ** 2; } return z; }

/* ── 7.8 ── */
/** Rectangle: near side of length L on x = 0, return side at x = −D. Terms at the point (s, 0), s > 0, for 1 A: near side, the other three sides, all. Positive: as from the near side. */
export function rectangle(L, D, s) { const h = L / 2, p = [s, 0, 0], q = [[0, -h, 0], [0, h, 0], [-D, h, 0], [-D, -h, 0], [0, -h, 0]], t = [1, 2, 3, 4].map((i) => -segB(q[i - 1], q[i], p)[2]); return { near: t[0], ends: t[1] + t[3], back: t[2], total: t[0] + t[1] + t[2] + t[3], infinite: MU0 / (TAU * s) }; }
/** Complete elliptic integrals K and E by the arithmetic–geometric mean; argument m = k². */
export function ellip(m) { let a = 1, b = Math.sqrt(1 - m), c = Math.sqrt(m), s = c * c, p = 1; for (let i = 0; i < 40 && Math.abs(c) > 1e-17 * a; i++) { const t = (a + b) / 2; c = (a - b) / 2; b = Math.sqrt(a * b); a = t; p *= 2; s += p * c * c; } const K = Math.PI / (2 * a); return [K, K * (1 - s / 2)]; }
/** Thin circular loop of radius R, 1 A counter-clockwise seen from +z. Returns [Brho, Bz, A_phi]. `wrong`: hand k instead of k² to the integrals. */
export function loopB(R, rho, z, wrong = false) {
  const q = (R + rho) ** 2 + z * z, d = (R - rho) ** 2 + z * z, r = Math.sqrt(q), k2 = (4 * R * rho) / q, [K, E] = ellip(wrong ? Math.sqrt(k2) : k2), f = MU0 / (TAU * r), Bz = f * (K + ((R * R - rho * rho - z * z) / d) * E);
  if (rho < 1e-3 * R) { const w = R * R + z * z, on = (MU0 * R * R) / (2 * w ** 1.5); return [(on * 1.5 * rho * z) / w, Bz, (rho / 2) * on]; }
  return [(f * z / rho) * (-K + ((R * R + rho * rho + z * z) / d) * E), Bz, (f * q / rho / 2) * ((1 - k2 / 2) * 2 * K - 2 * E)];
}
export const axisB = (R, z) => (MU0 * R * R) / (2 * (R * R + z * z) ** 1.5);
/** Distance of the point (rho, z) from the nearest side of that polygon of N sides in a circle of radius 1 (the nearest side is met at its middle). */
export const polygonGap = (rho, z, N) => Math.hypot(rho - Math.cos(Math.PI / N), z);
/** The same loop as a closed polygon of N straight pieces with its corners on the circle; the point lies at azimuth 0 between two corners. Returns [Brho, Bz]. */
export function polygonB(R, rho, z, N) { const p = [rho, 0, z], at = (i) => { const a = ((i + 0.5) * TAU) / N; return [R * Math.cos(a), R * Math.sin(a), 0]; }; let x = 0, y = 0, a = at(0); for (let i = 1; i <= N; i++) { const b = at(i), s = segB(a, b, p); x += s[0]; y += s[2]; a = b; } return [x, y]; }
