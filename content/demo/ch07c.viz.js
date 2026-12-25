// Visualizations for DEMO 7.8 to 7.10. Models: ch07c.model.shared.js; data: ch07c.data.shared.js.
import * as M from './ch07c.model.shared.js';
import { AGE_YEARS, LONG, PAST, PEOPLE, US } from './ch07c.data.shared.js';

const { clamp } = M;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 320, minWidth: 285, x: [0, 1], y: [0, 1], ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const q = rows.filter(Boolean), key = JSON.stringify(q); if (key !== shown) { shown = key; v.legend(q); } }; };
export const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const signed = (x, d = 1) => { const s = fixed(x, d); return Number(s.replace('−', '-')) > 0 ? '+' + s : s; };
/** Points of a percentage; a small value keeps two decimals. */
const points = (x) => signed(x, x !== 0 && Math.abs(x) < 0.05 ? 2 : 1);
/** Only a touch near a visible handle belongs to the picture; elsewhere a finger scrolls the page. */
function letScroll(s) { s.canvas.style.touchAction = 'pan-y'; s.canvas.addEventListener('touchstart', (e) => { const r = s.canvas.getBoundingClientRect(), t = e.touches[0], X = t.clientX - r.left, Y = t.clientY - r.top; if (s.handles.some((h) => h.visible !== false && Math.hypot(s.X(h.x) - X, s.Y(h.y) - Y) < 28)) e.preventDefault(); }, { passive: false }); }
/** A line that is solid up to the last counted year and dashed after it. */
const record = (s, pts, cut, style) => { const k = pts.findIndex((q) => q[0] >= cut); s.path(k < 0 ? pts : pts.slice(0, k + 1), style); if (k >= 0) s.path(pts.slice(k), { ...style, dash: [6, 5] }); };

/** Shift in pixels that keeps a centred label of half-width `half` inside the plot. */
const inward = (s, x, half) => clamp(s.X(x), s.X(s.bounds.x[0]) + half, s.X(s.bounds.x[1]) - half) - s.X(x);

