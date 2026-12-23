// TOC 7.9–7.12: models. A generic multi-tape Turing machine, a universal machine with a fixed table that interprets coded
// tables, the small machine U(9,3), a register machine compiled to a real five-tape machine, machines between walls,
// grammar search, and finite tests of the borders in the Chomsky hierarchy. No numbers here are drawn by formula.
import { machineById, parseTM, runTM } from '../cplx/ch01.shared.js';

export const B = '_'; // blank, everywhere
/* ── a generic multi-tape machine ── */
/**
 * Table: text lines 'state | r1 r2 … | w1 w2 … | m1 m2 … | next', one entry per tape. In a read field: a symbol, a set such as [01],
 * or * for anything. In a write field: a symbol, = (leave it), or @k (copy what tape k, from 1, shows). Moves L R S. First match wins.
 * The table is finite; every pattern stands for finitely many ordinary transitions.
 */
export function table(text, tapes) {
  const T = {}; let rules = 0;
  for (const line of text.trim().split('\n')) {
    const t = line.split('|').map((x) => x.trim()); if (t.length < 5) continue; const [q, r, w, m, next] = t, R = r.split(/\s+/), W = w.split(/\s+/), D = m.split(/\s+/);
    if (R.length !== tapes || W.length !== tapes || D.length !== tapes) throw new Error(`bad line: ${line}`);
    (T[q] ??= []).push({ read: R.map((x) => (x === '*' ? null : x[0] === '[' && x.length > 1 ? x.slice(1, -1) : x)), write: W, move: D.map((d) => (d === 'R' ? 1 : d === 'L' ? -1 : 0)), next }); rules++;
  }
  return { T, tapes, rules, states: Object.keys(T) };
}
/** A configuration. Cells live in arrays with an offset so that tapes can grow to both sides. */
export function start(tb, inputs, q0) { return { q: q0, h: Array(tb.tapes).fill(0), tape: Array.from({ length: tb.tapes }, (_, k) => [...(inputs[k] ?? '')]), off: Array(tb.tapes).fill(0), n: 0 }; }
export const cell = (c, k, i) => c.tape[k][i + c.off[k]] ?? B;
export function step(tb, c) {
  const rows = tb.T[c.q]; if (!rows) return false; const K = tb.tapes, a = []; for (let k = 0; k < K; k++) a.push(c.tape[k][c.h[k] + c.off[k]] ?? B);
  let r = null; search: for (const x of rows) { for (let k = 0; k < K; k++) if (x.read[k] !== null && !x.read[k].includes(a[k])) continue search; r = x; break; }
  if (!r) return false;
  for (let k = 0; k < K; k++) { const w = r.write[k]; if (w !== '=') { const s = w[0] === '@' ? a[w[1] - 1] : w; if (s !== a[k]) { let i = c.h[k] + c.off[k]; while (i < 0) { c.tape[k].unshift(B); c.off[k]++; i++; } while (i > c.tape[k].length) c.tape[k].push(B); c.tape[k][i] = s; } } c.h[k] += r.move[k]; }
  c.q = r.next; c.n++; return true;
}
export const copyOf = (c) => ({ q: c.q, h: [...c.h], tape: c.tape.map((t) => [...t]), off: [...c.off], n: c.n });
export function strip(c, k) { let a = 0, b = c.tape[k].length; while (a < b && c.tape[k][a] === B) a++; while (b > a && c.tape[k][b - 1] === B) b--; return c.tape[k].slice(a, b).join(''); }

/* ── 7.9: a universal machine with three tapes and one fixed table ── */
/**
 * Tape 1 holds the input:  % code of the blank # ; p . a > q . b . D ; … ; $ : w1 : w2 …   All states of M have codes of one length, all
 * symbols too. The first rule belongs to the start state. The accept state is coded 11…1 and has no rule.
 * Tape 2 holds the tape of M, one block ":code" per cell. Tape 3 holds # and the code of the state of M.
 */
