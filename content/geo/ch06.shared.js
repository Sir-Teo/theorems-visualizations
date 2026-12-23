// GEO6: waves in rotating, stratified fluids. SI units inside; x east, y north, z up.
export const OMEGA = 7.292115e-5, EARTH = 6.371e6, G = 9.81, TAU = 2 * Math.PI, RAD = Math.PI / 180;
export const M2 = TAU / (12.4206012 * 3600); // lunar semidiurnal frequency, rad/s
export const coriolis = (lat) => 2 * OMEGA * Math.sin(lat * RAD);
export const beta = (lat) => (2 * OMEGA * Math.cos(lat * RAD)) / EARTH;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* Complex numbers as [re, im]. */
export const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const csub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
export const cexp = (a) => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
export const csqrt = (a) => { const r = Math.hypot(...a), x = Math.sqrt((r + Math.abs(a[0])) / 2); if (!x) return [0, 0]; const y = a[1] / (2 * x); return a[0] >= 0 ? [x, y] : [Math.abs(y), a[1] < 0 ? -x : x]; };
const scale = (a, s) => [a[0] * s, a[1] * s];

/* ── 6.1 Poincaré waves: u_t − f v = −g η_x, v_t + f u = 0, η_t + H u_x = 0 (wavevector along x) ── */
export function poincare({ f, c, k }) {
  const w = Math.hypot(f, c * k);
  return { w, phase: w / k, group: (c * c * k) / w, axis: Math.abs(f) / w, energy: (w * w + f * f) / (c * c * k * k) }; // energy = kinetic / potential
}
// Surface amplitude a, depth H: exact progressive wave.
export function poincareField({ f, c, k, H, a }, x, t) {
  const w = Math.hypot(f, c * k), p = k * x - w * t, U = (a * w) / (H * k);
  return { eta: a * Math.cos(p), u: U * Math.cos(p), v: ((U * f) / w) * Math.sin(p), X: (-U / w) * Math.sin(p), Y: ((U * f) / (w * w)) * Math.cos(p) };
}
// Release a resting hump η₀ = Σ aₙ cos(kₙx): each cosine keeps a balanced part f²/ω² and radiates the rest.
// Lengths in deformation radii, time in 1/|f|, η in units of the initial height.
export function humpModes(width, L, N = 160) {
  return Array.from({ length: N + 1 }, (_, n) => { const k = (n * Math.PI) / L; return { k, a: ((n ? 2 : 1) * width * Math.sqrt(Math.PI) * Math.exp(-((k * width) ** 2) / 4)) / (2 * L), w: Math.hypot(1, k) }; });
}
// Height of the hump on a grid of 0 ≤ x ≤ X (nx + 1 points) by 0 ≤ t ≤ T (nt + 1 rows).
export function humpTable(modes, X, nx, T, nt, spin = 1) {
  const waves = modes.map(({ k, a, w }) => { const rest = spin ? 1 / (w * w) : 0; return { rest: a * rest, wave: a * (1 - rest), w: spin ? w : k, c: Float64Array.from({ length: nx + 1 }, (_, i) => Math.cos((k * i * X) / nx)) }; });
  return Array.from({ length: nt + 1 }, (_, j) => { const row = new Float64Array(nx + 1), t = (j * T) / nt; for (const { rest, wave, w, c } of waves) { const q = rest + wave * Math.cos(w * t); for (let i = 0; i <= nx; i++) row[i] += q * c[i]; } return row; });
}
export function hump(modes, x, t, spin = 1) {
  let eta = 0, u = 0, v = 0, rest = 0;
  for (const { k, a, w } of modes) {
    const W = spin ? w : k, s = W ? Math.sin(W * t) / W : t, balanced = spin ? 1 / (w * w) : 0, wave = 1 - balanced;
    eta += a * Math.cos(k * x) * (balanced + wave * Math.cos(W * t)); rest += a * balanced * Math.cos(k * x);
    u += a * k * Math.sin(k * x) * s;
    if (spin) v += -(spin * a * k * Math.sin(k * x) * (1 - Math.cos(W * t))) / (W * W);
  }
  return { eta, u, v, rest };
}

