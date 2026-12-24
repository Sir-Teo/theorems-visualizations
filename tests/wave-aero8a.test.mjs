import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/aero/ch08a.model.shared.js'; import * as V from '../content/aero/ch08.viz.js'; import chapter from '../content/aero/ch08.js'; import syllabus from '../content/aero/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));

test('plan: title, numbers, kinds, names, deps and paper data are the frozen ones', () => {
  const plan = JSON.parse(JSON.stringify(syllabus)).chapters.find((c) => c.n === 8); assert.equal(chapter.title, plan.title);
  for (const i of chapter.items) { const p = plan.items.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d), `${i.num} ${d}`)); assert.deepEqual(i.paper, p.paper); assert.deepEqual(i.introduces, p.introduces); for (const k of ['statement', 'idea', 'caption', 'scope']) assert.ok(!/["']/.test(i[k]), `${i.num} ${k}: straight quote`); }
});
test('8.1 packets squeeze the logarithm and keep momentum', () => {
  for (const [R, n, a, b] of [[4, 1, 0.75, 3], [4, 5, 1.1885, 1.6385], [4, 10, 1.2808, 1.5058], [4, 100, 1.3751, 1.3976], [10, 10, 1.96, 2.77], [10, 100, 2.263, 2.344]]) { const e = M.packets(R, n).at(-1); near(e.a, a, 6e-4); near(e.b, b, 6e-4); }
  for (const R of [1.5, 4, 20]) for (const n of [1, 3, 50, 200]) for (const s of [false, true]) { const P = M.packets(R, n, s), e = P.at(-1); assert.ok(e.a < Math.log(R) && e.b > Math.log(R)); near(e.m, 1 / R, 1e-12); near(M.momentum(P, 'a'), 0, 1e-12); near(M.momentum(P, 'b'), 0, 1e-12); near(P.slice(1).reduce((q, p) => q + p.d, 0), 1 - 1 / R, 1e-12); if (s) near(P[1].a, e.a - P[n - 1].a, 1e-9); }
  near(Math.exp(2), 7.39, 0.005); says('8.1', '2.718', '7.39');
});
test('8.1 the bent law: closed form against direct summing; schedules end at 1', () => {
  for (const o of [{ R: 4, c0: 3000, c1: 1500, loose: 0 }, { R: 20, c0: 3000, c1: 4500, loose: 0.6 }, { R: 1.5, c0: 3000, c1: 3000, loose: 0.2 }]) for (const s of [0.3, 1]) { const D = 1 - 1 / o.R, N = 20000; let sum = 0; for (let i = 0; i < N; i++) { const z = ((i + 0.5) / N) * s; sum += ((1 - o.loose) * (o.c0 + (o.c1 - o.c0) * z) * D * (s / N)) / (1 - D * z); } near(M.gain(s, o), sum, 0.01); }
  near(M.gain(1, { R: 4, c0: 3000, c1: 3000, loose: 0 }), 3000 * Math.log(4), 1e-9);
  for (const Z of Object.values(M.SCHEDULES)) { near(Z.f(0), 0, 1e-12); near(Z.f(1), 1, 1e-12); let q = 0; for (let i = 0; i < 4000; i++) q += Z.d((i + 0.5) / 4000) / 4000; near(q, 1, 1e-3); for (let i = 1; i <= 100; i++) assert.ok(Z.f(i / 100) >= Z.f((i - 1) / 100) - 1e-12); }
});
test('8.1 Apollo 11, second burn', () => {
  const law = 428.7 * M.G0 * Math.log(M.BURN_RATIO); near(law, 3157, 1); near(M.FLOWN, 3047.9, 0.01); near((law - M.FLOWN) / M.FLOWN, 0.036, 5e-4); says('8.1', '3.6% more');
  near(M.secondBurn(428.7, { gravity: false }).at(-1)[1] - M.BURN.v, law, 1e-3); // Runge–Kutta against the logarithm
  const e = M.secondBurn(428.7).at(-1); near(e[1] - M.BURN.v + e[4] + e[5], law, 1e-3); near(e[1], 10841, 1); near(320.9 - e[3] / 1e3, 21, 0.5); const w = M.secondBurn(428.7, { nose: 1 }).at(-1); near(10841 - w[1], 13, 0.6); near(320.9 - w[3] / 1e3, 3, 0.3); says('8.1', '21 km too low', '13 m/s short');
  const energy = ([, v, , h]) => (v * v) / 2 - M.MU / (M.EARTH + h), F = M.secondBurn(1e-9, { nose: 0 }); near(energy(F.at(-1)) / energy(F[0]), 1, 1e-6); near(e[1], M.secondBurn(428.7, { n: 800 }).at(-1)[1], 1e-3);
});
test('8.2 shares, limits and stages', () => {
  for (const [c, e, p] of [[3400, 0.05, 1.57], [4400, 0.05, 7.45], [4400, 0.08, 4.43], [4400, 0.1, 2.31]]) near(100 * M.shares(9300, c, e).payload, p, 0.006); assert.ok(M.shares(9300, 3400, 0.08).payload < 0 && M.shares(9300, 3000, 0.05).payload < 0);
  for (const [c, e, w] of [[3000, 0.1, 6908], [4400, 0.1, 10131], [3000, 0.05, 8987], [4400, 0.05, 13181]]) { near(M.limit(c, e), w, 0.6); near(M.shares(w, c, e).payload, 0, 1e-4); } for (const [dv, r] of [[3, 2.72], [6, 7.39], [9.3, 22.2]]) near(M.shares(dv * 1e3, 3000, 0).ratio, r, 0.005 * r);
  const [a, b, d] = M.STAGES; near(a.inert, 0.075, 5e-4); near(b.inert, 0.091, 5e-4); near(d.inert, 0.131, 5e-4); near(M.alone(b, 0), 9987, 1); near(M.lift(b, 0), 1.09, 0.005); assert.ok(M.lift(a, 0) > 1.5 && M.lift(d, 0) < 0.8); near(a.c, 2877, 0.5); near(M.alone(b, M.carries(b, 9300)), 9300, 1e-6); assert.equal(M.carries(a, 9300), null); says('8.2', '2,877 m/s', '11.0', '1.09', '4.4%', '1.6%');
});
test('8.3 the toy: the books close, limits, and grid', () => {
  for (const n0 of [1, 1.2, 3, 5]) for (const angle of [10, 45, 90]) for (const length of [3, 110]) for (const air of [true, false]) for (const hold of [true, false]) { const e = M.fly({ n0, angle, length, air, hold }).end; near(e.v + e.gravity + e.drag + e.steering, M.TOY.ideal, 0.05, `${n0} ${angle}`); assert.ok(e.v > -1e-6); }
  for (const [n0, loss] of [[1.2, 1875], [1.5, 1500], [2, 1125], [3, 750], [5, 450]]) near(M.fly({ n0, angle: 90, air: false }).end.gravity, loss, 0.01); const h = M.fly({ n0: 1, angle: 90, hold: true }).end; near(h.v, 0, 1e-9); near(h.gravity, M.TOY.ideal, 0.05);
  const drag = (length) => M.fly({ n0: 1.5, angle: 90, length }).end.drag; near(drag(30) / drag(60), 2, 0.1); // about 1/length
  for (const o of [{ n0: 1, angle: 10, length: 3 }, { n0: 5, angle: 10, length: 3 }, { n0: 1.5, angle: 60 }]) { const a = M.fly({ ...o, n: 90 }).end, b = M.fly({ ...o, n: 2000 }).end; near(a.v, b.v, 3); near(a.drag, b.drag, 3); }
  near(M.density(0), 1.225, 1e-9); near(M.density(11019), 0.3639, 1e-3); near(M.density(20063), 0.088, 1e-3);
  const v = [1, 2, 3, 4, 5].map((n0) => M.fly({ n0, angle: 60, length: 3 }).end.v), i = v.indexOf(Math.max(...v)); assert.ok(i > 0 && i < 4, 'for a 3 m rocket the best thrust lies inside'); says('8.3', '4,159 m/s');
});
test('8.3 published budgets and Apollo 11', () => {
  for (const b of M.BUDGETS) { assert.equal(b.orbit + b.gravity + b.drag + b.steering + b.spin, b.total); const g = b.gravity / (b.gravity + b.drag + b.steering); assert.ok(g > 0.72 && g < 0.905); }
  const at = (d, t) => M.ideal(d).reduce((p, z) => (Math.abs(z[0] - t) < Math.abs(p[0] - t) ? z : p))[1]; near(at(false, 161.6), 3607, 1); near(at(false, 699.3), 9104, 1); near(at(false, 699.3) - (7791.2 - 408), 1721, 1); near(M.firstStage(999, 10) - M.firstStage(999), 13, 0.6); says('8.3', '1,721', '96 m/s');
  near(at(false, 135.2), M.firstStage(135.2), 1e-6); for (const [, t] of M.APOLLO.flown.slice(0, 2)) near(at(false, t), M.firstStage(t), 1.5); // no rounding to a neighbouring moment
  const b = fake(); V.budgetViz(b.v); b.put('show', 'apollo'); b.put('stop at', 0); assert.match(plain(b.draw()), /2731 m\/s bought 1571 gained. Lost so far: 1160 m\/s 67%/);
  near(at(false, 548.2) - at(false, 166.2), 4623, 1.5); assert.ok((at(false, 161.6) - 2356.1) / 1721 > 0.7); assert.ok(at(true, 699.3) > at(false, 699.3) + 2000); assert.equal(M.APOLLO.flown.length, 5);
});
test('8.9 his tables and his rule', () => {
  assert.equal(M.TABLE_1903.length, 21); for (const [x, V_, u] of M.TABLE_1903) { near(V_ / M.speed(x), 1, x === 1 || x === 5 ? 0.0112 : 0.005, `row ${x}`); near(u, M.useful(x), 0.0066, `energy ${x}`); }
  near(M.PEAK, 3.92, 0.005); near(M.useful(M.PEAK), 0.648, 5e-4); near(M.needs(7880, 4165), 5.63, 0.005); near(M.needs(11100, 4165) + 1, 14.4, 0.05); const q = M.flight1903(11100, 10); near(q.up, 9990, 1e-6); near(q.t, 113, 0.5); near(q.h, 565e3, 600); says('8.9', '5.63', '9,990', '565 km');
  for (const x of [0.1, 4, 193]) { const N = 40000; let s = 0; for (let i = 0; i < N; i++) s += M.kept(x, ((i + 0.5) / N) * x) / N; near(1 - s, M.useful(x), 2e-3); }
  // green minus pink, as drawn, is the rocket's share; pink begins between the ratios 6 and 7
  for (const [x] of M.TABLE_1903) { let green = 0, pink = 0; const N = 40000; for (let i = 0; i < N; i++) { const q = 1 - M.kept(x, ((i + 0.5) / N) * x); if (q > 0) green += q / N; else pink -= q / N; } near(green - pink, M.useful(x), 2e-3); assert.equal(pink > 0, x >= 7); const p = fake(); V.paperViz(p.v); p.put('show', 'energy'); p.put('row: explosives / rocket', M.TABLE_1903.findIndex((r) => r[0] === x)); p.draw(); assert.equal(p.rows().some((r) => r[0] === 'pink'), x >= 7); }
});