export const U_PHASES = { set: 'set up', find: 'find the rule', load: 'copy state and symbol', move: 'move the head', home: 'go back', end: 'no rule found' };
export const U_STATES = {
  s1: ['set', 'run to the first rule'], s2: ['set', 'copy the start state to tape 3'], s3: ['set', 'run to the end of the table'], s4: ['set', 'copy the input to tape 2'], s5: ['set', 'bring the heads back'],
  p: ['find', 'compare the state, digit by digit'], a: ['find', 'compare the symbol, digit by digit'], skip: ['find', 'they differ: go to the next rule'],
  back: ['load', 'rule found: bring heads 2 and 3 back'], q: ['load', 'copy the new state to tape 3'], b: ['load', 'copy the new symbol to tape 2'],
  d: ['move', 'read the direction'], here: ['move', 'back to the start of this block'], l1: ['move', 'go to the start of this block'], l2: ['move', 'go to the block on the left'],
  n1: ['move', 'new cell on the right: fetch the blank’s code'], n2: ['move', 'write the blank’s code'], n3: ['move', 'new cell on the left: fetch the blank’s code'], n4: ['move', 'write the blank’s code'],
  home: ['home', 'back to the first rule'], e: ['end', 'is the state 11…1?'],
};
export const U = table(`
s1 | %      * * | = = = | R S S | s1
s1 | [01#]  * * | = = = | R S S | s1
s1 | ;      * * | = = # | R S R | s2
s2 | [01]   * * | = = @1 | R S R | s2
s2 | *      * * | = = = | R S S | s3
s3 | $      * * | = = = | R S S | s4
s3 | *      * * | = = = | R S S | s3
s4 | [01:]  * * | = @1 = | R R S | s4
s4 | _      * * | = = = | L L L | s5
s5 | #      _ # | = = = | R R R | s6
s5 | #      _ * | = = = | S S L | s5
s5 | #      * # | = = = | S L S | s5
s5 | #      * * | = = = | S L L | s5
s5 | *      _ # | = = = | L S S | s5
s5 | *      _ * | = = = | L S L | s5
s5 | *      * # | = = = | L L S | s5
s5 | *      * * | = = = | L L L | s5
s6 | *      : * | = = = | R S S | p
s6 | *      _ * | = : = | L R S | n1
p  | 0      * 0 | = = = | R S R | p
p  | 1      * 1 | = = = | R S R | p
p  | .      * * | = = = | R R S | a
p  | $      * * | = = = | S S S | e
p  | *      * * | = = = | R S L | skip
a  | 0      0 * | = = = | R R S | a
a  | 1      1 * | = = = | R R S | a
a  | >      * * | = = = | R L L | back
a  | *      * * | = = = | R L L | skip
skip | ;    : # | = = = | R S R | p
skip | ;    : * | = = = | S S L | skip
skip | ;    * # | = = = | S L S | skip
skip | ;    * * | = = = | S L L | skip
skip | *    : # | = = = | R S S | skip
skip | *    : * | = = = | R S L | skip
skip | *    * # | = = = | R L S | skip
skip | *    * * | = = = | R L L | skip
back | *    : # | = = = | S S R | q
back | *    : * | = = = | S S L | back
back | *    * # | = = = | S L S | back
back | *    * * | = = = | S L L | back
q  | .      * * | = = = | R R S | b
q  | [01]   * * | = = @1 | R S R | q
b  | .      * * | = = = | R S S | d
b  | [01]   * * | = @1 = | R R S | b
d  | R      : * | = = = | L S L | home
d  | R      _ * | = : = | L R L | n1
d  | S      * * | = = = | L L L | here
d  | L      * * | = = = | L L L | l1
here | *    : * | = = = | L S S | home
here | *    * * | = = = | L L S | here
l1 | *      : * | = = = | L L S | l2
l1 | *      * * | = = = | L L S | l1
l2 | *      : * | = = = | L S S | home
l2 | *      _ * | = = = | L S S | n3
l2 | *      * * | = = = | L L S | l2
n1 | #      * * | = = = | L S S | n2
n1 | *      * * | = = = | L S S | n1
n2 | [01]   * * | = @1 = | L R S | n2
n2 | %      * * | = = = | R L S | here2
n3 | #      * * | = = = | L S S | n4
n3 | *      * * | = = = | L S S | n3
n4 | [01]   * * | = @1 = | L L S | n4
n4 | %      * * | = : = | R S S | up
here2 | *   : * | = = = | R S S | up
here2 | *   * * | = = = | R L S | here2
up | ;      * # | = = = | R S R | p
up | #      * # | = = = | R S S | up
up | [01]   * # | = = = | R S S | up
up | ;      * * | = = = | S S L | up
up | *      * * | = = = | R S L | up
home | #    * # | = = = | R S S | up
home | #    * * | = = = | S S L | home
home | *    * # | = = = | L S S | home
home | *    * * | = = = | L S L | home
e  | *      * 1 | = = = | S S R | e
e  | *      * _ | = = = | S S S | ACC
e  | *      * * | = = = | S S S | REJ
`, 3);
Object.assign(U_STATES, { s6: ['set', 'step onto the first rule'], here2: ['move', 'to the start of the new block'], up: ['home', 'forward to the first rule'] });
/** The input ⟨M, w⟩ of U. rules: [[state, read, write, move, next]…], the first one from the start state. */
export function encode(rules, w, o = {}) {
  const st = [], sy = [B]; for (const [p, a, b, , q] of rules) { for (const x of [p, q]) if (x !== 'acc' && !st.includes(x)) st.push(x); for (const x of [a, b]) if (!sy.includes(x)) sy.push(x); } for (const x of w) if (!sy.includes(x)) sy.push(x);
  const s = Math.max(1, Math.ceil(Math.log2(st.length + 1))), k = Math.max(1, Math.ceil(Math.log2(sy.length))), code = (i, n) => i.toString(2).padStart(n, '0');
  const S = new Map(st.map((x, i) => [x, code(i, s)])); S.set('acc', '1'.repeat(s)); const G = new Map(sy.map((x, i) => [x, code(i, k)])), rows = rules.map(([p, a, b, d, q]) => `${S.get(p)}.${G.get(a)}>${S.get(q)}.${G.get(b)}.${d};`);
  const head = `%${G.get(B)}#;`, desc = head + rows.join('') + '$';
  return { S, G, s, k, rows, head, desc, text: desc + [...w].map((x) => ':' + G.get(x)).join(''), st, sy, deS: new Map([...S].map(([a, b]) => [b, a])), deG: new Map([...G].map(([a, b]) => [b, a])), ...o };
}
/** Run M itself, one tape open to both sides. Conventions: a step is one use of a rule; accept is a state; no rule = reject. */
export function runM(rules, w, max = 1e5) {
  const T = new Map(rules.map(([p, a, b, d, q]) => [p + ' ' + a, [b, d === 'R' ? 1 : d === 'L' ? -1 : 0, q]])), tape = new Map([...w].map((x, i) => [i, x])); let q = rules[0][0], h = 0, n = 0; const hist = [{ q, h }], seen = new Set(); let repeat = null;
  const key = () => { const ks = [...tape].filter(([, x]) => x !== B).sort((x, y) => x[0] - y[0]); return `${q}|${ks.map(([i, x]) => `${i - h}${x}`).join(',')}`; }; // position relative to the head: a shifted repeat also proves that M never stops
  while (n < max) { if (repeat === null) { const z = key(); if (seen.has(z)) repeat = n; seen.add(z); } const r = T.get(q + ' ' + (tape.get(h) ?? B)); if (!r) return { status: q === 'acc' ? 'acc' : 'rej', n, tape, q, h, hist, repeat: null }; tape.set(h, r[0]); h += r[1]; q = r[2]; n++; hist.push({ q, h }); }
  return { status: 'on', n, tape, q, h, hist, repeat };
}
/** Run U on ⟨M, w⟩. marks[i] = the step of U at which it starts to look for rule i + 1 of the run. */
export function runU(enc, max = 2e5, stopAfter = Infinity) {
  const c = start(U, [enc.text], 's1'), marks = [], used = []; let rule = -1, found = -1;
  while (c.n < max && c.q !== 'ACC' && c.q !== 'REJ') {
    const was = c.q; if (!step(U, c)) throw new Error(`U has no rule in ${c.q}`);
    if (c.q === 'p' && (was === 's6' || was === 'up')) { if (marks.length > stopAfter) break; marks.push(c.n); }
  }
  return { status: c.q === 'ACC' ? 'acc' : c.q === 'REJ' ? 'rej' : 'on', n: c.n, marks, c };
}
/** Read M's tape, state and head back from the tapes of U: [state code, blocks, index of the scanned block]. */
export function decode(enc, c) {
  const t2 = strip(c, 1), first = c.tape[1].findIndex((x) => x !== B), blocks = t2.split(':').slice(1).map((x) => enc.deG.get(x) ?? '?'); let i = -1; for (let j = first; j <= c.h[1] + c.off[1]; j++) if (c.tape[1][j] === ':') i++;
  return { q: enc.deS.get(strip(c, 2).slice(1)) ?? '?', blocks, at: Math.max(0, i) };
}
const from = (t) => t.trim().split('\n').map((l) => l.trim().split(/\s+/));
export const EXAMPLES = {
  eq: { name: '0ⁿ1ⁿ', w: '0011', rules: from(`q0 0 X R q1
q0 Y Y R q3
q0 _ _ S acc
q1 0 0 R q1
q1 Y Y R q1
q1 1 Y L q2
q2 0 0 L q2
q2 Y Y L q2
q2 X X R q0
q3 Y Y R q3
q3 _ _ S acc`) },
  inc: { name: 'add one', w: '1011', rules: from(`r 0 0 R r
r 1 1 R r
r _ _ L c
c 1 0 L c
c 0 1 S acc
c _ 1 S acc`) },
  even: { name: 'even number of 1s', w: '1101', rules: from(`E 0 0 R E
E 1 1 R O
E _ _ S acc
O 0 0 R O
O 1 1 R E`) },
  bounce: { name: 'to and fro', w: '01', rules: from(`b 0 0 R b
b 1 1 R b
b _ _ L c
c 0 0 L c
c 1 1 L c
c _ _ R b`) },
};
/** Rules that M can never use, put in front of the useful ones but after the first (which names the start state). They only make the description longer. */
export const padded = (rules, k) => [rules[0], ...Array.from({ length: k }, (_, i) => [`u${i >> 2}`, ['0', '1', 'X', 'Y'][i % 4], '0', 'R', `u${i >> 2}`]), ...rules.slice(1)];

