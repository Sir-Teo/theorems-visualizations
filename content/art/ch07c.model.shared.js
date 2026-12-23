// Computation for ART 7.7 (ordered dither), 7.8 (error diffusion) and 7.10 (a JPEG coder). No drawing here.
import { srgbDec, srgbEnc } from './ch04.shared.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const LIGHT = Float32Array.from({ length: 256 }, (_, i) => srgbDec(i)), CODE = Uint8Array.from({ length: 4097 }, (_, i) => Math.round(srgbEnc(i / 4096)));
/** sRGB code 0–255 → share of full light, and back to the nearest code. */
export const light = (c) => LIGHT[c], code = (u) => (u < 0.01 ? Math.round(srgbEnc(clamp(u))) : CODE[Math.round(clamp(u) * 4096)]);
export const mean = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s / a.length; };
/** A small seeded generator of numbers in [0, 1). */
export const random = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ── a small lossless picture format: median-edge prediction (as in LOCO-I) and adaptive Rice codes ── */
export function unpack(text, w, h, ch) {
  const bin = atob(text), out = new Uint8Array(w * h * ch); let at = 0;
  const bit = () => { const b = (bin.charCodeAt(at >> 3) >> (7 - (at & 7))) & 1; at++; return b; }, take = (n) => { let v = 0; while (n--) v = 2 * v + bit(); return v; };
  for (let c = 0; c < ch; c++) {
    const P = new Uint8Array(w * h), A = new Float64Array(9).fill(8), N = new Float64Array(9).fill(1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, a = x ? P[i - 1] : y ? P[i - w] : 128, b = y ? P[i - w] : a, q = x && y ? P[i - w - 1] : b, d = y && x < w - 1 ? P[i - w + 1] : b;
      const p = q >= Math.max(a, b) ? Math.min(a, b) : q <= Math.min(a, b) ? Math.max(a, b) : a + b - q, t = Math.min(8, Math.floor(Math.log2(Math.abs(a - q) + Math.abs(b - q) + Math.abs(d - b) + 1)));
      let k = 0, u = 0; while (N[t] * 2 ** k < A[t]) k++; while (u < 20 && bit()) u++;
      const m = u < 20 ? u * 2 ** k + take(k) : take(8); P[i] = p + (m & 1 ? -(m + 1) / 2 : m / 2);
      A[t] += m >> 1; if (++N[t] > 64) { A[t] /= 2; N[t] /= 2; }
    }
    for (let i = 0; i < w * h; i++) if (ch === 1) out[i] = P[i]; else if (c === 0) out[3 * i] = out[3 * i + 1] = out[3 * i + 2] = P[i]; else out[3 * i + (c === 1 ? 0 : 2)] += P[i] - 128;
  }
  return out;
}

