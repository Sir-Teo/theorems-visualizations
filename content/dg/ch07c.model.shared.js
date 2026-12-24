// Models for DG 7.6, 7.7 and 7.11: Enneper, Scherk, Costa, minimal graphs over discs, cones in higher dimensions, and a small z-buffer renderer.
// Convention: S = −dN, H = (k1 + k2)/2, as in chapter 6. Nothing here depends on the browser.
export const TAU = 2 * Math.PI, PI = Math.PI, ROOT3 = Math.sqrt(3);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** H and K of a patch F(u, v) from its drawn formula, by five-point differences. */
export function curvatures(F, u, v, h = 2e-3) {
  const D1 = [[-2, 1 / 12], [-1, -8 / 12], [1, 8 / 12], [2, -1 / 12]], D2 = [[-2, -1 / 12], [-1, 16 / 12], [0, -30 / 12], [1, 16 / 12], [2, -1 / 12]];
  const sum = (list, at, q) => { const s = [0, 0, 0]; for (const [k, a] of list) { const p = at(k * h); for (let i = 0; i < 3; i++) s[i] += (a * p[i]) / q; } return s; };
  const Fu = sum(D1, (d) => F(u + d, v), h), Fv = sum(D1, (d) => F(u, v + d), h), Fuu = sum(D2, (d) => F(u + d, v), h * h), Fvv = sum(D2, (d) => F(u, v + d), h * h), Fuv = sum(D1, (d) => sum(D1, (e) => F(u + d, v + e), h), h);
  const n = cross(Fu, Fv), l = Math.hypot(...n), N = n.map((x) => x / l), E = dot(Fu, Fu), G = dot(Fv, Fv), M = dot(Fu, Fv), e = dot(Fuu, N), g = dot(Fvv, N), f = dot(Fuv, N), d = E * G - M * M;
  return { H: (G * e + E * g - 2 * M * f) / (2 * d), K: (e * g - f * f) / d, E, F: M, G, N };
}

/* ── Enneper ── */
export const enneper = (u, v) => [u - (u * u * u) / 3 + u * v * v, -v + (v * v * v) / 3 - v * u * u, u * u - v * v];
/** Unit normal X_u × X_v / |…|: stereographic picture of u + iv, up to the orientation. */
export const enneperNormal = (u, v) => { const q = 1 + u * u + v * v; return [(2 * u) / q, (2 * v) / q, (u * u + v * v - 1) / q]; };
export const enneperK = (r) => -4 / (1 + r * r) ** 4, enneperArea = (R) => PI * (R ** 2 + R ** 4 + R ** 6 / 3);
/** The points (u, ±v) with v² = 3 + 3u² have the same image; so have (±u, v) with u² = 3 + 3v². Half length of these arcs inside the disc of radius R. */
export const crossingReach = (R) => (R < ROOT3 ? null : Math.sqrt(Math.max(0, R * R - 3)) / 2);
/** The push: 1 at the centre, 0 on the wire. For R = 1 it is the normal part of blowing the surface up. */
export const pushShape = (r, R) => { const q = (r / R) ** 2; return (1 - q) / (1 + q); };
const pushSlope = (r, R) => { const q = (r / R) ** 2; return (-4 * r) / (R * R * (1 + q) ** 2); };
/** Gauss–Legendre nodes and weights on [0, 1]. */
export const gauss = (() => { const store = new Map(); return (n) => { if (!store.has(n)) store.set(n, Array.from({ length: n }, (_, i) => { let x = Math.cos((PI * (i + 0.75)) / (n + 0.5)), d = 1; for (let k = 0; k < 60; k++) { let a = 1, b = x; for (let j = 2; j <= n; j++) [a, b] = [b, ((2 * j - 1) * x * b - (j - 1) * a) / j]; d = (n * (x * b - a)) / (x * x - 1); const e = b / d; x -= e; if (Math.abs(e) < 1e-15) break; } return [(1 + x) / 2, 1 / ((1 - x * x) * d * d)]; })); return store.get(n); }; })();
/** Area of X + t φ N over the disc of radius R, minus the area at t = 0. Exact integrand; Gauss rule in r², midpoint rule in the angle. */
export function pushedArea(R, t, n = 32, m = 16) {
  let sum = 0;
  for (const [q, weight] of gauss(n)) {
    const r = R * Math.sqrt(q), L = (1 + r * r) ** 2, s = t * pushShape(r, R), p = (t * pushSlope(r, R)) ** 2, A = L + (4 * s * s) / L, D = -(4 * s * s) / L; // with B = L + D: B² − L² = D(2L + D)
    for (let j = 0; j < m; j++) { const c = Math.cos((PI * (j + 0.5)) / m), X = p * (A + 4 * s * c) + D * (2 * L + D); sum += (weight * X) / (Math.sqrt(L * L + X) + L); }
  }
  return (sum * PI * R * R) / m;
}
/** The piece over the disc of radius R lies in the ellipsoid x² + y² + 4z²/3 ≤ reach²; so this is how far it can go up or down in a picture tilted by `pitch`, at any turn. */
export const enneperReach = (R) => R + R ** 3 / 3, enneperHalf = (R, pitch) => enneperReach(R) * Math.sqrt(Math.sin(pitch) ** 2 + 0.75 * Math.cos(pitch) ** 2);
/** The same for a thing inside a cylinder of radius r around the vertical axis and between the heights ±z. */
export const cylinderHalf = (r, z, pitch) => z * Math.cos(pitch) + r * Math.abs(Math.sin(pitch));
/** Half the second derivative of that area at t = 0: positive for R < 1, zero at 1, negative above (checked on the slider's range). */
export function pushQuadratic(R) { let s = 0; for (const [q, w] of gauss(40)) { const f = (1 - q) / (1 + q); s += w * f * f * (1 / (1 + q) ** 2 - (R / (1 + R * R * q)) ** 2); } return 4 * PI * s; }
export const pushed = (u, v, R, t) => { const p = enneper(u, v), N = enneperNormal(u, v), s = t * pushShape(Math.hypot(u, v), R); return [p[0] + s * N[0], p[1] + s * N[1], p[2] + s * N[2]]; };

