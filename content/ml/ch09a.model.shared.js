// Models for UML 9.1a, 9.1b, 9.1c and 9.1 (halfspaces, linear programme in two weights, Perceptron). No drawing here.
// Wherever a sign or a tie decides, the input is whole numbers and every sum stays far below 2^53, so the test is exact.
export const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
export const norm = (a) => Math.sqrt(dot(a, a));
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** A small seeded generator (mulberry32) for orders that must be the same in every browser. */
export function stream(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function shuffled(n, r) { const p = seq(n, (i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; }
export function permutations(n) { if (n === 0) return [[]]; const out = []; const go = (p, left) => { if (!left.length) { out.push(p); return; } left.forEach((x, i) => go([...p, x], left.filter((_, j) => j !== i))); }; go([], seq(n, (i) => i)); return out; }

/* ── 9.1a ── */
export const unit = (deg) => { const t = (deg * Math.PI) / 180; return [Math.cos(t), Math.sin(t)]; };
/** Angle between two vectors in degrees; null when one of them is zero. */
export const angle = (a, b) => { const n = norm(a) * norm(b); return n ? (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / n))) * 180) / Math.PI : null; };
/** Points closer to the line than this count as on it: the angle has rounding errors, the data steps are far larger. */
export const ON = 1e-9;
/** Mistakes of the rule sign(⟨u(deg), x⟩ − at) for points [x, y, label ±1]. A point on the line counts as a mistake. */
export const mistakes = (P, deg, at) => { const u = unit(deg); let k = 0; for (const [x, y, s] of P) if (s * (u[0] * x + u[1] * y - at) <= ON) k++; return k; };
/** The same count for a whole grid of angles and shifts, one sorted sweep per angle. */
export function mistakeGrid(P, angles, shifts) {
  const G = new Uint16Array(angles.length * shifts.length), pos = P.filter((p) => p[2] > 0).length;
  angles.forEach((deg, a) => { const u = unit(deg), q = P.map(([x, y, s]) => [u[0] * x + u[1] * y, s]).sort((p, r) => p[0] - r[0]); let i = 0, j = 0, lost = 0, kept = P.length - pos; shifts.forEach((at, k) => { for (; i < q.length && q[i][0] <= at + ON; i++) if (q[i][1] > 0) lost++; for (; j < q.length && q[j][0] < at - ON; j++) if (q[j][1] < 0) kept--; G[a * shifts.length + k] = lost + kept; }); });
  return G;
}
/** Fewest mistakes of any line in the plane. Whole-number points. Every strict split arises from a line through two different points by a small turn or shift. */
export function fewestMistakes(P) {
  let best = Math.min(P.filter((p) => p[2] > 0).length, P.filter((p) => p[2] < 0).length);
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1]; if (!dx && !dy) continue; let lp = 0, ln = 0, rp = 0, rn = 0; const on = new Map();
    for (const [x, y, s] of P) { const c = dx * (y - P[i][1]) - dy * (x - P[i][0]); if (c > 0) { if (s > 0) lp++; else ln++; } else if (c < 0) { if (s > 0) rp++; else rn++; } else { const t = dx * x + dy * y, q = on.get(t) ?? [0, 0]; q[s > 0 ? 0 : 1]++; on.set(t, q); } }
    const line = [...on].sort((a, b) => a[0] - b[0]).map((q) => q[1]), tp = line.reduce((s, q) => s + q[0], 0), tn = line.reduce((s, q) => s + q[1], 0); let ap = 0, an = 0;
    for (let k = 0; k <= line.length; k++) { for (const [xp, xn] of [[ap, an], [tp - ap, tn - an]]) { const Lp = lp + xp, Ln = ln + xn, Rp = rp + tp - xp, Rn = rn + tn - xn; best = Math.min(best, Ln + Rp, Lp + Rn); } if (k < line.length) { ap += line[k][0]; an += line[k][1]; } }
  }
  return best;
}

