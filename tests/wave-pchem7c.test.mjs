import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/pchem/ch07c.model.shared.js';
import { DENSITY, ELLINGHAM, IRON, REACTIONS } from '../content/pchem/ch07c.data.shared.js';
import chapter from '../content/pchem/ch07-c.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b}`);
const text = (n) => { const i = chapter.items.find((x) => x.num === n); return `${i.statement} ${i.idea} ${i.caption} ${i.scope}`; };

test('7.9 the area under the heats is the change of ln K, for every pair of rows', () => {
  for (const k of Object.keys(REACTIONS)) { const r = M.table(k); for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) near(M.area(r, i, j), r[j].lnK - r[i].lnK, 0.03, `${k} ${i} ${j}`); }
  const a = M.table('nh3'); near(Math.exp(M.straight(a[0].T, a[0].lnK, a[0].H, 700) - a[4].lnK), 3.6, 0.05); near(a[4].lnK, -9.344, 0.002);
});
test('7.9 van ’t Hoff’s 12,900 cal, from the printed densities', () => {
  const a = M.ROWS[0], b = M.ROWS[9]; assert.equal(a.t, 26.7); assert.equal(b.t, 111.3); near(a.x, 0.1996, 1e-4); near(b.x, 0.9267, 1e-4); near(M.heat(a, b), 12900, 5); near(M.heat(a, b, M.R), 53.6, 0.05);
  assert.equal(M.ROWS.filter((r) => r.y === null).length, 2); assert.equal(DENSITY.length, 14); near(REACTIONS.n2o4[0][1] - M.RT, 54.6, 0.05);
  for (const r of M.ROWS.slice(0, 11)) near(r.D, M.densityOf(M.modernY(r.T), r.T), 0.05, `density ${r.t}`); for (const r of M.ROWS) if (r.y !== null) near(M.densityOf(r.y, r.T), r.D, 1e-9);
  const w = ([p, q]) => q - p; assert.ok(w(M.heatRange(M.ROWS[1], M.ROWS[2], M.R)) > 5 * w(M.heatRange(a, b, M.R)));
});
test('7.9 an invented reaction obeys the law and turns where its heat is zero', () => {
  const o = { H: 20, S: -50, C: -200 }, d = (T) => (M.ownLnK(o, T + 0.01) - M.ownLnK(o, T - 0.01)) / 0.02; for (const T of [250, 298.15, 400, 900]) near(d(T), M.ownH(o, T) / (M.R * T * T), 1e-7); near(M.turn(o), 398.15, 1e-9); assert.ok(d(380) > 0 && d(420) < 0); assert.equal(M.turn({ H: 5, S: 0, C: 0 }), null);
});
test('7.10 energies and the worked example of the recommendations', () => {
  near(M.HYD.ATP, -32.49, 1e-9); near(M.HYD.G6P, -11.6, 1e-9); near(M.HYD.CrP, -45.83, 1e-9); near(M.KINASE, -20.89, 1e-9); near(M.K2, 0.0093, 1e-4); near(M.K3, 4570, 5);
  near(M.level('G6P', 100) - M.level('ATP', 0.01), 1.94, 0.005); near(M.cellDrive(M.HYD.ATP, 9.6 / 0.56, 0.02), -49.2, 0.05); near(M.cellDrive(-30.5, 9.6 / 0.56, 0.02), -47.2, 0.05); near(M.cellDrive(-36.07, M.restRatio(-36.07, 1e-4), 1e-4), 0, 1e-9);
});
test('7.10 the pot conserves matter, runs downhill and ends at equilibrium', () => {
  for (let n = 0; n < 8; n++) {
    const on = { hydrolysis: !!(n & 1), uphill: !!(n & 2), transfer: !!(n & 4) }, film = M.pot(on), s = M.START;
    for (const c of film) { near(c.glucose + c.G6P, s.glucose + s.G6P, 1e-12); near(c.ATP + c.ADP, s.ATP + s.ADP, 1e-12); near(2 * c.ATP + c.ADP + c.G6P + c.Pi, 2 * s.ATP + s.ADP + s.G6P + s.Pi, 1e-12); assert.ok(Math.min(c.glucose, c.G6P, c.ATP, c.ADP, c.Pi) > 0); const d = M.drives(c); near(d.hydrolysis + d.uphill, d.transfer, 1e-9); }
    for (const k of Object.keys(on)) if (on[k] && !(n === 5)) near(M.drives(film.at(-1))[k], 0, 1e-3, `${n} ${k}`);
  }
  const top = (on, o) => Math.max(...M.pot(on, M.START, o).map((c) => c.G6P)) / 5e-3; assert.ok(top({ transfer: true }) > 0.999); assert.ok(top({ hydrolysis: true, uphill: true }) < 0.001);
  const all = { hydrolysis: true, uphill: true, transfer: true }; near(top(all), top(all, { n: 8000, keep: 40 }), 0.002); near(top(all), 0.25, 0.005); assert.ok(M.pot(all).at(-1).G6P / 5e-3 < 0.001);
});
test('7.16 lines and crossings against the tables', () => {
  const want = { Cu2O: 363, PbO: 574, Fe2O3: 924, FeO: 994, Cr2O3: 1522, SiO2: 1941, TiO2: 2039, MgO: 2119, Al2O3: 2308 }; for (const [k, t] of Object.entries(want)) { const c = M.crossings((T) => M.oxide('CO', T) - M.oxide(k, T)); assert.equal(c.length, 1); near(c[0], t, 2, k); near(M.vantage(k, 1), c[0], 1e-9); }
  near(M.crossings((T) => M.oxide('CO', T) - M.oxide('CO2', T))[0], 973, 1); near(M.oxide('SiO2', 1500), -643.7, 0.5); near(M.oxide('MgO', 1500), -845.5, 0.5); near(M.oxide('TiO2', 1000), -762.4, 0.5);
  near(M.vantage('Cr2O3', 1e-3), 1140, 1); near(M.restCO('Cr2O3', M.vantage('Cr2O3', 1e-3)), 1e-3, 1e-9); assert.equal(M.oxide('Cu2O', 2100), null); for (const T of [298.15, 1000, 2400]) assert.ok(M.oxide('Al2O3', T) < M.oxide('Cr2O3', T)); for (const T of [298.15, 1500, 2000]) assert.ok(M.reducer('carbon', T) < M.oxide('Cu2O', T));
  for (const p of Object.values(ELLINGHAM)) for (let i = 1; i < p.length; i++) assert.ok(p[i][0] > p[i - 1][0]);
});
test('7.16 iron in CO gas: borders are balances', () => {
  const i = IRON.T.indexOf(1000), K = Math.exp((IRON.CO[i] + IRON.wustite[i] - IRON.CO2[i]) / (M.R * 1000)); near(M.border('wustite', 'iron', 1000), 1 / (1 + K), 1e-9); near(100 * M.border('wustite', 'iron', 1000), 61.2, 0.05); near(M.TRIPLE, 889, 1);
  for (const T of [600, 750, 900, 950, 1200, 1400]) for (const [a, b] of T > M.TRIPLE ? [['hematite', 'magnetite'], ['magnetite', 'wustite'], ['wustite', 'iron']] : [['hematite', 'magnetite'], ['magnetite', 'iron']]) { const x = M.border(a, b, T); assert.equal(M.ironIn(x * 1.001, T), b); assert.equal(M.ironIn(x * 0.999, T), a); }
  for (const T of [700, 1000, 1300]) { const s = M.soot(T), g = M.oxide('CO', T) - M.oxide('CO2', T); near((s * s) / (1 - s), Math.exp(-g / (M.R * T)), 0.08 * Math.exp(-g / (M.R * T))); }
});

