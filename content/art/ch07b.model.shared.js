// Models for ART 7.4–7.6: halftone screens, dot gain, moiré of screens, four-colour printing. No drawing here.
import { decode, adapt, lab, de76, mv, inverse, rgbXYZ, linearRGB, D50, D65, clamp } from './ch05.shared.js';
export { decode, adapt, lab, de76, linearRGB, D50, D65, clamp };
const TAU = 2 * Math.PI, RAD = Math.PI / 180;
export const bytes = (s) => (typeof Buffer === 'undefined' ? Uint8Array.from(atob(s), (c) => c.charCodeAt(0)) : new Uint8Array(Buffer.from(s, 'base64')));

/* ── dots ── */
/** Spot functions on the unit cell, centre of the dot at (0,0). Ink grows from the lowest value. */
export const SPOTS = {
  round: (u, v) => u * u + v * v,
  square: (u, v) => -Math.cos(TAU * u) - Math.cos(TAU * v),
  chain: (u, v) => -Math.cos(TAU * u) - 0.76 * Math.cos(TAU * v),
  line: (u) => Math.abs(u),
};
export const CELL = 128;
const tables = {};
/** Threshold for every point of the cell: its rank among all points, so a fraction a of the cell lies below a. */
export function screen(shape) {
  if (tables[shape]) return tables[shape];
  const N = CELL, f = new Float64Array(N * N), at = (i) => { const u = (i + 0.5) / N; return u - Math.round(u); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) f[j * N + i] = SPOTS[shape](at(i), at(j)) + 1e-9 * (((i * 40503 + j * 30011) % 65536) / 65536);
  const order = Uint32Array.from(f, (_, i) => i).sort((a, b) => f[a] - f[b]), T = new Float32Array(N * N);
  order.forEach((k, r) => { T[k] = (r + 0.5) / (N * N); });
  return (tables[shape] = T);
}
/** Area share at which a growing dot first reaches the side and then the top of its cell. */
export function linkUps(shape) { const T = screen(shape), h = CELL / 2; return [T[h], T[h * CELL]].sort((a, b) => a - b); }

/** Sample points inside a pixel: a Fibonacci lattice, whose points all differ in x and in y, so fine screens do not beat with the sampling. */
const FIB = { 5: 3, 8: 5, 13: 8, 21: 13, 34: 21, 55: 34, 89: 55, 144: 89, 233: 144 };
export const points = (n) => { const x = new Float64Array(n), y = new Float64Array(n); for (let i = 0; i < n; i++) { x[i] = (i + 0.5) / n; y[i] = (((i * FIB[n]) % n) + 0.5) / n; } return [x, y]; };

/** A phase (in turns) as a 32-bit integer: it wraps round by itself, which makes many samples cheap. */
const turns = (x) => Math.round((x - Math.floor(x)) * 2 ** 32) | 0;
/** Turn tones a(x,y) in 0…1 into dots. period in pixels, angle in degrees with y upwards (rows run downwards); each pixel is the mean of n samples. Returns ink cover per pixel.
 * Too few samples leave noise that the eye's blur does not remove: with 144 the ripple left after the blur is right to 0.05 points, with 8 it is up to 2 points too high. */
