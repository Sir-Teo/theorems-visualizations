// Visualizations for MACRO 7.9, 7.10 and 7.16. Models: ch07c.model.shared.js; data: ch07c.data.shared.js.
import * as M from './ch07c.model.shared.js';
import { DEPOSIT_RATE, FED_FUNDS, JAPAN, YEARLY } from './ch07c.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean)); // v.legend itself skips a redraw when the content is the same
export const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
export const signed = (x, d = 1) => { const s = fixed(x, d); return Number(s.replace('−', '-')) > 0 ? `+${s}` : s; };
const points = (x, d = 1) => `${signed(x, d)} ${Math.abs(x).toFixed(d) === (1).toFixed(d) ? 'point' : 'points'}`;
/** Writes a name on a curve at the first of the given x where the curve is well inside the window and away from the points in `off`. */
function name(s, text, f, xs, [lo, hi], { off = [], ...o }) { const w = Math.abs(xs[0] - xs.at(-1)) * 0.12, x = xs.find((q) => f(q) > lo && f(q) < hi && off.every((p) => Math.abs(p - q) > w)); if (x !== undefined) s.text(text, x, f(x), { size: 14, weight: 700, plate: true, baseline: 'middle', align: 'center', ...o }); }
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/* ── 7.9 ── */
const WY = [940, 1860], WR = [0, 18.5];
const SHOCKS = { dG: 'spending', dL: 'money demand', dPi: 'expected inflation' }, RULES = [['money', 'money'], ['nominal', 'nom. rate'], ['real', 'real rate']];

