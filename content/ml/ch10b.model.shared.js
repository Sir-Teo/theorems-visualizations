// Models for UML 10.2, 10.2a, 10.3 and 10.3a: boosted stumps, votes of stumps on a line, bounds on the VC dimension, rectangle features and a small detector.

/** Seeded uniform numbers in [0, 1) (mulberry32). */
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function shuffled(n, seed) { const r = random(seed), p = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; }

/* ── 10.2: AdaBoost with stumps ── */
/** A stump is { j, theta, b }: it answers b where feature j is at most theta, and −b elsewhere. */
export const stump = (h, x) => (x[h.j] <= h.theta ? h.b : -h.b);
/** Every feature sorted once; `cut[k]` says whether a threshold may stand just before sorted place k (never inside a group of equal values). */
export function presort(X, features) {
  const m = X.length; return features.map((j) => { const v = Float64Array.from(X, (x) => x[j]), order = Int32Array.from({ length: m }, (_, i) => i).sort((a, b) => v[a] - v[b] || a - b), s = Float64Array.from(order, (i) => v[i]), cut = new Uint8Array(m), theta = new Float64Array(m); for (let k = 0; k < m; k++) { cut[k] = k === 0 || s[k] !== s[k - 1] ? 1 : 0; theta[k] = k === 0 ? -Infinity : (s[k] + s[k - 1]) / 2; } return { j, order, cut, theta }; });
}
/** The stump of least weighted error. Ties within 1e−13 keep the first one found: features in order, thresholds from the left, b = +1 before −1. */
export function bestStump(S, y, D) {
  const m = y.length; let total = 0, plus = 0; for (let i = 0; i < m; i++) { total += D[i]; if (y[i] > 0) plus += D[i]; } let best = { eps: 9 };
  for (const { j, order, cut, theta } of S) {
    let e = plus, lo = 9, lk = 0, hi = -9, hk = 0; for (let k = 0; k < m; k++) { if (cut[k]) { if (e < lo) { lo = e; lk = k; } if (e > hi) { hi = e; hk = k; } } const i = order[k]; e -= y[i] * D[i]; }
    if (lo < best.eps - 1e-13) best = { eps: lo, j, theta: theta[lk], b: 1 }; if (total - hi < best.eps - 1e-13) best = { eps: total - hi, j, theta: theta[hk], b: -1 };
  } return best;
}
/** A stump drawn by lot, turned round if it is wrong more often than right: a weak learner that does not search. A draw no better than chance (such as the last stump once more) is thrown away and repeated. */
function luckyStump(S, X, y, D, r) { for (;;) { const { j, order, cut, theta } = S[Math.floor(r() * S.length)]; let k; do k = Math.floor(r() * order.length); while (!cut[k]); const h = { j, theta: theta[k], b: 1 }; let e = 0; for (let i = 0; i < y.length; i++) if (stump(h, X[i]) !== y[i]) e += D[i]; if (Math.abs(e - 0.5) > 1e-11) return e > 0.5 ? { ...h, b: -1, eps: 1 - e } : { ...h, eps: e }; } }
/** AdaBoost in the book's form. Row t (from 1): the stump, eps, w, wrong training examples, Z = mean exp(−y f), and wrong test examples if a test set is given. */
export function boost(X, y, T, { features = X[0].map((_, j) => j), learner = 'best', seed = 1, test } = {}) {
  const m = y.length, S = presort(X, features), cols = (Z) => X[0].map((_, j) => Float64Array.from(Z, (x) => x[j])), C = cols(X), G = test ? cols(test.X) : null, D = new Float64Array(m).fill(1 / m), f = new Float64Array(m), g = test ? new Float64Array(test.y.length) : null, r = random(seed), rows = [{ t: 0, wrong: m, Z: 1 }]; let end = 'rounds';
  for (let t = 1; t <= T; t++) {
    const h = learner === 'lot' ? luckyStump(S, X, y, D, r) : bestStump(S, y, D), { theta, b } = h;
    if (h.eps <= 1e-15) { end = 'perfect'; break; } if (h.eps >= 0.5 - 1e-12) { end = 'stuck'; break; }
    const w = 0.5 * Math.log(1 / h.eps - 1), c = C[h.j], up = Math.exp(w), down = 1 / up; let sum = 0, wrong = 0, Z = 0;
    for (let i = 0; i < m; i++) { const p = c[i] <= theta ? b : -b; f[i] += w * p; D[i] *= p === y[i] ? down : up; sum += D[i]; const z = y[i] * f[i]; if (z <= 0) wrong++; Z += Math.exp(-z); } for (let i = 0; i < m; i++) D[i] /= sum;
    const row = { t, ...h, w, wrong, Z: Z / m }; if (test) { const q = G[h.j]; let bad = 0; for (let i = 0; i < g.length; i++) { g[i] += w * (q[i] <= theta ? b : -b); if (test.y[i] * g[i] <= 0) bad++; } row.test = bad; } rows.push(row);
  } return { rows, end };
}
/** Per round: product of 2√(ε(1−ε)), the bound with all edges, and the smallest edge so far. */
export function promises(rows) { let product = 1, sum = 0, least = Infinity; return rows.map((q) => { if (q.t) { const g = 0.5 - q.eps; product *= 2 * Math.sqrt(q.eps * (1 - q.eps)); sum += g * g; least = Math.min(least, g); } return { t: q.t, product, all: Math.exp(-2 * sum), least: q.t ? least : null, uniform: q.t ? Math.exp(-2 * least * least * q.t) : 1 }; }); }
/** First whole number of rounds with exp(−2γ²T) < 1/m. */
export const roundsNeeded = (gamma, m) => { let T = Math.max(1, Math.floor(Math.log(m) / (2 * gamma * gamma))); while (Math.exp(-2 * gamma * gamma * T) >= 1 / m) T++; return T; };
/** Margins y f(x) / Σ|w| of the first t rounds, sorted upwards. */
export function margins(rows, X, y, t) { const f = new Float64Array(y.length); let a = 0; for (let k = 1; k <= t; k++) { const q = rows[k]; a += Math.abs(q.w); for (let i = 0; i < f.length; i++) f[i] += q.w * stump(q, X[i]); } return f.map((v, i) => (y[i] * v) / a).sort(); }
/** A split into training and test rows; each training label is turned over with chance `noise`. */
export function split(X, y, seed, noise = 0, held = 457) { const p = shuffled(y.length, seed), r = random(seed + 7777), te = p.slice(0, held), tr = p.slice(held), take = (I) => ({ X: I.map((i) => X[i]), y: I.map((i) => y[i]) }), train = take(tr); let flipped = 0; train.y = train.y.map((q) => { if (r() < noise) { flipped++; return -q; } return q; }); return { train, test: take(te), flipped }; }

