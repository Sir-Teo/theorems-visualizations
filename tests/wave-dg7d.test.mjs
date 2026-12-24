import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/dg/ch07d.model.shared.js'; import chapter from '../content/dg/ch07-d.js'; import syllabus from '../content/dg/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), PI = Math.PI, TAU = 2 * PI, item = (n) => chapter.items.find((i) => i.num === n);
const says = (n, ...p) => p.forEach((s) => assert.ok(['statement', 'idea', 'caption', 'scope'].some((k) => item(n)[k].includes(s)), `${n}: ${s}`));

test('names, kinds and deps follow the syllabus', () => { const plan = syllabus.chapters.find((c) => c.n === 7).items; for (const i of chapter.items) { const p = plan.find((q) => q.num === i.num); assert.equal(i.name, p.name); assert.equal(i.kind, p.kind); p.deps.forEach((d) => assert.ok(i.deps.includes(d))); } });

test('7.12: rolling without slipping, computed from the arc of the conic, gives the drawn trace', () => {
  for (const e of [0.2, 0.6, 0.9]) { // Bendito, Bowick & Medina's form of the ellipse, by direct integration
    const T = M.rollTable(e), b = Math.sqrt(1 - e * e), Q = (t) => Math.sqrt(1 - (e * Math.cos(t)) ** 2);
    for (const t of [0.3, 1.2, 2.5, 3]) { const f = (b * (1 - e * Math.cos(t))) / Q(t), g = M.gauss(Q, 0, t, 60) - (e * Math.sin(t) * (1 - e * Math.cos(t))) / Q(t), th = 2 * Math.atan(Math.sqrt((1 - e) / (1 + e)) * Math.tan(t / 2)), p = M.focus(T, th); near(p[0], g, 1e-9); near(p[1], f, 1e-9);
      const c = M.pose(T, th); near(c.touch[0], Math.cos(t), 1e-9); near(c.touch[1], b * Math.sin(t), 1e-9); const w = c.world(c.touch); near(w[0], M.gauss(Q, 0, t, 60), 1e-9, 'arc rolled'); near(w[1], 0, 1e-9); }
    near(T.period, M.perimeter(1, b), 1e-9); }
  near(M.rollTable(0.8).period, 5.1053997727, 1e-8);
  for (const e of [1.3, 2]) { const T = M.rollTable(e), b = Math.sqrt(e * e - 1), Q = (t) => Math.sqrt((e * Math.cosh(t)) ** 2 - 1); for (const t of [0.4, 1.5]) { const f = (b * (e * Math.cosh(t) - 1)) / Q(t), g = M.gauss(Q, 0, t, 60) - (e * Math.sinh(t) * (e * Math.cosh(t) - 1)) / Q(t), th = 2 * Math.atan(Math.sqrt((e - 1) / (e + 1)) * Math.tanh(t / 2)), p = M.focus(T, th); near(Math.abs(p[0]), Math.abs(g), 1e-9); near(p[1], f, 1e-9); near(M.pose(T, th).world(M.pose(T, th).touch)[1], 0, 1e-9); } }
});
test('7.12: H, first integral, circle of the proof, length and area of a turn', () => {
  for (const e of [0, 0.25, 0.6, 0.95, 1, 1.4, 2]) { const T = M.rollTable(e), pts = []; for (let i = 0; i <= 4000; i++) pts.push(M.focus(T, (TAU * i) / 4000)); const s = M.spun(pts); near(s.length, TAU, 1e-3); near(s.area, TAU * M.perimeter(1 + e, Math.abs(1 - e)), 2e-2, 'Lindelof');
    for (const t of [0.4, 1.7, 3, 5]) { const k = M.traceCurvature(T, t), p = M.focus(T, t); near(k.H, 0.5, 5e-5); near(p[1] * (p[1] - 2 * k.kp * p[1]), e * e - 1, 5e-4, 'power'); const o = M.pose(T, t).world([0, 0]); near(Math.hypot(o[0] - p[0], o[1]), 1, 1e-9, 'the foot is on the circle'); } }
  const T = M.rollTable(0.8), K = (t) => -(0.8 * Math.cos(t)) / (1 - 0.8 * Math.cos(t)) ** 2, th = 2 * Math.atan(Math.tan(0.35) / 3); near(M.traceCurvature(T, th).K, K(0.7), 2e-3); near(K(0.7), -4.061774315, 1e-8);
  const c = M.rollTable(0.6), q = M.seq(0.01, TAU, 200, (t) => [t, M.traceCurvature(c, t, 0).H]), [lo, hi] = M.extremes(q, (t) => M.traceCurvature(c, t, 0).H, TAU); near(lo, 0.2735, 2e-3); near(hi, 0.68, 1e-3);
  // unduloids move forwards only, nodoids turn back
  for (const e of [0.5, 0.95]) { const U = M.rollTable(e); assert.ok(U.x.every((x, i) => !i || x > U.x[i - 1])); } assert.ok(M.rollTable(1.5).x.some((x) => x < 0));
});
test('7.12: the drawn line and surface keep to the true curve for every pen and every e', () => {
  for (const e of [0, 0.05, 0.3, 0.6, 0.8, 0.9, 0.95, 0.99, 1, 1.01, 1.1, 1.5, 2]) for (const q of e > 0 && e < 1 ? [0, 0.5, 1] : [1]) { const T = M.rollTable(e), cut = M.sampler(T, q);
    for (const [step, gap, corner] of [[0.05, 0.002, 11], [0.17, 0.006, 30]]) { const th = cut(TAU, step), P = th.map((t) => M.pen(T, t, q)); let last = null; assert.ok(th.every((t, i) => !i || t > th[i - 1]) && th.at(-1) === TAU);
      for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], ux = b[0] - a[0], uy = b[1] - a[1], L = Math.hypot(ux, uy); if (e !== 1 && last) { const c = Math.abs(Math.atan2(last[0] * uy - last[1] * ux, last[0] * ux + last[1] * uy)); assert.ok(c < (corner * PI) / 180, `${e} ${q} corner ${c}`); } last = [ux, uy];
        for (let j = 1; j < 12; j++) { const p = M.pen(T, th[i - 1] + ((th[i] - th[i - 1]) * j) / 12, q); assert.ok(Math.abs((p[0] - a[0]) * uy - (p[1] - a[1]) * ux) / L < gap, `${e} ${q} ${step}`); } } } }
  // all bumps of the centre pen have one shape: the highest and lowest points come twice a turn, at the same heights
  const T = M.rollTable(0.99), P = M.sampler(T, 0)(TAU, 0.05).map((t) => M.pen(T, t, 0)), tops = P.filter((p, i) => i && i < P.length - 1 && p[1] >= P[i - 1][1] && p[1] > P[i + 1][1]); assert.equal(tops.length, 1); near(tops[0][1], P[0][1], 1e-9); near(tops[0][0], T.period / 2, 1e-6);
  // the drawn point half-way along a bump agrees with the support function r = sqrt(sin^2 + b^2 cos^2)
  const b2 = 1 - 0.99 ** 2; for (const psi of [0.2, 0.7, 1.3]) { const r = Math.sqrt(Math.cos(psi) ** 2 + b2 * Math.sin(psi) ** 2), x = M.gauss((y) => Math.sqrt(Math.cos(y) ** 2 + b2 * Math.sin(y) ** 2), 0, psi, 200); let d = 9; for (let i = 1; i < P.length; i++) { const [a, c] = [P[i - 1], P[i]], x0 = P[0][0]; if ((a[0] - x0 - x) * (c[0] - x0 - x) <= 0) d = Math.min(d, Math.abs(a[1] + ((c[1] - a[1]) * (x + x0 - a[0])) / (c[0] - a[0]) - r)); } assert.ok(d < 0.002, `${psi} ${d}`); }
});
test('7.12: curvatures from the geometry of rolling agree with the measured ones', () => {
  for (const e of [0, 0.05, 0.6, 0.95, 1, 1.01, 1.4, 2]) for (const q of e > 0 && e < 1 ? [0, 0.5, 1] : [1]) { const T = M.rollTable(e); for (const t of [0.31, 1.1, 2.2, 3, 4.4]) { const a = M.exactCurvature(T, t, q), b = M.traceCurvature(T, t, q); near(a.kp, b.kp, 1e-3 * (1 + Math.abs(a.kp))); near(a.km, b.km, 1e-3 * (1 + Math.abs(a.km))); if (q === 1) near(a.H, 0.5, 1e-9); } }
  near(M.exactCurvature(M.rollTable(0.99), 0).K, -9900, 1e-5); near(M.exactCurvature(M.rollTable(1.01), 0).K, -10100, 1e-5);
});
test('7.12: films between rings', () => {
  for (const L of [1, 1.15, 1.3]) { for (const m of [0.15, 0.3, 0.5, 0.8, 0.999, 1, 1.001, 1.2, 1.7, 2.3]) { const f = M.film(m, L, 200), e = f.pts.at(-1); near(e[0], L / 2, 1e-6); near(e[1], 1, 1e-9); for (const i of [5, 60, 200, 300]) near(M.measure(...f.pts.slice(i - 1, i + 2)).H, f.H, 2e-3, `${m} ${L}`);
      // one solution only: the span changes in one direction as H runs through its range
      if (m !== 1) { const [a, b] = m > 1 ? [1 / (m + 1), 1 / (m - 1)] : [-1 / (1 - m), 1 / (1 + m)]; let last = null, ups = 0, downs = 0; for (let i = 1; i < 400; i++) { const s = M.span(a + ((b - a) * i) / 400, m); if (last !== null) s > last ? ups++ : downs++; last = s; } assert.equal(m > 1 ? ups : downs, 0, `${m}`); } }
    const n = M.necks(L); assert.equal(n.length, 2); for (const m of n) { near(M.film(m, L).H, 0, 1e-9); assert.equal(M.filmKind(M.film(m, L), L), 'catenoid'); near(m * Math.cosh(L / 2 / m), 1, 1e-9); }
    const g = M.globe(L), f = M.film(g, L, 200); near(f.H, 1 / g, 1e-9); assert.equal(M.filmKind(f, L), 'sphere'); near(f.volume, PI * (g * g * L - L ** 3 / 12), 1e-3); const top = M.peak(L); for (let m = 0.15; m <= 2.3; m += 0.05) assert.ok(M.film(m, L, 1).H <= top.H + 1e-9); assert.ok(M.film(0.5, L).H < 0); }
  assert.equal(M.necks(1.32).length, 2); assert.equal(M.necks(1.33).length, 0); says('7.12', 'closer than 1.33 radii');
});
test('7.13: the horn', () => {
  for (const R of [0.5, 1, 1.5]) for (const u of [0.3, 1, 2]) { const p = M.spinProbe('tractrix', u, R); near(p.K, -1 / R ** 2, 1e-4 / R ** 2); near(p.leash, R, 1e-5); } near(M.spinProbe('tractrix', 0.5).H, -0.698969723, 1e-4); near(M.spinProbe('tractrix', 2).H, 1.67556992, 1e-4);
  const u0 = Math.asinh(1); near(M.spinProbe('tractrix', u0).H, 0, 1e-4); near(1 / Math.cosh(u0), 0.71, 0.005); says('7.13', 'about 0.71 $R$');
  const horn = M.seq(0, 14, 6000, (s) => M.hornAt(s)), s = M.spun(horn); near(s.area, TAU, 1e-3); near(s.volume, PI / 3, 1e-3); near(M.spun(horn.slice(1500)).area, TAU * Math.exp(-3.5), 1e-3); near(M.spun(horn.slice(0, 1501)).length, 3.5, 1e-3);
  for (const k of ['exponential', 'hyperbola']) { const a = M.spinProbe(k, 0.3), b = M.spinProbe(k, 1.5); assert.ok(a.K < 0 && b.K < 0 && Math.abs(a.K - b.K) > 0.05 && Math.abs(a.leash - b.leash) > 0.1); }
  for (const d of [0.2, 1.57, 7.85, -12]) { const r = M.route(d, 3000), len = M.length3(r.pts.map(([x, y]) => M.lift(x, y))); near(len, r.length, 2e-3); assert.ok(r.length < Math.abs(d)); near(r.pts.at(-1)[0], d, 1e-9); near(r.pts.at(-1)[1], 1, 1e-9); for (const [x, y] of r.pts) assert.ok(y >= 1 - 1e-9 && Math.abs(Math.hypot(x - d / 2, y) - r.top) < 1e-9);
    // no detour is shorter: push the line sideways in the half-plane
    const L = (q) => { let l = 0; for (let i = 1; i < q.length; i++) l += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) / Math.sqrt(q[i][1] * q[i - 1][1]); return l; }; for (const h of [-0.03, 0.03]) assert.ok(L(r.pts.map(([x, y], i) => [x, y * (1 + h * Math.sin((PI * i) / 3000))])) > r.length); }
});
test('7.13: only the tractrix has places with H < 0, and only there the legend names them', () => {
  for (const R of [0.5, 1, 1.5]) { for (const k of ['exponential', 'hyperbola']) for (let u = 0.005; u < 7; u += 0.05) assert.ok(M.spinProbe(k, u, R).H > 0, `${k} ${u}`); assert.ok(M.spinProbe('tractrix', 0.3, R).H < 0); }
  const r = reader(V13); for (const curve of ['tractrix', 'exponential', 'hyperbola']) { r.run({ show: 'spin', curve, colour: 'H' }); assert.equal(r.legend().some((q) => q[1] === '$H<0$'), curve === 'tractrix'); }
});
test('7.14: types, ends, heights and areas', () => {
  const kind = (K, r, p) => M.start(K, Math.round(r * 20), Math.round(p * 20)).type; assert.deepEqual([[1, 0.6, 0], [1, 1, 0], [1, 1.05, 0], [1, 0.6, 0.8], [-1, 0.6, 0], [-1, 0.6, -0.6], [-1, 0.6, -0.9]].map((q) => kind(...q)), ['spindle', 'sphere', 'barrel', 'sphere', 'two rims', 'horn', 'tip and rim']);
  const height = (K, C) => M.meridian(M.member(K, C), 200).at(-1)[0]; near(height(1, 0.36), 2.83617, 1e-5); near(height(1, 1.96), 1.21265, 1e-5); near(height(-1, 0.36), 0.71895, 1e-5); near(height(-1, -0.36) / 2, 1.06207, 1e-5); const E = (m) => M.gauss((t) => Math.sqrt(1 - m * Math.sin(t) ** 2), 0, PI / 2, 20); near(height(1, 0.36), 2 * E(0.36), 1e-9);
  for (const K of [1, -1, 0]) for (let i = 1; i <= 40; i += 3) for (let j = -20; j <= 20; j += 4) { const z = M.start(K, i, j), p = M.meridian(z, 300); near(z.r(0), i / 20, 1e-12); near(z.p(0), j / 20, 1e-12); assert.ok(z.lo <= 1e-9 && z.hi >= -1e-9, `${K} ${i} ${j}`); assert.ok(p.every((q) => q.every(Number.isFinite)));
    for (const [end, s] of [[z.low, z.lo], [z.high, z.hi]]) { if (end === 'rim') near(Math.abs(z.p(s)), 1, 1e-9); if (end === 'cone' || end === 'pole') near(z.r(s), 0, 1e-9); if (end === 'pole') near(Math.abs(z.p(s)), 1, 1e-9); }
    if (z.type !== 'plane') for (const n of [100, 170]) near(M.measure(...p.slice(n - 1, n + 2)).K, K, 2e-3 + 2e-3 / p[n][1]); if (K && z.type !== 'horn') near(M.spun(p).area, M.areaOf(z), 2e-3); }
  near(M.areaOf(M.member(1, 0.36)), 4 * PI * 0.6, 1e-12); near(M.areaOf(M.member(-1, 0.36)), TAU * 0.4, 1e-12);
  for (const w of [0.1, 0.5, 0.9]) for (const b of [-0.6, 0, 0.4, 1]) { const y = M.peel(w, b); near(y.a * y.angle, TAU * w, 1e-9, 'length of the widest circle'); if (b === 1) near(y.angle, TAU, 1e-12); const p = M.meridian(M.member(1, b ? y.a ** 2 : 1), 300), k = M.measure(...p.slice(149, 152)); near(k.kp, 1 / y.a, 2e-3); near(k.km, y.a, 2e-3); }
});

