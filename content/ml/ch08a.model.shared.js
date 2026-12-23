// ML 8.1, 8.1a, 8.1b, 8.2: operation counts, one-pass learners, literals, witness counts. Checks: tests/wave-ml8a.test.mjs.
import { rand } from './ch01.shared.js';
export { rand };

/* ── 8.1: counts. One operation = one look at a label, a literal or a coordinate comparison. Large counts are kept as log₁₀. ── */
const L10 = Math.LN10, LN3 = Math.log(3);
export const DELTA = 0.05;
/** Examples that suffice for any consistent rule of a finite class with ln|H| = lnH (labels made by a rule of the class). */
export const sampleFinite = (lnH, eps, delta = DELTA) => Math.ceil((lnH + Math.log(1 / delta)) / eps);
/** Examples that suffice for the tight box in n dimensions: each of the 2n strips gets ε/(2n) and δ/(2n). */
export const sampleBox = (n, eps, delta = DELTA) => Math.ceil((2 * n * Math.log((2 * n) / delta)) / eps);
/** Examples for the best rule of a finite class, any distribution: ⌈2 ln(2|H|/δ)/ε²⌉. */
export const sampleAgnostic = (lnH, eps, delta = DELTA) => Math.ceil((2 * (lnH + Math.log(2 / delta))) / eps ** 2);
export const lnConj = (n) => n * LN3 + Math.log1p(3 ** -n);
export const examples = (problem, n, eps) => (problem === 'conj' ? sampleFinite(lnConj(n), eps) : sampleBox(n, eps));
/** log₁₀ of the largest possible count in training. */
export function trainCost(problem, how, n, eps) {
  const m = examples(problem, n, eps);
  if (how === 'pass') return Math.log10(m * (1 + (problem === 'conj' ? n : 2 * n)));
  if (problem === 'conj') return Math.log10(m) + (n * LN3 + Math.log(1 + (2 * n) / 3 + 3 ** -n)) / L10;
  return n * Math.log10((m * (m + 1)) / 2) + Math.log10(m * (1 + 2 * n));
}
/** Four learners of conjunctions: log₁₀ of the operations in training and for one new label. */
export function twoPhases(n, eps) {
  const m = examples('conj', n, eps), store = Math.log10(m * (1 + n)), read = Math.log10(Math.max(2, n)), pass = trainCost('conj', 'pass', n, eps), all = trainCost('conj', 'search', n, eps);
  return [['one pass', pass, read], ['try every rule', all, read], ['store now, try every rule later', store, Math.max(all, read)], ['store now, one pass later', store, Math.log10(10 ** pass + 10 ** read)]];
}
/** A sample with half positives on average. conj: hidden rule x1 ∧ ¬x2 (x1 if n = 1). box: hidden box [0.2, 0.8]ⁿ. */
function world(problem, n, m, seed) {
  const r = rand(seed), rows = [], y = new Uint8Array(m);
  for (let i = 0; i < m; i++) {
    const x = problem === 'conj' ? new Uint8Array(n) : new Float64Array(n), pos = r() < 0.5; y[i] = pos ? 1 : 0;
    if (problem === 'conj') { for (let j = 0; j < n; j++) x[j] = r() < 0.5 ? 1 : 0; if (pos) { x[0] = 1; if (n > 1) x[1] = 0; } else if (n === 1) x[0] = 0; else if (x[0] && !x[1]) { if (r() < 0.5) x[0] = 0; else x[1] = 1; } }
    else { for (let j = 0; j < n; j++) x[j] = pos ? 0.2 + 0.6 * r() : r(); if (!pos) { const j = Math.floor(r() * n), u = r(); x[j] = u < 0.5 ? 0.4 * u : 0.6 + 0.4 * u; } }
    rows.push(x);
  }
  return { rows, y };
}
/** Really run a learner on one sample and count. Returns { ops, mistakes }. */
export function countRun(problem, how, n, eps, seed = 1) {
  const m = examples(problem, n, eps), { rows, y } = world(problem, n, m, seed); let ops = 0;
  const wrong = (says) => { let e = 0; for (let i = 0; i < m; i++) if (says(rows[i]) !== !!y[i]) e++; return e; };
  if (problem === 'conj' && how === 'pass') {
    const no1 = new Uint8Array(n), no0 = new Uint8Array(n); // literal x_j (or not x_j) crossed out
    for (let i = 0; i < m; i++) { ops++; if (!y[i]) continue; for (let j = 0; j < n; j++) { ops++; if (rows[i][j]) no0[j] = 1; else no1[j] = 1; } }
    return { ops, mistakes: wrong((x) => { for (let j = 0; j < n; j++) if ((!no1[j] && !x[j]) || (!no0[j] && x[j])) return false; return true; }) };
  }
  if (problem === 'conj') {
    let best = m + 1; const lit = new Int8Array(n);
    for (let c = 0; c < 3 ** n; c++) { let q = c; for (let j = 0; j < n; j++) { lit[j] = q % 3; q = (q / 3) | 0; }
      let e = 0; for (let i = 0; i < m; i++) { let ok = 1; for (let j = 0; j < n; j++) if (lit[j]) { ops++; if (rows[i][j] !== lit[j] - 1) { ok = 0; break; } } ops++; if (ok !== y[i]) e++; } if (e < best) best = e; }
    let e = 0; for (let i = 0; i < m; i++) { ops++; if (y[i]) e++; } return { ops, mistakes: Math.min(best, e) };
  }
  if (how === 'pass') {
    const a = new Float64Array(n).fill(Infinity), b = new Float64Array(n).fill(-Infinity);
    for (let i = 0; i < m; i++) { ops++; if (!y[i]) continue; for (let j = 0; j < n; j++) { ops += 2; if (rows[i][j] < a[j]) a[j] = rows[i][j]; if (rows[i][j] > b[j]) b[j] = rows[i][j]; } }
    return { ops, mistakes: wrong((x) => { for (let j = 0; j < n; j++) if (x[j] < a[j] || x[j] > b[j]) return false; return true; }) };
  }
  if (n > 1) return null; // far too many boxes
  const xs = rows.map((x) => x[0]).sort((p, q) => p - q); let best = m + 1;
  for (let p = 0; p < m; p++) for (let q = p; q < m; q++) { let e = 0; for (let i = 0; i < m; i++) { const x = rows[i][0]; ops++; let ok = 1; if (x < xs[p]) ok = 0; else { ops++; if (x > xs[q]) ok = 0; } ops++; if (ok !== y[i]) e++; } if (e < best) best = e; }
  return { ops, mistakes: best };
}
/** Last whole n (up to top) at which the search is still within factor · n^k, plus one: from there on it stays above. */
export function leaves(problem, eps, k, factor = 1000, top = 200) { for (let n = top; n >= 1; n--) if (trainCost(problem, 'search', n, eps) <= Math.log10(factor) + k * Math.log10(n)) return n + 1; return 1; }
/** Sequences of finite classes: ln|H_n|. */
export const SEQ = { n: (n) => Math.log(n), n2: (n) => 2 * Math.log(n), two: (n) => n * Math.LN2, three: lnConj };
export const seqCost = (id, n, eps) => { const h = SEQ[id](n), m = sampleAgnostic(h, eps); return { m, cost: h / L10 + Math.log10(m) }; };