/* ── 7.8 Population ageing ── */
export const F_RANGE = [1, 7], L_RANGE = [36, 84];
const NX = 31, NY = 25, grid = M.memo((key) => { const z = new Float64Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) z[j * NX + i] = M.stable(F_RANGE[0] + (6 * i) / (NX - 1), L_RANGE[0] + (48 * j) / (NY - 1))[key]; return z; });
const surface = (key) => { const z = grid(key); return (x, y) => { const a = clamp(((x - 1) / 6) * (NX - 1), 0, NX - 1 - 1e-9), b = clamp(((y - 36) / 48) * (NY - 1), 0, NY - 1 - 1e-9), i = Math.floor(a), j = Math.floor(b), u = a - i, w = b - j, k = j * NX + i; return (1 - w) * ((1 - u) * z[k] + u * z[k + 1]) + w * ((1 - u) * z[k + NX] + u * z[k + NX + 1]); }; };
const PLACES = Object.keys(PAST), SHORT = { 'Latin America and the Caribbean': 'Latin America', 'Republic of Korea': 'South Korea' }, short = (r) => SHORT[r] ?? r, REGIONS = Object.keys(PEOPLE);
export function ageingViz(v) {
  const mode = v.select('show', [{ value: 'stable', label: 'two causes, one map' }, { value: 'past', label: 'what happened' }, { value: 'old', label: 'who counts as old?' }], 'stable');
  const measure = v.select('colour of the map', [{ value: 'median', label: 'median age' }, { value: 'old', label: 'share aged 65 or over' }], 'median');
  const F = v.slider('fertility (children per woman)', ...F_RANGE, 6, { step: 0.1, decimals: 1 }), L = v.slider('life expectancy (years)', ...L_RANGE, 60, { step: 1, int: true });
  const place = v.select('area', PLACES, 'World'), from = v.select('start in', [{ value: '1950', label: '1950' }, { value: '1990', label: '1990' }], '1950');
  const pct = { step: 5, int: true, fmt: (x) => `${x}%` }, fs = v.slider('change of fertility let through', 0, 100, 100, pct), ls = v.slider('change of mortality let through', 0, 100, 100, pct);
  const region = v.select('region', REGIONS.map((value) => ({ value, label: short(value) })), 'World'), b0 = v.slider('“old” begins in 1950 at age', 60, 70, 65, { step: 1, int: true }), rise = v.slider('and rises every ten years by (years)', 0, 1.5, 0, { step: 0.1, decimals: 1 });
  const A = panel(v, 'Population in the long run, by age', { x: [-6, 6], y: [0, 105], xlabel: 'men, women (% of all people)', ylabel: 'age', height: 380 }), B = panel(v, 'Every pair of fertility and life expectancy', { x: F_RANGE, y: L_RANGE, xlabel: 'children per woman', ylabel: 'life expectancy (years)', height: 380 });
  const C = panel(v, 'Share aged 65 or over', { x: [1950, 2020], y: [0, 30], ylabel: '% of all people', xlabel: 'year', height: 340, xticks: [1950, 1970, 1990, 2010] }), D = panel(v, 'Which change is counted first?', { x: [0, 30], y: [0, 2], xlabel: 'share aged 65 or over in 2020 (%)', height: 340, yticks: [] });
  const E = panel(v, '“Old” people per 100 of working age', { x: [1950, 2100], y: [0, 60], xlabel: 'year (dashed: projection)', height: 360, xticks: [1950, 1980, 2010, 2040, 2070, 2100] }), H = panel(v, 'Where would “old” have to begin?', { x: [1950, 2100], y: [55, 100], xlabel: 'year (dashed: projection)', ylabel: 'age', height: 360, xticks: [1950, 1980, 2010, 2040, 2070, 2100] });
  const hand = B.handle(6, 60, { color: 'gold', constrain: (x, y) => [Math.round(10 * clamp(x, ...F_RANGE)) / 10, Math.round(clamp(y, ...L_RANGE))] }); hand.onDrag = (q) => { if (q.dragging) { F.set(q.x); L.set(q.y); } }; letScroll(B);
  const legend = legends(v), world = M.rates('World').map((q) => [q.tfr, q.e0]); let read = '';
  v.render(() => {
    const m = mode.value; vis([measure, F, L], m === 'stable'); vis([place, from, fs, ls], m === 'past'); vis([region, b0, rise], m === 'old'); [A, B].forEach((s) => show(s, m === 'stable')); [C, D].forEach((s) => show(s, m === 'past')); [E, H].forEach((s) => show(s, m === 'old'));
    if (m === 'stable') {
      const f = F.value, e = L.value, S = M.stable(f, e), lo = M.stable(f, M.E0[0]), hi = M.stable(f, M.E0[1]), key = measure.value, z = surface(key), top = 1.08 * Math.max(...[S, lo].map((q) => (100 * Math.max(...q.men, ...q.women)) / q.total));
      A.setView([-top, top], [0, 105]); const step = top > 8 ? 5 : top > 3.5 ? 2 : 1, ticks = []; for (let t = -Math.floor(top / step) * step; t <= top; t += step) ticks.push([t, String(Math.abs(t))]); A.setTicks(ticks);
      const pc = (q, k, a) => (100 * q[k][a]) / q.total;
      for (let a = 0; a < M.G; a++) [['men', -1, 'blue'], ['women', 1, 'teal']].forEach(([k, d, c]) => { const x = d * pc(S, k, a); A.rect(Math.min(0, x), 5 * a + 0.35, Math.max(0, x), 5 * a + 4.65, { color: a >= 13 ? 'orange' : c, width: 1, fill: a >= 13 ? 'orange' : c, fillAlpha: 0.55 }); });
      [['men', -1], ['women', 1]].forEach(([k, d]) => { const p = []; for (let a = 0; a < M.G; a++) p.push([d * pc(lo, k, a), 5 * a], [d * pc(lo, k, a), 5 * a + 5]); A.path(p, { color: 'ink', width: 2 }); }); A.vline(0, { color: 'grid', width: 1 });
      A.hline(S.median, { color: 'gold', width: 2.5 });
      const range = key === 'median' ? [12, 66] : [2, 51]; B.raster((x, y) => v.ramp(0.08 + 0.6 * clamp((z(x, y) - range[0]) / (range[1] - range[0]), 0, 1), 'orange'), { res: 3, key });
      const levels = key === 'median' ? [16, 20, 25, 30, 40, 50] : [3, 5, 10, 20, 40]; B.contour(z, levels, { color: 'ink', width: 1.4 }); levels.forEach((q) => { const [x, y] = [40.5, 74].map((e) => [M.root((u) => z(u, e) - q, 1, 7), e]).find(([u, e]) => Math.abs(z(u, e) - q) < 0.01); B.text(String(q), x, y, { size: 12.5, align: 'center', dx: inward(B, x, 13), baseline: 'middle', color: 'ink', plate: true }); }); B.path(world, { color: 'purple', width: 3 }); B.dot(...world[0], { color: 'purple', r: 5 }); B.dot(...world.at(-1), { color: 'purple', r: 5, hollow: true }); hand.set(f, e);
      legend([['blue', 'men', { area: true }], ['teal', 'women', { area: true }], ['orange', 'aged 65 or over; on the map: deeper colour, older population', { area: true }], ['ink', `outline: same fertility, life expectancy 35.5; on the map: equal ${key === 'median' ? 'median age' : 'share (%)'}`], ['gold', 'median age; your choice on the map'], ['purple', 'the world’s rates, 1950 (full dot) to 2017 (ring)']]);
      const g = 100 * S.r, move = Math.abs(g) < 0.005 ? 'neither grows nor shrinks' : `${g > 0 ? 'grows' : 'shrinks'} by ${fixed(Math.abs(g), 2)}% a year`;
      read = `Fertility ${fixed(f)}, life expectancy ${e}: in the long run the population ${move}. Median age **${fixed(S.median)}**, aged 65 or over **${fixed(S.old)}%**.\nAt this fertility, longer life (35.5 → 84.6 years) moves the median age from ${fixed(lo.median)} to **${fixed(hi.median)}** and the share 65+ from ${fixed(lo.old)}% to **${fixed(hi.old)}%**.`;
    } else if (m === 'past') {
      const y0 = Number(from.value), a = place.value, p = fs.value / 100, q = ls.value / 100, run = (i, j) => M.counterfactual(a, y0, i, j), path = run(p, q), still = run(0, 0), seen = M.observed(a, y0), end = (r) => r.at(-1).old, [n, onlyF, onlyM, all] = [still, run(p, 0), run(0, q), path].map(end), real = seen.at(-1).old, full = [...M.observed(a, 1950).map((r) => r.old), ...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => end(run(i, j)))], top = Math.max(...full);
      C.setView(y0 === 1950 ? [1948.5, 2023] : [1989.4, 2021.5], [0, 1.12 * top]); C.setTicks(y0 === 1950 ? [1950, 1970, 1990, 2010] : [1990, 2000, 2010, 2020]); C.path(still.map((r) => [r.year, r.old]), { color: 'muted', width: 2.5, dash: true }); C.path(seen.map((r) => [r.year, r.old]), { color: 'ink', width: 2.5 }); C.dots(seen.map((r) => [r.year, r.old]), { color: 'ink', r: 3 }); C.path(path.map((r) => [r.year, r.old]), { color: 'blue', width: 3 }); C.dot(2020, all, { color: 'blue', r: 5 });
      const lo = Math.max(0, Math.min(...full.slice(-4), real) - 0.12 * top), hiX = 1.1 * top; D.setView([lo, hiX], [0, 2]);
      const labels = [];
      [['fertility counted first', [[n, onlyF, 'orange'], [onlyF, all, 'purple']], 1], ['mortality counted first', [[n, onlyM, 'purple'], [onlyM, all, 'orange']], 0]].forEach(([name, parts, y]) => { labels.push([name, lo, y + 0.86, { size: 13, dx: 8, baseline: 'middle', color: 'ink', weight: 700, plate: true }]); parts.forEach(([s, t, c], k) => { const yy = y + 0.42 - 0.34 * k; D.rect(Math.min(s, t), yy, Math.max(s, t), yy + 0.26, { color: c, width: 2, fill: c, fillAlpha: 0.5 }); const left = Math.min(s, t), inside = D.X(Math.max(s, t)) - D.X(left) > 52, after = !inside && D.X(left) - D.X(lo) < 60; labels.push([points(t - s), inside ? (s + t) / 2 : after ? Math.max(s, t) : left, yy + 0.13, { size: 13, align: inside ? 'center' : after ? 'left' : 'right', dx: inside ? 0 : after ? 10 : -10, baseline: 'middle', color: 'ink', plate: true }]); }); });
      D.hline(1, { color: 'grid', width: 1 }); D.vline(n, { color: 'muted', width: 2, dash: true }); D.vline(all, { color: 'blue', width: 2 }); D.vline(real, { color: 'ink', width: 2 }); labels.forEach((q) => D.text(...q));
      legend([['ink', 'UN estimate'], ['blue', 'computed with your changes'], ['muted', `rates of ${y0} for ever`, { dash: true }], ['orange', 'added by the change of fertility (points)', { area: true }], ['purple', 'added by the change of mortality (points)', { area: true }]]);
      read = `${a}, ${y0}–2020, nobody moving in or out: with **${fs.value}%** of the change of fertility and **${ls.value}%** of the change of mortality, **${fixed(all)}%** are 65 or over (UN: ${fixed(real)}%; no change: ${fixed(n)}%).\nFertility adds ${points(onlyF - n)} points if it is counted first, ${points(all - onlyM)} if second; mortality ${points(onlyM - n)} if first, ${points(all - onlyF)} if second.`;
    } else {
      const r = region.value, start = b0.value, up = rise.value, rows = M.ratios(r, start, up), others = REGIONS.filter((x) => x !== r).map((x) => M.ratios(x, start, up)), hold = M.steady(r, start), top = 1.08 * Math.max(...[rows, ...others].flat().map((q) => q[1])), at = (list, y) => list.find((q) => q[0] === y)[1], line = AGE_YEARS.map((y) => [y, M.border(y, start, up)]);
      E.setView([1950, 2101], [0, top]); others.forEach((o) => record(E, o, 2023, { color: 'muted', width: 1.3, alpha: 0.75 })); record(E, rows, 2023, { color: 'blue', width: 3.5 }); E.dot(2023, at(rows, 2023), { color: 'blue', r: 6 });
      const low = Math.min(start, ...hold.map((q) => q[1])) - 4, high = Math.max(...hold.map((q) => q[1]), ...line.map((q) => q[1])) + 4; H.setView([1950, 2101], [low, high]); record(H, hold, 2023, { color: 'purple', width: 3 }); H.path(line, { color: 'gold', width: 3 });
      legend([['blue', short(r)], ['muted', 'the nine other areas'], ['gold', 'your border age'], ['purple', `border that keeps ${short(r)} at its ratio of 1950`]]);
      const now = M.border(2023, start, up);
      read = `${short(r)}, border ${start} in 1950${up ? `, ${fixed(now)} in 2023, ${fixed(M.border(2100, start, up))} in 2100` : ' and ever since'}: **${fixed(at(rows, 1950))}** “old” people per 100 of working age in 1950, **${fixed(at(rows, 2023))}** in 2023, **${fixed(at(rows, 2100))}** projected for 2100.\nTo stay at ${fixed(at(rows, 1950))}, “old” would have to begin at ${fixed(at(hold, 2023))} in 2023 and at ${fixed(at(hold, 2100))} in 2100.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.9 Easterlin ── */
const YEARS = US.map((_, i) => 1950 + i);
export const LAST_SEEN = [1965, 2018];
export function easterlinViz(v) {
  const mode = v.select('show', [{ value: 'model', label: 'a wave that feeds itself' }, { value: 'us', label: 'United States' }], 'model'), form = v.select('answer of large and small cohorts', [{ value: 'level', label: 'levels off' }, { value: 'power', label: 'never levels off' }], 'level');
  const beta = v.slider('strength of the answer $\\beta$', 0, 3, 0, { step: 0.05, decimals: 2 }), sd = v.slider('spread of ages at birth (years)', 2, 8, 6, { step: 1, int: true }), boom = v.slider('extra births in the first five years', 5, 50, 20, { step: 5, int: true, fmt: (x) => `${x}%` });
  const last = v.slider('last year the theory has seen', ...LAST_SEEN, 1979, { step: 1, int: true });
  const A = panel(v, 'Births after one baby boom (1 = normal)', { x: [0, 330], y: [0.7, 1.3], xlabel: 'years', height: 340, weight: 2, minWidth: 300, xticks: [0, 54, 108, 162, 216, 270, 324] }), B = panel(v, 'All children of one cohort together', { x: [0.4, 1.6], y: [0.4, 1.6], xlabel: 'size of the cohort (1 = normal)', height: 340 });
  const C = panel(v, 'Children per woman', { x: [1949, 2027], y: [1, 4.8], xlabel: 'year', height: 340, weight: 1.5, minWidth: 300, xticks: [1950, 1970, 1990, 2010] }), D = panel(v, 'The same years as points', { x: [0.68, 1.16], y: [1, 4.8], xlabel: 'aged 15–34 per person aged 35–64', ylabel: 'children per woman', height: 340, xticks: [0.7, 0.8, 0.9, 1, 1.1] });
  const legend = legends(v); let read = '';
  v.render(() => {
    const model = mode.value === 'model'; vis([form, beta, sd, boom], model); vis([last], !model); [A, B].forEach((s) => show(s, model)); [C, D].forEach((s) => show(s, !model));
    if (model) {
      const b = beta.value, s = sd.value, k = form.value, x0 = 1 + boom.value / 100, run = M.births(b, s, k, boom.value / 100), echo = M.births(0, s, k, boom.value / 100), T = M.threshold(s), W = M.wave(b, s), all = [...run.path, ...echo.path], far = Math.max(0.12, 1.12 * Math.max(...all.map((x) => Math.abs(x - 1))));
      A.setView([0, 330], [Math.max(0, 1 - far), 1 + far]); for (let t = 27; t < 330; t += 27) A.vline(t, { color: 'faint', width: t % 54 ? 1 : 2, alpha: 0.6 }); A.hline(1, { color: 'muted', width: 1 }); if (b > 0) A.path(echo.path.map((x, i) => [i, x]), { color: 'muted', width: 2, dash: true }); A.path(run.path.map((x, i) => [i, x]), { color: 'blue', width: 3 });
      const total = (x) => x * M.answer(x, b, k), y = total(x0); B.setView([0.4, 1.6], [0.1, 2]); if (b > 0) B.fn((x) => x, { color: 'muted', width: 2, dash: true }); B.hline(1, { color: 'grid', width: 1 }); B.vline(1, { color: 'grid', width: 1 }); B.clip(() => B.fn(total, { color: 'purple', width: 3, n: 240 })); B.dot(x0, y, { color: 'gold', r: 7 });
      legend([['blue', b > 0 ? 'births' : 'births: the boom and its echoes'], b > 0 && ['muted', 'dashed left: the same boom without any answer; right: as many children per head as ever', { dash: true }], ['faint', 'every 27 years, the mean age of parents'], ['purple', 'children of a cohort, by its size'], ['gold', 'the boom cohort', { dot: true }]]);
      const head = M.answer(x0, b, k), less = 100 * (1 - head), many = 100 * (y - 1), kids = b === 0 ? 'as many children per head as any other' : `${fixed(less)}% fewer children per head`;
      const waves = !W ? 'Slightly larger or smaller cohorts have just as many children in all as a normal one: **no wave** follows a small boom' : b > T.beta ? `**${k === 'level' ? 'The swings never die out' : 'The swings grow without end'}**: about ${fixed(T.period, 0)} years, two generations` : W.factor < 0.045 ? 'After a small boom the next wave would be too weak to be seen' : `Small waves of about ${fixed(W.period, 0)} years, **${b < 1 ? 'one generation' : 'two generations'}**; each is ${fixed(W.factor, 2)} times the one before`;
      read = `A cohort ${boom.value}% above normal has ${kids}: in all ${Math.abs(many) < 0.05 ? 'as many children as a normal one' : `${fixed(Math.abs(many))}% ${many > 0 ? 'more' : 'fewer'} children than a normal one`}.\n${waves}. The swings last from β = ${fixed(T.beta, 2)} on.${run.left !== null ? ` The curve stops in year ${run.left}, when births ${run.path.at(-1) > 1 ? 'rise above three times' : 'fall below a third of'} the normal number.` : ''}`;
    } else {
      const y = last.value, Z = M.usFit(y), k = y - 1949, tfr = US.map((q) => q[1]), next = [2007, 2018].map((t) => t - 1950), far = y < 2007 ? next[0] : 73;
      C.vband(1949, y + 0.5, { color: 'gold', alpha: 0.12 }); C.path(YEARS.map((t, i) => [t, tfr[i]]), { color: 'ink', width: 3 }); C.path(YEARS.slice(0, k).map((t, i) => [t, Z.line[i]]), { color: 'blue', width: 2.5 }); C.path(YEARS.slice(k - 1).map((t, i) => [t, Z.line[k - 1 + i]]), { color: 'red', width: 3 }); C.dot(1950 + far, Z.line[far], { color: 'red', r: 6 }); C.dot(1950 + far, tfr[far], { color: 'ink', r: 6 });
      D.line(0.68, Z.at(0.68), 1.16, Z.at(1.16), { color: 'blue', width: 2.5 }); D.path(US, { color: 'grid', width: 1 }); US.forEach((q, i) => D.dot(q[0], q[1], { color: i < k ? 'blue' : 'red', r: 4, hollow: i >= k }));
      legend([['ink', 'children per woman, as counted'], ['gold', 'years used for the line', { area: true }], ['blue', 'what the cohort ratio alone would give, in those years'], ['red', 'the same line carried on (rings: later years)']]);
      read = `1950–${y}: the more young people per older one, the ${Z.slope < 0 ? 'fewer' : 'more'} births; correlation **${fixed(Z.r, 2)}**. In the ${2023 - y} years after: **${signed(Z.after, 2)}**.\nFor ${1950 + far} the line gives ${fixed(Z.line[far], 2)} children per woman. Counted: **${fixed(tfr[far], 2)}**.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.10 World growth ── */
const TEN = { text: (p) => (p >= 1000 ? `${fixed(p / 1000, 2)} billion` : `${fixed(p, 0)} million`) }, YT = [1950, 1980, 2010, 2040, 2070, 2100];
const STARTS = LONG.filter(([y]) => [1500, 1700, 1800, 1900].includes(y));
export const START_RATE = 2.283;
export function growthViz(v) {
  const mode = v.select('show', [{ value: 'peaks', label: 'three peaks' }, { value: 'fall', label: 'let the rate fall' }, { value: 'long', label: 'twelve thousand years' }], 'peaks'), china = v.toggle('leave China out', false), year = v.slider('year', 1950, 2100, 1963, { step: 1, int: true });
  const r0 = v.slider('growth rate in 1963 (% a year)', 0, 3, START_RATE, { step: 0.001, decimals: 3 }), fall = v.slider('it falls every ten years by (points)', 0, 0.6, 0, { step: 0.005, decimals: 3 });
  const begin = v.select('start the law in', STARTS.map(([y]) => ({ value: String(y), label: String(y) })), '1700'), c = v.slider('growth for each billion people (% a year)', 0.3, 0.8, 0.55, { step: 0.01, decimals: 2 });
  const wide = { x: [1946, 2105], full: true, xticks: YT }, A = panel(v, 'Births, deaths and growth, per 100 people a year', { ...wide, y: [-0.4, 4], height: 250 }), B = panel(v, 'People added in the year (millions)', { ...wide, y: [-15, 105], height: 210 }), C = panel(v, 'People in the middle of the year (billions)', { ...wide, y: [0, 11.5], height: 210, xlabel: 'year (dashed: projection)' });
  const three = { x: [1957, 2107], height: 330, minWidth: 250, xticks: [1970, 2000, 2030, 2060, 2090], xlabel: 'year' }, P = panel(v, 'Growth rate (% a year)', { ...three, y: [-1, 3] }), Q = panel(v, 'Added per year (millions)', { ...three, y: [-50, 200] }), R = panel(v, 'People (billions)', { ...three, y: [0, 15] });
  const S = panel(v, 'Growth against size', { x: [0.004, 12], y: [0.01, 6], xlog: true, ylog: true, xlabel: 'people (billions)', ylabel: 'growth (% a year)', height: 370, xticks: [[0.01, '0.01'], [0.1, '0.1'], [1, '1'], [10, '10']], yticks: [[0.01, '0.01'], [0.1, '0.1'], [1, '1']] }), U = panel(v, 'People through time', { x: [1400, 2110], y: [0.3, 40], ylog: true, xlabel: 'year', ylabel: 'billions', height: 370, xticks: [1400, 1600, 1800, 2000], yticks: [[0.5, '0.5'], [1, '1'], [2, '2'], [5, '5'], [10, '10'], [20, '20']] });
  const legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value; vis([china, year], m === 'peaks'); vis([r0, fall], m === 'fall'); vis([begin, c], m === 'long'); [A, B, C].forEach((s) => show(s, m === 'peaks')); [P, Q, R].forEach((s) => show(s, m === 'fall')); [S, U].forEach((s) => show(s, m === 'long'));
    if (m === 'peaks') {
      const rows = M.record(china.value), q = rows[year.value - 1950], pts = (k, z = 1) => rows.map((r) => [r.year, r[k] / z]), tops = ['rate', 'add', 'people'].map((k) => M.top(rows, k));
      A.between((x) => rows[clamp(Math.round(x) - 1950, 0, 150)].births, (x) => rows[clamp(Math.round(x) - 1950, 0, 150)].deaths, 1950, 2100, { fill: 'blue', fillAlpha: 0.1, stroke: false }); A.hline(0, { color: 'ink', width: 1 }); record(A, pts('births'), 2023, { color: 'orange', width: 2.2 }); record(A, pts('deaths'), 2023, { color: 'red', width: 2.2 }); record(A, pts('rate'), 2023, { color: 'blue', width: 3 });
      B.hline(0, { color: 'ink', width: 1 }); record(B, pts('add'), 2023, { color: 'teal', width: 3 }); record(C, pts('people', 1000), 2023, { color: 'purple', width: 3 });
      [[A, tops[0], 'rate', 1, 'blue'], [B, tops[1], 'add', 1, 'teal'], [C, tops[2], 'people', 1000, 'purple']].forEach(([s, t, k, z, col]) => { s.vline(year.value, { color: 'gold', width: 2 }); s.dot(year.value, q[k] / z, { color: 'gold', r: 5 }); s.dot(t.year, t[k] / z, { color: col, r: 6 }); s.text(String(t.year), t.year, t[k] / z, { dy: s === A ? -12 : 15, dx: inward(s, t.year, 20), align: 'center', baseline: 'middle', size: 13, weight: 700, color: 'ink', plate: true }); });
      legend([['orange', 'births'], ['red', 'deaths'], ['blue', 'growth rate; pale: births minus deaths'], ['teal', 'people added'], ['purple', 'people'], ['gold', 'your year']]);
      const pace = Math.abs(q.rate) < 0.05 ? 'close to standing still' : q.rate > 0 ? `at this pace it doubles in **${fixed((100 * Math.LN2) / q.rate, 0)} years**` : `at this pace it halves in ${fixed((-100 * Math.LN2) / q.rate, 0)} years`;
      read = `${china.value ? 'World without China' : 'World'} in ${q.year}${q.year > 2023 ? ' (projection)' : ''}: growth **${fixed(q.rate, 2)}%**, ${pace}.\n${fixed(Math.abs(q.add))} million people ${q.add < 0 ? 'fewer' : 'more'} in the year; ${TEN.text(q.people)} in all.`;
    } else if (m === 'fall') {
      const base = M.record(false), p0 = base[13].people / 1000, r = r0.value, k = fall.value, Z = M.falling(p0, 1963, r, k), T = Array.from({ length: 138 }, (_, i) => 1963 + i), real = base.slice(13), cap = (list, lo) => list.reduce((b, x) => Math.max(b, x), lo), add = T.map((t) => 1000 * Z.add(t)), people = T.map(Z.people), seen = (t) => t !== null && t <= 2100, topQ = seen(Z.addTop) ? 1.12 * cap(add, 90) : Math.min(260, 1.08 * cap(add, 100)), lowQ = Math.min(-15, Math.max(-130, 1.1 * Math.min(...add))), topR = seen(Z.peopleTop) ? 1.08 * cap(people, 10.5) : Math.min(25, 1.08 * cap(people, 10.5));
      P.setView([1957, 2107], [Math.min(-0.5, Z.rate(2100) - 0.3), 3.2]); Q.setView([1957, 2107], [lowQ, topQ]); R.setView([1957, 2107], [0, topR]);
      [[P, 'rate', 1, T.map(Z.rate)], [Q, 'add', 1, add], [R, 'people', 1000, people]].forEach(([s, key, z, mine]) => { s.hline(0, { color: 'ink', width: 1 }); record(s, real.map((q) => [q.year, q[key] / z]), 2023, { color: 'muted', width: 2.5 }); s.path(T.map((t, i) => [t, mine[i]]), { color: 'orange', width: 3 }); });
      const mark = (s, t, y) => { if (seen(t)) { s.dot(t, y, { color: 'green', r: 7 }); s.text(String(Math.round(t)), t, y, { dy: s === P ? 0 : 17, dx: s === P ? 30 : t < 1980 ? 20 : inward(s, t, 20), align: 'center', baseline: 'middle', size: 13, weight: 700, color: 'ink', plate: true }); } };
      if (k > 0) { mark(P, 1963, r); mark(Q, Z.addTop, 1000 * Z.add(Z.addTop)); mark(R, Z.peopleTop, Z.people(Z.peopleTop)); }
      const cut = [topQ < cap(add, 0) && 'yearly additions', topR < cap(people, 0) && 'the total'].filter(Boolean);
      legend([['orange', 'your rate, and what follows from it'], ['muted', 'the world: UN estimates, dashed: projection'], k > 0 && ['green', 'highest point of your curve', { dot: true }]]);
      const when = (t) => (t === 1963 ? 'at once, in 1963' : t > 2100 ? `only after 2100 (${Math.round(t)})` : `in **${Math.round(t)}**`);
      read = `${k > 0 ? `The rate is highest in 1963. The yearly additions peak ${when(Z.addTop)}, the total ${when(Z.peopleTop)}.` : r > 0 ? `A constant rate: additions and total grow for ever, doubling every ${fixed(69.3147 / r, 0)} years.` : 'No growth: the total stays as it was in 1963.'}${cut.length ? ` Off the chart at the top: ${cut.join(' and ')}.` : ''}\nIn 2023 it gives **${fixed(Z.people(2023), 2)} billion** (UN: ${fixed(base[73].people / 1000, 2)}), in 2100 **${fixed(Z.people(2100), Z.people(2100) < 1 ? 2 : 1)} billion** (UN projection: ${fixed(base[150].people / 1000, 1)}).`;
    } else {
      const k = c.value, t0 = Number(begin.value), p0 = STARTS.find((q) => q[0] === t0)[1] / 1000, Z = M.hyperbola(p0, t0, k), bx = S.bounds.x;
      S.clip(() => S.path([[bx[0], k * bx[0]], [bx[1], k * bx[1]]], { color: 'orange', width: 3 })); S.path(M.eras.map((e) => [e.people / 1000, e.rate]), { color: 'grid', width: 1.5 }); M.eras.forEach((e) => S.dot(e.people / 1000, e.rate, { color: 'blue', r: 5, hollow: !e.sure }));
      const last = M.eras.at(-1), f = M.eras.find((e) => e.from === 1950); [[M.eras[0], '10,000 BC', 'left', -6, 18], [M.eras.find((e) => e.from === 1500), '1500', 'left', 9, 5], [last, 'today', 'right', 4, 17]].forEach(([e, name, align, dx, dy]) => S.text(name, e.people / 1000, e.rate, { align, dx, dy, baseline: 'middle', size: 12.5, color: 'ink', plate: true }));
      const un = M.record(false).slice(0, 75).map((q) => [q.year, q.people / 1000]), old = [...LONG.filter((q) => q[0] >= 1000).map(([y, p]) => [y, p / 1000]), un[0]], pts = []; for (let t = t0; t < 2110; t += 1) { const p = t < Z.end ? Z.at(t) : Infinity; pts.push([t, Math.min(p, 60)]); if (p > 60) break; }
      U.clip(() => { U.path(old, { color: 'blue', width: 1.6 }); U.path(un, { color: 'blue', width: 3.5 }); old.forEach((q) => q[0] < 1950 && q[0] >= 1400 && U.dot(q[0], q[1], { color: 'blue', r: 4, hollow: true })); U.path(pts, { color: 'orange', width: 3 }); if (Z.end < 2110) U.vline(Z.end, { color: 'orange', width: 1.5, dash: true }); }); U.dot(t0, p0, { color: 'orange', r: 6 });
      legend([['blue', 'full: UN estimates since 1950; rings: reconstructions'], ['orange', Z.end < 2110 ? 'the law; dashed: the year in which it reaches infinity' : 'the law “growth in step with size”']]);
      read = `Started in ${t0} with ${fixed(p0, 2)} billion, the law “${fixed(k, 2)}% a year for each billion” reaches **infinity in ${Math.floor(Z.end)}**.\nFor the real number of people in 1950–54 it asks for ${fixed(k * f.people / 1000, 2)}% a year; the world grew by ${fixed(f.rate, 2)}%. For that of 2020–23 it asks for **${fixed(k * last.people / 1000, 2)}%**; the world grew by **${fixed(last.rate, 2)}%**.`;
    }
  });
  v.readout(() => read);
}