/* ── 6.2 Kelvin waves ── */
// Straight coast at y = 0 with ocean on y > 0. The bump G travels toward sign(f)·x, and −fv = 0 selects the trapped root.
export function coastalKelvin({ f, c, dir }, shape, x, y, t) {
  const growth = -(f * dir * y) / c; // geostrophic balance across the shore: f u = −g η_y with u = dir (g/c) η
  return shape(x - dir * c * t) * Math.exp(growth);
}
export const equatorialKelvin = ({ c, dir }, shape, x, y, t) => shape(x - dir * c * t) * Math.exp((-dir * beta(0) * y * y) / (2 * c));
// Equatorial waves: ω³ − (k² + 2n + 1)ω − k = 0 in units √(βc), √(β/c); roots ascending.
export function matsuno(n, k) {
  if (n === 0) { const r = Math.sqrt(k * k / 4 + 1); return { mixed: k / 2 + r }; }
  const p = k * k + 2 * n + 1, m = 2 * Math.sqrt(p / 3), a = Math.acos(clamp((3 * k) / (p * m), -1, 1)) / 3;
  const roots = [0, 1, 2].map((j) => m * Math.cos(a - (TAU * j) / 3)).sort((x, y) => x - y);
  return { gravity: roots[2], rossby: roots[1], westGravity: roots[0] };
}
// Structure of one equatorial mode: v = V cosθ, (u, p) = (U, P) sinθ, θ = kx − ωt; lengths √(c/β), times 1/√(βc).
export function equatorialMode(kind, k) {
  if (kind === 'Kelvin') return { w: k, V: () => 0, U: (y) => Math.exp((-y * y) / 2), P: (y) => Math.exp((-y * y) / 2) };
  const n = kind === 'mixed' ? 0 : 1, w = n ? matsuno(1, k)[kind] : matsuno(0, k).mixed, e = (y) => Math.exp((-y * y) / 2), V = (y) => (n ? 2 * y : 1) * e(y), dV = (y) => (n ? 2 - 2 * y * y : -y) * e(y);
  const P = (y) => (k * y * V(y) - w * dV(y)) / (k * k - w * w), U = (y) => (w * y * V(y) - k * dV(y)) / (k * k - w * w);
  return { w, V, U, P };
}
// Pacific medians (150°E–110°W; 150°E–90°W for the equator) of the first-baroclinic gravity-wave speed c (m/s) from the Oregon State atlas grid (Chelton et al., 1998).
export const ATLAS = { lat: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50], c: [2.81, 2.73, 2.96, 3.03, 3.05, 3.07, 2.87, 2.63, 2.37, 2.15], equator: 2.74 };
export function atlasSpeed(lat) {
  const { lat: L, c } = ATLAS, x = clamp(Math.abs(lat), L[0], L.at(-1)), i = Math.min(L.length - 2, Math.floor((x - L[0]) / 5)), q = (x - L[i]) / 5;
  return c[i] * (1 - q) + c[i + 1] * q;
}