/* ── 8.1a: boxes in n dimensions ── */
/** A sample in [0,1]ⁿ with exactly ⌈m/2⌉ positives inside a hidden box, and the tight box. */
export function boxWorld(n, m, seed) {
  const r = rand(seed), a = [], b = []; for (let j = 0; j < 12; j++) { a.push(0.08 + 0.22 * r()); b.push(0.7 + 0.22 * r()); }
  const pos = [], neg = [], r2 = rand(seed + 77);
  for (let i = 0; i < m; i++) { const u = Array.from({ length: 12 }, () => r2()), s = Math.floor(r2() * 1e6), e = r2(); const inside = i % 2 === 0;
    const x = u.slice(0, n).map((t, j) => (inside ? a[j] + (b[j] - a[j]) * t : t));
    if (!inside && x.every((t, j) => t >= a[j] && t <= b[j])) { const j = s % n; x[j] = e < 0.5 ? a[j] * 2 * e * 0.98 : b[j] + (1 - b[j]) * (0.02 + 0.98 * (2 * e - 1)); }
    (inside ? pos : neg).push(x); }
  let ops = m; const lo = new Array(n).fill(Infinity), hi = new Array(n).fill(-Infinity);
  for (const x of pos) for (let j = 0; j < n; j++) { ops += 2; if (x[j] < lo[j]) lo[j] = x[j]; if (x[j] > hi[j]) hi[j] = x[j]; }
  const out = neg.map((x) => x.findIndex((t, j) => t < lo[j] || t > hi[j]));
  return { a: a.slice(0, n), b: b.slice(0, n), pos, neg, lo, hi, out, ops, mistakes: out.filter((j) => j < 0).length };
}

