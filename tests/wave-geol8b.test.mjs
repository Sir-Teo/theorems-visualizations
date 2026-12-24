// GEOL 8.4–8.6: models against independent facts, numbers quoted in the text, and every readout run without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/geol/ch08b.model.shared.js';
import { PREM, WA1923 } from '../content/geol/ch08b.data.shared.js';
import { BALLS, innerViz, inertiaViz, pinTable, pressViz, tauFor } from '../content/geol/ch08b.viz.js';
import chapter from '../content/geol/ch08-b.js';

const close = (a, b, e, what = '') => assert.ok(Math.abs(a - b) <= e, `${what}: ${a} against ${b}`);

test('8.4 Lehmann’s globe: printed angles, edge rays and times', () => {
  const none = M.lehmannGap(M.lehmannCurve(0, 8.6)); close(none.from, 112.5, 0.05); close(none.to, 153.9, 0.05);
  for (const [r, g] of [[1200, 121.3], [1400, 118.9], [1600, 116.7], [1800, 114.6]]) close(M.lehmannGap(M.lehmannCurve(r, 8.6)).to, g, 0.06, `radius ${r}`);
  for (const [r, v, d, t] of [[1200, 8.6, 135, 1355.6], [1400, 8.6, 135, 1343.2], [1600, 8.6, 135, 1331.6], [1400, 8.8, 135, 1341.6], [1200, 9, 135, 1352.9]]) close(M.arrivals(M.lehmannCurve(r, v), d).find((a) => a.kind === 'in').time, t, 0.1, `${r} ${v}`);
  for (const [r, v, t] of [[1200, 8.6, 1430.2], [1200, 9, 1417.8]]) close(M.lehmannRay('in', 0, r, v).time, t, 0.1);
  // straight pieces of the drawing take the computed time
  const q = M.lehmannRay('in', 60, 1400, 8.6); let t = 0; q.corners.slice(1).forEach(([a, r], i) => { const [b, s] = q.corners[i]; t += Math.sqrt(r * r + s * s - 2 * r * s * Math.cos(a - b)) / [10, 8, 8.6, 8, 10][i]; }); close(t, q.time, 1e-6);
  // dT/dΔ = p on every branch
  const c = M.lehmannCurve(1400, 8.6, 4000); for (const k of ['P', 'K', 'in', 'total', 'part']) { const y = c[k], i = 2200, slope = (y[i + 1][1] - y[i - 1][1]) / ((y[i + 1][0] - y[i - 1][0]) * M.RAD); close(Math.abs(slope), y[i][2], 0.5, k); }
  for (let x = 50; x <= 2500; x += 50) assert.ok(M.lehmannGap(M.lehmannCurve(x, 7.8)).to > 153.8, 'a slightly slower ball sends no full wave into the shadow'); close(M.lehmannGap(M.lehmannCurve(1400, 7)).to, 141.3, 0.1); const late = M.arrivals(M.lehmannCurve(600, 7), 135), full = late.find((a) => a.kind === 'in'); close(M.lehmannGap(M.lehmannCurve(600, 7)).to, 130.7, 0.1); assert.ok(full.time - late.find((a) => a.kind === 'part').time > 115 && full.time - late.find((a) => a.kind === 'part').time < 130, 'two minutes late');
  close(M.bounce(0, 1200, 8.6), (0.6 / 16.6) ** 2, 1e-12); assert.equal(M.bounce(145, 1200, 8.6), 1);
});
test('8.4 the radius from times', () => {
  const T = M.akTimes(), P = pinTable(); close(T.echo, 994.78, 0.03); close(T.far, 1212.48, 0.03); close(T.side, 1161.04, 0.03); close(M.echoTime(1207.5) - M.echoTime(1217.5), 1.94, 0.01);
  close(M.throughTime(1217.5, 1e9, 180), T.echo, 0.01); let r = 7; for (let i = 0; i < 300; i++) { r = (r * 16807) % 2147483647; const x = 600 + (1500 * r) / 2147483647, v = 10.4 + (2.1 * ((r * 7) % 1000)) / 1000, a = P.side(x, v), b = M.throughTime(x, v, 135); if (Number.isFinite(a) && Number.isFinite(b)) close(a, b, 0.06, 'table'); close(P.far(x, v), M.throughTime(x, v, 180), 0.06); }
  // the table has no holes: it gives a number wherever a ray exists (up to its own error at the border), also for slow balls; and the ball of the reader is computed directly
  let odd = 0; for (let x = 600; x <= 2100; x += 10) for (let c = 10.4; c <= 12.501; c += 0.05) { const a = P.side(x, c), b = M.throughTime(x, c, 135); assert.equal(M.throughPath(x, c, 135).length > 0, Number.isFinite(b), `path and time at ${x}, ${c}`); if (Number.isFinite(a) !== Number.isFinite(b)) { odd++; close(M.grazing(x, c).delta / M.RAD, 135, 0.1, 'only at the border'); } } assert.ok(odd <= 3); for (const x of [1260, 1280, 1300]) assert.ok(Math.abs(P.side(x, 10.45) - T.side) < 2, `band at ${x}`);
  const way = M.throughPath(1217.5, 11.1, 135); close(way.at(-1)[0] / M.RAD, 135, 1e-3); close(way.at(-1)[1], M.EARTH, 1e-6);
});
test('8.5 PREM, its mass and moment', () => {
  for (const [z, a, b, rho] of [[60, 8.08907, 4.47715, 3.37688], [355, 8.81867, 4.7384, 3.51639], [500, 9.64588, 5.22428, 3.8498], [635, 10.21203, 5.54311, 3.98399], [721, 10.91005, 6.09418, 4.41241], [1771, 12.54466, 6.82512, 5.00299], [2771, 13.68753, 7.26575, 5.50642], [3571, 9.05015, 0, 10.85321], [5571, 11.16186, 3.59767, 12.94912]]) { const q = M.prem(M.EARTH - z); close(q.a, a, 0.0015); close(q.b, b, 0.0015); close(q.rho, rho, 0.0015); }
  assert.equal(PREM.length, 11); const W = M.premWeight(); close(W.mass, 1, 0.001); close(W.factor, 0.3307, 0.0004); close(M.TARGET, 0.33072, 1e-5);
});
test('8.5 the equation: conditions of balance, published checks and the numbers of the text', () => {
  const E = M.pressed({ top: 3.381 }); close(E.mass, 0.709, 0.0006); close(E.factor, 0.3857, 0.0003); close(E.coreTop, 4.232, 0.002); close(E.centre, 4.622, 0.002); close(E.inertia, 0.827, 0.002);
  // the finished profile obeys dρ/dr = −G m ρ / (r² Φ)
  const W = M.weigh(E.r, E.rho); for (const x of [900, 2500, 4500, 6060]) { const i = E.r.findIndex((r) => r >= x), h = E.r[i + 1] - E.r[i - 1], s = (E.rho[i + 1] - E.rho[i - 1]) / h; close(s / ((-6.6743e-11 * W.inside[i] * E.rho[i]) / (E.r[i] ** 2 * 1e6) / (M.phi(M.prem(E.r[i])) * 1e6) * 1e3), 1, 0.01, `at ${x}`); }
  close(M.topFor('mass'), 4.47, 0.006); close(M.topFor('inertia'), 3.99, 0.006); assert.ok(M.pressed({ top: M.topFor('mass') }).inertia > 1.05, 'no single rock fits both');
  const c = M.coreFor(3.38), one = M.pressed({ top: 3.38, core: c }); close(one.mass, 1, 1e-5); close(one.coreTop, 11.35, 0.01); close(one.centre, 14.86, 0.01); close(one.factor, 0.3174, 0.0002);
  const q = M.bothFor(3.38), two = M.pressed({ top: 3.38, ...q }); close(two.mass, 1, 1e-4); close(two.inertia, 1, 1e-4); assert.ok(q.upper > 0.4 && q.upper < 0.5); assert.equal(M.bothFor(3.7), null); assert.equal(M.coreFor(4.6), null);
  const near = M.pressed({ top: 3.6, core: M.coreFor(3.6) }); close(near.inertia, 1, 0.005, 'with 3.6 one jump would do');
  for (const [k, end] of [['lid', 3.694], ['zone', 3.901], ['lower', 5.576], ['outer', 12.166]]) close(M.layerTest(k).at(-1)[1], end, 0.0015, k);
  assert.ok(tauFor('lid') > 0 && tauFor('zone') < 0); for (const k of ['lid', 'zone']) { const y = M.layerTest(k, tauFor(k), 3e-5).at(-1); close(y[1], y[2], 1e-4); }
});
test('8.5 the table of 1923', () => {
  WA1923.forEach(([r, rho]) => close(M.laplace(r), rho, 0.012, 'Laplace')); const P = M.passes1923(3, 5), at = (rows, r) => rows.reduce((q, x) => (Math.abs(x[0] - r) < Math.abs(q[0] - r) ? x : q))[1];
  WA1923.forEach(([r, , , , rho]) => close(at(P[1].rows, r), rho, 0.025, `first pass at ${r}`)); close(P[5].inner, 20, 0.1); close(M.passes1923(3.5, 5)[5].inner, 15, 0.1);
  P[3].rows.forEach((q, i) => close(q[1], P[2].rows[i][1], 0.012, 'settled after three passes')); close((3 / 6.37) ** 3, 0.104, 0.001);
});
test('8.6 factor, bound and the family of planets', () => {
  close(M.twoShell(0.5, M.MEAN).factor, 0.4, 1e-12); close(M.layered([3, 3, 3, 3, 3]).factor, 0.4, 1e-12); close(M.leastTop(M.TARGET), 7.33, 0.006); close(M.leastTop(0.33), 7.36, 0.006); close(M.leastTop(0.4), M.MEAN, 1e-9);
  const k = M.coreOn(3480 / 6371); close(k.core, 12.5, 0.02); close(k.shell, 4.15, 0.01); for (const [x, c, s] of [[0.5, 14.53, 4.23], [0.6, 10.99, 4], [0.7, 9.14, 3.62], [0.8, 8.07, 2.83]]) { const q = M.coreOn(x, 0.3299); close(q.core, c, 0.02); close(q.shell, s, 0.01); }
  const R = M.roche(); let a = 0, b = 0; for (let i = 0; i < 4000; i++) { const x = (i + 0.5) / 4000; a += R.at(x) * x * x; b += R.at(x) * x ** 4; } close((2 * b) / (3 * a), M.TARGET, 1e-6); close((3 * a) / 4000, M.MEAN, 1e-4); close(R.rho0, 10.5, 0.05); close(R.surface, 2.17, 0.005);
  let s = 11; const u = () => (s = (s * 16807) % 2147483647) / 2147483647; const border = M.border(4000).slice(4001); for (let i = 0; i < 3000; i++) { const w = [1, 2, 3, 4, 5].map(() => 20 * u() ** 2), y = M.layered(w); if (y.factor <= 0.4) assert.ok(y.top >= M.leastTop(y.factor) - 1e-9); else { const q = border.find((d) => d[0] >= y.factor); assert.ok(y.top >= q[1] * 0.998, 'outer shell bound'); } if (y.falling) assert.ok(y.factor <= 0.4 + 1e-12); }
  for (const [name, f, rho] of Object.values(BALLS)) { let m = 0, j = 0; for (let i = 0; i < 20000; i++) { const x = (i + 0.5) / 20000; m += rho(x) * x * x; j += rho(x) * x ** 4; } close((2 * j) / (3 * m), f, 2e-4, name); close((3 * m) / 20000, M.MEAN, 0.003, name); }
  close(0.0032737634 ** -1 * 0.00108264, 0.3307, 1e-5);
});

