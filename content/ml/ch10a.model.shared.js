// Models for UML 10.1, 10.1a, 10.1b and 10.1c.
// One convention everywhere: labels are −1 and +1, a stump (j, θ, b) says b where x_j ≤ θ and −b where x_j > θ, and θ may be −∞ (a constant).
// Example weights D are non-negative and add up to 1 (or are whole numbers over their sum).

/** mulberry32: a small seeded generator of numbers in [0, 1). */
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const total = (a) => { let s = 0; for (const x of a) s += x; return s; };

/* ── 10.1: nine places, three kinds of target, two learners ── */
/** Place i stands in column i % 3 and row floor(i / 3), counted from the bottom left. */
export const TARGETS = {
  strip: { y: [-1, 1, -1, -1, 1, -1, -1, 1, -1], hard: [0, 0, 0, 1, 1, 1, 0, 0, 0], bound: [1, 3] },
  box: { y: [-1, -1, -1, -1, 1, -1, -1, -1, -1], hard: [0, 1, 0, 1, 3, 1, 0, 1, 0], bound: [3, 7] },
  checker: { y: [1, -1, 1, -1, 1, -1, 1, -1, 1], hard: [1, 1, 0, 1, 1, 0, 0, 0, 0], bound: [1, 2] },
};
const places = Array.from({ length: 9 }, (_, i) => [i % 3, Math.floor(i / 3)]);
/** The ten stumps that differ on the nine places; k columns (rows) lie on the left (below). */
export const STUMPS = [0, 1].flatMap((j) => [0, 1, 2].flatMap((k) => (j && !k ? [] : [1, -1].map((b) => ({ j, k, b, says: places.map((p) => (p[j] < k ? b : -b)) })))));
/** All boxes, + inside, smallest first; the empty box says − everywhere. */
export const BOXES = (() => { const out = [{ size: 0, says: places.map(() => -1) }]; for (let a = 0; a < 3; a++) for (let b = a; b < 3; b++) for (let c = 0; c < 3; c++) for (let d = c; d < 3; d++) out.push({ box: [a, c, b, d], size: (b - a + 1) * (d - c + 1), says: places.map(([x, y]) => (x >= a && x <= b && y >= c && y <= d ? 1 : -1)) }); return out.sort((p, q) => p.size - q.size); })();
/** Weight (whole numbers) that a rule gets wrong. */
export const wrong = (says, W, y) => { let s = 0; for (let i = 0; i < W.length; i++) if (says[i] !== y[i]) s += W[i]; return s; };
/** First rule of the list with the least weight wrong. */
export const best = (rules, W, y) => { let at = 0, e = Infinity; rules.forEach((h, i) => { const q = wrong(h.says, W, y); if (q < e) { e = q; at = i; } }); return { rule: rules[at], at, wrong: e }; };
/** Is k / n ≤ 1/2 − g / 100? With whole numbers. */
export const clears = (k, n, g) => 100 * k <= (50 - g) * n;
export const SIZES = [1, 2, 3, 5, 7, 10, 15, 20, 30, 50, 70, 100, 150, 200];
/** Repeats learning from samples: for each size the true errors (weight wrong, whole numbers) of the learned stump and box. */
export function repeat(W, y, seed, runs = 400) {
  const r = random(seed), n = total(W), cum = []; W.reduce((s, w, i) => (cum[i] = s + w), 0);
  const bad = [STUMPS, BOXES].map((R) => R.map((h) => h.says.map((s, i) => (s !== y[i] ? 1 : 0)))), truth = [STUMPS, BOXES].map((R) => R.map((h) => wrong(h.says, W, y))), out = [0, 1].map(() => SIZES.map(() => new Int32Array(runs)));
  for (let q = 0; q < runs; q++) { const c = new Int32Array(9); let seen = 0; SIZES.forEach((m, at) => { for (; seen < m; seen++) { const u = r() * n; let i = 0; while (u >= cum[i]) i++; c[i]++; } for (let l = 0; l < 2; l++) { let e = Infinity, k = 0; for (let h = 0; h < bad[l].length; h++) { let s = 0; const z = bad[l][h]; for (let i = 0; i < 9; i++) if (z[i]) s += c[i]; if (s < e) { e = s; k = h; } } out[l][at][q] = truth[l][k]; } }); }
  return { n, stump: out[0], box: out[1] };
}
/** Examples that surely suffice for the ten stumps, whatever the distribution on the nine places (Hoeffding and a union bound): true error ≤ best + room with probability ≥ 1 − δ. */
export const enough = (room, delta) => Math.ceil((2 * Math.log((2 * STUMPS.length) / delta)) / room ** 2);