/** What U pays per step of M, counted from the end of the set-up: [average, cheapest, dearest], and the length of the description. */
export function price(n, k) { const e = encode(padded(EXAMPLES.eq.rules, k), '0'.repeat(n) + '1'.repeat(n)), u = runU(e, 1e7), g = u.marks.slice(1).map((x, i) => x - u.marks[i]); return { len: e.desc.length, steps: g.length, total: u.marks.at(-1) - u.marks[0], g }; }

/* ── 7.9: the small universal machine U(9,3) of Neary and Woods, blank c, d for δ ── */
export const U93 = (() => { const T = {}, rows = { c: 'bRu1 cLu3 cLu3 bLu9 cRu6 bLu4 dLu4 cRu7 bLu5', b: 'cLu2 cLu2 bLu4 bLu4 -- bRu6 bRu7 cRu9 cRu8', d: 'dRu3 dLu2 dRu1 dLu4 dLu8 dRu6 dRu7 dRu8 cRu1' }; for (const [a, r] of Object.entries(rows)) r.split(' ').forEach((x, i) => { if (x !== '--') T[`${i + 1}${a}`] = [x[0], x[1] === 'R' ? 1 : -1, +x[3]]; }); return T; })();
const dataword = (q, w) => w.map(([t, i]) => (t === 'a' ? 'b'.repeat(4 * i - 1) + 'd' : 'b'.repeat(4 * i * q))).join('');
/** Bi-tag system: q symbols a, h states e, P[j][i] = [list of symbols, next state] for the pair e_j a_i; numbers from 1. */
export function program93({ q, h, P }) {
  const c = (n) => 'c'.repeat(n), one = (j, i) => { const [A, m] = P[j][i]; return A.length === 1 ? `dccdd${c(8 * m * q + 2)}d${c(8 * A[0])}` : `dd${c(8 * m * q + 2)}d${c(8 * A[1])}d${c(8 * A[0])}`; }, V = 'dcc';
  const pairs = []; for (let j = h - 1; j; j--) for (let i = q; i; i--) pairs.push(one(j, i)); let p = 'bccbc' + pairs.join(V); for (let i = q; i; i--) p += V + V + 'ddccd' + c(8 * i); return p + V + V + V;
}
export function bitag({ h, P }, w, max = 60) { const H = [w]; while (H.length < max && w[0] && !(w[0][0] === 'e' && w[0][1] === h)) { if (w[0][0] === 'a') w = [...w.slice(1), w[0]]; else { if (!w[1]) break; const [A, m] = P[w[0][1]][w[1][1]]; w = [...w.slice(2), ...A.map((x) => ['a', x]), ['e', m]]; } H.push(w); } return H; }
export const nameBitag = (w) => w.map(([t, i]) => t + '₀₁₂₃'[i - 1]).join('');
export const PAPER = { q: 2, h: 3, P: { 1: { 1: [[2], 1], 2: [[2], 3] }, 2: { 1: [[1], 1], 2: [[2], 3] } } };
/** Runs U(9,3). path: head position after every step; ends: steps at which a production is complete; ok: the tape then shows the expected dataword and the program is unharmed. */
export function run93(sys, w, max = 6e4) {
  const prog = program93(sys), p0 = prog.length, L = 700, N = p0 + 4000, cells = Array(L + N).fill('c'), put = prog + dataword(sys.q, w); for (let i = 0; i < put.length; i++) cells[L + i] = put[i];
  const H = bitag(sys, w), path = new Int32Array(max + 1), ends = [], snap = [cells.slice(L, L + N).join('').replace(/c+$/, '')]; let s = 1, h = p0, n = 0, ok = true, status = 'on', right = p0; path[0] = h;
  while (n < max) { const a = cells[L + h], r = U93[s + a]; if (!r) { status = `halt in u${s} on ${a}`; break; } const done = s === 9 && a === 'd'; cells[L + h] = r[0]; h += r[1]; s = r[2]; n++; path[n] = h; if (h > right) right = h; if (h >= N - 1 || h <= -L) { status = 'out'; break; }
    if (done) { ends.push(n); const e = H[ends.length] && dataword(sys.q, H[ends.length]); ok &&= !!e && cells.slice(L + h, L + h + e.length).join('') === e && cells.slice(L, L + p0).join('') === prog; snap.push(cells.slice(L, L + right + 1).join('').replace(/c+$/, '')); } }
  return { n, status, ok, ends, path: path.subarray(0, n + 1), H, p0, right, snap, words: H.map(nameBitag) };
}

