// Machines for TOC 7.5–7.8. Every count on these pages comes from running the tables below, one head move or one
// removal at a time. Conventions: '_' is the blank; tapes run without end both ways; the move into acc counts as a step;
// a missing rule means reject and is not counted.

export const B = '_';
/** 'state read next write move' per line → rules. Several lines with one left side are choices, in that order. */
export function table(text, start) {
  const rules = new Map();
  for (const line of text.trim().split('\n')) {
    const [q, a, q2, w, m] = line.trim().split(/\s+/), k = `${q} ${a}`;
    if (!rules.has(k)) rules.set(k, []);
    rules.get(k).push([q2, w, m]);
  }
  return { start, rules };
}
const DIR = { L: -1, R: 1, S: 0 };

/* ── k tapes ── symbols and moves of the k heads are written side by side, e.g. 'a1_' and 'RLS'. */
export const ABC3 = { k: 3, ...table(`
  i a__ A a$$ SRR
  i b__ A b$$ SRR
  i c__ A c$$ SRR
  i ___ A _$$ SRR
  A a__ A a1_ RRS
  A b__ B b__ SLS
  A ___ E ___ SLS
  E _$_ acc _$_ SSS
  B b1_ B b11 RLR
  B c$_ C c$_ SSL
  C c$1 C c$1 RSL
  C _$$ acc _$$ SSS`, 'i') };
export const PAL2 = { k: 2, ...table(`
  i __ acc __ SS
  i 0_ C O0 RR
  i 1_ C I1 RR
  C 0_ C 00 RR
  C 1_ C 11 RR
  C __ W __ LS
  W 0_ W 0_ LS
  W 1_ W 1_ LS
  W O_ M O_ SL
  W I_ M I_ SL
  M O0 M O0 RL
  M I1 M I1 RL
  M 00 M 00 RL
  M 11 M 11 RL
  M __ acc __ SS`, 'i') };
export const REG2 = { k: 2, ...table(`
  z 0_ z 0_ RS
  z 1_ o 1_ RS
  z __ acc __ SS
  o 1_ o 1_ RS
  o __ acc __ SS`, 'z') };

/** Run a k-tape machine. trace: list of {q, heads, tapes: [Map]} before each step and at the end. */
export function runK(m, w, { max = 1e6, trace = false } = {}) {
  const T = Array.from({ length: m.k }, () => new Map()), h = Array(m.k).fill(0), log = trace ? [] : null;
  [...w].forEach((c, i) => T[0].set(i, c));
  let q = m.start, n = 0, status = 'timeout';
  const snap = () => log?.push({ q, heads: [...h], tapes: T.map((t) => new Map(t)) });
  snap();
  while (n < max) {
    const a = T.map((t, i) => t.get(h[i]) ?? B).join(''), r = m.rules.get(`${q} ${a}`)?.[0];
    if (!r) { status = 'rej'; break; }
    for (let i = 0; i < m.k; i++) { T[i].set(h[i], r[1][i]); h[i] += DIR[r[2][i]]; }
    q = r[0]; n++; snap();
    if (q === 'acc') { status = 'acc'; break; }
  }
  return { status, steps: n, trace: log };
}

/* ── One tape in place of k ──
   Tape: # t1 # t2 # … #, a dot on the symbol under each head. The simulator is a finite table, filled in as it is met:
   its states carry the simulated state, the symbols read so far, or the rule being carried out. One symbol is read and
   written and the head moves one cell per step. '·' after a symbol marks the dot; ' ' is the blank outside the frame. */
