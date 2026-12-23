// Visualizations for ML 8.1, 8.1a, 8.1b and 8.2. Models: ch08a.model.shared.js; Zoo data: ch08.data.shared.js.
import * as M from './ch08a.model.shared.js';
import { RECT, NONE, inShape, ermRect } from './ch02.shared.js';
import { ANIMALS, ATTR } from './ch08.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 330, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean)); // v.legend itself skips a redraw when the content is the same
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const whole = (x) => (x >= 1e4 ? String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ',') : String(Math.round(x)));
const many = (n, one, more = one + 's') => `${whole(n)} ${n === 1 ? one : more}`;
const SUP = (k) => String(k).replace(/./g, (c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
/** A count given by its log₁₀: exact below a million, else a rounded power of ten. */
const big = (lg, exact = 6) => { if (lg < exact) return whole(10 ** lg); let k = Math.floor(lg), a = (10 ** (lg - k)).toFixed(1); if (a === '10.0') { a = '1.0'; k++; } return `${a}·10${SUP(k)}`; };
/** Three digits; a chance below 1 never prints as 1. */
const small = (x) => { if (x === 0) return '0'; if (x >= 0.9995) return 'more than 0.999'; if (x >= 0.001) return String(Number(x.toPrecision(3))); let k = Math.floor(Math.log10(x)), a = (x / 10 ** k).toFixed(1); if (a === '10.0') { a = '1.0'; k++; } return `${a}·10${SUP(k)}`; };
const times = (lg) => (lg < 3 ? `×${Number((10 ** lg).toPrecision(2))}` : `×${big(lg, 0)}`);
const seedState = (v, key, get, set) => v.shareState(key, { get, set, validate: (x) => Number.isInteger(x) && x >= 0 && x < 10000 });
const box = (s, x0, y0, x1, y1, color, alpha = 0.7, o = {}) => s.rect(x0, y0, x1, y1, { fill: color, fillAlpha: alpha, stroke: false, ...o });

/* ── 8.1 ── */
const SIZES = [1, 2, 3, 4, 5, 6, 8, 12, 20, 32, 60], FINE = [2, 5, 10, 20, 50, 100, 300, 1000], CAP = { pass: 5, search: 5.8 }, TOP = 32, WIDTHS = [6, 8, 10, 12, 16, 20, 24, 32, 40];
const SEQS = [['n', 'n rules', 'blue'], ['n2', 'n² rules', 'teal'], ['two', '2ⁿ rules', 'purple'], ['three', '3ⁿ + 1 rules', 'red']];
export function costViz(v) {
  const mode = v.select('show', [{ value: 'grow', label: 'count and compare' }, { value: 'seq', label: 'how many rules?' }, { value: 'later', label: 'work put off' }], 'grow');
  const problem = v.select('rules to learn', [{ value: 'conj', label: 'conjunctions' }, { value: 'box', label: 'boxes' }], 'conj'), what = v.select('what grows', [{ value: 'n', label: 'dimension n' }, { value: 'e', label: 'accuracy 1/ε' }], 'n');
  const seq = v.select('the class has', SEQS.map(([value, label]) => ({ value, label })), 'two');
  const n = v.slider('dimension n', 1, 60, 10, { int: true }), inv = v.slider('accuracy 1/ε', 2, 1000, 10, { int: true, log: true, fmt: whole }), k = v.slider('budget exponent k', 1, 12, 4, { int: true });
  const tens = Array.from({ length: 9 }, (_, i) => [10 ** (4 * i), `10${SUP(4 * i)}`]), y = [1, 10 ** TOP];
  const L = panel(v, 'Both axes in powers', { x: [0.8, 70], y, xlog: true, ylog: true, yticks: tens, xlabel: 'dimension n', ylabel: 'operations' }), R = panel(v, 'Only the count in powers', { x: [-2, 63], y, ylog: true, yticks: tens, xlabel: 'dimension n', ylabel: 'operations' });
  const E = panel(v, 'Examples to draw', { x: [-2, 63], y: [0, 15000], xlabel: 'n', ylabel: 'examples' }), C = panel(v, 'Operations: every rule on every example', { x: [-2, 63], y, ylog: true, yticks: tens, xlabel: 'n', ylabel: 'operations' });
  const P = ['Training', 'Labelling one new point'].map((title) => panel(v, title, { x: [0, 10], y: [0, 4], yticks: [], xlabel: 'operations' }));
  const legend = legends(v), up = (lg) => 10 ** Math.min(lg, 60), arrow = (s, x) => { const X = s.X(x), Y = s.Y(y[1]) + 4, g = s.ctx; g.fillStyle = v.color('gold'); g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 7, Y + 12); g.lineTo(X + 7, Y + 12); g.closePath(); g.fill(); }; let read = '';
  const runs = memo((pr, on, N, eps) => { const out = []; for (const how of ['pass', 'search']) for (const x of on === 'n' ? SIZES : FINE) { const a = on === 'n' ? x : N, e = on === 'n' ? eps : 1 / x; if (M.trainCost(pr, how, a, e) > CAP[how]) continue; const r = M.countRun(pr, how, a, e); if (r) out.push([x, r.ops, how, r.mistakes]); } return out; });
  v.render(() => {
    const m = mode.value, eps = 1 / inv.value, N = n.value; vis([problem, what], m === 'grow'); vis([seq], m === 'seq'); vis([k], m !== 'seq'); [L, R].forEach((s) => show(s, m === 'grow')); [E, C].forEach((s) => show(s, m === 'seq')); P.forEach((s) => show(s, m === 'later'));
    if (m === 'grow') {
      const byN = what.value === 'n', p = problem.value, hi = byN ? 60 : 1000, lo = byN ? 1 : 2, now = byN ? N : inv.value, at = (how, x) => (byN ? M.trainCost(p, how, x, eps) : M.trainCost(p, how, N, 1 / x)), base = byN ? 'n' : '(1/ε)';
      L.setScale({ xlog: true, x: [lo * 0.8, hi * 1.17] }); R.setView([-hi / 30, hi * 1.05], y); [L, R].forEach((s) => s.setLabels(byN ? 'dimension n' : 'accuracy 1/ε')); L.setTicks(byN ? [1, 2, 5, 10, 20, 60] : [2, 10, 100, 1000]);
      const xs = byN ? Array.from({ length: 60 }, (_, i) => i + 1) : Array.from({ length: 91 }, (_, i) => 2 * 500 ** (i / 90)), done = runs([p, what.value, byN ? inv.value : N].join(), p, what.value, N, eps), a = at('pass', now), b = at('search', now), above = b > TOP;
      for (const s of [L, R]) {
        s.path(xs.map((x) => [x, 1000 * x ** k.value]), { color: 'orange', width: 2, dash: true }); s.path(xs.map((x) => [x, up(at('search', x))]), { color: 'red', width: 2.5 }); s.path(xs.map((x) => [x, up(at('pass', x))]), { color: 'blue', width: 2.5 });
        for (const [x, ops, how] of done) s.dot(x, ops, { color: how === 'pass' ? 'blue' : 'red', r: 4, hollow: true });
        s.dot(now, up(a), { color: 'gold', r: 6 }); if (!above) s.dot(now, up(b), { color: 'gold', r: 6 }); else arrow(s, now);
      }
      legend([['blue', 'one pass over the examples'], ['red', (p === 'conj' ? 'try all 3ⁿ + 1 conjunctions' : 'try all boxes with sides at examples') + (at('search', lo) > TOP ? ': above the whole chart' : '')], ['orange', `a budget 1000·${base}${SUP(k.value)}`, { dash: true }], done.length && ['ink', `rings${new Set(done.map((q) => q[2])).size > 1 ? ' in both colours' : ''}: counted in a real run`, { dot: true }], ['gold', above ? 'your size; the arrow: the search lies above the chart' : 'your size', { dot: true }]]);
      const two = (how) => (byN ? M.trainCost(p, how, 2 * N, eps) : M.trainCost(p, how, N, eps / 2)) - at(how, now), out = byN ? M.leaves(p, eps, k.value) : 0, slope = p === 'conj' ? 1 : 2 * N + 1;
      read = `${many(M.examples(p, N, eps), 'example')}. One pass: at most **${big(a)}** operations. Search: at most **${big(b)}**.\nDoubling ${byN ? 'n' : '1/ε'} multiplies them by ${times(two('pass')).slice(1)} and ${times(two('search')).slice(1)}. ${byN ? `The search is above this budget from n = ${out} on.` : `For n = ${N} the search grows like a power of 1/ε, with exponent about ${slope}.`}`;
    } else if (m === 'seq') {
      const s = SEQS.find((q) => q[0] === seq.value), mine = M.seqCost(s[0], N, eps), dbl = M.seqCost(s[0], 2 * N, eps), xs = Array.from({ length: 60 }, (_, i) => i + 1), most = M.seqCost('three', 60, eps).m * 1.06;
      const unit = most > 2e6 ? 1e6 : most > 1e4 ? 1e3 : 1; E.setView([-2, 63], [-0.03 * most / unit, most / unit]); E.setLabels('n', unit === 1e6 ? 'examples, in millions' : unit === 1e3 ? 'examples, in thousands' : 'examples');
      for (const [id, , col] of SEQS) { const w = id === s[0] ? 3.5 : 1.8, o = { color: col, width: w, alpha: id === s[0] ? 1 : 0.6 }; E.path(xs.map((x) => [x, M.seqCost(id, x, eps).m / unit]), o); C.path(xs.map((x) => [x, 10 ** M.seqCost(id, x, eps).cost]), o); }
      E.dot(N, mine.m / unit, { color: 'gold', r: 6 }); const above = mine.cost > TOP; if (above) arrow(C, N); else C.dot(N, 10 ** mine.cost, { color: 'gold', r: 6 });
      legend([...SEQS.map(([, label, col]) => [col, label]), ['gold', above ? 'your n; the arrow: above the chart' : 'your n', { dot: true }]]);
      read = `n = ${N}, ${s[1]}: **${many(mine.m, 'example')}** ${mine.m === 1 ? 'is' : 'are'} enough, and the search takes **${big(mine.cost)}** operations.\nFrom n = ${N} to ${2 * N} the examples grow by ×${(dbl.m / mine.m).toFixed(2)}, the operations by ${times(dbl.cost - mine.cost)}.`;
    } else {
      const rows = M.twoPhases(N, eps), lim = 3 + k.value * Math.log10(N), names = ['one pass', 'search', 'store now, search later', 'store now, one pass later'], most = Math.max(lim, ...rows.flatMap(([, a, b]) => [a, b])), top = WIDTHS.find((q) => q >= 1.06 * most + 0.3), step = top > 24 ? 8 : top > 12 ? 4 : 2;
      P.forEach((s, which) => {
        s.setView([0, top], [0, 4]); s.setTicks(Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => [i * step, `10${SUP(i * step)}`]));
        rows.forEach((row, i) => { const q = row[1 + which], y0 = 3.1 - i, y1 = 3.48 - i; s.text(`${names[i]}: ${big(q)}`, 0.012 * top, 3.74 - i, { size: 13, weight: 600, baseline: 'middle', color: 'ink' }); box(s, 0, y0, Math.min(q, lim), y1, which ? 'purple' : 'teal', 0.75); if (q > lim) box(s, lim, y0, q, y1, 'orange', 0.55); s.line(lim, y0 - 0.06, lim, y1, { color: 'orange', width: 3 }); });
      });
      legend([['teal', 'training', { area: true }], ['purple', 'one new label', { area: true }], ['orange', `budget 1000·n${SUP(k.value)}${rows.some(([, a, b]) => Math.max(a, b) > lim) ? '; the part of a bar beyond it' : ''}`]]);
      const [, all, put] = rows, fits = rows.filter(([, t, p]) => Math.max(t, p) <= lim).length;
      read = `Put off, the search trains with only **${big(put[1])}** operations; then a single label costs **${big(put[2])}**. The definition counts the larger number.\nAt n = ${N} this budget covers ${fits === 4 ? 'all four learners' : fits === 0 ? 'none of the four learners' : `${fits} of the four learners`}; the search needs ${all[1] <= lim ? 'no more than that' : times(all[1] - lim) === '×1' ? 'slightly more than that' : `${times(all[1] - lim).slice(1)} times as much`}.`;
    }
  });
  v.readout(() => read);
}