export function islmViz(v) {
  const mode = v.select('show', [{ value: 'move', label: 'move the curves' }, { value: 'slopes', label: 'what decides the loss' }, { value: 'rule', label: 'what the central bank holds fixed' }], 'move');
  const dG = v.slider('change in government purchases', -100, 100, 100, { step: 5, int: true, fmt: (x) => signed(x, 0) }), dM = v.slider('change in the money supply M/P', -60, 200, 0, { step: 5, int: true, fmt: (x) => signed(x, 0) });
  const h = v.slider('money demand: response h to the rate', 2, 500, 20, { log: true, sig: 2, fmt: (x) => String(+x.toPrecision(2)) }), b = v.slider('investment: response b to the rate', 0, 40, 20, { step: 1, int: true }), c = v.slider('share c of extra income consumed', 0.3, 0.8, 0.75, { step: 0.05, fmt: (x) => x.toFixed(2) });
  const shock = v.select('what changes', [{ value: 'dG', label: 'spending' }, { value: 'dL', label: 'money demand' }, { value: 'dPi', label: 'expected inflation' }], 'dG'), rule = v.select('held fixed', [{ value: 'money', label: 'money supply' }, { value: 'nominal', label: 'nominal rate' }, { value: 'real', label: 'real rate' }], 'nominal');
  const size = { dG: v.slider('spending: size', -100, 100, 100, { step: 5, int: true, fmt: (x) => signed(x, 0) }), dL: v.slider('money demand: size', -100, 100, 100, { step: 5, int: true, fmt: (x) => signed(x, 0) }), dPi: v.slider('expected inflation: size (points)', -3, 3, 2, { step: 0.5, fmt: (x) => signed(x, 1) }) };

  const A = panel(v, 'Goods market (IS) and money market (LM)', { x: WY, y: WR, xticks: [1000, 1200, 1400, 1600, 1800], xlabel: 'output Y', ylabel: 'interest rate (%)', height: 360, weight: 1.35 });
  const W = panel(v, 'Where the change comes from', { x: [-800, 740], y: [-7.05, -0.35], yticks: [[-1, 'old rate'], [-2, 'through I'], [-3, 'output'], [-4.4, 'ΔG'], [-5.4, 'ΔC'], [-6.4, 'ΔI']], xticks: [-400, 0, 400], xlabel: 'change', height: 360, gutter: { l: 62 } });
  const P = panel(v, 'Effect of one more unit of G', { x: [1.7, 600], y: [-2.6, 6], xlog: true, xlabel: 'response h of money demand (log scale)', ylabel: 'change per unit', height: 360 });
  const T = v.stage({ title: 'Change in output, all nine cases', x: [0, 4.15], y: [0, 4], axes: false, height: 360, minWidth: 285 });
  const legend = legends(v); let read = '';
  const { Y, r } = M.START;

  const cross = (s0, s1, s, line) => { // s0, s1: parameters before and after
    const is0 = (x) => r + M.isRate(x - Y, { ...s0, ...s }), is1 = (x) => r + M.isRate(x - Y, { ...s1, ...s }), lm0 = (x) => r + M.lmRate(x - Y, { ...s0, ...s }), lm1 = (x) => r + M.lmRate(x - Y, { ...s1, ...s });
    return { is0, is1, lm0, lm1, line };
  };

  const move = () => {
    const s = M.SLOPES, sh = { dG: dG.value, dM: dM.value }, q = M.policy({ ...sh, ...s }), k = cross({}, sh, s), nothing = !sh.dG && !sh.dM, old = q.atOldRate, via = q.throughI;
    legend([['blue', sh.dG ? 'IS, before (dashed) and now' : 'IS'], ['orange', sh.dM ? 'LM, before (dashed) and now' : 'LM'], ['ink', 'start (ring) and change in output (bar)'], ['gold', 'equilibrium now', { dot: true }], Math.abs(via) > 1e-6 && ['red', 'output changed through investment'], ['teal', 'investment'], ['purple', 'consumption'], ['pink', 'purchases (ΔG)'], ['green', 'output change if the rate had stayed']]);
    A.setView(WY, WR);
    A.fn(k.is0, { color: 'blue', dash: true, width: 1.5 }); A.fn(k.lm0, { color: 'orange', dash: true, width: 1.5 }); A.fn(k.is1, { color: 'blue', width: 3 }); A.fn(k.lm1, { color: 'orange', width: 3 });
    if (Math.abs(via) > 1e-6) { A.arrow(Y + old, r, Y + q.y, r, { color: 'red', width: 5, head: 11 }); A.line(Y + q.y, r, Y + q.y, r + q.i, { color: 'gold', dash: true, width: 1.5 }); }
    A.dot(Y, r, { hollow: true, color: 'ink', r: 6 }); A.dot(Y + q.y, r + q.i, { color: 'gold', r: 7 });
    name(A, 'IS', k.is1, [1080, 1150, 1250, 1350, 1000, 1500], [12, 17.3], { color: 'blue', off: [Y + q.y, Y] }); name(A, 'LM', k.lm1, [1800, 1700, 1600, 1500, 1400, 1300], [2, 17.3], { color: 'orange', off: [Y + q.y, Y] });
    const bar = (row, from, to, color) => { const lo = Math.min(from, to), hi = Math.max(from, to), right = lo + hi >= 0; W.rect(lo, -row - 0.34, hi, -row + 0.34, { fill: color, fillAlpha: 0.75, color, width: 1.5 }); W.text(signed(to - from, 0), right ? hi : lo, -row, { size: 13, weight: 700, align: right ? 'left' : 'right', baseline: 'middle', color: 'ink', dx: right ? 7 : -7 }); };
    W.vline(0, { color: 'muted', width: 1.5 }); W.hline(-3.7, { color: 'grid' }); bar(1, 0, old, 'green'); bar(2, old, old + via, 'red'); bar(3, 0, q.y, 'ink'); W.line(old, -1.34, old, -1.66, { color: 'muted' }); W.line(q.y, -2.34, q.y, -2.66, { color: 'muted' }); bar(4.4, 0, q.G, 'pink'); bar(5.4, 0, q.C, 'purple'); bar(6.4, 0, q.I, 'teal');
    read = nothing ? 'Nothing has changed: output 1400, rate 10%, investment 100. Move a slider.' : `Output **${signed(q.y, 0)}**, to ${fixed(Y + q.y, 0)}. The rate is ${fixed(r + q.i, 2)}%. Consumption ${signed(q.C, 1)}, investment ${signed(q.I, 1)}.\nAt the old rate output would change by 4 × ${sh.dG < 0 ? `(${fixed(sh.dG, 0)})` : sh.dG} = ${signed(old, 0)}. ${Math.abs(via) < 1e-6 ? 'The rate has not moved, so investment adds nothing.' : `The change in investment ${via < 0 ? 'takes away' : 'adds'} 4 × ${Math.abs(q.I).toFixed(1)} ≈ ${Math.abs(via).toFixed(0)} of output.`}`;
  };
  const slopes = () => {
    const s = { c: c.value, b: b.value, k: M.SLOPES.k, h: h.value }, sh = { dG: 100 }, q = M.policy({ ...sh, ...s }), k = cross({}, sh, s), u = M.perUnit(s), a = M.alpha(s.c), top = Math.max(18.5, 1.15 * (r + q.i) + 1), priv = q.C + q.I;
    legend([['blue', 'IS, before (dashed) and after G +100'], ['orange', 'LM for this h'], ['ink', 'output: start (ring), gain per unit (curve)'], ['green', 'gain if the rate stayed put', { dash: true }], q.I < -1e-9 && ['red', 'output lost through investment'], ['teal', 'investment per unit of G'], ['gold', 'your setting', { dot: true }]]);
    A.setView([1240, 1960], [0, top]);
    if (s.b === 0) { A.vline(Y, { color: 'blue', dash: true, width: 1.5 }); A.vline(Y + a * 100, { color: 'blue', width: 3 }); A.text('IS', Y + a * 100, top, { size: 14, weight: 700, color: 'blue', plate: true, align: 'center', dy: 20 }); } else { A.fn(k.is0, { color: 'blue', dash: true, width: 1.5 }); A.fn(k.is1, { color: 'blue', width: 3 }); name(A, 'IS', k.is1, [1300, 1350, 1450, 1550, 1650, 1750, 1850, 1900], [top * 0.12, top * 0.92], { color: 'blue', off: [Y + q.y, Y] }); }
    A.fn(k.lm1, { color: 'orange', width: 3 }); name(A, 'LM', k.lm1, [1900, 1820, 1740, 1660, 1560, 1480, 1300], [top * 0.12, top * 0.92], { color: 'orange', off: [Y + q.y, Y] });
    if (q.I < -1e-9) A.arrow(Y + a * 100, r, Y + q.y, r, { color: 'red', width: 5, head: 11 });
    A.dot(Y, r, { hollow: true, color: 'ink', r: 6 }); A.dot(Y + q.y, r + q.i, { color: 'gold', r: 7 });
    P.hline(0, { color: 'muted' }); P.hline(-1, { color: 'teal', dash: true, width: 1 }); P.fn((x) => M.perUnit({ ...s, h: x }).Y, { color: 'ink', width: 3 }); P.fn((x) => M.perUnit({ ...s, h: x }).I, { color: 'teal', width: 3 }); P.hline(a, { color: 'green', dash: true, width: 2 }); P.dot(s.h, u.Y, { color: 'gold', r: 7 }); P.dot(s.h, u.I, { color: 'gold', r: 5 });
    P.text(`1/(1 − c) = ${a.toFixed(2)}`, 2.3, a, { size: 13, color: 'green', dy: -7, plate: true }); P.text('all of G crowded out: −1', 2.3, -1, { size: 12, color: 'teal', dy: 13, baseline: 'middle' });
    read = `For 100 more purchases: output **${signed(q.y, 0)}**, investment ${signed(q.I, 0)}, rate ${points(q.i, 2)}. With the rate unchanged output would gain ${fixed(100 * a, 0)}.\n${s.b === 0 ? 'Investment ignores the rate, so nothing is crowded out, however steep LM is.' : Math.abs(priv) < 0.5 ? 'Private spending (C + I) hardly changes: the gain in consumption equals the loss of investment.' : `Private spending (C + I) ${priv > 0 ? 'rises' : 'falls'} by ${Math.abs(priv).toFixed(0)}, so each unit of G brings ${priv > 0 ? 'more' : 'less'} than one unit of output.`}`;
  };
  const held = () => {
    const s = M.SLOPES, key = shock.value, sh = { [key]: size[key].value }, q = M.policy({ ...sh, ...s, rule: rule.value }), k = cross({}, sh, s), lmNow = (x) => r + M.lmRate(x - Y, { ...sh, dM: q.m, ...s });
    const fix = rule.value !== 'money';
    legend([['blue', key !== 'dL' && size[key].value ? 'IS, before (dashed) and now' : 'IS'], ['orange', Math.abs(q.m - (sh.dL ?? 0)) > 1e-9 ? (fix ? 'LM, before (dashed) and where money puts it' : 'LM, before (dashed) and now') : 'LM'], fix && ['green', rule.value === 'real' ? 'nominal rate that keeps the real rate at 10%' : 'nominal rate held at 10%'], ['ink', 'start (ring)', { dot: true }], ['gold', 'equilibrium now; chosen case', { dot: true }], ['purple', 'size of the change in output', { area: true }]]);
    A.setView(WY, WR); A.fn(k.is0, { color: 'blue', dash: true, width: 1.5 }); A.fn(k.lm0, { color: 'orange', dash: true, width: 1.5 }); A.fn(k.is1, { color: 'blue', width: 3 }); A.fn(lmNow, { color: 'orange', width: fix ? 2 : 3 });
    if (fix) A.hline(r + q.i, { color: 'green', width: 4 });
    A.dot(Y, r, { hollow: true, color: 'ink', r: 6 }); A.dot(Y + q.y, r + q.i, { color: 'gold', r: 7 }); name(A, 'IS', k.is1, [1080, 1150, 1250, 1350, 1000, 1500], [11.5, 17.3], { color: 'blue', off: [Y + q.y, Y] }); name(A, 'LM', lmNow, [1800, 1700, 1600, 1500, 1400, 1300, 1200, 1100, 1000], [1.5, 17.3], { color: 'orange', off: [Y + q.y, Y] });
    T.text('held fixed:', 0.02, 3.75, { size: 13, color: 'muted', baseline: 'middle' });
    RULES.forEach(([, label], j) => T.text(label, 1.6 + j, 3.35, { size: 13, weight: 700, align: 'center', baseline: 'middle' }));
    Object.keys(SHOCKS).forEach((id, i) => { const y0 = 2 - i, n = size[id].value, [w1, w2] = { dG: ['spending', signed(n, 0)], dL: ['money dem.', signed(n, 0)], dPi: ['exp. infl.', signed(n, 1)] }[id];
      T.text(w1, 0.02, y0 + 0.62, { size: 13, weight: id === key ? 700 : 400, baseline: 'middle' }); T.text(w2, 0.02, y0 + 0.34, { size: 13, color: 'muted', baseline: 'middle' });
      RULES.forEach(([ru], j) => { const d = M.policy({ [id]: n, ...s, rule: ru }).y, on = id === key && ru === rule.value; T.rect(1.13 + j, y0 + 0.06, 2.07 + j, y0 + 0.94, { fill: 'purple', fillAlpha: 0.05 + 0.6 * Math.min(1, Math.abs(d) / 400), color: on ? 'gold' : 'grid', width: on ? 4 : 1, radius: 4 }); T.text(signed(d, 0), 1.6 + j, y0 + 0.5, { size: 16, weight: 700, align: 'center', baseline: 'middle', plate: true }); }); });
    const zero = !size[key].value, what = { dG: `Purchases change by ${signed(size.dG.value, 0)}`, dL: `People want to hold ${Math.abs(size.dL.value)} ${size.dL.value > 0 ? 'more' : 'less'} money`, dPi: `Expected inflation ${size.dPi.value > 0 ? 'rises' : 'falls'} by ${Math.abs(size.dPi.value).toFixed(1)} ${Math.abs(size.dPi.value) === 1 ? 'point' : 'points'}` }[key];
    read = zero ? 'This change has size zero: nothing moves under any rule. Give it a size.' : `${what}: output **${signed(q.y, 0)}**, nominal rate ${fixed(r + q.i, 2)}%, real rate ${fixed(r + q.real, 2)}%.\n${fix ? (Math.abs(q.m) < 1e-9 ? 'The money supply can stay as it is.' : `To hold the ${rule.value === 'real' ? 'real' : 'nominal'} rate the central bank changes M/P by ${signed(q.m, 0)}. Money follows.`) : 'The money supply stays at 500 and the rate gives way.'}`;
  };
  v.render(() => {
    const m = mode.value; vis([dG, dM], m === 'move'); vis([h, b, c], m === 'slopes'); vis([shock, rule], m === 'rule'); for (const key of Object.keys(size)) vis([size[key]], m === 'rule' && key === shock.value);
    show(W, m === 'move'); show(P, m === 'slopes'); show(T, m === 'rule'); ({ move, slopes, rule: held })[m]();
  });
  v.readout(() => read);
}

