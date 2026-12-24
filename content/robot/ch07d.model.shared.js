// Models for ROBOT 7.5 (minimum jerk), 7.16 (sliding blocks), 7.17 (trajectory optimisation) and 7.18 (configuration space). Plain functions, no drawing.
import { DOMINOES, DURATION, PATH, SPEED } from './ch07d.data.shared.js';
import { segPointDist } from './ch01.shared.js';

/** Solve a small dense system by elimination with row exchange. */
export function solve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
  const x = Array(n).fill(0); for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; } return x;
}

/* ── 7.5 ── Everything in units of the distance D and the duration T: u = t/T, speed in D/T, jerk cost ∫ (x''')² du in D²/T⁵. */
/** Least squared n-th derivative, rest at both ends: speed ∝ (u(1 − u))^(n−1). n = 2 acceleration, 3 jerk, 4 snap. */
const PEAK = { 2: 6, 3: 30, 4: 140 };
export const bell = (n, u) => PEAK[n] * (u * (1 - u)) ** (n - 1);
/**
 * Try to beat the minimum. x = quintic + a·early + b·narrow + s·loose. The first two bumps keep place, speed and acceleration at both ends;
 * "loose" gives up zero acceleration at the ends (s = 1 is the best curve when only place and speed are fixed). Returns [x', x'', x''']. */
export function trial(u, a, b, s) {
  const w = u * (1 - u), d = 1 - 2 * u; // bumps on the position: early = 4 w³, narrow = −16 w³ d
  const v = 30 * w * w + a * 12 * w * w * d - b * 16 * (3 * w * w * d * d - 2 * w ** 3) + s * (60 * (u / 12 - u ** 3 / 6 + u ** 4 / 12) - 30 * w * w);
  const acc = 60 * w * d + a * 12 * (2 * w * d * d - 2 * w * w) - b * 16 * (6 * w * d ** 3 - 12 * w * w * d - 6 * w * w * d) + s * (60 * (1 / 12 - u * u / 2 + u ** 3 / 3) - 60 * w * d);
  const jerk = 60 * (1 - 6 * w) + a * 12 * (2 * d ** 3 - 12 * w * d) - b * 16 * (6 * d ** 4 - 72 * w * d * d + 36 * w * w) + s * (-60 * w - 60 * (1 - 6 * w));
  return [v, acc, jerk];
}
/** ∫₀¹ f by Gauss–Legendre with 5 points on `parts` pieces (exact here: polynomials of low degree). */
const G5 = [[0, 0.5688888888888889], [0.5384693101056831, 0.47862867049936647], [-0.5384693101056831, 0.47862867049936647], [0.906179845938664, 0.23692688505618908], [-0.906179845938664, 0.23692688505618908]];
export function gauss(f, a = 0, b = 1, parts = 2) { const h = (b - a) / parts; let s = 0; for (let i = 0; i < parts; i++) for (const [x, w] of G5) s += (w * h * f(a + h * (i + (1 + x) / 2))) / 2; return s; }
export const jerkCost = (a, b, s) => gauss((u) => trial(u, a, b, s)[2] ** 2);

