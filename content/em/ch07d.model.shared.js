// Models for EM 7.13–7.16: solenoid and toroid from real windings, vector potentials and gauges, a source-free current sheet, a sheet made of wires.
// Lengths in cm, currents in A, B in µT, A in µT·m (= 10⁻⁶ T m) unless a function says otherwise.
export const MU0 = 1.25663706127e-6; // CODATA 2022, N/A²; measured, relative uncertainty 1.6e-10
export const U = MU0 * 1e6 * 100; // µ0 in µT·cm/A
export const TAU = 2 * Math.PI, RAD = Math.PI / 180;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/** Simpson's rule on n (even) intervals. */
export const simpson = (f, a, b, n = 200) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };

/* ── 7.13 solenoid ── every length in units of cm, the coil radius is 1 cm */
const Q = new Float64Array(3);
/** One circular loop of radius a at z = 0: [Bz, Br, Aφ], each per µ0 I (Bz and Br in 1/cm, Aφ as a pure number). Parameter m = k². The returned array is reused. */
export function loop(r, z, a = 1) {
  if (r < 1e-9) { Q[0] = (a * a) / (2 * (a * a + z * z) ** 1.5); Q[1] = 0; Q[2] = 0; return Q; }
  const far = (a + r) ** 2 + z * z, near = (a - r) ** 2 + z * z, m = (4 * a * r) / far; let x = 1, y = Math.sqrt(1 - m), c = Math.sqrt(m), p = 0.5, sum = m / 2;
  while (c > 1e-9) { const n = (x + y) / 2; c = (x - y) / 2; y = Math.sqrt(x * y); x = n; p *= 2; sum += p * c * c; }
  const K = Math.PI / (2 * x), E = K * (1 - sum), root = Math.sqrt(far);
  Q[0] = (K + ((a * a - r * r - z * z) / near) * E) / (TAU * root); Q[1] = (z / (TAU * r * root)) * (-K + ((a * a + r * r + z * z) / near) * E);
  Q[2] = m < 1e-4 ? (a * a * r) / (4 * (a * a + r * r + z * z) ** 1.5) : (root * ((1 - m / 2) * K - E)) / (TAU * r); return Q;
}
/** A coil of N equal loops, spread evenly over the length L. */
export const coil = (L, perCm) => { const N = Math.max(1, Math.round(L * perCm)); return { L, N, p: L / N, n: N / L, z: Float64Array.from({ length: N }, (_, i) => -L / 2 + ((i + 0.5) * L) / N) }; };
/** Field of the coil at (r, z) per µ0 I. */
export function coilAt(C, r, z) { let b = 0, q = 0, a = 0; for (const zi of C.z) { const l = loop(r, z - zi); b += l[0]; q += l[1]; a += l[2]; } return [b, q, a]; }
/** On the axis of a coil wound as a thin even sheet: B/(µ0 n I). */
export const sheetAxis = (z, L) => 0.5 * ((z + L / 2) / Math.hypot(1, z + L / 2) - (z - L / 2) / Math.hypot(1, z - L / 2));
/** The same coil off the axis (Bz only), by Simpson's rule over the winding. */
export const sheetAt = (r, z, L) => simpson((s) => loop(r, z - s)[0], -L / 2, L / 2, Math.max(100, 2 * Math.ceil(10 * L)));
/** Field and flux function on a grid (0 ≤ r ≤ top, |z| ≤ Z). Sums over the loops by a running difference, so it costs one table of the loop field. */
export function coilMap(C, Z, top = 3, rows = 48) {
  const q = Math.ceil(C.p / 0.13), dz = C.p / q, J = Math.ceil((Z + C.L / 2) / dz) + 1, first = C.z[0], jl = Math.ceil((-Z - first) / dz) - 1, cols = Math.ceil((2 * Z) / dz) + 4, span = C.N * q, size = Math.max(Math.abs(jl), Math.abs(jl + cols)) + span + 2;
  const mag = new Float32Array((rows + 1) * cols), psi = new Float32Array((rows + 1) * cols), kb = new Float64Array(size), kq = new Float64Array(size), ka = new Float64Array(size), sb = new Float64Array(cols), sq = new Float64Array(cols), sa = new Float64Array(cols);
  for (let i = 0; i <= rows; i++) {
    const r = (i / rows) * top, at = Math.abs(r - 1) < 1e-6 ? r + 0.004 : r; for (let k = 0; k < size; k++) { const l = loop(at, k * dz); kb[k] = l[0]; kq[k] = l[1]; ka[k] = l[2]; }
    for (let j = 0; j < cols; j++) { const g = jl + j; let b = 0, e = 0, a = 0;
      if (j < q) for (let n = 0; n < C.N; n++) { const k = g - n * q, u = Math.abs(k); b += kb[u]; e += k < 0 ? -kq[u] : kq[u]; a += ka[u]; }
      else { const u = Math.abs(g), w = Math.abs(g - span); b = sb[j - q] + kb[u] - kb[w]; e = sq[j - q] + (g < 0 ? -kq[u] : kq[u]) - (g - span < 0 ? -kq[w] : kq[w]); a = sa[j - q] + ka[u] - ka[w]; }
      sb[j] = b; sq[j] = e; sa[j] = a; mag[i * cols + j] = Math.hypot(b, e); psi[i * cols + j] = r * a; }
  }
  const z0 = first + jl * dz, read = (T) => (z, r) => { const x = clamp((z - z0) / dz, 0, cols - 1.001), y = clamp((Math.abs(r) / top) * rows, 0, rows - 0.001), i = Math.floor(x), j = Math.floor(y), p = x - i, w = y - j, o = j * cols + i; return (1 - w) * ((1 - p) * T[o] + p * T[o + 1]) + w * ((1 - p) * T[o + cols] + p * T[o + cols + 1]); };
  return { mag: read(mag), psi: read(psi) };
}
/** Ampère's rectangle: along the axis from z1 to z2, out to r = out, back, and in again. Its ends are moved to the middle between two loops. Contributions of the four sides in amperes, for 1 A in the wire. */
export function rectangle(C, middle, width, out = 2.5) {
  const snap = (z) => -C.L / 2 + Math.round((z + C.L / 2) / C.p) * C.p, z1 = snap(middle - width / 2), z2 = Math.max(z1 + C.p, snap(middle + width / 2)), F = (z) => z / (2 * Math.hypot(1, z));
  let inner = 0, count = 0; for (const z of C.z) { inner += F(z2 - z) - F(z1 - z); if (z > z1 && z < z2) count++; }
  const leg = (z) => { const f = (r) => coilAt(C, r, z)[1]; return simpson(f, 0, 0.8, 24) + simpson(f, 0.8, 1.2, 80) + simpson(f, 1.2, out, 30); };
  const outer = -simpson((z) => coilAt(C, out, z)[0], z1, z2, 2 * Math.ceil(5 * (z2 - z1))), ends = leg(z2) - leg(z1);
  return { z1, z2, inner, outer, ends, sum: inner + outer + ends, count, short: C.n * (z2 - z1) };
}

