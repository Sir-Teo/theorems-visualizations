import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/phil/ch07a.model.shared.js';
import { CARD_ANSWERS, FIRST_ANSWERS, TRAINING } from '../content/phil/ch07.data.shared.js';
import chapter from '../content/phil/ch07.js';
import syllabus from '../content/phil/syllabus.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
const item = (n) => chapter.items.find((q) => q.num === n);
const words = (n) => ['statement', 'idea', 'caption', 'scope'].map((k) => item(n)[k]).join('\n');
/** Runs a view without a browser. Every number given to a stage must be finite; drawn text is kept. */
function mount(viz) {
  const controls = [], stages = [], shared = {}; let draw, read, rows = [], drawn = [];
  const stage = (o) => { const real = { o, el: { style: {} }, clicks: [], colors: new Set(), onClick(f) { this.clicks.push(f); }, setView(x, y) { for (const q of [...x, ...y]) assert.ok(Number.isFinite(q)); assert.ok(x[1] > x[0] && y[1] > y[0]); this.view = [x, y]; }, X: (x) => 40 * x, Y: (y) => -40 * y, bounds: {}, ctx: new Proxy({}, { get: () => () => {}, set: () => true }) }; const p = new Proxy(real, { get: (t, k) => t[k] ?? ((...a) => { for (const q of a.flat(3)) if (typeof q === 'number') assert.ok(Number.isFinite(q), `${String(k)} got ${q}`); if (k === 'text') { assert.ok(!/NaN|undefined|Infinity/.test(a[0]), a[0]); drawn.push(a[0]); } }) }); stages.push(p); return p; };
  const add = (label, value, o = {}) => { const c = { label, value, el: {}, ...o }; controls.push(c); return c; };
  const v = { stage, select: (l, options, value, o) => add(l, value, { options: options.map((q) => q.value), onChange: o?.onChange }), slider: (l, min, max, value) => add(l, value, { min, max }), button: (l, f) => add(l, null, { press: f }), shareState: (k, o) => { shared[k] = o; }, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, color: () => '#000' };
  viz(v); const by = (l) => { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  return { controls, stages, shared, by, rows: () => rows, drawn: () => drawn, run(o = {}) { for (const [l, x] of Object.entries(o)) { const c = by(l); c.value = x; c.onChange?.(x); } drawn = []; draw(); const s = read(); assert.ok(s && !/NaN|undefined|Infinity|null/.test(s.replace('undefined degrees', '')), s); assert.ok(rows.length > 0); return s; } };
}

test('entries keep the frozen fields of the syllabus', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7).items; assert.deepEqual(chapter.items.map((q) => q.num), ['7.1', '7.2', '7.3', '7.11']);
  for (const it of chapter.items) { const p = plan.find((q) => q.num === it.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); for (const d of p.deps) assert.ok(it.deps.includes(d)); assert.match(it.refs[0], /^Resnik/); }
});

test('7.1: exact answers for the three hosts', () => {
  for (const q of [0, 0.2, 0.5, 0.9, 1]) {
    const m = M.monty('goat', q); near(m.after3, 1 / (1 + q)); near(m.after2, 1 / (2 - q)); near(m.all, 2 / 3); near(m.offered, 1); assert.ok(Math.min(m.after2, m.after3) >= 0.5 - 1e-12);
    const r = M.monty('random', q); near(r.all, 0.5); near(r.offered, 2 / 3); if (q > 0) near(r.after3, 0.5); else assert.equal(r.after3, null); if (q < 1) near(r.after2, 0.5); else assert.equal(r.after2, null);
    const o = M.monty('only', q); near(o.all, 0); near(o.offered, 1 / 3);
  }
  for (const pick of [1, 2, 3]) for (const car of [1, 2, 3]) for (const u of [0.1, 0.9]) { const m = M.hostMove('goat', 0.5, car, pick, u); assert.ok(m.opened !== pick && m.opened !== car && m.opened > 0 && !m.shown); }
  // a uniform opinion about the habit gives 2/3 again: P(3 opened | car at 1) is then the mean of q
  let mean = 0; for (let i = 0; i < 1000; i++) mean += (i + 0.5) / 1000 / 1000; near(M.monty('goat', mean).after3, 2 / 3, 1e-9);
  // 100 doors, 98 opened: knowing host 99/100; careless host who missed the car: (99/100)(1/99) against 1/100
  const miss = 0.99 / 99; near(miss / (miss + 0.01), 0.5);
});
test('7.1: simulated rounds approach the exact values', () => {
  const U = M.uniforms(5, 400000); for (const rule of ['goat', 'random', 'only']) for (const q of [0.3, 0.5]) { const c = M.rounds(U, rule, q), ex = M.monty(rule, q); for (const d of [0, 2, 3]) for (const k of ['sw', 'stay', 'shown', 'none']) near(c[d][k] / 200000, ex.mass[d][k], 0.005); }
});
test('7.1: published numbers', () => {
  assert.deepEqual(FIRST_ANSWERS.map((f) => Math.round((100 * f.x) / f.n)), [19, 11, 18]); const N = 163, X = 26; let chi = 0; for (const { x, n } of FIRST_ANSWERS) { const e = (n * X) / N; chi += (x - e) ** 2 / e + (x - e) ** 2 / (n - e); } near(chi, 1.265, 0.002);
  const [a, b] = M.wilson(10, 54); near(a, 0.1038, 1e-3); near(b, 0.3084, 1e-3); for (const r of Object.values(TRAINING).flat()) if (r.a) { near((r.a[0] + r.a[1]) / 2, r.from, 0.02); near((r.b[0] + r.b[1]) / 2, r.to, 0.02); }
});

