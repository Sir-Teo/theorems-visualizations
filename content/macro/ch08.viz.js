// Visualizations for MACRO 8.1 to 8.4. Models: ch08a.model.shared.js; data: ch08.data.shared.js.
import * as M from './ch08a.model.shared.js';
import { PEAKS, US, VINTAGES } from './ch08.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 350, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean)); // v.legend itself skips a redraw when the content is the same
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const signed = (x, d = 1) => { const s = fixed(x, d); return Number(s.replace('−', '-')) > 0 ? `+${s}` : s; };
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
const whole = (x) => signed(x, 0);
const spot = (s, x, y) => s.dot(x, y, { color: 'gold', r: 7 });

/* ── 8.1 ── */
const EXTRA = { none: 'nothing', debt: 'old debts', wealth: 'money is wealth', falling: 'prices expected to move' };

export function demandViz(v) {
  const mode = v.select('show', [{ value: 'trace', label: 'trace the curve' }, { value: 'rescue', label: 'can lower prices rescue output?' }, { value: 'quantity', label: 'against the quantity theory' }], 'trace');
  let low = 0.7, high = 1.6; const seen = (p) => { low = Math.min(low, p); high = Math.max(high, p); };
  const P = v.slider('price level P', 0.4, 2, 0.8, { step: 0.01, decimals: 2, onChange: (p) => seen(typeof p === 'number' ? p : P.value) }), money = v.slider('money supply M (in money)', 300, 700, 500, { step: 10, int: true });
  const all = v.button('draw the whole curve', () => { low = 0.4; high = 2; }), clear = v.button('start the trace anew', () => { low = P.value; high = P.value; });
  const spend = v.slider('fixed spending A', 300, 600, 450, { step: 10, int: true }), extra = v.select('add to the model', Object.entries(EXTRA).map(([value, label]) => ({ value, label })), 'none');
  const debt = v.slider('debt weight D', 20, 600, 100, { step: 20, int: true }), wealth = v.slider('share w of real money that is spent', 0.01, 0.1, 0.05, { step: 0.01, decimals: 2 }), expect = v.slider('expected inflation (points)', -8, 4, -5, { step: 0.5, fmt: (x) => signed(x, 1) });
  const blind = v.toggle('investment ignores the rate', false), P2 = v.slider('try a price level P', 0.4, 2, 1, { step: 0.01, decimals: 2 });
  const h = v.slider('response h of money demand to the rate', 1, 50, 20, { step: 1, int: true }), P3 = v.slider('new price level P', 0.5, 2, 0.8, { step: 0.01, decimals: 2 });

  const A = panel(v, 'Goods market (IS) and money market (LM)', { x: [850, 2320], y: [-0.7, 18], xticks: [1000, 1400, 1800, 2200], xlabel: 'output Y', ylabel: 'interest rate (%)' }), B = panel(v, 'Aggregate demand', { x: [850, 2320], y: [0.3, 2.1], xticks: [1000, 1400, 1800, 2200], xlabel: 'output Y', ylabel: 'price level P' });
  const C = panel(v, 'Demand after spending has changed', { x: [600, 2420], y: [0.3, 2.1], xlabel: 'output Y', ylabel: 'price level P', weight: 1.2 }), N = panel(v, 'Which price level gives 1400?', { x: [295, 605], y: [0, 2.1], xlabel: 'fixed spending A', ylabel: 'price level needed' });
  const Q = panel(v, 'Two demand curves', { x: [650, 2850], y: [0.45, 2.05], xlabel: 'output Y', ylabel: 'price level P' }), S = panel(v, 'Money spent on output, P × Y', { x: [0.45, 2.05], y: [900, 2900], xlabel: 'price level P', ylabel: 'P × Y' });
  const grip = B.handle(1566, 0.8, { color: 'gold', r: 8, constrain: (x, y) => { const p = Math.round(100 * Math.min(2, Math.max(0.4, y))) / 100; return [M.demand(p, { M: money.value }).Y, p]; } }); grip.onDrag = () => { if (grip.dragging) { P.set(grip.y); seen(grip.y); } };
  const legend = legends(v); let read = '';
  v.shareState('traced', { get: () => [low, high], validate: (d) => Array.isArray(d) && d.length === 2 && d.every((q) => q >= 0.4 && q <= 2) && d[0] <= d[1], set: (d) => { [low, high] = d; } });
  const curve = (s, o, a, b, style) => s.path(seq(1 / b, 1 / a, 160, (x) => [M.demand(1 / x, o).Y, 1 / x]), style);

  const trace = () => {
    const p = P.value, m = money.value, o = { M: m }, d = M.demand(p, o), lm = (q, mm) => (y) => Math.max(0, (0.5 * y - mm / q) / 20), I = 300 - 20 * d.i, moved = m !== 500; seen(p);
    legend([['blue', 'IS: goods market in balance'], ['orange', p !== 1 || moved ? 'LM: money market, at the start (dashed) and now' : 'LM: money market in balance'], ['purple', moved ? 'demand curve you traced; dashed with M = 500' : 'demand curve you have traced'], ['ink', 'start: P = 1, M = 500 (ring)', { dot: true }], ['gold', 'both markets in balance now', { dot: true }]]);
    A.fn((y) => (550 - 0.25 * y) / 20, { color: 'blue', width: 3 }); if (p !== 1 || moved) A.fn(lm(1, 500), { color: 'orange', width: 1.5, dash: true }); A.fn(lm(p, m), { color: 'orange', width: 3, n: 400 }); A.dot(1400, 10, { color: 'ink', hollow: true, r: 6 }); spot(A, d.Y, d.i);
    if (moved) curve(B, {}, 0.4, 2, { color: 'purple', width: 1.5, dash: true }); curve(B, o, low, high, { color: 'purple', width: 3.5 }); B.dot(1400, 1, { color: 'ink', hollow: true, r: 6 }); if (!grip.dragging) grip.set(d.Y, p);
    read = `At P = ${p.toFixed(2)} the money supply of ${m} buys as much as ${fixed(m / p, 0)} did at P = 1. The rate is ${fixed(d.i, 1)}%, investment **${fixed(I, 0)}** (start: 100), output **${fixed(d.Y, 0)}** (start: 1400).${d.held ? '\nThe rate is at zero and cannot fall. From here a lower P adds nothing: the curve is vertical.' : ''}`;
  };
  const options = () => ({ A: spend.value, b: blind.value ? 0 : 20, D: extra.value === 'debt' ? debt.value : 0, w: extra.value === 'wealth' ? wealth.value : 0, e: extra.value === 'falling' ? expect.value : 0 });
  const rescue = () => {
    const o = options(), p = P2.value, d = M.demand(p, o), r = M.pricesFor(M.FULL, o), ys = seq(0.4, 2, 60, (q) => M.demand(q, o).Y), lo = Math.max(0, Math.min(800, ...ys) - 120), hi = Math.max(1600, ...ys) + 120, off = d.Y <= 0;
    const bad = [], good = [], bars = []; for (let a = 300; a <= 600; a += 2) { const q = M.pricesFor(M.FULL, { ...o, A: a }); if (q.all) bars.push([a, q.all]); else if (!q.at.length) bad.push(a); for (const z of q.at) if (z <= 2.1) good.push([a, z]); }
    const zero = seq(0.4, 2, 160, (q) => q).filter((q) => M.demand(q, o).held);
    legend([['purple', 'demand curve now'], ['muted', 'demand curve at the start (A = 550)', { dash: true }], ['green', 'output 1400, and the price levels that give it'], zero.length > 1 && ['orange', 'here the rate is stuck at zero'], bad.length > 0 && ['red', 'no price level gives 1400', { area: true }], ['gold', off ? 'your spending A' : 'your price level and spending', { dot: true }]]);
    C.setView([lo, hi], [0.3, 2.1]); C.vline(M.FULL, { color: 'green', width: 2 }); curve(C, {}, 0.4, 2, { color: 'muted', dash: true, width: 2 }); if (zero.length > 1) curve(C, o, zero[0], zero.at(-1), { color: 'orange', width: 9, alpha: 0.45 }); curve(C, o, 0.4, 2, { color: 'purple', width: 3.5 }); if (!off) spot(C, d.Y, p);
    for (const a of bad) N.rect(a - 1, 0, a + 1, 2.1, { fill: 'red', fillAlpha: 0.16, stroke: false }); N.dots(good, { color: 'green', r: 2.5 }); for (const [a, [x, y]] of bars) N.line(a, x, a, Math.min(y, 2.1), { color: 'green', width: 4 }); N.vline(o.A, { color: 'gold', dash: true, width: 1.5 }); if (!off) spot(N, o.A, p);
    const [least, most, limit] = M.reach(o), at = r.at.map((q) => q.toFixed(q < 0.1 ? 3 : 2)), where = `At P = ${p.toFixed(2)} ${off ? 'spending has collapsed: the model gives no positive output and no longer applies' : `output is **${fixed(d.Y, 0)}**, ${Math.abs(d.Y - 1400) < 0.5 ? 'the old level' : `${fixed(Math.abs(d.Y - 1400), 0)} ${d.Y < 1400 ? 'short of' : 'above'} 1400`}`}${!off && d.held ? ', with the rate at zero' : ''}.`;
    read = `${where}\n${r.all ? (r.all[0] === 0 && r.all[1] === Infinity ? 'Every price level gives 1400: output does not depend on P.' : r.all[0] === 0 ? `Every price level up to ${r.all[1].toFixed(2)} gives 1400, and no price level gives more.` : `Every price level from ${r.all[0].toFixed(2)} upwards gives 1400.`) : at.length ? `1400 needs **P ≈ ${at.join('** or **P ≈ ')}**${r.at.some((q) => q < 0.4 || q > 2) ? ' (the slider covers 0.40 to 2.00)' : ''}.` : least > 1400 ? `**No price level** gives 1400: output is always ${least === most ? fixed(least, 0) : `above ${fixed(least, 0)}`}.` : `**No price level** gives 1400. ${limit ? `Output stays below ${fixed(most, 0)}, however high P is` : `The most any P can bring is ${fixed(most, 0)}`}.`}`;
  };
  const quantity = () => {
    const hh = h.value, o = { h: hh, M: M.moneyFor(hh) }, p = P3.value, d = M.demand(p, o), el = -M.elasticity(hh), qt = 1400 / p;
    legend([['purple', 'demand curve from IS–LM'], ['teal', 'quantity theory: P × Y stays at 1400'], ['ink', 'start (ring)', { dot: true }], ['gold', 'your price level', { dot: true }]]);
    Q.path(seq(0.5, 2, 90, (q) => [1400 / q, q]), { color: 'teal', width: 3 }); curve(Q, o, 0.5, 2, { color: 'purple', width: 3.5 }); Q.dot(1400, 1, { color: 'ink', hollow: true, r: 6 }); spot(Q, d.Y, p);
    S.line(0.5, 1400, 2, 1400, { color: 'teal', width: 3 }); S.path(seq(0.5, 2, 120, (q) => [q, q * M.demand(q, o).Y]), { color: 'purple', width: 3.5 }); S.dot(1, 1400, { color: 'ink', hollow: true, r: 6 }); spot(S, p, p * d.Y);
    read = `P from 1 to ${p.toFixed(2)}: output 1400 → **${fixed(d.Y, 0)}** (quantity theory: ${fixed(qt, 0)}), money spent 1400 → **${fixed(p * d.Y, 0)}**.${d.held ? ' The rate is at zero here.' : ''}\nNear P = 1, a price level lower by 1% raises output by ${el.toFixed(2)}%. In the quantity theory it is 1%.`;
  };
  v.render(() => {
    const m = mode.value, x = extra.value; vis([P, money, all, clear], m === 'trace'); vis([spend, extra, blind, P2], m === 'rescue'); vis([debt], m === 'rescue' && x === 'debt'); vis([wealth], m === 'rescue' && x === 'wealth'); vis([expect], m === 'rescue' && x === 'falling' && !blind.value); vis([h, P3], m === 'quantity');
    [A, B].forEach((s) => show(s, m === 'trace')); [C, N].forEach((s) => show(s, m === 'rescue')); [Q, S].forEach((s) => show(s, m === 'quantity')); ({ trace, rescue, quantity })[m]();
  });
  v.readout(() => read);
}