/* ── 7.13 toroid ── a winding on a ring: ring radius 5 cm, tube radius 1.5 cm, computed from the wire itself */
export const RING = { R: 5, a: 1.5 };
/** Points and elements of a wire that turns n times round the tube while it goes once round the ring (dir = ±1). */
export function winding(n, dir = 1, a = RING.a, per = 36) {
  const m = Math.round(n * per), P = new Float64Array(6 * m), h = TAU / m; for (let i = 0; i < m; i++) { const f = i * h, t = n * f, c = Math.cos(t), s = Math.sin(t), rho = RING.R + a * c, x = Math.cos(dir * f), y = Math.sin(dir * f), dr = -a * n * s * h, da = dir * h * rho; P.set([rho * x, rho * y, -a * s, dr * x - da * y, dr * y + da * x, -a * n * c * h], 6 * i); } return P; // the wire goes down outside and up inside, so that B runs anticlockwise seen from above
}
/** Field of a wire (list of points and elements) at (x, y, z), per µ0 I, in 1/cm. */
export function wireAt(P, x, y, z) { let bx = 0, by = 0, bz = 0; for (let i = 0; i < P.length; i += 6) { const X = x - P[i], Y = y - P[i + 1], Z = z - P[i + 2], q = X * X + Y * Y + Z * Z, w = 1 / (q * Math.sqrt(q)), a = P[i + 3], b = P[i + 4], c = P[i + 5]; bx += (b * Z - c * Y) * w; by += (c * X - a * Z) * w; bz += (a * Y - b * X) * w; } const k = 1 / (2 * TAU); return [bx * k, by * k, bz * k]; }
/** The toroid with N turns in all. back: half of the turns lie in a second layer that travels round the ring the other way. Fields in the plane of the ring, on a table (r, angle). */
export function toroid(N, back, top = 10, rows = 80) {
  const wires = back ? [winding(N / 2, 1), winding(N / 2, -1, RING.a - 0.12)] : [winding(N, 1)], fold = back ? N / 2 : N, angles = 2 * Math.max(4, Math.ceil(80 / fold)), T = new Float64Array((rows + 1) * angles), swirl = new Float64Array(rows + 1), lo = new Float64Array(rows + 1), hi = new Float64Array(rows + 1);
  for (let j = 0; j <= rows; j++) { const r = Math.max(0.01, (j / rows) * top); let s = 0, a = Infinity, b = 0; for (let i = 0; i < angles; i++) { const f = ((i + 0.5) / angles) * (TAU / fold), c = Math.cos(f), g = Math.sin(f); let X = 0, Y = 0, Z = 0; for (const w of wires) { const q = wireAt(w, r * c, r * g, 0); X += q[0]; Y += q[1]; Z += q[2]; } const m = Math.hypot(X, Y, Z); T[j * angles + i] = m; s += Y * c - X * g; a = Math.min(a, m); b = Math.max(b, m); } swirl[j] = s / angles; lo[j] = a; hi[j] = b; }
  const at = (r, f) => { const j = clamp(Math.round((r / top) * rows), 0, rows), u = (((f % (TAU / fold)) + TAU / fold) % (TAU / fold)) / (TAU / fold); return T[j * angles + Math.min(angles - 1, Math.floor(u * angles))]; };
  return { N, back, fold, wires, top, rows, swirl, lo, hi, at };
}

