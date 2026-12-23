import test from 'node:test'; import assert from 'node:assert/strict';
import * as H from '../content/top/ch07b.model.shared.js'; import * as V from '../content/top/ch07b.viz.js'; import chapter from '../content/top/ch07-b.js'; import syllabus from '../content/top/syllabus.js'; import * as Lib from '../assets/js/viz/math.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), { range } = H;
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...s) => s.forEach((x) => assert.ok(text[n].includes(x), `${n}: ${x}`));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

test('plan is kept', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7).items; assert.deepEqual(chapter.items.map((i) => i.num), ['7.5', '7.6', '7.7', '7.8', '7.16']);
  for (const i of chapter.items) { const p = plan.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); for (const r of p.refs) assert.ok(i.refs.some((q) => q.startsWith(r))); const words = i.statement.replace(/\$\$[^$]*\$\$/g, ' ').split(/\s+/).length; assert.ok(words >= 55 && words <= 150, `${i.num}: ${words} words`); }
});

test('7.5 nets: separated, covering the whole set (independent dense check), within the bounds', () => {
  for (const k of ['square', 'disc', 'ring']) for (const e of [1.5, 1, 0.5, 0.31, 0.2, 0.08]) for (const s of [1, 2, 3]) {
    const C = H.greedyNet(k, e, Lib.rng(s)); for (const c of C) near(dist(H.snapTo(k, ...c), c), 0, 1e-12); for (let i = 0; i < C.length; i++) for (let j = 0; j < i; j++) assert.ok(dist(C[i], C[j]) > e);
    const g = 173, pts = k === 'ring' ? range(20000, (i) => [Math.cos(i), Math.sin(i)]) : range(g * g, (q) => { const x = (q % g) / (g - 1), y = Math.floor(q / g) / (g - 1); return k === 'square' ? [x, y] : [2 * x - 1, 2 * y - 1]; }).filter((p) => k === 'square' || Math.hypot(...p) <= 1); if (k === 'disc') for (let i = 0; i < 3000; i++) pts.push([Math.cos(i), Math.sin(i)].map((x) => x * (1 - 1e-13)));
    for (const p of pts) assert.ok(C.some((c) => dist(c, p) <= e + 1e-6), `${k} ${e} ${p}`);
    const [lo, hi] = H.sizeBounds(k, e); assert.ok(C.length >= lo, `${k} ${e}`); if (k !== 'ring') assert.ok(C.length <= hi); assert.equal(H.uncovered(k, C, e), null); assert.ok(C.length < 2 || H.uncovered(k, C.slice(1), e), 'the test sees a missing ball');
  }
  for (const [k, l] of Object.entries(V.RUNS)) for (const [e, n] of l) assert.equal(H.greedyNet(k, e, Lib.rng(1)).length, n, `${k} ${e}`);
  assert.deepEqual([0.5, 0.25, 0.125, 0.0625].map((e) => H.sizeBounds('disc', e)), [[4, 25], [16, 81], [64, 289], [256, 1089]]); // fact file
  // the least number on the circle: a regular polygon of that many balls covers, one fewer cannot (arc length)
  for (const e of [1.5, 1, 0.5, 0.2, 0.08]) { const [n] = H.sizeBounds('ring', e), arc = 4 * Math.asin(e / 2); assert.ok(n * arc >= 2 * Math.PI - 1e-9 && (n - 1) * arc < 2 * Math.PI); }
  assert.equal(H.uncovered('disc', [[0.2, 0]], 0.3) !== null, true); assert.equal(H.uncovered('square', [[0.5, 0.5]], 0.71), null); assert.ok(H.uncovered('square', [[0.5, 0.5]], 0.7)); assert.equal(H.uncovered('disc', [[0, 0]], 1), null);
});
test('7.5 axes and rulers', () => {
  assert.equal(H.axisNet('unit', 141, 40).length, 40); assert.equal(H.axisNet('unit', 142, 40).length, 1);
  for (const c of [8, 10, 20, 25, 33, 50, 100, 150]) { const K = H.axisNet('shrink', c, 40); for (let k = 0; k <= 3000; k++) assert.ok(K.some((j) => H.axisDistance('shrink', k, j) <= c / 100 + 1e-12), `${c} ${k}`); }
  // no smaller net: exact set cover over all choices of centres among the points
  const least = (kind, c, n) => { const P = H.axisPoints(kind, n), sets = P.map((i) => P.reduce((m, j, b) => (H.axisDistance(kind, i, j) <= c / 100 + 1e-12 ? m | (1n << BigInt(b)) : m), 0n)), all = (1n << BigInt(P.length)) - 1n; let best = 99; const go = (m, k) => { if (k >= best) return; if (m === all) { best = k; return; } let p = 0n; while ((m >> p) & 1n) p++; for (const q of sets) if ((q >> p) & 1n) go(m | q, k + 1); }; go(0n, 0); return best; };
  for (let c = 8; c <= 150; c++) for (const n of [2, 3, 7, 16, 40]) assert.equal(H.axisNet('shrink', c, n).length, least('shrink', c, n), `${c} ${n}`); assert.equal(H.axisNet('unit', 80, 9).length, least('unit', 80, 9)); assert.equal(H.axisNet('shrink', 25, 40).length, 4);
  assert.equal(H.lineCount('usual', 10, 8), 16); assert.equal(H.lineCount('cut', 10, 8), 16); assert.equal(H.lineCount('cut', 20, 40), 1); for (let k = 1; k <= 30; k++) for (let L = 1; L <= 40; L++) { const n = H.lineCount('squash', k, L), w = (2 * L) / (1 + L); assert.ok(n * (k / 10) >= w - 1e-9 && (n - 1) * (k / 10) < w - 1e-12); assert.ok(n <= Math.ceil(20 / k)); } for (const y of [-0.9, 0, 0.5]) near(H.squash(H.unsquash(y)), y, 1e-12);
});

