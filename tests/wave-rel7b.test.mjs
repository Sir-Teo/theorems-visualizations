import test from 'node:test'; import assert from 'node:assert/strict';
import * as G from '../content/rel/ch07b.model.shared.js'; import * as V from '../content/rel/ch07b.viz.js'; import * as M from '../assets/js/viz/math.js'; import chapter from '../content/rel/ch07-b.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

test('surfaces: walks stay on the surface, keep unit speed, and agree with the coordinate equation', () => {
  const F = { sphere: (p) => dot(p, p) - 1, ring: ([x, y, z]) => (Math.hypot(x, y) - 2) ** 2 + z * z - 1, hill: ([x, y, z]) => z - G.hillHeight(x, y), saddle: ([x, y, z]) => z - (x * x - y * y) / 2 };
  for (const n of ['sphere', 'ring', 'hill']) for (const k of [0, 0.7]) { const r = V.walkSurface(n, 35, 9, k); for (const [x, v, w] of r) { near(F[n](x), 0, 1e-6, n); near(dot(v, v), 1, 1e-6); near(dot(w, w), 1, 1e-6); } if (!k) near(G.drift(n, r.at(-1)), 0, 1e-6); }
  for (const s of [0.5, 1, 2]) near(G.drift('ring', V.walkSurface('ring', 20, s, 0.5).at(-1)), (0.5 * s) / G.RAD, 1e-4, 'turning = curvature x length');
  // the ring's own equations: th'' = −W sin th φ'², φ'' = 2 sin th/W th' φ'
  let y = [0, 0, Math.sin(35 * G.RAD), Math.cos(35 * G.RAD) / 3]; const f = ([t, p, a, b]) => { const W = 2 + Math.cos(t); return [a, b, -W * Math.sin(t) * b * b, (2 * Math.sin(t) * a * b) / W]; }, n = 4000, h = 9 / n;
  for (let i = 0; i < n; i++) { const g = (k, c) => y.map((x, j) => x + c * k[j]), a = f(y), b = f(g(a, h / 2)), c = f(g(b, h / 2)), d = f(g(c, h)); y = y.map((x, j) => x + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); }
  G.ringPoint(y[0], y[1]).forEach((x, i) => near(x, V.walkSurface('ring', 35, 9, 0).at(-1)[0][i], 1e-5));
});
test('Schwarzschild orbit: checked end point, conserved quantities, step size, and a push that the length cannot see', () => {
  const o = G.orbit(4, 0.1, 0, 400), e = o.rows.at(-1); near(e[0], 462.43695, 1e-5); near(e[1], 12.0043938, 1e-6); near(e[2], 11.2458498, 1e-6); near(G.energy(e), 0.9633275663, 1e-9);
  for (const L of [3.55, 3.6, 3.7, 4.2]) { const a = G.orbit(L, 0.05), b = G.orbit(L, 0.025), p = G.xy(a.rows.at(-1)), q = G.xy(b.rows.at(-1)); near(Math.hypot(p[0] - q[0], p[1] - q[1]), 0, 1e-6, `reference ${L}`); assert.equal(a.ended, null); }
  const p = G.orbit(3.7, 0.1, 0.001).rows; assert.ok(G.orbit(3.6, 0.1, 0.001).ended === 'in'); for (const y of p) near(G.square(y), 1, 1e-8); near(G.energy(p.at(-1)), G.energy(p[0]), 1e-8); assert.ok(Math.max(...p.map((y) => Math.abs(G.angular(y) - 3.7))) > 0.02); says('7.6', '1.48 km', '800M');
});
test('other parameters: what is left over lies along the tangent and equals the known rate', () => {
  for (const [b, v] of [[6, 1], [12, 1], [8, 0.6], [5.5, 1]]) { const z = G.ray(b, v).rows, lam = z.map((_, i) => i * G.RAY.step), t = z.map((y) => y[0]); for (const s of [lam, lam.map((x) => 2 * x + 5)]) for (const q of G.residual(z, s)) { near(q.along, 0, 1e-5); near(q.across, 0, 1e-5); }
    for (const q of G.residual(z, t)) { const y = z[q.i]; near(q.across, 0, 1e-5); near(q.along, ((2 / (y[1] ** 2 * (1 - 2 / y[1]))) * y[4]) / y[3], 1e-5); } for (const y of z) near(G.square(y), 1 - v * v, 1e-9); }
  assert.equal(G.ray(4, 1).ended, 'in'); assert.equal(G.ray(6, 1).ended, 'out');
  // light is captured below b = 3√3 M, where b = L/E
  let lo = 4, hi = 6; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (G.ray(m, 1).ended === 'in') lo = m; else hi = m; } const y = G.ray(lo, 1).rows[0]; near(Math.abs(G.angular(y)) / G.energy(y), Math.sqrt(27), 0.01);
});
test('three clocks: order, checked values, published ratios', () => {
  const c = G.threeClocks(10); near(c.dt, 198.6918, 1e-4); near(c.hover, 177.7153, 1e-4); near(c.orbit, 166.2375, 1e-4); near(c.thrown, 184.2823, 1e-4); near(c.top, 21.393, 1e-3);
  for (const [r, x] of [[4, 1.12061], [200, 1.00162]]) near(G.threeClocks(r).thrown / G.threeClocks(r).hover, x, 2e-5); near(G.threeClocks(8).thrown / G.threeClocks(8).hover, 1.04797, 5e-6); for (let r = 7; r <= 40; r += 0.5) { const z = G.threeClocks(r); assert.ok(z.thrown > z.hover && z.hover > z.orbit); } says('7.7', '1.04797', '1.04849', '569°');
  const T = G.TAU * Math.sqrt(6.371e6 ** 3 / 3.98600435507e14); near(T, 5061, 0.5); near((T * 3.98600435507e14) / (2 * 6.371e6 * G.C ** 2), 1.76e-6, 5e-9);
});
test('bent orbits: gains start at half a turn out of the plane and at 569° within it', () => {
  const g = (k, d, e = 0.01) => G.bentOrbit(k, d, e, 400) - G.bentOrbit(k, d, 0, 400); near(G.bentOrbit('out', 200, 0), G.orbitTau(200), 1e-9);
  for (const [k, at] of [['out', 180], ['in', G.inPlaneAngle(10)]]) { let lo = 90, hi = 720; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (g(k, m) < 0) lo = m; else hi = m; } near(lo, at, 0.3, k); } near(G.inPlaneAngle(10), 569.21, 0.01);
  assert.ok(g('out', 135) < 0 && g('out', 270) > 0 && g('in', 270) < 0); for (let d = 90; d <= 720; d += 5) for (const k of ['out', 'in']) for (const e of [-0.3, 0.3]) assert.ok(G.bentOrbit(k, d, e, 100) !== null);
  for (const [k, d] of [['in', 300], ['out', 500]]) near(g(k, d, 0.3), G.bentOrbit(k, d, 0.3, 1600) - G.bentOrbit(k, d, 0, 1600), 2e-4, 'resolution');
});
test('closed universe: straight paths and wiggles', () => { near(G.woundTime(5, 3, 0, 0), 5, 1e-12); near(G.woundTime(5, 3, 1, 0), 4, 1e-12); for (const n of [0, 1]) for (const w of [0.05, 0.2]) assert.ok(G.woundTime(5, 3, n, w) < G.woundTime(5, 3, n, 0)); });
test('normal coordinates: the third of the curvature, on the ring and in spacetime', () => {
  for (const [th, want] of [[0, [-0.10856, -0.11047, -0.110951, -0.111071]], [Math.PI, [0.324544, 0.331117, 0.332778, 0.333194]]]) [0.4, 0.2, 0.1, 0.05].forEach((s, i) => near((G.across(th, s).normal + G.across(th, -s).normal) / 2 / s ** 2, want[i], 1e-6));
  for (const deg of [20, 90, 140]) { const a = G.across(deg * G.RAD, 0.01), b = G.across(deg * G.RAD, 0.005); near(a.angles / b.angles, 2, 0.02); near(a.normal / b.normal, deg === 90 ? 8 : 4, 0.05); }
  const n = [0.6, 0.5, 0.4, -0.3], P = G.predictedMetric(n), gap = (q, two) => G.largest(G.measuredMetric(10, n, q, two).map((r, i) => r.map((x, j) => x - P[i][j] / 1000))); [[2, 4.05e-5, 4.3e-6], [1, 2.1e-5, 1.08e-6], [0.5, 1.07e-5, 2.75e-7], [0.25, 5.4e-6, 7.3e-8]].forEach(([q, a, b]) => { near(gap(q, false), a, 0.01 * a); near(gap(q, true), b, 0.08 * b); }); near(G.largest(P) / 1000, 3.2333e-4, 1e-7);
  near(G.stretch(G.EARTH.mean) / G.C ** 2, 3.43e-23, 1e-25); says('7.10', '3.43');
});
test('tides: pattern, curvature of an orbiting observer, real sizes, published gradients', () => {
  near(G.stretch(G.EARTH.mean) / G.EOTVOS, 3082.8, 0.05); near(G.stretch(G.EARTH.equator + 255e3) / G.EOTVOS, 2731.6, 0.05); near((G.ROSI.upper[0] - G.ROSI.lower[0]) / G.ROSI.apart[0], G.ROSI.change[0], 0.01); near(-G.stretch(G.EARTH.mean) / 2, (-4 / 3) * Math.PI * 6.6743e-11 * 5513.4, 1e-9);
  for (const r of [6, 8, 10, 20]) { const v = Math.sqrt(1 / (r - 2)), g = 1 / Math.sqrt(1 - v * v), u = [g, 0, 0, g * v], E = [0, 1, 2, 3].map((a) => [0, 1, 2, 3].map((b) => { let s = 0; for (let c = 0; c < 4; c++) for (let d = 0; d < 4; d++) s += G.RIEMANN[a][c][b][d] * u[c] * u[d]; return (a ? -s : s) / r ** 3; })), h = G.holeTides(r, true); near(-E[1][1], h[0], 1e-12); near(-E[2][2], h[2], 1e-12); near(-(E[0][0] + E[3][3]), h[1], 1e-12, 'along the orbit'); near(h[0] + h[1] + h[2], 0, 1e-15); }
  assert.deepEqual(G.holeTides(6, true).map((x) => Math.round(x * 216)), [3, -1, -2]); for (const x of [0, 0.5]) assert.deepEqual(G.ballTides(x), [-1, -1, -1]); near(G.gapGrowth(1e-6, 1), 5e-7, 1e-12); near(G.gapGrowth(4, 1), Math.cosh(2) - 1, 1e-12); near(G.gapGrowth(-4, 1), Math.cos(2) - 1, 1e-12);
  // two exact radial falls a little apart separate as +2M/r³ says
  const fall = (r0, tau) => { let y = [0, r0, 0, 1 / Math.sqrt(1 - 2 / r0), 0, 0]; const h = tau / 200; for (let i = 0; i < 200; i++) { const F = G.planeRHS, a = F(y), s = (k, c) => y.map((x, j) => x + c * k[j]), b = F(s(a, h / 2)), c = F(s(b, h / 2)), d = F(s(c, h)); y = y.map((x, j) => x + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); } return y[1]; };
  const d = 1e-3, T = 1, gap = (fall(10 + d, T) - fall(10 - d, T)) / (2 * d) - 1; near(gap, 0.5 * 0.002, 2e-5); says('7.11', '13 990', '516 kg', '$+3,-1,-2$');
  for (const n of ['sphere', 'cylinder', 'saddle']) { const z = G.neighbours(n, 0.05, 1).rows.at(-1); near(z[1] / z[2], 1, 1e-3); } near(G.neighbours('sphere', 0.1, 1).rows.at(-1)[1], 0.0540302, 1e-7);
});