/* ── 8.2 ── */
const FIRST = M.quarter(US, '1949Q1'), LAST = US.gdp.length - 1;
/** Round tick values inside [lo, hi]; for a wide logarithmic range a 1–2–5 list. */
const marks = (lo, hi) => { if (hi / lo > 3) return [2, 3, 5, 10, 20].filter((q) => q >= lo && q <= hi); const raw = (hi - lo) / 4, ten = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map((q) => q * ten).find((q) => q >= raw), out = []; for (let j = Math.ceil(lo / step); j * step <= hi; j++) out.push(+(j * step).toFixed(3)); return out; };

export function potentialViz(v) {
  const mode = v.select('show', [{ value: 'shift', label: 'push demand' }, { value: 'record', label: 'actual and potential' }, { value: 'revised', label: 'the line is revised' }], 'shift');
  const m = v.slider('change of money (%)', -30, 50, 20, { step: 5, int: true, fmt: whole }), pass = v.slider('part of a price change that wages follow (%)', 0, 100, 100, { step: 5, int: true }), a = v.slider('technology (%)', -20, 20, 0, { step: 5, int: true, fmt: whole }), k = v.slider('capital (%)', -20, 20, 0, { step: 5, int: true, fmt: whole }), l = v.slider('labour at its normal level (%)', -20, 20, 0, { step: 5, int: true, fmt: whole });
  const at = v.slider('quarter', FIRST, LAST, M.quarter(US, '2009Q2'), { step: 1, int: true, fmt: (i) => M.nameOf(US, Math.round(i)) }), span = v.slider('years shown', 10, 78, 78, { step: 1, int: true });
  const jumps = ['1966Q1', '1982Q4', '2009Q2', '2020Q2'].map((q) => v.button(q, () => at.set(M.quarter(US, q))));
  const which = v.select('estimate published in', [{ value: '2007', label: '2007' }, { value: '2009', label: '2009' }, { value: '2014', label: '2014' }, { value: 'now', label: '2026' }], '2007'), j = v.slider('quarter to read', 0, 47, 17, { step: 1, int: true, fmt: (i) => M.nameOf(US, M.quarter(US, '2005Q1') + Math.round(i)) });
  const A = panel(v, 'Demand and long-run supply', { x: [70, 130], y: [60, 160], xlabel: 'output (start = 100)', ylabel: 'price level (start = 100)', weight: 1.1 }), W = panel(v, 'What became of each quantity', { x: [0, 190], y: [0, 6], yticks: [], xticks: [0, 50, 100, 150], xlabel: 'start = 100', gutter: { l: 92 } });
  const R = panel(v, 'Real GDP of the United States', { x: [1949, 2027], y: [1.8, 26], ylog: true, ylabel: 'trillions of 2017 dollars (log scale)', height: 300, full: true }), G = panel(v, 'Output gap: actual against potential', { x: [1949, 2027], y: [-10, 8], ylabel: '% of potential', height: 210, full: true });
  const L = panel(v, 'Growth since 2005', { x: [2005, 2017.4], y: [98, 139], xticks: [2005, 2008, 2011, 2014, 2017], ylabel: '2005Q1 = 100 (cut axis)', height: 370, weight: 1.35 }), D = panel(v, 'Change of the gap since 2005Q1', { x: [2005, 2017.4], y: [-12, 3], xticks: [2005, 2008, 2011, 2014, 2017], ylabel: '% of potential', height: 370 });
  const legend = legends(v); let read = '';
  const shift = () => {
    const f = { a: 1 + a.value / 100, k: 1 + k.value / 100, l: 1 + l.value / 100, pass: pass.value / 100 }, mm = 1 + m.value / 100, q = M.supply({ ...f, m: mm }), sticky = pass.value < 100, same = !a.value && !k.value && !l.value, Y = 100 * q.y, p = 100 * q.p, star = 100 * q.star, x = [Math.min(70, Y - 8, star - 8), Math.max(130, Y + 8, star + 8)], y = [Math.min(60, p - 10), Math.max(160, p + 12)];
    legend([['purple', m.value ? 'demand, before (dashed) and now' : 'demand: P × Y fixed by money'], ['green', same ? 'potential output Y*' : 'potential output Y*, before (dashed) and now'], sticky && ['orange', 'output for other amounts of money'], ['ink', 'start (ring)', { dot: true }], ['gold', 'the economy now', { dot: true }], ['teal', 'each quantity now (dashed: start)', { area: true }]]);
    A.setView(x, y); const ad = (c) => (z) => (10000 * c) / z; if (m.value) A.fn(ad(1), { color: 'purple', dash: true, width: 1.5 }); A.fn(ad(mm), { color: 'purple', width: 3 }); if (!same) A.vline(100, { color: 'green', dash: true, width: 1.5 }); A.vline(star, { color: 'green', width: 4 });
    if (sticky) A.path(seq(0.45, 2.2, 90, (c) => { const z = M.supply({ ...f, m: c }); return [100 * z.y, 100 * z.p]; }), { color: 'orange', width: 3 }); A.dot(100, 100, { color: 'ink', hollow: true, r: 6 }); spot(A, Y, p);
    const rows = [['money', mm], ['prices', q.p], ['money wage', q.W], ['real wage', q.real], ['hours', q.hours], ['output', q.y]];
    W.vline(100, { color: 'muted', width: 1.5, dash: true }); rows.forEach(([, z], i) => { const y0 = 5 - i; W.rect(0, y0 + 0.2, 100 * z, y0 + 0.8, { fill: 'teal', fillAlpha: 0.65, stroke: false }); W.text(fixed(100 * z, 1), 100 * z, y0 + 0.5, { size: 13, weight: 700, align: 'right', baseline: 'middle', dx: -6 }); });
    W.setTicks(undefined, rows.map(([name], i) => [5.5 - i, name]));
    const away = 100 * (q.y / q.star - 1);
    read = `Potential output ${fixed(star, 1)}, output **${fixed(Y, 1)}**, prices **${fixed(p, 1)}** (start = 100).\n${!sticky ? `Wages follow prices fully. Only technology, capital and labour can move output; money moves prices${m.value ? '' : ' (try it)'}.` : m.value === 0 ? 'Money has not changed, so slow wages make no difference yet. Now change money.' : `${pass.value ? `Wages follow only ${pass.value}% of the price change.` : 'Money wages do not follow prices at all.'} Work has become ${away > 0 ? 'cheaper' : 'dearer'} for firms, and output stands **${fixed(Math.abs(away), 1)}% ${away > 0 ? 'above' : 'below'}** potential.`}`;
  };
  const above = (() => { let n = 0, all = 0; for (let i = FIRST; i <= LAST; i++) { all++; if (M.gap(US, i) > 0) n++; } return (100 * n) / all; })();
  const record = () => {
    const i = Math.round(at.value), t = M.timeOf(US, i), w = span.value, c = Math.min(2027 - w / 2, Math.max(1949 + w / 2, t)), x = [c - w / 2, c + w / 2], rows = []; for (let q = FIRST; q <= LAST; q++) { const z = M.timeOf(US, q); if (z >= x[0] - 0.3 && z <= x[1] + 0.3) rows.push([z, US.gdp[q] / 1000, US.potential[q] / 1000, M.gap(US, q)]); }
    const v2 = rows.flatMap((r) => [r[1], r[2]]), lo = Math.min(...v2) * 0.97, hi = Math.max(...v2) * 1.03; R.setView(x, [lo, hi]); R.setTicks(undefined, marks(lo, hi)); G.setView(x, [-10, 8]);
    legend([['blue', 'actual output'], ['green', 'potential output, CBO estimate of 2026'], ['orange', 'output gap'], ['gold', 'quarter read below', { dash: true }]]);
    for (const s of [R, G]) s.vline(t, { color: 'gold', dash: true, width: 2 }); R.path(rows.map((r) => [r[0], r[2]]), { color: 'green', width: 2.5 }); R.path(rows.map((r) => [r[0], r[1]]), { color: 'blue', width: 2 });
    const wide = 0.105; for (const r of rows) G.rect(r[0] - wide, 0, r[0] + wide, r[3], { fill: 'orange', fillAlpha: 0.75, stroke: false }); G.hline(0, { color: 'green', width: 2 }); const g = M.gap(US, i); G.dot(t, g, { color: 'gold', r: 5 });
    read = `${M.nameOf(US, i)}: actual output ${fixed(US.gdp[i] / 1000, 2)}, potential ${fixed(US.potential[i] / 1000, 2)} trillion dollars; gap **${signed(g, 1)}%**.\nOutput stood above the estimated potential in ${fixed(above, 0)}% of all quarters since 1949. The line is no ceiling.`;
  };
  const revised = () => {
    const w = which.value, i = Math.round(j.value), z = M.quarter(US, '2005Q1'), r = M.since2005(US, VINTAGES, w, i), t = M.timeOf(US, z + i), line = (q, key) => Array.from({ length: 48 }, (_, n) => [M.timeOf(US, z + n), M.since2005(US, VINTAGES, q, n)[key]]), rest = ['2007', '2009', '2014', 'now'].filter((q) => q !== w), year = w === 'now' ? 2026 : Number(w);
    legend([['blue', 'actual output'], ['green', `potential, estimate of ${w === 'now' ? 'December 2026' : `February ${w}`}`], ['muted', 'the other three estimates'], ['orange', 'change of the gap with this estimate'], ['gold', 'quarter read below', { dash: true }]]);
    for (const s of [L, D]) s.vline(t, { color: 'gold', dash: true, width: 2 }); D.hline(0, { color: 'green', width: 2 });
    for (const q of rest) { L.path(line(q, 'potential'), { color: 'muted', width: 1.5 }); D.path(line(q, 'change'), { color: 'muted', width: 1.5 }); }
    L.path(line(w, 'potential'), { color: 'green', width: 3.5 }); L.path(line(w, 'actual'), { color: 'blue', width: 3 }); D.path(line(w, 'change'), { color: 'orange', width: 3.5 }); L.dot(t, r.potential, { color: 'green', r: 5 }); L.dot(t, r.actual, { color: 'blue', r: 5 }); D.dot(t, r.change, { color: 'gold', r: 6 });
    const forecast = w !== 'now' && t > year + 0.0; read = i === 0 ? '2005Q1 is the base: every estimate is set to 100 here, so nothing can be compared yet. Move the quarter.' : `${M.nameOf(US, z + i)}: since 2005Q1 actual output grew ${fixed(r.actual - 100, 1)}%, potential **${fixed(r.potential - 100, 1)}%** by the estimate of ${year}${forecast ? ' (then a forecast)' : ''}.\nSo output ${r.change < 0 ? 'lost' : 'gained'} **${fixed(Math.abs(r.change), 1)}%** against potential since 2005Q1; the estimates of 2007, 2009, 2014 and 2026 say ${['2007', '2009', '2014', 'now'].map((q) => signed(M.since2005(US, VINTAGES, q, i).change, 1)).join(', ')}.`;
  };
  v.render(() => {
    const q = mode.value; vis([m, pass, a, k, l], q === 'shift'); vis([at, span, ...jumps], q === 'record'); vis([which, j], q === 'revised');
    [A, W].forEach((s) => show(s, q === 'shift')); [R, G].forEach((s) => show(s, q === 'record')); [L, D].forEach((s) => show(s, q === 'revised')); ({ shift, record, revised })[q]();
  });
  v.readout(() => read);
}