test('7.6 sequences: exact fractions, first later member, picks', () => {
  const list = []; for (let q = 1; q <= 40; q++) for (let p = 0; p <= q; p++) list.push([p, q]); list.forEach(([p, q], i) => { assert.deepEqual(H.SEQ.fractions.split(i + 1), [p, q]); near(H.SEQ.fractions.term(i + 1), p / q, 1e-15); });
  for (const kind of ['root', 'turns', 'fractions']) for (const [lo, hi] of [[0, 0.5], [0.25, 0.5], [0.625, 0.75], [0.875, 1]]) { let n = 0; for (let c = 0; c < 6; c++) { const t = H.SEQ[kind].next(lo, hi, n); let want = null; for (let i = n + 1; i < 700; i++) { const x = H.SEQ[kind].term(i); if (x >= lo && x <= hi) { want = i; break; } } if (!t) { assert.equal(want, null); break; } if (want) assert.equal(t.n, want); n = t.n; } }
  for (const kind of ['root', 'fractions']) for (let w = 0; w < 1024; w += 1) { const path = range(10, (i) => (w >> (9 - i)) & 1), P = H.picks(kind, path); assert.equal(P.length, 10); P.forEach((t, k) => { const [a, b] = H.cellOf(path.slice(0, k + 1)); assert.ok(t.x >= a && t.x <= b); if (k) assert.ok(t.n > P[k - 1].n); assert.ok(Math.abs(t.x - P[9].x) <= 2 ** -(k + 1)); }); }
  assert.equal(H.picks('turns', [0, 1]).length, 2); assert.equal(H.finiteCount(0.25, 0.5), 2); assert.equal(H.finiteCount(0.5, 0.75), 2); assert.deepEqual(range(4, (i) => H.SEQ.turns.term(i + 1)), [1, 1 / 2, 1 / 3, 3 / 4]);
  let p = []; for (let i = 0; i < 10; i++) p.push(H.nextBit(p, H.ROOT)); const c = H.cellOf(p); assert.ok(c[0] < H.ROOT && H.ROOT < c[1]);
});
test('7.6 one ball', () => {
  for (const N of [2, 17, 200]) for (const r of [0.05, 0.3, 0.6]) { const f = H.fullest('unit', r, N); assert.ok(f.count >= Math.ceil(N / f.balls)); const x = range(N, (i) => H.SEQ.root.term(i + 1)); near(x.filter((q) => Math.abs(q - f.centre) <= r + 1e-9).length, f.count, 0); let best = 0; for (let c = 0; c <= 1; c += 0.002) best = Math.max(best, x.filter((q) => Math.abs(q - c) <= r).length); assert.ok(best <= f.count); }
  for (let r = 5; r <= 99; r++) { const k = H.fullest('l2', r / 100, 1e6).count; assert.ok(Math.sqrt(1 - 1 / k) <= r / 100 + 1e-12 && Math.sqrt(1 - 1 / (k + 1)) > r / 100); } assert.equal(H.fullest('l2', 1, 50).count, 50); assert.equal(H.fullest('line', 0.5, 50).count, 2); assert.equal(H.fullest('line', 0.45, 50).count, 1);
});

