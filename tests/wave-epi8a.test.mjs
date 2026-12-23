// EPI 8.2, 8.4, 8.5, 8.12: models against published values, enumeration and limits; the text against the models; the views run without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/epi/ch08a.model.shared.js';
import * as D from '../content/epi/ch08.data.shared.js';
import * as V from '../content/epi/ch08.viz.js';
import chapter from '../content/epi/ch08.js';

const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} against ${b}`);
const item = (num) => chapter.items.find((i) => i.num === num), text = (num) => ['statement', 'idea', 'caption', 'scope'].map((k) => item(num)[k]).join('\n');
const pair = (a, b, e) => a.forEach((x, i) => near(x, b[i], e));

test('the published table: totals, and the interval methods against the values of the fact file', () => {
  assert.equal(M.sum(D.SIX.map((r) => r[1])), 55); assert.equal(M.sum(D.SIX.map((r) => r[2])), 52); assert.equal(M.sum(D.ENTRY.map((r) => r[1])), 55); assert.equal(M.sum(D.ENTRY.map((r) => r[2])), 52);
  pair(M.wald(4, 55, 14, 52), [-0.335, -0.058], 6e-4); pair(M.newcombe(4, 55, 14, 52), [-0.3369, -0.0541], 6e-5); pair(M.agrestiCaffo(4, 55, 14, 52), [-0.330, -0.050], 6e-4); pair(M.miettinen(4, 55, 14, 52), [-0.342, -0.0575], 6e-4);
  pair(M.wilson(4, 55), [0.029, 0.173], 6e-4); pair(M.wilson(14, 52), [0.168, 0.4025], 6e-4); const r = M.ratioInterval(4, 55, 14, 52); pair([r.est, r.lo, r.hi], [0.27, 0.095, 0.768], 6e-4);
  pair(M.newcombe(12, 55, 24, 52), [-0.404, -0.064], 6e-4); near(M.splitTest(12, 36, 55, 52).two, 0.013, 6e-4);
  for (const f of [M.wald, M.newcombe, M.agrestiCaffo, M.miettinen]) { const a = f(8, 51, 9, 38), b = f(9, 38, 8, 51); pair(a, [-b[1], -b[0]], 1e-6); }
});
test('re-allotment: exact values, sums, and draws that meet them', () => {
  const t = M.splitTest(4, 18, 55, 52); near(t.mean, 9.25, 0.003); near(t.one, 0.006355, 1e-6); near(t.two, 0.008993, 1e-6); near(M.splitTest(4, 19, 55, 52).two, 0.00477, 1e-5); const w = M.splitTest(28, 32, 55, 52); near(w.one, 5.95e-7, 1e-9); near(w.two, 6.78e-7, 1e-9);
  near(M.sum(Array.from({ length: 19 }, (_, j) => M.hyper(j, 18, 55, 52))), 1, 1e-10); let low = 0, mean = 0; const N = 40000; for (let d = 0; d < N; d++) { const x = M.reallot(9, d, 18, 55, 52); low += x <= 6; mean += x / N; } near(low / N, M.splitTest(6, 18, 55, 52).one, 0.004); near(mean, 9.252, 0.03);
  for (let d = 1; d < 50; d++) { const s = []; const x = M.reallot(5, d, 18, 55, 52, s); assert.equal(M.sum(s), 55); assert.equal(s.length, 107); assert.equal(M.sum(s.slice(0, 18)), x); assert.equal(x, M.reallot(5, d, 18, 55, 52)); }
  near(M.better([1, 0], [0, 1]), 1, 0); near(M.better([3, 4], [3, 4]), 0.5, 1e-12);
});
test('twelve men: the formula equals a full count over all choices', () => {
  for (let k = 2; k <= 12; k++) { let all = 0, named = 0, any = 0; for (let s = 0; s < 4096; s++) { let c = 0; for (let b = s; b; b &= b - 1) c++; if (c !== k) continue; all++; const w = [0, 1, 2, 3, 4, 5].map((p) => ((s >> (2 * p)) & 3) === 3); named += w[0]; any += w.some(Boolean); } const q = M.pairChance(k); assert.deepEqual([q.all, q.namedWays, q.anyWays], [all, named, any]); }
  let hit = 0; for (let d = 0; d < 30000; d++) hit += M.wholePairs(M.deal(2, d), 2)[0]; near(hit / 30000, 1 / 66, 0.003); near(M.allLimit(2), 0.158, 1e-3);
});
test('blinding: no lean gives no bias, simulated trials meet the long run, agreement 78%', () => {
  near(M.agreement(), 0.78, 0.003); const z = M.longRun(0.4, 0, 0); assert.equal(z.open, z.drug); assert.equal(z.blind, z.drug); near(M.longRun(0, 0, 0).drug, 1, 1e-12); const L = M.longRun(0.3, 0, 0.32); assert.equal(L.blind, L.drug); near(L.open / L.blind, 0.64, 0.004); assert.ok(M.longRun(0.3, 0.2, 0).blind < L.drug);
  const c = [0, 0, 0, 0]; let turned = 0; for (let s = 1; s <= 400; s++) { const T = M.ratedTrial(s, 100, 0.3, 0, 0.32); c[0] += T.blind[0]; c[1] += T.blind[1]; c[2] += T.open[0]; c[3] += T.open[1]; turned += T.turned; } const or = (x0, x1) => M.oddsRatio(x1 / 40000, x0 / 40000); near(Math.log(or(c[0], c[1]) / L.blind), 0, 0.04); near(Math.log(or(c[2], c[3]) / L.open), 0, 0.04); near(turned / 80000, 0.054, 0.003);
});
test('response: the formula for passing bad days meets a simulation; no swing, no fall', () => { assert.equal(M.fallBack(65, 0), 0); let f = 0; const P = M.enrolled(3, 1500, 65, 10); for (const [x, m, e] of P) f += (x - m - e) / P.length; near(f, M.fallBack(65, 10), 0.9); near(M.fallBack(65, 10), 9.16, 0.01); });
test('at the door: average risk, bias formula and simulation agree; sealed means none', () => {
  near((M.ILL + M.WELL) / 2, 14 / 52, 1e-9); for (const how of ['alternate', 'open']) for (const q of [-1, -0.5, 0.5, 1]) near(M.sum([...M.doorTrials(3, how, q).diffs]) / M.TRIALS, 100 * M.doorBias(q), 1.3, `${how} ${q}`); near(M.sum([...M.doorTrials(3, 'sealed', 1).diffs]) / M.TRIALS, 0, 1.3); assert.equal(M.doorTrials(3, 'sealed', 1).first.turned, 0); assert.equal(M.doorBias(0.5), -M.doorBias(-0.5));
  for (const q of [-1, 0, 1]) { const r = M.doorTrials(8, 'open', q); assert.equal(M.sum(r.first.n), 107); }
  near(Math.exp(M.STEEP), 3.3, 0.03);
});
test('numbers in the text follow from the models', () => {
  const has = (n, list) => list.forEach((s) => assert.ok(text(n).includes(s), `${n}: ${s}`)); has('8.2', ['0.64 (0.43 to 0.96)', '0.71 (0.55 to 0.92)', '1.01 (0.86 to 1.18)', '78%', '6.5 mm']); has('8.4', ['1.5\\%', '16% to 100%', '9% and 52%']); near(M.pairChance(4).named, 0.091, 1e-3); near(M.pairChance(4).any, 0.515, 1e-3);
  has('8.5', ['7.3\\%-26.9\\%', '−33.7 to −5.4', '0.27 (0.095 to 0.77)', '23 or 24', '10 lives in 100']); near(100 * M.doorBias(0.5), -10.4, 0.05); has('8.12', ['9.25', '0.64%', '1 in 157', '0.0090', '43 points', '75%', '46%', '0.0048']);
  const A = D.SIX.map((r) => r[1]), B = D.SIX.map((r) => r[2]); near(M.better(A, B), 0.75, 0.005); near(M.better(D.ENTRY.map((r) => r[1]), D.ENTRY.map((r) => r[2])), 0.46, 0.005); const gaps = [1, 2, 3, 4, 5].map((c) => { const a = M.sum(A.slice(0, c)), b = M.sum(B.slice(0, c)); assert.ok(M.newcombe(a, 55, b, 52)[0] > 0); return 100 * (a / 55 - b / 52); }); near(Math.max(...gaps), 43.2, 0.05); assert.equal(gaps.indexOf(Math.max(...gaps)), 0); assert.equal(gaps.indexOf(Math.min(...gaps)), 4); near(gaps[4], 19.7, 0.05);
  for (const i of chapter.items) { const words = i.statement.replace(/\$\$[^]*?\$\$/g, ' ').split(/\s+/).length; assert.ok(words >= 60 && words <= 150, `${i.num}: ${words} words`); assert.ok(Object.keys(i.links).length); }
});

/* ── the views without a browser ── */
function run(viz, width = 1148) {
  const controls = [], stages = [], buttons = {}, out = { legend: [] }; let draw, read;
  const control = (label, value, extra = {}) => { const c = { label, value, el: { hidden: false }, set(x) { c.value = x; }, ...extra }; controls.push(c); return c; };
  const stage = (o) => { const s = { title: o.title, el: { style: {} }, calls: [], view: null, o: {}, width, height: 400, resize() { s.height = s.o.aspect * width; }, begin() {}, X: (x) => x, Y: (y) => y }; const api = new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { t.calls.push([k, ...a]); if (k === 'setView' || k === 'setScale') { if (k === 'setScale') a = [a[0].x, a[0].y]; for (const r of a) assert.ok(r.every(Number.isFinite) && r[0] < r[1], `${o.title} view ${JSON.stringify(a)}`); t.view = a; } else if (k === 'clip') a[0](); else if (k === 'raster') for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) a[0](t.view[0][0] + ((i + 0.5) / 40) * (t.view[0][1] - t.view[0][0]), t.view[1][0] + ((j + 0.5) / 40) * (t.view[1][1] - t.view[1][0])); else for (const x of a.slice(0, 4)) if (typeof x === 'number') assert.ok(!Number.isNaN(x), `${o.title}: ${k} got NaN`); return api; }) }); stages.push(s); return api; };
  viz({ stage, select: (l, options, value) => control(l, value, { options: options.map((x) => x.value) }), slider: (l, min, max, value, o = {}) => control(l, value, { min, max, fmt: o.fmt }), toggle: (l, value) => control(l, value, { toggle: true }), button: (l, fn) => { const b = { el: { hidden: false }, fn }; buttons[l] = b; return b; }, shareState: (k, a) => { out.share = a; }, legend: (rows) => { out.legend = rows; }, readout: (f) => { read = f; }, render: (f) => { draw = f; }, rgb: () => [1, 2, 3, 1], color: (c) => c });
  const go = (set = {}) => { for (const [k, x] of Object.entries(set)) { const c = controls.find((q) => q.label === k); assert.ok(c, k); c.value = x; } stages.forEach((s) => { s.calls = []; }); draw(); return read(); };
  return { go, controls, buttons, stages, out };
}
const bad = /NaN|undefined|Infinity|null|−0(\.0+)?\b(?!\.)|\b1 (callers|trials)|below below|= is below|\.\./;
for (const [name, viz] of [['blinding', V.blindViz], ['Lind', V.lindViz], ['streptomycin', V.strepViz], ['paper', V.paperViz]]) for (const width of [1148, 290]) test(`${name}, ${width} px: every mode, choice and slider end; no readout too long`, () => {
  const r = run(viz, width), [mode, ...rest] = r.controls, start = r.controls.map((c) => c.value); let slow = 0, longest = '';
  const go = () => { const t = performance.now(), s = r.go(); slow = Math.max(slow, performance.now() - t); if (s.length > longest.length) longest = s; assert.ok(!bad.test(s), s); assert.ok(r.out.legend.length); };
  const walk = (cs, k) => { if (k === cs.length) { go(); const live = rest.filter((c) => c.min !== undefined && !c.el.hidden); for (const c of live) { const keep = c.value, ints = c.max - c.min <= 40 && Number.isInteger(c.min) && Number.isInteger(c.max) ? Array.from({ length: c.max - c.min + 1 }, (_, i) => c.min + i) : [c.min, c.max]; for (const x of ints) { c.value = x; go(); } c.value = keep; } if (live.length <= 5) for (let b = 0; b < 2 ** live.length; b++) { const keep = live.map((c) => c.value); live.forEach((c, i) => { c.value = (b >> i) & 1 ? c.max : c.min; }); go(); live.forEach((c, i) => { c.value = keep[i]; }); } return; } for (const x of cs[k].options ?? [false, true]) { cs[k].value = x; walk(cs, k + 1); } };
  for (const m of mode.options) { r.controls.forEach((c, i) => { c.value = start[i]; }); mode.value = m; r.go(); walk(rest.filter((c) => (c.options || c.toggle) && !c.el.hidden), 0); }
  const plain = longest.replace(/\*\*/g, ''); console.log(name, 'slowest draw', slow.toFixed(0), 'ms; longest readout', plain.length, plain); assert.ok(plain.length <= 275, `${plain.length}: ${plain}`);
});
test('sentences follow the numbers', () => {
  const b = run(V.blindViz); let s = b.go({ 'blind the second assessor too': true }); assert.match(s, /ratio \*\*1\.00\*\*.*only chance separates/s); assert.match(s, /changed 0 of 200/); assert.ok(!b.out.legend.some((q) => q[0] === 'gold')); s = b.go({ 'added by patients and carers who know': 0.3 }); assert.match(s, /cannot remove what patients and carers add/);
  s = b.go({ show: 'placebo', 'real relief by the placebo': 0, 'polite answers': 0 }); assert.match(s, /placebo does nothing, and its group still gets better/); s = b.go({ 'day-to-day swing': 0, 'healing with time': 0 }); assert.match(s, /Nothing moves/);
  const p = run(V.strepViz); s = p.go(); assert.match(s, /4 of 55 \(7\.3%\) against 14 of 52 \(26\.9%\) died: \*\*−19\.7 points\*\*, 95% interval −33\.7 to −5\.4.*All four methods leave “no difference” outside/s); s = p.go({ 'confidence (%)': 99.9 }); assert.match(s, /inside/); s = p.go({ 'confidence (%)': 95, 'deaths in': 'later' }); assert.match(s, /8 of 51.*9 of 38.*inside.*alive at six months/s); s = p.go({ 'deaths in': 'year', '15 early control deaths, as Crofton wrote': true }); assert.match(s, /24 of 52/);
  s = p.go({ show: 'first', 'B: person by person': true, 'C: next place hidden': true, 'D: treats ill people': true }); assert.match(s, /MRC, streptomycin \(1947\).*open: Lind \(1747\), Feldman and Hinshaw \(1944\)/s); s = p.go({ 'A: chance decides': false }); assert.match(s, /in this list is \*\*MRC, patulin.*left open: Lind \(1747\), Hamilton \(1816\), Fibiger \(1898\)/s);
  const q = run(V.paperViz); s = q.go(); assert.match(s, /4 or fewer of the 18 deaths in \*\*about 1 of 157\*\*.*This is the real split/s); s = q.go({ 'deaths with streptomycin, of 18': 9 }); assert.match(s, /real split was 4/); s = q.go({ show: 'who', step: 2, 'hang the list on the wall instead': true }); assert.match(s, /Random numbers do not prevent/);
  s = q.go({ step: 4 }); assert.match(s, /Step 4: the next line is used.*before the patient was accepted/s); assert.ok(!/envelope/.test(s)); s = q.go({ 'hang the list on the wall instead': false }); assert.match(s, /Step 4: the envelope is opened/); s = q.go({ show: 'deal', 'deaths with streptomycin, of 18': 9 }); assert.match(s, /\*\*55\.0% of\*\* re-allotments/);
  const l = run(V.lindViz); s = l.go({ show: 'chance' }); assert.match(s, /1 of 66.*yardstick/s); s = l.go({ 'count a deal if': 'any' }); assert.match(s, /6 of 66/); s = l.go({ show: 'trial', 'day of the trial': 3 }); assert.match(s, /Day 3 of 6/); s = l.go({ remedy: 'cider', 'day of the trial': 13 }); assert.match(s, /Day 13 of 14/); l.go({ 'day of the trial': 0 }); assert.ok(!l.out.legend.some((x) => /course/.test(x[1]))); l.go({ 'day of the trial': 1 }); assert.equal(l.out.legend.filter((x) => /course/.test(x[1])).length, 2);
});
test('the winner of every question is the first row that answers yes to all of it, and is called first in this list only', () => {
  const p = run(V.strepViz), keys = ['A: chance decides', 'B: person by person', 'C: next place hidden', 'D: treats ill people'], want = { A: 'Nuremberg', B: 'Hamilton', C: 'MRC, patulin', D: 'Lind', BD: 'Hamilton', AB: 'Feldman', AD: 'Amberson', ABCD: 'MRC, streptomycin' };
  assert.deepEqual(D.FIRSTS.map((r) => r.year), D.FIRSTS.map((r) => r.year).sort((a, b) => a - b)); assert.ok(text('8.5').includes('thirteen comparisons')); assert.equal(D.FIRSTS.length, 13);
  for (let b = 1; b < 16; b++) { const on = keys.map((_, i) => Boolean((b >> i) & 1)), row = D.FIRSTS.find((r) => r.f.every((x, i) => !on[i] || x === 1)), s = p.go({ show: 'first', ...Object.fromEntries(keys.map((k, i) => [k, on[i]])) }), name = 'ABCD'.split('').filter((_, i) => on[i]).join(''); assert.ok(s.includes(`the first clear yes in this list is **${row.name} (${row.year})**`), s); if (want[name]) assert.ok(row.name.startsWith(want[name]), `${name}: ${row.name}`); }
});
test('reviews: the verdict follows the counts shown at every setting', () => {
  const b = run(V.blindViz); for (let q = 40; q <= 200; q++) { const s = b.go({ show: 'found', 'one ratio to try': q / 100 }), n = (k) => D.LEAN.filter((r) => r.kind === k && r.lo <= q / 100 && q / 100 <= r.hi).length, [x, y] = [n('same'), n('different')]; assert.ok(s.includes(`${x} of the 4 blue and ${y} of the 4 orange`), s); assert.equal(/Most intervals of both/.test(s), x > 2 && y > 2, s); assert.equal(/Some intervals of each/.test(s), x > 0 && y > 0 && !(x > 2 && y > 2), s); }
});
test('errors of a fair assessor pull the odds ratio towards 1, as the idea says', () => { const p = (d) => M.Phi(-M.LINE / Math.hypot(1, M.NOISE) - d), none = M.oddsRatio(p(0.3), p(0)); near(none, 0.62, 0.004); near(M.longRun(0.3, 0, 0).drug, 0.66, 0.004); assert.ok(text('8.2').includes('from 0.62 to 0.66')); });
