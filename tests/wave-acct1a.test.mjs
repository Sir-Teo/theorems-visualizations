import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/acct/ch01a.model.shared.js'; import * as V from '../content/acct/ch01.viz.js'; import chapter from '../content/acct/ch01.js'; import syllabus from '../content/acct/syllabus.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), item = (n) => chapter.items.find((i) => i.num === n);
const says = (n, ...texts) => { const all = JSON.stringify(item(n)); for (const t of texts) assert.ok(all.includes(t), `${n} should say ${t}`); };

test('the chapter follows the plan', () => {
  const plan = syllabus.chapters[0]; assert.equal(chapter.title, plan.title);
  for (const i of chapter.items) { const p = plan.items.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); for (const d of p.deps) assert.ok(i.deps.includes(d)); }
});
test('1.1: the closed formula for the hidden loss equals a search over all reports', () => {
  // an independent keeper: tries every loss x and every set of lies inside the owner’s belief that still adds up
  for (const p of M.PLANS) { if (!p.seen[6]) { assert.equal(p.loss, 103); continue; }
    let can = new Set([0]); M.FLOCK.slice(0, 6).forEach((l, i) => { const nextSet = new Set(); for (const c of can) for (let d = 0; d <= (p.seen[i] ? 0 : l.slack); d++) nextSet.add(c + d); can = nextSet; }); assert.equal(Math.max(...can), p.loss); }
  assert.equal(M.PLANS.length, 128); assert.deepEqual(M.PLANS.filter((p) => p.loss === 0).map((p) => p.cost), [12]);
  const least = (c) => Math.min(...M.PLANS.filter((p) => p.cost <= c).map((p) => p.loss)); assert.equal(least(6), 26); assert.equal(least(2), 52);
  for (const p of M.PLANS) for (const x of [0, 1, 20, 60]) { const { says: s, open } = M.report(x, p.seen), book = s[0] + s[1] + s[2] - s[3] - s[4] - s[5]; assert.equal(book - s[6], open); if (p.seen[6]) assert.equal(open, Math.max(0, x - p.loss)); p.seen.forEach((z, i) => { if (z && i < 6) assert.equal(s[i], M.FLOCK[i].truth); }); }
  const f = M.FLOCK; assert.equal(f[0].truth + f[1].truth + f[2].truth - f[3].truth - f[4].truth - f[5].truth, f[6].truth); assert.deepEqual(f.slice(0, 6).map((l) => l.slack), [6, 15, 6, 12, 8, 5]);
});
test('1.1: causes and the fine', () => {
  assert.deepEqual(M.lossRule(6, 3, 1, true), { owner: 6, paid: 13 }); assert.deepEqual(M.lossRule(6, 3, 1, false), { owner: 10, paid: 0 });
  for (const m of [3, 6, 10, 12]) near(M.stealGain(1 / m, m, 99), 0, 1e-12);
  assert.ok(M.stealGain(0.05, 15, 15) > 0); assert.ok(M.stealGain(0.1, 15, 15) < 0); assert.ok(M.stealGain(0.1, 15, 5) > 0); // the caption, in order
});
test('1.2: the store, the hidden number and the reeve', () => {
  for (let opening = 800; opening <= 2000; opening += 400) for (let inn = 0; inn <= 1000; inn += 20) for (const out of [0, 20, 300, 600]) for (const loss of [0, 150]) { let prev = M.store({ opening, inn, out, loss }, 0); for (let k = 1; k <= 12; k++) { const s = M.store({ opening, inn, out, loss }, k); assert.equal(s.opening + s.inn - s.out, s.book); assert.equal(s.book - s.real, k >= 8 ? loss : 0); assert.ok(s.real >= 0); assert.ok(s.inn >= prev.inn && s.out >= prev.out); prev = s; } assert.equal(prev.inn, inn); assert.equal(prev.out, out);
    for (const h of ['opening', 'inn', 'out', 'closing']) { const t = { opening, inn: prev.inn, out: prev.out, closing: prev.book }; assert.equal(M.solve(h, t), t[h]); assert.equal(Math.abs(M.solve(h, { ...t, closing: prev.real }) - t[h]), h === 'closing' ? 0 : loss); } }
  const s = M.store({ opening: 1000, inn: 400, out: 300, loss: 50 }, 12); assert.equal(s.book, 1100); assert.equal(s.real, 1050); assert.equal(M.solve('opening', { ...s, closing: s.real }), 950);
  for (const [n, q] of [[4, 20], [5, 16.7], [6, 14.3], [8, 11.1]]) near(100 * M.reeve(1, n).share, q, 0.05); assert.equal(M.reeve(200, 4).hidden, 40);
});
test('1.2: the trial has the stated waste; no allowance avoids both mistakes; no count, no gap', () => {
  const Z = M.trial(0, 50, 28), mean = M.sum(Z.honest) / M.STORES; near(mean, 28, 0.6); near(Math.sqrt(M.sum(Z.honest.map((x) => (x - mean) ** 2)) / M.STORES), 9.8, 0.4); near(M.sum(Z.thief) / M.STORES - mean, 50, 1e-9); near(Z.alarms, 0.5, 0.02);
  for (let a = 0; a <= 8; a += 0.5) { const t = M.trial(0.005, 50, a * 14); assert.ok(t.alarms + t.misses > 0, a); } const o = M.trial(0.02, 100, 42, false); assert.ok(o.honest.every((x) => x === 0)); assert.equal(o.misses, 1);
  let lo = 0, hi = 0; for (const e of [0, 0.02]) for (const t of [0, 100]) { const z = M.trial(e, t, 0); lo = Math.min(lo, ...z.honest, ...z.thief); hi = Math.max(hi, ...z.honest, ...z.thief); } assert.ok(lo > -110 && hi < 260, `${lo} ${hi}`);
  let r = 0; for (let i = 0; i < M.STORES; i++) r += M.robbed(i); near(r / M.STORES, 0.5, 0.03);
});
test('1.3: units scale, rates turn the ranking; counting systems; the circle', () => {
  const { A, B } = M.CHESTS; near(M.worth(A, 300), 25, 1e-12); near(M.worth(B, 300), 26.667, 1e-3); near(M.worth(A, 225), 31.67, 0.005); near(M.worth(B, 225), 28.89, 0.005); near(M.worth(A, 420), 19.29, 0.005); near(M.worth(B, 420), 24.76, 0.005); near(M.tie(A, B), 266.67, 0.01);
  for (const u of Object.keys(M.UNITS)) for (let r = 150; r <= 450; r += 7) near(M.worth(A, r, u) / M.worth(B, r, u), M.worth(A, r) / M.worth(B, r), 1e-12);
  for (let s = 0; s <= 40; s++) { const b = { ...B, silver: s }, t = M.tie(A, b); if (t) near(M.worth(A, t), M.worth(b, t), 1e-9); else assert.ok(M.worth(A, 150) > M.worth(b, 150) && M.worth(A, 450) > M.worth(b, 450)); }
  for (const q of [A, B]) for (let r = 151; r <= 450; r++) { assert.ok(M.worth(q, r) < M.worth(q, r - 1)); assert.ok(M.worth(q, r, 'sila') > M.worth(q, r - 1, 'sila')); } // falls in silver, rises in barley
  near(M.sum(M.RATES) / 16, 292.625, 1e-9); assert.equal(M.RATES.length, 16); assert.equal(Math.min(...M.RATES), 225); assert.equal(Math.max(...M.RATES), 420); assert.equal(M.RATES.filter((r) => M.ahead(r, A, B) > 0).length, 5);
  for (const [k, S] of Object.entries(M.SYSTEMS)) for (let i = 0; i < 400; i++) { const a = (i * 7919) % (S.top + 1), b = (i * 104729 + S.top) % (S.top + 1); assert.deepEqual(M.carry(a, b, k).out, M.split(a + b, k)); }
  assert.deepEqual(M.split(160, 'england'), [0, 13, 4]); assert.deepEqual(M.split(62175, 'yoruba'), [3, 1, 4, 15]); near(3 * M.loopFactor(1000, 900, 1), 10 / 3, 1e-12); near(M.loopFactor(1000, 900, 1) * M.loopFactor(1000, 900, 1, true), 1, 1e-12); near((193.5 * 3) / 100, 5.805, 1e-12); near(6 - 5 / 24, 5.79, 0.002);
});
test('1.4: every sum of the tablet, and the numbers in the text', () => {
  const v = M.filed([], null); assert.deepEqual(M.columnSums(v), M.COLUMNS.map((c) => c.sum)); assert.equal(M.sum(v), 6518 * 60 + 2); assert.equal(M.sum(M.DEBITS.map((d) => d[1])), 8220 * 60 + 10); assert.equal(M.DEBITS_TOTAL - M.CREDITS_TOTAL, 1702 * 60 + 8); assert.equal(M.ENTRIES.length, 49);
  assert.equal(M.sexagesimal(M.DEBITS_TOTAL), '2.17.00;10'); assert.equal(M.sexagesimal(M.CREDITS_TOTAL), '1.48.38;02'); assert.equal(M.sexagesimal(21090), '5.51;30'); near((25 / 3 + 12) * 360, 7320, 1e-9);
  assert.equal(new Set(M.ENTRIES.map((e) => e.found).filter((f) => f && !f.includes('doubtful'))).size, 12); assert.equal(M.ENTRIES[18].days, 195 * 60); assert.equal(M.ENTRIES[18].found, 'MVN 16, 1567');
  near(M.DITCH / 10, 289 + 32 / 60, 1e-9); near(M.WORK, 5978.03, 0.01); near(M.levelNorm(1, false), 0.8298, 1e-4); near(M.levelNorm(1, true), 0.8162, 1e-4); near((7764 - 540) / M.WORK, 1.208, 1e-3);
  [456, 1702, 2948, 4194, 5440, 6686].forEach((x, i) => near(M.debts(1, 1, false)[i], x, 0.6)); near(M.debts(0.9, 1, false)[5], 3026, 0.6); near(M.debts(1.1, 1, false)[5], 10346, 0.6); near(M.debts(1.1, 1, true)[5], 10076, 0.6); near(M.debts(0.9, 1, true)[5], 3296, 0.6);
  for (let k = 1; k <= 40; k++) { const s = M.slipOf(k), z = []; z[s.i] = 3; const off = M.columnSums(M.filed(z, s)).map((x, i) => x !== M.COLUMNS[i].sum); assert.equal(off.filter(Boolean).length, 1); assert.ok(off[M.ENTRIES[s.i].col]); assert.ok(s.days > 0); }
  assert.deepEqual(M.ENTRIES.map((e, i) => (e.seal ? 0 : i)).filter(Boolean), [47, 48]); says('1.4', '81.6%', '83.0%', '5,978');
});

