import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/educ/ch01c.model.shared.js';
import { PASSAGES, CHAPTERS, HITS, SAMPLE } from '../content/educ/ch01c.data.shared.js';
import chapter from '../content/educ/ch01-c.js';
import syllabus from '../content/educ/syllabus.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`), sum = (a) => a.reduce((x, y) => x + y, 0);
/** Runs a view without a browser. Drawing does nothing, but numbers and texts given to a stage must be sound. */
function mount(viz) {
  const controls = [], shared = {}; let draw, read, rows = [];
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (x) => ({ width: 7 * x.length }) : t[k] ?? (() => {})), set: (t, k, x) => { t[k] = x; return true; } });
  const stage = () => { const real = { el: { style: {} }, W: 560, H: 320, o: {}, ctx, resize() { assert.ok(Number.isFinite(real.o.height)); }, onClick(f) { real.click = f; }, X: (x) => x, Y: (y) => y, setView(x, y) { assert.ok(x[1] > x[0] && y[1] > y[0]); }, setTitle() {}, setTicks() {} }; return new Proxy(real, { set: (t, k, x) => { t[k] = x; return true; }, get: (t, k) => t[k] ?? ((...a) => { for (const q of a.flat(3)) { if (typeof q === 'number') assert.ok(Number.isFinite(q), `${String(k)} got ${q}`); if (typeof q === 'string') assert.ok(!/undefined|NaN|\[object/.test(q), q); } }) }); };
  const add = (label, value, o = {}) => { const c = { label, value, el: {}, set(x) { c.value = x; }, ...o }; controls.push(c); return c; };
  const v = { stage, color: () => '#000', select: (l, options, value, o) => add(l, value, { options: options.map((q) => q.value), on: o?.onChange }), slider: (l, min, max, value, o) => { for (const x of [min, value, max]) if (o?.fmt) assert.ok(!/undefined|NaN/.test(o.fmt(x))); return add(l, value, { min, max, on: o?.onChange }); }, toggle: (l, value, o) => add(l, value, { options: [false, true], on: o?.onChange }), button: (l, f) => add(l, null, { press: f }), legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, shareState: (k, a) => { shared[k] = a; }, invalidate() {} };
  viz(v); const by = (l) => { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  const run = (o = {}) => { for (const [l, x] of Object.entries(o)) { const c = by(l); c.value = x; c.on?.(x); } draw(); const s = read(); assert.ok(s && !/NaN|undefined|Infinity|null/.test(s), s); assert.ok(s.replace(/\*\*/g, '').length <= 330, `${s.length}: ${s}`); assert.ok(rows.length); return s; };
  return { controls, shared, rows: () => rows, run, press(l) { by(l).press(); return run(); }, by };
}
const item = (n) => chapter.items.find((q) => q.num === n), view = (n) => mount(item(n).viz);

test('entries keep the frozen fields of the syllabus', () => {
  const plan = syllabus.chapters[0].items.filter((q) => ['1.9', '1.10', '1.11'].includes(q.num)); assert.equal(plan.length, 3);
  for (const p of plan) { const it = item(p.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); assert.deepEqual(it.paper, p.paper); assert.deepEqual(it.introduces, p.introduces); for (const d of p.deps) assert.ok(it.deps.includes(d)); for (const r of p.refs) assert.ok(it.refs.some((q) => q.startsWith(r)), r); }
  for (const it of chapter.items) for (const k of ['statement', 'idea', 'caption', 'scope', 'name']) assert.ok(!/(^|[^\\])['"]/.test(it[k]), `${it.num} ${k}: straight quotes`);
});
test('1.9: passages, rules and quoted counts', () => {
  assert.equal(PASSAGES.length, 21); assert.equal(M.SCENES.length, 7); assert.equal(M.LESSONS, 8); assert.deepEqual(M.tally(''), { lesson: 8, other: 13, all: 21 });
  assert.equal(M.tally('i').all, 13); assert.equal(M.tally('ita').all, 9); assert.deepEqual(M.tally('b'), { lesson: 8, other: 1, all: 9 }); assert.deepEqual(M.tally('tb'), { lesson: 8, other: 0, all: 8 });
  assert.ok(PASSAGES[12][1].includes('county paper') && PASSAGES[13][1].includes('older pupils'));
  M.CODES.forEach(([c], j) => { const inL = PASSAGES.some((p, i) => M.OURS[i][j] && M.SCENES[p[0]].lesson), out = PASSAGES.some((p, i) => M.OURS[i][j] && !M.SCENES[p[0]].lesson); assert.ok(out); assert.equal(inL, !'STJ'.includes(c), c); }); // exactly shows, tells and joins are absent from the lessons
  assert.deepEqual(['J', 'T', 'S'].map((c) => PASSAGES.filter((p) => p[2].includes(c)).length), [4, 2, 1]); assert.match(item('1.9').scope, /“joins real work” \(4 passages\), “tells” \(2\) and “shows” \(1\)/);
  assert.match(M.SCENES[3].who, /Iowa.*\(11, 12\).*Wisconsin.*\(13\)/); assert.deepEqual([10, 11, 12].map((i) => PASSAGES[i][0]), [3, 3, 3]); assert.equal(Math.round(73 * 218.81), 15973); // one observation a minute
});
test('1.9: view', () => {
  const V = view('1.9'); assert.match(V.run(), /1 of 21.*example/); V.run({ 'compare with': true });
  for (let i = 0; i < 21; i++) { V.run({ passage: i + 1 }); M.CODES.forEach(([, l], j) => V.run({ [l]: M.OURS[i][j] })); } const s = V.run(); const coded = M.OURS.filter((r) => r.some(Boolean)).length; assert.match(s, new RegExp(`${coded} of 21.*agree on ${7 * (coded - 1)} of ${7 * (coded - 1)}`, 's'));
  const S = V.shared.codes, keep = structuredClone(S.get()); assert.ok(S.validate(keep)); V.run({ passage: 1, shows: true }); S.set(keep); assert.equal(V.by('shows').value, false); assert.ok(!S.validate({ m: ['1'] }));
  for (let i = 0; i < 100; i++) V.press('Next passage');
  V.run({ show: 'rule' }); assert.match(V.press('Wide'), /\*\*13 of 21/); assert.match(V.press('Narrow'), /\*\*9 of 21/); assert.match(V.press('Any'), /\*\*21 of 21/); assert.match(V.run({ 'from a book': true }), /8 of the 8.*1 of the 13.*does not separate/s); assert.match(V.run({ 'at a time': true }), /nothing else, \*\*in these seven/);
  for (let k = 0; k < 16; k++) V.run(Object.fromEntries(M.CONDITIONS.map(([, l], j) => [l, !!(k >> j & 1)])));
  for (const g of [0, 50, 100]) for (const c of ['hadza', 'bayaka']) for (const r of [false, true]) { const t = V.run({ show: 'count', children: c, 'my guess: share of time': g, 'my guess: share by': g, 'show the': r }); assert.equal(/\*\*/.test(t), r); }
});
test('1.10: cards', () => {
  const some = (k) => M.EQUAL.map((_, i) => i < k); near(M.allRight(M.EQUAL, some(0)), 0.168, 5e-4); near(M.allRight(M.EQUAL, some(5)), 0.512, 1e-9);
  // Every choice of cards lies between the two orders.
  for (const s of [-2, 0, 2]) { const p = M.shift(M.OWN, s), A = M.fadePath(p, true), B = M.fadePath(p, false); for (let k = 0; k < 256; k++) { const on = p.map((_, i) => !!(k >> i & 1)), n = 8 - on.filter(Boolean).length, q = M.allRight(p, on); assert.ok(q <= A[n] + 1e-12 && q >= B[n] - 1e-12); } near(A[8], B[8], 1e-12); }
  const V = view('1.10'); assert.match(V.run({ show: 'cards' }), /all eight cards/); for (let i = 0; i < 3; i++) V.press('Take the surest'); const a = V.run(); V.press('Return all'); for (let i = 0; i < 3; i++) V.press('Take the weakest'); const b = V.run(); assert.match(a, /5 cards left.*\*\*73%.*best choice gives 73%.*worst 21%/s); assert.match(b, /\*\*21%/); assert.match(V.press('Take all'), /No card left.*\*\*8\.7%/s); assert.match(V.run({ 'all decisions': true }), /\*\*17%/);
  for (let i = 0; i < 100; i++) { V.press('Take the surest'); V.press('Take or return'); } for (const s of [-2, 2]) for (const e of [false, true]) { V.press('Return all'); for (let i = 0; i < 9; i++) V.run({ 'the pupil’s': s, 'all decisions': e }), V.press('Take the weakest'); }
});
test('1.10: the best limit is a/b for every decision and length', () => {
  for (const [a, b] of [[0.06, 0.2], [0.02, 0.4], [0.1, 0.12], [0, 0.3], [0.15, 0.5]]) for (const n of [5, 15, 40]) { const best = M.course(a / b, a, b, n).p; for (let i = 0; i <= 100; i++) M.course(i / 100, a, b, n).p.forEach((x, k) => assert.ok(x <= best[k] + 1e-12)); }
  const never = M.course(1, 0.2, 0.1, 15).p; for (let i = 0; i <= 100; i++) M.course(i / 100, 0.2, 0.1, 15).p.forEach((x, k) => assert.ok(x <= never[k] + 1e-12)); // a ≥ b: never fade
  let w = -1; for (let i = 0; i <= 100; i++) { const q = M.course(i / 100, 0.06, 0.2, 15); assert.ok(q.way >= w - 1e-3, `${i}`); w = q.way; } near(w, 1);
  const V = view('1.10'); V.run({ show: 'when' }); for (const t of [0, 1, 99, 100]) for (const a of [0, 0.15, 0.3]) for (const b of [0, 0.2, 0.5]) for (const n of [5, 40]) { const s = V.run({ 'take a card at': t, 'learned with': a, 'learned when': b, paragraphs: n }); assert.equal(/a\/b/.test(s), b > 0 && a < b, s); }
});
test('1.10: the writer', () => {
  assert.equal(M.DRAFTS.length, 9); M.STEPS.forEach((_, i) => { const d = M.diff(M.DRAFTS[i], M.DRAFTS[i + 1]); assert.equal(d.A.filter((_, k) => !d.gone[k]).join(' '), d.B.filter((_, k) => !d.fresh[k]).join(' ')); assert.ok(d.gone.some(Boolean) || d.fresh.some(Boolean)); }); assert.ok(!M.diff(M.DRAFTS[2], M.DRAFTS[3]).fresh.some(Boolean)); assert.equal(M.STEPS.filter((s) => s.shows === 'b').length, 2);
  const V = view('1.10'); for (let i = 1; i <= 8; i++) for (const h of [false, true]) for (const c of [false, true]) V.run({ step: i, hear: h, compare: c, 'the finished': M.STEPS[i - 1].shows }); assert.match(V.run({ hear: true }), /8 of 8 marked\. We agree on 8 of 8/);
});
test('1.11: counts agree with an independent count', () => {
  assert.equal(CHAPTERS.length, 26); near(sum(CHAPTERS.map((c) => c[1])), 136282, 200); assert.deepEqual(Object.values(HITS).map((a) => a.length), [477, 160, 118, 2]);
  const at = (w, c) => HITS[w].filter((h) => h.startsWith(`${c}|`)).length; assert.deepEqual([at('habit', 4), at('growth', 4), at('experience', 20), at('experience', 18), at('experience', 11), at('doing', 6), at('doing', 14)], [53, 35, 59, 47, 45, 1, 1]); for (const a of Object.values(HITS)) for (const h of a) assert.equal(h.split('|').length, 4);
  assert.equal(SAMPLE.length, 20); assert.deepEqual(['experience', 'habit', 'growth'].map((w) => SAMPLE.filter((s) => s[1] === w).length), [8, 6, 6]); for (const s of SAMPLE) assert.match(s[3], new RegExp(`\\b${s[1]}s?\\b`, 'i')); assert.deepEqual(['a', 'r', 'n'].map((k) => M.OURS_DEWEY.filter((o) => o[0] === k).length), [12, 2, 6]);
});
test('1.11: view', () => {
  const V = view('1.11'); assert.match(V.run(), /\*\*160\*\*.*\*\*53\*\* hits, 33% of them, in 3\.5%/s);
  for (const w of ['experience', 'habit', 'growth', 'doing']) for (let c = 1; c <= 26; c++) for (const r of [false, true]) { V.run({ word: w }); V.run({ chapter: c, 'per 1,000': r }); V.press('Line before'); V.press('Next line'); }
  V.run({ chapter: 1 }); V.run({ word: 'doing' }); assert.equal(V.by('chapter').value, 6);
  V.run({ show: 'code' }); for (let i = 1; i <= 20; i++) for (const c of [false, true]) V.run({ sentence: i, 'Dewey here': M.OURS_DEWEY[i - 1][0], 'compare with': c }); assert.match(V.run(), /12 accepted, 2 rejected, 6 neither; 0 open.*20 of 20/s); const S = V.shared.reading, k = S.get(); assert.ok(S.validate(k)); S.set({ m: '-'.repeat(20) }); assert.match(V.run(), /Nothing sorted/); S.set(k); assert.match(V.run(), /20 of 20/);
  V.run({ show: 'rooms' }); for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { const z = M.ROOMS[r].v[q]; V.run({ class: String(r) }); V.run({ version: String(q) }); V.run({ 'they link': z[1] ? 'y' : 'n' }); V.run({ 'they steer': z[2] ? 'y' : 'n', 'show our': q % 2 === 0 }); } assert.match(V.run({ 'show our': true }), /12 of 12.*differ on 0/s); const G = V.shared.classrooms; assert.ok(G.validate(G.get()));
  for (const r of M.ROOMS) { assert.ok(r.v.some((q) => q[1] && q[2])); assert.ok(r.v.some((q) => !(q[1] && q[2]))); }
});
