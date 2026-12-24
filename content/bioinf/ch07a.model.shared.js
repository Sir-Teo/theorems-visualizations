// Models for BIOINF 7.1–7.3: sum-of-pairs sums, exact tables for several sequences, the Carrillo–Lipman tube, centre stars.
// Every function minimises a COST. A similarity score is used as its negative.
import { B62, PROT, aaIndex } from './ch02.shared.js';

export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / Math.max(1, n)));
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sum = (xs) => { let s = 0; for (const x of xs) s += x; return s; };
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── costs; two gaps always cost 0 ── */
const withGaps = (gap, f) => (a, b) => (a === '-' ? (b === '-' ? 0 : gap) : b === '-' ? gap : f(a, b));
export const unit = withGaps(1, (a, b) => (a === b ? 0 : 1));
/** Match +1, mismatch −1, gap −2, as a cost. */
export const simple = withGaps(2, (a, b) => (a === b ? -1 : 1));
/** BLOSUM62 with 8 per gap sign, as a cost. */
export const blosum = withGaps(8, (a, b) => -B62[aaIndex(a)][aaIndex(b)]);
/** Unit costs, but the letters a and b differ by `price`. */
export const dear = (price) => withGaps(1, (x, y) => (x === y ? 0 : (x === 'a' && y === 'b') || (x === 'b' && y === 'a') ? price : 1));

/* ── sums of one alignment (rows of equal length) ── */
export const columnCost = (rows, j, cost) => { let s = 0; for (let a = 0; a < rows.length; a++) for (let b = a + 1; b < rows.length; b++) s += cost(rows[a][j], rows[b][j]); return s; };
export const columnCosts = (rows, cost) => Array.from({ length: rows[0].length }, (_, j) => columnCost(rows, j, cost));
/** Rows a and b cut out of the alignment, without the columns that hold two gaps. */
export function induced(rows, a, b) { let x = '', y = '', from = []; for (let j = 0; j < rows[a].length; j++) if (rows[a][j] !== '-' || rows[b][j] !== '-') { x += rows[a][j]; y += rows[b][j]; from.push(j); } return { x, y, from }; }
/** Cost of two rows when the first sign of a gap costs `open` and each further sign of the same gap costs `extend`. */
export function affinePair(x, y, letters, open, extend) { let s = 0; for (let j = 0; j < x.length; j++) { if (x[j] === '-') s += j && x[j - 1] === '-' ? extend : open; else if (y[j] === '-') s += j && y[j - 1] === '-' ? extend : open; else s += letters(x[j], y[j]); } return s; }
export const spCost = (rows, cost) => sum(columnCosts(rows, cost));
export const strip = (row) => row.replaceAll('-', '');
export function dropEmpty(rows) { const keep = [...rows[0]].map((_, j) => rows.some((r) => r[j] !== '-')); return rows.map((r) => [...r].filter((_, j) => keep[j]).join('')); }

/* ── edits ── */
/** The gap sign at column c of row r changes places with the next letter in the direction dir. Null if there is none. */
export function moveGap(rows, r, c, dir) {
  if (rows[r][c] !== '-') return null; let j = c + dir; while (j >= 0 && j < rows[r].length && rows[r][j] === '-') j += dir; if (j < 0 || j >= rows[r].length) return null;
  const row = [...rows[r]]; row[c] = row[j]; row[j] = '-'; const next = rows.map((x, i) => (i === r ? row.join('') : x)), gone = [...next[0]].map((_, q) => next.every((x) => x[q] === '-'));
  if (gone[j]) return { rows: dropEmpty(next), c: null }; return { rows: dropEmpty(next), c: j - gone.slice(0, j).filter(Boolean).length };
}
/** A new gap sign before column c of row r; the other rows get one at the end. */
export function addGap(rows, r, c) { return dropEmpty(rows.map((x, i) => (i === r ? `${x.slice(0, c)}-${x.slice(c)}` : `${x}-`))); }

