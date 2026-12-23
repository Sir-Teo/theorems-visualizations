// Visualizations for PHYSIO 7.9 to 7.12. Models: ch07c.model.shared.js; published extracts: ch07c.data.shared.js.
import * as M from './ch07c.model.shared.js';
import { RODENT_RMT, MAX_OSM, KRIZ_SPECIES, RAT_BASAL, MOUSE_STEP, STEP_WINDOWS, STEP_FROM, STEP_TO, TGF_GAINS, TGF_DELAYS, TGF_SWING } from './ch07c.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const key = JSON.stringify(rows); if (key !== shown) { shown = key; v.legend(rows); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const thousands = (x) => { const r = Math.round(x); return r >= 10000 ? `${Math.floor(r / 1000)} ${String(r % 1000).padStart(3, '0')}` : String(r); };

/* ═══════════════════════ 7.9 the countercurrent multiplier ═══════════════════════ */

export function multiplierViz(v) {
  const mode = v.select('show', [{ value: 'turns', label: 'turn by turn' }, { value: 'flow', label: 'pump and flow' }, { value: 'species', label: 'across species' }], 'turns');
  const delta = v.slider('single effect Δ (mOsm/kg)', 50, 300, 200, { step: 10, int: true });
  const levels = v.slider('levels of the loop', 2, 20, 12, { step: 1, int: true });
  const turns = v.slider('pump-and-flow turns', 1, 3000, 30, { log: true, sig: 3 });
  const pump = v.slider('pump rate (mOsm·nL per second per level)', 5, 120, 30, { step: 1, int: true });
  const flow = v.slider('flow into the loop (nL/min)', 3, 40, 6, { step: 0.5 });
  const aridity = v.slider('aridity index of the range (0 = arid, 2 = humid)', 0, 2, 0.5, { step: 0.05, decimals: 2 });
  const L = v.stage({ title: 'The loop, level by level (colour = osmolality)', x: [0, 10], y: [0, 10], axes: false, height: 360, minWidth: 300, weight: 1.3 });
  const T = panel(v, 'Osmolality at the tip', { x: [0, 30], y: [200, 1000], xlabel: 'pump-and-flow turns', ylabel: 'mOsm/kg' });
  const F = panel(v, 'Osmolality at the tip', { x: [0, 60], y: [200, 1000], xlabel: 'minutes', ylabel: 'mOsm/kg' });
  const S = panel(v, 'Flow against the gradient it can hold', { x: [3, 40], y: [200, 3000], xlabel: 'flow into the loop (nL/min)', ylabel: 'settled tip osmolality (mOsm/kg)' });
  const U = panel(v, 'Maximum urine concentration', { x: [0.02, 60], y: [300, 12000], xlog: true, ylog: true, xlabel: 'body mass (kg)', ylabel: 'mmol/kg H₂O', weight: 1.3 });
  const R = panel(v, 'Relative medullary thickness', { x: [0.02, 60], y: [0.8, 20], xlog: true, ylog: true, xlabel: 'body mass (kg)', ylabel: 'RMT' });
  const legend = legends(v);
  const run = memo((n, d, c) => M.discrete(n, d, c));
  const history = memo((n, d, c) => M.discreteTrace(n, d, c));
  const steady = memo((n, d, p, q) => M.flowRun({ n, delta: d, pump: p, q }));
  let read = '';
  v.render(() => {
    const m = mode.value;
    vis([delta, levels], m !== 'species'); vis([turns], m === 'turns'); vis([pump, flow], m === 'flow'); vis([aridity], m === 'species');
    show(L, m !== 'species'); show(T, m === 'turns'); show(F, m === 'flow'); show(S, m === 'flow'); show(U, m === 'species'); show(R, m === 'species');
    const n = Math.round(levels.value), d = Math.round(delta.value), top = M.PLASMA, end = M.discreteSteady(n, d);
    if (m !== 'species') {
      const c = m === 'turns' ? Math.max(1, Math.round(turns.value)) : 0;
      const st = m === 'turns' ? run(`${n}|${d}|${c}`, n, d, c) : steady(`${n}|${d}|${Math.round(pump.value)}|${flow.value}`, n, d, Math.round(pump.value), flow.value);
      const hi = Math.max(top + 100, st.papillary), shade = (t) => v.ramp(0.06 + 0.64 * Math.max(0, Math.min(1, t)), 'accent'), paint = (x) => shade((x - top) / (hi - top));
      const h = 9 / n, px = Math.abs(L.Y(0) - L.Y(h)) || 20, every = Math.max(1, Math.ceil(16 / px)); // print a number wherever it fits
      for (let i = 0; i < n; i++) {
        const y = 9.2 - (i + 1) * h, tall = n > 8 ? 1 : 0.94, name = (n - 1 - i) % every === 0;
        [[3.1, st.d[i]], [7, st.a[i]]].forEach(([x, c]) => {
          L.rect(x, y, x + 2.4, y + h * tall, { fill: paint(c), fillAlpha: 1, stroke: false });
          if (name) L.text(thousands(c), x + 1.2, y + h / 2, { size: 12, color: 'ink', align: 'center', baseline: 'middle' });
        });
        L.arrow(6.85, y + h / 2, 5.65, y + h / 2, { color: 'orange', width: 1.5, head: 5 });
      }
      [3.1, 7].forEach((x) => L.rect(x, 0.2, x + 2.4, 9.2, { color: 'muted', width: 1.5, stroke: true }));
      L.text(`down ↓ ${M.PLASMA}`, 4.3, 9.2, { dy: -8, size: 13, color: 'ink', align: 'center' }); L.text(`up ↑ ${thousands(st.outflow)}`, 8.2, 9.2, { dy: -8, size: 13, color: 'ink', align: 'center' });
      L.colorbar([top, hi], shade, { pos: 'left', label: 'mOsm/kg' });
      const common = [['accent', 'osmolality of the fluid in mOsm/kg: pale at 300 or less, deep at the highest value now in the loop'], ['orange', 'salt pumped sideways, out of the rising limb']];
      if (m === 'turns') {
        legend([...common, ['ink', 'fluid at the tip of the loop', { dot: true }], ['muted', `converged value, ${thousands(end)} mOsm/kg`, { dash: true }]]);
        const rows = history(`${n}|${d}|${c}`, n, d, c), xmax = Math.max(10, c * 1.04);
        T.setView([0, xmax], [top - 40, Math.max(end * 1.08, st.papillary * 1.15)]);
        T.hline(end, { color: 'muted', dash: true, width: 2 });
        T.path(rows, { color: 'accent', width: 2.5 });
        T.dot(c, st.papillary, { color: 'ink', r: 6 });
        const there = end - st.papillary < 0.5;
        read = `After **${c} turn${c === 1 ? '' : 's'}** the tip holds **${thousands(st.papillary)} mOsm/kg**${there ? ', the converged value' : `; it converges to ${thousands(end)}`} = 300 + ${d} × ${n - 1}.\nFluid leaves at ${thousands(st.outflow)}: ${st.outflow < top - 0.5 ? 'less salt than came in, so the loop is still storing it' : 'as much salt as came in, so nothing more is stored'}.`;
      } else {
        const q = flow.value, p = Math.round(pump.value), each = M.stepPerLevel(d, p, q), tip = M.flowSteady(n, d, p, q), roof = top + n * d, capped = p / (q / 60) >= d;
        legend([...common, ['ink', 'fluid at the tip, settled', { dot: true }], ['muted', `the most this loop can hold, 300 + ${n} × ${d} = ${thousands(roof)}`, { dash: true }], ['green', 'settled tip osmolality at each flow']]);
        const long = st.seconds / 60;
        F.setView([0, 1.04 * long], [top - 40, 1.08 * roof]);
        F.hline(roof, { color: 'muted', dash: true, width: 2 });
        F.path(st.trace.map(([t, y]) => [t / 60, y]), { color: 'accent', width: 2.5 });
        F.dot(long, st.papillary, { color: 'ink', r: 6 });
        S.setView([1.5, 41.5], [top - 40, 1.08 * roof]);
        S.hline(roof, { color: 'muted', dash: true, width: 2 });
        const knee = Math.min(40, Math.max(3, (60 * p) / d));
        S.path([[3, M.flowSteady(n, d, p, 3)], ...seq(knee, 40, 80, (x) => [x, M.flowSteady(n, d, p, x)])], { color: 'green', width: 2.5 });
        S.dot(q, tip, { color: 'ink', r: 6 });
        const min = st.settled / 60;
        read = `Each level adds **${fixed(each, capped || each >= 100 ? 0 : 1)} mOsm/kg**: ${capped ? 'the pump keeps up, so the single effect is the limit' : `pump ÷ flow, short of the single effect ${d}`}.\nThe tip settles at **${thousands(tip)} mOsm/kg**, 99% of the climb in ${min < 2 ? `${fixed(st.settled, 0)} s` : `${fixed(min, 0)} min`}.`;
      }
    } else {
      const ai = aridity.value, withMass = MAX_OSM.filter((s) => s.mass);
      legend([['accent', 'body-mass law (Al-kahtani and colleagues)'], ['orange', `phylogenetic law at aridity ${fixed(ai, 2)} (Rocha and colleagues)`], ['green', 'measured maximum urine concentration', { dot: true }], ['gold', 'a lower bound: “above 9000”', { dot: true }], ['muted', 'concentrating ability of two species, no mass used', { dash: true }], ['blue', 'relative medullary thickness, 17 rodents', { dot: true }]]);
      U.path(seq(-1.7, 1.78, 60, (lm) => [10 ** lm, M.garland(10 ** lm)]), { color: 'accent', width: 2.5 });
      U.path(seq(-1.7, 1.78, 60, (lm) => [10 ** lm, M.rocha(10 ** lm, ai)]), { color: 'orange', width: 2.5 });
      for (const s of [KRIZ_SPECIES.find((q) => q.name === 'human'), KRIZ_SPECIES.find((q) => q.name === 'rat')]) {
        U.hline(s.value, { color: 'muted', dash: true, width: 1.5 });
        U.text(`${s.name} ${thousands(s.value)}`, 55, s.value, { dy: -6, size: 12, color: 'muted', align: 'right', plate: true });
      }
      for (const s of withMass) {
        if (s.bound) { U.dot(s.mass, s.value, { color: 'gold', r: 6 }); U.arrow(s.mass, s.value, s.mass, s.value * 1.3, { color: 'gold', head: 7 }); }
        else U.dot(s.mass, s.value, { color: 'green', r: 6 });
      }
      R.path(seq(-1.7, 1.78, 60, (lm) => [10 ** lm, M.garlandRMT(10 ** lm)]), { color: 'accent', width: 2.5 });
      RODENT_RMT.forEach((s) => R.dot(s.mass, s.rmt, { color: 'blue', r: 5 }));
      const g = M.garland(0.035), r = M.rocha(0.035, ai);
      read = `A 35 g rodent: **${thousands(g)}** mmol/kg by the body-mass law, **${thousands(r)}** by the phylogenetic law at aridity ${fixed(ai, 2)}.\nThe hopping mouse, about that size, was measured above 9000.`;
    }
  });
  v.readout(() => read);
}

