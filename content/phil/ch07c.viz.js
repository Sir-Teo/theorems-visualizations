// Visualizations for PHIL 7.7 to 7.10. Models: ch07c.model.shared.js. The few published numbers drawn here are cited where they stand.
import * as M from './ch07c.model.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean)); // v.legend itself skips a redraw when the content is the same
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const sup = (n) => String(n).replace(/[-\d]/g, (c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]));
const group = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const digits = (x, d = 3) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-12); return e >= d - 1 ? group(Math.round(x)) : x.toFixed(Math.min(12, d - 1 - e)).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); };
const WORDS = [[1e18, 'quintillion'], [1e15, 'quadrillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']];
/** 200 billion, 1.5 trillion, 3,600. */
const big = (x, d = 3) => { for (const [u, w] of WORDS) if (x >= u * 0.99995) return `${digits(x / u, d)} ${w}`; return digits(x, d); };
/** A chance as a percentage that never rounds to a false 0 or 100. */
const pct = (p) => { const x = 100 * p; if (p <= 0) return '0%'; if (p >= 1) return '100%'; if (x < 1e-5) return 'below 0.00001%'; if (x > 99.999) return 'above 99.999%'; if (x < 1) return `${digits(x, 2)}%`; if (x > 99) { const y = 100 - x; return `${x.toFixed(y < 0.01 ? 4 : y < 0.1 ? 3 : 2).replace(/0+$/, '').replace(/\.$/, '.0')}%`; } return `${x.toFixed(1)}%`; };
/** The same for a chance that is never quite 0 or 1, even where the computer rounds it. */
const open = (p) => pct(Math.min(1 - 1e-12, Math.max(1e-12, p)));
/** 10⁻¹², 2.5·10⁻⁷. */
const sci = (x) => { const [m, e] = x.toExponential(1).split('e'), k = m.replace('.0', ''); return `${k === '1' ? '' : `${k}·`}10${sup(+e)}`; };
/** A chance as a percentage, or as a power of ten where a percentage would only be a row of zeros. */
const tiny = (p) => (p > 0 && p < 1e-7 ? sci(p) : pct(p));
const years = (x) => many(digits(x), 'year').replace(/^1 years$/, '1 year');
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const pow = (lo, hi, step = 1) => { const t = []; for (let k = lo; k <= hi; k += step) t.push([10 ** k, k === 0 ? '1' : k === 1 ? '10' : `10${sup(k)}`]); return t; };
const PC = [[0, '0'], [0.25, '25'], [0.5, '50'], [0.75, '75'], [1, '100']];

