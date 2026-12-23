// EPI 7.1, 7.2, 7.6: models against published values and limits, text against models, and the views run without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/epi/ch07a.model.shared.js';
import { OLDER, PAIRS, TRIALS } from '../content/epi/ch07.data.shared.js';
import * as V from '../content/epi/ch07.viz.js';
import chapter from '../content/epi/ch07.js';

const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} against ${b}`);
const item = (num) => chapter.items.find((i) => i.num === num), text = (num) => ['statement', 'idea', 'caption', 'scope'].map((k) => item(num)[k]).join('\n');

test('normal law and S-values', () => {
  near(M.Phi(1.959963984540054), 0.975, 1e-12); near(M.quantile(0.8), 0.841621233572914, 1e-9); near(M.logTail(2.4999), M.logTail(2.5001), 2e-3); near(M.logTail(10), Math.log(7.61985302416047e-24), 1e-6);
  near(M.bitsOf(M.Z), 4.3219, 1e-4); near(M.bits(1 / 16), 4, 1e-12); assert.ok(Number.isFinite(M.bitsOf(300)));
});
test('coverage reproduces the two independent enumerations of the fact file', () => {
  for (const [n, p0, r, cover, none, score] of [[20, 0.1, 2, 0.8566, 0.1317, 0.9569], [50, 0.1, 2, 0.9686, 0.0052, 0.9495], [100, 0.1, 2, 0.958, 0, 0.9524], [500, 0.1, 2, 0.9513, 0, 0.9501], [50, 0.02, 2, 0.5514, 0.4468, 0.9596]]) {
    const a = M.coverage('log', n, r * p0, p0, r), s = M.coverage('score', n, r * p0, p0, r);
    near(a.cover, cover, 6e-5); near(a.none, none, 6e-5); near(s.cover, score, 6e-5); for (const q of [a, s]) near(q.low + q.cover + q.high + q.none, 1, 1e-9);
  }
  near(M.coverage('half', 20, 0.2, 0.1, 2).cover, 0.9796, 6e-5);
});
test('the verdict on a table agrees with its drawn interval', () => {
  for (const kind of M.METHODS) for (const n of [10, 37]) for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) for (const r of [0.4, 1, 2.3]) {
    const c = M.interval(kind, x, n, y, n), q = M.verdict(kind, x, n, y, n, r); if (!c) { assert.equal(q, 2); continue; }
    if ([c.lo, c.hi].some((e) => Math.abs(Math.log(e / r)) < 1e-5)) continue;
    assert.equal(q, c.hi < r ? -1 : c.lo > r ? 1 : 0, `${kind} ${x}/${n} ${y}/${n} r=${r}`);
  }
});
test('the fast sums equal the plain sum over every table', () => {
  for (const [n, p1, p0, r] of [[10, 0.02, 0.01, 2], [23, 0.6, 0.2, 3], [40, 0.9, 0.3, 3], [60, 0.05, 0.1, 1], [35, 0.0025, 0.01, 0.25], [80, 0.3, 0.3, 1]]) {
    const A = M.binomial(n, p1, 99), B = M.binomial(n, p0, 99);
    for (const kind of M.METHODS) { const s = { '-1': 0, 0: 0, 1: 0, 2: 0 }; A.q.forEach((a, x) => B.q.forEach((b, y) => { s[M.verdict(kind, x, n, y, n, r)] += a * b; })); const c = M.coverage(kind, n, p1, p0, r); near(c.cover, s[0], 1e-9, kind); near(c.low, s[-1], 1e-9, kind); near(c.high, s[1], 1e-9, kind); near(c.none, s[2], 1e-9, kind); }
    let up = 0, down = 0; const list = []; A.q.forEach((a, x) => B.q.forEach((b, y) => { if (!M.significant(n, x, y)) return; if (x > y) up += a * b; else down += a * b; list.push([y ? x / y : Infinity, a * b]); })); const d = M.design(n, p1, p0), m = M.weightedMedian(p1 === p0 ? list.filter((q) => q[0] > 1) : list); near(d.up, up, 1e-9); near(d.down, down, 1e-9); if (m === Infinity || !(up + down)) assert.ok(d.median === m || !(up + down)); else near(d.median, m, 1e-6);
    let f = 0; A.q.forEach((a, x) => B.q.forEach((b, y) => { if (x + y && x + y < 2 * n && M.tests(x, n, y, n).fisher <= 0.05) f += a * b; })); near(M.powerExact(n, p1, p0, 'fisher'), f, 1e-9, 'fisher');
  }
});
test('swapping the groups inverts log and score intervals', () => { for (const f of [M.logInterval, M.scoreInterval]) { const a = f(5, 40, 9, 60), b = f(9, 60, 5, 40); near(a.lo * b.hi, 1, 1e-6); near(a.hi * b.lo, 1, 1e-6); } });
test('simulated coverage meets the exact value', () => {
  const a = M.sampler(20, 0.2), b = M.sampler(20, 0.1); let c = 0, none = 0, sum = 0; const N = 40000;
  for (let k = 0; k < N; k++) { const x = a(M.luck(5, 2 * k)), y = b(M.luck(5, 2 * k + 1)), q = M.verdict('log', x, 20, y, 20, 2); c += q === 0; none += q === 2; sum += x; }
  near(c / N, 0.8566, 0.007); near(none / N, 0.1317, 0.007); near(sum / N, 4, 0.04);
});
test('Fleiss’s table: published limits, and the plain scale changes when the table is turned', () => {
  const z = M.oddsIntervals(20, 10, 30, 40), t = M.oddsIntervals(10, 20, 40, 30);
  near(z.exact[0], 1.005, 1e-3); near(z.exact[1], 7.316, 2e-3); near(z.log[0], 1.09, 1e-3); near(z.log[1], 6.524, 1e-3); near(z.raw[0], 0.281, 1e-3); near(z.raw[1], 5.052, 1e-3);
  near(1 / t.raw[1], z.turned[0], 1e-9); near(1 / t.raw[0], z.turned[1], 1e-6); near(1 / t.log[0], z.log[1], 1e-9); near(1 / t.exact[0], z.exact[1], 1e-5);
  near((20.5 * 40.5) / (10.5 * 30.5), 2.593, 1e-3); assert.equal(M.oddsIntervals(0, 10, 5, 5).exact[0], 0); assert.equal(M.oddsIntervals(5, 0, 5, 5).exact[1], Infinity);
});
test('magnesium: p by four tests, limits, and the misprint-free claim about 0.01', () => {
  const s = TRIALS.shechter, t = M.tests(s.x1, s.n1, s.x0, s.n0); near(t.chi, 0.0103, 5e-5); near(t.fisher, 0.0163, 5e-5); near(t.yates, 0.0255, 5e-5); near(t.wald, 0.0389, 5e-5); assert.ok(Math.min(...Object.values(t)) > 0.01);
  near(t.chi, M.twoSided(Math.sqrt(M.score(s.x1, s.n1, s.x0, s.n0, 1))), 1e-9, 'Pearson is the score test at 1');
  const old = M.tests(OLDER.x1, OLDER.n1, OLDER.x0, OLDER.n0); near(old.chi, 0.00624, 1e-5); near(old.fisher, 0.00732, 1e-5);
  const rows = Object.values(TRIALS).map((q) => M.logInterval(q.x1, q.n1, q.x0, q.n0)); [[0.1178, 0.0155, 0.8963], [1.0547, 0.9959, 1.1171], [1.0022, 0.8913, 1.1268]].forEach((w, i) => w.forEach((x, k) => near([rows[i].est, rows[i].lo, rows[i].hi][k], x, 1e-4)));
  near(M.twoSided(rows[1].l / rows[1].se), 0.0688, 1e-4); near(100 * (1 - rows[0].lo), 98, 0.6); near(100 * (1 - rows[0].hi), 10, 0.5);
});
test('ISIS-4 touches 1, yet 1.10 fits better and a large benefit hardly at all', () => { const q = TRIALS.isis, w = M.logInterval(q.x1, q.n1, q.x0, q.n0), p = (r) => M.twoSided((w.l - Math.log(r)) / w.se); near(p(1.1), 0.1515, 1e-4); assert.ok(p(1.1) > p(1) && p(0.8) < 1e-15); });
test('S-values against the table of Rafi and Greenland (estimate 1.61, limits 0.997 and 2.59)', () => { const se = Math.log(2.59 / 0.997) / (2 * M.Z); for (const [h, s] of [[0.5, 19.3], [1, 4.31], [2, 1.42], [3, 6.56], [5, 18.2]]) near(M.bitsOf(Math.log(1.61 / h) / se), s, 0.06, `S at ${h}`); });
test('pairs of studies of Greenland and colleagues', () => {
  const p = (d, s) => M.twoSided(d / s), [a, sa, b, sb] = PAIRS.sides, [c, sc, d, sd] = PAIRS.same; near(p(a, sa), 0.13, 5e-3); near(p(b, sb), 0.003, 5e-4); assert.equal(a, b); near(p(c, sc), p(d, sd), 1e-12); near(p(d - c, Math.hypot(sc, sd)), 0.03, 2e-3); near(1 - M.twoSided(M.Z / Math.SQRT2), 0.834, 1e-3);
});
test('power: formula, manual output, full sums, Fisher', () => {
  near(M.sizeFor(0.2, 0.1, 0.8), 198.96, 0.01); near(M.corrected(M.sizeFor(0.2, 0.1, 0.8), 0.1), 218.51, 0.01); assert.equal(2 * Math.ceil(M.sizeFor(0.015, 0.001, 0.8)), 1270); near(M.sizeFor(0.02, 0.01, 0.8), 2318.2, 0.1); near(M.sizeFor(0.15, 0.1, 0.8), 685.6, 0.1);
  near(M.powerExact(199, 0.2, 0.1), 0.809, 5e-4); near(M.powerExact(199, 0.2, 0.1, 'fisher'), 0.766, 5e-4); near(M.powerExact(219, 0.2, 0.1, 'fisher'), 0.812, 5e-4); near(M.powerExact(294, 0.3, 0.2, 'fisher'), 0.776, 5e-4); near(M.powerExact(199, 0.15, 0.15), 0.0509, 1e-4); assert.ok(M.powerExact(500, 0.1, 0.1, 'fisher') < 0.05);
  near(M.powerFormula(199, 0.2, 0.1), 0.8, 2e-3); near(M.powerFormula(50, 0.02, 0.01), 0.069, 5e-4); near(M.powerExact(50, 0.02, 0.01), 0.011, 5e-4); near(M.coverage('score', 115, 0.0025, 0.01, 0.25).cover, 0.908, 5e-4);
});
test('Fisher cut agrees with the p-value of every table', () => { const n = 14; let s = 0; const A = M.binomial(n, 0.45, 9), B = M.binomial(n, 0.2, 9); for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) if (x + y && x + y < 2 * n && M.tests(x, n, y, n).fisher <= 0.05) s += A.q[x] * B.q[y]; near(M.powerExact(n, 0.45, 0.2, 'fisher'), s, 1e-9); });
test('exaggeration for 15% against 10%, and Gelman and Carlin’s cases', () => {
  for (const [n, power, median] of [[50, 0.123, 4], [100, 0.189, 2.6], [200, 0.326, 2], [686, 0.803, 1.56]]) { const d = M.design(n, 0.15, 0.1); near(d.power, power, 6e-4); near(d.median, median, 0.005); near(d.power, M.powerExact(n, 0.15, 0.1), 1e-4); }
  const g = M.typeSM(2.8); near(g.power, 0.8, 1e-3); near(g.S, 1.2e-6, 2e-8); near(g.M, 1.12, 0.006); near(M.typeSM(2 / 8.1).M, 9.54, 0.01); near(M.typeSM(1 / 3.28).S, 0.19, 0.005);
});
test('at ratio 1 the middle false alarm falls smoothly with size, instead of jumping from side to side', () => { let last = Infinity; for (const n of [100, 220, 500, 600, 900]) { const d = M.design(n, 0.3, 0.3); near(d.up, d.down, 1e-12); assert.ok(d.median > 1 && d.median < last, `${n}: ${d.median}`); last = d.median; } });
test('no observed power below 5%, and tables without a case are left out', () => {
  assert.equal(M.binOf(M.observedFast(0)), 1); assert.equal(M.binOf(0.0499), 0); assert.equal(M.binOf(1), 19); assert.ok(!M.testable(20, 0, 0) && !M.testable(20, 20, 20) && M.testable(20, 1, 0));
  const r = run(V.powerViz), H = r.stages.find((s) => s.title.startsWith('What “observed')), O = r.stages.find((s) => s.title.startsWith('200')); r.go({ show: 'after' });
  for (const b of [0.01, 0.1, 0.3]) for (const t of [0.25, 0.95, 1, 1.5, 3]) for (const n of [20, 100, 1000]) {
    const s = r.go({ 'risk without exposure': b, 'risk ratio to detect': t, 'people in each group': n }), bars = H.calls.filter((c) => c[0] === 'rect'), dots = O.calls.find((c) => c[0] === 'dots')[1].length, lost = Number(/(\d+) of the 200/.exec(s)?.[1] ?? 0);
    assert.ok(bars.every((c) => c[1] >= 0.05 - 1e-12), `${b} ${t} ${n}: a bar below 5%`); near(bars.reduce((q, c) => q + c[4], 0), 1, 1e-9); assert.equal(dots + lost, 200, s);
  }
  assert.match(r.go({ 'risk without exposure': 0.01, 'risk ratio to detect': 0.25, 'people in each group': 20 }), /166 of the 200 studies had no case.*34 dots/s);
});
test('risks and negative limits keep the digits that matter', () => { assert.deepEqual([0.0025, 0.0095, 0.015, 0.15, 0.1365].map(V.risk), ['0.25%', '0.95%', '1.5%', '15%', '13.65%']); });
test('observed power is p in other clothes', () => { for (const [p, o] of [[0.05, 0.5], [0.1, 0.376], [0.2, 0.249], [0.5, 0.104], [1, 0.05]]) near(M.observedPower(-M.quantile(p / 2)), o, 6e-4); for (const z of [0, 0.0049, 1.9612, 3.333, 9.9999, 12]) near(M.observedFast(z), M.observedPower(z), 1e-5); near(M.zOf(199, 40, 20) ** 2, M.score(40, 199, 20, 199, 1), 1e-9); });
test('numbers in the text', () => {
  for (const s of ['13.2%', '85.7%', '98.7%', '95.7%', '2.593', '2.667']) assert.ok(text('7.1').includes(s), s); for (const s of ['0.039', '0.069', '29,011', '29,039', '15.3%', '15.2%', '4.3 bits', '1.10 fits better']) assert.ok(text('7.2').includes(s), s); for (const s of ['199', '2,319', '80.9%', '76.6%', '81.2%', '1,270', '4.0, 2.6, 2.0 and 1.56']) assert.ok(text('7.6').includes(s), s);
  for (const i of chapter.items) { const words = i.statement.replace(/\$\$[^]*?\$\$/g, ' ').split(/\s+/).length; assert.ok(words >= 55 && words <= 150, `${i.num}: ${words} words`); assert.ok(i.deps.length && Object.keys(i.links).length); }
});

/* ── the views without a browser ── */
function run(viz) {
  const controls = [], stages = [], buttons = {}, out = { legend: [] }; let draw, read;
  const control = (label, value, extra = {}) => { const c = { label, value, el: { hidden: false }, set(x) { c.value = x; }, ...extra }; controls.push(c); return c; };
  const stage = (o) => { const s = { title: o.title, el: { style: {} }, calls: [], view: null, X: (x) => x, Y: (y) => y }; const api = new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { t.calls.push([k, ...a]); if (k === 'setView') { for (const r of a) assert.ok(r.every(Number.isFinite) && r[0] < r[1], `${o.title} view ${JSON.stringify(a)}`); t.view = a; } else if (k === 'clip') a[0](); else if (k === 'raster') for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) a[0](t.view[0][0] + ((i + 0.5) / 40) * (t.view[0][1] - t.view[0][0]), t.view[1][0] + ((j + 0.5) / 40) * (t.view[1][1] - t.view[1][0])); else for (const x of a.slice(0, 4)) if (typeof x === 'number') assert.ok(!Number.isNaN(x), `${o.title}: ${k} got NaN`); return api; }) }); stages.push(s); return api; };
  viz({ stage, select: (l, options, value) => control(l, value, { options: options.map((x) => x.value) }), slider: (l, min, max, value, o = {}) => control(l, value, { min, max, fmt: o.fmt }), toggle: (l, value) => control(l, value, { toggle: true }), button: (l, fn) => { const b = { el: { hidden: false }, fn }; buttons[l] = b; return b; }, shareState: (k, a) => { out.share = a; }, legend: (rows) => { out.legend = rows; }, readout: (f) => { read = f; }, render: (f) => { draw = f; }, rgb: () => [1, 2, 3, 1], color: (c) => c });
  const go = (set = {}) => { for (const [k, x] of Object.entries(set)) { const c = controls.find((q) => q.label === k); assert.ok(c, k); c.value = x; } stages.forEach((s) => { s.calls = []; }); draw(); return read(); };
  return { go, controls, buttons, stages, out };
}
const bad = /NaN|undefined|Infinity|null|−0(\.0+)?\b(?!\.)|\b1 studies|below below|= is below|\b0\.00 \(impossible/;
for (const [name, viz] of [['coverage', V.coverageViz], ['p-value', V.pValueViz], ['power', V.powerViz]]) test(`${name}: every mode at the ends of every slider`, () => {
  const r = run(viz), toggles = r.controls.filter((c) => c.toggle), sliders = r.controls.filter((c) => c.min !== undefined), modes = r.controls[0].options, start = Object.fromEntries(sliders.map((c) => [c.label, c.value])); let slow = 0;
  for (const m of modes) for (const other of r.controls[1].options ?? [null]) {
    const base = { show: m, ...(other ? { [r.controls[1].label]: other } : {}) }; const tryIt = (set) => { const t = performance.now(), s = r.go({ ...base, ...start, ...set }); slow = Math.max(slow, performance.now() - t); assert.ok(!bad.test(s), `${m} ${JSON.stringify(set)}: ${s}`); assert.ok(r.out.legend.length); };
    tryIt({}); for (const c of toggles) for (const q of sliders.length ? sliders : [null]) for (const x of [q.min, q.value, q.max]) { tryIt({ [c.label]: true, [q.label]: x }); c.value = false; } const live = sliders.filter((c) => !c.el.hidden); for (const c of live) for (const x of [c.min, c.max]) tryIt({ [c.label]: x });
    if (live.length <= 4) for (let k = 0; k < 2 ** live.length; k++) tryIt(Object.fromEntries(live.map((c, i) => [c.label, (k >> i) & 1 ? c.max : c.min])));
  }
  console.log(name, 'slowest draw', slow.toFixed(0), 'ms');
});
test('sentences follow the numbers', () => {
  const p = run(V.pValueViz); let s = p.go(); assert.match(s, /Shechter 1990 p = 0\.0389.*ISIS-4 1995 p = 0\.0688/s); assert.match(s, /Shechter 1990: 0\.014; ISIS-4 1995: 1\.11/);
  s = p.go({ show: 'tests' }); assert.match(s, /All 4 are below 0\.05\. The smallest is not below 0\.01/); s = p.go({ 'group sizes of the older table (59 and 56)': true }); assert.match(s, /smallest is below 0\.01/); s = p.go({ 'deaths with magnesium': 0, 'deaths with placebo': 0 }); assert.match(s, /None is below/);
  s = p.go({ show: 'pair' }); assert.match(s, /opposite sides.*little sign here that they disagree/s); p.buttons['same p, different results'].fn(); s = p.go(); assert.match(s, /overlap.*p = \*\*0\.029\*\*.*did not show it/s);
  s = p.go({ show: 'pair', 'study A: difference': 3, 'study A: standard error': 2, 'study B: difference': 7.75, 'study B: standard error': 1.5 }); assert.match(s, /p = \*\*0\.0574\*\*.*some evidence that they differ.*4 heads/s); assert.doesNotMatch(s, /disagree/); s = p.go({ 'study B: difference': 8 }); assert.match(s, /0\.0455.*some evidence that they differ.*4 heads/s); s = p.go({ 'study B: difference': 15 }); assert.match(s, /p is \*\*below 0\.0001\*\*.*hard to reconcile/s); s = p.go({ 'study B: difference': 5 }); assert.match(s, /stays open/);
  s = p.go({ show: 'curves', 'add the MAGIC trial': true, 'ratio put to the test': 0.5 }); assert.match(s, /ISIS-4 1995 p is below 0\.0001, over 100 bits; MAGIC 2002 p is below 0\.0001/);
  const c = run(V.coverageViz); s = c.go({ 'people per group': 20 }); assert.match(s, /85\.7%.*98\.7%.*13\.2%/s); c.buttons['run 5,000 more'].fn(); s = c.go(); assert.match(s, /5,100 studies/); assert.deepEqual(c.out.share.get(), { runs: 5100, seed: 1 }); assert.ok(!c.out.share.validate({ runs: 50, seed: 1 }));
  s = c.go({ show: 'flip', 'exposed, ill (a)': 1, 'exposed, not ill (b)': 100, 'unexposed, ill (c)': 100, 'unexposed, not ill (d)': 1 }); assert.match(s, /−0\.00018 \(impossible for a ratio\)/); s = c.go({ show: 'exact', 'risk without exposure': 0.01, 'true risk ratio': 0.25 }); assert.match(s, /risks 0\.25% and 1%/);
  const w = run(V.powerViz); s = w.go({ 'risk ratio to detect': 2, 'people per group': 199 }); assert.match(s, /80\.9%.*76\.6%.*199 per group.*219/s); s = w.go({ show: 'results', 'risk ratio to detect': 1.5 }); assert.match(s, /18\.9%.*\*\*2\.60\*\* or more/s); s = w.go({ 'risk ratio to detect': 1 }); assert.match(s, /all of them by luck: half with a ratio above 1/);
  s = w.go({ show: 'size', 'risk ratio to detect': 1 }); assert.match(s, /does not go to zero/); s = w.go({ 'risk ratio to detect': 0.95, 'risk without exposure': 0.01 }); assert.match(s, /0\.95% against 1%/);
  s = w.go({ show: 'results', 'risk ratio to detect': 0.25, 'people in each group': 20 }); assert.match(s, /too rare to show/); assert.ok(!w.out.legend.some((q) => q[1].startsWith('“significant”'))); w.go({ 'risk without exposure': 0.1, 'people in each group': 200 }); assert.ok(w.out.legend.some((q) => q[1] === '“significant”, right direction'));
});
