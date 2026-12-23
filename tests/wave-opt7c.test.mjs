import test from 'node:test'; import assert from 'node:assert/strict'; import { statSync } from 'node:fs';
import * as H from '../content/opt/ch07c.model.shared.js'; import * as V from '../content/opt/ch07c.viz.js'; import { WEIGHT, MPG10 } from '../content/opt/ch07c.data.shared.js'; import chapter from '../content/opt/ch07-c.js'; import syllabus from '../content/opt/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), rel = (a, b, e, m) => near(a / b, 1, e, m), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...s) => s.forEach((x) => assert.ok(text[n].includes(x), `${n}: ${x}`));

test('plan is kept', () => { const plan = syllabus.chapters.find((c) => c.n === 7).items; assert.deepEqual(chapter.items.map((i) => i.num), ['7.10', '7.11', '7.12', '7.14']); for (const i of chapter.items) { const p = plan.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); for (const r of p.refs) assert.ok(i.refs.some((q) => q.startsWith(r))); if (p.paper) { assert.deepEqual(i.paper, p.paper); assert.deepEqual(i.introduces, p.introduces); } } });

test('7.10 data and least squares', () => {
  assert.equal(WEIGHT.length, 398); assert.equal(MPG10.length, 398); assert.ok(statSync(new URL('../content/opt/ch07c.data.shared.js', import.meta.url)).size < 2e4);
  let a = 0, b = 0, xx = 0, xy = 0, n = 398; WEIGHT.forEach((w, i) => { a += w; b += MPG10[i] / 10; xx += w * w; xy += (w * MPG10[i]) / 10; }); const slope = (n * xy - a * b) / (n * xx - a * a); near(H.BEST[1] / H.wSd, slope, 1e-12); near(H.BEST[0], b / n, 1e-12); says('7.10', '2,970 lb', '846 lb', '60.9'); near(H.wBar, 2970, 0.5); near(H.wSd, 846, 0.5); near(H.VAR, 60.9, 0.05);
  let s = 0; for (let i = 0; i < n; i++) s += (MPG10[i] / 10 - 20 + 5 * H.Z[i]) ** 2 / 2 / n; near(H.loss(20, -5), s, 1e-10);
});
test('7.10 exact moments equal brute averages, settle, limit', () => {
  // brute force: average over all 398 cars of one step from a small cloud of points
  const g = 0.3, cloud = [[3, -1], [-2, 4], [0.5, 0.5]], m = [0, 1].map((k) => cloud.reduce((s, p) => s + p[k] / 3, 0)), S = [0, 0, 0]; cloud.forEach(([p, q]) => { S[0] += p * p / 3; S[1] += p * q / 3; S[2] += q * q / 3; });
  const T = [0, 0, 0], M = [0, 0]; for (const [p, q] of cloud) for (let i = 0; i < 398; i++) { const e = g * (p + H.BEST[0] + (q + H.BEST[1]) * H.Z[i] - H.Y[i]), a = p - e, b = q - e * H.Z[i], w = 1 / 3 / 398; M[0] += a * w; M[1] += b * w; T[0] += a * a * w; T[1] += a * b * w; T[2] += b * b * w; }
  const [m2, S2] = H.momentStep(m, S, g); [0, 1].forEach((k) => near(m2[k], M[k], 1e-10)); [0, 1, 2].forEach((k) => near(S2[k], T[k], 1e-9));
  for (const s of [0.01, 0.1, 0.5]) { const R = H.sgd('const', s, 10000, 2), z = H.settle(s); rel(R.exact.at(-1)[1], (z[0] + z[2]) / 2, 1e-6); let u = 0; for (let i = 5001; i <= 10000; i++) u += (H.loss(R.p[i], R.q[i]) - H.LEAST) / 5000; if (s > 0.05) rel(u, (z[0] + z[2]) / 2, 0.25); }
  { let m = [0, 1].map((k) => H.FROM[k] - H.BEST[k]), S = [m[0] ** 2, m[0] * m[1], m[1] ** 2]; for (let i = 0; i < 30; i++) [m, S] = H.momentStep(m, S, 0.2); H.sgd('const', 0.2, 30, 1).S.forEach((x, k) => rel(x, S[k], 1e-9)); }
  near(H.LIMIT, 0.634, 5e-4); assert.equal(H.settle(H.LIMIT), null); assert.ok(H.settle(0.63)[0] > 0); assert.ok(H.sgd('const', 0.65, 5000, 1).exact.at(-1)[1] > 1e4); says('7.10', '0.634');
  rel(H.sgd('fall', 0.1, 10000, 1).exact.at(-1)[1] * 10000, (H.NOISE[0] + H.NOISE[2]) / 2, 0.1); // limit tr C / 2n
});
test('7.10 step laws', () => {
  for (const g of [0.1, 1, 1.5]) rel(H.exactError('const', g, 1e4).last.at(-1)[1], (g * H.VAR) / (2 - g), 1e-9);
  for (const a of [0.75, 1, 2, 4]) rel((H.exactError('fall', a, 1e5).last.at(-1)[1] * 1e5) / H.VAR, (a * a) / (2 * a - 1), 0.02);
  const e = H.exactError('fall', 0.2, 1e4).last.at(-1)[1] / (H.VAR / 1e4); near(e, 1067, 1); const avg = (a) => (H.exactError('avg', a, 1e4).avg.at(-1)[1] * 1e4) / H.VAR; near(avg(0.2), 3, 0.3); for (let a = 0.4; a <= 4; a += 0.05) assert.ok(avg(a) < 1.15); assert.ok(avg(0.1) > 50); says('7.10', 'about three times', 'from 0.4 up it is within 15%');
  for (const k of ['const', 'fall', 'avg']) { const R = H.meanRuns(k, 0.5, 1e4, 100, 5), Q = H.exactError(k, 0.5, 1e4); rel(R.last.at(-1), Q.last.at(-1)[1], 0.45); rel(R.avg.at(-1), Q.avg.at(-1)[1], 0.45); }
  let l = 0; for (let j = 1; j < 1e6; j++) l += Math.log1p(-0.2 / j); near(Math.exp(l) * 1000 ** -0.2, 0.0136, 5e-5);
  const r = H.meanRuns('fall', 1, 100, 1, 3); assert.ok(r.first[100] > 9 && r.first[100] < 46.6);
});