/* ── 7.7 ── */
export function doomsdayViz(v) {
  const mode = v.select('show', [{ value: 'rank', label: 'two futures' }, { value: 'many', label: 'many futures' }, { value: 'gott', label: 'Gott’s rule' }], 'rank');
  const cls = v.select('you count as one of', [{ value: 'humans', label: 'all humans ever' }, { value: 'born', label: 'humans born so far' }, { value: 'others', label: 'humans and other minds' }], 'humans');
  const prior = v.slider('chance of the short future, before the argument (%)', 0.1, 99, 5, { log: true, fmt: (x) => `${digits(x, 3)}%` });
  const born = v.slider('humans born so far (billion)', 50, 250, 117, { step: 1, int: true });
  const short = v.slider('short future: humans in all', 1.2e11, 1e13, 2e11, { log: true, fmt: (x) => big(x) }), long = v.slider('long future: humans in all', 1e12, 1e16, 2e14, { log: true, fmt: (x) => big(x) });
  const others = v.slider('other minds, in both futures', 1e9, 1e18, 1e15, { log: true, fmt: (x) => big(x) });
  const tilt = v.slider('how fast the first guess falls with size', 0, 3, 1, { step: 0.1, decimals: 1 }), top = v.slider('largest total thought possible', 1e12, 1e20, 1e16, { log: true, fmt: (x) => big(x) });
  const conf = v.slider('confidence (%)', 10, 98, 50, { step: 1, int: true }), age = v.slider('age now (years)', 1, 1e5, 8, { log: true, fmt: (x) => digits(x) }), life = v.slider('mean life, if you know it (years)', 1, 1e5, 100, { log: true, fmt: (x) => digits(x) }), visit = v.slider('set of 100 visits', 1, 40, 1, { step: 1, int: true });
  const A = panel(v, 'Your class in each future, and the chance of your place in it', { x: [1e9, 1.5e18], y: [0, 4], xlog: true, yticks: [], xlabel: 'people (equal steps are equal factors)', height: 250, minWidth: 560 });
  const B = panel(v, 'Chance of the short future, afterwards', { x: [0.65e12, 1.6e16], y: [-0.08, 1.08], xlog: true, xticks: pow(12, 16), yticks: PC, xlabel: 'humans in all, if the future is long', ylabel: '%', height: 250 });
  const C = panel(v, 'Weight of each possible total', { x: [1e11, 2e20], y: [0, 1], xlog: true, xticks: pow(11, 20, 3), yticks: [], xlabel: 'humans in all, past and future', ylabel: 'weight per factor of ten' });
  const D = panel(v, 'Chance that the total stays below …', { x: [1e11, 2e20], y: [-0.04, 1.04], xlog: true, xticks: pow(11, 20, 3), yticks: PC, xlabel: 'humans in all, past and future', ylabel: '%' });
  const E = panel(v, '100 things, each visited at a random moment', { x: [-0.02, 1.02], y: [-1, 101], xticks: [[0, 'start'], [0.25, '¼'], [0.5, '½'], [0.75, '¾'], [1, 'end']], yticks: [], xlabel: 'moment of the visit in its life', height: 330 });
  const F = panel(v, 'One thing that decays like an atom', { x: [0.0006, 160], y: [-0.04, 1.2], xlog: true, xticks: [[0.001, '0.001'], [0.01, '0.01'], [0.1, '0.1'], [1, '1'], [10, '10'], [100, '100']], yticks: PC, xlabel: 'its age ÷ its mean life', ylabel: 'chance that the rule is right, %', height: 330 });
  const legend = legends(v); let read = '';

  const rank = () => {
    const r = born.value * 1e9, k = cls.value, o = k === 'others' ? others.value : 0, S = short.value, L = long.value, p = prior.value / 100, now = (l) => M.doomPosterior({ prior: p, short: S, long: l, rank: r, cls: k, others: o }), post = now(L), dead = S < r;
    legend([['muted', 'born so far'], !dead && ['orange', 'still to come, short future'], ['teal', 'still to come, long future'], k === 'others' && ['purple', 'other minds'], ['ink', 'outline: the class you count yourself in', { dash: true }], ['blue', 'chance before the argument', { dash: true }], ['gold', 'your setting']]);
    for (const [i, N, color, name] of [[0, S, 'orange', 'short'], [1, L, 'teal', 'long']]) {
      const y = i ? 0.55 : 2.35, h = 0.5; A.rect(1e9, y, Math.min(r, 1e18), y + h, { fill: 'muted', fillAlpha: 0.55, stroke: false }); if (N > r) A.rect(r, y, N, y + h, { fill: color, fillAlpha: 0.75, stroke: false });
      if (o) A.rect(1e9, y - 0.36, o, y - 0.08, { fill: 'purple', fillAlpha: 0.6, stroke: false });
      A.rect(1.03e9, y - (o ? 0.42 : 0.07), k === 'born' ? r : Math.max(N, r, o), y + h + 0.07, { color: 'ink', width: 1.6, dash: [4, 3] });
      const c = M.rankChance(N, r, k, o); A.text(`${name} future: ${c ? `1 in ${big(1 / c)}` : 'refuted by the count'}`, 1.25e9, y + h + 0.32, { size: 12, color: 'ink', weight: 600, baseline: 'middle' });
    }
    for (const y of [0.55, 2.35]) A.line(r, y - 0.07, r, y + 0.57, { color: 'gold', width: 3.5 });
    B.hline(p, { color: 'blue', dash: true, width: 2 }); B.path(seq(12, 16, 160, (q) => { const y = now(10 ** q); return y === null ? null : [10 ** q, y]; }), { color: 'orange', width: 3 }); if (post !== null) B.dot(L, post, { color: 'gold', r: 7 });
    const ratio = (L + o) / (S + o);
    read = dead ? `${big(r)} people have been born, more than the short future allows. The **count** has refuted it, not the argument: its chance is **0%**, whatever class you choose.` : `Before: **${pct(p)}** for the short future. After: **${pct(post)}**.${L <= S ? ' (Your “long” future is no longer than the short one.)' : ''}\n${k === 'born' ? 'If only people born so far can be “you”, both futures give your place the same chance. Nothing shifts.' : Math.abs(ratio - 1) < 0.005 ? `The odds hardly change: the two classes are almost equally large${o ? ', other minds included' : ''}.` : `The odds change by a factor of ${digits(ratio)}, the ratio of the two classes${o ? ', other minds included' : ''}.`}\nThe rank itself, ${big(r)}, ${k === 'born' ? 'cancels' : 'drops out'}: it matters only by ruling out smaller totals.`;
  };
  const manyFutures = () => {
    const r = born.value * 1e9, hi = top.value, a = tilt.value, med = M.powerQuantile(0.5, r, hi, a), med2 = M.powerQuantile(0.5, r, hi, a + 1), q95 = M.powerQuantile(0.95, r, hi, a + 1);
    legend([['blue', 'before the argument'], ['orange', 'after it (class: all humans ever)'], ['muted', 'refuted: already born', { area: true }]]);
    const f = (N) => M.powerPerDecade(N, r, hi, a), g = (N) => M.powerPerDecade(N, r, hi, a + 1), xs = seq(Math.log10(r), Math.log10(hi), 300, (q) => Math.min(hi, Math.max(r, 10 ** q))), peak = Math.max(...xs.map((N) => Math.max(f(N), g(N))));
    C.setView([1e11, 2e20], [0, peak * 1.12]);
    for (const s of [C, D]) s.rect(1e11, 0, Math.max(1e11, r), peak * 2 + 2, { fill: 'muted', fillAlpha: 0.2, stroke: false });
    for (const [fn, color] of [[f, 'blue'], [g, 'orange']]) { const pts = xs.map((N) => [N, fn(N)]); C.poly([[r, 0], ...pts, [hi, 0]], { fill: color, fillAlpha: 0.15, stroke: false }); C.path([[r, 0], ...pts, [hi, 0]], { color, width: 3 }); }
    for (const [e, color, m] of [[a, 'blue', med], [a + 1, 'orange', med2]]) { D.path([[1e11, 0], ...xs.map((N) => [N, M.powerCdf(N, r, hi, e)]), [2e20, 1]], { color, width: 3 }); D.dot(m, 0.5, { color, r: 6 }); }
    const first = Math.abs(a) < 0.05 ? 'every number has equal weight, so nearly all weight sits near the largest total' : Math.abs(a - 1) < 0.05 ? 'every factor of ten has equal weight' : a < 1 ? 'larger totals still get more weight per factor of ten' : 'smaller totals get more weight';
    read = `First guess: ${first}.\nMiddle value (dots): **${big(med)}** people in all before, **${big(med2)}** after.\nAfter the argument 95% of the weight lies below ${big(q95)}, that is ${big(q95 / r)} times the number born so far.`;
  };
  const gottRule = () => {
    const f = conf.value / 100, t = age.value, [a, b] = M.gott(t, f), x = t / life.value, here = M.decayHit(x, f), r = v.rng(700 + visit.value), us = Array.from({ length: 100 }, () => r()), hits = us.filter((u) => M.gottHit(u, f)).length;
    legend([['green', 'visit in the middle band: the rule is right'], hits < 100 && ['red', 'visit too early or too late: it is wrong'], ['blue', 'share promised by the rule', { dash: true }], ['ink', 'chance at a known age'], x >= 0.001 && x <= 100 && ['gold', 'your setting']]);
    E.rect((1 - f) / 2, 0, (1 + f) / 2, 100, { fill: 'green', fillAlpha: 0.12, stroke: false }); us.forEach((u, i) => { const ok = M.gottHit(u, f); E.line(0, i + 0.5, u, i + 0.5, { color: 'muted', width: 1, alpha: 0.45 }); E.dot(u, i + 0.5, { color: ok ? 'green' : 'red', r: 3 }); });
    F.hline(f, { color: 'blue', dash: true, width: 2 }); F.path(seq(-3, 2, 240, (q) => [10 ** q, M.decayHit(10 ** q, f)]), { color: 'ink', width: 3 }); const px = Math.min(100, Math.max(0.001, x)); if (px === x) F.dot(x, here, { color: 'gold', r: 7 }); else F.text(x > 1 ? 'your setting lies further right →' : '← your setting lies further left', x > 1 ? 115 : 0.00085, 1.12, { color: 'ink', size: 12, align: x > 1 ? 'right' : 'left', plate: true });
    const hit = Math.abs(here - f) < 0.01, fit = open(here).replace('.0%', '%') === `${conf.value}%` ? 'as promised' : `close to the promised ${conf.value}%`;
    read = `Age ${years(t)}, confidence ${conf.value}%: Gott’s rule gives between **${digits(a)} and ${digits(b)} more years**.\nRandom visits: right in ${hits} of these 100 (expected ${conf.value}), however long the lives are.\nBut if you know that the thing decays with a mean life of ${years(life.value)}, the chance that the rule is right at this age ${hit ? `happens to be **${open(here)}**, ${fit}. It changes with the age.` : `is **${open(here)}**, not ${conf.value}%.`}`;
  };
  v.render(() => {
    const m = mode.value; vis([cls, prior, short, long], m === 'rank'); vis([born], m !== 'gott'); vis([others], m === 'rank' && cls.value === 'others'); vis([tilt, top], m === 'many'); vis([conf, age, life, visit], m === 'gott');
    show(A, m === 'rank'); show(B, m === 'rank'); show(C, m === 'many'); show(D, m === 'many'); show(E, m === 'gott'); show(F, m === 'gott'); ({ rank, many: manyFutures, gott: gottRule })[m]();
  });
  v.readout(() => read);
}

