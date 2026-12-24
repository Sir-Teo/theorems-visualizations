// Models for ART 8.3 (local blur, edges, a drawn mouth), 8.4 (contrast thresholds away from the centre of sight) and 8.6 (Koschmieder's law of the air). No DOM.
import { decode, encode } from './ch05.shared.js';
import { fft } from './ch07b.model.shared.js';

export { decode, encode };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const TAU = 2 * Math.PI, SQ2PI = Math.sqrt(TAU);
export const memo = (f) => { let key, value; return (k, ...a) => { if (k !== key) { value = f(k, ...a); key = k; } return value; }; };
/** Normal distribution function, error below 2e-7 (Abramowitz & Stegun 7.1.26 form). */
export function Phi(x) { const z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.3275911 * z), e = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z); return x >= 0 ? 1 - e / 2 : e / 2; }

const LIN = Float32Array.from({ length: 2041 }, (_, i) => decode(i / 2040)), linear = (c) => LIN[clamp(Math.round(c * 8), 0, 2040)]; // code value 0…255 → light, by table
/* ── packed pictures: 8 × 8 cosine transform, colour at half resolution ── */
const COS = Array.from({ length: 8 }, (_, k) => Float64Array.from({ length: 8 }, (_, n) => (k ? 0.5 : Math.SQRT1_2 / 2) * Math.cos(((2 * n + 1) * k * Math.PI) / 16)));
const ORDER = Array.from({ length: 64 }, (_, i) => i).sort((p, q) => { const f = (i) => { const d = (i >> 3) + (i & 7); return 100 * d + (d % 2 ? i >> 3 : i & 7); }; return f(p) - f(q); });
/** {w, h, scale, code} → {w, h, rgb: linear light, Float32Array 3wh, Y: luminance}. */
export function unpack({ w, h, scale, code }) {
  const B = typeof Buffer === 'undefined' ? Uint8Array.from(atob(code), (c) => c.charCodeAt(0)) : new Uint8Array(Buffer.from(code, 'base64')); let p = 0;
  const int = () => { let v = 0, s = 0, b; do { b = B[p++]; v |= (b & 127) << s; s += 7; } while (b & 128); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  const plane = (W, H, s, slope) => {
    const out = new Float32Array(W * H), z = new Float64Array(64), t = new Float64Array(64); let dc = 0;
    for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) {
      z.fill(0); dc += int(); z[0] = dc * s; let i = 1;
      while (i < 64) { const b = B[p++]; if (b === 255) break; i += b >> 4; const a = (b & 15) || null, v = a === null ? int() : a - 8, k = ORDER[i++]; z[k] = v * s * (1 + slope * ((k >> 3) + (k & 7))); }
      for (let r = 0; r < 8; r++) for (let n = 0; n < 8; n++) { let q = 0; for (let k = 0; k < 8; k++) q += z[r * 8 + k] * COS[k][n]; t[r * 8 + n] = q; }
      for (let c = 0; c < 8; c++) for (let n = 0; n < 8; n++) { let q = 0; for (let k = 0; k < 8; k++) q += t[k * 8 + c] * COS[k][n]; out[(y + n) * W + x + c] = q + 128; }
    }
    return out;
  };
  const Y = plane(w, h, scale, 0.35), cw = Math.ceil(w / 16) * 8, ch = Math.ceil(h / 16) * 8, Cb = plane(cw, ch, 1.5 * scale, 0.8), Cr = plane(cw, ch, 1.5 * scale, 0.8), rgb = new Float32Array(3 * w * h), L = new Float32Array(w * h);
  const up = (P, i, j) => { const x = clamp((i - 0.5) / 2, 0, w / 2 - 1.001), y = clamp((j - 0.5) / 2, 0, h / 2 - 1.001), a = x | 0, b = y | 0, u = x - a, v = y - b, n = b * cw + a; return (1 - v) * ((1 - u) * P[n] + u * P[n + 1]) + v * ((1 - u) * P[n + cw] + u * P[n + cw + 1]); };
  for (let j = 0, n = 0; j < h; j++) for (let i = 0; i < w; i++, n++) { const b = (up(Cb, i, j) - 128) / 0.564, r = (up(Cr, i, j) - 128) / 0.713, y = Y[n], R = y + r, U = y + b, G = (y - 0.299 * R - 0.114 * U) / 0.587, q = [linear(R), linear(G), linear(U)]; rgb[3 * n] = q[0]; rgb[3 * n + 1] = q[1]; rgb[3 * n + 2] = q[2]; L[n] = 0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2]; }
  return { w, h, rgb, Y: L };
}

