// Topology, chapter 7, part b: models for 7.5–7.8 and 7.16. Balls are closed and centres lie in the set, unless a comment says otherwise.
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));

/* ═══ 7.5 nets ═══ */
/** The three plane sets. Distances are Euclidean in the plane, also on the circle line. */
export const SETS = {
  square: { name: 'square, side 1', view: [-0.12, 1.12], inside: (x, y) => x >= 0 && x <= 1 && y >= 0 && y <= 1, box: [0, 1], area: 1, dim: 2 },
  disc: { name: 'disc, radius 1', view: [-1.14, 1.14], inside: (x, y) => x * x + y * y <= 1 + 1e-12, box: [-1, 1], area: Math.PI, dim: 2 },
  ring: { name: 'circle line, radius 1', view: [-1.14, 1.14], inside: null, box: [-1, 1], area: 0, dim: 1 },
};
const TOL = 1e-9;
/** Nearest point of the set. */
export function snapTo(kind, x, y) {
  if (kind === 'square') return [clamp(x), clamp(y)];
  const r = Math.hypot(x, y); if (kind === 'disc') return r <= 1 ? [x, y] : [x / r, y / r]; return r ? [x / r, y / r] : [1, 0];
}
/** An eps-net of the whole set, in steps. Greedy part: go through grid points in random order, keep each that is farther than eps from
 *  all kept ones. Then the holes between grid points are closed exactly: a region left uncovered by closed discs has a corner, and a corner
 *  is a crossing of two circles, a crossing of a circle with the edge, or a corner of the square. Every such candidate is moved a hair and
 *  tested; if it is farther than eps from every centre it becomes a centre. With `find` the function only looks for one uncovered point. */
