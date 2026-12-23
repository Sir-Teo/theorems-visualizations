import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/astro/ch07a.model.shared.js';
import * as D from '../content/astro/ch07.data.shared.js';
import { diskViz, fallViz, jeansViz, massViz } from '../content/astro/ch07.viz.js';
import chapter from '../content/astro/ch07.js';
import syllabus from '../content/astro/syllabus.js';
import * as Lib from '../assets/js/viz/math.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`), rel = (a, b, e) => near(a / b, 1, e);
/** Runs a view without a browser. Drawing calls do nothing, but every number given to a stage must be finite. */
function mount(viz) {
  const controls = [], shared = {}, stages = []; let draw, read, rows = [], calls = 0;
  const stage = () => { const real = { el: { style: {} }, setView(x, y) { for (const q of [...x, ...y]) assert.ok(Number.isFinite(q)); assert.ok(x[1] > x[0] && y[1] > y[0]); }, clip: (f) => f(), X: (x) => (assert.ok(Number.isFinite(x), 'X'), x), Y: (y) => (assert.ok(Number.isFinite(y), 'Y'), y), ctx: new Proxy({}, { get: () => () => {}, set: () => true }) }; const p = new Proxy(real, { get: (t, k) => t[k] ?? ((...a) => { for (const q of a.flat(3)) if (typeof q === 'number') assert.ok(Number.isFinite(q), `${String(k)} got ${q}`); calls++; }) }); stages.push(p); return p; };
  const add = (label, value, o = {}) => { const c = { label, value, el: {}, set(x) { this.value = x; }, ...o }; controls.push(c); return c; };
  const v = { stage, rng: Lib.rng, select: (l, options, value) => add(l, value, { options: options.map((q) => q.value ?? q) }), slider: (l, min, max, value, o) => add(l, value, { min, max, log: o?.log, fmt: o?.fmt }), button: (l, f) => add(l, null, { press: f }), shareState: (k, o) => { shared[k] = o; }, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, onCleanup() {}, color: () => '#000' };
  viz(v); const by = (l) => { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  return { controls, shared, by, rows: () => rows, run(o = {}) { for (const [l, x] of Object.entries(o)) by(l).value = x; draw(); const s = read(); assert.ok(s && !/NaN|undefined|Infinity|null|−0(\.0+)?(?![\d.])/.test(s), s); assert.equal(new Set(rows.map((r) => JSON.stringify(r))).size, rows.length); return s; } };
}
/** Every pair of ends of the visible sliders, in every state of the visible buttons. */
function ends(viz, mode, pick = {}) { const V = mount(viz); V.run({ show: mode, ...pick }); const S = V.controls.filter((c) => c.min !== undefined && !c.el.hidden); let n = 0; for (const a of S) for (const b of S) for (const x of [a.min, a.max]) for (const y of [b.min, b.max]) { const keep = S.map((c) => c.value); a.value = x; b.value = y; for (const c of S) c.fmt?.(c.value); V.run(); n++; S.forEach((c, i) => { c.value = keep[i]; }); } return n; }

test('entries keep the frozen fields of the syllabus', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7).items.filter((q) => ['7.1', '7.2', '7.3', '7.4'].includes(q.num)); assert.equal(plan.length, 4);
  for (const p of plan) { const it = chapter.items.find((q) => q.num === p.num); for (const k of ['kind', 'name']) assert.equal(it[k], p[k]); for (const d of p.deps) assert.ok(it.deps.includes(d)); for (const r of p.refs) assert.ok(it.refs.includes(r)); }
});

