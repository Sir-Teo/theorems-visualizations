// Visualizations for Big History chapter 6 (The Malthusian world). Models live in ch06.shared.js.
import * as H from './ch06.shared.js';
import { CITIES, WORLD_EST, WORLD_NOW } from './ch06.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: true, height: 310, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const span = (vals, pad = 0.06) => { const a = Math.min(...vals), b = Math.max(...vals), d = (b - a || 1) * pad; return [a - d, b + d]; };
const pct = (x, d = 0) => `${(100 * x).toFixed(d).replace('-', '−')}%`;
const signed = (x, d = 0) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d);

/* ── 6.1 ── */
export function malthusViz(v) {
  const B = v.slider('births at y = 1 (per 1000)', 28, 34, 32, { step: 0.5 }), D = v.slider('deaths at y = 1 (per 1000)', 32, 40, 36, { step: 0.5 });
  const beta = v.slider('birth response β', 4, 10, 6, { step: 0.5 }), delta = v.slider('death response δ', 4, 10, 8, { step: 0.5 });
  const c = v.slider('land share c', 0.2, 0.5, 0.4, { step: 0.05 }), m0 = v.slider('starting population ÷ resting population', 0.4, 2, 0.6, { step: 0.05 }), year = v.slider('years elapsed', 0, 600, 0, { int: true });
  const A = panel(v, 'Births and deaths fix the income', { xlabel: 'income per person y', ylabel: 'per 1000 a year' });
  const P = panel(v, 'Income drifts back', { x: [0, 600], xlabel: 'years', ylabel: 'income y' });
  const Q = panel(v, 'Population returns to rest', { x: [0, 600], xlabel: 'years', ylabel: 'population ÷ rest' });
  let read = '';
  v.render(() => {
    const m = { B: B.value, D: D.value, beta: beta.value, delta: delta.value, c: c.value }, rest = H.restIncome(m), y0 = rest * m0.value ** -m.c, now = H.malthus(m, y0, year.value);
    const lo = 0.4, hi = Math.max(3, 1.15 * y0, 1.4 * rest), rates = [H.birth(m, lo), H.death(m, lo), H.birth(m, hi), H.death(m, hi)];
    A.setView([lo, hi], [Math.min(...rates) - 2, Math.max(...rates) + 2]);
    A.vline(rest, { color: 'green', dash: true });
    A.fn((y) => H.birth(m, y), { domain: [lo, hi], color: 'blue', width: 2.5 }); A.fn((y) => H.death(m, y), { domain: [lo, hi], color: 'red', width: 2.5 });
    const b = H.birth(m, now.y), d = H.death(m, now.y);
    A.line(now.y, d, now.y, b, { color: 'gold', width: 4 }); A.dot(now.y, b, { color: 'blue', r: 5 }); A.dot(now.y, d, { color: 'red', r: 5 });
    const path = seq(0, 600, 200, (t) => ({ t, ...H.malthus(m, y0, t) }));
    P.setView([0, 600], span([...path.map((q) => q.y), rest], 0.12)); P.hline(rest, { color: 'green', dash: true }); P.path(path.map((q) => [q.t, q.y]), { color: 'teal', width: 2.5 }); P.dot(year.value, now.y, { color: 'gold', r: 6 });
    const n = path.map((q) => q.N * m0.value);
    Q.setView([0, 600], span([...n, 1], 0.12)); Q.hline(1, { color: 'green', dash: true }); Q.path(path.map((q, i) => [q.t, n[i]]), { color: 'purple', width: 2.5 }); Q.dot(year.value, now.N * m0.value, { color: 'gold', r: 6 });
    read = `Resting income $y^*=${rest.toFixed(3)}$. After ${year.value} years: income ${now.y.toFixed(3)}, births ${b.toFixed(1)}, deaths ${d.toFixed(1)}, natural increase ${signed(now.growth, 2)} per 1000 a year, population ${(now.N * m0.value).toFixed(3)} of its resting level.\nThe income gap, measured in logarithms, halves every **${Math.round(H.halfLife(m))} years**.`;
  });
  v.legend([['blue', 'births'], ['red', 'deaths'], ['green', 'resting level', { dash: true }], ['teal', 'income'], ['purple', 'population'], ['gold', 'now', { dot: true }]]);
  v.readout(() => read);
}

