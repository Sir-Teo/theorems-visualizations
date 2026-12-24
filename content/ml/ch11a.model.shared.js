// Models for ML 11.1a, 11.1, 11.2 and 11.2a: step functions on a line, exact binomial sums, polynomial candidates. All pure functions; every draw is seeded.

export function random(seed) { // mulberry32
  let a = (seed * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const normals = (r) => { let spare = null; return () => { if (spare !== null) { const z = spare; spare = null; return z; } const u = Math.sqrt(-2 * Math.log(1 - r())), w = 2 * Math.PI * r(); spare = u * Math.sin(w); return u * Math.cos(w); }; };
export const argmin = (a) => { let k = 0; for (let i = 1; i < a.length; i++) if (a[i] < a[k]) k = i; return k; };

/* ── 11.1a: step functions with at most d changes of label ── */
export const label = (x, pieces) => Math.floor(x * pieces) % 2;
/** m points uniform on [0, 1], in order; each label is flipped with chance eta. */
export function drawLine(m, pieces, eta, r) {
  const x = Float64Array.from({ length: m }, () => r()).sort(), y = new Uint8Array(m);
  for (let i = 0; i < m; i++) y[i] = label(x[i], pieces) ^ (r() < eta ? 1 : 0);
  return { x, y };
}
/** Dynamic programme: wrong[d] is the least number of mistakes with at most d changes; fit(d) returns one minimiser as {first, cuts}, cuts = indices i where the label of point i differs from that of i − 1. */
export function ermAll(y, D) {
  const m = y.length, W = 2 * (D + 1), back = new Uint8Array(m * W); let c = new Int32Array(W), n = new Int32Array(W);
  for (let d = 0; d <= D; d++) { c[2 * d] = y[0]; c[2 * d + 1] = 1 - y[0]; }
  for (let i = 1; i < m; i++) {
    const a = y[i], b = 1 - a, o = i * W; n[0] = c[0] + a; n[1] = c[1] + b;
    for (let j = 2; j < W; j += 2) {
      const s0 = c[j - 1], s1 = c[j - 2], c0 = c[j], c1 = c[j + 1];
      if (s0 < c0) { back[o + j] = 1; n[j] = s0 + a; } else n[j] = c0 + a;
      if (s1 < c1) { back[o + j + 1] = 1; n[j + 1] = s1 + b; } else n[j + 1] = c1 + b;
    }
    [c, n] = [n, c];
  }
  const wrong = Int32Array.from({ length: D + 1 }, (_, d) => Math.min(c[2 * d], c[2 * d + 1])), last = Uint8Array.from({ length: D + 1 }, (_, d) => (c[2 * d + 1] < c[2 * d] ? 1 : 0));
  const fit = (d) => { let e = d, s = last[d]; const cuts = []; for (let i = m - 1; i > 0; i--) if (back[i * W + 2 * e + s]) { cuts.push(i); e--; s = 1 - s; } return { first: s, cuts: cuts.reverse() }; };
  return { wrong, fit };
}
/** The step function as {first, at}: label left of all changes, and the places of the changes, halfway between two points. */
export const steps = (x, fit) => ({ first: fit.first, at: fit.cuts.map((i) => (x[i - 1] + x[i]) / 2) });
export const says = (h, x) => { let lo = 0, hi = h.at.length; while (lo < hi) { const k = (lo + hi) >> 1; if (h.at[k] <= x) lo = k + 1; else hi = k; } return h.first ^ (lo & 1); };
/** Pieces of [0, 1] on which h differs from the target, as [from, to]. */
export function differ(h, pieces) {
  const out = []; let i = 0, j = 1, from = 0;
  while (from < 1) { const a = i < h.at.length ? h.at[i] : 1, b = j < pieces ? j / pieces : 1, to = Math.min(a, b, 1); if (to > from && (h.first ^ (i & 1)) !== ((j - 1) & 1)) { const q = out.at(-1); if (q && q[1] === from) q[1] = to; else out.push([from, to]); } if (a <= to) i++; if (b <= to) j++; if (to >= 1) break; from = to; }
  return out;
}
export const missed = (h, pieces) => differ(h, pieces).reduce((s, [a, b]) => s + b - a, 0);
/** Kearns, Mansour, Ng and Ron 1995, eq. (1): Vapnik's guaranteed risk with the log factor left out. e = training error, d = changes. Our choice: d = 0 pays like d = 1 (the formula tends to 0 there). */
export const thumb = (e, d, m) => { const k = Math.max(d, 1); return (k / m) * (1 + Math.sqrt(1 + (e * m) / k)); };
/** A penalty with a proof: VC dimension v = d + 1, weight 6/(π² v²), growth function at most (2em/v)^v. */
export const proved = (d, m, delta = 0.05) => { const v = d + 1, w = 6 / (Math.PI * v) ** 2; return Math.sqrt((8 * (v * Math.log(Math.max(2, (2 * Math.E * m) / v)) + Math.log(4 / (w * delta)))) / m); };
/** All rules on one sample. The hold-out rule trains on 80% and compares on 20%. */
export function select(m, pieces, eta, D, seed) {
  const r = random(seed), { x, y } = drawLine(m, pieces, eta, r), top = Math.min(D, m - 1), E = ermAll(y, top), train = Array.from(E.wrong, (k) => k / m), hs = train.map((_, d) => steps(x, E.fit(d))), miss = hs.map((h) => missed(h, pieces));
  const pen = { thumb: train.map((e, d) => thumb(e, d, m)), proved: train.map((e, d) => proved(d, m)) }, sum = (k) => train.map((e, d) => e + pen[k][d]);
  const nv = Math.round(m / 5), order = Array.from({ length: m }, (_, i) => i); for (let i = 0; i < nv; i++) { const j = i + Math.floor((m - i) * r()); [order[i], order[j]] = [order[j], order[i]]; }
  const held = new Uint8Array(m); for (let i = 0; i < nv; i++) held[order[i]] = 1; const xt = [], yt = [], xv = [], yv = []; for (let i = 0; i < m; i++) { (held[i] ? xv : xt).push(x[i]); (held[i] ? yv : yt).push(y[i]); }
  const F = ermAll(yt, Math.min(D, xt.length - 1)), ht = Array.from(F.wrong, (_, d) => steps(xt, F.fit(d))), val = ht.map((h) => { let k = 0; for (let i = 0; i < nv; i++) if (says(h, xv[i]) !== yv[i]) k++; return k / nv; }), heldMiss = ht.map((h) => missed(h, pieces)), heldTrain = Array.from(F.wrong, (k) => k / xt.length);
  const pick = { best: argmin(miss), thumb: argmin(sum('thumb')), proved: argmin(sum('proved')), hold: argmin(val), train: argmin(train) };
  const h = { best: hs[pick.best], thumb: hs[pick.thumb], proved: hs[pick.proved], hold: ht[pick.hold], train: hs[pick.train] }, off = { best: miss[pick.best], thumb: miss[pick.thumb], proved: miss[pick.proved], hold: heldMiss[pick.hold], train: miss[pick.train] };
  return { x, y, held, nv, train, pen, miss, val, heldMiss, heldTrain, pick, h, off };
}

/* ── 11.1 and 11.2: exact binomial sums ── */
/** Chances of k = 0..n successes. Built outwards from the largest term, then divided by the sum. */
export function binom(n, p) {
  const f = new Float64Array(n + 1); if (p <= 0) { f[0] = 1; return f; } if (p >= 1) { f[n] = 1; return f; }
  const c = Math.min(n, Math.floor((n + 1) * p)), q = p / (1 - p); f[c] = 1; let s = 1;
  for (let k = c; k < n; k++) { s += f[k + 1] = (f[k] * (n - k) * q) / (k + 1); if (!f[k + 1]) break; }
  for (let k = c; k > 0; k--) { s += f[k - 1] = (f[k] * k) / ((n - k + 1) * q); if (!f[k - 1]) break; }
  for (let k = 0; k <= n; k++) f[k] /= s; return f;
}
export const cumulate = (f) => { const F = new Float64Array(f.length); let s = 0; for (let i = 0; i < f.length; i++) F[i] = s += f[i]; return F; };
/** One draw from a table of cumulated chances. */
export const drawFrom = (F, r) => { const u = r() * F[F.length - 1]; let lo = 0, hi = F.length - 1; while (lo < hi) { const k = (lo + hi) >> 1; if (F[k] > u) hi = k; else lo = k + 1; } return lo; };
/** The half-width of the theorem for r candidates. */
export const half = (n, delta, r = 1) => Math.sqrt(Math.log((2 * r) / delta) / (2 * n));
/** Chance that |k/n − p| is larger than e. */
export const leaves = (f, p, e) => { const n = f.length - 1; let s = 0; for (let k = 0; k <= n; k++) if (Math.abs(k / n - p) > e + 1e-12) s += f[k]; return s; };
/** Smallest half-width around p that is left with chance at most delta. */
export function tight(f, p, delta) {
  const n = f.length - 1; let lo = 0, hi = n, s = 0, w = 1; // peel the farthest values off, both ends in step
  while (lo <= hi) { const a = Math.abs(p - lo / n), b = Math.abs(hi / n - p); w = Math.max(a, b); let t = 0; const tie = Math.abs(a - b) < 1e-12; if (tie || a > b) t += f[lo]; if ((tie || b > a) && hi !== lo) t += f[hi]; if (s + t > delta) return w; s += t; if (tie || a > b) lo++; if (tie || b > a) hi--; }
  return w;
}
/** ln n!, exact sums below 256, else Stirling. */
const LF = (() => { const a = [0]; for (let i = 1; i < 256; i++) a.push(a[i - 1] + Math.log(i)); return a; })();
export const lnFact = (n) => (n < 256 ? LF[n] : (n + 0.5) * Math.log(n) - n + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * n) - 1 / (360 * n ** 3));
/** P(K ≤ k) for K ~ Bin(n, p), summed from the term at k outwards; stops when the terms no longer count. */
export function below(k, n, p) {
  if (k >= n) return 1; if (k < 0) return 0; if (p <= 0) return 1; if (p >= 1) return 0;
  const q = p / (1 - p), up = k < n * p, start = up ? k : k + 1; let t = Math.exp(lnFact(n) - lnFact(start) - lnFact(n - start) + start * Math.log(p) + (n - start) * Math.log1p(-p)), s = 0;
  if (up) for (let i = k; i >= 0 && t > s * 1e-17; i--) { s += t; t *= i / ((n - i + 1) * q); } else for (let i = k + 1; i <= n && t > s * 1e-17; i++) { s += t; t *= ((n - i) * q) / (i + 1); }
  return up ? s : 1 - s;
}
const root = (g) => { let a = 0, b = 1; for (let i = 0; i < 44; i++) { const c = (a + b) / 2; if (g(c)) a = c; else b = c; } return (a + b) / 2; };
/** Clopper–Pearson: all error rates p for which neither tail beyond k has chance below delta/2. */
export const exactInterval = (k, n, delta) => [k === 0 ? 0 : root((p) => 1 - below(k - 1, n, p) < delta / 2), k === n ? 1 : root((p) => below(k, n, p) > delta / 2)];

/** Four ways to break a condition. Each returns the possible validation errors, their chances and the true risk. */
export function broken(kind, strength, m) {
  const list = (f, val, truth) => ({ value: Array.from(f, (_, k) => val(k)), chance: f, truth });
  if (kind === 'stored') return list(binom(m - Math.round((m * strength) / 100), 0.5), (k) => k / m, 0.5); // a share of the labels of V is stored, coins elsewhere
  if (kind === 'copies') return list(binom(m / strength, 0.3), (k) => (k * strength) / m, 0.3);
  if (kind === 'jolts') return list(binom(m, 1 / strength), (k) => (k * strength) / m, 1); // loss = strength with chance 1/strength
  // 'features': the best of `strength` coin features on m training points and V together, then scored on V. Of the T mistakes on 2m points, a hypergeometric number lies in V.
  const n = 2 * m, B = cumulate(binom(n, 0.5)), f = new Float64Array(m + 1);
  for (let t = 0; t <= n; t++) { const least = (1 - (t ? B[t - 1] : 0)) ** strength - (t === n ? 0 : Math.max(0, 1 - B[t]) ** strength); if (least < 1e-14) continue; for (let k = Math.max(0, t - m); k <= Math.min(t, m); k++) f[k] += least * Math.exp(lnFact(m) - lnFact(k) - lnFact(m - k) + lnFact(m) - lnFact(t - k) - lnFact(m - t + k) - lnFact(n) + lnFact(t) + lnFact(n - t)); }
  return list(f, (k) => k / m, 0.5);
}
export const outside = (b, e) => { let s = 0; b.value.forEach((x, k) => { if (Math.abs(x - b.truth) > e + 1e-12) s += b.chance[k]; }); return Math.min(1, s); };
export const within = (b, e) => { let s = 0; b.value.forEach((x, k) => { if (Math.abs(x - b.truth) <= e + 1e-12) s += b.chance[k]; }); return Math.min(1, s); };

/** Validation mistakes of n candidates that all have true error p, on validation sets of their own. */
export function tournament(n, m, p, seed) { const r = random(seed), F = cumulate(binom(m, p)), out = new Uint16Array(n); for (let i = 0; i < n; i++) out[i] = drawFrom(F, r); return out; }
/** Chances of the LOWEST count among r independent candidates. */
export const lowest = (f, r) => { const n = f.length, S = new Float64Array(n + 1); for (let k = n - 1; k >= 0; k--) S[k] = S[k + 1] + f[k]; const g = new Float64Array(n); for (let k = 0; k < n; k++) g[k] = Math.min(1, S[k]) ** r - Math.min(1, S[k + 1]) ** r; return g; };
/** One candidate with true error a against r independent rivals with error b: chance to be strictly lowest, to tie, to lose. */
export function duel(a, b, r, m) { const A = binom(m, a), L = lowest(binom(m, b), r); let above = 1, win = 0, tie = 0; for (let k = 0; k <= m; k++) { above -= L[k]; win += A[k] * Math.max(0, above); tie += A[k] * L[k]; } return { win, tie, lose: Math.max(0, 1 - win - tie) }; }

/* ── 11.2 and 11.2a: polynomials of degree 1 to 15 for a sine with noise ── */
export const TOP = 15, SIGMA = 0.3, truthAt = (x) => Math.sin(Math.PI * x);
/** Legendre polynomials P_0..P_D at x, written into row. */
export const legendre = (x, D, row) => { row[0] = 1; if (D) row[1] = x; for (let k = 1; k < D; k++) row[k + 1] = ((2 * k + 1) * x * row[k] - k * row[k - 1]) / (k + 1); return row; };
const table = (xs, D) => { const T = new Float64Array(xs.length * (D + 1)), row = new Float64Array(D + 1); for (let i = 0; i < xs.length; i++) { legendre(xs[i], D, row); T.set(row, i * (D + 1)); } return T; };
/** Least squares fits of all degrees 1..TOP at once: Gram–Schmidt (twice) on the Legendre columns. coef[d] holds d + 1 numbers. */
export function fitAll(xs, ys, D = TOP) {
  const m = xs.length, V = table(xs, D), Q = Array.from({ length: D + 1 }, (_, j) => { const q = new Float64Array(m); for (let i = 0; i < m; i++) q[i] = V[i * (D + 1) + j]; return q; }), R = Array.from({ length: D + 1 }, () => new Float64Array(D + 1)), b = new Float64Array(D + 1), res = Float64Array.from(ys), train = [], coef = [];
  for (let j = 0; j <= D; j++) {
    const q = Q[j]; for (let pass = 0; pass < 2; pass++) for (let k = 0; k < j; k++) { const u = Q[k]; let s = 0; for (let i = 0; i < m; i++) s += u[i] * q[i]; R[k][j] += s; for (let i = 0; i < m; i++) q[i] -= s * u[i]; }
    let n = 0; for (let i = 0; i < m; i++) n += q[i] * q[i]; n = Math.sqrt(n); R[j][j] = n; let s = 0; for (let i = 0; i < m; i++) { q[i] /= n; s += q[i] * res[i]; } b[j] = s; let e = 0; for (let i = 0; i < m; i++) { res[i] -= s * q[i]; e += res[i] * res[i]; } train.push(e / m);
    const c = new Float64Array(j + 1); for (let k = j; k >= 0; k--) { let t = b[k]; for (let l = k + 1; l <= j; l++) t -= R[k][l] * c[l]; c[k] = t / R[k][k]; } coef.push(c);
  }
  return { coef, train }; // train[d] = mean squared training error
}
/** Values of all fits at one x: out[d] for d = 0..TOP. */
export const evalAll = (coef, x, row = new Float64Array(coef.length)) => { legendre(x, coef.length - 1, row); return coef.map((c) => { let s = 0; for (let k = 0; k < c.length; k++) s += c[k] * row[k]; return s; }); };
/** ∫ sin(πx) P_k(x) dx over [−1, 1], by Gauss-free Simpson on a fine grid (error far below 1e-9). */
const SINE = (() => { const n = 4000, h = 2 / n, row = new Float64Array(TOP + 1), a = new Float64Array(TOP + 1); for (let i = 0; i <= n; i++) { const x = -1 + i * h, w = (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * (h / 3) * truthAt(x); legendre(x, TOP, row); for (let k = 0; k <= TOP; k++) a[k] += w * row[k]; } return a; })();
/** Exact mean squared error on a new example: σ² + ½∫(p − sin πx)² dx. */
export const risk = (c) => { let s = 0; for (let k = 0; k < c.length; k++) s += (c[k] * c[k]) / (2 * k + 1) - c[k] * SINE[k]; return SIGMA ** 2 + 0.5 + s; };
const Phi = (x) => { if (x < -8) return 0; if (x > 8) return 1; let s = x, t = x; if (Math.abs(x) < 6) { for (let k = 1; Math.abs(t) > 1e-17; k++) { t *= (x * x) / (2 * k + 1); s += t; } return 0.5 + (s * Math.exp(-x * x / 2)) / Math.sqrt(2 * Math.PI); } return x > 0 ? 1 : 0; }, phi = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
/** E min(1, (g + σZ)²) in closed form. */
export const clippedAt = (g) => { const a = (-1 - g) / SIGMA, b = (1 - g) / SIGMA, P = Phi(b) - Phi(a); return g * g * P + 2 * g * SIGMA * (phi(a) - phi(b)) + SIGMA ** 2 * (P + a * phi(a) - b * phi(b)) + 1 - P; };
const CLIP = Float64Array.from({ length: 1601 }, (_, i) => clippedAt(i / 500)), clipped = (g) => { const t = Math.abs(g) * 500; if (t >= 1600) return 1; const i = Math.floor(t); return CLIP[i] + (t - i) * (CLIP[i + 1] - CLIP[i]); };
const NODES = 400, GRID = table(Array.from({ length: NODES }, (_, i) => -1 + (2 * i + 1) / NODES), TOP), GOAL = Float64Array.from({ length: NODES }, (_, i) => truthAt(-1 + (2 * i + 1) / NODES));
/** Mean clipped loss on a new example, for all fits. */
export const clippedRisk = (coef) => coef.map((c) => { let s = 0; for (let i = 0; i < NODES; i++) { let p = 0; const o = i * (TOP + 1); for (let k = 0; k < c.length; k++) p += c[k] * GRID[o + k]; s += clipped(p - GOAL[i]); } return s / NODES; });
export const drawSine = (m, r, z) => { const x = new Float64Array(m), y = new Float64Array(m); for (let i = 0; i < m; i++) { x[i] = 2 * r() - 1; y[i] = truthAt(x[i]) + SIGMA * z(); } return { x, y }; };
/** Mean validation loss of every fit, plain and clipped. */
export function scores(coef, V) {
  const plain = new Float64Array(coef.length), cut = new Float64Array(coef.length), row = new Float64Array(coef.length), n = V.x.length;
  for (let i = 0; i < n; i++) { legendre(V.x[i], coef.length - 1, row); for (let d = 0; d < coef.length; d++) { const c = coef[d]; let p = 0; for (let k = 0; k < c.length; k++) p += c[k] * row[k]; const e = (V.y[i] - p) ** 2; plain[d] += e; cut[d] += e < 1 ? e : 1; } }
  return { plain: Array.from(plain, (s) => s / n), cut: Array.from(cut, (s) => s / n) };
}
/** One experiment: m training and mv validation points. Index d = degree in every list; entry 0 is not a candidate. */
export function polyRun(m, mv, seed, withClip = true) { const r = random(seed), z = normals(r), S = drawSine(m, r, z), F = fitAll(S.x, S.y), V = drawSine(mv, r, z), s = scores(F.coef, V); return { S, V, coef: F.coef, train: F.train, val: s.plain, valCut: s.cut, risk: F.coef.map(risk), riskCut: withClip ? clippedRisk(F.coef) : null }; }
/** Degree of the lowest entry among the given degrees. */
export const winner = (list, degrees) => degrees.reduce((b, d) => (list[d] < list[b] ? d : b), degrees[0]);
/** Falls (or stays), then rises (or stays): one valley at most. */
export const oneValley = (list) => { let up = false; for (let i = 1; i < list.length; i++) { if (list[i] > list[i - 1]) up = true; else if (up && list[i] < list[i - 1]) return false; } return true; };
