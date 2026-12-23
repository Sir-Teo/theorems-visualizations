// Models for ART 7.1 (optical mixing), 7.2 (divided touches), 7.3 (contrast sensitivity) and 7.9 (sampling images).
// Light is always linear and relative: 0 = black, 1 = the white of the screen. Code values are 0..255 (sRGB).
import { srgbDec, srgbEnc, SRGB_M, mv3 } from './ch04.shared.js';
import { lab, D65 } from './ch05.shared.js';

export { srgbDec, srgbEnc };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const DEC = Float64Array.from({ length: 256 }, (_, i) => srgbDec(i));
const LUT = 8192, ENC = Uint8Array.from({ length: LUT + 1 }, (_, i) => Math.round(srgbEnc(i / LUT)));
/** Light → nearest code value, by table (exact to one code near black, where the table is coarse). */
export const enc = (u) => ENC[u <= 0 ? 0 : u >= 1 ? LUT : (u * LUT + 0.5) | 0];
export const lin = (code) => code.map(srgbDec);
export const code = (light) => light.map((u) => Math.round(srgbEnc(clamp(u))));
export const lum = (q) => 0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2];
export const labOf = (light) => lab(mv3(SRGB_M, light), D65);
export const mixLight = (a, b, s) => a.map((x, i) => s * x + (1 - s) * b[i]);
/** The mistake: average the code values, then let the screen turn the result into light. */
export const mixCodes = (a, b, s) => a.map((x, i) => srgbDec(s * srgbEnc(x) + (1 - s) * srgbEnc(b[i])));
export const hash = (i, j = 0) => { let h = Math.imul(i + 1, 374761393) ^ Math.imul(j + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Angle in arc minutes of a length at a distance (same units). */
export const arcmin = (size, distance) => (2 * Math.atan(size / (2 * distance)) * 180 * 60) / Math.PI;

/* ── 7.1 ── */
const CELL = 128;
/** Running integral of a pattern of unit period: round dots (area share s ≤ π/4) or vertical stripes. For a list of x it returns y → [I(x, y)], where I(x, y) = ∫∫ of the coverage. */
export function pattern(kind, s) {
  if (kind === 'stripes') { const F = (x) => { const n = Math.floor(x); return n * s + Math.min(x - n, s); }; return (xs) => { const f = xs.map(F); return (y) => f.map((a) => a * y); }; }
  const r2 = s / Math.PI, n = CELL, S = new Float64Array((n + 1) * (n + 1));
  let total = 0; const c = new Float64Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let q = 0; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const x = (i + (a + 0.5) / 4) / n - 0.5, y = (j + (b + 0.5) / 4) / n - 0.5; if (x * x + y * y < r2) q++; } c[j * n + i] = q / 16; total += q / 16; }
  const fix = s / total; // exact area
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) S[(j + 1) * (n + 1) + i + 1] = S[j * (n + 1) + i + 1] + S[(j + 1) * (n + 1) + i] - S[j * (n + 1) + i] + c[j * n + i] * fix;
  const split = (x) => { const X = Math.floor(x), u = (x - X) * n, i = Math.min(n - 1, u | 0); return [X, i, u - i]; };
  return (xs) => {
    const cols = xs.length, X = new Float64Array(cols), I = new Int32Array(cols), p = new Float64Array(cols), top = new Float64Array(cols), t = n * (n + 1); xs.forEach((x, c) => { [X[c], I[c], p[c]] = split(x); top[c] = (1 - p[c]) * S[t + I[c]] + p[c] * S[t + I[c] + 1]; }); // top: from the lower edge of a period to its upper edge
    return (y) => { const [Y, j, q] = split(y), k = j * (n + 1), full = (1 - q) * S[k + n] + q * S[k + n + n + 1], out = new Float64Array(cols); for (let c = 0; c < cols; c++) { const a = k + I[c], b = a + n + 1, g = p[c]; out[c] = X[c] * (Y * s + full) + Y * top[c] + (1 - q) * ((1 - g) * S[a] + g * S[a + 1]) + q * ((1 - g) * S[b] + g * S[b + 1]); } return out; };
  };
}
/** Side of the square (in pixels) that each pixel averages: its own area, but a whole number of periods once the pattern is too fine for the pixels (pitch ≤ 2); otherwise false patterns appear (7.9). */
const reach = (pitch) => (pitch >= 3 ? 1 : pitch > 2 ? 4 - pitch : pitch * Math.ceil(1 / pitch));
/** RGBA picture of the pattern, `pitch` pixels per period. Each pixel holds the average over a square around it, taken in light or (wrongly) in code values. */
export function dotField({ kind, share, a, b, pitch, w, h, codes }) {
  const I = pattern(kind, share), out = new Uint8ClampedArray(4 * w * h), ca = a.map(srgbEnc), cb = b.map(srgbEnc);
  const side = reach(pitch), lo = (1 - side) / 2, hi = lo + side, p2 = (pitch / side) ** 2, edge = (e) => I(Float64Array.from({ length: w }, (_, i) => (i + e) / pitch)), right = edge(hi), left = edge(lo), strip = (y) => { const a = right(y / pitch), b = left(y / pitch); for (let i = 0; i < w; i++) a[i] -= b[i]; return a; };
  let below = strip(lo); const even = pitch <= 2; // then every square holds whole periods, so exactly the stated share
  for (let j = 0, k = 0; j < h; j++) {
    if (side !== 1 && !even) below = strip(j + lo); const above = even ? below : strip(j + hi);
    for (let i = 0; i < w; i++) { const s = even ? share : clamp((above[i] - below[i]) * p2); for (let m = 0; m < 3; m++) out[k++] = codes ? s * ca[m] + (1 - s) * cb[m] : enc(s * a[m] + (1 - s) * b[m]); out[k++] = 255; }
    below = above;
  }
  return out;
}
/** Mean luminance that the pixels of such a picture send out, measured over as many whole periods as fit (so that dots cut at the edge do not count). */
export function meanLight(data, w, h, pitch) {
  const X = Math.max(1, Math.floor(w / pitch)) * pitch, Y = Math.max(1, Math.floor(h / pitch)) * pitch; let sum = 0, area = 0;
  for (let j = 0; j < Math.min(h, Y); j++) { let row = 0, len = 0; for (let i = 0; i < Math.min(w, X); i++) { const k = 4 * (j * w + i), g = Math.min(1, X - i); row += g * (0.2126 * DEC[data[k]] + 0.7152 * DEC[data[k + 1]] + 0.0722 * DEC[data[k + 2]]); len += g; } const g = Math.min(1, Y - j); sum += g * row; area += g * len; }
  return sum / area;
}

