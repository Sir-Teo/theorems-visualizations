import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/craft/ch01c.model.shared.js'; import * as V from '../content/craft/ch01c.viz.js'; import { MET, PICTURES } from '../content/craft/ch01c.data.shared.js'; import chapter from '../content/craft/ch01-c.js'; import syllabus from '../content/craft/syllabus.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), eq = assert.deepEqual, sum = (l) => l.reduce((a, b) => a + b, 0);
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((q) => assert.ok(text[n].includes(q), `${n}: ${q}`));

test('plan: number, kind, name, deps, refs, paper; curly quotes', () => {
  const plan = syllabus.chapters.find((c) => c.n === 1).items; eq(chapter.items.map((i) => i.num), ['1.7', '1.8', '1.9']); eq(Object.keys(chapter).sort(), ['chapter', 'collection', 'items']);
  for (const i of chapter.items) { const p = plan.find((x) => x.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d))); p.refs.forEach((r) => assert.ok(i.refs.includes(r))); eq(i.paper, p.paper); assert.ok(!/['"]/.test(text[i.num]), i.num); const n = i.statement.replace(/\$\$[^]*?\$\$/g, '').split(/\s+/).length; assert.ok(n >= 60 && n <= 130, `${i.num} ${n}`); }
});

test('1.7: the bell, against simple formulas', () => {
  const s = M.section(0, 2), { A, B } = M.BELL, r = (A * A + B * B) / (2 * B), len = 2 * r * Math.asin(A / r); near(s.area, 2 * len * 2, 1e-6); near(s.wide, 2 * 2 * r ** 3 * (Math.asin(A / r) - Math.sin(2 * Math.asin(A / r)) / 2), 1, 'wide'); // arc: integral of r³ sin² = r³(φ − sin2φ/2)
});
test('1.7: joint and ridge', () => {
  assert.equal(M.joint(0, 2, 0.6), 0); near(M.enough(2, 0.6), 5.77, 0.01); near(M.joint(M.enough(3, 0.7), 3, 0.7), 1, 1e-12); let old = 0; for (let h = 0; h <= 10; h += 0.5) { const s = M.section(h, 2); assert.ok(s.wide >= old && s.area >= s.bareArea); old = s.wide; } near(M.section(6, 2).wide / M.section(6, 2).bare, 1.329, 0.002); assert.ok(M.section(10, 2).thin / M.section(10, 2).bareThin < 1.001);
});
test('1.7: oldest finds, formula against draws', () => { for (const [L, m, c] of [[100, 0.5, 4], [-200, 1, 3], [0, 2, 2], [300, 0.2, 8]]) { const S = M.searches(100000, L, m, c, 5); near(S.filter((x) => x[1] < x[0]).length / 1e5, M.wrongFirst(L, m, c), 0.006, `${L}`); } near(M.wrongFirst(0, 2, 2), 0.5, 1e-12); near(M.wrongFirst(100, 0.5, 4), 0.539, 0.001); });
test('1.7: our sorting and the two rules', () => { const n = (r) => V.THINGS.map((x) => V.verdict(x.ours, r)); eq(n('strict'), [null, true, true, true, null, false, false]); eq(n('wide'), [true, true, true, true, true, null, false]); V.THINGS.forEach((x) => assert.ok(PICTURES[x.id])); for (const r of ['strict', 'wide']) for (const a of '-yun') for (const b of '-lun') assert.equal(V.verdict([a, b], r) === undefined, a === '-' || b === '-', `${a}${b} ${r}`); const p = page(V.skeuomorphViz); p.look(); p.put('rule', 'wide'); assert.match(p.put('copies an older made thing?', 'y'), /not sorted yet[^]*0 yes, 0 open, 0 no, 7 waiting/); assert.match(p.put('does the detail still do its old job?', 'u'), /1 yes, 0 open, 0 no, 6 waiting/); });

test('1.8: the counts', () => {
  for (const g of ['dep', 'mat', 'era']) { eq(M.total(MET[g], true), [304, 31, 96, 13, 13, 287]); eq(M.total(MET[g], false), [297, 5, 31, 0, 4, 83]); } const all = M.total(MET.dep, true), non = M.total(MET.dep, false), p = (r, i) => (100 * M.named(r, M.RULES[i])) / sum(r); assert.equal(sum(all), 744); near(p(all, 15), 59.1, 0.05); near(p(all, 0), 38.6, 0.05); near(p(non, 0), 19.8, 0.05); says('1.8', '59.1%', '38.6%', '19.8%', '440', '287', '96 name a firm');
  // checked against the counts of the fact file: records in each department
  eq(['dp', 'ph', 'as', 'gr', 'eg', 'co', 'am', 'is', 'mo', 'ro'].map((k) => sum(M.row(MET.dep[k], true))), [261, 63, 56, 52, 51, 44, 26, 23, 20, 19]); assert.equal(MET.dep.ro[0][5], 0); const [l, u] = M.wilson(440, 744); near(l, 0.556, 0.001); near(u, 0.626, 0.001); near(M.wilson(0, 19)[1], 0.168, 0.001);
});
test('1.8: the list', () => { near(M.shown(0.5, 0.5, 0.1), 1 / 6, 1e-12); near(M.truth(0.126, 0.5), 0.224, 0.0005); near(M.truth(0.126, 1 / 7), 0.5, 0.005); for (const f of [0.01, 0.3, 0.99]) for (const r of [0.1, 1, 2]) near(M.truth(M.shown(f, 0.5, 0.5 * r), r), f, 1e-12); });

test('1.9: rods, and who wins when', () => {
  near(1.1 ** 4, 1.46, 0.005); says('1.9', '1.46'); const run = (e, t, g, y, seed) => Object.fromEntries(['plan', 'drawing', 'rim'].map((w) => [w, M.judge(M.weave(w, M.rods(seed, e, t), g, y, seed)[24], 24)]));
  for (let s = 1; s <= 60; s++) { const a = run(0, 0, 0.5, 3, s); near(a.plan.miss, 0, 1e-9); assert.ok(a.drawing.miss > 0 && a.rim.miss > 0); const b = run(0.12, 0, 0.5, 3, s); assert.ok(b.plan.uneven > b.rim.uneven && b.plan.miss > b.drawing.miss, `${s}`); const c = run(0.12, 0.1, 0.5, 3, s); assert.ok(c.rim.uneven < 5 && c.rim.miss > 10 && c.drawing.miss < c.rim.miss, `${s} ${JSON.stringify(c)}`); }
  // no eye error, fixed point: an error of step(1 - k)/g stays
  const L = M.rods(4, 0.1, 0), x = M.weave('drawing', L, 0.5, 0, 4)[24]; x.forEach((y, i) => near(y - 140, (2.5 * (1 - L[i].k)) / 0.5, 0.02));
});
test('1.9: odd and even', () => { for (let n = 3; n <= 40; n++) { const s = (w) => M.locked(M.lay(n, 9, w)).share; assert.equal(s('one'), n % 2 ? 1 : 0); assert.equal(s('two') === 1, n % 2 === 0); if (n > 4) assert.ok(n % 2 ? s('skip') < 0.5 : s('skip') > 0.6 && s('skip') < 1, `${n} ${s('skip')}`); } });

test('1.8: Cleveland, persons only', () => {
  // the 16 names on African records dated before 1950 (department list of 24 December 2026); labels made by scholars are not persons
  const early = ['Ateu Atsa', 'Moshood Olúṣọmọ Bámigbóyè', 'Duga of Mẹkọ', 'Duga of Mẹkọ', 'Duga of Mẹkọ', 'Agbonbiofe Adeshina', 'Sabariko Koné', 'Totokro Master', 'The Baboon Master', 'Kiyova of Luaya Ndambo', 'Onyide Adugbologe', 'Onyide Adugbologe', 'Ibrahim Tita M’bohou', 'Mbitim', 'Mbitim', 'Robert of Babanki']; assert.equal(early.length, 16); assert.equal(early.filter((x) => !/ Master$/.test(x)).length, 14); says('1.8', '14 of 480 records', '30 of 36 later');
});
test('1.8: five records, every choice', () => {
  const p = page(V.makerViz); p.look(); p.put('show', 'case'); V.CASES.forEach((x, i) => { assert.ok(!/\b(left|right)\b/i.test(x.links.join(' '))); p.put('record', String(i)); for (const g of ['0', '1', '2', '3', 'n', 'u']) { const s = p.put('where did the name get lost?', g); fine(s, `${x.short} ${g}`); if (x.at === 'n') { assert.match(s, /^\*\*The record keeps the name/); assert.ok(!/source points/.test(s)); } if (x.at === 'u') assert.match(s, g === 'u' ? /leaves it open/ : g === 'n' ? /name is missing/ : /does not say/); } }); eq(V.CASES.map((x) => x.at), ['u', 'u', 'n', 'n', 1]);
});
test('1.9: the planned size is built in; the thinnest rod swings', () => {
  for (const w of ['plan', 'drawing', 'rim']) M.weave(w, M.rods(1, 0, 0), 0.5, 0, 1)[24].forEach((y) => near(y, 140, 1e-9, w)); says('1.9', 'starts from the same planned push', 'reach the drawn size exactly');
  const L = M.rods(1, 0.2, 0), i = M.thinnest(L); assert.ok(L.every((z) => z.d >= L[i].d)); near(L[i].d, 0.824, 0.001); const turns = (g) => { const o = M.offset(M.weave('drawing', L, g, 3, 1), i); return o.slice(2).filter((y, k) => y * o[k + 1] < 0).length; }; assert.ok(turns(1) >= 10 && turns(1) > 2 * turns(0.5), `${turns(1)} ${turns(0.5)}`);
});

/** A page without a browser: controls, stages that swallow drawing, one draw. */
function page(viz) {
  const ctl = [], states = {}; let draw, read; const add = (label, o) => { const c = { label, el: { hidden: false }, ...o, set(x) { this.value = x; } }; ctl.push(c); return c; };
  const stage = () => { const ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: 6.7 * t.length }) : (...a) => { for (const z of a) assert.ok(typeof z !== 'number' || Number.isFinite(z), `${String(k)} ${a}`); }), set: () => true }), h = { canvas: { style: {} }, el: { style: {} }, width: 300, height: 340, ctx, X: (x) => x, Y: (y) => y }, s = new Proxy(h, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const z of a.flat(3)) assert.ok(typeof z !== 'number' || Number.isFinite(z), `${String(k)} ${a}`); return s; }) }); return s; };
  const v = { stage, slider: (l, min, max, value, o = {}) => add(l, { min, max, value, ...o }), select: (l, opts, value, o = {}) => add(l, { opts: opts.map((x) => (typeof x === 'object' ? x.value : x)), value, ...o }), toggle: (l, value, o = {}) => add(l, { opts: [false, true], value, ...o }), button: (label, fn) => add(label, { fn }), shareState: (k, s) => { states[k] = s; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, legend() {}, color: () => '', invalidate() {} };
  viz(v); return { ctl, states, put(l, x) { const c = ctl.filter((z) => z.label === l && !z.el.hidden)[0]; assert.ok(c, l); if (c.fn) c.fn(); else { c.value = x; c.onChange?.(x); } draw(); return read(); }, look() { draw(); return read(); } };
}
const fine = (s, where) => { assert.ok(s && !/NaN|undefined|null|Infinity|\[object/.test(s), `${where}: ${s}`); const p = s.replace(/\*\*/g, ''); assert.ok(p.length <= 300, `${where}: ${p.length} ${s}`); assert.ok(s.split('\n').length <= 3); };
for (const [name, viz] of [['1.7', V.skeuomorphViz], ['1.8', V.makerViz], ['1.9', V.textilityViz]]) test(`${name}: readouts at random settings`, () => {
  const p = page(viz), r = M.rng(4); fine(p.look(), name);
  for (let k = 0; k < 900; k++) { const open = p.ctl.filter((c) => !c.el.hidden), c = k % 30 === 0 ? p.ctl[0] : open[1 + Math.floor(r() * (open.length - 1))]; if (c.fn) c.fn(); else { c.value = c.opts ? c.opts[k % 30 === 0 ? (k / 30) % c.opts.length : Math.floor(r() * c.opts.length)] : [c.min, c.max, c.int ? Math.round(c.min + r() * (c.max - c.min)) : Number((c.min + r() * (c.max - c.min)).toFixed(1))][Math.floor(r() * 3)]; c.onChange?.(c.value); } fine(p.look(), `${name} ${p.ctl.filter((z) => !z.el.hidden && !z.fn).map((z) => `${z.label}=${z.value}`)}`); for (const q of Object.values(p.states)) { const d = q.get(); assert.ok(q.validate(d)); q.set(d); eq(q.get(), d); } }
});
test('captions, done in order', () => {
  const a = page(V.skeuomorphViz); a.look(); assert.match(a.put('show', 'test'), /88%|100%/); assert.match(a.put('side ridge (mm)', 0), /nothing joins the halves/); assert.match(a.put('show', 'first'), /metal came first, by 100 years[^]*53\.9%/);
  const b = page(V.makerViz); assert.match(b.look(), /287 of 744[^]*38\.6%/); let s; for (const l of ['count “Unknown” and scholars’ labels', 'count firms', 'count other roles', 'count people without dates']) s = b.put(l, true); assert.match(s, /440 of 744[^]*59\.1%/); assert.match(b.put('include prints, drawings, photographs', false), /123 of 420/); assert.match(b.put('show', 'list'), /16\.7%/); assert.match(b.put('women whose name is recorded (%)', 50), /it is the same/);
  const c = page(V.textilityViz); c.look(); assert.match(c.put('rods differ by up to ± (%)', 0), /closest to the drawing: the plan\. Most even: the plan/); c.put('rods differ by up to ± (%)', 12); c.put('all rods against the plan’s rod (%)', 10); assert.match(c.put('the maker works by', 'rim'), /Most even: keeping the rim even/); c.put('show', 'odd'); assert.match(c.put('stakes', 16), /Nothing locks/); assert.match(c.put('weave with', 'skip'), /One place|one place/i); c.put('weave with', 'two'); assert.match(c.put('stakes', 17), /second round repeats/);
});
