import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/ethics/ch01c.model.shared.js';
import { PRAISE, BLAME, KAPPA, REGIONS } from '../content/ethics/ch01c.data.shared.js';
import chapter from '../content/ethics/ch01-c.js';
import syllabus from '../content/ethics/syllabus.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`), sum = (a) => a.reduce((x, y) => x + y, 0);
/** Runs a view without a browser. Drawing does nothing, but numbers given to a stage must be finite. */
function mount(viz) {
  const controls = [], shared = {}; let draw, read, rows = [];
  const stage = () => { const real = { el: { style: {} }, W: 560, H: 320, o: {}, handles: [], ctx: { measureText: (t) => ({ width: 7 * t.length }) }, canvas: { style: {}, addEventListener() {} }, end() {}, begin() {}, resize() { real.H = Math.round(Math.min(900, real.o.aspect * real.W)); }, handle: (x, y) => ({ x, y, set(a, b) { this.x = a; this.y = b; } }), onClick(f) { real.click = f; }, setView(x, y) { assert.ok(x[1] > x[0] && y[1] > y[0]); } }; stages.push(real); return new Proxy(real, { set: (t, k, x) => { t[k] = x; return true; }, get: (t, k) => t[k] ?? ((...a) => { for (const q of a.flat(3)) { if (typeof q === 'number') assert.ok(Number.isFinite(q), `${String(k)} got ${q}`); if (typeof q === 'string') assert.ok(!/undefined|NaN|\[object/.test(q), q); } }) }); }, stages = [];
  const add = (label, value, o = {}) => { const c = { label, value, el: {}, ...o }; controls.push(c); return c; };
  const v = { stage, select: (l, options, value, o) => add(l, value, { options: options.map((q) => q.value), on: o?.onChange }), slider: (l, min, max, value, o) => add(l, value, { min, max, fmt: o?.fmt, on: o?.onChange }), toggle: (l, value) => add(l, value, { options: [false, true] }), button: (l, f) => add(l, null, { press: f }), legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, shareState: (k, a) => { shared[k] = a; }, invalidate() {} };
  viz(v); const by = (l) => { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  const run = (o = {}) => { for (const [l, x] of Object.entries(o)) { const c = by(l); c.value = x; c.on?.(x); } draw(); const s = read(); assert.ok(s && !/NaN|undefined|Infinity|null|−0(\.0+)?(?![\d.])/.test(s), s); assert.ok(s.replace(/\*\*/g, '').length <= 320, `${s.length}: ${s}`); assert.ok(rows.length); return s; };
  return { controls, shared, stages, rows: () => rows, run, press(l) { by(l).press(); return run(); }, by };
}
const item = (n) => chapter.items.find((q) => q.num === n), view = (n) => mount(item(n).viz);

test('entries keep the frozen fields of the syllabus', () => {
  const plan = syllabus.chapters[0].items.filter((q) => ['1.9', '1.10', '1.11'].includes(q.num)); assert.equal(plan.length, 3);
  for (const p of plan) { const it = item(p.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); assert.deepEqual(it.paper, p.paper); assert.deepEqual(it.introduces, p.introduces); for (const d of p.deps) assert.ok(it.deps.includes(d)); for (const r of p.refs) assert.ok(it.refs.some((q) => q.startsWith(r)), r); }
  for (const it of chapter.items) for (const k of ['statement', 'idea', 'caption', 'scope', 'name']) assert.ok(!/(^|[^\\])['"]/.test(it[k]), `${it.num} ${k}: straight quotes`);
});
test('1.9: the table agrees with the published totals', () => {
  assert.equal(M.SOCIETIES.length, 60); assert.equal(REGIONS.length, 6); assert.deepEqual(M.TOTALS, [47, 44, 43, 32, 35, 9, 54]); assert.deepEqual(M.FOUND, [0, 2, 5, 11, 10, 15, 15, 2]); assert.equal(sum(PRAISE), 961); assert.equal(sum(BLAME), 1); near(961 / 962, 0.999, 1e-4);
  const c = M.SOCIETIES.map((s) => s.count), m = sum(c) / 60; near(m, 4.4); near(Math.sqrt(sum(c.map((x) => (x - m) ** 2)) / 59), 1.5, 0.02); assert.deepEqual(M.SOCIETIES.filter((s) => s.count === 7).map((s) => s.name), ['Libyan Bedouin', 'Taiwan Hokkien']); assert.deepEqual(M.SOCIETIES.filter((s) => s.count === 1).map((s) => s.name), ['Somali', 'Khasi']);
  assert.equal(8704 + 1278, 1426 * 7); near(8704 / 9982, 0.87, 0.003); assert.deepEqual([Math.min(...KAPPA), Math.max(...KAPPA)], [0.14, 0.75]); near(M.upperLimit(60), 0.0487, 1e-4); near(M.upperLimit(54), 0.054, 1e-3); near(M.upperLimit(9), 0.283, 1e-3);
});
test('1.9: the model world', () => {
  for (const k of [0.4, 1, 5, 20]) { const g = M.coverage(k); near(sum(g.map((x) => x[1])), 1, 1e-9); near(sum(g.map(([x, w]) => x * w)), 1, 2e-3); near(sum(g.map(([x, w]) => (x - 1) ** 2 * w)), 1 / k, 0.01 / k); }
  near(M.topTenth(1), 0.1 * (1 + Math.log(10)), 2e-3); // exponential law
  for (const [k, q] of [[1, 1], [5, 0.75], [0.4, 0.4], [20, 1]]) { const w = M.world(k, q, 1, Infinity); w.found.forEach((x, j) => near(x, 60 * q * (1 - (1 + PRAISE[j] / 60 / q / k) ** -k), 0.02)); near(sum(w.hist), 60, 1e-6); near(sum(w.hist.map((x, i) => i * x)) / 60, w.mean, 1e-9); }
  const V = view('1.9'); V.run({ show: 'thin' }); const a = V.press('all societies hold'), b = V.press('a fifth lacks'); for (const s of [a, b]) { assert.match(s, /6 of the 7 counts/); near(Number(s.match(/\*\*([\d.]+) of 7/)[1]), 4.4, 0.3); near(Number(s.match(/about (\d) societies/)[1]), 7, 1); }
  let z = 1; const rnd = () => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return z / 2 ** 32; }; const w = M.world(20 * 0.02 ** (25 / 40), 1); let off = 0; for (let t = 0; t < 2000; t++) { const h = Array(8).fill(0); for (let i = 0; i < 60; i++) { let x = 60 * rnd(), k = 0; while (k < 7 && (x -= w.hist[k]) > 0) k++; h[k]++; } off += h.reduce((a, x, i) => a + Math.abs(x - w.hist[i]), 0) / 2 / 2000; } near(off, 7, 0.8);
  assert.match(V.run({ 'notes kept': 10 }), /10% of.*Fewer notes/s); assert.ok(M.world(1, 1, 0.1).mean < 0.4 * M.world(1, 1).mean);
});
test('1.9: coding and kappa', () => {
  const k = M.kappa([1, 1, 0, 0], [1, 0, 0, 0]); near(k.share, 0.75); near(k.kappa, 0.5); assert.equal(M.kappa([0, 0], [0, 0]).kappa, null); near(M.kappa([1, 0, -1], [1, 0, -1]).kappa, 1);
  const V = view('1.9'); assert.match(V.run({ show: 'code' }), /1 note coded.*1 praised, 0 blamed/); V.run({ 'compare with': true });
  M.NOTES.forEach((_, n) => { M.oursFor(n).forEach((x, j) => { V.run({ note: n + 1, behaviour: j }); V.press(x > 0 ? 'praised' : x < 0 ? 'blamed' : 'not judged'); }); }); assert.match(V.run(), /12 notes coded.*10 praised, 1 blamed.*2 other judgements.*84 of 84 cells \(100%\), kappa 1\.00/s);
  const S = V.shared['your codes'], keep = JSON.parse(JSON.stringify(S.get())), before = V.run(); assert.ok(S.validate(keep)); V.press('not judged'); V.run({ note: 1, behaviour: 0 }); V.press('blamed'); assert.notEqual(V.run(), before); S.set(keep); assert.equal(V.run(), before); assert.ok(!S.validate({ m: [], d: [] }));
  for (let i = 0; i < 100; i++) V.press('note done'); assert.ok(S.validate(S.get()));
});
test('1.9: sentences of the table', () => {
  const V = view('1.9'), at = (name, j) => V.run({ show: 'table', society: M.SOCIETIES.findIndex((s) => s.name === name) + 1, value: j }); assert.match(at('Khasi', 3), /nothing coded.*not disapproval.*1 of 7.*32 societies.*8\.9%/s); assert.match(at('Chuuk', 6), /seven paragraphs; one admires open theft.*6 of 7/s); assert.match(at('Tiv', 5), /9 societies.*28\.3%/s);
  for (let i = 1; i <= 60; i++) for (let j = 0; j < 7; j++) for (const order of ['region', 'count', 'value']) { const s = V.run({ order, society: i, value: j }); assert.equal(/nothing coded/.test(s), !M.SOCIETIES[i - 1].seen[j]); }
});
test('1.10: validity by enumeration', () => {
  for (const m of 'FE') { const r = M.argument([m, m, m]); assert.equal(r.length, 4); assert.equal(r.filter((c) => c.breaks).length, 0); assert.equal(r.filter((c) => c.sound).length, 1); }
  for (const a of 'FE') for (const b of 'FE') for (const c of 'FE') { const r = M.argument([a, b, c]), same = a === b && b === c; assert.equal(r.some((x) => x.breaks), !same, a + b + c); assert.equal(r.length, same ? 4 : 16); }
  assert.equal(M.argument(['F', 'F', 'F'], true).filter((c) => c.sound).length, 0); assert.equal(M.argument(['F', 'F', 'F'], true).filter((c) => !c.out).length, 1); assert.equal(M.argument(['F', 'V', 'F']), null); assert.equal(M.ATTITUDES.filter((c) => c.clash).length, 1);
});
test('1.10: the quarrel', () => {
  const count = (o) => { const r = M.quarrel(o).filter((c) => !c.off); return [r.length, r.filter((c) => c.ann && c.ben).length, r.filter((c) => !c.ann && !c.ben).length]; };
  assert.deepEqual(count({ ann: 'F', ben: 'F' }), [2, 0, 0]); assert.deepEqual(count({ ann: 'F', ben: 'F', empty: true }), [1, 0, 0]); assert.deepEqual(count({ ann: 'F', ben: 'F', empty: true, permitted: true }), [1, 0, 1]); assert.deepEqual(count({ ann: 'O', ben: 'O' }), [4, 1, 1]); assert.deepEqual(count({ ann: 'O', ben: 'O', shared: true }), [2, 0, 0]); assert.equal(count({ ann: 'F', ben: 'O' })[1], 1);
});
test('1.10: the price list and the opening tension', () => {
  const kept = M.settle([0, 1, 2, 3, 4, 5, 6]); for (const s of kept) assert.ok(s.gives.length + s.owes.length > 0); for (const c of M.BILL) { assert.equal(c.cells.length, 4); for (const [w, t] of c.cells) assert.ok(['keeps', 'owes', 'gives up'].includes(w) && t.length > 20); }
  const V = view('1.10'); assert.match(V.run({ show: 'bill' }), /claims 1, 2 and 5.*None of these four.*Given up, wholly or in part, by realism, error theory, expressivism and constructivism/s); V.run({ claim: 5 }); assert.match(V.press('hold or let go'), /Kept whole by realism/); V.run({ claim: 5 }); V.press('hold or let go'); V.run({ claim: 2 }); assert.match(V.press('hold or let go'), /Kept whole by constructivism/);
  const S = V.shared['claims you hold']; for (let m = 0; m < 128; m++) { S.set([0, 1, 2, 3, 4, 5, 6].filter((i) => m & (1 << i))); const s = V.run(), any = M.settle(S.get()).some((q) => !q.gives.length && !q.owes.length); if (m) assert.equal(/Kept whole/.test(s), any); assert.ok(!/divides nobody/.test(s)); }
});
test('1.11: pulls, clashes and Smith’s finger', () => {
  near(M.weight(9, 1), 0.1); near(M.weight(9, 0), 1); const L = M.cases(5000); assert.deepEqual(M.clash(0, L), [0, 0]); const [two, one] = M.clash(1, L); near(two, 0.235, 0.012); near(one, 0.212, 0.012); let was = -1; for (const a of [0, 0.5, 1, 1.5, 2]) { const c = M.clash(a, L)[0]; assert.ok(c > was); was = c; }
  let s = 12345; const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 2 ** 32; }; let n = 0; for (let i = 0; i < 60000; i++) { const c = { xa: 10 * rnd(), xb: 10 * rnd(), ha: rnd(), hb: rnd() }; n += M.verdict(M.pulls(10 * rnd(), c, 1)) !== M.verdict(M.pulls(10 * rnd(), c, 1)); } near(n / 60000, two, 0.012);
  const q = { life: 100, d: 1000 }, e = M.evenExponent(1e8, q); near(e, 0.125, 1e-3); near(M.feeling(1e8, { ...q, b: e }), 1, 1e-9); assert.ok(M.feeling(1e8, { ...q, b: 0 }) < 1 && M.feeling(1e8, { ...q, b: 0.15 }) > 1);
  const V = view('1.11'); assert.match(V.run(), /against the act\*\*\. Weighed alike: \*\*for the act.*about 2[34]%/s); assert.match(V.run({ 'weigh both alike': true }), /never clash/); assert.match(V.run({ show: 'finger' }), /finger wins.*below 0\.125/s); assert.match(V.run({ 'exponent b': 0.1 }), /finger wins/); assert.match(V.run({ 'exponent b': 0.15 }), /disaster wins/);
  assert.match(V.run({ show: 'street', 'harm to': 0, 'help to': 0 }), /undecided.*undecided/s);
});
test('1.10: error theory keeps “no moral facts” because it denies them, not because talk needs none', () => {
  const c = M.BILL[4]; assert.match(c.claim, /There are no moral facts/); assert.deepEqual(c.cells.map((q) => q[0]), ['gives up', 'keeps', 'keeps', 'keeps']); assert.match(c.cells[1][1], /none, although our moral talk supposes them/); assert.ok(M.settle([0, 1, 4]).every((q) => q.gives.length));
  const V = view('1.10'); assert.match(V.press('all lines: expressivism'), /No verdict/); assert.match(item('1.10').statement, /each line can be true or untrue/);
});
test('1.9: the two buttons are fitted, and the page says so', () => {
  const u = (x) => 20 * 0.02 ** (x / 40), off = (x, h, t) => M.misplaced(M.world(u(x), h, 1, t)); near(off(25, 1), 6.24, 0.01); near(off(18, 0.8), 7.3, 0.01); assert.ok(off(25, 1, 10) > 10 && off(18, 0.8, 1) > 15); assert.match(item('1.9').scope, /no evidence for the model/);
});
test('1.11: unequal pulls never print as equal beside a verdict', () => {
  const V = view('1.11'); assert.match(V.run({ 'where you stand': 5.1, 'how fast': 2 }), /with 0\.042, help 0\.60 with 0\.039: \*\*against/); assert.match(V.run({ 'where you stand': 5.2 }), /0\.039, help 0\.60 with 0\.042: \*\*for/);
  for (let a = 0; a <= 20; a++) for (let y = 0; y <= 100; y++) for (const [ha, hb] of [[0.4, 0.6], [0.05, 0.05], [0.5, 0.5]]) { const s = V.run({ 'where you stand': y / 10, 'how fast': a / 10, 'harm to': ha, 'help to': hb }), [, p, q, w] = s.match(/pulls with ([\d.]+), help [\d.]+ with ([\d.]+): \*\*([^*]+)\*\*/); assert.equal(p === q, w === 'undecided', s); }
  for (let i = 0; i <= 400; i++) { const s = V.run({ show: 'finger', distance: 97 + i / 50, 'people lost': 1, fingers: 100 }); assert.equal(/like \*\*1\*\* finger\./.test(s), /tie\./.test(s), s); }
});
test('1.11: the reader’s answers', () => {
  const V = view('1.11'); assert.match(V.run({ show: 'own' }), /Not answered yet/); assert.match(V.run({ 'how strongly': 8 }), /moves you \*\*8\*\*.*\*\*5\*\*/s); V.run({ 'how much is owed': 9 }); assert.match(V.run({ told: 2 }), /Not answered yet/); assert.match(V.run({ 'how strongly': 3 }), /went from 8 to 3\*\*.*stayed at 9/s); assert.match(V.run({ 'how much is owed': 5 }), /went from 9 to 5/);
  V.run({ told: 0 }); assert.equal(V.by('how strongly').value, 8); const S = V.shared['your answers'], keep = JSON.parse(JSON.stringify(S.get())); assert.ok(S.validate(keep)); for (let i = 0; i < 100; i++) { V.press('next open'); V.press('keep these'); } assert.match(V.run(), /20 of 20/); S.set(keep); assert.match(V.run(), /2 of 20/); assert.ok(!S.validate([[1]]));
  for (const s of M.SCENES) assert.equal(s.texts.length, 4);
});
for (const it of chapter.items) test(`${it.num}: the view runs at the ends of every control`, () => {
  const V = mount(it.viz), sliders = V.controls.filter((c) => c.min !== undefined), picks = V.controls.filter((c) => c.options), start = sliders.map((c) => c.value); let n = 0;
  for (const m of picks[0].options) { picks[0].value = m; for (let round = 0; round < 160; round++) { picks.slice(1).forEach((c, i) => { c.value = c.options[(round * (2 * i + 1) + ((round / (i + 2)) | 0)) % c.options.length]; }); sliders.forEach((c, j) => { c.value = round % 4 === 0 ? start[j] : (round >> (j % 5)) & 1 ? c.max : c.min; c.fmt?.(c.value); }); V.run(); n++; } }
  assert.ok(n >= 480); for (const s of V.stages) s.click?.(50, 200); V.run();
});