/* ── 7.10 ── */
const day = (d) => { const t = new Date(`${d}T00:00:00Z`), y = t.getUTCFullYear(); return y + (t - Date.UTC(y, 0, 1)) / (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)); };
export const RECORD = {
  us: { label: 'United States', first: 1990, bands: [['2008-12-16', '2015-12-16'], ['2020-03-16', '2022-03-17']], band: 'target range 0 to 0.25%', money: 'monetary base (2007 = 100)', prices: 'price level, GDP deflator (2007 = 100)', note: 'Target 0–0.25%: 16 Dec 2008 to 15 Dec 2015, and 16 Mar 2020 to 16 Mar 2022.' },
  ea: { label: 'euro area', first: 1999, bands: [['2014-06-11', '2022-07-27']], band: 'deposit rate below zero', money: 'total assets of the Eurosystem (2007 = 100)', prices: 'consumer prices, HICP (2007 = 100)', note: 'Deposit rate below zero: 11 June 2014 to 26 July 2022, lowest −0.50%.' },
  jp: { label: 'Japan', first: 1990, bands: [['2016-01-29', '2024-03-19']], band: 'negative-rate policy in force or announced', money: 'monetary base, quoted years (2007 = 100)', prices: 'price level, GDP deflator (2007 = 100)', note: 'Quantitative easing began on 19 Mar 2001. Negative-rate policy: decided 29 Jan 2016, ended 19 Mar 2024.' },
};
const rateSteps = DEPOSIT_RATE.map(([d, x]) => [day(d), x]);
/** Values shown for one country and year; money and prices relative to 2007. For Japan, rate and money belong to `quoted`, the nearest year for which they are quoted. */
export function recordAt(country, year) {
  const Q = YEARLY[country], price = Q.prices[year - Q.from] / Q.prices[2007 - Q.from];
  if (country === 'jp') { const q = JAPAN.reduce((a, x) => (Math.abs(x[0] - year) < Math.abs(a[0] - year) ? x : a)), ref = JAPAN.find((x) => x[0] === 2007)[1]; return { price, money: q[1] / ref, rate: q[2], quoted: q[0] }; }
  const rate = country === 'us' ? FED_FUNDS.slice(12 * (year - 1990), 12 * (year - 1990) + 12).reduce((a, x) => a + x, 0) / 12 : rateSteps.filter((x) => x[0] < year + 1).at(-1)[1];
  return { price, money: Q.money[year - Q.from] / Q.money[2007 - Q.from], rate, quoted: year };
}
const NEIGHBOURS = [['Switzerland', day('2015-01-15'), -0.75], ['Denmark', day('2015-02-06'), -0.75], ['Sweden', 2016.12, -0.5]];

