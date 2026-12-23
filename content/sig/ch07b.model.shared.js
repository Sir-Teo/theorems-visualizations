// Models for SIG 7.5 to 7.9. No drawing here. Frequencies in cycles per unit of time; fs is the sampling rate.
import { sinc } from './ch06.shared.js';
import { seaLevel } from './ch07b.data.shared.js';
export { sinc };
export const TAU = 2 * Math.PI;
export const dB = (x) => 20 * Math.log10(x);
const tidy = (x) => (Math.abs(x) < 1e-9 ? 0 : x);

/* ── 7.5: folding ── */
/** The signed alias of f, in [−fs/2, fs/2]. copy: whole multiples of fs taken off; tie: exactly half-way, where +fs/2 and −fs/2 fit equally. */
export function fold(f, fs) { const x = f / fs, copy = Math.round(x), left = tidy(x - copy); return { alias: left * fs, copy, tie: Math.abs(Math.abs(left) - 0.5) < 1e-9 }; }
/** Alias of a tide in cycles per year when the sea is read every `days` days. */
export const YEAR = 365.25;
export const tideAlias = (speed, days) => { const a = fold((speed / 360) * 24, 1 / days).alias; return Math.abs(a) * days < 1e-6 ? 0 : a * YEAR; };
let sea = null, sums = null;
export const hourly = () => (sea ??= seaLevel());
/** Sea level at t hours, straight between hourly values. */
export function level(t) { const h = hourly(), i = Math.max(0, Math.min(h.length - 2, Math.floor(t))), f = t - i; return h[i] * (1 - f) + h[i + 1] * f; }
/** Readings every `days` days from the first hour on. t in days. */
export function readings(days, read = level, from = 0, to = (hourly().length - 1) / 24) { const t = [], y = []; for (let k = 0; from + k * days <= to + 1e-9; k++) { t.push(from + k * days); y.push(read(24 * (from + k * days))); } return { t, y }; }
/** Amplitude of the best-fitting single wave (with a constant) at every frequency f0 + j·step, in cycles per day. Least squares, exact for even spacing dt. */
export function waves(y, dt, step, count) {
  const n = y.length, out = new Float64Array(count), mean = y.reduce((s, x) => s + x, 0) / n;
  for (let j = 0; j < count; j++) {
    const w = TAU * (j + 1) * step * dt, cw = Math.cos(w), sw = Math.sin(w); let c = 1, s = 0, C = 0, S = 0, cc = 0, cs = 0, yc = 0, ys = 0;
    for (let i = 0; i < n; i++) { const x = y[i] - mean; C += c; S += s; cc += c * c; cs += c * s; yc += x * c; ys += x * s; const q = c * cw - s * sw; s = s * cw + c * sw; c = q; }
    const a = cc - (C * C) / n, b = cs - (C * S) / n, d = n - cc - (S * S) / n, D = a * d - b * b; // y has mean 0, so its products with the centred waves are yc and ys
    if (D > 1e-6 * n * n) out[j] = Math.hypot((yc * d - ys * b) / D, (ys * a - yc * b) / D); else out[j] = NaN;
  }
  return out;
}
/** Least squares with a constant and one wave per frequency (cycles per day): amplitudes and the fitted curve. */
export function fitWaves(t, y, freqs) {
  const m = 1 + 2 * freqs.length, A = Array.from({ length: m }, () => new Float64Array(m + 1)), row = new Float64Array(m), basis = (x) => { row[0] = 1; freqs.forEach((f, k) => { row[2 * k + 1] = Math.cos(TAU * f * x); row[2 * k + 2] = Math.sin(TAU * f * x); }); };
  t.forEach((x, i) => { basis(x); for (let p = 0; p < m; p++) { for (let q = 0; q < m; q++) A[p][q] += row[p] * row[q]; A[p][m] += row[p] * y[i]; } });
  for (let p = 0; p < m; p++) { let b = p; for (let q = p + 1; q < m; q++) if (Math.abs(A[q][p]) > Math.abs(A[b][p])) b = q; [A[p], A[b]] = [A[b], A[p]]; if (Math.abs(A[p][p]) < 1e-9 * t.length) return null; for (let q = 0; q < m; q++) if (q !== p) { const r = A[q][p] / A[p][p]; for (let k = p; k <= m; k++) A[q][k] -= r * A[p][k]; } }
  const c = A.map((r, p) => r[m] / r[p]);
  return { mean: c[0], amp: freqs.map((_, k) => Math.hypot(c[2 * k + 1], c[2 * k + 2])), at: (x) => freqs.reduce((s, f, k) => s + c[2 * k + 1] * Math.cos(TAU * f * x) + c[2 * k + 2] * Math.sin(TAU * f * x), c[0]) };
}