/* ── 7.14 ── the vector potential round a long solenoid (radius 1 cm, B = 0.1 T towards the reader) and of a uniform field */
export const COIL = { R: 1, B: 1e5 }; // cm, µT
export const FLUX = COIL.B * Math.PI * (COIL.R / 100) ** 2; // µWb
export const TOP = 90 * RAD; // the direction in which the squeezed gauge collects A
/** Mean-one bump on the circle, exp(k cos(φ−φ0))/I0(k), and G = ∫(g−1)dφ from φ0, which is periodic. */
export function bump(k) { const n = 720, h = TAU / n, e = Float64Array.from({ length: n + 1 }, (_, i) => Math.exp(k * (Math.cos(i * h) - 1))); let mean = 0; for (let i = 0; i < n; i++) mean += e[i] / n; const S = new Float64Array(n + 1); for (let i = 0; i < n; i++) { const m = Math.exp(k * (Math.cos((i + 0.5) * h) - 1)); S[i + 1] = S[i] + (h / 6) * (e[i] + 4 * m + e[i + 1]) / mean - h; }
  const g = (f) =>  Math.exp(k * (Math.cos(f - TOP) - 1)) / mean;
  return { g, G: (f) => { const u = ((((f - TOP) % TAU) + TAU) % TAU) / h, i = Math.min(n - 1, Math.floor(u)), t = u - i, a = (e[i] / mean - 1) * h, b = (e[i + 1] / mean - 1) * h, d = S[i + 1] - S[i]; return S[i] + t * (a + t * (3 * d - 2 * a - b + t * (a + b - 2 * d))); } }; }