export function halftone(tone, w, h, { period, angle = 45, shape = 'square', n: S = 144 }) {
  const T = Uint16Array.from(screen(shape), (x) => x * CELL * CELL), out = new Float32Array(w * h), B = 32 - Math.log2(CELL), c = Math.cos(angle * RAD) / period, s = Math.sin(angle * RAD) / period, [px, py] = points(S), k = 1 / S;
  const U = Int32Array.from(px, (x, q) => turns(x * c - py[q] * s)), V = Int32Array.from(px, (x, q) => turns(-py[q] * c - x * s));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const a = Math.ceil(tone[j * w + i] * CELL * CELL - 0.5), u = turns(i * c - j * s), v = turns(-j * c - i * s); let n = 0;
    for (let q = 0; q < S; q++) n += (T[(((v + V[q]) >>> B) * CELL) + ((u + U[q]) >>> B)] - a) >>> 31; // 1 where the threshold lies below the tone
    out[j * w + i] = n * k;
  }
  return out;
}
/** Gaussian blur with reflected edges; sigma in pixels. */
export function blur(src, w, h, sigma) {
  if (sigma < 0.05) return Float32Array.from(src);
  const r = Math.ceil(3.2 * sigma), K = Float64Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma))), S = K.reduce((a, b) => a + b, 0), tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  const line = (from, to, off, step, n) => { const pad = new Float64Array(n + 2 * r); for (let i = -r; i < n + r; i++) { let m = ((i % (2 * n)) + 2 * n) % (2 * n); if (m >= n) m = 2 * n - 1 - m; pad[i + r] = from[off + m * step]; } for (let i = 0; i < n; i++) { let z = 0; for (let k = 0; k <= 2 * r; k++) z += K[k] * pad[i + k]; to[off + i * step] = z / S; } };
  for (let j = 0; j < h; j++) line(src, tmp, j * w, 1, w); for (let i = 0; i < w; i++) line(tmp, out, i, w, h);
  return out;
}
export const mean = (a) => { let s = 0; for (const x of a) s += x; return s / a.length; };
/** The eye as a Gaussian with a full width at half height of one minute of arc: σ in millimetres on paper seen from d metres. */
export const eyeSigma = (d) => (d * 1000 * Math.PI) / 180 / 60 / 2.3548;
export const cyclesPerDegree = (perMm, d) => perMm * d * 1000 * Math.tan(RAD);

/* ── dot gain ── */
/** Squared distance to the nearest set point on a periodic grid (Felzenszwalb and Huttenlocher), in cells². */
function edt(set, N) {
  const INF = 1e9, g = Float64Array.from(set, (x) => (x ? 0 : INF)), L = 3 * N, f = new Float64Array(L), d = new Float64Array(L), v = new Int32Array(L), z = new Float64Array(L + 1);
  const pass = (off, step) => {
    for (let i = 0; i < L; i++) f[i] = g[off + (i % N) * step];
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < L; q++) { let s; do { s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    k = 0; for (let q = 0; q < L; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; }
    for (let i = 0; i < N; i++) g[off + i * step] = d[N + i];
  };
  for (let j = 0; j < N; j++) pass(j * N, 1); for (let i = 0; i < N; i++) pass(i, N);
  return g;
}
export const G = 64;
/** Signed distance (in cells) from the edge of the dot of area share a: negative inside the ink. */
export function edgeDistance(shape, a) {
  const T = screen(shape), N = G, ink = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) ink[j * N + i] = T[(2 * j + 1) * CELL + 2 * i + 1] < a ? 1 : 0;
  const out = edt(ink, N), inn = edt(ink.map((x) => 1 - x), N); return Float32Array.from(out, (d, i) => (ink[i] ? 0.5 - Math.sqrt(Math.min(inn[i], 1e6)) : Math.sqrt(Math.min(d, 1e6)) - 0.5) / N);
}
/** Ink cover on the cell after the edge has moved out by grow (in cells). */
export const grown = (dist, grow) => Float64Array.from(dist, (d) => clamp((grow - d) * G + 0.5));
const TW = new Map(), twiddle = (len) => { if (!TW.has(len)) TW.set(len, [Float64Array.from({ length: len / 2 }, (_, k) => Math.cos((TAU * k) / len)), Float64Array.from({ length: len / 2 }, (_, k) => -Math.sin((TAU * k) / len))]); return TW.get(len); };
/** In-place FFT, power of two. */
export function fft(re, im, n = re.length, off = 0, st = 1) {
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const p = off + i * st, q = off + j * st; let t = re[p]; re[p] = re[q]; re[q] = t; t = im[p]; im[p] = im[q]; im[q] = t; } }
  for (let len = 2; len <= n; len <<= 1) { const h = len >> 1, [C, D] = twiddle(len); for (let k = 0; k < h; k++) { const c = C[k], s = D[k]; for (let i = k; i < n; i += len) { const p = off + i * st, q = p + h * st, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } } }
}
export function fft2(re, im, n) { for (let j = 0; j < n; j++) fft(re, im, n, j * n, 1); for (let i = 0; i < n; i++) fft(re, im, n, i, n); }
/** Share of light kept at spatial frequency q by a paper that spreads light as exp(−r/λ): transform of the normalised kernel. */
export const paperMTF = (q, lambda) => (1 + (TAU * lambda * q) ** 2) ** -1.5;
/** Power of the dots at each frequency of the cell. */
function power(cover) { const re = Float64Array.from(cover), im = new Float64Array(G * G), P = new Float64Array(G * G); fft2(re, im, G); const s = 1 / G ** 4; for (let i = 0; i < G * G; i++) P[i] = (re[i] ** 2 + im[i] ** 2) * s; return P; }
const half = (k) => (k > G / 2 ? k - G : k);
/** Mean reflectance when light passes the ink, spreads in the paper by λ (in cells) and passes the ink again. The ink layer transmits t with t² = solid/paper. */
export function reflectance(cover, lambda, paper, solid, P = power(cover)) {
  const t = Math.sqrt(solid / paper), a = mean(cover); let s = (1 - (1 - t) * a) ** 2;
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) if (i || j) s += (1 - t) ** 2 * P[j * G + i] * paperMTF(Math.hypot(half(i), half(j)), lambda);
  return paper * s;
}
export { power };
/** The reflected light over the cell itself. */
export function lightMap(cover, lambda, paper, solid) {
  const t = Math.sqrt(solid / paper), T = Float64Array.from(cover, (c) => 1 - (1 - t) * c), re = Float64Array.from(T), im = new Float64Array(G * G); fft2(re, im, G);
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const H = paperMTF(Math.hypot(half(i), half(j)), lambda), k = j * G + i; re[k] *= H; im[k] *= -H; } // conjugate: a forward transform then gives the inverse
  fft2(re, im, G); return T.map((x, k) => (paper * x * re[k]) / (G * G));
}
export const murray = (a, paper, solid) => (1 - a) * paper + a * solid;
export const apparent = (R, paper, solid) => (paper - R) / (paper - solid);
export const yule = (a, paper, solid, n) => (a * solid ** (1 / n) + (1 - a) * paper ** (1 / n)) ** n;

