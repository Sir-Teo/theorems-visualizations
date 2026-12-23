import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/ling/ch07c.model.shared.js'; import * as V from '../content/ling/ch07c.viz.js'; import * as G from '../content/ling/ch07c.glyphs.shared.js';
import { GREEK, READINGS, STEPS } from '../content/ling/ch07c.data.shared.js'; import chapter from '../content/ling/ch07-c.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), N = Object.fromEntries([...M.NAMES, ...M.ROMAN].map((n) => [n.name, n])), text = (num) => { const i = chapter.items.find((q) => q.num === num); return [i.statement, i.idea, i.caption, i.scope].join('\n'); };

test('alignments: every consonant is written, order kept, checked against brute force', () => {
  for (const n of [...M.NAMES, ...M.ROMAN]) for (let k = 4; k <= 11; k++) {
    const L = n.letters, brute = new Set(); for (let b = 0; b < 1 << L.length; b++) { const got = L.filter((_, i) => b & (1 << i)); if (got.length === k && L.every((l, i) => b & (1 << i) || M.isVowel(l))) brute.add(b); }
    const mine = M.alignments(Array(k).fill('x'), L); assert.equal(mine.length, brute.size, `${n.name} ${k}`); mine.forEach((a) => assert.equal(a.length, k));
  }
});
test('Ptolemy and Cleopatra: the only pair without contradiction, with Champollion’s twelve signs for eleven sounds', () => {
  const all = M.NAMES.flatMap((a) => M.NAMES.map((b) => [a.name, b.name, M.comparePair(a, b)])).filter((q) => q[2]), zero = all.filter((q) => !q[2].bad.length);
  assert.equal(all.length, 40); assert.deepEqual(zero.map((q) => q.slice(0, 2)), [['Ptolemaios', 'Kleopatra']]); assert.ok(all.filter((q) => q[2].bad.length).every((q) => q[2].bad.length >= 2));
  const g = zero[0][2]; assert.deepEqual(g.first, READINGS.champollion); assert.equal(g.second.join(''), 'KLEOPATRA');
  const signs = new Set(g.pairs.map((p) => p[0])); assert.equal(signs.size, 12); // the double reed counted apart from the reed, as on p. 9 of the Letter
  assert.equal(new Set(g.pairs.map((p) => p[1])).size, 11);
});
test('one ring alone: every name fits Ptolemy’s ring, only Kleopatra fits the ring where the bird comes twice', () => {
  const least = (signs, n) => { const a = M.alignments(signs, n.letters); return a.length ? Math.min(...a.map((q) => M.clashes(signs.map((s, i) => [s, q[i]])).length)) : null; };
  for (const n of M.NAMES) { assert.equal(least(M.RINGS.ptolemy, n), 0, n.name); const c = least(M.RINGS.cleopatra, n); assert.ok(n.name === 'Kleopatra' ? c === 0 : c === null || c >= 1, n.name); }
});
test('Young’s ring: M is there as an alternative; three single letters agree, with M four', () => {
  assert.equal(READINGS.young.length, 7); const ok = READINGS.young.map((a, i) => a.some((t) => M.soundClass(t) === M.soundClass(READINGS.champollion[i]))); assert.deepEqual(ok, [true, true, false, false, true, true, false]); assert.deepEqual(READINGS.young[4], ['MA', 'M']); assert.deepEqual(READINGS.young[6], ['OSH', 'OS']);
});
test('further rings: Alexander gives K, N, S; Sextus needs nothing new; Africanus has the lion as R', () => {
  const g = M.comparePair(N.Ptolemaios, N.Kleopatra), k = M.valuesOf(g.pairs), a = M.tryRing(M.RINGS.alexander, N.Alexandros, k); assert.equal(a.bad.length, 0); assert.deepEqual(a.fresh, ['V31', 'N35', 'O34']); assert.deepEqual(a.fresh.map((s) => a.letters[M.RINGS.alexander.indexOf(s)]), ['K', 'N', 'S']);
  for (const n of M.NAMES) if (n.name !== 'Alexandros') { const t = M.tryRing(M.RINGS.alexander, n, k); assert.ok(!t || t.bad.length >= 3, n.name); }
  const k2 = M.valuesOf([...g.pairs, ...M.RINGS.alexander.map((s, i) => [s, a.letters[i]])]), s = M.tryRing(M.RINGS.sextus, N.Sextos, k2), f = M.tryRing(M.RINGS.africanus, N.Aphrikanos, k2); assert.deepEqual([s.bad, s.fresh, f.bad, f.fresh], [[], [], ['E23'], []]);
});
test('older kings: m and ms fit both rings, nothing else does; one unknown sound cannot tell the rings apart', () => {
  for (const m of [...'BKLMNPRST', 'MS']) { const a = M.kingsFor('R', m, M.RINGS.ramesses), b = M.kingsFor('TT', m, M.RINGS.thutmose); assert.deepEqual([a, b], m[0] === 'M' ? [['Ramesses'], ['Tuthmosis']] : [[], []], m); assert.deepEqual(M.kingsFor(null, m, M.RINGS.ramesses), M.kingsFor(null, m, M.RINGS.thutmose)); }
  assert.equal(M.kingsFor(null, 'M', M.RINGS.thutmose).length, 3); assert.deepEqual(M.kingsFor(null, 'P', M.RINGS.ramesses), []); // Cheops: the final s is the Greek ending
  for (const [n, c] of M.KINGS) if (/[eoi]s$/.test(n) && n !== 'Ramesses' && !/[aeiou]sis$/.test(n)) assert.ok(!c.endsWith('S'), n);
});
test('signs and words', () => {
  assert.equal(GREEK.length, 54); assert.equal(M.wordsFrom(GREEK, 1), 1452); assert.equal(M.wordsFrom(GREEK, 37), 450); assert.equal(M.wordsFrom(GREEK, 27), 730); assert.equal(M.HIS_WORDS, 486);
  near(M.GLYPHS_LEFT / M.HIS_WORDS, 2.92, 0.005); near(M.GLYPHS_LEFT / 730, 1.94, 0.005); assert.ok(M.GLYPHS_LEFT / M.wordsFrom(GREEK, 45) < 6.2, 'on the chart'); assert.deepEqual(STEPS.map((s) => s[0]), STEPS.map((s) => s[0]).toSorted((a, b) => a - b));
  for (const q of ['1,419', '166', '486', '730', '1.9 signs', '18 lines of 27']) assert.ok(text('7.5').includes(q), q);
});
test('Landa’s examples: edit counts by an independent recursion, and which idea fits which', () => {
  const lev = (a, b) => (!a.length || !b.length ? a.length + b.length : Math.min(lev(a.slice(1), b) + 1, lev(a, b.slice(1)) + 1, lev(a.slice(1), b.slice(1)) + (a[0] !== b[0])));
  const want = { le: [2, 0, 3], ha: [2, 1, 2] }; for (const [w, d] of Object.entries(M.DICTATION)) { const c = ['letter', 'names', 'syllable'].map((i) => M.edits(d[i].map((x) => x[0]), d.print.map((x) => x[0]))); if (want[w]) { assert.deepEqual(c.map((x) => x.count), want[w]); assert.deepEqual(c.map((x) => x.count), ['letter', 'names', 'syllable'].map((i) => lev(d[i].map((x) => x[0]), d.print.map((x) => x[0])))); } else { assert.equal(c[2].count, 0); assert.ok(c[0].count > 0 && c[1].count > 0); } c.forEach((x) => assert.equal(x.inA.size, x.inB.size)); for (const i of ['letter', 'names', 'syllable', 'print']) for (const [k] of d[i]) assert.ok(G.LANDA[k === 'l' ? 'l13' : k], k); }
});
test('spoken syllables to signs: one sign each, one more for a closing consonant', () => {
  assert.deepEqual(M.spell(['kutz']).map((x) => x[1]), ['ku', 'tz']); assert.equal(M.DICTATION.kati.spoken.length, 4); assert.equal(M.DICTATION.kati.syllable.length, 5); assert.deepEqual(M.DICTATION.kati.syllable, M.DICTATION.kati.print);
});
test('syllable grid: one value for tzu and k’u; a final sign fixes only its consonant', () => {
  const full = (k) => { const g = M.valueGrid(k); return g.cells.flatMap((r, i) => r.map((c, j) => (c === g.uses.length ? M.CONSONANTS[i] + M.VOWEL5[j] : null))).filter(Boolean); };
  assert.deepEqual(full('tzu'), ['tzu']); assert.deepEqual(full('k’u'), ['k’u']); assert.deepEqual(full('ku'), ['ku']); assert.equal(full('lu').length, 5); assert.equal(full('chi').length, 5); assert.equal(M.CONSONANTS.length * 5, 100);
  for (const w of M.WORDS) { assert.equal(M.readWord(w.signs, M.READ), w.name); w.signs.forEach((s) => assert.ok(G.CODEX[s])); assert.ok(G.ANIMALS[w.animal]); }
});
test('silent vowels: the 15 printed examples under three rules', () => {
  const ok = (r) => M.SPELL.filter((q) => M.agrees(M.HARMONY[r](q.v1, q.v2), M.vowelKind(q.word, q.v1))).length; assert.equal(M.SPELL.length, 15); assert.deepEqual([ok('echo'), ok('houston'), ok('lacadena')], [5, 15, 15]);
  assert.equal(M.HARMONY.lacadena('u', 'i'), 'long'); assert.equal(M.HARMONY.lacadena('e', 'u'), null); assert.equal(M.HARMONY.lacadena('a', 'o'), null);
});
test('calendar: published examples, a forward count, and JavaScript’s own Gregorian dates', () => {
  assert.equal(M.dayNumber('9.15.6.14.6'), 1406446); assert.equal(1406446 + 584285, 1990731); assert.equal(M.calendarRound(0), '4 Ajaw 8 Kumk’u'); assert.equal(M.calendarRound(M.dayNumber('9.9.0.0.5')), '8 Chikchan 8 Sotz’');
  assert.deepEqual(M.civil(M.dayNumber('9.13.3.7.18') + 584283, true), [695, 8, 6]); assert.deepEqual(M.civil(M.dayNumber('13.0.0.0.0') + 584285, true), [2012, 12, 23]); assert.deepEqual(M.civil(M.dayNumber('13.0.0.0.0') + 584283, true), [2012, 12, 21]);
  for (let n = 1300000; n < 1420000; n += 777) { const d = new Date((n + 584285 - 2440588) * 864e5); assert.deepEqual(M.civil(n + 584285, true), [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]); assert.equal(M.dayNumber(M.longCount(n)), n); assert.equal(M.calendarRound(n), M.calendarRound(n + 18980)); }
  let num = 4, day = 19, h = 17 * 20 + 8; const seen = M.calendarRound(0).split(' '); assert.equal(seen[0], '4'); for (let n = 1; n < 2000; n++) { num = (num % 13) + 1; day = (day + 1) % 20; h = (h + 1) % 365; const q = M.calendarRound(n).split(' '); assert.equal(q[0], String(num)); assert.equal(q[2], String(h % 20)); }
});
test('Piedras Negras: recomputed Calendar Rounds and dates; ages, spans and births', () => {
  const want = { '1accession': ['10 Kib 9 Mak', 603, 11, 14], '1death': ['5 Imix 19 K’ayab', 639, 2, 3], '2birth': ['6 Imix 19 Sotz’', 626, 5, 22], '2accession': ['8 Muluk 2 Sip', 639, 4, 12], '3birth': ['2 Ik’ 10 Pax', 664, 12, 29], '3accession': ['7 Imix 19 Pax', 687, 1, 2], '4birth': ['7 Men 18 K’ank’in', 701, 11, 18], '4accession': ['7 Ben 16 K’ank’in', 729, 11, 9], '4death': ['7 Kaban 0 Pax', 757, 11, 26], '5accession': ['7 Imix 19 Wo', 758, 3, 10], '6accession': ['7 K’an 17 Pop', 767, 2, 14], '7birth': ['12 Manik’ 5 Sotz’', 750, 4, 7], '7accession': ['1 K’an 7 Yaxk’in', 781, 5, 31] };
  let hits = 0; for (const e of M.EVENTS) { const w = want[e.ruler + e.what]; if (!w) continue; hits++; assert.equal(M.calendarRound(e.n), w[0]); assert.deepEqual(M.civil(e.n + 584285), w.slice(1)); } assert.equal(hits, 13); assert.equal(M.EVENTS.length, 18);
  M.pairings(0).forEach((p, i) => near(p.age, [12.9, 22, 28, 31.1][i], 0.05)); for (const r of M.RULERS.filter((q) => q.b)) assert.ok(M.RULERS.some((q) => q.n < r.n && q.s <= r.b && q.e >= r.b), `birth of ${r.n}`); assert.ok(Math.max(...M.pairings(0).map((p) => p.span ?? 0)) < 65);
  assert.equal(M.pairings(-1).filter((p) => p.age < 0).length, 3); for (const e of M.EVENTS) { const y = M.yearOf(e.n); assert.ok(y > 595 && y < 797); }
  for (const c of [584283, 584285]) for (const q of ['9.8.0.0.0', '9.17.19.17.19']) { const y = M.yearOf(M.dayNumber(q), c); assert.ok(y > 591 && y < 796, `${q} on the axis`); }
  M.pairings(1).forEach((p, i) => { near(p.age, [60.6, 64.9, 56.3][i], 0.05); near(p.span, [103.5, 92.9, 65.2][i], 0.05); });
  assert.equal(M.SPELL.length, new Set(M.SPELL.map((q) => q.v1 + q.v2)).size, 'one example for each pattern');
});

