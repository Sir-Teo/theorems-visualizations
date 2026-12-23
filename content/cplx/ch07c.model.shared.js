// Exact finite models for CPLX 7.8 to 7.11: Toda's two stages, counting by halving, chains on matchings, a line through a matrix.
import { interpolate, inverse, mod, permanent } from './ch06.shared.js';

/** Seeded generator (mulberry32 on a scrambled seed): numbers in [0,1). */
export function rng(seed) {
  let a = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0; a = Math.imul(a ^ (a >>> 13), 0xc2b2ae35) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const pop = (x) => { let n = 0; for (; x; x &= x - 1) n++; return n; };

/* ── 7.8 Toda ── φ(x,y) for x, y ∈ {0,1}² is a 16-bit mask; bit 4x + y, with x = 2x₁ + x₂ and y = 2y₁ + y₂. */
export const gridOf = (f) => { let m = 0; for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) if (f(x >> 1, x & 1, y >> 1, y & 1)) m |= 1 << (4 * x + y); return m; };
export const PRESETS = [
  { name: 'true formula', tex: '(x_1\\vee y_1)\\wedge(x_2\\vee\\neg y_1\\vee y_2)', text: '(x₁∨y₁)∧(x₂∨¬y₁∨y₂)', grid: gridOf((a, b, c, d) => (a || c) && (b || !c || d)) },
  { name: 'false formula', tex: '(x_1\\wedge y_1)\\oplus(x_2\\wedge y_2)', text: '(x₁∧y₁)⊕(x₂∧y₂)', grid: gridOf((a, b, c, d) => (a & c) ^ (b & d)) },
];
export const failRow = (grid, x) => ~(grid >> (4 * x)) & 15;
/** Is ∃x ∀y φ true? */
export const truth = (grid) => [0, 1, 2, 3].some((x) => !failRow(grid, x));
/** One trial is a six-bit string: two parity tests (a, b), kept strings are those with a·z = b. levels[k] is what survives k tests. */
export const testOf = (s) => ({ a: s >> 1, b: s & 1 });
export const passes = (z, { a, b }) => pop(z & a) % 2 === b;
export const LEVELS = Array.from({ length: 64 }, (_, u) => { const L = [15]; for (const s of [u >> 3, u & 7]) { const t = testOf(s); let m = 0; for (let z = 0; z < 4; z++) if (passes(z, t)) m |= 1 << z; L.push(L.at(-1) & m); } return L; });
/** Number of witnesses for “no failing y is found in row x”: odd exactly when all three survivor counts are even. */
export const rowCount = (grid, x, u) => LEVELS[u].reduce((p, L) => p * (1 + pop(failRow(grid, x) & L)), 1);
export const outerCounts = (rows, w) => LEVELS[w].map((L) => rows.reduce((s, c, x) => s + ((L >> x) & 1 ? c : 0), 0));
/** F(u,w): a nonnegative whole number of witnesses; odd means “the formula looks true”. */
export const witnessCount = (grid, u, w) => { const rows = [0, 1, 2, 3].map((x) => rowCount(grid, x, u)); return 1 + outerCounts(rows, w).reduce((p, c) => p * (1 + c), 1); };
/** All 4096 random strings: counts F and how many are odd. */
export function allStrings(grid) { const F = new Float64Array(4096); let odd = 0; for (let u = 0; u < 64; u++) { const rows = [0, 1, 2, 3].map((x) => rowCount(grid, x, u)); for (let w = 0; w < 64; w++) { const f = 1 + outerCounts(rows, w).reduce((p, c) => p * (1 + c), 1); F[64 * u + w] = f; odd += f % 2; } } return { F, odd }; }
export const toda = (m) => 4n * m ** 3n + 3n * m ** 4n;
export const fortnow = (m) => 3n * m ** 2n - 2n * m ** 3n;
export const POLY = { toda: { f: toda, one: -1n }, fortnow: { f: fortnow, one: 1n } };
export const modBig = (a, m) => ((a % m) + m) % m;
export const amplify = (m, rounds, kind = 'toda') => { let x = BigInt(m); for (let i = 0; i < rounds; i++) x = POLY[kind].f(x); return x; };
/** Rounds of squaring that lift “modulo 2” to at least “modulo 2^(q+1)”. */
export const roundsFor = (q) => Math.ceil(Math.log2(q + 1));
/** The one count: the sum over all strings of the amplified F, a single whole number; −C mod 2^(q+1) is the number of odd strings. */
export function oneCount(F, q) { const by = new Map(); for (const f of F) by.set(f, (by.get(f) ?? 0) + 1); let C = 0n; const k = roundsFor(q); for (const [f, n] of by) C += BigInt(n) * amplify(f, k); const M = 1n << BigInt(q + 1); return { C, digits: C.toString().length, rest: Number(C % M), odd: Number(modBig(-C, M)), M: Number(M) }; }
/** Exact P(the parity formula says “true”) with t1 trials for the inner quantifier (shared by all rows) and t2 for the outer. */
export function chanceYes(grid, t1, t2) {
  let W = new Float64Array(16); W[15] = 1; const one = new Float64Array(16);
  for (let u = 0; u < 64; u++) { let S = 0; for (let x = 0; x < 4; x++) if (rowCount(grid, x, u) % 2) S |= 1 << x; one[S] += 1 / 64; }
  for (let i = 0; i < t1; i++) { const N = new Float64Array(16); for (let a = 0; a < 16; a++) if (W[a]) for (let b = 0; b < 16; b++) N[a & b] += W[a] * one[b]; W = N; }
  let yes = 0; for (let S = 0; S < 16; S++) yes += W[S] * (1 - missChance(S) ** t2);
  return { yes, some: 1 - W[0] };
}
/** Chance that one trial leaves an even number of survivors at every level, for a set S ⊆ {0,1}². */
export const missChance = (S) => LEVELS.filter((L) => L.every((m) => pop(S & m) % 2 === 0)).length / 64;