/* ── measured print ── */
/** Parse the text of FOGRA39L.txt → rows [C, M, Y, K, X, Y, Z] with inks in per cent and XYZ on the file's scale. */
export function parseFogra(text) {
  const a = text.split(/\r?\n/), i = a.indexOf('BEGIN_DATA'), j = a.indexOf('END_DATA'); if (i < 0 || j < 0) throw new Error('not a characterisation file');
  return a.slice(i + 1, j).map((l) => l.trim().split(/\s+/).slice(1, 8).map(Number));
}
export const INKS = ['C', 'M', 'Y', 'K'], CHANNEL = { C: (X) => X[0] - 0.55 * X[2], M: (X) => X[1], Y: (X) => X[2], K: (X) => X[1] };
/** Everything the lessons need from the measured rows. */
export function printer(rows) {
  const find = (q) => rows.find((r) => q.every((x, i) => r[i] === x)).slice(4), prim = Array.from({ length: 16 }, (_, m) => find([0, 1, 2, 3].map((b) => (m >> b & 1) * 100)));
  const ramps = INKS.map((ink, b) => { const seen = new Map(); for (const r of rows) if ([0, 1, 2, 3].every((i) => i === b || !r[i])) seen.set(r[b], r.slice(4)); return [...seen].sort((p, q) => p[0] - q[0]).map(([t, X]) => [t / 100, CHANNEL[ink](X)]); });
  const gain = ramps.map((R) => R.map(([t, y]) => [t, apparent(y, R[0][1], R.at(-1)[1])]));
  return { rows, prim, ramps, gain, paper: prim[0] };
}
/** Straight-line interpolation in a table of [x, y] rising in x; inverse swaps the roles. */
export function interp(T, x, inverse = false) { const a = inverse ? 1 : 0, b = 1 - a; let i = 1; while (i < T.length - 1 && T[i][a] < x) i++; const p = T[i - 1], q = T[i]; return p[b] + ((x - p[a]) / (q[a] - p[a])) * (q[b] - p[b]); }
/** Least-squares n of Yule–Nielsen for one ramp [[tone, reflectance]…], with nominal areas. */
export const rms = (R, f) => Math.sqrt(R.reduce((s, [t, y]) => s + (f(t) - y) ** 2, 0) / R.length);
export function fitN(R) { let best = [0, Infinity]; for (let n = 1; n <= 6; n += 0.01) { const e = rms(R, (t) => yule(t, R[0][1], R.at(-1)[1], n)); if (e < best[1]) best = [n, e]; } return best; }
/** Demichel's shares of the 16 overprints for ink areas a[0…3]; bit b of the index says that ink b is there. */
export function demichel(a) { const w = new Float64Array(16); w[0] = 1; for (let b = 0; b < 4; b++) for (let m = (1 << b) - 1; m >= 0; m--) { w[m | (1 << b)] = w[m] * a[b]; w[m] *= 1 - a[b]; } return w; }
/** Neugebauer mixture of the primaries in XYZ, with the Yule–Nielsen exponent n. */
export function neugebauer(prim, a, n = 1) { const w = demichel(a), X = [0, 0, 0]; for (let c = 0; c < 3; c++) { let s = 0; if (n === 1) for (let m = 0; m < 16; m++) s += w[m] * prim[m][c]; else { const q = 1 / n; for (let m = 0; m < 16; m++) s += w[m] * prim[m][c] ** q; s **= n; } X[c] = s; } return X; }
/** Same result, with the powers of the primaries prepared once (for many patches). */
export function mixer(prim, n) { const q = 1 / n, P = prim.map((x) => x.map((z) => z ** q)); return (a) => { const w = demichel(a), X = [0, 0, 0]; for (let c = 0; c < 3; c++) { let s = 0; for (let m = 0; m < 16; m++) s += w[m] * P[m][c]; X[c] = n === 1 ? s : s ** n; } return X; }; }
/** Dot areas of each ink such that its own ramp is reproduced with exponent n. */
export function areaCurves(p, n = 1) { const q = 1 / n; return p.ramps.map((R, b) => { const f = b === 0 ? null : (y) => (R[0][1] ** q - y ** q) / (R[0][1] ** q - R.at(-1)[1] ** q); if (f) return R.map(([t, y]) => [t, f(y)]);
  const [p0, p1] = [p.prim[0], p.prim[1]], g = (a) => CHANNEL.C([0, 1, 2].map((c) => ((1 - a) * p0[c] ** q + a * p1[c] ** q) ** n)); // cyan is read as X − 0.55 Z, which has no power law of its own
  return R.map(([t, y]) => { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (g(m) > y) lo = m; else hi = m; } return [t, t === 0 ? 0 : t === 1 ? 1 : (lo + hi) / 2]; }); }); }