/* ── 7.10: a register machine, two ways to charge it, and a five-tape machine that runs it ── */
export const bits = (n) => (BigInt(n) === 0n ? '' : BigInt(n).toString(2)); // zero is the empty word on the tapes
/** Logarithmic cost of a number, Cook and Reckhow 1973: ceil(log2 |n|) for |n| ≥ 2, else 1. */
export const ell = (n) => { n = BigInt(n); if (n < 0n) n = -n; return n < 2n ? 1 : (n - 1n).toString(2).length; };
/** Instructions: const i C | add i j k | sub i j k | load i j (X_i ← X[X_j]) | store i j (X[X_i] ← X_j) | jpos j line | halt. */
export const PROGRAMS = {
  double: { name: 'double m times', code: [['const', 2, 1], ['const', 3, 1], ['add', 2, 2, 2], ['sub', 1, 1, 3], ['jpos', 1, 2], ['halt']], out: 2 },
  table: { name: 'fill a table, then add it up', code: [['const', 0, 8], ['const', 2, 8], ['const', 3, 1], ['const', 4, 0], ['store', 2, 1], ['add', 2, 2, 3], ['sub', 1, 1, 3], ['jpos', 1, 4], ['sub', 2, 2, 3], ['load', 5, 2], ['add', 4, 4, 5], ['sub', 6, 2, 0], ['jpos', 6, 8], ['halt']], out: 4 },
};
const SUB = '₀₁₂₃₄₅₆₇₈₉', X = (i) => `X${[...String(i)].map((d) => SUB[d]).join('')}`;
export const say = ([op, i, j, k]) => ({ const: () => `${X(i)} ← ${j}`, add: () => `${X(i)} ← ${X(j)} + ${X(k)}`, sub: () => `${X(i)} ← ${X(j)} − ${X(k)}`, load: () => `${X(i)} ← X[${X(j)}]`, store: () => `X[${X(i)}] ← ${X(j)}`, jpos: () => `if ${X(i)} > 0 go to ${j + 1}`, halt: () => 'stop' })[op]();
/** The register machine itself. One entry per instruction carried out, with both charges. */
export function runRAM(code, n, max = 5000) {
  const R = new Map([[1n, BigInt(n)]]), get = (i) => R.get(BigInt(i)) ?? 0n, put = (i, x) => R.set(BigInt(i), x), log = []; let pc = 0, unit = 0, cost = 0;
  while (log.length < max) { const I = code[pc], [op, i, j, k] = I; if (op === 'halt') break; let c = 1, wrote = null, next = pc + 1, touch = null;
    if (op === 'const') { put(i, BigInt(j)); wrote = i; } else if (op === 'add' || op === 'sub') { c = ell(get(j)) + ell(get(k)); put(i, op === 'add' ? get(j) + get(k) : get(j) - get(k)); wrote = i; }
    else if (op === 'load') { const a = get(j); c = ell(a) + ell(get(a)); put(i, get(a)); wrote = i; touch = a; } else if (op === 'store') { const a = get(i); c = ell(a) + ell(get(j)); put(a, get(j)); wrote = a; } else { c = ell(get(i)); if (get(i) > 0n) next = j; }
    if (wrote !== null && get(wrote) < 0n) throw new Error('below zero'); unit++; cost += c; log.push({ pc, c, unit, cost, wrote, value: wrote === null ? null : get(wrote), touch }); pc = next; }
  return { log, unit, cost, R, halted: code[pc][0] === 'halt' };
}
/**
 * Compile a program to the table of ONE five-tape Turing machine. Tape 1: every value ever written, as #address:value; reading searches
 * backwards from the end, so the newest entry wins. Tape 2: the address looked for. Tapes 3, 4: operands. Tape 5: the value to write.
 */
