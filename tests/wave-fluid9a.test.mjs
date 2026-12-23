import test from 'node:test'; import assert from 'node:assert/strict';
import * as F from '../content/fluid/ch09.shared.js';
import * as M from '../content/fluid/ch09a.model.shared.js';
import { CHANNEL, RIPPLES, SHIPS, SWELL, SWELL_BINS, TENSION } from '../content/fluid/ch09.data.shared.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), { TAU, RAD, G } = F, water = (T) => ({ sigma: M.tension(T), rho: M.density(T) });
test('9.1 traced particles: same path as path(), Stokes drift, no net flow in a closed tank', () => {
  const k = Math.PI, h = 1, a = 0.02, d = M.dye(k, h, a, 0.5, [-0.1, -0.5], 3), p = F.path(k, h, a, 0.5, -0.1, 3 * d.T, 144); for (const i of [30, 144]) { near(d.X[i], p[i][0], 1e-6); near(d.Z[i], p[i][1], 1e-6); }
  for (const q of [0.3, 1, 3]) { const D = M.dye(q, 1, 0.004, TAU / 4 / q, [-0.05, -0.6], 8); D.drift.forEach((u, j) => near(u / F.stokesDrift(q, 1, 0.004, D.level[j]), 1, 0.01, `kh ${q}`)); }
  let s = 0; for (let i = 0; i < 2000; i++) s += F.stokesDrift(k, h, a, -h * (i + 0.5) / 2000) / 2000; near(M.meanDrift(k, h, a) / s, 1, 1e-6);
  const ak = 0.03 * F.waveNumber(TAU, 1e3); near(ak * ak * F.surface(ak / 0.03, 1e3).c, 0.0228, 1e-4); // worked example of the review, 3 cm at 1 Hz
});
test('9.1 channel data obey the law with surface tension and the true depth', () => {
  assert.equal(CHANNEL.length, 41); const m = M.misfit(CHANNEL, 0.05, 0.0728); near(m.rms, 0.0032, 5e-5); near(Math.max(...m.e.map(Math.abs)), 0.012, 5e-4);
  let best = [9]; for (let h = 20; h <= 100; h++) { const r = M.misfit(CHANNEL, h / 1e3, 0.0728).rms; if (r < best[0]) best = [r, h]; } near(best[1], 50, 1); assert.ok(M.misfit(CHANNEL, 0.05, 0).rms > 3.5 * m.rms);
  const e = M.misfit(CHANNEL, 0.05, 0).e, d = M.misfit(CHANNEL, 0.03, 0.0728).e; assert.ok(e.at(-1) > 5 * Math.abs(e[5]) && d[0] > 5 * Math.abs(d.at(-1)), 'long waves test the depth, short ones the tension');
});
test('9.2 limits and quoted numbers', () => {
  const c = (l, h) => F.surface(TAU / l, h).c, deep = (l) => Math.sqrt(G * l / TAU); near(deep(2) / c(2, 1), 1.0019, 1e-4); near(Math.sqrt(G) / c(20, 1), 1.016, 5e-4); near(deep(20) / c(20, 1), 1.81, 0.005); const cg = (l) => F.surface(TAU / l, 1).cg; near(deep(2) / 2 / cg(2), 0.979, 5e-4); near(Math.sqrt(G) / cg(20), 1.049, 5e-4); assert.ok(cg(5) > deep(5) / 2);
  near(Math.sqrt(G * 4000) * 3.6, 713, 0.5); near(TAU / F.waveNumber(TAU / 8, 4000), 99.9, 0.1); near(c(99.9, 4000), 12.49, 0.01); near(F.surface(0.4, 1e4).cg, G / (4 * Math.PI * (F.surface(0.4, 1e4).w / TAU)), 1e-9);
});
test('9.2 the storm of April 2018 from five buoys', () => {
  near(M.greatCircle([0, 0], [0, 90]), 6371 * Math.PI / 2, 1e-6); assert.equal(SWELL.length, 5); for (const b of SWELL) { assert.equal(b.ridge.length, 6); assert.equal(b.e.length, 49); assert.ok(b.e.every((r) => r.length === SWELL_BINS.length && r.every((x) => x >= 0))); }
  const find = M.locator(SWELL, { step: 0.25 }), b = find(); near(b.lat, 41.75, 1e-9); near(b.lon, -167, 1e-9); near(b.t0, 40, 0.1); near(b.rms, 2.6, 0.05); near(find(40).rms, b.rms, 1e-3);
  const slow = SWELL.flatMap((q) => q.ridge.map(([f, t]) => t - f * M.SLOWNESS * M.greatCircle([b.lat, b.lon], [q.lat, q.lon]))), mean = slow.reduce((s, x) => s + x) / 30; near(Math.sqrt(slow.reduce((s, x) => s + (x - mean) ** 2, 0) / 30), b.rms, 1e-9); // direct sum
  const drop = SWELL.map((_, i) => M.locator(SWELL.filter((_, j) => j !== i))()), la = drop.map((x) => x.lat), lo = drop.map((x) => x.lon); assert.deepEqual([Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)], [40.5, 43.5, -170, -163.75]);
  for (const [t, lat] of [[30, 45.5], [50, 38]]) { const q = find(t); near(q.rms, 3, 0.06); near(q.lat, lat, 0.3); }
  for (const q of SWELL) near(M.alone(q).km / M.greatCircle([b.lat, b.lon], [q.lat, q.lon]), 1, 0.13, q.id); const D = M.ranges(SWELL, 40); SWELL.forEach((q, i) => near(D[i], M.greatCircle([b.lat, b.lon], [q.lat, q.lon]), 160, q.id));
});
test('9.4 fast wake equals the direct sum; crest lines lie on its crests; highest waves move inward', () => {
  const w = { froude: 0.6, x1: 80, y1: 40, nx: 240, ny: 120 }, a = F.wake(w), b = M.fastWake(w); let e = 0, s = 0; a.z.forEach((v, i) => { e += (v - b.z[i]) ** 2; s += v * v; }); assert.ok(Math.sqrt(e / s) < 2e-3);
  const phase = (fr, psi, th) => { const f = M.reader(M.fastWake({ froude: fr, x1: 120, y1: 45, nx: 1500, ny: 560 })); let S = 0, C = 0; for (let r = 60; r < 115; r += 0.02) { const x = r * Math.cos(psi), y = r * Math.sin(psi), P = (x * Math.cos(th) + y * Math.sin(th)) / Math.cos(th) ** 2, z = f(x, y) * Math.sqrt(r); S += z * Math.sin(P); C += z * Math.cos(P); } return Math.atan2(S, C); };
  near(phase(0.6, 0.1, F.normals(0.1)[0]), M.CREST.transverse, 0.1); near(phase(1.5, 0.2, F.normals(0.2)[1]), M.CREST.divergent, 0.2);
  const peak = (fr, aspect, o) => M.peak(M.fan(fr, aspect, o)); assert.equal(peak(0.2), 0); near(peak(0.5), 18, 1); near(peak(1.43), 9.5, 1); near(peak(2), 6.4, 0.5); // Darmon et al.: 12.9°/Fr at high Fr
  const g = M.fastWake({ froude: 0.6, x1: 20 * Math.PI, y1: 34, nx: 700, ny: 380 }), at = M.reader(g), size = (a) => { let s = 0; for (let i = 0; i < 300; i++) { const r = (0.5 + (0.45 * i) / 299) * g.x1; s += at(r * Math.cos(a * RAD), r * Math.sin(a * RAD)) ** 2 * r; } return Math.sqrt(s); }, F6 = new Map(M.fan(0.6)); near(size(5) / size(17.5), F6.get(5) / F6.get(17.5), 0.03, 'fan and field agree');
});
test('9.4 narrow hulls: the computed wake obeys model 2 at high speed; the reach of the crest lines', () => {
  for (const [fr, A] of [[1.2, 4], [2, 4], [1.5, 8], [2, 2]]) near(M.peak(M.fan(fr, A)), M.twoEnds(fr, A) / RAD, 1, `Fr ${fr}, A ${A}`);
  assert.equal(M.push(0, 0.5), 1); for (const fr of [0.2, 0.5, 1.4]) near(M.push(Math.tan(M.reach(fr)), fr), 0.05, 1e-9); assert.ok(M.reach(4 / Math.sqrt(G * 40)) / RAD < 20 && M.reach(0.55) > M.TURN);
});
test('9.4 the wedge from group speed, and the two hull models', () => {
  near(M.wedge(0.5), F.KELVIN, 1e-12); for (const r of [0.3, 0.5, 0.8]) { let top = 0; for (let t = 0; t < 1.57; t += 1e-3) top = Math.max(top, M.sent(t, r).angle); near(top, M.wedge(r), 1e-5); } assert.equal(M.wedge(1), null); for (const t of [0.1, 0.8, 1.4]) near(M.sent(t, 1).angle, Math.PI / 2 - t, 1e-9); near(M.sent(M.TURN, 0.5).angle, F.KELVIN, 1e-12);
  near(M.cutoff(1) / RAD, 11.24, 0.01); near(M.cutoff(2) / RAD, 5.69, 0.01); near(M.cutoff(0.489), F.KELVIN, 1e-3); near(M.twoEnds(0.33 * 2, 4), 0.073 / 0.66 ** 2, 2e-3);
  assert.equal(SHIPS.length, 37); const slow = SHIPS.filter((s) => s[0] <= 0.45).map((s) => s[1]); near(slow.reduce((a, b) => a + b) / slow.length, 18.7, 0.05); const fast = SHIPS.filter((s) => s[0] > 0.6), miss = (f) => Math.sqrt(fast.reduce((s, [x, y]) => s + (f(x) / RAD - y) ** 2, 0) / fast.length); assert.equal(fast.length, 12); assert.ok(miss(() => F.KELVIN) > 4 * miss(M.cutoff));
});
test('9.5 water properties, slowest wave, measurements', () => {
  for (const [T, s] of TENSION) near(1e3 * M.tension(T), s, 0.06, `tension ${T}`); for (const [T, r] of [[0, 999.84], [20, 998.2], [50, 988.04], [100, 958.4]]) near(M.density(T), r, 0.06);
  for (const [T, c, l] of [[0, 23.34, 1.745], [20, 23.12, 1.712], [25, 23.07, 1.704], [50, 22.79, 1.664]]) { const s = F.slowest(water(T)); near(100 * s.c, c, 0.01); near(100 * s.length, l, 0.001); }
  let low = [9]; for (let k = 60; k < 400; k += 0.5) { const g = F.surface(k, 100, water(20)).cg; if (g < low[0]) low = [g, k]; } near(low[0], 0.178, 5e-4); near(TAU / low[1], 0.0435, 5e-4);
  const r = RIPPLES.map(([f, l]) => (f * l) / 1e3 / F.surface(TAU / (l / 1e3), 1, water(25)).c - 1); assert.ok(Math.max(...r) < -0.028 && Math.min(...r) > -0.045); for (const [s, c] of [[55, 21.6], [66, 22.6]]) near(100 * F.slowest({ sigma: s / 1e3, rho: 998.2 }).c, c, 0.05);
});
test('9.5 waves round a line: nothing below the slowest wave, right wavelengths ahead and behind', () => {
  const w = water(20), box = { x0: -0.06, x1: 0.2, y1: 0.03, nx: 1300, ny: 40 }; assert.equal(M.lineWaves(0.23, w, box), null); const f = M.lineWaves(0.27, w, { ...box, n: 400 }), st = F.standing(0.27, w), x = (i) => -0.06 + ((i + 0.5) * 0.26) / 1300;
  const mean = (a, b) => { const c = []; for (let i = 1; i < 1300; i++) if (x(i) > a && x(i) < b && f.z[i - 1] < 0 && f.z[i] >= 0) c.push(x(i)); return (c.at(-1) - c[0]) / (c.length - 1); }; near(mean(-0.05, -0.008) / (TAU / st.capillary), 1, 0.06, 'ripples'); near(mean(0.03, 0.2) / (TAU / st.gravity), 1, 0.06, 'long waves');
});
test('9.5 waves round a line agree with an independent Fourier solution, also upstream and to the side', () => {
  const w = water(20), q = w.sigma / w.rho, N = 1024, L = 0.64, dx = L / N, dk = TAU / L, nu = 1e-6, size = 1e-3;
  for (const [U, least] of [[0.35, 0.97], [0.28, 0.98]]) {
    const re = new Float64Array(N * N), im = new Float64Array(N * N), r = new Float64Array(N), s = new Float64Array(N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const kx = dk * (i < N / 2 ? i : i - N), ky = dk * (j < N / 2 ? j : j - N), k = Math.hypot(kx, ky); if (!k) continue; const d = 0.5 + 2 * nu * k * k, a = G * k + q * k ** 3 - (kx * U) ** 2 + d * d, b = 2 * kx * U * d, A = -k * Math.exp(-((k * size) ** 2) / 4), m = a * a + b * b; re[j * N + i] = (A * a) / m; im[j * N + i] = (-A * b) / m; }
    for (const [p, o] of [[1, N], [N, 1]]) for (let j = 0; j < N; j++) { for (let i = 0; i < N; i++) { r[i] = re[j * o + i * p]; s[i] = im[j * o + i * p]; } F.fft(r, s, 1); for (let i = 0; i < N; i++) { re[j * o + i * p] = r[i]; im[j * o + i * p] = s[i]; } }
    const nx = 256, ny = 52, f = M.lineWaves(U, w, { x0: -80.5 * dx, x1: 175.5 * dx, y1: 51 * dx, nx, ny }).z, match = (pick) => { let ab = 0, aa = 0, bb = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (i - 80) * dx, y = j * dx; if (Math.hypot(x, y) < 0.006 || !pick(x, y)) continue; const a = f[j * nx + i], b = re[j * N + ((i - 80 + N) % N)]; ab += a * b; aa += a * a; bb += b * b; } return ab / Math.sqrt(aa * bb); };
    for (const pick of [(x) => x < 0, (x, y) => x < -0.015 && y > 0.012, (x) => x > 0]) assert.ok(match(pick) > least, `U ${U}: ${match(pick)}`);
  }
});
