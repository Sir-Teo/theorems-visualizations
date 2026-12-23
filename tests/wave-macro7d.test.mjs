import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/macro/ch07d.model.shared.js';
import { ESTIMATES, PRINTED, REGIMES, RESPONSE, SLACK, US, US_Q, WORLD, ZERO } from '../content/macro/ch07d.data.shared.js';
import chapter from '../content/macro/ch07-d.js';
import syllabus from '../content/macro/syllabus.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
/** Runs a view without a browser. Drawing does nothing, but every number given to a stage must be finite and every colour drawn in a line or mark must be a palette name. */
function mount(viz) {
  const controls = []; let draw, read, rows = [];
  const stage = () => { const real = { el: { style: {} }, setView(x, y) { for (const q of [...x, ...y]) assert.ok(Number.isFinite(q)); assert.ok(x[1] > x[0] && y[1] > y[0]); }, clip: (f) => f(), X: (x) => x, Y: (y) => y }; return new Proxy(real, { get: (t, k) => t[k] ?? ((...a) => { for (const q of a.flat(3)) if (typeof q === 'number') assert.ok(Number.isFinite(q), `${String(k)} got ${q}`); }) }); };
  const add = (label, value, o = {}) => { const c = { label, value, el: {}, set(x) { this.value = x; }, ...o }; controls.push(c); return c; };
  const v = { stage, select: (l, options, value) => add(l, value, { options: options.map((q) => q.value ?? q) }), slider: (l, min, max, value, o) => add(l, value, { min, max, fmt: o?.fmt }), toggle: (l, value) => add(l, value, { options: [true, false] }), button: (l, f) => add(l, null, { press: f }), legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {} };
  viz(v); const by = (l) => { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  return { controls, by, rows: () => rows, run(o = {}) { for (const [l, x] of Object.entries(o)) by(l).value = x; draw(); const s = read(); assert.ok(s && !/NaN|undefined|null\b|Infinity|−0(\.0+)?(?![\d.])/.test(s), s); assert.ok(s.replace(/\*\*/g, '').length <= 330, `${s.length}: ${s}`); return s; } };
}
const item = (n) => chapter.items.find((q) => q.num === n);

test('entries keep the frozen fields of the syllabus', () => {
  const plan = syllabus.chapters.flatMap((c) => c.items ?? c).filter((q) => ['7.12', '7.13', '7.14', '7.15'].includes(q.num)); assert.equal(plan.length, 4);
  for (const p of plan) { const it = item(p.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); for (const d of p.deps) assert.ok(it.deps.includes(d)); for (const r of p.refs) assert.ok(it.refs.some((q) => q.startsWith(r)), r); if (p.paper) { assert.deepEqual(it.paper, p.paper); assert.deepEqual(it.introduces, p.introduces); } }
});

test('7.12: marginal q is the slope of the value, average q equals it only with constant returns', () => {
  for (const [a, th] of [[0.5, 0.5], [2, 0.7], [10, 0.5], [10, 0.95]]) { const f = M.firm(a, th, { lo: 0.25, hi: 2 }); for (const k of [0.5, 0.8, 1, 1.3, 1.6]) { near((f.value(k + 0.01) - f.value(k - 0.01)) / 0.02, f.q(k), 3e-3 * f.q(k)); assert.ok(f.average(k) > f.q(k)); } }
  for (const a of [0.5, 2, 10]) { const f = M.firm(a, 1); for (const k of [0.5, 1, 1.6]) near(f.average(k), f.q(k), 1e-9); }
  const f = M.firm(2, 0.7); near(f.q(1), 1.2); near(f.average(1), 2.657, 1e-3); assert.ok(M.investment(f.q(1.5), 2) < M.WEAR && f.average(1.5) > 2);
  // the result does not depend on the step
  const g = M.firm(2, 0.7, { n: 2800 }); for (const k of [0.4, 0.7, 1.6]) near(f.q(k), g.q(k), 1e-4);
});

test('7.12: dearer installation slows the firm, and the path reaches its goal', () => {
  let last = 0; for (const a of [0.25, 0.5, 1, 2, 5, 10]) { const r = M.response(a, 0.7, 1.1); near(r.goal, 1.1 ** (1 / 0.3), 1e-9); assert.ok(r.half > last); last = r.half; assert.ok(r.path.every((p, i, all) => !i || p.k >= all[i - 1].k)); }
  near(M.response(0.25, 0.7, 0.9).path.at(-1).k, 0.9 ** (1 / 0.3), 1e-3); near(M.response(2, 0.7, 1.1, 30, 0.05).half, M.response(2, 0.7, 1.1, 30, 0.01).half, 0.06);
});

test('7.12: the regressions quoted in the text', () => {
  const r2 = (a, b, d) => M.line(M.pairs(US_Q, a, b, d)); near(r2(1975, 1995).r2, 0.140, 1e-3); assert.ok(r2(1975, 1995).slope < 0); near(r2(1995, 2015).r2, 0.211, 1e-3); assert.ok(r2(1995, 2015).slope > 0); near(r2(1975, 1995, true).r2, 0.122, 1e-3); near(r2(1995, 2015, true).r2, 0.331, 1e-3); near(r2(1977, 1997).r2, 0.009, 1e-3); assert.ok(r2(1977, 1997, true).r2 < 0.01);
  for (const [a, b] of [[1975, 1995], [1995, 2015]]) for (const lags of [1, 2, 3, 4]) { const [lo, hi] = M.slopeRange(M.pairs(US_Q, a, b), lags), s = r2(a, b).slope; assert.ok(lo < 0 && hi > 0); near((lo + hi) / 2, s, 1e-9); }
  // the factor in slopeRange against printed values of Student's t, 18 and 8 degrees of freedom
  near(1.96 + 2.37 / 18 + 2.8 / 324, 2.101, 2e-3); near(1.96 + 2.37 / 8 + 2.8 / 64, 2.306, 8e-3); near(r2(1952, 2025).r2, 0.065, 1e-3); assert.equal(US_Q.at(-1)[1], 2.2528);
});

test('7.13: our estimates give the printed ones', () => {
  const two = (x, y) => assert.equal(x.toFixed(2), y.toFixed(2)); // Ramey & Zubairy, manuscript, Tables 1, 2a, 3 and 5
  two(RESPONSE.news.m[7], 0.66); two(RESPONSE.news.m[15], 0.71); two(RESPONSE.surprise.m[7], 0.38); two(RESPONSE.surprise.m[15], 0.47);
  const at = (k, u) => SLACK[`${k}w`].find((r) => r[0] === u); for (const [k, a, b, c, d] of [['news8', 0.6, 0.59, 0.8, 0.6], ['news16', 0.68, 0.67, 0.76, 0.65], ['surprise8', 0.68, 0.3, 0.64, 0.36], ['surprise16', 0.77, 0.35, 0.69, 0.43]]) { two(at(k, 6.5)[1], a); two(at(k, 6.5)[3], b); two(at(k, 8)[1], c); two(at(k, 8)[3], d); }
  for (const [k, a, b] of [['news8w', 0.77, 0.63], ['news16w', 0.77, 0.77], ['surprise8w', 0.64, 0.1], ['surprise16w', 0.71, 0.12], ['news8x', 1.4, 0.63], ['news16x', 0.98, 0.77], ['surprise8x', 1.08, 0.1], ['surprise16x', 0.84, 0.12]]) { two(ZERO[k][0], a); two(ZERO[k][2], b); assert.equal(Math.abs(ZERO[k][4]) >= 1.96, PRINTED.zero[k][0] < 0.05); }
  // quarters used: a sum over 16 quarters loses 8 more at the end of the file than one over 8 (all of them near zero interest); quarters outside the state stay
  for (const s of ['news', 'surprise']) { for (const w of ['w', 'x']) { const a = ZERO[`${s}8${w}`], b = ZERO[`${s}16${w}`]; assert.equal(a[5] - b[5], w === 'w' ? 8 : 16); assert.equal(a[6], b[6]); } SLACK[`${s}8w`].forEach((r, i) => { const z = SLACK[`${s}16w`][i]; assert.equal(r[6] + r[7] - z[6] - z[7], 8); assert.equal(r[6] + r[7], s === 'news' ? 493 : 497); }); }
  assert.deepEqual(ZERO.news16w.slice(5), [89, 396]); assert.deepEqual(ZERO.news16x.slice(5), [52, 396]); assert.deepEqual(ZERO.surprise16x.slice(5), [52, 400]);
  // cumulative multiplier = sum of output over sum of spending
  for (const R of Object.values(RESPONSE)) for (const h of [1, 8, 16, 20]) near(R.y.slice(0, h).reduce((s, x) => s + x) / R.g.slice(0, h).reduce((s, x) => s + x), R.m[h - 1], 0.004);
  near(M.twoWays(RESPONSE.surprise, 8).peak, 1.16, 0.005); assert.ok(M.twoWays(RESPONSE.news, 20).peak > 7); for (const R of Object.values(RESPONSE)) near(M.twoWays(R, 1).peak, M.twoWays(R, 1).sum, 0.002);
  assert.ok(Object.values(REGIMES.civil.peak.recession)[0] < REGIMES.civil.peak.expansion[0]); for (const w of ['peak', 'sum']) for (const b of Object.values(REGIMES)) for (const r of Object.values(b[w])) { const [a, c] = M.interval(r); assert.ok(a > -1.2 && c < 5.2); }
  for (const e of ESTIMATES) if (e.se) assert.ok(M.interval([e.est, e.se])[1] < 3.2);
});

test('7.14: the record and the three sums', () => {
  const pct = (x, i) => 100 * (x[i] / x[0] - 1); near(pct(US.real, 4), -26.3, 0.05); near(pct(US.cpi, 4), -24.6, 0.05); near(pct(US.moneyJune, 4), -24.45, 0.05); near(pct(US.demandJune, 4), -26.8, 0.05); near(pct(US.moneyDec, 4), -22.2, 0.05);
  assert.equal(US.suspensions.slice(1, 5).reduce((a, b) => a + b), 9096); assert.ok(US.real[7] > US.real[0] && US.real[6] < US.real[0] && US.real[9] < US.real[8]);
  const p = M.parts(US); p.forEach((q, i) => { near(q.y, US.real[i], 1); near(q.c + q.i + q.g + q.x, q.y); }); // the deflated total is chained real GDP
  let best = null; for (let c = 0; c <= 0.8; c += 0.01) { const z = M.spending(US, c).miss; if (!best || z < best[1]) best = [c, z]; } near(best[0], 0.53, 0.011); near(best[1], 20.2, 0.1);
  const m = M.money(US, 'moneyJune'); m.v.forEach((v, i) => near((v * m.m[i]) / 100, m.y[i])); near(m.cash[0], 6.6, 0.05); near(m.cash[4], 11.4, 0.05);
  const d = M.debt(US, 1 - 0.8 ** 0.25, 0.04, 'cpi'); near(d.left[4], 80); near(d.real[4] / 100, 1.061, 1e-3); near(0.8 * 1.75, 1.4); for (const k of ['cpi', 'deflator']) { const e = M.debt(US, 0, 0, k).even; near(Math.max(...M.debt(US, e, 0, k).real.slice(1)), 100, 1e-9); }
  // the pace that keeps the weight below 100 is not the pace that stops it from growing in every year
  const z = M.debt(US, 0.075, 0, 'cpi'); assert.ok(Math.max(...z.real) <= 100 && z.real[2] > z.real[1] && z.real[3] > z.real[2]); near(z.even, 0.0736, 1e-4); near(z.steady, 0.103, 1e-4); const s = M.debt(US, z.steady + 1e-6, 0, 'cpi').real; assert.ok(s.every((x, i) => !i || x < s[i - 1]));
  assert.equal(US.moneyJune.length, 11);
});

test('7.14: gold groups', () => {
  assert.deepEqual([1930, 1935, 1938].map((y) => { const g = M.goldPairs(WORLD, y); return [g.higher, g.all]; }), [[7, 11], [9, 11], [9, 11]]); assert.equal(M.goldPairs(WORLD, 1932, 1932).tie, 11); assert.equal(M.goldPairs(WORLD, 1935, 1929, ['United States']).higher, 6);
  const usa = WORLD.find((c) => c.name === 'United States'); near((100 * usa.perHead[3]) / usa.perHead[0], 70.1, 0.05);
  const l = M.goldPairs(WORLD, 1935, 1932).list; assert.equal(l.reduce((p, c) => (c.x > p.x ? c : p)).name, 'United States'); assert.equal(l.reduce((p, c) => (c.perHead[3] / c.perHead[0] < p.perHead[3] / p.perHead[0] ? c : p)).name, 'United States');
  // names at the ends of the lines stay apart and inside
  const y = M.spread([121, 123, 120.5, 95, 95.2, 94.8], 5, 60, 126), sorted = [...y].sort((a, b) => a - b); sorted.forEach((q, i) => assert.ok(q >= 60 && q <= 126 && (!i || q - sorted[i - 1] >= 5 - 1e-6))); assert.ok(y[1] > y[0] && y[0] > y[2]);
});

test('7.15: effective demand and the chain', () => {
  for (const [c, d] of [[0, 0], [0.75, 15], [0.5, 20], [0.95, 0]]) { const e = M.effective(c, d); if (!e.capped) near(M.Z(e.n), M.D1(e.n, c) + d); else assert.equal(e.n, 100); } near(M.effective(0.75, 15).n, 80); near(M.effective(0.75, 22.5).n, 100);
  // each unit of investment adds 1/(1 − c) of income
  near(M.effective(0.75, 16).demand - M.effective(0.75, 15).demand, 4);
  const a = M.chain(M.START); near(a.r, 4); near(a.investment, 15); near(a.n, 80); const more = M.chain({ ...M.START, liking: 1.5 }), hard = M.chain({ ...M.START, liking: 1.5, pull: false }); assert.ok(more.r > 4 && more.investment < 15 && more.n < 80 && hard.r > more.r && hard.n < more.n); near(hard.r, 5.5, 1e-9);
  for (const liking of [0.5, 1, 1.8]) for (const stock of [50, 90]) for (const yields of [5, 9]) for (const pull of [true, false]) { const z = M.chain({ liking, stock, yields, pull }); near(z.pay + z.hoard, stock, 1e-6); assert.ok(z.r < 11 && z.r > 1 && z.n <= 100 && z.n >= 40 - 1e-9); }
});

for (const it of chapter.items) test(`${it.num}: the view runs at the ends of every control`, () => {
  const V = mount(it.viz), sliders = V.controls.filter((c) => c.min !== undefined), selects = V.controls.filter((c) => c.options), start = sliders.map((c) => c.value), first = selects.map((c) => c.value); let n = 0, long = '';
  const go = () => { const s = V.run().replace(/\*\*/g, ''); if (s.length > long.length) long = s; n++; };
  const walk = (o) => { sliders.forEach((c, j) => { c.value = start[j]; }); go(); for (const e of ['min', 'max']) { sliders.forEach((c) => { c.value = c[e]; }); go(); } for (const c of sliders) for (const x of [c.min, c.max]) { sliders.forEach((q, j) => { q.value = start[j]; }); c.value = x; c.fmt?.(x); go(); } void o; };
  // every mode with every pair of the other choices
  for (const m of selects[0].options) for (let i = 1; i < selects.length; i++) for (const x of selects[i].options) for (let j = i; j < selects.length; j++) for (const y of selects[j].options) { selects.forEach((c, k) => { c.value = first[k]; }); selects[0].value = m; selects[i].value = x; selects[j].value = y; walk(); }
  assert.ok(n > 50); assert.ok(V.rows().length > 1); console.log(it.num, n, long.length, long);
});

test('sentences follow the state', () => {
  const q = mount(item('7.12').viz); assert.match(q.run(), /\*\*1\.20\*\*, average q \*\*2\.66\*\*.*keeps its size/s); assert.match(q.run({ 'size of': 1.5 }), /shrinks.*hides/s); assert.match(q.run({ 'returns to': 1 }), /keeps its size.*agree at every size/s); assert.match(q.run({ 'returns to': 0.7, 'size of': 1, 'replacement cost': 'tobin' }), /\*\*1\.00\*\*.*break-even 1\.00/s); assert.match(q.run({ show: 'us' }), /1975–1995, 21 years.*lower.*−0\.40 to \+0\.0\d.*14%/s); q.by('1995–2015').press(); assert.match(q.run(), /higher.*−0\.0\d to \+0\.5\d.*21%/s); assert.match(q.run({ show: 'time', 'lasting change': 0 }), /Nothing has changed/); assert.match(q.run({ 'lasting change': -1, 'installation cost': 0.5, 'years after': 30 }), /1\.045\*\* \(break-even 1\.050\).*\*\*96\.7\*\*, practically where it settles/s); assert.match(q.run({ 'years after': 0 }), /starts at \*\*100\*\*, bound for 96\.7/);
  for (let a = 0.5; a <= 10; a += 0.5) for (let s = -15; s <= 15; s++) for (const t of [1, 30]) if (s) { const z = q.run({ 'installation cost': a, 'lasting change': s, 'years after': t }).replace(/\*\*/g, ''), m = z.match(/to ([\d.]+) \(break-even ([\d.]+)\)/); assert.notEqual(m[1], m[2], z); const w = z.match(/stands at ([\d.]+), on its way from 100 to ([\d.]+)/); if (w) assert.notEqual(w[1], w[2], z); }
  const f = mount(item('7.13').viz); assert.match(f.run(), /1\.16.*0\.38/); assert.match(f.run({ show: 'slump' }), /0\.60.*0\.59.*= 0\.954/s); assert.match(f.run({ 'bad times': 'zero', 'war years': 'x' }), /1\.40.*0\.63.*< 0\.001.*= 0\.263/s); assert.match(f.run({ 'bad times': 'regime' }), /2\.48.*0\.57.*do not overlap/s); assert.match(f.run({ 'kind of': 3 }), /1\.12.*1\.26.*95% intervals overlap: .*no clear gap/s); assert.doesNotMatch(f.run({ 'multiplier is': 'sum' }), /too large/);
  const d = mount(item('7.14').viz); assert.match(d.run(), /output 74, prices 75, money 76.*24\.9%/s); assert.match(d.run({ show: 'why', explanation: 'money' }), /accounts for \*\*46%/); assert.match(d.run({ year: 1937 }), /Money was above/); assert.match(d.run({ year: 1929 }), /was 100/); assert.match(d.run({ explanation: 'debt', 'debt paid': 12 }), /never exceeds 100\./); assert.match(d.run({ 'debt paid': 7.5 }), /never exceeds 100, though it grows/); assert.match(d.run({ show: 'gold', 'compare in': 1930 }), /\*\*7\*\*.*cannot come from leaving/s); assert.match(d.run({ '100 is': '1932' }), /deeper fall.*United States, 128 down to 100/); assert.match(d.run({ 'compare in': 1932 }), /all stand at 100/); assert.match(d.run({ 'compare in': 1935 }), /\*\*8\*\*.*no experiment/s);
  const g = mount(item('7.15').viz); assert.match(g.run(), /pays to hire more.*\*\*80\*\*.*other 20/s); assert.match(g.run({ 'workers firms': 95 }), /cut back/); assert.match(g.run({ 'workers firms': 80 }), /they stay there/); assert.match(g.run({ 'expected investment': 40 }), /stops at \*\*100/); assert.match(g.run({ demand: 'say' }), /No point is singled out/); assert.match(g.run({ show: 'chain' }), /4\.8%.*\*\*70\*\* of 100.*start: 4\.0%/); assert.match(g.run({ 'money needed': 'no' }), /5\.5%.*\*\*60\*\* of 100/); assert.match(g.run({ 'money needed': 'yes', 'liquidity preference': 100 }), /as at the start/); assert.match(g.run({ 'expected yield': 6 }), /interest.*start:/is);
});