/** Best path from (0,0) to (1,0), at rest at both ends, that is at `via` at time t1: a quintic plus c (t − t1)₊⁵ on each axis. */
export function viaPath(via, t1) {
  const D = 1 - t1, axis = (end, mid) => solve([[1, 1, 1, D ** 5], [3, 4, 5, 5 * D ** 4], [6, 12, 20, 20 * D ** 3], [t1 ** 3, t1 ** 4, t1 ** 5, 0]], [end, 0, 0, mid]);
  const C = [axis(1, via[0]), axis(0, via[1])], plus = (t) => Math.max(0, t - t1);
  const at = (t) => C.map(([p, q, r, c]) => p * t ** 3 + q * t ** 4 + r * t ** 5 + c * plus(t) ** 5), vel = (t) => C.map(([p, q, r, c]) => 3 * p * t * t + 4 * q * t ** 3 + 5 * r * t ** 4 + 5 * c * plus(t) ** 4), jerk = (t) => C.map(([p, q, r, c]) => 6 * p + 24 * q * t + 60 * r * t * t + 60 * c * plus(t) ** 2);
  const j2 = (t) => { const [x, y] = jerk(t); return x * x + y * y; }; return { at, speed: (t) => Math.hypot(...vel(t)), cost: gauss(j2, 0, t1, 1) + gauss(j2, t1, 1, 1) };
}
/** The time at the via point that makes the cost least, by scan and golden section. */
export function bestViaTime(via) {
  const J = (t) => viaPath(via, t).cost; let b = 0.5, best = Infinity; for (let t = 0.04; t < 0.965; t += 0.02) { const j = J(t); if (j < best) { best = j; b = t; } }
  let lo = b - 0.02, hi = b + 0.02; const g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 34; i++) { const p = hi - g * (hi - lo), q = lo + g * (hi - lo); if (J(p) < J(q)) hi = q; else lo = p; } return (lo + hi) / 2;
}
/** Local maxima of a sampled curve, with a dip of at least `drop` (share of the lower peak) between neighbours. */
export function peaksOf(y, drop = 0.005) {
  const out = []; let hi = 0, lo = Infinity, up = true; for (let i = 0; i < y.length; i++) { if (up) { if (y[i] > y[hi]) hi = i; else if (y[i] < y[hi] * (1 - drop)) { out.push(hi); up = false; lo = i; } } else if (y[i] < y[lo]) lo = i; else if (y[i] > y[lo] * (1 + drop)) { up = true; hi = i; } } if (up && y[hi] > 0 && hi) out.push(hi); return out;
}

/** Smallest scatter of the end point when noise grows with the command (after Harris & Wolpert 1998), one joint.
 * Their printed arm: inertia 0.25 kg m², viscosity 0.2 N m s/rad, muscle time constants 30 and 40 ms. `hold` s of keeping still after the reach is our choice.
 * The scatter is ∝ ∫ command² · w, w(t) = ∫ over the hold of (response of the joint angle to a push at t)². Four end conditions: angle reached, speed, torque and muscle state back to zero.
 * Returns the speed at n + 1 even steps, mean 1. */
export function quietBell(T, hold = 0.05, n = 200) {
  const r = [0, 0.2 / 0.25, 1 / 0.03, 1 / 0.04], c = r.map((a, i) => r.reduce((p, b, j) => (j === i ? p : p / (b - a)), 1)); // response Σ c e^(−r t)
  const w = (s) => { let q = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = r[i] + r[j]; q += c[i] * c[j] * Math.exp(-k * s) * (k ? (1 - Math.exp(-k * hold)) / k : hold); } return q; };
  const m = 4 * n, h = T / m, ts = Array.from({ length: m }, (_, i) => (i + 0.5) * h), W = ts.map((t) => w(T - t)), E = ts.map((t) => r.map((a) => Math.exp(-a * (T - t))));
  const A = r.map((_, i) => r.map((__, j) => { let s = 0; for (let k = 0; k < m; k++) s += (E[k][i] * E[k][j]) / W[k]; return s; })), L = solve(A, [1, 0, 0, 0]), u = ts.map((_, k) => r.reduce((s, __, i) => s + L[i] * E[k][i], 0) / W[k]);
  const mode = r.map(() => 0), v = [0]; for (let k = 0; k < m; k++) { for (let i = 1; i < 4; i++) { const d = Math.exp(-r[i] * h); mode[i] = mode[i] * d + u[k] * Math.exp((-r[i] * h) / 2); } if ((k + 1) % 4 === 0) v.push(-(c[1] * r[1] * mode[1] + c[2] * r[2] * mode[2] + c[3] * r[3] * mode[3])); }
  const mean = v.reduce((a, b) => a + b, 0) / n; return v.map((x) => x / mean);
}

