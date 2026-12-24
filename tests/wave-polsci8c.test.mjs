import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/polsci/ch08c.model.shared.js'; import * as V from '../content/polsci/ch08c.viz.js'; import { CENSUS } from '../content/polsci/ch08c.data.shared.js'; import chapter from '../content/polsci/ch08-c.js'; import syllabus from '../content/polsci/syllabus.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), eq = assert.deepEqual, sum = (l) => l.reduce((a, b) => a + b, 0), pop = (y) => CENSUS[y].map((r) => r[1]), house = (y) => sum(CENSUS[y].map((r) => r[2]));
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((q) => assert.ok(text[n].includes(q), `${n}: ${q}`)), broken = (p, a, h) => M.breaches(p, a, h).some((x) => x);

test('plan: number, kind, name, deps, refs', () => { const plan = syllabus.chapters.find((c) => c.n === 8).items; eq(chapter.items.map((i) => i.num), ['8.8', '8.9', '8.10']); for (const i of chapter.items) { const p = plan.find((x) => x.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d))); p.refs.forEach((r) => assert.ok(i.refs.includes(r))); } });

test('census tables: totals, and Hill gives the seats of 1940 and 2020', () => {
  eq(Object.keys(CENSUS).map(house), [105, 213, 240, 325, 356, 386, 435, 435]); eq([1820, 1880, 2020].map((y) => sum(pop(y))), [8972396, 49371340, 331108434]);
  for (const y of [1940, 2020]) eq(M.divisor(pop(y), 435, 'H', 1).a, CENSUS[y].map((r) => r[2]));
});

test('exact divisor method: brute min-max test, ties, quick version agrees', () => {
  const r = M.rng(3); for (let k = 0; k < 400; k++) { const p = Array.from({ length: 2 + (k % 5) }, () => 1 + Math.floor(40 * r())), h = p.length + Math.floor(20 * r()), m = 'ADHWJ'[k % 5], { a, tie } = M.divisor(p, h, m); assert.equal(sum(a), h);
    const low = Math.min(...p.map((x, i) => (a[i] ? (M.point(m, a[i] - 1) ? x / M.point(m, a[i] - 1) : Infinity) : Infinity))), high = Math.max(...p.map((x, i) => (M.point(m, a[i]) ? x / M.point(m, a[i]) : Infinity))); assert.ok(low >= high - 1e-9 * high || (low === Infinity)); const equal = Math.abs(low - high) < 1e-12 * high; if (Number.isFinite(high)) assert.equal(tie, equal);
    if (!tie) { const P = sum(p), b = new Int32Array(p.length); M.quick(p.map((x) => x / P), 0, p.length, h, M.points(m, h), 0, b); eq([...b], a, `${p} ${h} ${m}`); } }
  assert.ok(M.divisor([5, 5], 3, 'W').tie); assert.ok(!M.divisor([5, 5], 4, 'W').tie); assert.ok(M.divisor([3, 1], 2, 'W').tie); // 3/1.5 = 1/0.5
});

