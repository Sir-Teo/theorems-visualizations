import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as T from '../content/geo/ch07c.model.shared.js'; import * as V from '../content/geo/ch07c.viz.js';
import { JET_RUNS, JET_REPEATS, JUPITER } from '../content/geo/ch07c.data.shared.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), to = (r, t) => { while (r.time < t - 1e-9) r.step(); return r; }, sum = (a) => a.reduce((x, y) => x + y, 0);

test('FFT: a single wave, and there and back', () => {
  const N = 32, f = T.makeFFT(N), re = new Float64Array(N * N), im = new Float64Array(N * N), was = []; const r = T.random(3); for (let i = 0; i < N * N; i++) { was.push(r() - 0.5); re[i] = was[i]; } f(re, im, -1); f(re, im, 1); was.forEach((x, i) => near(re[i] / (N * N), x, 1e-12));
  re.fill(0); im.fill(0); re[3 * N + 5] = 1; f(re, im, 1); for (const [i, j] of [[0, 0], [7, 2], [31, 9]]) { near(re[j * N + i], Math.cos((2 * Math.PI * (5 * i + 3 * j)) / N), 1e-12); near(im[j * N + i], Math.sin((2 * Math.PI * (5 * i + 3 * j)) / N), 1e-12); }
});
test('the solver advects by −u·∇ζ: checked against a direct sum over waves; a Rossby wave moves west at β/K²', () => {
  const r = T.turbulence({ N: 16, k0: 3, dt: 1e-5, seed: 5 }), z = r.z[0].map((a) => a.slice()), live = [...r.idx], N = 16, at = (a, b) => ((b + N) % N) * N + ((a + N) % N); r.step();
  for (const [a, b] of [[1, 2], [3, -1], [0, 4], [5, 5]]) { let x = 0, y = 0, big = 0; for (const p of live) { const kx = r.kx[p], ky = r.ky[p], lx = a - kx, ly = b - ky, q = at(lx, ly); if (Math.max(Math.abs(lx), Math.abs(ly)) > r.kd) continue; const w = (ky * lx - kx * ly) / (kx * kx + ky * ky); x += w * (z[0][p] * z[0][q] - z[1][p] * z[1][q]); y += w * (z[0][p] * z[1][q] + z[1][p] * z[0][q]); big += Math.abs(w * z[0][p] * z[0][q]); }
    const p = at(a, b); near((r.z[0][0][p] - z[0][p]) / 1e-5, x, 1e-3 * (big + 1)); near((r.z[0][1][p] - z[1][p]) / 1e-5, y, 1e-3 * (big + 1)); }
  const w = T.turbulence({ N: 16, beta: 10, dt: 0.01 }); const p = 2 * 16 + 1, m = 14 * 16 + 15; w.z[0][0][p] = w.z[0][0][m] = 1; to(w, 0.5); near(Math.atan2(w.z[0][1][p], w.z[0][0][p]), (10 / 5) * 0.5, 1e-9); // phase e^{i(kx·x + βt/K²)}: westward
});
test('conservation without friction, and the fourth-order error', () => {
  const run = (dt) => { const r = T.turbulence({ N: 64, k0: 12, dt }), E = r.energy(), Z = r.enstrophy(); to(r, 1); return [r.energy() / E - 1, r.enstrophy() / Z - 1]; }, a = run(0.002), b = run(0.01); near(a[0], 0, 5e-9); near(a[1], 0, 1e-8); assert.ok(Math.abs(b[0]) < 5e-5 && Math.abs(b[1]) < 1e-4);
  const d = to(T.turbulence({ N: 64, k0: 10, dt: 0.002, dye: true }), 1); near(d.enstrophy(d.z[1]) / T.turbulence({ N: 64, k0: 10, dye: true }).enstrophy(T.turbulence({ N: 64, k0: 10, dye: true }).z[1]), 1, 1e-6); // the dye keeps its variance too
});
test('zonal mean, spectrum, flux and fine grid agree with each other', () => {
  const r = to(T.turbulence({ N: 64, k0: 10, nu: 1e-11, dt: 0.01 }), 1), u = r.grid('wind'), z = r.zonal(); for (let j = 0; j < 64; j += 5) near(sum(Array.from({ length: 64 }, (_, i) => u[j * 64 + i])) / 64, z[j], 1e-5);
  near(sum(r.spectrum()), r.energy(), 1e-10); near(z.reduce((s, x) => s + x * x, 0) / 128, r.zonalEnergy(), 1e-9); const F = r.flux(); near(F.E.at(-1), 0, 1e-9); near(F.Z.at(-1), 0, 1e-8); // the flow only moves them about
  const g = r.grid('vorticity'), h = r.grid('vorticity', 128); for (const p of [0, 17, 63 * 64 + 5]) near(h[2 * (p % 64) + 2 * Math.floor(p / 64) * 128], g[p], 1e-4);
});
test('triad and fitting rules', () => { const t = T.triad(1, 2, 3); near(t.low, 0.625, 1e-12); near(t.high, 0.375, 1e-12); near(t.zHigh, 0.84375, 1e-12); near(t.zLow + t.zHigh, 1, 1e-12); const o = T.triad(1, 5, 6); near(o.low, 0.31, 0.005); assert.ok(o.low * 1 + o.high * 6 < 5);
  for (let b = 2; b <= 20; b++) for (let a = 1; a < b; a++) for (let c = b + 1; c <= a + b; c++) { const q = T.triad(a, b, c); near(q.low * a * a + q.high * c * c, b * b, 1e-9); assert.ok(q.low * a + q.high * c < b, 'the mean wavenumber falls'); }
  for (let k = 4; k <= 18; k++) { const f = T.fitRange(k); assert.ok(f, k); assert.equal(f.side, k > 10 ? 'below' : 'above'); } near(T.slope(Float64Array.from({ length: 30 }, (_, k) => k ** -3), 6, 18).m, -3, 1e-9);
});
const decays = {}; const decay = (k0, friction, dye = false, seed = 1) => (decays[[k0, friction, dye, seed]] ||= (() => { const r = T.decayRun({ k0, friction, dye, seed }), s = { E: r.energy(), Z: r.enstrophy(), k: T.meanK(r.spectrum()) }; to(r, 10); return { E: r.energy() / s.E, Z: r.enstrophy() / s.Z, k: [s.k, T.meanK(r.spectrum())], r }; })());
test('decay: the numbers and sentences of 7.4', () => {
  for (const seed of [1, 2]) { const d = decay(10, true, false, seed); assert.ok(d.E > 0.8 && d.E < 0.87 && d.Z < 0.14 && d.k[1] < 0.4 * d.k[0], JSON.stringify([d.E, d.Z, d.k])); }
  const y = decay(10, true, true); near(y.r.energy(), decay(10, true).r.energy(), 1e-9); assert.ok(y.r.energy(y.r.z[1]) < 0.1);
  for (const k of [5, 14]) { const a = decay(k, true), b = decay(k, false); assert.ok(1 - b.E < 1e-3 && 1 - b.Z < 5e-3, 'kept'); assert.ok(b.k[0] / b.k[1] < a.k[0] / a.k[1], 'without friction the energy moves less far'); assert.ok(b.k[1] < b.k[0]); }
});
const stirred = (o) => { const r = T.stirRun(o), S = new Float64Array(r.bins), loss = S.slice(), nu = 2e-11 * (o.small ?? 1); to(r, 15); const from = { E: r.moved.E.slice(), Z: r.moved.Z.slice(), S: r.spectrum() }, a = [...r.input]; let next = 15.25;
  while (r.time < 30 - 1e-9) { for (const p of r.idx) loss[r.K[p] + 0.5 | 0] += (r.z[0][0][p] ** 2 + r.z[0][1][p] ** 2) / r.K[p] ** 2 * (o.drag + nu * r.K[p] ** 8) * r.dt; r.step(); if (r.time >= next - 1e-9) { r.spectrum(r.z[0], S); next += 0.25; } }
  const e = r.input[0] - a[0], E = T.meanFlux(from.E, r.moved.E, e), Z = T.meanFlux(from.Z, r.moved.Z, r.input[1] - a[1]), g = T.fitRange(o.kf), end = r.spectrum(); let c = 0; const budget = loss.map((x, k) => { c += x + end[k] - from.S[k]; return -c / e; });
  return { rate: e / 15, E, budget, ...T.shares(E, o.kf), zdown: Z[o.kf + 1], m: T.slope(S, g.a, g.b).m }; };