/* ── 7.6: the filmed wheel ── */
/** q equal spokes, F frames a second, r turns a second. gaps: spoke gaps moved per frame; seen: speed if every spoke is joined to the nearest one. */
export function film(r, q, F) { const a = fold(r * q, F); return { gaps: (r * q) / F, seen: a.alias / q, tie: a.tie, step: F / q }; }
/**
 * Smear of q equal spokes, each w turns wide, that turn on by `sweep` turns while the shutter is open. The exposure of a direction is the share
 * of the open time during which a spoke covers it: a box of width w averaged over the sweep, repeated every 1/q turn. Around `centre` (turns
 * from the spoke's first place) it falls from peak to base, evenly if ramp is true; it is above v, base ≤ v < peak, within ±half(v) turns.
 */
export function exposure(q, w, sweep) {
  if (sweep < 1e-9) return { base: 0, peak: 1, centre: 0, ramp: false, half: () => w / 2 };
  const p = 1 / q, laps = Math.floor(sweep / p + 1e-9), b = Math.max(0, sweep - laps * p), rest = b < 1e-9 ? 0 : b;
  return { base: (laps * w + Math.max(0, w + rest - p)) / sweep, peak: (laps * w + Math.min(w, rest)) / sweep, centre: rest / 2, ramp: true, half: (v) => (w + rest) / 2 - (v * sweep - laps * w) };
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** Speeds within ±limit that give the same film. */
export function candidates(seen, step, limit) { const out = []; for (let k = Math.ceil((-limit - seen) / step - 1e-9); seen + k * step <= limit + 1e-9; k++) out.push(tidy(seen + k * step)); return out; }
/** Speeds allowed by both films if each reading may be off by up to e. */
export function agree(A, B, e) { const out = []; for (const a of A) for (const b of B) if (Math.abs(a - b) <= 2 * e + 1e-9) out.push([Math.max(a, b) - e, Math.min(a, b) + e]); return out; }
/** Whole frame rates F and G: exact readings of both films agree again only after this many turns a second. */
export const repeat = (F, G, q) => (F * G) / gcd(F, G) / q;

/* ── 7.7: filters before the sampler ── */
export const ripple2 = (d) => 10 ** (d / 10) - 1; // ε² for a loss of d decibels
export function ellK(k) { let a = 1, b = Math.sqrt((1 - k) * (1 + k)); while (Math.abs(a - b) > 1e-15 * a) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return Math.PI / (a + b); }
const comp = (k) => Math.sqrt((1 - k) * (1 + k));
/** Least order, before rounding up: loss at most Ap up to fp, at least As from fst on. */
export function orders(fp, fst, Ap, As) {
  const s = fst / fp, k1 = Math.sqrt(ripple2(Ap) / ripple2(As)), k = 1 / s;
  return { butter: Math.log(1 / k1) / Math.log(s), cheby: Math.acosh(1 / k1) / Math.acosh(s), ellip: (ellK(k) * ellK(comp(k1))) / (ellK(comp(k)) * ellK(k1)) };
}
export const whole = (n) => Math.max(1, Math.ceil(n - 1e-9));
/** Jacobi cd(u·K(k), k) by descending Landen steps. */
export function cd(u, k) { const ks = []; let q = k; while (q > 1e-9) { const c = comp(q); q = (q / (1 + c)) ** 2; ks.push(q); } let w = Math.cos((u * Math.PI) / 2); for (let i = ks.length - 1; i >= 0; i--) w = ((1 + ks[i]) * w) / (1 + ks[i] * w * w); return w; }
/** Squared gain at x = f/fp of a filter of whole order n with pass-band loss Ap. */
export const butter = (n, Ap) => { const e = ripple2(Ap); return (x) => 1 / (1 + e * x ** (2 * n)); };
export const cheby = (n, Ap) => { const e = ripple2(Ap); return (x) => { const T = x <= 1 ? Math.cos(n * Math.acos(x)) : Math.cosh(n * Math.acosh(x)); return 1 / (1 + e * T * T); }; };
export function elliptic(n, Ap, k) {
  const e = ripple2(Ap), z = Array.from({ length: Math.floor(n / 2) }, (_, i) => cd((2 * i + 1) / n, k)), raw = (x) => z.reduce((p, q) => (p * (x * x - q * q)) / (1 - (k * q * x) ** 2), n % 2 ? x : 1), one = raw(1);
  return (x) => { const R = raw(x) / one; return Number.isFinite(R) ? 1 / (1 + e * R * R) : 0; };
}
/** Complex response of a Butterworth low-pass of order n, loss Ap at fp. */
export function butterH(f, n, fp, Ap) { const fc = fp / ripple2(Ap) ** (1 / (2 * n)), x = f / fc; let re = 1, im = 0; for (let k = 0; k < n; k++) { const t = Math.PI * (0.5 + (2 * k + 1) / (2 * n)), a = -Math.cos(t), b = x - Math.sin(t), d = a * a + b * b;[re, im] = [(re * a + im * b) / d, (im * a - re * b) / d]; } return [re, im]; }
/** Mean over `w` hours around t (hours); the straight line between hourly values is integrated exactly. */
export function around(t, w) {
  if (!(w > 0)) return level(t); const h = hourly(); if (!sums) { sums = new Float64Array(h.length); for (let i = 1; i < h.length; i++) sums[i] = sums[i - 1] + (h[i - 1] + h[i]) / 2; }
  const F = (x) => { const i = Math.max(0, Math.min(h.length - 2, Math.floor(x))), f = x - i; return sums[i] + f * h[i] + ((h[i + 1] - h[i]) * f * f) / 2; }; return (F(t + w / 2) - F(t - w / 2)) / w;
}
/** What a running mean over w hours leaves of a tide. */
export const meanGain = (speed, w) => sinc((Math.PI * speed * w) / 360);

/* ── 7.8: the hold ── */
/** |H|/T of the hold at x = f/fs. */
export const hold = (x) => Math.abs(sinc(Math.PI * x));
/** Lines of the staircase made from a tone at x = f/fs: [frequency/fs, amplitude], up to `top`. */
export function images(x, top) { const out = [[x, hold(x), 0]]; for (let k = 1; k - x < top; k++) { out.push([k - x, hold(k - x), k]); if (k + x < top) out.push([k + x, hold(k + x), k]); } return out; }
/** Gain of the three taps −a, 1+2a, −a at x = f/fs. */
export const taps = (a, x) => 1 + 2 * a - 2 * a * Math.cos(TAU * x);
/** Largest departure from 0 dB of hold times taps for 0 ≤ x ≤ edge, in dB. */
export function worst(a, edge, n = 400) { let m = 0, at = 0; for (let i = 1; i <= n; i++) { const x = (edge * i) / n, d = Math.abs(dB(hold(x) * taps(a, x))); if (d > m) { m = d; at = x; } } return { worst: m, at }; }
/** The value of a with the smallest such departure. */
export function bestTaps(edge) { let lo = 0, hi = 0.2; for (let i = 0; i < 60; i++) { const p = lo + (hi - lo) / 3, q = hi - (hi - lo) / 3; if (worst(p, edge, 200).worst < worst(q, edge, 200).worst) hi = q; else lo = p; } return (lo + hi) / 2; }

/* ── 7.9: sampler, digital filter, hold, smoothing ── */
const lowpass = () => { const N = 61, c = 0.1, h = Array.from({ length: N }, (_, n) => { const m = n - (N - 1) / 2; return 2 * c * sinc(TAU * c * m) * (0.54 + 0.46 * Math.cos((TAU * m) / (N - 1))); }), s = h.reduce((a, b) => a + b, 0); return h.map((x) => x / s); };
export const FILTERS = { low: lowpass(), mean: [0.2, 0.2, 0.2, 0.2, 0.2], step: [0.5, -0.5] };
/** H_d(e^{iΩ}) at Ω = 2πx, as [re, im]. */
export function digital(h, x) { let re = 0, im = 0; h.forEach((c, n) => { re += c * Math.cos(TAU * x * n); im -= c * Math.sin(TAU * x * n); }); return [re, im]; }
/**
 * Send cos(2πf(t − late) + φ) through the chain, number by number. rows: samples x, filtered y, both from n = 0 to n − 1.
 * pre: an ideal filter removes everything at fs/2 and above first.
 */
export function chain({ f, fs, h, pre = false, late = 0, phi = 0.6, n = 64 }) {
  const on = !(pre && f >= fs / 2 - 1e-9), L = h.length - 1, x = new Float64Array(n + L), y = new Float64Array(n);
  for (let i = 0; i < n + L; i++) x[i] = on ? Math.cos(TAU * f * ((i - L) / fs - late) + phi) : 0; for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k <= L; k++) s += h[k] * x[i + L - k]; y[i] = s; }
  return { x: x.subarray(L), y };
}
/**
 * Hold the numbers y as a staircase, then smooth ideally: keep only |ν| < fs/2 and undo the hold's gain and delay.
 * The staircase of numbers that repeat after n steps is a Fourier series; its lines are integrated step by step.
 * Returns the lines kept: [ν, re, im] with output = Σ re·cos(2πνt) − im·sin(2πνt).
 */
