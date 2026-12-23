import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as C from '../content/aero/ch07c.model.shared.js'; import { HYSHOT, MIX, ENGINES, ROCKETS } from '../content/aero/ch07c.data.shared.js';
import { ramViz, impulseViz, bellViz } from '../content/aero/ch07c.viz.js'; import chapter from '../content/aero/ch07-c.js'; import syllabus from '../content/aero/syllabus.js';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m ?? ''} ${a} vs ${b}`), g = C.AIR, item = (n) => chapter.items.find((i) => i.num === n);
test('names, kinds and planned deps are those of the syllabus', () => { const plan = JSON.parse(JSON.stringify(syllabus)), all = (plan.chapters ?? plan).find((c) => c.n === 7).items; for (const i of chapter.items) { const p = all.find((q) => q.num === i.num); assert.equal(i.name, p.name); assert.equal(i.kind, p.kind); for (const d of p.deps) assert.ok(i.deps.includes(d)); } });
test('7.7 gas: limits, consistency and NACA 1135 shocks with constant heat capacity', () => {
  near(C.PLAIN.cp(300) / C.R, 3.5, 1e-12); near(g.cp(200) / C.R, 3.5, 1e-3); near(g.cp(50000) / C.R, 4.5, 0.01);
  for (const T of [250, 800, 2000]) { near((g.h(T + 1) - g.h(T - 1)) / 2, g.cp(T), 0.01); near(((g.s(T + 0.5) - g.s(T - 0.5)) * C.R * T) / g.cp(T), 1, 1e-5); near(g.ofH(g.h(T)), T, 1e-6); near(g.ofS(g.s(T)), T, 1e-6); }
  const n = C.shock(C.PLAIN, { T: 222, p: 1, V: 3 * C.PLAIN.a(222) }, 3); near(n.p, 10.333, 1e-3); near(n.T / 222, 2.679, 1e-3); near(C.mach(C.PLAIN, n), 0.4752, 1e-4);
  const o = C.shock(C.PLAIN, { T: 222, p: 1, V: 3 * C.PLAIN.a(222) }, 3 * Math.sin((37.76 * Math.PI) / 180)); near((o.turn * 180) / Math.PI, 20, 0.05); near(C.mach(C.PLAIN, o), 1.994, 0.01);
  near(C.total(C.PLAIN, { T: 222, V: 5 * C.PLAIN.a(222) }), 1332, 0.5); near(C.total(C.PLAIN, { T: 222, V: 7 * C.PLAIN.a(222) }), 2398, 1);
  near(C.total(g, { T: 222, V: 5 * g.a(222) }), 1250, 5); near(C.total(g, { T: 222, V: 7 * g.a(222) }), 2130, 6); near((1 + 0.2 * 3.2 ** 2) ** 3.5, 49.44, 0.01); near(C.milSpec(3), 0.809, 1e-3); near(C.milSpec(2), 0.925, 1e-3);
});
test('7.7 engine: energy closes, shocks only lose, constant-cp limit matches the ideal ramjet', () => {
  for (const [M, b] of [[0.8, 0.3], [2, 0.3], [5, 0.3], [7, 3.4], [10, 5], [7, 6]]) { const e = C.engine(g, M, b, 2500), T0 = 222; near((g.h(T0) + e.V0 ** 2 / 2 + e.q) / (g.h(e.Te) + e.Ve ** 2 / 2), 1, 1e-6, `energy ${M}`); assert.ok(e.recovery <= 1 + 1e-9); near(e.V3 / g.a(e.T3), b, 1e-3); near(e.V3 ** 2 / 2 + g.h(e.T3), e.V0 ** 2 / 2 + g.h(T0), 5); let last = -1; for (const p of C.stream(g, e).pts) { assert.ok(p.every(Number.isFinite) && p[0] >= last && p[1] > 0); last = p[0]; } near(e.fuel * C.FUEL.all * C.FUEL.heat, e.q, 1); }
  // no losses, burner almost at rest: F = V0(√(T4/Tt) − 1), fuel mass apart
  const M = 1, e = C.engine(C.PLAIN, M, 0.01, 2200); near(e.Ve - e.V0, 560, 2);
  const ram = (M) => Math.exp(g.s(C.total(g, { T: 222, V: M * g.a(222) })) - g.s(222)) * C.inlet(g, M, 222, 0.3).recovery; near(ram(2.4), 13.5, 0.4);
  const slow = (M, L = 2500, l = 0) => C.engine(g, M, 0.3, L, l).thrust, fast = (M, L = 2500, l = 0) => C.engine(g, M, C.quick(g, M, L), L, l).thrust;
  assert.ok(slow(4.2) > fast(4.2) && slow(4.4) < fast(4.4)); assert.ok(slow(3.6, 1800) > fast(3.6, 1800) && slow(3.8, 1800) < fast(3.8, 1800)); assert.ok(slow(4.4, 2800) > fast(4.4, 2800) && slow(4.6, 2800) < fast(4.6, 2800)); assert.ok(slow(2.6) > slow(2.3) && slow(2.6) > slow(2.9)); near(1 - fast(10, 2500, 0.1) / fast(10), 0.76, 0.02); near(C.engine(g, 10, C.quick(g, 10, 2500), 2500).Ve, 3380, 5);
  for (const M of [5, 7, 10]) { let best = 0; for (let b = 1.1; b < M - 0.1; b += 0.05) best = Math.max(best, C.engine(g, M, b, 2500).thrust); near(fast(M) / best, 1, 0.01); }
});
test('7.7 duct: momentum and energy kept; shares of HyShot’s heat quoted', () => {
  const w = HYSHOT.entrance, l = HYSHOT.lee, full = (e) => e.phi * C.FUEL.all * C.FUEL.heat, d = C.duct(g, w.T, w.M, full(w)), c = (T, M) => { const V = M * g.a(T); return [V / (C.R * T), 1 + (V * V) / (C.R * T), g.h(T) + (V * V) / 2]; }, a = c(w.T, w.M);
  near((d.p * d.V) / (C.R * d.T) / a[0], 1, 1e-9); near((d.p + (d.p * d.V ** 2) / (C.R * d.T)) / a[1], 1, 1e-9); near((g.h(d.T) + d.V ** 2 / 2 - a[2]) / full(w), 1, 1e-6); near(C.duct(g, w.T, w.M, 0).p, 1, 1e-6); assert.equal(C.duct(g, w.T, w.M, 1e7), null);
  near(C.duct(C.PLAIN, 1000, 2, 0).M, 2, 1e-6); near(C.duct(g, w.T, w.M, 0.58 * full(w)).p, 2.5 / 1.45, 0.01); near(C.duct(g, l.T, l.M, 0.2 * full(l)).p, 1.52 / 1.15, 0.01);
  // the paper prints 1 + the difference of two rises, not the ratio with ÷ without fuel
  near(HYSHOT.ratio.wind, 1.72, 0.005); near(HYSHOT.ratio.lee, 1.32, 0.005); near(1 + 1.85 - 1.07, HYSHOT.printed.wind, 1e-9); near(1 + 1.52 - 1.15, HYSHOT.printed.lee, 1e-9); assert.match(item('7.7').scope, /a ratio of 1\.72[^]*a ratio of 1\.32[^]*1\.78 and 1\.37 instead/);
});
test('captions: the numbers hold at the settings they name', () => {
  const best = (M, L, l) => { let b = [0, -1e9]; for (let m = 1.1; m < M - 0.15; m += 0.05) { const t = C.engine(g, M, m, L, l).thrust; if (t > b[1]) b = [m, t]; } return b[0]; };
  near(best(7, 2500, 0), 3.45, 0.1); assert.ok(best(7, 1800, 0) > 3.8); assert.match(item('7.7').caption, /set the limit back to 2500 K and the friction to zero/);
  near(C.push(1500, 200), 1.53, 0.01); near((2 * 1500) / 700, 4.3, 0.05); assert.match(item('7.8').caption, /no impulse on this chart gives more than 1\.5 N/); for (const [n, x] of [['F-1', 13], ['J-2', 30], ['RL10', 116]]) { const z = ROCKETS[n]; near((100 * C.ATM * z.Ae * C.IN2) / (z.vac * C.LBF), x, 0.6, n); }
  const s = run(bellViz); s.set('exit area ÷ throat area', 25); assert.match(s.go(), /leaves the wall/); s.set('show', 'best'); const p = () => s.go().match(/\*\*([\d.]+) kPa\*\*\. Your exit: \*\*([\d.]+) kPa/).slice(1).map(Number); let [a, b] = p(); assert.ok(b < a); s.set('exit area ÷ throat area', 22); [a, b] = p(); near(a, b, 0.5);
});
test('7.8 data and law', () => {
  for (const r of MIX) near((r[6] * r[7]) / 32.174, r[8], 1, `${r[0]} ${r[1]}`); // impulse = c* CF ÷ g0 catches typing errors
  const L = MIX.map((r) => [r[4], r[5], r[8]]); near(C.miss(L, 1.16), 0.017, 6e-4); assert.ok(C.miss(L, 1.16) < C.miss(L, 1.14) && C.miss(L, 1.16) < C.miss(L, 1.18));
  near(C.jet(3000, 10, 1.2, Infinity) ** 2, ((2.4 / 0.2) * C.RU * 3000) / 10, 1); for (const [P, F, I, e] of [[2300, 0.094, 3300, 0.657], [520, 0.022, 2200, 0.455]]) near(C.push(P * e, I) / F, 1, 0.02);
  const rs = ENGINES[4]; near((rs[2] * rs[1] * C.G0) / 2e9, 5.05, 0.01); near(rs[1] * C.G0, 4436, 1);
  const cross = C.root((x) => C.gain(391, 0.28 * x) - C.gain(300, 1.02 * x), 50, 500); near(cross, 240, 8); for (const w of [0.1, 3, 50]) assert.ok(C.gain(391, w) > C.gain(300, w) && C.gain(300, w) > C.gain(288, w)); assert.ok(C.gain(288, 1.21 * 3) > C.gain(300, 1.02 * 3) && C.gain(300, 1.02 * 3) > C.gain(391, 0.28 * 3));
});
test('7.9 thrust coefficient: slope law, best nozzle, mean pressure, table', () => {
  const B = C.bell(1.2, 2000, 3000), b = 0.0149; for (const e of [3, 8, 16, 60]) { const h = e * 0.02, d = (C.coefficient(B, e + h, b, false).cf - C.coefficient(B, e - h, b, false).cf) / (2 * h); near(d, B.at(e).p - b, 3e-4, `slope ${e}`); near(C.areaOf(B.at(e).M, 1.2), e, 1e-3 * e); }
  const top = B.atPressure(b).eps; near(top, 8.8, 0.1); assert.ok(C.coefficient(B, top, b).cf > C.coefficient(B, top * 1.2, b).cf && C.coefficient(B, top, b).cf > C.coefficient(B, top / 1.2, b).cf);
  const run = C.climb(0, 65, 60), pc = 6.8e6, best = B.atPressure(run.mean / pc).eps; near(best, 22, 0.5); near(C.climb(0, 65, 600).mean / run.mean, 1, 1e-3); for (const k of [0.7, 0.9, 1.1, 1.5]) assert.ok(C.flightMean(B, best, pc, run, false) >= C.flightMean(B, best * k, pc, run, false));
  const F = ROCKETS['F-1'], gap = (z) => (z.vac - z.sea) / (14.69595 * z.Ae) - 1; near(gap(F), 0, 0.002); near(gap(ROCKETS['H-1']), 0.023, 1e-3); near(gap(ROCKETS.LR87), 0.024, 1e-3); near(C.leaves(14.69595 / 983), 0.257, 1e-3); near(C.coefficient(B, 16, 14.69595 / 983).cv, 1.797, 2e-3);
  const share = Object.values(ROCKETS).map((z) => z.vac / z.pc / z.At / B.at(z.Ae / z.At).cv); near(Math.min(...share), 0.92, 0.006); near(Math.max(...share), 1.03, 0.006);
  const off = Object.fromEntries(Object.entries(ROCKETS).map(([n, z]) => [n, C.coefficient(B, z.Ae / z.At, 14.69595 / z.pc).off])); assert.deepEqual(off, { 'F-1': false, 'H-1': false, LR87: false, 'J-2': true, RL10: true, 'RS-25': false }); const z = ROCKETS['RS-25']; assert.ok(C.coefficient(C.bell(1.25), 69, 14.69595 / z.pc).off); near(2 * Math.sqrt(z.Ae / Math.PI), 90.4, 0.2);
  for (const [h, p] of [[0, 101325], [11000, 22700], [20000, 5529], [32000, 889], [47000, 115.9], [71000, 4.48]]) near(C.outside(h) / p, 1, 2e-3);
});
test('7.9 jet: start, edge, and the wave’s path', () => {
  const c = C.cells(3, 1.2), b = Math.sqrt(8); for (const r of [0, 0.3, 0.6]) near(c.at(0, r), 1, 0.08); near(c.at(1, 1), 0, 1e-9); near(c.at(0.6 * b, 0), 1, 0.05); assert.ok(c.at(1.06 * b, 0) < -1); near(C.J0(2.404825558), 0, 1e-8); near(C.J1(1), 0.4400505857, 1e-9);
  near((c.edge(0.4) - c.edge(0.1)) / 0.3, b / (1.2 * 9), 0.02); /* turning at the lip; the first 0.1 is softened by the finite sum */ for (const [p, w] of [[4.1, 2.32], [7, 3.06], [16, 4.61], [30.8, 6.3]]) near(C.cellLength(1, p), w, 0.01); near(C.cellLength(3, 1), b, 1e-9);
  let peak = 0, at = 0; for (let x = 0; x < 9; x += 0.02) if (c.edge(x) > peak) { peak = c.edge(x); at = x; } near(at / (2 * b), 0.8, 0.25);
});
/* Runs the views without a browser: no exception, no NaN, no point off the chart, at the ends and at awkward combinations. */
function run(fn) {
  const controls = [], log = []; let draw, readout; const add = (label, value, extra = {}) => { const c = { label, value, el: { hidden: false }, set(x) { c.value = x; }, ...extra }; controls.push(c); return c; };
  const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
  const stage = (o) => { const s = { el: { style: {} }, width: 580, height: o.height ?? 300, xr: o.x, yr: o.y, title: o.title, ctx, X: (x) => x, Y: (y) => y, setView: (x, y) => { s.xr = x; s.yr = y; } }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (s.el.style.display !== 'none') log.push([o.title, k, a, s.xr, s.yr]); }) }); };
  let rows; fn({ stage, select: (l, o, d) => add(l, d, { list: o.map((q) => q.value ?? q) }), slider: (l, a, b, d, o = {}) => { o.fmt?.(d); return add(l, d, { min: a, max: b, on: o.onChange }); }, toggle: (l, d) => add(l, d, { list: [false, true] }), legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { readout = f; }, color: () => '' });
  const go = () => { log.length = 0; draw(); const s = readout(); assert.ok(!/NaN|undefined|Infinity|null/.test(s), s); for (const [t, k, a, x, y] of log) { if (['dot', 'line', 'hline', 'vline'].includes(k)) assert.ok(a.filter((q) => typeof q === 'number').every(Number.isFinite), `${t} ${k}`); if (k === 'dot') assert.ok(a[0] >= x[0] - 1e-9 && a[0] <= x[1] + 1e-9 && a[1] >= y[0] && a[1] <= y[1], `${t}: dot ${a.slice(0, 2)} outside ${x} ${y}`); } return s; };
  return { log, go, rows: () => rows, set: (l, x, n = 0) => { const c = controls.filter((q) => q.label === l)[n]; assert.ok(c, l); c.value = x; c.on?.(x); }, controls };
}
for (const [name, fn] of [['7.7', ramViz], ['7.8', impulseViz], ['7.9', bellViz]]) test(`${name} view: every mode at 60 corners and middles`, () => {
  const s = run(fn); let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const m of s.controls[0].list) for (let i = 0; i < 60; i++) { for (const c of s.controls.slice(1)) { if (c.list) c.value = c.list[Math.floor(r() * c.list.length)]; else { const u = i < 40 ? Math.round(r() * 2) / 2 : r(), whole = /share|engine|mixture|height at|hottest/.test(c.label); c.value = c.min > 0 && c.max / c.min > 90 ? c.min * (c.max / c.min) ** u : c.min + u * (c.max - c.min); if (whole) c.value = Math.round(c.value); c.on?.(c.value); } } s.controls[0].value = m; s.go(); }
});
test('readouts: verdicts match the numbers', () => {
  let s = run(ramViz); s.set('flight Mach number', 10); assert.match(s.go(), /no fuel can be burned[^]*brake/); s.set('burner', 'fast'); assert.doesNotMatch(s.go(), /brake/); s.set('flight Mach number', 1); assert.match(s.go(), /nothing to keep supersonic/);
  s.set('show', 'burner'); s.set('flight Mach number', 3, 1); assert.match(s.go(), /Best: a \*\*slow\*\*/); s.set('flight Mach number', 7, 1); assert.match(s.go(), /Best: about Mach \*\*3\.[345]/); s.set('Mach number in the burner', 8); assert.match(s.go(), /can only slow it/);
  s.set('show', 'flown'); for (const [k, say] of [[100, /less than the model/], [62, /less than the model/], [58, /1\.72 \(paper’s pressures[^]*agreement/], [54, /agreement/], [20, /more than the model/], [0, /stays at Mach/]]) { s.set('share of the hydrogen burned (%)', k); assert.match(s.go(), say); const y = s.log.find((q) => q[0].startsWith('HyShot') && q[1] === 'line')[2][1], tops = HYSHOT.fuelled.map((r) => r.at(-1)); if (/agreement/.test(s.go())) assert.ok(y > Math.min(...tops) - 0.05 && y < Math.max(...tops) + 0.07, `gold bar ${y}`); }
  s = run(impulseViz); s.set('show', 'tank'); assert.match(s.go(), /comes last/); s.set('tank volume per tonne of the rest (m³)', 500); assert.match(s.go(), /highest impulse wins/); for (const V of [225, 235, 242, 250]) { s.set('tank volume per tonne of the rest (m³)', V); assert.match(s.go(), /within 1%[^]*caught up/); assert.doesNotMatch(s.go(), /wins/); } s.set('tank volume per tonne of the rest (m³)', 500); s.set('equal for all three', 'mass'); assert.match(s.go(), /\*\*oxygen \+ hydrogen\*\*/);
  s = run(bellViz); assert.match(s.go(), /over-expanded[^]*First cell: about 3\.46/); s.set('height (km)', 6); assert.match(s.go(), /matched|over-expanded|under-expanded/); s.set('height (km)', 10); assert.match(s.go(), /under-expanded[^]*NASA’s formula/); s.set('height (km)', 0); s.set('exit area ÷ throat area', 60); assert.match(s.go(), /\*\*leaves the wall\*\* at area ratio/); assert.ok(s.rows().some((q) => q[0] === 'red'));
  s.set('show', 'real'); s.set('engine', 'RS-25'); assert.match(s.go(), /too close to call/); s.set('engine', 'J-2'); assert.match(s.go(), /\*\*leaves the wall\*\*/); s.set('engine', 'RL10'); assert.match(s.go(), /pull it backwards/);
  s.set('show', 'best'); s.set('exit area ÷ throat area', 40); assert.match(s.go(), /Yours would not run full/); s.set('height at ignition (km)', 30); assert.doesNotMatch(s.go(), /not run full at ignition\.\*\*/);
});
test('readouts stay short and no curve of the six engines leaves its chart', () => {
  let s; for (const [fn, modes] of [[ramViz, ['faster', 'burner', 'flown']], [impulseViz, ['gas', 'engines', 'tank']], [bellViz, ['climb', 'real', 'best']]]) { s = run(fn); for (const m of modes) { s.set('show', m); const t = s.go().replace(/\*\*/g, ''); assert.ok(t.split('\n').length <= 3 && t.length <= 200, `${m}: ${t.length} ${t}`); } }
  s.set('show', 'real'); for (const n of Object.keys(ROCKETS)) for (const y of [1.12, 1.2, 1.3]) { s.set('engine', n); s.set('γ of the exhaust in the model', y); s.go(); const L = s.log.filter((q) => q[0] === 'Thrust against height' && q[1] === 'path'); assert.equal(L.length, 2); for (const [, , a, , v] of L) for (const p of a[0]) assert.ok(p[1] >= v[0] && p[1] <= v[1], `${n} ${p} ${v}`); if (n === 'RL10') assert.ok(L[1][4][0] < 0); }
});
test('7.9 jet: the edge repeats about every 1.3 β exit diameters, not every β', () => { const c = C.cells(3, 1.2), low = []; for (let x = 1; x < 60; x += 0.02) if (c.edge(x) < c.edge(x - 0.02) && c.edge(x) <= c.edge(x + 0.02)) low.push(x / 2 / c.beta); near((low[3] - low[0]) / 3, 1.3, 0.06); });
test('one frame after a change stays cheap', () => { const s = run(ramViz); s.go(); let worst = 0; for (const [m, l] of [['faster', 'hottest gas allowed in the burner (K)'], ['burner', 'flight Mach number']]) { s.set('show', m); s.go(); for (let i = 0; i < 6; i++) { s.set(l, m === 'faster' ? 2000 + 50 * i : 4 + i, m === 'faster' ? 0 : 1); const t = performance.now(); s.go(); worst = Math.max(worst, performance.now() - t); } } assert.ok(worst < 150, `${worst} ms`); console.log('worst redraw', worst.toFixed(1), 'ms'); });
test('data stay small and carry their sources', () => { const f = fs.readFileSync(new URL('../content/aero/ch07c.data.shared.js', import.meta.url), 'utf8'); assert.ok(f.length < 150000 && /SP-125/.test(f) && /SP-8120/.test(f) && /2005-3354/.test(f)); assert.ok(item('7.9')); });
