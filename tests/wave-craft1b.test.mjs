import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/craft/ch01b.model.shared.js';
import * as D from '../content/craft/ch01b.data.shared.js';
import part from '../content/craft/ch01-b.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`), text = JSON.stringify(part.items.map(({ viz, ...r }) => r));

test('1.4 pair curves agree with the counts and the published figures', () => {
  assert.ok(D.PAIRS.men[21] < 50 && D.PAIRS.men[22] >= 50); assert.ok(D.PAIRS.women[21] < 50 && D.PAIRS.women[22] >= 50); assert.ok(D.PAIRS.mixed[40] < 50 && D.PAIRS.mixed[41] >= 50);
  near(100 - D.PAIRS.men[20], 52.8, 0.1); near(100 - D.PAIRS.women[20], 52.6, 0.1); near(100 - D.PAIRS.mixed[20], 76, 0.5); near(D.PAIRS.men[2], 6.15, 0.1);
  for (const c of Object.values(D.PAIRS)) assert.ok(c.length === 161 && c.every((x, i) => !i || x >= c[i - 1]));
  for (const k of ['men', 'women']) { const n = D.CUBITS[k].reduce((a, b) => a + b[1], 0), mean = D.CUBITS[k].reduce((a, [lo, c]) => a + (lo + 4.5) * c, 0) / n; near(mean, D.CUBIT_MEAN[k], 1); }
  near(D.ROD, 448.29, 0.01);
});
test('1.4 dividers: the law is what stepping off gives', () => {
  for (let n = 3; n <= 12; n++) for (let m = 1; m <= 24; m++) for (const w of [-8, -1, 3, 8]) {
    let step = 100 + w, L = 100 * n; const g = M.dividerGaps(n, w, m, 8), lost = Math.abs(g.at(-1)) > 100; g.forEach((x) => { near(n * step - L, x, 1e-6 * Math.max(1, Math.abs(x))); step -= (n * step - L) / m; });
    const law = M.dividerLaw(n, m), shrinks = g.length > 1 && Math.abs(g[1]) < Math.abs(g[0]); assert.equal(shrinks || (law === 'grows' && lost && g.length === 1), 2 * m > n || (law === 'grows' && g.length === 1)); if (law === 'once') assert.equal(g[1], -0 + 0 * g[1]); if (law === 'flips') near(g[1], -g[0]); if (law === 'grows') assert.ok(lost || Math.abs(g.at(-1)) > Math.abs(g[0]));
  }
});
test('1.4 ropes: rectangle exactly for equal ropes joined at the middles', () => {
  for (const b of [60, 99, 100, 140]) for (const s of [20, 49, 50, 80]) for (const u of [20, 50, 51, 80]) for (const d of [30, 65, 90, 150]) {
    const E = M.ropeEnds(b / 100, s / 100, u / 100, d), c = M.corners(E), sh = M.ropeShape(b, s, u, d); near(c.reduce((x, y) => x + y), 360, 1e-6); near(Math.hypot(E[0][0] - E[2][0], E[0][1] - E[2][1]), 1); near(Math.hypot(E[1][0] - E[3][0], E[1][1] - E[3][1]), b / 100);
    assert.equal(c.every((x) => Math.abs(x - 90) < 1e-6), sh === 'rectangle' || sh === 'square', `${b} ${s} ${u} ${d}`);
    if (sh.includes('trapezium')) assert.ok(Math.abs(c[0] + c[1] - 180) < 1e-6 || Math.abs(c[1] + c[2] - 180) < 1e-6);
  }
});
test('1.5 orders: counted again by walking through them', () => {
  const walk = (J) => { const n = J.steps.length, memo = new Map(), go = (s) => { if (s === (1 << n) - 1) return 1; if (memo.has(s)) return memo.get(s); let t = 0; for (let k = 0; k < n; k++) if (!(s >> k & 1) && J.arrows.every(([a, b]) => b !== k || s >> a & 1)) t += go(s | 1 << k); memo.set(s, t); return t; }; return go(0); };
  for (const [k, c] of [['jug', 7], ['shirt', 1748], ['chair', 30]]) { const J = M.JOBS[k]; assert.equal(M.countOrders(J), c); assert.equal(walk(J), c); assert.ok(text.includes(c.toLocaleString('en-US'))); assert.equal(M.broken(J, J.steps.map((_, i) => i)).length, 0); assert.ok(M.isOrder(J, J.start) && M.broken(J, J.start).length > 0); assert.equal(new Set(J.arrows.map(String)).size, J.arrows.length); }
  assert.ok(!M.isOrder(M.JOBS.jug, [0, 0, 1, 2, 3, 4, 5, 6, 7, 8]));
});
test('1.5 repairs never touch a step that is not done; waiting never gets cheaper', () => {
  for (const [k, J] of Object.entries(M.JOBS)) for (const S of M.SLIPS[k]) for (const o of [false, true]) { let last = 0; for (let d = 1; d <= J.steps.length; d++) { const r = M.repair(J, S, d, o); if (d <= S.at) { assert.equal(r, null); continue; } assert.ok(r.again.length > 0 && r.again.every((s) => s < d) && r.again.length >= last); last = r.again.length; } }
  assert.deepEqual([6, 7, 8].map((d) => M.repair(M.JOBS.jug, M.SLIPS.jug[1], d).kind), ['undo', 'bin', 'scrap']);
});
test('1.5 shrinkage', () => {
  near(M.handleGap(6, 0), 6); near(M.tenonGap(28, 12), 1.5); assert.ok(M.tenonGap(5, 18) < 0); assert.equal(M.tenonGap(17, 17), 0); near(100 * (1 - 0.74 ** (1 / 3)), 9.55, 0.01); near(100 * (1 - 0.67 ** (1 / 3)), 12.5, 0.01);
});
test('1.6 test plans', () => {
  assert.equal(M.STORIES.length, 25); assert.deepEqual([...M.BATCHES].sort((a, b) => a - b), M.STORIES.map((_, i) => i));
  for (const t of M.STORIES) { assert.equal(M.left(t, M.PLANS.mixed).length, 1); assert.ok(M.left(t, []).length === 25 && M.left(t, M.PLANS.one).includes(t)); assert.equal(M.left(t, M.PLANS.one).length, t.kind === 'both' ? 10 : 1); assert.equal(M.fails(t, 31), true); assert.equal(M.fails(t, 0), false); }
  assert.deepEqual(M.BATCHES.slice(0, 3).map((b) => M.STORIES[b].kind), ['one', 'both', 'either']);
});
test('1.6 Sortwell’s tiles: numbers in the text', () => {
  assert.equal(D.TEMP.flat().length, 35); assert.equal(M.LOWEST, 1109); const q = M.fourTiles(2, 4, 4); assert.deepEqual([q.riseA, q.riseB, q.sum, q.miss], [99, 161, 1308, 62]);
  const search = (c, first, move) => { let p = [Math.floor(c / 5), c % 5]; for (let k = 0, still = 0; still < 2 && k < 40; k++) { const n = M.bestOnLine(...p, k % 2 === first ? 'ratio' : 'silica', move); still = n[0] === p[0] && n[1] === p[1] ? still + 1 : 0; p = n; } return D.TEMP[p[0]][p[1]]; };
  const ends = new Set(); for (let c = 0; c < 35; c++) for (const f of [0, 1]) { ends.add(search(c, f, false)); assert.equal(search(c, f, true), 1109, `${c} ${f}`); } assert.deepEqual([...ends].sort(), [1109, 1124]); assert.equal(search(34, 0, false), 1124); assert.equal(search(34, 1, false), 1109);
});