/* ── 6.2 ── */
export function technologyViz(v) {
  const jump = v.slider('one-off technology factor', 1, 2, 1.3, { step: 0.05 }), g = v.slider('then steady progress (% a year)', 0, 0.5, 0, { step: 0.01 }), c = v.slider('land share c', 0.2, 0.5, 0.25, { step: 0.05 });
  const s = v.slider('demographic response β + δ (per 1000)', 6, 30, 14, { step: 1 }), t = v.slider('year after the invention', 0, 1000, 0, { int: true });
  const A = panel(v, 'Income against population', { xlabel: 'population N (log)', ylabel: 'income y', xlog: true, x: [0.5, 10], y: [0.8, 2] });
  const P = panel(v, 'Income: a passing gain', { x: [-100, 1000], xlabel: 'years', ylabel: 'income y' }), Q = panel(v, 'Population: a lasting gain', { x: [-100, 1000], xlabel: 'years', ylabel: 'population N' });
  let read = '';
  v.render(() => {
    const m = { B: 32, D: 32 + 0, beta: s.value / 2, delta: s.value / 2, c: c.value }, rate = g.value / 100, k = c.value * H.slope(m), limit = Math.exp(rate / k), goal = jump.value ** (1 / c.value);
    const path = seq(-100, 1000, 330, (x) => ({ x, ...H.techShock(m, jump.value, rate, x) })), now = H.techShock(m, jump.value, rate, t.value), tech = jump.value * Math.exp(rate * t.value);
    const top = 1.1 * Math.max(...path.map((q) => q.y), limit), far = 1.4 * Math.max(...path.map((q) => q.N), goal);
    A.setScale({ xlog: true, x: [0.6, far], y: [0.7, top + 0.15] });
    A.hline(1, { color: 'green', dash: true }); A.fn((N) => N ** -c.value, { domain: [0.6, far], color: 'muted', width: 2 }); A.fn((N) => tech * N ** -c.value, { domain: [0.6, far], color: 'orange', width: 2.5 });
    const done = path.filter((q) => q.x >= 0 && q.x <= t.value); A.path([[1, 1], ...done.map((q) => [q.N, q.y]), [now.N, now.y]], { color: 'gold', width: 3 }); A.dot(1, 1, { color: 'muted', r: 5 }); A.dot(now.N, now.y, { color: 'gold', r: 6 });
    P.setView([-100, 1000], [0.9, top]); P.hline(1, { color: 'green', dash: true }); if (rate) P.hline(limit, { color: 'teal', dash: true }); P.path(path.filter((q) => q.x < 0).map((q) => [q.x, q.y]).concat([[0, 1], [0, jump.value]], path.filter((q) => q.x > 0).map((q) => [q.x, q.y])), { color: 'accent', width: 2.5 }); P.dot(t.value, now.y, { color: 'gold', r: 6 });
    Q.setView([-100, 1000], [0, 1.08 * Math.max(...path.map((q) => q.N), rate ? 0 : goal)]); if (!rate) Q.hline(goal, { color: 'green', dash: true }); Q.path(path.map((q) => [q.x, q.N]), { color: 'purple', width: 2.5 }); Q.dot(t.value, now.N, { color: 'gold', r: 6 });
    read = `Year ${t.value}: technology ×${tech.toFixed(3)}, income ×${now.y.toFixed(3)}, population ×${now.N.toFixed(3)}.\n` + (rate ? `With steady progress income settles at $e^{g/(cs)}=${limit.toFixed(3)}$ times the resting level and population grows at $g/c=${(g.value / c.value).toFixed(2)}\\%$ a year.` : `In the long run income returns to 1 and population reaches $J^{1/c}=${goal.toFixed(2)}$.`);
  });
  v.legend([['muted', 'old technology'], ['orange', 'new technology'], ['gold', 'path taken'], ['green', 'long-run level', { dash: true }], ['teal', 'income under steady progress', { dash: true }]]);
  v.readout(() => read);
}

/* ── 6.3 ── */
export function wagesViz(v) {
  const who = v.select('wage', [{ value: 'craft', label: 'building craftsman' }, { value: 'labour', label: 'building labourer' }], 'craft');
  const from = v.slider('fit from', 1210, 1700, 1240, { step: 10 }), len = v.slider('length of fit (years)', 50, 600, 360, { step: 10 }), pick = v.slider('highlighted decade', 1210, 1860, 1440, { step: 10 });
  const A = panel(v, 'Real day wage by decade', { x: [1200, 1870], y: [20, 105], xlabel: 'year', ylabel: '1860–69 = 100' }), C = panel(v, 'The same decades against population', { xlog: true, ylog: true, x: [1.8, 22], y: [22, 110], xticks: [2, 3, 5, 10, 20], yticks: [25, 50, 100], xlabel: 'population of England, millions', ylabel: 'real wage' });
  let read = '';
  v.render(() => {
    const rows = H.decades(who.value), to = Math.min(1870, from.value + len.value), f = H.wageCurve(rows, from.value, to), q = rows.find((r) => r.year === pick.value), inside = (r) => r.year >= from.value && r.year < to;
    A.vband(from.value, to, { color: 'accent', alpha: 0.08 }); A.path(rows.map((r) => [r.year + 5, r.wage]), { color: 'muted', width: 1.5 }); rows.forEach((r) => A.dot(r.year + 5, r.wage, { color: inside(r) ? 'accent' : 'orange', r: 3.5 }));
    C.path(rows.map((r) => [r.pop, r.wage]), { color: 'faint', width: 1 }); rows.forEach((r) => C.dot(r.pop, r.wage, { color: inside(r) ? 'accent' : 'orange', r: 3.5 }));
    if (f) { const xs = f.rows.map((r) => r.pop); C.fn((N) => Math.exp(f.a + f.b * Math.log(N)), { domain: [Math.min(...xs), Math.max(...xs)], color: 'accent', width: 2.5 }); }
    if (q) { A.dot(q.year + 5, q.wage, { color: 'gold', r: 7 }); C.dot(q.pop, q.wage, { color: 'gold', r: 7 }); }
    read = (f ? `Fitted ${from.value}–${to - 1} (${f.n} decades): elasticity of the real wage to population **${signed(f.b, 2)}**, correlation of logs ${signed(f.r, 2)}.` : 'Too few decades in this window for a fit.') + '\n' + (q ? `${q.year}s: population ${q.pop.toFixed(2)} million, real wage ${q.wage.toFixed(0)}` + (f ? `; the fitted curve gives ${Math.exp(f.a + f.b * Math.log(q.pop)).toFixed(0)}.` : '.') : `${pick.value}s: no wage quotation in the series.`);
  });
  v.legend([['accent', 'decades used in the fit', { dot: true }], ['orange', 'other decades', { dot: true }], ['gold', 'highlighted', { dot: true }]]);
  v.readout(() => read);
}

