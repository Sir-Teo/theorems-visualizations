import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/sport/ch01c.model.shared.js'; import * as V from '../content/sport/ch01c.viz.js'; import { FAMILIES } from '../content/sport/ch01c.data.shared.js'; import chapter from '../content/sport/ch01-c.js'; import syllabus from '../content/sport/syllabus.js';
import * as math from '../assets/js/viz/math.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), eq = assert.deepEqual, sum = (l) => l.reduce((a, b) => a + b, 0);
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((q) => assert.ok(text[n].includes(q), `${n}: ${q}`));

test('plan: number, kind, name, deps, refs, paper', () => { const plan = syllabus.chapters.find((c) => c.n === 1).items; eq(chapter.items.map((i) => i.num), ['1.9', '1.10', '1.11']); for (const i of chapter.items) { const p = plan.find((x) => x.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d))); p.refs.forEach((r) => assert.ok(i.refs.includes(r), r)); if (p.paper) { eq(i.paper, p.paper); eq(i.introduces, p.introduces); } } });
test('typography', () => { for (const i of chapter.items) { const t = [i.statement, i.idea, i.caption, i.scope].join(' ').replace(/\$\$?[^$]*\$\$?/g, ''); assert.ok(!/['"]/.test(t), `${i.num} ${t.match(/.{20}['"].{10}/)}`); const words = i.statement.replace(/\$\$[^$]*\$\$/g, '').split(/\s+/).length; assert.ok(words >= 60 && words <= 150, `${i.num} ${words}`); } });

test('1.9: seven plans against the hand counts of the fact file', () => {
  const got = Object.fromEntries(Object.entries(M.PLANS).map(([k, p]) => { const s = M.study(p); return [k, [s.n, s.edges.length, s.diameter, s.closed, s.jumps.map((j) => `${j.from}-${j.to}`).join()]]; }));
  eq(got, { 1: [5, 4, 4, false, ''], 2: [4, 4, 2, true, ''], 3: [6, 8, 3, false, ''], 4: [8, 8, 4, true, ''], 7: [12, 16, 6, false, '2-3,6-7,10-11'], 8: [7, 7, 5, false, '3-4'], 10: [8, 10, 4, false, '2-3,4-5,6-7'] });
  eq(M.study(M.PLANS[3]).edges.map(String), ['1,2', '1,3', '2,3', '2,4', '3,4', '4,5', '4,6', '5,6']);
  for (const p of Object.values(M.PLANS)) for (const j of M.study(p).jumps) assert.ok(M.corners(p.beds[j.from[0] - 1], p.beds[j.to[0] - 1])); // red lines do cross a corner
  assert.equal(Object.values(M.PLANS).filter((p) => p.rule).length, 5);
});
test('1.9: bending keeps the net until the ends meet', () => {
  for (let t = 0; t <= 100; t++) for (const h of [0.3, 0.6, 1]) assert.equal(M.contacts(M.bent(t / 100, h).beds).length, t === 100 ? 8 : 7, `${t} ${h}`);
  assert.equal(M.diameter(8, M.chain(8, false)), 7); assert.equal(M.diameter(8, M.chain(8, true)), 4); eq(M.walk(M.ORDERS.row, false), [1, 1, 1, 1, 1, 1, 1, 7]); eq(M.walk(M.ORDERS.row, true), Array(8).fill(1)); assert.equal(M.walk(M.ORDERS.up, false)[0], 7); assert.equal(M.walk(M.ORDERS.up, true)[0], 1);
  const coil = [[0, 0], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]].map(([x, y]) => [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]]); assert.equal(M.contacts(coil).length, 10); // a coil whose turns touch is no chain
  for (const o of Object.values(M.ORDERS)) eq([...o].sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
});
test('1.9: captured beds', () => {
  const brute = (r, ring) => { let c = 0; for (let m = 0; m < 256; m++) { const s = m.toString(2).padStart(8, '0'), t = ring ? s + s : s; if (!t.includes('1'.repeat(r + 1))) c++; } return c; };
  for (const r of [1, 2, 3]) for (const ring of [false, true]) assert.equal(M.census(8, r, ring).total, brute(r, ring));
  eq([1, 2, 3].map((r) => M.census(8, r, false).total), [55, 149, 208]); eq([1, 2, 3].map((r) => M.census(8, r, false).most), [4, 6, 6]);
  for (const r of [1, 2, 3]) { const a = []; for (let n = 0; n <= 8; n++) a.push(n <= r ? 2 ** n : sum(a.slice(n - r - 1, n))); eq(a, a.map((_, n) => (n ? M.census(n, r, false).total : 1))); if (r === 1) says('1.9', a.join(', ')); }
  assert.equal(M.run(0b10000001, 8, true), 2); assert.equal(M.run(0b10000001, 8, false), 1); assert.equal(M.run(255, 8, true), 8);
});

const T = (region, reading, game = 'strategy', cut = 2) => M.fourfold(M.levels(M.families(region, reading, game)), cut);
test('1.10: counts of the fact file', () => {
  assert.equal(sum(FAMILIES.map((f) => f[0])), 106); const L = M.levels(M.families('all', 'exchanged')); eq(L.n, [280, 107, 41, 25, 27]); eq(L.yes, [18, 22, 21, 20, 21]); eq(M.levels(M.families('all', 'printed')).yes, [201, 66, 30, 21, 27]);
  eq(T('all', 'exchanged'), [62, 31, 40, 347]); near(M.yule(T('all', 'exchanged')), 0.891, 5e-4); near(M.yule(T('all', 'printed')), 0.401, 5e-4); near(M.yule(T('noN', 'exchanged')), 0.785, 5e-4); near(M.yule(T('A', 'exchanged')), 0.55, 0.005); near(M.yule(T('E', 'exchanged')), 0.76, 0.005); assert.equal(M.yule(T('P', 'exchanged')), 0); eq(T('N', 'exchanged'), [1, 7, 3, 226]);
  const c = T('N', 'printed', 'chance'); eq([c[0] + c[2], sum(c)], [3, 237]); near(M.yule([68, 25, 40, 347]), 0.92, 0.005); assert.equal(Math.max(...M.ATLAS.map((f) => sum(f.map((s) => s.n)))), 59); assert.equal(sum(M.ATLAS.flat().filter((s) => s.code === 1).map((s) => s.n)), 25); // the 26th has no code for levels
  assert.equal(sum(M.ATLAS.flat().filter((s) => s.region === 'U').map((s) => s.n)), 6); assert.equal(sum(M.ATLAS.flat().filter((s) => s.region === 'M').map((s) => s.n)), 3);
});
test('1.10: families, shuffles, doubts', () => {
  const f = M.families('all', 'exchanged'); for (const seed of [7, 8]) { const q = M.onePerFamily(f, 2, 4000, seed).map(M.yule).filter((x) => x !== null).sort((a, b) => a - b); near(q[2000], 0.875, 0.012); near(q[100], 0.75, 0.02); near(q[3900], 0.945, 0.012); }
  const p = M.shuffled(f, 2); near(sum(p), 1, 1e-12); near(sum(p.map((x, i) => i * x)), 52.93, 0.01); const tail = sum(p.slice(62)); assert.ok(tail > 5e-5 && tail < 2e-4);
  { const g = [[[0, true, 3], [3, false, 2], [3, true, 1]], [[0, false, 1], [2, true, 1]]], r = M.rng(4), n = {}; for (let k = 0; k < 60000; k++) { let h = 0; for (const x of g) { const l = [], y = []; for (const [a, b, c] of x) for (let i = 0; i < c; i++) { l.push(a); y.push(b); } for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } h += l.filter((a, i) => a >= 2 && y[i]).length; } n[h] = (n[h] ?? 0) + 1 / 60000; } M.shuffled(g, 2).forEach((x, i) => near(x, n[i] ?? 0, 0.01, `hits ${i}`)); }
  const t = [62, 31, 40, 347]; eq([0.05, 0.1, 0.2, 0.3].map((s) => M.yule(M.doubt('flip', t, s)).toFixed(2)), ['0.84', '0.77', '0.62', '0.43']); near(M.yule(M.doubt('flip', t, 0.5)), 0, 1e-12); for (const k of ['flip', 'missed']) near(sum(M.doubt(k, t, 0.37)), 480, 1e-9);
  const ex = M.uncoded('all', 2, M.levels(f)); assert.equal(sum(ex), 675); near(M.yule(M.doubt('uncoded', t, 0, ex)), 0.70, 0.005); near(M.yule(M.doubt('missed', t, (387 * 62 / 93 - 40) / 347)), 0, 1e-12); near((387 * 62 / 93 - 40) / 347, 0.628, 0.001);
});

test('1.11: scores, flips, winners, arguments', () => {
  const s = (m) => M.style(m).sum; near(M.far(130), 78, 1e-9); near(M.far(126), 70.8, 1e-9); assert.equal(s([17, 17, 17, 17, 20]), 51); assert.equal(s([17, 17, 17, 20, 20]), 54); near(M.flip({ D: M.far(130), S: 51 }, { D: M.far(126), S: 58.5 }), 0.96, 1e-6); assert.equal(M.flip({ D: 70, S: 55 }, { D: 60, S: 50 }), null); near(M.total(M.far(126), 58.5, 1), 129.3, 1e-9);
  for (let seed = 1; seed <= 60; seed++) for (const tie of [-1, -0.4, 0, 0.6, 1]) { const j = M.field(seed, tie), won = M.winners(j); assert.ok(j.every((x) => x.marks.every((m) => m <= 20 && m >= 13) && x.d >= 104 && x.d <= 138)); assert.ok(won.length >= 1 && won.length <= 10);
    for (const w of [0.011, 0.5, 1, 2.3, 7, 60, 4000]) { const r = M.ranks(j, w), seg = won.find((z) => w > z.from && w < z.to); if (seg) assert.equal(r[seg.i], 1, `${seed} ${tie} ${w}`); } }
  const v = (...l) => M.weigh(l).verdict; assert.equal(v(), 'open'); eq([v('james'), v('james', 'best'), v('james', 'best', 'kupfer'), v('james', 'best', 'kupfer', 'vivas'), v('james', 'best', 'kupfer', 'vivas', 'mumford'), v('james', 'best', 'kupfer', 'vivas', 'mumford', 'abstract')], ['stands', 'open', 'stands', 'falls', 'stands', 'falls']);
});

/** A page without a browser: controls, stages that swallow drawing, one draw. */
function page(viz) {
  const ctl = [], states = {}; let draw, read, leg; const add = (label, o) => { const c = { label, el: { hidden: false }, ...o, set(x) { this.value = x; } }; ctl.push(c); return c; };
  const stage = () => { const h = { handles: [], canvas: { style: {}, addEventListener() {} }, el: { style: {} }, width: 300, height: 300, X: (x) => 3 * x, Y: (y) => 300 - 3 * y, inv: (a, b) => [a / 3, (300 - b) / 3] }, s = new Proxy(h, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const z of a.flat(3)) assert.ok(typeof z !== 'number' || Number.isFinite(z), `${String(k)} ${a}`); return s; }) }); return s; };
  const v = { M: math, stage, slider: (l, min, max, value, o = {}) => add(l, { min, max, value, ...o }), select: (l, opts, value, o = {}) => add(l, { opts: opts.map((x) => x.value ?? x), value, ...o }), toggle: (l, value, o = {}) => add(l, { opts: [false, true], value, ...o }), button: (label, fn) => add(label, { fn }), shareState: (k, s) => { states[k] = s; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, legend: (r) => { leg = r; }, invalidate() {} };
  viz(v); return { ctl, states, legend: () => leg, put(l, x) { const c = ctl.find((z) => z.label === l && !z.el.hidden); assert.ok(c, l); if (c.fn) c.fn(); else { c.value = x; c.onChange?.(x); } draw(); return read(); }, look() { draw(); return read(); } };
}
const plain = (s) => s.replace(/\*\*/g, ''), fine = (s, where) => { assert.ok(s && !/NaN|undefined|null|Infinity|\[object|\b1 (beds|sides|societies)\b/.test(s), `${where}: ${s}`); assert.ok(plain(s).length <= 330, `${where}: ${plain(s).length} ${s}`); assert.ok(s.split('\n').length <= 3); };
for (const [name, viz] of [['1.9', V.hopscotchViz], ['1.10', V.atlasViz], ['1.11', V.artViz]]) test(`${name}: readouts at random settings`, () => {
  const p = page(viz), r = M.rng(4); fine(p.look(), name);
  for (let k = 0; k < 600; k++) { const open = p.ctl.filter((c) => !c.el.hidden), c = k % 40 === 0 ? p.ctl[0] : open[1 + Math.floor(r() * (open.length - 1))]; if (c.fn) c.fn(); else { c.value = c.opts ? c.opts[k % 40 === 0 ? (k / 40) % c.opts.length : Math.floor(r() * c.opts.length)] : [c.min, c.max, c.int ? Math.round(c.min + r() * (c.max - c.min)) : Number((c.min + r() * (c.max - c.min)).toFixed(1))][Math.floor(r() * 3)]; c.onChange?.(c.value); } fine(p.look(), `${name} ${p.ctl.filter((z) => !z.el.hidden && !z.fn).map((z) => `${z.label}=${z.value}`)}`); for (const q of Object.values(p.states)) assert.ok(q.validate(q.get())); }
});
test('reasons, answers, legends and exact weights (1.10, 1.11)', () => {
  const c = page(V.artViz), names = () => c.legend().filter(Boolean).map((r) => r[1]); c.look(); c.put('jump A (m)', 130); c.put('marks for A, each judge', 16); assert.match(c.put('weight of the marks, w', 0.69), /Jump B leads by 0\.04[^]*level at w ≈ 0\.686:/);
  c.put('show', 'case'); c.put('James 1963: it is made to be beautiful', true); assert.ok(names().includes('gives a reason') && !names().includes('speaks against')); c.put('accept none'); assert.match(c.put('Vivas 1959: no watching without the contest', true), /“Vivas” is not answered/); assert.ok(!names().includes('gives a reason') && names().includes('speaks against'));
  assert.match(c.put('accept all'), /“Vivas” stands, because the answer to it \(Mumford\) has itself been answered/); assert.match(c.put('Krein 2008: sport has outside meanings too', false), /“Best 1978” is not answered, and the objection “Vivas” stands, because/);
  const b = page(V.atlasViz); b.look(); assert.ok(b.legend().filter(Boolean).some((r) => /gap between/.test(r[1]))); b.put('show', 'doubt'); b.put('doubt', 'missed'); b.put('societies', 'S'); for (const s of [0, 50, 100]) { const r = b.put('share (%)', s); assert.doesNotMatch(r, /gone at/); assert.match(r, /the one society with 2 levels or more has strategy games/); }
});
test('1.11: every number stands clear of the dots and of the other numbers', () => {
  let bad = 0; for (const [wd, ht] of [[215, 250], [480, 270]]) for (let seed = 1; seed <= 100; seed++) for (const tie of [-1, 0, 1]) { const j = M.field(seed, tie), D = j.map((z) => z.D), S = j.map((z) => z.S), l = Math.min(...D) - 5, r = Math.max(...D) + 6, b = Math.min(...S) - 1.5, t = Math.max(...S) + 1.5, at = j.map((z) => [((z.D - l) / (r - l)) * wd, ((t - z.S) / (t - b)) * ht]), p = M.spots(at, [0, 0, wd, ht]); if (p.some((q, i) => at.some((d) => Math.hypot(q[0] - d[0], q[1] - d[1]) < 11) || p.some((o, k) => k < i && Math.hypot(q[0] - o[0], q[1] - o[1]) < 14))) bad++; }
  assert.equal(bad, 0);
});
test('the captions, step by step', () => {
  const a = page(V.hopscotchViz); assert.match(a.look(), /one foot in 2, one in 3/); a.put('show', 'bend'); assert.match(a.put('bend (% of a full circle)', 99), /7 shared sides/); assert.match(a.put('bend (% of a full circle)', 100), /8 shared sides[^]*nobody has to turn/); a.put('bend (% of a full circle)', 99); assert.match(a.put('numbers', 'up'), /Longest step of the count: 7 sides \(1 to 2\)/); a.put('show', 'own'); assert.match(a.put('every other bed'), /The way is open/); for (let i = 0; i < 9; i++) assert.match(a.put('next pair of neighbours'), /The way is closed/); assert.match(a.put('owned beds a hop can clear', 2), /The way is open/);
  const b = page(V.atlasViz); assert.match(b.look(), /62 of 93 \(67%\)[^]*40 of 387 \(10%\)\. Q = 0\.89/); b.put('games', 'chance'); b.put('societies', 'N'); assert.match(b.put('labels of codes 4 and 5', 'printed'), /only 3 of 237/); b.put('games', 'strategy'); b.put('labels of codes 4 and 5', 'exchanged'); b.put('societies', 'all'); assert.match(b.put('show', 'kin'), /52\.9 expected, 62 seen; chance of 62 or more: 0\.009%/); b.put('show', 'doubt'); assert.match(b.put('share (%)', 50), /Expected Q = 0\.00/); assert.match(b.put('doubt', 'missed'), /gone at 63%/); b.put('doubt', 'uncoded'); assert.match(b.put('share (%)', 0), /675 societies[^]*Q = 0\.70/); assert.match(b.put('share (%)', 43), /Q = 0\.44/); assert.match(b.put('share (%)', 100), /Q = 0\.70/);
  const c = page(V.artViz); assert.match(c.look(), /A 129\.00, B 129\.30\. \*\*Jump B leads by 0\.30/); assert.match(c.put('weight of the marks, w', 0.96), /Level\./); assert.match(c.put('weight of the marks, w', 0.9), /Jump A leads/); c.put('weight of the marks, w', 1); assert.match(c.put('judges who give A a 20', 1), /B leads by 0\.30[^]*struck out/); assert.match(c.put('judges who give A a 20', 2), /A leads by 2\.70/);
});