/* ── 6.3 and 6.4 Rossby waves; F = 1/L_d² (0 for the barotropic, rigid-lid case) ── */
export function rossby({ b, k, l = 0, F = 0, U = 0 }) {
  const K = k * k + l * l + F, w = U * k - (b * k) / K;
  return { w, phase: U - b / K, groupX: U + (b * (k * k - l * l - F)) / (K * K), groupY: (2 * b * k * l) / (K * K), K };
}
// Zonal wavenumbers (|k|, eastward-positive frame, ω > 0 needs k < 0) that share one frequency: long and short root.
export function rossbyRoots({ b, w, l = 0, F = 0 }) {
  const d = (b / (2 * w)) ** 2 - l * l - F;
  return d < 0 ? null : { long: -b / (2 * w) + Math.sqrt(d), short: -b / (2 * w) - Math.sqrt(d) };
}
// Packet in units of L_d and 1/(βL_d): ω = κ/(κ²+1) with κ = −k > 0. Gaussian spectrum, exact superposition.
export function rossbyPacket(kappa, spread, n = 81) {
  const out = []; let sum = 0;
  for (let j = 0; j < n; j++) { const q = kappa + spread * 4 * ((2 * j) / (n - 1) - 1); if (q <= 0) continue; const a = Math.exp(-(((q - kappa) / spread) ** 2) / 2); out.push({ k: -q, w: q / (q * q + 1), a }); sum += a; }
  return out.map((m) => ({ ...m, a: m.a / sum }));
}
// Long-wave packet meeting a western wall at x = 0, ψ(0,t) = 0. Each frequency returns as the short root k' = 1/k.
export function wallPacket(kappa, spread, x0, n = 151) {
  return rossbyPacket(kappa, spread, n).filter((m) => -m.k < 0.98).map((m) => ({ ...m, k2: 1 / m.k, x0 }));
}
export function packetField(modes, x, t, x0 = 0) {
  let re = 0, im = 0;
  for (const m of modes) { const p = m.k * (x - x0) - m.w * t; re += m.a * Math.cos(p); im += m.a * Math.sin(p); }
  return [re, im];
}
// Σ a cos(kx + s − ωt) along a fixed row of points, fast: cos and sin of kx + s are tabulated once per wave.
export function rows(waves, x0, x1, nx) {
  const n = waves.length, C = new Float64Array(n * nx), S = new Float64Array(n * nx), dx = (x1 - x0) / (nx - 1);
  waves.forEach(({ k, s = 0 }, m) => { for (let i = 0; i < nx; i++) { const p = k * (x0 + i * dx) + s; C[m * nx + i] = Math.cos(p); S[m * nx + i] = Math.sin(p); } });
  return (t, both = false) => {
    const re = new Float64Array(nx), im = both ? new Float64Array(nx) : null;
    for (let m = 0; m < n; m++) { const { a, w } = waves[m], c = a * Math.cos(w * t), z = a * Math.sin(w * t), o = m * nx; for (let i = 0; i < nx; i++) re[i] += c * C[o + i] + z * S[o + i]; if (both) for (let i = 0; i < nx; i++) im[i] += c * S[o + i] - z * C[o + i]; }
    return { re, im };
  };
}
export const wallWaves = (modes) => modes.flatMap((m) => { const s = -m.k * m.x0; return [{ a: m.a, k: m.k, w: m.w, s }, { a: -m.a, k: m.k2, w: m.w, s }]; });
export function wallField(modes, x, t) {
  if (x < 0) return { inc: [0, 0], ref: [0, 0], psi: 0 };
  let ar = 0, ai = 0, br = 0, bi = 0;
  for (const m of modes) { const s = -m.k * m.x0 - m.w * t, p = m.k * x + s, q = m.k2 * x + s; ar += m.a * Math.cos(p); ai += m.a * Math.sin(p); br -= m.a * Math.cos(q); bi -= m.a * Math.sin(q); }
  return { inc: [ar, ai], ref: [br, bi], psi: ar + br };
}

