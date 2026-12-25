// Models for deep 8.4 (receptive field), 8.5 (pooling) and 8.6 (aliasing in strided networks). Everything is computed here; the trained digit networks are in ch08b.data.shared.js.

/** Seeded random numbers (mulberry32) and a normal draw. */
export const rng = (seed) => { let a = (seed * 0x9e3779b1) >>> 0; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; u.normal = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); return u; };
export const mod = (a, n) => ((a % n) + n) % n;
export const TIE = 1e-12; // two outputs count as the same below this difference

/* ── 8.4: receptive field ── */
/** Field r and step j (distance of neighbouring units, in input pixels) after every layer. A layer is { k, s, d }. */
export function fields(layers) { let r = 1, j = 1; return layers.map(({ k, s, d = 1 }) => { r += d * (k - 1) * j; j *= s; return { r, j }; }); }
export const fieldOf = (layers) => (layers.length ? fields(layers).at(-1).r : 1);
/** Units that one top unit can reach, level by level: levels[l] is a Map from unit number to the count of paths; unit 0 of every level sits above pixel 0. Kernels are odd and centred. */
export function cone(layers, top = 0) {
  const levels = Array(layers.length + 1); levels[layers.length] = new Map([[top, 1]]);
  for (let l = layers.length; l > 0; l--) { const { k, s, d } = layers[l - 1], down = new Map(), h = (k - 1) / 2; for (const [u, n] of levels[l]) for (let a = -h; a <= h; a++) { const q = u * s + a * d; down.set(q, (down.get(q) ?? 0) + n); } levels[l - 1] = down; }
  return levels;
}
const WIDE = 3; // channels of the random network that is poked
/** A network of random weights on the pixels -H..H: the change of one output when each pixel in turn is raised by 1. */
export function poke(layers, top, H, seed, relu) {
  const u = rng(seed), n = layers.length, W = 2 * H + 1, w = layers.map(({ k }, l) => Float64Array.from({ length: WIDE * (l ? WIDE : 1) * k }, () => u.normal() / Math.sqrt((l ? WIDE : 1) * k)));
  const jump = [1]; layers.forEach(({ s }) => jump.push(jump.at(-1) * s)); const half = jump.map((j) => Math.floor(H / j));
  const run = (x) => { let a = x, C = 1; for (let l = 0; l < n; l++) { const { k, s, d } = layers[l], h = (k - 1) / 2, from = half[l], to = half[l + 1], wide = 2 * from + 1, b = new Float64Array(WIDE * (2 * to + 1)), q = w[l]; for (let i = -to; i <= to; i++) for (let c = 0; c < WIDE; c++) { let sum = 0; for (let e = 0; e < k; e++) { const p = i * s + (e - h) * d + from; if (p >= 0 && p < wide) for (let g = 0; g < C; g++) sum += q[(c * C + g) * k + e] * a[g * wide + p]; } b[c * (2 * to + 1) + i + to] = relu && l < n - 1 && sum < 0 ? 0 : sum; } a = b; C = WIDE; } const to = half[n]; let out = 0; for (let c = 0; c < C; c++) out += a[c * (2 * to + 1) + top + to]; return out; };
  const x = Float64Array.from({ length: W }, () => u.normal()), base = run(x), change = new Float64Array(W); for (let i = 0; i < W; i++) { const old = x[i]; x[i] = old + 1; change[i] = run(x) - base; x[i] = old; } return change;
}
/** Weight of every pixel along one axis for n layers of k equal weights: an n-fold convolution. */
export function profile(n, k) { let v = [1]; for (let l = 0; l < n; l++) { const o = Array(v.length + k - 1).fill(0); v.forEach((q, i) => { for (let a = 0; a < k; a++) o[i + a] += q / k; }); v = o; } return v; }
export const spreadLaw = (n, k) => Math.sqrt((n * (k * k - 1)) / 12);
export const SHARE = 0.9545;
/** Number of middle columns that hold 95.45% of the total. */
export function holding(v, share = SHARE) { const m = (v.length - 1) / 2, all = v.reduce((a, b) => a + b, 0); let s = v[m], q = 0; while (s < share * all * (1 - 1e-13)) { q++; s += v[m - q] + v[m + q]; } return 2 * q + 1; }
export function spreadOf(v) { const m = (v.length - 1) / 2, all = v.reduce((a, b) => a + b, 0); let s = 0; v.forEach((q, i) => { s += q * (i - m) ** 2; }); return Math.sqrt(s / all); }
/** Influence of the pixels of a square on one output of a linear net: equal weights (the weight itself) or random weights of both signs (the squared weight). Total 1; columns = sums over rows. */
export function influence(n, k, kind, seed) {
  const M = n * (k - 1) + 1; let g;
  if (kind === 'equal') { const v = profile(n, k); g = new Float64Array(M * M); for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) g[i * M + j] = v[i] * v[j]; }
  else { const u = rng(seed); let a = new Float64Array([1]), m = 1; for (let l = 0; l < n; l++) { const w = Float64Array.from({ length: k * k }, () => u.normal() / k), q = m + k - 1, b = new Float64Array(q * q); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const x = a[i * m + j]; for (let y = 0; y < k; y++) for (let z = 0; z < k; z++) b[(i + y) * q + j + z] += x * w[y * k + z]; } a = b; m = q; } g = a.map((x) => x * x); }
  let all = 0, top = 0; for (const x of g) { all += x; if (x > top) top = x; } const cols = Array(M).fill(0); for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) { g[i * M + j] /= all; cols[j] += g[i * M + j]; } return { M, g, top: top / all, cols };
}
const L = (name, k, s = 1) => ({ name, k, s, d: 1 }), many = (n, name, k) => Array.from({ length: n }, (_, i) => L(`${name}${i + 1}`, k));
/** ResNet-50: blocks of 1 x 1, 3 x 3, 1 x 1; the stride sits in the last or in the first unit of a stage. */
const resnet = (where) => { const out = [L('convolution 1', 7, 2), L('pooling', 3, 2)]; [3, 4, 6, 3].forEach((n, g) => { for (let u = 0; u < n; u++) out.push(L(`stage ${g + 2}, unit ${u + 1}`, 3, where === 'last' ? (g < 3 && u === n - 1 ? 2 : 1) : g > 0 && u === 0 ? 2 : 1)); }); return out; };
const vgg = () => [2, 2, 3, 3, 3].flatMap((n, g) => [...many(n, `convolution ${g + 1}.`, 3), L(`pooling ${g + 1}`, 2, 2)]);
export const NETS = {
  zip: { name: 'zip-code net', year: 1989, size: 16, layers: [L('convolution 1', 5, 2), L('convolution 2', 5, 2)] },
  alex: { name: 'AlexNet', year: 2012, size: 224, layers: [L('convolution 1', 11, 4), L('pooling 1', 3, 2), L('convolution 2', 5), L('pooling 2', 3, 2), L('convolution 3', 3), L('convolution 4', 3), L('convolution 5', 3), L('pooling 5', 3, 2)] },
  vgg: { name: 'VGG-16', year: 2014, size: 224, layers: vgg() },
  resA: { name: 'ResNet-50, stride last', year: 2015, size: 224, layers: resnet('last') },
  resB: { name: 'ResNet-50, stride first', year: 2015, size: 224, layers: resnet('first') },
};

