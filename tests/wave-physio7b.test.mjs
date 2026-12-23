import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/physio/ch07b.model.shared.js';
import * as D from '../content/physio/ch07b.data.shared.js';
import * as V from '../content/physio/ch07b.viz.js';
import chapter from '../content/physio/ch07-b.js';

const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''}: ${a} vs ${b} (±${e})`);
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')]));
const says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} should say "${p}"`));

/* ── 7.5 ─────────────────────────────────────────────────────────────────── */

test('7.5 the 2021 equation reproduces the survey medians computed outside this file', () => {
  // eGFR is monotone in creatinine at a fixed age and sex, so the median creatinine of a band maps
  // to about the median eGFR. The medians in the data file were computed in Python from the raw
  // NHANES records; this is an independent implementation of the published coefficients.
  for (const [lo, hi, sex, , scr, , , egfr] of D.NHANES.rows) {
    const got = M.ckdepi2021({ scr, age: hi == null ? 75 : (lo + hi) / 2, female: sex === 'F' });
    near(got, egfr, 5, `NHANES ${lo}-${hi} ${sex}`);
  }
  assert.ok(D.NHANES.rows.filter((r) => r[0] === 70).every((r) => r[1] === null), 'the last band is 70 and over, not a decade'); says('7.5', '70 and over', 'records every age from 80 up as 80');
  // the two branches meet at Scr = kappa, and the equation falls with creatinine and with age
  for (const female of [true, false]) {
    const k = female ? 0.7 : 0.9;
    near(M.ckdepi2021({ scr: k - 1e-9, age: 40, female }), M.ckdepi2021({ scr: k + 1e-9, age: 40, female }), 1e-5, 'continuity at kappa');
    let last = Infinity;
    for (let scr = 0.4; scr <= 4; scr += 0.1) { const e = M.ckdepi2021({ scr, age: 50, female }); assert.ok(e < last); last = e; }
    assert.ok(M.ckdepi2021({ scr: 1, age: 80, female }) < M.ckdepi2021({ scr: 1, age: 20, female }));
  }
  // the 2009 equation differed by exactly its race coefficient, 1.159
  for (const age of [25, 60]) for (const female of [true, false]) {
    const b = M.ckdepi2009({ scr: 1.2, age, female, black: true }), w = M.ckdepi2009({ scr: 1.2, age, female, black: false });
    near(b / w, 1.159, 1e-12, 'race coefficient');
  }
});

test('7.5 creatinine kinetics: steady state, conservation and the published contrast', () => {
  // closed form against a fine explicit integration of V dC/dt = G - CL*C
  const V0 = 42, G = 1.2, CL = 12, K = M.kinetics({ V: V0, G, CL, C0: 1 });
  const dt = 1 / 3600; let mass = 1 * 10 * V0; // mg in the body, from 1 mg/dL
  for (let i = 0; i < 24 * 3600; i++) mass += dt * (G * 60 - ((CL * 60) / 1000) * (mass / V0)); // mg per hour
  near(K.at(24), mass / V0 / 10, 0.01, 'closed form against integration');
  near(K.ss, 10, 1e-12); near(K.tau, (42 * 1000) / 12 / 60, 1e-9);
  assert.equal(K.timeTo(0.5), null); assert.equal(K.timeTo(20), null); // outside the course
  near(K.at(K.timeTo(4)), 4, 1e-9, 'timeTo inverts at');
  // the table checked by the researcher: a 90% loss of clearance, generation fixed
  const want = [[120, 1.0, 304, 3.04, 3.3, 3.3], [75, 1.6, 204, 3.27, 5.3, 3.3], [45, 2.67, 129, 3.43, 8.9, 3.3], [22, 5.45, 65, 3.57, 18.2, 3.3]];
  for (const [CL0, base, pc, abs, t50, t05] of want) {
    const r = M.suddenLoss({ CL0, CL1: CL0 * 0.1 });
    near(r.baseline, base, 0.01, `baseline at ${CL0}`); near(r.percent, pc, 0.6, `percent at ${CL0}`);
    near(r.rise, abs, 0.01, `absolute at ${CL0}`); near(r.half, t50, 0.05); near(r.absolute, t05, 0.05);
  }
  // the point of the lesson: the percentage rise depends strongly on the baseline, the absolute rise barely
  const p = want.map(([CL0]) => M.suddenLoss({ CL0, CL1: CL0 * 0.1 }));
  assert.ok(p[0].percent / p[3].percent > 4 && Math.max(...p.map((r) => r.rise)) / Math.min(...p.map((r) => r.rise)) < 1.2);
  says('7.5', '+304% and +65%');
});

