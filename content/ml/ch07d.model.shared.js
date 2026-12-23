// Models for UML 7.8, 7.8a and 7.8b: exact laws and seeded runs of the rule Memorize. Zero–one loss throughout.
import { nflLaw, unseenLaw } from './ch05.shared.js';
import { COUNTS } from './ch07d.data.shared.js';

/** Seeded generator (mulberry32), numbers in [0, 1). */
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── K equally likely points; the default is wrong at `ones` of them until they are seen ── */

/** How many wrongly guessed points may stay unseen while the risk is still at most eps. */
export const allowed = (K, eps) => Math.floor(eps * K + 1e-9);
/** P(more than `free` of the `ones` points are still unseen) after 0, 1, 2, … draws, until it is at most `stop`.
 *  The number of unseen points is a Markov chain: with u unseen, the next draw hits one of them with probability u/K. */
export function failLaw(K, ones, free, stop = 1e-4, longest = Infinity) {
  if (ones <= free) return [0];
  const p = new Float64Array(ones + 2), out = [1]; p[ones] = 1; let lo = ones, hi = ones;
  while (out.at(-1) > stop && out.length <= longest) {
    if (lo > free + 1 && p[lo] * lo > 1e-17 * K) lo--;
    let sum = 0; for (let u = lo; u <= hi; u++) { p[u] = (p[u] * (K - u) + p[u + 1] * (u + 1)) / K; sum += p[u]; }
    while (hi > lo && p[hi] < 1e-15) p[hi--] = 0;
    out.push(sum);
  }
  return out;
}
/** The needed size: the smallest m with P(risk > eps) ≤ delta. */
export const needed = (K, ones, eps, delta) => (ones <= allowed(K, eps) ? 0 : failLaw(K, ones, allowed(K, eps), delta).length - 1);
/** Mean risk on K equal points when the default is wrong at `ones` of them. */
export const meanRisk = (K, ones, m) => (ones / K) * (1 - 1 / K) ** m;
/** A size that is enough for every distribution when the reference function has n ones: miss none of the ones heavier than eps/n. */
export const guarantee = (n, eps, delta) => Math.ceil((n / eps) * Math.log(n / delta) - 1e-9);

export const EPS = 0.05, DELTA = 0.05;
export const SHAPES = [1, 2, 5, 10, 20, 50, 100, 200, Infinity], SPREADS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
/** Needed sizes for every pair: rows are spreads K, columns are numbers of ones. */
export const promiseTable = () => SPREADS.map((K) => SHAPES.map((n) => needed(K, Math.min(n, K), EPS, DELTA)));

/* ── A stubborn rule, and the same rule with Memorize behind it ── */
export const TOWN = 40, RUNS = 30, GRID = [...new Set(Array.from({ length: 46 }, (_, k) => Math.round(10 ** (k / 10))))]; // up to 31,623: with 3 odd points the bound passes the sinking limit only near 12,000
/** Hoeffding and a union over the two constant rules: P(risk > training error + slack) ≤ 1/m. */
export const slack = (m) => Math.sqrt(Math.log(2 * m) / (2 * m));
export const limitAt = (kind, m) => (kind === 'tight' ? m ** -0.25 : 0.15);
/** The same random numbers for every setting: point and noise toss of each example of each run. */
const tosses = {}; const drawn = (seed) => (tosses[seed] ??= (() => { const r = rng(seed), n = GRID.at(-1), x = new Uint8Array(n), u = new Float32Array(n); for (let i = 0; i < n; i++) { x[i] = Math.floor(TOWN * r()); u[i] = r(); } return { x, u }; })());
/** `odd` of the 40 points carry label 0, the others 1; each label drawn is flipped with probability `noise`. */
export function trick({ odd, noise, learner, limit, runs = RUNS, seed = 1 }) {
  const last = GRID.at(-1), excess = [], fell = [], train = [], risk = [];
  for (let k = 0; k < runs; k++) {
    const { x: point, u } = drawn(1000 * seed + k), n = new Int32Array(TOWN), s = new Int32Array(TOWN), e = [], f = []; let total = 0, g = 0;
    for (let m = 1; m <= last; m++) {
      const x = point[m - 1], y = (x >= odd ? 1 : 0) ^ (u[m - 1] < noise ? 1 : 0); n[x]++; s[x] += y; total += y;
      if (m !== GRID[g]) continue; g++;
      const one = 2 * total > m, base = Math.min(total, m - total) / m, back = learner === 'memorize' || (learner === 'both' && base + slack(m) > limitAt(limit, m));
      let bad = 0, miss = 0; if (back || learner === 'memorize') for (let i = 0; i < TOWN; i++) { const say = 2 * s[i] > n[i]; if (say !== i >= odd) bad++; miss += say ? n[i] - s[i] : s[i]; } else bad = one ? odd : TOWN - odd;
      e.push(((1 - 2 * noise) * bad) / TOWN); f.push(back);
      if (k === 0) { const b = learner === 'memorize' ? bad : one ? odd : TOWN - odd; train.push(learner === 'memorize' ? miss / m : base); risk.push(noise + ((1 - 2 * noise) * b) / TOWN); }
    }
    excess.push(e); fell.push(f);
  }
  return { excess, fell, train, risk };
}