/* ── Scherk ── */
export const scherk = (x, y, c = 1) => c * Math.log(Math.cos(y) / Math.cos(x));
/** Mean curvature (upward normal) of z = c log(cos y / cos x); the bracket vanishes for c = 1 and on the diagonals. */
export function scherkH(x, y, c = 1) { const a = Math.tan(x) ** 2, b = Math.tan(y) ** 2; return (c * (1 - c * c) * (a - b)) / (2 * (1 + c * c * (a + b)) ** 1.5); }
export const scherkK = (x, y) => { const a = Math.tan(x) ** 2, b = Math.tan(y) ** 2; return (-(1 + a) * (1 + b)) / (1 + a + b) ** 2; };
/** One square of the board, cut at |z| = h: four sheets that meet the vertical lines over the corners exactly. Points carry [x, y, z, normal, H]. */
export function scherkTile(c, h, n = 14, m = 10) {
  const verts = [], tris = [], top = h / c;
  for (const low of [true, false]) for (const sign of [1, -1]) {
    const base = verts.length;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const s = -PI / 2 + (PI * i) / n, q = (top * j) / m, k = Math.exp(-q), w = sign * Math.acos(k * (i === 0 || i === n ? 0 : Math.cos(s))), edge = i === 0 || i === n, x = low ? s : w, y = low ? w : s, z = (low ? -1 : 1) * c * q;
      // the gradient (−c tan x, c tan y, 1), multiplied by the cosine that stays finite
      const N = low ? [-c * Math.sin(x) * k, c * Math.sin(y), edge ? 0 : k * Math.cos(x)] : [-c * Math.sin(x), c * Math.sin(y) * k, edge ? 0 : k * Math.cos(y)], l = Math.hypot(...N);
      // H by the same trick: both tangents are 1/cos² − 1
      const co = edge ? 0 : Math.cos(s) ** 2, A = low ? k * k : 1, B = low ? 1 : k * k, D = co * k * k + c * c * (A + B - 2 * co * k * k), H = (c * (1 - c * c) * (A - B) * Math.sqrt(co) * k) / (2 * D ** 1.5);
      verts.push([x, y, z, N[0] / l, N[1] / l, N[2] / l, H]);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = base + i * (m + 1) + j, b = a + m + 1; tris.push([a, b, b + 1], [a, b + 1, a + 1]); }
  }
  return { verts, tris };
}