function closeHoles(kind, C, eps, find = false) {
  const S = SETS[kind], h = 1e-7, cell = eps, at = (x) => Math.floor((x + 2) / cell), map = new Map(), put = (c) => { const k = at(c[0]) * 8192 + at(c[1]); if (!map.has(k)) map.set(k, []); map.get(k).push(c); };
  C.forEach(put);
  const e2 = (eps + TOL) ** 2;
  const free = (x, y) => { const I = at(x), J = at(y); for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) for (const c of map.get(i * 8192 + j) ?? []) if ((c[0] - x) ** 2 + (c[1] - y) ** 2 <= e2) return false; return true; };
  const hit = (p) => { if (find) return p; C.push(p); put(p); return null; };
  const nudge = (x, y) => { for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + 0.3, p = [x + h * Math.cos(a), y + h * Math.sin(a)]; if (S.inside(...p) && free(...p)) return p; } return null; };
  if (kind === 'square') for (const p of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (free(...p)) { const q = hit(p); if (q) return q; }
  for (let n = 0; n < C.length; n++) { // C grows while we go through it; crossings that are covered stay covered
    const c = C[n], tries = [];
    if (kind === 'ring') { if (eps >= 2) continue; const half = 2 * Math.asin(eps / 2), t = Math.atan2(c[1], c[0]); for (const s of [-1, 1]) { const u = t + s * (half + h), p = [Math.cos(u), Math.sin(u)]; if (free(...p)) { const q = hit(p); if (q) return q; } } continue; }
    if (kind === 'square') { for (const [i, w] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { const d = w - c[i], q = eps * eps - d * d; if (q < 0) continue; for (const s of [-1, 1]) { const o = c[1 - i] + s * Math.sqrt(q); if (o >= 0 && o <= 1) tries.push(i ? [o, w] : [w, o]); } } }
    else { const r = Math.hypot(c[0], c[1]); if (r > 0) { const a = (1 + r * r - eps * eps) / (2 * r); if (Math.abs(a) <= 1) { const b = Math.sqrt(1 - a * a), ux = c[0] / r, uy = c[1] / r; for (const s of [-1, 1]) tries.push([(a * ux - s * b * uy) * (1 - h), (a * uy + s * b * ux) * (1 - h)]); } } }
    const I = at(c[0]), J = at(c[1]);
    for (let i = I - 2; i <= I + 2; i++) for (let j = J - 2; j <= J + 2; j++) for (const d of map.get(i * 8192 + j) ?? []) {
      const vx = d[0] - c[0], vy = d[1] - c[1], l2 = vx * vx + vy * vy; if (!l2 || l2 > 4 * eps * eps) continue;
      const b = Math.sqrt(Math.max(0, eps * eps - l2 / 4) / l2); for (const s of [-1, 1]) { const x = c[0] + vx / 2 - s * b * vy, y = c[1] + vy / 2 + s * b * vx; if (S.inside(x, y)) tries.push([x, y]); }
    }
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; tries.push([c[0] + eps * Math.cos(a), c[1] + eps * Math.sin(a)]); } // for a lone circle inside the set, which crosses nothing
    for (const t of tries) { const p = nudge(...t); if (p) { const q = hit(p); if (q) return q; } }
  }
  return null;
}
/** A point of the set farther than eps from all centres, or null if the closed balls cover the whole set. */
export function uncovered(kind, C, eps) { return C.length ? closeHoles(kind, [...C], eps, true) : kind === 'square' ? [0.5, 0.5] : kind === 'disc' ? [0, 0] : [1, 0]; }
/** `rng()` gives numbers in [0,1). The centres are more than eps apart and their closed eps-balls cover the whole set. */
export function greedyNet(kind, eps, rng) {
  const C = [];
  if (kind === 'ring') { const n = 1200, g = shuffle(range(n), rng); for (const i of g) { const t = (2 * Math.PI * i) / n, p = [Math.cos(t), Math.sin(t)]; if (C.every((c) => Math.hypot(c[0] - p[0], c[1] - p[1]) > eps + TOL)) C.push(p); } }
  else {
    const S = SETS[kind], n = 121, [a, b] = S.box, st = (b - a) / (n - 1), dead = new Uint8Array(n * n), m = Math.ceil(eps / st), order = shuffle(range(n * n), rng), e2 = (eps + TOL) ** 2;
    for (const k of order) { if (dead[k]) continue; const i = k % n, j = (k - i) / n, x = a + i * st, y = a + j * st; if (!S.inside(x, y)) { dead[k] = 1; continue; } C.push([x, y]); for (let q = Math.max(0, j - m); q <= Math.min(n - 1, j + m); q++) for (let p = Math.max(0, i - m); p <= Math.min(n - 1, i + m); p++) if (((p - i) * st) ** 2 + ((q - j) * st) ** 2 <= e2) dead[q * n + p] = 1; }
  }
  closeHoles(kind, C, eps); return C;
}
export function shuffle(a, rng) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Bounds for N from size alone: area for the plane sets (Vershynin, Prop. 4.2.10), exact value for the circle line. */
export function sizeBounds(kind, eps) {
  if (kind === 'ring') { const n = eps >= 2 ? 1 : Math.ceil(Math.PI / (2 * Math.asin(eps / 2)) - 1e-9); return [n, n]; }
  if (kind === 'disc') return [Math.max(1, Math.ceil(1 / eps ** 2 - 1e-9)), Math.floor((2 / eps + 1) ** 2 + 1e-9)];
  return [Math.max(1, Math.ceil(1 / (Math.PI * eps * eps) - 1e-9)), Math.floor((1 + 2 * eps + (Math.PI * eps * eps) / 4) / ((Math.PI * eps * eps) / 4) + 1e-9)];
}
/** Points on the axes of ℓ²: 'unit' e_1 … e_n, 'shrink' 0 and e_k/k for k = 1 … n; 0 stands for the zero vector. */
export const axisPoints = (kind, n) => (kind === 'unit' ? range(n, (i) => i + 1) : range(n + 1));
export const axisDistance = (kind, i, j) => (i === j ? 0 : kind === 'unit' ? Math.SQRT2 : Math.hypot(i ? 1 / i : 0, j ? 1 / j : 0));
/** Centres of a least net for these points, radius c/100 with a whole number c. Shrinking: a vector with 1/k > ε is farther than ε from every
 *  other point of the set, so it needs its own ball; the ball about 0 holds 0 and all the rest. */
