// Visualizations for GEO chapter 6 (waves in rotating, stratified fluids). Models live in ch06.shared.js.
import * as W from './ch06.shared.js';
import { PORTS, BUOYS, TRAVEL } from './ch06.data.shared.js';

const { TAU, RAD } = W;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { c.el.hidden = !on; });
const HEAT = { cmap: 'theme-diverging', neg: 'blue', pos: 'orange', res: 3 };
const lerp = (a, b, s) => a + (b - a) * s;
const km = (m, d = 0) => { const x = Math.abs(m) / 1e3; return x >= 1e4 ? `${Math.round(x / 1e3)} 000 km`.replace(/^(\d+) 000/, (_, q) => `${q} 000`) : `${x.toFixed(d)} km`; };
const num = (x, p = 3) => (Math.abs(x) >= 100 ? x.toFixed(0) : String(Number(x.toPrecision(p)))).replace('-', '−');
const hours = (s) => (s >= 172800 ? `${num(s / 86400)} days` : s >= 5400 ? `${num(s / 3600)} h` : `${num(s / 60)} min`);
// Sample a function on a grid once; return a bilinear reader (values may be arrays).
function sample(fn, [x0, x1], [y0, y1], nx, ny) {
  const T = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => fn(x0 + ((x1 - x0) * i) / nx, y0 + ((y1 - y0) * j) / ny)));
  return (x, y) => {
    const u = W.clamp(((x - x0) / (x1 - x0)) * nx, 0, nx - 1e-9), w = W.clamp(((y - y0) / (y1 - y0)) * ny, 0, ny - 1e-9), i = Math.floor(u), j = Math.floor(w), p = u - i, q = w - j, a = T[j][i], b = T[j][i + 1], c = T[j + 1][i], d = T[j + 1][i + 1];
    return a.map((_, m) => (1 - q) * ((1 - p) * a[m] + p * b[m]) + q * ((1 - p) * c[m] + p * d[m]));
  };
}
const legends = (v, sets) => { let shown; return (key) => { if (key !== shown) { shown = key; v.legend(sets[key]); } }; }; // one legend per mode
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };

/* ── 6.1 ── */
export function poincareViz(v) {
  const mode = v.select('show', [{ value: 'wave', label: 'one wave' }, { value: 'hump', label: 'release a hump' }], 'wave'), south = v.select('hemisphere', ['north', 'south'], 'north');
  const lat = v.slider('latitude (degrees)', 5, 75, 45, { step: 1 }), depth = v.slider('layer depth H (m)', 50, 5000, 4000, { log: true }), wave = v.slider('wavelength (km)', 200, 50000, 9000, { log: true });
  const width = v.slider('hump half-width (deformation radii)', 0.2, 4, 0.7, { step: 0.1 }), spin = v.toggle('rotation', true);
  const D = panel(v, 'Frequency against wavenumber', { x: [0, 4], y: [0, 4.3], xlabel: 'wavenumber × deformation radius', ylabel: 'frequency ÷ f' });
  const M = panel(v, 'Seen from above: surface height and current', { x: [0, 2], y: [0, 1], xlabel: 'distance along the wave (wavelengths)', yticks: [] });
  const O = panel(v, 'The current at one place', { equal: true, x: [-1.25, 1.25], y: [-1.25, 1.25], xlabel: 'along the wavevector', ylabel: 'across it' });
  const S = panel(v, 'The hump in space and time', { x: [-8, 8], y: [0, 12], xlabel: 'distance (deformation radii)', ylabel: 'time × f' });
  const P = panel(v, 'Surface height now', { x: [-8, 8], y: [-0.5, 1.1], xlabel: 'distance (deformation radii)', ylabel: 'height ÷ start' });
  const modesOf = memo((w) => W.humpModes(w, 26, 200)), table = memo((m, s) => { const T = W.humpTable(m, 8, 100, 12, 90, s); return sample((x, t) => [T[Math.round(t * 7.5)][Math.round(x * 12.5)]], [0, 8], [0, 12], 100, 90); });
  const legend = legends(v, {
    wave: [['accent', 'Poincaré waves'], ['green', 'steady balanced flow'], ['muted', 'waves without rotation', { dash: true }], ['gold', 'this wave, and its current', { dot: true }], ['orange', 'surface raised', { area: true }], ['blue', 'surface lowered', { area: true }]],
    hump: [['accent', 'surface now'], ['muted', 'surface at the start', { dash: true }], ['green', 'balanced part that stays'], ['gold', 'time now'], ['ink', 'fastest energy, from the hump’s edge', { dash: true }], ['orange', 'raised', { area: true }], ['blue', 'lowered', { area: true }]] });
  let read = '';
  v.animate((t) => {
    legend(mode.value);
    const one = mode.value === 'wave'; vis([south, lat, depth, wave], one); vis([width, spin], !one); [D, M, O].forEach((s) => show(s, one)); [S, P].forEach((s) => show(s, !one));
    if (one) {
      const f = W.coriolis(south.value === 'north' ? lat.value : -lat.value), F = Math.abs(f), c = W.longWave(depth.value), k = TAU / (wave.value * 1e3), r = W.poincare({ f, c, k }), q = (k * c) / F, T = TAU / r.w, now = (t / 6) * T, sgn = Math.sign(f), y = r.w / F;
      const top = Math.max(4, q * 1.25); D.setView([0, top], [0, top * 1.08]); D.hband(0, 1, { color: 'red', alpha: 0.12 });
      D.fn((x) => x, { color: 'muted', dash: true }); D.fn((x) => Math.hypot(1, x), { color: 'accent', width: 3 }); D.hline(0, { color: 'green', width: 4 }); D.dot(q, y, { color: 'gold', r: 7 });
      if (top < 8) D.text('no waves below f', top * 0.97, 0.45, { align: 'right', size: 12, color: 'red' });
      const p = { f, c, k, H: depth.value, a: 1 }, L = wave.value * 1e3, U = r.w / (depth.value * k);
      M.heat((x) => W.poincareField(p, x * L, now).eta, { ...HEAT, res: 4, range: [-1.6, 1.6], key: `${t}|${L}|${f}|${c}` });
      for (let i = 0; i < 8; i++) for (const row of [0.2, 0.5, 0.8]) { const x = (i + 0.5) / 4, z = W.poincareField(p, x * L, now), a = (z.u / U) * 0.1, b = ((z.v / U) * 0.1 * M.sx) / Math.abs(M.sy); M.arrow(x - a, row - b, x + a, row + b, { color: 'ink', head: 6, width: 2 }); }
      O.curve((a) => [Math.cos(a), r.axis * Math.sin(a)], 0, TAU, { color: 'accent', width: 2 }); const z = W.poincareField(p, L / 2, now);
      O.arrow(0, 0, z.u / U, z.v / U, { color: 'gold', width: 3.5 }); O.text(sgn > 0 ? 'turns clockwise' : 'turns counterclockwise', 0, -1.13, { align: 'center', size: 12 });
      read = `Deformation radius $L_d=\\sqrt{gH}/|f|$ = **${num(c / F / 1e3)} km**; inertial period ${hours(TAU / F)}. This wave: period **${hours(T)}**, frequency $${y.toFixed(3)}\\,|f|$.\nCrests move at ${num(r.phase)} m/s and energy at ${num(r.group)} m/s, against $\\sqrt{gH}$ = ${num(c)} m/s. Kinetic energy is **${num(r.energy)} times** the potential energy. ${q < 0.5 ? 'Long wave: the water mostly circles at nearly the inertial period.' : q > 3 ? 'Short wave: rotation hardly matters.' : 'Gravity and rotation both matter.'}`;
    } else {
      const s = spin.value ? 1 : 0, m = modesOf(width.value, width.value), key = `${width.value}|${s}`, at = table(key, m, s), now = Math.min(12, t);
      S.heat((x, y) => at(Math.abs(x), y)[0], { ...HEAT, range: [-0.6, 0.6], key }); const edge = 1.731 * width.value; for (const e of [-1, 1]) if (edge < 8) S.line(e * edge, 0, e * 8, 8 - edge, { color: 'ink', dash: true, width: 1.4 }); S.hline(now, { color: 'gold', width: 2.5 });
      P.hline(0, { color: 'faint' }); P.fn((x) => W.hump(m, x, 0, s).eta, { color: 'muted', dash: true, n: 120 }); if (s) P.fn((x) => W.hump(m, x, 0, s).rest, { color: 'green', width: 2, n: 120 }); P.fn((x) => W.hump(m, x, now, s).eta, { color: 'accent', width: 3, n: 160 });
      const z = W.hump(m, 0, now, s), kept = W.hump(m, 0, 0, 1).rest;
      read = `Time ${now.toFixed(1)}$/f$. Height at the centre: **${z.eta.toFixed(3)}** of the start. ${s ? `The balanced remainder there is ${kept.toFixed(3)}, so ${num(100 * kept, 2)}% of the peak survives as a slow geostrophic eddy or ridge and the rest leaves as waves.` : 'Without rotation the hump splits into two equal pulses and nothing stays behind.'}\nThe dashed rays leave the edges of the hump, where it is 5% high, at $\\sqrt{gH}$. No energy travels faster than that.`;
    }
  }, { period: 12, still: 4.3 });
  v.readout(() => read);
}

