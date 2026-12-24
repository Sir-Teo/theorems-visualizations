import test from 'node:test'; import assert from 'node:assert/strict';
import * as H from '../content/pchem/ch07a.model.shared.js'; import * as V from '../content/pchem/ch07.viz.js'; import { JANAF } from '../content/thermo/ch04.shared.js';
import * as M from '../assets/js/viz/math.js'; import chapter from '../content/pchem/ch07.js'; import syllabus from '../content/pchem/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...s) => s.forEach((x) => assert.ok(text[n].includes(x), `${n}: ${x}`));
const { R, T0 } = H;

test('plan is kept', () => { const c = syllabus.chapters.find((q) => q.n === 7); assert.equal(chapter.title, c.title); assert.deepEqual(chapter.items.map((i) => i.num), ['7.1', '7.2', '7.3', '7.6']); for (const i of chapter.items) { const p = c.items.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); for (const r of p.refs) assert.ok(i.refs.some((q) => q.startsWith(r)), r); } });

test('table values agree with the copy in thermo 4 and with each other', () => {
  for (const k of ['NO2', 'N2O4']) { assert.equal(H.HF[k], JANAF[k].H); near(-H.GF[k] / (R * T0 * Math.LN10), JANAF[k].logKf[0][1], 6e-4); }
  assert.deepEqual(H.NH3, JANAF.NH3.logKf); near(H.DG0, 4.729, 1e-9); near(H.DH0, 57.111, 1e-9); near(H.DH0 - T0 * (2 * JANAF.NO2.S - JANAF.N2O4.S) / 1000, H.DG0, 2e-3);
  for (const [T, a, b] of [[400, -7.517, -16.742], [500, -6.672, -16.518]]) near(Math.log10(H.Kof(H.dGstd(T), T)), 2 * a - b, 0.02 + (T - 400) / 2000, `constant enthalpy at ${T}`);
  // USGS: log K_f printed beside each Gibbs energy guards against reading errors of the scan
  const logs = [[65.23, 35.93, 25.83], [56.52, 31.33, 22.97], [49.55, 27.65, 20.68], [43.86, 24.64, 18.80], [39.10, 22.10, 17.24]]; H.LIME.forEach(([T, ...g], i) => g.forEach((x, j) => near(-x / (R * T * Math.LN10), logs[i][j], 0.012, `${T}/${j}`)));
});
test('7.1 slope, valley, equations, densities', () => {
  for (const p of [0.1, 1, 10]) { const best = H.alphaEq(H.Kof(H.DG0), p); for (const x of [0.001, 0.2, 0.7, 0.999]) { const u = H.potentials(1 - x, 2 * x, p), d = 1e-6; near((H.totalG(1 - x - d, 2 * (x + d), p) - H.totalG(1 - x + d, 2 * (x - d), p)) / (2 * d), 2 * u.NO2 - u.N2O4, 2e-5); } let low = 0; for (let i = 0; i <= 1e4; i++) if (H.totalG(1 - i / 1e4, i / 5e3, p) < H.totalG(1 - low, 2 * low, p)) low = i / 1e4; near(low, best, 1e-4); near(H.extentEq(1, 0, p, [-1, 2]), best, 1e-12); }
  near(H.alphaEq(H.Kof(H.DG0), 1), 0.189, 5e-4); near(H.totalG(1, 0, 1), 97.787, 1e-9); near(H.totalG(0, 2, 1), 102.516, 1e-9); near(H.totalG(1 - 0.18915, 2 * 0.18915, 1), 96.838, 1e-3); says('7.1', '97.79', '102.52', '96.84', '0.189');
  for (const [a, b] of [[1, 1.5], [0, 0.1], [2, 2], [0.3, 0.1]]) { const A = H.extentEq(a, b, 1, [-1, 2]), B = H.extentEq(a, b, 1, [-0.5, 1]), C = H.extentEq(a, b, 1, [1, -2]); near(B, 2 * A, 1e-9); near(C, -A, 1e-9); const n1 = a - A, n2 = b + 2 * A; near((n2 / (n1 + n2)) ** 2 / (n1 / (n1 + n2)), H.Kof(H.DG0), 1e-8); }
  const known = [0.201, 0.273, 0.315, 0.421, 0.545, 0.657, 0.762, 0.834, 0.890]; let s = 0; H.DEVILLE.forEach(([t, D], i) => { const T = t + 273.15, q = H.alphaEq(H.Kof(H.dGstd(T), T), 1), m = H.extentFromDensity(D); if (known[i]) near(q, known[i], 1e-3); if (i < 12) s += (m - q) ** 2; assert.equal(m > 1, i >= 12); let low = 0; for (let k = 0; k <= 2000; k++) if (H.relG(k / 2000, T) < H.relG(low, T)) low = k / 2000; near(low, q, 1e-3); }); near(Math.sqrt(s / 12), 0.013, 5e-4); says('7.1', 'is 0.013');
});
test('7.2 quotient, direction, closed vessel, ammonia', () => {
  near(H.drG(1, 1, T0), 4.729, 1e-9); near(H.drG(0.5, 0.5, T0), 3.01, 0.005); assert.ok(H.drG(0.1, 0.1, T0) < 0); near(H.DH0 * T0 / (H.DH0 - H.DG0), 325, 0.1); says('7.2', 'At 325 K');
  for (const T of [270, 298.15, 400]) for (const a of [0.01, 1, 10]) for (const b of [0.01, 0.5, 10]) { const s = H.closedShift(a, b, T), g = H.drG(a, b, T); assert.equal(Math.sign(s), -Math.sign(g)); near(H.drG(a - s, b + 2 * s, T), 0, 1e-6); const n = a + b, d = 1e-6, G = (x) => (a - x) * Math.log((a - x) / (n + x)) + (b + 2 * x) * Math.log((b + 2 * x) / (n + x)) + (n + x) * Math.log(n); near(H.dGstd(T) + (R * T * (G(d) - G(-d))) / (2 * d), g, 1e-3); }
  for (const T of [298.15, 500, 700]) for (const p of [[0.001, 0.001, 100], [100, 100, 0.001], [0.01, 0.01, 1], [100, 0.001, 100], [0.001, 100, 1]]) { const z = H.ammoniaParts(p, T), e = H.ammoniaRest(p, T); near(H.ammoniaParts(e.p, T).sum / z.std, 0, 1e-5); assert.equal(Math.sign(e.x), -Math.sign(z.sum)); assert.ok(e.p.every((q) => q > 0 && q < 1e3), String(e.p)); }
  near(H.ammoniaG(298.15), 2 * -16.367, 0.01); assert.ok(H.ammoniaParts([0.01, 0.01, 1], T0).sum > 0); const flip = (i) => { let x = 0.01; const p = [0.01, 0.01, 1]; while (H.ammoniaParts(p, T0).sum > 0) p[i] = x *= 1.01; return x; }; assert.ok(flip(1) < 0.06 && flip(0) > 1.5 && flip(0) < 100);
});
test('7.3 constants, errors, counts, equations', () => {
  near(R * T0 * Math.LN10, 5.708, 1e-3); near(R * 500 * Math.LN10, 9.57, 5e-3); near(Math.exp(1 / (R * T0)), 1.5, 5e-3); near(Math.exp(4.184 / (R * T0)), 5.4, 0.02); near(R * T0 * Math.log(1e4), 22.8, 0.05); says('7.3', '5.708', '9.57', '1.50', '22.8');
  for (const [dG, n] of [[-12, 1e4], [5, 1e3], [-25, 1e6]]) { const z = H.countRuns(dG, n, 4000, 3), m = z.found.reduce((a, b) => a + b, 0) / z.found.length, sd = Math.sqrt(z.found.reduce((a, b) => a + (b - m) ** 2, 0) / z.found.length); near(m, dG, 0.1); near(sd / H.countError(dG, n), 1, 0.06, `${dG}`); }
  for (const n of [100, 1e4]) { const dG = -R * T0 * Math.log(n), z = H.countRuns(dG, n, 4000, 5); near(z.none / 4000, Math.exp(-1), 0.03); } const r = M.rng(4); let s = 0; for (let i = 0; i < 2e4; i++) s += H.binomial(r, 100, 0.3); near(s / 2e4, 30, 0.1);
  for (const T of [298.15, 500, 1000]) for (const p of [1, 100]) { const g = H.ammoniaG(T), x = H.ammoniaShare(-g / (R * T), 1, p); for (const f of [0.5, 2, -0.5]) near(H.ammoniaShare((-f * g) / (R * T), f, p), x, 1e-9); near((x ** 2 / (((1 - x) / 4) * (3 * (1 - x) / 4) ** 3)) / p ** 2 / Math.exp(-g / (R * T)), 1, 1e-6); }
  near(100 * H.ammoniaShare(2 * Math.LN10 * (-0.501), 1, 1.01325), 8.6, 0.2); { const f = (1 / 700 - 1 / 773.15) / (1 / 700 - 1 / 800), lk = -2.029 - 0.495 * f; near(100 * H.ammoniaShare(2 * Math.LN10 * lk, 1, 1.01325), 0.129, 0.004, 'Haber’s table, 500 °C and 1 atm'); }
});
test('7.6 one interior minimum, two valleys, kiln', () => {
  for (const dG of [-150, -3, 0, 60]) { const [z, ...more] = H.stationary(dG, 0); assert.equal(more.length, 0); near(z, -dG / (R * T0 * Math.LN10), 1e-9); near(H.phaseSlope(z, dG, true), 0, 1e-9); }
  for (const chi of [0, 1.5, 2, 2.5, 4]) for (const dG of [-6, -0.4, 0, 0.7, 6]) { const zs = H.stationary(dG, chi); assert.ok(zs.length === 1 || (zs.length === 3 && chi > 2)); let count = 0, prev = H.phaseSlope(-8.00123, dG, true, chi); for (let z = -8; z <= 8; z += 0.0007) { const s = H.phaseSlope(z, dG, true, chi); if (s * prev < 0) count++; prev = s; } assert.equal(zs.length, count, `${chi} ${dG}`); for (const z of zs) { near(H.phaseSlope(z, dG, true, chi), 0, 1e-8); const x = H.shareAt(z), d = 1e-7; near((H.phaseG(x + d, dG, true, chi) - H.phaseG(x - d, dG, true, chi)) / (2 * d), 0, 1e-4); assert.ok(x > 0 && x < 1); } }
  near(R * T0 * Math.log(H.NA), 135.7, 0.1); says('7.6', '−136 kJ/mol'); near(H.limeP(1161.1), 1, 0.002); says('7.6', '1,161 K (888 °C)'); near(H.limeP(1000), 0.06, 1e-3);
  for (const T of [800, 1000, 1200]) for (const V of [10, 200, 5000]) { const e = H.limeClosed(T, V); let low = 0; for (let i = 0; i <= 5000; i++) if (H.limeA(i / 5000, T, V) < H.limeA(low, T, V)) low = i / 5000; near(low, e, 2e-4); } assert.equal(H.limeClosed(1000, 5000), 1); assert.ok(H.limeClosed(1000, 200) < 0.2);
  near(H.alphaEq(H.Kof(H.DG0), 0.1), 0.52, 1e-3); near(H.alphaEq(H.Kof(H.DG0), 10), 0.06, 1e-3);
});

