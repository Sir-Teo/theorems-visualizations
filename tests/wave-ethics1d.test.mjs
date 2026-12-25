import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/ethics/ch01d.model.shared.js';
import part from '../content/ethics/ch01-d.js';
import syllabus from '../content/ethics/syllabus.js';

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);
const base = { start: 0.01, s: 0.05, B: 3, r: 0.5, n: 10, pay: 0, fall: 0.1, detour: 0.02 };
const step = (p, a, b) => (p * a) / (p * a + (1 - p) * b);

/** Runs a view without a browser: every drawing call is accepted, controls keep their values. */
function run(viz) {
  const ctl = [], shared = {}; let draw, read, marks = [], legend = [];
  const make = (kind, label, value, extra = {}) => { const c = { kind, label, value, el: {}, set(x) { c.value = x; }, ...extra }; ctl.push(c); return c; };
  const stage = (o) => new Proxy({ el: { style: {} }, handles: [], canvas: { style: {}, addEventListener() {} }, width: 300, X: (x) => 300 * x, Y: (y) => 300 * (1 - y), ctx: { save() {}, restore() {}, measureText: (t) => ({ width: 6.4 * t.length }) } }, { get(t, k) { return k in t ? t[k] : (...a) => { for (const x of a.flat(3)) if (typeof x === 'number') assert.ok(Number.isFinite(x), `${o.title}: ${String(k)} got ${x}`); marks.push([o, k, a]); }; } });
  const v = { stage, select: (l, opts, x) => make('select', l, x, { opts: opts.map((q) => q.value ?? q) }), slider: (l, min, max, x) => make('slider', l, x, { min, max }), toggle: (l, x) => make('toggle', l, x), button: (l, press) => make('button', l, null, { press }), shareState: (k, o) => { shared[k] = o; }, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } };
  viz(v);
  const go = () => { marks = []; draw(); const text = read(); assert.ok(text.length > 20 && !/NaN|undefined|null|Infinity/.test(text), text); return text; };
  const find = (label) => { const c = ctl.find((x) => x.label.startsWith(label)); assert.ok(c, label); return c; };
  return { ctl, shared, go, find, set: (label, x) => { find(label).set(x); }, press: (label) => find(label).press(), marks: () => marks, legend: () => legend };
}
const [evo, eq] = part.items;

