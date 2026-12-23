// Visualizations for FLUID 9.1, 9.2, 9.4 and 9.5 (surface waves). Models live in ch09.shared.js and ch09a.model.shared.js.
import * as F from './ch09.shared.js';
import * as M from './ch09a.model.shared.js';
import { CHANNEL, RIPPLES, SHIPS, SWELL, SWELL_BINS } from './ch09.data.shared.js';
import { panel, seq, show, vis, HEAT, num, legends, memo } from './ch09.ui.shared.js';

const { TAU, RAD, G, clamp } = F;
const deg = (a, d = 1) => `${(a / RAD).toFixed(d)}°`;
const long = (m) => (m >= 1e4 ? `${num(m / 1e3)} km` : m >= 1 ? `${num(m)} m` : m >= 0.01 ? `${num(m * 100)} cm` : `${num(m * 1e3)} mm`);
const wide = (s) => s.width > 420; // side-by-side layout rather than a phone

/* ── 9.1 ── */
export function tankViz(v) {
  const mode = v.select('show', [{ value: 'orbit', label: 'orbits' }, { value: 'drift', label: 'follow the water' }, { value: 'data', label: 'measured waves' }], 'orbit');
  const lam = v.slider('wavelength (m)', 1, 3, 2, { step: 0.05 }), dep = v.slider('water depth (m)', 0.3, 1.5, 1, { step: 0.05 }), steep = v.slider('wave height (% of the wavelength)', 1, 8, 5, { step: 0.5 }), closed = v.toggle('closed tank', false);
  const guess = v.slider('depth used in the law (mm)', 20, 100, 50, { step: 1 }), film = v.slider('surface tension used (mN/m)', 0, 120, 72.8, { step: 0.4 });
  const A = panel(v, 'The tank from the side, true proportions', { equal: true, x: [0, 5], y: [-1.1, 0.4], xlabel: 'distance (m)', ylabel: 'height (m)', weight: 1.9 });
  const B = panel(v, 'Size of the orbits', { x: [0, 5], y: [-1.1, 0.4], xlabel: 'half-width and half-height (cm)', ylabel: 'height (m)' });
  const D = panel(v, 'Forward drift of the water', { x: [-2, 5], y: [-1.1, 0.4], xlabel: 'mean forward speed (cm/s)', ylabel: 'height (m)' });
  const C = panel(v, 'Frequency against wavenumber', { x: [0, 100], y: [0, 5.6], xlabel: 'wavenumber k (rad/m)', ylabel: 'frequency (Hz)', weight: 1.3 });
  const E = panel(v, 'Measured frequency against the law', { x: [0, 100], y: [-3, 3], xlabel: 'wavenumber k (rad/m)', ylabel: 'measured ÷ law − 1 (%)' });
  const water = [['blue', 'water', { area: true }], ['purple', 'crest, moving at the phase speed'], ['gold', 'one marked particle', { dot: true }]];
  const legend = legends(v, {
    orbit: [...water, ['accent', 'orbits, and their half-width'], ['orange', 'half-height of the orbits']],
    drift: [...water, ['accent', 'traced path of the marked particle'], ['muted', 'dye line at the start', { dash: true }], ['red', 'dye line now'], ['green', 'Stokes’s formula', { dash: true }], ['red', 'drift of the traced particles', { dot: true }]],
    data: [['orange', 'measured waves', { dot: true }], ['accent', 'the law with your depth and tension'], ['muted', 'infinitely deep, no tension', { dash: true }], ['green', 'within 1% of the law', { area: true }]] });
  const trace = memo((k, h, a, x0, current) => M.dye(k, h, a, x0, seq(0, 1, 20, (s) => -1.1 * a - s * (h - 1.1 * a)), 8, { current }));
  let read = '';
  v.animate((t) => {
    legend(mode.value);
    const m = mode.value, data = m === 'data', orbit = m === 'orbit'; vis([lam, dep, steep], !data); vis([closed], m === 'drift'); vis([guess, film], data); show(A, !data); show(B, orbit); show(D, m === 'drift'); [C, E].forEach((s) => show(s, data));
    if (data) {
      const h = guess.value / 1e3, sg = film.value / 1e3, { e, rms } = M.misfit(CHANNEL, h, sg), hz = (k, H, o) => (k > 0 ? F.surface(k, H, o).w / TAU : 0);
      C.fn((k) => hz(k, 1e3), { color: 'muted', dash: true, n: 200 }); C.fn((k) => hz(k, h, { sigma: sg, rho: 998.2 }), { color: 'accent', width: 3, n: 200 }); C.dots(CHANNEL.map((p) => [p.k, p.f]), { color: 'orange', r: 3.5 });
      const top = Math.max(3, 1.15 * 100 * Math.max(...e.map(Math.abs))); E.setView([0, 100], [-top, top]); E.hband(-1, 1, { color: 'green', alpha: 0.12 }); E.hline(0, { color: 'accent', width: 2 }); E.dots(e.map((x, i) => [CHANNEL[i].k, 100 * x]), { color: 'orange', r: 4 });
      read = `41 waves, 1 to 5 Hz, in a channel 50 mm deep. With ${guess.value} mm and ${num(film.value)} mN/m the law is off by **${num(100 * rms, 2)}%** (root mean square), at worst ${num(100 * Math.max(...e.map(Math.abs)), 2)}%.\n${rms < 0.004 ? 'That is as close as the points were read from the published graph.' : 'The real depth, 50 mm, and clean water, 72.8 mN/m, give 0.32%.'} The longest waves ($k$ near 10) test the depth, the shortest ($k$ near 95) the tension.`; return;
    }
    const L = lam.value, h = dep.value, k = TAU / L, a = (steep.value / 200) * L, s = F.surface(k, h), asp = Math.max(0.4, Math.abs(A.sy * (A.bounds.y[1] - A.bounds.y[0])) / (A.sx * (A.bounds.x[1] - A.bounds.x[0]))), turns = orbit ? 4 : 8, now = (t / 12) * turns * s.period, p0 = s.w * now;
    const W = Math.max((wide(A) ? 1.6 : 0.9) * L, (h * 1.08 + 0.3 * L) / asp), low = -h * 1.08, high = low + W * asp; A.setView([0, W], [low, high]); B.setView([0, 1], [low, high]);
    const eta = (x) => a * Math.cos(k * x - p0), surf = seq(-0.1 * L, W + 0.1 * L, 240, (x) => (orbit ? [x - F.under(k, h, a, x, 0, now).X * Math.sin(k * x - p0), eta(x)] : [x, eta(x)]));
    A.poly([[-L, -h], ...surf, [W + L, -h]], { fill: 'blue', fillAlpha: 0.16, stroke: false }); A.path(surf, { color: 'blue', width: 2.5 }); A.rect(-1, low - 1, W + 1, -h, { fill: 'gold', fillAlpha: 0.45, stroke: false }); A.line(0, -h, W, -h, { color: 'ink', width: 1.5 });
    const crest = (((s.c * now) % L) + L) % L; for (let x = crest; x < W; x += L) A.arrow(x - 0.07 * L, a + 0.07 * L, x + 0.07 * L, a + 0.07 * L, { color: 'purple', width: 3 });
    const warn = a / h > 0.25 * (k * h) ** 2 ? ' **These waves are too high for so little water**: real ones would steepen, and the linear picture is only a sketch.' : '';
    if (orbit) {
      const rows = seq(0, 1, 4, (q) => -q * h), n = Math.ceil(W / (L / 5)), pick = clamp(Math.floor(n * 0.45), 1, n - 1);
      for (const z of rows) { const { X, Z } = F.under(k, h, a, 0, z, 0); for (let i = 0; i < n; i++) { const x = ((i + 0.5) * L) / 5, u = F.under(k, h, a, x, z, now), hit = i === pick && z === 0; A.curve((q) => [x + X * Math.cos(q), z + Z * Math.sin(q)], 0, TAU, { color: 'accent', width: hit ? 2.2 : 1.1, alpha: hit ? 1 : 0.6, n: 40 }); A.dot(x + u.dx, z + u.dz, { color: hit ? 'gold' : 'ink', r: hit ? 7 : 2.6 }); } }
      const top = F.under(k, h, a, 0, 0, 0), bed = F.under(k, h, a, 0, -h, 0), Q = 100 * top.X * 1.12; B.setView([0, Q], [low, high]); B.hline(0, { color: 'blue', width: 2 }); B.hline(-h, { color: 'ink', width: 1.5 });
      for (const [w, color] of [['X', 'accent'], ['Z', 'orange']]) { B.path(seq(-h, 0, 80, (z) => [100 * F.under(k, h, a, 0, z, 0)[w], z]), { color, width: 3 }); for (const z of rows) B.dot(100 * F.under(k, h, a, 0, z, 0)[w], z, { color, r: 4 }); }
      read = `Period **${s.period.toFixed(2)} s**, phase speed $\\omega/k$ = ${s.c.toFixed(2)} m/s, $kh$ = ${num(k * h, 2)}. At the surface each particle goes round an orbit ${num(200 * top.X, 2)} cm wide and ${num(200 * top.Z, 2)} cm high${top.X / top.Z < 1.03 ? ', a circle' : ''}; at the bed it slides ${bed.X < 5e-4 ? 'less than 1 mm' : `${num(200 * bed.X, 2)} cm`} to and fro.\nThe crest passes, the gold particle stays.${warn}`;
    } else {
      const back = closed.value ? -M.meanDrift(k, h, a) : 0, x0 = 0.25 * L, D0 = trace(`${L}|${h}|${a}|${back}`, k, h, a, x0, back), { X, Z, m: row } = D0, i = Math.min(row - 1, Math.round((t / 12) * (row - 1))), n = D0.count;
      A.line(x0, -h, x0, Z[0], { color: 'muted', dash: true, width: 2 }); A.path(Array.from({ length: i + 1 }, (_, j) => [X[2 * row + j], Z[2 * row + j]]), { color: 'accent', width: 1.8 }); A.path(Array.from({ length: n }, (_, j) => [X[j * row + i], Z[j * row + i]]), { color: 'red', width: 2.5 }); A.dot(X[2 * row + i], Z[2 * row + i], { color: 'gold', r: 7 });
      const law = (z) => 100 * (F.stokesDrift(k, h, a, z) + back), lo = Math.min(0, law(-h)), hi = Math.max(law(0), 0.02), pad = 0.12 * (hi - lo); D.setView([lo - pad, hi + pad * 2], [low, high]); D.hline(0, { color: 'blue', width: 2 }); D.hline(-h, { color: 'ink', width: 1.5 }); D.vline(0, { color: 'faint', width: 1.5 });
      D.path(seq(-h, 0, 80, (z) => [law(z), z]), { color: 'green', width: 3, dash: true }); for (let j = 0; j < n; j += 2) D.dot(100 * D0.drift[j], D0.level[j], { color: 'red', r: 4 });
      const got = 100 * D0.drift[0], say = law(D0.level[0]);
      read = `After ${Math.floor((t / 12) * 8 + 1e-6)} of 8 periods. The top of the dye line gains **${num(got, 2)} cm/s** on average; ${closed.value ? 'the formula with the return current' : 'Stokes’s formula'} says ${num(say, 2)} cm/s. The crests run at ${num(100 * s.c)} cm/s.\n${closed.value ? `A closed end lets no water through, so an even return current of ${num(-100 * back, 2)} cm/s flows back and the deep water moves backward.` : 'The gain is second order: halve the wave height and it falls to about a quarter.'}${got - say > 0.1 * (say - 100 * back) ? ' For waves this high the formula, a second-order one, falls short.' : ''}${warn}`;
    }
  }, { period: 12, still: 7.9 });
  v.readout(() => read);
}

