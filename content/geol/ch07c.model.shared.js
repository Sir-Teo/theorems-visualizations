// Models for GEOL 7.7 to 7.10: free oscillations of simple balls, waves that lose energy, the three factors of a seismogram, and damped least squares.
export const TAU = 2 * Math.PI, RAD = Math.PI / 180, DAY = 86400;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const RADIUS = 6371; // km

/* ── shared: Fourier transform and random numbers ── */
/** In-place radix-2 transform, X_k = sum x_n exp(-2 pi i k n / N); `back` gives the inverse (divided by N). */
export function fft(re, im, back = false) {
  const n = re.length; if (n & (n - 1)) throw new Error('length must be a power of two');
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j |= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  const { c, s } = twiddle(n), sign = back ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) { const h = len >> 1, st = n / len; for (let i = 0; i < n; i += len) for (let k = 0, q = 0; k < h; k++, q += st) { const wr = c[q], wi = sign * s[q], a = i + k, b = a + h, xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; } }
  if (back) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
const TW = new Map(); function twiddle(n) { let t = TW.get(n); if (!t) { t = { c: Float64Array.from({ length: n / 2 }, (_, i) => Math.cos((TAU * i) / n)), s: Float64Array.from({ length: n / 2 }, (_, i) => Math.sin((TAU * i) / n)) }; TW.set(n, t); } return t; }
/** Seeded uniform and normal numbers. */
export function random(seed) { let a = seed >>> 0; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; let kept = null; return { u, normal: () => { if (kept !== null) { const x = kept; kept = null; return x; } const r = Math.sqrt(-2 * Math.log(1 - u())), q = TAU * u(); kept = r * Math.sin(q); return r * Math.cos(q); } }; }
/** Median and other shares of a list. */
export const share = (xs, p) => { const s = Float64Array.from(xs).sort(), i = p * (s.length - 1), k = Math.floor(i); return s[k] + (i - k) * ((s[k + 1] ?? s[k]) - s[k]); };

