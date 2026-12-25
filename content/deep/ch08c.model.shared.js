// Models for 8.7, 8.8, 8.12 and 8.13: small trained networks run forwards, Gabor fits, independent components, and the books of two famous networks.

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const seq = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const argmax = (a) => { let b = 0; for (let i = 1; i < a.length; i++) if (a[i] > a[b]) b = i; return b; };
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', CODE = new Uint8Array(128); [...ALPHABET].forEach((c, i) => { CODE[c.charCodeAt(0)] = i; });
/** Base64 text to bytes, without the browser’s atob. */
export function bytes(text) { const out = new Uint8Array(Math.floor((text.length * 3) / 4)); let k = 0; for (let i = 0; i + 1 < text.length; i += 4) { const q = (CODE[text.charCodeAt(i)] << 18) | (CODE[text.charCodeAt(i + 1)] << 12) | ((i + 2 < text.length ? CODE[text.charCodeAt(i + 2)] : 0) << 6) | (i + 3 < text.length ? CODE[text.charCodeAt(i + 3)] : 0); out[k++] = q >> 16; out[k++] = (q >> 8) & 255; out[k++] = q & 255; } return out; }
/** Layers saved as signed bytes: [[name, length, scale], …] over one base64 text. */
export function weights({ parts, data }) { const all = new Int8Array(bytes(data).buffer), out = {}; let k = 0; for (const [name, n, scale] of parts) { out[name] = Float64Array.from(all.subarray(k, k + n), (q) => q * scale); k += n; } return out; }
/** Six bits per point: one character each. */
export const sixBit = (text) => Uint8Array.from(text, (c) => CODE[c.charCodeAt(0)]);
export function random(seed) { let s = seed | 0; const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); return r; }

/* ── pictures of digits, 16 × 16, ink = 1 ── */
export const digit = (px) => Float64Array.from(px, (c) => Number(c) / 4);
/** Turn about the middle (anticlockwise, in degrees), then shift by dx to the right and dy down. Outside is empty. */
export function move(x, dx = 0, dy = 0, turn = 0, n = 16) {
  const out = new Float64Array(n * n), c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180), m = (n - 1) / 2, at = (a, b) => (a < 0 || b < 0 || a >= n || b >= n ? 0 : x[a * n + b]);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const y = i - m - dy, z = j - m - dx, sx = c * z - s * y + m, sy = s * z + c * y + m, a = Math.floor(sy + 1e-9), b = Math.floor(sx + 1e-9), u = Math.max(0, sy - a), v = Math.max(0, sx - b); out[i * n + j] = (1 - u) * ((1 - v) * at(a, b) + v * at(a, b + 1)) + u * ((1 - v) * at(a + 1, b) + v * at(a + 1, b + 1)); }
  return out;
}
/** Reader’s strokes (lists of [x, y], y downwards) drawn as the training digits were: as large as fits a field of 32 × 32, centred, a line `pen` wide, then averaged 2 × 2. fitted = false: neither scaled nor centred, from a field of 100 × 100. */
export function prepare(strokes, pen = 4.4, fitted = true) {
  const pts = strokes.flat(), out = new Float64Array(256); if (!pts.length) return out; const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), room = 32 - pen, k = Math.min(room / Math.max(x1 - x0, 1e-9), room / Math.max(y1 - y0, 1e-9), 4), fx = (x) => (fitted ? 16 + k * (x - (x0 + x1) / 2) : 0.32 * x), fy = (y) => (fitted ? 16 + k * (y - (y0 + y1) / 2) : 0.32 * y), on = new Uint8Array(1024), r2 = (pen / 2) ** 2;
  for (const s of strokes) for (let i = 0; i < s.length; i++) { const [ax, ay] = [fx(s[Math.max(0, i - 1)][0]), fy(s[Math.max(0, i - 1)][1])], [bx, by] = [fx(s[i][0]), fy(s[i][1])], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; for (let y = Math.max(0, Math.floor(Math.min(ay, by) - pen)); y < Math.min(32, Math.max(ay, by) + pen); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - pen)); x < Math.min(32, Math.max(ax, bx) + pen); x++) { const t = L ? clamp(((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L, 0, 1) : 0; if ((x + 0.5 - ax - t * dx) ** 2 + (y + 0.5 - ay - t * dy) ** 2 <= r2) on[y * 32 + x] = 1; } }
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) out[(y >> 1) * 16 + (x >> 1)] += on[y * 32 + x] / 4; return out;
}

