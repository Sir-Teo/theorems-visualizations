import test from 'node:test'; import assert from 'node:assert/strict';
import * as H from '../content/solid/ch07a.model.shared.js'; import * as V from '../content/solid/ch07.viz.js'; import chapter from '../content/solid/ch07.js'; import syllabus from '../content/solid/syllabus.js'; import { plasticBending, beamAt } from '../content/solid/ch06.shared.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((q) => assert.ok(text[n].includes(q), `${n} says ${q}`));

test('plan is kept', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7); assert.equal(chapter.title, plan.title); assert.deepEqual(chapter.items.map((i) => i.num), ['7.1', '7.2', '7.3', '7.4']);
  for (const i of chapter.items) { const p = plan.items.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); for (const r of p.refs) assert.ok(i.refs.some((q) => q.startsWith(r)), r); }
});
test('the solver gives the published coefficients', () => {
  const v = (k, x, o) => H.solveBeam({ L: 1, EI: 1, supports: H.HOLD[k](1), ...o }).at(x).v; near(v('left', 1, { P: [[1, 1]] }), -1 / 3, 1e-12); near(v('left', 1, { q: 1 }), -1 / 8, 1e-12); near(v('simple', 0.5, { P: [[0.5, 1]] }), -1 / 48, 1e-12); near(v('simple', 0.5, { q: 1 }), -5 / 384, 1e-12);
  const b = H.solveBeam({ L: 1, EI: 1, q: 1, supports: H.HOLD.propped(1) }), e = b.extreme(); near(e.x, (15 - Math.sqrt(33)) / 16, 1e-9); near(-1 / e.v, 184.63, 0.01); near(b.at(0).M, -1 / 8, 1e-12); near(b.reactions[1].R, 3 / 8, 1e-12);
  const c = H.solveBeam({ L: 1, EI: 1, q: 1, supports: [{ x: 0, v: true, th: true }, { x: 1, v: true, th: true }] }); near(c.at(0.5).v, -1 / 384, 1e-12); near(c.at(0).M, -1 / 12, 1e-12); near(c.at(0.5).M, 1 / 24, 1e-12);
});
test('moments of the solved line against statics, chapter 6 and a stepped stiffness', () => {
  for (const k of ['simple', 'left', 'right']) for (const EI of [900, [[1, 500], [2.2, 1500], [3, 700]]]) { const P = [[0.7, 3], [2.4, -2]], b = H.solveBeam({ L: 3, EI, q: 1.3, P, supports: H.HOLD[k](3) }); for (const x of [0, 0.3, 0.7, 1, 1.9, 2.4, 2.9]) { const s = H.statics(k, 3, 1.3, P, x), z = b.at(x); near(z.M, s.M, 1e-9, k); near(z.V, s.V, 1e-9, k); } }
  for (const u of [0.1, 0.45, 0.8]) { const z = beamAt({ span: 6, pointLoad: 30, uniformLoad: 5, loadFraction: 0.4 }, u), s = H.statics('simple', 6, 5, [[2.4, 30]], 6 * u); near(z.moment.value, s.M, 1e-9); near(z.shear.value, s.V, 1e-9); }
  const h = H.solveBeam({ L: 3, EI: 1050, P: [[1.8, 5], [0.5, 2]], supports: H.HOLD.propped(3), hinge: 1.2 }); for (const x of [0, 0.4, 1.2, 1.7, 2.5]) near(h.at(x).M, H.staticsHinge(3, 1.2, [[1.8, 5], [0.5, 2]], x).M, 1e-9); assert.ok(Math.abs(h.at(1.2, 'right').th - h.at(1.2, 'left').th) > 1e-3); near(h.at(1.2, 'right').v, h.at(1.2, 'left').v, 1e-15);
});
test('7.1: the gauge reads M/EI where M is straight, and cuts a corner under a load', () => {
  const P = [[1.2, 5], [3, -3]], b = H.solveBeam({ L: 4, EI: 1050, P, supports: H.HOLD.simple(4) }), f = (x) => b.at(x).v, k = (x) => H.statics('simple', 4, 0, P, x).M / 1050; for (const x of [0.4, 2, 2.6, 3.5]) near(H.gauge(f, x, 0.4).k, k(x), 1e-11); const miss = [0.4, 0.2, 0.1].map((c) => k(1.2) - H.gauge(f, 1.2, c).k); near(miss[0] / miss[1], 2, 1e-6); near(miss[1] / miss[2], 2, 1e-6); near(miss[0], (5 * 0.4) / 12 / 1050, 1e-10); // a corner of size P is rounded by P c/(12 EI)
  near(1.0025 ** 1.5 - 1, 0.00375, 1e-5); says('7.1', 'less than 0.4%', '1050 kN m²'); near((210e3 * 60 * 1e6) / 12 / 1e9, 1050, 1e-9);
});
test('7.1: past first yield, against chapter 6; the grid does not decide', () => {
  for (const r of [1, 1.3, 2, 3, 6]) { const z = plasticBending({ section: 'rectangle', width: 60, height: 100, curvatureRatio: r }); near(H.bend(z.momentToYield.value), r, 1e-9); } assert.equal(H.bend(1.5), Infinity);
  near(H.yielded(1, 4, 0.02).line(2), -(0.02 * 16) / 12, 1e-7); for (const m of [1.2, 1.45]) near(H.yielded(m, 4, 0.0238).line(2) / H.yielded(m, 4, 0.0238, 6400).line(2), 1, 1e-4);
  const m = 1.3, y = H.yielded(m, 4, 0.0238); near(-y.line(2), 0.0238 * 16 / 4 * H.simpson((t) => t * H.bend(m * t), 0, 1 / m, 2000) + 0.0238 * 16 / 4 * H.simpson((t) => t * H.bend(m * t), 1 / m, 1, 2000), 5e-7); // unit-load integral
});
test('7.2: the exact curve against the checked table and the length of the strip', () => {
  for (const [a, drop, back] of [[0.1, 0.0333, 0.000665], [0.5, 0.16214, null], [1, 0.30172, 0.056433], [2, 0.49346, null], [3, 0.60325, 0.25442], [5, 0.71379, 0.387628]]) { const z = H.elastica(a); near(z.drop, drop, 6e-6); if (back) near(z.back, back, 1e-6); near(H.elastica(a, 60).drop, z.drop, 1e-6); near(z.pts.at(-1)[1], -z.drop, 1e-12); let len = 0; for (let i = 1; i < z.pts.length; i++) len += Math.hypot(z.pts[i][0] - z.pts[i - 1][0], z.pts[i][1] - z.pts[i - 1][1]); near(len, 1, 2e-4); }
  for (const [a, e, d] of [[0.2971, 1, 0.098], [0.6756, 5, 0.214], [0.9751, 10, 0.295]]) { const z = H.elastica(a); near(100 * (a / 3 / z.drop - 1), e, 2e-3); near(z.drop, d, 6e-4); } near(100 * (1 / 3 / H.elastica(1).drop - 1), 10.5, 0.05); says('7.2', '10.5% too high', '0.30 of the length', '0.098 of the length', '5% at 0.68', '10% at 0.98');
});
test('7.3: textbook curves, reciprocity, energies, the stop', () => {
  near(H.onePoint(1, 0.27, 1, 1, 0.61), -0.01360125, 1e-12); const r = (k, a, b) => H.solveBeam({ L: 1, EI: 1, P: [[a, 1]], supports: H.HOLD[k](1) }).at(b).v; near(r('propped', 0.27, 0.61), -0.00420486671475, 1e-13); near(r('propped', 0.61, 0.27), -0.00420486671475, 1e-13); near(H.spread(1, 1, 1, 0.5), -5 / 384, 1e-15);
  const o = { L: 4, EI: 1050, stop: 2 }, z = H.onStop({ ...o, gap: 0.007, P: [[1.2, 5], [2.8, 4]] }); near(z.at(2).v, -0.007, 1e-12); assert.ok(z.R > 0); assert.equal(H.onStop({ ...o, gap: 0.007, P: [[1.2, 5]] }).R, 0); const three = H.onStop({ ...o, gap: 0, q: 1, P: [] }); near(three.R, (5 / 8) * 4, 1e-9); // a middle support of two equal spans carries 5/8 of the load
});
test('7.4: both rules on solved lines, for steps and in both directions', () => {
  const EI = [[1.5, 1050], [3, 2625]], P = [[1.8, 5]], b = H.solveBeam({ L: 3, EI, P, supports: H.HOLD.simple(3) }), k = (x, s) => H.statics('simple', 3, 0, P, x).M / (x > 1.5 || (x === 1.5 && s !== 'left') ? 2625 : 1050); for (const [p, q] of [[0.6, 2.4], [0, 3], [2.5, 0.2]]) { const g = H.pieceIntegral(k, p, q, [1.5, 1.8]), t = H.pieceIntegral((x, s) => k(x, s) * (q - x), p, q, [1.5, 1.8]); near(b.at(q).th - b.at(p).th, g, 1e-12); near(b.at(q).v - b.at(p).v - b.at(p).th * (q - p), t, 1e-12); }
});

