import test from 'node:test';
import assert from 'node:assert/strict';
import * as Lib from '../assets/js/viz/math.js';
import * as M from '../content/lit/ch01b.model.shared.js';
import { FOUND, LINES_WITH, N_LINES, TEMPEST, RICHARDS, VERSES } from '../content/lit/ch01b.data.shared.js';
import * as V from '../content/lit/ch01b.viz.js';
import part from '../content/lit/ch01-b.js';

const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`);
const text = (n) => { const i = part.items.find((q) => q.num === n); return ['statement', 'idea', 'caption', 'scope'].map((k) => i[k]).join('\n'); };

function run(viz, W = 520, total = 1100) {
  const ctl = {}, btn = {}, shares = {}, on = (c) => !(c.el ?? c).hidden; let draw, read, legend; const seen = [];
  const finite = (k, a) => { for (const x of a.flat(3)) if (typeof x === 'number') assert.ok(Number.isFinite(x), `${k} gets ${x}`); };
  const ctx = () => { let font = '500 12px'; return new Proxy({ measureText: (t) => ({ width: t.length * 0.53 * parseFloat(font.split(' ')[1]) }) }, { get: (t, k) => t[k] ?? ((...a) => finite(String(k), a)), set: (t, k, x) => { if (k === 'font') font = x; return true; } }); };
  const stage = (o) => { const own = { el: { style: {} }, o: { ...o }, W: total > 600 ? (o.full ? total : W) : 288, H: o.height, ctx: ctx(), rt: { stagesEl: { clientWidth: total } }, X: (x) => x, Y: (y) => y, resize() { own.H = own.o.height * (total < 560 ? Math.max(0.72, total / 560) : 1); }, textPx: (t, x, y) => { finite('text', [x, y]); assert.ok(!/undefined|NaN/.test(t), t); if (y > own.H + 1 || y < 0) seen.push(`${o.title}: “${t}” at ${y} of ${own.H}`); } }; return new Proxy(own, { get: (t, k) => t[k] ?? ((...a) => finite(String(k), a)), set: (t, k, x) => { t[k] = x; return true; } }); };
  const add = (l, value, o = {}) => { let name = l; while (ctl[name]) name += '+'; const c = { el: {}, value, set: (x) => { c.value = x; }, drag: (x) => { c.value = x; o.change?.(x); }, ...o }; ctl[name] = c; return c; };
  viz({ M: Lib, stage, color: () => '#000', rng: Lib.rng, select: (l, options, x, o = {}) => add(l, x, { options: options.map((q) => q.value), change: o.onChange }), slider: (l, a, b, x, o = {}) => add(l, x, { a, b, o, change: o.onChange }), toggle: (l, x) => add(l, x, { options: [false, true] }), button: (l, f) => { btn[l] = { f, el: {} }; return btn[l]; }, shareState: (k, a) => { shares[k] = a; }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {} });
  const look = () => { draw(0); const t = read(); assert.ok(!/NaN|undefined|Infinity|null|\b1 (words|lines|poems|pages|drawers) |−0(?![.\d])/.test(t + JSON.stringify(legend)), t); assert.ok(t.length < 330 && t.split('\n').length <= 3, `${t.length}: ${t}`); for (const [c, l] of legend) assert.ok(c && l); return t; };
  return { ctl, btn, shares, look, on, seen, legend: () => legend, press: (l) => { assert.ok(on(btn[l]), l); btn[l].f(); } };
}

test('1.5: counts, search, and the claims of the text', () => {
  assert.equal(N_LINES, 79252); assert.equal(LINES_WITH.undone, 24); for (const [k, rows] of Object.entries(FOUND)) for (const [, l] of rows) assert.ok(M.shared(k, l).length >= 2, l);
  const s0 = M.search('dante', 0); assert.equal(s0.filter((r) => r.score === 5).length, 3); assert.ok(s0[0].source); assert.ok(M.search('dante', 0.05)[1].score < M.search('dante', 0.05)[0].score);
  for (let z = 0; z <= 1.0001; z += 0.05) { for (const k of ['barge', 'pearls', 'dante']) { const r = M.search(k, z); assert.equal(r.length, 5); assert.ok(r[0].source); } const x = M.search('dante', z, 'inf'); assert.equal(x.length, 5); assert.ok(x.every((r) => !r.source)); assert.match(x[0].line, /^I had not buried/); assert.match(M.search('barge', z)[1].line, /rustic chair/); }
  assert.ok(M.shared('barge', FOUND.barge[1][1]).includes('chair') && !M.shared('barge', FOUND.barge[0][1]).includes('chair')); near(M.rarity('undone'), Math.log10(79252 / 24), 1e-12);
});
test('1.5: the rare word against the common ones, as the idea says', () => {
  for (const w of ['i', 'had', 'so']) assert.ok(LINES_WITH[w] > 1000); const [u, h, s, i] = ['undone', 'had', 'so', 'i'].map(M.rarity); assert.ok(u > h + s && u < h + s + i); assert.equal(u.toFixed(1), '3.5'); assert.equal((h + s).toFixed(1), '3.3'); assert.match(text('1.5'), /counts 3\.5, “had” and “so” together 3\.3/);
});
test('1.8: kappa stays above −1/(n − 1), so the chart holds every class', () => {
  let low = 1; for (const n of [3, 4, 5, 30]) for (let k = 1; k <= 300; k++) { const c = M.classOf(Lib.rng(k), { n, poems: 4, s: 0, p: M.mood(0.46) }); if (c.kappa === null) continue; low = Math.min(low, c.kappa); assert.ok(c.kappa >= -1 / (n - 1) - 1e-9); } assert.ok(low < -0.3);
});
test('1.7: one colour for one thing', () => {
  const r = run(V.questionsViz); for (const m of ['one', 'all', 'voice']) { r.ctl.show.value = m; r.look(); const c = r.legend().map((q) => (q[0] === 'accent' ? 'blue' : q[0])); assert.equal(new Set(c).size, c.length, m); }
});
test('1.6: weight, positions, and the poem in its years', () => {
  assert.equal(M.weightOf([[6, 0], [3, 0]]).w, 0); near(M.weightOf([[6, 6], [3, 3], null]).w, 1, 1e-12); assert.equal(M.weightOf([[0, 0]]).w, null); near(M.weightOf([[2, 4], [1, 0]]).w, 8 / 5, 1e-12);
  const n = (y) => M.poemIn(y).filter((r) => r[0]).length; assert.equal(n(1807), 18); assert.equal(n(1815), 24); assert.equal(M.poemIn(1815).filter((r) => r[1] === 'v').length, 4); assert.equal(M.poemIn(1836).filter((r) => r[1] === 'v').length, 5); assert.equal(M.poemIn(1840).filter((r) => r[1] === 'v').length, 4); assert.ok(M.poemIn(1845).every((r) => !/undefined/.test(r[0])));
});
test('1.7: lines, speakers and the line all four need', () => {
  assert.equal(M.LINES.length, 64); assert.deepEqual([M.LINES[0].n, M.LINES.at(-1).n], [308, 371]); assert.ok(M.LINES.every((l, i) => l.n === 308 + i));
  const at = (t) => TEMPEST.find((r) => r[2].startsWith(t))[0]; assert.equal(at('But, as'), 310); assert.equal(at('Water with'), 334); assert.equal(at('Abhorred'), 351); assert.equal(at('Hag-seed'), 365); assert.equal(at('Than bees'), 330);
  const four = (f) => M.LINES.filter((l) => M.LAMP_KEYS.every((k) => M.ruled(k, l, f))).map((l) => l.n); assert.deepEqual(four(true), [351]); assert.deepEqual(four(false), []);
  const a = M.shares(true), b = M.shares(false); assert.equal(a.Mir - b.Mir, 94); assert.equal(b.Pros - a.Pros, 94); assert.equal(M.sum(Object.values(a)), M.sum(Object.values(b)));
  assert.equal(M.SCENE.folio.Mir - M.SCENE.moved.Mir, 96); near(100 * 628 / 4110, 15.3, 0.05); near(100 * 532 / 4110, 12.9, 0.05); assert.ok(M.ruled('own', M.LINES.find((l) => l.n === 356), true)); assert.ok(M.ruled('work', M.LINES.find((l) => l.n === 327), true));
});
test('1.8: Richards, kappa and the law', () => {
  assert.ok(RICHARDS.every((r) => r[2] + r[3] + r[4] === 100)); const k = M.kappaRows(M.SHARES); near(k.po, 0.438, 5e-4); near(k.pe, 0.384, 5e-4); near(k.kappa, 0.0875, 1e-4); near(M.kappaRows(M.SHARES.slice(0, 12)).kappa, 0.0445, 1e-4);
  for (let i = 0; i < 12; i++) { const x = M.kappaRows(M.SHARES.filter((_, j) => j !== i)).kappa; assert.ok(x >= 0.083 && x <= 0.0935, x); }
  for (const s of [0, 0.4, 0.8]) for (const u of [0.46, 0.92]) { const r = Lib.rng(5), p = M.mood(u), c = M.classOf(r, { n: 60, poems: 6000, s, p }); near(c.kappa, s * s, 0.035, `s ${s} u ${u}`); near(c.po, M.expectedAgreement(s, p), 0.02); }
  near(M.agree(M.mood(0.92)), 0.85, 0.005); assert.equal(M.fleiss([[3, 0, 0], [3, 0, 0]], 3).kappa, null); assert.equal(M.fleiss([[3, 0, 0], [0, 3, 0]], 3).kappa, 1);
  for (const [m, sd] of [[70, 15], [76, 12]]) { const [a, b] = M.betaOf(m, sd); near(100 * a / (a + b), m, 1e-9); near(100 * Math.sqrt(a * b / ((a + b) ** 2 * (a + b + 1))), sd, 1e-9); }
  assert.deepEqual(VERSES.map((q) => q[0]), ['II', 'III', 'VI', 'XIII']); assert.match(text('1.8'), /0\.087/); assert.match(text('1.8'), /85%/);
});
test('views: every option with every slider end, wide and narrow', () => {
  for (const [viz, W, total] of [V.allusionViz, V.intentionViz, V.questionsViz, V.namelessViz].flatMap((f) => [[f, 520, 1100], [f, 380, 780], [f, 288, 290]])) {
    const r = run(viz, W, total); for (const m of r.ctl.show.options) { r.ctl.show.value = m; r.look(); const picks = Object.values(r.ctl).filter((c) => c.options && c !== r.ctl.show && r.on(c)), slides = Object.values(r.ctl).filter((c) => 'a' in c);
      const go = (i) => { if (i < picks.length) { for (const x of picks[i].options) { picks[i].drag(x); go(i + 1); } return; } r.look(); const live = slides.filter(r.on); for (let k = 0; k < 2 ** live.length; k++) { live.forEach((s, j) => s.drag((k >> j) & 1 ? s.b : s.a)); r.look(); } }; go(0); }
    assert.deepEqual([...new Set(r.seen)].slice(0, 6), [], viz.name);
  }
});
test('captions, step by step without reset', () => {
  const a = run(V.allusionViz); assert.match(a.look(), /3 pages tie/); a.ctl['weight of rare words'].drag(40); assert.match(a.look(), /First place/); a.ctl['show the source'].drag(true); assert.match(a.look(), /source is first/); a.ctl['Dante in English is on the shelf'].drag(false); assert.match(a.look(), /not here/); a.ctl['line of The Waste Land'].drag('barge'); a.ctl.page.drag(2); assert.match(a.look(), /chair/);
  a.ctl.show.value = 'door'; a.ctl['source open'].drag(false); a.look(); a.ctl['source open'].drag(true); for (const k of ['dante', 'barge', 'pearls', 'thunder']) { a.ctl.line.drag(k); a.look(); if (k === 'pearls') a.press('it adds nothing'); else a.ctl['the source'].drag(2); } assert.match(a.look(), /2 steps higher/); const s = a.shares['what the source adds']; assert.deepEqual(s.get(), [2, 2, 0, 2]); assert.ok(s.validate(s.get()) && !s.validate([9]));
  const b = run(V.intentionViz); for (let y = 1802; y <= 1845; y++) { b.ctl.year.drag(y); b.look(); } b.ctl.show.value = 'rule'; assert.match(b.look(), /does not fit all.*journal/); for (const w of ['text', 'poet', 'loose']) { b.ctl['whose answers'].drag(w); b.look(); }
  b.ctl['whose answers'].drag('mine'); assert.match(b.look(), /Set the two/); for (const i of [2, 1, 4, 3, 6, 5]) { b.ctl.drawer.drag(i); b.ctl['it shows what the poet meant by “lonely”'].drag(i); b.ctl['my reading of “lonely” moved'].drag(i); b.look(); } assert.match(b.look(), /1\.00\*\*.*\n.*2, 1, 4, 3, 6, 5/); const t = b.shares['answers to the drawers'], g = t.get(); assert.ok(t.validate(g)); b.press('second round, keep the first as rings'); b.look(); for (let i = 0; i < 100; i++) b.press('second round, keep the first as rings'); b.press('0 and 0: nothing new'); b.look(); assert.ok(t.validate(t.get())); t.set(g); assert.match(b.look(), /1\.00/); b.press('clear all my answers'); b.look();
  const c = run(V.questionsViz); c.ctl.question.drag('own'); c.ctl.line.drag(356); assert.match(c.look(), /: marked; it has “own”/); c.press('mark or unmark this line'); assert.match(c.look(), /not marked/); c.ctl.show.value = 'all'; c.ctl.line.drag(351); assert.match(c.look(), /need line 351/); c.ctl.text.drag('1863'); assert.match(c.look(), /No line is needed/); c.ctl.show.value = 'voice'; assert.match(c.look(), /Prospero\*\* says it.*Miranda has 11 /); c.ctl.text.drag('1623'); assert.match(c.look(), /Miranda has 105/);
  const d = run(V.namelessViz); for (let i = 1; i <= 4; i++) { d.ctl.poem.drag(i); d.press(i % 2 ? 'I am for it' : 'I am against it'); d.look(); } d.ctl['show names and the verdicts of the 1920s'].drag(true); assert.match(d.look(), /0\.087/); d.ctl['leave out poem'].drag(13); assert.match(d.look(), /0\.045/);
  d.ctl.show.value = 'class'; d.ctl['shared taste'].drag(0); d.ctl['how many dislike'].drag(92); assert.match(d.look(), /High agreement/); d.ctl['how many dislike'].drag(46); d.ctl['shared taste'].drag(80); d.look(); d.ctl.readers.drag(3); for (let i = 0; i < 100; i++) { d.press('another class'); d.look(); } d.ctl.show.value = 'name'; d.look(); d.ctl['show what they gave'].drag(true); d.look(); d.ctl['readers in each group'].drag(140); const z = d.look(); assert.match(z, /140 readers/); assert.match(z, /fails to lead in 0\.\d+%|leads in all/); for (let i = 0; i < 40; i++) { const gap = Number(d.look().match(/is ([\d.]+) points ahead/)?.[1]); assert.ok(gap > 0.2 && gap < 13, gap); d.press('ask other readers'); }
});
test('no straight quotes and no dollar slips in the text', () => { for (const i of part.items) for (const k of ['statement', 'idea', 'caption', 'scope']) { const t = i[k].replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g, ''); assert.ok(!/['"$]/.test(t), `${i.num} ${k}`); } });

test('1.8: with 92% against, the lower edge of kappa stays low until shared taste is almost 1', () => {
  const r = Lib.rng(77), p = M.mood(0.92), low = (s) => { const k = []; for (let j = 0; j < 90; j++) { const c = M.classOf(r, { n: 30, poems: 13, s, p }); if (c.kappa !== null) k.push(c.kappa); } return k.sort((a, b) => a - b)[Math.floor(k.length * 0.05)]; };
  assert.ok(low(0.9) < 0.1); assert.ok(low(0.99) < 0.2); assert.equal(low(1), 1);
});