export function trapViz(v) {
  const mode = v.select('show', [{ value: 'floor', label: 'a floor under the rate' }, { value: 'promise', label: 'now and later' }, { value: 'record', label: 'the record' }], 'floor');
  const money = v.slider('money supply M/P (start: 620)', 500, 900, 760, { step: 10, int: true }), buy = v.slider('extra government purchases', 0, 60, 0, { step: 5, int: true }), floor = v.slider('lowest possible rate (%)', -1, 0, 0, { step: 0.25, fmt: (x) => fixed(x, 2) });
  const model = v.select('model', [{ value: 'dates', label: 'two dates' }, { value: 'quarters', label: 'a slump of unknown length' }], 'dates');
  const cash = v.slider('money now (start: 0.90)', 0.86, 1.2, 1.05, { step: 0.01, fmt: (x) => x.toFixed(2) }), lasting = v.slider('part of the change believed to last (%)', 0, 100, 0, { step: 5, int: true });
  const stay = v.slider('chance that the slump goes on, each quarter (%)', 50, 90, 90, { step: 1, int: true }), target = v.slider('inflation target (% a year)', 0, 3, 0, { step: 0.25, fmt: (x) => x.toFixed(2) }), lasts = v.slider('quarters this slump lasts', 1, 20, 10, { step: 1, int: true });
  const land = v.select('place', Object.entries(RECORD).map(([value, q]) => ({ value, label: q.label })), 'us'), year = v.slider('year to read', 1990, 2025, 2021, { step: 1, int: true, fmt: (x) => String(Math.round(x)) }), zoom = v.toggle('zoom in on zero', false);

  const A = panel(v, 'IS–LM with a lowest rate', { x: [940, 1600], y: [-1.6, 6], xticks: [1000, 1200, 1400], xlabel: 'output Y', ylabel: 'interest rate (%)', height: 350, weight: 1.25 }), B = panel(v, 'Output as money grows', { x: [485, 915], y: [1000, 1560], xlabel: 'money supply M/P', ylabel: 'output Y', height: 350 });
  const C = panel(v, 'Output now and the interest rate', { x: [0.85, 1.08], y: [-18, 18], xticks: [0.85, 0.9, 0.95, 1, 1.05], yticks: [-15, -10, -5, 0, 5, 10, 15], xlabel: 'output now', ylabel: 'nominal rate (%)', height: 350, weight: 1.2 }), D = panel(v, 'How far money can take output', { x: [0.85, 1.21], y: [0.82, 1.06], yticks: [0.85, 0.9, 0.95, 1, 1.05], xticks: [0.9, 1, 1.1, 1.2], xlabel: 'money now', ylabel: 'output now', height: 350 });
  const E = panel(v, 'One slump, quarter by quarter', { x: [0, 24], y: [-16, 9], xticks: [0, 5, 10, 15, 20], xlabel: 'quarters since the start', ylabel: '% (rates per year)', height: 350, weight: 1.25 }), F = panel(v, 'Depth of the slump', { x: [48, 95], y: [-16, 2], xticks: [50, 60, 70, 80, 90], xlabel: 'chance that it goes on (%)', ylabel: 'output gap (%)', height: 350 });
  const R = panel(v, 'Short-term interest rate', { x: [1990, 2027], y: [-1, 9], xticks: [1990, 2000, 2010, 2020], ylabel: '% a year', height: 250, full: true }), S = panel(v, 'Central-bank money and prices', { x: [1990, 2027], y: [30, 1000], ylog: true, xticks: [1990, 2000, 2010, 2020], yticks: [50, 100, 200, 500, 1000], ylabel: '2007 = 100, log scale', height: 260, full: true });
  const legend = legends(v); let read = '';

  const atFloor = () => {
    const m = money.value, g = buy.value, f = floor.value, q = M.trap({ M: m, dG: g, floor: f }), s0 = M.trap(), low = M.trap({ floor: f }), noG = M.trap({ M: m, floor: f }), is = (add) => (x) => (M.SLUMP.Y0 + 4 * add - x) / 80, lm = (mm, lowest = f) => (x) => Math.max(lowest, (M.SLUMP.k * x - mm) / M.SLUMP.h);
    const moved = m !== M.SLUMP.M0, same = !moved && g === 0 && f === 0;
    legend([['blue', g ? 'IS, before (dashed) and now' : 'IS'], ['orange', !moved && f === 0 ? 'LM, level at the floor' : 'LM, at the start (dashed) and now'], ['green', 'full employment', { dash: true }], ['ink', g || f ? 'output for each M/P; dashed: at the start' : 'output for each M/P'], ['purple', 'start (ring)', { dot: true }], ['gold', 'now', { dot: true }]]);
    A.vline(M.SLUMP.full, { color: 'green', dash: true, width: 2 }); if (g) A.fn(is(0), { color: 'blue', dash: true, width: 1.5 }); if (moved || f) A.fn(lm(M.SLUMP.M0, 0), { color: 'orange', dash: true, width: 2, n: 400 }); A.fn(is(g), { color: 'blue', width: 3 }); A.fn(lm(m), { color: 'orange', width: 3.5, n: 400 });
    A.dot(s0.Y, s0.i, { hollow: true, color: 'purple', r: 9 }); A.dot(q.Y, q.i, { color: 'gold', r: 6.5 }); name(A, 'IS', is(g), [1000, 1050, 1100, 1150], [1, 5.2], { color: 'blue' }); name(A, 'LM', lm(m), [1540, 1500, 1440, 1360, 1300], [1.2, 5.2], { color: 'orange' }); if (lm(m)(1540) <= 1.2) A.text('LM', f < 0 && Math.abs(is(g)(1340) - f - 0.6) > 1.2 ? 1340 : 985, f, { size: 14, weight: 700, color: 'orange', plate: true, align: 'center', dy: -14 });
    B.hline(M.SLUMP.full, { color: 'green', dash: true, width: 2 }); if (g || f) B.fn((x) => M.trap({ M: x }).Y, { color: 'ink', dash: true, width: 1.5 }); B.fn((x) => M.trap({ M: x, dG: g, floor: f }).Y, { color: 'ink', width: 3 }); B.dot(M.SLUMP.M0, s0.Y, { hollow: true, color: 'purple', r: 9 }); B.dot(m, q.Y, { color: 'gold', r: 6.5 }); 
    // the steps are taken in this order, and differences of rounded levels are printed, so that they add up to the output shown
    const R = Math.round, state = q.held ? `The rate is at its floor of ${fixed(f, 2)}%${q.idle > 0.5 ? ` and ${fixed(q.idle, 0)} of money lies idle` : ''}.` : `The rate is ${fixed(q.i, 2)}%, above the floor.`;
    const parts = [f < 0 && `lower floor: output ${signed(R(low.Y) - R(s0.Y), 0)}`, moved && `money ${signed(m - M.SLUMP.M0, 0)}: output ${signed(R(noG.Y) - R(low.Y), 0)}`, g > 0 && `purchases +${g}: output ${signed(R(q.Y) - R(noG.Y), 0)}, ${fixed((q.Y - noG.Y) / g, 1)} per unit (at most 4)`].filter(Boolean), list = parts.join('; then ');
    read = `Output **${fixed(q.Y, 0)}**, full employment 1400. ${state}\n${same ? 'This is the start. Move money and purchases in turn.' : `From 1200 at the start, ${list}.`}${q.Y > M.SLUMP.full + 0.5 ? '\nAbove full employment prices would not stay fixed.' : ''}`;
  };
  const dates = () => {
    const m = cash.value, w = lasting.value / 100, q = M.krugman(m, w), t = M.krugman(m, 0), real = q.i === null ? null : (1 + q.i) / q.Pl - 1;
    legend([['blue', w ? 'spending now, with this belief' : 'spending now, prices later unchanged'], ['red', 'the same at rates below zero, which cash rules out', { dash: true }], q.state === 'full' && ['blue', 'spending wanted at a zero rate (ring)', { dot: true }], w > 0 && ['muted', 'the same, if the change is only for now', { dash: true }], ['orange', 'money now: spending cannot exceed it'], ['green', 'capacity', { dash: true }], ['gold', q.state === 'full' ? 'output now; no rate follows from the model' : 'output now', { dot: true }]]);
    const curve = (Pl) => (x) => 100 * M.rateFor(x, Pl), show0 = (s) => s.hline(0, { color: 'muted', width: 1 });
    show0(C); C.vline(1, { color: 'green', dash: true, width: 2 }); if (w) C.fn(curve(1), { color: 'muted', dash: true, width: 2, domain: [0.85, M.spendingAt(0, 1)] }); C.fn(curve(q.Pl), { color: 'blue', width: 3, domain: [0.85, Math.min(1.08, q.cap)] }); if (q.cap < 1.08) C.fn(curve(q.Pl), { color: 'red', dash: true, width: 2, domain: [q.cap, 1.08] });
    if (m <= 1.0751) C.vline(m, { color: 'orange', width: 3 }); else { C.arrow(1.045, 12, 1.078, 12, { color: 'orange', width: 3 }); C.text(`money ${m.toFixed(2)}`, 1.075, 12, { size: 12, color: 'orange', align: 'right', baseline: 'bottom', dy: -9, plate: true }); }
    if (q.i === null) { C.vline(1, { color: 'gold', width: 7, alpha: 0.6 }); C.dot(q.cap, 0, { hollow: true, color: 'blue', r: 6 }); } else C.dot(q.y, 100 * q.i, { color: 'gold', r: 7 });
    D.hline(1, { color: 'green', dash: true, width: 2 }); if (w) D.path(steps(0.86, 1.2, 120).map((x) => [x, M.krugman(x, 0).y]), { color: 'muted', dash: true, width: 2 }); D.path(steps(0.86, 1.2, 240).map((x) => [x, M.krugman(x, w).y]), { color: 'blue', width: 3 }); D.fn((x) => x, { color: 'orange', width: 1.5, domain: [0.86, 1.06] }); D.dot(m, q.y, { color: 'gold', r: 7 });
    read = q.state === 'full' ? `Output has reached capacity, **1**. People expect a price level of ${q.Pl.toFixed(3)} later. At a zero rate they would want to spend ${q.cap.toFixed(3)}${q.cap > 1.0005 ? ', more than capacity' : ''}.\nMore demand now would push up prices. This model holds them fixed, so it gives no rate here.` : `Money ${m.toFixed(2)}, output **${q.y.toFixed(3)}**, nominal rate ${fixed(100 * q.i, 1)}%. Expected price level later: ${q.Pl.toFixed(3)} (now 1). Real rate ${fixed(100 * real, 1)}%.\n${q.state === 'trap' ? `The rate is zero and more money for now alone does nothing. Capacity needs an expected price level of ${M.PRICE_NEEDED.toFixed(3)}.` : 'The rate is above zero, so money still sets output, whatever is believed.'}${w > 0 && q.state === 'trap' && Math.abs(q.y - t.y) > 5e-4 ? ` The belief adds ${(q.y - t.y).toFixed(3)}.` : ''}`;
  };
  const quarters = () => {
    const p = stay.value / 100, g = target.value, L = lasts.value, q = M.slump(p, g), back = M.EW.normal + g, gap = Number(q.gap.toFixed(1)), line = (s, a, b, o) => s.path([[0, a], [L, a], [L, b], [24, b]], o);
    legend([['blue', 'output gap'], ['orange', 'inflation'], ['ink', 'policy rate'], ['muted', 'natural real rate: −2% in the slump, +4% after', { dash: true }], ['red', 'limit of the solution, 90.9%', { dash: true }], ['gold', 'your setting', { dot: true }], g > 0 && ['teal', 'depth with a target of 0', { dash: true }]]);
    E.hline(0, { color: 'grid' }); E.vband(0, L, { color: 'blue', alpha: 0.06 }); line(E, M.EW.low, M.EW.normal, { color: 'muted', dash: true, width: 2 }); line(E, q.rate, back, { color: 'ink', width: 3 }); line(E, q.gap, q.after, { color: 'blue', width: 6 }); line(E, q.infl, g, { color: 'orange', width: 2.5 });
    F.hline(0, { color: 'grid' }); F.vband(100 * M.P_LIMIT, 95, { color: 'red', alpha: 0.12 }); F.vline(100 * M.P_LIMIT, { color: 'red', dash: true, width: 2 }); if (g > 0) F.fn((x) => M.slump(x / 100, 0).gap, { color: 'teal', dash: true, width: 2, domain: [50, 90] }); F.fn((x) => M.slump(x / 100, g).gap, { color: 'blue', width: 3, domain: [50, 90] }); F.dot(100 * p, q.gap, { color: 'gold', r: 7 });
    read = `While it lasts: output gap **${signed(q.gap, 1)}%**, inflation ${signed(q.infl, 1)}% a year, policy rate ${fixed(q.rate, 2)}%. Expected length: ${fixed(1 / (1 - p), 1)} quarters.\n${q.bound ? `Expected inflation is ${signed(q.expected, 1)}%, so the real rate is ${fixed(q.rate - q.expected, 1)}%; the natural real rate is −2%${gap < 0 ? ', so spending is too weak. The depth does not depend on how long this one lasts.' : `. Spending holds up all the same, because a small positive gap (${signed(q.after, 2)}%) is expected after the slump.`}` : `The target alone brings the real rate down to the natural rate, −2%, so there is no slump. The small positive gap comes with any target above zero in this model.`}`;
  };
  const record = () => {
    const c = land.value, Q = RECORD[c], y = Math.max(Q.first, year.value), q = recordAt(c, y), near = zoom.value, xw = [1990, 2027], tick = [1990, 2000, 2010, 2020];
    legend([['blue', { us: 'federal funds rate, monthly', ea: 'ECB deposit facility rate', jp: 'overnight call rate, quoted annual means' }[c], c === 'jp' ? { dot: true } : {}], ['orange', Q.band, { area: true }], c === 'jp' && ['teal', 'quantitative easing begins, 19 Mar 2001', { dash: true }], c === 'ea' && near && ['red', 'lowest policy rates elsewhere, by March 2016', { dot: true }], ['purple', Q.money, c === 'jp' ? { dot: true } : {}], ['green', Q.prices], ['gold', 'year to read', { dash: true }]]);
    R.setTitle(near ? 'Short-term interest rate: only −1% to 1% shown' : 'Short-term interest rate'); R.setView(xw, near ? [-1, 1] : [-1, 9]); S.setView(xw, [30, 1000]); R.setTicks(tick, near ? [-1, -0.5, 0, 0.5, 1] : [0, 2, 4, 6, 8]); S.setTicks(tick, [50, 100, 200, 500, 1000]);
    for (const s of [R, S]) { for (const [a, b] of Q.bands) s.vband(day(a), day(b), { color: 'orange', alpha: 0.18 }); if (c === 'jp') s.vline(day('2001-03-19'), { color: 'teal', dash: true, width: 2 }); }
    R.hline(0, { color: 'ink', width: 1 }); S.hline(100, { color: 'grid' });
    if (c === 'us') R.path(FED_FUNDS.map((x, i) => [1990 + (i + 0.5) / 12, x]), { color: 'blue', width: 2.5 });
    if (c === 'ea') { const pts = []; rateSteps.forEach(([t, x], i) => pts.push([t, x], [rateSteps[i + 1]?.[0] ?? 2026.98, x])); R.path(pts, { color: 'blue', width: 2.5 }); }
    if (c === 'jp') for (const [t, , x] of JAPAN) if (!near || x <= 1) R.dot(t + 0.5, x, { color: 'blue', r: 5 });
    if (c === 'ea' && near) { for (const [, t, x] of NEIGHBOURS) R.dot(t, x, { color: 'red', r: 5 }); R.text('Switzerland, Denmark', 2013.9, -0.75, { size: 12, color: 'red', align: 'right', baseline: 'middle' }); R.text('Sweden', 2013.9, -0.5, { size: 12, color: 'red', align: 'right', baseline: 'middle' }); }
    const D0 = YEARLY[c], ref = 2007 - D0.from; S.path(D0.prices.map((x, i) => [D0.from + i + 0.5, (100 * x) / D0.prices[ref]]), { color: 'green', width: 3 }); if (c === 'jp') { const r0 = JAPAN.find((x) => x[0] === 2007)[1]; for (const [t, x] of JAPAN) S.dot(t + 0.5, (100 * x) / r0, { color: 'purple', r: 5 }); } else S.path(D0.money.map((x, i) => [D0.from + i + 0.5, (100 * x) / D0.money[ref]]), { color: 'purple', width: 3 });
    for (const s of [R, S]) s.vline(y + 0.5, { color: 'gold', dash: true, width: 2 });
    const times = (x) => `${x.toFixed(2)} times`;
    read = `**${y}**: ${q.quoted !== y ? `prices ${times(q.price)} the 2007 level. Rate and monetary base are not quoted for this year; nearest quoted year, ${q.quoted}: rate ${fixed(q.rate, 2)}%, base ${times(q.money)} 2007.` : `rate ${fixed(q.rate, 2)}%${c === 'ea' ? ' at the end of the year' : ''}, ${c === 'ea' ? 'central-bank assets' : 'monetary base'} ${times(q.money)} the 2007 level, prices ${times(q.price)}.`}${c === 'ea' && year.value < 1999 ? ' The euro starts in 1999.' : ''}\n${Q.note}`;
  };
  v.render(() => {
    const m = mode.value, two = m === 'promise' && model.value === 'dates', many = m === 'promise' && !two;
    vis([money, buy, floor], m === 'floor'); vis([model], m === 'promise'); vis([cash, lasting], two); vis([stay, target, lasts], many); vis([land, year, zoom], m === 'record');
    for (const s of [A, B]) show(s, m === 'floor'); for (const s of [C, D]) show(s, two); for (const s of [E, F]) show(s, many); for (const s of [R, S]) show(s, m === 'record');
    if (m === 'floor') atFloor(); else if (m === 'record') record(); else if (two) dates(); else quarters();
  });
  v.readout(() => read);
}

