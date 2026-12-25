import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/sport/ch01b.model.shared.js';
import part from '../content/sport/ch01-b.js';
import syllabus from '../content/sport/syllabus.js';

const item = (n) => part.items.find((i) => i.num === n), words = (n) => { const { viz, ...rest } = item(n); return JSON.stringify(rest); };
const near = (a, b, e = 5e-4) => assert.ok(Math.abs(a - b) < e, `${a} against ${b}`);
/** Majority of n games by a slow table of all scores. */
const slow = (p, n) => { let row = [1]; for (let i = 0; i < n; i++) { const next = Array(row.length + 1).fill(0); row.forEach((x, k) => { next[k] += x * (1 - p); next[k + 1] += x * p; }); row = next; } return row.reduce((a, x, k) => a + (2 * k > n ? x : 0), 0); };

test('numbers, kinds, names and links follow the plan', () => {
  const plan = JSON.stringify(syllabus); assert.ok(plan.includes('What makes it a game?')); assert.deepEqual(Object.keys(part).sort(), ['chapter', 'collection', 'items']);
  const all = syllabus.chapters[0].items; for (const i of part.items) { const p = all.find((x) => x.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); assert.ok(p.deps.every((d) => i.deps.includes(d))); }
});
test('1.5: match chances agree with a slow table and with the fact file', () => {
  for (const p of [0.5025, 0.55, 0.625, 0.75, 0.95]) for (const n of [1, 3, 7, 43, 101, 201]) near(M.matchChance(p, n), slow(p, n), 1e-9);
  [[0, 0.9294], [0.25, 0.8572], [0.5, 0.757], [0.75, 0.6346], [1, 0.5]].forEach(([e, x]) => near(M.matchChance(M.perGame(0.75, e), 7), x, 6e-5)); near(M.matchChance(M.perGame(0.75, 0.75), 101), 0.8969, 6e-5);
  for (const p of [0.51, 0.5625, 0.625, 0.75, 0.96]) { const n = M.lengthFor(p); assert.ok(M.matchChance(p, n) >= 0.95 && (n === 1 || M.matchChance(p, n - 2) < 0.95)); }
  assert.equal(M.lengthFor(0.625), 43); assert.equal(M.lengthFor(0.5), null); for (const s of ['62.5%', '75.7%', 'matches of 43']) assert.ok(words('1.5').includes(s));
});
test('1.5: six pairs, two of each sort, one partner of each sort for every kind', () => {
  assert.equal(new Set(M.PAIRS.map((p) => [p.a, p.b].sort().join())).size, 6); for (const s of 'fcx') assert.equal(M.PAIRS.filter((p) => p.sort === s).length, 2);
  assert.equal(M.onePartnerEach(M.PAIRS.map((p) => p.sort)), true); assert.equal(M.onePartnerEach(['f', 'f', 'f', 'c', 'x', 'x']), false); assert.equal(M.onePartnerEach([null, 'f', 'c', 'c', 'x', 'x']), null);
});
test('1.6: reach agrees with a brute-force count and the text quotes it', () => {
  const A = M.CASES.map((c) => c.p41), B = M.CASES.map((c) => c.p56), me = M.maskOf(M.CASES.map((c) => c.play)), one = (T, keep, k) => M.maskOf(T.map((r) => r.reduce((a, x, j) => a + ((keep >> j) & 1 ? x : 0), 0) >= k)), bits = (n) => [...n.toString(2)].filter((x) => x === '1').length;
  const S = new Set(), S2 = new Set(); for (const T of [A, B]) for (let keep = 1; keep < 64; keep++) for (let k = 1; k <= bits(keep); k++) { S.add(one(T, keep, k)); if (T === A) S2.add(one(T, keep, k)); }
  assert.equal(M.reach([A, B], { drop: true }).hits, S.size); assert.equal(M.reach([A], { drop: true }).hits, S2.size); assert.equal(M.reach([A], { need: 4 }).hits, 1); assert.equal(M.reach([A], {}).hits, new Set([1, 2, 3, 4, 5, 6].map((k) => one(A, 63, k))).size);
  // one changed tick: try all of them
  const F = new Set(); for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const T = A.map((r) => [...r]); T[i][j] ^= 1; F.add(one(T, 63, 4)); } F.add(one(A, 63, 4)); assert.equal(M.reach([A], { need: 4, flips: 1 }).hits, F.size);
  const all = M.reach([A, B], { drop: true, flips: 3 }); assert.equal(all.hits, 433); assert.ok(words('1.6').includes('433 of 512')); assert.ok(all.rule[me]);
  // every rule reported really gives its list, after the changes it names
  M.reach([A, B], { drop: true }).rule.forEach((r, m) => { if (r) assert.equal(one([A, B][r.sheet], r.keep, r.need), m); });
  const c = (n, d) => M.count(M.CASES.find((x) => x.name === n)[d]); assert.equal(c('lawsuit', 'p41'), 4); assert.equal(c('young dogs romping', 'p41'), 4); assert.equal(c('surgical operation', 'p41'), 3);
  for (const x of M.CASES) { assert.equal(x.h41.length, 6); assert.equal(x.h56.length, 6); }
});
test('1.7: the key gives the printed families, and fails where the text says so', () => {
  const FOUR = { invasion: 'invade', 'net/wall': 'net', striking: 'strike', target: 'target', competing: 'none' }; for (const g of M.GAMES.filter((g) => g.pub && g.pub !== 'moving target')) assert.equal(M.trayOf(g).tray, FOUR[g.pub], g.name);
  const by = (id, ...o) => M.trayOf(M.GAMES.find((g) => g.id === id), ...o).tray; assert.equal(M.GAMES.length, 24); assert.equal(M.GAMES.filter((g) => g.pub).length, 12);
  assert.equal(by('dodgeball'), 'net'); assert.equal(by('dodgeball', { body: true }), 'moving'); assert.equal(by('kabaddi'), 'none'); assert.equal(by('kabaddi', { obj: false }), 'invade'); assert.equal(by('sepak'), by('volleyball'));
  for (const id of ['curling', 'bocce']) { assert.equal(by(id), 'target'); assert.equal(by(id, {}, true), 'net'); } for (const id of ['golf', 'archery']) assert.equal(by(id, {}, true), 'target'); assert.equal(by('squash', { half: true }), 'wall'); assert.equal(by('volleyball', { half: true }), 'divided'); assert.equal(by('swimming', { kind: true }), 'race');
  const z = M.pairCheck((g) => M.trayOf(g, { body: true }).tray); assert.deepEqual([z.together + z.apart, z.split, z.mixed], [66, 0, 0]);
  const tool = (id) => M.GAMES.find((g) => g.id === id).tool; assert.equal(tool('sepak'), tool('football'));
});
test('1.8: judges, facts and the own goal', () => {
  for (const d of M.DISPUTES) { const z = M.listens(d); for (const f of z.all) for (const t of M.verdicts(d, f)) assert.ok(['yes', 'no', 'open'].includes(t.r) && t.why.length < 100, t.why); assert.equal(z.out[0][3][0] + z.out[1][3][0], 0); assert.equal(z.out[2][1][0], 0, 'a rule text never moves the point'); assert.equal(z.out[0][2][0] > 0, d.id === 'serve'); }
  const at = (id, s, r = 0, c = 0, w = 0) => M.verdicts(M.DISPUTES.find((d) => d.id === id), { s, r, c, w }).map((t) => t.r); assert.deepEqual(at('hurt', 0), ['yes', 'no', 'open']); assert.deepEqual(at('hurt', 1), ['no', 'no', 'no']); assert.deepEqual(at('mack', 1), ['yes', 'open', 'no']); assert.equal(at('runout', 1)[0], 'yes'); assert.equal(at('runout', 1, 1)[0], 'no'); assert.equal(at('runout', 2)[0], 'no'); assert.equal(at('serve', 0)[0], 'yes');
  // simulation of the two plans
  let s = 5; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, end = (d, t) => { for (const c of [1, -1]) { let x = 0; while ((x -= Math.log(rnd()) / (1.35 / 90)) < t) d += c; } return d >= 2 || (d === 0 && rnd() < 0.5) ? 1 : 0; }; for (const t of [3, 30]) { let a = 0, b = 0; const n = 2e5; for (let i = 0; i < n; i++) { a += end(1, t); b += end(0, t); } near(a / n, M.playOn(t), 0.005); near(b / n, M.ownGoal(t), 0.005); }
  { const t = 30; let a = 0, b = 0; const n = 2e5, fin = (d) => { for (const c of [1, -1]) { let x = 0; while ((x -= Math.log(rnd()) / (1.35 / 90)) < t) d += c; } return d >= 2 || (d === 0 && rnd() >= 0.4 && rnd() < 0.5) ? 1 : 0; }; for (let i = 0; i < n; i++) { a += fin(1); b += fin(0); } near(a / n, M.playOn(t, { tie: 0.4 }), 0.005); near(b / n, M.ownGoal(t, { tie: 0.4 }), 0.005); } near(M.evenAt({ tie: 0.2 }), 19.8824); near(M.evenAt({ tie: 0.8 }), 6.0858);
  assert.equal(M.playOn(0), 0); assert.equal(M.ownGoal(0), 0.5); assert.equal(M.evenAt({ double: false }), null); const e = M.evenAt({ tie: 0.2 }); near(M.playOn(e, { tie: 0.2 }), M.ownGoal(e, { tie: 0.2 }), 1e-9);
});