export const axisNet = (kind, c, n) => (kind === 'unit' ? (c * c < 20000 ? range(n, (i) => i + 1) : [1]) : range(n + 1).filter((k) => k * c < 100));
/** Closed balls of radius k/20 needed for the window [-L, L] of the line, L a whole number, with three metrics. Whole-number arithmetic. */
export function lineCount(metric, k, L) {
  const up = (a, b) => Math.floor((a + b - 1) / b);
  if (metric === 'usual') return up(20 * L, k);
  if (metric === 'cut') return k >= 20 ? 1 : up(20 * L, k);
  return up(20 * L, k * (1 + L)); // |g(x) − g(y)| with g(x) = x/(1+|x|)
}
export const squash = (x) => x / (1 + Math.abs(x)), unsquash = (y) => y / (1 - Math.abs(y));

/* ═══ 7.6 nested choice ═══ */
export const ROOT = Math.SQRT2 - 1, STAGES = 10;
export const TARGET = { third: 1 / 3, root: ROOT };
export function cellOf(path) { let lo = 0, w = 1; for (const b of path) { w /= 2; if (b) lo += w; } return [lo, lo + w]; }
/** Which halves can be chosen on the way to a target number (never a dyadic one here). */
export const nextBit = (path, t) => { const [lo, hi] = cellOf(path); return t < lo || t > hi ? null : t > (lo + hi) / 2 ? 1 : 0; };
/** Sequences in [0,1]. next(lo, hi, n): first index > n whose term lies in the closed cell, or null if there is none at all. */
export const SEQ = {
  root: { term: (n) => (n * Math.SQRT2) % 1, infinite: () => true,
    next(lo, hi, n) { for (let i = n + 1; i < n + 2e5; i++) { const x = (i * Math.SQRT2) % 1; if (x >= lo && x <= hi) return { n: i, x }; } throw new Error('search too short'); } },
  turns: { term: (n) => (n % 2 ? 1 / n : 1 - 1 / n), infinite: (lo, hi) => lo === 0 || hi === 1,
    next(lo, hi, n) { const far = 5000; for (let i = n + 1; i < n + far; i++) { const x = i % 2 ? 1 / i : 1 - 1 / i; if (x >= lo && x <= hi) return { n: i, x }; } if (this.infinite(lo, hi)) throw new Error('search too short'); return null; } },
  // every fraction p/q, q = 1, 2, 3, …, p = 0 … q, with repeats: index of p/q is (q−1)(q+2)/2 + p + 1
  fractions: { term(n) { let q = Math.max(1, Math.floor((Math.sqrt(8 * n + 1) - 1) / 2) - 1); while (((q) * (q + 3)) / 2 < n) q++; const p = n - ((q - 1) * (q + 2)) / 2 - 1; return p / q; }, infinite: () => true,
    split(n) { let q = Math.max(1, Math.floor((Math.sqrt(8 * n + 1) - 1) / 2) - 1); while ((q * (q + 3)) / 2 < n) q++; return [n - ((q - 1) * (q + 2)) / 2 - 1, q]; },
    next(lo, hi, n) { let [p, q] = n ? this.split(n) : [1, 0]; p++; for (let g = 0; g < 1e5; g++) { if (p > q) { q++; p = 0; } p = Math.max(p, Math.ceil(lo * q)); if (p <= q && p / q <= hi) return { n: ((q - 1) * (q + 2)) / 2 + p + 1, x: p / q, p, q }; p = q + 1; } throw new Error('search too short'); } },
};
/** The picks of the proof: one term in every chosen cell, with growing index. Null once a cell has no later term. */
export function picks(kind, path) { const out = []; let n = 0; for (let k = 1; k <= path.length; k++) { const c = cellOf(path.slice(0, k)), t = SEQ[kind].next(c[0], c[1], n); out.push(t); if (!t) break; n = t.n; } return out; }
/** The first `many` terms after index n that lie in a cell. */
export function members(kind, lo, hi, n, many) { const out = []; for (let i = 0; i < many; i++) { const t = SEQ[kind].next(lo, hi, n); if (!t) break; out.push(t); n = t.n; } return out; }
/** Number of terms of "1/n and 1 − 1/n by turns" in a cell that contains neither 0 nor 1. */
export function finiteCount(lo, hi) { let c = 0; for (let n = 1; n <= 5000; n++) { const x = SEQ.turns.term(n); if (x >= lo && x <= hi) c++; } return c; }

