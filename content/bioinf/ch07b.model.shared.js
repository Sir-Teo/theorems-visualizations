// Models for BIOINF 7.4 to 7.6: merging frozen groups, guide trees, refinement, exact three-way alignment, simulated families, profile HMM training.
// Everything here MINIMISES a cost. For proteins the cost is minus the BLOSUM62 score, so a printed "score" is minus the cost.
import { AA, B62, aaIndex } from './ch02.shared.js';
import { BG } from './ch03.shared.js';

export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(n ? a + ((b - a) * i) / n : a, i));
export function rng(s) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

/* ── rows, costs, merging ── A row is an array of letter codes; code K is the gap sign. */
export const DNA = 'ACGT';
/** Cost table over K letters and the gap sign (last index). Gap against gap is 0. */
export function table(K, cost, gap) { const C = Array.from({ length: K + 1 }, (_, a) => Float64Array.from({ length: K + 1 }, (_, b) => (a === K && b === K ? 0 : a === K || b === K ? gap : cost(a, b)))); C.gap = K; return C; }
export const unit = (gap = 1, mismatch = 1) => table(4, (a, b) => (a === b ? 0 : mismatch), gap);
export const blosum = (gap) => table(20, (a, b) => -B62[a][b], gap);
export const codes = (s, alphabet = DNA) => [...s].map((c) => { const i = alphabet.indexOf(c); return i < 0 ? alphabet.length : i; });
export const protein = (s) => [...s].map((c) => aaIndex(c) ?? 20);
export const letters = (row, alphabet = DNA) => row.map((x) => alphabet[x] ?? '–').join('');