/* ── 10.2a: votes of stumps on a line. A vote here is { at, w }: w·sign(x − at), with at = −∞ for the constant +1. ── */
export const total = (votes, x) => votes.reduce((s, q) => s + q.w * (x > q.at ? 1 : -1), 0);
/** Places i such that labels i and i + 1 differ. */
export const changes = (labels) => labels.slice(1).flatMap((q, i) => (q !== labels[i] ? [i] : []));
export const reachable = (c, T) => c <= T - 1 || (c === T && T % 2 === 1);
/** A vote of at most T stumps that gives these labels to the points 1, 2, …, m, or null. All totals come out as exactly ±1. */
export function buildVotes(labels, T) { const c = changes(labels); if (!reachable(c.length, T)) return null; const s = labels[0], votes = c.map((i, k) => ({ at: i + 1.5, w: (k % 2 ? 1 : -1) * s })); if (c.length % 2 === 0) votes.unshift({ at: -Infinity, w: s }); return votes; }
/** Labels with an allowed number of changes that differ from the wish in as few points as possible. */
export function nearestLabels(labels, T) {
  const most = T % 2 ? T : T - 1, m = labels.length, C = Math.min(most, m - 1), cost = Array.from({ length: m }, () => Array.from({ length: C + 1 }, () => [1e9, 1e9])), from = cost.map((r) => r.map(() => [0, 0]));
  [0, 1].forEach((k) => { cost[0][0][k] = labels[0] === 2 * k - 1 ? 0 : 1; }); for (let i = 1; i < m; i++) for (let c = 0; c <= C; c++) for (let k = 0; k < 2; k++) { const stay = cost[i - 1][c][k], turn = c ? cost[i - 1][c - 1][1 - k] : 1e9, miss = labels[i] === 2 * k - 1 ? 0 : 1; cost[i][c][k] = Math.min(stay, turn) + miss; from[i][c][k] = turn < stay ? 1 : 0; }
  let b = [0, 0]; for (let c = 0; c <= C; c++) for (let k = 0; k < 2; k++) if (cost[m - 1][c][k] < cost[m - 1][b[0]][b[1]]) b = [c, k]; let [c, k] = b; const out = Array(m); for (let i = m - 1; i >= 0; i--) { out[i] = 2 * k - 1; if (i && from[i][c][k]) { c--; k = 1 - k; } } return { labels: out, wrong: cost[m - 1][b[0]][b[1]] };
}
/** Weights of the book's equation (10.5), as printed (w₁ = 0.5) or with the sign that depends on T. The cuts are 1, 2, …, T − 1 and the target is (−1)^t on piece t. */
export const recipe = (T, repaired) => Array.from({ length: T }, (_, i) => ({ at: i ? i : -Infinity, w: i ? (i % 2 ? 1 : -1) : 0.5 * (repaired && T % 2 ? -1 : 1) }));
export const choose = (n, k) => { if (k < 0 || k > n) return 0; let x = 1; for (let j = 1; j <= Math.min(k, n - k); j++) x = (x * (n - j + 1)) / j; return Math.round(x); };
/** Labellings of m points in a row by votes of T stumps, no vote being 0. */
export const labellings = (m, T) => { let s = 0; for (let k = 0; k < m; k++) if (reachable(k, T)) s += choose(m - 1, k); return 2 * s; };
export const vcLine = (T) => (T % 2 ? T + 1 : T);

