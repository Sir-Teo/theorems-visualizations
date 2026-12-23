import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/geog/ch09a.model.shared.js';
import { DENSITY, EDGE_1842, LEY_1842, RENT_1842, TAX_1842 } from '../content/geog/ch09.data.shared.js';
import { bidRentViz, crops, thunenViz, weberViz } from '../content/geog/ch09.viz.js';
import chapter from '../content/geog/ch09.js';

const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b} ± ${e}`);
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));

/** Run a view without a browser: controls by label, last readout and legend, drawn colours, handles. */
function mount(viz) {
  const C = {}, all = [], handles = [], buttons = {}; let draw, reader, legend, colors;
  const stage = () => { const st = { el: { style: {} } }, own = []; const visible = () => st.el.style.display !== 'none';
    return new Proxy(st, { get: (t, k) => (k in t ? t[k] : k === 'handle' ? (x, y, o) => { const h = { x, y, color: o.color, constrain: o.constrain, visible: true, set(a, b) { assert.ok(Number.isFinite(a) && Number.isFinite(b)); this.x = a; this.y = b; } }; handles.push(h); own.push(h); return h; } : (...a) => {
      const flat = (x) => { if (typeof x === 'number') assert.ok(!Number.isNaN(x), `NaN in ${String(k)}`); else if (Array.isArray(x)) x.forEach(flat); else if (x && typeof x === 'object') ['color', 'fill'].forEach((q) => typeof x[q] === 'string' && visible() && colors.add(x[q])); }; if (k === 'raster') { for (const [x, y] of [[0.5, 0.5], [1, 2], [-3, 4], [12, 1]]) { const q = a[0](x, y); if (q) q.forEach((z) => assert.ok(Number.isFinite(z))); } } else if (k === 'contour') assert.ok(Number.isFinite(a[0](20, 20))); else a.forEach(flat); }) }); };
  const add = (label, value, extra = {}) => { const c = { label, value, el: { hidden: false }, set(x) { this.value = x; }, ...extra }; all.push(c); C[label] = c; return c; };
  viz({ slider: (l, a, b, x, o = {}) => add(l, x, { a, b, o }), toggle: (l, x) => add(l, x, { options: [false, true] }), select: (l, o, x) => add(l, x, { options: o.map((z) => z.value ?? z) }), button: (l, f) => { buttons[l] = f; return add(l, 0); }, stage, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { reader = f; }, rgb: () => [1, 2, 3, 1], ramp: () => [1, 2, 3] });
  return { C, all, handles, buttons, run(set = {}) { for (const [k, x] of Object.entries(set)) { assert.ok(C[k], k); C[k].value = x; } colors = new Set(); draw(); handles.forEach((h) => h.visible && colors.add(h.color)); const s = reader(); assert.ok(s.length > 40 && !/NaN|undefined|Infinity|null|object|--|−−|-\d/.test(s), s); return s; }, legend: () => legend, colors: () => colors };
}
/** All corners of the visible slider box, in every option: readouts stay sound and nearly every legend colour is drawn. */
function sweep(viz, skip = () => false) {
  const v = mount(viz); let count = 0; v.run();
  const go = (names) => { if (names.length) { const c = v.C[names[0]]; for (const x of c.options ?? [c.a, (c.a + c.b) / 2, c.b]) { c.value = c.o?.int ? Math.round(x) : x; go(names.slice(1)); } return; } v.run(); count++; for (const [color, label] of v.legend()) if (!skip(label)) assert.ok(v.colors().has(color), `${label}: ${color} not drawn; ${JSON.stringify(v.all.map((c) => c.value))}`); };
  for (const m of v.C.show.options) { v.run({ show: m }); const names = v.all.filter((c) => !c.el.hidden && c.label !== 'show' && (c.options || c.o)).map((c) => c.label); go(names); } return count;
}

test('9.1: his printed prices, rents, ring limits and tax table follow from the formulas', () => {
  [1500, 1313, 1136, 968, 809, 656, 512, 374, 242, 116].forEach((p, i) => near(1000 * M.farmPrice(5 * i), p, 1.6)); for (const x of [0, 10, 40]) near((273 - 5.5 * x) / (182 + x), M.farmPrice(x), 0.002);
  for (const [x, r] of RENT_1842) near(M.rentOf(M.ley(8), M.farmPrice(x)), r, 3, `rent at ${x}`); assert.equal(M.ley(10).grain, 1710); assert.equal(M.ley(10).cost, 747); near(M.threeField(10).grain, 1000, 0.5); near(M.threeField(10).cost, 381, 0.5);
  for (const y of Object.keys(EDGE_1842)) near(M.grainRings(+y).edge, EDGE_1842[y], 0.1); for (const y of Object.keys(LEY_1842)) near(M.grainRings(+y).ley, LEY_1842[y], 0.1);
  for (const [t, area, r] of TAX_1842) { near(M.taxedArea(10, t), area, 2); near(M.revenue(10, t), r, 1.5); } near(M.bestTax(10), 0.47, 0.002); says('9.1', '0.47 taler'); for (const [t, x] of [[0.15, 31.7], [0.6, 20.9], [0.75, 16.1], [0.9, 10.4]]) near(M.grainRings(10, 1.5 - t).edge, x, 0.25);
  for (const b of [0.4, 0.9]) for (const a of [1, 1.5]) near(M.farmPrice(M.distanceAt(b, a), a), b, 1e-12);
});
test('9.1: order of the rings is the order of steepness', () => {
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 400; i++) { const B = Array.from({ length: 4 }, () => ({ a: 100 + 900 * rnd(), k: 1 + 30 * rnd() })), z = M.zones(B).filter((q) => q.who >= 0); for (let j = 1; j < z.length; j++) assert.ok(B[z[j - 1].who].k > B[z[j].who].k); near(z.at(-1).to, Math.max(...B.map((b) => b.a / b.k)), 1e-9); }
  assert.deepEqual(M.zones(crops(12, 45, 1.6)).map((q) => q.who), [0, 1, 2, -1]); const outside = M.zones(crops(12, 45, 0.2)); assert.equal(outside[0].who, 0); // cheap freight and high price: alone
  const low = M.zones(crops(12, 30, 0.6)).map((q) => q.who); assert.deepEqual(low, [1, 0, 2, -1]); assert.deepEqual(M.zones(crops(12, 45, 0.6)).map((q) => q.who), [0, -1]); // highest yield, second ring
});
test('9.1: cheapest way with a river, against brute force', () => {
  for (const [x, y] of [[40, 12], [5, 30], [-50, 3], [100, 5], [0, 9]]) for (const k of [0.1, 0.5, 0.9, 1]) { let best = Math.hypot(x, y); for (let s = 0; s <= 1000; s++) { const q = (x * s) / 1000; best = Math.min(best, k * Math.abs(q) + Math.hypot(x - q, y)); } near(M.cartMiles(x, y, k).miles, best, 0.01); }
  near(M.cartMiles(100, 5, 0.1).miles, 15, 0.03); assert.ok(M.cartMiles(100, 0, 0.1).miles - 10 < 1e-9); // his two examples
  for (const k of [0.1, 0.4, 0.8]) { const p = M.reach(1, k, 4000); let a = 0; p.forEach((q, i) => { const n = p[(i + 1) % p.length]; a += (q[0] * n[1] - n[0] * q[1]) / 2; }); near(Math.abs(a) / Math.PI, M.reachGain(k), 1e-4); p.slice(0, 5).forEach((q) => near(M.cartMiles(q[0], q[1], k).miles, 1, 1e-9)); } near(M.reachGain(0.1), 6.4, 0.01); near(M.reachGain(1), 1, 1e-12); says('9.1', '6.4 times');
});
test('9.2: exact point, corner test and Weiszfeld agree', () => {
  let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, W1 = [1, 1, 1]; let inside = 0;
  for (let i = 0; i < 300; i++) { const A = [0, 1, 2].map(() => [100 * rnd(), 70 * rnd()]), w = [0.1 + 3 * rnd(), 0.1 + 3 * rnd(), 1], b = M.leastCost(A, w), K = M.haul(A, w, b.p); for (let j = 0; j < 40; j++) assert.ok(M.haul(A, w, [100 * rnd(), 70 * rnd()]) >= K - 1e-9); for (const [x, y] of [[0.01, 0], [0, 0.01], [-0.01, 0], [0, -0.01]]) assert.ok(M.haul(A, w, [b.p[0] + x, b.p[1] + y]) >= K - 1e-9); if (b.corner < 0) { inside++; near(M.pull(A, w, b.p).size, 0, 1e-6); } }
  assert.ok(inside > 40); const wide = (d) => [[0, 0], [5, 0], [7 * Math.cos((d * Math.PI) / 180), 7 * Math.sin((d * Math.PI) / 180)]]; assert.equal(M.winner(wide(119), W1), -1); assert.equal(M.winner(wide(121), W1), 0); near(M.pull(wide(119), W1, [0, 0]).size, 1.015, 0.001); near(M.pull([[0, 0], [10, 0], [3, 7]], W1, [0, 0]).size, 1.6697, 1e-4);
  const m = (d) => { const [a, b, c] = wide(d); return M.winner([b, c, a], [0.6, 0.6, 1]); }; assert.equal(m(67), -1); assert.equal(m(67.2), 2); near(2 * Math.acos(1 / 1.2) * 180 / Math.PI, 67.1, 0.05); says('9.2', '67.1°');
  assert.equal(M.leastCost([[0, 0], [10, 0], [4, 0]], W1).corner, 2); assert.equal(M.leastCost([[5, 5], [5, 5], [9, 9]], [0.6, 0.6, 1]).corner, 0); // on a line; two places at one spot
});
test('9.2: steps never raise the cost; Kuhn’s bad start; the way off a place', () => {
  const w = Array(6).fill(1), at = (x) => [50 + 20 * x, 35], d = (p) => Math.hypot(p[0] - 50, p[1] - 35) / 20; near(M.badStart, 1.62139, 1e-5); const stuck = M.walk(M.KUHN, w, at(M.badStart), 50, false).at(-1); near(stuck[0], 70, 1e-6);
  const p = M.walk(M.KUHN, w, at(1.6213), 60, false); near((p[1][0] - 50) / 20, 0.99988, 1e-5); assert.ok(d(p[10]) > 0.5 && d(p[20]) < 0.02 && d(p[40]) < 1e-6, `${d(p[10])} ${d(p[20])}`); assert.ok(d(M.walk(M.KUHN, w, at(1), 60, true).at(-1)) < 1e-6);
  for (const s of [[80, 55], [12, 12], [88, 18]]) for (const v of [[1.2, 0.8, 1], [0.5, 0.6, 1]]) { const A = [[12, 12], [88, 18], [40, 60]], q = M.walk(A, v, s, 200, true); for (let i = 1; i < q.length; i++) assert.ok(M.haul(A, v, q[i]) <= M.haul(A, v, q[i - 1]) + 1e-9); near(M.haul(A, v, q.at(-1)), M.haul(A, v, M.leastCost(A, v).p), 1e-6); }
});
test('9.11: two groups, brute check of the envelope and of land used', () => {
  const g = [{ n: 3e5, s: 200, t: 300 }, { n: 3e5, s: 600, t: 500 }], c = M.twoGroups(g, 1, 0); near(Math.PI * c.x1 ** 2, 60, 1e-9); near(Math.PI * c.x2 ** 2, 240, 1e-9); near(c.bid(0, c.x1), c.bid(1, c.x1), 1e-9); near(c.bid(1, c.x2), 1, 1e-9);
  for (let x = 0; x < c.x2; x += 0.1) assert.equal(c.bid(0, x) > c.bid(1, x), x < c.x1); const u = M.twoGroups(g, 1, 1); assert.ok(u.bid(0, 0) > u.bid(1, 0)); // decreed order is outbid
  near((c.bid(0, 1) - c.bid(0, 2)) * 200, 300, 1e-9); // one km more: 300 of travel, 300 less for the plot
});
test('9.11: density fits against the values of the fact file, and Clark', () => {
  const want = { Chicago: [9075, 0.064, 0.9], 'New York': [24767, 0.086, 0.99], 'Los Angeles': [6557, 0.041, 0.78], Boston: [6250, 0.083, 0.89], Houston: [2464, 0.037, 0.92], Atlanta: [1854, 0.039, 0.8] }; for (const [k, [D, b, r]] of Object.entries(want)) { const f = M.fitDecay(DENSITY[k], 0, 40); near(f.D0, D, 1); near(f.b, b, 6e-4); near(f.r2, r, 0.006); }
  for (const k of Object.keys(DENSITY)) { assert.equal(DENSITY[k].length, 20); for (let a = 0; a <= 10; a += 2) for (let b = 20; b <= 40; b += 2) { const f = M.fitDecay(DENSITY[k], a, b); assert.equal(f.n, (b - a) / 2); assert.ok(f.b > 0); } }
  near(M.CLARK[0].b, 0.28, 0.001); near(M.CLARK[1].b, 0.19, 0.004); const flat = DENSITY.Chicago.slice(1, 7); assert.ok(Math.min(...flat) > 5400 && Math.max(...flat) < 6550); says('9.11', '2 to 14 km');
});
test('views: every control corner gives a sound readout, and legends name drawn colours', () => {
  assert.ok(sweep(thunenViz) >= 39); assert.ok(sweep(weberViz, (l) => /cost 2, 10/.test(l) || /weights that put/.test(l) || l === 'plant in between') > 40); assert.ok(sweep(bidRentViz, (l) => /offices|shops|homes/.test(l)) > 60);
});
test('9.11: bent city: the winner is the highest bid, and areas match exact circles', () => {
  for (const e of ['none', 'ring', 'twin']) for (let x = -20; x < 30; x += 1.7) for (const y of [0, 3, 11]) { const B = M.bids(x, y, e, 12, 0.6, 1.3), top = Math.max(...B), w = M.takes(x, y, e, 12, 0.6, 1.3); assert.equal(w, top > M.FARM ? B.indexOf(top) : -1); }
  const got = (extra, set = {}) => { const v = mount(bidRentViz), s = v.run({ show: 'bend', 'besides the centre': extra, ...set }); return [...s.matchAll(/(?:offices|shops|homes) about ([\d,]+)/g)].map((m) => +m[1].replace(/,/g, '')); }, P = Math.PI, z = M.zones(M.BIDDERS, M.FARM), r = z.map((q) => q.to);
  [r[0] ** 2, r[1] ** 2 - r[0] ** 2, r[2] ** 2 - r[1] ** 2].forEach((a, i) => near(got('none')[i], P * a, 1.5 + 0.01 * P * a));
  const o = 0.6 * 36 / 15, h = P * (r[0] ** 2 + (12 + o) ** 2 - (12 - o) ** 2); near(got('ring')[0], h, 0.02 * h);
});
test('views: special states', () => {
  const t = mount(thunenViz); assert.match(t.run({ 'yield of the soil (grains harvested per grain sown)': 5, 'tax on grain (taler per Scheffel)': 1 }), /no field pays/); assert.match(t.run({ 'tax on grain (taler per Scheffel)': 0 }), /ley farming pays nowhere best\. He printed 13\.3/);
  t.run({ show: 'river' }); for (const [x, y] of [[0, 0], [40, 0], [-58, 32], [0, 20], [3, 32]]) for (const k of [0.1, 0.5, 1]) { t.handles[0].set(x, y); t.run({ 'freight on the line, compared with a cart': k }); } assert.match(t.run(), /At equal freight the line gives no gain/);
  const w = mount(weberViz), [A, B, C, knot, start] = w.handles; w.buttons['let the knot slide to rest'](); assert.match(w.run(), /nothing is left over/); knot.set(12, 12); assert.match(w.run(), /pulled away/); assert.match(w.run({ 'ore per tonne of product (t)': 3 }), /the corner holds/);
  w.run({ show: 'steps', 'ore per tonne of product (t)': 1.2 }); start.set(12, 12); assert.match(w.run(), /Stuck at the start/); assert.match(w.run({ 'test the corners first': true }), /fails the corner test/); assert.match(w.run({ 'ore per tonne of product (t)': 3 }), /at once/); assert.match(w.run({ 'test the corners first': false }), /After 40 steps|equals/);
  w.run({ places: 'six' }); w.buttons['take the bad start'](); assert.match(w.run(), /Stuck after step 1/); assert.match(w.run({ 'test the corners first': true }), /After 40 steps/); start.set(50, 35); w.run(); 
  w.run({ show: 'corner' }); for (const p of [[88, 18], [50, 15], [12.0001, 12]]) { C.set(...p); w.run(); } w.run({ show: 'pull' }); w.run({ show: 'steps', places: 'three' });
  const b = mount(bidRentViz); assert.match(b.run({ 'higher income: cost of commuting (per km and year)': 900 }), /equally steep/); assert.match(b.run({ 'higher income: cost of commuting (per km and year)': 1000 }), /higher income\*\* win/);
});
test('9.1: one unit of revenue for all soils, and the rings that are not drawn are named', () => {
  const Y = 'yield of the soil (grains harvested per grain sown)', T = 'tax on grain (taler per Scheffel)'; for (const y of [5, 7, 10]) for (const t of [0.1, 0.4]) near(M.revenue(y, t) / M.revenue(10, t), (M.grainRings(y, 1.5 - t).edge / M.grainRings(10, 1.5 - t).edge) ** 2, 1e-9);
  near(M.revenue(5, M.bestTax(5)), 11.5, 0.1); near(M.revenue(10, M.bestTax(10)), 236.5, 0.1); near(M.areaLeft(8, 0), 1, 1e-12);
  const v = mount(thunenViz); assert.doesNotMatch(v.run({ [Y]: 8, [T]: 0.85 }), /not drawn/); assert.ok(v.colors().has('pink')); assert.match(v.run({ [T]: 0.9 }), /not drawn/); assert.ok(!v.colors().has('pink')); assert.doesNotMatch(v.run({ [Y]: 5, [T]: 1.1 }), /not drawn/);
});
const ORE = 'ore per tonne of product (t)', COAL = 'coal per tonne of product (t)';
/** What core.js does with a handle in a reopened link: constrain once, without a drag. */
const reopen = (h) => h.set(...(h.constrain(h.x, h.y) ?? [h.x, h.y]));
test('9.2: a reopened link leaves the knot where it was; a drag still snaps', () => {
  const v = mount(weberViz), knot = v.handles[3]; let close = 0;
  for (let i = 2; i <= 60; i += 2) for (let j = 2; j <= 60; j += 2) { v.C[ORE].value = i / 20; v.C[COAL].value = j / 20; v.buttons['let the knot slide to rest'](); const p = [knot.x, knot.y]; if (v.handles.slice(0, 3).some((h) => { const d = Math.hypot(h.x - p[0], h.y - p[1]); return d > 1e-9 && d < 1.4; })) close++; reopen(knot); assert.deepEqual([knot.x, knot.y], p); } assert.ok(close > 0);
  v.run({ [ORE]: 0.3, [COAL]: 0.9 }); v.buttons['let the knot slide to rest'](); const before = v.run(); assert.match(before, /nothing is left over/); reopen(knot); assert.equal(v.run(), before);
  knot.dragging = true; assert.deepEqual(knot.constrain(40.5, 59.5), [40, 60]); knot.set(40, 60); knot.dragging = false; assert.match(v.run(), /pull with 1\.00\d+ t against 1\.00\d* t there: \*\*the knot is pulled away/);
});
test('9.2: corner texts: no false inequality, no wide angle, places cannot meet', () => {
  const v = mount(weberViz), [A, B] = v.handles; v.run({ show: 'corner' });
  B.dragging = true; assert.deepEqual(B.constrain(0, 0), [4, 8]); assert.deepEqual(B.constrain(12, 14), [B.x, B.y]); B.dragging = false; assert.deepEqual(B.constrain(12, 12), [12, 12]); // only a drag is held off
  for (const at of [[40, 60], [15, 60], [50, 15]]) { v.handles[2].set(...at); for (let i = 2; i <= 60; i += 3) for (let j = 2; j <= 60; j += 3) { const s = v.run({ [ORE]: i / 20, [COAL]: j / 20 }), m = s.match(/pull with ([\d.]+) t, no more than the ([\d.]+) t/); if (m) assert.ok(+m[1] <= +m[2], s); assert.doesNotMatch(s, /wide/); for (const q of s.matchAll(/([\d.]+) against ([\d.]+) t at the/g)) assert.ok(+q[1] > +q[2], s); } }
  A.set(4, 8); B.set(4, 8); assert.match(v.run({ [ORE]: 0.6, [COAL]: 0.6 }), /pull with 1\.00 t, no more than the 1\.20 t there/);
  const w = [1, 1, 1, 1, 1, 1], next = (x) => M.step(M.KUHN, w, [50 + 20 * x, 35], false)[0]; for (const x of [1.62139, 2.50497]) near(next(x), 70, 0.02); for (const x of [1.90586, 2.10278]) near(next(x), 50 + 20 * M.badStart, 0.01); says('9.2', 'some exact starts');
});
test('9.11: under the decree the outside bid always reads higher', () => {
  const v = mount(bidRentViz); for (let t = 100; t <= 2000; t += 20) for (let s = 200; s <= 1500; s += 20) for (const f of [0.2, 1, 4]) { const m = v.run({ 'higher income: cost of commuting (per km and year)': t, 'higher income: land per household (m²)': s, 'rent paid by farms (per m² and year)': f, 'swap the two groups by decree': true }).match(/would pay ([\d.]+) per m², but the residents there pay only ([\d.]+):/); if (m) assert.ok(+m[1] > +m[2], m[0]); }
});
test('9.11: what the text says of a ring road and a second centre, against a scan', () => {
  const v = mount(bidRentViz); v.run({ show: 'bend' });
  for (const e of ['ring', 'twin']) for (const d of [4, 5, 6, 9, 14, 20]) for (const f of [10, 20, 25, 40, 70, 100]) for (const c of [0.8, 1, 1.5, 2]) {
    const s = v.run({ 'besides the centre': e, 'its distance from the centre (km)': d, 'its pull, compared with the centre (%)': f, 'cost of travel (times the starting value)': c }), at = (x, y) => M.takes(x, y, e, d, f / 100, c); let runs = 0, prev = -1, same = true, round = at(d + 1e-4, 0) === at(-d - 1e-4, 0);
    for (let x = -60; x <= 60; x += 0.01) { const w = at(x, 0); if (w === 0 && prev !== 0) runs++; prev = w; if (w !== M.takes(x, 0, 'none', d, f / 100, c)) same = false; } for (let r = 0.0531; r < 40; r += 0.1317) if (at(r, 0) !== at(0.6 * r, 0.8 * r)) round = false;
    const tag = `${e} ${d} ${f} ${c}: ${s}`; assert.equal(/too weakly/.test(s), same, tag); assert.equal(/circles stay/.test(s), round, tag); if (!same) assert.equal(/merged/.test(s), runs === 1, tag);
  }
  assert.doesNotMatch(v.run({ 'besides the centre': 'ring', 'its distance from the centre (km)': 12, 'its pull, compared with the centre (%)': 60, 'cost of travel (times the starting value)': 1 }), /no longer tells/);
});
test('text: syllabus fields kept, every item complete', () => {
  assert.deepEqual(chapter.items.map((i) => [i.num, i.kind, i.deps.join()]), [['9.1', 'Model', 'geog-8.5'], ['9.2', 'Model', 'geog-1.4'], ['9.11', 'Model', 'geog-9.1']]); for (const i of chapter.items) for (const k of ['statement', 'idea', 'caption', 'scope', 'credit', 'viz']) assert.ok(i[k], `${i.num} ${k}`);
});