/* ── 7.7: threshold arrays ── */
/** Bayer's index matrix by the recursion I₂ₙ = [[4I+1, 4I+2], [4I+3, 4I]] from I₁ = [0]; n is a power of two. Row by row. */
export function bayer(n) {
  if (n === 1) return [0]; const m = n / 2, I = bayer(m);
  return Array.from({ length: n * n }, (_, i) => { const y = Math.floor(i / n), x = i % n; return 4 * I[(y % m) * m + (x % m)] + [[1, 2], [3, 0]][Math.floor(y / m)][Math.floor(x / m)]; });
}
/** Void-and-cluster ranks 0 … n²−1 (Ulichney 1993): Gaussian of 1.5 pixels with wrap-around. With a linear filter his phases 2 and 3 fill voids by the same rule. */
export function voidCluster(n, { seed = 5, sigma = 1.5, start = 0.1 } = {}) {
  const N = n * n, R = Math.min(n / 2 - 1, 8), sum = new Float64Array(N), on = new Uint8Array(N), G = [];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) G.push([dx, dy, Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma))]);
  const put = (i, s) => { on[i] = s > 0 ? 1 : 0; const x = i % n, y = (i - x) / n; for (const [dx, dy, g] of G) sum[((y + dy + n) % n) * n + ((x + dx + n) % n)] += s * g; };
  const cluster = () => { let b = -1; for (let i = 0; i < N; i++) if (on[i] && (b < 0 || sum[i] > sum[b])) b = i; return b; }, gap = () => { let b = -1; for (let i = 0; i < N; i++) if (!on[i] && (b < 0 || sum[i] < sum[b])) b = i; return b; };
  const r = random(seed); let ones = 0, swaps = 0; while (ones < Math.max(1, Math.round(start * N))) { const i = Math.floor(r() * N); if (!on[i]) { put(i, 1); ones++; } }
  for (; swaps < 4 * N; swaps++) { const a = cluster(); put(a, -1); const b = gap(); put(b, 1); if (a === b) break; }
  const rank = new Array(N), first = Uint8Array.from(on), keep = Float64Array.from(sum);
  for (let k = ones - 1; k >= 0; k--) { const a = cluster(); put(a, -1); rank[a] = k; }
  on.set(first); sum.set(keep); for (let k = ones; k < N; k++) { const b = gap(); put(b, 1); rank[b] = k; }
  return Object.assign(rank, { swaps });
}
/** Ordered dither: 1 where x exceeds (I + ½)/n² of the tiled array. */
export function ordered(x, w, h, I, n) { const T = Float64Array.from(I, (i) => (i + 0.5) / (n * n)), out = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out[j * w + i] = x[j * w + i] > T[(j % n) * n + (i % n)] ? 1 : 0; return out; }
/** One fresh random threshold per pixel, and the comparison with them. */
export const randomThresholds = (n, seed = 3) => { const r = random(seed); return Float64Array.from({ length: n }, r); };
export const against = (x, T) => { const out = new Uint8Array(x.length); for (let i = 0; i < out.length; i++) out[i] = x[i] > T[i] ? 1 : 0; return out; };
/** Random thresholds: the rms difference to expect between b × b block averages of x and of its dots (each pixel is white with chance x, so its variance is x(1 − x)). */
export const randomMiss = (x, b) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * (1 - x[i]); return Math.sqrt(s / x.length) / b; };
/** Means of b × b blocks, row by row. */
export function blocks(x, w, h, b) { const nx = Math.floor(w / b), ny = Math.floor(h / b), out = new Float64Array(nx * ny); for (let j = 0; j < ny * b; j++) for (let i = 0; i < nx * b; i++) out[Math.floor(j / b) * nx + Math.floor(i / b)] += x[j * w + i]; return out.map((s) => s / (b * b)); }
export const rmsDiff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s / a.length); };
/** Gaussian blur of a light field; near an edge only the part of the kernel inside counts. */
export function blur(x, w, h, sigma) {
  const R = Math.ceil(3 * sigma), k = Array.from({ length: R + 1 }, (_, i) => Math.exp(-(i * i) / (2 * sigma * sigma)));
  const pass = (a, n, m, step, jump) => { const o = new Float32Array(a.length); for (let i = 0; i < n; i++) { const lo = Math.max(-R, -i), hi = Math.min(R, n - 1 - i); let t = 0; for (let d = lo; d <= hi; d++) t += k[Math.abs(d)]; for (let d = lo; d <= hi; d++) { const g = k[Math.abs(d)] / t; for (let j = 0, p = i * step, q = (i + d) * step; j < m; j++, p += jump, q += jump) o[p] += g * a[q]; } } return o; };
  return pass(pass(x, w, h, 1, w), h, w, w, 1);
}
function fft(re, im, n, at, step) { // in place, n a power of two
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const p = at + i * step, q = at + j * step; [re[p], re[q]] = [re[q], re[p]]; [im[p], im[q]] = [im[q], im[p]]; } }
  for (let len = 2; len <= n; len <<= 1) for (let k = 0; k < len / 2; k++) { const c = Math.cos((2 * Math.PI * k) / len), s = -Math.sin((2 * Math.PI * k) / len); for (let i = k; i < n; i += len) { const p = at + i * step, q = p + (len / 2) * step, a = re[q] * c - im[q] * s, b = re[q] * s + im[q] * c; re[q] = re[p] - a; im[q] = im[p] - b; re[p] += a; im[p] += b; } }
}
/** Power of the grain of 0/1 tiles (n × n each), averaged over the tiles and scaled so that uncorrelated noise gives 1. Zero frequency removed; null if every tile is flat. */
export function grain(tiles, n) {
  const P = new Float64Array(n * n); let used = 0;
  for (const t of tiles) { const m = mean(t), q = m * (1 - m); if (q < 1e-12) continue; const re = Float64Array.from(t, (a) => a - m), im = new Float64Array(n * n); for (let j = 0; j < n; j++) fft(re, im, n, j * n, 1); for (let i = 0; i < n; i++) fft(re, im, n, i, n); for (let i = 0; i < n * n; i++) P[i] += (re[i] ** 2 + im[i] ** 2) / (n * n * q); used++; }
  return used ? P.map((p) => p / used) : null;
}
/** Share of the grain's power at spatial frequencies up to f (cycles per pixel), as points [f, share]. */
const RINGS = new Map(), rings = (n) => { if (!RINGS.has(n)) { const all = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (i || j) all.push([Math.hypot(Math.min(i, n - i), Math.min(j, n - j)) / n, j * n + i]); all.sort((p, q) => p[0] - q[0]); RINGS.set(n, all); } return RINGS.get(n); };
export function coarseShare(P, n) { const all = rings(n), out = [[0, 0]]; let s = 0, total = 0; for (const [, i] of all) total += P[i]; for (let k = 0; k < all.length; k++) { s += P[all[k][1]]; if (k + 1 === all.length || all[k + 1][0] - all[k][0] > 1e-9) out.push([all[k][0], s / total]); } return out; }
/** Principal frequency of well-spread dots for tone g (Ulichney): √g for g ≤ ½, √(1−g) above, in cycles per pixel. */
export const principal = (g) => Math.sqrt(Math.min(g, 1 - g));