/** Papers for Maxwell's disc, as linear light. Black and white: Rood's 5.2 and 100. The red and the blue are our screen colours, with luminances close to Rood's;
 *  the green is then fixed by the demand that Maxwell's equation of 6 March 1855 holds exactly. */
export const PAPERS = (() => { const white = [1, 1, 1], black = [0.052, 0.052, 0.052], vermilion = [0.8, 0.11, 0.06], ultramarine = [0.05, 0.04, 0.75], g = 0.28 + 0.72 * 0.052; return { white, black, vermilion, ultramarine, emerald: vermilion.map((v, i) => (g - 0.37 * v - 0.27 * ultramarine[i]) / 0.36) }; })();
export function disc(v, u, w) {
  const g = 1 - v - u, P = PAPERS, outer = [0, 1, 2].map((i) => v * P.vermilion[i] + u * P.ultramarine[i] + g * P.emerald[i]), inner = [0, 1, 2].map((i) => w * P.white[i] + (1 - w) * P.black[i]);
  return { g, outer, inner, Y: lum(outer), Yin: lum(inner), sum: lum(P.vermilion) + lum(P.ultramarine) + lum(P.emerald), miss: outer.map((x, i) => x / inner[i] - 1) };
}

/* ── 7.2 ── */
/** Screen colours chosen by us to stand for pure pigments: sRGB codes, not measurements. */
export const PIGMENTS = { red: [214, 58, 44], orange: [240, 135, 40], yellow: [246, 208, 50], green: [10, 135, 80], blue: [28, 60, 160], sky: [60, 140, 205], violet: [92, 44, 130], crimson: [140, 20, 55], white: [244, 242, 234], teal: [0, 128, 126] };
/** Palettes as light: each colour pure and as a tint (half white), and white itself. */
export const PALETTES = Object.fromEntries(Object.entries({ many: ['red', 'orange', 'yellow', 'green', 'blue', 'sky', 'violet', 'crimson'], three: ['red', 'yellow', 'blue'] }).map(([k, names]) => { const white = lin(PIGMENTS.white), pure = names.map((n) => lin(PIGMENTS[n])); return [k, [...pure, ...pure.map((p) => mixLight(p, white, 0.5)), white]]; }));
export const PREFER = { many: 0.5, three: 0 };
/** Decode the raw sRGB picture to linear light (Float32, 3 per pixel). */
export function decodeImage({ size, rgb }) { const s = atob(rgb), out = new Float32Array(3 * size * size); for (let i = 0; i < out.length; i++) out[i] = DEC[s.charCodeAt(i)]; return { size, data: out }; }
/** Nearest mixture of the palette to the wanted light (Frank–Wolfe steps), so that errors which no mixture can repay are not passed on. */
export function nearestMix(q, P, W = [1, 2, 0.5]) {
  let x = P[0]; const cost = (a, b) => W[0] * a[0] * b[0] + W[1] * a[1] * b[1] + W[2] * a[2] * b[2];
  for (let i = 0; i < 80; i++) { const g = [x[0] - q[0], x[1] - q[1], x[2] - q[2]]; let best = P[0], low = Infinity; for (const p of P) { const c = cost(g, p); if (c < low) { low = c; best = p; } } const d = [best[0] - x[0], best[1] - x[1], best[2] - x[2]], n = cost(d, d); if (n < 1e-12) break; const t = clamp(-cost(g, d) / n); if (t < 1e-6) break; x = [x[0] + t * d[0], x[1] + t * d[1], x[2] + t * d[2]]; }
  return x;
}
const KNOWN = new WeakMap();
/** Cover a square picture with n × n touches. Each takes the palette colour nearest to the wanted light plus the error its neighbours left (error diffusion, lesson 7.8). */
export function paint(img, n, palette, keep = 0) {
  const { size, data } = img, P = palette, want = new Float32Array(3 * n * n), pick = new Uint8Array(n * n), r = size / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { // mean light of the picture under the touch
    const x0 = Math.floor(i * r), x1 = Math.max(x0 + 1, Math.floor((i + 1) * r)), y0 = Math.floor(j * r), y1 = Math.max(y0 + 1, Math.floor((j + 1) * r)); let a = 0, b = 0, c = 0, m = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const k = 3 * (y * size + x); a += data[k]; b += data[k + 1]; c += data[k + 2]; m++; }
    const k = 3 * (j * n + i); want[k] = a / m; want[k + 1] = b / m; want[k + 2] = c / m;
  }
  let known = KNOWN.get(palette); if (!known) KNOWN.set(palette, (known = new Map())); const aim = new Float32Array(want.length); // mixtures looked up for 24 levels of √light per channel, and the shift applied to the exact light
  for (let k = 0; k < want.length; k += 3) { const l0 = Math.round(24 * Math.sqrt(want[k])), l1 = Math.round(24 * Math.sqrt(want[k + 1])), l2 = Math.round(24 * Math.sqrt(want[k + 2])), id = l0 * 625 + l1 * 25 + l2; let s = known.get(id); if (!s) { const q = [l0, l1, l2].map((u) => (u / 24) ** 2), x = nearestMix(q, P); known.set(id, (s = q.map((u, m) => x[m] - u))); } for (let m = 0; m < 3; m++) aim[k + m] = want[k + m] + s[m]; }
  const W = [1, 2, 0.5]; // keep: some preference for colours near the wanted one, so that neighbours differ less
  const e = new Float32Array(3 * (n + 2) * (n + 1)), at = (i, j) => 3 * (j * (n + 2) + i + 1), lim = 0.5;
  for (let j = 0; j < n; j++) for (let s = 0; s < n; s++) {
    const right = j % 2 === 0, i = right ? s : n - 1 - s, d = right ? 1 : -1, k = 3 * (j * n + i), q = at(i, j), t = [aim[k] + clamp(e[q], -lim, lim), aim[k + 1] + clamp(e[q + 1], -lim, lim), aim[k + 2] + clamp(e[q + 2], -lim, lim)]; let best = 0, bd = 1e9;
    for (let p = 0; p < P.length; p++) { let D = 0; for (let m = 0; m < 3; m++) D += W[m] * ((t[m] - P[p][m]) ** 2 + keep * (aim[k + m] - P[p][m]) ** 2); if (D < bd) { bd = D; best = p; } }
    pick[j * n + i] = best;
    for (let m = 0; m < 3; m++) { const left = t[m] - P[best][m]; e[at(i + d, j) + m] += (left * 7) / 16; if (j < n - 1) { e[at(i - d, j + 1) + m] += (left * 3) / 16; e[at(i, j + 1) + m] += (left * 5) / 16; e[at(i + d, j + 1) + m] += left / 16; } }
  }
  return { n, pick, want, P };
}
/** Mean colour difference (CIELAB ΔE*ab) between the wanted light and the light of the touches, both averaged over blocks of m × m touches. */
export function mixError({ n, pick, want, P }, m = 6) {
  let sum = 0, count = 0;
  for (let J = 0; J + m <= n; J += m) for (let I = 0; I + m <= n; I += m) {
    const a = [0, 0, 0], b = [0, 0, 0]; for (let j = J; j < J + m; j++) for (let i = I; i < I + m; i++) for (let c = 0; c < 3; c++) { a[c] += want[3 * (j * n + i) + c] / (m * m); b[c] += P[pick[j * n + i]][c] / (m * m); }
    const p = labOf(a), q = labOf(b); sum += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); count++;
  }
  return sum / count;
}
/** Diameter of a drawn touch in cells of its grid: larger than 1, so that the touches overlap and leave few gaps. */
export const OVERLAP = 1.52;
/** Draw overlapping round touches (one per cell of a cols × rows grid, moved at random by up to 0.27 cell) into w × h pixels of linear light. pickAt(i, j) → colour index. */
export function touches({ cols, rows, w, h, pickAt, P }) {
  const ss = 2, W = w * ss, H = h * ss, cell = W / cols, buf = new Uint8Array(W * H), R = (OVERLAP / 2) * cell, out = new Float32Array(3 * w * h);
  for (let y = 0; y < H; y++) { const j = Math.min(rows - 1, (y / cell) | 0); for (let x = 0; x < W; x++) buf[y * W + x] = pickAt(Math.min(cols - 1, (x / cell) | 0), j); } // ground under the gaps
  const layers = Uint8Array.from({ length: cols * rows }, (_, c) => (hash((c % cols) + 211, ((c / cols) | 0) + 503) * 6) | 0);
  for (let layer = 0; layer < 6; layer++) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (layers[j * cols + i] !== layer) continue;
    const id = pickAt(i, j), cx = (i + 0.5 + (hash(i + 9, j + 11) - 0.5) * 0.54) * cell, cy = (j + 0.5 + (hash(i + 401, j + 77) - 0.5) * 0.54) * cell, y1 = Math.min(H - 1, Math.floor(cy + R - 0.5));
    for (let y = Math.max(0, Math.ceil(cy - R - 0.5)); y <= y1; y++) { const q = R * R - (y + 0.5 - cy) ** 2; if (q <= 0) continue; const d = Math.sqrt(q), a = Math.max(0, Math.ceil(cx - d - 0.5)), b = Math.min(W - 1, Math.floor(cx + d - 0.5)); if (b >= a) buf.fill(id, y * W + a, y * W + b + 1); }
  }
  for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 3) for (let k = 0; k < 4; k++) { const p = P[buf[(2 * y + (k >> 1)) * W + 2 * x + (k & 1)]]; out[o] += p[0] / 4; out[o + 1] += p[1] / 4; out[o + 2] += p[2] / 4; }
  return out;
}
/** Gaussian blur of linear light, edges repeated. */
export function blur(src, w, h, sigma) {
  if (sigma < 0.15) return src; const r = Math.ceil(3 * sigma), k = Float32Array.from({ length: r + 1 }, (_, i) => Math.exp(-0.5 * (i / sigma) ** 2)), sum = k.reduce((a, b) => a + 2 * b, -k[0]); k.forEach((x, i) => { k[i] = x / sum; });
  const N = 3 * w, mid = new Float32Array(src.length), out = new Float32Array(src.length), line = new Float32Array(N + 6 * r); // line: one row with its edges repeated
  for (let y = 0; y < h; y++) {
    const o = N * y; line.set(src.subarray(o, o + N), 3 * r); for (let i = 0; i < 3 * r; i++) { line[i] = src[o + (i % 3)]; line[N + 3 * r + i] = src[o + N - 3 + (i % 3)]; }
    for (let x = 0; x < N; x++) { const c = x + 3 * r; let a = k[0] * line[c]; for (let i = 1, d = 3; i <= r; i++, d += 3) a += k[i] * (line[c - d] + line[c + d]); mid[o + x] = a; }
  }
  for (let y = 0; y < h; y++) {
    const o = N * y; for (let x = 0; x < N; x++) out[o + x] = k[0] * mid[o + x];
    for (let i = 1; i <= r; i++) { const g = k[i], u = N * Math.max(0, y - i), d = N * Math.min(h - 1, y + i); for (let x = 0; x < N; x++) out[o + x] += g * (mid[u + x] + mid[d + x]); }
  }
  return out;
}
/** The part of the blurred picture with columns ≥ x0 and rows ≥ y0; only that part and the pixels that reach it are worked on. */
export function blurPart(src, w, h, sigma, x0, y0) {
  const r = Math.ceil(3 * sigma), X = Math.max(0, x0 - r), Y = Math.max(0, y0 - r), n = w - X, m = h - Y, cut = (a, wa, x, y, nn, mm) => { const out = new Float32Array(3 * nn * mm); for (let j = 0; j < mm; j++) out.set(a.subarray(3 * ((y + j) * wa + x), 3 * ((y + j) * wa + x + nn)), 3 * j * nn); return out; };
  return cut(blur(cut(src, w, X, Y, n, m), n, m, sigma), n, x0 - X, y0 - Y, w - x0, h - y0);
}
export function toRGBA(light, n = light.length / 3) { const out = new Uint8ClampedArray(4 * n); for (let i = 0, k = 0, o = 0; i < n; i++) { out[o++] = enc(light[k++]); out[o++] = enc(light[k++]); out[o++] = enc(light[k++]); out[o++] = 255; } return out; }
/** The model eye of 7.2: a Gaussian spot one arc minute wide at half height. Its standard deviation in millimetres of canvas, at a distance in metres. */
export const spotMm = (metres) => (metres * 1000 * Math.tan(Math.PI / 10800)) / 2.35482;
/** Share of contrast that this eye keeps of stripes made of touches of the given width (one light, one dark per period). */
export const keeps = (mm, metres) => Math.exp(-2 * (Math.PI * spotMm(metres) / (2 * mm)) ** 2);

