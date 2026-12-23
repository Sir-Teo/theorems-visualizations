import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/cplx/ch07a.model.shared.js'; import * as V from '../content/cplx/ch07.viz.js'; import chapter from '../content/cplx/ch07.js'; import syllabus from '../content/cplx/syllabus.js';
import { permNaive, permRyser } from '../content/comb/ch03.shared.js'; import { cnfSat } from '../content/cplx/ch02.shared.js';
const item = Object.fromEntries(chapter.items.map((i) => [i.num, i])), text = (n) => [item[n].statement, item[n].idea, item[n].caption, item[n].scope].join('\n'), says = (n, ...parts) => parts.forEach((p) => assert.ok(text(n).includes(p), `${n} says ${p}`));
const brute = (n, cl) => { let c = 0; for (let w = 0; w < 2 ** n; w++) if (cnfSat(cl, [null, ...Array.from({ length: n }, (_, i) => (w >> i) & 1)])) c++; return c; };

test('plan: title, number, kind, name, planned deps', () => {
  const ch = (syllabus.chapters ?? syllabus).find((c) => c.n === 7); assert.equal(chapter.title, ch.title);
  for (const n of ['7.1', '7.2', '7.3', '7.4']) { const p = ch.items.find((r) => r.num === n); assert.equal(item[n].name, p.name); assert.equal(item[n].kind, p.kind); p.deps.forEach((d) => assert.ok(item[n].deps.includes(d))); }
});

test('7.1: typed formulas, DNF counts, independent sets', () => {
  const F = M.countTyped('(a|b|c) & (!a|d) & (!b|!d|e) & (c|!e|f)'); let c = 0; for (let r = 0; r < 64; r++) { const [a, b, C, d, e, f] = Array.from({ length: 6 }, (_, j) => (r >> (5 - j)) & 1); const ok = (a || b || C) && (!a || d) && (!b || !d || e) && (C || !e || f); if (ok) c++; assert.equal(!!F.bits[r], !!ok); } assert.equal(F.count, c); assert.equal(F.running.at(-1), c);
  assert.equal(M.countTyped('a & b & c & d & e & f').first, 63); assert.equal(M.countTyped('a^b^c^d^e^f^g^h').count, 128); assert.equal(M.countTyped('a &').ok, false); assert.equal(M.countTyped('a|b|c|d|e|f|g|h|i|j|k').ok, false); assert.equal(M.countTyped('1').ok, false);
  for (let s = 1; s < 60; s++) for (const k of [2, 3, 5]) { const t = M.randomTerms(s, 8, k), D = M.dnfCount(t); let u = 0; for (let x = 0; x < 256; x++) if (t.some((q) => (x & q.pos) === q.pos && !(x & q.neg))) u++; assert.equal(D.count, u); assert.equal(D.partial.at(-1), u); assert.equal(D.partial[0], 8 * 2 ** (8 - k)); D.partial.forEach((p, i) => assert.ok(i % 2 ? p <= u : p >= u)); // Bonferroni
    // De Morgan: models of the negated CNF
    assert.equal(256 - brute(8, t.map((q) => [...Array(8)].flatMap((_, j) => ((q.pos >> j) & 1 ? [-(j + 1)] : (q.neg >> j) & 1 ? [j + 1] : [])))), u); }
  assert.deepEqual(M.countIndependent(M.chordGraph(18, 0, 1)).prefix.slice(0, 9), [2, 3, 5, 8, 13, 21, 34, 55, 89]); says('7.1', '2,3,5,8,13,21');
  for (const s of [1, 2, 3]) for (const q of [0, 5, 14, 30]) { const g = M.chordGraph(18, q, s), r = M.countIndependent(g); assert.equal(r.count, M.bruteIndependent(g)); assert.equal(g.chords.length, q); }
  assert.ok(M.countIndependent(M.chordGraph(18, 0, 1)).rows.slice(0, 17).every((r) => r === 2));
});