const W50 = D50.map((x) => 100 * x);
export const labOf = (X) => lab(X, W50);
/** Compare the model with every patch. ownAreas: use the dot areas found from each ink's own ramp. */
export function testModel(p, n, ownAreas) {
  const mix = mixer(p.prim, n), A = ownAreas ? areaCurves(p, n) : null, out = p.rows.map((r) => { const a = [0, 1, 2, 3].map((b) => (A ? interp(A[b], r[b] / 100) : r[b] / 100)), X = mix(a), M = r.slice(4); return { ink: r, X, M, d: de76(labOf(X), labOf(M)) }; });
  return { out, mean: mean(out.map((o) => o.d)), max: Math.max(...out.map((o) => o.d)) };
}
/** XYZ under D50 (scale 0–100, paper as printed) → linear sRGB with the paper shown as white of luminance 1. */
export const toLinear = (X, paper) => linearRGB([0, 1, 2].map((c) => (X[c] / paper[c]) * D65[c]));

/* ── separation ── */
/** Target XYZ for an sRGB colour: scaled so that white is the paper and black is the solid black ink. gain multiplies the light first. */
export function target(rgb, p, gain = 1) { const x = rgbXYZ(rgb.map((c) => c / 255)), k = p.prim[8]; return [0, 1, 2].map((c) => k[c] + (p.paper[c] - k[c]) * Math.min(1, (gain * x[c]) / D65[c])); }
/** Best dot areas of C, M, Y for a target when the black area is k: damped Gauss–Newton on CIELAB inside the unit cube. */
export function solveCMY(p, want, k, start = [0.5, 0.5, 0.5]) {
  const L = labOf(want), at = (a) => { const l = labOf(neugebauer(p.prim, [a[0], a[1], a[2], k])); return [l[0] - L[0], l[1] - L[1], l[2] - L[2]]; };
  let a = [...start], r = at(a), e = Math.hypot(...r), mu = 1;
  for (let it = 0; it < 30 && e > 0.02; it++) {
    const h = 1e-3, J = [0, 1, 2].map((i) => { const b = [...a], s = b[i] > 0.5 ? -h : h; b[i] += s; const q = at(b); return q.map((x, m) => (x - r[m]) / s); });
    const free = [0, 1, 2], g = J.map((c) => c[0] * r[0] + c[1] * r[1] + c[2] * r[2]), on = free.map((i) => !((a[i] <= 0 && g[i] > 0) || (a[i] >= 1 && g[i] < 0)));
    const M = free.map((i) => free.map((j) => (on[i] && on[j] ? J[i][0] * J[j][0] + J[i][1] * J[j][1] + J[i][2] * J[j][2] : 0) + (i === j ? (on[i] ? mu : 1) : 0))), d = mv(inverse(M), g.map((x, i) => (on[i] ? -x : 0)));
    const b = a.map((x, i) => clamp(x + d[i])), q = at(b), f = Math.hypot(...q);
    if (f < e) { const small = e - f < 1e-4; a = b; r = q; e = f; mu = Math.max(1e-3, mu / 8); if (small) break; } else { mu *= 10; if (mu > 1e9) break; }
  }
  return { a, e };
}
/** For one target: how the best colour error depends on black, the most black that still gives the best colour (within tol), and the inks for a share g of it. */
export function blackRange(p, want, tol = 0.5) {
  const S = []; let a = [0.5, 0.5, 0.5]; for (let i = 0; i <= 20; i++) { const s = solveCMY(p, want, i / 20, a); a = s.a; S.push(s); }
  const best = Math.min(...S.map((s) => s.e)); let hi = 20; while (hi > 0 && S[hi].e > best + tol) hi--;
  if (hi === 20) return { most: 1, S };
  let lo = hi / 20, up = (hi + 1) / 20, st = S[hi].a; for (let i = 0; i < 7; i++) { const m = (lo + up) / 2, s = solveCMY(p, want, m, st); if (s.e <= best + tol) { lo = m; st = s.a; } else up = m; }
  return { most: lo, S };
}
export function separate(p, want, R, g) { const k = g * R.most, i = Math.min(20, Math.round(k * 20)), s = solveCMY(p, want, k, R.S[i].a); return [...s.a, k]; }
/** The plain device recipe: C = 1 − R and so on, black = g·min, and the same amount taken off the colours. Result: tone values in the file, not dot areas. */
export function recipe(rgb, g) { const c = rgb.map((x) => 1 - x / 255), k = Math.min(...c); return [...c.map((x) => x - g * k), g * k]; }

