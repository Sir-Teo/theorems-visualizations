import test from 'node:test'; import assert from 'node:assert/strict'; import { statSync } from 'node:fs';
import * as M from '../content/em/ch08c.model.shared.js'; import * as V from '../content/em/ch08c.viz.js'; import * as D from '../content/em/ch08c.data.shared.js'; import chapter from '../content/em/ch08-c.js'; import syllabus from '../content/em/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), { PI } = Math;
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));

test('plan: num, kind, name and deps are those of the syllabus; file sizes', () => {
  const S = syllabus.chapters.find((c) => c.n === 8).items; assert.deepEqual(chapter.items.map((i) => i.num), ['8.9', '8.10', '8.11', '8.12']);
  for (const i of chapter.items) { const p = S.find((q) => q.num === i.num); assert.equal(i.name, p.name); assert.equal(i.kind, p.kind); for (const d of p.deps) assert.ok(i.deps.includes(d)); const words = i.statement.replace(/\$\$[^$]*\$\$/g, ' ').split(/\s+/).length; assert.ok(words >= 60 && words <= 135, `${i.num} ${words}`); }
  assert.ok(statSync(new URL('../content/em/ch08c.data.shared.js', import.meta.url)).size < 150000);
});

test('8.9: grid energies against sums written out here', () => {
  const L = 12, K = M.dipoleTable(L, 6); let s = 0; for (let j = -400; j <= 400; j++) for (let i = -400; i <= 400; i++) { const x = 3 + i * L, y = 1 + j * L; s += 1 / Math.hypot(x, y) ** 3; } near(K[L + 3], s, 2e-4); near(M.dipoleTable(L, 12)[L + 3], K[L + 3], 2e-5);
  const r = M.seeded(1), spins = Array.from({ length: L * L }, () => (r() < 0.5 ? 1 : -1)), g = 0.3, G = new M.Grid(L, g, spins); let e = 0;
  for (let i = 0; i < L * L; i++) for (let j = 0; j < i; j++) { const x = (i % L) - (j % L), y = Math.floor(i / L) - Math.floor(j / L), dx = Math.min(Math.abs(x), L - Math.abs(x)), dy = Math.min(Math.abs(y), L - Math.abs(y)); e += spins[i] * spins[j] * (g * K[((y + L) % L) * L + ((x + L) % L)] - (dx + dy === 1 ? 1 : 0)); }
  near(G.energy(), e, 1e-8); const before = G.energy(), h = G.h[17] * G.s[17]; G.flip(17); near(G.energy() - before, 2 * h, 1e-9); near(new M.Grid(L, g, G.s).energy(), G.energy(), 1e-9);
  for (const w of [4, 8, 16]) { const n = 64, make = (f) => new M.Grid(n, 0.3, Array.from({ length: n * n }, (_, i) => f(i % n))).energy() / n / n; near(make((x) => (Math.floor(x / w) % 2 ? 1 : -1)) - make(() => 1), M.stripeGain(w, 0.3), 1e-5); }
  for (const G0 of [0.1, 0.2, 0.3, 0.4]) assert.ok(Math.min(...[3, 5, 11, 60].map((w) => M.stripeGain(w, G0))) < 0, 'stripes beat the uniform state'); assert.ok(M.stripeGain(60, 0) > 0);
});
test('8.9: the stored runs can be repeated, and the text counts them rightly', () => {
  const n = 64 * 64, f = D.FILMS[2], times = D.TIMES.slice(0, 5), run = M.quench({ L: 64, g: 0.3, T: 0.6, times, random: M.seeded(1) }); run.forEach((s, k) => assert.deepEqual(V.unpack(f.film[k], n), s));
  for (const q of D.FILMS) { assert.equal(q.cuts.length, 10); q.film.forEach((b, k) => { const w = M.runLength(V.unpack(b, n), 64); assert.equal(q.cuts[0][k], Number.isFinite(w) ? Math.round((2 * n) / w) : 0); }); }
  const end = D.FILMS[0].cuts.map((c) => c.at(-1)); assert.equal(end.filter((c) => c === 0).length, 7); says('8.9', 'seven of ten runs', 'three had two bands', '2,000 sweeps');
  for (const k of [1, 2, 3]) { const late = D.FILMS[k].cuts.map((c) => c.at(-1)); assert.ok(Math.min(...late) > 500); } const m = (k) => D.FILMS[k].cuts.reduce((a, c) => a + c.at(-1), 0); assert.ok(m(1) < m(2) && m(2) < m(3)); // a larger g gives more walls
});
test('8.9: the stored ramps are those of the model; walls move', () => {
  D.RAMPS.forEach((r) => { const R = V.replay(r); assert.equal(R.start.reduce((a, b) => a + b, 0), r.m0); assert.equal(R.rows.at(-1).m, 1); assert.ok(R.wall / R.ups > 0.99); assert.ok(R.rows.every((q, i) => !i || q.H >= R.rows[i - 1].H)); assert.ok(R.rows.at(-1).H < 3); });
  const r = D.RAMPS[0], G = new M.Grid(64, 0.3, V.unpack(r.start, 4096)), [leg] = M.drive(G, M.pinning(4096, r.p, M.seeded(3)), [0.5]), H = leg.events.map((e) => e.H); H.forEach((h, i) => near(h, r.H[i], 6e-4)); assert.deepEqual(leg.events.flatMap((e) => e.list), V.sites(r.list).slice(0, leg.events.reduce((a, e) => a + e.turned, 0)));
});
test('8.9: plate', () => {
  near(M.strayPlate(1e-3, 1e-7), (M.PRESS * 1e-7) / 2, 1e-3 * M.PRESS * 1e-7); near(M.strayPlate(1e-9, 1e-6) / (M.PRESS * 1e-9), 0.1357, 1e-4); near(M.WALL, 2.59e-3, 1e-5); near((2 * M.FESN.K) / M.PRESS, 0.149, 1e-3);
  const ratio = (s) => Math.exp(D.STRIPES.reduce((q, [t, p]) => q + Math.log((M.bestWidth(t * 1e-9, s) * 1e9) / (500 * Math.sqrt(p))), 0) / D.STRIPES.length); near(ratio(2.6e-3), 0.55, 0.005); near(ratio(8.4e-3), 1, 0.01); near(M.bestWidth(8e-7, 2.6e-3) / M.bestWidth(2e-7, 2.6e-3), 2, 0.05); near(M.kittel(5e-7, 2.6e-3), M.bestWidth(5e-7, 2.6e-3), 1e-9);
  says('8.9', '2.6 mJ/m²', 'about 55%', '8.4 mJ/m²', '14 measured points', 'only 0.15');
});