test('7.1: published lengths and masses, and the law itself', () => {
  near(Math.sqrt((Math.PI * 4e8) / (M.G * 100 * 1.6726e-24)) / M.PC, 3.44, 0.01); near(M.sound(10) / 1e5, 0.188, 5e-4);
  for (const [n, l] of [[1e4, 0.193], [1e5, 0.061], [1e6, 0.019]]) near(M.jeansLength(10, n) / M.PC, l, 5e-4);
  const z = M.masses(10, 1e4); near(z.cube / M.MSUN, 5, 0.01); near(z.ball / M.MSUN, 2.62, 0.01); near(z.edge / M.MSUN, 1.06, 0.005); near(z.cube / z.half, 8, 1e-12); near(M.waveRate(1), 0); near(M.waveRate(1e6), 1, 1e-9);
  near(1 / (Math.PI * Math.sqrt(3 / 8)), 0.52, 0.001); // e-folding time over the free-fall time
});
test('7.1: a run of the full equations follows the law, and finer cells do not change it', () => {
  for (const x of [0.1, 0.3, 0.6, 1.5, 3, 10]) for (const N of [200, 400]) rel(M.measuredRate(M.layers({ size: 3 * x, waves: [[3, 0.01, 0]], end: Math.min(5.77, x < 1 ? 37 / -M.waveRate(x) : 9), N })), M.waveRate(x), 0.012);
  const r = M.layers({ size: 3, waves: [[1, 0.05, 1]], end: 5.7 }); for (const row of r.map) near(row.reduce((a, q) => a + q, 0) / row.length, 1, 1e-4); // gas is kept
  for (let s = 1; s <= 6; s++) assert.ok(Math.max(...M.layers({ size: 1, waves: Array.from({ length: 12 }, (_, i) => [i + 1, 0.02, s * i * i]), end: 40, N: 256 }).tops) < 2); // box of one Jeans length never collapses
});
test('7.1: the core counts agree with the catalogue', () => {
  const sum = (a) => a.reduce((s, q) => s + q.at(-1), 0); for (const [k, n] of [['bound', 469], ['loose', 216]]) { assert.equal(sum(D.CORES[k]), n); for (const far of [260, 415]) { const o = D.OVER[far][k]; assert.ok(o.length <= 51); o.forEach(([a, b], i) => assert.ok(a <= b && b <= n && (!i || (a <= o[i - 1][0] && b <= o[i - 1][1])))); } }
  // at 10 K and 260 pc the limit is a cell edge of CORES (j = 0), so the two tables must agree there; at 5 K the limit is halved
  for (const k of ['bound', 'loose']) assert.equal(sum(D.CORES[k].filter((q) => q[1] >= 0)), D.OVER[260][k][10]?.[0] ?? 0);
  assert.deepEqual(D.OVER[260].bound[10], [161, 308]); assert.equal(D.OVER[260].loose[10], undefined); for (const far of [260, 415]) assert.equal(D.OVER[far].bound[0][0], D.OVER[far].bound[10][1]);
  const high = new Set(D.CORES.bound.map((q) => q[1]).filter((j) => j >= 0)); for (let j = 0; j <= 10; j++) assert.ok(high.has(j)); // no gap made by rounding
});

test('7.2: falling ball, Larson and Shu', () => {
  [[0.5, 0.837], [0.8, 0.528], [0.9, 0.351], [0.95, 0.229], [0.99, 0.081], [0.999, 0.018]].forEach(([t, r]) => near(M.fallen(t), r, 6e-4));
  rel(M.LARSON.rho, 1.1e-19, 0.005); const b = (T) => (M.LARSON.gas * T * M.LARSON.R) / (M.G * M.LARSON.M), run = M.ballRun(b(10)), fine = M.ballRun(b(10), { N: 180 }); assert.ok(run.collapsed); rel(run.end, fine.end, 0.003); rel((run.end * M.freeFall(M.LARSON.rho)) / M.YEAR, 287000, 0.005);
  assert.equal(M.ballRun(b(12)).collapsed, false); assert.ok(M.ballRun(0.44).collapsed); assert.ok(!M.ballRun(0.47).collapsed); // Larson: limit near 0.46
  for (const N of [45, 90, 180]) { assert.ok(M.ballRun(b(10.9), { N }).collapsed); assert.ok(!M.ballRun(b(11), { N }).collapsed); } // the limit near 10.95 K does not depend on the number of shells
  near(M.ballRun(0).end, 1, 0.002); const slow = run.r.at(-1); assert.ok(slow.at(-1) === 1);
  for (const [x, al, v, m] of [[0.05, 71.5, 5.44, 0.981], [0.1, 27.8, 3.47, 0.993], [0.5, 4.04, 0.735, 1.25], [0.9, 2.22, 0.106, 1.81]]) { const z = M.shuAt(x); rel(z[1], al, 0.004); near(z[2], v, 0.006); near(z[3], m, 0.006); }
  near(M.SHU.at(-1)[3], M.SHU_RATE, 5e-4); rel(((M.SHU_RATE * M.sound(10) ** 3) / M.G / M.MSUN) * M.YEAR, 1.54e-6, 0.01); assert.equal(M.shuShell(1, 0.7), 1); assert.equal(M.shuShell(1, 2.1), 0);
  const l = D.CLOUDS.map((q) => q[1]).sort((a, c) => a - c); near(100 * 10 ** ((l[5] + l[6]) / 2), 2.6, 0.05); near(100 * 10 ** l[0], 1, 1e-9); near(100 * 10 ** l[11], 4.3, 0.05); near(10 ** 0.91, 8, 0.2);
});

test('7.3: smallest piece and mass laws', () => {
  near(M.criticalMass(1e-18, { law: 'larson' }), 0.067, 1e-3); near(M.criticalMass(1e-13), 7.3e-4, 1e-5); const z = M.cascade(1e-11, { rhoOp: 1e-13, g: 0.67 }); rel(z.at, 1e-13, 1e-9); assert.equal(z.n, 1024);
  assert.ok(M.cascade(1e-11, { rhoOp: 1e-13, g: 0.3 }).least < z.least);
  const k = M.LAWS.kroupa, n = (a, b, p = 0) => M.integral(k, a, b, p, 4000); near(n(0.01, 50, 1) / n(0.01, 50), 0.361, 1e-3); near(n(8, 50) / n(0.01, 50), 0.0037, 1e-4); near(n(8, 50, 1) / n(0.01, 50, 1), 0.17, 0.005);
  near(M.chabrier(0.7), 0.0382, 2e-4); assert.ok(D.CENSUS.every((q, i, a) => !i || Math.abs(q[0] - a[i - 1][1]) < 1e-9));
  const low = D.CENSUS.filter((q) => q[1] <= 0.5), w = M.expected(M.LAWS.salpeter, low); assert.ok(w.reduce((a, b) => a + b, 0) > 10 * low.reduce((a, q) => a + q[2], 0));
  const s = M.sampler(k, 1, 50); let L = 0; const r = Lib.rng(4); for (let i = 0; i < 40000; i++) L += Math.log(s(r())); near(M.fitSlope(L / 40000, 40000).slope, 2.3, 0.03);
});