/* ── 7.7 Free oscillations of a ball without gravity (Lamb 1882), solid or with a liquid core ── */
/** Spherical Bessel functions of degree l and their first derivatives: [j, j', y, y']. */
export function bessel(l, x) {
  const top = l + 25 + Math.ceil(x); let a = 0, b = 1e-300, sum = 0; const J = new Float64Array(l + 2); // downward recurrence, scaled at the end
  for (let n = top; n >= 0; n--) { const c = ((2 * n + 3) / x) * b - a; a = b; b = c; if (n <= l + 1) J[n] = b; if (Math.abs(b) > 1e200) { a /= 1e200; b /= 1e200; for (let i = n; i <= l + 1; i++) J[i] /= 1e200; } }
  const j0 = Math.sin(x) / x, j1 = Math.sin(x) / x ** 2 - Math.cos(x) / x; sum = Math.abs(j0) > Math.abs(j1) ? j0 / J[0] : j1 / J[1]; const j = J[l] * sum, jn = J[l + 1] * sum;
  let y0 = -Math.cos(x) / x, y1 = -Math.cos(x) / x ** 2 - Math.sin(x) / x; for (let n = 0; n < l; n++) { const y2 = ((2 * n + 3) / x) * y1 - y0; y0 = y1; y1 = y2; }
  return [j, (l / x) * j - jn, y0, (l / x) * y0 - y1];
}
/** Ball: ratio = vp/vs of the solid. Liquid core: radius c (of the ball), speed of sound (in units of vs), density (in units of the solid's). */
export const SOLID = { ratio: Math.sqrt(3), core: null }, HOLLOW = { ratio: Math.sqrt(3), core: { c: 3480 / RADIUS, speed: 1.46, rho: 2.45 } };
/** Displacement U, V and tractions of a potential of degree l at radius r. part 'p': grad(f Y), 's': curl curl (r f Y); mu = 1. */
function strain(l, r, part, f, fr, k, ratio) {
  const L = l * (l + 1), frr = (-2 / r) * fr - (k * k - L / r ** 2) * f;
  const [U, Ur, V, Vr, div] = part === 'p' ? [fr, frr, f / r, fr / r - f / r ** 2, -k * k * f] : [(L * f) / r, L * (fr / r - f / r ** 2), fr + f / r, frr + fr / r - f / r ** 2, 0];
  return { U, V, rr: (ratio ** 2 - 2) * div + 2 * Ur, rh: Vr - V / r + U / r };
}
/** Boundary matrix for the scaled frequency x = omega a / vs. Rows are conditions, columns the free amplitudes. */
function conditions(kind, l, x, ball) {
  const { ratio, core } = ball, kp = x / ratio, at = (r) => {
    const col = []; for (const [part, k] of kind === 'T' ? [['t', x]] : l === 0 ? [['p', kp]] : [['p', kp], ['s', x]]) { const [j, dj, y, dy] = bessel(l, k * r); for (const [f, d] of core ? [[j, dj * k], [y, dy * k]] : [[j, dj * k]]) col.push(part === 't' ? { W: f, t: d - f / r } : strain(l, r, part, f, d, k, ratio)); } return col; };
  const top = at(1); if (kind === 'T') return core ? [top.map((q) => q.t), at(core.c).map((q) => q.t)] : [top.map((q) => q.t)];
  const rows = [top.map((q) => q.rr), ...(l ? [top.map((q) => q.rh)] : [])]; if (!core) return rows;
  const low = at(core.c), kf = x / core.speed, [j, dj] = bessel(l, kf * core.c); rows.forEach((r) => r.push(0));
  rows.push([...low.map((q) => q.U), -dj * kf], [...low.map((q) => q.rr), core.rho * x * x * j]); if (l) rows.push([...low.map((q) => q.rh), 0]); return rows;
}
/** Determinant after scaling every column, and (if asked) the vector that the matrix sends to zero. */
function reduce(A, wantNull) {
  const n = A.length, scale = Array.from({ length: n }, (_, j) => Math.max(...A.map((r) => Math.abs(r[j]))) || 1), M = A.map((r) => r.map((v, j) => v / scale[j])), order = scale.map((_, j) => j); let det = 1;
  for (let k = 0; k < n; k++) { let p = k, q = k, most = -1; for (let i = k; i < n; i++) for (let j = k; j < n; j++) if (Math.abs(M[i][j]) > most) { most = Math.abs(M[i][j]); p = i; q = j; } if (p !== k) { [M[p], M[k]] = [M[k], M[p]]; det = -det; } if (q !== k) { for (const r of M) [r[q], r[k]] = [r[k], r[q]]; [order[q], order[k]] = [order[k], order[q]]; det = -det; } det *= M[k][k]; if (k === n - 1 || !M[k][k]) break; for (let i = k + 1; i < n; i++) { const m = M[i][k] / M[k][k]; for (let j = k; j < n; j++) M[i][j] -= m * M[k][j]; } }
  if (!wantNull) return det; const z = new Array(n).fill(0); z[n - 1] = 1; for (let i = n - 2; i >= 0; i--) { let s = 0; for (let j = i + 1; j < n; j++) s += M[i][j] * z[j]; z[i] = -s / M[i][i]; } const out = new Array(n); order.forEach((j, i) => { out[j] = z[i] / scale[j]; }); return out;
}
/** Scaled frequencies x = omega a / vs of the first `count` modes. */
export function roots(kind, l, ball = SOLID, count = 1, from = 0.4, to = 14) {
  const f = (x) => reduce(conditions(kind, l, x, ball)), out = [], step = 0.05; let a = from, fa = f(a);
  while (a < to && out.length < count) { const b = a + step, fb = f(b); if (fa === 0 || fa * fb < 0) { let p = a, q = b, fp = fa; for (let i = 0; i < 50; i++) { const m = (p + q) / 2, fm = f(m); if (fp * fm <= 0) q = m; else { p = m; fp = fm; } } out.push((p + q) / 2); } a = b; fa = fb; }
  return out;
}
/** Period in minutes of a ball of the Earth's size. */
export const period = (x, vs, a = RADIUS) => (TAU * a) / (vs * x) / 60;
/** Motion with depth: rows [r, vertical U, horizontal V or W], scaled so that the largest motion is 1. */
export function shape(kind, l, x, ball = SOLID, n = 100) {
  const z = reduce(conditions(kind, l, x, ball), true), { ratio, core } = ball, rows = [];
  for (let i = 1; i <= n; i++) { const r = i / n; let U = 0, V = 0, q = 0;
    if (core && r < core.c) { if (kind === 'S') { const kf = x / core.speed, [j, dj] = bessel(l, kf * r); U = z[z.length - 1] * dj * kf; V = (z[z.length - 1] * j) / r; } }
    else for (const [part, k] of kind === 'T' ? [['t', x]] : l === 0 ? [['p', x / ratio]] : [['p', x / ratio], ['s', x]]) { const [j, dj, y, dy] = bessel(l, k * r); for (const [f, d] of core ? [[j, dj * k], [y, dy * k]] : [[j, dj * k]]) { const c = z[q++]; if (part === 't') V += c * f; else { const e = strain(l, r, part, f, d, k, ratio); U += c * e.U; V += c * e.V; } } }
    rows.push([r, U, l ? V : 0]); }
  const h = l ? Math.sqrt((l * (l + 1)) / 1) : 1, most = Math.max(...rows.map((q) => Math.max(Math.abs(q[1]), Math.abs(q[2]) * h))), end = rows[n - 1], s = Math.sign(kind === 'T' ? end[2] : end[1]) || 1; // horizontal motion counted as V sqrt(l(l+1)), its root-mean-square share
  return rows.map(([r, U, V]) => [r, (s * U) / most, (s * V * h) / most]);
}
/** Real surface harmonic, |m| <= l <= 4, with colatitude derivative: [Y, dY/dtheta, (1/sin) dY/dphi], normalised to mean square 1/(4 pi). */
export function harmonic(l, m, theta, phi) {
  const c = Math.cos(theta), s = Math.max(1e-9, Math.sin(theta)), P = legendre(l, m, c), up = m + 1 <= l ? legendre(l, m + 1, c) : 0, norm = Math.sqrt(((2 * l + 1) / (4 * Math.PI)) * (fact(l - m) / fact(l + m)) * (m ? 2 : 1)); // dP/dtheta = m cot(theta) P + P_(m+1), without the (-1)^m sign: minus
  const d = (m * c * P) / s - up; return [norm * P * Math.cos(m * phi), norm * d * Math.cos(m * phi), (-norm * m * P * Math.sin(m * phi)) / s];
}
const fact = (n) => { let p = 1; for (let i = 2; i <= n; i++) p *= i; return p; };
export function legendre(l, m, x) { let p = 1; const s = Math.sqrt(Math.max(0, 1 - x * x)); for (let i = 1; i <= m; i++) p *= (2 * i - 1) * s; if (l === m) return p; let q = x * (2 * m + 1) * p; for (let n = m + 2; n <= l; n++) { const r = ((2 * n - 1) * x * q - (n + m - 1) * p) / (n - m); p = q; q = r; } return q; }

