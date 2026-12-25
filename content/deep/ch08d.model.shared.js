// Models for Deep Learning 8.9–8.11: turning kernels on a square grid, message passing on a small graph, colour refinement.
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const seq = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
/** Small seeded generator (mulberry32): uniform numbers in [0, 1). */
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const shuffle = (list, r) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ── 8.9: quarter turns. Grids are flat arrays, row by row, top row first; a turn goes to the left (anticlockwise). ── */
export function turn(f, n, k = 1) { let a = f; for (let t = ((k % 4) + 4) % 4; t > 0; t--) { const b = new Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) b[i * n + j] = a[j * n + n - 1 - i]; a = b; } return a; }
/** Cross-correlation with a 3 × 3 kernel; zeros outside the picture, same size. */
export function slide(f, n, w) { const o = new Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const y = i + a, x = j + b; if (y >= 0 && y < n && x >= 0 && x < n) s += f[y * n + x] * w[(a + 1) * 3 + b + 1]; } o[i * n + j] = s; } return o; }
/** First group layer: place r answers for the kernel turned r times. */
export const lift = (f, n, w) => seq(4, (r) => slide(f, n, turn(w, 3, r)));
/** How the four maps move when the picture turns k times: every map turns, and place r takes what place r − k held. */
export const moveMaps = (maps, n, k, { turnMaps = true, pass = true } = {}) => maps.map((_, r) => { const m = maps[pass ? (((r - k) % maps.length) + maps.length) % maps.length : r]; return turnMaps ? turn(m, n, k) : m; });
/** Second group layer: four kernels, one per place; for the turned answer they turn, and (roll) move along the places too. */
export const groupLayer = (maps, n, w, roll = true) => seq(4, (r) => { const o = new Array(n * n).fill(0); for (let h = 0; h < 4; h++) { const m = slide(maps[h], n, turn(w[roll ? (h - r + 4) % 4 : h], 3, r)); for (let i = 0; i < m.length; i++) o[i] += m[i]; } return o; });
export const relu = (m) => m.map((x) => Math.max(0, x));
export const pooledSize = (n, p, s) => Math.floor((n - p) / s) + 1;
export function pool(m, n, p, s) { const q = pooledSize(n, p, s), o = new Array(q * q); for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) { let x = -Infinity; for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) x = Math.max(x, m[(i * s + a) * n + j * s + b]); o[i * q + j] = x; } return o; }
/** Layer, relu, pooling, layer, relu, and the largest answer over all places and positions. Whole numbers in, whole numbers out: equality is exact. */
export function stack(f, n, { w1, w2, p, s, roll }) { const one = lift(f, n, w1).map(relu), m = pooledSize(n, p, s), mid = one.map((x) => pool(x, n, p, s)), two = groupLayer(mid, m, w2, roll).map(relu); return { one, mid, two, m, top: Math.max(...two.flat()) }; }
export const POOLS = [[1, 1], [2, 2], [3, 2], [1, 2], [3, 3], [2, 3]], SIZES = seq(9, (i) => i + 6);
const small = (r, m) => { const x = Math.floor(r() * (2 * m + 1)) - m; return x || 1; };
export const kernels = (seed) => { const r = random(seed + 17); return { w1: seq(9, () => small(r, 3)), w2: seq(4, () => seq(9, () => small(r, 3))) }; };
/** The letter F on an n × n grid (0–4 whole numbers) with a little random texture, so that no accident makes two pictures equal. */
export function letter(n, seed = 0) { const r = random(seed + 5), u = Math.max(1, Math.round(n / 8)), x0 = Math.floor(n * 0.28), x1 = Math.ceil(n * 0.78), y0 = Math.floor(n * 0.14), y1 = n - y0 - 1, ym = Math.round((y0 + y1) / 2 - u / 2); return seq(n * n, (q) => { const i = Math.floor(q / n), j = q % n, on = (j >= x0 && j < x0 + u && i >= y0 && i <= y1) || (j >= x0 && j < x1 && i >= y0 && i < y0 + u) || (j >= x0 && j < x1 - u && i >= ym && i < ym + u); return (on ? 6 : 0) + (seed ? Math.floor(r() * 3) : 0); }); }
export const same = (a, b) => a.length === b.length && a.every((x, i) => (Array.isArray(x) ? same(x, b[i]) : x === b[i]));
/** Does the stack commute with one quarter turn? Tested on a picture, not on the rule. */
export function commutes(n, p, s, roll, seed = 1) { const K = kernels(seed), f = letter(n, seed), a = stack(f, n, { ...K, p, s, roll }), b = stack(turn(f, n), n, { ...K, p, s, roll }); return { pool: same(b.mid, moveMaps(a.mid, a.m, 1)), all: same(b.two, moveMaps(a.two, a.m, 1)) }; }
/** Root of summed squared differences ÷ root of summed squares of the first. */
export function relative(a, b) { let d = 0, s = 0; a.forEach((m, r) => m.forEach((x, i) => { d += (x - b[r][i]) ** 2; s += x * x; })); return s ? Math.sqrt(d / s) : 0; }