/* ── 7.3 ── */
/** Contrast sensitivity after Barten (1999), as printed in ITU-R BT.2246 and coded in colour-science: square field X0 (degrees), luminance L (cd/m²). */
export function barten(u, L, X0, { d = 5 - 3 * Math.tanh(0.4 * Math.log10((L * X0 * X0) / 1600)), Ld = L } = {}) {
  const sigma = Math.hypot(0.5 / 60, (0.08 / 60) * d), M = Math.exp(-2 * (Math.PI * sigma * u) ** 2), E = ((Math.PI * d * d) / 4) * Ld * (1 - (d / 9.7) ** 2 + (d / 12.4) ** 4);
  const area = 1 / (X0 * X0) + 1 / 144 + (u * u) / 225, noise = 1 / (0.03 * 1.2274e6 * E) + 3e-8 / (1 - Math.exp(-((u / 7) ** 2)));
  return M / 3 / Math.sqrt((2 / 0.1) * area * noise);
}
/** The curve with "typical" parameters printed in US patent 7,783,130 (A. B. Watson), Eq. 11. */
export const watson = (f) => 373.1 * (1 / Math.cosh((f / 4.173) ** 0.7786) - 0.8493 / Math.cosh(f / 1.362));
/** Truncated log-parabola, Tardif et al. 2021, eq. 1. */
export const logParabola = (f, { beta, delta, fmax, ymax }) => { const k = Math.log10(f / fmax) / ((beta * Math.log10(2)) / 2), y = Math.log10(ymax) - k * k; return 10 ** (f < fmax ? Math.max(y, Math.log10(ymax) - delta) : y); };
export function peakOf(S, a = 0.2, b = 60) { let best = [a, 0]; for (let i = 0; i <= 600; i++) { const f = a * (b / a) ** (i / 600), s = S(f); if (s > best[1]) best = [f, s]; } return best; }
export function cutoff(S, a = 5, b = 200) { for (let i = 0; i < 60; i++) { const m = Math.sqrt(a * b); if (S(m) > 1) a = m; else b = m; } return a; }
/** CSS pixels per degree of visual angle, for a bar of 200 CSS pixels that measures `bar` mm, seen from `cm` centimetres. */
export const pixelsPerDegree = (cm, bar) => ((2 * cm * 10 * Math.tan(Math.PI / 360)) * 200) / bar;
export const GREY = 188; // mean code of the chart
/** Faintest sine that changes any code around the grey when codes are simply rounded. */
export const ROUND_LIMIT = Math.min(srgbDec(GREY + 0.5) / DEC[GREY] - 1, 1 - srgbDec(GREY - 0.5) / DEC[GREY]);
const LEVELS = 16384, NOISE = Float32Array.from({ length: 8192 }, (_, i) => hash(i, 99)), CODE_OF = Float64Array.from({ length: LEVELS + 2 }, (_, i) => srgbEnc(Math.min(1, i / LEVELS)));
const STEP_OF = Float64Array.from({ length: LEVELS + 2 }, (_, i) => { const L = Math.min(1, i / LEVELS); let n = Math.min(254, Math.floor(srgbEnc(L))); if (DEC[n] > L && n > 0) n--; return n + (L - DEC[n]) / (DEC[n + 1] - DEC[n]); }); // code whose random rounding gives the right mean light
/** Campbell–Robson chart: frequency grows to the right from f0 to f1 (cycles per pixel), contrast falls upward from c0 to c1, both geometrically. */
export function chart({ w, h, f0, f1, c0, c1, dither }) {
  const out = new Uint32Array(w * h), g = Math.log(f1 / f0), s = Float64Array.from({ length: w }, (_, i) => Math.sin(((2 * Math.PI * f0 * w) / g) * (Math.exp((g * (i + 0.5)) / w) - 1))), mean = DEC[GREY];
  for (let j = 0, k = 0; j < h; j++) { const a = mean * c1 * (c0 / c1) ** ((j + 0.5) / h), shift = (hash(j, 3) * NOISE.length) | 0;
    for (let i = 0; i < w; i++) { const L = (mean + a * s[i]) * LEVELS, n = L | 0, p = L - n, T = dither ? STEP_OF : CODE_OF, q = (T[n] + p * (T[n + 1] - T[n]) + (dither ? NOISE[(i + shift) & 8191] : 0.5)) | 0; out[k++] = 0xff000000 | (q * 0x10101); } }
  return new Uint8ClampedArray(out.buffer);
}
/** The letter E on a 5 × 5 grid of strokes, `stroke` pixels wide, inside n × n pixels; each pixel averages the light it covers. contrast = (ground − letter) ÷ (ground + letter), as in the statement. */
export function letterE(n, stroke, contrast) {
  const x0 = (n - 5 * stroke) / 2, dark = 1 - (1 - contrast) / (1 + contrast), over = (a, b, p) => Math.max(0, Math.min(b, p + 1) - Math.max(a, p)), out = new Float32Array(3 * n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const at = (a, b) => over(x0 + a * stroke, x0 + b * stroke, i), up = (a, b) => over(x0 + a * stroke, x0 + b * stroke, j), ink = at(0, 1) * up(0, 5) + at(1, 5) * (up(0, 1) + up(2, 3) + up(4, 5)); out.fill(0.9 * (1 - dark * ink), 3 * (j * n + i), 3 * (j * n + i) + 3); }
  return out;
}

