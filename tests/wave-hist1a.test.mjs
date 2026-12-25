import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/hist/ch01a.model.shared.js'; import * as V from '../content/hist/ch01.viz.js'; import chapter from '../content/hist/ch01.js'; import * as plan from '../content/hist/syllabus.js'; import { GENIZA } from '../content/hist/ch01.data.shared.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} is not ${b}`);
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((x) => assert.ok(text[n].includes(x), `${n} says ${x}`));

test('the plan: title, numbers, kinds, names, deps, typography', () => {
  const C = (plan.default.chapters ?? plan.chapters).find((c) => c.n === 1); assert.equal(chapter.title, C.title); assert.deepEqual(chapter.items.map((i) => i.num), ['1.1', '1.2', '1.3', '1.4']);
  for (const i of chapter.items) { const p = C.items.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d))); assert.ok(!/["']/.test(text[i.num]), `straight quotes in ${i.num}`); }
});
test('1.1: the chain, against sums made separately', () => {
  const e = M.expected(M.DAY, M.CLERK, 0.3, 1); [0.84, 3.6, 5.4].forEach((x, k) => near(e[k], x, 1e-9)); near(M.shares(e)[2], 0.549, 5e-4); says('1.1', '55%', '10%');
  M.shares(M.expected(M.DAY, M.CLERK, 0.05, 0.4)).forEach((x, k) => near(x, M.shares(e)[k], 1e-12, 'equal loss keeps the shares')); M.shares(M.expected(M.DAY, M.ALIKE, 0.3, 1)).forEach((x, k) => near(x, M.DAY[k] / 200, 1e-12));
  // many simulated days agree with the formula
  const T = [0, 0, 0], n = 3000; for (let s = 1; s <= n; s++) M.tally(M.day(s, M.CLERK, 0.3, 1), 3).forEach((x, k) => { T[k] += x / n; }); T.forEach((x, k) => near(x, e[k], 4 * Math.sqrt(e[k] / n)));
  for (let k = 0; k < 4; k++) assert.equal(M.tally(M.day(5, [1, 1, 1], 1, 1), k).reduce((a, b) => a + b), 200); const a = M.day(8, M.CLERK, 0.3, 1), b = M.day(8, M.CLERK, 0.5, 1); a.forEach((x, i) => assert.ok(b[i].stage >= x.stage, 'more survival never removes a trace'));
  for (let s = 1; s < 200; s++) { const h = M.hidden(s); assert.equal(M.sum(h), 200); assert.ok(Math.min(...h) >= 5, `${s} ${h}`); }
  let w = 0; for (let s = 1; s <= 40; s++) { const p = M.pooled(s, M.CLERK, 0.3)[M.DAYS], t = M.shares(M.hidden(s)); if (M.gap(M.corrected(p, M.CLERK), t) < M.gap(M.shares(p), t)) w++; near(M.gap(M.corrected(p, M.CLERK), t), 0, 0.09); near(M.gap(M.shares(M.pooled(s, M.ALIKE, 0.3)[M.DAYS]), t), 0, 0.03); } assert.equal(w, 40);
});
test('1.1: copies and the estimate, against the published table', () => {
  const print = { dutch: 0.492, english: 0.386, french: 0.535, german: 0.79, icelandic: 0.773, irish: 0.81, all: 0.683 }; let S = 0, a = 0, b = 0; for (const [k, [, s, f, g]] of Object.entries(M.TALES)) { near(s / (s + M.unseen(f, g)), print[k], 0.0016, k); if (k !== 'all') { S += s; a += f; b += g; } } assert.deepEqual([S, a, b], M.TALES.all.slice(1)); near(75 / (75 + M.unseen(45, 13)), 0.491, 5e-4);
  for (const [c, p] of [[1, 0.09], [2, 0.172], [5, 0.376], [10, 0.611], [25, 0.905]]) { near(M.alive(c, 0.09, false), p, 5e-4); near(M.alive(c, 0.09, true), 0.09, 1e-12); }
  const mean = (one) => { let known = 0, left = 0; for (let r = 1; r <= 600; r++) { const L = M.library(r, 10, 0.09, one); known += L.filter(Boolean).length / 600; left += M.sum(L) / 600; } return [known, left]; }; const A = mean(false), O = mean(true); near(A[0], 61.1, 0.8); near(O[0], 9, 0.6); near(A[1], 90, 2); near(O[1], 90, 6);
});
test('1.1: the estimate at the opening setting runs high', () => {
  let above = 0, est = 0, lost = 0; const n = 6000; for (let r = 1; r <= n; r++) { const L = M.library(r, 10, 0.09, false), k = (x) => L.filter((y) => y === x).length, u = M.unseen(k(1), k(2)); above += u > k(0); est += u; lost += k(0); } near(above / n, 0.61, 0.02); near(est / lost, 1.215, 0.03); says('1.1', 'six times in ten', 'a fifth too high', '$f_1(f_1-1)/2$'); assert.equal(M.unseen(11, 0), 55);
});
test('1.2: labels', () => {
  assert.deepEqual(M.QUESTIONS.map(M.labelOf).join(''), 'SPSPSPPP'); for (const q of M.QUESTIONS) for (const m of q.mark) assert.ok(M.PASSAGES[q.pass].text.includes(m), m);
  let speak = 0; const differ = []; M.GRID.forEach((g, i) => g.hops.forEach((h, j) => { assert.equal(h === null, !g.say[j]); if (h !== null) { speak++; if (M.dateRule(i, j) !== M.traceRule(i, j)) differ.push([i + 1, j]); } })); assert.equal(speak, 10); assert.deepEqual(differ, [[2, 0], [4, 1], [4, 2], [5, 2]]); says('1.2', 'ten cells', 'In four cells', 'question 2', 'questions 4 and 5');
});
test('1.3: crossings', () => {
  assert.equal(M.crossings(M.THINGS.map((t) => [t.line, t.line])).length, 0); const ours = M.THINGS.map((t) => t.ours), cr = M.crossings(ours); assert.equal(cr.length, 1); near(cr[0].w, 8 / 12, 1e-12);
  const r = M.rng(3); for (let k = 0; k < 300; k++) { const p = Array.from({ length: 5 }, () => [Math.floor(r() * 11), Math.floor(r() * 11)]), want = new Set(); for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { const s = new Set(); for (let w = 0; w <= 1000; w++) { const d = M.onLine(p[i], w / 1000) - M.onLine(p[j], w / 1000); if (Math.abs(d) > 1e-9) s.add(Math.sign(d)); } if (s.size > 1) want.add(`${i}${j}`); } assert.deepEqual(M.crossings(p).map((c) => `${c.i}${c.j}`).sort(), [...want].sort()); }
  const kinds = (j) => new Set(M.ASKS.flatMap((a) => a.links.filter(([s]) => s === j).map(([, h]) => h))).size; assert.deepEqual([0, 1, 2, 3].map(kinds), [3, 2, 2, 1]);
});
test('1.4: counts, against a separate count of the file', () => {
  const c = M.count, g = { kind: '2', word: 1, place: true }; assert.deepEqual([c(), c({ kind: '1' }), c({ kind: '2' }), c({ kind: '3' }), c({ kind: '4' }), c({ kind: '5' }), c({ kind: '6' })], [36849, 11542, 8283, 5920, 2350, 699, 2823]);
  assert.deepEqual([c({ kind: '2', word: 1 }), c(g), c({ ...g, from: 1000, to: 1250 }), c({ ...g, from: 1100, to: 1150 }), c({ ...g, from: 1100, to: 1150, text: true })], [998, 301, 122, 37, 25]); assert.equal(c({ dated: true }), 4923); assert.equal(c({ text: true }), 7761); assert.equal(c({ kind: '2', word: 2 }), 1159);
  near(c({ kind: '2', dated: true }) / 8283, 0.374, 5e-4); near(c({ kind: '1', dated: true }) / 11542, 0.062, 5e-4); says('1.4', '36,849', '8,283', '998', '301', '122', '37 a date', '1,159', '37% of the legal', '6% of the letters'); assert.ok(Object.keys(GENIZA).length === 56 || Object.keys(GENIZA).length > 50);
  assert.equal(M.needed(20), 25); assert.equal(M.needed(15), 43); near(M.margin(37), 16.1, 0.05); assert.equal(c({ ...g, from: 1100, to: 1200 }), 60); near(M.margin(60), 12.65, 0.01); near(M.margin(25), 2 * M.margin(100), 1e-12);
});

function run(viz, W = 285) {
  const ctl = {}, btn = {}, shares = {}, on = (c) => !(c.el ?? c).hidden, stages = []; let draw, read, legend;
  const finite = (k, a) => { for (const x of a.flat(4)) if (typeof x === 'number') assert.ok(Number.isFinite(x), `${String(k)} gets ${x}`); };
  const ctx = new Proxy({ measureText: (t) => ({ width: t.length * 7 }) }, { get: (t, k) => t[k] ?? ((...a) => finite(k, a)), set: () => true });
  const stage = (o) => { const el = { style: {} }, s = { el, o: { ...o }, W, ctx, clicks: [], rt: { stagesEl: { clientWidth: W > 480 ? 1100 : W } }, X: (x) => x * W, Y: (y) => y * 100, onClick(f) { s.clicks.push(f); }, end() {}, resize() {}, begin() {}, text: (t, ...a) => { assert.ok(!/NaN|undefined/.test(t), t); finite('text', a); }, textPx: (t, ...a) => { assert.ok(!/NaN|undefined/.test(t), t); finite('textPx', a); } }; const p = new Proxy(s, { get: (t, k) => t[k] ?? ((...a) => finite(k, a)) }); stages.push(p); return p; };
  const add = (l, value, o = {}) => { assert.ok(!ctl[l], l); const c = { el: {}, value, set: (x) => { c.value = x; }, ...o }; ctl[l] = c; return c; };
  viz({ stage, color: () => '', select: (l, options, x) => add(l, x, { options: options.map((q) => q.value) }), slider: (l, a, b, x, o = {}) => add(l, x, { a, b, o }), toggle: (l, x) => add(l, x, { options: [false, true] }), button: (l, f) => { btn[l] = { f, el: {} }; return btn[l]; }, shareState: (k, a) => { shares[k] = a; }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {} });
  const look = () => { draw(0); const t = read(); assert.ok(!/NaN|undefined|Infinity|null|\b1 (events|documents|days|pairs|traces|labels)\b/.test(t + JSON.stringify(legend)), t); assert.ok(t.length < 330 && t.split('\n').length <= 3, `${t.length}: ${t}`); return t; };
  return { ctl, btn, shares, look, on, stages, legend: () => legend };
}
test('views: every option with every slider end, both widths', () => {
  for (const W of [285, 540]) for (const viz of [V.tracesViz, V.sourceViz, V.purposeViz, V.shelfViz]) {
    const r = run(viz, W); for (const m of r.ctl.show.options) { r.ctl.show.value = m; r.look(); const picks = Object.values(r.ctl).filter((c) => c.options && c !== r.ctl.show && r.on(c)), slides = Object.values(r.ctl).filter((c) => 'a' in c);
      const start = new Map(slides.map((s) => [s, s.value])); let left = 4000; const go = (i) => { if (i < picks.length) { for (const x of picks[i].options) { if (left-- < 0) return; picks[i].value = x; go(i + 1); } return; } r.look(); for (const s of slides.filter(r.on)) for (const x of [s.a, s.b]) { s.value = x; r.look(); s.value = start.get(s); } }; go(0);
      for (let k = 0; k < 40; k++) for (const [, b] of Object.entries(r.btn)) if (r.on(b)) { b.f(); r.look(); } for (const s of Object.values(r.shares)) { const d = JSON.parse(JSON.stringify(s.get())); assert.ok(s.validate(d)); s.set(d); assert.ok(!s.validate([1])); } }
  }
});
test('captions, step by step without reset', () => {
  const a = run(V.tracesViz), C = a.ctl; assert.match(a.look(), /55% on average/); for (let i = 0; i < 5; i++) { a.btn['another day'].f(); a.look(); } a.btn['every event has the same chance'].f(); assert.match(a.look(), /10% on average|nothing is found/); C['chance that a written page survives (%)'].value = 5; assert.match(a.look(), /10% on average|nothing is found/); C['chance that a written page survives (%)'].value = 30;
  C.show.value = 'back'; assert.match(a.look(), /council 51%/); C['open the day'].value = true; assert.match(a.look(), /wrong heading/); const err = () => [...a.look().matchAll(/\*\*(\d+)%\*\*/g)].map((x) => +x[1]); C['days of records put together'].value = 200; let e = err(); assert.ok(e[1] > 40 && e[2] < 6, String(e)); const th = 'chance you assume for a house event (%); true for the clerk: 2'; C[th].value = 10; assert.ok(err()[2] > 20); assert.match(a.look(), /wrong chance/); C['who writes'].value = 'alike'; e = err(); assert.ok(e[1] < 5 && e[1] === e[2], String(e)); assert.ok(!a.on(C[th]));
  C.show.value = 'copies'; assert.match(a.look(), /^\*\*62 of 100.*61% expected.*estimate is 34 lost/); { const c = C[Object.keys(C).find((k) => /copies/.test(k) && 'a' in C[k])], was = c.value; c.value = 1; assert.match(a.look(), /formula for \$f_2=0\$/); c.value = was; } C['the copies of one text lie'].value = 'one'; assert.match(a.look(), /no loss at all/); C.texts.value = 'all'; assert.match(a.look(), /about 372 are lost\*\* and at most about 68%/);
  const b = run(V.sourceViz), D = b.ctl; for (let i = 0; i < 8; i++) { const S = M.labelOf(M.QUESTIONS[D.question.value - 1]) === 'S'; b.btn[S ? 'call it secondary' : 'call it primary'].f(); assert.match(b.look(), new RegExp(S ? 'definition says \\*\\*secondary' : 'definition says \\*\\*primary')); b.btn['next question'].f(); } assert.match(b.look(), /5 times primary, 3 times secondary/); D['suppose the book is wrong about Rome'].value = true; for (let i = 1; i <= 8; i++) { D.question.value = i; assert.match(b.look(), M.labelOf(M.QUESTIONS[i - 1]) === 'S' ? /falls/ : /stands/); }
  D.show.value = 'grid'; D.row.value = 2; b.btn['change my label in this cell'].f(); assert.match(b.look(), /By date: \*\*primary\*\*\. By trace: \*\*secondary\*\*\. You: primary\. Your 1 label/); D['labels shown'].value = 'both'; b.look();
  const c = run(V.purposeViz), E = c.ctl; assert.match(c.look(), /one line is enough/); E['temple wall at Ankara: aimed at later readers'].value = 1; assert.match(c.look(), /change/); c.btn['our reading'].f(); assert.match(c.look(), /1 pair changes places.*wall and Memoirs, at 67%/s); E.show.value = 'ask'; for (let i = 0; i < 8; i++) { c.btn['ask the tax receipt'].f(); c.look(); c.btn['show what it says'].f(); c.look(); c.btn['next question'].f(); } c.look();
  const d = run(V.shelfViz), F = d.ctl; assert.match(d.look(), /36,849 documents/); F['you want to know'].value = 'share'; assert.match(d.look(), /whom or what, place and time/); F['kind of document'].value = '2'; F['record mentions'].value = 1; F['Fustat or Cairo is named'].value = true; F['date on the document'].value = 100; assert.match(d.look(), /60 legal.*±13.*Enough/); F['date on the document'].value = 50; assert.match(d.look(), /37 legal.*Enough/); const pm = 'a share is good enough within ± (points)'; F[pm].value = 15; assert.match(d.look(), /Too few.*needs 43/); F['date on the document'].value = 10; F[pm].value = 20; assert.match(d.look(), /^6 .*Too few/); F['you want to know'].value = 'case'; assert.match(d.look(), /Any one of them/); F['from the year'].value = 900; assert.match(d.look(), /^\*\*0 /);
  F.show.value = 'change'; F['record mentions'].value = 0; assert.match(d.look(), /249 dated.*281.*\*\*9 points/); F['kind of document'].value = '1'; assert.match(d.look(), /\*\*20 points/);
});
