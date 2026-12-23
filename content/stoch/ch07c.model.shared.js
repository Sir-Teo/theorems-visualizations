// Models for STOCH 7.7 (two coupled colourings), 7.8 (annealing on a path and on a tour) and 7.10 (counting colourings). Pure functions, no drawing.

/** Seeded uniform numbers in [0, 1) (mulberry32). */
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const bits = (x) => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24; };
/** The k-th set bit of a mask, k = 0, 1, … */
const nth = (mask, k) => { while (k--) mask &= mask - 1; return 31 - Math.clz32(mask & -mask); };

/* ── graphs ── */
export function graph(name, n, edges, at) { const nb = Array.from({ length: n }, () => []); edges.forEach(([a, b], e) => { nb[a].push([b, e]); nb[b].push([a, e]); }); return { name, n, edges, at, nb, near: nb.map((r) => Int32Array.from(r, (x) => x[0])), D: Math.max(0, ...nb.map((r) => r.length)) }; }
const circle = (n, r = 1, turn = Math.PI / 2) => Array.from({ length: n }, (_, i) => [r * Math.cos(turn - (2 * Math.PI * i) / n), r * Math.sin(turn - (2 * Math.PI * i) / n)]);
const loop = (n, from = 0) => Array.from({ length: n }, (_, i) => [from + i, from + ((i + 1) % n)]);
export const ring = (n) => graph(`ring of ${n}`, n, loop(n), circle(n));
export const complete = (n) => graph(`${n} all joined`, n, Array.from({ length: n }, (_, a) => Array.from({ length: n - 1 - a }, (__, k) => [a, a + 1 + k])).flat(), circle(n, 1, n === 4 ? (3 * Math.PI) / 4 : Math.PI / 2));
export const petersen = () => graph('Petersen graph', 10, [...loop(5), ...[0, 1, 2, 3, 4].map((i) => [i, i + 5]), ...[0, 1, 2, 3, 4].map((i) => [5 + i, 5 + ((i + 2) % 5)])], [...circle(5), ...circle(5, 0.5)]);
export const torus = (m = 5) => graph('5 × 5 grid, ends joined', m * m, Array.from({ length: m * m }, (_, i) => { const x = i % m, y = (i - x) / m; return [[i, ((x + 1) % m) + m * y], [i, x + m * ((y + 1) % m)]]; }).flat(), Array.from({ length: m * m }, (_, i) => [((i % m) - (m - 1) / 2) / ((m - 1) / 2), (Math.floor(i / m) - (m - 1) / 2) / ((m - 1) / 2)]));
export const cube = () => graph('cube', 8, [...loop(4), ...loop(4, 4), ...[0, 1, 2, 3].map((i) => [i, i + 4])], [...circle(4, 1.1, (3 * Math.PI) / 4), ...circle(4, 0.52, (3 * Math.PI) / 4)]);
/** Two triangles first, then the three edges between them. */
export const prism = () => graph('two triangles, joined', 6, [...loop(3), ...loop(3, 3), [0, 3], [1, 4], [2, 5]], [...circle(3), ...circle(3, 0.42)]);

/** A proper colouring with q colours found by search, or null. Vertices with fewest free colours first; the seed only orders equal choices. */
export function colour(G, q, seed = 1) {
  const R = rng(seed), c = new Int32Array(G.n).fill(-1); let steps = 0;
  const go = (left) => {
    if (!left) return true; if (++steps > 2e5) return false; let v = -1, best = 99, mask = 0; for (let i = 0; i < G.n; i++) if (c[i] < 0) { let m = (1 << q) - 1; for (const w of G.near[i]) if (c[w] >= 0) m &= ~(1 << c[w]); const k = bits(m) - G.near[i].length / 100; if (k < best) { best = k; v = i; mask = m; } }
    const list = []; for (let k = 0; k < q; k++) if (mask & (1 << k)) list.push(k); for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    for (const k of list) { c[v] = k; if (go(left - 1)) return true; } c[v] = -1; return false;
  };
  return go(G.n) ? c : null;
}
export const proper = (G, c) => G.edges.every(([a, b]) => c[a] !== c[b]);
export const allowed = (G, c, v, q) => { let m = (1 << q) - 1; for (const w of G.near[v]) m &= ~(1 << c[w]); return m; };
/** No vertex can change: each sees all other colours. */
export const isFrozen = (G, c, q) => { for (let v = 0; v < G.n; v++) if (bits(allowed(G, c, v, q)) > 1) return false; return true; };