test('7.1: the drawn table, its growth and the printed formula', () => {
  for (const s of [1, 2]) for (const q of [0, 3, 12, 30]) { const g = M.countIndependent(M.chordGraph(18, q, s)); g.tables.forEach((t, i) => { assert.equal(t.length, g.rows[i]); assert.equal(t.reduce((a, r) => a + r[1], 0), g.prefix[i]); assert.ok(t.every(([m]) => (m & ~g.keep[i].reduce((a, k) => a | (1 << k), 0)) === 0)); }); assert.deepEqual(g.tables[17], [[0, g.count]]); }
  const work = Array.from({ length: 31 }, (_, c) => M.countIndependent(M.chordGraph(18, c, 1)).work); assert.ok(work[30] > 20 * work[0]); assert.ok(work.some((w, i) => i && w < work[i - 1])); says('7.1', 'A single new edge can also shrink them', 'usually make the table grow');
  for (const f of ['(a|b|c) & (!a|d) & (!b|!d|e) & (c|!e|f)', 'a -> b -> c', '(a -> b) -> c', '!(a & b) | c ^ d & !!e', 'a <-> (b <-> c)', 'a & (b | c & d) & (e ^ f ^ g)']) { const F = M.countTyped(f), t = M.formulaText(F.ast); assert.deepEqual(M.countTyped(t).bits, F.bits, `${f} printed as ${t}`); }
  assert.equal(M.formulaText(M.countTyped('(a|b|c) & (!a|d)').ast), '(a ∨ b ∨ c) ∧ (¬a ∨ d)');
});

test('7.2: paths and assignments one to one; idle bits; the splits', () => {
  const pop = M.popcount;
  for (let w = 0; w < 32; w++) { const s = w.toString(2).padStart(5, '0'), k = pop(w), want = { one: k, two: (k * Math.max(0, k - 1)) / 2, odd: k ? 2 ** (k - 1) : 0, pair: [0, 1, 2, 3].filter((i) => s[i] === '1' && s[i + 1] === '1').length };
    for (const id of Object.keys(M.NTMS)) { const R = M.matching(id, s, true); assert.equal(R.accepting, want[id], `${id} ${s}`); assert.equal(R.sols.length, R.accepting); assert.equal(new Set(R.match).size, R.accepting); assert.ok(R.match.every((i) => i >= 0 && R.paths[i].accept));
      R.sols.forEach((q, i) => R.paths[R.match[i]].choices.forEach((c, t) => assert.equal(q.choices[t], c ?? 0)));
      const L = M.matching(id, s, false), sum = R.paths.filter((p) => p.accept).reduce((a, p) => a + 2 ** p.choices.filter((c) => c === null).length, 0); assert.equal(L.sols.length, sum); assert.ok(sum <= 62); assert.equal(L.sols.length > 0, R.accepting > 0); assert.ok(L.match.every((i) => i >= 0)); } }
  // the model finder against brute force
  const r = M.coin(5); for (let t = 0; t < 60; t++) { const n = 3 + Math.floor(r() * 7), cl = Array.from({ length: 1 + Math.floor(r() * 14) }, () => Array.from({ length: 1 + Math.floor(r() * 3) }, () => (r() < 0.5 ? 1 : -1) * (1 + Math.floor(r() * n)))); const S = M.models(n, cl); assert.equal(S.length, brute(n, cl)); assert.equal(new Set(S.map(String)).size, S.length); }
  const got = [4, 5, 6, 7].map((k) => { const c = M.extensions(M.split('chain', k)), e = M.extensions(M.split('exact', k)); assert.equal(e.total, 2 ** k - 1); assert.ok(e.list.slice(1).every((l) => l.length === 1)); assert.equal(c.list[0].length + e.list[0].length, 0); assert.ok(c.list.slice(1).every((l) => l.length)); return c.total; });
  assert.deepEqual(got, [24, 82, 280, 956]); says('7.2', '24, 82, 280 and 956', '15, 31, 63 and 127'); assert.equal(M.extensions(M.split('pad')).total, 6);
  for (const kind of ['chain', 'exact']) for (const k of [4, 7]) M.split(kind, k).clauses.forEach((c) => assert.ok(c.length <= 3));
});

