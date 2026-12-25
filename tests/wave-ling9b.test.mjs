import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as M from '../content/ling/ch09b.model.shared.js'; import * as D from '../content/ling/ch09b.data.shared.js'; import * as V from '../content/ling/ch09b.viz.js'; import chapter from '../content/ling/ch09-b.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));
const ten = (out = [], drop = false, age) => D.TEN.map((_, i) => i).filter((i) => !out.includes(i)).map((i) => M.record(i, drop, age));

test('items and data', () => {
  assert.deepEqual(chapter.items.map((i) => [i.num, i.kind, i.name]), [['9.4', 'Method', 'Lexicostatistics and the Swadesh list'], ['9.5', 'Method', 'Glottochronology'], ['9.6', 'Phenomenon', 'Why glottochronology fails: rates vary'], ['9.12', 'Paper', 'Lexico-statistic Dating of Prehistoric Ethnic Contacts']]);
  const s = fs.readFileSync(new URL('../content/ling/ch09b.data.shared.js', import.meta.url), 'utf8'); assert.ok(s.length < 150000); assert.match(s, /CC BY 4\.0/);
  assert.equal(M.TABLE.length, 170); assert.ok(M.TABLE.every((r) => r.words.length === 11)); assert.equal(M.NORSE_ROWS.length, 170); for (const p of [...D.TEN, ...D.LIVING]) assert.equal(p.at(-1).length, 170);
  assert.deepEqual([M.LISTS.s52.length, M.LISTS.s55.length], [133, 80]); assert.equal(M.TABLE.find((r) => r.gloss === 'dirty').sets, 69); for (const w of ['two', 'five']) assert.equal(M.TABLE.find((r) => r.gloss === w).sets, 1);
  // the two extracts agree where they overlap
  const at = (n) => D.LANGS.indexOf(n); for (const [a, b, code] of D.LIVING) if (at(a) >= 0 && at(b) >= 0) assert.equal(M.TABLE.map((r) => ({ 1: '1', 0: '0', '-1': '.' })[M.cognate(r, at(a), at(b))]).join(''), code);
  assert.equal(M.norse(1).kept, M.record(2).kept);
});
test('repairs: luck at equal pace, loans on both sides, the ceiling, Germanic lines', () => {
  for (const [n, p] of [[200, 0.9], [100, 0.77], [50, 0.62]]) near(M.trials(1, 2.5, n, 4000, 5).average, p, 0.03); says('9.4', 'larger than the luck of the count', 'long enough', 'about 6 of 10 lists');
  const row = (w) => M.TABLE.find((r) => r.gloss === w); assert.ok(M.bothBorrowed(row('fruit'), 0, 1)); assert.ok(!M.bothBorrowed(row('fruit'), 0, 5) && !M.bothBorrowed(row('two'), 0, 1)); assert.equal(M.TABLE.filter((r) => M.bothBorrowed(r, 0, 1)).length, 1);
  const lid = M.date(M.contactFloor(0.81, 0.1), 0.81); near(lid, 3819, 1); assert.ok(M.drawPairs(200, 0.81, 8, 0.1, 40, 1).some((d) => d.t > lid)); assert.ok(M.date(M.withContact(0.81, 8, 0.1), 0.81) < lid);
  assert.equal(D.TEN.filter((t) => ['English', 'Icelandic', 'German'].includes(t[1])).length, 3); says('9.6', 'three of them are Germanic');
  let r = run(V.sharesViz); r.set('languages', 0); r.set('word pair', 18); r.set('show the spec', true); for (const x of ['1', '2']) { r.set('Do the two', x); assert.match(r.go(), /disagree with you on \*\*0\*\*[^]*both sides \*\*borrowed/); }
  r = run(V.clockViz); r.set('time since', 0); const t = r.go(); assert.match(t, /At the split/); assert.doesNotMatch(t, /but only|Read backwards/); r.set('show', 'check'); r.set('unnoticed', 10); assert.match(r.go(), /average share stays below 3,819 years; single lists scatter/);
});
test('intervals and tails against known values', () => {
  near(M.dated(5, 100, 0.805).lo, 5029, 1); near(M.dated(5, 100, 0.805).hi, 9470, 1); near(M.chiTail(21.666, 9), 0.01, 1e-5); near(M.chiTail(26.217, 12), 0.01, 1e-5); near(M.chiTail(3.841, 1), 0.05, 1e-4); near(M.exact(0, 100)[1], 0.0362, 1e-4); near(M.exact(100, 100)[0], 0.9638, 1e-4); near(M.exact(50, 100)[0], 0.3983, 1e-4); near(M.binomial(170, 0.3).reduce((a, b) => a + b), 1, 1e-10);
});
test('9.4: shares, trees and the turning point', () => {
  const q = M.shares(M.LISTS.all); assert.deepEqual([q.k[0][1], q.k[0][5], q.k[3][4], q.k[5][6], q.k[8][9]], [95, 34, 143, 132, 127]); near(Math.sqrt(0.56 * 0.44 / 170), 0.038, 5e-4);
  const tree = (how, loans = false, l = 'all') => M.grow(M.shares(M.LISTS[l], loans).s, how); assert.equal(M.hasClade(tree('avg'), M.WEST), false); assert.ok(M.hasClade(tree('avg'), [1, 2, 3, 4])); assert.ok(M.hasClade(tree('nj'), M.WEST)); assert.equal(M.hasClade(tree('nj', true), M.WEST), false); near(M.support(M.LISTS.all, false, 'avg').of([1, 2, 3, 4]), 0.88, 0.03); near(M.support(M.LISTS.all, false, 'avg', 1000).of([1, 2, 3, 4]), 0.88, 0.04);
  for (const tau of [1, 2, 2.9]) { const f = M.flip(tau); for (const m of [f - 0.01, f + 0.01]) { const e = M.expectedShares(m, tau); assert.equal(e[0][1] > e[1][2], m < f); assert.equal(M.hasClade(M.average(e), [0, 1]), m < f); assert.ok(M.hasClade(M.neighbour(e), [0, 1])); } } near(M.flip(2), 2, 1e-12);
  // additive distances are given back exactly: B-C branch lengths, whatever the pace of A
  const t = M.neighbour(M.expectedShares(4, 2)), leaf = (n, i) => (n.kids ? n.kids.map((k) => leaf(k, i)).find(Boolean) : n.members[0] === i ? n : null); near(leaf(t, 0).len, 4 * 2 * M.RATE, 1e-9); near(leaf(t, 1).len, 2 * M.RATE, 1e-9); near(leaf(t, 2).len, 3 * M.RATE, 1e-9);
  // the simulated lists have the expected shares
  const s = M.trials(1.5, 2, 100000, 1).first, e = M.expectedShares(1.5, 2); for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) near(s[i][j], e[i][j], 0.008);
});
test('9.5: the law, the range and the ceiling', () => {
  near(M.halfLife(0.81), 3290, 1); const d = M.dated(120, 200, 0.81); near(d.t, 1212, 1); near(d.lo, 956, 1); near(d.hi, 1513, 1); says('9.5', '3,290', '1,212', '956 to 1,513'); for (const t of [0.5, 3, 9]) near(M.date(M.shared(0.7, t), 0.7), 1000 * t, 1e-6);
  const l = M.lifetimes(60000, 4), q = M.tally(l, 0.81, 2); near(q.both / 60000, 0.81 ** 4, 0.006); near(q.a / 60000, 0.81 ** 2, 0.006);
  for (const n of [100, 200]) for (const r of [0.6, 0.81, 0.95]) for (const t of [0.5, 2, 5, 8]) assert.ok(M.coverage(n, r, t, 0) >= 0.95 - 1e-9); assert.ok(M.coverage(200, 0.81, 2, 0.1) < 0.8);
  // contact: the solution obeys its equation, and stays above the floor
  const p = (t) => M.withContact(0.81, t, 0.2), a = -2 * Math.log(0.81), m = -Math.log(0.8); near((p(3.0001) - p(2.9999)) / 0.0002, -a * p(3) + m * (1 - p(3)), 1e-6); near(p(200), M.contactFloor(0.81, 0.2), 1e-9); near(p(0), 1, 1e-12); near(M.withContact(0.81, 3, 0), M.shared(0.81, 3), 1e-12);
});
test('9.6: ten lines, two heirs, unequal words', () => {
  const c = M.common(ten()); near(c.r, 0.7933, 1e-4); near(c.chi, 57.97, 0.01); near(M.rateOf(M.record(8)), 0.673, 5e-4); near(M.rateOf(M.record(3)), 0.878, 5e-4); assert.ok(M.common(ten([1, 8])).p > 0.01 && M.common(ten([8])).p < 0.01 && M.common(ten([1])).p < 0.01 && M.common(ten([], true)).p < 0.01); near(M.rateOf(M.record(1, true)), 0.814, 5e-4); near(1000 * Math.log(48 / 167) / Math.log(M.common(ten([8])).r), 6036, 5);
  assert.deepEqual([M.record(1).lost, M.record(1).loans, M.record(2).lost, M.record(2).loans], [54, 26, 24, 1]); assert.deepEqual([M.norse(1).kept, M.norse(2).kept], [146, 123]); near(1000 * Math.log(0.95) / Math.log(0.81), 243, 1);
  assert.equal(M.SCORES.reduce((a, b) => a + b), 160); assert.equal(M.SCORES[10], 12); assert.equal(M.SCORES.slice(0, 5).reduce((a, b) => a + b), 16); assert.deepEqual(M.WORD_SCORES.filter((w) => w.score === 10).map((w) => M.TABLE[w.i].gloss.replace(' (insect)', '')).sort(), 'come ear five fly four hand name one star three tongue two'.split(' ').sort());
  const e = M.expectedScores(0); near(e[10], 3.4, 0.05); near(e.slice(0, 5).reduce((a, b) => a + b), 5.1, 0.1); for (const d of [0, 0.5, 0.95]) { const x = M.expectedScores(d); near(x.reduce((a, b) => a + b), 160, 1e-6); near(x.reduce((s, q, k) => s + k * q, 0), M.SCORES.reduce((s, q, k) => s + k * q, 0), 1e-5); }
  // published check: halves at .95 and .65, rate fitted at 1 millennium
  const a = -Math.log(0.95), b = -Math.log(0.65), r = Math.exp(-(a + b) / 2); [1, 1.7, 2.57, 3.15, 3.67, 4.17].forEach((x, i) => near(M.readAge(r, (b - a) / (a + b), 1, [1, 2, 4, 6, 8, 10][i]), x, 0.006)); near(M.readAge(0.8, 0, 3, 7), 7, 1e-9);
});
test('9.12: the date as a ratio', () => {
  near(M.calibrated(1, 0).t, 800, 1); near(M.calibrated(3, 0).t, 2237, 1); const all = D.TEN.map((_, c) => M.calibrated(c, 0).t); near(Math.min(...all), 735, 1); near(Math.max(...all), 2237, 1); D.TEN.forEach((_, c) => near(M.calibrated(c, 7).t / M.calibrated(c, 0).t, M.calibrated(0, 7).t / M.calibrated(0, 0).t, 1e-9)); near(M.SPREAD.rel, 0.353, 0.001);
  // the 95% factor against repeated counting
  const q = M.calibrated(0, 0), u = M.rng(5), draw = (p, n) => { let k = 0; for (let i = 0; i < n; i++) k += u() < p; return k / n; }; let hit = 0; for (let i = 0; i < 4000; i++) { const t = (q.T * Math.log(draw(q.c, 170))) / (2 * Math.log(draw(q.s, 170))); hit += t > q.lo && t < q.hi; } near(hit / 4000, 0.95, 0.012);
});