/* ── 10.3: bounds ── */
export const lemmaBound = (d, T) => { const a = T * (d + 1); return a * (3 * Math.log(a) + 2); };
export const bound1997 = (d, T) => 2 * (d + 1) * (T + 1) * Math.log2(Math.E * (T + 1));
/** log₂ of (em/d)^{dT}(em/T)^T, for m ≥ max(d, T), and of m^{(d+1)T}. */
export const productLog2 = (m, d, T) => d * T * Math.log2((Math.E * m) / d) + T * Math.log2((Math.E * m) / T);
export const powerLog2 = (m, d, T) => (d + 1) * T * Math.log2(m);
/** log₂ of (e/d)^{dT}(e/T)^T: the first step m^{(d+1)T} ≥ … holds exactly when this is at most 0, whatever m is. */
export const stepLog2 = (d, T) => d * T * Math.log2(Math.E / d) + T * Math.log2(Math.E / T);
/** Largest whole m with m ≤ bound(m), where bound is a log₂ count that grows more slowly than m in the end. */
export function largest(bound, start) { let hi = Math.max(4, start); while (bound(hi) >= hi) hi *= 2; let lo = hi / 2; if (bound(lo) < lo) { lo = start; if (bound(lo) < lo) return null; } hi = Math.ceil(hi); lo = Math.floor(lo); while (hi - lo > 1) { const c = (lo + hi) >> 1; if (bound(c) >= c) lo = c; else hi = c; } return lo; }
/** log₂ of the number of labellings on a line, safe for large m and T. */
export function lineLog2(m, T) { const most = T % 2 ? T : T - 1; if (most >= m - 1) return m; let term = 1, sum = 1, shift = 0; for (let k = 1; k <= most; k++) { term *= (m - k) / k; sum += term; if (sum > 1e200) { sum /= 1e200; term /= 1e200; shift += 200 * Math.log2(10); } } return Math.log2(sum) + shift + 1; }