/* ── 8.5: pooling ── */
/** Windows of k numbers every s places on a ring. */
export function pool(x, k, s, kind) { const n = x.length, out = []; for (let i = 0; i < n; i += s) { let m = kind === 'max' ? -Infinity : 0; for (let q = 0; q < k; q++) { const y = x[(i + q) % n]; if (kind === 'max') { if (y > m) m = y; } else m += y; } out.push(kind === 'max' ? m : m / k); } return out; }
export const roll = (x, d) => x.map((_, i) => x[mod(i - d, x.length)]);
export const norm = (x) => Math.sqrt(x.reduce((s, q) => s + q * q, 0));
/** ||b - a|| / ||a||; null when a is all zero and b is not. */
export const relative = (a, b) => { const d = norm(a.map((q, i) => b[i] - q)), n = norm(a); return n > 0 ? d / n : d > 0 ? null : 0; };
export const same = (a, b) => a.every((q, i) => Math.abs(q - b[i]) < TIE);
/** Is b the list a moved round the ring by whole cells? */
export const movedCopy = (a, b) => a.some((_, j) => same(roll(a, j), b));
export const RING = 16;
/** All patterns of 0 and 1 on the ring: the largest number of outputs that a shift can change, and a pattern that does it (with the largest total change among those). */
export function worst(k, s, d, kind) {
  const N = RING, m = N / s, win = Array.from({ length: m }, (_, i) => { let b = 0; for (let q = 0; q < k; q++) b |= 1 << ((i * s + q) % N); return b; }), bits = new Uint8Array(65536); for (let i = 1; i < 65536; i++) bits[i] = bits[i >> 1] + (i & 1);
  let best = 0, far = 0, at = 0; const t = mod(d, N); for (let p = 0; p < 65536; p++) { const r = ((p << t) | (p >> (N - t))) & 65535; let c = 0, z = 0; for (let i = 0; i < m; i++) { const a = bits[p & win[i]], b = bits[r & win[i]], e = kind === 'max' ? Math.abs((a > 0) - (b > 0)) : Math.abs(a - b); if (e) { c++; z += e; } } if (c > best || (c === best && z > far)) { best = c; far = z; at = p; } }
  return { count: best, of: m, x: Array.from({ length: N }, (_, i) => (at >> i) & 1) };
}
export const BOARD = 16;
/** One peak of height 1 on every place of a 16 x 16 ring in turn, over a random background from 0 to `level`; k x k maximum, step k. ok[place] = no output changed after the shift. */
export function peaks(k, dx, dy, level) {
  const N = BOARD, m = N / k, u = rng(5), back = Float64Array.from({ length: N * N }, () => level * u()), ok = new Uint8Array(N * N); let sum = 0, count = 0;
  const pooled = (x, a, b) => { const o = new Float64Array(m * m); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const q = Math.floor(i / k) * m + Math.floor(j / k), y = x[mod(i - b, N) * N + mod(j - a, N)]; if (y > o[q]) o[q] = y; } return o; };
  for (let p = 0; p < N * N; p++) { const old = back[p]; back[p] = 1; const a = pooled(back, 0, 0), b = pooled(back, dx, dy); back[p] = old; let e = 0, z = 0; for (let i = 0; i < a.length; i++) { e += (b[i] - a[i]) ** 2; z += a[i] ** 2; } if (e < TIE) { ok[p] = 1; count++; } sum += Math.sqrt(e / z); }
  return { ok, count, change: sum / (N * N) };
}
/** The exact law for a lone peak on zeros: share of places whose window stays the same. */
export const peakLaw = (k, dx, dy) => (Math.max(0, k - Math.abs(dx)) * Math.max(0, k - Math.abs(dy))) / (k * k);
export const LONG = 64, FAR = 16; // outputs are taken from 64 neighbouring places; shifts go up to 16
/** Feature maps: positive part of white noise, of noise smoothed over 5 places, or of the brightness steps along the rows of a photograph. No wrap-around: each row is longer than the piece used. */
export function rows(kind, photo) {
  const W = LONG + FAR, u = rng(11);
  if (kind === 'photo') { const { size, px } = photo, out = []; for (let y = 0; y < size; y++) for (const a of [0, size - W - 1]) out.push(Float64Array.from({ length: W }, (_, i) => Math.max(0, px[y * size + a + i + 1] - px[y * size + a + i]))); return out; }
  return Array.from({ length: 400 }, () => { const z = Float64Array.from({ length: W + 4 }, () => u.normal()); return Float64Array.from({ length: W }, (_, i) => Math.max(0, kind === 'noise' ? z[i] : (z[i] + z[i + 1] + z[i + 2] + z[i + 3] + z[i + 4]) / 5)); });
}
export const WINDOWS = [1, 2, 4, 8, 16, 32, 64];
/** Mean over the rows of ||P(shifted) - P||/||P|| for shifts 0..16, windows k with step k. k = 1 is the map without pooling. */
export function changes(list, k, kind) {
  const m = LONG / k, sum = new Float64Array(FAR + 1), at = (x, d) => { const o = new Float64Array(m); for (let i = 0; i < m; i++) { let v = 0; for (let q = 0; q < k; q++) { const y = x[FAR - d + i * k + q]; if (kind === 'max') { if (y > v) v = y; } else v += y / k; } o[i] = v; } return o; };
  let used = 0; for (const x of list) { const a = at(x, 0); let z = 0; for (const q of a) z += q * q; if (!z) continue; used++; for (let d = 1; d <= FAR; d++) { const b = at(x, d); let e = 0; for (let i = 0; i < m; i++) e += (b[i] - a[i]) ** 2; sum[d] += Math.sqrt(e / z); } } return Array.from(sum, (q) => q / used);
}