test('frozen fields follow the plan', () => {
  const ch = JSON.stringify(syllabus.chapters[0]), all = []; const walk = (o) => { if (o && typeof o === 'object') { if (o.num && o.name) all.push(o); Object.values(o).forEach(walk); } }; walk(JSON.parse(ch));
  for (const it of part.items) { const plan = all.find((x) => x.num === it.num); assert.equal(it.name, plan.name); assert.equal(it.kind, plan.kind); for (const d of plan.deps) assert.ok(it.deps.includes(d)); }
  for (const it of part.items) for (const k of ['statement', 'idea', 'caption', 'scope']) assert.ok(!/["']/.test(it[k].replace(/\$\$[^$]*\$\$|\$[^$]*\$/g, '')), `${it.num} ${k}: straight quote`);
});

test('spread: closed form equals stepping, and the published check values', () => {
  let p = 0.01; for (let g = 0; g < 100; g++) p = step(p, 1, 0.9); near(M.spread(0.01, 1, 0.9, 100), p, 1e-12);
  const at = (b, o, g) => M.villages(b, { ...base, ...o }, g).map((x) => x[g]);
  near(at('cliff', {}, 100)[0], 0.9974, 5e-5); near(at('cliff', {}, 100)[1], 0.0013, 5e-5);
  assert.deepEqual(...at('kin', {}, 300).map((x) => [x])); near(at('kin', {}, 100)[0], 0.1066, 5e-5); near(at('kin', {}, 300)[0], 0.9434, 5e-5); near(at('kin', { s: 0.01 }, 100)[0], 0.0164, 5e-5);
  near(at('cliff', { detour: 0 }, 500)[1], 0.01, 1e-12);
  assert.ok(at('kin', { r: 0.125 }, 300)[0] < 0.001 && at('kin', { r: 0.125, B: 8.5 }, 300)[0] > 0.01); near(at('kin', { r: 0.125, B: 8 }, 300)[0], 0.01, 1e-12);
  const [t, f] = at('kin', { pay: 0.5 }, 300); assert.ok(t > 0.99); near(f, 0.01, 1e-12);
});

test('returned favours: the threshold separates growth from decline', () => {
  for (const [n, B] of [[10, 3], [60, 3], [5, 2], [10, 10]]) { const w = M.favourThreshold(n, B); for (const [d, up] of [[1.02, true], [0.98, false]]) { const [t] = M.villages('favour', { ...base, n, B, start: w * d }, 1); assert.equal(t[1] > t[0], up); } }
  assert.equal(M.favourThreshold(1, 5), null); assert.equal(M.favourThreshold(2, 2), null); near(M.favourThreshold(10, 3), 1 / 18);
  for (const n of [1, 60]) for (const B of [1, 10]) for (const p of [0, 1]) for (const pay of [0, 1]) for (const T of [true, false]) for (const x of M.favourPay(T, p, n, B, pay)) assert.ok(1 + 0.1 * x > 0, 'fitness stays above zero');
});

test('Bayes: equal likelihoods leave the credence; the replies at their limits', () => {
  for (const p of [0.01, 0.5, 0.9]) { near(M.holdsSo(p, 0.3, 0.3), p); near(M.bridge(p, 0), p); near(M.bridge(p, 1), 1); near(M.reflect(p, 0.5), p); }
  near(M.holdsSo(0.5, 0.95, 0.05), 0.95); near(M.holdsSo(0.5, 0.943, 0.05), 0.94965, 1e-5); near(M.bridge(0.5, 0.6), 0.8);
});

test('equilibrium toy: lists, changes and ties counted a second way', () => {
  for (const [kind, n, total, zero, mean, ties] of [['strict', 7, 7, 7, 2.53125, 140], ['amended', 12, 26, 12, 2.25, 144]]) {
    const L = M.lists(kind); assert.equal(L.length, n); assert.equal(M.SETS[kind].length, total); let z = 0, sum = 0, t = 0, max = 0;
    for (let j = 0; j < 256; j++) { const J = M.fromBits(j), d = L.map((l) => M.misses(l.list, J)), m = Math.min(...d), e = M.endsOf(j, L.map((l) => M.toBits(l.list))); assert.equal(e.length, d.filter((x) => x === m).length); assert.equal(M.apart(j, e[0]), m); z += m === 0; sum += m; t += e.length > 1; max = Math.max(max, m); }
    assert.deepEqual([z, sum / 256, t, max], [zero, mean, ties, 5]);
  }
  assert.equal(M.CASES.filter((c) => c.L).length, 5);
});

test('red marks vanish exactly when the distance is zero', () => {
  for (const set of M.SETS.amended) for (let j = 0; j < 256; j++) { const J = M.fromBits(j), red = M.clashes(J, set); assert.equal(red.length === 0, M.misses(J, M.verdicts(set)) === 0); assert.equal(new Set(red.map((x) => x[0])).size, M.misses(J, M.verdicts(set))); }
});

test('the board holds each list once and neighbours differ by one judgement', () => {
  const seen = new Set(); let last = null; for (let i = 0; i < 256; i++) { const [c, r] = M.walk(i), b = M.startAt(c, r); seen.add(b); assert.equal(M.stepOf(c, r), i); assert.equal(M.stepFor(b), i); if (last !== null) assert.equal(M.apart(b, last), 1); last = b; } assert.equal(seen.size, 256);
});

test('pairs: totals, averages and equal weight', () => {
  const E = M.lists('strict').map((l) => M.toBits(l.list)); const near0 = M.allPairs(E, 0, true), far0 = M.allPairs(E, 0, false);
  for (const z of [near0, far0]) { assert.equal(z.after.reduce((a, b) => a + b), 65536); near(M.average(z.before), 4); }
  near(M.average(near0.after), 1.185, 1e-3); near(M.average(far0.after), 3.319, 1e-3); assert.equal(M.average(M.allPairs(E, 4, true).after), 0);
});

test('wider look: which ends reach zero', () => {
  const zero = (swap, origin) => { const out = []; for (const all of [false, true]) for (let k = 0; k < 16; k++) { const may = [0, 1, 2, 3].map((i) => (k >> i) & 1), r = M.widened(may, all, swap, origin); if (r.counted + r.rule === 0) out.push([all, may.join('')].join()); } return out; };
  assert.deepEqual(zero(false, false), ['false,1111', 'true,0000']); assert.deepEqual(zero(true, false), ['true,0000']); assert.equal(zero(true, true).length, 16);
});

test('1.12: the caption, done in order', () => {
  const R = run(evo.viz); assert.match(R.go(), /99\.7%.*0\.1%/); R.set('loss from a needless', 0); assert.match(R.go(), /1\.0%\*\* where it is false/);
  R.set('belief', 'kin'); assert.match(R.go(), /10\.7%.*both/); R.set('generations', 300); assert.match(R.go(), /94\.3%.*both/); R.set('kin are', 0.125); assert.match(R.go(), /under 0\.1%.*\n.*is less than/s); R.set('benefit', 8.5); assert.match(R.go(), /is more than/);
  R.set('what truth', 0.5); assert.match(R.go(), /villages part/); R.set('what truth', 0); R.set('belief', 'favour'); R.set('benefit', 3); assert.match(R.go(), /more than 5\.6%/);
  R.set('show', 'prove'); assert.match(R.go(), /no evidence/); R.set('share who hold it if it is false', 5); assert.match(R.go(), /95\.0%/); R.set('add a reply', 'reflect'); R.set('chance that reflection', 50); assert.match(R.go(), /changes nothing/);
  R.press('Copy'); R.go(); R.set('show', 'walk'); R.go();
  for (const a of ['yes', 'no', 'open']) for (const b of ['greatly', 'less']) for (const c of ['none', 'tracked', 'third', 'needs']) { R.set('show', 'walk'); R.set('values true', a); R.set('shaped by', b); R.set('judgements and', c); R.go(); R.press('Show this'); R.go(); }
});

test('1.13: the caption, done in order', () => {
  const R = run(eq.viz); assert.match(R.go(), /\*\*2 red marks\*\* on 2 cases.*Changed so far: 0/); R.set('more good', 2); R.set('keep word', 2); assert.match(R.go(), /No red mark.*Changed so far: 0 of 8.*amended: 2/);
  R.press('Another'); assert.match(R.go(), /3 verdict lists, equally near, miss 1/); R.press('Another'); assert.match(R.go(), /nearest verdict list misses 1/); assert.deepEqual(R.shared['first list'].get(), { first: 2 });
  R.set('show', 'two'); assert.match(R.go(), /4\.0 cases on average before, 1\.2 after/); R.set('if several', 'far'); assert.match(R.go(), /3\.3 after/);
  R.set('show', 'wide'); assert.match(R.go(), /No red mark.*prejudice/); R.set('accept: “I would', true); assert.match(R.go(), /1 red mark\./); R.set('accept: “I was', true); R.go(); R.set('these duties', 'all'); assert.match(R.go(), /no longer trust them/);
});

test('1.12: legend and button follow the state', () => {
  const R = run(evo.viz), grey = () => R.legend().some((r) => /without the belief/.test(r[1])); R.go(); assert.ok(grey()); R.set('belief', 'kin'); R.set('generations', 500); assert.match(R.go(), /over 99\.9%/); assert.ok(!grey()); R.set('generations', 300); R.go(); assert.ok(grey());
  R.set('show', 'walk'); R.set('values true', 'no'); assert.match(R.go(), /nothing to show here/); assert.equal(R.find('Show this').el.hidden, true); R.set('values true', 'yes'); assert.ok(!/nothing to show/.test(R.go())); assert.equal(R.find('Show this').el.hidden, false);
});

test('1.13: every dot lies inside its plot, for all 256 lists', () => {
  const R = run(eq.viz); for (let j = 0; j < 256; j++) { M.fromBits(j).forEach((x, i) => R.set(`may ${M.CASES[i].name}`, !!x)); R.go(); const dots = R.marks().filter(([o, k]) => k === 'dot' && /26 sets/.test(o.title)); assert.equal(dots.length, 26); for (const [o, , [x, y]] of dots) assert.ok(x >= 0 && x <= 8 && y >= 0.5 && y + 0.5 <= o.y[1], `${j}: ${y}`); }
});

test('1.13: a person always stands on a square of their own colour, at every weight', () => {
  const R = run(eq.viz); R.set('show', 'two');
  const under = (who) => { const board = R.marks().filter(([o]) => /256/.test(o.title)), [, , [cx, cy]] = board.filter(([, k]) => k === 'dot')[who], c = Math.floor(cx), r = Math.floor(cy); return board.filter(([, k, a]) => (k === 'rect' && a[4].fill && Math.floor(a[0]) === c && Math.floor(a[1]) === r) || (k === 'poly' && Math.floor(a[0][0][0]) === c && Math.floor(a[0][0][1]) === r)).map(([, k, a]) => (k === 'rect' ? a[4] : a[1]).fill); };
  for (const kind of ['strict', 'amended']) for (const tie of ['near', 'far']) for (const w of [0, 1, 2, 4]) for (let i = 0; i < 40; i++) { R.set('principles', kind); R.set('if several', tie); R.set('weight', w); R.set('person 1', i ? (i * 37) % 256 + 1 : 2); R.set('person 2', i ? (i * 91) % 256 + 1 : 75); R.go();
    const purple = R.legend()[0][0] === 'purple'; ['blue', 'orange'].forEach((hue, p) => { const f = under(p); assert.ok(f.includes(hue) || (purple && f.includes('purple')), `${kind} ${tie} ${w} ${i}: ${hue} on ${f}`); }); if (w === 0) assert.ok(!R.legend().some((r) => /, given person/.test(r[1]))); }
});

test('1.13: “look wider” never says that nothing wider was weighed when something was', () => {
  const R = run(eq.viz); R.set('show', 'wide'); R.set('these duties', 'all'); for (const a of ['deceive', 'break', 'use', 'ignore']) R.ctl.find((c) => c.label.startsWith(`may ${a}`) && c.label.endsWith('outsiders') || (a === 'use' && c.label === 'may use outsiders as a tool')).set(false);
  assert.match(R.go(), /Without a wider look/); R.set('accept: “I was', true); assert.match(R.go(), /does not by itself rule out/); R.set('accept: “I would', true); assert.match(R.go(), /only the rule for everyone/);
});

test('readouts at the ends and at awkward combinations stay short', () => {
  for (const it of part.items) { const R = run(it.viz), rnd = (() => { let k = 12345; return () => (k = (k * 1103515245 + 12345) % 2147483648) / 2147483648; })(); let longest = '';
    for (let i = 0; i < 1500; i++) { for (const c of R.ctl) { if (c.kind === 'select') c.value = c.opts[Math.floor(rnd() * c.opts.length)]; if (c.kind === 'toggle') c.value = rnd() < 0.5; if (c.kind === 'slider') { const x = rnd(); c.value = x < 0.3 ? c.min : x > 0.7 ? c.max : Math.round((c.min + (c.max - c.min) * rnd()) * 2) / 2; if (c.value < c.min) c.value = c.min; } } const t = R.go(); if (t.length > longest.length) longest = t; assert.ok(R.legend().length > 1); }
    console.log(it.num, longest.length, longest); assert.ok(longest.length < 330, longest); }
});