/* ── 9.1b: conditions ⟨z, w⟩ ≥ c in the plane, z whole numbers, c a positive whole number ── */
/** Corners of the feasible region, as fractions [n1, n2, d] with d > 0, all tests in whole numbers. */
export function corners(Z, c = 1) {
  const out = [], seen = new Set();
  for (let i = 0; i < Z.length; i++) for (let j = i + 1; j < Z.length; j++) {
    let d = Z[i][0] * Z[j][1] - Z[i][1] * Z[j][0]; if (!d) continue; let a = c * (Z[j][1] - Z[i][1]), b = c * (Z[i][0] - Z[j][0]); if (d < 0) { a = -a; b = -b; d = -d; }
    if (Z.every((z) => z[0] * a + z[1] * b >= c * d)) { const k = `${a / d},${b / d}`; if (!seen.has(k)) { seen.add(k); out.push([a, b, d]); } }
  }
  return out;
}
const parallel = (Z) => Z.every((z) => z[0] * Z[0][1] === z[1] * Z[0][0]);
/** Is there a w at all? A region without a full line in it has a corner; it contains a line only if all z are parallel. */
export const feasible = (Z, c = 1) => Z.every((z) => z[0] || z[1]) && (parallel(Z) ? Z.every((z) => z[0] * Z[0][0] + z[1] * Z[0][1] > 0) : corners(Z, c).length > 0);
/** Minimise ⟨g, w⟩. status: empty | any (g = 0) | unbounded | corner | edge (a whole edge is best) . */
export function solveLP(Z, g, c = 1) {
  if (!feasible(Z, c)) return { status: 'empty' }; if (!g[0] && !g[1]) return { status: 'any' };
  const ways = Z.flatMap(([x, y]) => [[-y, x], [y, -x]]).filter((d) => Z.every((z) => dot(z, d) >= 0)), flat = parallel(Z) ? [Z[0]] : [];
  if ([...ways, ...flat].some((d) => dot(g, d) < 0)) return { status: 'unbounded' };
  if (parallel(Z)) { const z = Z.reduce((a, b) => (dot(a, a) <= dot(b, b) ? a : b)), k = c / dot(z, z); return { status: 'edge', w: [z[0] * k, z[1] * k], ends: [], value: (dot(g, z) * c) / dot(z, z) }; }
  const all = corners(Z, c).map((v) => ({ v, at: g[0] * v[0] + g[1] * v[1] })); let best = all[0]; for (const q of all) if (q.at * best.v[2] < best.at * q.v[2]) best = q;
  const ties = all.filter((q) => q.at * best.v[2] === best.at * q.v[2]), real = ([a, b, d]) => [a / d, b / d], endless = ways.some((d) => dot(g, d) === 0);
  return { status: ties.length > 1 || endless ? 'edge' : 'corner', w: real(best.v), ends: ties.map((q) => real(q.v)), value: best.at / best.v[2] };
}
/** The feasible w of smallest length, as a minimum over all candidates (one or two conditions met with equality). */
export function smallest(Z, c = 1) {
  if (!feasible(Z, c)) return null; let best = null; const take = (a, b, d) => { if (Z.every((z) => z[0] * a + z[1] * b >= c * d)) { const n = (a * a + b * b) / (d * d); if (!best || n < best.n) best = { n, w: [a / d, b / d] }; } };
  for (const z of Z) take(c * z[0], c * z[1], dot(z, z)); for (const [a, b, d] of corners(Z, c)) take(a, b, d); return best.w;
}
/** The part of a rectangle where all conditions a·w ≥ c hold (for drawing). */
export function region(conds, [x0, x1], [y0, y1]) {
  let P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  for (const [a, b, c] of conds) { const f = (p) => a * p[0] + b * p[1] - c, Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], u = f(p), v = f(q); if (u >= 0) Q.push(p); if ((u > 0 && v < 0) || (u < 0 && v > 0)) Q.push([p[0] + ((q[0] - p[0]) * u) / (u - v), p[1] + ((q[1] - p[1]) * u) / (u - v)]); }); P = Q; if (!P.length) break; }
  return P;
}
export function hull(P) { const p = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (q) => { const h = []; for (const r of q) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (r[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (r[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(r); } h.pop(); return h; }; return [...half(p), ...half(p.reverse())]; }

/* ── 9.1c, 9.1: the Perceptron ── */
/**
 * Batch Perceptron on vectors z = y·x. A tie ⟨w, z⟩ = 0 is a mistake.
 * rule: 'turn' (go round the list in the order `perm`), 'first' (first mistaken one in that order), 'worst' (smallest ⟨w, z⟩), 'random' (any mistaken one, by r()).
 * Stops when nothing is mistaken, or after `cap` updates. picks[t] is the example used for update t + 1; ws[t] the weights after t updates (with keep).
 * loop: [start, length] when w and the place in the list come back exactly (only for rules without chance).
 */
export function perceptron(Z, { rule = 'turn', perm = null, cap = 1e6, start = null, keep = false, r = null, tol = 0, watch = false } = {}) {
  const m = Z.length, d = Z[0].length, w = start ? [...start] : new Array(d).fill(0), picks = [], ws = keep ? [[...w]] : null, at = (i) => (perm ? perm[i] : i), seen = watch && rule !== 'random' ? new Map([[`${w}|0`, 0]]) : null;
  let T = 0, place = 0, clean = 0, examined = 0, loop = null; const score = (i) => { const z = Z[i]; let s = 0; for (let j = 0; j < d; j++) s += w[j] * z[j]; return s; };
  while (T < cap) {
    let i = -1;
    if (rule === 'turn') { while (clean < m) { const k = at(place); examined++; place = (place + 1) % m; if (score(k) <= tol) { i = k; clean = 0; break; } clean++; } } else if (rule === 'first') { for (let k = 0; k < m; k++) if (score(at(k)) <= tol) { i = at(k); break; } } else if (rule === 'worst') { let low = Infinity; for (let k = 0; k < m; k++) { const s = score(at(k)); if (s <= tol && s < low) { low = s; i = at(k); } } } else { const bad = []; for (let k = 0; k < m; k++) if (score(k) <= tol) bad.push(k); if (bad.length) i = bad[Math.floor(r() * bad.length)]; }
    if (i < 0) return { done: true, T, w, picks, ws, examined, loop: null };
    const z = Z[i]; for (let j = 0; j < d; j++) w[j] += z[j]; T++; picks.push(i); if (keep) ws.push([...w]);
    if (seen && !loop) { const k = `${w}|${rule === 'turn' ? place : 0}`; if (seen.has(k)) loop = [seen.get(k), T - seen.get(k)]; else seen.set(k, T); }
  }
  return { done: Z.every((_, i) => score(i) > tol), T, w, picks, ws, examined, loop };
}
export const wrong = (Z, w, tol = 0) => { let k = 0; for (const z of Z) if (dot(w, z) <= tol) k++; return k; };
export const radius2 = (Z) => Math.max(...Z.map((z) => dot(z, z)));

/** z = y·(constant, x) for iris rows [a, b, …] in tenths of a cm. Centred: 100·x − sum over the 100 flowers, constant times 100, still whole numbers. */
export function lifted(rows, labels, centre = false) {
  const n = rows.length, sums = rows[0].map((_, j) => rows.reduce((s, q) => s + q[j], 0));
  return rows.map((q, i) => (centre ? [10 * n, ...q.map((x, j) => n * x - sums[j])] : [10, ...q]).map((x) => labels[i] * x + 0));
}
/** Smallest w with ⟨w, z⟩ ≥ 1 for all z, given the examples that hold with equality; the multipliers prove that it is the minimum. */
export function fromSupport(Z, S) {
  const G = S.map((i) => S.map((j) => dot(Z[i], Z[j]))), a = solve(G, S.map(() => 1)), w = Z[0].map((_, j) => S.reduce((s, i, k) => s + a[k] * Z[i][j], 0)); return { w, multipliers: a, B: norm(w), low: Math.min(...Z.map((z) => dot(z, w))) };
}
function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]]; for (let i = 0; i < n; i++) if (i !== c) { const f = M[i][c] / M[c][c]; for (let k = c; k <= n; k++) M[i][k] -= f * M[c][k]; } } return M.map((r, i) => r[n] / r[i]); }

