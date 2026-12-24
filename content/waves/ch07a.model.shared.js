// Models for Waves 7.1 to 7.4: scalar, one frequency, time factor exp(-i omega t). Lengths in wavelengths unless a unit is named.
export const TAU = 2 * Math.PI, DEG = Math.PI / 180;
export const abs2 = (z) => z[0] * z[0] + z[1] * z[1], abs = (z) => Math.hypot(z[0], z[1]);
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

/* ── 7.1 line sources in the plane: U = exp(-i pi/4) Σ K exp(ikr)/√r · pitch ── */
export const lean = (c) => (1 + c) / 2;
/** Middles of n equal pieces of an opening of width w. */
export const sources = (n, w) => Array.from({ length: n }, (_, j) => ((j + 0.5) / n - 0.5) * w);
/** Contributions of all wavelets at the point z in front of the line, x to the side. */
export function arrows(xs, pitch, x, z) {
  return xs.map((s) => { const r = Math.hypot(z, x - s), a = (pitch * lean(z / r)) / Math.sqrt(r), p = TAU * r - Math.PI / 4; return [a * Math.cos(p), a * Math.sin(p)]; });
}
/** The sum. phases = false adds the lengths instead (all arrows turned the same way). */
export function lineSum(xs, pitch, x, z, phases = true) {
  let re = 0, im = 0, len = 0;
  for (const s of xs) { const r = Math.hypot(z, x - s), a = (pitch * lean(z / r)) / Math.sqrt(r), p = TAU * r - Math.PI / 4; len += a; if (phases) { re += a * Math.cos(p); im += a * Math.sin(p); } }
  return phases ? [re, im, len] : [len, 0, len];
}
const STEP = 512, tables = {}; // cos and sin of 2πr − π/4 per 1/512 wavelength, period 1
const turn = () => (tables.c ??= Float32Array.from({ length: STEP }, (_, i) => Math.cos((TAU * i) / STEP - Math.PI / 4)), tables.s ??= Float32Array.from({ length: STEP }, (_, i) => Math.sin((TAU * i) / STEP - Math.PI / 4)), tables);
/** Field on a grid z0..z1 (nz+1 points) by 0..x1 (nx+1 points); symmetric in x because the sources are. */
export function lineMap(xs, pitch, z0, z1, x1, per, phases = true) {
  const { c, s } = turn(), nz = Math.round((z1 - z0) * per), nx = Math.round(x1 * per), re = new Float32Array((nz + 1) * (nx + 1)), im = new Float32Array(re.length), n = xs.length;
  for (let i = 0; i <= nz; i++) { const z = z0 + i / per, zz = z * z; for (let j = 0; j <= nx; j++) { const x = j / per; let a = 0, b = 0; for (let q = 0; q < n; q++) { const d = x - xs[q], r = Math.sqrt(zz + d * d), h = (0.5 + (0.5 * z) / r) / Math.sqrt(r); if (phases) { const t = ((r - Math.floor(r)) * STEP + 0.5) & (STEP - 1); a += h * c[t]; b += h * s[t]; } else a += h; } const k = i * (nx + 1) + j; re[k] = a * pitch; im[k] = b * pitch; } }
  const at = (F, z, x) => { const u = Math.max(0, Math.min(nz - 1e-6, (z - z0) * per)), y = Math.min(nx - 1e-6, Math.abs(x) * per), i = Math.floor(u), j = Math.floor(y), f = u - i, g = y - j, k = i * (nx + 1) + j; return (1 - f) * ((1 - g) * F[k] + g * F[k + 1]) + f * ((1 - g) * F[k + nx + 1] + g * F[k + nx + 2]); };
  return { re: (z, x) => at(re, z, x), im: (z, x) => at(im, z, x) };
}
/* Opening of whole width w with four sources per wavelength. All distances x − s are multiples of 1/16, so one table of wavelets serves every width and running sums give the field. */
const PER = 16, Z0 = 1, Z1 = 30, X1 = 12; export const WINDOW = { z0: Z0, z1: Z1, x1: X1 };
let running; const NZ = (Z1 - Z0) * PER, ND = (X1 + 9) * PER; // d from −ND to ND
function wavelets2d() {
  if (running) return running; const W = 2 * ND + 1, size = (NZ + 1) * W, t = { W, c: new Float64Array(size), s: new Float64Array(size), l: new Float64Array(size) };
  for (let i = 0; i <= NZ; i++) { const z = Z0 + i / PER, C = new Float64Array(ND + 1), S = new Float64Array(ND + 1), L = new Float64Array(ND + 1); for (let d = 0; d <= ND; d++) { const r = Math.hypot(z, d / PER), a = (0.25 * lean(z / r)) / Math.sqrt(r), p = TAU * r - Math.PI / 4; L[d] = a; C[d] = a * Math.cos(p); S[d] = a * Math.sin(p); }
    for (let d = 0; d < W; d++) { const k = i * W + d, m = Math.abs(d - ND), q = d >= 4; t.c[k] = C[m] + (q ? t.c[k - 4] : 0); t.s[k] = S[m] + (q ? t.s[k - 4] : 0); t.l[k] = L[m] + (q ? t.l[k - 4] : 0); } }
  return (running = t);
}
export function openingMap(w, phases = true) {
  const t = wavelets2d(), nx = X1 * PER, n = 4 * w, re = new Float32Array((NZ + 1) * (nx + 1)), im = new Float32Array(re.length), first = (0.5 / 4 - w / 2) * PER;
  for (let i = 0; i <= NZ; i++) for (let j = 0; j <= nx; j++) { const hi = i * t.W + ND + j - first, lo = hi - 4 * n, k = i * (nx + 1) + j; if (phases) { re[k] = t.c[hi] - t.c[lo]; im[k] = t.s[hi] - t.s[lo]; } else re[k] = t.l[hi] - t.l[lo]; }
  const at = (F, z, x) => { const u = Math.max(0, Math.min(NZ - 1e-6, (z - Z0) * PER)), y = Math.min(nx - 1e-6, Math.abs(x) * PER), i = Math.floor(u), j = Math.floor(y), f = u - i, g = y - j, k = i * (nx + 1) + j; return (1 - f) * ((1 - g) * F[k] + g * F[k + 1]) + f * ((1 - g) * F[k + nx + 1] + g * F[k + nx + 2]); };
  return { re: (z, x) => at(re, z, x), im: (z, x) => at(im, z, x) };
}
/** Brightness in the direction with sine q, very far away, in units of the straight-on value of a filled opening. */
export function farRow(n, w, q) { const p = w / n, K = lean(Math.sqrt(Math.max(0, 1 - q * q))); const t = Math.PI * p * q, d = Math.sin(t); const s = Math.abs(d) < 1e-9 ? 1 : Math.sin(n * t) / (n * d); return s * s * K * K; }
export function farFull(w, q) { const K = lean(Math.sqrt(Math.max(0, 1 - q * q))), t = Math.PI * w * q, s = Math.abs(t) < 1e-9 ? 1 : Math.sin(t) / t; return s * s * K * K; }
/** Largest difference between the two over the half circle in front. */
export function farError(n, w) { let e = 0, at = 0; for (let i = 0; i <= 4000; i++) { const q = i / 4000, d = Math.abs(farRow(n, w, q) - farFull(w, q)); if (d > e) { e = d; at = q; } } return [e, at]; }
/** Sines of the false beams: whole multiples of wavelength/pitch, up to 1. A single wavelet makes no beams at all. */
export function falseBeams(n, w) { const out = []; if (n < 2) return out; for (let m = 1; m * n <= w; m++) out.push((m * n) / w); return out; }