export function compile(code) {
  const L = []; const put = (q, r, w, m, n) => L.push(`${q} | ${r} | ${w} | ${m} | ${n}`), one = (k, x, d) => Array.from({ length: 5 }, (_, i) => (i === k ? x : d)).join(' '), two = (o, d) => Array.from({ length: 5 }, (_, i) => o[i] ?? d).join(' ');
  const constant = (q, k, word, n) => { if (!word) { put(q, one(0, '*', '*'), one(0, '=', '='), one(0, 'S', 'S'), n); return; } [...word].forEach((x, i) => { const last = i === word.length - 1; put(i ? `${q}.${i}` : q, one(k, '*', '*'), one(k, x, '='), one(k, last && k ? 'S' : 'R', 'S'), last ? n : `${q}.${i + 1}`); }); };
  const lookup = (q, t, n) => { // address on tape 2 → value on tape t (0-based); tape 1 ends where it began
    put(q, two({}, '*'), two({}, '='), two({ 0: 'L' }, 'S'), `${q}s`);
    put(`${q}s`, two({ 0: '[01]' }, '*'), two({}, '='), two({ 0: 'L' }, 'S'), `${q}s`); put(`${q}s`, two({ 0: ':' }, '*'), two({}, '='), two({ 0: 'L' }, 'S'), `${q}c`); put(`${q}s`, two({}, '*'), two({}, '='), two({ 0: 'R' }, 'S'), `${q}x`);
    for (const d of '01') put(`${q}c`, two({ 0: d, 1: d }, '*'), two({}, '='), two({ 0: 'L', 1: 'L' }, 'S'), `${q}c`); put(`${q}c`, two({ 0: '#', 1: B }, '*'), two({}, '='), two({ 0: 'R', 1: 'R' }, 'S'), `${q}m`); put(`${q}c`, two({ 1: B }, '*'), two({}, '='), two({ 1: 'R' }, 'S'), `${q}w`); put(`${q}c`, two({}, '*'), two({}, '='), two({}, 'S'), `${q}w`);
    put(`${q}w`, two({ 0: '#', 1: B }, '*'), two({}, '='), two({ 0: 'L', 1: 'L' }, 'S'), `${q}s`); put(`${q}w`, two({ 0: '#' }, '*'), two({}, '='), two({ 1: 'R' }, 'S'), `${q}w`); put(`${q}w`, two({ 1: B }, '*'), two({}, '='), two({ 0: 'L' }, 'S'), `${q}w`); put(`${q}w`, two({}, '*'), two({}, '='), two({ 0: 'L', 1: 'R' }, 'S'), `${q}w`);
    put(`${q}m`, two({ 0: ':' }, '*'), two({}, '='), two({ 0: 'R' }, 'S'), `${q}v`); put(`${q}m`, two({}, '*'), two({ 1: B }, '='), two({ 0: 'R', 1: 'R' }, 'S'), `${q}m`);
    put(`${q}v`, two({ 0: '[01]' }, '*'), two({ [t]: '@1' }, '='), two({ 0: 'R', [t]: 'R' }, 'S'), `${q}v`); put(`${q}v`, two({}, '*'), two({}, '='), two({ [t]: 'L' }, 'S'), `${q}r`);
    put(`${q}r`, two({ 0: B }, '*'), two({}, '='), two({}, 'S'), n); put(`${q}r`, two({}, '*'), two({}, '='), two({ 0: 'R' }, 'S'), `${q}r`);
    put(`${q}x`, two({ 0: B, 1: B }, '*'), two({}, '='), two({}, 'S'), n); put(`${q}x`, two({ 0: B }, '*'), two({ 1: B }, '='), two({ 1: 'L' }, 'S'), `${q}x`); put(`${q}x`, two({ 1: B }, '*'), two({}, '='), two({ 0: 'R' }, 'S'), `${q}x`); put(`${q}x`, two({}, '*'), two({ 1: B }, '='), two({ 0: 'R', 1: 'L' }, 'S'), `${q}x`); };
  const flush = (q, t, n) => { put(q, two({ [t]: '[01]' }, '*'), two({ 0: `@${t + 1}`, [t]: B }, '='), two({ 0: 'R', [t]: 'R' }, 'S'), q); put(q, two({}, '*'), two({}, '='), two({}, 'S'), n); }; // copy a tape, from its first digit, to the end of tape 1
  const rewind = (q, ts, n) => { for (let m = (1 << ts.length) - 1; m >= 0; m--) { const at = {}, mv = {}; ts.forEach((t, i) => { if (m >> i & 1) at[t] = B; else mv[t] = 'L'; if (m === (1 << ts.length) - 1) mv[t] = 'R'; }); put(q, two(at, '*'), two({}, '='), two(mv, 'S'), m === (1 << ts.length) - 1 ? n : q); } };
  code.forEach(([op, i, j, k], pc) => { const q = `I${pc}`, n = `I${pc + 1}`, addr = (x) => bits(x);
    if (op === 'halt') return; if (op === 'const') constant(q, 0, `#${addr(i)}:${bits(j)}`, n);
    else if (op === 'add' || op === 'sub') { constant(q, 1, addr(j), `${q}a`); lookup(`${q}a`, 2, `${q}b`); constant(`${q}b`, 1, addr(k), `${q}d`); lookup(`${q}d`, 3, `${q}e0`);
      for (const c of [0, 1]) for (const x of [B, '0', '1']) for (const y of [B, '0', '1']) { const a = x === '1' ? 1 : 0, b = y === '1' ? 1 : 0, end = x === B && y === B, z = op === 'add' ? a + b + c : a - b - c; if (end && !c) { put(`${q}e0`, two({ 2: B, 3: B }, '*'), two({}, '='), two({ 4: 'R' }, 'S'), `${q}f`); continue; } if (end && op === 'sub') continue; put(`${q}e${c}`, two({ 2: x, 3: y }, '*'), two({ 2: B, 3: B, 4: String(((z % 2) + 2) % 2) }, '='), two({ 2: x === B ? 'S' : 'L', 3: y === B ? 'S' : 'L', 4: 'L' }, 'S'), `${q}e${op === 'add' ? (z > 1 ? 1 : 0) : z < 0 ? 1 : 0}`); }
      put(`${q}f`, two({ 4: '0' }, '*'), two({ 4: B }, '='), two({ 4: 'R' }, 'S'), `${q}f`); put(`${q}f`, two({}, '*'), two({}, '='), two({}, 'S'), `${q}g`); constant(`${q}g`, 0, `#${addr(i)}:`, `${q}h`); flush(`${q}h`, 4, n); }
    else if (op === 'load') { constant(q, 1, addr(j), `${q}a`); lookup(`${q}a`, 1, `${q}b`); lookup(`${q}b`, 4, `${q}c`); rewind(`${q}c`, [4], `${q}g`); constant(`${q}g`, 0, `#${addr(i)}:`, `${q}h`); flush(`${q}h`, 4, n); }
    else if (op === 'store') { constant(q, 1, addr(j), `${q}a`); lookup(`${q}a`, 4, `${q}b`); constant(`${q}b`, 1, addr(i), `${q}c`); lookup(`${q}c`, 1, `${q}d`); rewind(`${q}d`, [1, 4], `${q}e`); put(`${q}e`, two({}, '*'), two({ 0: '#' }, '='), two({ 0: 'R' }, 'S'), `${q}f`); flush(`${q}f`, 1, `${q}g`); put(`${q}g`, two({}, '*'), two({ 0: ':' }, '='), two({ 0: 'R' }, 'S'), `${q}h`); flush(`${q}h`, 4, n); }
    else { constant(q, 1, addr(i), `${q}a`); lookup(`${q}a`, 2, `${q}b`); put(`${q}b`, two({ 2: B }, '*'), two({}, '='), two({}, 'S'), n); put(`${q}b`, two({}, '*'), two({}, '='), two({}, 'S'), `${q}c`); put(`${q}c`, two({ 2: B }, '*'), two({}, '='), two({}, 'S'), `I${j}`); put(`${q}c`, two({}, '*'), two({ 2: B }, '='), two({ 2: 'L' }, 'S'), `${q}c`); } });
  return L.join('\n');
}