test('7.11 exact line steps, stall piece, safe cases', () => {
  for (const [k, par] of [['cross', 0.2], ['cross', 0.7], ['along', 0.5], ['along', 1.5], ['along', 3], ['smooth', 0.8]]) { const A = H.LANDS[k](par); for (const deg of k === 'cross' ? [0, 17, 44, 45] : [0]) for (const d of H.axes(deg)) for (const p of [[3, -1], [6, 6], [-2, 6], [0, 0.3]]) { const t = A.line(p, d), f = (s) => A.f(p[0] + s * d[0], p[1] + s * d[1]); for (const h of [1e-3, 0.1, 1, 5]) assert.ok(f(t) <= f(t + h) + 1e-12 && f(t) <= f(t - h) + 1e-12, `${k} ${deg}`); } let low = Infinity; for (let x = -7; x <= 9; x += 0.05) for (let y = -7; y <= 9; y += 0.05) low = Math.min(low, A.f(x, y)); assert.ok(A.f(...A.best) <= low + 1e-9); }
  const C = H.LANDS.cross(0.2); assert.deepEqual(H.coordinate(C, [3, -1], H.axes(0), 2).at(-1), [-1, -1]); H.coordinate(C, [9, 8], H.axes(0), 4).at(-1).forEach((x) => near(x, 6, 1e-12)); near(C.f(6, 6), 0.2 * 25, 1e-12);
  for (const deg of [0, 10, 30, 44]) { const h = H.stallHalf(0.2, deg), q = (t) => H.axes(deg).every((d) => Math.abs(C.line([t, t], d)) < 1e-9); assert.ok(q(1 + h * 0.999) && q(1 - h * 0.999) && !q(1 + h * 1.001) && !q(1 - h * 1.001), `${deg}`); }
  H.coordinate(C, [-2, 6], H.axes(45), 2).at(-1).forEach((x) => near(x, 1, 1e-12)); for (const c of [0.5, 1.5, 2, 3]) { const A = H.LANDS.along(c), z = H.coordinate(A, [-6, 8], H.axes(0), 40).at(-1); near(A.f(...z), A.f(...A.best), 1e-12); if (c <= 2) near(A.best[1], 0, 1e-12); } near(H.LANDS.along(3).f(1.5, 0.5), 2.5, 1e-12);
  const S = H.LANDS.smooth(0.8), g = H.coordinate(S, [-2, 6], H.axes(0), 12).map((p) => S.f(...p)); for (let i = 2; i < 12; i++) rel(g[i + 1] / g[i], 0.64, 1e-9);
});
test('7.11 Powell', () => {
  const R = H.powellRun(0.01, 0, 60); assert.equal(R.left, null); const c = new Set(R.pts.slice(1).map((q) => q.x.map(Math.sign).join())); assert.equal(c.size, 6); near(H.powell(R.pts[0].x), 1.01017, 1e-5); near(H.powell(R.pts[1].x), 1.00504, 1e-5); near(H.powell(R.pts[60].x), 1, 1e-15); near(H.powellGrad(R.pts[60].x).reduce((s, v) => s + Math.abs(v), 0), 2, 1e-15);
  R.pts.slice(1).forEach((q, i) => { rel(q.e[q.i], 0.01 / 2 ** (i + 3), 1e-12); const f = (t) => H.powell(q.x.map((v, j) => (j === q.i ? v + t : v))); if (i < 12) for (const h of [1e-3, 0.1, 1]) assert.ok(f(0) <= f(h) + 1e-15 && f(0) <= f(-h) + 1e-15); });
  assert.equal(H.powellRun(0.01, 1e-6, 60).left, 15); says('7.11', 'after 15', 'after 45 steps', '3-6t'); for (const t of [1, 2, 10]) near(H.powell([t, t, t]), 3 - 6 * t, 1e-9);
  let x = [-1.01, 1.005, -1.0025], k = 0; while (!(x.every((v) => v > 0) || x.every((v) => v < 0))) { const s = x[(k + 1) % 3] + x[(k + 2) % 3]; if (s) x[k % 3] = Math.sign(s) * (1 + Math.abs(s) / 2); k++; } assert.equal(k, 45);
});