/* A very wide round opening with a soft rim, on its axis: U = (k/i) ∫ exp(iks) K A ds from s = |z|. */
export const RIM = 60;
export function softSum(z, { lead = true, factor = true, decay = true, per = 20 } = {}, path) {
  const d = Math.abs(z), end = Math.hypot(d, RIM), n = Math.ceil((end - d) * per), h = (end - d) / n; let re = 0, im = 0, pr = 0, pi = 0; if (path) path.push([0, 0]);
  // Two-point Gauss rule in every step, so that the running sum is exact enough to be drawn.
  for (let i = 0; i < n; i++) { for (const g of [0.21132486540518712, 0.7886751345948129]) { const s = d + (i + g) * h, rho = Math.sqrt(s * s - d * d), soft = Math.cos((Math.PI * rho) / (2 * RIM)) ** 2, K = factor ? (1 + z / s) / 2 : 1, a = Math.PI * h * K * soft * (decay ? 1 : s), p = TAU * s; re += a * Math.cos(p); im += a * Math.sin(p); } pr = lead ? im : re; pi = lead ? -re : im; if (path) path.push([pr, pi]); }
  return [pr, pi];
}

/* ── 7.2 ── */
/** Closed surface: a sphere of radius R about 0, a point source at Q, the point P. Gauss–Legendre by latitude, equal steps in longitude. */
export function legendre(n) { const x = new Float64Array(n), w = new Float64Array(n); for (let i = 0; i < n; i++) { let t = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5)), d = 1; for (let k = 0; k < 50; k++) { let a = 1, b = t; for (let j = 2; j <= n; j++) { const c = ((2 * j - 1) * t * b - (j - 1) * a) / j; a = b; b = c; } d = (n * (t * b - a)) / (t * t - 1); const s = b / d; t -= s; if (Math.abs(s) < 1e-15) break; } x[i] = t; w[i] = 2 / ((1 - t * t) * d * d); } return { x, w }; }
const rules = {}; const rule = (n) => (rules[n] ??= legendre(n));
export const LAT = 80, LON = 128;
/** P = [x, y], Q = [x, y] in the plane drawn. Returns the two parts of (1/4π)∮(G ∂U − U ∂G) dS, their sum and the true U(P). */
export function closedSum(P, Q, R, lat = LAT, lon = LON) {
  const { x: ct, w } = rule(lat), k = TAU, a = [0, 0], b = [0, 0];
  for (let i = 0; i < lat; i++) { const nx = ct[i], st = Math.sqrt(1 - nx * nx), dS = (w[i] * TAU * R * R) / lon; for (let j = 0; j < lon; j++) { const f = (TAU * (j + 0.5)) / lon, ny = st * Math.cos(f), nz = st * Math.sin(f), sx = R * nx, sy = R * ny, sz = R * nz;
    const px = sx - P[0], py = sy - P[1], p = Math.hypot(px, py, sz), qx = sx - Q[0], qy = sy - Q[1], q = Math.hypot(qx, qy, sz), cp = (px * nx + py * ny + sz * nz) / p, cq = (qx * nx + qy * ny + sz * nz) / q;
    const c = Math.cos(k * (p + q)), s = Math.sin(k * (p + q)), m = dS / (4 * Math.PI * p * q); // G ∂U = e^{ik(p+q)}/(pq)·(ik − 1/q) cos; U ∂G likewise
    a[0] += m * cq * (-c / q - k * s); a[1] += m * cq * (k * c - s / q); b[0] -= m * cp * (-c / p - k * s); b[1] -= m * cp * (k * c - s / p); } }
  const r = Math.hypot(P[0] - Q[0], P[1] - Q[1]); return { fromSlope: a, fromValue: b, sum: [a[0] + b[0], a[1] + b[1]], truth: [Math.cos(k * r) / r, Math.sin(k * r) / r] };
}
const cis = (x) => [Math.cos(TAU * x), Math.sin(TAU * x)];
/** Share of the edge wave exp(iks) in the exact field on the axis of a round opening of radius a; z may be negative for 'bare' and 'kirchhoff'. */
export const edgeShare = (kind, z, a) => { const t = z / Math.hypot(z, a); return kind === 'bare' ? 1 : kind === 'cos' ? t : (1 + t) / 2; };
export function axisField(kind, z, a) { const d = Math.abs(z), s = Math.hypot(d, a), u = cis(d), e = cis(s), front = z >= 0 ? 1 : kind === 'bare' ? 1 : kind === 'cos' ? -1 : 0, g = edgeShare(kind, z, a); return [front * u[0] - g * e[0], front * u[1] - g * e[1]]; }
/** The reader's own sum on the axis: n rings of equal width, middle of each ring, full kernels. */
export function ringSum(kind, z, a, n) {
  let re = 0, im = 0; const h = a / n, k = TAU;
  for (let i = 0; i < n; i++) { const rho = (i + 0.5) * h, r = Math.hypot(z, rho), dS = TAU * rho * h, c = Math.cos(k * r), s = Math.sin(k * r);
    // second formula: exp(ikr)/(iλr); first formula: (z/2πr²)(1/r − ik) exp(ikr)
    const A = [s / r, -c / r], q = z / (TAU * r * r), B = [q * (c / r + k * s), q * (s / r - k * c)], v = kind === 'bare' ? A : kind === 'cos' ? B : [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; re += dS * v[0]; im += dS * v[1]; }
  return [re, im];
}
/** Bessel J1 from its integral; the trapezium rule converges faster than any power. */
export function J1(x) { const n = Math.ceil(Math.abs(x)) + 24; let s = 0; for (let i = 0; i < n; i++) { const t = (Math.PI * (i + 0.5)) / n; s += Math.cos(t - x * Math.sin(t)); } return s / n; }
export const airy = (x) => (Math.abs(x) < 1e-6 ? 1 : (2 * J1(x)) / x);
export const factor = (kind, c) => (kind === 'bare' ? 1 : kind === 'cos' ? c : (1 + c) / 2);
/** Brightness very far away at angle t (rad) from straight on, straight on = 1. */
export const farDisc = (kind, a, t) => (airy(TAU * a * Math.sin(t)) * factor(kind, Math.cos(t))) ** 2;

/* ── 7.3 ── */
const GN = legendre(12);
/** Fresnel integrals C(v), S(v) of cos and sin(πt²/2): quadrature for small v, asymptotic series beyond 5. */
export function fresnel(v) {
  const a = Math.abs(v), g = Math.sign(v); let C, S;
  if (a > 5) { const p = Math.PI * a * a, c = Math.cos(p / 2), s = Math.sin(p / 2); let f = 1, h = 1, tf = 1, tg = 1; for (let m = 1; m < 6; m++) { tf *= (-(4 * m - 1) * (4 * m - 3)) / (p * p); tg *= (-(4 * m + 1) * (4 * m - 1)) / (p * p); f += tf; h += tg; } f /= Math.PI * a; h /= Math.PI * a * p; C = 0.5 + f * s - h * c; S = 0.5 - f * c - h * s; }
  else { C = 0; S = 0; const n = Math.max(1, Math.ceil(a * a / 2.5)); for (let i = 0; i < n; i++) { const l = (a * i) / n, h = a / n / 2; for (let j = 0; j < 12; j++) { const t = l + h * (1 + GN.x[j]), q = (Math.PI * t * t) / 2; C += GN.w[j] * h * Math.cos(q); S += GN.w[j] * h * Math.sin(q); } } }
  return [g * C, g * S];
}
/** N from the half width a. */
export const fresnelNumber = (a, lambda, L) => (a * a) / (lambda * L);
/** Slit, plane wave, small angles: brightness at x = u·a, free wave = 1. */
export function slit(u, N) { const k = Math.sqrt(2 * N), p = fresnel(k * (1 - u)), q = fresnel(k * (-1 - u)); return 0.5 * ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2); }
export const sinc = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)); // sin(πx)/(πx)
export const farSlit = (u, N) => 4 * N * sinc(2 * N * u) ** 2;
/** Largest |slit − farSlit| as a share of the far-field peak 4N, out to the third zero. */
export function farGap(N, n = 600) { let e = 0, at = 0; for (let i = 0; i <= n; i++) { const u = (1.5 / N) * (i / n), d = Math.abs(slit(u, N) - farSlit(u, N)); if (d > e) { e = d; at = u; } } return { gap: e / (4 * N), at }; }
/** Largest N below 0.6 at which the gap is not above tol. The gap grows with N there. */
export function toleratedN(tol) { let a = 1e-4, b = 0.6; for (let i = 0; i < 24; i++) { const m = Math.sqrt(a * b); if (farGap(m, 120).gap > tol) b = m; else a = m; } return a; }

