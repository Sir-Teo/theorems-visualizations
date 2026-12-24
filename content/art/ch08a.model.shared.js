// Models for ART 8.1, 8.2 and 8.5: pictures as sums of gratings, blur, hybrid images. No drawing here.
// A picture is an array of N × N numbers, in shares of the white of the screen (linear light), treated as periodic. Frequencies are whole cycles per picture.
import { fft2 } from './ch07b.model.shared.js';
import { srgbDec, srgbEnc } from './ch04.shared.js';
import { watson } from './ch07a.model.shared.js';
export { watson };

export const N = 256, SIZE = N * N, GRATINGS = (SIZE - 4) / 2 + 3; // pairs of points, and three points that are their own twin
const TAU = 2 * Math.PI, DEC = Float64Array.from({ length: 256 }, (_, i) => srgbDec(i));
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const enc = (() => { const T = Uint8ClampedArray.from({ length: 4097 }, (_, i) => Math.round(srgbEnc(i / 4096))); return (u) => (u < 0.01 ? Math.round(srgbEnc(Math.max(0, u))) : T[Math.round(Math.min(1, u) * 4096)]); })();
export const toLight = (codes) => Float64Array.from(codes, (c) => DEC[c]);
export const mean = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s / a.length; };
export const rms = (a, m = mean(a)) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - m) ** 2; return Math.sqrt(s / a.length); };
export const maxGap = (a, b) => { let g = 0; for (let i = 0; i < a.length; i++) g = Math.max(g, Math.abs(a[i] - b[i])); return g; };
export function correlation(a, b) { const p = mean(a), q = mean(b); let ab = 0, aa = 0, bb = 0; for (let i = 0; i < a.length; i++) { const x = a[i] - p, y = b[i] - q; ab += x * y; aa += x * x; bb += y * y; } return aa * bb ? ab / Math.sqrt(aa * bb) : 0; }
/** Small seeded generator of numbers in [0, 1). */
export const random = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ── the frequency plane ── */
export const signed = (k) => (k < N / 2 ? k : k - N); // index → whole cycles, −128 … 127
/** Distance of each point from the centre, in cycles per picture. */
export const RADIUS = (() => { const r = new Float64Array(SIZE); for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) r[v * N + u] = Math.hypot(signed(u), signed(v)); return r; })();
export const twin = (k) => ((N - (k >> 8)) & 255) * N + ((N - (k & 255)) & 255);
/** One index of every ± pair, the mean left out. */
export const PAIRS = (() => { const out = []; for (let k = 1; k < SIZE; k++) if (twin(k) >= k) out.push(k); return Int32Array.from(out); })();
export function transform(img) { const re = Float64Array.from(img), im = new Float64Array(SIZE); fft2(re, im, N); return { re, im }; }
/** Inverse transform of two real pictures at once: the spectra A and B give back a and b. */
export function inverse(Ar, Ai, Br, Bi) {
  const re = new Float64Array(SIZE), im = new Float64Array(SIZE); for (let i = 0; i < SIZE; i++) { re[i] = Ar[i] - (Bi ? Bi[i] : 0); im[i] = Ai[i] + (Br ? Br[i] : 0); }
  fft2(im, re, N); for (let i = 0; i < SIZE; i++) { re[i] /= SIZE; im[i] /= SIZE; } return [re, im];
}
/** Picture with its transform, and the energy of its deviations from the mean, |F|²/N² summed. */
export function prepare(img) { const F = transform(img), E = new Float64Array(SIZE); let total = 0; for (let k = 1; k < SIZE; k++) { E[k] = F.re[k] ** 2 + F.im[k] ** 2; total += E[k]; } return { img, F, E, total, mean: F.re[0] / SIZE }; }

