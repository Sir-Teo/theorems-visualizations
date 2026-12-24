// Visualizations for SOC 8.9 (Braess’s paradox in real networks) and 8.10 (congestion pricing). Models: ch08d.model.shared.js; data: ch08d.data.shared.js.
import * as M from './ch08d.model.shared.js';
import { SEOUL, STOCKHOLM } from './ch08d.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const show = (stages, on) => stages.forEach((s) => { s.el.style.display = on ? '' : 'none'; });
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const key = JSON.stringify(rows); if (key !== shown) { shown = key; v.legend(rows); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const signed = (x, d = 1) => (Number(Math.abs(x).toFixed(d)) === 0 ? fixed(0, d) : x > 0 ? `+${fixed(x, d)}` : fixed(x, d));
const comma = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const euro = (x) => `€${x.toFixed(2)}`;
/** Decimals, from d upwards, at which two different numbers no longer print alike (at most 6). */
const apart = (x, y, d) => { while (d < 6 && x !== y && x.toFixed(d) === y.toFixed(d)) d++; return d; };
const round5 = (x) => Math.ceil(x / 5) * 5;

/* ── The network of 1968, as a map ── */
const HOME = [0, 0], NORTH = [1.5, 1.05], SOUTH = [1.5, -1.05], WORK = [3, 0], ROADS = { hn: [HOME, NORTH], nw: [NORTH, WORK], hs: [HOME, SOUTH], sw: [SOUTH, WORK], ns: [NORTH, SOUTH] };
const mapPanel = (v, title, o = {}) => v.stage({ title, axes: false, equal: true, x: [-0.35, 3.35], y: [-1.5, 1.5], height: 310, minWidth: 285, ...o });
/** Bands as wide as the flow: blue for the two old ways, orange for the way over the link. `ways` = flows [over North, over South, over the link]. */
function drawMap(S, ways, { gone = null, toll = null } = {}) {
  const [n, s, z] = ways, load = { hn: [n, z], nw: [n, 0], hs: [s, 0], sw: [s, z], ns: [0, z] }, unit = 0.034, narrow = { hn: 1, sw: 1 };
  for (const [k, [p, q]] of Object.entries(ROADS)) {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, side = k === 'hn' ? 1 : k === 'sw' ? -1 : 1, [a, b] = load[k], all = (a + b) * unit;
    if (k === gone) { S.line(p[0], p[1], q[0], q[1], { color: 'red', dash: [5, 5], width: 2 }); continue; }
    S.line(p[0], p[1], q[0], q[1], { color: 'muted', width: 1.5, alpha: 0.6 });
    let at = (side * all) / 2; for (const [w, color] of [[a * unit, 'blue'], [b * unit, 'orange']]) { if (w < 1e-4) continue; const e = at - side * w, c = (P, o) => [P[0] + nx * o, P[1] + ny * o]; S.poly([c(p, at), c(q, at), c(q, e), c(p, e)], { fill: color, fillAlpha: 0.85, stroke: false }); at = e; }
  }
  for (const [P, t, y] of [[HOME, 'home', -0.24], [WORK, 'work', -0.24], [NORTH, 'North', 0.23], [SOUTH, 'South', -0.23]]) { S.dot(P[0], P[1], { r: 6, color: 'ink' }); S.text(t, P[0], P[1] + y, { size: 13, align: 'center', baseline: 'middle', weight: 600 }); }
  const label = (k, x, y, align, slope, free) => { if (k === gone) { S.text('closed', x, y, { size: 12, align, baseline: 'middle', color: 'red' }); return; } const f = load[k][0] + load[k][1], rows = k === 'ns' ? [`10 + ${f.toFixed(1)}`, `= ${(10 + f).toFixed(1)}`] : [slope === 10 ? `10 × ${f.toFixed(2)} = ${(10 * f).toFixed(1)}` : `${free} + ${f.toFixed(1)} = ${(free + f).toFixed(1)}`]; if (toll) rows.push(`toll ${toll[k].toFixed(1)}`);
    rows.forEach((t, i) => S.text(t, x, y + 0.21 * ((rows.length - 1) / 2 - i), { size: 12, align, baseline: 'middle', color: t.startsWith('toll') ? 'purple' : 'ink' })); }, h = toll ? 0.97 : 0.98, low = toll ? 1.1 : 0.98, w = 0.37;
  label('hn', w, h, 'center', 10); label('nw', 3 - w, h, 'center', 1, 50); label('hs', w, -low, 'center', 1, 50); label('sw', 3 - w, -low, 'center', 10); label('ns', 1.66, 0, 'left', 1, 10);
}

/* ── 8.9 ── */
const REPORTS = {
  book: 'Easley and Kleinberg’s textbook: faster, with roughly the same traffic. Taken at their word, this needs the paradox. But the book gives no figures; it cites another work.',
  study: 'The monitoring study of 2012: right after the work, speed fell and volume rose. **These signs decide nothing.** Road trips fell too: drivers changed their habits.',
  city: 'The city’s own page: no definite difference in downtown flow over five months of works. Elsewhere on the page: 2.3% fewer vehicles entering downtown. **Nothing here needs the paradox.**',
};
export function closureViz(v) {
  const mode = v.select('show', [{ value: 'open', label: 'open a road' }, { value: 'close', label: 'close a road' }, { value: 'seoul', label: 'four reports on Seoul' }], 'open');
  const day = v.slider('days since the new road opened', 0, 60, 4, { int: true }), total = v.slider('traffic (thousand cars an hour)', 0.5, 12, 6, { step: 0.1 });
  const cut = v.select('road to close', [{ value: 'link', label: 'North–South' }, { value: 'wide', label: 'North–work' }], 'link'), start = v.slider('traffic before the closure (thousand cars an hour)', 2, 12, 6, { step: 0.1 });
  const answer = v.slider('how demand answers (thousand cars more per minute saved)', 0, 0.5, 0.1, { step: 0.05, decimals: 2 }), shift = v.slider('trips that change for other reasons (%)', -50, 50, 0, { step: 5, int: true, fmt: (x) => signed(x, 0) });
  const report = v.select('report', [{ value: 'book', label: 'a textbook' }, { value: 'study', label: 'the monitoring study' }, { value: 'city', label: 'the city' }, { value: 'chart', label: 'a chart of speeds' }], 'book'), from = v.slider('compare the year', 1998, 2002, 2002, { int: true, fmt: String }), to = v.slider('with the year', 2003, 2008, 2004, { int: true, fmt: String });
  const N = mapPanel(v, 'The network, and who drives where'), D = panel(v, 'Trip times, day by day', { x: [-1.5, 61.5], y: [60, 100], xlabel: 'days since the opening', ylabel: 'minutes' }), Q = panel(v, 'When does the new road help?', { x: [0, 12.5], y: [0, 125], xlabel: 'traffic (thousand cars an hour)', ylabel: 'minutes, in the end' });
  const S = panel(v, 'Roads and demand', { x: [0, 10], y: [0, 120], xlabel: 'traffic (thousand cars an hour)', ylabel: 'trip time (minutes)' }), C = panel(v, 'What was seen', { x: [-20, 20], y: [-20, 20], xlabel: 'change in traffic (%)', ylabel: 'change in trip time (%)' }), Y = panel(v, 'Speeds in downtown Seoul', { x: [1997.3, 2008.7], y: [0, 24], ylabel: 'km/h, read by eye', xticks: [[1998, '1998'], [2001, '2001'], [2004, '2004'], [2007, '2007']] });
  const legend = legends(v), film = memo((d) => M.days(d, 60)); let read = '';
  const compass = (rx, ry) => {
    C.setView([-rx, rx], [-ry, ry]); C.rect(0, -ry, rx, 0, { fill: 'green', fillAlpha: 0.2, stroke: false }); C.rect(-rx, 0, 0, ry, { fill: 'red', fillAlpha: 0.14, stroke: false }); C.hline(0, { color: 'muted', width: 1.2 }); C.vline(0, { color: 'muted', width: 1.2 });
    for (const [t, x, y] of [['paradox', 0.5, -0.9], ['no paradox', -0.5, 0.9], ['cannot tell', 0.5, 0.9], ['cannot tell', -0.5, -0.9]]) C.text(t, x * rx, y * ry, { size: 12.5, align: 'center', baseline: 'middle', color: 'muted' });
  };
  v.render(() => {
    const m = mode.value, opening = m === 'open', closing = m === 'close', seoul = m === 'seoul', chart = report.value === 'chart';
    vis([day, total], opening); vis([cut, start, answer, shift], closing); vis([report], seoul); vis([from, to], seoul && chart); show([N], !seoul); show([D, Q], opening); show([S], closing); show([C], !opening); show([Y], seoul);
    if (opening) {
      const d = total.value, zs = film(d, d), z = zs[day.value], before = M.CLOSED.link(d), end = M.openTime(d), old = M.outer(d, z), fresh = M.inner(d, z), used = M.settle(d).z > 0;
      N.setTitle('The network, and who drives where'); drawMap(N, [(d - z) / 2, (d - z) / 2, z]);
      const all = zs.flatMap((q) => [M.outer(d, q), M.inner(d, q)]).concat(before), lo = Math.min(...all), hi = Math.max(...all), pad = 0.12 * (hi - lo) + 1; D.setView([-1.5, 61.5], [lo - pad, hi + pad]);
      D.hline(before, { color: 'green', dash: true, width: 2 }); D.path(zs.map((q, i) => [i, M.outer(d, q)]), { color: 'blue', width: 3 }); D.path(zs.map((q, i) => [i, M.inner(d, q)]), { color: 'orange', width: 3 }); D.vline(day.value, { color: 'gold', width: 1.5 }); D.dot(day.value, old, { r: 5.5, color: 'blue' }); D.dot(day.value, fresh, { r: 5.5, color: 'orange' });
      Q.vband(M.HURTS[0], M.HURTS[1], { color: 'red', alpha: 0.12 }); Q.path([[0, 50], [12.5, M.CLOSED.link(12.5)]], { color: 'green', width: 2.5, dash: true }); Q.path([0, 40 / 11, 80 / 9, 12.5].map((x) => [x, M.openTime(x)]), { color: 'purple', width: 3 }); Q.vline(d, { color: 'gold', width: 1.5 }); Q.dot(d, before, { r: 5.5, color: 'green' }); Q.dot(d, end, { r: 5.5, color: 'purple' });
      legend([['blue', 'the two old ways, home–North–work and home–South–work'], ['orange', 'the new way, over the road North–South'], ['green', 'before the new road', { dash: true }], ['purple', 'with it, in the end'], ['red', 'traffic at which it hurts everyone', { area: true }], ['gold', 'the day and the traffic chosen']]);
      const gap = end - before, dp = apart(end, before, 1);
      read = `${day.value === 0 ? `The new road is open but still empty. Its first user would need ${fixed(fresh)} minutes; everyone else needs ${fixed(old)}.` : z > 0 ? `Day ${day.value}: ${fixed(old)} minutes on ${z < d ? 'an old way' : 'an old way, if anyone took it'}, ${fixed(fresh)} on the new one.` : `Day ${day.value}: the new way would take ${fixed(fresh)} minutes, an old one ${fixed(old)}. Nobody changes.`}\n${used ? `In the end everyone needs ${fixed(end, dp)} minutes, against ${fixed(before, dp)} without the road: **${fixed(Math.abs(gap), dp)} ${gap > 0 ? 'more' : 'less'}**.` : `The road stays empty, and the trip stays at ${fixed(before)} minutes.`}`;
    } else if (closing) {
      const q = start.value, k = cut.value, R = M.closure(q, answer.value, shift.value / 100, k), after = M.CLOSED[k], verdict = M.signs(R.dQ, R.dT); N.setTitle('After the closure'); drawMap(N, M.flowsAfter(R.Q, k), { gone: k === 'link' ? 'ns' : 'nw' });
      const X = Math.max(9, 1.35 * Math.max(q, R.Q)), top = 1.04 * Math.max(M.openTime(X), after(X)); S.setView([0, X], [0, top]); S.path([0, 40 / 11, 80 / 9, X].filter((x) => x <= X).map((x) => [x, M.openTime(x)]), { color: 'purple', width: 3 }); S.path([0, 40 / 11, X].map((x) => [x, after(x)]), { color: 'green', width: 3, dash: true });
      const line = (s, o) => { if (answer.value) S.clip(() => S.line(0, R.demand(0, s), X, R.demand(X, s), o)); else S.vline(q * (1 + s), o); }, moved = shift.value !== 0; line(0, { color: 'gold', width: 2 }); if (moved) line(shift.value / 100, { color: 'gold', width: 2, dash: true });
      S.dot(q, R.T0, { r: 6.5, color: 'purple' }); S.dot(R.Q, R.T1, { r: 6.5, color: 'green' });
      const px = (100 * R.dQ) / q, py = (100 * R.dT) / R.T0; compass(Math.max(20, round5(1.3 * Math.abs(px))), Math.max(20, round5(1.3 * Math.abs(py)))); C.dot(0, 0, { r: 6, color: 'purple' }); if (px || py) C.line(0, 0, px, py, { color: 'muted', width: 2 }); C.dot(px, py, { r: 6.5, color: 'green' });
      const ways = M.flowsAfter(R.Q, k); legend([...(ways[0] + ways[1] > 0 ? [['blue', 'cars on the old ways']] : []), ...(ways[2] > 0 ? [['orange', 'cars on the way over North–South']] : []), ['red', 'the closed road', { dash: true }], ['purple', 'all roads open; today’s state'], ['green', 'after the closure', { dash: true }], ['gold', `demand: how many drive at each trip time${moved ? ' (dashed: later)' : ''}`]]);
      const dt = apart(R.T0, R.T1, 1), dq = apart(q, R.Q, 2), help = R.own < 0 ? `the closure itself saves ${fixed(-R.own, Math.max(1, apart(0, -R.own, 1)))} minutes` : R.own > 0 ? `the closure itself costs ${fixed(R.own, apart(0, R.own, 1))} minutes` : 'the closed road was of no use to anyone';
      read = `Traffic ${fixed(q, dq)} → ${fixed(R.Q, dq)}, trip ${fixed(R.T0, dt)} → ${fixed(R.T1, dt)} minutes.\n${!R.dQ && !R.dT ? '**Nothing changes:** nobody was using that road.' : verdict === 'yes' ? '**Faster, and not fewer cars: only the paradox does this.**' : verdict === 'no' ? `**Not faster, and not more cars: no paradox** at the new traffic.` : `${R.dT < 0 ? 'Faster, with fewer cars' : R.dT > 0 ? 'Slower, with more cars' : 'As fast, with more cars'}: **the signs cannot tell.**`}${!R.dQ && !R.dT ? '' : ` In the model, at the new traffic, ${help}.`}`;
    } else {
      const now = report.value, a = SEOUL.speed[from.value - SEOUL.from], b = SEOUL.speed[to.value - SEOUL.from], dT = 100 * (a / b - 1), err = SEOUL.error, low = 100 * ((a - err) / (b + err) - 1), high = 100 * ((a + err) / (b - err) - 1), al = (k) => (k === now ? 1 : 0.35);
      compass(8, 75); C.line(0, -4, 0, -50, { color: 'blue', width: 4, alpha: al('book') }); C.arrow(0, -4, 0, -50, { color: 'blue', width: 4, alpha: al('book'), head: 12 });
      C.rect(0.7, 8, 7.2, 58, { fill: 'orange', fillAlpha: now === 'study' ? 0.45 : 0.12, color: 'orange', alpha: al('study'), radius: 10 }); C.rect(-2.7, -4, -1.9, 4, { fill: 'teal', fillAlpha: now === 'city' ? 0.8 : 0.25, color: 'teal', alpha: al('city') });
      if (chart) { C.hband(low, high, { color: 'gold', alpha: 0.3 }); C.hline(dT, { color: 'gold', width: 3 }); }
      SEOUL.speed.forEach((s, i) => { const y = SEOUL.from + i, on = chart && (y === from.value || y === to.value); Y.rect(y - 0.36, 0, y + 0.36, s, { fill: on ? 'gold' : 'muted', fillAlpha: on ? 0.75 : 0.35, color: on ? 'gold' : 'muted' }); Y.line(y, s - err, y, s + err, { color: 'ink', width: 1.5 }); }); Y.vline(2003.02, { color: 'red', width: 1.5, dash: true }); Y.text('works begin', 2003.2, 22.6, { size: 12, color: 'red', align: 'left', baseline: 'middle' });
      legend([['blue', 'textbook: faster, same traffic (size not given)'], ['orange', 'monitoring study: slower, more traffic (sizes not given)', { area: true }], ['teal', 'the city: −2.3% vehicles, no definite difference in flow', { area: true }], ...(chart ? [['gold', 'the two years compared, with reading error; traffic unknown', { area: true }]] : []), ['muted', 'speeds, from a chart in a talk', { area: true }], ['red', 'works begin, July 2003', { dash: true }]]);
      const sure = low > 0 ? 'slower' : high < 0 ? 'faster' : 'same';
      read = chart ? `From ${from.value} to ${to.value}: about ${fixed(a)} → ${fixed(b)} km/h, ${sure === 'same' ? `a difference within the reading error` : `so a trip takes about ${fixed(Math.abs(dT), 0)}% ${dT > 0 ? 'longer' : 'less time'}`}.\nThe chart gives no traffic counts: the band crosses more than one field, and **the paradox can be neither shown nor ruled out**.` : REPORTS[now];
    }
  });
  v.readout(() => read);
}

/* ── 8.10 ── */
export function tollViz(v) {
  const mode = v.select('show', [{ value: 'two', label: 'two roads' }, { value: 'net', label: 'a network' }, { value: 'city', label: 'Stockholm' }], 'two');
  const toll = v.slider('toll on the highway', 0, 16, 0, { step: 0.1, fmt: (x) => euro(x) }), ratio = v.slider('a minute is worth, to 300 of the drivers', 1, 3, 1, { step: 0.1, fmt: (x) => (x === 1 ? '€0.20, as to all' : euro(0.2 * x)) }), back = v.toggle('hand the toll money back, the same to everyone', false);
  const scheme = v.select('who pays', [{ value: 'all', label: 'every road: the delay caused' }, { value: 'link', label: 'the new road only' }], 'all'), size = v.slider('size of the tolls (% of the delay caused)', 0, 200, 0, { step: 1, int: true }), single = v.slider('toll on the new road (worth so many minutes)', 0, 40, 13, { step: 0.5 }), plan = v.slider('tolls worked out for traffic of', 1, 12, 6, { step: 0.1 }), real = v.slider('traffic that comes (thousand cars an hour)', 1, 12, 6, { step: 0.1 });
  const series = v.select('count', [{ value: 'all', label: 'all vehicles' }, { value: 'paying', label: 'vehicles not exempt' }, { value: 'private', label: 'private cars' }], 'paying'), e = v.slider('price elasticity', 0, 2.5, 0.7, { step: 0.01, fmt: (x) => fixed(-x, 2) });
  const set = (last) => () => e.set(Math.round(100 * M.fitElasticity(STOCKHOLM[series.value], STOCKHOLM.trip, STOCKHOLM.charge, last)) / 100), first = v.button('Fit 2006 only', set(1)), every = v.button('Fit all six years', set(6));
  const R = v.stage({ title: 'A thousand drivers on two roads', axes: false, x: [-0.6, 25.6], y: [0, 10], height: 310, minWidth: 285 }), U = panel(v, 'Mean travel time against the toll', { x: [-0.4, 16.4], y: [30, 65], xlabel: 'toll (€)', ylabel: 'minutes per driver' }), B = panel(v, 'What a trip costs, time and toll', { x: [0.4, 2.6], y: [0, 14], ylabel: '€ per driver' });
  const N = mapPanel(v, 'The network with tolls', { height: 340 }), L = panel(v, 'Time and toll against the size of the toll', { x: [0, 200], y: [0, 160], xlabel: 'size of the tolls (%)', ylabel: 'minutes per driver', height: 340 });
  const T = panel(v, 'Traffic into and out of the inner city', { x: [2004.4, 2011.6], y: [0, 40], ylabel: 'thousand vehicles an hour', xticks: [2005, 2007, 2009, 2011].map((y) => [y, String(y)]) }), P = panel(v, 'The same against the cost of a trip', { x: [1.85, 3.4], y: [0, 40], xlabel: 'cost of a trip, charge included (€)', ylabel: 'thousand vehicles an hour' });
  const legend = legends(v), u = memo((r) => seq(0, 16, 320, (t) => { const w = M.twoRoads(t, r); return [t, w.time, w.worth]; })); let read = '';
  v.render(() => {
    const m = mode.value, two = m === 'two', net = m === 'net', city = m === 'city', all = scheme.value === 'all';
    vis([toll, ratio, back], two); vis([scheme, real], net); vis([size, plan], net && all); vis([single], net && !all); vis([series, e, first, every], city); show([R, U, B], two); show([N, L], net); show([T, P], city);
    if (two) {
      const t = toll.value, r = ratio.value, split = r > 1, w = M.twoRoads(t, r), on = Math.round(1000 * w.x), cars = 100 * w.x, few = Math.min(30, cars), pts = u(r, r);
      const row = (n, first, rich, y0) => { for (let i = 0; i < 25; i++) for (let j = 0; j < 4; j++) { const k = i * 4 + j - first, share = Math.min(1, Math.max(0, n - k)); if (k < 0 || share <= 0) continue; R.rect(i + 0.12, y0 - j * 0.72, i + 0.12 + 0.76 * share, y0 - j * 0.72 - 0.5, { fill: split && k < rich ? 'pink' : 'blue', fillAlpha: 0.9, stroke: false, radius: 2 }); } };
      R.rect(0, 5.6, 25, 8.7, { fill: 'muted', fillAlpha: 0.16, stroke: false }); R.rect(0, 0.9, 25, 4, { fill: 'muted', fillAlpha: 0.16, stroke: false }); row(cars, 0, few, 8.5); row(100 - cars, 0, 30 - few, 3.8);
      R.text(`highway: ${comma(on)} drivers, ${fixed(60 * w.x)} min`, 0, 9.35, { size: 13, align: 'left', baseline: 'middle', weight: 600 }); R.text(`bypass: ${comma(1000 - on)} drivers, 60 min`, 0, 4.65, { size: 13, align: 'left', baseline: 'middle', weight: 600 });
      U.path(pts.map((p) => [p[0], p[1]]), { color: 'teal', width: 3 }); if (split) U.path(pts.map((p) => [p[0], p[2]]), { color: 'pink', width: 2.5, dash: true }); U.dot(6, 45, { r: 8, hollow: true, color: 'green' }); const [a, b] = M.leastWorth(r); if (split) { const y = M.twoRoads(a, r).worth; if (b > a) U.line(a, y, Math.min(16, b), y, { color: 'green', width: 7, alpha: 0.5 }); else U.dot(a, y, { r: 8, hollow: true, color: 'green' }); } U.vline(t, { color: 'gold', width: 1.5 }); U.dot(t, w.time, { r: 5.5, color: 'teal' }); if (split) U.dot(t, w.worth, { r: 5.5, color: 'pink' });
      const rows = split ? ['many', 'few'] : ['all']; B.setView([0.4, split ? 2.6 : 1.6], [0, split ? Math.max(14, 13.4 * r) : 14]); B.setTicks(split ? [[1, '700 at €0.20'], [2, `300 at ${euro(0.2 * r)}`]] : [[1, 'every driver, on average']], undefined);
      rows.forEach((k, i) => { const g = w[k], x = i + 1, hw = split ? 0.3 : 0.18; B.rect(x - hw, 0, x + hw, g.value, { fill: 'teal', fillAlpha: 0.6, color: 'teal' }); if (g.paid > 0) B.rect(x - hw, g.value, x + hw, g.value + g.paid, { fill: 'purple', fillAlpha: 0.7, color: 'purple' }); B.line(x - hw - 0.1, g.before, x + hw + 0.1, g.before, { color: 'ink', width: 2, dash: true }); if (back.value) B.line(x - hw - 0.1, g.value + g.paid - w.back, x + hw + 0.1, g.value + g.paid - w.back, { color: 'green', width: 4 }); });
      legend([['blue', `cars${split ? ' of the 700 who value a minute at €0.20' : ', ten drivers each block'}`, { area: true }], ...(split ? [['pink', 'the 300 who value it more; dashed: time weighted by its value']] : []), ['teal', 'travel time'], ...(t > 0 && w.x > 0 ? [['purple', 'toll paid', { area: true }]] : []), ['ink', 'cost without a toll', { dash: true }], ['green', `${split ? 'least of each curve' : 'least mean time'}${back.value ? '; cost after the money is handed back' : ''}`], ['gold', 'your toll']]);
      const cost = (g) => { const c = g.value + g.paid - (back.value ? w.back : 0), d = c - g.before; return Math.abs(d) < 0.005 ? 'no change' : `${euro(Math.abs(d))} ${d < 0 ? 'better' : 'worse'} off`; };
      read = `Mean time ${fixed(w.time)} minutes; without a toll 60, at best 45.${w.x === 0 ? ' **The highway is empty.**' : split && Math.abs(w.x - 0.3) < 1e-9 ? ` Between €8.40 and ${euro(8.4 * r)} nobody changes road.` : ''}\nCost of a trip${back.value ? ', money handed back' : ''}: ${split ? `the 700: ${cost(w.many)}; the 300: ${cost(w.few)}, on average.` : `${cost(w.all)}, on average.`}`;
    } else if (net) {
      const d = real.value, K = all ? M.marginalTolls(plan.value) : M.LINK_ONLY, s = all ? size.value / 100 : single.value, w = M.tolled(d, K, s), least = M.mean(d, M.best(d)), free = M.openTime(d), end = all ? 2 : 40, sc = all ? 100 : 1; drawMap(N, [w.y, w.y, w.z], { toll: { hn: s * K.narrow, sw: s * K.narrow, nw: s * K.wide, hs: s * K.wide, ns: s * K.link } });
      const pts = seq(0, end, 200, (x) => [x * sc, M.tolled(d, K, x)]), top = 1.08 * Math.max(...pts.map((p) => p[1].mean + p[1].toll)); L.setView([-0.03 * end * sc, 1.02 * end * sc], [0, top]); L.setLabels(all ? 'size of the tolls (% of the delay caused)' : 'toll on the new road (minutes)', undefined);
      L.path(pts.map((p) => [p[0], p[1].mean + p[1].toll]), { color: 'purple', width: 2.5 }); L.hline(least, { color: 'green', dash: true, width: 2 }); L.path(pts.map((p) => [p[0], p[1].mean]), { color: 'teal', width: 3 }); L.vline(s * sc, { color: 'gold', width: 1.5 }); L.dot(s * sc, w.mean + w.toll, { r: 5.5, color: 'purple' }); L.dot(s * sc, w.mean, { r: 5.5, color: 'teal' });
      legend([...(w.y > 1e-9 ? [['blue', 'cars on the two old ways']] : []), ...(w.z > 1e-9 ? [['orange', 'cars on the way over the new road']] : []), ['teal', 'mean travel time'], ['purple', 'time and toll together; on the map: the tolls'], ['green', 'least possible mean time', { dash: true }], ['gold', 'your toll']]);
      const dp = apart(w.mean, least, 1), hit = w.mean - least < 1e-9, sum = w.mean + w.toll, diff = sum - free;
      read = `Mean time ${fixed(w.mean, dp)} minutes; without tolls ${fixed(free)}, at best ${fixed(least, dp)}. **${hit ? 'The best is reached' : 'Not the best'}**: price of anarchy ${hit ? '1' : (w.mean / least).toFixed(Math.max(3, apart(w.mean / least, 1, 3)))}.\n${s === 0 ? 'No toll is charged yet.' : `With the tolls a trip costs ${fixed(sum)} minutes’ worth: ${Math.abs(diff) < 0.05 ? 'as much as without tolls' : `${fixed(Math.abs(diff))} ${diff > 0 ? 'more' : 'less'} than without tolls`}, before the money is used.`}`;
    } else {
      const D = STOCKHOLM, y = D[series.value], pr = D.years.map((_, i) => M.predicted(y[0], D.trip, D.charge[i], e.value)), miss = Math.sqrt(pr.reduce((s, p, i) => s + (i ? (p / y[i] - 1) ** 2 : 0), 0) / 6);
      D.years.forEach((q, i) => { T.rect(q - 0.34, 0, q + 0.34, y[i] / 1000, { fill: i ? 'accent' : 'muted', fillAlpha: 0.55, color: i ? 'accent' : 'muted' }); if (i) { T.line(q - 0.42, pr[i] / 1000, q + 0.42, pr[i] / 1000, { color: 'orange', width: 4 }); } });
      P.path(seq(D.trip, 3.4, 80, (c) => [c, M.predicted(y[0], D.trip, c - D.trip, e.value) / 1000]), { color: 'orange', width: 3 }); D.years.forEach((q, i) => P.dot(D.trip + D.charge[i], y[i] / 1000, { r: 6, color: i ? 'accent' : 'muted' })); P.text('2005', D.trip + 0.04, y[0] / 1000 + 2.2, { size: 12, align: 'left', baseline: 'middle' }); P.text('2006', D.trip + D.charge[1], y[1] / 1000 + 2.6, { size: 12, align: 'center', baseline: 'middle' });
      legend([['muted', '2005, before the charge', { area: true }], ['accent', 'with the charge (estimates, outside factors removed)', { area: true }], ['orange', 'one fixed elasticity']]);
      const off = pr[6] / y[6] - 1; read = `${comma(y[0])} an hour in 2005, ${comma(y[1])} in 2006 (${fixed(100 * (y[1] / y[0] - 1))}%), ${comma(y[6])} in 2011 (${fixed(100 * (y[6] / y[0] - 1))}%).\nElasticity ${fixed(-e.value, 2)} gives ${Math.abs(off) < 0.0005 ? 'the count of 2011' : `${fixed(100 * Math.abs(off))}% too ${off > 0 ? 'many' : 'few'} in 2011`}; typical miss over the six years ${fixed(100 * miss)}%.`;
    }
  });
  v.readout(() => read);
}