test('stirring: energy goes up in scale and enstrophy down, on the right sides of the ring, as the energy budget demands; the slopes move with the friction', () => {
  const q = [{ kf: 15, drag: 0.1 }, { kf: 15, drag: 0.1, small: 0.25 }, { kf: 5, drag: 0.1, small: 0.25 }, { kf: 5, drag: 0.1, small: 5 }, { kf: 10, drag: 0 }, { kf: 4, drag: 0 }].map((o) => ({ o, ...stirred(o) })), [a, b, c, d, e] = q;
  for (const x of q) { near(x.rate, 1, 0.13); near(x.up + x.down + x.rest, 1, 1e-12); assert.ok(x.up > 0 && x.down > 0 && x.zdown > 0.6 && x.zdown < 1.05); for (let k = 1; k <= x.o.kf - 2; k++) near(x.E[k], x.budget[k], 0.01, `budget ${JSON.stringify(x.o)} k=${k}`); assert.ok(x.rest > -0.05, 'the shares do not pass the input'); near(x.E.at(-1), 0, 1e-9); }
  near(a.up, 0.57, 0.02); near(b.up, 0.59, 0.02); near(b.down, 0.33, 0.02); near(e.up, 0.82, 0.02);
  near(a.m, -1.3, 0.25); assert.ok(b.m > a.m + 0.3, `${b.m} ${a.m}`); near(c.m, -2.5, 0.25); near(d.m, -3.9, 0.3);
});
test('aircraft schematic', () => { near(T.airLaw(100) / T.steepLaw(100), 5 ** (4 / 3), 1e-9); near(T.airLaw(500), T.steepLaw(500), 1e-6); near(T.steepLaw(1000) / 2.44e6, 1, 0.01); });

