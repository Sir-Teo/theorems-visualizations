// Models for SIG 7.10, 7.11, 7.14 and 7.17: changing the sampling rate, band-pass sampling, polyphase filters and two-band filter banks.
// Discrete spectra use X(e^{iw}) = sum x[n] e^{-iwn}. Frequencies of the band-pass lesson are in MHz, times in microseconds.
import { ECG_CODES, ECG_RATE } from './ch07c.data.shared.js';

export const PI = Math.PI, TAU = 2 * Math.PI;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sinc = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(PI * x) / (PI * x)); // sin(pi x) / (pi x)
export const mod = (a, m) => ((a % m) + m) % m;
export const rms = (x) => Math.sqrt(x.reduce((s, a) => s + a * a, 0) / x.length);
export const dB = (x) => 20 * Math.log10(x);

const TURNS = new Map(); // cos and sin tables by length
const turns = (N) => { let t = TURNS.get(N); if (!t) { t = [new Float64Array(N), new Float64Array(N)]; for (let k = 0; k < N; k++) { t[0][k] = Math.cos((TAU * k) / N); t[1][k] = Math.sin((TAU * k) / N); } TURNS.set(N, t); } return t; };
/** Discrete Fourier transform for lengths with small prime factors (3600 = 2^4 3^2 5^2). sign -1: forward; +1: inverse without 1/N. */
export function dft(re, im, sign = -1) {
  const N = re.length; if (N === 1) return [Float64Array.from(re), Float64Array.from(im)];
  let p = 2; while (N % p) p++;
  if (p === N) { const R = new Float64Array(N), I = new Float64Array(N), [c, s] = turns(N); for (let k = 0; k < N; k++) for (let i = 0; i < N; i++) { const w = (i * k) % N, u = sign * s[w]; R[k] += re[i] * c[w] - im[i] * u; I[k] += re[i] * u + im[i] * c[w]; } return [R, I]; }
  const n = N / p, parts = Array.from({ length: p }, (_, r) => { const a = new Float64Array(n), b = new Float64Array(n); for (let i = 0; i < n; i++) { a[i] = re[i * p + r]; b[i] = im[i * p + r]; } return dft(a, b, sign); });
  const R = new Float64Array(N), I = new Float64Array(N), [c, s] = turns(N);
  for (let k = 0; k < N; k++) for (let r = 0; r < p; r++) { const w = (r * k) % N, u = sign * s[w], a = parts[r][0][k % n], b = parts[r][1][k % n]; R[k] += a * c[w] - b * u; I[k] += a * u + b * c[w]; }
  return [R, I];
}
export const spectrum = (x) => dft(x, new Float64Array(x.length));

/* ── The heart record ── */
const MEAN = ECG_CODES.reduce((s, x) => s + x, 0) / ECG_CODES.length;
export const HEART = Float64Array.from(ECG_CODES, (c) => (c - MEAN) / 200); // mV, mean taken away
export const RATE = ECG_RATE, COUNT = HEART.length;
export const FACTORS = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20]; // all divide 3600

