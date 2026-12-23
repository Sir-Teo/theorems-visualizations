import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/tech/ch08b.model.shared.js';
import * as D from '../content/tech/ch08b.data.shared.js';
import chapter from '../content/tech/ch08-b.js';
import syllabus from '../content/tech/syllabus.js';

const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), item = (n) => chapter.items.find((x) => x.num === n);

/** Run a view without a browser: controls keep values, drawing calls are swallowed but their numbers must be finite. */
function mount(viz) {
  const C = {}, S = {}, stages = [], legends = []; let draw, read, share;
  const stage = (o) => { const base = { ctx: new Proxy({}, { get: () => () => {}, set: () => true }), X: (x) => x, Y: (y) => -y, el: { style: {} }, bounds: { x0: 0, x1: 1, y0: 0, y1: 1 }, opts: o }; const p = new Proxy(base, { get: (t, k) => k in t ? t[k] : (...a) => { if (k === 'onClick') { base.click = a[0]; return p; } if (base.el.style.display === 'none') assert.fail(`draws ${String(k)} on a hidden stage`); a.flat(3).forEach((z) => { if (typeof z === 'number') assert.ok(!Number.isNaN(z), `NaN in ${String(k)}`); if (typeof z === 'function') for (const q of [o.x?.[0], o.x?.[1]]) if (Number.isFinite(q)) assert.ok(Number.isFinite(z(q))); }); return p; } }); stages.push(p); return p; };
  const v = {
    stage, slider: (l, min, max, value, o = {}) => (C[l] = { value, min, max, el: {}, set(x) { this.value = x; o.onChange?.(x); } }),
    select: (l, opts, value, o = {}) => (C[l] = { value, opts, el: {}, set(x) { this.value = x; o.onChange?.(x); } }),
    color: (c) => c, button: (l, f) => (S[l] = f, {}), shareState: (k, o) => { share = o; }, invalidate() {}, legend: (rows) => legends.push(rows), animate: (f) => { draw = f; }, readout: (f) => { read = f; },
  };
  viz(v);
  const at = (t = 1.5) => { draw(t); const r = read(); assert.ok(r.length > 60 && !/NaN|undefined|Infinity|null/.test(r), r); return r; };
  return { C, S, at, stages, legends, share: () => share };
}

test('frozen fields and planned prerequisites', () => {
  const plan = Object.fromEntries((syllabus.chapters.find((c) => c.n === 8)).items.map((x) => [x.num, x]));
  for (const x of chapter.items) { const p = plan[x.num]; assert.equal(x.kind, p.kind); assert.equal(x.name, p.name); for (const d of p.deps) assert.ok(x.deps.includes(d)); }
});

test('8.5 crank and shed follow Taylor', () => {
  near(M.reedAt(90), 3.3811, 1e-4); near(M.reedAt(180) - M.reedAt(90), 2.6189, 1e-4); near(M.reedAt(180), 6, 1e-12); near(M.reedAt(0), 0, 1e-12);
  // healds level at top centre; one-third dwell: open from 30° to 150°, so almost open when the reed is at the front
  near(M.shedAt(270, 1 / 3), 0, 1e-12); for (const a of [30, 90, 150]) near(M.shedAt(a, 1 / 3), 1, 1e-9); assert.ok(M.shedAt(0, 1 / 3) > 0.8); assert.ok(M.shedAt(151, 1 / 3) < 1);
  // Taylor: the shuttle should just be entering when the crank is at the bottom centre
  near(M.windowOf(1 / 3).start, 90, 3); near(M.windowOf(0.33).end, 211, 0.6);
  let last = 0; for (let d = 0; d <= 0.66; d += 0.06) { const w = M.windowOf(d); assert.ok(w.end >= last); last = w.end; }
});

test('8.5 the speed limit is sharp', () => {
  for (const width of [24, 36, 72]) for (const dwell of [0, 0.33, 0.66]) {
    const w = M.windowOf(dwell), f = M.pick({ entry: w.start, rate: 50, width, dwell }).fastest;
    assert.equal(M.pick({ entry: w.start, rate: f * 0.999, width, dwell }).fault, null); assert.equal(M.pick({ entry: w.start, rate: f * 1.001, width, dwell }).fault, 'late');
    assert.equal(M.pick({ entry: w.start - 1, rate: 40, width, dwell }).fault, 'early'); assert.equal(M.pick({ entry: w.end + 1, rate: 40, width, dwell }).fault, 'shut');
  }
});

test('8.5 pieces, speeds and wages quoted in the text', () => {
  assert.equal(M.PIECE, 86400); near(M.piecesPerWeek(2, 70, 72), 7, 1e-12); near(M.impliedRate(12, 2, 72), 120, 1e-9); near(M.impliedRate(15, 2, 72), 150, 1e-9); near(M.impliedRate(18, 4, 72), 90, 1e-9);
  assert.equal(D.WOOD.length, 44); assert.equal(D.CAMBRIC.length, 40); assert.equal(D.CAMBRIC.at(-1)[0], 1834);
  for (const [a, s] of [[1806, 85], [1810, 75], [1814, 84]]) assert.equal(Math.round(100 * M.fallShare(D.WOOD, 2, a, 1818)), s);
});