test('7.2: the warder’s choice, refusals and four questions', () => {
  for (const q of [0, 0.3, 0.5, 1]) for (const a of [0, 0.5, 1]) for (const b of [0, 0.7, 1]) { const rows = M.sentences('A', { q, a, b }); near(rows.reduce((s, r) => s + r.p, 0), 1); near(M.averageA(rows), 1 / 3); if (a === 1 && b === 1) { near(rows[0].given.A, q / (1 + q)); near(rows[0].given.C, 1 / (1 + q)); near(rows[1].given.A, (1 - q) / (2 - q)); } if (a === b && a > 0 && q === 0.5) near(rows[0].given.A, 1 / 3); if (a === b && a < 1) near(rows[2].given.A, 1 / 3); }
  const [w] = M.sentences('A'); assert.deepEqual([w.A, w.C].map((x) => x.toFixed(4)), ['0.1667', '0.3333']); // Gardner’s 1/6 and 1/3
  near(M.sentences('C')[0].given.A, 2 / 3); near(M.sentences('yes')[0].given.A, 0.5); near(M.sentences('slip')[0].given.A, 0.5); for (const k of ['C', 'yes', 'slip']) near(M.averageA(M.sentences(k)), 1 / 3);
});

test('7.3: families and the extra detail', () => {
  near(M.twoBoys('search').share, 1 / 3); near(M.twoBoys('elder').share, 1 / 2); for (const s of [0, 0.25, 0.5, 1]) near(M.twoBoys('says', { s }).share, 1 / (1 + 2 * s)); near(M.twoBoys('says', { s: 1, p: 0.6 }).share, M.twoBoys('search', { p: 0.6 }).share); near(M.twoBoys('elder', { p: 0.6 }).share, 0.6);
  for (const n of [1, 2, 7, 30]) { const g = M.traitGrid(n, 'search'); assert.equal(g.pairs, 2 * n - 1); assert.equal(g.mixed, 2 * n); near(g.share, (2 * n - 1) / (4 * n - 1)); for (const how of ['says', 'elder']) { const k = M.traitGrid(n, how); near(k.share, 0.5); near(k.both, n); } }
  near(M.traitGrid(7, 'search').share, 13 / 27); assert.equal(2 * 365 - 1, 729); assert.equal(4 * 365 - 1, 1459);
  const kept = M.families(M.uniforms(9, 300000), 0.5, 'says', 0.5).filter((f) => f.kept); near(kept.length / 100000, 0.5, 0.006); near(kept.filter((f) => f.elder && f.younger).length / kept.length, 0.5, 0.008);
  assert.match(words('7.3'), /85% said.*3\.3%.*39% said.*31% said/s);
});

test('7.11: coins, boxes and answers', () => {
  near(M.otherGold(0.5), 2 / 3); near(M.otherGold(1), 0.5); near(M.otherGold(0), 1);
  for (const g of [0, 0.5, 1]) { const z = M.openDrawers(M.uniforms(3, 200000), 100000, g); near(z.gold / z.seen, M.otherGold(g), 0.006); assert.equal(z.count.reduce((a, b) => a + b), 100000); near(M.binomial(100, g).reduce((a, b) => a + b), 1); near(M.binomial(100, g).reduce((a, p, k) => a + k * p, 0), 100 * g, 1e-8); }
  for (const k of ['hidden', 'faces']) near(CARD_ANSWERS[k].share.reduce((a, b) => a + b), 100, 1); near(35 / 53, 0.66, 0.001); near(10 / 37, 0.27, 0.001);
});