test('8.8: history, small cases, theorems', () => {
  const a = (y, m, min = 1) => Object.fromEntries(CENSUS[y].map((r, i) => [r[0], M.divisor(pop(y), house(y), m, min).a[i]])), q = (y, s) => (house(y) * CENSUS[y].find((r) => r[0] === s)[1]) / sum(pop(y));
  assert.equal(a(1820, 'J')['New York'], 34); near(q(1820, 'New York'), 32.494, 5e-4); assert.equal(a(1820, 'J').Pennsylvania, 26); assert.equal(a(1820, 'A')['New York'], 31); assert.equal(a(2020, 'J').California, 54); assert.equal(a(2020, 'A').Texas, 37);
  const sizes = (m, min) => { const t = M.sweep(pop(1880), 435, m, min); let c = []; for (let h = 38; h <= 435; h++) if (broken(pop(1880), t[h], h)) c.push(h); return c; };
  eq([...'ADHWJ'].map((m) => sizes(m, 0).length), [394, 61, 36, 0, 386]); const w = sizes('W', 1); assert.equal(w.length, 20); assert.ok(w[0] === 38 && w[19] === 89); says('8.8', '20 sizes from 38 to 89', '37 times', '32.494');
  eq(M.divisor([80, 4, 8, 8], 5, 'W').a, [5, 0, 0, 0]); eq(M.divisor([98, 1, 1], 4, 'H').a, [2, 1, 1]); eq(M.divisor([79, 5, 8, 8], 5, 'W').a, [5, 0, 0, 0]); eq(M.withFourth([80, 4, 8], 8).map((x) => x / 92), [80, 4, 8, 8]);
  const list = M.cells(60); assert.equal(list.length, 3600); for (let h = 4; h <= 12; h++) { assert.ok(M.scan(list, 0, h, 'W').every((x) => !x)); for (const m of 'JHDA') assert.ok(M.scan(list, 0, h, m).some((x) => x), `${m} ${h}`); assert.ok(M.scan(list, 0, h, 'J').every((x) => x >= 0)); assert.ok(M.scan(list, 10, h, 'A').every((x) => x <= 0)); }
  { const s = M.scan(list, 8, 5, 'W'), t = list.map((c) => broken(M.withFourth(c.slice(0, 3), 8), M.divisor(M.withFourth(c.slice(0, 3), 8), 5, 'W').a, 5)); assert.ok(sum(t.map((x, i) => (x !== !!s[i] ? 1 : 0))) < 4); }
  { const f = (N) => { const s = M.scan(M.cells(N), 8, 5, 'W'); return s.filter((x) => x).length / s.length; }; near(f(110), f(330), 0.004, 'fineness'); }
  const r = M.rng(5); for (let k = 0; k < 3000; k++) { const p = Array.from({ length: 2 + (k % 4) }, () => 1 + Math.floor(100 * r())), h = 1 + Math.floor(20 * r()), m = 'ADHWJ'[k % 5], b = M.breaches(p, M.divisor(p, h, m).a, h); assert.ok(!(b.includes(1) && b.includes(-1))); if (p.length === 2) assert.ok(b.every((x) => !x), `${p} ${h} ${m}`); }
});

test('8.8: random draws agree with the checker’s independent runs', () => { const S = M.shares(5, 200000), f = (m) => (100 * M.count(S, 5, 0, 200000, 50, m).hits) / 200000; near(f('A'), 23.6, 0.4); near(f('D'), 2.9, 0.15); near(f('H'), 2.3, 0.15); near(f('W'), 0.39, 0.06); near(f('J'), 21, 0.4); const [l, u] = M.wilson(0, 100); assert.ok(l === 0 && u > 0.03 && u < 0.04); });

test('8.9: the 24 pairs, five states, the Quota method', () => {
  const run = (e) => { const [p, q] = M.PAIRS[e], P = M.answers(p, 7), Q = M.answers(q, 7); eq([P.length, Q.length], [6, 4]); const all = P.flatMap((a) => Q.map((b) => [M.paradoxes(p, q, a, b).length > 0, M.disorder(p, a).length + M.disorder(q, b).length > 0])); return [all.filter((x) => !x[0]).length, all.filter((x) => !x[0] && !x[1]).length]; };
  eq(run(100), [8, 0]); assert.equal(run(60)[1], 7); const g = (e) => (0.5 + e) / (2 / 3 - e) - (4 - e) / (5 + e); near(g(1 / 61), 0, 1e-12); assert.ok(g(1 / 62) < 0 && g(1 / 60) > 0); says('8.9', 'tfrac1{61}', 'Eight of the 24');
  const [p, q] = M.PAIRS[100]; for (const m of 'LQJWHDA') { const a = M.give(m, p, 7), b = M.give(m, q, 7), out = broken(p, a, 7) || broken(q, b, 7), par = M.paradoxes(p, q, a, b).length > 0; assert.equal(par, 'LQ'.includes(m)); assert.equal(out, !par); }
  const first = M.answers(M.FIVE, 10); assert.equal(first.length, 10); for (const a of first) { const q5 = M.reply(a), all = M.answers(q5, 10); assert.ok(all.length === 10 || all.length === 5); all.forEach((b) => assert.ok(M.plain(M.FIVE, q5, a, b).length > 0)); }
  for (const m of 'LQJWHDA') { const t = M.sweep(pop(1880), 435, m); let loss = 0, out = 0; for (let h = 38; h <= 435; h++) { assert.equal(sum(t[h]), h); if (broken(pop(1880), t[h], h)) out++; if (h > 38 && t[h].some((x, i) => x < t[h - 1][i])) loss++; } if (m === 'Q') eq([out, loss], [0, 0]); if (m === 'L') eq([out, loss], [0, 32]); if (!'LQ'.includes(m)) assert.equal(loss, 0); }
});