/* ── 8.1 ── */
/** Turns of random phases with φ(−f) = −φ(f), so that the picture stays real; points that are their own twin keep theirs. */
export const TURNS = (seed) => { const r = random(seed), c = new Float64Array(SIZE).fill(1), s = new Float64Array(SIZE); for (const k of PAIRS) { const t = twin(k), a = TAU * r(); if (t === k) continue; c[k] = c[t] = Math.cos(a); s[k] = Math.sin(a); s[t] = -s[k]; } return { c, s }; };
/** Split a picture into the gratings with a ≤ |f| < b and all others. The mean stays with neither: both parts have mean 0. turns: phases to add inside the ring. */
export function splitRing(P, a, b, turns) {
  const { re, im } = P.F, Ar = new Float64Array(SIZE), Ai = new Float64Array(SIZE), Br = new Float64Array(SIZE), Bi = new Float64Array(SIZE); let inside = 0, count = 0;
  for (let k = 1; k < SIZE; k++) if (RADIUS[k] >= a && RADIUS[k] < b) { inside += P.E[k]; count += twin(k) === k ? 1 : 0.5; if (turns) { Ar[k] = re[k] * turns.c[k] - im[k] * turns.s[k]; Ai[k] = re[k] * turns.s[k] + im[k] * turns.c[k]; } else { Ar[k] = re[k]; Ai[k] = im[k]; } } else { Br[k] = re[k]; Bi[k] = im[k]; }
  const [ring, rest] = inverse(Ar, Ai, Br, Bi); return { ring, rest, share: inside / P.total, count: Math.round(count) };
}
/** Contrast amplitude of a grating: its swing about the mean, divided by the mean. */
export const amplitude = (P, k) => ((twin(k) === k ? 1 : 2) * Math.sqrt(P.E[k])) / SIZE / P.mean;
/** Mean amplitude in rings of growing width, and the exponent k of A ∝ 1/f^k fitted between 4 and 100 cycles per picture. */
export function fallOff(P) {
  const edges = [...new Set(Array.from({ length: 25 }, (_, i) => Math.round(1 * 128 ** (i / 24))))], pts = [];
  for (let j = 0; j < edges.length - 1; j++) { let s = 0, l = 0, n = 0; for (let k = 1; k < SIZE; k++) if (RADIUS[k] >= edges[j] && RADIUS[k] < edges[j + 1]) { s += amplitude(P, k); l += Math.log(RADIUS[k]); n++; } pts.push([Math.exp(l / n), s / n]); }
  const use = pts.filter(([f]) => f >= 4 && f <= 100).map(([f, y]) => [Math.log(f), Math.log(y)]), mx = mean(use.map((p) => p[0])), my = mean(use.map((p) => p[1])); let a = 0, b = 0; for (const [x, y] of use) { a += (x - mx) * (y - my); b += (x - mx) ** 2; }
  return { pts, slope: -a / b, at: (f) => Math.exp(my + (a / b) * (Math.log(f) - mx)) };
}
/** Orders in which gratings may be added, with the running share of the energy. */
export function ordering(P, kind, seed = 5) {
  const list = Array.from(PAIRS), own = (k) => P.E[k] * (twin(k) === k ? 1 : 2);
  if (kind === 'strong') list.sort((a, b) => own(b) - own(a)); else if (kind === 'coarse') list.sort((a, b) => RADIUS[a] - RADIUS[b] || own(b) - own(a)); else { const r = random(seed); for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } }
  const share = new Float64Array(list.length + 1); for (let i = 0; i < list.length; i++) share[i + 1] = share[i] + own(list[i]) / P.total; return { list, share };
}
/** The first n gratings of an order, added up (without the mean). */
export function partial(P, order, n) { const A = new Float64Array(SIZE), B = new Float64Array(SIZE); for (let i = 0; i < n; i++) { const k = order.list[i], t = twin(k); A[k] = P.F.re[k]; B[k] = P.F.im[k]; A[t] = P.F.re[t]; B[t] = P.F.im[t]; } return inverse(A, B)[0]; }
/** One grating as a picture. */
export function grating(P, k) { const u = signed(k & 255), v = signed(k >> 8), a = Math.atan2(P.F.im[k], P.F.re[k]), h = amplitude(P, k) * P.mean, out = new Float64Array(SIZE); for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) out[i] = h * Math.cos((TAU * (((u * x + v * y) % N) + N)) / N + a); return { img: out, u, v }; }
/** Amplitudes of A (null: all equal) with the phases of B (null: random). A share `lost` of the phases of B is replaced by random ones. */
export function chimera(A, B, lost = 0, seed = 11) {
  const re = new Float64Array(SIZE), im = new Float64Array(SIZE), r = random(seed);
  for (const k of PAIRS) { const t = twin(k), p = r(), q = r(), h = A ? Math.sqrt(A.E[k]) : 1, z = !B || p < lost ? (t === k ? (q < 0.5 ? 0 : Math.PI) : TAU * q) : Math.atan2(B.F.im[k], B.F.re[k]); re[k] = re[t] = h * Math.cos(z); if (t !== k) { im[k] = h * Math.sin(z); im[t] = -im[k]; } }
  return inverse(re, im)[0];
}

