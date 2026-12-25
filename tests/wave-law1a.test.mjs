// LAW 1.1–1.4: cards and tests, the island of rules, the unjust statute, the town and the index ranks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as M from '../content/law/ch01a.model.shared.js';
import * as D from '../content/law/ch01.data.shared.js';
import chapter from '../content/law/ch01.js';
import syllabus from '../content/law/syllabus.js';

const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`);
const text = (n) => { const i = chapter.items.find((x) => x.num === n); return [i.statement, i.idea, i.caption, i.scope].join(' '); };

test('numbers, kinds, names and deps are those of the syllabus', () => {
  const plan = syllabus.chapters.find((c) => c.n === 1); assert.equal(chapter.title, plan.title);
  for (const i of chapter.items) { const p = plan.items.find((q) => q.num === i.num); assert.equal(i.name, p.name); assert.equal(i.kind, p.kind); assert.deepEqual(i.deps, p.deps); }
});

test('cards: five answers with reasons, and the readings of the sources', () => {
  assert.equal(M.CARDS.length, 16); for (const c of M.CARDS) { assert.match(c.a, /^[yno]{5}$/); assert.equal(c.why.length, 5); }
  const a = Object.fromEntries(M.CARDS.map((c) => [c.id, c.a])); // force, made, known, judge, all
  for (const id of ['fono', 'custom', 'kadhi']) assert.equal(a[id].slice(1, 3), 'ny', id); // recognised by the state, not made by it
  assert.equal(a.decree.slice(1, 3), 'yn'); assert.equal(a.gunman[0], 'y'); assert.equal(a.will[0], 'n'); assert.equal(a.chess[3], 'y');
  for (const s of Object.values(M.SORTERS)) assert.ok(M.isSorting(s)); assert.ok(!M.isSorting('l')); assert.ok(!M.isSorting('x'.repeat(16)));
});

test('scoring: every card has one fate; open and unsure cards are never misses; 80 recipes', () => {
  assert.equal([1, 2, 3, 4, 5].reduce((s, n) => s + n * [0, 5, 10, 10, 5, 1][n], 0), 80);
  for (const s of [...Object.values(M.SORTERS), M.EMPTY, 'l'.repeat(16), 'n'.repeat(16)]) { for (let k = 0; k < 5; k++) { const t = M.tally(s, M.answersOf(k)); assert.equal(t.hit + t.miss + t.open + t.free, 16); }
    const b = M.bestRecipe(s); assert.deepEqual([b.miss, b.open], (({ miss, open }) => [miss, open])(M.tally(s, M.recipe(b.tests, b.k)))); for (let k = 0; k < 5; k++) assert.ok(b.miss <= M.tally(s, M.answersOf(k)).miss); }
  assert.equal(M.judge('u', 'y'), 'free'); assert.equal(M.judge('l', 'o'), 'open'); assert.equal(M.judge('l', 'n'), 'narrow'); assert.equal(M.judge('n', 'y'), 'wide');
  for (const s of Object.values(M.SORTERS)) for (let k = 0; k < 5; k++) assert.ok(M.tally(s, M.answersOf(k)).miss > 0); // no single test fits a sorter
});

test('island: expectation agrees with the mean of many runs, for all eight choices', () => {
  for (let m = 0; m < 8; m++) { const on = { list: !!(m & 1), change: !!(m & 2), judge: !!(m & 4) }, e = M.lateMean(M.expected(on, 0.9, 1.5)), q = { quarrels: 0, doubtful: 0, outdated: 0, acts: 0 }; for (let s = 1; s <= 400; s++) { const z = M.lateMean(M.runIsle(on, 0.9, 1.5, s)); for (const k in q) q[k] += z[k] / 400; } for (const k in q) near(q[k], e[k], 0.05 + 0.04 * e[k], k + m); }
});
test('island: what the text says of it', () => {
  const at = (l, c, j, a = 0.9) => M.lateMean(M.expected({ list: l, change: c, judge: j }, a, 1)), none = at(false, false, false), all = at(true, true, true);
  for (const k of ['quarrels', 'doubtful', 'outdated']) assert.ok(all[k] < none[k] / 10, k);
  assert.ok(at(false, true, false).doubtful > none.doubtful + 1); // change without a list adds doubt
  assert.ok(at(true, true, false).quarrels > 5 * all.quarrels); assert.ok(at(true, false, true).quarrels > all.quarrels); assert.ok(at(false, false, true).doubtful < none.doubtful); // judges remove some doubt
  assert.deepEqual(at(true, true, true, 0), none); // paper powers do nothing
  assert.equal(M.runIsle({ list: true, change: true, judge: true }, 1, 3, 5).length, 61);
});
test('two judges: formula against counting, limits and the rise before the fall', () => {
  const p = 0.2; let seen = 0, n = 4000; for (let s = 1; s <= n; s++) seen += M.bench(40, p, 0.4, s).split / n; near(seen, M.twoJudges(p, 0.4), 0.02);
  near(M.twoJudges(0.5, 0.5), 0.375, 1e-12); near(M.twoJudges(0.8, 0.5), 0.18, 1e-12); near(M.twoJudges(0.3, 0), 0.42, 1e-12); near(M.twoJudges(0.3, 1), 0, 1e-12);
  assert.ok(M.twoJudges(0.2, 0.3) > M.twoJudges(0.2, 0)); for (const q of [0.5, 0.7, 0.95]) for (let a = 0.05; a <= 1; a += 0.05) assert.ok(M.twoJudges(q, a) <= M.twoJudges(q, a - 0.05) + 1e-12);
  for (const q of [0, 0.25, 0.9, 1]) { const b = M.bench(40, q, 0, 3); assert.equal(b.one, Math.round(40 * q)); }
});

test('unjust statute: where each view changes', () => {
  for (let u = 0; u <= 10; u++) { const z = M.lanes(u, 5, 11, false); assert.ok(z.radbruch.law && z.hart.law && z.natural.law); assert.equal(z.hart.bind, u < 5); assert.equal(M.lanes(u, 5, 8, false).radbruch.law, u < 8); const d = M.lanes(u, 5, 11, true); assert.equal(d.radbruch.law, false); assert.deepEqual(d.hart, z.hart); assert.deepEqual(d.natural, z.natural); }
  assert.equal(M.informer(true, false, false).informer, false); assert.equal(M.informer(false, false, false).judges, 'exposed'); assert.equal(M.informer(true, false, true).judges, 'covered');
  assert.equal(new Set(M.COURTS.map((c) => c.ground)).size, 4); assert.deepEqual(M.COURTS.map((c) => c.year), [1949, 1968, 1996, 2001]);
});

test('town: the printed shares, and the formula against counting', () => {
  const s = (l, m = 2) => M.planShare(M.product(l), m), eight = (x) => Array(8).fill(x), one = [0, 1, 1, 1, 1, 1, 1, 1];
  near(s(eight(0.95)), 0.832, 5e-4); near(s(eight(0.8)), 0.584, 5e-4); near(s(one), 0.5, 1e-12); near(M.planShare(M.average(one), 2), 0.9375, 1e-12); assert.match(text('1.4'), /94%.*50%.*83%.*58%/s);
  for (const [l, m] of [[eight(0.95), 2], [eight(0.8), 4], [one, 5]]) { const z = M.town(l, m, 200000, 11); near(z.filter((x) => x > 0).length / 2e5, s(l, m), 0.004); }
});

test('index ranks: shape, bounds and the statements of the text', () => {
  assert.equal(D.COUNTRIES.length, 15); D.COUNTRIES.forEach((c, i) => { assert.equal(c.eq, 2 + 10 * i); assert.equal(c.r.length, 8); const lo = 1 + c.always[0], hi = D.N - c.always[1]; assert.ok(c.band[0] >= lo && c.band[1] <= hi); for (const f of c.r) { assert.equal(f.length, 9); assert.equal(f[1], c.eq); for (const x of f) assert.ok(Number.isInteger(x) && x >= lo && x <= hi); } });
  const span = (n) => { const c = D.COUNTRIES.find((x) => x.name === n), a = c.r.map((f) => f[8]); return [Math.min(...a), Math.max(...a)]; }; assert.deepEqual(span('Norway'), [1, 6]); assert.deepEqual(span('China'), [40, 139]);
  for (let k = 0; k < 9; k++) for (let f = 0; f < 8; f++) assert.equal(new Set(D.COUNTRIES.map((c) => c.r[f][k])).size, 15); D.MOVES.forEach((m) => assert.equal(m[1], 0));
  assert.ok(!/score/i.test(JSON.stringify(D.COUNTRIES)));
});

test('text: curly quotes, no hex colours, sizes', () => {
  for (const i of chapter.items) { const t = text(i.num); assert.ok(!/["']/.test(t.replace(/\$[^$]*\$/g, '')), i.num); }
  assert.ok(!/#[0-9a-f]{6}/i.test(readFileSync(new URL('../content/law/ch01.viz.js', import.meta.url), 'utf8')));
});

/** A view without a browser: enough of the page to run the draw function and read the readout. */
function mount(viz, W) {
  const ctl = [], stages = []; let draw, read, legend; const ctx = new Proxy({ measureText: (t) => ({ width: t.length * 6.6 }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true });
  const stage = (o) => { const s = { o, el: { style: {} }, rt: { stagesEl: { clientWidth: W } }, get W() { return W > 600 ? W / 2 : W; }, get H() { return o.height; }, n: 0, resize() { assert.equal(s.n, 0, `${o.title}: a new height after drawing clears the panel`); }, textPx(t, x, y) { s.n++; assert.ok(Number.isFinite(x) && Number.isFinite(y), t); }, ctx, X: (x) => x, Y: (y) => y }; stages.push(s); return new Proxy(s, { get: (q, k) => (k in q ? q[k] : (...a) => { for (const x of a) assert.ok(typeof x !== 'number' || Number.isFinite(x), String(k)); }) }); };
  const reg = (c) => { ctl.push(c); c.el = {}; c.set = (x) => { c.value = x; }; return c; };
  viz({ stage, color: () => '', slider: (l, a, b, value, o = {}) => reg({ t: 's', a, b, o, value }), toggle: (l, value) => reg({ t: 't', value }), select: (l, ops, value, o = {}) => reg({ t: 'o', ops, o, value }), button: (l, press) => reg({ t: 'b', press }), shareState() {}, render: (f) => { draw = f; }, readout: (f) => { read = f; }, legend: (r) => { legend = r; }, invalidate() {} });
  return { ctl, go() { stages.forEach((s) => { s.n = 0; }); draw(); return [read(), legend]; } };
}
test('views: 1,500 random states each, readouts short and whole', () => {
  let z = 5; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
  for (const i of chapter.items) for (const W of [292, 900]) { const m = mount(i.viz, W); m.go();
    for (let n = 0; n < 1500; n++) { const c = m.ctl[Math.floor(rnd() * m.ctl.length)]; if (c.el.hidden) continue; if (c.t === 's') { const st = c.o.step ?? 1; c.value = [c.a, c.b, c.a + Math.round((rnd() * (c.b - c.a)) / st) * st][Math.floor(rnd() * 3)]; c.o.onChange?.(c.value); } else if (c.t === 't') c.value = !c.value; else if (c.t === 'o') { c.value = c.ops[Math.floor(rnd() * c.ops.length)].value; c.o.onChange?.(c.value); } else c.press();
      const [t, l] = m.go(); assert.ok(t.length > 20 && t.length <= 310, `${i.num}: ${t.length} ${t}`); assert.ok(!/undefined|NaN|Infinity/.test(t + JSON.stringify(l)), t); assert.ok(l.length > 0); } }
});

const find = (m, ...o) => m.ctl.find((c) => o.every(([k, x]) => (k === 'opt' ? c.ops?.some((q) => q.value === x) : c[k] === x)));
test('readouts say what the numbers say (1.1 to 1.4)', () => {
  const viz = (n) => chapter.items.find((i) => i.num === n).viz;
  // 1.1: no open card, no free card
  const a = mount(viz('1.1'), 900), [mode, card] = a.ctl, press = a.ctl.filter((c) => c.t === 'b'), who = find(a, ['opt', 'mine']), which = find(a, ['opt', 'habit']); a.go();
  for (let i = 0; i < 16; i++) press[i % 2].press(); mode.set('test'); who.set('mine'); assert.ok(card.value >= 1);
  for (let k = 0; k < 5; k++) { which.set(String(k)); const open = M.CARDS.filter((c) => c.a[k] === 'o').length, [t] = a.go(); assert.ok(!/not counted|for no\b/.test(t), t); assert.match(t, open ? /It has no clear answer for \w+ cards?\./ : /It has a clear answer for every card counted\./); }
  who.set('two'); which.set('1'); assert.match(a.go()[0], /clear answer for every card counted; three cards not counted\./);
  // the cards that the caption says change sides between “made” and “applied”
  assert.deepEqual(M.CARDS.filter((c) => /^(yn|ny)$/.test(c.a.slice(1, 3))).map((c) => c.id), ['decree', 'fono', 'custom', 'kadhi', 'eye']);
  // 1.2: the power to change adds doubt where no list exists, whatever else is set; and the two printed values
  for (const judge of [false, true]) for (let q = 1; q <= 20; q++) for (const e of [0.5, 1, 2, 3]) { const f = (change) => M.lateMean(M.expected({ list: false, change, judge }, q / 20, e)).doubtful; assert.ok(f(true) > f(false)); }
  assert.match(mount(viz('1.2'), 900).go()[0], /6\.6 doubtful rules, against 4\.9 without the power to change/);
  { const d = M.expected({ list: false, change: true, judge: true }, 0.9, 1).map((x) => x.doubtful); assert.ok(d[60] < d[20]); assert.match(text('1.2'), /quarrels fall, but much doubt remains/); }
  // the formula needs independence, so the statement must say it
  assert.match(text('1.2'), /nothing to do with the version/);
  // 1.3: with a void statute no line says that the act was allowed
  const c = mount(viz('1.3'), 900); c.ctl[0].set('case'); const [, valid, reach, old] = c.ctl.filter((x) => x.t === 't'); c.go(); assert.equal(valid.value, true); old.set(false); assert.match(c.go()[0], /no legal ground/); valid.set(false); assert.match(c.go()[0], /excuse falls away, and the old code applies/); assert.equal(reach.value, false);
  // 1.4: one demand, several demands
  const d = mount(viz('1.4'), 900), level = d.ctl.filter((x) => x.t === 's')[1]; assert.match(d.go()[0], /fails for \*\*40%\*\* of plans/); level.set(5); level.o.onChange(5); assert.match(d.go()[0], /fails for \*\*95%\*\* of plans/); d.ctl.filter((x) => x.t === 'b')[2].press(); assert.match(d.go()[0], /hold together for \*\*17%\*\* of plans/);
  assert.match(text('1.4'), /two choices \(\$m=2\$\)/); near(M.planShare(7 / 8, 6), 0.896, 5e-4);
});

test('no panel is cleared after it was drawn: deep piles, all three routes (1.1, 1.3)', () => {
  for (const W of [292, 900]) {
    const a = mount(chapter.items[0].viz, W), press = a.ctl.filter((c) => c.t === 'b'); a.go(); for (let i = 0; i < 16; i++) { press[0].press(); a.go(); }
    const b = mount(chapter.items[2].viz, W), t = b.ctl.filter((c) => c.t === 't'); b.ctl[0].set('case'); b.go(); for (let n = 0; n < 8; n++) { [1, 2, 3].forEach((_, i) => { t[i + 1].value = !!(n & (1 << i)); }); assert.match(b.go()[0], n === 1 ? /no legal ground/ : /can be punished/); }
  }
});