/** Low-pass filter of 2*half + 1 taps (Hamming window), cutoff in units of half the rate, gain 1 at frequency zero. */
export function lowpass(half, cut) {
  const h = Float64Array.from({ length: 2 * half + 1 }, (_, i) => cut * sinc(cut * (i - half)) * (0.54 + 0.46 * Math.cos((PI * (i - half)) / Math.max(1, half)))), sum = h.reduce((a, b) => a + b, 0);
  return h.map((a) => a / sum);
}
/** Convolution with an odd symmetric filter, delay taken out; outside the record the signal counts as zero. */
export function smooth(x, h) {
  const half = (h.length - 1) / 2, y = new Float64Array(x.length);
  for (let n = 0; n < x.length; n++) { let s = 0; for (let k = Math.max(-half, n - x.length + 1), e = Math.min(half, n); k <= e; k++) s += h[k + half] * x[n - k]; y[n] = s; }
  return y;
}
/** The filter put before thinning by M: 20M + 1 taps, half height at 0.9 of the new half-rate (for M = 1 nothing has to be done). */
export const guardFilter = (M) => lowpass(10 * M, 0.9 / M);
export const keep = (x, M, first = 0) => Float64Array.from({ length: Math.ceil((x.length - first) / M) }, (_, i) => x[i * M + first]);
/** Slowest curve through every kept value (record repeated end to end), read off at the full rate again. */
export function rebuild(y, M, first = 0) {
  const n = y.length, N = n * M, [R, I] = spectrum(y), re = new Float64Array(N), im = new Float64Array(N);
  for (let k = 0; k < n; k++) { const f = k <= n / 2 ? k : k - n, put = (g, w) => { const a = (-TAU * g * first) / N, i = mod(g, N); re[i] += w * (R[k] * Math.cos(a) - I[k] * Math.sin(a)); im[i] += w * (R[k] * Math.sin(a) + I[k] * Math.cos(a)); }; if (2 * k === n) { put(k, 0.5); put(-k, 0.5); } else put(f, 1); }
  return dft(re, im, 1)[0].map((a) => a / n);
}
/** The part of x above a new half-rate, split off exactly on the 3600 frequencies of the record. */
export function above(x, M) {
  const N = x.length, [R, I] = spectrum(x); for (let k = 0; k < N; k++) if (Math.min(k, N - k) <= N / (2 * M)) R[k] = I[k] = 0;
  return dft(R, I, 1)[0].map((a) => a / N);
}
/** Mean strength in a band 1 Hz wide, every half hertz: [Hz, mV s], samples weighted with the time between them, so that rates compare. */
export function strengths(x, rate) {
  const [R, I] = spectrum(x), N = x.length, per = rate / N, half = Math.round(0.5 / per), out = [];
  for (let f = 0; f <= rate / 2 + 1e-9; f += 0.5) { let s = 0, c = 0; for (let k = Math.round(f / per) - half; k <= Math.round(f / per) + half; k++) if (Math.abs(k) <= N / 2) { const i = mod(k, N); s += R[i] ** 2 + I[i] ** 2; c++; } out.push([f, Math.sqrt(s / c) / rate]); }
  return out;
}

/* ── A made signal with a triangle as its spectrum, height 1, half-width W (rad per sample), round 0 or round pi; an ideal filter passes -cut < w <= cut ── */
export const wrap = (w) => { const a = mod(w + PI, TAU) - PI; return a === -PI ? PI : a; };
export function tent(w, W, high = false, cut = PI) { const a = wrap(w), u = Math.abs(high ? wrap(a - PI) : a); return cut < PI && (a > cut + 1e-12 || a <= -cut + 1e-12) ? 0 : Math.max(0, 1 - u / W); }
/** The samples of that signal: the inverse transform in closed form, also after an ideal low-pass at `cut`. */
export function tentSample(n, W, high = false, cut = PI) {
  const part = (a, b, c0, c1) => { if (b <= a) return 0; if (n === 0) return (c0 * (b - a) + (c1 * (b * b - a * a)) / 2) / PI; const F = (w) => ((c0 + c1 * w) * Math.sin(w * n)) / n + (c1 * Math.cos(w * n)) / (n * n); return (F(b) - F(a)) / PI; };
  return high ? part(PI - W, Math.min(PI, cut), 1 - PI / W, 1 / W) : part(0, Math.min(W, cut), 1, -1 / W);
}
/** Downsampling law: the M places whose average is Y at the new frequency w. */
export const sources = (w, M) => Array.from({ length: M }, (_, k) => wrap((w - TAU * k) / M));

/* ── Filling in: filters that follow the insertion of L - 1 zeros. The taps below already have gain L, so all of them pass through the given samples. ── */
export function filler(kind, L, reach = 4) { // taps with index of the first one
  if (kind === 'none') return { h: [1], from: 0 };
  if (kind === 'hold') return { h: Array(L).fill(1), from: 0 };
  if (kind === 'line') return { h: Array.from({ length: 2 * L - 1 }, (_, i) => 1 - Math.abs(i - L + 1) / L), from: 1 - L };
  const K = reach * L; return { h: Array.from({ length: 2 * K + 1 }, (_, i) => sinc((i - K) / L) * (0.54 + 0.46 * Math.cos((PI * (i - K)) / K))), from: -K };
}
export const stretch = (x, L) => { const y = new Float64Array(x.length * L); x.forEach((a, i) => { y[i * L] = a; }); return y; };
export function fill(x, L, { h, from }, gain = 1) { const N = x.length * L, y = new Float64Array(N); for (let i = 0; i < x.length; i++) for (let k = 0; k < h.length; k++) { const n = i * L + from + k; if (n >= 0 && n < N) y[n] += gain * h[k] * x[i]; } return y; }
export function response({ h, from }, w) { let a = 0, b = 0; for (let k = 0; k < h.length; k++) { a += h[k] * Math.cos(w * (k + from)); b -= h[k] * Math.sin(w * (k + from)); } return [a, b]; }
/** cos(w0 n) after zeros are put in: lines of height 1/L at these frequencies between 0 and pi; the first is the tone itself. */
export const images = (w0, L) => { const out = []; for (let k = 0; k < L; k++) out.push(Math.abs(wrap((w0 + TAU * k) / L))); return out; };