/* ── 8.1b: conjunctions. A literal is a number: 2j for "x_j", 2j + 1 for "not x_j". ── */
export const holds = (lit, x) => x[lit >> 1] === (lit & 1 ? 0 : 1);
export const says = (h, x) => h.every((l) => holds(l, x));
/** Cross out literals along `order`. gone[l] = position in the order at which l went, or −1. left[i] = literals after i examples. */
export function eliminate(X, y, order, n = X[0].length) {
  let h = Array.from({ length: 2 * n }, (_, l) => l), ops = 0; const gone = new Array(2 * n).fill(-1), left = [h.length];
  order.forEach((i, at) => { if (y[i]) { ops += h.length; h = h.filter((l) => { const ok = holds(l, X[i]); if (!ok) gone[l] = at; return ok; }); } left.push(h.length); });
  return { h, gone, left, ops };
}
export const mistakes = (h, X, y) => X.reduce((s, x, i) => s + (says(h, x) !== !!y[i] ? 1 : 0), 0);
export function shuffled(n, seed) { const a = Array.from({ length: n }, (_, i) => i); if (!seed) return a; const r = rand(seed * 7919); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** All conjunctions over n ≤ 6 variables that fit, as literal lists; the all-negative one is null. */
export function fitting(points, n) {
  const out = []; if (points.every(([, l]) => !l)) out.push(null);
  for (let c = 0; c < 3 ** n; c++) { const h = []; let q = c; for (let j = 0; j < n; j++) { const t = q % 3; q = Math.floor(q / 3); if (t) h.push(2 * j + (t === 1 ? 0 : 1)); } if (points.every(([x, l]) => says(h, x) === !!l)) out.push(h); }
  return out;
}

/* ── 8.2: witnesses ── */
const mul = (a, b, n) => (a * b) % n; // n < 9·10⁷ keeps this exact
export function pow(a, e, n) { let r = 1 % n; a %= n; while (e) { if (e & 1) r = mul(r, a, n); a = mul(a, a, n); e = Math.floor(e / 2); } return r; }
export function split(n) { let d = n - 1, s = 0; while (d % 2 === 0) { d /= 2; s++; } return { d, s }; }
/** Does base a prove that the odd number n is composite? */
export function isWitness(a, n, test = 'mr') {
  if (test === 'fermat') return pow(a, n - 1, n) !== 1;
  const { d, s } = split(n); let x = pow(a, d, n); if (x === 1 || x === n - 1) return false;
  for (let i = 1; i < s; i++) { x = mul(x, x, n); if (x === n - 1) return false; } return true;
}
export function factor(n) { const out = []; for (let p = 3; p * p <= n; p += 2) if (n % p === 0) { let e = 0; while (n % p === 0) { n /= p; e++; } out.push([p, e]); } if (n > 1) out.push([n, 1]); return out; }
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
/** Number of bases 1 … n − 1 that are witnesses, by the closed formula; equal to the brute count (tested). */
export function witnesses(n, test = 'mr', f = factor(n)) {
  if (f.length === 1 && f[0][1] === 1) return 0;
  if (test === 'fermat') return n - 1 - f.reduce((q, [p]) => q * gcd(n - 1, p - 1), 1);
  const { d } = split(n), v = Math.min(...f.map(([p]) => split(p).s)), r = f.length;
  return n - 1 - (1 + (2 ** (v * r) - 1) / (2 ** r - 1)) * f.reduce((q, [p]) => q * gcd(d, split(p).d), 1);
}
/** Independent experiments with a fair choice of base; draws[i][j] = base, cells[i][j] = is it a witness, at[i] = first draw that is a witness, or k + 1. */
export function experiments(n, test, rows, k, seed) { const r = rand(seed * 104729 + 3), cells = [], draws = [], at = []; for (let i = 0; i < rows; i++) { const row = [], bases = []; let first = k + 1; for (let j = 1; j <= k; j++) { const a = 1 + Math.floor(r() * (n - 1)), w = isWitness(a, n, test); bases.push(a); row.push(w); if (w && first > k) first = j; } cells.push(row); draws.push(bases); at.push(first); } return { cells, draws, at }; }
/** Chance that a yes-instance gets the answer NO after k runs, each saying YES with chance p. */
export function missed(p, k, rule = 'any') {
  if (rule === 'same') return 1 - p; if (rule === 'any') return (1 - p) ** k;
  if (p >= 1) return 0; if (p <= 0) return 1; let t = (1 - p) ** k, s = t; for (let j = 1; j <= Math.floor(k / 2); j++) { t *= ((k - j + 1) / j) * (p / (1 - p)); s += t; } return Math.min(1, s);
}
export const runsNeeded = (p, target) => Math.max(1, Math.ceil(Math.log(target) / Math.log1p(-p) - 1e-9));