test('7.4: orbits, parcels and the spreading ring', () => {
  [[1e20, 5], [3e20, 45], [1e21, 504], [3.1e21, 4840]].forEach(([j, r]) => rel(M.circular(j), r, 0.01)); near(M.breakUp() / 1e18, 3.04, 0.01);
  for (const b of [1e-4, 0.02, 0.3]) for (const q of [0.3, 1, 1.5]) { const l = M.parcel(1, q, b, 0).land, z = M.parcel(1, q, b, l * (1 - 1e-7)); near(z.x, z.meet, 2e-3 * z.meet + 1e-4); near(z.z, 0, 1e-3); near(M.parcel(1, q, b, 0).x, Math.sin(q), 1e-9); } // the plane is met at the predicted radius
  near(M.parcel(1, 0.8, 1e-9, 0.9).z / Math.cos(0.8), M.fallen(0.9), 1e-4); near(M.settled(1), 1, 2e-3); near(M.settled(0.3775), 0.5, 2e-3); near(M.passes(1), 1, 2e-3);
  const r = M.ringRun(), a = r.spin(r.list[0]); for (const z of r.list) { near(r.mass(z) + z.star, 1, 1e-9); near((r.spin(z) + z.carried) / a, 1, 2e-3); }
  const z = r.list.at(-1); r.x.forEach((x, i) => { if (x > 0.1 && x < 3) near(z.S[i], M.ringExact(x, z.T), 2e-3); }); near(z.star, 1 - Lib.gammaP(0.25, 1 / z.T), 0.003);
  const j = [...D.TURNING].sort((p, q) => p - q); assert.equal(j.length, 30); near((j[14] + j[15]) / 2, 4.2, 0.05); for (const d of D.DISKS) assert.equal(d.counts.reduce((p, q) => p + q, 0), d.n);
});

test('every view stays true and finite at the ends of its controls', () => {
  assert.ok(ends(jeansViz, 'one') > 50); ends(jeansViz, 'box'); ends(jeansViz, 'cores', { distance: '415' }); ends(fallViz, 'free'); ends(fallViz, 'press'); ends(fallViz, 'press', { 'start from': 'settled' }); ends(fallViz, 'rate');
  ends(massViz, 'break'); ends(massViz, 'break', { 'temperature while': 'larson' }); for (const c of ['salpeter', 'kroupa', 'chabrier', 'own']) for (const p of ['mass', 'log']) for (const h of ['0.2', '0.5', '1']) ends(massViz, 'count', { compare: c, 'count stars': p, 'set the height': h }); for (const f of ['salpeter', 'chabrier']) ends(massViz, 'draw', { 'draw from': f });
  ends(diskViz, 'fall'); ends(diskViz, 'seen'); ends(diskViz, 'seen', { 'take the': 'd' }); ends(diskViz, 'rub');
});
test('readouts say what the text says', () => {
  const J = mount(jeansViz); assert.match(J.run(), /it \*\*grows\*\*/); assert.match(J.run({ wavelength: 0.1 }), /oscillates/); assert.match(J.run({ show: 'box', 'length of': 1, time: 100 }), /none can grow/); assert.match(J.run({ 'length of': 2 }), /only the longest can grow/);
  const F = mount(fallViz); assert.match(F.run({ show: 'press' }), /287,000 years/); assert.match(F.run({ temperature: 12 }), /No collapse/); assert.match(F.run({ temperature: 0 }), /201,000 years/);
  for (const [t, near] of [[10, false], [10.5, true], [11, true], [11.5, true], [12, false]]) assert.equal(/lies near 10.95 K/.test(F.run({ temperature: t })), near);
  assert.match(F.run({ show: 'free', time: 50, 'how peaked': 0.1 }), /almost none of the gas/); assert.match(F.run({ 'how peaked': 0 }), /; none of the gas/); assert.match(F.run({ 'how peaked': 2 }), /50\.0% of the gas/);
  assert.doesNotMatch(F.run({ show: 'rate' }), /runs on past/); assert.match(F.run({ 'gas turned': 100 }), /runs on past the right edge\. The red and the dashed/);
  const C = mount(jeansViz); assert.match(C.run({ show: 'cores' }), /are 161 of 469 "bound" and 0 of 216 "unbound" cores; over half of it, 308 and 0\./);
  const K = mount(massViz); assert.match(K.run({ show: 'count' }), /0 of 7 below 0.5/); K.run({ show: 'draw' }); const one = K.run(); K.by('Draw another').press(); assert.notEqual(K.run(), one); K.shared.cluster.set(1); assert.equal(K.run(), one);
});
