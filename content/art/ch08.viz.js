// Visualizations for ART 8.1, 8.2 and 8.5 (gratings, blur, hybrid images). Models: ch08a.model.shared.js. Pictures and readings: ch08.data.shared.js.
import * as M from './ch08a.model.shared.js';
import { ginevra, cliffs, faceA, faceB, BRADY } from './ch08.data.shared.js';

const { N, SIZE, clamp } = M;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 320, minWidth: 285, ...o });
const picture = (v, title, o = {}) => v.stage({ title, axes: false, x: [0, 1], y: [0, 1], height: 320, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el || c).hidden = !on; });
const minus = (s) => String(s).replace('-', '−');
const num = (x, p = 3) => { if (Math.abs(x) >= 1000) return minus(Math.round(x).toLocaleString('en-US')); return minus(Math.abs(x) >= 100 ? x.toFixed(0) : Number(x.toPrecision(p))); };
/** A percentage that never shows 0 or 100 for something that is neither. */
const pct = (x, p = 3) => { const q = 100 * x; return q > 99.9 && q < 100 - 1e-7 ? 'over 99.9%' : q > 99.9 ? '100%' : Math.abs(q) < 1e-9 ? '0%' : Math.abs(q) < 0.01 ? 'under 0.01%' : `${num(q, q > 99 ? 4 : p)}%`; };
const legends = (v) => { let shown; return (rows) => { const key = JSON.stringify(rows); if (key !== shown) { shown = key; v.legend(rows); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const PORTRAIT = memo(() => M.prepare(M.toLight(ginevra()))), CLIFFS = memo(() => M.prepare(M.toLight(cliffs())));
const painting = (id) => (id === 'cliffs' ? CLIFFS('x') : PORTRAIT('x'));

/* Pictures: n × n pixels, drawn in the largest square of the panel (or in the square `box` = [x, y, side] of CSS pixels). */
const ratio = () => Math.min(3, globalThis.devicePixelRatio || 1);
const stores = new WeakMap();
function put(s, id, key, make, { n = N, box, smooth = true } = {}) {
  let store = stores.get(s); if (!store) stores.set(s, (store = new Map())); let e = store.get(id);
  if (!e || e.key !== key) { const data = make(); e = { key }; if (typeof document !== 'undefined') { e.canvas = document.createElement('canvas'); e.canvas.width = e.canvas.height = n; e.canvas.getContext('2d').putImageData(new ImageData(data, n, n), 0, 0); } store.set(id, e); }
  const c = s.ctx; if (!c || !e.canvas) return; const side = Math.min(s.W, s.H), [x, y, w] = box || [(s.W - side) / 2, (s.H - side) / 2, side], d = ratio();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = smooth; c.imageSmoothingQuality = 'high'; c.drawImage(e.canvas, Math.round(x * d), Math.round(y * d), Math.round(w * d), Math.round(w * d)); c.restore();
}
const grey = (n, f) => { const out = new Uint8ClampedArray(4 * n); for (let i = 0, k = 0; i < n; i++) { const q = f(i); out[k++] = q; out[k++] = q; out[k++] = q; out[k++] = 255; } return out; };
/** Light as it is. */
const plain = (img) => grey(img.length, (i) => M.enc(img[i]));
/** Differences about 0 as shades about middle grey; `reach` standard deviations fill the range. */
const stretched = (z, reach = 2.5) => { const s = M.rms(z), k = s > 1e-9 ? 127 / (reach * s) : 0; return grey(z.length, (i) => 128 + k * z[i]); };
/** The frequency plane, 0 in the middle, on a log scale; dim(i) from 0 to 1 darkens a point. */
const PLANE = Int32Array.from({ length: SIZE }, (_, i) => ((((i >> 8) + 128) & 255) << 8) | (((i & 255) + 128) & 255));
const plane = (level, dim = () => 1) => { const out = new Uint8ClampedArray(4 * SIZE); for (let i = 0, k = 0; i < SIZE; i++) { const j = PLANE[i], t = clamp(level(j, i) / 5 + 1), d = dim(j); out[k++] = 30 + 225 * t * d; out[k++] = 30 + 225 * t * d; out[k++] = 45 + 210 * t * d; out[k++] = 255; } return out; };
const logs = (P) => (P.logs ??= Float32Array.from(P.E, (e, k) => (k ? Math.log10((2 * Math.sqrt(e)) / SIZE / P.mean + 1e-9) : -9)));

/* ── 8.1 ── */
const EDGES = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 182], edge = (i) => (EDGES[i] === 182 ? 'corner' : String(EDGES[i]));
export function gratingsViz(v) {
  const mode = v.select('show', [{ value: 'ring', label: 'keep a ring' }, { value: 'sum', label: 'add grating by grating' }, { value: 'swap', label: 'swap the phases' }], 'ring');
  const who = v.select('painting', [{ value: 'portrait', label: 'portrait' }, { value: 'cliffs', label: 'cliffs' }], 'portrait');
  const part = v.select('keep', [{ value: 'ring', label: 'only the ring' }, { value: 'rest', label: 'all but the ring' }, { value: 'whole', label: 'everything' }], 'ring');
  const inner = v.slider('inner edge (cycles per picture)', 0, 13, 5, { step: 1, int: true, fmt: edge, onChange: () => { if (outer && outer.value <= inner.value) outer.set(inner.value + 1); } });
  let outer; outer = v.slider('outer edge (cycles per picture)', 1, 14, 9, { step: 1, int: true, fmt: edge, onChange: () => { if (inner.value >= outer.value) inner.set(outer.value - 1); } });
  const shuffle = v.toggle('shuffle the phases in the ring', false), strong = v.toggle('stretch the contrast', true);
  const order = v.select('order', [{ value: 'strong', label: 'strongest first' }, { value: 'coarse', label: 'coarsest first' }, { value: 'random', label: 'random' }], 'strong'), many = v.slider('number of gratings', 1, M.GRATINGS, 30, { log: true, int: true, fmt: (x) => num(x) });
  const amps = v.select('amplitudes from', [{ value: 'portrait', label: 'portrait' }, { value: 'cliffs', label: 'cliffs' }, { value: 'equal', label: 'all equal' }], 'cliffs'), phases = v.select('phases from', [{ value: 'portrait', label: 'portrait' }, { value: 'cliffs', label: 'cliffs' }, { value: 'random', label: 'random' }], 'portrait'), lost = v.slider('phases replaced by random ones (%)', 0, 100, 0, { step: 5, int: true });
  const A = picture(v, 'The ring as a picture'), F = v.stage({ title: 'The gratings: drag the ring', axes: false, equal: true, x: [-138, 138], y: [-138, 138], height: 320, minWidth: 285 }), S = panel(v, 'How strong the gratings are', { x: [0.9, 182], y: [2e-4, 1], xlog: true, ylog: true, xlabel: 'cycles per picture', ylabel: 'amplitude ÷ mean light' });
  const B = picture(v, 'The sum so far'), G = picture(v, 'The last grating added'), E = panel(v, 'Energy gathered', { x: [0.8, 40000], y: [0, 1.03], xlog: true, xlabel: 'number of gratings', ylabel: 'share of the energy' });
  const P = picture(v, 'Amplitudes from'), Q = picture(v, 'Phases from'), R = picture(v, 'The new picture', { weight: 1.25 });
  const at = (i, up) => [EDGES[i] / Math.SQRT2, (up * EDGES[i]) / Math.SQRT2], nearest = (x, y, a, b) => { const r = Math.hypot(x, y); let best = a; for (let i = a; i <= b; i++) if (Math.abs(Math.log(EDGES[i] / Math.max(0.5, r))) < Math.abs(Math.log(EDGES[best] / Math.max(0.5, r)))) best = i; return best; };
  const hi = F.handle(...at(9, 1), { color: 'gold', r: 8, constrain: (x, y) => at(nearest(x, y, 1, 14), 1) }), lo = F.handle(...at(5, -1), { color: 'orange', r: 8, constrain: (x, y) => at(nearest(x, y, 0, 13), -1) });
  hi.onDrag = () => { if (!hi.dragging) return; const i = nearest(hi.x, hi.y, 1, 14); outer.set(i); if (inner.value >= i) inner.set(i - 1); }; lo.onDrag = () => { if (!lo.dragging) return; const i = nearest(lo.x, lo.y, 0, 13); inner.set(i); if (outer.value <= i) outer.set(i + 1); };
  const legend = legends(v), turns = memo(() => M.TURNS(3)), fall = { portrait: memo(() => M.fallOff(painting('portrait'))), cliffs: memo(() => M.fallOff(painting('cliffs'))) };
  const split = memo((X, a, b, t) => { const q = M.splitRing(X, a, b, t ? turns('x') : null), z = t ? M.splitRing(X, a, b).ring : q.ring, join = (a) => { const o = new Float64Array(SIZE); for (let i = 0; i < SIZE; i++) o[i] = a[i] + q.rest[i] + X.mean; return o; }, whole = join(q.ring), back = z === q.ring ? whole : join(z); return { ...q, whole, gap: M.maxGap(back, X.img), corr: { ring: M.correlation(q.ring, X.img), rest: M.correlation(q.rest, X.img), whole: M.correlation(whole, X.img) }, energy: (M.rms(q.ring) / M.rms(X.img)) ** 2 }; });
  const orders = memo((X) => ({ strong: M.ordering(X, 'strong'), coarse: M.ordering(X, 'coarse'), random: M.ordering(X, 'random') })), summed = memo((X, O, n) => { const z = M.partial(X, O, n); return { z, corr: M.correlation(z, X.img), last: M.grating(X, O.list[n - 1]) }; });
  const mixed = memo((a, b, l) => { const z = M.chimera(a === 'equal' ? null : painting(a), b === 'random' ? null : painting(b), l / 100); return { z, p: M.correlation(z, painting('portrait').img), c: M.correlation(z, painting('cliffs').img) }; });
  const names = { portrait: 'the portrait', cliffs: 'the cliffs' }; let read = '';
  v.render(() => {
    const m = mode.value, X = painting(who.value), w = who.value; vis([who], m !== 'swap'); vis([part, inner, outer], m === 'ring'); vis([shuffle], m === 'ring' && part.value !== 'rest'); vis([strong], m === 'ring' && part.value !== 'whole'); vis([order, many], m === 'sum'); vis([amps, phases], m === 'swap'); vis([lost], m === 'swap' && phases.value !== 'random');
    [A, F, S].forEach((s) => show(s, m === 'ring')); [B, G, E].forEach((s) => show(s, m === 'sum')); [P, Q, R].forEach((s) => show(s, m === 'swap'));
    if (m === 'ring') {
      const i = inner.value, j = Math.max(i + 1, outer.value), a = EDGES[i], b = EDGES[j], k = part.value, mixedUp = shuffle.value && k !== 'rest', q = split(`${w}|${i}|${j}|${mixedUp}`, X, a, b, mixedUp), f = fall[w]('x'), empty = k === 'rest' && i === 0 && j === 14;
      A.setTitle(empty ? 'Only the mean is left' : `${{ ring: 'Only the ring', rest: 'All but the ring', whole: 'Everything' }[k]}${mixedUp ? ', phases shuffled' : ''}${k !== 'whole' && strong.value ? ' (contrast stretched)' : ''}`);
      put(A, 'a', [w, i, j, k, mixedUp, strong.value].join('|'), () => { if (k === 'whole') return plain(q.whole); const z = empty ? new Float64Array(SIZE) : q[k]; return strong.value ? stretched(z) : plain(z.map((x) => x + X.mean)); });
      hi.visible = lo.visible = true; if (!hi.dragging) hi.set(...at(j, 1)); if (!lo.dragging) lo.set(...at(i, -1));
      const L = logs(X), half = (F.X(128) - F.X(-128)); put(F, 'plane', [w, i, j, k].join('|'), () => plane((n) => L[n], (n) => { const inside = M.RADIUS[n] >= a && M.RADIUS[n] < b; return k === 'whole' || inside === (k === 'ring') ? 1 : 0.3; }), { box: [F.X(-128), F.Y(128), half] });
      F.clip(() => { F.circle(0, 0, b, { color: 'gold', width: 2 }); F.circle(0, 0, a, { color: 'orange', width: 2 }); }, [-128, 128], [-128, 128]);
      S.vband(a, b, { color: 'gold', alpha: 0.25 }); S.path(seq(0, 1, 2, (t) => { const x = 4 * 25 ** t; return [x, f.at(x)]; }), { color: 'green', width: 3 }); S.dots(f.pts, { color: 'accent', r: 4.5 });
      legend([['gold', 'outer edge; the ring', { area: true }], ['orange', 'inner edge'], ['accent', 'mean amplitude of gratings this fine', { dot: true }], ['green', 'fitted fall between 4 and 100']]);
      const c = q.corr[k];
      read = `The ring holds ${num(q.count)} of ${num(M.GRATINGS)} gratings and **${pct(q.share)} of the energy**. Amplitudes fall about as $1/f^{${f.slope.toFixed(1)}}$.\n${empty ? 'With every grating removed, an even grey is left: the mean.' : mixedUp ? `Shuffled, the ring still has ${pct(q.energy)} of the energy. The picture shown now correlates **${num(c, 2)}** with the painting${k === 'whole' ? '' : `; before, ${num(Math.sqrt(q.share), 2)}`}.` : k === 'whole' ? `Ring, rest and mean add up to the painting: largest difference $${v.sci(q.gap, 1)}$ of white. Now shuffle the phases.` : `This part correlates **${num(c, 2)}** with the painting: the square root of its share of the energy. Ring, rest and mean add up to the painting to within $${v.sci(q.gap, 1)}$ of white.`}`;
    } else { hi.visible = lo.visible = false; }
    if (m === 'sum') {
      const O = orders(w, X), n = many.value, o = O[order.value], q = summed(`${w}|${order.value}|${n}`, X, o, n), share = o.share[n], k = o.list[n - 1], h = M.amplitude(X, k), { u, v: d } = q.last, key = `${w}|${order.value}|${n}`;
      put(B, 'sum', key, () => plain(q.z.map((x) => x + X.mean))); put(G, 'last', key, () => stretched(q.last.img, 1.5)); G.setTitle('The last grating added, contrast stretched');
      for (const [id, c] of [['random', 'muted'], ['coarse', 'orange'], ['strong', 'accent']]) E.path(seq(0, 1, 160, (t) => { const x = Math.round(M.GRATINGS ** t); return [x, O[id].share[x]]; }), { color: c, width: 3 }); E.dot(n, share, { color: 'gold', r: 7 });
      legend([['accent', 'strongest first'], ['orange', 'coarsest first'], ['muted', 'random order'], ['gold', 'the sum so far', { dot: true }]]);
      const best = O.strong.share[n], whole = n === M.GRATINGS;
      read = `${n === 1 ? 'One grating' : `${num(n)} gratings`} of ${num(M.GRATINGS)} and the mean: **${pct(share)} of the energy**, correlation ${num(q.corr, q.corr > 0.99 ? 4 : 2)} with the painting. ${whole ? 'All gratings together are the painting.' : order.value === 'strong' ? 'No other choice of this many gratings holds more.' : `The strongest ${n === 1 ? 'one' : num(n)} would hold ${pct(best)}.`}\nThe last one has ${num(Math.hypot(u, d))} cycles per picture (${Math.abs(u)} across, ${Math.abs(d)} up or down) and swings by ${pct(h, 2)} of the mean.`;
    }
    if (m === 'swap') {
      const a = amps.value, b = phases.value, l = b === 'random' ? 0 : lost.value, q = mixed(`${a}|${b}|${l}`, a, b, l), L = a === 'equal' ? null : logs(painting(a));
      P.setTitle(a === 'equal' ? 'Amplitudes: all gratings equally strong' : `Amplitudes: from ${names[a]}, position thrown away`); Q.setTitle(b === 'random' || l === 100 ? 'Phases: random' : `Phases: from ${names[b]}${l ? `, ${l}% replaced` : ''}`); R.setTitle('The new picture (contrast stretched)');
      put(P, 'amp', a, () => plane((n) => (L ? L[n] : -1.2))); put(Q, 'phase', b, () => (b === 'random' ? (() => { const r = M.random(4); return grey(SIZE, () => 255 * r()); })() : plain(painting(b).img))); put(R, 'mix', `${a}|${b}|${l}`, () => stretched(q.z));
      legend([]);
      const same = a === b && l === 0;
      read = `Correlation of the new picture with the portrait: **${num(q.p, 2)}**; with the cliffs: **${num(q.c, 2)}**. The two paintings themselves: ${num(M.correlation(painting('portrait').img, painting('cliffs').img), 2)}.\n${same ? 'Amplitudes and phases from one painting: this is that painting.' : b === 'random' || l === 100 ? a === 'equal' ? 'No phase and no amplitude is left from a painting: this is noise.' : 'No phase is left from a painting, so nothing is in its place. A few coarse gratings carry most of the energy, so by chance the correlation can still be far from 0.' : a === 'equal' ? 'Fine gratings are now as strong as coarse ones: outlines stay, and the correlation is low although you can tell what it shows.' : `Look for yourself: is it ${names[b]} or ${names[a === b ? (b === 'portrait' ? 'cliffs' : 'portrait') : a]}?`}`;
    }
  });
  v.readout(() => read);
}

/* ── 8.2 ── */
const KIND = { gauss: 'Gaussian', high: 'Gaussian', box: 'square', disc: 'disc' };
export function blurViz(v) {
  const mode = v.select('show', [{ value: 'roads', label: 'two ways to blur' }, { value: 'star', label: 'stripes that swap' }, { value: 'undo', label: 'undo the blur' }], 'roads');
  const kernel = v.select('average over', [{ value: 'gauss', label: 'a Gaussian' }, { value: 'box', label: 'a square' }, { value: 'disc', label: 'a disc' }, { value: 'high', label: 'picture − Gaussian blur' }], 'gauss'), rule = v.select('neighbours', [{ value: 'wrap', label: 'wrap round' }, { value: 'mirror', label: 'mirrored at the edge' }, { value: 'grow', label: 'blur grows to the right' }], 'wrap');
  const lens = v.select('average over ', [{ value: 'disc', label: 'a disc (defocus)' }, { value: 'box', label: 'a square' }, { value: 'gauss', label: 'a Gaussian' }], 'disc');
  const sigma = v.slider('width σ of the Gaussian (pixels)', 1, 6, 3, { step: 0.5 }), reach = v.slider('pixels on each side of the middle', 1, 12, 6, { step: 1, int: true }), radius = v.slider('radius of the gold circle (pixels)', 16, 124, 45, { step: 1, int: true });
  const wide = v.slider('blur σ (pixels)', 1, 4, 2, { step: 0.5 }), keep = v.select('store the blurred picture', [{ value: 'codes', label: 'as 8-bit codes' }, { value: 'exact', label: 'with 16 digits' }], 'codes'), cut = v.slider('undo up to (cycles per pixel)', 4, 95, 30, { step: 1, int: true, fmt: (j) => (j * M.STEP).toFixed(3) }), best = v.button('Go to the best limit', () => cut.set(M.clamp(undo().best, 4, 95)));
  const A = picture(v, 'Blurred by averaging neighbours'), F = picture(v, 'Its gratings: left before, right after'), K = panel(v, 'What each grating is multiplied by', { x: [0, 0.5], y: [-0.4, 1.25], xlabel: 'cycles per pixel', ylabel: 'gain', weight: 1.15 });
  const Z = v.stage({ title: 'The blurred star', axes: false, equal: true, x: [0, N], y: [0, N], height: 360, minWidth: 285 }), T = panel(v, 'Contrast left on circles', { x: [0, 0.42], y: [-0.3, 1.08], xlabel: 'cycles per pixel', ylabel: 'contrast after ÷ before', height: 360, weight: 1.3 });
  const U = picture(v, 'Blurred and stored'), W = picture(v, 'Blur undone up to the limit'), C = panel(v, 'Error of the result', { x: [0, 0.74], y: [0.03, 10], ylog: true, xlabel: 'limit (cycles per pixel)', ylabel: 'rms error ÷ contrast' });
  const legend = legends(v), star = memo(() => M.star()), P = () => PORTRAIT('x');
  const roads = memo((kind, p, r) => { const k = kind === 'high' ? 'gauss' : kind, X = P(); let one = M.convolve(X.img, k, p, { edge: r === 'mirror' ? 'mirror' : 'wrap', grow: r === 'grow', tail: r === 'wrap' ? 8.4 : 5 }); let two = M.multiply(X, k, p).img; if (kind === 'high') { one = one.map((x, i) => X.img[i] - x); two = two.map((x, i) => X.img[i] - x); }
    const Y = M.transform(one), dots = []; for (let u = 1; u <= 128; u++) dots.push([u / N, (Y.re[u] * X.F.re[u] + Y.im[u] * X.F.im[u]) / X.E[u]]); let gap = 0, where = 0; for (let i = 0; i < SIZE; i++) { const d = Math.abs(one[i] - two[i]); if (d > gap) { gap = d; where = i; } } const x = where & 255, y = where >> 8, L = new Float32Array(SIZE).fill(-9); for (let i = 1; i < SIZE; i++) L[i] = Math.log10((2 * Math.sqrt(Y.re[i] * Y.re[i] + Y.im[i] * Y.im[i])) / SIZE / X.mean + 1e-9); return { one, dots, gap, border: Math.min(x, y, 255 - x, 255 - y), L }; });
  const spokes = memo((k, p) => { const img = M.convolve(star('x'), k, p, { edge: 'mirror', tail: 5 }), dots = []; for (let r = 16; r <= 124; r += 3) dots.push([M.starFrequency(r), M.onCircle(img, r)]); let zero = null, old = 1; for (let f = 0.002; f <= 0.5; f += 0.002) { const g = M.roundGain(k, p, f); if (g < 0 && old >= 0) { zero = f - (0.002 * g) / (g - old); break; } old = g; } return { img, dots, zero, curve: seq(0, 0.42, 120, (f) => [f, M.roundGain(k, p, f)]) }; });
  const kept = memo((s, c) => M.store(P(), s, c)), undo = () => kept(`${wide.value}|${keep.value}`, wide.value, keep.value === 'codes'), back = memo((S, j) => M.unblur(S, j)); let read = '';
  const size = (k) => (k === 'gauss' || k === 'high' ? sigma.value : reach.value), word = (k) => (k === 'gauss' || k === 'high' ? `Gaussian with σ = ${num(sigma.value)} ${sigma.value === 1 ? 'pixel' : 'pixels'}` : `${KIND[k]} ${2 * reach.value + 1} pixels wide${k === 'disc' && reach.value === 1 ? ' (same as the square)' : ''}`);
  v.render(() => {
    const m = mode.value, k = kernel.value, l = lens.value, gaussian = m === 'roads' ? k === 'gauss' || k === 'high' : l === 'gauss'; vis([kernel, rule], m === 'roads'); vis([lens, radius], m === 'star'); vis([sigma], m !== 'undo' && gaussian); vis([reach], m !== 'undo' && !gaussian); vis([wide, keep, cut, best], m === 'undo'); [A, F, K].forEach((s) => show(s, m === 'roads')); [Z, T].forEach((s) => show(s, m === 'star')); [U, W, C].forEach((s) => show(s, m === 'undo'));
    if (m === 'roads') {
      const p = size(k), r = rule.value, q = roads(`${k}|${p}|${r}`, k, p, r), g = (f) => { const x = M.gain(k === 'high' ? 'gauss' : k, p, f); return k === 'high' ? 1 - x : x; }, key = `${k}|${p}|${r}`, L = logs(P());
      A.setTitle(k === 'high' ? 'The picture minus its blur, contrast stretched' : r === 'grow' ? 'Blur of 0 at the left, double at the right' : 'Blurred by averaging neighbours'); put(A, 'a', key, () => (k === 'high' ? stretched(q.one) : plain(q.one)));
      put(F, 'f', key, () => plane((j, i) => ((i & 255) < 128 ? L[j] : q.L[j]))); const side = Math.min(F.W, F.H); if (F.ctx) { F.ctx.fillStyle = v.color('gold'); F.ctx.fillRect(F.W / 2 - 1, (F.H - side) / 2, 2, side); }
      K.hline(0, { color: 'muted' }); K.path(seq(0, 0.5, 200, (f) => [f, g(f)]), { color: 'green', width: 9, alpha: 0.5 }); const inside = q.dots.filter((d) => d[1] > -0.4 && d[1] < 1.25), out = q.dots.length - inside.length; K.dots(inside, { color: 'accent', r: 2.2 });
      legend([['accent', 'measured: gratings across the picture, after ÷ before', { dot: true }], ['green', 'the transform of the kernel'], ['gold', 'divides before from after']]);
      const same = q.gap < 1e-12;
      read = `${k === 'high' ? `Subtracting a blur by a ${word(k)} is a convolution too, but it keeps the fine gratings and drops the coarse ones` : k === 'gauss' ? `${word(k)}: gain one half at **${num(M.HALF / p)} cycles per pixel**, ${num((256 * M.HALF) / p)} per picture` : `Average over a ${word(k)}: the gain falls below zero in places`}.\n${same ? `Averaging and multiplying give the same picture: largest difference $${v.sci(q.gap, 1)}$ of white.` : r === 'wrap' ? `The two ways differ by up to $${v.sci(q.gap, 1)}$ of white: whole pixels sample so narrow a bell a little too coarsely for the formula.` : r === 'mirror' ? `**The two ways differ** by up to ${num(q.gap, 2)} of white, ${q.border === 0 ? 'at the very edge' : `${q.border} ${q.border === 1 ? 'pixel' : 'pixels'} from the edge`}: the transform takes the opposite edge as neighbour.` : `**No single factor fits**: the two ways differ by up to ${num(q.gap, 2)} of white. One blur per place is not one gain per grating.`}${out ? ` ${out} of 128 dots lie off the chart.` : ''}`;
    } else if (m === 'star') {
      const p = size(l), q = spokes(`${l}|${p}`, l, p), r = radius.value, f = M.starFrequency(r), c = M.onCircle(q.img, r), g = M.roundGain(l, p, f); put(Z, 'z', `${l}|${p}`, () => plain(q.img), { box: [Z.X(0), Z.Y(N), Z.X(N) - Z.X(0)] }); Z.circle(128, 128, r, { color: 'gold', width: 3 });
      T.hband(-0.3, 0, { color: 'red', alpha: 0.12 }); T.hline(0, { color: 'muted' }); T.path(q.curve, { color: 'green', width: 5, alpha: 0.6 }); T.dots(q.dots, { color: 'accent', r: 3.5 }); T.dot(f, c, { color: 'gold', r: 8 });
      legend([['gold', 'the chosen circle'], ['accent', 'measured on circles of the blurred star', { dot: true }], ['green', 'gain, averaged over directions'], ['red', 'light and dark swapped', { area: true }]]);
      read = `${word(l)[0].toUpperCase()}${word(l).slice(1)}. On the gold circle the stripes have ${num(f)} cycles per pixel, and their contrast is multiplied by **${minus(c.toFixed(3))}** (gain ${minus(g.toFixed(3))}). ${c < -0.02 ? '**Light and dark have changed places.**' : c <= 0.02 ? 'The stripes have all but gone.' : 'Light stays light and dark stays dark.'}\n${l === 'gauss' ? 'The gain of a Gaussian is positive at every frequency, so no stripes swap.' : q.zero ? `Averaged over directions, the gain first reaches zero at ${num(q.zero, 2)} cycles per pixel.` : 'Averaged over directions, the gain of this small kernel stays above zero up to 0.5 cycles per pixel.'}`;
    } else {
      const S = undo(), j = cut.value, s = wide.value, codes = keep.value === 'codes', e = S.error[j], f = j * M.STEP, low = codes ? 0.03 : 1e-13; C.setView([0, 0.74], [low, 10]);
      const key = `${s}|${codes}`; put(U, 'u', key, () => plain(S.kept)); put(W, 'w', `${key}|${j}`, () => plain(back(`${key}|${j}`, S, j)));
      C.hline(S.blurred, { color: 'orange', dash: true, width: 2.5 }); C.path(S.error.map((y, i) => [i * M.STEP, y]).filter(([x, y]) => x > 0.02 && x <= 0.7126 && y < 1e6), { color: 'accent', width: 3 }); C.vline(f, { color: 'gold', width: 2 }); if (e < 10) C.dot(f, e, { color: 'gold', r: 7 }); C.dot(S.best * M.STEP, S.error[S.best], { color: 'green', r: 6 });
      legend([['accent', 'after undoing the blur up to this limit'], ['orange', 'the blurred picture itself', { dash: true }], ['gold', 'your limit'], ['green', 'best limit', { dot: true }]]);
      const big = (x) => (x < 1e6 ? num(x) : `$${v.sci(x, 2)}$`), per = (x) => (100 * x < 0.01 || 100 * x >= 1000 ? `$${v.sci(100 * x, 1)}$%` : `${num(100 * x)}%`);
      read = `Undoing the blur multiplies gratings of ${num(Math.min(f, Math.SQRT1_2))} cycles per pixel by **${big(1 / M.gaussGain(Math.min(f, Math.SQRT1_2), s))}**, and their rounding errors too.\nrms error: ${per(S.blurred)} of the picture’s contrast when blurred, **${per(e)}** now${e >= 10 ? ' (off the chart)' : ''}. ${j === S.best ? 'This is the best limit.' : `Best: ${per(S.error[S.best])} with a limit of ${num(Math.min(S.best * M.STEP, Math.SQRT1_2))}.`} ${e > S.blurred ? 'You have made it worse.' : ''}`;
    }
  });
  v.readout(() => read);
}

/* ── 8.5 ── */
const NEAR = 4, FAR = 60;
export function hybridViz(v) {
  const mode = v.select('show', [{ value: 'make', label: 'make one and step back' }, { value: 'data', label: 'the measured switch' }], 'make');
  const recipe = v.select('mix', [{ value: 'hybrid', label: 'hybrid' }, { value: 'blend', label: 'plain average' }, { value: 'twice', label: 'one face twice' }], 'hybrid'), far = v.select('coarse part from', [{ value: 'a', label: 'Leonardo’s Ginevra' }, { value: 'b', label: 'Van der Weyden’s lady' }], 'a');
  const low = v.slider('coarse part: half gain at (cycles per picture)', 4, 40, 8, { step: 1, int: true }), high = v.slider('fine part: half gain at (cycles per picture)', 4, 80, 24, { step: 1, int: true }), D = v.slider('viewing distance (picture heights)', NEAR, FAR, NEAR, { log: true, sig: 2 });
  const run = v.select('experiment', [{ value: 'one', label: '1: people at distances' }, { value: 'two', label: '2: picture resized' }], 'one'), metres = v.slider('distance (m)', 0.5, 7, 1, { step: 0.1 }), scale = v.select('picture height', [{ value: 'size', label: '10.9 cm, as stated' }, { value: 'degrees', label: '5.45 cm, from their degrees' }], 'size');
  const A = picture(v, 'How large it looks from there', { minWidth: 420 }), B = picture(v, 'What the model eye keeps, enlarged', { minWidth: 420 }), G = panel(v, 'What each part lets through', { x: [1, 128], y: [0, 1.12], xlog: true, xlabel: 'cycles per picture', ylabel: 'gain', minWidth: 420, height: 270 }), C = panel(v, 'Contrast after the model eye', { x: [3.6, 64], y: [0.1, 100], xlog: true, ylog: true, xlabel: 'viewing distance (picture heights)', ylabel: 'rms contrast (%)', minWidth: 420, height: 270 });
  const Q = panel(v, '“It looks like the fine face”', { x: [0.3, 7.2], y: [0, 100], xlabel: 'distance (m)', ylabel: 'share of trials (%)', weight: 1.4, height: 350 }), E = panel(v, 'Where the two cuts lie for the eye', { x: [1, 150], y: [0, 1.08], xlog: true, xlabel: 'cycles per degree', ylabel: 'contrast the model eye keeps', height: 350 }), H = picture(v, 'Our hybrid from there, enlarged', { height: 350 });
  const legend = legends(v), face = { a: memo(() => M.prepare(M.level(M.toLight(faceA()), 0.32, 0.5))), b: memo(() => M.prepare(M.level(M.toLight(faceB()), 0.32, 0.5))) }, other = { a: 'b', b: 'a' }, who = { a: 'Ginevra', b: 'the lady' };
  const mix = memo((x, y, l, h, blend) => { const q = M.hybrid(x, y, l, h, blend), pts = seq(0, 1, 50, (t) => { const d = NEAR * (FAR / NEAR) ** t; return [d, 100 * M.visible(q.low, q.mean, d), 100 * M.visible(q.high, q.mean, d)]; }); return { q, pts, full: M.look(q, null) }; }), eyed = memo((q, d) => M.look(q, d)); let read = '';
  v.render(() => {
    const m = mode.value, r = recipe.value; vis([recipe, far, D], m === 'make'); vis([low, high], m === 'make' && r !== 'blend'); vis([run, metres, scale], m === 'data'); [A, B, G, C].forEach((s) => show(s, m === 'make')); [Q, E, H].forEach((s) => show(s, m === 'data'));
    if (m === 'make') {
      const c = far.value, o = r === 'twice' ? c : other[c], l = low.value, h = high.value, d = D.value, key = `${r}|${c}|${r === 'blend' ? '' : `${l}|${h}`}`, { q, pts, full } = mix(key, face[c]('x'), face[o]('x'), l, h, r === 'blend'), a = M.angle(d);
      const px = ratio(), n = Math.max(8, Math.round((Math.min(A.W, A.H) * px * NEAR) / d)), side = n / px; put(A, 'small', `${key}|${n}`, () => plain(n < N ? M.reduce(full, n) : full), { n: Math.min(n, N), box: [(A.W - side) / 2, (A.H - side) / 2, side], smooth: n > N });
      put(B, 'eye', `${key}|${d}`, () => plain(eyed(`${key}|${d}`, q, d)));
      const X = seq(0, 1, 160, (t) => 128 ** t), L = r === 'blend' ? () => 0.5 : (f) => M.cutGain(f, l), U = r === 'blend' ? () => 0.5 : (f) => 1 - M.cutGain(f, h); G.path(X.map((f) => [f, M.eye(f / a)]), { color: 'green', dash: true, width: 2.5 }); G.path(X.map((f) => [f, L(f)]), { color: 'accent', width: 3.5 }); G.path(X.map((f) => [f, U(f)]), { color: 'orange', width: 3.5, dash: r === 'blend' ? [10, 10] : undefined });
      C.path(pts.map((p) => [p[0], p[1]]), { color: 'accent', width: 3.5 }); C.path(pts.map((p) => [p[0], p[2]]), { color: 'orange', width: 3.5, dash: r === 'blend' ? [10, 10] : undefined }); C.hline(100 / M.PEAK.s, { color: 'red', dash: true, width: 2 }); C.vline(d, { color: 'gold', width: 2 }); const p = M.visible(q.low, q.mean, d), s = M.visible(q.high, q.mean, d); C.dot(d, 100 * p, { color: 'gold', r: 6 }); if (s > 0.001) C.dot(d, 100 * s, { color: 'gold', r: 6 });
      const [cn, fn] = r === 'blend' ? [who[c], who[o]] : r === 'twice' ? ['coarse part', 'fine part'] : [`${who[c]}, coarse part`, `${who[o]}, fine part`]; legend([['accent', cn], ['orange', fn, r === 'blend' ? { dash: true } : {}], ['green', 'kept by the model eye from here', { dash: true }], ['red', 'faintest contrast it can see', { dash: true }], ['gold', 'your distance']]);
      const p0 = M.visible(q.low, q.mean, NEAR), s0 = M.visible(q.high, q.mean, NEAR), lp = 1 - p / p0, ls = 1 - s / s0, loss = (x) => (x < 0.0005 ? 'nothing' : pct(x, 2)), gone = s < 1 / M.PEAK.s;
      let twice = ''; if (r === 'twice') { const g = M.maxGap(full, face[c]('x').img), sum = X.map((f) => L(f) + U(f)), ex = l < h ? Math.min(...sum) : Math.max(...sum); twice = l === h ? ` **Equal cuts: the two parts add up to the face** to within $${v.sci(g, 1)}$ of white.` : ` With these cuts, some gratings come back with a gain of ${num(ex, 2)}, not 1: the sum is not the face.`; }
      read = `From ${num(d)} picture heights the picture spans ${num(a, 2)}°. Contrast after the model eye: ${r === 'blend' ? `${who[c]} ${pct(p, 3)}, ${who[o]} ${pct(s, 3)}` : `coarse part ${pct(p, 3)}, fine part **${pct(s, 2)}**`}.\n${d <= NEAR * 1.001 ? `Now step back.${twice}` : `Since ${NEAR} heights ${r === 'blend' ? `they have lost ${loss(lp)} and ${loss(ls)}: distance hardly picks one.` : `the coarse part has lost ${loss(lp)}, the fine part **${loss(ls)}**.${gone ? ' It is below the faintest contrast the model eye can see.' : ''}${twice}`}`}`;
    } else {
      const R = BRADY[run.value], x = metres.value, size = scale.value === 'size' ? BRADY.height : BRADY.height / 2, d = x / size, a = M.angle(d), [l, h] = BRADY.cuts, half = M.crossing(R.points, 50), y = M.between(R.points, x), key = 'data', { q } = mix(key, face.a('x'), face.b('x'), l, h, false);
      Q.hline(50, { color: 'muted', dash: true }); Q.vline(half, { color: 'green', width: 2.5 }); Q.vline(half + R.shift, { color: 'purple', width: 2.5, dash: true }); Q.path(R.points, { color: 'accent', width: 2, alpha: 0.6 }); R.points.forEach(([px, py]) => Q.dot(px, py, { color: 'accent', r: 5 })); Q.vline(x, { color: 'gold', width: 2 }); if (y != null) Q.dot(x, y, { color: 'gold', r: 7 });
      E.path(seq(0, 1, 160, (t) => { const f = 150 ** t; return [f, M.eye(f)]; }), { color: 'ink', width: 3 }); for (const [f, c] of [[l / a, 'teal'], [h / a, 'orange']]) { E.line(f, 0, f, M.eye(f), { color: c, width: 3 }); E.dot(f, M.eye(f), { color: c, r: 7 }); }
      put(H, 'h', `${size}|${x}`, () => plain(eyed(`d|${size}|${x}`, q, d)));
      legend([['accent', `measured, ${R.people} people standing still`, { dot: true }], ['green', '50% point, standing still'], ['purple', run.value === 'one' ? '50% point, walking away' : '50% point, picture shrinking', { dash: true }], ['teal', 'cut of the coarse face', { dot: true }], ['orange', 'cut of the fine face', { dot: true }], ['gold', 'your distance']]);
      read = `${num(x)} m: ${y == null ? 'not measured in this experiment.' : `the fine face was chosen in about **${Math.round(y)}%** of the trials.`} Half: at ${half.toFixed(2)} m, but ${(half + R.shift).toFixed(2)} m when ${run.value === 'one' ? 'walking away' : 'the picture shrinks'}.\nFrom here the cuts at ${l} and ${h} cycles per picture are ${num(l / a, 2)} and ${num(h / a, 2)} cycles per degree. The model eye keeps ${pct(M.eye(l / a), 2)} and ${pct(M.eye(h / a), 2)} of their contrast.`;
    }
  });
  v.readout(() => read);
}