/* ── Costa ── */
const Q2 = Math.exp(-TAU), NQ = 13, LAMBERT = Array.from({ length: NQ }, (_, i) => Q2 ** (i + 1) / (1 - Q2 ** (i + 1)));
/** e₁ = Γ(1/4)⁴/(8π), and g₂ = 4e₁² for the square lattice with periods 1 and i. */
export const E1 = 6.875185818020372, G2 = 4 * E1 * E1, GAUSS = Math.sqrt(TAU * G2);
/** ζ, ℘ and ℘′ at w = u + iv: the argument is first brought to |Re|, |Im| ≤ 1/2, where 13 terms give full precision. */
export function weier(u, v) {
  const a = Math.round(u), b = Math.round(v), x = u - a, y = v - b;
  const sx = Math.sin(PI * x), cx = Math.cos(PI * x), sh = Math.sinh(PI * y), ch = Math.cosh(PI * y);
  const s = [sx * ch, cx * sh], c = [cx * ch, -sx * sh], d = s[0] * s[0] + s[1] * s[1], cot = [(c[0] * s[0] + c[1] * s[1]) / d, (c[1] * s[0] - c[0] * s[1]) / d];
  const i2 = [(s[0] * s[0] - s[1] * s[1]) / (d * d), (-2 * s[0] * s[1]) / (d * d)]; // 1/sin²
  let zr = PI * x + PI * cot[0], zi = PI * y + PI * cot[1], pr = -PI + PI * PI * i2[0], pi = PI * PI * i2[1], dr = -2 * PI ** 3 * (cot[0] * i2[0] - cot[1] * i2[1]), di = -2 * PI ** 3 * (cot[0] * i2[1] + cot[1] * i2[0]);
  for (let n = 1; n <= NQ; n++) {
    const k = LAMBERT[n - 1], S = Math.sin(TAU * n * x), C = Math.cos(TAU * n * x), Sh = Math.sinh(TAU * n * y), Ch = Math.cosh(TAU * n * y);
    zr += 4 * PI * k * S * Ch; zi += 4 * PI * k * C * Sh; pr -= 8 * PI * PI * n * k * C * Ch; pi += 8 * PI * PI * n * k * S * Sh; dr += 16 * PI ** 3 * n * n * k * S * Ch; di += 16 * PI ** 3 * n * n * k * C * Sh;
  }
  return { z: [zr + PI * a, zi - PI * b], p: [pr, pi], d: [dr, di] };
}
/** Weierstrass data: f = ℘/2 and g = √(2πg₂)/℘′, with X = Re ∫ (f(1 − g²), i f(1 + g²), 2fg) dw. */
export function costaData(u, v) { const { p, d } = weier(u, v), q = d[0] * d[0] + d[1] * d[1]; return { f: [p[0] / 2, p[1] / 2], g: [(GAUSS * d[0]) / q, (-GAUSS * d[1]) / q], p, d }; }
function parts(u, v) { const z = weier(u, v).z, a = weier(u - 0.5, v).z, b = weier(u, v - 0.5).z, k = PI / (4 * E1); return [-z[0] / 2, -z[1] / 2, -(PI * u) / 2 - k * (a[0] - b[0]), -(PI * v) / 2 - k * (a[1] - b[1])]; }
const MID = parts(0.5, 0.5);
/** The point of the surface over w = u + iv, with g replaced by s·g. Only s = 1 closes. The saddle over (1 + i)/2 is kept at the origin. */
export function costa(u, v, s = 1) {
  const q = parts(u, v), a = q[0] - MID[0], b = q[1] - MID[1], c = q[2] - MID[2], d = q[3] - MID[3], { p } = weier(u, v), k = s * s;
  return [a - k * c, -(b + k * d), ((s * Math.sqrt(TAU)) / 4) * Math.log(((p[0] - E1) ** 2 + p[1] ** 2) / ((p[0] + E1) ** 2 + p[1] ** 2)) / 2];
}
/** The unit normal is the stereographic image of s·g. */
export function costaNormal(u, v, s = 1) { const { g } = costaData(u, v), a = s * g[0], b = s * g[1], q = a * a + b * b; return Number.isFinite(q) ? [(2 * a) / (1 + q), (2 * b) / (1 + q), (q - 1) / (1 + q)] : [0, 0, 1]; }
/** How far the two edges of the cut square stay apart: in x along the real loop, in y along the imaginary one. */
export const opening = (s) => (PI * (s * s - 1)) / 2;
/** The same shift by adding up the Weierstrass data along the loop (midpoint rule, which is spectrally accurate on a closed loop). */
export function loopShift(s, along = 'real', n = 400) {
  const sum = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, { f, g } = along === 'real' ? costaData(t, -0.25) : costaData(-0.25, t), a = s * g[0], b = s * g[1], q = [a * a - b * b, 2 * a * b], fq = [f[0] * q[0] - f[1] * q[1], f[0] * q[1] + f[1] * q[0]];
    const v = [[f[0] - fq[0], f[1] - fq[1]], [-(f[1] + fq[1]), f[0] + fq[0]], [2 * (f[0] * a - f[1] * b), 2 * (f[0] * b + f[1] * a)]]; v.forEach((z, k) => { sum[k] += (along === 'real' ? z[0] : -z[1]) / n; });
  }
  return sum;
}
/** Three quarter squares around the ends (w = 0, 1/2, i/2) in polar form, and the plain one around (1 + i)/2; neighbours share their edge points. */
export const CELLS = [{ at: [0, 0], end: 'flat' }, { at: [0.5, 0], end: 'down' }, { at: [0, 0.5], end: 'up' }, { at: [0.5, 0.5], end: null }];
const rim = (k, n) => { const s = Math.floor(k / n) % 4, t = -0.25 + (0.5 * (k % n)) / n; return [[t, -0.25], [0.25, t], [-t, 0.25], [-0.25, -t]][s]; };
export function costaBase(far = 16, n = 16, m = 30) {
  const pts = [], tris = [], add = (u, v, cell) => { const q = parts(u, v), { p, g } = costaData(u, v), big = !(Math.hypot(...g) < 1e8); return pts.push([q[0] - MID[0], q[1] - MID[1], q[2] - MID[2], q[3] - MID[3], (Math.sqrt(TAU) / 8) * Math.log(((p[0] - E1) ** 2 + p[1] ** 2) / ((p[0] + E1) ** 2 + p[1] ** 2)), big ? 1e8 : g[0], big ? 0 : g[1], u, v, cell]) - 1; };
  CELLS.forEach(({ at, end }, c) => {
    const base = pts.length;
    if (!end) { for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) add(at[0] - 0.25 + i / (2 * n), at[1] - 0.25 + j / (2 * n), c); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = base + i * (n + 1) + j, b = a + n + 1; tris.push([a, b, b + 1], [a, b + 1, a + 1]); } return; }
    const small = ((end === 'flat' ? 0.5 : PI / (4 * E1)) / far) * 0.8, N = 4 * n;
    for (let k = 0; k <= N; k++) { const e = rim(k % N, n), l = Math.hypot(...e); for (let j = 0; j <= m; j++) { const q = (small / l) ** (j / m); add(at[0] + q * e[0], at[1] + q * e[1], c); } }
    for (let k = 0; k < N; k++) for (let j = 0; j < m; j++) { const a = base + k * (m + 1) + j, b = a + m + 1; tris.push([a, b, b + 1], [a, b + 1, a + 1]); }
  });
  return { pts, tris };
}
/** The mesh for one factor s: [x, y, z, normal, distance from the axis, u, v, cell]. The three parts of X scale with 1, s and s². */
export function costaMesh({ pts, tris }, s = 1) {
  const k = s * s; return { tris, verts: pts.map(([a, b, c, d, z, g, h, u, v, cell]) => { const x = a - k * c, y = -(b + k * d), p = s * g, q = s * h, w = p * p + q * q; return [x, y, s * z, (2 * p) / (1 + w), (2 * q) / (1 + w), (w - 1) / (1 + w), Math.hypot(x, y), u, v, cell]; }) };
}
/** For each direction around an end: the parameter radius where the surface leaves the cylinder of radius R. Secant steps in logarithms, where the slope is close to −1. */
export function costaRim(cell, R, n = 48) {
  const [a, b] = CELLS[cell].at, out = [];
  for (let k = 0; k < n; k++) { const c = Math.cos((TAU * k) / n), s = Math.sin((TAU * k) / n); const far = (m) => { const q = Math.exp(m), p = costa(a + q * c, b + q * s); return Math.log(Math.hypot(p[0], p[1]) / R); }; let m0 = Math.log(0.05), f0 = far(m0), m = Math.min(Math.log(0.3), m0 + f0), f = far(m); for (let i = 0; i < 30 && Math.abs(f) > 1e-12 && m !== m0; i++) { const next = m - (f * (m - m0)) / (f - f0 || 1e-300); m0 = m; f0 = f; m = Math.min(Math.log(0.45), next); f = far(m); } const q = Math.exp(m); out.push({ q, w: [a + q * c, b + q * s], p: costa(a + q * c, b + q * s) }); }
  return out;
}
let WHOLE = null; // does not depend on R: summed once
/** Total curvature of the part inside the cylinder: −(area covered on the sphere), by quadrature; −12π for the whole surface. */
export function costaCurvature(R, n = 96) {
  const dens = (u, v) => { const { p, d } = weier(u, v), P2 = [6 * (p[0] * p[0] - p[1] * p[1]) - G2 / 2, 12 * p[0] * p[1]], q = d[0] * d[0] + d[1] * d[1]; return (4 * GAUSS * GAUSS * (P2[0] ** 2 + P2[1] ** 2)) / (q + GAUSS * GAUSS) ** 2; }; // 4|g′|²/(1 + |g|²)², free of poles
  if (WHOLE === null) { WHOLE = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) WHOLE += dens((i + 0.5) / n, (j + 0.5) / n) / (n * n); }
  const whole = WHOLE; let lost = 0; for (let c = 0; c < 3; c++) { const [a, b] = CELLS[c].at; costaRim(c, R, 48).forEach(({ q }, k) => { for (let i = 0; i < 12; i++) { const r = q * Math.sqrt((i + 0.5) / 12); lost += (dens(a + r * Math.cos((TAU * k) / 48), b + r * Math.sin((TAU * k) / 48)) * PI * q * q) / (48 * 12); } }); }
  return { whole: -whole, part: -(whole - lost) };
}
/** The level curve z = h: |(℘ − e₁)/(℘ + e₁)| = κ. For κ ≠ 1 one closed curve covers this circle twice; it is followed in w with Newton corrections. */
export function costaSlice(h, step = 0.02) {
  const kap = Math.exp((4 * h) / Math.sqrt(TAU)), out = [];
  if (h === 0) return null;
  const up = h > 0; let w = up ? [0, 0.5] : [0.5, 0], t = 0;
  // start on a symmetry line of the square, where ℘ is real: q = κ e^{it}, ℘ = e₁(1 + q)/(1 − q)
  const target = (a) => { const x = kap * Math.cos(a), y = kap * Math.sin(a), d = (1 - x) ** 2 + y * y; return [(E1 * (1 - x * x - y * y)) / d, (2 * E1 * y) / d]; };
  t = PI; const goal = target(PI)[0]; let lo = 0, hi = 0.5; // on the segment from the end to the centre (1 + i)/2 ℘ is real and monotone
  const on = (x) => (up ? [x, 0.5] : [0.5, x]); for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, [u, v] = on(m), p = weier(u, v).p[0]; if (up ? p < goal : p > goal) lo = m; else hi = m; } w = on((lo + hi) / 2);
  const end = PI + 2 * TAU; let guard = 0;
  while (t < end && guard++ < 6000) {
    out.push([...w, ...costa(w[0], w[1])]);
    const q = [kap * Math.cos(t), kap * Math.sin(t)], one = (1 - q[0]) ** 2 + q[1] ** 2, { d } = weier(w[0], w[1]), rate = (2 * E1 * kap) / one / Math.hypot(...d); // |dw/dt|
    const dist = Math.min(Math.hypot(w[0] - Math.round(w[0]), w[1] - Math.round(w[1])), 0.5), dt = Math.min(0.12, (step * Math.max(0.06, 2 * dist)) / rate, end - t); t += dt;
    const e = [2 * E1 * -q[1], 2 * E1 * q[0]], g = [(1 - q[0]) ** 2 - q[1] ** 2, -2 * (1 - q[0]) * q[1]], gg = g[0] * g[0] + g[1] * g[1], dp = [(e[0] * g[0] + e[1] * g[1]) / gg, (e[1] * g[0] - e[0] * g[1]) / gg], dd = d[0] * d[0] + d[1] * d[1];
    w = [w[0] + (dt * (dp[0] * d[0] + dp[1] * d[1])) / dd, w[1] + (dt * (dp[1] * d[0] - dp[0] * d[1])) / dd];
    const T = target(t); for (let i = 0; i < 4; i++) { const z = weier(w[0], w[1]), a = z.p[0] - T[0], b = z.p[1] - T[1], n = z.d[0] ** 2 + z.d[1] ** 2; w = [w[0] - (a * z.d[0] + b * z.d[1]) / n, w[1] - (b * z.d[0] - a * z.d[1]) / n]; }
  }
  out.push([...w, ...costa(w[0], w[1])]); return out;
}