/** Runs a view without a browser; controls are found by the start of their label. */
function run(view) {
  const ctl = [], shown = {}, used = new Set(), axes = []; let draw, read, legend = []; const add = (label, value, o = {}) => { const c = { label, value, el: {}, set(x) { this.value = x; }, o }; ctl.push(c); return c; };
  const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
  view({ select: (l, _, x, o) => add(l, x, o), slider: (l, a, b, x, o) => add(l, x, o), button: (l, f) => { const b = { hidden: false }; ctl.push({ label: l, value: null, click: f }); return b; }, color: (c) => { used.add(c); return '#000'; }, invalidate() {}, legend: (x) => { legend = x; },
    stage: (o) => { axes.push(o); const s = { el: { style: {} }, W: 300, H: 300, ctx, X: (x) => x, Y: (y) => y }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const q of a) assert.ok(typeof q !== 'number' || Number.isFinite(q), String(k)); }) }); }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const find = (l) => ctl.find((c) => c.label.startsWith(l)); return { set: (l, x) => { const c = find(l); c.value = x; c.o?.onChange?.(x); }, click: (l) => find(l).click(), get: (l) => find(l).value, used, axes, read: () => { used.clear(); draw(); const t = read(); assert.ok(!/undefined|NaN|Infinity|null/.test(t), t); return t; }, legend: () => legend, shown };
}
globalThis.Path2D ??= class {};
test('7.5 readouts at all settings', () => {
  const r = run(V.champollionViz);
  for (const t of ['alexander', 'sextus', 'africanus']) { r.set('a third name', t); for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { r.set('the first ring', a); r.set('the second ring', b); const s = r.read(); assert.equal(s.includes('**No contradiction.**'), a === 0 && b === 1, `${a} ${b}`); if ([3, 4, 5].includes(b)) assert.match(s, /cannot be this name/); assert.equal(s.includes('Champollion accepted'), t === 'africanus' && a === 0 && b === 1); assert.equal(r.legend().some((x) => x[0] === 'gold'), /It gives/.test(s)); assert.equal(r.legend().some((x) => x[0] === 'muted'), r.used.has('muted')); if (t === 'alexander') assert.ok(!s.includes('has no ring')); else if (a === 0 && b === 1) assert.ok(s.includes('has no ring')); } }
  r.set('show', 'old'); for (const w of ['word', 'letter']) for (let i = 0; i < 10; i++) { r.set('the first sign', w); r.set('the three-tailed', i); const s = r.read(); if (w === 'word') assert.equal(s.includes('no king'), i > 1); }
  r.set('show', 'who'); for (let y = 1799; y <= 1826; y++) { r.set('year', y); const s = r.read(); assert.ok(s.startsWith(`**${y}.**`)); assert.equal(s.includes('13 values'), y >= 1819); assert.equal(r.legend().some((x) => x[0] === 'red'), y >= 1819); }
  for (let l = 1; l <= 45; l++) { r.set('Egyptian text', l); const s = r.read(), x = Number(s.match(/\*\*([\d.]+) signs per word/)[1]); near(x, 1419 / M.wordsFrom(GREEK, l), 0.006); assert.equal(s.includes('would be possible'), l === 1); }
});
test('7.7 readouts at all settings', () => {
  const r = run(V.mayaViz); for (const w of ['le', 'ha', 'kati']) for (const i of ['letter', 'names', 'syllable']) { r.set('Landa', w); r.set('what the scribe', i); assert.equal(r.read().includes('agree sign by sign'), (w === 'le' && i === 'names') || (w === 'kati' && i === 'syllable')); }
  r.set('show', 'cross'); for (const k of Object.keys(M.READ)) { r.set('change', k); assert.ok(!r.read().includes('Contradiction'), k); for (let c = 0; c < 20; c++) for (let o = 0; o < 5; o++) { r.set('its consonant', c); r.set('its vowel', o); const s = r.read(), g = M.valueGrid(k); assert.equal(s.includes('Contradiction'), g.cells[c][o] < g.uses.length); assert.equal(r.legend().some((x) => x[0] === 'red'), s.includes('Contradiction')); } }
  r.set('question', 'silent'); for (const q of Object.keys(M.HARMONY)) { r.set('rule', q); r.read(); }
  r.set('show', 'dates'); for (const s of [-1, 0, 1]) { r.set('match', s); for (let i = 0; i < 20; i++) { r.click('next recorded'); assert.match(r.read(), /Recorded: \*\*|\*\*Death of Ruler 2\*\*/); } }
  const at = (...d) => { ['k’atuns', 'tuns', 'winals', 'k’ins'].forEach((l, i) => r.set(l, d[i])); return r.read(); };
  for (const d of [13, 14, 15]) { const s = at(12, 14, 10, d); assert.match(s, /\*\*Death of Ruler 2\*\*, with a range/); assert.doesNotMatch(s, /No date in this list|No ruler in|Recorded|on the throne/); } assert.match(at(12, 14, 10, 12), /No date.*Ruler 2 is on the throne/); assert.match(at(12, 14, 10, 16), /No date.*No ruler/);
  assert.match(at(16, 6, 17, 2), /throne 1 day before/); assert.match(at(17, 10, 9, 5), /throne 1 day before/); assert.match(at(17, 10, 10, 4), /throne 20 days before/); assert.match(at(17, 19, 17, 19), /throne \d+\.\d years before/);
  const plot = r.axes.find((o) => o.title.startsWith('Piedras')); assert.ok(plot.x[0] < M.yearOf(M.dayNumber('9.8.0.0.0'), 584283) - 1 && plot.x[1] > M.yearOf(M.dayNumber('9.17.19.17.19')) + 1);
  assert.equal(r.read().includes('**9.'), true); for (const [k, t, w, d, re] of [[8, 0, 0, 0, /before the first accession/], [17, 19, 17, 19, /does not say when that reign ended/], [17, 10, 0, 0, /No ruler in the list/], [12, 14, 13, 0, /No ruler in the list/]]) { r.set('k’atuns', k); r.set('tuns', t); r.set('winals', w); r.set('k’ins', d); assert.match(r.read(), re); }
});
test('texts and glyphs', () => {
  for (const s of Object.values(M.RINGS).flat()) { assert.ok(M.PICTURE[s], s); if (s !== 'M17M17') assert.ok(G.EGYPT[s], s); } assert.equal(Object.keys(G.NUMERALS).length, 20); assert.ok(!/accepted today/i.test(text('7.7')));
  for (const i of chapter.items) { const w = i.statement.replace(/\$\$[\s\S]*?\$\$/g, '').split(/\s+/).filter(Boolean).length; assert.ok(w >= 60 && w <= 130, `${i.num}: ${w} words`); }
});