/* ── Countable domains: masses in decreasing order, a sampler, and the mass left over ── */
export function zeta(a, N = 1000) { let s = 0; for (let i = N; i >= 1; i--) s += i ** -a; return s + N ** (1 - a) / (a - 1) - N ** -a / 2 + (a * N ** (-a - 1)) / 12; }
/** Simpson's rule. A long smooth sum over i > N is replaced by the integral from N + 1/2; the relative error is near (slope of the logarithm)²/24, below 0.00001 here. */
const simpson = (f, a, b, n = 600) => { let s = 0; for (let k = 0; k <= n; k++) s += (k === 0 || k === n ? 1 : k % 2 ? 4 : 2) * f(a + ((b - a) * k) / n); return (s * (b - a)) / n / 3; };
const left = (w, m) => w * Math.exp(m * Math.log1p(-w));
const direct = (p, m, n = p.length) => { let s = 0; for (let i = 0; i < n; i++) s += left(p[i], m); return s; };
export function geometric(q) {
  const N = Math.ceil(Math.log(1e-7) / Math.log(q)), p = new Float64Array(N), l = Math.log(q); for (let i = 0; i < N; i++) p[i] = (1 - q) * q ** i;
  return { p, rest: q ** N, draw: (r) => Math.floor(Math.log(1 - r()) / l), massOf: (i) => (1 - q) * q ** i, unseen: (m) => (q < 0.99 ? direct(p, m) : simpson((x) => left((1 - q) * q ** x, m), -0.5, -30 / l)) };
}
/** Masses proportional to 1/i^a for i = 1, 2, 3, … without end. The first N have a table; draws beyond it use rejection from a continuous power law. */
export function power(a, N = 12000) {
  const z = zeta(a), p = new Float64Array(N), sum = new Float64Array(N); let head = 0; for (let i = N - 1; i >= 0; i--) { p[i] = (i + 1) ** -a / z; head += p[i]; } let c = 0; for (let i = 0; i < N; i++) sum[i] = c += p[i];
  const G = 4096, guide = new Uint16Array(G); for (let g = 0, i = 0; g < G; g++) { while (i < N - 1 && sum[i] <= g / G) i++; guide[g] = i; }
  const far = (r) => { for (;;) { const X = Math.round((N + 0.5) * (1 - r()) ** (-1 / (a - 1))); if (X <= N) continue; const cell = ((X - 0.5) ** (1 - a) - (X + 0.5) ** (1 - a)) / (a - 1); if (X > 1e6 || r() * cell <= X ** -a) return X - 1; } };
  const draw = (r) => { const u = r(); if (u >= c) return far(r); let i = guide[Math.floor(u * G)]; while (sum[i] <= u) i++; return i; };
  const J = 300, unseen = (m) => direct(p, m, J) + simpson((s) => { const x = (J + 0.5) * Math.exp(s); return x * left(x ** -a / z, m); }, 0, 40 / (a - 1));
  return { p, rest: 1 - head, draw, unseen, massOf: (i) => (i + 1) ** -a / z };
}
export const TOKENS = COUNTS.reduce((s, [c, n]) => s + c * n, 0), TYPES = COUNTS.reduce((s, c) => s + c[1], 0);
export function words() {
  const p = new Float64Array(TYPES), at = new Uint16Array(TOKENS); let i = 0, t = 0; for (const [c, n] of [...COUNTS].reverse()) for (let k = 0; k < n; k++) { p[i] = c / TOKENS; at.fill(i, t, t + c); t += c; i++; }
  return { p, rest: 0, draw: (r) => at[Math.floor(TOKENS * r())], massOf: (j) => p[j], unseen: (m) => COUNTS.reduce((s, [c, n]) => s + n * left(c / TOKENS, m), 0) };
}
/** Mean unseen mass after m draws, Σ p(1 − p)^m: the mean error of Memorize if the default is always wrong. */
export const unseen = (D, m) => D.unseen(m);
/** Smallest m whose mean unseen mass is at most eps (it never rises with m); null if above `top`. */
export function meanSize(D, eps, top = 1e7) { if (unseen(D, top) > eps) return null; let a = 0, b = top; while (a < b) { const c = Math.floor((a + b) / 2); if (unseen(D, c) <= eps) b = c; else a = c + 1; } return b; }
/** The size asked by the proof: n points carry mass at least 1 − eps, the lightest of them has mass eta; ln(n/delta)/eta draws see them all. */
export function proofSize(D, eps, delta) { let s = 0; for (let n = 0; n < D.p.length; n++) { s += D.p[n]; if (s >= 1 - eps - 1e-12) return Math.ceil(Math.log((n + 1) / delta) / D.p[n]); } return null; }
export const LONGEST = 1e5, MARKS = [...new Set(Array.from({ length: 51 }, (_, k) => Math.round(10 ** (k / 10))))];
/** One sample of 100,000 draws: when each point is first seen, and the unseen mass at the marks. */
export function firstSeen(D, seed) {
  const r = rng(seed), at = new Int32Array(D.p.length), far = new Map(), left = []; let mass = 1, g = 0;
  for (let t = 1; t <= LONGEST; t++) { const i = D.draw(r); if (i < at.length) { if (!at[i]) { at[i] = t; mass -= D.p[i]; } } else if (!far.has(i)) { const w = D.massOf(i); far.set(i, [t, w]); mass -= w; } if (t === MARKS[g]) { left.push(Math.max(0, mass)); g++; } }
  return { at, far: [...far.values()], left };
}
/** What this sample has seen after m draws. */
export function stateAt(D, run, m) { let seen = 0, points = 0, far = 0; for (let i = 0; i < run.at.length; i++) if (run.at[i] && run.at[i] <= m) { seen += D.p[i]; points++; } for (const [t, w] of run.far) if (t <= m) { far += w; points++; } return { points, far, unseen: Math.max(0, 1 - seen - far) }; }
/** Rectangles with areas proportional to the weights (given in decreasing order), filling a W × H box (squarified treemap). */
export function tiles(w, W, H) {
  const total = w.reduce((a, b) => a + b, 0), k = (W * H) / total, out = new Float64Array(4 * w.length); let x = 0, y = 0, a = W, b = H, i = 0;
  while (i < w.length) {
    const side = Math.min(a, b); let j = i, sum = 0, worst = Infinity;
    while (j < w.length) { const s = sum + k * w[j], now = Math.max((side * side * k * w[i]) / (s * s), (s * s) / (side * side * k * w[j])); if (now > worst) break; worst = now; sum = s; j++; }
    const thick = sum / side; let o = 0; for (let n = i; n < j; n++) { const l = (k * w[n]) / thick; if (a >= b) out.set([x, y + o, thick, l], 4 * n); else out.set([x + o, y, l, thick], 4 * n); o += l; }
    if (a >= b) { x += thick; a -= thick; } else { y += thick; b -= thick; } i = j;
  }
  return out;
}

