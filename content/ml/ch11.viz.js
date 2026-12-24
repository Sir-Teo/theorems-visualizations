// Visualizations for ML 11.1a, 11.1, 11.2 and 11.2a. Models: ch11a.model.shared.js; tables: ch11.data.shared.js.
import * as M from './ch11a.model.shared.js';
import { ETAS, FILIP, LEFT, MANY, RULES, RUNS, SIZES } from './ch11.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 330, minWidth: 285, ...o });
const bare = (v, title, o = {}) => v.stage({ title, axes: false, height: 330, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean));
const cache = (make) => { const got = new Map(); return (...a) => { const k = a.join('|'); if (!got.has(k)) { if (got.size > 60) got.clear(); got.set(k, make(...a)); } return got.get(k); }; };
const seq = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const whole = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ',');
const num = (x, d = 3) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const many = (n, one, more = `${one}s`) => `${whole(n)} ${n === 1 ? one : more}`;
/** A chance: never "1.000" or "0.000" for something that is neither. */
const chance = (p, q = 1 - p) => (!q ? '1' : p >= 0.99995 ? 'above 0.9999' : !p ? '0' : p < 0.0005 ? 'below 0.0005' : p > 0.999 ? p.toFixed(4) : p.toFixed(3));
/** Three significant figures without powers of ten below 1,000. */
const three = (x) => (x >= 1000 ? whole(Number(x.toPrecision(3))) : x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x >= 1 ? x.toFixed(2) : x.toFixed(4));
const pick = (list) => ({ step: 1, int: true, fmt: (x) => { const y = list[clamp(Math.round(x), 0, list.length - 1)]; return typeof y === 'number' ? whole(y) : y; } });
const at = (list, s) => list[clamp(Math.round(s.value), 0, list.length - 1)];
const mid = { baseline: 'middle' }, percent = { step: 1, int: true, fmt: (x) => (Math.round(x) / 100).toFixed(2) };
const int = (a, b) => (x) => Number.isInteger(x) && x >= a && x <= b;
const seeds = (v, key, get, set) => v.shareState(key, { get: () => ({ seed: get() }), validate: (d) => int(1, 9999)(d?.seed), set: (d) => set(d.seed) });