test('jet runs: definitions, energy budget of every run, the facts quoted', () => {
  assert.ok(fs.statSync(new URL('../content/geo/ch07c.data.shared.js', import.meta.url)).size < 150e3); const run = (b, m) => JET_RUNS.find((q) => q.beta === b && q.mu === m);
  for (const r of JET_RUNS) { const id = `β ${r.beta} drag ${r.mu}`; assert.equal(T.unpack(r.H.q).length, 41 * 48); assert.equal(T.unpack(r.wind.q).length, 48 * 48); assert.equal(T.unpack(r.S.q).length, 484); assert.ok(r.Z <= r.E && r.up > 0.3 && r.up < 1); assert.equal(r.up, -r.flux[28]);
    // What passes 21½ waves is taken by drag or stays as growth. The map gives the energy of the waves below it.
    const S = Float64Array.from(T.unpack(r.S.q), (x) => (x <= -127 ? 0 : r.S.m * 10 ** ((x / 127 - 1) * 2))); let low = 0; S.forEach((e, i) => { if (Math.hypot(i % 22, Math.floor(i / 22)) < 21.5) low += e; }); near(-r.flux[21], 2 * r.mu * low + (r.Et[40] - r.Et[30]) / 40, 0.03, id);
    for (let k = 4; k < 28; k++) assert.ok(Math.abs(r.flux[k] - r.flux[k + 1]) < 0.06, `${id}: no spikes at ${k}`); assert.ok(Math.max(...r.flux.slice(0, 28)) <= 0.01, id);
    // Shares of all the energy: the map leaves out the waves above 21, so its own shares inside and on the edge are larger, in the same proportion.
    const kb = T.crossK(r.beta || 60, r.beta ? r.up : run(60, r.mu).up), q = T.energyShares(S, kb), inside = r.beta ? r.inside : r.inside[60]; assert.ok(1 - r.Z / r.E - inside > 0 && inside < q.inside + 0.01, id); near(q.zonal / q.inside, r.Z / r.E / inside, 0.03 * (q.zonal / q.inside), id); }
  const share = (r) => Math.round((100 * r.Z) / r.E); assert.equal(share(run(60, 0.02)), 55); const again = JET_REPEATS.filter((r) => r.seed === 2); assert.equal(share(again.find((r) => r.beta === 60)), 69); assert.deepEqual(again.map((r) => r.jets), [2, 2]); assert.ok(JET_REPEATS.some((r) => r.beta === 150 && r.mu === 0.05 && r.jets === 3));
});
test('Jupiter: geometry, data and the published extremes', () => {
  near(T.joveBeta(0) * 1e12, 5.63, 0.02); near(T.joveY(90) / 1e6, 108.7, 0.2); for (const y of [2016, 2018, 2019]) { assert.equal(JUPITER[y].u.length, 261); assert.equal(JUPITER[y].s.length, 261); assert.ok(JUPITER[y].u.every(Number.isFinite) && JUPITER[y].s.every((x) => x > 0)); } assert.equal(JUPITER.from, -65); // a quarter of the meridian of an ellipsoid 71492 × 66854 km
  const P = T.jupiterProfile(JUPITER, 2016), top = P.reduce((a, b) => (b.u > a.u ? b : a)), low = P.reduce((a, b) => (b.u < a.u ? b : a)); near(top.u, 145, 3); near(top.lat, -7.25, 0.5); near(low.u, -55.5, 3); near(low.lat, -20.4, 0.5); const n = T.jupiterProfile(JUPITER, 2019).reduce((a, b) => (b.u > a.u ? b : a)); near(n.u, 152, 3); near(n.lat, 23.65, 0.5);
});
/** Run a view without a browser: set controls by the start of their label, run the clock, return readout, legend and what was drawn. */
const reader = (view) => { const ctl = {}, stages = []; let draw, read, legend, asked; globalThis.performance ||= { now: () => 0 }; const add = (label, value, o = {}) => (ctl[label] = { value, el: {}, set(x) { this.value = x; o?.onChange?.(x); } }), noop = () => {};
  view({ M: { pow10Text: String }, diverge: () => [0, 0, 0], select: (l, _, x, o) => add(l, x, o), toggle: (l, x, o) => add(l, x, o), slider: (l, a, b, x, o) => add(l, x, o), restart: noop, play: noop, pause: noop, invalidate() { asked = true; }, stage: () => { const s = { el: { style: {} }, width: 300, calls: [] }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : k === 'rt' ? undefined : (...a) => { t.calls.push([k, ...a]); if (k === 'heat') for (const [x, y] of [[0.1, 0.2], [0.99, 0.999], [0, 0]]) assert.ok(Number.isFinite(a[0](x, y))); }) }); }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, animate: (f) => { draw = f; }, readout: (f) => { read = f; } });
  return (set = {}, t = 0) => { for (const [k, x] of Object.entries(set)) { const l = Object.keys(ctl).find((q) => q.startsWith(k)); assert.ok(l, k); ctl[l].set(x); } let n = 0; do { asked = false; stages.forEach((s) => { s.calls = []; }); draw(t); n++; } while (asked && n < 2e5); return Object.assign(new String(read()), { stages, legend }); }; };