const start = V.unpack(D.REST, 1600), cyc = (p, top) => M.cycled({ L: 40, g: 0.3, start, r: M.pinning(1600, p, M.seeded(7)), top });
test('8.10: work = heat + stored energy in every cycle of the model; closed loops: work = heat', () => {
  for (const p of [0, 0.3, 0.6, 0.9, 1.2]) for (const top of [0.4, 1.2, 1.4, 3]) for (const c of cyc(p, top).until(6)) { near(c.work, c.heat + c.kept, 1e-7, `${p} ${top}`); if (!c.moved) near(c.work, c.heat, 1e-7); assert.ok(c.heat > 0); for (let i = 1; i < c.path.length; i++) assert.ok(c.path[i].heat >= c.path[i - 1].heat - 1e-12); }
  assert.ok(cyc(0.6, 1.2).until(6).every((c) => c.moved > 0)); assert.ok(cyc(0.9, 1.4).until(6)[0].moved > 0); assert.equal(cyc(0.9, 1.4).until(6).at(-1).moved, 0); assert.ok(Math.abs(cyc(0.9, 0.4).until(6).at(-1).path[0].m) < 0.1);
  // the area of a closed loop from its corners alone
  const P = cyc(0.6, 3).until(6).at(-1).path; let a = 0; for (let i = 0; i < P.length; i++) { const q = P[i], w = P[(i + 1) % P.length]; a += (q.H * w.m - w.H * q.m) / 2; } near(Math.abs(a), P.at(-1).work, 1e-9);
});
test('8.10: a field that turns every moment closes the first cycle; several cycles are computed between frames', async () => {
  for (const p of [0, 0.3, 0.6, 0.9, 1.2]) { const D = cyc(p, 3); assert.ok(D.virgin.m > 1590); assert.equal(D.until(1)[0].moved, 0); }
  const direct = cyc(0.6, 1.2).until(6).at(-1), kept = globalThis.document; globalThis.document = {}; try {
    const v = open(V.loopViz), set = (l, x) => v.C.filter((q) => q.label.startsWith(l)).forEach((q) => { q.value = x; }); set('show', 'model'); set('largest', 1.2); set('pinning', 0.6); set('number of', 6); open.redraws = 0;
    assert.match(v.get().t, /Computing cycle 6 .* shows cycle 1:/); for (let i = 0; i < 400 && !open.redraws; i++) await new Promise((r) => setTimeout(r, 10)); assert.equal(open.redraws, 1); const { t } = v.get(); assert.match(t, /^Cycle 6: /); assert.ok(t.includes(`**${direct.work.toFixed(3)}**`), t);
    set('largest', 3); assert.match(v.get().t, /same as cycle 1.*\n.*closed/);
  } finally { if (kept === undefined) delete globalThis.document; else globalThis.document = kept; }
});
test('8.10: steel loops and Steinmetz', () => {
  const pts0 = (k) => D.STEEL[k].map((P) => Math.max(...P.map((q) => q[1])));
  const area = (P) => Math.abs(M.workAlong(P).at(-1)); [46, 144.7, 344.9].forEach((w, i) => near(area(D.STEEL.NO[i]), w, 0.2)); [114.6, 152.1, 188.5].forEach((w, i) => near(area(D.STEEL.GO[i]), w, 0.2)); for (const k of ['NO', 'GO']) for (const P of D.STEEL[k]) near(M.workAlong(V.noLag(P)).at(-1), 0, 1e-9);
  near(M.crossings(D.STEEL.NO[2]).Hc, 50, 0.5); const ew = D.EWING.map(([b, w]) => [b * 1e-4, w / 10]); near(M.power(ew).n, 1.554, 5e-4); near(M.power(D.FAST.map(([b, w]) => [b, w])).n, 1.611, 1e-3); [375, 1082, 2190, 2956, 4080, 5510, 6260, 6690, 8310, 10190].forEach((c, i) => near((0.002 * D.EWING[i][0] ** 1.6) / c, 1, 0.012));
  // Steinmetz's coefficient belongs to the iron: 0.002 for Ewing's table, 0.002434 for the series at 205 Hz (summary table of the 1892 paper)
  for (const [k, rows, most] of [['ewing', D.EWING, 10], ['fast', D.FAST, 6.5]]) { const off = rows.map(([b, w]) => 100 * (w / 10 / V.steinmetz(k)(b * 1e-4) - 1)); assert.ok(Math.max(...off.map(Math.abs)) < most, `${k}: ${off}`); assert.ok(Math.min(...off) < 0 && Math.max(...off) > 0); } near(V.steinmetz('fast')(1), 0.0002434 * 1e4 ** 1.6, 1e-9);
  says('8.10', '0.002434', '0.5 to 1.5 T', '1.5 to 1.8 T'); near(pts0('NO')[0], 0.5, 0.01); near(pts0('NO')[2], 1.51, 0.01); near(pts0('GO')[0], 1.5, 0.01); near(pts0('GO')[2], 1.8, 0.01);
  const law = M.power([[1, 3], [2, 24], [4, 192]]); near(law.n, 3, 1e-12); near(law.miss, 0, 1e-12); const pts = (k) => D.STEEL[k].map((P) => [Math.max(...P.map((q) => q[1])), area(P)]); near(M.power(pts('NO')).n, 1.81, 0.005); near(M.power(pts('GO')).n, 2.65, 0.005); says('8.10', '1.55', '1.61', '1.81', '2.65', '1.45', '50 A/m', '4,000 A/m', '143,000 A/m');
});