/* ── moiré ── */
/** Frequency vector for a ruling f and a direction in degrees. */
export const vec = (f, deg) => [f * Math.cos(deg * RAD), f * Math.sin(deg * RAD)];
/** Power spectrum of an N × N picture under a Gaussian window (mean removed), centred, and as amplitudes. */
export function spectrum(img, N, width = 0.2) {
  const re = new Float64Array(N * N), im = new Float64Array(N * N), win = Float64Array.from({ length: N }, (_, i) => Math.exp(-(((i + 0.5) / N - 0.5) ** 2) / (2 * width * width))), S = win.reduce((a, b) => a + b, 0) ** 2; let m = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) m += (img[j * N + i] * win[i] * win[j]) / S;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) re[j * N + i] = ((img[j * N + i] - m) * win[i] * win[j]) / S; fft2(re, im, N);
  const A = new Float32Array(N * N), h = N / 2; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) A[((j + h) % N) * N + ((i + h) % N)] = Math.sqrt(re[j * N + i] ** 2 + im[j * N + i] ** 2);
  return A;
}
/** Strongest impulse of a spectrum near a point (all in cycles per pixel), refined by a parabola in the logarithm (exact for a Gaussian window). */
export function peak(A, N, near, radius) {
  const h = N / 2; let b = [0, 0, 0]; const lo = (c) => Math.max(1, Math.floor((c - radius) * N + h)), hi = (c) => Math.min(N - 2, Math.ceil((c + radius) * N + h)); for (let j = lo(near[1]); j <= hi(near[1]); j++) for (let i = lo(near[0]); i <= hi(near[0]); i++) { if (Math.hypot((i - h) / N - near[0], (j - h) / N - near[1]) <= radius && A[j * N + i] > b[0]) b = [A[j * N + i], i, j]; }
  const [a, i, j] = b; if (!a) return null; const off = (p, q) => { const l = Math.log(p), c = Math.log(a), r = Math.log(q), d = l - 2 * c + r; return d < 0 ? (0.5 * (l - r)) / d : 0; };
  const l = (p, q) => { const u = Math.log(p) - Math.log(q), d = Math.log(p) + Math.log(q) - 2 * Math.log(a); return d < 0 ? (-u * u) / (8 * d) : 0; };
  return { amp: a * Math.exp(l(A[j * N + i - 1], A[j * N + i + 1]) + l(A[(j - 1) * N + i], A[(j + 1) * N + i])), f: [(i - h + off(A[j * N + i - 1], A[j * N + i + 1])) / N, (j - h + off(A[(j - 1) * N + i], A[(j + 1) * N + i])) / N] };
}