test('8.10: random shares, formula, box, census thirds', () => {
  const S = M.shares(5, 200000), mean = (r, min) => M.bias(S, 5, 200000, 50, r, min).map((x) => x.mean), like = (a, b) => a.forEach((x, i) => near(x, b[i], 0.005));
  like(mean('W', 0), [0.010, 0.005, 0.003, 0, -0.018]); like(mean('J', 0), [0.628, 0.133, -0.114, -0.277, -0.370]); like(mean('L', 0), [0.005, 0.005, 0.006, 0.005, -0.020]); like(mean('H', 0), [-0.138, -0.064, -0.023, 0.024, 0.201]); like(mean('W', 1), [-0.092, -0.048, -0.027, 0, 0.168]); eq(mean(0.5, 0), mean('W', 0));
  near(M.formula(1, 3, 1), 5 / 12, 1e-12); near(M.formula(1, 5, 1), 0.642, 5e-4); near(M.formula(1, 5, 5), -0.4, 1e-12); M.bias(M.shares(4, 50000), 4, 50000, 2000, 0.2).forEach((x, i) => near(x.mean, M.formula(0.2, 4, i + 1), 5 * x.se + 0.003));
  const r = M.rng(9); for (const rule of [0, 0.3, 1, 'H', 'D', 'X']) for (const [a, b] of [[2, 1], [5, 2], [6, 5]]) { let c = 0; const N = 40000, d = (k) => M.point(rule, k); for (let k = 0; k < N; k++) { const x = d(a - 1) + r() * (d(a) - d(a - 1)), y = d(b - 1) + r() * (d(b) - d(b - 1)); if (b * x > a * y) c++; } near(c / N, M.smallShare(rule, a, b), 0.012, `${rule} ${a} ${b}`); }
  for (let a = 2; a <= 6; a++) for (let b = 1; b < a; b++) { assert.equal(M.smallShare(0.5, a, b), 0.5); assert.equal(M.smallShare('X', a, b), 0.5); assert.ok(M.smallShare('H', a, b) > 0.5 && M.smallShare(1, a, b) < 0.5); }
  eq(M.outOfProportion(M.twoStates('X', 30, 20, 12)), { big: [3, 3], want: [2, 2], got: [3, 1] }); for (const x of [0, 0.25, 0.5, 0.95, 1, 'H', 'D']) for (let p = 20; p <= 80; p++) assert.equal(M.outOfProportion(M.twoStates(x, p, 20, 12)), null, `${x} ${p}`);
  const T = (y, m) => M.thirds(pop(y), house(y), m); near(T(1820, 'W'), -7.86, 0.011); near(T(1820, 'H'), 5.06, 0.011); near(T(2020, 'A'), 22.86, 0.011); near(T(1900, 'L'), 0.38, 0.011); const w = Object.keys(CENSUS).map((y) => T(y, 'W')); assert.ok(Math.min(...w) > -8 && Math.min(...w) < -7.5 && Math.max(...w) > 5.5 && Math.max(...w) < 6.5);
});