/* ── Noisy labels: eight equal points, each label is 1 with probability eta, ties and unseen points answer 0 ── */
export const CELLS = 8, NOISY = 1000;
/** Mean excess risk for eta ≥ 1/2 after 0 … NOISY examples: majority vote, and "repeat the last label". Exact sums. */
export function noisy(eta) {
  const N = 2 * NOISY + 1, up = eta / CELLS, down = (1 - eta) / CELLS, stay = 1 - 1 / CELLS, vote = [], last = []; let p = new Float64Array(N + 2), q = new Float64Array(N + 2); p[NOISY + 1] = 1; let lo = NOISY + 1, hi = lo;
  for (let m = 0; m <= NOISY; m++) {
    let zero = 0; for (let d = lo; d <= Math.min(hi, NOISY + 1); d++) zero += p[d]; const miss = stay ** m;
    vote.push((2 * eta - 1) * zero); last.push((2 * eta - 1) * (miss + (1 - miss) * (1 - eta)));
    if (m === NOISY) break; lo--; hi++; for (let d = lo; d <= hi; d++) q[d] = stay * p[d] + up * p[d - 1] + down * p[d + 1]; [p, q] = [q, p]; while (p[lo] < 1e-18 && lo < NOISY + 1) p[lo++] = 0; while (p[hi] < 1e-18 && hi > NOISY + 1) p[hi--] = 0; q.fill(0, Math.max(0, lo - 2), hi + 3);
  }
  return { vote, last };
}
/** Tallies of one sample after m examples: ones, zeros and the last label (−1 if unseen) at each point. */
export function tally(eta, m, seed) { const r = rng(seed), ones = Array(CELLS).fill(0), zeros = Array(CELLS).fill(0), last = Array(CELLS).fill(-1); for (let k = 0; k < m; k++) { const x = Math.floor(CELLS * r()), y = r() < eta ? 1 : 0; (y ? ones : zeros)[x]++; last[x] = y; } return { ones, zeros, last }; }