const clean = (r, m) => { assert.doesNotMatch(String(r), /NaN|undefined|Infinity|e[-+]\d|−0(\.0+)? |computing/, m + ': ' + r); const shown = r.stages.filter((s) => s.el.style.display !== 'none').flatMap((s) => s.calls), used = JSON.stringify(shown) + (shown.some((c) => c[0] === 'heat') ? '"orange" "blue"' : ''); for (const [c, l] of r.legend) assert.ok(used.includes(`"${c}"`), `${m}: legend ${l}`); };
test('7.4 readouts at the ends', () => {
  const r = reader(V.cascadeViz); clean(r({}, 0), 'start'); for (const [k, f, w] of [[5, true, 'dye'], [14, false, 'dye'], [14, false, 'spin']]) clean(r({ show: 'decay', follow: w, 'waves across the box at': k, friction: f }, 15), [k, f, w].join());
  assert.match(String(r({ show: 'decay', follow: 'spin', 'waves across the box at': 10, friction: true }, 15)), /Time 10\.0\. .*\*\*83%\*\*.*\*\*11%\*\*/);
  for (const [k, d] of [[4, 0], [18, 0.3]]) { const x = r({ show: 'stir', 'stirring': k, drag: d }, 15); clean(x, 'stir ' + k); assert.match(String(x), /Time 30\.0;/); assert.match(String(x), /Fitted slope/); assert.equal(/Without drag/.test(x), d === 0); }
  for (const [k, d, q] of [[8, 0, 1], [15, 0.1, 0.25], [10, 0, 1], [4, 0, 1], [18, 0.3, 5]]) { const x = String(r({ show: 'stir', stirring: k, drag: d, 'friction on the smallest eddies (': q }, 15)), m = x.match(/\*\*(\d+)\*\* flow on to larger eddies and (\d+) to smaller ones(?:; the other (\d+)|; the stirred sizes gave up (\d+))?/); assert.ok(m, x); assert.equal(+m[1] + +m[2] + +(m[3] ?? 0) - +(m[4] ?? 0), 100, x); }
  r({ 'friction on the smallest eddies (': 1 });
  assert.match(String(r({ show: 'stir', stirring: 15, drag: 0.1 }, 0.5)), /Too early/); assert.match(String(r({}, 4)), /not fitted until/);
  for (const o of ['inverse', 'waves', 'layers', 'surface']) for (const l of [10, 499, 500, 3000]) clean(r({ show: 'air', proposed: o, wavelength: l }), o + l); assert.match(String(r({ wavelength: 100 })), /8\.5 times/);
});
test('7.5 readouts at the ends', () => {
  const r = reader(V.jetsViz); for (const m of ['runs', 'waves']) for (const q of JET_RUNS) { const x = r({ show: m, β: q.beta, drag: q.mu }); clean(x, [m, q.beta, q.mu].join()); console.log(String(x)); assert.equal(/β alone does not stop/.test(x), m === 'runs' && q.mu === 0 && q.beta > 0); if (m === 'waves' && q.beta) assert.match(String(x), /nearly the same/); for (const c of x.stages[2].calls.filter((c) => c[0] === 'dot')) assert.ok(c[1] <= 7 && c[2] <= 7 && c[2] >= 0, 'dot on the chart'); }
  for (const y of [2016, 2018, 2019]) for (const s of [5, 15, 40]) for (const f of ['half', 'full']) for (const l of [true, false]) { const x = r({ show: 'jove', year: y, smallest: s, Rhines: f, speed: l }); clean(x, [y, s, f, l].join()); if (y === 2016 || s === 40) console.log(y, s, f, l, String(x).split('\n')[0]); }
});
