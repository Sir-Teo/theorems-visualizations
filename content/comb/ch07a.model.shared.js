// Exact models for COMB 7.1–7.4: shapes, hooks, standard and semistandard tableaux, Robinson–Schensted insertion. No drawing here.
// Conventions: English drawing (long row on top); rows and columns are counted from 0 in the code; a shape is a weakly decreasing list of positive integers.
import { intPartitions, conjugate } from './ch01.shared.js';
export { intPartitions, conjugate };

export const total = (a) => a.reduce((s, x) => s + x, 0);
export const factorial = (n) => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return r; };
export const cellsOf = (shape) => shape.flatMap((len, i) => Array.from({ length: len }, (_, j) => [i, j]));
export const inShape = (shape, i, j) => i >= 0 && j >= 0 && j < (shape[i] ?? 0);
/** Rows whose last cell can be taken off. */
export const corners = (shape) => shape.map((_, i) => i).filter((i) => shape[i] > (shape[i + 1] ?? 0));
/** Rows (the next empty one included) to which one cell can be added. */
export const notches = (shape) => [...shape, 0].map((_, i) => i).filter((i) => i === 0 || (shape[i] ?? 0) < shape[i - 1]);
export const minus = (shape, i) => shape.map((x, k) => (k === i ? x - 1 : x)).filter((x) => x > 0);
export const plus = (shape, i) => (i === shape.length ? [...shape, 1] : shape.map((x, k) => (k === i ? x + 1 : x)));

// ── hooks ──
export function hookLengths(shape) { const c = conjugate(shape); return shape.map((len, i) => Array.from({ length: len }, (_, j) => len - j + c[j] - i - 1)); }
/** The hook of a cell: the cell itself, the cells to its right, the cells below it. */
export function hookOf(shape, i, j) { const out = [[i, j]]; for (let t = j + 1; t < shape[i]; t++) out.push([i, t]); for (let s = i + 1; s < shape.length && shape[s] > j; s++) out.push([s, j]); return out; }
export const hookProduct = (shape) => hookLengths(shape).flat().reduce((p, h) => p * BigInt(h), 1n);
export const fHook = (shape) => factorial(total(shape)) / hookProduct(shape);
/** Lemma 1 of the 1954 paper: hook lengths to the right (own cell included) and the differences h(cell) − h(cell below). */
export function lemmaNumbers(shape, i, j) { const H = hookLengths(shape), arm = H[i].slice(j), leg = []; for (let s = i + 1; s < shape.length && shape[s] > j; s++) leg.push(H[i][j] - H[s][j]); return { h: H[i][j], arm, leg }; }