/** Mean light of three dot screens whose dots stand at given relative places, for the exact triple 15°, 45°, 75°. */
export const TRIPLE = [15, 75, 45];
/** Unit-ruling vectors of a square screen at an angle: its two axes. */
export const axesOf = (deg, f = 1) => [vec(f, deg), vec(f, deg + 90)];
/** The three vectors that close the triangle: C at 15°, K at 45 + 90 = 135°, M at 75 + 180 = 255°. */
export const closing = (dAngle = 0, dRuling = 0) => [vec(1 + dRuling, 15 + dAngle), vec(1, 135), vec(1, 255)];
export const residual = (V) => [V[0][0] + V[1][0] + V[2][0], V[0][1] + V[1][1] + V[2][1]];

/* ── deformed grating ── */
/** Horizontal displacement ÷ hole radius around a round hole in a wide sheet pulled along x (Kirsch, plane stress). strain = far strain, nu = Poisson's ratio; x, y in hole radii. */
export function holeShift(x, y, strain, nu = 0.35) { const r2 = x * x + y * y; if (r2 < 1) return null; const r = Math.sqrt(r2), c = x / r, s = y / r, c2 = c * c - s * s, s2 = 2 * s * c, kq = (3 - nu) / (1 + nu), q = (strain * (1 + nu)) / 4; // σ/(8G) = ε(1+ν)/4
  const ur = q * (r * (kq - 1 + 2 * c2) + (2 / r) * (1 + (kq + 1) * c2 - c2 / r2)), ut = q * (-2 * r * s2 - (2 / r) * ((kq - 1) * s2 + s2 / r2)); return ur * c - ut * s; }

/* ── two screens on pixels, and several inks on pixels ── */
/** Overlay of two screens with frequency vectors f, g (cycles per pixel, y downwards), phase 0 in the middle. mode 'multiply' or 'add'; soft = cosine profile.
 * Each pixel is the mean of n samples: smooth waves need few, sharp edges many, or the sampling lattice adds slow bands of its own. */
export function overlay(w, h, f, g, { soft = false, mode = 'multiply', n = soft ? 13 : 89 } = {}) {
  const out = new Float32Array(w * h), [px, py] = points(n), k = 1 / n, mul = mode === 'multiply', [f0, f1] = f, [g0, g1] = g;
  if (soft) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0; for (let q = 0; q < n; q++) { const x = i + px[q] - w / 2, y = j + py[q] - h / 2, a = 0.5 + 0.5 * Math.cos(TAU * (x * f0 + y * f1)), b = 0.5 + 0.5 * Math.cos(TAU * (x * g0 + y * g1)); s += mul ? a * b : (a + b) / 2; } out[j * w + i] = s * k; } return out; }
  const A = Int32Array.from(px, (x, q) => turns(x * f0 + py[q] * f1)), B = Int32Array.from(px, (x, q) => turns(x * g0 + py[q] * g1)); // a line covers the half turn around phase 0; after a quarter turn that is the half whose top bit is 0
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i - w / 2, y = j - h / 2, a = turns(x * f0 + y * f1 + 0.25), b = turns(x * g0 + y * g1 + 0.25); let s = 0; if (mul) for (let q = 0; q < n; q++) s += 1 - (((a + A[q]) | (b + B[q])) >>> 31); else for (let q = 0; q < n; q++) s += 2 - ((a + A[q]) >>> 31) - ((b + B[q]) >>> 31); out[j * w + i] = mul ? s * k : (s * k) / 2; }
  return out;
}
/**
 * Several screens printed over one another. plates: [{ bit, T, a: [ux, uy, vx, vy] cycles per pixel, off: [u, v], tone: number or (index of pixel) → number }].
 * lin: linear RGB of the 16 overprints. Returns mean linear light per pixel (rgb) and the area share of each overprint.
 */