/* ── 6.2 ── */
export function kelvinViz(v) {
  const mode = v.select('where', [{ value: 'coast', label: 'along a coast' }, { value: 'equator', label: 'across the Pacific' }, { value: 'family', label: 'all equatorial waves' }], 'coast');
  const side = v.select('hemisphere', ['north', 'south'], 'north'), lat = v.slider('latitude (degrees)', 10, 70, 45, { step: 1 }), speed = v.slider('long-wave speed c (m/s)', 1, 220, 200, { log: true });
  const c2 = v.slider('ocean wave speed c (m/s)', 1.5, 3.5, W.ATLAS.equator, { step: 0.01 }), back = v.toggle('try it the other way', false);
  const kind = v.select('wave', [{ value: 'Kelvin', label: 'Kelvin' }, { value: 'mixed', label: 'mixed' }, { value: 'gravity', label: 'gravity n = 1' }, { value: 'rossby', label: 'Rossby n = 1' }], 'Kelvin'), kk = v.slider('zonal wavenumber × radius', -3, 3, 1, { step: 0.05 });
  const A = panel(v, 'Coastal wave from above', { x: [-6, 6], y: [-0.7, 4], xlabel: 'along the coast (deformation radii)', ylabel: 'offshore (radii)' });
  const B = panel(v, 'Height across the shore', { x: [0, 4], y: [0, 3], xlabel: 'distance offshore (deformation radii)', ylabel: 'height ÷ height at the coast' });
  const E = panel(v, 'A bump on the thermocline, from above', { x: [140, 280], y: [-10, 10], xlabel: 'longitude', ylabel: 'latitude', xticks: [[150, '150°E'], [180, '180°'], [210, '150°W'], [240, '120°W'], [270, '90°W']], yticks: [[-10, '10°S'], [-5, '5°S'], [0, '0°'], [5, '5°N'], [10, '10°N']] });
  const F = panel(v, 'Arrival along the equator', { x: [140, 280], y: [0, 120], xlabel: 'longitude', ylabel: 'days', xticks: [[150, '150°E'], [180, '180°'], [210, '150°W'], [240, '120°W'], [270, '90°W']] });
  const Q = panel(v, 'Frequencies of trapped waves', { x: [-4, 4], y: [0, 4.2], xlabel: 'wavenumber k (west ← → east)', ylabel: 'frequency' });
  const R = panel(v, 'Shape of the chosen wave', { x: [0, TAU], y: [-3, 3], xlabel: 'phase along the equator', ylabel: 'north–south (radii)', xticks: [[0, '0'], [Math.PI, '½'], [TAU, '1']] });
  const legend = legends(v, {
    coast: [['accent', 'trapped wave'], ['green', 'one deformation radius', { dash: true }], ['orange', 'raised surface', { area: true }], ['ink', 'current']],
    coastBack: [['red', 'reversed wave, rejected'], ['accent', 'the real, trapped wave', { dash: true }], ['green', 'one deformation radius', { dash: true }], ['orange', 'raised surface', { area: true }], ['ink', 'current']],
    equator: [['accent', 'path of the bump'], ['purple', 'speed measured by buoys', { dash: true }], ['green', 'height down to 37%', { dash: true }], ['gold', 'now', { dot: true }]],
    equatorBack: [['red', 'reversed wave, rejected'], ['accent', 'the real, eastward path', { dash: true }], ['green', 'where the real wave is down to 37%', { dash: true }], ['gold', 'now', { dot: true }]],
    family: [['green', 'Kelvin wave'], ['purple', 'mixed wave'], ['accent', 'gravity waves, n = 1, 2, 3'], ['orange', 'Rossby waves, n = 1, 2, 3'], ['gold', 'chosen wave', { dot: true }]] });
  let read = '';
  v.animate((t) => {
    legend(back.value && mode.value !== 'family' ? mode.value + 'Back' : mode.value);
    const m = mode.value; vis([side, lat, speed], m === 'coast'); vis([c2], m === 'equator'); vis([back], m !== 'family'); vis([kind, kk], m === 'family'); [A, B].forEach((s) => show(s, m === 'coast')); [E, F].forEach((s) => show(s, m === 'equator')); [Q, R].forEach((s) => show(s, m === 'family'));
    if (m === 'coast') {
      const f = Math.sign(side.value === 'north' ? 1 : -1), good = f, dir = back.value ? -good : good, T = (t / 12) * 12 - 1, p = { f, c: 1, dir }, bump = (x) => Math.exp(-(((x + dir * 5) / 1.1) ** 2)), at = (x, y) => W.coastalKelvin(p, bump, x, y, T);
      A.heat((x, y) => (y < 0 ? 0 : W.clamp(at(x, y), 0, 3)), { ...HEAT, range: [-1.05, 1.05], key: `${t}|${dir}|${f}` }); A.rect(-6, -0.7, 6, 0, { fill: 'gold', fillAlpha: 0.45, stroke: false }); A.line(-6, 0, 6, 0, { color: 'ink', width: 2 }); A.text('land', -5.7, -0.36, { size: 12, baseline: 'middle' });
      for (let x = -5.5; x <= 5.5; x += 0.8) for (const y of [0.3, 1, 1.8]) { const u = Math.min(1.2, at(x, y)) * dir * 0.75; if (Math.abs(u) > 0.1) A.arrow(x - u / 2, y, x + u / 2, y, { color: 'ink', head: 6, width: 2 }); }
      A.arrow(-dir * 1, 3.5, dir * 1, 3.5, { color: 'ink', width: 3.5 }); A.text(dir > 0 ? 'eastward' : 'westward', 0, 3.02, { align: 'center', size: 12, plate: true });
      B.setView([0, 4], [0, back.value ? 5 : 1.1]); B.fn((y) => Math.exp(-y), { color: 'accent', width: back.value ? 1.5 : 3, dash: back.value }); if (back.value) B.fn((y) => Math.exp(y), { color: 'red', width: 3 }); B.vline(1, { color: 'green', dash: true });
      const Ld = speed.value / Math.abs(W.coriolis(lat.value));
      read = `Speed ${num(speed.value)} m/s at latitude ${lat.value}°${f > 0 ? 'N' : 'S'}: deformation radius **${num(Ld / 1e3)} km**. The bump covers 1000 km of coast in ${hours(1e6 / speed.value)}.\n${back.value ? 'Reversed, the same balance makes the height **grow** offshore without limit. No wave with finite energy can do that, so this one does not exist.' : `The coast (south of the water here) is on the wave’s **${f > 0 ? 'right' : 'left'}**. At one radius offshore the height has fallen to 37%.`}`;
    } else if (m === 'equator') {
      const dir = back.value ? -1 : 1, deg = (2 * Math.PI * W.EARTH) / 360, rate = deg / (c2.value * 86400), day = Math.min(1, t / 10.5) * 131 * rate, there = t >= 10.5, start = back.value ? 270 : 150, p = { c: c2.value, dir }, bump = (x) => Math.exp(-((x / 8e5) ** 2)), at = (x, y) => W.equatorialKelvin(p, bump, (x - start) * deg, y * deg, day * 86400);
      E.heat((x, y) => W.clamp(at(x, y), 0, 3), { ...HEAT, range: [-1.05, 1.05], key: `${t}|${dir}|${c2.value}` }); E.hline(0, { color: 'ink', dash: true, width: 1 }); const Y = Math.sqrt((2 * c2.value) / W.beta(0)) / deg; for (const s of [-Y, Y]) E.hline(s, { color: 'green', dash: true });
      const x = start + (dir * c2.value * day * 86400) / deg; if (x > 141 && x < 279) E.arrow(x - dir * 5, 7.6, x + dir * 5, 7.6, { color: 'gold', width: 3.5 });
      F.line(start, 0, start + dir * 131, 131 * rate, { color: back.value ? 'red' : 'accent', width: 3 }); if (back.value) F.line(150, 0, 281, 131 * rate, { color: 'accent', dash: true, width: 1.8 }); else F.line(150, 0, 150 + (2.4 * 86400 * 120) / deg, 120, { color: 'purple', dash: true, width: 2 }); F.dot(W.clamp(x, 140, 280), day, { color: 'gold', r: 6 });
      read = `Day ${day.toFixed(0)}. ${back.value ? 'A westward copy would have to grow away from the equator. It is not a solution that stays near the equator, so **only the eastward wave exists**.' : `From 150°E to 90°W, ${num((120 * deg) / 1e6, 3)} thousand km, takes **${num(120 * rate, 3)} days** at ${c2.value.toFixed(2)} m/s. Its height falls to 37% at ${num((Y * deg) / 1e3)} km (${Y.toFixed(1)}°) from the equator.${there ? ' It has reached South America.' : ''}\nMoored buoys followed real pulses at 2.4 m/s (purple); 2.74 m/s is the median speed in an ocean atlas for this strip.`}`;
    } else {
      for (const n of [1, 2, 3]) { Q.fn((k) => W.matsuno(n, k).gravity, { color: 'accent', width: n === 1 ? 2.5 : 1.3 }); Q.fn((k) => W.matsuno(n, k).rossby, { domain: [-4, -0.001], color: 'orange', width: n === 1 ? 2.5 : 1.3 }); }
      Q.fn((k) => W.matsuno(0, k).mixed, { color: 'purple', width: 2.5 }); Q.fn((k) => k, { domain: [0, 4], color: 'green', width: 3 }); Q.vline(0, { color: 'faint' });
      const K = kind.value, k = K === 'Kelvin' ? Math.max(0.2, Math.abs(kk.value)) : K === 'rossby' ? -Math.max(0.2, Math.abs(kk.value)) : kk.value, q = W.equatorialMode(K, k), d = 1e-4, cg = (W.equatorialMode(K, k + d).w - W.equatorialMode(K, k - d).w) / (2 * d), th = (t / 12) * TAU * 2, flat = Math.abs(k) < 0.025, sg = flat ? 0 : k < 0 ? -1 : 1; Q.dot(k, q.w, { color: 'gold', r: 7 });
      let big = 0, fast = 0; for (let y = -3; y <= 3; y += 0.1) { big = Math.max(big, Math.abs(q.P(y))); fast = Math.max(fast, Math.abs(q.U(y)), Math.abs(q.V(y))); }
      R.heat((x, y) => (q.P(y) * Math.sin(sg * x - th)) / big, { ...HEAT, range: [-1.6, 1.6], key: `${t}|${K}|${k}` }); R.hline(0, { color: 'ink', dash: true, width: 1 }); const ratio = R.sx / Math.abs(R.sy);
      for (let i = 0; i < 12; i++) for (let y = -2.4; y <= 2.5; y += 0.8) { const x = ((i + 0.5) * TAU) / 12, a = sg * x - th, u = ((q.U(y) * Math.sin(a)) / fast) * 0.55, w = ((q.V(y) * Math.cos(a)) / fast) * 0.55 * ratio; if (Math.hypot(u, w / ratio) > 0.03) R.arrow(x - u / 2, y - w / 2, x + u / 2, y + w / 2, { color: 'ink', head: 4, width: 1.4 }); }
      const c = W.ATLAS.equator, unit = Math.sqrt(W.beta(0) * c), len = Math.sqrt(c / W.beta(0)); const way = (x) => (Math.abs(x) < 1e-3 ? 'nowhere' : x > 0 ? 'east' : 'west');
      read = `At $k=${k.toFixed(2)}$, $\\omega=${q.w.toFixed(3)}$. With $c$ = ${c} m/s that is a period of **${hours(TAU / (q.w * unit))}**${Math.abs(k) > 0.05 ? ` and a wavelength of ${num((TAU * len) / Math.abs(k) / 1e3)} km` : ''}.\n${flat ? 'There are no crests: the whole equator swings in step, at the same moment everywhere. Energy moves' : `Crests move **${way(q.w / k)}** and energy`} **${way(cg)}**. ${K === 'Kelvin' ? 'The Kelvin wave exists only for $k>0$; the slider sets its size.' : K === 'rossby' ? 'Rossby waves exist only for $k<0$ here; the slider sets the size.' : ''}`;
    }
  }, { period: 12, still: 5 });
  v.readout(() => read);
}

