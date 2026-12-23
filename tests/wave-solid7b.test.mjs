import test from 'node:test'; import assert from 'node:assert/strict'; import { statSync } from 'node:fs';
import * as H from '../content/solid/ch07b.model.shared.js'; import * as V from '../content/solid/ch07b.viz.js'; import { LOADING, UNLOADING, EI_136RE, RAILS, BARS, CLAMPED } from '../content/solid/ch07b.data.shared.js'; import chapter from '../content/solid/ch07-b.js'; import syllabus from '../content/solid/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), rel = (a, b, e, m) => near(a / b, 1, e, m), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...s) => s.forEach((x) => assert.ok(text[n].includes(x), `${n}: ${x}`));
const integral = (f, a, b, n = 4000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };

test('plan is kept', () => { const plan = syllabus.chapters.find((c) => c.n === 7).items; for (const i of chapter.items) { const p = plan.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); } assert.ok(statSync(new URL('../content/solid/ch07b.data.shared.js', import.meta.url)).size < 2e4); });

test('7.5 published values: 3/8, 5/16, 7/16, place of the maximum, inflection', () => {
  const u = H.propped({ L: 1, EI: 1, W: 1, load: 'spread', a: 1 }); near(u.need, 3 / 8, 1e-14); near(u.M(0, u.need), -1 / 8, 1e-14); near(u.M(0.25, u.need), 0, 1e-14); const x = (15 - Math.sqrt(33)) / 16; near(u.at(x, u.need).t, 0, 1e-14); near(-1 / u.at(x, u.need).v, 184.634, 1e-3); near(x, 0.578, 5e-4);
  const c = H.propped({ L: 1, EI: 1, W: 1, load: 'force', s: 0.5, a: 1 }); near(c.need, 5 / 16, 1e-14); near(-c.at(0.5, c.need).v * 48, 7 / 16, 1e-13); near(Math.max(...H.seq(0, 1, 4000, (y) => -c.at(y, c.need).v)) * 48, 1 / Math.sqrt(5), 1e-6); says('7.5', '\\tfrac38qL', '0.578L', '$5/16$');
});
test('7.5 closed forms against the moment integrated twice (independent)', () => {
  for (const load of ['spread', 'force']) for (const a of [3.6, 5, 6]) for (const s of [1, 4.4, 6]) for (const R of [0, 2e4]) { const p = H.propped({ L: 6, EI: 2e7, W: 6e4, load, s, a, sink: 0.01 }); for (const x of [1.7, 4.9, 6]) near(p.at(x, R).v, integral((t) => (p.M(t, R) * (x - t)) / 2e7, 0, x, 6000), 2e-7); near(p.gap(p.need), 0, 1e-12); }
  const d = { L: 6, EI: 1.33e7, q: 1e4, D: 0.02 }, z = H.sinking({ ...d, hold: true }); for (const x of [2, 6]) near(z.v(x), integral((t) => (z.M(t) * (x - t)) / d.EI, 0, x), 1e-10); near(z.v(6), -0.02, 1e-12); near(z.M0 + 1e4 * 36 / 8, (-3 * d.EI * 0.02) / 36, 1e-6);
  const lost = H.sinking({ ...d, EI: 1e8, hold: false }); assert.ok(lost.lost && lost.v(6) > -0.02); near(lost.M0, -18e4, 1e-6); near(H.simpleSinking(d).v(6), -0.02, 1e-12);
  for (const support of ['two', 'prop', 'both']) { const w = H.warmed({ L: 6, EI: 2, kT: -0.3, support }), h = 1e-3; for (const x of [1, 3, 5]) near((w.v(x + h) - 2 * w.v(x) + w.v(x - h)) / h ** 2, w.M(x) / 2 - 0.3, 1e-6); near(w.v(0), 0, 1e-12); near(w.v(6), 0, 1e-12); if (support !== 'two') near(w.v(h) / h, 0, 1e-3); } near(H.warmed({ L: 6, EI: 2, kT: -0.3, support: 'prop' }).M(0), 0.9, 1e-12);
});
const LOADS = [{ kind: 'force', size: 20, a: 2 }, { kind: 'patch', size: 6, a: 4, b: 2.5 }, { kind: 'couple', size: 15, a: 3 }];
test('7.6 one line against pieces; textbook case; mistakes', () => {
  for (const loads of [LOADS, [{ kind: 'patch', size: -9, a: 5, b: 5 }], [{ kind: 'force', size: 3, a: 3 }, { kind: 'couple', size: -7, a: 3 }, { kind: 'patch', size: 4, a: 3, b: 1 }]]) { const o = H.oneLine(loads, 8), p = H.piecewise(loads, 8); for (const x of H.seq(0.03, 7.97, 60)) for (const k of [1, 2, 3, 4]) near(o.at(x, k), p.at(x, k), 1e-8); near(o.at(8, 2), 0, 1e-9); near(o.at(8, 4), 0, 1e-9); }
  near(H.piecewise(LOADS, 8).constants, 20, 0); says('7.6', 'five pieces have twenty'); near(H.oneLine([{ kind: 'force', size: 1, a: 4 }], 8).at(4, 4), -512 / 48, 1e-10);
  const o = H.oneLine(LOADS, 8); for (const x of [1, 2.5, 5, 7]) near(o.at(x, 3) - o.at(0, 3), integral((t) => o.at(t, 2), 0, x, 9000), 0.02); // slope = area of the moment
  const bad = H.opened(LOADS, 8), jump = bad.at(2, 4) - bad.at(2 - 1e-10, 4); near(jump, (20 * 8) / 3, 1e-6); near(bad.at(8, 4), 0, 1e-9); near(H.runsOn(LOADS, 8).at(8, 2), -6 * 1.5 ** 2 / 2, 1e-9);
  for (const kind of ['force', 'couple']) { const I = H.oneLine([{ kind, size: 20, a: 3 }], 8), d = (w) => Math.max(...H.seq(0, 8, 800, (x) => Math.abs(H.oneLine(H.spread(kind, 20, 3, w), 8).at(x, 4) - I.at(x, 4)))); near(d(0.4) / d(0.2), 4, 0.1, kind); near(d(3) / d(1.5), 4, 0.5, kind); }
});
test('7.7 rail: checked values, balance, numerical bed, lift-off', () => {
  const EI = 210e9 * RAILS['60E1'].I * 1e-8; rel(EI, 6.38043e6, 1e-6); for (const [k, l, w, M] of [[20e6, 1.063, 2.35, 26.6], [40e6, 0.894, 1.4, 22.3], [100e6, 0.711, 0.7, 17.8]]) { near(H.railLength(EI, k), l, 6e-4); near(H.railAt(0, 1e5, EI, k).w * 1e3, w, 0.006); near(H.railAt(0, 1e5, EI, k).M / 1e3, M, 0.06); rel(H.underWheel(1e5, EI, k), H.railAt(0, 1e5, EI, k).w, 1e-12); }
  rel(H.railLength(1, 16) * 2, H.railLength(1, 1), 1e-12); near(-H.railAt(Math.PI * H.railLength(EI, 3e7), 1, EI, 3e7).w / H.railAt(0, 1, EI, 3e7).w, 0.0432, 1e-4); near(Math.exp(-Math.PI) / 2, 0.0216, 1e-4);
  const run = (o) => H.bedRail({ EI, k: 3e7, weight: 0, wheels: [[0, 1e5]], pull: true, x0: -14, x1: 14, n: 560, ...o }), r = run({}); r.x.forEach((x, i) => { const e = H.railAt(x, 1e5, EI, 3e7); near(r.w[i], e.w, 3e-6); near(r.M[i], e.M, 40); });
  for (const o of [{ pull: false, weight: 590 }, { pull: false, weight: 590, wheels: [[-1.2, 1e5], [1.2, 1e5]] }]) { const c = run(o), f = run({ ...o, n: 1120 }); assert.ok(c.settled); near(Math.min(...c.w), Math.min(...f.w), 2e-6); near(Math.max(...c.w), Math.max(...f.w), 2e-6); near(Math.max(...c.M), Math.max(...f.M), 60); const sum = c.press.reduce((s, p, i) => s + p * c.h * (i && i < c.x.length - 1 ? 1 : 0.5), 0), all = 590 * 28 + 1e5 * (o.wheels?.length ?? 1); rel(sum, all, 1e-6, 'balance'); }
  const l = H.railLength(EI, 3e7), need = (0.0216 * 1e5) / l; assert.ok(Math.min(...run({ pull: false, weight: need * 0.97 }).w) < 0 && Math.min(...run({ pull: false, weight: need * 1.03 }).w) > 0);
  // Winkler: equal loads 2l apart, pressure midway vanishes at l/ℓ = 2.365, his approximation 3π/4
  const mid = (u) => { let s = 0; for (let j = -40; j < 40; j++) { const t = Math.abs(2 * j + 1) * u; s += Math.exp(-t) * (Math.cos(t) + Math.sin(t)); } return s; }; assert.ok(mid(2.3645) > 0 && mid(2.3655) < 0); near(Math.tan(2.36502), -Math.tanh(2.36502), 2e-4); says('7.7', '2.365', '2.356', '4.3\\%', '0.0216');
});
test('7.7 data: printed moduli follow, quoted ranges and fits', () => {
  assert.equal(LOADING.length, 23); assert.equal(UNLOADING.length, 23); const N = 4.4482216152605, si = (a) => a.map(([p, y]) => [p * N, y * 0.0254]), u = (p, y) => H.bedModulus(p * N, y * 0.0254, EI_136RE) / (N / 0.0254 ** 2);
  for (const [p, y, m] of [[641.9, 0.0013, 6967.5], [2135.9, 0.0076, 3286.26], [19771.4, 0.0588, 4174.13], [50268.8, 0.1144, 5963.71], [28128.1, 0.0899, 3791.94], [175.1, 0.0047, 222.08]]) rel(u(p, y), m, 3e-4); const M = LOADING.slice(2).map((q) => (u(...q) * N) / 0.0254 ** 2 / 1e6); near(Math.min(...M), 22.7, 0.05); near(Math.max(...M), 41.1, 0.05); says('7.7', 'about 23 to 41 MPa');
  const L = si(LOADING), a = H.fitBed(L, EI_136RE, false), b = H.fitBed(L, EI_136RE, true); near(a.k / 1e6, 35.29, 0.01); near(H.missBed(L, EI_136RE, a.k, 0) * 1e3, 0.155, 1e-3); near(b.k / 1e6, 39.99, 0.01); near(b.s * 1e3, 0.179, 1e-3); for (const d of [0.98, 1.02]) assert.ok(H.missBed(L, EI_136RE, b.k * d, b.s) > H.missBed(L, EI_136RE, b.k, b.s));
});
test('7.8 static: ratios, shares, exact field', () => {
  for (const [r, a, b] of [[1, 1.78, 1.975], [2, 1.195, 1.24375], [5, 1.0312, 1.039]]) { near(H.shearRatio(r, 2.6, 5 / 6), a, 1e-9); near(H.shearRatio(r, 2.6, 2 / 3), b, 1e-9); near(H.rootRatio(r, 0.3, 'upright'), b, 1e-9); } near(H.rootRatio(5, 0.3, 'three'), 1.0275, 1e-12); near(1 - 1 / 1.78, 0.44, 0.002); near(1 - 1 / 1.0312, 0.03, 5e-4); near(1 - 5 / 6 / (6 / 5), 0.31, 0.006); says('7.8', '1, 1.0275 or 1.039');
  const L = 3, n = 0.3, h = 1e-4; for (const root of ['axis', 'three', 'upright']) { const f = (x, y) => H.planeField(x, y, L, n, root), d = (i, x, y, j) => (j ? f(x, y + h)[i] - f(x, y - h)[i] : f(x + h, y)[i] - f(x - h, y)[i]) / (2 * h); for (const [x, y] of [[0.4, 0.3], [2, -0.2]]) { const ex = d(0, x, y, 0), ey = d(1, x, y, 1), g = d(0, x, y, 1) + d(1, x, y, 0), sx = (ex + n * ey) / (1 - n * n), sy = (ey + n * ex) / (1 - n * n), t = g / 2.6; near(sx, 12 * (L - x) * y, 1e-5); near(sy, 0, 1e-5); near(t, -6 * (0.25 - y * y), 1e-5); } near(-f(L, 0)[1] / (4 * L ** 3), H.rootRatio(L, n, root), 1e-12); if (root === 'axis') near(d(1, 0, 0, 0), 0, 1e-6); if (root === 'upright') near(d(0, 0, 0, 1), 0, 1e-6); if (root === 'three') for (const y of [-0.5, 0, 0.5]) near(f(0, y)[0], 0, 1e-12); }
  for (const [r, y] of CLAMPED) assert.ok(y > 1 && y < H.shearRatio(r, 2.6, 5 / 6));
});
test('7.8 bars: simple theory, checked shear-beam values, fits', () => {
  const s = (2 * 1.33) / (5 / 6), f = (p) => H.hertz(p, 0.3048, 71e9, 2700), eb = (d) => (4.730040744862704 ** 4 * d * d) / 12, want = [180.1, 359.7, 538.5, 716, 891.9, 1065.7, 1405.9, 2049.3, 2634.4, 3619.7]; BARS.forEach(([t], i) => near(f(H.freeBar(t / 12, s)), want[i], 0.06)); near(f(eb(0.25)), 4323.5, 0.1); rel(H.freeBar(0.004, s), eb(0.004), 2e-3);
  // Rayleigh quotient for turning inertia alone: upper bound, close for a thin bar (∫y'² ÷ ∫y² = 49.48)
  rel(H.freeBar(0.05, 0), eb(0.05) / (1 + (49.481 * 0.05 ** 2) / 12), 1e-3);
  const m = BARS.map((b) => b[1]), miss = (g, E) => 100 * H.rms(g.map((x, i) => (x * Math.sqrt(E / 71e9)) / m[i] - 1)), set = { eb: BARS.map(([t]) => f(eb(t / 12))), turn: BARS.map(([t]) => f(H.freeBar(t / 12, 0))), both: BARS.map(([t]) => f(H.freeBar(t / 12, s))) }; for (const [k, a, b] of [['eb', 5.9, 5.1], ['turn', 1.9, 1.9], ['both', 2.1, 1.6]]) { near(miss(set[k], 71e9), a, 0.05); near(miss(set[k], H.bestE(set[k], m, 71e9)), b, 0.05); } says('7.8', 'misses by 1.9%, both effects by 2.1%', '1.9% and 1.6%');
});