export function overprint(w, h, plates, lin, S = 13) {
  const rgb = new Float32Array(w * h * 3), count = new Float64Array(16), [px, py] = points(S), k = 1 / S, flat = Float64Array.from(lin.flat()), marks = new Uint8Array(w * h * S);
  for (const p of plates) mark(marks, w, h, px, py, p, typeof p.tone === 'function' ? Float32Array.from({ length: w * h }, (_, n) => p.tone(n)) : new Float32Array(w * h).fill(p.tone));
  for (let n = 0, z = 0; n < w * h; n++) { let r = 0, g = 0, b = 0; for (let q = 0; q < S; q++) { const m = marks[z++]; count[m]++; r += flat[3 * m]; g += flat[3 * m + 1]; b += flat[3 * m + 2]; } rgb[3 * n] = r * k; rgb[3 * n + 1] = g * k; rgb[3 * n + 2] = b * k; }
  return { rgb, share: count.map((x) => x / (w * h * S)) };
}
/** Set one plate's bit at every sample point its dots cover. */
function mark(out, w, h, px, py, { bit, T, a: [ux, uy, vx, vy], off: [u0, v0] }, tone) {
  const S = px.length, b = 1 << bit, U = px.map((x, q) => x * ux + py[q] * uy), V = px.map((x, q) => x * vx + py[q] * vy);
  for (let j = 0, n = 0, z = 0; j < h; j++) for (let i = 0; i < w; i++, n++) { const u = i * ux + j * uy + u0, v = i * vx + j * vy + v0, t = tone[n]; for (let q = 0; q < S; q++, z++) { const x = u + U[q], y = v + V[q]; if (T[(((y - Math.floor(y)) * CELL) | 0) * CELL + (((x - Math.floor(x)) * CELL) | 0)] < t) out[z] |= b; } }
}
/** Plate of a square screen: ruling f (cycles per pixel), angle in degrees, offset in cells. Angles count with y upwards, as in the vector diagrams; rows of pixels run downwards, hence the minus signs. */
export const plate = (bit, shape, f, deg, tone, off = [0, 0]) => { const [x, y] = vec(f, deg); return { bit, T: screen(shape), a: [x, -y, -y, -x], off, tone }; };

