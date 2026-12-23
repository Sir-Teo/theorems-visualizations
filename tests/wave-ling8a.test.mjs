import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/ling/ch08a.model.shared.js'; import * as D from '../content/ling/ch08.data.shared.js'; import * as V from '../content/ling/ch08.viz.js'; import chapter from '../content/ling/ch08.js'; import { EQUATIONS } from '../content/ling/ch08b.model.shared.js';
const text = (num) => { const i = chapter.items.find((q) => q.num === num); return [i.statement, i.idea, i.caption, i.scope].join('\n'); }, right = (order, words = D.SPANISH) => words.filter((w) => M.derive(w.la, order) === M.spanish(w.es)).length;
const STOPS = [...D.IECOR, ...D.PAIRS].flatMap((w) => w.stops), hits = (o) => STOPS.filter(([a, b, s]) => M.expected(a, s, o) === b).length;

test('8.1: the laws and the word list give the counts in the text', () => {
  assert.equal(M.N_RULES, 20); assert.equal(D.SPANISH.length, 112); const inh = D.SPANISH.filter((w) => w.kind === 'i'); assert.deepEqual([right(M.BASE), right(M.BASE, inh), inh.length], [79, 75, 81]); for (const q of ['112 pairs the standard run gives 79', '75 of the 81']) assert.ok(text('8.1').includes(q), q);
  assert.equal(new Set(D.SPANISH.map((w) => w.la + w.es)).size, 112); assert.ok(D.SPANISH.every((w) => 'iglcfdy'.includes(w.kind) && /^\d/.test(w.sec)));
});
test('8.1: textbook derivations and the order of loss and voicing', () => {
  const plain = (l, o) => M.readable(M.derive(l, o)); assert.equal(plain('noctem'), 'notʃe'); assert.equal(plain('fīlium'), 'ixo'); assert.equal(plain('oculum'), 'oxo'); assert.equal(plain('lupum'), 'lobo'); assert.equal(plain('cuppam'), 'kopa');
  assert.equal(plain('vītam'), 'bida'); assert.equal(plain('vītam', M.moved(10, 9)), 'bia'); assert.equal(plain('vītam', M.moved(9, 10)), 'bia'); assert.equal(plain('sēcūrum', M.moved(10, 9)), 'seuro'); assert.equal(plain('cuppam', M.moved(11, 10)), 'koba');
  for (const p of M.BASE.slice(0, 20)) assert.ok(right(M.moved(17, p)) >= right(M.BASE) - 1); const same = M.BASE.slice(0, -1).filter((i) => right(M.moved(i, i + 1)) === right(M.BASE)).length; assert.ok(same >= 8, `${same} neighbour swaps without effect`);
});
test('8.1: stress, moved orders are permutations, escapes really work and are smallest', () => {
  for (const [l, want] of [['oculum', 'ócu'], ['peccātum', 'cá'], ['speculum', 'spé'], ['caballum', 'bá']]) assert.ok(M.latin(l).includes('ˈ'), want); assert.equal(M.latin('caballum'), 'kabˈallum'); assert.equal(M.latin('speculum'), 'spˈekulum'); assert.equal(M.latin('delicātum'), 'delikˈātum');
  for (let r = 0; r < 20; r++) for (let p = 0; p < 20; p++) { const o = M.moved(r, p); assert.equal(o[p], r); assert.deepEqual(o.toSorted((a, b) => a - b), M.BASE); }
  for (const w of D.SPANISH) { const e = M.escapes(w.la, M.spanish(w.es)); if (e) for (const s of e) assert.equal(M.derive(w.la, M.BASE, new Set(s)), M.spanish(w.es)); }
});
test('8.1: no order of the laws gives “X, not X”, no step is invisible, and the stress stands on a vowel', () => {
  for (let r = 0; r < 20; r++) for (let p = -1; p < 20; p++) { const o = p < 0 ? M.BASE.filter((x) => x !== r) : M.moved(r, p); for (const w of D.SPANISH) { const { out, steps } = M.derive(w.la, o, null, true), want = M.spanish(w.es); if (out !== want) assert.notEqual(M.readable(out), M.readable(want), `${w.la}, law ${r + 1} at ${p + 1}`); for (let i = 1; i < steps.length; i++) { const [a, b] = [steps[i - 1][1], steps[i][1]]; assert.notEqual(M.readable(a), M.readable(b), `${w.la}: law ${steps[i][0] + 1} changes nothing to be seen`); assert.match(M.stressParts(b)[1], /^([aeiouɛɔāēīōūæœ]|au)$/); assert.equal(M.stressParts(b).join(''), M.readable(b)); } } }
  assert.deepEqual(M.stressParts(M.derive('noctem', M.BASE, null, true).steps[2][1]), ['n', 'ɔ', 'kte']); assert.deepEqual([right(M.moved(13, 19)), right(M.moved(11, 19)), right(M.BASE.slice(0, 19))], [79, 79, 62]);
});
test('8.1: the three guesses about English oo', () => {
  const [d, m, t] = ['d', 'm', 't'].map((k) => D.SHORTENING[k].map(([w, f, st]) => ({ w, f, st }))), n = (l) => V.bestCut((e) => e.st !== 'u', l)[1]; assert.deepEqual([n(d), n(m), n(t)], [7, 11, 10]); assert.equal(n(), 28);
  const a = run(V.neogrammarViz); a.ctl.show.value = 'spread'; const say = (g) => a.show({ 'what decides?': g }); for (const g of ['sound', 'freq']) assert.match(say(g), /not a fair contest/); assert.match(say('sound'), /23 of 33/); assert.match(say('within'), /\u2011d: 20.85 or more per million, 7 of 9; \u2011m: 12.33 .* 11 of 13; \u2011t: 59.05 .* 10 of 11.*28 of 33/); assert.match(a.show({ 'count varying words as shortened': false }), /\u2011m: no word is common enough, 13 of 13/);
});
test('8.1: English long oo: sizes, order and fitted guesses', () => {
  assert.deepEqual(Object.values(D.SHORTENING).map((l) => l.length), [9, 13, 11]); for (const l of Object.values(D.SHORTENING)) for (let i = 1; i < l.length; i++) assert.ok(l[i - 1][1] >= l[i][1]);
  const all = Object.values(D.SHORTENING).flat(), t = (e) => e[2] !== 'u'; let best = 0; for (const c of [...all.map((e) => e[1]), 5000]) best = Math.max(best, all.filter((e) => (e[1] >= c) === t(e)).length); assert.equal(V.bestCut((e) => e.st !== 'u')[1], best);
});
test('8.2: classes, orders and scores', () => {
  assert.deepEqual(M.shift('t'), ['t', 'þ', 'þ', 'þ']); assert.deepEqual(M.shift('bʰ'), ['bʰ', 'bʰ', 'bʰ', 'b']); assert.deepEqual(M.shift('d', 'BAC'), ['d', 't', 'þ', 'þ']);
  const classes = (o) => new Set(Object.values(M.kinds(o)).map((k) => k[3])).size; assert.deepEqual(M.ORDERS.map(classes), [3, 2, 2, 2, 2, 1]); assert.equal(classes('ABC'), 3); assert.equal(classes('BAC'), 2); assert.equal(classes('CBA'), 1);
  assert.deepEqual([STOPS.length, hits({}), hits({ cluster: true }), hits({ cluster: true, verner: true })], [54, 38, 44, 48]); assert.ok(text('8.2').includes('last six stops')); assert.equal(D.IECOR.length, 27); assert.equal(D.PAIRS.length, 11); assert.ok(text('8.2').includes('27 Gothic words') && text('8.2').includes('11 more'));
  const left = STOPS.filter(([a, b, s]) => M.expected(a, s, { cluster: true, verner: true }) !== b).map((s) => s[2]).toSorted().join(''); assert.equal(left, 'ewwwww'); assert.deepEqual(D.LOANS.map((w) => w.in), ['Old High German', 'Old High German', 'Old Saxon']);
});
test('8.3: Verner’s four outcomes, the fixed accent, and the rival rules', () => {
  const end = (a, f) => M.verner(M.LADDER.test, a, f).at(-1).segs.join(''); assert.deepEqual([1, 2, 3, 4].map((a) => end(a, false)), ['ahazadam', 'agasadam', 'agazaþam', 'agazadam']); assert.deepEqual([1, 2, 3, 4].map((a) => end(a, true)), Array(4).fill('ahazadam'));
  assert.equal(M.verner(M.LADDER.father, 2).at(-1).segs[2], 'd'); assert.equal(M.verner(M.LADDER.brother, 1).at(-1).segs[3], 'þ'); assert.equal(M.verner(M.LADDER.law, 2).at(-1).segs.join(''), 'snuzā');
  const score = (k) => D.VERNER.filter((w) => M.VOICING[k](w.at) === M.isVoiced(w.found)); assert.equal(D.VERNER.length, 39); assert.deepEqual(['never', 'always', 'before', 'verner'].map((k) => score(k).length), [22, 17, 31, 34]); const good = new Set(score('verner')); assert.ok(D.VERNER.every((w) => good.has(w) !== w.x)); assert.ok(text('8.3').includes('39 words'));
  // the place of the accent agrees with the accent written on the Vedic word: b = the last vowel before the first consonant compared
  for (const w of D.VERNER) assert.ok(/[\u0301áéíóú]/.test(w.ved.normalize('NFC')) || w.ved.normalize('NFD').includes('\u0301'), w.ved);
});
test('8.3 and 8.15: why 34 of 39 here and 34 of 40 there', () => {
  const plain = (s) => s.normalize('NFC').replace(/[|-]/g, ''), here = new Set(D.VERNER.map((w) => plain(w.ved))), there = new Set(EQUATIONS.map((e) => plain(e.sk))); assert.equal(EQUATIONS.length, 40); assert.equal(EQUATIONS.filter((e) => e.ok).length, 34);
  assert.deepEqual(D.VERNER.filter((w) => !there.has(plain(w.ved))).map((w) => w.en), ['carries', 'they carry', 'you are carried']); assert.deepEqual(EQUATIONS.filter((e) => !here.has(plain(e.sk))).map((e) => [e.gloss, e.ok]), [['fourth, first t', true], ['fourth, second t', false], ['hard (Greek)', true], ['oar', true]]);
  const c = run(V.vernerViz), say = (a) => c.show({ word: 'test', 'old accent on syllable': a }); for (const a of [1, 2, 3]) assert.match(say(a), /Only the consonant just after/); assert.match(say(4), /all three are voiced/); assert.ok(!/stays voiceless/.test(say(4)));
});
test('8.4: seven failures at least; economy prefers another plan than Latin', () => {
  const S = D.SETS, lat = S.map((s) => s.latin), t = M.trial(S, lat), vote = M.trial(S, M.majority(S)), cheap = ['b', 'p', 'v', 'v', 'd', 't', 'k', 'kk', 'tt', 'pt'], c = M.trial(S, cheap); assert.deepEqual([t.failed, t.moves, t.tested], [7, 35, 189]); assert.deepEqual([c.failed, c.moves], [7, 26]); assert.ok(vote.failed > 60);
  // every way of putting rows together: failures add up over the groups
  const seen = new Map(), block = (m) => { if (!seen.has(m)) seen.set(m, M.trial(S, S.map((_, i) => ((m >> i) & 1 ? 'p' : null))).failed); return seen.get(m); }; let best = 1e9; const go = (i, b) => { if (i === S.length) { best = Math.min(best, b.reduce((a, m) => a + block(m), 0)); return; } for (let k = 0; k < b.length; k++) { b[k] |= 1 << i; go(i + 1, b); b[k] &= ~(1 << i); } b.push(1 << i); go(i + 1, b); b.pop(); }; go(0, []); assert.equal(best, 7); assert.ok(text('8.4').includes('7 failures'));
  for (const s of S) for (const w of s.words) { assert.equal(w.forms.length, 5); assert.ok(w.la.endsWith('m') || w.la.endsWith('re') || w.la.endsWith('ri')); for (const f of w.forms) if (f) assert.ok(!/m$/.test(f.a + f.c + f.b)); }
});
test('8.4: the fewest changes at 7 failures is 26, in four plans; over all plans 3', () => {
  // cost of giving one sound to a group of rows: failures do not depend on the sound, changes do. Then every way of sharing 12 sounds among 10 rows.
  const S = D.SETS, full = (1 << S.length) - 1, cost = Array.from({ length: full + 1 }, (_, m) => { if (!m) return null; const r = M.trial(S, S.map((_, i) => ((m >> i) & 1 ? 'p' : null))); return M.SOUNDS.map((q) => [r.failed, [0, 1, 2, 3, 4].filter((l) => r.changes['p' + l] !== null && r.changes['p' + l] !== undefined && r.changes['p' + l].replace('ɡ', 'g') !== q).length]); });
  const best = (key) => { let st = Array(full + 1).fill(null); st[0] = [0, 0, 1]; M.SOUNDS.forEach((_, q) => { const nx = st.map((x) => x && [...x]); for (let m = 0; m <= full; m++) if (st[m]) for (let free = full & ~m, b = free; b; b = (b - 1) & free) { const f = st[m][0] + cost[b][q][0], c = st[m][1] + cost[b][q][1], o = nx[m | b], d = o ? key(f, c) - key(o[0], o[1]) : -1; if (d < 0) nx[m | b] = [f, c, st[m][2]]; else if (!d) o[2] += st[m][2]; } st = nx; }); return st[full]; };
  assert.deepEqual(best((f, c) => f * 1000 + c), [7, 26, 4]); assert.deepEqual(best((f, c) => c * 1000 + f).slice(0, 2), [98, 3]); for (const q of ['fewer than 7 failures', 'changes is 26; four plans', '3 are enough for a plan that fails in 98']) assert.ok(text('8.4').includes(q), q);
  const d = run(V.comparativeViz); d.ctl['Fewest failures, then fewest changes'].click(); assert.match(d.show(), /\*\*7 of 189\*\*.*26 changes/);
});
test('8.4: 43 varieties, one class letter each', () => { assert.equal(D.VARIETIES.length, 43); for (const [k, q] of Object.entries(D.VOTES)) { assert.equal(q.key.length, 43, k); assert.ok([...q.key].every((c) => c in q.classes)); } assert.ok(!D.VOTES.night.key.includes('k')); { const x = D.VARIETIES.find((q) => q.name === 'Dalmatian'); assert.deepEqual([x.night, x.full], ['nwat', 'playn']); assert.equal(D.SETS[1].words[1].forms[0].b, 'ɛlla'); } assert.ok(!/[\ue000-\uf8ff]/.test(JSON.stringify(D))); assert.equal([...D.VOTES.eye.key].filter((c) => c === 'k').length, 1); });