/* ── 7.16 ── */
const TITLES = { special: String.raw`“Special theory”: $M=L(i)$, $I_x=C(i)$, $I_x=S(I)$`, general: String.raw`General Theory: $M=L(I,i)$, $I_x=C(i)$, $I_x=S(I)$`, all: String.raw`Generalized: $M=L(I,i)$, $I_x=C(I,i)$, $I_x=S(I,i)$` };
/** [year, date shown, kind, who, what, sentence with the source]. The first five stand in the left list, the others in the right one. */
export const STORY = [
  [1933.92, 'Dec 1933', 'claim', 'Keynes, by a later claim', 'gave the equations in a lecture, say Young and Fuller (2022)', '**4 December 1933.** Young and Fuller (2022) claim that Keynes first gave the IS–LM equations in a lecture on this day. We know the claim from the publisher’s description only and could not check it.'],
  [1936.09, 'Feb 1936', 'record', 'Keynes', 'The General Theory: money demand depends on income and on the rate', '**February 1936.** *The General Theory* appears. In chapter 15 its demand for money already depends on income as well as on the rate of interest.'],
  [1936.7, 'Sep 1936', 'record', 'Harrod, Hicks, Meade', 'speak on Keynes’s book at a meeting in Oxford', '**September 1936.** Harrod, Hicks and Meade speak on Keynes’s book at the Econometric Society in Oxford. According to Young (1987), Hicks began to write after receiving Meade’s paper.'],
  [1937.25, '31 Mar 1937', 'record', 'Keynes to Hicks', 'little to criticise, but present income should not drive investment', '**31 March 1937.** Keynes writes to Hicks. The letter has “next to nothing to say by way of criticism”, yet objects to putting present income into the demand for investment. Readers disagree on whether this was approval.'],
  [1937.29, 'Apr 1937', 'record', 'Hicks', 'prints IS and LL; one of six authors with such equations, 1936–38', '**April 1937.** Hicks’s article appears in *Econometrica*. It is one of six: Champernowne, Reddaway, Harrod, Meade, Hicks and Lange all put Keynes into equations in 1936–38.'],
  [1953.5, '1953', 'record', 'Hansen', 'writes LM where Hicks had written LL', '**1953.** Alvin Hansen’s *A Guide to Keynes* uses the label LM. Hicks had written LL. Hansen’s version also has one sector where Hicks had two. We read this in a reference work, not in Hansen.'],
  [1981, '1980–81', 'record', 'Hicks', 'the method survives, for a causal analysis of the past', '**1980–81.** Hicks looks back. As quoted by a secondary source, the method survives as more than “a classroom gadget” for one use: a causal analysis of the past.'],
  [1987.5, '1987', 'record', 'Young', 'writes a history of the model and of who came first', '**1987.** Warren Young’s *Interpreting Mr. Keynes: The IS–LM Enigma* becomes the standard history of the model. The order of the papers of 1936 rests on it. We did not read it; we know it through Barens.'],
  [2017.3, '2017', 'claim', 'Barens', 'Keynes accepted the model, but not the use Hicks made of it; others disagree', '**2017.** Ingo Barens argues in a draft that Keynes accepted the model, which was close to Meade’s, but rejected the use Hicks made of it. Others hold that Keynes rejected the model itself.'],
];