/* ── 6.5 Internal gravity waves ── */
export const beamAngle = (w, N, f = 0) => (w <= Math.abs(f) || w >= N ? null : Math.atan(Math.sqrt((w * w - f * f) / (N * N - w * w)))); // to the horizontal
// J₁ by its integral representation (midpoint rule, spectrally accurate for these arguments).
export function besselJ1(x) { let s = 0; const n = 24 + Math.ceil(Math.abs(x)); for (let j = 0; j < n; j++) { const q = ((j + 0.5) * Math.PI) / n; s += Math.cos(q - x * Math.sin(q)); } return s / n; }
// Hurley–Keady beam: P(Λ, s) = ∫₀^∞ J₁(K) exp(−ΛK³ + isK) dK, s = cross-beam distance / R, Λ = λ·(distance along beam)/R.
let bessel = null;
export function beamProfile(L, s) {
  const dK = 0.02, n = 4000; if (!bessel) bessel = Float64Array.from({ length: n + 1 }, (_, j) => besselJ1(j * dK));
  const top = Math.min(n, 2 * Math.ceil((Math.cbrt(30 / L)) / dK / 2)); let re = 0, im = 0;
  for (let j = 0; j <= top; j++) { const K = j * dK, q = (j === 0 || j === top ? 1 : j % 2 ? 4 : 2) * bessel[j] * Math.exp(-L * K * K * K); re += q * Math.cos(s * K); im += q * Math.sin(s * K); }
  return [(re * dK) / 3, (im * dK) / 3];
}
// Far from the cylinder J₁(K) → K/2 and the profile becomes the Thomas–Stevenson similarity beam.
export const farCentre = (L) => 0.2256863 * L ** (-2 / 3); // Γ(2/3)/6 = 0.225686…
// Table of P for 10⁻⁴ ≤ Λ ≤ hi and |s| < S.
export function beamTable(lo = 1e-4, hi = 1, nL = 36, nS = 241, S = 6) {
  const re = [], im = [], a = Math.log(lo), d = (Math.log(hi) - a) / (nL - 1);
  for (let i = 0; i < nL; i++) { const L = Math.exp(a + i * d); for (let j = 0; j < nS; j++) { const p = beamProfile(L, -S + (2 * S * j) / (nS - 1)); re.push(p[0]); im.push(p[1]); } }
  return (L, s) => {
    if (L > hi) { const q = Math.cbrt(hi / L), [x, y] = read(hi, s * q); return [x * q * q, y * q * q]; } return read(L, s); // beyond the table: the similarity beam
  };
  function read(L, s) {
    if (Math.abs(s) >= S) return [0, 0];
    const u = clamp((Math.log(L) - a) / d, 0, nL - 1.001), i = Math.floor(u), p = u - i, w = ((s + S) * (nS - 1)) / (2 * S), j = Math.min(nS - 2, Math.floor(w)), q = w - j, A = i * nS + j;
    const mix = (T) => (1 - p) * ((1 - q) * T[A] + q * T[A + 1]) + p * ((1 - q) * T[A + nS] + q * T[A + nS + 1]); return [mix(re), mix(im)];
  }
}
// The four beams of a cylinder at (0,0) shaken vertically at unit speed Re[e^{−iωt}]. angle: beam to horizontal.
// For λ → 0 their sum satisfies no flow through the cylinder exactly; each beam has speed amplitude ½|P|, phase ±i e^{−iθ}.
export function crossBeams(angle) {
  const C = Math.cos(angle), S = Math.sin(angle);
  return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => ({ s: [sx * C, sz * S], n: [sx * S, -sz * C], drive: [(sz * S) / 2, (sz * C) / 2] })); // n = phase direction; drive = sz·½i e^{−iθ}
}
// Velocity (u, w) amplitude, complex, at (x, z) in cylinder radii; the real field is Re[(·)e^{−iωt}].
export function crossField(table, beams, lambda, x, z) {
  let ur = 0, ui = 0, wr = 0, wi = 0;
  for (const b of beams) { const s = x * b.s[0] + z * b.s[1]; if (s <= 0) continue; const [p, q] = cmul(b.drive, table(Math.max(1e-4, lambda * s), x * b.n[0] + z * b.n[1])); ur += b.s[0] * p; ui += b.s[0] * q; wr += b.s[1] * p; wi += b.s[1] * q; }
  return { u: [ur, ui], w: [wr, wi] };
}
// Above N the wave equation turns elliptic. Small-body (dipole) far field: ψ ∝ X/(X²+z²), X = x/√(1−N²/ω²).
export function evanescent(ratio, x, z) { const g = Math.sqrt(1 - 1 / (ratio * ratio)), X = x / g, d = X * X + z * z; return { u: (2 * X * z) / (d * d), w: (z * z - X * X) / (d * d) / g }; }
// M2 internal-tide ray through N(z) = N₀ e^{z/b} + N₁ over a flat bottom, reflecting at top and bottom.
export const oceanN = (z, N0 = 0.006, b = 700, N1 = 0.0006) => N0 * Math.exp(z / b) + N1;
export function tideRay(lat, { depth = 4000, w = M2, x0 = 0, z0 = -4000, up = 1, length = 400e3, dx = 200, N = oceanN } = {}) {
  const f = coriolis(lat), pts = [[x0, z0]]; let z = z0, s = up; if (w <= Math.abs(f)) return pts;
  const slope = (q) => { const n = N(q); return n <= w ? Infinity : Math.sqrt((w * w - f * f) / (n * n - w * w)); };
  for (let x = x0; x < x0 + length;) { const a = slope(z), m = clamp(z + (s * a * dx) / 2, -depth, 0), h = slope(m); if (!Number.isFinite(h)) break; z += s * h * dx; x += dx; if (z > 0) { z = -z; s = -1; } else if (z < -depth) { z = -2 * depth - z; s = 1; } pts.push([x, z]); }
  return pts;
}