/* ═══════════════════════ 7.10 vasopressin, urine and free water ═══════════════════════ */

const GROUPS = [
  { name: 'water-loaded normals', posm: 282, posmSd: 4.8, avp: 1.4, avpSd: 0.8, color: 'green' },
  { name: 'untreated AVP deficiency', posm: 295, posmSd: 5.8, avp: 0.8, avpSd: 0.3, color: 'red' },
];
const BARO = [[5, 1.8], [12, 4.8], [25, 30]]; // fall in mean arterial pressure (%) against plasma AVP; the paper calls the first two a "rise", so they may sit on top of a baseline
const BARO_BASE = 1.5; // pg/mL, the 25% subject before the fall

export function waterViz(v) {
  const mode = v.select('show', [{ value: 'osmotic', label: 'the osmotic arm' }, { value: 'water', label: 'urine and free water' }, { value: 'baro', label: 'not only tonicity' }], 'osmotic');
  const posm = v.slider('plasma osmolality (mosmol/kg)', 270, 305, 290, { step: 0.5 });
  const vol = v.slider('urine flow (mL/min)', 0.3, 15, 1, { step: 0.1 });
  const load = v.slider('solute to excrete (mosmol/day)', 300, 1200, 600, { step: 10, int: true });
  const fall = v.slider('fall in mean arterial pressure (%)', 0, 30, 25, { step: 1, int: true });
  const A = panel(v, 'Plasma vasopressin against plasma osmolality', { x: [268, 306], y: [0, 10], xlabel: 'plasma osmolality (mosmol/kg)', ylabel: 'plasma AVP (pg/mL)', weight: 1.3 });
  const B = panel(v, 'What the collecting duct does with it', { x: [0, 8], y: [0, 1400], xlabel: 'plasma AVP (pg/mL)', ylabel: 'urine osmolality (mosmol/kg)' });
  const W = panel(v, 'Free water: kept or lost', { x: [0, 15.5], y: [-3, 13], xlabel: 'urine flow (mL/min)', ylabel: 'mL/min', weight: 1.3 });
  const V = panel(v, 'Urine volume the solute load forces', { x: [0, 1300], y: [0.2, 40], ylog: true, xlabel: 'urine osmolality (mosmol/kg)', ylabel: 'litres a day' });
  const P = panel(v, 'Blood pressure can swamp the osmotic line', { x: [0, 31], y: [0.2, 60], ylog: true, xlabel: 'fall in mean arterial pressure (%)', ylabel: 'plasma AVP (pg/mL)', weight: 1.3 });
  const legend = legends(v);
  let read = '';
  v.render(() => {
    const m = mode.value;
    vis([posm], true); vis([vol, load], m === 'water'); vis([fall], m === 'baro');
    show(A, m === 'osmotic'); show(B, m === 'osmotic'); show(W, m === 'water'); show(V, m === 'water'); show(P, m === 'baro');
    const p = posm.value, avp = M.avpOf(p), uosm = M.uosmOf(avp);
    if (m === 'osmotic') {
      legend([['accent', 'Robertson’s line, 87 samples above 280'], ['faint', 'below 280: AVP low but usually still 0.5–1.5 pg/mL', { area: true }], ['gold', 'the osmolality you set', { dot: true }], ['green', 'water-loaded normal subjects, ± 1 SD'], ['red', 'untreated AVP deficiency, ± 1 SD'], ['muted', 'the ceiling the regression may not cross', { dash: true }], ['purple', 'AVP resistance: under 150 at any hormone level'], ['teal', 'primary polydipsia: not above 900']]);
      A.rect(268, 0.5, M.AVP.intercept, 1.5, { fill: 'faint', fillAlpha: 0.5, stroke: false });
      A.path(seq(M.AVP.intercept, 306, 20, (x) => [x, M.avpOf(x)]), { color: 'accent', width: 2.5 });
      GROUPS.forEach((g) => { A.line(g.posm - g.posmSd, g.avp, g.posm + g.posmSd, g.avp, { color: g.color, width: 2 }); A.line(g.posm, Math.max(0, g.avp - g.avpSd), g.posm, g.avp + g.avpSd, { color: g.color, width: 2 }); A.dot(g.posm, g.avp, { color: g.color, r: 6 }); });
      A.dot(p, avp, { color: 'gold', r: 7 });
      B.path(seq(0, 8, 80, (x) => [x, M.uosmOf(x)]), { color: 'accent', width: 2.5 });
      B.hline(M.CEILING, { color: 'muted', dash: true, width: 2 });
      B.hline(150, { color: 'purple', width: 2 }); B.hline(900, { color: 'teal', width: 2 });
      B.text('AVP resistance', 7.9, 150, { dy: -6, align: 'right', size: 12, color: 'purple', plate: true });
      B.text('primary polydipsia', 7.9, 900, { dy: -6, align: 'right', size: 12, color: 'teal', plate: true });
      B.dot(avp, uosm, { color: 'gold', r: 7 });
      const naive = M.URINE.slope * (avp - M.URINE.intercept);
      read = `At ${fixed(p, 1)} mosmol/kg the line gives **${fixed(avp, 2)} pg/mL** and urine of **${thousands(uosm)} mosmol/kg**.${naive > M.CEILING ? `\nThe urine law alone would say ${thousands(naive)}; the kidney’s ceiling stops it.` : p < M.AVP.intercept ? '\nBelow 280 the line is no guide: measured AVP was usually still 0.5–1.5 pg/mL.' : ''}`;
    } else if (m === 'water') {
      const V0 = vol.value, cl = M.clearance(V0, uosm, p), obligatory = M.volumeFor(load.value, uosm), perDay = (V0 * 1440) / 1000;
      legend([['accent', 'free water, V − C_osm, at this urine osmolality'], ['orange', `osmolar clearance C_osm, for urine at ${thousands(uosm)} mosmol/kg`], ['gold', 'the urine flow you set', { dot: true }], ['muted', 'zero: urine exactly as concentrated as plasma', { dash: true }], ['green', 'volume the solute load forces'], ['red', 'at the human ceiling and floor', { dot: true }]]);
      W.setView([0, 15.5], [Math.min(-3, 1.2 * M.clearance(15, uosm, p).free), Math.max(13, 1.1 * M.clearance(15, uosm, p).cosm)]);
      W.hline(0, { color: 'muted', dash: true, width: 2 });
      W.path(seq(0, 15.5, 40, (x) => [x, M.clearance(x, uosm, p).free]), { color: 'accent', width: 2.5 });
      W.path(seq(0, 15.5, 40, (x) => [x, M.clearance(x, uosm, p).cosm]), { color: 'orange', width: 2.5 });
      W.dot(V0, cl.free, { color: 'gold', r: 7 });
      V.setView([0, 1300], [0.2, 40]); // 1200 mosmol at the floor of 50 needs 24 L
      V.path(seq(40, 1300, 60, (x) => [x, M.volumeFor(load.value, x)]), { color: 'green', width: 2.5 });
      [M.FLOOR, M.CEILING].forEach((x) => V.dot(x, M.volumeFor(load.value, x), { color: 'red', r: 6 }));
      V.dot(uosm, obligatory, { color: 'gold', r: 7 });
      V.hline(perDay, { color: 'muted', dash: true, width: 2 });
      V.text('what you set', 1290, perDay, { dy: -6, align: 'right', size: 12, color: 'muted', plate: true });
      const day = (Math.abs(cl.free) * 1440) / 1000, gap = perDay - obligatory;
      read = `Urine at **${thousands(uosm)} mosmol/kg**; free water **${fixed(cl.free, 2)} mL/min**: the body ${day < 0.005 ? 'neither gains nor loses water' : `is ${cl.free > 0 ? 'losing' : 'saving'} ${fixed(day, 2)} L of water a day`}.\nThe solute needs **${fixed(obligatory, 2)} L** a day; you set ${fixed(perDay, 2)} L${Math.abs(gap) < 0.005 ? ', just enough' : gap < 0 ? ', too little to carry it all' : ', which is enough'}.`;
    } else {
      const f = fall.value, known = BARO.find((b) => b[0] === f);
      legend([['purple', 'measured: AVP after a short fall in pressure, one subject each (bar: if the paper’s figure is a rise above 1.5)', { dot: true }], ['purple', 'the three joined, as a guide only — not a dose–response curve', { dash: true }], ['accent', 'the whole osmotic range, 280 to 305 mosmol/kg', { area: true }], ...(avp >= 0.2 ? [['green', `what tonicity alone gives at ${fixed(p, 1)} mosmol/kg`, { dash: true }]] : []), ...(known ? [['gold', 'the fall you set', { dot: true }]] : [])]);
      P.rect(0, Math.max(0.2, M.avpOf(281)), 31, M.avpOf(305), { fill: 'accent', fillAlpha: 0.22, stroke: false });
      P.text('osmotic line, 280 → 305', 0.6, 0.55, { size: 12, color: 'accent', baseline: 'middle' });
      if (avp >= 0.2) P.hline(avp, { color: 'green', dash: true, width: 2 });
      if (known) P.dot(f, known[1], { color: 'gold', r: 10, hollow: true, width: 3 });
      BARO.forEach(([x, y]) => { if (x < 25) P.line(x, y, x, y + BARO_BASE, { color: 'purple', width: 3 }); P.dot(x, y, { color: 'purple', r: 6 }); });
      P.path(BARO, { color: 'purple', width: 2, dash: true });
      read = `Tonicity alone, ${fixed(p, 1)} mosmol/kg, gives **${fixed(avp, 2)} pg/mL**.\n${f === 0 ? 'With no fall in pressure, that is all there is.' : known ? `One subject’s pressure fell by ${f}%: plasma AVP ${f === 25 ? 'reached' : 'was given as'} **${fixed(known[1], 1)} pg/mL**${f === 25 ? `, ${fixed(30 / M.avpOf(305), 0)} times the line’s value at 305` : ''}.` : `No measurement at a fall of ${f}%: only 5, 12 and 25% were published.`}`;
    }
  });
  v.readout(() => read);
}