/* ── Bernstein: minimal graphs over discs ── */
export const SHARP = (PI * PI) / 2;
/**
 * The minimal graph over the unit disc whose slope angle is β at every point of the rim, a saddle at the centre.
 * Write x + iy = h(ζ) + conj g(ζ) with g′ = −t²ζ²h′ and t = tan(β/2); then z = 2t Re ∫ ζh′ dζ makes the surface conformal and
 * minimal, and its Gauss map is tζ. The series h = Σ p_n ζ^(4n+1) is found by Newton's method
 * from |x + iy| = 1 on the rim. For steep rims it converges slowly, because of a singularity just outside ζ⁴ = 1; so the unknowns are
 * the coefficients of powers of s = (ζ⁴ + a)/(1 + aζ⁴), a < 0, which opens that corner up.
 */
export function rimGraph(beta, more = 1) {
  const t = Math.tan(beta / 2), a = -Math.max(0, 1 - 1.6 * (1 - t)), K = Math.round(40 * more), N = Math.round(more * Math.min(2600, 40 + 9 / (1 - t) ** 2)), q = Float64Array.from({ length: N }, (_, n) => (-t * t * (4 * n + 1)) / (4 * n + 3));
  const conv = []; for (let k = 0; k < K; k++) { const c = new Float64Array(N), b = conv[k - 1]; if (!k) c[0] = 1; else for (let n = 0; n < N; n++) c[n] = a * b[n] + (n ? b[n - 1] - a * c[n - 1] : 0); conv.push(c); }
  const X = [], Y = [], cx = new Float64Array(N), cy = new Float64Array(N);
  for (let i = 0; i < K; i++) {
    const g = (PI * (i + 0.5)) / K, f = Math.atan2((1 - a * a) * Math.sin(g), (1 + a * a) * Math.cos(g) - 2 * a) / 4; for (let n = 0; n < N; n++) { const e = (4 * n + 1) * f; cx[n] = Math.cos(e) + q[n] * Math.cos(e + 2 * f); cy[n] = Math.sin(e) - q[n] * Math.sin(e + 2 * f); }
    X.push(conv.map((c) => { let u = 0; for (let n = 0; n < N; n++) u += c[n] * cx[n]; return u; })); Y.push(conv.map((c) => { let u = 0; for (let n = 0; n < N; n++) u += c[n] * cy[n]; return u; }));
  }
  const c = new Float64Array(K); c[0] = 1; let size = 1, steps = 0;
  for (; steps < 40 && size > 1e-12; steps++) {
    const A = [], r = new Float64Array(K);
    for (let i = 0; i < K; i++) { let x = 0, y = 0; for (let k = 0; k < K; k++) { x += c[k] * X[i][k]; y += c[k] * Y[i][k]; } r[i] = 1 - x * x - y * y; A.push(Float64Array.from({ length: K }, (_, k) => 2 * (x * X[i][k] + y * Y[i][k]))); }
    for (let j = 0; j < K; j++) { let m = j; for (let i = j + 1; i < K; i++) if (Math.abs(A[i][j]) > Math.abs(A[m][j])) m = i; [A[j], A[m]] = [A[m], A[j]]; [r[j], r[m]] = [r[m], r[j]]; for (let i = j + 1; i < K; i++) { const f = A[i][j] / A[j][j]; for (let k = j; k < K; k++) A[i][k] -= f * A[j][k]; r[i] -= f * r[j]; } }
    size = 0; for (let i = K - 1; i >= 0; i--) { let v = r[i]; for (let j = i + 1; j < K; j++) v -= A[i][j] * r[j]; r[i] = v / A[i][i]; size = Math.max(size, Math.abs(r[i])); } for (let k = 0; k < K; k++) c[k] += r[k];
  }
  const p = new Float64Array(N); conv.forEach((s, k) => { for (let n = 0; n < N; n++) p[n] += c[k] * s[n]; });
  return { beta, t, p, q, size, steps, K: (-4 * t * t) / (p[0] * p[0]) };
}
/** The point over ζ = ρ e^{iφ}: [x, y, z]. The powers are built by multiplication. */
export function rimPoint(S, rho, phi) {
  const { p, q, t } = S, r4 = rho ** 4, ar = r4 * Math.cos(4 * phi), ai = r4 * Math.sin(4 * phi), c2 = rho * rho * Math.cos(2 * phi), s2 = rho * rho * Math.sin(2 * phi); let u = rho * Math.cos(phi), v = rho * Math.sin(phi), x = 0, y = 0, z = 0, size = rho; const zr = u, zi = v;
  for (let n = 0; n < p.length && size > 1e-15; n++, size *= r4) { const b = p[n], k = 4 * n + 1; x += b * (u + q[n] * (u * c2 - v * s2)); y += b * (v - q[n] * (u * s2 + v * c2)); z += ((2 * t * k * b) / (k + 1)) * (u * zr - v * zi); const w = u * ar - v * ai; v = u * ai + v * ar; u = w; }
  return [x, y, z];
}
/** Mesh [x, y, z, normal] over the unit disc; one eighth is computed, the rest follows by symmetry. Its rim points are evenly spaced in space. */
export function rimMesh(S, nr = 28, nt = 12) {
  const verts = [], tris = [], N = 8 * nt, eighth = Array.from({ length: nt + 1 }, (_, j) => { if (j === 0 || j === nt) return (PI * j) / (4 * nt); let lo = 0, hi = PI / 4; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, p = rimPoint(S, 1, m); if (Math.atan2(p[1], p[0]) < (PI * j) / (4 * nt)) lo = m; else hi = m; } return (lo + hi) / 2; });
  const phi = Array.from({ length: N }, (_, j) => { const w = j % (4 * nt), f = w > 2 * nt ? 4 * nt - w : w, q = f <= nt ? eighth[f] : PI / 2 - eighth[2 * nt - f]; return (w > 2 * nt ? PI - q : q) + (j >= 4 * nt ? PI : 0); });
  for (let i = 0; i <= nr; i++) {
    const rho = Math.sin((PI * i) / (2 * nr)), part = eighth.map((q) => rimPoint(S, rho, q));
    for (let j = 0; j < N; j++) {
      const w = j % (4 * nt), f = w > 2 * nt ? 4 * nt - w : w, [a, b, c] = part[f <= nt ? f : 2 * nt - f], [x, y, z] = f <= nt ? [a, b, c] : [b, a, -c], sign = j >= 4 * nt ? -1 : 1, g = S.t * rho, d = 1 + g * g;
      verts.push([sign * (w > 2 * nt ? -x : x), sign * y, z, (-2 * g * Math.cos(phi[j])) / d, (2 * g * Math.sin(phi[j])) / d, (1 - g * g) / d]);
    }
  }
  for (let i = 0; i < nr; i++) for (let j = 0; j < N; j++) { const p = i * N + j, r = i * N + ((j + 1) % N); if (i) tris.push([p, p + N, r + N], [p, r + N, r]); else tris.push([p, p + N, r + N]); }
  return { verts, tris };
}
/** Scherk's graph (c = 1) over a disc of radius a < π/2, in polar form: [x, y, z, normal, distance]. */
export function scherkCap(a, nr = 24, nt = 96) {
  const verts = [], tris = []; for (let i = 0; i <= nr; i++) for (let j = 0; j < nt; j++) { const r = (a * i) / nr, x = r * Math.cos((TAU * j) / nt), y = r * Math.sin((TAU * j) / nt), n = [-Math.tan(x), Math.tan(y), 1], l = Math.hypot(...n); verts.push([x, y, scherk(x, y), n[0] / l, n[1] / l, n[2] / l, r]); }
  for (let i = 0; i < nr; i++) for (let j = 0; j < nt; j++) { const p = i * nt + j, r = i * nt + ((j + 1) % nt); if (i) tris.push([p, p + nt, r + nt], [p, r + nt, r]); else tris.push([p, p + nt, r + nt]); }
  return { verts, tris };
}
/** Height over (x, 0), and minus the height over (0, x): the axis φ = 0 maps to itself. */
export function rimAxis(S, x) { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (rimPoint(S, m, 0)[0] < Math.abs(x)) lo = m; else hi = m; } return rimPoint(S, (lo + hi) / 2, 0)[2]; }
/** Share of the disc of radius R that the scaled Scherk square of half side π/(2c) covers. */
export function coverage(c, R) { const h = PI / (2 * c); if (h >= R) return 1; if (h * Math.SQRT2 <= R) return (4 * h * h) / (PI * R * R); const a = Math.acos(h / R); return 1 - (4 * (R * R * a - h * Math.sqrt(R * R - h * h))) / (PI * R * R); }

