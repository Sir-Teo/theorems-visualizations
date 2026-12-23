import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/psych/ch07a.model.shared.js';
import { HERSHENSON as H, KORTE, LATTICE, WERTHEIMER } from '../content/psych/ch07.data.shared.js';
import chapter from '../content/psych/ch07.js';
import syllabus from '../content/psych/syllabus.js';
import { readFileSync } from 'node:fs';
import { rng } from '../assets/js/viz/math.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
/** Runs a view without a browser. Drawing calls do nothing, but every number given to a stage must be finite. */
function mount(viz) {
  const controls = [], shared = {}; let draw, read, rows = [];
  const stage = () => { const real = { el: { style: {} }, width: 300, height: 260, X: (x) => x, Y: (y) => y, inv: (x, y) => [x, y], setView(x, y) { for (const q of [...x, ...y]) assert.ok(Number.isFinite(q)); assert.ok(x[1] > x[0] && y[1] > y[0]); }, clip(f) { f(); return this; }, raster(f) { for (const [x, y] of [[40, 20], [150, 130], [250, 230]]) { const c = f(x, y); if (c) assert.ok(c.every((q) => q >= 100 && q <= 180)); } }, heat(f) { assert.ok(Number.isFinite(f(0.1, 3))); } }; const S = new Proxy(real, { get: (t, k) => t[k] ?? ((...a) => { for (const q of a.flat(3)) if (typeof q === 'number') assert.ok(Number.isFinite(q), `${String(k)} got ${q}`); return S; }) }); return S; };
  const add = (label, value, o = {}) => { const c = { label, value, el: {}, ...o }; controls.push(c); return c; };
  const v = { stage, select: (l, options, value) => add(l, value, { options: options.map((q) => q.value ?? q) }), slider: (l, min, max, value, o) => add(l, value, { min, max, fmt: o?.fmt }), toggle: (l, value) => add(l, value, { options: [false, true] }), button: (l, f) => add(l, null, { press: f }), shareState: (k, o) => { shared[k] = o; }, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, onCleanup() {}, rng: () => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; } };
  viz(v); const by = (l) => { const c = controls.find((q) => q.label === l) ?? controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  return { controls, by, rows: () => rows, run(o = {}) { for (const [l, x] of Object.entries(o)) by(l).value = x; draw(); const s = read(); assert.ok(s && !/NaN|undefined|Infinity|−0(\.0+)?(?![\d.])/.test(s), s); return s; } };
}
const view = (n) => mount(chapter.items[n].viz);

test('entries keep the frozen fields of the syllabus', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7).items.filter((q) => ['7.1', '7.2', '7.3'].includes(q.num)); assert.equal(plan.length, 3);
  for (const p of plan) { const it = chapter.items.find((q) => q.num === p.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); assert.deepEqual(it.deps, p.deps); for (const r of p.refs) assert.ok(it.refs.includes(r)); }
});

test('7.1: Wertheimer’s tables as printed, and the rounding slips the text mentions', () => {
  assert.equal(WERTHEIMER.length, 29); const off = WERTHEIMER.map((r) => Math.abs(r.t + r.a + r.b - r.g)).filter(Boolean).sort((a, b) => a - b); assert.equal(off.at(-1), 19); assert.ok(off.slice(0, -1).every((x) => x <= 2)); assert.equal(off.length, 6);
  const ex = WERTHEIMER.flatMap((r) => [r.a, r.b]); assert.equal(Math.min(...ex), 5); assert.equal(Math.max(...ex), 67);
  assert.equal(M.settings('all').filter((r) => r.kind !== 1).length, 25);
  for (const c of ['blank', 'onset']) assert.equal(M.fewest(c), 1); // neither clock sorts them all
  assert.deepEqual(M.misfits('blank', 40, 140).map((r) => r.words), ['simultaneity, § 8']); assert.deepEqual(M.misfits('onset', 55, 130).map((r) => r.words), ['very slow turn']);
});

test('7.1: Korte’s ratings and the turning point', () => {
  for (const who of Object.keys(KORTE.rating)) { const b = M.bestGaps(who); assert.ok(b[2].last && b[2].gap > b[0].gap && b[1].gap >= b[0].gap); assert.ok(Math.abs(b[2].gap - (b[0].gap * 256) / 183) > 3); }
  near(M.TURN, 12.5, 1e-9); const r = LATTICE.gaps.map((s) => +M.partner(s, 0.04).ratio.toFixed(2)); assert.deepEqual(r, [0.95, 1.04, 1.09, 1.12, 1.13]);
  for (const s of [0.38, 1, 3]) for (const t of [0.027, 0.067]) { const p = M.partner(s, t); assert.ok(p.s3 > 0 && p.v3 < p.v1); near(p.v3, 0.58 * p.v1 - 1, 1e-9); }
  near(M.angle(1, 57.3), 1, 0.001);
});