/* ── 11.1a ── */
const COL = { best: 'green', thumb: 'pink', proved: 'purple', hold: 'gold', train: 'teal' }, NAME = { best: 'best in hindsight', thumb: 'rule of thumb', proved: 'proved bound', hold: 'hold-out', train: 'training error alone' }, ORDER = ['best', 'thumb', 'proved', 'hold', 'train'];
const BIG = [250, 500, 1000, 2000];
export function srmViz(v) {
  const mode = v.select('show', [{ value: 'one', label: 'one sample' }, { value: 'many', label: '400 samples' }, { value: 'scale', label: 'scale the penalty' }], 'one');
  const target = v.select('target', [{ value: '8', label: '8 pieces' }, { value: '100', label: '100 pieces, as in 1995' }], '8');
  const eta = v.select('label noise $\\eta$', ETAS.map((e) => ({ value: String(e), label: String(e) })), '0.2');
  const size = v.slider('sample size m', 0, SIZES.length - 1, 2, pick(SIZES)), big = v.slider('size of the sample m', 0, BIG.length - 1, 3, pick(BIG));
  const rule = v.select('chart for', [{ value: 'thumb', label: 'rule of thumb' }, { value: 'proved', label: 'proved bound' }, { value: 'hold', label: 'hold-out' }], 'proved');
  const factor = v.slider('penalty multiplied by', 0, 20, 10, { step: 1, int: true, fmt: (x) => (Math.round(x) / 10).toFixed(1) });
  let seed = 1; const again = v.button('Another sample', () => { seed = (seed % 9999) + 1; }); seeds(v, 'sample', () => seed, (s) => { seed = s; });
  const L = bare(v, 'The line from 0 to 1, and what each rule makes of it', { x: [-0.012, 1.012], y: [-0.1, 7], height: 480, weight: 1.25 }), C = panel(v, 'How the rule chooses', { x: [0, 40], y: [0, 1], height: 480, xlabel: 'changes of label allowed, d', ylabel: 'share of labels wrong' });
  const E = panel(v, 'Mean share of the line labelled wrongly', { x: [26, 2200], y: [1e-3, 0.8], xlog: true, ylog: true, height: 380, xlabel: 'sample size m' }), H = bare(v, 'Which d is chosen? 400 samples', { x: [-0.8, 41.4], y: [-0.55, 5], height: 380 });
  const S = panel(v, 'Rule of thumb: mean share of the line labelled wrongly', { x: [-0.05, 2.05], y: [1e-3, 0.8], ylog: true, height: 360, xlabel: 'penalty multiplied by' }), Q = panel(v, 'Median number of changes chosen', { x: [-0.05, 2.05], y: [-1, 42], height: 360, xlabel: 'penalty multiplied by' });
  const sample = cache((m, pieces, e, s) => M.select(m, pieces, e, pieces === 8 ? 40 : 200, s)), legend = legends(v); let read = '';
  v.render(() => {
    const k = mode.value, one = k === 'one', all = k === 'many', scale = k === 'scale', hundred = target.value === '100', e = ETAS.indexOf(Number(eta.value)), noise = ETAS[e], j = Math.round(size.value);
    vis([target, rule, again], one); vis([size], !one || !hundred); vis([big], one && hundred); vis([factor], scale); [L, C].forEach((s) => show(s, one)); [E, H].forEach((s) => show(s, all)); [S, Q].forEach((s) => show(s, scale));
    if (one) {
      const pieces = hundred ? 100 : 8, m = hundred ? at(BIG, big) : SIZES[j], q = sample(m, pieces, noise, seed), r = rule.value, D = hundred ? 200 : 40;
      const real = (x) => noise + (1 - 2 * noise) * x, truth = (r === 'hold' ? q.heldMiss : q.miss).map(real), seen = r === 'hold' ? q.heldTrain : q.train, pen = r === 'hold' ? null : q.pen[r], total = pen ? seen.map((x, d) => x + pen[d]) : q.val, d = q.pick[r];
      const wrongs = ORDER.some((n) => q.off[n] > 0); legend([['blue', 'label 1'], ['orange', 'label 0'], wrongs && ['red', 'labelled wrongly by the rule'], ['teal', r === 'hold' ? 'training error on the other 80%' : 'training error'], pen && ['muted', 'penalty', { dash: true }], pen ? [COL[r], 'training error + penalty'] : ['gold', 'error on the 20% held out'], ['green', 'true error, noise included'], ['ink', 'the choice of d', { dash: true }]]);
      const strip = (y, h) => { let a = 0, s = h.first; for (const b of [...h.at, 1]) { if (b > a) L.rect(a, y, b, y + 0.34, { fill: s ? 'blue' : 'orange', fillAlpha: s ? 0.75 : 0.22, stroke: false }); a = b; s = 1 - s; } };
      L.text('the target', 0, 6.59, { size: 13, color: 'ink' }); strip(6.1, { first: 0, at: seq(1, pieces - 1).map((i) => i / pieces) });
      L.text(`the sample: ${whole(m)} points, 1 up, 0 down`, 0, 5.69, { size: 13, color: 'ink' }); { const w = m > 400 ? 1 : m > 100 ? 1.4 : 2; for (let i = 0; i < m; i++) L.line(q.x[i], q.y[i] ? 5.32 : 5.08, q.x[i], q.y[i] ? 5.54 : 5.3, { color: q.y[i] ? 'blue' : 'orange', width: w, alpha: m > 400 ? 0.6 : 1 }); }
      ORDER.forEach((n, i) => { const y = 4.1 - i; L.text(`${NAME[n]}: d = ${q.pick[n]}, ${(100 * q.off[n]).toFixed(1)}% wrong`, 0, y + 0.49, { size: 13, color: 'ink', weight: n === r ? 700 : 400 }); strip(y, q.h[n]); for (const [a, b] of M.differ(q.h[n], pieces)) L.rect(a, y - 0.14, b, y - 0.03, { fill: 'red', fillAlpha: 0.95, stroke: false }); });
      const top = Math.max(...total, ...truth); C.setView([-D / 60, D * 1.02], [0, 1.08 * top]); const line = (list, color, o = {}) => C.path(list.map((y, i) => [i, y]), { color, width: 2.4, ...o });
      if (top > 1) { C.hline(1, { color: 'ink', width: 1 }); C.text('above 1: promises nothing', D, 1, { size: 12, color: 'ink', align: 'right', dy: -5, plate: true }); }
      C.vline(d, { color: 'ink', dash: true, width: 1.4 }); if (pen) line(pen, 'muted', { dash: true, width: 1.8 }); line(seen, 'teal'); line(truth, 'green'); line(total, COL[r], { width: 3 }); C.dot(d, total[d], { r: 7, color: COL[r] }); C.dot(d, truth[d], { r: 5, color: 'green' });
      const low = M.argmin(truth), head = pen ? `The ${NAME[r]} takes **d = ${d}**: ${num(seen[d])} + ${num(pen[d])} ≈ ${num(total[d])}.` : `Hold-out takes **d = ${d}**: ${num(q.val[d])} on the ${whole(q.nv)} points held out.`;
      read = `${head} True error ${num(truth[d])}; the least on this ${pen ? 'sample' : '80%'} is ${num(truth[low])}, at d = ${low}.\n${r === 'proved' ? (total[d] >= 1 ? 'A bound of 1 or more promises nothing at all.' : `The promise: with chance 0.95 or more, no true error above its sum. Here it ${truth.every((x, i) => x <= total[i]) ? 'holds for every d' : 'fails'}.`) : r === 'thumb' ? `No theorem stands behind this sum. Here it lies ${total[d] < truth[d] ? 'below' : 'above'} the true error.` : `For every other d the held-out part gave ${q.val.some((x, i) => i !== d && x === q.val[d]) ? 'as much or more; on a tie we take the smaller d' : 'more'}.`}`;
    } else if (all) {
      const T = RULES[e], t = T[j]; legend([...ORDER.map((n) => [COL[n], NAME[n]]), ['ink', 'your m; the target has 7 changes', { dash: true }]]);
      E.vline(SIZES[j], { color: 'ink', dash: true, width: 1.3 }); ORDER.forEach((n, i) => { E.path(T.map((c, a) => [SIZES[a], c.mean[i]]), { color: COL[n], width: n === 'best' ? 5 : 2.6, alpha: n === 'best' ? 0.45 : 1 }); T.forEach((c, a) => E.dot(SIZES[a], c.mean[i], { r: a === j ? 6 : 3, color: COL[n] })); });
      ORDER.forEach((n, i) => { const y = 4 - i; H.text(NAME[n], 40.6, y + 0.8, { size: 13, color: 'ink', align: 'right', ...mid }); H.line(-0.6, y, 40.6, y, { color: 'muted', width: 1 }); t.count[i].forEach((c, d) => { if (c) H.rect(d - 0.42, y, d + 0.42, y + Math.max(0.02, (0.88 * c) / RUNS), { fill: COL[n], fillAlpha: 0.85, stroke: false }); }); });
      H.line(7, 0, 7, 4.95, { color: 'ink', dash: true, width: 1.2, alpha: 0.7 }); [0, 7, 20, 30, 40].forEach((d) => H.text(String(d), d, -0.28, { size: 12, color: 'muted', align: 'center', ...mid }));
      const zero = t.count[2][0], right = t.count[1][7] ?? 0;
      read = `m = ${whole(SIZES[j])}, η = ${noise}. Mean share wrong: rule of thumb ${num(t.mean[1])}, proved bound ${num(t.mean[2])}, hold-out ${num(t.mean[3])}, training error alone ${num(t.mean[4])}; best in hindsight ${num(t.mean[0])}.\nThe proved bound takes a constant (d = 0) in ${zero} of 400 samples; the rule of thumb takes the target’s 7 changes in ${right}.`;
    } else {
      const f = Math.round(factor.value), T = RULES[e], t = T[j]; legend([['pink', 'your sample size, and your factor', { dot: true }], ['muted', 'the other sizes'], ['green', 'the lowest point for your size', { dot: true }], ['ink', 'the target’s 7 changes', { dash: true }]]);
      Q.hline(7, { color: 'ink', dash: true, width: 1.4 }); const best = (c) => M.argmin(c.scaled); const order = [...seq(0, T.length - 1).filter((a) => a !== j), j];
      order.forEach((a) => { const c = T[a], mine = a === j, o = { color: mine ? 'pink' : 'muted', width: mine ? 3.2 : 1.4, alpha: mine ? 1 : 0.6 }; S.path(c.scaled.map((y, i) => [i / 10, y]), o); if (mine) Q.path(c.median.map((y, i) => [i / 10, y]), o); if (mine || a % 2 === 0) S.text(`m = ${whole(SIZES[a])}`, 1.98, c.scaled[20], { size: 12, color: mine ? 'ink' : 'muted', align: 'right', dy: -5 }); });
      S.dot(best(t) / 10, t.scaled[best(t)], { r: 6, color: 'green' }); S.dot(f / 10, t.scaled[f], { r: 6, color: 'pink' }); Q.dot(f / 10, t.median[f], { r: 6, color: 'pink' });
      const three3 = [0, 2, 4].map((a) => best(T[a]) / 10);
      read = `Penalty × ${(f / 10).toFixed(1)}, m = ${whole(SIZES[j])}: mean share wrong ${num(t.scaled[f], 4)}. Lowest, ${num(t.scaled[best(t)], 4)}, at factor ${(best(t) / 10).toFixed(1)}.\nLowest at m = 30, 120 and 480: factors ${three3.map((x) => x.toFixed(1)).join(', ')}. ${three3.every((x) => x === three3[0]) ? 'Without noise no penalty is needed here.' : 'One factor does not serve all sizes.'}`;
    }
  });
  v.readout(() => read);
}