export function simulator(m) {
  const list = [...m.rules].map(([k, r]) => ({ q: k.split(' ')[0], a: k.split(' ')[1], to: r[0][0], w: r[0][1], mv: r[0][2] })), k = m.k;
  const find = new Map(list.map((r, i) => [`${r.q} ${r.a}`, i]));
  const next = (i, t) => (t === 0 ? `bk ${list[i].to}` : `up ${i} ${t}`);
  /** Carry out rule i on tape t (1…k); the head stands on that tape's dotted cell. */
  const act = (i, t) => {
    const w = list[i].w[t - 1], d = list[i].mv[t - 1];
    return d === 'S' ? [next(i, t - 1), `${w}·`, 'L'] : d === 'R' ? [`mr ${i} ${t}`, w, 'R'] : [`ml ${i} ${t}`, w, 'L'];
  };
  const delta = (state, s) => {
    const [p, x, y, z, u] = state.split(' '), dot = s.endsWith('·'), g = s[0];
    switch (p) {
      case 'init': return ['wall', s === ' ' ? '_·' : `${s}·`, 'L'];
      case 'wall': return ['end', '#', 'R'];
      case 'end': return s !== ' ' ? ['end', s, 'R'] : k > 1 ? ['cell 2', '#', 'R'] : [`home ${k}`, '#', 'L'];
      case 'cell': return [`fence ${x}`, '_·', 'R'];
      case 'fence': return +x < k ? [`cell ${+x + 1}`, '#', 'R'] : [`home ${k}`, '#', 'L'];
      case 'home': return s !== '#' ? [state, s, 'L'] : +x > 1 ? [`home ${x - 1}`, s, 'L'] : [`rd ${m.start} `, s, 'R'];
      case 'rd': {
        if (!dot) return [state, s, 'R'];
        const seen = (y ?? '') + g; if (seen.length < k) return [`rd ${x} ${seen}`, s, 'R'];
        const i = find.get(`${x} ${seen}`); if (i === undefined) return null;
        return list[i].to === 'acc' ? ['acc', s, 'S'] : act(i, k);
      }
      case 'up': return dot ? act(+x, +y) : [state, s, 'L'];
      case 'mr': return s === '#' ? [`sh ${x} ${y} #`, '_·', 'R'] : [next(+x, y - 1), `${s}·`, 'L'];
      case 'ml': return s === '#' ? [`in ${x} ${y}`, s, 'R'] : [next(+x, y - 1), `${s}·`, 'L'];
      case 'in': return [`sh ${x} ${y} ${s}`, '_·', 'R'];
      case 'sh': return s === ' ' ? [`re ${x} ${y} ${k - y}`, z, 'L'] : [`sh ${x} ${y} ${s}`, z, 'R'];
      case 're': return !dot ? [state, s, 'L'] : +z > 0 ? [`re ${x} ${y} ${z - 1}`, s, 'L'] : [next(+x, y - 1), s, 'L'];
      case 'bk': return s === '#' ? [`rd ${x} `, s, 'R'] : [state, s, 'L'];
      default: throw new Error(`state ${state} ${u}`);
    }
  };
  const states = new Map(), names = [], syms = new Map(), symNames = [], W = 64;
  const id = (s) => { let i = states.get(s); if (i === undefined) { i = names.length; states.set(s, i); names.push(s); } return i; };
  const sid = (s) => { let i = syms.get(s); if (i === undefined) { i = symNames.length; syms.set(s, i); symNames.push(s); } return i; };
  sid(' '); id('init');
  let tab = new Int32Array(4096 * W).fill(-2); // filled on demand; -1 = no rule
  const look = (q, s) => {
    const r = delta(names[q], symNames[s]);
    const v = r ? (id(r[0]) << 9) | (sid(r[1]) << 2) | (DIR[r[2]] + 1) : -1;
    if (names.length >= tab.length / W) { const big = new Int32Array(tab.length * 2).fill(-2); big.set(tab); tab = big; }
    return (tab[q * W + s] = v);
  };
  /** trace: list of {cells, lo, h, q, round}; round = simulated steps finished before this moment (-1 while formatting). */
  function run(w, { max = 5e7, trace = false } = {}) {
    let size = 64 + 4 * w.length; let T = new Uint8Array(size), off = 4, h = off, q = 0, n = 0, rounds = -1, status = 'timeout', lo = h, hi = h, setup = 0;
    [...w].forEach((c, i) => { T[off + i] = sid(c); }); hi = off + Math.max(0, w.length - 1);
    const log = trace ? [] : null, isRd = (i) => names[i].startsWith('rd ') && names[i].endsWith(' ');
    const snap = () => log?.push({ cells: Array.from(T.subarray(lo, hi + 1), (i) => symNames[i]), lo: lo - off, h: h - off, q: names[q], round: rounds });
    snap();
    while (n < max) {
      let v = tab[q * W + T[h]]; if (v === -2) v = look(q, T[h]);
      if (v === -1) { status = 'rej'; break; }
      const q2 = v >> 9; T[h] = (v >> 2) & 127; h += (v & 3) - 1; n++;
      if (h > hi) { hi = h; if (h >= size - 2) { const big = new Uint8Array(size * 2); big.set(T); T = big; size *= 2; } } else if (h < lo) lo = h;
      if (q2 !== q) { if (isRd(q2)) { rounds++; if (rounds === 0) setup = n; } q = q2; if (names[q] === 'acc') { status = 'acc'; rounds++; snap(); break; } }
      snap();
    }
    return { status, moves: n, rounds: Math.max(0, rounds), setup, trace: log, length: hi - lo + 1 };
  }
  return { run, get states() { return names.length; } };
}