/** Value of an evenly sampled curve at share x (0 to 1), straight between samples. */
export const sampleAt = (y, x) => { const t = Math.min(1, Math.max(0, x)) * (y.length - 1), i = Math.min(y.length - 2, Math.floor(t)); return y[i] + (t - i) * (y[i + 1] - y[i]); };
/** Keep the stretch around the peak where the speed is at least `f` of the peak; rescale it to duration 1 and mean 1. */
export function cut(y, f, n = 200) {
  let k = 0; y.forEach((x, i) => { if (x > y[k]) k = i; }); const th = f * y[k], N = y.length - 1; let i = k, j = k; while (i > 0 && y[i - 1] >= th) i--; while (j < N && y[j + 1] >= th) j++;
  const a = i ? i - 1 + (th - y[i - 1]) / (y[i] - y[i - 1]) : 0, b = j < N ? j + (y[j] - th) / (y[j] - y[j + 1]) : N, z = Array.from({ length: n + 1 }, (_, q) => sampleAt(y, (a + ((b - a) * q) / n) / N)); let s = -(z[0] + z[n]) / 2; for (const x of z) s += x; const mean = s / n;
  return { y: z.map((x) => x / mean), ratio: y[k] / mean, at: (k - a) / (b - a), from: a / N, to: b / N };
}
export const rms = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0) / a.length);
export const REACHES = SPEED.map((speed, i) => {
  const path = PATH[i].map(([x, y]) => [x / 1e4, y / 1e4]), a = path[0], b = path[path.length - 1], D = Math.hypot(b[0] - a[0], b[1] - a[1]), off = path.map((p) => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / D);
  return { speed: speed.map((x) => x / 1e4), path, distance: D, duration: DURATION[i], bend: Math.max(...off.map(Math.abs)) / D, off };
});

