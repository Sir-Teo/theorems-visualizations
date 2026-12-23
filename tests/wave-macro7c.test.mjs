import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/macro/ch07c.model.shared.js';
import { DEPOSIT_RATE, FED_FUNDS, JAPAN, YEARLY } from '../content/macro/ch07c.data.shared.js';
import { RECORD, STORY, recordAt } from '../content/macro/ch07c.viz.js';
import chapter from '../content/macro/ch07-c.js';
import syllabus from '../content/macro/syllabus.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
/** Runs a view without a browser. Drawing calls do nothing, but every number given to a stage must be finite. */
function mount(viz) {
  const controls = []; let draw, read, rows = [];
  const check = (a) => { for (const q of a.flat(4)) if (typeof q === 'number') assert.ok(Number.isFinite(q), 'drawing number'); };
  const stage = (o) => { const real = { width: 560, height: 350, el: { style: {} }, dots: [], win: [o.x, o.y], setView(x, y) { check([x, y]); assert.ok(x[1] > x[0] && y[1] > y[0]); this.win = [x, y]; }, dot(x, y) { check([x, y]); this.dots.push([x, y]); }, fn() {} }; return new Proxy(real, { get: (t, k) => t[k] ?? ((...a) => check(a)), set: (t, k, x) => { t[k] = x; return true; } }); };
  const stages = [], add = (label, value, o = {}) => { const c = { label, value, el: {}, ...o }; controls.push(c); return c; };
  const v = { stage: (o) => { const s = stage(o); stages.push(s); return s; }, select: (l, options, value) => add(l, value, { options: options.map((q) => q.value ?? q) }), slider: (l, min, max, value, o) => add(l, value, { min, max, fmt: o?.fmt }), toggle: (l, value) => add(l, value, { options: [true, false] }), legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } };
  viz(v); const by = (l) => { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  return { controls, stages, rows: () => rows, run(o = {}) {
    for (const [l, x] of Object.entries(o)) by(l).value = x; for (const s of stages) s.dots = []; draw(); const s = read();
    assert.ok(s && !/NaN|undefined|Infinity|null|−0(\.0+)?(?![\d.])/.test(s), s); assert.ok(s.length <= 300, `${s.length}: ${s}`); assert.ok(s.split('\n').length <= 3, s);
    for (const st of stages) if (st.el.style.display !== 'none') for (const [x, y] of st.dots) { const [[a, b], [c, d]] = st.win; assert.ok(x >= a - 1e-9 && x <= b + 1e-9 && y >= c - 1e-9 && y <= d + 1e-9, `point ${x}, ${y} outside ${st.win} · ${s}`); }
    return s; } };
}

test('entries keep the frozen fields of the syllabus', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7).items.filter((q) => ['7.9', '7.10', '7.16'].includes(q.num)); assert.equal(plan.length, 3);
  for (const p of plan) { const it = chapter.items.find((q) => q.num === p.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); for (const d of p.deps) assert.ok(it.deps.includes(d)); for (const r of p.refs) assert.ok(it.refs.some((q) => q.startsWith(r)), r); if (p.paper) { assert.deepEqual(it.paper, p.paper); assert.deepEqual(it.introduces, p.introduces); } }
});

test('7.9: the change formulas agree with the two equations solved in levels', () => {
  const L0 = M.levels(); assert.deepEqual([L0.Y, L0.r, L0.C, L0.I], [1400, 10, 1100, 100]); near(L0.C + L0.I + L0.G, L0.Y);
  for (const [dG, dM] of [[100, 0], [0, 100], [-100, 200], [100, -60]]) { const a = M.levels({ G: 200 + dG, M: 500 + dM }), q = M.policy({ dG, dM }); near(a.Y - 1400, q.y); near(a.r - 10, q.i); near(a.I - 100, q.I); near(a.C - 1100, q.C); near(q.G + q.C + q.I, q.y); near(q.atOldRate + q.throughI, q.y); assert.ok(100 + q.I >= -1e-9 && 10 + q.i >= 0); }
  const g = M.policy({ dG: 100 }); near(g.y, 400 / 3); near(g.I, -200 / 3); near(g.throughI, -800 / 3); near(g.C, 100); near(M.policy({ dG: 100, dM: 100 }).i, g.i / 2);
});