/** Run a view without a browser. Returns controls and a function that draws at time t and checks what it says and shows. */
function bench(viz) {
  const ctl = {}, buttons = {}; let draw, read, rows = [], used = new Set(), views = [];
  const add = (k, value, o = {}) => (ctl[k] = { value, el: { hidden: false }, ...o, set(x) { this.value = x; } });
  const stage = (o) => { const t = { el: { style: {} }, view: [o.x, o.y], title: o.title, equal: o.equal, ylog: o.ylog }; views.push(t);
    return new Proxy(t, { get: (_, k) => { if (k in t) return t[k]; if (k === 'X' || k === 'Y') return (x) => 30 * x; if (k === 'ctx') return new Proxy({}, { get: () => () => {}, set: () => true });
      return (...a) => { const bad = JSON.stringify(a, (q, z) => (typeof z === 'number' && !Number.isFinite(z) ? 'BAD' : z)); if (k !== 'path' && k !== 'fn') assert.ok(!bad.includes('BAD'), `${o.title} ${String(k)} ${bad}`); assert.ok(!/NaN|undefined/.test(bad), bad);
        if (k === 'setView') { t.view = a; return; } if (t.el.style.display === 'none') return; const style = a.at(-1); if (style && typeof style === 'object') for (const c of [style.color, style.fill]) if (typeof c === 'string') used.add(c); if (k === 'raster') used.add('raster');
        if ((k === 'dot') && !t.equal) { const [x, y] = a; assert.ok(x >= t.view[0][0] - 1e-9 && x <= t.view[0][1] + 1e-9 && y >= t.view[1][0] - 1e-9 && y <= t.view[1][1] + 1e-9, `${o.title}: dot ${x}, ${y} is off ${JSON.stringify(t.view)}`); } }; } }); };
  viz({ stage, rgb: (c) => { used.add(c); return [0, 0, 0]; }, select: (l, o, x, e) => add(l, x, { options: o.map((q) => q.value), ...e }), slider: (l, a, b, x, o = {}) => add(l, x, { min: a, max: b, ...o }), toggle: (l, x) => add(l, x, { options: [false, true] }), button: (l, f) => { buttons[l] = f; return { el: {} }; }, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, animate: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, play() {}, pause() {}, t: 0, playing: false });
  const seen = new Set();
  return { ctl, buttons, seen, go(t = 5, what = '') { used = new Set(); draw(t); const s = read(); seen.add(s); const where = `${what} ${JSON.stringify(Object.fromEntries(Object.entries(ctl).map(([k, c]) => [k, c.value])))}\n${s}`; assert.ok(s && !/NaN|undefined|Infinity|null|−0\.0*(?!\d)/.test(s), where); assert.ok(s.replace(/\*\*/g, '').length <= 330, `${s.length} signs: ${where}`);
    for (const [c, label] of rows) assert.ok(used.has(c), `legend “${label}” (${c}) has nothing on screen: ${where}`); const named = new Set(rows.map((r) => r[0])); for (const c of used) assert.ok(named.has(c) || ['ink', 'muted', 'panel', 'raster', 'faint', 'accent', 'orange', 'purple'].includes(c), `${c} is not explained: ${where}`); return s; } };
}
function sweep(b, mode, names) { b.ctl.show.value = mode; const vals = (c) => c.options ?? [c.min, c.min + 0.31 * (c.max - c.min), 0.5 * (c.min + c.max), c.max].map((x) => (c.int ? Math.round(x) : Math.round(x * 100) / 100)); const run = (i) => { if (i === names.length) return b.go(); for (const x of vals(b.ctl[names[i]])) { b.ctl[names[i]].value = x; run(i + 1); } }; run(0); return b.seen; }
const names = (b, re) => Object.keys(b.ctl).filter((k) => re.test(k));

