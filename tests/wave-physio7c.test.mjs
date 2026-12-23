import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/physio/ch07c.model.shared.js'; import * as V from '../content/physio/ch07c.viz.js'; import * as D from '../content/physio/ch07c.data.shared.js'; import * as Math2 from '../assets/js/viz/math.js'; import chapter from '../content/physio/ch07-c.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`);
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')]));
const says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));

test('data: published rows, licences and species', () => {
  assert.equal(D.RODENT_RMT.length, 17); assert.equal(D.MAX_OSM.length, 7); assert.equal(D.RAT_BASAL.length, 4); assert.equal(D.MOUSE_STEP.length, 2);
  assert.ok(D.RODENT_RMT.every((r) => r.mass > 0 && r.rmt > 0 && r.name)); assert.ok(D.MAX_OSM.every((r) => r.value > 0 && r.name));
  // every value carries its species, and the rodent masses stay inside the laws' range
  assert.ok(D.RODENT_RMT.every((r) => r.mass >= 0.02 && r.mass <= 60));
  const kriz = Object.fromEntries(D.KRIZ_SPECIES.map((s) => [s.name, s.value]));
  assert.equal(kriz.human, 1200); assert.equal(kriz.rat, 3000); assert.equal(kriz.rabbit, 1400);
  // Just 2009, table 2: wild type and connexin 40 knockout
  const [wt, ko] = D.MOUSE_STEP; assert.equal(wt.total, 102); assert.equal(wt.totalSem, 11); assert.equal(ko.total, 24); assert.equal(ko.totalSem, 17); assert.equal(wt.tgf, 75); assert.equal(ko.tgf, 18);
  assert.deepEqual(D.STEP_WINDOWS.map((w) => [w[0], w[1]]), [[1, 5], [5, 25], [25, 100]]); assert.ok(D.STEP_WINDOWS.every((w) => typeof w[2] === 'string'));
  assert.ok(D.RAT_BASAL.every((g) => g.mapSem > 0 && g.rbfSem > 0 && /Ren-2|HanSD|normotensive/.test(g.group + g.strain)));
});

test('7.9: the multiplier is exactly linear, conserves salt, and does not depend on the step', () => {
  for (const n of [4, 8, 12, 20]) near(M.discreteSteady(n, 200), 300 + 200 * (n - 1), 1e-12);
  for (const [n, want] of [[4, 900], [8, 1700], [12, 2500], [20, 4100]]) near(M.discrete(n, 200, 6000).papillary, want, 1, `n=${n}`);
  near(M.discrete(12, 200, 30).papillary, 990.6, 0.1); near(M.discrete(12, 200, 200).papillary, 2114.2, 0.1); // the transient quoted in the text
  says('7.9', '991 mOsm/kg at the tip, after 200 turns 2114');
  // what leaves the loop is below the inflow while it is still storing salt, and exactly the inflow once converged
  assert.ok(M.discrete(12, 200, 30).outflow < 299); near(M.discrete(12, 200, 6000).outflow, 300, 0.01);
  near(M.discrete(12, 200, 0).papillary, 300, 1e-12); near(M.discrete(12, 200, 0).outflow, 300, 1e-12);
  for (const [n, d, c] of [[12, 200, 30], [2, 50, 1], [20, 300, 3000]]) { const tr = M.discreteTrace(n, d, c); assert.equal(tr.at(-1)[0], c); near(tr.at(-1)[1], M.discrete(n, d, c).papillary, 1e-6, 'the trace ends at the tip shown'); assert.ok(tr.length < 300); }
  // continuous version: the closed form is the state the march reaches, at any step size, and salt is conserved
  for (const [n, delta, pump, q] of [[12, 200, 30, 3], [12, 200, 30, 6], [12, 200, 30, 20], [12, 200, 30, 40], [4, 300, 120, 6], [20, 50, 5, 40]]) for (const fraction of [0.1, 0.4]) {
    const steady = M.flowSteady(n, delta, pump, q), r = M.flowRun({ n, delta, pump, q, fraction }), long = M.flowRun({ n, delta, pump, q, fraction, seconds: 12 * r.settled });
    near(long.papillary, steady, 0.01, `steady ${[n, delta, pump, q, fraction]}`); near(r.budget, 0, 1e-9 * r.inSalt); assert.ok(r.papillary >= 300 + 0.99 * (steady - 300) - 1e-6 && r.papillary <= steady + 1e-6);
  }
  near(M.flowRun({ fraction: 0.1 }).settled / M.flowRun({ fraction: 0.02 }).settled, 1, 0.002, 'the settling time does not depend on the step');
  // the settled tip never rises with flow; flat while the pump keeps up (below 60 P / delta = 9 nL/min), then falling
  let last = Infinity; for (let q = 3; q <= 40; q += 0.5) { const tip = M.flowSteady(12, 200, 30, q); assert.ok(tip <= last); last = tip; near(tip, q <= 9 ? 2700 : 300 + (12 * 1800) / q, 1e-9); }
  // the two modes are one mechanism read before and after the pump: 2500 and 2700
  const c = M.discrete(12, 200, 9000); near((c.d[11] + c.a[11]) / 2 + 100, 2700, 1e-6); says('7.9', 'converges to 2500 mOsm/kg; just after the pump it holds 2700');
  const off = D.RODENT_RMT.map((s) => Math.log10(s.rmt / M.garlandRMT(s.mass))); near(100 * (10 ** Math.sqrt(off.reduce((a, b) => a + b * b, 0) / off.length) - 1), 47, 0.5); says('7.9', 'by 47% in the root-mean-square');
  // published allometries, to the papers' own printed coefficients
  near(M.garland(0.03), 5603, 1); near(M.garland(0.3), 2801, 1); near(M.garlandRMT(0.03), 8.81, 0.01);
  near(M.rocha(0.03, 0.05), 5668, 1); near(M.rocha(0.03, 1.5), 1632, 1);
  near(Math.log10(M.garland(1)), 3.29, 1e-12); near(Math.log10(M.rocha(1, 0)), 3.632, 1e-12);
});

test('7.10: Robertson\u2019s two regressions, the cap, and free water', () => {
  near(M.avpOf(290), 3.8, 0.001); near(M.avpOf(280), 0, 1e-12); near(M.avpOf(270), 0, 1e-12, 'held at zero below the intercept');
  near(M.uosmOf(M.avpOf(290)), 888, 0.5); near(M.avpForMax, 5.05, 0.005); near(M.AVP.intercept + 0, 280, 1e-12);
  near(M.uosmOf(M.avpOf(295)), M.CEILING, 1e-12, 'the cap holds'); near(M.URINE.slope * (M.avpOf(295) - M.URINE.intercept), 1362, 1);
  near(M.URINE.slope * (M.avpOf(300) - M.URINE.intercept), 1838, 1); says('7.10', '1362', '1838', '5.05 pg/mL');
  near(M.uosmOf(0), M.FLOOR, 1e-12); near(M.volumeFor(600, 1200), 0.5, 1e-12); near(M.volumeFor(600, 50), 12, 1e-12); says('7.10', '0.5 L at 1200 mosmol/kg and 12 L at 50');
  const dilute = M.clearance(15, 50, 290), strong = M.clearance(1, 888, 290);
  near(dilute.free, 12.41, 0.01, 'dilute urine removes water'); assert.ok(strong.free < 0); near(strong.free, -2.06, 0.01);
  for (const [V, u, p] of [[1, 290, 290], [5, 290, 290]]) near(M.clearance(V, u, p).free, 0, 1e-12, 'urine at plasma tonicity is neither');
});

test('7.11: the published parameters, transit time, frequency formula and bifurcation', () => {
  near(M.transitTime(), 15.708, 0.001); near(M.TGF.transit, 15.708, 0.001); says('7.11', '15.708');
  near(M.modeFrequency(1, 3.5 / M.TGF.transit), 44.0, 0.1); near(M.modeFrequency(1, 3.5 / M.TGF.transit) * 0.06, 2.64, 0.01); says('7.11', '2.6 cycles per minute');
  near(M.modeFrequency(2, 3.5 / M.TGF.transit) / M.modeFrequency(1, 3.5 / M.TGF.transit), 2, 1e-12, 'rigid harmonics');
  for (const perTransit of [40, 80, 160]) near(M.tgfSystem({ perTransit, seconds: 20 }).operating, 31.95, 0.03, `${perTransit}`); near(M.talSteady(1, 400)[400] * M.TGF.co, 31.95, 0.01); says('7.11', '31.95 mM, shown as 32.0');
  // without feedback and without a kick nothing moves; with a faster steady flow the exit is the steady profile of that flow
  assert.ok(M.tgfSystem({ gains: [0], kick: 0, seconds: 100 }).md[0].every((c) => Math.abs(c - 31.97) < 0.02));
  const fast = M.tgfSystem({ gains: [0], kick: 0.1, kickSeconds: 1e4, seconds: 60 }); near(fast.md[0].at(-1), M.talSteady(1.1, 400)[400] * M.TGF.co, 0.03, 'a changed flow'); near(fast.md[0].at(-1), fast.md[0].at(-20), 1e-3);
  // the limit: linear theory, and runs at two resolutions, against the published 3.15
  near(M.criticalGain(3.5).gain, 3.21, 0.006); says('7.11', 'this page gets 3.21');
  const growth = (gain, perTransit) => { const r = M.tgfSystem({ gains: [gain], perTransit, seconds: 1200 }); return M.rhythm(r.t, r.md[0], 0.85).amp / M.rhythm(r.t.slice(0, r.t.length * 0.6 | 0), r.md[0].slice(0, r.t.length * 0.6 | 0), 0.75).amp; };
  for (const perTransit of [40, 80, 160]) { assert.ok(growth(3.19, perTransit) < 1, `dies, ${perTransit}`); assert.ok(growth(3.27, perTransit) > 1, `grows, ${perTransit}`); } says('7.11', 'leaves the limit at 3.23');
  near(3.23 / 3.15, 1, 0.03);
  let above = Infinity; for (let t = 1; t <= 6; t += 0.5) { const g = M.criticalGain(t).gain; assert.ok(g < above, 'a longer delay needs less gain'); above = g; }
  // the shipped map is what the runs give, and it changes where the theory says, but for slow dying just below the line
  for (const [i, j] of [[0, 0], [4, 5], [5, 5], [14, 3], [7, 3], [2, 10], [14, 10]]) near(M.tgfOne({ gain: D.TGF_GAINS[i], tauSeconds: D.TGF_DELAYS[j] }).amp, D.TGF_SWING[j][i], 0.02, `map ${i},${j}`);
  assert.equal(D.TGF_SWING.length, 11); assert.ok(D.TGF_SWING.every((r) => r.length === 15));
  let slow = 0; D.TGF_DELAYS.forEach((t, j) => D.TGF_GAINS.forEach((g, i) => { const limit = M.criticalGain(t).gain; if (D.TGF_SWING[j][i] > M.ALIVE !== g > limit) { slow++; assert.ok(g < limit && limit - g < 0.2, `${g} ${t}`); } })); assert.equal(slow, 3);
  // the period follows the loop, not the gain, and the second mode wins at short delay and high gain
  for (const g of [3.5, 4, 6, 8]) near(M.tgfOne({ gain: g }).perMinute, 2.75, 0.02, `gain ${g}`);
  assert.ok(M.tgfOne({ gain: 5, tauSeconds: 6 }).period > M.tgfOne({ gain: 5, tauSeconds: 2.5 }).period); near(M.tgfOne({ gain: 8, tauSeconds: 2.5 }).perMinute, 2 * M.modeFrequency(1, 2.5 / M.TGF.transit) * 0.06, 0.1);
});

test('7.12: the measured parts, their sum and the knockout', () => {
  const [wt, ko] = D.MOUSE_STEP, none = { myogenic: false, tgf: false, third: false };
  assert.equal(M.response(wt).total, wt.total); near(M.response(ko).total, ko.total, 2.1); // the paper's parts close on the paper's totals
  const cut = M.response(wt, { tgf: false }); assert.equal(cut.total, 27); near(cut.sem, 10, 0.1); assert.ok(Math.abs(cut.total - ko.total) < ko.totalSem); says('7.12', '$27\\pm10\\%$');
  assert.deepEqual(M.response(wt).ends, [[1, -22], [5, 0], [25, 75], [100, 102]]); assert.equal(M.response(wt, none).total, -22);
  near(M.flowAfter(100, 65, 85), 1, 1e-12, 'perfect'); near(M.flowAfter(0, 65, 85), 85 / 65, 1e-12, 'a rigid pipe'); assert.ok(M.flowAfter(-22, 65, 85) > 85 / 65); near(M.flowAfter(24, 65, 65), 1, 1e-12);
  assert.equal(D.STEP_TO - D.STEP_FROM, 20); says('7.12', '$102\\pm11\\%$', '$24\\pm17\\%$', '$-37\\pm6$'); assert.doesNotMatch(text['7.12'], /imposed by this model/);
});

/** Run a view without a browser: set controls by the start of their label, get the readout, legend and what was drawn. */
const reader = (view) => { const ctl = {}, stages = [], buttons = {}, shared = {}; let draw, read, legend; const add = (label, value, o = {}) => (ctl[label] = { value, o, el: {}, input: {}, set(x) { this.value = x; o?.onChange?.(x); } });
  view({ select: (l, _, x, o) => add(l, x, o), toggle: (l, x, o) => add(l, x, o), slider: (l, a, b, x, o) => add(l, x, o), button: (l, f) => { buttons[l] = f; return {}; }, shareState(k, o) { shared[k] = o; }, ramp: (t, to = 'accent') => `${to}:${t}`, diverge: (t) => `d:${t}`, M: Math2, stage: () => { const s = { el: { style: {} }, view: null, calls: [] }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'setView') t.view = a; t.calls.push([k, ...a]); }) }); }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const run = (set = {}) => { for (const [k, x] of Object.entries(set)) { const l = Object.keys(ctl).find((q) => q.startsWith(k)); assert.ok(l, k); ctl[l].set(x); } stages.forEach((s) => { s.calls = []; }); draw(); return Object.assign(new String(read()), { stages, legend }); }; return Object.assign(run, { press: (l) => buttons[l](), ctl, shared }); };
const clean = (r, m) => { assert.doesNotMatch(String(r), /NaN|undefined|Infinity|e[-+]\d/, m + ': ' + r); const shown = r.stages.filter((s) => s.el.style.display !== 'none').flatMap((s) => s.calls), used = JSON.stringify(shown);
  for (const [c, l] of r.legend) assert.ok(used.includes(`"${c}"`) || used.includes(`${c}:`), `${m}: legend ${l}`);
  assert.ok(String(r).replace(/\*\*/g, '').length <= 235 && String(r).split('\n').length <= 3, `${m}: a readout of ${String(r).length} characters: ${r}`);
  const bad = (x) => (Array.isArray(x) || ArrayBuffer.isView(x) ? Array.from(x).some(bad) : typeof x === 'number' && !Number.isFinite(x)); assert.ok(!shown.some((c) => bad(c)), m + ': a non-finite point');
  for (const s of r.stages) if (s.view && s.el.style.display !== 'none') for (const c of s.calls) if (c[0] === 'dot') assert.ok(c[1] >= s.view[0][0] && c[1] <= s.view[0][1] && c[2] >= s.view[1][0] && c[2] <= s.view[1][1], `${m}: dot ${c.slice(1, 3)} outside ${s.view}`); };

test('7.9 readouts at the ends', () => {
  const r = reader(V.multiplierViz);
  for (const d of [50, 200, 300]) for (const n of [2, 12, 20]) for (const c of [1, 30, 400, 3000]) {
    const x = r({ show: 'turns', 'single effect': d, 'levels': n, 'pump-and-flow turns': c }); clean(x, ['turns', d, n, c].join());
    const dot = x.stages[1].calls.find((q) => q[0] === 'dot'); near(dot[1], c, 0); near(dot[2], M.discrete(n, d, c).papillary, 1e-9, 'the dot is the tip now');
    assert.ok(x.stages[0].calls.filter((q) => q[0] === 'rect' && q[5].fill !== undefined).every((q) => q[5].fillAlpha === 1), 'colours as strong as the colour bar');
  }
  assert.match(String(r({ show: 'turns', 'single effect': 200, levels: 12, 'pump-and-flow turns': 30 })), /991 mOsm\/kg.*2500 = 300 \+ 200 × 11\.\n.*still storing/s);
  assert.match(String(r({ levels: 4, 'pump-and-flow turns': 3000 })), /the converged value = 300[\s\S]*nothing more is stored/);
  for (const p of [5, 30, 120]) for (const q of [3, 9, 40]) for (const n of [2, 20]) for (const d of [50, 300]) clean(r({ show: 'flow', 'single effect': d, levels: n, 'pump rate': p, 'flow into': q }), ['flow', p, q, n, d].join());
  assert.match(String(r({ 'single effect': 200, levels: 12, 'pump rate': 30, 'flow into': 6 })), /adds \*\*200 [\s\S]*keeps up[\s\S]*2700/); assert.match(String(r({ 'flow into': 20 })), /adds \*\*90\.0 [\s\S]*short of the single effect 200[\s\S]*1380/);
  for (const a of [0, 0.5, 2]) clean(r({ show: 'species', 'aridity index': a }), 'species ' + a);
  assert.ok(M.garland(0.035) < 9000 && M.rocha(0.035, 0) < 9000);
});

test('7.10 readouts at the ends', () => {
  const r = reader(V.waterViz);
  for (const p of [270, 280, 290, 305]) { clean(r({ show: 'osmotic', 'plasma osmolality': p }), 'osmotic ' + p); for (const V0 of [0.3, 1, 15]) for (const L of [300, 600, 1200]) clean(r({ show: 'water', 'plasma osmolality': p, 'urine flow': V0, 'solute to excrete': L }), ['water', p, V0, L].join()); for (const f of [0, 5, 12, 25, 30]) clean(r({ show: 'baro', 'plasma osmolality': p, 'fall in mean': f }), ['baro', p, f].join()); }
  assert.match(String(r({ show: 'osmotic', 'plasma osmolality': 290 })), /3\.80 pg\/mL[\s\S]*888 mosmol\/kg/);
  assert.match(String(r({ show: 'osmotic', 'plasma osmolality': 270 })), /Below 280 the line is no guide/);
  assert.match(String(r({ show: 'osmotic', 'plasma osmolality': 300 })), /would say 1838/);
  assert.match(String(r({ show: 'water', 'plasma osmolality': 278, 'urine flow': 1, 'solute to excrete': 600 })), /losing .* of water[\s\S]*too little/);
  assert.match(String(r({ show: 'water', 'plasma osmolality': 290, 'urine flow': 1, 'solute to excrete': 600 })), /saving .* of water[\s\S]*which is enough/);
  assert.match(String(r({ show: 'baro', 'fall in mean': 25 })), /reached \*\*30\.0/); assert.match(String(r({ 'fall in mean': 12 })), /was given as \*\*4\.8/); assert.match(String(r({ 'fall in mean': 20 })), /No measurement at a fall of 20%/);
  says('7.10', '"the resultant rise in plasma AVP"', 'If they are increases');
});

test('7.11 readouts at the ends', () => {
  const r = reader(V.feedbackViz);
  for (const g of [0.5, 3.2, 3.3, 8]) for (const t of [1, 2.5, 3.5, 6]) for (const show of ['loop', 'map']) { const x = r({ show, 'feedback gain': g, 'delay': t }); clean(x, [show, g, t].join()); assert.match(String(x), g > M.criticalGain(t).gain ? /keeps swinging|hardly begun/ : /settles/); }
  assert.match(String(r({ show: 'loop', 'feedback gain': 0.5, delay: 1 })), /the kick dies away/);
  assert.match(String(r({ 'feedback gain': 8, delay: 2.5 })), /its mode n = 2/); assert.match(String(r({ 'feedback gain': 3.2, delay: 3.5 })), /3\.21[\s\S]*so slowly/);
  for (const ga of [0.5, 3.5, 8]) for (const gb of [0.5, 8]) for (const tb of [1, 6]) for (const c of [0, 0.5]) clean(r({ show: 'pair', 'feedback gain': ga, delay: 3.5, 'second nephron: gain': gb, 'second nephron: delay': tb, coupling: c }), ['pair', ga, gb, tb, c].join());
  const pair = (c) => String(r({ show: 'pair', 'feedback gain': 3.5, delay: 3.5, 'second nephron: gain': 5, 'second nephron: delay': 6, coupling: c }));
  assert.match(pair(0.2), /two rhythms in one trace/); assert.match(pair(0), /overtone/); assert.match(pair(0.3), /overtone/); // apart, uncoupled, locked
  const lock = M.tgfSystem({ gains: [3.5, 5], delays: [3.5, 6], coupling: 0.3, seconds: 800 }); near(M.rhythm(lock.t, lock.md[0], 0.6).perMinute, M.rhythm(lock.t, lock.md[1], 0.6).perMinute, 0.01, 'locked');
});

test('7.12 readouts at the ends', () => {
  const r = reader(V.autoregulationViz);
  for (const a of [true, false]) for (const b of [true, false]) for (const c of [true, false]) {
    const set = { myogenic: a, tubuloglomerular: b, third: c };
    for (const P of [50, 65, 85, 110]) { const x = r({ show: 'curve', ...set, 'renal perfusion': P }); clean(x, ['curve', a, b, c, P].join()); assert.equal(/extrapolation/.test(x), P < 65 || P > 85); }
    clean(r({ show: 'step', ...set }), ['step', a, b, c].join());
  }
  assert.match(String(r({ show: 'step', myogenic: true, tubuloglomerular: true, third: true })), /102 ± 14%[\s\S]*real test/);
  assert.match(String(r({ tubuloglomerular: false })), /27 ± 10%[\s\S]*24 ± 17%/); // switching feedback off moves the bar
  for (const f of [4, 40, 45, 100, 500, 6000]) clean(r({ show: 'bands', frequency: f }), 'bands ' + f);
  assert.match(String(r({ frequency: 45 })), /disagree/); assert.match(String(r({ frequency: 500 })), /neither mechanism.*disagree/); assert.match(String(r({ frequency: 6000 })), /they agree/); assert.doesNotMatch(String(r({ frequency: 45 })), /furosemide/);
});

test('every slider step rebuilds in under 60 ms', () => {
  // a new value every time, so that no memo answers
  for (const [name, view, base, key, values] of [['7.9 turns', V.multiplierViz, { show: 'turns', levels: 20 }, 'pump-and-flow', [2996, 2997, 2998, 2999, 3000]], ['7.9 pump', V.multiplierViz, { show: 'flow', levels: 20, 'flow into': 3 }, 'pump rate', [40, 50, 60, 70, 80]], ['7.9 levels', V.multiplierViz, { show: 'flow', 'flow into': 3 }, 'levels', [16, 17, 18, 19, 20]],
    ['7.10', V.waterViz, { show: 'water' }, 'plasma', [280, 285, 290, 295, 300]], ['7.11 one', V.feedbackViz, { show: 'loop' }, 'delay', [2, 3, 4, 5, 6]], ['7.11 map', V.feedbackViz, { show: 'map' }, 'feedback gain', [2, 3, 4, 5, 6]], ['7.11 pair', V.feedbackViz, { show: 'pair' }, 'coupling', [0.1, 0.2, 0.3, 0.4, 0.5]], ['7.12', V.autoregulationViz, { show: 'curve' }, 'renal', [60, 70, 80, 90, 100]]]) {
    const r = reader(view); r(base); r(base); const ms = values.map((x) => { const t = performance.now(); r({ [key]: x }); return performance.now() - t; }).sort((a, b) => a - b); assert.ok(ms[2] < 60, `${name}: median ${ms[2]} ms`);
  }
});

test('the chapter: frozen fields, links and a plain warning where it is needed', () => {
  const nums = chapter.items.map((i) => i.num); assert.deepEqual(nums, ['7.9', '7.10', '7.11', '7.12']);
  assert.deepEqual(chapter.items.map((i) => i.kind), ['Model', 'Concept', 'Phenomenon', 'Phenomenon']);
  for (const i of chapter.items) { const words = i.statement.replace(/\$\$[^$]*\$\$|\$[^$]*\$/g, ' x ').split(/\s+/).filter(Boolean).length; assert.ok(words >= 60 && words <= 130, `${i.num} statement is ${words} words`); assert.ok(i.viz && i.refs.length && i.credit); }
  for (const n of ['7.10', '7.12']) assert.ok(/not medical advice|Nothing here is medical advice/.test(text[n]), n);
  assert.ok(chapter.items.every((i) => i.refs.some((q) => q.includes('not read'))), 'works not read are marked as such'); assert.ok(chapter.items.every((i) => !/color|behavior|analyze/.test(text[i.num])), 'British spelling');
});