test('7.3: the 20 patterns, whole formulas, permanents against other programs', () => {
  let n = 0; for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const p = M.patternValue(a, b); if (!p) continue; n++; assert.equal(p.sum, a === b && a ? 12 : 0); assert.equal(p.plus + p.minus, p.sum); assert.equal(M.per(M.inside(a, b)), p.sum); } assert.equal(n, 20); says('7.3', '20 patterns');
  let bad = 0; for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const p = M.patternValue(a, b, M.unsigned); if (p && p.sum !== (a === b && a ? 12 : 0)) bad++; } assert.ok(bad > 10);
  for (const [k, cl, per, det] of [[3, [[1, 2, 3]], 84, -144], [3, [[1, 2, -3], [-1, 2, 3]], 864, null], [1, [[1, 1, 1]], 12, null], [2, [[1, 1, 2], [-1, -1, 2], [1, 1, -2]], 1728, null], [1, [[1, 1, 1], [-1, -1, -1]], 0, -4032]]) { const S = M.formulaSums(k, cl); assert.equal(S.per, per); if (det !== null) assert.equal(S.det, det); }
  const r = M.coin(8); for (let t = 0; t < 40; t++) { const k = 1 + Math.floor(r() * 3), m = 1 + Math.floor(r() * 3), cl = Array.from({ length: m }, () => Array.from({ length: 1 + Math.floor(r() * 3) }, () => (r() < 0.5 ? 1 : -1) * (1 + Math.floor(r() * k)))), S = M.formulaSums(k, cl); assert.equal(S.per, 12 ** m * brute(k, cl)); assert.equal(S.M.length, k + 7 * m); assert.equal(S.sums.reduce((a, b) => a + b, 0), S.per); S.sums.forEach((q, a) => assert.equal(q, M.satisfies(cl, a).every(Boolean) ? 12 ** m : 0)); }
  for (let t = 0; t < 60; t++) { const k = 2 + Math.floor(r() * 4), A = Array.from({ length: k }, () => Array.from({ length: k }, () => Math.floor(r() * 7) - 3)); assert.equal(M.per(A), permNaive(A).value); assert.equal(M.per(A), permRyser(A).value); assert.equal(M.covers(A).reduce((a, c) => a + c.w, 0), M.per(A)); assert.equal(M.covers(A).reduce((a, c) => a + M.sign(c.p) * c.w, 0), M.det(A) + 0); assert.equal(M.ryserGray(A).value, M.per(A)); assert.equal(M.plusMinus(A).value, M.per(A)); if (k < 5) assert.equal(M.det(M.latticeMatrix(A)) * (-1) ** (k - 1) + 0, M.per(A) + 0); }
  let Q = 2n * 3n ** 8n; for (let i = 2n; i <= 8n; i++) Q *= i; assert.equal((Q + 1n).toString(2).length, 29); says('7.3', '29 bits');
  assert.equal(M.parseClauses('1 2 -3, -1 2 3').ok, true); for (const s of ['', '4', '1,,2', '1 2 3 1', '1,2,3,1', 'x']) assert.equal(M.parseClauses(s).ok, false);
});

test('7.4: row step, operation counts, times', () => {
  const r = M.coin(3); for (let t = 0; t < 80; t++) { const n = 2 + (t % 3), A = Array.from({ length: n }, () => Array.from({ length: n }, () => Math.floor(r() * 8) - 3)), q = (Math.floor(r() * 25) - 12) / 4, S = M.twoSums(M.addRow(A, q)); assert.equal(S.det + 0, M.det(A) + 0); assert.equal(S.per, M.per(A) + q * M.per(A.map((x, i) => (i === 1 ? A[0] : x)))); assert.equal(S.terms.length, [2, 6, 24][n - 2]); }
  const ones = Array.from({ length: 10 }, () => Array(10).fill(1)), a = M.ryserGray(ones), b = M.plusMinus(ones); assert.deepEqual([a.value, a.mul, a.add], [3628800, 9207, 11253]); assert.deepEqual([b.value, b.mul, b.add], [3628800, 4608, 5711]); assert.equal(M.gaussWork(10), 339); says('7.4', '32,659,200', '9,207', '4,608', '339');
  for (const n of [2, 5, 10, 14]) { const w = M.work(n); assert.ok(Math.abs(10 ** w.gauss / M.gaussWork(n) - 1) < 1e-9); } assert.ok(Math.abs(10 ** M.work(10).expand / 32659200 - 1) < 1e-9);
  const q = M.TIANHE.slice(1).map((x, i) => x[1] / M.TIANHE[i][1]); assert.equal(Math.min(...q).toFixed(2), '1.93'); assert.equal(Math.max(...q).toFixed(2), '2.14'); says('7.4', '1.93 to 2.14');
});