/* ── 7.6 ─────────────────────────────────────────────────────────────────── */

test('7.6 mass balance across the kidney', () => {
  for (const RPF of [200, 600, 900]) for (const E of [0.35, 0.65, 0.9, 1]) {
    const Pa = 0.02, urine = 1.5, b = M.extractionBalance({ RPF, E, Pa, urine, Hct: 0.42 });
    near(RPF * (Pa - b.Pv), b.urineConc * urine, 1e-12, 'what enters less what leaves is what is excreted');
    near(b.clearance, E * RPF, 1e-12); near(b.truePlasma, RPF, 1e-9);
    near(b.blood, RPF / (1 - 0.42), 1e-9, 'plasma to blood');
    if (E === 1) near(b.clearance, RPF, 1e-12, 'clearance is the flow only at full extraction');
    else assert.ok(b.clearance < RPF);
  }
  // assuming 0.9 where the measured ratio is 0.65 understates the flow by 28%
  const m = D.EXTRACTION.rows[0][2], err = 100 * (m / 0.9 - 1);
  near(err, -27.8, 0.3, 'the error quoted in the readout');
  assert.ok(D.EXTRACTION.rows.every(([, , e, , hcl]) => e < hcl && hcl <= D.EXTRACTION.nominal + 0.01));
  assert.ok(!('FF' in D.SEEGMILLER) && D.TRIALS[4].FF === null, 'the letter publishes no filtration fraction'); near(139 / 615, 0.226, 0.0005); says('7.7', '0.226 is computed here');
  assert.deepEqual(D.EXTRACTION.erpf, [{ before: [371, 111], after: [488, 116] }, { before: [389, 129], after: [477, 121] }], 'each group has its own published flow (Scholtes, Table 1)');
  says('7.6', '0.65 ± 0.12', '0.86 ± 0.09', 'no renal-venous PAH measurements');
});

/* ── 7.7 ─────────────────────────────────────────────────────────────────── */

test('7.7 the capillary reproduces the published-parameter table, at two resolutions', () => {
  // dP = 35 mmHg (P_GC 48, P_BS 13), afferent protein 5.5 g/dL, afferent plasma flow 80 nL/min
  const want = [[2.4, 24.31, 0.304], [4.8, 27.99, 0.350], [9.6, 28.29, 0.354], [48, 28.29, 0.354]];
  for (const [Kf, SNGFR, FF] of want) for (const n of [400, 4000]) {
    const c = M.capillary({ Pgc: 48, Pbs: 13, CA: 5.5, Kf, Qa: 80, n });
    near(c.SNGFR, SNGFR, 0.02, `Kf ${Kf} at n=${n}`); near(c.SNGFR / 80, FF, 0.002);
  }
  // the ceiling is where the oncotic pressure equals the hydrostatic difference, whatever Kf is
  near(M.oncotic(8.509), 35, 0.02, 'protein at filtration pressure equilibrium');
  near(1 - 5.5 / 8.509, 0.354, 0.001, 'the filtration-fraction ceiling');
  assert.ok(M.capillary({ Pgc: 20, Pbs: 13, CA: 5.5, Kf: 4.8, Qa: 80 }).SNGFR === 0, 'no filtration below the oncotic pressure');
});