/* ── 7.7: the coupling. The same vertex in both copies; its new colours, uniform on what each copy allows, are made equal as often as possible. ── */
export function coupledStep(G, q, X, Y, R, v = Math.floor(R() * G.n)) {
  let A = allowed(G, X, v, q), B = allowed(G, Y, v, q), swap = false; if (bits(B) > bits(A)) { [A, B] = [B, A]; swap = true; }
  const a = bits(A), b = bits(B), C = A & B, c = bits(C), r = R() * a; let big, small;
  if (r < c) big = small = nth(C, Math.floor(r)); else { const r2 = R(), s = R(); big = nth(A & ~C, Math.floor(r2 * (a - c))); const share = c * (1 / b - 1 / a), all = 1 - c / a; small = s * all < share ? nth(C, Math.min(c - 1, Math.floor((s * all) / (1 / b - 1 / a)))) : nth(B & ~C, Math.floor(R() * (b - c))); }
  X[v] = swap ? small : big; Y[v] = swap ? big : small; return v;
}
export const differ = (X, Y) => { let d = 0; for (let i = 0; i < X.length; i++) if (X[i] !== Y[i]) d++; return d; };
/** Start: Y is X with every colour moved on by one, so all vertices differ. `frozen`: the colouring in which no vertex can move, where the graph has one we know. */
export function start(G, q, frozen = false) {
  const f = frozen ? frozenColouring(G, q) : null, X = f ?? colour(G, q); return X && { X, Y: Int32Array.from(X, (c) => (c + 1) % q) };
}
export function frozenColouring(G, q) {
  if (q !== G.D + 1) return null; const m = Math.sqrt(G.n), tries = [(i) => i % q, (i) => ((i % m) + 2 * Math.floor(i / m)) % q];
  for (const f of tries) { const c = Int32Array.from({ length: G.n }, (_, i) => f(i)); if (proper(G, c) && isFrozen(G, c, q)) return c; } return null;
}
/** One coupled run of T updates: number of differing vertices after 0, 1, …, T, and the first time it is 0 (−1: not within T). */
export function coupledRun(G, q, s, seed, T) {
  const R = rng(seed), X = s.X.slice(), Y = s.Y.slice(), d = new Int32Array(T + 1); let now = differ(X, Y), met = now ? -1 : 0; d[0] = now;
  for (let t = 1; t <= T && met < 0; t++) { const v = Math.floor(R() * G.n), was = X[v] !== Y[v]; coupledStep(G, q, X, Y, R, v); now += (X[v] !== Y[v]) - was; d[t] = now; if (!now) met = t; } return { d, met };
}
/** The two colourings after k updates of the same run, and the vertex touched last. */
export function replay(G, q, s, seed, k) { const R = rng(seed), X = s.X.slice(), Y = s.Y.slice(); let last = -1; for (let t = 0; t < k; t++) last = coupledStep(G, q, X, Y, R); return { X, Y, last }; }
/** What the proof gives for q > 2D: the mean number of differences shrinks by 1 − α/n or better at every update. */
export const alpha = (D, q) => (q - 2 * D) / (q - D);
export const meetBound = (n, D, q, t) => (q > 2 * D ? n * (1 - alpha(D, q) / n) ** t : NaN);
export const mixBound = (n, D, q, eps) => (q > 2 * D ? Math.ceil((n / alpha(D, q)) * (Math.log(n) + Math.log(1 / eps))) : NaN);