/** Most terms among the first N that one closed ball of radius r can hold (any centre). */
export function fullest(kind, r, N) {
  if (kind === 'line') { const m = Math.min(N, Math.floor(2 * r + 1e-9) + 1); return { count: m, from: 0, centre: 1 + (m - 1) / 2 }; }
  if (kind === 'l2') { const m = r >= 1 ? N : Math.min(N, Math.floor(1 / (1 - r * r) + 1e-9)); return { count: m, from: 0 }; } // k unit vectors fit in a ball of radius √(1−1/k), about their mean, and in no smaller one
  const x = range(N, (i) => ((i + 1) * Math.SQRT2) % 1).sort((a, b) => a - b); let best = 0, at = 0, e = 0;
  for (let i = 0; i < N; i++) { while (e < N && x[e] <= x[i] + 2 * r + 1e-12) e++; if (e - i > best) { best = e - i; at = i; } }
  return { count: best, from: at, centre: clamp((x[at] + x[at + best - 1]) / 2), balls: Math.ceil(1 / (2 * r) - 1e-9) };
}

/* ═══ 7.7 kinds of convergence ═══ */
const tent = (u) => Math.max(0, 1 - Math.abs(u));
/** Each row: a sequence on a printed domain, what holds, and a formula for sup and for the waiting time N(x). */
export const ROWS = [
  { id: 'p1', fam: 'pow', dom: '[0, 0.9]', X: [0, 0.9], yes: [1, 1, 1], compact: true },
  { id: 'p2', fam: 'pow', dom: '[0, 1)', X: [0, 1], open: [0, 1], yes: [1, 1, 0], compact: false },
  { id: 'p3', fam: 'pow', dom: '[0, 1]', X: [0, 1], yes: [1, 0, 0], compact: true },
  { id: 'p4', fam: 'pow', dom: '[−1, 1]', X: [-1, 1], yes: [0, 0, 0], compact: true },
  { id: 'e1', fam: 'exp', dom: '[0.2, ∞)', X: [0.2, 3], yes: [1, 1, 1], compact: false },
  { id: 'e2', fam: 'exp', dom: '(0, ∞)', X: [0, 3], open: [1, 0], yes: [1, 1, 0], compact: false },
  { id: 'e3', fam: 'exp', dom: '[0, ∞)', X: [0, 3], yes: [1, 0, 0], compact: false },
  { id: 'b1', fam: 'bump', dom: '[0, 10]', X: [0, 10], yes: [1, 1, 1], compact: true },
  { id: 'b2', fam: 'bump', dom: 'ℝ', X: [-5, 45], yes: [1, 1, 0], compact: false },
];
export const FAM = {
  pow: { f: (n, x) => x ** n, sup: (n, a, b) => Math.max(Math.abs(a) ** n, Math.abs(b) ** n) },
  exp: { f: (n, x) => n * x * Math.exp(-n * x), sup: (n, a, b) => (a <= 1 / n && 1 / n <= b ? 1 / Math.E : Math.max(n * a * Math.exp(-n * a), n * b * Math.exp(-n * b))) },
  bump: { f: (n, x) => tent(x - n), sup: (n, a, b) => (n < a ? tent(a - n) : n > b ? tent(b - n) : 1) },
};
/** y* > 1 with y e^{-y} = eps. */
export const lateRoot = (eps) => { let a = 1, b = 60; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (m * Math.exp(-m) > eps) a = m; else b = m; } return b; };
const up = (x) => Math.ceil(x - 1e-9);
/** Waiting time: the least N ≥ 1 with |f_n(x) − lim| ≤ eps for all n ≥ N. Infinity if f_n(x) has no limit. */
export function wait(fam, x, eps, y = lateRoot(eps)) {
  if (fam === 'pow') { const a = Math.abs(x); if (x === 1 || a === 0) return 1; if (a >= 1) return Infinity; return Math.max(1, up(Math.log(eps) / Math.log(a))); }
  if (fam === 'exp') return x === 0 ? 1 : x >= y ? 1 : Math.max(1, up(y / x));
  return Math.max(1, up(x + 1 - eps)); // the last bad n is the greatest whole number below x + 1 − eps
}
/** Least N with sup over [a,b] of |f_n| ≤ eps from N on; the sup there is taken at one known end. */
export const waitSet = (fam, a, b, eps) => (fam === 'pow' ? Math.max(wait('pow', a, eps), wait('pow', b, eps)) : fam === 'exp' ? (a === 0 ? Infinity : wait('exp', a, eps)) : wait('bump', b, eps));