/* ── 7.9 Halving ── sets inside {0,1}^14 */
export const BITS = 14, CUBE = 1 << BITS;
const BUFFER = new Int16Array(CUBE), PARITY = new Uint8Array(CUBE); for (let i = 1; i < CUBE; i++) PARITY[i] = PARITY[i >> 1] ^ (i & 1);
export const FORMULA = { text: '(x₁∨x₂∨x₃)∧(x₃∨x₁₄)', size: 11264 };
export function makeSet(kind, size, seed) {
  if (kind === 'formula') { const S = []; for (let z = 0; z < CUBE; z++) if ((z & 7) && (z & 4 || z >> 13)) S.push(z); return Int16Array.from(S); }
  const R = rng(seed), all = Int16Array.from({ length: CUBE }, (_, i) => i); for (let i = 0; i < size; i++) { const j = i + Math.floor(R() * (CUBE - i)), t = all[i]; all[i] = all[j]; all[j] = t; } return all.slice(0, size);
}
/** Random parity tests one after another: the number left in the fixed cell after each, at least up to TESTS and then until the cell is empty. `cells` keeps the members up to TESTS. */
export const TESTS = 20;
export function halving(S, R, keep = false) {
  const cur = keep ? Int16Array.from(S) : BUFFER; if (!keep) cur.set(S); let n = S.length; const sizes = [n], cells = keep ? [cur.slice()] : null;
  for (let i = 0; i < TESTS || n; i++) { const a = Math.floor(R() * CUBE), b = R() < 0.5 ? 1 : 0; let k = 0; for (let j = 0; j < n; j++) { const z = cur[j]; cur[k] = z; k += PARITY[z & a] ^ b; } n = k; sizes.push(n); if (keep && i < TESTS) cells.push(cur.slice(0, n)); }
  return { sizes, cells };
}
/** The planned rule: the last number of tests with the cell still occupied. */
export const lastOccupied = (sizes) => { let k = 0; while (sizes[k + 1] > 0) k++; return k; };
/** The threshold rule: the first cell with at most `most` members; no answer when it is empty. */
export const firstSmall = (sizes, most) => { const m = sizes.findIndex((s) => s <= most); return { m, n: sizes[m], est: sizes[m] ? sizes[m] * 2 ** m : null }; };
export const medianOf = (xs) => { const a = xs.filter((x) => x !== null).sort((p, q) => p - q); return a.length ? a[a.length >> 1] : null; };
export const within = (est, size, factor) => est !== null && est >= size / factor - 1e-9 && est <= size * factor + 1e-9;
/** A decision right up to a factor 2, asked about t disjoint copies: yes when |S|^t ≥ 2K, no when ≤ K, and `gap` in between. */
export function copies(size, t, gapYes) { const l = t * (Number.isInteger(Math.log2(size)) ? Math.round(Math.log2(size)) : Math.log2(size)); let j = 0; const says = (k) => (l >= k + 1 ? true : l <= k ? false : gapYes); while (says(j)) j++; return { log: l, last: j - 1, est: 2 ** (j / t), says, factor: 2 ** (1 / t) }; }

