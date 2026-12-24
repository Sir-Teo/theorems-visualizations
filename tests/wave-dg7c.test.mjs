// Checks of the models and views of DG 7.6, 7.7 and 7.11.
import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/dg/ch07c.model.shared.js'; import * as V from '../content/dg/ch07c.viz.js'; import chapter from '../content/dg/ch07-c.js'; import syllabus from '../content/dg/syllabus.js';
const { PI, TAU } = M, near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...s) => s.forEach((x) => assert.ok(text[n].includes(x), `${n}: ${x}`));
const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));

test('plan is kept', () => { const c = syllabus.chapters.find((q) => q.n === 7); assert.deepEqual(chapter.items.map((i) => i.num), ['7.6', '7.7', '7.11']); for (const i of chapter.items) { const p = c.items.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); assert.deepEqual(i.deps, p.deps); } });

test('7.6 Enneper: H, K, area, crossings', () => {
  for (const [u, v] of [[0, 0], [0.7, -0.4], [1.5, 1.2]]) { const c = M.curvatures(M.enneper, u, v); near(c.H, 0, 1e-7); near(c.K, -4 / (1 + u * u + v * v) ** 4, 1e-6); const [x, y, z] = M.enneper(u, v), r2 = u * u + v * v; near(x * x + y * y + (4 / 3) * z * z, r2 * (1 + r2 / 3) ** 2, 1e-12); }
  near(M.enneperArea(1), PI * (1 + 1 + 1 / 3), 1e-12); assert.equal(M.crossingReach(1.73), null); assert.ok(M.crossingReach(1.74) > 0);
  for (const u of [0, 0.3, 0.8]) { const w = Math.sqrt(3 + 3 * u * u); near(dist(M.enneper(u, w), M.enneper(u, -w)), 0, 1e-12); near(dist(M.enneper(w, u), M.enneper(-w, u)), 0, 1e-12); }
  // no other coincidence: random pairs on one circle that share a place are mirror pairs on the hyperbolas
  let least = 9; for (let i = 0; i < 360; i++) for (let j = 0; j < i; j++) { const a = (i * TAU) / 360, b = (j * TAU) / 360, r = 1.7; if (Math.min(i - j, 360 - i + j) < 20) continue; least = Math.min(least, dist(M.enneper(r * Math.cos(a), r * Math.sin(a)), M.enneper(r * Math.cos(b), r * Math.sin(b)))); } assert.ok(least > 0.05, `gap ${least}`);
});
test('7.6 the push', () => {
  assert.ok(M.pushQuadratic(0.99) > 0 && M.pushQuadratic(1.01) < 0); near(M.pushQuadratic(1), 0, 1e-12);
  for (const R of [0.5, 0.8, 1.3, 2]) near(M.pushedArea(R, 1e-3) / 1e-6, M.pushQuadratic(R), 1e-3 * (1 + Math.abs(M.pushQuadratic(R))), `R=${R}`);
  // against the area of a fine mesh
  for (const [R, t] of [[0.8, 0.3], [1.3, -0.4], [2.2, 0.4]]) { let s = 0; const n = 200, m = 400, h = 1e-5; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const r = (R * (i + 0.5)) / n, a = (TAU * (j + 0.5)) / m, P = (q, b) => M.pushed(q * Math.cos(b), q * Math.sin(b), R, t), A = P(r + h, a), B = P(r - h, a), C = P(r, a + h), D = P(r, a - h), u = A.map((x, k) => (x - B[k]) / (2 * h)), w = C.map((x, k) => (x - D[k]) / (2 * h)); s += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]); } s *= (R / n) * (TAU / m); near(s - M.enneperArea(R), M.pushedArea(R, t), 2e-4 * M.enneperArea(R), `mesh R=${R}`); }
  for (let a = 0.05; a < TAU; a += 0.7) near(dist(M.pushed(1.3 * Math.cos(a), 1.3 * Math.sin(a), 1.3, 0.4), M.enneper(1.3 * Math.cos(a), 1.3 * Math.sin(a))), 0, 1e-12, 'the wire stays');
  // the function psi solves the equation in the text
  const psi = (u, v) => (1 - u * u - v * v) / (1 + u * u + v * v), h = 1e-3, [u, v] = [0.4, 0.3]; near((psi(u + h, v) + psi(u - h, v) + psi(u, v + h) + psi(u, v - h) - 4 * psi(u, v)) / h ** 2 + (8 * psi(u, v)) / (1 + u * u + v * v) ** 2, 0, 1e-5);
  assert.ok(M.pushedArea(1.05, 0.15) < 0 && M.pushedArea(1.05, 0.4) > 0); says('7.6', 'at $R=1.05$, a small push saves area and a large one costs it');
});
test('7.6 Scherk', () => {
  for (const [x, y] of [[0.5, 0.4], [-1.2, 0.9]]) for (const c of [0.5, 1, 1.6]) near(M.curvatures((a, b) => [a, b, M.scherk(a, b, c)], x, y).H, M.scherkH(x, y, c), 1e-6); near(M.scherkH(0.7, -0.7, 1.6), 0, 1e-15); near(M.scherkK(0.5, 0.4), M.curvatures((a, b) => [a, b, M.scherk(a, b, 1)], 0.5, 0.4).K, 1e-5);
  const T = M.scherkTile(1.3, 2); for (const p of T.verts) { if (Math.abs(Math.cos(p[0])) > 1e-9 && Math.abs(Math.cos(p[1])) > 1e-9) near(p[2], M.scherk(p[0], p[1], 1.3), 1e-9); assert.ok(Math.abs(p[2]) <= 2 + 1e-9); }
  const C = M.scherkCap(1.2); for (const p of C.verts) { near(p[2], M.scherk(p[0], p[1]), 1e-14); near(Math.hypot(p[3], p[4], p[5]), 1, 1e-12); }
});
test('7.7 Costa: the stated integral, H, loops, curvature, slices', () => {
  near(M.E1, 6.875185818, 1e-8); near(M.G2, 189.0727, 1e-4); near(M.weier(0.5, 0).p[0], M.E1, 1e-10);
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  for (const [u, v] of [[0.31, 0.17], [0.6, 0.65], [-0.2, 0.3], [2.3, 1.2]]) for (const s of [1, 1.3]) {
    const c = M.curvatures((a, b) => M.costa(a, b, s), u, v, 1e-3); near(c.H, 0, 1e-4); const { p, d } = M.weier(u, v); assert.ok(dist(mul(d, d), [4 * mul(p, mul(p, p))[0] - M.G2 * p[0], 4 * mul(p, mul(p, p))[1] - M.G2 * p[1]]) < 1e-7 * Math.hypot(...d) ** 2);
    const f = [p[0] / 2, p[1] / 2], g = div([s * Math.sqrt(TAU * M.G2), 0], d), g2 = mul(g, g), F1 = mul(f, [1 - g2[0], -g2[1]]), F2 = mul([0, 1], mul(f, [1 + g2[0], g2[1]])), F3 = mul([2 * f[0], 2 * f[1]], g), h = 1e-5, du = M.costa(u + h, v, s).map((x, k) => (x - M.costa(u - h, v, s)[k]) / (2 * h)), dv = M.costa(u, v + h, s).map((x, k) => (x - M.costa(u, v - h, s)[k]) / (2 * h));
    [F1, F2, F3].forEach((F, k) => { near(du[k], F[0], 1e-5 * (1 + Math.abs(F[0])), `x${k} u`); near(dv[k], -F[1], 1e-5 * (1 + Math.abs(F[1])), `x${k} v`); });
    const q = div([p[0] - M.E1, p[1]], [p[0] + M.E1, p[1]]); near(M.costa(u, v, s)[2], (s * Math.sqrt(TAU) / 4) * Math.log(Math.hypot(...q)), 1e-9);
  }
  for (const s of [0.6, 1, 1.4]) { const a = M.loopShift(s), b = M.loopShift(s, 'imag'), g = (PI / 2) * (s * s - 1); near(Math.abs(a[0]), Math.abs(g), 1e-9); near(a[1], 0, 1e-9); near(a[2], 0, 1e-9); near(b[0], 0, 1e-9); near(Math.abs(b[1]), Math.abs(g), 1e-9); near(M.opening(s), g, 1e-12); }
  const K = M.costaCurvature(5); near(K.whole / PI, -12, 1e-3); assert.ok(K.part > K.whole); near(M.costaCurvature(100).part / PI, -12, 1e-2);
  for (const h of [-1, 0.05, 0.4, 2]) { const C = M.costaSlice(h); near(dist(C[0].slice(2), C[C.length - 1].slice(2)), 0, 1e-6, 'closed'); for (const q of C) near(q[4], h, 1e-9); }
  for (const t of [0.1, 0.24]) { const [x, y, z] = M.costa(t, t); near(z, 0, 1e-9); near(Math.abs(x), Math.abs(y), 1e-9); } // the straight lines
  for (const c of [0, 1, 2]) for (const R of [3, 3.4, 6, 14, 100]) for (const q of M.costaRim(c, R, 64)) { near(Math.hypot(q.p[0], q.p[1]), R, 1e-6 * R); assert.ok(q.q < 0.25); }
  assert.equal(M.costaSlice(0), null);
});
test('7.7 no two sheets of the drawn mesh cross in a sample', () => { const pts = []; for (let i = 0; i < 60; i++) for (let j = 0; j < 60; j++) { const u = -0.25 + (i + 0.37) / 60, v = -0.25 + (j + 0.41) / 60, p = M.costa(u, v); if (Math.hypot(p[0], p[1]) < 6) pts.push([u, v, p]); } let least = 9; for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) { const a = pts[i], b = pts[j], du = Math.abs(a[0] - b[0]), dv = Math.abs(a[1] - b[1]); if (Math.hypot(Math.min(du, 1 - du), Math.min(dv, 1 - dv)) < 0.2) continue; least = Math.min(least, dist(a[2], b[2])); } assert.ok(least > 0.05, `${least}`); });
test('7.11 graphs over the disc and the bound', () => {
  let last = 0; for (const b of [10, 30, 45, 60, 65, 75, 80]) { const S = M.rimGraph((b * PI) / 180), k = -S.K; assert.ok(k > last && k < M.SHARP); last = k; for (const f of [0.1, 0.7, 1.9]) { const p = M.rimPoint(S, 1, f); near(Math.hypot(p[0], p[1]), 1, b < 78 ? 1e-4 : 5e-3); } const c = M.curvatures((r, f) => M.rimPoint(S, r, f), 0.5, 0.6, 1e-3); near(c.H, 0, 1e-4); }
  near(-M.rimGraph(PI / 3).K, 1.36701, 1e-4); near(100 * last / M.SHARP, 64, 0.5); says('7.11', 'reaches 64% of the bound'); near(100 * 3.9213 / M.SHARP, 80, 0.7);
  const S = M.rimGraph((65 * PI) / 180), m = M.rimMesh(S, 28, 16), rim = m.verts.slice(-128); rim.forEach((p, i) => { near(Math.hypot(p[0], p[1]), 1, 1e-4); const q = rim[(i + 1) % 128]; assert.ok(dist(p.slice(0, 3), q.slice(0, 3)) < 0.35, `rim step ${i}`); }); for (const p of m.verts) near(Math.hypot(p[3], p[4], p[5]), 1, 1e-9);
  for (const x of [0.05, 0.4]) near(M.rimAxis(S, x), (-S.K) ** 0.5 * x * x / 2, 0.2 * x * x);
  near(M.coverage(1, 1), 1, 0); near(M.coverage(1, PI / Math.SQRT2), 2 / PI, 1e-9); // the inscribed square
});
test('7.11 cones', () => { for (const k of [2, 3, 4, 5, 6]) { const F = M.leaf(k); assert.equal(F.cross !== null, k < 4); assert.equal(M.coneDiscriminant(k) < 0, k < 4); if (F.cross) { near(F.cross.p, F.cross.q, 1e-6); assert.ok(F.cross.ratio < 1); } else for (const [p, q] of F.pts) assert.ok(q > p); } near(M.leaf(2).cross.ratio, 0.9815, 1e-4); near(M.leaf(3).cross.ratio, 0.999894, 1e-6); near(M.leaf(3).cross.R, 4.497544, 1e-6); for (const k of [2, 3]) near(M.leaf(k, 8, 0.004).cross.ratio, M.leaf(k, 8, 0.002).cross.ratio, 1e-10, 'half the step');
  // k ≥ 4: the magnified distance levels off well above the cone
  for (const k of [4, 5, 6]) { const m = -M.coneDecay(k); near(m * m + (2 * k - 3) * m + 2 * k - 2, 0, 1e-12); const d = M.leaf(k).pts.map(([p, q]) => [Math.hypot(p, q), ((q - p) / Math.SQRT2) * Math.hypot(p, q) ** -m]).filter((p) => p[0] <= 50); for (const [, y] of d) assert.ok(y > 0.5 && y < 1.05, `${k} ${y}`); near(d.at(-1)[1] / d.find((p) => p[0] > 20)[1], 1, 0.03); }
  for (const m of [-2, -3]) assert.equal(m * m + 5 * m + 6, 0); });
