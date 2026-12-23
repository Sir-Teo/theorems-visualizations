// Theory of Computation, chapter 7, lessons 7.1 to 7.4: machine tables, histories, loop certificates and test tools.
// The interpreter is the one of COMPLEXITY chapter 1: two-way tape, moves L, R and S (stay), no rule means reject, entering acc costs a step.
import { machineById, parseTM, runTM } from '../cplx/ch01.shared.js';
import { CODES, KINDS, TIMES } from './ch07.data.shared.js';
export { runTM };
export const gallery = machineById;

export const BLANK = '_';
/** A table is a list of rules [state, read, write, move, next state]. */
export const build = (rules, start) => parseTM(rules.map(([q, a, w, d, r]) => `${q} ${a} -> ${r} ${w} ${d}`).join('\n'), start);
const table = (text) => text.trim().split('\n').map((l) => l.trim().split(/\s+/));
export const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
/** Every word over 0 and 1 with at most L letters, shortest first. */
export function words(L) { const out = ['']; for (let i = 0; out[i].length < L; i++) out.push(`${out[i]}0`, `${out[i]}1`); return out; }
/** The letters of `text` that belong to the alphabet, at most `max` of them. */
export const clean = (text, max, alphabet = '01') => [...String(text)].filter((c) => alphabet.includes(c)).slice(0, max).join('');

/* ── 7.1: 0ⁿ1ⁿ ── */
export const ZIGZAG = table(`
  q0 0 X R q1
  q0 Y Y R q3
  q0 _ _ S acc
  q1 0 0 R q1
  q1 Y Y R q1
  q1 1 Y L q2
  q2 0 0 L q2
  q2 Y Y L q2
  q2 X X R q0
  q3 Y Y R q3
  q3 _ _ S acc`);
/** Membership tested without a machine. */
export const isPair = (w) => /^(0*)(1*)$/.test(w) && 2 * w.lastIndexOf('0') + 2 === w.length;
export const CHANGES = ['none', 'drop', 'flip', 'keep', 'stay'];
/** The table with rule i changed: dropped, moving the other way, not writing, or not changing state. */
export function broken(i, change) {
  const rules = ZIGZAG.map((r) => [...r]), r = rules[i];
  if (change === 'drop') rules.splice(i, 1);
  if (change === 'flip') r[3] = { L: 'R', R: 'L', S: 'S' }[r[3]];
  if (change === 'keep') r[2] = r[1];
  if (change === 'stay') r[4] = r[0];
  return rules;
}
/** True if the change leaves the table as it was, for example "do not write" on a rule that writes what it reads. */
export const idle = (i, change) => change !== 'none' && change !== 'drop' && broken(i, change)[i].every((x, k) => x === ZIGZAG[i][k]);
export const CAP = 300;
/** What the machine does on a word, and whether a decider for 0ⁿ1ⁿ may do that. */
export function judge(m, w, member = isPair, maxSteps = CAP) {
  const r = runTM(m, w, { maxSteps }), want = member(w) ? 'acc' : 'rej';
  return { w, want, got: r.status, steps: r.steps, ok: r.status === want };
}

/* ── 7.2: histories ── */
/** The strip of tape shown in lesson 7.2: cells −1 to 7. Words of up to 6 letters never leave it. */
export const STRIP = [-1, 7];
/** Rows of a history: strings of equal length with the state and the head position, counted from the first cell shown. */
export function history(m, w, [lo, hi] = STRIP, maxSteps = 2000) {
  const r = runTM(m, w, { trace: maxSteps + 1, maxSteps });
  return { status: r.status, steps: r.steps, rows: r.trace.map((s) => widen(s, Math.min(lo, s.lo), hi)) };
}
const widen = (s, lo, hi) => ({ q: s.q, h: s.h - lo, cells: s.cells.padStart(s.cells.length + s.lo - lo, BLANK).padEnd(hi - lo + 1, BLANK) });
/** A cell as the local rule sees it: its symbol, and the state if the head is there. */
export const cellAt = (row, j) => ({ a: row.cells[j] ?? BLANK, q: row.h === j ? row.q : null });
/**
 * The local rule: what three neighbouring cells say about the middle cell one step later.
 * Returns null when the middle cell is under a head that has no rule (the run ends there).
 */
