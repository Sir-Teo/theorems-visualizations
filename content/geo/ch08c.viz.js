// Visualizations for GEO 8.7 (monsoons) and 8.8 (Walker circulation). Models: ch08c.model.shared.js; data: ch08c.data.shared.js.
import * as M from './ch08c.model.shared.js';
import { MONSOON, YEAR, SECTION, ENSO } from './ch08c.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { c.el.hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const key = JSON.stringify(rows); if (key !== shown) { shown = key; v.legend(rows); } }; };
const memo = (make) => { let key, value; return (...a) => { const k = a.join(); if (k !== key) { value = make(...a); key = k; } return value; }; };
const fix = (x, d = 1) => { const s = x.toFixed(d); return (Number(s) === 0 ? s.replace('-', '') : s).replace('-', '−'); };
const sig = (x, d = 1) => (Number(x.toFixed(d)) > 0 ? '+' : '') + fix(x, d);
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

/** Coastlines of Natural Earth as one broken line in degrees. */
let COAST = null; const coast = (v) => { if (!COAST) { const P = v.geo('projection', 'equirectangular', { center: [0, 0] }), R = 180 / Math.PI; COAST = []; for (const poly of v.geo('land')) for (const r of poly.rings) for (const l of P.clipLine(r, true)) COAST.push(...l.map(([x, y]) => [x * R, y * R]), null); } return COAST; };
/** An arrow of (a, b) pixels, b upward, centred on a point given in data units. */
function wind(s, x, y, a, b, st) { const kx = Math.abs(s.X(1) - s.X(0)), ky = Math.abs(s.Y(1) - s.Y(0)), u = a / kx / 2, w = b / ky / 2; if (Math.hypot(a, b) > 3) s.arrow(x - u, y - w, x + u, y + w, { head: 5, width: 1.4, ...st }); }

/* ── 8.7 ── */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], SHORT = MONTHS.map((m) => m.slice(0, 3));
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], CUM = DAYS.map((_, i) => DAYS.slice(0, i).reduce((a, b) => a + b, 0));
/** Day of the model (0 = 21 March) to a date and to the day of the calendar year. */
const calendar = (d) => (d + 79.5) % 365;
const dateOf = (d) => { const n = Math.floor(calendar(d)); let m = 11; while (CUM[m] > n) m--; return `${n - CUM[m] + 1} ${MONTHS[m]}`; };
export const SUSPECTS = {
  ground: { label: 'land minus sea', of: YEAR.land.map((x, i) => x - YEAR.sea[i]), axis: 'land minus sea (°C)', unit: '°C', what: 'land minus sea', best: 'Land is hottest against the sea', digits: 1 },
  aloft: { label: 'the same, high up', of: YEAR.aloft, axis: 'north minus equator, aloft (°C)', unit: '°C', what: 'north minus equator aloft', best: 'The air aloft is warmest in the north', digits: 1 },
  sun: { label: 'sunlight at 25°N', of: MONTHS.map((_, i) => M.sunlight(25, CUM[i] + DAYS[i] / 2 - 79.5)), axis: 'sunlight at 25°N (W/m²)', unit: 'W/m²', what: 'sunlight at 25°N', best: 'Sunlight peaks', digits: 0 },
  jet: { label: 'wind off Somalia', of: YEAR.jet, axis: 'wind to the east (m/s)', unit: 'm/s', what: 'wind off Somalia', best: 'The wind peaks', digits: 1 },
};
const peak = (a) => a.indexOf(Math.max(...a));
const DEPTHS = seq(0, 1, 23, (q) => 0.5 * 100 ** q);

