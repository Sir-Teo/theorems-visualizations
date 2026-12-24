import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/arch/ch07a.model.shared.js'; import * as V from '../content/arch/ch07.viz.js'; import chapter from '../content/arch/ch07.js'; import * as plan from '../content/arch/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} is not ${b}`), rel = (a, b, e, m) => near(a / b, 1, e, m);
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((x) => assert.ok(text[n].includes(x), `${n} says ${x}`));

test('the plan: title, numbers, kinds, names, deps', () => {
  const C = (plan.default.chapters ?? plan.chapters).find((c) => c.n === 7); assert.equal(chapter.title, C.title);
  for (const i of chapter.items) { const p = C.items.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d))); }
});
test('7.1: powers of k, limits, bones', () => {
  for (const shape of ['bar', 'beam']) for (const m in M.MATERIALS) for (const s of [5, 15, 30]) { const f = (load, L) => M.blockStress(shape, load, m, L, s); rel(f('weight', 70) / f('weight', 10), 7, 1e-12); assert.equal(f('wind', 70), f('wind', 10)); rel(f('weight', M.longest(shape, m, s)), M.blockStrength(shape, 'weight', m), 1e-12); }
  // beam by hand: moment ρ g b d L²/8 over b d²/6
  const L = 40, d = 4, b = 2, rho = 7850; rel(M.blockStress('beam', 'weight', 'steel', L, L / d), (rho * M.G0 * b * d * L * L) / 8 / ((b * d * d) / 6), 1e-12);
  near(M.longest('beam', 'steel', 15), 410, 0.5); near(M.longest('beam', 'steel', 30), 205, 0.5); near(M.longest('bar', 'steel', 30), 4610, 1); near(M.longest('bar', 'concrete', 9), 1699, 1); near(M.longest('bar', 'granite', 9), 5001, 1); says('7.1', '410 m', '205 m', '4,610 m', '5.2 times');
  near(M.boneStress(7, 1.5), 1, 1e-12); near(M.boneStress(3, 1), 3, 1e-12); near(M.boneStress(10, 1, 0.9), 1, 1e-12); near(3 ** 1.5, 5.196, 1e-3); near(M.boneLimit(4, 1), 4, 1e-12); assert.equal(M.boneLimit(4, 1.6), Infinity); assert.equal(M.boneLimit(4, 1, 1), Infinity);
  near(M.meanBone('lsr')[0], 0.3708, 5e-5); near(M.meanBone('lsr')[1], 0.2894, 5e-5); const thick = Object.fromEntries(M.BONES.lsr.map((r) => [r[0], r[1]])); assert.deepEqual(Object.keys(thick).filter((b) => thick[b] > 3 / 8), ['humerus', 'radius']); assert.ok(M.meanBone('lsr')[0] > 1 / 3 && M.meanBone('lsr')[0] < 3 / 8); says('7.1', 'the mean of the four bones (ring)', '0.382 and 0.387'); near(M.meanBone('rma')[0], 0.3782, 6e-5); near(M.meanBone('rma')[1], 0.3044, 6e-5); near(M.stressPower(1 / 3, 1 / 3, 'bend'), 1 / 3, 1e-12); near(M.stressPower(2 / 5, 1 / 5, 'bend'), 0, 1e-12); near(M.stressPower(3 / 8, 1 / 4, 'press'), 1 / 4, 1e-12);
});
test('7.2: sections, limits of the box, equilibrium, resolution', () => {
  near(M.AREA, 35.64, 1e-9); near(M.boxI(30), 5240, 1); near(M.boxI(10), 488, 0.5); near(M.COLUMNS_I, 26.46, 0.01); says('7.2', '488', '5,240', '26 m⁴');
  rel(M.racking(0.3, 0, 0), M.SHEAR * 0.3, 1e-12); rel(M.racking(0.3, 1e-4, 1e-4), M.SHEAR * 0.3, 1e-3); let last = Infinity; for (let w = 0; w <= 0.8; w += 0.05) { const S = M.racking(0.3, w, w); assert.ok(S < last); last = S; }
  for (const [H, b, w] of [[200, 30, 0], [200, 30, 0.7], [50, 30, 0.8], [400, 10, 0], [40, 8, 0]]) {
    const q = M.box(H, b, w, w), fine = M.box(H, b, w, w, 6000), raw = q.thinTotal - q.thin - q.shear; assert.ok(raw > -1e-6 * q.total, 'lag is not negative'); rel(fine.total, q.total, 1e-3); rel(fine.face(1), q.face(1), 1e-3);
    let m = 0; const n = 600, h = q.c / 2; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; m += 4 * q.t * ((q.side(u) * u * h * h) / n + (q.face(u) * h * h) / n); } rel(m, q.M1, 2e-3, 'moment of the pulls'); assert.ok(q.face(1) > q.face(0)); near(q.face(0.4), q.face(-0.4), 1e-9); near(q.side(1), q.face(1), 1e-6 * q.face(1));
    const part = { bend: q.bend, shear: q.shear, lag: q.lag }; rel(M.swayShape(H, H, part), q.total, 1e-12); assert.equal(M.swayShape(0, H, part), 0);
  }
  const cm = (H, b, w = 0) => 100 * M.box(H, b, w, w).total; near(cm(200, 10), 62, 0.1); near(cm(200, 30), 6.2, 0.05); near(cm(200, 30, 0.8) / cm(200, 30), 1.93, 0.01); assert.ok(cm(50, 30, 0.8) > cm(50, 10)); const twice = (H) => cm(2 * H, 30, 0.7) / cm(H, 30, 0.7) / 2; near(twice(50), 2.8, 0.05); near(twice(200), 6.2, 0.05); near(twice(400), 7.4, 0.05);
  near(cm(50, 30, 0.8), 0.39, 0.005); near(cm(50, 10), 0.27, 0.005); near(cm(200, 30, 0.8), 12, 0.05); says('7.2', '3.9 against 2.7 mm', '12 against 62 cm'); for (let H = 40; H <= 400; H += 40) assert.ok(cm(H, 30) < Math.min(cm(H, 10), cm(H, 30, 0.7), 100 * M.columns(H).total), 'the closed wide tube moves least at every height, so no sentence may deny it'); assert.doesNotMatch(text['7.2'], /no form of building is best/);
});
test('7.3: the profile, the published fits, the rule', () => {
  assert.equal(M.TOWER.length, 30); const one = M.profileFit('one').one, two = M.profileFit('two'); near(one.A, 4.2547, 5e-4); near(one.g, 0.00892, 5e-6); near(two.low.A, 2.6958, 1e-4); near(two.low.g, 0.01117, 5e-6); near(two.up.A, 4.7439, 1e-3); near(two.up.g, 0.00721, 6e-6); near(two.cross, 142.7, 0.1);
  const r = (l) => M.rms(M.misses(M.profileFit(l).f)); near(r('one'), 8.6, 0.05); near(r('two'), 1.8, 0.05); near(r('line'), 25.8, 0.05); near(r('root'), 36.9, 0.05);
  // heights of push and meeting point as computed separately for the fact file
  const cuts = M.towerCuts('even', false); for (const [x, a, m] of [[258.8, 178, 151], [225.8, 148, 146], [196.8, 124, 105], [160.7, 96, 73], [128.1, 73, 9], [97.1, 54, -45]]) { const c = cuts.find((q) => q && Math.abs(q.x - x) < 0.1); near(c.x - c.arm, a, 0.6); near(c.x - c.meet, m, 0.6); }
  const left = (j) => Math.round(100 * cuts[29 - j].left); assert.equal(left(1), 25); assert.equal(left(4), 3); assert.equal(left(27), 92); for (let j = 1; j <= 11; j++) assert.ok(left(j) <= 26 && left(j) >= 0); for (let j = 12; j <= 27; j++) assert.ok(left(j) >= 43);
  for (const law of ['even', 'rise']) { const a = M.towerCuts(law, false), b = M.towerCuts(law, true); a.forEach((c, i) => { if (c) { const d = 100 * (c.left - b[i].left); assert.ok(d > 3.5 && d < 10.5); } }); }
  const long = M.seq(-3000, 0, 60000, (x) => [x + 3000, 20 * Math.exp(0.01 * x)]), F = M.windAbove(long, 'even').at(-1); near(M.cutAt(F, 20, 0.2).left, 0, 1e-4, 'an endless exponential');
  let w = M.straight(); const foot = []; for (let i = 0; i < 4; i++) { const c = M.drawnCuts(w, 'even', 0); foot.push(Math.round(100 * c[60].left)); w = M.momentCurve(w, 'even', 0); } assert.deepEqual(foot, [67, 40, 29, 22]);
  for (const law of ['even', 'rise']) for (const push of [100, 300]) { w = M.straight(); for (let i = 0; i < 4; i++) w = M.momentCurve(w, law, push); assert.ok(Math.max(...M.drawnCuts(w, law, push).slice(5).map((c) => Math.abs(c.left))) < 0.03); near(w[M.STEPS], M.FOOT, 1e-9); }
});

function run(viz) {
  const ctl = {}, btn = {}, shares = {}, on = (c) => !(c.el ?? c).hidden; let draw, read, legend, stages = 0;
  const stage = () => { stages++; const el = { style: {} }, s = new Proxy({ el, handle: (x, y, o) => { const h = { x, y, set(a, b) { h.x = a; h.y = b; }, o }; return h; } }, { get: (t, k) => t[k] ?? ((...a) => { for (const x of a.flat(3)) if (typeof x === 'number') assert.ok(Number.isFinite(x), `${String(k)} gets ${x}`); }), set: (t, k, x) => { t[k] = x; return true; } }); return s; };
  const add = (l, value, o = {}) => { assert.ok(!ctl[l], l); const c = { el: {}, value, set: (x) => { c.value = x; }, ...o }; ctl[l] = c; return c; };
  viz({ stage, select: (l, options, x) => add(l, x, { options: options.map((q) => q.value) }), slider: (l, a, b, x, o = {}) => add(l, x, { a, b, o }), toggle: (l, x) => add(l, x, { options: [false, true] }), button: (l, f) => { btn[l] = { f, el: {} }; return btn[l]; }, shareState: (k, a) => { shares[k] = a; }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {} });
  const look = () => { draw(0); const t = read(); assert.ok(!/NaN|undefined|Infinity|null|(?<![\d.])1 times|−0%/.test(t + JSON.stringify(legend)), t); assert.ok(t.length < 330 && t.split('\n').length <= 3, `${t.length}: ${t}`); return t; };
  return { ctl, btn, shares, look, on, legend: () => legend };
}
test('views: every option with every slider end', () => {
  for (const viz of [V.squareCubeViz, V.tallViz, V.eiffelViz]) {
    const r = run(viz); for (const m of r.ctl.show.options) { r.ctl.show.value = m; r.look(); const picks = Object.values(r.ctl).filter((c) => c.options && c !== r.ctl.show && r.on(c)), slides = Object.values(r.ctl).filter((c) => 'a' in c);
      const go = (i) => { if (i < picks.length) { for (const x of picks[i].options) { picks[i].value = x; go(i + 1); } return; } r.look(); const live = slides.filter(r.on); for (let k = 0; k < 2 ** live.length; k++) { live.forEach((s, j) => { s.value = (k >> j) & 1 ? s.b : s.a; }); r.look(); } }; go(0); }
  }
});
test('7.3: one press moves each leg by 1 m, the tower by 2 m; readout and limit speak of one leg', () => {
  const r = run(V.eiffelViz); r.ctl.show.value = 'draw'; assert.match(r.look(), /Each leg is up to 21 m from the moment curve/); const i = M.HOLD[3], before = r.shares.legs.get()[i]; r.btn['each leg 1 m inwards'].f(); near(before - r.shares.legs.get()[i], 1, 1e-4); near(2 * M.JUDGED, 0.4, 1e-12); says('7.3', 'less than 40 cm apart');
});
test('captions, step by step without reset', () => {
  const a = run(V.squareCubeViz), k = a.ctl['enlarged how many times'], slim = a.ctl['length divided by depth']; k.value = 41; assert.match(a.look(), /355 MPa\*\*, just over the 355 MPa/); k.value = 42; assert.match(a.look(), /more than/); slim.value = 30; assert.match(a.look(), /\*\*205 m/); a.ctl['shape and support'].value = 'bar'; assert.match(a.look(), /4,610 m/); slim.value = 5; assert.match(a.look(), /4,610 m/); a.ctl.load.value = 'wind'; assert.match(a.look(), /size sets no limit/);
  a.ctl.show.value = 'bone'; assert.match(a.look(), /\*\*3 times/); const p = Object.entries(a.ctl).find(([l]) => l.startsWith('$p$'))[1]; p.value = 1.5; assert.match(a.look(), /same at every size/); a.ctl['how many times as long'].value = 10; assert.match(a.look(), /Thickness × 31.6/); p.value = 1; a.ctl['share of the weight carried by water (%)'].value = 90; assert.match(a.look(), /\*\*the same\*\*/);
  a.ctl.show.value = 'beasts'; a.ctl['your exponent for the thickness'].value = 0.5; assert.match(a.look(), /keeps the stress level/); a.ctl['the bone is'].value = 'bend'; assert.match(a.look(), /× 0.158/);
  const b = run(V.tallViz); assert.match(b.look(), /61.9 cm/); b.ctl['side of the box (m)'].value = 30; assert.match(b.look(), /6.2 cm/); b.ctl.show.value = 'glass'; b.ctl['windows: share of width and of height (%)'].value = 80; assert.match(b.look(), /1.93 times/); b.ctl['height of the building (m)'].value = 50; assert.match(b.look(), /which is less/); b.ctl.show.value = 'grow'; assert.match(b.look(), /\*\*2.8 times/);
  const c = run(V.eiffelViz); assert.match(c.look(), /\*\*25%/); c.ctl.show.value = 'draw'; assert.match(c.look(), /\*\*67%/); const press = c.btn['bend the legs along the moment curve']; for (const x of [40, 29, 22]) { press.f(); assert.match(c.look(), new RegExp(`\\*\\*${x}%`)); } press.f(); c.look(); if (c.on(press)) { press.f(); c.look(); } assert.ok(!c.on(press)); c.btn['straight legs'].f(); c.ctl['wind on a deck at the top (tonnes)'].value = 100; for (let i = 0; i < 4; i++) press.f(); assert.match(c.look(), /holds at every height/); for (let i = 0; i < 100; i++) press.f(); assert.match(c.look(), /within 10 cm of the moment curve: the rule holds/);
  const saved = c.shares.legs.get(); assert.ok(c.shares.legs.validate(saved)); assert.ok(JSON.stringify(saved).length < 2000); assert.ok(!c.shares.legs.validate([1])); for (const x of ['each leg 1 m inwards', 'each leg 1 m outwards']) for (let i = 0; i < 100; i++) { c.btn[x].f(); } c.look(); assert.ok(c.shares.legs.validate(c.shares.legs.get()));
});