/* ── 10.3a: rectangle features ── */
export const SIDE = 24;
/** Integral image with a border of zeros: entry (r, c) is the sum of the pixels above row r and left of column c. */
export function integral(P, W, H, square = false) { const I = new Float64Array((W + 1) * (H + 1)); for (let r = 0; r < H; r++) { let row = 0; for (let c = 0; c < W; c++) { const p = P[r * W + c]; row += square ? p * p : p; I[(r + 1) * (W + 1) + c + 1] = I[r * (W + 1) + c + 1] + row; } } return I; }
export const area = (I, W, r, c, h, w) => I[(r + h) * (W + 1) + c + w] - I[r * (W + 1) + c + w] - I[(r + h) * (W + 1) + c] + I[r * (W + 1) + c];
/** The five patterns: parts [row, column, sign] in units of one part. `k` is the weight that makes a flat picture give 0. */
export const MASKS = {
  updown: { name: 'two, one above the other', rows: 2, cols: 1, parts: [[0, 0, -1], [1, 0, 1]] },
  side: { name: 'two, side by side', rows: 1, cols: 2, parts: [[0, 0, -1], [0, 1, 1]] },
  three: { name: 'three in a row', rows: 1, cols: 3, parts: [[0, 0, -1], [0, 1, 2], [0, 2, -1]] },
  tower: { name: 'three in a column', rows: 3, cols: 1, parts: [[0, 0, -1], [1, 0, 2], [2, 0, -1]] },
  four: { name: 'four, crosswise', rows: 2, cols: 2, parts: [[0, 0, -1], [0, 1, 1], [1, 0, 1], [1, 1, -1]] },
};
/** Value of a mask whose parts are h × w pixels, with its top left corner at (r, c). With `once`, the middle of three counts once, not twice. */
export function maskValue(I, W, kind, r, c, h, w, once = false) { const P = MASKS[kind].parts; let s = 0; for (let q = 0; q < P.length; q++) { const p = P[q]; s += (once ? Math.sign(p[2]) : p[2]) * area(I, W, r + p[0] * h, c + p[1] * w, h, w); } return s; }
/** The corners that must be looked up, each once, with the total factor it carries. */
export function lookups(kind, r, c, h, w, once = false) { const M = new Map(), add = (y, x, k) => { const key = `${y},${x}`; M.set(key, (M.get(key) ?? 0) + k); }; for (const [i, j, k] of MASKS[kind].parts) { const y = r + i * h, x = c + j * w, q = once ? Math.sign(k) : k; add(y, x, q); add(y, x + w, -q); add(y + h, x, -q); add(y + h, x + w, q); } return [...M].map(([key, k]) => { const [y, x] = key.split(',').map(Number); return { r: y, c: x, k }; }); }
export function maskCount(kind, side = SIDE) { const { rows, cols } = MASKS[kind]; let n = 0; for (let h = 1; h * rows <= side; h++) for (let w = 1; w * cols <= side; w++) n += (side - h * rows + 1) * (side - w * cols + 1); return n; }
/** Calls f(kind, r, c, h, w) for every mask that fits into the window. */
export function eachMask(f, side = SIDE) { for (const kind of Object.keys(MASKS)) { const { rows, cols } = MASKS[kind]; for (let h = 1; h * rows <= side; h++) for (let w = 1; w * cols <= side; w++) for (let r = 0; r + h * rows <= side; r++) for (let c = 0; c + w * cols <= side; c++) f(kind, r, c, h, w); } }