test('7.7 formulas against dense sampling; fact-file values; table', () => {
  near(H.FAM.pow.sup(5, 0, 0.9), 0.59049, 1e-9); near(H.FAM.pow.sup(50, 0, 0.9), 0.00515, 1e-5); near(H.FAM.exp.sup(10, 0.2, 1), 0.270671, 1e-6); near(H.FAM.exp.sup(50, 0.2, 1), 0.000454, 1e-6); near(1 / Math.E, 0.367879, 1e-6);
  const K = { pow: [[0, 0.9], [0, 0.6]], exp: [[0.2, 3], [0.03, 3]], bump: [[0, 10], [-7, 7]] };
  for (const [f, l] of Object.entries(K)) for (const [a, b] of l) for (const n of [1, 3, 9, 11, 40]) { let s = 0; for (let i = 0; i <= 40000; i++) s = Math.max(s, H.FAM[f].f(n, a + ((b - a) * i) / 40000)); near(H.FAM[f].sup(n, a, b), s, 5e-4, `${f} ${n}`); }
  for (const e of [0.02, 0.1, 0.3]) { for (const [f, l] of Object.entries(K)) for (const [a, b] of l) { const N = H.waitSet(f, a, b, e); for (let n = N; n < N + 300; n++) assert.ok(H.FAM[f].sup(n, a, b) <= e + 1e-9, `${f} ${N}`); if (N > 1) assert.ok(H.FAM[f].sup(N - 1, a, b) > e); }
    for (const [f, xs] of [['pow', [0.1, 0.5, 0.97, -0.8]], ['exp', [0.01, 0.4, 1.3, 2.9]], ['bump', [-3, 0, 0.5, 7.3, 20]]]) for (const x of xs) { const N = H.wait(f, x, e); for (let n = N; n < N + 500; n++) assert.ok(Math.abs(H.FAM[f].f(n, x)) <= e + 1e-9); if (N > 1) assert.ok(Math.abs(H.FAM[f].f(N - 1, x)) > e, `${f} ${x} ${N}`); } }
  for (const r of H.ROWS) { const [p, c, u] = r.yes; assert.ok(u <= c && c <= p); if (r.compact) assert.equal(c, u, r.id); }
});
test('7.7 boxes: being in all boxes gives closeness; enough boxes always exist', () => {
  for (const e of [0.1, 0.4, 0.8]) { const m = H.piecesNeeded(e); assert.ok(m <= 34, `${m}`); for (const s of [0, 0.05, 0.1, 0.2, 0.5]) for (const n of [m, 34]) { const L = H.boxes(n, e); let all = L.every((b) => b.holds), sup = 0; for (const b of L) for (let j = 0; j <= 60; j++) { const x = b.x0 + ((b.x1 - b.x0) * j) / 60, y = H.boxG(x, s, 1); if (!(y > b.lo && y < b.hi)) all = false; sup = Math.max(sup, Math.abs(y - H.boxF(x))); } if (all) assert.ok(sup < e); } }
});