test('distance from the geodesic is taken at equal proper time, whatever the step', () => {
  for (const L of [3.55, 3.6, 4.2]) { const ref = G.orbit(L, 0.05), far = (h) => Math.max(...G.strayed(G.orbit(L, h), ref)), top = far(4); for (const h of [0.12, 0.58, 1, 3]) { const o = G.orbit(L, h), end = (o.rows.length - 1) * h; assert.ok(end <= G.ORBIT.time + 1e-9 && end > G.ORBIT.time - h, `end ${end}`); assert.ok(far(h) < top, `L ${L}, step ${h}: ${far(h)} against ${top}`); }
    // the same against a reference whose steps fall exactly on the same times
    for (const h of [0.12, 0.58, 3]) { const o = G.orbit(L, h), fine = G.orbit(L, h / Math.ceil(h / 0.05)), k = Math.ceil(h / 0.05), i = o.rows.length - 1, p = G.xy(o.rows[i]), q = G.xy(fine.rows[i * k]); near(G.strayed(o, ref)[i], Math.hypot(p[0] - q[0], p[1] - q[1]), 2e-8, `L ${L}, step ${h}`); } }
  for (const [a, fate] of [[1, null], [4, null], [5, 'in'], [20, 'in']]) for (const h of [0.1, 1, 4]) assert.equal(G.orbit(3.6, h, a / 1e4).ended, fate, `push ${a}, step ${h}`); says('7.6', 'a push of 0.0005 or more');
});