/* The record: spectrum of a Hann-tapered cut, and the lines of the split mode 0S2 */
export const BETA = 0.3984, SPIN = 1e3 / DAY; // splitting parameter of 0S2: theory of Backus and Gilbert (1961), as quoted in table III of Smith (1961), who measured 0.41; one turn per solar day, in mHz
export const PZ = { zeros: 2, poles: [[-0.00196389, 0.00196448], [-0.00196389, -0.00196448], [-6.235, 7.81823], [-6.235, -7.81823]], A0: 100.295 }; // GEOSCOPE G.CAN VHZ, hertz
/** Part of the ground velocity that the seismometer passes at f (Hz); 1 at 0.01 Hz. */
export const passes = (f, pz = PZ) => { let g = pz.A0 * f ** pz.zeros; for (const [a, b] of pz.poles) g /= Math.hypot(a, f - b); return g; };
/** Amplitude spectrum of samples y (every dt seconds) from hour `from`, `hours` long: Hann taper, straight line and curve removed, padded. A steady sine of amplitude A reads A. */
export function spectrum(y, dt, from, hours, size = 32768) {
  const i0 = Math.round((from * 3600) / dt), n = Math.round((hours * 3600) / dt), re = new Float64Array(size), im = new Float64Array(size), p = [0, 1, 2, 3], g = p.map(() => new Float64Array(5)); let w = 0;
  for (let i = 0; i < n; i++) { const t = (2 * i) / (n - 1) - 1, q = [1, t, t * t, t ** 3]; for (const a of p) { for (const b of p) g[a][b] += q[a] * q[b]; g[a][4] += q[a] * y[i0 + i]; } }
  for (const k of p) for (const i of p) if (i !== k) { const m = g[i][k] / g[k][k]; for (let j = 0; j < 5; j++) g[i][j] -= m * g[k][j]; } const c = p.map((k) => g[k][4] / g[k][k]);
  for (let i = 0; i < n; i++) { const t = (2 * i) / (n - 1) - 1, h = 0.5 - 0.5 * Math.cos((TAU * i) / (n - 1)); re[i] = h * (y[i0 + i] - c[0] - t * (c[1] + t * (c[2] + t * c[3]))); w += h; }
  fft(re, im); const df = 1e3 / (size * dt), amp = new Float64Array(size / 2); for (let i = 0; i < size / 2; i++) amp[i] = (2 * Math.hypot(re[i], im[i])) / w; return { df, amp }; // df in mHz
}
export const lines = (f0 = 0.30945, spin = SPIN) => [-2, -1, 0, 1, 2].map((m) => f0 + m * BETA * spin);
/** How strongly line m of a degree-2 mode shows on a vertical instrument at a latitude (degrees). */
export const shows = (m, lat) => { const k = Math.abs(m), s = Math.sin(lat * RAD); return Math.sqrt((5 / (4 * Math.PI)) * (fact(2 - k) / fact(2 + k))) * (k === 0 ? (3 * s * s - 1) / 2 : legendre(2, k, s) * 1); };
export const geocentric = (lat) => Math.atan(0.993305 * Math.tan(lat * RAD)) / RAD;
/** Made record of the five lines: each has strength shows(source) shows(station), so an up-and-down push at the source. dlon = station minus source (degrees). */
export function fiveLines(n, dt, lat, src, dlon, spin = SPIN, Q = 540, f0 = 0.30945) { const y = new Float64Array(n), f = lines(f0, spin); for (let k = 0; k < 5; k++) { const m = k - 2, a = shows(m, lat) * shows(m, src), w = (TAU * f[k] * dt) / 1e3, q = Math.exp(-w / (2 * Q)); let e = a; for (let i = 0; i < n; i++) { y[i] += e * Math.cos(w * i + m * dlon * RAD); e *= q; } } return y; }

/* ── 7.8 Waves that lose energy ── */
export const gammaOf = (Q) => Math.atan(1 / Q) / Math.PI;
/** Time series on n samples of step dt from its transform F(s), s = shift + i omega. The small real shift keeps late parts from folding back to the start.
 *  F writes [re, im] into its third argument. */