/* ── 8.3: blur in one place ── */
export const gauss = (s) => { if (s < 0.05) return Float64Array.of(1); const r = Math.ceil(4 * s), k = Float64Array.from({ length: r + 1 }, (_, i) => Math.exp((-i * i) / (2 * s * s))), t = 2 * k.reduce((a, b) => a + b, 0) - k[0]; return k.map((x) => x / t); };
/** Gaussian blur of the box [x0, x1) × [y0, y1) of a w × h picture with ch channels; the picture wraps round at its edges. Returns the box. */
export function blurBox(src, w, h, s, [x0, y0, x1, y1] = [0, 0, w, h], ch = 1) {
  const k = gauss(s), r = k.length - 1, W = x1 - x0, H = y1 - y0, S = W * ch, mid = new Float32Array(S * (H + 2 * r)), out = new Float32Array(S * H), row = new Float32Array((W + 2 * r) * ch), m = (a, n) => ((a % n) + n) % n;
  for (let j = 0; j < H + 2 * r; j++) { if (j >= h) { mid.copyWithin(j * S, (j - h) * S, (j - h + 1) * S); continue; } const o = m(y0 + j - r, h) * w; for (let i = 0; i < W + 2 * r; i++) { const q = (o + m(x0 + i - r, w)) * ch; for (let c = 0; c < ch; c++) row[i * ch + c] = src[q + c]; } gather(mid, j * S, row, r * ch, ch, k, S); }
  for (let j = 0; j < H; j++) gather(out, j * S, mid, (j + r) * S, S, k, S);
  return out;
}
const PRE = 3, UP = [0, 1, 2, 3].map((f) => { const u = Array.from({ length: 9 }, (_, t) => Math.exp(-((f - 4 * (t - 4)) ** 2) / (2 * PRE * PRE))), n = u.reduce((a, b) => a + b, 0); return u.map((x) => x / n); });
/** The same for a whole picture and a wide Gaussian (s > 6 pixels, w and h multiples of 4), much faster: a small blur, taken at every fourth pixel; the main blur on that small picture; a small blur back to all pixels. The three variances add up to s². It differs from blurBox by less than 0.0005 of white. */
export function blurWide(src, w, h, s, ch = 1) {
  const W = w / 4, H = h / 4, S = W * ch, k = gauss(PRE), r = k.length - 1, m = (a, n) => ((a % n) + n) % n, rows = new Float32Array(S * h), small = new Float32Array(S * H), tall = new Float32Array(S * h), out = new Float32Array(w * h * ch);
  for (let i = 0; i < W; i++) for (let t = -r; t <= r; t++) { const a = m(4 * i + t, w) * ch, g = k[Math.abs(t)]; for (let y = 0; y < h; y++) for (let c = 0; c < ch; c++) rows[y * S + i * ch + c] += g * src[y * w * ch + a + c]; }
  for (let j = 0; j < H; j++) for (let t = -r; t <= r; t++) { const a = m(4 * j + t, h) * S, g = k[Math.abs(t)]; for (let i = 0; i < S; i++) small[j * S + i] += g * rows[a + i]; }
  const Z = blurBox(small, W, H, Math.sqrt(s * s - 2 * PRE * PRE) / 4, [0, 0, W, H], ch);
  for (let y = 0; y < h; y++) for (let t = 0; t < 9; t++) { const a = m((y >> 2) + t - 4, H) * S, g = UP[y & 3][t]; for (let i = 0; i < S; i++) tall[y * S + i] += g * Z[a + i]; }
  const at = Array.from({ length: 9 }, (_, t) => Int32Array.from({ length: w }, (_, x) => m((x >> 2) + t - 4, W) * ch)), [a0, a1, a2, a3, a4, a5, a6, a7, a8] = at;
  for (let y = 0, n = 0; y < h; y++) { const o = y * S; for (let x = 0; x < w; x++) { const [u0, u1, u2, u3, u4, u5, u6, u7, u8] = UP[x & 3]; for (let c = 0; c < ch; c++, n++) { const q = o + c; out[n] = u0 * tall[q + a0[x]] + u1 * tall[q + a1[x]] + u2 * tall[q + a2[x]] + u3 * tall[q + a3[x]] + u4 * tall[q + a4[x]] + u5 * tall[q + a5[x]] + u6 * tall[q + a6[x]] + u7 * tall[q + a7[x]] + u8 * tall[q + a8[x]]; } } }
  return out;
}
/** to[o + i] = k0 src[c + i] + Σ k_t (src[c + i − t step] + src[c + i + t step]) for i < n; four distances at a time, for speed. */
function gather(to, o, src, c, step, k, n) {
  const r = k.length - 1, k0 = k[0]; for (let i = 0; i < n; i++) to[o + i] = k0 * src[c + i]; let t = 1;
  for (; t + 3 <= r; t += 4) { const p = k[t], q = k[t + 1], u = k[t + 2], v = k[t + 3], a1 = c - t * step, b1 = c + t * step, a2 = a1 - step, b2 = b1 + step, a3 = a2 - step, b3 = b2 + step, a4 = a3 - step, b4 = b3 + step; for (let i = 0; i < n; i++) to[o + i] += p * (src[a1 + i] + src[b1 + i]) + q * (src[a2 + i] + src[b2 + i]) + u * (src[a3 + i] + src[b3 + i]) + v * (src[a4 + i] + src[b4 + i]); }
  for (; t <= r; t++) { const p = k[t], a = c - t * step, b = c + t * step; for (let i = 0; i < n; i++) to[o + i] += p * (src[a + i] + src[b + i]); }
}
/** Luminance of an rgb picture in linear light. The blur is linear, so the luminance of a blurred picture is the blurred luminance. */
export const luminance = (rgb) => { const Y = new Float32Array(rgb.length / 3); for (let i = 0, n = 0; i < Y.length; i++, n += 3) Y[i] = 0.2126 * rgb[n] + 0.7152 * rgb[n + 1] + 0.0722 * rgb[n + 2]; return Y; };
/** Round patch: 1 inside, falling to 0 over the feather (a share of the radius; 0 = hard edge). The value is 1/2 at the radius. */
export const patch = (d, R, feather) => { if (feather <= 0) return d <= R ? 1 : 0; const t = clamp((d - R * (1 - feather)) / (2 * R * feather)); return 1 - t * t * (3 - 2 * t); };
/** J = m (g*I) + (1 − m) I. spots: [x, y] in pixels; null = the whole picture. */
export function soften(I, w, h, s, spots, R, feather, ch = 1) {
  if (s < 0.05) return I.slice(); const wide = s > 6 && w % 4 === 0 && h % 4 === 0 ? blurWide(I, w, h, s, ch) : null; if (!spots) return wide || blurBox(I, w, h, s, [0, 0, w, h], ch);
  const J = I.slice(), M = new Float32Array(w * h); // overlapping patches: the larger weight counts
  for (const [x, y] of spots) { const q = Math.ceil(R * (1 + feather)) + 1; for (let j = Math.max(0, Math.floor(y - q)); j < Math.min(h, y + q); j++) for (let i = Math.max(0, Math.floor(x - q)); i < Math.min(w, x + q); i++) M[j * w + i] = Math.max(M[j * w + i], patch(Math.hypot(i - x, j - y), R, feather)); }
  for (const [x, y] of spots) { const q = Math.ceil(R * (1 + feather)) + 1, b = [Math.max(0, Math.floor(x - q)), Math.max(0, Math.floor(y - q)), Math.min(w, Math.ceil(x + q)), Math.min(h, Math.ceil(y + q))], G = wide || blurBox(I, w, h, s, b, ch); for (let j = b[1], n = 0; j < b[3]; j++) for (let i = b[0]; i < b[2]; i++) { const m = M[j * w + i]; for (let c = 0; c < ch; c++, n++) if (m) { const a = (j * w + i) * ch + c; J[a] = m * G[wide ? a : n] + (1 - m) * I[a]; } } }
  return J;
}
/** σ (in pixels) of the Gaussian that halves a grating with `cycles` across `face` pixels. */
export const sigmaFor = (cycles, face) => (Math.sqrt(2 * Math.LN2) / TAU) * (face / cycles);
/** Root-mean-square contrast of the detail finer than `cycles` per face, in the square of half-side q around (x, y): fine part ÷ mean light. */
export function fineContrast(Y, w, h, face, x, y, q, cycles = 32) { const b = [x - q, y - q, x + q, y + q].map(Math.round), G = blurBox(Y, w, h, sigmaFor(cycles, face), b); let e = 0, m = 0, n = 0; for (let j = b[1]; j < b[3]; j++) for (let i = b[0]; i < b[2]; i++, n++) { const z = Y[j * w + i]; e += (z - G[n]) ** 2; m += z; } return Math.sqrt(e / n) / (m / n); }
/** The same measure in the ring of half-width 2 px at distance R from the nearest spot: the rim of the softened patches. */
export function rimContrast(Y, w, h, face, spots, R, cycles = 32) { let e = 0, m = 0, n = 0; const q = R + 3, near = (i, j) => Math.min(...spots.map(([a, b]) => Math.hypot(i - a, j - b))); spots.forEach(([x, y], k) => { const b = [Math.max(0, Math.floor(x - q)), Math.max(0, Math.floor(y - q)), Math.min(w, Math.ceil(x + q)), Math.min(h, Math.ceil(y + q))], G = blurBox(Y, w, h, sigmaFor(cycles, face), b); for (let j = b[1], t = 0; j < b[3]; j++) for (let i = b[0]; i < b[2]; i++, t++) { const d = Math.hypot(i - x, j - y); if (Math.abs(d - R) > 2 || near(i, j) < d - 1e-9) continue; const z = Y[j * w + i]; e += (z - G[t]) ** 2; m += z; n++; } }); return Math.sqrt(e / n) / (m / n); }
/** 2-D FFT of a real n × n picture with n = 5 · 2^k (or 2^k). */
export function fftReal2(Y, n) {
  const re = Float64Array.from(Y), im = new Float64Array(n * n), m = n / 5, five = n % 5 === 0, R = new Float64Array(n), I = new Float64Array(n), C = Float64Array.from({ length: n }, (_, k) => Math.cos((TAU * k) / n)), D = Float64Array.from({ length: n }, (_, k) => -Math.sin((TAU * k) / n));
  const line = (off, st) => { if (!five) return fft(re, im, n, off, st); for (let a = 0; a < 5; a++) { for (let i = 0; i < m; i++) { const p = off + (5 * i + a) * st; R[a * m + i] = re[p]; I[a * m + i] = im[p]; } fft(R, I, m, a * m, 1); }
    for (let k = 0; k < n; k++) { let x = 0, y = 0; for (let a = 0, q = k % m, t = 0; a < 5; a++, q += m, t = (t + k) % n) { const c = C[t], s = D[t], r = R[q], u = I[q]; x += r * c - u * s; y += r * s + u * c; } re[off + k * st] = x; im[off + k * st] = y; } };
  for (let j = 0; j < n; j++) line(j * n, 1); for (let i = 0; i < n; i++) line(i, n); return { re, im };
}
const ringOf = memo((key, n, edges) => Int8Array.from({ length: n * n }, (_, p) => { const i = p % n, j = (p / n) | 0, f = Math.hypot(i > n / 2 ? i - n : i, j > n / 2 ? j - n : j); let b = -1; while (b < edges.length - 1 && f >= edges[b + 1]) b++; return b < edges.length - 1 ? b : -1; }));
/** Mean amplitude on rings of the frequency plane. edges in cycles per picture. */
export function rings(Y, n, edges) { const { re, im } = fftReal2(Y, n), B = ringOf(`${n}|${edges}`, n, edges), s = new Float64Array(edges.length - 1), k = new Float64Array(edges.length - 1); for (let p = 0; p < n * n; p++) { const b = B[p]; if (b >= 0) { s[b] += Math.sqrt(re[p] * re[p] + im[p] * im[p]); k[b]++; } } return s.map((x, i) => x / k[i]); }
/** Luminance along a line, averaged over a band 2q + 1 pixels wide; one sample per pixel of length. */
export function profile(Y, w, h, [x0, y0], [x1, y1], q = 3) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(8, Math.round(L)), ux = (x1 - x0) / L, uy = (y1 - y0) / L, at = (x, y) => { x = clamp(x, 0, w - 1.001); y = clamp(y, 0, h - 1.001); const a = x | 0, b = y | 0, p = x - a, r = y - b, i = b * w + a; return (1 - r) * ((1 - p) * Y[i] + p * Y[i + 1]) + r * ((1 - p) * Y[i + w] + p * Y[i + w + 1]); };
  return Array.from({ length: n + 1 }, (_, i) => { const t = (L * i) / n; let s = 0; for (let k = -q; k <= q; k++) s += at(x0 + ux * t - uy * k, y0 + uy * t + ux * k); return [t, s / (2 * q + 1)]; });
}
/** Best fit of a crisp edge blurred by a Gaussian, a + b Φ((t − c)/σ), by least squares. miss = r.m.s. error as a share of the range of the data. */
export function fitEdge(P) {
  const T = P.at(-1)[0], n = P.length, my = P.reduce((s, p) => s + p[1], 0) / n, tot = P.reduce((s, p) => s + (p[1] - my) ** 2, 0), range = Math.max(...P.map((p) => p[1])) - Math.min(...P.map((p) => p[1])); let best = { e: Infinity };
  const tryIt = (c, s) => { let sx = 0, sxx = 0, sxy = 0; for (const [t, y] of P) { const f = Phi((t - c) / s); sx += f; sxx += f * f; sxy += f * (y - my); } const d = sxx - (sx * sx) / n; if (d < 1e-9) return; const b = sxy / d, e = tot - b * sxy; if (e < best.e) best = { e, c, s, b, a: my - (b * sx) / n }; };
  const lo = 0.3, hi = 0.8 * T; for (let i = 0; i <= 26; i++) for (let j = 1; j < 60; j++) tryIt((T * j) / 60, lo * (hi / lo) ** (i / 26)); let dc = T / 60, r = (hi / lo) ** (1 / 26); for (let k = 0; k < 24; k++) { const { c, s } = best; for (const u of [-1, 0, 1]) for (const q of [-1, 0, 1]) tryIt(clamp(c + u * dc, 0, T), clamp(s * r ** q, lo, hi)); dc /= 1.35; r = r ** (1 / 1.35); }
  return { a: best.a, b: best.b, c: best.c, sigma: best.s, miss: range ? Math.sqrt(Math.max(0, best.e) / n) / range : 0, r2: tot ? 1 - best.e / tot : 1, atEnd: best.s > 0.98 * hi, f: (t) => best.a + best.b * Phi((t - best.c) / best.s) };
}