/* ── 7.8: error diffusion ── */
export const FS = [7, 3, 5, 1]; // sixteenths: ahead, below-behind, below, below-ahead
/** Diffuse x (row by row) to 0/1. weights in sixteenths; jitter: threshold ½ ± jitter. Books are kept: Σin − Σout = lost over the edges + never passed on (weights not summing to 16) . */
export function diffuse(x, w, h, { weights = FS, serpentine = false, jitter = 0, seed = 9, stop = w * h } = {}) {
  const [a, b, c, d] = weights.map((q) => q / 16), kept = 1 - a - b - c - d, r = random(seed), out = new Uint8Array(w * h), err = new Float64Array(w * h), value = new Float64Array(w * h), carry = new Float64Array(w * h), debt = new Float64Array(h);
  let lost = 0, unpassed = 0, worst = 0, sum = 0, n = 0, wild = false;
  for (let j = 0; j < h && n < stop; j++) {
    const s = serpentine && j % 2 ? -1 : 1;
    for (let k = 0; k < w && n < stop; k++, n++) {
      const i = s > 0 ? k : w - 1 - k, p = j * w + i, v = x[p] + carry[p], o = v >= 0.5 + (jitter ? jitter * (2 * r() - 1) : 0) ? 1 : 0; let e = v - o; if (Math.abs(e) > 1e6) { e = Math.sign(e) * 1e6; wild = true; }
      value[p] = v; out[p] = o; err[p] = e; carry[p] = 0; sum += x[p] - o; unpassed += kept * e; if (Math.abs(e) > worst) worst = Math.abs(e);
      const ahead = i + s >= 0 && i + s < w, back = i - s >= 0 && i - s < w, below = j + 1 < h;
      if (ahead) carry[p + s] += a * e; else lost += a * e; if (below && back) carry[p + w - s] += b * e; else lost += b * e; if (below) carry[p + w] += c * e; else lost += c * e; if (below && ahead) carry[p + w + s] += d * e; else lost += d * e;
    }
    debt[j] = sum;
  }
  let pending = 0; for (const q of carry) pending += q;
  return { out, err, value, carry, lost, unpassed, pending, worst, sum, debt, wild, n };
}