/* ── two sequences ── */
/** Table F of best costs of all pairs of prefixes, (n+1) × (m+1). */
export function forward(a, b, cost) {
  const n = a.length, m = b.length, W = m + 1, F = new Float64Array((n + 1) * W), ga = Float64Array.from(a, (x) => cost(x, '-')), gb = Float64Array.from(b, (x) => cost('-', x));
  for (let i = 1; i <= n; i++) F[i * W] = F[(i - 1) * W] + ga[i - 1]; for (let j = 1; j <= m; j++) F[j] = F[j - 1] + gb[j - 1];
  const memo = new Map(), row = (x) => { if (!memo.has(x)) memo.set(x, Float64Array.from(b, (y) => cost(x, y))); return memo.get(x); };
  for (let i = 1; i <= n; i++) { const s = row(a[i - 1]), p = (i - 1) * W, q = i * W; for (let j = 1; j <= m; j++) F[q + j] = Math.min(F[p + j - 1] + s[j - 1], F[p + j] + ga[i - 1], F[q + j - 1] + gb[j - 1]); }
  return F;
}
export const pairCost = (a, b, cost) => forward(a, b, cost).at(-1);
/** For every lattice point (i, j) the cost of the best path through it. */
export function through(a, b, cost) { const F = forward(a, b, cost), flip = (s) => [...s].reverse().join(''), R = forward(flip(a), flip(b), cost), N = F.length, T = new Float64Array(N); for (let i = 0; i < N; i++) T[i] = F[i] + R[N - 1 - i]; return { T, best: F[N - 1], W: b.length + 1 }; }
/** One best alignment; `order` is the tie rule, read from the end (d: two letters, u: gap in b, l: gap in a). */
export function alignPair(a, b, cost, order = 'dul') {
  const F = forward(a, b, cost), W = b.length + 1; let i = a.length, j = b.length, x = '', y = '';
  while (i || j) { const v = F[i * W + j], ok = { d: () => i && j && Math.abs(v - F[(i - 1) * W + j - 1] - cost(a[i - 1], b[j - 1])) < 1e-9, u: () => i && Math.abs(v - F[(i - 1) * W + j] - cost(a[i - 1], '-')) < 1e-9, l: () => j && Math.abs(v - F[i * W + j - 1] - cost('-', b[j - 1])) < 1e-9 }, t = [...order].find((q) => ok[q]()); if (t !== 'l') i--; if (t !== 'u') j--; x = (t === 'l' ? '-' : a[i]) + x; y = (t === 'u' ? '-' : b[j]) + y; }
  return [x, y];
}
/** All best alignments of two short sequences (at most `cap`; `full` says whether that was all). */
export function allBest(a, b, cost, cap = 80) {
  const F = forward(a, b, cost), W = b.length + 1, out = []; let full = true;
  (function walk(i, j, x, y) { if (out.length >= cap) { full = false; return; } if (!i && !j) { out.push([x, y]); return; } const v = F[i * W + j]; if (i && j && Math.abs(v - F[(i - 1) * W + j - 1] - cost(a[i - 1], b[j - 1])) < 1e-9) walk(i - 1, j - 1, a[i - 1] + x, b[j - 1] + y); if (i && Math.abs(v - F[(i - 1) * W + j] - cost(a[i - 1], '-')) < 1e-9) walk(i - 1, j, a[i - 1] + x, `-${y}`); if (j && Math.abs(v - F[i * W + j - 1] - cost('-', b[j - 1])) < 1e-9) walk(i, j - 1, `-${x}`, b[j - 1] + y); })(a.length, b.length, '', '');
  return { list: out, full };
}

