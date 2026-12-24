// Models for TOC 8.1 to 8.3: counter machines, primitive recursive functions, four versions of Ackermann's function. No drawing here.

/* ── 8.1 counter machines ──
   A program is a list of ['+', counter, next] and ['-', counter, next, next if the counter is 0]; HALT = −1. One instruction = one step. */
export const HALT = -1, PRIMES = [2, 3, 5];
const BIG_PRIMES = [2n, 3n, 5n];
export const PROGRAMS = {
  add: { name: 'a := a + b', rules: [['-', 1, 1, HALT], ['+', 0, 0]] },
  sum: { name: 'b := a + b', rules: [['-', 0, 1, HALT], ['+', 1, 0]] },
  double: { name: 'a := 2a, by way of b', rules: [['-', 0, 1, 3], ['+', 1, 2], ['+', 1, 0], ['-', 1, 4, HALT], ['+', 0, 3]] },
};
/** a := 2^a. It empties b and c, puts 1 in b, doubles b by way of c while it counts a down, and moves b to a. */
export const POWER = [['-', 1, 0, 1], ['-', 2, 1, 2], ['+', 1, 3], ['-', 0, 4, 9], ['-', 1, 5, 7], ['+', 2, 6], ['+', 2, 4], ['-', 2, 8, 3], ['+', 1, 7], ['-', 1, 10, HALT], ['+', 0, 9]];
export const REG = ['a', 'b', 'c'];
export const sayRule = ([op, r, next, zero], at) => (op === '+' ? `${REG[r]} + 1, then line ${next + 1}` : `${REG[r]} − 1, then line ${next + 1}; if ${REG[r]} = 0 ${zero === HALT ? 'stop' : `line ${zero + 1}`}`);

export const codeOf = (regs) => regs.reduce((n, x, i) => n * BigInt(PRIMES[i]) ** BigInt(x), 1n);
export function decode(n) { let m = BigInt(n); const out = [0, 0, 0]; if (m === 0n) return null; PRIMES.forEach((p, i) => { while (m % BigInt(p) === 0n) { m /= BigInt(p); out[i]++; } }); return { regs: out, rest: m }; }

// what one register instruction costs on two counters, when the code is n
export const costMul = (n, p) => (3n * BigInt(p) + 1n) * n + 2n;
export function costDiv(n, p) { const P = BigInt(p), q = n / P, r = n % P; return r === 0n ? (P + 3n) * q + 2n : 2n * (P + 1n) * q + 2n * r + 2n; }

/** Register run; `rest` = a factor of the code without 2, 3, 5, which only makes it dearer. Returns final registers, register steps, and the cost of the same run on two counters. */
export function runRegisters(rules, start, { max = 1e6, priced = true, trace = false, rest = 1n } = {}) {
  const R = [...start]; let pc = 0, steps = 0, cost = 0n, code = priced ? codeOf(R) * rest : 1n; const log = trace ? [{ pc, R: [...R], cost }] : null;
  while (pc !== HALT && steps < max) {
    const [op, r, next, zero] = rules[pc], P = BIG_PRIMES[r];
    if (op === '+') { if (priced) { cost += costMul(code, PRIMES[r]); code *= P; } R[r]++; pc = next; }
    else { if (priced) cost += costDiv(code, PRIMES[r]); if (R[r]) { R[r]--; if (priced) code /= P; pc = next; } else pc = zero; }
    steps++; log?.push({ pc, R: [...R], cost });
  }
  return { R, steps, cost, code, halted: pc === HALT, log };
}