test('8.6 the card rule, the old rule, and lesson 1.9', () => {
  const card = [1, 0, 1, 1, 0, 0, 1]; assert.deepEqual(M.liftOf(card, 'jacquard').map(Number), card); assert.deepEqual(M.liftOf(card, 'falcon').map((x) => 1 - x), card);
  const C = M.weave(M.DESIGNS.twill, 'jacquard', 'repeat', 24, 24); // rule printed in lesson 1.9: (k − r + 8) % 4 < 2
  for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) assert.equal(C[i][j], ((j % 4) - (i % 4) + 8) % 4 < 2);
  assert.deepEqual(Array.from({ length: 24 }, (_, j) => M.hookOf(j, 'mirror')), [...Array(12).keys(), ...[...Array(12).keys()].reverse()]);
});

test('8.6 cloth test agrees with a search over all ways to split the threads', () => {
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const brute = (g) => { const P = g.length, W = g[0].length; for (let s = 1; s < 2 ** (P + W) - 1; s++) { let top = true; for (let i = 0; i < P && top; i++) for (let j = 0; j < W; j++) { const a = (s >> i) & 1, b = (s >> (P + j)) & 1; if (a !== b && (g[i][j] === 1) !== (b === 1)) { top = false; break; } } if (top) return false; } return true; };
  let good = 0; for (let k = 0; k < 150; k++) { const g = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => (rnd() < 0.5 ? 1 : 0))), b = brute(g); good += b; assert.equal(M.holds(g, 'jacquard'), b); assert.equal(M.holds(g, 'falcon'), b); }
  assert.ok(good > 10 && good < 140);
  assert.equal(M.holds(M.DESIGNS.bare, 'jacquard'), false); assert.equal(M.holds(M.DESIGNS.bound, 'jacquard'), true); assert.equal(M.longestFloat(M.DESIGNS.bound, 'jacquard', 'repeat'), 3);
});

test('8.6 the engine follows n, the fixed chain does not', () => {
  for (let x = 2; x <= 5; x++) for (let n = 1; n <= 8; n++) { const a = M.engine(x, n, { decide: true }); assert.equal(a.at(-1).product, x ** n); assert.equal(a.length - 1, 3 * n); for (let p = 1; p <= 8; p++) assert.equal(M.engine(x, n, { decide: false, pairs: p }).at(-1).product, x ** p); }
});

test('8.7 nip geometry and grate', () => {
  near(M.nipAngle(1, 0.2), 33.6, 0.05); near(M.nipAngle(6, 0.2), 14.6, 0.05);
  for (const d of [0.5, 1, 6]) for (const mu of [0.1, 0.3, 0.8]) { const w = M.widestBitten(d, mu); near(Math.tan((M.nipAngle(d, w) * Math.PI) / 180), mu, 1e-9); }
  near(M.shareBelow(0.2, 0.2), 0.5, 1e-6); near(M.shareBelow(0.23, 0.2), 0.8413, 1e-3); assert.ok(M.shareBelow(M.widestBitten(6, 0.3), 0.2) > 0.5); assert.ok(M.shareBelow(0.125, 0.2) < 0.01);
});

test('8.7 census table adds up and gives the printed growth', () => {
  const total = D.ENSLAVED.map((r) => r[1]); for (const r of D.ENSLAVED) assert.equal(r[1], r[2] + r[3]);
  assert.deepEqual(total.slice(1).map((x, i) => M.growth(total[i], x).toFixed(1)), ['28.1', '33.3', '29.1', '30.6', '23.8', '28.8', '23.4']);
  near(M.growth(D.ENSLAVED[4][2], D.ENSLAVED[5][2]), 2.0, 0.05); near(M.shortfall(1577105, 1609105, 2009043, 2487355), 343500, 60);
  assert.equal(D.COTTON.length, 71); const cot = Object.fromEntries(D.COTTON); assert.equal(cot[1800], 73); assert.equal(cot[1860], 3841); assert.equal(cot[1859], 4508);
});

test('8.7 the gap counts southern states only and shows newly annexed land', () => {
  // Table 60, rows of the southern states of 1790, New England and the middle states, and land first enumerated at each census
  const south = [648651, 847281, 1090852, 1319208, 1571033, 1605735, 1840044, 1973986], ne = [3763, 1339, 418, 145, 48, 23, 0, 0], mid = [45210, 41184, 30840, 22365, 6024, 3347, 2526, 1816];
  D.ENSLAVED.forEach((r, i) => { assert.equal(r[2] - r[4], south[i]); assert.equal(r[4], ne[i] + mid[i]); assert.ok(r[5] <= r[3]); });
  const gap = (i, k) => Math.round(M.southGap(D.ENSLAVED[i], D.ENSLAVED[i + 1], k) / 100) * 100;
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((i) => gap(i)), [3800, 64100, 105800, 172500, 342600, 229700, 297200]); assert.deepEqual([1, 3, 5].map((i) => gap(i, true)), [26600, 159000, 192100]); assert.equal(gap(0, true), 0);
  // people freed in the North change nothing: remove 10,000 more there and the gap stays
  const [a, b] = [D.ENSLAVED[3], D.ENSLAVED[4]], fewer = [b[0], b[1] - 5000, b[2] - 5000, b[3], b[4] - 5000, b[5]]; near(M.southGap(a, fewer), M.southGap(a, b), 1e-6);
  const A = mount(item('8.7').viz), c = A.C; c.show.set('census'); assert.match(A.at(), /held 3,798 people/); assert.doesNotMatch(A.at(), /kept pace/);
  c['ten years from'].set(1); assert.match(A.at(), /\*\*64,100\*\*.*37,671.*Louisiana.*26,600.*Africa/s); c['ten years from'].set(2); assert.doesNotMatch(A.at(), /new to the census/); c['ten years from'].set(3); assert.match(A.at(), /Florida.*159,000/s); c['ten years from'].set(5); assert.match(A.at(), /58,187.*Texas/s);
});

