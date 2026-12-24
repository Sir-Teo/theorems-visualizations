import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/fluid/ch07b.model.shared.js';
import * as V from '../content/fluid/ch07b.viz.js';
import part from '../content/fluid/ch07-b.js';

const DEG = Math.PI / 180, near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} ≠ ${b}`), rel = (a, b, e) => near(a / b, 1, e, `${a} / ${b}:`);

test('7.5: three links: published and independently computed shifts, controls that kill them', () => {
  for (const [a, x] of [[10, 0.0066], [20, 0.0254], [30, 0.0536], [40, 0.087], [45, 0.104], [60, 0.147], [90, 0.127], [110, 0], [120, -0.085], [130, -0.167]]) { const n = M.netOf(M.swim(M.square(a * DEG))); near(n.along, x, 6e-4, a); near(n.across, 0, 1e-12); near(n.turn, 0, 1e-12); }
  const at = (a) => M.netOf(M.swim(M.square(a * DEG))).along; near(at(72.5), 0.161, 5e-4); assert.ok(at(72.5) > at(70) && at(72.5) > at(75)); near(at(40), M.netOf(M.swim(M.square(40 * DEG), 2, 240)).along, 1e-7);
  near(M.smallStroke(), 0.0546875, 1e-12); near(M.netOf(M.swim(M.square(0.02))).along / (4 * 0.02 ** 2), 0.05468, 1e-5);
  const back = M.netOf(M.swim(M.thereBack(1.2), 1.7)); for (const x of Object.values(back)) near(x, 0, 1e-9);
  near(M.netOf(M.swim([...M.square(40 * DEG)].reverse())).along, -0.08695, 1e-4); near(at(40), M.netOf(M.swim(M.square(40 * DEG), 2, 20)).along, 1e-5);
  const own = M.netOf(M.swim([[1, 1], [-1, 0.3], [-0.4, -1], [0.9, -0.2], [1, 1]], 1)); near(own.along, 0, 1e-9); near(own.across, 0, 1e-9); assert.ok(Math.abs(own.turn) > 1e-3); // equal drag: the centre stays, a turn is possible
});
test('7.5: no net force and torque at any instant', () => {
  const xi = 1.8, p = 0.9, q = -0.5, dp = 0.7, dq = -1.1, [vx, vy, w] = M.threeLink(p, q, dp, dq, xi); let F = [0, 0, 0]; const n = 400, add = (P, U, t, dl) => { const u = [vx - w * P[1] + U[0], vy + w * P[0] + U[1]], a = u[0] * t[0] + u[1] * t[1], f = [xi * u[0] + (1 - xi) * a * t[0], xi * u[1] + (1 - xi) * a * t[1]]; F[0] += f[0] * dl; F[1] += f[1] * dl; F[2] += (P[0] * f[1] - P[1] * f[0]) * dl; };
  for (let i = 0; i < n; i++) { const s = (i + 0.5) / n; add([2 * s - 1, 0], [0, 0], [1, 0], 2 / n); add([1 + s * Math.cos(p), s * Math.sin(p)], [-s * Math.sin(p) * dp, s * Math.cos(p) * dp], [Math.cos(p), Math.sin(p)], 1 / n); add([-1 - s * Math.cos(q), s * Math.sin(q)], [s * Math.sin(q) * dq, s * Math.cos(q) * dq], [-Math.cos(q), Math.sin(q)], 1 / n); } F.forEach((x) => near(x, 0, 1e-5));
});
test('7.5: one hinge: closed form, any timing, and the toy fluid', () => {
  const b0 = 20 * DEG, b1 = 82.5 * DEG; for (const r of [1 / 16, 1, 4, 16]) { const H = M.hingeCycle(b0, b1, r); near(H.at(-1)[2], 0, 1e-14); near(H[(H.length - 1) / 2][2], M.hingePlace(b1) - M.hingePlace(b0), 1e-5); assert.equal(H.at(-1)[0].toFixed(12), '1.000000000000'); }
  near(M.hingePlace(1.4708) - M.hingePlace(0.3208), 0.52, 0.005); // 0.2 to 2.5 rad in the source
  const toy = (r, n) => M.hingeCycle(b0, b1, r, { toy: true }, n).at(-1)[2]; near(toy(1), 0, 1e-12); assert.ok(toy(4) > 0.01); near(toy(4), -toy(1 / 4), 1e-9); near(toy(4), toy(4, 480), 1e-5); assert.deepEqual(M.TOY, { U0: 0.3, N: 0.2 });
});
test('7.6: exponents, ratios and critical angles', () => {
  for (const [d, re, im, size, speed, psi] of [[20, 13.08, 6.38, 1.64, 381, 624], [28.5, 9.486, 4.434, 2.03, 408, 829], [60, 5.059, 1.952, 5, 688, 3440], [90, 3.7396, 1.119, 16.57, 2189, 36270], [120, 3.094, 0.605, 181, 53200, 9.61e6], [140, 2.827, 0.262, 1.6e5, 3.3e9, 5.5e14]]) { const l = M.exponent(d * DEG), r = M.ratios(l); near(l.re, re, 0.006); near(l.im, im, 0.006); rel(10 ** r.size, size, 0.03); rel(10 ** r.speed, speed, 0.03); rel(10 ** r.psi, psi, 0.03); }
  rel(10 ** -M.ratios(M.exponent(80 * DEG)).strain, 0.00784, 0.003); rel(10 ** -M.ratios(M.exponent(90 * DEG)).strain, 0.00757, 0.003);
  near(M.CRITICAL.across / DEG, 146.3085, 1e-3); near(M.CRITICAL.along / DEG, 159.11, 0.01); near(M.CRITICAL.free / DEG, 79.56, 0.01); assert.ok(M.exponent(146.3 * DEG).im > 0); assert.equal(M.exponent(146.32 * DEG).im, 0);
  for (const kind of ['across', 'along']) for (let d = 10; d < 176; d += 5) { const A = d * DEG, l = M.exponent(A, kind), s = kind === 'across' ? 1 : -1, x = A * (l.re - 1), y = A * l.im, k = Math.sin(A) / A; near(Math.sin(x) * Math.cosh(y) + s * k * x, 0, 1e-9); near(Math.cos(x) * Math.sinh(y) + s * k * y, 0, 1e-9); }
});
test('7.6: the drawn flow solves the biharmonic equation, sticks to the walls, and repeats', () => {
  for (const d of [30, 60, 90, 130, 160]) { const f = M.cornerFlow(d * DEG);
    near(f.modulus(0), 1, 1e-6); assert.ok(f.modulus(0.99 * f.al) < 1e-3); if (!f.L.im) continue;
    for (const c of [0.8, 0.15, 1e-3]) { if (-Math.log10(c) > M.ratios(f.L).psi) continue; const L = f.loop(c); assert.equal(L.length, 122); for (const [lr, t] of L.filter((_, i) => i % 7 === 3)) near(f.at(lr, t)[1], Math.log(c) + f.peak, 2e-3); }
    const [s1, l1] = f.at(-0.3 * f.span, 0.2 * f.al), [s2, l2] = f.at(-1.3 * f.span, 0.2 * f.al); assert.equal(s1, -s2); near((l1 - l2) / Math.LN10, M.ratios(f.L).psi, 1e-9); }
  // the exact separable form: ψ = Re[r^λ (cos((λ−2)α) cos λθ − cos λα cos((λ−2)θ))], both terms biharmonic; no slip needs f(α) = f′(α) = 0
  const cc = ([x, y]) => [Math.cos(x) * Math.cosh(y), -Math.sin(x) * Math.sinh(y)], mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
  for (const d of [40, 90, 140, 165]) { const al = (d * DEG) / 2, { re, im } = M.exponent(2 * al), k = (t, m) => cc([(re - m) * t, im * t]), F = (t) => { const a = mul(k(al, 2), k(t, 0)), b = mul(k(al, 0), k(t, 2)); return [a[0] - b[0], a[1] - b[1]]; }, top = Math.hypot(...F(0)), e = 1e-4; assert.ok(Math.hypot(...F(al)) / top < 1e-12); assert.ok(Math.hypot(...F(al - e)) / top < 1e-5); const f = M.cornerFlow(2 * al); near(f.modulus(0.5 * al), Math.hypot(...F(0.5 * al)) / top, 1e-4); }
});
test('7.7: cylinder and sphere: no slip, imposed stream, force', () => {
  for (const [R, x] of [[10, 9.503], [100, 3.485], [1e3, 2.127], [1e4, 1.531], [1e6, 0.981], [1e9, 0.637]]) { const S = M.cylinderIn(R); near(S.force, x, 6e-4); near(S.g(1), 0, 1e-12); near(S.h(1), 0, 1e-12); near(S.g(R), 1, 1e-9); near(S.h(R), 1, 1e-9); }
  near(M.cylinderIn(100).h(10), 0.77, 0.005); near(M.cylinderIn(1e4).h(10), 0.34, 0.005); near(M.cylinderIn(1e9).h(10), 0.14, 0.005); near(M.cylinderIn(100).g(10), 0.5, 1e-3);
  for (const R of [3.2, 10, 1e4, 1e12]) { const S = M.sphereIn(R), i = 1 / R; rel(S.force / 6 / Math.PI, (1 - i ** 5) / (1 - 2.25 * i + 2.5 * i ** 3 - 2.25 * i ** 5 + i ** 6), 1e-9); near(S.g(R), 1, 1e-9); near(S.h(R), 1, 1e-9); }
  const S = M.sphere(6 * Math.PI); near(1 - S.h(2), 0.40625, 1e-9); near(1 - S.g(10), 0.1495, 1e-9); near(1 - S.h(75), 0.01, 1e-5); const C = M.cylinder(0.3); near((C.g(1e3) + C.h(1e3)) / 2, 0.3 * Math.log(1e3), 1e-9); // the mean in the statement
  for (const B of [M.cylinder(0.3), M.cylinderIn(50)]) for (const r of [1.3, 7]) near(B.h(r), B.g(r) + r * (B.g(r + 1e-5) - B.g(r - 1e-5)) / 2e-5, 1e-6); // volume is conserved
});
test('7.7: Lamb’s flow: force, Oseen’s equation, near and far', () => {
  for (const [Re, x] of [[0.2, 3.479], [0.1, 2.919], [0.01, 1.902], [1e-4, 1.121], [1e-6, 0.794]]) near(M.oseen(Re).force, x, 6e-4);
  near(4 * Math.PI * M.lamb(1), 6.28, 0.01); near(M.besselK(0.5)[0] * Math.exp(-0.5), 0.9244191, 1e-6); near(M.besselK(3)[1] * Math.exp(-3), 0.0401564, 1e-6); near(M.besselK(2)[0], M.besselK(2.0000001)[0], 1e-6);
  let worst = 0; for (let t = 0; t < 7; t += 0.1) worst = Math.max(worst, Math.hypot(...M.oseen(0.2).at(1, t))); near(worst, 0.026, 6e-4); for (const t of [0, 1, 2, 3]) assert.ok(Math.hypot(...M.oseen(1e-4).at(1, t)) < 2e-5);
  const O = M.oseen(0.1), u = (x, y) => O.at(Math.hypot(x, y), Math.atan2(y, x)), e = 0.05; for (const [x, y] of [[9, 4], [-12, 7], [40, 3]]) near((u(x + e, y)[0] - u(x - e, y)[0] + u(x, y + e)[1] - u(x, y - e)[1]) / (2 * e), 0, 2e-5);
  const w = (x, y) => (u(x + e, y)[1] - u(x - e, y)[1] - u(x, y + e)[0] + u(x, y - e)[0]) / (2 * e), H = 0.5; for (const [x, y] of [[9, 4], [20, 6]]) { const lap = (w(x + H, y) + w(x - H, y) + w(x, y + H) + w(x, y - H) - 4 * w(x, y)) / H ** 2, adv = (2 * O.k * (w(x + H, y) - w(x - H, y))) / (2 * H); near(lap, adv, 0.03 * Math.abs(lap) + 2e-5); } // ν∇²ω = U ∂ω/∂x
});

/** A page without a browser: runs a view, checks marks and text. */
function fake() {
  const controls = {}, order = [], stages = [], handles = []; let draw, out, rows = [];
  const stage = (o) => {
    const s = { title: o.title, el: { style: {} }, width: 300, height: 220, x: o.x, y: o.y, X: (x) => 30 * x, Y: (y) => -30 * y, get bounds() { return { x: s.x, y: s.y }; }, setView(x, y) { [...x, ...y].forEach((z) => assert.ok(Number.isFinite(z), `${o.title} view`)); assert.ok(x[1] > x[0] && y[1] > y[0]); s.x = x; s.y = y; }, setTicks() {}, setLabels() {}, handle(x, y, st) { const h = { x, y, visible: true, set(a, b) { h.x = a; h.y = b; }, st }; handles.push(h); return h; }, raster(f) { for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const c = f(s.x[0] + ((i + 0.5) / 12) * (s.x[1] - s.x[0]), s.y[0] + ((j + 0.5) / 12) * (s.y[1] - s.y[0])); if (c) c.forEach((z) => assert.ok(Number.isFinite(z), o.title)); } }, heat(f) { s.raster((x, y) => { const z = f(x, y); return Number.isNaN(z) ? null : [z]; }); } };
    const fin = (k, a) => a.forEach((z) => typeof z === 'number' && assert.ok(Number.isFinite(z), `${o.title} ${k}`));
    const me = new Proxy(s, { get: (q, k) => (k in q ? q[k] : (...a) => { if (s.el.style.display === 'none') return me; if (['path', 'poly', 'dots'].includes(k)) a[0].forEach((p) => p && fin(k, p)); else fin(k, a); if (k === 'text' || k === 'corner') assert.ok(!/undefined|NaN|null/.test(a[0])); if (k === 'dot') assert.ok(a[0] >= s.x[0] - 1e-9 && a[0] <= s.x[1] + 1e-9 && a[1] >= s.y[0] - 1e-9 && a[1] <= s.y[1] + 1e-9, `${o.title}: dot ${a[0]}, ${a[1]} outside ${s.x} ${s.y}`); return me; }) }); stages.push(me); return me; };
  const add = (label, c) => (controls[label] = { el: {}, ...c }), run = (f) => { draw = f; };
  const v = { stage, legend: (r) => { rows = r; }, render: run, animate: run, invalidate() {}, readout: (f) => { out = f; }, rgb: () => [10, 20, 30, 1], slider: (l, lo, hi, value, o = {}) => { const c = add(l, { value, lo, hi, o, set(x) { c.value = x; } }); if (o.fmt) [lo, hi, value].forEach((x) => assert.ok(!/NaN|undefined/.test(o.fmt(x)))); return c; }, toggle: (l, value) => add(l, { value, opts: [false, true] }), select: (l, opts, value) => add(l, { value, opts: opts.map((q) => q.value ?? q) }), button: (l, fn) => add(l, { fn }) };
  void order; return { v, controls, handles, put(l, x) { assert.ok(controls[l], l); controls[l].value = x; }, press(l) { controls[l].fn(); }, draw(t = 5.2) { draw(t); const s = out(); assert.ok(s.length > 20 && s.length < 400, `${s.length}: ${s}`); assert.ok(!/undefined|NaN|null|Infinity|−0(?![.\d])/.test(s), s); return s.replace(/\*\*/g, ''); }, rows: () => rows };
}
test('views: every option at ends and middle: finite marks, points inside, clean text', () => {
  let longest = '', slow = 0; for (const viz of [V.scallopViz, V.cornerViz, V.paradoxViz]) { const f = fake(); viz(f.v); const all = Object.entries(f.controls); f.draw(); let s0 = 7; const rnd = (n) => (s0 = (s0 * 48271) % 2147483647) % n;
    for (const m of f.controls.show.opts) { f.put('show', m); for (let k = 0; k < 220; k++) { f.draw(); const live = all.filter(([l, c]) => l !== 'show' && !c.el.hidden); for (const [l, c] of live) { if (c.fn) { if (rnd(4) === 0) c.fn(); continue; } const mid = c.o?.log ? c.lo * (c.hi / c.lo) ** (rnd(1000) / 1000) : c.opts ? 0 : c.lo + (c.o.step ?? 1) * rnd(Math.round((c.hi - c.lo) / (c.o.step ?? 1)) + 1), a = c.opts ?? [c.lo, c.hi, mid, mid]; c.value = a[rnd(a.length)]; } for (const h of f.handles) h.set(5 * (rnd(55) - 27), 5 * (rnd(55) - 27));
      const t = performance.now(), s = f.draw((16 * rnd(1001)) / 1000); slow = Math.max(slow, performance.now() - t); if (s.length > longest.length) longest = s; } } }
  console.log('longest', longest.length, longest, '\nslowest draw ms', slow.toFixed(0));
});
test('views: the captions, step by step', () => {
  const s = fake(); V.scallopViz(s.v); assert.match(s.draw(), /whole cycle: 0\.0000\. The place depends/); s.put('opening time : closing time', -4); assert.match(s.draw(), /0\.0000/); s.put('fluid that resists less when moved fast', true); assert.match(s.draw(), /whole cycle: −0\.0[1-9]/); s.put('opening time : closing time', 0); assert.match(s.draw(), /0\.0000\..*gives no shift/);
  s.put('show', 'two'); assert.match(s.draw(), /0\.0869 to the right.*\n.*swimmer moves/); s.put('stroke', 'back'); assert.match(s.draw(), /: 0\.0000.*\n.*reciprocal/); s.put('stroke', 'own'); assert.match(s.draw(), /not retraced/); s.press('put corner 4 on corner 2'); assert.match(s.draw(), /: 0\.0000.*0\.0000 .*0\.0°.\nThis stroke is reciprocal/); s.press('start from the square'); assert.match(s.draw(), /0\.0869 to the right/); s.put('drag across a link ÷ drag along it', 1); assert.match(s.draw(), /: 0\.0000.*\n.*cannot move/);
  s.put('show', 'size'); assert.match(s.draw(), /\+0\.0869/); s.put('swing of each arm (± °)', 115); assert.match(s.draw(), /−0\.0.*to the left/); s.put('swing of each arm (± °)', 110); assert.match(s.draw(), /almost nothing/);
  const c = fake(); V.cornerViz(c.v); assert.match(c.draw(), /5\.00 times smaller.*687 times lower/); const x0 = c.controls.magnified; c.press('zoom in by one eddy'); near(x0.value, 0.69897, 1e-3); assert.match(c.draw(), /gold dot lies on the outer border of eddy 2/); c.put('angle of the corner (°)', 146); assert.match(c.draw(), /is complex/); c.put('angle of the corner (°)', 147); assert.match(c.draw(), /no eddies/); assert.equal(c.controls['zoom in by one eddy'].el.hidden, true);
  c.put('show', 'angle'); assert.match(c.draw(), /146\.31/); c.put('corner', 'along'); assert.match(c.draw(), /159\.11/); c.put('corner', 'free'); assert.match(c.draw(), /79\.56/); c.put('show', 'real'); assert.match(c.draw(), /number 0\.010\. The second is 600 µm.*\n2 eddies show/); assert.match(c.draw(), /6 are larger than 3 nm|5 are larger than 3 nm/);
  const p = fake(); V.paradoxViz(p.v); p.draw(); p.press('make the outer ring move at U'); assert.match(p.draw(), /1\.000 U/); p.put('look out to (radii)', 12); assert.match(p.draw(), /3\.000 U/); p.put('body', 'sphere'); p.draw(); p.press('make the outer ring move at U'); assert.match(p.draw(), /exactly U/); p.put('look out to (radii)', 2); assert.match(p.draw(), /exactly U/);
  p.put('show', 'tank'); assert.match(p.draw(), /19\.28/); p.put('body', 'cylinder'); assert.match(p.draw(), /3\.485/); p.put('show', 'inertia'); assert.match(p.draw(), /Lamb/); p.put('Reynolds number 2aU/ν', 0.2); assert.match(p.draw(), /beyond about 10(\.0)? radii/); assert.ok(p.rows().some(([, l]) => /2a\/Re/.test(l)));
});
test('text: fields, and numbers quoted in it', () => {
  assert.deepEqual(part.items.map((i) => [i.num, i.kind, i.name]), [['7.5', 'Theorem', 'Scallop theorem'], ['7.6', 'Phenomenon', 'Moffatt corner eddies'], ['7.7', 'Paradox', 'Stokes’ paradox']]);
  for (const i of part.items) { for (const k of ['statement', 'idea', 'caption', 'scope']) { assert.equal((i[k].match(/\$/g) ?? []).length % 2, 0); assert.ok(!/['"]/.test(i[k].replace(/\$[^$]*\$/g, '')), `${i.num} ${k}`); } console.log(i.num, ...['statement', 'idea', 'caption', 'scope'].map((k) => i[k].split(/\s+/).length)); }
});