/** Schapire's three-hypothesis step: every hypothesis errs with weight a on its own distribution; s is the share of the second one's errors that fall on the first one's mistakes. All results are masses of the original distribution. */
export function three(a, s) {
  const u = s * a, v = a - u, both = 2 * a * u, only2 = 2 * (1 - a) * v, only1 = a - both; // u, v: masses under the second distribution
  return { u, v, both, only1, only2, apart: only1 + only2, error: both + a * (only1 + only2) };
}
export const g = (a) => 3 * a * a - 2 * a ** 3;

/* ── 10.1a: alternating pieces ── */
/** Pieces with whole-number masses and labels +, −, +, …; every stump that differs on them, with the mass it gets wrong. A cut i leaves i pieces on its left. */
export function pieceStumps(p, both = true) {
  const n = p.length, out = []; for (let i = 0; i <= n; i++) for (const b of both ? [1, -1] : [1]) { if (both && i === n) continue; const lost = p.map((_, j) => ((j < i ? b : -b) !== (j % 2 ? -1 : 1) ? 1 : 0)); out.push({ i, b, lost, wrong: p.reduce((s, q, j) => s + q * lost[j], 0) }); }
  return out;
}
export const leastWrong = (list) => list.reduce((a, b) => (b.wrong < a.wrong ? b : a));
/** Learns one stump from m points drawn evenly from [0, 1], labels + − + with cuts c[0], c[1]. */
export function learnThree(c, m, r) {
  const x = Float64Array.from({ length: m }, r).sort(), y = Array.from(x, (u) => (u >= c[0] && u < c[1] ? -1 : 1)); let F = y.filter((s) => s > 0).length, e = Infinity, k = 0, b = 1;
  const plus = [F]; for (let i = 0; i < m; i++) plus.push((F -= y[i])); for (const s of [1, -1]) plus.forEach((f, i) => { if (i && i < m && x[i] === x[i - 1]) return; const q = s > 0 ? f : m - f; if (q < e) { e = q; k = i; b = s; } });
  const theta = k === 0 ? 0 : k === m ? 1 : (x[k - 1] + x[k]) / 2; return { x, y, theta, b, constant: k === 0 || k === m, train: e / m, truth: errorAt(theta, b, c) };
}
/** True error of the stump (θ, b) when x is uniform on [0, 1] and the labels are + − + with cuts c. */
export function errorAt(t, b, c) { const minusLeft = Math.max(0, Math.min(t, c[1]) - c[0]), plusRight = 1 - t - (c[1] - c[0] - minusLeft), e = minusLeft + plusRight; return Math.min(1, Math.max(0, b > 0 ? e : 1 - e)); }