/** The dynamic programming table of one merge: two frozen groups of rows, only the cross pairs are charged. Forward costs, step costs. */
function board(A, B, C) {
  const n = A[0].length, m = B[0].length, G = C.gap, W = m + 1, F = new Float64Array((n + 1) * W), S = new Float64Array(n * m), up = new Float64Array(n), left = new Float64Array(m);
  const w = new Float64Array(m * (G + 1)); for (let j = 0; j < m; j++) { let g = 0; for (const r of B) { const c = C[r[j]]; g += c[G]; for (let a = 0; a <= G; a++) w[j * (G + 1) + a] += c[a]; } left[j] = g * A.length; }
  const count = new Int32Array(G + 1);
  for (let i = 0; i < n; i++) { count.fill(0); for (const r of A) count[r[i]]++; let g = 0; const o = i * m; for (let a = 0; a <= G; a++) { const k = count[a]; if (!k) continue; g += k * C[a][G]; for (let j = 0, q = a; j < m; j++, q += G + 1) S[o + j] += k * w[q]; } up[i] = g * B.length; }
  for (let i = 1; i <= n; i++) F[i * W] = F[(i - 1) * W] + up[i - 1]; for (let j = 1; j <= m; j++) F[j] = F[j - 1] + left[j - 1];
  for (let i = 1; i <= n; i++) { const u = up[i - 1]; let e = F[i * W]; for (let j = 1, p = i * W + 1, c = (i - 1) * m; j <= m; j++, p++, c++) { let v = F[p - W - 1] + S[c], q = F[p - W] + u; if (q < v) v = q; q = e + left[j - 1]; if (q < v) v = q; F[p] = e = v; } }
  return { n, m, W, F, S, up, left, G };
}
const build = (A, B, path, G) => ({ A: A.map((r) => { let i = 0; return path.map((t) => (t === 2 ? G : r[i++])); }), B: B.map((r) => { let j = 0; return path.map((t) => (t === 1 ? G : r[j++])); }), path });
/** Best merge of two frozen groups. Path letters: 0 both, 1 only A (whole gap column in B), 2 only B. Ties, walking back from the end: both, only A, only B. */
export function merge(A, B, C) {
  const { n, m, W, F, S, up, left, G } = board(A, B, C), path = []; let i = n, j = m;
  while (i || j) { const p = i * W + j; if (i && j && F[p] === F[p - W - 1] + S[(i - 1) * m + j - 1]) { path.push(0); i--; j--; } else if (i && F[p] === F[p - W] + up[i - 1]) { path.push(1); i--; } else { if (F[p] !== F[p - 1] + left[j - 1]) throw Error('no way back'); path.push(2); j--; } }
  path.reverse(); return { cost: F[n * W + m], ...build(A, B, path, G) };
}
/** Every best merge, in a fixed order; the first is the one that `merge` returns. For short rows only. */
export function merges(A, B, C) {
  const { n, m, W, F, S, up, left, G } = board(A, B, C), out = [], path = [];
  const walk = (i, j) => { if (!i && !j) { out.push(build(A, B, [...path].reverse(), G)); return; } const p = i * W + j, go = (t, a, b) => { path.push(t); walk(a, b); path.pop(); };
    if (i && j && F[p] === F[p - W - 1] + S[(i - 1) * m + j - 1]) go(0, i - 1, j - 1); if (i && F[p] === F[p - W] + up[i - 1]) go(1, i - 1, j); if (j && F[p] === F[p - 1] + left[j - 1]) go(2, i, j - 1); };
  walk(n, m); return { cost: F[n * W + m], list: out };
}
/** Cost of the best alignment of two single rows, two lines of memory. */
export function pairCost(a, b, C) { const m = b.length, g = C[C.gap][0]; let F = Float64Array.from({ length: m + 1 }, (_, j) => j * g), H = new Float64Array(m + 1); for (let i = 0; i < a.length; i++) { const c = C[a[i]]; H[0] = F[0] + g; for (let j = 1; j <= m; j++) { let v = F[j - 1] + c[b[j - 1]], q = F[j] + g; if (q < v) v = q; q = H[j - 1] + g; if (q < v) v = q; H[j] = v; } [F, H] = [H, F]; } return F[m]; }
/** Sum-of-pairs cost over all rows, or only the pairs between two sets of row numbers. */
export function sp(M, C, one = null, two = null) { let s = 0; const add = (r, q) => { for (let c = 0; c < r.length; c++) s += C[r[c]][q[c]]; }; if (one) one.forEach((i) => two.forEach((j) => add(M[i], M[j]))); else for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) add(M[i], M[j]); return s; }
export const tidy = (M, G) => { const keep = seq(0, M[0].length - 1, M[0].length - 1, (x) => M.some((r) => r[x] !== G)); return M.map((r) => r.filter((_, c) => keep[c])); };
export const distances = (rows, C) => { const D = rows.map(() => new Float64Array(rows.length)); for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) D[i][j] = D[j][i] = pairCost(rows[i], rows[j], C); return D; };
/** Average linkage. Nodes 0..n-1 are leaves, node n+k is made by the k-th merge [left, right, mean distance]. */
export function averageLinkage(D) {
  const n = D.length; let live = seq(0, n - 1, n - 1, (i) => ({ id: i, size: 1, d: Float64Array.from({ length: 2 * n }, (_, j) => (j < n ? D[i][j] : 0)) })); const out = [];
  while (live.length > 1) { let b = Infinity, x = 0, y = 1; for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const d = live[i].d[live[j].id]; if (d < b - 1e-9) { b = d; x = i; y = j; } }
    const p = live[x], q = live[y], id = n + out.length, z = { id, size: p.size + q.size, d: new Float64Array(2 * n) }; out.push([p.id, q.id, b]); live = live.filter((_, i) => i !== x && i !== y); for (const r of live) r.d[id] = z.d[r.id] = (p.size * p.d[r.id] + q.size * q.d[r.id]) / z.size; live.push(z); }
  return out;
}
export const chain = (order) => order.slice(1).map((o, k) => [k ? order.length + k - 1 : order[0], o, 0]);
/** Aligns up the tree. Each step keeps the group: row numbers `ix` in the order of its rows, and where this merge opened gap columns. */
export function progressive(rows, tree, C) { return climb(rows, tree, C).more(tree.length); }
/** The same in slices: `more(k)` makes the next k merges; when all are done `M` holds the rows in their own order. */
export function climb(rows, tree, C) {
  const node = rows.map((r, i) => ({ ix: [i], M: [r] })), run = { M: null, nodes: [], more(times = 1) { while (times-- > 0 && !run.M) { const [a, b] = tree[run.nodes.length], p = node[a], q = node[b], r = merge(p.M, q.M, C), z = { ix: [...p.ix, ...q.ix], M: [...r.A, ...r.B], path: r.path, cross: r.cost, split: p.ix.length, from: [a, b] }; node.push(z); run.nodes.push(z); if (run.nodes.length === tree.length) { run.M = []; z.ix.forEach((o, k) => { run.M[o] = z.M[k]; }); } } return run; } }; return run;
}
/** A random order of n rows. */
export function shuffled(n, seed) { const r = rng(seed * 101), o = seq(0, n - 1, n - 1); for (let i = n - 1; i; i--) { const j = (r() * (i + 1)) | 0; [o[i], o[j]] = [o[j], o[i]]; } return o; }
/** Takes row i out and realigns it to the frozen rest; `all` returns every best result. */
export function realign(M, i, C, all = false) { const rest = tidy(M.filter((_, q) => q !== i), C.gap), one = tidy([M[i]], C.gap), put = (r) => { const N = [...r.A]; N.splice(i, 0, r.B[0]); return N; }; return all ? merges(rest, one, C).list.map(put) : put(merge(rest, one, C)); }
/** Leave-one-out rounds that keep only improvements, until no row brings one (the row just realigned needs no second look). */
export function refine(M, C) { let cost = sp(M, C); const trail = [cost], from = M; for (let i = 0, idle = 0; idle < M.length; i = (i + 1) % M.length) { const N = realign(M, i, C), c = sp(N, C); idle++; if (c < cost) { M = N; cost = c; idle = 1; trail.push(c); } } return { M, cost, trail, from }; }
/** Exact three-way alignment by the full table. Path steps are bit masks: bit q set, row q has a letter. */
export function exact3(s, C) {
  const [x, y, z] = s, G = C.gap, a = x.length + 1, b = y.length + 1, c = z.length + 1, F = new Float64Array(a * b * c).fill(Infinity), K = new Uint8Array(a * b * c), jump = seq(0, 7, 7, (m) => (m & 1 ? b * c : 0) + (m & 2 ? c : 0) + (m & 4 ? 1 : 0)); F[0] = 0;
  for (let i = 0, p = 0; i < a; i++) for (let j = 0; j < b; j++) for (let k = 0; k < c; k++, p++) { if (!p) continue; const u = i ? x[i - 1] : G, v = j ? y[j - 1] : G, w = k ? z[k - 1] : G, uv = C[u][v], uw = C[u][w], vw = C[v][w], ug = C[u][G], vg = C[v][G], wg = C[w][G]; let best = Infinity, how = 0; const put = (m, e) => { const t = F[p - jump[m]] + e; if (t < best) { best = t; how = m; } };
    if (i && j && k) put(7, uv + uw + vw); if (i && j) put(3, uv + ug + vg); if (i && k) put(5, uw + ug + wg); if (j && k) put(6, vw + vg + wg); if (i) put(1, 2 * ug); if (j) put(2, 2 * vg); if (k) put(4, 2 * wg); F[p] = best; K[p] = how; }
  let p = F.length - 1; const path = []; while (p) { path.push(K[p]); p -= jump[K[p]]; } path.reverse(); return { cost: F[F.length - 1], path, M: unpack(s, path, G), cells: F.length };
}
export const unpack = (s, path, G) => s.map((r, q) => { let i = 0; return path.map((m) => (m & (1 << q) ? r[i++] : G)); });

