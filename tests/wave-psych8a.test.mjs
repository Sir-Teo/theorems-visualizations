import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/psych/ch08a.model.shared.js';
import * as H from '../content/psych/ch08.run.shared.js';
import * as D from '../content/psych/ch08.data.shared.js';
import chapter from '../content/psych/ch08.js';
import syllabus from '../content/psych/syllabus.js';

const near = (a, b, e = 1e-9, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} is not ${b}`);
/** Runs a view without a browser. Drawing calls do nothing, but every number given to a stage must be finite. */
function mount(viz) {
  const controls = [], shared = {}; let draw, read, rows = [], used = new Set();
  const stage = (o) => { const b = { x: o.x.slice(), y: o.y.slice() }, real = { el: { style: {} }, width: 300, height: 260, bounds: b, inv: (x, y) => [x / 300, 1 - y / 260], setTitle() {}, setView(x, y) { for (const q of [...x, ...y]) assert.ok(Number.isFinite(q), `${o.title}: view ${x} ${y}`); assert.ok(x[1] > x[0] && y[1] > y[0]); b.x = x; b.y = y; return S; }, clip(f) { f(); return S; } };
    const S = new Proxy(real, { get: (t, k) => t[k] ?? (k === 'box' ? undefined : (...a) => { for (const q of a.flat(3)) if (typeof q === 'number') assert.ok(Number.isFinite(q), `${o.title}: ${String(k)} got ${q}`); const last = a.at(-1); if (S.el.style.display !== 'none' && last && typeof last === 'object' && !Array.isArray(last)) for (const c of [last.color, last.fill]) if (typeof c === 'string') used.add(c); if (S.el.style.display !== 'none' && (k === 'dot' || k === 'line') && o.gutter) { const ys = k === 'dot' ? [a[1]] : [a[1], a[3]]; if (k === 'dot') for (const y of ys) assert.ok(y >= b.y[0] - 1e-9 && y <= b.y[1] + 1e-9, `${o.title}: dot at ${y} outside ${b.y}`); if (k === 'dot') assert.ok(a[0] >= b.x[0] - 1e-9 && a[0] <= b.x[1] + 1e-9, `${o.title}: dot at x ${a[0]} outside ${b.x}`); } return S; }) }); return S; };
  const add = (label, value, o = {}) => { const c = { label, value, el: {}, ...o }; controls.push(c); return c; };
  const v = { stage, select: (l, options, value) => add(l, value, { options: options.map((q) => q.value ?? q) }), slider: (l, min, max, value, o) => add(l, value, { min, max, fmt: o?.fmt }), toggle: (l, value) => add(l, value, { options: [false, true] }), button: (l, f) => add(l, null, { press: f }), shareState: (k, o) => { shared[k] = o; }, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, onCleanup() {} };
  viz(v); const by = (l) => { const c = controls.find((q) => q.label === l) ?? controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  return { controls, by, shared, rows: () => rows, run(o = {}) {
    for (const [l, x] of Object.entries(o)) by(l).value = x; used = new Set(); draw(); const s = read(); assert.ok(s && !/NaN|undefined|null|Infinity|−0(\.0+)?(?![\d.])/.test(s), s);
    const plain = s.replace(/\*\*/g, ''); assert.ok(plain.length <= 330, `${plain.length}: ${plain}`); assert.ok(s.split('\n').length <= 3); for (const [c, text] of rows) assert.ok(used.has(c), `legend “${text}” (${c}) has nothing on screen`); return s;
  } };
}
const view = (n) => mount(chapter.items[n].viz);
/** Random combinations of ends, defaults and middle values of the visible controls; returns the longest readout. */
const LONG = {};
function sweep(w, mode, runs = 220) {
  const r = H.rng(17), start = w.controls.map((c) => c.value); w.run({ show: mode }); let most = '';
  for (let k = 0; k < runs; k++) { w.controls.forEach((c, i) => { if (c.press) { if (r() < 0.3) c.press(); } else if (c.label !== 'show' && !c.el.hidden) { const step = c.max - c.min, near = c.min + Math.round(r() * 20) / 20 * step; c.value = c.options ? r.pick(c.options) : r.pick([c.min, start[i], c.max, Number.isInteger(c.value) && step >= 1 && !/narrow|zero|scatter|share of the bar/.test(c.label) ? null : near]) ?? c.value; } }); const s = w.run(); if (s.length > most.length) most = s; }
  LONG[mode] = most; return most.length;
}

test('entries keep the frozen fields of the syllabus', () => {
  const ch = syllabus.chapters.find((c) => c.n === 8); assert.equal(chapter.title, ch.title);
  for (const p of ch.items.filter((q) => ['8.1', '8.2', '8.3'].includes(q.num))) { const it = chapter.items.find((q) => q.num === p.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); assert.deepEqual(it.deps, p.deps); }
});

test('8.1: Donders’ numbers and the intervals', () => {
  assert.equal(M.TIMED.length, 15); assert.equal(D.DONDERS_ROLL.length, 20); const e = M.evening(); for (const [k, x] of [['a', 197.3], ['b', 284.8], ['c', 242.8]]) near(M.mean(e[k]), x, 0.06);
  const ca = M.welch(e.c, e.a), bc = M.welch(e.b, e.c); near(ca.value, 45.5, 0.05); near(ca.lo, 9.5, 0.05); near(ca.hi, 81.5, 0.05); near(bc.lo, 9.6, 0.05); near(bc.hi, 74.3, 0.05); near(63.375, M.mean(e.c) / M.MS, 1e-9);
  const g = M.rollGaps('means'); assert.deepEqual(g.slice(0, 3).map((q) => Math.round(q.ca * 10) / 10), [16, 41.5, 45.5]); near(g[3].ca, 36.32, 0.01); near(M.rollGaps('fastest')[3].ca, 42.15, 0.01);
  const no9 = M.evening(9); assert.ok(M.welch(no9.c, no9.a).lo < 0); // the caption's step
  const R = D.DONDERS_ROLLS; for (const [i, m] of ['a', 'b', 'c'].entries()) near(M.mean(e[m]) / M.MS, R[m][2], 0.006, `${i}`);
});

test('8.1: the task is balanced and the subtraction returns what was put in, or the lack of readiness too', () => {
  const set = { n: 40, see: 40, choose: 70, unready: 0 }, plan = M.stageTask.plan(H.rng(3), set), circles = (k) => plan.filter((q) => q.task === k && q.shape === 'circle').length; assert.deepEqual(['a', 'b', 'c'].map(circles), [40, 40, 40]); assert.deepEqual([...new Set(plan.map((q) => q.block))].map((b) => plan.find((q) => q.block === b).task).join(''), ((s) => s + [...s].reverse().join(''))(plan.map((q) => q.task).filter((t, i, a) => t !== a[i - 1]).join('').slice(0, 3)));
  const gaps = (o) => { let ca = 0, bc = 0; for (let s = 1; s <= 60; s++) { const m = H.byCell(H.summarise(H.play(M.stageTask, { settings: { ...set, ...o }, seed: s }), H.rulesOf(M.stageTask)).rows.filter((q) => q.trial.shape === 'circle'), (q) => q.task), f = (k) => M.mean(m.get(k).filter((x) => x === x)); ca += f('c') - f('a'); bc += f('b') - f('c'); } return [ca / 60, bc / 60]; };
  const [a, b] = gaps({}); near(a, 40, 4); near(b, 70, 4); const [c, d] = gaps({ unready: 50 }); near(c, 90, 4); near(d, 70, 4);
});

test('8.1: adding and multiplying costs', () => {
  for (const inside of ['stages', 'one', 'times']) { let hit = 0, sum = 0; for (let s = 1; s <= 300; s++) { const z = M.factorial({ inside, f: 60, g: 80, n: 100, seed: s }); hit += z.lo <= z.truth && z.truth <= z.hi; sum += z.value; near(z.hard.value - z.easy.value, z.value, 1e-9); } assert.ok(hit > 275, `${hit}`); near(sum / 300, inside === 'times' ? 40 : 0, 4); }
  const p = M.factorial({ inside: 'stages', f: 60, g: 80, n: 100 }), q = M.factorial({ inside: 'one', f: 60, g: 80, n: 100 }); assert.deepEqual(p.cells, q.cells); assert.equal(M.factorial({ inside: 'times', f: 60, g: 80, n: 400 }).lo > 0, true);
});

test('8.2: uncertainty and the published tables', () => {
  near(M.entropy([0.7, 0.1, 0.1, 0.1]), 1.357, 0.001); near(M.entropy(Array(8).fill(1 / 8)), 3); for (const k of [5, 8, 11, 14, 17]) near(M.sum(M.uneven(k)), 20); assert.equal(M.entropy([1, 0]), 0);
  const m = (f, from) => M.formFit(f, D.MERKEL, from), y = { n: D.AGES.n, ms: D.AGES.young.ms }, o = { n: D.AGES.n, ms: D.AGES.older.ms };
  near(m('plus', 1).slope, 171.9, 0.05); near(m('plus', 1).intercept, 3.9, 0.05); near(m('plus', 1).r2, 0.9946, 5e-5); near(m('log', 1).r2, 0.9811, 5e-5); near(m('n', 1).r2, 0.9531, 5e-5); near(m('log', 2).r2, 0.991, 5e-5);
  for (const [f, a, b] of [['plus', 9.6, 8.3], ['log', 18, 10.1]]) { near(m(f, 1).rms, a, 0.05); near(m(f, 2).rms, b, 0.05); }
  near(M.formFit('log', y).slope, 76.9, 0.05); near(M.formFit('log', o).slope, 134.8, 0.05); assert.ok(M.formFit('log', y).rms < M.formFit('plus', y).rms && M.formFit('plus', o).rms < M.formFit('log', o).rms);
});

test('8.2: the task has the frequencies it claims, and the test tells the two observers apart on average', () => {
  for (const common of [5, 8, 11, 14, 17]) { const plan = M.choiceTask.plan(H.rng(common), { common, map: 'cross' }); assert.equal(plan.length, 104); const u = plan.filter((q) => q.set === 'uneven'); assert.equal(u.filter((q) => q.place === M.COMMON).length, common); assert.equal(u.length, 20); assert.ok(plan.every((q) => q.answer === (q.place + 4) % 8 && (q.set === 'uneven' ? [2, 1, 5, 6] : M.SETS[q.set]).includes(q.place))); for (const k of [1, 2, 4, 8]) for (const i of M.SETS[k]) assert.equal(plan.filter((q) => q.set === `${k}` && q.place === i).length, (k === 8 ? 24 : 20) / k); }
  for (const k of [1, 2, 4, 8]) if (k > 1) assert.ok(M.SETS[k].every((i) => M.SETS[k].includes((i + 4) % 8)));
  for (const [rule, key] of [['bits', 'bits'], ['places', 'places']]) { let sum = 0, slope = 0, hit = 0; for (let s = 1; s <= 80; s++) { const rows = H.summarise(H.play(M.choiceTask, { settings: { common: 14, map: 'same', rule, gain: 70 }, seed: s }), H.rulesOf(M.choiceTask)).rows, f = M.choiceFit(H.byCell(rows, (q) => q.set), 14); sum += f[key].value; slope += f.slope.value; hit += f.slope.lo <= 70 && f.slope.hi >= 70; } near(sum / 80, 0, 6, rule); near(slope / 80, 70, 3); assert.ok(hit >= 68, `${hit}`); }
});

test('8.2: someone who counts squares keeps the verdict when the times bend like Merkel’s', () => {
  const bend = { 1: 188, 2: 276, 4: 394, 8: 562, uneven: 394 }, cfg = { ...M.choiceTask, observer: (q, r) => ({ value: q.answer, rt: H.exGauss(r, bend[q.set] - 45, 30, 45) }) }; let wrong = 0, bits = 0; const N = 100;
  for (let s = 1; s <= N; s++) { const f = M.choiceFit(H.byCell(H.summarise(H.play(cfg, { settings: { common: 14, map: 'same' }, seed: s }), H.rulesOf(cfg)).rows, (q) => q.set), 14); wrong += H.verdict(f.places) !== 0; bits += f.bits.value; } assert.ok(wrong <= 12, `${wrong}`); assert.ok(bits / N > 40);
  const l = M.line([0, 1, 2, 3], [188, 276, 394, 562]), h = M.entropy([0.7, 0.1, 0.1, 0.1]); near(l.intercept + l.slope * h - (276 + 118 * (h - 1)), 19, 0.5); // the text
});

test('8.2: the race against exact cases and against simulation', () => {
  for (const h of [0.5, 2, 6]) { const r = M.race(1, h, 400); near(r.error, 0, 2e-3); near(r.time, h, 0.02 * h + 0.01); } // one runner with drift 1 needs h on average
  let wrong = 0, time = 0; const N = 4000; for (let s = 1; s <= N; s++) { const f = M.raceFilm(4, 2, s, 0.004); wrong += f.winner !== 0; time += f.end; } const q = M.race(4, 2 + 0.5826 * Math.sqrt(0.004)); near(wrong / N, q.error, 0.025); near(time / N, q.time, 0.05);
  for (const e of [0.01, 0.05, 0.25]) { const up = M.raceCurve('errors', e), flat = M.raceCurve('bound', e); up.forEach((p, i) => { near(p.error, e, 1e-4); if (i) assert.ok(p.time > up[i - 1].time && flat[i].time < flat[i - 1].time && flat[i].error > flat[i - 1].error); near(M.race(p.n, p.h, 1000).time, p.time, 0.002); }); const x = up.map((p) => Math.log2(p.n)), y = up.map((p) => p.time); assert.ok(M.line(x, y).r2 > 0.99 && M.line(x, y).r2 > M.line(up.map((p) => p.n), y).r2 + 0.05); }
});

test('8.3: Fitts’ table and the two rates', () => {
  const f = (k, shift) => M.pointingFit(k, D.FITTS, shift); for (const [k, a, b, r] of [['fitts', 12.8, 94.7, 0.9664], ['welford', 65.4, 103.8, 0.9802], ['shannon', 27.7, 111.5, 0.9873], ['effective', -31.4, 122, 0.9877]]) { near(f(k).intercept, a, 0.05); near(f(k).slope, b, 0.05); near(f(k).r2, r, 5e-5); }
  near(f('fitts').rate, 10.1, 0.005); near(f('fitts').inverse, 10.56, 0.005); near(f('effective').rate, 8.97, 0.005); near(f('effective').inverse, 8.2, 0.005); near(f('fitts', 0.7).slope, f('fitts').slope); near(f('fitts', 0.7).r2, f('fitts').r2); assert.ok(f('fitts', 0.7).rate > f('fitts').rate + 1); near(M.WIDE, 4.133, 5e-4);
});

test('8.3: the mouse sessions', () => {
  assert.equal(D.MOUSE.length, 17); assert.ok(D.MOUSE.every((s) => s.cells.length === 16 && s.cells.every((c) => c.ms.length === 15 && c.dx.length === 15 && c.dy.length === 15 && c.side.length === 15))); assert.equal(M.GROUPS.alternate.length, 14);
  assert.ok(M.GROUPS.alternate.every((s) => D.MOUSE[s].cells.every((c) => c.side.every((x, i) => !i || x !== c.side[i - 1])))); // only these take turns
  const c = M.mouseCells(M.GROUPS.alternate), f = M.pointingFit('shannon', c); assert.equal(M.sum(c.map((q) => q.n)), 3136); near(M.sum(c.map((q) => q.misses)) / 3136, 0.0482, 1e-4); near(f.intercept, 282.3, 0.05); near(f.slope, 139.8, 0.05); near(f.r2, 0.966, 5e-4); near(M.mean(c.map((q) => q.tp)), 4.26, 0.005); assert.ok(M.pointingFit('distance', c).r2 < 0.4);
  const same = M.mouseCells(M.GROUPS.random, 'same'), other = M.mouseCells(M.GROUPS.random, 'other'); near(M.pointingFit('shannon', same).slope, 54.2, 0.1); near(M.pointingFit('shannon', other).slope, 158.7, 0.1); assert.equal(M.sum(same.map((q) => q.n)), 332); assert.equal(M.sum(other.map((q) => q.n)), 340);
});

test('8.3: the small chart counts every click on the side on which it was counted, and distances run from landing to landing', () => {
  for (const g of [...D.MOUSE.map((_, i) => [i]), M.GROUPS.alternate, M.GROUPS.random]) for (let k = 0; k < 16; k++) { const h = g.flatMap((s) => M.clicks(s, k)), b = M.landing(h, D.MOUSE[0].cells[k].w); assert.equal(M.sum(b.inside), h.filter((q) => q.hit).length); assert.equal(M.sum(b.outside) + b.beyond, h.filter((q) => !q.hit).length); b.inside.forEach((c, i) => assert.ok(!(c && b.outside[i]) && !(c && (i < 8 || i > 15)))); }
  for (const s of M.GROUPS.alternate) { const c = D.MOUSE[s].cells[5]; M.clicks(s, 5).forEach((q, i) => near(q.way, c.a + q.along + c.dx[i] * c.side[i])); } assert.ok(Math.max(...M.mouseCells(M.GROUPS.random, 'same').map((c) => c.ide)) < 0.6);
});

test('8.3: scatter costs nothing in the rate from printed widths and much in the one from effective widths', () => {
  const at = (scatter) => { const truth = M.mean([5, 10, 20].flatMap((w) => [M.NEAR, M.FAR].map((a) => (1000 * Math.log2(a / (M.WIDE * scatter * w) + 1)) / (105 + 130 * M.ID.shannon(a, w))))); let hold = 0, plain = 0, eff = 0; for (let s = 1; s <= 60; s++) { const r = M.pointResult(M.pointCells(H.summarise(H.play(M.pointTask, { settings: { w: 5, gain: 130, scatter }, seed: s }), H.rulesOf(M.pointTask)).rows)); hold += r.effective.lo <= truth && truth <= r.effective.hi; plain += r.rate.value / 60; eff += r.effective.value / 60; } assert.ok(hold >= 50, `${hold}`); assert.ok(eff > truth && eff < 1.04 * truth, `${eff} ${truth}`); return [plain, eff]; };
  const [p, a] = at(0.1), [q, b] = at(0.5); near(p, q, 0.05); assert.ok(a > 2 * b);
});

/** Just enough of a page for the runner: elements with listeners, and presses and clicks that pass the window first. */
function page(t) {
  const on = (o) => { o.ears = []; o.addEventListener = (type, f, c) => o.ears.push([type, f, !!c]); o.removeEventListener = (type, f) => { o.ears = o.ears.filter((e) => e[0] !== type || e[1] !== f); }; return o; };
  const el = (tag) => on({ tagName: tag.toUpperCase(), style: {}, kids: [], className: '', parentElement: null, setAttribute() {}, removeAttribute() {}, focus() {}, scrollIntoView() {}, append(...k) { for (const x of k) { x.parentElement = this; this.kids.push(x); } }, replaceChildren() { for (const x of this.kids) x.parentElement = null; this.kids = []; }, remove() {}, get childElementCount() { return this.kids.length; }, contains(x) { for (let e = x; e; e = e.parentElement) if (e === this) return true; return false; }, closest(k) { for (let e = this; e; e = e.parentElement) if (e.tagName === k.toUpperCase()) return e; return null; } });
  const win = on({}), old = {}, put = { window: win, innerHeight: 900, matchMedia: () => ({ matches: false }), IntersectionObserver: class { observe() {} disconnect() {} }, document: on({ createElement: el, activeElement: null, body: null, querySelector: () => null, hidden: false }) };
  for (const k of Object.keys(put)) { old[k] = Object.getOwnPropertyDescriptor(globalThis, k); Object.defineProperty(globalThis, k, { value: put[k], configurable: true, writable: true }); } t.after(() => { for (const k of Object.keys(put)) if (old[k]) Object.defineProperty(globalThis, k, old[k]); else delete globalThis[k]; });
  const send = (target, type, o = {}) => { let stop = false; const e = { target, type, button: 0, detail: 1, pointerType: 'touch', timeStamp: 0, preventDefault() {}, stopPropagation() { stop = true; }, stopImmediatePropagation() { stop = true; }, ...o }; for (const [k, f, c] of win.ears) if (k === type && c && !stop) f(e); for (let x = target; x && !stop; x = x.parentElement) for (const [k, f] of x.ears) if (k === type) f(e); for (const [k, f, c] of win.ears) if (k === type && !c && !stop) f(e); };
  const zone = el('div'), box = el('div'), canvas = el('canvas'); zone.append(box); box.append(canvas); return { stage: { el: zone, box, canvas, inv: (x, y) => [x, y] }, send, zone };
}
const find = (e, text) => { const own = (x) => (x.textContent ?? '') + x.kids.map(own).join(''); if (e.tagName === 'BUTTON' && own(e) === text) return e; for (const k of e.kids) { const q = find(k, text); if (q) return q; } return null; };

test('runner: a touch answers one question, however the buttons change under the finger', (t) => {
  const { stage, send, zone } = page(t), draws = [], v = { render: (f) => draws.push(f), onCleanup() {}, invalidate() {} }, two = (a, b) => [{ value: a, label: a }, { value: b, label: b }];
  const run = H.trialRunner(v, stage, { plan: () => [{}, {}], practice: 0, ready: 1, gap: 1, rules: { min: 0, max: Infinity }, judge: (a, q, all) => (all.length < 3 ? null : true), observer: () => null, phases: () => [{ name: 'one', ms: Infinity, go: true, ask: true, answers: two('A', 'B') }, { name: 'two', ms: Infinity, ask: true, answers: two('C', 'D') }, { name: 'three', ms: Infinity, ask: true, answers: two('E', 'F') }] });
  const frames = (n) => { for (let i = 0; i < n; i++) { const end = performance.now() + 4; while (performance.now() < end); for (const f of draws) f(); } }, given = () => run.now.answers.map((a) => a.value).join('');
  assert.equal(run.start(), true); frames(6); assert.equal(run.now.name, 'one'); const a = find(zone, 'A'); assert.ok(a);
  send(a, 'pointerdown'); assert.equal(given(), 'A'); const c = find(zone, 'C'); assert.ok(c && !find(zone, 'A'), 'the next question is there at once'); send(c, 'click'); assert.equal(given(), 'A', 'the click of the same touch must not answer the next question');
  frames(2); send(c, 'pointerdown'); send(find(zone, 'Stop'), 'click'); assert.equal(run.state, 'running', 'nor stop the run'); assert.equal(given(), 'AC');
  frames(2); send(find(zone, 'E'), 'click', { detail: 0 }); assert.equal(run.records.length, 1); assert.deepEqual(run.records[0].answers.map((q) => [q.value, q.input]), [['A', 'touch'], ['C', 'touch'], ['E', 'keyboard']]);
  send(find(zone, 'Stop'), 'pointerdown'); send(find(zone, 'Stop'), 'click'); assert.equal(run.state, 'stopped');
});

test('runner: a long press answers once; too early answers are repeated up to the limit that the page names', (t) => {
  const { stage, send, zone } = page(t), draws = [], v = { render: (f) => draws.push(f), onCleanup() {}, invalidate() {} }, run = H.trialRunner(v, stage, { plan: () => Array.from({ length: 4 }, () => ({ answer: 'A' })), chain: true, practice: 0, ready: 1, observer: () => null, answers: [{ value: 'A', label: 'A' }], phases: () => [{ name: 'one', ms: 1e6, go: true }] });
  const frames = (ms) => { const end = performance.now() + ms; while (performance.now() < end) for (const f of draws) f(); }; run.start(); frames(20); const a = find(zone, 'A'); send(a, 'pointerdown'); send(a, 'click'); frames(10); send(a, 'pointerdown'); frames(1600); send(a, 'click'); assert.equal(run.records.length, 1);
  assert.match([zone].flatMap(function all(e) { return [e.textContent ?? '', ...e.kids.flatMap(all)]; }).join(' '), /too early or interrupted comes again later; at most half as many trials/);
  const set = { n: 20 }, rec = H.play({ ...M.stageTask, observer: () => ({ value: 'circle', rt: -50 }) }, { settings: set, seed: 1 }), plan = M.stageTask.plan(H.rng(1), set).length; assert.equal(rec.filter((q) => !q.practice).length, plan + plan / 2);
  assert.equal(H.repeatText({ early: 'ignore', once: true }), ''); assert.match(H.repeatText({ early: 'ignore' }), /that was interrupted comes/);
});

test('8.3: the pointing task fits its field and gives back the line', () => {
  for (const w of [3, 5, 7]) for (const q of M.pointTask.plan(H.rng(w), { w })) { assert.ok(q.d / 2 + q.w / 2 <= 58 && q.d >= q.w); assert.ok(M.pointTask.judge({ x: (q.side * q.d) / 2 }, q)); }
  let slope = 0; for (let s = 1; s <= 60; s++) { const rows = H.summarise(H.play(M.pointTask, { settings: { w: 5, gain: 130, scatter: 0.24 }, seed: s }), H.rulesOf(M.pointTask)).rows, r = M.pointResult(M.pointCells(rows)); slope += r.slope.value; } near(slope / 60, 130, 3);
});

test('readouts stay true and short, and legends stay on screen, at the ends of all controls', () => {
  const plan = [[0, ['try', 'evening', 'factors']], [1, ['try', 'data', 'race']], [2, ['try', 'mouse', 'rate']]]; for (const [i, modes] of plan) for (const m of modes) { const w = view(i); assert.ok(sweep(w, m) > 5, m); if (process.env.LONG) console.log(i, m, LONG[m].length, LONG[m]); }
  const a = view(0); for (let i = 0; i <= 15; i++) a.run({ show: 'evening', 'leave out': i }); assert.match(a.run({ 'leave out': 7 }), /without answer no\. 9.*\n.*the intervals of c − a and of b − c both reach zero/s);
  const b = view(2); for (let s = 1; s <= 17; s++) for (const p of ['all', 'other', 'same']) for (const d of ['128', '1024']) b.run({ show: 'mouse', sessions: 'one', session: s, clicks: p, 'distance (': d }); for (let z = -10; z <= 10; z++) b.run({ show: 'rate', 'move the zero': z / 10 });
  for (const kind of ['stages', 'one', 'times']) for (const [f, g] of [[0, 80], [60, 0], [0, 0]]) for (let n = 0; n < 6; n++) { a.by('Another simulated').press(); const s = a.run({ show: 'factors', 'inside the observer': kind, 'a blurred picture costs': f, 'crossed keys cost': g }); assert.match(s, /so this setting tests nothing|only by chance/); assert.doesNotMatch(s, /two separate stages/); }
  const c = view(1); c.run({ show: 'try', 'uneven condition': 5 }); assert.ok(c.rows().some((q) => /here even: 2 bits \(drawn a little to the right\)/.test(q[1]))); assert.ok(!c.rows().some((q) => /instead of 2/.test(q[1])));
  const d = view(2); d.by('simulated: scatter').value = 0.5; let cut = 0; for (let n = 0; n < 40; n++) { d.by('Another simulated').press(); d.run({ show: 'try' }); cut += d.rows().some((q) => /an arrow: it goes on/.test(q[1])); } assert.ok(cut > 2 && cut < 40, `${cut}`);
});