export function fromTransform(F, n, dt, fold = 14) {
  const T = n * dt, shift = fold / T, re = new Float64Array(n), im = new Float64Array(n), z = [0, 0];
  for (let k = 0; k <= n / 2; k++) { F(shift, (TAU * k) / T, z); re[k] = z[0]; im[k] = z[1]; if (k && k < n / 2) { re[n - k] = z[0]; im[n - k] = -z[1]; } } im[n / 2] = 0;
  fft(re, im, true); for (let i = 0; i < n; i++) re[i] *= Math.exp(shift * i * dt) / dt; return re;
}
/** Transform of a triangle of unit area, `half` seconds up and `half` down, starting at time 0. */
export function triangle(sr, si, half, z) { const e = Math.exp(-sr * half), a = 1 - e * Math.cos(si * half), b = e * Math.sin(si * half), d = (sr * sr + si * si) * half, p = (a * sr + b * si) / d, q = (b * sr - a * si) / d; z[0] = p * p - q * q; z[1] = 2 * p * q; return z; } // ((1 - exp(-s h)) / (s h))^2
/** What the path does to a wave: law 'causal' (constant Q with its dispersion, Kjartansson 1979), 'fixed' (the same loss, one speed), 'even' (the loss of 1 Hz at every frequency). T = travel time of 1-Hz waves, c0 the speed at 1 Hz. */
export function pulse(law, Q, T, n, dt, half = 0.25) {
  const g = gammaOf(Q), w0 = TAU, late = T, k = (T * w0) / Math.cos((Math.PI * g) / 2), loss = Math.tan((Math.PI * g) / 2), t = [0, 0];
  if (law === 'even') { const y = new Float64Array(n), a = Math.exp(-loss * w0 * T); for (let i = 0; i < n; i++) y[i] = (a * Math.max(0, 1 - Math.abs(i * dt - late - half) / half)) / half; return y; }
  if (law === 'fixed') return Float64Array.from({ length: n }, (_, i) => fixedAt(Q, T, i * dt, half));
  return fromTransform((sr, si, z) => { triangle(sr, si, half, t); const r = Math.hypot(sr, si) / w0, q = Math.atan2(si, sr), p = k * r ** (1 - g), A = -p * Math.cos((1 - g) * q), B = -p * Math.sin((1 - g) * q), e = Math.exp(A); z[0] = e * (t[0] * Math.cos(B) - t[1] * Math.sin(B)); z[1] = e * (t[0] * Math.sin(B) + t[1] * Math.cos(B)); }, n, dt, 20);
}
/** The pulse of law 'fixed' at any time t, also before the source fires at 0: the loss exp(-a |omega|) is a symmetric bell in time, known exactly. */
export function fixedAt(Q, T, t, half = 0.25) { const a = T * Math.tan((Math.PI * gammaOf(Q)) / 2), src = 16; let y = 0; for (let j = 0; j < src; j++) { const u = ((j + 0.5) / src) * 2 * half, w = ((1 - Math.abs(u - half) / half) * 2) / src, s = t - T - u; y += (w * a) / (Math.PI * (a * a + s * s)); } return y; }
/** Amplitude left at frequency f (Hz), compared with the source. */
export const left = (law, Q, T, f) => { const g = gammaOf(Q); return Math.exp(-Math.tan((Math.PI * g) / 2) * TAU * T * (law === 'even' ? 1 : law === 'fixed' ? f : f ** (1 - g))); };
/** Share of the area of the pulse that comes before the source has fired, for loss with one fixed speed. */
export const tooEarly = (Q) => Math.atan(Math.tan((Math.PI * gammaOf(Q)) / 2)) / Math.PI;
/** Time and height of the largest value, with a parabola through the top three samples. */
export function peakOf(y, dt) { let i = 1; for (let k = 1; k < y.length - 1; k++) if (y[k] > y[i]) i = k; const a = y[i - 1], b = y[i], c = y[i + 1], d = (a - c) / (2 * (a - 2 * b + c) || 1); return { t: (i + d) * dt, h: b - ((a - c) * d) / 4 }; }
export const widthOf = (y, dt) => { let i = 0; y.forEach((v, k) => { if (v > y[i]) i = k; }); const h = y[i] / 2; let a = i, b = i; while (a > 0 && y[a] > h) a--; while (b < y.length - 1 && y[b] > h) b++; return (b - (h - y[b]) / (y[b - 1] - y[b]) - (a + (h - y[a]) / (y[a + 1] - y[a]))) * dt; };