/** A page without a browser: runs a view, checks marks and text. */
function fake() {
  const controls = {}, stages = []; let draw, out, rows = [];
  const stage = (o) => { const s = { title: o.title, el: { style: {} }, width: 300, height: 220, X: (x) => x, Y: (y) => y, bounds: undefined, x: o.x, y: o.y, setView(x, y) { s.x = x; s.y = y; }, setScale(q) { if (q.x) s.x = q.x; if (q.y) s.y = q.y; }, setTicks() {}, setLabels() {}, setTitle() {} }; const fin = (k, a) => a.forEach((z) => typeof z === 'number' && assert.ok(Number.isFinite(z), `${o.title} ${k}`));
    const me = new Proxy(s, { get: (q, k) => (k in q ? q[k] : (...a) => { if (['path', 'poly'].includes(k)) a[0].forEach((p) => p && fin(k, p)); else if (k === 'text') { fin(k, a.slice(1)); assert.ok(!/undefined|NaN|null/.test(a[0]), a[0]); } else fin(k, a); if (k === 'dot' && s.el.style.display !== 'none') { const [x0, x1] = [Math.min(...s.x), Math.max(...s.x)], [y0, y1] = [Math.min(...s.y), Math.max(...s.y)]; assert.ok(a[0] >= x0 - 1e-9 && a[0] <= x1 + 1e-9 && a[1] >= y0 - 1e-9 && a[1] <= y1 + 1e-9, `dot off the chart in ${o.title}: ${a[0]}, ${a[1]} in ${s.x} ${s.y}`); } return me; }) }); stages.push(s); return me; };
  const add = (label, c) => (controls[label] = { el: {}, ...c });
  const v = { stage, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { out = f; }, slider: (l, lo, hi, value, o = {}) => { const c = add(l, { value, lo, hi, o, set(x) { c.value = x; } }); return c; }, toggle: (l, value) => add(l, { value, opts: [false, true] }), select: (l, opts, value) => add(l, { value, opts: opts.map((q) => q.value ?? q) }), button: (l, fn) => add(l, { fn }) };
  return { v, controls, put(l, x) { assert.ok(controls[l], l); controls[l].value = x; }, draw() { draw(0); const s = out(); assert.ok(s.length > 20 && s.length < 335, `${s.length}: ${s}`); assert.ok(!/undefined|NaN|null|Infinity|−0(?![.\d])/.test(s), s); assert.ok(rows.every((r) => r[1] && !/undefined|NaN/.test(r[1]))); return s; }, rows: () => rows };
}
const plain = (s) => s.replace(/[*,]/g, '');
test('views: every option at ends and middle: finite marks, points inside, short clean text', () => {
  let longest = 0, slow = 0; for (const viz of [V.equationViz, V.tyrannyViz, V.budgetViz, V.paperViz]) { const f = fake(); viz(f.v); const all = Object.entries(f.controls); f.draw();
    for (const m of f.controls.show.opts) { f.put('show', m); f.draw(); const live = all.filter(([l, c]) => l !== 'show' && !c.fn && !c.el.hidden); const rnd = (() => { let s = 7; return (n) => (s = (s * 48271) % 2147483647) % n; })();
      for (let k = 0; k < 260; k++) { for (const [l, c] of live) { const a = c.opts ?? [c.lo, c.hi, c.lo + c.o.step * rnd(Math.round((c.hi - c.lo) / c.o.step) + 1)]; f.put(l, a[rnd(a.length)]); } const t = performance.now(), s = f.draw(); slow = Math.max(slow, performance.now() - t); longest = Math.max(longest, s.length); } } }
  console.log('longest readout', longest, 'slowest draw ms', slow.toFixed(0));
});
test('views: verdicts agree with the numbers beside them', () => {
  const f = fake(); V.tyrannyViz(f.v); for (const c of [2500, 3400, 4400, 4500]) for (const e of [2, 5, 8, 15]) for (const d of [0.1, 6.9, 9.3, 14]) { f.put('exhaust speed (m/s)', c); f.put('structure / (structure + propellant), in %', e); f.put('speed to be gained (km/s)', d); assert.equal(/No such rocket/.test(f.draw()), d * 1e3 > M.limit(c, e / 100)); }
  f.put('show', 'real'); for (const [s, enough, up] of [['one', false, true], ['two', true, true], ['three', false, false]]) { f.put('stage', s); const t = f.draw(); assert.equal(/, enough\./.test(t), enough, t); assert.equal(!/does not lift off/.test(t), up, t); }
  const g = fake(); V.budgetViz(g.v); for (const n of [1, 1.35, 5]) for (const a of [10, 60, 90]) { g.put('thrust / weight at the start', n); g.put('climb angle (degrees; 90 = straight up)', a); const q = plain(g.draw()).match(/worth (\d+) m\/s. Lost: gravity (\d+) drag (\d+) steering (\d+). Speed at the end: (\d+)/).slice(1).map(Number); assert.equal(q[0], q[1] + q[2] + q[3] + q[4]); }
  g.put('show', 'six'); for (let i = 0; i < 6; i++) { g.put('launcher', i); assert.match(g.draw(), /the total of the table/); g.put('count steering', false); assert.match(g.draw(), /but the table has/); g.put('count steering', true); }
  const p = fake(); V.paperViz(p.v); p.put('show', 'gravity'); p.put('row: explosives / rocket', 10); const s = plain(p.draw()); assert.match(s, /9990 m\/s after 113 s at 565 km/); assert.match(s, /10.0% straight up 1.00% level/);
});