/** The trained readers: 21 × 21 picture, three layers of 3 × 3 kernels, 3 × 3 pooling with stride 2 after two of them, largest answer over places and turns, ten scores. */
export function reader(net) {
  const g = net.group ? 4 : 1, L = net.shapes.slice(0, 3).map(([o, i, h], l) => { const w = net.w[l], W = []; for (let a = 0; a < o; a++) for (let r = 0; r < g; r++) for (let b = 0; b < i; b++) for (let q = 0; q < h; q++) { const at = 9 * ((a * i + b) * h + (l && g > 1 ? (q - r + 4) % 4 : q)); W.push(turn(Array.from(w.subarray(at, at + 9)), 3, r)); } return { out: o * g, inn: i * h, W, bias: seq(o * g, (x) => net.w[3 + l][Math.floor(x / g)]) }; });
  const conv = (x, n, { out, inn, W, bias }) => { const m = n - 2; return seq(out, (a) => { const o = new Float64Array(m * m).fill(bias[a]); for (let b = 0; b < inn; b++) { const f = x[b], w = W[a * inn + b]; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const p = i * n + j; o[i * m + j] += f[p] * w[0] + f[p + 1] * w[1] + f[p + 2] * w[2] + f[p + n] * w[3] + f[p + n + 1] * w[4] + f[p + n + 2] * w[5] + f[p + 2 * n] * w[6] + f[p + 2 * n + 1] * w[7] + f[p + 2 * n + 2] * w[8]; } } for (let i = 0; i < o.length; i++) if (o[i] < 0) o[i] = 0; return o; }); };
  return (pic) => { let x = conv([pic], 21, L[0]).map((m) => pool(m, 19, 3, 2)); x = conv(x, 9, L[1]).map((m) => pool(m, 7, 3, 2)); x = conv(x, 3, L[2]).map((m) => Math.max(...m)); const z = seq(x.length / g, (a) => Math.max(...x.slice(a * g, a * g + g))), W = net.w[6], b = net.w[7]; return seq(10, (c) => z.reduce((s, q, a) => s + q * W[c * z.length + a], b[c])); };
}
export const chances = (score) => { const m = Math.max(...score), e = score.map((x) => Math.exp(x - m)), s = e.reduce((a, b) => a + b); return e.map((x) => x / s); };
/** Turn a 21 × 21 picture to the left by any angle, mixing the four nearest squares. */
export function turnAny(f, deg, n = 21) { const q = ((deg % 360) + 360) % 360; if (q % 90 === 0) return turn(f, n, q / 90); const c = Math.cos((q * Math.PI) / 180), s = Math.sin((q * Math.PI) / 180), at = (i, j) => (i < 0 || j < 0 || i >= n || j >= n ? 0 : f[i * n + j]); return seq(n * n, (p) => { const y = (2 * Math.floor(p / n) + 1) / n - 1, x = (2 * (p % n) + 1) / n - 1, u = ((c * x - s * y + 1) * n - 1) / 2, v = ((s * x + c * y + 1) * n - 1) / 2, j = Math.floor(u), i = Math.floor(v), a = u - j, b = v - i; return (1 - b) * ((1 - a) * at(i, j) + a * at(i, j + 1)) + b * ((1 - a) * at(i + 1, j) + a * at(i + 1, j + 1)); }); }
/** 16 × 16 digit, ink 0–4, put into the 21 × 21 field. */
export const digit = (px) => seq(441, (q) => { const i = Math.floor(q / 21) - 2, j = (q % 21) - 2; return i < 0 || j < 0 || i > 15 || j > 15 ? 0 : Number(px[i * 16 + j]) / 4; });
export const top = (x) => x.reduce((b, y, i) => (y > x[b] ? i : b), 0);