/* ── 6.6 Tides in a rotating gulf: closed end at x = 0, walls y = 0 and y = W, open sea far along x ── */
// Linear friction r: σ = ω + ir. −iσu − fv = −gη_x, −iσv + fu = −gη_y, −iωη + H(u_x + v_y) = 0, all × e^{−iωt}.
export function gulfTide({ lat, H, W, r = 0, w = M2, modes = 14 }) {
  const f = coriolis(lat), c2 = G * H, sig = [w, r], c = Math.sqrt(c2);
  const k = csqrt(scale(sig, w / c2)), off = cdiv(scale(k, f), sig); // Kelvin: k² = ωσ/c²; cross-shore rate fk/σ
  const S = csub(cmul(sig, sig), [f * f, 0]), q2 = scale(cmul(cdiv([w, 0], sig), S), 1 / c2);
  // Incoming wave travels toward −x and hugs its right-hand coast in the north (y = W), left-hand in the south (y = 0). Each wave is 1 high at its own coast.
  const kelvin = (dir) => ({ eta: (x, y) => cexp(cadd(cmul([0, dir], scale(k, x)), scale(off, -dir * (y - (dir > 0 === f >= 0 ? 0 : W))))), u0: scale(cdiv(k, sig), dir * G) });
  const inc = kelvin(-1), ref = kelvin(1);
  // Channel Poincaré modes with v = sin(nπy/W)·e^{−sₙx}: η and u follow from the momentum and mass equations.
  const P = Array.from({ length: modes }, (_, i) => { const n = i + 1, m = (n * Math.PI) / W, s = decaying(csqrt(csub([m * m, 0], q2))); return modeOf({ m, s, sig, f, w, H }); });
  const M = modes + 1, A = [], B = [];
  for (let i = 0; i < M; i++) { const y = ((i + 0.5) * W) / M; A.push([cmul(ref.u0, ref.eta(0, y)), ...P.map((p) => p.u(0, y))]); B.push(scale(cmul(inc.u0, inc.eta(0, y)), -1)); }
  const X = csolve(A, B), R = X[0];
  const sum = (key, x, y) => { let z = key === 'v' ? [0, 0] : cadd(key === 'eta' ? inc.eta(x, y) : cmul(inc.u0, inc.eta(x, y)), cmul(R, key === 'eta' ? ref.eta(x, y) : cmul(ref.u0, ref.eta(x, y)))); P.forEach((p, i) => { z = cadd(z, cmul(X[i + 1], p[key](x, y))); }); return z; };
  return { f, c, k, off, R, radius: c / Math.abs(f), trapped: P[0].s[0] > Math.abs(P[0].s[1]), eta: (x, y) => sum('eta', x, y), u: (x, y) => sum('u', x, y), v: (x, y) => sum('v', x, y), kelvinOnly: (x, y) => cadd(inc.eta(x, y), cmul(R, ref.eta(x, y))) };
}
const decaying = (s) => (s[0] < 1e-15 * Math.abs(s[1]) && s[1] > 0 ? [0, -s[1]] : s); // a wide lossless gulf: pick the wave leaving the head
function modeOf({ m, s, sig, f, w, H }) {
  // u = (a cos my + b sin my)e^{−sx}, η = (p cos my + q sin my)e^{−sx}, v = sin(my)e^{−sx}.
  // y-momentum: −iσ sin + f u = −g η_y;  x-momentum: −iσu − f sin = g s η;  mass: −iωη + H(−s u + m cos) = 0.
  const gs = scale(s, G), is = cmul([0, 1], sig), iw = [0, w];
  // From x-momentum and mass: cos terms: −iσa = g s p, iωp = H(−s a + m); sin terms: −iσb − f = g s q, iωq = −H s b.
  const det = cadd(cdiv(cmul(gs, scale(s, H)), iw), scale(is, -1)); // (−iσ + g s² H/(iω))
  const a = cdiv(cdiv(scale(gs, H * m), iw), det), p = cdiv(cadd(scale(cmul(s, a), -H), [H * m, 0]), iw);
  const b = cdiv([f, 0], det), q = cdiv(scale(cmul(s, b), -H), iw);
  const e = (x) => cexp(scale(s, -x)), mix = (A, B, x, y) => cmul(cadd(scale(A, Math.cos(m * y)), scale(B, Math.sin(m * y))), e(x));
  return { s, u: (x, y) => mix(a, b, x, y), eta: (x, y) => mix(p, q, x, y), v: (x, y) => scale(e(x), Math.sin(m * y)) };
}
export function csolve(A, B) {
  const n = B.length, M = A.map((r, i) => [...r.map((z) => [...z]), [...B[i]]]);
  for (let j = 0; j < n; j++) {
    let p = j; for (let i = j + 1; i < n; i++) if (Math.hypot(...M[i][j]) > Math.hypot(...M[p][j])) p = i; [M[j], M[p]] = [M[p], M[j]];
    for (let i = j + 1; i < n; i++) { const q = cdiv(M[i][j], M[j][j]); for (let c = j; c <= n; c++) M[i][c] = csub(M[i][c], cmul(q, M[j][c])); }
  }
  const X = Array(n); for (let i = n - 1; i >= 0; i--) { let z = M[i][n]; for (let c = i + 1; c < n; c++) z = csub(z, cmul(M[i][c], X[c])); X[i] = cdiv(z, M[i][i]); } return X;
}
export const lag = (z) => ((Math.atan2(z[1], z[0]) % TAU) + TAU) % TAU; // η = Re[z e^{−iωt}] = |z| cos(ωt − lag)
// Points where both parts of a complex field vanish: bilinear zero crossings on a grid, refined by Newton steps.
export function zeros(F, [x0, x1], [y0, y1], nx = 80, ny = 30) {
  const dx = (x1 - x0) / nx, dy = (y1 - y0) / ny, grid = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => F(x0 + i * dx, y0 + j * dy))), out = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const q = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]]; let turn = 0;
    for (let m = 0; m < 4; m++) { const z = cmul(q[(m + 1) % 4], [q[m][0], -q[m][1]]); turn += Math.atan2(z[1], z[0]); }
    const winding = Math.round(turn / TAU); if (!winding) continue;
    let x = x0 + (i + 0.5) * dx, y = y0 + (j + 0.5) * dy;
    for (let it = 0; it < 12; it++) { const z = F(x, y), h = dx * 1e-3, a = scale(csub(F(x + h, y), z), 1 / h), b = scale(csub(F(x, y + h), z), 1 / h), D = a[0] * b[1] - a[1] * b[0]; if (!D) break; x -= clamp((z[0] * b[1] - z[1] * b[0]) / D, -dx, dx); y -= clamp((a[0] * z[1] - a[1] * z[0]) / D, -dy, dy); }
    out.push({ x, y, sense: winding }); // +1: lag increases counterclockwise
  }
  return out;
}

