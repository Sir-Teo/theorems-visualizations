// Models for WAVES 7.9–7.11: grating sums, stacks of planes, complementary screens. No graphics here.
import { LINES, GRATINGS, PARIS, SODIUM, BRAGG } from './ch07c.data.shared.js';

export const TAU = 2 * Math.PI, RAD = Math.PI / 180;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const seeded = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());

/* ── 7.9 gratings ── */
/** Brightness of N equal point slits, main peaks scaled to 1; p = (period/λ) sin θ, whole numbers at the main peaks. */
export function comb(N, p) { const q = p - Math.round(p), s = Math.sin(Math.PI * q); return Math.abs(s) < 1e-9 ? 1 : (Math.sin(Math.PI * N * q) / (N * s)) ** 2; }
/** Height of the largest small peak between two main peaks (main = 1); 0 for N = 2. */
export function sidePeak(N) { if (N < 3) return 0; let a = 1 / N, b = 2 / N; for (let i = 0; i < 60; i++) { const c = a + 0.382 * (b - a), d = b - 0.382 * (b - a); if (comb(N, c) > comb(N, d)) b = d; else a = c; } return comb(N, (a + b) / 2); }
export const TOTAL = 48, PITCH = 3; // widths in wavelengths used in the first mode
export const pitch = (N, keep) => (keep === 'width' ? TOTAL / N : PITCH);
/** First main peak at the side, and how far from it the first darkness lies, for N slits of period d (in wavelengths). */
export function firstPeak(N, d) { const s = 1 / d, ds = 1 / (N * d); return { s, ds, angle: Math.asin(s) / RAD, half: (Math.asin(s) - Math.asin(s - ds)) / RAD }; }

/** Displacements of N lines, in periods. kind: 'none'; 'each' (every line off on its own); 'sum' (every gap off, so that errors add up). */
export function ruling(N, kind, size, seed) { const e = new Float64Array(N); if (kind === 'none' || !size) return e; const r = seeded(seed); let at = 0; for (let n = 0; n < N; n++) { const z = size * normal(r); at += z; e[n] = kind === 'each' ? z : at; } return e; }
/** Brightness (perfect main peak = 1) in order m, at apparent wavelength x = d sin θ / m, for light of wavelength l.
 *  With errors the sum over the lines is taken by an FFT on a fine grid and read off with a cubic through four points. */
export function lineShape(N, m, errors, fft) {
  if (errors.every((e) => e === 0)) return (x, l) => comb(N, m * (x / l - 1));
  const L = 32768, re = new Float64Array(L), im = new Float64Array(L), mid = N >> 1; for (let n = 0; n < N; n++) { const k = (n - mid + L) % L, f = TAU * m * errors[n]; re[k] = Math.cos(f) / N; im[k] = -Math.sin(f) / N; } fft(re, im);
  const read = (g, k, t) => { const a = g[(k - 1 + L) % L], b = g[(k + L) % L], c = g[(k + 1 + L) % L], d = g[(k + 2 + L) % L]; return (-a * t * (t - 1) * (t - 2)) / 6 + (b * (t + 1) * (t - 1) * (t - 2)) / 2 - (c * (t + 1) * t * (t - 2)) / 2 + (d * (t + 1) * t * (t - 1)) / 6; };
  return (x, l) => { const p = m * (x / l - 1) * L, k = Math.floor(p), t = p - k; return read(re, k, t) ** 2 + read(im, k, t) ** 2; };
}
/** The pair seen by a grating: rows [x, line 1, line 2, sum]; dip = lowest point between the two highest points, divided by the lower of these. */
export function pair(shape, lo = 588, hi = 590.6, n = 260) {
  const [a, b] = SODIUM, mid = (a + b) / 2, both = (x) => shape(x, a) + shape(x, b), rows = seq(lo, hi, n, (x) => { const p = shape(x, a), q = shape(x, b); return [x, p, q, p + q]; });
  const top = (u, w) => { let best = [0, -1]; for (let i = 0; i <= 60; i++) { const x = u + ((w - u) * i) / 60, y = both(x); if (y > best[1]) best = [x, y]; } return best; }, p = top(a - 0.3, mid), q = top(mid, b + 0.3); let low = Infinity; for (let i = 0; i <= 60; i++) low = Math.min(low, both(p[0] + ((q[0] - p[0]) * i) / 60));
  return { rows, peak: Math.max(p[1], q[1]), dip: Math.min(1, low / Math.min(p[1], q[1])) };
}
export const NEED = (SODIUM[0] + SODIUM[1]) / 2 / (SODIUM[1] - SODIUM[0]);
/** Angle in order m, for wavelength l (nm) and a grating with k lines per mm; and the angle between the sodium lines in arc minutes. */
export const orderAngle = (l, m, k) => Math.asin((m * l * k) / 1e6);
export const gapAngle = (m, k) => ((orderAngle(SODIUM[1], m, k) - orderAngle(SODIUM[0], m, k)) / RAD) * 60;

