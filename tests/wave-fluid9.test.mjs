import test from 'node:test'; import assert from 'node:assert/strict';
import * as F from '../content/fluid/ch09.shared.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), d = (f, x, h) => (f(x + h) - f(x - h)) / (2 * h);
test('surface waves: Laplace flow, limits, group velocity, and Stokes drift', () => {
  const k = 2, h = 0.7, a = 0.01, { w, cg } = F.surface(k, h); near(cg, d((q) => F.surface(q, h).w, k, 1e-5), 1e-8);
  const U = (x, z, t) => F.under(k, h, a, x, z, t); near(d((x) => U(x, -0.2, 0.3).u, 0.4, 1e-4) + d((z) => U(0.4, z, 0.3).w, -0.2, 1e-4), 0, 1e-8); near(d((z) => U(0.4, z, 0.3).u, -0.2, 1e-4), d((x) => U(x, -0.2, 0.3).w, 0.4, 1e-4), 1e-8);
  near(U(0.4, -h, 0.3).w, 0, 1e-12); near(U(0.4, 0, 0.3).w, d((t) => a * Math.cos(k * 0.4 - w * t), 0.3, 1e-5), 1e-8); // no flow through the bed; the surface moves with the water
  near(d((t) => U(0.4, 0, t).u, 0.3, 1e-5), F.G * k * a * Math.sin(k * 0.4 - w * 0.3), 1e-7); // surface pressure stays constant
  near(F.surface(1e-3, 1).c, Math.sqrt(F.G), 1e-6); near(F.surface(50, 10).c, Math.sqrt(F.G / 50), 1e-9); near(F.surface(F.waveNumber(1.3, 5), 5).w, 1.3, 1e-9);
  const T = F.TAU / w, small = 0.002, p = F.path(k, h, small, 0, -0.1, 20 * T, 4000), us = (p.at(-1)[0] - p[0][0]) / (20 * T); near(us / F.stokesDrift(k, h, small, -0.1 - F.under(k, h, small, 0, -0.1, 0).Z), 1, 0.005); // the path starts at its top
  const q = { sigma: 0.0728, rho: 998.2 }, s = F.slowest(q); near(s.c, F.surface(s.k, 10, q).c, 1e-9); near(s.c, F.surface(s.k, 10, q).cg, 1e-9); near(s.c, 0.231, 0.001); near(s.length, 0.0171, 0.0001);
  const st = F.standing(0.3, q); near(F.surface(st.gravity, 10, q).c, 0.3, 1e-9); near(F.surface(st.capillary, 10, q).c, 0.3, 1e-9); assert.equal(F.standing(0.22, q), null);
});
test('ship waves: wedge, crest curves and computed field', () => {
  near(F.KELVIN / F.RAD, 19.471, 0.001); let top = 0; for (let t = -1.57; t < 0; t += 1e-4) { const [x, y] = F.crest(1, t); top = Math.max(top, Math.atan2(y, x)); } near(top, F.KELVIN, 1e-6);
  for (const psi of [0.05, 0.2, 0.33]) for (const th of F.normals(psi)) { const [x, y] = F.crest(1, th); near(Math.atan2(y, x), psi, 1e-9); } assert.equal(F.normals(0.35), null);
  // the curve is a crest: position · wavevector equals the phase, and the tangent is square to the wavevector
  for (const th of [0.2, 0.9]) { const K = [Math.cos(th), Math.sin(th)].map((v) => v / Math.cos(th) ** 2), [x, y] = F.crest(5, th); near(x * K[0] + y * K[1], 5, 1e-9); near(d((t) => F.crest(5, t)[0], th, 1e-5) * K[0] + d((t) => F.crest(5, t)[1], th, 1e-5) * K[1], 0, 1e-6); }
  const W = F.wake({ froude: 0.6, x1: 80, y1: 40, nx: 240, ny: 120 }), rms = (a) => { let s = 0; for (let r = 40; r < 75; r += 0.2) s += W.z[Math.round(r * Math.sin(a * F.RAD) / 40 * 119) * 240 + Math.round(r * Math.cos(a * F.RAD) / 80 * 240 - 0.5)] ** 2; return Math.sqrt(s / 175); };
  assert.ok(rms(26) < 0.05 * rms(18), 'quiet outside the wedge'); const slow = F.wakeAngle(W), fast = F.wakeAngle(F.wake({ froude: 2, x1: 80, y1: 40, nx: 240, ny: 120 })); assert.ok(slow > 15 && slow < 20, 'slow ' + slow); assert.ok(fast < slow - 4, 'fast ' + fast);
  const row = Array.from({ length: 240 }, (_, i) => W.z[i]), cross = []; for (let i = 100; i < 239; i++) if (row[i] < 0 && row[i + 1] >= 0) cross.push(i + row[i] / (row[i] - row[i + 1])); near(((cross.at(-1) - cross[0]) / (cross.length - 1)) * (80 / 240), F.TAU, 0.05, 'transverse wavelength');
});
test('dam break: exact solution satisfies both laws and the finite-volume code converges to it', () => {
  for (const hr of [0, 0.2, 1]) {
    const D = F.dam(2, hr), at = (x, t) => F.damAt(D, x, t), x = -1.1; near(at(-1e-9, 1).h, at(1e-9, 1).h, 1e-6);
    if (hr < 1) near(d((t) => at(x, t).h, 1, 1e-5) + d((q) => at(q, 1).h * at(q, 1).u, x, 1e-5), 0, 1e-6); if (!hr) { near(at(0, 1).h, (4 / 9) * 2, 1e-9); near(D.front, 2 * D.c, 1e-12); }
    if (hr) { near(D.hm * (D.um - D.front), -hr * D.front, 1e-9); near(D.hm * (D.um - D.front) ** 2 + (F.G * D.hm ** 2) / 2, hr * D.front ** 2 + (F.G * hr * hr) / 2, 1e-8); }
    const err = (n) => { const dx = 20 / n, h = new Float64Array(n), q = new Float64Array(n); for (let i = 0; i < n; i++) h[i] = (i + 0.5) * dx < 10 ? 2 : hr; const m = h.reduce((a, b) => a + b); let t = 0; while (t < 1 - 1e-12) t += F.shallowStep(h, q, dx, 0.9, 1 - t); near(h.reduce((a, b) => a + b), m, 1e-9); return h.reduce((s, v, i) => s + Math.abs(v - at((i + 0.5) * dx - 10, 1).h) * dx, 0); };
    const a = err(200), b = err(800); assert.ok(b < 0.5 * a && b < 0.12, `${hr}: ${a} ${b}`);
  }
});
test('hydraulic jump keeps mass and momentum and loses energy', () => {
  const j = F.hydraulicJump(0.1, 4); near(j.u1 * j.h1, j.u2 * j.h2, 1e-12); near(j.h1 * j.u1 ** 2 + F.G * j.h1 ** 2 / 2, j.h2 * j.u2 ** 2 + F.G * j.h2 ** 2 / 2, 1e-9); near(j.head1 - j.head2, j.loss, 1e-9); assert.ok(j.loss > 0 && j.froude2 < 1);
});
test('KdV: exact two-soliton solution, shift, and the ring experiment', () => {
  const u = (x, t) => F.twoSolitons(1.6, 1, x, t), h = 0.01; for (const [x, t] of [[0.3, 0.1], [-2, -1], [3, 1.2]]) near(d((s) => u(x, s), t, h / 10) + 6 * u(x, t) * d((q) => u(q, t), x, h) + (u(x + 2 * h, t) - 2 * u(x + h, t) + 2 * u(x - h, t) - u(x - 2 * h, t)) / (2 * h ** 3), 0, 2e-3);
  const peak = (t, a, b) => { let m = [0, 0]; for (let x = a; x < b; x += 1e-3) if (u(x, t) > m[0]) m = [u(x, t), x]; return m; }, late = peak(10, 20, 30), early = peak(-10, -30, -20); near(late[0], 1.28, 1e-5); near(late[1] - early[1] - 20 * 2.56, F.solitonShift(1.6, 1).fast, 3e-3);
  const Z = F.recurrence(), first = Z.frames[0], last = Z.frames.at(-1), sum = (f, p) => f.reduce((a, b) => a + b ** p, 0) / f.length; near(sum(last, 1), 0, 1e-9); near(sum(last, 2), sum(first, 2), 1e-4);
  const n = last.reduce((c, v, i) => c + (v > last.at(i - 1) && v > last[(i + 1) % 256] && v > -0.5 ? 1 : 0), 0); assert.ok(n >= 7 && n <= 9, 'solitons ' + n);
});
test('internal waves: two layers and flow over a hill', () => {
  const L = { h1: 5, h2: 40, r1: 1005, r2: 1025 }; near(F.interfaceWave(1e-5, L).c, F.interfaceSpeed(L), 1e-6); assert.ok(F.interfaceWave(0.5, L).c < F.interfaceSpeed(L));
  const o = { N: 0.01, U: 10, a: 10000, H: 500 }; near(F.lee(o, 3000, 0, 2000), 500 / 1.09, 0.5);
  // broad hills approach Queney's closed form
  for (const [x, z] of [[0, 2000], [8000, 3000]]) { const l = 1e-3, b = { ...o, a: 1e5 }, X = x * 10; near(F.lee(b, X, z, 4000), (500 * 1e5 * (1e5 * Math.cos(l * z) - X * Math.sin(l * z))) / (X * X + 1e10), 3); }
});
test('Rossby–Haurwitz waves obey conservation of absolute vorticity on the sphere', () => {
  const n = 5, m = 4, P = F.legendre(n, m), al = 6e-6, rate = F.haurwitz(n, al), S = (la, mu, t) => P(mu) * Math.cos(m * (la - rate * t)), lap = (la, mu, t) => -n * (n + 1) * S(la, mu, t), e = 1e-4;
  for (const [la, mu] of [[0.3, 0.2], [1.1, 0.7]]) { // unit sphere: ζ_t + α ζ_λ + 2(Ω + α) ψ_λ = 0
    near(d((t) => lap(la, mu, t), 0, 10) + al * d((q) => lap(q, mu, 0), la, e) + 2 * (F.OMEGA + al) * d((q) => S(q, mu, 0), la, e), 0, 1e-9);
    const D = (g, x, h) => (g(x + h) - 2 * g(x) + g(x - h)) / (h * h); near((1 - mu * mu) * D((q) => S(la, q, 0), mu, 1e-3) - 2 * mu * d((q) => S(la, q, 0), mu, 1e-3) + D((q) => S(q, mu, 0), la, 1e-3) / (1 - mu * mu), lap(la, mu, 0), 2e-2);
  }
  assert.ok(F.haurwitz(5) < 0);
});
test('sound, Burgers and shocks', () => {
  near(F.soundSpeed(F.GASES.air, 293.15), 343.2, 0.3);
  const u = (x, t) => F.burgers(x, t, 0.1, 4000), h = 1e-3; for (const [x, t] of [[1, 0.5], [2.6, 1.5], [3, 3]]) near(d((s) => u(x, s), t, h) + u(x, t) * d((q) => u(q, t), x, h) - (0.1 * (u(x + h, t) - 2 * u(x, t) + u(x - h, t))) / h ** 2, 0, 2e-4, `${x},${t}`);
  near(F.burgers(1.2, 1e-4, 0.05), Math.sin(1.2), 1e-3); near(F.burgers(2, 0.5, 0.002), Math.sin(F.root((q) => q + 0.5 * Math.sin(q) - 2, 0, 3)), 0.01); near(F.burgers(Math.PI, 2, 0.02), 0, 1e-6);
  const s = (x, t) => F.steadyShock(x, t, 1.5, 0.3, 0.05); near(d((t) => s(0.02, t), 0, 1e-5) + s(0.02, 0) * d((x) => s(x, 0), 0.02, 1e-5) - 0.05 * (s(0.0201, 0) - 2 * s(0.02, 0) + s(0.0199, 0)) / 1e-8, 0, 1e-4);
  const n = F.normalShock(2); near(n.p, 4.5, 1e-9); near(n.r, 8 / 3, 1e-9); near(n.M2, 0.57735, 1e-5); near(n.total, 0.72087, 1e-4); near(F.normalShock(1e4).r, 6, 1e-6); assert.ok(F.normalShock(0.8).s < 0); near(F.normalShock(1.01).s / ((2 * 1.4) / (3 * 2.4 ** 2) * (1.01 ** 2 - 1) ** 3), 1, 0.05);
});
test('nozzle: every regime meets the outside pressure and conserves mass', () => {
  const A = (s) => (s < 0.4 ? 1 + 1.5 * ((0.4 - s) / 0.4) ** 2 : 1 + ((s - 0.4) / 0.6) ** 2), N = (b) => F.nozzle(A, 0.4, b), flow = (q, s) => A(s) * q.p * q.M * Math.sqrt(1 + 0.2 * q.M ** 2);
  near(F.areaRatio(2), 1.6875, 1e-9); near(F.machOf(1.6875, true), 2, 1e-8); near(F.isentropic(1).p, 0.52828, 1e-5);
  for (const b of [0.97, 0.7, 0.55]) { const n = N(b); near(n.at(1).p, b, 1e-6); for (const s of [0.1, 0.4, 0.7, 1]) near(flow(n.at(s), s), flow(n.at(0.2), 0.2), 2e-6, `${b} ${s}`); }
  assert.deepEqual([1, 0.97, 0.7, 0.3, 0.05].map((b) => N(b).regime), ['still', 'subsonic', 'shock', 'overexpanded', 'underexpanded']); assert.ok(N(0.6).shock > N(0.8).shock); near(N(0.7).flow, 1, 0); assert.ok(N(0.97).flow < 1);
});