/* Runs the views without a browser, to test what readouts and legends say. */
function run(fn) {
  const controls = [], buttons = {}, stages = []; let draw, read, legend; const add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false, style: {} }, ...o, set: (x) => { c.value = o.int ? Math.round(x) : x; } }; controls.push(c); return c; };
  const stage = (o) => { const s = { o, el: { style: {} }, canvas: { style: {}, addEventListener() {} }, xr: o.x ?? [-9, 9], yr: o.y ?? [-9, 9], calls: [], handles: [], X: (x) => ((x - s.xr[0]) / (s.xr[1] - s.xr[0])) * 300, Y: (y) => ((s.yr[1] - y) / (s.yr[1] - s.yr[0])) * 300, inv: (a, b) => [s.xr[0] + (a / 300) * (s.xr[1] - s.xr[0]), s.yr[1] - (b / 300) * (s.yr[1] - s.yr[0])], setLabels() {}, setTicks() {}, setTitle: (q) => { s.title = q; }, setView: (x, y) => { s.xr = x; s.yr = y; }, clip: (f) => f(), heat: (f, q) => { for (const x of s.xr) for (const y of s.yr) assert.ok(Number.isFinite(f(x, y))); s.calls.push(['heat', [{ color: q.color }]]); }, handle: (x, y, q) => { const h = { x, y, ...q, set: (a, b) => { h.x = a; h.y = b; } }; s.handles.push(h); return h; } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { t.calls.push([k, a]); }), set: (t, k, x) => { t[k] = x; return true; } }); };
  fn({ stage, color: (c) => c, select: (l, o, d) => add(l, d, { options: o.map((q) => q.value) }), slider: (l, a, b, d, o = {}) => add(l, d, { min: a, max: b, int: o.int }), button: (l, f) => { buttons[l] = f; return { hidden: false }; }, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, onCleanup() {} });
  const go = (set = {}) => {
    for (const [l, x] of Object.entries(set)) { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); if (c.options) assert.ok(c.options.includes(x), x); else assert.ok(x >= c.min && x <= c.max); c.value = x; } stages.forEach((s) => { s.calls = []; }); draw(); const out = read(), at = JSON.stringify(set) + out, plain = out.replace(/\*\*|\$|\\[a-z]+|\\/g, '');
    assert.doesNotMatch(out, /NaN|undefined|Infinity|null|−0(\.0+)?(?![.\d])/, at); assert.ok(plain.length <= 290, `${plain.length} characters ${at}`);
    const shown = stages.filter((s) => s.el.style.display !== 'none'), used = JSON.stringify(shown.flatMap((s) => [...s.calls, ...s.handles.filter((h) => h.visible !== false).map((h) => ({ color: h.color }))]));
    for (const r of legend) assert.ok(used.includes(`"${r[0]}"`), `legend ${r[1]} ${at}`); const named = new Set([...legend.map((q) => q[0]), 'ink', 'muted', 'faint', 'grid']); for (const q of used.matchAll(/"color":"(\w+)"/g)) assert.ok(named.has(q[1]), `${q[1]} without a legend entry ${at}`);
    for (const s of shown) { for (const [k, a] of s.calls) { const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x)); assert.ok(!bad(a), `${k} ${at}`); if (k === 'dot') assert.ok(a[0] >= s.xr[0] - 1e-9 && a[0] <= s.xr[1] + 1e-9 && a[1] >= s.yr[0] - 1e-9 && a[1] <= s.yr[1] + 1e-9, `${s.o.title}: dot off the chart ${a.slice(0, 2)} in ${s.xr} ${s.yr} ${at}`); } for (const h of s.handles) if (h.visible !== false) assert.ok(h.x >= s.xr[0] && h.x <= s.xr[1] && h.y >= s.yr[0] && h.y <= s.yr[1], `${s.o.title}: handle off the chart ${h.y} in ${s.yr} ${at}`); }
    return out;
  };
  return Object.assign(go, { buttons, stages, controls, value: (l) => controls.find((q) => q.label.startsWith(l)).value });
}
const num = (s) => Number(s.replace('−', '-'));
test('7.1 readouts at the ends', () => {
  const r = run(V.curvatureViz); for (const k of ['simple', 'left']) for (const [p, q] of [[5, 5], [-5, -5], [5, -5], [0, 0], [0.5, 0]]) for (const [a, b] of [[0, 1], [0.3, 0.75], [0.5, 0.5], [1, 1]]) for (const g of [0, 0.5, 1]) for (const c of [0.1, 0.4, 0.8]) { const o = r({ beam: k, 'first load': p, 'second load': q, 'place of the first': a, 'place of the second': b, 'place of the gauge': g, 'distance between': c }); assert.doesNotMatch(o, /They differ/); if (/They agree/.test(o)) { const n = [...o.matchAll(/\*\*(.*?)\*\*/g)].map((m) => m[1]); assert.equal(n[0], n[1], o); } }
  assert.match(r({ beam: 'simple', 'first load': 5, 'second load': -3, 'place of the first': 0.5, 'place of the gauge': 0.5 }), /corner/);
  for (const m of ['steel', 'al', 'timber']) for (const b of [30, 50, 200]) for (const h of [30, 50, 200]) { const o = r({ show: 'stiff', material: m, width: b, height: h }), q = /= ([\d.]+) · 10⁻³\/m; the gauge reads \*\*([\d.]+)/.exec(o); assert.equal(q[1], q[2], o); assert.equal(/square/.test(o), b === h); } r({ width: 100, height: 50 }); r.buttons['turn it on its side'](); assert.deepEqual([r.value('width'), r.value('height')], [50, 100]);
  for (const f of [0, 1, 50, 99, 100, 101, 130, 145]) { const o = r({ show: 'yield', 'load in the middle': f }); assert.equal(/law holds/.test(o), f > 0 && f < 100); assert.equal(/begun to yield/.test(o), f > 100); }
});
test('7.2 readouts at the ends', () => {
  const r = run(V.integrationViz); for (const k of ['simple', 'left', 'right']) for (const p of [0, 4]) for (const a of [0, 1.4, 3]) for (const q of [0, 2]) { for (const s of ['shear', 'moment', 'slope', 'sag']) for (const x of [0, 1.4, 3]) { const o = r({ show: 'stack', beam: k, 'point load': p, 'place of P': a, uniform: q, step: s, 'add up': x }), m = /Start (−?[\d.]+) .*, (−?[\d.]+), ≈ \*\*(−?[\d.]+)/.exec(o); near(num(m[1]) + (s === 'shear' ? -1 : 1) * num(m[2]), num(m[3]), 2.1e-3, o); }
    r({ show: 'fit', 'slope at': 30, 'deflection at': -80 }); r({ 'slope at': -30, 'deflection at': 80 }); r.buttons['meet the supports'](); assert.match(r(), /Both conditions are met\.\*\*.*No other pair/);
    { const t = Math.round(r.value('slope at') * 10) / 10, d = Math.round(r.value('deflection at') * 2) / 2; const o = r({ 'slope at': t, 'deflection at': d }); assert.match(o, /Both conditions are met/); assert.ok(!r.stages.some((s) => s.calls.some(([c, z]) => (c === 'dot' || c === 'line') && z.at(-1).color === 'red')), o); } assert.ok(Math.abs(r.value('slope at')) <= 30 && Math.abs(r.value('deflection at')) <= 80); }
  for (const A of [0, 0.05, 1, 3, 3.05, 6]) { const o = r({ show: 'large', 'load, as': A }); assert.equal(/more than the length/.test(o), A > 3); } assert.match(r({ 'load, as': 1 }), /0\.302 L.*10\.5%/s);
});
test('7.3 readouts at the ends', () => {
  const r = run(V.sumViz); for (const [p, q, w] of [[5, 4, 1.5], [-5, -5, -2], [5, -5, 0], [0, 0, 0], [0, 5, -2]]) { for (const [a, b] of [[0, 4], [1.2, 2.8], [2, 2]]) for (const n of [0, 1, 2, 3]) for (const x of [0, 2, 4]) { const o = r({ show: 'sum', 'load P₁': p, 'load P₂': q, uniform: w, 'place of P₁': a, 'place of P₂': b, 'loads put': n, 'place where': x }); if (n) { const m = [...o.matchAll(/\*\*(−?[\d.]+) mm/g)].map((z) => num(z[1])); near(m[0], m[1], 0.0101, o); } } for (const g of [0, 0.5, 7, 15]) r({ show: 'stop', gap: g }); }
  const s = (g, p, q) => r({ show: 'stop', gap: g, 'load P₁': p, 'load P₂': q }); assert.match(s(7, 5, 4), /sum is wrong/); assert.match(s(15, 5, 4), /none of the three.*right/); assert.match(s(0, 5, 4), /all three tests.*right/); assert.match(s(0, 5, -4), /sum is wrong/);
  for (const g of [0.5, 1, 3, 4]) { const o = s(g, 5, 4); assert.match(o, /presses in all three tests, but it holds/); assert.doesNotMatch(o, /same way/); } assert.match(s(7, 5, 4), /not at work in the same way/); assert.match(s(4.5, 5, 4), /not at work in the same way/); // 4 kN alone sinks 4.02 mm
  { const o = r({ show: 'sum', 'load P₁': 5, 'load P₂': 4, uniform: 1.5, 'place of P₁': 1.2, 'place of P₂': 2.8, 'loads put': 3 }); assert.match(o, /by itself: the energies add to 27\.5 J\. All of them on the beam: it stores 77\.4 J/); }
  for (const k of ['simple', 'propped']) for (const [a, b] of [[0, 0], [0, 4], [1, 2.6], [4, 1], [2, 2.2], [2, 2]]) { const o = r({ show: 'swap', beam: k, 'point A': a, 'point B': b }), m = [...o.matchAll(/\*\*(−?[\d.]+) mm/g)]; if (a !== b && (a % 4 || b % 4)) assert.equal(m[0][1], m[1][1]); else if (a !== b) { assert.match(o, /does not bend at all/); assert.doesNotMatch(o, /differ/); } else assert.match(o, /nothing to swap/); }
});
test('7.4 readouts at the ends', () => {
  const r = run(V.areaViz); for (const k of ['simple', 'left', 'hinge']) for (const p of [5, -5, 0]) for (const a of [0, 0.6, 1.2, 1.5, 1.8, 3]) for (const f of [1, 4]) for (const [x, y] of [[0.6, 2.4], [2.4, 0.6], [0, 3], [1.2, 1.5], [0, 1.2], [1, 1]]) for (const m of ['turn', 'gap', 'use']) {
    const o = r({ show: m, beam: k, load: p, 'place of P': a, stiffness: f, 'point A': x, 'point B': y }), n = [...o.matchAll(/\*\*(−?[\d.]+)(?: mm)?\*\*/g)].map((z) => num(z[1])); if (n.length < 2) { assert.ok(!p || x === y, o); continue; }
    const broken = /hinge\*\*, which|hinge breaks|hinge this fails/.test(o); if (!broken) near(n[0], n[1], 0.0101, o); else { assert.equal(k, 'hinge'); if (Math.abs(n[0] - n[1]) < 0.02) assert.ok(/jump freely|free turn/.test(o)); }
    if (k === 'hinge' && p && a > 1.2 && a < 3 && Math.min(m === 'use' ? 0 : x, y) < 1.2 && Math.max(m === 'use' ? 0 : x, y) > 1.2) assert.ok(broken, o);
  }
});
test('7.2: the green dot at a free end carries the load that stands there', () => {
  const r = run(V.integrationViz); const dot = (k, a) => { r({ show: 'stack', beam: k, step: 'shear', 'point load': 4, 'place of P': a, uniform: 0, 'add up': 1 }); const c = r.stages[0].calls, i = c.findIndex(([n, z]) => n === 'path' && z[1].color === 'pink'), path = c[i][1][0], d = c.slice(i).find(([n, z]) => n === 'dot' && z[2].color === 'green')[1]; const end = k === 'left' ? path.at(-1) : path[0]; near(d[0], end[0], 1e-9); near(d[1], end[1], 1e-9); };
  for (const [k, a] of [['left', 3], ['left', 1], ['right', 0], ['right', 2]]) dot(k, a);
  near(H.solveBeam({ L: 3, EI: 1050, P: [[3, 4]], supports: H.HOLD.left(3) }).at(3, 'left').V, 4, 1e-9); near(H.solveBeam({ L: 3, EI: 1050, P: [[0, 4]], supports: H.HOLD.right(3) }).at(0).V, -4, 1e-9);
});
test('7.4: is the gap the deflection of B?', () => {
  const r = run(V.areaViz), o = (k, a, b, p = 5) => r({ show: 'gap', beam: k, load: p, 'place of P': 1.8, stiffness: 1, 'point A': a, 'point B': b });
  assert.match(o('left', 0, 2.4), /unloaded beam, so this is also the deflection of B/); assert.match(o('hinge', 0, 1), /so this is also the deflection of B/); assert.match(o('simple', 0.6, 2.4), /not the deflection of B, which is −1\.54/); assert.match(o('left', 0.6, 2.4), /not the deflection/); assert.match(o('hinge', 0, 2.4), /hinge breaks the rule/);
  for (const k of ['simple', 'left', 'hinge']) for (let a = 0; a <= 60; a += 3) for (let b = 0; b <= 60; b += 3) { const t = o(k, a / 20, b / 20), m = /above the tangent from A: \*\*(−?[\d.]+) mm/.exec(t), z = /not the deflection of B, which is (−?[\d.]+)/.exec(t); if (z) assert.ok(Math.abs(num(m[1]) - num(z[1])) > 0.001, t); }
});
test('7.4: the wedges of the strips stack up to the gap, and the hinge adds the pink one', () => {
  const r = run(V.areaViz); for (const [k, a, b] of [['simple', 0.6, 2.4], ['simple', 2.4, 0.6], ['left', 0, 3], ['hinge', 0.6, 2.4], ['hinge', 2.4, 0.3]]) for (const f of [1, 3]) {
    r({ show: 'gap', beam: k, load: 5, 'place of P': 1.8, stiffness: f, 'point A': a, 'point B': b }); const polys = r.stages[1].calls.filter(([n, z]) => n === 'poly' && /gold|pink/.test(z[1].fill)), rise = (c) => polys.filter(([, z]) => z[1].fill === c).reduce((s, [, z]) => s + z[0].at(-2)[1] - z[0].at(-1)[1], 0), o = r(), n = [...o.matchAll(/\*\*(−?[\d.]+) mm/g)].map((q) => num(q[1])); for (const [, z] of polys) for (const [, y] of z[0]) assert.ok(y >= r.stages[1].yr[0] && y <= r.stages[1].yr[1], 'wedge inside the panel'); near(rise('gold'), n[0], 0.0051, o); near(rise('gold') + rise('pink'), n[1], 0.0051, o); assert.equal(rise('pink') !== 0, k === 'hinge');
    r({ show: 'turn' }); const t = r(), len = (c) => r.stages[2].calls.filter(([n, z]) => n === 'arrow' && z[4].color === c).reduce((q, [, z]) => q + z[3] - z[1], 0), m = [...t.matchAll(/\*\*(−?[\d.]+)\*\*/g)].map((q) => num(q[1])); near(len('gold'), m[0], 0.0051, t); near(len('gold') + len('pink'), m[1], 0.0051, t); assert.equal(len('pink') !== 0, k === 'hinge');
  }
});
test('the titles tell how much the deflection is enlarged', () => {
  const v = (f, i, set) => { const r = run(f); r(set); const s = r.stages[i], n = Number(/about ([\d.]+) times/.exec(s.title)[1]), true1 = (300 / (s.yr[1] - s.yr[0]) / (300 / (s.xr[1] - s.xr[0]))); return [n, true1]; };
  for (const [f, i, set, per] of [[V.curvatureViz, 0, {}, 1000], [V.curvatureViz, 1, {}, 10], [V.curvatureViz, 0, { show: 'stiff' }, 1000], [V.curvatureViz, 0, { show: 'yield' }, 1000], [V.integrationViz, 1, { show: 'fit' }, 1000], [V.sumViz, 0, {}, 1000], [V.sumViz, 3, { show: 'swap' }, 1000], [V.sumViz, 0, { show: 'stop' }, 1000], [V.areaViz, 1, {}, 1000], [V.areaViz, 1, { show: 'use' }, 1000]]) { const [n, t] = v(f, i, set); near(n / (t * per), 1, 0.051); }
});