/** The same program for two counters: 0 holds the code, 1 is work space. tag = [register instruction, phase]. */
export function compile(rules) {
  const out = [], tags = [], entry = rules.map(() => 0), fix = [];
  const put = (rule, tag) => { out.push(rule); tags.push(tag); return out.length - 1; };
  const go = (i, slot, target) => fix.push([i, slot, target]); // targets are register instructions
  rules.forEach(([op, r, next, zero], k) => {
    const p = PRIMES[r], at = out.length; entry[k] = at;
    if (op === '+') { // out: take 1, put p; back: move everything home
      put(['-', 0, at + 1, at + p + 1], [k, 'mul']); for (let i = 1; i <= p; i++) put(['+', 1, i < p ? at + i + 1 : at], [k, 'mul']);
      const b = put(['-', 1, at + p + 2, null], [k, 'home']); go(b, 3, next); put(['+', 0, b], [k, 'home']);
    } else { // take p, put 1; if counter 0 runs dry in the middle, the test has failed: put the number back
      const add = at + p, home = at + p + 1, rem = at + p + 3, back = rem + p - 1;
      for (let i = 0; i < p; i++) put(['-', 0, at + i + 1, i === 0 ? home : rem + (p - 1 - i)], [k, 'div']);
      put(['+', 1, at], [k, 'div']); const b = put(['-', 1, home + 1, null], [k, 'home']); go(b, 3, next); put(['+', 0, home], [k, 'home']);
      for (let i = p - 1; i >= 1; i--) put(['+', 0, i > 1 ? rem + (p - i) : back], [k, 'undo']);
      const u = put(['-', 1, back + 1, null], [k, 'undo']); go(u, 3, zero); for (let i = 0; i < p; i++) put(['+', 0, i < p - 1 ? back + 2 + i : back], [k, 'undo']);
    }
  });
  fix.forEach(([i, slot, t]) => { out[i][slot] = t === HALT ? HALT : entry[t]; });
  return { rules: out, tags };
}
/** Step-by-step run on two counters. Keeps both counters and the program line at every step; marks = first step of each register instruction. */
export function runTwo(prog, start, max = 2e5) {
  const C1 = new Uint32Array(max + 1), C2 = new Uint32Array(max + 1), pc = new Int16Array(max + 1), marks = []; let x = start, y = 0, at = 0, n = 0, last = ''; C1[0] = x;
  const T = prog.tags.map(String), up = prog.rules.map((q) => q[0] === '+'), of = prog.rules.map((q) => q[1]), to = prog.rules.map((q) => q[2]), empty = prog.rules.map((q) => q[3]), first = T.map((_, i) => !i || prog.tags[i - 1][0] !== prog.tags[i][0]); // plain lists: long runs must stay quick
  while (at !== HALT && n < max) {
    const r = of[at], now = at; if (first[at] && T[at] !== last) marks.push(n); pc[n] = at;
    if (up[at]) { if (r) y++; else x++; at = to[at]; } else if (r ? y : x) { if (r) y--; else x--; at = to[at]; } else at = empty[at];
    last = T[now];
    n++; C1[n] = x; C2[n] = y;
  }
  pc[n] = HALT; let peak = 0; for (let i = 0; i <= n; i++) peak = Math.max(peak, C1[i], C2[i]);
  return { n, C1: C1.slice(0, n + 1), C2: C2.slice(0, n + 1), pc: pc.slice(0, n + 1), marks, peak, halted: at === HALT };
}

/* The whole chain: Turing machine → two stacks → registers a, b, c → two counters. The machine writes one more 1 behind 1…1 and walks back.
   Stacks as in 7.8: right = head cell and all to its right. A stack is a number in base 3, top digit = remainder; 1 stands for 1, 2 for a written blank, 0 for an empty stack. */
export const TINY = { s1: ['s', 1, 'R'], s2: ['t', 1, 'L'], t1: ['t', 1, 'L'], t2: ['acc', 2, 'S'] };
export function chain(n) {
  const R = [0, 0, 0]; for (let i = 0; i < n; i++) R[1] = 3 * R[1] + 1;
  let regSteps = 0, cost = 0n, ops = 0, q = 's', turing = 0, code = codeOf(R);
  const inc = (r) => { cost += costMul(code, PRIMES[r]); code *= BigInt(PRIMES[r]); R[r]++; regSteps++; };
  const dec = (r) => { cost += costDiv(code, PRIMES[r]); regSteps++; if (!R[r]) return false; code /= BigInt(PRIMES[r]); R[r]--; return true; };
  const home = (r) => { while (dec(2)) inc(r); };
  const push = (r, d) => { ops++; while (dec(r)) for (let i = 0; i < 3; i++) inc(2); home(r); for (let i = 0; i < d; i++) inc(r); };
  const pop = (r) => { let d = 0; for (;;) { d = 0; while (d < 3 && dec(r)) d++; if (d < 3) break; inc(2); } home(r); if (d) ops++; return d; }; // d = 0: the stack was empty
  const digits = (x) => { const o = []; while (x) { o.push(x % 3); x = Math.floor(x / 3); } return o; };
  const snap = () => ({ turing, ops, regSteps, cost, q, L: digits(R[0]), R: digits(R[1]), regs: [...R], code });
  const log = [snap()];
  while (q !== 'acc') {
    const d = pop(1) || 2, [q2, w, move] = TINY[q + d];
    if (move === 'R') push(0, w); else { push(1, w); if (move === 'L') push(1, pop(0) || 2); }
    q = q2; turing++; log.push(snap());
  }
  return log;
}