/* ── one tape, hand-made ── */
export const PAL1 = table(`
  q 0 r0 _ R
  q 1 r1 _ R
  q # r# _ R
  q _ acc _ S
  ${['0', '1', '#'].map((c) => `${['0', '1', '#'].map((x) => `r${c} ${x} r${c} ${x} R`).join('\n')}\n r${c} _ c${c} _ L\n c${c} ${c} b _ L\n c${c} _ acc _ S\n b ${c} b ${c} L`).join('\n')}
  b _ q _ R`, 'q');
/** Checks only the two outer pairs of symbols, in two sweeps at most: fast, and wrong. */
export const FAST = (() => {
  const G = ['0', '1', '#'], L = [];
  for (const x of G) {
    L.push(`q ${x} f${x} ${x} R`, `f${x} _ acc _ S`, `k${x} ${x} acc ${x} S`);
    for (const y of G) { L.push(`f${x} ${y} g${x}${y} ${y} R`, `g${x}${y} _ h${x}${y} _ L`, `h${x}${y} ${x} k${y} ${x} L`); for (const z of G) L.push(`g${x}${y} ${z} g${x}${y} ${z} R`); }
  }
  return table(['q _ acc _ S', ...L].join('\n'), 'q');
})();
export const ABC1 = table(`
  q a A X R
  q Y v Y R
  q _ acc _ S
  A a A a R
  A Y A Y R
  A b B Y R
  B b B b R
  B Z B Z R
  B c R Z L
  R a R a L
  R b R b L
  R Y R Y L
  R Z R Z L
  R X q X R
  v Y v Y R
  v Z v Z R
  v _ acc _ S`, 'q');
export const ANBN = table(`
  q 0 A X R
  q Y v Y R
  q _ acc _ S
  A 0 A 0 R
  A Y A Y R
  A 1 R Y L
  R 0 R 0 L
  R Y R Y L
  R X q X R
  v Y v Y R
  v _ acc _ S`, 'q');
export const REG1 = table(`
  z 0 z 0 R
  z 1 o 1 R
  z _ acc _ S
  o 1 o 1 R
  o _ acc _ S`, 'z');

/** Run a one-tape machine; path: head position and state after each step; trace: whole configurations. */
export function run1(m, w, { max = 1e6, path = false, trace = false } = {}) {
  const T = new Map(); [...w].forEach((c, i) => T.set(i, c));
  let q = m.start, h = 0, n = 0, status = 'timeout';
  const P = path ? [[0, q]] : null, log = trace ? [{ q, h, tape: new Map(T) }] : null;
  while (n < max) {
    const r = m.rules.get(`${q} ${T.get(h) ?? B}`)?.[0];
    if (!r) { status = 'rej'; break; }
    T.set(h, r[1]); h += DIR[r[2]]; q = r[0]; n++;
    P?.push([h, q]); log?.push({ q, h, tape: new Map(T) });
    if (q === 'acc') { status = 'acc'; break; }
  }
  return { status, steps: n, path: P, trace: log, tape: T };
}
/** The states in which the head crosses the line between cells b−1 and b, in order. */
export function crossings(path, b) {
  const out = [];
  for (let i = 1; i < path.length; i++) if (Math.min(path[i - 1][0], path[i][0]) === b - 1 && path[i][0] !== path[i - 1][0]) out.push(path[i][1]);
  return out;
}
export const rev = (w) => [...w].reverse().join('');
/** x, then 2|x| signs #, then x backwards. */
export const padded = (x) => x + '#'.repeat(2 * x.length) + rev(x);
export const isPal = (w) => w === rev(w);
export const isABC = (w) => { const n = w.length / 3; return Number.isInteger(n) && w === 'a'.repeat(n) + 'b'.repeat(n) + 'c'.repeat(n); };
export const isAnBn = (w) => { const n = w.length / 2; return Number.isInteger(n) && w === '0'.repeat(n) + '1'.repeat(n); };
export const isSorted = (w) => /^0*1*$/.test(w);

