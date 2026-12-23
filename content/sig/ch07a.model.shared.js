// Models for SIG 7.1, 7.2, 7.3, 7.4 and 7.15. No drawing here. Convention of chapter 5: X(ω) = ∫ x(t) e^(−iωt) dt;
// frequencies f = ω/2π in cycles per unit of time. sinc u = sin(πu)/(πu), so sinc n = 0 for every whole n ≠ 0.
import { TIDE, ECG } from './ch07.data.shared.js';

const PI = Math.PI, TAU = 2 * PI;
export const sinc = (u) => (Math.abs(u) < 1e-7 ? 1 : Math.sin(PI * u) / (PI * u));
export const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/* ── 7.1: pulses and impulses on the tide record ── */
/** Height of the sea at t hours: measured at whole hours, straight lines between them. */
export function tide(t) { const i = Math.max(0, Math.min(TIDE.length - 2, Math.floor(t))), f = t - i; return TIDE[i] * (1 - f) + TIDE[i + 1] * f; }
/** Exact integral over [a, b] of g(tide), g of degree ≤ 2: Simpson's rule on each straight piece. */
function pieces(g, a, b) { let s = 0, lo = a; while (lo < b - 1e-12) { const hi = Math.min(b, Math.floor(lo + 1e-9) + 1), m = (lo + hi) / 2; s += ((hi - lo) / 6) * (g(tide(lo)) + 4 * g(tide(m)) + g(tide(hi))); lo = hi; } return s; }
/** Instants of the comb first + kT inside [a, b]. */
export function instants(T, first, a, b) { const out = [], p = ((first % T) + T) % T; for (let k = Math.ceil((a - p) / T - 1e-9); p + k * T <= b + 1e-9; k++) out.push(p + k * T); return out; }
/** Rectangular pulse of width w and height 1/w centred on t0, times the tide: area, and ∫ of the square. */
export const pulse = (t0, w) => ({ area: pieces((x) => x, t0 - w / 2, t0 + w / 2) / w, energy: pieces((x) => x * x, t0 - w / 2, t0 + w / 2) / (w * w) });
/** Integral of the pulse train from the left edge up to t. */
export const runningArea = (ts, w, t) => ts.reduce((s, t0) => (t <= t0 - w / 2 ? s : s + pieces((x) => x, t0 - w / 2, Math.min(t, t0 + w / 2)) / w), 0);
export const EDGE = { left: 1, right: 3, slope: 1 };
/** A signal that is continuous at 0 (a ramp through 2), or one that jumps there from 1 to 3. */
export const edgeSignal = (jump, t) => (jump ? (t < 0 ? EDGE.left : EDGE.right) : 2 + EDGE.slope * t);
/** Area of (pulse of width w, the share `before` of it lying before 0) × signal: the mean of the signal over the pulse. */
export const edgeArea = (jump, w, before) => (jump ? before * EDGE.left + (1 - before) * EDGE.right : 2 + (EDGE.slope * w * (1 - 2 * before)) / 2);

