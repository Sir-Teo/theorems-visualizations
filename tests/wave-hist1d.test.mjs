import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/hist/ch01d.model.shared.js';
import chapter from '../content/hist/ch01-d.js';
import syllabus from '../content/hist/syllabus.js';

const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`), item = (n) => chapter.items.find((x) => x.num === n);
/** Run a view without a browser: controls keep values, drawing is swallowed, numbers must be finite. */
function mount(viz, width = 600) {
  const C = {}, B = {}, share = {}, stages = [], legends = []; let draw, read;
  const stage = (o) => { const base = { o, W: width, title: o.title, el: { style: {} }, X: (x) => x, Y: (y) => y, ctx: new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 7 }) : () => {}), set: () => true }) }; const p = new Proxy(base, { get: (t, k) => (k in t || k === 'rt' || k === 'end' || k === 'begin' || k === 'resize' ? t[k] : (...a) => { if (k === 'onClick') { base.click = a[0]; return p; } if (base.el.style.display === 'none') assert.fail(`draws ${String(k)} on a hidden stage`); a.flat(3).forEach((z) => { if (typeof z === 'number') assert.ok(Number.isFinite(z), String(k)); if (typeof z === 'string') assert.ok(!/NaN|undefined|Infinity/.test(z), z); }); return p; }) }); stages.push(p); return p; };
  const v = { stage, color: (c) => c, invalidate() {}, legend: (r) => legends.push(r), render: (f) => { draw = f; }, readout: (f) => { read = f; }, shareState: (k, o) => { share[k] = o; }, button: (l, f) => (B[l] = f, { el: {} }), toggle: (l, value) => (C[l] = { value, el: {} }),
    slider: (l, min, max, value, o = {}) => (C[l] = { value, min, max, el: {}, set(x) { this.value = x; o.onChange?.(x); } }), select: (l, opts, value, o = {}) => (C[l] = { value, opts, el: {}, set(x) { this.value = x; o.onChange?.(x); } }) };
  viz(v);
  const at = () => { draw(); const r = read(); assert.ok(r.length > 30 && r.length <= 300 && !/NaN|undefined|Infinity|null/.test(r), `${r.length}: ${r}`); assert.ok(!/\b1 (steps|papers|slips|months|wrong sentences)\b/.test(r), r); return r; };
  const fit = () => { at(); for (const s of stages) assert.ok(s.o.height <= 900, `${s.title}: ${s.o.height}`); }; at(); return { C, B, at, share, stages, legends, fit };
}

test('frozen fields and planned prerequisites', () => {
  const plan = Object.fromEntries(syllabus.chapters.find((c) => c.n === 1).items.map((x) => [x.num, x]));
  for (const x of chapter.items) { const p = plan[x.num]; for (const k of ['kind', 'name', 'paper', 'introduces']) assert.deepEqual(x[k], p[k]); for (const d of p.deps) assert.ok(x.deps.includes(d)); }
});

test('1.11 machine: every paper, every choice of steps, readout agrees with the rows', () => {
  const m = mount(item('1.11').viz), names = M.STEPS.map((s) => `${s.name} tested`);
  for (const id of Object.keys(M.DOCS)) for (let bits = 0; bits < 32; bits++) for (const back of [false, true]) {
    m.C.paper.value = id; names.forEach((k, i) => { m.C[k].value = !!(bits & (1 << i)); }); m.C['comparison may send the paper back'].value = back; const r = m.at(), done = Object.fromEntries(M.ID.map((k, i) => [k, !!(bits & (1 << i))])), out = M.machine(id, done, back);
    out.forEach((x) => { assert.ok(x.text); if (['good', 'spoilt'].includes(x.state)) assert.ok(x.done); if (['same', 'wrong', 'caught', 'idle'].includes(x.state)) assert.ok(!x.done); });
    const w = out.filter((x) => x.state === 'wrong').length; assert.ok(bits === 31 ? r.includes('Nothing skipped') : w ? r.includes(`${w} wrong sentence`) : r.includes('no wrong sentence'), r);
    if (out.some((x) => x.state === 'caught')) assert.ok(back && done.compare);
    if (!(back && done.compare)) assert.ok(!r.includes('no other paper'));
  }
});

test('1.11 captions: pass, Severa, Seneca', () => {
  const all = Object.fromEntries(M.ID.map((k) => [k, true])), st = (id, off, back) => M.machine(id, { ...all, ...Object.fromEntries(off.map((k) => [k, false])) }, back).map((x) => x.state);
  assert.deepEqual(st('pass', ['origin'], false), ['good', 'wrong', 'spoilt', 'spoilt', 'spoilt']); assert.deepEqual(st('pass', ['origin'], true), ['good', 'wrong', 'spoilt', 'spoilt', 'spoilt']);
  assert.deepEqual(st('severa', ['text', 'origin', 'meaning', 'belief'], true), ['caught', 'caught', 'caught', 'wrong', 'good']); assert.deepEqual(st('seneca', ['text'], true), ['wrong', 'good', 'spoilt', 'spoilt', 'spoilt']);
  assert.equal(M.SLIPS.length, 9); for (const s of M.SLIPS) assert.ok(M.ID.includes(s.step)); assert.equal(new Set(M.SLIPS.map((s) => s.step)).size, 5);
});

test('1.11 chain: numbers in the text, bounds hold for dependent mistakes', () => {
  near(M.chain(0.9, 0, 5), 0.59, 5e-4); near(M.chain(0.8, 0, 5), 0.328, 5e-4); near(M.chain(0.95, 0, 5), 0.774, 5e-4); near(M.needed(0.95, 5), 0.99, 5e-4);
  assert.equal(M.chainBounds(0.9, 0, 10)[0], 0);
  for (const p of [0.5, 0.8, 0.9, 1]) for (const c of [0, 0.5, 1]) for (let n = 1; n <= 12; n++) { const [l, u] = M.chainBounds(p, c, n), x = M.chain(p, c, n); assert.ok(l <= x + 1e-12 && x <= u + 1e-12); }
  // extremes reached: all mistakes on the same 10 of 100 histories; or on 5 × 10 different ones
  const same = Array.from({ length: 100 }, (_, h) => h >= 10), apart = Array.from({ length: 100 }, (_, h) => h >= 50); near(same.filter(Boolean).length / 100, M.chainBounds(0.9, 0, 5)[1], 1e-12); near(apart.filter(Boolean).length / 100, M.chainBounds(0.9, 0, 5)[0], 1e-12);
  const m = mount(item('1.11').viz); m.C.show.value = 'odds'; for (const p of [50, 90, 99, 100]) for (const n of [1, 5, 12]) for (const c of [0, 50, 99, 100]) { m.C['chance that one step is done right (%)'].value = p; m.C['number of steps'].value = n; m.C['mistakes found and mended later (%)'].value = c; m.at(); }
});

test('1.11 finding steps by button', () => {
  const m = mount(item('1.11').viz); m.C.show.value = 'find'; for (let i = 0; i < 9; i++) for (const s of M.STEPS) { m.C.conclusion.value = i + 1; m.B[`missing: ${s.name.toLowerCase()}`](); const r = m.at(), ok = [M.SLIPS[i].step, M.SLIPS[i].also].includes(s.id); assert.equal(r.includes('agree'), ok, r); }
  assert.ok(m.share['steps named'].validate(m.share['steps named'].get()));
});

test('1.13 law: recurrence, limits, and a count over all three-record patterns', () => {
  for (const [w, c, r] of [[0.4, 0.3, 0.05], [0.2, 0.3, 0.3], [0, 0.6, 1]]) { let x = w; for (let t = 0; t <= 36; t++) { near(M.wrongAfter(w, c, r, t), x, 1e-12); x = (1 - c) * x + c * r; } }
  assert.equal(M.wrongAfter(0.4, 0, 0.05, 36), 0.4); near(M.recordError(0.2, 'three'), 0.104, 1e-12); assert.equal(M.recordError(0.2, 'copies'), 0.2);
  for (const r of [0.05, 0.3, 0.6]) { let s = 0; for (let b = 0; b < 8; b++) { const k = [0, 1, 2].filter((i) => b & (1 << i)).length; if (k >= 2) s += r ** k * (1 - r) ** (3 - k); } near(M.recordError(r, 'three'), s, 1e-12); }
  for (const [w, c, r, k, t] of [[0.4, 0.3, 0.05, 'one', 12], [0.2, 0.3, 0.3, 'three', 12], [0.2, 0.1, 0.3, 'copies', 5]]) { const n = M.crowd(w, c, r, k, t).filter((x) => x.wrong).length, p = M.wrongAfter(w, c, M.recordError(r, k), t); near(n / 400, p, 3 * Math.sqrt(p * (1 - p) / 400)); }
  assert.equal(M.crowd(0.4, 0.3, 0.05, 'one', 0).filter((x) => x.checked).length, 0);
});

test('1.13 cases: counts told in the text', () => {
  const all = [0, 1, 2, 3, 4], T = (k) => M.tally(k, all); assert.deepEqual(T(1).b, { papers: 3, sources: 1 }); assert.deepEqual(T(1).a, { papers: 2, sources: 2 }); assert.deepEqual(T(0).b, { papers: 3, sources: 2 }); assert.deepEqual(T(3).a, T(3).b);
  assert.deepEqual(M.CASES.map((c) => c.truth), ['b', 'a', 'b', null]); assert.equal((1017.2 / 20).toFixed(2), '50.86');
});

test('1.13 drawer: every case, answer and trust; state survives a round trip', () => {
  const m = mount(item('1.13').viz), Y = 'your answer', U = 'how sure are you? (%)';
  for (const c of M.CASES) { m.C.question.set(c.id); for (const a of ['a', 'b', 'c']) for (const u of [50, 100]) { m.C[Y].set(a); m.C[U].set(u); m.at(); } for (let i = 1; i <= 5; i++) { m.C.slip.value = i; m.B['ask who wrote it, and when'](); m.C[Y].set(i % 2 ? 'a' : 'b'); m.at(); } m.B['act on this answer'](); for (const a of ['a', 'b', 'c']) { m.C[Y].set(a); const r = m.at(); if (c.truth) assert.ok(!r.includes('do not decide')); else assert.ok(r.includes('do not decide')); } }
  const s = m.share.drawer, d = JSON.parse(JSON.stringify(s.get())); assert.ok(s.validate(d)); const before = m.at(); m.B['close the drawer again'](); m.at(); s.set(d); assert.equal(m.at(), before); assert.ok(!s.validate([])); assert.ok(!s.validate(d.map((x) => ({ ...x, log: [] }))));
  m.C.show.value = 'trade'; m.C.operation.value = 5; m.B['mostly historians do'](); assert.match(m.at(), /1 of 8.*did it yourself/); 
});

test('1.13 drawer: the verdict on the feeling follows the numbers printed beside it', () => {
  const Y = 'your answer', U = 'how sure are you? (%)';
  for (const [id, wrong, good] of [['wood', 'a', 'b'], ['roof', 'b', 'a'], ['bridge', 'a', 'b']]) for (const wrongFirst of [true, false]) for (const [w, g] of [[80, 100], [80, 80], [100, 60], [50, 50], [50, 55]]) {
    const m = mount(item('1.13').viz); m.C.question.set(id); const say = (a, u) => { m.C[Y].set(a); m.C[U].set(u); m.at(); }, one = [wrong, w], two = [good, g]; say(...(wrongFirst ? one : two)); m.C.slip.value = 2; m.B['open this slip'](); say(...(wrongFirst ? two : one)); m.B['act on this answer'](); const r = m.at();
    assert.ok(r.includes(`up to ${w}% sure of the wrong picture and up to ${g}% sure of the right one`), r); assert.equal(r.includes('You were surer of the right one'), g > w, r); assert.equal(r.includes('did not tell you which was which'), g <= w, r);
  }
  for (const u of [50, 80]) { const m = mount(item('1.13').viz); m.C[U].set(u); m.B['act on this answer'](); const r = m.at(); assert.equal(r.includes('nothing in the feeling says so'), u > 50, r); assert.equal(r.includes('only guessing'), u === 50, r); }
});

test('1.13 drawer: leaving it open is not called a wrong picture; no advice to ask what was asked', () => {
  const m = mount(item('1.13').viz), Y = 'your answer';
  for (const [id, word] of [['wood', 'wrong'], ['roof', 'right'], ['bridge', 'wrong']]) { m.C.question.set(id); m.B['ask who wrote it, and when'](); m.C[Y].set('c'); m.B['act on this answer'](); const r = m.at(); assert.ok(r.includes(`before was ${word}`) && !r.includes('picture is wrong'), r); }
  m.C.question.set('bridge'); m.C[Y].set('a'); for (let i = 1; i <= 5; i++) { m.C.slip.value = i; m.B['ask who wrote it, and when'](); } const r = m.at(); assert.ok(r.includes('All five slips lie open') && !r.includes('Ask who wrote'), r);
});

test('1.13 mend: ends of all sliders', () => {
  const m = mount(item('1.13').viz), [w, c, r, t] = ['memories wrong at the start (%)', 'checked against a record each month (%)', 'records that are wrong (%)', 'months passed'].map((k) => m.C[k]); m.C.show.value = 'mend';
  for (const a of [0, 5, 40, 50, 100]) for (const b of [0, 1, 60]) for (const e of [0, 5, 50, 60]) for (const k of ['one', 'three', 'copies']) for (const n of [0, 1, 36]) { w.value = a; c.value = b; r.value = e; m.C['look at'].value = k; t.value = n; const x = m.at(), R = M.recordError(e / 100, k); if (b === 0) assert.match(x, /Nobody checks/); else if (Math.abs(R - a / 100) < 1e-9) assert.match(x, a === 0 ? /nothing to correct/ : /exactly as bad/); else assert.equal(/makes it worse/.test(x), R > a / 100); }
});

test('texts: sizes and typographic quotes', () => { for (const x of chapter.items) for (const k of ['statement', 'idea', 'caption', 'scope']) assert.ok(!/["']/.test(x[k].replace(/\$[^$]*\$/g, '')), `${x.num} ${k}`); });

test('narrow screens: no sheet is higher than the 900 px that the runtime allows', () => {
  const a = mount(item('1.11').viz, 262), names = M.STEPS.map((s) => `${s.name} tested`); for (const id of Object.keys(M.DOCS)) for (let b = 0; b < 32; b++) for (const k of [false, true]) { a.C.paper.value = id; names.forEach((n, i) => { a.C[n].value = !!(b & (1 << i)); }); a.C['comparison may send the paper back'].value = k; a.fit(); }
  const m = mount(item('1.13').viz, 262); for (const c of M.CASES) { m.C.question.set(c.id); for (let i = 1; i <= 5; i++) { m.C.slip.value = i; m.B['ask who wrote it, and when'](); } m.B['act on this answer'](); for (const x of ['a', 'b', 'c']) for (let i = 1; i <= 5; i++) { m.C['your answer'].set(x); m.C.slip.value = i; m.fit(); } }
  m.C.show.value = 'trade'; for (let i = 1; i <= 8; i++) { m.C.operation.value = i; m.fit(); }
});