/* ── the full table for k sequences ── */
export const cellsOf = (L) => L.reduce((p, x) => p * (x + 1), 1);
/** Steps of the full table: products of (2L+1) minus products of (L+1). */
export const stepsOf = (L) => L.reduce((p, x) => p * (2 * x + 1), 1) - cellsOf(L);
/** Steps into all cells of a table with k sides of L letters, counted one by one. */
export function countSteps(k, L) { const at = new Array(k).fill(0), full = 1 << k; let cells = 1, steps = 0; for (;;) { let q = k - 1; while (q >= 0 && ++at[q] > L) at[q--] = 0; if (q < 0) return { cells, steps }; cells++; let have = 0; for (let i = 0; i < k; i++) if (at[i]) have |= 1 << i; for (let mask = 1; mask < full; mask++) if ((mask & have) === mask) steps++; } }
/** The best alignment of k short sequences from the full table. No predecessor is skipped, so negative costs are allowed. */
export function exact(seqs, cost) {
  const k = seqs.length, L = seqs.map((s) => s.length), st = new Array(k); let N = 1; for (let q = k - 1; q >= 0; q--) { st[q] = N; N *= L[q] + 1; }
  const F = new Float64Array(N).fill(Infinity), back = new Uint8Array(N), at = new Array(k).fill(0), full = 1 << k, A = [...new Set(seqs.join('')), '-'], n = A.length, C = Float64Array.from({ length: n * n }, (_, i) => cost(A[Math.floor(i / n)], A[i % n])), code = seqs.map((s) => [n - 1, ...[...s].map((c) => A.indexOf(c))]), now = new Int32Array(k); F[0] = 0;
  for (let p = 1; p < N; p++) {
    let q = k - 1; while (++at[q] > L[q]) at[q--] = 0; let best = Infinity, choice = 0;
    for (let mask = 1; mask < full; mask++) { let o = p, ok = true; for (let i = 0; i < k; i++) { if ((mask >> i) & 1) { if (!at[i]) { ok = false; break; } o -= st[i]; now[i] = code[i][at[i]]; } else now[i] = n - 1; } if (!ok) continue; let c = F[o]; for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) c += C[now[i] * n + now[j]]; if (c < best) { best = c; choice = mask; } }
    F[p] = best; back[p] = choice;
  }
  const rows = seqs.map(() => ''), path = [[...L]], id = [...L]; let p = N - 1; while (p) { const m = back[p]; for (let i = 0; i < k; i++) if ((m >> i) & 1) { id[i]--; rows[i] = seqs[i][id[i]] + rows[i]; p -= st[i]; } else rows[i] = `-${rows[i]}`; path.push([...id]); }
  return { cost: F[N - 1], rows, path: path.reverse() };
}

/** Best cost only, for three or four short sequences and unit costs: the same table, written out for speed. */
export function fastUnit(seqs) {
  const k = seqs.length, code = seqs.map((s) => Int8Array.from(s, (c) => c.charCodeAt(0))), L = seqs.map((s) => s.length), st = new Array(k); let N = 1; for (let q = k - 1; q >= 0; q--) { st[q] = N; N *= L[q] + 1; }
  const full = 1 << k, off = new Int32Array(full), gaps = new Int32Array(full), pairs = []; for (let m = 1; m < full; m++) { let n = 0; for (let i = 0; i < k; i++) if ((m >> i) & 1) { n++; off[m] += st[i]; } gaps[m] = n * (k - n); } for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) pairs.push([i, j]);
  const F = new Int32Array(N), at = new Int32Array(k), step = new Int32Array(full), np = pairs.length, A = pairs.map((p) => p[0]), B = pairs.map((p) => p[1]), pm = pairs.map(([i, j]) => (1 << i) | (1 << j));
  for (let p = 1; p < N; p++) {
    let q = k - 1; while (++at[q] > L[q]) at[q--] = 0; let have = 0; for (let i = 0; i < k; i++) if (at[i]) have |= 1 << i; step.set(gaps);
    for (let z = 0; z < np; z++) if ((have & pm[z]) === pm[z] && code[A[z]][at[A[z]] - 1] !== code[B[z]][at[B[z]] - 1]) for (let m = pm[z]; m < full; m++) if ((m & pm[z]) === pm[z]) step[m]++;
    let best = 1e9; for (let m = 1; m < full; m++) if ((m & have) === m) { const c = F[p - off[m]] + step[m]; if (c < best) best = c; } F[p] = best;
  }
  return F[N - 1];
}