export function smooth(y, fs) {
  const n = y.length, T = 1 / fs, out = [], C = new Float64Array(n), S = new Float64Array(n); for (let i = 0; i < n; i++) { C[i] = Math.cos((TAU * i) / n); S[i] = Math.sin((TAU * i) / n); }
  for (let m = 0; m <= n / 2; m++) {
    const nu = (m * fs) / n, a = Math.PI * nu * T; let re = 0, im = 0, j = 0; for (let i = 0; i < n; i++) { re += y[i] * C[j]; im -= y[i] * S[j]; j += m; if (j >= n) j -= n; } // step i: ∫ e^{-iwt} dt = e^{-iw i T} · T sinc(wT/2) e^{-iwT/2}
    const g = sinc(a), hr = g * Math.cos(a), hi = -g * Math.sin(a), k = (m === 0 || 2 * m === n ? 1 : 2) / n, sr = k * (re * hr - im * hi), si = k * (re * hi + im * hr), d = hr * hr + hi * hi; out.push([nu, (sr * hr + si * hi) / d, (si * hr - sr * hi) / d]);
  }
  return out;
}
/** Strongest line that leaves the chain for a tone f = m·fs/n: its frequency, amplitude and phase. */
export function measure(o) { const lines = smooth(chain(o).y, o.fs); let b = lines[0]; for (const l of lines) if (Math.hypot(l[1], l[2]) > Math.hypot(b[1], b[2])) b = l; return { nu: b[0], amp: Math.hypot(b[1], b[2]), phase: Math.atan2(b[2], b[1]) }; }
