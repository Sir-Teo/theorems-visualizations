import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as H from '../content/ctrl/ch07a.model.shared.js'; import * as V from '../content/ctrl/ch07.viz.js'; import chapter from '../content/ctrl/ch07.js'; import syllabus from '../content/ctrl/syllabus.js'; import { MOTH_HZ, MOTHS } from '../content/ctrl/ch07.data.shared.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), nearC = (a, b, e, m = '') => { near(a[0], b[0], e, m); near(a[1], b[1], e, m); };
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...q) => { for (const x of q) assert.ok(text[n].includes(x), `${n}: ${x}`); };
const count = (k, K, o = {}) => { const L = H.LOOPS[k]; return H.trace(H.loopAt(L, K), H.pieces({ axis: L.axis, ...o })); };

test('plan is kept', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7); assert.equal(chapter.title, plan.title); assert.deepEqual(chapter.items.map((i) => i.num), ['7.1', '7.2', '7.3', '7.4', '7.5']);
  for (const i of chapter.items) { const p = plan.items.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); const words = i.statement.replace(/\$\$[^]*?\$\$/g, '').split(/\s+/).length; assert.ok(words >= 60 && words <= 150, `${i.num} statement ${words} words`); }
});
test('7.1: the sine test gives L after the transient, and only for a stable cut loop', () => {
  for (const k of ['lags', 'ringing']) for (const w of [0.2, 0.7, 1, 2.3, 5]) { const L = H.loopAt(H.TESTS[k])([0, w]); nearC(H.sineTest(H.TESTS[k], w, 250).L, L, 1e-6, k + w); nearC(H.sineTest(H.TESTS[k], w, 7).L, H.sineTest(H.TESTS[k], w, 7, { jump: true }).L, 1e-9); nearC(H.sineTest(H.TESTS[k], w, 7, { per: 96 }).L, H.sineTest(H.TESTS[k], w, 7).L, 5e-3); }
  const g = (t) => H.cabs(H.sineTest(H.TESTS.runaway, 1, t).L); near(g(21) / g(20), Math.E, 1e-6); near(1 / 0.075, 13.33, 0.01); says('7.1', '13.3 s');
});
test('7.1: noise in the closed loop', () => {
  const L = [-0.883, -1.213]; for (const [q, x] of [[3, [-0.912, -0.91]], [1, [-0.941, -0.606]]]) nearC(H.plainLimit(L, 1 / q), x, 1e-3); for (const rho of [0.3, 1, 3]) { const e = H.closedTest(L, rho, 40000, 5).at(-1); nearC(e.plain, H.plainLimit(L, rho), 0.03); nearC(e.cross, L, 0.05); } const z = H.closedTest(L, 0, 3, 1).at(-1); nearC(z.plain, L, 1e-12); nearC(z.cross, L, 1e-12);
});
test('7.1: moth data agree with the published error column and the checked crossover brackets', () => {
  assert.equal(MOTH_HZ.length, 18); assert.ok(fs.statSync(new URL('../content/ctrl/ch07.data.shared.js', import.meta.url)).size < 40000); let least = 99, most = 0;
  const want = { Manduca: [1.9, 2.3, 1.9], Deilephila: [2.3, 2.3, 2.3], Macroglossum: [2.9, 2.9, 2.9] }; for (const [k, rows] of Object.entries(MOTHS)) rows.forEach((row, l) => { assert.equal(row.length, 18); const Ls = row.map((f) => { const z = H.pairs(f); least = Math.min(least, z.length); most = Math.max(most, z.length); return H.cabs(H.openFrom(H.mean(z))); }), last = Ls.reduce((s, x, i) => (x > 1 ? i : s), -1); assert.equal(MOTH_HZ[last], want[k][l]); assert.ok(Ls.slice(0, last + 1).every((x) => x > 1), 'one passage only'); });
  nearC(H.mean(H.pairs(MOTHS.Manduca[0][0])), [0.8763, -0.0566], 2e-3); assert.equal(least, 3); assert.equal(most, 15); says('7.1', 'with 3 to 15 animals'); const H1 = H.mean(H.pairs(MOTHS.Manduca[0][7])), L = H.openFrom(H1); near(1 / H.cabs([1 + L[0], L[1]]), H.cabs([1 - H1[0], H1[1]]), 1e-12);
});
test('7.2: factors, corners, the pupil, the drive and the twins', () => {
  const l = H.FACTORS.lags(1, 1), e = (f, w) => f.gain(w) - f.gainLine(w), p = (w) => l.phase(w) - l.phaseLine(w); near(e(l, 1), -3.0103, 1e-4); near(e(l, 2), -0.969, 1e-3); near(e(l, 0.1), -0.0432, 1e-4); near(Math.abs(p(0.1)), 5.71, 0.005); near(Math.abs(p(10)), 5.71, 0.005); near(p(1), 0, 1e-12); assert.ok(H.logseq(0.001, 1000, 3000, (w) => Math.abs(p(w))).every((x) => x < 5.72));
  for (const [z, x] of [[0.03, 24.4], [0.1, 14], [0.3, 4.4], [0.5, 0], [1, -6]]) near(e(H.FACTORS.swing(1, z), 1), x, 0.05);
  const c = H.loopAt({ n: [4 * 1 * 1, 0.8], d: [0, 1, 1], tau: 0.1 }), S = H.sumOf([H.FACTORS.gain(4), H.FACTORS.integrators(1), H.FACTORS.lags(1, 1), H.FACTORS.zero(5), H.FACTORS.delay(0.1)]); for (const w of [0.05, 1, 7]) { near(S.gain(w), H.dB(H.cabs(c([0, w]))), 1e-9); near(H.wrap((S.phase(w) / H.DEG) - H.carg(c([0, w]))), 0, 1e-9); }
  const eye = H.sumOf([H.FACTORS.gain(0.17), H.FACTORS.lags(12.5, 3), H.FACTORS.delay(0.2)]); near(eye.phase(7.554), -180, 0.02); near(10 ** (eye.gain(7.554) / 20), 0.1066, 1e-4); near(1 / 0.1066, 9.383, 0.01); near(H.afm().gain(0.001), H.dB(5), 1e-3);
  for (const k of ['zero', 'pole', 'delay']) for (const w of [0.02, 0.5, 30]) near(H.cabs(H.twinAt(k, 0.7)([0, w])), H.cabs(H.twinAt('none')([0, w])), 1e-12); near(H.twinStep('none', 0, 200), 1, 1e-6); near(H.twinStep('zero', 0, 0), 0, 1e-12); assert.ok(H.twinStep('zero', 0, 0.2) < 0); says('7.2', '7.55 rad/s with a gain of 0.107', '9.4 times');
});
test('7.3: published values of the delay loop, the far arc and the change of speed', () => {
  const f = H.loopAt(H.CURVES.delay), z = f([0, 1.3065]); near(z[1], 0, 1e-4); near(z[0], -0.5172, 1e-4); near(H.cabs(f([0, 0.6325])), 1, 1e-3); says('7.3', '−0.517$, at 1.31'.replace('−', '-').replace('$', '$')); near(H.loopAt(H.CURVES.motor)([0, 0.001])[0], -2, 1e-4);
  const c = H.CURVES.delay, g = H.loopAt(H.faster(c, 3)); nearC(g([0, 2.4]), f([0, 0.8]), 1e-12); for (const [k, r, e] of [['strict', 100, 4e-6], ['direct', 1000, 3e-3]]) for (const t of [-1.5, 0, 1]) { const q = H.loopAt(H.FAR[k])([r * Math.cos(t), r * Math.sin(t)]); near(H.cabs([q[0] - H.FAR[k].end, q[1]]), 0, e); }
});
test('7.4: N + P equals the exact count of roots, on many gains, whatever the path is cut into', () => {
  let n = 0; for (const k of ['lags', 'cond', 'unstable', 'int1', 'int2', 'int3', 'pair', 'pairlag']) for (let i = 0; i <= 60; i++) { const K = Number((10 ** (-1.5 + (3 * i) / 60)).toPrecision(3)), c = H.closedLoop(H.LOOPS[k], K); if (c.axis) continue; const t = count(k, K); near(t.raw, t.N, 1e-9); assert.equal(t.N + H.LOOPS[k].P, c.right, `${k} ${K}`); assert.equal(H.crossings(t.rows).reduce((s, x) => s + x.sign, 0), t.N, `crossings ${k} ${K}`); assert.ok(t.worst < 0.21); n++; } assert.ok(n > 450);
  for (const [k, K, N, Z] of [['cond', 0.15, 2, 2], ['cond', 0.05, 0, 0], ['cond', 1, 0, 0], ['unstable', 0.3, 0, 1], ['unstable', 1, -1, 0], ['lags', 12, 2, 2]]) { const t = count(k, K); assert.equal(t.N, N); assert.equal(H.closedLoop(H.LOOPS[k], K).right, Z); } assert.equal(H.closedLoop(H.LOOPS.lags, 8).axis, 2); assert.equal(H.closedLoop(H.LOOPS.unstable, 0.5).axis, 1);
  for (const k of [[1 / 12, 0], [2 / 9, 1]]) { const lo = H.closedLoop(H.LOOPS.cond, k[0] * 0.999).right, hi = H.closedLoop(H.LOOPS.cond, k[0] * 1.001).right; assert.deepEqual([lo, hi], k[1] ? [2, 0] : [0, 2]); } const f = H.loopAt(H.LOOPS.cond); nearC(f([0, 2]), [-12, 0], 1e-9); nearC(f([0, 3]), [-4.5, 0], 1e-9);
});
test('7.4: arrows add up to the turns of the curve; the hidden pole; the direct path', () => {
  for (const [k, K] of [['lags', 12], ['cond', 0.15], ['unstable', 1], ['unstable', 0.3]]) { const t = count(k, K, { r: 0.3, R: 5 }), a = H.closedLoop(H.LOOPS[k], K).roots.map((p) => H.turning(t.rows, p)), b = H.LOOPS[k].poles.map((p) => H.turning(t.rows, p)); for (let i = 0; i < t.rows.length; i += 37) near(a.reduce((s, x) => s + x[i], 0) - b.reduce((s, x) => s + x[i], 0), t.rows[i].turn, 1e-9); }
  for (let i = 0; i <= 20; i++) { const a = Number((0.5 + i / 20).toFixed(2)), L = H.hiddenLoop(a), t = H.trace(H.loopAt(L), H.pieces({ axis: L.axis })), z = H.rootsOf(H.hiddenPoly(a)).filter((q) => q[0] > 1e-9).length; assert.equal(z, 1); assert.equal(t.N + L.P, a === 1 ? 0 : 1); } near(H.hidden(1, 0).at(-1)[1], 1, 1e-3); assert.ok(Math.abs(H.hidden(1, 0.001, { end: 12 }).at(-1)[1]) > 50);
  for (const [A, p] of [[0.5, -1 / 3], [1.5, 1], [3, -2]]) near((A - 1) / (2 - A), p, 1e-12); const r = H.rootsOf([1 - 3, 2 + 0.001 - 3, 0.002]).map((q) => q[0]); near(Math.max(...r), 501.5, 0.1);
});
test('7.5: both rules, the table of the checker, too large a half-circle, the double integrator', () => {
  for (const [k, K, a, b, Z] of [['int1', 1, 0, -1, 0], ['int1', 3, 2, 1, 2], ['int2', 1, 0, -2, 0], ['int3', 4, 0, -3, 0], ['pair', 0.5, 0, -2, 0], ['pairlag', 0.5, 2, 0, 2]]) for (const r of [0.01, 0.003]) { assert.equal(count(k, K, { r }).N, a); assert.equal(count(k, K, { r, side: 'left' }).N, b); assert.equal(H.closedLoop(H.LOOPS[k], K).right, Z); }
  assert.equal(count('int3', 0.1, { r: 0.8 }).N, 0); assert.equal(H.closedLoop(H.LOOPS.int3, 0.1).right, 2); const d = H.doubled(0.5); near(d.cross, 1.272, 1e-3); near(d.margin, 51.83, 0.01); near(d.near.d, 0.866, 1e-4); near(d.near.w, 1.414, 1e-2); near(H.doubled(0).near.d, 0, 1e-9); near(Math.max(...H.stepResponse([1, 1, 1], [1, 1], { time: 20, samples: 4000 }).map((q) => q[1])), 1.3, 0.005);
});