test('7.2: the running detector agrees with the published formula', () => {
  for (const [f, l, y] of [[1, 20, 0.5], [3, 20, 0.3], [12, 20, 0.0828], [1, 8, -0.3536]]) { near(M.detector({ kind: 'low', f, lambda: l, tau: 0.159 }).mean, y, 5e-4); near(M.formula('low', f, l, 0.159), y, 5e-4); }
  near(M.detector({ kind: 'pure', f: 12, lambda: 20, tau: 0.05 }).mean, -0.5878, 1e-4);
  for (const kind of ['low', 'pure']) for (const f of [0.1, 0.7, 4, 10]) for (const lambda of [6, 9, 10, 25, 60]) for (const tau of [0.02, 0.3]) for (const dir of [1, -1]) { const d = M.detector({ kind, f, lambda, tau, dir, contrast: 0.5 }); near(d.mean, dir * M.formula(kind, f, lambda, tau, 0.5), 3e-4); d.diff.forEach((x, i) => near(x, d.energy[i], 1e-12)); }
  near(M.detector({ kind: 'low', f: 2, lambda: 20, tau: 0.1, least: 400 }).mean, M.detector({ kind: 'low', f: 2, lambda: 20, tau: 0.1, least: 1600 }).mean, 1e-4); assert.equal(M.detector({ kind: 'low', f: 0, lambda: 20, tau: 0.1 }).mean, 0);
});

test('7.2: tuned to a rhythm, not a speed; where the sign fails', () => {
  for (const l of [11, 30, 60]) { let best = 0; for (let f = 0.05; f < 8; f += 0.01) if (M.formula('low', f, l, 0.16) > M.formula('low', best, l, 0.16)) best = f; near(best, M.bestFrequency('low', 0.16), 0.011); }
  near(M.bestFrequency('low', 0.159), 1, 0.002); for (const l of [6, 9.5]) assert.ok(M.formula('low', 1, l, 0.16) < 0); near(M.formula('low', 1, 10, 0.16), 0, 1e-12); near(M.formula('low', 1, 20, 0.16, 0.5) * 4, M.formula('low', 1, 20, 0.16), 1e-12);
  for (let f = 0.1; f < 10; f += 0.1) assert.ok(M.formula('low', f, 20, 0.3) > 0); assert.ok(M.formula('pure', 4, 20, 0.16) < 0);
});

test('7.2: two flashes; order, polarity and the two kinds of half', () => {
  for (const g of [0.02, 0.1, 0.3]) { const a = M.pairPart({ gap: g, tau: 0.16, cell: 'full' }); assert.ok(a > 0); near(M.pairPart({ gap: -g, tau: 0.16, cell: 'full' }), -a, 0.02); near(M.pairPart({ gap: g, tau: 0.16, cell: 'full', b: -1 }), -a, 1e-9); }
  near(M.pairPart({ gap: 0.1, tau: 0.16, cell: 'full' }), 1000 * 0.64 * 0.16 * (1 - Math.exp(-0.05 / 0.16)) ** 2 * Math.exp(-0.05 / 0.16), 0.02); // exact integral of the crossed term
  near(M.flashes({ gap: 0.1, tau: 0.3, cell: 'full', b: 0 }).sum, 0, 0.05); // a single flash has no direction
  assert.ok(M.pairPart({ gap: 0.1, tau: 0.16, cell: 'enhance' }) > 1); near(M.pairPart({ gap: -0.1, tau: 0.16, cell: 'enhance' }), 0, 1e-3); assert.ok(M.pairPart({ gap: -0.1, tau: 0.16, cell: 'suppress' }) < -1); near(M.pairPart({ gap: 0.1, tau: 0.16, cell: 'suppress' }), 0, 1e-3);
});

test('7.3: the two-channel model', () => {
  const m = { down: 1, up: 0, watched: 30, k: 0.4, T: 15 }; assert.ok(M.channels(m, 0).net > 0); near(M.channels(m, M.lasting(m)).net, M.SEEN, 1e-9); near(M.channels({ ...m, up: 1 }, 2).net, 0); assert.equal(M.lasting({ ...m, up: 1 }), 0); near(M.channels(m, -30).net, 0);
  assert.ok(M.lasting({ ...m, watched: 1e5 }) <= 15 * Math.log(0.4 / M.SEEN) + 1e-9);
});