/** A stand-in for the page: controls with values, stages that accept every call, the readout as text. */
function open(viz) {
  const ctl = [], stages = []; let draw, read; const stage = () => { const s = new Proxy({ el: { style: {} }, width: 340, height: 330, yr: [0, 1], X: (x) => x, Y: (y) => -y / 3, inv: (x, y) => [x, y] }, { get: (t, k) => (k in t ? t[k] : (...a) => { if (['dot', 'line', 'text', 'setView'].includes(k)) for (const x of a.flat()) if (typeof x === 'number') assert.ok(Number.isFinite(x), `${String(k)} ${a}`); return s; }) }); stages.push(s); return s; };
  const add = (type) => (label, a, b, c) => { const o = type === 'select' ? { type, label, options: a.map((q) => q.value ?? q), value: b } : type === 'toggle' ? { type, label, options: [true, false], value: a } : { type, label, options: [a, c, b], value: c }; o.el = {}; o.set = (x) => { o.value = x; }; ctl.push(o); return o; };
  const v = { stage, select: add('select'), slider: add('slider'), toggle: add('toggle'), button: (l, f) => { const e = { press: f }; ctl.push({ type: 'button', label: l, el: e }); return e; }, legend: (rows) => assert.ok(rows.every((r) => r[0] && r[1])), render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, onCleanup() {}, shareState() {} };
  viz(v); return { ctl, text: () => { draw(); return read(); } };
}
test('every combination of ends and defaults gives a short, finite readout', () => {
  for (const it of chapter.items) {
    const p = open(it.viz), used = (c) => c.type !== 'button' && !(c.el.hidden ?? false); let count = 0;
    for (const m of p.ctl[0].options) { p.ctl[0].value = m; p.text(); const live = p.ctl.slice(1).filter(used), go = (k) => { if (k === live.length) { const s = p.text(); count++; assert.ok(s && !/NaN|undefined|null|Infinity/.test(s), s); assert.ok(s.length < 330, `${s.length} ${s}`); return; } const keep = live[k].value; for (const o of live[k].options) { live[k].value = o; go(k + 1); } live[k].value = keep; }; go(0); }
    assert.ok(count > 20, `${it.num} ${count}`);
  }
});
test('numbers quoted in the text', () => {
  for (const s of ['12,900 cal', '3.6 times', '54.6 kJ/mol', '398 K']) assert.ok(text('7.9').includes(s), s);
  for (const s of ['+1.94', '−49.2', '−47.2']) assert.ok(text('7.10').includes(s), s); for (const s of ['1,523', '1,140', '61.2%', '889 K', '973 K']) assert.ok(text('7.16').includes(s), s);
});