/** Every proper colouring of a small graph, the pieces joined by changes of one vertex, and the moves. */
export function allColourings(G, q, most = 5000) {
  const list = [], c = new Int32Array(G.n), go = (v) => { if (list.length > most) return; if (v === G.n) { list.push(c.slice()); return; } for (let k = 0; k < q; k++) if (G.nb[v].every(([w]) => w > v || c[w] !== k)) { c[v] = k; go(v + 1); } }; go(0);
  if (list.length > most) return null; const code = (x) => x.reduce((s, k) => s * q + k, 0), index = new Map(list.map((x, i) => [code(x), i])), next = list.map((x) => { const out = []; for (let v = 0; v < G.n; v++) { const old = x[v], m = allowed(G, x, v, q); for (let k = 0; k < q; k++) if (k !== old && m & (1 << k)) { x[v] = k; out.push(index.get(code(x))); } x[v] = old; } return out; });
  const piece = new Int32Array(list.length).fill(-1), sizes = []; for (let i = 0; i < list.length; i++) if (piece[i] < 0) { const q2 = [i]; piece[i] = sizes.length; for (let h = 0; h < q2.length; h++) for (const j of next[q2[h]]) if (piece[j] < 0) { piece[j] = sizes.length; q2.push(j); } sizes.push(q2.length); }
  return { list, next, piece, sizes, index: (x) => index.get(code(x)) ?? -1 };
}
/** Exact total-variation distance between the laws of the two copies after 0…T updates, each started at its own colouring. */
export function exactGap(G, q, A, x, y, T) {
  const N = A.list.length, rate = A.list.map((c) => Array.from({ length: G.n }, (_, v) => 1 / (G.n * bits(allowed(G, c, v, q))))), stay = rate.map((r) => r.reduce((a, b) => a + b, 0)), out = new Float64Array(T + 1), to = [], w = [];
  A.list.forEach((c, i) => { for (const j of A.next[i]) { const d = A.list[j]; let v = 0; while (c[v] === d[v]) v++; to.push(i, j); w.push(rate[i][v]); } }); let f = new Float64Array(N); f[x] += 1; f[y] -= 1; const size = (h) => { let s = 0; for (let i = 0; i < N; i++) s += Math.abs(h[i]); return s / 2; }; out[0] = size(f);
  for (let t = 1; t <= T; t++) { const g = new Float64Array(N); for (let i = 0; i < N; i++) g[i] = f[i] * stay[i]; for (let e = 0; e < w.length; e++) g[to[2 * e + 1]] += f[to[2 * e]] * w[e]; f = g; out[t] = size(f); } return out;
}
/** Fewest single changes from one colouring to another; −1 if there is no way. */
export function distanceIn(A, from, to) { const d = new Int32Array(A.list.length).fill(-1); d[from] = 0; const Q = [from]; for (let h = 0; h < Q.length && d[to] < 0; h++) for (const j of A.next[Q[h]]) if (d[j] < 0) { d[j] = d[Q[h]] + 1; Q.push(j); } return d[to]; }

/* ── 7.8: a landscape on a path, solved exactly. State i, height J[i]; propose left or right with chance ½, stay at the ends; Metropolis rule at temperature T. ── */
export const lowest = (J) => { const m = Math.min(...J); return J.map((h) => h <= m + 1e-12); };
/** For each state the climb needed to reach a lowest state; Hajek's d* is the largest of them. */
export function climbs(J) { const low = lowest(J); return J.map((h, i) => { if (low[i]) return 0; let best = Infinity; for (const s of [-1, 1]) { let top = h; for (let j = i; j >= 0 && j < J.length; j += s) { top = Math.max(top, J[j]); if (low[j]) { best = Math.min(best, top - h); break; } } } return best; }); }
export const dStar = (J) => Math.max(...climbs(J));
export function kernel(J, T) { const n = J.length, P = new Float64Array(n * n); for (let i = 0; i < n; i++) { let out = 0; for (const j of [i - 1, i + 1]) if (j >= 0 && j < n) { const p = 0.5 * (J[j] <= J[i] ? 1 : T > 0 ? Math.exp((J[i] - J[j]) / T) : 0); P[i * n + j] = p; out += p; } P[i * n + i] = 1 - out; } return P; }
const step = (p, P, n) => { const o = new Float64Array(n); for (let i = 0; i < n; i++) { if (i) o[i - 1] += p[i] * P[i * n + i - 1]; o[i] += p[i] * P[i * n + i]; if (i < n - 1) o[i + 1] += p[i] * P[i * n + i + 1]; } return o; };
const square = (A, n) => { const B = new Float64Array(n * n); for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < n; k++) { const a = A[i * n + k]; if (a) for (let j = 0; j < n; j++) B[i * n + j] += a * A[k * n + j]; } for (let j = 0; j < n; j++) s += B[i * n + j]; for (let j = 0; j < n; j++) B[i * n + j] /= s; } return B; };
/** The law after m further moves at one temperature. */
export function hold(p, J, T, m) { const n = J.length; let P = kernel(J, T); if (m <= 24) { for (let k = 0; k < m; k++) p = step(p, P, n); return p; } while (m > 0) { if (m % 2) { const o = new Float64Array(n); for (let i = 0; i < n; i++) if (p[i]) for (let j = 0; j < n; j++) o[j] += p[i] * P[i * n + j]; p = o; } m = Math.floor(m / 2); if (m) P = square(P, n); } return p; }
/** Follow a schedule T(t), t = 1, 2, … (temperature of move number t). Moves up to `exact` one by one; later ones in blocks (`per` per decade) at the temperature of the block's middle.
 *  A block is cut short where T would fall by more than the share `fall` inside it, until the chain is frozen (T < 0.0125: a climb of ½ has chance e^−40). Marks: [moves made, law]. */