/* Runs the views without a browser, to test what the readouts and legends say. */
function run(fn) {
  const controls = [], buttons = {}, stages = [], shared = {}; let draw, read, legend; const add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false, style: {} }, ...o, set: (x) => { c.value = x; } }; controls.push(c); return c; }, noop = () => {}, ctx = new Proxy({}, { get: () => noop, set: () => true });
  const stage = (o) => { const s = { o, el: { style: {} }, xr: o.x, yr: o.y, calls: [], ctx, X: (x) => x * 300, Y: (y) => 300 - y * 300, setView(x, y) { s.xr = x; s.yr = y; }, onClick: noop }; for (const k of ['setTitle', 'setLabels', 'setTicks']) s[k] = noop; for (const k of ['path', 'poly', 'line', 'rect', 'dot', 'arrow', 'text', 'hline', 'vline', 'hband', 'vband']) s[k] = (...a) => { s.calls.push([k, a]); }; s.heat = (f, q) => { for (const x of s.xr) for (const y of s.yr) assert.ok(Number.isFinite(f(x, y))); s.calls.push(['heat', [{ color: q.neg }, { color: q.pos }]]); }; stages.push(s); return s; };
  fn({ stage, color: (c) => c, invalidate: noop, shareState: (k, o) => { shared[k] = o; }, select: (l, o, d) => add(l, d, { options: o.map((q) => q.value ?? q) }), slider: (l, a, b, d, o = {}) => add(l, d, { a, b, ...o }), toggle: (l, d) => add(l, d), button: (l, f) => { buttons[l] = f; return { hidden: false }; }, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const go = (set = {}) => {
    for (const [l, x] of Object.entries(set)) { const all = controls.filter((q) => q.label === l || q.label.startsWith(l)), c = (all.find((q) => q.label === l && !q.el.hidden) ?? all.find((q) => !q.el.hidden && (typeof x !== 'string' || q.options?.includes(x))) ?? all[0]); assert.ok(c, l); if (c.options) assert.ok(c.options.includes(x), `${l} ${x}`); c.value = x; if (c.options) { stages.forEach((s) => { s.calls = []; }); draw(); } } stages.forEach((s) => { s.calls = []; }); draw(); const out = read(), at = JSON.stringify(set) + out, plain = out.replace(/\*\*|\\Delta_r|\\mathrm|\\times|[${}^\\]/g, '');
    assert.doesNotMatch(out, /NaN|undefined|Infinity|null|[−+]0(\.0+)?(?![.\d])/, at); assert.ok(plain.length <= 285, `${plain.length} characters ${at}`); assert.equal((out.match(/\$/g) ?? []).length % 2, 0, at); assert.equal(new Set(legend.map((r) => r[1])).size, legend.length);
    const shown = stages.filter((s) => s.el.style.display !== 'none'), used = JSON.stringify(shown.flatMap((s) => s.calls)); for (const r of legend) if (!['A', 'B'].includes(r[1])) assert.ok(used.includes(`"${r[0]}"`), `legend ${r[1]} ${at}`);
    const named = new Set([...legend.map((q) => q[0]), 'ink', 'muted']); for (const q of used.matchAll(/"(?:color|fill)":"(\w+)"/g)) assert.ok(named.has(q[1]), `${q[1]} without a legend entry ${at}`);
    for (const s of shown) for (const [k, a] of s.calls) { const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x)); assert.ok(!bad(a), `${k} ${s.o.title} ${at}`); if (k === 'dot') assert.ok(a[0] >= s.xr[0] - 1e-9 && a[0] <= s.xr[1] + 1e-9 && a[1] >= Math.min(...s.yr) - 1e-9 && a[1] <= Math.max(...s.yr) + 1e-9, `dot off the chart ${s.o.title} ${a.slice(0, 2)} ${s.xr} ${s.yr} ${at}`); }
    return out;
  };
  return Object.assign(go, { buttons, stages, controls, shared });
}
test('7.1 readouts', () => {
  const r = run(V.extentViz); for (const x of [0, 0.005, 0.19, 0.5, 0.995, 1]) for (const h of [0.001, 0.3]) for (const p of [0.1, 1, 10]) { const o = r({ show: 'slope', extent: x, step: h, pressure: p }); if (x === 0) assert.match(o, /only go forward/); if (x === 1) assert.match(o, /only go back/); if (x === 0.995) assert.match(o, /\*\*back\*\*/); }
  r.buttons['go to the bottom'](); assert.match(r(), /0\.00 kJ\/mol\*\*: the bottom/); const f = (e) => r({ show: 'write', 'N₂O₄ at': 1, 'NO₂ at': 1.5, equation: e }), amounts = (s) => s.match(/: ([\d.]+ mol N₂O₄ and [\d.]+)/)[1]; assert.equal(amounts(f('whole')), amounts(f('half'))); assert.equal(amounts(f('whole')), amounts(f('back')));
  for (const a of [0, 0.1, 2]) for (const b of [0.1, 0.6, 2]) for (const e of ['whole', 'half', 'back']) r({ show: 'write', 'N₂O₄ at': a, 'NO₂ at': b, equation: e }); for (let i = 1; i <= 14; i++) assert.equal(/impossible/.test(r({ show: 'weigh', measurement: i })), i > 12);
});
test('7.2 readouts', () => {
  const r = run(V.quotientViz); for (const a of [0.01, 0.1, 1, 10]) for (const b of [0.01, 0.1, 1, 10]) for (const T of [270, 298, 325, 326, 400]) for (const j of [false, true]) { const o = r({ show: 'map', 'N₂O₄': a, 'NO₂': b, 'temperature (K)': T, 'judge by': j }), t = T === 298 ? T0 : T; assert.match(o, H.drG(a, b, t) < 0 ? /forward\*\*, NO₂/ : /backward\*\*, N₂O₄/); if (j) assert.equal(/wrong/.test(o), Math.sign(H.dGstd(t)) !== Math.sign(H.drG(a, b, t))); }
  for (const T of ['298.15', '500', '700']) for (const a of [0.001, 1, 100]) for (const b of [0.001, 1, 100]) for (const c of [0.001, 1, 100]) { r({ show: 'parts', temperature: T, 'N₂': a, 'H₂': b, 'NH₃': c }); const bars = r.stages.find((s) => /term by term/.test(s.o.title)); assert.ok(bars.calls.some(([k, q]) => k === 'vline' && q[0] === 0), 'no zero line under the bars'); }
});
test('7.3 readouts', () => {
  const r = run(V.constantViz); for (const g of [-60, -5.7, 0, 0.1, 60]) for (const T of [200, 298, 1000]) for (const u of [0, 0.1, 10]) r({ show: 'dial', '$\\Delta_rG^\\circ$ (kJ/mol)': g, 'temperature (K)': T, error: u });
  for (const g of [-40, -23, -12, 0, 0.5, 23, 40]) for (const n of [100, 1e4, 1e7]) { r({ show: 'count', true: g, 'molecules counted': n }); r.buttons['count again'](); }
  for (let i = 1; i <= 9; i++) for (const f of ['one', 'half', 'two', 'back']) for (const p of [1, 100]) for (const s of [false, true]) { const o = r({ show: 'forms', temperature: i, equation: f, 'total pressure': p, forget: s }); assert.equal(/instead of/.test(o), s && f !== 'one'); }
});
test('7.6 readouts', () => {
  const r = run(V.betweenViz); for (const g of [-150, -136, -3, 0, 0.5, 150]) for (const x of [0, 0.01, 0.5, 1]) for (const k of ['apart', 'mixed']) r({ show: 'mix', 'A and B': k, '$\\Delta_rG^\\circ$ (kJ/mol)': g, 'share of B': x });
  for (const c of [0, 2, 2.05, 3, 4]) for (const g of [-6, -0.4, 0, 0.1, 6]) for (const x of [0, 0.5, 1]) r({ show: 'avoid', avoidance: c, '$\\Delta_rG^\\circ$ (kJ/mol)': g, 'share of B': x });
  for (const T of [800, 1000, 1160, 1200]) { for (const p of [1e-4, 0.01, 1, 10]) assert.match(r({ show: 'lime', 'the kiln': 'open', temperature: T, 'CO₂ pressure': p }), p < H.limeP(T) ? /all of it becomes lime/ : /no lime forms/); r.buttons['hold exactly the equilibrium pressure'](); assert.match(r(), /flat/); for (const V of [10, 200, 1000, 5000]) assert.equal(/everything decomposes/.test(r({ 'the kiln': 'shut', 'volume': V })), H.limeClosed(T, V) === 1); }
});
