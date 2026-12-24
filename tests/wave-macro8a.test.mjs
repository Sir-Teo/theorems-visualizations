import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/macro/ch08a.model.shared.js';
import { PEAKS, US, VINTAGES } from '../content/macro/ch08.data.shared.js';
import { levels } from '../content/macro/ch07c.model.shared.js';
import { neutral } from '../content/macro/ch05.shared.js';
import chapter from '../content/macro/ch08.js';
import syllabus from '../content/macro/syllabus.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
const COLOURS = new Set(['accent', 'blue', 'orange', 'green', 'red', 'gold', 'purple', 'teal', 'pink', 'ink', 'muted', 'faint', 'grid']);
/** Runs a view without a browser: numbers given to a stage must be finite, colours must be palette names and must stand in the legend. */
function mount(viz) {
  const controls = [], shares = {}, used = new Set(); let draw, read, rows = [];
  const stage = () => { const real = { el: { style: {} }, setView(x, y) { for (const q of [...x, ...y]) assert.ok(Number.isFinite(q)); assert.ok(x[1] > x[0] && y[1] > y[0]); }, handle: (x, y) => ({ x, y, dragging: false, set(p, q) { assert.ok(Number.isFinite(p) && Number.isFinite(q)); this.x = p; this.y = q; } }), clip: (f) => f(), heat() {}, contour() {}, setTicks() {}, setTitle() {}, setLabels() {} };
    return new Proxy(real, { get: (t, k) => t[k] ?? ((...a) => { for (const q of a.flat(3)) { if (typeof q === 'number') assert.ok(Number.isFinite(q), `${String(k)} got ${q}`); if (q && typeof q === 'object' && real.el.style.display !== 'none') for (const c of [q.color, q.fill]) if (c) { assert.ok(COLOURS.has(c), c); used.add(c); } } }) }); };
  const add = (label, value, o = {}) => { const c = { label, value, el: {}, set(x) { this.value = x; o.onChange?.(x); }, ...o }; controls.push(c); return c; };
  const v = { stage, select: (l, options, value) => add(l, value, { options: options.map((q) => q.value ?? q) }), slider: (l, min, max, value, o) => add(l, value, { min, max, fmt: o?.fmt, onChange: o?.onChange }), toggle: (l, value) => add(l, value, { options: [true, false] }), button: (l, f) => add(l, null, { press: f }), legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, shareState: (k, o) => { shares[k] = o; }, invalidate() {} };
  viz(v); const by = (l) => { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  return { controls, shares, by, rows: () => rows, run(o = {}) {
    for (const [l, x] of Object.entries(o)) by(l).set(x); used.clear(); draw(); const s = read(); assert.ok(s && !/NaN|undefined|null\b|Infinity|−0(\.0+)?(?![\d.])/.test(s), s); assert.ok(s.replace(/\*\*/g, '').length <= 300, `${s.length}: ${s}`);
    const names = new Set(rows.map((r) => r[0])); for (const c of used) assert.ok(names.has(c) || c === 'grid' || c === 'muted', `${c} drawn but not in the legend`); for (const c of names) assert.ok(used.has(c) || rows.some((r) => r[0] === c && /share of the push/.test(r[1])) || c === 'gold', `${c} in the legend but not drawn`); return s; } };
}
/** Every option, every slider at both ends and in the middle, one and two at a time. */
function sweep(viz, seen = () => {}) { const c = mount(viz), mode = c.controls[0], modes = mode.options; let n = 0;
  for (const m of modes) { const probe = mount(viz); probe.by('show').set(m); probe.run(); const live = probe.controls.filter((q) => q.label !== 'show' && !q.el.hidden && !q.press), values = (q) => q.options ?? [q.min, q.max, q.value, q.min + Math.round((q.max - q.min) / 3)];
    // choices may reveal more controls, so all controls are tried in pairs; hidden ones do no harm
    const list = probe.controls.filter((q) => q.label !== 'show' && !q.press).map((q) => q.label); void live;
    for (let i = 0; i < list.length; i++) for (let j = i; j < list.length; j++) { const d = mount(viz); d.by('show').set(m); const a = d.controls.find((q) => q.label === list[i]), b = d.controls.find((q) => q.label === list[j]); for (const x of values(a)) for (const y of i === j ? [null] : values(b)) { a.set(x); if (y !== null) b.set(y); seen(d.run(), d, m); n++; } } }
  return n; }
const item = (n) => chapter.items.find((q) => q.num === n), wave = (i) => M.quarter(US, i);

test('entries keep the frozen fields of the syllabus', () => {
  const plan = syllabus.chapters.find((c) => c.n === 8); assert.equal(chapter.title, plan.title);
  for (const p of plan.items.slice(0, 4)) { const it = item(p.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); for (const d of p.deps) assert.ok(it.deps.includes(d)); for (const r of p.refs) assert.ok(it.refs.some((q) => q.startsWith(r)), r); }
});

test('8.1: every point solves both markets and agrees with 7.9', () => {
  for (const P of [0.5, 0.8, 1, 1.25, 2]) { const d = M.demand(P), q = levels({ M: 500 / P }); near(d.Y, q.Y, 1e-9); near(d.i, q.r, 1e-9); near(d.Y, 550 + 0.75 * d.Y - 20 * d.i, 1e-9); near(500 / P, 0.5 * d.Y - 20 * d.i, 1e-9); }
  near(M.demand(0.8).Y, 1566.67, 0.01); for (const P of [0.4545, 0.4, 0.3]) near(M.demand(P).Y, 2200, 0.2); near(M.elasticity(20), -10 / 21); assert.ok(M.elasticity(1) < -0.96 && M.elasticity(1) > -1);
  near(M.demand(0.8, { D: 100 }).Y, 1533.33, 0.01); for (const [e, y] of [[-2, 1513.33], [-5, 1433.33], [-6.25, 1400]]) near(M.demand(0.8, { e }).Y, y, 0.01); for (const M2 of [300, 700]) near(M.demand(M2 / 500, { M: M2 }).Y, 1400);
});
test('8.1: the price levels that give 1400 are found by a blind search too', () => {
  const some = (o) => { const out = []; let old = null; for (let i = 0; i <= 60000; i++) { const x = 0.02013 + i * 0.0005, y = M.demand(1 / x, o).Y - 1400; if (old !== null && old * y < 0) out.push(1 / (x - 0.00025)); old = y; } return out; };
  for (const A of [300, 340, 410, 450, 550, 600]) for (const q of [{}, { D: 100 }, { D: 220 }, { D: 240 }, { D: 600 }, { w: 0.05 }, { w: 0.1 }, { e: -5 }, { e: 4 }, { b: 0 }, { b: 0, D: 60 }]) { const o = { A, ...q }, r = M.pricesFor(1400, o), s = some(o); if (r.all) continue; const a = r.at.filter((p) => p > 0.034 && p < 49); assert.equal(a.length, s.length, JSON.stringify([o, r.at, s])); a.forEach((p, i) => near(p, s[i], 2e-3 * p)); const [lo, hi] = M.reach(o); for (const p of [0.05, 0.3, 0.7, 1, 5, 500]) { const y = M.demand(p, o).Y; assert.ok(y >= lo - 1e-6 && y <= hi + 1e-6, JSON.stringify([o, p, y, lo, hi])); } assert.equal(r.at.length > 0, lo < 1400 && hi > 1400); }
  near(M.pricesFor(1400, { A: 450 }).at[0], 5 / 6); assert.deepEqual(M.pricesFor(1400, { A: 300 }), { at: [], all: null }); near(M.reach({ A: 300 })[1], 1200); for (const [o, most, limit] of [[{ A: 450, D: 600 }, 1400, true], [{ A: 300 }, 1200, false], [{ A: 450, D: 260 }, 1392.16, false], [{ A: 450, D: 500 }, 1266.67, false], [{ A: 300, b: 0, D: 20 }, 1280, true]]) { const r = M.reach(o); near(r[1], most, 0.01); assert.equal(r[2], limit); assert.equal([0.3, 0.5, 0.7, 0.8, 2, 1e3, 1e6].every((p) => M.demand(p, o).Y < r[1] - 1e-9) && M.demand(1e6, o).Y > r[1] - 0.01, limit); } near(M.pricesFor(1400, { A: 300, w: 0.05 }).at[0], 0.5); near(M.pricesFor(1400, { A: 350 }).all[1], 5 / 7); assert.deepEqual(M.pricesFor(1400, { A: 350, b: 0 }).all, [0, Infinity]);
  for (const D of [20, 100, 180, 220]) assert.ok(M.pricesFor(1400, { A: 450, D }).at.length); for (const D of [260, 300, 400, 600]) assert.equal(M.pricesFor(1400, { A: 450, D }).at.length, 0, String(D));
});

test('8.2: money moves only prices if wages follow; the constants of 5.5', () => {
  for (const m of [0.7, 1, 1.1, 1.5]) { const q = M.supply({ m }), n = neutral(m); near(q.Y, n.Y); near(q.P, n.P, 1e-9); near(q.real, 1); near(q.y, 1); }
  for (const pass of [0, 0.5, 0.9]) for (const f of [{}, { a: 1.2, k: 0.8, l: 1.1 }]) for (const m of [0.7, 1.5]) { const q = M.supply({ m, pass, ...f }); near(q.p * q.y, m, 1e-9); near(q.W * q.hours, q.p * q.y, 1e-9); near(q.y, (f.a ?? 1) * (f.k ?? 1) ** 0.3 * q.hours ** 0.7, 1e-9); assert.equal(q.y > q.star, m > 1); }
  near(M.supply({ a: 1.1 }).y, 1.1); near(M.supply({ k: 1.1 }).y, 1.029, 1e-4); near(M.supply({ l: 1.1 }).y, 1.069, 1e-4); near(M.supply({ m: 1.2, pass: 0 }).hours, 1.2);
});
test('8.2: numbers of the record quoted in the text', () => {
  assert.equal(US.gdp.length, 319); assert.equal(US.potential.length, 319); assert.equal(US.deflator.length, 319); assert.equal(M.nameOf(US, 318), '2026Q3');
  for (const [q, g] of [['1966Q1', 6.1], ['1973Q1', 3.9], ['1982Q4', -7.3], ['2020Q2', -8.8], ['2005Q1', 0.9]]) near(M.gap(US, wave(q)), g, 0.05);
  const all = US.gdp.map((_, i) => M.gap(US, i)).filter((g) => g !== null); near(all.reduce((s, x) => s + x) / all.length, 0, 0.05); near(Math.max(...all), M.gap(US, wave('1966Q1'))); near(all.filter((g) => g > 0).length / all.length, 0.51, 0.006);
  for (const [w, g] of [['2007', 36.3], ['2009', 31.8], ['2014', 25.1], ['now', 24.1]]) near(M.since2005(US, VINTAGES, w, 47).potential - 100, g, 0.05); near(M.since2005(US, VINTAGES, 'now', 47).actual - 100, 21.8, 0.05);
  for (const [w, g] of [['2007', -8.7], ['2009', -7.8], ['2014', -6.7]]) near(M.since2005(US, VINTAGES, w, 17).change, g, 0.05); const c = ['2007', '2009', '2014', 'now'].map((w) => M.since2005(US, VINTAGES, w, 47).change); assert.ok(c.every((x, i) => !i || x > c[i - 1]));
});

test('8.3: the average of the firms is the curve', () => {
  for (const s of [0, 0.05, 0.5, 0.95, 1]) for (const a of [0.05, 0.5, 1]) for (const known of [0, 0.3, 1]) for (const m of [-10, 7]) { const r = M.push({ s, a, m, known }); near(s * r.pe + (1 - s) * r.wish, r.p, 1e-9); near(r.p + r.y, m, 1e-9); if (known === 1 || s === 0) near(r.y, 0); }
  for (const [s, k] of [[0.2, 2], [0.25, 1.5], [0.5, 0.5], [0.75, 1 / 6], [0.9, 1 / 18]]) near(M.slopeOf(s, 0.5), k); for (const [s, y] of [[0.2, 3.33], [0.5, 6.67], [0.75, 8.57], [0.9, 9.47]]) near(M.push({ s, a: 0.5, m: 10 }).y, y, 0.01); near(M.slopeOf(0.25, 0.1), M.slopeOf(0.5, 0.3)); near(M.realShare(0.5, 0.5), 2 / 3);
});
test('8.3: both time paths solve their own equations', () => {
  for (const [l, a, ahead] of [[0.25, 0.1, 0], [0.25, 0.1, 8], [0.9, 1, 4], [0.05, 0.05, 8], [0.5, 0.6, 3]]) { const m = -10, rows = M.overTime({ l, a, m, ahead, last: 400 }), p = (key, t) => (t < -ahead ? 0 : rows[t + ahead + 1][key].p), at = (t) => (t >= 0 ? m : 0);
    for (let t = -ahead; t < 60; t++) { // Calvo: the reset price is the discounted mean of all wanted prices to come, solved here by brute force
      let x = 0, w = l; for (let j = 0; j < 330; j++) { x += w * ((1 - a) * p('price', t + j) + a * at(t + j)); w *= 1 - l; } x += (w / l) * m; near(p('price', t), l * x + (1 - l) * p('price', t - 1), 2e-3);
      const know = 1 - (1 - l) ** (t + ahead + 1); near(p('info', t), know * ((1 - a) * p('info', t) + a * at(t)), 1e-9); } }
  const r = M.overTime({ l: 0.25, a: 0.1, m: -10 }); assert.equal(M.peakOf(r, 'info').t, 7); assert.equal(M.peakOf(r, 'price').t, 0); near(M.peakOf(r, 'info').info.d, -0.797, 1e-3); near(M.peakOf(r, 'price').price.d, -0.872, 1e-3); assert.equal(M.peakOf(M.overTime({ l: 0.9, a: 0.1, m: -10 }), 'info').t, 0);
  const q = M.overTime({ l: 0.25, a: 0.1, m: -10, ahead: 8 }); for (const row of q.filter((z) => z.t < 0 && z.t >= -8)) { assert.ok(row.price.y > 0); near(row.info.y, 0); }
});

test('8.4: the gap shrinks by 1/(1 + k); other rules; scars', () => {
  for (const k of [0.1, 0.5, 2]) M.dynamics({ m: 10, k }).slice(1).forEach((r) => { near(r.gap, 10 / (1 + k) ** (r.t + 1), 1e-9); near(r.p + r.y, 10, 1e-9); near(r.p, r.pe + k * r.gap, 1e-9); });
  M.dynamics({ m: 10, k: 0.5, rule: 'trend' }).slice(1, 10).forEach((r, i) => near(r.gap, [6.67, 2.22, -1.48, -3.46, -3.62, -2.52, -0.95, 0.41, 1.19][i], 0.006)); for (const k of [0.1, 2]) near(M.dynamics({ m: 10, k, rule: 'trend', n: 600 }).at(-1).y, 0, 1e-6); for (const r of M.dynamics({ m: 10, k: 0.5, rule: 'known' })) near(r.y, 0);
  for (const [e, y] of [[0.05, -0.91], [0.1, -1.67], [0.2, -2.86]]) { near(M.scarEnd(-10, 0.5, e), y, 0.005); near(M.dynamics({ m: -10, k: 0.5, scar: e, n: 300 }).at(-1).star, M.scarEnd(-10, 0.5, e), 1e-9); near(M.dynamics({ m: -10, k: 0.5, scar: e, oneWay: true, n: 300 }).at(-1).star, M.scarEnd(-10, 0.5, e, true), 1e-9); } near(M.dynamics({ m: 10, k: 0.5, scar: 0.2, oneWay: true, n: 300 }).at(-1).star, 0);
});
test('8.4: with a floor under the rate the return can fail', () => {
  M.falling(450).slice(1, 6).forEach((r, i) => near(r.Y, [1293, 1315, 1333, 1347, 1358][i], 0.6)); const f = M.falling(330); f.slice(1, 7).forEach((r, i) => near(r.Y, [1167, 1218, 1259, 1292, 1318, 1320][i], 0.6)); assert.equal(f.find((r) => r.t === 4).held, false); f.filter((r) => r.t >= 5).forEach((r) => near(r.Y, 1320, 1e-9)); assert.ok(f.every((r, i) => !i || r.P < f[i - 1].P)); near(f[1].P, 0.917, 1e-3);
  for (let A = 300; A <= 340; A += 10) assert.ok(M.falling(A, 400).every((r) => r.t < 0 || r.Y < 1400 - 30)); for (const A of [350, 360, 500, 600]) near(M.falling(A, 400).at(-1).Y, 1400, 2);
});
test('8.4: the recessions quoted in the text', () => {
  const r = M.recovery(US, '2007Q4', 10, 32); near(r.at(32).off, -11.3, 0.05); near(r.at(32).gap, -1.1, 0.05); const back = (y) => { const q = M.recovery(US, '1981Q3', y, 32); return q.rows.find((z) => z.x > 5 && z.off >= 0)?.x; }; assert.equal(back(10), 16); assert.equal(back(20), undefined);
  const q = M.recovery(US, '1981Q3', 10, 32).at(5); near(q.y, 97.5, 0.05); near(q.price, 7.05, 0.01); assert.equal(M.recovery(US, '2019Q4', 10, 32).last, 27);
  for (const [p, t] of PEAKS) for (let y = 3; y <= 20; y++) { const z = M.recovery(US, p, y, 32), low = wave(t) - wave(p); assert.ok(z.at(low).off < 0 && z.at(low).gap < 0); }
});

test('all four views stay true at the ends and in pairs of settings', () => {
  for (const it of chapter.items) { const said = new Set(), n = sweep(it.viz, (s) => said.add(s)); assert.ok(n > 500, `${it.num} ${n}`); if (process.env.SAY) for (const s of [...said].filter((_, i) => i % Number(process.env.SAY) === 0)) console.log(it.num, s.replace(/\n/g, ' // ')); }
});
test('the steps promised in the captions', () => {
  let c = mount(item('8.1').viz); assert.match(c.run({ 'price level P': 0.45 }), /vertical/); c = mount(item('8.1').viz); assert.match(c.run({ show: 'rescue' }), /133 short of/); assert.match(c.run({ 'try a price': 0.83 }), /1400 needs \*\*P ≈ 0.83\*\*/); assert.match(c.run({ 'fixed spending': 300 }), /No price level\*\* gives 1400\. The most any P can bring is 1200/); assert.match(c.run({ 'add to': 'wealth' }), /P ≈ 0.50/); assert.match(c.run({ 'fixed spending': 450, 'add to': 'debt' }), /P ≈ 0.80\*\* or \*\*P ≈ 0.50/); assert.match(c.run({ 'debt weight': 240 }), /1400 needs/); assert.match(c.run({ 'debt weight': 260 }), /No price level.*The most/); assert.match(c.run({ 'debt weight': 600 }), /No price level\*\* gives 1400\. Output stays below 1400, however high P is\./);
  c = mount(item('8.3').viz); assert.match(c.run({ show: 'map', 'response a of the wanted price to output': 0.3 }), /Two different economies, one curve/); assert.match(c.run({ show: 'time' }), /quarter 0 .*quarter 7/); assert.match(c.run({ announced: 8 }), /output is \+3\.7% and 0\.0%/);
  c = mount(item('8.4').viz); assert.match(c.run({ show: 'fail', 'period reached': 5 }), /\*\*1320\*\*/); assert.match(c.run({ 'period reached': 4 }), /\*\*1318\*\*/); assert.match(c.run({ 'fixed spending': 450 }), /back towards 1400/); assert.match(c.run({ 'what stands': 'scar' }), /1\.7% lower/); assert.match(c.run({ 'potential follows': 'one', 'spending changes by': 10 }), /leave no mark/); assert.match(c.run({ show: 'record' }), /11\.3% below\*\* its earlier trend and \*\*1\.1% below/);
});