test('7.8 slope limit, extraction promise, no promise without limit', () => {
  for (const M of [4, 8, 20]) for (const n of [1, 3, 40, 900]) { let s = 0; const h = 1e-6; for (let i = 0; i < 4000; i++) { const x = i / 4000; s = Math.max(s, Math.abs(H.wave(n, M, x + h) - H.wave(n, M, x)) / h); } assert.ok(s <= M + 1e-3, `${M} ${n} ${s}`); }
  for (let M = 4; M <= 20; M++) { const R = H.extract(M).slice(0, 4); assert.equal(R.length, 4, `M ${M}`); const sp = H.spreads(R.map((q) => q.pick), M); R.forEach((q, i) => { assert.ok(M / q.N <= q.H + 1e-12); if (i) assert.ok(q.pick > R[i - 1].pick && q.S.length <= R[i - 1].S.length); if (i < 3) assert.ok(sp[i] <= 2 * q.H); for (const a of q.S.slice(0, 4)) for (const b of q.S.slice(-3)) if (a !== b) assert.ok(H.spreads([a, b], M)[0] <= 2 * q.H); for (const n of q.S.slice(0, 50)) for (let j = 0; j <= q.N; j++) assert.equal(Math.floor((H.wave(n, M, j / q.N) + 1) / q.H + 1e-9), Math.floor(q.code[j] + 1e-9), 'window'); }); }
  const R = H.extract(Infinity).slice(0, 4); assert.equal(R.length, 4); for (const s of H.spreads(R.map((q) => q.pick), Infinity)) assert.ok(s >= 0.5); for (const [a, b] of [[2, 3], [5, 17], [100, 101], [8, 4000]]) assert.ok(H.spreads([a, b], Infinity)[0] >= 0.5); says('7.8', '8,000', '8,192'); assert.equal(H.POOL, 8000);
});
test('7.8 lost compactness and zigzags', () => {
  for (const [n, m] of [[3, 20], [1, 2], [7, 40]]) { let s = 0; for (let i = 0; i <= 1e5; i++) s = Math.max(s, (i / 1e5) ** n - (i / 1e5) ** m); near(H.lost.steep.d(n, m), s, 1e-6); near(H.lost.steep.d(m, n), s, 1e-6); near((1 - H.lost.steep.delta(n, 0.5)) ** n, 0.5, 1e-12); } near(H.lost.steep.d(1, 2), 0.25, 1e-12); assert.ok(H.lost.steep.d(3, 1e5) > 0.999);
  const sup = (m, M) => { const Z = range(2 ** m, (b) => H.zigzag(b, m, M)); let s = 9e9; for (let i = 0; i < Z.length; i++) for (let j = 0; j < i; j++) s = Math.min(s, Math.max(...Z[i].map((y, k) => Math.abs(y - Z[j][k])))); return s; }; [[2, 1], [3, 2 / 3], [4, 0.5], [6, 1 / 3]].forEach(([m, d]) => near(sup(m, 1), d, 1e-12)); // fact file
  for (let a = 1; a <= 8; a++) for (let b = 2; b <= 20; b++) { const m = H.zigzagSteps(a, b), M = a / 2, e = b / 20; if (m) assert.ok((2 * M) / m > 2 * e); assert.ok(M / (m + 1) <= e + 1e-12); }
});