/* ── 6.3 ── */
export function rossbyViz(v) {
  const mode = v.select('fluid', [{ value: 'air', label: 'westerly wind' }, { value: 'sea', label: 'ocean at rest' }], 'air');
  const lat = v.slider('latitude (degrees)', 20, 65, 45, { step: 1 }), wind = v.slider('wind U (m/s)', 0, 50, 15, { step: 1 }), wave = v.slider('east–west wavelength (km)', 2000, 14000, 5000, { step: 100 }), tall = v.slider('north–south wavelength (km)', 4000, 20000, 10000, { step: 500 });
  const lat2 = v.slider('ocean latitude (degrees)', 10, 50, 25, { step: 1 }), wave2 = v.slider('ocean wavelength (km)', 100, 2000, 600, { step: 20 });
  const A = panel(v, 'A displaced line of fluid, from above', { x: [0, 14], y: [-2.6, 2.6], xlabel: 'east (1000 km)', ylabel: 'north (1000 km)' });
  const B = panel(v, 'Speed of the crests', { xlabel: 'east–west wavelength (km)', ylabel: 'eastward speed (m/s)' });
  const C = panel(v, 'Vorticity budget of the marked column', { x: [-0.6, 3.6], y: [-1.3, 1.3], xticks: [[0, 'planet'], [1, 'spin'], [2, 'stretch'], [3, 'sum']], ylabel: 'change ÷ largest βY' });
  const legend = legends(v, {
    air: [['gold', 'line of fluid that began on one latitude'], ['red', 'marked column', { dot: true }], ['orange', 'counterclockwise spin', { area: true }], ['blue', 'clockwise spin', { area: true }], ['green', 'wind speed', { dash: true }], ['purple', 'crest direction, and the wave that stands still']],
    sea: [['gold', 'line of fluid that began on one latitude'], ['red', 'marked column', { dot: true }], ['orange', 'counterclockwise spin', { area: true }], ['blue', 'clockwise spin', { area: true }], ['teal', 'long-wave limit', { dash: true }], ['purple', 'crest direction']] });
  let read = '';
  v.animate((t) => {
    legend(mode.value);
    const air = mode.value === 'air'; vis([lat, wind, wave, tall], air); vis([lat2, wave2], !air);
    const L = (air ? wave.value : wave2.value) * 1e3, phi = air ? lat.value : lat2.value, b = W.beta(phi), U = air ? wind.value : 0, k = TAU / L, l = air ? TAU / (tall.value * 1e3) : 0, Ld = W.atlasSpeed(phi) / W.coriolis(phi), F = air ? 0 : 1 / Ld ** 2, r = W.rossby({ b, k, l, F, U });
    const secs = air ? t * 0.5 * 86400 : t * 12 * 86400, span = air ? 14e6 : 2e6, half = air ? 2.6e6 : 0.37e6, unit = air ? 1e6 : 1e6, amp = Math.min(half * 0.3, L * 0.16); // line displacement
    A.setView([0, span / unit], [-half / unit, half / unit]); const phase = (x) => k * x - r.w * secs, cy = (y) => Math.cos(l * y);
    // Y = amp·cos(phase)·cos(ly); ψ = βY/(K²+F); ζ = −K²ψ; northward velocity ψ_x.
    const psi = (x, y) => Math.cos(phase(x)) * cy(y), K2 = k * k + l * l;
    A.heat((x, y) => -psi(x * unit, y * unit), { ...HEAT, range: [-1.7, 1.7], key: `${t}|${mode.value}|${L}|${phi}|${U}|${l}` }); A.hline(0, { color: 'ink', dash: true, width: 1 });
    A.fn((x) => (amp * Math.cos(phase(x * unit))) / unit, { color: 'gold', width: 3.5 });
    const step = span / 15, len = half * 0.28; for (let i = 0; i < 15; i++) for (const y of [-0.72, -0.36, 0.36, 0.72]) { const x = (i + 0.5) * step, vn = -Math.sin(phase(x)) * cy(y * half); if (Math.abs(vn) > 0.12) { const h = (vn * len) / unit; A.arrow(x / unit, (y * half) / unit - h / 2, x / unit, (y * half) / unit + h / 2, { color: 'ink', head: 5, width: 1.6 }); } }
    const far = 0.3 * span + U * secs, x0 = far > span ? far - Math.ceil((far - span) / L) * L : far, // re-enter by whole wavelengths, so the column keeps its place in the wave
       Y = Math.cos(phase(x0)); A.dot(x0 / unit, (amp * Y) / unit, { color: 'red', r: 7 });
    const dir = Math.abs(r.phase) < 0.02 * (air ? 10 : 0.01) ? 0 : Math.sign(r.phase); if (dir) A.arrow(span * 0.5 / unit - dir * span * 0.05 / unit, (half * 0.9) / unit, span * 0.5 / unit + dir * span * 0.05 / unit, (half * 0.9) / unit, { color: 'purple', width: 3.5 });
    const spin = (-K2 / (K2 + F)) * Y, stretch = (-F / (K2 + F)) * Y; C.hline(0, { color: 'ink', width: 1 }); C.bars([Y, spin, stretch, Y + spin + stretch], { x0: 0, dx: 1, barWidth: 0.6, color: (_, i) => ['muted', spin > 0 ? 'orange' : 'blue', 'teal', 'green'][i] }); C.dot(3, Y + spin + stretch, { color: 'green', r: 5 });
    const q = air ? 1 : 100, lo = air ? 1000 : 50, hi = air ? 14000 : 2000, speed = (x) => q * W.rossby({ b, k: TAU / (x * 1e3), l, F, U }).phase, ends = [speed(hi), q * U]; B.setLabels(undefined, air ? 'eastward speed (m/s)' : 'eastward speed (cm/s)');
    B.setView([0, hi * 1.04], air ? [Math.min(-20, ends[0] * 1.1), Math.max(10, U * 1.15)] : [1.2 * -q * b * Ld * Ld, 0.15 * q * b * Ld * Ld]); B.hline(0, { color: 'ink', width: 1 }); if (air && U) B.hline(U, { color: 'green', dash: true }); if (!air) B.hline(-q * b * Ld * Ld, { color: 'teal', dash: true });
    B.fn(speed, { domain: [lo, hi], color: 'accent', width: 3 }); B.dot(L / 1e3, q * r.phase, { color: 'gold', r: 7 });
    const S2 = U ? b / U - l * l : -1, still = S2 > 0 ? TAU / Math.sqrt(S2) : null; if (still && still < hi * 1e3) B.vline(still / 1e3, { color: 'purple', dash: true });
    read = air ? `$\\beta$ = ${num(b * 1e11)}$\\times10^{-11}$ m⁻¹s⁻¹. Relative to the wind the crests move west at ${num(U - r.phase)} m/s; over the ground they move **${dir === 0 ? 'hardly at all' : `${dir > 0 ? 'east' : 'west'} at ${num(Math.abs(r.phase))} m/s`}** (day ${(secs / 86400).toFixed(1)}).\n${still && still < TAU * W.EARTH * Math.cos(phi * RAD) ? `The wave that stands still in this wind has wavelength **${num(still / 1e3)} km** (${still < hi * 1e3 ? 'purple' : 'off the right of the chart'}); shorter ones are carried east, longer ones move west.` : U ? 'In this wind no wave of this north–south size that fits round the Earth stands still. All are carried east.' : 'With no wind every crest moves west.'}` : `Deformation radius ${num(Ld / 1e3)} km. Crests move **west at ${num(-100 * r.phase)} cm/s**; the long-wave limit is $\\beta L_d^2$ = ${num(100 * b * Ld * Ld)} cm/s.\nA long wave would need **${num(1e7 / (b * Ld * Ld) / (365.25 * 86400))} years** to cross 10 000 km here. Day ${(secs / 86400).toFixed(0)}.`;
  }, { period: 20, still: 4 });
  v.readout(() => read);
}