/* ── Cones |x| = |y| in R^k × R^k ── */
/** The minimal hypersurface through |y| = 1, |x| = 0 that is symmetric in x and in y: a curve in the quarter plane (|x|, |y|), RK4 in log-graded arc length.
 * State: |x|, |y|, direction, area ∫(|x||y|)^(k−1) ds. The area goes through the same steps, because for k = 3 the saving is only one part in ten thousand. */
export function leaf(k, far = 60, h = 0.004) {
  const f = ([p, q, a]) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, p < 1e-9 ? (k - 1) / (k * q) : (k - 1) * (c / q - s / p), (p * q) ** (k - 1)]; };
  const ahead = (z, d) => { const a = f(z), b = f(z.map((x, i) => x + (d / 2) * a[i])), c = f(z.map((x, i) => x + (d / 2) * b[i])), e = f(z.map((x, i) => x + d * c[i])); return z.map((x, i) => x + (d / 6) * (a[i] + 2 * b[i] + 2 * c[i] + e[i])); };
  let z = [0, 1, 0, 0], cross = null; const out = [z];
  while (Math.hypot(z[0], z[1]) < far) {
    const d = h * Math.max(0.5, Math.hypot(z[0], z[1])), y = ahead(z, d);
    if (!cross && z[1] - z[0] > 0 && y[1] - y[0] <= 0) { let lo = 0, hi = d; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2, u = ahead(z, m); if (u[1] > u[0]) lo = m; else hi = m; } const [p, q, , area] = ahead(z, hi), R = Math.hypot(p, q); cross = { p, q, R, index: out.length, ratio: (area / R ** (2 * k - 1)) / (2 ** (1 - k) / (2 * k - 1)) }; }
    z = y; out.push(z);
  }
  return { k, pts: out, cross };
}
/** Small deviations from the cone go like r^m with m² + (2k − 3)m + 2k − 2 = 0; a negative discriminant means endless crossing. */
export const coneDiscriminant = (k) => (2 * k - 3) ** 2 - 4 * (2 * k - 2);
/** How fast the distance from the cone dies away: like r^(−decay). For k ≥ 4 the larger root of the two rules far out. */
export const coneDecay = (k) => (2 * k - 3 - Math.sqrt(Math.max(0, coneDiscriminant(k)))) / 2;

