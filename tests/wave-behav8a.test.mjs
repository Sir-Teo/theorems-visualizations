import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/behav/ch08a.model.shared.js'; import * as D from '../content/behav/ch08.data.shared.js'; import * as V from '../content/behav/ch08.viz.js'; import chapter from '../content/behav/ch08.js'; import syllabus from '../content/behav/syllabus.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));

test('frozen fields follow the syllabus; statements keep to length', () => {
  const plan = JSON.stringify(syllabus); assert.ok(plan.includes(JSON.stringify(chapter.title)));
  const find = (o) => (Array.isArray(o) ? o.flatMap(find) : o && typeof o === 'object' ? (o.num ? [o] : Object.values(o).flatMap(find)) : []), all = find(syllabus);
  for (const i of chapter.items) { const p = all.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d))); p.refs.forEach((r) => assert.ok(i.refs.some((q) => q.startsWith(r)), r)); const words = i.statement.replace(/\$\$[^$]*\$\$/g, ' ').split(/\s+/).filter(Boolean).length; assert.ok(words >= 60 && words <= 135, `${i.num}: ${words}`); }
});
test('8.1: the line model', () => {
  for (const a of [0, 0.3, 1]) for (const e of [0.05, 0.4, 0.8]) { const r = M.lineShares([3, 1, 4, 0, 5, 2], a, e); near(r.share.reduce((x, y) => x + y, 0), 1, 1e-12); }
  assert.equal(M.orders().length, 720); assert.equal(new Set(M.orders().map(String)).size, 720); const flat = M.allLines(0, 0.4); near(flat.high, flat.low, 1e-12); near(flat.least, 0, 1e-12); for (const a of [0.05, 0.5, 1]) for (const e of [0.05, 0.4, 0.8]) assert.ok(M.allLines(a, e).least > 1e-4);
  // direct simulation of one order
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), order = [3, 0, 5, 1, 4, 2], n = 200000, got = Array(6).fill(0), tot = 6; for (let i = 0; i < n; i++) { let pick = -1; if (rnd() < 0.5) pick = order.find((j) => rnd() < 0.4 * M.DISHES[j].fit) ?? -1; if (pick < 0) { let u = rnd() * tot; pick = 0; while (pick < 5 && (u -= M.DISHES[pick].fit) > 0) pick++; } got[pick]++; } near(M.DISHES.reduce((s, d) => s + d.fit, 0), 6, 1e-12); const r = M.lineShares(order, 0.5, 0.4); got.forEach((g, j) => near(g / n, r.share[j], 0.005));
  const A = M.allLines(0.5, 0.4), best = M.vegShare(M.lineShares([0, 2, 1, 3, 4, 5], 0.5, 0.4).share), worst = M.vegShare(M.lineShares([5, 4, 3, 1, 2, 0], 0.5, 0.4).share); near(100 * M.lineShares([5, 0, 1, 2, 3, 4], 1, 0.8).share[5], 100, 1e-9); near(100 * M.lineShares([1, 0, 2, 3, 4, 5], 1, 0.8).share[1], 60, 1e-9); says('8.1', 'only 60 of 100'); near(best, A.high, 1e-12); near(worst, A.low, 1e-12); near(A.mean, 0.4667, 0.003);
});
test('8.1: measured meals against three rules', () => {
  const C = D.COLLEGES; [['A', 14.9, 61.8], ['B', 14.5, 78.8], ['C', 7.8, 40.8]].forEach(([k, gain, rel]) => { const [[, a], [, b]] = C[k].at; near(b - a, gain, 0.051); near((100 * (b - a)) / a, rel, 0.4); }); assert.equal(C.A.meals + C.B.meals + C.C.meals, 94644); says('8.1', '94,644');
  for (const k of 'ABC') { const [[, a], [, b, , hi]] = C[k].at; assert.ok(100 * M.evenPull(0.5, M.pullFrom(0.25, a / 100)) > hi, k); } const zero = (k) => C[k].at[1][2] <= C[k].at[0][3]; assert.deepEqual(['A', 'B', 'C'].map(zero), [false, false, true]);
});
test('8.2: survey table and the exit model', () => {
  assert.equal(D.POLICIES.length, 15); const at = (n) => D.POLICIES.find((p) => p.n === n).ok; assert.deepEqual(at(1), [86, 85, 85, 84, 74, 63]); assert.deepEqual(at(8), [54, 49, 40, 42, 37, 25]); assert.deepEqual(at(15), [72, 52, 62, 55, 46, 30]);
  near((D.POLICIES.find((p) => p.n === 8).ok.reduce((a, b) => a + b, 0) + 49) / 7, 42.5, 0.3); // the paper’s average: twice as many people were asked in the UK
  for (const g of [[9, 11]]) for (let c = 0; c < 6; c++) { const [a, b] = M.groupMeans(D.POLICIES, new Set(g), c); assert.ok(a < b - 25); }
  for (const h of [0, 0.4, 1]) for (const k of [0, 30, 240]) { const e = M.exits(h, k, 30); near(e.want + e.left + e.stuck, 1, 1e-12); near(M.happyFor(e.stay, k, 30), h, 1e-6); } near(M.exits(0.5, 0, 30).stuck, 0, 1e-12); assert.deepEqual(M.people([0.333, 0.333, 0.334]), [33, 33, 34]);
});
test('8.7: published differences and θ', () => {
  const T = D.TAGS, dif = (s) => s.after[0] - s.before[0]; near(dif(T.tagged), T.effect.one[0], 0.005); near(dif(T.tagged) - dif(T.untagged), T.effect.two[0], 0.005); near(dif(T.tagged) - dif(T.untagged) - (dif(T.otherTagged) - dif(T.otherUntagged)), T.effect.three[0], 0.011);
  const w = M.weight(T.effect.three, T.mean, T.tax, ...T.elasticity); near(w.visible, 1.03, 0.005); near(w.theta, 0.35, 0.005); near(w.se, 0.18, 0.005); near(w.theta - 1.96 * w.se, 0, 0.02); near(1 - 0.101 / 0.07375 / 1.59, 0.14, 0.002); near((100 * 2.2) / 29.01, 7.6, 0.02);
  near(M.ratio(D.BEER.plain.sales, D.BEER.plain.excise).theta, 0.23, 0.002); for (const b of Object.values(D.BEER)) near(M.ratio(b.sales, b.excise).se, 0.3, 0.05); near(M.sales(0, 0.2, 2), 1, 1e-12); near(M.sales(1, 0.25, 1), 0.8, 1e-12);
});
test('8.8: chain, aid form, and the subscription model against its published tables', () => {
  near(M.chain(Array(10).fill(0), 0.1, 30).share, 0.349, 0.001); near(M.chain([10, 20], 0, 30).share, Math.exp(-1), 1e-12); near(M.chain([4, 7], 0.05, 30).share, M.chain([7, 4], 0.05, 30).share, 1e-12);
  let sum = 0, six = 0; for (const [k, [rho, lambda, eta, pub]] of Object.entries(D.SERVICES)) { const full = M.revenue(M.keepPaying({ rho, eta }, 1)), r = M.revenue(M.keepPaying({ rho, eta }, lambda)) / full, s = M.revenue(M.keepPaying({ rho, eta }, lambda, 6)) / full; near(r, pub, 0.0105, k); near(100 * (r - 1), D.EXTRA[k][0], 0.051); near(100 * (s - 1), D.EXTRA[k][6], 0.051); near(D.EXTRA[k][1], 0, 1e-9); for (let m = 2; m <= 24; m++) assert.ok(D.EXTRA[k][m] >= D.EXTRA[k][m - 1] && D.EXTRA[k][m] <= D.EXTRA[k][0]); sum += r - 1; six += s - 1; } near(sum / 10, 0.89, 0.005); near(1 - six / sum, 0.45, 0.01);
  // average months paid by customers of service G, whom inattention always touches (published 23.6 and 20.2)
  const G = D.SERVICES.G, total = (p) => p.slice(0, 120).reduce((a, b) => a + b, 0); near(total(M.keepPaying({ rho: G[0], eta: G[2] }, G[1])), 23.6, 0.6); near(total(M.keepPaying({ rho: G[0], eta: G[2] }, 1)), 20.2, 0.6);
  says('8.8', '39.9%', '55.6%', '89%', '35%'); near(39.9 + 15.7, 55.6, 1e-9);
});