/* ── 6.4 ── */
export function packetViz(v) {
  const mode = v.select('experiment', [{ value: 'open', label: 'open ocean' }, { value: 'wall', label: 'western boundary' }, { value: 'circle', label: 'any direction' }], 'open');
  const kap = v.slider('wavenumber × deformation radius', 0.2, 4, 2.2, { step: 0.05 }), kap2 = v.slider('incoming wavenumber × radius', 0.4, 0.7, 0.5, { step: 0.05 }), lat = v.slider('latitude (degrees)', 10, 50, 30, { step: 1 });
  const freq = v.slider('frequency ÷ highest possible', 0.3, 0.98, 0.7, { step: 0.02 }), ang = v.slider('position on the circle (degrees)', 0, 355, 150, { step: 5 });
  const H = panel(v, 'Where the wave is, over time', { x: [-60, 60], y: [0, 160], xlabel: 'east (km)', ylabel: 'days' });
  const P = panel(v, 'The packet now', { x: [-60, 60], y: [-1.5, 1.5], xlabel: 'east (km)', ylabel: 'streamfunction' });
  const D = panel(v, 'Frequency against wavenumber', { x: [0, 4.2], y: [0, 0.6], xlabel: 'westward wavenumber × radius', ylabel: 'frequency ÷ βL' });
  const C = panel(v, 'All waves of this frequency', { equal: true, x: [-3.6, 0.6], y: [-2, 2], xlabel: 'eastward wavenumber × radius', ylabel: 'northward' });
  const S = panel(v, 'Crests from above', { x: [-8, 8], y: [-6, 6], equal: true, xlabel: 'east (radii)', ylabel: 'north (radii)' });
  const NX = 400, open = memo((q) => { const half = Math.min(60, 80 / q); return { range: [-half, half], line: W.rows(W.rossbyPacket(q, 0.1 + 0.03 * q), -half, half, NX) }; }), wall = memo((q) => ({ range: [0, 60], line: W.rows(W.wallWaves(W.wallPacket(q, 0.07, 45)), 0, 60, NX) }));
  const legend = legends(v, {
    open: [['purple', 'crests (phase speed)', { dash: true }], ['gold', 'energy (group velocity)'], ['accent', 'wave, and its dispersion curve'], ['green', 'energy stands still here', { dash: true }]],
    wall: [['gold', 'energy, in and out'], ['purple', 'phase speed', { dash: true }], ['accent', 'wave, and its dispersion curve'], ['orange', 'reflected wave', { dot: true }], ['green', 'energy stands still here', { dash: true }]],
    circle: [['purple', 'wavevector and crest direction'], ['gold', 'energy direction'], ['accent', 'every wave of this frequency']] });
  let read = '';
  v.animate((t) => {
    legend(mode.value);
    const M = mode.value, line = M !== 'circle'; vis([kap], M === 'open'); vis([kap2], M === 'wall'); vis([lat], line); vis([freq, ang], !line); [H, P, D].forEach((s) => show(s, line)); [C, S].forEach((s) => show(s, !line));
    const Ld = W.atlasSpeed(lat.value) / W.coriolis(lat.value), b = W.beta(lat.value), X = Ld / 1e3, T = 1 / (b * Ld) / 86400, cm = 100 * b * Ld * Ld, cg = (q) => (q * q - 1) / (1 + q * q) ** 2, cp = (q) => -1 / (1 + q * q), wf = (q) => q / (1 + q * q);
    if (line) {
      const q = M === 'open' ? kap.value : kap2.value, end = M === 'open' ? 160 : 320, now = (t / 16) * end, { range, line: along } = M === 'open' ? open(q, q) : wall(q, q), step = (range[1] - range[0]) / (NX - 1), xs = seq(range[0] * X, range[1] * X, NX - 1, (x) => x);
      H.setView([range[0] * X, range[1] * X], [0, end * T]); const tall = Math.abs(H.sy) / 2; let had, row; // one exact sum for every two pixel rows
      H.heat((x, y) => { const j = Math.round(y * tall); if (j !== had) { had = j; row = along(j / tall / T).re; } const u = W.clamp((x / X - range[0]) / step, 0, NX - 1.001), i = Math.floor(u); return row[i] + (u - i) * (row[i + 1] - row[i]); }, { ...HEAT, res: 1, range: [-1.1, 1.1], key: `${M}|${q}|${lat.value}` }); H.hline(now * T, { color: 'ink', width: 1.5 });
      const from = M === 'open' ? 0 : 45; const ray = (x0, t0, u, color) => H.line(x0 * X, t0 * T, (x0 + u * (end - t0)) * X, end * T, { color, width: 2.5, dash: color === 'purple' });
      P.setView([range[0] * X, range[1] * X], M === 'open' ? [-1.25, 1.25] : [-2.2, 2.2]); P.hline(0, { color: 'faint' });
      if (M === 'open') { ray(0, 0, cg(q), 'gold'); ray(0, 0, cp(q), 'purple'); const { re, im } = along(now, true); for (const e of [-1, 1]) P.path(xs.map((x, i) => [x, e * Math.hypot(re[i], im[i])]), { color: 'gold', width: 2 }); P.path(xs.map((x, i) => [x, re[i]]), { color: 'accent', width: 2.2 }); } else {
        const hit = from / -cg(q); H.line(from * X, 0, 0, hit * T, { color: 'gold', width: 2.5 }); ray(0, hit, cg(1 / q), 'gold'); P.vline(0, { color: 'ink', width: 5 }); const { re } = along(now); P.path(xs.map((x, i) => [x, re[i]]), { color: 'accent', width: 2.2 }); }
      D.fn(wf, { color: 'accent', width: 3 }); D.vline(1, { color: 'green', dash: true }); const mark = (p, color) => { const s = cg(p); D.line(0, 0, 4.2, (4.2 * wf(p)) / p, { color: 'purple', dash: true, width: 1.8 }); D.line(p - 0.9, wf(p) + 0.9 * s, p + 0.9, wf(p) - 0.9 * s, { color: 'gold', width: 3 }); D.dot(p, wf(p), { color, r: 6 }); }; mark(q, 'gold'); if (M === 'wall') { D.hline(wf(q), { color: 'muted', dash: true }); mark(1 / q, 'orange'); }
      const E = cg(q), way = Math.abs(E) < 0.004 ? 'stays put' : `goes **${E > 0 ? 'east' : 'west'}** at ${num(Math.abs(E) * cm)} cm/s`;
      read = M === 'open' ? `At ${lat.value}° the radius is ${num(X)} km. Wavelength ${num((TAU * X) / q)} km, period ${num((TAU * T) / wf(q))} days. Crests go **west** at ${num(-cp(q) * cm)} cm/s; the packet ${way}.\nWaves longer than ${num(TAU * X)} km (left of the green line) carry energy west, shorter ones east, at most one eighth as fast.` : `A long wave (${num((TAU * X) / q)} km) brings energy west at ${num(-E * cm)} cm/s. The boundary returns it at the **same frequency** as a short wave (${num(TAU * X * q)} km) that carries energy east at only ${num(cg(1 / q) * cm)} cm/s.\nThe crests of the short wave still move west, toward the wall. Slower energy means more of it per kilometre: **${num(1 / (q * q))} times** as dense.`;
    } else {
      const w = freq.value / 2, c0 = -1 / (2 * w), R = Math.sqrt(c0 * c0 - 1), a = ang.value * RAD, k = c0 + R * Math.cos(a), l = R * Math.sin(a), K = k * k + l * l + 1, g = [(k * k - l * l - 1) / (K * K), (2 * k * l) / (K * K)], G = Math.hypot(...g), n = Math.hypot(k, l);
      const far = Math.max(1.6, R * 1.25); C.setView([c0 - far, Math.max(0.5, c0 + far)], [-far, far]); C.circle(c0, 0, R, { color: 'accent', width: 3 }); C.hline(0, { color: 'faint' }); C.vline(0, { color: 'faint' }); C.dot(c0, 0, { color: 'muted', r: 4 }); C.arrow(0, 0, k, l, { color: 'purple', width: 3 }); C.arrow(k, l, k + (g[0] / G) * R * 0.75, l + (g[1] / G) * R * 0.75, { color: 'gold', width: 3.5 }); C.dot(k, l, { color: 'purple', r: 5 });
      S.heat((x, y) => Math.cos(k * x + l * y - w * t * 6), { ...HEAT, range: [-1.7, 1.7], key: `${t}|${k}|${l}` }); S.arrow(0, 0, (5.4 * k) / n, (5.4 * l) / n, { color: 'purple', width: 3.5 }); S.arrow(0, 0, (4 * g[0]) / G, (4 * g[1]) / G, { color: 'gold', width: 3.5 });
      read = `Wavevector $(${num(k)},\\,${num(l)})/L_d$. Crests always have a **westward** part to their motion, because the whole circle lies at negative $k$.\nEnergy moves ${Math.abs(g[0]) < 0.05 * G ? `due **${g[1] > 0 ? 'north' : 'south'}**` : `**${g[0] > 0 ? 'east' : 'west'}**${Math.abs(g[1]) < 0.05 * G ? '' : g[1] > 0 ? ' and north' : ' and south'}`}, straight toward the centre of the circle, at ${num(G)}$\\,\\beta L_d^2$.`;
    }
  }, { period: 16, still: 7 });
  v.readout(() => read);
}

