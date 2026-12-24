// Visualizations for EM 8.9–8.12. Models: ch08c.model.shared.js; measured values and stored runs: ch08c.data.shared.js.
// Colours of the chapter part: M (or J = µ0 M) blue, B teal, H orange, heat red, the reader's choice gold.
import * as M from './ch08c.model.shared.js';
import { EWING, FACES, FAST, FILMS, IRON, RAMPS, REST, STEEL, STRIPES, TIMES, TUBE } from './ch08c.data.shared.js';

const { MU0 } = M;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const scene = (v, title, o = {}) => v.stage({ title, axes: false, equal: true, height: 310, minWidth: 285, ...o });
const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const show = (stages, on) => stages.forEach((s) => { s.el.style.display = on ? '' : 'none'; });
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const list = rows.filter(Boolean), key = JSON.stringify(list); if (key !== shown) { shown = key; v.legend(list); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const signed = (x, d) => (Number(Math.abs(x).toFixed(d)) === 0 ? fixed(0, d) : (x > 0 ? '+' : '') + fixed(x, d));
const big = (x) => Math.round(x).toLocaleString('en-US').replace('-', '−');
/** Three figures, with commas for thousands and never in exponent form. */
const sig = (x, n = 3) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9); return e >= n - 1 ? big(x) : fixed(x, clamp(n - 1 - e, 0, 8)); };

/* ── the grids of 8.9 and 8.10 ── */
const byte = (c) => (c < 58 ? (c > 47 ? c + 4 : c === 43 ? 62 : 63) : c < 91 ? c - 65 : c - 71); // one letter of base 64
/** Bits (1 = up) from base 64 to a list of ±1. */
export function unpack(text, n) { const s = new Int8Array(n); for (let i = 0; i < n; i++) { const b = i >> 3, bit = i & 7, at = b * 8 + 7 - bit; s[i] = (byte(text.charCodeAt(Math.floor(at / 6))) >> (5 - (at % 6))) & 1 ? 1 : -1; } return s; }
export const sites = (text) => Array.from({ length: text.length / 2 }, (_, i) => byte(text.charCodeAt(2 * i)) * 64 + byte(text.charCodeAt(2 * i + 1)));
/** Draws a grid: up = blue, down = pale, and moments that turned up since the pattern `was` = gold. */
function moments(v, stage, s, L, key, was) { const up = v.ramp(0.85, 'blue'), down = v.ramp(0.14, 'blue'), fresh = v.ramp(0.9, 'gold'), back = v.ramp(0.85, 'purple'); stage.raster((x, y) => { const i = Math.floor(clamp(y, 0, L - 1e-6)) * L + Math.floor(clamp(x, 0, L - 1e-6)); return was && s[i] !== was[i] ? (s[i] > 0 ? fresh : back) : s[i] > 0 ? up : down; }, { res: 1, key, rect: [0, 0, L, L] }); stage.rect(0, 0, L, L, { color: 'muted', width: 1 }); }

/** Replays a stored ramp: magnetisation after each jump, and how many moments turned up, of these how many beside one that pointed up already. */
export function replay(r) {
  const L = 64, list = sites(r.list), start = unpack(r.start, L * L), s = Int8Array.from(start); let at = 0, m = r.m0, ups = 0, wall = 0;
  const rows = r.H.map((H, i) => { for (const end = at + r.n[i]; at < end; at++) { const k = list[at], x = k % L, y = (k - x) / L; if (s[k] < 0) { ups++; if ([y * L + ((x + 1) % L), y * L + ((x + L - 1) % L), ((y + 1) % L) * L + x, ((y + L - 1) % L) * L + x].some((q) => s[q] > 0)) wall++; } s[k] = -s[k]; m += 2 * s[k]; } return { H, n: r.n[i], at, m: m / (L * L) }; });
  return { list, rows, start, ups, wall, big: Math.max(...r.n) };
}