/* ── 8.3 ── */
const FIRMS = 20, MONTHLY = { regular: 0.118, posted: 0.205 };
const slopeText = (k) => (k === Infinity ? 'vertical' : k === 0 ? 'flat' : `slope ${k.toFixed(k < 0.1 ? 3 : 2)}`);

export function supplyViz(v) {
  const mode = v.select('show', [{ value: 'firms', label: 'twenty firms' }, { value: 'map', label: 'what makes it flat' }, { value: 'time', label: 'two theories in time' }], 'firms');
  const s = v.slider('share s of firms with prices fixed in advance (%)', 0, 100, 50, { step: 5, int: true }), a = v.slider('response a of the wanted price to output', 0.05, 1, 0.5, { step: 0.05, decimals: 2 });
  const m = v.slider('nominal spending changes by (%)', -10, 10, 10, { step: 1, int: true, fmt: whole }), known = v.slider('part of it that was expected (%)', 0, 100, 0, { step: 10, int: true });
  const months = v.slider('length of the short run (months)', 1, 12, 3, { step: 1, int: true }); let kept = [25, 0.1]; const keep = v.button('remember this pair', () => { kept = [s.value, a.value]; });
  const l = v.slider('share of firms that act each quarter (%)', 5, 90, 25, { step: 5, int: true }), aa = v.slider('response a of the wanted price', 0.05, 1, 0.1, { step: 0.05, decimals: 2 }), mm = v.slider('nominal spending changes for good by (%)', -10, 10, -10, { step: 1, int: true, fmt: whole }), ahead = v.slider('announced and believed (quarters ahead)', 0, 8, 0, { step: 1, int: true });
  const F = panel(v, 'Prices of twenty firms', { x: [0.3, FIRMS + 0.7], y: [-11.5, 11.5], xticks: [1, 5, 10, 15, 20], xlabel: 'firm', ylabel: 'price change (%)', weight: 1.3, height: 370 }), A = panel(v, 'Short-run supply', { x: [-11.5, 11.5], y: [-11.5, 11.5], xlabel: 'output against potential (%)', ylabel: 'price level (%)', height: 370 });
  const H = panel(v, 'How much of a push ends in output', { x: [0, 1.05], y: [0, 1.04], xticks: [0, [0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, '100%']], xlabel: 'share s of fixed prices', ylabel: 'response a', height: 400, weight: 1.3 }), B = panel(v, 'The curves of two pairs', { x: [-11.5, 11.5], y: [-11.5, 11.5], xlabel: 'output against potential (%)', ylabel: 'price level (%)', height: 400 });
  const I = panel(v, 'Inflation', { x: [-1, 24], y: [-1, 0.2], xlabel: 'quarters after the change', ylabel: '% in the quarter', height: 360 }), O = panel(v, 'Output', { x: [-1, 24], y: [-11, 2], xlabel: 'quarters after the change', ylabel: '% against potential', height: 360 });
  const grip = H.handle(0.5, 0.5, { color: 'gold', r: 9, constrain: (x, y) => [Math.round(20 * Math.min(1, Math.max(0, x))) / 20, Math.round(20 * Math.min(1, Math.max(0.05, y))) / 20] }); grip.onDrag = () => { if (grip.dragging) { s.set(Math.round(100 * grip.x)); a.set(grip.y); } };
  const legend = legends(v); let read = '';
  v.shareState('remembered pair', { get: () => kept, validate: (d) => Array.isArray(d) && d.length === 2 && d[0] >= 0 && d[0] <= 100 && d[1] >= 0.05 && d[1] <= 1, set: (d) => { kept = d; } });
  const supplyLine = (st, k, pe, style) => { if (k === Infinity) st.vline(0, style); else st.fn((y) => pe + k * y, style); };

  const firms = () => {
    const n = Math.round((FIRMS * s.value) / 100), o = { s: s.value / 100, a: a.value, m: m.value, known: known.value / 100 }, r = M.push(o), some = n > 0, free = n < FIRMS;
    legend([some && ['muted', 'firm with a price fixed in advance'], free && ['blue', 'firm that sets its price now'], ['teal', 'average: the price level'], ['purple', 'demand, before (dashed) and now'], r.slope === Infinity ? ['orange', 'short-run supply (vertical, on potential output)'] : ['orange', 'short-run supply'], r.slope !== Infinity && ['green', 'potential output'], ['ink', 'before (ring)', { dot: true }], ['gold', 'the economy now', { dot: true }]]);
    F.hline(0, { color: 'grid', width: 1.5 }); for (let i = 1; i <= FIRMS; i++) { const fix = i <= n, z = fix ? r.pe : r.wish, c = fix ? 'muted' : 'blue'; F.rect(i - 0.3, 0, i + 0.3, z, { fill: c, fillAlpha: 0.55, stroke: false }); F.line(i - 0.38, z, i + 0.38, z, { color: c, width: 4 }); } F.hline(r.p, { color: 'teal', width: 3 });
    if (r.slope !== Infinity) A.vline(0, { color: 'green', width: 2.5 }); A.fn((y) => -y, { color: 'purple', dash: true, width: 1.5 }); A.fn((y) => o.m - y, { color: 'purple', width: 3 }); supplyLine(A, r.slope, r.pe, { color: 'orange', width: 3.5 }); A.dot(0, 0, { color: 'ink', hollow: true, r: 5 }); spot(A, r.y, r.p);
    const who = !free ? 'All prices were fixed in advance.' : !some ? 'Nobody’s price was fixed in advance.' : `${count(n, 'firm')} fixed ${n === 1 ? 'its price' : 'their prices'} in advance; ${FIRMS - n === 1 ? 'the other one now changes its price' : `the other ${FIRMS - n} now change theirs`} by ${signed(r.wish, 1)}%.`;
    read = `${who} The price level moves by **${signed(r.p, 1)}%**, output by **${signed(r.y, 1)}%** (${slopeText(r.slope)}).\n${!o.m ? 'Spending has not changed, so nobody wants another price.' : o.known === 1 ? 'The change was fully expected and is already in every fixed price: output stays put, however many prices are fixed.' : !some ? 'All firms follow demand, so output stays at potential.' : o.known > 0 ? `Only the unexpected part, ${signed(o.m * (1 - o.known), 1)}%, can move output.` : !free ? 'Output takes the whole push.' : `Of the push, output takes ${fixed(100 * M.realShare(o.s, o.a), 0)}%.`}`;
  };
  const map = () => {
    const S = s.value / 100, al = a.value, n = months.value, k = M.slopeOf(S, al), [ks, ka] = kept, k2 = M.slopeOf(ks / 100, ka), reg = (1 - MONTHLY.regular) ** n, post = (1 - MONTHLY.posted) ** n, same = k === k2 || Math.abs(k - k2) < 1e-9, alike = ks === s.value && ka === al;
    legend([['blue', 'share of the push that ends in output', { area: true }], ['gold', 'your pair (s, a)'], ['pink', 'the pair you remembered'], ['ink', `US regular prices unchanged after ${count(n, 'month')}`], ['ink', 'the same, with sales counted', { dash: true }], ['purple', 'demand after a push of 10%']]);
    H.heat((x, y) => (x <= 1 && y <= 1 && y > 0.001 ? M.realShare(x, y) : NaN), { range: [0, 1], cmap: 'theme', color: 'blue', key: 'share', res: 2, rect: [0, 0, 1, 1] }); H.clip(() => H.contour((x, y) => M.realShare(Math.min(1, x), Math.max(0.002, y)), [0.25, 0.5, 0.75, 0.9], { color: 'ink', width: 1.2 }), [0, 1], [0, 1]);
    H.vline(reg, { color: 'ink', width: 2.5 }); H.vline(post, { color: 'ink', width: 2.5, dash: true }); for (const [z, y] of [[0.25, 0.8], [0.5, 0.65], [0.75, 0.55], [0.9, 0.7]]) H.text(`${100 * z}%`, (z * y) / (1 - z + z * y), y, { size: 12, align: 'center', baseline: 'middle', plate: true }); H.dot(ks / 100, ka, { color: 'pink', r: 7 }); if (!grip.dragging) grip.set(S, al);
    B.fn((y) => 10 - y, { color: 'purple', width: 2.5 }); supplyLine(B, k2, 0, { color: 'pink', width: 7, alpha: 0.55 }); supplyLine(B, k, 0, { color: 'gold', width: 3 }); const p2 = M.push({ s: ks / 100, a: ka, m: 10 }), p1 = M.push({ s: S, a: al, m: 10 }); B.dot(p2.y, p2.p, { color: 'pink', r: 7 }); B.dot(p1.y, p1.p, { color: 'gold', r: 6 });
    read = `Yours: ${s.value}% fixed, a = ${al.toFixed(2)}, ${slopeText(k)}, **${fixed(100 * M.realShare(S, al), 0)}%** of a push ends in output. Remembered: ${ks}%, a = ${ka.toFixed(2)}, ${slopeText(k2)}, ${fixed(100 * M.realShare(ks / 100, ka), 0)}%.${alike ? ' It is the same pair.' : same ? ' **Two different economies, one curve.**' : ''}\nAfter ${count(n, 'month')}, ${fixed(100 * reg, 0)}% of regular US prices stand unchanged, or ${fixed(100 * post, 0)}% if sales count as changes.`;
  };
  const time = () => {
    const q = ahead.value, g = mm.value, long = M.overTime({ l: l.value / 100, a: aa.value, m: g, ahead: q, last: 200 }), rows = long.filter((r) => r.t <= 24), pk = M.peakOf(long, 'price'), ik = M.peakOf(long, 'info'), box = (key) => { const z = rows.flatMap((r) => [r.price[key], r.info[key]]), lo = Math.min(0, ...z), hi = Math.max(0, ...z), pad = Math.max(0.05, 0.12 * (hi - lo)); return [lo - pad, hi + pad]; }, x = [-q - 1.3, 24.3], at = (t) => rows.find((r) => r.t === t);
    legend([['red', 'sticky prices'], ['blue', 'sticky information'], ['green', 'no inflation; potential output'], q > 0 && ['gold', 'announcement', { dash: true }], ['muted', 'spending changes', { dash: true }]]);
    I.setView(x, box('d')); O.setView(x, box('y')); for (const st of [I, O]) { st.hline(0, { color: 'green', width: 2 }); st.vline(0, { color: 'muted', dash: true, width: 1.5 }); if (q) st.vline(-q, { color: 'gold', dash: true, width: 2 }); }
    for (const [key, c] of [['price', 'red'], ['info', 'blue']]) { I.path(rows.map((r) => [r.t, r[key].d]), { color: c, width: 2.5 }); I.dots(rows.map((r) => [r.t, r[key].d]), { color: c, r: 3 }); O.path(rows.map((r) => [r.t, r[key].y]), { color: c, width: 2.5 }); O.dots(rows.map((r) => [r.t, r[key].y]), { color: c, r: 3 }); }
    const two = (f, d = 1) => `${signed(f('price'), d)}% and ${signed(f('info'), d)}%`, when = (r) => (r.t === 0 ? 'quarter 0' : r.t < 0 ? `${count(-r.t, 'quarter')} before` : `quarter ${r.t}${r.t > 24 ? ' (beyond the chart)' : ''}`);
    read = !g ? 'Spending does not change, so nothing moves in either economy.' : `Prices move fastest in ${when(pk)} if prices are sticky (${signed(pk.price.d, 2)}%), in ${when(ik)} if information is (${signed(ik.info.d, 2)}%).\n${q ? `Just before the change output is ${two((key) => at(-1)[key].y)}: sticky prices move ahead of the change, sticky information does not.` : `Output, sticky prices and sticky information: ${two((key) => at(0)[key].y)} at once, ${two((key) => at(16)[key].y)} after 16 quarters.`}`;
  };
  v.render(() => {
    const q = mode.value; vis([s, a], q !== 'time'); vis([m, known], q === 'firms'); vis([months, keep], q === 'map'); vis([l, aa, mm, ahead], q === 'time');
    [F, A].forEach((z) => show(z, q === 'firms')); [H, B].forEach((z) => show(z, q === 'map')); [I, O].forEach((z) => show(z, q === 'time')); ({ firms, map, time })[q]();
  });
  v.readout(() => read);
}