test('7.3: fits against Hershenson’s points', () => {
  const slope = (y, a, b) => { const x = H.watched.slice(a, b).map(Math.log), z = y.slice(a, b).map(Math.log), n = x.length, mx = x.reduce((p, q) => p + q) / n, mz = z.reduce((p, q) => p + q) / n; return x.reduce((s, q, i) => s + (q - mx) * (z[i] - mz), 0) / x.reduce((s, q) => s + (q - mx) ** 2, 0); };
  near(slope(H.total, 0, 3), 0.33, 0.02); near(slope(H.total, 2, 6), 0.49, 0.03); near(slope(H.tau, 0, 3), 0.41, 0.03); near(slope(H.tau, 2, 6), 0.52, 0.03); near(M.bestExponent('total'), 0.4, 0.005);
  for (const key of ['total', 'tau']) { const e = M.bestExponent(key), best = M.fitted(key, 'power', e).miss; assert.ok(best < M.fitted(key, 'power', e + 0.05).miss && best < M.fitted(key, 'power', e - 0.05).miss); assert.ok(M.fitted(key, 'two').miss < 0.08); for (let T = 5; T <= 60; T++) assert.ok(M.fitted(key, 'store', T).miss > 0.3); }
  for (const p of [5, 15, 60]) for (const x of [30, 900]) assert.equal(M.fitted('tau', 'store', p).f(x), p); // the store's one time constant is the reader's
});

test('7.3: the try-out stays inside the flash limits', () => {
  const g = M.texture(rng(73)), N = M.TILE; assert.equal(g.length, N ** 2); assert.match(readFileSync(new URL('../content/psych/ch07.viz.js', import.meta.url), 'utf8'), /M\.texture\(v\.rng\(73\)\)/); // the texture that is shown
  let ups = 0, most = 0; for (let x = 0; x < N; x++) { const up = Array.from({ length: N }, (_, y) => (g[((y + N - 1) % N) * N + x] < 0 && g[y * N + x] >= 0 ? 1 : 0)); up.forEach((u, y) => { ups += u; let k = 0; for (let j = 0; j <= M.DRIFT; j++) k += up[(y + j) % N]; most = Math.max(most, k); }); }
  assert.equal(most, 2); near((ups / N / N) * M.DRIFT, 1.11, 0.01); // full changes in any one second, and on average
  for (const x of [0, 77, 200]) for (let k = 9; k < 30; k++) { let c = 0, d = 0; const all = (y) => (g[y * M.TILE + x]); for (let y = 0; y < M.TILE; y++) { const q = (2 * Math.PI * k * y) / M.TILE; c += all(y) * Math.cos(q); d += all(y) * Math.sin(q); } assert.ok(Math.hypot(c, d) / M.TILE < 0.04); } // no finer stripes, apart from slight clipping (up to 0.025; the wanted stripes reach 0.4)
});

for (const it of chapter.items) test(`${it.num}: the view runs at the ends of every control`, () => {
  const V = mount(it.viz), sliders = V.controls.filter((c) => c.min !== undefined), selects = V.controls.filter((c) => c.options), start = sliders.map((c) => c.value), modes = selects[0]; let n = 0;
  for (const m of modes.options) { modes.value = m; for (const s of selects.slice(1)) { const was = s.value; for (const o of s.options) { s.value = o; for (const pick of ['start', 'min', 'max']) { sliders.forEach((c, j) => { c.value = pick === 'start' ? start[j] : c[pick]; }); V.run(); sliders.forEach((c) => c.fmt?.(c.value)); n++; } sliders.forEach((c, i) => { sliders.forEach((q, j) => { q.value = start[j]; }); for (const x of [c.min, c.max]) { sliders[i].value = x; V.run(); n++; } }); } s.value = was; } }
  assert.ok(n > 100 && V.rows().length > 0);
});

test('sentences follow the state', () => {
  const a = view(0); assert.match(a.run(), /110 ms.*2\.9°/); assert.match(a.run({ show: 'sort' }), /15 of 25.*reach 24/s); assert.match(a.run({ '“both': 40, '“one': 140 }), /24 of 25.*§ 8/s); assert.match(a.run({ people: 'I' }), /6 of 6.*No clash/s); assert.match(a.run({ show: 'korte' }), /5\.1, 5\.1, 10\.35.*5\.1, 6\.1, 7\.1/s); assert.match(a.run({ 'first path: gap': 0.5 }), /turning point/); assert.match(a.run({ 'first path: gap': 0.38 }), /against Korte/);
  const b = view(1); assert.match(b.run(), /\+0\.500.*right/); assert.match(b.run({ 'stripes move': -1 }), /−0\.500.*right/); assert.match(b.run({ 'stripe wavelength': 8 }), /wrong.*finer/); assert.match(b.run({ 'stripe wavelength': 10 }), /half a wave apart/); assert.match(b.run({ 'stripe wavelength': 8, delay: 'low', 'stripes passing': 0 }), /Nothing moves/); 
  const pure = b.controls.find((c) => c.label === 'delay'); pure.value = 'pure'; assert.match(b.run({ 'stripes passing': 4, 'stripe wavelength': 20 }), /too long/); assert.match(b.run({ 'stripe wavelength': 8 }), /two errors/); assert.match(b.run({ show: 'tune' }), /Two errors/);
  assert.match(b.run({ show: 'dots' }), /from A to B/); assert.match(b.run({ 'make the flash': true }), /from B to A.*against/); assert.match(b.run({ 'B flashes': 0 }), /No order/); assert.match(b.run({ cell: 'suppress', 'make the flash': false, 'B flashes': -100 }), /less/);
  const c = view(2); assert.match(c.run(), /move \*\*up/); assert.match(c.run({ watch: 'up' }), /move \*\*down/); assert.match(c.run({ watch: 'both' }), /no aftereffect/);
  assert.match(c.run({ show: 'data' }), /15%/); assert.match(c.run({ law: 'store', measure: 'tau' }), /gives 15 s.*cannot grow/s); assert.match(c.run({ 'time constant of the store': 60 }), /gives 60 s/); assert.match(c.run({ show: 'try' }), /Press Start/);
});