/* The boxes S(K_i, U_i): f fixed, K = [0.2, 0.8] cut into m pieces, U_i the open interval of half-width eps/2 about f(middle of K_i) */
export const K0 = [0.2, 0.8];
export const boxF = (x) => 0.55 * Math.sin(5 * x) + 0.25 * Math.cos(11 * x);
export function boxes(m, eps) {
  const [a, b] = K0, h = (b - a) / m; return range(m, (i) => { const x0 = a + i * h, x1 = x0 + h, c = boxF((x0 + x1) / 2); let off = 0; for (let j = 0; j <= 60; j++) off = Math.max(off, Math.abs(boxF(x0 + (h * j) / 60) - c)); return { x0, x1, lo: c - eps / 2, hi: c + eps / 2, off, holds: off < eps / 2 }; });
}
export const piecesNeeded = (eps) => { for (let m = 1; m < 400; m++) if (boxes(m, eps).every((b) => b.holds)) return m; return null; };
/** Another function: f plus a wave of size s on K, plus something large that starts only outside K. */
export const boxG = (x, s, far) => boxF(x) + s * Math.sin(23 * x + 0.4) + far * (x < K0[0] ? (K0[0] - x) * 5 : x > K0[1] ? (K0[1] - x) * 5 : 0);

/* ═══ 7.8 Ascoli ═══ */
/** f_n(x) = ½ sin 2π(x + n√2) + A_n sin 2πnx with A_n = min(½, (M−π)/(2πn)). Every slope is at most M. M = Infinity: A_n = ½. */
export const amplitude = (n, M) => (M === Infinity ? 0.5 : Math.min(0.5, (M - Math.PI) / (2 * Math.PI * n)));
export const wave = (n, M, x) => 0.5 * Math.sin(2 * Math.PI * (x + ((n * Math.SQRT2) % 1))) + amplitude(n, M) * Math.sin(2 * Math.PI * ((n * x) % 1));
export const POOL = 8000, LEVELS = 6, height = (k) => 2 ** (1 - k); // window height 1, ½, ¼, …
/** Number of equal steps of [0,1] at level k. With a slope limit M the steps are so short that M·h ≤ height. */
export const steps = (k, M) => (M === Infinity ? 2 ** (k + 2) : 2 ** Math.ceil(Math.log2(M / height(k)) - 1e-12));
/** Extraction: at every level read the functions at the grid points, note the window each value falls in, keep the fullest class; the
 *  k-th pick is the first survivor after the pick before it. */
