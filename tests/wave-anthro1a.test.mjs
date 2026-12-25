import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/anthro/ch01a.model.shared.js'; import * as V from '../content/anthro/ch01.viz.js'; import chapter from '../content/anthro/ch01.js'; import syllabus from '../content/anthro/syllabus.js';
const item = (n) => chapter.items.find((q) => q.num === n), text = (n) => { const i = item(n); return [i.statement, i.idea, i.caption, i.scope].join('\n'); }, LISTS = [M.MINE, ...Object.keys(M.VILLAGES).map(M.usual)];

/** Runs a view without a browser. */
function run(viz, W = 300) {
  const ctl = {}, share = {}; let draw, read, legend; const noop = () => {}, ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 7 }) : noop), set: () => true });
  const add = (label, value, o = {}, opts) => (ctl[label] = { value, o, opts, el: {}, set(x, so) { this.value = x; if (so?.fire) o?.onChange?.(x); } });
  const stage = (o) => { const [x0, x1] = o.x, s = { o, W, H: o.height, rt: { stagesEl: { clientWidth: W } }, canvas: { width: W }, el: { style: {} }, ctx, resize() { this.H = o.height * 0.72; }, X: (x) => ((x - x0) / (x1 - x0)) * W, Y: (y) => y * 3, textPx: (t, x, y) => { assert.ok(Number.isFinite(x) && Number.isFinite(y) && !/undefined|NaN|null/.test(t), t); } }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, x) => { t[k] = x; return true; } }); };
  viz({ stage, slider: (l, a, b, x, o) => Object.assign(add(l, x, o), { a, b }), toggle: (l, x) => add(l, x), input: (l, x) => add(l, x), select: (l, opts, x, o) => add(l, x, o, opts), button: (l, f) => { const b = { click: f, hidden: false }; ctl[l] = b; return b; }, shareState: (k, o) => { share[k] = o; }, legend: (r) => { legend = r; }, color: () => '#000', invalidate: noop, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const most = { n: 0, t: '' };
  return { ctl, share, most, legend: () => legend, show: (set = {}) => { for (const k in set) { assert.ok(ctl[k], k); ctl[k].value = set[k]; ctl[k].o?.onChange?.(set[k]); } draw(); const t = read(); assert.ok(t && !/undefined|NaN|null|\[object|['"]/.test(t), t); assert.equal(new Set(legend.map((q) => q[1])).size, legend.length); assert.equal(new Set(legend.map((q) => q[0])).size, legend.length, JSON.stringify(legend)); if (t.length > most.n) Object.assign(most, { n: t.length, t }); assert.ok(t.length <= 340, `${t.length}: ${t}`); return t; } };
}
const press = (a, l, n = 1) => { for (let i = 0; i < n; i++) a.ctl[l].click(); return a.show(); };

test('frozen fields agree with the syllabus', () => {
  const plan = syllabus.chapters[0]; assert.equal(chapter.title, plan.title);
  for (const q of chapter.items) { const p = plan.items.find((x) => x.num === q.num); for (const k of ['num', 'kind', 'name', 'deps', 'paper', 'introduces']) assert.deepEqual(q[k], p[k], `${q.num} ${k}`); assert.ok(!/['"]/.test([q.statement, q.idea, q.caption, q.scope].join('').replace(/r'\w/g, '')), q.num); }
});
test('1.1: distance is symmetric and zero at home; households add up to the village counts', () => {
  for (const a of LISTS) for (const b of LISTS) { assert.equal(M.distance(a, b), M.distance(b, a)); assert.equal(M.distance(a, b) === 0, String(a) === String(b)); }
  for (const n in M.VILLAGES) { assert.ok(M.VILLAGES[n].every((k) => k >= 0 && k <= 9)); M.HABITS.forEach((_, i) => assert.equal(Array.from({ length: 9 }, (_, h) => M.household(n, h)[i]).reduce((a, b) => a + b), M.VILLAGES[n][i])); }
  const f = LISTS.map((l) => M.distance(l, M.household('Fir', 6))); assert.deepEqual(f, [6, 5, 8, 6, 5]);
  const lists = LISTS; for (let j = 0; j < 5; j++) { assert.equal(M.place([-1, -1, -1, -1, -1], lists, j), 'top'); assert.equal(M.place([0, 0, 0, 0, 0], lists, j), 'tied'); assert.equal(M.place([1, 1, 1, 1, 1], lists, j), 'below'); } assert.equal(M.place([-2, 0, 0, 0, 0], [lists[1], ...lists.slice(1)], 0), 'tied');
});
test('1.1: the view, step by step as the caption says, then every setting', () => {
  const a = run(V.ethnocentrismViz); for (const h of [3, 4, 0]) assert.match(a.show({ 'looked at from': h }), /the same \d/); assert.match(a.show({ 'looked at from': 3, 'from one household only': true }), /in \*\*6 of 12\*\*.*\n.*nearer to what is usual in Ash \(5\) and Oak \(5\)/);
  assert.match(a.show({ show: 'rate' }), /\*\*All five/); assert.match(press(a, 'Nobody rates'), /\*\*None of the five/); assert.match(a.show({ 'what this judge makes of a difference': 1 }), /rates others above/); assert.match(a.ctl['what this judge makes of a difference'].o.fmt(0), /nothing/);
  a.show({ show: 'words' }); for (let i = 0; i < 5; i++) { a.show({ sentence: i }); assert.match(press(a, 'Mark what we marked'), /What is left says/); press(a, 'word ▸', 30); press(a, 'Mark or unmark'); press(a, '◂ word', 100); press(a, 'Clear marks'); }
  for (const k of ['Food before talk']) void k; for (let h = 0; h < 5; h++) for (const s of [true, false]) for (let q = 1; q <= 9; q++) for (const k of [1, 6, 12]) a.show({ show: 'move', 'looked at from': h, 'from one household only': s, household: q, habit: k });
  for (let h = 0; h < 5; h++) for (let x = -2; x <= 2; x++) a.show({ show: 'rate', 'looked at from': h, 'what this judge makes of a difference': x });
  const s = a.share['answers, ratings and marks']; s.set({ mine: LISTS[1], w: [-1, -1, 0, 1, 2], marks: [[1], [], [], [], []], cur: [0, 0, 0, 0, 0] }); assert.ok(s.validate(JSON.parse(JSON.stringify(s.get())))); for (const m of ['move', 'rate', 'words']) for (let h = 0; h < 5; h++) a.show({ show: m, 'looked at from': h, 'from one household only': false });
});
test('1.1: every sentence reads well, plain or loaded', () => {
  for (const q of M.SENTENCES) for (const p of [q.here, q.turned]) for (let m = 0; m < 8; m++) { const t = M.plain(M.written(p, new Set([0, 1, 2].filter((i) => (m >> i) & 1)))); assert.ok(/^[A-Z].*[a-z]\.$/.test(t) && !/ {2}| [.,;]|,,/.test(t), t); assert.equal(p.filter((x) => typeof x !== 'string').length, 3); }
});
test('1.2: one reading in three explains everything, and the names', () => {
  for (const t of M.THINGS) { assert.equal(t.readings.filter((r) => r[1] === '1111').length, 1); assert.equal(t.details.length, 4); } assert.deepEqual(M.CODED.map(M.backwards), ['American', 'Ospital', 'Washington', 'Cam-ot-ap']);
  for (const g of ['Americans', 'the USA', 'people of the United States', 'U.S.']) assert.ok(M.guessed(g), g); for (const g of ['', 'South Americans', 'it is us', 'Romans']) assert.ok(!M.guessed(g), g);
});
test('1.2: devices, scenes and the dictionary', () => {
  const off = Object.fromEntries(M.DEVICES.map(([k]) => [k, false])); assert.equal(M.DEVICES.filter((d) => d[3] === 'hides').length, 5);
  for (const s in M.SCENES) for (let m = 0; m < 64; m++) { const on = Object.fromEntries(M.DEVICES.map(([k], i) => [k, Boolean((m >> i) & 1)])), t = M.joined(M.compose(s, on)); assert.ok(/^(We|They) .*\.$/.test(t) && !/ \./.test(t), t); if (on.they && !on.rite && !on.aim) assert.ok(!/\b(our|us|we)\b/i.test(t), t); if (!m) assert.deepEqual(M.compose(s, on), M.compose(s, off)); }
  const all = { names: true, rite: true, they: true, aim: true, belief: true }, e = M.estrange('I wake up, check my phone, drink coffee and brush my teeth to keep them clean.', all); assert.deepEqual([e.changed, e.left, e.total], [11, 4, 16]); assert.match(M.joined(e.pieces), /^They rise from the sleep, consult their glowing tablet, .*mouth bones\. They believe/);
  assert.equal(M.joined(M.estrange('I drink tea', { names: false }).pieces), 'I drink tea'); assert.deepEqual(M.estrange('', all).pieces, []); for (const t of ['a coffee', 'An egg', '!!!', 'because', 'the bus the bus', '日本 茶', 'My keys.My dog']) { const q = M.estrange(t, all); assert.ok(q.changed + q.left <= q.total, t); }
});
test('1.2: the view', () => {
  const a = run(V.naciremaViz); const right = M.THINGS.map((t) => t.readings.findIndex((r) => r[1] === '1111')); right.forEach((k, i) => { a.show({ thing: i + 1 }); const have = a.share['chosen readings'].get().pick[i]; press(a, 'Next reading', k < have ? k + 3 - have : k - have); }); assert.match(a.show(), /six of your six/); assert.match(a.show({ 'who are the Nacirema?': 'Americans' }), /turn the names round/); assert.match(a.show({ 'turn the names round': true }), /backwards/); a.show({ 'who are the Nacirema?': 'Romans $x$ <b>' });
  a.show({ show: 'switch' }); assert.match(a.show(), /Five of six\*\* answers are hidden, and one is wrong/); assert.match(a.show({ 'the rare case as the rule': false }), /none is wrong.*\n.*No statement is false/);
  for (const s in M.SCENES) for (let m = 0; m < 64; m++) a.show({ scene: s, ...Object.fromEntries(M.DEVICES.map(([, l], i) => [l, Boolean((m >> i) & 1)])) }); for (const t of ['', 'x', 'I shower.', 'Coffee '.repeat(60)]) for (const b of [true, false]) a.show({ show: 'own', 'your morning, in a sentence or two': t, ...Object.fromEntries(M.DEVICES.map(([, l]) => [l, b])) });
});
test('1.3: the numbers in the text; kappa against the textbook sum; the best definition', () => {
  const c = M.CASES.map((x) => M.bits(x[1])), a = M.agreement(c); assert.deepEqual(a.count, [14, 12, 14, 9]); assert.equal(a.unanimous, 8); assert.equal(a.kappa.toFixed(2), '0.32'); assert.equal(a.same[1][2], 16); assert.equal(a.same[0][3], 9);
  let pairs = 0; for (const r of c) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j && r[i] === r[j]) pairs++; assert.ok(Math.abs(a.observed - pairs / (20 * 12)) < 1e-12); assert.equal(M.agreement(c.map(() => [1, 1, 1, 1])).kappa, null); assert.ok(Math.abs(M.agreement([[1, 1, 1, 1], [0, 0, 0, 0]]).kappa - 1) < 1e-12);
  const want = M.CASES.map((x) => x[3]); assert.equal(M.BUILDS.length, 58); const b = M.best(want); assert.equal(b.wrong, 1); assert.deepEqual(b.list[0], [[0, 1, 0, 0, 0], 'all']); assert.deepEqual(M.verdicts([1, 1, 0, 0, 0], 'all', want), { out: 4, extra: 1, inside: 12, wrong: 5 }); assert.equal(M.verdicts([0, 0, 0, 0, 0], 'all', want).inside, 20);
  const f = Object.fromEntries(M.CASES.map((x) => [x[0], x[2]])); assert.equal(f['a family nickname'], f['handshake for two']); assert.equal(f['a family nickname'], f['breakfast foods']);
});
test('1.3: the view', () => {
  const a = run(V.cultureViz); assert.match(a.show(), /\*\*8 of 20/); assert.match(press(a, 'Empty the table'), /nothing to compare/); press(a, 'Our example'); for (let i = 1; i <= 20; i++) for (let d = 0; d < 5; d++) { a.show({ case: i, column: d }); press(a, 'Change this answer'); }
  a.show({ show: 'build' }); assert.match(a.show(), /\*\*5 cases\*\* wrong/); assert.match(a.show({ 'learned from others': false }), /\*\*1 case\*\* wrong.*0 wrongly out, 1 wrongly in/); assert.match(a.show({ 'shared by a group': false }), /keeps nothing out/);
  for (let m = 0; m < 32; m++) for (const r of ['all', 'any']) a.show({ ...Object.fromEntries(M.TESTS.map(([, l], i) => [l, Boolean((m >> i) & 1)])), 'a case counts if it passes': r }); for (let i = 1; i <= 20; i++) { a.show({ case: i }); press(a, 'Want this case in, or out'); } const s = a.share['coding and wishes']; assert.ok(s.validate(s.get()));
});
const after = (p, ks) => { const r = M.RULES[M.HIDDEN[p]]; return ks.map((k) => ({ k, hit: M.breaks(r, M.SCENE16[k]) ? 1 : 0, p: 1 })); }, fits = (log) => M.weigh(log).filter((x) => x > 0).length;
test('1.4: 56 different rules, 28 after a quiet scene, then 4, 6 and 1', () => {
  assert.equal(new Set(M.RULES.map((r) => M.SCENE16.map((s) => +M.breaks(r, s)).join(''))).size, 56); assert.equal(M.QUIET.length, 28); assert.equal(fits([{ k: 0, hit: 0, p: 1 }]), 28);
  assert.deepEqual(['lift', 'queue', 'meal'].map((p) => fits(after(p, [0, 8, 4, 2, 1]))), [6, 4, 1]); assert.equal(fits(after('lift', [0, 8, 4, 2, 1, 12])), 1);
  const one = M.RULES.findIndex((r) => r.type === 'one' && r.x[0] === 2 && r.x[1] === 1); assert.equal(fits([0, 8, 4, 2, 1].map((k) => ({ k, hit: k === 2 ? 1 : 0, p: 1 }))), 4); assert.ok(one >= 0); assert.ok(text('1.4').includes('8+24+24=56'));
  // silence that may be a breach let pass rules nothing out, and weighs as Bayes says
  const w = M.weigh([{ k: 0, hit: 0, p: 1 }, { k: 8, hit: 0, p: 0.5 }]); assert.equal(w.filter((x) => x > 0).length, 28); const b = M.QUIET.filter((i) => M.breaks(M.RULES[i], M.SCENE16[8])).length; assert.ok(Math.abs(w[M.QUIET.find((i) => !M.breaks(M.RULES[i], M.SCENE16[8]))] - 1 / (28 - b + b / 2)) < 1e-12);
});
test('1.4: telling scenes always lead to the hidden rule', () => { for (const h of M.QUIET) { const log = [{ k: 0, hit: 0, p: 1 }]; let n = 0; for (;;) { const k = M.nextScene(M.weigh(log), 1); if (k === null) break; log.push({ k, hit: M.breaks(M.RULES[h], M.SCENE16[k]) ? 1 : 0, p: 1 }); assert.ok(++n < 12); } const w = M.weigh(log); assert.equal(fits(log), 1); assert.ok(w[h] === 1); } });
test('1.4: the queue sums', () => {
  assert.deepEqual(M.QUEUE.map((q) => M.visitsFor(q.p)), [5, 2, 59]); for (const q of M.QUEUE) { const n = M.visitsFor(q.p); assert.ok(M.allSilent(q.p, n) < 0.05 && M.allSilent(q.p, n - 1) >= 0.05); } let s = 0; for (let j = 0; j < 20000; j++) s += M.draw(3, j); assert.ok(Math.abs(s / 20000 - 0.5) < 0.01);
});
test('1.4: the view, in the order of the caption, then widely', () => {
  const a = run(V.unspokenViz); assert.match(a.show(), /1 scene tried.*28 of 56 rules\*\* fit/); const lift = M.PLACES.lift.acts.map((x) => x[0]); for (const l of lift) { a.show(Object.fromEntries(lift.map((x) => [x, x === l]))); press(a, 'Try this scene'); } assert.match(a.show(), /5 scenes tried: \*\*6 of 56/);
  let n = 0; while (!/1 of 56 rules\*\* fits/.test(a.show())) { press(a, 'Go to a telling scene'); press(a, 'Try this scene'); assert.ok(++n < 8); } assert.equal(a.ctl['Go to a telling scene'].disabled, true); assert.match(a.show({ 'show the hidden rule': true, 'my rule': M.HIDDEN.lift + 1 }), /close together with facing\*\*. That is yours/);
  for (const p of ['queue', 'meal']) { a.show({ place: p, 'breaches that get a reaction': 10 }); for (let i = 0; i < 12; i++) { press(a, 'Go to a telling scene'); press(a, 'Try this scene'); } assert.match(a.show(), /1 of 56 rules\*\* fits/); }
  a.show({ 'breaches that get a reaction': 5 }); press(a, 'Start again'); for (let i = 0; i < 80; i++) { press(a, 'Go to a telling scene'); press(a, 'Try this scene'); } assert.match(a.show(), /notebook is full/); const s = a.share['hidden rules and trials']; assert.ok(s.validate(JSON.parse(JSON.stringify(s.get()))));
  for (let i = 0; i < 100; i++) { press(a, 'Another hidden rule'); press(a, 'Go to a telling scene'); press(a, 'Try this scene'); a.show({ 'my rule': 1 + (i % 56), 'breaches that get a reaction': 1 + (i % 10), place: ['lift', 'queue', 'meal'][i % 3] }); assert.ok(s.validate(s.get())); }
  a.show({ show: 'queue' }); for (let k = 0; k < 3; k++) for (let q = 1; q <= 80; q++) a.show({ arrangement: k, 'queues watched': q });
});
test('1.1: places that tie for oddest are all named', () => {
  assert.deepEqual(M.farthest([9, 0, 9, 5, 8], 1), [0, 2]); assert.deepEqual(M.farthest([0, 9, 4, 8, 5], 0), [1]); assert.deepEqual(M.farthest([3, 3, 3, 0, 3], 3), [0, 1, 2, 4]);
  const a = run(V.ethnocentrismViz); assert.match(a.show(), /From Ash, you and Elm look oddest: \*\*9 differences\*\* each\. Seen from either, Ash shows the same 9\./); assert.match(a.show({ 'looked at from': 0 }), /From you, Ash looks oddest: \*\*9 differences\*\*\. Seen from Ash, you show the same 9/); assert.match(a.show({ show: 'rate', 'looked at from': 1 }), /same 9 differences in each other \(Elm is just as far from Ash\)/);
  a.show({ show: 'move' }); for (let i = 1; i <= 12; i++) { a.show({ habit: i }); press(a, 'Change my answer'); for (let h = 0; h < 5; h++) { const l = [a.share['answers, ratings and marks'].get().mine, ...LISTS.slice(1)], d = l.map((x) => M.distance(l[h], x)), top = Math.max(...d), t = a.show({ 'looked at from': h }).split(' oddest')[0]; d.forEach((x, k) => { if (k !== h) assert.equal(t.split(', ')[1].concat(t.split(', ').slice(2).join(' ')).includes(k ? M.NAMES[k] : 'you'), x === top, t); }); } }
});
test('1.2: acts after “have to”, “like to” and the like are kept; real aims go', () => {
  const all = { names: true, rite: true, they: true, aim: true, belief: true };
  for (const [t, want] of [['I have to get up at six and take the bus.', /have to leave the place of sleep at six and seek out/], ['I like to have coffee before I go to work.', /like to have a black infusion of burnt seeds before they go to work/], ['We are going to have toast, and I need to be quick', /going to have .* need to be quick/]]) { const e = M.estrange(t, all); assert.equal(e.left, 0, t); assert.match(M.joined(e.pieces), want); }
  const cut = (t) => M.dropAims(t).text; assert.equal(cut('I have to get up early to stay healthy.'), 'I have to get up early.'); assert.equal(cut('I run to stay fit and then I shower.'), 'I run and then I shower.'); assert.equal(cut('I drink tea to wake up and to keep warm, then I read.'), 'I drink tea, then I read.'); assert.equal(cut('Because I am late, I run.'), 'I run.'); assert.equal(cut('I like tea because it is hot'), 'I like tea');
});
test('1.4: one act at a time leaves 4, 6, 4 or 1 rules, by the kind of rule', () => {
  const seen = {}; for (const h of M.QUIET) { const r = M.RULES[h], log = [0, 8, 4, 2, 1].map((k) => ({ k, hit: M.breaks(r, M.SCENE16[k]) ? 1 : 0, p: 1 })), key = r.type === 'both' ? (r.x[1] && r.y[1] ? 'both done' : 'mixed') : r.type; ((seen[key] ??= {})[`${log.filter((t) => t.hit).length} reactions, ${fits(log)} left`] ??= []).push(h); }
  assert.deepEqual(Object.fromEntries(Object.entries(seen).map(([k, o]) => [k, Object.fromEntries(Object.entries(o).map(([q, l]) => [q, l.length]))])), { one: { '1 reactions, 4 left': 4 }, 'both done': { '0 reactions, 6 left': 6 }, mixed: { '1 reactions, 4 left': 12 }, either: { '2 reactions, 1 left': 6 } }); assert.ok(seen.mixed['1 reactions, 4 left'].includes(M.HIDDEN.queue));
});