/* ── 7.10: baseline JPEG ── */
/** Example quantization tables of ITU-T T.81, Annex K.1 and K.2, and the typical Huffman tables K.3–K.6 (code counts for lengths 1–16, then symbols, in hexadecimal). */
export const QY = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
export const QC = [17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99, 24, 26, 56, 99, 99, 99, 99, 99, 47, 66, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99];
const HUFF = {
  dcY: ['00010501010101010100000000000000', '000102030405060708090a0b'],
  acY: ['0002010303020403050504040000017d', '01020300041105122131410613516107227114328191a1082342b1c11552d1f02433627282090a161718191a25262728292a3435363738393a434445464748494a535455565758595a636465666768696a737475767778797a838485868788898a92939495969798999aa2a3a4a5a6a7a8a9aab2b3b4b5b6b7b8b9bac2c3c4c5c6c7c8c9cad2d3d4d5d6d7d8d9dae1e2e3e4e5e6e7e8e9eaf1f2f3f4f5f6f7f8f9fa'],
  dcC: ['00030101010101010101010000000000', '000102030405060708090a0b'],
  acC: ['00020102040403040705040400010277', '000102031104052131061241510761711322328108144291a1b1c109233352f0156272d10a162434e125f11718191a262728292a35363738393a434445464748494a535455565758595a636465666768696a737475767778797a82838485868788898a92939495969798999aa2a3a4a5a6a7a8a9aab2b3b4b5b6b7b8b9bac2c3c4c5c6c7c8c9cad2d3d4d5d6d7d8d9dae2e3e4e5e6e7e8e9eaf2f3f4f5f6f7f8f9fa'],
};
const bytesOf = (s) => s.match(/../g).map((x) => parseInt(x, 16));
export const HUFFMAN = Object.fromEntries(Object.entries(HUFF).map(([k, [a, b]]) => { const counts = bytesOf(a), symbols = bytesOf(b), code = new Uint16Array(256), length = new Uint8Array(256); let c = 0, i = 0; counts.forEach((n, l) => { for (let q = 0; q < n; q++, i++) { code[symbols[i]] = c++; length[symbols[i]] = l + 1; } c <<= 1; }); return [k, { counts, symbols, code, length }]; }));
/** Zigzag order: position in the scan → index 8·row + column. */
export const ZIGZAG = Array.from({ length: 64 }, (_, i) => i).sort((p, q) => { const a = p >> 3, b = p & 7, c = q >> 3, d = q & 7, s = a + b, t = c + d; return s - t || (s % 2 ? a - c : b - d); });
/** The libjpeg quality rule: 50 keeps the table, 100 gives all ones. */
export const quantTable = (T, q) => { const S = q < 50 ? Math.floor(5000 / q) : 200 - 2 * q; return T.map((t) => clamp(Math.floor((t * S + 50) / 100), 1, 255)); };
const COS = Float64Array.from({ length: 64 }, (_, i) => { const u = i >> 3, x = i & 7; return (u ? 0.5 : Math.SQRT1_2 / 2) * Math.cos(((2 * x + 1) * u * Math.PI) / 16); }), TMP = new Float64Array(64), round = (x) => (x < 0 ? -Math.floor(0.5 - x) : Math.floor(x + 0.5));
/** 8 × 8 cosine transform of samples already reduced by 128 (a → F, both 64 long, F[8·v + u] with v down). */
export function dct(a, F, at = 0) { for (let y = 0; y < 8; y++) for (let u = 0; u < 8; u++) { let s = 0; for (let x = 0; x < 8; x++) s += COS[8 * u + x] * a[8 * y + x]; TMP[8 * y + u] = s; } for (let u = 0; u < 8; u++) for (let v = 0; v < 8; v++) { let s = 0; for (let y = 0; y < 8; y++) s += COS[8 * v + y] * TMP[8 * y + u]; F[at + 8 * v + u] = s; } return F; }
export function idct(F, a) { for (let v = 0; v < 8; v++) for (let x = 0; x < 8; x++) { let s = 0; for (let u = 0; u < 8; u++) s += COS[8 * u + x] * F[8 * v + u]; TMP[8 * v + x] = s; } for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) { let s = 0; for (let v = 0; v < 8; v++) s += COS[8 * v + y] * TMP[8 * v + x]; a[8 * y + x] = s; } return a; }
/** Transform every 8 × 8 block of a plane (sides are multiples of 8). */
export function transform(P, w, h) { const F = new Float32Array(w * h), a = new Float64Array(64); for (let by = 0, k = 0; by < h; by += 8) for (let bx = 0; bx < w; bx += 8, k += 64) { for (let i = 0; i < 64; i++) a[i] = P[(by + (i >> 3)) * w + bx + (i & 7)] - 128; dct(a, F, k); } return F; }
export function quantise(F, Q) { const K = new Int16Array(F.length); for (let i = 0; i < F.length; i++) K[i] = round(F[i] / Q[i & 63]); return K; }
export function restore(K, Q, w, h) { const P = new Uint8Array(w * h), F = new Float64Array(64), a = new Float64Array(64); for (let by = 0, k = 0; by < h; by += 8) for (let bx = 0; bx < w; bx += 8, k += 64) { let ac = 0; for (let i = 0; i < 64; i++) { F[i] = K[k + i] * Q[i]; if (i) ac |= K[k + i]; } if (ac) idct(F, a); else a.fill(F[0] / 8); for (let i = 0; i < 64; i++) P[(by + (i >> 3)) * w + bx + (i & 7)] = clamp(Math.floor(a[i] + 128.5), 0, 255); } return P; }
const sizeOf = (v) => 32 - Math.clz32(Math.abs(v)), extra = (v, s) => (v < 0 ? v + (1 << s) - 1 : v), bin = (v, n) => (n ? v.toString(2).padStart(n, '0') : '');
/** The coded words of one quantised block: [{name, code, bits}] ; pred is the previous block's first coefficient. */
export function words(K, at, pred, dc, ac) {
  const out = [], d = K[at] - pred, s = sizeOf(d); let run = 0, last = 63; out.push({ name: 'mean', value: d, run: 0, code: bin(dc.code[s], dc.length[s]), bits: bin(extra(d, s), s) }); while (last && !K[at + ZIGZAG[last]]) last--;
  for (let i = 1; i <= last; i++) { const q = K[at + ZIGZAG[i]]; if (!q) { run++; continue; } while (run > 15) { out.push({ name: 'zeros', value: 0, run: 16, code: bin(ac.code[0xf0], ac.length[0xf0]), bits: '' }); run -= 16; } const z = sizeOf(q), y = 16 * run + z; out.push({ name: 'value', value: q, run, code: bin(ac.code[y], ac.length[y]), bits: bin(extra(q, z), z) }); run = 0; }
  if (last < 63) out.push({ name: 'end', value: 0, run: 63 - last, code: bin(ac.code[0], ac.length[0]), bits: '' }); return out;
}
/** Bytes of a scan. comps: [{K, cols, h (blocks per unit, across and down), dc, ac}]; units: [across, down]. */
export function scan(comps, [mx, my]) {
  let buf = new Uint8Array(1 << 15), n = 0, acc = 0, have = 0;
  const put = (v, len) => { acc = (acc << len) | v; have += len; while (have >= 8) { const b = (acc >> (have - 8)) & 255; have -= 8; if (n + 2 > buf.length) { const big = new Uint8Array(2 * buf.length); big.set(buf); buf = big; } buf[n++] = b; if (b === 255) buf[n++] = 0; } acc &= (1 << have) - 1; };
  const pred = comps.map(() => 0);
  for (let y = 0; y < my; y++) for (let x = 0; x < mx; x++) comps.forEach((c, m) => { for (let j = 0; j < c.h; j++) for (let i = 0; i < c.h; i++) {
    const { K, dc, ac } = c, at = 64 * ((y * c.h + j) * c.cols + x * c.h + i), d = K[at] - pred[m], s = sizeOf(d); pred[m] = K[at]; put(dc.code[s], dc.length[s]); if (s) put(extra(d, s), s);
    let last = 63, run = 0; while (last && !K[at + ZIGZAG[last]]) last--;
    for (let k = 1; k <= last; k++) { const q = K[at + ZIGZAG[k]]; if (!q) { run++; continue; } while (run > 15) { put(ac.code[0xf0], ac.length[0xf0]); run -= 16; } const z = sizeOf(q); put(ac.code[16 * run + z], ac.length[16 * run + z]); put(extra(q, z), z); run = 0; }
    if (last < 63) put(ac.code[0], ac.length[0]);
  } });
  if (have) put((1 << (8 - have)) - 1, 8 - have); return buf.slice(0, n);
}
/** Header bytes of the file: markers, tables, sizes. One component if grey, three if colour. */
function header(w, h, tables, sub) {
  const col = tables.length > 1, b = [0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0], seg = (m, d) => b.push(0xff, m, (d.length + 2) >> 8, (d.length + 2) & 255, ...d);
  tables.forEach((Q, i) => seg(0xdb, [i, ...ZIGZAG.map((z) => Q[z])])); seg(0xc0, [8, h >> 8, h & 255, w >> 8, w & 255, col ? 3 : 1, 1, sub ? 0x22 : 0x11, 0, ...(col ? [2, 0x11, 1, 3, 0x11, 1] : [])]);
  (col ? ['dcY', 'acY', 'dcC', 'acC'] : ['dcY', 'acY']).forEach((k) => seg(0xc4, [(k[0] === 'a' ? 16 : 0) + (k[2] === 'C' ? 1 : 0), ...HUFFMAN[k].counts, ...HUFFMAN[k].symbols])); seg(0xda, col ? [3, 1, 0, 2, 0x11, 3, 0x11, 0, 63, 0] : [1, 1, 0, 0, 63, 0]); return b;
}
const file = (head, data) => { const f = new Uint8Array(head.length + data.length + 2); f.set(head); f.set(data, head.length); f.set([0xff, 0xd9], head.length + data.length); return f; };
/** Everything about a picture that does not depend on the quality: planes and their transforms. px: bytes, ch 1 or 3; sub halves the colour planes both ways (sides then multiples of 16). */
export function prepare(px, w, h, ch, sub = false) {
  if (ch === 1) return { px, w, h, ch, sub: false, planes: [{ w, h, F: transform(px, w, h) }] };
  const n = w * h, Y = new Uint8Array(n); let B = new Uint8Array(n), R = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const r = px[3 * i], g = px[3 * i + 1], b = px[3 * i + 2]; Y[i] = Math.round(0.299 * r + 0.587 * g + 0.114 * b); B[i] = clamp(Math.round(-0.1687 * r - 0.3313 * g + 0.5 * b + 128), 0, 255); R[i] = clamp(Math.round(0.5 * r - 0.4187 * g - 0.0813 * b + 128), 0, 255); }
  const half = (P) => { const q = new Uint8Array(n / 4); for (let y = 0; y < h / 2; y++) for (let x = 0; x < w / 2; x++) { const i = 2 * y * w + 2 * x; q[(y * w) / 2 + x] = (P[i] + P[i + 1] + P[i + w] + P[i + w + 1] + 2) >> 2; } return q; };
  const cw = sub ? w / 2 : w, chh = sub ? h / 2 : h; if (sub) { B = half(B); R = half(R); }
  return { px, w, h, ch, sub, planes: [{ w, h, F: transform(Y, w, h) }, { w: cw, h: chh, F: transform(B, cw, chh) }, { w: cw, h: chh, F: transform(R, cw, chh) }] };
}
/** Save and reopen: the file's bytes, the decoded pixels and the error. */
export function saveJpeg(S, q) {
  const tables = S.ch === 1 ? [quantTable(QY, q)] : [quantTable(QY, q), quantTable(QC, q)], { w, h } = S, K = S.planes.map((p, i) => quantise(p.F, tables[Math.min(i, tables.length - 1)])), u = S.sub ? 16 : 8;
  const bytes = file(header(w, h, tables, S.sub), scan(K.map((k, i) => ({ K: k, cols: S.planes[i].w / 8, h: S.sub && !i ? 2 : 1, dc: HUFFMAN[i ? 'dcC' : 'dcY'], ac: HUFFMAN[i ? 'acC' : 'acY'] })), [w / u, h / u]));
  const D = K.map((k, i) => restore(k, tables[Math.min(i, tables.length - 1)], S.planes[i].w, S.planes[i].h)); let px = D[0];
  if (S.ch === 3) { px = new Uint8Array(3 * w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, j = S.sub ? (y >> 1) * (w >> 1) + (x >> 1) : i, Y = D[0][i], b = D[1][j] - 128, r = D[2][j] - 128; px[3 * i] = clamp(Math.round(Y + 1.402 * r), 0, 255); px[3 * i + 1] = clamp(Math.round(Y - 0.34414 * b - 0.71414 * r), 0, 255); px[3 * i + 2] = clamp(Math.round(Y + 1.772 * b), 0, 255); } }
  let nonzero = 0; for (const k of K) for (let i = 0; i < k.length; i++) if (k[i]) nonzero++;
  return { bytes, size: bytes.length, px, K, tables, nonzero, total: K.reduce((s, k) => s + k.length, 0), psnr: psnr(S.px, px) };
}
/** Peak signal-to-noise ratio in dB for 8-bit code values; Infinity if equal. */
export const psnr = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; } return s ? 10 * Math.log10((255 * 255 * a.length) / s) : Infinity; };
export const luma = (px, ch) => (ch === 1 ? px : Uint8Array.from({ length: px.length / 3 }, (_, i) => Math.round(0.299 * px[3 * i] + 0.587 * px[3 * i + 1] + 0.114 * px[3 * i + 2])));
/** Mean step between neighbours across 8 × 8 block borders ÷ mean step inside blocks, both directions. */
export function blocking(P, w, h) { let a = 0, na = 0, b = 0, nb = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (x < w - 1) { const d = Math.abs(P[i + 1] - P[i]); if (x % 8 === 7) { a += d; na++; } else { b += d; nb++; } } if (y < h - 1) { const d = Math.abs(P[i + w] - P[i]); if (y % 8 === 7) { a += d; na++; } else { b += d; nb++; } } } return b ? a / na / (b / nb) : a ? Infinity : 1; }
/** Move a picture right by s pixels; what leaves on the right enters on the left. */
export const roll = (P, w, h, s) => { const o = new Uint8Array(P.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[y * w + ((x + s) % w)] = P[y * w + x]; return o; };