/* ── 8.2 ── */
export const gaussGain = (f, s) => Math.exp(-2 * (Math.PI * s * f) ** 2); // f in cycles per pixel, s in pixels
export const HALF = Math.sqrt(2 * Math.log(2)) / TAU; // half gain at f = HALF / s
const line = (kind, p, tail = 8.4) => { const r = kind === 'gauss' ? Math.min(N, Math.ceil(tail * p)) : p, w = Float64Array.from({ length: 2 * r + 1 }, (_, i) => (kind === 'gauss' ? Math.exp(-((i - r) ** 2) / (2 * p * p)) : 1)); let s = 0; for (const x of w) s += x; return { r, w: w.map((x) => x / s) }; };
/** Rows of a disc of radius p + ½ pixels: half-length of each row. */
export const discRows = (p) => Array.from({ length: 2 * p + 1 }, (_, j) => Math.floor(Math.sqrt((p + 0.5) ** 2 - (j - p) ** 2)));
const place = (i, edge) => { if (edge === 'wrap') return ((i % N) + N) % N; const m = ((i % (2 * N)) + 2 * N) % (2 * N); return m < N ? m : 2 * N - 1 - m; };
/** Blur pixel by pixel: every new pixel is a weighted mean of its neighbours. No transform is used.
 *  kind: gauss (p = σ), box (p = half-width), disc (p, radius p + ½). edge: wrap or mirror. grow: the size rises from 0 at the left to 2p at the right. tail: the Gaussian ends after so many σ (5 leaves out less than a millionth of the weight). */