/* ── 9.2 ── */
const TEN = [0.1, 1, 10, 100, 1e3, 1e4, 1e5, 1e6].map((x, i) => [x, ['0.1', '1', '10', '100', '1 km', '10', '100', '1000'][i]]);
export function limitsViz(v) {
  const mode = v.select('show', [{ value: 'law', label: 'the two limits' }, { value: 'swell', label: 'a real storm, April 2018' }], 'law');
  const dep = v.slider('water depth', 0.1, 6000, 20, { log: true, fmt: long }), lam = v.slider('wavelength', 0.1, 1e6, 60, { log: true, fmt: long });
  const buoy = v.select('buoy', SWELL.map((b) => b.id), '51000'), t0 = v.slider('guess: the swell left at hour', 10, 65, 25, { step: 1 });
  const A = panel(v, 'Pressure swing under the wave', { x: [0, 2], y: [-1, 0], xlabel: 'distance (wavelengths)', ylabel: 'height (water depths)', weight: 1.1 });
  const B = panel(v, 'Phase speed', { x: [0.1, 1e6], y: [0.2, 400], xlog: true, ylog: true, xlabel: 'wavelength (m, then km)', ylabel: 'speed (m/s)', xticks: TEN, weight: 1.2 });
  const C = panel(v, 'How much too fast each limit formula is', { x: [0.5, 100], y: [0, 60], xlog: true, xlabel: 'wavelength ÷ depth', ylabel: 'error (%)' });
  const H = panel(v, 'What the buoy felt', { x: [0, 0.105], y: [0, 144], xlabel: 'wave frequency (Hz)', ylabel: 'hours after 11 April, 00 UTC', yticks: [0, 24, 48, 72, 96, 120, 144] });
  const P = v.stage({ title: 'Distance from each buoy', height: 310, minWidth: 285, weight: 1.2, axes: false }), map = v.globe(P, { projection: 'mercator', center: [-164, 34], zoom: 4.2, graticule: 10, drag: false });
  const R = panel(v, 'Misfit of all 30 arrivals', { x: [10, 65], y: [0, 5.5], xlabel: 'start hour', ylabel: 'typical miss (h)' });
  const legend = legends(v, {
    law: [['accent', 'the full law'], ['orange', 'deep-water formula', { dash: true }], ['green', 'shallow-water formula', { dash: true }], ['muted', 'neither is good', { area: true }], ['gold', 'your wave', { dot: true }], ['orange', 'pressure raised', { area: true }], ['blue', 'lowered', { area: true }]],
    swell: [['teal', 'wave energy at the buoy', { area: true }], ['orange', 'hour of most energy at each frequency', { dot: true }], ['gold', 'your guess: start hour, line and distance'], ['muted', 'distances from the other buoys'], ['ink', 'buoys', { dot: true }], ['green', 'best meeting place', { dot: true }], ['red', 'round the strongest wind, 12 April 12 UTC'], ['accent', 'misfit against start hour']] });
  const find = M.locator(SWELL), best = find(), curve = seq(10, 65, 55, (h) => [h, find(h).rms]);
  let read = '';
  v.animate((t) => {
    legend(mode.value);
    const law = mode.value === 'law'; vis([dep, lam], law); vis([buoy, t0], !law); [A, B, C].forEach((s) => show(s, law)); [H, P, R].forEach((s) => show(s, !law));
    if (law) {
      const h = dep.value, L = lam.value, k = TAU / L, q = L / h, s = F.surface(k, h), ph = (t / 3) * TAU, deep = (l) => Math.sqrt((G * l) / TAU), flat = Math.sqrt(G * h), c = (l) => F.surface(TAU / l, h).c;
      const kh = k * h, far = q < 1, one = far ? 1 / q : 1; A.setLabels(undefined, far ? 'height (wavelengths)' : 'height (water depths)'); const prof = (z) => (Math.exp(kh * z) * (1 + Math.exp(-2 * kh * (1 + z)))) / (1 + Math.exp(-2 * kh)); A.heat((x, z) => prof(z / one) * Math.cos(TAU * x - ph), { ...HEAT, range: [-1.25, 1.25], key: `${t}|${kh}` }); if (far) A.text(`bed at ${long(h)}, out of view`, 1, -0.94, { align: 'center', size: 12, plate: true });
      B.vband(clamp(2 * h, 0.1, 1e6), clamp(20 * h, 0.1, 1e6), { color: 'muted', alpha: 0.22 }); B.fn(deep, { color: 'orange', dash: true, width: 2, n: 200 }); B.hline(flat, { color: 'green', dash: true, width: 2 }); B.fn(c, { color: 'accent', width: 3, n: 300 }); B.dot(L, s.c, { color: 'gold', r: 7 });
      const eD = (r) => 100 * (1 / Math.sqrt(Math.tanh(TAU / r)) - 1), eS = (r) => 100 * (Math.sqrt(TAU / r / Math.tanh(TAU / r)) - 1); C.vband(2, 20, { color: 'muted', alpha: 0.22 }); C.fn(eD, { color: 'orange', width: 3, n: 300 }); C.fn(eS, { color: 'green', width: 3, n: 300 }); if (q > 0.5 && q < 100) C.vline(q, { color: 'gold', width: 2.5 });
      const bed = 100 * prof(-1), big = (x) => (x > 200 ? `${num(x / 100 + 1, 2)} times the true speed` : `${x < 0.1 ? 'less than 0.1' : num(x, 2)}% too fast`);
      read = `Wavelength ÷ depth = ${num(q)}: **${q <= 2 ? 'deep water' : q >= 20 ? 'shallow water' : 'neither limit'}**. True speed **${num(s.c)} m/s**${s.c > 25 ? ` (${num(3.6 * s.c)} km/h)` : ''}, period ${s.period >= 5400 ? `${num(s.period / 3600)} h` : s.period >= 100 ? `${num(s.period / 60)} min` : `${num(s.period)} s`}.\nThe deep formula is ${big(eD(q))}, the shallow one ${big(eS(q))}. At the bed the pressure still swings by ${bed < 0.1 ? 'less than 0.1%' : `${num(bed, 2)}%`} of its value at the top.`;
    } else {
      const h0 = t0.value, km = M.ranges(SWELL, h0), at = find(h0), j = SWELL.findIndex((b) => b.id === buoy.value), b = SWELL[j], top = Math.max(...b.e.flat());
      H.heat((f, y) => { if (y < 47 || f < 0.04) return NaN; const i = f > 0.095 ? 11 : Math.min(10, Math.floor((f - 0.04) / 0.005)), r = clamp((y - 48) / 2, 0, 47.999), n = Math.floor(r); return Math.sqrt(F.lerp(b.e[n][i], b.e[n + 1][i], r - n) / top); }, { cmap: 'theme', color: 'teal', range: [0, 1.15], key: b.id, res: 2 });
      const S = M.SLOWNESS * km[j]; H.line(0, h0, 0.105, h0 + 0.105 * S, { color: 'gold', width: 3 }); H.dots(b.ridge, { color: 'orange', r: 4.5 }); H.dot(0, h0, { color: 'gold', r: 7 });
      map.draw({ graticule: 10 }); SWELL.forEach((q, i) => { if (i !== j) map.smallCircle([q.lon, q.lat], km[i] / (6371 * RAD), { color: 'muted', width: 1.5 }); }); map.smallCircle([b.lon, b.lat], km[j] / (6371 * RAD), { color: 'gold', width: 3 });
      map.smallCircle([-166.25, 42.5], 4, { color: 'red', width: 3 }); for (const q of SWELL) map.dot([q.lon, q.lat], { color: 'ink', r: q === b ? 6 : 4 }); map.dot([at.lon, at.lat], { color: 'green', r: 7 }); map.path([[-156.5, 20.6], [-141, 13]], { color: 'ink', width: 1 }); map.text('Hawaii', [-141, 13], { size: 12, align: 'left', plate: true });
      R.path(curve, { color: 'accent', width: 3 }); R.dot(h0, at.rms, { color: 'gold', r: 7 });
      const own = Math.sqrt(b.ridge.reduce((s, [f, y]) => s + (y - h0 - S * f) ** 2, 0) / b.ridge.length), one = M.alone(b), day = 11 + Math.floor(h0 / 24);
      read = `Start on ${day} April at ${String(h0 % 24).padStart(2, '0')} UTC: the best line for buoy ${b.id} means ${Math.round(km[j] / 10) * 10} km and misses its arrivals by ${own.toFixed(1)} h. All five together miss by **${at.rms.toFixed(1)} h** and meet near ${at.lat.toFixed(0)}°N, ${(-at.lon).toFixed(0)}°W.\n${h0 === Math.round(best.t0) ? 'No other start fits better, but ten hours either way are nearly as good.' : at.rms < 3.05 ? `The data cannot rule this start out: the least miss, ${best.rms.toFixed(1)} h at hour ${best.t0.toFixed(0)}, is hardly better.` : `The slope is wrong for this start: the least miss, ${best.rms.toFixed(1)} h, comes at hour ${best.t0.toFixed(0)}.`} The slope alone, with no guess, puts this buoy ${Math.round(one.km / 10) * 10} km away.`;
    }
  }, { period: 12, still: 3.3 });
  v.readout(() => read);
}

