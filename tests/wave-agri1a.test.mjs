import test from 'node:test'; import assert from 'node:assert/strict'; import { statSync } from 'node:fs';
import * as M from '../content/agri/ch01a.model.shared.js'; import { CROPS, CASSIDY, ANIMALS, HAMLETS, FARM_CLASSES } from '../content/agri/ch01.data.shared.js';
import chapter from '../content/agri/ch01.js'; import syllabus from '../content/agri/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...s) => s.forEach((x) => assert.ok(text[n].includes(x), `${n}: ${x}`));

test('plan is kept', () => {
  const c = syllabus.chapters.find((q) => q.n === 1); assert.equal(chapter.title, c.title); assert.deepEqual(chapter.items.map((i) => i.num), ['1.1', '1.2', '1.3', '1.4']);
  for (const i of chapter.items) { const p = c.items.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); if (p.paper) assert.deepEqual(i.paper, p.paper); assert.ok(!/["']/.test([i.statement, i.idea, i.caption, i.scope].join('')), `straight quote in ${i.num}`); }
  assert.ok(statSync(new URL('../content/agri/ch01.data.shared.js', import.meta.url)).size < 3e4);
});
test('1.1 world ranks', () => {
  const first = Object.fromEntries(Object.keys(M.YARDSTICKS).map((y) => [y, M.ranking(y)[0].k])); assert.deepEqual(first, { mass: 'cane', area: 'wheat', energy: 'maize', protein: 'soya', money: 'rice', dense: 'beet' });
  const five = Object.keys(M.YARDSTICKS).slice(0, 5); assert.deepEqual(M.KEYS.filter((k) => five.every((y) => M.rankOf(y, k) <= 3)), ['maize']); assert.equal(M.KEYS.length, 30);
  assert.deepEqual([M.rankOf('area', 'cane'), M.rankOf('dense', 'cane'), M.rankOf('mass', 'other'), M.rankOf('mass', 'other', 'ethiopia')], [14, 3, 29, 3]); says('1.1', '14th', '3rd', 'from 29th to 3rd', '30 food crops', '13 other crops');
  // checker’s independent figures: million t, 10^15 kcal, million kcal per ha
  near(M.value('protein', 'soya'), 151.1, 0.05); near(M.value('energy', 'maize'), 4337, 1); near(M.value('dense', 'beet'), 0.120994 * 365, 0.01); near(M.value('money', 'rice'), 361.75, 0.01);
  near(CROPS.maize.kcal / CROPS.cane.kcal, 12, 0.2); near(CROPS.cane.world[0] / CROPS.maize.world[0], 1.6, 0.02); near(CROPS.other.ethiopia[0] / CROPS.other.world[0], 0.723, 0.001);
});
test('1.1 mixes', () => {
  const w = M.shares('world'), e = M.shares('ethiopia'), win = (l) => { const s = new Set(); for (let a = 0; a <= 40; a++) for (let b = 0; a + b <= 40; b++) s.add(M.mix(l, [a, b, 40 - a - b])[0].k); return [...s].sort(); };
  for (const l of [w, e]) for (const i of [0, 1, 2]) near(M.sum(l.map((r) => r.s[i])), 1, 1e-12);
  assert.deepEqual(win(w), ['maize', 'rice', 'soya']); assert.deepEqual(win(e), ['maize']); assert.deepEqual(M.beatenBy(w, 'wheat'), ['maize']); assert.equal(M.beatenBy(w, 'millet').length, 13);
  for (const l of [w, e]) for (const { k } of l) assert.ok(M.bestPlace(l, k, 24) > M.beatenBy(l, k).length); assert.ok(M.bestPlace(w, 'groundnut') > M.beatenBy(w, 'groundnut').length + 1);
});
test('1.2 rule against the paper', () => {
  const at = (k, eff, o = {}) => M.deliver({ ...CASSIDY[k], eff, ...o }).fed; near(at('usa', 40), 8.66, 0.01); near(at('usa', 3), 4.67, 0.01); near(at('usa', 12, { feed: 0 }), 15.1, 0.05); near(at('world', 12), 6, 0.05);
  for (const c of Object.values(CASSIDY)) { assert.equal(c.food + c.feed + c.other, 100); const d = M.deliver({ ...c, eff: 12 }); near(d.plant + d.animal + d.lost + d.fuel, c.produced, 1e-9); near(M.deliver({ ...c, eff: M.needed(c) }).fed, c.delivered, 1e-9); }
  const misses = (e) => Object.entries(CASSIDY).filter(([, c]) => { const [a, b] = M.neededRange(c); return e < a || e > b; }).map(([k]) => k); assert.deepEqual(misses(12), ['usa']); assert.deepEqual([...Array(46).keys()].filter((e) => !misses(e).length), [10, 11]); says('1.2', '10% or 11%', 'less than China (8.4) and India (5.9)'); assert.deepEqual(['china', 'india', 'usa'].map((k) => CASSIDY[k].delivered), [8.4, 5.9, 5.4]); assert.ok(Object.entries(CASSIDY).every(([k, c]) => k === 'usa' || c.produced < 16.1));
  near(9.46e15 / 985500 / 947e6, 10.1, 0.05); near(5.57e15 / 985500 / 947e6, 6, 0.05); near(3.89e15 / 985500 / 1e9, 4, 0.06); near(9.46 / 5.57, 1.7, 0.002);
  for (const { eff } of Object.values(ANIMALS)) { assert.equal(M.ration(eff, eff).net, 0); assert.ok(M.ration(eff - 1, eff).net > 0); }
});
test('1.3 webs and nitrogen', () => {
  for (const [f, W] of Object.entries(M.WEBS)) { const all = M.run(f, -1); assert.ok(all.every((x) => Object.values(x).every((y) => Math.abs(y - 1) < 1e-12))); const need = {}; for (const [a, b, kind, , w] of W.arrows) { assert.ok(W.boxes[a] && W.boxes[b]); need[b + kind] = (need[b + kind] ?? 0) + w; } assert.ok(Object.values(need).every((x) => x <= 1 + 1e-12), f);
    W.arrows.forEach((_, i) => { for (const s of [false, true]) { const r = M.run(f, i, s); for (const x of r) for (const y of Object.values(x)) assert.ok(y >= 0 && y <= 1); for (let t = 1; t < r.length; t++) for (const k in r[t]) assert.ok(r[t][k] <= r[t - 1][k] + 1e-12); } assert.ok(M.damage(f, true)[i] <= M.damage(f, false)[i] + 1e-12); }); }
  assert.equal(M.WEBS.sahel.arrows[3][3], 'manure'); near(M.damage('sahel', true)[3], 0, 1e-12); assert.ok(M.damage('sahel', false)[3] > 0.2); near(M.damage('andes', true)[2], M.damage('andes', false)[2], 1e-4);
  for (const [k, h] of Object.entries(HAMLETS)) { near(M.account(k).net, h.perHa[2], 1); for (const [i, o, b] of Object.values(h.rows)) near(i - o, b, 1.5); }
  const m = (o) => Math.round(M.account('mangunkerta', o).surplus); assert.deepEqual([m(), m({ people: false }), m({ reuse: 'both' })], [239, 75, 143]);
  // people left out: their waste is an inflow that replaces as much fertiliser, so only the mud counts
  for (const k of Object.keys(HAMLETS)) { const s = (reuse, people = false) => M.account(k, { people, reuse }).surplus; assert.equal(s('waste'), s('none')); assert.equal(s('both'), s('mud')); near(s('none') - s('mud'), HAMLETS[k].saved.mud, 1e-9); for (const p of [true, false]) for (const r of ['none', 'mud', 'waste', 'both']) assert.ok(s(r, p) > 0); }
  near(1.4 / 14.5, 0.1, 0.005); near(4.7 / 10.5, 0.45, 0.005);
});
test('1.4 farms', () => {
  const L = M.lorenz(), at = (u) => L.find((r) => r[0] === u); near(at(2)[1], 0.736, 5e-4); near(at(2)[2], 0.069, 5e-4); near(at(50)[1], 0.986, 5e-4); assert.ok(at(50)[2] < 1 / 3); near(M.gini(L), 0.882, 5e-4); near(M.sum(FARM_CLASSES.map((c) => c[2])), 1639999655, 5);
  for (let i = 1; i < L.length; i++) { assert.ok(L[i][2] <= L[i][1] + 1e-12); if (i > 1) assert.ok((L[i][2] - L[i - 1][2]) / (L[i][1] - L[i - 1][1]) > (L[i - 1][2] - L[i - 2][2]) / (L[i - 1][1] - L[i - 2][1])); }
  FARM_CLASSES.slice(0, 9).forEach(([u, n, a], i) => { const mean = a / n; assert.ok(mean < u && mean >= (i ? FARM_CLASSES[i - 1][0] : 0), `class under ${u}: ${mean}`); });
  const c = (o) => M.twoCountries({ land: 0.15, small: 0.7, smallB: 0.02, times: 5.7, inside: 1, ...o }); near(c().landShare, 0.122, 1e-3); near(c().foodShare, 0.36, 2e-3); near(c().ratio, 4.1, 0.05); near(c({ times: 1 }).ratio, 1, 1e-12); assert.ok(c({ inside: 0.8 }).ratio > 1); near((36 / 12) / (64 / 88), 4.1, 0.03); says('1.4', '(36/12) ÷ (64/88) ≈ 4.1');
});
