// Visualizations for PHYSIO 7.5, 7.6, 7.7 and 7.8. Models: ch07b.model.shared.js; data: ch07b.data.shared.js.
import * as M from './ch07b.model.shared.js';
import { CONGO, EXTRACTION, FARBER, NHANES, POTTEL, RIESELBACH, SECRETION, SGLT2, TRIALS } from './ch07b.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const r = rows.filter(Boolean), key = JSON.stringify(r); if (key !== shown) { shown = key; v.legend(r); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const hours = (h) => (h == null ? 'never' : h < 1 ? `${fixed(60 * h, 0)} min` : h < 48 ? `${fixed(h, 1)} h` : `${fixed(h / 24, 1)} days`);

/* ── 7.5 creatinine: the hyperbola and the time course ───────────────────── */
export function creatinineViz(v) {
  const mode = v.select('show', [{ value: 'loss', label: 'lose it suddenly' }, { value: 'estimate', label: 'estimate it' }, { value: 'secretion', label: 'creatinine is not inulin' }], 'loss');
  const before = v.slider('clearance before the loss (mL/min)', 20, 140, 120, { step: 1, int: true }), lost = v.slider('clearance lost (%)', 0, 95, 90, { step: 5, int: true });
  const gen = v.slider('creatinine made (mg/min)', 0.4, 2.4, 1.2, { step: 0.05, decimals: 2 }), water = v.slider('body water (L)', 20, 60, 42, { step: 1, int: true }), read = v.slider('read the clock at (h)', 0, 96, 24, { step: 1, int: true });
  const sex = v.select('sex as the equation defines it', [{ value: 'M', label: 'male' }, { value: 'F', label: 'female' }], 'M');
  const scr = v.slider('serum creatinine (mg/dL)', 0.4, 4, 1, { step: 0.02, decimals: 2 }), age = v.slider('age (years)', 20, 85, 55, { step: 1, int: true }), old = v.toggle('show the 2009 equation, with its race coefficient', false);
  const who = v.select('cohort', SECRETION.cohorts.map((_, i) => ({ value: String(i), label: ['kidney disease', 'transplant', 'donors'][i] })), '0');
  const gfr = v.slider('measured GFR (mL/min/1.73 m²)', 10, 120, 40, { step: 1, int: true });
  const T = panel(v, 'Serum creatinine after a sudden loss', { x: [0, 96], y: [0, 10], xlabel: 'hours after the loss', ylabel: 'serum creatinine (mg/dL)', weight: 1.6, height: 330 });
  const H = panel(v, 'Where it ends up: the steady state', { x: [0, 145], y: [0, 10], xlabel: 'clearance (mL/min)', ylabel: 'serum creatinine (mg/dL)', height: 330 });
  const A = panel(v, 'The 2021 equation against age', { x: [18, 87], y: [20, 145], xlabel: 'age (years)', ylabel: 'mL/min/1.73 m²', weight: 1.4, height: 330 });
  const B = panel(v, 'Estimated against measured, by age decade', { x: [50, 135], y: [50, 135], xlabel: 'measured GFR (iohexol)', ylabel: 'estimated GFR', height: 330 });
  const C = panel(v, 'Creatinine clearance ÷ measured GFR', { x: [5, 125], y: [0.8, 1.85], xlabel: 'measured GFR (mL/min/1.73 m²)', ylabel: 'ratio, median of each GFR band', weight: 1.4, height: 330 });
  const D = panel(v, 'Clearance against inulin, 171 patients', { x: [0.5, 3.5], y: [0.8, 1.8], xticks: SECRETION.markers.map((m, i) => [i + 1, ['creatinine', 'DTPA', 'dextran'][i]]), ylabel: 'clearance ÷ inulin clearance', height: 330 });
  const legend = legends(v); let say = '';
  v.render(() => {
    const m = mode.value; vis([before, lost, gen, water, read], m === 'loss'); vis([sex, scr, age, old], m === 'estimate'); vis([who, gfr], m === 'secretion');
    [T, H].forEach((s) => show(s, m === 'loss')); [A, B].forEach((s) => show(s, m === 'estimate')); [C, D].forEach((s) => show(s, m === 'secretion'));
    if (m === 'loss') {
      const CL0 = before.value, CL1 = (CL0 * (100 - lost.value)) / 100, G = gen.value, V = water.value, t = read.value;
      const K = M.suddenLoss({ V, G, CL0, CL1, hours: t }), top = Math.max(2, 1.15 * K.ss, 1.15 * K.at(96));
      legend([['accent', 'creatinine over time'], K.rise > 0.01 && ['green', 'the steady state ahead', { dash: true }], K.rise > 0.01 && ['muted', 'the start'], ['gold', 'the clock', { dot: true }], ['orange', 'steady state = made ÷ clearance']]);
      T.setView([0, 96], [0, top]); T.path(seq(0, 96, 192, (h) => [h, K.at(h)]), { color: 'accent', width: 2.5 });
      T.hline(K.ss, { color: 'green', dash: true, width: 2 }); T.hline(K.baseline, { color: 'muted', width: 1.5 }); T.vline(t, { color: 'gold', width: 1.5 }); T.dot(t, K.at(t), { color: 'gold', r: 6 });
      H.setView([0, 145], [0, top]); const x0 = Math.max(2, (100 * G) / top); H.path(seq(x0, 145, 143, (x) => [x, (100 * G) / x]), { color: 'orange', width: 2.5 });
      H.dot(CL0, K.baseline, { color: 'muted', r: 7, hollow: true }); H.dot(CL1, K.ss, { color: 'green', r: 7 }); H.dot(CL1, K.at(t), { color: 'gold', r: 6 });
      H.text('start', CL0, K.baseline, { dx: 0, dy: -12, size: 12, color: 'muted', align: 'center', plate: true });
      const way = (100 * (K.at(t) - K.baseline)) / Math.max(K.ss - K.baseline, 1e-9);
      say = lost.value === 0 ? `Nothing lost: creatinine stays at **${fixed(K.baseline, 2)} mg/dL**, with ${fixed(G, 2)} mg/min made and ${fixed(CL0, 0)} mL/min cleared.`
        : `Clearance ${fixed(CL0, 0)} → **${fixed(CL1, 1)} mL/min**: creatinine heads from ${fixed(K.baseline, 2)} to **${fixed(K.ss, 2)} mg/dL**, time constant ${hours(K.tau)}.
At ${t} h: **${fixed(K.at(t), 2)} mg/dL**, up ${fixed(K.percent, 0)}% (${fixed(K.rise, 2)} mg/dL), ${way > 99.5 ? 'over 99' : fixed(way, 0)}% of the way.
Time to +50%: ${hours(K.half)}; to +0.5 mg/dL: ${hours(K.absolute)}.`;
    } else if (m === 'estimate') {
      const female = sex.value === 'F', e = M.ckdepi2021({ scr: scr.value, age: age.value, female }), e9 = M.ckdepi2009({ scr: scr.value, age: age.value, female, black: false }), e9b = M.ckdepi2009({ scr: scr.value, age: age.value, female, black: true });
      const rows = NHANES.rows.filter((r) => r[2] === sex.value), pot = POTTEL[sex.value];
      legend([['accent', '2021 equation at this creatinine'], ['blue', `survey median, ${female ? 'women' : 'men'}`, { dot: true }], ['purple', 'measured, kidney donors', { dot: true }], ['teal', 'Congolese adults, measured', { dot: true }], old.value && ['red', '2009 equation, two race settings', { dash: true }], ['muted', 'estimate = measurement'], ['green', 'within ±30%', { area: true }], ['gold', 'your reading', { dot: true }]]);
      const low = M.ckdepi2021({ scr: scr.value, age: 87, female }), hiA = old.value ? M.ckdepi2009({ scr: scr.value, age: 18, female, black: true }) : M.ckdepi2021({ scr: scr.value, age: 18, female });
      A.setView([18, 87], [Math.min(55, low - 6), Math.max(145, hiA + 6)]);
      A.path(seq(18, 87, 69, (a) => [a, M.ckdepi2021({ scr: scr.value, age: a, female })]), { color: 'accent', width: 2.5 });
      if (old.value) { A.path(seq(18, 87, 69, (a) => [a, M.ckdepi2009({ scr: scr.value, age: a, female, black: false })]), { color: 'red', width: 1.8, dash: true }); A.path(seq(18, 87, 69, (a) => [a, M.ckdepi2009({ scr: scr.value, age: a, female, black: true })]), { color: 'red', width: 1.8, dash: [2, 3] }); }
      rows.forEach((r) => A.dot(r[0] + 3.8, r[7], { color: 'blue', r: 5 }));
      pot.forEach(([a, mean, sd]) => { A.line(a + 5, mean - sd, a + 5, mean + sd, { color: 'purple', width: 1.5 }); A.dot(a + 5, mean, { color: 'purple', r: 5 }); });
      CONGO.rows.forEach(([a, , med, q1, q3]) => { A.line(a + 6.2, q1, a + 6.2, q3, { color: 'teal', width: 1.5, alpha: 0.7 }); A.dot(a + 6.2, med, { color: 'teal', r: 4.5 }); });
      A.dot(age.value, e, { color: 'gold', r: 7 });
      B.poly([[50, 50 * 1.3], [135, 135 * 1.3], [135, 135 * 0.7], [50, 50 * 0.7]], { fill: 'green', fillAlpha: 0.16, stroke: false });
      B.path([[50, 50], [135, 135]], { color: 'muted', width: 2 }); CONGO.rows.forEach(([, , med, , , ecr]) => B.dot(med, ecr, { color: 'teal', r: 6 }));
      say = `${female ? 'Female' : 'Male'}, ${age.value} years, ${fixed(scr.value, 2)} mg/dL: **eGFR ${fixed(e, 0)} mL/min/1.73 m²**. ${old.value ? `The 2009 equation: ${fixed(e9, 0)}, or ${fixed(e9b, 0)} if recorded as Black.` : ''}
It is within ±30% of any measured GFR from ${fixed(e / 1.3, 0)} to ${fixed(e / 0.7, 0)}. An estimate, not medical advice.`;
    } else {
      const i = Number(who.value), c = SECRETION.cohorts[i], g = gfr.value, cols = ['accent', 'purple', 'teal'], use = c.bands.find((b) => g >= b[0] && g < b[1]);
      legend([['accent', 'kidney disease, 1693 people'], ['purple', 'transplant, 1461'], ['teal', 'potential donors, 464'], [cols[i], 'middle half of the chosen cohort', { area: true }], ['muted', 'no secretion: ratio 1', { dash: true }], ['gold', 'your GFR', { dot: true }], ['red', 'creatinine', { dot: true }], ['green', 'two markers only filtered', { dot: true }]]);
      const X0 = 5, X1 = 125; c.bands.forEach(([a, b, , , q1, q3]) => C.rect(Math.max(a, X0), q1, Math.min(b, X1), q3, { fill: cols[i], fillAlpha: 0.18, stroke: false }));
      C.hline(1, { color: 'muted', dash: true, width: 2 });
      // one level per published band; no line joins the bands, because nothing was measured between them
      SECRETION.cohorts.forEach((q, k) => q.bands.forEach(([a, b, , med]) => { const from = Math.max(a, X0), to = Math.min(b, X1), solid = Math.max(from, q.lower ?? from), o = { color: cols[k], width: k === i ? 4 : 2, alpha: k === i ? 1 : 0.6 }; C.line(solid, med, to, med, o); if (solid > from) C.line(from, med, solid, med, { ...o, width: 1.5, dash: true }); }));
      C.vline(g, { color: 'gold', width: 1.5 }); C.dot(g, use[3], { color: 'gold', r: 7 });
      SECRETION.markers.forEach(([, mean, sd], k) => { const col = k ? 'green' : 'red'; D.line(k + 1, mean - sd, k + 1, mean + sd, { color: col, width: 2 }); D.dot(k + 1, mean, { color: col, r: 7 }); }); D.hline(1, { color: 'muted', dash: true, width: 2 });
      const got = Math.round(use[3] * g), off = got - g, band = use[0] <= 0 ? `below ${use[1]}` : use[1] > 200 ? `${use[0]} and over` : `${use[0]}–${use[1] - 1}`;
      say = `${c.label}, GFR ${band} (n = ${use[2]}): median ratio **${fixed(use[3], 2)}**, middle half ${fixed(use[4], 2)}–${fixed(use[5], 2)}.
At the median, a true GFR of ${g} reads as a creatinine clearance of **${got}**${off ? `, ${Math.abs(off)} too ${off > 0 ? 'high' : 'low'}` : ', the same to the nearest unit'}.${c.lower && g < c.lower ? ` Three quarters of these donors lie above ${c.lower}.` : ''}`;
    }
  });
  v.readout(() => say);
}