/* ── 8.2 primitive recursive functions ──
   Terms: 'Z', 'S', ['P', i], ['C', h, ...gs], ['R', g, h]. The recursion runs on the last argument. */
export const ONE = ['C', 'S', 'Z'];
export const ADD = ['R', ['P', 1], ['C', 'S', ['P', 3]]], MUL = ['R', 'Z', ['C', ADD, ['P', 1], ['P', 3]]], POW = ['R', ONE, ['C', MUL, ['P', 1], ['P', 3]]], PRED2 = ['R', 'Z', ['P', 2]];
/** Plain evaluation. One step = one use of a block: Z, S or P once, C once, R once for each of its lines used. */
export function evaluate(term, args, limit = 2e6) {
  let steps = 0; const go = (t, a) => {
    if (++steps > limit) throw new RangeError('limit');
    if (t === 'Z') return 0; if (t === 'S') return a[0] + 1; if (t[0] === 'P') return a[t[1] - 1];
    if (t[0] === 'C') return go(t[1], t.slice(2).map((g) => go(g, a)));
    const x = a.slice(0, -1), y = a[a.length - 1]; let z = go(t[1], x); for (let k = 0; k < y; k++) { steps++; z = go(t[2], [...x, k, z]); } return z;
  };
  try { return { value: go(term, args), steps }; } catch (e) { if (e instanceof RangeError) return null; throw e; }
}
export const STARTS = { zero: { term: 'Z', tex: '0', text: '0', f: () => 0n, steps: 1n }, one: { term: ONE, text: '1', f: () => 1n, steps: 3n }, x: { term: ['P', 1], text: 'x', f: (x) => x, steps: 1n } };
export const LOOPS = {
  succ: { term: ['C', 'S', ['P', 3]], text: 'z + 1', uses: null, f: (x, y, z) => z + 1n, steps: () => 3n },
  add: { term: ['C', ADD, ['P', 1], ['P', 3]], text: 'x + z', uses: 'add', f: (x, y, z) => x + z, steps: (x, y, z) => 3n + addSteps(x, z) },
  mul: { term: ['C', MUL, ['P', 1], ['P', 3]], text: 'x · z', uses: 'mul', f: (x, y, z) => x * z, steps: (x, y, z) => 3n + mulSteps(x, z) },
  pow: { term: ['C', POW, ['P', 1], ['P', 3]], text: 'x to the power z', uses: 'pow', f: (x, y, z) => x ** z, steps: (x, y, z) => 3n + powSteps(x, z) },
  count: { term: ['P', 2], text: 'y', uses: null, f: (x, y) => y, steps: () => 1n },
  pred: { term: ['C', PRED2, ['P', 1], ['P', 3]], text: 'z − 1 (0 stays 0)', uses: 'pred', f: (x, y, z) => (z ? z - 1n : 0n), steps: (x, y, z) => 3n + 2n + 2n * z },
};
// step counts in closed form, tested against evaluate()
export const addSteps = (x, y) => 4n * y + 2n;
export const mulSteps = (x, y) => 2n + 6n * y + 2n * x * y * (y > 0n ? y - 1n : 0n);
export function powSteps(x, y) { let s = 4n, z = 1n; for (let k = 0n; k < y; k++) { s += 1n + 3n + mulSteps(x, z); z *= x; } return s; }
export const NAMES = {
  zero: { succ: 'y', add: 'x · y', mul: '0', pow: 'a tower of y − 1 copies of x (1 at y = 1, 0 at y = 0)', count: 'y − 1, and 0 at y = 0', pred: '0' },
  one: { succ: 'y + 1', add: '1 + x · y', mul: 'x to the power y', pow: 'a tower of y copies of x', count: 'y − 1, and 1 at y = 0', pred: '1 at y = 0, then 0' },
  x: { succ: 'x + y', add: 'x · (y + 1)', mul: 'x to the power y + 1', pow: 'a tower of y + 1 copies of x', count: 'y − 1, and x at y = 0', pred: 'x − y, and 0 when y is larger' },
};
/** Rounds of f(x,0) = g(x), f(x,y+1) = h(x,y,f(x,y)): value and all steps so far for each y; null once a power would be too large to write out here. */
export function rounds(g, h, x, y) {
  const X = BigInt(x), G = STARTS[g], H = LOOPS[h]; let z = G.f(X), s = 1n + G.steps; const out = [{ value: z, steps: s }];
  for (let k = 0n; k < BigInt(y); k++) { if (z === null || (h === 'pow' && X > 1n && z > 300n) || (h === 'mul' && z > 10n ** 80n)) { z = null; out.push(null); continue; } s += 1n + H.steps(X, k, z); z = H.f(X, k, z); out.push({ value: z, steps: s }); }
  return out;
}
/** Bounded search as a recursion: m(0) = 0; m(y+1) = m(y) if m(y) < y (found before), else y if R(x, y), else y + 1. */
export const TESTS = {
  root: { name: 'whole square root', rule: '(z + 1)² > x', R: (x, z) => (z + 1) * (z + 1) > x },
  square: { name: 'z² equal to x', rule: 'z² = x', R: (x, z) => z * z === x },
  divisor: { name: 'smallest divisor from 2 on', rule: 'z ≥ 2 and z divides x', R: (x, z) => z >= 2 && x % z === 0 },
};
export function boundedSearch(R, x, b) { let m = 0; const log = [m]; for (let y = 0; y <= b; y++) { m = m < y ? m : R(x, y) ? y : y + 1; log.push(m); } return { value: m, found: m <= b, log }; }