export function local(m, left, mid, right) {
  const act = (c) => c.q && (m.rules.get(`${c.q} ${c.a}`) ?? null);
  if (mid.q) { const r = act(mid); return r && { a: r[1], q: r[2] === 'S' ? r[0] : null }; }
  const l = act(left), r = act(right);
  return { a: mid.a, q: l && l[2] === 'R' ? l[0] : r && r[2] === 'L' ? r[0] : null };
}
export const sameCell = (x, y) => !!x && !!y && x.a === y.a && x.q === y.q;
/** Cells of row t + 1 that do not follow from row t. */
export function faults(m, up, down) {
  const out = [];
  for (let j = 0; j < up.cells.length; j++) if (!sameCell(local(m, cellAt(up, j - 1), cellAt(up, j), cellAt(up, j + 1)), cellAt(down, j))) out.push(j);
  return out;
}
/** The configuration as a string, the state in brackets just left of the scanned cell, outer blanks dropped. */
export function configString(row) {
  let a = row.cells.search(/[^_]/), b = row.cells.length - 1; while (b > row.h && row.cells[b] === BLANK) b--;
  if (a < 0 || a > row.h) a = row.h; b = Math.max(b, row.h);
  return `${row.cells.slice(a, row.h)}[${row.q}]${row.cells.slice(row.h, b + 1)}`.replace(/_/g, '␣');
}
/** Words that are not of the form 0ⁿ1ⁿ, used for forged histories. */
export const LIARS = words(6).filter((w) => w.length >= 4 && !isPair(w));
/**
 * A forged proof that a wrong word is accepted: an honest start, one cell changed in row `at`, and honest work after that.
 * Every (word, row, cell, symbol) that ends in acceptance is a candidate if the forged row also occurs in an honest run,
 * so that no row can be found out by itself. The seed picks one.
 */
let honest = null;
export function forge(m, seed) {
  honest ??= new Set(words(6).flatMap((w) => history(m, w).rows.map(configString)));
  let x = (seed * 2654435761) >>> 0; const next = (n) => { x = (Math.imul(x ^ (x >>> 15), 2246822519) + 3266489917) >>> 0; return x % n; };
  for (;;) {
    const w = LIARS[next(LIARS.length)], H = history(m, w), at = 1 + next(Math.max(1, H.rows.length - 1)), row = H.rows[at]; if (!row || row.q === 'acc') continue;
    const j = 1 + next(w.length + 1), a = '01XY'[next(4)]; if (row.cells[j] === a || row.cells[j] === BLANK) continue;
    const cells = row.cells.slice(0, j) + a + row.cells.slice(j + 1); if (!honest.has(configString({ ...row, cells }))) continue;
    const T = resume(m, { q: row.q, h: row.h, cells }); if (!T || T.length + at < 10) continue;
    return { w, at, cell: j, was: row.cells[j], a, rows: [...H.rows.slice(0, at), ...T] };
  }
}
/** Honest rows from a given row until acceptance; null if the run does not accept inside the same cells. */
export function resume(m, row, max = 90) {
  const rows = [row];
  while (rows.at(-1).q !== 'acc') {
    const c = rows.at(-1), r = m.rules.get(`${c.q} ${c.cells[c.h]}`); if (!r || rows.length > max) return null;
    const h = c.h + { L: -1, R: 1, S: 0 }[r[2]]; if (h < 0 || h >= c.cells.length) return null;
    rows.push({ q: r[0], h, cells: c.cells.slice(0, c.h) + r[1] + c.cells.slice(c.h + 1) });
  }
  return rows;
}