const lift = (s) => (s < 1 ? s * s * (3 - 2 * s) : 1), slope = (s) => (s < 1 ? 6 * s * (1 - s) : 0);
/** A at (x, y) in µT·m: the round form plus the gradient of χ = (Φ/2π) lift(r/R) G(φ). k = 0 is the round form. */
export function solenoidA(x, y, b) { const r = Math.hypot(x, y) || 1e-9, f = Math.atan2(y, x), c = x / r, s = y / r, m = FLUX / TAU / (r / 100), round = r < 1 ? m * r * r : m, af = round + m * lift(r) * (b.g(f) - 1), ar = (FLUX / TAU) * 100 * slope(r) * b.G(f); return [ar * c - af * s, ar * s + af * c]; }
/** McDonald's family for a uniform field B towards the reader: A = (−sBy, (1−s)Bx), s = a/b between 0 and 1. */
export const uniformA = (x, y, s) => [(-s * COIL.B * y) / 100, ((1 - s) * COIL.B * x) / 100];
/** A along a circle: circulation in µWb, and the tangential part in µT·m at n equal steps. */
export function circulate(A, cx, cy, r, n = 720) { const t = new Float64Array(n + 1); let s = 0; for (let i = 0; i <= n; i++) { const f = (i / n) * TAU, c = Math.cos(f), q = Math.sin(f), a = A(cx + r * c, cy + r * q); t[i] = a[1] * c - a[0] * q; if (i < n) s += t[i]; } return { t, sum: (s / n) * TAU * (r / 100) }; }
/** Area common to two circles whose centres are d apart. */
export function lens(d, a, b) { if (d >= a + b) return 0; if (d <= Math.abs(a - b)) return Math.PI * Math.min(a, b) ** 2; const u = Math.acos((d * d + a * a - b * b) / (2 * d * a)), w = Math.acos((d * d + b * b - a * a) / (2 * d * b)); return a * a * (u - Math.sin(2 * u) / 2) + b * b * (w - Math.sin(2 * w) / 2); }
/** Straight wires along z with round cores of radius c, current spread evenly: A_z (µT·m) and (Bx, By) in µT. The constant puts A_z = 0 at 1 cm from a single wire. */
export const wiresA = (W, x, y, c = 0.3) => W.reduce((s, w) => { const q = (x - w.x) ** 2 + (y - w.y) ** 2, l = q > c * c ? Math.log(q) / 2 : Math.log(c) - (1 - q / (c * c)) / 2; return s - ((U * w.I) / TAU) * l * 0.01; }, 0);
export const wiresB = (W, x, y, c = 0.3) => { let X = 0, Y = 0; for (const w of W) { const dx = x - w.x, dy = y - w.y, q = Math.max(dx * dx + dy * dy, c * c), k = (U * w.I) / TAU / q; X -= k * dy; Y += k * dx; } return [X, Y]; };
/** Flux per metre of depth (µWb/m) through the strip that starts at P, ends at Q and runs straight into the page; counted to the right of the walk from P to Q. */
export function stripFlux(W, P, S, n = 800) { const dx = S[0] - P[0], dy = S[1] - P[1], len = Math.hypot(dx, dy) || 1e-9, nx = dy / len, ny = -dx / len, f = (u) => { const b = wiresB(W, P[0] + u * dx, P[1] + u * dy); return b[0] * nx + b[1] * ny; }; return { f, len, flux: (simpson(f, 0, 1, n) * len) / 100 }; }