/* ── 8.3 ──
   Numbers: a BigInt while it has at most 4,096 binary digits, else [k, x] = 2^2^…^x with k twos and x > 1000 (or k = 0). null = not computed. */
const LIMIT = 4096, TOP = 1n << 4200n, bits = (n) => n.toString(16).length * 4;
export const lg = (n) => { const h = n.toString(16), cut = h.slice(0, 13); return Math.log2(parseInt(cut, 16)) + 4 * (h.length - cut.length); };
export const big = (v) => (typeof v === 'bigint' ? (bits(v) < 1000 ? [0, Number(v)] : norm(1, lg(v))) : v);
function norm(k, x) { while (k > 0 && x <= 1000) { x = 2 ** x; k--; } while (x > 2 ** 1000) { x = Math.log2(x); k++; } return [k, x]; }
export const exp2 = (v) => { if (v === null) return null; if (typeof v === 'bigint' && v <= BigInt(LIMIT)) return 1n << v; const [k, x] = big(v); return norm(k + 1, x); };
const log2 = (v) => { const [k, x] = big(v); return k ? norm(k - 1, x) : [0, Math.log2(x)]; };
export function plus(a, b) {
  if (a === null || b === null) return null; if (typeof a === 'bigint' && typeof b === 'bigint') { const s = a + b; return s < TOP ? s : big(s); }
  let p = big(a), q = big(b); if (order(p, q) < 0) [p, q] = [q, p]; if (p[0] === 0) return [0, p[1] + q[1]]; if (q[0] === 0 && q[1] <= 0) return p;
  const l = log2(p), m = log2(q); return l[0] === 0 && m[0] === 0 ? norm(1, l[1] + Math.log2(1 + 2 ** (m[1] - l[1]))) : p;
}
export function times(a, b) { if (a === null || b === null) return null; if (typeof a === 'bigint' && typeof b === 'bigint' && bits(a) + bits(b) <= LIMIT) return a * b; if (a === 0n || b === 0n) return 0n; return exp2(plus(log2(a), log2(b))); }
/** Three-way comparison; 0 also for numbers of the second kind that are too close to tell apart. */
export function order(a, b) {
  if (typeof a === 'bigint' && typeof b === 'bigint') return a < b ? -1 : a > b ? 1 : 0;
  const p = big(a), q = big(b); return p[0] !== q[0] ? Math.sign(p[0] - q[0]) : Math.abs(p[1] - q[1]) <= 1e-9 * Math.abs(p[1]) ? 0 : Math.sign(p[1] - q[1]);
}
/** Height on the tower scale: 1, 2, 4, 16, 65536, 2^65536, … at 0, 1, 2, 3, 4, 5, … */
export function height(v) { let [k, x] = big(v); while (x > 1) { x = Math.log2(x); k++; } return k + x - 1; }

