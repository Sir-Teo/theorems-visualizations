// Models for DEEP 8.1 (convolution and cross-correlation), 8.2 (equivariance) and 8.3 (sparse and shared weights). Whole-number arithmetic wherever an equality is claimed.
export const seq = (n, f = (i) => i) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i));
export const mod = (a, n) => ((a % n) + n) % n;
/** Small seeded generator (mulberry32) with normal numbers. */
export function random(seed) { let a = seed >>> 0; const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); return r; }

/* ── 8.1 ── */
/** Convolution (x*w)(t) = Σ x(a) w(t−a) for lists that start at 0. Returns the first index and the values. */
export const convolve = (x, w) => ({ from: 0, values: seq(x.length + w.length - 1, (t) => x.reduce((s, q, a) => s + q * (w[t - a] ?? 0), 0)) });
/** Cross-correlation (w⋆x)(t) = Σ x(t+a) w(a): w slides over x unflipped. */
export const correlate = (x, w) => ({ from: 1 - w.length, values: seq(x.length + w.length - 1, (i) => w.reduce((s, q, a) => s + q * (x[i + 1 - w.length + a] ?? 0), 0)) });
export const halfTurn = (K) => [...K].reverse(); // of a square kernel stored row by row
/** Slides a k×k kernel over a W×H grid (row by row), whole windows only. flip = true gives convolution. */
export function slide(I, W, H, K, k, flip = false) {
  const w = flip ? halfTurn(K) : K, A = W - k + 1, B = H - k + 1, out = new Int32Array(A * B), on = []; for (let i = 0; i < k * k; i++) if (w[i]) on.push([Math.floor(i / k) * W + (i % k), w[i]]);
  for (let y = 0; y < B; y++) for (let x = 0; x < A; x++) { let s = 0; const o = y * W + x; for (let q = 0; q < on.length; q++) s += I[o + on[q][0]] * on[q][1]; out[y * A + x] = s; }
  return out;
}
const glyph = (s) => s.split('/').flatMap((r) => [...r].map((c) => (c === '#' ? 1 : 0)));
export const LETTERS = { F: glyph('#####/#..../####./#..../#....'), T: glyph('#####/..#../..#../..#../..#..'), S: glyph('.####/#..../.###./....#/####.') };
const mirror = (g) => seq(25, (i) => g[Math.floor(i / 5) * 5 + 4 - (i % 5)]), upside = (g) => seq(25, (i) => g[(4 - Math.floor(i / 5)) * 5 + (i % 5)]);
export const PAGE = 19, SPOTS = [[2, 2], [12, 2], [2, 12], [12, 12]], COPIES = ['as written', 'mirror image', 'upside down', 'half turn'];
/** The page: one letter four times. The kernel is +1 where the letter has ink and −1 where it has none. */
export function letterPage(name) { const g = LETTERS[name], list = [g, mirror(g), upside(g), halfTurn(g)], page = new Uint8Array(PAGE * PAGE); SPOTS.forEach(([c, r], i) => list[i].forEach((q, j) => { page[(r + Math.floor(j / 5)) * PAGE + c + (j % 5)] = q; })); return { page, kernel: g.map((q) => (q ? 1 : -1)), ink: g.reduce((a, b) => a + b, 0) }; }
/** Compares the two operations over a whole picture. */
export function compare(a, b) { let same = 0, neg = 0, most = 0; for (let i = 0; i < a.length; i++) { if (a[i] === b[i]) same++; if (a[i] === -b[i]) neg++; most = Math.max(most, Math.abs(a[i] - b[i])); } return { same, neg, most, n: a.length }; }
/** The value that a share q of the absolute values does not exceed. */
export function spread(a, b, q = 0.98) { const all = new Float64Array(a.length + b.length); a.forEach((x, i) => { all[i] = Math.abs(x); }); b.forEach((x, i) => { all[a.length + i] = Math.abs(x); }); all.sort(); return all[Math.floor(q * (all.length - 1))] || all[all.length - 1] || 1; }
export const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