/* ── 6.4 ── */
const MID = WORLD_EST.map(([t, a, b]) => [t, Math.sqrt(a * b)]);
const MODERN = WORLD_NOW.filter(([t]) => t % 5 === 0 || t === 2023);
export function hyperbolaViz(v) {
  const t0 = v.slider('singular year t₀', 1960, 2200, 2027, { int: true }), last = v.slider('fit estimates up to', 1500, 1950, 1950, { step: 50 }), axis = v.select('population axis', ['logarithmic', 'linear'], 'logarithmic'), t = v.slider('year probed', 1000, 2023, 1960, { int: true });
  const A = panel(v, 'World population and one-parameter hyperbola', { x: [0, 2220], y: [80, 20000], xlabel: 'year CE', ylabel: 'millions' }), G = panel(v, 'Growth rate against population', { xlog: true, x: [150, 12000], y: [-0.45, 2.6], xlabel: 'population, millions', ylabel: '% a year' });
  let read = '';
  v.render(() => {
    const pts = MID.filter(([y]) => y <= last.value), f = H.fitHyperbola(pts, t0.value, 1), h = (y) => H.hyperbola(f.C, f.t0, 1, y), log = axis.value === 'logarithmic';
    A.setScale({ ylog: log, y: log ? [80, 20000] : [0, 10000] });
    A.vline(t0.value, { color: 'red', dash: true }); WORLD_EST.forEach(([y, a, b]) => { if (b > a) A.line(y, a, y, b, { color: 'muted', width: 2, alpha: 0.7 }); });
    A.clip(() => A.path(seq(1, t0.value - 0.5, 700, (y) => [y, h(y)]).filter((p) => p[1] < 40000), { color: 'accent', width: 2.5 }));
    MID.forEach(([y, N]) => A.dot(y, N, { color: y <= last.value ? 'orange' : 'muted', r: 3.5 })); MODERN.forEach(([y, N]) => A.dot(y, N, { color: 'green', r: 2.8 }));
    const past = H.growthRates(MID.filter(([y]) => y !== 1950).concat([WORLD_NOW[0]])), now = H.growthRates(MODERN);
    G.hline(0, { color: 'muted' }); G.fn((N) => (100 * N) / f.C, { domain: [150, 12000], color: 'accent', width: 2.5 }); G.path(now.map((q) => [q.N, q.g]), { color: 'green', width: 1.5 });
    past.forEach((q) => G.dot(q.N, q.g, { color: 'orange', r: 3.5 })); now.forEach((q) => G.dot(q.N, q.g, { color: 'green', r: 3 }));
    const y = t.value, N = h(y); if (N < 20000) A.dot(y, N, { color: 'gold', r: 6 });
    const seen = y >= 1950 ? WORLD_NOW.find((p) => p[0] === y)[1] : null;
    read = `Fit to ${pts.length} estimates: $C=${v.sci(f.C * 1e6, 3)}$ person-years, typical error ×${Math.exp(f.rms).toFixed(2)}. In ${y} the curve gives ${Number.isFinite(N) ? `${Math.round(N).toLocaleString('en')} million` : 'no value (at or past $t_0$)'}${seen ? `; recorded ${Math.round(seen).toLocaleString('en')} million` : ''}.\nThe model’s growth rate is $N/C$, a rising curve on this log axis. Since the mid-1960s the observed rate has fallen while population kept rising.`;
  });
  v.legend([['muted', 'range of estimates'], ['orange', 'middle of the range', { dot: true }], ['accent', 'hyperbola N = C/(t₀ − t)'], ['green', 'annual series from 1950', { dot: true }], ['red', 'singular year', { dash: true }]]);
  v.readout(() => read);
}

