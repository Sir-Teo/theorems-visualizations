// Theory of Computation, chapter 8, lessons 8.4, 8.5, 8.6 and 8.11: searches, a compiler for recursive definitions,
// machines read as arithmetic, terms for functions, and one product in five models.
import { A, DEFS, L, P as term, V, church, key as alphaKey } from '../pl/ch02.shared.js';
import { build, cellAt, faults, local, sameCell, taskMachine } from './ch07a.model.shared.js';
export { DEFS, church, faults, cellAt, local, sameCell, term };

/* ── recursive definitions ── */
// The recursion argument is the last one: R(g, h)(x, 0) = g(x) and R(g, h)(x, y + 1) = h(x, y, R(g, h)(x, y)).
export const Z = (n) => ({ op: 'Z', n }), S = { op: 'S', n: 1 }, P = (n, i) => ({ op: 'P', n, i });
export const C = (f, ...g) => ({ op: 'C', n: g[0].n, f, g }), R = (g, h) => ({ op: 'R', n: g.n + 1, g, h }), Mu = (f) => ({ op: 'μ', n: f.n - 1, f });
export const named = (name, node) => ({ ...node, name });
export const kids = (d) => (d.op === 'C' ? [d.f, ...d.g] : d.op === 'R' ? [d.g, d.h] : d.op === 'μ' ? [d.f] : []);
export const usesMu = (d) => d.op === 'μ' || kids(d).some(usesMu);
export const label = (d) => (d.op === 'P' ? `P${'₀₁₂₃₄'[d.i]}` : d.op);
/** Value of a definition by the defining equations; null when the budget of calls is used up. */
export function value(d, x, budget = { left: 1e5, calls: 0 }) {
  if (budget.left-- <= 0) return null;
  budget.calls++;
  if (d.op === 'Z') return 0;
  if (d.op === 'S') return x[0] + 1;
  if (d.op === 'P') return x[d.i - 1];
  if (d.op === 'C') { const y = []; for (const g of d.g) { const w = value(g, x, budget); if (w === null) return null; y.push(w); } return value(d.f, y, budget); }
  if (d.op === 'R') { const p = x.slice(0, -1); let a = value(d.g, p, budget); for (let i = 0; a !== null && i < x.at(-1); i++) a = value(d.h, [...p, i, a], budget); return a; }
  for (let y = 0; ; y++) { const w = value(d.f, [...x, y], budget); if (w === null) return null; if (w === 0) return y; }
}
const add = named('x + y', R(P(1, 1), C(S, P(3, 3))));
const mul = named('x · y', R(Z(1), C(add, P(3, 1), P(3, 3))));
const pred = named('x ∸ 1', R(Z(0), P(2, 1)));
const monus = named('x ∸ y', R(P(1, 1), C(pred, P(3, 3))));
const gap = named('|x − y|', C(add, monus, C(monus, P(2, 2), P(2, 1))));
const twice = C(add, P(2, 2), P(2, 2));
export const DEFINITIONS = {
  add: { d: add, name: 'x + y', at: [2, 2], max: 4 },
  mul: { d: mul, name: 'x · y', at: [2, 2], max: 3 },
  pred: { d: pred, name: 'x ∸ 1', at: [3], max: 5 },
  half: { d: named('x ÷ 2', Mu(C(gap, P(2, 1), twice))), name: 'half of x, if x is even', at: [2], max: 4 },
};

