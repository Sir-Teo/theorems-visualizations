import test from 'node:test'; import assert from 'node:assert/strict';
import * as F from '../content/fluid/ch09.shared.js'; import * as C from '../content/fluid/ch09c.model.shared.js'; import { ARGON, PLANETARY } from '../content/fluid/ch09c.data.shared.js'; import { eigSym } from '../assets/js/viz/math.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), d = (f, x, h) => (f(x + h) - f(x - h)) / (2 * h);
const TANK = { h1: 0.05, h2: 0.14, r1: 998, r2: 1022.7 };
test('dead water: published wave speeds, cut-off, and a wake only astern', () => {
  near(F.interfaceSpeed(TANK), 0.0943, 1e-4); for (const [l, c] of [[0.1, 0.0436], [0.2, 0.0604], [0.5, 0.0819], [1, 0.0903]]) near(F.interfaceWave(F.TAU / l, TANK).c, c, 1e-4);
  for (const [U, l] of [[0.035, 0.064], [0.05, 0.13], [0.07, 0.29], [0.09, 0.96]]) near(C.deadWater({ U, L: TANK }).length, l, 0.006);
  { const w = C.deadWater({ U: 0.048, L: { h1: 0.02, h2: 0.14, r1: 998, r2: 1033 } }), i = w.eta.indexOf(Math.max(...w.eta)); assert.ok(w.train < 1e-4); near(w.eta[i], 0.0033, 1e-4, 'a slow boat still lifts the interface'); near(w.x0 + i * w.dx, 0, 0.02); }
  const at = (w, x) => { const u = (x - w.x0) / w.dx, i = Math.floor(u); return w.eta[i] + (u - i) * (w.eta[i + 1] - w.eta[i]); };
  for (const U of [0.06, 0.07, 0.085]) { const w = C.deadWater({ U, L: TANK }); let ahead = 0, big = 0; for (let x = -0.6; x < -0.45; x += 0.01) ahead = Math.max(ahead, Math.abs(at(w, x))); for (let x = 1; x < 2.4; x += 0.01) big = Math.max(big, Math.abs(at(w, x))); assert.ok(ahead < 0.03 * w.train, `ahead ${ahead} ${w.train}`); near(big / w.train, 1, 0.02);
    const z = []; for (let i = 100; i < 240; i++) if (w.eta[i] < 0 && w.eta[i + 1] >= 0) z.push(w.x0 + w.dx * (i - w.eta[i] / (w.eta[i + 1] - w.eta[i]))); if (z.length > 1) near((z.at(-1) - z[0]) / (z.length - 1), w.length, 0.01 * w.length); }
  const fast = C.deadWater({ U: 0.15, L: TANK }); assert.equal(fast.length, null); assert.ok(at(fast, 0) < -0.003 && Math.abs(at(fast, 2)) < 1e-4, 'a dip that travels with the boat, and no train');
  // kinematics at hull, interface and floor, then equal pressure on both sides of the interface
  for (const [k, U] of [[30, 0.07], [8, 0.15]]) { const { h1, h2, r1, r2 } = TANK, q = C.hullResponse(k, U, TANK), eta = q.top / q.bottom, b = U * eta, a = (U - b * Math.cosh(k * h1)) / Math.sinh(k * h1); near(r1 * (F.G * eta - U * k * a), r2 * (F.G * eta - (U * k * U * eta) / Math.tanh(k * h2)), 1e-9 * r1 * F.G * Math.abs(eta)); }
});
test('vertical modes: floor and lid stay flat only for whole numbers of half-waves', () => {
  const N = 0.01, H = 100; for (const n of [1, 2, 3]) { const q = C.modeWave(N, H, n, 800); assert.ok(q.w < N); near(Math.sin(q.m * H), 0, 1e-12); near(C.modeWave(N, H, n, 1e7).c, (N * H) / (n * Math.PI), 1e-6); }
  const q = C.modeWave(N, H, 1, 800), psi = (x, z, t) => Math.sin(q.m * z) * Math.cos(q.k * x - q.w * t), h = 0.5, lap = (t) => (psi(31, 40 + h, t) + psi(31, 40 - h, t) - 2 * psi(31, 40, t)) / h ** 2 + (psi(31 + h, 40, t) + psi(31 - h, 40, t) - 2 * psi(31, 40, t)) / h ** 2; near((lap(9) + lap(7) - 2 * lap(8)), N * N * q.k ** 2 * psi(31, 40, 8), 3e-10);
  near(C.modeWave(N, H, 1, 1e7).c, 0.318, 0.001);
});
test('lee waves: published trapped wavelength, thresholds, Queney limits and matching', () => {
  const U = 10, N1 = 0.01047, N2 = 0.004188, H = 3000, k = C.trapped(N1 / U, N2 / U, H); assert.equal(k.length, 1); near(F.TAU / k[0], 8586, 2);
  assert.equal(C.trapped(N1 / U, N2 / U, 1600).length, 0); assert.equal(C.trapped(N1 / U, N2 / U, 1700).length, 1); assert.equal(C.trapped(N1 / U, N2 / U, 4950).length, 2); near((F.TAU * 15) / 0.01, 9420, 10);
  for (const a of [500, 2000, 10000]) { const zs = [0, 1000, 5000, 8000], G = C.ridgeFlow({ N1, N2: N1, U, a, H, fr: 1e-7 }, [-15000, 60000], 75, zs); zs.forEach((z, j) => { for (const i of [10, 15, 17, 25]) near(G[j][i], F.lee({ N: N1, U, a, H: 1 }, -15000 + i * 1000, z, 6000), 0.02, `a=${a} z=${z} i=${i}`); }); }
  const zs = [0, 1500, 2990, 3010], G = C.ridgeFlow({ N1, N2, U, a: 5000, H }, [-15000, 105000], 480, zs); for (let i = 0; i < 480; i += 20) { near(G[2][i], G[3][i], 0.01); near(G[0][i], 1 / (1 + ((-15000 + i * 250) / 5000) ** 2), 0.01); }
  let big = 0; for (let i = 400; i <= 480; i++) big = Math.max(big, Math.abs(G[1][i])); near(big, 0.16, 0.06, 'published linear train amplitude, less friction');
  const lv = Array.from({ length: 19 }, (_, i) => i * 500), fold = (a, U, N2) => 300 * C.squeeze(C.ridgeFlow({ N1: 0.0105, N2, U, a, H: 3000 }, [-15000, 60000], 150, lv), lv); near(C.squeeze([[0, 0.5], [0.2, -0.5]], [0, 500]), 0.002, 1e-15);
  assert.ok(3 * fold(3000, 7, 0) > 1, 'ripples × 3 would make these paths cross'); assert.ok(fold(3000, 7, 0) < 1 && fold(1500, 10, 0.0042) < 0.5); assert.ok(fold(10000, 18, 0) > 1, 'near the threshold of a new mode linear theory itself folds');
});
test('planetary wave: column keeps f + ζ and stays on its line', () => {
  for (const [n, m, al] of [[5, 4, 0], [2, 1, 0], [6, 3, 4e-6], [8, 8, 0], [1, 1, 0]]) { const w = C.haurwitzWave(n, m, 0.9, al), la = 0.3, mu = w.line(la, 0), P = w.follow(la, mu, 8 * C.DAY); for (const i of [150, 377, 600]) { const [t, l, u] = P[i]; near(w.total(l, u, t) / w.q0, 1, 1e-5, `${n},${m}`); near(w.line(l, t), u, 1e-4); } }
  { const w = C.haurwitzWave(1, 1, 0.9), P = w.follow(0.15, w.line(0.15, 0), 3 * C.DAY); for (const s of [0.1237, 0.5008, 0.9991]) { const i = Math.floor(s * 600), [t, l, u] = [0, 1, 2].map((j) => P[i][j] + (s * 600 - i) * (P[i + 1][j] - P[i][j])); near(w.total(l, u, t) / (2 * F.OMEGA), w.q0 / (2 * F.OMEGA), 5e-4, 'sum stays flat between stored times'); } }
  near((C.haurwitzWave(5, 4, 0.5).c * C.DAY * 0.99727) / F.RAD, -24, 0.01); near(C.simplePeriod(2, 1), 2.99, 0.005); near(C.simplePeriod(1, 1), 0.997, 0.001);
  const still = (2 * F.OMEGA) / (30 - 2); near(F.haurwitz(5, still), 0, 1e-18); near(still * C.EARTH, 33.2, 0.1);
});
test('Laplace tidal equations reproduce Longuet-Higgins frequencies and the simple limit', () => {
  const h = (4 * F.OMEGA ** 2 * C.EARTH ** 2) / (F.G * 10); near(h, 8800, 30); const LH = { 1: [0.41399, 0.094951, 0.058026, 0.039534], 2: [0.30561, 0.13042, 0.082513], 3: [0.23883, 0.13253], 4: [0.19475] };
  for (const m of [1, 2, 3, 4]) { const M = C.tidalModes(m, h, eigSym); LH[m].forEach((s, i) => near(-M[i].sigma, s, 2e-5, `${m},${i}`)); const big = C.tidalModes(m, 1e8, eigSym); big.forEach((q, i) => near(q.period, C.simplePeriod(m + i, m), 0.01 * q.period)); }
  near(C.tidalModes(1, 1e4, eigSym)[1].period, 5.1, 0.1); near(PLANETARY[1].wind[1], 4.85, 0);
  const P = C.harmonicSum(1, [[3, 1]]), Q = F.legendre(3, 1); near(Math.abs(P(0.4) / Q(0.4)), 1, 1e-3);
});
test('gas in a tube: speed comes out, does not depend on pressure, and Newton’s law gives his value', () => {
  for (const [g, T, p] of [['air', 293.15, 101325], ['helium', 500, 25000], ['argon', 300, 4e5], ['carbon dioxide', 200, 1e5]]) { const G = F.GASES[g], rho = C.density(G.M, p, T), a = F.soundSpeed(G, T), r = C.gasTube({ p0: p, rho0: rho, power: G.gamma }); near(r.speed / a, 1, 3e-4, g); near(r.S[r.frames * (r.n + 1)], C.TUBE.stroke, 1e-9); const s = C.gasTube({ p0: p, rho0: rho, power: 1 }); near(s.speed / (a / Math.sqrt(G.gamma)), 1, 3e-4); near(r.top / (rho * a * ((2 * C.TUBE.stroke) / C.TUBE.push)), 1, 0.02); }
  const run = (p) => C.gasTube({ p0: p, rho0: C.density(F.GASES.air.M, p, 293), power: 1.4 }).speed; near(run(2.5e4), run(4e5), 1e-6);
  // the marked gas moves by the piston's stroke, and the echo has pushed it back before the run ends, for every gas and temperature
  for (const g of Object.values(F.GASES)) for (const T of [200, 293, 500]) for (const power of [1, g.gamma]) { const r = C.gasTube({ p0: 1e5, rho0: C.density(g.M, 1e5, T), power }), k = Math.round(C.TUBE.mark / r.dx), at = (f) => r.S[f * (r.n + 1) + k] / C.TUBE.stroke; let most = 0; for (let f = 0; f <= r.frames; f++) most = Math.max(most, at(f)); near(most, 1, 0.03); let least = 1; for (let f = Math.round(r.frames * 0.3); f <= r.frames; f++) least = Math.min(least, at(f)); near(least, 0, 0.03, `${g.M} ${T}`); }
});
test('argon: NIST zero-pressure speeds and quoted reference values', () => {
  const miss = (gamma) => Math.max(...ARGON.map(([T, c]) => Math.abs(1 - F.soundSpeed({ M: 0.039948, gamma }, T) / c))); near(miss(1), 1 - Math.sqrt(3 / 5), 1e-4); near(miss(1.4), 1 - Math.sqrt(4.2 / 5), 1e-4); assert.ok(miss(5 / 3) < 1.2e-5);
  [274.420, 285.097, 296.334, 307.825, 318.880, 324.160].forEach((c, i) => near(ARGON[i][1], c, 6e-4)); for (const [T, c] of ARGON) near(c, F.soundSpeed({ M: 0.039948, gamma: 5 / 3 }, T), 0.004);
  near(F.soundSpeed(F.GASES.helium, 300), 1019.6, 1); near(F.soundSpeed(F.GASES.argon, 300), 322.67, 0.2); near(F.soundSpeed(F.GASES['carbon dioxide'], 300), 269.38, 1.5); near(F.soundSpeed(F.GASES.air, 300.002), 347.2, 0.1); near(Math.sqrt(32.174 * 29725), 978, 1); near((337.18 / 282.42) ** 2, 1.4254, 1e-4); near((3464.848 / 3462.966 - 1) * 100, 0.054, 0.001);
});