/* ── 7.9 ── */
export const fold = (f) => f - Math.round(f);
export const BRICK = { len: 24, course: 8 }; // one brick with its joint, in units of the scene
const MORTAR = [0.62, 0.58, 0.52], CLAY = [0.42, 0.11, 0.055];
const clay = (n, r) => 1 + 0.24 * (hash(n + 50, r + 90) - 0.5); // each brick differs a little; mean 1
/** The scene: light at a point of the wall (running bond, joints one unit wide). */
export function wall(x, y) { const r = Math.floor(y / 8), t = x + (((r % 2) + 2) % 2) * 12, n = Math.floor(t / 24); if (y - 8 * r < 1 || t - 24 * n < 1) return MORTAR; const k = clay(n, r); return [CLAY[0] * k, CLAY[1] * k, CLAY[2] * k]; }
/** The wall as unit cells (its light is constant in each), w × h, linear light. */
export function wallCells(w, h) { const out = new Float32Array(3 * w * h); for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = wall(i + 0.5, j + 0.5); out[k++] = q[0]; out[k++] = q[1]; out[k++] = q[2]; } return out; }
/** Mean luminance of the part [0, X) × [0, Y) of a picture that is w cells wide; cut cells count by their area. */
export function cropMean(cells, w, X, Y) { let sum = 0; for (let j = 0; j < Y; j++) { let row = 0; for (let i = 0; i < X; i++) { const k = 3 * (j * w + i); row += Math.min(1, X - i) * (0.2126 * cells[k] + 0.7152 * cells[k + 1] + 0.0722 * cells[k + 2]); } sum += Math.min(1, Y - j) * row; } return sum / (X * Y); }
export const lanczos = (t) => { const x = Math.PI * t; return Math.abs(t) >= 3 ? 0 : Math.abs(t) < 1e-9 ? 1 : (3 * Math.sin(x) * Math.sin(x / 3)) / (x * x); };
/** For each of n new samples, spaced r cells: the cells used and their weights. */
export function kernel(filter, r, n, size) {
  return Array.from({ length: n }, (_, i) => { const c = (i + 0.5) * r; if (filter === 'point') return [Math.min(size - 1, Math.floor(c)), [1]];
    const half = (filter === 'box' ? 0.5 : 3) * Math.max(1, r), a = Math.floor(c - half + 1e-9), b = Math.ceil(c + half - 1e-9), w = []; for (let k = a; k < b; k++) w.push(filter === 'box' ? Math.min(k + 1, c + half) - Math.max(k, c - half) : lanczos((k + 0.5 - c) / Math.max(1, r))); const s = w.reduce((x, y) => x + y, 0); return [a, w.map((x) => x / s)]; });
}
/** Shrink a w × h picture of light r times to n × m samples. `coded` holds the same picture as code values ÷ 255; pass it to average those instead (the mistake). */
export function shrink(src, w, h, r, n, m, filter, coded) {
  const kx = kernel(filter, r, n, w), ky = kernel(filter, r, m, h), use = coded || src, mid = new Float32Array(3 * n * h), out = new Float32Array(3 * n * m);
  for (let y = 0; y < h; y++) for (let i = 0; i < n; i++) { const [a, c] = kx[i], o = 3 * (y * n + i); let p = 0, q = 0, s = 0; for (let k = 0; k < c.length; k++) { const X = a + k, z = 3 * (y * w + (X < 0 ? 0 : X >= w ? w - 1 : X)), g = c[k]; p += g * use[z]; q += g * use[z + 1]; s += g * use[z + 2]; } mid[o] = p; mid[o + 1] = q; mid[o + 2] = s; }
  for (let j = 0; j < m; j++) { const [a, c] = ky[j]; for (let k = 0; k < c.length; k++) { const Y = clamp(a + k, 0, h - 1), g = c[k]; let z = 3 * Y * n, o = 3 * j * n; for (let i = 3 * n; i--; ) out[o++] += g * mid[z++]; } }
  if (coded) for (let i = 0; i < out.length; i++) out[i] = srgbDec(255 * clamp(out[i])); else for (let i = 0; i < out.length; i++) out[i] = clamp(out[i]);
  return out;
}
/** What the filter leaves of a stripe pattern with f cycles per new sample (along one axis). */
export function gain(filter, f) { if (filter === 'point') return 1; const x = Math.PI * f; if (filter === 'box') return Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x; let s = 0, n = 0; for (let t = -2.995; t < 3; t += 0.01) { const w = lanczos(t); s += w * Math.cos(2 * x * t); n += w; } return s / n; }
/** Strongest stripe patterns in the wall's luminance, from the exact Fourier series of its mean tile (24 × 16): [fx, fy] in cycles per cell, amplitude relative to the mean. */
export const WALL_LINES = (() => {
  const W = 24, H = 16, mortar = lum(MORTAR), brick = lum(CLAY), T = Array.from({ length: H }, (_, j) => Array.from({ length: W }, (_, i) => { const r = Math.floor(j / 8), t = i + r * 12; return j % 8 < 1 || t % 24 < 1 ? mortar : brick; })), mean = T.flat().reduce((a, b) => a + b, 0) / (W * H), out = [], sinc = (x) => (x ? Math.sin(Math.PI * x) / (Math.PI * x) : 1);
  for (let n = -24; n <= 24; n++) for (let m = 0; m <= 36; m++) { if (m === 0 && n <= 0) continue; let re = 0, im = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const p = 2 * Math.PI * ((m * (i + 0.5)) / W + (n * (j + 0.5)) / H); re += T[j][i] * Math.cos(p); im -= T[j][i] * Math.sin(p); } const k = (sinc(m / W) * sinc(n / H)) / (W * H); out.push({ fx: m / W, fy: n / H, amp: (2 * Math.hypot(re, im) * Math.abs(k)) / mean }); }
  return Object.assign(out.sort((a, b) => b.amp - a.amp).slice(0, 26), { mean });
})();
/** Those patterns after shrinking r times: where each lies (cycles per new pixel), where it appears, and how strong it is. */
export const linesAfter = (r, filter) => WALL_LINES.map((l) => { const F = [l.fx * r, l.fy * r], A = F.map(fold), out = Math.max(Math.abs(F[0]), Math.abs(F[1])) > 0.5 + 1e-9; return { F, A, out, amp: l.amp * Math.abs(gain(filter, F[0]) * gain(filter, F[1])) }; });
/** Contrast of a stripe pattern (cycles per pixel) actually present in a picture of light: amplitude ÷ mean luminance. */
export function measure(light, n, m, [fx, fy]) { let re = 0, im = 0, s = 0; for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < n; i++, k += 3) { const Y = 0.2126 * light[k] + 0.7152 * light[k + 1] + 0.0722 * light[k + 2], w = (1 - Math.cos((2 * Math.PI * (i + 0.5)) / n)) * (1 - Math.cos((2 * Math.PI * (j + 0.5)) / m)), p = 2 * Math.PI * (fx * i + fy * j); re += w * Y * Math.cos(p); im += w * Y * Math.sin(p); s += w * Y; } return (2 * Math.hypot(re, im)) / s; }