/* ── networks ── */
/** Cross-correlation of `ci` maps of H × H with `co` kernels of k × k. bias: one per map, or one per unit. mask[o][i] false: no connection. */
export function correlate(x, H, ci, W, b, co, { k = 5, stride = 1, pad = 2, end = pad, out: value = 0, mask } = {}) {
  const n = Math.floor((H + pad + end - k) / stride) + 1, y = new Float64Array(co * n * n), own = b.length > co;
  for (let o = 0; o < co; o++) for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const u = o * n * n + r * n + c; let s = b[own ? u : o]; for (let i = 0; i < ci; i++) { if (mask && !mask[o][i]) continue; for (let a = 0; a < k; a++) { const yy = r * stride + a - pad, inside = yy >= 0 && yy < H; for (let d = 0; d < k; d++) { const xx = c * stride + d - pad; s += W[(o * ci + i) * k * k + a * k + d] * (inside && xx >= 0 && xx < H ? x[(i * H + yy) * H + xx] : value); } } } y[u] = s; }
  return y;
}
export const relu = (x) => x.map((q) => (q > 0 ? q : 0));
export function pool(x, H, maps) { const h = H / 2, y = new Float64Array(maps * h * h); for (let m = 0; m < maps; m++) for (let r = 0; r < h; r++) for (let c = 0; c < h; c++) { const p = (m * H + 2 * r) * H + 2 * c; y[(m * h + r) * h + c] = Math.max(x[p], x[p + 1], x[p + H], x[p + H + 1]); } return y; }
export function dense(x, W, b) { const n = b.length, m = x.length, y = new Float64Array(n); for (let i = 0; i < n; i++) { let s = b[i]; for (let j = 0; j < m; j++) s += W[i * m + j] * x[j]; y[i] = s; } return y; }
/** The network of 8.7: 5,994 numbers. */
export function convNet(P, x, { flip = false } = {}) { const turn = (W) => W.map((_, i) => W[i - (i % 25) + 24 - (i % 25)]), A = flip ? turn(P.aW) : P.aW, B = flip ? turn(P.bW) : P.bW, one = relu(correlate(x, 16, 1, A, P.ab, 8)), p1 = pool(one, 16, 8), two = relu(correlate(p1, 8, 8, B, P.bb, 16)), p2 = pool(two, 8, 16); return { one, p1, two, p2, scores: dense(p2, P.fW, P.fb) }; }
/** The comparison network of 8.7: 24 hidden units, 6,418 numbers. */
export const denseNet = (P, x) => dense(relu(dense(x, P.aW, P.ab)), P.bW, P.bb);

/* ── 8.12: the network of 1989 ── */
/** Which 8 of the 12 maps feed a map of the second layer. The paper does not say; this round pattern is ours. */
export const MASK = seq(12, (o) => seq(12, (i) => (i - o + 12) % 12 < 8));
const tanh = (x) => x.map(Math.tanh), LEFT = { stride: 2, pad: 2, end: 1, out: -1 };
/** H1 for a picture with ink 1 and paper 0; the network itself works from −1 to 1. Pads of −1 stand for the constant background. */
export const h1Of = (P, ink) => tanh(correlate(ink.map((q) => 2 * q - 1), 16, 1, P.w1, P.b1, 12, LEFT));
export const h2Of = (P, h1) => tanh(correlate(h1, 8, 12, P.w2, P.b2, 12, { ...LEFT, mask: MASK }));
export function zipNet(P, ink) { const h1 = h1Of(P, ink), h2 = h2Of(P, h1), h3 = tanh(dense(h2, P.w3, P.b3)); return { h1, h2, h3, scores: dense(h3, P.w4, P.b4) }; }
/** Fields of the units that use one kernel weight: [unit row, unit column, input row, input column]. */
export const wires = (n, a, b) => seq(n * n, (u) => { const r = Math.floor(u / n), c = u % n; return [r, c, 2 * r + a - 2, 2 * c + b - 2]; });
/** Units, connections (biases counted) and free numbers of each layer of the 1989 network, for one way of sharing. */
export function zipBooks(way = 'printed') {
  const two = [['H1', 12, 64, 25], ['H2', 12, 16, 200]].map(([name, maps, at, w]) => ({ name, units: maps * at, wires: maps * at * (w + 1), free: way === 'none' ? maps * at * (w + 1) : way === 'biases' ? maps * (w + 1) : maps * w + maps * at }));
  return [...two, { name: 'H3', units: 30, wires: 30 * 193, free: 30 * 193 }, { name: 'output', units: 10, wires: 310, free: 310 }];
}
export const total = (rows, key) => rows.reduce((s, r) => s + r[key], 0);
/** Wilson’s 95% interval for a share k/n. */
export function wilson(k, n, z = 1.959964) { const p = k / n, d = 1 + (z * z) / n, m = (p + (z * z) / (2 * n)) / d, h = (z / d) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [Math.max(0, m - h), Math.min(1, m + h)]; }
/** Refusing the doubtful. rows: [gap between the two highest outputs, right?]. Result for each number refused, smallest gaps first. */
export function refusals(rows) { const s = [...rows].sort((a, b) => a[0] - b[0]), wrong = [s.filter((r) => !r[1]).length]; for (const r of s) wrong.push(wrong.at(-1) - (r[1] ? 0 : 1)); return { gaps: s.map((r) => r[0]), wrong, n: s.length, rate: (k) => (k >= s.length ? 0 : wrong[k] / (s.length - k)) }; }
/** Fewest refusals after which at most `goal` of the kept answers are wrong, and the gap that must be exceeded. */
export function threshold(R, goal) { for (let k = 0; k <= R.n; k++) if (R.rate(k) <= goal && (k === 0 || k === R.n || R.gaps[k] > R.gaps[k - 1])) return { k, gap: k ? R.gaps[k - 1] : -1 }; return { k: R.n, gap: R.gaps.at(-1) }; }
export const apply = (rows, gap) => { const kept = rows.filter((r) => r[0] > gap); return { refused: rows.length - kept.length, kept: kept.length, wrong: kept.filter((r) => !r[1]).length }; };