/* ── 11.1 ── */
const VAL = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000], SMALL = [20, 50, 100, 200];
const FORCE = { stored: seq(0, 10).map((i) => 10 * i), features: [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000], copies: [1, 2, 5, 10], jolts: [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000] };
const AXIS = { stored: 'labels of V stored by h', features: 'features tried', copies: 'copies of every point', jolts: 'size B of the jolt' };
export function holdoutViz(v) {
  const mode = v.select('show', [{ value: 'fixed', label: '400 validation sets' }, { value: 'break', label: 'break a condition' }, { value: 'one', label: 'one validation set' }], 'fixed');
  const kind = v.select('what goes wrong', [{ value: 'stored', label: 'h has seen V' }, { value: 'features', label: 'features chosen with V' }, { value: 'copies', label: 'copied points' }, { value: 'jolts', label: 'unbounded loss' }], 'stored');
  const p = v.slider('true error of h', 0, 100, 30, percent), rate = v.slider('share of mistakes, about', 0, 100, 10, percent);
  const force = { stored: v.slider('labels of V stored', 0, 10, 4, pick(FORCE.stored.map((x) => `${x}%`))), features: v.slider('features tried', 0, 9, 6, pick(FORCE.features)), copies: v.slider('copies of every point', 0, 3, 3, pick(FORCE.copies)), jolts: v.slider('size B of the jolt', 0, 9, 6, pick(FORCE.jolts)) };
  const size = v.slider('$m_v$', 0, VAL.length - 1, 2, pick(VAL)), small = v.slider('size of V', 0, SMALL.length - 1, 2, pick(SMALL)), delta = v.slider('$\\delta$', 1, 50, 5, percent);
  let seed = 1; const again = v.button('Another 400 sets', () => { seed = (seed % 9999) + 1; }); seeds(v, 'validation sets', () => seed, (s) => { seed = s; });
  const D = panel(v, 'Each dot is one validation set', { x: [0, 401], y: [0, 1], height: 380, xlabel: 'number of the set', ylabel: 'validation error', weight: 1.5 }), P = panel(v, 'Exact chances', { x: [0, 1], y: [0, 1], height: 380, xlabel: 'chance of this value', ylabel: 'validation error', weight: 0.8 });
  const R = panel(v, 'How often is the dot inside the band?', { x: [-0.4, 9.4], y: [0, 1.04], height: 380, xlabel: ' ', ylabel: 'exact chance' });
  const B = panel(v, 'Which true errors fit an observed one?', { x: [0, 1], y: [0, 1], height: 400, xlabel: 'validation error seen', ylabel: 'true error' }), N = panel(v, 'Half-width of the interval', { x: [15, 14000], y: [5e-5, 1], xlog: true, ylog: true, height: 400, xlabel: 'size of the validation set' });
  const table = cache((m, q) => M.binom(m, q / 100)), belt = cache((m, d) => seq(0, 40).map((i) => { const k = Math.round((m * i) / 40); return [k / m, ...M.exactInterval(k, m, d / 100)]; })), bad = cache((w, f, m) => M.broken(w, f, m));
  const dots = cache((key, s) => { const [w, a, b] = key.split(','), f = w === 'fixed' ? table(+a, +b) : bad(w, +a, +b).chance, F = M.cumulate(f), r = M.random(s * 7 + 3); return seq(1, 400).map(() => M.drawFrom(F, r)); }), widths = cache((q, d) => VAL.map((m) => { const [a, b] = M.exactInterval(Math.round((q * m) / 100), m, d / 100); return [m, (b - a) / 2]; }));
  const legend = legends(v); let read = '';
  v.render(() => {
    const k = mode.value, fixed = k === 'fixed', brk = k === 'break', one = k === 'one', w = kind.value, d = Math.round(delta.value) / 100;
    vis([kind, small], brk); vis([p], fixed); vis([rate], one); vis([size], !brk); vis([again], !one); Object.entries(force).forEach(([n, s]) => vis([s], brk && n === w)); show(D, !one); show(P, fixed); show(R, brk); show(B, one); show(N, one);
    if (!one) {
      const m = fixed ? at(VAL, size) : at(SMALL, small), e = M.half(m, d), f = brk ? at(FORCE[w], force[w]) : 0, pc = Math.round(p.value);
      const b = fixed ? { value: null, chance: table(m, pc), truth: pc / 100 } : bad(w, f, m), value = (i) => (fixed ? i / m : b.value[i]), ks = dots(fixed ? `fixed,${m},${pc}` : `${w},${f},${m}`, seed), ys = ks.map(value), T = b.truth, inside = (y) => Math.abs(y - T) <= e + 1e-12;
      const far = Math.max(e, ...ys.map((y) => Math.abs(y - T))), cap = brk && w === 'jolts' ? 4.2 : 1, lo = Math.max(-0.02 * cap, T - 1.15 * far), hi = Math.min(cap > 1 ? cap : 1.02, T + 1.15 * far), over = ys.filter((y) => y > hi), n = ys.filter(inside).length, t = fixed ? M.tight(b.chance, T, d) : 0;
      const band = (s, x0, x1) => { s.rect(x0, Math.max(lo, T - e), x1, Math.min(hi, T + e), { fill: 'blue', fillAlpha: 0.16, stroke: false }); [T - e, T + e].forEach((y) => { if (y > lo && y < hi) s.hline(y, { color: 'blue', width: 2 }); }); };
      D.setView([0, 401], [lo, hi]); band(D, 0, 401); D.hline(T, { color: 'green', width: 2.5 }); if (fixed) [T - t, T + t].forEach((y) => { if (y >= lo && y <= hi) D.hline(y, { color: 'purple', dash: true, width: 1.6 }); });
      ys.forEach((y, i) => { if (y <= hi) D.dot(i + 1, y, { r: 2.6, color: inside(y) ? 'teal' : 'red' }); }); if (over.length) D.corner(`${many(over.length, 'set')} above the chart, up to ${three(Math.max(...over))}`, 'tr', { plate: true });
      const most = Math.max(...b.chance), rare = fixed && b.chance.some((q, i) => q > most / 800 && i / m >= lo && i / m <= hi && !inside(i / m)), tightSeen = fixed && (T - t >= lo || T + t <= hi);
      legend([n > 0 && ['teal', 'inside the band', { dot: true }], (n < 400 || rare) && ['red', 'outside', { dot: true }], ['green', brk && w === 'jolts' ? 'true risk' : 'true error of h'], ['blue', 'band of the theorem', { area: true }], tightSeen && ['purple', 'narrowest band around it that keeps 1 − δ for this error', { dash: true }], brk && ['gold', 'exact chance; your setting', { dot: true }], brk && ['ink', 'the promise, 1 − δ', { dash: true }]]);
      if (fixed) {
        const c = b.chance, top = Math.max(...c); P.setView([0, 1.1 * top], [lo, hi]); band(P, 0, 1.1 * top); c.forEach((q, i) => { const y = i / m; if (q > top / 800 && y >= lo && y <= hi) P.line(0, y, q, y, { color: inside(y) ? 'teal' : 'red', width: clamp((0.75 * 320) / (m * (hi - lo)), 1, 9) }); }); P.hline(T, { color: 'green', width: 2.5 });
        const out = M.leaves(c, T, e);
        read = `Band: ${num(T, 2)} ± ${num(e, 4)}. Inside: **${n} of 400** sets. Exact chance to be inside: ${chance(1 - out, out)}; promised: at least ${num(1 - d, 2)}.\n${t < 1e-12 ? 'A rule that is always right, or always wrong, shows no spread at all.' : `For this true error a half-width of ${num(t, 4)} would already do. The theorem must cover every error and every loss in [0, 1].`}`;
      } else {
        const list = FORCE[w], c = list.map((x) => M.within(bad(w, x, m), e)), i = list.indexOf(f); R.setView([-0.4, list.length - 0.6], [0, 1.04]); R.setLabels(AXIS[w]); R.setTicks(list.map((x, a) => [a, w === 'stored' ? (a % 2 ? '' : `${x}%`) : x === 1000 ? '1k' : String(x)]), undefined);
        R.hline(1 - d, { color: 'ink', dash: true, width: 1.6 }); R.path(c.map((y, a) => [a, y]), { color: 'gold', width: 2.4 }); c.forEach((y, a) => R.dot(a, clamp(y, 0, 1), { r: a === i ? 8 : 4, color: 'gold' }));
        const mean = b.value.reduce((s, x, a) => s + x * b.chance[a], 0), same = Math.abs(mean - T) < 1e-9, kept = c[i] >= 1 - d;
        read = `Inside: **${n} of 400** sets. Exact chance ${chance(c[i], M.outside(b, e))}, promised at least ${num(1 - d, 2)}: ${kept ? 'kept here' : '**broken**'}.\nMean validation error ${num(mean)}, true ${w === 'jolts' ? 'risk' : 'error'} ${num(T)}. ${same ? (kept ? 'The mean is right.' : 'The mean is right, the spread is too wide.') : 'The mean itself is too low.'}`;
      }
    } else {
      const m = at(VAL, size), kk = Math.round((m * Math.round(rate.value)) / 100), x = kk / m, e = M.half(m, d), [lo, hi] = M.exactInterval(kk, m, d), dd = Math.round(delta.value), a = Math.max(0, x - e), b = Math.min(1, x + e), Z = belt(m, dd), f3 = (q) => (q === 0 || q === 1 ? String(q) : num(q, m >= 1000 ? 4 : 3));
      legend([['blue', 'the theorem, any loss in [0, 1]', { area: true }], ['purple', 'exact binomial (Clopper–Pearson), 0–1 loss', { area: true }], ['ink', 'the error seen; diagonal: true = seen', { dash: true }]]);
      const g = seq(0, 40).map((i) => i / 40); B.poly([...g.map((q) => [q, Math.min(1, q + e)]), ...g.toReversed().map((q) => [q, Math.max(0, q - e)])], { fill: 'blue', fillAlpha: 0.2, color: 'blue', width: 1.4 }); B.poly([...Z.map((q) => [q[0], q[2]]), ...Z.toReversed().map((q) => [q[0], q[1]])], { fill: 'purple', fillAlpha: 0.3, color: 'purple', width: 1.4 });
      B.line(0, 0, 1, 1, { color: 'ink', dash: true, width: 1 }); B.vline(x, { color: 'ink', dash: true, width: 1.2 }); B.line(x, a, x, b, { color: 'blue', width: 7, alpha: 0.75 }); B.line(x, lo, x, hi, { color: 'purple', width: 3.5 });
      const u = widths(Math.round(rate.value), dd); N.setView([15, 14000], [Math.min(...u.map((q) => q[1]), M.half(10000, d)) / 1.6, 1]); N.path(VAL.map((q) => [q, M.half(q, d)]), { color: 'blue', width: 2.6 }); N.path(u, { color: 'purple', width: 2.6 }); N.vline(m, { color: 'ink', dash: true, width: 1.2 }); N.dot(m, e, { r: 7, color: 'blue' }); N.dot(m, (hi - lo) / 2, { r: 7, color: 'purple' });
      read = `${many(kk, 'mistake')} on ${whole(m)} examples, a share of ${kk === 0 || kk === m ? x : num(x, 2)}. The theorem gives a true error in [${f3(a)}, ${f3(b)}], the exact binomial limits [${f3(lo)}, ${f3(hi)}].\nFor a half-width of 0.02 the theorem asks for ${whole(Math.ceil(Math.log(2 / d) / (2 * 0.02 ** 2)))} examples, for 0.01 for ${whole(Math.ceil(Math.log(2 / d) / (2 * 0.01 ** 2)))}.`;
    }
  });
  v.readout(() => read);
}