test('7.12 Nelder–Mead: published checks and McKinnon', () => {
  const V1 = H.FIELDS.valley, B = H.FIELDS.bowl, r = H.nelderMead(V1.f, V1.start[0], 100); assert.equal(r.findIndex((q) => q.T[0].f < 1e-8), 86); says('7.12', '86 steps'); const b = H.nelderMead(B.f, B.start[0], 20).at(-1).T[0].p; near(b[0], 0.997986, 1e-6); near(b[1], -1.00128, 1e-5); near(B.f(1, -1), -4, 1e-15);
  for (const F of [V1, B]) for (const s of F.start) { const q = H.nelderMead(F.f, s, 100); q.forEach((o, i) => i && assert.ok(o.T[0].f <= q[i - 1].T[0].f)); assert.ok(q.at(-1).T[0].f - F.least < 1e-8); }
  for (const t of [1, 2, 3]) { const f = H.mckinnon(t), run = H.nelderMead(f, [[0, 0], [1, 1], [H.L1, H.L2]], 40); for (let n = 0; n <= 40; n++) { const E = H.exactTriangle(t, n); assert.ok(0 < E.fs && E.fs < E.fw && E.fw < E.fr && E.fc < E.fw, `${t} ${n}`); [E.s, E.w].forEach((p, j) => p.forEach((x, k) => near(run[n].T[j + 1].p[k], x, 1e-12))); near(E.c[0], E.s[0] / 4 + E.w[0] / 2, 1e-15); if (n < 40) assert.equal(run[n].move, 'inside'); } near(f(0, -0.5), -0.25, 0); }
  near(Math.log(-H.L2) / Math.log(H.L1), 3.0605, 1e-4); const at = (t, s) => H.mckinnonRun(t, s, 3000).best.findIndex((p) => Math.hypot(p[0], p[1] + 0.5) < 0.01); assert.equal(at(3, 0), 299); assert.equal(at(2, 0), 653); assert.equal(at(1, 0), -1); says('7.12', 'step 299', '653 for'); for (const s of [0.01, 0.05]) { assert.ok(at(2, s) < 653 && at(3, s) < 299); }
});

