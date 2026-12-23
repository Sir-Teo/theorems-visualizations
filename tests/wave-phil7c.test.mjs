import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/phil/ch07c.model.shared.js';
import { PRINTED } from '../content/phil/ch07c.viz.js';
import chapter from '../content/phil/ch07-c.js';
import syllabus from '../content/phil/syllabus.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Runs a view without a browser. Drawing calls do nothing, but every number given to a stage must be finite. */
function mount(viz) {
  const controls = []; let draw, read, rows = [];
  const stage = () => { const real = { el: { style: {} }, width: 400, height: 300, setView(x, y) { for (const q of [...x, ...y]) assert.ok(Number.isFinite(q)); assert.ok(x[1] > x[0] && y[1] > y[0]); } }; return new Proxy(real, { get: (t, k) => t[k] ?? ((...a) => { for (const q of a.flat(3)) if (typeof q === 'number') assert.ok(Number.isFinite(q), `${String(k)} got ${q}`); }) }); };
  const add = (label, value, o = {}) => { const c = { label, value, el: {}, ...o }; controls.push(c); return c; };
  const v = { stage, rng, select: (l, options, value) => add(l, value, { options: options.map((q) => q.value ?? q) }), slider: (l, min, max, value, o) => add(l, value, { min, max, fmt: o?.fmt }), toggle: (l, value) => add(l, value, { options: [false, true] }), legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {} };
  viz(v); const by = (l) => { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  return { controls, rows: () => rows, run(o = {}) { for (const [l, x] of Object.entries(o)) by(l).value = x; draw(); const s = read(); assert.ok(s && !/NaN|undefined|Infinity|−0(\.0+)?(?![\d.])/.test(s), s); return s; } };
}
const item = (n) => chapter.items.find((q) => q.num === n), view = (n) => mount(item(n).viz);

test('entries keep the frozen fields of the syllabus', () => {
  const nums = ['7.7', '7.8', '7.9', '7.10'], plan = syllabus.chapters.flatMap((c) => c.items ?? c).filter((q) => nums.includes(q.num)); assert.equal(plan.length, 4); assert.deepEqual(chapter.items.map((q) => q.num), nums);
  for (const p of plan) { const it = item(p.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); for (const d of p.deps) assert.ok(it.deps.includes(d)); for (const r of p.refs) assert.ok(it.refs.some((q) => q.startsWith(r))); }
});

test('7.7: published examples, and the rank drops out', () => {
  near(M.doomPosterior({ prior: 0.05, short: 200e9, long: 200e12, rank: 60e9 }), 0.98135, 1e-5); near(M.doomPosterior({ prior: 0.5, short: 10, long: 100, rank: 7 }), 10 / 11);
  near(1 - M.doomPosterior({ prior: 0.5, short: 1e11, long: 1e14, rank: 6e10 }), 0.000999001, 1e-9); // Neal
  const q = { prior: 0.05, short: 200e9, long: 200e12 }; for (const rank of [5e10, 117e9, 2e11]) near(M.doomPosterior({ ...q, rank }), M.doomPosterior({ ...q, rank: 1 })); assert.equal(M.doomPosterior({ ...q, rank: 2.1e11 }), 0); assert.equal(M.doomPosterior({ prior: 0.5, short: 10, long: 20, rank: 30 }), null);
  near(M.doomPosterior({ ...q, rank: 117e9, cls: 'born' }), 0.05); near(M.doomPosterior({ ...q, rank: 117e9, cls: 'others', others: 1e22 }), 0.05, 1e-9);
});
test('7.7: many totals', () => {
  const r = 117, hi = 1e6; for (const a of [0, 0.7, 1, 2, 3, 4]) { for (const p of [0.05, 0.5, 0.95]) near(M.powerCdf(M.powerQuantile(p, r, hi, a), r, hi, a), p, 1e-9); let s = 0; const n = 4000, h = Math.log10(hi / r) / n; for (let i = 0; i < n; i++) s += M.powerPerDecade(r * 10 ** ((i + 0.5) * h), r, hi, a) * h; near(s, 1, 1e-4); }
  // after = before times 1/N: ratio of the two densities is proportional to 1/N
  const c = (N) => (M.powerPerDecade(N, r, hi, 2) / M.powerPerDecade(N, r, hi, 1)) * N; near(c(500) / c(50000), 1, 1e-9);
  near(M.powerQuantile(0.95, 117e9, 1e20, 2) / 117e9, 20, 1e-3);
  near((60 + 2048) / 2, 1054); near((2048 - 60) / Math.log(2048 / 60), 562, 1.5); // Bostrom's note 9 prints 562 billion after the argument, and (2,048 − 60)/2 = 994 before it; the mean of the flat guess is 1,054
  assert.equal((2048 - 60) / 2, 994); near(1 - 562 / 994, 0.435, 1e-3); near(1 - 562 / 1054, 0.467, 1e-3);
});
test('7.7: Gott', () => {
  const w = M.gott(8, 0.5); near(w[0], 8 / 3); near(w[1], 24); const y = M.gott(200000, 0.95); near(y[0], 5128.2, 0.1); near(y[1], 7.8e6, 1e-3); const p = M.gott(50, 0.95); near(p[0], 1.28, 0.01); near(p[1], 1950, 1e-6);
  for (const f of [0.1, 0.5, 0.9]) { let n = 0; for (let i = 0; i < 10000; i++) { const u = (i + 0.5) / 10000, ok = M.gottHit(u, f), [a, b] = M.gott(u, f); assert.equal(ok, 1 - u >= a - 1e-12 && 1 - u <= b + 1e-12); n += ok; } near(n / 10000, f, 1e-3); let s = 0; for (let x = 0.0005; x < 60; x += 0.001) s += Math.exp(-x) * M.decayHit(x, f) * 0.001; near(s, f, 1e-3); } // averaged over random visits the atom obeys the rule as well
});

test('7.8: the exact table and the cancelling', () => {
  const same = (a, b) => a.forEach((x, i) => near(x, b[i], 1e-12)); same(M.threeSteps({ prior: 0.5, a: 1, b: 2 }), [1 / 2, 1 / 2, 2 / 3]); same(M.threeSteps({ prior: 0.5, a: 1, b: 2, sia: true }), [1 / 2, 1 / 3, 1 / 2]);
  for (const prior of [0.01, 0.4, 0.99]) for (const a of [1, 7]) for (const b of [1, 90, 1e6]) for (const m of [0, 3, 1e6]) { const s = M.threeSteps({ prior, a, b, m, sia: true }); near(s[2], prior, 1e-9); near(s[1], (prior * a) / (prior * a + (1 - prior) * b), 1e-9); const w = M.columnWidths({ prior, a, b, m }); near(w[0], prior); }
  near(M.threeSteps({ prior: 0.5, a: 1, b: 2, m: 1e9 })[1], 1 / 3, 1e-6); near(M.threeSteps({ prior: 0.05, a: 1, b: 1000 })[2], 0.98135, 1e-5);
});
test('7.8: whole memories and the philosopher', () => {
  for (const e of [1, 0.5, 0.01, 1e-6]) near(M.wholeMemories(0.5, 1, 2, e), 1 / (3 - e), 1e-9); near(M.wholeMemories(0.5, 1, 1e12, 1e-15), 1 / (1 + 1e12), 1e-15); near(M.wholeMemories(0.5, 1, 1e12, 1), 0.5);
  for (const k of [0, 5, 12]) { near(M.smallTheory({ k, n: k, sia: true }), 0.5); near(M.smallTheory({ k, n: 0 }), 0.5); }
});

test('7.9: formula, repair and the three statements', () => {
  near(M.formula2003(0.01, 0.01, 1e4), 0.5); for (const N of [1, 10, 1000]) for (const k of [0.1, 1, 3]) { near(M.countedShare(0.5, 1, N, k), N / (N + 1 + k)); near(M.formula2003(0.5, 1, N), N / (N + 2)); near(M.countedShare(0.99, 1, N, 99 * (99 * N - 1)), 0.01, 1e-12); }
  for (const p of [[0.3, 0.2, 50], [0.01, 1, 1e5]]) near(M.countedShare(...p), M.formula2003(...p), 1e-12);
  near(M.enoughSimulations(0.01), 990000, 1e-3); near(M.productNeeded(0.01, 990000), 1e-4, 1e-12);
  for (const t of [0.001, 0.01, 0.1]) for (const k of [0.01, 1, 1e6]) { const N = M.enoughSimulations(t, k) * 1.001, r = rng(3); for (let i = 0; i < 400; i++) { const x = 10 ** (-4 * r()), y = 10 ** (-4 * r()); assert.ok(x < t || y < t || M.countedShare(x, y, N, k) >= 1 - t); } assert.ok(M.countedShare(t, t, N / 1.01, k) < 1 - t); }
  for (const h of [0, 0.3, 1]) near(M.credence(h, 1e9, 1), h, 1e-8); near(M.credence(0.5, 1, 1), 0.25); assert.ok(M.credence(0.5, 1e6, 1) < 0.5);
  const lambda = 7; near(M.credence(0.5, lambda - 1, 1), 0.5 * (1 - 1 / lambda)); // Kipping's simple case: half of (all minus one) over all
});

test('7.10: the vacuum-energy model gives the printed values', () => {
  near(M.MEAN_VACUUM, 3.0103, 1e-4); near(M.bound(0), 1, 1e-6); const V = M.vacuum(0); for (const [x, p] of PRINTED) { near(1 - M.aboveFlat(x), p, 1e-4); near(V.below(x), p, 1e-4); }
  // the published intervals 2.6–2.7 and 2.7–2.8 differ by up to 0.0001
  near(M.aboveFlat(2.6) - M.aboveFlat(2.7), 0.00585, 1.1e-4); near(M.aboveFlat(2.7) - M.aboveFlat(2.8), 0.00561, 1.1e-4); near(M.aboveFlat(2.6) - M.aboveFlat(2.8), 0.01146, 1e-5);
  near(V.quantile(0.05), 0.0196, 1e-4); near(V.quantile(0.12), 0.058, 1e-3); let m = 0; for (let i = 0; i < 4000; i++) m += V.quantile((i + 0.5) / 4000) / 4000; near(m, 1, 5e-3); // the unit is the mean
  for (const a of [-0.8, 0.5, 2]) { const W = M.vacuum(a); near(W.below(W.quantile(0.3)), 0.3, 1e-6); let s = 0; for (let q = -5.99; q < 1.77; q += 0.01) s += W.perDecade(10 ** q) * 0.01; near(s + W.below(10 ** -5.995), 1, 2e-3); }
});
test('7.10: net, marksmen and dice', () => {
  for (const small of [0, 60]) { const s = M.sea(rng(9001), small); assert.equal(s.length, 34 + small); assert.equal(s.filter((f) => f.len < 2).length, small); assert.deepEqual(s.filter((f) => M.caught(f, 2, 0)), M.sea(rng(9001), 0)); } // the catch does not know the small ones
  near(M.meantToMiss(0.001, 6, 0.1), 0.999, 1e-3); near(M.meantToMiss(0.5, 1, 1), 0.5); near(M.manyRolls(0.5, 100, false), 0.5); near(M.manyRolls(0.5, 1, true), 0.5); near(M.manyRolls(0.5, 1e6, true), 36 / 37, 1e-9);
});

for (const it of chapter.items) test(`${it.num}: the view runs at the ends of every control`, () => {
  const V = mount(it.viz), sliders = V.controls.filter((c) => c.min !== undefined), selects = V.controls.filter((c) => c.options), start = sliders.map((c) => c.value); let n = 0;
  const walk = (i) => { if (i < selects.length) { for (const o of selects[i].options) { selects[i].value = o; walk(i + 1); } return; } for (const pick of ['start', 'min', 'max']) { sliders.forEach((c, j) => { c.value = pick === 'start' ? start[j] : c[pick]; }); V.run(); sliders.forEach((c) => c.fmt && assert.ok(!/NaN|undefined/.test(c.fmt(c.value)))); n++; } if (n < 40) sliders.forEach((c) => { sliders.forEach((q, j) => { q.value = start[j]; }); for (const x of [c.min, c.max]) { c.value = x; V.run(); n++; } }); };
  walk(0); assert.ok(n > 50); assert.ok(V.rows().length > 1);
});

export { mount, view };
test('sentences follow the state', () => {
  let V = view('7.7'); assert.match(V.run(), /\*\*5\.0%\*\*.*\*\*98\.1%\*\*.*\n.*factor of 1,000/s); assert.match(V.run({ 'you count': 'born' }), /Nothing shifts/); assert.match(V.run({ 'humans born': 250 }), /count\*\* has refuted/); assert.match(V.run({ show: 'many', 'humans born': 117 }), /234 billion\*\* after.*20 times/s); assert.match(V.run({ show: 'gott' }), /2\.67 and 24 more/);
  V = view('7.8'); assert.match(V.run(), /\*\*50\.0%\*\* by SSA alone, \*\*33\.3%\*\*.*\*\*66\.7%\*\* by SSA alone, \*\*50\.0%/s); assert.match(V.run({ puzzle: 'doom' }), /the short future.*98\.1%\*\* by SSA alone, \*\*5\.0%/s); assert.match(V.run({ show: 'proud' }), /takes 12 such/); assert.match(V.run({ experiments: 12 }), /just brought the two level/); assert.match(V.run({ 'make large': true }), /Olum/); assert.match(V.run({ show: 'fnc', 'chance that one': 1 }), /next to nothing: 50\.0%/);
  V = view('7.9'); assert.match(V.run(), /\(1\) and \(2\) hold.*No red zone/s); assert.match(V.run({ 'simulated histories for each that': 1e4, civilisations: 0.05, 'of these': 0.05 }), /None.*990,000/s); assert.match(V.run({ show: 'count' }), /83\.3%.*71\.4%/); assert.match(V.run({ example: 'hundred' }), /Count: \*\*1\.0%/); assert.match(V.run({ show: 'you' }), /just below 50\.0%/);
  V = view('7.10'); assert.match(V.run(), /34 caught, 60 missed.*holds for every cast/s); assert.match(V.run({ 'shorter ones': 30 }), /gives an estimate/); assert.match(V.run({ show: 'story' }), /99\.9%/); assert.match(V.run({ story: 'dice' }), /inverse gambler/); assert.match(V.run({ show: 'vacuum' }), /7\.1%.*0\.02 to 0\.06/s); assert.match(V.run({ 'first guess': 1 }), /fit\. The flat guess would have given 7\.1% instead/); assert.match(V.run({ 'first guess': -0.5 }), /37\.4%/);
});

test('7.7: the verdict on Gott’s rule compares the two chances it prints', () => {
  const V = view('7.7'); let same = 0; for (let c = 10; c <= 98; c++) for (let q = 0; q <= 5; q += 0.05) { const age = 10 ** q, s = V.run({ show: 'gott', confidence: c, 'age now': age, 'mean life': 100 }), hit = Math.abs(M.decayHit(age / 100, c / 100) - c / 100) < 0.01; assert.equal(/happens to be/.test(s), hit, s); assert.equal(/, not \d+%/.test(s), !hit, s); same += hit; }
  assert.ok(same > 20); assert.match(V.run({ confidence: 32, 'age now': 33.5 }), /happens to be \*\*32\.0%\*\*, as promised/);
});
test('7.8: whole memories are compared with SIA by ratio', () => {
  const V = view('7.8'), at = (worlds, e) => V.run({ show: 'fnc', worlds, 'chance that one': e });
  assert.match(at('proud', 0.001), /\*\*0\.1%\*\*.*seldom.*\(10⁻¹²\) but about 1 billion times/s); assert.match(at('proud', 1e-15), /\*\*10⁻¹²\*\*.*is that of SIA \(10⁻¹²\)/s); assert.match(at('proud', 1e-10), /\*\*10⁻¹⁰\*\*.*100 times/s);
  assert.match(at('rooms', 0.001), /9\.5%.*between.*9\.1%/s); assert.match(at('beauty', 0.01), /close to that of SIA/); assert.match(at('proud', 0.5), /between/);
  for (const w of ['beauty', 'rooms', 'proud']) for (let q = -15; q <= 0; q += 0.1) { const s = at(w, 10 ** q), [a, b] = { beauty: [1, 2], rooms: [10, 100], proud: [1, 1e12] }[w], r = M.wholeMemories(0.5, a, b, 10 ** q) * (a + b) / a; assert.equal(/almost in proportion/.test(s), r < 1.02, s); }
  assert.match(view('7.8').run({ show: 'proud', 'the big theory': 1, experiments: 0 }), /takes 1 such experiment to/);
});
test('7.9: an experience slightly more or less common is printed as such', () => {
  const V = view('7.9'); for (const [x, s] of [[1.03, '1\\.03'], [1.01, '1\\.01'], [0.99, 'only 0\\.99']]) assert.match(V.run({ show: 'you', 'how common': x }), new RegExp(`it is ${s} times.*`)); assert.ok(!/evidence/.test(V.run({ 'how common': 1 })));
});
test('7.10: the leaky net tells its error, and the average of many casts settles', () => {
  near(M.leakyError(60, 0.01), 77.07, 0.01); near(M.leakyError(60, 0.3), 11.83, 0.01);
  const r = rng(5), g = 0.1, est = Array.from({ length: 4000 }, () => M.sea(r, 60).filter((f) => f.len < 2 && M.caught(f, 2, g)).length / g), mean = est.reduce((a, b) => a + b) / est.length; near(mean, 60, 1.5); near(Math.sqrt(est.reduce((a, b) => a + (b - mean) ** 2, 0) / est.length), M.leakyError(60, g), 1);
  const V = view('7.10'); assert.match(V.run({ 'shorter ones': 1 }), /about \*\*77\*\*.*says little/s); assert.match(V.run({ 'shorter ones': 30, 'cast number': 30 }), /about \*\*12\*\*. Over casts 1 to 30.*averages 60.*can be corrected/s); assert.match(V.run({ 'creatures under': 0 }), /No shorter ones/);
});