test('7.16 addresses', () => {
  const r = Lib.rng(4), rnd = () => range(12, () => (r() < 0.5 ? 0 : 1)); for (let i = 0; i < 3000; i++) { const a = rnd(), b = rnd(); for (let j = 0; j < i % 12; j++) b[j] = a[j]; const k = H.common(a, b), p = H.toSquare(a), q = H.toSquare(b); assert.ok(Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])) <= 2 ** -Math.floor(k / 2)); if (k < 12) { const d = Math.abs(H.cantorPoint(a) - H.cantorPoint(b)); assert.ok(d >= 3 ** -(k + 1) - 1e-12 && d <= 3 ** -k + 1e-12); } assert.deepEqual(H.addressOf(H.cantorPoint(a)), a); const c = H.squareCell(a.slice(0, 5)), wa = H.wideCell(a)[0], wb = H.wideCell(b)[0]; if (k < 12) assert.equal(wa < wb, H.cantorPoint(a) < H.cantorPoint(b)); assert.ok(p[0] >= c[0] && p[0] <= c[2] && p[1] >= c[1] && p[1] <= c[3]); }
  assert.equal(H.addresses([0.5, 0.5]).length, 4); assert.equal(H.addresses([0, 0.5]).length, 2); assert.equal(H.addresses([0, 0]).length, 1);
  for (const o of H.addresses([0.5, 0.25])) { const [s, t] = o.tail, p = H.toSquare(o.bits); near(p[0] + s / 64, 0.5, 1e-12); near(p[1] + t / 64, 0.25, 1e-12); const long = [...o.bits, ...range(30, (i) => (i % 2 ? t : s))]; near(H.tailPoint(o), H.cantorPoint(long), 1e-12); } near(Math.log(2) / (2 * Math.log(3)), 0.3155, 1e-4);
});
test('7.16 retraction: onto the drawn set, identity on it, continuous', () => {
  for (const [n, f] of Object.entries(H.SHAPES)) { const P = H.painted(f), L = H.liveTree(P), hit = new Set(), words = range(256, (q) => range(8, (i) => (q >> (7 - i)) & 1)); for (const w of words) { const z = H.retract(L, w), c = H.cellIndex(z); assert.ok(P[c]); hit.add(c); if (P[H.cellIndex(w)]) assert.deepEqual(z, w); const [x, y] = H.toSquare(z); assert.equal(Math.floor(y * 16) * 16 + Math.floor(x * 16), c); } assert.equal(hit.size, P.reduce((s, x) => s + x, 0), n); for (let i = 0; i < 256; i += 3) for (let j = 0; j < i; j += 5) assert.ok(H.common(H.retract(L, words[i]), H.retract(L, words[j])) >= H.common(words[i], words[j])); }
  assert.equal(H.retract(H.liveTree(new Uint8Array(256)), range(12, () => 0)), null); assert.deepEqual(Object.values(H.SHAPES).map((f) => H.pieces(H.painted(f))), [1, 2, 1, 1]);
});