for (const it of chapter.items) test(`${it.num}: the view runs at the ends of every control`, () => {
  const V = mount(it.viz), sliders = V.controls.filter((c) => c.min !== undefined), selects = V.controls.filter((c) => c.options), start = sliders.map((c) => c.value); let n = 0;
  const walk = (i) => { if (i < selects.length) { for (const o of selects[i].options) { selects[i].value = o; walk(i + 1); } return; } for (const pick of ['start', 'min', 'max']) { sliders.forEach((c, j) => { c.value = pick === 'start' ? start[j] : c[pick]; }); V.run(); n++; } sliders.forEach((c, j) => { for (const x of [c.min, c.max]) { sliders.forEach((s, k) => { s.value = start[k]; }); c.value = x; V.run(); n++; } }); };
  walk(0); assert.ok(n >= 24);
});

test('7.1: playing, the score and the shared state', (t) => {
  const U = M.uniforms(12, 5000); let at = 0; t.mock.method(Math, 'random', () => U[at++ % U.length]); // fixed cars and doors for the test only
  const V = mount(item('7.1').viz), press = (l) => { V.by(l).press(); return V.run(); }; assert.match(V.run(), /Pick a door/); const won = { stay: 0, swap: 0 }; const n = 300;
  for (let i = 0; i < n; i++) { assert.match(press(`Pick door ${1 + (i % 3)}`), /shows a \*\*goat/); if (/won/.test(press(i % 2 ? 'Stay' : 'Switch'))) won[i % 2 ? 'stay' : 'swap']++; press('Next'); }
  near(won.stay / 150, 1 / 3, 0.12); near(won.swap / 150, 2 / 3, 0.12);
  V.run({ 'the host': 'random' }); let shown = 0; for (let i = 0; i < 90; i++) { const s = press('Pick door 2'); if (/\*\*car\*\*/.test(s)) shown++; else press('Stay'); press('Next'); } near(shown / 90, 1 / 3, 0.15);
  V.run({ 'the host': 'only' }); let s; do { s = press('Pick door 1'); if (/offers nothing/.test(s)) press('Next'); } while (/offers nothing/.test(s)); assert.match(press('Switch'), /lost.*switching after this door wins with chance \*\*0%/s);
  const S = V.shared['round and score'], copy = S.get(); assert.ok(S.validate(copy)); const W = mount(item('7.1').viz); W.by('the host').value = 'only'; W.shared['round and score'].set(copy); assert.equal(W.run(), V.run()); assert.ok(!S.validate({ ...copy, round: { ...copy.round, opened: copy.round.pick } })); assert.ok(!S.validate({}));
});
test('sentences follow the state', () => {
  let V = mount(item('7.1').viz); assert.match(V.run({ show: 'many' }), /With no habit/); assert.match(V.run({ 'when free': 0 }), /after door 3: \*\*100%.*behind door 2 for certain/s); assert.match(V.run({ 'when free': 1 }), /after door 2: \*\*100%.*behind door 3 for certain/s); assert.match(V.run({ 'the host': 'random' }), /after door 2: \*\*never opened/); assert.match(V.run({ show: 'people', 'in training': 'stay' }), /30\.17% to 4\.33%.*cut at 0/s);
  V = mount(item('7.2').viz); assert.match(V.run(), /A \*\*33\.3%\*\*, C \*\*66\.7%\*\*\. A has learned nothing/); assert.match(V.run({ 'when free': 1 }), /A \*\*50\.0%.*rose.*0% after the other name/s); assert.match(V.run({ show: 'refuse', 'A is told': 'none', 'he answers if A is the': 100 }), /never left without/); assert.match(V.run({ 'he answers if A is the': 0 }), /After no answer: A \*\*100%/); assert.match(V.run({ show: 'ask', 'how the': 'C', 'when free': 0.5 }), /A \*\*66\.7%/); assert.match(V.run({ 'how the': 'slip' }), /A \*\*50\.0%/);
  V = mount(item('7.3').viz); assert.match(V.run({ show: 'tuesday' }), /27 have a Tuesday boy: 13 with two boys and 14/); assert.match(V.run({ 'equally likely': 1 }), /Of 4 equally likely families, 3 have.*1\/3/s);
  V = mount(item('7.11').viz); assert.match(V.run(), /66\.7%/); V.by('Start again').press(); assert.match(V.run(), /Open some drawers/); for (let i = 0; i < 25; i++) V.by('Open 300').press(); assert.match(V.run(), /stops at 6000/); assert.match(V.run({ show: 'three', 'in the mixed': 1 }), /\*\*200\*\* gold.*exactly 1\/2/s);
});
const has = (V, re) => V.rows().some((r) => r && re.test(r[1]));
test('7.1: a round never outlives the host it was played with', (t) => {
  let next = 0.5; t.mock.method(Math, 'random', () => next); // car behind door 2
  for (const [from, to] of [['goat', 'only'], ['goat', 'random'], ['random', 'goat'], ['only', 'goat']]) for (const decide of [false, true]) {
    const V = mount(item('7.1').viz); V.run({ 'the host': from }); V.by('Pick door 1').press(); if (decide) V.by('Switch').press(); V.run(); const { round } = V.shared['round and score'].get(); assert.ok(round.car === 2);
    const after = V.run({ 'the host': to }); assert.match(after, /Pick a door/); assert.equal(V.shared['round and score'].get().round.phase, 'pick'); assert.ok(has(V, /closed door/));
  }
  const V = mount(item('7.1').viz); next = 0.5; V.by('Pick door 1').press(); V.run(); assert.ok(has(V, /closed door/)); V.by('Switch').press(); V.run(); assert.ok(!has(V, /closed door/)); // all doors are open now
});
test('7.1: cars differ from round to round and from visit to visit', () => { const runs = [0, 1].map(() => { const V = mount(item('7.1').viz); return Array.from({ length: 60 }, () => { V.by('Pick door 1').press(); const { car } = V.shared['round and score'].get().round; V.by('Next').press(); return car; }).join(''); }); assert.notEqual(runs[0], runs[1]); for (const d of '123') assert.ok(runs[0].includes(d)); });
test('legends name only what is drawn', () => {
  let V = mount(item('7.1').viz); V.run({ show: 'many', 'the host': 'random', 'when free': 1 }); assert.ok(has(V, /door 2: exact line$/) && has(V, /door 3: .*dot/)); V.run({ 'when free': 0 }); assert.ok(has(V, /door 3: exact line$/) && has(V, /door 2: .*dot/));
  V = mount(item('7.2').viz); V.run(); assert.ok(has(V, /what was heard/)); V.run({ show: 'refuse', 'he answers if A is not': 0, 'he answers if A is the': 0 }); assert.ok(!has(V, /what was heard/));
  V = mount(item('7.3').viz); V.run({ 'you keep': 'says', 'a parent of': 0 }); assert.ok(!has(V, /one of each/)); V.run({ 'a parent of': 0.5 }); assert.ok(has(V, /one of each/)); for (const [n, gold] of [[7, true], [15, true], [16, false], [30, false]]) { V.run({ show: 'tuesday', kept: 'says', 'equally likely': n }); assert.equal(V.rows().some((r) => r && r[0] === 'gold'), gold); assert.ok(has(V, /half/)); }
  V = mount(item('7.11').viz); for (let i = 0; i < 12; i++) { V.by('Start again').press(); V.by('Open one').press(); const s = V.run(); assert.equal(has(V, /share in this run/), !/No gold/.test(s)); }
});
test('sentences beside changed numbers stay true', () => {
  let V = mount(item('7.2').viz); assert.match(V.run({ show: 'ask' }), /says nothing about A/); for (const q of [0, 0.45, 1]) { const s = V.run({ 'when free': q }); assert.match(s, /habit/); assert.doesNotMatch(s, /says (little|nothing)/); }
  V = mount(item('7.2').viz); assert.match(V.run({ show: 'refuse', 'A is told': 'C', 'when free': 0 }), /learned nothing.*speaks against A.*speaks for A.*cancel exactly/s); assert.match(V.run({ 'he answers if A is the': 100, 'he answers if A is not': 50, 'when free': 0.75 }), /learned nothing.*speaks for A.*speaks against A.*cancel/s);
  for (let a = 0; a <= 100; a += 5) for (let b = 0; b <= 100; b += 5) for (const q of [0, 0.25, 0.5, 0.9, 1]) for (const told of ['B', 'C', 'none']) { const s = V.run({ 'he answers if A is the': a, 'he answers if A is not': b, 'when free': q, 'A is told': told }); if (/learned nothing/.test(s)) assert.doesNotMatch(s, /is news too/); }
  V = mount(item('7.1').viz); for (const [k, re] of [['switch', /students’ change is not/], ['stay', /students’ change is not/], ['even', /average change is not/]]) assert.match(V.run({ show: 'people', 'in training': k }), re);
  assert.doesNotMatch(mount(item('7.3').viz).run({ show: 'tuesday' }), /ink/);
});