export function extract(M) {
  let S = Int32Array.from(range(POOL, (i) => i + 1)), last = 0; const out = [], turn = new Float64Array(POOL + 1), amp = new Float64Array(POOL + 1); for (let n = 1; n <= POOL; n++) { turn[n] = (n * Math.SQRT2) % 1; amp[n] = amplitude(n, M); }
  const value = (n, j, N) => 0.5 * Math.sin(2 * Math.PI * (j / N + turn[n])) + amp[n] * Math.sin((2 * Math.PI * ((n * j) % N)) / N);
  for (let k = 1; k <= LEVELS; k++) {
    const H = height(k), N = steps(k, M), count = new Int32Array(Math.ceil(2 / H) + 1), of = new Int16Array(S.length);
    for (let j = 0; j <= N && S.length > 1; j++) { // one grid point after the other: keep the fullest window
      count.fill(0); for (let i = 0; i < S.length; i++) count[(of[i] = Math.floor((value(S[i], j, N) + 1) / H))]++;
      let best = 0; for (let c = 1; c < count.length; c++) if (count[c] > count[best]) best = c;
      S = S.filter((_, i) => of[i] === best);
    }
    const pick = S.find((n) => n > last); if (!pick) break; last = pick; out.push({ k, H, N, S, pick, code: range(N + 1, (j) => Math.floor((value(pick, j, N) + 1) / H)) });
  }
  return out;
}
/** For every pick: greatest distance to a later pick over 8,192 points; never more than the true sup distance. 8191 is prime, so no wave is hit at its zeros only. */
export function spreads(list, M, G = 8191) {
  const curves = list.map((n) => { const t = (n * Math.SQRT2) % 1, a = amplitude(n, M), w = new Float64Array(G + 1); for (let i = 0; i <= G; i++) w[i] = 0.5 * Math.sin(2 * Math.PI * (i / G + t)) + a * Math.sin((2 * Math.PI * ((n * i) % G)) / G); return w; });
  return curves.slice(0, -1).map((u, p) => { let s = 0; for (const w of curves.slice(p + 1)) for (let i = 0; i <= G; i++) { const d = Math.abs(u[i] - w[i]); if (d > s) s = d; } return s; });
}
/** Exact sup distances for the three ways to lose compactness. */
export const lost = {
  steep: { f: (n, x) => x ** n, d: (n, m) => { if (n === m) return 0; const [a, b] = n < m ? [n, m] : [m, n], t = Math.log(a / b) / (b - a); return Math.exp(a * t) - Math.exp(b * t); }, delta: (n, e) => -Math.expm1(Math.log1p(-e) / n) },
  runaway: { f: (n) => n, d: (n, m) => Math.abs(n - m), delta: () => Infinity },
  bump: { f: (n, x) => tent(x - n), d: (n, m) => (n === m ? 0 : 1), delta: (n, e) => e },
};
/** Zigzags from 0 on [0,1] with m steps, slope ±M: two of them differ by 2M/m at least. */
export const zigzag = (bits, m, M) => { const y = [0]; for (let i = 0; i < m; i++) y.push(y[i] + (((bits >> i) & 1 ? 1 : -1) * M) / m); return y; };
/** Most steps m with 2M/m > 2ε, for M = a/2 and ε = b/20: whole-number arithmetic. m < 10a/b. */
export const zigzagSteps = (a, b) => Math.ceil((10 * a) / b) - 1;

/* ═══ 7.16 addresses ═══ */
export const BITS = 12;
export const cantorPoint = (w) => w.reduce((s, b, i) => s + (2 * b) / 3 ** (i + 1), 0);
export const cantorCell = (w) => { const a = cantorPoint(w); return [a, a + 3 ** -w.length]; };
/** The same address in a Cantor set whose pieces keep 0.44 of their length instead of 1/3: narrower gaps, so that deep pieces can be seen. */
export const WIDE = 0.44, wideCell = (w) => { let a = 0, l = 1; for (const b of w) { if (b) a += l * (1 - WIDE); l *= WIDE; } return [a, a + l]; };
/** Address of the point of C nearest to x, to BITS places; after them the address has zeros only. */
export function addressOf(x) { let lo = 0, w = 1; const out = []; for (let i = 0; i < BITS; i++) { w /= 3; const b = x >= lo + 1.5 * w ? 1 : 0; if (b) lo += 2 * w; out.push(b); } return out; }
/** Odd bits give x, even bits give y (an endless address is cut here: the rest is zeros). */
export const toSquare = (w) => { let x = 0, y = 0; w.forEach((b, i) => { if (i % 2) y += b * 2 ** -((i + 1) / 2); else x += b * 2 ** -(i / 2 + 1); }); return [x, y]; };
/** The cell of the square of a finite address: [x0, y0, x1, y1]. */
export const squareCell = (w) => { const [x, y] = toSquare(w), a = 2 ** -Math.ceil(w.length / 2), b = 2 ** -Math.floor(w.length / 2); return [x, y, x + a, y + b]; };
export const common = (a, b) => { let k = 0; while (k < a.length && a[k] === b[k]) k++; return k; };
/** All addresses of a point with finite binary coordinates: each coordinate strictly between 0 and 1 has two. Endless tails are given as 'tail' bits per coordinate. */
export function addresses(p) {
  const n = BITS / 2, digits = (t) => { const v = Math.round(t * 2 ** n), out = []; const d = (u) => range(n, (i) => (u >> (n - 1 - i)) & 1); if (v < 2 ** n) out.push([d(v), 0]); if (v > 0) out.push([d(v - 1), 1]); return out; };
  return digits(p[0]).flatMap(([a, s]) => digits(p[1]).map(([b, t]) => ({ bits: range(BITS, (i) => (i % 2 ? b : a)[Math.floor(i / 2)]), tail: [s, t] })));
}
/** Point of C of an address with an endless periodic tail (x tail s, y tail t). */
export const tailPoint = ({ bits, tail: [s, t] }) => cantorPoint(bits) + (3 ** -bits.length * (s * 6 + t * 2)) / 8;