test('8.11: ring against the checked values, limits and the energy method', () => {
  const F = M.iron(D.IRON.first), S = M.iron(D.IRON.shaken), B = (I, o) => M.ring(I, o).B; [[0.1, 1.003], [0.5, 0.668], [1, 0.424], [2, 0.239], [3, 0.167], [5, 0.105]].forEach(([g, b]) => near(B(F, { NI: 500, g: g / 1000 }), b, 6e-4)); [[0.1, 1.19], [1, 0.567], [2, 0.303], [5, 0.124]].forEach(([g, b]) => near(B(S, { NI: 500, g: g / 1000 }), b, 6e-4));
  const cut = (share) => 100 * (1 - B(F, { NI: 500, g: 0.001, share }) / B(F, { NI: 500, g: 0.001 })), wide = 100 * (1 - B(F, { NI: 500, g: 0.002 }) / B(F, { NI: 500, g: 0.001 })); near(wide, 43, 0.8); near(cut(0.5), 21, 0.6); assert.ok(cut(0.3) < wide && cut(0.2) > wide); says('8.11', 'falls by 43%', '30%', '20%');
  for (const NI of [100, 500, 900]) for (const g of [0, 0.001, 0.005]) for (const share of [0.1, 1]) for (const fringe of [false, true]) for (const I of [F, S]) { const X = M.ring(I, { NI, g, share, fringe }); near(X.dropIron + X.dropGap, NI, 1e-6 * NI); near(I.H(X.Biron), X.Hiron, 1e-6); assert.ok(X.Hiron <= I.Hmax && X.B > 0); }
  // pull = growth of the co-energy ∫Φ dNI when the keeper comes closer, at constant ampere-turns
  const co = (g) => { let s = 0; const n = 900; for (let i = 0; i < n; i++) s += M.ring(F, { NI: (600 * (i + 0.5)) / n, g, gaps: 2 }).flux * (600 / n); return s; }, g = 0.0008, e = 2e-5, X = M.ring(F, { NI: 600, g, gaps: 2 }), force = (co(g - e) - co(g + e)) / (2 * e); near(force / M.pullOf(X.B), 1, 0.01);
  near(M.needed(F, M.pullOf(X.B), g), 600, 1e-3);
});
test('8.11: field at the edge of a gap, against a relaxation of Laplace’s equation', () => {
  const q0 = 1 / M.edgeB(0); near(Math.log((q0 + 1) / (q0 - 1)), 2 * q0, 1e-6); near(M.edgeB(0), 0.8336, 1e-4); let s = 0; const n = 40000; for (let i = 0; i < n; i++) { const x = -1 + (5 * (i + 0.5)) / n; s += ((M.edgeB(x) - (x > 0 ? 1 : 0)) * 5) / n; } near(M.edgeFlux(1), s, 1e-4); near(M.edgeFlux(1.082), 0.5, 1e-3); says('8.11', '1.1 gap widths', '43%');
  for (const sv of [-2, 0, 1, 2]) { const L = M.edgeLine(sv, 40), [x, y] = L[0]; near(y, 0, 1e-9); near(M.edgeB(x), 1 / Math.sqrt(1 + Math.exp(sv)), 1e-6); const [xe, ye] = L.at(-1); sv <= 0 ? near(ye, 0.5, 1e-6) : (near(xe, 0, 1e-6), assert.ok(ye > 0.5)); }
  // potential 1 on the iron (x ≥ 0, y ≥ 1/2), 0 on y = 0, on a grid of 1/12 gap, 6 gaps wide and high; far borders: no field through them
  const m = 12, W = 9 * m, H = 6 * m, X0 = 6 * m, u = new Float64Array((W + 1) * (H + 1)), at = (i, j) => j * (W + 1) + i, fix = (i, j) => (j === 0 ? 0 : i >= X0 && j >= m / 2 ? 1 : null); for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) u[at(i, j)] = fix(i, j) ?? 0.5;
  for (let k = 0; k < 1500; k++) for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { if (fix(i, j) !== null) continue; const a = u[at(i ? i - 1 : 1, j)] + u[at(i < W ? i + 1 : W - 1, j)] + u[at(i, j - 1)] + u[at(i, j < H ? j + 1 : H - 1)]; u[at(i, j)] += 1.9 * (a / 4 - u[at(i, j)]); }
  for (const x of [-1, -0.5, 0, 0.5, 1]) near((u[at(X0 + x * m, 1)] * m) / 2, M.edgeB(x), 0.02, `x=${x}`);
});