/* ── 8.9 ── */
const N9 = 64 * 64, WIDTH = (cuts) => (4 * N9) / (Math.PI * cuts); // mean width if the walls run in all directions alike
const LEVEL = { 0.3: 'weak', 0.6: 'medium', 1: 'strong' };
export function domainViz(v) {
  const mode = v.select('show', [{ value: 'film', label: 'with and without stray field' }, { value: 'plate', label: 'the balance in a plate' }, { value: 'ramp', label: 'magnetise it' }], 'film');
  const time = v.slider('sweeps since the random start', 0, TIMES.length - 1, 8, { step: 1, int: true, fmt: (i) => big(TIMES[Math.round(i)]) }), g = v.select('stray field g', FILMS.slice(1).map((f) => ({ value: String(f.g), label: `${f.g} J` })), '0.3');
  const thick = v.slider('thickness of the plate h (nm)', 100, 1000, 500, { step: 10 }), sigma = v.slider('wall energy σ (mJ/m²)', 1, 12, 2.6, { step: 0.1 }), width = v.slider('width of your stripes d (nm)', 30, 1000, 400, { step: 5 });
  const field = v.slider('outer field H (in units of J)', 0, 3, 0.9, { step: 0.01, decimals: 2 }), pin = v.select('pinning', RAMPS.map((r) => ({ value: String(r.p), label: LEVEL[r.p] })), '0.6');
  const A = scene(v, 'Coupling alone', { x: [0, 64], y: [0, 64], minWidth: 250, height: 290 }), B = scene(v, 'Coupling and stray field', { x: [0, 64], y: [0, 64], minWidth: 250, height: 290 }), W = panel(v, 'Mean width of the domains', { x: [0.9, 2600], y: [0.9, 300], xlog: true, ylog: true, xlabel: 'sweeps', ylabel: 'width (sites)', yticks: [1, 2, 5, 10, 20, 50, 100], height: 290 });
  const P = v.stage({ title: 'Cut through the plate, drawn to scale', axes: false, equal: true, x: [-1000, 1000], y: [-800, 800], height: 310, minWidth: 285 }), E = panel(v, 'Energy of the pattern', { x: [50, 1000], y: [0, 100], xlabel: 'width of the stripes d (nm)', ylabel: 'energy per area of plate (mJ/m²)', xticks: [200, 400, 600, 800] }), K = panel(v, 'Best width, and measured widths in Fe₃Sn₂', { x: [90, 1130], y: [26, 1350], xlog: true, ylog: true, xlabel: 'thickness (nm)', ylabel: 'width (nm)', xticks: [100, 200, 500, 1000], yticks: [50, 100, 200, 500, 1000] });
  const C = scene(v, 'The grid', { x: [0, 64], y: [0, 64] }), H = panel(v, 'Magnetisation', { x: [-0.06, 3.1], y: [-0.05, 1.05], xlabel: 'outer field H (units of J)', ylabel: 'M / full M' }), J = panel(v, 'Moments that turn in one jump', { x: [-0.06, 3.1], y: [0.8, 100], ylog: true, xlabel: 'outer field H (units of J)', ylabel: 'moments per jump' });
  const legend = legends(v), film = memo((f, k) => unpack(f.film[k], N9)), left = memo((k) => unpack(FILMS[0].film[k], N9)), runs = memo(replay);
  const least = memo((s) => ({ curve: seq(Math.log(100), Math.log(1000), 40, (u) => [Math.exp(u), 1e9 * M.bestWidth(Math.exp(u) * 1e-9, s)]), share: Math.exp(STRIPES.reduce((q, [h, p]) => q + Math.log((1e9 * M.bestWidth(h * 1e-9, s)) / (500 * Math.sqrt(p))), 0) / STRIPES.length) })), energies = memo((h, s) => seq(20, 1000, 120, (d) => [d, 1e3 * M.strayPlate(d * 1e-9, h), 1e3 * (s * h) / (d * 1e-9)]));
  const crackle = v.soundButton('hear the jumps (3 s)', (snd) => { const r = runs(pin.value, RAMPS.find((q) => String(q.p) === pin.value)), rate = 22050, out = new Float32Array(3 * rate), rnd = v.rng(5), top = Math.max(...r.rows.map((q) => q.H)); for (const q of r.rows) { const a = Math.floor((q.H / (top + 0.05)) * 2.9 * rate), n = Math.floor(rate * (0.002 + 0.004 * Math.log10(1 + q.n))); for (let i = 0; i < n && a + i < out.length; i++) out[a + i] += 0.5 * Math.sqrt(q.n / r.big) * (2 * rnd() - 1) * Math.exp((-4 * i) / n); } snd.samples(out, rate, { gain: 0.6 }); });
  const arch = memo(strayLines); let read = '';
  v.render(() => {
    const m = mode.value; vis([time, g], m === 'film'); vis([thick, sigma, width], m === 'plate'); vis([field, pin, crackle], m === 'ramp'); show([A, B, W], m === 'film'); show([P, E, K], m === 'plate'); show([C, H, J], m === 'ramp');
    if (m === 'film') {
      const k = Math.round(time.value), f = FILMS.find((q) => String(q.g) === g.value), a = FILMS[0].cuts, b = f.cuts, walled = a.filter((q) => q[k] > 0), one = a.length - walled.length, mean = (rows) => { let s = 0; for (const q of rows) s += q[k]; return `${sig(WIDTH(s / rows.length), 2)} sites`; };
      legend([['blue', 'moment up (strong blue), down (weak blue)', { area: true }], ['purple', 'coupling alone, ten runs'], ['teal', 'with stray field, ten runs'], k && ['gold', 'the runs shown, now']]);
      moments(v, A, left(k, k), 64, `a${k}`); moments(v, B, film(`${g.value}|${k}`, f, k), 64, `b${g.value}|${k}`);
      const X = (i) => Math.max(1, TIMES[i]), TOP = 220, line = (cuts, color) => cuts.forEach((q, r) => { const end = q.findIndex((c) => c === 0), p = q.map((c, i) => [X(i), c ? WIDTH(c) : TOP]).slice(1, end < 0 ? undefined : end + 1); W.path(p, { color, width: r ? 1.1 : 2.6, alpha: r ? 0.55 : 1 }); if (end > 0) W.dot(X(end), TOP, { r: 4, color }); }); line(a, 'purple'); line(b, 'teal'); W.hline(TOP, { color: 'muted', dash: true, width: 1.2 }); W.text('one domain left', 1.1, TOP, { dy: 15, size: 12, color: 'ink' });
      if (k) for (const c of [a[0][k], b[0][k]]) W.dot(X(k), c ? WIDTH(c) : TOP, { r: 6, color: 'gold' });
      read = !k ? 'A random start: every moment up or down by the toss of a coin. There are no domains yet.' : `After ${big(TIMES[k])} ${TIMES[k] === 1 ? 'sweep' : 'sweeps'}, mean width in ten runs with the stray field: **${mean(b)}**.\n${one ? `Of the ten runs with coupling alone, **${one}** ${one === 1 ? 'has' : 'have'} only one domain left; the mean width in the other ${walled.length} is **${mean(walled)}**.` : `In ten runs with coupling alone: **${mean(a)}**. Every run still has several domains.`}`;
    } else if (m === 'plate') {
      const h = thick.value * 1e-9, s = sigma.value * 1e-3, d = width.value, best = 1e9 * M.bestWidth(h, s), F = energies(`${h}|${s}`, h, s), uni = (1e3 * M.PRESS * h) / 2, mine = 1e3 * M.plateEnergy(d * 1e-9, h, s), low = 1e3 * M.plateEnergy(best * 1e-9, h, s), L = least(s, s), t = thick.value / 2;
      legend([['blue', 'magnetisation M'], ['teal', 'lines of the stray field'], ['purple', 'walls, and their energy'], ['red', 'stray-field energy'], ['ink', 'sum; dots: measured'], ['muted', 'one single domain', { dash: true }], ['gold', 'your stripes'], ['green', 'best width: computed; dashed: square-root law']]);
      const [X0, X1] = P.bounds.x ?? [-1000, 1000], lo = Math.floor(X0 / d) - 1, hi = Math.ceil(X1 / d) + 1;
      P.rect(X0, -t, X1, t, { fill: 'blue', fillAlpha: 0.12, stroke: false }); for (let i = lo; i <= hi; i++) { const up = ((i % 2) + 2) % 2 === 0; if (up) P.rect(Math.max(X0, i * d), -t, Math.min(X1, (i + 1) * d), t, { fill: 'blue', fillAlpha: 0.35, stroke: false }); P.line(i * d, -t, i * d, t, { color: 'purple', width: 2 }); const c = (i + 0.5) * d, a = 0.6 * t; P.arrow(c, up ? -a : a, c, up ? a : -a, { color: 'blue', width: 2.4, head: 8 }); }
      const arches = arch(`${d}|${h}`, d, thick.value); for (let i = lo; i <= hi; i++) { const up = ((i % 2) + 2) % 2 === 0, a = (up ? 0.06 : -0.06) * d, z = t + arches.top; for (const pts of arches.lines) for (const q of [1, -1]) P.path(pts.map(([x, w]) => [i * d + x, q * (t + w)]), { color: 'teal', width: 1.3 }); P.arrow(i * d + a, z, i * d - a, z, { color: 'teal', width: 1.3, head: 7 }); P.arrow(i * d - a, -z, i * d + a, -z, { color: 'teal', width: 1.3, head: 7 }); }
      const top = Math.max(1.25 * uni, 1.3 * low); E.setView([20, 1040], [0, top]); const cut = (k) => F.map((q) => { const y = k ? q[k] : q[1] + q[2]; return y <= top ? [q[0], y] : null; }); E.path(cut(2), { color: 'purple', width: 2 }); E.path(cut(1), { color: 'red', width: 2 }); E.path(cut(0), { color: 'ink', width: 2.8 }); E.hline(uni, { color: 'muted', dash: true, width: 1.8 }); if (best <= 1000) E.vline(best, { color: 'green', width: 1.8 }); if (mine <= top) E.dot(d, mine, { color: 'gold', r: 6 }); else E.corner('your stripes: above the chart', 'tr', { color: 'ink' });
      K.path(L.curve.map((q) => (q[1] <= 1100 && q[1] >= 28 ? q : null)), { color: 'green', width: 2.6 }); K.path(L.curve.map((q) => { const y = 1e9 * M.kittel(q[0] * 1e-9, s); return y <= 1100 && y >= 28 ? [q[0], y] : null; }), { color: 'green', dash: true, width: 1.6 }); K.dots(STRIPES.map(([a, p]) => [a, 500 * Math.sqrt(p)]), { color: 'ink', r: 3.5 }); K.dot(thick.value, d, { color: 'gold', r: 6 });
      const more = 100 * (mine / low - 1), gain = 100 * (1 - mine / uni);
      read = `Best width **${sig(best)} nm**; your ${big(d)} nm cost ${more < 0.1 ? 'less than 0.1%' : `${sig(more, 2)}%`} more energy than that, and ${Math.abs(gain) < 0.05 ? 'as much as' : `${sig(Math.abs(gain), 3)}% ${gain > 0 ? 'less' : 'more'} than`} one single domain.\nWith this σ the computed widths are on average **${fixed(100 * L.share, 0)}%** of those measured in Fe₃Sn₂.`;
    } else {
      const r = RAMPS.find((q) => String(q.p) === pin.value), R = runs(pin.value, r), h = field.value, done = R.rows.filter((q) => q.H <= h + 1e-9), last = done.at(-1), at = last?.at ?? 0, s = Int8Array.from(R.start); for (let i = 0; i < at; i++) s[R.list[i]] = -s[R.list[i]]; const m0 = r.m0 / N9, mag = last?.m ?? m0, back = s.some((q, i) => q < 0 && R.start[i] > 0);
      legend([['blue', 'up from the start (strong), down (weak); magnetisation', { area: true }], at ? ['gold', 'turned by the field; field now', { area: true }] : ['gold', 'field now'], back && ['purple', 'turned down although the field rises', { area: true }], done.length < R.rows.length && ['muted', 'the rest of the ramp'], done.length && ['red', 'jumps so far']]);
      moments(v, C, s, 64, `c${pin.value}|${at}`, R.start);
      const steps = []; let y = m0; steps.push([0, y]); for (const q of R.rows) { steps.push([q.H, y], [q.H, q.m]); y = q.m; } steps.push([3, y]); H.path(steps, { color: 'muted', width: 1.4 }); const now = []; y = m0; now.push([0, y]); for (const q of done) { now.push([q.H, y], [q.H, q.m]); y = q.m; } now.push([h, y]); H.path(now, { color: 'blue', width: 2.6 }); H.dot(h, mag, { color: 'gold', r: 6 });
      for (const q of R.rows) J.line(q.H, 0.8, q.H, q.n, { color: q.H <= h + 1e-9 ? 'red' : 'muted', width: 1.4, alpha: q.H <= h + 1e-9 ? 1 : 0.45 }); J.vline(h, { color: 'gold', width: 1.5 });
      const most = done.reduce((q, z) => Math.max(q, z.n), 0), left9 = N9 * (1 - mag) / 2;
      read = `At H = ${fixed(h, 2)} the magnetisation is **${fixed(100 * mag, 1)}%** of full${left9 < 0.5 ? ': **saturated**' : ''}. ${!done.length ? 'Nothing has jumped yet.' : `${done.length === 1 ? 'One jump' : `${big(done.length)} jumps`} so far; the largest turned **${big(most)}** ${most === 1 ? 'moment' : 'moments'} at once.`}\nIn the whole ramp ${big(R.wall)} of ${big(R.ups)} upward turns took place beside a moment already up: walls move.`;
    }
  });
  v.readout(() => read);
}
/** Lines of the stray field over one wall at x = 0, for a square wave on both faces of the plate: ψ = Σ cos(nπx/d) e^(−nπz/d) (1 − e^(−nπh/d))/n², n odd, is constant along a line. Each starts at a foot point left of the wall and ends as far right of it. */
function strayLines(d, h) {
  const k = Math.PI / d, psi = (x, z) => { let s = 0; for (let n = 1; n <= 21; n += 2) s += (Math.cos(n * k * x) * Math.exp(-n * k * z) * (1 - Math.exp(-n * k * h))) / (n * n); return s; }, lines = []; let top = 0;
  for (const u of [0.08, 0.18, 0.3, 0.42]) { const f = u * d, want = psi(f, 0), right = [[f, 0]]; for (let i = 1; i <= 14; i++) { const x = f * Math.cos((i / 14) * (Math.PI / 2)); let a = 0, b = 2 * d; for (let q = 0; q < 24; q++) { const c = (a + b) / 2; if (psi(x, c) > want) a = c; else b = c; } right.push([x, (a + b) / 2]); } lines.push([...right.map(([x, z]) => [-x, z]), ...right.slice(0, -1).reverse()]); top = right.at(-1)[1]; }
  return { lines, top };
}