test('captions, done in order', () => {
  // 8.8: Webster is caught in the first batch from 4 states on, in about 1% of the draws at most (52 of 5,000 over all settings); never with 2 or 3
  for (const n of [2, 3, 4, 5, 8, 12]) for (const h of [12, 30, 57, 90, 120]) { const c = M.count(M.shares(n, 5000, 80), n, 0, 5000, h, 'W').hits; assert.ok(n < 4 ? c === 0 : c > 0 && c < 60, `${n} ${h} ${c}`); }
  // 8.9: every named method falls into the paradox or leaves quota at 1/100, none falls into it at 1/60
  for (const m of 'LQJWHDA') assert.equal(M.paradoxes(...M.PAIRS[60], ...M.PAIRS[60].map((p) => M.give(m, p, 7))).length, 0);
  says('8.9', 'Go back to $\\varepsilon=1/100$'); says('8.10', 'switch the zoom off and guarantee');
});

test('8.10: the conditions of the theorem carry it', () => {
  // without a seat for every state Webster is not even between groups: 0 and 1 seats against 5
  const r = M.rng(6); let c = 0, e = 0; const N = 40000, u = (a) => a - 0.5 + r(); for (let i = 0; i < N; i++) { if (1 / (0.5 * r() + u(1)) > 5 / u(5)) c++; if (3 / (u(1) + u(2)) > 9 / (u(4) + u(5))) e++; } near(c / N, 0.251, 0.01); near(e / N, 0.5, 0.01);
  // rounding points c, 2 - c, 2 + c, ...: centres are whole for every c. 3-3 and 2-2 alone let c = 0.6 pass; the general rule stops every c but 1/2
  const d = (q, a) => (a % 2 ? a + 1 - q : a + q), box = (q, a, b) => [d(q, a - 1) / d(q, b), d(q, a) / d(q, b - 1)], keeps = (q, a, b, A, B) => { const [l, h] = box(q, a, b), [L, H] = box(q, A, B); return l > L - 1e-12 && h < H + 1e-12; };
  assert.ok(keeps(0.6, 3, 3, 2, 2)); assert.ok(!keeps(0.6, 4, 4, 3, 3)); assert.ok(!keeps(0.2, 3, 3, 2, 2));
  for (const q of [0.2, 0.4, 0.45, 0.48, 0.5, 0.52, 0.6, 0.8]) { let clash = false; for (let g = 2; g <= 40; g++) if (!keeps(q, g, g, g - 1, g - 1)) clash = true; assert.equal(clash, q !== 0.5, `${q}`); }
  says('8.10', 'at least one seat for every state', 'scaled down to smaller whole numbers');
});