test('7.9: limits and slopes', () => {
  const s = M.SLOPES; near(M.perUnit({ ...s, b: 0 }).Y, 4); near(M.perUnit({ ...s, h: 1e12 }).Y, 4, 1e-6); near(M.perUnit({ ...s, h: 1e-9 }).Y, 0, 1e-6); near(M.perUnit({ ...s, h: 1e-9 }).I, -1, 1e-6); near(M.perUnit({ ...s, h: 5 }).Y, 4 / 9); near(M.perUnit({ ...s, h: 5 }).I, -8 / 9);
  for (const c of [0.3, 0.8]) for (const b of [0, 40]) for (const h of [2, 500]) { const q = M.policy({ dG: 100, c, b, h, k: 0.5 }), u = M.perUnit({ c, b, h, k: 0.5 }); near(q.y, 100 * u.Y); near(q.i, 100 * u.r); assert.ok(100 + q.I >= -1e-9); }
});

test('7.9: three rules solve the same two markets', () => {
  const s = M.SLOPES; for (const rule of ['money', 'nominal', 'real']) for (const sh of [{ dG: 100 }, { dL: 100 }, { dPi: 2 }, { dG: -60, dL: 40, dPi: -1 }]) { const q = M.policy({ ...sh, rule }), { dG = 0, dL = 0, dPi = 0 } = sh; near(q.y, s.c * q.y + dG - s.b * (q.i - dPi)); near(q.m, s.k * q.y + dL - s.h * q.i); }
  const y = (sh, rule) => M.policy({ ...sh, rule }).y; near(y({ dG: 100 }, 'nominal'), 400); near(y({ dG: 100 }, 'real'), 400); near(y({ dL: 100 }, 'nominal'), 0); near(y({ dL: 100 }, 'money'), -400 / 3); near(y({ dPi: 2 }, 'real'), 0); near(y({ dPi: 2 }, 'nominal'), 160); near(y({ dPi: 2 }, 'money'), 160 / 3);
});

test('7.10: the floor', () => {
  near(M.trap().Y, 1200); near(M.trap({ M: 900 }).Y, 1200); near(M.trap({ M: 500 }).Y, 3200 / 3); near(M.trap({ M: 900, dG: 50 }).Y, 1400); near(M.trap({ M: 900, floor: -1 }).Y, 1280); assert.ok(!M.trap({ dG: 50 }).held);
  for (const m of [500, 590, 600, 610, 800]) for (const dG of [0, 30, 60]) for (const floor of [-1, -0.5, 0]) { const q = M.trap({ M: m, dG, floor }); near(q.Y, 1200 + 4 * dG - 80 * q.i, 1e-8); near(q.i, Math.max(floor, (0.5 * q.Y - m) / 20), 1e-8); assert.ok(q.idle >= -1e-6); }
  near(1200 - 80 * -2.5, 1400);
});

test('7.10: Krugman’s two dates', () => {
  near(M.krugman(1.2, 0).y, 0.9234, 5e-5); near(M.PRICE_NEEDED, 1.1728, 5e-5); near(M.spendingAt(0, M.PRICE_NEEDED), 1); assert.equal(M.krugman(1.05, 1).state, 'trap'); assert.equal(M.krugman(1.06, 1).state, 'full');
  for (const m of [0.86, 0.9, 0.92]) for (const w of [0, 0.5, 1]) { const q = M.krugman(m, w); assert.equal(q.state, 'normal'); near(M.spendingAt(q.i, q.Pl), q.y); assert.ok(q.i > 0); }
  const real = (0.9 / 1) ** 2 / 0.95 - 1; assert.ok(real < 0 && (1 / 0.9) ** 2 > 1 / 0.95); // the corrected direction of (5)
});