/** Run a view without a browser: numbers must be finite, dots must lie on the panel, legend colours must be drawn, readouts must be short. */
function run(viz) {
  const ctl = {}, used = new Set(), bad = (a) => JSON.stringify(a, (q, z) => (typeof z === 'number' && !Number.isFinite(z) ? 'BAD' : z)); let draw, read, rows = [];
  const stage = (o) => { const t = { el: { style: {} }, view: [o.x, o.y] }; return new Proxy(t, { get: (_, k) => { if (k in t) return t[k]; if (k === 'project') return () => [0, 0, 0]; if (k === 'setView') return (x, y) => { assert.ok([...x, ...y].every(Number.isFinite) && x[1] > x[0] && y[1] > y[0], `${o.title} ${x} ${y}`); t.view = [x, y]; }; return (...a) => { if (t.el.style.display === 'none') return; const s = bad(a); assert.ok(!/BAD|NaN|undefined|Infinity/.test(s), `${o.title} ${String(k)} ${s.slice(0, 200)}`); const st = a.findLast((z) => z && !Array.isArray(z) && typeof z === 'object') ?? {}; [st.color, st.fill].forEach((c) => typeof c === 'string' && used.add(c)); if ((k === 'dot' || k === 'text') && o.x) { const [x, y] = k === 'dot' ? a : a.slice(1), [[x0, x1], [y0, y1]] = t.view; assert.ok(x >= x0 && x <= x1 && y >= y0 && y <= y1, `${o.title}: ${String(k)} off the chart ${x} ${y} in ${t.view}`); } }; } }); };
  const add = (label, c) => { ctl[label] = c; c.el = {}; c.set = (x) => { c.value = x; }; return c; };
  const v = { M, stage, stage3d: stage, slider: (l, a, b, x, o = {}) => add(l, { value: o.log ? x : x, range: [a, b], o }), toggle: (l, x) => add(l, { value: x }), select: (l, opts, x, o = {}) => add(l, { value: x, opts: opts.map((q) => q.value ?? q), o }), render: (f) => { draw = f; }, readout: (f) => { read = f; }, legend: (r) => { rows = r; } };
  viz(v); return { ctl, go: () => { used.clear(); draw(); const s = read(); assert.ok(s.length > 20 && !/NaN|undefined|Infinity|−−|\+0\.0+\b|falls from/.test(s), s); for (const [c] of rows) assert.ok(used.has(c), `legend ${c} has nothing drawn: ${s}`); assert.ok(s.replace(/\*\*/g, '').length <= 300, `${s.length}: ${s}`); return s; } };
}
test('every view runs at the ends and in the middle of its controls', () => {
  for (const viz of [V.geodesicViz, V.properTimeViz, V.normalViz, V.deviationViz]) {
    const { ctl, go } = run(viz), start = Object.fromEntries(Object.entries(ctl).map(([k, c]) => [k, c.value])), sel = Object.entries(ctl).filter(([k, c]) => c.opts && k !== 'show');
    for (const m of ctl.show.opts) { ctl.show.value = m; const combos = sel.reduce((a, [k, c]) => a.flatMap((p) => c.opts.map((x) => ({ ...p, [k]: x }))), [{}]), seen = new Set();
      for (const p of combos) { Object.entries(start).forEach(([k, x]) => k !== 'show' && (ctl[k].value = x)); Object.entries(p).forEach(([k, x]) => { ctl[k].value = x; }); const live = () => Object.entries(ctl).filter(([, c]) => !c.el.hidden && c.range); go(); const key = Object.keys(p).filter((k) => !ctl[k].el.hidden).map((k) => p[k]).join(); if (seen.has(key)) continue; seen.add(key);
        for (const [k, c] of live()) { for (const x of [...c.range, (c.range[0] + c.range[1]) / 2]) { c.value = x; go(); } c.value = start[k]; } for (const e of [0, 1]) { const L = live(); L.forEach(([, c]) => { c.value = c.range[e]; }); go(); L.forEach(([k, c]) => { c.value = start[k]; }); } } }
  }
});
test('readouts at awkward settings', () => {
  let { ctl, go } = run(V.properTimeViz); ctl.show.value = 'wound'; ctl['way round the universe (light-seconds)'].value = 5; ctl['turns round it'].value = '1'; assert.match(go(), /just the speed of light/); ctl.show.value = 'bend'; ctl['length of orbit (°)'].value = 180; assert.match(go(), /half a turn/); ctl['size of the bend'].value = 0; assert.match(go(), /No bend/);
  ({ ctl, go } = run(V.deviationViz)); ctl.show.value = 'field'; ctl['distance from the centre (radii of the planet)'].value = 1; assert.match(go(), /jumps/); ctl['distance from the centre (radii of the planet)'].value = 0.95; assert.match(go(), /squeezed/);
  ({ ctl, go } = run(V.normalViz)); ctl['place on the ring: outer side 0°, inner side 180°'].value = 90; assert.match(go(), /K = 0/); ctl.show.value = 'space'; ctl['average with the opposite point'].value = false; assert.match(go(), /0\.51/); ctl['average with the opposite point'].value = true; assert.match(go(), /0\.25/);
  ({ ctl, go } = run(V.geodesicViz)); ctl.show.value = 'orbit'; ctl['sideways engine push (1/M)'].value = 0.002; assert.match(go(), /not a geodesic/);
  ctl['sideways engine push (1/M)'].value = 0; const step = ctl['step of the calculation (M)'], L = ctl['angular momentum L (M per unit mass)']; let calm = 0; for (const l of [3.55, 3.6, 3.85, 4.2]) for (let e = -1; e < 0.91; e += 0.1) { L.value = l; step.value = 10 ** e; if (/Both errors are small/.test(go())) { calm++; const z = G.strayed(G.orbit(l, step.value), G.orbit(l, 0.05)); assert.ok(z.at(-1) < 0.1, `${l} ${step.value} ${z.at(-1)}`); } } assert.ok(calm > 40);
  for (const a of [0.0001, 0.0005, 0.002]) for (const l of [3.55, 3.8, 4.2]) { ctl['sideways engine push (1/M)'].value = a; L.value = l; step.value = 0.1; assert.match(go(), /L (fell|rose) by [1-9.0]*[1-9]/); }
});
test('numbers printed side by side stay apart after rounding', () => {
  let { ctl, go } = run(V.geodesicViz); ctl.show.value = 'marks'; ctl.parameter.value = 'time'; for (let w = 50; w <= 99; w += 7) for (let b = 3; b <= 12; b += 0.5) { ctl['speed at launch (1 = light)'].value = w / 100; ctl['aim beside the mass by (M)'].value = b; const m = go().match(/changes from ([\d.]+(?: × 10\S+)?) to ([\d.]+(?: × 10\S+)?)/); assert.ok(m && m[1] !== m[2] && Number(m[2].split(' ')[0]) > 0, `${w} ${b} ${m}`); }
  ({ ctl, go } = run(V.properTimeViz)); ctl.show.value = 'wound'; for (const [len, k, pc] of [[1, '1', 5], [4.9, '1', 35], [4.9, '1', 5], [1.2, '3', -5], [6, '0', 100]]) { ctl['way round the universe (light-seconds)'].value = len; ctl['turns round it'].value = k; ctl['wiggle (% of the most a clock can do)'].value = pc; const m = go().match(/yours reads \*\*([\d.]+)(?: × 10\S+)? s less/); assert.ok(m && Number(m[1]) > 0, `${len} ${k} ${pc}`); }
  ({ ctl, go } = run(V.normalViz)); ctl.show.value = 'space'; for (const w of ['time', 'side']) { ctl.go.value = w; for (const two of [true, false]) { ctl['average with the opposite point'].value = two; go(); assert.ok(ctl['average with the opposite point'].el.hidden); } const one = G.measureBoth(10, w === 'time' ? [1, 0, 0, 0] : [0, 0, 1, 0], 1); near(G.largest(one.one.map((r, i) => r.map((x, j) => x - one.both[i][j]))), 0, 1e-9); }
});