/* ── 8.10 ── */
const SETS = {
  ewing: { label: 'Ewing’s iron, before 1892', eta: 0.002, rows: EWING.map(([b, w]) => [b * 1e-4, w / 10]) }, fast: { label: '205 Hz, 1892', eta: 0.002434, rows: FAST.map(([b, w]) => [b * 1e-4, w / 10]) },
  NO: { label: 'motor steel, 50 Hz', rows: STEEL.NO.map((P) => [Math.max(...P.map((q) => q[1])), Math.abs(M.workAlong(P).at(-1))]) }, GO: { label: 'transformer steel, 50 Hz', rows: STEEL.GO.map((P) => [Math.max(...P.map((q) => q[1])), Math.abs(M.workAlong(P).at(-1))]) },
};
/** Steinmetz’s formula with the coefficient the 1892 paper gives for that iron: B in tesla (1 T = 10⁴ gauss), heat in J/m³ (1 erg/cm³ = 0.1 J/m³). */
export const steinmetz = (set) => (b) => 0.1 * SETS[set].eta * (b * 1e4) ** 1.6;
const L10 = 40, N10 = L10 * L10;
/** The loop with its lag taken out: for each J the mean H of the two branches, run through up and down again. */
export function noLag(P) {
  const n = P.length, top = P.reduce((k, q, i) => (q[1] > P[k][1] ? i : k), 0), down = [...P.slice(top), P[0]], up = [];
  for (let i = 0; i <= top; i++) { const J = P[i][1]; let h = P[i][0]; for (let k = 0; k + 1 < down.length; k++) { const p = down[k], q = down[k + 1]; if (p[1] >= J && q[1] <= J && p[1] > q[1]) { h = p[0] + ((p[1] - J) / (p[1] - q[1])) * (q[0] - p[0]); break; } } up.push([(P[i][0] + h) / 2, J]); }
  const back = seq(1, n - top - 1, Math.max(1, n - top - 2), (i) => up[clamp(Math.round(top - (i * top) / (n - top)), 0, top)]); return [...up, ...back];
}
export function loopViz(v) {
  const mode = v.select('show', [{ value: 'real', label: 'loops of real steel' }, { value: 'law', label: 'Steinmetz’s fit' }, { value: 'model', label: 'cycle the domain model' }], 'real');
  const steel = v.select('steel', [{ value: 'NO', label: 'for motors (non-oriented)' }, { value: 'GO', label: 'for transformers (grain-oriented)' }], 'NO'), size = v.slider('loop, from small to large', 1, 3, 2, { step: 1, int: true }), way = v.slider('part of the cycle done (%)', 0, 100, 60, { step: 0.5, decimals: 1 }), lag = v.toggle('take out the lag (made up)', false);
  const set = v.select('measurements', Object.entries(SETS).map(([value, q]) => ({ value, label: q.label })), 'ewing'), n = v.slider('exponent n', 1, 3, 1.6, { step: 0.01, decimals: 2 }), fit = v.button('take the best exponent', () => { n.set(M.power(SETS[set.value].rows).n); });
  const top = v.slider('largest field H (units of J)', 0.4, 3, 1.4, { step: 0.1, decimals: 1 }), pin = v.slider('pinning (units of J)', 0, 1.2, 0.9, { step: 0.3, decimals: 1 }), turn = v.slider('number of the cycle', 1, 6, 1, { step: 1, int: true }), at = v.slider('part of this cycle done (%)', 0, 100, 34, { step: 1 });
  const S = panel(v, 'Hysteresis loop at 50 Hz', { x: [-160, 160], y: [-1.1, 1.1], xlabel: 'field H (A/m)', ylabel: 'polarisation J = µ₀M (T)', weight: 1.15 }), E = panel(v, 'Work done by the field so far', { x: [0, 100], y: [-50, 200], xlabel: 'part of the cycle done (%)', ylabel: '∫ H dJ (J/m³)' });
  const Q = panel(v, 'Heat per cycle', { x: [0.15, 2], y: [10, 2000], xlog: true, ylog: true, xlabel: 'largest J or B in the cycle (T)', ylabel: 'heat (J/m³ per cycle)', xticks: [0.2, 0.5, 1, 2], yticks: [10, 100, 1000], weight: 1.15 }), R = panel(v, 'Measured, compared with the line', { x: [0.15, 2], y: [-30, 30], xlog: true, xlabel: 'largest J or B in the cycle (T)', ylabel: 'measured / line − 1 (%)', xticks: [0.2, 0.5, 1, 2] });
  const G = scene(v, 'The grid of 8.9, 40 × 40', { x: [0, L10], y: [0, L10], minWidth: 250 }), H = panel(v, 'Magnetisation', { x: [-3, 3], y: [-1.05, 1.05], xlabel: 'outer field H (units of J)', ylabel: 'M / full M' }), U = panel(v, 'Work and heat in this cycle', { x: [0, 100], y: [-1, 3], xlabel: 'part of this cycle done (%)', ylabel: 'energy per moment (units of J)' });
  const legend = legends(v), start = unpack(REST, N10), loops = memo((k, i, off) => { const P = off ? noLag(STEEL[k][i]) : STEEL[k][i]; return { P, W: M.workAlong(P), ...M.crossings(STEEL[k][i]), peak: Math.max(...P.map((q) => q[1])) }; });
  const runs = memo((p, t) => M.cycled({ L: L10, g: 0.3, start, r: M.pinning(N10, p, M.seeded(7)), top: t })); let read = '';
  // Missing cycles are computed one at a time between frames; until the last one is ready, the picture stays on the latest that was there before.
  let timer = 0, job; v.onCleanup(() => clearTimeout(timer));
  const upTo = (D, c) => {
    const have = () => D.until(0).length, ready = () => have() >= c || D.until(0).at(-1)?.moved === 0, step = () => { D.until(have() + 1); if (ready()) v.invalidate(); else timer = setTimeout(step, 0); };
    if (job?.D === D && job.c === c && !ready()) return job.shown;
    clearTimeout(timer); if (typeof document === 'undefined') D.until(c); else if (!have() || have() === c - 1) D.until(have() + 1);
    job = { D, c, shown: have() }; if (!ready()) timer = setTimeout(step, 0); return job.shown;
  };
  v.render(() => {
    const m = mode.value; vis([steel, size, way, lag], m === 'real'); vis([set, n, fit], m === 'law'); vis([top, pin, turn, at], m === 'model'); show([S, E], m === 'real'); show([Q, R], m === 'law'); show([G, H, U], m === 'model');
    if (m === 'real') {
      const i = Math.round(size.value) - 1, off = lag.value, D = loops(`${steel.value}|${i}|${off}`, steel.value, i, off), { P, W } = D, N = P.length, k = (way.value / 100) * N, a = Math.min(N - 1, Math.floor(k)), f = k - a, q = P[(a + 1) % N], h = P[a][0] + f * (q[0] - P[a][0]), j = P[a][1] + f * (q[1] - P[a][1]), w = W[a] + f * (W[a + 1] - W[a]), X = 1.1 * Math.max(...P.map((z) => Math.abs(z[0]))), Y = 1.12 * D.peak, lo = Math.min(...W), hi = Math.max(...W), area = W[N];
      legend([['blue', off ? 'the loop without its lag' : 'measured loop'], !off && ['red', 'area = work kept as heat; its running total', { area: true }], off && ['red', 'running total of the work'], ['muted', 'total after a full cycle', { dash: true }], ['gold', 'now']]);
      S.setView([-X, X], [-Y, Y]); if (!off) S.poly(P, { fill: 'red', fillAlpha: 0.16, stroke: false }); S.hline(0, { color: 'faint', width: 1 }); S.vline(0, { color: 'faint', width: 1 }); S.path(P, { color: 'blue', width: 1.6, close: true }); S.path([...P.slice(0, a + 1), [h, j]], { color: 'blue', width: 3.4 }); S.dot(h, j, { color: 'gold', r: 6 });
      const pad = 0.12 * (hi - lo); E.setView([0, 100], [lo - pad, hi + pad]); E.hline(0, { color: 'faint', width: 1 }); E.hline(area, { color: 'muted', dash: true, width: 1.8 }); E.path(W.map((z, b) => [(100 * b) / N, z]), { color: 'red', width: 2.4 }); E.dot(way.value, w, { color: 'gold', r: 6 });
      read = `At this point H = ${fixed(h, 0)} A/m and J = ${fixed(j, 2)} T; the field has done ${fixed(w, 1)} J/m³ of work so far.\n${off ? `Without the lag all the work comes back: total over the cycle **${fixed(area, 1)} J/m³**.` : `Whole cycle: **${fixed(area, 1)} J/m³** turned to heat, ${sig((area * 50) / 1000)} kW/m³ at 50 Hz. J at H = 0: ${fixed(D.Jr, 2)} T; J = 0 at H = ±${fixed(D.Hc, 0)} A/m.`}`;
    } else if (m === 'law') {
      const D = SETS[set.value].rows, k = n.value, law = M.power(D, k), free = M.power(D), old = SETS[set.value].eta, eta = steinmetz(set.value), xs = seq(Math.log(0.15), Math.log(2), 40, Math.exp), res = D.map(([b, w]) => [b, 100 * (w / law.at(b) - 1)]), span = 1.25 * Math.max(8, ...res.map((q) => Math.abs(q[1])));
      legend([['ink', 'measured', { dot: true }], ['gold', 'line with your exponent, best factor'], old && ['purple', `Steinmetz for this iron: $${old}\\,B^{1.6}$ in old units`, { dash: true }]]);
      Q.path(xs.map((b) => [b, law.at(b)]).map((q) => (q[1] >= 10 && q[1] <= 2000 ? q : null)), { color: 'gold', width: 2.6 }); if (old) Q.path(xs.map((b) => [b, eta(b)]).map((q) => (q[1] >= 10 && q[1] <= 2000 ? q : null)), { color: 'purple', dash: true, width: 1.8 }); Q.dots(D, { color: 'ink', r: 4 });
      R.setView([0.15, 2], [-span, span]); R.hline(0, { color: 'gold', width: 2.2 }); if (old) R.path(xs.map((b) => { const y = 100 * (eta(b) / law.at(b) - 1); return Math.abs(y) <= span ? [b, y] : null; }), { color: 'purple', dash: true, width: 1.8 }); res.forEach((q) => { R.line(q[0], 0, q[0], q[1], { color: 'muted', width: 1.2 }); R.dot(...q, { color: 'ink', r: 4 }); });
      const worst = Math.max(...res.map((q) => Math.abs(q[1])));
      read = `With n = **${fixed(k, 2)}** the points miss the line by up to ${sig(worst, 2)}%; typically by ${sig(100 * (Math.exp(law.miss) - 1), 2)}%.\nBest exponent for these ${D.length} points: **${fixed(free.n, 2)}**, typical miss ${sig(100 * (Math.exp(free.miss) - 1), 2)}%.${D.length === 3 ? ' Three points are few.' : ''}`;
    } else {
      const p = Math.round(pin.value * 10) / 10, t = Math.round(top.value * 10) / 10, D = runs(`${p}|${t}`, p, t), c = Math.round(turn.value) - 1, count = upTo(D, c + 1), all = D.until(0), i = Math.min(c, count - 1), waiting = i < c && all[i].moved !== 0, Z = all[i], path = Z.path, n0 = path.length - 1;
      // the part of the cycle is counted along the field: from +top to −top and back
      const s = (at.value / 100) * 4 * t, along = []; let far = 0; for (let k = 0; k <= n0; k++) { if (k) far += Math.abs(path[k].H - path[k - 1].H); along.push(far); } let k = 0; while (k < n0 && along[k + 1] <= s + 1e-9) k++; const P = path[k], h = s <= 2 * t ? t - s : s - 3 * t, grid = Int8Array.from(Z.before); for (let q = 0; q <= k; q++) if (path[q].list) for (const e of path[q].list) grid[e] = -grid[e];
      legend([['blue', 'moment up (strong), down (weak); this cycle', { area: true }], ['muted', 'first rise and earlier cycles'], ['green', 'work done by the field'], ['red', 'heat from all the flips'], ['gold', 'now']]);
      moments(v, G, grid, L10, `${p}|${t}|${i}|${k}`); const X = 1.08 * t; H.setView([-X, X], [-1.08, 1.08]); H.hline(0, { color: 'faint', width: 1 }); H.vline(0, { color: 'faint', width: 1 });
      const rise = [[0, D.m0]]; let y = D.m0; for (const e of D.virgin.events) { rise.push([e.H, y], [e.H, e.m / N10]); y = e.m / N10; } rise.push([t, y]); H.path(rise, { color: 'muted', width: 1.5 }); for (let q = 0; q < i; q++) H.path(all[q].path.map((e) => [e.H, e.m]), { color: 'muted', width: 1 }); H.path(path.map((e) => [e.H, e.m]), { color: 'blue', width: 2.4 }); H.dot(h, P.m, { color: 'gold', r: 6 });
      const X2 = (q) => (100 * along[q]) / (4 * t), both = path.flatMap((e) => [e.work, e.heat]), lo = Math.min(...both, 0), hi = Math.max(...both, 1e-3), pad = 0.1 * (hi - lo); U.setView([0, 100], [lo - pad, hi + pad]); U.hline(0, { color: 'faint', width: 1 }); U.path(path.map((e, q) => [X2(q), e.work]), { color: 'green', width: 2.6 }); U.path(path.map((e, q) => [X2(q), e.heat]), { color: 'red', width: 2 }); U.vline(at.value, { color: 'gold', width: 1.6 });
      const d = Z.heat > 0.1 ? 3 : 4;
      if (waiting) read = `**Computing cycle ${c + 1} …** Until it is ready the picture shows cycle ${i + 1}: work ${fixed(Z.work, d)}, heat ${fixed(Z.heat, d)} J per moment.`; else read = `Cycle ${c + 1}${c > i ? ` (the same as cycle ${i + 1}: the pattern repeats)` : ''}: work **${fixed(Z.work, d)}**, heat **${fixed(Z.heat, d)}** J per moment.\n${Z.moved ? `The loop has **not closed**: ${big(Z.moved)} of 1,600 moments ended the other way round. The pattern’s own energy changed by about ${signed(Z.kept, d)}, which makes up the difference.` : 'The loop is **closed**: every moment is back, and the area is the heat.'}`;
    }
  });
  v.readout(() => read);
}