/* ── Carrillo–Lipman: only cells whose three shadows lie on cheap enough pair paths ── */
export function walls(seqs, cost) { const pairs = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => through(seqs[a], seqs[b], cost)); return { seqs, cost, pairs, low: sum(pairs.map((p) => p.best)) }; }
/** Cells that must be visited when an alignment of cost U is known, and the best path inside them (null if none is left). */
export function tube(w, U, solve = true) {
  const [P, Q, R] = w.pairs, slack = U - w.low + 1e-9, [n, m, l] = w.seqs.map((s) => s.length), lit = (z, cols) => { const rows = []; for (let i = 0; i * z.W < z.T.length; i++) { const r = []; for (let j = 0; j < cols; j++) if (z.T[i * z.W + j] <= z.best + slack) r.push(j); rows.push(r); } return rows; };
  const PQ = lit(P, m + 1), QR = lit(Q, l + 1), RR = lit(R, l + 1), onR = new Uint8Array((m + 1) * (l + 1)); RR.forEach((r, j) => r.forEach((q) => { onR[j * (l + 1) + q] = 1; }));
  const count = [PQ, QR, RR].map((x) => x.reduce((s, r) => s + r.length, 0)), W = l + 1; let cells = 0;
  if (!solve) { const lists = RR; for (let i = 0; i <= n; i++) { const ok = QR[i]; if (!ok.length) continue; const lo = ok[0], hi = ok.at(-1); for (const j of PQ[i]) for (const q of lists[j]) if (q >= lo && q <= hi && Q.T[i * Q.W + q] <= Q.best + slack) cells++; } return { cells, count, lit: [PQ, QR, RR] }; }
  // two planes of costs, and for every visited cell the step into it
  const size = (m + 1) * W, cost = w.cost, [a, b, c] = w.seqs, step = new Map(); let last = new Float64Array(size).fill(Infinity), here = new Float64Array(size).fill(Infinity); const list = [];
  const ga = [...a].map((x) => 2 * cost(x, '-')), gb = [...b].map((x) => 2 * cost(x, '-')), gc = [...c].map((x) => 2 * cost(x, '-')), one = (x) => cost(x, '-');
  let touchedLast = [];
  for (let i = 0; i <= n; i++) {
    const touched = [];
    for (const j of PQ[i]) for (const q of QR[i]) {
      if (!onR[j * W + q]) continue; cells++; list.push([i, j, q]); const o = j * W + q; if (!i && !j && !q) { here[o] = 0; touched.push(o); continue; }
      let best = Infinity, ch = 0; const x = i ? a[i - 1] : '', y = j ? b[j - 1] : '', z = q ? c[q - 1] : '';
      if (i) { let v = last[o] + ga[i - 1]; if (v < best) { best = v; ch = 1; } if (j) { v = last[o - W] + cost(x, y) + one(x) + one(y); if (v < best) { best = v; ch = 3; } if (q) { v = last[o - W - 1] + cost(x, y) + cost(x, z) + cost(y, z); if (v < best) { best = v; ch = 7; } } } if (q) { v = last[o - 1] + cost(x, z) + one(x) + one(z); if (v < best) { best = v; ch = 5; } } }
      if (j) { let v = here[o - W] + gb[j - 1]; if (v < best) { best = v; ch = 2; } if (q) { v = here[o - W - 1] + cost(y, z) + one(y) + one(z); if (v < best) { best = v; ch = 6; } } }
      if (q) { const v = here[o - 1] + gc[q - 1]; if (v < best) { best = v; ch = 4; } }
      if (best < Infinity) { here[o] = best; touched.push(o); step.set((i * (m + 1) + j) * W + q, ch); }
    }
    for (const o of touchedLast) last[o] = Infinity; [last, here] = [here, last]; touchedLast = touched; if (i === n) break; // `last` now holds plane i
  }
  const end = last[size - 1], out = { cells, count, lit: [PQ, QR, RR], list, cost: Number.isFinite(end) ? end : null, rows: null, path: null }; if (out.cost === null) return out;
  let i = n, j = m, q = l; const rows = ['', '', ''], path = [[n, m, l]]; while (i || j || q) { const ch = step.get((i * (m + 1) + j) * W + q); if (ch & 1) i--; if (ch & 2) j--; if (ch & 4) q--; rows[0] = (ch & 1 ? a[i] : '-') + rows[0]; rows[1] = (ch & 2 ? b[j] : '-') + rows[1]; rows[2] = (ch & 4 ? c[q] : '-') + rows[2]; path.push([i, j, q]); }
  return { ...out, rows, path: path.reverse() };
}