test('7.7 the two-resistance nephron: conservation, the turning point and the feedback', () => {
  const B = M.fitNephron({ Pgc: 45, Qa: 80 });
  near(B.Ra, 0.875, 1e-9); near(B.Re, 0.580, 0.001); says('7.7', '0.875 and 0.580');
  const at = (ra, re, n = 400, feedback = true) => M.nephron({ Ra: B.Ra * ra, Re: B.Re * re, n, feedback });
  const base = at(1, 1); near(base.Pgc, 45, 0.02, 'the fit returns its own baseline'); near(base.Qa, 80, 0.05);
  for (const [ra, re] of [[1, 1], [1, 3], [2, 1], [0.5, 8]]) {
    const r = at(ra, re); near((115 - r.Pgc) / (B.Ra * ra), r.SNGFR + (r.Pgc - 13) / (B.Re * re), 1e-6, 'flow in = filtrate + flow out');
    near(r.SNGFR, at(ra, re, 2000).SNGFR, 0.02, `resolution at ${ra}/${re}`);
  }
  // efferent: filtration rises, peaks near twice the baseline resistance, then falls below baseline
  const sweep = Array.from({ length: 76 }, (_, i) => [0.5 + i * 0.1, at(1, 0.5 + i * 0.1)]);
  const peak = sweep.reduce((a, b) => (b[1].SNGFR > a[1].SNGFR ? b : a));
  assert.ok(peak[0] > 1.5 && peak[0] < 3, `peak at x${peak[0]}`);
  assert.ok(sweep[sweep.length - 1][1].SNGFR < base.SNGFR, 'and falls back below the baseline');
  for (let i = 1; i < sweep.length; i++) assert.ok(sweep[i][1].FF > sweep[i - 1][1].FF - 1e-9, 'the fraction rises throughout');
  // afferent: both fall together
  let last = { SNGFR: Infinity, Qa: Infinity };
  for (let ra = 1; ra <= 3; ra += 0.1) { const r = at(ra, 1); assert.ok(r.SNGFR < last.SNGFR + 1e-9 && r.Qa < last.Qa + 1e-9); last = r; }
  // without the oncotic feedback there is no turning point at all
  const flat = Array.from({ length: 30 }, (_, i) => at(1, 1 + i * 0.25, 400, false).SNGFR);
  for (let i = 1; i < flat.length; i++) assert.ok(flat[i] > flat[i - 1], 'filtration only rises when the protein is held fixed');
  assert.ok(flat[flat.length - 1] / base.SNGFR > 2.5, 'and runs away');
});

test('7.7 the human numbers are quoted as the sources give them', () => {
  const ott = D.TRIALS[0]; near(ott.GFR[0] / ott.RPF[0], 0.204, 0.001, 'the ratio of the published means');
  assert.ok(Math.abs(ott.FF[0] - ott.GFR[0] / ott.RPF[0]) > 0.01, 'which is not the published filtration fraction');
  says('7.7', 'not the ratios of the published mean GFR and mean plasma flow', 'Gomez');
  for (const t of D.TRIALS) assert.ok(t.GFR[0] != null && t.src && t.n > 0);
  for (const t of D.TRIALS.slice(0, 2)) { for (const k of ['GFR', 'RPF', 'RA', 'RE']) near(t[k][1] - t[k][0], t.change[k][0], 1.5, `${t.label} ${k}: change against the two means`); for (const k of ['RA', 'RE']) assert.ok(t.change[k][1] > Math.abs(t.change[k][0]), 'the spread is larger than the change'); }
  near(D.TRIALS[2].GFR[1] / D.TRIALS[2].RPF[1], 0.171, 0.002, 'aliskiren: the fraction falls as the flow outruns filtration');
});

/* ── 7.8 ─────────────────────────────────────────────────────────────────── */