export const LANGS = {
  abc: { many: ABC3, one: ABC1, alphabet: 'abc', is: isABC, sizes: [0, 1, 2, 4, 8, 16, 32], word: (n) => 'a'.repeat(n) + 'b'.repeat(n) + 'c'.repeat(n), len: 3 },
  pal: { many: PAL2, one: PAL1, alphabet: '01', is: isPal, sizes: [1, 2, 4, 8, 16, 32, 64, 96], word: (n) => '0'.repeat(n), len: 1 },
  reg: { many: REG2, one: REG1, alphabet: '01', is: isSorted, sizes: [1, 2, 4, 8, 16, 32, 64, 96], word: (n) => '0'.repeat(n / 2) + '1'.repeat(n - Math.floor(n / 2)), len: 1 },
};

/* ── 7.6 nondeterministic machines ── */
/** Accepts if some 1 has a 1 exactly three cells to its right. State s passes a 1 by (choice 1) or picks it (choice 2). */
const PICK = `
  s 0 s 0 R
  s 1 s 1 R
  s 1 a 1 R
  a 0 b 0 R
  a 1 b 1 R
  b 0 c 0 R
  b 1 c 1 R
  c 1 acc 1 S`;
export const PICKER = table(PICK, 's');
/** The same with one more rule: s walks on over blanks, for ever. The accepted words are the same. */
export const ROAMER = table(`${PICK}\n s _ s _ R`, 's');
export const hasPair = (w) => [...w].some((c, i) => c === '1' && w[i + 3] === '1');
export const WALKER = table(`
  p _ p _ L
  p _ p _ R`, 'p');
export const SCRIBE = table(`
  p _ p 0 R
  p _ p 1 R`, 'p');

const start = (m, w) => ({ q: m.start, h: 0, T: new Map([...w].map((c, i) => [i, c])) });
const step = (c, r) => { const T = new Map(c.T); T.set(c.h, r[1]); return { q: r[0], h: c.h + DIR[r[2]], T }; };
const options = (m, c) => (c.q === 'acc' ? [] : m.rules.get(`${c.q} ${c.T.get(c.h) ?? B}`) ?? []);
/** The tree of all runs to a given depth. status: acc, dead (no rule) or live. */
export function tree(m, w, depth) {
  const nodes = [{ id: 0, parent: -1, choice: 0, depth: 0, address: '', kids: [], ...start(m, w) }];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i], o = options(m, n); n.status = n.q === 'acc' ? 'acc' : o.length ? 'live' : 'dead';
    if (n.depth < depth) o.forEach((r, k) => { nodes.push({ id: nodes.length, parent: i, choice: k + 1, depth: n.depth + 1, address: n.address + (k + 1), kids: [], ...step(n, r) }); n.kids.push(nodes.length - 1); });
  }
  return nodes;
}
/** Every address over 1…r of length 1, 2, 3, … replayed from the start, as a deterministic machine does it. */
export function byAddress(m, w, { r = 2, longest = 9 } = {}) {
  const log = [{ address: '', done: 0, steps: 0, total: 0, end: 'start' }]; let total = 0;
  for (let L = 1; L <= longest; L++) {
    let live = false;
    for (let k = 0; k < r ** L; k++) {
      const address = [...k.toString(r).padStart(L, '0')].map((d) => +d + 1).join(''); let c = start(m, w), n = 0, end = 'live';
      for (const d of address) { const o = options(m, c); if (!o[d - 1]) { end = 'none'; break; } c = step(c, o[d - 1]); n++; if (c.q === 'acc') { end = 'acc'; break; } }
      total += n; if (end === 'live') live = true;
      log.push({ address, done: n, steps: n, total, end });
      if (end === 'acc') return { status: 'acc', log, total };
    }
    if (!live) return { status: 'rej', log, total };
  }
  return { status: 'open', log, total };
}
/** Depth first, first choice first, stepping back when a branch dies. */
export function depthFirst(m, w, { max = 60 } = {}) {
  const log = [{ address: '', total: 0, end: 'start' }]; let total = 0, status = 'open';
  const visit = (c, address) => {
    for (const [k, r] of options(m, c).entries()) {
      if (total >= max) return true;
      const d = step(c, r), a = address + (k + 1); total++; const end = d.q === 'acc' ? 'acc' : options(m, d).length ? 'live' : 'none';
      log.push({ address: a, total, end });
      if (end === 'acc') { status = 'acc'; return true; }
      if (visit(d, a)) return true;
    }
    return false;
  };
  if (!visit(start(m, w), '')) status = 'rej';
  return { status, log, total };
}
const confKey = (c) => `${c.q}|${c.h}|${[...c.T].filter(([, s]) => s !== B).sort((a, b) => a[0] - b[0]).join(';')}`;
/** Level by level, once with every branch kept and once with equal configurations merged. */
export function levels(m, w, depth) {
  let all = 1, L = new Map([['', start(m, w)]]); const out = [{ d: 0, branches: 1, different: 1, addresses: 0, replay: 0 }]; let addresses = 0, replay = 0;
  let count = new Map([['', 1]]);
  for (let d = 1; d <= depth; d++) {
    const N = new Map(), C = new Map();
    for (const [k, c] of L) for (const r of options(m, c)) { const e = step(c, r), key = confKey(e); N.set(key, e); C.set(key, (C.get(key) ?? 0) + count.get(k)); }
    L = N; count = C; all = [...C.values()].reduce((a, b) => a + b, 0);
    addresses += 2 ** d; replay += d * 2 ** d;
    out.push({ d, branches: all, different: L.size, addresses, replay });
  }
  return out;
}