/* ── 7.2: the two sides of the formula, computed apart ── */
export const hat = (f) => Math.max(0, 1 - Math.abs(f));
export const SHAPES = {
  hat: { x: (t) => sinc(t) ** 2, X: (f) => [hat(f), 0], reach: 1 },
  bell: { x: (t) => Math.exp(-PI * t * t), X: (f) => [Math.exp(-PI * f * f), 0], reach: 3 },
  jump: { x: (t) => (t < 0 ? 0 : Math.exp(-t)), X: (f) => { const w = TAU * f, d = 1 + w * w; return [1 / d, -w / d]; }, reach: Infinity },
};
/** Spectrum of x(t − d) at f. */
export function spectrum(shape, f, d = 0) { const [a, b] = SHAPES[shape].X(f), c = Math.cos(TAU * f * d), s = Math.sin(TAU * f * d); return [a * c + b * s, b * c - a * s]; }
/** The copies (1/T) X(f − k/T) that are not zero at f, for a spectrum that ends at ±1. */
export function copiesAt(f, rate, d) { const out = []; for (let k = Math.ceil((f - 1) / rate - 1e-9); k <= Math.floor((f + 1) / rate + 1e-9); k++) { const z = spectrum('hat', f - k * rate, d); if (Math.hypot(...z) > 1e-12) out.push({ k, re: rate * z[0], im: rate * z[1] }); } return out; }
export const total = (parts) => parts.reduce((s, p) => [s[0] + p.re, s[1] + p.im], [0, 0]);
/**
 * Right-hand side: rate · Σ_k X(f − k·rate). The copies of the hat and the bell are 0, or far below rounding, beyond K. Those of the jump (d = 0 only) fade like 1/k:
 * with s = 1 + i2πf and c = 2π·rate a pair ±k adds up to 2s/(s² + c²k²) = 2s/(c²k²) − 2s³/(c⁴k⁴) + …, and the pairs beyond K are added by Euler–Maclaurin.
 */
export function copySum(shape, f, rate, d = 0, K = shape === 'jump' ? 300 : Math.ceil(6 / rate) + 2) {
  let re = 0, im = 0; for (let k = -K; k <= K; k++) { const z = spectrum(shape, f - k * rate, d); re += z[0]; im += z[1]; }
  if (shape === 'jump') { const w = TAU * f, c = TAU * rate, p = (2 / c ** 2) * (1 / K - 1 / (2 * K ** 2) + 1 / (6 * K ** 3)), q = (2 / c ** 4) * (1 / (3 * K ** 3) - 1 / (2 * K ** 4)); re += p - q * (1 - 3 * w * w); im += p * w - q * (3 * w - w ** 3); }
  return [rate * re, rate * im];
}
/** Left-hand side: Σ_{|n| ≤ N} x(nT − d) e^(−i2πfnT). `half` gives a sample that falls on the jump its mean value ½. */
export function sampleSum(shape, f, rate, d, N, half = false) { const T = 1 / rate, x = SHAPES[shape].x, c = Math.cos(TAU * f * T), s = Math.sin(TAU * f * T); let re = x(-d), im = 0, a = 1, b = 0; if (half && shape === 'jump' && d === 0) re = 0.5; for (let n = 1; n <= N; n++) { const q = a * c - b * s; b = b * c + a * s; a = q; const p = x(n * T - d), m = x(-n * T - d); re += (p + m) * a; im += (m - p) * b; } return [re, im]; }

/* ── 7.3: exact rebuilding from samples ── */
/** Three sinc pulses in the band [−B, B], [height, place in units of 1/2B]: finite energy, and a spectrum that does not vanish at the edges. */
export const BURST = [[1, 0.1], [-0.8, 1.05], [0.6, -1.3]];
export const burst = (t, B) => BURST.reduce((s, [a, d]) => s + a * sinc(2 * B * t - d), 0);
export const burstSpectrum = (f, B) => (Math.abs(f) > B + 1e-12 ? [0, 0] : BURST.reduce((s, [a, d]) => [s[0] + (a / (2 * B)) * Math.cos((PI * f * d) / B), s[1] - (a / (2 * B)) * Math.sin((PI * f * d) / B)], [0, 0]));
/** A real signal in the band low ≤ |f| ≤ low + 1, built from the same three pulses. */
export const bandBurst = (t, low) => BURST.reduce((s, [a, d]) => s + a * Math.cos(TAU * (low + 0.5) * (t - d)) * sinc(t - d), 0);
/** Size of its spectrum at f. It depends on f itself, not on the place inside the band. */
export const bandSize = (f, low) => (Math.abs(f) < low - 1e-9 || Math.abs(f) > low + 1 + 1e-9 ? 0 : 0.5 * Math.hypot(BURST.reduce((s, [a, d]) => s + a * Math.cos(TAU * f * d), 0), BURST.reduce((s, [a, d]) => s + a * Math.sin(TAU * f * d), 0)));
/** Real part of ∫_lo^hi e^(i2πfu + iq) df. */
const bandIntegral = (lo, hi, u, q) => (hi - lo) * sinc((hi - lo) * u) * Math.cos(PI * (hi + lo) * u + q);
/**
 * Exact filter output, no cut-off sum. The spectrum is flat, `gain`·Σ a e^(−i2πf·d·unit), on the intervals `bands`; its copies at every multiple of
 * `rate` are added and only the intervals `pass` are kept. The sampling factor 1/T and the filter gain T cancel.
 */