/* ── 7.4 ── */
export const CELLS = 16, SIDE = 64, CELL = 20e-6, RED = 633e-9;
export const pixelSize = (L) => (RED * L) / (SIDE * CELL);
/** Middles of the painted cells, in metres, centred on the axis. */
export function middles(paint) { const xs = [], ys = []; for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) if (paint[j * CELLS + i]) { xs.push((i - 7.5) * CELL); ys.push((j - 7.5) * CELL); } return [Float64Array.from(xs), Float64Array.from(ys)]; }
/** Every pixel of the screen by adding one spherical wavelet per painted cell, with true distances. Straight-on, in step = 1.
 *  The path r − L = h/2L − h²/8L³ (h = dx² + dy²; the next term is below 1e-4 rad here) is split into a part in x, a part in y and a mixed part. Its value at the pixel is the same for all cells and drops out; the small rest needs no sine. */
export function wavelets(paint, L) {
  const out = new Float64Array(SIDE * SIDE), k = TAU / RED, px = pixelSize(L), c = new Float64Array(SIDE * CELLS), s = new Float64Array(SIDE * CELLS), sq = new Float64Array(SIDE * CELLS), I = [], J = []; let n = 0;
  for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) if (paint[j * CELLS + i]) { I.push(i); J.push(j); n++; } if (!n) return out;
  for (let u = 0; u < SIDE; u++) for (let i = 0; i < CELLS; i++) { const d = (u - 32) * px - (i - 7.5) * CELL, h = d * d, p = k * (h / (2 * L) - (h * h) / (8 * L ** 3)), q = u * CELLS + i; c[q] = Math.cos(p); s[q] = Math.sin(p); sq[q] = h; }
  const ii = Uint8Array.from(I), jj = Uint8Array.from(J), mix = -k / (4 * L ** 3);
  for (let v = 0; v < SIDE; v++) for (let u = 0; u < SIDE; u++) { let re = 0, im = 0; const a = u * CELLS, b = v * CELLS, all = ((u - 32) * px * (v - 32) * px) ** 2; for (let q = 0; q < n; q++) { const x = a + ii[q], y = b + jj[q], C = c[x] * c[y] - s[x] * s[y], S = c[x] * s[y] + s[x] * c[y], e = mix * (sq[x] * sq[y] - all), f = 1 - (e * e) / 2; re += C * f - S * e; im += S * f + C * e; } out[v * SIDE + u] = (re * re + im * im) / (n * n); }
  return out;
}
/** The same at one pixel with the distances themselves, for the tests. */
export function waveletAt(paint, L, u, v) { const [xs, ys] = middles(paint), px = pixelSize(L); let re = 0, im = 0; for (let q = 0; q < xs.length; q++) { const h = ((u - 32) * px - xs[q]) ** 2 + ((v - 32) * px - ys[q]) ** 2, p = ((TAU / RED) * h) / (Math.sqrt(L * L + h) + L); re += Math.cos(p); im += Math.sin(p); } return (re * re + im * im) / xs.length ** 2; }
/** |FFT|² of the painting in a 64 × 64 field, zero in the middle; phase and shift optional. fft2 comes from the site's library. */
export function transform(M, paint, { phase, dx = 0, dy = 0 } = {}) {
  const re = Array.from({ length: SIDE }, () => new Float64Array(SIDE)), im = Array.from({ length: SIDE }, () => new Float64Array(SIDE)); let n = 0;
  for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) if (paint[j * CELLS + i]) { n++; const p = phase ? phase[j * CELLS + i] : 0; re[24 + j + dy][24 + i + dx] = Math.cos(p); im[24 + j + dy][24 + i + dx] = Math.sin(p); }
  M.fft2(re, im); const out = new Float64Array(SIDE * SIDE); if (!n) return { I: out, n, mean: 0 }; let sum = 0;
  for (let v = 0; v < SIDE; v++) for (let u = 0; u < SIDE; u++) { const a = (v + 32) % SIDE, b = (u + 32) % SIDE, q = re[a][b] ** 2 + im[a][b] ** 2; sum += q; out[v * SIDE + u] = q / (n * n); }
  return { I: out, n, mean: sum / (SIDE * SIDE) };
}
export const largestGap = (A, B) => { let e = 0, at = 0; for (let i = 0; i < A.length; i++) { const d = Math.abs(A[i] - B[i]); if (d > e) { e = d; at = i; } } return { gap: e, at }; };
/** The pattern turned by half a turn; the first row and column repeat with the period of the FFT. */
export const turned = (A) => { const out = new Float64Array(A.length); for (let v = 0; v < SIDE; v++) for (let u = 0; u < SIDE; u++) out[v * SIDE + u] = A[((SIDE - v) % SIDE) * SIDE + ((SIDE - u) % SIDE)]; return out; };
/** Largest phase (rad) of the quadratic term that the theorem drops, for the painted cells. */
export const droppedPhase = (paint, L) => { const [x, y] = middles(paint); let m = 0; for (let i = 0; i < x.length; i++) m = Math.max(m, x[i] ** 2 + y[i] ** 2); return (Math.PI * m) / (RED * L); };
/** A row of n narrow openings a distance d apart (in wavelengths), seen at angle t from r wavelengths away: true distances, factor cos. */
export function rowTrue(n, d, t, r = 1e6) { let re = 0, im = 0; const X = r * Math.sin(t), Z = r * Math.cos(t); for (let j = 0; j < n; j++) { const s = (j - (n - 1) / 2) * d, R = Math.hypot(Z, X - s), p = (TAU * (s * s - 2 * X * s)) / (R + r); re += (Math.cos(p) * Z) / R; im += (Math.sin(p) * Z) / R; } return (re * re + im * im) / (n * n); }
export const READ = { sine: Math.sin, angle: (t) => t, tangent: Math.tan };
/** The transform of the row, read off at q, times cos². */
export function rowFourier(n, d, t, how = 'sine') { const p = Math.PI * d * READ[how](t), s = Math.sin(p), c = Math.cos(t); return (Math.abs(s) < 1e-9 ? 1 : (Math.sin(n * p) / (n * s)) ** 2) * c * c; }
/** Angles (rad) at which the reading puts its peaks, m = 1, 2, ..., below 90°. */
export function peaks(d, how) { const out = []; for (let m = 1; m < 40; m++) { const q = m / d, t = how === 'sine' ? (q <= 1 ? Math.asin(q) : NaN) : how === 'angle' ? q : Math.atan(q); if (!(t < Math.PI / 2 - 1e-9)) break; out.push(t); } return out; }