/* Spectral ratio of two noisy records: a 5-Hz Ricker pulse of height 1, 1024 samples of 0.01 s, loss exp(-pi f / Q) over 1 s of travel */
export const PAIR = { n: 1024, dt: 0.01, f0: 5, T: 1 };
const RICK = (() => { const { n, dt, f0 } = PAIR, re = new Float64Array(n), im = new Float64Array(n); for (let i = 0; i < n; i++) { const q = (Math.PI * f0 * (i * dt - 2)) ** 2; re[i] = (1 - 2 * q) * Math.exp(-q); } fft(re, im); return { re, im }; })();
export const binOf = (f) => Math.round(f * PAIR.n * PAIR.dt), freqOf = (k) => k / (PAIR.n * PAIR.dt);
/** Two records in the frequency domain, bins a..b: signal plus white noise of the given standard deviation per sample. */
export function pair(Q, noise, r, a = 0, b = PAIR.n / 2) { const m = b - a + 1, s = noise * Math.sqrt(PAIR.n / 2), one = [new Float64Array(m), new Float64Array(m)], two = [new Float64Array(m), new Float64Array(m)]; for (let k = a, i = 0; k <= b; k++, i++) { const l = Math.exp((-Math.PI * freqOf(k) * PAIR.T) / Q); one[0][i] = RICK.re[k] + s * r.normal(); one[1][i] = RICK.im[k] + s * r.normal(); two[0][i] = l * RICK.re[k] + s * r.normal(); two[1][i] = l * RICK.im[k] + s * r.normal(); } return { one, two }; }
/** Log ratio of the amplitudes and the straight line through it: 1/Q = -slope / (pi T). */
export function ratioFit({ one, two }, a, first = 0, last = one[0].length - 1) { let n = 0, x = 0, y = 0, xx = 0, xy = 0; const rows = []; for (let i = first; i <= last; i++) { const f = freqOf(a + i), v = 0.5 * Math.log((two[0][i] ** 2 + two[1][i] ** 2) / (one[0][i] ** 2 + one[1][i] ** 2)); rows.push([f, v]); n++; x += f; y += v; xx += f * f; xy += f * v; } const slope = (n * xy - x * y) / (n * xx - x * x); return { rows, slope, cut: (y - slope * x) / n, loss: -slope / (Math.PI * PAIR.T) }; }
export const trials = (Q, noise, a, b, count, seed) => { const r = random(seed); return Float64Array.from({ length: count }, () => ratioFit(pair(Q, noise, r, a, b), a).loss); };
export const toTime = (one) => { const n = PAIR.n, re = new Float64Array(n), im = new Float64Array(n); for (let k = 0; k <= n / 2; k++) { re[k] = one[0][k]; im[k] = k && k < n / 2 ? one[1][k] : 0; if (k && k < n / 2) { re[n - k] = re[k]; im[n - k] = -im[k]; } } fft(re, im, true); return re; };

/* The radial mode dying away */
export const F0S0 = 0.81439e-3; // Hz
/** Straight line through the logarithm of the amplitude: Q = pi f / rate. Also the misfit of a power law in time, as a rival. */
export function ringDown(rows, f = F0S0) { const line = (x, y) => { const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; let a = 0, b = 0; x.forEach((v, i) => { a += (v - mx) * (y[i] - my); b += (v - mx) ** 2; }); const s = a / b, c = my - s * mx, r = Math.sqrt(x.reduce((q, v, i) => q + (y[i] - c - s * v) ** 2, 0) / (n - 2)); return { s, c, r, se: r / Math.sqrt(b) }; }; const y = rows.map((q) => Math.log(q[1])), e = line(rows.map((q) => q[0]), y), p = line(rows.map((q) => Math.log(q[0])), y), Q = (-Math.PI * f * DAY) / e.s; return { ...e, Q, err: (Q * e.se) / Math.abs(e.s), power: p }; }
/** Q read from the width at half power of the peak of a Hann-tapered record of the given length, when the true value is Q. */
export function widthQ(Q, hours, f = F0S0) { const T = hours * 3600, n = 400, d = (Math.PI * f * T) / Q, P = (x) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, w = (0.5 - 0.5 * Math.cos(TAU * u)) * Math.exp(-d * u); a += w * Math.cos(TAU * x * u); b += w * Math.sin(TAU * x * u); } return a * a + b * b; }; const h = P(0) / 2; let a = 0, b = 2 + d; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (P(m) > h) a = m; else b = m; } return (f * T) / (2 * a); }

/* ── 7.9 Source, Earth, instrument ── */
export const REC = { n: 4096, dt: 0.05 }, DEC = { n: 1024, dt: 0.1 };
/** Pendulum of own period T0 and damping h: its reading for a ground displacement, s^2 / (s^2 + 2 h w0 s + w0^2). */
export function pendulum(sr, si, T0, h, z) { const w = TAU / T0, a = sr * sr - si * si, b = 2 * sr * si, c = a + 2 * h * w * sr + w * w, d = b + 2 * h * w * si, m = c * c + d * d; z[0] = (a * c + b * d) / m; z[1] = (b * c - a * d) / m; return z; }
export const pendulumAt = (f, T0, h = 0.7) => { const z = pendulum(0, TAU * f, T0, h, [0, 0]); return Math.hypot(z[0], z[1]); };
/** Seismogram: spikes [time, strength] of the Earth, triangle source (list of shocks), and the pendulum (T0 = 0: none). */
export function seismogram({ half, shocks = [[0, 1]], spikes, T0 = 0, h = 0.7 }, n = REC.n, dt = REC.dt) { const a = [0, 0], b = [0, 0], sum = (list, sr, si) => { let x = 0, y = 0; for (const [t, k] of list) { const e = k * Math.exp(-sr * t); x += e * Math.cos(si * t); y -= e * Math.sin(si * t); } return [x, y]; }, mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
  return fromTransform((sr, si, z) => { triangle(sr, si, half, a); let p = mul(mul(a, sum(shocks, sr, si)), sum(spikes, sr, si)); if (T0) p = mul(p, pendulum(sr, si, T0, h, b)); z[0] = p[0]; z[1] = p[1]; }, n, dt, 10); }