test('7.14 reach, sums, laws', () => {
  near(H.zeta(2), Math.PI ** 2 / 6, 1e-11); near(H.zeta(4), Math.PI ** 4 / 90, 1e-12); near(5 * 0.7 * H.zeta(2), 5.76, 5e-3); says('7.14', '5.76'); near(H.rootOf(0.7), 1.8473, 1e-4); near((H.response(H.rootOf(0.7) + 1e-5) - H.response(H.rootOf(0.7) - 1e-5)) / 2e-5, H.slopeOf(0.7), 1e-8);
  for (let s = 1; s < 60; s++) { const R = H.robbins(0.7, 5, 2, -5, 2000, s); assert.ok(Math.max(...R.x) < -5 + 5 * 0.7 * H.zeta(2)); } assert.ok(-5 + 5.76 < H.rootOf(0.7));
  const m = (a, p, x) => H.robbinsMany(0.7, a, p, x, 1e4, 400, 7).mse.at(-1); near(1e4 * m(5, 1, -3), 4.77, 1); near(m(1, 1, -3), 0.37, 0.08); near(m(0.5, 0, -3), 0.27, 0.06); assert.ok(m(5, 0.4, -5) < 0.1); assert.ok(m(1, 1, -5) > 1);
  let b = 9; for (let n = 1; n <= 1e6; n++) { const g = 5 * n ** -0.4; b = (1 - g * 0.21) ** 2 * b + g * g * 0.21; } assert.ok(b < 0.03);
});