/* The views without a browser: every option and the ends of every slider, alone and in random combinations. */
function run(view) {
  const ctl = [], used = new Set(), shares = {}; let draw, read, legend = []; const clicks = [], add = (label, value, o = {}, more = {}) => { const c = { label, value, el: {}, set(x) { this.value = x; o.onChange?.(x); }, ...more }; ctl.push(c); return c; };
  const ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (s) => ({ width: 7 * s.length }) : () => {}), set: (_, k, x) => { if (typeof x === 'string' && x.startsWith('c:')) used.add(x.slice(2)); return true; } });
  const v = { select: (l, options, x, o) => add(l, x, o, { options: options.map((q) => q.value ?? q) }), slider: (l, a, b, x, o = {}) => { o.fmt?.(x); return add(l, x, o, { ends: [a, b], step: o.int ? o.step ?? 1 : o.step, fmt: o.fmt }); }, toggle: (l, x, o) => add(l, x, o, { options: [false, true] }), button: (l, f) => { const c = add(l, null); c.click = f; c.hidden = false; return c; }, shareState: (k, s) => { shares[k] = s; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, legend: (r) => { legend = r; }, color: (n) => `c:${n}`,
    stage: () => { const s = { el: { style: {} }, width: 288, height: 250, ctx, X: (x) => 2.88 * x, Y: (y) => 250 - 2.5 * y, bounds: {}, onClick: (f) => clicks.push(f), clip: (f) => f() }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const q of a.flat(2)) { assert.ok(typeof q !== 'number' || Number.isFinite(q), `${String(k)} ${a.slice(0, 5)}`); if (q?.color) used.add(q.color); if (typeof q?.fill === 'string') used.add(q.fill); } }) }); } };
  view(v); const go = () => { used.clear(); for (const c of ctl) if (c.fmt) assert.doesNotMatch(c.fmt(c.value), /undefined|NaN/); draw(); const t = read(), plain = t.replace(/\*/g, ''); assert.doesNotMatch(t, /NaN|undefined|Infinity|null|−−/, t); if (process.env.LEN) (globalThis.LONG ??= []).push([plain.length, plain]); assert.ok(plain.length <= 420, `${plain.length}: ${t}`); assert.ok(t.split('\n').length <= 3); for (const [c, l] of legend) assert.ok(used.has(c), `legend ${c}: ${l} | ${t}`); return t; };
  const get = (l) => ctl.find((c) => c.label === l) ?? ctl.find((c) => c.label.startsWith(l)); return { ctl, go, set: (l, x) => { const c = get(l); assert.ok(c, l); c.set(x); }, click: (l) => get(l).click(), clicks, shares, legend: () => legend, get };
}
for (const [name, view, modes] of [['9.4', V.sharesViz, ['judge', 'tree', 'fast']], ['9.5', V.clockViz, ['drift', 'date', 'check']], ['9.6', V.ratesViz, ['ten', 'norse', 'words']], ['9.12', V.paperViz, ['count', 'stick', 'atoms']]]) test(`${name}: readouts at every end`, () => {
  const r = run(view), rnd = M.rng(3); for (const m of modes) { r.set('show', m); r.go(); for (const c of r.ctl.slice(1)) { const old = c.value; if (c.click) { c.click(); r.go(); continue; } for (const x of c.options ?? c.ends) { c.set(x); r.go(); } c.set(old); }
    for (let i = 0; i < 60; i++) { for (const c of r.ctl.slice(1)) if (!c.click) c.set(c.options ? c.options[Math.floor(rnd() * c.options.length)] : rnd() < 0.4 ? c.ends[Math.floor(rnd() * 2)] : c.ends[0] + Math.round(rnd() * (c.ends[1] - c.ends[0]) / (c.step || 1)) * (c.step || 1)); r.go(); } for (const f of r.clicks) for (const p of [[1, 1], [99, 99], [50, 50], [-3, 105]]) { f(...p); r.go(); } }
  for (const s of Object.values(r.shares)) { const d = JSON.parse(JSON.stringify(s.get())); assert.ok(s.validate(d)); s.set(d); r.go(); } });