/* ── 7.8 ── */
const PUZZLES = {
  beauty: { prior: 0.5, a: 1, b: 2, small: 'heads', big: 'tails', one: 'you are awake', place: 'it is Monday', unit: 'waking' },
  rooms: { prior: 0.5, a: 10, b: 100, small: '10 rooms', big: '100 rooms', one: 'you are in a room', place: 'it is number 7', unit: 'person' },
  doom: { prior: 0.05, a: 1, b: 1000, small: 'short future', the: 'the ', big: 'long future', one: 'you are human', place: 'your birth rank', unit: '200 billion humans' },
};
const OUTSIDE = [0, 1, 2, 5, 10, 20, 50, 100, 1000, 10000, 1000000];
const PRINCIPLE = { ssa: ['orange', 'self-sampling alone (SSA)'], sia: ['blue', 'with self-indication (SSA + SIA)'] };

export function samplingViz(v) {
  const mode = v.select('show', [{ value: 'same', label: 'the same worlds twice' }, { value: 'proud', label: 'the presumptuous philosopher' }, { value: 'fnc', label: 'whole memories' }], 'same');
  const puzzle = v.select('puzzle', [{ value: 'beauty', label: 'Sleeping Beauty' }, { value: 'rooms', label: '10 or 100 rooms' }, { value: 'doom', label: 'doomsday' }, { value: 'own', label: 'your own' }], 'beauty');
  const prior = v.slider('chance of the small world, at first (%)', 1, 99, 50, { step: 1, int: true }), small = v.slider('observers in the small world', 1, 20, 2, { step: 1, int: true }), large = v.slider('observers in the big world', 1, 60, 10, { step: 1, int: true });
  const outside = v.slider('other observers, in both worlds', 0, OUTSIDE.length - 1, 0, { step: 1, int: true, fmt: (i) => group(OUTSIDE[Math.round(i)]) });
  const size = v.slider('the big theory has … times the observers', 0, 15, 12, { step: 1, int: true, fmt: (k) => (k < 0.5 ? '1' : k < 1.5 ? '10' : `10${sup(Math.round(k))}`) }), tests = v.slider('experiments that favour the small theory', 0, 20, 3, { step: 1, int: true }), olum = v.toggle('make large worlds less likely at first (Olum)', false);
  const worlds = v.select('worlds', [{ value: 'beauty', label: 'one waking or two' }, { value: 'rooms', label: '10 or 100 people' }, { value: 'proud', label: 'a trillion times more' }], 'beauty'), match = v.slider('chance that one observer has exactly your memories', 1e-15, 1, 0.1, { log: true, fmt: (x) => (x >= 0.001 ? digits(x) : sci(x)) });
  const column = { x: [0, 1], y: [0, 1], xticks: [], yticks: [], xlabel: 'width: weight of each world' };
  const A = panel(v, 'SSA alone: worlds get their first weight', column), B = panel(v, 'SSA + SIA: worlds weighted by observers', column);
  const S = panel(v, 'Chance of the small world, step by step', { x: [-0.25, 2.25], y: [-0.04, 1.04], xticks: [[0, 'at first'], [1, 'one of them'], [2, 'place known']], yticks: PC, ylabel: '%' });
  const T = panel(v, 'Chance of the small theory', { x: [-0.8, 20.8], y: [-0.04, 1.04], yticks: PC, xlabel: 'experiments, ten to one each', ylabel: '%', weight: 1.4 }), U = panel(v, 'Which theory is ahead?', { x: [-0.8, 20.8], y: [-0.8, 15.8], xlabel: 'experiments for the small theory', ylabel: 'size ratio, power of ten' });
  const W = panel(v, 'Chance of the small world, if somebody has your memories', { x: [0.4e-15, 2.5], y: [-0.04, 1.04], xlog: true, xticks: pow(-15, 0, 3), yticks: PC, xlabel: 'chance per observer of your memories', ylabel: '%', weight: 1.4, minWidth: 330 }), Z = panel(v, 'Chance that somebody has them', { x: [0, 2], y: [0, 1.1], xticks: [[0.5, 'small world'], [1.5, 'big world']], yticks: PC, ylabel: '%' });
  const legend = legends(v); let read = '';

  const columns = (s, q, sia) => {
    const w = M.columnWidths({ ...q, sia }); let x = 0; const names = ['small', 'big'];
    [q.a, q.b].forEach((n, i) => {
      const total = n + q.m, x1 = x + w[i], color = i ? 'teal' : 'orange', cut = n / total, slice = 1 / total;
      s.rect(x, 0, x1, cut, { fill: color, fillAlpha: 0.35, stroke: false }); if (q.m) s.rect(x, cut, x1, 1, { fill: 'purple', fillAlpha: 0.22, stroke: false });
      if (total <= 110) for (let j = 1; j < total; j++) s.line(x, j / total, x1, j / total, { color: 'panel', width: total > 40 ? 0.7 : 1.4 });
      s.rect(x, 0, x1, slice, { fill: color, fillAlpha: 0.6, stroke: false }); s.rect(x, 0, x1, 1, { color: 'ink', width: 1.3 });
      if (w[i] * s.width > 62) s.text(q[names[i]], (x + x1) / 2, 0.93, { size: 12, weight: 700, color: 'ink', align: 'center', plate: true }); x = x1;
    });
    x = 0; [q.a, q.b].forEach((n, i) => { const px = 2 / s.width, py = 2 / s.height; if (w[i] > 4 * px) s.rect(x + px, py, x + w[i] - px, Math.max(1 / (n + q.m) - py, 2 * py), { color: 'gold', width: 3.5 }); x += w[i]; });
  };
  const same = () => {
    const own = puzzle.value === 'own', base = own ? { prior: prior.value / 100, a: small.value, b: large.value, small: 'small world', the: 'the ', big: 'big world', one: 'you are one of them', place: 'your place', unit: 'observer' } : PUZZLES[puzzle.value], q = { ...base, m: OUTSIDE[Math.round(outside.value)] }, ssa = M.threeSteps(q), sia = M.threeSteps({ ...q, sia: true });
    legend([['orange', own ? 'the small world' : `${q.small}: the small world`], ['teal', own ? 'the big world' : `${q.big}: the big world`], q.m && ['purple', 'other observers'], ['gold', 'the place you turn out to have (frame)'], ['pink', PRINCIPLE.ssa[1]], ['blue', PRINCIPLE.sia[1]]]);
    columns(A, q, false); columns(B, q, true);
    S.setTicks([[0, 'at first'], [1, 'one of them'], [2, 'place known']]); S.hline(q.prior, { color: 'muted', dash: true, width: 1 });
    S.path(ssa.map((y, i) => [i, y]), { color: 'pink', width: 3 }); S.path(sia.map((y, i) => [i, y]), { color: 'blue', width: 3 }); ssa.forEach((y, i) => S.dot(i, y, { color: 'pink', r: 7 })); sia.forEach((y, i) => S.dot(i, y, { color: 'blue', r: 4.5 }));
    const half = Math.abs(ssa[2] - q.prior) < 1e-9;
    read = `Chance of **${q.the ?? ''}${q.small}**. At first: ${pct(q.prior)}.\nOnce you know that ${q.one}: **${pct(ssa[1])}** by SSA alone, **${pct(sia[1])}** with SIA.\nOnce you know ${q.place === 'it is Monday' || q.place === 'it is number 7' ? `that ${q.place}` : q.place}: **${pct(ssa[2])}** by SSA alone, **${pct(sia[2])}** with SIA. ${half ? 'Here nothing shifts under either rule.' : `With SIA the two shifts cancel: you are back at the first chance.${pct(ssa[2]) === pct(q.prior) ? ' So many others are in the class that SSA alone now ends there too.' : ''}`}${puzzle.value === 'doom' ? `\nEach slice stands for ${q.unit}. The frame of yours is drawn thicker than it is, or it could not be seen.` : q.a + q.m > 110 || q.b + q.m > 110 ? '\nWith so many observers the slices are not drawn, and the frame of yours is thicker than it is.' : q.a + q.m > 40 || q.b + q.m > 40 ? '\nThe frame of your slice is drawn thicker than the slice.' : ''}`;
  };
  const proud = () => {
    const k = Math.round(size.value), n = Math.round(tests.value), shrink = olum.value ? k : 0, f = (sia) => (m) => 1 / (1 + 10 ** -(m + shrink - (sia ? k : 0))), ssa = f(false)(n), sia = f(true)(n);
    legend([['pink', PRINCIPLE.ssa[1]], ['blue', PRINCIPLE.sia[1]], ['green', 'both prefer the small theory', { area: true }], !olum.value && ['muted', 'they disagree', { area: true }], ['ink', 'line: level with SIA'], ['gold', 'your setting']]);
    T.fn(f(false), { domain: [0, 20], color: 'pink', width: 3, n: 400 }); T.fn(f(true), { domain: [0, 20], color: 'blue', width: 3, n: 400, dash: ssa === sia && k > 0 }); T.vline(n, { color: 'gold', dash: true, width: 2 }); T.dot(n, ssa, { color: 'pink', r: 7 }); T.dot(n, sia, { color: 'blue', r: 4.5 });
    if (olum.value) { U.rect(0, -0.8, 20.8, 15.8, { fill: 'green', fillAlpha: 0.22, stroke: false }); U.line(0, -0.8, 0, 15.8, { color: 'ink', width: 2 }); } else { U.poly([[-0.8, -0.8], [20.8, 20.8], [20.8, -0.8]], { fill: 'green', fillAlpha: 0.22, stroke: false }); U.poly([[-0.8, -0.8], [20.8, 20.8], [-0.8, 20.8]], { fill: 'muted', fillAlpha: 0.22, stroke: false }); U.line(-0.8, -0.8, 20.8, 20.8, { color: 'ink', width: 2 }); }
    U.dot(n, k, { color: 'gold', r: 7 });
    read = `${n === 0 ? 'No experiment yet.' : `${many(n, 'experiment')}, ${n === 1 ? '' : 'each '}favouring the small theory ten to one.`} Its chance: **${open(ssa)}** by SSA alone, **${open(sia)}** with SIA.\n${k === 0 ? 'Equal numbers of observers: the two rules agree.' : olum.value ? 'The big theory began with less weight in proportion to its size. With SIA that cancels its larger number of observers, and the theories “compete on their merits” (Olum). SSA alone now leans to the small theory from the start.' : `With SIA the big theory starts ${k === 1 ? '10' : `10${sup(k)}`} to 1 ahead, only because it has more observers. ${n < k ? `It takes ${many(k, 'such experiment')} to bring the two level.` : n === k ? 'The experiments have just brought the two level.' : 'The experiments have now outweighed that lead.'}`}`;
  };
  const SETS = { beauty: [1, 2, 'one waking', 'two wakings'], rooms: [10, 100, '10 people', '100 people'], proud: [1, 1e12, 'one observer', 'a trillion'] };
  const fnc = () => {
    const [a, b, na, nb] = SETS[worlds.value], e = match.value, some = (n) => (e >= 1 ? 1 : -Math.expm1(n * Math.log1p(-e))), p = M.wholeMemories(0.5, a, b, e), low = a / (a + b);
    legend([['green', 'whole memories (Neal)'], ['pink', PRINCIPLE.ssa[1], { dash: true }], ['blue', PRINCIPLE.sia[1], { dash: true }], ['orange', `small world: ${na}`], ['teal', `big world: ${nb}`], ['gold', 'your setting']]);
    W.hline(0.5, { color: 'pink', dash: true, width: 2 }); W.hline(low, { color: 'blue', dash: true, width: 2 }); W.path(seq(-15, 0, 300, (q) => [10 ** q, M.wholeMemories(0.5, a, b, Math.min(1, 10 ** q))]), { color: 'green', width: 3.5 }); W.dot(e, p, { color: 'gold', r: 7 });
    for (const [i, n, color] of [[0, a, 'orange'], [1, b, 'teal']]) { const y = some(n); Z.rect(i + 0.18, 0, i + 0.82, y, { fill: color, fillAlpha: 0.75, stroke: false }); Z.line(i + 0.18, y, i + 0.82, y, { color, width: 3 }); Z.text(y < 1e-7 ? sci(y) : e >= 1 ? pct(y) : open(y), i + 0.5, y, { dy: y > 0.85 ? 16 : -10, size: 12, weight: 700, color: 'ink', align: 'center', plate: true }); }
    const near = p / low < 1.02, flat = Math.abs(p - 0.5) < 0.005, split = some(b) > 0.99 && some(a) < 0.1, sia = tiny(low); // `near` is a ratio: with a trillion observers the SIA value is far below any fixed margin
    read = `Both worlds had an even chance. Given only that **somebody** has exactly your memories, the small world (${na}) has a chance of **${tiny(p)}**.\n${near ? `Such exact memories are rare, so more observers make them more likely almost in proportion. The result is ${tiny(p) === sia ? 'that' : 'close to that'} of SIA (${sia}), reached without it.` : split ? `In the big world somebody almost surely has them, in the small world seldom. More observers cannot make them more likely than certain, so the chance is no longer that of SIA (${sia}) but about ${big(+(p / low).toPrecision(2), 2)} times as high.` : flat ? `Somebody has these memories in either world, almost surely. So their existence says next to nothing: ${pct(p)}, close to the first chance.` : `This lies between the value with SIA (${sia}) and the first chance of 50%.`}`;
  };
  v.render(() => {
    const m = mode.value; vis([puzzle, outside], m === 'same'); vis([prior, small, large], m === 'same' && puzzle.value === 'own'); vis([size, tests, olum], m === 'proud'); vis([worlds, match], m === 'fnc');
    for (const s of [A, B, S]) show(s, m === 'same'); for (const s of [T, U]) show(s, m === 'proud'); for (const s of [W, Z]) show(s, m === 'fnc'); ({ same, proud, fnc })[m]();
  });
  v.readout(() => read);
}