test('7.6 a patch end that meets another load or x is one cut', () => {
  assert.notEqual(0.6 + 2.7, 3.3); const loads = [{ kind: 'force', size: 20, a: 3.3 }, { kind: 'patch', size: 6, a: 0.6, b: 2.7 }, { kind: 'couple', size: 15, a: 1 }]; assert.equal(H.piecewise(loads, 8).pieces, 4); assert.equal(H.terms(loads, 8).list.filter((t) => t.a <= 3.3).length, 5);
  for (let i = 5; i <= 75; i++) for (let j = 5; j <= 50; j++) { const e = (i + j) / 10; if (e > 7.5) continue; assert.equal(H.piecewise([{ kind: 'force', size: 1, a: e }, { kind: 'patch', size: 6, a: i / 10, b: j / 10 }], 8).pieces, 3, `${i} ${j}`); }
});
test('7.7 and 7.8 numbers quoted in the scope', () => {
  const c = (k) => ((4 * k * 210e9 * RAILS['60E1'].I * 1e-8) / RAILS['60E1'].m ** 2) ** 0.25; near(c(20e6), 613, 1); near(c(100e6), 916, 1); says('7.7', '610 to 920 m/s', '135 m/s for a ballasted', '171 m/s for a slab');
  const h = CLAMPED.map(([r, y]) => (y - 1) * r * r); near(h[0], 0.74, 1e-3); h.forEach((x, i) => { if (i) assert.ok(x < h[i - 1]); }); assert.ok(h[0] < 0.78 && h.at(-1) < (4 + 5 * 0.3) / 8); near(0.00005 * 400, 0.02, 1e-9);
});