test('7.8 titration: the corner, the splay and their limits', () => {
  near(M.idealThreshold(375), 300, 1e-12); near(M.idealThreshold(303), 242.4, 1e-9);
  says('7.8', '300 mg/dL');
  for (const kind of ['ideal', 'nephrons', 'carrier']) for (const BG of [0, 50, 200, 300, 900]) {
    const t = M.titrate({ BG, kind, cv: 0.25, Km: 60 });
    near(t.reab + t.excreted, t.load, 1e-9, 'everything filtered is reabsorbed or excreted');
    assert.ok(t.reab <= 375 + 1e-9 && t.excreted >= 0, 'nothing beats the maximum');
  }
  // far above saturation every mechanism excretes the load less the maximum
  for (const kind of ['ideal', 'nephrons', 'carrier']) near(M.titrate({ BG: 4000, kind, cv: 0.2, Km: 60 }).excreted, 1.25 * 4000 - 375, 25, kind);
  // the apparent thresholds reproduced by the checker of the facts
  near(M.threshold({ kind: 'nephrons', cv: 0.2 }), 212.0, 0.5); near(M.threshold({ kind: 'nephrons', cv: 0.3 }), 173.5, 0.5);
  says('7.8', '212 mg/dL', '174');
  // no spread, no splay; more spread, lower threshold; a sharper carrier, higher threshold
  near(M.threshold({ kind: 'nephrons', cv: 0 }), 300.8, 0.1, 'no spread, the ideal corner plus the 1 mg/min of spill we ask for');
  let last = 302; for (const cv of [0.05, 0.1, 0.2, 0.3, 0.4, 0.5]) { const t = M.threshold({ kind: 'nephrons', cv }); assert.ok(t < last); last = t; }
  last = 0; for (const Km of [200, 120, 60, 20, 5]) { const t = M.threshold({ kind: 'carrier', Km }); assert.ok(t > last); last = t; }
  // the normal distribution function behind the heterogeneity, against known values
  near(M.Phi(0), 0.5, 1e-7); near(M.Phi(1.959964), 0.975, 1e-6); near(M.Phi(-3), 0.001350, 1e-6);
  // Polidori's threshold model, and why it cannot be let loose
  near(M.perDay(M.polidori({ BG: 200, RTG: 48.6 })), 272.5, 0.5); assert.equal(M.polidori({ BG: 200, RTG: 216.2 }), 0);
  assert.ok(M.perDay(M.polidori({ BG: 200, RTG: 48.6 })) > 3 * D.SGLT2.urine[1], 'the model predicts far more than is collected');
  // the data as published
  const [h, d] = D.SGLT2.defronzo; assert.ok(d.Tm[0] > h.Tm[0], 'diabetes raised the maximum'); assert.ok(d.Tm[1] < h.Tm[0], 'and the drug put it below the healthy baseline');
  near((100 * (h.Tm[0] - h.Tm[1])) / h.Tm[0], 52.7, 0.5); near((100 * (d.Tm[0] - d.Tm[1])) / d.Tm[0], 58.1, 0.5);
  const ins = D.FARBER.diabetic.map(([, a, b]) => b - a); assert.ok(ins.every((x) => x < 0), 'insulin lowered every one');
  near(-ins.reduce((a, b) => a + b, 0) / ins.length, 45, 0.5); near(Math.min(...ins.map(Math.abs)), 18, 0.5); near(Math.max(...ins.map(Math.abs)), 80, 0.5);
  says('7.8', 'by 18 to 80 mg/min, about 11%');
  near((100 * -ins.reduce((a, b) => a + b, 0)) / D.FARBER.diabetic.reduce((s, [, a]) => s + a, 0), 10.6, 0.2, 'the twelve pairs give 10.6%; the paper prints 11%, which is what the text quotes');
});

test('7.8 the maxima measured in disease are not proportional to GFR', () => {
  const q = D.RIESELBACH.map(([, g, t]) => t / g); assert.equal(q.length, 18);
  near(Math.min(...q), 2.0, 0.05); near(Math.max(...q), 6.5, 0.05); near(q.reduce((a, b) => a + b) / 18, 3.6, 0.05); assert.equal(q.filter((x) => x > 375 / 131).length, 14);
  says('7.8', 'from 2.0 to 6.5 mg/mL with a mean of 3.6', '14 of the 18'); assert.ok(!/nearly in proportion/.test(text['7.8']));
});

/* ── the views, without a browser ────────────────────────────────────────── */