/* ── 6.5 ── */
export function internalViz(v) {
  const mode = v.select('show', [{ value: 'tank', label: 'laboratory tank' }, { value: 'sea', label: 'tide in the ocean' }], 'tank');
  const w = v.slider('shaking frequency ω (rad/s)', 0.1, 1.4, 0.5, { step: 0.02 }), N = v.slider('buoyancy frequency N (rad/s)', 0.5, 1.5, 1, { step: 0.05 }), R = v.slider('cylinder radius (cm)', 0.5, 3, 1.5, { step: 0.1 }), nu = v.slider('viscosity (water = 1)', 1, 50, 1, { log: true });
  const lat = v.slider('latitude (degrees)', 0, 80, 30, { step: 1 }), deep = v.slider('deep-water N (10⁻³ rad/s)', 0.2, 2, 0.6, { step: 0.05 });
  const A = panel(v, 'Side view: horizontal velocity and density layers', { equal: true, x: [-13, 13], y: [-9, 9], xlabel: 'cylinder radii', ylabel: 'cylinder radii', weight: 1.4 });
  const B = panel(v, 'Beam angle to the horizontal', { x: [0, 1.4], y: [0, 95], xlabel: 'ω ÷ N', ylabel: 'degrees' });
  const C = panel(v, 'Across one beam, 10 radii out', { x: [-3, 3], y: [0, 1.5], xlabel: 'distance across the beam (radii)', ylabel: 'speed ÷ cylinder speed' });
  const S = panel(v, 'A beam from the sea floor (depth stretched)', { x: [0, 400], y: [-4000, 0], xlabel: 'km', ylabel: 'depth (m)', yticks: [[0, '0'], [-1000, '1000'], [-2000, '2000'], [-3000, '3000'], [-4000, '4000']], weight: 1.4 });
  const Q = panel(v, 'Stratification', { x: [0, 8.5], y: [-4000, 0], xlabel: 'N (10⁻³ rad/s)', yticks: [[0, '0'], [-1000, '1000'], [-2000, '2000'], [-3000, '3000'], [-4000, '4000']], minWidth: 220, weight: 0.6 });
  const table = memo(() => W.beamTable(1e-4, 8, 40, 361, 9)), field = memo((beams, lam) => { const T = table(1); return sample((x, z) => { const q = W.crossField(T, beams, lam, x, z); return [...q.u, ...q.w]; }, [-24, 24], [-15, 15], 240, 150); });
  const legend = legends(v, {
    tank: [['gold', 'energy, and this case'], ['purple', 'crests'], ['orange', 'moving right', { area: true }], ['blue', 'moving left', { area: true }], ['ink', 'density layers'], ['green', 'lines grazing the cylinder', { dash: true }]],
    still: [['orange', 'moving right', { area: true }], ['blue', 'moving left', { area: true }], ['gold', 'this case'], ['accent', 'beam angle, where beams exist']],
    sea: [['accent', 'beams of the twice-daily tide'], ['gold', 'follow one beam', { dot: true }], ['teal', 'buoyancy frequency N'], ['purple', 'tidal frequency', { dash: true }]] });
  let read = '';
  v.animate((t) => {
    legend(mode.value === 'tank' && w.value >= N.value ? 'still' : mode.value);
    const tank = mode.value === 'tank'; vis([w, N, R, nu], tank); vis([lat, deep], !tank); [A, B, C].forEach((s) => show(s, tank)); [S, Q].forEach((s) => show(s, !tank));
    if (tank) {
      const ratio = w.value / N.value, a = W.beamAngle(w.value, N.value), ph = (t / 3) * TAU, cs = Math.cos(ph), sn = Math.sin(ph);
      B.vband(1, 1.4, { color: 'red', alpha: 0.12 }); B.fn((x) => Math.asin(x) / RAD, { domain: [0, 1], n: 300, color: 'accent', width: 3 }); 
      if (a) {
        B.text('no beams', 1.2, 45, { align: 'center', size: 12, color: 'red' }); B.dot(ratio, a / RAD, { color: 'gold', r: 7 }); const lam = (nu.value * 1e-6 * Math.tan(a)) / (2 * (R.value / 100) ** 2 * w.value), beams = W.crossBeams(a), key = `${ratio}|${lam}`, at = field(key, beams, lam), re = (p, q) => p * cs + q * sn; // Re[z e^{−iωt}]
        A.heat((x, z) => { const q = at(x, z); return re(q[0], q[1]); }, { ...HEAT, range: [-0.75, 0.75], key: `${t}|${key}` });
        for (let z0 = -10; z0 <= 10; z0 += 2) A.path(seq(A.bounds.x[0], A.bounds.x[1], 150, (x) => { if (Math.hypot(x, z0) < 1.3) return null; const q = at(x, z0); return [x, z0 + 0.7 * re(-q[3], q[2])]; }), { color: 'ink', width: 1, alpha: 0.75 });
        const top = beams[0], o = Math.min(8.5, 5 / Math.sin(a)), px = o * top.s[0], pz = o * top.s[1]; A.arrow(px, pz, px + 3.2 * top.s[0], pz + 3.2 * top.s[1], { color: 'gold', width: 3.5 }); A.arrow(px, pz, px + 2.4 * top.n[0], pz + 2.4 * top.n[1], { color: 'purple', width: 3.5 });
        const L = lam * 10, amp = (s) => Math.hypot(...W.beamProfile(L, s)) / 2; C.setView([-3, 3], [0, 1.2 * Math.max(0.2, ...seq(-3, 3, 40, amp))]); C.fn(amp, { color: 'accent', width: 2.5, n: 160 }); for (const s of [-1, 1]) C.vline(s, { color: 'green', dash: true });
        read = `$\\omega/N=${ratio.toFixed(2)}$: beams leave at **${(a / RAD).toFixed(1)}°** to the horizontal, whatever the size of the cylinder. Shaking period ${num(TAU / w.value)} s, buoyancy period ${num(TAU / N.value)} s.\nEnergy runs out along the gold arrow while the crests slide across it along the purple one: upward energy, downward phase. ${Math.max(...seq(0, 1.2, 40, amp)) > 1.05 * amp(0) ? 'Each beam still has two bright edges, near the lines that graze the cylinder.' : amp(0) < 0.05 ? 'Viscosity has almost destroyed the beam ten radii out.' : 'Viscosity has merged the two edges of each beam into one.'}`;
      } else {
        const e = Math.max(1.02, ratio); B.vline(Math.min(ratio, 1.39), { color: 'gold', width: 3 }); if (ratio > 1.4) B.text(`${ratio.toFixed(2)} →`, 1.37, 20, { align: 'right', size: 12, color: 'gold', plate: true }); B.text('no beams', 1.2, 45, { align: 'center', size: 12, color: 'red', plate: true }); A.heat((x, z) => W.clamp(4 * W.evanescent(e, x, z).u * cs, -2, 2), { ...HEAT, range: [-0.9, 0.9], key: `${t}|${ratio}` }); A.circle(0, 0, 2, { fill: 'faint', fillAlpha: 0.5, color: 'muted', dash: true });
        C.setView([-3, 3], [0, 1.5]); C.text('no beam to cut across', 0, 0.75, { align: 'center', size: 12 });
        read = `$\\omega/N=${ratio.toFixed(2)}$, not below 1: the shaking is too fast for buoyancy to follow. **No beams form.** The motion dies away from the cylinder. Its pattern stands still: every part peaks at the same moment, up in some places and down in others, so no energy is carried off.\nThe picture is then the far field of a small shaken body, drawn with exaggerated strength.`;
      }
      A.circle(0, tank ? 0.18 * Math.sin(ph) : 0, 1, { fill: 'ink', fillAlpha: 0.9, color: 'ink' });
    } else {
      const prof = (z) => W.oceanN(z, 0.006, 700, deep.value * 1e-3), f = W.coriolis(lat.value), can = f < W.M2, rays = can ? [0, 25].map((x0) => W.tideRay(lat.value, { x0: x0 * 1e3, N: prof, length: 400e3 - x0 * 1e3 })) : [];
      S.rect(0, -4000, 400, -3960, { fill: 'gold', fillAlpha: 0.6, stroke: false }); rays.forEach((r) => S.path(r.map(([x, z]) => [x / 1e3, z]), { color: 'accent', width: 2.5 })); if (rays[0]) { const i = Math.min(rays[0].length - 1, Math.floor((t / 12) * rays[0].length)), p = rays[0][i]; S.dot(p[0] / 1e3, p[1], { color: 'gold', r: 7 }); } else S.text('no freely travelling M2 waves here', 200, -2000, { align: 'center', size: 13, color: 'red' });
      Q.path(seq(-4000, 0, 120, (z) => [prof(z) * 1e3, z]), { color: 'teal', width: 3 }); Q.vline(W.M2 * 1e3, { color: 'purple', dash: true });
      const ang = (z) => { const q = W.beamAngle(W.M2, prof(z), f); return q === null ? null : q / RAD; }, d = ang(-3900), u = ang(-300);
      read = can ? `Twice-daily tide (M2) at ${lat.value}°. Slope to the horizontal: **${d === null ? 'none near the bottom, where N is below the tidal frequency' : `${d.toFixed(1)}° near the bottom`}** and ${u.toFixed(2)}° at 300 m depth, where N is larger.\nThe section is stretched ${num((Math.abs(S.sy) * 1000) / S.sx, 2)} times vertically, so the beam looks far steeper than it is.` : `At ${lat.value}° the inertial frequency exceeds the M2 frequency. Beams need $|f|<\\omega<N$, so beyond **74.5°** this tide makes none.`;
    }
  }, { period: 12, still: 3.4 });
  v.readout(() => read);
}

