// ROBOT 7.6 to 7.10: models against independent facts, numbers quoted in the text, and the readouts at the ends of the controls.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/robot/ch07b.model.shared.js';
import { PROBLEMS, ROOMS } from '../content/robot/ch07b.data.shared.js';
import * as V from '../content/robot/ch07b.viz.js';
import chapter from '../content/robot/ch07-b.js';
import * as math from '../assets/js/viz/math.js';

const { DEG } = M, near = (a, b, e, note) => assert.ok(Math.abs(a - b) <= e, `${note ?? ''} ${a} vs ${b}`);
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const THIN = [{ x: 0.9, y: 0.6, r: 0.01 }, { x: -0.7, y: -0.8, r: 0.01 }], POST = { x: 1.7 * Math.cos(150 * DEG), y: 1.7 * Math.sin(150 * DEG), r: 0.2 };

test('7.6 exact forbidden angles agree with a direct distance test', () => {
  let hits = 0;
  for (let i = 0; i < 40000; i++) { const p = { x: 4.6 * rnd() - 2.3, y: 4.6 * rnd() - 2.3, r: 0.01 + 0.4 * rnd() }, a = M.TAU * rnd() - Math.PI, b = M.TAU * rnd() - Math.PI, s = M.strip(p), q = M.slot(p, a), hit = Math.abs(M.wrap(a - s.at)) <= s.half || Math.abs(M.wrap(b - q.at)) <= q.half, c = Math.min(...M.clearances(a, b, p)); if (Math.abs(c) < 1e-9) continue; assert.equal(hit, c <= 0); hits += hit; }
  assert.ok(hits > 2000);
  near(M.halfAngle(1.5, 1.3, 0.2), 0, 1e-7); near(M.reach({ x: 0.9, y: 0.6, r: 1e-12 }).half / DEG, 48.5953, 1e-3); assert.equal(M.reach({ x: 0.2, y: 0, r: 0.01 }), null); assert.equal(M.reach({ x: 2.32, y: 0, r: 0.01 }), null); assert.equal(M.strip({ x: 1.6, y: 0, r: 0.2 }).half, 0);
});
test('7.6 pieces: two exactly, one or two by cell middles; steps through a post', () => {
  for (const n of [1080, 5760]) { assert.equal(M.pieces(THIN, null, n).count, 2); assert.equal(M.pieces(THIN.slice(0, 1), null, n).count, 1); assert.equal(M.pieces(THIN.slice(0, 1), 150 * DEG, n).count, 2); }
  assert.deepEqual([24, 48, 96, 192].map((N) => M.sampled(THIN, N).count), [1, 2, 1, 1]);
  const one = [24, 192].map((N) => M.sampled(THIN.slice(0, 1), N)); assert.deepEqual(one.map((q) => [q.bad, q.steps]), [[33, 1148], [209, 73497]]);
  assert.equal(M.sampled([], 24, 150 * DEG).steps, 2 * 24 * 23); assert.equal(M.pieces([{ x: 0.1, y: 0, r: 0.2 }]).count, 0);
  for (let i = 1; i <= 30; i++) for (const [two, stop, want] of [[false, null, 1], [false, 150 * DEG, 2], [true, null, 2], [true, 150 * DEG, i < 15 ? 4 : 3]]) { const P = THIN.slice(0, two ? 2 : 1).map((p) => ({ ...p, r: i / 100 })); assert.equal(M.pieces(P, stop, 1080).count, want, `${i} ${two} ${stop}`); if (i % 7 === 4) for (const N of [12, 24, 84, 120, 192]) { const S = M.sampled(P, N, stop), E = M.pieces(P, stop, 1080, S.mids), J = M.judge(E, S); assert.equal(E.count, want); assert.equal(J.splits, false); assert.equal(S.count === want, !J.joins && !J.missed); assert.equal(S.leaps.length, S.bad); } }
  near(M.pieces([{ x: 0.2, y: 1.55, r: 0.35 }, { x: -1.5, y: -0.9, r: 0.43 }]).free, 0.8473, 0.002);
});
test('7.7 the rooms: published lengths, and which guesses keep the promise', () => {
  const map = M.readMap(ROOMS); assert.equal(map.free.reduce((a, b) => a + b, 0), 682); let bad = 0;
  for (const [, x, y, X, Y, len] of PROBLEMS) for (const guess of Object.keys(M.GUESS)) { const z = M.aStar({ ...map, start: x + 32 * y, goal: X + 32 * Y, guess }); if (guess === 'manhattan' || guess === 'double') { assert.ok(z.cost >= len - 1e-6 && z.cost <= 2 * len); bad += z.cost > len + 1e-6; } else { near(z.cost, len, 1e-6); assert.equal(z.again, 0); } }
  assert.ok(bad > 6);
});
test('7.7 the four places', () => {
  const h = { s: 6, a: 1, b: 5, t: 0 }; assert.equal(M.tinyRun(h, false).cost, 7); assert.equal(M.tinyRun(h, true).cost, 6); assert.equal(M.tinyRun(h, true).log.map((r) => r.u).join(''), 'sabat'); assert.equal(M.tinyRun({ ...h, a: 4 }, false).cost, 6);
  for (let a = 0; a <= 6; a++) for (let b = 0; b <= 7; b++) { const k = { s: 6, a, b, t: 0 }, f = M.tinyFacts(k); if (!f.broken.length) assert.equal(M.tinyRun(k, false).cost, 6); if (!f.high.length) assert.equal(M.tinyRun(k, true).cost, 6); if (!f.broken.length) assert.equal(f.high.length, 0); }
});
test('7.7 the narrow way: a grid finds it exactly when a cell middle lies in the gap', () => {
  const top = Math.max(...M.band(POST, 2000).map((q) => q[1] + q[2])) / DEG; near(top, 99.743, 0.01); near(M.slit(POST, 106 * DEG) / DEG, 6.257, 0.01);
  for (const S of [98, 102, 106, 114, 125]) for (const N of V.COUNTS) { const z = M.armRoute([POST], N, [90 * DEG, 60 * DEG], [-160 * DEG, 60 * DEG], { stop: S * DEG }), crosses = z.path.some((u, i) => i && Math.abs((u % N) - (z.path[i - 1] % N)) > 1), w = 360 / N, mid = Array.from({ length: N }, (_, j) => -180 + (j + 0.5) * w).some((y) => y > top && y <= S + 1e-9); if (w <= S - top) assert.ok(crosses, `${S} ${N}`); if (!mid && N >= 20) assert.ok(!crosses, `${S} ${N}`); }
});
const BLOCKS = [[[2, 1], [3.5, 1.2], [3.2, 4.2], [2.1, 3.8]], [[4.5, 3], [6.2, 2.5], [6.8, 6], [5, 6.5]], [[1.5, 5.5], [3.6, 5.2], [3.9, 8], [2.2, 8.5]], [[7.5, 0.8], [9, 1.5], [8.6, 5], [7.4, 4.2]], [[5.5, 7.5], [8.5, 7], [8.2, 9], [5.8, 9.2]]];
test('7.8 exact length, and grids that do not converge to it', () => {
  const s = [0.5, 0.5], t = [9.5, 9], G = M.seeGraph(s, t, BLOCKS); near(G.length, 13.3670287, 1e-6); assert.equal(G.E.length, 75); assert.equal(G.path.length, 5);
  const want = { 4: 30.92, 8: 5.5, 16: 0.76, 32: 0.29 }; for (const k of [4, 8, 16, 32]) { near(100 * (M.gridNow(s, t, BLOCKS, 0.1, k).length / G.length - 1), want[k], 0.006); near(100 * (M.gridNow(s, t, BLOCKS, 0.05, k).length / G.length - 1), want[k], 0.006); }
  near(100 * (M.gridNow(s, t, BLOCKS, 0.025, 8).length / G.length - 1), 5.5, 0.006);
  [[4, 41.4], [8, 8.2], [16, 2.7], [32, 1.3]].forEach(([k, w]) => near(100 * (M.FANS[k].worst - 1), w, 0.05)); assert.ok(!Number.isFinite(M.seeGraph([3, 3], t, BLOCKS).length));
  for (let i = 0; i < 60; i++) { const P = BLOCKS.map((B) => { const x = Math.round(20 * rnd() - 10) / 10, y = Math.round(20 * rnd() - 10) / 10; return B.map((p) => [p[0] + x, p[1] + y]); }), L = M.seeGraph(s, t, P).length, g = M.gridNow(s, t, P, 0.25, 16).length; assert.ok(g >= L - 1e-9); }
});
test('7.8 the box: unfolding, sides, corners, and no better mixed route', () => {
  const u = M.unfold(2); near(u.length, 5.036013, 1e-6); near(u.y1, 1.80406, 1e-5); near(u.y2, 2.13913, 1e-5); near(M.lengthOf(M.overTop(2, u.y1, u.y2)), u.length, 1e-12); near(M.roundSide(0).length, 5.538876, 1e-6); near(M.roundSide(4).length, 5.538876, 1e-6); near(M.lengthOf(M.roundSide(0).path), M.roundSide(0).length, 1e-12); near(M.cornersOnly(2).length, 5.60556, 1e-5);
  assert.ok(M.unfold(2.3).length < M.roundSide(0).length && M.unfold(2.31).length > M.roundSide(0).length);
  const { s, t } = M.BOX, c = (x, a, b) => Math.max(a, Math.min(b, x)), low = (f, x) => { let h = 0.3, b = f(x); while (h > 1e-6) { let ok = false; for (let i = 0; i < 3; i++) for (const d of [h, -h]) { const y = x.slice(); y[i] += d; const q = f(y); if (q < b - 1e-14) { b = q; x = y; ok = true; } } if (!ok) h /= 2; } return b; };
  for (let H = 1; H <= 4; H += 0.25) for (const Y of [0, 4]) { const best = Math.min(M.unfold(H).length, M.roundSide(0).length); assert.ok(low((x) => M.lengthOf([s, [0, c(x[0], 0, 4), H], [c(x[1], 0, 1), Y, H], [1, Y, c(x[2], 0, H)], t]), [2, 0.5, H / 2]) >= best - 1e-9); assert.ok(low((x) => M.lengthOf([s, [0, Y, c(x[2], 0, H)], [c(x[1], 0, 1), Y, H], [1, c(x[0], 0, 4), H], t]), [2, 0.5, H / 2]) >= best - 1e-9); }
});
const lost = (kind, size, e = 0.1, r = 0.6) => M.runs(M.scene(kind, size), e, r).filter((q) => !q.arrived).length;
test('7.9 a saddle behind a round post, a minimum before a wall, a refused gap', () => {
  for (const R of [0.3, 0.8, 1.4]) for (const e of [0.01, 0.1, 1]) for (const r of [0.2, 0.6, 1]) { assert.equal(lost('disc', R, e, r), 1, `${R} ${e} ${r}`); const b = M.balance(M.scene('disc', R), e, r); near(b.side, 1 - (3 - b.x) / -b.x, 1e-3); assert.ok(b.side < 0); for (const w of [0.1, 0.3, 1, 1.6]) near(M.balance(M.scene('wall', w), e, r).side, 1, 1e-6); assert.ok(M.balance(M.scene('pocket', 0.7), e, r).side > 0); }
  near(M.balance(M.scene('wall', 1), 0.1, 0.6).x, 0.71553, 1e-5); assert.equal(lost('wall', 1), 41); assert.equal(lost('pocket', 1), 37); assert.ok(lost('wall', 0.5) < 41);
  assert.ok(M.balance(M.scene('gap', 0.38), 0.1, 0.6)); assert.equal(M.balance(M.scene('gap', 0.4), 0.1, 0.6), null); assert.ok(lost('gap', 0.3) > 10); assert.equal(lost('gap', 0.4), 0); assert.ok(M.balance(M.scene('gap', 0.4), 1, 0.6));
  const { U, grad } = M.potential(M.scene('pocket', 1), 0.1, 0.6); for (let i = 0; i < 200; i++) { const x = 5 * rnd() - 2.5, y = 4 * rnd() - 2, h = 1e-6; if (!(U(x, y) < 40)) continue; const g = grad(x, y); near((U(x + h, y) - U(x - h, y)) / (2 * h), g[0], 2e-2 * (1 + Math.abs(g[0]))); }
});
test('7.10 critical points: published counts, and the sum fixed by the holes', () => {
  const want = { 1: [2, 7], 1.2: [2, 7], 1.5: [3, 8], 1.7: [2, 7], 2: [1, 6], 2.4: [1, 6], 2.5: [0, 5], 8: [0, 5] }; for (const [k, q] of Object.entries(want)) { const t = M.tally(M.critical(M.WORLDS.five, Number(k)), M.WORLDS.five); assert.deepEqual([t.false, t.saddles], q, k); }
  for (const W of Object.values(M.WORLDS)) for (let k = 10; k <= 80; k += 2) { const t = M.tally(M.critical(W, k / 10), W); assert.equal(t.sum, t.due, `${W.holes.length} ${k}`); if (W.holes.length === 1) assert.equal(t.false, 0); }
  const has = (W, k) => M.critical(W, k).some((c) => c.type === 'min'); assert.ok(has(M.WORLDS.two, 4.72) && !has(M.WORLDS.two, 4.73)); assert.ok(has(M.WORLDS.five, 2.44) && !has(M.WORLDS.five, 2.45));
});
test('7.10 the slope through logarithms agrees with the plain formula', () => {
  const W = M.WORLDS.five, plain = (x, y, k) => { const g = (x - W.goal[0]) ** 2 + (y - W.goal[1]) ** 2, b = W.holes.reduce((s, o) => s * ((x - o[0]) ** 2 + (y - o[1]) ** 2 - o[2] ** 2), 1 - x * x - y * y); return (g ** k / (g ** k + b)) ** (1 / k); };
  for (const [x, y] of [[-0.85, 0], [0.4, 0.1], [0, -0.8]]) for (const k of [1, 2, 3]) { const h = 1e-5, z = M.phi(W, k, x, y); near(1 - z.low, plain(x, y, k), 1e-12); near(z.slope, Math.hypot(plain(x + h, y, k) - plain(x - h, y, k), plain(x, y + h, k) - plain(x, y - h, k)) / (2 * h), 1e-6 * (1 + z.slope)); }
  [[2, 0.0182], [4, 0.00101], [8, 3.70e-6], [16, 4.36e-9]].forEach(([k, w]) => near(M.phi(W, k, -0.85, 0).slope / w, 1, 0.01));
});