/* ── 6.5 ── */
const LABELLED = { Constantinople: 'nw', Genoa: 'w', Marseilles: 'sw', Paris: 'e', London: 'e', Hamburg: 'se', Stockholm: 'e', Barcelona: 's', York: 'w', Venice: 'ne' };
export function plagueViz(v) {
  const day = v.slider('months since June 1347', 0, 66, 18, { int: true }), R0 = v.slider('R₀ within a town', 1.1, 3, 1.6, { step: 0.05 }), days = v.slider('infectious period (days)', 6, 20, 14, { int: true });
  const sea = v.slider('sea distance scale (km)', 200, 1200, 300, { step: 50 }), land = v.slider('land distance scale (km)', 50, 400, 150, { step: 10 }), mix = v.slider('contact between towns', 1e-5, 0.01, 1e-3, { log: true }), kill = v.slider('deaths per infection', 0.3, 0.9, 0.7, { step: 0.05 });
  const M = v.stage({ title: 'Infection moving along chosen routes', axes: false, full: true, height: 430 }), G = v.globe(M, { projection: 'lambert', center: [11.5, 48.6], zoom: 8.2, graticule: false, drag: false });
  const Y = panel(v, 'Arrival: model against recorded year', { x: [1347, 1351.5], y: [1347, 1353], xticks: [[1347.5, '1347'], [1348.5, '1348'], [1349.5, '1349'], [1350.5, '1350']], yticks: [1347, 1348, 1349, 1350, 1351, 1352], xlabel: 'recorded year', ylabel: 'model date' });
  const D = panel(v, 'Mortality: one R₀ gives one number', { x: [0, 100], y: [0, 12], xlabel: 'share of townspeople dying, %', ylabel: 'towns' });
  let key = '', run, read = '';
  v.render(() => {
    const k = [R0, days, sea, land, mix].map((c) => c.value).join(); if (k !== key) { run = H.plague({ R0: R0.value, days: days.value, sea: sea.value, land: land.value, coupling: mix.value }); key = k; }
    const T = day.value * 30.4375, fr = run.frames[Math.min(run.frames.length - 1, Math.round(T / run.every))];
    G.draw({ graticule: false });
    H.LINKS.forEach((l) => G.path([CITIES[l.a].slice(1, 3), CITIES[l.b].slice(1, 3)], { color: l.kind === 'sea' ? 'blue' : 'orange', width: 1.3, alpha: 0.55, dash: l.kind === 'sea' }));
    CITIES.map((c, i) => [...c.slice(0, 3), i]).sort((a, b) => !!LABELLED[a[0]] - !!LABELLED[b[0]]).forEach(([name, lon, lat, i]) => { const p = G.project(lon, lat), hit = 1 - fr.S[i], state = run.arrive[i] === null || run.arrive[i] > T ? 'muted' : fr.I[i] > 1e-3 || fr.S[i] > 1 / R0.value ? 'red' : 'purple'; M.dot(p[0], p[1], { color: state, r: 3.5 + 6 * hit, label: LABELLED[name] ? name : undefined, labelPos: LABELLED[name] }); });
    [1347, 1348, 1349, 1350].forEach((y) => Y.rect(y, y, y + 1, y + 1, { fill: 'green', fillAlpha: 0.16, stroke: false }));
    let ok = 0, reached = 0;
    const slot = {}; CITIES.forEach(([, , , y], i) => { slot[y] = (slot[y] ?? 0) + 1; const n = CITIES.filter((c) => c[3] === y).length, x = y + slot[y] / (n + 1), at = run.arrive[i]; if (at === null) return; const m = H.yearOf(at), good = Math.floor(m) === y; ok += good; if (at <= T) reached++; if (m < 1353) Y.dot(x, m, { color: good ? 'green' : 'red', r: 4 }); });
    const z = H.finalSize(R0.value), death = 100 * z * kill.value; D.hist(CITIES.map((c) => c[4]), { bins: 10, range: [0, 100], color: 'purple' }); D.vline(death, { color: 'red', width: 3 });
    const common = CITIES.filter((c) => c[3] === 1348).length;
    read = `${v.fix(day.value, 0)} months on (${H.yearOf(T).toFixed(1)}): ${reached} of ${CITIES.length} towns reached. The model hits the recorded calendar year in **${ok} of ${CITIES.length}** towns; answering “1348” for every town would score ${common}.\nFinal size $z=1-e^{-R_0z}=${z.toFixed(3)}$, so modelled mortality is ${death.toFixed(0)}% wherever links are weak, as here; the reported figures average ${H.mean(CITIES.map((c) => c[4])).toFixed(0)}% and run from 10% to 75%.`;
  });
  v.legend([['blue', 'sea link', { dash: true }], ['orange', 'land link'], ['muted', 'not yet reached', { dot: true }], ['red', 'epidemic / wrong year', { dot: true }], ['purple', 'epidemic over / reported mortality', { dot: true }], ['green', 'right year', { dot: true }]]);
  v.readout(() => read);
}

/* ── 6.6 ── */
export function labourViz(v) {
  const who = v.select('worker', [{ value: 'craft', label: 'craftsman' }, { value: 'labour', label: 'labourer' }], 'labour'), year = v.slider('year', 1342, 1600, 1360, { int: true });
  const A = panel(v, 'Up the curve and back, 1300s–1590s', { x: [1.7, 5.8], xlabel: 'population, millions', ylabel: 'real wage, 1860–69 = 100' }), B = panel(v, 'Wages, prices and what was left', { x: [1340, 1600], xlabel: 'year', ylog: true, yticks: [0.75, 1, 1.5, 2, 3, 4], ylabel: 'times the 1340–47 level (log)' }), C = panel(v, 'Craftsman’s wage ÷ labourer’s', { x: [1300, 1600], y: [1, 2.2], xlabel: 'year', ylabel: 'ratio' });
  const cache = {}; let read = '';
  v.render(() => {
    const w = who.value, data = (cache[w] ??= { rows: H.decades(w).filter((r) => r.year >= 1300 && r.year < 1600), split: seq(1342, 1600, 258, (y) => ({ y, ...H.decompose(w, Math.round(y)) })) }), rows = data.rows;
    A.setView([1.7, 5.8], span(rows.map((r) => r.wage), 0.1)); A.path(rows.map((r) => [r.pop, r.wage]), { color: 'teal', width: 1.6 });
    rows.forEach((r) => A.dot(r.pop, r.wage, { color: 'teal', r: 4, label: [1300, 1350, 1440, 1590].includes(r.year) ? `${r.year}s` : undefined, labelPos: r.year === 1590 ? 'ne' : r.year === 1440 || r.year === 1300 ? 'e' : 'sw' }));
    const now = H.decompose(w, year.value), cur = rows.find((r) => r.year === Math.min(1590, 10 * Math.floor(year.value / 10))); A.dot(cur.pop, cur.wage, { color: 'gold', r: 7 });
    B.setScale({ ylog: true, x: [1340, 1600], y: span(data.split.flatMap((q) => [q.nominal, q.prices, q.real]), 0.08).map(Math.exp) }); B.hline(1, { color: 'muted' }); B.vline(1349, { color: 'red', dash: true });
    for (const [key, color] of [['nominal', 'blue'], ['prices', 'orange'], ['real', 'green']]) { B.path(data.split.map((q) => [q.y, Math.exp(q[key])]), { color, width: 2 }); B.dot(year.value, Math.exp(now[key]), { color, r: 5 }); }
    const ratio = (y) => H.average('craft', y - 5, y + 5) / H.average('labour', y - 5, y + 5); C.vline(1349, { color: 'red', dash: true }); C.path(seq(1305, 1595, 145, (y) => [y, ratio(Math.round(y))]), { color: 'purple', width: 2.5 }); C.dot(year.value, ratio(year.value), { color: 'gold', r: 6 });
    read = `${year.value}, five-year averages against 1340–47: money wage ×${Math.exp(now.nominal).toFixed(2)}, cost of living ×${Math.exp(now.prices).toFixed(2)}, so real wage ×**${Math.exp(now.real).toFixed(2)}**.\nPopulation ${H.england(year.value).pop.toFixed(2)} million (${H.england(1348).pop.toFixed(2)} million in 1348). Craftsman to labourer wage ratio ${ratio(year.value).toFixed(2)}.`;
  });
  v.legend([['teal', 'decade averages (left)', { dot: true }], ['blue', 'money wage'], ['orange', 'cost of living'], ['green', 'real wage'], ['purple', 'skill premium'], ['red', 'plague, 1348–49', { dash: true }], ['gold', 'selected year', { dot: true }]]);
  v.readout(() => read);
}