/* ── z-buffer renderer: exact hidden parts and crossings, orthographic ── */
/** Pack vertices [x, y, z, nx, ny, nz, ...extras] and triangles into typed arrays. */
export function pack({ verts, tris }) { const w = verts[0].length, V = new Float64Array(verts.length * w), T = new Uint32Array(tris.length * 3); verts.forEach((p, i) => V.set(p, i * w)); tris.forEach((t, i) => T.set(t, i * 3)); return { V, T, w }; }
/**
 * Draw a packed mesh. view: {W, H, k (pixels per unit), yaw, pitch, center}. clip: [{slot, max}] keeps the points with V[slot] ≤ max.
 * base(A, B, C, l, m, n, front, out) sets the colour out[0..2]; l, m, n are the weights of the corners whose data start at V[A], V[B], V[C].
 * lines: [{slot, step, rgb, w, a}] draws the curves where V[slot] is a multiple of step, w pixels wide. Returns {depth, face} for later depth tests.
 */
export function raster(mesh, view, rgba, base, { clip = [], lines = [] } = {}, keep = {}) {
  const { V, T, w } = mesh, { W, H, k, yaw, pitch, center = [0, 0, 0] } = view, n = V.length / w, size = W * H;
  const X = keep.X?.length === n ? keep.X : (keep.X = new Float64Array(n)), Y = keep.Y?.length === n ? keep.Y : (keep.Y = new Float64Array(n)), Z = keep.Z?.length === n ? keep.Z : (keep.Z = new Float64Array(n));
  const depth = keep.depth?.length === size ? keep.depth.fill(1e9) : (keep.depth = new Float32Array(size).fill(1e9)), face = keep.face?.length === size ? keep.face.fill(-1) : (keep.face = new Int32Array(size).fill(-1));
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  for (let i = 0, o = 0; i < n; i++, o += w) { const x = V[o] - center[0], y = V[o + 1] - center[1], z = V[o + 2] - center[2], a = x * cy - y * sy, b = x * sy + y * cy; X[i] = W / 2 + k * a; Y[i] = H / 2 - k * (z * cp + b * sp); Z[i] = b * cp - z * sp; }
  for (let t = 0; t < T.length; t += 3) {
    const a = T[t], b = T[t + 1], c = T[t + 2], xa = X[a], ya = Y[a], xb = X[b], yb = Y[b], xc = X[c], yc = Y[c], D = (xb - xa) * (yc - ya) - (xc - xa) * (yb - ya); if (!(Math.abs(D) > 1e-9)) continue;
    let out = false; const tests = []; for (const { slot, max } of clip) { const p = V[a * w + slot], q = V[b * w + slot], r = V[c * w + slot]; if (Math.min(p, q, r) > max) out = true; else if (Math.max(p, q, r) > max) tests.push([p, q, r, max]); } if (out) continue;
    const y0 = Math.max(0, Math.ceil(Math.min(ya, yb, yc) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(ya, yb, yc) - 0.5)); 
    const dl = (yb - yc) / D, dm = (yc - ya) / D, dn = (ya - yb) / D;
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5; let lo = Infinity, hi = -Infinity;
      if ((ya <= py) !== (yb <= py)) { const q = xa + ((py - ya) * (xb - xa)) / (yb - ya); if (q < lo) lo = q; if (q > hi) hi = q; } if ((yb <= py) !== (yc <= py)) { const q = xb + ((py - yb) * (xc - xb)) / (yc - yb); if (q < lo) lo = q; if (q > hi) hi = q; } if ((yc <= py) !== (ya <= py)) { const q = xc + ((py - yc) * (xa - xc)) / (ya - yc); if (q < lo) lo = q; if (q > hi) hi = q; }
      const x0 = Math.max(0, Math.ceil(lo - 0.5)), x1 = Math.min(W - 1, Math.ceil(hi - 0.5) - 1); if (x0 > x1) continue;
      const px = x0 + 0.5; let l = ((xb - px) * (yc - py) - (xc - px) * (yb - py)) / D, m = ((xc - px) * (ya - py) - (xa - px) * (yc - py)) / D, q = 1 - l - m;
      for (let x = x0, i = y * W + x0; x <= x1; x++, i++, l += dl, m += dm, q += dn) { const z = l * Z[a] + m * Z[b] + q * Z[c]; if (z >= depth[i]) continue; let ok = true; for (const e of tests) if (l * e[0] + m * e[1] + q * e[2] > e[3]) { ok = false; break; } if (ok) { depth[i] = z; face[i] = t; } }
    }
  }
  const lx = -0.352, ly = 0.553, lz = -0.755, out = [0, 0, 0]; // light from the upper left, in front
  for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const t = face[i], o = i * 4; if (t < 0) { rgba[o + 3] = 0; continue; }
    const a = T[t], b = T[t + 1], c = T[t + 2], D = (X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]), px = x + 0.5, py = y + 0.5, l = ((X[b] - px) * (Y[c] - py) - (X[c] - px) * (Y[b] - py)) / D, m = ((X[c] - px) * (Y[a] - py) - (X[a] - px) * (Y[c] - py)) / D, q = 1 - l - m, A = a * w, B = b * w, C = c * w;
    const nx = l * V[A + 3] + m * V[B + 3] + q * V[C + 3], ny = l * V[A + 4] + m * V[B + 4] + q * V[C + 4], nz = l * V[A + 5] + m * V[B + 5] + q * V[C + 5], s = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1), u = (nx * cy - ny * sy) * s, r = (nx * sy + ny * cy) * s, v = nz * s * cp + r * sp, d = r * cp - nz * s * sp;
    // the side comes from the normal that the mesh carries
    const front = d < 0, g = front ? 1 : -1, dif = Math.max(0, g * (u * lx + v * ly + d * lz)), light = 0.62 + 0.44 * dif, shine = 46 * dif ** 20;
    base(A, B, C, l, m, q, front, out); let R = out[0] * light + shine, G = out[1] * light + shine, Q = out[2] * light + shine;
    for (const e of lines) {
      const f = l * V[A + e.slot] + m * V[B + e.slot] + q * V[C + e.slot], fa = V[A + e.slot], fb = V[B + e.slot], fc = V[C + e.slot], gx = (fa * (Y[b] - Y[c]) + fb * (Y[c] - Y[a]) + fc * (Y[a] - Y[b])) / D, gy = (fa * (X[c] - X[b]) + fb * (X[a] - X[c]) + fc * (X[b] - X[a])) / D, grad = Math.sqrt(gx * gx + gy * gy) || 1e-12, gap = e.step / grad;
      const off = Math.abs(f / e.step - Math.round(f / e.step)) * gap, cover = Math.min(1, Math.max(0, e.w / 2 + 0.5 - off)) * e.a * Math.min(1, Math.max(0, (gap - 2 * e.w) / (4 * e.w))); if (cover > 0) { R += (e.rgb[0] - R) * cover; G += (e.rgb[1] - G) * cover; Q += (e.rgb[2] - Q) * cover; }
    }
    rgba[o] = R; rgba[o + 1] = G; rgba[o + 2] = Q; rgba[o + 3] = 255;
  }
  return keep;
}