/* ── 8.1a ── */
const MOST = 120, FEW = 40;
export function boxViz(v) {
  const mode = v.select('show', [{ value: 'read', label: 'one pass' }, { value: 'flip', label: 'break the promise' }, { value: 'dims', label: 'more dimensions' }], 'read');
  let seed = 4; const upto = v.slider('examples read, m', 1, MOST, 30, { int: true }), n = v.slider('dimension n', 1, 12, 6, { int: true }), size = v.slider('examples m', 4, 200, 60, { int: true });
  const pick = v.slider('example', 1, FEW, 11, { int: true }), flip = v.button('flip its label', () => toggle(pick.value - 1)), farthest = () => { const S = sample(), d = (i) => Math.max(h0().x0 - S.X[i], S.X[i] - h0().x1, h0().y0 - S.Y[i], S.Y[i] - h0().y1); let b = -1; for (let i = 0; i < FEW; i++) if (!S.L[i] && (b < 0 || d(i) > d(b))) b = i; if (b >= 0) { toggle(b); pick.set(b + 1); } }, far = v.button('flip the farthest outside point', farthest), none = v.button('no positive example', () => { flips = new Set(); const S = sample(); for (let i = 0; i < FEW; i++) if (S.L[i]) flips.add(i); }), clear = v.button('undo all flips', () => { flips = new Set(); });
  const again = v.button('another sample', () => { seed = (seed % 9999) + 1; flips = new Set(); farthest(); }); let flips = new Set([10]); // sample 4 opens with its farthest outside point flipped
  const toggle = (i) => { if (flips.has(i)) flips.delete(i); else flips.add(i); };
  seedState(v, 'sample', () => seed, (x) => { seed = x; });
  v.shareState('flipped labels', { get: () => [...flips], validate: (d) => Array.isArray(d) && d.length <= FEW && d.every((i) => Number.isInteger(i) && i >= 0 && i < FEW), set: (d) => { flips = new Set(d); } });
  const S1 = v.stage({ title: 'Examples in the plane', x: [-0.03, 1.03], y: [-0.03, 1.03], equal: true, axes: 'box', gutter: true, height: 380, minWidth: 285, xlabel: 'first coordinate', ylabel: 'second coordinate', xticks: [0, 0.5, 1], yticks: [0, 0.5, 1] });
  const c1 = S1.handle(0.25, 0.3, { color: 'ink', constrain: { x: [0.02, 0.98], y: [0.02, 0.98] } }), c2 = S1.handle(0.75, 0.8, { color: 'ink', constrain: { x: [0.02, 0.98], y: [0.02, 0.98] } });
  const T = panel(v, 'The four sides while reading', { x: [0, MOST + 1], y: [-0.03, 1.03], height: 380, yticks: [0, 0.5, 1], xlabel: 'examples read', ylabel: 'position of the side' });
  const B = panel(v, 'Mistakes on these 40 examples', { x: [0, FEW], y: [0.4, 3.6], height: 380, yticks: [], xlabel: 'mistakes' });
  const D = panel(v, 'Every column is one coordinate', { x: [0.4, 6.6], y: [-0.03, 1.03], height: 340, yticks: [0, 0.5, 1], xlabel: 'coordinate', ylabel: 'value', weight: 1.5 }), O = panel(v, 'Operations', { x: [0, 12.8], y: [0, 2000], height: 340, xticks: [0, 4, 8, 12], xlabel: 'dimension n' });
  const legend = legends(v), points = memo((sd) => { const r = M.rand(sd * 31 + 5); return Array.from({ length: MOST }, () => [r(), r()]); }), pts = () => points(seed, seed), h0 = () => RECT(c1.x, c1.y, c2.x, c2.y);
  function sample(m = FEW) { const p = pts(), h = h0(), X = [], Y = [], L = []; for (let i = 0; i < m; i++) { X.push(p[i][0]); Y.push(p[i][1]); const l = inShape(h, p[i][0], p[i][1]) ? 1 : 0; L.push(m === FEW && mode.value === 'flip' && flips.has(i) ? 1 - l : l); } return { X, Y, L, m }; }
  const cube = memo((N, m, sd) => M.boxWorld(N, m, sd)); let read = '';
  S1.onClick((x, y) => { if (mode.value !== 'flip') return; const S = sample(); let b = 0; for (let i = 1; i < FEW; i++) if (Math.hypot(S.X[i] - x, S.Y[i] - y) < Math.hypot(S.X[b] - x, S.Y[b] - y)) b = i; if (Math.hypot(S.X[b] - x, S.Y[b] - y) < 0.07) { toggle(b); pick.set(b + 1); } });
  const mark = (S, i, m) => { const [x, y, l] = [S.X[i], S.Y[i], S.L[i]]; if (l) S1.dot(x, y, { color: 'blue', r: 4.5, alpha: m }); else { const X = S1.X(x), Y = S1.Y(y), g = S1.ctx; g.strokeStyle = v.color('orange', m); g.lineWidth = 2; g.beginPath(); g.moveTo(X - 4, Y - 4); g.lineTo(X + 4, Y + 4); g.moveTo(X - 4, Y + 4); g.lineTo(X + 4, Y - 4); g.stroke(); } };
  v.render(() => {
    const m = mode.value; vis([upto], m === 'read'); vis([pick, flip, far, none, clear], m === 'flip'); vis([n, size], m === 'dims'); show(S1, m !== 'dims'); show(T, m === 'read'); show(B, m === 'flip'); [D, O].forEach((s) => show(s, m === 'dims'));
    const h = h0(), frame = () => S1.rect(h.x0, h.y0, h.x1, h.y1, { color: 'ink', width: 1.8, dash: true, fill: false });
    if (m === 'read') {
      const all = sample(MOST), N = upto.value, side = [[], [], [], []], b = [Infinity, -Infinity, Infinity, -Infinity]; let pos = 0, at = null;
      for (let i = 0; i < MOST; i++) { if (all.L[i]) { b[0] = Math.min(b[0], all.X[i]); b[1] = Math.max(b[1], all.X[i]); b[2] = Math.min(b[2], all.Y[i]); b[3] = Math.max(b[3], all.Y[i]); if (i < N) pos++; } if (i === N - 1) at = b.slice(); b.forEach((q, j) => side[j].push(Number.isFinite(q) ? [i + 1, q] : null)); }
      if (pos) { box(S1, at[0], at[2], at[1], at[3], 'blue', 0.16); S1.rect(at[0], at[2], at[1], at[3], { color: 'blue', width: 2.5, fill: false }); } frame(); for (let i = 0; i < N; i++) mark(all, i, 1); S1.dot(all.X[N - 1], all.Y[N - 1], { color: 'gold', r: 9, hollow: false, alpha: 0.35 }); mark(all, N - 1, 1);
      [h.x0, h.x1].forEach((q) => T.hline(q, { color: 'purple', dash: true, width: 1.3 })); [h.y0, h.y1].forEach((q) => T.hline(q, { color: 'teal', dash: true, width: 1.3 }));
      side.forEach((s, j) => { const col = j < 2 ? 'purple' : 'teal', step = []; s.forEach((q, i) => { if (!q) return; if (step.length) step.push([q[0], step.at(-1)[1]]); step.push(q); }); if (step.length) { T.path(step, { color: col, width: 1.5, alpha: 0.4 }); T.path(step.filter((q) => q[0] <= N), { color: col, width: 3 }); } }); T.vline(N, { color: 'gold', width: 2.5 });
      legend([pos > 0 && ['blue', 'positive examples and the box around them'], !pos && ['blue', 'positive examples: none yet', { dot: true }], N - pos > 0 && ['orange', 'negative examples (crosses)'], ['ink', 'hidden box, which made the labels (drag its corners)', { dash: true }], ['purple', 'left and right side; dashed: the hidden ones'], ['teal', 'lower and upper side; dashed: the hidden ones'], ['gold', 'the last example read']]);
      read = `${many(N, 'example')} read, ${pos === N ? (N === 1 ? 'a positive one' : 'all of them positive') : pos ? `${pos} of them positive` : 'none positive'}: ${N} + 4·${pos} = **${many(N + 4 * pos, 'operation')}**; more than 5·${N} = ${5 * N} is not possible.\n${pos ? 'The box makes **no training mistake**, and it lies inside the hidden box.' : 'No positive example yet: smallest and largest do not exist, so the rule names no box.'}`;
    } else if (m === 'flip') {
      const S = sample(), pos = S.L.reduce((a, b) => a + b, 0), best = pos ? ermRect(S) : NONE, wrong = (r) => S.L.reduce((e, l, i) => e + ((inShape(r, S.X[i], S.Y[i]) ? 1 : 0) !== l ? 1 : 0), 0); let t = NONE; if (pos) { const X = S.X.filter((_, i) => S.L[i]), Y = S.Y.filter((_, i) => S.L[i]); t = RECT(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)); }
      const e = pos ? wrong(t) : null, f = wrong(best), g = flips.size;
      if (pos) { box(S1, t.x0, t.y0, t.x1, t.y1, 'blue', 0.14); S1.rect(t.x0, t.y0, t.x1, t.y1, { color: 'blue', width: 2.5, fill: false }); S1.rect(best.x0, best.y0, best.x1, best.y1, { color: 'green', width: 2.5, fill: false }); } frame(); for (let i = 0; i < FEW; i++) mark(S, i, 1); for (const i of flips) S1.dot(S.X[i], S.Y[i], { color: 'red', r: 9, hollow: false, alpha: 0.28 }); S1.rect(S.X[pick.value - 1] - 0.028, S.Y[pick.value - 1] - 0.028, S.X[pick.value - 1] + 0.028, S.Y[pick.value - 1] + 0.028, { color: 'gold', width: 2.5, fill: false });
      const top = Math.max(6, e ?? 0, f, g) * 1.12; B.setView([0, top], [0.4, 3.6]); [['the one-pass box', e, 'blue'], ['the best box', f, 'green'], ['the hidden box', g, 'ink']].forEach(([name, q, col], i) => { const y = 3 - i; if (q) box(B, 0, y - 0.18, q, y + 0.18, col, 0.7); B.text(q === null ? `${name}: there is none` : `${name}: ${q}`, 0.02 * top, y + 0.33, { size: 13, baseline: 'middle', color: 'ink', weight: 600 }); });
      legend([pos > 0 && ['blue', 'positive examples; the one-pass box around them'], pos < FEW && ['orange', 'negative examples (crosses)'], pos > 0 && ['green', 'a box with the fewest mistakes, found by search'], ['ink', 'hidden box', { dash: true }], g > 0 && ['red', 'flipped labels', { dot: true }], ['gold', 'the example you chose']]);
      read = !pos ? '**No positive example.** The rule asks for the smallest and largest of nothing. Still, a box without mistakes exists: any box that holds none of the 40 points.' : `${g ? many(g, 'flipped label') : 'No flipped label'}. The one-pass box makes **${many(e, 'mistake')}**, the best box ${f}.\n${e === f ? (e ? 'This time one pass is as good as the search.' : 'Some box fits every label, so one pass finds one.') : 'No box fits every label, and one pass is **no longer the best**: it must hold every positive point.'}`;
    } else {
      const N = n.value, mm = size.value, w = cube(`${N},${mm},${seed}`, N, mm, seed); D.setView([0.4, N + 0.6], [-0.03, 1.03]); D.setTicks(Array.from({ length: N }, (_, i) => i + 1).filter((i) => N < 8 || i % 2 === 0));
      for (let j = 0; j < N; j++) { box(D, j + 0.68, w.lo[j], j + 1.32, w.hi[j], 'blue', 0.2); D.rect(j + 0.68, w.lo[j], j + 1.32, w.hi[j], { color: 'blue', width: 2, fill: false }); for (const q of [w.a[j], w.b[j]]) D.line(j + 0.6, q, j + 1.4, q, { color: 'ink', width: 1.6, dash: [4, 3] }); w.pos.forEach((x, i) => D.dot(j + 1 + 0.22 * Math.sin(i * 2.4), x[j], { color: 'blue', r: N > 7 ? 1 : 1.8, alpha: N > 7 ? 0.6 : 1 })); }
      w.neg.forEach((x, i) => { const j = w.out[i]; if (j >= 0) D.dot(j + 1 + 0.22 * Math.sin(i * 1.7), x[j], { color: 'orange', r: 3 }); });
      const P = w.pos.length, f = (q) => mm + 2 * q * P, bound = (q) => mm * (1 + 2 * q); O.setView([0, 12.8], [0, bound(12) * 1.05]); O.path([[1, bound(1)], [12, bound(12)]], { color: 'muted', dash: true, width: 2 }); O.path([[1, f(1)], [12, f(12)]], { color: 'blue', width: 2.5 }); O.dot(N, w.ops, { color: 'gold', r: 6 });
      legend([['blue', 'positive examples, the box, and its count'], ['ink', 'sides of the hidden box', { dash: true }], ['orange', 'each negative, at the first coordinate where it falls out', { dot: true }], ['muted', 'if every example were positive', { dash: true }], ['gold', 'counted while running', { dot: true }]]);
      read = `${mm} examples, ${P} positive, n = ${N}: ${mm} + 2·${N}·${P} = **${whole(w.ops)} operations**, at most ${whole(bound(N))}. Training mistakes: ${w.mistakes}.\nOne more coordinate always costs ${2 * P} more.`;
    }
  });
  v.readout(() => read);
}

