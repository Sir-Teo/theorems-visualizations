import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/ethics/ch01b.model.shared.js'; import * as D from '../content/ethics/ch01b.data.shared.js'; import chapter from '../content/ethics/ch01-b.js'; import syllabus from '../content/ethics/syllabus.js';
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((q) => assert.ok(text[n].includes(q), `${n} says ${q}`));
let longest = 0; const fine = (s) => { longest = Math.max(longest, s.length); assert.ok(s.length <= 330, `${s.length}: ${s}`); assert.ok(s.split('\n').length <= 3); assert.ok(!/NaN|undefined|null|['"]|\b1 (lines|texts|reform)\b/.test(s), s); return s; };
const W3 = [1, 0, -1];

test('plan: names, kinds, deps; part file exports no title', () => { const plan = syllabus.chapters.find((c) => c.n === 1); assert.deepEqual(chapter.items.map((i) => i.num), ['1.5', '1.6', '1.7', '1.8']); assert.equal(chapter.title, undefined); for (const it of chapter.items) { const p = plan.items.find((q) => q.num === it.num); assert.equal(it.name, p.name); assert.equal(it.kind, p.kind); for (const d of p.deps) assert.ok(it.deps.includes(d)); } });
test('texts use curly quotes only', () => { for (const [n, t] of Object.entries(text)) assert.ok(!/["']/.test(t.replace(/\$[^$]*\$/g, '')), n); });
test('1.5: nine meetings, counted against the fact file', () => {
  const count = (r) => { const c = {}; for (const a of W3) for (const b of W3) { const o = M.outcome(r, a, b); c[o] = (c[o] ?? 0) + 1; } return c; };
  assert.deepEqual(count('do'), { fits: 4, forced: 1, silent: 4 }); assert.deepEqual(count('not'), { silent: 4, fits: 4, withheld: 1 }); assert.deepEqual(count('their'), { fits: 9 }); assert.equal(count('both').silent, 2);
  for (const want of [0, 3, 50, 90, 100]) for (const mind of [0, 40, 100]) for (const r of Object.keys(M.WORDINGS)) { const m = M.meetings(r, want, mind); near(Object.values(m).reduce((a, b) => a + b), 1); assert.ok(Object.values(m).every((x) => x >= 0)); if (mind === 0) { near(M.meetings('do', want, 0).forced, (want / 100) * (1 - want / 100)); near(M.meetings('not', want, 0).withheld, (want / 100) * (1 - want / 100)); } for (const a of W3) for (const b of W3) fine(M.tasteRead(r, a, b, want, mind)); }
  near(M.meetings('do', 90, 0).forced, 0.09); near(M.meetings('do', 50, 0).forced, 0.25); says('1.5', 'from 9% to 25%');
});
test('1.5: cases and sorting', () => {
  const says4 = (i) => M.ruleKeys.map((k) => M.advice(k, M.CASES[i])); assert.deepEqual(says4(1), ['do', 'silent', 'leave', 'leave']); assert.deepEqual(says4(3), ['silent', 'leave', 'leave', 'weigh']); assert.deepEqual(says4(4), ['do', 'silent', 'do', 'weigh']);
  const marks = Array.from({ length: 20 }, (_, i) => i % 3); for (let i = 0; i < 5; i++) for (const k of M.ruleKeys) { fine(M.caseRead(i, k, marks)); fine(M.caseRead(i, k, Array(20).fill(0))); }
  for (let i = 0; i < 7; i++) for (const k of ['none', 'do', 'not', 'love', 'like']) { const s = Array(7).fill('none'); s[i] = k; fine(M.sortRead(i, s)); }
});
test('1.6: the circle needs all three lines', () => {
  for (const first of ['holy', 'loved', 'open']) for (const second of [true, false]) for (const same of [true, false]) { const s = { first, second, same }; assert.equal(M.reasons(s).circle, first === 'holy' && second && same); fine(M.stepRead({ ...s, loops: false })); fine(M.stepRead({ ...s, loops: true })); }
  assert.match(M.stepRead({ first: 'open', second: true, same: true }), /settle it/); assert.match(M.stepRead({ first: 'open', second: false, same: true }), /no answer/);
});
test('1.6: the table does what caption and idea promise', () => {
  const st = (r, w) => M.OBJECTIONS.map((_, k) => M.objection(r, w, k)[0]); assert.equal(st('all', 1)[1], 'reply'); assert.equal(st('all', 2)[1], 'bites'); assert.deepEqual([st('all', 2)[2], st('duty', 2)[2], st('all', 2)[4], st('duty', 2)[4]], ['bites', 'gone', 'gone', 'bites']);
  for (const r of ['all', 'duty']) assert.deepEqual([0, 1, 2, 3].map((w) => st(r, w)[3]), ['reply', 'gone', 'bites', 'bites']); assert.match(M.objection('all', 0, 3)[1], /count only what all of them love/);
  for (let w = 0; w < 4; w++) { assert.deepEqual(st('sees', w), ['gone', 'gone', 'gone', 'gone', 'bites']); for (const r of Object.keys(M.ROADS)) for (let k = 0; k < 5; k++) fine(M.forkRead(r, w, k)); }
  const yn = ['any', 'yes', 'no']; for (const a of yn) for (const b of yn) for (const c of yn) for (let i = 0; i < 7; i++) fine(M.voiceRead([a, b, c], i)); assert.deepEqual(M.VOICES.filter((q) => M.agrees(q, ['yes', 'yes', 'any'])).map((q) => q.name), ['al-Ghazālī, in law', 'Adams, Alston']);
});
test('1.7: kappa against published and textbook values', () => {
  assert.equal(M.TOTAL, 1426); const g = M.fair(22); near(g.po, 0.8703, 5e-5); near(g.pe, 0.8493, 5e-5); near(g.kappa, 0.139, 5e-4); near(M.kappaOf([[81, 9], [9, 1]]).kappa, 0, 1e-12); near(M.kappaOf([[3, 1, 0, 0], [0, 3, 1, 0], [0, 0, 3, 1], [1, 0, 0, 3]]).kappa, 2 / 3); assert.equal(M.kappaOf([[5, 0], [0, 0]]).kappa, null); near(D.SEVEN.same / D.SEVEN.all, 0.872, 5e-4);
  let top = 0; for (let a = 0; a <= M.BOTHMAX; a += 1) { const q = M.fair(a); near(q.po, g.po); top = Math.max(top, q.kappa); } near(top, 0.74, 5e-3); assert.ok(M.fair(0).kappa < 0 && M.fair(M.BOTHMAX).kappa < 0); for (const a of [0, 1, 22, 620, 1240, 1241]) fine(M.rareRead(a)); says('1.7', '0.14', '87.0%', '185', '0.74');
});
test('1.7: the sixteen lines', () => {
  assert.equal(D.LINES.length, 16); assert.equal(D.LINES.filter((l) => l.side === 1).length, 8); assert.equal(D.LINES.filter((l) => l.side === -1).length, 8); assert.ok(D.LINES.filter((l) => l.code === 'word').every((l) => l.side === 1)); assert.equal(D.LINES.filter((l) => l.code === 'word').length, 3); assert.deepEqual([5, 12, 15].map((i) => D.LINES[i - 1].who), ['Lord Henley', 'Sir Peter Rawlinson', 'Viscount Norwich']);
  const m = M.agreement(M.MACHINE, M.OURS); assert.equal(m.same, 13); assert.ok(m.kappa > 0.6); const none = Array(16).fill('none'), some = none.map((_, i) => (i < 3 ? 'fact' : 'none')); for (let i = 0; i < 16; i++) for (const w of ['you', 'machine', 'both']) for (const c of [none, some, M.OURS, Array(16).fill('fact')]) fine(M.codeRead(i, c, w)); assert.equal(M.agreement(M.OURS, M.OURS).kappa, 1); near(m.kappa, 0.74, 5e-3); says('1.7', '0.74 is no test', 'one try in six', '“figures”, “statistic”, “deterrent” or “effect”', '“punishment”, “retribution”, “vengeance” or “definition”', '“wrong”, “right”, “moral” or “justice”'); assert.deepEqual(M.OURS.flatMap((c, i) => (c === 'weight' && M.MACHINE[i] === 'weight' ? [i + 1] : [])), [9]);
  const tries = Array.from({ length: 999 }, (_, s) => M.agreement(M.OURS.map((_, n) => { const x = Math.sin((s + 1) * 127.1 + n * 311.7) * 43758.5453; return M.codeKeys[Math.floor((x - Math.floor(x)) * 4)]; }), M.OURS).kappa); near(tries.filter((x) => Math.abs(x) >= 0.2).length / 999, 1 / 6, 0.02);
  let sum = 0; for (let s = 0; s < 4000; s++) sum += M.agreement(M.OURS.map((_, i) => M.codeKeys[Math.floor(4 * ((Math.sin(s * 16 + i + 1) * 43758.5453) % 1 + 1) % 4)]), M.OURS).kappa; near(sum / 4000, 0, 0.02);
});
test('1.7: evidence moves belief, not weight', () => {
  const S = (k, e, t, d = M.DISPUTES[k]) => M.settle(k, e, t, ...d.needs); assert.equal(S('fact', 12, 30).same, false); assert.equal(S('fact', 12, 70).same, false); assert.equal(S('fact', 12, 80).same, true); assert.equal(S('weight', 12, 100).same, false); assert.equal(S('value', 30, 100).same, false); assert.equal(S('word', 12, 0).same, true);
  for (const k in M.DISPUTES) for (const e of [0, 12, 15, 30]) for (const t of [0, 30, 100]) for (const a of [0, 15, 40]) for (const b of [0, 15, 40]) { const s = M.settle(k, e, t, a, b); if (t === 100 && a === b && k !== 'value') assert.ok(s.same); assert.equal(Math.sign(Math.round(1000 * s.xa) - 100 * a), s.a); const r = fine(M.settleRead(k, e, t, a, b)), end = M.settle(k, e, 100, a, b); if (s.same) assert.ok(!/still/.test(r), r); assert.equal(/They vote alike now/.test(r), s.same && !end.same, r); }
  assert.match(M.settleRead('fact', 12, 30, 15, 0), /alike now[^]*would part/);
});
test('1.8: four worlds break six steps; none is broken wrongly', () => {
  const found = M.STEPS.map((_, i) => M.WORLDS.some((w) => M.broken(w)[i])); assert.ok(found.every(Boolean)); assert.equal(M.broken(M.WORLDS[0]).filter(Boolean).length, 2);
  for (let k = 0; k < 4096; k++) { const b = (n) => Array.from({ length: 7 }, (_, i) => !!((Math.imul(k + 1, 2654435761 + n * 40503) >>> (i + 9)) & 1)), w = { hill: b(1), shore: b(2), one: b(3), rel: k % 2 === 1 }, c = M.claims(w); assert.equal(c.D, w.hill.slice(0, 6).filter((x, i) => x !== w.shore[i]).length >= 4); M.STEPS.forEach(([p, q], i) => assert.equal(M.broken(w)[i], c[p] && !c[q])); fine(M.worldRead(w, found)); fine(M.worldRead(w, M.broken(w))); }
});
test('1.8: reformer and levels', () => {
  assert.deepEqual([M.reform(50, 'for', true).most, M.reform(51, 'for', true).most], [-1, 1]); for (const n of [1, 5, 49, 50, 51, 99]) for (const d of ['for', 'silent', 'against']) for (const o of [true, false]) fine(M.reformRead(n, d, o));
  assert.deepEqual([0, 1, 2].map(M.depthCount), [{ differ: 4, known: 5 }, { differ: 2, known: 4 }, { differ: 2, known: 4 }]); for (let i = 0; i < 5; i++) for (let l = 0; l < 3; l++) fine(M.depthRead(i, l)); assert.deepEqual(D.TROLLEY.map((x) => x[1]), [81, 72, 51]); assert.match(M.depthRead(4, 1), /cannot be compared/); console.log('longest readout', longest);
});
