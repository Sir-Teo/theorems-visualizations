import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/behav/ch08b.model.shared.js';
import { CASES, COUNTRIES, FIRST, SAVING, USES } from '../content/behav/ch08b.data.shared.js';
import chapter from '../content/behav/ch08-b.js';
import syllabus from '../content/behav/syllabus.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
/** Runs a view without a browser. Drawing calls do nothing, but every number given to a stage must be finite. */
function mount(viz) {
  const controls = [], calls = []; let draw, read, rows = [], shared = {};
  const stage = () => { const real = { el: { style: {} }, clicks: [], onClick(f) { this.clicks.push(f); }, setView(x, y) { for (const q of [...x, ...y]) assert.ok(Number.isFinite(q)); assert.ok(x[1] > x[0] && y[1] > y[0]); }, X: (x) => x, Y: (y) => y, ctx: new Proxy({}, { get: () => () => {}, set: () => true }) }; return new Proxy(real, { get: (t, k) => t[k] ?? ((...a) => { for (const q of a.flat(3)) if (typeof q === 'number') assert.ok(Number.isFinite(q), `${String(k)} got ${q}`); calls.push(k); }) }); };
  const stages = []; const add = (label, value, o = {}) => { const c = { label, value, el: {}, ...o }; controls.push(c); return c; };
  const v = { stage: () => { const s = stage(); stages.push(s); return s; }, select: (l, options, value) => add(l, value, { options: options.map((q) => q.value ?? q) }), slider: (l, min, max, value, o) => add(l, value, { min, max, fmt: o?.fmt }), toggle: (l, value) => add(l, value, { options: [true, false] }), button: (l, f) => add(l, null, { press: f }), shareState: (k, o) => { shared[k] = o; }, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, color: () => '#000' };
  viz(v); const by = (l) => { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  return { controls, stages, shared, rows: () => rows, run(o = {}) { for (const [l, x] of Object.entries(o)) by(l).value = x; draw(); const s = read(); assert.ok(s && !/NaN|undefined|Infinity|−0(\.0+)?(?![\d.])/.test(s), s); return s; } };
}

test('entries keep the frozen fields of the syllabus', () => {
  const plan = syllabus.chapters.flatMap((c) => c.items ?? c).filter((q) => ['8.3', '8.4'].includes(q.num));
  assert.equal(plan.length, 2);
  for (const p of plan) { const it = chapter.items.find((q) => q.num === p.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); for (const d of p.deps) assert.ok(it.deps.includes(d)); for (const r of p.refs) assert.ok(it.refs.includes(r)); }
});

test('8.3: the gap between the two rules is the passive share, whatever people want', () => {
  for (const w of [0, 0.3, 1]) for (const t of [0, 7, 40]) near(M.auto(t, w, 0.1, 0.2) - M.optIn(t, w, 0.1, 0.2), M.passive(t, 0.1, 0.2));
  near(M.passive(0, 0.3, 0.1), 1); near(M.passive(500, 0.3, 0.1), 0.1, 1e-9);
  // one monthly rate cannot give 50–67 at month 6 and 31–34 at month 36
  for (let p = 0; p <= 0.4; p += 0.001) { const a = 100 * M.passive(6, p, 0), b = 100 * M.passive(36, p, 0); assert.ok(!(a >= 49.5 && a <= 67.5 && b >= 30.5 && b <= 34.5), String(p)); }
  const w = 0.74, p = 0.14, s = 0.31, inn = 100 * M.meanOver((t) => M.optIn(t, w, p, s), 3, 15), aut = 100 * M.meanOver((t) => M.auto(t, w, p, s), 3, 15); near(inn, 37, 4); near(aut, 86, 4);
});

test('8.3: rank correlation, regrouping and the country numbers', () => {
  near(M.rankCorrelation([1, 2, 3, 4], [10, 20, 30, 40]), 1); near(M.rankCorrelation([1, 2, 3], [3, 2, 1]), -1);
  const z = M.regroup(COUNTRIES.map((c) => c.donors), COUNTRIES.map((c) => c.law === 'out')); assert.equal(z.all, 330); near(z.gap, 6.657, 1e-3); near(z.share, 68 / 330);
  assert.equal(COUNTRIES.filter((c) => c.law === 'in').length, 4); assert.deepEqual(SAVING.map((q) => q[0]), [2.2, 1.84, 1.48, 0.62]);
});

test('8.3: the two laws differ in one box only', () => {
  for (const c of Object.values(CASES)) near(Object.values(c).reduce((a, b) => a + b), 100);
  const r = M.rules(CASES.dutch); near(r.registerOut - r.registerIn, 63); near(r.donorsOut - r.donorsIn, 4); const w = M.rules(CASES.wales); near(w.registerOut - w.registerIn, 25); near(w.donorsOut, w.donorsIn);
  for (const q of [0, 40, 100]) for (const f of [0, 30, 100]) { const c = M.reshape(CASES.dutch, q, f), k = M.rules(c); near(Object.values(c).reduce((a, b) => a + b), 100); near(k.registerOut - k.registerIn, q, 1e-9); near(k.donorsOut - k.donorsIn, (q * f) / 100, 1e-9); }
});

test('8.4: take-home pay and the raise that hides a step', () => {
  assert.deepEqual(M.takeHome(3.25, 3).map((x) => x.toFixed(2)), ['96.50', '96.54', '96.48', '96.31', '96.03']); assert.deepEqual([1, 2, 3, 4].map((k) => M.raiseNeeded(3, k).toFixed(2)), ['3.21', '3.31', '3.43', '3.55']);
  for (const k of [1, 2, 3, 4]) { const g = M.raiseNeeded(3, k) / 100, r = (3.5 + 3 * (k - 1)) / 100; near((1 + g) * (1 - r - 0.03), 1 - r, 1e-12); }
  assert.equal(M.falls(M.timeline({ g: 3.25, d: 3, linked: true, delay: 3 })).length, 3); assert.equal(M.falls(M.timeline({ g: 3.25, d: 3, linked: false, delay: 0 })).length, 4); assert.equal(M.falls(M.timeline({ g: 4, d: 3, linked: true, delay: 3 })).length, 0);
  for (const linked of [true, false]) for (const delay of [0, 3]) near(M.timeline({ g: 3.25, d: 3, linked, delay }).at(-1).home, M.takeHome(3.25, 3)[4], 1e-9); // every design has run its course at the end of the plot
});

test('8.4: sign-up model', () => {
  near(M.Phi(0), 0.5, 1e-7); near(M.Phi(1.96), 0.975, 1e-4); near(M.Phi(-1), 0.158655, 1e-5);
  const base = { g: 3.25, d: 3, loss: 2, beta: 0.7 }; near(M.threshold({ ...base, linked: false, later: false }), 2 / 0.7); near(M.threshold({ ...base, linked: true, later: true }), 1);
  near(100 * M.signers(2 / 0.7, 1.9), 28, 2); near(100 * M.signers(1, 1.9), 84, 1); near(M.threshold({ ...base, loss: 1, beta: 1, linked: false, later: false }), 1);
  near(M.visible(0, 3, true), 1); near(M.threshold({ ...base, g: 0, linked: true, later: true }), 2);
});

test('8.4: the first plan and the whole workforce agree with the published tables', () => {
  assert.deepEqual(M.path(M.staying('real')).map((x) => +x.toFixed(1)), [3.5, 6.5, 9.4, 12, 14.4]); near(M.path(M.staying('none'))[4], 15.5); near(FIRST.still[4] / 162, 0.8, 0.005); assert.deepEqual(M.staying('own', 0), M.staying('none'));
  for (const X of Object.values(USES)) { near(M.workforce(X.groups).all, X.all[1] - X.all[0], 0.05); near(M.workforce(X.groups, 100).plan, 0); } // printed means of all workers
  near((229 * 10.6 + 86 * 4.4) / 315, 8.9, 0.05); assert.equal(USES.first.groups.reduce((s, q) => s + q[1], 0), 315); near(79 / 286, 0.276, 0.001); near((79 + 162) / 286, 0.843, 0.001);
  near((4.61 - 3.4) - (3.29 - 2.9), 0.82, 1e-9);
});

for (const it of chapter.items) test(`${it.num}: the view runs at the ends of every control`, () => {
  const V = mount(it.viz), sliders = V.controls.filter((c) => c.min !== undefined), selects = V.controls.filter((c) => c.options), start = sliders.map((c) => c.value); let n = 0;
  const walk = (i) => { if (i < selects.length) { for (const o of selects[i].options) { selects[i].value = o; walk(i + 1); } return; } for (const pick of ['start', 'min', 'max']) { sliders.forEach((c, j) => { c.value = pick === 'start' ? start[j] : c[pick]; }); V.run(); sliders.forEach((c) => c.fmt?.(c.value)); n++; } if (n < 40) sliders.forEach((c) => { sliders.forEach((q, j) => { q.value = start[j]; }); for (const x of [c.min, c.max]) { c.value = x; V.run(); n++; } }); };
  walk(0); assert.ok(n > 50); assert.ok(V.rows().length > 1);
});

test('8.3: sentences follow the state', () => {
  const V = mount(chapter.items[0].viz);
  assert.match(V.run(), /meets two of the three/); assert.match(V.run({ 'workers who': 74, 'of the undecided': 14, 'never act': 31 }), /All three/); assert.match(V.run({ 'of the undecided': 40, 'never act': 0, 'months in': 48 }), /no gap is left/); assert.match(V.run({ 'never act': 1 }), /a gap of 1 point\./);
  assert.match(V.run({ show: 'save', 'how much': 4, 'new debt': 20 }), /At one firm .*49 more.* At four other firms.*0\.62% of pay.*\n.*0\.50% of pay/s); assert.match(V.run({ show: 'organ', 'look at': 'countries' }), /82 points.*\+6\.7.*but the groups overlap.*330.*21% give a difference at least as large, in either direction/s);
  const all = V.shared['countries left out']; assert.ok(!all.validate({ out: ['Atlantis'] })); all.set({ out: ['Portugal'] }); assert.deepEqual(all.get(), { out: ['Portugal'] }); assert.match(V.run(), /Left out: Portugal/); 
  const keep = (...names) => all.set({ out: COUNTRIES.map((c) => c.name).filter((n) => !names.includes(n)) }); keep('United Kingdom', 'Poland', 'Hungary'); assert.match(V.run(), /−9\.0.*apart the other way round/); keep('United Kingdom', 'Austria'); assert.match(V.run(), /other way round/); keep('Germany', 'Austria'); assert.match(V.run(), /here too the groups are apart/); all.set({ out: [] });
  assert.match(V.run({ 'look at': 'rules' }), /63 points.*4 points/s); assert.match(V.run({ cases: 'own', 'left no record': 1 }), /register by \*\*1 point\*\* and/); assert.match(V.run({ 'left no record': 10, 'of these': 10 }), /by \*\*10 points\*\* .* by \*\*1 point\*\*/); assert.match(V.run({ cases: 'wales' }), /family had a view/); assert.match(V.run({ cases: 'own', 'left no record': 0 }), /two laws agree/);
});

test('8.4: sentences follow the state', () => {
  const V = mount(chapter.items[1].viz);
  assert.match(V.run(), /falls 3 times, at worst by \*\*0\.28/); assert.match(V.run({ 'save more': 'no' }), /falls 4 times/); assert.match(V.run({ 'save more': 'yes', yearly: 6 }), /never falls/); assert.match(V.run({ 'a loss': 1, weight: 1 }), /neither the link nor the delay/);
  assert.match(V.run({ show: 'first', 'who leaves': 'real' }), /13\.6%.*14\.4%, 0\.8 too high.*\n32 of 162/s); assert.match(V.run({ 'raises so far': 0 }), /Before the plan/); assert.match(V.run({ show: 'whole' }), /5\.2 points/); assert.match(V.run({ 'part of': 100 }), /added nothing/); assert.match(V.run({ 'used at': 'philips' }), /dated March 2002, 216 of 815/);
});