/** Pairs and a handful with gap g (in thousandths): z = (x, g), all in units of 1/1000. */
export const SHAPES = { mirror: [1000, -1000], skew: [1000, -618], five: [1000, -618, 850, -900, 300] };
export const gapped = (shape, g) => SHAPES[shape].map((x) => [x, g]);

/** Points in R³ whose given order needs exactly m updates (UML Exercise 9.4, worked out here): z = (u, 1), |u|² = m − 1, ⟨U, u⟩ = −(t − 1) for the sum U so far, which gives |U|² = (t − 1)(m − t + 1). */
export function tight(m) {
  const Z = []; let U = [0, 0]; for (let t = 1; t <= m; t++) { const n = (t - 1) * (m - t + 1); let u; if (t === 1) u = [Math.sqrt(m - 1), 0]; else { const a = -(t - 1) / n, rest = Math.sqrt(m - 1 - (t - 1) / (m - t + 1)), s = Math.sqrt(n); u = [a * U[0] - (rest * U[1]) / s, a * U[1] + (rest * U[0]) / s]; } Z.push([u[0], u[1], 1]); U = [U[0] + u[0], U[1] + u[1]]; } return Z;
}
/** Ties of this chain: rounding errors stay below 1e-12, true scores that are not 0 stay above 1e-4 (both tested). */
export const TIE = 1e-9;
/** All non-zero 0/1 vectors in R^d, label + when the last 1 stands in an odd place. */
export function lastOne(d) { const Z = []; for (let i = 0; i < d; i++) { const s = i % 2 ? -1 : 1; for (let q = 0; q < 2 ** i; q++) Z.push(seq(d, (j) => (j < i ? s * ((q >> (i - 1 - j)) & 1) : j === i ? s : 0) + 0)); } return Z; }
export const fibonacci = (d) => { const w = [1, -2]; while (w.length < d) w.push(-Math.sign(w.at(-1)) * (Math.abs(w.at(-1)) + Math.abs(w.at(-2)))); return w.slice(0, d); };