/* ── 6.6 ── */
export function tideViz(v) {
  const mode = v.select('show', [{ value: 'gulf', label: 'a rotating gulf' }, { value: 'north', label: 'North Sea gauges' }], 'gulf');
  const lat = v.slider('latitude (degrees)', -60, 60, 55, { step: 1 }), depth = v.slider('depth (m)', 40, 120, 60, { step: 2 }), wide = v.slider('width (km)', 150, 600, 450, { step: 10 }), fr = v.slider('friction (10⁻⁵ s⁻¹)', 0, 4, 0, { step: 0.1 });
  const A = panel(v, 'Tide height, from above', { x: [0, 1100], y: [0, 450], xlabel: 'distance from the closed end (km)', ylabel: 'across (km)', weight: 1.4 });
  const B = panel(v, 'Tide along the two coasts', { x: [0, 1100], y: [0, 3], xlabel: 'distance from the closed end (km)', ylabel: 'amplitude ÷ incoming wave' });
  const Mx = v.stage({ title: 'M2 tide at 29 gauges', height: 380, minWidth: 285, weight: 1, axes: false }), map = v.globe(Mx, { projection: 'mercator', center: [3, 55.6], zoom: 34, graticule: 5, drag: false });
  const T = panel(v, 'High water runs round the coast', { x: [-0.5, 24.5], y: [0, 36], height: 380, xlabel: 'gauges, counterclockwise from Wick', ylabel: 'lunar hours after Wick', xticks: [[0, 'Wick'], [6, 'Cromer'], [11, 'Vlissingen'], [18, 'Cuxhaven']] });
  const calc = memo((p) => { const g = W.gulfTide(p); return { g, at: sample((x, y) => g.eta(x, y), [0, 1.1e6], [0, p.W], 130, 50), pts: W.zeros(g.eta, [0, 1.1e6], [0, p.W], 90, 36) }; });
  const skip = new Set(['Lerwick', 'F3 platform', 'K13a platform', 'Bergen']), coast = PORTS.filter((p) => !skip.has(p[0])); let turn = 0; const lags = coast.map((p, i) => { if (i && p[4] + turn < coast[i - 1][4] + turn - 180 + 0) turn += 360; return p[4] + turn; }), first = lags[0];
  const legend = legends(v, {
    gulf: [['orange', 'water high', { area: true }], ['blue', 'water low', { area: true }], ['ink', 'high water, one line per lunar hour'], ['purple', 'high or low water now'], ['gold', 'amphidromic point', { dot: true }], ['accent', 'height at the top coast (y = width)'], ['orange', 'at the bottom coast (y = 0)', { dash: true }]],
    north: [['orange', 'water high', { area: true }], ['blue', 'water low', { area: true }], ['ink', 'clock hand: hour of high water'], ['gold', 'amphidromic area; high water now', { dot: true }], ['accent', 'time of high water, gauge by gauge']] });
  let read = '';
  v.animate((t) => {
    legend(mode.value);
    const gulf = mode.value === 'gulf', wt = (t / 12) * TAU, cs = Math.cos(wt), sn = Math.sin(wt); vis([lat, depth, wide, fr], gulf); [A, B].forEach((s) => show(s, gulf)); [Mx, T].forEach((s) => show(s, !gulf));
    const clock = `${((t / 12) * 12.42).toFixed(1)} h into a 12.42 h tide`;
    if (gulf) {
      const p = { lat: lat.value, H: depth.value, W: wide.value * 1e3, r: fr.value * 1e-5 }, key = JSON.stringify(p), { g, at, pts } = calc(key, p), f = g.f, S = 1e3; A.setView([0, 1100], [0, wide.value]);
      A.heat((x, y) => { const z = at(x * S, y * S); return z[0] * cs + z[1] * sn; }, { ...HEAT, range: [-2.6, 2.6], key: `${t}|${key}` });
      for (let h = 0; h < 6; h++) { const a = (h * TAU) / 12, c = Math.cos(a), s = Math.sin(a); A.contour((x, y) => { const z = at(x * S, y * S); return z[1] * c - z[0] * s; }, [0], { color: 'ink', width: 1, alpha: 0.55, res: 90 }); }
      A.contour((x, y) => { const z = at(x * S, y * S); return z[1] * cs - z[0] * sn; }, [0], { color: 'purple', width: 2.5, res: 110 }); for (const q of pts) A.dot(q.x / S, q.y / S, { color: 'gold', r: 7 });
      const amp = (y) => (x) => Math.hypot(...at(x * S, y)), peak = Math.max(2.2, ...seq(0, 1100, 40, amp(0)), ...seq(0, 1100, 40, amp(p.W))); B.setView([0, 1100], [0, peak * 1.08]); B.fn(amp(p.W), { color: 'accent', width: 3 }); B.fn(amp(0), { color: 'orange', width: 3, dash: [8, 6] }); B.hline(0, { color: 'ink', width: 1 });
      const pi = Math.PI / g.k[0] / S, turns = new Set(pts.map((q) => q.sense)), outer = pts.reduce((a, q) => (!a || q.x > a.x ? q : a), null), off = outer ? outer.y / S - wide.value / 2 : 0;
      read = `${clock}. Tidal wave speed ${num(g.c)} m/s; half a wavelength is **${num(pi)} km**. ${Math.abs(lat.value) < 1 ? 'Without rotation the zero-range points spread into lines across the gulf.' : pts.length ? `${pts.length} amphidromic ${pts.length === 1 ? 'point' : 'points'} in view, high water turning **${turns.size > 1 ? 'both ways' : turns.has(1) ? 'counterclockwise' : 'clockwise'}**.` : 'No amphidromic point lies inside this stretch of water.'}\n${!g.trapped ? 'This gulf is too wide for the simple picture: a second kind of wave can now travel along it, and it moves the points about.' : !pts.length || Math.abs(lat.value) < 1 ? '' : fr.value === 0 ? 'With no friction the points sit on the centre line.' : `Friction weakens the returning wave and moves the outermost point ${num(Math.abs(off), 2)} km off centre, away from the coast the incoming tide follows.`}`;
    } else {
      map.draw({ land: true, graticule: 5 }); const u = Math.abs(map.project(4, 55)[0] - map.project(3, 55)[0]);
      for (const [name, lo, la, a, lag] of PORTS) { const [x, y] = map.project(lo, la), r = u * (0.2 + 0.32 * a), q = Math.PI / 2 - lag * RAD, now = a * Math.cos(wt - lag * RAD); Mx.circle(x, y, r, { fill: now > 0 ? 'orange' : 'blue', fillAlpha: 0.15 + 0.7 * Math.min(1, Math.abs(now) / Math.max(0.3, a)), color: 'ink', width: 1 }); Mx.line(x, y, x + r * Math.cos(q), y + r * Math.sin(q), { color: 'ink', width: 2 }); }
      for (const [lo, la] of [[2.7, 52.4], [5.4, 55.5], [4.8, 58.6]]) map.dot([lo, la], { color: 'gold', r: 6 });
      T.hline(0, { color: 'faint' }); T.path(lags.map((q, i) => [i, (q - first) / 30]), { color: 'accent', width: 2 }); const highNow = (p) => Math.abs((((p[4] - (t / 12) * 360 + 540) % 360) + 360) % 360 - 180) < 15; coast.forEach((p, i) => T.dot(i, (lags[i] - first) / 30, { color: highNow(p) ? 'gold' : 'accent', r: highNow(p) ? 7 : 4 }));
      const near = coast.filter(highNow).map((p) => p[0]);
      read = `${clock}. High water within half an hour at: **${near.length ? near.join(', ') : 'none of the coastal gauges'}**.\nImmingham’s M2 amplitude is 2.26 m, Lowestoft’s 0.69 m and the F3 platform’s, near the middle of the sea, only 0.23 m. A hand pointing straight up means high water as the mean Moon crosses the Greenwich meridian. Gold dots mark amphidromic areas read by eye from a published map, good to about 0.2° at best.`;
    }
  }, { period: 12, still: 2.2 });
  v.readout(() => read);
}

