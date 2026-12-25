// LIT 1.1–1.4: wordings of “London”, cards on “My Last Duchess”, two styles and their times, stops in “A Modest Proposal”.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import * as M from '../content/lit/ch01a.model.shared.js'; import * as D from '../content/lit/ch01.data.shared.js'; import * as V from '../content/lit/ch01.viz.js'; import chapter from '../content/lit/ch01.js'; import syllabus from '../content/lit/syllabus.js';
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`), text = (n) => { const i = chapter.items.find((q) => q.num === n); return [i.statement, i.idea, i.caption, i.scope].join('\n'); };

/** Runs a view without a browser. */
function run(viz, W = 300) {
  const ctl = {}, share = {}; let draw, read, legend; const noop = () => {}, ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 7 }) : noop), set: () => true });
  const add = (label, value, o = {}, opts) => (ctl[label] = { value, o, opts, el: {}, set(x, so) { this.value = x; if (so?.fire) o?.onChange?.(x); } });
  const stage = (o) => { const [x0, x1] = o.x, s = { o, W, H: o.height, rt: { stagesEl: { clientWidth: W } }, el: { style: {} }, ctx, resize() { this.H = o.height * 0.72; }, X: (x) => ((x - x0) / (x1 - x0)) * W, Y: (y) => y * 3, textPx: (t, x, y) => { assert.ok(Number.isFinite(x) && Number.isFinite(y) && !/undefined|NaN|null/.test(t), `${t} ${x} ${y}`); } }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, x) => { t[k] = x; return true; } }); };
  let seed = 5; const rng = () => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  viz({ stage, rng, slider: (l, a, b, x, o) => Object.assign(add(l, x, o), { a, b }), toggle: (l, x) => add(l, x), select: (l, opts, x, o) => add(l, x, o, opts), button: (l, f) => (ctl[l] = { click: f, hidden: false }), shareState: (k, o) => { share[k] = o; }, legend: (r) => { legend = r; }, color: () => '#000', invalidate: noop, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const look = () => { draw(); const t = read(); assert.ok(t && !/undefined|NaN|null|\[object|['"]/.test(t), t); assert.equal(new Set(legend.map((q) => q[0])).size, legend.length, JSON.stringify(legend)); assert.ok(t.length <= 330, `${t.length}: ${t}`); return t; };
  return { ctl, share, legend: () => legend, look, press: (l) => { assert.ok(ctl[l]?.click, l); ctl[l].click(); return look(); }, show: (set = {}) => { for (const k in set) { assert.ok(ctl[k], k); ctl[k].value = set[k]; ctl[k].o?.onChange?.(set[k]); } return look(); } };
}

test('frozen fields and typography', () => {
  const plan = syllabus.chapters[0]; assert.equal(chapter.title, plan.title);
  for (const q of chapter.items) { const p = plan.items.find((x) => x.num === q.num); for (const k of ['num', 'kind', 'name']) assert.equal(q[k], p[k]); for (const d of p.deps) assert.ok(q.deps.includes(d)); assert.ok(!/['"]/.test(text(q.num)), q.num); const n = q.statement.split(/\s+/).length; assert.ok(n >= 60 && n <= 150, `${q.num}: ${n}`); }
  for (const f of ['ch01.viz.js', 'ch01a.model.shared.js']) assert.ok(!/#[0-9a-f]{6}/i.test(readFileSync(new URL(`../content/lit/${f}`, import.meta.url), 'utf8')));
});

test('1.1: counts on Sampson’s text', () => {
  const A = M.london(M.AS_PLATE), B = M.london(M.FIRST_DRAFT), u = (w) => [M.useCount(A, w), M.useCount(B, w)];
  assert.deepEqual([M.wordCount(A), M.wordCount(B)], [94, 96]); assert.deepEqual(u('every'), [7, 8]); assert.deepEqual(u('mark'), [3, 2]); assert.deepEqual(u('cry'), [3, 2]); assert.deepEqual(u('charter’d'), [2, 0]); assert.deepEqual(u('dirty'), [0, 2]); assert.deepEqual(u('voice'), [1, 2]);
  assert.equal(M.initials(A), 'HEAR'); assert.equal(M.initials(B), 'BBAR'); assert.equal(Object.keys(M.echoes(A)).length, 7);
  assert.ok(M.rhymes(A).every((r) => r.ok)); assert.deepEqual(M.rhymes(B).filter((r) => !r.ok).map((r) => r.words), [['child', 'hear']]);
  const alone = (k, o) => M.countable(M.AS_PLATE, k, o); assert.equal(V.weigh('r', alone(0, 1)).v, 'no'); assert.equal(V.weigh('r', alone(1, 1)).v, 'yes'); assert.equal(V.weigh('s', alone(2, 1)).v, 'yes'); assert.equal(V.weigh('n', alone(3, 1)).v, 'yes'); assert.equal(V.weigh('c', alone(0, 1)).v, 'silent');
  // every combination of wordings has known rhymes and 16 lines
  const all = (k, p) => (k === M.PLACES.length ? [p] : M.PLACES[k].options.flatMap((_, o) => all(k + 1, [...p, o]))); for (const p of all(0, [])) { const L = M.london(p); assert.equal(L.length, 16); for (const r of M.rhymes(L)) assert.ok(r.words.every((w) => /^[a-z]+$/.test(w))); }
});

test('1.2: counts on Browning, cards and lines', () => {
  assert.equal(M.VERSE.length, 56); const s = (k) => M.sum(M.VERSE.map((l) => l[k])); assert.deepEqual([s('I'), s('you')], [21, 14]); assert.equal(M.VERSE.filter((l) => M.runsOn(l)).length, 36); assert.equal(M.VERSE.filter((l) => M.runsOn(l, true)).length, 51);
  assert.equal(D.DUCHESS.join(' ').replace(/—/g, ' ').split(/\s+/).filter((w) => /[a-z]/i.test(w)).length, 454);
  const has = (n, t) => assert.ok(D.DUCHESS[n - 1].includes(t), `${n}: ${t}`); has(36, 'I have not'); has(45, 'I gave commands'); has(46, 'smiles stopped'); has(34, 'anybody’s gift'); has(43, 'Never to stoop'); has(53, 'is my object'); has(10, 'The curtain'); has(47, 'As if alive'); has(17, 'my lady’s wrist'); has(53, 'object');
  assert.equal(M.CARDS.length, 12); for (let k = 0; k < 12; k++) for (const c of [false, true]) for (let n = 0; n <= 56; n++) { const r = M.pinned(k, 'c', n, c); assert.equal(r.tie, k === 11 && c ? 'open' : 'loose'); for (const b of ['a', 'b']) assert.ok(!/undefined|NaN/.test(M.pinned(k, b, n, c).text)); }
  assert.equal(M.pinned(4, 'a', 45, false).tie, 'held'); assert.equal(M.pinned(7, 'b', 36, false).tie, 'held');
});

test('1.3: words, order of reading, correlations', () => {
  const h = M.ownText('hhhhhhhh'), p = M.ownText('pppppppp'); assert.deepEqual([h.total, p.total], [184, 51]); assert.ok(p.owner > h.owner);
  for (const s of [0, 0.1, 0.3]) for (const q of [0, 0.15, 0.4]) { near(M.timed({ strange: s, practice: q, order: 'both' }).seen, s); near(M.timed({ strange: s, practice: q, order: 'h' }).seen, (1 + s) / (1 - q) - 1); near(M.timed({ strange: s, practice: q, order: 'p' }).seen, (1 + s) * (1 - q) - 1); }
  let seed = 9; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const q of D.STUDIES) for (const k of ['time', 'held', 'stress', 'struck', 'felt']) { const c = M.cloud(q.n, q[k], rnd), n = q.n, x = c.map((a) => a[0]), y = c.map((a) => a[1]); near(M.mean(x), 0, 1e-9); near(M.mean(y), 0, 1e-9); near(M.mean(c.map((a) => a[0] * a[1])) / Math.sqrt(M.mean(x.map((a) => a * a)) * M.mean(y.map((a) => a * a))), q[k], 1e-9); assert.equal(c.length, n); }
  assert.deepEqual(D.STUDIES.map((q) => (100 * q.time ** 2).toFixed(1)), ['15.5', '11.4', '7.1', '7.9']); assert.ok(D.STUDIES.every((q) => -q.length > q.time));
  const first = { h: 0, p: 0 }; for (let i = 0; i < 400; i++) { const a = M.schedule('once', rnd), b = M.schedule('twice', rnd); assert.equal(new Set(a.map((q) => q.p)).size, 4); assert.equal(a.filter((q) => q.s === 'h').length, 2); assert.equal(b[0].p, b[1].p); assert.notEqual(b[0].s, b[1].s); first[b[0].s]++; } assert.ok(first.h > 150 && first.p > 150);
});

test('1.4: the pamphlet’s words and sums', () => {
  assert.equal(D.SWIFT_WORDS.length, 33); assert.equal(M.SWIFT_TOTAL, 3386); const menu = D.STOPS[6]; assert.equal(menu.at, 815); assert.equal(menu.par, 9); assert.ok(menu.at / 3386 < 0.25);
  D.STOPS.forEach((s, i) => { assert.ok(s.at >= M.EDGES[s.par - 1] && s.at < M.EDGES[s.par], s.name); if (i) assert.ok(s.at > D.STOPS[i - 1].at); });
  const z = M.sums({}); assert.deepEqual([z.poor, z.born, z.sold, z.sale, z.saved, z.profit, z.rest], [170, 120, 100, 50, 50, 8, 80]); assert.equal(z.females / z.males, 3); assert.deepEqual([M.sums({ price: 15 }).sale, M.sums({ price: 15 }).saved], [75, 50]);
  const all = new Set(Object.keys(M.CLUES)); assert.equal(M.stopsAt('norm', new Set(), 3), 6); assert.equal(D.STOPS[M.stopsAt('norm', all, 3)].name, 'ten shillings a carcass'); assert.equal(M.left(all).length, 3); assert.equal(M.stopsAt('clues', all, 4), -1); assert.equal(M.stopsAt('sums', new Set(), 1), -1);
});

test('the views run at every setting, and links keep the state', () => {
  for (const W of [300, 800]) {
    let q = run(V.changeViz, W); assert.match(q.look(), /1 place changed/); for (const mode of ['swap', 'defend']) for (let k = 1; k <= 7; k++) { q.show({ show: mode, place: k }); const sel = Object.keys(q.ctl).filter((l) => q.ctl[l].opts && l !== 'show')[k - 1]; for (const o of q.ctl[sel].opts) { q.show({ [sel]: o.value }); if (mode === 'defend') for (const l of Object.keys(q.ctl).filter((l) => /^(I lose|keep)/.test(l))) q.press(l); } }
    assert.ok(V.isLedger(q.share['my ledger'].get())); q.show({ show: 'swap' }); assert.match(q.press('all first readings'), /7 places changed.*“child” does not rhyme with “hear”.*\n.*B-B-A-R. 96 words/s); assert.match(q.press('all as engraved'), /as engraved.*H-E-A-R. 94 words/s);
    q = run(V.speakerViz, W); assert.match(q.look(), /3 of 12/); for (let c = 1; c <= 12; c++) for (const b of Object.values(M.BOXES)) for (const n of [0, 1, 36, 56]) for (const w of [false, true]) { q.show({ card: c, 'pinned to': n, 'hear a witness from outside': w }); q.press(b); } assert.match(q.look(), /12 of 12.*11 without a witness/s); assert.ok(V.isSorting(q.share['my boxes'].get())); q.press('take the card out');
    for (const l of ['0', '3']) for (const a of [false, true]) q.show({ show: 'verse', lines: l, 'print it as talk': a, 'mark the rhymes': a, 'a comma is no stop': a }); assert.match(q.look(), /51 of 56/);
    for (const e of M.EYES) for (const a of [false, true]) for (const x of [0, 5, 10]) q.show({ show: 'eyes', text: e.id, 'look outside the text': a, [`${e.name} and the author`]: x });
    q = run(V.strangeViz, W); for (let i = 1; i <= 8; i++) { q.show({ sentence: i }); q.press('swap this sentence'); } assert.match(q.press('all plain'), /8 of 8.*51 words/s); q.press('all as the horse says it');
    for (const o of ['h', 'p', 'both']) for (const s of [0, 10, 15, 30]) for (const p of [0, 15, 40]) { const t = q.show({ show: 'time', order: o, 'strangeness slows by': s, 'second reading is faster by': p }); if (o === 'both' && s) assert.match(t, new RegExp(`${s}% slower\\*\\*`)); } assert.match(q.show({ order: 'p', 'strangeness slows by': 0, 'second reading is faster by': 15 }), /15% faster/); assert.match(q.show({ order: 'h' }), /17.6% slower/);
    q.show({ reader: 'me' }); for (const d of ['once', 'twice']) { q.show({ test: d }); for (let i = 0; i < (d === 'once' ? 4 : 2); i++) { q.press('start reading'); q.press('I have read it'); } assert.match(q.look(), /One reader/); const s = q.share['my times'], x = s.get(); assert.ok(s.validate(x)); s.set(x); assert.match(q.look(), /One reader/); }
    for (let i = 1; i <= 4; i++) for (const w of ['time', 'held', 'stress', 'struck', 'felt']) q.show({ show: 'studies', study: i, 'compared with': w });
    q = run(V.ironyViz, W); for (let i = 0; i < 15; i++) { q.show({ 'my trust in the voice': i === 6 ? 20 : i > 6 ? 0 : 80 }); q.press('set it and read on'); } assert.match(q.look(), /Biggest fall: 60 points at “the menu”, after 24%/); assert.ok(q.share['my trust'].validate(q.share['my trust'].get())); q.press('one step back'); q.press('start again'); for (let i = 0; i < 20; i++) q.press('set it and read on'); assert.match(q.look(), /You read to the end/);
    const cuts = Object.values(M.CLUES).map((c) => `strike out ${c}`); for (let b = 0; b < 64; b++) for (const n of [1, 8]) q.show({ show: 'cut', 'odd places the second reader needs': n, 'place in the text': 1 + (b % 15), ...Object.fromEntries(cuts.map((c, i) => [c, !!((b >> i) & 1)])) });
    for (const a of [0, 30, 60]) for (const l of [0, 80]) for (const k of [0, 20, 40]) for (const p of [2, 10, 20]) q.show({ show: 'sums', 'couples who can pay': a, 'miscarried, or lost in the first year': l, 'children kept': k, 'price of a child': p }); assert.match(q.press('the pamphlet’s numbers'), /1 to 3, not 1 to 4/);
  }
});

test('repairs: what the texts say is in the sources', () => {
  const poem = D.DUCHESS.join(' '); assert.ok(!/palace/i.test(poem)); assert.match(poem, /nine-hundred-years-old name/); assert.match(poem, /The Count your master/); assert.match(poem, /dowry/); assert.match(M.EYES[1].signs[0].t, /envoy/);
  assert.match(text('1.1'), /granted by charter; as chartered rights/); assert.ok(!/Both dictionary senses/.test(text('1.1'))); assert.ok(!/calls it/.test(M.PLACES[6].charge));
  assert.match(M.RULES.sums, /subtractions and the money/); assert.match(text('1.4'), /the one slip, in the ratio of boys to girls, is not among them/); assert.match(text('1.4'), /miscarriages/);
});

test('caption steps give what they promise', () => {
  const all = new Set(Object.keys(M.CLUES)), s = D.STOPS[M.stopsAt('clues', all, 3)]; assert.equal(s.at, 3217); assert.ok(text('1.4').includes('3,217 of 3,386'));
  const q = run(V.changeViz); q.show({ 'line 1 and 2': '2', place: 3, 'line 6': '1' }); assert.match(q.look(), /does not rhyme/); q.press('all as engraved'); q.show({ show: 'defend', place: 1 }); assert.match(q.press('I lose an accusation'), /1 of 7.*cannot be counted/);
});

test('the made-up segments stay inside their plot', async () => {
  const { rng } = await import('../assets/js/viz/math.js');
  D.STUDIES.forEach((q, j) => { for (const k of ['time', 'held', 'stress', 'struck', 'felt']) for (const [x, y] of M.cloud(q.n, q[k], rng(11 + j))) assert.ok(Math.abs(x) < 3.6 && Math.abs(y) < 3.6, `${j} ${k} ${x} ${y}`); });
});