test('7.10: the slump of unknown length, against a backward iteration', () => {
  const back = (p, t) => { const s = 0.5, k = 0.02, B = 0.99, pH = t / 400, xH = ((1 - B) * pH) / k; let x = 0, pi = 0; for (let n = 0; n < 60000; n++) { const Ex = p * x + (1 - p) * xH, Ep = p * pi + (1 - p) * pH; x = Ex + s * (Ep - 0.005); pi = k * x + B * Ep; } return [100 * x, 400 * pi]; };
  for (const [p, t] of [[0.5, 0], [0.85, 0], [0.9, 0], [0.9, 1]]) { const [x, pi] = back(p, t), q = M.slump(p, t); near(q.gap, x, 1e-6); near(q.infl, pi, 1e-6); }
  near(M.slump(0.9, 0).gap, -14.342, 1e-3); near(M.slump(0.9, 0).infl, -10.526, 1e-3); near(M.slump(0.9, 1).gap, -7.046, 1e-3); near(M.slump(0.9, 2).gap, 0.25); near(M.slump(0.85, 0).gap, -2.594, 1e-3); near(M.P_LIMIT, 1 / 1.1, 1e-12);
  assert.ok(Math.abs(back(0.91, 0)[0]) > 1e6);
});

test('7.10: data', () => {
  assert.equal(FED_FUNDS.length, 431 + 12); assert.ok(FED_FUNDS.every(Number.isFinite)); const on = (d) => DEPOSIT_RATE.filter((x) => x[0] <= d).at(-1)[1];
  for (const [d, x] of [['2014-06-10', 0], ['2014-06-11', -0.1], ['2019-09-18', -0.5], ['2022-07-26', -0.5], ['2022-07-27', 0], ['2023-09-20', 4]]) assert.equal(on(d), x); assert.equal(Math.min(...DEPOSIT_RATE.map((x) => x[1])), -0.5);
  for (const Q of Object.values(YEARLY)) { assert.equal(Q.from + Q.prices.length, 2026); if (Q.money) assert.equal(Q.money.length, Q.prices.length); }
  near(recordAt('us', 2021).money, 7.32, 0.01); near(recordAt('us', 2021).rate, 0.08, 0.005); assert.equal(JAPAN.length, 10); near(recordAt('jp', 2021).money, 7.26, 0.01); assert.equal(recordAt('jp', 2018).quoted, 2019); assert.equal(recordAt('jp', 1994).quoted, 1995); assert.equal(recordAt('jp', 2024).quoted, 2025);
});

test('7.16: the systems', () => {
  const { s, beta, k, lambda, sigmaI } = M.HICKS;
  for (const system of ['special', 'general', 'all']) for (const J of [-8, 6]) for (const m of [-10, 5]) for (const a of [0, 0.25, 0.3]) { const q = M.hicks({ system, J, m, a }), all = system === 'all'; near((system === 'special' ? 0 : k * q.y) - lambda * q.x, m); near(J - beta * q.x + (all ? a * q.y : 0), s * q.y + (all ? sigmaI * q.x : 0)); assert.ok(M.HICKS.i + q.x > 0 && M.HICKS.I + q.y > 0); }
  near(M.hicks({ system: 'special', J: 6 }).x, 0); assert.ok(M.hicks({ system: 'general', J: 6 }).x > 0); near(M.hicks({ J: 6, follow: true }).x, 0); near(M.hicks({ J: 6, follow: true }).y, M.hicks({ system: 'special', J: 6 }).y);
  const z = M.twoFlats(); near(z.special.I, z.flat.I); near(z.flat.I, 56); for (let d = 0; d <= 6; d += 0.5) near(M.twoFlats({ dJ: d }).special.I, M.twoFlats({ dJ: d }).flat.I); assert.ok(!M.twoFlats({ dJ: 6.5 }).flat.held); near(M.twoFlats({ m: 8 }).flat.I, 56); assert.ok(M.twoFlats({ m: 8 }).special.I > 56);
  assert.ok(STORY.every((x, i) => !i || x[0] >= STORY[i - 1][0]));
});