/* ── 8.6: aliasing ── */
export const TAPS = { 0: [1], 3: [1 / 4, 1 / 2, 1 / 4], 5: [1 / 16, 4 / 16, 6 / 16, 4 / 16, 1 / 16] };
export const gain = (f, taps) => ((1 + Math.cos(2 * Math.PI * f)) / 2) ** ((taps - (taps ? 1 : 0)) / 2);
/** Signed frequency (cycles per output cell) after keeping every s-th sample; f in hundredths keeps equality exact. */
export const folded = (hundredths, s) => { const q = mod(hundredths * s, 100); return (q > 50 ? q - 100 : q) / 100; };
/** Frequency of a pure wave measured from its samples: y[n-1] + y[n+1] = 2 cos(2 pi u) y[n]. */
export function measured(y) { let a = 0, b = 0; for (let i = 1; i < y.length - 1; i++) { a += y[i] * (y[i - 1] + y[i + 1]); b += y[i] * y[i]; } return b < 1e-20 ? null : Math.acos(Math.max(-1, Math.min(1, a / (2 * b)))) / (2 * Math.PI); }
export const blurRing = (x, taps) => { const w = TAPS[taps], h = (w.length - 1) / 2; return x.map((_, i) => w.reduce((s, q, a) => s + q * x[mod(i + a - h, x.length)], 0)); };
const plus = (x) => x.map((q) => Math.max(0, q)), keep = (x, s, a = 0) => x.filter((_, i) => i % s === a), mean = (x) => x.reduce((p, q) => p + q, 0) / x.length;
export const LOOP = 48;
/** Input on a ring of 48 places. */
export function pattern(kind, m, photo) { if (kind === 'stripes') return Array.from({ length: LOOP }, (_, i) => Math.cos((2 * Math.PI * ((m * i) % LOOP)) / LOOP)); if (kind === 'noise') { const u = rng(3); return Array.from({ length: LOOP }, () => u.normal()); } const { size, px } = photo, row = Array.from({ length: LOOP }, (_, i) => px[88 * size + 20 + i]), a = mean(row), top = Math.max(...row.map((q) => Math.abs(q - a))); return row.map((q) => (q - a) / top); }
/** The four small networks with one number at the end. */
export const LINES = {
  plain: (x, s) => mean(keep(plus(x), s)),
  early: (x, s, taps) => mean(keep(plus(blurRing(x, taps)), s)),
  late: (x, s, taps) => mean(keep(blurRing(plus(x), taps), s)),
  adaptive: (x, s) => { const y = plus(x); let best = -1, at = null; for (let a = 0; a < s; a++) { const g = keep(y, s, a), z = g.reduce((p, q) => p + q * q, 0); if (z > best + 1e-9) { best = z; at = g; } } return mean(at); },
};
export const answers = (x, s, taps) => Object.fromEntries(Object.entries(LINES).map(([k, f]) => [k, Array.from({ length: 17 }, (_, d) => f(roll(x, d), s, taps))]));
/** Largest minus smallest answer, as a share of the mean answer. */
export const ripple = (v) => { const a = mean(v); return a > TIE ? (Math.max(...v) - Math.min(...v)) / a : 0; };

