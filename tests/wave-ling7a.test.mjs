import test from 'node:test'; import assert from 'node:assert/strict';
import * as D from '../content/ling/ch07.data.shared.js'; import * as M from '../content/ling/ch07a.model.shared.js'; import { PHRASES, SIGNS } from '../content/ling/ch07.glyphs.shared.js'; import * as V from '../content/ling/ch07.viz.js'; import chapter from '../content/ling/ch07.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), pct = (s, c, g) => Math.round(100 * M.fit(s, c, g).score);
test('7.1: segmentations are whole, and the claims fit as the text says', () => {
  for (const [k, s] of Object.entries(D.SCRIPTS)) {
    for (const part of [s.morph, s.syll]) { let at = 0; for (const [a, b] of part) { assert.equal(a, at, k); assert.ok(b > a); at = b; } assert.equal(at, s.sound.length, k); }
    for (const g of [s, s.whole].filter(Boolean)) for (const [, a, b] of g.signs) assert.ok(a >= 0 && b <= s.sound.length && a <= b, k);
    const parts = new Set(PHRASES[k].flatMap((g) => g.p.map((p) => p[0]))); assert.equal(parts.size, k === 'am' ? 7 : s.signs.length, k);
    for (const c of Object.keys(M.CLAIMS)) { const u = M.units(s, c); if (c !== 'c') assert.equal(u.reduce((t, [a, b]) => t + b - a, 0), s.sound.length); }
  }
  const S = D.SCRIPTS; assert.equal(pct(S.zh, 'm'), 100); assert.equal(pct(S.zh, 's'), 100); assert.equal(pct(S.kana, 's'), 100); assert.equal(pct(S.hi, 'b'), 73); assert.equal(pct(S.he, 'c'), 88); assert.equal(pct(S.ko, 'a'), 91); assert.equal(pct(S.ko, 's', S.ko.whole.signs), 100); assert.equal(pct(S.am, 'b'), 83);
  for (const c of Object.keys(M.CLAIMS)) assert.ok(M.fit(S.ja, c).score < 0.5); const am = Object.keys(M.CLAIMS).map((c) => pct(S.am, c, S.am.whole.signs)); assert.ok(Math.max(...am) < 40 && am[1] === Math.max(...am)); assert.ok(pct(S.en, 'a') === 50 && pct(S.en, 'b') < 50);
});
test('7.1: the curve length × log2(signs) = C goes through the middle of the measured texts', () => {
  const p = Object.values(D.SCRIPTS).filter((s) => s.length).map((s) => [s.inventory, s.length]), C = M.textConstant(p), r = p.map(([n, l]) => (l * Math.log2(n)) / C); near(r.reduce((a, b) => a * b, 1), 1, 1e-9); assert.ok(Math.max(...r) < 1.4 && Math.min(...r) > 0.7); near(M.textConstant([[8, 10]]), 30, 1e-9);
});
test('7.2: envelopes', () => {
  assert.equal(D.ENVELOPES.length, 10); const E = D.ENVELOPES.filter((e) => e.state === 'plain'); assert.equal(E.length, 7); assert.equal(E.filter((e) => M.count(e.in) === M.count(e.out)).length, 6); assert.equal(D.ENVELOPES.filter((e) => e.sure).length, 1);
  assert.deepEqual(D.ENVELOPES.filter((e) => M.same(e.in, e.out)).map((e) => e.id), ['P285658', 'P285660']);
  const c = M.chanceOfMatches(E.map((e) => M.count(e.in)), E.map((e) => M.count(e.out)), 6); near(c.mean, 16 / 7, 1e-12); near(c.p, 48 / 5040, 1e-12); near(M.chanceOfMatches([1, 2, 3], [1, 2, 3], 3).p, 1 / 6, 1e-12);
  for (const e of D.ENVELOPES) for (const [s] of [...e.in, ...e.out]) assert.ok(s === 'N67' || SIGNS[s], s);
});
test('7.2: number systems and tablets', () => {
  const { S, B, G, A } = D.SYSTEMS, T = D.TABLETS, steps = (s) => { const w = Object.values(s.signs).sort((a, b) => a - b); return w.slice(1).map((x, i) => Math.round(x / w[i])); };
  assert.deepEqual(steps(S), [10, 6, 10, 6, 10]); assert.deepEqual(steps(B), [10, 6, 2, 10, 6]); assert.deepEqual(steps(G), [5, 6, 10, 3, 10]); assert.deepEqual(steps(A), [6, 3, 10, 6]);
  for (const s of [S, B, G, A]) for (const n of [1, 7, 59, 122, 999]) near(M.value(s, M.write(s, n)), n, 1e-9);
  const ok = (t) => Object.entries(D.SYSTEMS).filter(([, s]) => M.audit(T[t], s).written).map(([k]) => k).join(''); assert.equal(ok('P001764'), 'SB'); assert.equal(ok('P003234'), 'SB'); assert.equal(ok('P003515'), 'SG'); assert.equal(ok('P005175'), 'B'); assert.equal(M.audit(T.P005175, B).sum, 122); assert.equal(M.audit(T.P005175, S).missing, 'N51'); assert.equal(M.audit(T.P003234, S).sum, 90); assert.equal(M.audit(T.P001764, S).sum, 16);
});
test('7.2: the grain on P005175 has exactly one solution, and the beer needs two steps only', () => {
  const sol = [], pairs = new Set(); let lone; for (let a = 1; a < 13; a++) for (let b = 1; b < 13; b++) for (let c = 1; c < 13; c++) for (let d = 1; d < 13; d++) { const r = M.grainChecks([a, b, c, d], D.GRAIN); assert.ok(r.every(([x, y]) => y / x > 0.15 && y / x < 5)); assert.equal(r[0][0] === r[0][1], r[1][0] === r[1][1], 'products and beer are one condition'); if (r[1][0] === r[1][1]) pairs.add(`${b},${c}`); else if (r[2][0] === r[2][1]) lone = [a, b, c, d]; if (r.every(([x, y]) => x === y)) sol.push([a, b, c, d]); }
  assert.deepEqual([...pairs], ['1,6', '2,5']); assert.deepEqual(sol, [[2, 2, 5, 6]]);
  const R = reader(V.tokensViz, 288); assert.match(R.run({ show: 'tablet', tablet: 'grain', N25: lone[0], N42a: lone[1], N05: lone[2], N20: lone[3] }), /1 of 3 totals balances[\s\S]*grand total alone proves nothing/);
  assert.deepEqual(M.grainChecks([2, 2, 5, 6], D.GRAIN).map((x) => x[0]), [95, 21, 158]); for (const a of [1, 5, 12]) { const [x, y] = M.grainChecks([a, 2, 5, 3], D.GRAIN)[1]; assert.equal(x, y); }
});
test('7.3: sign lists by sound', () => {
  const n = (c) => c.reduce((s, [k, m]) => s + k * m, 0), m = (c) => c.reduce((s, [, q]) => s + q, 0); assert.equal(n(D.TONED), 8105); assert.equal(n(D.TONELESS), 8105); assert.equal(m(D.TONED), 1230); assert.equal(m(D.TONELESS), 404);
  near(M.readings(D.TONED, 1), 1, 1e-9); near(M.readings(D.TONED, 8105), 1230, 1e-9); near(M.readings([[2, 1], [1, 1]], 2), 5 / 3, 1e-12); let last = 0; for (const k of [10, 100, 1000, 8000]) { const r = M.readings(D.TONELESS, k); assert.ok(r > last && r <= M.readings(D.TONED, k) && r <= k); last = r; }
});
test('7.3: borrowing and early cases', () => {
  const L = D.LENDING, q = (l, p, w) => M.likeness(L[l].pictures[p][1], L[l].words[w][1]).share; for (const [l, p, w] of [['eg', 'house', 'go'], ['eg', 'mouth', 'to'], ['eg', 'elephant', 'abu'], ['su', 'TI', 'life'], ['su', 'SAR', 'write'], ['zh', 'lai', 'come'], ['en', 'eye', 'I']]) assert.equal(q(l, p, w), 1); assert.ok(q('eg', 'snake', 'hill') < M.NEAR && q('en', 'beeleaf', 'belief') >= M.NEAR && q('su', 'GI', 'life') < M.NEAR && q('zh', 'you', 'also') >= M.NEAR);
  const ids = (s) => D.CASES.filter((c) => M.survives(c, s)).map((c) => c.id); assert.equal(ids('all').length, 7); assert.deepEqual(ids('some'), ['elephant', 'narmer', 'reed', 'nanna', 'shabu']); assert.deepEqual(ids('none'), ['narmer', 'shabu']); assert.equal(D.ORDERS.reduce((s, o) => s + o[1], 0), 9);
  assert.equal(L.zh.pictures.you[1].split(' ').length, 3); assert.ok(Object.values(L).every((g) => [...Object.values(g.pictures), ...Object.values(g.words)].every(([, x]) => x.split(' ').every((q) => /^\p{L}/u.test(q) && !/^[\u02B0-\u02B8]/.test(q)))), 'no box holds only a superscript');
  const left = (b, h) => D.READINGS[b].list.filter((r) => r[2](h)).length; assert.equal(left('house', {}), 4); assert.equal(left('house', { mouth: 1 }), 2); assert.equal(left('house', { mouth: 1, legs: 1 }), 1); assert.equal(left('house', { stroke: 1 }), 1); assert.equal(left('house', { stroke: 1, legs: 1 }), 0); assert.equal(left('star', { e: 1 }), 1); assert.equal(left('mouth', { stroke: 1 }), 1);
});
/** Run a view without a browser, on a stage of the given width; returns the readout, the legend and every text drawn. */
globalThis.Path2D ??= class {};
const reader = (view, width) => {
  const ctl = {}, press = {}, texts = [], dots = [], colours = new Set(), add = (label, value, o = {}) => (ctl[label] ??= []).push({ value, el: {}, set(x) { this.value = x; o.onChange?.(x); } }) && ctl[label].at(-1); let draw, read, legend;
  const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
  view({ select: (l, opts, x, o) => add(l, x, o), slider: (l, a, b, x, o) => add(l, x, o), toggle: (l, x, o) => add(l, x, o), button: (l, f) => { press[l] = f; return {}; }, shareState() {}, invalidate() {}, color: (n) => { colours.add(n); return n; }, legend: (x) => { legend = x; },
    stage: (o) => { const s = { el: { style: {} }, ctx, width, height: o.height, X: (x) => x * 3, Y: (y) => o.height - y * 3, inv: (x, y) => [x / 3, (o.height - y) / 3], textPx: (t) => { texts.push(t); }, text: (t) => { texts.push(t); } }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'dot') dots.push(a); for (const q of a) if (q && typeof q === 'object') for (const c of [q.color, q.fill]) if (typeof c === 'string') colours.add(c); }) }); },
    render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  return { ctl, press, dots, texts, run(set = {}) { for (const [k, x] of Object.entries(set)) for (const l of Object.keys(ctl).filter((q) => q.startsWith(k))) ctl[l].forEach((c) => c.set(x)); texts.length = dots.length = 0; colours.clear(); draw(); const r = String(read()); for (const t of [r, ...texts]) assert.doesNotMatch(t, /undefined|NaN|null|Infinity|\[object/, t); for (const [c] of legend) assert.ok(colours.has(c), `legend colour ${c} not drawn: ${JSON.stringify(set)}`); return r; } };
};
test('typology readouts in every state, legend colours always drawn', () => {
  for (const w of [288, 600]) { const R = reader(V.typologyViz, w); for (const k of Object.keys(D.SCRIPTS)) for (const whole of [false, true]) { R.run({ show: 'follow', 'writing system': k, count: whole }); for (let i = 0; i < 14; i++) { R.press['next sign'](); assert.match(R.run(), /^Sign \d+ of \d+, \*\*/); } for (const c of Object.keys(M.CLAIMS)) R.run({ show: 'test', claim: c }); } }
  const R = reader(V.typologyViz, 600); assert.match(R.run({ show: 'test', 'writing system': 'zh', claim: 'm' }), /2 pair off one to one: 100%\.\*\* Nothing is left over/); assert.match(R.run({ claim: 'c' }), /None pair off one to one: 0%/); assert.match(R.run({ 'writing system': 'kana', claim: 'm' }), /1 pairs off/);
});
test('token readouts at the ends', () => {
  const R = reader(V.tokensViz, 288); assert.match(R.run(), /No envelope turned over yet/); R.press['turn it over'](); assert.match(R.run(), /You expected 4[\s\S]*Of these, 1 has/); R.run({ envelope: 9 }); R.press['turn it over'](); assert.match(R.run(), /1 mark\. Only one sign[\s\S]*Readable surfaces: 1\./); R.press['turn over all ten'](); for (let i = 1; i < 11; i++) assert.match(R.run({ envelope: i }), /6 have as many marks[\s\S]*2\.3 would agree on average, and six or more only 0\.95%/);
  
  const places = new Set(D.ENVELOPES.map((e) => `${M.count(e.in)},${M.count(e.out)}`)); assert.equal(R.dots.length, places.size); for (const [x, y] of R.dots) assert.ok(places.has(`${x},${y}`), 'dots stand at true counts'); assert.deepEqual(R.texts.filter((q) => /^×/.test(q)), ['×3']);
  const O = reader(V.tokensViz, 288); O.run({ envelope: 2, 'marks you': 6 }); O.press['turn it over'](); O.run(); assert.deepEqual(O.dots.map((q) => q.slice(0, 2)), [[6, 6]]); assert.ok(!O.texts.some((q) => /^×/.test(q))); O.run({ envelope: 4 }); assert.equal(O.dots.length, 2); assert.equal(O.dots[0][2].color, 'accent');
  assert.match(R.run({ envelope: 1 }), /of the seven readable envelopes the only one without a question mark/); assert.match(R.run({ envelope: 7 }), /The numbers differ/); assert.match(R.run({ envelope: 8 }), /neither a match nor a failure/);
  for (const t of Object.keys(D.TABLETS)) for (const s of Object.keys(D.SYSTEMS)) R.run({ show: 'tablet', tablet: t, read: s }); assert.match(R.run({ tablet: 'P005175', read: 'B' }), /add up to 122[\s\S]*Only one of the four systems works here: rations/); assert.match(R.run({ tablet: 'P001764' }), /first entry is read with a question mark/); assert.match(R.run({ tablet: 'P003515' }), /would have written 1 N51 \+ 3 N14/);
  const g = (a, b, c, d) => R.run({ tablet: 'grain', N25: a, N42a: b, N05: c, N20: d }); assert.match(g(2, 2, 5, 6), /All three totals balance/); assert.match(g(3, 3, 6, 10), /No total balances yet/); assert.match(g(3, 1, 6, 1), /2 of 3 totals balance[\s\S]*look for the other pair/); assert.match(g(3, 2, 5, 6), /2 of 3 totals balance[\s\S]*grand total is the second test/); assert.doesNotMatch(g(3, 1, 6, 1), /Start with the beer/); g(1, 1, 1, 1); g(12, 12, 12, 12); for (const n of [0, 15, 300]) for (const c of [false, true]) R.run({ show: 'dispute', '“sheep”': n, 'show the': c });
});
test('rebus readouts in every state', () => {
  for (const [l, G] of Object.entries(D.LENDING)) for (const w of Object.keys(G.words)) for (const p of Object.keys(G.pictures)) { const R = reader(V.rebusViz, 288), i = Object.keys(D.LENDING).indexOf(l); R.ctl['word to write'][i].set(w); R.ctl['picture to borrow'][i].set(p); const t = R.run({ language: l, characters: [10, 3500, 8105][i % 3] }); assert.match(t, /a perfect fit|nearly|\*\*no\*\*/); assert.doesNotMatch(t, /of the word’s \d/); const [a, b] = [G.pictures[p][1], G.words[w][1]].map((q) => q.split(' ')), q = M.likeness(a.join(' '), b.join(' ')); if (q.common === q.y && q.x > q.y) assert.match(t, /there, but the picture also brings/); if (q.common === q.x && q.y > q.x) assert.match(t, /but the word also needs/); }
  const say = (l, w, p) => { const R = reader(V.rebusViz, 288), i = Object.keys(D.LENDING).indexOf(l); R.ctl['word to write'][i].set(w); R.ctl['picture to borrow'][i].set(p); return R.run({ language: l }); };
  assert.match(say('eg', 'to', 'house'), /\*\*no\*\*: the word’s one sound is there, but the picture also brings p\./); assert.match(say('su', 'ku', 'KUR'), /nearly\*\*: both sounds of the word are there, but the picture also brings r\. Fish fits exactly/); assert.match(say('zh', 'have', 'you'), /all 3 sounds agree/); assert.match(say('zh', 'also', 'you'), /picture gives ɢʷ, ə and ʔ, but the word also needs s/); assert.match(say('en', 'be', 'beeleaf'), /also brings l, ee and f\./);
  const R = reader(V.rebusViz, 600); assert.match(R.run({ characters: 8105 }), /about 1,230 different syllables with tone, 404 without/); for (const b of ['house', 'mouth', 'star']) for (let k = 0; k < 16; k++) R.run({ show: 'read', sign: b, 'add the mouth': !!(k & 1), 'add walking': !!(k & 2), 'add a single': !!(k & 4), 'add the sign': !!(k & 8) });
  for (const c of D.CASES) for (const s of ['all', 'some', 'none']) R.run({ show: 'early', 'early case': c.id, accept: s });
});
test('metadata follows the syllabus', async () => { const plan = (await import('../content/ling/syllabus.js')).default.chapters.find((c) => c.n === 7); for (const it of chapter.items) { const p = plan.items.find((q) => q.num === it.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); for (const d of p.deps) assert.ok(it.deps.includes(d)); } });