test('8.12: exact field against sums of rings and of charged discs; published values', () => {
  const sheet = (r, z, L, k) => M.simpson((q) => M.loop(r, z - q)[k], -L / 2, L / 2, 3000); for (const L of [0.4, 3, 10]) for (const [r, z] of [[0.3, 0.1], [0.8, L / 2 + 0.2], [1.5, 0.4], [2, L]]) { const b = M.sheetB(r, z, L); near(b[0], sheet(r, z, L, 1), 1e-7); near(b[1], sheet(r, z, L, 0), 1e-7); }
  // H from magnetic charge ±M on the two faces: an independent route
  const disc = (r, z) => { let a = 0, b = 0; const n = 240, m = 240; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = (i + 0.5) / n, t = (2 * PI * (j + 0.5)) / m, x = r - q * Math.cos(t), y = q * Math.sin(t), w = (q / n) * ((2 * PI) / m) / (4 * PI * Math.hypot(x, y, z) ** 3); a += x * w; b += z * w; } return [a, b]; };
  for (const [r, z] of [[0.3, 0.2], [0.6, -0.9], [1.4, 0.5], [0.5, 2.1]]) { const p = disc(r, z - 1.5), q = disc(r, z + 1.5), h = M.magnetH(r, z, 3); near(h[0], p[0] - q[0], 2e-4); near(h[1], p[1] - q[1], 2e-4); }
  [[0.2, 0.196, 0.186], [1, 0.707, 0.447], [2, 0.894, 0.485], [5, 0.981, 0.498]].forEach(([k, c, f]) => { near(M.axisB(0, 2 * k), c, 6e-4); near(M.axisB(k, 2 * k), f, 6e-4); near(M.sheetB(0, 0, 2 * k)[1], M.axisB(0, 2 * k), 1e-9); }); says('8.12', '0.196, 0.707, 0.894 and 0.981', '0.186, 0.447, 0.485 and 0.498', '0.602 T', '0.531 T', '5% and 7%');
  D.FACES.forEach((f, i) => near(f.Br * M.axisB(f.L / f.D + (2 * f.at) / f.D, (2 * f.L) / f.D), [0.602, 0.531][i], 6e-4)); const gap = D.TUBE.map((t) => 100 * (t[2] / t[3] - 1)); near(Math.max(...gap), 5.4, 0.1); near(Math.min(...gap), -6.7, 0.1);
});
test('8.12: lines carry equal flux; H lines run from N to S; circulation of H is zero, of B µ0 n I', () => {
  for (const L of [0.4, 3, 10]) { const Q = M.lines(L, 6, [6, L / 2 + 4]); assert.ok(Q.out.length === Q.inB.length && Q.out.length > 0); Q.inB.forEach((p, k) => p.filter((_, i) => i % 9 === 0).forEach(([r, z]) => near(M.flux(r, z, L), (k + 1) / 12, 4e-4))); Q.out.forEach((p, k) => p.filter((_, i) => i % 40 === 0).forEach(([r, z]) => near(M.flux(r, z, L), (k + 1) / 12, 2e-3, `L=${L}`))); Q.inH.forEach((p) => assert.ok(p.at(-1)[1] < p[0][1] && p[0][1] > L / 2 - 1e-6)); }
  const L = 3, R = 1.8, Z = 2.6, sum = (F) => M.simpson((z) => F(0.4, z)[1], -Z, -1.5 - 1e-9, 400) + M.simpson((z) => F(0.4, z)[1], -1.5 + 1e-9, 1.5 - 1e-9, 2000) + M.simpson((z) => F(0.4, z)[1], 1.5 + 1e-9, Z, 400) + M.simpson((r) => F(r, Z)[0] - F(r, -Z)[0], 0.4, R, 400) - M.simpson((z) => F(R, z)[1], -Z, Z, 2000); near(sum((r, z) => M.magnetH(r, z, L)), 0, 1e-5); near(sum((r, z) => M.sheetB(r, z, L)), 3, 1e-5);
  near(M.worst(20, 3, 0.5) / M.worst(40, 3, 0.5), 4, 0.1); near(M.worst(10, 3, 0.5, 200) / M.worst(10, 3, 0.5), 1, 0.05); near(M.ringsB(4000, 0.5, 0.3, 3)[1], M.sheetB(0.5, 0.3, 3)[1], 1e-5);
});