// ── counting by taking off corners; independent of the hook formula ──
const skewMemo = new Map();
/** Number of ways to grow the shape `from` into `shape`, one corner at a time: standard fillings of the cells in between. */
export function growths(shape, from = []) {
  if (from.length > shape.length || from.some((x, i) => x > shape[i])) return 0n;
  const need = total(shape) - total(from); if (!need) return 1n;
  const key = `${shape}|${from}`; let r = skewMemo.get(key);
  if (r === undefined) { r = 0n; for (const i of corners(shape)) r += growths(minus(shape, i), from); skewMemo.set(key, r); }
  return r;
}
/** All partial standard fillings as blocks: row t holds the fillings after t numbers, x and w count complete tableaux. */
export function icicle(shape) {
  const n = total(shape), rows = Array.from({ length: n + 1 }, () => []);
  const go = (mu, t, x, path) => { const w = Number(growths(shape, mu)); rows[t].push({ x, w, path, row: path.at(-1) }); let at = x; for (const i of notches(mu)) { const nu = plus(mu, i), k = Number(growths(shape, nu)); if (!k) continue; go(nu, t + 1, at, [...path, i]); at += k; } };
  go([], 0, 0, []); return rows;
}
/** The filling described by a growth path (list of rows). */
export function fromPath(path) { const T = []; path.forEach((i, k) => (T[i] ??= []).push(k + 1)); return T; }
/** All standard tableaux of a shape, as growth paths in a fixed order. */
export function pathsOf(shape) { const out = []; const go = (mu, path) => { if (path.length === total(shape)) { out.push(path); return; } for (const i of notches(mu)) if ((mu[i] ?? 0) < (shape[i] ?? 0)) go(plus(mu, i), [...path, i]); }; go([], []); return out; }
/** A uniformly random standard tableau: the last cell is a corner chosen with chance f(rest)/f(shape). */
export function randomSYT(shape, r) {
  const T = shape.map((len) => Array(len).fill(0)); let mu = shape;
  for (let k = total(shape); k > 0; k--) { let u = r() * Number(growths(mu)), pick = -1; for (const i of corners(mu)) { pick = i; u -= Number(growths(minus(mu, i))); if (u < 0) break; } T[pick][mu[pick] - 1] = k; mu = minus(mu, pick); }
  return T;
}
/** A uniformly random pair of standard tableaux of one shape with n cells: the shape has chance f²/Σf², then both fillings are drawn. No word is used. */
export function randomPair(n, r) {
  const list = intPartitions(n).map((s) => [s, Number(growths(s)) ** 2]); let u = r() * list.reduce((a, q) => a + q[1], 0); const [s] = list.find((q) => (u -= q[1]) < 0) ?? list.at(-1);
  return { P: randomSYT(s, r), Q: randomSYT(s, r) };
}
export const isStandard = (T) => { const a = T.flat(), s = new Set(a); return a.every((x) => Number.isInteger(x) && x >= 1 && x <= a.length) && s.size === a.length && T.every((r, i) => r.length > 0 && (i === 0 || r.length <= T[i - 1].length)) && !clashes(T, true).length; };
export const shapeOf = (T) => T.map((r) => r.length);
export const transposeT = (T) => (T[0] ?? []).map((_, j) => T.filter((r) => r.length > j).map((r) => r[j]));
/** Pairs of neighbouring cells that break the rules; empty cells (0) are left out. Columns are always strict. */
export function clashes(T, strictRows) {
  const out = []; T.forEach((r, i) => r.forEach((x, j) => { if (!x) return; const e = r[j + 1], s = T[i + 1]?.[j]; if (e && (strictRows ? e <= x : e < x)) out.push([i, j, i, j + 1]); if (s && s <= x) out.push([i, j, i + 1, j]); })); return out;
}

// ── semistandard fillings with letters 1..m ──
/** Number of semistandard fillings that agree with the given cells (0 = open). strictRows: rows strict as well. Exact below 2^53. */
export function countSS(T, m, strictRows = false) {
  let live = new Map([['', [1, null]]]);
  for (const row of T) {
    const next = new Map();
    for (const [, [count, above]] of live) {
      const cur = []; const go = (j, lo) => {
        if (j === row.length) { const k = cur.join(), q = next.get(k); if (q) q[0] += count; else next.set(k, [count, cur.slice()]); return; }
        for (let x = Math.max(lo, above ? above[j] + 1 : 1); x <= m; x++) { if (row[j] && row[j] !== x) continue; cur.push(x); go(j + 1, strictRows ? x + 1 : x); cur.pop(); }
      }; go(0, 1);
    }
    live = next;
  }
  let s = 0; for (const [c] of live.values()) s += c; return s;
}
/** The same number for an empty shape from the hook–content product ∏ (m + j − i)/h. */
export function contentCount(shape, m) { let a = 1n; for (const [i, j] of cellsOf(shape)) a *= BigInt(m + j - i); return a / hookProduct(shape); }
/** A uniformly random semistandard filling, or null if there is none. */
export function randomSS(shape, m, r) {
  const T = shape.map((len) => Array(len).fill(0)); let left = countSS(T, m); if (!left) return null;
  for (const [i, j] of cellsOf(shape)) { let u = r() * left; for (let x = 1; x <= m; x++) { T[i][j] = x; const c = countSS(T, m); if (!c) continue; left = c; u -= c; if (u < 0) break; } if (T[i][j] && !countSS(T, m)) for (let x = m; x >= 1; x--) { T[i][j] = x; const c = countSS(T, m); if (c) { left = c; break; } } }
  return T;
}