/** Runs a view without a browser: every number drawn must be finite, dots must lie on the chart, and the view reports controls, readout and legend. */
function play(view) {
  const C = {}, press = {}, share = {}, stages = [], dots = []; let draw, read, legend = [];
  const add = (l, value, o = {}, extra = {}) => { let val = value; const c = { el: {}, get value() { return val; }, set value(x) { val = x; }, set(x) { val = x; o.onChange?.(x); }, ...{ options: extra.options, ends: extra.ends, int: o.int } }; assert.ok(!C[l], `two controls named ${l}`); C[l] = c; return c; };
  const deep = (a, w) => { for (const z of a) if (typeof z === 'number') assert.ok(Number.isFinite(z), w); else if (Array.isArray(z)) deep(z, w); }, ctx = new Proxy({}, { get: () => (...a) => deep(a, 'ctx'), set: () => true });
  const stage = (o) => { const s = { o, el: { style: {} }, width: 300, height: 300, ctx, handles: [], X: (x) => 300 * x, Y: (y) => 300 - 300 * y, view: [o.x, o.y], handle: (x, y, q) => { const h = { x, y, dragging: false, q, set(a, b) { deep([a, b], 'handle'); h.x = a; h.y = b; } }; s.handles.push(h); return h; }, onClick: (f) => { s.click = f; }, onDrag: (f) => { s.drag = f; }, setTitle: (t) => { assert.ok(!/NaN|undefined/.test(t)); s.title = t; }, setTicks() {}, setLabels() {}, setView: (x, y) => { deep([x, y], o.title); assert.ok(x[1] > x[0] && y[1] > y[0], `${o.title} ${x} ${y}`); s.view = [x, y]; }, fn: (f, q = {}) => { const [a, b] = q.domain ?? s.view[0]; for (let i = 0; i <= 20; i++) assert.ok(Number.isFinite(f(a + ((b - a) * i) / 20)), `${o.title} fn`); }, between: (f, g) => { for (const x of [0, 0.3, 1]) deep([f(x), g(x)], 'between'); }, raster: (f) => { for (const x of [0.2, 0.5]) for (const y of [0.3, 0.6]) { const c = f(x, y); if (c) assert.ok(c.every(Number.isFinite), o.title); } }, dot: (x, y) => { deep([x, y], o.title); if (s.el.style.display !== 'none') dots.push([s, x, y]); } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : k === 'canvas' ? undefined : (...a) => deep(a, `${String(k)} in ${o.title}`)) }); };
  view({ M: Lib, rng: Lib.rng, select: (l, options, x, o) => add(l, x, o, { options: options.map((q) => q.value) }), toggle: (l, x, o) => add(l, x, o, { options: [false, true] }), slider: (l, a, b, x, o) => { assert.ok(x >= a && x <= b); return add(l, x, o, { ends: [a, b] }); }, button: (l, f) => (press[l] = Object.assign(() => f(), { el: undefined })), shareState: (k, x) => { share[k] = x; }, stage, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, ramp: () => [1, 2, 3], color: () => 'x', invalidate() {}, onCleanup() {} });
  return { C, press, share, stages, legend: () => legend, run() { dots.length = 0; draw(); const t = read(); assert.ok(t && !/NaN|undefined|Infinity|null|false/.test(t), t); assert.ok(t.replace(/\*\*/g, '').length <= 290, `${t.length}: ${t}`); assert.ok(!/\b1 (balls|terms|cells|centres|functions|boxes|digits|vectors|zigzags|steps)\b|\b1 closed ball [^.]*\.\d+\*\* cover |first 1 /.test(t), t); for (const [s, x, y] of dots) { const [[a, b], [c, d]] = s.view, m = s.o.ylog ? 0 : 0.02 * (d - c); assert.ok(x >= a - 1e-9 && x <= b + 1e-9 && y >= c - m && y <= d + m, `${s.o.title}: dot ${x}, ${y} outside ${s.view}`); } assert.equal(new Set(legend.map((q) => JSON.stringify(q))).size, legend.length); for (const [c, l] of legend) assert.ok(c && l); return t; } };
}
const VIEWS = ['netViz', 'nestViz', 'modesViz', 'ascoliViz', 'addressViz'];
for (const name of VIEWS) test(`${name}: every mode, every option, both ends of every slider`, () => {
  const Z = play(V[name]), all = Object.entries(Z.C); for (const m of Z.C.show.options) { Z.C.show.value = m; Z.run(); for (const [, c] of all) { if (c === Z.C.show || c.el.hidden) continue; const keep = c.value; for (const x of c.options ?? c.ends) { c.set(x); Z.run(); for (const [, d] of all) if (d !== c && d !== Z.C.show && !d.el.hidden) { const old = d.value; for (const y of d.options ?? d.ends) { d.set(y); Z.run(); } d.set(old); } } c.set(keep); } for (const f of Object.values(Z.press)) { f(); Z.run(); } }
});
test('views: random walk through all controls', () => { const r = Lib.rng(11); for (const name of VIEWS) { const Z = play(V[name]), all = Object.values(Z.C), P = Object.values(Z.press); for (let i = 0; i < 500; i++) { const c = all[Math.floor(r() * all.length)]; if (P.length && r() < 0.35) P[Math.floor(r() * P.length)](); else if (c.options) c.set(c.options[Math.floor(r() * c.options.length)]); else { const [a, b] = c.ends, x = a + (b - a) * r(); c.set(c.int ? Math.round(x) : x); } Z.run(); } } });
test('share states come back unchanged and refuse nonsense', () => {
  for (const name of VIEWS) { const Z = play(V[name]); for (const f of Object.values(Z.press)) f(); for (const s of Object.values(Z.share)) { const d = JSON.parse(JSON.stringify(s.get())); assert.ok(s.validate(d)); const before = Z.run(); s.set(d); assert.equal(Z.run(), before); assert.deepEqual(s.get(), d); assert.ok(!s.validate({})); assert.ok(!s.validate(null)); } }
  const A = play(V.addressViz), h = A.stages[0].handles[0]; A.run(); const old = A.C['point a in C (its address as a number)'].value; h.x = 0.9; h.q.onDrag(h); assert.equal(A.C['point a in C (its address as a number)'].value, old);
});
test('readouts keep what the caption promises', () => {
  const A = play(V.netViz); A.C['centres placed by'].value = 'hand'; assert.match(A.run(), /without a ball/); for (let i = 0; i < 60 && !/Covered/.test(A.run()); i++) A.press['place one for me'](); assert.match(A.run(), /Covered with/); A.C.show.value = 'axes'; A.C['radius ε'].value = 141; assert.match(A.run(), /7 points needs its own ball/); A.C['radius ε'].value = 142; assert.match(A.run(), /one ball/);
  const B = play(V.nestViz); B.C['space and sequence'].set('fractions'); for (let i = 0; i < 10; i++) B.press['choose the half with √2 − 1'](); assert.match(B.run(), /not in the space/); B.C['space and sequence'].set('fractions'); for (let i = 0; i < 4; i++) B.press['choose the half with 1/3'](); assert.match(B.run(), /which is in the space/); B.C['space and sequence'].set('turns'); B.press['choose the left half'](); B.press['choose the right half'](); assert.match(B.run(), /only 2 terms/);
  const C = play(V.modesViz); C.C['gap between K and the open end'].value = 0.05; C.C['allowed error ε'].value = 10; assert.match(C.run(), /from n = 45 on.*Compact, not uniform/); C.C.show.value = 'boxes'; assert.match(C.run(), /stay in all|g leaves/);
  const D = play(V.ascoliViz); for (const k of [1, 2, 3, 4]) { D.C['level k'].value = k; assert.match(D.run(), /differ by at most/); } D.C['no slope limit'].value = true; for (const k of [1, 2, 3]) { D.C['level k'].value = k; const x = +D.run().match(/at least ([\d.]+) apart/)[1]; assert.ok(x > 0.7); const R = H.extract(Infinity).slice(0, 4).map((q) => q.pick), true_ = H.spreads(R, Infinity, 99991)[k - 1]; assert.ok(x <= true_, `at least ${x}, true ${true_}`); }
});
test('7.5 one ball "covers"', () => { const Z = play(V.netViz); Z.C['radius ε'].value = 124; assert.match(Z.run(), /1 closed ball of radius 1.24\*\* covers the whole/); Z.C['radius ε'].value = 25; assert.match(Z.run(), /balls of radius 0.25\*\* cover the/); });
test('7.6 start again brings back the way to 1/3', () => {
  const Z = play(V.nestViz), seen = []; for (const s of Z.stages) s.text = (t) => seen.push(t); Z.run(); assert.ok(seen.includes('0.4062…'), seen.join()); assert.ok(!seen.includes('0.4063…'));
  for (let i = 0; i < 10; i++) { Z.press['choose the half with √2 − 1'](); Z.run(); } Z.press['start again'](); assert.match(Z.run(), /Choose a half/); for (let i = 0; i < 10; i++) { Z.press['choose the half with 1/3'](); assert.match(Z.run(), /1\/3, which is in the space/); }
});
test('7.7 boxes: the largest distance is the wave height, compared exactly with ε', () => {
  let s = 0; for (let i = 0; i <= 60000; i++) { const x = 0.2 + (0.6 * i) / 60000; s = Math.max(s, Math.abs(H.boxG(x, 0.4, 1) - H.boxF(x))); } near(s, 0.4, 1e-7);
  const Z = play(V.modesViz), C = Z.C; C.show.value = 'boxes'; const seen = new Set();
  for (let e = 10; e <= 80; e++) for (let m = 1; m <= 34; m++) for (const w of new Set([0, 4, e - 1, e, e + 1, 50])) { if (w > 50) continue; C['ε'].value = e; C['number of boxes, m'].value = m; C['wave added to g'].value = w; const t = Z.run(); if (/stay in all/.test(t)) assert.ok(w < e, t); if (/g leaves/.test(t)) { const say = /still below/.test(t) ? 'below' : /equal to ε, so not below/.test(t) ? 'equal' : /above ε/.test(t) ? 'above' : ''; assert.equal(say, w < e ? 'below' : w === e ? 'equal' : 'above', t); seen.add(say); } } assert.equal(seen.size, 3);
});