/* ═══════════════════════ 7.11 tubuloglomerular feedback ═══════════════════════ */

export function feedbackViz(v) {
  const mode = v.select('show', [{ value: 'loop', label: 'one nephron' }, { value: 'map', label: 'where the boundary is' }, { value: 'pair', label: 'two nephrons' }], 'loop');
  const gain = v.slider('feedback gain γ (rigid limb)', 0.5, 8, 3.5, { step: 0.1 });
  const delay = v.slider('delay τ (s)', 1, 6, 3.5, { step: 0.1 });
  const gainB = v.slider('second nephron: gain γ', 0.5, 8, 5, { step: 0.1 });
  const delayB = v.slider('second nephron: delay τ (s)', 1, 6, 6, { step: 0.1 });
  const couple = v.slider('coupling between the two responses', 0, 0.5, 0.2, { step: 0.02, decimals: 2 });
  const G = v.stage({ title: 'Gain and delay: steady or oscillating', axes: 'box', gutter: true, grid: false, height: 340, minWidth: 300, weight: 1.4, x: [0.3, 8.4], y: [0.7, 6.9], xlabel: 'feedback gain γ (rigid limb)', ylabel: 'delay τ (s)' });
  const A = v.stage({ title: 'Chloride at the macula densa', axes: 'box', gutter: true, grid: false, height: 320, minWidth: 300, weight: 1.3, x: [0, 300], y: [20, 45], xlabel: 'seconds', ylabel: 'mM' });
  const Q = panel(v, 'What the glomerulus does with it', { x: [0, 300], y: [0.75, 1.25], xlabel: 'seconds after the kick', ylabel: 'flow, relative to the steady value' });
  const S = panel(v, 'Spectrum of the first nephron', { x: [0, 160], y: [0, 1], xlabel: 'mHz', ylabel: 'amplitude (mM)' });
  const legend = legends(v);
  const one = memo((g, t) => ({ ...M.tgfOne({ gain: g, tauSeconds: t }), limit: M.criticalGain(t).gain }));
  const boundary = memo(() => seq(0.7, 6.9, 40, (t) => [M.criticalGain(t).gain, t]));
  const pair = memo((ga, ta, gb, tb, c) => {
    const r = M.tgfSystem({ gains: [ga, gb], delays: [ta, tb], coupling: c, seconds: 800 }), n = 2048, tail = Array.from(r.md[0].slice(-n)); // the last 640 s, sampled every 0.31 s
    const mean = tail.reduce((a, b) => a + b, 0) / n, sp = v.M.spectrum(tail.map((x, i) => (x - mean) * (1 - Math.cos((2 * Math.PI * i) / n))), 1 / r.step); // Hann window, amplitude kept
    const line = sp.freq.map((f, i) => [f * 1000, sp.amp[i]]).filter(([f]) => f > 5 && f < 160);
    const peaks = line.filter((q, i) => i > 0 && i < line.length - 1 && q[1] > line[i - 1][1] && q[1] >= line[i + 1][1]).sort((a, b) => b[1] - a[1]);
    const first = peaks[0] ?? [0, 0], second = peaks.find((q) => Math.abs(q[0] - first[0]) > 6 && q[1] > 0.1 * first[1]);
    return { ...r, line, first, second, quiet: M.rhythm(r.t, r.md[0], 0.8).amp < M.ALIVE };
  });
  const since = (t, y, from, to) => { const out = []; for (let i = 0; i < t.length; i++) if (t[i] >= from && t[i] <= to) out.push([t[i], y[i]]); return out; };
  let read = '';
  v.render(() => {
    const m = mode.value, g = gain.value, t = delay.value;
    vis([gainB, delayB, couple], m === 'pair');
    show(Q, m === 'loop'); show(G, m === 'map'); show(S, m === 'pair');
    A.setLabels(m === 'pair' ? 'seconds, late in the run' : 'seconds after the kick', 'mM');
    if (m !== 'pair') {
      const r = one(`${g}|${t}`, g, t), trace = since(r.t, r.md, 0, 300), ys = trace.map((q) => q[1]);
      const lo = Math.min(...ys), hi = Math.max(...ys), pad = Math.max(0.6, 0.15 * (hi - lo));
      A.setTitle(m === 'map' ? 'Chloride at the macula densa, at your point' : 'Chloride at the macula densa');
      A.setView([0, 300], [lo - pad, hi + pad]);
      A.hline(r.operating, { color: 'muted', dash: true, width: 2 });
      A.path(trace, { color: 'accent', width: 2 });
      const base = [['accent', 'chloride alongside the macula densa'], ['muted', `the steady value, ${fixed(r.operating, 1)} mM`, { dash: true }]];
      if (m === 'loop') {
        legend([...base, ['orange', 'flow into the limb, as the feedback sets it']]);
        const flow = since(r.t, r.flow, 0, 300), fs = flow.map((q) => q[1]);
        Q.setView([0, 300], [Math.min(0.96, Math.min(...fs) - 0.02), Math.max(1.04, Math.max(...fs) + 0.02)]);
        Q.hline(1, { color: 'muted', dash: true, width: 2 });
        Q.path(flow, { color: 'orange', width: 2 });
      } else {
        legend([...base, ['gold', 'the limit, from the linear theory alone'], ['red', 'a run still swinging after 800 s; larger dot, larger swing', { dot: true }], ['blue', 'a run that has settled', { dot: true }], ['green', 'the published limit: γ = 3.15 at τ = 3.5 s', { dot: true }], ['ink', 'your point', { dot: true }]]);
        const edge = boundary('once'), top = Math.max(...TGF_SWING.flat());
        G.poly([...edge, [20, 6.9], [20, 0.7]], { fill: 'red', fillAlpha: 0.1, stroke: false });
        G.poly([...edge, [0, 6.9], [0, 0.7]], { fill: 'blue', fillAlpha: 0.1, stroke: false });
        G.path(edge, { color: 'gold', width: 3 });
        TGF_DELAYS.forEach((tau, j) => TGF_GAINS.forEach((x, i) => { const a = TGF_SWING[j][i], on = a > M.ALIVE; G.dot(x, tau, { color: on ? 'red' : 'blue', r: on ? 2.5 + 4 * Math.sqrt(a / top) : 2.5 }); }));
        G.dot(3.15, 3.5, { color: 'green', r: 5 });
        G.dot(g, t, { color: 'ink', r: 8, hollow: true, width: 2.5 }); G.dot(g, t, { color: 'ink', r: 2.5 });
        G.text('settles', 0.5, 6.45, { size: 13, color: 'blue', baseline: 'middle' }); G.text('oscillates', 8.2, 6.45, { align: 'right', size: 13, color: 'red', baseline: 'middle' });
      }
      const over = g > r.limit, f1 = M.modeFrequency(1, t / M.TGF.transit) * 0.06, order = r.alive ? Math.max(1, Math.round(r.perMinute / f1)) : 1;
      read = `At this delay the loop loses its balance above γ = **${fixed(r.limit, 2)}**; yours is ${fixed(g, 1)}.\n${over
        ? r.alive ? `It **keeps swinging**, by ±${fixed(r.amp, 1)} mM late in the run, ${fixed(r.perMinute, 2)} times a minute (formula: ${fixed(order * f1, 2)}${order === 1 ? '' : `, its mode n = ${order}`}).` : 'It is so near the limit that the swing has hardly begun to grow after 800 s.'
        : r.alive ? `It **settles**, but so slowly that ±${fixed(r.amp, 1)} mM is left after 800 s.` : 'It **settles**: the kick dies away.'}`;
    } else {
      const r = pair(`${gainB.value}|${delayB.value}|${couple.value}|${g}|${t}`, g, t, gainB.value, delayB.value, couple.value);
      const a = since(r.t, r.md[0], 500, 800), b = since(r.t, r.md[1], 500, 800), ys = [...a, ...b].map((q) => q[1]);
      A.setTitle('Chloride at the macula densa of both nephrons');
      A.setView([500, 800], [Math.min(...ys) - 1, Math.max(...ys) + 1]);
      A.path(b, { color: 'purple', width: 2 }); A.path(a, { color: 'accent', width: 2 });
      S.setView([0, 160], [0, Math.max(0.4, 1.2 * r.first[1])]);
      S.path(r.line, { color: 'accent', width: 2 });
      const two = !r.quiet && r.second, ratio = two ? r.second[0] / r.first[0] : 0, whole = Math.round(ratio), overtone = whole >= 2 && Math.abs(ratio - whole) < 0.06;
      if (!r.quiet) S.dot(...r.first, { color: 'gold', r: 6 });
      if (two) S.dot(...r.second, { color: 'orange', r: 6 });
      legend([['accent', 'first nephron'], ['purple', 'second nephron'], ...(r.quiet ? [] : [['gold', 'strongest frequency of the first', { dot: true }]]), ...(two ? [['orange', 'the next strongest in the same trace', { dot: true }]] : [])]);
      read = r.quiet ? 'The first nephron has **settled**: it swings by less than 0.1 mM.'
        : `The first nephron swings mostly at **${fixed(r.first[0], 0)} mHz**, ${fixed(r.first[0] * 0.06, 1)} times a minute.\n${two ? `Next comes **${fixed(r.second[0], 0)} mHz**, ${fixed((100 * r.second[1]) / r.first[1], 0)}% as strong: ${overtone ? `${whole === 2 ? 'twice' : `${whole} times`} the first, so an overtone and not a second rhythm` : 'two rhythms in one trace'}.` : 'No other frequency reaches a tenth of that.'}`;
    }
  });
  v.readout(() => read);
}