export function filtered(bands, gain, unit, rate, pass) {
  const jobs = []; for (const [lo, hi] of bands) for (const [p, q] of pass) for (let k = Math.ceil((p - hi) / rate - 1e-9); k <= Math.floor((q - lo) / rate + 1e-9); k++) { const a = Math.max(p, lo + k * rate), b = Math.min(q, hi + k * rate); if (b - a > 1e-12) jobs.push([a, b, k * rate]); }
  return (t) => { let s = 0; for (const [a, b, shift] of jobs) for (const [c, d] of BURST) s += c * gain * bandIntegral(a, b, t - d * unit, TAU * shift * d * unit); return s; };
}
export const lowpassed = (B, rate) => filtered([[-B, B]], 1 / (2 * B), 1 / (2 * B), rate, [[-rate / 2, rate / 2]]);
const twoSided = (low) => [[-low - 1, -low], [low, low + 1]];
export const bandpassed = (low, rate) => filtered(twoSided(low), 0.5, 1, rate, twoSided(low));
/** Parts of the band low..low+1 that other copies cover, as separate intervals; `covered` is their total length. */
export function coveredParts(low, rate) {
  const cuts = []; for (const [own, lo] of [[true, low], [false, -low - 1]]) for (let k = -40; k <= 40; k++) { if (own && k === 0) continue; const a = Math.max(low, lo + k * rate), b = Math.min(low + 1, lo + 1 + k * rate); if (b - a > 1e-9) cuts.push([a, b]); }
  const out = []; for (const [a, b] of cuts.sort((p, q) => p[0] - q[0])) { const z = out.at(-1); if (z && a <= z[1]) z[1] = Math.max(z[1], b); else out.push([a, b]); } return out;
}
export const covered = (low, rate) => coveredParts(low, rate).reduce((s, [a, b]) => s + b - a, 0);
/** Symmetric sum Σ_{|n| ≤ N} x(nT) sinc(rate·t − n). */
export function series(x, rate, t, N) { const u = rate * t, m = Math.round(u); if (Math.abs(u - m) < 1e-9) return Math.abs(m) <= N ? x(m / rate) : 0; const s = Math.sin(PI * u) / PI; let sum = 0; for (let n = -N; n <= N; n++) sum += ((n & 1 ? -1 : 1) * x(n / rate)) / (u - n); return s * sum; }
/** What the symmetric sums tend to for cos(2πBt + φ), when 2/3 < rate/2B: the tone, half of it, or its alias. */
export function toneLimit(t, B, rate, phase) { const r = rate / (2 * B); return Math.abs(r - 1) < 1e-9 ? Math.cos(phase) * Math.cos(TAU * B * t) : r > 1 ? Math.cos(TAU * B * t + phase) : Math.cos(TAU * (rate - B) * t - phase); }

/* ── 7.4: the ECG record and errors in the samples ── */
const milli = ECG.codes.map((c) => (c - ECG.zero) / ECG.perMilli);
export const ECG_MEAN = milli.reduce((a, b) => a + b, 0) / milli.length;
export const heart = Float64Array.from(milli, (x) => x - ECG_MEAN); // millivolts from the mean of the ten seconds
/**
 * Rebuild at the measured instants from..to (in 1/360 s, `sub` points per step) from every M-th sample with index first..last.
 * `level` is taken off the samples first and put back afterwards.
 */
