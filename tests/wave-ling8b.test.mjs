// LING 8.5, 8.6, 8.13, 8.14, 8.15: data and models against independent facts, numbers in the text, readouts at all settings.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as M from '../content/ling/ch08b.model.shared.js'; import * as D from '../content/ling/ch08b.data.shared.js'; import * as V from '../content/ling/ch08b.viz.js'; import chapter from '../content/ling/ch08-b.js';
const item = (n) => chapter.items.find((i) => i.num === n), text = (n) => { const i = item(n); return [i.statement, i.idea, i.caption, i.scope].join(' '); }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, `${a} ${b}`);
test('8.5 data and leave-one-out outcomes', () => {
  assert.equal(D.ROOTS.length, 39); assert.equal(M.INITIALS.length, 8); assert.match(text('8.5'), /39 roots with eight old first sounds/); for (const r of D.ROOTS) assert.equal(r[3].length, 12);
  const w = (g, l) => D.ROOTS.find((r) => r[2] === g)[3][l]; assert.equal(w('foot', 4)[0], 'pēs'); assert.equal(w('foot', 1)[0], 'fotus'); assert.equal(w('foot', 10)[0], 'otn'); assert.deepEqual(w('dog', 5), ['qen', null, 'Latin canem']);
  // *ud- forms never had the consonant; Armenian rk comes from the cluster *du̯-
  for (const l of [0, 5, 8]) { assert.equal(w('water', l)[1], false); assert.equal(M.status(D.ROOTS.findIndex((r) => r[2] === 'water'), l), 'grade'); } assert.deepEqual([M.outcome('u̯', 8).best, M.outcome('u̯', 8).n, M.outcome('u̯', 0).top], [2, 2, 'f']); assert.equal(w('two', 10)[1], 'rk'); assert.ok(D.WORDS.filter((q) => ['long', 'fear', 'two'].includes(q[0])).every((q) => q[6].startsWith('erk')));
  // Known outcomes: Grimm's law in Gothic, loss of *p in Irish, s > h in Greek
  assert.deepEqual(['p', 'k̑', 'd', 'gʷ', 's', 'm'].map((k) => M.outcome(k, 1).top), ['f', 'h', 't', 'q', 's', 'm']); assert.equal(M.outcome('p', 0).top, '–'); assert.equal(M.outcome('s', 8).top, 'h');
  D.ROOTS.forEach((r, i) => r[3].forEach((x, l) => { const n = {}; D.ROOTS.forEach((q, j) => { const s = j !== i && q[0] === r[0] && q[3][l]?.[1]; if (s) n[s] = (n[s] ?? 0) + 1; }); const best = Object.entries(n).sort((a, b) => b[1] - a[1]), e = M.expected(i, l); if (e) { assert.equal(n[e], best[0][1]); assert.ok(n[e] >= 2); } else assert.ok(!best.length || best[0][1] < 2 || best[1]?.[1] === best[0][1]); }));
});
test('8.6 rules and counts', () => {
  const ok = (u) => D.SAUSSURE.filter((r) => M.build(r, u).ok).length; assert.equal(ok(true), 9); assert.equal(ok(false), 5); for (const r of D.SAUSSURE.filter((q) => !q.plain)) assert.equal(M.build(r, true).form, M.build(r, false).form);
  assert.deepEqual(M.KINDS.slice(0, 4).map((k) => Object.values(M.written(k)).join()), ['23,19', '8,1', '11,0', '16,1']); assert.deepEqual(M.written('own'), { n: 37, h: 9 }); assert.ok(D.HITTITE.own.every((x) => !x[0].startsWith('*') || ['*maninkuu̯a-', '*meḫuu̯ant-'].includes(x[0]))); assert.equal(new Set(Object.values(D.HITTITE).flat().map((x) => x[0])).size, 126); assert.match(text('8.6'), /126 different roots/); assert.equal(M.KINDS.reduce((s, k) => s + M.written(k).n, 0), 137); assert.match(text('8.6'), /137 word sets/); for (const l of Object.values(D.HITTITE)) for (const x of l) if (x[1].includes('ḫ')) assert.equal(x[3], 1); assert.equal(D.PLACED.filter((p) => p.h).length, 3);
});
test('8.13 chance test', () => {
  assert.equal(M.recurring([3, 2, 1, 0]), 4); assert.equal(M.initial('ḫašter', 6), 'ḫ'); assert.equal(M.initial('ā́saḥ', 0), 'V');
  assert.deepEqual([['śvā́', 0], ['ṣáṣ', 0], ['sū́ryaḥ', 0], ['yákr̥t', 0], ['r̥jú-', 0], ['bhr̥-', 0], ['uenter', 2], ['iecur', 2], ['ūnus', 2], ['unguis', 2], ['ignis', 2], ['u̯ātar', 6], ['ur-', 6], ['i̯e', 6], ['cheír', 1], ['tʿew', 5], ['čʿor', 5], ['ɑstł', 5], ['ɯsɯr', 7], ['szem', 8], ['*yūkā', 0]].map((q) => M.initial(...q)), ['ś', 'ṣ', 's', 'y', 'V', 'bh', 'v', 'j', 'V', 'V', 'V', 'v', 'V', 'j', 'ch', 'tʿ', 'čʿ', 'V', 'V', 'sz', 'y']);
  const t = M.chanceTest(0, 2); assert.equal(t.n, 167); assert.equal(t.real, 133); near(t.median, 81, 2); assert.ok(t.chance < 0.001);
  assert.deepEqual(t.p.filter((q) => q.x === 'ś' && q.y === 'c').map((q) => q.gloss), ['dog', 'head', 'horn']);
  let brute = 0; t.p.forEach((a, i) => t.p.forEach((b, j) => { if (j > i && a.x === b.x && a.y === b.y) brute++; })); assert.equal(brute, t.real); assert.equal(t.cells.reduce((a, b) => a + b), t.n); assert.equal(t.one.reduce((a, b) => a + b), t.n); assert.equal(M.recurring(t.one), t.oneScore);
  // the exact mean of a random pairing: sum over cells of r(r-1)c(c-1)/(2n(n-1))
  const mean = t.rows.reduce((s, [, r]) => s + t.cols.reduce((q, [, c]) => q + (r * (r - 1) * c * (c - 1)) / (2 * t.n * (t.n - 1)), 0), 0); near(t.got.reduce((a, b) => a + b) / t.rounds, mean, 1.2);
  const ns = []; for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) ns.push(M.pairs(a, b).length); assert.equal(ns.length, 36); assert.equal(Math.min(...ns), 103); assert.equal(Math.max(...ns), 170); assert.match(text('8.13'), /103 to 170/);
  // the stored long run against short runs with other seeds (within 4.5 standard errors), and the sentences built on it
  assert.equal(Object.keys(D.CHANCE).length, 36); for (const k of Object.keys(D.CHANCE)) { const [a, b] = k.split(' ').map(Number), p = M.longRun(b, a), N = 1500; near(M.chanceTest(a, b, N, 77).chance, p, 4.5 * Math.sqrt((p * (1 - p)) / N) + 2 / N); }
  const far = Object.keys(D.CHANCE).filter((k) => +k[2] > 6); assert.equal(far.length, 15); assert.deepEqual(far.filter((k) => D.CHANCE[k] / M.LONG < 0.05), ['7 8']); near(M.longRun(7, 8), 0.035, 0.001); assert.ok(M.longRun(2, 7) > 0.1 && M.longRun(2, 5) > 0.1 && M.longRun(0, 4) > 0.5); assert.match(text('8.13'), /Turkish and Hungarian do \(3\.5 in 100\)/);
  assert.equal(D.RESULT.length, 12); assert.equal(D.RESULT.filter((r) => r[1] && !r[2]).length, 4); D.DISCOURSE.forEach((d, i) => assert.ok(!i || d.at > D.DISCOURSE[i - 1].at)); assert.equal(D.EARLIER.length, 8); D.EARLIER.forEach((e, i) => assert.ok(!i || e.y > D.EARLIER[i - 1].y));
});
test('8.14 Grimm and Rask', () => {
  const sum = (p) => D.GRIMM.map((q) => M.score(q, p)).reduce((a, r) => [a[0] + r.ok, a[1] + r.n], [0, 0]); assert.deepEqual(sum('start'), [85, 85]); assert.deepEqual(sum('inside'), [50, 52]); assert.deepEqual(sum('foot'), [0, 4]); for (const e of D.GRIMM) for (const s of [...e.start, ...e.inside]) { assert.equal(s.split('|').length, 3); assert.ok(s.split('|').every((w) => w === '–' || M.word(w)), s); }
  assert.equal(D.GRIMM.find((e) => e.n === 'II').start.length, 0); assert.equal(D.GRIMM.filter((e) => e.goth === '–').length, 1); assert.equal(D.RASK.filter((r, i) => r[1] === (D.GRIMM[i].goth === '–' ? 'H' : D.GRIMM[i].goth)).length, 8);
  // each Gothic step equals the next step of the ring
  const next = { P: 'F', F: 'B', B: 'P', T: 'TH', TH: 'D', D: 'T', G: 'K', CH: 'G' }; for (const e of D.GRIMM) if (e.goth !== '–') assert.equal(e.goth, next[e.old]);
});
test('8.15 Verner', () => {
  assert.equal(M.accentBefore('bhrā́|t|ar'), true); assert.equal(M.accentBefore('pi|t|ár'), false); assert.equal(M.accentBefore('vṛ́|k|a'), true); assert.equal(M.accentBefore('tṛ|t|ī́ya'), false); assert.equal(M.accentBefore('pi|t|ár', true), true);
  const E = M.EQUATIONS; assert.equal(E.length, 40); assert.equal(E.filter((e) => e.ok).length, 34); assert.equal(E.filter((e) => e.okFirst).length, 22); assert.deepEqual(E.filter((e) => !e.ok).map((e) => e.gloss), E.filter((e) => e.own || e.noted).map((e) => e.gloss)); assert.equal(E.filter((e) => e.own).length, 5); assert.deepEqual(E.filter((e) => e.noted).map((e) => e.gloss), ['fourth, second t']);
  // every form Verner prints, variants included
  assert.deepEqual(D.VERBS.map((v) => Object.values(M.verbScore(v)).join()), ['19,15,2', '13,12,1', '13,13,3', '13,9,2', '7,6,1', '18,18,0']); assert.equal(D.VERBS.find((v) => v.root === 'þih').rows['Old High German'][1], 'dêh|l'); assert.match(text('8.15'), /40 equations/);
  assert.deepEqual(['ending', 'length', 'doubling', 'accent'].map((c) => M.groups(c).wrong), [3, 5, 6, 0]);
});
/** Runs a view without a browser; controls are found by the start of their label. */
function run(view) {
  const ctl = [], used = new Set(); let draw, read, legend = []; const states = {}, clicks = []; const add = (label, value, o = {}) => { const c = { label, value, el: {}, set(x) { this.value = x; }, o }; ctl.push(c); return c; }; const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
  view({ select: (l, _, x, o) => add(l, x, o), slider: (l, a, b, x, o) => { const c = add(l, x, o); c.a = a; c.b = b; return c; }, toggle: (l, x, o) => add(l, x, o), button: (l, f) => { ctl.push({ label: l, click: f }); return { hidden: false }; }, shareState: (k, o) => { states[k] = o; }, color: (c) => { used.add(c); return '#000'; }, invalidate() {}, legend: (x) => { legend = x; }, render: (f) => { draw = f; }, readout: (f) => { read = f; },
    stage: () => { const s = { el: { style: {} }, W: 300, H: 300, ctx, X: (x) => x, Y: (y) => y, onClick: (f) => clicks.push(f) }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const q of a) { assert.ok(typeof q !== 'number' || Number.isFinite(q), String(k)); if (q?.color) used.add(q.color); } }) }); } });
  const find = (l) => ctl.find((c) => c.label.startsWith(l)); return { clicks, states, slider: (l) => find(l), set: (l, x) => { find(l).value = x; }, get: (l) => find(l).value, click: (l) => find(l).click(), legend: () => legend, read: () => { used.clear(); draw(); const t = read(); assert.ok(!/undefined|NaN|Infinity|null/.test(t), t); for (const [c] of legend) assert.ok(used.has(c), `legend ${c}: ${t}`); return t; } };
}
const each = (r, l, f) => { const c = r.slider(l); for (let i = c.a; i <= c.b; i++) { r.set(l, i); f(i); } };
test('8.5 readouts', () => {
  const r = run(V.familyViz); each(r, 'root', (i) => each(r, 'language', (l) => { const t = r.read(), s = M.status(i, l); assert.equal(t.includes('is a loan'), s === 'loan'); assert.equal(t.includes('but the most common'), s === 'differs'); assert.equal(r.legend().some((x) => x[0] === 'orange'), D.BRANCHES.some((_, j) => M.status(i, j) === 'differs')); }));
  r.set('show', 'law'); each(r, 'old first', () => each(r, 'language', () => r.read())); r.set('show', 'home'); each(r, 'study', (i) => assert.ok(r.read().startsWith(`**${D.CLAIMS[i].who}`)));
});
test('8.6 readouts', () => {
  const r = run(V.laryngealViz); for (const u of [true, false]) { r.set('assume', u); each(r, 'root', (i) => assert.equal(r.read().includes('does not fit'), !u && !!D.SAUSSURE[i].plain)); }
  r.set('show', 'place'); each(r, 'year', (y) => { const t = r.read(); assert.equal(t.includes('Hrozný has announced'), y >= 1915 && y < 1927); assert.equal(t.includes('follows in 1917'), y === 1915 || y === 1916); assert.equal(t.includes('Kuryłowicz'), y >= 1927); }); r.set('show', 'count'); each(r, 'kind', (i) => { const w = M.written(M.KINDS[i]); assert.ok(r.read().includes(`${w.h} of ${w.n}`)); });
});
test('8.13 readouts, seed in the share state', () => {
  const r = run(V.jonesViz); each(r, 'claim', () => r.read()); r.set('show', 'before'); each(r, 'writer', (i) => assert.equal(r.read().includes('years before Jones'), i < 7)); r.set('show', 'test');
  for (const x of [false, true]) { r.set('show one', x); each(r, 'first list', (a) => each(r, 'second list', (b) => { const t = r.read(); assert.equal(t.includes('Choose two'), a === b); if (a !== b && !x) assert.equal(/different families/.test(t), a > 6 || b > 6); })); }
  r.set('first list', 0); r.set('second list', 2); const q = r.states.shuffle, one = r.read(); assert.equal(q.get(), 1); r.click('shuffle'); assert.equal(q.get(), 2); assert.notEqual(r.read(), one); q.set(1); assert.equal(r.read(), one);
  r.set('show one', false); r.set('first list', 0); r.set('second list', 1); for (let s = 1; s < 9; s++) { q.set(s); assert.match(r.read(), /0\.5 in 100[\s\S]*Accident is a poor/); } q.set(1); r.set('second list', 2); assert.ok(!q.validate(0) && !q.validate(1.5) && !q.validate('1') && q.validate(7));
});
test('8.14 readouts', () => { const r = run(V.grimmViz); for (const p of ['start', 'inside']) { r.set('sound stands', p); each(r, 'comparison', (i) => { const t = r.read(); assert.equal(t.includes('knows no example'), i === 1 && p === 'start'); assert.equal(r.legend().some((x) => x[0] === 'red'), M.score(D.GRIMM[i], p).ok < M.score(D.GRIMM[i], p).n || (p === 'inside' && i === 3)); assert.equal(t.includes('footnote'), p === 'inside' && i === 3); }); } r.set('show', 'count'); assert.match(r.read(), /85 of 85.*50 of 52.*50 of 56/); r.set('show', 'rask'); each(r, 'old sound', () => assert.match(r.read(), /in 8 of 9 cases/)); });
test('8.15 readouts', () => {
  const r = run(V.vernerViz); for (const c of ['ending', 'length', 'doubling', 'accent']) { r.set('the change', c); assert.equal(r.read().includes('all 12 forms'), c === 'accent'); } r.set('show', 'proof'); for (const f of [false, true]) { r.set('accent moves', f); each(r, 'word', () => r.read()); for (let i = 0; i < 45; i++) { r.click('next word'); const e = M.EQUATIONS[r.get('word')]; assert.ok(!(f ? e.okFirst : e.ok)); } } r.set('accent moves', false); r.set('word', M.EQUATIONS.findIndex((e) => e.noted)); assert.match(r.read(), /not in Verner’s list of five/); r.set('show', 'verbs'); each(r, 'verb', () => { const m = r.read().match(/(\d+) of (\d+) forms/); assert.ok(+m[1] <= +m[2]); });
});
test('clicks outside every table are harmless', () => { for (const f of [V.familyViz, V.laryngealViz, V.jonesViz, V.grimmViz, V.vernerViz]) { const r = run(f); r.read(); for (const c of r.clicks) for (const p of [[-5, -5], [1, 1], [299, 299], [150, 150], [500, 500]]) { c(...p); r.read(); } } });
test('frozen fields, lengths, size, notices', () => {
  const plan = fs.readFileSync(new URL('../content/ling/syllabus.js', import.meta.url), 'utf8'); for (const i of chapter.items) { assert.ok(plan.includes(`num: '${i.num}', kind: '${i.kind}', name: '${i.name}'`), i.num); const w = i.statement.replace(/\$\$[\s\S]*?\$\$/g, '').split(/\s+/).filter(Boolean).length; assert.ok(w >= 60 && w <= 130, `${i.num}: ${w} words`); }
  const s = fs.readFileSync(new URL('../content/ling/ch08b.data.shared.js', import.meta.url), 'utf8'); assert.ok(s.length < 150000); assert.match(s, /CC BY 4\.0[\s\S]*savelyevturkic[\s\S]*uralex/);
});