/* ═══════════════════════ 7.12 renal autoregulation ═══════════════════════ */

const SPLITS = [
  { row: 4, who: 'feedback', by: 'review', from: 3.2, to: 40, peak: [30, 40], color: 'accent' },
  { row: 3, who: 'the myogenic response', by: 'review', from: 40, to: 1000, peak: [100, 200], color: 'orange' },
  { row: 2, who: 'feedback', by: 'Bidani', from: 3.2, to: 50, color: 'accent' },
  { row: 1, who: 'the myogenic response', by: 'Bidani', from: 3.2, to: 300, color: 'orange' },
];
const RAT_COLORS = ['green', 'blue', 'red', 'orange'];

export function autoregulationViz(v) {
  const mode = v.select('show', [{ value: 'curve', label: 'steady curve' }, { value: 'step', label: 'step in time' }, { value: 'bands', label: 'who acts when' }], 'curve');
  const myo = v.toggle('myogenic response', true);
  const tgf = v.toggle('tubuloglomerular feedback', true);
  const third = v.toggle('third mechanism', true);
  const press = v.slider('renal perfusion pressure (mmHg)', 50, 110, STEP_TO, { step: 1, int: true });
  const freq = v.slider('frequency (mHz)', 4, 6000, 100, { log: true, sig: 3 });
  const C = v.stage({ title: 'Flow against pressure, from the gains measured in mice', axes: 'box', gutter: true, grid: false, height: 330, minWidth: 300, weight: 1.5, x: [48, 112], y: [50, 210], xlabel: 'renal perfusion pressure (mmHg)', ylabel: `flow (% of flow at ${STEP_FROM} mmHg)` });
  const D = panel(v, 'Measured rat basal values (Honetschlägerová 2023)', { x: [75, 170], y: [0, 14], xlabel: 'mean arterial pressure (mmHg)', ylabel: 'renal blood flow (mL/min/g)' });
  const T = v.stage({ title: 'How far resistance follows a 20 mmHg step', axes: 'box', gutter: true, grid: false, height: 330, minWidth: 300, weight: 1.5, x: [0, 110], y: [-50, 125], xlabel: 'seconds after the step', ylabel: '% of perfect autoregulation' });
  const B = panel(v, 'Where it ends', { x: [0.4, 3.6], y: [-50, 125], xlabel: '', ylabel: '% of perfect autoregulation', xticks: [[1, 'your sum'], [2, 'intact'], [3, 'Cx40 −/−']] });
  const F = v.stage({ title: 'Which mechanism is credited with which frequencies', axes: 'box', gutter: { l: 62 }, grid: false, height: 320, minWidth: 300, weight: 1.6, xlog: true, x: [3, 8000], y: [0, 4.6], xlabel: 'frequency (mHz)', ylabel: '', yticks: [...SPLITS.map((s) => [s.row, s.by]), [0.35, 'Chon']] });
  const legend = legends(v);
  let read = '';
  v.render(() => {
    const m = mode.value;
    vis([myo, tgf, third], m !== 'bands'); vis([press], m === 'curve'); vis([freq], m === 'bands');
    show(C, m === 'curve'); show(D, m === 'curve'); show(T, m === 'step'); show(B, m === 'step'); show(F, m === 'bands');
    const [intact, knockout] = MOUSE_STEP, on = { myogenic: myo.value, tgf: tgf.value, third: third.value };
    const mine = M.response(intact, on), theirs = M.response(knockout), off = [!myo.value && 'the myogenic response', !tgf.value && 'feedback', !third.value && 'the third mechanism'].filter(Boolean);
    const nameOf = off.length === 0 ? 'all three mechanisms' : off.length === 3 ? 'no mechanism, only a wall that stretches' : `${off.join(' and ')} removed`;
    const flowAt = (percent, P) => 100 * M.flowAfter(percent, STEP_FROM, P);
    if (m === 'curve') {
      const P = Math.round(press.value), q = flowAt(mine.total, P), ends = [flowAt(mine.total - mine.sem, P), flowAt(mine.total + mine.sem, P)].sort((a, b) => a - b), line = (e) => seq(48, 112, 64, (x) => [x, flowAt(e, x)]);
      legend([['accent', `flow with ${nameOf}; band: ± 1 standard error`], ['purple', 'with the 24% that mice without connexin 40 kept'], ['muted', 'a rigid pipe', { dash: true }], ['teal', `${STEP_FROM}–${STEP_TO} mmHg: the step that was measured`, { area: true }], ['gold', 'the pressure you set', { dot: true }], ...RAT_BASAL.map((g, i) => [RAT_COLORS[i], `rats: ${g.group.replace('ACF', 'heart failure')}, ± 1 SEM`, { dot: true }])]);
      C.vband(STEP_FROM, STEP_TO, { color: 'teal', alpha: 0.14 });
      C.poly([...line(mine.total - mine.sem), ...line(mine.total + mine.sem).reverse()], { fill: 'accent', fillAlpha: 0.2, stroke: false });
      C.path(line(0), { color: 'muted', dash: true, width: 2 });
      C.path(line(knockout.total), { color: 'purple', width: 2 });
      C.path(line(mine.total), { color: 'accent', width: 2.5 });
      C.dot(P, q, { color: 'gold', r: 7 });
      RAT_BASAL.forEach((g, i) => {
        D.line(g.map - g.mapSem, g.rbf, g.map + g.mapSem, g.rbf, { color: RAT_COLORS[i], width: 2 });
        D.line(g.map, g.rbf - g.rbfSem, g.map, g.rbf + g.rbfSem, { color: RAT_COLORS[i], width: 2 });
        D.dot(g.map, g.rbf, { color: RAT_COLORS[i], r: 4 });
      });
      read = P === STEP_FROM ? `At ${P} mmHg, where the step began, every curve starts from 100%.`
        : `At ${P} mmHg flow is **${fixed(q, 0)}%** of its start (${fixed(ends[0], 0)}–${fixed(ends[1], 0)} with the measured errors); a rigid pipe would pass ${fixed(flowAt(0, P), 0)}%.${P < STEP_FROM || P > STEP_TO ? `\nOutside ${STEP_FROM}–${STEP_TO} mmHg this is an extrapolation, and it knows no end of the plateau.` : ''}`;
    } else if (m === 'step') {
      legend([['accent', `intact mice’s parts, ${nameOf}`], ['purple', 'mice without connexin 40, their own parts and measured total'], ['ink', 'intact mice, measured total ± 1 standard error', { dot: true }], ['muted', '100: resistance follows pressure exactly; 0: a rigid pipe', { dash: true }], ['orange', 'myogenic window, 1–5 s', { area: true }], ['green', 'feedback window, 5–25 s', { area: true }], ['blue', 'third mechanism, 25–100 s', { area: true }]]);
      STEP_WINDOWS.forEach(([a, b], i) => T.vband(a, b, { color: ['orange', 'green', 'blue'][i], alpha: 0.16 }));
      [T, B].forEach((s) => { s.hline(100, { color: 'muted', dash: true, width: 2 }); s.hline(0, { color: 'muted', dash: true, width: 1.5 }); });
      [[theirs, 'purple'], [mine, 'accent']].forEach(([r, c]) => { T.path([[0, 0], ...r.ends, [110, r.total]], { color: c, width: 2.5 }); r.ends.forEach(([t, y]) => T.dot(t, y, { color: c, r: 4.5 })); });
      [[1, mine.total, mine.sem, 'accent'], [2, intact.total, intact.totalSem, 'ink'], [3, knockout.total, knockout.totalSem, 'purple']].forEach(([x, y, e, c]) => {
        B.rect(x - 0.3, Math.min(0, y), x + 0.3, Math.max(0, y), { fill: c, fillAlpha: 0.4, color: c }); B.line(x, y - e, x, y + e, { color: c, width: 2 }); B.dot(x, y, { color: c, r: 4 });
      });
      const sum = `**${fixed(mine.total, 0)} ± ${fixed(mine.sem, 0)}%**`;
      read = off.length === 0 ? `The parts add up to ${sum} of perfect; the total was measured as ${intact.total} ± ${intact.totalSem}%.\nSwitch feedback off for the real test.`
        : off.length === 1 && !tgf.value ? `Without the feedback window the intact mice’s parts leave ${sum}.\nMice without connexin 40, which lack most of it, kept **${knockout.total} ± ${knockout.totalSem}%**.`
          : `With ${nameOf}, the parts leave ${sum} of perfect.\nNo experiment read for this page removed just that.`;
    } else {
      const f = freq.value;
      legend([['accent', 'credited to tubuloglomerular feedback', { area: true }], ['orange', 'credited to the myogenic response', { area: true }], ['gold', 'resonance peaks reported by the 2026 review', { area: true }], ['red', 'rat heart rate, 6 Hz: a large peak of pressure power'], ['purple', 'strong non-linearities (Chon 1994)', { dot: true }], ['ink', 'the frequency you set', { dash: true }]]);
      SPLITS.forEach((s) => {
        F.rect(s.from, s.row - 0.25, s.to, s.row + 0.25, { fill: s.color, fillAlpha: 0.4, color: s.color });
        if (s.peak) F.rect(s.peak[0], s.row - 0.25, s.peak[1], s.row + 0.25, { fill: 'gold', fillAlpha: 0.7, color: 'gold' });
      });
      [30, 130].forEach((x) => F.dot(x, 0.35, { color: 'purple', r: 5 }));
      F.vline(6000, { color: 'red', width: 2 });
      F.vline(f, { color: 'ink', dash: true, width: 2 });
      const credit = (by) => { const q = SPLITS.filter((s) => s.by === by && f >= s.from && f <= s.to).map((s) => s.who); return q.length === 2 ? 'both mechanisms' : q[0] ?? 'neither mechanism'; };
      const a = credit('review'), b = credit('Bidani');
      read = `At ${f < 10 ? fixed(f, 1) : fixed(f, 0)} mHz one swing takes ${f > 1000 ? fixed(1000 / f, 2) : fixed(1000 / f, 1)} s.\nThe 2026 review credits **${a}**, Bidani and colleagues **${b}**: ${a === b ? 'they agree' : 'they disagree'}.`;
    }
  });
  v.readout(() => read);
}