/** Run the compiled machine. marks[i] = steps used when instruction i + 1 begins; lens = length of tape 1 then. */
export function runTM5(tb, n, max = 3e6, keep = 0) {
  const c = start(tb, [bits(n) ? `#1:${bits(n)}` : ''], 'I0'); c.h[0] = c.tape[0].length; const marks = [0], lens = [c.tape[0].length], snaps = keep ? [c.tape[0].join('')] : null;
  let low = c.h[0]; const lows = []; // how far back tape 1 is read during each instruction
  while (c.n < max) { const q = c.q; if (!step(tb, c)) break; if (c.h[0] < low) low = c.h[0]; if (c.q !== q && /^I\d+$/.test(c.q)) { marks.push(c.n); lens.push(c.tape[0].length); lows.push(low); low = c.h[0]; if (keep && snaps.length < keep) snaps.push(c.tape[0].join('')); } }
  return { n: c.n, c, marks, lens, lows, snaps, halted: !tb.T[c.q] };
}
/** The newest value of register i on tape 1. */
export const readBack = (c, i) => { const s = strip(c, 0), a = `#${bits(i)}:`, at = s.lastIndexOf(a); if (at < 0) return 0n; const m = s.slice(at + a.length).match(/^[01]*/)[0]; return m ? BigInt('0b' + m) : 0n; };
export const machine5 = (code) => table(compile(code), 5);