test('8.7 teeth and lint turn together, hooks forward', () => {
  const at = (t) => { const seen = []; const v = mount((w) => { const s = w.stage; w.stage = (o) => { const p = s(o); if (!o.title.startsWith('Toothed')) return p; return new Proxy(p, { get: (q, k) => (k === 'line' || k === 'path') ? (...a) => { seen.push([k, ...a]); return q; } : q[k] }); }; return item('8.7').viz(w); }); v.at(t); return seen; };
  const ang = (x, y) => Math.atan2(y - 3.9, x - 6.9), turn = (p, q) => ((q - p + 3 * Math.PI) % (2 * Math.PI)) - Math.PI, first = (S) => { const l = S.filter((r) => r[0] === 'line' && r[5]?.width === 2 && r[5].color === 'teal')[4]; return l.slice(1, 5); };
  const lint = (S) => S.filter((r) => r[0] === 'path' && r[2].width === 2.5).map((r) => ang(...r[1][1])), A = at(1), B = at(1.05), [a0, a1, a2, a3] = first(A), [b0, b1] = first(B);
  const tooth = turn(ang(a0, a1), ang(b0, b1)); near(tooth, -0.05 * Math.PI / 4, 1e-9, 'clockwise'); assert.ok(turn(ang(a0, a1), ang(a2, a3)) < 0, 'tip leads');
  const L = lint(A), K = lint(B); assert.ok(L.length >= 4); for (const q of L) assert.ok(K.some((z) => Math.abs(turn(q, z) - tooth) < 1e-9) || Math.abs(Math.sin(q)) < 0.2);
});

test('views run at every end of every control, in every mode', () => {
  for (const x of chapter.items) {
    const names = mount(x.viz).C.show.opts.map((o) => o.value);
    for (const m of names) for (const t of [0, 1.5, 3.3, 7.9]) for (const end of ['value', 'min', 'max']) {
      const A = mount(x.viz); A.C.show.set(m); A.at(t);
      for (const c of Object.values(A.C)) if (c.opts) { for (const o of c.opts) if (c !== A.C.show) { c.set(o.value); A.at(t); } } else c.set(c[end]);
      A.at(t); for (const c of Object.values(A.C)) if (!c.opts) for (const z of [c.min, c.max]) { const old = c.value; c.set(z); A.at(t); c.set(old); }
    }
  }
});

test('8.5 readouts at awkward settings', () => {
  const A = mount(item('8.5').viz), c = A.C; assert.match(A.at(), /pick is clear/);
  c['shuttle enters at crank angle'].set(80); assert.match(A.at(), /Too early/); c['shuttle enters at crank angle'].set(230); assert.match(A.at(), /Far too late/);
  c['shuttle enters at crank angle'].set(100); c['loom speed (picks per minute)'].set(240); assert.match(A.at(), /Caught/);
  c.show.set('wages'); assert.match(A.at(), /85%/); c['look at the year'].set(1806); assert.match(A.at(), /Move the second year/); c['start from the wage of'].set(1815); assert.match(A.at(), /before the first/);
  c['start from the wage of'].set(1808); c['look at the year'].set(1814); assert.match(A.at(), /higher/); c['look at the year'].set(1849); assert.match(A.at(), /100%/); c['look at the year'].set(1831); assert.match(A.at(), /below its level of 1849/);
  c.show.set('output'); assert.match(A.at(), /7 pieces a week/); c['factory hours in a week'].set(84); assert.match(A.at(), /103–129 in 1826/); assert.match(A.at(), /a minute, 2 pieces take about 44 hours; here the factory loom runs 84/); near((2 * M.PIECE) / (60 * D.HAND_SPEED), 44.3, 0.05);
});

test('8.6 punching, sharing and reloading cards', () => {
  const A = mount(item('8.6').viz); A.at(); const before = A.share().get(); A.S['Punch or fill this hole'](); const after = A.share().get(); assert.notDeepEqual(before.rows, after.rows); assert.match(A.at(), /your own/);
  const B = mount(item('8.6').viz); assert.ok(A.share().validate(after)); B.share().set(after); assert.equal(A.at(), B.at()); assert.equal(A.share().validate({ rows: ['1'], edited: true }), false);
});