/* ── 7.15 ── a current sheet in the plane z = 0, on a square of ±12 cm with cells of 0.5 cm; everything is read 1 cm above it */
export const GRID = { half: 12, dx: 0.5, n: 48, up: 1, see: 8, m: 33 };
export const WHIRL = 1.5; // cm, width of one whirl of current
const mid = (i) => -GRID.half + (i + 0.5) * GRID.dx, look = (i) => -GRID.see + i * GRID.dx;
/** Current drawn as a sum of round whirls: stream function ψ (A) and K = (∂ψ/∂y, −∂ψ/∂x) in A/cm. A whirl with I > 0 turns anticlockwise seen from above. */
export const streamOf = (list) => (x, y) => { let s = 0; for (const [a, b, I] of list) s += I * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (2 * WHIRL * WHIRL)); return s; };
export const whirls = (list) => (x, y) => { let u = 0, w = 0; for (const [a, b, I] of list) { const q = (I * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (2 * WHIRL * WHIRL))) / (WHIRL * WHIRL); u -= q * (y - b); w += q * (x - a); } return [u, w]; };
/** Tables of 1/R and up/R³ between a cell and a point of the viewing grid (both grids have the same step, half a step apart). */
const table = (() => { let made; return () => { if (made) return made; const w = GRID.n + GRID.m, a = new Float64Array(w * w), b = new Float64Array(w * w); for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const dx = (i + 0.5) * GRID.dx, dy = (j + 0.5) * GRID.dx, q = dx * dx + dy * dy + GRID.up ** 2; a[j * w + i] = 1 / Math.sqrt(q); b[j * w + i] = 1 / (q * Math.sqrt(q)); } return (made = { w, a, b }); }; })();
/** Ax, Ay (µT·m) from the Coulomb-like integral, and Bz (µT) from the Biot–Savart integral, on the viewing grid. */
export function sheetFields(K) {
  const { n, m, dx } = GRID, { w, a, b } = table(), src = [], Ax = new Float64Array(m * m), Ay = new Float64Array(m * m), Bz = new Float64Array(m * m); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = K(mid(i), mid(j)); if (Math.abs(k[0]) + Math.abs(k[1]) > 1e-9) src.push([i, j, k[0], k[1]]); }
  const c = (U / (2 * TAU)) * dx * dx, off = Math.round((GRID.half - GRID.see) / dx); // viewing point i sits at the lower edge of cell i + off
  for (let q = 0; q < m; q++) for (let p = 0; p < m; p++) { let X = 0, Y = 0, Z = 0; const pi = p + off, qj = q + off; for (const s of src) { const di = pi - s[0], dj = qj - s[1], o = (dj > 0 ? dj - 1 : -dj) * w + (di > 0 ? di - 1 : -di); X += s[2] * a[o]; Y += s[3] * a[o]; Z += (s[2] * (dj - 0.5) - s[3] * (di - 0.5)) * dx * b[o]; } const o = q * m + p; Ax[o] = X * c * 0.01; Ay[o] = Y * c * 0.01; Bz[o] = Z * c; }
  return { Ax, Ay, Bz };
}
/** Slope along x (step 1) or y (step m) from six neighbours; NaN near the edge. Result in units per metre. */
const slopeAt = (T, p, q, along) => { const m = GRID.m, i = along === 'x' ? p : q, st = along === 'x' ? 1 : m, o = q * m + p; return i < 3 || i > m - 4 ? NaN : (100 * (45 * (T[o + st] - T[o - st]) - 9 * (T[o + 2 * st] - T[o - 2 * st]) + (T[o + 3 * st] - T[o - 3 * st]))) / (60 * GRID.dx); };
/** Slopes of the computed A: (∇×A)_z and ∇·A in µT, on the viewing grid. A_z is zero because no current flows across the sheet. */
export function slopes(F) { const m = GRID.m, curl = new Float64Array(m * m), div = new Float64Array(m * m); let gap = 0, most = 0, spill = 0; for (let q = 0; q < m; q++) for (let p = 0; p < m; p++) { const o = q * m + p; curl[o] = slopeAt(F.Ay, p, q, 'x') - slopeAt(F.Ax, p, q, 'y'); div[o] = slopeAt(F.Ax, p, q, 'x') + slopeAt(F.Ay, p, q, 'y'); if (curl[o] === curl[o]) { gap = Math.max(gap, Math.abs(curl[o] - F.Bz[o])); most = Math.max(most, Math.abs(F.Bz[o])); spill = Math.max(spill, Math.abs(div[o])); } } return { curl, div, gap, most, spill }; }
/** Bilinear reader; rim = number of outer rows to leave out (3 for the slopes). */
export const readGrid = (T, rim = 0) => (x, y) => { const m = GRID.m, u = clamp((x + GRID.see) / GRID.dx, rim, m - 1.000001 - rim), w = clamp((y + GRID.see) / GRID.dx, rim, m - 1.000001 - rim), i = Math.floor(u), j = Math.floor(w), p = u - i, q = w - j, o = j * m + i; return (1 - q) * ((1 - p) * T[o] + p * T[o + 1]) + q * ((1 - p) * T[o + m] + p * T[o + m + 1]); };
export { look };