/* ── 7.9 ── */
/** Ten by ten squares filled row by row from the bottom; `share` of them, fractions included, in the first colour. */
function hundred(s, share) {
  const n = 100 * share;
  for (let i = 0; i < 100; i++) { const x = i % 10, y = Math.floor(i / 10), t = Math.max(0, Math.min(1, n - i)); s.rect(x + 0.06, y + 0.06, x + 0.94, y + 0.94, { fill: 'blue', fillAlpha: 0.65, stroke: false }); if (t > 0) { s.rect(x + 0.06, y + 0.06, x + 0.06 + 0.88 * t, y + 0.94, { fill: 'panel', fillAlpha: 1, stroke: false }); s.rect(x + 0.06, y + 0.06, x + 0.06 + 0.88 * t, y + 0.94, { fill: 'orange', fillAlpha: 0.9, stroke: false }); } }
}
export function simulationViz(v) {
  const mode = v.select('show', [{ value: 'three', label: 'one of three' }, { value: 'count', label: 'count the people' }, { value: 'you', label: 'from the share to you' }], 'three');
  const fp = v.slider('civilisations that get that far', 1e-4, 1, 0.001, { log: true, fmt: (x) => pct(x) }), fi = v.slider('of these, run simulations', 1e-4, 1, 0.001, { log: true, fmt: (x) => pct(x) }), num = v.slider('simulated histories for each that runs them', 1, 1e12, 1e6, { log: true, fmt: (x) => big(x) }), ratio = v.slider('people in the others, compared with those that run them', 0.01, 1e9, 1, { log: true, fmt: (x) => `${big(x)}×` }), near = v.slider('what counts as “near 0” and “near 1” (%)', 0.1, 10, 1, { log: true, fmt: (x) => `${digits(x, 2)}%` });
  const example = v.select('example', [{ value: 'two', label: 'two civilisations' }, { value: 'hundred', label: '100 civilisations' }], 'two'), sims = v.slider('simulated histories', 1, 1000, 10, { log: true, sig: 2, fmt: (x) => group(Math.round(x)) }), dead = v.slider('people in the one that died out, compared with the other', 0.1, 1e4, 3, { log: true, sig: 2, fmt: (x) => `${digits(x, 3)}×` });
  const hope = v.slider('chance that there are such simulations at all (%)', 0, 100, 50, { step: 1, int: true }), per = v.slider('simulated histories for each real one', 1, 1e6, 1000, { log: true, fmt: (x) => big(x) }), like = v.slider('how common your kind of experience is in them', 0.001, 100, 1, { log: true, fmt: (x) => `${digits(x, 3)}×` });
  const A = panel(v, 'Every mix of civilisations', { x: [0.7e-4, 1.6], y: [0.7e-4, 1.6], xlog: true, ylog: true, xticks: [[1e-4, '0.01%'], [0.01, '1%'], [1, '100%']], yticks: [[1e-4, '0.01%'], [0.01, '1%'], [1, '100%']], xlabel: 'share that get that far', ylabel: 'share of these that run simulations', height: 350, weight: 1.2 });
  const B = panel(v, 'Share of simulated people at your point', { x: [0.5, 2.5e12], y: [-0.04, 1.04], xlog: true, xticks: pow(0, 12, 3), yticks: PC, xlabel: 'simulated histories for each', ylabel: '%', height: 350 });
  const sq = { x: [-0.2, 10.2], y: [-0.2, 10.2], equal: true, axes: false, height: 270, minWidth: 260 }, C = v.stage({ title: 'What the formula of 2003 reports', ...sq }), D = v.stage({ title: 'What a count of the people gives', ...sq }), E = panel(v, 'Who lives where', { x: [0.01, 1e7], y: [0, 3], xlog: true, xticks: pow(0, 6, 3), yticks: [], xlabel: 'people, in units of one real history', height: 270 });
  const F = panel(v, 'All your credence, as one square', { x: [0, 1], y: [0, 1], xticks: PC, yticks: PC, xlabel: 'none exist (left) or some do, %', ylabel: 'your place, %', height: 330 }), G = panel(v, 'Credence that you are simulated', { x: [0.6, 1.7e6], y: [-0.04, 1.04], xlog: true, xticks: pow(0, 6, 2), yticks: PC, xlabel: 'simulated histories for each real one', ylabel: '%', height: 330 });
  const legend = legends(v); let read = '';

  const three = () => {
    const a = fp.value, b = fi.value, N = num.value, k = ratio.value, t = near.value / 100, share = M.countedShare(a, b, N, k), plain = M.formula2003(a, b, N), need = M.enoughSimulations(t, k);
    // (3) holds where the product of the two shares reaches `edge`: a straight line on these axes
    const edge = M.productNeeded(t, N, k), gap = edge > t * t * (1 + 1e-9), q = (x, y) => [10 ** x, 10 ** y], e = Math.log10(edge), g = Math.log10(t);
    if (edge < 1) { A.poly(e < -4 ? [q(-4, 0), q(0, 0), q(0, -4), q(Math.max(-4, e + 4), -4), q(-4, Math.max(-4, e + 4))] : [q(e, 0), q(0, 0), q(0, e)], { fill: 'orange', fillAlpha: 0.55, stroke: false }); }
    if (gap) A.poly(edge >= 1 ? [q(g, g), q(g, 0), q(0, 0), q(0, g)] : e >= g ? [q(g, g), q(g, 0), q(e, 0), q(0, e), q(0, g)] : [q(g, g), q(g, e - g), q(e - g, g)], { fill: 'red', fillAlpha: 0.55, stroke: false });
    if (t > 1e-4) { A.rect(1e-4, 1e-4, t, 1, { fill: 'blue', fillAlpha: 0.22, stroke: false }); A.rect(1e-4, 1e-4, 1, t, { fill: 'teal', fillAlpha: 0.22, stroke: false }); A.line(t, 1e-4, t, 1, { color: 'blue', width: 2 }); A.line(1e-4, t, 1, t, { color: 'teal', width: 2 }); }
    A.dot(a, b, { color: 'gold', r: 7 });
    legend([['blue', '(1) almost none get that far'], ['teal', '(2) almost none run simulations'], edge < 1 && ['orange', '(3) almost all people are simulated'], gap && ['red', 'none of the three holds'], ['gold', 'your point'], ['ink', 'counted share'], ['purple', 'formula of 2003', { dash: true }]]);
    B.path(seq(0, 12, 200, (q) => [10 ** q, M.countedShare(a, b, 10 ** q, k)]), { color: 'ink', width: 3 }); B.path(seq(0, 12, 200, (q) => [10 ** q, M.formula2003(a, b, 10 ** q)]), { color: 'purple', width: 2.2, dash: [6, 5] }); B.dot(N, share, { color: 'gold', r: 7 });
    const on = [a < t && '(1)', b < t && '(2)', share >= 1 - t && '(3)'].filter(Boolean), T = `${digits(near.value, 2)}%`;
    read = `At your point ${pct(share)} of all people with lives like ours are simulated${pct(share) === pct(plain) ? '' : ` (the formula of 2003 would say ${pct(plain)})`}. ${on.length ? `Of the three statements ${on.length === 1 ? `${on[0]} holds` : `${on.slice(0, -1).join(', ')} and ${on.at(-1)} hold`}` : '**None** of the three statements holds'}, if “near” means within ${T}.\n${gap ? `The red zone is a way out. It closes only from ${big(need)} simulated histories per civilisation upwards.` : 'No red zone is left: **every** mix of civilisations meets at least one of the three. The map does not say which one.'}`;
  };
  const count = () => {
    const two = example.value === 'two', N = Math.round(sims.value), k = dead.value, formula = two ? M.formula2003(0.5, 1, N) : M.formula2003(0.99, 1, N), lost = two ? k : 99 * (99 * N - 1), ran = two ? 1 : 99, sim = two ? N : 99 * N, truth = sim / (sim + lost + ran);
    legend([['orange', 'simulated people'], ['blue', 'people who are not simulated']]);
    hundred(C, formula); hundred(D, truth);
    [[2.35, lost, 'blue', two ? 'the one that died out' : 'one that died out'], [1.4, ran, 'blue', two ? 'the one that runs simulations' : '99 that run simulations'], [0.45, sim, 'orange', 'inside the simulations']].forEach(([y, x, color, name]) => { E.rect(0.01, y - 0.22, x, y + 0.14, { fill: color, fillAlpha: 0.7, stroke: false }); E.text(`${name}: ${big(x)}`, 0.013, y + 0.34, { size: 12, color: 'ink', baseline: 'middle' }); });
    read = `${two ? `One civilisation dies out after ${Math.abs(k - 1) < 1e-9 ? 'one history’s' : `${digits(k, 3)} histories’`} worth of people. The other runs ${N === 1 ? '1 simulated history' : `${group(N)} simulated histories`} of itself.` : `Of 100 civilisations 99 get that far, and each runs ${N === 1 ? '1 simulated history' : `${group(N)} simulated histories`} of itself. The one that died out had ${big(lost)} times as many people as each of the others.`}\nFormula of 2003: **${pct(formula)}** simulated. Count: **${pct(truth)}**.${two ? (Math.abs(k - 1) < 1e-9 ? ' With equal populations the formula is right.' : ' The formula is right only if the two had equally many real people.') : ' Almost all get that far, all of these run simulations, and yet 99% of people are not simulated.'}${two ? '' : '\nThe repair of 2011: assume that such populations do not differ by an astronomical factor, or use what you know of your place in history.'}`;
  };
  const you = () => {
    const h = hope.value / 100, N = per.value, L = like.value, x = N / (N + 1), cr = M.credence(h, N, L), limit = h === 0 ? 0 : (h * L) / (h * L + 1 - h), wS = h * (x * L + 1 - x), w = wS / (wS + 1 - h), inside = wS > 0 ? (x * L) / (x * L + 1 - x) : 0, cut = 1 - w;
    legend([['blue', 'you are not simulated'], ['orange', 'you are simulated'], ['ink', 'credence, by the numbers you set'], ['green', 'its limit for endless simulations', { dash: true }], ['gold', 'your setting']]);
    if (cut > 0) F.rect(0, 0, cut, 1, { fill: 'blue', fillAlpha: 0.6, stroke: false }); if (cut < 1) { F.rect(cut, 0, 1, inside, { fill: 'orange', fillAlpha: 0.8, stroke: false }); F.rect(cut, inside, 1, 1, { fill: 'blue', fillAlpha: 0.6, stroke: false }); F.line(cut, 0, cut, 1, { color: 'ink', width: 2 }); }
    G.hline(limit, { color: 'green', dash: true, width: 2 }); G.path(seq(0, 6, 160, (q) => [10 ** q, M.credence(h, 10 ** q, L)]), { color: 'ink', width: 3 }); G.dot(N, cr, { color: 'gold', r: 7 });
    read = `If there are such simulations, ${pct(x)} of all people are simulated. Your credence that **you** are: **${h > 0 && h < 1 && pct(cr) === pct(limit) ? 'just below ' : ''}${pct(cr)}**.\n${h === 0 ? 'You rule such simulations out, so no number of them matters.' : h === 1 ? 'You are sure that they exist, so more of them push the credence towards 100%.' : `More simulations bring it closer to ${pct(limit)}, never to it.${L === 1 ? ' That ceiling is your own first number, not a discovery.' : ' That ceiling comes from your first number and from how common your experience is among the simulated.'}`}\n${L === 1 ? 'Bostrom’s principle is in force: your experience tells nothing about whether it is simulated.' : `Here your experience is evidence: it is ${L > 1 ? '' : 'only '}${digits(L, 3)} times as common among the simulated.`}`;
  };
  v.render(() => {
    const m = mode.value; vis([fp, fi, num, ratio, near], m === 'three'); vis([example, sims], m === 'count'); vis([dead], m === 'count' && example.value === 'two'); vis([hope, per, like], m === 'you');
    for (const s of [A, B]) show(s, m === 'three'); for (const s of [C, D, E]) show(s, m === 'count'); for (const s of [F, G]) show(s, m === 'you'); ({ three, count, you })[m]();
  });
  v.readout(() => read);
}