/* ── 8.2 ── */
export const RING = 16, KERNEL = [1, 2, -1, 0, 3, -2, 1, -1, -1], SHARED_BIAS = -1;
/** Moves a picture (side n) by (dx, dy) with wrap-around: what leaves on one side comes in on the other. */
export const move = (p, dx, dy, n = RING) => { const out = new Float64Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) out[mod(y + dy, n) * n + mod(x + dx, n)] = p[y * n + x]; return out; };
/** 3×3 filter (cross-correlation) at every pixel, with wrap-around or with zeros outside. */
export function filter(p, { zero = false, n = RING } = {}) { const out = new Float64Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = x + i - 1, b = y + j - 1; if (zero && (a < 0 || b < 0 || a >= n || b >= n)) continue; s += KERNEL[3 * j + i] * p[mod(b, n) * n + mod(a, n)]; } out[y * n + x] = s; } return out; }
const own = (() => { const r = random(5); return Float64Array.from({ length: RING * RING }, () => Math.floor(r() * 5) - 2); })();
let W; const dense = () => (W ??= (() => { const r = random(11), s = Math.sqrt(KERNEL.reduce((a, b) => a + b * b, 0)) / RING; return Float64Array.from({ length: RING ** 4 }, () => r.normal() * s); })());
export const LAYERS = {
  wrap: (p) => filter(p),
  relu: (p) => filter(p).map((x) => Math.max(0, x + SHARED_BIAS)),
  own: (p) => filter(p).map((x, i) => x + own[i]),
  zero: (p) => filter(p, { zero: true }),
  stride: (p) => { const f = filter(p), h = RING / 2; return Float64Array.from({ length: h * h }, (_, i) => f[2 * Math.floor(i / h) * RING + 2 * (i % h)]); },
  dense: (p) => { const w = dense(), n = RING * RING, out = new Float64Array(n); for (let a = 0; a < n; a++) if (p[a]) for (let i = 0; i < n; i++) out[i] += w[i * n + a] * p[a]; return out; },
};
export const size = (a) => Math.sqrt(a.reduce((s, x) => s + x * x, 0));
export const gap = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s); };
/** Filter-then-shift against shift-then-filter. With stride 2 the output has half the side: the best of all its 64 shifts is taken. */
export function commute(layer, p, dx, dy) {
  const f = LAYERS[layer], fx = f(p), Tx = move(p, dx, dy), fTx = f(Tx), norm = size(fx); let Tfx, by = [dx, dy];
  if (layer === 'stride') { const h = RING / 2; let least = Infinity; const order = seq(h * h, (i) => [i % h, Math.floor(i / h)]), first = [mod(Math.floor(dx / 2), h), mod(Math.floor(dy / 2), h)]; for (const [a, b] of [first, ...order]) { const c = move(fx, a, b, h), g = gap(c, fTx); if (g < least) { least = g; Tfx = c; by = [a, b]; } } } else Tfx = move(fx, dx, dy);
  return { fx, Tx, fTx, Tfx, by, norm, miss: gap(Tfx, fTx), moved: gap(fx, fTx), diff: Tfx.map((q, i) => fTx[i] - q) };
}
export const F_PICTURE = (() => { const p = new Uint8Array(RING * RING); LETTERS.F.forEach((q, i) => { p[(5 + Math.floor(i / 5)) * RING + 4 + (i % 5)] = q; }); return p; })();

/** Matrices on a ring of n places, stored row by row. T A T⁻¹ has the entry (i, j) of A at (i+1, j+1). */
export const circulant = (w) => { const n = w.length; return seq(n * n, (k) => w[mod(Math.floor(k / n) - (k % n), n)]); };
export const slid = (A, n) => seq(n * n, (k) => A[mod(Math.floor(k / n) - 1, n) * n + mod((k % n) - 1, n)]);
export const averaged = (A, n) => circulant(seq(n, (d) => seq(n, (j) => A[mod(j + d, n) * n + j]).reduce((a, b) => a + b, 0) / n));
export const apply = (A, x) => { const n = x.length; return seq(n, (i) => x.reduce((s, q, j) => s + A[i * n + j] * q, 0)); };