/** Run a view without a browser: set controls by the start of their label, read text, legend and drawing. */
function reader(view) {
  const ctl = {}, stages = [], buttons = {}; let draw, read, legend; const add = (label, value, o = {}) => (ctl[label] = { value, o, el: {}, set(x) { this.value = x; } });
  const stage = (o = {}) => { const s = { calls: [], el: { style: {} }, o: { yaw: 0, pitch: 0, ...o }, W: 300, H: 300, width: 600, height: 300, view: o.x ? [o.x, o.y] : null, get bounds() { return this.view ? { x: this.view[0], y: this.view[1] } : undefined; } }; stages.push(s); return new Proxy(s, { set: (t, k, x) => { t[k] = x; return true; }, get: (t, k) => (k in t ? t[k] : k === 'setView' ? (x, y) => { t.view = [x, y]; } : k === 'clip' ? (f) => f() : k === 'handle' ? (x, y, st) => ({ x, y, color: (t.handles = (t.handles ?? '') + JSON.stringify(st)), set(a, b) { this.x = a; this.y = b; } }) : k === 'surface' ? (F, [a, b], [c, d], st) => { for (let i = 0; i <= st.nu; i++) for (const q of [c, d]) { const p = F(a + ((b - a) * i) / st.nu, q); (t.ends ??= []).push(p[0]); assert.ok(p.every(Number.isFinite)); st.colorFn(i, q, p).forEach((x) => assert.ok(Number.isFinite(x))); } } : (...a) => { t.calls.push([k, ...a]); }) }); };
  view({ select: (l, _, x) => add(l, x), toggle: (l, x) => add(l, x), slider: (l, a, b, x, o) => Object.assign(add(l, x, o), { a, b }), button: (l, f) => { buttons[l] = f; return {}; }, shareState() {}, onCleanup() {}, invalidate() {}, stage, stage3d: stage, rgb: () => [1, 2, 3, 1], diverge: () => [1, 2, 3], legend: (x) => { legend = x; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const run = (set = {}) => { for (const [k, x] of Object.entries(set)) { const l = Object.keys(ctl).find((q) => q.startsWith(k)); assert.ok(l, k); ctl[l].set(x); } stages.forEach((s) => { s.calls = []; s.ends = []; }); draw(); return check(read(), JSON.stringify(set)); };
  const check = (t, m) => { assert.doesNotMatch(t, /NaN|undefined|Infinity|e-\d|−0(\.0+)?[^\d.]/, `${m}: ${t}`); const seen = t.replace(/\\[a-z]+/g, '').replace(/[$*{}]/g, ''); assert.ok(seen.length <= 290, `${seen.length} ${m}: ${t}`); assert.ok(t.split('\n').length <= 3);
    const on = stages.filter((s) => s.el.style.display !== 'none'), text = JSON.stringify(on.map((s) => s.calls)) + on.map((s) => s.handles ?? '').join(''), rows = legend.map((r) => r[0] + r[1]); assert.equal(new Set(rows).size, rows.length);
    for (const s of on) { if (!s.view) continue; for (const c of s.calls) { if (c[0] === 'dot') assert.ok(Number.isFinite(c[1]) && Number.isFinite(c[2]), m); if (c[0] === 'path') c[1].forEach((q) => q && assert.ok(q.slice(0, 2).every(Number.isFinite), `${m} ${s.o.title}`)); } }
    for (const [c, , o] of legend) if (!o?.area) assert.ok(text.includes(`"${c}"`), `legend ${c} not drawn: ${m}`); return t; };
  return { run, legend: () => legend, press: (l) => buttons[l](), ctl, stages };
}
const [V12, V13, V14] = ['7.12', '7.13', '7.14'].map((n) => item(n).viz);
test('7.12 view at ends and awkward values', () => {
  const r = reader(V12); for (const e of [0, 0.01, 0.5, 0.97, 0.99, 1, 1.01, 1.5, 2]) for (const t of [0.05, 1, 2]) for (const p of ['focus', 'centre']) for (const c of [false, true]) { const x = r.run({ show: 'roll', eccentricity: e, 'turns rolled': t, 'pen sits': p, circle: c }); if (p === 'focus' || e >= 1 || e === 0) assert.match(x, /\*\*0\.500\/\$a\$\*\*/, `${e} ${t}: ${x}`); else { assert.doesNotMatch(x, /all along/); if (e >= 0.5 && t >= 1) assert.match(x, /no constant/); if (e === 0.01) assert.match(x, /nearly, but not exactly/); const [, a, b] = x.match(/from \*\*([−\d.,]+)\/\$a\$ to ([−\d.]+)\//), n = (y) => +y.replace('−', '-').replace(',', ''); assert.ok(n(a) < n(b) && n(a) !== 0.5 && n(b) !== 0.5, x); } }
  assert.match(r.run({ show: 'roll', eccentricity: 0.05, 'turns rolled': 2, 'pen sits': 'centre', circle: false }), /0\.499\/\$a\$ to 0\.501/);
  assert.match(r.run({ show: 'split', eccentricity: 0.99, place: 0 }), /100\/\$a\$.*−99\.00.*\n.*−9\{,\}900/); assert.match(r.run({ eccentricity: 1.01 }), /−100\/\$a\$.*101\/\$a\$.*\n.*−10\{,\}100/);
  for (const e of [0, 0.01, 0.6, 0.99, 1, 1.01, 2]) for (const q of [0, 0.12, 0.25, 0.5, 1]) for (const o of [true, false]) { const x = r.run({ show: 'split', eccentricity: e, place: q, 'cut it': o }); if (e === 1 && (q === 0 || q === 1)) assert.match(x, /touch in one point/); else assert.match(x, /Sum 1\.00\/\$a\$, so \$H=0\.50\/a\$/); }
  for (const L of [1, 1.17, 1.3]) { for (const m of [0.15, 0.24, 0.5, 0.85, 1, 1.12, 1.5, 2.3]) r.run({ show: 'blow', distance: L, 'radius half': m }); r.press('no pressure'); assert.match(r.run(), /catenoid.*0\.000.*no more/); r.press('cylinder'); assert.match(r.run(), /a \*\*cylinder\*\*.*0\.500/); r.press('sphere'); assert.match(r.run(), /part of a \*\*sphere/); }
});
test('7.13 view at ends and awkward values', () => {
  const r = reader(V13); for (const c of ['tractrix', 'exponential', 'hyperbola']) for (const R of [0.5, 1, 1.5]) for (const s of [0.05, 0.35, 3]) for (const h of ['K', 'H']) { const x = r.run({ show: 'spin', curve: c, widest: R, 'distance from': s, colour: h }); if (c === 'tractrix') assert.ok(x.includes(`$K=$ **−${(1 / R ** 2).toFixed(3)}**`), x); }
  for (const s of [-1, -0.05, 0, 0.05, 1, 3.5]) for (const t of [false, true]) r.run({ show: 'walk', 'distance $s$': s, add: t }); for (const a of [20, 90, 175, 180, 185, 340]) for (const k of [-3, -1, 0, 1, 3]) { const x = r.run({ show: 'wrap', angle: a, extra: k }); const [, l, n] = x.match(/\*\*([\d.]+)\*\* long \(measured on the horn: ([\d.]+)\)/); near(+l, +n, 0.0011); assert.equal(/also the shortest|equally short/.test(x), Math.abs(a / 360 + k) <= 0.5); assert.equal(/equally short|two lines/.test(x), a === 180); const lines = r.stages.at(-1).calls.filter((c) => c[0] === 'path' && c[2].color === 'muted'); assert.equal(lines.length, 6, 'every other line is drawn'); if (a === 180 && k === 0) assert.ok(lines.some((c) => Math.abs(c[1].at(-1)[0] + PI) < 1e-9)); }
  assert.match(r.run({ show: 'spin', curve: 'tractrix', widest: 0.5, 'distance from': 3 }), /radius 0\.0012: along the curve −0\.0050, round the axis 807/); for (const R of [0.5, 1, 1.5]) { r.run({ widest: R }); const A = r.stages[0], tangent = A.calls.find((c) => c[0] === 'line' && c[3].color === 'gold'), axis = A.calls.find((c) => c[0] === 'line' && c[3].color === 'ink'); assert.ok(tangent[2][0] <= axis[2][0], 'the foot is on the drawn axis'); }
  // the chosen circle lies on the drawn part of the surface, for every curve and size
  for (const k of Object.keys(M.SPUN)) for (const R of [0.5, 1, 1.5]) { r.run({ show: 'spin', curve: k, widest: R, 'distance from': 3 }); const A = r.stages[0], us = M.seq(0, 1, 130, (q) => 0.0001 + M.SPUN[k].end(R) * q ** 1.5), xs = us.map((u) => M.SPUN[k].at(u, R)[0]), end = Math.max(...xs.filter((x) => x <= 3)), P = A.calls.find((c) => c[0] === 'line' && c[3].color === 'gold')[1], h = -A.calls.find((c) => c[0] === 'line' && c[3].color === 'ink')[1][0], drawn = Math.max(...A.ends); assert.ok(P[0] <= drawn + 1e-9, `${k} ${R}: ${P[0]} beyond ${drawn}`); near(drawn, end - h, 1e-9); }
});
test('7.14 view at ends and awkward values', () => {
  const r = reader(V14); for (const K of ['1', '0', '-1']) for (const a of [0.05, 0.6, 1, 2]) for (const p of [-1, -0.8, -0.6, -0.05, 0, 0.05, 0.6, 1]) r.run({ show: 'start', Gaussian: K, radius: a, slope: p }); assert.match(r.run({ Gaussian: '1', radius: 0.6, slope: 0.8 }), /unit sphere/); assert.match(r.run({ Gaussian: '-1', radius: 0.6, slope: -0.6 }), /pseudosphere/);
  for (const c of [0.05, 0.95, 1, 1.05, 2.5]) r.run({ show: 'line', curvature: '1', "$C=r'^2+r^2$": c }); for (const c of [-2.5, -0.05, 0, 0.05, 0.95]) r.run({ show: 'line', curvature: '-1', "$C=r'^2-r^2$": c }); for (const w of [10, 60, 90]) for (const b of [-60, -1, 0, 1, 99, 100]) { const x = r.run({ show: 'peel', slice: w, bending: b }); assert.equal(/= 360°/.test(x), b === 100, x); if (b) { const h = +x.match(/H=([\d.]+)\$/)[1]; assert.ok(h > 1, x); } else assert.doesNotMatch(x, /but/); }
  for (const [K, c, rim] of [['1', 1.6, Math.sqrt(0.6)], ['-1', 0.35, Math.sqrt(0.65)], ['-1', -0.6, Math.sqrt(1.6)]]) assert.ok(r.run({ show: 'line', curvature: K, [K === '1' ? "$C=r'^2+r^2$" : "$C=r'^2-r^2$"]: c }).includes(`radius ${rim.toFixed(2)}`));
});