/* ── 7.7 a recogniser that need not stop ──
   Input w stands for the number i whose binary form is 1w, so i is also the place of w in shortlex order. The machine
   halves even numbers and replaces an odd number n by 5n + 1; it accepts when it meets 1. */
const MUL = [0, 1].flatMap((c) => [0, 1].flatMap((p) => [0, 1].flatMap((o) => ['0', '1', '_'].map((x) => {
  if (x === '_' && !c && !p && !o) return `m000 _ e _ R`;
  const s = +(x === '1') + o + c; return `m${c}${p}${o} ${x} m${s >> 1}${+(x === '1')}${p} ${s & 1} L`;
}))));
export const FIVE = table(`
  s _ e 1 R
  s 0 p 0 L
  s 1 p 1 L
  p _ e 1 R
  e 0 e 0 R
  e 1 e 1 R
  e _ t _ L
  t 0 t _ L
  t 1 u 1 L
  u _ acc _ S
  u 0 m100 0 R
  u 1 m100 1 R
  ${MUL.join('\n')}`, 's');
export const stringAt = (i) => i.toString(2).slice(1);
export const show = (w) => (w === '' ? 'ε' : w);
/** steps until acceptance; or proof: the values between which it repeats; or neither within max. */
export function recognise(i, max) {
  const m = FIVE, T = new Map(); [...stringAt(i)].forEach((c, k) => T.set(k, c));
  let q = m.start, h = 0, n = 0; const seen = new Set();
  let endless = false, at = 0;
  while (n < max) {
    if (q === 't' && T.get(h) === '1' && !endless) { let s = '', k = h; while ((T.get(k) ?? B) !== B) s = T.get(k--) + s; if (seen.has(s)) { endless = true; at = n; } seen.add(s); }
    const r = m.rules.get(`${q} ${T.get(h) ?? B}`)[0];
    T.set(h, r[1]); h += DIR[r[2]]; q = r[0]; n++;
    if (q === 'acc') return { status: 'acc', steps: n };
    if (endless) return { status: 'endless', steps: at };
  }
  return { status: 'open', steps: max };
}
/** What each of the first N strings does within `max` steps, and the order of first printing: round = max(place, steps). */
export function dovetail(N, max) {
  const runs = [null]; for (let i = 1; i <= N; i++) runs.push({ i, w: stringAt(i), ...recognise(i, max) });
  const prints = runs.slice(1).filter((r) => r.status === 'acc' && Math.max(r.i, r.steps) <= Math.min(N, max)).map((r) => ({ ...r, round: Math.max(r.i, r.steps) }));
  prints.sort((a, b) => a.round - b.round || a.i - b.i);
  return { runs, prints };
}
/** Steps spent in rounds 1…n: every run is started again in every round. */
export function spent(runs, n) { let s = 0; for (let k = 1; k <= n; k++) for (let i = 1; i <= k; i++) s += runs[i].status === 'acc' ? Math.min(k, runs[i].steps) : k; return s; }