/* ── 8.5: from a definition to a one-tape Turing machine ── */
// The tape is a stack of blocks: # and then as many 1s as the number says. Between jobs the head stands on the first blank to the right.
// Contract: a compiled definition with n arguments finds them as its top n blocks, adds one block with the value, and changes nothing else.
export const SYM = '_#1X0';
export const FAULTS = ['none', 'mess', 'early'];
export function compile(d, fault = 'none') {
  const rules = [], jobs = []; let count = 0;
  const st = (job) => { jobs.push(job); return count++; };
  const on = (q, moves) => { for (const [as, w, m, r] of moves) for (const a of as) rules.push([q, a, w === '=' ? a : w, m, r]); };
  const write = (a, s, job) => { const t = st(job); on(s, [['_', a, 'R', t]]); return t; };
  const copy = (k, s) => { // block k from the top, counted before the copy
    const j = 'copy a number', back = st(j), pass = Array.from({ length: k }, () => st(j)), find = st(j), carry = st(j), clean = st(j), ret = st(j), t = st(j);
    on(s, [['_', '#', 'L', pass[0]]]); on(back, [['1', '=', 'L', back], ['#', '=', 'L', pass[0]]]);
    pass.forEach((q, i) => on(q, [['1X', '=', 'L', q], ['#', '=', i === k - 1 ? 'R' : 'L', i === k - 1 ? find : pass[i + 1]]]));
    on(find, [['X', '=', 'R', find], ['1', 'X', 'R', carry], ['#', '=', 'L', clean]]); on(carry, [['1#', '=', 'R', carry], ['_', '1', 'L', back]]);
    on(clean, [['X', '1', 'L', clean], ['#', '=', 'R', ret]]); on(ret, [['1#', '=', 'R', ret], ['_', '=', 'S', t]]); return t;
  };
  const drop = (k, s) => { // remove the k blocks below the top one
    if (!k) return s;
    const j = 'clear away', top = st(j), junk = Array.from({ length: k }, () => st(j)), right = st(j), last = st(j), back = st(j), zeros = st(j), place = st(j), restore = st(j), wipe = st(j), t = st(j);
    on(s, [['_', '=', 'L', top]]); on(top, [['1', '=', 'L', top], ['#', '0', 'L', junk[0]]]);
    junk.forEach((q, i) => on(q, [['1', '0', 'L', q], ['#', i === k - 1 ? '=' : '0', i === k - 1 ? 'R' : 'L', i === k - 1 ? right : junk[i + 1]]]));
    on(right, [['01', '=', 'R', right], ['_', '=', 'L', last]]); on(last, [['0', '_', 'L', wipe], ['1', '_', 'L', back]]);
    on(back, [['1', '=', 'L', back], ['0', '=', 'L', zeros], ['#', '=', 'R', restore]]); on(zeros, [['0', '=', 'L', zeros], ['1#', '=', 'R', place]]); on(place, [['0', '1', 'R', right]]);
    on(restore, [['1', '=', 'R', restore], ['_', '1', 'R', t]]); on(wipe, [['0', '_', 'L', wipe], ['1#', '=', 'R', t]]); return t;
  };
  const pop = (k, s) => { const q = Array.from({ length: k }, () => st('clear away')), t = st('clear away'); on(s, [['_', '=', 'L', q[0]]]); q.forEach((x, i) => on(x, [['1', '_', 'L', x], ['#', '_', i === k - 1 ? 'S' : 'L', i === k - 1 ? t : q[i + 1]]])); return t; };
  const hop = (s, t) => on(s, [['_', '=', 'S', t]]);
  const compiled = [];
  const go = (e, s, path) => {
    const me = { d: e, path, enter: s }, n = e.n; compiled.push(me); let t = s;
    if (e.op === 'Z') t = write('#', s, 'write 0');
    if (e.op === 'S') t = write('1', copy(1, s), 'add 1');
    if (e.op === 'P') t = copy(n - e.i + 1, s);
    if (e.op === 'C') {
      e.g.forEach((g, j) => { for (let i = 0; i < n; i++) t = copy(n + j, t); t = drop(n, go(g, t, `${path}${j + 1}`)); });
      t = go(e.f, t, `${path}0`); if (fault !== 'mess') t = drop(e.g.length, t); else { const q = st('stop'); hop(t, q); t = q; }
    }
    if (e.op === 'R') {
      const p = n - 1, loop = st('test the counter'), out = st('test the counter'), inn = st('test the counter');
      t = write('#', copy(1, s), 'write 0'); for (let i = 0; i < p; i++) t = copy(n + 2, t);
      hop(drop(p, go(e.g, t, `${path}0`)), loop); // now x…, y, rest, i, value with rest + i = y
      const dec = (from) => { const j = 'move the counter', a = st(j), b = st(j), c = st(j), w = st(j), r = st(j), end = st(j); on(from, [['_', '=', 'L', a]]); on(a, [['1', '=', 'L', a], ['#', '=', 'L', b]]); on(b, [['1', '=', 'L', b], ['#', '=', 'L', c]]); on(c, [['1', '#', 'R', w]]); on(w, [['#', '1', 'R', r]]); on(r, [['1#', '=', 'R', r], ['_', '=', 'S', end]]); return end; };
      const a = st('test the counter'), b = st('test the counter'), c = st('test the counter'), no = st('test the counter'), yes = st('test the counter');
      on(loop, [['_', '=', 'L', a]]); on(a, [['1', '=', 'L', a], ['#', '=', 'L', b]]); on(b, [['1', '=', 'L', b], ['#', '=', 'L', c]]); on(c, [['1', '=', 'R', no], ['#', '=', 'R', yes]]);
      on(no, [['1#', '=', 'R', no], ['_', '=', 'S', inn]]); on(yes, [['1#', '=', 'R', yes], ['_', '=', 'S', out]]);
      t = fault === 'early' ? dec(inn) : inn; for (let i = 0; i < p; i++) t = copy(p + 4, t); t = copy(p + 2, copy(p + 2, t));
      t = drop(p + 3, go(e.h, t, `${path}1`)); hop(fault === 'early' ? t : dec(t), loop); t = drop(2, out);
    }
    if (e.op === 'μ') {
      const loop = st('next y'), look = st('is the value 0?'), more = st('is the value 0?'), found = st('is the value 0?');
      hop(write('#', s, 'write 0'), loop); t = loop; for (let i = 0; i <= n; i++) t = copy(n + 1, t);
      on(go(e.f, t, `${path}0`), [['_', '=', 'L', look]]); on(look, [['1', '=', 'R', more], ['#', '=', 'R', found]]);
      hop(write('1', pop(n + 2, more), 'next y'), loop); t = pop(n + 2, found);
    }
    me.exit = t; return t;
  };
  const start = st('go to the end'), first = st('go to the end'); on(start, [['1#', '=', 'R', start], ['_', '=', 'S', first]]);
  const end = go(d, first, '');
  const T = new Int32Array(count * 5).fill(-1); for (const [q, a, w, m, r] of rules) T[q * 5 + SYM.indexOf(a)] = r * 15 + SYM.indexOf(w) * 3 + 'LSR'.indexOf(m);
  return { d, rules, T, count, jobs, start, end, compiled, states: new Set(rules.map((r) => r[0])).size };
}
export const tapeOf = (x) => x.map((n) => `#${'1'.repeat(n)}`).join('');
/** The numbers of a stack tape, or null when the text is not of the form #1…1#1…1. */
export const stackOf = (text) => (/^(#1*)*$/.test(text) ? text.split('#').slice(1).map((b) => b.length) : null);
/**
 * Runs a compiled machine. Every time control enters or leaves a compiled definition the whole tape is read,
 * and at each exit the contract is tested against the value from the defining equations.
 */
export function runCompiled(m, x, o = {}) {
  const max = o.max ?? 6e4, keep = o.keep ?? 3000, tape = new Uint8Array(o.cells ?? 4096), text = tapeOf(x); for (let i = 0; i < text.length; i++) tape[i + 1] = SYM.indexOf(text[i]);
  const enter = new Map(), exit = new Map(); for (const c of m.compiled) { enter.set(c.enter, [...(enter.get(c.enter) ?? []), c]); exit.set(c.exit, [...(exit.get(c.exit) ?? []), c]); }
  const mark = new Uint8Array(m.count); for (const q of [...enter.keys(), ...exit.keys()]) mark[q] = 1;
  const events = [], open = []; let q = m.start, h = 1, n = 0, status = 'on', broken = null, lost = false, far = 1;
  const read = () => { let s = ''; for (let i = 1; i <= far && tape[i]; i++) s += SYM[tape[i]]; return s; };
  const look = () => {
    const now = read(), stack = stackOf(now);
    for (const c of (exit.get(q) ?? []).slice().reverse()) {
      if (open.at(-1)?.c !== c) continue;
      const a = open.pop(), want = value(c.d, a.args), ok = now === `${a.before}#${'1'.repeat(Math.max(0, want ?? 0))}` && want !== null;
      if (events.length < keep) events.push({ n, kind: 'exit', c, args: a.args, stack, want, ok, depth: open.length }); if (!ok && !broken) broken = events.length - 1;
    }
    for (const c of enter.get(q) ?? []) { const args = stack ? stack.slice(stack.length - c.d.n) : []; if (!stack || stack.length < c.d.n) lost = true; open.push({ c, args, before: now }); if (events.length < keep) events.push({ n, kind: 'enter', c, args, stack, ok: true, depth: open.length - 1 }); }
  };
  for (;;) {
    if (mark[q]) look();
    if (q === m.end) { status = 'halt'; break; }
    if (n >= max || lost || h >= tape.length - 2 || events.length >= keep) break;
    const e = m.T[q * 5 + tape[h]]; if (e < 0) { status = 'stuck'; break; }
    const w = (e % 15), mv = (w % 3) - 1; tape[h] = (w - (w % 3)) / 3; q = (e - w) / 15; h += mv; if (h > far) far = h; n++;
  }
  const text2 = read(), st = stackOf(text2);
  return { status, n, events, broken, final: text2, value: status === 'halt' && st ? st.at(-1) : null, cells: far };
}
/** The same table for the interpreter of chapter 7: words for states, `acc` for the end. */
export const asMachine = (m) => build(m.rules.map(([q, a, w, d, r]) => [q === m.end ? 'acc' : `s${q}`, a, w, d, r === m.end ? 'acc' : `s${r}`]), `s${m.start}`);

/* ── 8.5: a machine read as arithmetic ── */
const small = (text) => text.trim().split('\n').map((l) => l.trim().split(/\s+/));
// Input 1ⁿ, output: the number of 1s on the tape at the end.
export const SMALL = {
  half: { name: 'half, if n is even', start: 'q0', max: 9, want: (n) => (n % 2 ? null : n / 2), rules: small(`
    q0 1 X R q1
    q1 1 1 R q0
    q0 _ _ S acc
    q1 _ _ S q1`) },
  twice: { name: 'twice n', start: 'q0', max: 5, want: (n) => 2 * n, rules: small(`
    q0 1 X R q1
    q0 Y Y L q3
    q0 _ _ S acc
    q1 1 1 R q1
    q1 Y Y R q1
    q1 _ Y L q2
    q2 1 1 L q2
    q2 Y Y L q2
    q2 X X R q0
    q3 X 1 L q3
    q3 _ _ R q4
    q4 1 1 R q4
    q4 Y 1 R q4
    q4 _ _ S acc`) },
};
{ const m = compile(pred); SMALL.back = { name: 'the compiled x ∸ 1', start: 0, max: 3, want: (n) => Math.max(0, n - 1), tape: (n) => tapeOf([n]), rules: m.rules.map((r) => [r[0], r[1], r[2], r[3], r[4] === m.end ? 'acc' : r[4]]) }; SMALL.back.start = m.start; }
/** Digits for the symbols: the blank is 0, so that the endless blank tape costs nothing. */
export const digitsOf = (rules) => ['_', ...new Set(rules.flatMap((r) => [r[1], r[2]]).filter((a) => a !== '_'))];
const code = (s, D) => { let x = 0n; for (const a of [...s].reverse()) x = x * BigInt(D.length) + BigInt(D.indexOf(a)); return x; };
/** Start of the count: state number, tape to the left (read towards the head), tape from the head on (read towards the head). */
export function startNumbers(M, n) { const D = digitsOf(M.rules), Q = ['acc', ...new Set(M.rules.map((r) => r[0]))]; return { D, Q, q: Q.indexOf(M.start), L: 0n, R: code((M.tape ?? ones)(n), D) }; }
const ones = (n) => '1'.repeat(n);
/** One step in arithmetic only: division with remainder, products and sums. L is what lies to the left, R begins with the scanned cell. */
export function nextNumbers(M, c) {
  if (c.q === 0) return c;
  const k = BigInt(c.D.length), a = c.R % k, r = M.rules.find((x) => x[0] === c.Q[c.q] && x[1] === c.D[Number(a)]); if (!r) return { ...c, stuck: true };
  const b = BigInt(c.D.indexOf(r[2])), rest = c.R / k, q = c.Q.indexOf(r[4]);
  if (r[3] === 'R') return { ...c, q, L: k * c.L + b, R: rest };
  if (r[3] === 'L') return { ...c, q, L: c.L / k, R: k * (k * rest + b) + (c.L % k) };
  return { ...c, q, R: k * rest + b };
}
export const digitString = (x, D) => { const k = BigInt(D.length); let s = ''; while (x > 0n) { s += D[Number(x % k)]; x /= k; } return s; }; // nearest to the head first
/** The output as arithmetic on the last numbers: the 1s on the tape, or for a compiled machine the 1s down to the next #. */
export const outputOf = (M, c) => (M.tape ? digitString(c.L, c.D).search(/#|$/) : onesIn(c));
export const onesIn = (c) => [...digitString(c.L, c.D), ...digitString(c.R, c.D)].filter((a) => a === '1').length;
/** The machine itself, on a tape of cells, beside the numbers; `same` compares the two at every step. */
export function together(M, n, max = 200) {
  const tape = new Map([...(M.tape ?? ones)(n)].map((a, i) => [i, a])), rows = []; let q = M.start, h = 0, c = startNumbers(M, n), lo = 0, hi = Math.max(0, tape.size - 1);
  for (let t = 0; ; t++) {
    lo = Math.min(lo, h); hi = Math.max(hi, h); const cells = []; for (let i = lo; i <= hi; i++) cells.push(tape.get(i) ?? '_');
    const left = cells.slice(0, h - lo).reverse().join('').replace(/_+$/, ''), right = cells.slice(h - lo).join('').replace(/_+$/, '');
    rows.push({ t, q, h, lo, cells: cells.join(''), c, same: c.Q[c.q] === q && digitString(c.L, c.D) === left && digitString(c.R, c.D) === right });
    if (q === 'acc' || t >= max) break;
    const a = tape.get(h) ?? '_', r = M.rules.find((x) => x[0] === q && x[1] === a); if (!r) break;
    tape.set(h, r[2]); q = r[4]; h += r[3] === 'R' ? 1 : r[3] === 'L' ? -1 : 0; c = nextNumbers(M, c);
  }
  return { rows, halted: q === 'acc' };
}

/* ── 8.5: Kleene's T as a checker ── */
export const tableOf = (M) => build(M.rules, M.start);
/** The history of a run as rows of one width, one blank kept on each side. Stopped at `max` steps if the machine goes on. */
export function historyOf(M, n, max = 14) {
  const r = together(M, n, max).rows, lo = Math.min(...r.map((x) => Math.min(x.lo, x.h))) - 1, hi = Math.max(...r.map((x) => Math.max(x.lo + x.cells.length - 1, x.h))) + 1;
  return r.map((x) => ({ q: x.q, h: x.h - lo, cells: x.cells.padStart(x.cells.length + x.lo - lo, '_').padEnd(hi - lo + 1, '_'), lo }));
}
/** The three tests of T, each over a finite table: right start, every cell follows from the three above it, last row halts. */
export function checkT(M, n, rows) {
  const m = tableOf(M), first = rows[0], off = -first.lo, startOk = [...first.cells].every((a, j) => a === (j >= off && j < off + n ? '1' : '_')) && first.q === M.start && first.h === off;
  const bad = []; for (let i = 0; i + 1 < rows.length; i++) for (const j of faults(m, rows[i], rows[i + 1])) bad.push([i + 1, j]);
  const halts = rows.at(-1).q === 'acc'; return { startOk, bad, halts, ok: startOk && !bad.length && halts, u: [...rows.at(-1).cells].filter((a) => a === '1').length };
}
/** The history as one number: every cell is a digit, a symbol with or without a state; a last digit value separates the rows. */
export function numberOf(M, rows) {
  const D = digitsOf(M.rules), Q = [...new Set(M.rules.map((r) => r[0])), 'acc'], base = D.length * (Q.length + 1) + 1, B = BigInt(base); let x = 1n;
  for (const r of rows) { [...r.cells].forEach((a, j) => { x = x * B + BigInt(D.indexOf(a) + D.length * (r.h === j ? Q.indexOf(r.q) + 1 : 0)); }); x = x * B + B - 1n; }
  return { s: x, base, digits: x.toString().length };
}

/* ── 8.4: searches ── */
const sigma = (n) => { let s = 0; for (let d = 1; d * d <= n; d++) if (n % d === 0) s += d + (d * d === n ? 0 : n / d); return s; };
// Each inner function gives a number, or null for "no value". `never(x)`: a proof that no zero is ever reached, or null.
export const SEARCHES = {
  root: { f: (x, y) => Math.abs(x - y * y), max: 30, at: 9 },
  third: { f: (x, y) => Math.max(0, x + 1 - 3 * (y + 1)), max: 30, at: 11 },
  exact: { f: (x, y) => (x % (y + 1) ? null : Math.max(0, x / (y + 1) - 1)), max: 30, at: 6 },
  perfect: { f: (x, y) => Math.abs(sigma(2 * (x + y) + 1) - 2 * (2 * (x + y) + 1)), max: 30, at: 0 },
};
/**
 * The search as a list of tests, at most `limit`. A test asks for one value f(x, y). For the exact quotient that value is itself
 * the result of a search, for the z with (y + 1)·z = x, and there each z tried is one test.
 */
export function trail(which, x, limit) {
  const out = []; if (which !== 'exact') { for (let y = 0; out.length < limit; y++) { const w = SEARCHES[which].f(x, y); out.push({ y, got: w }); if (w === 0) break; } return out; }
  for (let y = 0; ; y++) for (let z = 0; ; z++) { if (out.length >= limit) return out; const hit = (y + 1) * z === x, w = hit ? Math.max(0, z - 1) : null; out.push({ y, z, got: w }); if (w === 0) return out; if (hit) break; }
}
/** What is known after k tests: found (with the value), never (a proof is at hand), or open. */
export function verdict(which, x, k) {
  const T = trail(which, x, k), last = T.at(-1); if (last?.got === 0) return { end: 'found', y: last.y, T };
  if (which === 'root' && last && last.y ** 2 > x) return { end: 'never', T }; // later squares are larger still
  if (which === 'exact' && last && last.got === null && (last.y + 1) * last.z > x) return { end: 'never', T }; // larger z overshoot more
  return { end: 'open', T };
}
/**
 * Two ways to search when a value may take long or never come. delay(y) = units of work before f(y) is known, Infinity for never; f(y) its value.
 * 'order' finishes y before y + 1. 'turns' gives in round r one unit each to y = 0 … r − 1 and stops at the first zero that shows up.
 */
export function schedule(delay, f, way, limit) {
  const work = [], done = new Map(), cells = [];
  const unit = (y) => { work[y] = (work[y] ?? 0) + 1; const k = work[y]; if (k === delay(y)) done.set(y, f(y)); cells.push({ y, k, got: k === delay(y) ? f(y) : null }); return cells.length >= limit ? 'open' : k === delay(y) && f(y) === 0 ? 'found' : null; };
  if (way === 'order') for (let y = 0; ; y++) { while (!done.has(y)) { const e = unit(y); if (e) return { cells, end: e, y }; } }
  for (let r = 1; ; r++) for (let y = 0; y < r; y++) if (!done.has(y)) { const e = unit(y); if (e) return { cells, end: e, y }; }
}

/* ── 8.6: terms ── */
// Terms as numbers: variables count the binders between them and their own. x on a binder is only the letter used to print it.
export function nameless(t, env = []) { if (t.t === 'v') { const i = env.lastIndexOf(t.x); if (i < 0) throw new Error(`free variable ${t.x}`); return { t: 'v', i: env.length - 1 - i, m: env.length - i }; } if (t.t === 'l') { const b = nameless(t.b, [...env, t.x]); return lam(b, t.x); } return app(nameless(t.f, env), nameless(t.a, env)); }
const lam = (b, x) => ({ t: 'l', x, b, m: Math.max(0, b.m - 1), n: (b.n ?? 1) + 1 }), app = (f, a) => ({ t: 'a', f, a, m: Math.max(f.m, a.m), n: (f.n ?? 1) + (a.n ?? 1) + 1 }); // m: 0 for closed terms, n: size
const lift = (t, by, c = 0) => (t.m <= c ? t : t.t === 'v' ? { t: 'v', i: t.i + by, m: t.m + by } : t.t === 'l' ? lam(lift(t.b, by, c + 1), t.x) : app(lift(t.f, by, c), lift(t.a, by, c)));
const put = (t, s, c = 0) => (t.m <= c ? t : t.t === 'v' ? (t.i === c ? lift(s, c) : { t: 'v', i: t.i - 1, m: t.m - 1 }) : t.t === 'l' ? lam(put(t.b, s, c + 1), t.x) : app(put(t.f, s, c), put(t.a, s, c)));
export const sizeOf = (t) => t.n ?? 1;
/** One β-step, or null in normal form. Normal order takes the leftmost outermost redex, applicative order the leftmost innermost. */
export function beta(t, order = 'normal') {
  if (t.t === 'v') return null;
  if (t.t === 'l') { const b = beta(t.b, order); return b && lam(b, t.x); }
  if (order === 'normal' && t.f.t === 'l') return put(t.f.b, t.a);
  const f = beta(t.f, order); if (f) return app(f, t.a);
  const a = beta(t.a, order); if (a) return app(t.f, a);
  return t.f.t === 'l' ? put(t.f.b, t.a) : null;
}
/** Reduces a named term; sizes after every step. status: 'normal' or 'open' (limit of steps or of size reached). */
export function reduce(named, { order = 'normal', max = 3000, big = 4000, budget = Infinity } = {}) { let t = nameless(named), n = 0, spent = 0; const sizes = [sizeOf(t)]; for (;;) { spent += sizes[n]; if (n >= max || sizes[n] > big || spent > budget) return { status: 'open', n, t, sizes }; const u = beta(t, order); if (!u) return { status: 'normal', n, t, sizes }; t = u; n++; sizes.push(sizeOf(t)); } }
/** The place where `beta` acts next, as letters from the root (f function part, a argument, b body), or null in normal form. */
export function redexAt(t, order = 'normal') {
  if (t.t === 'v') return null;
  if (t.t === 'l') { const b = redexAt(t.b, order); return b === null ? null : `b${b}`; }
  if (order === 'normal' && t.f.t === 'l') return '';
  const f = redexAt(t.f, order); if (f !== null) return `f${f}`;
  const a = redexAt(t.a, order); if (a !== null) return `a${a}`;
  return t.f.t === 'l' ? '' : null;
}
const codes = new WeakMap();
/** The shape of a term without its letters; equal codes mean equal terms up to renaming. */
export function codeOf(t) { if (t.t === 'v') return `${t.i},`; let c = codes.get(t); if (!c) { c = t.t === 'l' ? `λ${codeOf(t.b)}` : `(${codeOf(t.f)}${codeOf(t.a)})`; codes.set(t, c); } return c; }
/**
 * The term in words, as a list of { s, role }. Numerals and named terms are written by name, except where the next step (at `spot`)
 * happens inside them. With `made`, spot is where a step has just happened and its outcome gets the role 'new'. Else role: 'fun' for the λ-term that takes its argument next, 'arg' for that argument.
 */
export function wordsOf(t, spot = null, made = false) {
  const out = [], open = (p) => spot !== null && spot.startsWith(p) && !(made && p === spot), go = (u, path, used, role, where) => {
    if (made && path === spot) role = 'new'; const inside = open(path), say = (s) => out.push({ s, role });
    if (!inside && u.t !== 'v' && u.m === 0) { const k = numeral(u), name = k ?? SHORT.get(codeOf(u)); if (name !== undefined) { say(String(name)); return; } }
    if (u.t === 'v') { say(used[used.length - 1 - u.i]); return; }
    const wrap = u.t === 'l' ? where !== 'top' : where === 'arg'; if (wrap) say('(');
    if (u.t === 'l') {
      const names = [...used]; let b = u, p = path, first = true;
      do { let x = b.x; while (names.includes(x)) x += '′'; names.push(x); say(`${first ? 'λ' : ' '}${x}`); first = false; b = b.b; p += 'b'; } while (b.t === 'l' && !(made && p === spot) && !(b.m === 0 && !open(p) && (numeral(b) !== null || SHORT.has(codeOf(b)))));
      say('. '); go(b, p, names, role, 'top');
    } else { const here = spot === path && !made; go(u.f, `${path}f`, used, here ? 'fun' : role, 'fun'); say(' '); go(u.a, `${path}a`, used, here ? 'arg' : role, 'arg'); }
    if (wrap) say(')');
  };
  go(t, '', [], null, 'top'); return out;
}
/** The number a nameless normal form stands for, or null. */
export function numeral(t) { if (t.t !== 'l' || t.b.t !== 'l') return null; let b = t.b.b, n = 0; while (b.t === 'a' && b.f.t === 'v' && b.f.i === 1) { n++; b = b.a; } return b.t === 'v' && b.i === 0 ? n : null; }
export const apply = (f, ...n) => n.reduce((t, k) => A(t, church(k)), f);
export { alphaKey, L, V, A };

/* ── 8.11: one product, five models ── */
export const COUNTER = [['jz', 'a', 9], ['dec', 'a'], ['jz', 'b', 6], ['dec', 'b'], ['inc', 'p'], ['inc2', 'w', 2], ['jz', 'w', 0], ['dec', 'w'], ['inc2', 'b', 6], ['halt']];
/** Counter machine for a·b. Every carried-out line is one step: test for zero and jump, subtract 1, add 1, add 1 and jump. */
export function runCounter(a, b) { const c = { a, b, p: 0, w: 0 }, rows = [{ ...c, pc: 0 }]; let pc = 0; while (COUNTER[pc][0] !== 'halt') { const [op, r, to] = COUNTER[pc]; if (op === 'jz') pc = c[r] === 0 ? to : pc + 1; else if (op === 'dec') { c[r]--; pc++; } else if (op === 'inc') { c[r]++; pc++; } else { c[r]++; pc = to; } rows.push({ ...c, pc }); } return { rows, n: rows.length - 1, value: c.p }; }
/** The Turing machine for unary products of lesson 7.4. */
export function runProduct(a, b, max = 2e4) {
  const m = taskMachine.mul, cells = [...`${'1'.repeat(a)}×${'1'.repeat(b)}=`], off = 1, W = cells.length + a * b + 3, tape = Array.from({ length: W }, (_, i) => cells[i - off] ?? '_'); let q = m.start, h = off; const rows = [{ q, h, cells: tape.join('') }];
  while (q !== 'acc' && rows.length < max) { const r = m.rules.get(`${q} ${tape[h]}`); tape[h] = r[1]; q = r[0]; h += r[2] === 'R' ? 1 : r[2] === 'L' ? -1 : 0; rows.push({ q, h, cells: tape.join('') }); }
  return { m, rows, n: rows.length - 1, value: [...tape.join('')].filter((x) => x === '1').length };
}
/** The automaton made from that machine: a cell is a symbol, or a symbol with a state; all cells change at once by the local rule. */
export function runCells(a, b, max = 2e4) {
  const { m, rows } = runProduct(a, b, 1); let row = Array.from(rows[0].cells, (x, j) => ({ a: x, q: j === rows[0].h ? rows[0].q : null })); const out = [row], edge = { a: '_', q: null };
  while (out.length < max) { const next = row.map((c, j) => local(m, row[j - 1] ?? edge, c, row[j + 1] ?? edge)); if (next.some((x) => !x)) break; row = next; out.push(row); }
  return { rows: out, n: out.length - 1, value: row.filter((c) => c.a === '1').length };
}
/** The recursive definition of the product, one line for each use of an equation of + or ·. */
export function runEquations(a, b) {
  const lines = []; let acc = 0; lines.push({ level: 0, y: 0, v: 0, text: `${a}·0 = 0` });
  for (let i = 0; i < b; i++) { let s = a; lines.push({ level: 1, y: i, v: s, text: `${a}+0 = ${a}` }); for (let j = 0; j < acc; j++) { s++; lines.push({ level: 1, y: i, v: s, text: `${a}+${j + 1} = ${s}` }); } acc = s; lines.push({ level: 0, y: i + 1, v: acc, text: `${a}·${i + 1} = ${acc}` }); }
  return { lines, n: lines.length, value: acc };
}
export function runTerm(a, b) { const r = reduce(apply(DEFS.Times, a, b)); return { ...r, value: numeral(r.t) }; }
export const FIVE = { tm: runProduct, counter: runCounter, equations: runEquations, term: runTerm, cells: runCells };

/* ── 8.6: the terms on offer ── */
const names = { ...DEFS }; const def = (n, text) => (names[n] = term(text, names)); // lower-case names cannot be defined, so all start with a capital
def('Pre', 'λn f x. n (λg h. h (g f)) (λu. x) (λu. u)'); def('Minus', 'λm n. n Pre m');
def('Rec', 'λg h n. Snd (n (λp. Pair (Succ (Fst p)) (h (Fst p) (Snd p))) (Pair 0 g))');
export const NAMES = names;
const SHORT = new Map(['Succ', 'Plus', 'Times', 'Pow', 'Pre', 'Minus', 'IsZero', 'If', 'Pair', 'Fst', 'Snd', 'Rec', 'Y', 'Omega', 'True'].map((n) => [codeOf(nameless(names[n])), n === 'Omega' ? 'Ω' : n]));
export const TARGETS = {
  twice: { name: '2n', f: (n) => 2 * n, terms: ['λn. Plus n n', 'λn. n Succ n', 'λn. Times n n', 'λn. Minus (Plus n n) (Minus n 5)'] },
  square: { name: 'n²', f: (n) => n * n, terms: ['λn. Times n n', 'λn f. n (n f)', 'λn. Pow n 2', 'λn. Pow 2 n'] },
  pred: { name: 'n ∸ 1', f: (n) => Math.max(0, n - 1), terms: ['λn f x. n (λg h. h (g f)) (λu. x) (λu. u)', 'λn. Minus n 1', 'λn. Rec 0 (λi a. i) n', 'λn. n (λa. a) 0'] },
};
/** F on the numerals 0 … N: result (null if it is no numeral or the limit is reached), steps in normal order, and whether it fits. */
export function tryTerm(F, f, N) { let left = 350000; return Array.from({ length: N + 1 }, (_, n) => { const r = reduce(apply(F, n), { max: 4000, big: 6000, budget: Math.max(left, 4000) }); left -= r.sizes.reduce((a, b) => a + b, 0); const got = r.status === 'normal' ? numeral(r.t) : null; return { n, want: f(n), got, steps: r.n, open: r.status !== 'normal', ok: got === f(n) }; }); }
/** Recursion by pairs: g is the start value and h(i, a) the rule, as terms. */
export const RECURSIONS = {
  pred: { name: 'n ∸ 1', max: 6, g: '0', h: 'λi a. i', says: 'h(i, a) = i', f: (i) => i },
  sum: { name: '1 + 2 + … + n', max: 6, g: '0', h: 'λi a. Plus (Succ i) a', says: 'h(i, a) = i + 1 + a', f: (i, a) => i + 1 + a },
  power: { name: '2ⁿ', max: 6, g: '1', h: 'λi a. Plus a a', says: 'h(i, a) = a + a', f: (i, a) => 2 * a },
  factorial: { name: 'n!', max: 4, g: '1', h: 'λi a. Times (Succ i) a', says: 'h(i, a) = (i + 1) · a', f: (i, a) => (i + 1) * a },
};
/** The pairs after 0 … n rounds, each read off a reduction of its own, and the steps the whole term needs for 0 … n. */
export function ladder(which, n) {
  const { g, h } = RECURSIONS[which], pair = (k, side) => numeral(reduce(term(`${side} (${k} (λp. Pair (Succ (Fst p)) ((${h}) (Fst p) (Snd p))) (Pair 0 ${g}))`, names), { max: 9000, big: 9000 }).t), F = term(`Rec ${g} (${h})`, names);
  return Array.from({ length: n + 1 }, (_, k) => { const r = reduce(apply(F, k), { max: 9000, big: 9000 }); return { k, i: pair(k, 'Fst'), a: pair(k, 'Snd'), value: numeral(r.t), steps: r.n }; });
}
export const WATCH = { pred: { name: 'n ∸ 1', F: names.Pre }, square: { name: 'n²', F: term('λn. Times n n', names) }, half: { name: 'least y with |n − 2y| = 0', F: term('λn. Y (λs y. If (IsZero (Plus (Minus n (Plus y y)) (Minus (Plus y y) n))) y (s (Succ y))) 0', names) }, forget: { name: '3, whatever n is, with a useless Ω', F: term('λn. (λx. 3) Omega', names) } };
/** All terms of a reduction, for the player. */
export const film = (which, n, order, max) => filmOf(apply(WATCH[which].F, n), order, max);
export function filmOf(named, order, max) { let t = nameless(named); const terms = [t]; let status = 'open'; while (terms.length <= max) { const u = beta(t, order); if (!u) { status = 'normal'; break; } terms.push(t = u); } return { terms, status, value: status === 'normal' ? numeral(t) : null }; }