export function convolve(img, kind, p, { edge = 'wrap', grow = false, tail } = {}) {
  const size = (x) => { if (!grow) return p; const q = (2 * p * (x + 0.5)) / N; return kind === 'gauss' ? Math.max(0.3, q) : Math.round(q); }, out = new Float64Array(SIZE);
  if (kind === 'disc') {
    const M = 2 * p + 1, W = N + 2 * M, sums = new Float64Array(N * (W + 1)); // running sums along the rows
    for (let y = 0; y < N; y++) { let s = 0; for (let x = 0; x < W; x++) { s += img[y * N + place(x - M, edge)]; sums[y * (W + 1) + x + 1] = s; } }
    const D = Array.from({ length: N }, (_, x) => discRows(size(x))), n = D.map((d) => d.reduce((s, h) => s + 2 * h + 1, 0)), Q = size(N - 1); // the size never falls from left to right
    for (let j = -Q; j <= Q; j++) { let x0 = 0; while (size(x0) < Math.abs(j)) x0++; const half = Int32Array.from({ length: N }, (_, x) => (x < x0 ? 0 : D[x][j + size(x)])); for (let y = 0; y < N; y++) { const at = place(y + j, edge) * (W + 1) + M, o = y * N; for (let x = x0; x < N; x++) out[o + x] += sums[at + x + half[x] + 1] - sums[at + x - half[x]]; } }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) out[y * N + x] /= n[x];
    return out;
  }
  const rows = grow ? Array.from({ length: N }, (_, x) => line(kind, size(x), tail)) : null, one = grow ? null : line(kind, p, tail), R = one ? one.r : Math.max(...rows.map((q) => q.r));
  // weights[t][x]: weight of the two neighbours t pixels away, for column x; from[t]: the first column that reaches so far
  const weights = Array.from({ length: R + 1 }, (_, t) => Float64Array.from({ length: N }, (_, x) => { const q = one || rows[x]; return t > q.r ? 0 : q.w[q.r + t]; })), from = weights.map((w) => { const x = w.findIndex((z) => z > 0); return x < 0 ? N : x; });
  const gather = (to, o, src, at) => { // four distances at a time, for speed
    const w0 = weights[0], c = at(0); for (let x = 0; x < N; x++) to[o + x] = w0[x] * src[c + x]; let t = 1;
    for (; t + 3 <= R; t += 4) { const w1 = weights[t], w2 = weights[t + 1], w3 = weights[t + 2], w4 = weights[t + 3], a1 = at(-t), b1 = at(t), a2 = at(-t - 1), b2 = at(t + 1), a3 = at(-t - 2), b3 = at(t + 2), a4 = at(-t - 3), b4 = at(t + 3); for (let x = from[t]; x < N; x++) to[o + x] += w1[x] * (src[a1 + x] + src[b1 + x]) + w2[x] * (src[a2 + x] + src[b2 + x]) + w3[x] * (src[a3 + x] + src[b3 + x]) + w4[x] * (src[a4 + x] + src[b4 + x]); }
    for (; t <= R; t++) { const w = weights[t], a = at(-t), b = at(t); for (let x = from[t]; x < N; x++) to[o + x] += w[x] * (src[a + x] + src[b + x]); }
  };
  const mid = new Float64Array(SIZE), row = new Float64Array(N + 2 * R), near = Int32Array.from(row, (_, i) => place(i - R, edge)); // along the rows first, then down the columns
  for (let y = 0; y < N; y++) { for (let i = 0; i < row.length; i++) row[i] = img[y * N + near[i]]; gather(mid, y * N, row, (t) => R + t); }
  for (let y = 0; y < N; y++) gather(out, y * N, mid, (t) => place(y + t, edge) * N);
  return out;
}
const ROWS = [];
/** Factor by which the blur multiplies the grating (u, v) cycles per pixel. The Gaussian: its formula. Square and disc: the sum over the kernel's pixels. */
export function gain(kind, p, u, v = 0) {
  if (kind === 'gauss') return gaussGain(Math.hypot(u, v), p);
  if (kind === 'box') { const g = (f) => { const W = 2 * p + 1, d = Math.sin(Math.PI * f); return Math.abs(d) < 1e-12 ? 1 : Math.sin(W * Math.PI * f) / (W * d); }; return g(u) * g(v); }
  const rows = (ROWS[p] ||= discRows(p)), a = 2 * Math.cos(TAU * u), b = 2 * Math.cos(TAU * v), D = new Float64Array(p + 1); D[0] = 1; D[1] = 1 + a; for (let h = 2; h <= p; h++) D[h] = a * D[h - 1] - D[h - 2]; // D[h]: sum of a wave over a row of 2h + 1 pixels
  let s = D[rows[p]], n = 2 * rows[p] + 1, c = b / 2, old = 1; for (let t = 1; t <= p; t++) { const h = rows[p + t]; s += 2 * c * D[h]; n += 2 * (2 * h + 1); [c, old] = [b * c - old, c]; } return s / n;
}
/** The same blur in the frequency plane: every grating times its gain. high: 1 − gain instead. */
export function multiply(P, kind, p) {
  const re = new Float64Array(SIZE), im = new Float64Array(SIZE); let G;
  if (kind === 'disc') { const H = N / 2 + 1, rows = discRows(p), n = rows.reduce((s, h) => s + 2 * h + 1, 0), one = rows.map((h) => Float64Array.from({ length: H }, (_, u) => (u ? Math.sin(((2 * h + 1) * Math.PI * u) / N) / Math.sin((Math.PI * u) / N) : 2 * h + 1) / n)); G = new Float64Array(SIZE); // each row of the disc is a small square; the rows lie at different heights
    for (let v = 0; v < H; v++) for (let j = 0; j <= 2 * p; j++) { const c = Math.cos((TAU * v * (j - p)) / N), a = one[j], o = v * N; for (let u = 0; u < H; u++) G[o + u] += c * a[u]; }
    for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) G[v * N + u] = G[Math.min(v, N - v) * N + Math.min(u, N - u)]; }
  else { const g = Float64Array.from({ length: N }, (_, k) => gain(kind, p, signed(k) / N)); G = new Float64Array(SIZE); for (let v = 0, i = 0; v < N; v++) for (let u = 0; u < N; u++, i++) G[i] = g[u] * g[v]; }
  for (let i = 0; i < SIZE; i++) { re[i] = P.F.re[i] * G[i]; im[i] = P.F.im[i] * G[i]; } return { img: inverse(re, im)[0], G };
}
/** A sine star: `spokes` periods round the centre, light between 0 and 1. Its stripes have spokes/(2πr) cycles per pixel at radius r. */
export const SPOKES = 40, INNER = 15;
export const starFrequency = (r) => SPOKES / (TAU * r);
export function star() { const out = new Float64Array(SIZE); for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const X = x - 127.5, Y = y - 127.5; out[i] = Math.hypot(X, Y) < INNER ? 0.5 : 0.5 + 0.5 * Math.cos(SPOKES * Math.atan2(Y, X)); } return out; }
const RIM = (() => { const r = new Float64Array(SIZE), c = new Float64Array(SIZE); for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { r[i] = Math.hypot(x - 127.5, y - 127.5); c[i] = Math.cos(SPOKES * Math.atan2(y - 127.5, x - 127.5)); } return { r, c }; })();
/** Contrast left on a circle: overlap of its pixels (within 1.2 pixels of the radius) with the unblurred stripes, 1 for untouched, negative if light and dark have changed places. */
export function onCircle(img, r) { let a = 0, b = 0; const lo = Math.max(0, Math.floor(126 - r)), hi = Math.min(N - 1, Math.ceil(129 + r)); for (let y = lo; y <= hi; y++) for (let i = y * N + lo; i <= y * N + hi; i++) if (Math.abs(RIM.r[i] - r) < 1.2) { const c = RIM.c[i]; a += (img[i] - 0.5) * c; b += c * c; } return (2 * a) / b; }
/** Gain averaged over all directions of a grating of frequency f. */
export function roundGain(kind, p, f) { if (kind === 'gauss') return gaussGain(f, p); let s = 0; for (let i = 0; i < 48; i++) { const a = (Math.PI * (i + 0.5)) / 96; s += gain(kind, p, f * Math.cos(a), f * Math.sin(a)); } return s / 48; }
/** Blur with σ, store (as 8-bit codes or as computed), and prepare the way back. */
export function store(P, s, codes) {
  const { img } = multiply(P, 'gauss', s), kept = codes ? img.map((x) => DEC[Math.round(srgbEnc(clamp(x)))]) : img, F = transform(kept), rows = 101, noise = new Float64Array(rows), lost = new Float64Array(rows);
  for (let k = 1; k < SIZE; k++) { const f = RADIUS[k] / N, j = Math.min(rows - 1, Math.ceil(f / 0.0075 - 1e-9)), g = 1 / gaussGain(f, s); noise[j] += (F.re[k] * g - P.F.re[k]) ** 2 + (F.im[k] * g - P.F.im[k]) ** 2; lost[j] += P.E[k]; }
  for (let j = 1; j < rows; j++) noise[j] += noise[j - 1]; let tail = 0; const error = []; for (let j = rows - 1; j >= 0; j--) { error[j] = Math.sqrt((noise[j] + tail) / P.total); tail += lost[j]; } // error[j]: all gratings up to cut-off 0.0075 j are restored, finer ones dropped
  let blurred = 0; for (let k = 1; k < SIZE; k++) blurred += (F.re[k] - P.F.re[k]) ** 2 + (F.im[k] - P.F.im[k]) ** 2; let best = 0; error.forEach((e, j) => { if (e < error[best]) best = j; });
  return { kept, F, s, error, best, blurred: Math.sqrt(blurred / P.total) };
}
export const STEP = 0.0075; // cycles per pixel between offered cut-offs
export function unblur(Z, j) { const re = new Float64Array(SIZE), im = new Float64Array(SIZE); for (let k = 0; k < SIZE; k++) { const f = RADIUS[k] / N; if (k && Math.ceil(f / STEP - 1e-9) > j) continue; const g = 1 / gaussGain(f, Z.s); re[k] = Z.F.re[k] * g; im[k] = Z.F.im[k] * g; } return inverse(re, im)[0]; }