/** Fourier coefficients of the ink of a dot screen of tone a, for |m|, |n| ≤ R. */
export function dotSeries(shape, a, R = 6) {
  const T = screen(shape), N = CELL, D = new Map(); const col = Array.from({ length: R + 1 }, () => [new Float64Array(N), new Float64Array(N)]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (T[j * N + i] < a) for (let m = 0; m <= R; m++) { const p = (TAU * m * (i + 0.5)) / N; col[m][0][j] += Math.cos(p); col[m][1][j] -= Math.sin(p); }
  for (let m = 0; m <= R; m++) for (let n = -R; n <= R; n++) { let re = 0; for (let j = 0; j < N; j++) { const p = (TAU * n * (j + 0.5)) / N; re += col[m][0][j] * Math.cos(p) + col[m][1][j] * Math.sin(p); } D.set(`${m},${n}`, re / (N * N)); D.set(`${-m},${-n}`, re / (N * N)); } // the dots are symmetric about their centres, so every coefficient is real
  return (m, n) => D.get(`${m},${n}`);
}
/**
 * Area common to C, M and K when their screens stand at 15°, 75° and 45°: it depends on two phases only (in cycles), where the vectors
 * C₁ + K₂ − M₁ and C₂ − K₁ − M₂ vanish. Pairs of these screens overlap at random; only the triple has this extra term.
 */
export function tripleTable(shape, tones, N = 64, R = 6) {
  const [C, M, K] = tones.map((a) => dotSeries(shape, a, R)), out = new Float32Array(N * N), terms = [];
  for (let m = -R; m <= R; m++) for (let n = -R; n <= R; n++) { const z = C(m, n) * K(-n, m) * M(-m, -n); if (Math.abs(z) > 1e-7) terms.push([m, n, z]); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (const [m, n, z] of terms) s += z * Math.cos((TAU * (m * i + n * j)) / N); out[j * N + i] = s; }
  return (u, v) => { const x = (u - Math.floor(u)) * N, y = (v - Math.floor(v)) * N, i = x | 0, j = y | 0, p = x - i, q = y - j, I = (i + 1) % N, J = (j + 1) % N; return (1 - q) * ((1 - p) * out[j * N + i] + p * out[j * N + I]) + q * ((1 - p) * out[J * N + i] + p * out[J * N + I]); };
}
/** Shares of the eight overprints of C, M, K (bits 0, 1, 3) from the tones and the triple overlap. */
export function tripleShares([c, m, k], t) { const w = new Float64Array(16); w[11] = t; w[3] = c * m - t; w[9] = c * k - t; w[10] = m * k - t; w[1] = c - w[3] - w[9] - t; w[2] = m - w[3] - w[10] - t; w[8] = k - w[9] - w[10] - t; w[0] = 1 - w[1] - w[2] - w[3] - w[8] - w[9] - w[10] - t; return w; }
export const blend = (w, lin) => { const o = [0, 0, 0]; for (let m = 0; m < 16; m++) if (w[m]) for (let c = 0; c < 3; c++) o[c] += w[m] * lin[m][c]; return o; };
/** Relative phases of the triple at a place (x, y in screen periods) when the cyan screen has an angle error, a ruling error and a shift (in cells). */
export function triplePhase(x, y, dAngle, dRuling, shift = 0) { const [rx, ry] = residual(closing(dAngle, dRuling)); return [rx * x + ry * y + shift, -ry * x + rx * y]; }

/* ── reading fringes ── */
/** Specimen grating stretched round a hole, under a reference grating. pitch and hole radius in pixels; f gives the lines. */
export function holeFringes(N, pitch, R, strain, { reference = true, ss = 4 } = {}) {
  const out = new Float32Array(N * N), U = new Float32Array(N * N), k = 1 / (ss * ss), on = (u) => { const r = u - Math.floor(u); return r < 0.25 || r >= 0.75 ? 1 : 0; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i + 0.5 - N / 2, y = N / 2 - j - 0.5, n = j * N + i, u0 = holeShift(x / R, y / R, strain); if (u0 === null) { out[n] = -1; U[n] = NaN; continue; }
    const d = 0.25, h = holeShift((x + d) / R, y / R, strain), v = holeShift(x / R, (y + d) / R, strain), gx = h === null ? 0 : ((h - u0) * R) / d, gy = v === null ? 0 : ((v - u0) * R) / d; U[n] = (u0 * R) / pitch; let s = 0;
    for (let q = 0; q < ss; q++) for (let p = 0; p < ss; p++) { const dx = (p + 0.5) / ss - 0.5, dy = 0.5 - (q + 0.5) / ss, X = x + dx, u = u0 * R + gx * dx + gy * dy; s += on((X - u) / pitch) * (reference ? on(X / pitch) : 1); }
    out[n] = s * k;
  }
  return { img: out, U };
}
/** Turning points of a smooth row, from the middle to the right edge: [position, 'dark' | 'bright']. */
export function fringes(row, tol = 0.02) { const n = row.length, c = n / 2, out = []; let dir = -1, best = row[c], at = c; for (let i = c + 1; i < n; i++) { if (dir < 0 ? row[i] < best : row[i] > best) { best = row[i]; at = i; } else if (Math.abs(row[i] - best) > tol) { if (at > c) { const a = row[at - 1], b = row[at], d = row[at + 1], e = a - 2 * b + d; out.push([at + 0.5 - c + (e ? (0.5 * (a - d)) / e : 0), dir < 0 ? 'dark' : 'bright']); } dir = -dir; best = row[i]; at = i; } } return out; }