test('8.4 every readout is true at the ends', () => {
  const b = bench(innerViz), g = names(b, /radius of|speed in|station/); for (const s of sweep(b, 'globe', g)) assert.ok(/shadow/.test(s)); const c = b.ctl, [r, v] = g;
  c.station.value = 1; c[r].value = 1200; c[v].value = 8; let s = b.go(); assert.match(s, /cannot be told/); assert.match(s, /41\.4° wide/); assert.match(s, /no wave at all/); c[v].value = 7.5; s = b.go(); assert.match(s, /only partial/); c[v].value = 8.6; s = b.go(); assert.match(s, /22 min 36 s/);
  const p = names(b, /use the|error|your/); for (const q of p.filter((k) => /use/.test(k))) c[q].value = false; sweep(b, 'pin', p); const [side, far, echo] = p; c[side].value = c[far].value = c[echo].value = true; c[p[3]].value = 0.5; assert.match(b.go(), /all three times to ± 0\.5 s: \*\*1,215 to 1,216 km/); c[p[3]].value = 1; assert.match(b.go(), /1,21\d to 1,2[12]\d/);
  c[far].value = c[echo].value = false; c[p[3]].value = 2; c[p[4]].value = 1260; c[p[5]].value = 10.45; s = b.go(); assert.match(s, /135° [+−]?0\.\d s\. \*\*It fits/); for (let x = 600; x <= 2100; x += 30) for (let q = 10.4; q <= 12.501; q += 0.05) { c[p[4]].value = x; c[p[5]].value = q; assert.equal(/no such ray/.test(b.go()), M.throughPath(x, q, 135).length === 0); }
});
test('8.5 every readout is true at the ends', () => {
  const b = bench(pressViz), c = b.ctl, [top, upper, core] = names(b, /density under|below 670|in the core/); sweep(b, 'build', [top, upper, core]); c[upper].value = 0; c[core].value = 0; c[top].value = 3.38;
  assert.match(b.go(), /70\.9%/); b.buttons['choose the core that gives the mass'](); assert.match(b.go(), /The mass fits, the moment is too small/); b.buttons['choose both, so that mass and moment fit'](); assert.match(b.go(), /Both fit/); b.buttons['one rock again'](); c[top].value = 4.8; assert.match(b.go(), /already too heavy/);
  for (let x = 2.8; x <= 5.001; x += 0.05) { c[top].value = x; c[core].value = 0; c[upper].value = 0; const s = b.go(); assert.ok(!/Both fit/.test(s)); b.buttons['choose the core that gives the mass'](); b.go(); b.buttons['choose both, so that mass and moment fit'](); b.go(); }
  sweep(b, 'layer', names(b, /layer|temperature/)); sweep(b, 'old', names(b, /surface|passes/)); for (let n = 0; n <= 5; n++) { c.passes.value = n; b.go(); }
});
test('8.6 every readout is true at the ends', () => {
  const b = bench(inertiaViz), c = b.ctl, two = names(b, /radius of|density of|follow/); for (const s of sweep(b, 'two', two)) assert.ok(/Factor|outweigh/.test(s)); c[two[2]].value = true; for (let r = 2500; r <= 5790; r += 10) { c[two[0]].value = r; assert.match(b.go(), /It fits/, `radius ${r}`); assert.ok(c[two[1]].value <= c[two[1]].max); }
  const w = names(b, /weight of/); sweep(b, 'own', w); for (const k of ['all alike', 'heavy inside', 'heavy outside', 'hollow']) { b.buttons[k](); const s = b.go(); if (k === 'all alike') assert.match(s, /exactly 0\.4/); if (k === 'heavy outside') assert.match(s, /no limit/); } w.forEach((k) => { c[k].value = 0; }); assert.match(b.go(), /no planet/);
  sweep(b, 'race', names(b, /ball/)); for (const t of [0, 1, 2.6, 3.4]) b.go(t); c['upper ball'].value = 'small'; c['lower ball'].value = 'smooth'; assert.match(b.go(), /dead heat/);
});
test('the text keeps the plan and quotes the model', () => {
  assert.deepEqual(chapter.items.map((i) => [i.num, i.kind]), [['8.4', 'Event'], ['8.5', 'Theorem'], ['8.6', 'Proposition']]); const [a] = chapter.items, T = M.akTimes(), ms = (t) => `${Math.floor(Math.round(t) / 60)} min ${Math.round(t) % 60} s`; for (const t of [T.side, T.far, T.echo]) assert.ok(a.scope.includes(ms(t)), ms(t));
  const real = (lo, hi) => { let s = 0; const n = 4000; for (let i = 0; i < n; i++) { const r = lo + ((hi - lo) * (i + 0.5)) / n; s += (3 * M.prem(r).rho * r * r * (hi - lo)) / n; } return s / (hi ** 3 - lo ** 3); }; close(real(0, 3480), 10.99, 0.006); close(real(3480, 6371), 4.45, 0.006);
});
