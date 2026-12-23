// Models for COMB 7.5, 7.6, 7.7 and 7.12: row insertion, chains, big random permutations, involutions, matrices.
// Conventions: English drawing (longest row on top). P holds the inserted letters, Q records when (or with which upper letter) a cell appeared.
import { conjugate, intPartitions } from './ch01.shared.js';
import { TW } from './ch07b.data.shared.js';
export { conjugate, intPartitions };

export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const shapeOf = (T) => T.map((r) => r.length);
/** The random generator of the site (mulberry32), so that a seed gives the same numbers as v.rng(seed). */
export function random(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Random permutation of 1..n: Fisher–Yates from the end. */
export function permutation(n, seed) { const r = random(seed), a = range(n).map((i) => i + 1); for (let j = n - 1; j > 0; j--) { const k = Math.floor((j + 1) * r()); [a[j], a[k]] = [a[k], a[j]]; } return a; }

/* ── insertion ── */
/** Row insertion in place: x replaces the first entry strictly larger than x and that entry goes on to the next row. Returns the path [{ row, col, put, out }]. */
export function insert(P, x) {
  const path = []; for (let i = 0; ; i++) { if (i === P.length) P.push([]); const R = P[i], j = R.findIndex((y) => y > x); if (j < 0) { path.push({ row: i, col: R.length, put: x, out: null }); R.push(x); return path; } path.push({ row: i, col: j, put: x, out: R[j] }); [R[j], x] = [x, R[j]]; }
}
/** Insertion of a whole lower line; `top` is the upper line (default 1, 2, …). */
export function insertAll(low, top = low.map((_, i) => i + 1)) { const P = [], Q = []; let path = []; low.forEach((x, k) => { path = insert(P, x); const { row } = path[path.length - 1]; (Q[row] ??= []).push(top[k]); }); return { P, Q, path }; }
/** One step back: take the largest entry of Q (the rightmost of equal ones) and push the entry of P in that cell up. Changes P and Q; returns null if the cell is no corner. */
export function undo(P, Q) {
  let best = -Infinity, row = -1, col = -1; Q.forEach((r, i) => r.forEach((x, j) => { if (x > best || (x === best && j > col)) { best = x; row = i; col = j; } })); if (row < 0 || col !== Q[row].length - 1 || (Q[row + 1]?.length ?? 0) > col) return null;
  Q[row].pop(); let x = P[row].pop(); if (!Q[row].length) { Q.pop(); P.pop(); } for (let i = row - 1; i >= 0; i--) { let j = P[i].length - 1; while (j >= 0 && P[i][j] >= x) j--; if (j < 0) return null; [P[i][j], x] = [x, P[i][j]]; } return { top: best, low: x, row, col };
}
/** Undo everything; the pairs in their order, or null if the rule breaks down. */
export function undoAll(P0, Q0) { const P = P0.map((r) => [...r]), Q = Q0.map((r) => [...r]), out = []; while (Q.length) { const s = undo(P, Q); if (!s) return null; out.unshift([s.top, s.low]); } return out; }
export const semistandard = (T) => T.every((r, i) => r.every((x, j) => (j === 0 || r[j - 1] <= x) && (i === 0 || (T[i - 1].length > j && T[i - 1][j] < x))));

/* ── 7.5: chains ── */
/** Reads a word of different whole numbers. Reading stops at the first entry that cannot be used; `note` says why. */
export function parseWord(text, { most = 12, permutation: strict = false } = {}) {
  const t = String(text).trim(), parts = /^\d{2,}$/.test(t) && t.length <= most ? [...t] : t.split(/[\s,;]+/).filter(Boolean), word = []; let note = '';
  for (const p of parts) { if (!/^\d{1,2}$/.test(p) || Number(p) < 1) { note = 'Please use whole numbers from 1 to 99.'; break; } if (word.includes(Number(p))) { note = `${Number(p)} comes twice; reading stops there.`; break; } if (word.length === most) { note = `Only the first ${most} letters are read.`; break; } word.push(Number(p)); }
  if (strict && word.length) { const sorted = [...word].sort((a, b) => a - b), rank = word.map((x) => sorted.indexOf(x) + 1); if (rank.some((x, i) => x !== word[i])) { note ||= `Read by size, as ${rank.join(' ')}.`; return { word: rank, note }; } } return { word, note };
}
/** Schensted's classes: pile j holds every letter that ever stood in place j of row 1; `prev` points to the letter then in place j − 1. */
export function piles(word) { const piles_ = [], prev = [], place = []; word.forEach((x, i) => { let j = piles_.findIndex((p) => word[p[p.length - 1]] > x); if (j < 0) { j = piles_.length; piles_.push([]); } prev[i] = j ? piles_[j - 1][piles_[j - 1].length - 1] : -1; place[i] = j; piles_[j].push(i); }); const chain = []; for (let i = piles_.length ? piles_[piles_.length - 1].at(-1) : -1; i >= 0; i = prev[i]) chain.unshift(i); return { piles: piles_, prev, place, chain }; }
/** Length of a longest increasing subsequence by comparing all pairs; no tableau is used. */
export function longest(word) { const best = []; word.forEach((x, i) => { best[i] = 1; for (let j = 0; j < i; j++) if (word[j] < x) best[i] = Math.max(best[i], best[j] + 1); }); return Math.max(0, ...best); }
export const isSubsequence = (a, word) => { let i = 0; for (const x of word) if (x === a[i]) i++; return i === a.length; };
/** Largest number of letters covered by k increasing (or decreasing) subsequences, with one best choice: chains of places. */
export function bestUnion(word0, k, down = false) {
  const word = down ? word0.map((x) => -x) : word0, start = Array(k).fill(-1); let states = new Map([[start.join(), { last: start, n: 0, chains: null }]]); const val = (i) => (i < 0 ? -Infinity : word[i]);
  word.forEach((x, i) => { const next = new Map(states); for (const s of states.values()) { const seen = new Set(); s.last.forEach((l, c) => { if (seen.has(l) || val(l) >= x) return; seen.add(l); const last = [...s.last]; last[c] = i; const key = [...last].sort((a, b) => a - b).join(); if (!next.has(key) || next.get(key).n < s.n + 1) next.set(key, { last, n: s.n + 1, chains: { from: s.chains, c, i } }); }); } states = next; });
  let best = null; for (const s of states.values()) if (!best || s.n > best.n) best = s; const chains = range(k).map(() => []); for (let q = best.chains; q; q = q.from) chains[q.c].unshift(q.i); return { covered: best.n, chains: chains.sort((a, b) => b.length - a.length) };
}
/** Every longest increasing (or decreasing) subsequence, as lists of places. */
export function allLongest(word0, places, down = false) { const w = (i) => (down ? -word0[i] : word0[i]), len = new Map(); let top = 0; places.forEach((i, a) => { let b = 1; for (let c = 0; c < a; c++) if (w(places[c]) < w(i)) b = Math.max(b, len.get(places[c]) + 1); len.set(i, b); top = Math.max(top, b); }); const out = [], go = (tail, l) => { if (l === 0) { out.push(tail); return; } for (const i of places) if (len.get(i) === l && (!tail.length || (i < tail[0] && w(i) < w(tail[0])))) go([i, ...tail], l - 1); }; if (top) go([], top); return out; }
/** Take a longest one, then a longest of the rest, and so on, k times, with the luckiest choice every time. */
export function greedyUnion(word, k, down = false) { const memo = new Map(), go = (places, k_) => { if (!k_ || !places.length) return { covered: 0, chains: [] }; const key = `${places}|${k_}`; if (memo.has(key)) return memo.get(key); let best = null; for (const c of allLongest(word, places, down)) { const r = go(places.filter((i) => !c.includes(i)), k_ - 1); if (!best || c.length + r.covered > best.covered) best = { covered: c.length + r.covered, chains: [c, ...r.chains] }; } memo.set(key, best); return best; }; return go(range(word.length), k); }

/** Number of standard tableaux of a shape, by hooks (exact). */
export function standardCount(shape) { const c = conjugate(shape); let b = 1n, part = 1; shape.forEach((r, i) => { for (let j = 0; j < r; j++) { part *= r - j + c[j] - i - 1; if (part > 1e12) { b *= BigInt(part); part = 1; } } }); return factorial(sum(shape)) / (b * BigInt(part)); }
const FACTORIALS = [1n];
export const factorial = (n) => { while (FACTORIALS.length <= n) FACTORIALS.push(FACTORIALS.at(-1) * BigInt(FACTORIALS.length)); return FACTORIALS[n]; };
/** All shapes of n with f; and the number of permutations of n by (longest increasing, longest decreasing) = Σ f². */
export function shapeTable(n) { const shapes = intPartitions(n).map((s) => ({ shape: s, f: standardCount(s) })), cell = new Map(); for (const { shape, f } of shapes) { const k = `${shape[0] ?? 0},${shape.length}`; cell.set(k, (cell.get(k) ?? 0n) + f * f); } return { shapes, at: (p, q) => cell.get(`${p},${q}`) ?? 0n, total: factorial(n) }; }

/* ── 7.6: big random permutations ── */
/** n random numbers; with lean > 0 the k-th gets lean·k/n added, so late ones tend to be larger. Only their order matters. Every size has its own numbers. */
export function letters(n, seed, lean = 0) { const r = random(seed * 1000 + Math.round(20 * Math.log10(n))), a = new Float64Array(n); for (let i = 0; i < n; i++) a[i] = r() + (lean * i) / n; return a; }
/** Length of a longest increasing subsequence: only row 1 is kept. */
export function firstRow(a) { const t = []; for (let i = 0; i < a.length; i++) { const x = a[i]; let l = 0, h = t.length; while (l < h) { const m = (l + h) >> 1; if (t[m] <= x) l = m + 1; else h = m; } t[l] = x; } return t.length; }
/** Row insertion of a long list in slices: work(more) inserts letters while more() is true (asked every 200 letters). */
export function bigInsertion(a) {
  const rows = [], len = []; let k = 0; return { len, get read() { return k; }, get done() { return k === a.length; }, work(more = () => true) {
    while (k < a.length) { let x = a[k++]; for (let i = 0; ; i++) { if (i === rows.length) { rows.push(new Float64Array(16)); len.push(0); } let R = rows[i]; const L = len[i]; if (L === 0 || R[L - 1] <= x) { if (L === R.length) { rows[i] = new Float64Array(2 * L); rows[i].set(R); R = rows[i]; } R[L] = x; len[i]++; break; } let l = 0, h = L; while (l < h) { const m = (l + h) >> 1; if (R[m] <= x) l = m + 1; else h = m; } const y = R[l]; R[l] = x; x = y; } if (k % 200 === 0 && !more()) break; } return k === a.length; } };
}
/** Limit curve in corner coordinates: (columns, rows)/√n for 0 ≤ t ≤ π. */
export const limitPoint = (t) => { const y = (2 / Math.PI) * (Math.sin(t) - t * Math.cos(t)); return [y + 2 * Math.cos(t), y]; };
export const omega = (u) => (Math.abs(u) >= 2 ? Math.abs(u) : (2 / Math.PI) * (u * Math.asin(u / 2) + Math.sqrt(4 - u * u)));
/** All corners [column, row] of the edge of a shape, from the end of row 1 to the foot of column 1. */
export const corners = (rows) => [...[...rows].flatMap((l, i) => [[l, i], [l, i + 1]]), [0, rows.length]];
/** Signed distance along the diagonal from the limit curve to a point of the edge, in units of √n = q; positive: the shape sticks out. */
export const offCurve = ([c, r], q) => ((c + r) / q - omega((c - r) / q)) / Math.SQRT2;
/** The largest distance between edge and curve, { gap, at: [column, row] }. Between two corners the edge is steeper than the curve in the rotated picture, so the largest one is at a corner. */
export function edgeGap(rows) { const q = Math.sqrt(sum(rows)); let gap = 0, at = [0, 0]; for (const p of corners(rows)) { const g = Math.abs(offCurve(p, q)); if (g > gap) { gap = g; at = p; } } return { gap, at }; }
/** Bornemann's expansions for mean and variance of L_n (they rest on three hypotheses named in the source). */
export const MU = -1.7710868074, NU = 0.8131947928;
export const meanL = (n) => 2 * Math.sqrt(n) + 0.5 + MU * n ** (1 / 6) + 0.0658323879 * n ** (-1 / 6) + 0.2612227462 * n ** -0.5 - 0.1193839068 * n ** (-5 / 6);
export const varL = (n) => NU * n ** (1 / 3) - 1.2072050778 + 0.5671566369 * n ** (-1 / 3) + 0.0166921858 * n ** (-2 / 3);
/** Tracy–Widom distribution F₂: Hermite interpolation of the table (values and densities, step 0.1). */
export function F2(s) { if (s <= TW.from) return 0; const z = (s - TW.from) / 0.1, i = Math.floor(z); if (i >= TW.F.length - 1) return 1; const t = z - i, [a, b, c, d] = [TW.F[i], TW.F[i + 1], 0.1 * TW.p[i], 0.1 * TW.p[i + 1]]; return a + t * (c + t * (3 * (b - a) - 2 * c - d + t * (2 * (a - b) + c + d))); }
/** What the limit law says about the whole number l: F₂ at l minus F₂ at l − 1, with width n^a. */
export const lawAt = (l, n, a = 1 / 6) => F2((l - 2 * Math.sqrt(n)) / n ** a) - F2((l - 1 - 2 * Math.sqrt(n)) / n ** a);
export function moments(list) { const w = sum(list.map((x) => x[1])), m = sum(list.map((x) => x[0] * x[1])) / w; return { mean: m, sd: Math.sqrt(sum(list.map((x) => (x[0] - m) ** 2 * x[1])) / w), weight: w }; }
/** Patience: a card goes on a higher card or starts a new pile on the right. rule 'left': the leftmost pile allowed; 'any': one of the allowed piles at random. */
export function patience(deck, rule = 'left', seed = 1) { const r = random(seed + 777), P = []; for (const x of deck) { const ok = P.map((p, i) => [p.at(-1), i]).filter(([t]) => t > x).map((q) => q[1]); if (!ok.length) P.push([x]); else P[rule === 'left' ? ok[0] : ok[Math.floor(r() * ok.length)]].push(x); } return P; }

/* ── 7.7: involutions ── */
export const inverse = (w) => { const v = []; w.forEach((x, i) => { v[x - 1] = i + 1; }); return v; };
export const isInvolution = (w) => w.every((x, i) => w[x - 1] === i + 1);
export function involutions(n) { const out = [], w = Array(n).fill(0), go = (i) => { while (i < n && w[i]) i++; if (i === n) { out.push([...w]); return; } w[i] = i + 1; go(i + 1); w[i] = 0; for (let j = i + 1; j < n; j++) if (!w[j]) { w[i] = j + 1; w[j] = i + 1; go(i + 1); w[i] = w[j] = 0; } }; go(0); return out; }
/** Involutions of n letters with exactly r fixed points: choose them, then pair the rest. */
export function pairings(n, r) { if (r < 0 || r > n || (n - r) % 2) return 0; let c = 1; for (let i = 0; i < r; i++) c = (c * (n - i)) / (i + 1); for (let m = n - r - 1; m > 1; m -= 2) c *= m; return Math.round(c); }
export const oddColumns = (shape) => conjugate(shape).filter((c) => c % 2).length;
/** A random involution: from the left, a point stays fixed with probability a(m−1)/a(m) when m points are free, so all are equally likely. */
export function randomInvolution(n, seed) { const r = random(seed), a = [1, 1]; for (let m = 2; m <= n; m++) a[m] = a[m - 1] + (m - 1) * a[m - 2]; const w = Array(n).fill(0), free = range(n); while (free.length) { const m = free.length, i = free.shift(); if (r() < a[m - 1] / a[m]) w[i] = i + 1; else { const j = free.splice(Math.floor(r() * (m - 1)), 1)[0]; w[i] = j + 1; w[j] = i + 1; } } return w; }
/** Shadow lines of points with different x and different y (light from the lower left): lines of falling points, and the inner corners, which are the points of the next row. */
export function shadows(points) { const P = [...points].sort((a, b) => a[0] - b[0]), lines = []; for (const p of P) { const l = lines.find((q) => q.at(-1)[1] > p[1]); if (l) l.push(p); else lines.push([p]); } return { lines, corners: lines.flatMap((l) => l.slice(1).map((p, i) => [p[0], l[i][1]])) }; }
/** Levels of the construction for a permutation: level k has as many lines as row k has cells. */
export function levels(w) { const out = []; let pts = w.map((y, i) => [i + 1, y]); while (pts.length) { const s = shadows(pts); out.push({ points: pts, ...s }); pts = s.corners; } return out; }

/* ── 7.12: matrices ── */
/** Reads a matrix such as "1 0 2 / 0 1 1": rows split by / or ;. At most 6 × 7, whole entries, sum at most `most`; what does not fit is left out and named. */
export function parseMatrix(text, most = 20) { const rows = String(text).split(/[/;]/).map((r) => r.trim().split(/[\s,]+/).filter(Boolean)); let note = '', left = most; const cut = rows.slice(0, 6).map((r) => r.slice(0, 7)); if (rows.length > 6 || rows.some((r) => r.length > 7)) note = 'Only 6 rows and 7 columns are read.'; const width = Math.max(1, ...cut.map((r) => r.length)), A = cut.map((r) => range(width).map((j) => { const t = r[j] ?? '0'; if (!/^\d{1,2}$/.test(t)) { note ||= 'What is not a whole number is read as 0.'; return 0; } const x = Math.min(left, Number(t)); if (x < Number(t)) note ||= `The sum is cut at ${most}.`; left -= x; return x; })); return { A, note }; }
/** The two-line array: the pair (i, j) as often as the entry says, rows from top to bottom; inside a row from left to right (the rule) or from right to left. */
export function pairsOf(A, order = 'right') { const out = []; A.forEach((r, i) => { const row = r.flatMap((x, j) => Array(x).fill(0).map(() => [i + 1, j + 1])); out.push(...(order === 'right' ? row : row.reverse())); }); return out; }
export function matrixOf(pairs, m, n) { const A = range(m).map(() => Array(n).fill(0)); for (const [i, j] of pairs) A[i - 1][j - 1]++; return A; }
export const rsk = (pairs) => insertAll(pairs.map((p) => p[1]), pairs.map((p) => p[0]));
/** Number of semistandard tableaux of a shape with entries 1..n (hook-content formula, exact). */
export function semistandardCount(shape, n) { if (shape.length > n) return 0n; const c = conjugate(shape); let a = 1n, b = 1n; shape.forEach((r, i) => { for (let j = 0; j < r; j++) { a *= BigInt(n + j - i); b *= BigInt(r - j + c[j] - i - 1); } }); return a / b; }
/** Schur polynomial at numbers: take off the cells with the largest entry (a horizontal strip) and go on with one variable less. */
export function schur(shape, x) { const go = (s, k) => { if (k === 0) return s.some((r) => r) ? 0 : 1; if (s.slice(k).some((r) => r)) return 0; const y = x[k - 1]; let out = 0; const strip = (i, mu, d) => { if (i === k) { out += go(mu, k - 1) * y ** d; return; } const hi = s[i] ?? 0, lo = s[i + 1] ?? 0; for (let r = lo; r <= hi; r++) strip(i + 1, [...mu, r], d + hi - r); }; strip(0, [], 0); return out; }; return go([...shape], x.length); }
/** Part of each degree d ≤ D of ∏ 1/(1 − x_i y_j): one geometric series after another, no tableau used. */
export function productParts(x, y, D) { const a = Array(D + 1).fill(0); a[0] = 1; for (const p of x) for (const q of y) for (let d = 1; d <= D; d++) a[d] += p * q * a[d - 1]; return a; }
/** The same part from tableaux: s_λ(x)·s_λ(y) for every shape of d with at most min(m, n) rows. */
export const tableauParts = (x, y, d) => intPartitions(d).filter((s) => s.length <= Math.min(x.length, y.length)).map((shape) => ({ shape, value: schur(shape, x) * schur(shape, y) }));
const choose = (n, k) => { if (k < 0 || k > n) return 0n; let c = 1n; for (let i = 1; i <= k; i++) c = (c * BigInt(n - k + i)) / BigInt(i); return c; };
/** Matrices with m rows, n columns and sum d: any whole entries, or only 0 and 1. */
export const matrixCount = (m, n, d, zeroOne = false) => (zeroOne ? choose(m * n, d) : choose(m * n + d - 1, d));
/** Pairs of tableaux: P of shape λ with entries up to n, Q of the same or of the flipped shape with entries up to m. */
export const pairCounts = (m, n, d, flipped = false) => intPartitions(d).map((shape) => ({ shape, p: semistandardCount(shape, n), q: semistandardCount(flipped ? conjugate(shape) : shape, m) })).filter((s) => s.p * s.q > 0n);
