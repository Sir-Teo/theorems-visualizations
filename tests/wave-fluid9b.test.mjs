import test from 'node:test'; import assert from 'node:assert/strict';
import * as F from '../content/fluid/ch09.shared.js'; import * as B from '../content/fluid/ch09b.model.shared.js';
import * as V from '../content/fluid/ch09b.viz.js';
import { BORES, JUMPS, SINKS, RUSSELL } from '../content/fluid/ch09b.data.shared.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), sum = (a) => a.reduce((x, y) => x + y, 0), G = F.G;
test('second-order shallow-water step: conserves mass, converges to Ritter and Stoker, keeps bore speeds', () => {
  for (const r of [0, 0.1, 0.336, 0.9]) {
    const L1 = (n) => { const R = B.breakDam(r, 0, { n }); near(sum(R.hs.at(-1)), sum(R.hs[0]), 1e-8); return sum(Array.from(R.hs[60], (h, i) => Math.abs(h - F.damAt(R.d, R.xs[i], 60 * R.dt).h) * R.dx)); }, a = L1(400), b = L1(1600);
    assert.ok(a < 0.05 && b < 0.45 * a, `${r}: ${a} ${b}`); if (r) { const R = B.breakDam(r, 0); near(B.frontSpeed(R), R.d.front / R.d.c, 0.003); }
  }
  // the exact bore obeys the speed law printed in the statement
  for (const r of [0.05, 0.4]) { const d = F.dam(1, r); near(d.front, Math.sqrt((G * (d.hm + r) * d.hm) / (2 * r)), 1e-9); }
  near(F.dam(1, 0.336).front / F.dam(1, 0.336).c, 0.9368, 1e-3); near(F.dam(1, 0.13827).hm, 4 / 9, 1e-4); // landmarks quoted by the fact checker; 0.138 is used in the readout
});
test('friction: the thin dry tip feels it, and f near 0.0075 gives the measured dry-bed speeds', () => {
  const s = (r, f) => B.frontSpeed(B.breakDam(r, f)), dry = s(0, 0.0075); assert.ok(dry > 1.36 && dry < 1.45, 'dry ' + dry); near(s(0, 0), 2 - 3 * Math.sqrt(0.002), 0.06); // 0.2% depth contour of Ritter
  assert.ok(1 - s(0.1, 0.02) / s(0.1, 0) < 0.05); assert.ok(1 - s(0, 0.02) / s(0, 0) > 0.3); for (const r of [0, 0.01, 0.02, 0.1, 0.5, 0.9]) assert.ok(s(r, 0.1) > 0.7, 'speed always on the plot');
  for (const r of [0.01, 0.02, 0.05]) assert.ok(1 - s(r, 0.1) / s(r, 0) < 1 - s(0, 0.1) / 2, 'dry tip slowed most');
  const wet = BORES.filter((p) => p[0]), d = wet.map(([r, c]) => c - F.dam(1, r).front / F.dam(1, r).c); assert.equal(BORES.length, 16); near(Math.sqrt(sum(d.map((x) => x * x)) / d.length), 0.036, 0.01);
});
test('one-way wave: each depth keeps its speed until the breaking time, and u − 2√(gh) stays uniform', () => {
  for (const A of [0.4, -0.5]) { const w = B.oneWay(1, A, 8), dx = 0.36, xs = Float64Array.from({ length: 460 }, (_, i) => -30 + (i + 0.5) * dx), T = 0.8 * w.breaks, R = B.flowRun({ h: xs.map(w.h), u: xs.map(w.u), dx, T, frames: 1 }), at = (x) => { const p = (x + 30) / dx - 0.5, i = Math.floor(p); return R.hs[1][i] * (1 - p + i) + R.hs[1][i + 1] * (p - i); };
    for (let x = -15; x <= 15; x += 0.5) near(at(x + w.speed(x) * T), w.h(x), 0.02, 'A ' + A); const z = Array.from(xs, (_, i) => R.us[1][i] - 2 * Math.sqrt(G * R.hs[1][i])); assert.ok(Math.max(...z) - Math.min(...z) < 0.005); }
  near(B.oneWay(1, 0.4, 8).breaks, 6.21, 0.01); near(B.oneWay(1, 0.4, 8).speed(0), 4.85, 0.01);
});
test('channel jump: speed under an imposed depth, wrong Bernoulli depth, measured points', () => {
  const j = F.hydraulicJump(0.05, 3); near(B.jumpSpeed(j.h1, j.u1, j.h2), 0, 1e-12); near(B.ratio(3), j.h2 / j.h1, 1e-12); near(j.loss / j.head1, 0.26, 0.005); const k = F.hydraulicJump(0.05, 5); near(k.loss / k.head1, 0.49, 0.005);
  for (const s of [0.85, 1.2]) { const H = j.h2 * s, V = B.jumpSpeed(j.h1, j.u1, H), u2 = V + ((j.u1 - V) * j.h1) / H; near(j.h1 * (j.u1 - V) ** 2 + (G * j.h1 ** 2) / 2, H * (u2 - V) ** 2 + (G * H * H) / 2, 1e-12); assert.equal(Math.sign(V), s > 1 ? -1 : 1); }
  const y = B.alternate(3); near(y + 9 / (2 * y * y), 1 + 4.5, 1e-9); for (const [f, r] of JUMPS) assert.ok(Math.abs(r - B.ratio(f)) < Math.abs(r - B.alternate(f)));
});
test('kitchen-sink laws: published forms, limits, and how far each misses the measurements', () => {
  const { water, soap, oil } = B.LIQUIDS, Q = 1e-3 / 60; near(B.tensionRadius(Q, water) * 1e3, 26, 2.5); // Bhagat 2018: about 26 mm at 1 L/min
  near(B.tensionRadius(1e-7, water) / (0.2705 * (1000 * 1e-21 / (water.nu * water.gamma)) ** 0.25), 1, 0.01); near(((5.78 * water.gamma ** 2) / (water.nu * 1e6 * G)) * 1e6, 3058, 10); near(((5.78 * oil.gamma ** 2) / (oil.nu * oil.rho ** 2 * G)) * 1e6, 5.8, 0.1); // critical flows in their Table 1
  const q = 5.78 * oil.gamma ** 2 / (oil.nu * oil.rho ** 2 * G) / 2e-5, R = B.tensionRadius(2e-5, oil) / (0.2705 * (oil.rho * 8e-15 / (oil.nu * oil.gamma)) ** 0.25); near(R ** 8 / q + 2 * R ** 4 - 2, 0, 1e-9); // their eq. 3.5
  const rm = B.gravityRadius(Q, water, 3e-3), H = B.outer(Q, water.nu, rm, 3e-3); near((rm * G * H * H) / Q ** 2, (0.01676 * Q) / (water.nu * rm ** 3), 0.002 * (rm * G * H * H) / Q ** 2); // Watson 1964, small-jet limit
  near(B.film(Q, water.nu, 0.02).h, (3.8 * water.nu * 4e-4) / Q, 1e-7);
  const miss = (k, f) => Math.sqrt(sum(SINKS[k].map(([a, r]) => ((f(a * 1e-6) * 1e3) / r - 1) ** 2)) / SINKS[k].length), t = (k) => miss(k, (a) => B.tensionRadius(a, B.LIQUIDS[k])), g = (k, h) => miss(k, (a) => B.gravityRadius(a, B.LIQUIDS[k], h));
  assert.ok(t('water') < g('water', 3.8e-3)); assert.ok(g('oil', 1.4e-3) < t('oil')); near(g('water', 4.6e-3), t('water'), 0.01); near(t('water'), 0.1, 0.01); assert.ok(soap.gamma < water.gamma);
});
test('overtaking in metres: solves the KdV equation of the statement, shifts, mass, and the middle height', () => {
  const h = 0.1, a = 0.04, b = 0.013, S = B.overtake(a, b, h), c0 = Math.sqrt(G * h), e = (x, t) => S.eta(x - c0 * t, t), dx = 0.004, dt = 0.002;
  for (const [x, t] of [[0.05, 0.1], [-0.4, -0.5], [1.2, 0.9]]) { const n = e(x, t), nx = (e(x + dx, t) - e(x - dx, t)) / (2 * dx), n3 = (e(x + 2 * dx, t) - 2 * e(x + dx, t) + 2 * e(x - dx, t) - e(x - 2 * dx, t)) / (2 * dx ** 3), nt = (e(x, t + dt) - e(x, t - dt)) / (2 * dt); near(nt + c0 * nx + ((3 * c0) / (2 * h)) * n * nx + ((c0 * h * h) / 6) * n3, 0, 2e-4); }
  near(S.eta(0, 0), a - b, 1e-10); near(S.shift[0] / h, 2.365, 0.002); near(S.shift[1] / h, -4.148, 0.002);
  const mass = (t) => sum(Array.from({ length: 8001 }, (_, i) => S.eta(-8 + i * 0.002, t) * 0.002)), one = (z) => 4 * Math.sqrt((z * h ** 3) / 3); near(mass(0), one(a) + one(b), 1e-6); near(mass(9), mass(0), 1e-6);
  for (const s of [-1, 1]) for (const i of [0, 1]) { const x = S.v[i] * s * 25 + (s * S.shift[i]) / 2; near(S.eta(x, s * 25), [a, b][i], 1e-4); } // crests at the drawn guide lines
  const w = B.solitary(a, h); near(w.K, Math.sqrt((3 * a) / (4 * h ** 3)), 1e-9); near(w.c, c0 * 1.2, 1e-9);
  const crests = (r) => { const Z = B.overtake(0.04, 0.04 / r, h), v = (x) => Z.eta(x, 0); let n = 0; for (let x = -1; x < 1; x += 1e-3) if (v(x) > v(x - 1e-3) && v(x) >= v(x + 1e-3)) n++; return n; }; assert.equal(crests(2.5), 2); assert.equal(crests(3.1), 1); assert.equal(crests(2.8), 2);
});
test('Russell’s table: 29 rows, errors quoted in the text', () => {
  assert.equal(RUSSELL.length, 29); const IN = 0.0254, FT = 0.3048, rms = (f) => 100 * Math.sqrt(sum(RUSSELL.map(([A, k, u]) => (f((A - k) * IN, k * IN) / (u * FT) - 1) ** 2)) / 29);
  near(rms((h, a) => Math.sqrt(G * (h + a))), 1.8, 0.06); near(rms((h, a) => Math.sqrt(G * h) * (1 + a / (2 * h))), 1.8, 0.06); near(rms((h) => Math.sqrt(G * h)), 6.2, 0.06);
});
test('ring: agrees with the shared solver, conserves ∫u², returns near time 30, sooner with more dispersion', () => {
  const S = B.ring(0.022, 128, 1e-3), Z = F.recurrence(), T = Math.round(3.6 / Math.PI / 1e-3); for (let i = 0; i < T; i++) S.step(); S.values().forEach((u, i) => near(u, Z.frames.at(-1)[2 * i], 0.02));
  const back = (d, w = 128, dt = 1e-3) => { const R = B.ring(d, w, dt); let b = [0, 0]; for (let i = 0; i < (36 / Math.PI) / dt; i++) { R.step(); const t = R.time * Math.PI, s = R.shares(1)[0]; if (t > 6 && s > b[1]) b = [t, s]; } near(2 * R.total(), 1, 2e-3); return b; };
  const a = back(0.022), f = back(0.022, 256, 5e-4); near(a[0], 30, 0.2); near(a[1], 0.857, 0.003); near(f[1], a[1], 0.002); near(back(0.05)[0], 13.1, 0.2); near(back(0.08)[0], 8, 0.2);
});
test('claim 1 as printed in the sink readout: the sum is 1 at the law’s own radius and follows the paper’s definitions', () => {
  const [C1, C2, f0] = [0.6137, 0.4755, 1.402]; // Watson's profile integrals as used by Bhagat, Wilson & Linden 2020
  for (const L of Object.values(B.LIQUIDS)) for (const Q of [2e-6, 1e-5, 3e-5]) {
    const R = B.tensionRadius(Q, L); near(B.claimOne(Q, L, R).sum, 1, 1e-9); assert.ok(B.claimOne(Q, L, 1.1 * R).sum > 1.4 && B.claimOne(Q, L, 0.9 * R).sum < 0.7);
    const us = (h) => Q / (2 * Math.PI * C1 * R * h), h = (f0 * L.nu * 2 * Math.PI * C1 * R * R) / Q, We = (C2 * L.rho * us(h) ** 2 * h) / L.gamma, Fr2 = (2 * C2 * us(h) ** 2) / (G * h), one = B.claimOne(Q, L, R); assert.ok(Math.abs(We / one.We - 1) < 0.11 && Math.abs(Fr2 / one.Fr2 - 1) < 0.24); // their rounded 0.2705 is 2.5% below what these integrals give
  }
});
test('comparison sentences of the dam break: frictionless front within one cell on a wet bed, ahead of the ideal tip only in the first cells', () => {
  for (const r of [0, 0.01, 0.02, 0.1, 0.3, 0.6, 0.9]) { const R = B.breakDam(r, 0); R.front.forEach((x, i) => { const lag = R.d.front * i * R.dt - x; if (x >= 0.6) assert.ok(r ? Math.abs(lag) < R.dx : lag > 0, `${r} ${x} ${lag}`); }); }
});
/** Run a view without a browser: returns the readout after setting controls (by the start of their label) and the time. */
const reader = (view) => { const ctl = {}, stages = []; let draw, read; const add = (label, value, o = {}) => (ctl[label] = { value, el: {}, set(x) { this.value = x; o.onChange?.(x); } });
  view({ select: (l, _, x, o) => add(l, x, o), slider: (l, a, b, x, o) => add(l, x, o), stage: () => { const s = { el: { style: {} }, bounds: {}, view: null }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'setView') t.view = a; }) }); }, legend() {}, animate: (f) => { draw = f; }, readout: (f) => { read = f; } });
  return (set, t) => { for (const [k, x] of Object.entries(set)) ctl[Object.keys(ctl).find((l) => l.startsWith(k))].set(x); draw(t); return Object.assign(new String(read()), { stages }); }; };