export const triangleAt = (f, half) => (f ? (Math.sin(Math.PI * f * half) / (Math.PI * f * half)) ** 2 : 1);
/** One deconvolution problem on 1024 samples of 0.1 s: sampled triangle of unit sum, spikes on the grid, a Gaussian low-pass (a = 2) on estimate and truth alike. */
export function problem(half, spikes, guess = half) {
  const { n, dt } = DEC, tri = (h) => { const re = new Float64Array(n), im = new Float64Array(n); let s = 0; for (let i = 0; i * dt < 2 * h - 1e-9 || i < 2; i++) { re[i] = Math.max(0, 1 - Math.abs(i * dt - h) / h); s += re[i]; } if (!s) { re[0] = 1; s = 1; } for (let i = 0; i < n; i++) re[i] /= s; fft(re, im); return { re, im }; };
  const g = { re: new Float64Array(n), im: new Float64Array(n) }; for (const [t, k] of spikes) g.re[Math.round(t / dt)] += k; fft(g.re, g.im); const S = tri(half), A = guess === half ? S : tri(guess), d = { re: new Float64Array(n), im: new Float64Array(n) }, G = new Float64Array(n), pow = new Float64Array(n); let top = 0;
  for (let k = 0; k < n; k++) { const f = Math.min(k, n - k) / (n * dt); G[k] = Math.exp(-((TAU * f) ** 2) / 16); d.re[k] = g.re[k] * S.re[k] - g.im[k] * S.im[k]; d.im[k] = g.re[k] * S.im[k] + g.im[k] * S.re[k]; pow[k] = A.re[k] ** 2 + A.im[k] ** 2; top = Math.max(top, pow[k]); }
  const clean = Float64Array.from(d.re), ci = Float64Array.from(d.im); fft(clean, ci, true); const ref = { re: g.re.map((x, k) => x * G[k]), im: g.im.map((x, k) => x * G[k]) }, size = ref.re.reduce((q, x, k) => q + x * x + ref.im[k] ** 2, 0), truth = Float64Array.from(ref.re), ti = Float64Array.from(ref.im); fft(truth, ti, true);
  return { S, A, d, G, pow, top, clean, ref, size, truth, peak: Math.max(...clean.map(Math.abs)) };
}
/** Transform of white noise of standard deviation s: complex values for bins 0..n/2. */
export function noiseBins(s, r, n = DEC.n) { const re = new Float64Array(n / 2 + 1), im = new Float64Array(n / 2 + 1), q = s * Math.sqrt(n / 2); for (let k = 0; k <= n / 2; k++) { const edge = k === 0 || k === n / 2; re[k] = q * r.normal() * (edge ? Math.SQRT2 : 1); im[k] = edge ? 0 : q * r.normal(); } return { re, im }; }
/** Relative error of the water-level estimate H = D conj(S) / max(|S|^2, k^2 max|S|^2) for one noise draw (Parseval, no inverse transform). */
export function errorOf(P, k, N) { const n = DEC.n, floor = k * k * P.top; let e = 0; for (let j = 0; j <= n / 2; j++) { const q = P.G[j] / Math.max(P.pow[j], floor), a = P.d.re[j] + N.re[j], b = P.d.im[j] + N.im[j], x = q * (a * P.A.re[j] + b * P.A.im[j]) - P.ref.re[j], y = q * (b * P.A.re[j] - a * P.A.im[j]) - P.ref.im[j]; e += (j === 0 || j === n / 2 ? 1 : 2) * (x * x + y * y); } return Math.sqrt(e / P.size); }
export function recover(P, k, N) { const n = DEC.n, floor = k * k * P.top, re = new Float64Array(n), im = new Float64Array(n); for (let j = 0; j <= n / 2; j++) { const q = P.G[j] / Math.max(P.pow[j], floor), a = P.d.re[j] + N.re[j], b = P.d.im[j] + N.im[j]; re[j] = q * (a * P.A.re[j] + b * P.A.im[j]); im[j] = q * (b * P.A.re[j] - a * P.A.im[j]); if (j && j < n / 2) { re[n - j] = re[j]; im[n - j] = -im[j]; } } fft(re, im, true); return re; }
export function noisy(P, N) { const n = DEC.n, re = new Float64Array(n), im = new Float64Array(n); for (let j = 0; j <= n / 2; j++) { re[j] = P.d.re[j] + N.re[j]; im[j] = P.d.im[j] + N.im[j]; if (j && j < n / 2) { re[n - j] = re[j]; im[n - j] = -im[j]; } } fft(re, im, true); return re; }
export const LEVELS = Array.from({ length: 25 }, (_, i) => 10 ** (-6 + i / 4));
/** Error against water level: [level, 10%, median, 90%] over `count` noise draws. */
export function errorCurve(P, s, count, seed, levels = LEVELS) { const r = random(seed), N = Array.from({ length: count }, () => noiseBins(s, r)); return levels.map((k) => { const e = N.map((q) => errorOf(P, k, q)); return [k, share(e, 0.1), share(e, 0.5), share(e, 0.9)]; }); }