function mount(viz, W = 400) {
  const ctl = {}, stages = []; let legend = [], draw, read;
  const c = (l, x, extra = {}) => (ctl[l] = { value: x, el: {}, ...extra });
  const stage = (o) => {
    const s = {
      o, width: W, el: { style: {} }, view: { x: o.x, y: o.y }, pts: [], texts: [],
      X: (x) => x, Y: (y) => y, ctx: new Proxy({}, { get: () => () => {}, set: () => true }),
      setView: (x, y) => { s.view = { x, y }; }, setLabels() {}, setTicks() {}, setTitle() {},
      dot: (x, y) => s.pts.push([x, y]), text: (t, x, y) => s.texts.push([t, x, y]),
      path() {}, poly() {}, line() {}, hline() {}, vline() {}, rect() {}, arrow() {}, circle() {}, clip: (f) => f(), heat() {},
    };
    stages.push(s); return s;
  };
  viz({
    stage, select: (l, o, x) => c(l, x, { options: o.map((q) => q.value ?? q) }), slider: (l, a, b, x) => c(l, x, { a, b }),
    toggle: (l, x) => c(l, x), button: () => ({ el: {} }), shareState() {}, onCleanup() {},
    legend: (rows) => { legend = rows; }, render: (f) => { draw = f; }, readout: (f) => { read = f; },
    invalidate() {}, fmt: (x, d) => String(Number(x.toPrecision(d ?? 3))), fix: (x, d) => x.toFixed(d),
  });
  const go = (set = {}) => {
    for (const [k, x] of Object.entries(set)) { assert.ok(ctl[k], `no control "${k}"`); ctl[k].value = x; }
    stages.forEach((s) => { s.pts.length = 0; s.texts.length = 0; });
    draw();
    const r = read();
    assert.ok(!/NaN|undefined|Infinity|null/.test(r), r);
    // the readout reports the present state in at most three short lines
    assert.ok(r.trim().split('\n').length <= 3 && r.replaceAll('*', '').length <= 250, `${r.length} characters: ${r}`);
    assert.ok(legend.length && legend.every(([col, label]) => col && label), 'every legend row has a colour and a label');
    for (const s of stages) {
      if (s.el.style.display === 'none') continue;
      for (const [x, y] of s.pts) assert.ok(x >= s.view.x[0] - 1e-9 && x <= s.view.x[1] + 1e-9 && y >= s.view.y[0] - 1e-9 && y <= s.view.y[1] + 1e-9, `${s.o.title}: point ${x},${y} outside ${JSON.stringify(s.view)} — ${r}`);
    }
    return r;
  };
  return { go, ctl, stages, legend: () => legend.map((x) => x[1]).join(' | ') };
}
/** Every pair of end values of the named controls. */
const ends = (m, names, extra = {}) => { for (const a of names) for (const b of names) for (const p of ['a', 'b']) for (const q of ['a', 'b']) m.go({ ...extra, [a]: m.ctl[a][p], [b]: m.ctl[b][q] }); };