/** Three machines on a ring of 12 places. */
export const MACHINES = {
  conv: (x) => x.map((q, t) => q + 2 * x[mod(t - 1, x.length)] - x[mod(t - 2, x.length)]),
  place: (x) => x.map((q, t) => (t < x.length / 2 ? 1 : 2) * (q + 2 * x[mod(t - 1, x.length)] - x[mod(t - 2, x.length)])),
  most: (x) => x.map((q, t) => Math.max(q, x[mod(t - 1, x.length)], x[mod(t - 2, x.length)])),
};
export const impulse = (n, a) => seq(n, (t) => (t === a ? 1 : 0));
export const turn = (x, a) => x.map((_, t) => x[mod(t - a, x.length)]);
/** Builds the output from impulses: once with each place's own response, once with the single response at place 0, moved along. */
export function rebuild(name, x) { const f = MACHINES[name], n = x.length, h = f(impulse(n, 0)), add = (g) => seq(n, (t) => x.reduce((s, q, a) => s + q * g(a)[t], 0)), each = seq(n, (a) => f(impulse(n, a))), one = seq(n, (a) => turn(h, a)); return { out: f(x), h, each, one, own: add((a) => each[a]), moved: add((a) => one[a]) }; }

/* ── 8.3 ── */
/** The weight matrix between two maps of 36 places: a line, or a 6×6 picture. Returns for each entry its weight class (−1: no connection) and the two counts. */
export function wiring({ flat = true, near = true, share = true, wrap = false }) {
  const n = 36, side = 6, names = new Map(), cls = new Int32Array(n * n).fill(-1); let mult = 0;
  const step = (d, m) => { if (!wrap) return d; const q = mod(d, m); return q > m / 2 ? q - m : q; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const d = flat ? [step((j % side) - (i % side), side), step(Math.floor(j / side) - Math.floor(i / side), side)] : [step(j - i, n), 0];
    if (near && Math.max(Math.abs(d[0]), Math.abs(d[1])) > 1) continue;
    const key = share ? d.join() : `${i}|${j}`; if (!names.has(key)) names.set(key, names.size); cls[i * n + j] = names.get(key); mult++;
  }
  return { cls, mult, free: names.size };
}
/** Values for the classes, spread over [−1, 1] without small ones. */
export const weightOf = (c) => { const u = mod(0.31 + c * 0.6180339887, 1); return u < 0.5 ? -1 + 1.5 * u : 0.25 + 1.5 * (u - 0.5); };
/** Counts for an N×N picture with cin channels to an N×N map with cout channels, kernel k×k (odd, k ≤ N), zeros outside, no biases. */
export function counts(N, k, cin = 1, cout = 1) { const r = (k - 1) / 2, c = cin * cout, local = (N * k - r * (r + 1)) ** 2 * c, dense = N ** 4 * c; return { dense, local, shared: k * k * c, ten: 10 * N * N * cin, work: { dense, local, shared: local, ten: 10 * N * N * cin } }; }