/* ── 6.7 ── */
const reach = (lon, lat) => { const i = Math.min(TRAVEL.length - 2, Math.floor(lat - 15)), j = Math.min(TRAVEL[0].length - 2, Math.floor(lon - 140)), p = lat - 15 - i, q = lon - 140 - j; if (i < 0 || j < 0) return null; const c = [TRAVEL[i][j], TRAVEL[i][j + 1], TRAVEL[i + 1][j], TRAVEL[i + 1][j + 1]]; return c.some((x) => x < 0) ? null : (1 - p) * ((1 - q) * c[0] + q * c[1]) + p * ((1 - q) * c[2] + q * c[3]); };
function isochrone(level) { // marching squares on the 1° table → [[lon, lat], [lon, lat]] pieces
  const out = []; for (let i = 0; i < TRAVEL.length - 1; i++) for (let j = 0; j < TRAVEL[0].length - 1; j++) {
    const c = [[j, i], [j + 1, i], [j + 1, i + 1], [j, i + 1]].map(([a, b]) => [140 + a, 15 + b, TRAVEL[b][a]]); if (c.some((q) => q[2] < 0)) continue; const e = [];
    for (let m = 0; m < 4; m++) { const a = c[m], b = c[(m + 1) % 4]; if (a[2] < level !== b[2] < level) { const s = (level - a[2]) / (b[2] - a[2]); e.push([a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1])]); } }
    for (let m = 0; m + 1 < e.length; m += 2) out.push([e[m], e[m + 1]]); } return out;
}
export function tsunamiViz(v) {
  const mode = v.select('show', [{ value: 'pacific', label: 'Japan, 2011' }, { value: 'shelf', label: 'climbing a shelf' }, { value: 'coast', label: 'bending at a headland' }], 'pacific');
  const buoy = v.select('buoy', BUOYS.map((b) => b.id), '51407');
  const H1 = v.slider('shelf depth (m)', 50, 1000, 250, { log: true }), slope = v.slider('width of the slope (km)', 5, 600, 100, { log: true }), len = v.slider('length of the wave (km)', 60, 300, 150, { step: 10 }), ridge = v.slider('sea floor: canyon (−) to ridge (+)', -0.4, 0.4, 0.15, { step: 0.05 });
  const M = v.stage({ title: 'Computed front and the buoys', height: 330, minWidth: 285, weight: 1.3, axes: false }), map = v.globe(M, { projection: 'mercator', center: [190, 38], zoom: 3.5, graticule: 15, drag: false });
  const R = panel(v, 'What the buoy recorded', { xlabel: 'minutes after the earthquake', ylabel: 'sea level (cm)' }), Q = panel(v, 'Computed front against observed crest', { x: [0, 600], y: [0, 600], xlabel: 'computed first arrival (min)', ylabel: 'highest early crest (min)' });
  const A = panel(v, 'Wave height', { x: [-500, 400], y: [-0.7, 3], xlabel: 'distance from the foot of the slope (km)', ylabel: 'height ÷ start', weight: 1.4 }), B = panel(v, 'Sea floor', { x: [-500, 400], y: [-4400, 200], xlabel: 'distance from the foot of the slope (km)', ylabel: 'depth (m)', yticks: [[0, '0'], [-1000, '1000'], [-2000, '2000'], [-3000, '3000'], [-4000, '4000']] });
  const C = panel(v, 'Wave paths and crests from above', { x: [-80, 80], y: [0, 104], xlabel: 'along the coast (km)', ylabel: 'toward the coast (km)', weight: 1.3 }), E = panel(v, 'Crowding of paths at the coast', { x: [-80, 80], y: [0, 4], xlabel: 'along the coast (km)', ylabel: 'height factor from crowding' });
  const lines = seq(60, 600, 9, (h) => ({ h, s: isochrone(h) })), calc = BUOYS.map((b) => ({ ...b, t: reach(b.lon, b.lat) }));
  const run = memo((h, w, l) => { // long enough for the crest to climb the whole slope, and fine enough for the shortened wave
    const H = { H0: 4000, H1: h, W: w * 1e3, length: l * 1e3 }, short = l * Math.sqrt(h / 4000), on = 40 + 3 * short, climb = seq(0.5, 199.5, 199, (i) => H.W / 200 / W.longWave(W.shelf((i / 200) * H.W, H))).reduce((a, b) => a + b, 0), T = (2.2 * H.length) / W.longWave(4000) + climb + (0.8 * on * 1e3) / W.longWave(h);
    return { ...W.shoal(H, { x0: -(3.4 * l + 100) * 1e3, x1: (w + on + 40) * 1e3, dx: Math.min(1, short / 20) * 1e3, T, every: T / 160 }), left: -2.8 * l, right: w + on };
  });
  const fan = memo((a) => { const D = W.headland(a), rays = seq(-96, 96, 48, (x) => W.refract(D, x, 0, { ds: 0.5, steps: 500, stop: 25 })), offs = rays.map((r) => r.at(-1)); return { D, rays, squeeze: rays.slice(1).map((r, i) => { const gap = offs[i + 1][0] - offs[i][0]; return gap <= 0.1 ? null : [(offs[i][0] + offs[i + 1][0]) / 2, Math.sqrt(4 / gap)]; }) }; });
  const legend = legends(v, {
    pacific: [['accent', 'computed front'], ['muted', 'front every hour'], ['red', 'epicentre', { dot: true }], ['orange', 'measured, or buoy already passed', { dot: true }], ['ink', 'buoy not yet reached', { dot: true }], ['gold', 'chosen buoy', { dot: true }], ['gold', 'time now']],
    shelf: [['accent', 'surface now'], ['gold', 'highest level reached'], ['green', 'Green’s law', { dash: true }], ['purple', 'sudden step', { dash: true }]],
    coast: [['red', 'crest now'], ['blue', 'crest every 5 minutes'], ['muted', 'wave paths'], ['teal', 'depth every 500 m', { dash: true }], ['orange', 'height factor from crowding']] });
  let read = '';
  v.animate((t) => {
    legend(mode.value);
    const m = mode.value; vis([buoy], m === 'pacific'); vis([H1, slope, len], m === 'shelf'); vis([ridge], m === 'coast'); [M, R, Q].forEach((s) => show(s, m === 'pacific')); [A, B].forEach((s) => show(s, m === 'shelf')); [C, E].forEach((s) => show(s, m === 'coast'));
    if (m === 'pacific') {
      const now = (t / 16) * 620, b = calc.find((q) => q.id === buoy.value); map.draw({ graticule: 15 }); const seg = (s, st) => { const p = []; for (const [x, y] of s) p.push(map.project(...x), map.project(...y), null); M.path(p, st); };
      for (const { s } of lines) seg(s, { color: 'muted', width: 1 }); if (now > 12) seg(isochrone(now), { color: 'accent', width: 3.5 });
      for (const q of calc) map.dot([q.lon, q.lat], { color: q.id === b.id ? 'gold' : now >= q.crest ? 'orange' : 'ink', r: q.id === b.id ? 8 : 5 }); map.dot([142.4, 38.3], { color: 'red', r: 6 });
      const wave = b.v.slice(Math.max(0, Math.round(b.t - b.from - 12))), top = Math.max(...wave), low = Math.min(...wave), end = b.from + b.v.length - 1; R.setView([b.from, end], [low - 0.12 * top, 1.25 * top]); R.hline(0, { color: 'faint' }); R.vline(b.t, { color: 'accent', dash: true, width: 2 }); R.path(b.v.map((y, i) => [b.from + i, y]), { color: 'orange', width: 2 }); if (now > b.from && now < end) R.vline(now, { color: 'gold', width: 2 }); R.dot(b.crest, b.v[b.crest - b.from], { color: 'orange', r: 6 });
      Q.fn((x) => x, { color: 'muted', dash: true }); for (const q of calc) Q.dot(q.t, q.crest, { color: q.id === b.id ? 'gold' : 'orange', r: q.id === b.id ? 8 : 5 });
      const minute = Math.round(now); read = `${Math.floor(minute / 60)} h ${String(minute % 60).padStart(2, '0')} min after the earthquake. Buoy ${b.id}, ${b.where}, in ${b.depth} m of water: the front should arrive after **${num(b.t)} min** and the highest early crest passed at **${b.crest} min**, ${num(top)} cm high.\nIn water ${b.depth} m deep $\\sqrt{gH}$ is ${num(W.longWave(b.depth))} m/s, or **${num(W.longWave(b.depth) * 3.6)} km/h**. A crest trails the front, so the points lie a little above the line.`;
    } else if (m === 'shelf') {
      const r = run(`${H1.value}|${slope.value}|${len.value}`, H1.value, slope.value, len.value), q = (t / 16) * (r.frames.length - 1), i = Math.min(r.frames.length - 2, Math.floor(q)), p = q - i, { left, right } = r, inside = (e) => e[0] > left - 5 && e[0] < right + 5, z = Array.from(r.xs, (x, j) => [x / 1e3, r.frames[i][j] * (1 - p) + r.frames[i + 1][j] * p]).filter(inside), G = W.green(4000, H1.value), s = W.step(4000, H1.value);
      const peak = Math.max(...r.env); A.setView([left, right], [-0.7, Math.max(G, peak) * 1.12]); A.hline(0, { color: 'ink', width: 1 }); A.line(slope.value, G, right, G, { color: 'green', dash: true, width: 2 }); A.line(slope.value, s.through, right, s.through, { color: 'purple', dash: true, width: 2 }); A.path(Array.from(r.xs, (x, j) => [x / 1e3, r.env[j]]).filter(inside), { color: 'gold', width: 2 }); A.path(z, { color: 'accent', width: 3 });
      B.setView([left, right], [-4400, 200]); const floor = seq(left, right, 300, (x) => [x, -W.shelf(x * 1e3, { H0: 4000, H1: H1.value, W: slope.value * 1e3 })]); B.rect(left, -4400, right, 0, { fill: 'blue', fillAlpha: 0.15, stroke: false }); B.poly([[left, -4400], ...floor, [right, -4400]], { fill: 'gold', fillAlpha: 0.6, color: 'ink' }); const front = z.reduce((a, e) => (e[1] > a[1] ? e : a), [0, -9]); B.dot(front[0], 0, { color: 'accent', r: 6 });
      read = `Speed falls from ${num(W.longWave(4000) * 3.6)} km/h to **${num(W.longWave(H1.value) * 3.6)} km/h**, so the wave shortens to about ${num(len.value * Math.sqrt(H1.value / 4000))} km. Highest point reached: **${peak.toFixed(2)}** times the start.\nGreen’s law (gentle slope) gives ${G.toFixed(2)}; a sudden step gives ${s.through.toFixed(2)} and sends back a wave of ${s.back.toFixed(2)}. ${peak > lerp(s.through, G, 0.85) ? 'This slope is gentle for this wave.' : peak < lerp(s.through, G, 0.15) ? 'This slope acts almost like a step.' : 'This slope lies between the two limits.'}`;
    } else {
      const { D, rays, squeeze } = fan(`${ridge.value}`, ridge.value); C.rect(-80, 100, 80, 104, { fill: 'gold', fillAlpha: 0.7, stroke: false }); C.contour((x, y) => D(x, y), [500, 1000, 1500, 2000, 2500, 3000], { color: 'teal', width: 1, dash: [3, 3], res: 80 }); rays.forEach((r, i) => { if (i % 2 === 0) C.path(r.map((q) => [q[0], q[1]]), { color: 'muted', width: 1.3 }); });
      const last = Math.max(...rays.map((r) => r.at(-1)[2])), front = (s) => rays.map((r) => { const j = r.findIndex((q) => q[2] >= s); return j < 0 ? null : [r[j][0], r[j][1]]; }); for (let s = 300; s < last; s += 300) C.path(front(s), { color: 'blue', width: 1.3 }); const now = (t / 16) * last; C.path(front(now), { color: 'red', width: 3.5 });
      E.hline(1, { color: 'ink', dash: true }); E.path(squeeze.filter((q) => !q || Math.abs(q[0]) < 80), { color: 'orange', width: 3 }); const mid = squeeze[24], cross = squeeze.includes(null);
      read = `${num(now / 60)} min after the crest crossed the lower edge. Paths turn toward shallow water, where the wave is slower. ${ridge.value > 0 ? 'The ridge gathers them onto the headland' : ridge.value < 0 ? 'The canyon spreads them away from the centre' : 'On a plain slope they run straight to the shore'}: ${cross ? '**some paths cross before the shore**, so spacing no longer gives the height' : `crowding alone changes the height there by a factor of **${mid[1].toFixed(2)}**`}.\nThe factor is $\\sqrt{b_0/b}$, the spacing of neighbouring paths before and after. It multiplies the shoaling factor $(H_0/H)^{1/4}$.`;
    }
  }, { period: 16, still: 9 });
  v.readout(() => read);
}