/* a stand-in for the page, to read every readout without a browser */
function play(view) {
  const C = [], press = {}, share = {}, stages = []; let draw, read, rows = [], cleanup = [];
  const bad = (a, w) => { if (typeof a === 'number') assert.ok(Number.isFinite(a), `${w}: ${a}`); };
  const stage = (o) => { const s = { o, el: { style: {} }, width: 300, handles: [], view: [o.x, o.y], calls: [], handle: (x, y, q) => { const h = { x, y, dragging: false, set(a, b) { const c = q.constrain(a, b); h.x = c[0]; h.y = c[1]; } }; s.handles.push(h); return h; }, X: (x) => x * 10, Y: (y) => y * 10, setView: (x, y) => { [...x, ...y].forEach((z) => bad(z, o.title)); assert.ok(x[1] > x[0] && y[1] > y[0], `${o.title} ${x} ${y}`); s.view = [x, y]; }, get bounds() { return { x: s.view[0], y: s.view[1] }; }, raster: (f) => f(0.3, 0.4) }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : k === 'canvas' ? undefined : (...a) => { s.calls.push([k, a]); if (['dot', 'line', 'rect', 'hline', 'vline', 'circle'].includes(k)) a.forEach((z) => bad(z, `${o.title} ${k}`)); if (k === 'fn' || k === 'curve') [0.3, 1.7].forEach((z) => [a[0](z)].flat().forEach((y) => bad(y, `${o.title} ${k}`))); if (k === 'path') a[0].forEach((p) => p && p.forEach((y) => bad(y, `${o.title} path`))); }) }); };
  const ctl = (c) => { C.push(c); return c; }, v = { stage, stage3d: stage, slider: (label, lo, hi, value, o = {}) => ctl({ label, el: {}, ends: [lo, hi], value, set(x) { this.value = Math.min(hi, Math.max(lo, x)); o.onChange?.(this.value); }, o }), select: (label, q, value, o = {}) => ctl({ label, el: {}, options: q.map((x) => x.value ?? x), value, set(x) { this.value = x; o.onChange?.(x); } }), toggle: (label, value) => ctl({ label, el: {}, options: [false, true], value, set(x) { this.value = x; } }), button: (label, f) => { press[label] = f; return {}; }, shareState: (k, a) => { share[k] = a; }, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, onCleanup: (f) => cleanup.push(f), ramp: () => [0, 0, 0], color: () => '' };
  view(v); const run = () => { stages.forEach((s) => { s.calls.length = 0; }); draw(); const t = read(); assert.ok(!/NaN|undefined|Infinity|null/.test(t), t); assert.ok(t.replace(/\*\*/g, '').length <= 262, `${t.length}: ${t}`); assert.ok(t.split('\n').length <= 3); const l = rows.map((r) => r[1]); assert.equal(new Set(l).size, l.length); return t; };
  return { C, get: (label, i = 0) => C.filter((c) => c.label === label)[i], press, share, stages, run, get rows() { return rows; }, done: () => cleanup.forEach((f) => f()) };
}
test('every view at every end and pair of ends', () => {
  for (const name of ['sgdViz', 'coordinateViz', 'nelderViz', 'robbinsViz']) { const Z = play(V[name]), show = Z.get('show'); for (const m of show.options) { show.set(m); Z.run(); const seen = () => Z.C.filter((c) => c !== show && !c.el.hidden); for (const c of seen()) { const keep = c.value; for (const x of c.options ?? c.ends) { c.set(x); Z.run(); for (const d of seen()) { if (d === c) continue; const old = d.value; for (const y of d.options ?? d.ends) { d.set(y); Z.run(); } d.set(old); } } c.set(keep); } } for (const k in Z.press) { Z.press[k](); Z.run(); } for (const k in Z.share) { const q = Z.share[k]; assert.ok(q.validate(q.get())); assert.ok(!q.validate({ seed: 0.5 })); q.set(q.get()); } Z.done(); }
});
test('readouts say what the numbers say', () => {
  const A = play(V.sgdViz); assert.match(A.run(), /settles at \*\*0\.972/); A.get('step γ (falling: the first one)').set(0.64); assert.match(A.run(), /no limit/); A.get('step γ (falling: the first one)').set(0.63); assert.match(A.run(), /settles/); A.get('show').set('mean'); assert.match(A.run(), /1,067 times/); A.get('a').set(0.5); assert.match(A.run(), /exactly/); A.get('a').set(1); assert.match(A.run(), /= 1\.00, the least/);
  const B = play(V.coordinateViz); assert.match(B.run(), /5\.00\*\* above.*stuck/s); B.get('turn the axes (degrees)').set(45); assert.match(B.run(), /at its minimum/); B.get('turn the axes (degrees)').set(0); B.get('start x').set(1); B.get('start y').set(1); assert.match(B.run(), /at its minimum/); B.get('function').set('smooth'); B.get('start x').set(4); B.get('coupling ρ').set(0); B.get('steps').set(1); B.run();
  for (const x of [-6, -2, 0.3, 5, 8]) for (const y of [-6, 1, 6, 8]) for (const e of [0.15, 0.2, 1]) for (const d of [0, 20, 44]) { B.get('function').set('cross'); B.get('start x').set(x); B.get('start y').set(y); B.get('pull ε towards (1, 1)').set(e); B.get('turn the axes (degrees)').set(d); B.get('steps').set(30); const t = B.run(), gap = t.match(/\*\*([^*]+)\*\* above/)?.[1]; assert.ok(gap ? /stuck/.test(t) : /minimum/.test(t), t); }
  B.get('show').set('cube'); assert.match(B.run(), /1 \+ 2\.4·10⁻⁶/); B.get('disturb x₂ by').set(6); B.get('steps taken').set(20); assert.match(B.run(), /At step 15/); B.get('steps taken').set(14); assert.match(B.run(), /Still on/);
  const D = play(V.robbinsViz); D.get('power p in aₙ = a/nᵖ').set(2); assert.match(D.run(), /no answers whatever.*0\.76/s); D.get('start x₁').set(-3); assert.match(D.run(), /comes to rest/); D.get('show').set('many'); D.get('power p in aₙ = a/nᵖ').set(1); assert.match(D.run(), /4\.77\/n/); D.get('wanted level α').set(0.5); D.get('first step a').set(2); assert.match(D.run(), /exactly ½/);
  const E = play(V.nelderViz); E.get('step').set(86); assert.match(E.run(), /above its minimum/); E.get('show').set('round'); assert.match(E.run(), /τ = 2 at step 653, τ = 3 at step 299.*τ = 1: \*\*not/); E.done();
});