/* ── the views without a browser ── */
import * as V from '../content/craft/ch01b.viz.js';
function mount(viz) {
  const ctl = {}, shares = {}, draws = []; let read, legend = [];
  const reg = (label, o) => { o.el = { hidden: false }; ctl[label] = o; return o; }, noop = () => {};
  const stage = (opt) => { let X = opt.x, Y = opt.y; const check = (pts) => pts.flat().forEach((z) => { if (typeof z === 'number') assert.ok(Number.isFinite(z)); }); const s = { el: { style: {} }, canvas: { style: {}, addEventListener: noop }, handles: [], X: (x) => 300 * (x - X[0]) / (X[1] - X[0]), Y: (y) => 300 * (Y[1] - y) / (Y[1] - Y[0]), inv: (x, y) => [X[0] + x / 300 * (X[1] - X[0]), Y[1] - y / 300 * (Y[1] - Y[0])], setView: (x, y) => { assert.ok(x[1] > x[0] && y[1] > y[0]); X = x; Y = y; }, handle: (x, y, o) => { const h = { x, y, set: (a, b) => { h.x = a; h.y = b; } }; s.handles.push(h); return h; }, fn: (f) => check([f(40), f(140)]) };
    return new Proxy(s, { get: (o, k) => (k in o ? o[k] : (...a) => { check(a); return s; }) }); };
  const slider = (label, lo, hi, value, o = {}) => reg(label, { kind: 'slider', lo, hi, value, o, input: { min: lo, max: hi }, set(x) { this.value = x; } }), simple = (label, value) => reg(label, { value, set(x) { this.value = x; } });
  const v = { stage, slider, toggle: simple, select: (label, options, value) => Object.assign(simple(label, value), { options: options.map((q) => q.value) }), button: (label, fn) => { const b = { fn, hidden: false }; ctl[label] = b; return b; }, shareState: (k, s) => { shares[k] = s; }, legend: (r) => { legend = r; }, render: (f) => draws.push(f), readout: (f) => { read = f; }, invalidate: noop, ramp: () => [0, 0, 0],
    rng: (seed) => { let a = seed; const r = () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }; r.shuffle = (xs) => { const o = xs.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }; return r; } };
  viz(v); const look = () => { draws.forEach((f) => f(0)); const t = read(); assert.ok(!/NaN|undefined|null|Infinity|\[object/.test(t + JSON.stringify(legend)), t); assert.ok(t.replace(/\*\*/g, '').length <= 345, `${t.length}: ${t}`); assert.ok(legend.length); return t; }; return { ctl, look, shares };
}
const press = (m, label, n = 1) => { for (let i = 0; i < n; i++) if (!m.ctl[label].disabled) { m.ctl[label].fn(); m.look(); } };
test('views: every mode, option and slider end gives a finite, short readout', () => {
  for (const viz of [V.carrierViz, V.orderViz, V.testViz]) { const m = mount(viz); for (const mode of m.ctl.show.options) { m.ctl.show.value = mode; m.look(); for (const c of Object.values(m.ctl)) { if (c === m.ctl.show || c.hidden || c.el?.hidden) continue; const all = c.options ?? (c.kind === 'slider' ? [c.lo, c.hi, Math.round((c.lo + c.hi) / 2)] : typeof c.value === 'boolean' ? [true, false] : []); for (const x of all) { c.value = x; const t = m.look(); if (process.env.SAY) console.log(`[${mode}] ${t}`); for (const d of Object.values(m.ctl)) if (d !== c && d.kind === 'slider' && !d.el.hidden) { const old = d.value; for (const y of [d.lo, d.hi]) { d.value = y; m.look(); } d.value = old; } } } } }
});
test('captions, step by step, without a reset', () => {
  let m = mount(V.carrierViz); const c = m.ctl; assert.match(m.look(), /does not pass/); press(m, 'Two other makers', 100); c['mismatch you accept'].value = 160; assert.match(m.look(), /\*\*passes/);
  c['the lid is measured with'].value = 'stick'; assert.match(m.look(), /They match/); c['the lid is measured with'].value = 'rod'; assert.match(m.look(), /448\.3/);
  c.show.value = 'dividers'; m.look(); const q = c['each time, correct by one part in … of the gap']; c['corrections made'].value = 5; assert.match(m.look(), /shrinks each time/); q.value = 3; assert.match(m.look(), /never shrinks/); q.value = 2; assert.match(m.look(), /larger/); q.value = 6; assert.match(m.look(), /exactly at the end/);
  c.show.value = 'ropes'; assert.match(m.look(), /A rectangle/); c['angle between the ropes'].value = 120; assert.match(m.look(), /A rectangle/); c['knot on the first rope at (%)'].value = 40; assert.match(m.look(), /Not a rectangle/);
  m = mount(V.orderViz); const o = m.ctl; assert.match(m.look(), /1 of 11 arrows runs backwards/); press(m, 'Move it earlier'); assert.match(m.look(), /one of 7 that do, out of 3,628,800/); press(m, 'Shuffle all steps', 100); press(m, 'Move it later', 100); assert.ok(m.shares['orders of work'].validate(JSON.parse(JSON.stringify(m.shares['orders of work'].get()))));
  o.show.value = 'damp'; assert.match(m.look(), /6 mm too short/); o['jug still shrinks by'].value = 6; assert.match(m.look(), /Nothing pulls/); o.join.value = 'rung'; assert.match(m.look(), /works loose/); o['moisture in the rung'].value = 5; o['moisture in the leg'].value = 18; assert.match(m.look(), /tightens/);
  m = mount(V.testViz); const t = m.ctl, one = 'Plan: one change per tile'; t['tiles fired'].value = 6; assert.match(m.look(), /one explanation is left:\*\* “coat” alone/); press(m, 'Another failed batch'); t['tiles fired'].value = 6; assert.match(m.look(), /10 of 25/); press(m, 'Plan: a mixed plan'); t['tiles fired'].value = 6; assert.match(m.look(), /“glaze” and “heat”, only together/); assert.ok(t[one]);
  t.show.value = 'walk'; m.look(); for (let i = 0; i < 4; i++) { press(m, 'Try every alumina share'); press(m, 'Try every silica'); } assert.match(m.look(), /1,124 °C\*\*.*Neither/); press(m, 'Fire all 35'); assert.match(m.look(), /15 °C lower/); t['on a tie, move to the other tile'].value = true; for (let i = 0; i < 100; i++) { press(m, 'Try every alumina share'); press(m, 'Try every silica'); } assert.match(m.look(), /No tile of the 35 is lower/); press(m, 'Start elsewhere', 100);
  t.show.value = 'four'; assert.match(m.look(), /1,308/); t['fire the fourth tile'].value = true; assert.match(m.look(), /62 °C above.*act together/);
});
test('search: what the page says about single changes is true from every start', () => {
  for (const tie of [false, true]) for (let start = 0; start < 35; start++) { const m = mount(V.testViz), c = m.ctl; c.show.value = 'walk'; c['on a tie, move to the other tile'].value = tie; press(m, 'Start elsewhere', start);
    for (const label of ['', 'Try every silica', 'Try every alumina share', 'Try every silica', 'Fire all 35', 'Try every alumina share', 'Try every silica', 'Try every alumina share']) { if (label) press(m, label); const t = m.look(), [, s, r, T] = t.match(/hold (\d+) parts of silica with alumina 1:(\d+): \*\*([\d,]+)/), i = D.SILICA.indexOf(+s), j = D.RATIO.indexOf(+r), now = D.TEMP[i][j], a = D.TEMP[i].some((x) => x < now), b = D.TEMP.some((x) => x[j] < now); assert.equal(+T.replace(',', ''), now);
      if (/Neither/.test(t)) assert.ok(!a && !b); if (/No alumina/.test(t)) assert.ok(!a); if (/No silica/.test(t)) assert.ok(!b); if (/can still find/.test(t)) assert.ok(a || b); } }
});