/* A set drawn on 16 × 16 closed cells: 8 bits decide the cell */
export const SIDE = 16, DEEP = 8;
export const cellIndex = (w) => { let i = 0, j = 0; for (let k = 0; k < DEEP; k++) { if (k % 2) j = 2 * j + w[k]; else i = 2 * i + w[k]; } return j * SIDE + i; };
/** live[k][word] tells whether the cell of a k-bit word contains a painted cell. */
export function liveTree(paint) { const live = [new Uint8Array(1 << DEEP)]; for (let q = 0; q < 1 << DEEP; q++) live[0][q] = paint[cellIndex(range(DEEP, (i) => (q >> (DEEP - 1 - i)) & 1))] ? 1 : 0; for (let k = DEEP - 1; k >= 0; k--) { const b = live[0], a = new Uint8Array(1 << k); for (let q = 0; q < a.length; q++) a[q] = b[2 * q] | b[2 * q + 1]; live.unshift(a); } return live; }
/** Follow the wanted address; where the wanted half has no painted cell, take the other. Depends on the first k bits only for the first k bits. */
export function retract(live, w) { if (!live[0][0]) return null; let q = 0; const out = []; w.forEach((b, i) => { if (i < DEEP) { let c = b; if (!live[i + 1][2 * q + c]) c = 1 - c; q = 2 * q + c; out.push(c); } else out.push(b); }); return out; }
export const SHAPES = {
  ring: (i, j) => { const r = Math.hypot(i - 7.5, j - 7.5); return r > 4.6 && r < 7.4; },
  two: (i, j) => (i < 5 && j < 6) || (i > 9 && j > 8 && i < 15),
  letter: (i, j) => (i >= 3 && i <= 5 && j >= 1 && j <= 14) || (j >= 12 && j <= 14 && i >= 3 && i <= 12) || (j >= 7 && j <= 9 && i >= 3 && i <= 10),
  cell: (i, j) => i === 10 && j === 5,
};
export const painted = (f) => Uint8Array.from(range(SIDE * SIDE, (q) => (f(q % SIDE, Math.floor(q / SIDE)) ? 1 : 0)));
/** Number of connected pieces (closed cells that share an edge or a corner touch). */
export function pieces(paint) { const seen = new Uint8Array(paint.length); let n = 0; paint.forEach((p, s) => { if (!p || seen[s]) return; n++; const st = [s]; seen[s] = 1; while (st.length) { const c = st.pop(), i = c % SIDE, j = (c - i) / SIDE; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x = i + a, y = j + b, t = y * SIDE + x; if (x >= 0 && y >= 0 && x < SIDE && y < SIDE && paint[t] && !seen[t]) { seen[t] = 1; st.push(t); } } } }); return n; }
