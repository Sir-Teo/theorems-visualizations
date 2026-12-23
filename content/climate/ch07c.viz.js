// Visualizations for CLIMATE 7.3 (Henry's law), 7.4 (carbonate chemistry), 7.5 (acidification), 7.6 (ocean pumps).
// Models: ch07c.model.shared.js. Measurements: ch07c.data.shared.js.
import * as M from './ch07c.model.shared.js';
import { CELLS, STATIONS, AIR, PROFILES } from './ch07c.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const show = (stages, on) => stages.forEach((s) => { s.el.style.display = on ? '' : 'none'; });
const vis = (controls, on) => controls.forEach((c) => { c.el.hidden = !on; });
const legends = (v, sets) => { let shown; return (key, keep = null) => { const k = key + (keep ? keep.join() : ''); if (k !== shown) { shown = k; v.legend(keep ? sets[key].filter((_, i) => keep[i] !== 0) : sets[key]); } }; }; // `keep`: 0 drops the entry of that place
const memo = (make) => { let key, value; return (k, ...a) => { if (k !== key) { value = make(...a); key = k; } return value; }; };
const fix = (x, d = 0) => { const s = x.toFixed(d); return (Number(s) === 0 ? s.replace('-', '') : s).replace('-', '−'); };
const sig = (x, d = 0) => (Number(x.toFixed(d)) > 0 ? '+' : '') + fix(x, d);
const num = (x, p = 3) => (Math.abs(x) >= 10 ** p ? String(Math.round(Number(x.toPrecision(p)))) : String(Number(x.toPrecision(p)))).replace('-', '−');
const R2 = 0.7548776662466927, R3 = 0.5698402909980532; // an even scatter of points in the unit square
const mess = (n) => { let a = n * 0x9e3779b1; a = Math.imul(a ^ (a >>> 16), 0x85ebca6b); a = Math.imul(a ^ (a >>> 13), 0xc2b2ae35); return ((a ^ (a >>> 16)) >>> 0) / 2 ** 32; };
// The first 100 points keep apart from each other (each is the best of 14 tries), the others fall at random.
const scatter = [];
for (let i = 0, n = 1; i < 2700; i++) { let best = null, far = -1; for (let k = 0; k < (i < 100 ? 14 : 1); k++) { const p = [0.02 + 0.96 * mess(n++), 0.03 + 0.93 * mess(n++)], d = i < 100 ? Math.min(...scatter.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1])), 9) : 0; if (d > far) { far = d; best = p; } } scatter.push(best); }

