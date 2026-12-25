// FILM 1.5–1.7: models against the numbers of the fact file, and the three views without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/film/ch01b.model.shared.js';
import chapter from '../content/film/ch01-b.js';

const near = (a, b, tol, what = '') => assert.ok(Math.abs(a - b) <= tol, `${what} ${a} ≠ ${b} (±${tol})`);
const item = (n) => chapter.items.find((i) => i.num === n);

test('1.5 limits: the checker’s numbers', () => {
  near(M.CFF.small(Math.log10(M.trolands(48, 6))), 63.8, 0.05); near(M.CFF.small(Math.log10(M.trolands(48, 4))), 57.2, 0.05);
  for (const [cd, hz] of [[8, 48], [29.8, 60], [161, 72]]) near(M.CFF.small(Math.log10(M.trolands(cd, 6))), hz, 0.05);
  for (const [cd, hz] of [[18, 48], [67, 60], [363, 72]]) near(M.CFF.small(Math.log10(M.trolands(cd, 4))), hz, 0.1);
  for (const [cd, hz] of [[3, 48], [5, 60], [12, 72]]) near(M.CFF.large(Math.log10(M.trolands(cd, 6))), hz, 2.5);
  let last = 0; for (let cd = 10; cd <= 500; cd += 5) { const s = M.sideLimit(cd); assert.ok(s.lo < s.hi && s.lo > last); last = s.lo; assert.equal(s.extrapolated, M.trolands(cd, 4) < 1000); } assert.ok(M.sideLimit(79).extrapolated && !M.sideLimit(80).extrapolated);
  assert.deepEqual(M.smoothRate(5), [60, 98]); assert.deepEqual(M.smoothRate(10), [90, 163]);
});
test('1.5 shutter: blades change flashes, not places', () => {
  for (const f of [8, 24, 97, 200]) { const places = (b) => [...new Set(M.flashes(f, b).map((q) => q[2]))]; for (const b of [1, 2, 3]) { assert.equal(M.flashes(f, b, 1000).length, f * b); assert.deepEqual(places(b), places(1)); near(M.flashes(f, b, 1000).reduce((s, q) => s + q[1] - q[0], 0), 500, 1e-6); for (const [t0, t1, k] of M.flashes(f, b)) { const z = M.projected(f, b, (t0 + t1) / 2 - 1e-6); assert.ok(z.on && z.picture === k); } } }
  near(M.lingering(24, 1000).length / 10, 2.4, 1e-9); near(10 / 24, 0.42, 0.004);
  for (const f of [8, 24, 60]) for (const L of [10, 40, 100, 200]) { assert.deepEqual(M.pile(f, L, 'full', false), M.pile(f, L, 'full', true)); assert.deepEqual(M.pile(f, L, 'fade', false), M.pile(f, L, 'fade', true).reverse()); assert.equal(M.lingering(f, L).length, Math.max(1, Math.ceil((L * f) / 1000 - 1e-9))); }
});
test('1.6 audience: action followers ignore the cut, cut followers ignore the action', () => {
  for (const s of ['small', 'large']) for (let c = 1; c <= 38; c += 0.5) { assert.deepEqual(M.audience('action', s, c), M.audience('action', s, null)); if (M.CHANGES.every((k) => Math.abs(k.t - c) > 0.1)) assert.ok(M.shareNear(M.audience('cut', s, c), c) >= 0.5); }
  assert.equal(Math.round(24 * M.shareNear(M.audience('action', 'small', 22), 22)), 16); for (const m of M.audience('both', 'small', 20)) m.forEach((t, i) => assert.ok(!i || t - m[i - 1] >= 0.6));
  assert.ok(M.CHANGES.every((c, i) => c.dims.length <= 3 && (!i || c.t > M.CHANGES[i - 1].t)));
});
test('1.6 nesting against a direct count; confounding against brute force', () => {
  const s = [3, 4.5, 20], l = [4, 21.5, 39], q = M.nesting(s, l); assert.equal(q.found, 1); let c = 0; const n = 40000; for (let i = 0; i < n; i++) if (s.some((m) => Math.abs(m - ((i + 0.5) * 40) / n) <= 1)) c++; near(q.chance, (3 * c) / n, 0.001);
  assert.equal(M.sum(M.BINS), 398); for (const size of ['small', 'large']) { for (const own of [0.5, 0.87, 2]) { const z = M.confound(0, own, size); near(M.sum(z.rows.map((r) => r.cut)), 0.4 * 398, 1e-6); assert.ok((z.raw - 1) * (own - 1) > 0); for (const r of M.confound(1.3, own, size).rows) near(r.pCut / (1 - r.pCut) / (r.pNone / (1 - r.pNone)), own, 1e-9); } }
  near(M.confound(0.4, 0.87, 'small').raw, 1.42, 0.03); near(M.confound(0.4, 0.7, 'large').raw, 1.18, 0.06); near(25.5 / 13.8, 1.85, 0.005);
});
test('1.7 kappa: worked tables of the fact file, limits, undefined case', () => {
  for (const [t, k] of [[[[45, 5], [5, 45]], 0.8], [[[85, 5], [5, 5]], 0.444], [[[90, 5], [5, 0]], -0.053], [M.VAGUE, 0.546], [M.revise(M.VAGUE, 'drop'), 0.623], [M.revise(M.VAGUE, 'common'), 0.39]]) near(M.agreement(t).kappa, k, 6e-4);
  assert.deepEqual(M.revise(M.VAGUE, 'common'), [[86, 4], [6, 4]]); assert.equal(M.agreement([[7, 0], [0, 0]]).kappa, null); assert.equal(M.agreement([[7, 3], [0, 0]]).kappa, 0); assert.equal(M.agreement([[3, 0], [0, 9]]).kappa, 1);
  assert.equal(M.DISPUTED, 26); assert.equal(M.agreement(M.settled(26)).kappa, 1); for (let k = 0; k <= 26; k++) { assert.equal(M.agreement(M.settled(k)).d, 74 + k); assert.deepEqual(M.agreement(M.settled(k)).rows, [50, 40, 10]); if (k) assert.ok(M.agreement(M.settled(k)).kappa > M.agreement(M.settled(k - 1)).kappa); } near(M.agreement(M.settled(5)).kappa, 0.634, 1e-3); assert.deepEqual(M.agreement(M.VAGUE).each[2], { both: 4, any: 14 });
});
test('1.7 bootstrap: table of intervals recomputed; whole gestures near the checker’s 0.40–0.69; width falls as 1/√m', () => {
  const I = M.BIN_INTERVALS; I.forEach(([a, b], i) => { const [x, y] = M.interval(M.resample(M.VAGUE, 100 * (i + 1), 2000, 11)); near(a, x, 6e-5); near(b, y, 6e-5); near(((b - a) / (I[0][1] - I[0][0])) * Math.sqrt(i + 1), 1, 0.08); }); near(I[0][0], 0.4, 0.015); near(I[0][1], 0.69, 0.015);
});
test('1.7 coders: a sharper book gives more agreement in this invented clip; slips as stated', () => {
  const k = ['vague', 'one', 'sharp'].map((b) => M.agreement(M.tableOf(M.codes('A', b), M.codes('B', b))).kappa); assert.ok(k[0] < k[1] && k[1] < k[2]); const rule = M.GESTURES.map((g) => (g.bend >= 90 ? 2 : g.strokes >= 2 ? 1 : 0)), slips = (w) => M.codes(w, 'sharp').filter((c, i) => c !== rule[i]).length; assert.equal(slips('A'), 1); assert.equal(slips('B'), 2);
});

