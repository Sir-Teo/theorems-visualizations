// GEO6 models: every closed form is checked against its governing equations, limits or an independent calculation.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../content/geo/ch06.shared.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b} (±${tol})`);
const d1 = (F, x, h) => (F(x + h) - F(x - h)) / (2 * h);

test('Poincaré wave satisfies the linear rotating shallow-water equations in both hemispheres', () => {
  for (const f of [1e-4, -1.2e-4]) for (const lambda of [2e5, 3e6, 3e7]) {
    const H = 4000, c = Math.sqrt(W.G * H), k = W.TAU / lambda, p = { f, c, k, H, a: 1 }, at = (x, t) => W.poincareField(p, x, t);
    for (const [x, t] of [[1.3e4, 700], [2.2e5, 9100]]) {
      const hx = lambda * 1e-4, ht = 2, q = at(x, t), D = (key, v) => (v === 't' ? d1((s) => at(x, s)[key], t, ht) : d1((s) => at(s, t)[key], x, hx)), s = Math.abs(q.u) + Math.abs(q.v) + 1e-9;
      near(D('u', 't') - f * q.v, -W.G * D('eta', 'x'), 2e-6 * Math.max(1e-4, k * c) * 1e2 * s + 1e-12);
      near(D('v', 't') + f * q.u, 0, 1e-8 * s + 1e-12); near(D('eta', 't'), -H * D('u', 'x'), 1e-4 * k * c);
      near(D('X', 't'), q.u, 1e-4 * s); near(D('Y', 't'), q.v, 1e-4 * s);
    }
    const r = W.poincare(p); near(r.phase * r.group, c * c, 1e-6 * c * c); assert.ok(r.w > Math.abs(f) && r.group < c && r.phase > c);
    // Energy ratio from the field itself, averaged over one wavelength.
    let K = 0, P = 0; for (let j = 0; j < 64; j++) { const q = at((lambda * j) / 64, 0); K += H * (q.u ** 2 + q.v ** 2); P += W.G * q.eta ** 2; } near(K / P, r.energy, 1e-9 * r.energy);
  }
});
test('released hump: exact modes solve the equations, conserve PV and leave the balanced remainder', () => {
  const m = W.humpModes(0.8, 40), at = (x, t) => W.hump(m, x, t);
  near(at(0, 0).eta, 1, 1e-9); near(at(1, 0).eta, Math.exp(-1 / 0.64), 1e-9);
  for (const [x, t] of [[0.4, 1.1], [2.5, 4]]) {
    const h = 1e-4, q = at(x, t), D = (key, v) => (v === 't' ? d1((s) => at(x, s)[key], t, h) : d1((s) => at(s, t)[key], x, h));
    near(D('u', 't') - q.v, -D('eta', 'x'), 1e-6); near(D('v', 't') + q.u, 0, 1e-6); near(D('eta', 't'), -D('u', 'x'), 1e-6);
    near(D('v', 'x') - q.eta, -Math.exp(-((x / 0.8) ** 2)), 1e-6, 'potential vorticity');
  }
  const h = 1e-3, r = (x) => at(x, 0).rest; near((r(0.7 + h) - 2 * r(0.7) + r(0.7 - h)) / h ** 2 - r(0.7), -Math.exp(-((0.7 / 0.8) ** 2)), 1e-5, 'adjusted state');
  const flat = W.hump(m, 5, 5, 0); near(flat.eta, 0.5 * (1 + Math.exp(-((10 / 0.8) ** 2))), 1e-6, 'd’Alembert without rotation');
});
test('Kelvin waves: momentum balance, trapping side and equatorial direction', () => {
  const bump = (x) => Math.exp(-((x / 3e5) ** 2)), c = 2.5;
  for (const f of [1e-4, -1e-4]) for (const dir of [1, -1]) {
    const F = (x, y, t) => W.coastalKelvin({ f, c, dir }, bump, x, y, t), u = (x, y, t) => ((dir * W.G) / c) * F(x, y, t), x = 1e5, y = 1.5e4, t = 2e4;
    near(d1((s) => u(x, y, s), t, 5), -W.G * d1((s) => F(s, y, t), x, 20), 1e-10); near(f * u(x, y, t), -W.G * d1((s) => F(x, s, t), y, 1), 1e-8);
    assert.equal(F(0, 2e4, 0) < F(0, 0, 0), dir === Math.sign(f));
  }
  assert.ok(W.equatorialKelvin({ c, dir: 1 }, bump, 0, 3e5, 0) < 1 && W.equatorialKelvin({ c, dir: -1 }, bump, 0, 3e5, 0) > 1);
  near(W.equatorialKelvin({ c, dir: 1 }, bump, 0, Math.sqrt((2 * c) / W.beta(0)), 0), Math.exp(-1), 1e-12); near(Math.sqrt((2 * c) / W.beta(0)) / 1e3, 467, 1);
});
test('Matsuno branches are roots, and the spurious n = 0 root is absent', () => {
  for (const n of [1, 2, 3]) for (const k of [-4, -1.3, 0, 0.7, 3]) for (const w of Object.values(W.matsuno(n, k))) if (Math.abs(w) > 1e-9) near(w * w - k * k - k / w, 2 * n + 1, 1e-8);
  for (const k of [-3, 0, 2]) { const { mixed: w } = W.matsuno(0, k); near(w * w - k * k - k / w, 1, 1e-9); near((w - k) * w, 1, 1e-9); }
  const k = -0.01, r = W.matsuno(1, k).rossby; near(r / k, -1 / 3, 1e-4, 'long Rossby waves travel west at c/3');
  let lo = 9, hi = 0; for (let q = -4; q < 4; q += 0.001) { const m = W.matsuno(1, q); lo = Math.min(lo, m.gravity); if (q < 0) hi = Math.max(hi, m.rossby); } near(lo, 1.7071, 1e-4); near(hi, 0.2929, 1e-4);
});
test('equatorial mode shapes solve the three shallow-water equations', () => {
  for (const [kind, k] of [['Kelvin', 0.8], ['mixed', -1], ['mixed', 1.2], ['gravity', 0.6], ['westGravity', 0.6], ['rossby', -1.4]]) { const { w, U, V, P } = W.equatorialMode(kind, k); for (const y of [-1.7, 0.3, 1.1]) { near(-w * U(y) - y * V(y), -k * P(y), 1e-9); near(w * V(y) + y * U(y), -d1(P, y, 1e-5), 1e-8); near(-w * P(y) + k * U(y) + d1(V, y, 1e-5), 0, 1e-8); } }
});
test('Rossby dispersion solves the vorticity equation; group velocity is its gradient; signs', () => {
  const b = 1.6e-11;
  for (const [k, l, F, U] of [[-3e-6, 1e-6, 0, 0], [2e-6, 2e-6, 0, 20], [-5e-5, 2e-5, 1 / 28e3 ** 2, 0]]) {
    const r = W.rossby({ b, k, l, F, U }), h = Math.abs(k) * 1e-5; near((r.w - U * k) * (k * k + l * l + F) + b * k, 0, 1e-20 + Math.abs(b * k) * 1e-12);
    near(r.groupX, d1((q) => W.rossby({ b, k: q, l, F, U }).w, k, h), 1e-5 * (Math.abs(r.groupX) + U + 1e-3)); near(r.groupY, d1((q) => W.rossby({ b, k, l: q, F, U }).w, l, h), 1e-5 * (Math.abs(r.groupY) + 1e-3)); assert.ok(r.phase < U);
  }
  const Ld = 28e3, F = 1 / Ld ** 2, w = 0.3 * b * Ld, q = W.rossbyRoots({ b, w, F }); near(q.long * q.short, F, F * 1e-12);
  assert.ok(W.rossby({ b, k: q.long, F }).groupX < 0 && W.rossby({ b, k: q.short, F }).groupX > 0); assert.equal(W.rossbyRoots({ b, w: 0.51 * b * Ld, F }), null);
  near(W.rossby({ b: W.beta(40), k: 1, U: 0 }).phase, -W.beta(40), 1e-20); near((W.TAU * Math.sqrt(30 / W.beta(40))) / 1e3, 8225, 15, 'Rhines example, about 8200 km');
});
test('packets: superposition solves the equation, energy moves at the group velocity, the wall holds ψ = 0', () => {
  const m = W.rossbyPacket(2.2, 0.15), centre = (t) => { let a = 0, s = 0; for (let x = -150; x <= 150; x += 0.5) { const [p, q] = W.packetField(m, x, t), e = p * p + q * q; a += e * x; s += e; } return a / s; };
  const cg = (2.2 ** 2 - 1) / (1 + 2.2 ** 2) ** 2; near(centre(200) / 200, cg, 0.004); assert.ok(cg > 0);
  const psi = (x, t) => W.packetField(m, x, t)[0], h = 1e-2, x = 3, t = 20, q = (T) => (psi(x + h, T) - 2 * psi(x, T) + psi(x - h, T)) / h ** 2 - psi(x, T); near(d1(q, t, 1e-2), -d1((s) => psi(s, t), x, 1e-3), 1e-4);
  const wall = W.wallPacket(0.5, 0.05, 40); for (const T of [0, 30, 90, 200]) near(W.wallField(wall, 0, T).psi, 0, 1e-12);
  const peak = (key, T) => { let best = [0, 0]; for (let s = 0; s < 80; s += 0.25) { const z = Math.hypot(...W.wallField(wall, s, T)[key]); if (z > best[0]) best = [z, s]; } return best; };
  near(peak('inc', 40)[1], 40 - 0.48 * 40, 1.5); const late = peak('ref', 200); near(late[1], 0.12 * (200 - 40 / 0.48), 2.5); near(late[0], 1, 0.12, 'streamfunction amplitude is unchanged');
});
test('internal-wave beams: Bessel values, inviscid and far limits, table, angles', () => {
  near(W.besselJ1(1), 0.4400505857, 1e-9); near(W.besselJ1(10), 0.0434727462, 1e-9); near(W.besselJ1(38), Math.sqrt(2 / (Math.PI * 38)) * (Math.cos(38 - 0.75 * Math.PI) - (3 / 304) * Math.sin(38 - 0.75 * Math.PI)), 1e-4);
  const [a, b] = W.beamProfile(1e-4, 0.5); near(a, 1, 0.02); near(b, 0.5 / Math.sqrt(0.75), 0.02); near(W.beamProfile(1e-4, 2)[0], 1 - 2 / Math.sqrt(3), 0.02);
  for (const [L, r] of [[0.01, 0.23], [0.1, 0.69], [1, 0.92], [10, 0.98]]) near(W.beamProfile(L, 0)[0] / W.farCentre(L), r, 0.006);
  const T = W.beamTable(); for (const [L, s] of [[3e-4, 0.7], [2e-3, 1.1], [0.05, -0.4], [0.6, 2]]) { const p = W.beamProfile(L, s), q = T(L, s); near(p[0], q[0], 0.03); near(p[1], q[1], 0.03); }
  near((W.beamAngle(0.28, 1) * 180) / Math.PI, 16.26, 0.01); assert.equal(W.beamAngle(1.1, 1), null); assert.equal(W.beamAngle(1e-5, 1e-3, 1e-4), null);
  near((W.beamAngle(W.M2, 1e-3, W.coriolis(45)) * 180) / Math.PI, 5.5, 0.05); near((W.beamAngle(W.M2, 5e-4, W.coriolis(45)) * 180) / Math.PI, 11.3, 0.05); assert.ok(W.coriolis(74.4) < W.M2 && W.coriolis(74.6) > W.M2);
  for (const q of W.crossBeams(0.4)) { near(q.s[0] * q.n[0] + q.s[1] * q.n[1], 0, 1e-15); assert.ok(q.s[1] * q.n[1] < 0, 'energy up means phase down'); }
});
test('sum of the four beams meets the moving cylinder: inviscid flow has no component through its surface', () => {
  const exact = (_, s) => (Math.abs(s) < 1 ? [1, s / Math.sqrt(1 - s * s)] : [1 - Math.abs(s) / Math.sqrt(s * s - 1), 0]);
  for (const a of [0.3, 0.8, 1.2]) for (let j = 0; j < 40; j++) { const q = 0.013 + (W.TAU * j) / 40; if ([a, -a].some((e) => Math.abs(Math.abs(Math.sin(q - e)) - 1) < 0.01)) continue; const { u, w } = W.crossField(exact, W.crossBeams(a), 0, Math.cos(q) * 1.0000001, Math.sin(q) * 1.0000001); near(u[0] * Math.cos(q) + w[0] * Math.sin(q), Math.sin(q), 2e-3); near(u[1] * Math.cos(q) + w[1] * Math.sin(q), 0, 2e-3); }
});
test('beam field solves the inviscid internal-wave equation away from the cylinder; the evanescent field solves the elliptic one', () => {
  const a = Math.asin(0.5), beams = W.crossBeams(a).slice(0, 1), lam = 2e-3, F = (L, s) => W.beamProfile(L, s), w = (x, z) => W.crossField(F, beams, lam, x, z).w[0], u = (x, z) => W.crossField(F, beams, lam, x, z).u[0];
  const s = 60, off = 1.5, x = s * Math.cos(a) + off * Math.sin(a), z = s * Math.sin(a) - off * Math.cos(a), h = 0.05, xx = (w(x + h, z) - 2 * w(x, z) + w(x - h, z)) / h ** 2, zz = (w(x, z + h) - 2 * w(x, z) + w(x, z - h)) / h ** 2;
  near(xx * (1 - 0.25) - 0.25 * zz, 0, 0.12 * Math.abs(xx)); near(d1((q) => u(q, z), x, h) + d1((q) => w(x, q), z, h), 0, 0.05 * Math.abs(d1((q) => w(x, q), z, h)));
  const r = 1.4, e = (key, X, Z) => W.evanescent(r, X, Z)[key], k = 1e-3; near(d1((q) => e('u', q, 1.7), 2, k) + d1((q) => e('w', 2, q), 1.7, k), 0, 1e-7);
  const exx = (e('w', 2 + k, 1.7) - 2 * e('w', 2, 1.7) + e('w', 2 - k, 1.7)) / k ** 2, ezz = (e('w', 2, 1.7 + k) - 2 * e('w', 2, 1.7) + e('w', 2, 1.7 - k)) / k ** 2; near((1 - 1 / r ** 2) * exx + ezz, 0, 1e-4);
});
test('tide in a gulf: equations, walls, head, and Taylor’s published reflection lag', () => {
  const p = { lat: 55, H: 60, W: 5e5, r: 2e-5 }, g = W.gulfTide(p), i = (z) => [-z[1], z[0]], h = 500;
  const D = (F, x, y, v) => { const a = v === 'x' ? F(x + h, y) : F(x, y + h), b = v === 'x' ? F(x - h, y) : F(x, y - h); return [(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h)]; };
  for (const [x, y] of [[1.2e5, 1.7e5], [7e5, 4e5]]) {
    const u = g.u(x, y), v = g.v(x, y), e = g.eta(x, y), ex = D(g.eta, x, y, 'x'), ey = D(g.eta, x, y, 'y'), ux = D(g.u, x, y, 'x'), vy = D(g.v, x, y, 'y');
    for (const q of [0, 1]) { near(-W.M2 * i(u)[q] + p.r * u[q] - g.f * v[q], -W.G * ex[q], 2e-9); near(-W.M2 * i(v)[q] + p.r * v[q] + g.f * u[q], -W.G * ey[q], 2e-9); near(-W.M2 * i(e)[q] + p.H * (ux[q] + vy[q]), 0, 2e-9); }
    near(Math.hypot(...g.v(x, 0)), 0, 1e-12); near(Math.hypot(...g.v(x, p.W)), 0, 1e-12);
  }
  const mid = Math.max(...Array.from({ length: 60 }, (_, j) => Math.hypot(...g.u(0, (p.W * (0.05 + (0.9 * j) / 59)))))), far = Math.hypot(...g.u(2.5e5, 2.5e5)); assert.ok(mid < 0.08 * far, `head flow ${mid} / ${far}`);
  // Taylor (1920): 42.10°, Brown (1973): 42.18°, a 100-mode recalculation: 42.16°, all for f = 1.1835e-4.
  const lat = Math.asin(1.1835e-4 / (2 * W.OMEGA)) / W.RAD, taylor = W.gulfTide({ lat, H: 63.4, W: 463.3e3, w: W.TAU / 43200, modes: 40 }); near(Math.hypot(...taylor.R), 1, 1e-9, 'lossless reflection'); near(Math.atan2(taylor.R[1], taylor.R[0]) / W.RAD, 42.16, 0.06, 'reflection lag');
  const still = W.gulfTide({ lat: 55, H: 60, W: 5e5 }), z = W.zeros(still.kelvinOnly, [1e5, 1.6e6], [0, 5e5]); assert.ok(z.length >= 2); near(z[0].y, 2.5e5, 3e3); near(Math.abs(z[1].x - z[0].x), Math.PI / still.k[0], 3e3);
  assert.ok(z.every((q) => q.sense === 1), 'counterclockwise in the north'); assert.ok(W.zeros(W.gulfTide({ lat: -55, H: 60, W: 5e5 }).kelvinOnly, [1e5, 1.6e6], [0, 5e5]).every((q) => q.sense === -1));
  const lossy = W.zeros(g.eta, [1e5, 1.6e6], [0, 5e5]); assert.ok(lossy[0].y < 2.5e5, 'friction moves the point away from the incoming wave’s coast');
});
test('tsunami: dispersion limit, Green, step, shoaling, rays', () => {
  near(W.longWave(3682) * 3.6, 684, 1); near(1 - W.trueWave(4860, W.TAU / 3e5).phase / W.longWave(4860), 0.0017, 1e-4); near(W.green(3200, 200), 2, 1e-12); near(W.step(3200, 200).through, 1.6, 1e-12); near(W.step(3200, 200).back, 0.6, 1e-12);
  const top = (r, i) => Math.max(...r.frames[i]), gentle = W.shoal({ H0: 4000, H1: 250, W: 600e3, length: 90e3 }, { x0: -400e3, x1: 800e3, dx: 1e3, T: 9000 }); near(Math.max(...gentle.frames.map((_, i) => top(gentle, i))), 2, 0.03, 'Green on a wide slope');
  const sharp = W.shoal({ H0: 4000, H1: 250, W: 4e3, length: 200e3 }); near(Math.max(...sharp.frames.map((_, i) => top(sharp, i))), 1.6, 0.05, 'step on a narrow slope');
  const mass = (r, i) => r.frames[i].reduce((a, b) => a + b, 0); near(mass(sharp, 20) / mass(sharp, 0), 1, 0.01);
  const flat = W.refract(() => 1000, 0, 0, { steps: 50 }); near(flat.at(-1)[1], 50, 1e-6); near(flat.at(-1)[0], 0, 1e-9); near(flat.at(-1)[2], 50e3 / W.longWave(1000), 1e-3);
  const slope = (x, y) => 35 * (100 - (y + 0.5 * x)), ray = W.refract(slope, 0, 0), s = (q) => { const a = ray[q], b = ray[q + 1], n = Math.hypot(1, 0.5), t = [b[0] - a[0], b[1] - a[1]], m = Math.hypot(...t); return Math.abs(t[0] * 1 - t[1] * 0.5) / n / m / W.longWave(slope((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); }; near(s(3) / s(60), 1, 0.002, 'Snell');
  const D = W.headland(0.6), end = (x) => W.refract(D, x, 0).at(-1)[0]; assert.ok(Math.abs(end(15)) < 15, 'ridge focuses'); assert.ok(Math.abs(W.refract(W.headland(-0.6), 15, 0).at(-1)[0]) > 15, 'canyon spreads');
});
test('a southern gulf is the mirror image of a northern one', () => {
  const p = { H: 60, W: 4.5e5, r: 2e-5 }, a = W.gulfTide({ ...p, lat: 50 }), b = W.gulfTide({ ...p, lat: -50 });
  for (const [x, y] of [[1e4, 1e5], [4e5, 3.9e5], [9e5, 2e4]]) near(Math.hypot(...a.eta(x, y)), Math.hypot(...b.eta(x, p.W - y)), 1e-9);
});
test('beyond the table a beam keeps the shape and decay of the similarity solution', () => {
  const T = W.beamTable(1e-4, 8, 40, 361, 9); for (const [L, s] of [[30, 0], [30, 3], [200, 5]]) { const [x, y] = T(L, s), [p, q] = W.beamProfile(L, s); near(Math.hypot(x - p, y - q), 0, 0.05 * W.farCentre(L)); }
});
test('fast sums agree with the direct ones', () => {
  const open = W.rossbyPacket(2.2, 0.16), a = W.rows(open, -30, 30, 61)(37, true), wall = W.wallPacket(0.4, 0.07, 45), b = W.rows(W.wallWaves(wall), 0, 60, 61)(120);
  for (const i of [0, 17, 60]) { const z = W.packetField(open, -30 + i, 37); near(a.re[i], z[0], 1e-12); near(a.im[i], z[1], 1e-12); near(b.re[i], W.wallField(wall, i, 120).psi, 1e-12); }
  for (const s of [0, 1]) { const m = W.humpModes(0.7, 26, 200), T = W.humpTable(m, 8, 100, 12, 90, s); for (const [i, j] of [[0, 0], [31, 40], [100, 90]]) near(T[j][i], W.hump(m, i * 0.08, (j * 12) / 90, s).eta, 1e-12); }
  // the reflected packet leaves the far ocean quiet before the incoming one has gone and after the short wave has slowed
  for (const t of [200, 310]) for (let x = 52; x <= 60; x++) near(W.wallField(wall, x, t).psi, 0, 0.01);
});