/* ── 7.3: recognise, decide, wait, prove ── */
/** Three machines for the same language: missing rules reject, run off to the right, or step to and fro for ever. */
export function manner(kind) {
  const rules = ZIGZAG.map((r) => [...r]); if (kind === 'stops') return rules;
  for (const q of ['q0', 'q1', 'q2', 'q3']) for (const a of ['0', '1', 'X', 'Y', BLANK]) if (!rules.some((r) => r[0] === q && r[1] === a)) rules.push(kind === 'runs' ? [q, a, a, 'R', 'run'] : [q, a, a, 'R', 'to']);
  for (const a of ['0', '1', 'X', 'Y', BLANK]) rules.push(...(kind === 'runs' ? [['run', a, a, 'R', 'run']] : [['to', a, a, 'L', 'fro'], ['fro', a, a, 'R', 'to']]));
  return rules;
}
/** One machine of the list as written there: 1RB = write 1, go right, on to state B; --- = no rule, so the machine halts. */
export const codeOf = (i) => { let x = parseInt(CODES.slice(5 * i, 5 * i + 5), 36), s = ''; for (let k = 0; k < 6; k++) { const d = x % 13; x = (x - d) / 13; s = (k % 2 ? '_' : '') + (d ? `${(d - 1) & 1}${(d - 1) & 2 ? 'R' : 'L'}${'ABC'[(d - 1) >> 2]}` : '---') + s; } return s.slice(1); };
export const packCode = (code) => { let x = 0; for (const t of code.split('_').flatMap((p) => [p.slice(0, 3), p.slice(3)])) x = x * 13 + (t === '---' ? 0 : 1 + +t[0] + (t[1] === 'R' ? 2 : 0) + 4 * 'ABC'.indexOf(t[2])); return x.toString(36).padStart(5, '0'); };
export const COUNT = KINDS.length;
/** h: halts at that step; e: an earlier configuration is back at that step; s: it is back, shifted; n: neither within 2,000 steps. */
export const kindOf = (i) => KINDS[i];
export const timeOf = (i) => parseInt(TIMES[i], 36);
/** The same machine for the interpreter above; a 0 is a blank, and rules that are missing stop the run. */
export function fromCode(code) {
  const sym = (a) => (a === '0' ? BLANK : a), rules = [];
  code.split('_').forEach((p, q) => [0, 1].forEach((a) => { const t = p.slice(3 * a, 3 * a + 3); if (t !== '---') rules.push(['ABC'[q], sym(String(a)), sym(t[0]), t[1], t[2]]); }));
  return build(rules, 'A');
}
/** Rows of a run from the blank tape: state, head, and a function giving the symbol of any cell. */
export function film(code, steps) {
  const r = runTM(fromCode(code), '', { maxSteps: steps, trace: steps + 1, loopCheck: false });
  return { halts: r.status === 'rej' ? r.steps + 1 : null, rows: r.trace.map((s) => ({ q: s.q, h: s.h, at: (c) => (s.cells[c - s.lo] === '1' ? 1 : 0), lo: s.lo, hi: s.lo + s.cells.length - 1 })) };
}
/** First proof of running for ever found in the rows: {kind: 'e' | 's', from, to, by, near}: cells from the head to `near` must agree. */
export function certificate(rows) {
  const same = (a, b, lo, hi, by) => { for (let c = lo; c <= hi; c++) if (a.at(c) !== b.at(c + by)) return false; return true; };
  for (let t = 1; t < rows.length; t++) {
    const b = rows[t], right = rows.slice(0, t).every((r) => r.h < b.h), left = rows.slice(0, t).every((r) => r.h > b.h);
    for (let s = t - 1; s >= 0; s--) {
      const a = rows[s]; if (a.q !== b.q) continue;
      if (a.h === b.h && same(a, b, Math.min(a.lo, b.lo), Math.max(a.hi, b.hi), 0)) return { kind: 'e', from: s, to: t, by: 0 };
      if (!right && !left) continue;
      const record = rows.slice(0, s).every((r) => (right ? r.h < a.h : r.h > a.h)); if (!record) continue; // beyond the head everything is still blank
      const span = rows.slice(s, t + 1).map((r) => r.h), near = right ? Math.min(...span) : Math.max(...span);
      if (same(a, b, Math.min(near, a.h), Math.max(near, a.h), b.h - a.h)) return { kind: 's', from: s, to: t, by: b.h - a.h, near };
    }
  }
  return null;
}
/** Counts at a time limit: halted, proved by each kind of repeat (if allowed), and unsettled. */
export function census(T, exact, shifted) {
  const n = { h: 0, e: 0, s: 0, open: 0 };
  for (let i = 0; i < COUNT; i++) n[settled(i, T, exact, shifted) ?? 'open']++;
  return n;
}
export const settled = (i, T, exact, shifted) => { const k = KINDS[i]; return k !== 'n' && timeOf(i) <= T && (k === 'h' || (k === 'e' ? exact : shifted)) ? k : null; };