/* ── how much of a reference is recovered ── A label per letter: equal labels in two rows mean that the reference puts them in one column; 0 means "not judged". */
export function recovered(M, labels, G) {
  let hit = 0, all = 0; const n = M.length, at = M.map((r) => { const o = []; r.forEach((x, c) => { if (x !== G) o.push(c); }); return o; }), top = Math.max(...labels.flat()) + 1, where = labels.map((l, i) => { const w = new Int32Array(top).fill(-1); l.forEach((t, k) => { if (t) w[t] = at[i][k]; }); return w; });
  const byLabel = new Float64Array(top), total = new Float64Array(top); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let t = 1; t < top; t++) if (where[i][t] >= 0 && where[j][t] >= 0) { total[t]++; if (where[i][t] === where[j][t]) byLabel[t]++; } for (let t = 1; t < top; t++) { hit += byLabel[t]; all += total[t]; } return { share: all ? hit / all : 1, hit, all, byLabel, total };
}
/** Reference labels of a curated alignment written with '-' or '.': column number + 1 where at least half of the rows have a letter, otherwise 0. */
export function curated(texts) { const n = texts.length, width = texts[0].length, full = seq(0, width - 1, width - 1, (c) => texts.filter((t) => /[A-Z]/.test(t[c])).length >= n / 2); let k = 0; const name = full.map((f) => (f ? ++k : 0)); return { columns: k, labels: texts.map((t) => [...t].flatMap((ch, c) => (/[A-Z]/.test(ch) ? [name[c]] : []))), rows: texts.map((t) => protein(t.replace(/[^A-Z]/g, ''))) }; }