/* ── 6.7 ── */
export function marriageViz(v) {
  const M = v.slider('women’s age at first marriage', 16, 32, 25.2, { step: 0.1 }), never = v.slider('women never marrying (%)', 0, 30, 12, { step: 1 }), k = v.slider('β + δ (per 1000)', 14, 34, 30, { step: 1 });
  v.button('England before 1790', () => { M.set(25.2); never.set(12); }); v.button('China about 1800', () => { M.set(19); never.set(1); });
  const A = v.stage({ title: '100 women, ages 16 to 45', axes: 'box', gutter: true, x: [0, 100], y: [16, 45], xlabel: 'women who survive to 45', ylabel: 'age', yticks: [16, 20, 25, 30, 35, 40, 45], height: 310, minWidth: 285 });
  const B = panel(v, 'Births per woman', { x: [0, 4], y: [0, 10], xticks: [[0.7, 'potential'], [2, 'wives'], [3.3, 'all women']], ylabel: 'births to age 45' }), C = panel(v, 'Fewer births, higher resting income', { x: [0.6, 3], xlabel: 'income y (early marriage rests at 1)', ylabel: 'per 1000 a year' });
  let read = '';
  v.render(() => {
    const p = never.value / 100, z = H.marriagePattern(M.value, p), wed = 100 * (1 - p);
    A.rect(wed, 16, 100, 45, { fill: 'red', fillAlpha: 0.35, stroke: false }); A.rect(0, 16, wed, M.value, { fill: 'orange', fillAlpha: 0.4, stroke: false }); A.rect(0, M.value, wed, 45, { fill: 'green', fillAlpha: 0.35, stroke: false }); A.line(0, M.value, wed, M.value, { color: 'ink', width: 2 }); A.line(wed, 16, wed, 45, { color: 'ink', width: 2 });
    const bar = (x, y0, y1, c) => B.rect(x - 0.45, y0, x + 0.45, y1, { fill: c, fillAlpha: 0.55, color: c }); bar(0.7, 0, z.max, 'blue'); bar(2, 0, z.wife, 'green'); bar(2, z.wife, z.max, 'orange'); bar(3.3, 0, z.all, 'green'); bar(3.3, z.all, z.wife, 'red'); bar(3.3, z.wife, z.max, 'orange');
    [[0.7, z.max, z.max], [2, z.wife, z.wife], [3.3, z.all, z.all]].forEach(([x, y, n]) => B.text(n.toFixed(1), x, y - 0.15, { align: 'center', baseline: 'top', size: 13 }));
    const B0 = 40, cut = B0 * (z.all / z.max), sl = k.value / 2, base = (y) => B0 + sl * Math.log(y), low = (y) => cut + sl * Math.log(y), death = (y) => B0 - sl * Math.log(y), rest = Math.exp((B0 - cut) / k.value), hi = Math.max(3, 1.15 * rest);
    C.setView([0.6, hi], [Math.min(low(0.6), death(hi)) - 2, death(0.6) + 3]); C.fn(base, { domain: [0.6, hi], color: 'blue', dash: true }); C.fn(low, { domain: [0.6, hi], color: 'blue', width: 2.5 }); C.fn(death, { domain: [0.6, hi], color: 'red', width: 2.5 }); C.dot(1, B0, { color: 'muted', r: 5 }); C.dot(rest, death(rest), { color: 'green', r: 7 }); C.line(1, B0, 1, Math.min(low(0.6), death(hi)) - 2, { color: 'muted', dash: true, width: 1 }); C.line(rest, death(rest), rest, Math.min(low(0.6), death(hi)) - 2, { color: 'green', dash: true, width: 1.5 });
    read = `A wife marrying at ${M.value.toFixed(1)} who survives to 45 has ${z.wife.toFixed(2)} births at the English rates; averaged over all women, **${z.all.toFixed(2)}** instead of ${z.max.toFixed(2)}. Late marriage removes ${z.late.toFixed(2)} and non-marriage ${z.single.toFixed(2)}, or ${pct(z.averted)} together.\nIn the illustrative income model that raises the resting income from 1 to **${rest.toFixed(2)}**.`;
  });
  v.legend([['green', 'married years / births'], ['orange', 'lost to late marriage'], ['red', 'lost to never marrying (left); deaths (right)'], ['blue', 'potential births (centre); birth schedule (right)']]);
  v.readout(() => read);
}