/** A dark slanted stroke on white, sent to a screen whose pixels are red, green and blue stripes. Coverage of one row [y, y+1) and columns [a, b) by the ink. */
export const stroke = ({ x0, slope, width }) => { const F = (x, y) => { const e = x0 + slope * (y + 0.5); return clamp(x, e, e + width) - e; }; return (a, b, y) => (F(b, y) - F(a, y)) / (b - a); }; // edge taken straight up within a row
/** Light of every subpixel, 3n per row: method 'whole' (one value per pixel), 'raw' (each stripe sees its own third) or 'filtered' (each stripe averages one full pixel width centred on itself). */
export function subpixels(shape, n, m, method) {
  const ink = stroke(shape), out = new Float32Array(3 * n * m);
  for (let y = 0; y < m; y++) for (let i = 0; i < 3 * n; i++) { const p = Math.floor(i / 3), c = (i + 0.5) / 3; out[y * 3 * n + i] = 1 - (method === 'whole' ? ink(p, p + 1, y) : method === 'raw' ? ink(i / 3, (i + 1) / 3, y) : ink(c - 0.5, c + 0.5, y)); }
  return out;
}
/** What reaches an eye that blurs with a Gaussian of `sigma` pixels: red, green and blue light at positions every 1/9 pixel along one row; and the same blur of the ideal stroke. */
export function seen(sub, n, row, sigma, shape) {
  const step = 1 / 9, N = 9 * n, C = [0, 1, 2].map(() => new Float32Array(N)), ideal = new Float32Array(N), Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2)), a = shape.x0 + shape.slope * (row + 0.5), b = a + shape.width;
  for (let k = 0; k < N; k++) { const x = (k + 0.5) * step; ideal[k] = 1 - (Phi((b - x) / sigma) - Phi((a - x) / sigma)); for (let c = 0; c < 3; c++) { let s = 0, t = 0; for (let p = Math.floor(x - 4 * sigma) - 1; p <= x + 4 * sigma + 1; p++) { const l = p + c / 3, w = Phi((l + 1 / 3 - x) / sigma) - Phi((l - x) / sigma); s += w * (p < 0 || p >= n ? 1 : sub[3 * (row * n + p) + c]); t += w; } C[c][k] = s / t; } }
  return { step, C, ideal };
}
function erf(x) { const t = 1 / (1 + 0.5 * Math.abs(x)), y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : -y; }
/** Root-mean-square errors over some rows, as shares of the white: luminance against the ideal stroke, and colour (spread of the three lights about their mean). */
export function subpixelErrors(shape, n, m, method, sigma) {
  const sub = subpixels(shape, n, m, method); let l = 0, c = 0, k = 0;
  for (let y = 0; y < m; y++) { const s = seen(sub, n, y, sigma, shape); for (let i = 18; i < 9 * n - 18; i++) { const q = [s.C[0][i], s.C[1][i], s.C[2][i]], Y = lum(q), g = (q[0] + q[1] + q[2]) / 3; l += (Y - s.ideal[i]) ** 2; c += q.reduce((a, x) => a + (x - g) ** 2, 0) / 3; k++; } }
  return { light: Math.sqrt(l / k), colour: Math.sqrt(c / k) };
}