/* ── the drawn mouth: lengths in face-widths, mouth at (0, 0) ── */
export const MOUTH = { half: 0.165, thick: 0.0065, line: 0.42, bend: 0.026, shade: 0.16, sx: 0.05, sy: 0.034, ox: 0.018, oy: 0.045 };
/** Darkness of the line between the lips; bend −1…1 (corners down … up). */
export function lipLine(x, y, bend) { const m = MOUTH, u = x / m.half, a = Math.abs(u); if (a > 1.25) return 0; const y0 = bend * m.bend * (u * u - 0.2), taper = 1 / (1 + Math.exp((a - 1) / 0.05)), s = m.thick * (1.25 - 0.45 * Math.min(1, a)), d = (y - y0) / s; return d * d > 60 ? 0 : m.line * taper * Math.exp((-d * d) / 2); }
/** Darkness of the soft shadows at the corners; place −1…1 (below … above the corners). */
export function cornerShade(x, y, place) { const m = MOUTH, d = (Math.abs(x) - m.half - m.ox) / m.sx, g = (o) => Math.exp((-d * d - ((y - o) / m.sy) ** 2) / 2); return m.shade * (((1 + place) / 2) * g(m.oy) + ((1 - place) / 2) * g(-m.oy)); }
/** Picture of f(x, y) on w × h pixels, `px` pixels per face-width, centre in the middle, y upwards. */
export const draw = (f, w, h, px) => { const o = new Float32Array(w * h); for (let j = 0, n = 0; j < h; j++) for (let i = 0; i < w; i++, n++) o[n] = f((i + 0.5 - w / 2) / px, (h / 2 - j - 0.5) / px); return o; };
/** Sensitivity d′ of an ideal observer who must tell two known mouths apart after the softening, noise of density `noise` added afterwards.
 *  D: difference of the two mouths, on a w × h grid; sigma in face-widths; where: 'corners' or 'all'. */