/* ── 7.10 Tomography with straight rays ── */
export const BLOCK = 20, SPEED = 8; // km, km/s
/** Rays that rise at the angles (degrees) to stations every half block; row = path length (km) in each block. wrap: the model repeats sideways. centre: remove each event's mean (origin time unknown). */
export function rays(nx, nz, angles, { wrap = false, centre = true } = {}) {
  const sta = Array.from({ length: 2 * nx }, (_, i) => 0.25 + i / 2), N = nx * nz, G = [], raw = [], path = [];
  for (const a of angles) { const t = Math.tan(a * RAD), long = BLOCK / Math.cos(a * RAD), set = sta.map((x0) => { const g = new Float64Array(N); for (let k = 0; k < nz; k++) { const p = x0 + t * k, q = p + t; const lo = Math.min(p, q), hi = Math.max(p, q); for (let i = Math.floor(lo); i <= Math.floor(hi); i++) { const part = hi - lo < 1e-12 ? 1 : (Math.min(hi, i + 1) - Math.max(lo, i)) / (hi - lo); if (part <= 0) continue; const c = wrap ? ((i % nx) + nx) % nx : i; if (c >= 0 && c < nx) g[k * nx + c] += part * long; } } path.push([x0, x0 + t * nz]); return g; }), mean = new Float64Array(N); for (const g of set) for (let j = 0; j < N; j++) mean[j] += g[j] / set.length; for (const g of set) { raw.push(g); G.push(centre ? g.map((x, j) => x - mean[j]) : g); } }
  return { nx, nz, G, raw, path, stations: sta.length };
}
/** Eigenvalues (ascending) and eigenvectors (columns of V, stored V[row][k]) of a symmetric matrix: Householder, then QL. */
export function eigen(A) {
  const n = A.length, V = A.map((r) => Float64Array.from(r)), d = Float64Array.from(V[n - 1]), e = new Float64Array(n);
  for (let i = n - 1; i > 0; i--) { let scale = 0, h = 0; for (let k = 0; k < i; k++) scale += Math.abs(d[k]); if (scale === 0) { e[i] = d[i - 1]; for (let j = 0; j < i; j++) { d[j] = V[i - 1][j]; V[i][j] = 0; V[j][i] = 0; } } else { for (let k = 0; k < i; k++) { d[k] /= scale; h += d[k] * d[k]; } let f = d[i - 1], g = f > 0 ? -Math.sqrt(h) : Math.sqrt(h); e[i] = scale * g; h -= f * g; d[i - 1] = f - g; for (let j = 0; j < i; j++) e[j] = 0; for (let j = 0; j < i; j++) { f = d[j]; V[j][i] = f; g = e[j] + V[j][j] * f; for (let k = j + 1; k < i; k++) { g += V[k][j] * d[k]; e[k] += V[k][j] * f; } e[j] = g; } f = 0; for (let j = 0; j < i; j++) { e[j] /= h; f += e[j] * d[j]; } const hh = f / (h + h); for (let j = 0; j < i; j++) e[j] -= hh * d[j]; for (let j = 0; j < i; j++) { f = d[j]; g = e[j]; for (let k = j; k < i; k++) V[k][j] -= f * e[k] + g * d[k]; d[j] = V[i - 1][j]; V[i][j] = 0; } } d[i] = h; }
  for (let i = 0; i < n - 1; i++) { V[n - 1][i] = V[i][i]; V[i][i] = 1; const h = d[i + 1]; if (h !== 0) { for (let k = 0; k <= i; k++) d[k] = V[k][i + 1] / h; for (let j = 0; j <= i; j++) { let g = 0; for (let k = 0; k <= i; k++) g += V[k][i + 1] * V[k][j]; for (let k = 0; k <= i; k++) V[k][j] -= g * d[k]; } } for (let k = 0; k <= i; k++) V[k][i + 1] = 0; } for (let j = 0; j < n; j++) { d[j] = V[n - 1][j]; V[n - 1][j] = 0; } V[n - 1][n - 1] = 1; e[0] = 0;
  for (let i = 1; i < n; i++) e[i - 1] = e[i]; e[n - 1] = 0; let f = 0, tst = 0; const eps = 2 ** -52;
  for (let l = 0; l < n; l++) { tst = Math.max(tst, Math.abs(d[l]) + Math.abs(e[l])); let m = l; while (m < n - 1 && Math.abs(e[m]) > eps * tst) m++; if (m > l) { let it = 0; do { let g = d[l], p = (d[l + 1] - g) / (2 * e[l]), r = Math.hypot(p, 1); if (p < 0) r = -r; d[l] = e[l] / (p + r); d[l + 1] = e[l] * (p + r); const dl1 = d[l + 1]; let h = g - d[l]; for (let i = l + 2; i < n; i++) d[i] -= h; f += h; p = d[m]; let c = 1, c2 = 1, c3 = 1, s = 0, s2 = 0; const el1 = e[l + 1]; for (let i = m - 1; i >= l; i--) { c3 = c2; c2 = c; s2 = s; g = c * e[i]; h = c * p; r = Math.hypot(p, e[i]); e[i + 1] = s * r; s = e[i] / r; c = p / r; p = c * d[i] - s * g; d[i + 1] = h + s * (c * g + s * d[i]); for (let k = 0; k < n; k++) { const row = V[k]; h = row[i + 1]; row[i + 1] = s * row[i] + c * h; row[i] = c * row[i] - s * h; } } p = (-s * s2 * c3 * el1 * e[l]) / dl1; e[l] = s * p; d[l] = c * p; } while (Math.abs(e[l]) > eps * tst && ++it < 60); } d[l] += f; e[l] = 0; }
  return { d, V };
}
/** Everything the damped solution needs, once per ray geometry: G'G and its eigenvectors. */
export function system(R) { const N = R.nx * R.nz, H = Array.from({ length: N }, () => new Float64Array(N)); for (const g of R.G) for (let i = 0; i < N; i++) { const a = g[i]; if (a) for (let j = i; j < N; j++) H[i][j] += a * g[j]; } for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) H[i][j] = H[j][i]; const { d, V } = eigen(H), top = Math.max(...d); for (let i = 0; i < N; i++) if (d[i] < 1e-12 * top) d[i] = 0; return { ...R, N, d, V, rank: d.reduce((q, x) => q + (x > 0 ? 1 : 0), 0) }; }
export const times = (G, m) => Float64Array.from(G, (g) => { let s = 0; for (let j = 0; j < m.length; j++) s += g[j] * m[j]; return s; });
const project = (S, m) => { const c = new Float64Array(S.N); for (let i = 0; i < S.N; i++) if (m[i]) for (let k = 0; k < S.N; k++) c[k] += S.V[i][k] * m[i]; return c; }, compose = (S, c) => Float64Array.from({ length: S.N }, (_, i) => { let s = 0; for (let k = 0; k < S.N; k++) s += S.V[i][k] * c[k]; return s; });
/** Damped least squares, m = (G'G + eps^2 I)^-1 G'd. Directions the data do not touch stay zero even without damping. */
export function solve(S, data, eps) { const b = new Float64Array(S.N); S.G.forEach((g, i) => { for (let j = 0; j < S.N; j++) b[j] += g[j] * data[i]; }); const c = project(S, b); return compose(S, c.map((x, k) => (S.d[k] > 0 ? x / (S.d[k] + eps * eps) : 0))); }
/** R m: what the method returns for a model m with perfect data. */
export const blurred = (S, m, eps) => compose(S, project(S, m).map((x, k) => (S.d[k] > 0 ? (x * S.d[k]) / (S.d[k] + eps * eps) : 0)));
export const counted = (S, eps) => S.d.reduce((q, x) => q + (x > 0 ? x / (x + eps * eps) : 0), 0); // trace of R
/** Expected root-mean-square error of the blocks: what damping and blind directions lose, and what the noise adds. */
export function expected(S, m, eps, sigma) { const c = project(S, m); let bias = 0, noise = 0; for (let k = 0; k < S.N; k++) { const x = S.d[k], w = x > 0 ? 1 / (x + eps * eps) : 0; bias += ((1 - x * w) * c[k]) ** 2; noise += x * w * w; } return { bias: Math.sqrt(bias / S.N), noise: sigma * Math.sqrt(noise / S.N), all: Math.sqrt((bias + sigma * sigma * noise) / S.N) }; }
/** Error (standard deviation) that the noise gives to a weighted sum of blocks w'm. */
export function noiseOf(S, w, eps, sigma) { const c = project(S, w); let q = 0; for (let k = 0; k < S.N; k++) if (S.d[k] > 0) q += (S.d[k] * c[k] * c[k]) / (S.d[k] + eps * eps) ** 2; return sigma * Math.sqrt(q); }
/** Size (km) of the smear r around block b: root-mean-square distance, weighted by r squared. */
export function smear(S, r, b) { const x = b % S.nx, z = Math.floor(b / S.nx); let a = 0, w = 0; for (let j = 0; j < S.N; j++) { const q = r[j] * r[j]; w += q; a += q * (((j % S.nx) - x) ** 2 + (Math.floor(j / S.nx) - z) ** 2); } return BLOCK * Math.sqrt(a / w); }
export const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
export const spread = (n, most) => Array.from({ length: n }, (_, i) => -most + (2 * most * i) / (n - 1));
/** Test patterns on nx by nz blocks, values -1, 0 or 1. */
export const PATTERNS = { fine: (i, k) => ((i + k) % 2 ? -1 : 1), coarse: (i, k) => ((Math.floor(i / 2) + Math.floor(k / 2)) % 2 ? -1 : 1), layer: (i, k) => (k === 3 ? 1 : 0), column: (i) => (i === 5 ? 1 : 0) };
export const pattern = (name, nx, nz) => Float64Array.from({ length: nx * nz }, (_, j) => PATTERNS[name](j % nx, Math.floor(j / nx)));