/* ── families of four with a known history ── ((1,2),(3,4)): 60 letters at the root, every branch alike. */
export const FAMILY = { long: 60, trueTree: [[0, 1], [2, 3], [4, 5]], wrongTree: [[0, 2], [1, 3], [4, 5]] };
export function family(p, seed) {
  const r = rng(seed * 7919 + 13); for (let i = 0; i < 5; i++) r(); let id = FAMILY.long; const root = seq(1, FAMILY.long, FAMILY.long - 1, (t) => [(r() * 4) | 0, t]);
  const evolve = (s) => { const o = []; for (const [c, t] of s) { if (r() < p / 8) continue; o.push([r() < p ? (c + 1 + ((r() * 3) | 0)) % 4 : c, t]); if (r() < p / 8) o.push([(r() * 4) | 0, ++id]); } return o; };
  const x = evolve(root), y = evolve(root), leaves = [evolve(x), evolve(x), evolve(y), evolve(y)]; return { rows: leaves.map((l) => l.map((z) => z[0])), labels: leaves.map((l) => l.map((z) => z[1])) };
}
export const HISTORY = unit(2, 1);
export function trial(p, seed, other = 'wrong') { const f = family(p, seed), t = other === 'wrong' ? FAMILY.wrongTree : averageLinkage(distances(f.rows, HISTORY)), a = progressive(f.rows, FAMILY.trueTree, HISTORY).M, b = progressive(f.rows, t, HISTORY).M; return { ...f, a, b, tree: t, accA: recovered(a, f.labels, 4).share, accB: recovered(b, f.labels, 4).share, costA: sp(a, HISTORY), costB: sp(b, HISTORY) }; }
export function repair(p, seed) { const f = family(p, seed), a = progressive(f.rows, FAMILY.trueTree, HISTORY).M, r = refine(a, HISTORY); return { ...f, a, b: r.M, accA: recovered(a, f.labels, 4).share, accB: recovered(r.M, f.labels, 4).share, costA: r.trail[0], costB: r.cost }; }