export function follow(J, from, T, { last = 12, exact = 300, per = 24, fall = 0.01 } = {}) {
  let p = new Float64Array(J.length); p[from] = 1; const marks = [[0, p]]; let t = 0, next = 1; while (t < exact) { t++; p = step(p, kernel(J, T(t)), J.length); if (t >= next || t === exact) { marks.push([t, p]); next = Math.max(t + 1, t * 10 ** (1 / per)); } }
  const end = 10 ** last; while (t < end * 0.999999) { let to = Math.min(end, Math.max(t + 1, Math.round(t * 10 ** (1 / per)))); const now = T(t + 1); if (now > 0.0125) while (to > t + 1 && T(to) < (1 - fall) * now) to = t + Math.floor(0.8 * (to - t)); p = hold(p, J, T(Math.sqrt((t + 1) * to)), to - t); t = to; marks.push([t, p]); } return marks;
}
/** The law after exactly n moves, from the last mark before it. */
export function lawAt(J, marks, T, n, exact = 300) { let i = 0; while (i + 1 < marks.length && marks[i + 1][0] <= n) i++; let [t, p] = marks[i]; while (t < n && t < exact) { t++; p = step(p, kernel(J, T(t)), J.length); } return t < n ? hold(p, J, T(Math.sqrt((t + 1) * n)), n - t) : p; }
export const miss = (p, J) => { const low = lowest(J); let s = 0; for (let i = 0; i < J.length; i++) if (!low[i]) s += p[i]; return Math.max(0, s); };
export const logSchedule = (d) => (t) => d / Math.log(1 + t);
/** Cooling in LEVELS steps of equal length from T0 down to T1, each lower by the same factor, spending N moves in all. */
export const LEVELS = 40;
export const level = (T0, T1, k, L = LEVELS) => T0 * (T1 / T0) ** (k / (L - 1));
export function staircase(J, from, T0, T1, N) { let p = new Float64Array(J.length); p[from] = 1; let done = 0; for (let k = 0; k < LEVELS; k++) { const to = Math.round((N * (k + 1)) / LEVELS); p = hold(p, J, level(T0, T1, k), to - done); done = to; } return p; }

