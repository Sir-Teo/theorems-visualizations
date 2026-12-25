// LIT 1.11–1.13: riddles and withheld names, sorted evidence, counted voices.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import * as M from '../content/lit/ch01d.model.shared.js'; import * as D from '../content/lit/ch01d.data.shared.js'; import * as V from '../content/lit/ch01d.viz.js'; import part from '../content/lit/ch01-d.js'; import syllabus from '../content/lit/syllabus.js';
const item = (n) => part.items.find((q) => q.num === n), text = (n) => { const i = item(n); return [i.statement, i.idea, i.caption, i.scope].join('\n'); };

/** Runs a view without a browser. */
function run(viz, W = 300) {
  const ctl = {}, share = {}, shown = []; let draw, read, legend; const noop = () => {}, ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 7 }) : noop), set: () => true });
  const add = (label, value, o = {}, extra = {}) => { while (ctl[label]) label += ' (2)'; return (ctl[label] = { value, o, el: {}, set(x, so) { this.value = x; if (so?.fire) o?.onChange?.(x); }, ...extra }); };
  const stage = (o) => { const s = { o, W, H: o.height, rt: { stagesEl: { clientWidth: W > 400 ? 2 * W : W } }, el: { style: {} }, ctx, X: (x) => x * W, Y: (y) => y, fn: (f) => { for (const x of [o.x[0], o.x[1]]) assert.ok(f(x) >= o.y[0] && f(x) <= o.y[1], `${f(x)}`); }, dot: (x, y) => assert.ok(x >= o.x[0] && x <= o.x[1] && y >= o.y[0] && y <= o.y[1], `${o.title} ${x} ${y}`), textPx: (t, x, y) => { shown.push(t); assert.ok(Number.isFinite(x) && Number.isFinite(y) && !/undefined|NaN|null/.test(t), `${t} ${x} ${y}`); } }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, x) => { t[k] = x; return true; } }); };
  viz({ stage, slider: (l, a, b, x, o) => add(l, x, o, { a, b }), toggle: (l, x, o) => add(l, x, o, { options: [true, false] }), select: (l, opts, x, o) => add(l, x, o, { options: opts.map((q) => q.value) }), button: (l, f) => (ctl[l] = { click: f, hidden: false }), shareState: (k, o) => { share[k] = o; }, legend: (r) => { legend = r; }, color: () => '#000', invalidate: noop, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const look = () => { shown.length = 0; draw(); const t = read(); assert.ok(t && !/undefined|NaN|null|\[object|['"]/.test(t), t); assert.equal(new Set(legend.map((q) => q[0])).size, legend.length, JSON.stringify(legend)); assert.ok(t.length <= 315, `${t.length}: ${t}`); return t; };
  return { ctl, share, shown, legend: () => legend, look, press: (l) => { ctl[l].click(); return look(); }, set: (s = {}) => { for (const k in s) { assert.ok(ctl[k], k); ctl[k].value = s[k]; ctl[k].o?.onChange?.(s[k]); } return look(); } };
}

test('frozen fields, typography, length', () => {
  assert.deepEqual(part.items.map((q) => q.num), ['1.11', '1.12', '1.13']);
  for (const q of part.items) {
    const p = syllabus.chapters[0].items.find((x) => x.num === q.num); for (const k of ['num', 'kind', 'name', 'paper']) assert.deepEqual(q[k], p[k]); assert.deepEqual(q.introduces ?? [], p.introduces ?? []); for (const d of p.deps ?? []) assert.ok(q.deps.includes(d));
    assert.ok(!/['"]/.test(text(q.num)), q.num); const n = q.statement.split(/\s+/).length; assert.ok(n >= 60 && n <= 140, `${q.num}: ${n}`);
  }
  assert.ok(!/#[0-9a-f]{6}/i.test(readFileSync(new URL('../content/lit/ch01d.viz.js', import.meta.url), 'utf8')));
});

test('1.11: every riddle can be solved, none by its first line, and no line excludes its own answer', () => {
  D.RIDDLES.forEach((r, k) => { for (const l of r.lines) { assert.ok(l.fits.includes(r.is)); assert.ok(l.fits.every((a) => a in D.ACTIONS)); assert.ok(!l.text.toLowerCase().includes(D.ACTIONS[r.is])); } assert.equal(M.riddle(k).left.length, 12); assert.ok(M.riddle(k, { seen: 1 }).left.length >= 2); assert.deepEqual(M.riddle(k, { seen: 3, purpose: true, custom: true }).left, [r.is]); assert.deepEqual(M.riddle(k, { name: true }).left, [r.is]); });
  assert.equal(M.riddle(0, { seen: 1 }).left.length, 4); assert.ok(M.isMarks(D.PIECES.map((p) => p.marks))); assert.equal(D.PIECES.filter((p) => !p.marks).length, 2); assert.equal(D.PIECES.length, 7);
  for (const p of D.PIECES) if (p.plain) assert.ok(M.wordsIn(p.plain) < M.wordsIn(p.text));
});

test('1.11: a purpose or a custom does decide something, and the lines about shaking hands agree', () => {
  const only = (o) => D.RIDDLES.filter((_, k) => M.riddle(k, { seen: 1, ...o }).left.length === 1).length; assert.equal(only({ purpose: true }), 5); assert.equal(only({ custom: true }), 5); D.RIDDLES.forEach((_, k) => { const n = M.riddle(k, { seen: 1 }).left.length; assert.ok(M.riddle(k, { seen: 1, purpose: true }).left.length < n); assert.ok(M.riddle(k, { seen: 3 }).left.length < n || k === 5 || n === 1); });
  assert.ok(!D.RIDDLES.some((r) => r.lines.some((l) => /^Nothing is held/.test(l.text))));
});

test('1.11: surprise follows the chances', () => {
  for (const [h, p] of [[0, 0], [30, 2], [30, 90], [100, 0]]) { const s = M.surprise(h, p); assert.ok(Math.abs(s.high.chance + s.plain.chance - 1) < 1e-12); assert.ok(Math.abs(2 ** -s.plain.bits - s.plain.chance) < 1e-12); }
  assert.ok(M.surprise(30, 2).plain.bits > 3); assert.ok(M.surprise(30, 90).plain.bits < 0.5); assert.equal(M.surprise(30, 30).plain.bits, 1);
});

test('1.12: claims fall with their evidence', () => {
  const up = (admit, step = true) => M.standing(M.OURS, admit, step).filter((c) => c.stands).map((c) => c.id), all = M.PLACES; assert.equal(up(all).length, 6);
  assert.ok(!up(['int', 'mid', 'none']).some((c) => c === 'walk' || c === 'mary')); assert.ok(!up(all, false).includes('good')); assert.deepEqual(up(['int']), ['law', 'bitter', 'dance']); assert.deepEqual(up([]), []); assert.deepEqual(up(['ext']), ['walk', 'mary', 'good']);
  assert.equal(M.OURS.filter((x) => x === 'none').length, 3); assert.equal(D.CARDS.length, 12); for (const c of D.CLAIMS) for (const l of c.legs) assert.ok(D.CARDS.some((q) => q.id === l));
  assert.equal(D.DONNE.filter((x) => x.ours !== 'orbit').length, 4); assert.equal(D.DONNE.filter((x) => x.ours !== 'quake').length, 1);
});

test('1.13: numbers of the text follow from the count', () => {
  const R = M.voices(); assert.equal(R.words, 4260); assert.equal(R.by.africa.words, 14); assert.equal(R.words + D.CROWD, 4354); assert.equal(R.by.out.named + R.by.home.named, 1); assert.equal(M.voices('small').by.africa.voices, 2); assert.equal(M.voices('plain').rows.some((x) => x.named), false);
  assert.equal(D.UNQUOTED.length, 10); assert.equal(D.PEOPLE.filter((p) => p.group === 'africa').length, 4); assert.equal(D.PEOPLE.filter((p) => p.ours[2] === 2).length, 3); assert.ok(/4,260 words/.test(text('1.13')) && /1,303/.test(text('1.13')));
  for (const l of D.LINES) { assert.equal(l.cuts.length, 3); assert.ok(l.a >= 0 && l.a <= 2 && l.c >= 0 && l.c <= 2); }
});

const MODES = { deviceViz: ['riddle', 'theatre', 'habit'], evidenceViz: ['sort', 'fall', 'donne'], imageViz: ['count', 'code', 'frame'] };
test('every view speaks sense at random settings, in both widths, and its state can be shared', () => {
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const [name, modes] of Object.entries(MODES)) for (const W of [285, 560]) {
    const p = run(V[name], W); p.look(); for (const m of modes) for (let k = 0; k < 250; k++) { const s = { show: m }; for (const [l, c] of Object.entries(p.ctl)) { if (l === 'show') continue; if (c.click) { if (rnd() < 0.04) c.click(); } else if (rnd() < 0.4) s[l] = c.options ? c.options[Math.floor(rnd() * c.options.length)] : [c.a, c.b, Math.round(c.a + rnd() * (c.b - c.a))][Math.floor(rnd() * 3)]; } p.set(s); }
    for (const o of Object.values(p.share)) { const d = JSON.parse(JSON.stringify(o.get())); assert.ok(o.validate(d)); assert.ok(!o.validate(['x'])); o.set(d); assert.deepEqual(o.get(), d); }
  }
});

test('caption steps, in order', () => {
  let p = run(V.deviceViz); assert.match(p.set({ 'things seen': 1 }), /4 of 12/); assert.match(p.set({ 'say what it is for': true }), /One action fits.*gave it away/); assert.match(p.set({ 'say what it is for': false, 'say when and how people do it': true }), /2 of 12/); assert.match(p.set({ 'say when and how people do it': false, 'things seen': 3 }), /2 of 12/); assert.match(p.set({ riddle: 2 }), /One action fits.*had to look at it/); p.set({ riddle: 1 }); assert.match(p.set({ 'call it by its name': true }), /dusting/);
  assert.match(p.set({ show: 'theatre' }), /You mark nothing/); assert.ok(!p.legend().some((q) => q[1] === 'your marks')); assert.match(p.set({ passage: 4, 'compare with our marks': true }), /You mark nothing.*\n.*So do we/); assert.match(p.set({ show: 'habit' }), /plain style is the strange one/); assert.match(p.set({ 'poems in the plain style read before': 31 }), /high style is the strange one now/); assert.match(p.set({ 'poems in the plain style read before': 30 }), /Neither/);
  p = run(V.evidenceViz); assert.match(p.look(), /^0 of 12 pieces placed/); assert.match(p.set({ evidence: 5, 'defend its place by a phrase': 'int' }), /no phrase fits it well/); assert.match(p.press('place all as we do'), /12 of 12 placed, all as we do/); assert.match(p.set({ show: 'fall' }), /6 of 6/); assert.match(p.set({ 'admit: external, private': false }), /3 of 3 on the poem, 0 of 2 on its making/); for (const k of ['internal, public', 'in between', 'fits no phrase well']) p.set({ [`admit: ${k}`]: false }); assert.match(p.look(), /0 of 6/); for (const k of ['internal, public', 'external, private', 'in between', 'fits no phrase well']) p.set({ [`admit: ${k}`]: true }); assert.match(p.look(), /6 of 6/); assert.match(p.set({ 'accept “as meant, so good”': false }), /5 of 6[^]*falls although its evidence is in/); p.set({ show: 'donne' }); assert.match(p.press('decide all as we read the essay'), /earthquake: \*\*4\*\*.*sun: \*\*1\*\*/);
  p = run(V.imageViz); assert.match(p.look(), /14 of 4,260/); assert.match(p.set({ compare: 'small' }), /7 words on average, a European one 10\.7/); assert.match(p.set({ show: 'code' }), /No answer given yet/); assert.match(p.set({ 'words quoted?': '0' }), /1 of 24 answers given\. By your answers/); assert.match(p.press('answer all as we do'), /1 of 4 quoted, 0 named, 0 with an inner life \(3 can be read both ways\)/); assert.match(p.set({ show: 'frame' }), /only a defender/); assert.match(p.set({ 'length of the quotation': 2 }), /Both sides/); assert.match(p.set({ 'take it as the view of': 3 }), /the dispute/);
});