/** Learning a linear layer from pictures of 8×8 independent normal pixels. The task: a 3×3 kernel whose strength may change from column to column. */
export const SIDE8 = 8, CELLS = 64, TAPS = [-1, 0, 1, -2, 0, 2, -1, 0, 1], EXAMPLES = [1, 2, 4, 6, 8, 9, 12, 16, 24, 32, 48, 64, 80, 96, 128, 192, 256];
const NEAR = seq(CELLS, (p) => { const x = p % 8, y = Math.floor(p / 8), out = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (x + i >= 0 && x + i < 8 && y + j >= 0 && y + j < 8) out.push([(y + j) * 8 + x + i, (j + 1) * 3 + i + 1]); return out; });
export const taskMatrix = (vary) => { const W = new Float64Array(CELLS * CELLS); NEAR.forEach((list, p) => list.forEach(([q, a]) => { W[p * CELLS + q] = TAPS[a] * (1 + vary * ((2 * (p % 8)) / 7 - 1)); })); return W; };
/** Solves the symmetric positive definite system G Z = B (B with c columns) in place by Cholesky; G is n×n. */
export function solve(G, B, n, c) {
  for (let j = 0; j < n; j++) { let d = G[j * n + j]; for (let k = 0; k < j; k++) d -= G[j * n + k] ** 2; d = Math.sqrt(Math.max(d, 1e-300)); G[j * n + j] = d; for (let i = j + 1; i < n; i++) { let s = G[i * n + j]; for (let k = 0; k < j; k++) s -= G[i * n + k] * G[j * n + k]; G[i * n + j] = s / d; } }
  for (let i = 0; i < n; i++) { for (let k = 0; k < i; k++) { const g = G[i * n + k]; for (let q = 0; q < c; q++) B[i * c + q] -= g * B[k * c + q]; } for (let q = 0; q < c; q++) B[i * c + q] /= G[i * n + i]; }
  for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) { const g = G[k * n + i]; for (let q = 0; q < c; q++) B[i * c + q] -= g * B[k * c + q]; } for (let q = 0; q < c; q++) B[i * c + q] /= G[i * n + i]; }
  return B;
}
/** Least squares with the given columns of X (m rows) for c right-hand sides; if there are at least as many unknowns as equations, the shortest solution. */
function fit(X, m, cols, G, c, right, answers) {
  const p = cols.length;
  if (m > p) { const g = new Float64Array(p * p), b = new Float64Array(p * c); for (let i = 0; i < p; i++) { for (let j = 0; j < p; j++) g[i * p + j] = G[cols[i] * CELLS + cols[j]]; for (let q = 0; q < c; q++) b[i * c + q] = right(cols[i], q); } return solve(g, b, p, c); }
  const g = new Float64Array(m * m), b = new Float64Array(m * c); for (let i = 0; i < m; i++) { for (let j = 0; j <= i; j++) { let s = 0; for (let k = 0; k < p; k++) s += X[i * CELLS + cols[k]] * X[j * CELLS + cols[k]]; g[i * m + j] = g[j * m + i] = s; } for (let q = 0; q < c; q++) b[i * c + q] = answers(i, q); }
  solve(g, b, m, c); const w = new Float64Array(p * c); for (let k = 0; k < p; k++) for (let i = 0; i < m; i++) { const x = X[i * CELLS + cols[k]]; for (let q = 0; q < c; q++) w[k * c + q] += x * b[i * c + q]; } return w;
}
const ALL = seq(CELLS), EVEN = taskMatrix(0), TILT = taskMatrix(1).map((x, i) => x - EVEN[i]), NETS = ['dense', 'local', 'shared'];
/** One set of examples, fitted for every m of EXAMPLES. The least-squares weights are linear in the answers, so three fits are stored (even task, tilt of the task, noise) and `score` mixes them at once for any slider position. */
export function lessons(seed) {
  const top = EXAMPLES.at(-1), r = random(seed * 7919 + 13), X = new Float64Array(top * CELLS), C = 3 * CELLS, Y = new Float64Array(top * C), G = new Float64Array(CELLS * CELLS), R = new Float64Array(CELLS * C);
  for (let i = 0; i < X.length; i++) X[i] = r.normal(); for (let e = 0; e < top; e++) for (let p = 0; p < CELLS; p++) { let s = 0, t = 0; for (const [q] of NEAR[p]) { s += EVEN[p * CELLS + q] * X[e * CELLS + q]; t += TILT[p * CELLS + q] * X[e * CELLS + q]; } Y[e * C + p] = s; Y[e * C + CELLS + p] = t; Y[e * C + 2 * CELLS + p] = r.normal(); }
  let e = 0; return EXAMPLES.map((m) => {
    for (; e < m; e++) for (let i = 0; i < CELLS; i++) { const x = X[e * CELLS + i]; for (let j = 0; j < CELLS; j++) G[i * CELLS + j] += x * X[e * CELLS + j]; for (let j = 0; j < C; j++) R[i * C + j] += x * Y[e * C + j]; }
    const W = Object.fromEntries(NETS.map((n) => [n, seq(3, () => new Float32Array(CELLS * CELLS))]));
    const d = fit(X, m, ALL, G, C, (k, q) => R[k * C + q], (i, q) => Y[i * C + q]); for (let k = 0; k < CELLS; k++) for (let q = 0; q < C; q++) W.dense[Math.floor(q / CELLS)][(q % CELLS) * CELLS + k] = d[k * C + q];
    for (let p = 0; p < CELLS; p++) { const cols = NEAR[p].map((q) => q[0]), w = fit(X, m, cols, G, 3, (k, q) => R[k * C + q * CELLS + p], (i, q) => Y[i * C + q * CELLS + p]); cols.forEach((q, k) => { for (let z = 0; z < 3; z++) W.local[z][p * CELLS + q] = w[k * 3 + z]; }); }
    const g = new Float64Array(81), b = new Float64Array(27); NEAR.forEach((near, p) => { for (const [q, a] of near) { for (const [s, c] of near) g[a * 9 + c] += G[q * CELLS + s]; for (let z = 0; z < 3; z++) b[a * 3 + z] += R[q * C + z * CELLS + p]; } }); solve(g, b, 9, 3); NEAR.forEach((near, p) => near.forEach(([q, a]) => { for (let z = 0; z < 3; z++) W.shared[z][p * CELLS + q] = b[a * 3 + z]; }));
    const quad = {}; for (const n of NETS) { const [A, B, N] = W[n]; let aa = 0, ab = 0, bb = 0, an = 0, bn = 0, nn = 0; for (let i = 0; i < CELLS * CELLS; i++) { const x = A[i] - EVEN[i], y = B[i] - TILT[i], z = N[i]; aa += x * x; ab += x * y; bb += y * y; an += x * z; bn += y * z; nn += z * z; } quad[n] = [aa, ab, bb, an, bn, nn]; }
    return { m, W, quad };
  });
}
const normOf = (vary) => { let s = 0; for (let i = 0; i < EVEN.length; i++) s += (EVEN[i] + vary * TILT[i]) ** 2; return s; };
/** Error expected on a new picture, as a share of the mean square of the right answer: ‖W − W*‖²/‖W*‖². vary: tilt of the task, 0 to 1. noise: standard deviation of the errors in the given answers, as a share of the root-mean-square right answer. */
export function score(table, vary, noise) { const norm = normOf(vary), sd = noise * Math.sqrt(norm / CELLS); return table.map((t) => ({ m: t.m, ...Object.fromEntries(NETS.map((n) => { const [aa, ab, bb, an, bn, nn] = t.quad[n]; return [n, Math.max(0, aa + 2 * vary * ab + vary * vary * bb + 2 * sd * (an + vary * bn) + sd * sd * nn) / norm]; })) })); }
export function weights(row, net, vary, noise) { const sd = noise * Math.sqrt(normOf(vary) / CELLS), [A, B, N] = row.W[net]; return Float32Array.from(A, (x, i) => x + vary * B[i] + sd * N[i]); }
/** Mean of that error over many sets of examples, for the dense and the local layer (normal pixels, least squares, m at least two more than the unknowns of an output). */
export const meanError = (net, m, noise) => { let s = 0; for (const near of NEAR) { const p = net === 'dense' ? CELLS : near.length; if (m < p + 2) return NaN; s += p / (m - p - 1); } return (noise * noise * s) / CELLS; };
/** The least error any shared 3×3 kernel can have on the task. */
export function sharedFloor(vary) { const s = new Float64Array(9), n = new Float64Array(9), T = taskMatrix(vary); NEAR.forEach((near, p) => near.forEach(([q, a]) => { s[a] += T[p * CELLS + q]; n[a]++; })); let e = 0; NEAR.forEach((near, p) => near.forEach(([q, a]) => { e += (T[p * CELLS + q] - s[a] / n[a]) ** 2; })); return e / normOf(vary); }