test('7.5 view: the ends and the awkward combinations', () => {
  const m = mount(V.creatinineViz), CL = 'clearance before the loss (mL/min)', L = 'clearance lost (%)', G = 'creatinine made (mg/min)', W = 'body water (L)', T = 'read the clock at (h)';
  assert.match(m.go(), /from 1\.00 to \*\*10\.00 mg\/dL\*\*/); assert.match(m.go(), /At 24 h: \*\*4\.04 mg\/dL\*\*, up 304% \(3\.04 mg\/dL\), 34% of the way/);
  assert.match(m.go({ [L]: 0 }), /Nothing lost/); assert.ok(!/Time to/.test(m.go({ [L]: 0 })));
  ends(m, [CL, L, G, W, T]);
  for (const t of [0, 1, 24, 96]) for (const l of [0, 5, 95]) m.go({ [CL]: 20, [L]: l, [T]: t, [G]: 2.4, [W]: 20 });
  assert.match(m.go({ [CL]: 140, [L]: 5, [T]: 96, [W]: 20 }), /over 99% of the way/); assert.match(m.go({ [L]: 5 }), /Time to \+50%: never; to \+0\.5 mg\/dL: never/);
  const e = m.go({ show: 'estimate' }); assert.match(e, /eGFR 89 mL\/min\/1\.73 m²/);
  // the survey points are the medians, not a quartile
  for (const r of D.NHANES.rows.filter((q) => q[2] === 'M')) assert.ok(m.stages.some((q) => q.o.title === 'The 2021 equation against age' && q.pts.some(([, y]) => y === r[7])), `survey median ${r[7]} is drawn`);
  // the published P30 is |estimate − measured| ≤ 30% of the MEASURED value, so the range is e/1.3 to e/0.7
  assert.match(e, /measured GFR from 68 to 127/); assert.ok(Math.abs(89 - 68.4) <= 0.31 * 68.4 && Math.abs(89 - 127) <= 0.301 * 127); assert.match(e, /not medical advice/);
  assert.match(m.go({ 'show the 2009 equation, with its race coefficient': true }), /The 2009 equation: \d+, or \d+ if recorded as Black/);
  for (const sex of ['M', 'F']) for (const old of [true, false]) ends(m, ['serum creatinine (mg/dL)', 'age (years)'], { show: 'estimate', 'sex as the equation defines it': sex, 'show the 2009 equation, with its race coefficient': old });
  // every cohort has a published median at every GFR, in the band that holds it
  const GF = 'measured GFR (mL/min/1.73 m²)', s = m.go({ show: 'secretion' }); assert.match(s, /GFR 30–44 \(n = 355\): median ratio \*\*1\.28\*\*/); assert.match(s, /clearance of \*\*51\*\*, 11 too high/);
  assert.match(m.go({ [GF]: 20 }), /below 30 \(n = 579\): median ratio \*\*1\.43\*\*/); assert.match(m.go({ [GF]: 95 }), /75 and over \(n = 316\): median ratio \*\*1\.08\*\*/);
  assert.match(m.go({ cohort: '1', [GF]: 40 }), /GFR 30–44 \(n = 410\): median ratio \*\*1\.31\*\*/); assert.match(m.go({ cohort: '2', [GF]: 115 }), /too low/); assert.match(m.go({ cohort: '2', [GF]: 60 }), /Three quarters of these donors lie above 85/);
  for (const c of D.SECRETION.cohorts) { assert.equal(c.bands.reduce((a, b) => a + b[2], 0), c.n, 'the bands add up to the cohort'); assert.ok(c.bands.every((b, k) => b[4] < b[3] && b[3] < b[5] && (!k || b[0] === c.bands[k - 1][1]))); }
  for (const who of ['0', '1', '2']) for (let g = 10; g <= 120; g++) assert.match(m.go({ cohort: who, [GF]: g }), /reads as a creatinine clearance/);
});

test('7.6 view: the ends and the awkward combinations', () => {
  const m = mount(V.pahViz), R = 'renal plasma flow (mL/min)', E = 'extraction in one pass', H = 'haematocrit', U = 'urine flow (mL/min)';
  assert.match(m.go(), /Clearance \*\*540 mL\/min\*\*, \*\*10% below\*\* the true plasma flow of 600/); assert.match(m.go(), /assumed 0\.90: 600, the true flow/);
  assert.match(m.go({ [E]: 1 }), /equal to the true plasma flow/); assert.match(m.go({ [E]: 1 }), /11% too high/);
  ends(m, [R, E, H, U]);
  for (const e of [0.3, 0.9, 0.99]) { const r = m.go({ [E]: e }); const [, pc] = r.match(/\*\*(\d+)% below/); near(Number(pc), 100 * (1 - e), 0.6, r); }
  const x = m.go({ show: 'measured' }); assert.match(x, /\*\*0\.65 ± 0\.12\*\*/); assert.match(x, /28% too low/); assert.match(x, /371 ± 111, with acid 488 ± 116/);
  assert.match(m.go({ measurement: '1' }), /389 ± 129, with acid 477 ± 121/);
  for (const w of ['0', '1']) for (const g of [0.5, 0.65, 0.71, 1]) { const r = m.go({ show: 'measured', measurement: w, 'extraction you assume': g }); const meas = D.EXTRACTION.rows[Number(w)][2]; assert.equal(/too low/.test(r), meas < g, r); assert.equal(/\*\*right\*\*/.test(r), meas === g, r); }
});