/* ── 7.4: programs ── */
// The interpreter reads * as "any symbol", so the sign between two factors is ×.
export const TASKS = {
  inc: { start: 'r', rules: table(`
    r 0 0 R r
    r 1 1 R r
    r _ _ L c
    c 1 0 L c
    c 0 1 S acc
    c _ 1 S acc`), jobs: [['blue', 'walk to the last digit', 'r'], ['orange', 'add the 1, with any carry', 'c']] },
  copy: { start: 's', rules: table(`
    s 0 X R a0
    s 1 Y R a1
    s # # L t
    a0 0 0 R a0
    a0 1 1 R a0
    a0 # # R b0
    b0 0 0 R b0
    b0 1 1 R b0
    b0 _ 0 L g
    a1 0 0 R a1
    a1 1 1 R a1
    a1 # # R b1
    b1 0 0 R b1
    b1 1 1 R b1
    b1 _ 1 L g
    g 0 0 L g
    g 1 1 L g
    g # # L g
    g X X R s
    g Y Y R s
    t X 0 L t
    t Y 1 L t
    t _ _ R acc`), jobs: [['blue', 'mark the next letter, if any, and carry it to the end', 's a0 a1 b0 b1'], ['orange', 'go back for the next', 'g'], ['purple', 'remove any marks', 't']] },
  mul: { start: 's', rules: table(`
    s 1 _ R f
    s × _ R z
    f 1 1 R f
    f × × R m
    m 1 X R p
    m = = L b
    p 1 1 R p
    p = = R w
    w 1 1 R w
    w _ 1 L k
    k 1 1 L k
    k = = L k
    k X X R m
    b X 1 L b
    b 1 1 L b
    b × × L n
    n 1 1 L n
    n _ _ R s
    z 1 _ R z
    z = _ R acc`), jobs: [['teal', 'look for a 1 of the first number and use it up', 's f'], ['blue', 'copy the next 1 of the second number, if any', 'm p w k'], ['orange', 'go back and remove any marks', 'b n'], ['purple', 'clean up', 'z']] },
};
export const jobOf = (task, q) => { const J = TASKS[task].jobs; return J.find((j) => j[2].split(' ').includes(q)) ?? J.at(-1); };
export const taskMachine = Object.fromEntries(Object.entries(TASKS).map(([k, t]) => [k, build(t.rules, t.start)]));
export const inputFor = (task, x) => (task === 'inc' ? x : task === 'copy' ? `${x}#` : `${'1'.repeat(x[0])}×${'1'.repeat(x[1])}=`);
export const runTask = (task, x, o = {}) => runTM(taskMachine[task], inputFor(task, x), { maxSteps: 60000, loopCheck: false, ...o });
/** What stands on the tape, outer blanks dropped. */
export const output = (r) => r.final.cells.replace(/^_+|_+$/g, '');

/** Our machine for 0ⁿ1ⁿ0ⁿ. `mark` is the mark for a used 0 of the last block: Z keeps it apart from a used 1 (Y). `look`: check the marks at the end. */
export const triple = (mark, look = true) => table(`
  s 0 X R one
  s Y Y R ${look ? 'end' : 'skip'}
  s _ _ S acc
  one 0 0 R one
  one Y Y R one
  one 1 Y R nil
  nil 1 1 R nil
  nil ${mark} ${mark} R nil
  nil 0 ${mark} L back
  back 0 0 L back
  back 1 1 L back
  back Y Y L back
  ${mark === 'Z' ? 'back Z Z L back' : ''}
  back X X R s
  ${look ? 'end Y Y R end' : ['0', '1', 'Y', 'Z'].map((a) => `skip ${a} ${a} R skip`).join('\n')}
  ${look ? (mark === 'Z' ? 'end Z Z R tail\n tail Z Z R tail\n tail _ _ S acc' : 'end _ _ S acc') : 'skip _ _ S acc'}`).filter((r) => r.length === 5);
export const isTriple = (w) => { const n = w.length / 3; return Number.isInteger(n) && w === '0'.repeat(n) + '1'.repeat(n) + '0'.repeat(n); };
export const DRAFTS = { one: triple('Y'), blind: triple('Z', false), two: triple('Z') };
export const draftMachine = Object.fromEntries(Object.entries(DRAFTS).map(([k, r]) => [k, build(r, 's')]));
/** Results for all words of exactly `n` letters: accepted words and wrong answers. */
export function trial(draft, n) {
  const m = draftMachine[draft], accepted = [], wrong = [];
  for (let k = 0; k < 2 ** n; k++) { const w = n ? k.toString(2).padStart(n, '0') : '', r = runTM(m, w, { maxSteps: 5000, loopCheck: false }); if (r.status !== 'acc' && r.status !== 'rej') throw new Error(`no answer on ${w}`); if (r.status === 'acc') accepted.push(w); if ((r.status === 'acc') !== isTriple(w)) wrong.push(w); }
  return { n, accepted, wrong };
}
/** Numbers coded with one 1 per unit, or with binary digits: cells needed for N ≥ 1. */
export const unaryCells = (N) => N, binaryCells = (N) => Math.floor(Math.log2(N)) + 1;
/** Steps on every input of the growth chart, measured: rows of {x: input length, steps, share, of}. */
export function growth(task) {
  const out = [];
  if (task === 'mul') { for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) out.push({ x: a + b + 2, steps: runTask('mul', [a, b]).steps, of: 1 }); return out; }
  for (let n = task === 'inc' ? 1 : 0; n <= (task === 'inc' ? 10 : 8); n++) {
    const count = new Map(); for (let k = 0; k < 2 ** n; k++) { const s = runTask(task, n ? k.toString(2).padStart(n, '0') : '').steps; count.set(s, (count.get(s) ?? 0) + 1); }
    for (const [steps, c] of count) out.push({ x: n, steps, of: c / 2 ** n });
  }
  return out;
}
