import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/ethics/ch01a.model.shared.js'; import ch from '../content/ethics/ch01.js'; import syllabus from '../content/ethics/syllabus.js';
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`), text = Object.fromEntries(ch.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')]));
/** A readout is short, ends its sentences and holds no broken value. */
const good = (s, most = 300) => { assert.ok(s.length <= most, `${s.length}: ${s}`); assert.ok(!/undefined|NaN|null|\bInfinity\b|  /.test(s), s); assert.ok(s.split('\n').length <= 3 && /[.?*]$/.test(s), s); assert.ok(!/['"]/.test(s), s); assert.ok(!/\b1 (deeds|cases|exceptions|verdicts|pairs)\b/.test(s), s); };

test('frozen fields follow the syllabus', () => { const c = syllabus.chapters.find((x) => x.n === 1); assert.equal(ch.title, c.title); for (const it of ch.items) { const s = c.items.find((x) => x.num === it.num); assert.equal(it.kind, s.kind); assert.equal(it.name, s.name); assert.deepEqual(it.deps, s.deps); } });
test('1.1: arguments', () => {
  assert.equal(M.ARGUMENTS.length, 10);
  M.ARGUMENTS.forEach((a, i) => { if (a.second) { assert.ok(M.argue(i, 'none').valid); return; } assert.deepEqual(M.BRIDGES.map((b) => M.argue(i, b).valid), [false, true, false, true]); for (const b of M.BRIDGES) assert.equal(M.argue(i, b).rows.filter((r) => r.bad).length, M.argue(i, b).valid ? 0 : 1); });
  for (let i = 0; i < 10; i++) for (const b of M.BRIDGES) for (let m = 0; m < 256; m++) for (let y = 0; y < 8; y++) { const z = M.argue(i, b), yes = { F: !!(y & 1), step: !!(y & 2), G: !!(y & 4) }, s = M.sayArgument(i, b, { F: m & 3, step: (m >> 2) & 3, C: (m >> 4) & 3, G: m >> 6 }, yes); good(s); assert.equal(s.includes('You accept every premise'), z.valid && z.prem.every((p) => yes[p.id === 'second' ? 'F' : p.id])); assert.equal(s.startsWith('**Valid'), M.argue(i, b).valid); }
});
test('1.1: the condition must be accepted and marked too', () => {
  const m = { F: 1, step: 1, G: 0, C: 2 }, y = { F: true, step: true, G: false }; assert.match(M.sayArgument(3, 'narrowG', m, y), /so far you do not[^]*One sentence is not marked/); assert.match(M.sayArgument(3, 'narrowG', { ...m, G: 2 }, { ...y, G: true }), /You accept every premise[^]*through a premise that already judges/); assert.match(M.sayArgument(3, 'narrow', m, y), /By your marks/);
});
test('1.1: facts that can be true together leave every ought idle', () => {
  for (const a of M.LAW_A) for (const b of M.LAW_B) for (const c of M.LAW_C) { const z = M.law(a.value, b.value, c.value); good(M.sayLaw(a.value, b.value, c.value)); if (z.facts) assert.equal(z.valid, z.validSwapped); }
  // the law itself, for every premise set over two facts and every conclusion over two facts and one ought
  let valid = 0, pairs = 0; for (let p = 1; p < 16; p++) for (let q = 0; q < 256; q++) { pairs++; const open = [0, 1, 2, 3].filter((f) => (p >> f) & 1), v = open.every((f) => (q >> (2 * f)) & 1 && (q >> (2 * f + 1)) & 1); if (v) valid++; const direct = open.every((f) => [0, 1].every((s) => (q >> (2 * f + s)) & 1)), flipped = open.every((f) => [0, 1].every((s) => (q >> (2 * f + 1 - s)) & 1)); assert.equal(direct, flipped); }
  assert.equal(pairs, 3840); assert.equal(valid, 369);
  const t = M.law('TS', 'nT', 'S'); assert.ok(t.valid && !t.validSwapped && !t.facts); const w = M.law('T', 'none', 'TS'); assert.ok(w.valid && w.validSwapped && w.facts); assert.ok(!M.law('T', 'nT', 'S').consistent);
});
test('1.2: exceptions', () => {
  assert.deepEqual([0, 1, 2, 3, 5, 10, 16, 32].map(M.fits), [1, 33, 529, 5489, 242825, 107594213, 2448023843, 2 ** 32]); assert.equal(Math.round(100 * M.share(16)), 57); for (const n of ['107,594,213', '33 of them', '529', '57%', '4{,}294{,}967{,}296']) assert.ok(text['1.2'].includes(n), n);
  for (let f = 0; f < 5; f++) assert.equal(M.audit([100 + f], {}).covered, 16); assert.equal(M.audit([1], {}).covered, 1); assert.equal(M.audit([100, 101], {}).covered, 24);
  const g = M.rng(4); for (let n = 0; n < 4000; n++) { const list = [...new Set(Array.from({ length: Math.floor(g() * 5) }, () => (g() < 0.5 ? Math.floor(g() * 32) : 100 + Math.floor(g() * 5))))], said = {}; for (let k = Math.floor(g() * 6); k > 0; k--) said[Math.floor(g() * 32)] = g() < 0.5 ? 'wrong' : 'fine'; const c = Math.floor(g() * 32), s = M.sayCase(c, list, said); good(s); assert.equal(s.startsWith('**Conflict'), !!said[c] && said[c] !== M.ruleSays(list, c)); }
  assert.deepEqual(Object.keys(M.WORDINGS).map((w) => M.stretch(w, []).text.map((i) => i + 1)), [[1], [5], [5], [], []]); assert.notDeepEqual(M.stretch('hand', []).rule, M.stretch('exact', []).rule);
  for (const w of Object.keys(M.WORDINGS)) for (let n = 0; n < 243; n++) good(M.sayStretch(w, [0, 1, 2, 3, 4].map((i) => ['', 'aside', 'keep'][Math.floor(n / 3 ** i) % 3])));
});
test('1.2: a list of single cases teaches nothing about new ones', () => {
  for (let q = 0; q <= 50; q += 5) { const z = M.newCases(q / 100); z.list.forEach((x) => near(x, 0.5, 0.06)); z.rule.forEach((x) => assert.ok(x >= 0 && x <= 1)); for (let m = 0; m < 32; m++) for (const k of [0, 1, 5, 32]) good(M.sayNew(z, m, q / 100, k), 360); if (q === 0) assert.ok(z.rule[10] > 0.97); if (q === 50) z.rule.forEach((x) => near(x, 0.5, 0.06)); }
  // too few cases and too much noise are two different causes
  for (const q of [30, 35, 40]) { const z = M.newCases(q / 100); for (let m = 0; m < 32; m++) { const s = M.sayNew(z, m, q / 100, 5); assert.equal(s.includes('Too little has been judged'), m < 5, `${q}% ${m}`); if (q === 40 && m >= 5) assert.match(s, /helps only a little/); } } assert.ok(Math.max(...M.newCases(0.4, 6000, 5).rule.map((x) => x - 0.5)) < 0.06);
  const a = M.newCases(0.1, 800, 7), b = M.newCases(0.1, 6000, 99); for (let m = 0; m < 24; m++) near(a.rule[m], b.rule[m], 0.03);
});
test('1.3: tests and speakers', () => {
  const s = (w, k) => M.survey(w, k); assert.deepEqual([s('cruel', 0).least, s('cruel', 0).top, s('cruel', 0).lo, s('cruel', 0).hi, s('cruel', 0).whole], [0, 1, 1, 1, 1]); assert.deepEqual(M.THICK.cruel.deeds[8].t, M.THICK.cruel.deeds[4].t); assert.equal(s('thrifty', 0).whole, 0);
  assert.ok(M.THICK.thrifty.deeds.every((d) => d.use[0] === d.use[1])); assert.notEqual(M.THICK.thrifty.sign[0], M.THICK.thrifty.sign[1]); for (const w of ['cruel', 'brave']) { const d = M.THICK[w].deeds.filter((x) => x.use[0] !== x.use[1]); assert.ok(d.length); assert.ok(d.every((x) => x.use[1])); }
  for (const w of Object.keys(M.THICK)) { assert.equal(M.THICK[w].deeds.length, 12); for (const k of [0, 1]) { const z = s(w, k); assert.equal(M.misses(w, k, z.simplest, 0, 8), z.least); for (const t of M.ALL_TESTS) for (const f of [true, false]) for (const g of [-1, 0, 1]) { const r = M.sayThick(w, k, t, f, g); good(r); assert.equal(r.includes('No test of this kind does better'), !f && M.misses(w, k, t, 0, 8) === z.least); } } }
});
test('1.3: onipa', () => { for (const u of Object.keys(M.USES)) for (const s of ['human', 'moral']) for (const w of ['gyekye', 'wiredu']) { good(M.sayOnipa(u, s, w), 320); if (s === 'moral') { assert.equal(M.onipa(u, s, w).rows[0], 'yes'); assert.equal(M.onipa(u, s, w).rows[3], 'yes'); } assert.ok(M.onipa(u, s, w).rows.every((r) => M.STATUS[r])); } });
test('1.4: schemes', () => {
  const five = Array.from({ length: 9 }, (_, c) => M.classAt('five', c)); assert.equal(five.filter((x) => x !== 'none').length, 5); assert.equal(new Set(five).size, 6); five.forEach((k, c) => { const b = M.classAt('boxes', c); if (k === 'required') assert.equal(b, 'required'); else if (k === 'forbidden') assert.equal(b, 'forbidden'); else if (k !== 'none') assert.equal(b, 'optional'); });
  assert.equal(M.classAt('boxes', M.cellOf(-1, -1)), 'clash'); for (let c = 0; c < 9; c++) assert.equal(M.cellOf(...M.ofCell(c)), c); assert.equal(M.DEEDS.length, 20);
  const [a, b] = [M.READERS.first, M.READERS.second]; assert.ok(a.length === 20 && b.length === 20); for (const i of [7, 8, 19]) assert.notEqual(a[i], b[i]);
  const g = M.rng(2); for (let n = 0; n < 3000; n++) { const p = Array.from({ length: 20 }, () => (g() < 0.3 ? -1 : Math.floor(g() * 9))); for (const s of Object.keys(M.SCHEMES)) { good(M.sayBoard(p, s, Math.floor(g() * 20)), 340); if (s === 'five') assert.equal(M.board(p, s).merged, 0); } }
  for (let c = 0; c < 9; c++) { const [x, y] = M.ofCell(c); assert.equal(M.classAt('urmson', c), x === 1 && y !== -1 ? 'beyond' : M.classAt('boxes', c)); } for (const r of Object.values(M.READERS)) assert.equal(M.board(r, 'urmson').out.length, 0);
});
test('1.4: duty and cost', () => {
  for (let i = 0; i <= 100; i += 5) for (let j = 0; j <= 100; j += 5) { const g = i / 10, c = j / 10; assert.equal(M.due('best', g, c, 0) === 'optional', i === j); for (const k of [0, 2.5, 10]) { good(M.sayDue('best', g, c, k)); good(M.sayDue('limit', g, c, k)); if (k === 10) assert.notEqual(M.due('limit', g, c, k), 'beyond'); if (k === 0 && c > 0) assert.notEqual(M.due('limit', g, c, k), 'required'); } }
  assert.equal(M.due('limit', 7, 5, 2.5), 'beyond'); assert.equal(M.due('best', 7, 5, 0), 'required'); assert.equal(M.due('best', 2, 8, 0), 'against');
});
test('texts: curly quotes, comma thousands', () => { for (const it of ch.items) for (const t of [it.statement, it.idea, it.caption, it.scope]) assert.ok(!/\w'\w|"/.test(t), t.match(/.{0,10}["'].{0,10}/)?.[0]); });