/* ── 7.8 two stacks, one queue ── */
/** One frame per machine step: tape run and stacks side by side. ops counts pushes and successful pops. */
export function twoStacks(m, w, { max = 1e6, trace = false } = {}) {
  const L = [], R = [...w].reverse(); let q = m.start, ops = 0, n = 0, status = 'timeout';
  const log = trace ? [{ q, L: [...L], R: [...R], ops: 0, did: '' }] : null;
  while (n < max) {
    const had = R.length > 0, a = had ? R.pop() : B; if (had) ops++;
    const r = m.rules.get(`${q} ${a}`)?.[0];
    if (!r) { if (had) { R.push(a); ops--; } status = 'rej'; break; } // looking at the top does not remove it
    const [q2, x, d] = r; let did;
    if (d === 'R') { L.push(x); ops++; did = [had ? `pop ${a} right` : 'right empty: blank', `push ${x} left`]; }
    else if (d === 'S') { R.push(x); ops++; did = [had ? `pop ${a} right` : 'right empty: blank', `push ${x} right`]; }
    else { R.push(x); ops++; const some = L.length > 0, y = some ? L.pop() : B; if (some) ops++; R.push(y); ops++; did = [had ? `pop ${a} right` : 'right empty: blank', `push ${x} right`, some ? `pop ${y} left` : 'left empty: blank', `push ${y} right`]; }
    q = q2; n++; log?.push({ q, L: [...L], R: [...R], ops, did, move: d });
    if (q === 'acc') { status = 'acc'; break; }
  }
  return { status, steps: n, ops, trace: log };
}
/** One queue: symbols leave at the front and enter at the back, nothing else. The finite control holds the symbol under the
    head. Queue, front to back: the cells to the right of the head, the seam $, the cells to its left. A right move puts the
    written symbol at the back and takes one from the front. A left move puts @ and the written symbol at the back and turns
    the queue once, one symbol held back, until @ comes: the symbol held is then the new one under the head.
    `edge`: the head stands on the blank beyond the right end, and $ is kept in the control. Counts removals. */
export function oneQueue(m, w, { max = 1e6, trace = false } = {}) {
  let buf = [...w, '$'], front = 0, q = m.start, ops = 0, n = 0, status = 'timeout', hold = null, edge = false;
  const take = () => { ops++; const x = buf[front++]; if (front > 4096 && front * 2 > buf.length) { buf = buf.slice(front); front = 0; } return x; };
  const log = trace ? [] : null, snap = (note) => log?.push({ q, hold, edge, Q: buf.slice(front), ops, n, note });
  let head = take(); if (head === '$') { edge = true; head = B; }
  hold = head; snap('load');
  while (n < max) {
    const r = m.rules.get(`${q} ${head}`)?.[0]; if (!r) { status = 'rej'; break; }
    const [q2, x, d] = r; q = q2; n++;
    if (d === 'S') { head = hold = x; }
    else if (d === 'R') {
      buf.push(x);
      if (edge) head = B; else { head = take(); if (head === '$') { edge = true; head = B; } }
      hold = head; snap('right');
    } else {
      buf.push('@', x); if (edge) { buf.push('$'); edge = false; }
      let prev = take(); hold = prev; snap('turn');
      while (true) { const y = take(); if (y === '@') break; buf.push(prev); prev = y; hold = prev; snap('turn'); }
      if (prev === '$') { buf.push('$'); prev = B; } // left of the left end
      head = hold = prev; snap('left');
    }
    if (q === 'acc') { status = 'acc'; snap('acc'); break; }
  }
  return { status, steps: n, ops, trace: log };
}
/* One stack. Rows: state, input, top ('$' = empty) → state, action. Accept: word read, stack empty. */
const pda = (rows) => new Map(rows.trim().split('\n').map((l) => l.trim().split(/\s+/)).map(([q, x, t, q2, act]) => [`${q} ${x} ${t}`, [q2, act]]));
export const STACK_AB = pda(`
  A a $ A push
  A a 1 A push
  A b 1 B pop
  A c $ C keep
  B b 1 B pop
  B c $ C keep
  C c $ C keep`);
export const STACK_BC = pda(`
  A a $ A keep
  A b $ B push
  B b 1 B push
  B c 1 C pop
  C c 1 C pop`);
export function oneStack(m, w) {
  let q = 'A', top = 0; const heights = [0];
  for (const x of w) { const r = m.get(`${q} ${x} ${top ? '1' : '$'}`); if (!r) return { status: 'rej', heights, read: heights.length - 1 }; q = r[0]; top += { push: 1, pop: -1, keep: 0 }[r[1]]; heights.push(top); }
  return { status: top === 0 ? 'acc' : 'rej', heights, read: w.length };
}
