import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/film/ch01a.model.shared.js'; import ch from '../content/film/ch01.js'; import syllabus from '../content/film/syllabus.js';
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`), text = Object.fromEntries(ch.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')]));
const good = (s, most = 330) => { assert.ok(s.length <= most, `${s.length}: ${s}`); assert.ok(!/undefined|NaN|null|Infinity|  |\.\.|\?\./.test(s), s); assert.ok(s.split('\n').length <= 3 && /[.?*]$/.test(s), s); assert.ok(!/['"]/.test(s), s); assert.ok(!/\b1 (events|answers|records|frames|days)\b|of the 1 |\.”\./.test(s), s); };
const marks = M.EVENTS.map((e) => e.marks), id = (n) => M.EVENTS.findIndex((e) => e.name === n);

test('frozen fields follow the syllabus', () => { const c = syllabus.chapters.find((x) => x.n === 1); assert.equal(ch.title, c.title); for (const it of ch.items) { const s = c.items.find((x) => x.num === it.num); assert.equal(it.kind, s.kind); assert.equal(it.name, s.name); assert.deepEqual(it.deps, s.deps); } });
test('texts: curly quotes, no long sums', () => { for (const [n, t] of Object.entries(text)) assert.ok(!/\w'\w|"/.test(t.replace(/\$[^$]*\$/g, '')), `${n} ${t.match(/.{0,10}["'].{0,10}/)?.[0]}`); });
test('1.1: the four tests on the table', () => {
  assert.equal(marks.length, 20); assert.ok(marks.every((m) => M.tidy(m) === m)); const n = (k, know) => marks.filter((m) => M.judge(m, know)[k]).length; assert.deepEqual(['brook', 'bentley', 'treaty', 'routine'].map((k) => n(k)), [16, 6, 10, 15]);
  assert.deepEqual(M.judge(marks[id('a con man posing as a policeman')]), { brook: true, bentley: true, treaty: false, routine: true }); assert.ok(!M.judge(marks[4], true).brook && !M.judge(marks[4], true).bentley); assert.ok(Object.values(M.judge(marks[id('children playing shop, alone')])).every((x) => !x));
  assert.deepEqual(M.judge(M.tidy(marks[0] & ~1)), { brook: false, bentley: false, treaty: true, routine: true });
  for (let i = 0; i < 20; i++) for (let m = 0; m < 32; m++) for (const k of [false, true]) good(M.sayEvent(i, M.tidy(m), k));
});
test('1.1: longer lists admit no more; the floor is the least over ALL rules', () => {
  for (let a = 0; a < 32; a++) for (let b = 0; b < 32; b++) if ((a & b) === a) for (let m = 0; m < 32; m++) assert.ok(!M.passes(m, b) || M.passes(m, a));
  const z = M.clashes(marks, M.READER, 4, 'all'); assert.equal(z.floor, 2); assert.equal(M.closest(marks, M.READER).n, 3); const busk = [...marks]; busk[8] |= 1; assert.equal(M.clashes(busk, M.READER, 4, 'all').floor, 1);
  // brute force: every rule is a set of mark patterns; choose the best answer pattern by pattern
  let s = 7; const r = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let k = 0; k < 400; k++) { const said = marks.map(() => ['', 'in', 'out'][Math.floor(3 * r())]), pats = [...new Set(marks)]; let least = Infinity; for (let f = 0; f < 1 << pats.length; f++) { let c = 0; marks.forEach((m, i) => { if (said[i] && (said[i] === 'in') !== !!((f >> pats.indexOf(m)) & 1)) c++; }); least = Math.min(least, c); } assert.equal(M.clashes(marks, said, 0, 'all').floor, least); for (const how of ['all', 'any']) { const need = Math.floor(32 * r()); good(M.sayRule(marks, said, need, how), 400); assert.ok(M.clashes(marks, said, need, how).bad.length >= least); } if (k > 60) break; }
});
test('1.2: the notices are whole and the counts in the text are right', () => {
  assert.deepEqual([M.FIRST.length, M.SECOND.length], [15, 9]); const c = ['none', 'words', 'sentence'].map((h) => M.strike(h, M.OURS)); assert.deepEqual(c.map((z) => z.left), [438, 215, 61]); assert.deepEqual(c.map((z) => z.open), [6, 6, 1]); for (const w of ['215 of 438', '61 words', 'Six of eight', 'one verdict']) assert.ok(text['1.2'].includes(w), w);
  assert.deepEqual(M.VERDICTS.map((q) => q[2].length === 0).map(Number), [0, 0, 0, 0, 0, 0, 1, 1]); for (const [, , ev] of M.VERDICTS) for (const [s, p] of ev) assert.ok(M.FIRST[s][p] && M.FIRST[s][p][0] === 'r');
  for (const t of M.TOPICS) { t.a[1].forEach((p) => assert.ok(M.FIRST[t.a[0]][p])); t.b?.[1].forEach((p) => assert.ok(M.SECOND[t.b[0]][p])); }
  for (let g = 0; g < 8; g++) for (let i = 0; i < 15; i++) for (const o of [true, false]) { const t = Array(15).fill(0); t[i] = g; good(M.sayTags(t, i, o)); good(M.sayTags(Array(15).fill(g), i, o)); }
  for (const h of ['none', 'words', 'sentence']) for (let i = 0; i < 8; i++) for (const e of ['', 'yes', 'no']) good(M.sayStrike(h, M.strike(h, M.OURS), i, Array(8).fill(e))); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) good(M.sayNights(i, Array(6).fill(k)));
});
test('1.3: sets of records', () => {
  const f = M.freshMarks(), set = (...k) => k.reduce((s, x) => s | (1 << M.KEYS.indexOf(x)), 0); assert.equal(M.total(f, 31), 9); assert.equal(M.total(f, set('script', 'score', 'film')), 9); assert.equal(M.union(f, set('script', 'score', 'film')).filter((x) => x === 2).length, 8); for (let s = 0; s < 32; s++) if (M.KEYS.filter((_, i) => (s >> i) & 1).length < 3) assert.ok(M.total(f, s) < 9);
  assert.deepEqual([2, 1].map((x) => M.union(f, set('film')).filter((y) => y === x).length), [4, 4]); assert.deepEqual([2, 1].map((x) => M.union(f, set('prompt')).filter((y) => y === x).length), [5, 1]); assert.ok(/6 of 10, from four full answers and four halves/.test(text['1.3']));
  assert.equal(M.union(f, 127)[9], 1); assert.equal(M.union(f, set('script', 'score', 'film', 'notes'))[8], 2); assert.equal(M.bestSets(f).top, 9.5); assert.equal(M.bestSets(f).size, 4); const most = M.KEYS.map((_, i) => M.total(f, 1 << i)); assert.equal(M.KEYS[most.indexOf(Math.max(...most))], 'film');
  for (const st of [false, true]) for (let s = 0; s < 128; s++) good(M.saySet(M.marksNow(f, st), s)); good(M.saySet(f.map((r) => r.map(() => 0)), 3)); for (let s = 0; s < 128; s++) for (let i = 0; i < 7; i++) assert.ok(M.total(f, s | (1 << i)) >= M.total(f, s));
  for (const k of M.KEYS) for (let t = 0; t <= 20; t += 0.1) good(M.sayScene(t, k)); for (let t = 0; t <= 20; t += 0.1) { const p = M.where('servant', t); assert.ok(!p || p[0] < M.FRAME[0]); }
});
test('1.3: frames, against runs with a random start', () => {
  for (const [g, f] of [[0.1, 4], [0.1, 10], [0.1, 15], [0.1, 20], [0.5, 3], [0.02, 120], [0.3, 4]]) { let a = 0, b = 0; const n = 4000; for (let i = 0; i < n; i++) { const z = M.firstMover(g, f, (i + 0.5) / n, 0); if (z.between) a++; if (z.one && z.two) b++; } near(a / n, M.orderChance(g, f), 0.002); near(b / n, M.allThree(g, f), 0.002); }
  assert.ok(M.firstMover(0.1, 4, 0.6, 2.6).between === 0); for (let p = 0; p < 100; p++) { assert.ok(M.firstMover(0.1, 10, p / 100, 2.6).between > 0); const z = M.firstMover(0.1, 20, p / 100, 0.9); assert.ok(z.seen && z.one && z.two); } assert.ok(!M.firstMover(0.1, 20, 0, 1).seen);
  for (const f of [1, 2, 7, 24, 119, 120]) for (const g of [0.02, 0.05, 0.1, 0.5]) for (const p of [0, 0.4, 0.99]) for (const e of [0, 0.9, 1, 3.1]) good(M.sayFrames(g, f, p, e), 340);
});
test('1.4: delays and lights', () => {
  near(M.HOP, 0.2387, 1e-4); near(M.soundDelay(30), 0.0875, 1e-4); const s = { place: 'hall', D: M.soundDelay(30), edited: false, link: false, news: 30, same: 10 }, on = (z) => M.SWITCHES.map(([k]) => +z[k]).join(''); assert.equal(on(M.lights(s)), '11111'); const far = { ...s, place: 'away', D: 0.24 }; assert.equal(on(M.lights(far)), '01101'); assert.equal(on(M.lights({ ...far, link: true })), '01111'); assert.equal(on(M.lights({ ...far, D: 11 })), '00101'); assert.equal(on(M.lights({ ...far, D: 31 })), '00100'); assert.ok(!M.lights({ ...far, D: 3600, link: true }).heard);
  for (const place of ['hall', 'away']) for (const D of [0.003, 0.0999, 0.2387, 1, 9.99, 10, 1799, 1800, 3600, 259200]) for (const edited of [false, true]) for (const link of [false, true]) for (const news of [1, 86400]) for (const same of [0.1, 3600]) good(M.sayEvening({ place, D, edited: edited && place === 'away', link, news, same }));
  assert.deepEqual([0.0999, 0.9996, 119.7, 3600, 86400, 259200].map(M.span), ['99.9 ms', '1 s', '2 min', '1 h', '24 h', '3 days']);
});
test('1.4: needed and enough', () => {
  const d = M.borderOf(M.BORROW.default), b = M.borderOf(M.BORROW.broadcast); assert.deepEqual([d.least, b.least], [[[0]], [[1]]]); assert.ok(M.WAYS.every(([, l]) => !l[0] || l[1]), 'nobody shares the place without the time'); for (const k of ['default', 'broadcast']) assert.ok(!/needed/.test(M.sayBorder('play', M.BORROW[k]))); assert.equal(d.slips.length, 0); assert.equal(b.slips.length, 0); assert.ok(b.c[1].needed && b.c[1].enough && !b.c[0].needed && !b.c[2].needed); assert.deepEqual([d.live, b.live], [2, 5]);
  for (let n = 0; n < 6561; n++) { const say = Array.from({ length: 8 }, (_, i) => ['', 'yes', 'no'][Math.floor(n / 3 ** i) % 3]), z = M.borderOf(say); for (const [k] of M.KINDS) good(M.sayBorder(k, say), 340); if (z.live && z.dead) assert.equal(z.least.length > 0, !z.slips.length); for (const set of z.least) M.WAYS.forEach(([, l], i) => { if (say[i]) assert.equal(set.every((q) => l[q]), say[i] === 'yes'); }); if (z.live && !z.slips.length && z.dead) M.WAYS.forEach(([, l], i) => { if (say[i]) assert.equal(z.need.every((q) => l[q]), say[i] === 'yes'); }); }
});
test('1.4: survey and the model without an effect of place', () => {
  near(46.1 + 42.1, M.SURVEY.emotion[1]); near(27.7 + 45, M.SURVEY.emotion[2]); near(23.3 + 39.9, M.SURVEY.world[1]); near(12.1 + 35.7, M.SURVEY.world[2]); near(60.6 + 31.5, M.SURVEY.absorbed[1]); near(38 + 39.2, M.SURVEY.absorbed[2]); near(M.margin(88.2, 72.7), 3.05, 0.01);
  assert.ok(M.saySurvey('emotion', 86, 55, 95, 46).includes('does nothing')); assert.ok(M.saySurvey('world', 86, 55, 70, 20).includes('does nothing')); assert.ok(M.saySurvey('absorbed', 86, 55, 99, 51).includes('does nothing')); for (const k of Object.keys(M.SURVEY)) for (const c of [0, 70, 100]) for (const t of [0, 55, 100]) for (const e of [0, 100]) for (const o of [0, 46, 100]) good(M.saySurvey(k, c, t, e, o));
});

test('1.3: at the last place of the left edge the host is still in the picture', () => {
  let edge; const c = (value) => ({ value, el: { hidden: false }, set() {} }), v = { select: (l, o, x) => c(x), slider: (l, a, b, x) => { if (/left edge/.test(l)) edge = [a, b]; return c(x); }, toggle: (l, x) => c(x), button: () => ({}), stage: () => ({ el: { style: {} }, onClick() {} }), shareState() {}, render() {}, readout() {} };
  ch.items[2].viz(v); assert.equal(edge[0], 0); for (let t = 0; t <= 20; t += 0.1) assert.ok(M.where('host', t)[0] >= edge[1] + 0.3 - 1e-9 && (M.where('guest', t)?.[0] ?? 9) >= edge[1] + 0.3); 
});