/* ── 7.11: machines between walls ── */
/** Every table: [state, read, write, move, next]. The marks < and > are neither overwritten nor passed. */
export const WALLED = {
  abc: { name: 'aⁿbⁿcⁿ', gamma: 'abcXYZ', rules: from(`s < < R q0
q0 a X R q1
q0 Y Y R v
q0 > > S acc
q1 a a R q1
q1 Y Y R q1
q1 b Y R q2
q2 b b R q2
q2 Z Z R q2
q2 c Z L q3
q3 a a L q3
q3 b b L q3
q3 Y Y L q3
q3 Z Z L q3
q3 X X R q0
v Y Y R v
v Z Z R v
v > > S acc`) },
  count: { name: 'count in binary until full', gamma: 'a1', rules: from(`s < < R s
s a a R s
s 1 1 R s
s > > L c
c a 1 R s
c 1 a L c
c < < S acc`) },
  pace: { name: 'pace from wall to wall', gamma: 'a', rules: from(`r < < R r
r a a R r
r _ _ R r
r > > L l
l a a L l
l < < R r`) },
};
/** Run between the marks; open: without the right one. Stops at acc, at a missing rule (reject), at the first repeated configuration, or after max steps. */
export function runWalls(rules, w, o = {}) {
  const T = new Map(rules.map(([p, a, b, d, q]) => [p + a, [b, d === 'R' ? 1 : d === 'L' ? -1 : 0, q]])), t = ['<', ...w, ...(o.open ? [] : ['>'])], max = o.max ?? 1e5, rows = [], seen = new Map(); let q = rules[0][0], h = 0, n = 0, first = null, status = 'on', broke = false;
  while (true) { if (o.keep && rows.length < o.keep) rows.push({ q, h, t: t.join('') }); if (q === 'acc') { status = 'acc'; break; } if (o.check !== false) { const k = `${q}|${h}|${t.join('')}`; if (seen.has(k)) { first = seen.get(k); status = 'loop'; break; } seen.set(k, n); } if (n >= max) break;
    const r = T.get(q + (t[h] ?? B)); if (!r) { status = 'rej'; break; } if ((t[h] === '<' || t[h] === '>') && r[0] !== t[h]) broke = true; if (h < t.length) t[h] = r[0]; h += r[1]; q = r[2]; n++; if (h < 0 || (!o.open && h >= t.length)) { broke = true; break; } }
  return { status, n, first, rows, broke, distinct: seen.size };
}
/** The number of configurations in which the machine may still move: states that have a rule (the end states are not counted) × head positions × contents, as log10. */
export const log10Configs = (m, n) => { const Q = new Set(m.rules.map((r) => r[0])).size; return Math.log10(Q) + Math.log10(n + 2) + n * Math.log10(m.gamma.length); };
export const isAbc = (w) => { const n = w.length / 3; return Number.isInteger(n) && w === 'a'.repeat(n) + 'b'.repeat(n) + 'c'.repeat(n); };

const RULES = [['S', 'aSBC'], ['S', 'aBC'], ['aB', 'ab'], ['bB', 'bb'], ['bC', 'bc'], ['cC', 'cc']];
export const GRAMMARS = {
  swap: { name: 'swap in one go', rules: [...RULES, ['CB', 'BC']] },
  strict: { name: 'swap in four strict steps', rules: [...RULES, ['CB', 'CZ'], ['CZ', 'WZ'], ['WZ', 'WC'], ['WC', 'BC']] },
  wrong: { name: 'a shorter chain', rules: [...RULES, ['CB', 'HB'], ['HB', 'HC'], ['HC', 'BC']] },
};
/** Everything that can be derived from S without exceeding length N. No rule shortens, so nothing up to length N is missed. */
export function derive(rules, N) {
  const from_ = new Map([['S', null]]), Q = ['S'], words = []; for (let i = 0; i < Q.length; i++) { const w = Q[i]; if (/^[a-z]+$/.test(w)) { words.push(w); continue; } for (const [a, b] of rules) for (let k = w.indexOf(a); k >= 0; k = w.indexOf(a, k + 1)) { const x = w.slice(0, k) + b + w.slice(k + a.length); if (x.length <= N && !from_.has(x)) { from_.set(x, [w, k, a, b]); Q.push(x); } } }
  words.sort((x, y) => x.length - y.length || (x < y ? -1 : 1));
  const path = (w) => { const P = []; for (let x = w, r; x; x = r?.[0]) { r = from_.get(x); P.push({ w: x, by: r && { at: r[1], len: r[3].length, rule: `${r[2]} → ${r[3]}` } }); if (!r) break; } return P.reverse(); };
  return { words, forms: Q.length, path };
}