/* ── 7.3 ── */
export const NOW = AIR.ppm.at(-1), THEN = 280, SST = 0.88; // ppm in 2025; pre-industrial; K, 1850–1900 to 2011–2020 (AR6)
/** Whole-ocean warming that would raise the air from 280 ppm to today's value with no carbon added. */
export const needed = memo(() => { let a = 0, b = 20; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (M.pumps({ Tl: 21.5 + m, Th: 2 + m }).ppm < NOW) a = m; else b = m; } return a; });
export function henryViz(v) {
  const mode = v.select('show', [{ value: 'law', label: 'press harder' }, { value: 'warm', label: 'warm the water' }, { value: 'sea', label: 'the whole ocean' }], 'law');
  const press = v.slider('CO₂ pressure in the air (µatm)', 100, 1200, 420, { step: 10 }), temp = v.slider('temperature (°C)', 0, 30, 15, { step: 1 }), salt = v.slider('salinity (g per kg, about)', 0, 40, 35, { step: 1 });
  const T0 = v.slider('water at first (°C)', 8, 26, 20, { step: 1 }), dT = v.slider('sudden warming (K)', -8, 8, 5, { step: 0.5, fmt: (x) => sig(x, 1) }), depth = v.slider('depth of the mixed layer (m)', 20, 100, 50, { step: 5 }), day = v.slider('days since then', 0, 1500, 100, { step: 10 });
  const heat = v.slider('warming of the whole ocean (K)', 0, 14, 1, { step: 0.1, decimals: 1 });
  const W = v.stage({ title: 'One litre of air over one kilogram of water', x: [0, 1], y: [0, 2], axes: false, height: 350, minWidth: 285, weight: 1.35 });
  const H = panel(v, 'Dissolved CO₂ gas', { x: [0, 1250], y: [0, 50], xlabel: 'CO₂ pressure in the air (µatm)', ylabel: 'µmol/kg', height: 350 }), G = panel(v, 'Growth, compared with 280 µatm', { x: [0, 1250], y: [0, 4.6], xlabel: 'CO₂ pressure in the air (µatm)', ylabel: 'times the value at 280', height: 350 });
  const P = panel(v, 'CO₂ pressure in the water', { x: [0, 1500], y: [300, 600], xlabel: 'days', ylabel: 'µatm', height: 350 }), D = panel(v, 'Carbon that has left', { x: [0, 1500], y: [0, 60], xlabel: 'days', ylabel: 'µmol/kg', height: 350 });
  const A = panel(v, 'CO₂ in the air, no carbon added', { x: [-0.3, 14.4], y: [270, 465], xlabel: 'warming of the whole ocean (K)', ylabel: 'ppm', height: 350 }), N = panel(v, 'Carbon in the sea near Hawaii', { x: [1987, 2021], y: [1940, 2010], xlabel: 'year', ylabel: 'µmol/kg, at salinity 35', height: 350 });
  const legend = legends(v, {
    law: [['orange', 'CO₂ in the air (one dot: 1 µmol)', { dot: true }], ['accent', 'CO₂ dissolved as gas', { dot: true }], ['teal', 'carbon held as ions; all dissolved carbon', { dot: true }], ['muted', 'the same law at 0 °C and 30 °C', { dash: true }]],
    fresh: [['orange', 'CO₂ in the air (one dot: 1 µmol)', { dot: true }], ['accent', 'CO₂ dissolved as gas', { dot: true }], ['teal', 'all dissolved carbon (here nearly the same)', { dash: true }], ['muted', 'the same law at 0 °C and 30 °C', { dash: true }]],
    warm: [['orange', 'CO₂ in the air; its pressure', { dot: true }], ['accent', 'CO₂ dissolved as gas; its pressure', { dot: true }], ['purple', 'if only the solubility had changed', { dash: true }], ['teal', 'carbon held as ions; carbon exchanged', { dot: true }], ['muted', 'a gas without ions, same final exchange', { dash: true }]],
    sea: [['accent', 'three-box ocean, warmed'], ['orange', 'air in 2025 (Mauna Loa)', { dash: true }], ['teal', 'measured, and its trend', { dot: true }], ['purple', 'if warming were the cause', { dash: true }], ['gold', 'your warming', { dot: true }]] });
  const run = memo((t, d, h) => M.warmed({ T0: t, dT: d, depth: h })), curve = memo(() => seq(0, 14, 56, (x) => [x, M.pumps({ Tl: 21.5 + x, Th: 2 + x }).ppm])), sea = memo(() => { const q = STATIONS.ALOHA.map((r) => [r[0], (r[4] * 35) / r[2]]); return { q, fit: M.trend(q.map((a) => a[0]), q.map((a) => a[1])) }; });
  const tank = (p, T, w) => {
    const air = Math.round(M.inAir(p, T)), gas = Math.round(w.co2), ions = Math.round(w.hco3 + w.co3);
    W.rect(0, 0, 1, 1, { fill: 'blue', fillAlpha: 0.13, stroke: false }); W.dots(scatter.slice(100, 100 + ions), { color: 'teal', r: 1.3, alpha: 0.75 });
    W.dots(scatter.slice(0, air).map(([x, y]) => [x, 1.03 + y * 0.8]), { color: 'orange', r: 4 }); W.dots(scatter.slice(0, gas).map(([x, y]) => [x, y * 0.8 + 0.02]), { color: 'accent', r: 4 });
    W.line(0, 1, 1, 1, { color: 'blue', width: 2 }); W.text(`air: ${air} µmol`, 0.02, 1.98, { baseline: 'top', size: 13, plate: true }); W.text(`water: ${gas} as gas${ions ? `, ${ions} as ions` : ', no ions'}`, 0.02, 0.98, { baseline: 'top', size: 13, dy: 2, plate: true });
  };
  let read = '';
  v.render(() => {
    const m = mode.value; vis([press, temp, salt], m === 'law'); vis([T0, dT, depth, day], m === 'warm'); vis([heat], m === 'sea'); show([W], m !== 'sea'); show([H, G], m === 'law'); show([P, D], m === 'warm'); show([A, N], m === 'sea');
    legend(m === 'law' && !salt.value ? 'fresh' : m);
    if (m === 'law') {
      const p = press.value, T = temp.value, S = salt.value, c = M.constants(T, S), TA = (2300 * S) / 35, w = M.fromP(p, TA, c), base = M.fromP(280, TA, c), cold = M.constants(0, S).K0, hot = M.constants(30, S).K0; tank(p, T, w);
      H.setView([0, 1250], [0, cold * 1250 * 1.05]); for (const k of [cold, hot]) H.line(0, 0, 1250, k * 1250, { color: 'muted', dash: true, width: 1.5 }); H.text('0 °C', 950, cold * 950, { align: 'right', baseline: 'bottom', dx: -8, dy: -4, size: 12, color: 'muted' }); H.text('30 °C', 1200, hot * 1200, { align: 'right', baseline: 'top', dy: 14, size: 12, color: 'muted' });
      H.line(0, 0, 1250, c.K0 * 1250, { color: 'accent', width: 3 }); H.dot(p, w.co2, { color: 'accent', r: 6 });
      G.path(seq(0, 1250, 2, (x) => [x, x / 280]), { color: 'accent', width: 3 }); G.path(seq(5, 1250, 60, (x) => [x, M.fromP(x, TA, c).DIC / base.DIC]), { color: 'teal', width: 3, dash: !S }); G.vline(p, { color: 'muted', width: 1 }); G.dot(p, p / 280, { color: 'accent', r: 6 }); G.dot(p, w.DIC / base.DIC, { color: 'teal', r: 6 });
      read = `Solubility $K_0$ = ${fix(c.K0 * 1000, 1)} µmol/kg per 1000 µatm at ${T} °C, so ${p} µatm dissolves **${fix(w.co2, 1)} µmol/kg** as gas. (${p} µatm over this water is ${fix(M.dry(p, T, S))} ppm of dry air.)\n${p === 280 ? 'Move the pressure away from 280 µatm to compare the two kinds of growth.' : `From 280 to ${p} µatm the gas changes by **${sig(100 * (p / 280 - 1), 0)}%**, all dissolved carbon by ${sig(100 * (w.DIC / base.DIC - 1), 1)}%${S ? '' : `. Without salts few ions form: ${fix((100 * w.co2) / w.DIC)}% of the carbon is gas, which obeys Henry’s law`}.`}${S ? ` The gas is ${fix((100 * w.co2) / w.DIC, 1)}% of the ${fix(w.DIC)} µmol/kg.` : ''}`;
    } else if (m === 'warm') {
      const z = run(`${T0.value}|${dT.value}|${depth.value}`, T0.value, dT.value, depth.value), i = Math.min(z.path.length - 1, Math.round(day.value / z.dt)), T1 = T0.value + dT.value, w = M.fromC(z.path[i], z.TA, z.c), lost = z.w0.DIC - z.path[i], all = z.w0.DIC - z.end.DIC, pts = z.path.map((d, j) => [j * z.dt, M.fromC(d, z.TA, z.c).p]); tank(z.p, T1, w);
      const lo = Math.min(z.p, z.jump.p), hi = Math.max(z.p, z.jump.p), pad = Math.max(12, (hi - lo) * 0.12); P.setView([-30, 1550], [lo - pad, hi + pad]); D.setTitle(all < -0.5 ? 'Carbon that has entered' : 'Carbon that has left'); D.setView([-30, 1550], [0, Math.max(4, Math.abs(all) * 1.12)]);
      P.hline(z.p, { color: 'orange', width: 2 }); P.hline(z.alone, { color: 'purple', dash: true, width: 2 }); P.path([[0, z.p], ...pts], { color: 'accent', width: 3 }); P.dot(day.value, w.p, { color: 'accent', r: 6 });
      D.path(seq(0, 1500, 150, (t) => [t, Math.abs(all) * (1 - Math.exp(-t / z.inert))]), { color: 'muted', dash: true, width: 2 }); D.path(z.path.map((d, j) => [j * z.dt, Math.abs(z.w0.DIC - d)]), { color: 'teal', width: 3 }); D.dot(day.value, Math.abs(lost), { color: 'teal', r: 6 });
      const step = Math.log(z.jump.p / z.p), part = Math.log(z.alone / z.p) / step;
      read = !dT.value ? 'The temperature has not changed, and nothing moves. Warm or cool the water.' : `${dT.value > 0 ? 'Warmed' : 'Cooled'} from ${T0.value} to ${fix(T1, dT.value % 1 ? 1 : 0)} °C, the water’s CO₂ pressure jumps from ${z.p} to **${fix(z.jump.p)} µatm**: ${fix((100 * step) / dT.value, 1)}% per kelvin. The change of solubility gives ${fix(100 * part)}% of that; ions turning ${dT.value > 0 ? 'into gas' : 'out of gas'} give the rest.\nDay ${day.value}: ${fix(w.p)} µatm. The water has ${dT.value > 0 ? 'lost' : 'gained'} ${fix(Math.abs(lost), 1)} µmol/kg; in the end it will be ${fix(Math.abs(all), 1)}, only ${fix((100 * Math.abs(all)) / z.w0.DIC, 1)}% of its carbon. The time scale is **${fix(z.tau)} days**, against ${fix(z.inert)} for a gas that forms no ions.`;
    } else {
      const x = heat.value, z = M.pumps({ Tl: 21.5 + x, Th: 2 + x }), { q, fit } = sea('a'), t0 = q[0][0], t1 = q.at(-1)[0], fall = z.C[0] - M.REFERENCE.C[0], most = needed('a');
      A.path(curve('a'), { color: 'accent', width: 3 }); A.hline(NOW, { color: 'orange', dash: true, width: 2.5 }); A.dot(x, z.ppm, { color: 'gold', r: 7 });
      N.dots(q, { color: 'teal', r: 2.5, alpha: 0.6 }); N.line(t0, fit.at(t0), t1, fit.at(t1), { color: 'teal', width: 3 }); N.line(t0, fit.at(t0), t1, fit.at(t0) + fall, { color: 'purple', dash: true, width: 2.5 });
      read = `Warming all the sea by ${fix(x, 1)} K, with no carbon added, lifts the air from 280 to **${fix(z.ppm)} ppm**${x ? ` (${fix((z.ppm - 280) / x, 1)} ppm per kelvin)` : ''}. The rise to ${fix(NOW, 1)} ppm in 2025 would need about **${fix(most)} K**. The sea surface has warmed by about ${SST} K, the deep sea far less.\nIf warming drove CO₂ out, the surface sea would lose carbon: ${sig(fall, 1)} µmol/kg in this run. Measured near Hawaii from 1989 to 2019: **${sig(fit.slope * (t1 - t0), 0)} µmol/kg** (trend ${sig(fit.slope, 2)} ± ${fix(2 * fit.err, 2)} a year, 95% range). The sea is taking carbon up.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.4 ── */
/** Fate of carbon dioxide added to a water: each µmol either stays CO2 or is neutralised. The parts add up to the amount added. */
export function fates(a, b) { return { gas: b.co2 - a.co2, carbonate: a.co3 - b.co3, borate: a.boh - b.boh, other: a.oh - b.oh + b.H - a.H }; }
const FATE = [['gas', 'accent'], ['other', 'orange'], ['borate', 'purple'], ['carbonate', 'teal']];
/** Whole numbers out of 100, by largest remainders. */
export function hundred(parts) { const s = parts.reduce((a, b) => a + b, 0), q = parts.map((x) => (100 * x) / s), n = q.map(Math.floor); let left = 100 - n.reduce((a, b) => a + b, 0); q.map((x, i) => [x - n[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) n[i]++; }); return n; }
const area = (cells, f) => { let a = 0, b = 0; for (const c of cells) { const w = Math.cos((c.lat * Math.PI) / 180); b += w; a += w * f(c); } return a / b; };
export const CREST = 850;
export function revelleViz(v) {
  const mode = v.select('show', [{ value: 'kinds', label: 'three kinds of carbon' }, { value: 'add', label: 'add CO₂' }, { value: 'map', label: 'around the world' }], 'kinds');
  const press = v.slider('CO₂ pressure (µatm)', 100, 5000, 420, { log: true }), temp = v.slider('temperature (°C)', 0, 30, 20, { step: 1 }), alk = v.slider('alkalinity (µmol/kg)', 0, 2600, 2300, { step: 50 }), add = v.slider('CO₂ added (µmol/kg)', 1, 400, 100, { int: true });
  const state = v.select('water', [{ value: 'seen', label: 'as measured' }, { value: 'air', label: 'balanced with this air' }], 'seen'), sky = v.slider('CO₂ in the air (ppm)', 280, 1200, 420, { step: 10 });
  const B = panel(v, 'Share of each kind of carbon', { x: [4, 10.5], y: [0, 104], xlabel: 'pH', ylabel: '%', weight: 1.4, height: 330 }), Q = panel(v, 'Which pH fits the alkalinity?', { x: [4, 10.5], y: [0, 3600], xlabel: 'pH', ylabel: 'alkalinity needed (µmol/kg)', height: 330 });
  const S = v.stage({ title: 'What became of the CO₂ added: 100 parts', x: [-0.3, 10.3], y: [-0.3, 10.3], axes: false, equal: true, height: 330, minWidth: 285 }), F = panel(v, 'Fate of the next molecule', { x: [0, 404], y: [0, 100], xlabel: 'already added (µmol/kg)', ylabel: '%', height: 330 }), U = panel(v, 'Pressure runs ahead of carbon', { x: [0, 20], y: [0, 400], xlabel: 'rise of dissolved carbon (%)', ylabel: 'rise of CO₂ pressure (%)', height: 330 });
  const W = v.stage({ title: 'Revelle factor of the surface sea', height: 380, full: true, axes: false }), K = panel(v, 'Each dot is one cell; the strip gives the colours of the map', { x: [-2, 31], y: [7, 19], xlabel: 'temperature (°C)', ylabel: 'Revelle factor', full: true, height: 280 });
  const globe = v.globe(W, { projection: 'mollweide', center: [-160, 0], graticule: false, drag: false }), probe = globe.handle(-158, 22.75, { color: 'red', label: 'probe' });
  const legend = legends(v, {
    kinds: [['accent', 'dissolved gas, CO₂*'], ['green', 'bicarbonate, HCO₃⁻'], ['teal', 'carbonate, CO₃²⁻'], ['ink', 'charge the water would need at this CO₂ pressure'], ['orange', 'alkalinity it has', { dash: true }], ['gold', 'this water']],
    add: [['teal', 'used up a carbonate ion', { area: true }], ['purple', 'neutralised by borate', { area: true }], ['orange', 'neutralised by OH⁻, or left as acid', { area: true }], ['accent', 'still CO₂ gas', { area: true }], ['ink', 'pressure against carbon'], ['muted', 'if both rose in step', { dash: true }], ['gold', 'this water']],
    map: [['ink', 'calculated for alkalinity 2300 µmol/kg, salinity 35'], ['red', 'probe']] });
  const shade = (r) => v.M.cmap(M.clamp((r - 8) / 10, 0, 1), 'viridis').slice(0, 3);
  const field = memo((seen, ppm) => CELLS.map((c) => { const k = M.constants(c.T, c.S), w = seen ? M.fromC(c.DIC, c.TA, k) : M.fromP(M.wet(ppm, c.T, c.S), c.TA, k); return { ...c, D: w.DIC, p: w.p, R: M.buffer(w, k) }; }));
  const polarMean = (z) => area(z.filter((c) => Math.abs(c.lat) > 60), (q) => q.R), crest = memo(() => polarMean(field('crest', false, CREST))); // the polar mean is highest near CREST ppm
  const index = (lon, lat) => Math.floor((lat + 90) / 5) * 72 + Math.floor((((lon + 180) % 360) + 360) % 360 / 5), at = new Map(CELLS.map((c, i) => [index(c.lon, c.lat), i]));
  const course = memo((T, TA) => { const c = M.constants(T, 35), a = M.fromP(280, TA, c), w = seq(0, 400, 100, (x) => M.fromC(a.DIC + x, TA, c)); return { a, w, next: w.map((q) => { const e = Math.max(0.01, 0.0005 * q.DIC), f = fates(q, M.fromC(q.DIC + e, TA, c)); return FATE.map(([k]) => Math.max(0, f[k] / e)); }) }; });
  let read = '';
  v.render(() => {
    const m = mode.value; vis([press], m === 'kinds'); vis([temp, alk], m !== 'map'); vis([add], m === 'add'); vis([state], m === 'map'); vis([sky], m === 'map' && state.value === 'air'); show([B, Q], m === 'kinds'); show([S, F, U], m === 'add'); show([W, K], m === 'map');
    if (m === 'kinds') {
      legend(m); const c = M.constants(temp.value, 35), p = press.value, w = M.fromP(p, alk.value, c), share = (pH) => { const H = 10 ** (6 - pH), d = H * H + c.K1 * H + c.K1 * c.K2; return [(H * H) / d, (c.K1 * H) / d, (c.K1 * c.K2) / d]; }, now = share(w.pH);
      [B, Q].forEach((s) => s.vline(w.pH, { color: 'gold', width: 2.5 })); ['accent', 'green', 'teal'].forEach((col, i) => { B.fn((x) => 100 * share(x)[i], { color: col, width: 3 }); B.dot(w.pH, 100 * now[i], { color: col, r: 6 }); });
      const pk = [6 - Math.log10(c.K1), 6 - Math.log10(c.K2)]; Q.path(seq(4, 10.5, 400, (x) => { const y = M.charge(10 ** (6 - x), p, c); return y > 3600 || y < -40 ? null : [x, y]; }), { color: 'ink', width: 2.5 }); Q.hline(alk.value, { color: 'orange', dash: true, width: 2.5 }); Q.dot(w.pH, alk.value, { color: 'gold', r: 7 });
      read = `The water settles at **pH ${fix(w.pH, 2)}**, where the charge needed equals the alkalinity it has. Total carbon ${fix(w.DIC)} µmol/kg: gas ${fix(w.co2, 1)}, bicarbonate ${fix(w.hco3)}, carbonate ${fix(w.co3, 1)}.\nShares: ${now.map((x) => fix(100 * x, 1)).join(', ')}%. Gas and bicarbonate are equal at pH ${fix(pk[0], 2)}, bicarbonate and carbonate at pH ${fix(pk[1], 2)}. ${alk.value < 100 ? `**With almost no alkalinity the water holds very little carbon${w.H > Math.sqrt(c.KW) ? ' and is slightly acid' : ''}.**` : now[1] > 0.5 ? 'Most of the carbon is bicarbonate.' : 'Less than half of the carbon is bicarbonate.'}`;
    } else if (m === 'add') {
      const T = temp.value, TA = alk.value, { a, w, next } = course(`${T}|${TA}`, T, TA), c = M.constants(T, 35), x = add.value, b = M.fromC(a.DIC + x, TA, c), f = fates(a, b), parts = FATE.map(([k]) => Math.max(0, f[k])), n = hundred(parts), seen = FATE.map((_, j) => (n[j] || next.some((q) => q[j] > 0.015) ? 1 : 0)), dD = (100 * x) / a.DIC, dp = 100 * (b.p / a.p - 1);
      legend(m, [seen[3], seen[2], seen[1], seen[0]]); let i = 0; FATE.forEach(([, col], j) => { for (let k = 0; k < n[j]; k++, i++) S.rect(i % 10 + 0.06, Math.floor(i / 10) + 0.06, i % 10 + 0.94, Math.floor(i / 10) + 0.94, { fill: col, fillAlpha: 0.8, stroke: false }); });
      const low = Array(w.length).fill(0); FATE.forEach(([, col], j) => { const up = next.map((r, q) => { const s = r.reduce((z, y) => z + y, 0); return low[q] + (100 * r[j]) / s; }); F.poly([...low.map((y, q) => [4 * q, y]), ...up.map((y, q) => [4 * q, y]).reverse()], { fill: col, fillAlpha: 0.8, stroke: false }); up.forEach((y, q) => { low[q] = y; }); }); F.vline(x, { color: 'gold', width: 3 });
      const X = Math.max(5, dD * 1.25), Y = Math.max(20, 1.25 * Math.max(dp, dD)); U.setView([0, X], [0, Y]); U.line(0, 0, Math.min(X, Y), Math.min(X, Y), { color: 'muted', dash: true, width: 2 }); U.path(seq(0, X, 40, (q) => [q, 100 * (M.fromC(a.DIC * (1 + q / 100), TA, c).p / a.p - 1)]), { color: 'ink', width: 3 }); U.dot(dD, dp, { color: 'gold', r: 7 });
      const r0 = M.revelle(a.DIC, TA, c), r1 = M.revelle(b.DIC, TA, c), left = n[0];
      read = `Start: 280 µatm, ${fix(a.DIC)} µmol/kg of carbon. After ${x} µmol/kg more: carbon **${sig(dD, 1)}%**, pressure **${sig(dp, dp < 10 ? 1 : 0)}%** (${fix(b.p)} µatm), pH ${fix(a.pH, 2)} → ${fix(b.pH, 2)}. Of 100 parts added, ${left} ${left === 1 ? 'is' : 'are'} still gas.\nRevelle factor: ${fix(r0, 1)} at the start, **${fix(r1, 1)}** now. ${r1 < 1.25 ? 'Hardly anything is there to neutralise the acid. The factor is near 1, as Henry’s law says; but such water holds so little that the same CO₂ drives its pressure far higher.' : `One more per cent of carbon now raises the pressure by about ${num(r1, 2)}%${r1 < r0 - 0.05 ? '; the factor is past its peak, because the carbonate is nearly used up' : ''}.`} A rise of the pressure by 1% needs ${num(a.DIC / r0 / 100, 2)} µmol/kg at the start, ${fix(a.DIC / r0 / a.co2, a.DIC / r0 / a.co2 < 3 ? 1 : 0)} times what the gas alone would take.`;
    } else {
      const seen = state.value === 'seen', z = field(`${seen}|${sky.value}`, seen, sky.value), key = `${seen}|${seen ? 0 : sky.value}`; legend(m);
      const tint = z.map((c) => [...shade(c.R), 255]); W.raster((x, y) => { const q = globe.invert(x, y); if (!q) return null; const i = at.get(index(q[0], q[1])); return i === undefined ? null : tint[i]; }, { key, res: 3 }); globe.draw({ ocean: 'muted', oceanAlpha: 0.06, landColor: 'muted', coastColor: 'muted' });
      const mean = area(z, (c) => c.R), line = (p) => seq(-1.8, 30.5, 60, (t) => { const c = M.constants(t, 35); return [t, M.revelle(M.fromP(p, 2300, c).DIC, 2300, c)]; }), med = [...z].map((c) => c.p).sort((a, b) => a - b)[z.length >> 1], top = Math.max(18, ...z.map((c) => c.R)); K.setView([-2.5, 32], [6.5, top + 0.5]); for (let y = 7; y < 18; y += 0.25) K.rect(31.2, y, 32, y + 0.26, { fill: shade(y + 0.12), fillAlpha: 1, stroke: false });
      for (let y = 7, last = Math.ceil(top); y < last; y += 0.5) { const g = z.filter((c) => c.R >= y && c.R < y + 0.5); if (g.length) K.dots(g.map((c) => [c.T, c.R]), { color: shade(y + 0.25), r: 2.5 }); } K.path(line(seen ? med : M.wet(sky.value, 15)), { color: 'ink', width: 2.5 });
      const i = at.get(index(probe.lon, probe.lat)), c = i === undefined ? null : z[i]; if (c) K.dot(c.T, c.R, { color: 'red', r: 7 });
      const warm = z.filter((c) => Math.abs(c.lat) < 20), cold = polarMean(z), past = !seen && sky.value > CREST && cold < crest('a') - 0.05;
      read = `${seen ? `From bottles of 1972–2021 (median year ${[...CELLS].map((q) => q.year).sort((a, b) => a - b)[CELLS.length >> 1]}, median pressure ${fix(med)} µatm)` : `If every place were balanced with air of ${sky.value} ppm`}: mean of the mapped sea **${fix(mean, 1)}**; within 20° of the equator ${fix(area(warm, (q) => q.R), 1)}; beyond 60° latitude ${fix(cold, 1)}${past ? `, already below its highest value of ${fix(crest('a'), 1)} near ${CREST} ppm, because the carbonate there is nearly used up` : ''}.\n${c ? `At the probe (${fix(Math.abs(c.lat), 1)}° ${c.lat < 0 ? 'S' : 'N'}, ${fix(c.T, 1)} °C, alkalinity ${c.TA}): **${fix(c.R, 1)}**. A 10% higher pressure would add only about ${fix(100 * (M.fromP(c.p * 1.1, c.TA, M.constants(c.T, c.S)).DIC / c.D - 1), 1)}% of carbon there.` : 'The probe stands where there are fewer than two bottles, or on land. Drag it over a coloured cell.'}`;
    }
  });
  v.readout(() => read);
}

/* ── 7.5 ── */
const SITES = { ALOHA: 'ALOHA, near Hawaii', IcelandSea: 'Iceland Sea', IrmingerSea: 'Irminger Sea' };
export const BATES = { ALOHA: [-0.0016, 0.0001, -0.0084, 0.0011], IcelandSea: [-0.0014, 0.0005, -0.0018, 0.0027], IrmingerSea: [-0.0026, 0.0006, -0.008, 0.004] }; // Bates et al. 2014, table 2: pH and aragonite saturation, per year, each with one standard error
const WHAT = { pH: ['pH', (w) => w.pH, 3, 'pH'], acid: ['H⁺ (nmol/kg)', (w) => w.H * 1000, 2, 'H⁺'], omega: ['aragonite saturation', (w) => w.omega, 2, 'The aragonite saturation'] };
export function acidViz(v) {
  const mode = v.select('show', [{ value: 'seen', label: 'measured' }, { value: 'zones', label: 'by latitude' }, { value: 'acid', label: 'is it an acid?' }], 'seen');
  const site = v.select('station', Object.entries(SITES).map(([value, label]) => ({ value, label: label.replace(', near Hawaii', '') })), 'ALOHA'), what = v.select('quantity', [{ value: 'pH', label: 'pH' }, { value: 'acid', label: 'H⁺' }, { value: 'omega', label: 'aragonite saturation' }], 'pH');
  const from = v.slider('trend from', 1983, 2014, 1989, { int: true, fmt: String }), to = v.slider('trend to the end of', 1988, 2019, 2019, { int: true, fmt: String });
  const sky = v.slider('CO₂ in the air (ppm)', 280, 1000, 427, { step: 1 }), salty = v.toggle('same salinity (35) everywhere', false);
  const high = v.slider('CO₂ pressure (µatm)', 100, 1e6, 420, { log: true }), temp = v.slider('temperature (°C)', 0, 30, 20, { step: 1 });
  const L = panel(v, 'One dot, one cruise', { x: [1982, 2021], y: [8.02, 8.16], xlabel: 'year', ylabel: 'pH', height: 350, weight: 1.6 }), C = panel(v, 'Trends from every shorter record', { x: [4, 37], y: [-0.037, 0.037], xlabel: 'length of the record (years)', ylabel: 'per decade', height: 350 });
  const O = panel(v, 'Aragonite saturation', { x: [-80, 90], y: [0, 5.4], xlabel: 'latitude (°N)', ylabel: 'saturation Ω', xticks: [-60, -30, 0, 30, 60, 90], height: 350, weight: 1.3 }), P = panel(v, 'pH of the same water', { x: [-80, 90], y: [7.6, 8.3], xlabel: 'latitude (°N)', ylabel: 'pH', xticks: [-60, -30, 0, 30, 60, 90], height: 350 });
  const A = panel(v, 'How far to neutral?', { x: [80, 1.4e6], xlog: true, y: [3, 9], xlabel: 'CO₂ pressure (µatm)', ylabel: 'pH', height: 350, weight: 1.3 }), H = panel(v, 'Hydrogen ions', { x: [100, 1200], y: [0, 320], xlabel: 'CO₂ pressure (µatm)', ylabel: '% of the amount at 280 µatm', height: 350 });
  const legend = legends(v, {
    seen: [['accent', 'measured water', { dot: true }], ['orange', 'fitted trend'], ['purple', 'if balanced with the air over Mauna Loa', { dash: true }], ['muted', 'trend of each shorter record', { dot: true }], ['gold', 'your choice of years', { dot: true }]],
    zones: [['accent', 'saturation above 1', { dot: true }], ['red', 'saturation 1, and water below it'], ['muted', 'the same water at 280 ppm', { dot: true }]],
    acid: [['accent', 'sea water'], ['orange', 'water without salts, such as clean rain'], ['green', 'neutral: as much H⁺ as OH⁻', { dash: true }], ['gold', 'chosen pressure']] });
  const record = memo((k) => STATIONS[k].map((r) => ({ t: r[0], T: r[1], w: M.fromC(r[4], r[3], M.constants(r[1], r[2])) })));
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const balance = memo((k) => { const R = STATIONS[k], T = mean(R.map((r) => r[1])), S = mean(R.map((r) => r[2])), TA = mean(R.map((r) => r[3])); return AIR.ppm.map((x, i) => [AIR.first + i + 0.5, M.fromP(M.wet(x, T, S), TA, M.constants(T, S))]).filter(([t]) => t < 2020.6); });
  const windows = memo((k, q) => { const R = record(k, k), f = WHAT[q][1], o = []; for (let a = 1983; a < 2016; a++) for (let b = a + 4; b < 2020; b += 1) { const s = R.filter((r) => r.t >= a && r.t < b + 1); if (s.length < 12 || s.at(-1).t - s[0].t < 4) continue; const t = M.trend(s.map((r) => r.t), s.map((r) => f(r.w))); o.push([s.at(-1).t - s[0].t, 10 * t.slope]); } return o; });
  const waters = (ppm, fresh) => CELLS.map((c) => { const S = fresh ? 35 : c.S, w = M.fromP(M.wet(ppm, c.T, S), fresh ? (c.TA * 35) / c.S : c.TA, M.constants(c.T, S)); return { lat: c.lat + (c.lon / 360) * 4.2, at: c.lat, pH: w.pH, omega: w.omega }; });
  const zones = memo(waters), before = memo((fresh) => waters(280, fresh));
  let read = '';
  v.render(() => {
    const m = mode.value; if (m !== 'seen') legend(m, m === 'zones' ? [1, 1, sky.value === 280 ? 0 : 1] : null); vis([site, what, from, to], m === 'seen'); vis([sky, salty], m === 'zones'); vis([high, temp], m === 'acid'); show([L, C], m === 'seen'); show([O, P], m === 'zones'); show([A, H], m === 'acid');
    if (m === 'seen') {
      const k = site.value, q = what.value, [label, f, d, name] = WHAT[q], R = record(k, k), a = from.value, b = Math.max(to.value, a + 5); if (b !== to.value) to.set(b);
      const cut = R.filter((r) => r.t >= a && r.t < b + 1), air = balance(k, k), all = [...R.map((r) => f(r.w)), ...air.map((x) => f(x[1]))], lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.06; L.setView([1982, 2021], [lo - pad, hi + pad]); L.setLabels(undefined, label);
      L.vband(a, b + 1, { color: 'gold', alpha: 0.12 }); L.dots(R.map((r) => [r.t, f(r.w)]), { color: 'accent', r: 3, alpha: 0.6 }); L.path(air.map(([t, w]) => [t, f(w)]), { color: 'purple', dash: true, width: 2.5 });
      const all35 = windows(`${k}|${q}`, k, q), ok = cut.length >= 12 && cut.at(-1).t - cut[0].t >= 4, t = ok ? M.trend(cut.map((r) => r.t), cut.map((r) => f(r.w))) : null, ys = all35.map((p) => p[1]), top = Math.max(...ys.map(Math.abs)) * 1.08; C.setView([3, 37], [-top, top]); C.hline(0, { color: 'muted', dash: true }); C.dots(all35, { color: 'muted', r: 2, alpha: 0.6 });
      legend(m, [1, t ? 1 : 0]); const [p1, e1, p2, e2] = BATES[k], published = q === 'acid' ? '' : `\nPublished for the years to 2012 (Bates et al. 2014): ${q === 'pH' ? `${sig(10 * p1, 3)} ± ${fix(20 * e1, 3)}` : `${sig(10 * p2, 3)} ± ${fix(20 * e2, 3)}`} per decade (95% range).`;
      if (!t) { read = `Fewer than 12 cruises, or less than four years of them, lie in ${a}–${b} at ${SITES[k]}. Choose a longer stretch.`; return; }
      L.line(cut[0].t, t.at(cut[0].t), cut.at(-1).t, t.at(cut.at(-1).t), { color: 'orange', width: 3.5 }); C.dot(cut.at(-1).t - cut[0].t, 10 * t.slope, { color: 'gold', r: 7 });
      const s = 10 * t.slope, e = 20 * t.err, clear = Math.abs(s) > e, wrong = all35.filter((p) => p[0] < 10).filter((p) => (q === 'acid' ? p[1] < 0 : p[1] > 0)).length, short = all35.filter((p) => p[0] < 10).length;
      read = `${SITES[k]}, ${Math.floor(cut[0].t)}–${Math.floor(cut.at(-1).t)}, ${cut.length} cruises. ${name} changes by **${sig(s, d)} ± ${fix(e, d)} per decade** (95% range)${clear ? '' : ': **no clear trend in these years**'}${q === 'acid' && clear ? `, or ${sig((100 * s) / t.at(cut[0].t), 1)}% of its first value` : ''}. Of all ${short} overlapping stretches shorter than ten years, ${wrong} point the other way.${published}`;
    } else if (m === 'zones') {
      const x = sky.value, fr = salty.value, z = zones(`${x}|${fr}`, x, fr), b = before(fr, fr); O.setView([-80, 90], [0, Math.max(5.4, ...b.map((c) => c.omega)) * 1.02]); const lows = [...b, ...z].map((c) => c.pH); P.setView([-80, 90], [Math.min(...lows) - 0.03, Math.max(...lows) + 0.03]);
      if (x !== 280) { O.dots(b.map((c) => [c.lat, c.omega]), { color: 'muted', r: 1.6, alpha: 0.35 }); P.dots(b.map((c) => [c.lat, c.pH]), { color: 'muted', r: 1.6, alpha: 0.35 }); }
      for (const [col, g] of [['accent', (c) => c.omega >= 1], ['red', (c) => c.omega < 1]]) { const s = z.filter(g); O.dots(s.map((c) => [c.lat, c.omega]), { color: col, r: 2.6, alpha: 0.8 }); P.dots(s.map((c) => [c.lat, c.pH]), { color: col, r: 2.6, alpha: 0.8 }); } O.hline(1, { color: 'red', dash: true, width: 2 });
      const share = (y, g) => { let p = 0, n = 0; y.forEach((c) => { if (!g(c.at)) return; const w = Math.cos((c.at * Math.PI) / 180); n += w; if (c.omega < 1) p += w; }); return (100 * p) / n; }, avg = (g, k) => { let p = 0, n = 0; z.forEach((c) => { if (!g(c.at)) return; const w = Math.cos((c.at * Math.PI) / 180); n += w; p += w * c[k]; }); return p / n; }, trop = (l) => Math.abs(l) < 20, arc = (l) => l > 70, south = (l) => l < -60, pc = (y) => (y === 0 ? 'none' : y < 1 ? 'under 1%' : `${fix(y)}%`);
      read = `Balanced with air of ${x} ppm: mean pH **${fix(avg(trop, 'pH'), 2)}** within 20° of the equator, ${fix(avg(south, 'pH'), 2)} south of 60°S, ${fix(avg(arc, 'pH'), 2)} north of 70°N. Mean saturation in the same places: **${fix(avg(trop, 'omega'), 1)}, ${fix(avg(south, 'omega'), 1)} and ${fix(avg(arc, 'omega'), 1)}**.\nSurface below saturation 1: ${pc(share(z, trop))} in the tropics, ${pc(share(z, south))} south of 60°S, **${pc(share(z, arc))}** north of 70°N. ${fr ? 'Every water has been given salinity 35, and its alkalinity scaled in step: the Arctic now behaves like other cold water.' : 'Now set the same salinity everywhere, which removes the fresh water that dilutes the Arctic.'}`;
    } else {
      const T = temp.value, c = M.constants(T, 35), r = M.constants(T, 0), p = high.value, w = M.fromP(p, 2300, c), b = M.fromP(280, 2300, c), rain = M.fromP(p, 0, r), zero = 6 - Math.log10(Math.sqrt(c.KW)), zeroRain = 6 - Math.log10(Math.sqrt(r.KW)), ph = (H) => (100 * H) / b.H;
      const pts = seq(1.9, 6.15, 80, (y) => 10 ** y); A.path(pts.map((x) => [x, M.fromP(x, 2300, c).pH]), { color: 'accent', width: 3 }); A.path(pts.map((x) => [x, M.fromP(x, 0, r).pH]), { color: 'orange', width: 3 }); A.hline(zero, { color: 'green', dash: true, width: 2.5 }); A.vline(p, { color: 'gold', width: 2 }); A.dot(p, w.pH, { color: 'accent', r: 6 }); A.dot(p, rain.pH, { color: 'orange', r: 6 });
      const big = p > 1200, right = big ? p * 1.1 : 1250, ux = big ? 1000 : 1, uy = big ? 100 : 1; H.setLabels(`CO₂ pressure (${big ? '1000 ' : ''}µatm)`, big ? 'times the amount at 280 µatm' : '% of the amount at 280 µatm'); H.setView([big ? 0 : 80, right / ux], [0, (ph(M.fromP(right, 2300, c).H) * 1.05) / uy]);
      H.path(seq(big ? 1 : 80, right, 80, (x) => [x / ux, ph(M.fromP(x, 2300, c).H) / uy]), { color: 'accent', width: 3 }); H.vline(p / ux, { color: 'gold', width: 2 }); H.dot(p / ux, ph(w.H) / uy, { color: 'accent', r: 6 });
      const cross = (pH) => { const h = 10 ** (6 - pH); let a = Math.log(1), z = Math.log(1e8); for (let i = 0; i < 50; i++) { const q = (a + z) / 2; if (M.fromP(Math.exp(q), 2300, c).H < h) a = q; else z = q; } return Math.exp(a); }, seven = cross(7), even = cross(zero), P = Number(w.pH.toFixed(2)), Z = Number(zero.toFixed(2)); // the verdict uses the numbers shown
      const times = `${num(seven / (NOW * (1 - M.vapour(T, 35))), 2)} times the pressure over it in 2025`;
      read = `At ${num(p, 3)} µatm and ${T} °C sea water has pH **${fix(w.pH, 2)}** and ${ph(w.H) < 1000 ? `${fix(ph(w.H))}% of` : `${num(ph(w.H) / 100, 2)} times`} the H⁺ it had at 280 µatm. It is ${P === Z ? '**just neutral**' : P > Z ? (P >= 7 ? '**still basic**' : 'below pH 7, but **still basic**: at this temperature and salinity neutral is lower') : P >= 7 ? 'past neutral, **already acid** although not below pH 7: in cold water neutral lies higher' : 'past neutral: **now it really is acid**'} (neutral here: pH ${fix(zero, 2)}). Water without salts would have pH ${fix(rain.pH, 2)}.\n${seven < even ? `Sea water reaches pH 7 only at about ${num(seven, 2)} µatm, ${times}, and neutral at about ${num(even, 2)}` : `Sea water is neutral at about ${num(even, 2)} µatm and reaches pH 7 at about ${num(seven, 2)}, ${times}`}.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.6 ── */
const PLACE = { natl: 'N Atlantic, 20–40°N', eatl: 'Equatorial Atlantic', satl: 'S Atlantic, 20–40°S', south: 'Southern Ocean, Pacific sector, 60–70°S', spac: 'S Pacific, 20–40°S', npac: 'N Pacific, 20–40°N', nsub: 'N Pacific, 45–55°N' }, ORDER = Object.keys(PLACE), SHORT = ['NA', 'EA', 'SA', 'SO', 'SP', 'NP', 'NN'];
export function pumpViz(v) {
  const mode = v.select('show', [{ value: 'pumps', label: 'switch the pumps' }, { value: 'poles', label: 'life at the poles' }, { value: 'real', label: 'the real ocean' }], 'pumps');
  const tissue = v.toggle('soft tissue sinks', true), shells = v.toggle('shells sink', true), Th = v.slider('temperature of the polar water (°C)', 2, 21.5, 2, { step: 0.5, decimals: 1 });
  const used = v.slider('polar phosphate used up by life (%)', 0, 100, 7.7, { step: 0.1, decimals: 1 }), polar = v.slider('exchange of polar and deep water (Sv)', 3, 300, 60, { log: true });
  const place = v.select('where', ORDER.map((k, i) => ({ value: k, label: PLACE[k].split(',')[0] + (k === 'npac' ? ' 30°' : k === 'nsub' ? ' 50°' : '') })), 'npac'), ratio = v.slider('carbon per phosphorus in soft tissue', 100, 140, 117, { step: 1 });
  const S = v.stage({ title: 'The three-box ocean (not to scale)', x: [0, 10], y: [0, 10], axes: false, height: 380, minWidth: 285, weight: 1.45 });
  const G = panel(v, 'CO₂ in the air, carbon conserved', { x: [1, 22], y: [200, 780], xlabel: 'temperature of the polar water (°C)', ylabel: 'ppm', height: 380 }), Q = panel(v, 'CO₂ in the air, carbon conserved', { x: [-0.06, 2.2], y: [100, 440], xlabel: 'phosphate left at the poles (µmol/kg)', ylabel: 'ppm', height: 380 });
  const Z = panel(v, 'Dissolved carbon, measured', { x: [1950, 2400], y: [-5500, 0], xlabel: 'µmol/kg, at salinity 35', ylabel: 'depth (m)', yticks: [[0, '0'], [-1000, '1000'], [-2000, '2000'], [-3000, '3000'], [-4000, '4000'], [-5000, '5000']], height: 400, weight: 1.3 }), B = panel(v, 'Extra carbon at 3000–3500 m', { x: [-0.6, 6.6], y: [-70, 420], xlabel: 'region, Atlantic to North Pacific', ylabel: 'µmol/kg above the surface value', xticks: SHORT.map((s, i) => [i, s]), height: 400 });
  const lines = [['accent', true, true], ['green', true, false], ['purple', false, true], ['red', false, false]];
  const legend = legends(v, {
    pumps: [['muted', 'moving water'], ['green', 'sinking soft tissue', { dot: true }], ['purple', 'sinking shells', { dot: true }], ['accent', 'curve: both sink'], ['green', 'curve: soft tissue only'], ['purple', 'curve: shells only'], ['red', 'curve: nothing sinks'], ['gold', 'this ocean', { dot: true }]],
    poles: [['muted', 'moving water'], ['green', 'sinking soft tissue', { dot: true }], ['purple', 'sinking shells', { dot: true }], ['accent', 'your exchange, any use of phosphate'], ['orange', '1984 range, Sarmiento and Toggweiler', { area: true }], ['gold', 'this ocean', { dot: true }]],
    real: [['ink', 'measured, from bottles', { dot: true }], ['green', 'from soft tissue', { area: true }], ['purple', 'from shells', { area: true }], ['orange', 'the rest (hatched): cold, incomplete balance, new carbon', { area: true }], ['muted', 'value at the surface', { dash: true }], ['gold', 'the region chosen']] });
  const curves = memo(() => lines.map(([c, a, b]) => [c, seq(2, 21.5, 26, (t) => [t, M.pumps({ tissue: a, shells: b, Th: t }).ppm])])), sweep = memo((f) => seq(0, 1, 40, (u) => { const z = M.pumps({ used: u, polar: f }); return [z.P[1], z.ppm]; }));
  const coldOnly = memo(() => M.pumps({ tissue: false, shells: false }).gradient);
  const tint = (C) => v.ramp(M.clamp((C - 1780) / 800, 0.05, 0.75), 'blue', 'panel');
  const ocean = (z, o) => {
    const T = ['', fix(o.Th, 1), ''], X = 7; S.rect(0, 8.4, 10, 10, { fill: 'gold', fillAlpha: Math.min(0.6, z.ppm / 1300), stroke: false }); S.text(`air: ${fix(z.ppm)} ppm`, 5, 9.25, { align: 'center', baseline: 'middle', size: 16, weight: 600 });
    S.rect(0, 0, 10, 8.4, { fill: tint(z.C[2]), fillAlpha: 1, stroke: false }); S.rect(0, 6.7, X, 8.4, { fill: tint(z.C[0]), fillAlpha: 1, color: 'faint' }); S.rect(X, 5.2, 10, 8.4, { fill: tint(z.C[1]), fillAlpha: 1, color: 'faint' });
    S.text(`warm surface, 21.5 °C`, 0.2, 8.2, { baseline: 'top', size: 12 }); S.text(`${fix(z.C[0])}`, 0.2, 8.2, { baseline: 'top', dy: 16, size: 15, weight: 600 }); S.text(`polar, ${T[1]} °C`, X + 0.15, 8.2, { baseline: 'top', size: 12 }); S.text(`${fix(z.C[1])}`, X + 0.15, 8.2, { baseline: 'top', dy: 16, size: 15, weight: 600 }); S.text(`deep sea: ${fix(z.C[2])} µmol/kg`, 0.2, 0.35, { size: 15, baseline: 'bottom', weight: 600 });
    const w = (q) => Math.max(1.5, Math.min(9, q / 9)), c = 'muted'; S.arrow(8.05, 5.6, 8.05, 2.2, { color: c, width: 3, head: 9 }); S.arrow(7.4, 1.9, 1.1, 1.9, { color: c, width: 3, head: 9 }); S.arrow(0.8, 2.4, 0.8, 7, { color: c, width: 3, head: 9 }); S.arrow(4.2, 7.1, 7.1, 7.1, { color: c, width: 3, head: 9 }); S.arrow(9.2, 3.6, 9.2, 6.4, { color: c, width: w(o.polar), head: 9, both: true });
    const drop = (x0, x1, y, n, col, r, off) => { for (let i = 0; i < n; i++) S.dot(x0 + (x1 - x0) * ((off + i * R2) % 1), 2.7 + (y - 2.7) * ((off + i * R3) % 1), { color: col, r }); }, hard = o.shells ? (o.tissue ? 0.2 : 1) : 0;
    const sinking = (x0, x1, y, e, g, p) => { const n = Math.min(100, Math.round(e * 14)), k = Math.round(n * hard); drop(x0, x1, y, n - k, 'green', 2.8, g); drop(x0, x1, y, k, 'purple', 2.8, p); }; // one cap for both kinds keeps their ratio true
    sinking(1.4, 6.6, 6.5, z.export[0], 0.31, 0.77); sinking(8.45, 9.8, 5, z.export[1], 0.13, 0.59);
  };
  let read = '';
  v.render(() => {
    const m = mode.value; if (m === 'pumps') legend(m, [1, tissue.value ? 1 : 0, shells.value ? 1 : 0]); else legend(m); vis([tissue, shells, Th], m === 'pumps'); vis([used, polar], m === 'poles'); vis([place, ratio], m === 'real'); show([S], m !== 'real'); show([G], m === 'pumps'); show([Q], m === 'poles'); show([Z, B], m === 'real');
    const back = (z) => `Carbon in air and sea: ${fix(z.air)} + ${fix(z.total * M.PG - z.air)} = **${fix(z.total * M.PG)} PgC**, as always.`;
    if (m === 'pumps') {
      const o = { tissue: tissue.value, shells: shells.value, Th: Th.value, polar: 60 }, z = M.pumps(o); ocean(z, o);
      curves('a').forEach(([c, q]) => G.path(q, { color: c, width: 2.5 })); G.hline(280, { color: 'muted', dash: true }); G.dot(Th.value, z.ppm, { color: 'gold', r: 7 });
      const life = o.tissue || o.shells, cold = Th.value < 21.5, d = z.ppm - 280;
      read = `**${fix(z.ppm)} ppm** in the air, ${Math.abs(d) < 0.5 ? 'the pre-industrial state' : `${fix(Math.abs(d))} ppm ${d > 0 ? 'more' : 'less'} than with every pump on and polar water at 2 °C`}. Deep water holds ${fix(z.gradient)} µmol/kg more carbon than the warm surface${!life && !cold ? ': **the gradient is gone**' : !life ? ', from the cold alone' : ''}.\n${o.tissue && !o.shells ? 'Without shells the gradient is weaker, yet the air holds **less** CO₂: making shells takes alkalinity out of the surface and drives CO₂ out. ' : !o.tissue && o.shells ? 'Shells alone make a gradient, yet the air holds **more** CO₂ than with no life at all. ' : ''}${back(z)}`;
    } else if (m === 'poles') {
      const u = used.value / 100, f = polar.value, z = M.pumps({ used: u, polar: f }); ocean(z, { tissue: true, shells: true, Th: 2, polar: f });
      Q.hband(163, 425, { color: 'orange', alpha: 0.13 }); Q.path(sweep(f, f), { color: 'accent', width: 3 }); Q.hline(280, { color: 'muted', dash: true }); Q.dot(z.P[1], z.ppm, { color: 'gold', r: 7 });
      read = `Life uses ${fix(used.value, 1)}% of the phosphate brought to the polar surface; ${fix(z.P[1], 2)} µmol/kg is left, against ${fix(z.P[2], 2)} in the deep. **${fix(z.ppm)} ppm** in the air.\n${z.P[1] < 0.02 ? 'With no phosphate left at the poles the biological pump is as strong as it can be, and the exchange of water no longer matters. ' : f > 150 && z.ppm > 300 ? 'So much deep water reaches the surface that its carbon escapes before life can use the phosphate. ' : f < 15 ? 'Little deep water reaches the polar surface, so little of its carbon escapes. ' : ''}Carbon sinking: ${fix(z.export[0], 1)} PgC a year in the warm ocean, ${fix(z.export[1], 1)} at the poles${z.export[1] > 4.7 ? ' (more than the 4.7 that was explored with this model)' : ''}. ${back(z)}`;
    } else {
      const k = place.value, C = ratio.value, q = M.split(PROFILES[k], C), all = ORDER.map((n) => M.split(PROFILES[n], C).find((r) => r.z === 3250)), xs = q.flatMap((r) => [r.C, r.base, r.base + r.soft, r.base + r.soft + r.shell]), lo = Math.min(...xs), hi = Math.max(...xs); Z.setView([lo - 25, hi + 25], [-5500, 130]);
      const col = (f) => q.map((r) => [f(r), -r.z]), fill = (f, g, c, h) => Z.poly([...col(f), ...col(g).reverse()], { fill: c, fillAlpha: h ? 0.12 : 0.5, stroke: false, ...(h ? { hatch: c, hatchAlpha: 1, hatchGap: 7 } : {}) }); fill((r) => r.base, (r) => r.base + r.soft, 'green'); fill((r) => r.base + r.soft, (r) => r.base + r.soft + r.shell, 'purple'); fill((r) => r.base + r.soft + r.shell, (r) => r.C, 'orange', true);
      Z.line(q[0].base, 0, q[0].base, -5500, { color: 'muted', dash: true, width: 1.5 }); Z.path(col((r) => r.C), { color: 'ink', width: 1.5 }); Z.dots(col((r) => r.C), { color: 'ink', r: 4 });
      B.setView([-0.6, 6.6], [Math.min(...all.map((r) => r.rest)) - 15, Math.max(...all.map((r) => r.soft + r.shell + Math.max(0, r.rest))) * 1.06]);
      all.forEach((r, i) => { const w = 0.36; let y = 0; for (const [x, c] of [[r.soft, 'green'], [r.shell, 'purple'], [Math.max(0, r.rest), 'orange']]) { if (x > 0) B.rect(i - w, y, i + w, y + x, { fill: c, fillAlpha: c === 'orange' ? 0.12 : 0.5, stroke: false, ...(c === 'orange' ? { hatch: c, hatchAlpha: 1, hatchGap: 7 } : {}) }); y += x; } if (r.rest < 0) B.rect(i - w, 0, i + w, r.rest, { fill: 'orange', fillAlpha: 0.12, stroke: false, hatch: 'orange', hatchAlpha: 1, hatchGap: 7 }); B.line(i - w, r.gain, i + w, r.gain, { color: 'ink', width: 3 }); }); B.hline(0, { color: 'muted', width: 1 }); 
      const i = ORDER.indexOf(k), r = all[i]; B.rect(i - 0.45, B.bounds ? Math.min(0, r.rest) - 6 : 0, i + 0.45, r.soft + r.shell + Math.max(0, r.rest) + 6, { color: 'gold', width: 2.5, stroke: true });
      read = `**${PLACE[k]}** (${SHORT[i]}): at 3000–3500 m the water holds ${fix(r.gain)} µmol/kg more carbon than at the surface. Phosphate says that rotted soft tissue brought **${fix(r.soft)}**, alkalinity that dissolved shells brought ${fix(r.shell)}. The rest is ${sig(r.rest)}.\n${r.rest < 0 ? 'A negative rest means that the surface holds more carbon than this simple account expects, partly because it has already taken up fossil carbon. ' : ''}${k === 'south' ? 'Here the surface is as cold as the deep sea, so the cold makes no gradient in this column. ' : k !== 'nsub' && r.rest < 60 ? `With nothing sinking, the three-box model has ${fix(coldOnly('a'))} µmol/kg from the cold alone (first tab); here much less is left for it. ` : ''}Change the ratio to see how far the split depends on it.`;
    }
  });
  v.readout(() => read);
}