/* ── 7.16 ── A puzzle: width, height, walls (cell numbers) and pieces { w, h, kind }. Pieces of one kind are interchangeable; a state is the list of their upper left cells. */
export function puzzle({ W, H, walls = [], pieces, start, goal }) {
  const cells = W * H, base = cells, wall = walls.reduce((m, c) => m | (1 << c), 0), masks = pieces.map(({ w, h }) => Array.from({ length: cells }, (_, p) => { const x = p % W, y = Math.floor(p / W); if (x + w > W || y + h > H) return 0; let m = 0; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) m |= 1 << (p + i + W * j); return m; }));
  const groups = []; pieces.forEach((p, i) => { const g = groups.find((q) => pieces[q[0]].kind === p.kind); if (g) g.push(i); else groups.push([i]); }); const order = groups.flat();
  const key = (s) => { let k = 0; for (const g of groups) { const a = g.map((i) => s[i]).sort((x, y) => x - y); for (const x of a) k = k * base + x; } return k; };
  const read = (k) => { const s = Array(pieces.length); for (let i = order.length - 1; i >= 0; i--) { s[order[i]] = k % base; k = Math.floor(k / base); } return s; };
  const filled = (s) => s.reduce((m, p, i) => m | masks[i][p], wall), STEP = { left: -1, right: 1, up: -W, down: W };
  /** Can piece i go one cell in this direction? Returns the new state or null. */
  const step = (s, i, d) => { const p = s[i], x = p % W; if ((d === 'left' && !x) || (d === 'right' && x === W - 1)) return null; const q = p + STEP[d]; if (q < 0 || q >= cells) return null; const m = masks[i][q]; if (!m || m & (filled(s) & ~masks[i][p])) return null; const t = s.slice(); t[i] = q; return t; };
  const next = (s) => { const out = [], all = filled(s); for (let i = 0; i < s.length; i++) { const p = s[i], x = p % W, own = ~masks[i][p]; for (const d of [-1, 1, -W, W]) { if ((d === -1 && !x) || (d === 1 && x === W - 1)) continue; const q = p + d; if (q < 0 || q >= cells) continue; const m = masks[i][q]; if (m && !(m & all & own)) { const t = s.slice(); t[i] = q; out.push(t); } } } return out; };
  return { W, H, cells, pieces, walls, start, goal, key, read, step, next, base };
}
/** Search all states, layer by layer. `run(more)` works while more() is true and returns true when done: first outwards from the start, then back from every goal state. */
export function searcher(P) {
  const index = new Map(), keys = [], depth = [], toGoal = [], goals = []; let head = 0, phase = 0, queue = [], q = 0;
  const add = (k, d) => { if (!index.has(k)) { index.set(k, keys.length); keys.push(k); depth.push(d); toGoal.push(-1); } }; add(P.key(P.start), 0);
  const S = { index, keys, depth, toGoal, goals, done: false, layers: [], run(more = () => true) {
    let n = 0; while (phase === 0) { if (head === keys.length) { phase = 1; keys.forEach((k, i) => { if (P.goal(P.read(k))) { goals.push(i); toGoal[i] = 0; queue.push(i); } }); for (const d of depth) S.layers[d] = (S.layers[d] ?? 0) + 1; break; } const d = depth[head] + 1; for (const t of P.next(P.read(keys[head]))) add(P.key(t), d); head++; if (++n % 64 === 0 && !more()) return false; }
    while (phase === 1) { if (q === queue.length) { phase = 2; S.done = true; break; } const i = queue[q++]; for (const t of P.next(P.read(keys[i]))) { const j = index.get(P.key(t)); if (toGoal[j] < 0) { toGoal[j] = toGoal[i] + 1; queue.push(j); } } if (++n % 64 === 0 && !more()) return false; } return true; },
  at: (s) => { const i = index.get(P.key(s)); return i === undefined ? null : { depth: depth[i], toGoal: toGoal[i] }; } }; return S;
}
/** Klotski, also called Huarong Dao: 5 rows of 4. Piece 0 is the large square. */
export const KLOTSKI = puzzle({ W: 4, H: 5, pieces: [{ w: 2, h: 2, kind: 'big' }, ...Array.from({ length: 4 }, () => ({ w: 1, h: 2, kind: 'tall' })), { w: 2, h: 1, kind: 'wide' }, ...Array.from({ length: 4 }, () => ({ w: 1, h: 1, kind: 'unit' }))], start: [1, 0, 3, 8, 11, 9, 13, 14, 16, 19], goal: (s) => s[0] === 13 });
/** Two AND gates joined by a wire, made of blocks (our own board): C can drop only when A and B are down, D follows C, and F can drop only when D is down and E has gone right. */
export const GATES = puzzle({ W: 4, H: 7, walls: [0, 3, 4, 8, 14, 15, 18, 19, 22, 23, 26, 27], pieces: [{ w: 1, h: 2, kind: 'A' }, { w: 1, h: 2, kind: 'B' }, { w: 2, h: 1, kind: 'C' }, { w: 1, h: 2, kind: 'D' }, { w: 1, h: 2, kind: 'E' }, { w: 2, h: 1, kind: 'F' }], start: [16, 17, 12, 5, 6, 1], goal: (s) => s[5] === 5 });
/** Ways to lay k identical blocks on an n × n board, as BigInt: dominoes (counted beforehand) or unit squares. */
export function arrangements(kind, n, k) { if (kind === 'domino') return BigInt(DOMINOES[n][k] ?? 0); let a = 1n; const N = BigInt(n * n); if (k > n * n) return 0n; for (let i = 0n; i < BigInt(k); i++) a = (a * (N - i)) / (i + 1n); return a; }
/** Blocks that cover half the board (rounded down). */
export const halfFull = (kind, n) => Math.floor((n * n) / (kind === 'domino' ? 4 : 2));
/** Where one block alone can lie. */
export const places = (kind, n) => (kind === 'domino' ? 2 * n * (n - 1) : n * n);
/** Is this order of the tiles 1..8 and the gap (0) on 3 × 3 reachable from the solved order? Counting inversions decides it at once (odd side: even number). */
export const even8 = (a) => { let c = 0; const t = a.filter((x) => x); for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) if (t[i] > t[j]) c++; return c % 2 === 0; };