/* ── graphs: n nodes 0 … n − 1, edges as pairs [a, b] with a < b ── */
export const edgeKey = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`);
export const toggleEdge = (edges, a, b) => { const k = edgeKey(a, b), kept = edges.filter((e) => edgeKey(...e) !== k); return kept.length < edges.length ? kept : [...edges, a < b ? [a, b] : [b, a]]; };
export const neighbours = (n, edges) => { const N = seq(n, () => []); edges.forEach(([a, b]) => { N[a].push(b); N[b].push(a); }); N.forEach((l) => l.sort((a, b) => a - b)); return N; };
export function distances(N, from) { const d = N.map(() => Infinity); d[from] = 0; const q = [from]; for (const a of q) for (const b of N[a]) if (d[b] === Infinity) { d[b] = d[a] + 1; q.push(b); } return d; }
export const validEdges = (n, e) => Array.isArray(e) && e.length <= (n * (n - 1)) / 2 && e.every((p) => Array.isArray(p) && p.length === 2 && Number.isInteger(p[0]) && Number.isInteger(p[1]) && p[0] >= 0 && p[0] < p[1] && p[1] < n) && new Set(e.map((p) => edgeKey(...p))).size === e.length;

/* ── 8.10: one number per node. New number = tanh(OWN · own + SENT · collected). ── */
export const OWN = 0.6, SENT = 0.5;
/** Collect what the neighbours send. `first` takes only the neighbour that stands first in the list; `place` is the sum plus the node’s own place in the list. */
export function collect(how, h, list, i) { if (how === 'place') return list.reduce((s, j) => s + h[j], 0) + (i + 1) / h.length; if (!list.length) return 0; if (how === 'first') return h[list[0]]; if (how === 'max') return Math.max(...list.map((j) => h[j])); const s = list.reduce((q, j) => q + h[j], 0); return how === 'mean' ? s / list.length : s; }
export const pass = (h, N, how) => h.map((x, i) => Math.tanh(OWN * x + SENT * collect(how, h, N[i], i)));
export const run = (h, N, how, rounds) => { const all = [h]; for (let t = 0; t < rounds; t++) all.push(pass(all[t], N, how)); return all; };
/** order[i] = node that stands at place i of the new list. */
export const reorder = (x, order) => order.map((a) => x[a]);
export const reorderEdges = (edges, order) => { const at = []; order.forEach((a, i) => { at[a] = i; }); return edges.map(([a, b]) => (at[a] < at[b] ? [at[a], at[b]] : [at[b], at[a]])); };
export const newOrder = (n, seed) => { const r = random(seed * 7919 + 3); let o = shuffle(seq(n), r); while (o.every((a, i) => a === i)) o = shuffle(seq(n), r); return o; };
/** Repeated plain averaging over the neighbours (and the node itself). A node with nothing to average keeps its number. */
export function averaging(N, self) { const L = N.map((l, i) => (self || !l.length ? [...l, i] : l)), size = L.map((l) => l.length), all = size.reduce((a, b) => a + b, 0), share = size.map((s) => s / all); return { L, size, share, step: (h) => L.map((l) => l.reduce((s, j) => s + h[j], 0) / l.length) }; }
/** Spread round the mean that averaging keeps: nodes count in proportion to the length of their lists. */
export const spread = (h, share) => { const m = h.reduce((s, x, i) => s + x * share[i], 0); return Math.sqrt(h.reduce((s, x, i) => s + share[i] * (x - m) ** 2, 0)); };
export const symmetric = ({ L, size }) => L.map((l, i) => L.map((_, j) => (l.includes(j) ? 1 / Math.sqrt(size[i] * size[j]) : 0)));
export const twoSided = (N) => { const c = N.map(() => 0); let ok = true; N.forEach((_, s) => { if (c[s]) return; c[s] = 1; const q = [s]; for (const a of q) for (const b of N[a]) { if (!c[b]) { c[b] = -c[a]; q.push(b); } else if (c[b] === c[a]) ok = false; } }); return ok; };

/* ── 8.11: colour refinement on several graphs at once ── */
/** What a node reports about its neighbours’ colours: all of them (sum), their shares (mean), or only which occur (max). */
const REPORT = { sum: (c) => c.join(), mean: (c) => { const m = new Map(); c.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1)); const g = [...m.values()].reduce((a, b) => { while (b) [a, b] = [b, a % b]; return a; }, 0); return [...m].map(([x, k]) => `${x}:${k / g}`).join(); }, max: (c) => [...new Set(c)].join() };
/** graphs: [{ N, label? }]. Returns rounds[r][g][node] = colour number. A class that splits leaves its number to its largest part. */
export function refine(graphs, rounds, how = 'sum') {
  let next = 0; const first = new Map(), start = graphs.map(({ N, label }) => N.map((_, i) => { const k = String(label ? label[i] : 0); if (!first.has(k)) first.set(k, next++); return first.get(k); })), out = [start];
  for (let r = 0; r < rounds; r++) {
    const old = out[r], groups = new Map(), sig = graphs.map(({ N }, g) => N.map((l, i) => { const s = `${old[g][i]}|${REPORT[how](l.map((j) => old[g][j]).sort((a, b) => a - b))}`; groups.set(s, (groups.get(s) ?? 0) + 1); return s; }));
    const best = new Map(); [...groups].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).forEach(([s]) => { const c = s.slice(0, s.indexOf('|')); if (!best.has(c)) best.set(c, s); }); const id = new Map(); [...groups.keys()].sort().forEach((s) => { const c = s.slice(0, s.indexOf('|')); id.set(s, best.get(c) === s ? Number(c) : next++); });
    out.push(sig.map((l) => l.map((s) => id.get(s))));
  }
  return out;
}
export const tally = (colours) => { const m = new Map(); colours.forEach((c) => m.set(c, (m.get(c) ?? 0) + 1)); return m; };
export const equalTally = (a, b) => a.length === b.length && same(a.slice().sort((x, y) => x - y), b.slice().sort((x, y) => x - y));
/** Exact test by trying, colour by colour. Only for the small graphs here. */
export function isomorphic(n1, e1, n2, e2) {
  if (n1 !== n2 || e1.length !== e2.length) return false; const A = neighbours(n1, e1), B = neighbours(n2, e2), [a, b] = refine([{ N: A }, { N: B }], n1).at(-1); if (!equalTally(a, b)) return false; const to = new Array(n1).fill(-1), used = new Set();
  const go = (i) => { if (i === n1) return true; for (let j = 0; j < n1; j++) if (!used.has(j) && a[i] === b[j] && seq(i).every((q) => A[i].includes(q) === B[j].includes(to[q]))) { to[i] = j; used.add(j); if (go(i + 1)) return true; used.delete(j); } return false; }; return go(0);
}
export const triangles = (N) => N.reduce((s, l, i) => s + l.filter((j) => j > i).reduce((q, j) => q + N[j].filter((k) => k > j && l.includes(k)).length, 0), 0);
export const UNITS = 8;
const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
/** A message-passing network with random weights: new vector = tanh(own·W1 + collected·W2 + b), eight units, at the end the sum over all nodes. */
export function network(seed, layers) { const r = random(seed * 104729 + 11), mat = (a) => seq(a, () => seq(UNITS, () => gauss(r))); return seq(layers, (l) => ({ own: mat(l ? UNITS : 1), sent: mat(l ? UNITS : 1), b: seq(UNITS, () => gauss(r)) })); }
export function embed(net, N, x, how) { let h = x.map((q) => [q]); for (const { own, sent, b } of net) h = h.map((q, i) => { const l = N[i], m = q.map((_, d) => { if (!l.length) return 0; let s = how === 'max' ? -Infinity : 0; for (const j of l) s = how === 'max' ? Math.max(s, h[j][d]) : s + h[j][d]; return how === 'mean' ? s / l.length : s; }); return b.map((c, u) => { let s = c; for (let d = 0; d < q.length; d++) s += q[d] * own[d][u] + m[d] * sent[d][u]; return Math.tanh(s); }); }); return h; }
export const total = (h) => seq(UNITS, (u) => h.reduce((s, q) => s + q[u], 0));
export const gap = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0));
/** Graph from a whole number: bit k stands for the k-th pair (0,1), (0,2), … (n−2,n−1). */
export const fromBits = (n, bits) => { const e = []; let k = 0; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++, k++) if (Math.floor(bits / 2 ** k) % 2) e.push([a, b]); return e; };
/** Sort graphs of one size into groups that refinement cannot tell apart; result per round: group number of every graph. Same signatures as `refine`, numbered in order of appearance. */
export function census(list, n, rounds, how) {
  const g = list.map((b) => neighbours(n, fromBits(n, b))), out = [list.map(() => 0)]; let col = g.map(() => new Array(n).fill(0));
  for (let r = 0; r < rounds; r++) { const id = new Map(), key = new Map(); col = g.map((N, q) => N.map((l, i) => { const c = l.map((j) => col[q][j]).sort((a, b) => a - b), s = `${col[q][i]}|${REPORT[how](c)}`; let k = id.get(s); if (k === undefined) id.set(s, (k = id.size)); return k; })); out.push(col.map((c) => { const s = c.slice().sort((a, b) => a - b).join(); let k = key.get(s); if (k === undefined) key.set(s, (k = key.size)); return k; })); }
  return out;
}