/* ── 8.11 ── */
const CURVES = { first: M.iron(IRON.first), shaken: M.iron(IRON.shaken) };
const SIDE = 1000 * M.RING.side;
export function circuitViz(v) {
  const mode = v.select('show', [{ value: 'ring', label: 'a ring with a gap' }, { value: 'fringe', label: 'the field bulges out' }, { value: 'lift', label: 'hold or lift' }], 'ring');
  const amps = v.slider('ampere-turns N I (A)', 100, 900, 500, { step: 10 }), gap = v.slider('gap g (mm)', 0, 5, 1, { step: 0.1, decimals: 1 }), share = v.slider('iron section kept (%)', 10, 100, 100, { step: 5 }), curve = v.select('iron curve', [{ value: 'first', label: 'first magnetisation' }, { value: 'shaken', label: 'alternating field at each step' }], 'first'), fringe = v.toggle('let the field bulge out', false);
  const wide = v.slider('gap g (mm)', 0.5, 5, 2, { step: 0.1, decimals: 1 }), reach = v.slider('count the flux out to (mm from the edge)', 0, 10, 2, { step: 0.5, decimals: 1 });
  const far = v.slider('distance of the keeper (mm)', 0.02, 5, 1, { log: true, fmt: (x) => sig(x, 2) }), load = v.slider('load with keeper (kg)', 1, 30, 5, { step: 0.5, decimals: 1 });
  const S = scene(v, 'The ring (gap drawn four times too wide)', { x: [-11, 11], y: [-10, 10] }), I = panel(v, 'Where iron and gap agree', { x: [0, 1900], y: [0, 1.6], xlabel: 'field H in the iron (A/m)', ylabel: 'B in the iron (T)' }), F = panel(v, 'Field in the gap', { x: [-0.1, 5.15], y: [0, 1.6], xlabel: 'gap (mm)', ylabel: 'B in the gap (T)' });
  const E = panel(v, 'Cut through the two faces', { x: [-21, 21], y: [-9, 9], equal: true, xlabel: 'mm', weight: 1.3 }), T = panel(v, 'Field half-way between the faces', { x: [-21, 21], y: [0, 1.12], xlabel: 'distance from the middle (mm)', ylabel: 'field / simple formula' }), A = panel(v, 'Extra flux at each edge', { x: [-0.2, 10.4], y: [-0.05, 1.5], xlabel: 'counted out to (mm from the edge)', ylabel: 'extra flux / (field × gap)' });
  const K = v.stage({ title: 'Magnet and keeper (distance drawn four times too large)', axes: false, equal: true, x: [-12, 12], y: [-13, 8], height: 310, minWidth: 270 }), P = panel(v, 'Pull on the keeper', { x: [0.018, 5.6], y: [1, 1000], xlog: true, ylog: true, xlabel: 'distance (mm)', ylabel: 'pull (N)', xticks: [0.02, 0.1, 0.5, 1, 5], yticks: [1, 10, 100, 1000] }), N = panel(v, 'Ampere-turns needed for this load', { x: [0.018, 5.6], y: [0, 3000], xlog: true, xlabel: 'distance (mm)', ylabel: 'N I needed (A)', xticks: [0.02, 0.1, 0.5, 1, 5] });
  const legend = legends(v), gaps = memo((c, ni, q, f) => seq(0, 5, 60, (g) => [g, M.ring(CURVES[c], { NI: ni, g: g / 1000, share: q, fringe: f }).B])), pulls = memo((ni) => seq(Math.log(0.02), Math.log(5), 60, (u) => [Math.exp(u), M.pullOf(M.ring(CURVES.first, { NI: ni, g: Math.exp(u) / 1000, gaps: 2 }).B)])), needs = memo((w) => seq(Math.log(0.02), Math.log(5), 60, (u) => [Math.exp(u), M.needed(CURVES.first, w, Math.exp(u) / 1000)])); let read = '';
  v.render(() => {
    const m = mode.value; vis([amps], m !== 'fringe'); vis([gap, share, curve, fringe], m === 'ring'); vis([wide, reach], m === 'fringe'); vis([far, load], m === 'lift'); show([S, I, F], m === 'ring'); show([E, T, A], m === 'fringe'); show([K, P, N], m === 'lift');
    if (m === 'ring') {
      const g = gap.value, ni = amps.value, q = share.value / 100, C = CURVES[curve.value], o = { NI: ni, g: g / 1000, share: q, fringe: fringe.value }, X = M.ring(C, o), thin = q < 1;
      legend([['teal', 'field B: lines; in the plot with full iron'], ['ink', 'measured curve of the iron, 1899; winding'], ['orange', 'what winding and gap allow'], thin && ['purple', 'gap field with the thinner iron'], ['muted', 'if the iron needed nothing', { dash: true }], ['gold', 'now']]);
      drawRing(v, S, g, q, X, fringe.value);
      const H1 = Math.min(1900, C.Hmax); I.path([...C.points.filter((p) => p[0] < H1), [H1, C.B(H1)]], { color: 'ink', width: 2.4 }); if (C.Hmax < 1900) I.vline(H1, { color: 'faint', width: 1 }); const line = (h) => (g ? ((ni - h * X.len) * MU0 * X.k) / (g / 1000) : null), h0 = ni / X.len; if (g) { const hs = Math.max(0, h0 - (1.6 * (g / 1000)) / (MU0 * X.k * X.len)); I.line(hs, line(hs), h0, 0, { color: 'orange', width: 2.4 }); } else I.line(h0, 0, h0, 1.6, { color: 'orange', width: 2.4 }); I.dot(X.Hiron, X.Biron, { color: 'gold', r: 6 });
      F.path(seq(0.02, 5, 200, (x) => [x, (MU0 * ni) / (x / 1000)]).map((p) => (p[1] <= 1.6 ? p : null)), { color: 'muted', dash: true, width: 1.6 }); F.path(gaps(`${curve.value}|${ni}|1|${fringe.value}`, curve.value, ni, 1, fringe.value), { color: 'teal', width: 2.6 }); if (thin) F.path(slim(`${curve.value}|${ni}|${q}|${fringe.value}`, curve.value, ni, q, fringe.value), { color: 'purple', width: 2.6 }); F.dot(g, X.B, { color: 'gold', r: 6 });
      const full = M.ring(C, { ...o, share: 1 }), next = M.ring(C, { ...o, share: 1, g: (g + 1) / 1000 }), cut = 100 * (1 - next.B / full.B), lost = 100 * (1 - X.B / full.B);
      read = `${g ? 'Gap field' : 'No gap; field at the faces'} **${fixed(X.B, 3)} T**. Of ${fixed(ni, 0)} A the gap takes ${fixed(X.dropGap, 0)} A, the iron ${fixed(X.dropIron, 0)} A${X.mu ? `; its µᵣ here is ${big(X.mu)}` : ''}.\nWith full iron, one more millimetre of gap would cut the field by **${fixed(cut, 0)}%**.${thin ? ` Taking away ${fixed(100 - share.value, 0)}% of the iron has cut it by **${fixed(lost, 0)}%**${Math.round(lost) > Math.round(cut) ? ': now the iron matters more.' : '.'}` : ''}`;
    } else if (m === 'fringe') {
      const g = wide.value, r = reach.value, a = SIDE, c = r / g, k = M.edgeFlux(c), half = a / 2, more = 100 * ((1 + (2 * k * g) / a) ** 2 - 1), rule = 100 * ((1 + g / a) ** 2 - 1);
      legend([['teal', 'field lines, 1 mm of flux apart; field'], ['muted', 'iron faces; the simple formula', { area: true }], ['gold', 'counted region'], ['pink', 'exact extra flux at one edge'], ['green', 'rule: half a gap at each edge', { dash: true }]]);
      const [x0, x1] = E.bounds.x, [y0, y1] = E.bounds.y; for (const q of [1, -1]) { E.rect(-half, (q * g) / 2, half, q > 0 ? y1 + 1 : y0 - 1, { fill: 'muted', fillAlpha: 0.35, color: 'muted', width: 1.5 }); }
      for (let x = 0; x <= half + 1e-9; x += 1) if (edgeS(x, g, half) < -2.5) for (const q of x ? [1, -1] : [1]) E.line(q * x, -g / 2, q * x, g / 2, { color: 'teal', width: 1.4 }); // deep inside the lines are straight
      for (let i = 0; i < 60; i++) { const s = edgeS(i, g, half); if (s < -2.5) continue; const L = M.edgeLine(s, 26).map(([x, y]) => [half - x * g, y * g]); if (L[0][0] > 1.15 * x1) break; for (const p of [1, -1]) for (const q of [1, -1]) E.path(L.map(([x, y]) => [p * x, q * y]), { color: 'teal', width: 1.4 }); }
      if (r) for (const p of [1, -1]) E.line(p * (half + r), -2.2, p * (half + r), 2.2, { color: 'gold', width: 2.5 }); E.line(-half - r, 0, half + r, 0, { color: 'gold', width: 1.5 });
      const prof = seq(-21, 21, 210, (x) => [x, M.edgeB((half - Math.abs(x)) / g)]); T.poly([[-half - r, 0], ...prof.filter((p) => Math.abs(p[0]) <= half + r + 1e-9), [half + r, 0]], { fill: 'gold', fillAlpha: 0.22, stroke: false }); T.path([[-21, 0], [-half, 0], [-half, 1], [half, 1], [half, 0], [21, 0]], { color: 'muted', width: 1.8 }); T.path(prof, { color: 'teal', width: 2.6 });
      A.path(seq(0, 10, 80, (x) => [x, M.edgeFlux(x / g)]), { color: 'pink', width: 2.6 }); A.hline(0.5, { color: 'green', dash: true, width: 1.8 }); A.hline(0, { color: 'faint', width: 1 }); A.dot(r, k, { color: 'gold', r: 6 });
      read = `Counted out to ${fixed(r, 1)} mm from the edges of a 20 mm square face, the flux is **${fixed(Math.abs(more), 1)}% ${more < 0 ? 'less' : 'more'}** than field × face.\nThe rule of adding the gap to each side gives ${fixed(rule, 1)}% more. At the edge itself the field is ${fixed(100 * M.edgeB(0), 0)}% of the simple value.`;
    } else {
      const ni = amps.value, x = far.value, kg = load.value, W = kg * 9.81, C = CURVES.first, pull = M.pullOf(M.ring(C, { NI: ni, g: x / 1000, gaps: 2 }).B), near = M.pullOf(M.ring(C, { NI: ni, g: 2e-5, gaps: 2 }).B), line = pulls(ni, ni), need = needs(W, W), here = M.needed(C, W, x / 1000), hold = M.needed(C, W, 2e-5), up = pull >= W;
      let a = 0.02, b = 5; const at = (q) => M.pullOf(M.ring(C, { NI: ni, g: q / 1000, gaps: 2 }).B) >= W; if (at(5)) a = 5; else if (near >= W) for (let i = 0; i < 40; i++) { const c = Math.sqrt(a * b); if (at(c)) a = c; else b = c; }
      legend([['teal', 'pull at these ampere-turns'], ['ink', 'weight of keeper and load'], ['orange', 'ampere-turns needed, and set', { dash: true }], ['gold', 'now']]);
      drawLift(K, x, kg, up); P.path(line.map((p) => (p[1] >= 1 && p[1] <= 1000 ? p : null)), { color: 'teal', width: 2.6 }); P.hline(W, { color: 'ink', width: 1.8 }); if (pull >= 1) P.dot(x, pull, { color: 'gold', r: 6 }); else P.corner('now: below 1 N', 'bl', { color: 'ink' });
      N.path(need.map((p) => (p[1] !== null && p[1] <= 3000 ? p : null)), { color: 'orange', width: 2.6 }); N.hline(ni, { color: 'orange', dash: true, width: 1.6 }); if (here !== null && here <= 3000) N.dot(x, here, { color: 'gold', r: 6 }); else N.corner('now: above the chart', 'tl', { color: 'ink' });
      const touch = x < 0.0205;
      read = `${touch ? 'Touching (0.02 mm)' : `At ${sig(x, 2)} mm`} the pull is **${sig(pull)} N**, the weight ${sig(W)} N: ${up ? (touch ? '**it holds**' : '**it rises**') : touch ? '**it falls off**' : '**it stays down**'}. ${near < W ? 'These ampere-turns cannot hold it even when it touches.' : a >= 5 ? 'It would rise from 5 mm, and perhaps from farther.' : `With these ampere-turns it rises from up to ${sig(a, 2)} mm.`}\n${touch ? `Holding it takes **${big(hold)} A**.` : `To lift it from here takes ${big(here)} A; to hold it, touching, **${big(hold)} A**.`}`;
    }
  });
  v.readout(() => read);
}
const slim = memo((c, ni, q, f) => seq(0, 5, 60, (g) => [g, M.ring(CURVES[c], { NI: ni, g: g / 1000, share: q, fringe: f }).B]));
/** Parameter s = ln|t| of the i-th field line from the middle of the face, 1 mm of flux apart: x/g = (ln 4 − 2 − s)/2π far from the edge. */
const edgeS = (i, g, half) => Math.log(4) - 2 - (2 * Math.PI * (half - i)) / g;
/** Ring in cm: middle radius 8, faces 2 cm; the iron is thinned away from the poles, the pole faces keep their size. */
function drawRing(v, s, g, q, X, bulge) {
  const R = 8, a0 = (0.1 * g * 4) / 2 / R, shoe = 0.2, half = (t) => (Math.min(t, 2 * Math.PI - t) < a0 + shoe ? 1 : q), ring = (sign) => seq(a0, 2 * Math.PI - a0, 240, (t) => { const r = R + sign * half(t); return [r * Math.cos(t), r * Math.sin(t)]; });
  s.poly([...ring(1), ...ring(-1).reverse()], { fill: 'muted', fillAlpha: 0.3, color: 'muted', width: 1.5 });
  const n = Math.max(1, Math.round((X.flux / M.RING.side ** 2) / 0.12)); for (let i = 0; i < n; i++) { const u = n === 1 ? 0 : ((i + 0.5) / n) * 2 - 1; const pts = seq(0, 2 * Math.PI, 300, (t) => { const near = Math.min(t, 2 * Math.PI - t), w = near < a0 ? 1 + (bulge ? 0.12 * g * Math.cos((near / a0) * (Math.PI / 2)) : 0) : near < a0 + shoe ? 1 - (1 - q) * (((near - a0) / shoe) ** 2) * (3 - (2 * (near - a0)) / shoe) : q, r = R + 0.86 * u * w; return [r * Math.cos(t), r * Math.sin(t)]; }); s.path(pts, { color: 'teal', width: 1.5 }); }
  for (let i = -5; i <= 5; i++) { const t = Math.PI + i * 0.085, r1 = R - q - 0.35, r2 = R + q + 0.35; s.line(r1 * Math.cos(t), r1 * Math.sin(t), r2 * Math.cos(t), r2 * Math.sin(t), { color: 'ink', width: 2.6 }); }
  s.text(g ? `gap ${fixed(g, 1)} mm` : 'no gap', 6.2, 0, { align: 'right', baseline: 'middle', size: 13, color: 'ink' }); s.text(`${fixed(X.Biron, 2)} T in the iron`, 0, -3.4, { align: 'center', size: 13, color: 'ink' });
}
function drawLift(s, x, kg, up) {
  const d = 0.4 * x, iron = { fill: 'muted', fillAlpha: 0.35, color: 'muted', width: 1.5 }; s.poly([[-6, 0], [-4, 0], [-4, 5], [4, 5], [4, 0], [6, 0], [6, 7], [-6, 7]], iron); s.rect(-6, -d - 2, 6, -d, iron); for (const q of [-5, 5]) for (let i = 0; i < 6; i++) s.line(q - 1.4, 1.1 + 0.55 * i, q + 1.4, 1.1 + 0.55 * i, { color: 'ink', width: 2.4 });
  s.line(0, -d - 2, 0, -d - 3.6, { color: 'ink', width: 2 }); s.rect(-2.6, -d - 7.2, 2.6, -d - 3.6, { fill: 'ink', fillAlpha: 0.12, color: 'ink', width: 1.6 }); s.text(`${fixed(kg, 1)} kg with the keeper`, 0, -d - 8.5, { align: 'center', baseline: 'middle', size: 13, color: 'ink' }); for (const q of [-5, 5]) if (d > 0.3) s.line(q, 0, q, -d, { color: 'gold', width: 3 }); s.arrow(8.6, up ? -d - 5 : -d - 2.4, 8.6, up ? -d - 2.4 : -d - 5, { color: up ? 'teal' : 'ink', width: 4, head: 12 });
}