/* ── 7.10 Matchings ── */
const bip = (name, n, edges, at) => ({ name, n, N: 2 * n, edges, at });
const K = (n, miss = false) => bip('', n, Array.from({ length: n * n }, (_, k) => [Math.floor(k / n), n + (k % n)]).filter(([i, j]) => !miss || j - n !== i), [...Array.from({ length: n }, (_, i) => [0, n - 1 - i]), ...Array.from({ length: n }, (_, i) => [1, n - 1 - i])]);
/** k hexagons in a row, an extra vertex at each end (after Jerrum's Figure 5.4). Vertices: 0 = left end, 1 = right end. */
export function hexChain(k) { const E = [], at = [[0, 0], [3 * k + 1, 0]]; let prev = 0; for (let i = 0; i < k; i++) { const [L, t1, t2, R, b2, b1] = [0, 1, 2, 3, 4, 5].map((j) => 2 + 6 * i + j), x = 3 * i + 1; at.push([x, 0], [x + 0.5, 0.85], [x + 1.5, 0.85], [x + 2, 0], [x + 1.5, -0.85], [x + 0.5, -0.85]); E.push([prev, L], [L, t1], [t1, t2], [t2, R], [R, b2], [b2, b1], [b1, L]); prev = R; } E.push([prev, 1]); return bip(`${k} hexagons`, 3 * k + 1, E, at); }
export const GRAPHS = { k44: { ...K(4), name: 'K₄,₄' }, minus: { ...K(4, true), name: 'K₄,₄ minus a perfect matching' }, hex1: hexChain(1), hex3: hexChain(3) };
export function allMatchings(G, least = 0) { const out = [], E = G.edges, m = E.length; const go = (i, used, size, M) => { if (size + Math.min(m - i, G.n - size) < least) return; if (i === m) { out.push(M.slice()); return; } go(i + 1, used, size, M); const [a, b] = E[i]; if (!((used >> a) & 1) && !((used >> b) & 1)) { M.push(i); go(i + 1, used | (1 << a) | (1 << b), size + 1, M); M.pop(); } }; go(0, 0, 0, []); return out; }
export const sizeCounts = (G) => { const c = new Array(G.n + 1).fill(0); allMatchings(G).forEach((M) => c[M.length]++); return c; };
export const holesOf = (G, M) => { const free = new Set(Array.from({ length: G.N }, (_, i) => i)); M.forEach((e) => G.edges[e].forEach((x) => free.delete(x))); return [...free]; };
/** All perfect and near-perfect matchings, their hole pairs, and the chain's moves: from[i*m+e] is the state after drawing edge e. */
export function states(G) {
  const S = allMatchings(G, G.n - 1), id = new Map(S.map((M, i) => [M.join(), i])), m = G.edges.length, holes = S.map((M) => holesOf(G, M)), to = new Int32Array(S.length * m), key = holes.map((h) => h.join()), cls = new Map(); let perfect = 0;
  key.forEach((k) => (k ? cls.set(k, (cls.get(k) ?? 0) + 1) : perfect++));
  S.forEach((M, i) => { for (let e = 0; e < m; e++) { const [u, w] = G.edges[e], h = holes[i], fu = h.includes(u), fw = h.includes(w); let T = M; if (!h.length) { if (M.includes(e)) T = M.filter((x) => x !== e); } else if (fu && fw) T = [...M, e].sort((a, b) => a - b); else if (fu !== fw) { const x = fu ? w : u; T = [...M.filter((f) => !G.edges[f].includes(x)), e].sort((a, b) => a - b); } to[i * m + e] = id.get(T.join()); } });
  return { G, S, holes, m, to, perfect, near: S.length - perfect, classes: cls, weight: { plain: new Float64Array(S.length).fill(1), holes: Float64Array.from(key, (k) => (k ? perfect / cls.get(k) : 1)) } };
}
export const share = (X, kind) => { const w = X.weight[kind]; let p = 0, z = 0; X.holes.forEach((h, i) => { z += w[i]; if (!h.length) p += w[i]; }); return p / z; };
/** One seeded walk of T steps; marks: share of time in perfect matchings after 1, 2, … steps on a log grid. */
export function walk(X, kind, T, seed, start = 0) { const R = rng(seed), w = X.weight[kind], m = X.m, curve = []; let s = start, p = 0, next = 1; for (let t = 1; t <= T; t++) { if (R() < 0.5) { const j = X.to[s * m + Math.floor(R() * m)]; if (w[j] >= w[s] || R() < w[j] / w[s]) s = j; } if (!X.holes[s].length) p++; if (t === next || t === T) { curve.push([t, p / t]); while (next <= t) next = Math.max(next + 1, Math.floor(next * 1.15)); } } return { state: s, perfect: p, share: p / T, curve }; }
/** Exact distance (total variation) of the law after t steps from the limit law, t = 0…T, from one starting state. */
export function distanceCurve(X, kind, T, start = 0) { const w = X.weight[kind], n = X.S.length, m = X.m, z = w.reduce((a, b) => a + b, 0); let p = new Float64Array(n), q = new Float64Array(n); p[start] = 1; const out = []; for (let t = 0; ; t++) { let d = 0; for (let i = 0; i < n; i++) d += Math.abs(p[i] - w[i] / z); out.push(d / 2); if (t === T) return out; q.fill(0); for (let i = 0; i < n; i++) { const c = p[i] / (2 * m); let stay = p[i] / 2; if (!p[i]) continue; for (let e = 0; e < m; e++) { const j = X.to[i * m + e]; if (j === i) { stay += c; continue; } const a = Math.min(1, w[j] / w[i]); q[j] += c * a; stay += c * (1 - a); } q[i] += stay; } [p, q] = [q, p]; } }
/** Chain on all matchings, weight λ^size: visits to each size in T steps (after T/10 unrecorded ones). */
export function sizeVisits(G, lambda, T, R, mate = new Int16Array(G.N).fill(-1)) { const E = G.edges, m = E.length, cnt = new Float64Array(G.n + 1), burn = Math.ceil(T / 10); let size = 0; for (const x of mate) if (x >= 0) size += 0.5; for (let t = -burn; t < T; t++) { const [u, w] = E[Math.floor(R() * m)]; if (mate[u] === w) { if (lambda <= 1 || R() < 1 / lambda) { mate[u] = mate[w] = -1; size--; } } else if (mate[u] < 0 && mate[w] < 0) { if (lambda >= 1 || R() < lambda) { mate[u] = w; mate[w] = u; size++; } } else if (mate[u] < 0 || mate[w] < 0) { const x = mate[u] < 0 ? w : u, y = mate[x]; mate[y] = -1; mate[u] = w; mate[w] = u; } if (t >= 0) cnt[size]++; } return cnt; }
/** m_n as a product of ratios m_k/m_(k−1), each from its own run with λ = 1/(previous ratio). m₀ = 1 and m₁ = |E| are known. */
export function ratioRun(G, T, seed) { const R = rng(seed), mate = new Int16Array(G.N).fill(-1), m = [1, G.edges.length], ratios = [null, G.edges.length]; for (let k = 2; k <= G.n; k++) { const lam = 1 / ratios[k - 1], c = sizeVisits(G, lam, T, R, mate); if (!c[k] || !c[k - 1]) return { m, ratios, failed: k }; const r = c[k] / (c[k - 1] * lam); ratios.push(r); m.push(m[k - 1] * r); } return { m, ratios, failed: 0 }; }
/** Perfect matchings of G without the vertices in `gone`, by always matching a vertex with fewest free neighbours. */
export function perfectWithout(G, gone, adj = neighbours(G)) { const dead = new Uint8Array(G.N); gone.forEach((x) => { dead[x] = 1; }); const go = (left) => { if (!left) return 1; let best = -1, few = 9; for (let i = 0; i < G.N; i++) if (!dead[i]) { let d = 0; for (const j of adj[i]) if (!dead[j]) d++; if (d < few) { few = d; best = i; if (d < 2) break; } } if (!few) return 0; let s = 0; dead[best] = 1; for (const j of adj[best]) if (!dead[j]) { dead[j] = 1; s += go(left - 2); dead[j] = 0; } dead[best] = 0; return s; }; return go(G.N - gone.length); }
export const neighbours = (G) => { const a = Array.from({ length: G.N }, () => []); G.edges.forEach(([x, y]) => { a[x].push(y); a[y].push(x); }); return a; };
/** Colour classes of the hexagon chain in order from left to right. Left end 0 is in one class, right end 1 in the other. */
export function sides(G) { const adj = neighbours(G), c = new Int8Array(G.N).fill(-1), q = [0]; c[0] = 0; while (q.length) { const x = q.shift(); for (const y of adj[x]) if (c[y] < 0) { c[y] = 1 - c[x]; q.push(y); } } const by = (k) => Array.from({ length: G.N }, (_, i) => i).filter((i) => c[i] === k).sort((a, b) => G.at[a][0] - G.at[b][0] || G.at[b][1] - G.at[a][1]); return [by(0), by(1)]; }
/** N[i][j]: near-perfect matchings of the k-hexagon chain with holes at the i-th vertex of one side and the j-th of the other. */
export function holeTable(k) { const G = hexChain(k), adj = neighbours(G), [A, B] = sides(G), N = A.map((a) => B.map((b) => perfectWithout(G, [a, b], adj))); const all = N.flat(), near = all.reduce((a, b) => a + b, 0), classes = all.filter(Boolean).length; return { G, A, B, N, near, classes, plain: 1 / (1 + near), weighted: 1 / (1 + classes) }; }
/** Near-perfect matching number i (0 … 2^k − 1) with holes at the two ends, or the perfect one for i = −1, as edge numbers. */
export function endMatching(k, i) { const M = []; for (let h = 0; h < k; h++) { const e = 7 * h; if (i < 0) M.push(e, e + 2, e + 5); else if ((i >> h) & 1) M.push(e + 1, e + 3, e + 5); else M.push(e + 6, e + 4, e + 2); } if (i < 0) M.push(7 * k); return M; }