/* ── 7.17 ── A path of n free points between (−1,0) and (1,0) among discs [x, y, r]; after the CHOMP papers (2009, 2013). */
export const N17 = 49, ENDS = [[-1, 0], [1, 0]];
export const SCENES = { one: [[0, 0.05, 0.3]], line: [[0, 0, 0.3]], wall: [[0, 0.2, 0.3], [0, -0.25, 0.3]], gap: [[-0.42, 0.24, 0.26], [0.02, -0.34, 0.26], [0.45, 0.24, 0.26]] };
/** Signed distance to the nearest edge (negative inside), and the direction away from that disc. */
export function clearance(x, y, discs) { let D = Infinity, c = null; for (const d of discs) { const e = Math.hypot(x - d[0], y - d[1]) - d[2]; if (e < D) { D = e; c = d; } } const r = Math.max(1e-9, D + c[2]); return [D, (x - c[0]) / r, (y - c[1]) / r]; }
export const penalty = (D, eps) => (D < 0 ? -D + eps / 2 : D < eps ? (D - eps) ** 2 / (2 * eps) : 0);
const slope = (D, eps) => (D < 0 ? -1 : D < eps ? (D - eps) / eps : 0);
/** Straight line with a bow of height `amp`. */
export function firstPath(amp, n = N17) { const p = new Float64Array(2 * n); for (let i = 0; i < n; i++) { const s = (i + 1) / (n + 1); p[2 * i] = 2 * s - 1; p[2 * i + 1] = amp * Math.sin(Math.PI * s); } return p; }
export const withEnds = (p) => { const out = [ENDS[0]]; for (let i = 0; i < p.length; i += 2) out.push([p[i], p[i + 1]]); out.push(ENDS[1]); return out; };
/** Least clearance along the straight pieces between points (exact for discs), not only at the points. */
export function leastClearance(p, discs) {
  const n = p.length / 2; let m = Infinity; for (const [cx, cy, r] of discs) { let ax = -1, ay = 0, low = Infinity; for (let i = 0; i <= n; i++) { const bx = i < n ? p[2 * i] : 1, by = i < n ? p[2 * i + 1] : 0, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L > 0 ? Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / L)) : 0, ex = cx - ax - t * dx, ey = cy - ay - t * dy; low = Math.min(low, ex * ex + ey * ey); ax = bx; ay = by; } m = Math.min(m, Math.sqrt(low) - r); } return m;
}
/** Distance from a straight piece to the edge of a disc; negative when it enters. */
export const clearanceOf = (p, q, d) => segPointDist(p, q, d) - d[2];
/** Cost U = obstacle part + λ · ½∫|x'|² and its gradient. */
export function costGrad(p, discs, lam, eps, g) {
  const n = p.length / 2, h = 1 / (n + 1); let obs = 0, smooth = 0;
  for (let i = 0; i < n; i++) {
    const ax = i ? p[2 * i - 2] : -1, ay = i ? p[2 * i - 1] : 0, bx = i < n - 1 ? p[2 * i + 2] : 1, by = i < n - 1 ? p[2 * i + 3] : 0, x = p[2 * i], y = p[2 * i + 1];
    const vx = (bx - ax) / (2 * h), vy = (by - ay) / (2 * h), sp = Math.max(1e-9, Math.sqrt(vx * vx + vy * vy)), tx = vx / sp, ty = vy / sp, cx = (bx - 2 * x + ax) / (h * h), cy = (by - 2 * y + ay) / (h * h); let D = Infinity, near = null, far = 1; for (const d of discs) { const ex = x - d[0], ey = y - d[1], e = Math.sqrt(ex * ex + ey * ey); if (e - d[2] < D) { D = e - d[2]; near = d; far = e; } }
    const r = Math.max(1e-9, far), nx = (x - near[0]) / r, ny = (y - near[1]) / r, c = penalty(D, eps), dc = slope(D, eps);
    const along = dc * (nx * tx + ny * ty), ca = cx * tx + cy * ty, k = c / (sp * sp); // only the part across the path pushes; c·curvature shortens it where the cost is high
    if (g) { g[2 * i] = h * sp * (dc * nx - along * tx - k * (cx - ca * tx)) - lam * h * cx; g[2 * i + 1] = h * sp * (dc * ny - along * ty - k * (cy - ca * ty)) - lam * h * cy; }
    obs += c * sp * h; smooth += ((x - ax) ** 2 + (y - ay) ** 2) / (2 * h); if (i === n - 1) smooth += ((bx - x) ** 2 + (by - y) ** 2) / (2 * h);
  } return { U: obs + lam * smooth, obs, smooth };
}
/** Solve A z = g in place, A = the matrix of ½∫|x'|² (2/h on the diagonal, −1/h beside it), both coordinates. */
export function spreadPush(g) {
  const n = g.length / 2, h = 1 / (n + 1), c = new Float64Array(n); let m = 2; c[0] = -1 / m; g[0] *= h / m; g[1] *= h / m;
  for (let i = 1; i < n; i++) { m = 2 + c[i - 1]; c[i] = -1 / m; g[2 * i] = (g[2 * i] * h + g[2 * i - 2]) / m; g[2 * i + 1] = (g[2 * i + 1] * h + g[2 * i - 1]) / m; } for (let i = n - 2; i >= 0; i--) { g[2 * i] -= c[i] * g[2 * i + 2]; g[2 * i + 1] -= c[i] * g[2 * i + 3]; } return g;
}
/** Largest plain step at which zigzags of this path do not grow (estimate): 1 / (2 (n + 1) s), s = the stiffest place. λ alone gives s = λ; where the cost c is high, its term c · curvature adds c / |x'|. */
export function plainLimit(p, discs, lam, eps) {
  const n = p.length / 2; let s = 0; for (let i = 0; i < n; i++) { const ax = i ? p[2 * i - 2] : -1, ay = i ? p[2 * i - 1] : 0, bx = i < n - 1 ? p[2 * i + 2] : 1, by = i < n - 1 ? p[2 * i + 3] : 0; s = Math.max(s, (2 * penalty(clearance(p[2 * i], p[2 * i + 1], discs)[0], eps)) / (Math.max(1e-9, Math.hypot(bx - ax, by - ay)) * (n + 1))); } return 1 / (2 * (n + 1) * (lam + s));
}
/** A path rests when its mean over the last 50 steps differs by less than this from its mean over the 50 before (the mean removes the trembling at a seam). */
export const REST = 0.002;
/** `steps` steps down the slope; with `rest`, stops as soon as the path rests. Returns the cost, the least clearance after each step, the paths asked for, `drift` (the change of the mean path, see REST) and the mean cost of the last 50 steps. */
export function descend({ start, discs, lam, eps, step, smooth, steps, keep = [], n = N17, track = true, rest = false }) {
  const p = firstPath(start, n), g = new Float64Array(2 * n), U = [], clear = [], paths = {}; let stopped = null, sum = new Float64Array(2 * n), before = null, drift = Infinity;
  for (let k = 0; k <= steps; k++) {
    const c = costGrad(p, discs, lam, eps, g); if (!Number.isFinite(c.U) || c.U > 1e6) { stopped = k; break; } U.push(c.U); if (track) clear.push(leastClearance(p, discs)); if (keep.includes(k)) paths[k] = p.slice(); 
    if (k && k % 50 === 0) { for (let i = 0; i < sum.length; i++) sum[i] /= 50; if (before) { drift = 0; for (let i = 0; i < sum.length; i++) drift = Math.max(drift, Math.abs(sum[i] - before[i])); } before = sum; sum = new Float64Array(2 * n); if (rest && drift < REST) break; } if (k === steps) break; for (let i = 0; i < p.length; i++) sum[i] += p[i];
    if (smooth) spreadPush(g); for (let i = 0; i < p.length; i++) p[i] -= step * g[i];
  } const last = U.slice(-50); return { path: p, U, clear, paths, stopped, drift, mean: last.reduce((a, b) => a + b, 0) / last.length };
}
export const lengthOf = (pts) => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };

/* ── 7.18 ── Convex polygons as counter-clockwise lists of [x, y]. */
export const DEG = Math.PI / 180;
export const turn = (P, deg) => { const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG); return P.map(([x, y]) => [c * x - s * y, s * x + c * y]); };
export const shift = (P, [a, b]) => P.map(([x, y]) => [x + a, y + b]);
const side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
/** Obstacle ⊕ robot (the caller turns the robot round for obstacle minus robot): walk both lists of edges in order of direction. Each edge says whose it is. */
export function sum(A, B) {
  const low = (P) => P.reduce((m, p, i) => (p[1] < P[m][1] - 1e-12 || (Math.abs(p[1] - P[m][1]) <= 1e-12 && p[0] < P[m][0]) ? i : m), 0), edges = (P, who) => { const k = low(P); return P.map((_, i) => { const a = P[(k + i) % P.length], b = P[(k + i + 1) % P.length], d = [b[0] - a[0], b[1] - a[1]]; let t = Math.atan2(d[1], d[0]); if (t < -1e-9) t += 2 * Math.PI; return { d, t: Math.max(0, t), who }; }); };
  const a = A[low(A)], b = B[low(B)], E = [...edges(A, 'obstacle'), ...edges(B, 'robot')].sort((x, y) => x.t - y.t), pts = [[a[0] + b[0], a[1] + b[1]]], who = [];
  for (const e of E) { const p = pts[pts.length - 1], q = [p[0] + e.d[0], p[1] + e.d[1]], n = who.length; if (n && Math.abs(e.t - who[n - 1].t) < 1e-9) { pts[n] = q; who[n - 1] = { who: 'both', t: e.t }; } else { pts.push(q); who.push({ who: e.who, t: e.t }); } } pts.pop(); return { pts, who: who.map((x) => x.who) };
}
export const minus = (P) => P.map(([x, y]) => [-x, -y]);
export const inside = (P, q, eps = 1e-9) => P.every((a, i) => { const b = P[(i + 1) % P.length]; return side(a, b, q) > eps * Math.hypot(b[0] - a[0], b[1] - a[1]); });
/** Does the segment pass through the inside of the convex polygon? Running along an edge or touching a corner is allowed. */
export function pierces(p, q, P, eps = 1e-9) {
  let lo = 0, hi = 1; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = side(a, b, p) / L - eps, g = side(a, b, q) / L - eps; if (f <= 0 && g <= 0) return false; if (f < 0) lo = Math.max(lo, f / (f - g)); else if (g < 0) hi = Math.min(hi, f / (f - g)); if (lo >= hi) return false; } return (hi - lo) * Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-9;
}
/** Shortest path of a point from s to t outside the grown obstacles and inside the box [x0, x1, y0, y1]. */
export function shortest(s, t, grown, box) {
  const ok = (p) => p[0] >= box[0] - 1e-9 && p[0] <= box[1] + 1e-9 && p[1] >= box[2] - 1e-9 && p[1] <= box[3] + 1e-9 && !grown.some((g) => inside(g, p)); if (!ok(s) || !ok(t)) return { fits: [ok(s), ok(t)], path: null, nodes: [], edges: [], length: Infinity };
  const V = [s, t, ...grown.flat().filter(ok)], n = V.length, dist = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false), edges = []; dist[0] = 0;
  const see = (i, j) => !grown.some((g) => pierces(V[i], V[j], g)), seen = V.map(() => null); for (let i = 0; i < n; i++) { seen[i] = seen[i] ?? []; for (let j = i + 1; j < n; j++) if (see(i, j)) { const L = Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1]); seen[i].push([j, L]); (seen[j] ??= []).push([i, L]); edges.push([i, j]); } }
  for (;;) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i; if (u < 0 || u === 1) break; done[u] = true; for (const [w, L] of seen[u]) if (dist[u] + L < dist[w] - 1e-12) { dist[w] = dist[u] + L; prev[w] = u; } }
  const path = []; if (dist[1] < Infinity) for (let u = 1; u >= 0; u = prev[u]) path.unshift(V[u]); return { fits: [true, true], path: path.length ? path : null, nodes: V, edges, length: dist[1] };
}
/** Point at share f of a polyline's length. */
export function along(path, f) { const L = lengthOf(path); let d = f * L; for (let i = 1; i < path.length; i++) { const s = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); if (d <= s || i === path.length - 1) { const k = s ? Math.min(1, d / s) : 0; return [path[i - 1][0] + k * (path[i][0] - path[i - 1][0]), path[i - 1][1] + k * (path[i][1] - path[i - 1][1])]; } d -= s; } return path[0]; }
export const ROOM = [10, 7];
export const OBSTACLES = [[[2.2, 0.9], [4.1, 1.5], [3.5, 3.6]], [[4.7, 3.9], [6.6, 3.5], [6.9, 5.3], [5.2, 5.6]], [[6.2, 0.6], [7.7, 1], [7.3, 2.6], [6, 2.2]]];
/** Robots with their reference point at (0, 0). */
export const ROBOTS = { kite: [[-0.3, -0.25], [1, -0.1], [0.8, 0.3], [-0.2, 0.45]], wedge: [[-0.3, -0.3], [1.1, 0], [-0.15, 0.5]], rod: [[-0.75, -0.12], [0.75, -0.12], [0.75, 0.12], [-0.75, 0.12]] };
/** Everything about one angle. `mirror` false uses obstacle plus robot, which is the wrong rule; `real` says whether the robot itself fits at the two ends. */
export function plan(robot, deg, s, t, mirror = true) {
  const R = turn(ROBOTS[robot], deg), xs = R.map((p) => p[0]), ys = R.map((p) => p[1]), box = [-Math.min(...xs), ROOM[0] - Math.max(...xs), -Math.min(...ys), ROOM[1] - Math.max(...ys)], right = OBSTACLES.map((o) => sum(o, minus(R)).pts), used = mirror ? right : OBSTACLES.map((o) => sum(o, R).pts), r = shortest(s, t, used, box);
  const hits = r.path ? right.map((g) => r.path.some((p, i) => i && pierces(r.path[i - 1], p, g))) : [false, false, false]; return { R, box, right, used, hits, real: [s, t].map((q) => q[0] >= box[0] - 1e-9 && q[0] <= box[1] + 1e-9 && q[1] >= box[2] - 1e-9 && q[1] <= box[3] + 1e-9 && !right.some((g) => inside(g, q))), ...r };
}
/** A rod of length L and width W in a long straight passage: height it needs at angle a (degrees), and the most it needs anywhere in [a, b]. */
export const needs = (L, W, a) => L * Math.abs(Math.sin(a * DEG)) + W * Math.abs(Math.cos(a * DEG));
export function needsMost(L, W, a, b) { const top = Math.atan2(L, W) / DEG; let m = Math.max(needs(L, W, a), needs(L, W, b)); for (let k = Math.floor((a - top) / 180) - 1; k <= Math.ceil((b + top) / 180) + 1; k++) for (const p of [180 * k + top, 180 * k - top]) if (p > a && p < b) m = Math.max(m, Math.hypot(L, W)); return m; }
/** The least height it needs anywhere in [a, b]: at an end, or where it lies along or straight across the passage. If even this is too much, no angle of the slice fits. */
export function needsLeast(L, W, a, b) { let m = Math.min(needs(L, W, a), needs(L, W, b)); for (let k = Math.ceil(a / 90); 90 * k <= b; k++) m = Math.min(m, k % 2 ? L : W); return m; }
/** Largest tilt that fits a passage of width g, in degrees; null when the rod never fits, 90 when it always does. */
export function mostTilt(L, W, g) { if (g < W) return null; if (g >= Math.hypot(L, W)) return 90; let lo = 0, hi = Math.atan2(L, W) / DEG; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (needs(L, W, m) <= g) lo = m; else hi = m; } return lo; }
/** Slices of width 360/n; the first starts at 0, or is centred on 0. A slice passes when the swept rod fits at every angle in it. */
export function slices(L, W, g, n, centred) { const d = 360 / n; return Array.from({ length: n }, (_, k) => { const a = (k - (centred ? 0.5 : 0)) * d, need = needsMost(L, W, a, a + d), least = needsLeast(L, W, a, a + d); return { a, b: a + d, need, least, passes: need <= g + 1e-12, closed: least > g + 1e-12 }; }); }
