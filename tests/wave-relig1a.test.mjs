// RELIG 1.1–1.4: definitions as rules, words as sets of senses, dated uses of “Hindu”, two readers of al-Bīrūnī.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import * as M from '../content/relig/ch01a.model.shared.js'; import * as D from '../content/relig/ch01.data.shared.js'; import * as V from '../content/relig/ch01.viz.js'; import chapter from '../content/relig/ch01.js'; import syllabus from '../content/relig/syllabus.js';
const near = (a, b, e = 1e-12) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`), text = (n) => { const i = chapter.items.find((q) => q.num === n); return [i.statement, i.idea, i.caption, i.scope].join('\n'); }, ALL = [0, 1, 2, 3, 4, 5, 6];

/** Runs a view without a browser. */
function run(viz, W = 300) {
  const ctl = {}, share = {}; let draw, read, legend; const noop = () => {}, ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 7 }) : noop), set: () => true });
  const add = (label, value, o = {}, opts) => (ctl[label] = { value, o, opts, el: {}, set(x, so) { this.value = x; if (so?.fire) o?.onChange?.(x); } });
  const stage = (o) => { const [x0, x1] = o.x, s = { o, W, H: o.height, rt: { stagesEl: { clientWidth: W } }, el: { style: {} }, ctx, resize() { this.H = o.height * 0.72; }, X: (x) => ((x - x0) / (x1 - x0)) * W, Y: (y) => y * 3, textPx: (t, x, y) => { assert.ok(Number.isFinite(x) && Number.isFinite(y) && !/undefined|NaN|null/.test(t), t); } }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, x) => { t[k] = x; return true; } }); };
  viz({ stage, fix: (x, d) => x.toFixed(d).replace('-', '−'), slider: (l, a, b, x, o) => Object.assign(add(l, x, o), { a, b }), toggle: (l, x) => add(l, x), select: (l, opts, x, o) => add(l, x, o, opts), button: (l, f) => (ctl[l] = { click: f, hidden: false }), shareState: (k, o) => { share[k] = o; }, legend: (r) => { legend = r; }, color: () => '#000', invalidate: noop, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  return { ctl, share, legend: () => legend, show: (set = {}) => { for (const k in set) { assert.ok(ctl[k], k); ctl[k].value = set[k]; ctl[k].o?.onChange?.(set[k]); } draw(); const t = read(); assert.ok(t && !/undefined|NaN|null|\[object|['"]/.test(t), t); assert.equal(new Set(legend.map((q) => q[0])).size, legend.length, JSON.stringify(legend)); assert.ok(t.length <= 400, `${t.length}: ${t}`); return t; } };
}

test('frozen fields and typography', () => {
  const plan = syllabus.chapters[0]; assert.equal(chapter.title, plan.title);
  for (const q of chapter.items) { const p = plan.items.find((x) => x.num === q.num); for (const k of ['num', 'kind', 'name', 'deps']) assert.deepEqual(q[k], p[k]); assert.ok(!/['"]/.test(text(q.num)), q.num); }
  for (const f of ['ch01.viz.js', 'ch01a.model.shared.js']) assert.ok(!/#[0-9a-f]{6}/i.test(readFileSync(new URL(`../content/relig/${f}`, import.meta.url), 'utf8')));
});

test('1.1: verdicts keep to the authors, and a rule cannot part equal profiles', () => {
  const c = Object.fromEntries(M.CASES.map((x) => [x.id, x])); assert.equal(M.CASES.length, 20); for (const x of M.CASES) assert.match(x.a, /^[ynd]{7}$/);
  assert.equal(M.CASES.filter((x) => /invented/.test(x.where)).length, 11);
  assert.equal(M.verdict('durkheim', c.healer), 'n'); assert.equal(M.verdict('durkheim', c.healer, false), 'y'); assert.equal(M.verdict('geertz', c.golfer), 'n'); assert.equal(M.verdict('geertz', c.golftruth), 'y'); assert.equal(M.verdict('tillich', c.cause), 'q'); assert.equal(M.verdict('james', c.hermit), 'y'); assert.equal(M.verdict('tylor', c.monk), 'd');
  const moved = (d) => M.CASES.filter((x) => M.verdict(d, x) !== M.verdict(d, x, false)).map((x) => x.id); assert.deepEqual(moved('durkheim'), ['jongmyo', 'hermit', 'healer', 'newyear']); assert.ok(moved('geertz').includes('golfer') && moved('geertz').includes('yoga'));
  assert.equal(M.pigeonholes([0, 1], M.READERS.one).clash, 1); assert.equal(M.pigeonholes([0, 1, 5], M.READERS.one).clash, 0); assert.equal(M.pigeonholes(ALL, M.READERS.two).clash, 1); assert.equal(c.golfer.a, c.yoga.a);
  for (const list of [...Object.values(M.READERS), M.NONE]) { assert.ok(M.isSorting(list)); let last = Infinity; for (let k = 0; k <= 7; k++) { const z = M.pigeonholes(ALL.slice(0, k), list); assert.equal(z.holes.reduce((s, h) => s + h.at.length, 0), 20); assert.ok(z.clash <= last); last = z.clash; } }
  // the floor is the best of all rules: brute force over every rule on three features
  for (const list of Object.values(M.READERS)) { const used = [0, 2, 5], z = M.pigeonholes(used, list); let best = 99; for (let r = 0; r < 2 ** z.holes.length; r++) best = Math.min(best, z.holes.reduce((s, h, i) => s + ((r >> i) & 1 ? h.o : h.i), 0)); assert.equal(best, z.clash); }
  assert.equal(2 ** (2 ** 3), 256); assert.equal(2 ** (2 ** 5), 4294967296);
});

test('1.2: round trips and the dictionary', () => {
  const L = (w, s) => M.LINES.find((x) => x.w === w && x.s === s); for (const l of M.LINES) assert.ok(l.s in M.WORD[l.w].senses);
  assert.equal(M.roundTrip(L('din', 'law'), 'religion').result, 'lost'); assert.equal(M.roundTrip(L('religio', 'worship'), 'esin').result, 'sure'); const z = M.roundTrip(L('din', 'many'), 'dharma'); assert.deepEqual([z.result, z.back.length], ['among', 4]);
  for (const l of M.LINES) for (const w of M.WORDS) { const a = M.roundTrip(l, w.id), b = M.roundTrip(l, w.id, true); assert.equal(a.result === 'lost', b.result === 'lost'); assert.ok(b.result !== 'among'); assert.equal(a.result === 'sure', w.id !== l.w && a.back.length === 1 && a.back[0] === l.s); }
  assert.equal(Object.keys(M.WORD.religio.senses).filter((s) => s in M.WORD.zongjiao.senses).length, 0);
  assert.deepEqual(M.dictionary(['religion', 'religion', 'religion', 'religion']), { certain: 0, best: 1 }); assert.deepEqual(M.dictionary(M.USES.map((u) => u[2])), { certain: 2, best: 3 }); assert.deepEqual(M.dictionary(M.ENGLISH), { certain: 4, best: 4 });
});

test('1.3: first dates, the census sums, and the bounds on several tests', () => {
  for (let i = 1; i < M.CARDS.length; i++) assert.ok(M.CARDS[i].y > M.CARDS[i - 1].y);
  const y = (q, i) => M.dating(q, i, 1800).first?.y; assert.deepEqual([y('word'), y('group'), y('noun'), y('state')], [-520, 1405, 1787, 1881]); assert.deepEqual([y('word', true), y('noun', true), y('state', true)], [1347, 1816, undefined]); assert.equal(M.dating('group', false, 1800).before.length, 7);
  const C = D.CENSUS, rows = C.rows.reduce((s, [, x]) => s + x, 0), other = C.other.reduce((s, [, x]) => s + x, 0); assert.equal(C.base + rows + other, C.total); assert.equal(C.base + C.rows[0][1] + C.rows[1][1], C.hindu); assert.equal(315156396 - 1608556, C.total); near(C.hindu / C.total, 0.694, 5e-4); near(M.rowShare([1, 1, 1, 1, 0, 0]).share, 0.7075, 5e-5); near(M.rowShare([]).share, 0.6931, 1e-4);
  // the bounds hold for random overlapping groups, and both ends are reached
  let s = 7; const u = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let t = 0; t < 40; t++) { const on = D.TESTS.map((q) => !q.over && u() < 0.35), T = D.TESTS.filter((_, i) => on[i]), z = M.missAny(on), n = 420; const hit = new Uint8Array(n); for (const q of T) { const k = Math.round(q.share * n), at = Array.from({ length: n }, (_, i) => [u(), i]).sort((a, b) => a[0] - b[0]); for (let i = 0; i < k; i++) hit[at[i][1]] = 1; } const share = hit.reduce((a, b) => a + b, 0) / n; assert.ok(share >= z.lo - 1e-9 && share <= z.hi + 1e-9); }
  const two = M.missAny(D.TESTS.map((t) => t.no === 7 || t.no === 10)); near(two.lo, 0.4); near(two.hi, 1 / 3 + 0.4); assert.deepEqual([M.missAny([0, 1]).lo, M.missAny([0, 1]).hi], [0.5, 1]); assert.deepEqual(M.missAny([1]), { lo: 0.25, hi: 0.25, over: false });
  // the report’s own numbers (para. 154); test 6 has no share in para. 155, and cremation is no test
  assert.deepEqual(D.TESTS.map((t) => t.no), [1, 2, 3, 4, 5, 7, 8, 9, 10]); assert.ok(!D.TESTS.some((t) => /cremat/.test(t.name))); assert.match(text('1.3'), /nine of the report’s ten tests/); assert.match(M.CASES.find((c) => c.id === 'objector').note, /Four of the eight justices/);
});

test('1.4: passages, kappa and readings of the promise', () => {
  assert.equal(D.PASSAGES.length, 18); const n = D.TAGS.map((t) => D.PASSAGES.filter((p) => p.tag === t).length); assert.deepEqual(n, [1, 2, 3, 3, 5, 4]); for (const p of D.PASSAGES) assert.ok(!/\[Page/.test(p.text));
  const one = M.OURS.map(() => 4), k = (a, m) => M.kappa(a, M.OURS, m); assert.equal(k(one).k, 0); assert.equal(k(one).same, 5); assert.equal(k(M.OURS).k, 1); assert.equal(M.kappa(one, one).k, null); assert.equal(k(M.UNTAGGED).n, 0);
  assert.equal(k(M.INVENTED).same, 13); assert.equal(k(M.INVENTED, 'voice').same, 15); near(k(M.INVENTED).k, 0.6484, 1e-3); near(k(M.INVENTED, 'voice').k, 0.6494, 1e-3);
  // a published worked case: 20 and 15 agreements, 5 and 10 not: κ = 0.4
  const a = [], b = []; for (const [x, y, c] of [[0, 0, 20], [0, 1, 5], [1, 0, 10], [1, 1, 15]]) for (let i = 0; i < c; i++) { a.push(x); b.push(y); } near(M.kappa(a, b).k, 0.4);
  const judged = M.OURS.map((t, i) => (t === 4 ? i : -1)).filter((i) => i >= 0), bad = (r) => judged.filter((i) => M.breaks(i, r)); assert.deepEqual([bad('strict').length, bad('reason').length, bad('theory').length], [5, 1, 1]); assert.notEqual(bad('reason')[0], bad('theory')[0]);
});

test('every view: readouts at all options and slider values', () => {
  const D1 = run(V.defineViz); for (const d of M.DEF_IDS) for (const w of [true, false]) for (let i = 1; i <= 20; i++) D1.show({ show: 'def', definition: d, 'keep the second condition': w, case: i });
  const T = M.FEATURES.map((f, i) => `${'ABCDEFG'[i]}: ${f.name}`); for (const l of ['one', 'two', 'mine']) for (let b = 0; b < 128; b++) D1.show({ show: 'fit', 'whose list': l, ...Object.fromEntries(T.map((t, i) => [t, !!((b >> i) & 1)])) });
  D1.show({ case: 1 }); for (let i = 0; i < 45; i++) { D1.ctl[i % 3 ? 'on my list: religion' : 'on my list: not'].click(); D1.show(); } assert.ok(!D1.share['my list'].get().includes('-')); D1.ctl['clear my list'].click(); assert.match(D1.show(), /empty/);
  const W = run(V.wordsViz); for (const a of M.WORDS) for (const b of M.WORDS) for (let s = 1; s <= 12; s += 1) W.show({ show: 'cover', 'first word': a.id, 'second word': b.id, sense: s }); for (let l = 1; l <= 10; l++) for (const w of M.WORDS) for (const c of [false, true]) W.show({ show: 'trip', sentence: l, 'send it through': w.id, 'the translator sees the whole sentence': c });
  for (let i = 0; i < 256; i++) { W.share.dictionary.set([i & 3, (i >> 2) & 3, (i >> 4) & 3, i >> 6]); W.show({ show: 'dict' }); }
  const H = run(V.hinduViz); for (const q of Object.keys(M.QUESTIONS)) for (const i of [false, true]) for (const y of [1000, 1405, 1785, 1920]) for (let c = 1; c <= 15; c += 1) H.show({ show: 'date', question: q, 'only insiders count': i, 'I would say: from the year': y, card: c });
  for (let b = 0; b < 64; b++) H.show({ show: 'row', ...Object.fromEntries(D.CENSUS.rows.map(([n], i) => [`join ${n}`, !!((b >> i) & 1)])) }); for (let b = 0; b < 512; b++) H.show({ show: 'tests', ...Object.fromEntries(D.TESTS.map((t, i) => [`${t.no}. ${t.name}`, !!((b >> i) & 1)])) });
  const B = run(V.biruniViz); for (let i = 1; i <= 18; i++) for (const o of [false, true]) B.show({ show: 'tag', passage: i, 'show the page’s tags': o }); assert.match(B.show({ show: 'pair', 'first reader': 'mine' }), /not tagged/); B.show({ show: 'tag', 'show the page’s tags': false, passage: 1 }); for (let i = 0; i < 100; i++) { B.ctl[D.TAGS[(i * 5) % 6]].click(); B.show(); } assert.ok(B.share.tags.get().mine.every((x) => x >= 0));
  for (const f of ['inv', 'one', 'mine']) for (const g of ['none', 'compare', 'voice']) B.show({ show: 'pair', 'first reader': f, tags: g }); for (const r of Object.keys(M.READINGS)) for (const w of ['ours', 'mine']) for (let i = 1; i <= 18; i++) B.show({ show: 'test', 'what was promised?': r, 'judgements found by': w, passage: i });
});