/* ── A continuous domain, and the same domain rounded down to d decimals ── */
/** 100,000 uniform draws in [0, 1) with 53 random bits. */
export function uniform(seed) { const r = rng(seed), x = new Float64Array(LONGEST); for (let i = 0; i < LONGEST; i++) x[i] = (Math.floor(r() * 2 ** 26) * 2 ** 27 + Math.floor(r() * 2 ** 27)) / 2 ** 53; return x; }
export const FULL = 5; // slider position "all digits"
/** Mean error: the target is 1 from 0.5 on, the default is 1, so only unseen points below 0.5 are wrong. */
export const lineError = (d, m) => (d === FULL ? 0.5 : 0.5 * (1 - 10 ** -d) ** m);
/** The seen values among the first m draws, rounded down to d decimals (d < FULL). */
export function seenCells(x, m, d) { const N = 10 ** d, seen = new Uint8Array(N); let low = 0; for (let i = 0; i < m; i++) { const c = Math.floor(x[i] * N); if (!seen[c]) { seen[c] = 1; if (2 * c < N) low++; } } return { seen, error: 0.5 - low / N }; }

/* ── The game: you name a size, the adversary names a distribution ── */
export const RISK = 1 / 8, CHANCE = 1 / 7, COLS = 14, ROWS = 14;
/** Largest number of unseen points for which the risk is still below 1/8. */
export const below = (K) => Math.ceil(K / 8 - 1e-9) - 1;
/** chance[k][j] = P(risk ≥ 1/8) for Memorize on K = 2^k points, all guessed wrongly, with m = 2^j examples. */
export function board() {
  // With m ≤ K/2 at least half of the points are unseen for certain. With m = K ≥ 1024 the chance of a smaller risk is below e^(−120) (McDiarmid's inequality), so 1 is right to every digit kept.
  return Array.from({ length: ROWS }, (_, k) => { const K = 2 ** k, sure = k >= 10 ? k : k - 1, law = sure < COLS - 1 ? failLaw(K, K, below(K), 1e-6, 2 ** (COLS - 1)) : []; return Float64Array.from({ length: COLS }, (_, j) => (j <= sure ? 1 : law[2 ** j] ?? 0)); });
}
export const winSize = (K) => failLaw(K, K, below(K), CHANCE).length - 1;
/** Law of the number of unseen points among `ones` marked points out of K, after m draws. */
export function unseenAmong(K, ones, m) { if (ones === K) return unseenLaw(K, m); let p = Array(ones + 1).fill(0); p[ones] = 1; for (let t = 0; t < m; t++) p = p.map((x, u) => (x * (K - u) + (u < ones ? p[u + 1] * (u + 1) : 0)) / K); return p; }
/** One seeded sample: which of K points do m draws hit? */
export function hits(K, m, seed) { const r = rng(seed), seen = new Uint8Array(K); let n = 0; for (let t = 0; t < m; t++) { const i = Math.floor(K * r()); if (!seen[i]) { seen[i] = 1; n++; } } return { seen, unseen: K - n }; }
/** 20 guesses drawn with a counter; the first 6 (all that show at m = 3) differ from `old`, so every press is visible. */
export function mixed(old, counter) { let k = counter, next; do { k = (k % 999) + 1; const r = rng(5000 + k); next = old.map(() => (r() < 0.5 ? 1 : 0)); } while (next.slice(0, 6).every((q, i) => q === old[i])); return { guess: next, counter: k }; }
/** Average over all labellings of the 2m points for Memorize, whatever its guesses: mean risk and P(risk ≥ 1/8). */
export function overLabelings(m) { const p = nflLaw(m), N = 2 * m; return { mean: p.reduce((s, x, k) => s + (x * k) / N, 0), chance: p.reduce((s, x, k) => s + (8 * k >= N ? x : 0), 0) }; }