const many = 7e4;
/** The four versions. rows = closed forms of the first rows; start(m) = value where the recursion of row m begins; first = first argument; kinds = how rows 0 to 4 grow ('more' = faster than a tower whose height is a linear function of the argument). */
export const VERSIONS = {
  modern: { name: 'n + 1 form', rows: [(n) => plus(n, 1n), (n) => plus(n, 2n), (n) => plus(times(2n, n), 3n), (n) => minus(exp2(plus(n, 3n)), 3n), towers], kinds: ['linear', 'linear', 'linear', 'exponential', 'tower'], first: 0, start: (m, val) => val(m - 1, 1n) },
  peter: { name: 'Péter 1935', rows: [(n) => plus(times(2n, n), 1n), (n) => minus(exp2(plus(n, 2n)), 1n)], kinds: ['linear', 'exponential', 'tower', 'more', 'more'], first: 0, start: (m, val) => val(m - 1, 1n) },
  ackermann: { name: 'Ackermann 1928, a = 3', rows: [(b) => plus(b, 3n), (b) => times(b, 3n), (b) => power3(b)], kinds: ['linear', 'linear', 'exponential', 'tower', 'more'], first: 0, start: () => 3n },
  clrs: { name: 'lesson algo-6.13', rows: [(j) => plus(j, 1n), (j) => plus(times(2n, j), 1n), (j) => minus(times(exp2(plus(j, 1n)), plus(j, 1n)), 1n)], kinds: ['linear', 'linear', 'exponential', 'tower', 'more'], first: 1, iterate: true },
};
function towers(n) { return typeof n !== 'bigint' || n > 1000000n ? null : n === 0n ? 13n : n === 1n ? 65533n : [Number(n) - 1, 65536]; } // a tower of n + 3 twos, less 3
function minus(a, b) { return typeof a === 'bigint' ? a - b : a; } // a difference of 1 or 3 is far below the digits kept
function power3(b) { if (b === null) return null; if (typeof b === 'bigint' && b <= 2500n) return 3n ** b; return exp2(times(big(b), [0, Math.log2(3)])); }
const store = new Map();
export function value(version, m, n) {
  if (n === null || m > 40) return null; const V = VERSIONS[version]; if (m < V.rows.length) return V.rows[m](n);
  if (typeof n !== 'bigint' || n > BigInt(many)) return null; const key = `${version}|${m}|${n}`; if (store.has(key)) return store.get(key);
  const val = (a, b) => value(version, a, b); let z;
  if (V.iterate) { z = n; for (let i = 0n; i <= n && z !== null; i++) z = val(m - 1, z); }
  else { z = V.start(m, val); for (let i = 1n; i <= n && z !== null; i++) z = val(m - 1, z); }
  store.set(key, z); return z;
}
export const A = (m, n) => value('modern', m, BigInt(n));
/** Ackermann's three-argument function by its own equations (small arguments only). */
export function phi(a, b, n) { if (n === 0) return a + b; if (b === 0) return n === 1 ? 0 : n === 2 ? 1 : a; return phi(a, phi(a, b - 1, n), n - 1); }

/** Number of calls when A(m, n) is computed by its three lines alone: a table row by row, exact; null when it is not reached here. */
export function calls(m, n) {
  if (m === 0) return 1n; if (m === 1) return 2n * BigInt(n) + 2n; if (m === 2) { const N = BigInt(n); return 2n * N * N + 7n * N + 5n; }
  if (m === 3) { const N = BigInt(n); return (128n * 4n ** N - 120n * 2n ** N + 9n * N + 37n) / 3n; }
  if (m === 4 && n === 0) return calls(3, 1) + 1n; if (m === 4 && n === 1) return 1n + calls(4, 0) + calls(3, 13); return null;
}
export const CALLS42 = Math.log10(128 / 3) + 65533 * Math.log10(4); // log10 of the calls for A(4,2), by the same formula
/** The plain recursion, call by call: the second argument and the number of waiting calls. */
export function film(m, n, max = 5e4) {
  const st = [m], N = [], W = [], T = []; let x = n; while (st.length && N.length < max) { const a = st.pop(); N.push(x); W.push(st.length); T.push(a); if (a === 0) x++; else if (x === 0) { st.push(a - 1); x = 1; } else { st.push(a - 1, a); x--; } }
  return { n: N.length, N, W, T, value: st.length ? null : x, deepest: Math.max(...N.length > 1e5 ? [0] : W) };
}