test('7.7 view: the ends and the awkward combinations', () => {
  const m = mount(V.fractionViz), E = 'efferent resistance × ', A = 'afferent resistance × ', F = 'let the protein concentrate along the capillary';
  assert.match(m.go(), /Glomerular pressure \*\*45\.0 mmHg\*\*/); assert.match(m.go(), /fraction \*\*0\.31\*\*/);
  assert.match(m.go(), /peaks near efferent ×2\.0 \(28\.9 nL\/min\); you are below the peak/); assert.match(m.go({ [E]: 2 }), /at the peak/); assert.match(m.go({ [E]: 5 }), /past the peak/);
  assert.match(m.go({ [F]: false }), /Protein held fixed: no peak/);
  ends(m, [E, A], { [F]: true }); ends(m, [E, A], { [F]: false });
  // exactly one sentence about the far end, and "nothing is filtered" exactly when nothing is
  for (const f of [true, false]) for (const e of [0.5, 0.75, 1, 2, 4, 8]) for (const a of [0.5, 1, 2, 3]) { const r = m.go({ [E]: e, [A]: a, [F]: f });
    const none = /Nothing is filtered/.test(r); assert.equal([none, /Filtration stops/.test(r), /is left at the far end/.test(r)].filter(Boolean).length, 1, r);
    const [, q] = r.match(/filtered \*\*([\d.]+) nL/); if (none) assert.equal(Number(q), 0); if (none) { const [, dP, pi] = r.match(/= ([\d.]+) mmHg does not exceed the plasma’s oncotic ([\d.]+)\./); assert.ok(Number(dP) <= Number(pi), r); } }
  assert.match(m.go({ [E]: 0.5, [A]: 2, [F]: true }), /27\.5 − 13 = 14\.5 mmHg does not exceed the plasma’s oncotic 17\.9/);
  const p = m.go({ show: 'people', trial: '0' }); assert.match(p, /plasma flow 623 → \*\*615\*\*/); assert.match(p, /afferent −189 ± 685, efferent −208 ± 330/);
  assert.match(m.go({ trial: '1' }), /afferent 256 ± 485, efferent 33 ± 298/);
  for (const t of ['2', '3', '4']) { const r = m.go({ trial: t }); assert.match(r, /bars are from another study/); assert.ok(!/330|485/.test(r), r); }
  assert.match(m.go({ trial: '3' }), /no plasma flow and no fraction/); assert.match(m.go({ trial: '2' }), /105 → \*\*114\*\*/); assert.match(m.go({ trial: '4' }), /0\.226, computed here/);
});