test('7.1: no animal is counted twice', () => {
  for (const [k, rows] of Object.entries(MOTHS)) rows.forEach((row, l) => { const n = Math.min(...row.map((f) => f.length / 2)); for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) assert.ok(row.some((f) => f[2 * a] !== f[2 * b] || f[2 * a + 1] !== f[2 * b + 1]), `${k} ${l}: records ${b + 1} and ${a + 1} are the same`); });
  assert.ok(MOTHS.Deilephila[1].every((f) => f.length === 26)); near(H.cabs(H.openFrom(H.mean(H.pairs(MOTHS.Deilephila[1][0])))), 5.28, 0.01); says('7.1', 'records 10 and 14 are identical');
});
test('7.3: the arrows from the poles give |L|', () => { for (const c of Object.values(H.CURVES)) for (const w of [0.3, 1, 4.5]) near(c.top / c.poles.reduce((q, p) => q * Math.hypot(p, w), 1), H.cabs(H.loopAt(c)([0, w])), 1e-12); });
test('7.4: the sums printed at the rings add up to N', () => {
  for (const k of ['lags', 'cond', 'unstable']) for (let i = 0; i <= 60; i++) { const K = Number((10 ** (-1.5 + (3 * i) / 60)).toPrecision(3)); if (H.closedLoop(H.LOOPS[k], K).axis) continue; const t = count(k, K), g = H.passages(H.crossings(t.rows)); assert.equal(g.reduce((s, q) => s + q.sum, 0), t.N); }
  const g = H.passages(H.crossings(count('cond', 1).rows)); assert.deepEqual(g.map((q) => [q.sum, q.count]), [[-2, 2], [2, 2]]); near(g[0].x, -4.5, 0.05); near(g[1].x, -12, 0.3); assert.deepEqual(H.passages(H.crossings(count('lags', 12).rows)).map((q) => q.sum), [2]);
});
test('7.5: mixing the rules is wrong by the poles on the axis, counted with order', () => { for (const [k, m] of [['int1', 1], ['int2', 2], ['int3', 3], ['pair', 2], ['pairlag', 2]]) for (const K of [1, 3]) { const c = H.closedLoop(H.LOOPS[k], K).right; assert.equal(count(k, K, { r: 0.01 }).N + m - c, m); assert.equal(count(k, K, { r: 0.01, side: 'left' }).N - c, -m); } });