/* The digit networks: 24 x 24 ring; three times (3 x 3 convolution, relu, halving), then the mean of each of 32 maps and one linear layer. */
export const SIDE = 24;
const byte = (t) => { const s = atob(t), o = new Int8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = (s.charCodeAt(i) << 24) >> 24; return o; };
export const unpack = ({ kind, scale, w }) => { const all = byte(w), sizes = [12 * 9, 12, 24 * 12 * 9, 24, 32 * 24 * 9, 32, 320, 10]; let p = 0; return { kind, w: sizes.map((n, i) => { const o = Float64Array.from(all.subarray(p, p + n), (q) => q * scale[i]); p += n; return o; }), size: p }; };
/** A 16 x 16 digit in quarters of ink, put in the middle of the canvas. */
export const canvas = (text) => { const x = new Float64Array(SIDE * SIDE); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) x[(i + 4) * SIDE + j + 4] = +text[i * 16 + j] / 4; return x; };
export const rollSquare = (x, n, dx, dy) => { const o = new Float64Array(x.length), C = x.length / (n * n); for (let c = 0; c < C; c++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) o[c * n * n + i * n + j] = x[c * n * n + mod(i - dy, n) * n + mod(j - dx, n)]; return o; };
function convolve(x, n, w, b) { // the ring is widened by one place on every side, so that the inner loop needs no remainder
  const C = x.length / (n * n), D = b.length, W = n + 2, o = new Float64Array(D * n * n), z = new Float64Array(C * W * W); for (let c = 0; c < C; c++) for (let i = 0; i < W; i++) for (let j = 0; j < W; j++) z[(c * W + i) * W + j] = x[(c * n + ((i + n - 1) % n)) * n + ((j + n - 1) % n)];
  for (let d = 0; d < D; d++) { const base = d * n * n; for (let i = base; i < base + n * n; i++) o[i] = b[d]; for (let c = 0; c < C; c++) { const p = (d * C + c) * 9, w0 = w[p], w1 = w[p + 1], w2 = w[p + 2], w3 = w[p + 3], w4 = w[p + 4], w5 = w[p + 5], w6 = w[p + 6], w7 = w[p + 7], w8 = w[p + 8]; for (let i = 0; i < n; i++) { let r = (c * W + i) * W, t = base + i * n; for (let j = 0; j < n; j++, r++, t++) o[t] += w0 * z[r] + w1 * z[r + 1] + w2 * z[r + 2] + w3 * z[r + W] + w4 * z[r + W + 1] + w5 * z[r + W + 2] + w6 * z[r + 2 * W] + w7 * z[r + 2 * W + 1] + w8 * z[r + 2 * W + 2]; } } for (let i = base; i < base + n * n; i++) if (o[i] < 0) o[i] = 0; } return o;
}
/** Before the halving, on the full grid: nothing, the 2 x 2 maximum or mean at every place, or that maximum blurred. */
function ready(x, n, kind) { if (kind === 'stride') return x; const o = new Float64Array(x.length), C = x.length / (n * n); for (let c = 0; c < C; c++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const z = c * n * n, i1 = (i + 1) % n, j1 = (j + 1) % n, a = x[z + i * n + j], b = x[z + i * n + j1], p = x[z + i1 * n + j], q = x[z + i1 * n + j1]; o[z + i * n + j] = kind === 'avg' ? (a + b + p + q) / 4 : Math.max(a, b, p, q); } if (kind !== 'blur') return o; const y = new Float64Array(x.length); for (let c = 0; c < C; c++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s += (a ? 1 : 2) * (b ? 1 : 2) * o[c * n * n + ((i + a + n) % n) * n + ((j + b + n) % n)]; y[c * n * n + i * n + j] = s / 16; } return y; }
const quarter = (x, n, a, b) => { const C = x.length / (n * n), h = n / 2, o = new Float64Array(C * h * h); for (let c = 0; c < C; c++) for (let i = 0; i < h; i++) for (let j = 0; j < h; j++) o[c * h * h + i * h + j] = x[c * n * n + (2 * i + a) * n + 2 * j + b]; return o; };
const strongest = (x, n) => { const e = [0, 0, 0, 0], C = x.length / (n * n); for (let c = 0; c < C; c++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) e[(i % 2) * 2 + (j % 2)] += x[c * n * n + i * n + j] ** 2; return e.indexOf(Math.max(...e)); };
const head = (x, w, b) => { const C = 32, m = x.length / C, s = Array.from(b); for (let c = 0; c < C; c++) { let a = 0; for (let i = 0; i < m; i++) a += x[c * m + i]; for (let k = 0; k < 10; k++) s[k] += (w[k * C + c] * a) / m; } return s; };
/** Scores for one picture, computed straight through. */
export function forward(net, img) { let x = img, n = SIDE; for (let l = 0; l < 3; l++) { x = ready(convolve(x, n, net.w[2 * l], net.w[2 * l + 1]), n, net.kind); const g = net.kind === 'aps' ? strongest(x, n) : 0; x = quarter(x, n, g >> 1, g & 1); n /= 2; } return head(x, net.w[6], net.w[7]); }
export const argmax = (a) => a.indexOf(Math.max(...a));
/** Answers for all 8 x 8 shifts, [dy * 8 + dx]. A shifted picture gives shifted maps, so only the choice of the grid differs: 4 + 16 + 64 grids instead of 64 full runs. The test compares this with `forward`. */
export function allShifts(net, img) {
  const out = new Int8Array(64), go = (x, n, l, dy, dx, my, mx) => { // x: map for the unshifted picture; the wanted shift is dy + my * (0, 1, …), dx + …
    const y = ready(convolve(x, n, net.w[2 * l], net.w[2 * l + 1]), n, net.kind), fixed = net.kind === 'aps' ? strongest(y, n) : -1;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { // shift parity a, b: the kept places are those of the unshifted map with parity a, b
      if (fixed >= 0 && (a || b)) continue; const g = fixed >= 0 ? fixed : a * 2 + b, z = quarter(y, n, g >> 1, g & 1); if (l === 2) { const s = argmax(head(z, net.w[6], net.w[7])); if (fixed >= 0) out.fill(s); else out[mod(dy - a * my, 8) * 8 + mod(dx - b * mx, 8)] = s; } else go(z, n / 2, l + 1, dy - a * my, dx - b * mx, my * 2, mx * 2); } };
  go(img, SIDE, 0, 0, 0, 1, 1); return out;
}