/* ── 6.8 ── */
export function richestViz(v) {
  const view = v.select('count', [{ value: 'nbar', label: 'as if all groups wed equally' }, { value: 'n', label: 'including the single and childless' }], 'nbar');
  const w = v.slider('carriers’ children ÷ others’ children', 0.8, 2, 1.3, { step: 0.05 }), h = v.slider('faithfulness of transmission h', 0, 1, 0.5, { step: 0.05 }), gens = v.slider('generations', 1, 30, 20, { int: true });
  const A = panel(v, 'Wills, Suffolk 1620–38', { x: [0, 4], y: [0, 2.4], xticks: [[0.7, '£0–9'], [2, '£500–999'], [3.3, '£1000+']], ylabel: 'adult sons per man' }), B = panel(v, 'Parish registers, six groups', { x: [0, 6], y: [1.85, 2.35], xticks: H.GROUPS.map((g, i) => [i + 0.5, ['Lab.', 'Husb.', 'Craft', 'Trade', 'Farm', 'Upper'][i]]), ylabel: 'net reproduction' }), C = panel(v, 'Would a trait spread?', { y: [0, 1], xlabel: 'generation', ylabel: 'share carrying it' });
  let read = '';
  v.render(() => {
    [[0.7, 135 / 140], [2, 220 / 116], [3.3, 338 / 168]].forEach(([x, y]) => { A.rect(x - 0.45, 0, x + 0.45, y, { fill: 'accent', fillAlpha: 0.5, color: 'accent' }); A.text(y.toFixed(2), x, y + 0.05, { align: 'center', baseline: 'bottom', size: 13 }); }); A.hline(1, { color: 'green', dash: true });
    const best = H.GROUPS.reduce((a, g) => (g[view.value] > a[view.value] ? g : a));
    H.GROUPS.forEach((g, i) => { const y = g[view.value], o = g[view.value === 'n' ? 'nbar' : 'n']; B.line(i + 0.5, o, i + 0.5, y, { color: 'faint', width: 2 }); B.dot(i + 0.5, o, { color: 'muted', r: 3.5, hollow: true }); B.dot(i + 0.5, y, { color: g === best ? 'gold' : 'purple', r: 6 }); });
    let p = 0.1; const path = [[0, p]]; for (let i = 1; i <= gens.value; i++) path.push([i, (p = H.transmit(p, w.value, h.value))]);
    C.setView([0, gens.value], [0, 1]); C.hline(0.1, { color: 'muted', dash: true }); C.path(path, { color: 'accent', width: 2 }); path.forEach(([x, y]) => C.dot(x, y, { color: 'accent', r: 3 }));
    read = `Registers, ${view.value === 'n' ? 'counting everyone' : 'with average marriage and childlessness given to every group'}: highest for **${best.name.toLowerCase()}** (${best[view.value].toFixed(2)}); upper class ${H.GROUPS[5][view.value].toFixed(2)}, labourers ${H.GROUPS[0][view.value].toFixed(2)}.\nTrait model: from 10% to **${pct(p, 1)}** after ${gens.value} generations. With $h=0$ it never moves, however large the difference in family size.`;
  });
  v.legend([['accent', 'sons per man; trait share'], ['green', 'one son per man', { dash: true }], ['purple', 'selected count', { dot: true }], ['gold', 'highest group', { dot: true }], ['muted', 'the other count', { dot: true }]]);
  v.readout(() => read);
}

/* ── 6.9 ── */
export function climateViz(v) {
  const key = v.select('compare summers with', [{ value: 'revolts', label: 'revolts begun' }, { value: 'prices', label: 'English price growth' }], 'revolts'), from = v.slider('window starts', 1500, 1700, 1500, { step: 10 }), len = v.slider('window length (years)', 80, 300, 120, { step: 10 }), width = v.select('bin', [{ value: 10, label: '10 years' }, { value: 20, label: '20 years' }], 10);
  const T = panel(v, 'European summers and the chosen series', { x: [1500, 1800], y: [-1.85, 0.7], xlabel: 'year', ylabel: 'summer anomaly, °C' }), U = panel(v, 'Revolts begun', { x: [1500, 1800], xlabel: 'year' }), S = panel(v, 'One dot per bin', { x: [-1.2, 0.3], xlabel: 'mean summer anomaly, °C' }), W = panel(v, 'Same length, other starting years', { x: [1490, 1725], y: [-1, 1], xlabel: 'window start', ylabel: 'correlation r' });
  let memo = '', scan = [], read = '';
  v.render(() => {
    const wd = Number(width.value), k = key.value, L = Math.min(len.value, 1800 - from.value), end = from.value + wd * Math.floor(L / wd), all = H.climateBins(1500, 1800, wd), bins = H.climateBins(from.value, end, wd), r = H.correlate(bins, k), color = k === 'revolts' ? 'red' : 'orange';
    T.setTitle('European summer temperature'); U.setTitle(k === 'revolts' ? 'Peasant revolts begun' : 'English cost of living, % growth a year'); U.setLabels(undefined, k === 'revolts' ? 'number per bin' : '% a year'); S.setLabels(undefined, k === 'revolts' ? 'revolts begun' : 'price growth, % a year');
    for (const s of [T, U]) s.vband(from.value, end, { color: 'accent', alpha: 0.09 });
    T.path(seq(1500, 1799, 299, (y) => [y, H.summer(Math.round(y))]), { color: 'faint', width: 1 }); all.forEach((b) => T.line(b.year, b.temp, b.year + wd, b.temp, { color: 'blue', width: 3 }));
    const vals = all.map((b) => b[k]), yr = k === 'revolts' ? [0, Math.max(...vals) + 0.6] : span(vals, 0.12); U.setView([1500, 1800], yr); all.forEach((b) => U.rect(b.year, 0, b.year + wd, b[k], { fill: color, fillAlpha: 0.5, color })); U.hline(0, { color: 'muted' });
    S.setView([-1.2, 0.3], k === 'revolts' ? [-0.5, yr[1]] : yr); const f = H.ols(bins.map((b) => b.temp), bins.map((b) => b[k])); S.fn((x) => f.a + f.b * x, { color: 'accent', width: 2 }); bins.forEach((b) => S.dot(b.temp, b[k], { color, r: 4.5 }));
    const id = [k, wd, end - from.value].join(); if (id !== memo) { scan = []; for (let a = 1500; a + end - from.value <= 1800; a += 10) scan.push([a, H.correlate(H.climateBins(a, a + end - from.value, wd), k).r]); memo = id; }
    W.hline(0, { color: 'muted' }); if (scan.length > 1) W.path(scan, { color: 'purple', width: 2 }); scan.forEach(([a, y]) => W.dot(a, y, { color: 'purple', r: 3.5 })); W.dot(from.value, r.r, { color: 'gold', r: 7 });
    const rs = scan.map((q) => q[1]);
    read = `${from.value}–${end - 1}, ${r.n} bins: correlation of warmth with ${k === 'revolts' ? 'revolts begun' : 'price growth'} **${signed(r.r, 2)}**. A “cold brings crisis” link needs a **negative** value. Sliding one series past the other gives a correlation at least this strong, of either sign, in ${r.hits} of the ${r.shifts} other alignments.\nMoving a window of this length across 1500–1799 gives values from ${signed(Math.min(...rs), 2)} to ${signed(Math.max(...rs), 2)}.`;
  });
  v.legend([['faint', 'single summers'], ['blue', 'bin mean temperature'], ['red', 'revolts'], ['orange', 'price growth'], ['purple', 'correlation by window'], ['gold', 'chosen window', { dot: true }]]);
  v.readout(() => read);
}