/** Paints a schematic face of the given size on a grey picture. Shades, place and light vary with r. */
export function paintFace(P, W, H, top, left, size, r) {
  const skin = 95 + 110 * r(), dark = skin * (0.35 + 0.3 * r()), hair = 25 + 150 * r(), cx = left + size * (0.48 + 0.04 * r()), cy = top + size * (0.5 + 0.03 * r()), ax = size * (0.36 + 0.06 * r()), ay = size * (0.46 + 0.05 * r()), gap = size * (0.165 + 0.03 * r()), eye = cy - size * (0.12 + 0.03 * r()), slope = 0.5 * (r() - 0.5), mouth = cy + size * (0.24 + 0.04 * r()), wide = size * (0.1 + 0.08 * r()), brow = skin * (0.55 + 0.3 * r()), hairline = 0.62 + 0.14 * r();
  for (let y = Math.max(0, Math.floor(top)); y < Math.min(H, top + size); y++) for (let x = Math.max(0, Math.floor(left)); x < Math.min(W, left + size); x++) {
    const u = (x + 0.5 - cx) / ax, q = (y + 0.5 - cy) / ay; if (u * u + q * q > 1) continue; const X = Math.abs(x + 0.5 - cx), Y = y + 0.5; let g = skin * (1 + slope * u * 0.5);
    if (-q > hairline) g = hair; else if (Math.abs(X - gap) < size * 0.1 && Math.abs(Y - eye) < size * 0.05) g = dark; else if (Math.abs(X - gap) < size * 0.125 && Math.abs(Y - eye + size * 0.115) < size * 0.03) g = brow; else if (X < size * 0.045 && Y > eye - size * 0.04 && Y < cy + size * 0.13) g *= 1.08; else if (X < size * 0.08 && Math.abs(Y - cy - size * 0.15) < size * 0.025) g *= 0.75; else if (X < wide && Math.abs(Y - mouth) < size * 0.035) g = dark * 1.2;
    P[y * W + x] = g;
  }
}
const inside = (r, a, b) => a + (b - a) * r();
/** A drawn scene of W × H grey pixels: sky and ground, boxes, discs, windows, stripes, and faces at known places. Values are whole numbers 0–255. */
export function scene(seed, { W = 144, H = 96, faces = 4, big = 0, clutter = 22 } = {}) {
  const r = random(seed), P = new Float64Array(W * H), a = inside(r, 60, 210), b = inside(r, 40, 200), sx = inside(r, -40, 40); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P[y * W + x] = a + ((b - a) * y) / H + (sx * x) / W;
  const box = (x0, y0, w, h, g) => { for (let y = Math.max(0, Math.round(y0)); y < Math.min(H, Math.round(y0 + h)); y++) for (let x = Math.max(0, Math.round(x0)); x < Math.min(W, Math.round(x0 + w)); x++) P[y * W + x] = g; };
  for (let k = 0; k < clutter; k++) { const what = r(), x = inside(r, -8, W - 6), y = inside(r, -8, H - 6), g = inside(r, 20, 235);
    if (what < 0.35) box(x, y, inside(r, 3, 34), inside(r, 3, 34), g); else if (what < 0.6) { const R = inside(r, 3, 15); for (let j = Math.max(0, Math.floor(y - R)); j < Math.min(H, y + R); j++) for (let i = Math.max(0, Math.floor(x - R)); i < Math.min(W, x + R); i++) if ((i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2 < R * R) P[j * W + i] = g; }
    else if (what < 0.8) { const w = inside(r, 14, 32), h = inside(r, 14, 32), s = inside(r, 5, 9), g2 = inside(r, 20, 235); box(x, y, w, h, g); for (let j = 2; j + 3 < h; j += s) for (let i = 2; i + 3 < w; i += s) box(x + i, y + j, 3, 3, g2); } else { const s = inside(r, 2, 6), n = 2 + Math.floor(5 * r()), up = r() < 0.5, L = inside(r, 10, 40); for (let i = 0; i < n; i++) if (up) box(x + 2 * i * s, y, s, L, g); else box(x, y + 2 * i * s, L, s, g); }
  }
  const at = []; const sizes = [...Array(big).fill(48), ...Array(faces).fill(24)]; for (const size of sizes) for (let tries = 0; tries < 200; tries++) { const x = Math.floor(inside(r, 1, W - size - 1)), y = Math.floor(inside(r, 1, H - size - 1)); if (at.some((q) => x < q.x + q.size + 3 && q.x < x + size + 3 && y < q.y + q.size + 3 && q.y < y + size + 3)) continue; paintFace(P, W, H, y, x, size, r); at.push({ x, y, size }); break; }
  const noise = inside(r, 3, 9); for (let i = 0; i < P.length; i++) P[i] = Math.max(0, Math.min(255, Math.round(P[i] + noise * (r() + r() + r() - 1.5) * 2))); return { W, H, P, faces: at };
}
/** Mean and spread of a window of size s, from the integral images of the pixels and of their squares. */
export function spread(I, Q, W, r, c, s) { const n = s * s, mean = area(I, W, r, c, s, s) / n; return Math.sqrt(Math.max(0, area(Q, W, r, c, s, s) / n - mean * mean)); }
export const FLAT = 8;
/** Stages passed by every window of size 24·k. stage = { vote: [[kind, r, c, h, w, theta, b, alpha]…], bar }: the window goes on if Σ alpha·answer ≥ bar + shift·Σ alpha. Windows flatter than FLAT grey levels stop at once. */
export function scan(img, stages, { k = 1, shift = 0, I = integral(img.P, img.W, img.H), Q = integral(img.P, img.W, img.H, true) } = {}) {
  const { W, H } = img, s = SIDE * k, cols = W - s + 1, rows = H - s + 1, depth = new Int8Array(cols * rows), sums = stages.map((q) => q.vote.reduce((a, v) => a + v[7], 0)); let used = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const sd = spread(I, Q, W, r, c, s); if (sd < FLAT) continue; let d = 0; for (; d < stages.length; d++) { let f = 0; for (const [kind, y, x, h, w, theta, b, alpha] of stages[d].vote) { f += alpha * (maskValue(I, W, kind, r + k * y, c + k * x, k * h, k * w) / (k * k * sd) <= theta ? b : -b); used++; } if (f < stages[d].bar + shift * sums[d]) break; } depth[r * cols + c] = d; }
  return { depth, rows, cols, used, windows: rows * cols, s };
}
/** Groups windows that passed every stage: two belong together when their corners are at most a quarter of the window apart. */
export function group({ depth, rows, cols, s }, stages) { const hits = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (depth[r * cols + c] === stages) hits.push([r, c]); const G = []; for (const [r, c] of hits) { let g = null; for (const q of G) if (Math.abs(q.r / q.n - r) <= s / 4 && Math.abs(q.c / q.n - c) <= s / 4) { g = q; break; } if (g) { g.r += r; g.c += c; g.n++; } else G.push({ r, c, n: 1 }); } return { hits: hits.length, boxes: G.map((g) => ({ y: g.r / g.n, x: g.c / g.n, n: g.n, size: s })) }; }
/** Which faces are found: a box counts for a face when both corners differ by at most a quarter of the face and the sizes by less than a factor 1.5. */
export function judge(boxes, faces) { const right = boxes.map((b) => faces.findIndex((f) => Math.abs(b.x - f.x) <= f.size / 4 && Math.abs(b.y - f.y) <= f.size / 4 && Math.max(b.size / f.size, f.size / b.size) < 1.5)); return { right, found: new Set(right.filter((i) => i >= 0)).size, wrong: right.filter((i) => i < 0).length }; }