/* ── 7.6 PAH: mass balance across the kidney ─────────────────────────────── */
export function pahViz(v) {
  const mode = v.select('show', [{ value: 'balance', label: 'the mass balance' }, { value: 'measured', label: 'the measured extraction' }], 'balance');
  const flow = v.slider('renal plasma flow (mL/min)', 100, 900, 600, { step: 10, int: true }), ext = v.slider('extraction in one pass', 0.3, 1, 0.9, { step: 0.01, decimals: 2 }), hct = v.slider('haematocrit', 0.2, 0.6, 0.42, { step: 0.01, decimals: 2 }), urine = v.slider('urine flow (mL/min)', 0.5, 6, 1, { step: 0.1, decimals: 1 });
  const which = v.select('measurement', EXTRACTION.rows.map((r, i) => ({ value: String(i), label: i ? 'after dapagliflozin' : 'hyperglycaemic clamp' })), '0'), guess = v.slider('extraction you assume', 0.5, 1, 0.9, { step: 0.01, decimals: 2 });
  const W = v.stage({ title: 'One pass: in by the artery, out by vein and ureter', x: [0, 100], y: [0, 52], axes: false, height: 330, minWidth: 600, weight: 2 });
  const P = panel(v, 'What the clearance tells you', { x: [0, 900], y: [0, 900], xlabel: 'true renal plasma flow (mL/min)', ylabel: 'mL/min', height: 330 });
  const E = panel(v, 'Extraction as measured', { x: [0.4, 4.6], y: [0.3, 1.05], xticks: [[1, 'clamp'], [2, '+ acid'], [3, 'drug'], [4, '+ acid']], ylabel: 'extraction ratio', weight: 1.3, height: 330 });
  const F = panel(v, 'The error of assuming instead of measuring', { x: [0.3, 1], y: [-10, 120], xlabel: 'true extraction ratio', ylabel: 'error of the reported flow (%)', height: 330 });
  const legend = legends(v); let say = '';
  v.render(() => {
    const m = mode.value === 'balance'; vis([flow, ext, hct, urine], m); vis([which, guess], !m); [W, P].forEach((s) => show(s, m)); [E, F].forEach((s) => show(s, !m));
    if (m) {
      const R = flow.value, Eo = ext.value, b = M.extractionBalance({ RPF: R, E: Eo, urine: urine.value, Hct: hct.value, assumed: 0.9 });
      legend([['accent', 'PAH: paler means less'], ['ink', 'true plasma flow'], ['green', 'clearance of PAH'], ['red', 'blood flow'], ['gold', 'this setting', { dot: true }]]);
      const nar = W.width < 430, k0 = nar ? 41 : 36, k1 = nar ? 73 : 64, size = nar ? 12 : 13; // both kidneys as one box; every label has a row of its own
      W.rect(2, 28, k0, 36, { fill: 'accent', fillAlpha: 0.75, stroke: false }); W.rect(2, 13, k0, 21, { fill: 'accent', fillAlpha: 0.08 + 0.67 * (1 - Eo), stroke: false });
      W.rect(nar ? 56 : 47, nar ? 6 : 2, nar ? 62 : 52, 10, { fill: 'accent', fillAlpha: 0.9, stroke: false });
      W.rect(k0, 10, k1, 39, { fill: 'muted', fillAlpha: 0.3, color: 'muted', width: 2, radius: 22 });
      W.arrow(8, 25.8, 20, 25.8, { color: 'muted', width: 2.5, head: 9 }); W.arrow(20, 10.5, 8, 10.5, { color: 'muted', width: 2.5, head: 9 });
      W.text(`clearance ${fixed(b.clearance, 0)} mL/min`, 98, 47, { size: size + 1, color: 'green', align: 'right' });
      W.text(nar ? `plasma ${fixed(R, 0)} mL/min` : `artery: ${fixed(R, 0)} mL of plasma a minute, 0.02 mg PAH per mL`, 2, nar ? 47 : 41, { size, color: 'ink' });
      W.text(`vein: ${fixed(100 * (1 - Eo), 0)}% ${nar ? 'left' : 'of the PAH left'}`, 2, 3, { size, color: 'ink' }); W.text(`${nar ? '' : 'ureter: '}${fixed(b.removed, 1)} mg/min in ${fixed(urine.value, 1)} mL`, nar ? 98 : 54, 3, { size, color: 'green', align: nar ? 'right' : 'left' });
      W.text('kidneys', (k0 + k1) / 2, 27, { size: 14, color: 'ink', align: 'center' }); W.text(`extract ${fixed(100 * Eo, 0)}%`, (k0 + k1) / 2, 20, { size, color: 'ink', align: 'center' });
      const topP = Math.max(1000, 1.08 * 900 / (1 - hct.value)); P.setView([0, 900], [0, topP]); P.setLabels(undefined, 'mL/min');
      P.path([[0, 0], [900, 900]], { color: 'ink', width: 2 }); P.path([[0, 0], [900, 900 * Eo]], { color: 'green', width: 2.5 });
      P.path([[0, 0], [900, 900 / (1 - hct.value)]], { color: 'red', width: 2 }); P.dot(R, b.clearance, { color: 'gold', r: 7 }); P.dot(R, b.blood, { color: 'red', r: 5 });
      const low = 100 * (1 - Eo), off = Math.round(b.error);
      say = `The urine takes ${fixed(b.removed, 1)} mg/min (${fixed(b.urineConc, 1)} mg/mL). Clearance **${fixed(b.clearance, 0)} mL/min**, ${low < 0.5 ? 'equal to' : `**${fixed(low, 0)}% below**`} the true plasma flow of ${fixed(R, 0)}.
Divided by an assumed 0.90: ${fixed(b.inferred, 0)}, ${off ? `${Math.abs(off)}% too ${off > 0 ? 'high' : 'low'}` : 'the true flow'}.
Blood flow at haematocrit ${fixed(hct.value, 2)}: ${fixed(b.blood, 0)} mL/min.`;
    } else {
      const r = EXTRACTION.rows[Number(which.value)], g = guess.value, pts = [[1, EXTRACTION.rows[0][2], EXTRACTION.rows[0][3]], [2, EXTRACTION.rows[0][4], EXTRACTION.rows[0][5]], [3, EXTRACTION.rows[1][2], EXTRACTION.rows[1][3]], [4, EXTRACTION.rows[1][4], EXTRACTION.rows[1][5]]];
      legend([['purple', 'as measured, mean ± SD', { dot: true }], ['green', 'after acidifying the urine', { dot: true }], ['muted', 'nominal 0.92', { dash: true }], ['red', 'error of the reported flow'], ['gold', 'the chosen measurement', { dot: true }]]);
      E.hline(EXTRACTION.nominal, { color: 'muted', dash: true, width: 2 });
      pts.forEach(([x, mean, sd]) => { const col = x % 2 ? 'purple' : 'green'; E.line(x, mean - sd, x, mean + sd, { color: col, width: 2 }); E.dot(x, mean, { color: col, r: 7 }); });
      E.dot(Number(which.value) * 2 + 1, r[2], { color: 'gold', r: 11, hollow: true });
      const lo = 100 * (0.3 / g - 1), hi = 100 * (1 / g - 1); F.setView([0.3, 1], [lo - 0.08 * (hi - lo), hi + 0.12 * (hi - lo)]); F.hline(0, { color: 'muted', width: 1.5 });
      F.path(seq(0.3, 1, 70, (x) => [x, (100 * (x / g - 1))]), { color: 'red', width: 2.5 });
      F.dot(r[2], 100 * (r[2] / g - 1), { color: 'gold', r: 7 }); F.dot(r[4], 100 * (r[4] / g - 1), { color: 'green', r: 6 });
      const err = Math.round(100 * (r[2] / g - 1)), q = EXTRACTION.erpf[Number(which.value)];
      say = `Extraction **${fixed(r[2], 2)} ± ${fixed(r[3], 2)}** (n = ${r[1]}); ${fixed(r[4], 2)} ± ${fixed(r[5], 2)} once the urine was acidified.
Assume ${fixed(g, 2)} for the untreated urine and the flow comes out **${err ? `${Math.abs(err)}% too ${err > 0 ? 'high' : 'low'}` : 'right'}**.
Published effective flow in this group: ${q.before[0]} ± ${q.before[1]}, with acid ${q.after[0]} ± ${q.after[1]} mL/min.`;
    }
  });
  v.readout(() => say);
}

