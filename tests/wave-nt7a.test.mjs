import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/nt/ch07a.model.shared.js'; import * as D from '../content/nt/ch07.data.shared.js'; import * as V from '../content/nt/ch07.viz.js'; import chapter from '../content/nt/ch07.js'; import syllabus from '../content/nt/syllabus.js';
import { rng } from '../assets/js/viz/math.js';
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((x) => assert.ok(text[n].includes(x), `${n} says ${x}`));
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`), R = rng(11), int = (a, b) => a + Math.floor(R() * (b - a + 1));

test('names, kinds and deps follow the plan', () => {
  const plan = (syllabus.chapters ?? syllabus.default?.chapters).find((c) => c.n === 7); assert.equal(chapter.title, plan.title);
  for (const i of chapter.items) { const p = plan.items.find((q) => q.num === i.num); assert.equal(i.name, p.name); assert.equal(i.kind, p.kind); p.deps.forEach((d) => assert.ok(i.deps.includes(d))); }
});
test('7.1: classes, cells, inverses', () => {
  for (let t = 0; t < 400; t++) {
    const u = [int(-4, 4), int(-4, 4)], w = [int(-4, 4), int(-4, 4)], D_ = M.cross(u, w), m = Math.abs(D_); if (!m) { assert.equal(M.cellPoints(u, w).length, 0); continue; }
    const cell = M.cellPoints(u, w); assert.equal(cell.length, m); assert.equal(new Set(cell.map((c) => c.at.join())).size, m); assert.deepEqual(cell[0].at, [0, 0]);
    for (let k = 0; k < 10; k++) { const s = int(-5, 5), q = int(-5, 5), p = [s * u[0] + q * w[0], s * u[1] + q * w[1]]; assert.deepEqual(M.classOf(p, u, w).map((x) => x + 0), [0, 0]); const c = cell[int(0, m - 1)]; assert.equal(M.classOf([p[0] + c.p[0], p[1] + c.p[1]], u, w).join(), c.at.join()); }
    const { D: d, rows } = M.inverse(u, w); assert.equal(d, D_); [[1, 0], [0, 1]].forEach((e, i) => assert.deepEqual([rows[i][0] * u[0] + rows[i][1] * u[1], rows[i][0] * w[0] + rows[i][1] * w[1]].map((x) => x + 0), e.map((x) => x * d + 0)));
  }
  assert.equal(M.fracTex(-2, 4), '-\\tfrac{1}{2}'); assert.equal(M.fracTex(0, -3), '0'); assert.equal(M.fracTex(4, -2), '-2');
});
test('7.1: the sublattices of index m, counted without the normal form', () => {
  for (let m = 1; m <= 6; m++) { // every sublattice of index m contains m·Z²; collect all point sets spanned mod m by pairs with |det| = m
    const seen = new Set(), key = (f) => { let o = ''; for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) o += f([x, y]) ? 1 : 0; return o; };
    for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) for (let c = -m; c <= m; c++) for (let d = -m; d <= m; d++) if (Math.abs(a * d - b * c) === m) seen.add(key((p) => M.classOf(p, [a, b], [c, d]).every((x) => x + 0 === 0)));
    const L = M.sublattices(m), divisors = Array.from({ length: m }, (_, i) => i + 1).filter((x) => m % x === 0).reduce((x, y) => x + y); assert.equal(L.length, divisors); assert.equal(seen.size, divisors); L.forEach((s) => assert.ok(seen.has(key((p) => M.inSub(s, p)))));
    L.forEach((s) => { const [p, q] = M.shortCell(s); assert.equal(Math.abs(M.cross(p, q)), m); assert.ok(M.inSub(s, p) && M.inSub(s, q)); assert.equal(M.shared(s, s, m), m); });
  }
});
test('7.1: gaps on the line', () => {
  const near1 = (x) => Math.abs(x - Math.round(x)); for (const N of [1, 5, 12, 60, 200]) { let b = 1; for (let k = 1; k <= 2 * N; k++) b = Math.min(b, near1(k * Math.SQRT2)); near(M.gaps('root2', 200)[N], b, 1e-12); assert.ok(b <= 1 / (2 * N + 1)); }
  for (const [k, q] of [['a', 5], ['b', 12], ['c', 70]]) { const g = M.gaps(k, 200); assert.equal(g[200], 1 / q); assert.equal(g[Math.ceil((q - 1) / 2)], 1 / q); assert.equal(new Set(Array.from({ length: q }, (_, i) => M.lineSpot(k, i))).size, q); }
  for (let n = -200; n <= 200; n++) { const x = M.lineSpot('root2', n); assert.ok(x >= 0 && x < 1); near(x, n * Math.SQRT2 - Math.floor(n * Math.SQRT2), 1e-12); }
});
const randomSimple = () => { for (;;) { const P = Array.from({ length: int(3, 9) }, () => [int(0, 10), int(0, 7)]); if (M.simple(P) === 'ok') return P; } };
test('7.2: Pick on random simple polygons; every cut keeps the sum; the end is empty triangles', () => {
  for (let t = 0; t < 1500; t++) { const P = randomSimple(), c = M.countPoints(P); assert.equal(c.twice, M.twicePick(c)); assert.equal(c.B, P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + M.gcd(p[0] - q[0], p[1] - q[1]); }, 0)); near(M.covered(P), c.twice / 2, 1e-9);
    if (t < 250) { const rows = M.allCuts(P); assert.equal(rows.length, c.twice); for (const { pieces, cut } of rows) { assert.equal(pieces.reduce((s, q) => s + Math.abs(M.area2(q)), 0), c.twice); assert.equal(pieces.reduce((s, q) => s + M.twicePick(M.countPoints(q)), 0), c.twice); if (cut) { const [a, b, w] = [...cut.parts, cut.whole].map((q) => M.countPoints(q)), d = w.I - a.I - b.I; assert.ok(d >= 0); assert.equal(w.B, a.B + b.B - 2 * d - 2); cut.parts.forEach((q) => assert.equal(M.simple(q), 'ok')); } } assert.ok(rows.at(-1).pieces.every((q) => Math.abs(M.area2(q)) === 1)); } }
});
test('7.2: holes, the crossing figure, Reeve', () => {
  const out = [[0, 0], [6, 0], [6, 5], [0, 5]], a = [[1, 1], [2, 1], [2, 3], [1, 3]], b = [[4, 2], [5, 2], [4, 4]]; assert.deepEqual([[], [a], [a, b]].map((h) => { const c = M.countPoints(out, h); assert.ok(M.holesFit(out, h)); assert.equal(M.twicePick(c, h.length), c.twice); return [c.twice / 2, c.I, c.B]; }), [[30, 20, 22], [28, 14, 28], [27, 10, 32]]);
  assert.ok(!M.holesFit(out, [[[0, 1], [1, 1], [1, 3]]])); assert.ok(!M.holesFit(out, [a, [[2, 3], [3, 3], [3, 4]]])); assert.ok(!M.holesFit(out, [[[7, 1], [8, 1], [8, 2]]]));
  const bow = [[0, 0], [4, 2], [4, 0], [0, 2]], c = M.countPoints(bow); assert.equal(M.simple(bow), 'cross'); assert.deepEqual([c.I, c.B, M.area2(bow), M.twicePick(c)], [2, 7, 0, 9]); near(M.covered(bow), 4); says('7.2', 'its count gives 4.5, while the figure covers 4 and the shoelace sum is 0');
  assert.equal(M.simple([[0, 0], [4, 0], [2, 0], [2, 3]]), 'touch'); assert.equal(M.simple([[0, 0], [2, 0], [4, 0]]) === 'ok', false); assert.equal(M.simple([[0, 0], [4, 0], [4, 4], [2, 0], [0, 4]]), 'touch');
  for (let r = 1; r <= 12; r++) { const one = M.reeve(r), two = M.reeve(r, 2); assert.deepEqual([one.edge.length, one.inside.length], [4, 0]); assert.equal(two.edge.length + two.inside.length, r + 9); near(one.volume, r / 6); near(two.volume, (8 * r) / 6); }
});
test('7.3: folding conserves area; the lemma on random blobs', () => {
  for (const s of ['square', 'lean', 'hex']) { const { b, det } = M.SHAPES[s]; near(M.cross(...b), det, 1e-12);
    for (let t = 0; t < 40; t++) { const A = 0.3 + 2.9 * R(), P = M.blob(M.withArea(M.randomRho(R), A * det)); near(M.polyArea(P) / det, A, 1e-9); const { share, deep } = M.fold(P, b); near(share.reduce((x, y) => x + y), 1, 1e-9); near(share.reduce((x, y, k) => x + k * y, 0), A, 0.004); assert.ok(deep.k >= Math.ceil(A - 0.003), `${A} ${deep.k}`); const fine = M.fold(P, b, 1600); share.forEach((x, k) => near(x, fine.share[k] ?? 0, 0.006));
      if (deep.k > 1) { assert.ok(M.overlaps(P, b)); assert.equal(M.above([deep.s, deep.t], P, b).length, deep.k); } if (A > 1.001) assert.ok(M.overlaps(P, b)); } }
  { const q = M.pull([1, 1, 1, 1, 1, 1, 1, 1], 2, 0.9, 1.2); near(q[2], 0.9, 1e-6); near(M.polyArea(M.blob(q)), 1.2, 1e-9); }
});
test('7.3: the shipped critical areas repeat and stay below 1', () => {
  for (const s of ['square', 'lean', 'hex']) { const r = rng(D.SEED), a = D.CRITICAL[s]; assert.equal(a.length, 300); assert.ok(Math.max(...a) < 1 && Math.min(...a) > 0.2); near(a.reduce((x, y) => x + y) / 300, 0.61, 0.03); for (let k = 0; k < 40; k++) near(M.critical(M.randomRho(r), s), a[k], 1e-4); }
  // a disc: copies touch when the diameter is the least distance
  const disc = Array(8).fill(1), k = M.polyArea(M.blob(disc)); near(M.critical(disc, 'square'), k / 4, 2e-3); near(M.critical(disc, 'hex'), k / 4 / M.SHAPES.hex.det, 2e-3);
});
test('7.3: area exactly 1', () => { for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) { const e = [i, j].filter((x) => x % 20 === 0).length; assert.equal(M.over('half', i, j).length, 1); assert.equal(M.over('all', i, j).length, 2 ** e); assert.equal(M.over('none', i, j).length, e ? 0 : 1); } });
test('7.4: no body of area above 4 cells escapes; the sharp cases', () => {
  for (const k of Object.keys(M.BODIES)) for (const s of ['square', 'lean', 'hex']) for (let t = 0; t < 150; t++) { const l = 1 + 1.5 * R(), d = 180 * R(), h = M.firstHit(k, s, l, d); assert.ok(h.area <= 4 + 1e-9); assert.ok(h.at.length >= 2); const K = M.placed(k, s, l, d, h.area * 1.0001); assert.ok(M.caught(K, s).inner.length >= 2); near(M.polyArea(K.P) / M.SHAPES[s].det, h.area * 1.0001, 0.01); assert.equal(M.caught(M.placed(k, s, l, d, h.area * 0.9999), s).inner.length, 0);
    const v = M.toPlane(M.SHAPES[s].b, h.at[0]), p = M.twoPoints(M.placed(k, s, l, d, h.area * 1.2), v), g = (x, y) => M.placed(k, s, l, d, h.area * 1.2).gauge(x, y); [p.x, p.y].forEach((q) => assert.ok(g(2 * q[0], 2 * q[1]) < 1 && g(-2 * q[0], -2 * q[1]) < 1)); near(p.x[0] - p.y[0], v[0]); near(p.x[1] - p.y[1], v[1]); }
  assert.deepEqual([M.firstHit('box', 'square', 1, 0).area, M.firstHit('box', 'square', 1, 0).at.length], [4, 8]); for (const s of ['square', 'lean', 'hex']) near(M.firstHit('tile', s, 1, 0).area, 4, 1e-9); assert.equal(M.firstHit('tile', 'lean', 1, 0).at.length, 6); assert.equal(M.firstHit('tile', 'hex', 1, 0).at.length, 6);
  near(M.firstHit('disc', 'hex', 1, 0).area, (2 * Math.PI) / Math.sqrt(3), 1e-9); near((2 * Math.PI) / Math.sqrt(3), 3.63, 0.005); near(4 / Math.PI, 1.273, 5e-4); near(2 / Math.sqrt(3), 1.155, 5e-4);
});
test('7.4: at area 4 the lattice’s own tile only touches its copies, whatever the rounding', () => {
  let sharp = 0; for (const s of ['square', 'lean', 'hex']) for (const d of [0, 60, 90, 120, 180]) { const K = M.placed('tile', s, 1, d, 4), h = M.firstHit('tile', s, 1, d); if (h.area < 4 - 1e-9) continue; sharp++;
    for (const at of h.at) { const v = M.toPlane(M.SHAPES[s].b, at), t = M.twoPoints(K, v, true); assert.ok(M.touching(K, v), `${s} ${d}`); assert.equal(M.twoPoints(K, v), null); near(t.x[0] - t.y[0], v[0]); near(t.x[1] - t.y[1], v[1]); [t.x, t.y].forEach((q) => near(K.gauge(2 * q[0], 2 * q[1]), 1, 1e-12)); }
    const w = run(V.minkowskiViz); for (const e of [false, true]) for (const n of [1, 2, 3, 4]) { const r = w.go({ show: 'why', lattice: s, body: 'tile', 'area (in cells)': 4, stretch: 1, 'turn (°)': d, 'the edge belongs to the body': e, 'step of the proof': n }); if (e) assert.doesNotMatch(r, /cannot start/); else assert.match(r, /only touch.*cannot start/); } }
  assert.equal(sharp, 9);
});
test('7.4: the readout never contradicts itself after rounding; the picture holds the body and its handle', () => {
  const v = run(V.minkowskiViz), [A, , K2, K1] = v.stages; for (const e of [false, true]) for (const b of Object.keys(M.BODIES)) for (const s of ['square', 'lean', 'hex']) for (const k of [20, 22, 50]) for (const d of [0, 21, 57, 90, 144]) { const l = k / 20, h = M.firstHit(b, s, l, d).area, near_ = Math.round(h * 20) / 20;
    for (const a of [near_, 6]) { const set = { lattice: s, body: b, stretch: l, 'turn (°)': d, 'area (in cells)': a, 'the edge belongs to the body': e }, r = v.go({ show: 'grow', ...set }), at = Number(r.match(/first at area ([\d.]+?)\. /)[1]); if (Math.abs(h - a) > 1e-9) { assert.equal(Math.sign(at - a), Math.sign(h - a), r); assert.equal(/no lattice point/.test(r), at > a, r); }
      const inside = (S, p) => p[0] > S.xr[0] && p[0] < S.xr[1] && p[1] > S.yr[0] && p[1] < S.yr[1], K = M.placed(b, s, l, d, a); assert.ok([...K.P, [A.handles[0].x, A.handles[0].y]].every((p) => inside(A, p)), `${b} ${s} ${l} ${d} ${a}`); v.go({ show: 'why', 'step of the proof': 4 }); assert.ok(K.P.every((p) => inside(K1, p))); assert.ok(K.P.every((p) => inside(K2, [p[0] / 2, p[1] / 2]))); } }
});
test('7.4: the two bodies that dodge', () => {
  for (let i = 0; i <= 44; i++) { const r = 1 + i / 20, K = M.slitSquare(r); for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) if (x || y) assert.ok(!K.has(x, y), `${r}: ${x}, ${y}`); assert.ok(K.has(0, 0.01)); if (r > 1.05) assert.ok(K.area > 4); assert.ok(K.area < 4 * r * r); for (let t = 0; t < 60; t++) { const p = [4 * R() - 2, 4 * R() - 2]; assert.equal(K.has(...p), K.has(-p[0], -p[1])); } if (K.area > 4) { assert.ok(K.has(1, 0.5) && K.has(1, -0.5)); } }
  near(M.slitSquare(1).area, 3.94, 0.005); near(M.slitSquare(3.2).area, 31.02, 0.005); for (const w of [1, 4, 5.5, 10]) { const K = M.strip(w); for (let x = -6; x <= 6; x++) for (let y = -2; y <= 2; y++) assert.ok(!K.has(x, y)); } assert.deepEqual([2, 2.1, 4, 6, 8, 10].map((w) => M.gridCount(w / 2, 0.5)), [0, 2, 2, 4, 6, 8]); assert.deepEqual([1, 1.9, 2, 3, 3.2].map((r) => M.gridCount(r, r, true)), [8, 8, 24, 48, 48]);
});

/** Run a view without a browser. */
function run(viz) {
  const C = {}, B = {}, stages = [], shares = {}; let draw, read, legend = [], used;
  const add = (l, value, o = {}) => (C[l] = { value, el: {}, ...o, set(x) { this.value = x; } });
  const stage = (o) => { const s = { o, el: { style: {} }, canvas: { style: {} }, handles: [], width: 285, height: 300, xr: o.x ?? [0, 1], yr: o.y ?? [0, 1], X: (x) => ((x - s.xr[0]) / (s.xr[1] - s.xr[0])) * 285, Y: (y) => ((s.yr[1] - y) / (s.yr[1] - s.yr[0])) * 300, get bounds() { return { x: s.xr, y: s.yr }; }, setView(x, y) { s.xr = x; s.yr = y; }, ctx: new Proxy({}, { get: () => () => {}, set: () => true }), handle(x, y, q) { const h = { x, y, ...q, visible: true, set(a, b) { h.x = a; h.y = b; } }; s.handles.push(h); return h; }, onClick(f) { s.click = f; } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { const st = a.at(-1); if (t.el.style.display !== 'none' && st && typeof st === 'object') for (const c of [st.color, st.fill, st.hatch]) if (typeof c === 'string') used.add(c); const bad = JSON.stringify(a, (_, x) => (typeof x === 'number' && !Number.isFinite(x) ? 'BAD' : x)); assert.ok(!/BAD|undefined/.test(bad), `${o.title} ${String(k)} ${bad.slice(0, 100)}`); }), set: (t, k, x) => { t[k] = x; return true; } }); };
  viz({ rng, color: (c) => { used.add(c); return c; }, stage, stage3d: stage, select: (l, o, d, e = {}) => add(l, d, { options: o.map((x) => x.value), ...e }), slider: (l, a, b, d, o = {}) => add(l, d, { min: a, max: b, ...o }), toggle: (l, d) => add(l, d), button: (l, f) => { B[l] = f; return {}; }, shareState: (k, a) => { shares[k] = a; }, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {},
    steps: (o) => { let fr = o.frames(), i = 0; const S = { el: {}, get frame() { return fr[i] ?? {}; }, get n() { return fr.length; }, set(k) { i = Math.min(k, fr.length - 1); }, reset(q) { fr = o.frames(); i = Math.min(q?.at ?? 0, fr.length - 1); } }; C.steps = S; return S; } });
  const go = (set = {}) => { for (const [k, x] of Object.entries(set)) { assert.ok(C[k], k); C[k].value = x; C[k].onChange?.(x); } used = new Set(); draw(); stages.forEach((s) => s.el.style.display !== 'none' && s.handles.forEach((h) => h.visible && used.add(h.color))); const r = read(); assert.ok(r.length > 20 && !/NaN|undefined|Infinity/.test(r), r); assert.ok(r.replace(/\*\*/g, '').length <= 260, `${r.length}: ${r}`); for (const [c, label] of legend) assert.ok(used.has(c), `legend ${c} ${label} not drawn: ${JSON.stringify(set)}`); return r; };
  return { C, B, go, stages, shares, legend: () => legend };
}
test('views: 7.1', () => {
  const v = run(V.latticeViz); assert.match(v.go(), /same lattice/); const press = ['v + u', 'v − u', 'u + v', 'u − v', 'swap u and v', 'double u']; for (let t = 0; t < 600; t++) { v.B[press[int(0, 5)]](); const r = v.go({ lattice: ['square', 'lean', 'hex'][int(0, 2)] }), [a, b, c, d] = v.shares.pair.get(), m = Math.abs(a * d - b * c); assert.match(r, m === 1 ? /\*\*The same lattice/ : m ? /Only part/ : /one line/); if (t % 25 === 24) v.B['start again'](); }
  v.shares.pair.set([1, 1, 2, 2]); assert.match(v.go({ lattice: 'square' }), /no lattice of the plane/); assert.ok(!v.shares.pair.validate([0, 0, 1, 1])); assert.ok(!v.shares.pair.validate([40, 0, 0, 1]));
  for (let a = 1; a <= 6; a++) for (let i = 1; i <= 12; i++) for (let j = 1; j <= 12; j++) v.go({ show: 'same', 'cell area (grid squares)': a, 'lattice A': i, 'lattice B': j }); v.go({ show: 'same', 'cell area (grid squares)': 3 }); assert.deepEqual([1, 4, 7].map(v.C['lattice A'].fmt), ['1 of 4', '4 of 4', '4 of 4']); for (const k of ['root2', 'a', 'b', 'c']) for (const N of [1, 2, 3, 6, 34, 35, 200]) v.go({ show: 'line', 'second number': k, 'multiples from −N to N': N });
});
test('views: 7.2', () => {
  const v = run(V.pickViz), arrows = ['←', '→', '↑', '↓']; assert.match(v.go(), /the same/); for (const s of ['bay', 'court', 'bow']) for (const h of [0, 1, 2]) { v.go({ show: 'draw', 'start from': s, holes: h }); for (let t = 0; t < 120; t++) { v.C['corner to move'].value = int(1, 12); [() => v.B[arrows[int(0, 3)]](), () => v.B[arrows[int(0, 3)]](), v.B['add a corner'], v.B['remove this corner']][int(0, 3)](); const r = v.go(); if (/the same/.test(r)) { const n = [...r.matchAll(/\*\*([\d.]+)\*\*/g)].map((x) => x[1]); assert.equal(n[0], n[1]); } assert.ok(v.shares.polygon.validate(v.shares.polygon.get())); } }
  { const w = run(V.pickViz); w.go({ 'start from': 'court', holes: 1 }); w.shares.polygon.set({ P: w.shares.polygon.get().P, at: [[0, 0], [6, 3]] }); assert.match(w.go(), /nothing is claimed/); assert.ok(!w.legend().some(([, l]) => /its area|I, points|taken away/.test(l)));
    for (const s of ['bay', 'court']) { w.go({ show: 'cut', 'start from': s }); const [a, b, t] = [...w.C.steps.frame.cut.parts, w.C.steps.frame.cut.whole].map((q) => M.countPoints(q)); assert.ok(t.I > a.I + b.I); let one = 0; for (let k = 0; k < w.C.steps.n; k++) { w.C.steps.set(k); const r = w.go(); assert.doesNotMatch(r, /, 1 of them empty/); one += /1 of them an empty triangle/.test(r); } assert.ok(one > 0); } }
  assert.match(v.go({ show: 'draw', 'start from': 'bay', holes: 2 }), /the same/); assert.match(v.go({ 'start from': 'court', holes: 2 }), /the same/); assert.match(v.go({ 'start from': 'bow' }), /covers 4;.*is 0\./s);
  for (const s of ['bay', 'court', 'bow']) { v.C.show.value = 'cut'; v.C['start from'].value = s; v.C['start from'].onChange(); v.go(); for (let k = 0; k < v.C.steps.n; k++) { v.C.steps.set(k); v.go(); } } v.C['start from'].value = 'bay'; v.C['start from'].onChange(); v.C.steps.set(0); assert.match(v.go(), /not cut yet/); assert.equal(v.C.steps.n, 77); v.C.steps.set(76); assert.match(v.go(), /77 empty triangles.*= 77\.$/s);
  for (let r = 1; r <= 12; r++) for (const d of [false, true]) v.go({ show: 'space', 'height r': r, 'double the size': d });
});
test('views: 7.3', () => {
  const v = run(V.foldViz); assert.match(v.go(), /forces 2/); for (const s of ['square', 'lean', 'hex']) for (const a of [0.3, 0.6, 0.95, 1, 1.05, 1.5, 2, 2.05, 3, 3.2]) for (const n of [1, 77, 300]) { const r = v.go({ show: 'fold', lattice: s, 'random blob': n, 'area of the blob (in cells)': a }); if (a > 1) { const k = Number(r.match(/(\d) layers/)[1]); assert.ok(k >= Math.ceil(a), r); } v.go({ show: 'many' }); }
  for (const s of ['square', 'lean', 'hex']) D.CRITICAL[s].forEach((c, i) => { const a = Math.round(c * 20) / 20, r = v.go({ show: 'many', lattice: s, 'random blob': i + 1, 'area of the blob (in cells)': a }), at = Number(r.match(/area \*\*([\d.]+) cells/)[1]); assert.equal(/overlaps one/.test(r), at <= a, r); });
  { const w = run(V.foldViz), q = w.C['random blob'], r = rng(D.SEED), F = Array.from({ length: 300 }, () => M.randomRho(r)); w.go(); assert.deepEqual(w.shares.blob.get(), F[q.value - 1]); assert.equal(q.fmt(q.value), String(q.value)); const h = w.stages[0].handles[0]; h.dragging = true; h.x = 1.2; h.y = 0; h.onDrag(h); assert.equal(q.fmt(q.value), 'own shape'); }
  v.B['another random blob'](); v.B['grow until it meets a copy'](); assert.match(v.go({ show: 'many' }), /Now it overlaps one/); assert.ok(v.C['area of the blob (in cells)'].value <= 1); for (const k of ['half', 'all', 'none']) for (const x of [0, 7, 20]) for (const y of [0, 7, 20]) v.go({ show: 'edge', 'the unit cell': k, 'place: to the right (twentieths)': x, 'place: up (twentieths)': y });
});
test('views: 7.4', () => {
  const v = run(V.minkowskiViz); for (const s of ['square', 'lean', 'hex']) for (const b of Object.keys(M.BODIES)) for (const a of [0.5, 2, 3.95, 4, 4.05, 6]) for (const [l, d] of [[1, 0], [1, 90], [1.6, 20], [2.5, 0], [2.5, 180]]) { const r = v.go({ show: 'grow', lattice: s, body: b, 'area (in cells)': a, stretch: l, 'turn (°)': d }); if (a > 4) assert.match(r, /nonzero lattice points\*\*.*certain/); for (const n of [1, 2, 3, 4]) { const q = v.go({ show: 'why', 'step of the proof': n }); if (a > 4) assert.doesNotMatch(q, /cannot start/); } }
  assert.match(v.go({ show: 'grow', lattice: 'square', body: 'box', 'area (in cells)': 4, stretch: 1, 'turn (°)': 0 }), /no lattice point.*8 lie exactly on the edge.*without its edge the theorem speaks only above 4/); assert.match(v.go({ 'the edge belongs to the body': true }), /8 nonzero.*already enough/); assert.match(v.go({ body: 'disc' }), /4 nonzero.*already enough/); assert.match(v.go({ show: 'why', 'step of the proof': 1 }), /must share a point/); assert.match(v.go({ 'the edge belongs to the body': false }), /need not overlap; here they do/); assert.match(v.go({ body: 'box' }), /cannot start/); assert.match(v.go({ 'the edge belongs to the body': true }), /must share a point.*only touch/); says('7.4', '8 points with it');
  for (const w of [1, 2, 4, 4.1, 10]) v.go({ show: 'drop', drop: 'strip', 'width of the box': w }); for (const r of [1, 1.05, 2, 2.4, 3, 3.2]) v.go({ drop: 'slit', 'half side of the square': r });
});