/* ── 8.1b ── */
const TYPES = [[1, 'mammals'], [2, 'birds'], [4, 'fish'], [3, 'reptiles'], [5, 'amphibians'], [6, 'insects'], [7, 'others']], ONE = { 1: 'mammal', 2: 'bird', 4: 'fish', 3: 'reptile', 6: 'insect' };
const X = ANIMALS.map((a) => a.x), GROUPED = TYPES.flatMap(([t]) => ANIMALS.map((a, i) => (a.type === t ? i : -1)).filter((i) => i >= 0)), LINE = M.shuffled(101, 0), V = 5;
const bits = (p) => Array.from({ length: V }, (_, j) => (p >> (V - 1 - j)) & 1), GRAY3 = [0, 1, 3, 2, 6, 7, 5, 4], GRAY2 = [0, 1, 3, 2], CELL = GRAY3.flatMap((r) => GRAY2.map((c) => (r << 2) | c)), sub = (j) => '₁₂₃₄₅'[j];
const formula = (h) => (h === null ? '“never”' : h.length === 0 ? '“always”' : h.map((l) => `${l & 1 ? '¬' : ''}x${sub(l >> 1)}`).join(' ∧ '));
export function literalViz(v) {
  const mode = v.select('show', [{ value: 'zoo', label: 'real animals' }, { value: 'own', label: 'your own examples' }, { value: 'flip', label: 'one wrong label' }], 'zoo');
  const kind = v.select('positive means', [[1, 'mammal'], [2, 'bird'], [4, 'fish'], [3, 'reptile'], [6, 'insect']].map(([a, label]) => ({ value: String(a), label })), '1'), kind2 = v.select('positive means ', [[1, 'mammal'], [2, 'bird'], [4, 'fish']].map(([a, label]) => ({ value: String(a), label })), '1');
  const upto = v.slider('examples read', 0, 101, 1, { int: true }); let seed = 0; const y = memo((t) => ANIMALS.map((a) => (a.type === t ? 1 : 0))), yOf = () => y(kind.value, Number(kind.value)), order = memo((s) => M.shuffled(101, s)), main = memo((t, s) => M.eliminate(X, yOf(), order(s, s)));
  const run = () => main(`${kind.value}|${seed}`, 0, seed), next = v.button('to the next deletion', () => { const g = run().gone.filter((q) => q >= upto.value); upto.set(g.length ? Math.min(...g) + 1 : 101); }), mix = v.button('another order', () => { seed = (seed % 9999) + 1; }), abc = v.button('order of the file', () => { seed = 0; });
  seedState(v, 'order', () => seed, (x) => { seed = x; });
  const START = [[0b11010, 1], [0b10011, 1], [0b01010, 0], [0b10100, 0]]; let own = new Map(START); const spot = v.slider('point', 0, 31, 22, { int: true, fmt: (p) => bits(p).join('') });
  const as1 = v.button('label it 1', () => own.set(spot.value, 1)), as0 = v.button('label it 0', () => own.set(spot.value, 0)), forget = v.button('forget it', () => own.delete(spot.value)), wipe = v.button('empty', () => { own = new Map(); }), hard = v.button('one that no conjunction fits', () => { own = new Map([[0b10000, 1], [0b01000, 1], [0b00000, 0], [0b11000, 0]]); });
  v.shareState('examples', { get: () => [...own], validate: (d) => Array.isArray(d) && d.length <= 32 && d.every((q) => Array.isArray(q) && Number.isInteger(q[0]) && q[0] >= 0 && q[0] < 32 && (q[1] === 0 || q[1] === 1)), set: (d) => { own = new Map(d); } });
  const wrong = v.slider('animal with the wrong label', 0, 100, 41, { int: true, fmt: (i) => ANIMALS[GROUPED[i]].name }), worst = v.button('the worst one', () => { const e = damage(kind2.value); wrong.set(e.indexOf(Math.max(...e))); });
  const damages = {}, damage = (t) => (damages[t] ??= GROUPED.map((i) => { const z = ANIMALS.map((a) => (a.type === Number(t) ? 1 : 0)); z[i] ^= 1; return M.mistakes(M.eliminate(X, z, LINE).h, X, z); }));
  const B = v.stage({ title: 'The 30 literals', x: [0, 1], y: [0, 1], axes: false, height: 372, minWidth: 285 }), A = v.stage({ title: 'What the conjunction says of the 101 animals', x: [0, 1], y: [0, 1], axes: false, height: 372, minWidth: 285 }), S = panel(v, 'Literals left', { x: [-3, 104], y: [0, 31], height: 372, xlabel: 'examples read', yticks: [0, 5, 10, 15, 20, 25, 30] });
  const K = v.stage({ title: 'All 32 points x₁x₂x₃x₄x₅', x: [0, 1], y: [0, 1], axes: false, height: 372, minWidth: 285, weight: 1.4 }), Q = v.stage({ title: 'The 10 literals', x: [0, 1], y: [0, 1], axes: false, height: 372, minWidth: 285 });
  const F = panel(v, 'Mistakes after one wrong label, for each animal', { x: [0, 101], y: [0, 48], height: 372, minWidth: 285, weight: 1.8, xticks: [], xlabel: 'the animal with the wrong label', ylabel: 'mistakes on the 101 labels' });
  K.onClick((x, yy) => { const c = Math.floor(x * 4), r = Math.floor((1 - yy) * 8); if (c < 0 || c > 3 || r < 0 || r > 7) return; const p = CELL[4 * r + c], l = own.get(p); if (l === undefined) own.set(p, 1); else if (l) own.set(p, 0); else own.delete(p); spot.set(p); });
  const legend = legends(v), others = memo((t) => { const yy = yOf(); return Array.from({ length: 12 }, (_, i) => M.eliminate(X, yy, M.shuffled(101, 900 + i)).left); }); let read = '';
  /** A board of literals: names in the first column, x_j and not-x_j in the next two. why(l) = [struck?, text, fresh?]. */
  function board(s, names, why, heads) {
    const n = names.length, W = s.width, top = 22, rh = (s.height - top - 4) / n, x0 = Math.min(86, W * 0.3), cw = (W - x0 - 4) / 2, g = s.ctx; heads.forEach((t, i) => s.textPx(t, x0 + (i + 0.5) * cw, 11, { size: 12.5, align: 'center', color: 'muted', weight: 600 }));
    names.forEach((name, j) => { const Y = top + j * rh; s.textPx(name, 4, Y + rh / 2, { size: 13, color: 'ink' }); for (const b of [0, 1]) { const [struck, text, fresh] = why(2 * j + b), x = x0 + b * cw; g.fillStyle = v.color(struck ? (fresh ? 'red' : 'muted') : 'blue', struck ? (fresh ? 0.35 : 0.09) : 0.6); g.fillRect(x + 1.5, Y + 1.5, cw - 3, rh - 3); s.textPx(text, x + cw / 2, Y + rh / 2 + 0.5, { size: 12, align: 'center', color: struck && !fresh ? 'muted' : 'ink', weight: struck ? 400 : 700, halo: false }); } });
  }
  function herd(h, yy, seen) {
    const W = A.width, g = A.ctx, lab = 84, rows = []; for (const [t, name] of TYPES) { const ids = GROUPED.filter((i) => ANIMALS[i].type === t); rows.push([name, ids]); }
    let c = 26, need; do { c--; need = rows.reduce((a, [, ids]) => a + Math.ceil(ids.length / Math.floor((W - lab - 4) / c)) * c + 9, 0); } while (need > A.height - 6 && c > 9); let Y = 6; const per = Math.floor((W - lab - 4) / c); const tally = { ok: 0, no: 0, bad: 0 };
    for (const [name, ids] of rows) { A.textPx(name, 4, Y + c / 2, { size: 13, color: 'ink' }); ids.forEach((i, q) => { const yes = M.says(h, X[i]), x = lab + (q % per) * c, yq = Y + Math.floor(q / per) * c, col = yes ? (yy[i] ? 'green' : 'red') : yy[i] ? 'orange' : 'muted'; if (yes) tally[yy[i] ? 'ok' : 'bad']++; else if (yy[i]) tally.no++; g.fillStyle = v.color(col, yes ? 0.85 : yy[i] ? 0.35 : 0.2); g.fillRect(x + 1.5, yq + 1.5, c - 3, c - 3); if (!yes && yy[i]) { g.strokeStyle = v.color('orange'); g.lineWidth = 1.5; g.strokeRect(x + 2.2, yq + 2.2, c - 4.4, c - 4.4); } if (i === seen) { g.strokeStyle = v.color('gold'); g.lineWidth = 3; g.strokeRect(x, yq, c, c); } }); Y += Math.ceil(ids.length / per) * c + 9; }
    return tally;
  }
  v.render(() => {
    const m = mode.value; vis([kind, upto, next, mix, abc], m === 'zoo'); vis([spot, as1, as0, forget, wipe, hard], m === 'own'); vis([kind2, wrong, worst], m === 'flip'); show(B, m !== 'own'); [A, S].forEach((s) => show(s, m === 'zoo')); [K, Q].forEach((s) => show(s, m === 'own')); show(F, m === 'flip');
    if (m === 'zoo') {
      const yy = yOf(), E = run(), o = order(seed, seed), n = upto.value, here = n ? o[n - 1] : -1, h = E.gone.map((g, l) => [g, l]).filter(([g]) => g < 0 || g >= n).map(([, l]) => l), who = ONE[kind.value];
      board(B, ATTR, (l) => { const g = E.gone[l], struck = g >= 0 && g < n; return [struck, struck ? ANIMALS[o[g]].name : l & 1 ? 'not' : 'yes', n > 0 && struck && g === n - 1]; }, ['yes', 'not']);
      const t = herd(h, yy, here), pos = o.slice(0, n).filter((i) => yy[i]).length, stair = (left) => left.flatMap((q, i) => (i ? [[i, left[i - 1]], [i, q]] : [[0, q]])); others(kind.value).forEach((left) => S.path(stair(left), { color: 'muted', alpha: 0.35, width: 1 })); S.path(stair(E.left), { color: 'blue', width: 1.5, alpha: 0.5 }); S.path(stair(E.left.slice(0, n + 1)), { color: 'blue', width: 3 }); S.dot(n, E.left[n], { color: 'gold', r: 6 });
      const fresh = n > 0 && E.gone.some((g) => g === n - 1);
      legend([['blue', 'literals still in; their number', { area: true }], ['muted', `${pos > 0 ? 'crossed out, with the animal that did it; ' : ''}animals it rightly refuses`, { area: true }], fresh && ['red', 'crossed out just now', { area: true }], t.ok > 0 && ['green', `a ${who}, and the conjunction says yes`.replace('a insect', 'an insect'), { area: true }], t.no > 0 && ['orange', `a ${who}, but it still says no`.replace('a insect', 'an insect'), { area: true }], t.bad > 0 && ['red', 'wrong yes', { area: true }], ['muted', '12 other orders'], ['gold', n ? 'the last animal read' : 'before the first animal', { dot: true }]]);
      const last = n ? `${ANIMALS[here].name}: ${yy[here] ? (fresh ? `crosses out ${E.left[n - 1] - E.left[n]}${E.left[n - 1] - E.left[n] < 3 ? ` (${E.gone.flatMap((g, l) => (g === n - 1 ? [`${l & 1 ? 'not ' : ''}${ATTR[l >> 1]}`] : [])).join(', ')})` : ''}` : 'nothing to cross out') : `not a ${who}, so it is skipped`.replace('a insect', 'an insect')}. ` : '';
      read = `${last}**${many(E.left[n], 'literal')} left** after ${many(pos, 'positive example')}.\nOf all 101 animals the conjunction gets ${t.no} positive and ${t.bad} negative wrong. ${n === 101 ? (t.bad ? 'A wrong yes stays: later animals only cross out more. So **no conjunction fits**.' : `It fits every label; literals looked at: ${E.ops}.`) : t.bad ? 'A wrong yes stays: later animals only cross out more. So **no conjunction fits**.' : 'No wrong yes so far.'}`;
    } else if (m === 'own') {
      const list = [...own].map(([p, l]) => [bits(p), l]), pos = list.filter(([, l]) => l), xs = list.map(([x]) => x), ys = list.map(([, l]) => l), E = list.length ? M.eliminate(xs, ys, xs.map((_, i) => i)) : null, h = E ? E.h : Array.from({ length: 10 }, (_, l) => l), fit = M.fitting(list, V), bad = [...own].filter(([p, l]) => !l && M.says(h, bits(p))).map(([p]) => p), one = new Set(); for (const q of fit) if (q) for (let p = 0; p < 32; p++) if (M.says(q, bits(p))) one.add(p);
      board(Q, Array.from({ length: V }, (_, j) => `x${sub(j)}`), (l) => { const g = E ? E.gone[l] : -1; return [g >= 0, g >= 0 ? xs[g].join('') : `${l & 1 ? '¬' : ''}x${sub(l >> 1)}`, false]; }, ['is 1', 'is 0']);
      const W = K.width, H = K.height, cw = (W - 6) / 4, ch = (H - 8) / 8, g = K.ctx; CELL.forEach((p, i) => { const x = 3 + (i % 4) * cw, yq = 4 + Math.floor(i / 4) * ch, l = own.get(p), yes = M.says(h, bits(p)); g.fillStyle = yes ? v.color(l === 0 ? 'red' : 'blue', 0.45) : one.has(p) ? v.color('orange', 0.25) : v.color('muted', 0.12); g.fillRect(x + 1.5, yq + 1.5, cw - 3, ch - 3); const [tx, sz] = [bits(p).join(''), 13]; K.textPx(l === undefined ? tx : `${tx}: ${l}`, x + cw / 2, yq + ch / 2, { size: sz, align: 'center', weight: l === undefined ? 400 : 700, color: l === undefined ? 'muted' : 'ink', halo: false }); if (l !== undefined) { g.strokeStyle = v.color('ink'); g.lineWidth = 1.5; g.strokeRect(x + 2, yq + 2, cw - 4, ch - 4); } if (p === spot.value) { g.strokeStyle = v.color('gold'); g.lineWidth = 3; g.strokeRect(x + 1.5, yq + 1.5, cw - 3, ch - 3); } });
      const extra = [...one].some((p) => !M.says(h, bits(p))), text = pos.length ? formula(h) : 'all ten literals at once, which no point satisfies';
      legend([['blue', pos.length ? 'literals still in; points where their conjunction says 1' : 'literals still in', { area: true }], (pos.length > 0 || one.size < 32) && ['muted', pos.length ? 'literals crossed out, with the point that did it; the other points' : 'points where no fitting conjunction says 1', { area: true }], bad.length > 0 && ['red', 'labelled 0, yet it says 1', { area: true }], extra && ['orange', 'only some other fitting conjunction says 1 here', { area: true }], list.length > 0 && ['ink', 'framed: your examples'], ['gold', 'the chosen point']]);
      read = `${many(list.length, 'example')}, ${pos.length} positive. Left: ${text}.\n${bad.length ? `**No conjunction fits.** Any that says 1 to all your positive points also says 1 to ${bad.length === 1 ? bits(bad[0]).join('') : `${bad.length} points`} labelled 0.` : `It fits. In all **${fit.length} of 244** conjunctions fit; ${fit.length === 1 ? 'it is the only one.' : 'this one says 1 least often.'}`}`;
    } else {
      const t = kind2.value, e = damage(t), at = wrong.value, i0 = GROUPED[at], z = ANIMALS.map((a) => (a.type === Number(t) ? 1 : 0)), clean = M.eliminate(X, z, LINE); const was = z[i0]; z[i0] ^= 1; const E = M.eliminate(X, z, LINE), who = ONE[t];
      board(B, ATTR, (l) => { const g = E.gone[l], lost = g >= 0 && clean.gone[l] < 0; return [g >= 0, g >= 0 ? ANIMALS[g].name : l & 1 ? 'not' : 'yes', lost]; }, ['yes', 'not']);
      F.setView([0, 101], [0, Math.max(...e) + 6]); e.forEach((q, i) => box(F, i + 0.08, 0, i + 0.92, Math.max(q, 0.25), ANIMALS[GROUPED[i]].type === Number(t) ? 'teal' : 'purple', 0.75)); let x = 0; TYPES.forEach(([ty, name]) => { const c = ANIMALS.filter((a) => a.type === ty).length; if (x) F.vline(x, { color: 'muted', width: 1, alpha: 0.6 }); if (F.X(c) - F.X(0) > 8 * name.length + 2) F.text(name, x + c / 2, Math.max(...e) + 4.4 , { size: 12, align: 'center', baseline: 'middle', color: 'muted' }); x += c; });
      F.hline(1, { color: 'green', width: 2.5 }); F.rect(at - 0.1, 0, at + 1.1, Math.max(e[at], 0.8) + 0.4, { color: 'gold', width: 3, fill: false });
      const lost = E.gone.some((g, l) => g >= 0 && clean.gone[l] < 0);
      legend([['purple', `not a ${who}, but labelled as one`, { area: true }], ['teal', `a ${who}, but labelled as none`, { area: true }], ['green', 'the old conjunction: 1 mistake on the same labels'], ['gold', 'the animal you chose'], ['blue', 'literals still in', { area: true }], ['muted', 'crossed out, and by which animal', { area: true }], lost && ['red', 'lost through the wrong label', { area: true }]]);
      read = `${ANIMALS[i0].name}, labelled “${was ? 'not a ' : ''}${who}”: ${E.h.length} of ${clean.h.length} literals survive, and the result makes **${many(e[at], 'mistake')}** on the 101 labels.\n${e[at] > 1 ? 'The old conjunction would make 1. One pass is no longer the best rule for these labels.' : e[at] === 1 ? 'So does the old conjunction.' : 'A conjunction fits even these labels: this mistake cannot be noticed.'}`;
    }
  });
  v.readout(() => read);
}