/* Runs the views without a browser, to test what the readouts say. */
function run(fn) {
  const controls = [], buttons = {}, stages = [], shares = {}; let draw, read, legend; const add = (label, value) => { const c = { label, value, el: { hidden: false, style: {} }, set: (x) => { c.value = x; } }; controls.push(c); return c; };
  const stage = (o) => { const s = { o, el: { style: {} }, canvas: { style: {} }, xr: o.x, yr: o.y, width: 300, calls: [], setView: (x, y) => { s.xr = x; s.yr = y; }, onClick: (f) => { s.click = f; }, onDrag: (f) => { s.drag = f; } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { t.calls.push([k, a, t.xr, t.yr]); }) }); };
  fn({ stage, select: (l, o, d) => add(l, d), slider: (l, a, b, d) => add(l, d), toggle: add, button: (l, f) => { buttons[l] = f; return { hidden: false }; }, shareState: (k, a) => { shares[k] = a; }, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {} });
  const go = (set = {}) => {
    for (const [l, x] of Object.entries(set)) { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); c.value = x; } stages.forEach((s) => { s.calls = []; }); draw(); const out = read(), at = JSON.stringify(set) + out;
    assert.doesNotMatch(out, /NaN|undefined|Infinity|null|−0(\.0+)?(?![.\d])|\b1 (minutes|orders|policies|cents)\b/, at); const shown = stages.filter((s) => s.el.style.display !== 'none'), calls = shown.flatMap((s) => s.calls), used = JSON.stringify(calls);
    for (const [c, l] of legend) assert.ok(used.includes(`"${c}"`), `legend ${l} ${at}`); for (const s of shown) for (const [k, a, xr, yr] of s.calls) { const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x)); assert.ok(!bad(a), `${k} ${at}`); if (k === 'dot') assert.ok(a[0] >= xr[0] - 1e-9 && a[0] <= xr[1] + 1e-9 && a[1] >= yr[0] - 1e-9 && a[1] <= yr[1] + 1e-9, `${s.o.title}: dot off the chart ${a.slice(0, 2)} ${at}`); }
    return out;
  };
  return Object.assign(go, { buttons, stages, shares, legend: () => legend.map((r) => r[1]).join('; '), value: (l) => controls.find((q) => q.label.startsWith(l)).value });
}
test('8.1 readouts at the ends', () => {
  const r = run(V.lineViz); for (const b of ['vegetarian first', 'vegetarian last', 'at random']) { r.buttons[b](); for (const q of [0, 5, 50, 100]) for (const e of [5, 40, 80]) { const t = r({ 'diners who take the first': q, chance: e }); assert.equal(/every layout is neutral/.test(t), q === 0); assert.equal(/no order leaves/.test(t), q > 0); if (b === 'vegetarian first' && q) assert.match(t, /no order gives more/); assert.doesNotMatch(t, /moves \*\*0\.0/); } }
  r.stages[0].drag(0.5, 1, 'start'); r.stages[0].drag(5.5, 1, 'move'); r.stages[0].drag(5.5, 1, 'end'); const o = r.shares['order of the dishes'].get(); assert.equal(new Set(o).size, 6); assert.ok(!r.shares['order of the dishes'].validate([1, 1, 2, 3, 4, 5]));
  r.buttons['vegetarian last'](); r({ 'dish to move': 1 }); for (let i = 0; i < 7; i++) r.buttons['move it earlier'](); assert.deepEqual(r.shares['order of the dishes'].get(), [0, 5, 4, 3, 1, 2]); r.buttons['move it later'](); assert.deepEqual(r.shares['order of the dishes'].get(), [5, 0, 4, 3, 1, 2]); r.stages[0].drag(4.5, 1, 'start'); assert.equal(r.value('dish to move'), 2);
  r({ show: 'dish' }); assert.deepEqual(r.stages.filter((s) => s.drag).map((s) => s.el.style.display), ['none']);
  for (const c of 'ABC') for (const k of [1, 2, 3]) for (const f of [0, 60, 100]) for (const s of [0, 15, 50]) r({ show: 'dish', college: c, 'vegetarian dishes among': k, 'diners who take any': f, 'vegetarian choosers': s });
  for (const [c, f, s] of [['A', 60, 23], ['B', 58, 9], ['C', 31, 16], ['C', 0, 22]]) assert.match(r({ college: c, 'diners who take any': f, 'vegetarian choosers': s }), /Both lie inside/); for (let f = 0, any = 0; f <= 100; f += 100) for (const c of f ? 'ABC' : 'AB') for (let s = 0; s <= 50; s++) assert.doesNotMatch(r({ college: c, 'diners who take any': f, 'vegetarian choosers': s }), /Both lie/, c + f + any);
});
test('8.2 readouts at the ends', () => {
  const r = run(V.policyViz); for (const b of Object.keys(r.buttons)) { r.buttons[b](); for (const c of ['IT', 'HU', 'DK']) r({ country: c }); } assert.match(r(), /Put some policies/); for (let i = 0; i < 21; i++) r.stages[0].click(0.5, 20.6 - i); r(); r.buttons['asks for money'](); assert.match(r({ country: 'IT' }), /less liked everywhere/);
  for (const h of [0, 1, 60, 99, 100]) for (const k of [0, 1, 15, 240]) for (const g of [5, 30, 240]) for (const b of [true, false]) r({ show: 'exit', 'people who want': h, 'effort to leave': k, 'effort that leaving': g, 'see only': b });
});
test('8.2: the present world is never offered as another one', () => {
  const r = run(V.policyViz), at = (h, k, g = 30) => r({ show: 'exit', 'people who want': h, 'effort to leave': k, 'effort that leaving': g, 'see only': false }); assert.doesNotMatch(at(0, 15), /nobody wanted/); assert.match(at(0, 15), /39% wanted the default and leaving were free\./); assert.doesNotMatch(at(60, 0), /were free/); assert.match(at(60, 0), /nobody wanted it and leaving took about 27 minutes/);
  assert.match(at(0, 0), /Nobody stays/); assert.doesNotMatch(r.legend(), /worlds/); assert.match(at(60, 15), /were free, or if nobody/); assert.match(r.legend(), /worlds/); for (let h = 0; h <= 100; h += 1) for (const k of [0, 1, 15, 239, 240]) for (const g of [5, 60, 240]) assert.doesNotMatch(at(h, k, g), /would also stay \./);
  r({ show: 'ask', policy: 1 }); r.buttons['put it in or take it out'](); assert.deepEqual(r.shares['group of policies'].get().sort((a, b) => a - b), [7, 9, 11]); r.stages[0].click(0.5, 19.6); assert.deepEqual(r.shares['group of policies'].get().sort((a, b) => a - b), [9, 11]); assert.equal(r.value('policy'), 1);
});
test('8.7: the two formulas for θ, and the corrected beer ratio', () => {
  const T = D.TAGS, w = M.weightOnCurve(T.effect.three, T.mean, T.tax, 1.59), f = 1 - 2.2 / 29.01; near(M.sales(w.theta, 0.07375, 1.59) * f, M.sales(1, 0.07375, 1.59), 1e-12); near(w.theta, 0.3, 0.006); near(w.zero, 1.6, 0.05); says('8.7', 'θ ≈ 0.30', '1.6 standard errors'); near(((0.2 * 5) / 3) / 0.87, 0.38, 0.004);
  const r = run(V.tagViz), t = r({ show: 'weigh', 'weight θ': 0 }); assert.match(t, /1\.6 standard errors away: \*\*possible/); assert.match(t, /fit best at θ ≈ 0\.30.*gives 0\.35 and 2\.0\. \*\*Whether θ = 0 is excluded depends/); for (let e = 80; e <= 250; e += 5) r({ 'price elasticity': e / 100 });
});
test('8.7 readouts at the ends', () => {
  const r = run(V.tagViz); for (const h of ['one', 'two', 'three']) for (const e of [0.8, 1, 1.59, 1.6, 2.5]) r({ comparison: h, 'price elasticity': e }); assert.match(r({ comparison: 'three', 'price elasticity': 1.59 }), /0\.35 ± 0\.18.*“Fully felt” is excluded; “ignored” lies just outside/s);
  r({ show: 'weigh' }); for (const t of [0, 0.35, 1]) for (const x of [0, 0.125, 7.375, 25]) for (const e of [0.8, 1.59, 2.5]) for (const f of [true, false]) r({ 'weight θ': t, 'sales tax': x, 'price elasticity': e, 'print the total': f }); const fit = (t) => r({ 'weight θ': t, 'price elasticity': 1.59, 'sales tax': 7.375, 'print the total': false }); assert.match(fit(0.35), /a good fit/); assert.match(fit(0), /possible/); assert.match(fit(1), /a poor fit/); assert.match(fit(0.35), /feels \\\$4\.10 and pays \\\$4\.30: 20 cents/);
});
test('8.8: when no single cut helps, the readout says which way', () => {
  const r = run(V.sludgeViz); r.buttons['every step'](); for (const [s, p] of [[30, 5], [30, 10], [20, 8], [5, 8], [5, 5], [0, 5]]) { const t = r({ 'lost at every': s, patience: p }); assert.match(t, /no single cut helps.*Several steps must go/); assert.doesNotMatch(t, /friction needs/); }
  r.buttons['about as easy as joining'](); assert.match(r({ 'lost at every': 0, patience: 500 }), /friction needs impatience/); const before = r.shares['steps taken out'].get().length; r({ step: 9 }); r.buttons['take it out or put it back'](); assert.equal(r.shares['steps taken out'].get().length, before - 1);
  r({ show: 'forget', 'subscription service': 6 }); assert.match(r.legend(), /customers of whom 50% decide in a given month/);
});
test('8.8 readouts at the ends', () => {
  const r = run(V.sludgeViz); for (const b of Object.keys(r.buttons)) { r.buttons[b](); for (const s of [0, 5, 30]) for (const p of [5, 30, 500]) r({ 'lost at every': s, patience: p }); } for (let y = 12.1; y > 0; y -= 1) r.stages[0].click(0.5, y); r.shares['steps taken out'].set([...V.JOIN, ...V.LEAVE].map((s) => s.name)); assert.match(r(), /one click ends it/);
  for (const w of D.AID.map((a) => a.key)) for (const l of [0, 10, 28, 70]) r({ show: 'cut', outcome: w, guess: l }); for (let i = 0; i < 10; i++) for (const m of [1, 6, 24]) for (const on of [true, false]) r({ show: 'forget', 'subscription service': i, 'every …': m, customers: on }); assert.match(r({ customers: true, 'every …': 6 }), /a cut of \*\*45%/);
});