export function rebuildHeart(M, first, last, from, to, sub = 1, level = 0) {
  const a = Math.ceil(first / M), b = Math.floor(last / M), out = new Float64Array((to - from) * sub + 1), y = new Float64Array(Math.max(0, b - a + 1)); for (let n = a; n <= b; n++) y[n - a] = (n % 2 ? -1 : 1) * (heart[n * M] - level);
  for (let i = 0; i < out.length; i++) { const j = from * sub + i, u = j / (sub * M), m = Math.round(u); if (j % (sub * M) === 0) { out[i] = m >= a && m <= b ? heart[m * M] : level; continue; } let s = 0; for (let n = 0; n < y.length; n++) s += y[n] / (u - a - n); out[i] = level + (s * Math.sin(PI * u)) / PI; }
  return out;
}
/** Kernel for a rate λ times the critical one, in units of the sampling step: flat up to the band edge, cosine roll-off up to the first copy. λ = 1 is the sinc. */
export function kernel(u, lambda) { const b = 1 - 1 / lambda, q = 2 * b * u, d = 1 - q * q; return Math.abs(d) < 1e-7 ? (b * Math.sin(PI / (2 * b))) / 2 : (sinc(u) * Math.cos(PI * b * u)) / d; }
/** Largest and typical (independent errors of size 1) output error at u from errors on samples −N..N. */
export function gain(lambda, N, u = 0.5) { let s = 0, q = 0; for (let n = -N; n <= N; n++) { const g = kernel(u - n, lambda); s += Math.abs(g); q += g * g; } return { worst: s, random: Math.sqrt(q) }; }
/** Error pattern of size 1 that does most harm half-way between samples 0 and 1. */
export const worstSigns = (lambda, N) => Array.from({ length: 2 * N + 1 }, (_, i) => (kernel(0.5 - (i - N), lambda) < 0 ? -1 : 1));

/** Σ sign_n · kernel(t − n) at the given instants. The cosines are split into parts in t and in n, so that 20,001 samples stay quick. */
export function errorWave(sign, lambda, ts) {
  const N = (sign.length - 1) / 2, b = 1 - 1 / lambda, c = new Float64Array(sign.length), s = new Float64Array(sign.length); for (let i = 0; i < sign.length; i++) { const n = i - N, g = (n % 2 ? -1 : 1) * sign[i]; c[i] = g * Math.cos(PI * b * n); s[i] = g * Math.sin(PI * b * n); }
  return ts.map((t) => { const a = Math.sin(PI * t) / PI, p = a * Math.cos(PI * b * t), q = a * Math.sin(PI * b * t); let sum = 0; for (let i = 0; i < sign.length; i++) { const u = t - (i - N), z = 2 * b * u, d = u * (1 - z * z); sum += Math.abs(d) < 1e-4 ? sign[i] * kernel(u, lambda) : (p * c[i] + q * s[i]) / d; } return [t, sum]; });
}