/* ── 11.2 ── */
const FIELD = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000], ROOM = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000], VP = [20, 100, 1000], AXM = [10, 20, 30, 50, 70, 100, 150, 200, 300, 500, 700, 1000, 1500, 2000, 3000, 5000, 7000, 10000, 15000, 20000, 30000, 50000, 70000, 100000], DEG = seq(1, 15);
export function chooseViz(v) {
  const mode = v.select('show', [{ value: 'coins', label: 'a contest of coins' }, { value: 'real', label: 'one better candidate' }, { value: 'poly', label: 'polynomials' }], 'coins');
  const r = v.slider('candidates r', 0, FIELD.length - 1, 6, pick(FIELD)), rivals = v.slider('rivals', 0, FIELD.length - 1, 6, pick(FIELD)), foe = v.slider('error of the rivals', 12, 50, 50, percent), gap = v.slider('the better one is lower by', 2, 10, 10, percent), tried = v.slider('degrees tried: 1 to', 1, 15, 15, { step: 1, int: true });
  const size = v.slider('$m_v$', 0, ROOM.length - 1, 2, pick(ROOM)), vp = v.slider('validation points', 0, 2, 1, pick(VP)), delta = v.slider('$\\delta$', 1, 50, 5, percent), clip = v.toggle('cut every loss at 1', true);
  let seed = 1; const again = v.button('Another draw', () => { seed = (seed % 9999) + 1; }); seeds(v, 'draw', () => seed, (s) => { seed = s; });
  const T = panel(v, 'Validation errors of coins; every true error is 0.5', { x: [0.85, 12000], y: [0, 1], xlog: true, height: 400, weight: 1.6, xlabel: 'number of the candidate', ylabel: 'validation error' }), Q = panel(v, 'Does some candidate leave the band?', { x: [0.85, 12000], y: [0, 1.04], xlog: true, height: 400, xlabel: 'candidates r', ylabel: 'exact chance' });
  const S = panel(v, 'Scores on the validation set', { x: [0, 1], y: [0, 1.12], height: 370, xlabel: 'validation error', ylabel: 'relative frequency' }), W = panel(v, 'Does the better candidate win?', { x: [9, 1.1e5], y: [0, 1.04], xlog: true, height: 370, xlabel: 'size of the validation set', ylabel: 'chance to be strictly lowest' });
  const F = panel(v, '20 training points and the choice', { x: [-1, 1], y: [-1.9, 1.9], height: 380, xlabel: 'x', ylabel: 'y' }), G = panel(v, 'The candidates', { x: [0.3, 15.7], y: [0, 1.05], height: 380, weight: 1.35, xlabel: 'degree of the polynomial', ylabel: 'mean loss', xticks: [1, 3, 5, 7, 9, 11, 13, 15] });
  const field = cache((m, s) => { const c = M.tournament(10000, m, 0.5, s), seen = new Set(), pts = []; let low = Infinity; const stairs = []; for (let i = 0; i < 10000; i++) { const key = `${Math.round(60 * Math.log10(i + 1))},${c[i]}`; if (!seen.has(key)) { seen.add(key); pts.push([i + 1, c[i] / m]); } if (c[i] < low) { low = c[i]; stairs.push([i + 1, low / m]); } } return { pts, stairs }; });
  const coin = cache((m) => M.binom(m, 0.5)), odds = cache((a, b, n) => { const out = []; for (const m of AXM) { const q = M.duel(a / 100, b / 100, n, m); out.push([m, q.win]); if (q.win > 0.99999) break; } return out; }), run = cache((m, s) => M.polyRun(20, m, s));
  const legend = legends(v); let read = '';
  v.render(() => {
    const k = mode.value, coins = k === 'coins', real = k === 'real', poly = k === 'poly', d = Math.round(delta.value) / 100; vis([r], coins); vis([rivals, foe, gap], real); vis([size], !poly); vis([tried, vp, clip], poly); vis([again], !real); show(T, coins); show(Q, coins); show(S, real); show(W, real); show(F, poly); show(G, poly);
    if (coins) {
      const m = at(ROOM, size), n = at(FIELD, r), X = field(m, seed), e1 = M.half(m, d), eR = M.half(m, d, n), wide = (q) => M.half(m, d, q), pts = X.pts.filter((q) => q[0] <= n), stairs = X.stairs.filter((q) => q[0] <= n), win = stairs.at(-1), ext = 1.08 * Math.max(wide(12000), ...X.pts.map((q) => Math.abs(q[1] - 0.5))), lo = Math.max(-0.02, 0.5 - ext), hi = Math.min(1.02, 0.5 + ext); T.setView([0.85, 12000], [lo, hi]);
      const g = seq(0, 60).map((i) => Math.max(1, 10 ** (-0.0705 + (i / 60) * 4.149))), a = g.map((q) => [q, Math.min(hi, 0.5 + wide(q))]), z = g.map((q) => [q, Math.max(lo, 0.5 - wide(q))]); T.poly([...a, ...z.toReversed()], { fill: 'blue', fillAlpha: 0.13, stroke: false }); T.path(a, { color: 'blue', width: 2.2 }); T.path(z, { color: 'blue', width: 2.2 });
      [0.5 - e1, 0.5 + e1].forEach((y) => { if (y > lo && y < hi) T.hline(y, { color: 'orange', dash: true, width: 2 }); }); T.hline(0.5, { color: 'green', width: 2 }); const out = (y) => Math.abs(y - 0.5) > e1 + 1e-12; let reds = 0; for (const [x, y] of pts) { if (out(y)) reds++; T.dot(x, y, { r: 2.4, color: out(y) ? 'red' : 'teal' }); }
      T.path([...stairs.flatMap((q, i) => (i ? [[q[0], stairs[i - 1][1]], q] : [q])), [n, win[1]]], { color: 'gold', width: 2.6 }); T.dot(win[0], win[1], { r: 7, color: 'gold' });
      const f = coin(m), safe = (e, q) => (1 - M.leaves(f, 0.5, e)) ** q, miss = (e, q) => 1 - safe(e, q); Q.hline(d, { color: 'ink', dash: true, width: 1.5 }); Q.path(g.map((q) => [q, miss(e1, q)]), { color: 'orange', width: 2.6 }); Q.path(g.map((q) => [q, miss(wide(q), q)]), { color: 'blue', width: 2.6 }); Q.dot(n, miss(e1, n), { r: 7, color: 'orange' }); Q.dot(n, miss(eR, n), { r: 7, color: 'blue' });
      const fresh = M.tournament(1, m, 0.5, 50000 + 100 * seed + Math.round(r.value))[0] / m; legend([reds < pts.length && ['teal', 'a coin', { dot: true }], reds > 0 && ['red', 'a coin outside the band for one', { dot: true }], ['gold', 'the lowest so far'], ['green', 'true error of all'], ['orange', 'band for one candidate', { dash: true }], ['blue', 'band for r candidates'], ['ink', 'δ', { dash: true }]]);
      read = `The best of ${many(n, 'coin')} shows **${num(win[1])}** on ${m === 20 ? '20' : whole(m)} examples; on a fresh set it shows ${num(fresh)}. Its true error is 0.5.\nHalf-width for one candidate ${num(e1)}, for ${n === 1 ? 'r = 1 the same' : `r = ${whole(n)} ${num(eR)}`}. Chance that some coin leaves it: ${chance(miss(e1, n), safe(e1, n))}${n === 1 ? '' : ` and ${chance(miss(eR, n), safe(eR, n))}`}.`;
    } else if (real) {
      const m = at(ROOM, size), n = at(FIELD, rivals), b = Math.round(foe.value), a = b - Math.round(gap.value), A = M.binom(m, a / 100), L = M.lowest(M.binom(m, b / 100), n), q = M.duel(a / 100, b / 100, n, m), O = odds(a, b, n), need = Math.floor((2 * Math.log((2 * (n + 1)) / d)) / ((b - a) / 100) ** 2) + 1;
      legend([['green', 'the better candidate'], ['red', n === 1 ? 'the one rival' : `lowest score among the ${whole(n)} rivals`], ['blue', 'from here on Theorem 11.2 promises the win', { dash: true }], ['ink', 'your set', { dash: true }]]);
      const top = (f) => Math.max(...f), sup = (f) => { const t = top(f) / 400; let i = 0, j = f.length - 1; while (f[i] < t) i++; while (f[j] < t) j--; return [i, j]; }, sa = sup(A), sl = sup(L), x0 = Math.max(0, Math.min(sa[0], sl[0]) / m - 0.02), x1 = Math.min(1, Math.max(sa[1], sl[1]) / m + 0.02); S.setView([x0 - 0.001, x1 + 0.001], [0, 1.12]);
      [[A, sa, 'green'], [L, sl, 'red']].forEach(([f, [i, j], color]) => { const t = top(f), step = Math.max(1, Math.floor((j - i) / 300)), pts = []; for (let c = i; c <= j; c += step) pts.push([c / m, f[c] / t]); const w = 0.38 / m; if (pts.length < 60) pts.forEach(([x, y]) => S.rect(Math.max(x0 - 0.001, x - w), 0, Math.min(x1 + 0.001, x + w), y, { fill: color, fillAlpha: 0.4, color, width: 1.4 })); else S.poly([[pts[0][0], 0], ...pts, [pts.at(-1)[0], 0]], { fill: color, fillAlpha: 0.35, color, width: 2 }); }); if (a / 100 >= x0) S.vline(a / 100, { color: 'green', width: 1.6, alpha: 0.7 });
      const tail = O.length < AXM.length ? [[1.1e5, 1]] : []; W.path([...O, ...tail], { color: 'green', width: 2.8 }); O.forEach((y) => W.dot(y[0], y[1], { r: 3, color: 'green' })); if (need < 1.1e5) W.vline(need, { color: 'blue', dash: true, width: 2 }); W.vline(m, { color: 'ink', dash: true, width: 1.3 }); W.dot(m, q.win, { r: 7, color: 'green' }); const good = O.find((y) => y[1] >= 1 - d), goal = num(1 - d, 2);
      read = `True errors ${num(a / 100, 2)} against ${num(b / 100, 2)}. On ${whole(m)} examples the better one is strictly lowest with chance **${chance(q.win, 1)}**; a tie for lowest: ${chance(q.tie || 1e-9)}.\n${good ? `Chance ${goal} is reached in our table at ${whole(good[0])} examples` : `Chance ${goal} is not reached up to 100,000 examples`}; for the same chance the theorem asks for ${whole(need)}.`;
    } else {
      const m = at(VP, vp), n = Math.round(tried.value), q = run(m, seed), cut = clip.value, V = cut ? q.valCut : q.val, R = cut ? q.riskCut : q.risk, degs = seq(1, n), w = M.winner(V, degs), best = M.winner(R, degs), e = M.half(m, d, n), bad = LEFT[VP.indexOf(m)][cut ? 1 : 0][n - 1][Math.round(delta.value) - 1];
      const leave = degs.filter((x) => Math.abs(V[x] - R[x]) > e);
      legend([['orange', 'training point', { dot: true }], ['ink', 'the truth, sin πx', { dash: true }], ['gold', 'the chosen degree; validation loss', { dot: true }], best !== w && ['pink', 'the degree with the least true risk'], ['blue', 'validation loss ± half-width for r', { area: true }], leave.length < n && ['green', 'true risk, inside its bar', { dot: true }], leave.length > 0 && ['red', 'true risk outside its bar', { dot: true }]]);
      const curve = (deg, color, width) => F.path(seq(0, 200).map((i) => { const x = -1 + i / 100, y = M.evalAll([...Array(deg).fill(new Float64Array(1)), q.coef[deg]], x)[deg]; return Math.abs(y) < 1.9 ? [x, y] : null; }), { color, width });
      F.path(seq(0, 100).map((i) => [-1 + i / 50, M.truthAt(-1 + i / 50)]), { color: 'ink', dash: true, width: 1.5 }); if (best !== w) curve(best, 'pink', 2); curve(w, 'gold', 3.2); q.S.x.forEach((x, i) => { if (Math.abs(q.S.y[i]) < 1.9) F.dot(x, q.S.y[i], { r: 4, color: 'orange' }); });
      const floor = 0.01, hi = cut ? 1.05 : 10 ** Math.ceil(Math.log10(1.2 * Math.max(...degs.map((x) => Math.max(V[x] + e, R[x]))))); G.setScale({ ylog: !cut, y: [cut ? 0 : floor, Math.max(hi, 1.05)] });
      degs.forEach((x) => { const y0 = Math.max(cut ? 0 : floor, V[x] - e), y1 = cut ? Math.min(1, V[x] + e) : V[x] + e; G.rect(x - 0.34, y0, x + 0.34, y1, { fill: 'blue', fillAlpha: x === w ? 0.42 : 0.2, color: 'blue', width: x === w ? 2.4 : 0.8 }); }); degs.forEach((x) => { G.line(x - 0.34, V[x], x + 0.34, V[x], { color: 'gold', width: 3 }); G.dot(x, R[x], { r: 5, color: leave.includes(x) ? 'red' : 'green' }); });
      read = `r = ${n}: degree ${w} wins with validation loss ${three(V[w])}. Its true risk is ${three(R[w])}, ${best === w ? 'the least of all' : `the least is ${three(R[best])} (degree ${best})`}. ${cut ? `Promised: at most ${num(2 * e, 2)} more than the least.` : 'Nothing is promised: this loss has no limit.'}\nIn ${bad} of 100 other runs some true risk left its bar.`;
    }
  });
  v.readout(() => read);
}