test('7.10 every step of one long run, curvature, plain mean', () => {
  const L = H.sgd('const', 0.1, 10000, 3); for (const k of [1, 37, 2000]) { const R = H.sgd('const', 0.1, k, 3); [...R.m, ...R.S].forEach((x, j) => assert.equal(L.mom[5 * k + j], x)); assert.equal(R.p[k], L.p[k]); }
  let x = 5, sum = 0; [18, 15, 36, 24].forEach((c, i) => { x -= (x - c) / (i + 1); sum += c; near(x, sum / (i + 1), 1e-12); }); says('7.10', '$x_{n+1}$ is the plain mean of the $n$ values');
  // curvature h: x − (a/n)·h(x − c) is the same rule as h = 1 with a·h
  const A = play(V.sgdViz); A.get('show').set('mean'); A.get('a').set(2); A.get('curvature h').set('0.5'); assert.match(A.run(), /a·h = 1 the ratio tends to .* = 1\.00, the least/); A.get('curvature h').set('2'); assert.match(A.run(), /a·h = 4 .*= 2\.29/s); A.get('a').set(0.25); assert.match(A.run(), /exactly/);
  A.get('show').set('line'); const g = A.get('step γ (falling: the first one)'); g.set(1); A.get('steps taken').set(10000); assert.match(A.run(), /no limit/); const G = A.stages.find((s) => s.o.title === 'Height above the lowest loss'), purple = G.calls.find((c) => c[0] === 'path' && c[1][1].color === 'purple')[1][0]; assert.ok(purple.at(-1)[1] > G.view[1][1]); assert.ok(G.calls.some((c) => c[0] === 'setTitle' && /left the chart/.test(c[1][0])));
  for (const s of A.stages) for (const c of s.calls) if (c[0] === 'path') assert.ok(c[1][0].length < 1000, `${s.o.title} draws ${c[1][0].length} points`);
  A.done();
});
test('7.11 which conditions, which c', () => {
  for (const c of [-1, 0, 0.4, 2.1, 3]) assert.ok(Math.abs(H.LANDS.along(c).best[1]) > 1e-3); for (const c of [0.5, 1, 2]) near(H.LANDS.along(c).best[1], 0, 1e-12); says('7.11', '\\frac12\\le c\\le2', '\\sqrt{x^2+y^2}');
  const f = H.LANDS.cross(0.2).f; for (let i = 0; i < 99; i++) { const u = (i * 7.3) % 11 - 5, w = (i * 3.1) % 9 - 4; near(f((u - w) / Math.SQRT2, (u + w) / Math.SQRT2), Math.SQRT2 * Math.abs(w) + 0.1 * (u * u - 2 * Math.SQRT2 * u + 2 + w * w), 1e-12); }
});
test('7.12 the failure in 300-digit arithmetic does not need the exact start', () => {
  const D = 300n, ONE = 10n ** D, mul = (a, b) => (a * b) / ONE, dec = (x) => BigInt(Math.round(x * 1e6)) * 10n ** (D - 6n); let r = 57n * 10n ** (D - 1n); for (let i = 0; i < 20; i++) r = (r + (33n * ONE * ONE) / r) / 2n; const l1 = (ONE + r) / 8n, l2 = (ONE - r) / 8n;
  const held = (tau, dx, dy, scale = 1) => { const [th, ph] = H.MCK[tau].map(BigInt), f = ([x, y]) => { const a = x < 0n ? -x : x, p = tau === 1 ? a : tau === 2 ? mul(a, a) : mul(mul(a, a), a); return (x < 0n ? th * ph : th) * p + y + mul(y, y); }; let T = [[0n, 0n], [ONE, dec(scale)], [l1 + dec(dx), mul(dec(scale), l2) + dec(dy)]].map((p) => ({ p, f: f(p) })); for (let n = 0; n < 400; n++) { T.sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : 0)); const [b, s, w] = T, m = [0, 1].map((k) => (b.p[k] + s.p[k]) / 2n), R = f(m.map((q, k) => 2n * q - w.p[k])), c = m.map((q, k) => (q + w.p[k]) / 2n), C = f(c); if (b.p[0] || b.p[1] || R < w.f || C >= w.f) return n; T = [b, s, { p: c, f: C }]; } return true; };
  for (const tau of [2, 3]) { for (const dx of [-0.05, -0.01, 0.01]) assert.equal(held(tau, dx, 0), true); assert.equal(held(tau, 0, 0, 0.9), true); for (const dy of [0.01, -0.01]) assert.ok(held(tau, 0, dy) < 40); } assert.equal(held(1, 0, 0.01), true); assert.equal(held(1, 0, 0.05), true); says('7.12', 'not tied to this one start');
  const V1 = H.FIELDS.valley, q = H.nelderMead(V1.f, V1.start[0], 86)[86].T[0].p; near(Math.hypot(q[0] - 1, q[1] - 1), 1.2e-4, 5e-6); says('7.12', 'above its least value', 'a distance of 0.01');
  for (const [t, k] of [[1, -1], [2, 243], [3, 124]]) assert.equal(H.mckinnonRun(t, 0, 3000).broken, k); const R = H.mckinnonRun(2, 0, 200).size; for (const n of [20, 50, 200]) rel(R[n], H.L1 ** n, 0.15);
});
test('7.12 nothing is drawn below 10⁻¹², rounding is named', () => {
  const Z = play(V.nelderViz), G = () => Z.stages.find((s) => s.o.title === 'f at the best and worst corner'); for (const k of ['valley', 'bowl']) { Z.get('function').set(k); for (const i of [0, 1, 18, 60, 100]) { Z.get('step').set(i); const t = Z.run(); G().calls.forEach(([n, a]) => { if (n === 'dot') assert.ok(a[1] >= 1e-12); }); assert.equal(/rounding/.test(t), k === 'bowl' && i >= 60, t); } } Z.get('step').set(45); assert.doesNotMatch(Z.run(), /rounding/);
  Z.get('show').set('round'); assert.match(Z.run(), /McKinnon’s proof.*243.*124/s); Z.done();
});
test('7.14 finite squares alone do not wipe out the noise', () => { const m = H.robbinsMany(0.7, 5, 2, 3, 1e4, 500, 3), z = H.robbinsMany(0.7, 5, 1, 3, 1e4, 500, 3); assert.ok(3 - 5 * 0.3 * H.zeta(2) < m.root); near(m.mse.at(-1), 1.85, 0.2); assert.ok(z.mse.at(-1) < 1e-3); says('7.14', 'and if $\\sum a_n=\\infty$ as well', 'Chung (1954)'); });