// ── exact fractions ──
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a < 0n ? -a : a; };
export const frac = (a, b = 1n) => { const g = gcd(a, b) || 1n; return [a / g, b / g]; };
export const fadd = (p, q) => frac(p[0] * q[1] + q[0] * p[1], p[1] * q[1]);
export const fmul = (p, q) => frac(p[0] * q[0], p[1] * q[1]);
export const feq = (p, q) => p[0] === q[0] && p[1] === q[1];
export const fnum = (p) => { const s = p[1].toString().length - 15; if (s <= 0) return Number(p[0]) / Number(p[1]); const k = 10n ** BigInt(s); return Number(p[0] / k) / Number(p[1] / k); };

// ── the hook walk ──
/** Cells to which the walk may jump: 'hook' and 'top' use all other cells of the hook, 'near' only the next cell right and the next below. */
export const jumps = (shape, i, j, rule) => (rule === 'near' ? [[i, j + 1], [i + 1, j]].filter(([a, b]) => inShape(shape, a, b)) : hookOf(shape, i, j).slice(1));
/** Exact chance that the walk stops at each corner, as fractions [row, chance]. */
export function walkLaw(shape, rule = 'hook') {
  const memo = new Map(), rows = corners(shape);
  const at = (i, j) => { const key = `${i},${j}`; let r = memo.get(key); if (r) return r; const to = jumps(shape, i, j, rule); if (!to.length) r = rows.map((c) => frac(c === i ? 1n : 0n)); else { r = rows.map(() => frac(0n)); for (const [a, b] of to) at(a, b).forEach((p, k) => { r[k] = fadd(r[k], p); }); r = r.map((p) => fmul(p, [1n, BigInt(to.length)])); } memo.set(key, r); return r; };
  const starts = rule === 'top' ? [[0, 0]] : cellsOf(shape); let sum = rows.map(() => frac(0n));
  for (const [i, j] of starts) at(i, j).forEach((p, k) => { sum[k] = fadd(sum[k], p); });
  return rows.map((c, k) => [c, fmul(sum[k], [1n, BigInt(starts.length)])]);
}
/** What a fair sampler needs: the share of standard tableaux whose largest number sits in each corner. */
export const cornerLaw = (shape) => corners(shape).map((i) => [i, frac(growths(minus(shape, i)), growths(shape))]);
export const walkStart = (shape, rule, r) => { if (rule === 'top') return [0, 0]; const c = cellsOf(shape); return c[Math.min(c.length - 1, Math.floor(r() * c.length))]; };
export const walkNext = (shape, [i, j], rule, r) => { const to = jumps(shape, i, j, rule); return to.length ? to[Math.min(to.length - 1, Math.floor(r() * to.length))] : null; };
export function wholeWalk(shape, rule, r) { const path = [walkStart(shape, rule, r)]; for (let q; (q = walkNext(shape, path.at(-1), rule, r));) path.push(q); return path; }

/** All n! fillings of a small shape; for each the cells that hold the least number of their hook, as a bit mask over cellsOf(shape). */
export function hookMinima(shape) {
  const cells = cellsOf(shape), n = cells.length, at = new Map(cells.map(([i, j], k) => [`${i},${j}`, k])), hooks = cells.map(([i, j]) => hookOf(shape, i, j).map(([a, b]) => at.get(`${a},${b}`))), out = [];
  const cur = Array(n).fill(0), used = Array(n + 1).fill(false); const go = (k) => { if (k === n) { let mask = 0; hooks.forEach((h, c) => { if (h.every((q) => cur[q] >= cur[c])) mask |= 1 << c; }); out.push({ fill: cur.slice(), mask }); return; } for (let x = 1; x <= n; x++) if (!used[x]) { used[x] = true; cur[k] = x; go(k + 1); used[x] = false; } }; go(0); return out;
}