for (const it of chapter.items) test(`${it.num}: the view runs at the ends of every control`, () => {
  const V = mount(it.viz), sliders = V.controls.filter((c) => c.min !== undefined), selects = V.controls.filter((c) => c.options), start = sliders.map((c) => c.value), dead = new Set(); let n = 0;
  const reset = () => sliders.forEach((c, j) => { c.value = start[j]; });
  const all = () => { V.run(); assert.ok(V.rows().length > 1); n++; };
  const walk = (i) => { if (i < selects.length) { for (const o of selects[i].options) { selects[i].value = o; walk(i + 1); } return; }
    reset(); all(); const live = sliders.filter((c) => !c.el.hidden); live.forEach((c) => dead.add(c.label));
    for (let bits = 0; bits < 3 ** live.length; bits++) { let b = bits; live.forEach((c) => { c.value = [c.min, (start[sliders.indexOf(c)]), c.max][b % 3]; b = Math.floor(b / 3); }); all(); live.forEach((c) => c.fmt?.(c.value)); }
    for (const c of live) { reset(); for (let j = 0; j <= 40; j++) { let x = c.min + ((c.max - c.min) * j) / 40; if (Number.isInteger(c.min) && c.max - c.min > 4) x = Math.round(x); c.value = x; all(); } } };
  walk(0); assert.equal(dead.size, sliders.length, 'every slider is used'); assert.ok(n > 100);
});

test('sentences follow the state', () => {
  const [A, B, C] = chapter.items.map((it) => mount(it.viz));
  assert.match(A.run(), /\+133\*\*, to 1533.*13\.33%.*\+100\.0, investment −66\.7.*= \+400\. The change in investment takes away 4 × 66\.7 ≈ 267/s); assert.match(A.run({ 'change in government': 0 }), /Nothing has changed/); assert.match(A.run({ 'change in the money': 200, 'change in government': 100 }), /The rate has not moved/);
  assert.match(A.run({ show: 'slopes', 'investment:': 0 }), /nothing is crowded out/); assert.match(A.run({ 'investment:': 20, 'money demand: response': 2 }), /less than one unit/); near(M.perUnit({ ...M.SLOPES, h: 20 / 1.5 }).Y, 1); assert.match(A.run({ 'money demand: response': 20 / 1.5 }), /hardly changes/);
  assert.match(A.run({ show: 'rule' }), /\+400.*\n.*\+200/s); assert.match(A.run({ 'held fixed': 'real', 'what changes': 'dPi', 'expected inflation: size': 1 }), /rises by 1\.0 point:/); assert.match(A.run({ 'expected inflation: size': 0 }), /size zero/);
  assert.match(B.run(), /1200\*\*.*idle\.\nFrom 1200 at the start, money \+140: output 0\.$/s); assert.match(B.run({ 'extra government': 50 }), /1400\*\*.*money \+140: output 0; then purchases \+50: output \+200, 4\.0 per unit/s); assert.match(B.run({ 'money supply M/P': 500, 'extra government': 0 }), /above the floor/);
  assert.match(B.run({ show: 'promise' }), /0\.923\*\*, nominal rate 0\.0%/); assert.match(B.run({ 'part of': 100, 'money now': 1.06 }), /reached capacity/); assert.match(B.run({ model: 'quarters' }), /−14\.3%\*\*, inflation −10\.5%/); assert.match(B.run({ 'inflation target': 2 }), /there is no slump/); B.run({ 'inflation target': 0 });
  assert.match(B.run({ show: 'record' }), /2021.*0\.08%.*7\.32.*1\.28/s); assert.match(B.run({ place: 'ea', 'year to read': 1990 }), /1999.*The euro starts/); assert.match(B.run({ place: 'jp', 'year to read': 2018 }), /^\*\*2018\*\*: prices 0\.98 times the 2007 level\. Rate and monetary base are not quoted.*nearest quoted year, 2019: rate −0\.05%/); assert.equal(Object.keys(RECORD).length, 3);
  assert.match(C.run(), /\+24\*\*, to 124\. The rate stays at 4\.0%/); assert.match(C.run({ system: 'general' }), /goes from 4\.0% to 5\.2%/); assert.match(C.run({ 'money is supplied': true }), /letter of 1937/); assert.match(C.run({ system: 'all', 'investment also': 0.25 }), /IS is level/); assert.match(C.run({ 'investment also': 0.3 }), /slopes upward/);
  assert.match(C.run({ show: 'flat' }), /rate 1\.0%, income \+10\. Level left end: rate 2\.0%, income 0/); assert.match(C.run({ 'more money': 0 }), /same slump/); assert.match(C.run({ 'more inducement': 7 }), /left the level part/); assert.match(C.run({ show: 'story' }), /^4 of 9/);
});