/* ── 8.8: Gabor functions and patches of 9 × 9 ── */
export const SIDE = 9, CELLS = 81;
/** A wave under a Gaussian window. x0, y0 from the middle of the patch, y upwards; turn: direction of the wave in radians; f: waves per pixel; sx along the wave, sy across it. */
export const gabor = ({ x0, y0, turn, f, phase, sx, sy }) => { const g = new Float64Array(CELLS), c = Math.cos(turn), s = Math.sin(turn); for (let i = 0; i < CELLS; i++) { const x = (i % 9) - 4 - x0, y = 4 - Math.floor(i / 9) - y0, u = x * c + y * s, w = -x * s + y * c; g[i] = Math.exp(-(u * u) / (2 * sx * sx) - (w * w) / (2 * sy * sy)) * Math.cos(2 * Math.PI * f * u + phase); } return g; };
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
/** Share of the energy of w that the Gabor function explains with its best strength (which is also returned). */
export function match(w, g) { const e = dot(w, w), h = dot(g, g), q = dot(w, g); return h < 1e-12 || e < 1e-12 ? { r2: 0, strength: 0 } : { r2: (q * q) / (e * h), strength: q / h }; }
/** Root-mean-square distance of the energy from its own centre, in pixels. An even patch has 3.65. */
export function radius(w) { let m = 0, x = 0, y = 0; for (let i = 0; i < CELLS; i++) { const q = w[i] * w[i]; m += q; x += q * (i % 9); y += q * Math.floor(i / 9); } if (!m) return 0; x /= m; y /= m; let s = 0; for (let i = 0; i < CELLS; i++) s += w[i] * w[i] * (((i % 9) - x) ** 2 + (Math.floor(i / 9) - y) ** 2); return Math.sqrt(s / m); }
const LOW = [-4, -4, -9, 0.03, 0.6, 0.6], HIGH = [4, 4, 9, 0.5, 8, 8];
/** For fixed window and wave the two best strengths (cosine and sine) follow from a 2 × 2 system; the rest is searched. */
function split(w, e, p, res) { const [x0, y0, turn, f, sx, sy] = p, c = Math.cos(turn), s = Math.sin(turn); let cc = 0, cs = 0, ss = 0, wc = 0, ws = 0; const C = split.C, S = split.S; for (let i = 0; i < CELLS; i++) { const x = (i % 9) - 4 - x0, y = 4 - Math.floor(i / 9) - y0, u = x * c + y * s, z = -x * s + y * c, g = Math.exp(-(u * u) / (2 * sx * sx) - (z * z) / (2 * sy * sy)), a = g * Math.cos(2 * Math.PI * f * u), b = g * Math.sin(2 * Math.PI * f * u); C[i] = a; S[i] = b; cc += a * a; cs += a * b; ss += b * b; wc += w[i] * a; ws += w[i] * b; } const r = 1e-4 * (cc + ss) + 1e-12, D = (cc + r) * (ss + r) - cs * cs, A = ((ss + r) * wc - cs * ws) / D, B = ((cc + r) * ws - cs * wc) / D; let q = 0; for (let i = 0; i < CELLS; i++) { const d = w[i] - A * C[i] - B * S[i]; if (res) res[i] = d; q += d * d; } return { left: q / e, A, B }; }
split.C = new Float64Array(CELLS); split.S = new Float64Array(CELLS);
/** The best Gabor function found from 24 starts (six directions, four wavelengths). A search, not a proof that nothing better exists. */
export function fitGabor(w, rounds = 28) {
  const e = dot(w, w) || 1, R = new Float64Array(CELLS), T = new Float64Array(CELLS), J = seq(6, () => new Float64Array(CELLS)); let best = null; let m = 0, mx = 0, my = 0; for (let i = 0; i < CELLS; i++) { const q = w[i] * w[i]; m += q; mx += q * ((i % 9) - 4); my += q * (4 - Math.floor(i / 9)); } mx = clamp(mx / (m || 1), -3, 3); my = clamp(my / (m || 1), -3, 3);
  for (let d = 0; d < 6; d++) for (const f of [0.07, 0.14, 0.24, 0.36]) {
    let p = [mx, my, (d * Math.PI) / 6, f, 2, 2], now = split(w, e, p, R), damp = 0.05;
    for (let it = 0; it < rounds; it++) { for (let k = 0; k < 6; k++) { const h = 1e-4, q = p.slice(); q[k] += h; split(w, e, q, T); for (let i = 0; i < CELLS; i++) J[k][i] = (T[i] - R[i]) / h; } const H = seq(6, (a) => seq(6, (b) => dot(J[a], J[b]))), g = seq(6, (a) => -dot(J[a], R)); let ok = false; for (let t = 0; t < 6 && !ok; t++) { const M = H.map((r, a) => r.map((x, b) => (a === b ? x * (1 + damp) + 1e-9 * e : x))), step = solve(M, g), q = p.map((x, k) => clamp(x + clamp(step[k], -1, 1), LOW[k], HIGH[k])), next = split(w, e, q, T); if (next.left < now.left) { const gain = now.left - next.left; p = q; now = next; R.set(T); damp = Math.max(1e-6, damp / 4); ok = true; if (gain < 1e-7) it = rounds; } else damp *= 5; } if (!ok) break; }
    if (!best || now.left < best.left) best = { ...now, p };
  }
  const [x0, y0, turn, f, sx, sy] = best.p, g = { x0, y0, turn, f, phase: Math.atan2(-best.B, best.A), sx, sy }; return { ...g, r2: match(w, gabor(g)).r2 };
}
function solve(M, b) { const n = b.length, A = M.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c] || 1e-30; for (let r = c + 1; r < n; r++) { const q = A[r][c] / d; if (q) for (let k = c; k <= n; k++) A[r][k] -= q * A[c][k]; } } const x = new Array(n); for (let r = n - 1; r >= 0; r--) { let s = A[r][n]; for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k]; x[r] = s / (A[r][r] || 1e-30); } return x; }
export const correlation = (a, b) => { const n = a.length; let ma = 0, mb = 0; for (let i = 0; i < n; i++) { ma += a[i] / n; mb += b[i] / n; } let s = 0, p = 0, q = 0; for (let i = 0; i < n; i++) { s += (a[i] - ma) * (b[i] - mb); p += (a[i] - ma) ** 2; q += (b[i] - mb) ** 2; } return s / Math.sqrt(p * q); };
export const median = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