const deg = ([d, m, s]) => d + m / 60 + s / 3600;
export const nm = (inch) => inch * PARIS * 1e6;
/** Fraunhofer’s grating No. 1: every measured angle with the wavelength that a chosen distance q (Paris inches) gives from it. */
export const fraunhofer = (q) => Object.entries(LINES).flatMap(([name, list]) => list.map((a, i) => ({ name, m: i + 1, angle: deg(a), l: nm(q * Math.sin(deg(a) * RAD)) / (i + 1) })));
export const DISTANCE = { period: (g) => g[0] + g[1], gap: (g) => g[0], wire: (g) => g[1] };
/** Ten gratings: distance chosen × sine of the first D angle; the sine follows from the product that Fraunhofer printed. */
export const tenGratings = (use) => GRATINGS.map((g, i) => ({ no: i + 1, period: (g[0] + g[1]) * PARIS * 1000, gap: g[0] * PARIS * 1000, wire: g[1] * PARIS * 1000, l: nm(DISTANCE[use](g) * ((g[2] * 1e-8) / (g[0] + g[1]))) }));

/* ── 7.10 planes ── */
export const ROCK = 2.82; // spacing of the cube planes of rock salt, ångström
/** Random displacement of each plane along the normal, in spacings. */
export const jitter = (N, size, seed) => { const r = seeded(seed); return Float64Array.from({ length: N }, () => size * normal(r)); };
/** Sum of the waves of N planes; q = 2 d sin θ / λ, the extra path per plane in wavelengths. */
export function planes(N, q, off) { let re = 0, im = 0; const chain = [[0, 0]]; for (let n = 0; n < N; n++) { const f = TAU * q * (n + (off ? off[n] : 0)); re += Math.cos(f); im += Math.sin(f); chain.push([re, im]); } return { chain, I: (re * re + im * im) / (N * N) }; }
export const extra = (theta, l, d = ROCK) => (2 * d * Math.sin(theta * RAD)) / l;
/** Angles of all orders that exist. */
export const orders = (l, d = ROCK) => { const out = []; for (let n = 1; (n * l) / (2 * d) <= 1 + 1e-12; n++) out.push(Math.asin(Math.min(1, (n * l) / (2 * d))) / RAD); return out; };
/** Scan over the angle: an even grid and extra points about every order, so that no peak falls between two points. */
export function scan(N, l, off, from = 2, to = 89) { const t = seq(from, to, 480); for (let n = 1; n < (2 * ROCK) / l + 3 / N; n++) for (let j = -18; j <= 18; j++) { const s = ((n + j / (6 * N)) * l) / (2 * ROCK); if (s > 0 && s < 1) t.push(Math.asin(s) / RAD); } return t.filter((x) => x >= from && x <= to).sort((a, b) => a - b).map((x) => [x, planes(N, extra(x, l), off).I]); }
/** Spacing of the cube planes from counting atoms: NaCl, 58.44 g/mol, 2.17 g/cm³, half a formula unit to each small cube. NA in 1e23 per mol. */
export const spacing = (NA) => Math.cbrt(58.44 / 2 / (NA * 1e23) / 2.17) * 1e8;
/** The three angles of the Braggs: wavelength from each, best common one, and the misses in degrees of two rules: sines, or angles, in the ratio 1 : 2 : 3. */
export function braggs(d) {
  const t = BRAGG.angles, s = t.map((a) => Math.sin(a * RAD)), slope = s.reduce((a, x, i) => a + (i + 1) * x, 0) / 14, even = t.reduce((a, x, i) => a + (i + 1) * x, 0) / 14;
  return { each: s.map((x, i) => (2 * d * x) / (i + 1)), best: 2 * d * slope, missSine: t.map((a, i) => a - Math.asin((i + 1) * slope) / RAD), missAngle: t.map((a, i) => a - (i + 1) * even), even };
}
/** Repeat with two layers: strengths 1 and w, the second at the part t of the repeat. Wave of one repeat, at extra path q per repeat. */
export const motif = (q, t, w) => [1 + w * Math.cos(TAU * q * t), w * Math.sin(TAU * q * t)];
export const strength = (n, t, w) => { const [a, b] = motif(n, t, w); return (a * a + b * b) / (1 + w) ** 2; };
/** Scan of N such repeats, layer by layer; 1 = everything in step. */
export const motifScan = (N, t, w, from = 0.5, to = 6.5, n = 960) => seq(from, to, n, (q) => { let re = 0, im = 0; for (let k = 0; k < N; k++) { const a = TAU * q * k, b = TAU * q * (k + t); re += Math.cos(a) + w * Math.cos(b); im += Math.sin(a) + w * Math.sin(b); } return [q, (re * re + im * im) / (N * (1 + w)) ** 2]; });