/* Runs the views without a browser, to test what readouts and legends say. */
function run(fn) {
  const controls = [], buttons = {}, stages = []; let draw, read, legend; const add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false, style: {} }, ...o, set: (x) => { c.value = o.int ? Math.round(x) : x; } }; controls.push(c); return c; };
  const stage = (o) => { const s = { o, bounds: null, el: { style: {} }, canvas: { style: {}, addEventListener() {} }, xr: o.x ?? [-9, 9], yr: o.y ?? [-9, 9], calls: [], handles: [], X: (x) => ((x - s.xr[0]) / (s.xr[1] - s.xr[0])) * 300, Y: (y) => ((s.yr[1] - y) / (s.yr[1] - s.yr[0])) * 300, inv: (a, b) => [s.xr[0] + (a / 300) * (s.xr[1] - s.xr[0]), s.yr[1] - (b / 300) * (s.yr[1] - s.yr[0])], setLabels() {}, setTicks() {}, setTitle: (q) => { s.title = q; }, setView: (x, y) => { s.xr = x; s.yr = y; }, clip: (f) => f(), heat: (f, q) => { for (const x of s.xr) for (const y of s.yr) assert.ok(Number.isFinite(f(x, y))); s.calls.push(['heat', [{ color: q.color }]]); }, handle: (x, y, q) => { const h = { x, y, ...q, set: (a, b) => { h.x = a; h.y = b; } }; s.handles.push(h); return h; } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { t.calls.push([k, a]); }), set: (t, k, x) => { t[k] = x; return true; } }); };
  fn({ stage, color: (c) => c, select: (l, o, d) => add(l, d, { options: o.map((q) => q.value ?? q) }), slider: (l, a, b, d, o = {}) => add(l, d, { min: a, max: b, int: o.int }), button: (l, f) => { buttons[l] = f; return { hidden: false }; }, invalidate() {}, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, onCleanup() {} });
  const go = (set = {}) => {
    for (const [l, x] of Object.entries(set)) { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); if (c.options) assert.ok(c.options.includes(x), x); else assert.ok(x >= c.min && x <= c.max); c.value = x; } stages.forEach((s) => { s.calls = []; }); draw(); const out = read(), at = JSON.stringify(set) + out, plain = out.replace(/\*\*|\$|\\[a-z]+|\\/g, '');
    assert.doesNotMatch(out, /NaN|undefined|Infinity|null|−0(\.0+)?(?![.\d])/, at); assert.ok(plain.length <= 300, `${plain.length} characters ${at}`);
    const shown = stages.filter((s) => s.el.style.display !== 'none'), used = JSON.stringify(shown.flatMap((s) => [...s.calls, ...s.handles.filter((h) => h.visible !== false).map((h) => ({ color: h.color }))]));
    for (const r of legend) assert.ok(used.includes(`"${r[0]}"`), `legend ${r[1]} ${at}`); const named = new Set([...legend.map((q) => q[0]), 'ink', 'muted', 'faint', 'grid']); for (const q of used.matchAll(/"color":"(\w+)"/g)) assert.ok(named.has(q[1]), `${q[1]} without a legend entry ${at}`);
    for (const s of shown) { for (const [k, a] of s.calls) { const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x)); assert.ok(!bad(a), `${k} ${at}`); if (k === 'dot') assert.ok(a[0] >= s.xr[0] - 1e-9 && a[0] <= s.xr[1] + 1e-9 && a[1] >= s.yr[0] - 1e-9 && a[1] <= s.yr[1] + 1e-9, `${s.o.title}: dot off the chart ${a.slice(0, 2)} in ${s.xr} ${s.yr} ${at}`); } for (const h of s.handles) if (h.visible !== false) assert.ok(h.x >= s.xr[0] && h.x <= s.xr[1] && h.y >= s.yr[0] && h.y <= s.yr[1], `${s.o.title}: handle off the chart ${h.y} in ${s.yr} ${at}`); }
    return out;
  };
  return Object.assign(go, { buttons, stages, controls, value: (l) => controls.find((q) => q.label.startsWith(l)).value });
}
const REAL = (o, re) => { const q = re.exec(o); assert.ok(q, `${re} in ${o}`); return Number(q[1].replace('−', '-')); };
test('7.1 readouts at the ends', () => {
  const r = run(V.loopResponseViz); for (const k of ['lags', 'ringing', 'runaway']) for (const w of [0.2, 1, 5]) for (const t of [0, 3, 90]) r({ show: 'cut', loop: k, 'frequency of the sine': w, 'wait before': t });
  assert.match(r({ loop: 'lags', 'frequency of the sine': 1, 'wait before': 3 }), /wait longer/); assert.match(r({ 'wait before': 20 }), /nearly gone/);
  for (const loop of ['lags', 'ringing']) for (let w = 0.2; w <= 5; w += 0.4) for (const t of [0, 0.5, 1.5, 3, 4.5, 6, 8, 20, 40, 60, 90]) { const o = r({ loop, 'frequency of the sine': w, 'wait before': t }), L = H.loopAt(H.TESTS[loop])([0, w]), Q = H.sineTest(H.TESTS[loop], w, t).L, off = H.cabs([Q[0] - L[0], Q[1] - L[1]]) / H.cabs(L), said = /off by (less than )?([\d.]+)%/.exec(o); near(said[1] ? 0 : Number(said[2]) / 100, off, 0.0101); assert.equal(/nearly gone/.test(o), !/wait longer/.test(o)); if (/nearly gone/.test(o)) assert.ok(off < 0.03, o); if (t === 90) assert.match(o, /nearly gone/); }
  assert.match(r({ loop: 'ringing', 'frequency of the sine': 5, 'wait before': 0.5 }), /wait longer/);
  for (const w of [0.2, 1, 5]) for (const q of [0, 0.1, 1, 4]) for (const n of [1, 2, 30, 1000]) for (const s of [1, 7, 20]) r({ show: 'closed', 'frequency of the sine': w, 'noise power': q, records: n, 'noise sample': s });
  for (const s of ['Manduca', 'Deilephila', 'Macroglossum']) for (const l of ['0', '1', '2']) for (let i = 0; i < 18; i++) r({ show: 'moth', species: s, light: l, 'flower frequency': i });
});
test('7.2 readouts at the ends', () => {
  const r = run(V.bodeViz); for (const K of [0.01, 1, 100]) for (const i of ['0', '1', '2']) for (const l of ['0', '1', '3']) for (const z of ['off', 'on']) for (const t of [0, 0.3, 1]) for (const w of [0.01, 1, 100]) r({ show: 'build', 'gain K': K, integrators: i, lags: l, zero: z, delay: t, 'marked frequency (rad': w, 'corner of the lags': 100, 'corner of the zero': 0.1 });
  r.buttons['load a model of the eye’s pupil'](); const o = r({}); near(REAL(o, /at ([\d.]+) rad\/s, with/), 7.55, 0.006); near(REAL(o, /gain of ([\d.]+)\./), 0.107, 5e-4);
  for (const f of ['lag', 'swing', 'afm']) for (const z of [0.01, 0.5, 1]) for (const x of [0.05, 1, 20]) r({ show: 'lines', factor: f, damping: z, 'marked frequency ÷': x, 'marked frequency (kHz)': Math.max(0.5, x) }); assert.match(r({ factor: 'lag', 'marked frequency ÷': 1 }), /3\.01 dB below/); assert.match(r({ factor: 'lag', 'marked frequency ÷': 0.1 }), /5\.7°/); assert.match(r({ factor: 'swing', damping: 0.5, 'marked frequency ÷': 1 }), /0\.00 dB/);
  for (const c of ['zero', 'pole', 'delay']) for (const t of [0, 0.5, 2]) for (const w of [0.01, 1, 100]) r({ show: 'twins', change: c, 'added delay': t, 'marked frequency (rad': w });
});
test('7.3 readouts at the ends', () => {
  const r = run(V.nyquistPlotViz); for (const k of ['delay', 'lags', 'motor']) for (const w of [-4.5, -0.05, 0, 0.05, 1.3, 4.5]) for (const d of ['both', 'up']) r({ show: 'image', loop: k, frequency: w, draw: d }); assert.match(r({ loop: 'motor', frequency: 0, draw: 'both' }), /infinite/);
  for (const k of ['strict', 'direct', 'improper']) for (const R of [1, 2, 5, 20, 47, 100]) { const o = r({ show: 'arc', 'loop at high': k, radius: R }); if (k !== 'improper') { const c = H.FAR[k], far = Math.max(...H.seq(-Math.PI / 2, Math.PI / 2, 400, (t) => { const z = H.loopAt(c)([R * Math.cos(t), R * Math.sin(t)]); return H.cabs([z[0] - c.end, z[1]]); })), said = REAL(o, /within \*\*([\d.]+)/); assert.ok(said >= far - 1e-12 && said < 1.11 * far, `${said} ${far}`); } } for (const c of [0.2, 1, 5]) r({ show: 'speed', 'speed-up': c });
});
test('7.4 readouts at the ends agree with the roots', () => {
  const r = run(V.criterionViz); for (const m of ['count', 'why']) for (const k of ['lags', 'cond', 'unstable']) for (const K of [0.03, 0.15, 0.5, 1, 8, 12, 30]) for (const u of [0, 60, 100]) { const o = r({ show: m, loop: k, 'gain K': K, [m === 'why' ? 'way round' : 'way along']: u }), c = H.closedLoop(H.LOOPS[k], K); if (c.axis) { assert.match(o, /not defined|no count/); continue; } if (m === 'count') { assert.equal(REAL(o, /Z = N \+ P = \*\*(−?\d+)/), c.right); assert.equal(/\*\*stable/.test(o), c.right === 0); } else { const q = [...o.matchAll(/\*\*(−?\d+)\*\*/g)].map((x) => x[1]); assert.equal(q[0], q[1]); } }
  for (const k of ['lags', 'unstable']) { r({ show: 'count', loop: k, 'gain K': 1 }); r.buttons['set K exactly to the limit'](); assert.match(r({}), /not defined/); }
  for (const a of [0.5, 0.95, 1, 1.05, 1.5]) for (const p of ['no', 'yes']) r({ show: 'hidden', 'zero of': a, 'small push': p });
});
test('7.5 readouts at the ends: the verdict is right exactly when the sum is explained', () => {
  const r = run(V.indentationViz); for (const k of ['int1', 'int2', 'int3', 'pair', 'pairlag']) for (const K of [0.1, 0.5, 1, 2, 3, 5]) for (const s of ['right', 'left']) for (const p of ['no', 'yes']) for (const q of [0.01, 0.2, 0.9]) for (const w of [0, 25, 100]) { const o = r({ show: 'round', 'poles on': k, 'gain K': K, pass: s, 'axis poles': p, radius: q, way: w }); if (/exactly/.test(o)) continue; const sum = REAL(o, /N \+ P = \*\*(−?\d+)/), Z = REAL(o, /axis: \*\*(\d+)/); if (/The count is right/.test(o)) assert.equal(sum, Z, o); else if (/too large/.test(o)) assert.notEqual(sum, Z, o); else assert.equal(sum === Z, /by accident/.test(o), o); }
  assert.match(r({ 'poles on': 'int3', 'gain K': 0.1, radius: 0.8, pass: 'right', 'axis poles': 'no' }), /leaves out 2/); for (let i = 0; i <= 20; i++) r({ show: 'double', damping: i / 20 });
});