/* ── 6.10 ── */
const ZOOM = { all: [1264, 1870], plague: [1300, 1500], long: [1480, 1660], modern: [1700, 1870] };
export function centuriesViz(v) {
  const zoom = v.select('period', [{ value: 'all', label: '1264–1869' }, { value: 'plague', label: 'after the Black Death' }, { value: 'long', label: 'the sixteenth-century fall' }, { value: 'modern', label: 'the rise after 1800' }], 'all'), half = v.slider('smoothing: years either side', 0, 15, 5, { int: true }), year = v.slider('year', 1264, 1869, 1450, { int: true });
  const food = v.slider('grain price relative', 0.5, 4, 2, { step: 0.1 }), rich = v.slider('meat, dairy and drink price relative', 0.5, 4, 1.4, { step: 0.1 }), cloth = v.slider('fuel and cloth price relative', 0.5, 4, 1.1, { step: 0.1 });
  const A = panel(v, 'Basket cost and craftsman’s day wage', { ylog: true, xlabel: 'year', ylabel: '1451–75 = 100', full: true }), B = panel(v, 'Their ratio, with population', { xlabel: 'year', ylabel: 'real wage; population index' }), C = panel(v, 'Why the basket’s weights matter', { x: [0, 4], y: [0, 4.2], xticks: [[0.7, 'varied'], [2, 'grain-heavy'], [3.3, 'grain only']], ylabel: 'cost, base year = 1' });
  const rows = H.centuries('craft'), cache = {}; let read = '';
  v.render(() => {
    const s = (cache[half.value] ??= Object.fromEntries(['price', 'wage', 'real'].map((k) => [k, H.smooth(rows, k, half.value)]))), [a, b] = ZOOM[zoom.value], cut = (p) => p.filter(([y]) => y >= a && y <= b), P = cut(s.price), W = cut(s.wage), R = cut(s.real), pop = rows.filter((r) => r.year >= a && r.year <= b).map((r) => [r.year, (100 * r.pop) / 5]);
    const both = [...P, ...W].map((p) => p[1]); A.setScale({ ylog: true, x: [a, b], y: [Math.min(...both) / 1.15, Math.max(...both) * 1.15] }); A.path(P, { color: 'orange', width: 2.2 }); A.path(W, { color: 'blue', width: 2.2 });
    B.setView([a, b], [0, 1.08 * Math.max(...R.map((p) => p[1]), ...pop.map((p) => Math.min(p[1], 180)))]); B.clip(() => { B.path(pop, { color: 'purple', width: 1.8, dash: true }); B.path(R, { color: 'green', width: 2.5 }); });
    const e = rows.find((r) => r.year === year.value), q = e && { price: s.price.find((p) => p[0] === year.value)[1], wage: s.wage.find((p) => p[0] === year.value)[1], real: s.real.find((p) => p[0] === year.value)[1] };
    if (q && year.value >= a && year.value <= b) { A.dot(year.value, q.price, { color: 'orange', r: 6 }); A.dot(year.value, q.wage, { color: 'blue', r: 6 }); B.dot(year.value, q.real, { color: 'green', r: 6 }); }
    const rel = [food.value, rich.value, cloth.value], sets = [[0.7, [20, 60, 20]], [2, [60, 25, 15]], [3.3, [100, 0, 0]]];
    sets.forEach(([x, wt]) => { let y = 0; ['gold', 'red', 'teal'].forEach((c, i) => { const d = (wt[i] / 100) * rel[i]; if (d > 0) C.rect(x - 0.45, y, x + 0.45, y + d, { fill: c, fillAlpha: 0.55, color: c }); y += d; }); C.text(y.toFixed(2), x, y + 0.06, { align: 'center', baseline: 'bottom', size: 13 }); });
    read = (q ? `${year.value}: basket ${q.price.toFixed(0)}, wage ${q.wage.toFixed(0)}, ratio **${q.real.toFixed(0)}** (1451–75 = 100; averaged over ${2 * half.value + 1} years).${year.value < a || year.value > b ? ' This year lies outside the period shown, so it is not marked.' : ''}` : `${year.value}: no paired wage and price quotation.`) + `\nWith your chosen price rises, a man whose money wage doubled can buy ${pct(2 / H.basket([20, 60, 20], rel))} of his base-year standard on the varied basket, ${pct(2 / H.basket([60, 25, 15], rel))} on the grain-heavy one and ${pct(2 / rel[0])} on grain alone.`;
  });
  v.legend([['orange', 'cost of the basket'], ['blue', 'craftsman’s day wage'], ['green', 'wage ÷ basket'], ['purple', 'population, 5 million = 100', { dash: true }], ['gold', 'grain'], ['red', 'meat, dairy, drink'], ['teal', 'fuel, cloth']]);
  v.readout(() => read);
}