/* ── the views without a browser ── */
function mount(viz) {
  const ctl = {}, buttons = {}, stages = [], share = {}; let legend, draw, read;
  const stage = (o) => { const s = { o, W: 285, H: o.height, el: { style: {} }, view: { x: o.x, y: o.y }, dots: [], X: (x) => ((x - s.view.x[0]) / (s.view.x[1] - s.view.x[0])) * 285, Y: (y) => (1 - (y - s.view.y[0]) / (s.view.y[1] - s.view.y[0])) * o.height, clip: (f) => f(), setView: (x, y) => { s.view = { x, y }; }, dot: (x, y) => { assert.ok(Number.isFinite(x + y), o.title); s.dots.push([x, y]); } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? (...a) => { a.flat(3).forEach((q) => assert.ok(typeof q !== 'number' || Number.isFinite(q), `${o.title} ${k}`)); } : undefined), set: (t, k, x) => { t[k] = x; return true; } }); };
  const c = (l, value, lo, hi, o = {}) => { const e = { value, el: { hidden: false }, lo, hi, set(x) { e.value = typeof x === 'string' ? x : Math.min(hi ?? x, Math.max(lo ?? x, x)); o.onChange?.(x); } }; ctl[l] = e; return e; };
  const v = { select: (l, o, x) => Object.assign(c(l, x), { opts: o.map((q) => q.value ?? q) }), slider: (l, a, b, x, o) => c(l, x, a, b, o), button: (l, f) => (buttons[l] = Object.assign(f, { el: null, hidden: false })), stage, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, shareState: (k, o) => { share[k] = o; } };
  viz(v);
  const go = (set = {}) => { for (const [k, x] of Object.entries(set)) { assert.ok(ctl[k], k); ctl[k].set(x); } stages.forEach((s) => { s.dots.length = 0; }); draw(); const t = read(); assert.ok(t && !/NaN|undefined|Infinity|null/.test(t), t); assert.ok(t.replace(/\*\*|\$[^$]*\$/g, '').length <= 330, `${t.length}: ${t}`); assert.ok(legend.length); for (const s of stages) if (s.o.axes === 'box' && s.el.style.display !== 'none') for (const [x, y] of s.dots) assert.ok(x >= s.view.x[0] - 1e-9 && x <= s.view.x[1] + 1e-9 && y >= s.view.y[0] - 1e-9 && y <= s.view.y[1] + 1e-9, `${s.o.title}: ${x}, ${y}`); return t; };
  return { go, ctl, buttons, share, legend: () => legend };
}
test('1.5 view: ends, and the caption in order', () => {
  const { go, buttons } = mount(item('1.5').viz), F = 'new pictures a second', B = 'flashes for each picture (shutter blades)', R = 'speed of the object (degrees a second)', C = 'brightness of the screen (cd/m²)';
  const t0 = go(); console.log(t0); assert.match(t0, /\*\*48\*\* flashes a second \(B: 48\), below/); const s = (t) => t.match(/([\d.]+)° apart/)[1]; const t1 = go({ [B]: 3 }); assert.equal(s(t1), s(t0)); assert.match(t1, /\*\*72\*\*.*inside.*steady when/); assert.match(go({ [R]: 8 }), /78 and 137/); assert.match(go({ [F]: 140 }), /enough for both/); go({ [C]: 300 }); buttons['Play slowly: 2 flashes a second'](); go(); for (let i = 0; i < 100; i++) { buttons['Next flash'](); go(); }
  for (const f of [8, 60, 200]) for (const b of [1, 3]) for (const r of [1, 10]) for (const c of [10, 500]) for (const m of [0, 200]) go({ [F]: f, [B]: b, [R]: r, [C]: c, 'moment (ms)': m });
  const P = 'new pictures a second ', L = 'each picture lingers (ms)', W = 'speed of the walker (degrees a second)', T = 'the lingering picture', E = 'the eye'; const p = go({ show: 'pile' }); console.log(p); assert.match(p, /\*\*3 pictures\*\*.*0\.42° apart.*On average 2\.4.*same pile/s); assert.match(go({ [T]: 'fade' }), /differ/); assert.match(go({ [E]: 'follow' }), /street pile/); assert.match(go({ [L]: 40 }), /\*\*1 picture\*\* is there at once: each is gone/);
  for (const f of [8, 60]) for (const l of [10, 200]) for (const r of [1, 20]) for (const e of ['still', 'follow']) for (const t of ['full', 'fade']) go({ [P]: f, [L]: l, [W]: r, [E]: e, [T]: t });
});
test('1.6 view: ends, marks, rounds, and the caption in order', () => {
  const { go, buttons, share, ctl } = mount(item('1.6').viz), at = 'moment of the scene (s)', c = 'place of the cut (s)', who = 'this invented audience follows', z = 'mark the', mark = buttons['One thing ends here']; console.log(go());
  for (const t of [2, 5, 8, 22, 24, 33]) { go({ [at]: t }); mark(); mark(); } go({ [z]: 'large' }); for (const t of [8, 22, 38]) { go({ [at]: t }); mark(); } assert.match(go(), /\*\*6\*\* small.*\*\*3\*\* large.*\*\*2 of 3\*\*/s); buttons['Remove the mark nearest to this moment'](); assert.match(go(), /\*\*2\*\* large/);
  go({ [z]: 'small', show: 'move' }); assert.match(go(), /\*\*1 of 24\*\*.*1 without.*adds nothing/); assert.match(go({ [c]: 22 }), /\*\*16 of 24\*\*.*16 without/); go({ [who]: 'cut' }); assert.match(go({ [c]: 18 }), /\*\*16 of 24\*\*.*1 without.*makes a difference of 15 more/); go({ [at]: 18.5 }); mark(); assert.match(go(), /you marked near/); buttons['Keep my round as one dot'](); go(); assert.deepEqual(share['my rounds'].get(), [[18, 1]]); for (let i = 0; i < 100; i++) { go({ [at]: i / 3 }); mark(); buttons['Keep my round as one dot'](); } assert.equal(share['my rounds'].get().length, 40); assert.ok(share['my rounds'].validate(share['my rounds'].get()));
  for (const k of ['action', 'cut', 'both']) for (const s of ['small', 'large']) for (let x = 1; x <= 38; x += 0.5) go({ [who]: k, [z]: s, [c]: x }); for (let t = 0; t <= 40; t += 0.4) go({ [at]: t });
  const g = 'how much cuts prefer moments of change', o = 'a cut’s own effect: times the odds of a mark'; go({ show: 'real', [z]: 'small' }); const r = go(); console.log(r); assert.match(r, /wrong way/); assert.doesNotMatch(go({ [g]: 0 }), /wrong way/); assert.match(go(), /fewer/); go({ [z]: 'large' }); buttons['the study’s own effect for these units'](); assert.equal(ctl[o].value, 0.7); assert.match(go({ [g]: 0.4 }), /wrong way/);
  for (const s of ['small', 'large']) for (const p of [0, 2]) for (const e of [0.5, 1, 2]) go({ [z]: s, [g]: p, [o]: e });
});
test('1.7 view: ends, coding, and the caption in order', () => {
  const { go, buttons, share, ctl } = mount(item('1.7').viz), D = 'disputed gestures settled by a clearer rule', H = 'then change the list of categories', kap = (t) => +t.match(/kappa\$ (?:= )?(?:[\d.]+ → )?\*\*([\d.]+)\*\*/)[1];
  const a = go(); console.log(a); assert.ok(kap(go({ codebook: 'one' })) > kap(a)); for (let i = 1; i <= 24; i++) go({ gesture: i, codebook: 'sharp' }); go({ gesture: 1, 'compare coder B with': 'me' }); assert.match(go(), /Read the codebook/); buttons['It is: point'](); assert.match(go(), /not defined/); for (let i = 0; i < 60; i++) { buttons[`It is: ${['point', 'beat', 'shape'][i % 3]}`](); go(); } assert.ok(share['my codes, sharp'].validate(share['my codes, sharp'].get())); assert.ok(!share['my codes, sharp'].get().includes(-1)); buttons['Clear my codes for this book'](); go(); assert.equal(ctl.gesture.value, 1);
  console.log(go({ show: 'why' })); near(kap(go({ [D]: 5 })), 0.63, 1e-9); near(kap(go({ [D]: 0, [H]: 'drop' })), 0.62, 1e-9); assert.match(go(), /14 gestures are gone.*4 of 14/s); near(kap(go({ [H]: 'common' })), 0.39, 1e-9); for (const h of ['keep', 'drop', 'common', 'rare']) for (let k = 0; k <= 26; k++) go({ [H]: h, [D]: k });
  console.log(go({ show: 'unit' })); for (let m = 1; m <= 10; m++) { const t = go({ 'time bins cut from each gesture': m }), n = t.match(/from (\d\.\d+) to (\d\.\d+); drawing whole gestures gives (\d\.\d+) to (\d\.\d+)/).slice(1).map(Number); if (m === 1) assert.ok(n[0] === n[2] && n[1] === n[3]); else assert.ok(n[0] > n[2] && n[1] < n[3]); }
});

test('1.5: the point is never on the edge of its plot, and the five and the two observers are kept apart', () => {
  const stages = [], c = (value) => ({ value, el: { hidden: false }, set() {} }), v = { select: (l, o, x) => c(x), slider: (l, a, b, x) => c(x), button: () => ({}), stage: (o) => { stages.push(o); return { el: { style: {} } }; }, shareState() {}, render() {}, readout() {} };
  item('1.5').viz(v); const p = stages.find((o) => /Two limits/.test(o.title)); assert.ok(p.x[0] <= 6 && p.y[0] <= 6 && p.x[1] > 200 && p.y[1] > 600); assert.match(item('1.5').idea, /5\.7° wide.*10° wide, tested with only two/s); assert.ok(!/raised the odds/.test(item('1.6').idea));
});
