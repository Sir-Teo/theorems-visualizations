import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/toc/ch08a.model.shared.js'; import chapter from '../content/toc/ch08.js'; import syllabus from '../content/toc/syllabus.js';
import * as V from '../content/toc/ch08.viz.js';
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((x) => assert.ok(text[n].includes(x), `${n} says ${x}`));
const seqs = (() => { const L = [[]]; for (let i = 0; i < L.length; i++) if (L[i].length < M.MOST_MOVES) for (const k in M.MOVES) L.push([...L[i], k]); return L; })();

test('plan: title, numbers, kinds, names and deps', () => {
  const find = (o) => { if (o && typeof o === 'object') { if (o.n === 8 && o.items && o.title) return o; for (const k of Object.values(o)) { const r = find(k); if (r) return r; } } return null; }, plan = find(syllabus);
  assert.equal(chapter.title, plan.title); for (const it of chapter.items) { const p = plan.items.find((q) => q.num === it.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); p.deps.forEach((d) => assert.ok(it.deps.includes(d))); }
});
test('8.1: the compiled two-counter program does what the register program does, at the stated price', () => {
  // expected values from an independent simulator (checker of the fact file)
  for (const [k, a, b, n, peak] of [['add', 1, 1, 42], ['add', 2, 3, 1086], ['add', 3, 4, 7118, 648], ['sum', 1, 1, 77, 9], ['sum', 2, 3, 2763, 243], ['sum', 3, 4, 29659, 2187]]) { const r = M.runTwo(M.compile(M.PROGRAMS[k].rules), Number(M.codeOf([a, b, 0]))); assert.equal(r.n, n); if (peak) assert.equal(r.peak, peak); }
  for (const k in M.PROGRAMS) for (let a = 0; a < 5; a++) for (let b = 0; b < (k === 'double' ? 1 : 5); b++) {
    const P = M.PROGRAMS[k].rules, r = M.runTwo(M.compile(P), Number(M.codeOf([a, b, 0]))), q = M.runRegisters(P, [a, b, 0], { trace: true });
    assert.ok(r.halted && q.halted); assert.equal(BigInt(r.n), q.cost); assert.equal(r.C2[r.n], 0); assert.equal(BigInt(r.C1[r.n]), q.code); assert.equal(r.marks.length, q.steps); r.marks.forEach((m, i) => { assert.equal(BigInt(m), q.log[i].cost); assert.equal(r.C2[m], 0); });
    assert.deepEqual(q.R.slice(0, 2), k === 'add' ? [a + b, 0] : k === 'sum' ? [0, a + b] : [2 * a, 0]);
  }
  for (const p of [2, 3, 5]) for (let n = 1; n < 80; n++) { const r = M.PRIMES.indexOf(p), up = M.runTwo(M.compile([['+', r, -1]]), n), dn = M.runTwo(M.compile([['-', r, -1, -1]]), n); assert.equal(BigInt(up.n), M.costMul(BigInt(n), p)); assert.equal(up.C1[up.n], n * p); assert.equal(BigInt(dn.n), M.costDiv(BigInt(n), p)); assert.equal(dn.C1[dn.n], n % p ? n : n / p); }
  const d = M.runTwo(M.compile(M.PROGRAMS.add.rules), 36); assert.equal(d.n, 312); assert.equal(M.runRegisters(M.PROGRAMS.add.rules, [2, 2, 0]).steps, 5); says('8.1', '312', '5 steps');
});
test('8.1: the chain ends with n + 1 ones, and plain input', () => {
  for (let n = 0; n < 5; n++) { const e = M.chain(n).at(-1); assert.equal(e.turing, 2 * n + 2); assert.deepEqual([...e.L].reverse().concat(e.R).filter((x) => x === 1).length, n + 1); assert.equal(e.regs[2], 0); assert.equal(M.codeOf(e.regs), e.code); }
  assert.equal(String(M.chain(4).at(-1).cost).length, 256); const c0 = M.chain(0).at(-1).cost; assert.ok(c0 > 1000n && c0 < 10000n);
  for (let N = 1; N <= 12; N++) { const g = M.decode(N), r = M.runRegisters(M.POWER, g.regs, { rest: g.rest }), out = r.code, three = M.runRegisters(M.POWER, [N, 0, 0], { priced: false }); assert.equal(out === 1n << BigInt(N), Number.isInteger(Math.log2(N)), `N=${N}`); assert.equal(three.R[0], 2 ** N); }
  { const r = M.runTwo(M.compile(M.POWER), 4); assert.equal(r.C1[r.n], 16); assert.equal(BigInt(r.n), M.runRegisters(M.POWER, [2, 0, 0]).cost); } // really run on two counters: 2^2 → 2^(2^2)
  { const r = M.runTwo(M.compile(M.POWER), 7); assert.equal(r.C1[r.n], 14); assert.equal(BigInt(r.n), M.runRegisters(M.POWER, [0, 0, 0], { rest: 7n }).cost); } // a plain number that is no code of registers
});
test('8.2: step counts and values against plain evaluation, names against arithmetic', () => {
  const mean = { zero: { succ: (x, y) => y, add: (x, y) => x * y, mul: () => 0, count: (x, y) => Math.max(0, y - 1), pred: () => 0 }, one: { succ: (x, y) => y + 1, add: (x, y) => 1 + x * y, mul: (x, y) => x ** y, count: (x, y) => (y ? y - 1 : 1), pred: (x, y) => (y ? 0 : 1) }, x: { succ: (x, y) => x + y, add: (x, y) => x * (y + 1), mul: (x, y) => x ** (y + 1), count: (x, y) => (y ? y - 1 : x), pred: (x, y) => Math.max(0, x - y) } };
  let n = 0; for (const g in M.STARTS) for (const h in M.LOOPS) for (let x = 0; x < 5; x++) for (let y = 0; y < 6; y++) { const r = M.rounds(g, h, x, y).at(-1), e = M.evaluate(['R', M.STARTS[g].term, M.LOOPS[h].term], [x, y], 3e5); if (e && r) { n++; assert.equal(BigInt(e.value), r.value); assert.equal(BigInt(e.steps), r.steps); } if (h !== 'pow') assert.equal(r.value, BigInt(mean[g][h](x, y))); assert.ok(M.NAMES[g][h]); }
  assert.ok(n > 450, String(n)); assert.deepEqual(M.rounds('one', 'pow', 2, 4).map((r) => Number(r.value)), [1, 2, 4, 16, 65536]); assert.equal((2n ** 65536n).toString().length, 19729); says('8.2', '19,729');
  for (let x = 0; x < 6; x++) for (let y = 0; y < 6; y++) { assert.equal(M.evaluate(M.ADD, [x, y]).value, x + y); assert.equal(M.evaluate(M.MUL, [x, y]).value, x * y); }
});
test('8.2: the bounded search', () => { for (const k in M.TESTS) for (let x = 0; x <= 40; x++) for (let b = 0; b <= 40; b++) { const R = M.TESTS[k].R, s = M.boundedSearch(R, x, b); let z = 0; while (z <= b && !R(x, z)) z++; assert.equal(s.value, z); assert.equal(s.log.length, b + 2); } });
test('8.3: values, calls and versions', () => {
  const plain = (m, n) => (m === 0 ? n + 1 : n === 0 ? plain(m - 1, 1) : plain(m - 1, plain(m, n - 1)));
  for (let m = 0; m < 4; m++) for (let n = 0; n < 7; n++) assert.equal(M.A(m, n), BigInt(plain(m, n))); assert.equal(M.A(4, 0), 13n); assert.equal(M.A(4, 1), 65533n); for (let n = 1; n < 12; n++) assert.equal(M.order(M.A(4, n), M.value('modern', 3, M.A(4, n - 1))), 0); assert.equal(M.height(M.A(5, 1)), 65536);
  for (let m = 0; m < 4; m++) for (let n = 0; n < 7; n++) { const f = M.film(m, n, 1e6); assert.equal(BigInt(f.n), M.calls(m, n)); assert.equal(BigInt(f.value), M.A(m, n)); } assert.equal(M.film(4, 0).n, Number(M.calls(4, 0)));
  assert.equal(M.calls(3, 4), 10307n); assert.equal(M.calls(4, 1), 2862984010n); says('8.3', '10,307', '2,862,984,010'); assert.ok(Math.abs(M.CALLS42 - 39456.43) < 0.01);
  assert.equal(M.value('peter', 2, 0n), 7n); assert.equal(M.value('peter', 2, 1n), 511n); assert.equal(M.value('clrs', 3, 1n), 2047n); for (const [b, n] of [[3, 0], [4, 1], [3, 2], [0, 3], [1, 3]]) assert.equal(M.value('ackermann', n, BigInt(b)), BigInt(M.phi(3, b, n))); assert.equal(M.phi(2, 2, 3), 16);
  const it = (k, j) => { if (!k) return j + 1; let z = j; for (let i = 0; i <= j; i++) z = it(k - 1, z); return z; }; for (let k = 0; k < 3; k++) for (let j = 1; j < 5; j++) assert.equal(M.value('clrs', k, BigInt(j)), BigInt(it(k, j)));
  [[1, 0], [2, 1], [4, 2], [16, 3], [65536, 4]].forEach(([x, h]) => assert.ok(Math.abs(M.height(BigInt(x)) - h) < 1e-12)); for (let n = 0; n < 9; n++) assert.ok(Math.abs(M.height(M.A(4, n)) - n - 3) < 1e-3 + (n === 0 ? 1 : 0));
});
test('8.3: the facts of the proof, and the index rules on every function that can be built', () => {
  for (let m = 0; m < 4; m++) for (let n = 0; n < 30; n++) { assert.ok(M.A(m, n) > BigInt(n)); assert.ok(M.A(m, n + 1) > M.A(m, n)); if (m < 3) assert.ok(M.A(m + 1, n) >= M.A(m, n + 1)); }
  for (let x = 0; x < 300; x++) { const X = BigInt(x); assert.ok(X + 1n < M.A(1, x) && 2n * X < M.A(2, x) && X * X < M.A(3, x) && 2n ** X < M.A(3, x)); }
  for (const s of ['succ', 'twice', 'square']) for (const q of seqs) { const f = M.built(s, q), v = Array.from({ length: 9 }, (_, x) => f.at(x)); assert.ok(!M.tryRow(v, f.m).includes('not'), `${s} ${q} ${f.m}`); if (q.length && q.every((k) => k === 'repeat')) { const g = M.built(s, q.slice(0, -1)); let z = 2n; for (let x = 0; x < 9 && v[x] !== null; x++) { assert.equal(M.order(z, v[x]), 0); z = typeof z !== 'bigint' || z > 9000n ? null : g.at(z); if (z === null) break; } } }
  for (const s of ['succ', 'twice', 'square']) { const m = M.SEEDS[s].m; assert.equal(M.MOVES.repeat.index(m), Math.max(2, m + 1)); } assert.ok(2n < M.A(2, 0) && !(2n < M.A(1, 0))); // the recursion rule: the start value 2 has index 2, the round has the index of f
  const f = M.built('twice', ['repeat']); assert.equal(f.m, 3); for (let x = 0; x < 9; x++) assert.equal(f.at(x), 2n ** BigInt(x + 1)); const v = Array.from({ length: 9 }, (_, x) => f.at(x)); assert.ok(M.tryRow(v, 2).includes('not') && !M.tryRow(v, 3).includes('not'));
});
test('8.3: verdicts where f(x) is missing or has the same tower as the row', () => {
  // independent check 1: every step with numbers capped at 70,000. All these functions increase and f(z) > z from z = 2 on, so a capped result means a value of at least 70,000.
  const CAP = 70000, cap = (z) => Math.min(CAP, z), start = { succ: (x) => cap(x + 1), twice: (x) => cap(2 * x), square: (x) => cap(x * x) }, step = { after: (g) => (x) => g(g(x)), plus: (g) => (x) => cap(g(x) + x), exp: (g) => (x) => cap(2 ** g(x)), repeat: (g) => { const O = [2]; return (x) => { while (O.length <= x && O.at(-1) < CAP) O.push(g(O.at(-1))); return O[Math.min(x, O.length - 1)]; }; } };
  const kept = (g) => { const K = new Map(); return (x) => { if (!K.has(x)) K.set(x, g(x)); return K.get(x); }; };
  // independent check 2: lower bounds as powers of 2. A number is a BigInt or { e }: at least 2^e. Enough to show f(x) ≥ the full tower.
  const small = (n) => typeof n === 'bigint' && n <= 70000n, E = (n) => (typeof n === 'bigint' ? BigInt(n.toString(2).length - 1) : n.e), inc = (e, d) => (typeof e === 'bigint' ? e + d : e), pw = (n) => (small(n) ? 1n << n : { e: n }), BIG = 1n << 70001n, fit = (n) => (typeof n === 'bigint' && n >= BIG ? { e: E(n) } : n);
  const lowStart = { succ: (x) => (typeof x === 'bigint' ? x + 1n : x), twice: (x) => (typeof x === 'bigint' ? 2n * x : { e: inc(x.e, 1n) }), square: (x) => (typeof x === 'bigint' ? fit(x * x) : { e: typeof x.e === 'bigint' ? fit(2n * x.e) : { e: inc(x.e.e, 1n) } }) };
  const lowStep = { after: (g) => (x) => g(g(x)), plus: (g) => (x) => { const z = g(x); return typeof z === 'bigint' && typeof x === 'bigint' ? z + x : z; }, exp: (g) => (x) => pw(g(x)), repeat: (g) => (x) => { let z = 2n; for (let i = 0n; i < x; i++) z = g(z); return z; } };
  const atLeastTower = (n, twos) => { let k = twos; while (typeof n !== 'bigint' || k > 1) { if (k <= 1) return true; n = E(n); k--; } return n >= 2n; };
  let missing = 0, ties = 0; for (const s of ['succ', 'twice', 'square']) for (const q of seqs) {
    const f = M.built(s, q), g = q.reduce((h, k) => kept(step[k](h)), kept(start[s])), v = Array.from({ length: 9 }, (_, x) => f.at(x)); if (v.some((z) => z === null)) for (let x = 0; x < 9; x++) if (v[x] === null) { missing++; assert.equal(g(x), CAP, `${s} ${q} ${x}`); }
    for (let m = 0; m < 12; m++) { const r = M.tryRow(v, m); for (let x = 0; x < 9; x++) { const a = M.A(m, x); if (typeof a === 'bigint') assert.equal(r[x], g(x) >= Number(a) ? 'not' : 'below'); else if (v[x] === null) assert.equal(r[x], 'open'); else if (a !== null && M.order(v[x], a) === 0) { ties++; assert.equal(m, 4); assert.ok(atLeastTower(q.reduce((h, k) => lowStep[k](h), lowStart[s])(BigInt(x)), x + 3), `${s} ${q} ${x}`); assert.equal(r[x], 'not'); } } }
  }
  assert.equal(ties, 29); assert.ok(missing > 1000); assert.equal(3 * seqs.length, 1023); says('8.3', '1,023');
  assert.ok(!atLeastTower({ e: 65535n }, 5) && atLeastTower({ e: 65536n }, 5)); // the measuring rod itself
});
test('8.3: the kinds of growth named for the four versions', () => {
  for (const k in M.VERSIONS) M.VERSIONS[k].kinds.forEach((kind, m) => {
    const at = (n) => M.value(k, m, BigInt(n)); if (kind === 'linear') { for (let n = 1; n < 30; n++) assert.equal(at(n + 1) - at(n), at(2) - at(1)); return; }
    if (kind === 'exponential') { for (const n of [100, 500]) { const s = M.lg(at(n + 1)) - M.lg(at(n)); assert.ok(s > 0.99 && s < 1.6); } return; }
    if (kind === 'tower') { for (let n = 2; n < 4; n++) assert.ok(Math.abs(M.height(at(n + 1)) - M.height(at(n)) - 1) < 0.35, `${k} ${m}`); return; }
    assert.ok(at(2) === null || M.height(at(2)) - M.height(at(1)) > 2, `${k} ${m}`);
  });
});
// a stand-in for the page, to read every readout and legend
function mount(viz) {
  const ctl = [], reads = [], colors = new Set(); let render, legend = []; const nothing = () => ({});
  const stage = () => { const o = { width: 285, height: 288, el: { style: {} }, ctx: new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 7.5 }) : () => {}), set: () => true }) }; const s = new Proxy(o, { get: (t, k) => (k in t ? t[k] : k === 'clip' ? (f) => f() : nothing), set: (t, k, x) => { t[k] = x; return true; } }); return s; };
  const c = (label, value, extra) => { const o = { label, value, el: {}, set: (x) => { o.value = x; }, ...extra }; ctl.push(o); return o; };
  const v = { stage, select: (l, o, x, e = {}) => c(l, x, { options: o.map((q) => q.value), e }), slider: (l, a, b, x, e = {}) => c(l, x, { min: a, max: b, e }), button: (l, fn) => { const o = { label: l, fn }; ctl.push(o); return o; }, steps: ({ frames, start = 0 }) => { const S = { el: {}, i: Math.min(start, frames.length - 1), n: frames.length, set: (i) => { S.i = i; }, reset: (f, { at }) => { S.n = f.length; S.i = at; } }; ctl.push(S); v.S = S; return S; }, shareState: () => {}, legend: (r) => { legend = r; }, readout: (f) => { reads.push(f); }, render: (f) => { render = f; }, color: (x) => { colors.add(x); return x; } };
  viz(v); const set = (label, x) => { const o = ctl.find((q) => q.label === label && !(q.el ?? q).hidden) ?? ctl.find((q) => q.label === label); o.value = x; o.e?.onChange?.(x); }; return { v, ctl, set, press: (l) => ctl.find((q) => q.label === l).fn(), draw: () => { render(); const r = reads[0](); assert.ok(!/undefined|NaN|null|Infinity|\[object/.test(r + JSON.stringify(legend)), r); assert.ok(r.replace(/[*$]/g, '').length <= 262, `${r.length}: ${r}`); assert.ok(!/\b1 (steps|calls|rounds|lines|pushes)\b/.test(r), r); return { r, legend }; } };
}
test('8.1: every state of the view', () => {
  const P = mount(V.counterViz); for (const k of Object.keys(M.PROGRAMS)) for (const a of [0, 1, 4]) for (const b of [0, 3]) { P.set('program', k); P.set('a at the start', a); P.set('b at the start', b); for (const f of [0, 0.3, 1]) { P.v.S.i = Math.floor(f * (P.v.S.n - 1)); P.draw(); } P.press('◀ one line of the program'); P.draw(); }
  const Q = mount(V.counterViz); Q.set('show', 'chain'); for (let n = 0; n < 5; n++) { Q.set('number of 1s on the tape', n); for (let i = 0; i < Q.v.S.n; i++) { Q.v.S.i = i; Q.draw(); } }
  Q.set('show', 'input'); Q.draw(); for (const p of ['double', 'packed', 'three']) { Q.ctl.filter((c) => c.label === 'program').at(-1).value = p; for (let n = 1; n <= 12; n++) { Q.set('N, put into counter 1 as it is', n); const hit = /a hit/.test(Q.draw().r); assert.equal(hit, p === 'three' || (p === 'double' ? n < 3 : Number.isInteger(Math.log2(n)))); } }
});
test('8.2: every state of the view', () => {
  const P = mount(V.blocksViz); for (const m of ['build', 'unfold']) for (const g of Object.keys(M.STARTS)) for (const h of Object.keys(M.LOOPS)) for (const x of [0, 1, 4]) for (const y of [0, 1, 5]) { P.set('show', m); P.set('f(x, 0) =', g); P.set('f(x, y + 1) =, with z = f(x, y)', h); P.ctl.find((c) => c.label === 'x').value = x; P.set('y', y); for (const i of m === 'build' ? [0] : [0, y, y + 1, 2 * y + 1]) { P.v.S.i = Math.min(i, P.v.S.n - 1); const { r: words, legend } = P.draw(); assert.ok(!/\b1 line wait /.test(words), words); if (m === 'build') assert.equal(legend.some((q) => q[0] === 'purple'), !['succ', 'count'].includes(h)); else assert.equal(legend.some((q) => q[2]?.dot), i > y); } }
  P.set('show', 'search'); for (const t of Object.keys(M.TESTS)) for (const x of [0, 1, 2, 30, 37, 40]) for (const b of [0, 1, 5, 40]) { P.set('look for the least z with', t); P.ctl.filter((c) => c.label === 'x').at(-1).value = x; P.set('bound b', b); const { r, legend } = P.draw(), pass = Array.from({ length: b + 1 }, (_, z) => M.TESTS[t].R(x, z)).filter(Boolean).length; assert.equal(legend.some((q) => q[0] === 'green'), pass > 1); assert.equal(new Set(legend.map((q) => q[0] + JSON.stringify(q[2]))).size, legend.length, 'two entries look the same'); if (/No z at all/.test(r)) for (let z = 0; z < 2000; z++) assert.ok(!M.TESTS[t].R(x, z) || (t === 'root'), `${t} ${x} ${z}`); }
});
test('8.3: every state of the view', () => {
  const P = mount(V.ackermannViz); for (let m = 0; m < 5; m++) for (let n = 0; n < 5; n++) { P.set('m, the row', m); P.set('n, the column', n); for (const f of [0, 0.5, 1]) { P.v.S.i = Math.floor(f * (P.v.S.n - 1)); P.draw(); } }
  P.set('show', 'versions'); for (const k of Object.keys(M.VERSIONS)) for (let m = 0; m < 5; m++) { P.set('version', k); P.set('row to compare', m); const { r, legend } = P.draw(), same = /agree/.test(r); assert.equal(same, m === 0); assert.equal(legend.filter((q) => q?.[2]?.dash).length, m === 0 ? 1 : 0); }
  for (const s of Object.keys(M.SEEDS)) for (const q of s === 'diagonal' ? [[]] : seqs.filter((q, i) => q.length < 3 || i % 7 === 0)) { const R = mount(V.ackermannViz); R.set('show', 'lemma'); R.set('start with f(x) =', s); q.forEach((k) => R.press(M.MOVES[k].name)); const F = M.built(s, q), vals = Array.from({ length: 9 }, (_, x) => F.at(x)); for (let m = 0; m < 12; m++) { R.set('row m to test against', m); const { r } = R.draw(); if (s === 'diagonal') continue; const res = M.tryRow(vals, m), n = (k) => res.filter((z) => z === k).length; if (m >= F.m) assert.ok(!/fails/.test(r), r); assert.equal(/fails/.test(r), n('not') > 0); assert.equal(/stays above f at every/.test(r), n('below') === 9); assert.equal(/No verdict|too large to compare/.test(r), n('open') > 0, r); } }
  { const R = mount(V.ackermannViz); R.set('show', 'lemma'); ['repeat', 'repeat', 'after', 'after'].forEach((k) => R.press(M.MOVES[k].name)); R.set('row m to test against', 0); assert.match(R.draw().r, /Row 0 fails: .* x = 0, 1, …, 8\./); }
  { const R = mount(V.ackermannViz); R.set('show', 'lemma'); R.set('start with f(x) =', 'square'); ['exp', 'exp', 'exp'].forEach((k) => R.press(M.MOVES[k].name)); R.set('row m to test against', 4); assert.match(R.draw().r, /Row 4 fails: .* x = 2/); }
});

test('8.2: the table of values keeps its column heads', () => {
  const words = []; const old = V.blocksViz, viz = (v) => { const st = v.stage; v.stage = (o) => { const s = st(o); s.ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 7.5 }) : k === 'fillText' ? (t) => words.push(String(t)) : () => {}), set: () => true }); return s; }; old(v); };
  const P = mount(viz); for (const h of ['add', 'pow']) { words.length = 0; P.set('f(x, y + 1) =, with z = f(x, y)', h); P.draw(); assert.ok(words.includes('y =') && words.includes('5'), h); if (h === 'pow') assert.ok(words.includes('f(x, y) = a tower of y − 1 copies of x')); }
});