/** A photograph (6-bit logarithms of brightness) with mean 0 and spread 1. */
export function level(q) { const n = q.length; let m = 0, s = 0; for (const x of q) m += x / n; for (const x of q) s += (x - m) ** 2 / n; s = Math.sqrt(s); return Float64Array.from(q, (x) => (x - m) / s); }
/** Same strength of every spatial wave, random phases. F: the site’s mathematics library (fast Fourier transform). */
export function scramble(a, N, seed, F) { const r = random(seed), rows = (f) => seq(N, (y) => seq(N, (x) => f(y * N + x))), re = rows((i) => a[i]), im = rows(() => 0), nr = rows(() => r.normal()), ni = rows(() => 0); F.fft2(re, im); F.fft2(nr, ni); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = Math.hypot(re[y][x], im[y][x]) / (Math.hypot(nr[y][x], ni[y][x]) || 1); re[y][x] = nr[y][x] * k; im[y][x] = ni[y][x] * k; } F.ifft2(re, im); return Float64Array.from(re.flat()); }
/** Learning machine for `k` independent components of patches of 9 × 9. */
export function learner(pictures, N, { k = 24, n = 4000, seed = 1 } = {}) {
  const r = random(seed), X = new Float64Array(n * CELLS); for (let i = 0; i < n; i++) { const a = pictures[Math.floor(r() * pictures.length)], y0 = Math.floor(r() * (N - 8)), x0 = Math.floor(r() * (N - 8)), o = i * CELLS; let m = 0; for (let j = 0; j < CELLS; j++) m += X[o + j] = a[(y0 + Math.floor(j / 9)) * N + x0 + (j % 9)]; m /= CELLS; for (let j = 0; j < CELLS; j++) X[o + j] -= m; }
  const C = new Float64Array(CELLS * CELLS); for (let i = 0; i < n; i++) { const o = i * CELLS; for (let a = 0; a < CELLS; a++) { const q = X[o + a] / n; for (let b = a; b < CELLS; b++) C[a * CELLS + b] += q * X[o + b]; } } for (let a = 0; a < CELLS; a++) for (let b = 0; b < a; b++) C[a * CELLS + b] = C[b * CELLS + a];
  // The k strongest directions: repeated multiplication, then a small exact eigenproblem.
  const K = k + 6, times = (V) => V.map((v) => { const o = new Float64Array(CELLS); for (let a = 0; a < CELLS; a++) { const q = v[a]; for (let b = 0; b < CELLS; b++) o[b] += q * C[a * CELLS + b]; } return o; }), straighten = (V) => { for (let i = 0; i < V.length; i++) { for (let j = 0; j < i; j++) { const q = dot(V[i], V[j]); for (let a = 0; a < CELLS; a++) V[i][a] -= q * V[j][a]; } const l = Math.sqrt(dot(V[i], V[i])); for (let a = 0; a < CELLS; a++) V[i][a] /= l; } return V; };
  let V = straighten(seq(K, () => Float64Array.from({ length: CELLS }, () => r.normal()))); for (let t = 0; t < 40; t++) V = straighten(times(V)); const CV = times(V), { values, vectors } = jacobi(seq(K, (a) => seq(K, (b) => dot(V[a], CV[b])))), P = seq(k, (j) => { const o = new Float64Array(CELLS); for (let a = 0; a < K; a++) for (let c = 0; c < CELLS; c++) o[c] += vectors[j][a] * V[a][c]; return o; });
  const Z = new Float64Array(n * k); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { let s = 0; const p = P[j], o = i * CELLS; for (let a = 0; a < CELLS; a++) s += X[o + a] * p[a]; Z[i * k + j] = s / Math.sqrt(values[j]); }
  const L = { k, n, Z, P, values, W: upright(seq(k, () => Float64Array.from({ length: k }, () => r.normal()))), round: 0, change: 1 }; measure(L); return L;
}
/** Symmetric straightening: W (W Wᵀ)^(−1/2). */
function upright(W) { const k = W.length, { values, vectors } = jacobi(seq(k, (a) => seq(k, (b) => dot(W[a], W[b])))), out = seq(k, () => new Float64Array(k)), pro = seq(k, (c) => { const o = new Float64Array(k); for (let a = 0; a < k; a++) for (let j = 0; j < k; j++) o[j] += vectors[c][a] * W[a][j]; return o; }); for (let c = 0; c < k; c++) { const q = 1 / Math.sqrt(values[c]); for (let a = 0; a < k; a++) for (let j = 0; j < k; j++) out[a][j] += q * vectors[c][a] * pro[c][j]; } return out; }
/** One pass: next directions, and the excess kurtosis of the outputs of the present ones. */
function measure(L) { const { k, n, Z, W } = L, N = seq(k, () => new Float64Array(k)), K = new Float64Array(k); for (let a = 0; a < k; a++) { const w = W[a], o = N[a]; let d = 0, q = 0; for (let i = 0, b = 0; i < n; i++, b += k) { let s = 0; for (let j = 0; j < k; j++) s += w[j] * Z[b + j]; const h = Math.tanh(s), s2 = s * s; d += 1 - h * h; q += s2 * s2; for (let j = 0; j < k; j++) o[j] += h * Z[b + j]; } for (let j = 0; j < k; j++) o[j] = o[j] / n - (d / n) * w[j]; K[a] = q / n - 3; } L.next = N; L.kurtosis = K; }
/** A round of learning (fast fixed-point rule with tanh, all directions together). */
export function learn(L) { const W = upright(L.next); let c = 0; for (let a = 0; a < L.k; a++) c = Math.max(c, Math.abs(Math.abs(dot(W[a], L.W[a])) - 1)); L.W = W; L.change = c; L.round++; measure(L); return L; }
/** The patches that the outputs stand for (columns of the mixing matrix), scaled to largest entry 1. */
export const functionsOf = (L) => L.W.map((w) => { const f = new Float64Array(CELLS); for (let j = 0; j < L.k; j++) { const q = w[j] * Math.sqrt(L.values[j]), p = L.P[j]; for (let c = 0; c < CELLS; c++) f[c] += q * p[c]; } let m = 0; for (const x of f) m = Math.max(m, Math.abs(x)); return f.map((x) => x / m); });
/** Eigenvalues of a symmetric matrix, largest first, by Jacobi’s rotations. vectors[j] is the j-th eigenvector. */
export function jacobi(M) { const n = M.length, A = M.map((r) => Float64Array.from(r)), V = seq(n, (i) => { const e = new Float64Array(n); e[i] = 1; return e; }); for (let s = 0; s < 30; s++) { let off = 0, all = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { all += A[i][j] ** 2; if (i !== j) off += A[i][j] ** 2; } if (off <= 1e-24 * all) break; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { const g = A[p][q]; if (!g) continue; const z = (A[q][q] - A[p][p]) / (2 * g), t = Math.sign(z || 1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + t * t), d = t * c; for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - d * b; A[k][q] = d * a + c * b; } const P = A[p], Q = A[q], E = V[p], F = V[q]; for (let k = 0; k < n; k++) { const a = P[k], b = Q[k]; P[k] = c * a - d * b; Q[k] = d * a + c * b; const x = E[k], y = F[k]; E[k] = c * x - d * y; F[k] = d * x + c * y; } } } const o = seq(n).sort((a, b) => A[b][b] - A[a][a]); return { values: o.map((i) => A[i][i]), vectors: o.map((i) => V[i]) }; }