test('7.10: the start stays put and the steps add up to the output shown', () => {
  const B = mount(chapter.items[1].viz), num = (t) => Number(t.replace('−', '-'));
  for (const m of [500, 560, 620, 700, 760, 900]) for (const g of [0, 5, 30, 60]) for (const f of [-1, -0.75, -0.25, 0]) {
    const s = B.run({ 'money supply M/P': m, 'extra government': g, 'lowest possible': f }); assert.deepEqual(B.stages.flatMap((x) => x.dots).filter(([x, y]) => (x === 1200 && y === 0) || (x === 620 && y === 1200)).length >= 2, true);
    const total = num(s.match(/^Output \*\*(\d+)/)[1]), sum = [...s.matchAll(/: output ([+−]?\d+)/g)].reduce((a, x) => a + num(x[1]), 0); assert.equal(1200 + sum, total, s); assert.equal(/lower floor/.test(s), f < 0);
  }
  assert.match(B.run({ 'money supply M/P': 760, 'extra government': 0, 'lowest possible': -1 }), /1280\*\*.*lower floor: output \+27; then money \+140: output \+53\./s); assert.match(B.run({ 'money supply M/P': 620, 'lowest possible': 0 }), /This is the start/);
});

test('7.10: no missing rate is drawn as zero; the slump text agrees with the sign of the gap', () => {
  const B = mount(chapter.items[1].viz); B.run({ show: 'promise', model: 'dates' });
  for (let m = 86; m <= 120; m++) for (const w of [0, 50, 100]) { const s = B.run({ 'money now': m / 100, 'part of': w }), q = M.krugman(m / 100, w / 100), dots = B.stages[2].dots; assert.equal(q.state === 'full', /no rate here/.test(s)); assert.ok(q.state !== 'full' || dots.every(([x]) => Math.abs(x - q.cap) < 1e-9)); }
  near(M.krugman(1.2, 1).cap, 1.066, 5e-4); near(M.rateFor(1, 1), -0.1474, 1e-4);
  B.run({ model: 'quarters' }); for (let p = 50; p <= 90; p++) for (let t = 0; t <= 3; t += 0.25) { const s = B.run({ 'chance that': p, 'inflation target': t }), q = M.slump(p / 100, t), g = Number(q.gap.toFixed(1)); assert.equal(/too weak/.test(s), q.bound && g < 0, s); assert.equal(/depth does not depend/.test(s), q.bound && g < 0); assert.equal(/no slump/.test(s), t >= 2); assert.ok(!/clos/.test(s)); }
  near(M.slump(0.5, 1.75).gap, 0.2, 0.05); // the gap can be positive although the real rate is above the natural rate
});

test('7.10: for Japan a rate or a base is never given for a year that is not quoted', () => {
  const B = mount(chapter.items[1].viz); B.run({ show: 'record', place: 'jp' }); for (let y = 1990; y <= 2025; y++) assert.equal(/are not quoted for this year/.test(B.run({ 'year to read': y })), !JAPAN.some((x) => x[0] === y));
});

test('7.16: the reason given fits the changes, and no rate goes from 4.0% to 4.0%', () => {
  const C = mount(chapter.items[2].viz); C.run({ system: 'general' });
  for (let j = -8; j <= 8; j += 0.5) for (let m = -10; m <= 10; m++) { const s = C.run({ inducement: j, 'quantity of money': m }), y = 2 * j + m; assert.equal(/cancel in income/.test(s), j !== 0 && y === 0, s); assert.equal(/Two things act/.test(s), j !== 0 && m !== 0 && y !== 0, s); assert.equal(/Here they cancel/.test(s), j !== 0 && m === 2 * j, s); }
  C.run({ system: 'all' }); for (let j = -8; j <= 8; j += 0.5) for (let m = -10; m <= 10; m++) for (const a of [0, 0.05, 0.15, 0.25, 0.3]) assert.doesNotMatch(C.run({ inducement: j, 'quantity of money': m, 'investment also': a }), /to 4\.0%|\*\*0\*\*, to (?!100)/);
  assert.match(C.run({ inducement: -3.5, 'quantity of money': -9, 'investment also': 0.05 }), /hardly moves from 4\.0%/);
});