/* ── 7.12: languages with a known place, and finite tests at the borders ── */
export const REGIONS = [['reg', 'regular'], ['cf', 'context-free'], ['cs', 'context-sensitive'], ['dec', 'decidable'], ['re', 'recognizable'], ['out', 'outside them all']];
const evenA = (w) => w.split('a').length % 2 === 1, pal = (w) => w === [...w].reverse().join(''), nn = (w) => /^a*b*$/.test(w) && w.length === 2 * w.split('a').length - 2;
const prime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }, square = (n) => Number.isInteger(Math.sqrt(n));
export const LANGS = [
  { id: 'all', name: 'all words over a, b', at: 'reg', sigma: 'ab', has: () => true },
  { id: 'aabb', name: 'a…ab…b: any number of each', at: 'reg', sigma: 'ab', has: (w) => /^a*b*$/.test(w) },
  { id: 'even', name: 'words with an even number of a’s', at: 'reg', sigma: 'ab', has: evenA },
  { id: 'anbn', name: 'aⁿbⁿ', at: 'cf', sigma: 'ab', has: nn },
  { id: 'pal', name: 'palindromes over a, b', at: 'cf', sigma: 'ab', has: pal },
  { id: 'co', name: 'all words over a, b, c except aⁿbⁿcⁿ', at: 'cf', sigma: 'abc', has: (w) => !isAbc(w) },
  { id: 'abc', name: 'aⁿbⁿcⁿ', at: 'cs', sigma: 'abc', has: isAbc, word: (p) => 'a'.repeat(p) + 'b'.repeat(p) + 'c'.repeat(p) },
  { id: 'ww', name: 'ww: a word over a, b written twice', at: 'cs', sigma: 'ab', has: (w) => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2), word: (p) => 'a'.repeat(p) + 'b'.repeat(p) + 'a'.repeat(p) + 'b'.repeat(p) },
  { id: 'prime', name: 'aᵐ with m prime', at: 'cs', sigma: 'a', has: (w) => prime(w.length), word: (p) => { let q = p + 2; while (!prime(q)) q++; return 'a'.repeat(q); } },
  { id: 'square', name: 'aᵐ with m a square', at: 'cs', sigma: 'a', has: (w) => square(w.length), word: (p) => 'a'.repeat(p * p) },
  { id: 'diag', name: 'context-sensitive grammars that do not generate their own code', short: 'grammars that miss their own code', at: 'dec' },
  { id: 'halt', name: 'programs that stop on a blank tape', at: 're' },
  { id: 'cohalt', name: 'programs that never stop on a blank tape', at: 'out' },
];
const upTo = (sigma, N) => { let L = ['']; const o = ['']; for (let i = 0; i < N; i++) { L = L.flatMap((x) => [...sigma].map((c) => x + c)); o.push(...L); } return o; };
/** The first members and non-members, shortest first, among all words of up to N letters; at most `keep` of each. */
export function samples(L, N, keep = 24) { const yes = [], no = []; for (const w of upTo(L.sigma, N)) { const list = L.has(w) ? yes : no; if (list.length < keep) list.push(w || 'ε'); } return { yes, no, most: N }; }
/** Beginnings and endings up to length N: the different rows of the membership table. A finite automaton with k states has at most k. */
export function rowsTable(L, N) { const W = upTo(L.sigma, N), seen = new Map(); for (const u of W) { const r = W.map((z) => (L.has(u + z) ? '1' : '0')).join(''); if (!seen.has(r)) seen.set(r, u); } return { cols: W, rows: [...seen].map(([r, u]) => ({ u, r })) }; }
/** All splits w = u v x y z with |vxy| ≤ p and |vy| ≥ 1, and for each the first i for which u vⁱ x yⁱ z leaves the language (null: none found). */
export function splits(L, p) { const w = L.word(p), out = [], tries = L.sigma === 'a' ? [0, ...Array.from({ length: w.length + 1 }, (_, i) => i + 2)] : [0, 2, 3]; for (let a = 0; a <= w.length; a++) for (let e = a + 1; e <= Math.min(w.length, a + p); e++) for (let b = a; b <= e; b++) for (let c = b; c <= e; c++) { if (b - a + e - c < 1) continue; const f = (i) => w.slice(0, a) + w.slice(a, b).repeat(i) + w.slice(b, c) + w.slice(c, e).repeat(i) + w.slice(e); let i = null; for (const k of tries) if (!L.has(f(k))) { i = k; break; } out.push({ a, b, c, e, i, x: i === null ? null : f(i) }); } return { w, out }; }
/** Eight small grammars over one letter; the code of grammar number i is the word of i letters. */
export const LIST = [[['S', 'a']], [['S', 'aS'], ['S', 'a']], [['S', 'aaS'], ['S', 'aa']], [['S', 'aaS'], ['S', 'a']], [['S', 'aaaS'], ['S', 'aaa']], [['S', 'aaaaaa'], ['S', 'aa']], [['S', 'aS'], ['S', 'aaaaa']], [['S', 'aaaS'], ['S', 'a']]];
export const diagonal = () => { const rows = LIST.map((g) => { const W = new Set(derive(g, LIST.length).words.map((w) => w.length)); return LIST.map((_, j) => W.has(j + 1)); }); return { rows, D: rows.map((r, i) => !r[i]) }; };
/** Small machines on a blank tape, in the usual notation: per state, what to do on 0 and on 1; H stops. */
export const RUNNERS = [['two states', '1RB1LB_1LA1RH'], ['three states', '1RB1RH_1LB0RC_1LC1LA'], ['four states', '1RB1LB_1LA0LC_1RH1LD_1RD0RA'], ['five states', '1RB1LC_1RC1RB_1RD0LE_1LA1LD_1RH0LA'], ['walks right', '1RA1RH'], ['steps to and fro', '0RB0RB_0LA0LA']];
export function stopsAt(code, max) { const T = code.split('_').map((s) => [s.slice(0, 3), s.slice(3)]), tape = new Uint8Array(2 * max + 3); let q = 0, h = max + 1, n = 0; while (n < max) { const r = T[q][tape[h]]; tape[h] = +r[0]; h += r[1] === 'R' ? 1 : -1; n++; if (r[2] === 'H') return n; q = r.charCodeAt(2) - 65; } return null; }
export const CHAIN = [
  { name: 'aⁿbⁿcⁿ with n ≤ 3', at: 'reg', has: (i, j, k) => i === j && j === k && i <= 3, why: 'Four words. Every finite language is regular: the automaton can list them.' },
  { name: 'aⁿbⁿcⁿ', at: 'cs', has: (i, j, k) => i === j && j === k, why: 'Three equal counts: too much for one stack, easy between walls.' },
  { name: 'aⁿbⁿcᵏ, any k', at: 'cf', has: (i, j) => i === j, why: 'One pair of equal counts: a stack compares them, no finite memory can.' },
  { name: 'aⁱbʲcᵏ, any i, j, k', at: 'reg', has: () => true, why: 'Only the order of the letters matters: three states and a trap.' },
];