/* ── profile HMM ── Odds against the background, so numbers stay in range; insert states emit the background. States: 0 match, 1 insert, 2 delete. */
const PRIOR = [[0.9, 0.05, 0.05], [0.6, 0.35, 0.05], [0.6, 0.05, 0.35]], K = 20;
/** t[(k*3+q)*3+c]: from state q of node k to match k+1, insert k, delete k+1; at the last node, column 0 means the end. */
const blank = (M) => ({ M, e: new Float64Array((M + 1) * K), t: new Float64Array((M + 1) * 9) });
export function randomModel(M, seed, noise = 0.3) {
  const r = rng(seed), h = blank(M), nz = (v) => { const w = v.map((x) => x * Math.exp(noise * (r() * 2 - 1) * 2)), s = w.reduce((a, b) => a + b); return w.map((x) => x / s); };
  for (let k = 0; k <= M; k++) { h.e.set(nz([...BG]), k * K); for (let q = 0; q < 3; q++) h.t.set(nz(PRIOR[q]), (k * 3 + q) * 3); } for (let q = 0; q < 3; q++) { const o = (M * 3 + q) * 3, s = h.t[o] + h.t[o + 1]; h.t[o] /= s; h.t[o + 1] /= s; h.t[o + 2] = 0; } return h;
}
const update = (M, E, T, A) => { const h = blank(M); for (let k = 1; k <= M; k++) { let s = A; for (let a = 0; a < K; a++) s += E[k * K + a]; for (let a = 0; a < K; a++) h.e[k * K + a] = (E[k * K + a] + A * BG[a]) / s; } h.e.set(BG, 0); for (let k = 0; k <= M; k++) for (let q = 0; q < 3; q++) { const o = (k * 3 + q) * 3; let s = 0; const v = [0, 1, 2].map((c) => { const x = T[o + c] + (k === M && c === 2 ? 0 : 5 * PRIOR[q][c]); s += x; return x; }); v.forEach((x, c) => { h.t[o + c] = x / s; }); } return h; };
/** One Baum–Welch step over all paths. A: pseudocount weight of the letters (that of the transitions is 5). Returns the new model and, for the OLD one, the log-odds of the data and the objective that must rise. */
export function emStep(h, X, A) {
  const { M, e, t } = h, E = new Float64Array(e.length), T = new Float64Array(t.length); let L = 0;
  for (const x of X) {
    const n = x.length, W = n + 1, size = (M + 2) * W, f = [0, 1, 2].map(() => new Float64Array(size)), b = [0, 1, 2].map(() => new Float64Array(size)), [f0, f1, f2] = f, [b0, b1, b2] = b, od = new Float64Array(size); for (let k = 1; k <= M; k++) for (let i = 1; i <= n; i++) od[k * W + i] = e[k * K + x[i - 1]] / BG[x[i - 1]]; f0[0] = 1;
    for (let k = 0; k <= M; k++) { const o = k * 9, u = o - 9; for (let i = 0; i <= n; i++) { const p = k * W + i, r = p - W; if (k && i) f0[p] = od[p] * (f0[r - 1] * t[u] + f1[r - 1] * t[u + 3] + f2[r - 1] * t[u + 6]); if (k) f2[p] = f0[r] * t[u + 2] + f1[r] * t[u + 5] + f2[r] * t[u + 8]; if (i) f1[p] = f0[p - 1] * t[o + 1] + f1[p - 1] * t[o + 4] + f2[p - 1] * t[o + 7]; } }
    const z = M * W + n, o = M * 9, Z = f0[z] * t[o] + f1[z] * t[o + 3] + f2[z] * t[o + 6]; L += Math.log(Z);
    for (let k = M; k >= 0; k--) for (let i = n; i >= 0; i--) { const p = k * W + i, u = k * 9, m = k < M && i < n ? od[p + W + 1] * b0[p + W + 1] : k === M && i === n ? 1 : 0, d = k < M ? b2[p + W] : 0, g = i < n ? b1[p + 1] : 0;
      b0[p] = t[u] * m + t[u + 1] * g + t[u + 2] * d; b1[p] = t[u + 3] * m + t[u + 4] * g + t[u + 5] * d; b2[p] = t[u + 6] * m + t[u + 7] * g + t[u + 8] * d;
      for (let q = 0; q < 3; q++) { const v = f[q][p] / Z; if (v) { const w = u + 3 * q; T[w] += v * t[w] * m; T[w + 1] += v * t[w + 1] * g; T[w + 2] += v * t[w + 2] * d; } } if (k && i) E[k * K + x[i - 1]] += (f0[p] * b0[p]) / Z; }
  }
  let prior = 0; for (let k = 1; k <= M; k++) for (let a = 0; a < K; a++) prior += A * BG[a] * Math.log(e[k * K + a] / BG[a]); for (let k = 0; k <= M; k++) for (let q = 0; q < 3; q++) for (let c = 0; c < 3; c++) { const v = t[k * 9 + q * 3 + c]; if (v) prior += 5 * PRIOR[q][c] * Math.log(v); }
  return { next: update(M, E, T, A), plain: L, goal: L + prior };
}
/** Most probable path. Per letter: match state k > 0, or −(k + 1) for the insert state after match state k. */
export function bestPath(h, x) {
  const { M, e, t } = h, n = x.length, W = n + 1, V = [0, 1, 2].map(() => new Float64Array((M + 1) * W).fill(-Infinity)), B = [0, 1, 2].map(() => new Uint8Array((M + 1) * W)), lt = t.map(Math.log); V[0][0] = 0;
  const from = (p, k, c) => { let b = 0, v = -Infinity; for (let q = 0; q < 3; q++) { const u = V[q][p] + lt[k * 9 + q * 3 + c]; if (u > v) { v = u; b = q; } } return [v, b]; };
  for (let k = 0; k <= M; k++) for (let i = 0; i <= n; i++) { const p = k * W + i; if (k && i) { const [v, b] = from(p - W - 1, k - 1, 0); V[0][p] = v + Math.log(e[k * K + x[i - 1]] / BG[x[i - 1]]); B[0][p] = b; } if (k) { const [v, b] = from(p - W, k - 1, 2); V[2][p] = v; B[2][p] = b; } if (i) { const [v, b] = from(p - 1, k, 1); V[1][p] = v; B[1][p] = b; } }
  let [, q] = from(M * W + n, M, 0), k = M, i = n; const a = new Array(n); while (k || i) { const b = B[q][k * W + i]; if (q === 0) { a[i - 1] = k; k--; i--; } else if (q === 1) { a[i - 1] = -(k + 1); i--; } else k--; q = b; } return a;
}
/** A model from an existing alignment: the M fullest columns become match states (ties: the earlier column), then counts and pseudocounts. */
export function modelFrom(rows, G, M, A) {
  const fill = rows[0].map((_, c) => [rows.filter((r) => r[c] !== G).length, c]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, M).map((z) => z[1]).sort((a, b) => a - b), is = new Map(fill.map((c, i) => [c, i + 1])), E = new Float64Array((M + 1) * K), T = new Float64Array((M + 1) * 9);
  for (const r of rows) { let k = 0, q = 0; r.forEach((x, c) => { if (is.has(c)) { const to = x !== G ? 0 : 2; T[k * 9 + q * 3 + to]++; k++; q = to; if (!to) E[k * K + x]++; } else if (x !== G) { T[k * 9 + q * 3 + 1]++; q = 1; } }); T[k * 9 + q * 3]++; } return update(M, E, T, A);
}
/** A training run that can be cut into slices: call `more(n)` until `done`. Stops when the objective gains less than 0.001, or after 400 rounds. */
export function training(start, X, A, cap = 400) { const run = { models: [start], goal: [], plain: [], done: false, more(times = 1) { while (times-- > 0 && !run.done) { const h = run.models[run.models.length - 1], s = emStep(h, X, A), i = run.goal.length; run.goal.push(s.goal); run.plain.push(s.plain); if ((i && s.goal - run.goal[i - 1] < 1e-3) || i + 1 >= cap) { run.done = true; run.capped = i + 1 >= cap; } else run.models.push(s.next); } return run; } }; return run; }
/** The alignment that the paths make: rows of [code, match state or 0], with one block of insert columns after each match state. */
export function pathsToRows(paths, X, M) { const wide = new Int32Array(M + 1); paths.forEach((a) => { const c = new Int32Array(M + 1); a.forEach((s) => { if (s < 0) wide[-s - 1] = Math.max(wide[-s - 1], ++c[-s - 1]); }); }); const at = [], ins = []; let c = 0; for (let k = 0; k <= M; k++) { if (k) at[k] = c++; ins[k] = c; c += wide[k]; } return { width: c, match: at, isMatch: seq(0, c - 1, c - 1, (x) => at.includes(x)), rows: paths.map((a, r) => { const row = new Array(c).fill(-1), used = new Int32Array(M + 1); a.forEach((s, i) => { row[s > 0 ? at[s] : ins[-s - 1] + used[-s - 1]++] = i; }); return row; }) }; }
/** Pairs recovered by the paths: only letters in the same MATCH state count as aligned. */
export function pathShare(paths, labels) { let u = 1e6; const M = paths.map((a) => a.map((s) => (s > 0 ? s : ++u))); let hit = 0, all = 0; const top = Math.max(...labels.flat()) + 1, byLabel = new Float64Array(top), total = new Float64Array(top); for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) { const w = new Map(labels[j].map((t, q) => [t, q])); labels[i].forEach((t, p) => { if (t && w.has(t)) { all++; total[t]++; if (M[i][p] === M[j][w.get(t)]) { hit++; byLabel[t]++; } } }); } return { share: hit / all, hit, all, byLabel, total }; }
export { AA, BG };