/* ── 8.13: the books of the network of 2012 ── */
const CONV = [['conv 1', 96, 11, 3, 1], ['conv 2', 256, 5, 96, 2], ['conv 3', 384, 3, 256, 1], ['conv 4', 384, 3, 384, 2], ['conv 5', 256, 3, 384, 2]];
/** Free numbers, places and multiplications of each layer. pixels: side of the picture (227 gives 55 × 55 places); halves: layers 2, 4, 5 see only half of the maps before them; classes: number of answers; drop: a middle layer (3 or 4) left out, the next one then reads what is there. */
export function imageNetBooks({ pixels = 227, halves = true, classes = 1000, drop = 0 } = {}) {
  const rows = []; let side = Math.floor((pixels - 11) / 4) + 1, input = 3; CONV.forEach(([name, maps, k, , g], i) => { const out = drop === i + 1, groups = halves ? g : 1; if (!out) { const free = (maps * k * k * input) / groups + maps, places = side * side; rows.push({ name, maps, side, k, from: input / groups, free, mult: places * ((maps * k * k * input) / groups), units: maps * places, conv: true }); input = maps; } if (i === 0 || i === 1 || i === 4) side = Math.max(1, Math.floor((side - 3) / 2) + 1); });
  let n = input * side * side; for (const [name, m] of [['dense 6', 4096], ['dense 7', 4096], ['dense 8', classes]]) { rows.push({ name, maps: m, side: 1, from: n, free: (n + 1) * m, mult: n * m, units: m, conv: false }); n = m; } return rows;
}
/** Wrong answers when the shares of several networks are averaged. shares: per network one flat list over tests and answers. */
export function votes(shares, chosen, labels, answers = 10) { let wrong = 0; for (let i = 0; i < labels.length; i++) { let best = 0, top = -1; for (let a = 0; a < answers; a++) { let s = 0; for (const c of chosen) s += shares[c][i * answers + a]; if (s > top) { top = s; best = a; } } if (best !== labels[i]) wrong++; } return wrong; }