/* a strip of current with two ends, and the current that would close it */
export const STRIP = { I: 10, half: 5, y: -4, back: 4, s: 0.6 };
const erf = (x) => { const t = 1 / (1 + 0.5 * Math.abs(x)), q = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? 1 - q : q - 1; };
const step = (x) => 0.5 * (1 + erf(x / (Math.SQRT2 * STRIP.s))), bell = (x) => Math.exp(-(x * x) / (2 * STRIP.s ** 2)) / (STRIP.s * Math.sqrt(TAU));
const along = (x) => step(x + STRIP.half) - step(x - STRIP.half), ending = (x) => bell(x + STRIP.half) - bell(x - STRIP.half);
export const openStrip = (x, y) => [STRIP.I * bell(y - STRIP.y) * along(x), 0];
export const closing = (x, y) => [-STRIP.I * bell(y - STRIP.back) * along(x), -STRIP.I * (step(y - STRIP.y) - step(y - STRIP.back)) * ending(x)];
/** ∮B·dl/µ0 in A on circles round the middle of the strip (in the plane x = 0), with B = ∇×A summed over the sheet. */
export function circles(K, radii, angles = 48) {
  const src = []; for (let j = 0; j < GRID.n; j++) for (let i = 0; i < GRID.n; i++) { const k = K(mid(i), mid(j)); if (Math.abs(k[0]) + Math.abs(k[1]) > 1e-9) src.push([mid(i), mid(j), k[0], k[1]]); }
  return radii.map((r) => { let s = 0; for (let a = 0; a < angles; a++) { const f = ((a + 0.5) / angles) * TAU, c = Math.cos(f), g = Math.sin(f), y = STRIP.y + r * c, z = r * g; let By = 0, Bz = 0; for (const [sx, sy, kx, ky] of src) { const X = -sx, Y = y - sy, q = X * X + Y * Y + z * z, w = 1 / (q * Math.sqrt(q)); By -= kx * z * w; Bz += (kx * Y - ky * X) * w; } s += Bz * c - By * g; } return ((s / angles) * TAU * r * GRID.dx ** 2) / (2 * TAU); });
}

