import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/media/ch01c.model.shared.js'; import { LITERATURES, RANGES } from '../content/media/ch01c.data.shared.js'; import * as V from '../content/media/ch01c.viz.js'; import chapter from '../content/media/ch01-c.js'; import syllabus from '../content/media/syllabus.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));
const by = Object.fromEntries(LITERATURES.map((l) => [l.id, l])), KINDS = ['same', 'even', 'uneven', 'wild'];

test('items follow the plan', () => {
  const plan = syllabus.chapters[0].items; for (const it of chapter.items) { const p = plan.find((x) => x.num === it.num); assert.deepEqual([it.kind, it.name, it.deps, it.paper, it.introduces], [p.kind, p.name, p.deps, p.paper, p.introduces]); } assert.deepEqual(chapter.items.map((i) => i.num), ['1.9', '1.10', '1.11']);
  for (const it of chapter.items) assert.ok(!/['"]/.test([it.statement, it.idea, it.caption, it.scope].join('').replace(/\$[^$]*\$/g, '')), `${it.num}: straight quotes`);
});
test('1.9: laws of survival, against copies burned one by one', () => {
  for (const k of KINDS) for (const [m, p] of [[2, 0.2], [12, 0.1], [30, 0.6]]) {
    const q = M.survivors(k, m, p); near(q.reduce((a, b) => a + b, 0), 1, 1e-5, `${k} total`); near(q.reduce((a, b, i) => a + b * i, 0), m * p, 1e-3 * m, `${k} mean`);
    const c = M.left(M.tradition(k, m, 20000, 5), p); for (let j = 0; j < 3; j++) near(c.filter((x) => x === j).length / 20000, q[j], 0.013, `${k} ${m} ${p} P(${j})`);
  }
  const w = M.tradition('uneven', 12, 200, 3), a = M.left(w, 0.1), b = M.left(w, 0.3); assert.ok(a.every((x, i) => x <= b[i])); assert.ok(w.every((x) => x.length >= 1));
});
test('1.9: the estimator where the truth is known', () => {
  const ratio = (k, m, p) => { const t = M.target(k, m, p); return (t.est - t.seen) / t.lost; };
  for (const N of [2, 3, 5, 10]) near(ratio('same', N, 0.13), N / (N - 1), 1e-9); near(ratio('uneven', 12, 0.1), 0.61, 0.005); near(ratio('even', 12, 0.1), 1.01, 0.01);
  for (const [k, m, p, want] of [['even', 12, 0.1, 200], ['uneven', 12, 0.1, 166], ['wild', 12, 0.1, 123], ['wild', 12, 0.4, 235]]) { near(200 * M.target(k, m, p).est, want, 0.8); near(M.quantile(M.manyRuns(k, m, p, 0, 1500, 9).est, 0.5), want, 4, `${k} median`); }
  near(M.manyRuns('uneven', 12, 0.1, 0, 1500, 4).seen, 114, 1); near(M.manyRuns('wild', 12, 0.1, 0, 1500, 4).seen, 76, 1); near(M.manyRuns('even', 12, 0.1, 0, 1500, 4).seen, 140, 1); const r = M.manyRuns('uneven', 12, 0.1, 0, 3000, 4).est; near(M.quantile(r, 0.05), 140, 3); near(M.quantile(r, 0.95), 205, 5);
  near(200 * M.target('even', 12, 0.1, 0.1).est, 277, 3); // facts file: 278
  // independent draws from any fixed chances: the bound holds for the expectations, with equality for equal chances
  const rnd = M.random(8); for (let t = 0; t < 30; t++) { const n = 20 + 10 * t, raw = Array.from({ length: 60 }, () => (t ? rnd() ** (t % 5) : 1)), s = raw.reduce((x, y) => x + y, 0); let f0 = 0, f1 = 0, f2 = 0; for (const x of raw) { const p = x / s; f0 += (1 - p) ** n; f1 += n * p * (1 - p) ** (n - 1); f2 += (n * (n - 1) / 2) * p * p * (1 - p) ** (n - 2); } const low = ((n - 1) / n) * f1 * f1 / (2 * f2); assert.ok(f0 >= low - 1e-9); if (t % 5 === 0) near(f0, low, 1e-9); }
  says('1.9', '140 seen', '114 and 166', '76 and 123', 'about 235', '140 to 205');
});
test('1.9: fires', () => {
  const X = M.shelves('uneven', 12, 1, 3); for (let l = 0; l < 20; l++) for (let w = 0; w < 200; w++) if (X[l * 200 + w]) assert.equal(l, Math.floor(w / 10)); assert.deepEqual([...M.order(4)].sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i));
  const f = (h) => M.fireRuns('uneven', 12, h, 4, 400, 77).mid; near(f(0), 183, 4); near(f(0.9), 130, 7); near(f(1), 41.5, 3); says('1.9', 'about 130', 'about 40'); assert.equal(M.fireRuns('uneven', 12, 0.5, 20, 5, 1).mid >= 200, true);
});
test('1.11: table, ranges and tests on the real catalogue', () => {
  const want = { dutch: [75, 167, 45, 13, 152, 49.2, 7.5, 30, 68], english: [69, 176, 42, 8, 179, 38.6, 4.9, 21, 61], french: [222, 1473, 90, 21, 415, 53.5, 5.4, 39, 68], german: [128, 1088, 36, 19, 162, 79, 14.5, 62, 90], icelandic: [117, 295, 44, 28, 151, 77.3, 16.9, 62, 88], irish: [188, 449, 69, 54, 232, 81, 19.2, 70, 89] };
  const all = []; for (const [id, w] of Object.entries(want)) { const c = M.without(by[id].rows), t = M.tally(c), i = M.interval(t.S, t.n, t.f1, t.f2); all.push(...c); assert.deepEqual([t.S, t.n, t.f1, t.f2], w.slice(0, 4)); near(t.est, w[4], 0.51); near(100 * t.S / t.est, w[5], 0.06); near(100 * t.n / M.leastDocuments(t.n, t.f1, t.f2), w[6], 0.06); near(100 * t.S / i[1], w[7], 0.6); near(100 * t.S / i[0], w[8], 0.6); assert.ok(text['1.11'].includes(`&${w[0]}&${w[2]}&${w[3]}&${w[4]}&${Math.round(w[5])}\\%`), id); near(M.expected(c, t.n).est, t.est, 1e-9); }
  const u = M.tally(all); assert.deepEqual([u.S, u.n], [799, 3648]); near(u.est, 1170, 0.6); near(M.leastDocuments(u.n, u.f1, u.f2), 40614, 1);
  const held = (id) => [0, 1, 2, 3].map((i) => by[id].rows.reduce((a, r) => a + r[i] * r[4], 0)); // one library, one name: counted again in the spreadsheets
  assert.deepEqual(Object.keys(by).map(held), [[23, 22, 15, 107], [52, 25, 17, 82], [537, 117, 66, 753], [101, 92, 84, 811], [179, 56, 31, 29], [152, 136, 64, 97]]);
  // without the largest holder
  for (const [id, n, est] of [['english', 124, 102], ['icelandic', 116, 174], ['irish', 297, 265], ['french', 936, 278]]) { const t = M.tally(M.without(by[id].rows, [1, 0, 0])), r = { lo: RANGES[id][1][0], hi: RANGES[id][1][1] }; assert.equal(t.n, n); near(t.est, est, 0.5); assert.equal(t.est > r.hi, id === 'irish', id); assert.ok(t.est > r.lo); }
  for (const id of Object.keys(RANGES)) for (const k of [1, 2, 5, 7]) { const n = M.tally(M.without(by[id].rows, [k & 1, k & 2, k & 4])).n, r = M.thinRuns(M.without(by[id].rows), n, 2000, 31), w = r.hi - r.lo; near(RANGES[id][k][0], r.lo, 0.06 * w, `${id} ${k}`); near(RANGES[id][k][1], r.hi, 0.12 * w, `${id} ${k}`); }
  // exact expectations against random draws
  for (const id of ['english', 'french', 'irish']) { const c = M.without(by[id].rows), n = c.reduce((a, b) => a + b, 0), k = Math.round(n / 2), e = M.expected(c, k); let S = 0, f1 = 0, f2 = 0; for (let t = 0; t < 500; t++) { const q = M.tally(M.thin(c, k, 50 + t)); assert.equal(q.n, k); S += q.S / 500; f1 += q.f1 / 500; f2 += q.f2 / 500; } near(S, e.S, 1); near(f1, e.f1, 1); near(f2, e.f2, 0.8); }
  near(69 / M.chao(69, 180, 38, 12), 0.54, 0.005); const e = (id, x) => { const c = M.without(by[id].rows), n = c.reduce((a, b) => a + b, 0); return M.expected(c, Math.round(n * x)).est / M.tally(c).est; }; assert.ok(e('irish', 0.5) > 0.95 && e('french', 0.5) < 0.66);
});
test('1.10: claims, evidence and the invented test', () => {
  assert.equal(V.CLAIMS.length, 12); assert.deepEqual(V.CLAIMS.filter((c) => c.ours === 'shown').map((c) => c.page), [309, 310]); assert.ok(V.CLAIMS.every((c) => c.page >= 304 && c.page <= 345));
  assert.equal(V.effect('mind', 0, 'vai')[0], 'against'); assert.equal(V.effect('mind', 1, 'vai')[0], 'none'); assert.equal(V.effect('greece', 0, 'doubt')[0], 'limits'); assert.equal(V.effect('past', 0, 'vansina')[0], 'none');
  // the first comparison sees only the sum, the second only reading plus head start; 95% ranges miss about one time in twenty
  let miss = 0; for (let s = 1; s <= 1000; s++) { const g = M.groups(16, 6, 0, 60, s), a = M.gap(g[0], g[2]), b = M.gap(g[0], g[1]); if (a.lo > 22 || a.hi < 22) miss++; if (b.lo > 6 || b.hi < 6) miss++; } near(miss / 2000, 0.05, 0.02); const g = M.groups(16, 0, 10, 20000, 1); near(M.gap(g[0], g[1]).d, 10, 0.4); near(M.gap(g[0], g[2]).d, 16, 0.4);
});

/** Runs a view without a browser. */
function mount(viz) {
  let draw, read, legend = []; const ctl = [], saved = {}, ctx = new Proxy({ measureText: (t) => ({ width: 7 * t.length }) }, { get: (t, k) => t[k] ?? (() => {}), set: () => true });
  const add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false }, ...o, set(x, f) { c.value = x; if (o.kind !== 'select' || f?.fire) o.onChange?.(x); }, user(x) { c.value = x; o.onChange?.(x); } }; ctl.push(c); return c; };
  const v = { slider: (l, min, max, val, o) => add(l, val, { min, max, ...o, kind: 'slider' }), select: (l, options, val, o) => add(l, val, { options, ...o, kind: 'select' }), toggle: (l, val, o) => add(l, val, { ...o, kind: 'toggle' }), button: (l, fn) => { const b = { label: l, hidden: false, textContent: l, press: fn, kind: 'button' }; ctl.push(b); return b; }, shareState: (k, a) => { saved[k] = a; }, color: () => '#000', invalidate() {}, onCleanup() {}, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, rng: (s) => M.random(s) };
  v.stage = (o) => new Proxy({ o: { ...o }, el: { style: {} }, W: 285, H: 300, ctx }, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const x of a.flat(3)) if (typeof x === 'number') assert.ok(Number.isFinite(x) || k === 'fn', `${String(k)} got ${x}`); }), set: (t, k, x) => { t[k] = x; return true; } });
  viz(v); const state = () => { draw(); const r = read(); assert.ok(r.length > 20 && r.length <= 300, `${r.length}: ${r}`); assert.ok(!/NaN|undefined|null|Infinity|\b1 (points|tales|works|singles|pairs)\b/.test(r + JSON.stringify(legend)), r); assert.equal(new Set(legend.map((l) => JSON.stringify([l[0], l[2]]))).size, legend.length, `twin swatches ${JSON.stringify(legend)}`); return r; }; return { ctl, state, saved, find: (l) => ctl.find((c) => c.label.includes(l)) };
}
for (const [name, viz] of [['1.9', V.lostViz], ['1.10', V.essayViz], ['1.11', V.booksViz]]) test(`${name}: readouts at the ends and at odd combinations`, () => {
  const a = mount(viz), mode = a.ctl[0], rnd = M.random(4); let longest = ''; for (const o of mode.options) { mode.value = o.value; const see = () => { const r = a.state(); if (r.length > longest.length) longest = r; }; see(); for (const c of a.ctl.slice(1)) { if (c.kind === 'button') { c.press(); see(); c.press(); see(); continue; } const old = c.value; for (const x of c.kind === 'slider' ? [c.min, c.max] : c.kind === 'toggle' ? [true, false] : c.options.map((q) => q.value)) { c.user(x); see(); } c.user(old); }
    for (let t = 0; t < 60; t++) { for (const c of a.ctl.slice(1)) { if (c.kind === 'button') { if (rnd() < 0.3) c.press(); } else if (c.kind === 'slider') c.user(Math.min(c.max, c.min + Math.floor(rnd() * ((c.max - c.min) / (c.step ?? 1) + 1)) * (c.step ?? 1))); else if (c.kind === 'toggle') c.user(rnd() < 0.5); else c.user(c.options[Math.floor(rnd() * c.options.length)].value); } see(); } }
  for (const s of Object.values(a.saved)) { const d = JSON.parse(JSON.stringify(s.get())); assert.ok(s.validate(d)); s.set(d); assert.deepEqual(JSON.parse(JSON.stringify(s.get())), d); assert.ok(!s.validate({})); } console.log(name, longest.length, longest);
});
test('1.9: what the caption promises, in order', () => {
  const a = mount(V.lostViz), kind = a.find('how tales'), m = a.find('copies per tale'); a.find('Uncover').press(); kind.value = 'even'; assert.match(a.state(), /about right/); kind.value = 'wild'; assert.match(a.state(), /too low/); kind.value = 'same'; m.value = 2; assert.match(a.state(), /2\.0 times the true loss/);
  a.ctl[0].value = 'runs'; kind.value = 'uneven'; m.value = 12; assert.match(a.state(), /too low/); const e = a.find('unknown tale'), num = () => +a.state().match(/tend to ([\d,]+)/)[1].replace(',', ''), before = num(); e.value = 10; assert.ok(num() > before + 30);
  a.ctl[0].value = 'fire'; a.find('home library').value = 100; assert.match(a.state(), /no trace/);
});
test('1.9: with misfiled copies the line counts entries, not tales', () => {
  const a = mount(V.lostViz), e = a.find('unknown tale'); a.ctl[0].value = 'runs'; assert.match(a.state(), /Truth 200, seen 1\d\d on average/); a.find('copies that survive').value = 30; e.value = 10; assert.match(a.state(), /Truth 200; the catalogue lists 23\d on average, false entries included/); assert.ok(!/seen/.test(a.state()));
  a.find('how tales').value = 'same'; a.find('copies per tale').value = 2; assert.match(a.state(), /small stock both add/);
  // two copies each: the limit is twice the loss, a single tradition scatters widely
  const r = M.manyRuns('same', 2, 0.1, 0, 2000, 3).est; assert.ok(M.quantile(r, 0.05) < 160 && M.quantile(r, 0.95) > 800);
  const w = Array.from({ length: 400 }, (_, s) => { const t = M.tally(M.left(M.tradition('wild', 12, 200, s + 1), 0.1)); return (t.est - t.S) / (200 - t.S); }); assert.ok(w.filter((x) => x < 0.5).length > 240, `most losses missed in ${w.filter((x) => x < 0.5).length} of 400`);
});
test('1.10: verdicts follow from the evidence and the numbers', () => {
  const a = mount(V.essayViz), topic = a.find('claim about'), all = a.find('Lay all'), none = a.find('Take all'), lay = a.ctl.find((c) => c.kind === 'button' && /evidence/.test(c.label)), card = a.ctl.find((c) => c.label === 'evidence'); a.ctl[0].value = 'weigh';
  all.press(); for (const [t, falls] of [['mind', true], ['script', true], ['past', true], ['greece', false]]) { topic.value = t; assert.equal(/falls|counter-case/.test(a.state()), falls, t); } assert.match(a.state(), /Not established/);
  topic.value = 'past'; assert.match(a.state(), /sound: set recital\./); none.press(); card.value = 'vansina'; lay.press(); assert.match(a.state(), /Nothing laid here tests it/);
  a.ctl[0].value = 'test'; const early = a.find('earlier studies'), vai = a.find('Vai design'), ahead = a.find('head start'), other = a.find('Test other'), seen = new Set(); vai.value = true; early.value = false; assert.match(a.state(), /Reading is measured/); ahead.value = 10; assert.match(a.state(), /not reading alone/); early.value = true; assert.match(a.state(), /wrong place/);
  for (const h of [0, 1, 2, 10]) { ahead.value = h; for (let t = 0; t < 150; t++) { other.press(); const g = M.groups(16, 0, h, 100, a.saved['sorting and evidence'].get().seed), o = M.gap(g[0], g[2]), b = M.gap(g[0], g[1]), inside = o.lo <= 16 && o.hi >= 16 && b.lo <= 0 && b.hi >= 0, r = a.state(), last = r.split('\n').at(-1); assert.equal(/read off|still lies/.test(last), inside, last); if (!h) assert.ok(!/head start/.test(last)); if (b.lo > 0 && h) assert.match(last, /wrong place/); else assert.ok(!/wrong place/.test(last)); seen.add(last); } } assert.equal(seen.size, 6, [...seen].join('\n'));
});
test('1.11: what the caption promises about the closed library', () => {
  const a = mount(V.booksViz); a.ctl[0].value = 'burn'; assert.equal(a.find('largest').value, true); for (const id of ['english', 'icelandic', 'irish']) { a.find('literature').value = id; assert.match(a.state(), /Outside that range now: Irish \(just above\)\.$/); } a.find('literature').value = 'icelandic'; assert.match(a.state(), /116 of 295 documents, estimate \*\*174\*\*/); says('1.11', '167 documents', 'already closed', 'For English and Icelandic it stays inside');
});