/* ── 9.4 ── */
export function wakeViz(v) {
  const mode = v.select('show', [{ value: 'wake', label: 'the wake from above' }, { value: 'why', label: 'where the angle comes from' }, { value: 'ships', label: '37 real ships' }], 'wake');
  const U = v.slider('boat speed (m/s)', 4, 10, 6, { step: 0.1 }), hull = v.slider('hull length (m)', 5, 40, 12, { step: 1 }), bones = v.toggle('crest lines', true);
  const th = v.slider('direction of one wave (degrees from the course)', 0, 80, 35, { step: 1 }), ratio = v.slider('group speed ÷ phase speed', 0.2, 1.2, 0.5, { step: 0.05 });
  const Fr = v.slider('hull Froude number', 0.3, 2, 1, { step: 0.02 }), asp = v.slider('hull length ÷ width', 2, 8, 4, { step: 0.5 });
  const A = panel(v, 'Computed water height, seen with the boat', { equal: true, x: [-10, 100], y: [-30, 30], height: 400, xlabel: 'distance behind the boat (m)', ylabel: 'sideways (m)', weight: 2 });
  const Z = panel(v, 'Wave height by direction', { x: [0, 30], y: [0, 1.1], height: 400, xlabel: 'angle from the track (degrees)', ylabel: 'height ÷ largest' });
  const K = panel(v, 'Waves sent from three places on the course', { equal: true, x: [-0.3, 3.5], y: [-1.8, 1.8], height: 360, xlabel: 'distance along the course', ylabel: 'sideways', xticks: [], yticks: [], weight: 1.8 });
  const Q = panel(v, 'Where the energy is, seen from the boat', { x: [0, 90], y: [0, 45], height: 360, xlabel: 'direction of the wave (degrees)', ylabel: 'angle from the track (degrees)' });
  const S = panel(v, 'Half-angle of the visible V', { x: [0.12, 2.2], y: [0, 24], xlog: true, height: 360, xlabel: 'hull Froude number U ÷ √(gL)', ylabel: 'degrees', xticks: [[0.2, '0.2'], [0.5, '0.5'], [1, '1'], [2, '2']], weight: 1.2 });
  const W = panel(v, 'Computed wake of a smooth hull of this shape', { equal: true, x: [-4, 60], y: [-20, 20], height: 360, weight: 1.4, xlabel: 'distance behind (hull lengths)', ylabel: 'sideways (hull lengths)' });
  const heat = [['orange', 'water raised', { area: true }], ['blue', 'lowered', { area: true }]];
  const lines = [...heat, ['green', 'Kelvin’s wedge, 19.47°', { dash: true }], ['gold', 'direction of the highest waves'], ['accent', 'wave height by direction'], ['ink', 'boat, and foam streaming past', { dot: true }]], bone = [['purple', 'transverse crests'], ['teal', 'divergent crests']];
  const legend = legends(v, {
    wake: [...lines.slice(0, 5), ...bone, lines[5]], bare: lines,
    slow: [...lines.slice(0, 5), bone[0], lines[5]],
    why: [['purple', 'where crests can be, in step with the boat', { dash: true }], ['gold', 'where the energy is'], ['accent', 'the chosen wave: crest and direction'], ['green', 'edge of the wedge', { dash: true }], ['ink', 'boat and its course']],
    open: [['purple', 'where crests can be, in step with the boat', { dash: true }], ['gold', 'where the energy is'], ['accent', 'the chosen wave: crest and direction'], ['ink', 'boat and its course']],
    ships: [['red', 'ships, from aerial photographs', { dot: true }], ['green', 'Kelvin’s wedge', { dash: true }], ['gold', 'model 1: no waves longer than the hull'], ['purple', 'model 2: a long, narrow hull'], ['ink', 'chosen Froude number, and hull'], ...heat.map(([c, l, o]) => [c, l, o])] });
  const field = memo((fr, aspect, X, Y, nx, fine) => { const f = M.fastWake({ froude: fr, aspect, x1: X, y1: Y, nx, ny: Math.max(40, Math.round((nx * Y) / X)), fine }); let e = 0, n = 0; const x = (q) => ((q % f.nx) + 0.5) / f.nx; f.z.forEach((z, q) => { if (x(q) > 0.3) { e += z * z * x(q); n++; } }); return { at: M.reader(f), size: Math.sqrt(e / n) * Math.sqrt(X) }; }), heights = memo((fr) => { const all = M.fan(fr); return { all, angle: M.peak(all) }; });
  const crests = (list, kind, on, scale, end, last) => { const from = kind === 'transverse' ? 0 : M.TURN, to = kind === 'transverse' ? Math.min(M.TURN, last) : last; if (to <= from + 0.03) return; for (let n = 1; ; n++) { const P = TAU * n + M.CREST[kind]; if (P * scale * (kind === 'transverse' ? 1 : 1.0887) > end * (kind === 'transverse' ? 1 : 3) || n > 60) break; for (const e of [-1, 1]) list.path(seq(from, to, 40, (a) => { const [x, y] = F.crest(P, -a); return [x * scale, e * y * scale]; }), on); } };
  const boat = (s, L, B) => s.poly([[-L / 2, 0], [-L / 4, B / 2], [L / 2, 0.4 * B], [L / 2, -0.4 * B], [-L / 4, -B / 2]], { fill: 'ink', fillAlpha: 1, color: 'panel', width: 1.5 });
  const rays = (s, a, len, st) => { for (const e of [-1, 1]) s.line(0, 0, len, e * len * Math.tan(a), st); };
  const foam = Array.from({ length: 26 }, (_, i) => [(i * 0.7548777) % 1, ((i * 0.5698403) % 1) * 2 - 1]);
  const miss = (f, sel) => { const r = SHIPS.filter(sel).map(([x, y]) => (f(x) / RAD - y) ** 2); return Math.sqrt(r.reduce((a, b) => a + b, 0) / r.length); }, fast = (s) => s[0] > 0.6;
  let read = '';
  v.animate((t) => {
    const m = mode.value, last = Math.min(1.45, M.reach(U.value / Math.sqrt(G * hull.value))), some = last > M.TURN + 0.03; // no crest lines in directions in which the hull makes hardly any waves
    legend(m === 'why' && ratio.value >= 1 ? 'open' : m !== 'wake' ? m : !bones.value ? 'bare' : some ? 'wake' : 'slow'); vis([U, hull, bones], m === 'wake'); vis([th, ratio], m === 'why'); vis([Fr, asp], m === 'ships'); [A, Z].forEach((s) => show(s, m === 'wake')); [K, Q].forEach((s) => show(s, m === 'why')); [S, W].forEach((s) => show(s, m === 'ships'));
    if (m === 'wake') {
      const u = U.value, L = hull.value, unit = (u * u) / G, fr = u / Math.sqrt(G * L), end = wide(A) ? 100 : 60, left = -Math.max(0.6 * L, 0.06 * end), px = A.width; A.setView([left, end], [-0.2 * end, 0.2 * end]); const b = A.bounds, X = b.x[1], half = b.y[1], { all, angle } = heights(fr, fr);
      const f = field(`${fr}|${unit}|${X}|${px}`, fr, 1, X / unit, Math.max(half, 0.45 * X) / unit, Math.min(400, Math.round(px / 1.6)), 0.5);
      A.heat((x, y) => (x <= 0 ? 0 : (f.at(x / unit, y / unit) / f.size) * Math.sqrt(X / unit) * clamp((2 * x) / L, 0, 1)), { ...HEAT, res: 2, range: [-3.4, 3.4], key: `${fr}|${unit}|${px}|${X}` });
      if (bones.value) { crests(A, 'transverse', { color: 'purple', width: 1.6 }, unit, X, last); crests(A, 'divergent', { color: 'teal', width: 1.4 }, unit, X, last); }
      const run = Math.max(1, Math.round((u * 60) / (X - left))); for (const [p, q] of foam) A.dot(left + ((p + (t / 60) * run) % 1) * (X - left), q * half, { color: 'ink', r: 1.8 });
      rays(A, F.KELVIN, X, { color: 'green', dash: true, width: 2.5 }); if (angle > 1) rays(A, angle * RAD, X, { color: 'gold', width: 3 }); else A.line(0, 0, X, 0, { color: 'gold', width: 3 }); boat(A, L, Math.max(1.5, L / 5));
      Z.path(all, { color: 'accent', width: 3 }); Z.vline(F.KELVIN / RAD, { color: 'green', dash: true, width: 2.5 }); Z.vline(angle, { color: 'gold', width: 3 });
      read = `Speed ${num(3.6 * u)} km/h, hull Froude number $U/\\sqrt{gL}$ = ${fr.toFixed(2)}. Waves on the centre line are **${num(TAU * unit)} m** long, at the edge of the wedge two thirds of that; both grow as $U^2$.\nThe wedge stays at 19.47° at every speed. Between 5 and 10 of those lengths behind the boat, the highest waves lie ${angle > 1 ? `**${angle.toFixed(0)}°** from the track` : '**on the centre line**'}.${angle <= 1 ? ' This smooth hull is long for its speed and makes only faint waves, so the contrast has been raised.' : angle < 15 ? ' A short, fast hull makes mostly short waves, and those lie well inside the wedge.' : ''}`;
    } else if (m === 'why') {
      const n = ratio.value, a = th.value * RAD, w = M.wedge(n), s = M.sent(a, n), same = Math.abs(n - 1) < 1e-6, now = 1.2 + 1.8 * ((t % 12) / 12), O = [0, 1, 2], half = Math.max(1.8, 1.5 * n + 0.15);
      K.setView([-0.3, Math.max(3.4, 3 * n + 0.15)], [-half, half]); K.line(now, 0, K.bounds.x[1], 0, { color: 'faint' }); K.line(K.bounds.x[0], 0, now, 0, { color: 'ink', width: 1.5 });
      if (w !== null) for (const e of [-1, 1]) K.line(now, 0, now - 6, 6 * Math.tan(w) * e, { color: 'green', dash: true, width: 2.5 });
      for (const o of O) { const R = now - o; if (R <= 0) continue; K.circle(o + (n * R) / 2, 0, (n * R) / 2, { color: 'gold', width: same ? 6 : 2.5, fill: 'gold', fillAlpha: 0.1 }); K.circle(o + R / 2, 0, R / 2, { color: 'purple', dash: true, width: same ? 3 : o ? 1 : 1.8, alpha: o && !same ? 0.6 : 1 }); K.dot(o, 0, { color: 'ink', r: 3 }); }
      const R = now, C = [R * s.crest[0], R * s.crest[1]], E = [R * s.energy[0], R * s.energy[1]], long2 = 0.35; K.arrow(0, 0, C[0], C[1], { color: 'accent', width: 2.5 }); K.line(C[0] - long2 * Math.sin(a), C[1] + long2 * Math.cos(a), C[0] + Math.sin(a) * Math.max(long2, R * Math.sin(a)), C[1] - Math.cos(a) * Math.max(long2, R * Math.sin(a)), { color: 'accent', width: 3.5 }); K.dot(E[0], E[1], { color: 'gold', r: 7 }); K.dot(now, 0, { color: 'ink', r: 7 });
      const ang = (d) => M.sent(d * RAD, n).angle / RAD, top = same ? 95 : w === null ? 180 : Math.max(30, 1.25 * (w / RAD)); Q.setView([0, 90], [0, top]); Q.fn(ang, { domain: [same ? 0.4 : 0, 90], color: 'gold', width: 3, n: 240 }); if (w !== null) Q.hline(w / RAD, { color: 'green', dash: true, width: 2.5 }); const stay = same && th.value === 0; if (!stay) Q.dot(th.value, ang(th.value), { color: 'gold', r: 7 });
      read = `To stay in step with the boat, a wave sent ${th.value}° off the course must run at $U\\cos\\theta$ = ${Math.cos(a).toFixed(2)} $U$. Its energy covers ${num(n, 2)} of that distance and ${stay ? 'stays with the boat' : `is now seen ${deg(s.angle)} from the track${s.angle > Math.PI / 2 + 1e-9 ? ', ahead of the boat' : ''}`}.\n${same ? 'Energy that keeps up with the crests can lie at **any angle up to 90°**, level with the boat: there is no wedge.' : w === null ? 'Energy that overtakes the crests can lie at **any angle**, even ahead of the boat: there is no wedge.' : `No direction does better than **${deg(w, 2)}**, where $\\sin\\alpha=r/(2-r)$ and $r$ = ${num(n, 2)}${n === 0.5 ? '. That is deep water, for any speed.' : '. Water waves on deep water have $r=\\tfrac12$.'}`}`;
    } else {
      const fr = Fr.value, A2 = asp.value, L = 1 / (fr * fr), a1 = M.cutoff(fr), a2 = M.twoEnds(fr, A2), px = W.width - 54, end = Math.min((wide(W) ? 32 : 20) * fr, px / (11 * A2)); // the strongest waves of a narrow hull are 1.2 widths long: give them 13 pixels
      S.hline(F.KELVIN / RAD, { color: 'green', dash: true, width: 2.5 }); S.fn((x) => M.cutoff(x) / RAD, { color: 'gold', width: 3, n: 300 }); S.fn((x) => M.twoEnds(x, A2) / RAD, { color: 'purple', width: 2.5, n: 300 }); S.dots(SHIPS, { color: 'red', r: 4.5 }); S.vline(fr, { color: 'ink', width: 1.5 });
      W.setView([-0.06 * end, end], [-0.3 * end, 0.3 * end]); const X = W.bounds.x[1], half = W.bounds.y[1], f = field(`s${fr}|${A2}|${px}|${X}`, fr, A2, X * L, Math.max(half, 0.45 * X) * L, Math.min(480, px), 0.3);
      W.heat((x, y) => (x <= 0 ? 0 : (f.at(x * L, y * L) / f.size) * Math.sqrt(X * L) * clamp(2 * x, 0, 1)), { ...HEAT, res: 1, range: [-3.4, 3.4], key: `${fr}|${A2}|${px}|${X}` });
      rays(W, F.KELVIN, X, { color: 'green', dash: true, width: 2.5 }); rays(W, a1, X, { color: 'gold', width: 2.5 }); rays(W, a2, X, { color: 'purple', width: 2.5 }); boat(W, 1, 1 / A2);
      read = `At Froude number ${fr.toFixed(2)} (a 10 m hull at ${num(3.6 * fr * Math.sqrt(G * 10))} km/h): Kelvin’s edge 19.5°, model 1 ${deg(a1)}, model 2 ${deg(a2)}.\nTypical miss for the 12 ships above 0.6: a fixed 19.47° **${miss(() => F.KELVIN, fast).toFixed(1)}°**, model 1 ${miss(M.cutoff, fast).toFixed(1)}°, model 2 ${miss((x) => M.twoEnds(x, A2), fast).toFixed(1)}° for this hull shape. The ships scatter by about 2° even where every model agrees.`;
    }
  }, { period: 60, still: 8 });
  v.readout(() => read);
}

