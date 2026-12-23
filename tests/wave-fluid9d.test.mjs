import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../content/fluid/ch09.shared.js';
import * as D from '../content/fluid/ch09d.model.shared.js';
import { SAJBEN, DIFFUSER, ARGON_DATA, CARPETS, JETS } from '../content/fluid/ch09d.data.shared.js';
import { steepenViz, boomViz, shockViz, nozzleViz } from '../content/fluid/ch09d.viz.js';
import part from '../content/fluid/ch09-d.js';
import syllabus from '../content/fluid/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = (n) => { const i = part.items.find((q) => q.num === n); return [i.statement, i.idea, i.caption, i.scope].join('\n'); };

test('items follow the syllabus', () => {
  const plan = syllabus.chapters.find((c) => c.n === 9).items; for (const i of part.items) { const p = plan.find((q) => q.num === i.num); assert.equal(i.name, p.name); assert.equal(i.kind, p.kind); for (const d of p.deps) assert.ok(i.deps.includes(d), d); }
});
test('Cole–Hopf solutions solve Burgers’ equation', () => {
  for (const x of [1, 3, 3.3]) near(D.coleHopf(D.WAVES.sine, x, 2, 0.01), F.burgers(x, 2, 0.01, 8000), 1e-8);
  const res = (u, x, t, nu, h = 2e-3) => (u(x, t + h) - u(x, t - h)) / (2 * h) + (u(x, t) * (u(x + h, t) - u(x - h, t))) / (2 * h) - (nu * (u(x + h, t) - 2 * u(x, t) + u(x - h, t))) / h ** 2;
  for (const [x, t] of [[0.5, 0.5], [1.6, 1.5], [2.4, 3]]) near(res((a, b) => D.coleHopf(D.WAVES.pulse, a, b, 0.1, 2000), x, t, 0.1), 0, 1e-3);
  for (const [a, b] of [[1.6, 0.4], [0.4, 1.6]]) for (const [x, t] of [[0.2, 0.5], [2, 2]]) near(res((p, q) => D.stepWave(p, q, a, b, 0.1), x, t, 0.1), 0, 1e-3);
  for (const x of [2.5, 3, 3.3]) near(D.stepWave(x, 3, 1.6, 0.4, 0.05), F.steadyShock(x, 3, 1.6, 0.4, 0.05), 2e-3); near(D.stepWave(-3, 0.01, 1.6, 0.4, 0.01), 1.6, 1e-9); near(D.stepWave(2, 4, 0, 2, 0.01), 0.5, 0.03);
});
test('equal areas, breaking time and shock thickness', () => {
  let m = 0; for (let x = -3; x < 3; x += 1e-3) m = Math.max(m, -(D.WAVES.pulse.f(x + 1e-4) - D.WAVES.pulse.f(x - 1e-4)) / 2e-4); near(1 / m, D.WAVES.pulse.breaks, 1e-4);
  for (const t of [1.5, 3, 6]) { const q = D.equalArea(D.WAVES.pulse, t), r = q; near(q.l + t * q.ul, q.x, 1e-6); near(q.r + t * q.ur, q.x, 1e-6);
    let A = 0; const n = 20000; for (let i = 0; i < n; i++) { const s = r.l + ((i + 0.5) / n) * (r.r - r.l), u = D.WAVES.pulse.f(s); A += (s + t * u - q.x) * (D.WAVES.pulse.f(s + (r.r - r.l) / 2 / n) - D.WAVES.pulse.f(s - (r.r - r.l) / 2 / n)); } near(A, 0, 1e-5, 'areas'); // signed area between fold and cut
    const u = (x) => D.coleHopf(D.WAVES.pulse, x, t, 0.004, 2000) - (q.ul + q.ur) / 2; assert.ok(u(q.x - 0.02) > 0 && u(q.x + 0.02) < 0, `shock at ${q.x}`); }
  assert.equal(D.equalArea(D.WAVES.sine, 0.9), null); const e = D.equalArea(D.WAVES.pulse, 3), f = D.equalArea(D.WAVES.pulse, 3.001); near((f.x - e.x) / 0.001, (e.ul + e.ur) / 2, 1e-3);
  const nu = 0.05, d = 1.2, s = (x) => F.steadyShock(x, 0, 1.6, 0.4, nu); near(d / ((s(-1e-4) - s(1e-4)) / 2e-4), (8 * nu) / d, 1e-6); let loss = 0; for (let x = -4; x < 4; x += 1e-3) loss += nu * ((s(x + 1e-4) - s(x - 1e-4)) / 2e-4) ** 2 * 1e-3; near(loss, d ** 3 / 12, 1e-5);
});
test('argon: theory against measured thickness, as the text says', () => {
  const err = ARGON_DATA.map(([M, q]) => D.shockThickness(M) * q - 1); assert.ok(Math.abs(err[0]) < 0.0125 && Math.abs(err[1]) < 0.0125); near(err[3], -0.1, 0.01); near(D.breakingDistance(120), 230, 5); near(D.breakingDistance(160), 2.3, 0.05); assert.match(text('9.12'), /230 m at 120 dB, but after 2\.3 m at 160 dB/);
});
test('boom: published angles, delay, cut-off, measured strips', () => {
  for (const [M, a] of [[1.25, 53.13], [1.5, 41.81], [2, 30], [3, 19.47]]) near(F.machAngle(M) / F.RAD, a, 0.005);
  const h = JETS.Concorde[1] * D.FOOT, d = D.boomDelay(2, h, D.isaSound(h)); near(d.time, 46.5, 0.2); near(d.ahead, 27450, 60); near(D.isaSound(0), 340.294, 0.01); near(D.isaSound(15000), 295.07, 0.01); near(D.cutoff(12000), 1.1533, 1e-3); assert.equal(D.boomDelay(0.9, h, 300), null);
  for (const [M, k, w] of CARPETS) near((2 * D.carpet(M, k * 1000 * D.FOOT)) / (w * D.NMI), 1, 0.15);
  near(D.carpet(2, 15000, 200) / D.carpet(2, 15000, 6000), 1, 1e-3); assert.equal(D.carpet(1.1, 12000), 0);
  const T = D.landing(2, 15000), a = D.boomRay(2, 15000, T * 0.99999, false, 400), b = D.boomRay(2, 15000, T * 1.001); assert.ok(a.lands && !b.lands); near(a.pts.at(-1)[0] / D.carpet(2, 15000), 1, 0.02); assert.equal(D.landing(1.1, 12000), 0); assert.ok(D.boomRay(1.1, 12000, 0).low > 0);
});
test('signature: no false spikes where it dies away, and a steady count of shocks', () => {
  for (const r of [1, 2, 10, 30]) { const z = D.aged(D.age(r), -1.7, 0.7, 4800), pk = Math.max(...z.map((q) => q[1])); near(D.fronts(r).peak / pk, 1, 0.005); for (const [y, p] of z) if (y > 0.3 || y < -1.31) assert.ok(Math.abs(p) < 0.02 * pk, `spike at r ${r}, y ${y}`); }
  const counts = []; for (let e = 0; e <= Math.log10(3000); e += 0.01) counts.push([10 ** e, D.fronts(10 ** e).count]); const turn = counts.findLast((q) => q[1] === 7)[0]; assert.ok(turn > 7);
  for (let i = 1; i < counts.length; i++) { const [r, n] = counts[i], d = n - counts[i - 1][1]; assert.ok(r < 7 ? d >= 0 : d <= 0, `count ${n} at ${r}`); assert.ok(n >= 2); }
});
test('signature: ageing keeps the area and ends as an N-wave', () => {
  const S = D.SIGN, H = (y) => (S.H(y + 1e-5) - S.H(y - 1e-5)) / 2e-5; for (const y of [-0.9, -0.5, -0.1]) near(H(y), S.f(y), 1e-5);
  const peak = (r) => { const s = D.age(r), n = D.nWave(s).half, z = D.aged(s, -1.2 - n, 0.2 + n, 1500, 2000); near(z.reduce((q, p) => q + p[1], 0) * (z[1][0] - z[0][0]), 0, 0.01); const w = z.filter((q) => Math.abs(q[1]) > 1e-9); return { p: Math.max(...z.map((q) => q[1])) / Math.sqrt(r), len: w.at(-1)[0] - w[0][0] }; };
  const a = peak(3000), b = peak(48000); near(Math.log(b.p / a.p) / Math.log(16), -0.75, 0.02); near(Math.log(b.len / a.len) / Math.log(16), 0.25, 0.03);
});
test('shock relations: NACA 1135 table, conserved fluxes, one way only', () => {
  for (const [M, m2, p, r, T, pt] of [[1.5, 0.7011, 2.458, 1.862, 1.32, 0.9298], [2, 0.5774, 4.5, 2.667, 1.688, 0.7209], [3, 0.4752, 10.33, 3.857, 2.679, 0.3283]]) { const n = F.normalShock(M); near(n.M2, m2, 1e-4); near(n.p, p, 5e-3); near(n.r, r, 1e-3); near(n.T, T, 1e-3); near(n.total, pt, 1e-4); }
  for (const g of [1.4, 5 / 3]) for (const M of [0.7, 1.3, 4]) { const n = F.normalShock(M, g), q = D.guess(M, n.r, g); near(q.p, n.p, 1e-9); near(q.energy, 1, 1e-12); near(D.hugoniot(1 / n.r, g), n.p, 1e-9); near((g / (g - 1)) * (n.T - 1), 0.5 * (n.p - 1) * (1 + 1 / n.r), 1e-9); if (M > 1) assert.ok(n.s > 0 && n.p > D.isentrope(1 / n.r, g)); else assert.ok(n.s < 0); }
  near(D.dragged(5), 1.661, 1e-3); near(D.dragged(3), 1.358, 1e-3); near(D.dragged(1), 0, 1e-12);
  assert.ok(Math.abs(D.guess(3, 2).energy - 1) > 0.1); const n = F.normalShock(1.01); near(n.s / ((2.4 / (12 * 1.96)) * (n.p - 1) ** 3), 1, 0.05);
});
test('nozzle: NASA analytic case, jets, and Sajben’s duct', () => {
  const area = (x) => (x < 5 ? 1.75 - 0.75 * Math.cos((0.2 * x - 1) * Math.PI) : 1.25 - 0.25 * Math.cos((0.2 * x - 1) * Math.PI)), n = F.nozzle((s) => area(10 * s), 0.5, 0.75); near(10 * n.shock, 7.5623, 1e-4); near(n.strength.M2, 0.66494, 1e-5);
  const k = F.nozzle(D.nozzleShape(1.5), 0.4, 1); near(k.sub, 0.8805, 1e-4); near(k.atExit, 0.6157, 1e-4); near(k.design, 0.1602, 1e-4); near(F.isentropic(1).p, 0.528, 5e-4); near(F.nozzle(D.nozzleShape(1.797), 0.4, 1).atExit, 1 / 1.81, 1e-3);
  near(D.prandtlMeyer(2) / F.RAD, 26.38, 0.01); const s = D.plume(3, 1, 1 / (1 / F.normalShock(3 * Math.sin(37.76 * F.RAD)).p)); near(s.turn / F.RAD, 20, 0.05); near(s.M2, 1.994, 0.01); const f = D.plume(2, F.isentropic(2).p, F.isentropic(3).p); near(f.M2, 3, 1e-9); near(f.turn / F.RAD, 49.76 - 26.38, 0.02);
  const T = DIFFUSER, roof = (x) => { const i = Math.max(1, T.findIndex((q) => q[0] > Math.min(x, 8.649))); return F.lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); };
  for (const [r, at, M, low, Mm] of [['weak', 2.52, 1.437, 0.409, 1.21], ['strong', 3.88, 1.673, 0.347, 1.33]]) { const e = SAJBEN[r].exit, xs = F.nozzle((q) => roof(q * 12.65 - 4), 4 / 12.65, e).shock * 12.65 - 4, d = D.placedShock(roof, 8.65, xs); near(xs, at, 0.01); near(d.M, M, 0.002); near(d.exit, e, 1e-4); const m = Math.min(...SAJBEN[r].top.map((q) => q[1])); near(m, low, 5e-4); near(Math.sqrt(5 * (m ** (-1 / 3.5) - 1)), Mm, 0.006); assert.ok(text('9.15').includes(at.toFixed(2))); }
  for (let i = 0; i < 37; i++) if (SAJBEN.weak.top[i][0] < 1.14) near(SAJBEN.weak.top[i][1], SAJBEN.strong.top[i][1], 0.004); // same pressures upstream: choked
});
/* Runs the views without a browser, to test what the readouts say. */
function run(fn) {
  const controls = [], log = []; let frame, readout; const add = (label, value) => { const c = { label, value, el: { hidden: false } }; controls.push(c); return c; };
  const stage = (o) => { const s = { el: { style: {} }, xr: o.x || [0, 1], yr: o.y || [0, 1], width: 580, bounds: true, setView: (x, y) => { s.xr = x; s.yr = y; }, clip: (f) => f() }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { log.push([o.title, k, a, s.xr, s.yr]); }) }); };
  fn({ stage, select: (l, o, d) => add(l, d), slider: (l, a, b, d) => add(l, d), toggle: add, soundButton: add, legend() {}, animate: (f) => { frame = f; }, readout: (f) => { readout = f; }, mix: (a) => a, rng: () => Math.random, sci: (x, p) => x.toExponential(p - 1) });
  return { log, set: (l, x, n = 0) => { controls.filter((c) => c.label === l)[n].value = x; }, at: (t) => { log.length = 0; frame(t); return readout(); } };
}
test('9.12 readouts: one verdict per run, losses only when the shock is finished', () => {
  const s = run(steepenViz), at = (k, nu, t) => { s.set('start', k); s.set('viscosity ν', nu); return s.at((t / (k === 'sine' ? 4 : 6)) * 15); };
  assert.match(at('sine', 1, 0.95), /less steep than at the start/); assert.match(at('sine', 0.03, 0.8), /steepens the falling side/);
  for (const [k, nu, none] of [['sine', 0.3, true], ['sine', 0.03, false], ['pulse', 0.1, true], ['pulse', 0.03, false]]) for (const t of [1.35, 1.6, 2, 3, 3.9]) assert.equal(/no shock forms/.test(at(k, nu, t)), none, `${k} ${nu} ${t}`);
  s.set('show', 'steps'); assert.match(s.at(1), /Once formed it will destroy/); assert.match(s.at(9), /It destroys/);
  const nu = 0.06, t = (40 * nu) / 1.44; let loss = 0; for (let x = -8; x < 12; x += 2e-3) loss += nu * ((D.stepWave(x + 1e-4, t, 1.6, 0.4, nu) - D.stepWave(x - 1e-4, t, 1.6, 0.4, nu)) / 2e-4) ** 2 * 2e-3; near(loss / (1.2 ** 3 / 12), 1, 0.02);
});
test('9.13 view: sound below Mach 1 fills the picture, the strip stays on the chart', () => {
  const s = run(boomViz); for (const M of [0.3, 0.7, 0.9, 0.95]) for (const t of [0, 6.5, 14]) { s.set('Mach number', M); s.at(t); const c = s.log.filter((q) => q[0] === 'From the side' && q[1] === 'circle').map((q) => q[2]); assert.ok(Math.max(...c.map(([x, , r]) => x + r)) > 2.7, `front at Mach ${M}`); assert.ok(c.length < 120); }
  s.set('show', 'carpet'); s.set('altitude (km)', 5, 1); s.set('Mach number', 3, 1); s.at(1); const dot = s.log.find((q) => q[1] === 'dot' && q[2][2].color === 'gold'); assert.ok(dot[2][1] > 10 && dot[2][1] < 11.5);
  s.set('show', 'nwave'); s.set('distance (aircraft lengths)', 1); assert.match(s.at(1), /^At one aircraft length .*reference/);
});
test('9.14 readouts: a real solution only at the two densities, small losses in full', () => {
  const s = run(shockViz); s.set('guess the density yourself', true); for (const M of [1, 1.05, 1.1, 1.5, 3, 5]) { s.set('Mach number ahead', M); const hits = []; for (let i = 0; i <= 100; i++) { s.set('density behind ÷ ahead', 1 + i / 20); if (/real solution/.test(s.at(1))) hits.push(1 + i / 20); } assert.equal(hits.length, M === 1 ? 1 : 2, `${M}: ${hits}`); }
  s.set('guess the density yourself', false); s.set('Mach number ahead', 1.05); assert.match(s.at(1), /falls by only \*\*0\.0147%/);
  s.set('stand in the still gas', true); s.set('Mach number ahead', 5); for (let t = 0; t < 12; t += 0.2) { assert.match(s.at(t), /relative to the shock: \*\*0\.415.*\n.*Mach \*\*1\.66/); const line = s.log.find((q) => q[1] === 'line')[2][0]; for (const q of s.log) if (q[1] === 'arrow' && q[2][4].color === 'ink') assert.ok(Math.min(q[2][0], q[2][2]) > line && Math.max(q[2][0], q[2][2]) < 10); }
  s.set('show', 'ratios'); s.set('gas', 'argon'); s.set('Mach number ahead', 0.5, 1); s.at(1); for (const q of s.log) if (q[1] === 'dot') assert.ok(q[2][0] > q[3][0] && q[2][1] > q[4][0] && q[2][1] < q[4][1]);
});
test('9.15 readouts: the design point can be reached, losses are named only at the real shock', () => {
  const s = run(nozzleViz); for (let e = 1.1; e < 4.01; e += 0.05) { s.set('exit area ÷ throat area', e); const k = F.nozzle(D.nozzleShape(e), 0.4, 1).design, near = 0.02 + Math.round((k - 0.02) / 0.005) * 0.005; s.set('outside pressure ÷ reservoir pressure', near); assert.match(s.at(5), /The design point/, `area ${e}`); }
  s.set('show', 'real'); s.set('shock in the model', 'hand'); s.set('test run', 'strong'); for (const [x, say] of [[0.2, /too weak/], [1.35, /too weak/], [2.1, /friction and separated flow/], [5, /too strong/]]) { s.set('shock position (throat heights)', x); assert.match(s.at(5), say); }
});