/* ── 8.2 ── */
const LAST = 20001, ROWS = 16, MANY = 400;
const share = (q) => `${(100 * q).toFixed(q > 0.99 ? 3 : 1)}%`; // below 20,001 a share under 1 is at most 99.990%
export function rpViz(v) {
  const mode = v.select('show', [{ value: 'wall', label: 'draw and check' }, { value: 'all', label: 'every odd number' }, { value: 'repeat', label: 'repeat and decide' }], 'wall');
  const test = v.select('test', [{ value: 'mr', label: 'Miller–Rabin' }, { value: 'fermat', label: 'Fermat' }], 'mr'), odd = v.slider('odd number n', 1, (LAST - 1) / 2, 6201, { int: true, fmt: (q) => whole(2 * q + 1) }), N = () => 2 * odd.value + 1, set = (q) => odd.set((q - 1) / 2);
  const pre = [[9, '9'], [561, '561'], [8911, '8911'], [12403, '12,403'], [7919, '7919']].map(([q, l]) => v.button(l, () => set(q)));
  const p = v.slider('chance p that a run says YES', 0.02, 0.98, 0.5, { step: 0.01, decimals: 2 }), rule = v.select('decide by', [{ value: 'any', label: 'one YES is enough' }, { value: 'most', label: 'more than half YES' }, { value: 'same', label: 'the same draw each time' }], 'any');
  const k = v.slider('runs k', 1, 40, 2, { int: true }); let seed = 41; const again = v.button('new draws', () => { seed = (seed % 9999) + 1; }); seedState(v, 'draws', () => seed, (x) => { seed = x; });
  const W = v.stage({ title: 'Sixteen experiments, one row each', x: [0, 1], y: [0, 1], axes: false, height: 380, minWidth: 285, weight: 1.2 });
  const dec = [0, -2, -4, -6, -8, -10, -12].map((i) => [10 ** i, i ? `10${SUP(i)}` : '1']), Z = panel(v, 'Chance that k draws miss it', { x: [-0.5, 42], y: [4e-13, 4], ylog: true, yticks: dec, height: 380, xlabel: 'runs k', ylabel: 'chance' });
  const C = panel(v, 'Share of draws that prove it', { x: [7, 25000], y: [0, 1.03], xlog: true, height: 360, xticks: [10, 100, 1000, [10000, '10,000']], yticks: [0, 0.25, 0.5, 0.75, 1], xlabel: 'odd composite number n', ylabel: 'share', weight: 1.5 }), H = panel(v, 'The ten lowest shares up to 20,001', { x: [0, 1], y: [0.4, 10.6], height: 360, yticks: [], xlabel: 'share of draws that prove it' });
  const G = panel(v, 'A YES-instance is missed: chance after k runs', { x: [-0.5, 42], y: [4e-13, 4], ylog: true, yticks: dec, height: 340, xlabel: 'runs k', ylabel: 'chance' }), J = panel(v, 'The same chance for every p', { x: [-0.03, 1.03], y: [-0.03, 1.05], height: 340, xlabel: 'chance p that one run says YES', ylabel: 'chance' });
  const legend = legends(v), wall = memo((n, t, s) => M.experiments(n, t, MANY, 40, s)), tests = {}, table = (t) => (tests[t] ??= (() => { const out = []; for (let n = 9; n <= LAST; n += 2) { const f = M.factor(n); if (f.length > 1 || f[0][1] > 1) out.push([n, M.witnesses(n, t, f) / (n - 1)]); } return out; })()), low = memo((t) => table(t).slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]).slice(0, 10)); let read = '';
  v.render(() => {
    const m = mode.value, t = test.value, n = N(), K = k.value; vis([test, odd, ...pre], m !== 'repeat'); vis([p, rule], m === 'repeat'); vis([k], m !== 'all'); vis([again], m === 'wall'); [W, Z].forEach((s) => show(s, m === 'wall')); [C, H].forEach((s) => show(s, m === 'all')); [G, J].forEach((s) => show(s, m === 'repeat'));
    const w = m === 'repeat' ? 0 : M.witnesses(n, t), q = w / (n - 1), prime = m !== 'repeat' && w === 0, name = t === 'mr' ? 'Miller–Rabin' : 'Fermat';
    if (m === 'wall') {
      const D = wall([n, t, seed].join(), n, t, seed), g = W.ctx, head = 22, rh = (W.height - head - 4) / ROWS, last = 44, cw = (W.width - 12 - last) / K, miss = D.at.slice(0, ROWS).filter((a) => a > K).length, size = Math.min(13, rh - 1.5);
      W.textPx(K === 1 ? 'one draw' : `draws 1 to ${K}`, 5, 11, { size: 12.5, color: 'muted', weight: 600 }); W.textPx('answer', W.width - 4, 11, { size: 12.5, align: 'right', color: 'muted', weight: 600 });
      const fill = (x, y, w, h, col, a) => { g.fillStyle = v.color(col, a); g.fillRect(x, y, w, h); };
      for (let i = 0; i < ROWS; i++) {
        const Y = head + i * rh, f = D.at[i]; // the row stops at its first proof
        for (let j = 0; j < Math.min(K, f); j++) { const hit = j + 1 === f, x = 4 + j * cw; fill(x, Y + 1.5, Math.max(1, cw - 1.5), rh - 3, hit ? 'green' : 'muted', hit ? 0.6 : 0.3); if (cw >= 74) W.textPx(`a = ${whole(D.draws[i][j])}${cw < 190 ? '' : hit ? ' proves it' : ' proves nothing'}`, x + cw / 2 - 1, Y + rh / 2, { size, align: 'center', color: 'ink', halo: false }); }
        fill(W.width - last, Y + 1.5, last - 4, rh - 3, f > K ? 'red' : 'green', f > K ? 0.45 : 0.25); W.textPx(f > K ? 'NO' : 'YES', W.width - last / 2 - 2, Y + rh / 2, { size, weight: 700, align: 'center', color: 'ink', halo: false });
      }
      const lim = 1e-12; if (!prime) { const seen = []; for (let j = 1; j <= 40; j++) { const c = D.at.filter((a) => a > j).length; if (c) seen.push([j, c / MANY]); } Z.path(Array.from({ length: 40 }, (_, i) => [i + 1, Math.max(1e-40, (1 - q) ** (i + 1))]), { color: 'blue', width: 2.5 }); if (t === 'mr') Z.path([[1, 0.25], [40, 0.25 ** 40]], { color: 'orange', width: 2, dash: true }); Z.path([[1, 0.5], [40, 0.5 ** 40]], { color: 'purple', width: 2, dash: true }); seen.forEach(([j, c]) => Z.dot(j, c, { color: 'teal', r: 4, hollow: true })); if ((1 - q) ** K >= lim) Z.dot(K, (1 - q) ** K, { color: 'gold', r: 6 }); }
      else Z.hline(1, { color: 'blue', width: 3 });
      const out = !prime && (1 - q) ** K < lim, dots = !prime && D.at.some((a) => a > 1);
      legend([!prime && D.at.slice(0, ROWS).some((a) => a <= K) && ['green', 'a draw that proves “composite”: the answer is YES, later draws are not needed', { area: true }], D.at.slice(0, ROWS).some((a) => a > 1) && ['muted', 'a draw that proves nothing', { area: true }], miss > 0 && ['red', 'every draw failed: the answer is NO', { area: true }], !prime && !out && ['gold', 'your k', { dot: true }], ['blue', prime ? 'a prime always gets NO' : `exact chance to miss ${whole(n)}`], !prime && t === 'mr' && ['orange', 'bound for every composite: 1/4ᵏ', { dash: true }], !prime && ['purple', '1/2ᵏ', { dash: true }], dots && ['teal', 'share of 400 experiments that missed', { dot: true }]]);
      read = prime ? `${whole(n)} is **prime**. None of the ${whole(n - 1)} possible draws says “composite”, so every row must end with NO: here NO is right.` : `${whole(n)} is **composite**. ${name} proves it with ${whole(w)} of ${whole(n - 1)} draws${w === n - 1 ? '' : ` (${share(q)})`}.\nAfter ${many(K, 'draw')} ${miss} of ${ROWS} rows still ${miss === 1 ? 'says' : 'say'} NO; exact chance ${small((1 - q) ** K)}${t === 'mr' ? `, at most ${small(0.25 ** K)}` : ''}.`;
    } else if (m === 'all') {
      const T = table(t), g = C.ctx; g.fillStyle = v.color('blue', 0.5); for (const [a, b] of T) g.fillRect(C.X(a) - 1, C.Y(b) - 1, 2.2, 2.2);
      C.hline(0.5, { color: 'purple', width: 2, dash: true }); if (t === 'mr') C.hline(0.75, { color: 'orange', width: 2, dash: true }); const inside = !prime && n >= 9; if (inside) C.dot(n, q, { color: 'gold', r: 6.5 });
      const ten = low(t, t); H.setTicks([0, 0.25, 0.5, 0.75, 1]); ten.forEach(([a, b], i) => { const y = 10 - i; box(H, 0, y - 0.38, b, y + 0.38, 'blue', a === n ? 0.85 : 0.45); H.text(`${whole(a)}: ${b.toFixed(3)}`, 0.02, y, { size: 12.5, baseline: 'middle', color: 'ink', halo: false, weight: 600 }); if (a === n) H.rect(0, y - 0.4, b, y + 0.4, { color: 'gold', width: 2.5, fill: false }); }); H.vline(0.5, { color: 'purple', width: 2, dash: true }); if (t === 'mr') H.vline(0.75, { color: 'orange', width: 2, dash: true });
      legend([['blue', 'odd composite numbers', { area: true }], t === 'mr' && ['orange', 'proved floor 3/4', { dash: true }], ['purple', 'the 1/2 of the definition', { dash: true }], inside && ['gold', 'your n', { dot: true }]]);
      const under = T.filter((a) => a[1] < 0.5).length;
      read = `${prime ? `${whole(n)} is prime: no draw ever accuses it, so it has no dot.` : `${whole(n)}: **${share(q)}** of the draws prove it composite.`}\n${name}, ${whole(T.length)} odd composites up to 20,001: ${under ? `**${under} lie below 1/2**, the lowest at ${(100 * ten[0][1]).toFixed(1)}%.` : `none lies below 3/4; the lowest is ${ten[0][0]}, exactly 3/4.`}`;
    } else {
      const r = rule.value, now = M.missed(p.value, K, r), lim = 1e-12, line = (a, rr) => Array.from({ length: 40 }, (_, i) => [i + 1, Math.max(1e-60, M.missed(a, i + 1, rr))]);
      G.path(line(0.5, 'any'), { color: 'purple', width: 2, dash: true }); G.path(line(2 / 3, 'any'), { color: 'teal', width: 2, dash: true }); G.path(line(p.value, r), { color: 'blue', width: 3 }); if (now >= lim) G.dot(K, now, { color: 'gold', r: 6 });
      const xs = Array.from({ length: 101 }, (_, i) => i / 100); if (r !== 'any') J.path(xs.map((a) => [a, M.missed(a, K, 'any')]), { color: 'green', width: 2, dash: true }); J.path(xs.map((a) => [a, M.missed(a, K, r)]), { color: 'blue', width: 3 }); J.vline(0.5, { color: 'purple', dash: true, width: 1.5 }); J.vline(2 / 3, { color: 'teal', dash: true, width: 1.5 }); J.dot(p.value, now, { color: 'gold', r: 6 });
      legend([['blue', 'your p and your way to decide'], ['purple', 'p = 1/2, one YES is enough', { dash: true }], ['teal', 'p = 2/3, one YES is enough', { dash: true }], r !== 'any' && ['green', 'one YES is enough, any p', { dash: true }], ['gold', now >= lim ? 'your k' : 'your k; on the left below the chart', { dot: true }]]);
      read = `p = ${p.value.toFixed(2)}, k = ${K}: a YES-instance is missed with chance **${small(now)}**. A NO-instance is never accepted.\n${r === 'any' ? `For a chance of at most one in a million you need ${many(M.runsNeeded(p.value, 1e-6), 'run')} with this p; ${M.runsNeeded(0.5, 1e-6)} with 1/2, ${M.runsNeeded(2 / 3, 1e-6)} with 2/3.` : r === 'most' ? (Math.round(100 * p.value) > 50 ? 'More runs help here in the long run, but waste what a single YES proves.' : Math.round(100 * p.value) < 50 ? 'More runs make this **worse in the long run**: fewer than half of the runs say YES.' : 'At p = 1/2 a majority never becomes reliable.') : 'Repeating one draw repeats its answer: more runs change nothing.'}`;
    }
  });
  v.readout(() => read);
}