/* Runs the views without a browser, to test what the readouts and legends say. */
function run(fn) {
  const controls = [], buttons = {}, stages = []; let draw, read, legend; const add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false, style: {} }, ...o, set: (x) => { c.value = o.int ? Math.round(x) : x; } }; controls.push(c); return c; };
  const noop = () => {}, ctx = new Proxy({}, { get: () => noop, set: () => true });
  const stage = (o) => { const s = { o, el: { style: {} }, canvas: { style: {}, addEventListener: noop, getBoundingClientRect: () => ({ left: 0, top: 0 }) }, xr: o.x, yr: o.y, handles: [], calls: [], ctx, width: 300, height: 300, X: (x) => x, Y: (y) => y, setView(x, y) { s.xr = x; s.yr = y; }, setTitle(t) { s.title = t; }, setLabels: noop, setTicks: noop, handle(x, y, h = {}) { const q = { x, y, color: h.color, visible: true, set(a, b) { q.x = a; q.y = b; } }; s.handles.push(q); return q; } }; for (const k of ['path', 'poly', 'line', 'arrow', 'dot', 'rect', 'hline', 'vline', 'vband', 'text']) s[k] = (...a) => { s.calls.push([k, a]); }; stages.push(s); return s; };
  fn({ stage, color: (c) => c, invalidate: noop, select: (l, o, d) => add(l, d, { options: o.map((q) => q.value ?? q) }), slider: (l, a, b, d, o = {}) => add(l, d, { a, b, ...o }), toggle: (l, d) => add(l, d), button: (l, f) => { buttons[l] = f; return { el: { hidden: false } }; }, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const go = (set = {}) => {
    for (const [l, x] of Object.entries(set)) { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); if (c.options) assert.ok(c.options.includes(x), l); c.value = x; } stages.forEach((s) => { s.calls = []; }); draw(); const out = read(), at = JSON.stringify(set) + out, plain = out.replace(/\*\*/g, '');
    assert.doesNotMatch(out, /NaN|undefined|Infinity|null|−0(\.0+)?(?![.\d])/, at); assert.ok(plain.length <= 262, `${plain.length} characters ${at}`);
    const shown = stages.filter((s) => s.el.style.display !== 'none'), used = JSON.stringify(shown.flatMap((s) => [...s.calls, ...s.handles.filter((h) => h.visible !== false).map((h) => h.color)])); for (const r of legend) assert.ok(used.includes(`"${r[0]}"`), `legend ${r[1]} ${at}`);
    const named = new Set([...legend.map((q) => q[0]), 'ink', 'muted', 'faint']); for (const q of used.matchAll(/"color":"(\w+)"/g)) assert.ok(named.has(q[1]), `${q[1]} is drawn without a legend entry ${at}`);
    for (const s of shown) for (const [k, a] of s.calls) if (k !== 'path' && k !== 'text') { const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x)); assert.ok(!bad(a), `${k} ${at}`); if (k === 'dot' && s.o.axes === 'box') assert.ok(a[0] >= s.xr[0] - 1e-9 && a[0] <= s.xr[1] + 1e-9 && a[1] >= s.yr[0] - 1e-9 && a[1] <= s.yr[1] + 1e-9, `dot off the chart ${s.o.title} ${a.slice(0, 2)} ${at}`); }
    return out;
  };
  return Object.assign(go, { buttons, stages, controls, value: (l) => controls.find((q) => q.label.startsWith(l)).value });
}
test('7.5 readouts at the ends', () => {
  const r = run(V.propViz); r.buttons['let the beam rest on the prop'](); assert.match(r(), /22\.5 kN.*0\.375.*37\.5 kN and −45\.0.*just rests.*1\.50 m/s);
  for (const load of ['spread', 'force']) for (const W of [10, 80]) for (const s of [1, 3, 6]) for (const a of [3.6, 6]) for (const low of [0, 1, 60]) { for (const R of [0, 0.5, 2.2]) { const o = r({ load, 'whole load': W, 'force at': s, 'prop at': a, 'prop lowered': low, 'push ÷': R }), p = H.propped({ L: 6, EI: 2e7, W: W * 1e3, load, s, a, sink: low / 1e3 }), g = p.gap(R * W * 1e3); assert.match(o, g < -5e-6 ? /into/ : g > 5e-6 ? /above/ : /rests/); } r.buttons['let the beam rest on the prop'](); const o = r(); if (/into/.test(o) || /cannot be pushed/.test(o)) assert.fail(o); assert.ok(r.value('push ÷') <= 2.2 + 1e-9, String(r.value('push ÷'))); }
  for (const q of [0, 1, 20]) for (const D of [0, 10, 40]) for (const hold of [false, true]) for (const h of [150, 200, 500]) { const o = r({ show: 'sink', 'spread load': q, 'support sinks': D, 'prop also': hold, depth: h }); if (hold) assert.doesNotMatch(o, /has left|sink away/); } assert.match(r({ 'spread load': 10, 'support sinks': 40, 'prop also': false, depth: 400 }), /has left the prop/);
  for (const T of [-30, -1, 0, 1, 30]) for (const h of [150, 500]) assert.match(r({ show: 'warm', 'top warmer': T, depth: h }), T ? T > 0 ? / up,/ : / down,.*hold it down/s : /equally/);
});
test('7.6 readouts at the ends', () => {
  const r = run(V.bracketViz), kinds = ['force', 'patch', 'couple', 'none']; assert.match(r(), /3 of 5.*49\.16.*49\.16.*20 constants/s);
  for (const a of kinds) for (const b of kinds) for (const c of kinds) for (const size of [-20, 0, 20]) for (const [p, q] of [[0.5, 7.5], [3, 3]]) { const set = { 'load 1 is': a, 'load 2 is': b, 'load 3 is': c, 'load 1: size': size, 'load 1: place': p, 'load 2: place': q, 'load 3: place': 3, 'load 1: length': 5, 'load 2: length': 0.5 }; for (const k of [0, 1, 2, 3, 4]) { const o = r({ show: 'line', 'integrated down': k, 'look at': k * 2, ...set }); assert.doesNotMatch(o, /They differ/); } for (const m of ['open', 'on']) r({ show: 'wrong', mistake: m }); }
  for (const w of ['force', 'couple']) for (const x of [0.05, 0.4, 3]) r({ show: 'spike', 'spread out': w, width: x });
  const t = run(V.bracketViz); t({ 'integrated down': 0 }); for (let i = 0; i < 6; i++) t.buttons['integrate once'](); assert.equal(t.value('integrated'), 4); assert.match(t({ show: 'wrong', mistake: 'on' }), /−6\.8 kN m/);
});
test('7.6 opened brackets: jumps that cancel', () => {
  const r = run(V.bracketViz), at = (o) => r({ show: 'wrong', mistake: 'open', 'load 1 is': 'force', 'load 1: place': 3, 'load 1: size': 10, 'load 2 is': 'none', 'load 3 is': 'none', 'load 3: place': 3, ...o });
  assert.match(at({ 'load 3 is': 'couple', 'load 3: size': -20 }), /slope \*\*jumps by 0\.75 mm per m/); assert.match(at({ 'load 3 is': 'force', 'load 3: size': -10 }), /cancel, so nothing jumps/); assert.match(at({}), /broken: 4\.5 mm/); assert.match(at({ 'load 1 is': 'none' }), /carries nothing/);
  assert.match(run(V.bracketViz)({ show: 'line', 'load 1: place': 3.3, 'load 2: place': 0.6, 'load 2: length': 2.7, 'load 3: place': 1, 'look at': 3.3 }), /5 of 5 brackets.*4 pieces need 16/s);
});
test('7.7 one wheel is spoken of as one', () => { const r = run(V.railViz), o = { show: 'many', 'wheel load': 150, 'bed stiffness': 10, 'the bed': 'pull' }; assert.match(r({ ...o, 'number of': 1 }), /Away from the wheel this bed/); assert.match(r({ ...o, 'number of': 3 }), /Between or beyond the wheels/); });
test('7.7 readouts at the ends', () => {
  const r = run(V.railViz); for (const F of [20, 100, 150]) for (const k of [10, 30, 100]) { for (const rail of ['54E1', '60E1']) assert.match(r({ show: 'one', 'wheel load': F, 'bed stiffness': k, rail }), new RegExp(`together \\*\\*${F}\\.0 kN`)); for (const n of [1, 2, 3, 4]) for (const d of [1, 6]) for (const bed of ['push', 'pull']) for (const w of [0.59, 2.2, 8]) r({ show: 'many', 'number of': n, 'wheel spacing': d, 'the bed': bed, 'resting weight': w }); }
  assert.match(r({ show: 'many', 'wheel load': 100, 'bed stiffness': 30, 'number of': 1, 'the bed': 'push', 'resting weight': 0.59 }), /hangs free/); for (const bed of ['push', 'pull']) assert.match(r({ 'resting weight': 8, 'the bed': bed }), /pressed down/);
  for (const b of ['load', 'back']) { for (const k of [5, 25, 60]) for (const s of [0, 0.033, 0.8]) r({ show: 'test', 'fit to': b, 'k of the line': k, play: s }); for (const q of ['best k without play', 'best k and play']) { r.buttons[q](); const o = r(), x = o.match(/\*\*([\d.]+) mm.*by ([\d.]+), the best with play by ([\d.]+)/s); assert.equal(x[1], q === 'best k and play' ? x[3] : x[2]); } }
});
test('7.8 readouts at the ends', () => {
  const r = run(V.shearViz); for (const L of [1, 4, 20]) { for (const e of [2, 2.6, 60]) for (const k of ['5/6', '2/3', 'cowper', 'wrong']) r({ show: 'short', length: L, 'stiffness ratio': e, 'shear coeff': k }); for (const w of ['axis', 'three', 'upright']) r({ show: 'root', 'at the wall': w }); }
  for (const E of [60, 71, 80]) for (const n of [0.25, 0.4]) for (const k of ['5/6', '2/3', 'cowper', 'wrong']) r({ show: 'bars', 'assumed E': E, 'assumed ν': n, 'shear coeff': k }); r({ 'assumed ν': 0.33, 'shear coeff': '5/6' }); r.buttons['best E for the simple theory'](); assert.match(r(), /simple \*\*5\.1%/); r.buttons['best E with shear too'](); assert.match(r(), /too \*\*1\.6%/);
});