test('readouts stay true at the edges', () => {
  let r = reader(V.shallowViz); const dam = (tail, bed, t) => String(r({ show: 'dam', 'water in': tail, bed }, t));
  for (const [a, f] of [[0, 0], [0, 0.1], [0.9, 0.1]]) assert.match(dam(a, f, 0), /Too early/); assert.match(dam(0.9, 0.1, 9), /no visible difference/); assert.match(dam(0.5, 0.0025, 9), /no visible difference/); assert.match(dam(0.1, 0.1, 9), /holds it back/); assert.match(dam(0, 0.02, 9), /holds the thin water back/); assert.match(dam(0.01, 0, 9), /within one cell/);
  const hump = (A, t) => String(r({ show: 'hump', 'wave h': A }, t)); assert.match(hump(0.6, 1), /moves at \*\*5\.62 m\/s\*\* until a bore/); assert.match(hump(0.6, 9), /now \*\*1\.38 m\*\* deep and slower/); assert.match(hump(-0.5, 9), /now \*\*0\.701 m\*\* deep and faster/); assert.match(hump(0.1, 9), /1\.1 m deep, moves at/); assert.doesNotMatch(hump(0.05, 9), /until/);
  r = reader(V.jumpViz); const jump = (f) => String(r({ show: 'channel', 'incoming F': f }, 5)); assert.match(jump(1), /exactly as fast/); assert.match(jump(0.95), /slower than its own/); assert.match(jump(1.05), /Balanced depth after/);
  r = reader(V.solitonViz); const { stages } = r({ show: 'pass', taller: 0.1, lower: 0.9 }, 5), top = stages[0].view[1][1]; assert.ok(top > 0.019, 'the simple sum fits: ' + top);
});