/* ── 7.10 ── */
/** Cumulative shares printed by Martel, Shapiro and Weinberg (1998), Table 1 and equations 32 to 34, for a flat prior and s = 1. */
export const PRINTED = [[0.01, 0.0282], [0.01959, 0.05], [0.1, 0.1809], [0.49335, 0.5], [1, 0.69041], [2, 0.85606], [3.6914, 0.95]];
function fishShape(s, x, y, len, color, alpha, left) {
  const d = left ? -1 : 1, h = len * 0.17, body = Array.from({ length: 17 }, (_, i) => { const a = (2 * Math.PI * i) / 16; return [x + d * (len * 0.08 + len * 0.42 * Math.cos(a)), y + h * Math.sin(a)]; });
  const o = color === 'hollow' ? { color: 'muted', width: 1.1, fill: 'panel', fillAlpha: 0 } : { fill: color, fillAlpha: alpha, stroke: false };
  s.poly([[x - d * len * 0.28, y], [x - d * len * 0.5, y + h * 0.95], [x - d * len * 0.5, y - h * 0.95]], o); s.poly(body, o);
}
export function selectionViz(v) {
  const mode = v.select('show', [{ value: 'net', label: 'the net' }, { value: 'story', label: 'two disputed stories' }, { value: 'vacuum', label: 'vacuum energy' }], 'net');
  const limit = v.slider('the net holds creatures from … inches', 0, 6, 2, { step: 0.1, decimals: 1 }), tiny = v.slider('creatures under two inches in the sea', 0, 120, 60, { step: 1, int: true }), leak = v.slider('shorter ones it holds all the same (%)', 0, 50, 0, { step: 1, int: true }), cast = v.slider('cast number', 1, 30, 1, { step: 1, int: true });
  const story = v.select('story', [{ value: 'squad', label: 'the firing squad' }, { value: 'dice', label: 'the double six' }], 'squad');
  const men = v.slider('marksmen', 1, 12, 6, { step: 1, int: true }), miss = v.slider('an aimed shot misses (%)', 1, 50, 10, { step: 1, int: true }), plot = v.slider('chance, beforehand, that all mean to miss (%)', 0.0001, 50, 0.1, { log: true, fmt: (x) => `${digits(x, 2)}%` });
  const rule = v.select('how you came to see it', [{ value: 'walk', label: 'you watched one roll' }, { value: 'call', label: 'you were called in on a double six' }], 'walk'), rolls = v.slider('rolls, if there are many', 2, 400, 100, { step: 1, int: true }), first = v.slider('chance of many rolls, beforehand (%)', 1, 99, 50, { step: 1, int: true });
  const tilt = v.slider('first guess: weight goes as density to the power', -0.8, 2, 0, { step: 0.1, decimals: 1 }), probe = v.slider('vacuum density, in units of the mean', 0.001, 10, 0.03, { log: true, fmt: (x) => digits(x, 2) });
  const A = v.stage({ title: 'The sea, drawn to scale', x: [0, 52], y: [0, 30], equal: true, axes: false, height: 330, minWidth: 560 }), B = panel(v, 'Lengths in the sea and in the catch', { x: [0, 10], y: [0, 40], xticks: [0, 2, 4, 6, 8, 10], xlabel: 'length, inches', ylabel: 'creatures', height: 330 });
  const C = panel(v, 'A million such mornings, on average', { x: [0.01, 1e6], y: [0, 3], xlog: true, xticks: pow(-2, 6, 2), yticks: [], xlabel: 'mornings', height: 300, weight: 1.2 }), D = panel(v, 'Chance that they meant to miss', { x: [0.5, 12.5], y: [-0.04, 1.04], xticks: [1, 4, 8, 12], yticks: PC, xlabel: 'marksmen', ylabel: '%', height: 300 });
  const E = v.stage({ title: 'The rolls, if there are many', x: [0, 20], y: [0, 10], axes: false, height: 300, minWidth: 285 }), F = panel(v, 'Chance that there were many rolls', { x: [-8, 410], y: [-0.04, 1.04], xticks: [2, 100, 200, 300, 400], yticks: PC, xlabel: 'rolls, if there are many', ylabel: '%', height: 300 });
  const G = panel(v, 'What an observer should expect to see', { x: [1e-4, 30], y: [0, 1.03], xlog: true, xticks: [[1e-4, '0.0001'], [0.01, '0.01'], [1, '1'], [10, '10']], yticks: [], xlabel: 'vacuum density ÷ mean (flat guess)', ylabel: 'each curve on its own scale', height: 330, weight: 1.2 }), H = panel(v, 'Chance of that much or less', { x: [1e-4, 30], y: [-0.04, 1.04], xlog: true, xticks: [[1e-4, '0.0001'], [0.01, '0.01'], [1, '1'], [10, '10']], yticks: PC, xlabel: 'vacuum density ÷ mean (flat guess)', ylabel: '%', height: 330 });
  const legend = legends(v); let read = '';

  const haul = (n, small) => M.sea(v.rng(9000 + n), small);
  const net = () => {
    const L = limit.value, g = leak.value / 100, k = Math.round(tiny.value), n = Math.round(cast.value), fish = haul(n, k), got = fish.filter((f) => M.caught(f, L, g)), lost = fish.length - got.length, r = v.rng(400 + n), taken = [];
    legend([['orange', 'caught'], ['muted', 'not caught (you see them, the scientist does not)'], ['ink', 'limit of the net', { dash: true }]]);
    // the same area of sea in the shape of the panel, so that it fills narrow and wide screens alike; lengths stay true to scale
    const wide = Math.sqrt(1560 * A.width / A.height), deep = 1560 / wide; A.setView([0, wide], [0, deep]); A.rect(0, 0, wide, deep, { fill: 'blue', fillAlpha: 0.08, stroke: false });
    for (const f of [...fish].sort((a, b) => b.len - a.len)) { let best = null, room = -1e9; for (let t = 0; t < 60 && room < 0.25; t++) { const x = f.len / 2 + 0.3 + r() * (wide - 0.6 - f.len), y = 0.3 + f.len * 0.17 + r() * (deep - 0.6 - f.len * 0.34); let free = 1e9; for (const q of taken) free = Math.min(free, Math.max(Math.abs(q.x - x) - (q.len + f.len) / 2, Math.abs(q.y - y) - (q.len + f.len) * 0.17)); if (free > room) { room = free; best = [x, y]; } } const [x, y] = best; taken.push({ x, y, len: f.len }); fishShape(A, x, y, f.len, M.caught(f, L, g) ? 'orange' : 'hollow', 0.85, r() < 0.5); }
    const bins = (rows) => { const c = new Array(20).fill(0); for (const f of rows) c[Math.min(19, Math.floor(f.len * 2))]++; return c; }, all = bins(fish), mine = bins(got), topY = Math.max(10, ...all) * 1.12; B.setView([0, 10], [0, topY]);
    all.forEach((c, i) => { if (c) B.rect(i / 2 + 0.03, 0, i / 2 + 0.47, c, { color: 'muted', width: 1.3 }); if (mine[i]) B.rect(i / 2 + 0.03, 0, i / 2 + 0.47, mine[i], { fill: 'orange', fillAlpha: 0.8, stroke: false }); }); B.vline(L, { color: 'ink', dash: true, width: 2 });
    let under = 0, there = 0, shortest = 1e9; for (let i = 1; i <= n; i++) for (const f of haul(i, k)) { if (f.len < L) there++; if (M.caught(f, L, g)) { if (f.len < L) under++; shortest = Math.min(shortest, f.len); } }
    const low = got.filter((f) => f.len < L).length, real = fish.filter((f) => f.len < L).length, off = M.leakyError(real, g), rel = off / real;
    read = `Cast ${n}: ${got.length} caught, ${lost} missed. Shortest caught in ${n === 1 ? 'this cast' : `all ${n} casts`}: ${shortest < 1e9 ? `**${shortest.toFixed(2)} inches**` : 'nothing caught'}.\n${L === 0 ? 'A net with no limit selects nothing: the catch is the sea.' : g === 0 ? `${under === 0 ? `The rule “no creature is shorter than ${L.toFixed(1)} inches” holds for every cast. It would do so with none, or with a thousand, shorter ones in the sea.` : ''}` : `The net now holds ${leak.value}% of the shorter ones. ${low} caught ÷ ${g.toFixed(2)} gives an estimate of **${Math.round(low / g)}** in this sea; there ${real === 1 ? 'is 1' : `are ${real}`}. ${real === 0 ? 'No shorter ones are here to be missed.' : `One such estimate is typically off by about **${digits(off, 2)}**.${n > 1 ? ` Over casts 1 to ${n} the estimates average **${Math.round(under / g / n)}**; the true number averages ${Math.round(there / n)}.` : ''}\n${rel < 0.3 ? 'A bias that is known, and not total, can be corrected.' : rel < 0.6 ? 'The known bias can be corrected, but one cast gives only a rough number.' : 'The correction is right on average over many casts, but one cast that holds so few says little. Let more through, or cast more often.'}`}`}`;
  };
  const squad = () => {
    const n = Math.round(men.value), q = miss.value / 100, p = plot.value / 100, rows = [['they meant to miss: alive', 1e6 * p, 'green'], ['they aimed: alive by luck', 1e6 * (1 - p) * q ** n, 'red'], ['they aimed: dead', 1e6 * (1 - p) * (1 - q ** n), 'muted']], post = M.meantToMiss(p, n, q);
    legend([['green', 'they meant to miss, prisoner alive'], rows[1][1] > 0.01 && ['red', 'they aimed, prisoner alive'], ['muted', 'they aimed, prisoner dead'], ['blue', 'being alive counts as evidence (Leslie, Weisberg)'], ['orange', 'being alive is taken as given (Sober)'], ['gold', 'your setting', { dash: true }]]);
    rows.forEach(([name, x, color], i) => { const y = 2.3 - i; if (x > 0.01) C.rect(0.01, y - 0.2, Math.min(1e6, x), y + 0.16, { fill: color, fillAlpha: 0.75, stroke: false }); C.text(`${name}: ${x >= 1 ? big(x) : x >= 0.01 ? `${digits(x, 2)} (on average)` : 'under 0.01'}`, 0.013, y + 0.38, { size: 12, color: 'ink', baseline: 'middle' }); });
    const f = Array.from({ length: 12 }, (_, i) => [i + 1, M.meantToMiss(p, i + 1, q)]); D.line(1, p, 12, p, { color: 'orange', width: 3 }); D.path(f, { color: 'blue', width: 2 }); f.forEach(([x, y]) => D.dot(x, y, { color: 'blue', r: 4 })); f.forEach(([x]) => D.dot(x, p, { color: 'orange', r: 4 })); D.vline(n, { color: 'gold', dash: true, width: 2 });
    read = `Before the shots: ${pct(p)} that ${n === 1 ? 'the marksman means' : 'all mean'} to miss. If ${n === 1 ? 'the shot is' : 'the shots are'} aimed, the prisoner lives with chance ${pct(q ** n)}.\nAlive afterwards, counting that as evidence: **${open(post)}**. Taking it as given, because only a living prisoner can ask: still **${pct(p)}**.\nThe counts are not in dispute: among prisoners who live, ${open(post)} faced ${n === 1 ? 'a marksman who meant' : 'marksmen who meant'} to miss. In dispute is whether the prisoner, or we, may use them.`;
  };
  const dice = () => {
    const N = Math.round(rolls.value), p = first.value / 100, call = rule.value === 'call', post = M.manyRolls(p, N, call), r = v.rng(77), hit = []; for (let i = 0; i < 400; i++) hit.push(r() < M.DOUBLE_SIX);
    // the reader has seen a double six: the watched roll is one, or, for a call, at least one of the rolls is
    if (!call) hit[0] = true; else if (!hit.slice(0, N).includes(true)) hit[Math.floor(N * 0.6)] = true; const sixes = hit.slice(0, N).filter(Boolean).length, seen = hit.indexOf(true);
    legend([['muted', 'some other result', { area: true }], ['green', 'a double six'], ['gold', call ? 'the roll you are called in to' : 'the roll you watch'], ['orange', 'you watched one roll'], ['blue', 'you were called in on a double six']]);
    const cols = Math.max(2, Math.ceil(Math.sqrt(N * 1.6))), gap = N > 200 ? 0.05 : 0.09;
    for (let i = 0; i < N; i++) { const x = i % cols, y = Math.floor(i / cols), a = 20 / cols, h = 10 / Math.ceil(N / cols); E.rect((x + gap) * a, 10 - (y + 1 - gap) * h, (x + 1 - gap) * a, 10 - (y + gap) * h, { fill: hit[i] ? 'green' : 'muted', fillAlpha: hit[i] ? 0.9 : 0.28, stroke: false }); if (i === seen) E.rect((x + gap) * a, 10 - (y + 1 - gap) * h, (x + 1 - gap) * a, 10 - (y + gap) * h, { color: 'gold', width: 4 }); }
    for (const [c, color] of [[false, 'orange'], [true, 'blue']]) F.path(seq(2, 400, 199, (m) => [m, M.manyRolls(p, m, c)]), { color, width: call === c ? 4 : 2, alpha: call === c ? 1 : 0.55 }); F.dot(N, post, { color: 'gold', r: 7 });
    read = `You see a double six. Beforehand: ${pct(p)} for ${N} rolls instead of one. Now: **${pct(post)}**.\n${call ? `With ${N} rolls a double six turns up somewhere with chance ${pct(-Math.expm1(N * Math.log1p(-M.DOUBLE_SIX)))}, with one roll only 1 time in 36. So being called in is evidence for many rolls.` : 'The roll you watched shows a double six 1 time in 36, whatever happens at other tables. To infer many rolls from it is the **inverse gambler’s fallacy** (Hacking).'}\nThe picture is one sample: ${sixes === 1 ? '1 double six' : `${sixes} double sixes`} in ${N} rolls, yours framed.`;
  };
  const vacuum = () => {
    const a = tilt.value, V = M.vacuum(a), x0 = probe.value, xs = seq(-4, Math.log10(30), 220, (q) => 10 ** q), dens = xs.map((x) => V.perDecade(x)), peak = Math.max(...dens), prior = (x) => (x / 30) ** (a + 1), below = V.below(x0), med = V.quantile(0.5), flat = Math.abs(a) < 0.05, flatBelow = M.vacuum(0).below(x0);
    legend([['blue', 'first guess (weight per factor of ten)'], ['ink', 'share of matter that ends in bound objects'], ['green', 'their product, enlarged: what observers see'], ['purple', 'values printed in 1998, flat guess'], ['gold', 'your setting', { dash: true }]]);
    G.path(xs.map((x) => [x, prior(x)]), { color: 'blue', width: 2.2 }); G.path(xs.map((x) => [x, V.bound(x)]), { color: 'ink', width: 2.2 }); const pts = xs.map((x, i) => [x, dens[i] / peak]); G.poly([[1e-4, 0], ...pts, [30, 0]], { fill: 'green', fillAlpha: 0.18, stroke: false }); G.path(pts, { color: 'green', width: 3 }); G.vline(x0, { color: 'gold', dash: true, width: 2 });
    H.path(xs.map((x) => [x, V.below(x)]), { color: 'green', width: 3 }); H.dots(PRINTED, { color: 'purple', r: 5 }); H.vline(x0, { color: 'gold', dash: true, width: 2 }); H.dot(x0, below, { color: 'gold', r: 6 });
    read = `Chance that an observer sees ${digits(x0, 2)} times the mean or less: **${open(below)}**. Half of all observers see less than ${digits(med, 2)} times the mean.\n${flat ? 'With the flat guess the curve passes through the printed values. Weinberg (2000) puts our own universe at 5 to 12% on it; read back, that is a density of about 0.02 to 0.06.' : `With another first guess (power ${a.toFixed(1).replace('-', '−')}) the printed values no longer fit. The flat guess would have given ${open(flatBelow)} instead. Nobody has measured the first guess.`}`;
  };
  v.render(() => {
    const m = mode.value, s = m === 'story' ? story.value : m; vis([limit, tiny, leak, cast], m === 'net'); vis([story], m === 'story'); vis([men, miss, plot], s === 'squad'); vis([rule, rolls, first], s === 'dice'); vis([tilt, probe], m === 'vacuum');
    for (const q of [A, B]) show(q, m === 'net'); for (const q of [C, D]) show(q, s === 'squad'); for (const q of [E, F]) show(q, s === 'dice'); for (const q of [G, H]) show(q, m === 'vacuum'); ({ net, squad, dice, vacuum })[s]();
  });
  v.readout(() => read);
}