/* ── 8.12 ── */
const REACH = 3;
export function magnetViz(v) {
  const mode = v.select('show', [{ value: 'lines', label: 'B and H of a magnet' }, { value: 'twin', label: 'wind the twin coil' }, { value: 'real', label: 'real magnets' }], 'lines');
  const body = v.select('object', [{ value: 'magnet', label: 'bar magnet' }, { value: 'coil', label: 'coil without iron' }], 'magnet'), which = v.select('lines of', [{ value: 'B', label: 'B' }, { value: 'H', label: 'H' }], 'B'), shape = v.slider('length / diameter', 0.2, 5, 1.5, { step: 0.1, decimals: 1 });
  const turns = v.slider('turns of the coil', 1, 60, 5, { step: 1, int: true }), away = v.slider('distance of the test wrapping (radii)', 0.2, 2.5, 0.5, { step: 0.1, decimals: 1 });
  const piece = v.select('magnet', FACES.map((f, i) => ({ value: String(i), label: f.name })), '0'), rem = v.slider('remanence, compared with the stated one (%)', 80, 120, 100, { step: 1, int: true }), num = v.slider('magnet in the copper tube, no.', 1, TUBE.length, 1, { step: 1, int: true });
  const S = v.stage({ title: 'Cut along the axis', axes: false, equal: true, x: [-5, 5], y: [-3.4, 3.4], height: 340, minWidth: 285, weight: 1.35 }), P = panel(v, 'On the axis', { x: [-5, 5], y: [-1.12, 1.12], xlabel: 'place on the axis (radii)', ylabel: 'B/µ₀, H and M, in units of M', height: 340 });
  const D = v.stage({ title: 'How far the coil’s B differs from the magnet’s', axes: false, equal: true, x: [-5, 5], y: [-3.4, 3.4], height: 340, minWidth: 285, weight: 1.35 }), W = panel(v, 'Largest difference on the wrapping', { x: [0.92, 65], y: [1e-4, 20], xlog: true, ylog: true, xlabel: 'turns', ylabel: 'difference / field of the magnet', xticks: [1, 2, 5, 10, 20, 50], yticks: [[1e-4, '0.01%'], [1e-3, '0.1%'], [1e-2, '1%'], [0.1, '10%'], [1, '100%'], [10, '1000%']], height: 340 });
  const F = panel(v, 'Field on the axis in front of the face', { x: [-0.15, 5], y: [0.1, 0.82], xlabel: 'distance from the face (mm)', ylabel: 'B (T), from 0.1 up', height: 340 }), T = panel(v, 'Speed of falling magnets in a copper tube', { x: [0.04, 0.28], y: [0.04, 0.28], xlabel: 'computed average speed (m/s)', ylabel: 'measured average speed (m/s)', height: 340 });
  const legend = legends(v), set = memo((L) => M.lines(L, 6, [0.75 * (L / 2 + REACH) + 1, L / 2 + REACH + 1.5])), errors = memo((L, s) => [1, 2, 3, 4, 5, 6, 8, 10, 13, 16, 20, 25, 30, 40, 50, 60].map((n) => [n, M.worst(n, L, s)])), one = memo((n, L, s) => M.worst(n, L, s));
  const table = memo((n, L) => { const R = 1.3 * (L / 2 + REACH), Z = L / 2 + REACH + 1.5, nr = Math.round(R * 10), nz = Math.round(Z * 10), d = new Float32Array((nr + 1) * (nz + 1)); for (let i = 0; i <= nr; i++) for (let j = 0; j <= nz; j++) { const r = (i / nr) * R + 0.013, z = (j / nz) * Z + 0.007, a = M.ringsB(n, r, z, L), b = M.sheetB(r, z, L); d[i * (nz + 1) + j] = Math.log10(Math.max(1e-6, Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.hypot(...b))); } return (r, z) => { const x = clamp((Math.abs(r) / R) * nr, 0, nr - 1e-3), y = clamp((Math.abs(z) / Z) * nz, 0, nz - 1e-3), i = Math.floor(x), j = Math.floor(y), p = x - i, q = y - j, k = i * (nz + 1) + j; return (1 - p) * ((1 - q) * d[k] + q * d[k + 1]) + p * ((1 - q) * d[k + nz + 1] + q * d[k + nz + 2]); }; }); let read = '';
  v.render(() => {
    const m = mode.value; vis([body, which], m === 'lines'); vis([shape], m !== 'real'); vis([turns, away], m === 'twin'); vis([piece, rem, num], m === 'real'); show([S, P], m === 'lines'); show([D, W], m === 'twin'); show([F, T], m === 'real'); const L = 2 * shape.value, h = L / 2;
    if (m === 'lines') {
      const mag = body.value === 'magnet', H = which.value === 'H', color = H ? 'orange' : 'teal', Q = set(L, L), half = h + REACH; S.setView([-half, half], [-0.66 * half, 0.66 * half]);
      legend([H ? ['orange', 'H: lines, and its value on the axis'] : ['teal', 'B: lines, and B/µ₀ on the axis'], H ? ['teal', 'B/µ₀ on the axis'] : ['orange', 'H on the axis (outside equal to B/µ₀)'], mag ? ['blue', 'magnetisation M', { dash: true }] : ['ink', 'current out of the page (dot), into it (cross)'], ['muted', 'end faces']]);
      if (mag) { S.rect(-h, -1, h, 1, { fill: 'blue', fillAlpha: 0.16, color: 'blue', width: 1.6 }); } else S.rect(-h, -1, h, 1, { color: 'faint', width: 1 });
      const four = (list, head) => list.forEach((pts) => { for (const a of [1, -1]) { S.path(pts.map(([r, z]) => [z, a * r]), { color, width: 1.7 }); S.path(pts.map(([r, z]) => [-z, a * r]), { color, width: 1.7 }); } head(pts); }), px = 9 / S.sx, arrow = (x, y, dir) => { for (const a of [1, -1]) S.arrow(x - dir * px, a * y, x + dir * px, a * y, { color, width: 1.7, head: 9 }); };
      four(Q.out, (pts) => { const e = pts.at(-1); if (e[1] < 0.06 && e[0] < 0.6 * half) arrow(0, e[0], -1); }); // outside, both fields run back from N to S
      if (mag && H) four(Q.inH, (pts) => { const e = pts.at(-1); if (e[1] < 0.02) arrow(0, e[0], -1); else { const c = pts[Math.floor(pts.length / 2)]; if (c[1] > 0.2 && pts.length > 12 && S.sx > 45) arrow(c[1], c[0], -1); } }); else four(Q.inB, (pts) => arrow(0, pts[0][0], 1));
      // the line along the axis itself
      const inward = mag && H ? -1 : 1, [w0, w1] = S.bounds.x; S.line(w0, 0, -h, 0, { color, width: 1.7 }); S.line(h, 0, w1, 0, { color, width: 1.7 }); S.line(-h, 0, h, 0, { color, width: 1.7 }); arrow1(S, h + 0.62 * REACH, color, 1, px); arrow1(S, -h - 0.62 * REACH, color, 1, px); arrow1(S, 0, color, inward, px);
      if (mag) { const out = 2 * h * S.sx < 56 ? -1 : 1; S.text('N', h, 0, { dx: -13 * out, dy: -12, align: 'center', baseline: 'middle', size: 15, weight: 700, color: 'ink' }); S.text('S', -h, 0, { dx: 13 * out, dy: -12, align: 'center', baseline: 'middle', size: 15, weight: 700, color: 'ink' }); }
      else { const n = Math.max(1, Math.round(L * 2.2)); for (let i = 0; i < n; i++) { const x = -h + ((i + 0.5) * L) / n, q = 3.2 / S.sx; S.dot(x, 1, { r: 5.5, color: 'ink', hollow: true }); S.dot(x, 1, { r: 2, color: 'ink' }); S.dot(x, -1, { r: 5.5, color: 'ink', hollow: true }); S.line(x - q, -1 - q, x + q, -1 + q, { color: 'ink', width: 1.6 }); S.line(x - q, -1 + q, x + q, -1 - q, { color: 'ink', width: 1.6 }); } }
      P.setView([-half, half], [-1.12, 1.12]); P.hline(0, { color: 'faint', width: 1 }); for (const q of [-h, h]) P.vline(q, { color: 'muted', width: 1.2 }); const B = (z) => M.axisB(z, L), zs = seq(-half, half, 200); if (mag) P.path([[-half, 0], [-h, 0], [-h, 1], [h, 1], [h, 0], [half, 0]], { color: 'blue', dash: true, width: 1.8 });
      const Hs = mag ? [zs.filter((z) => z < -h).concat(-h).map((z) => [z, B(z)]), [-h, ...zs.filter((z) => Math.abs(z) < h), h].map((z) => [z, B(z) - 1]), [h, ...zs.filter((z) => z > h)].map((z) => [z, B(z)])] : [zs.map((z) => [z, B(z)])], drawB = () => P.path(zs.map((z) => [z, B(z)]), { color: 'teal', width: H ? 2 : 3 }), drawH = () => Hs.forEach((q) => P.path(q, { color: 'orange', width: H ? 3 : 2, dash: mag ? undefined : [7, 6] })); if (mag && H) { drawB(); drawH(); } else if (mag) { drawH(); drawB(); } else { drawB(); drawH(); }
      const c = B(0), f = B(h), k = 1.3 / MU0 / 1000;
      read = `${mag ? `A magnet with µ₀M = 1.3 T` : `A coil with ${big(k)} kA of current on each metre`}: **B = ${fixed(1.3 * c, 2)} T** at the centre, ${fixed(1.3 * f, 2)} T on the end face.\nH at the centre: **${signed(mag ? k * (c - 1) : k * c, 0).replace(/\d{4,}/, (q) => big(+q))} kA/m**, ${mag ? 'against B and M. Outside, H is B/µ₀, as for the coil.' : 'along B: there is no M here, so H is B/µ₀ everywhere.'}`;
    } else if (m === 'twin') {
      const n = Math.round(turns.value), s = away.value, half = h + REACH, at = table(`${n}|${L}`, n, L), now = one(`${n}|${L}|${s}`, n, L, s), list = errors(`${L}|${s}`, L, s); D.setView([-half, half], [-0.66 * half, 0.66 * half]); const ramp = (u) => v.ramp(0.05 + 0.85 * clamp(u, 0, 1), 'red');
      D.raster((x, y) => ramp((at(y, x) + 4) / 4), { res: 2, key: `${n}|${L}` }); D.rect(-h, -1, h, 1, { color: 'blue', width: 1.6 }); for (let i = 0; i < n; i++) { const x = -h + ((i + 0.5) * L) / n; for (const y of [1, -1]) D.dot(x, y, { r: n > 25 ? 2.5 : 4, color: 'ink' }); }
      const wrap = []; for (const [cx, cy, a] of [[h, 1, 0], [-h, 1, 1], [-h, -1, 2], [h, -1, 3]]) for (let i = 0; i <= 10; i++) { const t = ((a + i / 10) * Math.PI) / 2; wrap.push([cx + s * Math.cos(t), cy + s * Math.sin(t)]); } D.path(wrap, { color: 'gold', width: 2.6, close: true });
      D.colorbar([-4, 0], (u) => ramp(u), { pos: 'bottom', ticks: [-4, -2, 0], fmt: (q) => ({ '-4': '0.01%', '-2': '1%', 0: '100%' })[q] ?? '', length: 0.5 });
      legend([['blue', 'outline of the magnet'], ['ink', 'turns of the coil, cut'], ['gold', 'test wrapping; now'], ['red', 'difference of the two fields', { area: true }], ['muted', 'slope: twice the turns, a quarter', { dash: true }]]);
      const z = list.at(-1)[1], guide = seq(0, Math.log(60), 30, (u) => [Math.exp(u), z * (60 / Math.exp(u)) ** 2]); W.path(guide.map((p) => (p[1] < 20 && p[1] > 1e-4 ? p : null)), { color: 'muted', dash: true, width: 1.6 }); W.path(list.map((p) => (p[1] < 20 && p[1] >= 1e-4 ? p : null)), { color: 'red', width: 2.6 }); if (now >= 1e-4 && now <= 20) W.dot(n, now, { color: 'gold', r: 6 }); else W.corner(now < 1e-4 ? 'now: below the chart' : 'now: above the chart', 'tr', { color: 'ink' });
      const amp = (1.09 * 12.7 * L) / 2;
      read = `${n === 1 ? 'A single ring in the middle' : `${n} turns, ${sig(L / n, 2)} radii apart`}: at ${fixed(s, 1)} radii from the magnet B differs by at most **${now >= 0.995 ? `${big(100 * now)}%` : `${sig(100 * now, 2)}%`}**.\nTo replace a real magnet of this shape, 12.7 mm in diameter with M = 1.09 MA/m, the turns must carry ${sig(amp)} kA in all: **${amp / n < 1 ? `${sig((1000 * amp) / n)} A` : `${sig(amp / n)} kA`}** each.`;
    } else {
      const f = FACES[+piece.value], q = rem.value / 100, a = f.D / 2, Lr = f.L / a, B = (x) => q * f.Br * M.axisB(Lr / 2 + x / a, Lr), b = B(f.at), lo = B(f.at + 0.05), hi = B(f.at - 0.05), k = Math.round(num.value) - 1, t = TUBE[k];
      legend([['teal', 'computed field'], ['ink', 'measured; bar in the first plot: ± 0.01 T'], ['muted', 'half the remanence; equal speeds', { dash: true }], ['gold', 'chosen falling magnet']]);
      F.hline((q * f.Br) / 2, { color: 'muted', dash: true, width: 1.6 }); F.path(seq(0, 5, 120, (x) => [x, B(x)]), { color: 'teal', width: 2.6 }); F.line(f.at, f.B - 0.01, f.at, f.B + 0.01, { color: 'ink', width: 1.6 }); for (const e of [-0.01, 0.01]) F.line(f.at - 7 / F.sx, f.B + e, f.at + 7 / F.sx, f.B + e, { color: 'ink', width: 1.6 }); F.dot(f.at, f.B, { color: 'ink', r: 2 });
      T.line(0.04, 0.04, 0.28, 0.28, { color: 'muted', dash: true, width: 1.6 }); T.dots(TUBE.map((z) => [z[3], z[2]]), { color: 'ink', r: 5 }); T.dot(t[3], t[2], { color: 'gold', r: 7 });
      const off = 100 * (f.B / b - 1), v2 = 100 * (t[2] / t[3] - 1);
      read = `With µ₀M = ${fixed(q * f.Br, 2)} T the formula gives **${fixed(b, 3)} T** at ${fixed(f.at, 1)} mm (${fixed(lo, 3)} to ${fixed(hi, 3)} for ±0.05 mm); measured **${fixed(f.B, 2)} ± 0.01 T**, ${signed(off, 1)}%.\nFalling magnet ${k + 1} (moment ${t[1]} A m²): measured ${fixed(t[2], 4)} m/s, computed ${fixed(t[3], 4)} m/s, ${signed(v2, 1)}%.`;
    }
  });
  v.readout(() => read);
}
const arrow1 = (s, x, color, dir, px) => s.arrow(x - dir * px, 0, x + dir * px, 0, { color, width: 1.7, head: 9 });