/* ── 8.5 ── */
export const cutGain = (f, cut) => 2 ** -((f / cut) ** 2); // Gaussian with gain ½ at the cut-off
/** Same mean, same rms contrast, so that neither picture wins by being darker or harsher. */
export function level(img, m, c) { const a = mean(img), s = (c * m) / rms(img, a); return img.map((x) => m + s * (x - a)); }
/** The two parts of a hybrid (both without the mean): coarse = A through a low-pass, fine = B minus its low-pass. blend: a plain average of A and B instead. */
export function hybrid(A, B, low, high, blend = false) {
  const Lr = new Float64Array(SIZE), Li = new Float64Array(SIZE), Hr = new Float64Array(SIZE), Hi = new Float64Array(SIZE);
  for (let k = 1; k < SIZE; k++) { const f = RADIUS[k], g = blend ? 0.5 : cutGain(f, low), h = blend ? 0.5 : 1 - cutGain(f, high); Lr[k] = A.F.re[k] * g; Li[k] = A.F.im[k] * g; Hr[k] = B.F.re[k] * h; Hi[k] = B.F.im[k] * h; }
  return { Lr, Li, Hr, Hi, mean: A.mean, low: radial(Lr, Li), high: radial(Hr, Hi) };
}
/** Energy in bins one cycle wide, in units of squared light. */
const radial = (re, im) => { const e = new Float64Array(183); for (let k = 1; k < SIZE; k++) e[Math.round(RADIUS[k])] += (re[k] ** 2 + im[k] ** 2) / SIZE / SIZE; return e; };
/** Visual angle in degrees of a picture seen from D times its height. */
export const angle = (D) => (2 * Math.atan(1 / (2 * D)) * 180) / Math.PI;
const PEAK = (() => { let f = 1, s = 0; for (let x = 0.5; x < 10; x += 0.001) if (watson(x) > s) { s = watson(x); f = x; } return { f, s }; })();
export { PEAK };
/** Model eye: contrast kept at f cycles per degree. Watson's typical sensitivity over its peak value; coarser than the peak nothing is lost. */
export const eye = (f) => (f <= PEAK.f ? 1 : Math.max(0, watson(f)) / PEAK.s);
/** Contrast (rms over mean) of a part after the model eye, from a distance of D picture heights. */
export function visible(e, m, D) { const a = angle(D); let s = 0; for (let f = 1; f < e.length; f++) s += e[f] * eye(f / a) ** 2; return Math.sqrt(s) / m; }
/** The picture after the model eye (D = null: as it is). */
export function look(H, D) { const a = D && angle(D), re = new Float64Array(SIZE), im = new Float64Array(SIZE); re[0] = H.mean * SIZE; for (let k = 1; k < SIZE; k++) { const g = D ? eye(RADIUS[k] / a) : 1; re[k] = g * (H.Lr[k] + H.Hr[k]); im[k] = g * (H.Li[k] + H.Hi[k]); } return inverse(re, im)[0]; }
/** Reduce to n × n by averaging light over each new pixel's area (n ≤ N). */
export function reduce(img, n) {
  const axis = Array.from({ length: n }, (_, i) => { const a = (i * N) / n, b = ((i + 1) * N) / n, q = []; for (let k = Math.floor(a); k < Math.min(N, Math.ceil(b - 1e-9)); k++) q.push([k, (Math.min(b, k + 1) - Math.max(a, k)) / (b - a)]); return q; }), mid = new Float64Array(N * n), out = new Float64Array(n * n);
  for (let y = 0; y < N; y++) axis.forEach((q, i) => { let s = 0; for (const [k, w] of q) s += w * img[y * N + k]; mid[y * n + i] = s; }); axis.forEach((q, j) => { for (let i = 0; i < n; i++) { let s = 0; for (const [k, w] of q) s += w * mid[k * n + i]; out[j * n + i] = s; } }); return out;
}
/** Straight lines between readings [x, y]; null outside them. */
export function between(pts, x) { if (x < pts[0][0] || x > pts.at(-1)[0]) return null; let i = 1; while (pts[i][0] < x) i++; const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + ((q - p) * (x - a)) / (b - a); }
/** First distance at which a falling series passes y. */
export function crossing(pts, y) { for (let i = 1; i < pts.length; i++) { const [a, p] = pts[i - 1], [b, q] = pts[i]; if (p >= y && q < y) return a + ((b - a) * (p - y)) / (p - q); } return null; }