/* ── 7.11 complementary screens ── */
export const sinc = (x) => (Math.abs(x) < 1e-6 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
/** Bessel functions of order 0 and 1: Bessel’s integral up to 25, then the large-x series (error below 2e-6). */
export function bessel(k, x) { if (x > 25) { const u = 4 * k * k, f = x - (0.5 * k + 0.25) * Math.PI, z = 8 * x; return Math.sqrt(2 / (Math.PI * x)) * (Math.cos(f) * (1 - ((u - 1) * (u - 9)) / (2 * z * z)) - Math.sin(f) * ((u - 1) / z - ((u - 1) * (u - 9) * (u - 25)) / (6 * z ** 3))); } const n = 40; let s = 0; for (let i = 0; i < n; i++) { const t = (Math.PI * (i + 0.5)) / n; s += Math.cos(k * t - x * Math.sin(t)); } return s / n; }
/** Far field of a round opening of diameter 1 (its area at the centre), against u = sin θ / λ in units of 1/diameter. */
let JINC; const STEP = 1 / 256;
export function jinc(u) { u = Math.abs(u); if (u >= 7.9) return bessel(1, Math.PI * u) / (2 * u); JINC ??= Float64Array.from({ length: 2050 }, (_, i) => (i ? bessel(1, Math.PI * i * STEP) / (2 * i * STEP) : Math.PI / 4)); const p = u / STEP, i = Math.floor(p); return JINC[i] + (p - i) * (JINC[i + 1] - JINC[i]); }
/** Free beam in the far field. s = width: soft beam exp(−πr²/s²), or a beam with a sharp round edge of diameter s. */
export const beamFar = (r, s, sharp) => (sharp ? s * s * jinc(r * s) : s * s * Math.exp(-Math.PI * s * s * r * r));
const lit = (x, y, s, sharp) => (sharp ? (x * x + y * y <= (s * s) / 4 ? 1 : 0) : Math.exp((-Math.PI * (x * x + y * y)) / (s * s)));
/** Grains of dust: 15 discs of diameter 1 in a circle of radius 6, none touching. */
export const GRAINS = (() => { const r = seeded(5), out = []; while (out.length < 15) { const a = TAU * r(), q = 6 * Math.sqrt(r()), x = q * Math.cos(a), y = q * Math.sin(a); if (out.every(([u, w]) => Math.hypot(u - x, w - y) > 1.15)) out.push([x, y]); } return out; })();
const INSIDE = { bar: (x, y) => Math.abs(x) <= 0.5 && Math.abs(y) <= 1, triangle: (x, y) => y >= -0.6 && y <= 1.732 * (0.7 - Math.abs(x)) - 0.6, disc: (x, y) => x * x + y * y <= 0.25 };
export const SPAN = 2, GRID = 200; // the picture reaches a sin θ/λ = ±2 in steps of 0.02
/** Far field of an opening, lit by the beam, on the grid of the picture: [re, im] at (i, j). */
export function openingFar(shape, s, sharp) {
  const n = GRID + 1, last = n * n - 1, rows = GRID / 2, re = new Float64Array(n * n), im = new Float64Array(n * n), at = (i) => -SPAN + (2 * SPAN * i) / GRID;
  // an opening without phase plates: the field at −u is the conjugate of the field at u, so half the rows are enough
  const mirror = () => { for (let k = rows * n + n; k <= last; k++) { re[k] = re[last - k]; im[k] = -im[last - k]; } return { re, im }; };
  if (shape === 'dust') {
    const parts = GRAINS.map(([x, y]) => ({ g: lit(x, y, s, sharp), cx: seq(0, GRID, GRID, (i) => Math.cos(TAU * at(i) * x)), sx: seq(0, GRID, GRID, (i) => Math.sin(TAU * at(i) * x)), cy: seq(0, GRID, GRID, (i) => Math.cos(TAU * at(i) * y)), sy: seq(0, GRID, GRID, (i) => Math.sin(TAU * at(i) * y)) }));
    for (let j = 0; j <= rows; j++) for (let i = 0; i < n; i++) { let a = 0, b = 0; for (const p of parts) { a += p.g * (p.cx[i] * p.cy[j] - p.sx[i] * p.sy[j]); b -= p.g * (p.sx[i] * p.cy[j] + p.cx[i] * p.sy[j]); } const f = jinc(Math.hypot(at(i), at(j))); re[j * n + i] = a * f; im[j * n + i] = b * f; }
    return mirror();
  }
  // sum over small squares; each square is weighted by the part of it that is open and by the beam at its centre
  const K = 48, h = 2.4 / K, inside = INSIDE[shape], col = [];
  for (let q = 0; q < K; q++) { const y = -1.2 + (q + 0.5) * h, row = new Float64Array(K); let any = false; for (let p = 0; p < K; p++) { const x = -1.2 + (p + 0.5) * h; let c = 0; for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) if (inside(x + ((a + 0.5) / 6 - 0.5) * h, y + ((b + 0.5) / 6 - 0.5) * h)) c++; row[p] = (c / 36) * h * h * lit(x, y, s, sharp); any ||= c > 0; } if (any) col.push([y, row]); }
  const px = seq(0, K - 1, K - 1, (p) => -1.2 + (p + 0.5) * h), C = px.map((x) => Float64Array.from({ length: n }, (_, i) => Math.cos(TAU * at(i) * x))), S = px.map((x) => Float64Array.from({ length: n }, (_, i) => Math.sin(TAU * at(i) * x)));
  for (const [y, row] of col) { const a = new Float64Array(n), b = new Float64Array(n); for (let p = 0; p < K; p++) if (row[p]) for (let i = 0; i < n; i++) { a[i] += row[p] * C[p][i]; b[i] -= row[p] * S[p][i]; } for (let j = 0; j <= rows; j++) { const c = Math.cos(TAU * at(j) * y), d = -Math.sin(TAU * at(j) * y), o = j * n; for (let i = 0; i < n; i++) { re[o + i] += a[i] * c - b[i] * d; im[o + i] += a[i] * d + b[i] * c; } } }
  for (let j = 0; j <= rows; j++) for (let i = 0; i < n; i++) { const f = sinc(at(i) * h) * sinc(at(j) * h); re[j * n + i] *= f; im[j * n + i] *= f; }
  return mirror();
}