/** Runs a view without a browser: numbers given to the stages are checked, the readout and the legend are returned. */
const PALETTE = ['accent', 'blue', 'orange', 'green', 'red', 'gold', 'purple', 'teal', 'pink', 'ink', 'muted', 'faint', 'grid', 'panel'];
function open(fn) {
  const C = [], seen = new Set(), bad = (a) => { for (const q of a) if (typeof q === 'number') assert.ok(Number.isFinite(q), 'finite'); else if (Array.isArray(q)) bad(q); else if (q && typeof q === 'object' && typeof q.color === 'string') { assert.ok(PALETTE.includes(q.color), q.color); seen.add(q.color); } }; let draw, read, rows = [];
  const stage = (o) => { const s = { o, el: { style: {} }, sx: 30, sy: 30, x: o.x, y: o.y }; return new Proxy(s, { get: (t, k) => { if (k in t) return t[k]; if (k === 'bounds') return { x: t.x, y: t.y }; if (k === 'setView') return (x, y) => { bad([x, y]); assert.ok(x[1] > x[0] && y[1] > y[0]); t.x = x; t.y = y; }; if (k === 'raster') return (f) => { for (const u of [0.02, 0.5, 0.98]) for (const w of [0.02, 0.5, 0.98]) bad([f(t.x[0] + u * (t.x[1] - t.x[0]), t.y[0] + w * (t.y[1] - t.y[0]))]); }; return (...a) => { if (t.el.style.display !== 'none') bad(a); }; } }); };
  const add = (label, value, o) => { const c = { label, value, el: { hidden: false }, set(x) { this.value = x; }, ...o }; C.push(c); return c; };
  fn({ stage, select: (l, o, x) => add(l, x, { options: o.map((q) => q.value) }), slider: (l, a, b, x, o = {}) => { o.fmt?.(a); o.fmt?.(b); return add(l, x, { a, b, whole: o.int }); }, toggle: (l, x) => add(l, x, { options: [false, true] }), button: (l, press) => add(l, 0, { press }), soundButton: (l, press) => add(l, 0, { sound: press }), legend: (r) => { rows = r; }, render: (f) => { draw = f; }, onCleanup: () => {}, invalidate: () => { open.redraws = (open.redraws ?? 0) + 1; }, readout: (f) => { read = f; }, ramp: () => [1, 2, 3], rng: M.seeded, color: () => '#000' });
  return { C, get: () => { seen.clear(); draw(); const t = read(); assert.ok(t.length > 40 && !/NaN|undefined|Infinity|null|--|−−/.test(t), t); assert.ok(t.replace(/\*\*/g, '').length <= 275, `${t.length}: ${t}`); assert.ok(t.split('\n').length <= 3); for (const [c] of rows) assert.ok(PALETTE.includes(c)); return { t, rows, seen }; } };
}
for (const [num, fn, modes] of [['8.9', V.domainViz, 3], ['8.10', V.loopViz, 3], ['8.11', V.circuitViz, 3], ['8.12', V.magnetViz, 3]]) test(`${num}: readouts at the ends and at mixed settings`, () => {
  const v = open(fn), mode = v.C[0], r = M.seeded(9); assert.equal(mode.options.length, modes); const longest = {};
  for (const m of mode.options) { mode.value = m; v.get(); for (let k = 0; k < 60; k++) { for (const c of v.C.slice(1)) { if (c.el.hidden) continue; if (c.options) c.value = c.options[Math.floor(r() * c.options.length)]; else if (c.a !== undefined) { const u = r(), x = u < 0.3 ? c.a : u > 0.7 ? c.b : c.a + (c.b - c.a) * r(); c.value = c.whole ? Math.round(x) : x; } } const { t, rows, seen } = v.get(); longest[m] = Math.max(longest[m] ?? 0, t.length); for (const [c] of rows) if (c !== 'blue' && c !== 'red' && c !== 'gold' && !(m === 'ramp' && c === 'purple')) assert.ok(seen.has(c), `${m}: ${c} is in the legend but not drawn`); } }
  if (num === '8.9') { const s = v.C.find((c) => c.sound); let n = 0; s.sound({ samples: (a) => { n = a.length; assert.ok(a.every(Number.isFinite)); } }); assert.equal(n, 66150); }
});
test('what the captions promise', () => {
  const at = (fn, set) => { const v = open(fn); for (const [l, x] of Object.entries(set)) { const c = v.C.filter((q) => q.label.startsWith(l)); assert.ok(c.length, l); c.forEach((q) => { q.value = x; }); } return v.get().t; };
  const film = (k) => at(V.domainViz, { show: 'film', sweeps: k }); assert.match(film(11), /\*\*7\*\* have only one domain left; the mean width in the other 3 is \*\*30 sites/); assert.match(film(10), /other 5 is \*\*42 sites/); assert.match(film(9), /coupling alone: \*\*36 sites\*\*\. Every/);
  const purple = (p, H) => { const v = open(V.domainViz); for (const [l, x] of [['show', 'ramp'], ['outer', H], ['pinning', p]]) v.C.find((q) => q.label.startsWith(l)).value = x; return v.get().rows.some((r) => r[0] === 'purple'); }; assert.ok(purple('1', 0.8)); assert.ok(!purple('1', 0)); assert.ok(!purple('1', 3)); for (let h = 0; h <= 3; h += 0.05) assert.ok(!purple('0.3', h));
  assert.match(at(V.magnetViz, { object: 'coil', 'length /': 0.2, 'lines of': 'H' }), /there is no M here/); near(M.magnetH(0, 0, 0.4)[1], -0.804, 1e-3); says('8.12', 'four fifths of −M', 'Go back to the bar magnet'); says('8.10', 'Put it back');
  assert.match(at(V.circuitViz, {}), /43%/); assert.match(at(V.circuitViz, { iron: 'first', 'iron section': 20, 'iron curve': 'first' }), /iron matters more/); assert.doesNotMatch(at(V.circuitViz, { 'iron section': 30 }), /iron matters more/);
  assert.match(at(V.loopViz, { show: 'model' }), /not closed/); assert.match(at(V.loopViz, { show: 'model', 'number of': 6 }), /is \*\*closed/); assert.match(at(V.loopViz, { show: 'model', 'number of': 6, largest: 1.2, pinning: 0.6 }), /not closed/); assert.match(at(V.loopViz, { 'take out': true }), /all the work comes back: total over the cycle \*\*0\.0 J/);
  assert.match(at(V.circuitViz, { show: 'lift', distance: 0.02 }), /it holds/); assert.match(at(V.circuitViz, { show: 'lift', 'ampere': 100, load: 30, distance: 0.02 }), /falls off/); assert.match(at(V.magnetViz, { 'length /': 0.2, 'lines of': 'H' }), /−8\d\d kA\/m/);
});