/* ── 7.7 filtration fraction: two resistances with oncotic feedback ──────── */
const BASE = M.fitNephron({ Pgc: 45, Qa: 80 });
export function fractionViz(v) {
  const mode = v.select('show', [{ value: 'squeeze', label: 'squeeze an arteriole' }, { value: 'people', label: 'what people measured' }], 'squeeze');
  const eff = v.slider('efferent resistance × ', 0.5, 8, 1, { step: 0.05, decimals: 2 }), aff = v.slider('afferent resistance × ', 0.5, 3, 1, { step: 0.05, decimals: 2 }), feed = v.toggle('let the protein concentrate along the capillary', true);
  const trial = v.select('trial', TRIALS.map((t, i) => ({ value: String(i), label: ['empagliflozin + linagliptin', 'metformin + insulin', 'aliskiren', 'empagliflozin, type 1', 'healthy'][i] })), '0');
  const N = v.stage({ title: 'A model of one rat nephron: two resistances and a leaking capillary', x: [0, 100], y: [0, 56], axes: false, height: 330, minWidth: 600, weight: 2 });
  const S = panel(v, 'Filtration and filtration fraction', { x: [0.5, 8], y: [0, 36], xlabel: 'efferent resistance (× baseline)', ylabel: 'filtered by one nephron (nL/min)', height: 330 });
  const G = panel(v, 'Filtration rate against plasma flow', { x: [500, 720], y: [90, 190], xlabel: 'renal plasma flow (mL/min)', ylabel: 'GFR (mL/min)', weight: 1.5, height: 330 });
  const R = panel(v, 'Estimated change of resistance: Ott 2021 only', { x: [0.4, 4.6], y: [-1000, 1150], xticks: [[1, 'afferent'], [2, 'efferent'], [3, 'afferent'], [4, 'efferent']], ylabel: 'after 12 weeks (dyn·s/cm⁵)', height: 330 });
  const legend = legends(v), sweep = memo((a, fb) => seq(0.5, 8, 44, (x) => { const r = M.nephron({ Ra: BASE.Ra * a, Re: BASE.Re * x, feedback: fb, n: 60 }); return [x, r.SNGFR, r.FF]; })); let say = '';
  v.render(() => {
    const m = mode.value === 'squeeze'; vis([eff, aff, feed], m); vis([trial], !m); [N, S].forEach((s) => show(s, m)); [G, R].forEach((s) => show(s, !m));
    if (m) {
      const fb = feed.value, cur = M.nephron({ Ra: BASE.Ra * aff.value, Re: BASE.Re * eff.value, feedback: fb, n: 240 }), line = sweep(`${aff.value}|${fb}`, aff.value, fb);
      const peak = line.reduce((b, r) => (r[1] > b[1] ? r : b), line[0]), top = Math.max(36, 1.15 * peak[1]);
      legend([['orange', 'afferent arteriole'], ['purple', 'efferent arteriole'], ['accent', 'filtration'], ['teal', 'filtration fraction, teal scale'], ['green', 'protein in the capillary'], ['gold', 'this setting', { dot: true }], fb && ['accent', 'the peak of filtration', { dot: true }]]);
      const wide = (x) => Math.max(1.4, 7 / Math.sqrt(x)); // thinner vessel = more resistance
      const nar = N.width < 430, cy = nar ? 26 : 26, rad = nar ? 13 : 15;
      N.rect(4, cy - wide(aff.value) / 2, 34, cy + wide(aff.value) / 2, { fill: 'orange', fillAlpha: 0.75, stroke: false });
      N.rect(66, cy - wide(eff.value) / 2, 94, cy + wide(eff.value) / 2, { fill: 'purple', fillAlpha: 0.75, stroke: false });
      N.circle(50, cy, rad, { fill: 'accent', fillAlpha: 0.2, color: 'accent', width: 2 });
      const prot = fb ? `protein 5.5 → ${fixed(cur.Cend, 2)} g/dL` : 'protein held at 5.5 g/dL';
      const onc = fb ? `oncotic ${fixed(M.oncotic(5.5), 0)} → ${fixed(M.oncotic(cur.Cend), 0)} mmHg` : `oncotic ${fixed(M.oncotic(5.5), 0)} mmHg throughout`;
      const top0 = cy - rad - 2, len = Math.min(nar ? 5.5 : 7, (cur.SNGFR / 30) * (nar ? 5.5 : 7));
      for (let k = 0; k < 7; k++) { const x = 38 + 4 * k; if (len > 0.3) N.arrow(x, top0, x, top0 - len, { color: 'accent', width: 2, head: 6 }); }
      N.text(`afferent ×${fixed(aff.value, 2)}`, 4, nar ? 36 : 33, { size: 13, color: 'orange' }); N.text(`efferent ×${fixed(eff.value, 2)}`, 94, nar ? 36 : 33, { size: 13, color: 'purple', align: 'right' });
      N.text(`glomerular pressure ${fixed(cur.Pgc, 1)} mmHg`, 50, nar ? 50 : 45, { size: nar ? 12 : 14, color: 'ink', align: 'center' });
      if (nar) { // rows above and below the picture, so nothing runs off a narrow screen
        N.text(prot, 50, 46.5, { size: 12, color: 'green', align: 'center' }); N.text(onc, 50, 43, { size: 12, color: 'green', align: 'center' });
        N.text(`plasma in ${fixed(cur.Qa, 1)} nL/min`, 50, 2.5, { size: 12, color: 'ink', align: 'center' });
      } else {
        N.text('into Bowman’s space', 66, 5, { size: 12, color: 'muted', align: 'left' });
        N.text(`plasma in ${fixed(cur.Qa, 1)} nL/min`, 20, 19, { size: 12, color: 'ink', align: 'center' });
        N.text(prot, 80, 19, { size: 12, color: 'green', align: 'center' }); N.text(onc, 80, 13, { size: 12, color: 'green', align: 'center' });
      }
      S.setView([0.5, 8], [0, top]); S.path(line.map((r) => [r[0], r[1]]), { color: 'accent', width: 2.5 }); S.path(line.map((r) => [r[0], r[2] * 100 * (top / 100)]), { color: 'teal', width: 2.5 });
      [0.2, 0.4, 0.6, 0.8].forEach((f) => { if (f * top <= top) { S.line(7.62, f * top, 7.82, f * top, { color: 'teal', width: 2 }); S.text(fixed(f, 1), 7.57, f * top, { size: 11, color: 'teal', align: 'right', baseline: 'middle', plate: true }); } });
      S.vline(eff.value, { color: 'gold', width: 1.5 }); S.dot(eff.value, cur.SNGFR, { color: 'gold', r: 6 }); S.dot(eff.value, cur.FF * top, { color: 'teal', r: 5, hollow: true });
      if (fb) S.dot(peak[0], peak[1], { color: 'accent', r: 7, hollow: true });
      const step = line[1][0] - line[0][0], side = eff.value < peak[0] - step ? 'below' : eff.value > peak[0] + step ? 'past' : 'at', pi = M.oncotic(5.5);
      say = `Glomerular pressure **${fixed(cur.Pgc, 1)} mmHg**, plasma in ${fixed(cur.Qa, 1)}, filtered **${fixed(cur.SNGFR, 1)} nL/min**, fraction **${fixed(cur.FF, 2)}**.
${fb ? `Filtration peaks near efferent ×${fixed(peak[0], 1)} (${fixed(peak[1], 1)} nL/min); you are ${side} the peak.` : `Protein held fixed: no peak. At ×8 the fraction would reach ${fixed(line[line.length - 1][2], 2)}.`}
${cur.SNGFR === 0 ? `Nothing is filtered: ${fixed(cur.Pgc, 1)} − 13 = ${fixed(cur.dP, 1)} mmHg does not exceed the plasma’s oncotic ${fixed(pi, 1)}.` : cur.equilibrium != null ? `Filtration stops ${fixed(100 * cur.equilibrium, 0)}% of the way along, where the oncotic pressure has caught up.` : `${fixed(cur.netEnd, 1)} mmHg of filtering pressure is left at the far end.`}`;
    } else {
      const t = TRIALS[Number(trial.value)], has = (q) => q && q[0] != null && q[1] != null;
      legend([['muted', 'constant filtration fraction (FF)', { dash: true }], ['blue', 'before, or untreated', { dot: true }], ['green', 'after treatment', { dot: true }], ['gold', 'the chosen group', { dot: true }], ['orange', 'afferent', { area: true }], ['purple', 'efferent', { area: true }], ['ink', '± SD between people']]);
      const X0 = 500, X1 = 720, Y0 = 90, Y1 = 190; G.setView([X0, X1], [Y0, Y1]);
      [0.15, 0.2, 0.25, 0.3].forEach((f) => { G.path([[X0, X0 * f], [X1, X1 * f]], { color: 'muted', dash: true, width: 1.5 }); const edge = X1 * f <= Y1 ? [X1 - 4, X1 * f, -6] : [Y1 / f - 4, Y1 - 4, 0]; G.text(`FF ${fixed(f, 2)}`, edge[0], edge[1], { size: 11, color: 'muted', align: 'right', dy: edge[2], plate: true }); });
      TRIALS.forEach((q, i) => { const chosen = i === Number(trial.value); if (!q.RPF || q.RPF[0] == null) { const x = X0 + 6; G.dot(x, q.GFR[0], { color: 'blue', r: chosen ? 8 : 5, hollow: true }); if (chosen) G.dot(x, q.GFR[0], { color: 'gold', r: 12, hollow: true }); if (q.GFR[1] != null) { G.arrow(x, q.GFR[0], x, q.GFR[1], { color: chosen ? 'gold' : 'muted', width: chosen ? 3 : 1.5, head: 9 }); G.dot(x, q.GFR[1], { color: 'green', r: chosen ? 7 : 4, hollow: true }); } if (chosen) G.text('no plasma flow reported', x + 5, (q.GFR[0] + q.GFR[1]) / 2, { size: 11, color: 'ink', plate: true, align: 'left' }); return; }
        const a = [q.RPF[0], q.GFR[0]]; G.dot(...a, { color: 'blue', r: chosen ? 8 : 5 }); if (chosen) G.dot(...a, { color: 'gold', r: 12, hollow: true }); if (has(q.RPF) && has(q.GFR)) { const b = [q.RPF[1], q.GFR[1]]; G.arrow(...a, ...b, { color: chosen ? 'gold' : 'muted', width: chosen ? 3 : 1.5, head: 9 }); G.dot(...b, { color: 'green', r: chosen ? 7 : 4 }); } else if (chosen) G.text('one measurement', a[0], a[1], { size: 11, color: 'ink', dy: -16, plate: true, align: 'center' }); });
      const pick = Number(trial.value); R.hline(0, { color: 'muted', width: 1.5 }); R.vline(2.5, { color: 'muted', width: 1 });
      [0, 1].forEach((k) => { const on = k === pick, short = R.width < 430; R.text(k ? (short ? 'metf. + insulin' : 'metformin + insulin') : (short ? 'empa. + lina.' : 'empagliflozin + linagliptin'), 1.5 + 2 * k, 960, { size: 12, color: on ? 'ink' : 'muted', align: 'center' });
        ['RA', 'RE'].forEach((key, j) => { const [d, sd] = TRIALS[k].change[key], x = 1 + 2 * k + j, col = j ? 'purple' : 'orange'; R.rect(x - 0.3, Math.min(0, d), x + 0.3, Math.max(0, d), { fill: col, fillAlpha: on ? 0.75 : 0.2, color: col }); R.line(x, d - sd, x, d + sd, { color: 'ink', width: 1.5, alpha: on ? 1 : 0.4 }); }); });
      const to = (a, d = 0) => `${fixed(a[0], d)}${a[1] != null ? ` → **${fixed(a[1], d)}**` : ''}`, ch = t.change.RA && t.change;
      say = `${t.label}, ${t.what} (${t.src}): GFR ${to(t.GFR)}${t.RPF ? `, plasma flow ${to(t.RPF)}` : ''} mL/min.
${t.FF ? `Filtration fraction ${to(t.FF, 3)}, as published.` : t.RPF ? `Filtration fraction ${fixed(t.GFR[0] / t.RPF[0], 3)}, computed here from the two means.` : 'The abstract gives no plasma flow and no fraction.'}
${ch ? `Estimated resistance change: afferent ${fixed(ch.RA[0], 0)} ± ${ch.RA[1]}, efferent ${fixed(ch.RE[0], 0)} ± ${ch.RE[1]}.` : 'No arteriolar resistances in this source: the bars are from another study.'}`;
    }
  });
  v.readout(() => say);
}