/* The views run without a browser. */
function mount(viz, W) {
  const controls = [], reads = [], legends = [], shares = {}, stages = []; let draw; const el = () => ({ hidden: false, style: {} });
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const z of a) if (typeof z === 'number') assert.ok(Number.isFinite(z), `ctx.${String(k)} got ${z}`); }), set: (t, k, x) => ((t[k] = x), true) });
  const stage = (o) => { const S = { el: el(), W, H: o.height * (W < 560 ? Math.max(0.72, W / 560) : 1), o, ctx, rt: { stagesEl: { clientWidth: W } }, view: { x: o.x, y: o.y }, X: (x) => x, Y: (y) => y, resize() { S.H = o.height * (W < 560 ? Math.max(0.72, W / 560) : 1); }, begin() {}, end() {}, setView: (x, y) => { assert.ok(x[1] > x[0] && y[1] > y[0], `view ${y}`); S.view = { x, y }; }, onClick() {} };
    const px = new Proxy(S, { set: (t, k, x) => ((t[k] = x), true), get: (t, k) => (k in t ? t[k] : (...a) => { for (const z of a) if (typeof z === 'number') assert.ok(Number.isFinite(z), `${String(k)} got ${z}`); if (k === 'textPx') { assert.ok(a[1] >= 0 && a[1] <= t.W && a[2] >= 0 && a[2] <= t.H + 1, `text “${a[0]}” at ${a[1]}, ${a[2]} leaves ${t.W} × ${t.H}`); const w = String(a[0]).length * (a[3].size ?? 12.5) * 0.5, l = a[3].align === 'center' ? a[1] - w / 2 : a[3].align === 'right' ? a[1] - w : a[1]; assert.ok(l > -4 && l + w < t.W + 4, `text “${a[0]}” is cut at ${W}`); } if (k === 'dot' && o.gutter) assert.ok(a[0] >= t.view.x[0] && a[0] <= t.view.x[1] && a[1] >= t.view.y[0] && a[1] <= t.view.y[1], `dot off the panel ${a[0]} ${a[1]} in "${o.title}"`); return px; }) }); stages.push(px); return px; };
  const make = (type, label, value, more) => { const c = { type, label, value, el: el(), set(x) { if (this.value !== x) { this.value = x; more.onChange?.(x); } }, ...more }; controls.push(c); return c; };
  const v = { stage, color: () => '#000', invalidate() {}, select: (l, o, x, q = {}) => make('select', l, x, { ...q, options: o.map((z) => z.value) }), slider: (l, min, max, x, q = {}) => make('slider', l, x, { ...q, min, max }), toggle: (l, x, q = {}) => make('toggle', l, x, q), button: (l, press) => make('button', l, null, { press }), shareState: (k, s) => { shares[k] = s; }, legend: (l) => legends.push(l), render: (f) => { draw = f; }, readout: (f) => reads.push(f) };
  viz(v); assert.equal(reads.length, 1);
  const run = () => { draw(); const t = reads[0](), plain = t.replace(/\*\*/g, ''); assert.ok(t.length > 30 && !/NaN|undefined|Infinity|null|\de[-+]\d|(?<![.,\d/])1 (days|sheep are|sacks)\b/.test(t), t); assert.ok(t.split('\n').length <= 3 && plain.length <= 320, `${plain.length}: ${t}`); if (process.env.SHOW) console.log(`   ${t.replace(/\n/g, ' // ')}`); return t; };
  return { controls, shares, stages, run, press: (l) => controls.find((q) => q.type === 'button' && q.label.startsWith(l)).press(), set: (label, x) => { const c = controls.find((q) => q.type !== 'button' && q.label.startsWith(label)); assert.ok(c, label); c.set(x); } };
}
for (const [name, viz] of Object.entries(V)) for (const W of [288, 640]) test(`${name} at ${W} px: every control at both ends, every corner, every button, and saved states`, () => {
  const { controls, run, shares } = mount(viz, W), [mode, ...rest] = controls;
  for (const m of mode.options) { mode.value = m; run(); const live = () => rest.filter((c) => !c.el.hidden && c.type !== 'button'), ends = (c) => (c.type === 'slider' ? [c.min, c.max] : c.type === 'toggle' ? [true, false] : c.options);
    for (const c of live()) { const old = c.value; for (const x of ends(c)) { c.set(x); run(); for (const d of live()) if (d !== c) { const o2 = d.value; for (const y of ends(d)) { d.set(y); run(); } d.set(o2); } } if (c.type === 'slider') for (let i = 1; i < 12; i++) { const step = c.step ?? 1; c.set(Math.round((c.min + ((c.max - c.min) * i) / 12) / step) * step); run(); } c.set(old); }
    for (let k = 0; k < 100; k++) for (const b of rest.filter((c) => c.type === 'button' && !c.el.hidden)) { b.press(); if (k < 4) run(); }
    for (const s of Object.values(shares)) { const d = JSON.parse(JSON.stringify(s.get())); assert.ok(s.validate(d)); const before = run(); s.set(d); assert.equal(run(), before); assert.ok(!s.validate(null) && !s.validate('x')); } }
});
test('the captions, done in order in one page', () => {
  let p = mount(V.keeperViz, 640); assert.match(p.run(), /20 sheep are gone/); p.press('evidence for every'); assert.match(p.run(), /whole loss shows/); p.set('the witnesses', false); assert.match(p.run(), /all \*\*103\*\*/);
  p.set('show', 'cause'); assert.match(p.run(), /\*\*13\*\*/); p.set('the owner can', false); assert.match(p.run(), /owner bears \*\*all 10/); p.set('show', 'fine'); p.run(); p.set('chance', 5); p.set('a caught', 15); assert.match(p.run(), /Taking pays/); p.set('chance', 10); assert.match(p.run(), /does not pay/); p.set('the most he can', 5); assert.match(p.run(), /Taking pays/);
  p = mount(V.stockViz, 640); assert.match(p.run(), /\*\*1,100\*\*.*1,050/); p.set('hidden', 'opening'); assert.match(p.run(), /\*\*950\*\*.*1,000/); p.set('closing number', 'book'); assert.match(p.run(), /stay unseen/); p.set('months', 7); assert.match(p.run(), /That is right\.\n/); p.set('show', 'judge'); p.run(); p.press('open'); assert.match(p.run(), /Store 1/); p.set('count the', false); assert.match(p.run(), /every store balances/); p.set('show', 'bushel'); assert.match(p.run(), /\*\*40\*\* \(20%\)/); for (const [n, least] of [['4', 20], ['5', 17], ['6', 15], ['8', 12]]) { p.set('heaped', n); p.set('waste you allow (%)', least - 1); assert.match(p.run(), /remain to be asked/); p.set('waste you allow (%)', least); assert.match(p.run(), /not notice/); }
  p = mount(V.moneyViz, 640); assert.match(p.run(), /B is worth more/); p.set('sila', 225); for (const u of ['shekel', 'mina', 'sila', 'gur']) { p.set('count in', u); assert.match(p.run(), /A is worth more, by 9.6%/); } p.set('show', 'names'); assert.match(p.run(), /The same/); p.set('strung', true); assert.match(p.run(), /3 × 66/); p.set('show', 'loop'); p.run(); p.set('times', 8); assert.match(p.run(), /6\.97.*You gain, and the money changers/); p.set('go round', true); assert.match(p.run(), /You lose; the other way/); p.set('cowries for 3 pence in copper', 1000); assert.match(p.run(), /these rates agree/);
  p = mount(V.labourViz, 640); assert.match(p.run(), /MVN 16, 1567.*195[^]*All seven/); p.press('count it'); assert.match(p.run(), /1,507 8\/60/); p.press('put it'); assert.match(p.run(), /All seven/); p.press('copy'); assert.match(p.run(), /adds to/); const bad = M.slipOf(1).i; for (let i = 1; i <= 49; i++) { if (M.ENTRIES[i - 1].col !== M.ENTRIES[bad].col) continue; p.set('credit line', i); p.press('put it'); } assert.match(p.run(), /All seven/); for (const i of [48, 49]) { p.set('credit line', i); assert.match(p.run(), /No sealed/); p.press('leave'); } assert.match(p.run(), /2,072 8\/60/); p.set('show', 'years'); p.run(); p.set('work asked', 83); assert.match(p.run(), /hardly moves/); p.set('work asked', 75); assert.match(p.run(), /shrinks/); p.set('show', 'ditch'); p.run(); p.set('volume', 15); assert.match(p.run(), /193\.0 days.*instead of 289\.5[^]*1,798\.6/);
});