/* ── Band-pass sampling: a real signal with its spectrum in low <= |f| <= high ── */
const EPS = 1e-9;
export const rateWindow = (low, high, k) => ({ k, from: (2 * high) / k, to: k === 1 ? Infinity : (2 * low) / (k - 1) });
export const rateWindows = (low, high) => Array.from({ length: Math.floor(high / (high - low) + EPS) }, (_, i) => rateWindow(low, high, i + 1));
/** Number k of the half-rate zone that holds the whole band, or 0 if copies overlap. */
export function zone(low, high, rate) { const k = Math.max(1, Math.ceil((2 * high) / rate - EPS)); return k === 1 || rate <= (2 * low) / (k - 1) + EPS ? k : 0; }
/** Copies of the band between 0 and `end`: [from, to, turned round?]. */
export function copies(low, high, rate, end) { const out = []; for (let m = -Math.ceil(end / rate) - 1; m <= Math.ceil((high + end) / rate) + 1; m++) for (const [a, b, back] of [[low - m * rate, high - m * rate, false], [m * rate - high, m * rate - low, true]]) if (b > EPS && a < end - EPS) out.push([a, b, back]); return out.sort((p, q) => p[0] - q[0]); }
export function overlaps(list) { const out = []; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j][0] < list[i][1] - EPS; j++) out.push([list[j][0], Math.min(list[i][1], list[j][1])]); return out; }

/** The same copies piled up between 0 and `end`: [from, to, level] with level 0, 1, ...; two copies on one frequency give two levels. */
export function pile(list, end) {
  const cut = [...new Set([0, end, ...list.flatMap(([a, b]) => [clamp(a, 0, end), clamp(b, 0, end)])])].sort((p, q) => p - q), out = [], open = [];
  for (let i = 0; i + 1 < cut.length; i++) { const [a, b] = [cut[i], cut[i + 1]], u = (a + b) / 2, deep = b - a > EPS ? list.filter((q) => q[0] < u && u < q[1]).length : 0; for (let z = 0; z < deep; z++) if (open[z]?.[1] === a) open[z][1] = b; else out.push((open[z] = [a, b, z])); }
  return out;
}
/** Edges of a rate window for printing: rounded INWARDS, so that every rate between the printed edges is allowed; more digits only where the window would vanish. */
export function printedEdges({ from, to }) {
  for (let d = 3; d < 9; d++) { const p = 10 ** d, a = Math.ceil(from * p - 1e-6) / p, b = to === Infinity ? to : Math.floor(to * p + 1e-6) / p; if (b > a || Math.abs(to - from) < EPS) return [a, b]; }
  return [from, to];
}