/** Run a view without a browser: finite numbers, dots on the panel, legend colours drawn, a short clean readout. */
function run(viz) {
  const ctl = {}, share = {}, used = new Set(); let draw, read, rows = []; const deep = (x) => { if (typeof x === 'number') assert.ok(Number.isFinite(x), 'not finite'); else if (Array.isArray(x)) x.forEach(deep); };
  const stage = (o) => { const el = { style: {} }, s = { o, el, view: [o.x, o.y], width: 600, height: o.height ?? 310 }; return new Proxy(s, { get: (t, k) => { if (k in t) return t[k]; const [vx, vy] = t.view; if (k === 'X') return (x) => ((x - vx[0]) / (vx[1] - vx[0])) * 600; if (k === 'Y') return (y) => ((vy[1] - y) / (vy[1] - vy[0])) * t.height; if (k === 'setView') return (x, y) => { deep([x, y]); assert.ok(x[1] > x[0] && y[1] > y[0]); t.view = [x, y]; }; if (['onClick', 'setTicks', 'setTitle', 'setLabels'].includes(k)) return () => {};
    return (...a) => { deep(a.filter((q) => typeof q === 'number' || Array.isArray(q))); assert.notEqual(el.style.display, 'none', `${o.title} is hidden`); const st = a.find((q) => q && typeof q === 'object' && !Array.isArray(q)) ?? {};
      if (k === 'dot') { const e = 1e-9; assert.ok(a[0] >= t.view[0][0] - e && a[0] <= t.view[0][1] + e && a[1] >= t.view[1][0] - e && a[1] <= t.view[1][1] + e, `${o.title}: dot off the panel ${a[0]} ${a[1]}`); }
      if (k !== 'text') { used.add(st.color); used.add(st.fill); } }; } }); };
  const add = (l, value, extra) => (ctl[l] = { value, el: {}, set(x) { this.value = x; }, ...extra });
  viz({ stage, invalidate: () => {}, onCleanup: () => {}, input: (l, x) => add(l, x), toggle: (l, x) => add(l, x), select: (l, o, x, q = {}) => add(l, x, { options: o.map((y) => y.value ?? y), pick(y) { this.value = y; q.onChange?.(y); } }), slider: (l, min, max, x, o = {}) => (o.fmt?.(x), 1) && add(l, x, { min, max, fmt: o.fmt, drag(y) { this.value = y; o.onChange?.(y); } }), button: (l, f) => add(l, null, { press: f }), shareState: (k, o) => { share[k] = o; }, legend: (r) => { rows = r; }, readout: (f) => { read = f; }, render: (f) => { draw = f; } });
  return { ctl, share, go() { used.clear(); draw(); const out = read(); assert.ok(!/NaN|undefined|Infinity|null|−0\b(?!\.)/.test(out), out); assert.ok(out.replace(/\*\*|\$[^$]*\$/g, 'xxxx').length <= 262, `${out.length}: ${out}`); for (const [c, l] of rows) assert.ok(used.has(c), `legend "${l}" (${c}) is not drawn: ${out}`); const lab = rows.map((x) => x[0] + (x[2]?.area ? 'a' : x[2]?.dot ? 'd' : 'l')); assert.equal(new Set(lab).size, lab.length, 'two like swatches ' + lab); Object.values(ctl).forEach((c) => c.fmt?.(c.value)); return out; } };
}
test('7.1 view', () => {
  const R = run(V.classViz), c = R.ctl; R.go();
  for (const f of ['a', 'a & !a', 'a | !a', 'a & b & c & d & e & f', 'a^b^c^d^e^f^g^h^i^j', '(a', 'a | b']) for (const k of [0, 1, 2, 3, 1024]) { c.formula.value = f; c['assignments checked'].value = k; const o = R.go(); if (f === '(a') assert.match(o, /Not a formula yet/); }
  c.show.value = 'dnf'; R.go(); for (const s of [1, 5, 77]) for (const m of [1, 2, 8]) for (const k of [2, 3, 5]) { R.share['terms seed'].set(s); c['terms m'].value = m; c['literals per term'].value = k; c['term outlined'].value = 8; R.go(); }
  c.show.value = 'path'; R.go(); for (const e of [0, 1, 7, 30]) for (const s of [1, 2, 17, 18]) { c['extra edges'].value = e; c['vertices done'].value = s; R.go(); }
});
test('7.2 view', () => {
  const R = run(V.pathsViz), c = R.ctl; const out = R.go(); assert.match(out, /3 accepting paths\*\* of 4/); c['set idle choice bits to 0'].value = false; assert.match(R.go(), /56 satisfying/); R.go();
  for (const m of c.machine.options) for (let w = 0; w < 32; w++) for (const t of [true, false]) for (const s of [1, 62]) { c.machine.value = m; c['input word'].value = w; c['set idle choice bits to 0'].value = t; c.assignment.value = s; R.go(); }
  // the caption's order: 00000 has one rejected run; 10110 without tidy bits has several partners for every accepting path of every machine
  c['set idle choice bits to 0'].value = true; c['input word'].value = 0; for (const m of c.machine.options) { c.machine.value = m; assert.match(R.go(), /\*\*0 accepting paths\*\* of 1/); const Q = M.matching(m, '10110', false); Q.paths.forEach((p, i) => { if (p.accept) assert.ok(Q.match.filter((x) => x === i).length > 1); }); assert.ok(Q.accepting > 0); }
  c.show.value = 'split'; for (const kd of c.replacement.options) for (const k of [4, 5, 6, 7]) for (const x of [0, 1, 7, 127]) for (const z of [0, 1, 15]) { c.replacement.value = kd; c['literals k in the clause'].value = k; c['setting of the x'].value = x; c['setting of the z'].value = z; const o = R.go(); }
});
test('7.3 view', () => {
  const R = run(V.gadgetViz), c = R.ctl; R.go(); for (const s of ['1', '-1', '1, -1', '1 2 3', '1 2, -1 2, 1 -2', '3 3 3, 2', '1 2 3, 1 2 3, 1 2 3', 'x']) for (const w of [0, 1, 7]) { c.clauses.value = s; c.assignment.value = w; const o = R.go(); }
  c.show.value = 'gadget'; for (const p of [false, true]) for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c['make every entry positive'].value = p; c['inputs used from outside'].value = i; c['outputs used'].value = j; const o = R.go(); }
  c.show.value = 'covers'; R.go(); const keep = R.share.matrix.get(); assert.ok(R.share.matrix.validate(keep)); for (const fill of [0, 1, -3, 3]) { R.share.matrix.set(keep.map((r) => r.map(() => fill))); c.cover.value = 24; R.go(); } R.share.matrix.set(keep.map((r, i) => r.map((_, j) => (i === j ? 2 : 0)))); R.go(); assert.ok(!R.share.matrix.validate([[1]]));
  R.share.matrix.set(keep); c.row.value = 1; c.column.value = 2; c.entry.drag(-3); assert.equal(R.share.matrix.get()[0][1], -3);
});
test('7.4 view', () => {
  const R = run(V.detViz), c = R.ctl; R.go(); const keep = R.share.matrix.get(); for (const n of ['2', '3', '4']) for (const fill of [null, 0, -3, 4]) for (const t of [-3, -0.25, 0, 1, 3]) for (const md of ['sums', 'lattice']) { c.rows.value = n; if (fill === null) R.share.matrix.set(keep); else R.share.matrix.set(keep.map((r) => r.map(() => fill))); c['add t × row 1 to row 2'].value = t; c.path.value = 24; c.show.value = md; const o = R.go(); }
  c.show.value = 'work'; for (let n = 5; n <= 60; n++) { c['matrix size n'].value = n; const o = R.go(); }
});
test('7.4: a Gray-code Ryser sum in doubles loses digits as the text says', () => {
  const err = (n) => { let sum = 0, tot = 0, f = 1, g = 0; for (let i = 2; i <= n; i++) f *= i; for (let k = 1; k < 2 ** n; k++) { const j = 31 - Math.clz32(k & -k); g ^= 1 << j; sum += (g >> j) & 1 ? 1 : -1; let p = sum; for (let i = 1; i < n; i++) p *= sum; tot += (n - M.popcount(g)) % 2 ? -p : p; } return Math.abs(tot / f - 1); };
  const a = err(10), b = err(20); assert.ok(a < 1e-11 && b > 1e-8 && b < 1e-5, `${a} ${b}`); says('7.4', 'about 10% at $n=30$', '1408', 'polynomially many bits', '$n\\ge4$'); // n = 30 was run once in C: relative error 0.096
});
