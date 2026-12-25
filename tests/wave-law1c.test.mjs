// LAW 1.9–1.11: the invented court and the bad man's sum, Hohfeld's tables in 16 situations, Hart's argument as attacks and answers.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/law/ch01c.model.shared.js';
import { forecastViz, tablesViz, hartViz } from '../content/law/ch01c.viz.js';
import chapter from '../content/law/ch01-c.js';
import syllabus from '../content/law/syllabus.js';

const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`);
const item = (n) => chapter.items.find((x) => x.num === n), text = (n) => { const i = item(n); return [i.statement, i.idea, i.caption, i.scope].join(' '); };

/** A page without a browser: controls that can be set, stages that swallow every drawing call, and the readout. */
function mount(viz) {
  const ctl = {}, share = {}; let draw, read, keep = null; const legend = [];
  const add = (label, c) => { assert.ok(!(label in ctl), `label twice: ${label}`); c.el = { hidden: false }; ctl[label] = c; return c; };
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 7 }) : t[k] ?? (() => {})), set: (t, k, x) => { t[k] = x; return true; } });
  const stage = (o) => { const s = { o: { ...o }, W: 300, H: 300, ctx, el: { style: {} }, canvas: { style: {}, addEventListener() {} }, X: (x) => x, Y: (y) => y, resize() { s.H = s.W * s.o.aspect; }, onClick(f) { s.click = f; } }; return new Proxy(s, { get: (t, k) => t[k] ?? ((...a) => { for (const x of a) assert.ok(!(typeof x === 'number' && Number.isNaN(x)), `NaN in ${String(k)}`); for (const f of a) if (typeof f === 'function') f(); }) }); };
  const v = { stage, color: (c) => { assert.equal(typeof c, 'string'); return c; }, invalidate() {}, legend: (r) => { legend.length = 0; legend.push(...r); }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, shareState: (k, a) => { share[k] = a; },
    slider: (l, a, b, x) => add(l, { min: a, max: b, value: x, set(q) { this.value = q; } }), toggle: (l, x, o = {}) => add(l, { value: x, press() { this.value = !this.value; o.onChange?.(this.value); }, set(q) { this.value = q; } }), button: (l, f) => add(l, { press: f }),
    select: (l, opts, x, o = {}) => add(l, { opts: opts.map((q) => q.value ?? q), value: x, set(q, s = {}) { if (q === this.value) return; this.value = q; if (s.fire) o.onChange?.(q); }, press(q) { this.value = q; o.onChange?.(q); } }) };
  viz(v); const look = () => { draw(0); keep = read(); assert.ok(keep && !/NaN|undefined|null|Infinity/.test(keep), keep); const plain = keep.replace(/\*\*/g, ''); assert.ok(plain.length <= 330 && plain.split('\n').length <= 3, `${plain.length}: ${plain}`); return keep; };
  const visible = () => Object.fromEntries(Object.entries(ctl).filter(([, c]) => !c.el.hidden)); look(); return { ctl, share, look, visible, legend, press: (l, q) => { assert.ok(!ctl[l].el.hidden, `hidden: ${l}`); ctl[l].press(q); return look(); } };
}

test('numbers, kinds, names, papers and deps are those of the syllabus; text is clean', () => {
  const plan = syllabus.chapters.find((c) => c.n === 1); assert.deepEqual(Object.keys(chapter).sort(), ['chapter', 'collection', 'items']);
  for (const i of chapter.items) { const p = plan.items.find((q) => q.num === i.num); for (const k of ['name', 'kind', 'deps', 'paper', 'introduces']) assert.deepEqual(i[k], p[k], i.num + k); const t = [i.statement, i.idea, i.caption, i.scope].join(' '); assert.ok(!/["']/.test(t.replace(/\$[^$]*\$/g, '')), i.num); assert.ok(!/#[0-9a-f]{3,6}\b/i.test(t)); }
});

test('court: weights, base rate, and the sample agrees with the habit', () => {
  near(M.KINDS.reduce((s, k) => s + M.weight(k), 0), 1, 1e-12); near(M.trueShare(0, 0), 0.4185, 1e-12); // 0.49 · 0.75 + 0.51 · 0.10
  const big = M.cases(7, 100000); near(M.baseRate(big), 0.4185, 0.006); for (const [g, [w, n]] of M.sorted(big, 15)) near(w / n, M.habit(g) / 100, 0.03, g);
  assert.deepEqual(M.cases(3, 60), M.cases(3, 400).slice(0, 60)); // more reports, the same old ones
});
test('court: the best forecast is the true chance; more facts in few reports can hurt', () => {
  const best = M.expected((k) => M.habit(k) / 100); near(best, M.KINDS.reduce((s, k) => s + M.weight(k) * (M.habit(k) / 100) * (1 - M.habit(k) / 100), 0), 1e-12); for (const d of [-0.05, 0.03]) assert.ok(M.expected((k) => M.habit(k) / 100 + d) > best);
  const cost = (seed, n, m) => { const L = M.cases(seed, n), t = M.sorted(L, m), b = M.baseRate(L); return M.expected((k) => M.fromReports(t, b, k, m)); }, avg = (n, m) => M.mean(Array.from({ length: 200 }, (_, i) => cost(i + 1, n, m)));
  assert.ok(avg(60, 15) > avg(60, 7) + 0.01 && avg(60, 3) < avg(60, 0) - 0.05); assert.ok(avg(400, 15) - avg(400, 7) < 0.004); // caption
  assert.ok(cost(3, 60, 11) > cost(3, 60, 3)); assert.ok(cost(3, 400, 11) - cost(3, 400, 3) < 0.25 * (cost(3, 60, 11) - cost(3, 60, 3))); // the opening court year, as the caption walks it
  assert.match(text('1.9'), /95%, or 55%.*15% or 5%/s);
});
test('the bad man: break-even line, and no gain is enough against a sure order', () => {
  for (const remedy of ['money', 'order']) for (const p of [0, 0.35, 0.8]) for (const loss of [0, 50, 200]) near(M.breaking({ gain: M.evenGain({ loss, p, remedy }), loss, p, remedy }), 0, 1e-9);
  for (const gain of [0, 200, 1e6]) assert.ok(M.breaking({ gain, loss: 0, p: 1, remedy: 'order' }) < 0); assert.ok(M.breaking({ gain: 61, loss: 50, p: 1, remedy: 'money' }) > 0);
  assert.equal(M.PLACES.holmes.order(false), false); assert.equal(M.PLACES.germany.order(false) && M.PLACES.china.order(false), true);
});
test('the judge: following the forecast ends at the habit above, except in the last court', () => {
  let p = 0.2; for (let i = 0; i < 200; i++) p = M.forecast(p, 0.95, 0.9); near(p, 0.95, 1e-6); for (const x of [0, 0.37, 1]) assert.equal(M.forecast(x, 0.55, 1), x); assert.equal(M.forecast(0.4, 0.55, 0), 0.55);
});

const PRINTED = { correlatives: [['right', 'duty'], ['privilege', 'no-right'], ['power', 'liability'], ['immunity', 'disability']], opposites: [['right', 'no-right'], ['privilege', 'duty'], ['power', 'disability'], ['immunity', 'liability']] };
test('Hohfeld: exactly the printed pairs hold in all 16 situations', () => {
  for (const t in PRINTED) { const found = []; M.WORDS.forEach((a, i) => M.WORDS.forEach((b, j) => { if (i < j) { assert.equal(M.fits(t, a, b), M.fits(t, b, a)); if (M.fits(t, a, b)) found.push([a, b].sort().join()); else assert.ok(M.breaks(t, a, b).length >= 4); } })); assert.deepEqual(found.sort(), PRINTED[t].map((p) => p.sort().join()).sort()); assert.equal(M.countRight(t, M.RIGHT_LAYOUT[t].map((w) => M.WORDS.indexOf(w)).join('')), 4); }
});
test('Hohfeld: 384 of 40,320 layouts are right', () => {
  for (const t in PRINTED) { let all = 0, ok = 0; const pair = M.WORDS.map((a) => M.WORDS.findIndex((b) => M.fits(t, a, b))); const go = (left, row) => { if (!left.length) { all++; if ([0, 1, 2, 3].every((c) => pair[row[c]] === row[c + 4])) ok++; return; } left.forEach((w, i) => go(left.filter((_, j) => j !== i), [...row, w])); }; go([0, 1, 2, 3, 4, 5, 6, 7], []); assert.deepEqual([all, ok], [40320, 384]); }
});
test('Hohfeld: the walk stays on four corners, the moves commute, and the careless denial settles nothing', () => {
  let w = { ...M.WALK }; const seen = new Set(); for (let i = 0; i < 40; i++) { w = M.step(w, (i * i) % 3 ? 'other' : 'deny'); seen.add(M.wordAt(w)); assert.equal(M.follows(M.WALK, w), w.yes); } assert.equal(seen.size, 4);
  assert.deepEqual(M.step(M.step(M.WALK, 'other'), 'deny'), M.step(M.step(M.WALK, 'deny'), 'other')); const c = M.step(M.step(M.WALK, 'other'), 'deny', true); assert.equal(M.follows(M.WALK, c), null); assert.equal(M.sentence(c), 'Ben has the privilege to keep off Ann’s garden.');
  assert.equal(M.sentence(M.step(M.step(M.WALK, 'other'), 'deny')), 'Ben has the privilege to go into Ann’s garden.'); assert.equal(M.wordAt(M.step(M.WALK, 'offer')), 'power'); assert.equal(M.sentence(M.step(M.WALK, 'use')), 'Ann has a right that Ben hand over the horse.');
});
test('Lindley and Bowen: which readings pass', () => {
  const R = ['privilege', 'claim']; for (const a of R) for (const b of R) { assert.ok(!M.steps(a, b, false).every(Boolean)); assert.equal(M.steps(a, b, true).every(Boolean), a === 'claim' && b === 'claim'); assert.equal(M.together(a, b) > 0, a === b); }
});

test('Hart: every answer is needed as soon as its objection has a ground; the command theory carries nothing', () => {
  assert.ok(M.judge().stands); for (const r of M.ROWS) assert.equal(M.judge(new Set([r.id])).stands, r.id === 'a1', r.id); for (const e of ['command', 'hurt']) assert.ok(M.judge(new Set([e])).stands, e);
  assert.equal(M.judge(new Set(['a1', 'command'])).stands, false); // objection 1 starts from the fall of the command theory
  assert.equal(M.judge(new Set(['a5', 'hurt'])).stands, true); // and objection 5 from the rules that every people needs
  const on = (id, x) => M.judge(new Set(), { [id]: x }); assert.deepEqual(M.REPLIES.map((r) => on(r.id, 1).stands), [false, false, false, false, true]); assert.ok(M.REPLIES.every((r) => on(r.id, 2).stands)); assert.deepEqual(M.REPLIES.filter((r) => r.hits.includes('thesis')).map((r) => r.id), ['r3', 'r4']);
});
test('the park: Hart’s blind judge takes in the toy car and leaves out the bicycle and the aeroplane', () => {
  const f = Object.fromEntries(M.THINGS.map((t) => [t.id, M.byFeatures(t, ['land', 'carries', 'self'])])); assert.deepEqual([f.car, f.toy, f.bicycle, f.plane, f.lorry], [1, 1, 0, 0, 1]); for (const [a] of M.AIMS) { assert.equal(M.THINGS[0][a], 1); assert.equal(M.THINGS[6][a], 0); }
  assert.deepEqual(M.agreement('1------', M.THINGS.map((t) => t.quiet)), [1, 1]); assert.deepEqual(M.agreement('1100000', M.THINGS.map((t) => t.quiet)), [4, 6]);
});

test('views: every option, both ends of every slider, every button; readouts stay short and true', () => {
  for (const viz of [forecastViz, tablesViz, hartViz]) { const p = mount(viz), modes = p.ctl.show.opts;
    for (const m of modes) { p.press('show', m); for (let round = 0; round < 2; round++) for (const [l, c] of Object.entries(p.visible())) { if (l === 'show' || c.el.hidden) continue; if (c.opts) for (const o of c.opts) { if (!c.el.hidden) p.press(l, o); } else if ('min' in c) for (const x of [c.min, c.max, (c.min + c.max) / 2]) { c.set(l.includes('leaning') ? x : Math.round(x)); p.look(); } else { p.press(l); if (!c.el.hidden) p.press(l); } }
      for (const [k, s] of Object.entries(p.share)) { const d = JSON.parse(JSON.stringify(s.get())); assert.ok(s.validate(d), k); s.set(d); assert.deepEqual(s.get(), d); } } }
});
test('views: the captions, done in order', () => {
  let p = mount(forecastViz); p.press('sort by time of complaint'); for (let i = 0; i < 4; i++) p.press('Give this forecast'); assert.match(p.look(), /After 4 cases.*luck still rules/s); p.press('Let the sorted reports forecast ten'); const cost = () => +p.look().match(/would cost ([\d.]+)/)[1], a = cost(); p.press('sort by the hat'); assert.ok(cost() > a);
  for (let i = 0; i < 3; i++) if (!p.ctl['Let the sorted reports forecast ten'].el.hidden) p.press('Let the sorted reports forecast ten'); assert.match(p.look(), /After 40 cases/); assert.ok(p.ctl['Give this forecast'].el.hidden);
  p.press('show', 'bad'); assert.match(p.look(), /keeps the promise/); p.ctl['extra offered by the second buyer'].set(60); assert.match(p.look(), /breaks the promise/); p.press('law', 'germany'); p.ctl['chance that the court holds against you (%)'].set(100); p.ctl['extra offered by the second buyer'].set(200); assert.match(p.look(), /keeps the promise/);
  p.press('show', 'judge'); for (let i = 0; i < 30; i++) p.press('Decide as the forecast says'); assert.match(p.look(), /You now decide as the court above/); p.press('you are', 'last'); const r = p.look(); p.press('Decide as the forecast says'); assert.equal(p.look(), r);
  p = mount(tablesViz); assert.match(p.look(), /0 of 4 columns.*break/s); p.press('Show a right table'); assert.match(p.look(), /4 of 4 columns/); p.press('Clear the table'); for (const w of ['right', 'duty', 'privilege', 'no-right', 'power', 'liability', 'immunity', 'disability']) p.press(w); assert.match(p.look(), /4 of 4/);
  p.press('show', 'walk'); for (let i = 0; i < 100; i++) p.press(i % 3 ? 'The other person' : 'Deny it'); assert.ok(p.share.walk.validate(p.share.walk.get())); p.press('Start again'); p.press('turn the act round when duty becomes privilege, or back'); p.press('The other person'); assert.match(p.press('Deny it'), /is open/); p.press('Ben offers Ann a horse'); assert.match(p.press('Ann accepts: use the power'), /hand over the horse/);
  p = mount(hartViz); assert.match(p.press('Cut or restore this box'), /thesis stands/); p.press('box', 'a1'); assert.match(p.press('Cut or restore this box'), /falls/); p.press('box', 'command'); assert.match(p.press('Cut or restore this box'), /stands/); p.press('Restore everything'); p.press('show', 'reply'); assert.match(p.press('add this reply'), /is hit/); assert.match(p.press('add an answer to it'), /stands/);
});

test('judge’s chair: the 40 points belong to the habit above, and the last court has none', () => {
  for (let k = 3; k < 8; k += 4) assert.equal(Math.abs(M.habit(k ^ 4) - M.habit(k)), 40);
  const p = mount(forecastViz); p.press('show', 'judge'); for (const x of [0, 30, 90]) { p.ctl['cases that nobody appeals (%)'].set(x); assert.match(p.look(), /habit of the court above by 40 points/); assert.ok(!/changes this forecast/.test(p.look())); }
  assert.ok(p.legend.some((r) => /^ring/.test(r[1]))); p.press('you are', 'last'); assert.ok(!/40 points|court above/.test(p.look())); assert.ok(p.ctl['the buyer is from elsewhere'].el.hidden); assert.ok(!p.legend.some((r) => /^ring/.test(r[1])));
});
test('walk: the count of moves is right after 100 moves, and after a share link', () => {
  const p = mount(tablesViz); p.press('show', 'walk'); for (let i = 0; i < 100; i++) p.press('The other person'); assert.match(p.look(), /100 moves in this square/);
  const d = JSON.parse(JSON.stringify(p.share.walk.get())); assert.ok(p.share.walk.validate(d)); const q = mount(tablesViz); q.press('show', 'walk'); q.share.walk.set(d); assert.equal(q.look(), p.look()); q.press('Ben offers Ann a horse'); assert.match(q.press('Deny it'), /1 move in this square/);
});
test('replies: the thesis is called hit only when a reply attacks it; the park starts without a ruling', () => {
  const p = mount(hartViz); p.press('show', 'reply'); const itself = /thesis itself is hit/;
  assert.match(p.press('add this reply'), /no longer stands.*answer 3 is hit, so objection 3 is open/); p.press('reply', 'r2'); assert.match(p.press('add this reply'), /answers 2 and 3 are hit, so objections 2 and 3 are open/); for (const r of ['r3', 'r4']) { p.press('reply', r); assert.match(p.press('add this reply'), itself); }
  p.press('show', 'park'); assert.match(p.look(), /ruled on 0 of 7/); assert.match(p.press('you rule', '0'), /ruled on 1 of 7/);
});