export function hicksViz(v) {
  const mode = v.select('show', [{ value: 'systems', label: 'three systems' }, { value: 'flat', label: 'two level curves' }, { value: 'story', label: 'who said what' }], 'systems');
  const system = v.select('system', [{ value: 'special', label: 'special theory' }, { value: 'general', label: 'General Theory' }, { value: 'all', label: 'generalized' }], 'special');
  const J = v.slider('inducement to invest', -8, 8, 6, { step: 0.5, fmt: (x) => signed(x, 1) }), m = v.slider('quantity of money', -10, 10, 0, { step: 1, int: true, fmt: (x) => signed(x, 0) }), a = v.slider('investment also rises with income, by', 0, 0.3, 0.15, { step: 0.01, fmt: (x) => x.toFixed(2) }), follow = v.toggle('money is supplied so that the rate stays put', false);
  const dJ = v.slider('more inducement to invest', 0, 12, 0, { step: 0.5, fmt: (x) => signed(x, 1) }), dm = v.slider('more money', 0, 8, 5, { step: 1, int: true, fmt: (x) => signed(x, 0) }), at = v.slider('event', 1, STORY.length, 4, { step: 1, int: true, fmt: (i) => STORY[Math.round(i) - 1][1] });
  const A = panel(v, TITLES.general, { x: [30, 170], y: [0, 8.6], xticks: [50, 100, 150], xlabel: 'money income I', ylabel: 'rate of interest i (%)', height: 360, weight: 1.35 }), B = panel(v, 'Saving meets investment at this rate', { x: [30, 170], y: [0, 48], xticks: [50, 100, 150], xlabel: 'money income I', ylabel: 'value of investment, saving', height: 360 });
  const F = { x: [30, 130], y: [0, 5], xticks: [50, 75, 100, 125], xlabel: 'money income I', ylabel: 'rate of interest i (%)', height: 340 }, L = panel(v, 'Special theory: LL level everywhere', F), K = panel(v, 'General Theory: LL level at its left end', F);
  const note = { x: [0, 1], y: [0, 1], axes: false, grid: false, height: 400, minWidth: 285 }, EARLY = 5, H = v.stage({ title: '1933 to 1938', ...note }), G = v.stage({ title: '1950 to 2025', ...note });
  const legend = legends(v); let read = '';

  const systems = () => {
    const sys = system.value, fol = sys === 'general' && follow.value, o = { system: sys, J: J.value, m: m.value, a: a.value, follow: fol }, q = M.hicks(o), { I, i, X, lambda, s } = M.HICKS;
    A.setTitle(TITLES[sys]);
    const is = (j) => (x) => i + (j - q.slope * (x - I)) / q.B, ll = (n) => (x) => i + (q.kk * (x - I) - n) / lambda;
    legend([['blue', o.J ? 'IS, at the start (dashed) and now' : 'IS'], ['orange', q.m ? 'LL, at the start (dashed) and now' : 'LL'], ['ink', 'start (ring)', { dot: true }], ['gold', 'equilibrium now', { dot: true }], ['teal', o.J || Math.abs(q.x) > 1e-9 ? 'investment wanted, at the start (dashed) and now' : 'investment wanted'], ['purple', 'saving out of income']]);
    A.fn(is(0), { color: 'blue', dash: true, width: 1.5 }); A.fn(ll(0), { color: 'orange', dash: true, width: 1.5 }); A.fn(is(o.J), { color: 'blue', width: 3 }); A.fn(ll(q.m), { color: 'orange', width: 3 }); A.dot(I, i, { hollow: true, color: 'ink', r: 6 }); A.dot(I + q.y, i + q.x, { color: 'gold', r: 7 });
    name(A, 'IS', is(o.J), [45, 60, 160, 145, 75], [1.2, 6.9], { color: 'blue', dy: -14, off: [I + q.y, I] }); name(A, 'LL', ll(q.m), [160, 145, 130, 120, 80, 45], [1.4, 7.9], { color: 'orange', dy: 15, off: [I + q.y, I] });
    const inv = (j, x) => (n) => X + j - M.HICKS.beta * x + q.aa * (n - I), sav = (x) => (n) => X + s * (n - I) + q.sig * x;
    B.fn(inv(0, 0), { color: 'teal', dash: true, width: 1.5 }); B.fn(sav(q.x), { color: 'purple', width: 3 }); B.fn(inv(o.J, q.x), { color: 'teal', width: 3 }); B.dot(I, X, { hollow: true, color: 'ink', r: 6 }); B.dot(I + q.y, sav(q.x)(I + q.y), { color: 'gold', r: 7 });
    const still = Math.abs(q.x) < 1e-9, level = Math.abs(q.y) < 1e-9, rate = fixed(i + q.x, 1), both = o.J !== 0 && o.m !== 0;
    const line1 = `Money income ${!level && signed(q.y, 0) === '0' ? 'hardly moves from 100' : `**${signed(q.y, 0)}**, to ${fixed(I + q.y, 0)}`}. The rate ${still ? 'stays at 4.0%' : rate === '4.0' ? 'hardly moves from 4.0%' : `goes from 4.0% to ${rate}%`}.`;
    const why = !o.J && !q.m ? 'Nothing has moved yet.' : fol ? `Money changes by ${signed(q.m, 0)}. ${o.J > 0 ? 'This is Keynes’s point in the letter of 1937: with a suitable supply of money the rate need not rise.' : 'With less inducement to invest, this keeps the rate from falling.'}` : sys === 'special' ? (o.m ? `Money alone sets the rate${o.J ? '; the inducement to invest moves only income' : ''}.` : 'The demand for money ignores income, so the rate stays, though nothing here is a floor.') : sys === 'general' ? (both ? (level ? 'The two changes cancel in income; only the rate moves.' : `Two things act on the rate: the quantity of money, and the demand for money, which moves with income.${still ? ' Here they cancel.' : ''}`) : o.J ? 'A change in income changes the demand for money, and that acts on the rate.' : 'Money moves the rate and, through investment, income.') : a.value === 0 ? 'Investment ignores income here. Only saving is new: it also rises a little with the rate.' : Math.abs(q.slope) < 1e-9 ? 'Investment and saving respond equally to income: IS is level.' : q.slope < 0 ? 'Investment responds to income more than saving does: IS slopes upward.' : 'Investment now feeds on income as well: IS is flatter than without this.';
    read = `${line1}\n${why}`;
  };
  const flat = () => {
    const o = { dJ: dJ.value, m: dm.value }, q = M.twoFlats(o), z = M.twoFlats(), { I, i, s, beta, k, lambda } = M.HICKS, is = (j) => (x) => i + (M.DEPRESSION.J + j - s * (x - I)) / beta, ll = (n) => (x) => Math.max(M.DEPRESSION.floor, i + (k * (x - I) - n) / lambda);
    legend([['blue', o.dJ ? 'IS, at the start (dashed) and now' : 'IS'], ['orange', o.m ? 'LL, at the start (dashed) and now' : 'LL'], ['ink', 'start of the slump (ring)', { dot: true }], ['gold', 'now', { dot: true }]]);
    for (const S of [L, K]) { if (o.dJ) S.fn(is(0), { color: 'blue', dash: true, width: 1.5 }); }
    if (o.m) { L.hline(M.DEPRESSION.floor, { color: 'orange', dash: true, width: 1.5 }); K.fn(ll(0), { color: 'orange', dash: true, width: 2, n: 400 }); } L.hline(q.special.i, { color: 'orange', width: 3.5 }); K.fn(ll(o.m), { color: 'orange', width: 3.5, n: 400 });
    for (const [S, p, p0] of [[L, q.special, z.special], [K, q.flat, z.flat]]) { S.fn(is(o.dJ), { color: 'blue', width: 3 }); S.dot(p0.I, p0.i, { hollow: true, color: 'ink', r: 8 }); S.dot(p.I, p.i, { color: 'gold', r: 6.5 }); name(S, 'IS', is(o.dJ), [35, 42, 50, 60, 70, 80], [2.9, 4.6], { color: 'blue' }); }
    L.text('LL', q.special.I > 100 ? 40 : 123, q.special.i, { size: 14, weight: 700, color: 'orange', plate: true, align: 'center', dy: -12 }); name(K, 'LL', ll(o.m), [120, 112, 106, 100, 94, 88], [2.4, 4.4], { color: 'orange', off: [q.flat.I] });
    const d1 = q.special.I - z.special.I, d2 = q.flat.I - z.flat.I;
    read = `Special theory: rate ${fixed(q.special.i, 1)}%, income ${signed(d1, 0)}. Level left end: rate ${fixed(q.flat.i, 1)}%, income ${signed(d2, 0)}.\n${!o.m && !o.dJ ? 'Both begin in the same slump, at income 56 and a rate of 2%.' : !q.flat.held ? 'On the right IS has left the level part: the rate is above its floor again.' : !o.m ? 'More inducement to invest works equally in both, and no rate rises. This shift cannot tell them apart.' : !o.dJ ? 'More money lowers the rate only on the left. That is the test that tells them apart.' : 'The gap between the two is the work of money, which acts only on the left.'}`;
  };
  const story = () => {
    const n = Math.round(at.value) - 1, cur = STORY[n];
    legend([['blue', 'a dated document or event', { dot: true }], ['orange', 'a historian’s claim or reading', { dot: true }], ['gold', 'the entry explained below', { area: true }]]);
    const wrap = (text, most) => { const out = ['']; for (const w of text.split(' ')) { if (out.at(-1) && out.at(-1).length + 1 + w.length > most) out.push(w); else out[out.length - 1] += (out.at(-1) ? ' ' : '') + w; } return out; };
    STORY.forEach(([, mark, kind, who, what], i) => { const S = i < EARLY ? H : G, row = i < EARLY ? i : i - EARLY, top = 1 - row / EARLY, wide = S.width > 440, size = wide ? 15 : 12.5, line = wide ? 21 : 16, x = wide ? 0.025 : 0.04, dx = 16;
      if (i === n) S.rect(0.004, top - 0.195, 0.996, top - 0.005, { fill: 'gold', fillAlpha: 0.16, color: 'gold', width: 2, radius: 6 });
      S.dot(x, top - (line * 0.85) / S.height, { color: kind === 'claim' ? 'orange' : 'blue', r: 5.5 });
      S.text(`${mark} · ${who}`, x, top, { size, weight: 700, dx, dy: line * 0.85, baseline: 'middle', halo: false });
      wrap(what, Math.floor((S.width - 34) / (0.53 * size))).forEach((t, j) => S.text(t, x, top, { size, weight: 400, dx, dy: line * (1.85 + j), baseline: 'middle', halo: false })); });
    read = `${n + 1} of ${STORY.length}. ${cur[5]}`;
  };
  v.render(() => {
    const k = mode.value; vis([system, J], k === 'systems'); vis([m], k === 'systems' && !(system.value === 'general' && follow.value)); vis([a], k === 'systems' && system.value === 'all'); vis([follow], k === 'systems' && system.value === 'general'); vis([dJ, dm], k === 'flat'); vis([at], k === 'story');
    for (const S of [A, B]) show(S, k === 'systems'); for (const S of [L, K]) show(S, k === 'flat'); for (const S of [H, G]) show(S, k === 'story'); ({ systems, flat, story })[k]();
  });
  v.readout(() => read);
}