export function softTemplate(D, w, h, px, sigma, where) { const m = MOUTH.half * px; return soften(D, w, h, sigma * px, where === 'all' ? null : [[w / 2 - m, h / 2], [w / 2 + m, h / 2]], 0.1 * px, 0.4); }
/** d′ for a line, a shadow of depth z, and both, from their softened templates: the blur is linear. */
export function dPrimes(L, H, z, px, noise) { let l = 0, h = 0, c = 0; for (let i = 0; i < L.length; i++) { l += L[i] * L[i]; h += H[i] * H[i]; c += L[i] * H[i]; } return [l + 2 * z * c + z * z * h, l, z * z * h].map((q) => Math.sqrt(Math.max(0, q)) / px / noise); }
export function dPrime(D, w, h, px, sigma, where, noise) { const m = MOUTH.half * px, c = [[w / 2 - m, h / 2], [w / 2 + m, h / 2]], J = soften(D, w, h, sigma * px, where === 'all' ? null : c, 0.1 * px, 0.4); let s = 0; for (const x of J) s += x * x; return Math.sqrt(s) / px / noise; }
export const right = (d) => Phi(d / 2); // share of right answers, one picture, both mouths equally likely

/* ── 8.4: contrast threshold away from the centre of sight (Geisler & Perry 1998, as given by Pramod, Katti & Arun) ── */
export const GP = { CT0: 0.0133, a: 0.106, e2: 2.3 };
export const threshold = (f, e) => GP.CT0 * Math.exp((GP.a * f * (e + GP.e2)) / GP.e2);
export const finest = (e, C = 1) => Math.max(0, (GP.e2 / (GP.a * (e + GP.e2))) * Math.log(C / GP.CT0));
export const FACE = 0.1056, SEP = 0.0615; // metres: width of the face and distance from eye to mouth in Ginevra de' Benci (NGA scale)
export const deg = (size, distance) => (2 * Math.atan(size / (2 * distance)) * 180) / Math.PI;
const N = 128, PX = 160, EDGES = 90; // half-mouth patch: 128 px at 160 px per face-width; rings of 1.25 cycles per patch-width = 1.5625 cycles per face
const half = (f) => (x, y) => { const u = x + 0.4, t = clamp((u + 0.05) / 0.1); return f(u, y) * t * t * (3 - 2 * t); }; // the patch covers u = 0 … 0.8; the two halves of the mouth add up to the whole
function cross(F, G) { const o = new Float64Array(EDGES); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const f = Math.hypot(i > N / 2 ? i - N : i, j > N / 2 ? j - N : j), b = Math.floor(f); if (b < EDGES) { const n = j * N + i; o[b] += (F.re[n] * G.re[n] + F.im[n] * G.im[n]) / (N * N * PX * PX); } } return o; } // integral over the plane of W² F̂ Ĝ*, split by ring
export const ringF = (b) => (b + (b ? 0.5 : 0)) * (PX / N); // cycles per face-width
const spec = (f) => fftReal2(draw(half(f), N, N, PX), N);
let T;
/** Templates: half the difference between the full smile and the full frown, for the line (L) and the shadow (S). */
export const templates = () => (T ||= (() => { const L = spec((x, y) => -(lipLine(x, y, 1) - lipLine(x, y, -1)) / 2), S = spec((x, y) => -(cornerShade(x, y, 1) - cornerShade(x, y, -1)) / 2), LL = cross(L, L), SS = cross(S, S), LS = cross(L, S); return { L, S, LL, SS, LS }; })());
/** Evidence of one half of a mouth, by ring: how far it leans towards the smile template, seen without any loss. */
export const mouth = memo((key) => { const [bend, place, depth] = key.split('|').map(Number), t = templates(), P = spec((x, y) => -(lipLine(x, y, bend) - lipLine(x, y, 0))), l = cross(P, t.L), ls = cross(P, t.S); return { line: l.map((x, i) => x + depth * ls[i]), shade: t.SS.map((x, i) => place * depth * (depth * x + t.LS[i])), wL: t.LL.map((x, i) => x + depth * t.LS[i]), wS: t.SS.map((x, i) => depth * (depth * x + t.LS[i])) }; });
export const mouthKey = (bend, place, depth) => `${bend}|${place}|${depth}`;
/** Sum of a ring table after the loss of contrast sensitivity at eccentricity e (degrees), for a face `fd` degrees wide. */
export const seenSum = (A, e, fd) => { let s = 0; const k = (-2 * GP.a * (e + GP.e2)) / GP.e2 / fd; for (let b = 0; b < EDGES; b++) s += A[b] * Math.exp(k * ringF(b)); return s; };
export const CORNER = MOUTH.half;
/** Balance of the expression, +1 = as the full smile, −1 = as the full frown, with the gaze at (gx, gy) face-widths from the middle of the mouth. share = part of the evidence carried by the shadow. */
export function balance(m, gx, gy, distance) {
  const fd = deg(FACE, distance), k = (Math.atan(FACE / distance) * 180) / Math.PI; let l = 0, s = 0, wl = 0, ws = 0;
  for (const c of [-CORNER, CORNER]) { const e = k * Math.hypot(gx - c, gy); l += seenSum(m.line, e, fd); s += seenSum(m.shade, e, fd); wl += seenSum(m.wL, e, fd); ws += seenSum(m.wS, e, fd); }
  return { value: (l + s) / (wl + ws), line: l / (wl + ws), shade: s / (wl + ws), share: ws / (wl + ws) };
}
/** The same balance on an n × n grid of gazes, from a table over the angle. at(i, j) gives the gaze. */
export function balanceMap(m, n, at, distance) {
  const fd = deg(FACE, distance), k = (Math.atan(FACE / distance) * 180) / Math.PI, R = 2.2, Q = 160, up = new Float64Array(Q + 1), all = new Float64Array(Q + 1), o = new Float32Array(n * n);
  for (let q = 0; q <= Q; q++) { const e = (k * R * q) / Q; up[q] = seenSum(m.line, e, fd) + seenSum(m.shade, e, fd); all[q] = seenSum(m.wL, e, fd) + seenSum(m.wS, e, fd); }
  const get = (T, r) => { const x = Math.min(Q - 1e-6, (r / R) * Q), a = x | 0; return T[a] + (x - a) * (T[a + 1] - T[a]); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const [x, y] = at(i, j), a = Math.hypot(x - CORNER, y), b = Math.hypot(x + CORNER, y); o[j * n + i] = (get(up, a) + get(up, b)) / (get(all, a) + get(all, b)); } return o;
}
export const eccentricity = (gx, gy, distance) => (Math.atan((FACE * Math.hypot(gx, gy)) / distance) * 180) / Math.PI;
export const MOUTHY = -0.31, EYES = 0.272; // height of the mouth and of the eyes in the drawn face, face-widths
/** The drawn face in linear light, x, y in face-widths from the middle of the picture: [rest, skin], where the light is rest + skin × (1 − darkness of the mouth). */
function faceParts(x, y) {
  const g = (u, v, a, b) => Math.exp(-((u / a) ** 2 + (v / b) ** 2) / 2), s = (u) => 1 / (1 + Math.exp(-u)), r = Math.hypot(x / (0.5 - 0.09 * clamp(-y - 0.05, 0, 0.7)), (y - 0.02) / (y > 0 ? 0.62 : 0.68)), skin = s((1 - r) / 0.018), hair = s((1 - Math.hypot(x / 0.61, (y - 0.02) / 0.74)) / 0.02), neck = s((0.23 + 0.6 * Math.max(0, -0.66 - y) - Math.abs(x)) / 0.012) * s((-0.45 - y) / 0.05), ax = Math.abs(x);
  let L = 0.16 + 0.05 * (y + 0.8); L += (0.028 * (1 + 0.5 * Math.sin(60 * (Math.abs(x) - 0.25 * y * y))) - L) * Math.max(hair, s((0.6 - 0.12 * y - ax) / 0.03) * s((0.1 - y) / 0.05)); L += (0.36 * (1 - 0.45 * s((y + 0.68) / 0.035)) - L) * neck;
  let k = 0.66 * (1 - 0.42 * r ** 4) * (1 - 0.12 * s((x - 0.15) / 0.12)); const ex = ax - 0.2, ey = y - EYES;
  k *= 1 - 0.28 * g(ex, ey - 0.055, 0.1, 0.04) - 0.12 * g(ex, ey + 0.07, 0.1, 0.03); const lid = 0.034 * (1 - (ex / 0.095) ** 2), open = lid > 0 ? s((lid - Math.abs(ey)) / 0.004) : 0, iris = s((0.032 - Math.hypot(ex + 0.004, ey)) / 0.004), pupil = s((0.013 - Math.hypot(ex + 0.004, ey)) / 0.003); k += (0.62 * (1 - 0.85 * iris) * (1 - 0.8 * pupil) - k) * open; if (Math.abs(ex) < 0.105) k *= 1 - 0.75 * Math.exp(-(((ey - 0.036 * (1 - (ex / 0.105) ** 2)) / 0.006) ** 2)); k *= 1 - 0.3 * g(ex - 0.01, ey - 0.135 + 0.5 * ex * ex, 0.075, 0.009);
  k *= 1 - 0.24 * g(x - 0.05 - 0.06 * (0.1 - y), y - 0.08, 0.022, 0.13) - 0.32 * g(x, y + 0.128, 0.05, 0.013) - 0.35 * (g(x - 0.032, y + 0.118, 0.013, 0.008) + g(x + 0.032, y + 0.118, 0.013, 0.008)); // nose
  const my = y - MOUTHY; k *= 1 - 0.13 * g(x, my - 0.022, 0.085, 0.013) - 0.1 * g(x, my + 0.026, 0.075, 0.014) - 0.16 * g(x, my + 0.075, 0.07, 0.016);
  return [L * (1 - skin), k * skin];
}
export function faceLight(x, y, bend, place, depth) { const [a, b] = faceParts(x, y), my = y - MOUTHY; return a + b * (1 - lipLine(x, my, bend) - depth * cornerShade(x, my, place)); }
let FP;
/** The same face on n × n pixels, px pixels per face-width. All that does not change with the mouth is computed once. */
export function drawFace(n, px, bend, place, depth) {
  const key = `${n}|${px}`, at = (i) => (i + 0.5 - n / 2) / px;
  if (FP?.key !== key) { FP = { key, rest: new Float32Array(n * n), skin: new Float32Array(n * n), above: new Float32Array(n * n), below: new Float32Array(n * n) }; for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { const x = at(i), y = -at(j); [FP.rest[k], FP.skin[k]] = faceParts(x, y); FP.above[k] = cornerShade(x, y - MOUTHY, 1); FP.below[k] = cornerShade(x, y - MOUTHY, -1); } }
  const o = new Float32Array(n * n), u = (depth * (1 + place)) / 2, d = (depth * (1 - place)) / 2; for (let j = 0, k = 0; j < n; j++) { const my = -at(j) - MOUTHY, lip = Math.abs(my) < 0.12; for (let i = 0; i < n; i++, k++) o[k] = FP.rest[k] + FP.skin[k] * (1 - u * FP.above[k] - d * FP.below[k] - (lip ? lipLine(at(i), my, bend) : 0)); } return o;
}
/** Soranzo 2024, supplement, Tables 1, 4, 5 and 8: median ratings of contentment (1–7) from 0.6 m and 6 m, and the estimated change far − near on the latent scale with its 95% interval. */
export const RATINGS = [
  [{ who: 'Mona Lisa', how: 'as painted', near: 4, far: 5.5, d: 0.318, lo: 0.139, hi: 0.472 }, { who: 'Mona Lisa', how: 'line round the lips', near: 5, far: 4, d: -0.074, lo: -0.333, hi: 0.173 }, { who: 'La Bella Principessa', how: 'as painted', near: 3, far: 5, d: 0.514, lo: 0.304, hi: 0.718 }, { who: 'La Bella Principessa', how: 'line round the lips', near: 3, far: 3, d: 0.064, lo: -0.138, hi: 0.287 }, { who: 'La Scapigliata', how: 'as painted', near: 3, far: 4.5, d: 0.307, lo: 0.069, hi: 0.544 }, { who: 'La Scapigliata', how: 'line round the lips', near: 5, far: 5, d: 0.134, lo: -0.101, hi: 0.38 },
    { who: 'Maddalena Doni', how: 'as painted', near: 2.5, far: 3, d: 0.06, lo: -0.127, hi: 0.279 }, { who: 'Maddalena Doni', how: 'line round the lips', near: 3, far: 3, d: -0.055, lo: -0.244, hi: 0.12 }, { who: 'Young Woman', how: 'as painted', near: 3.5, far: 4, d: -0.048, lo: -0.271, hi: 0.187 }, { who: 'Young Woman', how: 'line round the lips', near: 3.5, far: 4, d: 0.007, lo: -0.235, hi: 0.252 }, { who: 'Elaborate Coiffure', how: 'as painted', near: 4, far: 3.5, d: -0.084, lo: -0.315, hi: 0.15 }, { who: 'Elaborate Coiffure', how: 'line round the lips', near: 4, far: 4, d: 0.104, lo: -0.153, hi: 0.357 }],
  [{ who: 'Mona Lisa', how: 'shade above the corners', near: 4, far: 5, d: 0.348, lo: 0.158, hi: 0.484 }, { who: 'Mona Lisa', how: 'shade moved below', near: 4, far: 3, d: -0.231, lo: -0.432, hi: -0.057 }, { who: 'La Bella Principessa', how: 'shade above the corners', near: 4, far: 4.5, d: 0.373, lo: 0.116, hi: 0.617 }, { who: 'La Bella Principessa', how: 'shade moved below', near: 4, far: 2, d: -0.105, lo: -0.232, hi: -0.009 }, { who: 'La Scapigliata', how: 'shade above the corners', near: 3, far: 5, d: 0.498, lo: 0.264, hi: 0.718 }, { who: 'La Scapigliata', how: 'shade moved below', near: 3.5, far: 3, d: -0.203, lo: -0.385, hi: -0.042 }]];