/* ── 7.8 transport maximum, threshold and splay ──────────────────────────── */
export function glucoseViz(v) {
  const mode = v.select('show', [{ value: 'titrate', label: 'titrate the glucose' }, { value: 'apart', label: 'tell the two causes apart' }, { value: 'drug', label: 'diabetes and the drug' }], 'titrate');
  const bg = v.slider('plasma glucose (mg/dL)', 40, 700, 300, { step: 5, int: true }), gfr = v.slider('GFR (mL/min)', 40, 180, 125, { step: 5, int: true }), tm = v.slider('transport maximum (mg/min)', 100, 600, 375, { step: 5, int: true });
  const kind = v.select('cause of the splay', [{ value: 'ideal', label: 'none' }, { value: 'nephrons', label: 'nephrons differ' }, { value: 'carrier', label: 'a gradual carrier' }], 'nephrons');
  const cv = v.slider('spread of load ÷ capacity (coefficient of variation)', 0, 0.5, 0.25, { step: 0.01, decimals: 2 }), km = v.slider('half-saturation of the carrier (mg/dL)', 10, 200, 60, { step: 5, int: true });
  const cv2 = v.slider('spread of load ÷ capacity', 0.05, 0.5, 0.25, { step: 0.01, decimals: 2 }), far = v.slider('read at plasma glucose (mg/dL)', 100, 900, 500, { step: 10, int: true });
  const group = v.select('group', [{ value: '0', label: 'healthy' }, { value: '1', label: 'type 2 diabetes' }], '1'), rtg = v.slider('threshold used in the model (mg/dL)', 20, 260, 196, { step: 2, int: true });
  const T = panel(v, 'Filtered, reabsorbed, excreted', { x: [0, 700], y: [0, 900], xlabel: 'plasma glucose (mg/dL)', ylabel: 'mg/min', weight: 1.6, height: 330 });
  const N = panel(v, 'Where the splay comes from', { x: [0, 2.2], y: [0, 2.6], xlabel: 'this nephron’s load ÷ its capacity', ylabel: 'share of the kidney’s capacity', height: 330 });
  const A = panel(v, 'Two causes, one apparent threshold', { x: [0, 900], y: [0, 500], xlabel: 'plasma glucose (mg/dL)', ylabel: 'glucose excreted (mg/min)', weight: 1.6, height: 330 });
  const B = panel(v, 'The part of the maximum left unused', { x: [0, 900], y: [0, 120], xlabel: 'plasma glucose (mg/dL)', ylabel: 'maximum − reabsorption (mg/min)', height: 330 });
  const K = panel(v, 'Maxima measured in disease, 1967', { x: [0, 62], y: [0, 300], xlabel: 'GFR (mL/min/1.73 m²)', ylabel: 'transport maximum (mg/min)', height: 330 });
  const D = panel(v, 'Transport maximum, before and after', { x: [0.6, 2.95], y: [0, 680], xticks: [[1, 'before'], [2, 'after']], ylabel: 'transport maximum (mg/min)', height: 330 });
  const U = panel(v, 'Glucose lost a day, by threshold', { x: [10, 270], y: [0, 500], xlabel: 'renal threshold for glucose (mg/dL)', ylabel: 'grams a day', weight: 1.6, height: 330 });
  const legend = legends(v); let say = '';
  const curve = memo((o, max) => seq(0, max, 140, (x) => { const t = M.titrate({ ...o, BG: x }); return [x, t.load, t.reab, t.excreted]; }));
  const match = memo((cvv) => { const target = M.threshold({ kind: 'nephrons', cv: cvv }); let lo = 1, hi = 400; for (let i = 0; i < 40; i++) { const mid = 0.5 * (lo + hi), th = M.threshold({ kind: 'carrier', Km: mid }); if (th == null || th > target) lo = mid; else hi = mid; } return { Km: 0.5 * (lo + hi), target }; });
  v.render(() => {
    const m = mode.value; vis([bg, gfr, tm, kind], m === 'titrate'); vis([cv], m === 'titrate' && kind.value === 'nephrons'); vis([km], m === 'titrate' && kind.value === 'carrier'); vis([cv2, far], m === 'apart'); vis([group, rtg], m === 'drug');
    [T, N].forEach((s) => show(s, m === 'titrate')); [A, B, K].forEach((s) => show(s, m === 'apart')); [D, U].forEach((s) => show(s, m === 'drug'));
    if (m === 'titrate') {
      const o = { GFR: gfr.value / 100, Tm: tm.value, kind: kind.value, cv: cv.value, Km: km.value }, rows = curve(JSON.stringify(o), o, 700), now = M.titrate({ ...o, BG: bg.value });
      const ideal = M.idealThreshold(o.Tm, o.GFR), app = M.threshold(o), top = Math.max(300, 1.1 * o.GFR * 700);
      legend([['accent', 'filtered'], ['green', 'reabsorbed'], ['red', 'excreted'], ['muted', 'no splay', { dash: true }], ['gold', 'this plasma glucose', { dot: true }], o.kind !== 'carrier' && ['ink', 'spread of the nephrons'], o.kind === 'nephrons' && cv.value > 0 && o.GFR * bg.value > o.Tm / 1.9 && ['purple', 'nephrons that spill', { area: true }]]);
      T.setView([0, 700], [0, top]); T.path(rows.map((r) => [r[0], r[1]]), { color: 'accent', width: 2.5 });
      T.path(seq(0, 700, 140, (x) => [x, Math.min(o.GFR * x, o.Tm)]), { color: 'muted', dash: true, width: 2 });
      T.path(rows.map((r) => [r[0], r[2]]), { color: 'green', width: 2.5 }); T.path(rows.map((r) => [r[0], r[3]]), { color: 'red', width: 2.5 });
      T.vline(bg.value, { color: 'gold', width: 1.5 }); T.dot(bg.value, now.excreted, { color: 'gold', r: 6 });
      if (app != null && app < 700) T.dot(app, 1, { color: 'red', r: 6, hollow: true });
      if (o.kind !== 'carrier') {
        const s = Math.sqrt(Math.log(1 + Math.max(cv.value, 1e-6) ** 2)), mu = -0.5 * s * s, f = (x) => (x <= 0 ? 0 : Math.exp(-((Math.log(x) - mu) ** 2) / (2 * s * s)) / (x * s * Math.sqrt(2 * Math.PI)));
        const u = (o.GFR * bg.value) / o.Tm, cut = u > 0 ? 1 / u : Infinity;
        N.setView([0, 2.2], [0, Math.max(2.6, cv.value < 0.12 ? 4 : 2.6)]);
        const spread = o.kind === 'nephrons' && cv.value > 0;
        if (spread) { N.path(seq(0.001, 2.2, 160, (x) => [x, f(x)]), { color: 'ink', width: 2.5 }); if (cut < 1.9) N.poly([[cut, 0], ...seq(cut, 2.2, 60, (x) => [x, f(x)]), [2.2, 0]], { fill: 'purple', fillAlpha: 0.4, stroke: false }); }
        else { N.line(1, 0, 1, 2.2, { color: 'ink', width: 4 }); N.text('every nephron alike', 1.1, 2.3, { size: 12, color: 'ink', plate: true }); }
        N.vline(1, { color: 'muted', dash: true, width: 1.5 }); if (spread && cut < 1.6) N.text('these spill', cut + 0.05, 1.9, { size: 12, color: 'purple', plate: true });
      } else { N.setView([0, 2.2], [0, 1.15]); N.path(seq(0, 2.2, 80, (x) => [x, x / ((o.Km * o.GFR) / o.Tm + x)]), { color: 'green', width: 2.5 }); N.vline(1, { color: 'muted', dash: true, width: 1.5 }); N.text('one carrier, filling up gradually', 1.08, 1.05, { size: 12, color: 'green', plate: true }); }
      N.setLabels('load ÷ capacity of the kidney', o.kind === 'carrier' ? 'share of the maximum reabsorbed' : 'share of the kidney’s capacity');
      const seen = app != null && app <= 700;
      say = `Filtered **${fixed(now.load, 0)} mg/min**, reabsorbed ${fixed(now.reab, 0)}, excreted **${fixed(now.excreted, 0)}** (${fixed(M.perDay(now.excreted), 0)} g a day at this rate).
${ideal > 700 ? `The load stays below the maximum on this whole chart (it would take ${fixed(ideal, 0)} mg/dL).` : `The load reaches the maximum at ${fixed(ideal, 0)} mg/dL.`}
${!seen ? 'The spill stays under 1 mg/min on this whole chart.' : ideal - app > 0.5 ? `The spill passes 1 mg/min at **${fixed(app, 0)} mg/dL**, ${ideal > 700 ? 'far below that' : `${Math.round(ideal) - Math.round(app)} earlier`}: the splay.` : `No splay: the spill passes 1 mg/min at ${fixed(app, 0)} mg/dL, just past that corner.`}`;
    } else if (m === 'apart') {
      const cvv = cv2.value, fit = match(String(cvv), cvv), A1 = { kind: 'nephrons', cv: cvv }, A2 = { kind: 'carrier', Km: fit.Km }, max = 900;
      const r1 = curve(`n${cvv}`, A1, max), r2 = curve(`c${fit.Km}`, A2, max), x = far.value, t1 = M.titrate({ ...A1, BG: x }), t2 = M.titrate({ ...A2, BG: x }), Tm = 375;
      legend([['purple', 'nephrons differ'], ['orange', 'a gradual carrier'], ['muted', 'no splay; normal ratio', { dash: true }], ['gold', 'your reading'], ['teal', '18 titrations in kidney disease', { dot: true }], ['red', 'splay grew here', { area: true }]]);
      A.setView([0, max], [0, Math.max(200, 1.1 * (1.25 * max - Tm))]);
      A.path(seq(0, max, 120, (q) => [q, Math.max(0, 1.25 * q - Tm)]), { color: 'muted', dash: true, width: 2 });
      A.path(r1.map((r) => [r[0], r[3]]), { color: 'purple', width: 2.5 }); A.path(r2.map((r) => [r[0], r[3]]), { color: 'orange', width: 2.5 });
      A.vline(x, { color: 'gold', width: 1.5 });
      const left = Math.min(Math.floor(fit.target / 10) * 10, Math.floor(x / 10) * 10), keep = (rows) => rows.filter((r) => r[0] >= left), hiB = Math.max(Tm - t1.reab, Tm - t2.reab, ...keep(r1).map((r) => Tm - r[2]), ...keep(r2).map((r) => Tm - r[2]));
      B.setView([left, max], [0, 1.1 * hiB]); B.setLabels(`plasma glucose (mg/dL), from ${left}`);
      B.path(keep(r1).map((r) => [r[0], Tm - r[2]]), { color: 'purple', width: 2.5 }); B.path(keep(r2).map((r) => [r[0], Tm - r[2]]), { color: 'orange', width: 2.5 });
      B.vline(x, { color: 'gold', width: 1.5 }); B.dot(x, Tm - t1.reab, { color: 'purple', r: 6 }); B.dot(x, Tm - t2.reab, { color: 'orange', r: 6 });
      K.rect(0, 0, 15, 300, { fill: 'red', fillAlpha: 0.14, stroke: false }); K.path([[0, 0], [62, 62 * 2.86]], { color: 'muted', dash: true, width: 2 }); K.text('normal ratio, 375 ÷ 131', 61, 62 * 2.86, { size: 11, color: 'muted', align: 'right', dy: -6, plate: true });
      RIESELBACH.forEach(([, G2, T2]) => K.dot(G2, T2, { color: 'teal', r: 5 }));
      const spills = Math.max(t1.excreted, t2.excreted) >= 1, waste = [Tm - t2.reab, Tm - t1.reab];
      say = `Both pass 1 mg/min at **${fixed(fit.target, 0)} mg/dL** (half-saturation of the carrier: ${fixed(fit.Km, 0)} mg/dL).
${!spills ? `At ${x} mg/dL neither spills 1 mg/min yet: read above ${fixed(fit.target, 0)}.` : `At ${x} mg/dL the carrier spills **${fixed(t2.excreted, 0)} mg/min**, the unequal nephrons **${fixed(t1.excreted, 0)}**. ${waste[0] - waste[1] > 1 ? `The carrier leaves ${fixed(waste[0], 0)} mg/min of its maximum unused, the nephrons ${fixed(waste[1], 0)}.` : 'Too close to tell apart here.'}`}`;
    } else {
      const g = SGLT2.defronzo[Number(group.value)], p = SGLT2.polidori, mgfr = 1.25, uge = M.perDay(M.polidori({ BG: 200, RTG: rtg.value, GFR: mgfr }));
      legend([['blue', 'before', { dot: true }], ['green', 'after dapagliflozin'], ['orange', 'after insulin, 12 patients'], ['purple', 'thresholds of other groups', { dot: true }], ['muted', 'normal mean in men', { dash: true }], ['accent', 'threshold model'], ['red', 'collected on the drug', { area: true }], ['gold', 'your threshold', { dot: true }]]);
      FARBER.diabetic.forEach(([, a, b]) => { D.path([[1, a], [2, b]], { color: 'orange', width: 1.4, alpha: 0.8 }); D.dot(1, a, { color: 'blue', r: 3 }); });
      SGLT2.defronzo.forEach((q, i) => { const chosen = i === Number(group.value); D.path([[1, q.Tm[0]], [2, q.Tm[1]]], { color: 'green', width: chosen ? 4 : 2 }); D.dot(1, q.Tm[0], { color: 'blue', r: chosen ? 8 : 5 }); D.dot(2, q.Tm[1], { color: 'green', r: chosen ? 8 : 5 }); D.text(q.group, 2.06, q.Tm[1], { size: 11, color: 'ink', dy: i ? -9 : 13, plate: true }); });
      D.hline(FARBER.smith.M.Tm[0], { color: 'muted', dash: true, width: 1.5 });
      U.setView([10, 270], [0, 500]); U.rect(10, SGLT2.urine[0], 270, SGLT2.urine[1], { fill: 'red', fillAlpha: 0.25, stroke: false });
      U.path(seq(10, 270, 130, (x) => [x, M.perDay(M.polidori({ BG: 200, RTG: x, GFR: mgfr }))]), { color: 'accent', width: 2.5 });
      [[g.thr[0], 'blue'], [g.thr[1], 'green'], ...p.map(([, , mean]) => [mean, 'purple']), [SGLT2.osaki[1][2], 'purple']].forEach(([x, col]) => { if (x >= 10 && x <= 270) { U.line(x, 0, x, 40, { color: col, width: 3 }); U.dot(x, M.perDay(M.polidori({ BG: 200, RTG: x, GFR: mgfr })), { color: col, r: 5 }); } });
      U.dot(rtg.value, uge, { color: 'gold', r: 8, hollow: true }); U.vline(rtg.value, { color: 'gold', width: 1.5 });
      const [u0, u1] = SGLT2.urine;
      say = `${g.group[0].toUpperCase() + g.group.slice(1)}, 7 days on dapagliflozin: maximum ${g.Tm[0]} → **${g.Tm[1]} mg/min**, threshold ${g.thr[0]} → **${g.thr[1]} mg/dL**.
Model at glucose 200, threshold ${rtg.value} mg/dL: ${uge === 0 ? '**nothing is lost**' : `**${fixed(uge, 0)} g a day**`}, ${uge > u1 ? `${fixed(uge / u1, 1)} to ${fixed(uge / u0, 1)} times the` : uge >= u0 ? 'inside the' : 'less than the'} ${u0}–${u1} g collected on such drugs.`;
    }
  });
  v.readout(() => say);
}