/* a long thick coil: current J (A/m²) round the axis between radii a and b (cm) */
export const thickCoil = (a, b, J = 1e6) => {
  const P = a / 100, S = b / 100, k = MU0 * J, B = (r) => (r <= P ? k * (S - P) : r >= S ? 0 : k * (S - r)); // T
  const flux = (r) => (r <= P ? (k * (S - P) * r * r) / 2 : r <= S ? (k * (S - P) * P * P) / 2 + k * ((S * (r * r - P * P)) / 2 - (r ** 3 - P ** 3) / 3) : flux(S)); // ∫B r dr
  const A = (r) => (r < 1e-9 ? 0 : flux(r) / r); // T·m, r in metres
  return { k, B: (r) => B(r / 100), A: (r) => A(r / 100), J: (r) => (r > a && r < b ? J : 0), Ax: (x, y) => { const r = Math.hypot(x, y); return r < 1e-9 ? 0 : (-A(r / 100) * y) / r; } };
};
/** Laplacian of f(x, y) at a point by the five-point rule; lengths in cm, step h cm, result per m². */
export const laplacian = (f, x, y, h = 0.01) => (f(x + h, y) + f(x - h, y) + f(x, y + h) + f(x, y - h) - 4 * f(x, y)) / (h / 100) ** 2;
/** The scalar Laplacian of a function of r alone, f'' + f'/r, by differences. */
export const radialLaplacian = (f, r, h = 0.01) => ((f(r + h) - 2 * f(r) + f(r - h)) / (h * h) + (f(r + h) - f(r - h)) / (2 * h * r)) * 1e4;

/* ── 7.16 ── a sheet in the plane y = 0; x along the page, the current out of the page */
export const SHEET = { W: 10, I: 100 }; // half width in cm, total current in A
export const K0 = SHEET.I / (2 * SHEET.W); // A/cm
export const JUMP = U * K0; // µ0 K in µT
/** The sheet made of N round wires, spread evenly. Their thickness is a fifth of their spacing. Field in µT. */
export function row(N) {
  const d = (2 * SHEET.W) / N, c = d / 10, x = Float64Array.from({ length: N }, (_, i) => -SHEET.W + (i + 0.5) * d), k = (U * SHEET.I) / N / TAU;
  return { N, d, c, x, B: (X, Y) => { let bx = 0, by = 0; for (const p of x) { const u = X - p, q = Math.max(u * u + Y * Y, c * c); bx -= Y / q; by += u / q; } return [bx * k, by * k]; }, A: (X, Y) => { let s = 0; for (const p of x) { const q = (X - p) ** 2 + Y * Y; s -= q > c * c ? Math.log(q) / 2 : Math.log(c) - (1 - q / (c * c)) / 2; } return s * k * 0.01; } };
}
/** The even strip of the same width: B in µT. At y = 0 exactly, By is meant and Bx is zero (the mean of the two sides). */
export const strip = (X, Y) => { const a = X + SHEET.W, b = X - SHEET.W, k = (U * K0) / TAU; return [Y === 0 ? 0 : -k * (Math.atan(a / Y) - Math.atan(b / Y)), (k / 2) * Math.log((a * a + Y * Y) / (b * b + Y * Y))]; };
/** A wide slab of thickness t (cm) that carries K (A/cm) in all, evenly: its own field along x in µT, y in cm. */
export const slabB = (y, t, K = K0) => (t <= 0 ? -Math.sign(y) / 2 : -clamp(y / t, -0.5, 0.5)) * U * K;
/** Force on one square metre of the slab in N, from J × B layer by layer; [along x, along y]. The current K (A/cm) points out of the page. */
export function slabForce(t, K, outside, n = 400) { const J = (K * 100) / (t / 100), f = (y) => (outside[0] + slabB(y, t, K)) * 1e-6 * J, g = -outside[1] * 1e-6 * J; return [(g * t) / 100, (simpson(f, -t / 2, t / 2, n)) / 100]; }
/** Fields on the two sides of a sheet, [x, y, z], n = ŷ from side 1 to side 2. K (A/cm) lies in the sheet, turned by β from "out of the page" (z) towards x. */
export function sides(outside, K, beta) { const h = (U * K) / 2, j = [-h * Math.cos(beta), 0, h * Math.sin(beta)]; return { jump: j.map((q) => 2 * q), one: outside.map((q, i) => q - j[i]), two: outside.map((q, i) => q + j[i]), K: [K * Math.sin(beta), 0, K * Math.cos(beta)] }; }