test('7.2: verdicts for two flashes agree with the order, the overlap and the sign', () => {
  const b = view(1); b.run({ show: 'dots' });
  for (const cell of ['full', 'enhance', 'suppress']) for (const dark of [false, true]) for (const tau of [20, 160, 300]) for (let g = -300; g <= 300; g += 10) {
    const s = b.run({ cell, 'make the flash': dark, 'delay time constant': tau, 'B flashes': g }), x = Number(s.match(/adds \*\*([^*]+)\*\*/)[1].replace('−', '-')), good = cell === 'enhance' ? g > 0 : g < 0, where = `${cell} ${dark} ${tau} ${g}: ${s}`;
    assert.equal(/still names a direction/.test(s), cell === 'full' && x !== 0, where); if (cell === 'full') { assert.equal(/has faded/.test(s), x === 0 && g !== 0, where); continue; }
    assert.equal(/has faded/.test(s), x === 0 && good, where); assert.equal(/needs [AB] before/.test(s), x === 0 && !good, where); assert.equal(/overlap/.test(s), x !== 0 && !good, where); if (x !== 0 && !good) assert.ok(Math.abs(g) < 50, where); assert.equal(/enhancement|holds A down/.test(s), x !== 0 && good && !dark, where);
    if (x !== 0) assert.equal(/\bmore\b/.test(s), x > 0, where);
  }
});

test('7.2: only a true zero is called zero', () => {
  const b = view(1), kind = b.controls.find((c) => c.label === 'delay');
  for (const k of ['low', 'pure']) for (const f of [0.1, 1, 5, 7.7]) for (const w of [6, 9.5, 10, 10.5, 60]) for (const tau of [20, 65, 100, 300]) for (const con of [0.1, 0.2, 1]) {
    kind.value = k; const s = b.run({ 'stripes passing': f, 'stripe wavelength': w, 'delay time constant': tau, contrast: con }), exact = M.formula(k, f, w, tau / 1000, con), zero = Math.abs(exact) < 1e-9, m = Number(s.match(/output \*\*([^*]+)\*\*/)[1].replace('−', '-'));
    assert.equal(/zero/.test(s), zero, s); assert.equal(Math.sign(m), zero ? 0 : Math.sign(exact), s);
  }
  kind.value = 'low'; assert.match(b.run({ 'stripes passing': 0.1, 'stripe wavelength': 60, 'delay time constant': 160, contrast: 0.1 }), /\+0\.00050.*formula \+0\.00050.*right/);
});

test('7.2: mean light leaves the mean output alone but adds a ripple', () => {
  const n = 4000, tau = 0.16, { phase, gain } = M.lag('low', 1, tau); let lo = 9, hi = -9, sum = 0;
  for (let i = 0; i < n; i++) { const t = (2 * Math.PI * i) / n, q = (2 * Math.PI * M.SPACING) / 20, x = (1 + gain * Math.sin(t - phase)) * (1 + Math.sin(t - q)) - (1 + Math.sin(t)) * (1 + gain * Math.sin(t - q - phase)); lo = Math.min(lo, x); hi = Math.max(hi, x); sum += x / n; }
  near(sum, M.formula('low', 1, 20, tau), 1e-9); assert.ok(hi - lo > 1.9);
});

test('numbers quoted in the text', () => {
  const t = JSON.stringify(chapter.items); near(H.total[0], 15, 0.3); near(H.tau[0], 6, 0.4); near(H.tau.at(-1), 32, 0.6); assert.match(t, /from about 6 s to about 32 s/); assert.match(t, /12\.5°\/s/); assert.match(t, /about once a second, and never more than twice/);
  for (const it of chapter.items) { const n = it.statement.replace(/\$\$[\s\S]*?\$\$/g, ' ').split(/\s+/).filter(Boolean).length; assert.ok(n >= 60 && n <= 135, `${it.num} ${n}`); }
});