/* ── the centre star ── */
/** Rows of the star from best pair alignments [centre row, other row]; insertions at one place share columns, written from the left. */
export function mergeStar(centre, arms) {
  const n = centre.length, slots = arms.map(([x, y]) => { const ins = new Array(n + 1).fill(''), on = []; let p = 0; for (let j = 0; j < x.length; j++) if (x[j] === '-') ins[p] += y[j]; else { on[p] = y[j]; p++; } return { ins, on }; }), wide = seq(0, n, n, (p) => Math.max(0, ...slots.map((s) => s.ins[p].length)));
  let mid = ''; const rows = arms.map(() => ''); for (let p = 0; p <= n; p++) { mid += '-'.repeat(wide[p]); slots.forEach((s, i) => { rows[i] += s.ins[p].padEnd(wide[p], '-'); }); if (p < n) { mid += centre[p]; slots.forEach((s, i) => { rows[i] += s.on[p]; }); } } return { mid, rows };
}
export function distances(seqs, cost) { const k = seqs.length, D = seqs.map(() => new Array(k).fill(0)); for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) D[i][j] = D[j][i] = pairCost(seqs[i], seqs[j], cost); const sums = D.map(sum); return { D, sums, low: sum(sums) / 2, centre: sums.indexOf(Math.min(...sums)) }; }
const place = (k, c, m) => { const rows = []; let z = 0; for (let i = 0; i < k; i++) rows.push(i === c ? m.mid : m.rows[z++]); return rows; };
/** The star around c with one fixed tie rule. */
export function star(seqs, c, cost, order = 'dul') { const rest = seqs.filter((_, i) => i !== c), rows = place(seqs.length, c, mergeStar(seqs[c], rest.map((s) => alignPair(seqs[c], s, cost, order)))); return { rows, cost: spCost(rows, cost) }; }
/** Cheapest and dearest star around c among ALL best pair alignments. The cost of two arms does not depend on the other arms. */
export function starRange(seqs, c, cost, cap = 80) {
  const others = seqs.map((_, i) => i).filter((i) => i !== c), arms = others.map((i) => allBest(seqs[c], seqs[i], cost, cap)), n = others.length, base = sum(others.map((i) => pairCost(seqs[c], seqs[i], cost))), T = {};
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) T[`${i},${j}`] = arms[i].list.map((x) => arms[j].list.map((y) => { const { rows } = mergeStar(seqs[c], [x, y]); return spCost(rows, cost); }));
  let lo = Infinity, hi = -Infinity, a = null, b = null; const pick = []; (function go(i, s) { if (i === n) { if (s < lo) { lo = s; a = [...pick]; } if (s > hi) { hi = s; b = [...pick]; } return; } for (let q = 0; q < arms[i].list.length; q++) { let e = s; for (let p = 0; p < i; p++) e += T[`${p},${i}`][pick[p]][q]; pick[i] = q; go(i + 1, e); } })(0, base);
  const build = (w) => place(seqs.length, c, mergeStar(seqs[c], w.map((q, i) => arms[i].list[q]))); return { lo, hi, best: build(a), worst: build(b), ways: arms.reduce((p, x) => p * x.list.length, 1), full: arms.every((x) => x.full) };
}
export const guarantee = (k) => 2 - 2 / k;
/** All letters and the gap sign: is a detour ever cheaper than the direct cost? */
export function detour(cost, letters) { const A = [...letters, '-']; for (const x of A) for (const y of A) for (const z of A) if (cost(x, y) > cost(x, z) + cost(z, y) + 1e-12) return [x, y, z]; return null; }

/* ── random families: copies of one random ancestor ── */
const DNA = 'ACGT';
export function family(r, k, L, rate) { const pick = (s) => s[Math.floor(r() * s.length)], anc = Array.from({ length: L }, () => pick(DNA)); return Array.from({ length: k }, () => { let s = ''; for (const c of anc) { const u = r(); if (u < 0.6 * rate) s += pick(DNA.replace(c, '')); else if (u < 0.8 * rate) continue; else if (u < rate) s += c + pick(DNA); else s += c; } return s || pick(DNA); }); }
export function trial(seqs, cost = unit) { const d = distances(seqs, cost), s = star(seqs, d.centre, cost), best = cost === unit ? fastUnit(seqs) : exact(seqs, cost).cost; return { seqs, low: d.low, star: s.cost, best, centre: d.centre, rows: s.rows }; }

/* ── one change in a tree ── */
/** Fewest changes on a rooted tree (nested pairs of leaf numbers) that explain the letters at the leaves (Fitch). */
export function fewestChanges(tree, letters) { let n = 0; const f = (t) => { if (typeof t === 'number') return new Set([letters[t]]); const [a, b] = t.map(f), both = [...a].filter((x) => b.has(x)); if (both.length) return new Set(both); n++; return new Set([...a, ...b]); }; f(tree); return n; }
/** The least of these numbers over all ways to give k of the eight leaves the letter G. */
export function leastChanges(tree, k) { let low = Infinity; for (let m = 0; m < 256; m++) { const word = Array.from({ length: 8 }, (_, i) => ((m >> i) & 1 ? 'G' : 'A')); if (word.filter((x) => x === 'G').length === k) low = Math.min(low, fewestChanges(tree, word)); } return low; }
export const COMB = [0, [1, [2, [3, [4, [5, [6, 7]]]]]]], BALANCED = [[[0, 1], [2, 3]], [[4, 5], [6, 7]]];

export const GLOBINS = ['HBA_HUMAN', 'HBB_HUMAN', 'MYG_HUMAN'].map((k) => PROT[k].seq);