/* ── 10.1b and 10.1c: the sweep, and boosting ── */
/** The sweep along one coordinate with every update shown. F is the weight that "+ where x ≤ θ" gets wrong; a stop is legal only between two different values. */
export function sweep(x, y, D) {
  const m = x.length, order = Array.from({ length: m }, (_, i) => i).sort((a, b) => x[a] - x[b] || a - b); let F = 0; y.forEach((s, i) => { if (s > 0) F += D[i]; });
  const stops = [{ F, legal: true, theta: m ? x[order[0]] - 1 : 0, i: -1 }]; order.forEach((i, k) => { F -= y[i] * D[i]; const next = k + 1 < m ? x[order[k + 1]] : x[i] + 1; stops.push({ F, i, legal: next !== x[i], theta: (x[i] + next) / 2 }); });
  return stops;
}
/** Sorts each column once; the order serves for all rounds. */
export const presort = (cols) => cols.map((x) => { const m = x.length, order = Int32Array.from({ length: m }, (_, i) => i).sort((a, b) => x[a] - x[b] || a - b); return { x, order, ok: Uint8Array.from({ length: m }, (_, k) => (k === 0 || x[order[k]] !== x[order[k - 1]] ? 1 : 0)), theta: Float64Array.from({ length: m }, (_, k) => (k ? (x[order[k]] + x[order[k - 1]]) / 2 : x[order[0]] - 1)) }; });
const TIE = 1e-13;
/** The stump with the least weighted error. Ties: first coordinate, then + on the left, then the smallest threshold. */
export function bestStump(pre, y, D) {
  const m = y.length; let plus = 0, all = 0, e = Infinity, j = 0, k = 0, b = 1; for (let i = 0; i < m; i++) { all += D[i]; if (y[i] > 0) plus += D[i]; }
  const F = new Float64Array(m); pre.forEach((c, q) => { let f = plus; for (let i = 0; i < m; i++) { F[i] = f; f -= y[c.order[i]] * D[c.order[i]]; } for (const s of [1, -1]) for (let i = 0; i < m; i++) { if (!c.ok[i]) continue; const z = s > 0 ? F[i] : all - F[i]; if (z < e - TIE) { e = z; j = q; k = i; b = s; } } });
  return { j, k, b, theta: pre[j].theta[k] };
}
export const says = (h, x) => (x <= h.theta ? h.b : -h.b);
/** AdaBoost with the best stump of every round. Each round keeps D (the weights it was fitted to), next (the weights after it), the scores f and the number of training mistakes. It ends when a stump is perfect or no stump beats 1/2. */
export function boost(cols, y, T) {
  const m = y.length, pre = presort(cols), out = []; let D = new Float64Array(m).fill(1 / m), f = new Float64Array(m);
  for (let t = 1; t <= T; t++) {
    const h = bestStump(pre, y, D), hit = new Int8Array(m); let eps = 0; for (let i = 0; i < m; i++) { hit[i] = says(h, cols[h.j][i]) === y[i] ? 1 : 0; if (!hit[i]) eps += D[i]; }
    const row = { t, ...h, hit, D, eps }; out.push(row);
    if (eps < 1e-12) { row.end = 'perfect'; row.w = Infinity; row.next = null; row.f = Float64Array.from(y); row.mistakes = 0; break; }
    if (eps > 0.5 - 1e-12) { row.end = 'stuck'; row.w = 0; row.next = D; row.f = f; row.mistakes = count(y, f); break; }
    const w = 0.5 * Math.log(1 / eps - 1), up = Math.exp(w), down = Math.exp(-w), next = new Float64Array(m), F = new Float64Array(m); let Z = 0; for (let i = 0; i < m; i++) { next[i] = D[i] * (hit[i] ? down : up); Z += next[i]; F[i] = f[i] + (hit[i] ? w : -w) * y[i]; } for (let i = 0; i < m; i++) next[i] /= Z;
    row.w = w; row.next = next; row.f = F; row.mistakes = count(y, F); D = next; f = F;
  }
  return out;
}
/** A score of 0 (up to 1e−12) is a mistake for either label. */
const count = (y, f) => { let n = 0; for (let i = 0; i < y.length; i++) if (y[i] * f[i] <= 1e-12) n++; return n; };
/** The vote of the first t rounds, as one function per coordinate: Σ w_t h_t(x) = Σ_j part(j, x_j). */
export const part = (rounds, t, j, x) => { let s = 0; for (let i = 0; i < t; i++) { const h = rounds[i]; if (h.j === j) s += (h.w === Infinity ? 1 : h.w) * says(h, x); } return s; };
/** Three rules, rule i wrong on example i alone. Each round takes the rule with the least weight wrong (ties: the first). Returns the weights at the start of each round. */
export function triangle(D, T) { let p = D.map((x) => x / total(D)); const out = []; for (let t = 0; t < T; t++) { let i = 0; for (let k = 1; k < 3; k++) if (p[k] < p[i] - TIE) i = k; const e = p[i]; out.push({ p, i, eps: e }); p = p.map((q, k) => (k === i ? 0.5 : q / (2 * (1 - e)))); } return out; }