/* ── 11.2a ── */
const COARSE = [1, 5, 10, 15];
export function curveViz(v) {
  const mode = v.select('show', [{ value: 'open', label: 'open the degrees' }, { value: 'many', label: '300 samples' }, { value: 'filip', label: '82 measurements' }], 'open');
  const train = v.select('training points', ['20', '100'], '20'), valid = v.select('validation points', ['20', '100', { value: '1000', label: '1,000' }], '100');
  let opened = [], seed = 1; const open = (list) => { opened = [...new Set([...opened, ...list.filter((d) => d >= 1 && d <= 15)])]; };
  const degree = v.slider('degree', 1, 15, 3, { step: 1, int: true }), one = v.button('Open this degree', () => open([Math.round(degree.value)])), coarse = v.button('Open 1, 5, 10, 15', () => open(COARSE)), near = v.button('Open two on each side of the best', () => { if (opened.length) { const b = M.winner(data().val, opened); open([b - 2, b - 1, b + 1, b + 2]); } }), all = v.button('Open all', () => open(DEG)), cover = v.button('Cover all', () => { opened = []; }), truth = v.toggle('show the true risk', false);
  const splits = v.slider('splits made', 1, 300, 40, { step: 1, int: true }), next = v.button('Next split', () => splits.set(Math.min(300, Math.round(splits.value) + 1))), keep = v.toggle('keep both end points for training', false), fresh = v.button('New sample', () => { seed = (seed % 9999) + 1; opened = []; open(COARSE); truth.set(false); });
  v.shareState('cards', { get: () => ({ opened, seed }), validate: (d) => Array.isArray(d?.opened) && d.opened.length <= 15 && Array.from(d.opened).every(int(1, 15)) && new Set(d.opened).size === d.opened.length && int(1, 9999)(d.seed), set: (d) => { opened = [...d.opened]; seed = d.seed; } }); open(COARSE);
  const C = panel(v, 'Every degree opened costs a trial', { x: [0.4, 15.6], y: [0.01, 10], ylog: true, height: 400, weight: 1.6, xlabel: 'degree of the polynomial', ylabel: 'mean squared error', xticks: [1, 3, 5, 7, 9, 11, 13, 15] }), F = panel(v, 'The lowest so far, and its training points', { x: [-1, 1], y: [-1.9, 1.9], height: 400, xlabel: 'x', ylabel: 'y' });
  const A = panel(v, 'Thirty of the 300 validation curves', { x: [0.7, 15.3], y: [0.05, 100], ylog: true, height: 380, weight: 1.3, xlabel: 'degree', ylabel: 'mean squared error', xticks: [1, 3, 5, 7, 9, 11, 13, 15] }), H = panel(v, 'Which degree wins?', { x: [0.3, 15.7], y: [0, 300], height: 380, xlabel: 'degree', ylabel: 'samples', xticks: [1, 3, 5, 7, 9, 11, 13, 15] });
  const N = panel(v, 'Error of polynomials on the data set Filip', { x: [0.5, 16.5], y: [1, 5000], ylog: true, height: 400, weight: 1.3, xlabel: 'degree', ylabel: 'root mean square error, thousandths', xticks: [1, 4, 7, 10, 13, 16] }), K = panel(v, 'Winning degree, split after split', { x: [0.3, 16.7], y: [0, 10], height: 400, xlabel: 'degree', ylabel: 'splits', xticks: [1, 4, 7, 10, 13, 16] });
  const got = cache((m, mv, s) => M.polyRun(m, mv, s, false)), data = () => got(Number(train.value), Number(valid.value), seed);
  C.onClick((x, y) => { const d = Math.round(x); if (d >= 1 && d <= 15 && y > 0) { degree.set(d); open([d]); } });
  const legend = legends(v); let read = '';
  v.render(() => {
    const k = mode.value, op = k === 'open', lots = k === 'many', fil = k === 'filip'; vis([train, valid], !fil); vis([degree, one, coarse, near, all, cover, truth, fresh], op); vis([splits, next, keep], fil); show(C, op); show(F, op); show(A, lots); show(H, lots); show(N, fil); show(K, fil);
    if (op) {
      const q = data(), shut = DEG.filter((d) => !opened.includes(d)), T = truth.value, n = opened.length, sorted = [...opened].sort((a, b) => a - b), w = n ? M.winner(q.val, sorted) : 0, best = M.winner(q.risk, DEG), values = [...sorted.flatMap((d) => [q.val[d], q.train[d]]), ...(T ? DEG.map((d) => q.risk[d]) : []), 0.05, 1];
      const lo = 10 ** Math.floor(Math.log10(0.8 * Math.min(...values))), hi = 10 ** Math.ceil(Math.log10(1.3 * Math.max(...values))); C.setView([0.4, 15.6], [lo, hi]);
      legend([shut.length > 0 && ['muted', 'not opened', { area: true }], n > 0 && ['teal', 'training error', { dot: true }], n > 0 && ['gold', 'validation error', { dot: true }], n > 0 && ['purple', 'lowest validation error so far; its curve'], T && ['green', 'true risk, computed'], ['orange', 'training point', { dot: true }], ['ink', 'the truth, sin πx', { dash: true }]]);
      const shown = T ? 0.1 : 0.28; shut.forEach((d) => { C.rect(d - 0.42, lo, d + 0.42, hi, { fill: 'muted', fillAlpha: shown, stroke: false }); C.text('?', d, Math.sqrt(lo * hi), { size: 16, color: 'muted', align: 'center', ...mid }); }); if (n) C.rect(w - 0.46, lo, w + 0.46, hi, { color: 'purple', width: 2.4, fill: 'purple', fillAlpha: 0.08 });
      if (T) C.path(DEG.map((d) => [d, q.risk[d]]), { color: 'green', width: 3 }); [['teal', q.train], ['gold', q.val]].forEach(([color, z]) => { sorted.forEach((d, i) => { if (i && sorted[i - 1] === d - 1) C.line(d - 1, z[d - 1], d, z[d], { color, width: 2 }); }); sorted.forEach((d) => C.dot(d, z[d], { r: 5, color })); });
      F.path(seq(0, 100).map((i) => [-1 + i / 50, M.truthAt(-1 + i / 50)]), { color: 'ink', dash: true, width: 1.5 }); q.S.x.forEach((x, i) => { if (Math.abs(q.S.y[i]) < 1.9) F.dot(x, q.S.y[i], { r: 3.5, color: 'orange' }); }); if (n) { const pad = [...Array(w).fill(new Float64Array(1)), q.coef[w]]; F.path(seq(0, 200).map((i) => { const x = -1 + i / 100, y = M.evalAll(pad, x)[w]; return Math.abs(y) < 1.9 ? [x, y] : null; }), { color: 'purple', width: 3 }); }
      read = n ? `${many(n, 'degree')} opened, so r = ${n}. Lowest validation error: **degree ${w}**, ${three(q.val[w])}; its training error is ${three(q.train[w])}.\n${T ? `True risk there: ${three(q.risk[w])}. ${best === w ? 'No other degree up to 15 is lower.' : `The least of all 15 is ${three(q.risk[best]) === three(q.risk[w]) ? 'hardly lower' : three(q.risk[best])}, at degree ${best}.`}` : n < 15 ? 'What the covered degrees hold, nobody knows yet.' : 'All 15 are open. The true risk is still unknown to the learner.'}` : 'All degrees are covered. Open one, or start with a coarse grid.';
    } else if (lots) {
      const m = Number(train.value), mv = Number(valid.value), Z = MANY[`${m},${mv}`], hi = m === 20 ? 1000 : 10, gone = Z.some.filter((c) => c.some((y) => y > hi)).length; A.setView([0.7, 15.3], [0.05, hi]); legend([['gold', 'validation curves; degree chosen by validation'], ['green', 'median true risk of the 300; truly best degree']]);
      A.clip(() => { Z.some.forEach((c) => A.path(c.map((y, i) => [i + 1, y]), { color: 'gold', width: 1.2, alpha: 0.5 })); A.path(Z.middle.map((y, i) => [i + 1, y]), { color: 'green', width: 3.6 }); }); if (gone) A.corner(`${gone} of 30 pass the top`, 'tl', { plate: true });
      H.setView([0.3, 15.7], [0, 1.1 * Math.max(...Z.win, ...Z.best)]); DEG.forEach((d, i) => { if (Z.win[i]) H.rect(d - 0.4, 0, d, Z.win[i], { fill: 'gold', fillAlpha: 0.8, stroke: false }); if (Z.best[i]) H.rect(d, 0, d + 0.4, Z.best[i], { fill: 'green', fillAlpha: 0.7, stroke: false }); });
      read = `Down once and up once: ${Z.valley ? `only **${Z.valley} of 300**` : '**none of 300**'} validation curves, and ${Z.smooth} of 300 true curves (every small wiggle counts).\nStill, the choice is good: median true risk of the chosen degree ${num(Z.chosen, 4)}, of the best degree ${num(Z.least, 4)}.`;
    } else {
      const n = Math.round(splits.value), D = keep.value ? FILIP.inner : FILIP.split, ends = (i) => !keep.value && FILIP.ends[i] === '1', c = D[n - 1], hot = ends(n - 1), w = M.argmin(c) + 1, wins = seq(1, 16).map(() => [0, 0]); for (let i = 0; i < n; i++) wins[M.argmin(D[i])][ends(i) ? 1 : 0]++;
      const total = wins.map((a) => a[0] + a[1]), rank = seq(1, 16).filter((d) => total[d - 1]).sort((a, b) => total[b - 1] - total[a - 1] || a - b), cool = total.some((_, i) => wins[i][0]), burnt = total.some((_, i) => wins[i][1]);
      legend([['teal', 'fitted on all 82, error on the same 82'], ['purple', 'each point left out once'], (cool || !hot) && ['gold', 'split with both end points in the training part'], (burnt || hot) && ['red', 'split with an end point held out'], ['ink', 'winner of this split', { dash: true }]]);
      const line = (z, color, width) => { N.path(z.map((y, i) => [i + 1, y]), { color, width }); z.forEach((y, i) => N.dot(i + 1, y, { r: width, color })); }; N.vline(w, { color: 'ink', dash: true, width: 1.4 }); line(FILIP.train, 'teal', 2.2); line(FILIP.loo, 'purple', 2.2); line(c, hot ? 'red' : 'gold', 3.2);
      K.setView([0.3, 16.7], [0, Math.max(5, 1.1 * Math.max(...total))]); wins.forEach(([a, b], i) => { if (a) K.rect(i + 0.6, 0, i + 1.4, a, { fill: 'gold', fillAlpha: 0.8, stroke: false }); if (b) K.rect(i + 0.6, a, i + 1.4, a + b, { fill: 'red', fillAlpha: 0.7, stroke: false }); }); K.vline(w, { color: 'ink', dash: true, width: 1.4 });
      const worst = Math.max(...c); read = `Split ${n}: 62 points train, 20 judge. **Degree ${w}** wins with ${num(c[w - 1] / 1000, 5)}; the worst degree, ${c.indexOf(worst) + 1}, errs by ${three(worst / 1000)}.${hot ? ' An end point was held out.' : ''}\nWins so far: ${rank.slice(0, 3).map((d) => `degree ${d}: ${total[d - 1]}`).join(', ')}${rank.length > 3 ? `, others ${n - rank.slice(0, 3).reduce((s, d) => s + total[d - 1], 0)}` : ''}.`;
    }
  });
  v.readout(() => read);
}