/* ── 7.11 A line through a matrix ── */
export const FIELDS = [7, 11, 29];
export const START = { A: [[1, 1, 0], [1, 1, 1], [0, 1, 1]], R: [[3, 9, 8], [2, 5, 9], [7, 10, 9]] };
export const per3 = (M, p) => (((((M[0][0] * M[1][1]) % p) * M[2][2] + ((M[0][0] * M[1][2]) % p) * M[2][1] + ((M[0][1] * M[1][0]) % p) * M[2][2] + ((M[0][1] * M[1][2]) % p) * M[2][0] + ((M[0][2] * M[1][0]) % p) * M[2][1] + ((M[0][2] * M[1][1]) % p) * M[2][0])) % p);
export const random01 = (seed) => { const R = rng(seed); return [0, 1, 2].map(() => [0, 1, 2].map(() => (R() < 0.5 ? 0 : 1))); };
export const randomMatrix = (R, p) => [0, 1, 2].map(() => [0, 1, 2].map(() => Math.floor(R() * p)));
export const onLine = (A, R, t, p) => A.map((row, i) => row.map((a, j) => mod(a + t * R[i][j], p)));
const code = (M, p) => M.flat().reduce((h, x) => Math.imul(h ^ (x + 1), 0x01000193) >>> 0, 0x811c9dc5 ^ p);
const stir = (h) => { h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
/** Faulty programs: a fixed set of matrices on which the answer is off by a fixed nonzero amount. */
export const FAULTS = {
  none: () => false,
  small: (M) => M.every((r) => r.every((x) => x < 2)),
  scatter: (M, p, share) => stir(code(M, p)) / 4294967296 < share,
  entry: (M, p, share) => M[0][0] >= 2 && M[0][0] < 2 + Math.round(share * p),
};
export function program(M, p, fault = 'none', share = 0) { const right = per3(M, p), bad = FAULTS[fault](M, p, share); return { right, bad, says: bad ? mod(right + 1 + (stir(code(M, p) ^ 77) % (p - 1)), p) : right }; }
export const interp = (xs, ys, p) => { const c = interpolate(xs, ys, p); return [0, 1, 2, 3, 4, 5, 6].map((i) => c[i] ?? 0); };
export const evalPoly = (c, t, p) => { let s = 0; for (let i = c.length - 1; i >= 0; i--) s = mod(s * t + c[i], p); return s; };
/** Weights with q(0) = Σ w_i y_i for the points 1 … k. */
export const atZero = (k, p) => Array.from({ length: k }, (_, i) => { let n = 1, d = 1; for (let j = 0; j < k; j++) if (j !== i) { n = mod(n * -(j + 1), p); d = mod(d * (i - j), p); } return mod(n * inverse(d, p), p); });
function solveMod(rows, p) { const A = rows.map((r) => r.slice()), n = A[0].length - 1, piv = []; let r = 0; for (let c = 0; c < n && r < A.length; c++) { const q = A.findIndex((row, i) => i >= r && row[c]); if (q < 0) continue; [A[r], A[q]] = [A[q], A[r]]; const v = inverse(A[r][c], p); A[r] = A[r].map((x) => (x * v) % p); for (let i = 0; i < A.length; i++) if (i !== r && A[i][c]) { const f = A[i][c]; for (let k = c; k <= n; k++) A[i][k] = mod(A[i][k] - f * A[r][k], p); } piv.push(c); r++; } if (A.slice(r).some((row) => row[n])) return null; const x = new Array(n).fill(0); piv.forEach((c, i) => { x[c] = A[i][n]; }); return x; }
export const radius = (m, d) => Math.max(0, Math.floor((m - d - 1) / 2));
/** Berlekamp–Welch: the polynomial of degree ≤ d that misses at most radius(m,d) of the points, with its error locator, or null. */
export function decode(xs, ys, d, p) {
  const k = radius(xs.length, d), rows = xs.map((x, i) => { const pow = [1]; while (pow.length <= k + d) pow.push((pow.at(-1) * x) % p); return [...pow, ...pow.slice(0, k).map((q) => mod(-ys[i] * q, p)), (ys[i] * pow[k]) % p]; }), s = solveMod(rows, p); if (!s) return null;
  const N = s.slice(0, k + d + 1), W = [...s.slice(k + d + 1), 1], q = new Array(d + 1).fill(0), rest = N.slice();
  for (let i = N.length - 1; i >= k; i--) { const c = rest[i]; q[i - k] = c; for (let j = 0; j <= k; j++) rest[i - k + j] = mod(rest[i - k + j] - c * W[j], p); }
  if (rest.some(Boolean)) return null; const wrong = xs.filter((x, i) => evalPoly(q, x, p) !== ys[i]); if (wrong.length > k) return null;
  let L = [1]; for (const x of wrong) { const n = new Array(L.length + 1).fill(0); L.forEach((c, i) => { n[i] = mod(n[i] - c * x, p); n[i + 1] = mod(n[i + 1] + c, p); }); L = n; }
  return { poly: q, locator: L, wrong };
}
/** Corrupt e of the answers: at random places by random amounts, or so that they imitate another polynomial of degree 3. */
export function corrupt(xs, ys, e, p, seed, mislead) { const R = rng(seed), out = ys.slice(); if (mislead) { const c = 1 + Math.floor(R() * (p - 1)); xs.slice(3, 3 + e).forEach((x, i) => { out[3 + i] = mod(ys[3 + i] + c * (x - 1) * (x - 2) * (x - 3), p); }); return out; } const order = xs.map((x, i) => [R(), i]).sort((a, b) => a[0] - b[0]).slice(0, e); order.forEach(([, i]) => { out[i] = mod(ys[i] + 1 + Math.floor(R() * (p - 1)), p); }); return out; }
/** Over `trials` random R and for each share b/p of bad matrices, b = 0 … most: how often the first four points give per A (plain),
    how often those four are all right (clean), how often at most radius(p−1, 3) of all p − 1 answers are wrong, which is exactly when
    decode() must return the true polynomial (fixed); hist[b][e] counts the lines with e wrong answers. */
export function rateCurve(A, p, fault, most, trials, seed) {
  const R = rng(seed), w = atZero(4, p), right = per3(A, p), cut = radius(p - 1, 3), m = p - 1, u = new Float64Array(p), y = new Int32Array(p), off = new Int32Array(p), out = Array.from({ length: most + 1 }, (_, b) => ({ b, plain: 0, clean: 0, fixed: 0, hist: new Array(p).fill(0) }));
  for (let i = 0; i < trials; i++) { const Z = randomMatrix(R, p); for (let t = 1; t < p; t++) { const M = onLine(A, Z, t, p); y[t] = per3(M, p); const c = code(M, p); off[t] = 1 + (stir(c ^ 77) % (p - 1)); u[t] = fault === 'entry' ? (M[0][0] >= 2 ? M[0][0] - 2 : p) : (p * stir(c)) / 4294967296; }
    for (const o of out) { let e = 0, four = 0, q = 0; for (let t = 1; t <= m; t++) { const bad = u[t] < o.b; if (bad) e++; if (t <= 4) { q += w[t - 1] * (bad ? (y[t] + off[t]) % p : y[t]); if (bad) four++; } } if (q % p === right) o.plain++; if (!four) o.clean++; if (e <= cut) o.fixed++; o.hist[e]++; } }
  return out.map((o) => ({ ...o, plain: o.plain / trials, clean: o.clean / trials, fixed: o.fixed / trials }));
}
export { mod, inverse, permanent };