/** A page without a browser: every drawn number is checked, all controls are swept, and the text is read. */
function page(viz, W) {
  const ctl = [], shared = {}; let draw, read, legend; const put = (label, c) => { c.label = label; ctl.push(c); return c; };
  const stage = (o) => { const s = { o, base: undefined, rt: { stagesEl: { clientWidth: W } }, el: { style: {} }, canvas: { style: {}, addEventListener() {} }, ctx: { save() {}, restore() {}, measureText: (t) => ({ width: String(t).length * 7.1 }) }, width: W, height: (o.height ?? 340) * (W < 560 ? 0.72 : 1), bounds: { x: o.x, y: o.y }, X: (x) => x * W, Y: (y) => (1 - y) * s.height, resize() { s.height = o.height * (W < 560 ? 0.72 : 1); }, end() {}, begin() {}, invX: (X) => X / W, invY: (Y) => 1 - Y / s.height, setView(x, y) { assert.ok(x[1] > x[0] && y[1] > y[0]); s.bounds = { x, y }; }, onClick(f) { s.click = f; }, fn(f) { for (let i = 0; i <= 20; i++) assert.ok(Number.isFinite(f(s.bounds.x[0] + (i / 20) * (s.bounds.x[1] - s.bounds.x[0])))); } };
    return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const z of a.flat(3)) if (typeof z === 'number') assert.ok(Number.isFinite(z), `${String(k)} in ${o.title}`); else if (typeof z === 'string') assert.ok(!/NaN|undefined|Infinity/.test(z), z); if (k === 'textPx' && o.axes === false && t.el.style.display !== 'none') { const st = a[3] ?? {}, w = String(a[0]).length * (st.size ?? 13) * 0.5, x0 = st.align === 'right' ? a[1] - w : st.align === 'center' ? a[1] - w / 2 : a[1]; assert.ok(x0 > -8 && x0 + w < W + 8 && a[2] > 0 && a[2] < s.height - 3, `“${a[0]}” leaves ${o.title} at ${W} (${a[1]}, ${a[2]}; height ${s.height})`); } }) }); };
  viz({ stage, rng: (s) => () => (s = (s * 48271) % 2147483647) / 2147483647, shareState: (k, a) => { shared[k] = a; }, slider: (l, min, max, value, o = {}) => put(l, { kind: 'slider', value, min, max, o, el: {}, set(x) { this.value = x; } }), select: (l, options, value) => put(l, { kind: 'select', value, options, el: {}, set(x) { this.value = x; } }), toggle: (l, value, o = {}) => put(l, { kind: 'toggle', value, o, el: {}, set(x) { this.value = x; } }), button: (l, press) => put(l, { kind: 'button', press }), legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {} });
  return { ctl, shared, look() { draw(); const t = read(); assert.ok(t && !/NaN|undefined|null|Infinity|\[object/.test(t), t); assert.ok(t.replace(/\*\*/g, '').length <= 330, `${t.length}: ${t}`); assert.ok(legend.length && legend.every((r) => r[0] && r[1])); return t; } };
}
test('every control at its ends, in every mode, on two widths; shared states come back', () => {
  for (const n of ['1.5', '1.6', '1.7', '1.8']) for (const W of [288, 560]) { const p = page(item(n).viz, W), mode = p.ctl[0]; p.look();
    for (const m of mode.options) { mode.set(m.value); p.look(); const live = p.ctl.slice(1).filter((c) => (c.kind === 'button' ? c : c.el).hidden !== true); assert.ok(live.length);
      for (const c of live) { if (c.kind === 'slider') { const old = c.value; for (let k = 0; k <= 12; k++) { c.value = Math.round((c.min + ((c.max - c.min) * k) / 12) / (c.o.step ?? 1)) * (c.o.step ?? 1); p.look(); } c.value = old; } else if (c.kind === 'select') { const old = c.value; for (const o of c.options) { c.value = o.value; p.look(); } c.value = old; } else if (c.kind === 'toggle') { c.value = !c.value; c.o.onChange?.(c.value); p.look(); } else for (let k = 0; k < 4; k++) { c.press(); p.look(); } p.look(); } }
    const text = p.look(), saved = Object.fromEntries(Object.entries(p.shared).map(([k, a]) => [k, JSON.parse(JSON.stringify(a.get()))])); for (const [k, a] of Object.entries(p.shared)) { assert.ok(a.validate(saved[k]), k); assert.ok(!a.validate({}), k); a.set(saved[k]); } assert.equal(p.look(), text); }
});
test('1.7: a court counts as answered only after the reader answers', () => {
  const p = page(item('1.7').viz, 300), c = (l) => p.ctl.find((x) => x.label === l); assert.ok(p.look().includes('Answers:')); for (let k = 2; k <= 24; k++) { c('court').value = k; assert.ok(p.look().includes('not answered yet')); c('show name and our answers').value = true; assert.ok(!p.look().includes('the same tray')); c('show name and our answers').value = false; }
  c('court').value = 5; c('No to all four').press(); assert.ok(p.look().includes('no to everything')); c('court').value = 6; const t = c('an object is played'); t.o.onChange(true); assert.ok(p.look().includes('Answers: an object')); t.o.onChange(false); assert.ok(p.look().includes('no to everything')); c('court').value = 7; assert.ok(p.look().includes('not answered yet')); assert.deepEqual(p.shared.answers.get().slice(4, 7), [0, 0, -1]);
});
test('1.6: the text does not break when the reader empties or fills the sheet', () => {
  const p = page(item('1.6').viz, 300); for (const bit of ['0', '1']) { p.shared.sheet.set([bit.repeat(9), bit.repeat(54), bit.repeat(54)]); for (const m of ['tick', 'fit']) { p.ctl[0].set(m); p.look(); } }
});