/* ── 6.11 ── */
const PAPER = { K: 1.79e5, k: 0.99, t0: 2026.87 }; // K in million person-years^k
export function doomsdayViz(v) {
  const t0 = v.slider('doomsday t₀', 1960, 2300, 2026.87, { step: 0.01 }), last = v.slider('estimates known up to', 1500, 1950, 1950, { step: 50 }), later = v.toggle('show what happened after 1950', true);
  const best = () => H.bestHyperbola(MID.filter(([y]) => y <= last.value));
  v.button('Best t₀ for these estimates', () => t0.set(Math.max(1960, Number(best().t0.toFixed(2)))));
  const A = panel(v, 'Straight only if t₀ is right', { xlog: true, ylog: true, x: [2.5, 2400], y: [60, 40000], xlabel: 'years left until your t₀ (log)', ylabel: 'population, millions' }), E = panel(v, 'How well does the data pin t₀?', { x: [1960, 2300], xlabel: 't₀', ylabel: 'typical error, %' }), R = panel(v, 'Recorded ÷ the 1960 formula', { ylog: true, x: [1900, 2024], y: [0.1, 2], yticks: [0.1, 0.2, 0.5, 1, 2], xlabel: 'year', ylabel: 'ratio' });
  let memo = 0, curve = [], opt = 0, read = '';
  v.render(() => {
    const pts = MID.filter(([y]) => y <= last.value), f = H.fitHyperbola(pts, t0.value), left = (t) => t0.value - t;
    A.fn((x) => f.C / x ** f.k, { domain: [2.5, 2400], color: 'accent', width: 2.5 });
    A.path(seq(0, 1, 200, (u) => { const x = 2.5 * 960 ** u, t = t0.value - x; return t < PAPER.t0 ? [x, H.hyperbola(PAPER.K, PAPER.t0, PAPER.k, t)] : null; }), { color: 'purple', dash: true, width: 2 });
    MID.forEach(([y, N]) => { if (left(y) > 0) A.dot(left(y), N, { color: y <= last.value ? 'orange' : 'muted', r: 4 }); }); if (later.value) MODERN.forEach(([y, N]) => { if (left(y) > 2.5) A.dot(left(y), N, { color: 'green', r: 3 }); });
    if (memo !== last.value) { curve = seq(1960, 2300, 170, (t) => [t, 100 * (Math.exp(H.fitHyperbola(pts, t).rms) - 1)]); opt = best().t0; memo = last.value; }
    E.setView([1960, 2300], span(curve.map((p) => p[1]), 0.12)); E.vline(PAPER.t0, { color: 'purple', dash: true }); E.path(curve, { color: 'orange', width: 2.5 }); E.dot(t0.value, 100 * (Math.exp(f.rms) - 1), { color: 'gold', r: 7 });
    R.hline(1, { color: 'purple', dash: true }); const ratio = ([y, N]) => [y, N / H.hyperbola(PAPER.K, PAPER.t0, PAPER.k, y)]; MID.filter(([y]) => y >= 1900 && y < 1950).forEach((p) => R.dot(...ratio(p), { color: p[0] <= last.value ? 'orange' : 'muted', r: 4 })); if (later.value) R.path(WORLD_NOW.map(ratio), { color: 'green', width: 2.5 });
    const at = (y) => H.hyperbola(PAPER.K, PAPER.t0, PAPER.k, y), got = (y) => WORLD_NOW.find((p) => p[0] === y)[1];
    read = `With $t_0=${t0.value.toFixed(2)}$ these ${pts.length} estimates give $k=${f.k.toFixed(3)}$ and a typical error of ${(100 * (Math.exp(f.rms) - 1)).toFixed(1)}%. ${opt < 1960 ? `The best date for these estimates is ${opt.toFixed(0)}, before this slider begins; the formula fails that early.` : `The best date for them is ${opt.toFixed(1)}.`} The paper, from its own estimates, reported $k=0.990\\pm0.009$ and $t_0=2026.87\\pm5.50$.` + (later.value ? `\nThe 1960 formula gives ${(at(1975) / 1000).toFixed(2)} billion for 1975 (recorded ${(got(1975) / 1000).toFixed(2)}), ${(at(2000) / 1000).toFixed(2)} for 2000 (recorded ${(got(2000) / 1000).toFixed(2)}) and ${(at(2023) / 1000).toFixed(0)} for 2023 (recorded ${(got(2023) / 1000).toFixed(2)}).` : '');
  });
  v.legend([['orange', 'estimates used', { dot: true }], ['muted', 'estimates held back', { dot: true }], ['accent', 'best line for your t₀'], ['purple', 'the 1960 formula', { dash: true }], ['green', 'recorded since 1950']]);
  v.readout(() => read);
}