/* The domination lemma: every built function f carries an index m with f(x) < A(m, x) for all x. The rules (proof in the lesson): composition max(i + 2, j + 1), recursion max(i, j + 1).
   x + y has index 2, 2^x index 3 and the constant 2 index 2; hence 'plus', 'exp' and 'repeat' below. */
export const SEEDS = { succ: { name: 'x + 1', m: 1, why: 'x + 1 < x + 2 = A(1, x)', f: (x) => plus(x, 1n) }, twice: { name: '2x', m: 2, why: '2x < 2x + 3 = A(2, x)', f: (x) => times(2n, x) }, square: { name: 'x²', m: 3, why: 'x² is always below A(3, x)', f: (x) => times(x, x) }, diagonal: { name: 'A(x, x)', m: null, f: (x) => (typeof x === 'bigint' && x < 40n ? A(Number(x), x) : null) } };
export const MOVES = {
  after: { name: 'f(f(x))', step: 'f(f(x))', why: (m) => `composition: ${m} + 2`, index: (m) => m + 2, f: (g) => (x) => g(g(x)) },
  plus: { name: 'f(x) + x', step: 'f(x) + x', why: (m) => `f put into x + y: max(4, ${m} + 1)`, index: (m) => Math.max(4, m + 1), f: (g) => (x) => plus(g(x), x) },
  exp: { name: '2 to the f(x)', step: '2 to the f(x)', why: (m) => `f put into 2 to the x: max(5, ${m} + 1)`, index: (m) => Math.max(5, m + 1), f: (g) => (x) => exp2(g(x)) },
  repeat: { name: 'repeat f, x times from 2', step: 'repeat f, from 2', why: (m) => `recursion: ${m} + 1`, index: (m) => m + 1, f: (g) => { const orbit = [2n]; return (x) => { if (x === null || typeof x !== 'bigint' || x > BigInt(many)) return null; while (orbit.length <= Number(x) && orbit.at(-1) !== null) orbit.push(orbit.length > 20000 && typeof orbit.at(-1) !== 'bigint' ? null : g(orbit.at(-1))); return orbit[Number(x)] ?? null; }; } }, // null: more than 70,000 rounds (20,000 with towers), or a value too large
};
export const MOST_MOVES = 4;
// closed forms of the first repeats, tested against the loop
const SHORT = { succ: [null, (x) => plus(x, 2n), (x) => plus(times(2n, x), 2n), (x) => minus(exp2(plus(x, 2n)), 2n)], twice: [null, (x) => exp2(plus(x, 1n))], square: [null, (x) => exp2(exp2(x))] };
export function built(seed, moves) {
  let f = SEEDS[seed].f, m = SEEDS[seed].m; const index = [m];
  moves.forEach((k, i) => { const g = f, h = (moves.slice(0, i + 1).every((j) => j === 'repeat') && SHORT[seed]?.[i + 1]) || MOVES[k].f(g); f = (x) => (x === null ? null : h(x)); m = MOVES[k].index(m); index.push(m); });
  return { m, index, at: (x) => f(BigInt(x)) };
}
/** Compare f with row m at x = 0 … X: 'below', 'not' (f(x) ≥ A(m,x)) or 'open' (f(x) is beyond our numbers, and so is the row).
   A missing f(x) is always larger than every row value that we hold as a plain whole number. When f(x) and a row value have the same tower, f(x) is at least that
   tower, while the row is the tower less 3: 'not'. Both facts are tested on every function that can be built. */
export function tryRow(values, m) {
  return values.map((v, x) => { const a = A(m, x); if (v === null) return typeof a === 'bigint' ? 'not' : 'open'; if (a === null) return 'below'; // rows from 5 on: far beyond every number we can hold, tested
    return order(v, a) < 0 ? 'below' : 'not'; });
}