/* ── 9.5 ── */
export function rippleViz(v) {
  const mode = v.select('show', [{ value: 'line', label: 'a fishing line in a stream' }, { value: 'curve', label: 'measured speeds' }], 'line');
  const U = v.slider('stream speed (cm/s)', 15, 35, 28, { step: 0.5 }), temp = v.slider('water temperature (°C)', 0, 100, 25, { step: 1 }), film = v.slider('surface tension (% of clean water)', 50, 100, 100, { step: 1 });
  const A = panel(v, 'Water height round the line, from above', { equal: true, x: [-5, 11], y: [-4, 4], xlabel: 'distance downstream (cm)', ylabel: 'across (cm)', weight: 1.8 });
  const B = panel(v, 'Which waves can stand still?', { x: [1, 1000], y: [0, 60], xlog: true, xlabel: 'wavelength (mm)', ylabel: 'speed in still water (cm/s)' });
  const C = panel(v, 'Phase speed against wavelength', { x: [0.8, 1000], y: [0, 130], xlog: true, xlabel: 'wavelength (mm)', ylabel: 'speed (cm/s)', weight: 1.5 });
  const D = panel(v, 'Slowest wave', { x: [25, 80], y: [17, 25], xlabel: 'surface tension (mN/m)', ylabel: 'lowest speed (cm/s)' });
  const legend = legends(v, {
    line: [['orange', 'water raised', { area: true }], ['blue', 'lowered', { area: true }], ['accent', 'speed of waves in still water'], ['muted', 'speed of the stream', { dash: true }], ['purple', 'ripples upstream, one wavelength'], ['green', 'long waves downstream, one wavelength'], ['ink', 'fishing line, and foam on the stream', { dot: true }]],
    still: [['accent', 'speed of waves in still water'], ['muted', 'speed of the stream', { dash: true }], ['gold', 'slowest wave', { dot: true }], ['ink', 'fishing line, and foam on the stream', { dot: true }]],
    curve: [['accent', 'the law, deep water, and its minimum'], ['teal', 'the law in 5 cm of water', { dash: true }], ['muted', 'gravity alone; tension alone', { dash: true }], ['purple', 'measured ripples', { dot: true }], ['orange', 'measured waves, 5 cm deep', { dot: true }], ['gold', 'slowest wave', { dot: true }], ['red', 'inferred for tap and pool water', { dot: true }]] });
  const field = memo((u, p, x0, x1, y1, nx, ny) => { const f = M.lineWaves(u, p, { x0, x1, y1, nx, ny, n: 120 }); if (!f) return null; const s = []; for (let i = 0; i < f.z.length; i += 7) { const x = x0 + (((i % nx) + 0.5) * (x1 - x0)) / nx, y = (Math.floor(i / nx) * y1) / (ny - 1); if (Math.hypot(x, y) > 0.006) s.push(Math.abs(f.z[i])); } s.sort((a, b) => a - b); return { ...f, size: s[Math.floor(0.93 * s.length)] }; });
  const speck = Array.from({ length: 16 }, (_, i) => [(i * 0.618034) % 1, ((i * 0.7548777 + 0.31) % 1) * 2 - 1]);
  let read = '';
  v.animate((t) => {
    const line = mode.value === 'line', T = line ? 20 : temp.value, w = { sigma: M.tension(T) * (line ? 1 : film.value / 100), rho: M.density(T) }, low = F.slowest(w), cm = (l) => 100 * F.surface(TAU / (l / 1e3), 100, w).c, u = U.value / 100, st = line ? F.standing(u, w) : null;
    legend(line ? (st ? 'line' : 'still') : 'curve'); vis([U], line); vis([temp, film], !line); [A, B].forEach((s) => show(s, line)); [C, D].forEach((s) => show(s, !line)); const sg = 1e3 * w.sigma;
    if (line) {
      const big = wide(A); A.setView(big ? [-5, 11] : [-2.8, 7.8], [-1, 1]); const [x0, x1] = A.bounds.x, y1 = A.bounds.y[1], px = A.width, nx = Math.round(px / (big ? 1.7 : 1.15)), ny = Math.max(20, Math.round((nx * y1) / (x1 - x0)));
      const key = `${u}|${w.sigma}|${x0}|${x1}|${y1}|${nx}`, f = field(key, u, w, x0 / 100, x1 / 100, y1 / 100, nx, ny); A.rect(x0, -y1, x1, y1, { fill: 'blue', fillAlpha: 0.08, stroke: false });
      if (f) A.heat((x, y) => { const p = clamp(((x - x0) / (x1 - x0)) * nx - 0.5, 0, nx - 1.001), q = clamp((Math.abs(y) / y1) * (ny - 1), 0, ny - 1.001), i = Math.floor(p), j = Math.floor(q), a = p - i, b = q - j, o = j * nx + i, z = f.z; return ((1 - b) * ((1 - a) * z[o] + a * z[o + 1]) + b * ((1 - a) * z[o + nx] + a * z[o + nx + 1])) / f.size; }, { ...HEAT, res: big ? 1.6 : 1, range: [-1.25, 1.25], key });
      const run = Math.round((U.value * 12) / (x1 - x0)); for (const [p, q] of speck) A.dot(x0 + ((p + (t / 12) * run) % 1) * (x1 - x0), q * y1, { color: 'ink', r: 2 }); A.dot(0, 0, { color: 'ink', r: 5 });
      B.fn(cm, { color: 'accent', width: 3, n: 300 }); B.hline(U.value, { color: 'muted', dash: true, width: 2 });
      if (st) { const r = (TAU / st.capillary) * 1e3, g = (TAU / st.gravity) * 1e3, y = -0.8 * y1; B.dot(r, U.value, { color: 'purple', r: 7 }); B.dot(g, U.value, { color: 'green', r: 7 }); A.rect(-r / 10 - 0.25, y - 0.22, -0.02, y + 0.22, { fill: 'panel', fillAlpha: 0.75, stroke: false }); A.rect(0.02, y - 0.22, g / 10 + 0.12, y + 0.22, { fill: 'panel', fillAlpha: 0.75, stroke: false }); A.line(-r / 10, y, 0, y, { color: 'purple', width: 6 }); A.line(0, y, g / 10, y, { color: 'green', width: 6 });
        read = `At ${U.value.toFixed(1)} cm/s two waves run upstream exactly as fast as the water carries them down: **ripples ${num(r, 2)} mm** long and **long waves of ${num(g / 10, 2)} cm**. The energy of ripples outruns their crests, so they gather ahead of the line; that of long waves lags, so they trail behind.\nThe slowest wave on this water goes at ${(100 * low.c).toFixed(1)} cm/s.`; } else { B.dot(low.length * 1e3, 100 * low.c, { color: 'gold', r: 7 });
        read = `At ${U.value.toFixed(1)} cm/s the stream is slower than the slowest wave, **${(100 * low.c).toFixed(1)} cm/s** at ${num(low.length * 1e3, 3)} mm. The dashed line misses the curve, so no wave can hold its place and **no steady ripples form**.\nWaves of every length escape from the line and leave the water flat, apart from a small dimple at the line that is not drawn.`; }
    } else {
      C.fn((l) => 100 * Math.sqrt((G * l) / 1e3 / TAU), { color: 'muted', dash: true, n: 200 }); C.fn((l) => 100 * Math.sqrt((w.sigma * TAU) / (w.rho * l * 1e-3)), { color: 'muted', dash: true, n: 200 }); C.fn((l) => 100 * F.surface(TAU / (l / 1e3), 0.05, w).c, { domain: [100, 1000], color: 'teal', dash: true, width: 2.5, n: 100 }); C.fn(cm, { color: 'accent', width: 3, n: 300 });
      C.dots(CHANNEL.map((p) => [(TAU / p.k) * 1e3, (100 * TAU * p.f) / p.k]), { color: 'orange', r: 3.5 }); C.dots(RIPPLES.map(([f, l]) => [l, (f * l) / 10]), { color: 'purple', r: 5 }); C.dot(low.length * 1e3, 100 * low.c, { color: 'gold', r: 7 }); C.text('no points here', 13.5, 60, { align: 'center', size: 12 });
      const slow = (s) => 100 * F.slowest({ sigma: s / 1e3, rho: w.rho }).c; D.fn(slow, { color: 'accent', width: 3 }); D.dot(55, 21.6, { color: 'red', r: 5 }); D.dot(66, 22.6, { color: 'red', r: 5 }); D.dot(sg, 100 * low.c, { color: 'gold', r: 7 });
      const off = 100 * (RIPPLES.reduce((s, [f, l]) => s + (f * l) / 10 / cm(l), 0) / RIPPLES.length - 1);
      read = `Tension ${sg.toFixed(1)} mN/m. The slowest wave is **${(low.length * 1e3).toFixed(1)} mm** long and runs at **${(100 * low.c).toFixed(1)} cm/s**. Shorter waves are ripples, driven mostly by tension; longer ones mostly by gravity.\nThe seven measured ripples, at 25 °C, are on average ${Math.abs(off) < 0.25 ? 'level with this curve' : `${Math.abs(off).toFixed(1)}% ${off < 0 ? 'slower' : 'faster'} than this curve`}.`;
    }
  }, { period: 12, still: 4 });
  v.readout(() => read);
}