/** A page without a browser: controls, stages that swallow drawing, one draw. */
function page(viz) {
  const ctl = [], states = {}; let draw, read; const add = (label, o) => { const c = { label, el: { hidden: false }, onChange: o.onChange, ...o, set(x) { this.value = x; } }; ctl.push(c); return c; };
  const stage = () => { const h = { handles: [], canvas: { style: {}, addEventListener() {} }, el: { style: {} }, width: 300, ctx: new Proxy({}, { get: () => () => {}, set: () => true }), X: (x) => x, Y: (y) => y, inv: (x, y) => [x, y], xr: [0, 1], yr: [0, 1], handle: (x, y) => { const k = { x, y, set() {} }; h.handles.push(k); return k; } }, s = new Proxy(h, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const z of a.flat(3)) assert.ok(typeof z !== 'number' || Number.isFinite(z), `${String(k)} ${a}`); return s; }) }); return s; };
  const v = { stage, slider: (l, min, max, value, o = {}) => add(l, { min, max, value, ...o }), select: (l, opts, value, o = {}) => add(l, { opts: opts.map((x) => (typeof x === 'object' ? x.value : x)), value, ...o }), toggle: (l, value, o = {}) => add(l, { opts: [false, true], value, ...o }), button: (label, fn) => { const b = add(label, { fn }); return b; }, shareState: (k, s) => { states[k] = s; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, legend() {}, color: () => '' };
  viz(v); return { ctl, states, put(l, x) { const c = ctl.filter((z) => z.label === l && !z.el.hidden)[0]; assert.ok(c, l); if (c.fn) c.fn(); else { c.value = x; c.onChange?.(x); } draw(); return read(); }, look() { draw(); return read(); } };
}
const plain = (s) => s.replace(/\*\*/g, ''), fine = (s, where) => { assert.ok(s && !/NaN|undefined|null|Infinity|\[object/.test(s), `${where}: ${s}`); assert.ok(plain(s).length <= 330, `${where}: ${plain(s).length} ${s}`); assert.ok(s.split('\n').length <= 3); };
for (const [name, viz] of [['8.8', V.quotaViz], ['8.9', V.impossibleViz], ['8.10', V.biasViz]]) test(`${name}: readouts at random settings`, () => {
  const p = page(viz), r = M.rng(4); fine(p.look(), name); const seen = new Set();
  for (let k = 0; k < 500; k++) { const open = p.ctl.filter((c) => !c.el.hidden), c = k % 25 === 0 ? p.ctl[0] : open[1 + Math.floor(r() * (open.length - 1))]; if (c.label === 'random draws') continue; if (c.fn) c.fn(); else { c.value = c.opts ? c.opts[k % 25 === 0 ? (k / 25) % c.opts.length : Math.floor(r() * c.opts.length)] : [c.min, c.max, c.int ? Math.round(c.min + r() * (c.max - c.min)) : Number((c.min + r() * (c.max - c.min)).toFixed(2))][Math.floor(r() * 3)]; c.onChange?.(c.value); } const s = p.look(); fine(s, `${name} ${p.ctl.filter((z) => !z.el.hidden && !z.fn).map((z) => `${z.label}=${z.value}`)}`); seen.add(s.slice(0, 12)); for (const q of Object.values(p.states)) assert.ok(q.validate(q.get())); }
  assert.ok(seen.size > 10);
});
test('readouts of the named cases', () => {
  const a = page(V.quotaViz); assert.match(a.look(), /New York 34 \(quota 32\.49\) and Pennsylvania 26 \(quota 24\.91\)/); assert.match(a.put('show', 'all'), /state 1 gets 5, above its upper quota 4/); assert.match(a.put('share of a fourth state (%)', 0), /three states there is a proof/); assert.match(a.put('98, 1 and 1'), /Hill, 4 seats: at your point state 1 gets 2, below its lower quota 3/);
  const b = page(V.impossibleViz); assert.match(b.look(), /Hamilton: 5 · 1 · 1 · 0 → 4 · 2 · 0 · 1\. Broken: \*\*paradox\*\*: state 1 \(×0\.796\) loses while state 4 \(×0\.777\) gains/); assert.match(b.put('trap', '60'), /All demands are kept[^]*7 of the 24/); b.put('show', 'house');
  for (const [m, w] of [['L', '**a paradox**, quota kept'], ['Q', '**a paradox**, quota kept'], ...[...'JWHDA'].map((x) => [x, 'no paradox, **quota broken**'])]) assert.ok(b.put('method', m).endsWith(`In the closed trap: ${w}.`), m);
  const c = page(V.biasViz); assert.match(c.look(), /Jefferson/); assert.match(c.put('show', 'box'), /exactly 50%/); assert.match(c.put('rule', 'X'), /6 seats as 3–3 but 4 seats as 3–1/); assert.match(c.put('show', 'real'), /largest third gets \*\*1\.23% more\*\* seats per person than the smallest/);
  // the sentence itself, from rates computed here without thirds()
  for (const y of Object.keys(CENSUS)) for (const m of 'JWHDA') { c.put('census', y); const s = c.put('method', m), g = s.match(/the (smallest|largest) third gets \*\*([\d.]+)% more\*\*/), P = sum(pop(y)), a = M.divisor(pop(y), house(y), m, 1).a, l = pop(y).map((x, i) => [x, a[i]]).filter((x) => 2 * x[0] * house(y) >= P).sort((p, q) => q[0] - p[0]), k = Math.floor(l.length / 3), R = (z) => sum(z.map((x) => x[1])) / sum(z.map((x) => x[0])), S = R(l.slice(-k)), L = R(l.slice(0, k)); near(Number(g[2]), 100 * ((g[1] === 'smallest' ? S / L : L / S) - 1), 0.0051, `${y} ${m}`); }
});