/* ── 8.4 ── */
export function returnViz(v) {
  const LONG = 16, FAR = 20, mode = v.select('show', [{ value: 'steps', label: 'period by period' }, { value: 'fail', label: 'when it does not return' }, { value: 'record', label: 'after US recessions' }], 'steps');
  const m = v.slider('lasting change of spending (%)', -10, 10, 10, { step: 1, int: true, fmt: whole }), k = v.slider('slope k of short-run supply', 0.1, 2, 0.5, { step: 0.05, decimals: 2 });
  const rule = v.select('people expect', [{ value: 'last', label: 'the last price level' }, { value: 'trend', label: 'the last change to go on' }, { value: 'known', label: 'the change itself' }], 'last'), n = v.slider('period', 0, LONG, 2, { step: 1, int: true }), next = v.button('next period', () => n.set(Math.min(LONG, n.value + 1))), back = v.button('back to period 0', () => n.set(0));
  const what = v.select('what stands in the way', [{ value: 'floor', label: 'a zero interest rate' }, { value: 'scar', label: 'potential that follows output' }], 'floor'), A = v.slider('fixed spending A (was 550)', 300, 600, 330, { step: 10, int: true });
  const mf = v.slider('spending changes by (%)', -10, 10, -10, { step: 1, int: true, fmt: whole }), kf = v.slider('slope k of the supply curve', 0.1, 2, 0.5, { step: 0.05, decimals: 2 }), scar = v.slider('part e of the gap that potential follows (%)', 0, 50, 10, { step: 5, int: true }), way = v.select('potential follows', [{ value: 'both', label: 'slumps and booms' }, { value: 'one', label: 'slumps only' }], 'both'), nf = v.slider('period reached', 0, FAR, 10, { step: 1, int: true }), nextF = v.button('one period on', () => nf.set(Math.min(FAR, nf.value + 1)));
  const peak = v.select('peak before the recession', PEAKS.map(([q]) => q), '2007Q4'), years = v.slider('trend fitted to the years before', 3, 20, 10, { step: 1, int: true }), after = v.slider('quarters after the peak', 0, 32, 32, { step: 1, int: true });
  const D = panel(v, 'Demand and supply', { x: [-12, 12], y: [-6, 16], xlabel: 'output against potential (%)', ylabel: 'price level (%)', weight: 1.15, height: 380 }), T = panel(v, 'The same, in time', { x: [-1.6, LONG + 0.6], y: [-6, 16], xlabel: 'period', ylabel: '% against the start', height: 380 });
  const E = panel(v, '', { x: [900, 1600], y: [0, 1.2], xlabel: 'output Y', ylabel: 'price level P', height: 380 }), U = panel(v, 'Output in time', { x: [-1.6, FAR + 0.6], y: [900, 1600], xlabel: 'period', ylabel: 'output Y (cut axis)', height: 380, weight: 1.15 });
  const R = panel(v, 'Real output', { x: [-10, 8], y: [70, 135], xlabel: 'years from the peak', ylabel: 'peak = 100 (cut axis)', height: 370, weight: 1.35 }), S = panel(v, 'Distance from two lines', { x: [0, 8], y: [-20, 5], xlabel: 'years from the peak', ylabel: '%', height: 370 });
  const legend = legends(v); let read = '';
  const steps = () => {
    const g = m.value, sl = k.value, now = Math.round(n.value), rows = M.dynamics({ m: g, k: sl, rule: rule.value, n: LONG }), r = rows[now + 1], size = Math.max(4, Math.abs(g)), y = [Math.min(0, g) - 0.5 * size, Math.max(0, g) + 0.5 * size];
    legend([['purple', g ? 'demand, before (dashed) and now' : 'demand'], ['orange', now > 0 ? 'short-run supply now; earlier periods pale' : 'short-run supply'], ['green', 'potential output'], ['ink', 'start (ring)', { dot: true }], ['gold', 'path so far', { dot: true }], ['blue', 'output (bars; pale: still to come)', { area: true }], ['teal', 'price level']]);
    D.setView([-1.2 * size, 1.2 * size], y); T.setView([-1.6, LONG + 0.6], y); D.vline(0, { color: 'green', width: 3 }); if (g) D.fn((x) => -x, { color: 'purple', dash: true, width: 1.5 }); D.fn((x) => g - x, { color: 'purple', width: 3 });
    for (let i = 1; i <= now; i++) D.fn((x) => rows[i].pe + sl * x, { color: 'orange', width: 1.2, alpha: 0.4 }); D.fn((x) => r.pe + sl * x, { color: 'orange', width: 3.5 }); D.dot(0, 0, { color: 'ink', hollow: true, r: 6 }); D.path(rows.slice(0, now + 2).map((q) => [q.y, q.p]), { color: 'gold', width: 1.5 }); D.dots(rows.slice(1, now + 2).map((q) => [q.y, q.p]), { color: 'gold', r: 3.5 }); spot(D, r.y, r.p);
    T.hline(0, { color: 'green', width: 2.5 }); rows.forEach((q, i) => { if (i) T.rect(q.t - 0.34, 0, q.t + 0.34, q.y, { fill: 'blue', fillAlpha: q.t <= now ? 0.7 : 0.18, stroke: false }); }); T.path(rows.slice(0, now + 2).map((q) => [q.t, q.p]), { color: 'teal', width: 3 }); T.dots(rows.slice(0, now + 2).map((q) => [q.t, q.p]), { color: 'teal', r: 3.5 });
    const law = { last: `Each period leaves 1/(1 + k) = ${(1 / (1 + sl)).toFixed(2)} of the gap; half of it is gone after ${(Math.log(2) / Math.log(1 + sl)).toFixed(1)} periods.`, trend: r.y * g < -1e-9 && Math.abs(r.y) >= 0.05 ? `Prices have run past their goal of ${signed(g, 0)}%, and output is on the other side of potential.` : 'People expect the last change to repeat itself. Step on: output passes potential and circles in.', known: 'Everyone set prices for the change before it came, so output never moves.' }[rule.value];
    read = !g ? 'Spending has not changed: the economy rests at potential. Give demand a push.' : `Period ${now}: output **${signed(r.y, 1)}%** against potential, price level **${signed(r.p, 1)}%** (expected ${signed(r.pe, 1)}%).\n${law}`;
  };
  const fail = () => {
    const now = Math.round(nf.value), sl = kf.value;
    if (what.value === 'floor') {
      const a = A.value, rows = M.falling(a, FAR), r = rows[now + 1], cap = 4 * a, ys = rows.map((q) => q.Y), y = [Math.min(...ys, 1150) - 60, Math.max(...ys, 1500) + 60], stuck = cap < 1400;
      legend([['purple', a === 550 ? 'demand' : 'demand, before (dashed) and now'], ['green', 'potential output, 1400'], stuck && ['red', `most output that demand allows, ${cap}`, { dash: true }], ['ink', 'start (ring)', { dot: true }], ['gold', 'path so far', { dot: true }], ['blue', 'output (pale: still to come)']]);
      E.setTitle('Demand curve with a zero floor'); E.setLabels('output Y', 'price level P'); U.setLabels('period', 'output Y (cut axis)'); const top = Math.max(1.3, 1.1 * Math.max(...rows.map((q) => q.P))); E.setView(y, [0, top]); U.setView([-1.6, FAR + 0.6], y);
      const ad = (aA, style) => E.path(seq(1 / top, 12, 400, (x) => [M.demand(1 / x, { A: aA }).Y, 1 / x]), style); if (a !== 550) ad(550, { color: 'purple', dash: true, width: 1.5 }); ad(a, { color: 'purple', width: 3 }); E.vline(1400, { color: 'green', width: 3 }); E.dot(1400, 1, { color: 'ink', hollow: true, r: 6 }); E.path(rows.slice(0, now + 2).map((q) => [q.Y, q.P]), { color: 'gold', width: 1.5 }); E.dots(rows.slice(1, now + 2).map((q) => [q.Y, q.P]), { color: 'gold', r: 3.5 }); spot(E, r.Y, r.P);
      U.hline(1400, { color: 'green', width: 3 }); if (stuck) U.hline(cap, { color: 'red', dash: true, width: 2 }); U.path(rows.map((q) => [q.t, q.Y]), { color: 'blue', width: 2, alpha: 0.3 }); U.path(rows.slice(0, now + 2).map((q) => [q.t, q.Y]), { color: 'blue', width: 3 }); U.dots(rows.slice(1, now + 2).map((q) => [q.t, q.Y]), { color: 'blue', r: 4 });
      read = `Period ${now}: output **${fixed(r.Y, 0)}**, price level **${r.P.toFixed(2)}**, interest rate ${fixed(r.i, 1)}%.\n${a === 550 ? 'Spending is what it was: the economy rests at 1400.' : stuck ? `Even at a zero rate demand cannot exceed 4 × ${a} = ${cap}. Prices fall every period, and output **never** gets back to 1400 in this model.` : cap === 1400 ? 'This is the border case: at a zero rate demand just reaches 1400, and output creeps towards it.' : `${a < 550 ? 'Falling' : 'Rising'} prices lead output back towards 1400.`}`;
      return;
    }
    const g = mf.value, e = scar.value / 100, one = way.value === 'one', rows = M.dynamics({ m: g, k: sl, scar: e, oneWay: one, n: FAR }), r = rows[now + 1], end = M.scarEnd(g, sl, e, one), size = Math.max(4, Math.abs(g)), y = [Math.min(0, g) - 0.4 * size, Math.max(0, g) + 0.4 * size], moved = Math.abs(end) > 1e-9;
    legend([['purple', g ? 'demand, before (dashed) and now' : 'demand'], ['orange', 'short-run supply now'], ['green', moved ? 'potential, at the start (dashed) and now' : 'potential output'], ['ink', 'start (ring)', { dot: true }], ['gold', 'path so far', { dot: true }], ['blue', 'output (pale: still to come)']]);
    E.setTitle('Demand, supply and a moving line'); E.setLabels('output (% against the start)', 'price level (%)'); U.setLabels('period', 'output (% against the start)'); E.setView([-1.2 * size, 1.2 * size], y); U.setView([-1.6, FAR + 0.6], y);
    if (moved) E.vline(0, { color: 'green', dash: true, width: 1.5 }); E.vline(r.star, { color: 'green', width: 3 }); if (g) E.fn((x) => -x, { color: 'purple', dash: true, width: 1.5 }); E.fn((x) => g - x, { color: 'purple', width: 3 }); E.fn((x) => r.pe + sl * (x - r.star), { color: 'orange', width: 3 }); E.dot(0, 0, { color: 'ink', hollow: true, r: 6 }); E.path(rows.slice(0, now + 2).map((q) => [q.y, q.p]), { color: 'gold', width: 1.5 }); E.dots(rows.slice(1, now + 2).map((q) => [q.y, q.p]), { color: 'gold', r: 3.5 }); spot(E, r.y, r.p);
    if (moved) U.hline(0, { color: 'green', dash: true, width: 1.5 }); U.path(rows.map((q) => [q.t, q.star]), { color: 'green', width: 2, alpha: 0.35 }); U.path(rows.slice(0, now + 2).map((q) => [q.t, q.star]), { color: 'green', width: 3 }); U.path(rows.map((q) => [q.t, q.y]), { color: 'blue', width: 2, alpha: 0.3 }); U.path(rows.slice(0, now + 2).map((q) => [q.t, q.y]), { color: 'blue', width: 3 }); U.dots(rows.slice(1, now + 2).map((q) => [q.t, q.y]), { color: 'blue', r: 4 });
    read = !g ? 'Spending has not changed: nothing moves.' : `Period ${now}: output **${signed(r.y, 1)}%**, potential **${signed(r.star, 1)}%**, price level ${signed(r.p, 1)}% against the start.\n${moved ? `In the end output meets potential, but at a new place: both end **${fixed(Math.abs(end), 1)}% ${end < 0 ? 'lower' : 'higher'}** than they began.` : e === 0 ? 'Potential does not follow the gap, so output returns to where it was.' : 'Booms leave no mark under this rule, so output returns to where it was.'}`;
  };
  const record = () => {
    const [name, trough] = PEAKS.find(([q]) => q === peak.value), z = M.recovery(US, name, years.value, 32); if (after.value > z.last) after.set(z.last);
    const x = Math.min(z.last, Math.round(after.value)), r = z.at(x), low = M.quarter(US, trough) - M.quarter(US, name), rows = z.rows, later = rows.filter((q) => q.x >= 0), vals = rows.flatMap((q) => [q.y, q.trend, q.potential ?? q.y]), d = later.flatMap((q) => [q.off, q.gap]);
    legend([['blue', 'actual output'], ['pink', `trend of the ${years.value} years before the peak`], ['green', 'potential, CBO estimate of 2026'], ['orange', 'the recession, peak to trough (NBER)', { area: true }], ['gold', 'quarter read below', { dash: true }]]);
    R.setView([-z.n / 4, 8.3], [Math.min(...vals) - 3, Math.max(...vals) + 4]); S.setView([0, 8.2], [Math.min(...d) - 1.5, Math.max(1, ...d) + 1.5]);
    for (const st of [R, S]) { st.vband(0, low / 4, { color: 'orange', alpha: 0.2 }); st.vline(x / 4, { color: 'gold', dash: true, width: 2 }); }
    R.path(rows.map((q) => [q.x / 4, q.trend]), { color: 'pink', width: 2.5 }); R.path(rows.filter((q) => q.potential !== null).map((q) => [q.x / 4, q.potential]), { color: 'green', width: 2.5 }); R.path(rows.map((q) => [q.x / 4, q.y]), { color: 'blue', width: 3 }); R.dot(x / 4, r.y, { color: 'blue', r: 5 });
    S.hline(0, { color: 'muted', width: 1.5 }); S.path(later.map((q) => [q.x / 4, q.off]), { color: 'pink', width: 3 }); S.path(later.map((q) => [q.x / 4, q.gap]), { color: 'green', width: 3 }); S.dot(x / 4, r.off, { color: 'pink', r: 6 }); S.dot(x / 4, r.gap, { color: 'green', r: 6 });
    const side = (q) => `${fixed(Math.abs(q), 1)}% ${q < 0 ? 'below' : 'above'}`, first = (key) => later.find((q) => q.x > low && q[key] >= 0)?.x, tr = first('off'), po = first('gap'), txt = (q) => (q === undefined ? `not in these ${z.last} quarters` : `first after ${q} quarters`);
    read = `${count(x, 'quarter')} after the peak of ${name}: output **${side(r.off)}** its earlier trend and **${side(r.gap)}** potential; the price level ${x ? `${r.price < 0 ? 'fell' : 'rose'} by ${fixed(Math.abs(r.price), 1)}%` : 'is the base'}.\nBack on the trend: ${txt(tr)}. Back at potential: ${txt(po)}.`;
  };
  v.render(() => {
    const q = mode.value, fl = what.value === 'floor'; vis([m, rule, n], q === 'steps'); vis([next], q === 'steps' && n.value < LONG); vis([back], q === 'steps' && n.value > 0); vis([k], q === 'steps'); vis([what, nf], q === 'fail'); vis([nextF], q === 'fail' && nf.value < FAR); vis([A], q === 'fail' && fl); vis([mf, kf, scar, way], q === 'fail' && !fl); vis([peak, years, after], q === 'record');
    [D, T].forEach((s) => show(s, q === 'steps')); [E, U].forEach((s) => show(s, q === 'fail')); [R, S].forEach((s) => show(s, q === 'record')); ({ steps, fail, record })[q]();
  });
  v.readout(() => read);
}