/** Test signal in the band: two smooth humps, the second one later. Spectrum (complex, positive frequencies) and values in time. */
const HUMPS = [[0.32, 0.62, 1, 0], [0.72, 0.52, 0.7, 0.35]]; // centre and width in units of the band, height, delay in units of 1/B
export function packetSpectrum(f, low, high) { const B = high - low; let a = 0, b = 0; for (const [c, w, h, d] of HUMPS) { const u = (f - low - c * B) / (w * B); if (Math.abs(u) < 0.5) { const s = (h * (1 + Math.cos(TAU * u))) / 2, q = (-TAU * f * d) / B; a += s * Math.cos(q); b += s * Math.sin(q); } } return [a, b]; }
export function packet(t, low, high) { const B = high - low; let s = 0; for (const [c, w, h, d] of HUMPS) { const u = t - d / B, z = w * B * u, q = 1 - z * z, env = Math.abs(q) < 1e-6 ? 0.5 : sinc(z) / q; s += h * w * B * env * Math.cos(TAU * (low + c * B) * u); } return s; }
/** Signal rebuilt from samples at n / rate: with the band known, and with the band 0 to rate/2 assumed. */
export function rebuiltPacket(ts, low, high, rate, reach = 20) {
  const N = Math.ceil(reach * rate), B = high - low, mid = (low + high) / 2, S = Float64Array.from({ length: 2 * N + 1 }, (_, i) => packet((i - N) / rate, low, high) / rate);
  const at = (w) => [Float64Array.from(S, (_, i) => Math.cos((w * (i - N)) / rate)), Float64Array.from(S, (_, i) => Math.sin((w * (i - N)) / rate))], [cb, sb] = at(PI * B), [cm, sm] = at(TAU * mid); // sines of differences from tables
  return ts.map((t) => { let a = 0, b = 0; const Sb = Math.sin(PI * B * t), Cb = Math.cos(PI * B * t), Sm = Math.sin(TAU * mid * t), Cm = Math.cos(TAU * mid * t), Sr = Math.sin(PI * rate * t); for (let i = 0; i <= 2 * N; i++) { const u = t - (i - N) / rate; if (Math.abs(u) < 1e-6) { a += 2 * B * S[i]; b += rate * S[i]; continue; } const q = S[i] / (PI * u); a += 2 * q * (Sb * cb[i] - Cb * sb[i]) * (Cm * cm[i] + Sm * sm[i]); b += ((i - N) % 2 ? -q : q) * Sr; } return [a, b]; });
}
/** Root-mean-square error of that rebuild over all time, divided by the signal's own: from the copies that fall into the band. */
export function rebuildError(low, high, rate, n = 200) {
  let bad = 0, all = 0; const X = (f) => (f >= 0 ? packetSpectrum(f, low, high) : packetSpectrum(-f, low, high).map((a, i) => (i ? -a : a)));
  for (let i = 0; i < n; i++) { const f = low + ((i + 0.5) * (high - low)) / n, x = X(f); let a = 0, b = 0; for (let m = -Math.ceil((2 * high) / rate); m <= Math.ceil((2 * high) / rate); m++) if (m && Math.abs(f - m * rate) >= low && Math.abs(f - m * rate) <= high) { const y = X(f - m * rate); a += y[0]; b += y[1]; } bad += a * a + b * b; all += x[0] ** 2 + x[1] ** 2; }
  return Math.sqrt(bad / all);
}
/** Layers of a noise that is white from 0 to `edge` lying on the frequency u after sampling. */
export const layers = (u, rate, edge) => { let c = 0; for (let m = 0; m * rate - u <= edge; m++) { if (m * rate + u <= edge) c++; if (m > 0) c++; } return c; };
/** Mean number of layers over the place where the band lands, in closed intervals (exact up to rounding). */
export function layersInBand(low, high, rate, edge) { const a = Math.min(...[low, high].map((f) => Math.abs(f - rate * Math.round(f / rate)))), b = a + high - low; let sum = 0; for (let m = 0; m * rate - b <= edge; m++) { sum += clamp(edge - m * rate, a, b) - a; if (m > 0) sum += b - clamp(m * rate - edge, a, b); } return sum / (b - a); }

/* ── Polyphase: one decimating filter, three ways to do the work ── */
/** Taps multiplied while input sample n arrives, and whether the result is used. */
export function work(design, n, M, N) {
  const all = Array.from({ length: N }, (_, k) => k), due = mod(n, M) === 0;
  return design === 'all' ? { taps: all, used: due } : design === 'skip' ? { taps: due ? all : [], used: true } : { taps: all.filter((k) => k % M === mod(-n, M)), used: true };
}
export const designFilter = (N, M) => { const cut = 0.9 / M, mid = (N - 1) / 2, h = Float64Array.from({ length: N }, (_, i) => sinc(cut * (i - mid)) * (0.54 + 0.46 * Math.cos((PI * (i - mid)) / mid))), s = h.reduce((a, b) => a + b, 0); return h.map((a) => a / s); };
export function filterThenDrop(x, h, M) { const y = new Float64Array(x.length); for (let n = 0; n < x.length; n++) for (let k = 0; k < h.length && k <= n; k++) y[n] += h[k] * x[n - k]; return keep(y, M); }
/** Branch r holds the taps h[r], h[r + M], ... and sees only the inputs x[mM - r]; the branches are added at the low rate. */
export function polyphase(x, h, M) {
  const y = new Float64Array(Math.ceil(x.length / M));
  for (let r = 0; r < M; r++) { const e = h.filter((_, k) => k % M === r); for (let m = 0; m < y.length; m++) { let s = 0; for (let j = 0; j < e.length; j++) { const i = (m - j) * M - r; if (i >= 0) s += e[j] * x[i]; } y[m] += s; } }
  return y;
}