test('renderer: hidden parts and clipping', () => { const tri = (z) => [[-1, -1, z, 0, 0, 1, z], [1, -1, z, 0, 0, 1, z], [0, 1, z, 0, 0, 1, z]], mesh = M.pack({ verts: [...tri(0), ...tri(0.5)], tris: [[0, 1, 2], [3, 4, 5]] }), W = 40, view = { W, H: W, k: 15, yaw: 0, pitch: PI / 2, center: [0, 0, 0] }, at = (o) => { const px = new Uint8ClampedArray(4 * W * W), keep = M.raster(mesh, view, px, (a, b, c, l, m, n, s, out) => { out[0] = 200; out[1] = 0; out[2] = 0; }, o); return [keep.face[20 * W + 20], px[4 * (20 * W + 20) + 3], px[3]]; }; const [top] = at({}), [under] = at({ clip: [{ slot: 6, max: 0.2 }] }); assert.deepEqual([top, under].sort(), [0, 3]); assert.equal(at({})[1], 255); assert.equal(at({})[2], 0); });

function run(fn) {
  const controls = [], stages = [], noop = () => {}; let draw, read, legend = [], count = 0;
  const add = (label, value, o) => { const c = { label, value, ...o, el: { hidden: false } }; controls.push(c); return c; };
  const stage = (o) => { const s = { o, el: { style: {} }, xr: o.x, yr: o.y, calls: [], setView(x, y) { s.xr = x; s.yr = y; }, clip: (f) => f(), raster: noop, W: 300, H: 300 }; for (const k of ['path', 'poly', 'line', 'rect', 'dot', 'text', 'arrow', 'vline']) s[k] = (...a) => s.calls.push([k, a]); stages.push(s); return s; };
  const stage3d = (o) => { const s = stage(o); Object.assign(s, { yaw: o.yaw, pitch: o.pitch, zoom: 1, ctx: new Proxy({}, { get: () => noop, set: () => true }), project: (p) => { assert.ok(p.every(Number.isFinite), `point ${p}`); return [p[0], p[1], p[2]]; } }); return s; };
  fn({ stage, stage3d, color: (c) => { stages[0].calls.push(['ink', [{ color: c }]]); return c; }, rgb: () => [100, 100, 100, 255], invalidate: noop, onCleanup: noop, select: (l, o, d) => add(l, d, { options: o.map((q) => q.value) }), slider: (l, a, b, d, o = {}) => add(l, d, { a, b, ...o }), toggle: (l, d) => add(l, d), legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; count++; } });
  const go = (set = {}) => {
    for (const [l, x] of Object.entries(set)) { const c = controls.find((q) => q.label.replace(/[${}]/g, '').startsWith(l)); assert.ok(c, l); c.value = x; if (l === 'turn') stages[0].yaw = (x * PI) / 180; } stages.forEach((s) => { s.calls = []; }); draw(); const out = read(), at = JSON.stringify(set) + out, plain = out.replace(/\*\*|[${}\\]/g, '');
    assert.equal(count, 1); assert.doesNotMatch(out, /NaN|undefined|Infinity|null|−0(\.0+)?(?![.\d])/, at); assert.ok(plain.length <= 270, `${plain.length} ${at}`); assert.equal(new Set(legend.map((r) => r[1])).size, legend.length);
    const shown = stages.filter((s) => s.el.style.display !== 'none'), used = JSON.stringify([...shown.flatMap((s) => s.calls), ...stages[0].calls]); for (const r of legend) if (!r[2]?.area) assert.ok(used.includes(`"${r[0]}"`), `legend ${r[1]} ${at}`);
    const named = new Set([...legend.map((q) => q[0]), 'ink', 'muted', 'faint', 'panel']); for (const q of used.matchAll(/"(?:color|fill)":"(\w+)"/g)) assert.ok(named.has(q[1]), `${q[1]} without a legend entry ${at}`);
    const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x)); for (const s of shown) for (const [k, a] of s.calls) { assert.ok(!bad(a), `${k} ${s.o.title} ${at}`); if (k === 'dot' && s.o.axes === 'box') assert.ok(a[0] >= s.xr[0] - 1e-9 && a[0] <= s.xr[1] + 1e-9 && a[1] >= s.yr[0] - 1e-9 && a[1] <= s.yr[1] + 1e-9, `dot off ${s.o.title} ${at}`); }
    return out;
  };
  return Object.assign(go, { controls, stages });
}
test('7.6 readouts', () => {
  const r = run(V.classicViz); for (const R of [0.3, 1, 1.01, 1.73, 1.74, 2.2]) { const o = r({ show: 'grow', 'radius R': R }); assert.match(o, R > 1.735 ? /meets itself/ : R > 1 ? /embedded/ : /none has less area/); }
  for (const R of [0.3, 0.99, 1, 1.01, 1.3, 2.2]) for (const t of [-0.4, -0.01, 0, 0.01, 0.4]) { const o = r({ show: 'push', 'radius R': R, 'push t': t }); if (t === 0) assert.match(o, /by \*\*0\*\*/); if (Math.abs(t) === 0.01) assert.match(o, R > 1 ? /by \*\*−/ : /by \*\*\+/); }
  for (const c of [0.4, 0.99, 1, 1.01, 1.8]) for (const h of [0.5, 4]) for (const many of [true, false]) assert.match(r({ show: 'board', 'height factor': c, 'cut the': h, several: many }), c === 1 ? /\$c=1\$/ : /not minimal/);
  let big = 0; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) big = Math.max(big, Math.abs(M.curvatures((x, y) => [x, y, M.scherk(x, y, 1)], 0.2 * i, 0.2 * j).H)); assert.ok(big < 1e-7, `${big}`);
});
test('7.6 the picture fits at every turn and tilt', () => {
  for (const R of [0.3, 0.5, 1, 1.5, 1.9, 2.2]) for (const t of [0, 0.4, -0.4]) for (let p = -87; p <= 87; p += 6) { const P = (p * PI) / 180, high = Math.max(1.03 * M.enneperHalf(R, P), t ? Math.abs(t) + 0.12 : 0); for (let i = 1; i <= 10; i++) for (let j = 0; j < 90; j++) { const r = (R * i) / 10, a = (TAU * j) / 90, q = M.pushed(r * Math.cos(a), r * Math.sin(a), R, t), l = Math.hypot(q[0], q[1]); assert.ok(l < 1.03 * M.enneperReach(R), `wide ${R} ${t}`); assert.ok(Math.max(...Array.from({ length: 24 }, (_, k) => Math.abs(q[2] * Math.cos(P) + (q[0] * Math.sin(k * PI / 12) + q[1] * Math.cos(k * PI / 12)) * Math.sin(P)))) < high, `high ${R} ${t} ${p}`); } }
});
test('7.6 opposite points never meet', () => { let least = 9; for (let r = 0.3; r <= 2.2; r += 0.02) for (let a = 0; a < PI; a += 0.02) { const [x, y] = M.enneper(r * Math.cos(a), r * Math.sin(a)); if (Math.min(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))) > 0.2) least = Math.min(least, 2 * Math.hypot(x, y)); } assert.ok(least > 0.3, `${least}`); });
test('7.7 the readout says what is drawn', () => {
  const r = run(V.costaViz), P = r.stages.find((s) => /curve in the plane/.test(s.o.title)), seen = {};
  for (let d = 30; d <= 40; d++) for (let i = 45; i <= 60; i++) for (const s of [1, -1]) { const o = r({ show: 'slice', 'cut at': d / 10, 'height of': (s * i) / 20 }), drawn = P.calls.some(([k, a]) => k === 'path' && a[1].color === 'ink'), whole = P.calls.some(([k, a]) => k === 'path' && a[1].color === 'ink' && a[0].length > 40 && Math.hypot(a[0][0][0] - a[0].at(-1)[0], a[0][0][1] - a[0].at(-1)[1]) < 1e-6), word = /nothing of it/.test(o) ? 'none' : /only the part/.test(o) ? 'part' : 'all'; seen[word] = 1; assert.equal(word === 'none', !drawn, `${d} ${s * i}`); assert.equal(word === 'all', whole, `${d} ${s * i} whole`); }
  assert.equal(Object.keys(seen).length, 3); assert.match(r({ show: 'slice', 'cut at': 3, 'height of': 2.8 }), /reaching 3\.002 .*only the part inside/);
});
test('7.7 readouts', () => {
  const r = run(V.costaViz); for (const d of [3, 5, 14]) { for (const l of [false, true]) r({ show: 'whole', 'cut at': d, 'two loops': l }); for (const h of [-3, -0.05, 0, 1e-17, 0.05, 1, 2.9, 3]) for (const a of [true, false]) assert.match(r({ show: 'slice', 'cut at': d, 'height of': h, 'take away': a }), Math.abs(h) < 1e-9 ? /two straight lines/ : /one closed curve/); for (const s of [0.6, 0.99, 1, 1.01, 1.5]) assert.match(r({ show: 'close', 'cut at': d, 'factor s': s }), s === 1 ? /torus with three holes/ : /does not close/); }
});
test('7.11 readouts', () => {
  const r = run(V.bernsteinViz); for (const R of [1, 1.02, 3, 20]) { for (const b of [10, 45, 80]) r({ show: 'disc', 'radius R': R, 'slope angle': b }); for (const k of [0.01, 0.1, 0.4, M.SHARP / (R * R) - 1e-6, M.SHARP / (R * R) + 1e-6, 10]) { if (k < 0.01 || k > 10) continue; const o = r({ show: 'scherk', 'radius R': R, 'curvature wanted': k }), q = k * R * R; assert.match(o, q >= M.SHARP ? /Impossible/ : q <= M.SHARP / 2 ? /holds the whole disc/ : /covers/, `${R} ${k}`); } }
  for (const k of [2, 3, 4, 5, 6]) assert.match(r({ show: 'cone', 'k, for': k }), k === 2 ? /1\.9% \*\*less area/ : k === 3 ? /0\.011% \*\*less area/ : /least area.*levels off/);
  // the radius is printed as fine as the slider moves, and the printed bound is never below the true one
  for (const R of [1, 1.01, 2.99, 3, 3.01, 7.47, 20]) for (const mode of ['disc', 'scherk']) { const o = r({ show: mode, 'radius R': R, 'slope angle': 65, 'curvature wanted': 10 }), [, shown] = o.match(/(?:R=|radius )([\d.]+)/), [, bound] = o.match(/(?:disc is |\|K\|<)([\d.]+)/); assert.equal(Number(shown), R); assert.ok(Number(bound) >= M.SHARP / R ** 2 && Number(bound) < 1.01 * M.SHARP / R ** 2, `${R} ${bound}`); }
  // the caption in order: R at 20 from the first mode, then back to 1
  assert.match(r({ show: 'scherk', 'radius R': 1, 'curvature wanted': 0.4 }), /holds the whole disc/); assert.match(r({ show: 'scherk', 'radius R': 2.6 }), /covers more than 99|only/); assert.match(r({ show: 'scherk', 'radius R': 3.6 }), /Impossible/);
});
test('speed: one step of a slider', () => { const time = (f) => { f(); const t = process.cpuUsage().user; for (let i = 0; i < 5; i++) f(i); return (process.cpuUsage().user - t) / 5e3; }; const base = M.costaBase(17); assert.ok(time((i = 0) => M.costaMesh(base, 1 + 0.01 * i)) < 60); assert.ok(time((i = 0) => { const S = M.rimGraph(1 + 0.01 * i); M.rimMesh(S, 28, 16); }) < 60); assert.ok(time(() => M.costaCurvature(5)) < 60); });