/* ── 7.8: a round tour. Moves: reverse a stretch of the tour (2-opt). ── */
export function distances(cities, R = 6371.0088) { const D = Math.PI / 180, n = cities.length, d = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const [, a, b] = cities[i], [, c, e] = cities[j], h = Math.sin(((a - c) * D) / 2) ** 2 + Math.cos(a * D) * Math.cos(c * D) * Math.sin(((b - e) * D) / 2) ** 2; d[i * n + j] = 2 * R * Math.asin(Math.min(1, Math.sqrt(h))); } return d; }
export const tourLength = (t, d, n = t.length) => { let s = 0; for (let i = 0; i < n; i++) s += d[t[i] * n + t[(i + 1) % n]]; return s; };
/** Exact shortest tour by dynamic programming (Held and Karp). */
export function bestTour(d, n) { const m = n - 1, S = 1 << m, C = new Float64Array(S * m).fill(Infinity), from = new Int8Array(S * m); for (let j = 0; j < m; j++) C[(1 << j) * m + j] = d[m * n + j]; for (let s = 1; s < S; s++) for (let j = 0; j < m; j++) if (s & (1 << j)) { const c = C[s * m + j]; if (c < Infinity) for (let k = 0; k < m; k++) if (!(s & (1 << k))) { const z = (s | (1 << k)) * m + k, x = c + d[j * n + k]; if (x < C[z]) { C[z] = x; from[z] = j; } } } let b = Infinity, e = 0; for (let j = 0; j < m; j++) { const x = C[(S - 1) * m + j] + d[j * n + m]; if (x < b) { b = x; e = j; } } const tour = []; let s = S - 1; while (s) { tour.push(e); const p = from[s * m + e]; s ^= 1 << e; e = p; } return { km: b, tour: [m, ...tour] }; }
/** Annealing: N proposals from a random tour, temperature T(k) in km at proposal k = 1…N. `film`: positions at which the tour is kept. */
export function anneal(d, n, T, N, seed, film = null) {
  const R = rng(seed), t = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  let L = tourLength(t, d, n), best = L, bestAt = 0, f = 0; const frames = []; if (film) while (film[f] === 0) { frames.push([0, L, best, t.slice()]); f++; }
  for (let k = 1; k <= N; k++) {
    let i = Math.floor(R() * n), j = Math.floor(R() * (n - 1)); if (j >= i) j++; else [i, j] = [j, i]; // reverse positions i+1 … j
    if (j - i > 1 && !(i === 0 && j === n - 1)) { const a = t[i], b = t[i + 1], c = t[j], e = t[(j + 1) % n], x = d[a * n + c] + d[b * n + e] - d[a * n + b] - d[c * n + e]; if (x <= 0 || R() < Math.exp(-x / T(k))) { for (let p = i + 1, q = j; p < q; p++, q--) { const z = t[p]; t[p] = t[q]; t[q] = z; } L += x; if (L < best - 1e-9) { best = L; bestAt = k; } } }
    if (film && k === film[f]) { frames.push([k, L, best, t.slice()]); f++; }
  }
  return { L, best, bestAt, tour: t, frames };
}
export const cooling = { geometric: (N, T0, T1) => (k) => T0 * (T1 / T0) ** ((k - 1) / Math.max(1, N - 1)), constant: (N, T0) => () => T0, log: (N, d) => (k) => d / Math.log(1 + k), descent: () => () => 1e-9 };