/* ── Two-band filter banks: x -> h0, h1 -> keep every second -> zeros between -> f0, f1 -> sum ── */
const S3 = Math.sqrt(3), D4 = [1 + S3, 3 + S3, 3 - S3, 1 - S3].map((a) => a / (4 * Math.SQRT2));
const MIRROR = (() => { const h = Array.from({ length: 8 }, (_, i) => sinc(0.56 * (i - 3.5)) * (0.54 + 0.46 * Math.cos((PI * (i - 3.5)) / 3.5))), s = h.reduce((a, b) => a + b); return h.map((a) => (a * Math.SQRT2) / s); })(); // own design, not a published table
export const BANKS = {
  spline: { delay: 3, h0: [-1, 2, 6, 2, -1].map((a) => a / 8), h1: [-1, 2, -1].map((a) => a / 2), f0: [1, 2, 1].map((a) => a / 2), f1: [-1, -2, 6, -2, -1].map((a) => a / 8) },
  ortho: { delay: 3, h0: D4, h1: D4.map((_, k) => (k % 2 ? -1 : 1) * D4[3 - k]), f0: [...D4].reverse(), f1: D4.map((_, k) => ((3 - k) % 2 ? -1 : 1) * D4[k]) },
  mirror: { delay: 7, h0: MIRROR, h1: MIRROR.map((a, k) => (k % 2 ? -a : a)), f0: MIRROR, f1: MIRROR.map((a, k) => (k % 2 ? a : -a)) },
};
export const convolve = (a, b) => { const y = Array(a.length + b.length - 1).fill(0); a.forEach((p, i) => b.forEach((q, j) => { y[i + j] += p * q; })); return y; };
/** Coefficients of T(z) = (H0 F0 + H1 F1)/2 and of the alias term A(z) = (H0(-z) F0(z) + H1(-z) F1(z))/2. */
export function bankTerms({ h0, h1, f0, f1 }) { const turn = (h) => h.map((a, k) => (k % 2 ? -a : a)), join = (p, q) => Array.from({ length: Math.max(p.length, q.length) }, (_, i) => ((p[i] ?? 0) + (q[i] ?? 0)) / 2); return { T: join(convolve(h0, f0), convolve(h1, f1)), A: join(convolve(turn(h0), f0), convolve(turn(h1), f1)) }; }
export const gainOf = (c, w) => Math.hypot(...response({ h: c, from: 0 }, w));
/** Run the bank. Output is moved back by the bank's delay. `round`: step to which the high band is rounded (0: not at all). */
export function runBank(b, x, round = 0) {
  const N = x.length, at = (h, n) => { let s = 0; for (let k = 0; k < h.length; k++) s += h[k] * (x[n - k] ?? 0); return s; }, half = Math.ceil((N + 12) / 2), low = [], high = [];
  for (let m = 0; m < half; m++) { low.push(at(b.h0, 2 * m)); const d = at(b.h1, 2 * m); high.push(round > 0 ? Math.round(d / round) * round : d); }
  const out = Array.from({ length: N }, (_, i) => { const n = i + b.delay; let s = 0; for (let k = mod(n, 2); k < 8; k += 2) { const m = (n - k) / 2; if (m >= 0 && m < half) s += (b.f0[k] ?? 0) * low[m] + (b.f1[k] ?? 0) * high[m]; } return s; });
  return { low, high, out };
}
/** The 5/3 bank on whole numbers by lifting (mirrored ends): exactly reversible although every step rounds. */
export function lift(x) { const n = x.length / 2, e = (i) => x[2 * (i < n ? i : n - 1)], d = Array.from({ length: n }, (_, i) => x[2 * i + 1] - Math.floor((e(i) + e(i + 1)) / 2)), s = d.map((_, i) => x[2 * i] + Math.floor((d[Math.max(0, i - 1)] + d[i] + 2) / 4)); return { s, d }; }
export function unlift({ s, d }) { const even = s.map((a, i) => a - Math.floor((d[Math.max(0, i - 1)] + d[i] + 2) / 4)), x = []; even.forEach((a, i) => x.push(a, d[i] + Math.floor((a + (even[i + 1] ?? a)) / 2))); return x; }