/* ── 7.15: the shifted pulses as axes ── */
/** Sine integral: power series, then the continued fraction of E1(ix). */
export function Si(x) {
  const a = Math.abs(x), g = x < 0 ? -1 : 1; if (a < 4) { let term = a, s = a; for (let k = 1; k < 40; k++) { term *= (-a * a) / ((2 * k) * (2 * k + 1)); s += term / (2 * k + 1); } return g * s; }
  let br = 1, bi = a, cr = 1e300, ci = 0, m = br * br + bi * bi, dr = br / m, di = -bi / m, hr = dr, hi = di; // modified Lentz
  for (let i = 1; i < 200; i++) { const c = -i * i; br += 2; let pr = c * dr + br, pi = c * di + bi; m = pr * pr + pi * pi; dr = pr / m; di = -pi / m; m = cr * cr + ci * ci; pr = br + (c * cr) / m; pi = bi - (c * ci) / m; cr = pr; ci = pi; const er = cr * dr - ci * di, ei = cr * di + ci * dr; const q = hr * er - hi * ei; hi = hr * ei + hi * er; hr = q; if (Math.abs(er - 1) + Math.abs(ei) < 1e-15) break; }
  return g * (PI / 2 + hi * Math.cos(a) - hr * Math.sin(a));
}
/** ∫_{−R}^{R} sinc(t − p) sinc(t − q) dt by Simpson's rule (step ≤ 1/10), and the exact value over the whole line, sinc(p − q). */
export function innerWindow(p, q, R) { const n = 2 * Math.ceil(R * 10), h = (2 * R) / n; let s = 0; for (let i = 0; i <= n; i++) { const t = -R + i * h; s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * sinc(t - p) * sinc(t - q); } return (s * h) / 3; }
/** The matrix of all such products for the shifts m·gap, |m| ≤ half. */
export function gram(gap, R, half = 3) { const n = 2 * Math.ceil(R * 10), h = (2 * R) / n, size = 2 * half + 1, F = []; for (let m = -half; m <= half; m++) { const f = new Float64Array(n + 1); for (let i = 0; i <= n; i++) f[i] = sinc(-R + i * h - m * gap); F.push(f); } const G = Array.from({ length: size }, () => new Float64Array(size)); for (let a = 0; a < size; a++) for (let b = a; b < size; b++) { let s = 0; const f = F[a], g = F[b]; for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f[i] * g[i]; s += f[0] * g[0] + f[n] * g[n]; G[a][b] = G[b][a] = (s * h) / 3; } return G; }
/** Band-limited test signal (band [−1/2, 1/2]) and its energy, both exact: Σ a_i a_j sinc(d_i − d_j). */
export const MIX = [[1, 0.3], [0.7, 1.75], [-0.9, -1.4]];
export const mix = (t) => MIX.reduce((s, [a, d]) => s + a * sinc(t - d), 0);
export const MIX_ENERGY = MIX.reduce((s, [a, p]) => s + MIX.reduce((r, [b, q]) => r + a * b * sinc(p - q), 0), 0);
/** T Σ_{|n| ≤ N} x(nT)²: the squared length of the coordinate list. */
export function sampleEnergy(T, N) { let s = 0; for (let n = -N; n <= N; n++) s += mix(n * T) ** 2; return T * s; }
/** Rectangle of height 1 and width a, centred on c. */
export const block = (t, a, c) => { const u = Math.abs(t - c) - a / 2; return Math.abs(u) < 1e-9 ? 0.5 : u < 0 ? 1 : 0; };
/** The block after the ideal low-pass of the band [−1/2T, 1/2T]. */
export const lowBlock = (t, T, a, c) => (Si((PI * (t - c + a / 2)) / T) - Si((PI * (t - c - a / 2)) / T)) / PI;
/** Coordinates of the block, Σ over |n| ≤ N: true inner products ⟨x, φ_n⟩ = √T · lowBlock(nT), and √T × raw samples. */
export function blockCoordinates(T, a, c, N) { const out = []; for (let n = -N; n <= N; n++) out.push({ n, inner: Math.sqrt(T) * lowBlock(n * T, T, a, c), sample: Math.sqrt(T) * block(n * T, a, c) }); return out; }
/** Energy of the block inside the band, ∫_{−1/2T}^{1/2T} |X|² df, exact. */
export function blockEnergyIn(T, a) { const s = (PI * a) / T; return ((2 * a) / PI) * (Si(s) - (1 - Math.cos(s)) / s); }
/** Signal rebuilt from a list of coordinates. */
export const fromCoordinates = (list, T, t) => list.reduce((s, c) => s + (c.value / Math.sqrt(T)) * sinc(t / T - c.n), 0);