test('captions, step by step', () => {
  let r = run(V.sharesViz); r.click('Mark all'); r.set('show the spec', true); assert.match(r.go(), /disagree with you on \*\*13\*\*/); r.set('show', 'tree'); assert.match(r.go(), /no group of their own/); r.set('method', 'nj'); assert.match(r.go(), /form \*\*one group/); r.set('count known', true); assert.match(r.go(), /no group of their own/); r.set('show', 'fast'); assert.match(r.go(), /is the true one/); r.set('A loses', 2); assert.match(r.go(), /Exactly equal/); r.set('A loses', 3); assert.match(r.go(), /nearest pair is wrong/);
  r = run(V.clockViz); r.go(); r.set('show', 'date'); r.go(); r.set('share', 'own'); r.set('share in common', 0); assert.match(r.go(), /only an age of/); r.set('show', 'check'); assert.match(r.go(), /96\.2%/); r.set('unnoticed', 10); assert.match(r.go(), /74\.7%.*\n.*too young/);
  r = run(V.ratesViz); r.click('Use the best'); assert.match(r.go(), /rejected\*\* at the 1%/); r.set('leave out', 'hi'); assert.match(r.go(), /\*\*one rate for all is rejected/); r.set('leave out', 'both'); assert.match(r.go(), /not rejected/); r.set('leave out', 'none'); r.set('leave out words that', true); assert.match(r.go(), /χ² = 35\.7.*\*\*one rate for all is rejected/); r.set('show', 'words'); r.click('Find the best'); assert.match(r.go(), /±56%/); r.set('rate measured', 5); assert.match(r.go(), /reads 1,000 years as 1,3/);
  r = run(V.paperViz); r.set('words counted', 170); assert.match(r.go(), /\*\*799 years/); r.set('yardstick', 3); assert.match(r.go(), /\*\*2,237 years/); r.set('show', 'stick'); const a = r.go().match(/([\d.]+) times/)[1]; r.set('yardstick', 8); assert.equal(r.go().match(/([\d.]+) times/)[1], a); r.set('show', 'atoms'); r.set('units counted', 9); r.go(); r.set('let the rate', true); assert.match(r.go(), /±49%/);
});