/* ── 6.7 Tsunamis ── */
export const longWave = (H) => Math.sqrt(G * H);
export const trueWave = (H, k) => { const T = Math.tanh(k * H), w = Math.sqrt(G * k * T); return { phase: w / k, group: (w / (2 * k)) * (1 + (2 * k * H) / Math.sinh(2 * k * H)) }; };
export const green = (H0, H1) => (H0 / H1) ** 0.25;
export const step = (H0, H1) => { const a = Math.sqrt(H0), b = Math.sqrt(H1); return { through: (2 * a) / (a + b), back: (a - b) / (a + b) }; };
// Depth of a shelf: deep H0 for x < 0, shelf H1 for x > W, smooth cosine slope between.
export const shelf = (x, { H0, H1, W }) => (x <= 0 ? H0 : x >= W ? H1 : H1 + ((H0 - H1) * (1 + Math.cos((Math.PI * x) / W))) / 2);
// Linear long waves η_t + (Hu)_x = 0, u_t + gη_x = 0 on a staggered grid; radiation ends; stores snapshots every `every` s.
export function shoal({ H0, H1, W, length }, { x0 = -900e3, x1 = 500e3, dx = 2e3, T = 7200, every = 60 } = {}) {
  const n = Math.round((x1 - x0) / dx), c0 = longWave(H0), dt = every / Math.ceil((every * c0) / (0.9 * dx)), xs = Float64Array.from({ length: n }, (_, i) => x0 + (i + 0.5) * dx);
  const e = xs.map((x) => { const s = (x + 2.2 * length) / (length / 2); return Math.abs(s) < 1 ? Math.cos((Math.PI * s) / 2) ** 2 : 0; });
  const h = Float64Array.from({ length: n + 1 }, (_, i) => shelf(x0 + i * dx, { H0, H1, W })), u = new Float64Array(n + 1);
  // A purely incoming pulse: u = η√(g/H) half a step earlier, i.e. sampled at x + c dt/2.
  const pulse = (x) => { const s = (x + 2.2 * length) / (length / 2); return Math.abs(s) < 1 ? Math.cos((Math.PI * s) / 2) ** 2 : 0; };
  for (let i = 0; i <= n; i++) u[i] = pulse(x0 + i * dx + (c0 * dt) / 2) * Math.sqrt(G / H0);
  const env = Float64Array.from(e), frames = [Float64Array.from(e)], steps = Math.round(every / dt), total = Math.round(T / every);
  for (let q = 0; q < total; q++) {
    for (let s = 0; s < steps; s++) {
      for (let i = 1; i < n; i++) u[i] -= ((G * dt) / dx) * (e[i] - e[i - 1]);
      u[0] = -e[0] * Math.sqrt(G / h[0]); u[n] = e[n - 1] * Math.sqrt(G / h[n]);
      for (let i = 0; i < n; i++) { e[i] -= (dt / dx) * (h[i + 1] * u[i + 1] - h[i] * u[i]); if (e[i] > env[i]) env[i] = e[i]; }
    }
    frames.push(Float64Array.from(e));
  }
  return { xs, frames, env, every, dt };
}
// Ray tracing in depth H(x, y) (km → m): shoreward direction +y. dx/ds = p/|p|, dp/ds = ∇(1/c).
export function refract(depth, x0, y0, { ds = 1, steps = 600, stop = 10 } = {}) {
  const slow = (x, y) => 1 / longWave(Math.max(stop / 2, depth(x, y))), grad = (x, y) => [(slow(x + 0.1, y) - slow(x - 0.1, y)) / 0.2, (slow(x, y + 0.1) - slow(x, y - 0.1)) / 0.2];
  const rate = ([x, y, p, q]) => { const m = Math.hypot(p, q), g = grad(x, y); return [p / m, q / m, g[0], g[1], slow(x, y) * 1000]; };
  let z = [x0, y0, 0, slow(x0, y0), 0]; const out = [[x0, y0, 0]], add = (a, b, h) => a.map((q, i) => q + h * b[i]);
  for (let i = 0; i < steps && depth(z[0], z[1]) > stop; i++) { const a = rate(z), b = rate(add(z, a, ds / 2)), c = rate(add(z, b, ds / 2)), d = rate(add(z, c, ds)); z = z.map((q, j) => q + (ds * (a[j] + 2 * b[j] + 2 * c[j] + d[j])) / 6); out.push([z[0], z[1], z[4]]); }
  return out;
}
// A coast at y = 100 km with a submarine ridge running out from a headland at x = 0 (amount > 0) or a canyon (amount < 0).
export const headland = (amount) => (x, y) => Math.max(0, 35 * (100 - y) * Math.exp(-amount * Math.exp(-((x / 25) ** 2))));