export function monsoonViz(v) {
  const mode = v.select('show', [{ value: 'year', label: 'the real year' }, { value: 'planet', label: 'a planet to build' }], 'year');
  const month = v.slider('month', 1, 12, 5, { int: true, fmt: (x) => MONTHS[Math.round(x) - 1] }), who = v.select('compare the rain with', Object.entries(SUSPECTS).map(([value, s]) => ({ value, label: s.label })), 'ground');
  const lag = v.slider('take the rain this many months later', 0, 4, 0, { int: true });
  const depth = v.slider('depth of the sea (m)', 0.5, 50, 20, { log: true, sig: 2, fmt: (x) => `${x < 10 ? Number(x.toFixed(1)) : Math.round(x)}` }), land = v.toggle('add land in the north', false), edge = v.slider('land begins at (°N)', 0, 45, 10, { int: true });
  const P = panel(v, 'Rain and wind', { x: [30, 110], y: [-20, 35], xlabel: 'longitude (°E)', ylabel: 'latitude (°N)', xticks: [40, 60, 80, 100], yticks: [[-10, '−10'], 0, 10, 20, 30], height: 400, weight: 1.6, minWidth: 300 });
  const L = panel(v, 'Does the rain follow?', { x: [-2, 10], y: [0, 11], xlabel: SUSPECTS.ground.axis, ylabel: 'rain over India (mm/day)', height: 400 });
  const H = panel(v, 'Warmth of the ground through the year', { x: [0, 365], y: [-60, 60], xlabel: 'month', ylabel: 'latitude (°)', xticks: [[15, 'J'], [74, 'M'], [135, 'M'], [196, 'J'], [258, 'S'], [319, 'N']], yticks: [[-40, '−40'], [-20, '−20'], 0, 20, 40, 60], height: 400, weight: 1.6, minWidth: 300 });
  const K = panel(v, 'How far north, for every depth', { x: [0.4, 62], y: [0, 45], xlog: true, xlabel: 'depth of the sea (m)', ylabel: 'warmest belt goes to (°N)', xticks: [[0.5, '0.5'], [1, '1'], [2, '2'], [5, '5'], [10, '10'], [20, '20'], [50, '50']], height: 400 });
  const year = memo((d, e) => { const Y = M.slabYear(d, e === 'sea' ? null : e); return { ...Y, ...M.beltFacts(Y.belt) }; }), others = memo((e) => DEPTHS.map((d) => [d, Math.max(...M.slabYear(d, e === 'sea' ? null : e, M.EBM.N, 5).belt)]));
  const sunWeek = M.beltFacts(Array.from({ length: 365 }, (_, d) => M.sunLatitude(d))).week, legend = legends(v); let read = '';
  v.render(() => {
    const real = mode.value === 'year'; vis([month, who, lag], real); vis([depth, land], !real); vis([edge], !real && land.value); [P, L].forEach((s) => show(s, real)); [H, K].forEach((s) => show(s, !real));
    if (real) {
      const m = month.value - 1, s = SUSPECTS[who.value], k = lag.value, late = (i) => YEAR.rain[(i + k) % 12], c = MONSOON.rainLon.length, rows = MONSOON.rainLat.length, R = MONSOON.rain[m], n = MONSOON.lon.length;
      P.setTitle(`Rain and wind in ${MONTHS[m]}, 1.5 km up`);
      P.heat((x, y) => { const q = Math.min(c - 1.001, Math.max(0, (x - 31.25) / 2.5)), r = Math.min(rows - 1.001, Math.max(0, (y + 18.75) / 2.5)), i = Math.floor(q), j = Math.floor(r), a = q - i, b = r - j; return ((1 - b) * ((1 - a) * R[j * c + i] + a * R[j * c + i + 1]) + b * ((1 - a) * R[(j + 1) * c + i] + a * R[(j + 1) * c + i + 1])) / 10; }, { cmap: 'theme', color: 'blue', range: [0, 15], res: 3, key: `rain${m}` });
      P.path(coast(v), { color: 'muted', width: 1.3 });
      const thin = P.width < 420 ? 10 : 5, size = P.width < 420 ? 1.9 : 2.4; MONSOON.lat.forEach((y, j) => { if (y > 32 || y < -18) return; MONSOON.lon.forEach((x, i) => { if (x > 31 && x < 109 && x % thin === 0) wind(P, x, y, (MONSOON.u[m][j * n + i] / 10) * size, (MONSOON.v[m][j * n + i] / 10) * size, { color: 'ink' }); }); });
      const frame = (x0, y0, x1, y1, st) => P.path([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { close: true, width: 2.5, ...st }); frame(70, 10, 90, 25, { color: 'accent' });
      if (who.value === 'ground') { frame(72.5, 20, 82.5, 27.5, { color: 'orange' }); frame(60, 5, 70, 12.5, { color: 'orange', dash: true }); }
      else if (who.value === 'aloft') { frame(60, 25, 100, 34.6, { color: 'orange' }); frame(60, -5, 100, 5, { color: 'orange', dash: true }); }
      else if (who.value === 'sun') P.hline(25, { color: 'orange', width: 2.5 }); else P.dot(52.5, 10, { color: 'orange', r: 7 });
      const lo = Math.min(...s.of), hi = Math.max(...s.of), pad = (hi - lo) * 0.13, fit = v.M.linreg(s.of, s.of.map((_, i) => late(i))), r = M.laggedCycle(s.of, YEAR.rain, k), top = peak(s.of), wet = peak(YEAR.rain);
      L.setView([lo - pad, hi + pad], [-0.6, 11.4]); L.setLabels(s.axis, k ? `rain ${k} ${k === 1 ? 'month' : 'months'} later (mm/day)` : 'rain over India (mm/day)');
      L.path(seq(lo - pad, hi + pad, 60, (x) => { const y = fit.predict(x); return y > 0 && y < 11 ? [x, y] : null; }), { color: 'muted', dash: true, width: 2 });
      L.path([...s.of.map((x, i) => [x, late(i)]), [s.of[0], late(0)]], { color: 'orange', width: 2 }); s.of.forEach((x, i) => L.dot(x, late(i), { color: 'orange', r: 3.5 })); L.dot(s.of[m], late(m), { color: 'gold', r: 8 });
      const spots = []; [m, ...[4, 6, 8, 5, 7, 9, 3, 2, 10, 0].filter((i) => i !== m)].forEach((i) => { const x = L.X(s.of[i]), y = L.Y(late(i)); if (spots.some((p) => Math.abs(p[0] - x) < 34 && Math.abs(p[1] - y) < 17)) return; spots.push([x, y]); const left = x > L.width - 50; L.text(SHORT[i], s.of[i], late(i), { size: 12, color: 'ink', align: left ? 'right' : 'left', dx: left ? -10 : 10, dy: -7 }); });
      legend([['blue', 'rain', { area: true }], ['ink', 'wind'], ['accent', 'rain is averaged here'], ...(who.value === 'ground' ? [['orange', 'land box'], ['orange', 'sea box', { dash: true }]] : who.value === 'aloft' ? [['orange', 'northern box'], ['orange', 'equator box', { dash: true }]] : who.value === 'sun' ? [['orange', '25°N, where sunlight is taken']] : [['orange', 'where the wind is taken', { dot: true }]]), ['gold', 'the chosen month', { dot: true }], ['muted', 'the best straight rule', { dash: true }]]);
      const late2 = (m + k) % 12, after = (wet - top + 12) % 12;
      read = `**${MONTHS[m]}**: ${s.what} ${who.value === 'sun' ? fix(s.of[m], 0) : sig(s.of[m])} ${s.unit}; rain ${k ? `in ${MONTHS[late2]} ` : ''}${fix(late(m))} mm/day.\n${s.best} in ${MONTHS[top]}; rain peaks in ${MONTHS[wet]}${after ? `, ${after} ${after === 1 ? 'month' : 'months'} later` : ', the same month'}. Correlation of the 12 months${k ? `, with the rain ${k} ${k === 1 ? 'month' : 'months'} later,` : ''}${k ? '' : ':'} **${fix(r, 2)}**.`;
    } else {
      const e = land.value ? edge.value : 'sea', d = depth.value, Y = year(d, e), b = Y.belt, row = (x) => { const q = (x - 79.5 + 730) % 365; return Y.T[Math.min(364, Math.floor(q))]; }, N = Y.lat.length;
      H.heat((x, y) => { const T = row(x), q = ((y + 90) * N) / 180 - 0.5, i = Math.floor(q); return T[i] + (q - i) * (T[i + 1] - T[i]); }, { cmap: 'theme', color: 'orange', range: [0, 48], res: 3, key: `${d}|${e}` });
      const order = Array.from({ length: 365 }, (_, i) => [calendar(i), i]).sort((p, q) => p[0] - q[0]), sunPath = order.map(([x, i]) => [x, M.sunLatitude(i)]), line = []; order.forEach(([x, i], j) => { if (j && Math.abs(b[i] - b[order[j - 1][1]]) > 3) line.push(null); line.push([x, b[i]]); });
      H.path(sunPath, { color: 'ink', dash: true, width: 2 }); H.path(line, { color: 'accent', width: 4 }); if (land.value) { H.hline(edge.value, { color: 'green', width: 2 }); H.text('land', 6, edge.value, { align: 'left', baseline: 'bottom', dy: -4, size: 13, plate: true }); H.text('sea', 6, edge.value, { align: 'left', baseline: 'top', dy: 5, size: 13, plate: true }); }
      K.hline(25, { color: 'muted', dash: true, width: 2 }); K.dots(others(e), { color: 'accent', r: 3 }); K.dot(d, Y.north, { color: 'gold', r: 8 });
      legend([['orange', 'warmer ground', { area: true }], ['accent', 'warmest belt'], ['ink', 'noon sun overhead', { dash: true }], ...(land.value ? [['green', 'coast']] : []), ['gold', 'your sea', { dot: true }], ['muted', '25°: fuller models’ limit for the rain', { dash: true }]]);
      const wait = Y.top - 91, jumps = Y.jump > 3;
      read = `Sea ${d < 10 ? Number(d.toFixed(1)) : Math.round(d)} m deep, ${land.value ? `land from ${edge.value ? `${edge.value}°N` : 'the equator'}` : 'no land at all'}. The warmest belt gets to **${fix(Y.north, 0)}°N** on ${dateOf(Y.top)}, ${wait} days after the longest day.\n${jumps ? `On ${dateOf(Y.on)} it **jumps** from ${fix(Math.abs(Y.from), 0)}°${Y.from < 0 ? 'S' : 'N'} to ${fix(Y.to, 0)}°N: two warm places compete, and the land wins.` : `Its fastest move is ${fix(Y.week)}° in a week; the sun’s is ${fix(sunWeek)}°.`}${Y.north > 25.5 ? ' Rain need not follow it past 25°.' : ''}`;
    }
  });
  v.readout(() => read);
}

/* ── 8.8 ── */
const place = (lon) => (lon === 0 || lon === 180 ? `${lon}°` : lon < 180 ? `${lon}°E` : `${360 - lon}°W`);
const LONS = [[0, '0°'], [60, '60°E'], [120, '120°E'], [180, '180°'], [240, '120°W'], [300, '60°W']], MID = SECTION.lev.indexOf(500);
/** The 72 columns of the section: sea temperature (null over land), rise at 500 hPa and whether the column is in the Pacific. */
export const COLUMNS = SECTION.lon.map((lon, i) => ({ lon, sst: M.around(SECTION.sstLon, SECTION.sst, lon), rise: -SECTION.omega[MID][i] || 0, rain: M.around(SECTION.rainLon, SECTION.rain, lon), pacific: lon >= 120 && lon <= 280 }));
/** The rule “air rises where the sea is warmer than t”, scored on a set of columns. */
export const score = (set, t) => set.filter((c) => c.sst > t === c.rise > 0).length;
const SEAS = COLUMNS.filter((c) => c.sst !== null), PACIFIC = SEAS.filter((c) => c.pacific);
const NINO = ENSO.nino.map((x) => x / 100), SOI = ENSO.soi.map((x) => x / 10);

export function walkerViz(v) {
  const mode = v.select('show', [{ value: 'cell', label: 'the air above' }, { value: 'loop', label: 'the feedback' }, { value: 'record', label: '75 years' }], 'cell');
  const at = v.slider('look at longitude', 0, 355, 150, { step: 5, fmt: place }), warm = v.slider('rule: air rises where the sea is warmer than (°C)', 25, 30, 26, { step: 0.1 }), where = v.select('test it on', [{ value: 'pacific', label: 'the Pacific' }, { value: 'all', label: 'all oceans' }], 'pacific');
  const on = v.toggle('wind cools the east', true), gain = v.slider('loop gain $G$', 0, 3, 0.6, { step: 0.05 }), cap = v.toggle('limit to the cooling', true), push = v.slider('contrast without that wind, $D_0$ (°C)', -3, 6, 3, { step: 0.1, fmt: (x) => fix(x) }), first = v.slider('contrast at the start (°C)', -3, 9, 1, { step: 0.1, fmt: (x) => fix(x) });
  const span = v.slider('average over (months)', 1, 12, 1, { int: true }), lag = v.slider('take the pressure this many months later', -12, 12, 0, { int: true, fmt: (x) => fix(x, 0) }), calm = v.toggle('only where the sea is less than 0.5 °C from normal', false), when = v.slider('look at', 0, 899, 384, { int: true, fmt: (x) => `${SHORT[x % 12]} ${1951 + Math.floor(x / 12)}` });
  const A = panel(v, 'Air along the equator, 5°S–5°N', { x: [0, 357], y: [0, 900], xticks: LONS, yticks: [[0, '1000'], [300, '700'], [500, '500'], [700, '300'], [900, '100']], xlabel: 'longitude', ylabel: 'pressure (hPa)', height: 330, full: true });
  const T = panel(v, 'The sea below it', { x: [0, 357], y: [24, 30.6], xticks: LONS, xlabel: 'longitude', ylabel: 'sea temperature (°C)', height: 270 }), Q = panel(v, 'Rise against warmth', { x: [24.4, 30.4], y: [-32, 60], xlabel: 'sea temperature (°C)', ylabel: 'rise at 500 hPa (0.001 Pa/s)', height: 270, yticks: [[-20, '−20'], 0, 20, 40] });
  const C = panel(v, 'The cell in the model (a sketch)', { x: [0, 10], y: [0, 10], axes: false, gutter: false, height: 300 }), R = panel(v, 'The contrast from the start', { x: [0, 6], y: [-3.4, 10.4], xlabel: 'years', ylabel: 'west minus east (°C)', height: 300 }), B = panel(v, 'All steady contrasts for this gain', { x: [-3.2, 6.2], y: [-3.4, 10.4], xlabel: 'contrast without that wind (°C)', ylabel: 'west minus east (°C)', height: 300 });
  const Z = panel(v, 'Sea and pressure, 1951–2025', { x: [1951, 2026], y: [-4, 4], xlabel: 'year', ylabel: 'sea (°C) and pressure index', height: 300, full: true }), S = panel(v, 'Month against month', { x: [-3, 3.2], y: [-4.2, 4.2], xlabel: 'sea at Niño 3.4 (°C from normal)', ylabel: 'pressure index', height: 300 }), G = panel(v, 'Which comes first?', { x: [-12.5, 12.5], y: [-1.05, 0.55], xlabel: 'pressure taken later by (months)', ylabel: 'correlation', height: 300, xticks: [[-12, '−12'], [-6, '−6'], 0, 6, 12] });
  const smooth = memo((n) => [M.running(NINO, n), M.running(SOI, n)]), lags = memo((n, c) => { const [a, b] = smooth(n); return seq(-12, 12, 24, (k) => { const p = M.pairs(a, b, k, c ? 0.5 : Infinity); return [k, M.pearson(p.map((q) => q[0]), p.map((q) => q[1]))]; }); });
  const legend = legends(v), groups = { cell: [A, T, Q], loop: [C, R, B], record: [Z, S, G] }; let read = '';
  v.render(() => {
    const m = mode.value; vis([at, warm, where], m === 'cell'); vis([on, push, first], m === 'loop'); vis([gain, cap], m === 'loop' && on.value); vis([span, lag, calm, when], m === 'record'); Object.entries(groups).forEach(([k, g]) => g.forEach((s) => show(s, k === m)));
    if (m === 'cell') {
      const c = COLUMNS[Math.round(at.value / 5) % 72], pac = where.value === 'pacific', set = pac ? PACIFIC : SEAS, t = warm.value, n = SECTION.lon.length, lev = SECTION.lev;
      A.heat((x, y) => { const p = 1000 - y; let k = 0; while (k < lev.length - 2 && lev[k + 1] > p) k++; const g = (lev[k] - p) / (lev[k] - lev[k + 1]), q = x / 5, i = Math.floor(q), f = q - i, r = (j) => (1 - f) * SECTION.omega[j][i % n] + f * SECTION.omega[j][(i + 1) % n]; return (1 - g) * r(k) + g * r(k + 1); }, { cmap: 'theme-diverging', neg: 'orange', pos: 'blue', range: [-60, 60], res: 3, key: 'omega' });
      const step = A.width < 420 ? 30 : A.width < 760 ? 20 : 15, off = A.width < 420 ? 15 : 10; [925, 700, 500, 300, 200].forEach((p) => { const k = lev.indexOf(p); for (let x = off; x < 350; x += step) { const i = Math.round(x / 5); wind(A, SECTION.lon[i], 1000 - p, (SECTION.u[k][i] / 10) * 2.3, (-SECTION.omega[k][i] / 40) * 23, { color: 'ink' }); } });
      A.vline(c.lon, { color: 'gold', width: 3 }); T.vline(c.lon, { color: 'gold', width: 3 }); T.hline(t, { color: 'muted', dash: true, width: 2 });
      T.path(SECTION.sstLon.map((x, i) => (SECTION.sst[i] === null ? null : [x, SECTION.sst[i]])), { color: 'red', width: 3 }); [[40, 'Africa'], [299, 'S. America']].forEach(([x, w]) => T.text(w, x, 30.1, { size: 12, color: 'muted', align: 'center', plate: true }));
      Q.rect(t, 0, 30.4, 60, { fill: 'green', fillAlpha: 0.13, stroke: false }); Q.rect(24.4, -32, t, 0, { fill: 'green', fillAlpha: 0.13, stroke: false }); Q.hline(0, { color: 'faint' }); Q.vline(t, { color: 'muted', dash: true, width: 2 }); if (!pac) Q.dots(SEAS.filter((q) => !q.pacific).map((q) => [q.sst, q.rise]), { color: 'purple', r: 4 }); Q.dots(PACIFIC.map((q) => [q.sst, q.rise]), { color: 'red', r: 4 });
      const inSet = c.sst !== null && (c.pacific || !pac); if (inSet) Q.dot(c.sst, c.rise, { color: 'gold', r: 8 });
      legend([['orange', 'air rises', { area: true }], ['blue', 'air sinks', { area: true }], ['ink', 'wind (its rise and fall much enlarged)'], ['gold', 'the chosen longitude'], ['red', 'sea temperature; Pacific columns'], ...(pac ? [] : [['purple', 'columns of the other oceans', { dot: true }]]), ['muted', 'your rule', { dash: true }], ['green', 'the rule holds here', { area: true }]]);
      const hits = score(set, t);
      read = `At ${place(c.lon)}: ${c.sst === null ? 'land below' : `sea ${fix(c.sst)} °C`}, air ${c.rise > 0 ? '**rises**' : c.rise < 0 ? '**sinks**' : 'neither rises nor sinks'}${c.rise ? ` (${fix(Math.abs(c.rise) / 1000, 3)} Pa/s)` : ''}, rain ${fix(c.rain)} mm/day.\nThe rule “rises above ${fix(t)} °C” is right for **${hits} of ${set.length}** ${pac ? 'Pacific' : 'sea'} columns.`;
    } else if (m === 'loop') {
      const g = on.value ? gain.value : 0, lim = cap.value || !on.value, D0 = push.value, run = M.loopRun(first.value, D0, g, lim), end = M.goal(first.value, D0, g, lim), far = !Number.isFinite(end), now = far ? 10 : end, all = M.steady(D0, g, lim);
      const warmth = (T0) => Math.min(1, Math.max(0, (T0 - 20) / 10)), w = M.LOOP.wind * now;
      C.rect(0.2, 0.6, 9.8, 3, { fill: 'blue', fillAlpha: 0.25, stroke: false }); C.heat((x) => warmth(M.LOOP.west - (far ? M.DEEPEST : now) * ((x - 0.2) / 9.6)), { cmap: 'theme', color: 'red', range: [0, 1.15], rect: [0.2, 2, 9.8, 3], res: 2, key: `sea${far}${now.toFixed(3)}` });
      const head = (x) => Math.max(4, Math.min(13, 4 + Math.abs(x) * 1.1)), thick = Math.max(1.5, Math.min(7, 1.5 + Math.abs(now) * 0.6)), st = { color: 'ink', width: thick, head: head(now) + 4 }; C.text('west', 0.4, 0.95, { size: 13, align: 'left' }); C.text('east', 9.6, 0.95, { size: 13, align: 'right' });
      if (Math.abs(now) < 0.05) C.text('no wind, no cell', 5, 6, { size: 15, align: 'center' });
      else { const d = now > 0 ? 1 : -1, [a, b] = d > 0 ? [1.4, 8.6] : [8.6, 1.4]; C.arrow(b, 3.8, a, 3.8, st); C.arrow(a, 4.5, a, 8, st); C.arrow(a, 8.7, b, 8.7, st); C.arrow(b, 8, b, 4.5, st); C.text(far ? 'wind keeps growing' : `surface wind ${fix(Math.abs(w))} m/s`, 5, 6.7, { size: 14, align: 'center' }); C.text(d > 0 ? 'from the east' : 'from the west', 5, 5.7, { size: 13, align: 'center', color: 'muted' }); if (on.value && now > 0.05) [5.8, 6.9, 8].forEach((x) => C.arrow(x, 0.8, x, 2.6, { color: 'teal', width: 2.5, head: 7 })); }
      R.hline(0, { color: 'faint' }); B.hline(0, { color: 'faint' }); B.vline(0, { color: 'faint' }); [R, B].forEach((s) => s.hline(4.4, { color: 'muted', dash: true, width: 2 }));
      const inside = run.filter((q) => q[1] <= 10.4 && q[1] >= -3.4); R.path(inside, { color: 'accent', width: 3.5 }); if (inside.length < run.length) R.arrow(inside.at(-1)[0], 9, inside.at(-1)[0], 10.3, { color: 'accent', width: 3, head: 9 }); R.dot(0, first.value, { color: 'gold', r: 7 });
      // Draw every steady state by solving for D0 at given D: D0 = D − G·D·(1 − D/S); no search and no gap at the fold.
      const bend = (D) => D - (D > 0 ? g * D * (lim ? 1 - D / M.DEEPEST : 1) : 0), slope = (D) => 1 - (D > 0 ? g * (lim ? 1 - (2 * D) / M.DEEPEST : 1) : 0), even = !lim && g === 1, high = end > 10.4, good = [], bad = []; seq(-3.4, 10.4, 552, (D) => { const p = [bend(D), D]; if (slope(D) > 1e-9 || D <= 0) { good.push(p); bad.push(null); } else { bad.push(p); good.push(null); } }); // `even`: at gain 1 without a limit the upper branch is neutral
      B.vline(D0, { color: 'accent', width: 1.5 }); B.path(good, { color: 'green', width: 3.5 }); if (bad.some(Boolean)) B.path(bad, even ? { color: 'purple', width: 3.5 } : { color: 'red', width: 3, dash: true }); B.dot(D0, first.value, { color: 'gold', r: 7 }); if (high) B.arrow(D0, 9, D0, 10.3, { color: 'accent', width: 3, head: 9 }); else B.dot(D0, end, { color: 'accent', r: 8 });
      const firm = all.filter((s) => s.stable).length;
      legend([['red', 'warm water', { area: true }], ...(Math.abs(now) < 0.05 ? [] : [['ink', 'wind']]), ...(on.value && now > 0.05 ? [['teal', 'cold water drawn up']] : []), ['gold', 'start', { dot: true }], ['accent', far ? 'the run (it has no end)' : high ? 'the run (its end is above the charts)' : 'the run and its end'], ['green', 'steady, returns after a nudge'], ...(bad.some(Boolean) ? [even ? ['purple', 'balanced at every value: a nudge neither grows nor fades'] : ['red', 'balanced, but a nudge grows', { dash: true }]] : []), ['muted', 'the real Pacific, about 4.4 °C', { dash: true }]]);
      const slow = !far && Math.abs(run.at(-1)[1] - end) > 0.15; const still = !far && Math.abs(M.loopRate(first.value, D0, g, lim)) < 1e-9, shaky = still && all.some((s) => s.stable === false && Math.abs(s.D - first.value) < 1e-9);
      read = far ? `$G$ = ${fix(g, 2)} and no limit: the contrast **grows without end**. ${D0 > 0 ? 'There is no steady state.' : D0 < 0 ? `From a start below ${fix(all.at(-1).D, 2)} °C it would settle at ${fix(D0)} °C instead.` : 'The only balance, 0.0 °C, is lost by the smallest nudge up.'} Switch the limit on.` : `${on.value ? `$G$ = ${fix(g, 2)}` : 'Feedback off'}: from ${fix(first.value)} °C the contrast ${shaky ? `stays put, but the smallest nudge ${D0 ? '' : 'up '}would move it off` : `${still ? 'stays' : 'goes to'} **${fix(end)} °C**${g ? `; without the feedback it would be ${fix(D0)} °C` : ''}`}${slow ? ' (this takes longer than the six years drawn)' : ''}.\n${firm > 1 ? `**Two steady states**, ${all.filter((s) => s.stable).map((s) => fix(s.D)).join(' and ')} °C: the start decides.` : even && D0 === 0 ? 'Here every contrast from 0 up is balanced: a nudge neither grows nor fades.' : end > 0.05 ? !g ? 'The wind adds nothing: the contrast is the one that sun and sea keep.' : D0 > 0 ? `The wind multiplies the contrast by ${fix(end / D0, 2)}.${end > M.DEEPEST ? ' But the east would be colder than the water below it: the limit is needed.' : ''}` : D0 < 0 ? 'The cell holds itself up against an outside push the other way.' : 'The cell keeps itself going: nothing outside sets up a contrast.' : end < -0.05 ? 'The east is warmer, so the wind blows from the west.' : 'With no contrast there is no wind.'}`;
    } else {
      const n = span.value, k = lag.value, [a, b] = smooth(n), c = calm.value, p = M.pairs(a, b, k, c ? 0.5 : Infinity), r = M.pearson(p.map((q) => q[0]), p.map((q) => q[1])), i = Math.min(when.value, a.length - 1), x = (j) => 1951 + (j + n / 2) / 12;
      Z.hline(0, { color: 'faint' }); Z.vline(x(i), { color: 'gold', width: 3 }); Z.path(b.map((y, j) => [x(j), y]), { color: 'accent', width: 1.3 }); Z.path(a.map((y, j) => [x(j), y]), { color: 'red', width: 1.8 });
      S.setLabels(undefined, k ? `pressure index ${Math.abs(k)} mo. ${k > 0 ? 'later' : 'earlier'}` : 'pressure index'); S.hline(0, { color: 'faint' }); S.vline(0, { color: 'faint' }); S.dots(p.map((q) => [q[0], q[1]]), { color: 'muted', r: 2 }); const pick = b[i + k] !== undefined; if (pick) S.dot(a[i], b[i + k], { color: 'gold', r: 8 });
      G.hline(0, { color: 'faint' }); G.vline(0, { color: 'faint' }); const Lr = lags(n, c); G.path(Lr, { color: 'green', width: 2 }); G.dots(Lr, { color: 'green', r: 3.5 }); G.dot(k, r, { color: 'gold', r: 8 });
      legend([['red', 'sea at Niño 3.4'], ['accent', 'pressure index (Tahiti minus Darwin)'], ['muted', n > 1 ? `averages over ${n} months` : 'single months', { dot: true }], ['green', 'correlation'], ['gold', 'your choice']]);
      const name = `${SHORT[i % 12]} ${1951 + Math.floor(i / 12)}`, stop = i + n - 1, low = Math.min(...Lr.map((q) => q[1])), near = Lr.filter((q) => q[1] < low + 0.03).map((q) => q[0]), m0 = Math.min(...near), m1 = Math.max(...near);
      read = `${n > 1 ? `${name}–${SHORT[stop % 12]} ${1951 + Math.floor(stop / 12)}` : name}: sea ${sig(a[i], 2)} °C, ${c && Math.abs(a[i]) >= 0.5 ? '0.5 °C or more from normal, ' : ''}pressure index ${k ? `${Math.abs(k)} ${Math.abs(k) === 1 ? 'month' : 'months'} ${k > 0 ? 'later' : 'earlier'} ` : ''}${pick ? sig(b[i + k]) : 'outside the record'}.\nCorrelation of ${p.length} ${n > 1 ? 'overlapping averages' : 'months'}${c ? ' with the sea less than 0.5 °C from normal' : ''}: **${fix(r, 2)}**. The strongest links, equal to within 0.03, have shifts of ${m0 === m1 ? sig(m0, 0) : `${sig(m0, 0)} to ${sig(m1, 0)}`} months.`;
    }
  });
  v.readout(() => read);
}