/** Slit of width 1 and the wire that fills it, in a soft beam 20 wide, plane wave front at the screen. F = a²/(λL).
 *  The slit is summed over the opening, the wire over everything else (with an FFT), the free beam from its closed formula: three separate calculations.
 *  The wire is known at whole multiples of dx only; use such positions. */
export const WIDE = 20;
export function screens(fft, F) {
  const N = 65536, m = 640, h = 1 / m, re = new Float64Array(N), im = new Float64Array(N), half = N / 2;
  for (let k = 0; k < N; k++) { const j = k < half ? k : k - N, y = j * h, a = Math.abs(j); if (a < m / 2 || Math.abs(y) > 46) continue; const w = (a === m / 2 ? 0.5 : 1) * h * Math.exp((-Math.PI * y * y) / (WIDE * WIDE)), f = Math.PI * F * y * y; re[k] = w * Math.cos(f); im[k] = w * Math.sin(f); }
  fft(re, im); const dx = 1 / (N * h * F), root = Math.sqrt(F);
  const turn = (a, b, x) => { const f = Math.PI * F * x * x - Math.PI / 4, c = Math.cos(f), s = Math.sin(f); return [root * (a * c - b * s), root * (a * s + b * c)]; };
  const wire = (x) => { const k = Math.min(half - 1, Math.round(Math.abs(x) / dx)); return turn(re[k], im[k], x); };
  const slit = (x) => { const n = 240; let a = 0, b = 0; for (let i = 0; i <= n; i++) { const y = -0.5 + i / n, w = ((i === 0 || i === n ? 1 : i % 2 ? 4 : 2) / (3 * n)) * Math.exp((-Math.PI * y * y) / (WIDE * WIDE)), f = Math.PI * F * y * y - TAU * F * x * y; a += w * Math.cos(f); b += w * Math.sin(f); } return turn(a, b, x); };
  // ∫ exp(−πy²/s² + iπF(x−y)²) dy = p^(−1/2) exp(iπFx² − πF²x²/p) with p = 1/s² − iF
  const free = (x) => { const a = 1 / WIDE ** 2, d = a * a + F * F, er = (-Math.PI * F * F * x * x * a) / d, ei = (-Math.PI * F * F * x * x * F) / d, g = Math.exp(er) * d ** -0.25, f = ei + 0.5 * Math.atan2(F, a); return turn(g * Math.cos(f), g * Math.sin(f), x); };
  return { slit, wire, free, dx };
}
export const power = ([a, b]) => a * a + b * b;
/** Part of the light spread by a disc or hole of diameter D that stays within sin θ = v λ/D (Rayleigh’s formula). */
export const within = (v) => 1 - bessel(0, Math.PI * v) ** 2 - bessel(1, Math.PI * v) ** 2;