const KEPT = new Map(), keptAt = (n, k) => { const key = `${n}|${k}`; if (!KEPT.has(key)) KEPT.set(key, Float64Array.from({ length: n * n }, (_, p) => { const i = p % n, j = (p / n) | 0; return Math.exp((-k * Math.hypot(i > n / 2 ? i - n : i, j > n / 2 ? j - n : j)) / n); })); return KEPT.get(key); };
/** Pictures filtered by exp(−κ|f|), f in cycles per pixel, two at a time: the inverse transform of a real, even gain times a Hermitian spectrum is real. */
export function lose(F, n, k1, k2) { const A1 = keptAt(n, k1), B1 = keptAt(n, k2),  re = new Float64Array(n * n), im = new Float64Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = j * n + i, a = A1[p], b = B1[p]; re[p] = a * F.re[p] - b * F.im[p]; im[p] = a * F.im[p] + b * F.re[p]; } for (let p = 0; p < n * n; p++) im[p] = -im[p]; for (let j = 0; j < n; j++) fft(re, im, n, j * n, 1); for (let i = 0; i < n; i++) fft(re, im, n, i, n); const A = new Float32Array(n * n), B = new Float32Array(n * n); for (let p = 0; p < n * n; p++) { A[p] = re[p] / (n * n); B[p] = -im[p] / (n * n); } return [A, B]; }