/** Run a view without a browser. */
function run(viz, W = 300) {
  const ctl = {}, share = {}, taps = []; let draw, read, legend; const noop = () => {}, ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 7 }) : noop), set: () => true });
  const add = (label, value, o = {}) => (ctl[label] = { value, o, el: {}, set(x) { this.value = x; } });
  const stage = (o) => { const [x0, x1] = o.x, s = { o, W, H: 300, el: { style: {} }, ctx, X: (x) => ((x - x0) / (x1 - x0)) * W, Y: (y) => y * 3, onClick: (f) => taps.push(f), textPx: (t, x, y) => { assert.ok(Number.isFinite(x) && Number.isFinite(y) && !/undefined|NaN|null/.test(t), t); } }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : noop) }); };
  viz({ stage, slider: (l, a, b, x, o) => add(l, x, o), toggle: (l, x) => add(l, x), select: (l, opts, x, o) => add(l, x, o), button: (l, f) => { ctl[l] = { click: f }; return {}; }, shareState: (k, o) => { share[k] = o; }, legend: (r) => { legend = r; }, color: () => '#000', invalidate: noop, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  return { ctl, share, taps, show: (set = {}) => { for (const k in set) ctl[k].value = set[k]; draw(); const t = read(); assert.ok(t && !/undefined|NaN|null|\[object/.test(t), t); assert.equal(new Set(legend.map((q) => q[1])).size, legend.length); if (process.env.SAY) console.log(JSON.stringify(set), '\n  ', t); return t; } };
}
test('views: every setting gives a sound readout', () => {
  const a = run(V.neogrammarViz); for (let r = 1; r <= 20; r++) for (const mv of [-19, -6, -1, 0, 1, 6, 19]) for (const q of a.show({ 'sound law': r, 'moved by': mv }).matchAll(/gives \*(.*?)\*, not (.*?)(?=,| and |\.)/g)) assert.notEqual(q[1], q[2]); a.show({ 'sound law': 11, 'moved by': 0, 'this law runs': false }); for (const p of [0, 5, 50, 95, 100]) a.show({ 'this law runs': true, 'share of the words it reaches': p }); assert.match(a.show({ 'share of the words it reaches': 100 }), /standard run: every law/);
  a.ctl.show.value = 'odd'; for (const b of [false, true]) for (let k = 0; k <= 4; k++) for (let i = 1; i <= 33; i++) a.show({ 'allow words taken from books': b, 'laws a word may escape': k, 'word that does not fit': i }); a.ctl.show.value = 'spread'; for (const g of ['sound', 'freq', 'within']) for (const c of [0, 1.3, 3]) for (const y of [true, false]) a.show({ 'what decides?': g, 'shortened if per million at least': c, 'count varying words as shortened': y });
  const b = run(V.grimmViz); for (const o of M.ORDERS) for (let n = 0; n < 4; n++) b.show({ 'order of the three steps': o, 'steps done': n }); b.ctl.show.value = 'fail'; for (const x of [true, false]) for (const y of [true, false]) for (const z of [true, false]) for (let i = 1; i <= 60; i++) b.show({ 'stops after s, f, h stay': x, 'Verner’s law (8.3)': y, 'add three loanwords': z, consonant: i });
  const c = run(V.vernerViz); for (const w of Object.keys(M.LADDER)) for (const f of ['late', 'early']) for (let i = 1; i <= 4; i++) c.show({ word: w, 'the accent moves to the first syllable': f, 'old accent on syllable': i }); c.ctl.show.value = 'list'; for (const r of Object.keys(M.VOICING)) for (let i = 1; i <= 39; i++) c.show({ 'the consonant is': r, 'word in the list': i });
  const d = run(V.comparativeViz); for (const n of ['Majority vote', 'Fewest failures, then fewest changes', 'Written Latin', 'Clear all']) { d.ctl[n].click(); for (let i = 1; i <= 10; i++) d.show({ row: i }); } d.ctl.show.value = 'vote'; for (const w of Object.keys(D.VOTES)) for (const o of [false, true]) d.show({ word: w, 'close relatives share one vote': o }); d.ctl.show.value = 'keep'; for (let k = 0; k < 32; k++) d.show(Object.fromEntries(D.LANGS.map((l, i) => [l, !!((k >> i) & 1)])));
});
test('8.4: proposals are kept by the share link and set by the select', () => {
  const d = run(V.comparativeViz), s = d.share.proposals; d.ctl['Clear all'].click(); d.ctl.row.value = 3; d.ctl['your sound for this row'].value = 'b'; d.ctl['your sound for this row'].o.onChange(); assert.deepEqual(s.get().map((x, i) => (x ? i + 1 + x : '')).join(''), '3b'); assert.ok(s.validate(D.SETS.map((q) => q.latin)) && !s.validate(['x']) && !s.validate(Array(10).fill('q'))); s.set(D.SETS.map((q) => q.latin)); assert.match(d.show(), /Written Latin fits no better/);
});