// ── Robinson–Schensted ──
/** Row insertion of x: returns the row that grew. T is changed. trail collects [row, column, entering, leaving or 0]. */
export function insert(T, x, trail) {
  for (let i = 0; ; i++) { const row = (T[i] ??= []), j = row.findIndex((y) => y > x); if (j < 0) { row.push(x); trail?.push([i, row.length - 1, x, 0]); return i; } const y = row[j]; row[j] = x; trail?.push([i, j, x, y]); x = y; }
}
export function rs(word) { const P = [], Q = []; word.forEach((x, k) => { const i = insert(P, x); (Q[i] ??= []).push(k + 1); }); return { P, Q }; }
const copy = (T) => T.map((r) => r.slice());
/** Every row visit of the insertion of a word, as pictures: {P, Q, k (letters read), row, col, x, out, seen}. Frame 0 is the empty start. */
export function insertFrames(word) {
  const P = [], Q = [], out = [{ P: [], Q: [], k: 0 }];
  word.forEach((letter, k) => { let x = letter; for (let i = 0; x; i++) { const row = (P[i] ??= []), j = row.findIndex((y) => y > x), col = j < 0 ? row.length : j, y = j < 0 ? 0 : row[j]; row[col] = x; if (!y) (Q[i] ??= []).push(k + 1); out.push({ P: copy(P), Q: copy(Q), k: k + 1, row: i, col, x, out: y }); x = y; } });
  return out;
}
/** The way back: every row visit of the reversed insertion. word is filled from its end. */
export function removeFrames(P0, Q0) {
  const P = copy(P0), Q = copy(Q0), n = total(shapeOf(P)), word = Array(n).fill(0), out = [{ P: copy(P), Q: copy(Q), k: n, word: word.slice() }];
  for (let k = n; k > 0; k--) {
    const r = Q.findIndex((row) => row.at(-1) === k); Q[r].pop(); if (!Q[r].length) Q.pop(); let x = P[r].pop(); if (!P[r].length) P.pop();
    if (r === 0) word[k - 1] = x; out.push({ P: copy(P), Q: copy(Q), k, row: r, col: (P[r] ?? []).length, x: 0, out: x, first: true, word: word.slice() });
    for (let i = r - 1; i >= 0; i--) { let j = P[i].length - 1; while (P[i][j] > x) j--; const y = P[i][j]; P[i][j] = x; if (i === 0) word[k - 1] = y; out.push({ P: copy(P), Q: copy(Q), k, row: i, col: j, x, out: y, word: word.slice() }); x = y; }
  }
  return out;
}
export const unRS = (P, Q) => removeFrames(P, Q).at(-1).word;
export const inverse = (w) => { const out = []; w.forEach((x, i) => { out[x - 1] = i + 1; }); return out; };
export const reversed = (w) => w.slice().reverse();
export const complement = (w) => w.map((x) => w.length + 1 - x);
/** Schützenberger evacuation of a standard tableau, through the word: Q of the reversed complement. */
export const evacuation = (T) => { const word = T.slice().reverse().flat(); return rs(complement(reversed(word))).P; };
export const same = (S, T) => JSON.stringify(S) === JSON.stringify(T);
/** Viennot's shadow lines of points [x, y]: each line lists its points from left (high) to right (low); inner corners are the points for the next row. */
export function shadows(points) {
  let rest = points.slice().sort((a, b) => a[0] - b[0]); const lines = [], next = [];
  while (rest.length) { const line = [], keep = []; let low = Infinity; for (const p of rest) if (p[1] < low) { line.push(p); low = p[1]; } else keep.push(p); lines.push(line); for (let i = 1; i < line.length; i++) next.push([line[i][0], line[i - 1][1]]); rest = keep; }
  return { lines, next };
}

/** For all permutations of n: the shapes, a list of all standard tableaux per shape and a key → index map. */
export function shapeTable(n) { return intPartitions(n).map((shape) => { const paths = pathsOf(shape), tabs = paths.map(fromPath); return { shape, f: tabs.length, tabs, index: new Map(tabs.map((T, i) => [JSON.stringify(T), i])) }; }); }
export function locate(table, word) { const { P, Q } = rs(word), key = String(shapeOf(P)), s = table.findIndex((t) => String(t.shape) === key), t = table[s]; return { s, p: t.index.get(JSON.stringify(P)), q: t.index.get(JSON.stringify(Q)), P, Q }; }
/** The k-th word (0 ≤ k < n!) in dictionary order. */
export function wordAt(n, k) { const left = Array.from({ length: n }, (_, i) => i + 1), out = []; let f = Number(factorial(n)); for (let i = n; i >= 1; i--) { f /= i; const q = Math.floor(k / f); k -= q * f; out.push(left.splice(q, 1)[0]); } return out; }