/* the views without a browser */
export function mock() {
  const controls = [], handles = [], stages = [], clean = []; let draw, read, legend; const byLabel = (l) => controls.filter((c) => c.label.includes(l) && !c.el.hidden)[0] ?? controls.find((c) => c.label.includes(l));
  const control = (label, value, o = {}) => { const c = { label, value, o, el: { hidden: false }, set(x) { c.value = x; o.onChange?.(x); } }; controls.push(c); return c; };
  const stage = (o) => { const names = 'line path dot circle rect poly text arrow surface vline hline contour vband'.split(' '), s = { o, el: { style: {} }, bounds: { x: [0, 1], y: [0, 1] } }; for (const n of names) s[n] = (...a) => { for (const x of a) if (typeof x === 'number') assert.ok(!Number.isNaN(x), `${n} got NaN in ${o.title}`); return s; }; s.clip = (f) => { f(); return s; }; for (const n of ['setTitle', 'setLabels']) s[n] = () => s; s.dots = []; const dot0 = s.dot; s.dot = (...a) => { s.dots.push(a); return dot0(...a); }; s.setView = (x, y) => { s.view = [x, y]; s.dots = []; for (const q of [...x, ...y]) assert.ok(Number.isFinite(q), `view of ${o.title}`); return s; }; s.raster = (f) => { for (let i = 0; i < 40; i++) f(-179 + 9 * i, 170 - 8 * i); return s; }; s.heat = (f) => { f(0.1, 0.2); return s; };
    s.handle = (x, y, h) => { const fit = (a, b) => (typeof h.constrain === 'function' ? h.constrain(a, b) : [a, b]), k = { x, y, dragging: false, visible: true, onDrag: null, set(a, b) { [k.x, k.y] = fit(a, b); }, drag(a, b) { [k.x, k.y] = fit(a, b); k.dragging = true; k.onDrag?.(); k.dragging = false; } }; handles.push(k); return k; }; stages.push(s); return s; };
  const v = { M: math, stage, stage3d: stage, slider: (l, a, b, x, o) => Object.assign(control(l, x, o), { min: a, max: b }), select: (l, opts, x, o) => Object.assign(control(l, x, o), { opts: opts.map((q) => q.value ?? q) }), toggle: (l, x, o) => control(l, x, o), button: (l, f) => ({ el: { hidden: false }, hidden: false, press: f }), legend: (r) => { legend = r; for (const q of r) assert.ok(q[0] && q[1], 'legend row'); assert.equal(new Set(r.map((q) => q[0] + JSON.stringify(q[2] ?? ''))).size, r.length, `two rows look alike: ${JSON.stringify(r)}`); }, readout: (f) => { read = f; }, render: (f) => { draw = f; }, animate: (f) => { draw = f; }, invalidate() {}, onCleanup: (f) => clean.push(f), shareState() {}, rgb: () => [1, 2, 3, 1], ramp: () => [1, 2, 3], color: () => '#000' };
  return { v, controls, handles, stages, byLabel, legend: () => legend, look(t = 8) { draw(t); const s = read(); assert.ok(!/NaN|undefined|Infinity|null/.test(s), s); assert.ok(s.replace(/[$*]/g, '').length <= 300, `${s.length}: ${s}`); assert.ok(s.split('\n').length <= 3, s); return s; }, end: () => clean.forEach((f) => f()) };
}
const walkAll = (viz, tries, after) => { const m = mock(); viz(m.v); try { for (let i = 0; i < tries; i++) { const c = m.controls[Math.floor(rnd() * m.controls.length)]; c.set(c.opts ? c.opts[Math.floor(rnd() * c.opts.length)] : c.min !== undefined ? (() => { const u = [0, 1, rnd()][Math.floor(3 * rnd())], x = c.min + u * (c.max - c.min), st = c.o?.int ? c.o.step ?? 1 : c.o?.log ? 0 : c.o?.step ?? 0; return st ? Number((c.min + Math.round((x - c.min) / st) * st).toFixed(6)) : x; })() : !c.value); after?.(m, m.look(rnd() * 9)); } } finally { m.end(); } };
test('readouts stay finite, short and true at random settings', () => {
  walkAll(V.obstacleViz, 250); walkAll(V.searchViz, 200, (m, s) => { if (m.byLabel('show').value === 'tiny' && /Guaranteed/.test(s)) assert.match(s, /\*\*6\*\*/); });
  walkAll(V.visibleViz, 120); walkAll(V.fieldViz, 100, (m, s) => { const k = m.byLabel('what stands').value; if (k === 'disc') assert.match(s, /1 of 41[^]*falls/); if (k === 'wall' || k === 'pocket') assert.match(s, /true \*\*minimum/); }); walkAll(V.navigationViz, 90, (m, s) => assert.ok(!/missed/.test(s), s));
});
test('awkward places: small pieces, saddles of single posts, a start on the saddle or on the goal, points off the usual chart', () => {
  let m = mock(); V.obstacleViz(m.v); m.byLabel('show').set('cut'); m.byLabel('stop').set(true); for (const r of [0.11, 0.12, 0.13]) { m.controls.find((c) => c.label === 'post radius (m)').set(r); for (let N = 84; N <= 192; N += 12) { m.byLabel('cells').set(N); const s = m.look(); assert.match(s, /4 free pieces/); assert.ok(!/splits/.test(s), s); } } m.end();
  m = mock(); V.fieldViz(m.v); m.byLabel('what stands').set('gap'); m.byLabel('width of the gap').set(0.2); m.byLabel('strength').set(0.01); assert.match(m.look(), /2 of 41[^]*saddle/); assert.ok(m.legend().some((q) => /saddle before a post/.test(q[1]))); m.byLabel('width of the gap').set(0.4); m.byLabel('strength').set(0.1); assert.match(m.look(), /All 41[^]*no hill/); assert.ok(!/saddle/.test(m.look())); m.byLabel('width of the gap').set(0.8); m.byLabel('starts at height').set(1.65); assert.match(m.look(), /All 41[^]*Yours was aimed/); m.end();
  m = mock(); V.navigationViz(m.v); m.byLabel('round holes').set('one'); assert.match(m.look(), /onto a \*\*saddle/); m.handles[1].drag(-0.85, 0.05); assert.match(m.look(), /Yours arrives/); m.byLabel('show').set('price'); const rows = () => m.legend().map((q) => q[1]).join('|'); m.look(); assert.ok(!/below 0.001/.test(rows())); m.handles[1].drag(0.7, 0); assert.match(m.look(), /Your start is the goal/); m.byLabel('round holes').set('five'); m.look(); assert.match(rows(), /below 0.001/); m.end();
  assert.deepEqual(M.phi(M.WORLDS.one, 4, 0.7, 0), { low: 1, slope: 0 });
});
test('7.8 every grid point lies inside the chart, and small ones are marked as such', async () => {
  const m = mock(); V.visibleViz(m.v); const chart = m.stages[1], settle = async () => { for (let i = 0; i < 400; i++) { m.look(); if (chart.dots.length >= 12) break; await new Promise((f) => setTimeout(f, 5)); } }; m.look(); await settle();
  let high = 0, low = 0; const check = () => { for (const [, y, st] of chart.dots) { assert.ok(y > chart.view[1][0] && y < chart.view[1][1], `${y} in ${chart.view[1]}`); high += y > 60; low += Boolean(st.hollow); assert.equal(Boolean(st.hollow), y < 0.1); } assert.equal(m.legend().some((q) => /^hollow/.test(q[1])), chart.dots.some((d) => d[2].hollow)); };
  check(); assert.equal(chart.dots.length, 12); const t = m.handles.find((h) => h.x === 9.5 && h.y === 9); t.drag(0.5, 9); await settle(); check(); assert.ok(low >= 4); t.drag(9.5, 9);
  const shift = [[1.2, 5.5], [-0.4, -2.1], [-0.3, -0.5], [-4.7, 1.2], [-4.5, -1.3]], to = shift.map(([x, y], i) => [m.handles[i].x + x, m.handles[i].y + y]); to.forEach((q, i) => m.handles[i].drag(...q)); m.handles[5].drag(1.5, 2); t.drag(5.5, 5.5);
  await settle(); check(); assert.ok(high >= 6, `${high} points above 60%`); m.end();
});
test('a reopened link does not let a handle move a control', () => {
  for (const viz of [V.obstacleViz, V.visibleViz]) { const m = mock(); viz(m.v); const a = m.look(), keep = m.controls.map((c) => c.value); for (const h of m.handles) h.onDrag?.(); assert.deepEqual(m.controls.map((c) => c.value), keep); assert.equal(m.look(), a); m.end(); }
});
test('steps promised by the captions happen in order', () => {
  let m = mock(); V.obstacleViz(m.v); assert.match(m.look(), /Free/); m.byLabel('distance').set(1.6); assert.match(m.look(), /Only link 2/); m.byLabel('show').set('cut'); const N = m.byLabel('cells'); assert.match(m.look(), /2 free pieces[^]*\*\*1\*\*/); N.set(48); assert.match(m.look(), /the right number/); N.set(96); assert.match(m.look(), /joins pieces/); m.byLabel('posts').set('1'); m.controls.find((c) => c.label === 'posts').set('1'); assert.match(m.look(), /1 free piece\b/); m.byLabel('stop').set(true); assert.match(m.look(), /2 free pieces/); m.byLabel('post radius').set(0.2); assert.match(m.look(), /right number/); m.end();
  m = mock(); V.searchViz(m.v); m.byLabel('guess of').set('manhattan'); assert.match(m.look(), /1\.4% too long/); m.byLabel('show').set('tiny'); assert.match(m.look(), /cost \*\*7/); m.byLabel('opened again').set(true); assert.match(m.look(), /cost \*\*6/); m.byLabel('opened again').set(false); m.byLabel('guess at a').set(4); assert.match(m.look(), /Guaranteed/); m.byLabel('show').set('slit'); assert.match(m.look(), /long way/); m.byLabel('cells').set(48); assert.match(m.look(), /short way/); m.byLabel('cells').set(56); assert.match(m.look(), /long way/); m.byLabel('cells').set(80); assert.match(m.look(), /short way/); m.byLabel('knows').set(false); assert.match(m.look(), /long way/); m.end();
  m = mock(); V.visibleViz(m.v); m.byLabel('spacing').set(0.1); assert.match(m.look(), /5\.50% longer/); m.handles[0].drag(0.9, 1.8); assert.match(m.look(), /start lies inside/); m.byLabel('show').set('box'); m.byLabel('height').set(2.35); assert.match(m.look(), /round a side/); m.end();
  m = mock(); V.navigationViz(m.v); assert.match(m.look(), /3 false minima/); m.byLabel('exponent').set(2); assert.match(m.look(), /1 false minimum/); m.byLabel('exponent').set(2.5); assert.match(m.look(), /0 false minima/); m.end();
});
test('fields of the lessons', () => {
  assert.deepEqual(chapter.items.map((i) => i.num), ['7.6', '7.7', '7.8', '7.9', '7.10']); assert.equal(chapter.title, undefined);
  for (const i of chapter.items) { const words = i.statement.replace(/\$\$[^]*?\$\$/g, '').split(/\s+/).length; assert.ok(words >= 60 && words <= 150, `${i.num} ${words}`); assert.ok(i.viz && i.scope && i.idea && i.caption); }
});