test('7.8 view: the ends and the awkward combinations', () => {
  const m = mount(V.glucoseViz), B = 'plasma glucose (mg/dL)', G = 'GFR (mL/min)', T = 'transport maximum (mg/min)', C = 'spread of load ÷ capacity (coefficient of variation)', K = 'half-saturation of the carrier (mg/dL)', S = 'spread of load ÷ capacity', X = 'read at plasma glucose (mg/dL)';
  assert.match(m.go(), /passes 1 mg\/min at \*\*192 mg\/dL\*\*, 108 earlier/); assert.match(m.go(), /reaches the maximum at 300 mg\/dL/);
  ends(m, [B, G, T, C], { 'cause of the splay': 'nephrons' });
  ends(m, [B, G, T, K], { 'cause of the splay': 'carrier' });
  ends(m, [B, G, T], { 'cause of the splay': 'ideal' });
  // the chart ends at 700 mg/dL: anything beyond it is named as such
  const off = m.go({ 'cause of the splay': 'ideal', [G]: 40, [T]: 600 }); assert.match(off, /stays below the maximum on this whole chart \(it would take 1500 mg\/dL\)/); assert.match(off, /stays under 1 mg\/min on this whole chart/); assert.ok(!/900/.test(off));
  for (const g of [40, 60, 100, 180]) for (const t of [100, 300, 600]) for (const c of [0, 0.1, 0.5]) { const r = m.go({ 'cause of the splay': 'nephrons', [G]: g, [T]: t, [C]: c }); for (const [, q] of r.matchAll(/(?:reaches the maximum|passes 1 mg\/min) at \**(\d+)/g)) assert.ok(Number(q) <= 700, r); }
  assert.match(m.go({ 'cause of the splay': 'nephrons', [C]: 0, [B]: 300, [G]: 125, [T]: 375 }), /No splay/);
  for (const bg of [40, 200, 300, 700]) for (const kind of ['ideal', 'nephrons', 'carrier']) {
    const r = m.go({ show: 'titrate', [B]: bg, 'cause of the splay': kind, [G]: 125, [T]: 375 });
    const [, load] = r.match(/Filtered \*\*(\d+) mg\/min/); near(Number(load), 1.25 * bg, 0.6, r);
  }
  const a = m.go({ show: 'apart' }); assert.match(a, /Both pass 1 mg\/min at \*\*192 mg\/dL\*\*/); assert.match(a, /leaves 67 mg\/min of its maximum unused, the nephrons 1/);
  // no contrast is claimed below the common threshold, nor where the two agree
  for (const c of [0.05, 0.15, 0.25, 0.35, 0.5]) for (let x = 100; x <= 900; x += 20) { const r = m.go({ [S]: c, [X]: x }); const th = Number(r.match(/at \*\*(\d+) mg/)[1]);
    assert.ok(!r.includes('% of the spill')); assert.equal(/neither spills/.test(r), x < th || !/carrier spills/.test(r), r); const u = r.match(/leaves (\d+) mg\/min of its maximum unused, the nephrons (\d+)/); if (u) assert.ok(Number(u[1]) > Number(u[2]), r); }
  const d = m.go({ show: 'drug' }); assert.match(d, /420 → \*\*176 mg\/min\*\*/); assert.match(d, /7 g a day/);
  for (const g of ['0', '1']) ends(m, ['threshold used in the model (mg/dL)'], { show: 'drug', group: g });
  for (const t of [20, 60, 140, 160, 196, 200, 260]) { const r = m.go({ show: 'drug', 'threshold used in the model (mg/dL)': t }); const x = Number(r.match(/\*\*([\d.]+) g a day\*\*/)?.[1] ?? 0);
    assert.equal(/times the 60–80 g/.test(r), x > 80, r); assert.equal(/nothing is lost/.test(r), x === 0, r); assert.equal(/inside the 60–80 g/.test(r), x >= 60 && x <= 80, r); assert.equal(/less than the/.test(r), x < 60, r); }
  // the caption's instruction: near the threshold on the drug the model gives four to five times what is collected
  for (const t of [22, 36]) { const [, lo, hi] = m.go({ show: 'drug', 'threshold used in the model (mg/dL)': t }).match(/, ([\d.]+) to ([\d.]+) times/); assert.ok(lo >= 3.6 && hi <= 5.4); }
});

test('the text names what the pictures and the data hold', () => {
  for (const i of chapter.items) {
    assert.ok(i.statement.split(/\s+/).length >= 60 && i.statement.split(/\s+/).length <= 190, `${i.num} statement length`);
    assert.ok(i.scope && i.caption && i.idea && i.viz && i.links && Object.keys(i.links).length, i.num);
    assert.ok(!/\bwe measured\b|\bproves\b/.test([i.statement, i.idea, i.scope].join(' ')), `${i.num} overclaims`);
  }
  says('7.5', 'Nothing here is medical advice'); says('7.8', 'Nothing here is medical advice');
  says('7.5', '87.2%', '86.5%', '+3.6 and −3.9'); says('7.8', '375 ± 79.7', '303 ± 55.3');
  near(D.INKER[0].p30Black, 87.2, 1e-9); near(D.CONGO.p30Cr, 80.6, 1e-9);
  says('7.5', '80.6% inside ±30%'); says('7.5', 'median 6.7 mL/min/1.73 m² above');
  says('7.6', 'rat'); says('7.7', 'one rat nephron'); says('7.8', 'mouse knockouts, not people');
});