/* ── 7.10: counting ── */
export const falling = (q, k) => { let p = 1; for (let i = 0; i < k; i++) p *= q - i; return p; };
/** Exact numbers of proper q-colourings of G with its first i edges, i = 0…m. Every way to split the vertices into groups is visited once (n ≤ 10); a split with k groups can be coloured in q(q−1)…(q−k+1) ways. */
export function splits(G) {
  const m = G.edges.length, n = G.n, K = Array.from({ length: m + 1 }, () => new Float64Array(n + 1)), g = new Int32Array(n), back = G.nb.map((r, v) => r.filter(([w]) => w < v)); // K[first broken edge][groups]
  const go = (v, k, first) => { if (v === n) { K[first][k]++; return; } for (let c = 0; c <= k; c++) { g[v] = c; let f = first; for (const [w, e] of back[v]) if (g[w] === c && e < f) f = e; go(v + 1, c === k ? k + 1 : k, f); } }; go(0, 0, m); return K;
}
export function countsAlong(K, q) { const m = K.length - 1, out = new Float64Array(m + 1); let s = 0; const own = K.map((r) => r.reduce((a, x, k) => a + (x ? x * falling(q, k) : 0), 0)); s = own[m]; out[m] = s; for (let i = m - 1; i >= 0; i--) { s += own[i]; out[i] = s; } return out; } // split is proper for the first i edges iff its first broken edge is ≥ i
/** The same count for a larger graph, vertex by vertex, keeping only which vertices on the boundary share a colour (floating point). */
export function frontierCount(G, q, m = G.edges.length, order = [...Array(G.n).keys()]) {
  const pos = new Int32Array(G.n); order.forEach((v, i) => { pos[v] = i; }); const nb = G.nb.map((r) => r.filter(([, e]) => e < m).map(([w]) => w)), end = nb.map((r, v) => Math.max(pos[v], ...r.map((w) => pos[w]))); let states = new Map([['', 1]]), front = [];
  for (let i = 0; i < G.n; i++) { const v = order[i], adj = new Set(nb[v]), now = [...front, v], keep = now.map((w) => end[w] > i), next = new Map(); for (const [key, w] of states) { const g = key ? key.split(',').map(Number) : [], k = g.length ? Math.max(...g) + 1 : 0, bad = new Set(g.filter((_, j) => adj.has(front[j]))); for (let c = 0; c <= k; c++) { if (c < k && bad.has(c)) continue; const ways = c < k ? 1 : q - k; if (ways <= 0) continue; const all = [...g, c].filter((_, j) => keep[j]), names = new Map(), s = all.map((x) => { if (!names.has(x)) names.set(x, names.size); return names.get(x); }).join(','); next.set(s, (next.get(s) ?? 0) + w * ways); } } states = next; front = now.filter((_, j) => keep[j]); }
  return [...states.values()].reduce((a, b) => a + b, 0);
}
/** Neighbours of every vertex in the graph of the first i edges, i = 0…m−1, flat for speed. */
export function stages(G) { return G.edges.map((_, i) => { const at = new Int32Array(G.n + 1), to = []; for (let v = 0; v < G.n; v++) { for (const [w, e] of G.nb[v]) if (e < i) to.push(w); at[v + 1] = to.length; } return { at, to: Int32Array.from(to), ends: G.edges[i] }; }); }
/** Glauber updates on one stage: a vertex at random, its colour drawn afresh from those its neighbours leave free. */
export function glauber(S, q, c, updates, R) { const n = c.length, all = (1 << q) - 1, { at, to } = S; for (let u = 0; u < updates; u++) { const v = Math.floor(R() * n); let m = all; for (let j = at[v]; j < at[v + 1]; j++) m &= ~(1 << c[to[j]]); c[v] = nth(m, Math.floor(R() * bits(m))); } }
/** One ratio: N samples, each a fresh run of `updates` updates from the same start; the share whose two ends differ. */
export function ratio(S, q, from, N, updates, R) { const c = from.slice(), [a, b] = S.ends; let k = 0; for (let s = 0; s < N; s++) { c.set(from); glauber(S, q, c, updates, R); if (c[a] !== c[b]) k++; } return k / N; }
/** First-order relative standard deviation of the product for N independent exact samples per ratio. */
export const spread = (counts, N) => { let s = 0; for (let i = 1; i < counts.length; i++) { const r = counts[i] / counts[i - 1]; s += (1 - r) / r; } return Math.sqrt(s / N); };
/** Exact relative standard deviation of the product for N independent exact samples per ratio: the squares multiply, 1 + v = Π(1 + (1 − r)/(rN)). */
export const scatter = (counts, N) => { let s = 0; for (let i = 1; i < counts.length; i++) { const r = counts[i] / counts[i - 1]; s += Math.log1p((1 - r) / (r * N)); } return Math.sqrt(Math.expm1(s)); };
/** Many estimates pooled: the logarithm of (product of the pooled shares ÷ exact), in standard errors of exact samples. Pooled shares are nearly normal, the products are not. */
export function shiftOf(est, counts, N) { let s = 0; for (let i = 1; i < counts.length; i++) s += Math.log(est.reduce((a, r) => a + r[i - 1], 0) / est.length / (counts[i] / counts[i - 1])); return s / spread(counts, N * est.length); }
/** The lower bound on every ratio when q > D. */
export const leastRatio = (D, q) => (q - D) / (q - D + 1);