/* ── 8.6: the air ── */
export const NM = [650, 550, 450], AIR520 = 0.0132; // wavelengths for R, G, B; extinction of clean air at 520 nm, per km (secondary source)
/** Extinction per km for R, G, B: clean air (λ⁻⁴) plus haze that treats all colours alike. */
export const extinction = (haze, air = 1) => NM.map((l) => air * AIR520 * (520 / l) ** 4 + haze);
/** Light from an object of luminance L0 at distance d: what survives, plus the light of the air. The first X km of air may lie in shadow. */
export const through = (L0, Lh, b, d, X = 0) => L0 * Math.exp(-b * d) + Lh * Math.max(0, Math.exp(-b * Math.min(X, d)) - Math.exp(-b * d));
export const horizon = (Lh, b, X = 0) => Lh * Math.exp(-b * X);
export const airlight = (b, d) => 1 - Math.exp(-b * d);
/** Distance at which the contrast C0 has fallen to eps (0 if it starts below). */
export const range = (b, C0 = 1, eps = 0.02) => Math.max(0, Math.log(Math.abs(C0) / eps) / b);
/** Places in the landscape behind Ginevra: medians of 16 × 16 px in the Gallery's 2327 × 2400 image, linear light. x, y in that image. */
export const PLACES = [['brown bank', 2244, 1666], ['middle slope', 1740, 1529], ['blue trees', 1896, 1483], ['farthest ridge', 2116, 1455], ['sky above it', 2143, 1373]];
