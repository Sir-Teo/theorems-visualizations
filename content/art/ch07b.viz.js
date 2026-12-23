// Views for ART 7.4–7.6: halftone, moiré, four-colour printing. Every picture is computed on a fixed pixel grid, so nothing depends on the reader's screen.
import * as M from './ch07b.model.shared.js';
import { encode, decode } from './ch05.shared.js';
import { NADAR, MONET } from './ch07b.data.shared.js';

const { clamp } = M;
/* ── helpers ── */
const vis = (controls, on) => controls.forEach((c) => { c.el.hidden = !on; });
const show = (stages, on) => stages.forEach((s) => { s.el.style.display = on ? '' : 'none'; });
const legends = (v, sets) => { let shown; return (key) => { if (key !== shown) { shown = key; v.legend(sets[key]); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const num = (x, p = 3) => (x === 0 ? '0' : Math.abs(x) >= 100 ? x.toFixed(0) : String(Number(x.toPrecision(p)))).replace('-', '−');
const pct = (x, d = 0) => (100 * x).toFixed(d).replace(/^-(0(\.0+)?)$/, '$1').replace('-', '−');
const panel = (v, title, o) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 340, minWidth: 285, ...o });
const image = (v, title, o) => v.stage({ title, axes: false, x: [0, 1], y: [0, 1], minWidth: 285, ...o });
/** Linear light 0…1 → code value, by table. */
const CODE = Uint8Array.from({ length: 4097 }, (_, i) => Math.round(255 * encode(i / 4096))), code = (x) => CODE[(clamp(x) * 4096 + 0.5) | 0];
const rgbOf = (lin) => lin.map(code);
/** Draw a w × h raster in the stage: one raster pixel is a whole number of device pixels, or the middle is cut out if the stage is too small. paint(data) fills RGBA. */
function picture(s, key, w, h, paint) {
  let c = s._pic; if (!c) { c = s._pic = { cv: document.createElement('canvas') }; }
  if (c.key !== key) { c.cv.width = w; c.cv.height = h; const x = c.cv.getContext('2d'), im = x.createImageData(w, h); paint(im.data); x.putImageData(im, 0, 0); c.key = key; }
  const d = s.canvas.width / s.W, z = Math.max(1, Math.floor(Math.min(s.canvas.width / w, s.canvas.height / h))), x0 = Math.floor((s.canvas.width - z * w) / 2), y0 = Math.floor((s.canvas.height - z * h) / 2), k = s.ctx;
  k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.imageSmoothingEnabled = false; k.drawImage(c.cv, x0, y0, z * w, z * h); k.restore();
  return { z, px: (i) => (x0 + z * i) / d, py: (j) => (y0 + z * j) / d, X: (i) => (x0 + z * i) / d / s.W, Y: (j) => 1 - (y0 + z * j) / d / s.H, i: (X) => (X * s.W * d - x0) / z, j: (Y) => ((1 - Y) * s.H * d - y0) / z };
}
const grey = (L) => (d) => { for (let i = 0; i < L.length; i++) { const c = code(L[i]); d[4 * i] = d[4 * i + 1] = d[4 * i + 2] = c; d[4 * i + 3] = 255; } };
const colour = (L) => (d) => { for (let i = 0, n = L.length / 3; i < n; i++) { d[4 * i] = code(L[3 * i]); d[4 * i + 1] = code(L[3 * i + 1]); d[4 * i + 2] = code(L[3 * i + 2]); d[4 * i + 3] = 255; } };
/** The measured print: Fogra's own file, unchanged, read when a lesson needs it. */
let once;
export function loadPrint() {
  once ||= fetch(new URL('./FOGRA39L.txt', import.meta.url)).then((r) => { if (!r.ok) throw new Error('missing'); return r.text(); }).then((t) => { const p = M.printer(M.parseFogra(t)); p.lin = p.prim.map((X) => M.toLinear(X, p.paper)); return p; }).catch((e) => { once = null; throw e; });
  return once;
}
const withPrint = (v) => { const o = { p: null, note: 'Loading the measured print data…' }; let live = true; v.onCleanup(() => { live = false; }); loadPrint().then((p) => { o.p = p; if (live) v.invalidate(); }, () => { o.note = 'The measured print data could not be loaded. Reload the page to try again.'; if (live) v.invalidate(); }); return o; };

/* ── 7.4 ── */
const W = 240, H = 288, MM = 25.4 / W; // the print: one inch wide, 240 raster pixels
/** Light wanted from the photograph (bilinear, contrast stretched) or a grey ramp, 0 = ink, 1 = paper. */
function original(kind) {
  const L = new Float32Array(W * H);
  if (kind === 'ramp') { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) L[j * W + i] = j < 168 ? i / (W - 1) : Math.floor((i * 10) / W) / 9; return L; }
  const { w, h } = NADAR, b = M.bytes(NADAR.bytes), lin = Float32Array.from(b, (x) => decode(x / 255)), lo = decode(58 / 255), hi = decode(214 / 255);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = clamp(((i + 0.5) * w) / W - 0.5, 0, w - 1.001), y = clamp(((j + 0.5) * h) / H - 0.5, 0, h - 1.001), a = x | 0, c = y | 0, p = x - a, q = y - c, n = c * w + a, z = (1 - q) * ((1 - p) * lin[n] + p * lin[n + 1]) + q * ((1 - p) * lin[n + w] + p * lin[n + w + 1]); L[j * W + i] = 0.03 + 0.94 * clamp((z - lo) / (hi - lo)) ** 0.75; }
  return L;
}
const SHAPES = [{ value: 'round', label: 'round' }, { value: 'square', label: 'square' }, { value: 'chain', label: 'chain' }, { value: 'line', label: 'lines' }];
export function halftoneViz(v) {
  const mode = v.select('show', [{ value: 'dots', label: 'a picture in dots' }, { value: 'why', label: 'why print darkens' }, { value: 'paper', label: 'measured on paper' }], 'dots');
  const source = v.select('original', [{ value: 'photo', label: 'photograph' }, { value: 'ramp', label: 'grey ramp' }], 'photo'), lpi = v.slider('lines per inch', 12, 85, 45, { int: true }), angle = v.slider('screen angle (°)', 0, 90, 45, { int: true });
  const shape = v.select('dot shape', SHAPES, 'square'), far = v.slider('viewing distance (m)', 0.2, 6, 1, { log: true, sig: 2 }), wrong = v.toggle('use the code values as dot areas (a mistake)', false);
  const tone = v.slider('dot area asked for (%)', 5, 95, 50, { int: true }), grow = v.slider('dot edge spreads by (µm)', 0, 12, 0, { step: 0.5 }), spread = v.slider('light spreads in the paper by (µm)', 0, 200, 10, { step: 5 });
  const ink = v.select('ink', [{ value: 3, label: 'black' }, { value: 1, label: 'magenta' }, { value: 2, label: 'yellow' }], 3), nn = v.slider('Yule–Nielsen exponent n', 1, 4, 1.4, { step: 0.02 });
  const D = image(v, 'The print, one inch wide, enlarged', { aspect: 1.2 }), E = image(v, 'What reaches the eye from the chosen distance', { aspect: 1.2 });
  const C = image(v, 'Light from nine cells of the screen, enlarged', { aspect: 0.95 }), P = panel(v, 'Extra darkness', { aspect: 0.95, x: [0, 100], y: [0, 45], xlabel: 'dot area asked for (%)', ylabel: 'apparent area − area asked for (%)' });
  const B = image(v, 'The same steps, computed and measured', { aspect: 0.72 }), R = panel(v, 'Reflected light', { aspect: 0.72, x: [0, 100], y: [0, 92], xlabel: 'dot area asked for (%)', ylabel: 'reflectance (%)' });
  const legend = legends(v, { dots: [], why: [['accent', 'computed from dots and paper'], ['purple', 'part due to extra ink', { dash: true }], ['orange', 'measured, black ink (FOGRA39)', { dot: true }], ['gold', 'the cell on show', { dot: true }]], paper: [['orange', 'measured (FOGRA39)', { dot: true }], ['muted', 'Murray–Davies, no gain', { dash: true }], ['accent', 'Yule–Nielsen with your n']] });
  const data = withPrint(v), want = memo(original), asked = memo((L, bad) => Float32Array.from(L, (x) => 1 - (bad ? encode(x) : x))), dots = memo((a, o) => M.halftone(a, W, H, o).map((c) => 1 - c)), eyeD = memo((L, s) => M.blur(L, W, H, s)), eyeW = memo((L, s) => M.blur(L, W, H, s));
  const eyeW2 = (() => { const f = memo((a, s) => M.blur(a.map((x) => 1 - x), W, H, s)); return (a, s) => f(`${source.value}|${s}`, a, s); })(), fits = {}, tint2 = (b, F) => (fits[b] ||= M.fitN(F));
  const TONES = Array.from({ length: 19 }, (_, i) => (i + 1) / 20), edges = {}, edge = (sh) => (edges[sh] ||= TONES.map((a) => M.edgeDistance(sh, a))), covers = memo((sh, g) => edge(sh).map((d) => { const c = M.grown(d, g); return { c, a: M.mean(c), P: M.power(c) }; }));
  const CELLMM = 1 / 6, tint = memo((f) => f()); // 60 screens per cm
  let read = '';
  v.render(() => {
    const m = mode.value, p = data.p; legend(m); vis([source, lpi, angle, far, wrong], m === 'dots'); vis([shape], m !== 'paper'); vis([tone, grow, spread], m === 'why'); vis([ink, nn], m === 'paper'); show([D, E], m === 'dots'); show([C, P], m === 'why'); show([B, R], m === 'paper');
    if (m === 'dots') {
      const kind = source.value, k1 = `${kind}|${wrong.value}|${lpi.value}|${angle.value}|${shape.value}`, L = want(kind, kind), a = asked(`${kind}|${wrong.value}`, L, wrong.value), X = dots(k1, a, { period: W / lpi.value, angle: angle.value, shape: shape.value }), s = M.eyeSigma(far.value) / MM, k2 = `${k1}|${far.value}`, Y = eyeD(k2, X, s), Z = eyeW(`${kind}|${far.value}`, L, s);
      picture(D, k1, W, H, grey(X)); picture(E, k2, W, H, grey(Y));
      let e = 0, zs = 0, worst = 0; const good = wrong.value ? eyeW2(a, s) : Z; for (let i = 0; i < Y.length; i++) { e += (Y[i] - good[i]) ** 2; zs += good[i]; } const contrast = Math.sqrt(e / Y.length) / (zs / Y.length);
      for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) { let q = 0; for (let j = 0; j < 48; j++) for (let i = 0; i < 48; i++) { const n = (y * 48 + j) * W + x * 48 + i; q += X[n] - L[n]; } worst = Math.max(worst, Math.abs(q) / 2304); }
      const cpd = M.cyclesPerDegree(lpi.value / 25.4, far.value);
      read = `${lpi.value} lines per inch (${num(lpi.value / 2.54, 2)} per cm) from ${num(far.value, 2)} m: **${num(cpd)} dots per degree** of view. After the blur of the eye the screen leaves a ripple of **${contrast < 0.001 ? 'less than 0.1' : num(100 * contrast, 2)}%** of the mean light${contrast < 0.01 ? ': the dots have fused.' : contrast < 0.05 ? ': a faint texture.' : ': the dots show.'}\nMean light: wanted ${pct(M.mean(L), 1)}%, reflected by the dots **${pct(M.mean(X), 1)}%** of white paper. ${wrong.value ? 'A code value is not an amount of light. Used as an area, it makes the print too light.' : `In 30 blocks of the picture the two differ by at most ${num(100 * worst, 2)} points.`}`;
      return;
    }
    if (!p) { (m === 'why' ? [C, P] : [B, R]).forEach((s) => s.corner(data.note, 'tl')); read = data.note; return; }
    if (m === 'why') {
      const g = grow.value / 1000 / CELLMM, l = spread.value / 1000 / CELLMM, sh = shape.value, [pap, sol] = [p.paper[1], p.prim[8][1]], ink1 = M.grown(M.edgeDistance(sh, tone.value / 100), g), a = M.mean(ink1), y = M.reflectance(ink1, l, pap, sol), ap = M.apparent(y, pap, sol), ask = tone.value / 100;
      picture(C, `${sh}|${tone.value}|${grow.value}|${spread.value}`, 192, 192, (d) => { const L = M.lightMap(ink1, l, pap, sol); for (let j = 0; j < 192; j++) for (let i = 0; i < 192; i++) { const c = code(L[((j + 32) % 64) * 64 + ((i + 32) % 64)] / pap), n = 4 * (j * 192 + i); d[n] = d[n + 1] = d[n + 2] = c; d[n + 3] = 255; } });
      const Q = covers(`${sh}|${g}`, sh, g), light = Q.map((q, i) => [100 * TONES[i], 100 * (M.apparent(M.reflectance(q.c, l, pap, sol, q.P), pap, sol) - TONES[i])]);
      P.hline(0, { color: 'grid' }); P.path([[0, 0], ...Q.map((q, i) => [100 * TONES[i], 100 * (q.a - TONES[i])]), [100, 0]], { color: 'purple', dash: true, width: 2 }); P.path([[0, 0], ...light, [100, 0]], { color: 'accent', width: 2.5 });
      P.dots(p.gain[3].map(([t, z]) => [100 * t, 100 * (z - t)]), { color: 'orange', r: 3.5 }); P.dot(tone.value, 100 * (ap - ask), { color: 'gold', r: 6 });
      const full = a > 0.9999; let n = 1; if (l && !full) { let lo = 1, hi = 2.05; for (let i = 0; i < 30; i++) { n = (lo + hi) / 2; if (M.yule(a, pap, sol, n) > y) lo = n; else hi = n; } }
      const off = Math.sqrt(p.gain[3].filter(([t]) => t >= 0.05 && t <= 0.95).reduce((s, [t, z], _, A) => s + (100 * (z - t) - M.interp([[0, 0], ...light, [100, 0]], 100 * t)) ** 2 / A.length, 0));
      read = `Asked for ${tone.value}%. The ink covers **${pct(a, 1)}%** and the cell looks like **${pct(ap, 1)}%**: ${g ? `${pct(a - ask, 1)} points from extra ink, ` : ''}${pct(ap - a, 1)} from light caught under the dots.\n${full ? 'The cell is solid ink, so $n$ no longer matters. ' : l ? `To turn the true ink area into this light, Yule–Nielsen needs $n$ = **${n.toFixed(2)}**. ` : 'With no spread of light $n$ = 1: Murray–Davies is exact. '}The computed curve lies ${num(off, 2)} points from the measured one (root mean square)${off < 1 ? ', **a good match**.' : '.'}`;
      return;
    }
    const b = ink.value, F = p.ramps[b], n = nn.value, [y0, y1] = [F[0][1], F.at(-1)[1]], st = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], at = (t, e) => { const q = [0, 0, 0, 0]; q[b] = t; return rgbOf(M.toLinear(M.neugebauer(p.prim, q, e), p.paper)); }, meas = tint(`m${b}`, () => st.map((t) => { const r = p.rows.find((z) => [0, 1, 2, 3].every((i) => z[i] === (i === b ? 100 * t : 0))); return r ? rgbOf(M.toLinear(r.slice(4), p.paper)) : null; }));
    const c = B.ctx, L = 6, wd = (B.W - 2 * L) / 11, ht = (B.H - 66) / 3, y = [22, 22 + ht, 22 + 2 * ht];
    st.forEach((t, i) => [at(t, 1), meas[i], at(t, n)].forEach((q, r) => { if (q) { c.fillStyle = `rgb(${q})`; c.fillRect(L + i * wd, y[r], wd + 0.5, ht + 0.5); } }));
    B.textPx('Murray–Davies, no gain', L, 15, { size: 12, color: 'ink' }); B.textPx(`row 2: measured · row 3: Yule–Nielsen, n = ${n.toFixed(2)}`, L, B.H - 26, { size: 12, color: 'ink' }); B.textPx('0%', L, B.H - 8, { size: 12, color: 'muted' }); B.textPx('100%', B.W - L, B.H - 8, { size: 12, color: 'muted', align: 'right' });
    const mid = F.find(([t]) => t === 0.5), best = tint2(b, F), e1 = M.rms(F, (t) => M.murray(t, y0, y1)), en = M.rms(F, (t) => M.yule(t, y0, y1, n));
    R.fn((t) => M.murray(t / 100, y0, y1), { color: 'muted', dash: true, width: 2, domain: [0, 100] }); R.fn((t) => M.yule(t / 100, y0, y1, n), { color: 'accent', width: 2.5, domain: [0, 100] }); R.dots(F.map(([t, z]) => [100 * t, z]), { color: 'orange', r: 4 });
    read = `A 50% ${['', 'magenta', 'yellow', 'black'][b]} tint reflects ${mid[1].toFixed(1)}%; without gain it would be ${M.murray(0.5, y0, y1).toFixed(1)}%. Murray–Davies reads it as an area of **${pct(M.apparent(mid[1], y0, y1), 1)}%**.\nMean miss of the ${F.length} steps: ${e1.toFixed(2)} with no gain, **${en.toFixed(2)}** with $n$ = ${n.toFixed(2)}. The best is $n$ = ${best[0].toFixed(2)} (miss ${best[1].toFixed(2)}).`;
  });
  v.readout(() => read);
}

/* ── 7.5 ── */
const N = 256, PER = 6, EDGE = 16, WIDE = N + 2 * EDGE; // raster, line period and margin in pixels
/** The central N × N pixels of a WIDE × WIDE raster. */
const middle = (I) => { const o = new Float32Array(N * N); for (let j = 0; j < N; j++) o.set(I.subarray((j + EDGE) * WIDE + EDGE, (j + EDGE) * WIDE + EDGE + N), j * N); return o; };
export function moireViz(v) {
  const mode = v.select('show', [{ value: 'two', label: 'two screens' }, { value: 'three', label: 'three printing screens' }, { value: 'strain', label: 'measuring a stretch' }], 'two');
  const turn = v.slider('angle between the screens (°)', 0, 45, 8, { step: 0.5 }), ratio = v.slider('ruling of the second ÷ first', 0.8, 1.25, 1, { step: 0.01 }), how = v.select('combine as', [{ value: 'multiply', label: 'ink on ink' }, { value: 'add', label: 'two lights added' }], 'multiply'), soft = v.select('profile', [{ value: 0, label: 'sharp lines' }, { value: 1, label: 'smooth waves' }], 0), away = v.toggle('blur the lines away', false); // the overlay is computed with a margin, so that the blur never sees an edge
  const err = v.slider('angle error of cyan (minutes of arc)', 0, 60, 12, { int: true }), rul = v.slider('ruling error of cyan (%)', -0.5, 0.5, 0, { step: 0.05 }), shift = v.slider('shift of cyan (fraction of a cell)', 0, 1, 0, { step: 0.05 }), share = v.slider('area of each ink (%)', 10, 90, 50, { int: true });
  const pull = v.slider('stretch of the sheet (%)', 0, 10, 6, { step: 0.5 }), ref = v.toggle('lay the reference grating on top', true), smooth = v.toggle('blur the lines away', false), exact = v.toggle('mark equal displacement (theory)', false);
  const O = image(v, 'The two screens together', { aspect: 1.02 }), F = v.stage({ title: 'Spectrum of the picture and the frequency vectors', x: [-2.3, 2.3], y: [-2.3, 2.3], equal: true, axes: true, aspect: 1.02, minWidth: 285, xlabel: '', ticks: false });
  const T = image(v, '20 cm of print, dots fused', { aspect: 1.02, minWidth: 400 }), Z = image(v, 'Two millimetres at the ring, enlarged', { aspect: 1.02, minWidth: 400 }), V = v.stage({ title: 'The three frequency vectors, tip to tail', x: [-0.75, 1.65], y: [-0.55, 1.3], equal: true, axes: false, height: 300, minWidth: 285, full: true });
  const S = image(v, 'A sheet with a hole, pulled sideways', { aspect: 1.02 }), Q = panel(v, 'Along the marked row, from the middle to the right', { x: [0, 32], y: [0, 6], xlabel: 'distance from the middle (line pitches)', ylabel: 'displacement (pitches)', aspect: 1.02 });
  const legend = legends(v, {
    two: [['accent', 'first screen, f₁'], ['orange', 'second screen, f₂'], ['green', 'difference f₁ − f₂'], ['gold', 'strongest impulse found there', { dot: true }]], none: [['accent', 'first screen, f₁'], ['orange', 'second screen, f₂'], ['green', 'difference f₁ − f₂']],
    three: [['teal', 'cyan, 15°'], ['ink', 'black, 45° + 90°'], ['pink', 'magenta, 75° + 180°'], ['green', 'what is missing to close, 20 times enlarged']], threeshut: [['teal', 'cyan, 15°'], ['ink', 'black, 45° + 90°'], ['pink', 'magenta, 75° + 180°']],
    strain: [['orange', 'read from the fringes', { dot: true }], ['green', 'theory (Kirsch)'], ['muted', 'sheet without a hole', { dash: true }], ['gold', 'row being read']], bare: [['green', 'theory (Kirsch)'], ['muted', 'sheet without a hole', { dash: true }], ['gold', 'row being read']] });
  const data = withPrint(v), ring = T.handle(0.3, 0.62, { color: 'gold', r: 9 }), row = S.handle(0.92, 0.83, { color: 'gold', r: 7 }), two = memo((f, g, o) => M.overlay(WIDE, WIDE, f, g, o)), cut = memo(middle), spec = memo((I) => M.spectrum(I, N)), smear = memo((I, s) => middle(M.blur(I, WIDE, WIDE, s))), sheet = memo((e, r) => M.holeFringes(WIDE, 4, 40, e, { reference: r })), sheetB = memo((I, s) => M.blur(I.map((x) => (x < 0 ? 0.25 : x)), WIDE, WIDE, s));
  const memoZ = memo((f) => f()), table = memo((a) => M.tripleTable('square', [a, a, a], 48, 5));
  let read = '';
  v.render(() => {
    const m = mode.value; vis([turn, ratio, how, soft, away], m === 'two'); vis([err, rul, shift, share], m === 'three'); vis([pull, ref, smooth, exact], m === 'strain'); show([O, F], m === 'two'); show([T, Z, V], m === 'three'); show([S, Q], m === 'strain'); ring.visible = m === 'three'; row.visible = m === 'strain';
    if (m === 'two') {
      const f = [1 / PER, 0], g = M.vec(ratio.value / PER, turn.value), k = `${turn.value}|${ratio.value}|${how.value}|${soft.value}`, big = two(k, f, g, { soft: !!soft.value, mode: how.value }), I = cut(k, big), A = spec(k, I), d = [f[0] - g[0], f[1] - g[1]], q = Math.hypot(...d), can = q > 2.2 / N, pk = can ? M.peak(A, N, d, Math.min(0.02, q / 2)) : null, got = pk && pk.amp > 0.012 ? pk : null;
      legend(got ? 'two' : 'none'); const add = how.value === 'add', J = away.value || add ? smear(k, big, 4.5) : I; picture(O, `${k}|${away.value}`, N, N, grey(away.value ? J : I));
      const h = N / 2, u = N / PER; F.raster((x, y) => { const X = x * u + h, Y = -y * u + h, i = Math.floor(X), j = Math.floor(Y); if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return null; const p = X - i, w = Y - j, z = (1 - w) * ((1 - p) * A[j * N + i] + p * A[j * N + i + 1]) + w * ((1 - p) * A[(j + 1) * N + i] + p * A[(j + 1) * N + i + 1]); return v.ramp(clamp(1.3 + Math.log10(z + 1e-9) / 2.6) * 0.8, 'ink', 'panel'); }, { res: 2, key: k });
      const U = (a) => [a[0] * PER, -a[1] * PER], a = U(f), b = U(g), c = U(d); F.arrow(0, 0, ...a, { color: 'accent', width: 3 }); F.arrow(0, 0, ...b, { color: 'orange', width: 3 }); if (q > 1e-9) { F.line(...b, ...a, { color: 'green', dash: true, width: 1.5 }); F.arrow(0, 0, ...c, { color: 'green', width: 3 }); }
      if (got) { const z = U(got.f); F.dot(z[0], z[1], { color: 'gold', r: 7, hollow: true }); }
      const law = 1 / q / PER, flat = add ? J.reduce(([a, b], x) => [Math.min(a, x), Math.max(b, x)], [1, 0]) : null, rest = add ? 100 * (flat[1] - flat[0]) : 0;
      read = q < 1e-9 ? 'The two screens are identical. The difference vector is zero and there is no band at all.' : `${add ? 'If the screens were multiplied, $|f_1-f_2|$ would give' : '$|f_1-f_2|$ predicts'} bands **${num(law)} line period${num(law) === '1' ? '' : 's'}** apart${ratio.value === 1 ? ', the same as $1/(2\\sin\\frac\\theta2)$' : ''}. ${add ? `Here, once the lines are blurred away, the light varies by ${rest < 0.1 ? 'less than 0.1' : num(rest, 1)}% from place to place${rest < 0.1 ? '' : ', a trace of the pixels'}: **no band exists**.` : got ? `Measured on the pixels: **${num(1 / Math.hypot(...got.f) / PER)}**, with a strength of ${num(200 * got.amp, 2)}% of full light.` : law < N / PER ? `So few bands fit in this picture that its spectrum cannot tell them from the mean light. ${away.value ? 'Count' : 'Blur the lines away and count'} them by eye.` : 'That is wider than this picture of 43 periods, which shows only part of a band.'}\n${add ? 'Added lights keep only the frequencies they came with, so the blur leaves an even grey.' : law < 2.2 ? 'The bands are as fine as the lines themselves, so nobody sees them as bands.' : soft.value ? 'Two smooth waves multiplied make the difference and the sum, and nothing else.' : 'Sharp lines have overtones, so many combinations $kf_1+lf_2$ appear. The difference is the strongest of the slow ones.'}`;
      return;
    }
    if (m === 'three') {
      const p = data.p, dA = err.value / 60, dR = rul.value / 100, a = share.value / 100, r = M.residual(M.closing(dA, dR)), q = Math.hypot(...r); legend(q > 1e-9 ? 'three' : 'threeshut');
      const [c, k, mg] = M.closing(dA, dR); V.arrow(0, 0, c[0], c[1], { color: 'teal', width: 3 }); V.arrow(c[0], c[1], c[0] + k[0], c[1] + k[1], { color: 'ink', width: 3 }); V.arrow(c[0] + k[0], c[1] + k[1], r[0], r[1], { color: 'pink', width: 3 }); V.dot(0, 0, { r: 4, color: 'muted' }); if (q > 1e-9) V.arrow(0, 0, -20 * r[0], -20 * r[1], { color: 'green', width: 3 });
      if (!p) { [T, Z].forEach((s) => s.corner(data.note, 'tl')); read = data.note; return; }
      const n = 240, mmPx = 200 / n, per = 6, tab = table(a, a), key = `${dA}|${dR}|${shift.value}|${a}`, phase = (x, y) => M.triplePhase(x * per, y * per, dA, dR, shift.value), base = M.blend(M.tripleShares([a, a, a], 0), p.lin), rise = M.blend(M.tripleShares([a, a, a], 1), p.lin).map((x, c1) => x - base[c1]), u0 = phase(0, 0), ux = phase(1, 0), uy = phase(0, 1), at = (x, y) => { const t = tab(u0[0] + x * (ux[0] - u0[0]) + y * (uy[0] - u0[0]), u0[1] + x * (ux[1] - u0[1]) + y * (uy[1] - u0[1])); return [base[0] + t * rise[0], base[1] + t * rise[1], base[2] + t * rise[2]]; }; // the eight areas are linear in the triple overlap t
      const G = picture(T, key, n, n, (d) => { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = at((i + 0.5 - n / 2) * mmPx, (n / 2 - j - 0.5) * mmPx), z = 4 * (j * n + i); d[z] = code(o[0]); d[z + 1] = code(o[1]); d[z + 2] = code(o[2]); d[z + 3] = 255; } });
      const x = clamp(Math.round(G.i(ring.x)), 6, n - 6), y = clamp(Math.round(G.j(ring.y)), 6, n - 6); ring.set(G.X(x), G.Y(y)); const X = (x - n / 2) * mmPx, Y = (n / 2 - y) * mmPx, ph = phase(X, Y);
      const f = per * 2 / n, tone = a, pl = (bit, deg, off, ff = f) => { const q1 = M.plate(bit, 'square', ff, deg, tone, off), h = n / 2; q1.off = [off[0] - h * (q1.a[0] + q1.a[1]), off[1] - h * (q1.a[2] + q1.a[3])]; return q1; };
      const over = memoZ(`${key}|${x}|${y}`, () => M.overprint(n, n, [pl(0, 15 + dA, ph, f * (1 + dR)), pl(1, 75, [0, 0]), pl(3, 45, [0, 0])], p.lin, 8)); picture(Z, `${key}|${x}|${y}`, n, n, colour(over.rgb));
      const ends = (m1, t) => { let lo = null, hi = null; for (let i = 0; i < m1; i++) for (let j = 0; j < m1; j++) { const w = M.tripleShares([a, a, a], t(i, j)), L = w.reduce((s, z, b) => s + z * p.prim[b][1], 0); if (!lo || L < lo.L) lo = { L, w }; if (!hi || L > hi.L) hi = { L, w }; } return [lo, hi]; };
      const [lo, hi] = ends(24, (i, j) => tab(i / 24, j / 24)), labs = [lo, hi].map(({ w }) => M.labOf([0, 1, 2].map((c1) => w.reduce((s, z, b) => s + z * p.prim[b][c1], 0)))), dE = M.de76(...labs), mm = q > 1e-9 ? 1 / q / per : Infinity, range = `from ${lo.L.toFixed(1)}% to ${hi.L.toFixed(1)}%, a colour difference of **${dE.toFixed(1)}** CIELAB units`;
      const [l1, h1] = mm < 100 ? [lo, hi] : ends(41, (i, j) => tab(...phase((i - 20) * 5, (j - 20) * 5))), part = h1.L - l1.L < 0.95 * (hi.L - lo.L); // bands wider than about half the print need not show both ends of their range on it
      read = `${q > 1e-9 ? `The three vectors miss closing by ${num(q, 2)} of their length: bands **${mm >= 100 ? `${num(mm / 10)} cm` : `${num(mm)} mm`}** apart (${num(1 / q)} cells).` : `The three vectors add to **exactly zero**. The bands are infinitely wide: the print is even, but its colour depends on the shift of a plate.`} Here cyan is ${err.value} minute${err.value === 1 ? '' : 's'} and ${num(rul.value)}% off.\n${q <= 1e-9 ? `Shifting a plate can change the light ${range}.` : part ? `These 20 cm hold only part of a band: here the light goes from ${l1.L.toFixed(1)}% to ${h1.L.toFixed(1)}%. Over a full band it goes ${range}.` : `From the darkest to the lightest place the light changes ${range}.`} At the ring all three inks meet on ${pct(tab(...ph), 1)}% of the paper; by chance it would be ${pct(a ** 3, 1)}%.`;
      return;
    }
    const e = pull.value / 100, k = `${e}|${ref.value}`, { img, U } = sheet(k, e, ref.value), Y = sheetB(k, img, 4);
    const G = picture(S, `${k}|${smooth.value}|${exact.value}|${document.documentElement.dataset.theme}`, N, N, (d) => { const L = smooth.value ? Y : img, gr = v.rgb('green'); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const n = (j + EDGE) * WIDE + i + EDGE, z = 4 * (j * N + i), hole = img[n] < 0, c = hole ? 128 : code(0.03 + 0.97 * L[n]); d[z] = d[z + 1] = d[z + 2] = c; d[z + 3] = hole ? 60 : 255; if (exact.value && !hole && i && j) { const o = Math.round(U[n]); if ((U[n] - o) * (U[n - 1] - o) <= 0 || (U[n] - o) * (U[n - WIDE] - o) <= 0) { d[z] = gr[0]; d[z + 1] = gr[1]; d[z + 2] = gr[2]; } } } });
    const j = clamp(Math.round(G.j(row.y)), 6, 78), xh = 236; row.set(G.X(xh), G.Y(j + 0.5)); S.line(G.X(N / 2), G.Y(j + 0.5), G.X(xh - 4), G.Y(j + 0.5), { color: 'gold', width: 2 });
    const line = Y.subarray((j + EDGE) * WIDE, (j + EDGE + 1) * WIDE), y0 = (N / 2 - j - 0.5) / 40, th = (x) => (M.holeShift(x / 10, y0, e) * 40) / 4, fr = ref.value && e ? M.fringes(line).filter(([x]) => x < N / 2) : [], top = Math.max(1, Math.ceil(1.12 * th(32) * 2) / 2);
    legend(fr.length ? 'strain' : 'bare'); Q.setView([0, 32], [0, top]); Q.fn((x) => e * x, { color: 'muted', dash: true, width: 2 }); Q.fn(th, { color: 'green', width: 2.5 }); Q.dots(fr.map(([x], i) => [x / 4, (i + 1) / 2]), { color: 'orange', r: 5 });
    const last = fr.at(-1), miss = fr.length ? Math.max(...fr.map(([x], i) => Math.abs(th(x / 4) - (i + 1) / 2))) : 0;
    read = !e ? 'The sheet is not stretched. Its lines match the reference everywhere, so there is no fringe.' : !ref.value ? 'With the sheet’s own lines alone the stretch is hard to see. Lay the reference grating on top.' : !fr.length ? 'On this row the displacement stays below half a pitch: not even one dark fringe. Stretch the sheet more.' : `From the middle to the right there ${fr.length === 1 ? 'is **one** turning point, a dark one. It marks half a line pitch:' : `are **${fr.length}** turning points, dark and bright in turn. Each marks half a line pitch, so the last one says:`} here the sheet has moved **${num(fr.length / 2)} pitch${fr.length <= 2 ? '' : 'es'}** (${num(last[0] / 4)} pitches from the middle).\nTheory at ${fr.length === 1 ? 'this point' : 'the same points'} agrees within ${num(Math.max(0.01, miss), 2)} pitch. At the edge of the hole, above and below, the stretch is three times ${num(pull.value)}%, and the fringes crowd there.`;
  });
  v.readout(() => read);
}

/* ── 7.6 ── */
const LIMITS = [300, 330];
export function cmykViz(v) {
  const mode = v.select('show', [{ value: 'plates', label: 'four plates' }, { value: 'overlap', label: 'how dots overlap' }, { value: 'test', label: 'model against print' }], 'plates');
  const how = v.select('separate by', [{ value: 'match', label: 'matching the colour' }, { value: 'recipe', label: 'simple recipe' }], 'match'), g = v.slider('grey carried by black (%)', 0, 100, 60, { int: true }), plates = ['cyan plate', 'magenta plate', 'yellow plate', 'black plate'].map((l) => v.toggle(l, true)), orig = v.toggle('show the painting instead of the print', false);
  const tones = ['cyan area (%)', 'magenta area (%)', 'yellow area (%)'].map((l, i) => v.slider(l, 0, 100, [50, 40, 40][i], { int: true })), ang = v.select('screen angles', [{ value: 'turned', label: '15°, 75°, 0°' }, { value: 'same', label: 'all at 45°' }], 'turned'), slip = v.slider('magenta plate slips by (cells)', 0, 1, 0, { step: 0.05 });
  const nn = v.slider('Yule–Nielsen exponent n', 1, 4, 1, { step: 0.05 }), own = v.toggle('use the dot areas each ink really shows', false);
  const D = image(v, 'The print: four screens, enlarged', { aspect: 1.2 }), E = image(v, 'From afar', { aspect: 1.2 }), I = panel(v, 'Ink on the paper', { x: [0, 400], y: [0, 0.3], xlabel: 'sum of the four tone values (%)', ylabel: 'share of the picture (%)', full: true, height: 260 });
  const O = image(v, 'Three inks, enlarged', { aspect: 1 }), B = panel(v, 'Area of each overprint', { x: [-0.6, 7.6], y: [0, 60], ylabel: 'share of the paper (%)', aspect: 1, xticks: ['none', 'C', 'M', 'CM', 'Y', 'CY', 'MY', 'CMY'].map((s, i) => [i, s]) });
  const P = image(v, '1617 printed patches: left half measured, right half computed', { aspect: 0.95 }), A = panel(v, 'Mean colour difference over all patches', { x: [0.9, 4.1], y: [0, 11], xticks: [1, 2, 3, 4], xlabel: 'exponent n', ylabel: 'CIELAB difference', aspect: 0.95 });
  const legend = legends(v, { plates: [['accent', 'share of the picture with this much ink', { area: true }], ['red', 'limits: 300% (heat-set web), 330% (sheet-fed)', { dash: true }]], overlap: [['accent', 'counted on the pixels', { area: true }], ['orange', 'Demichel’s products', { dot: true }]], test: [['muted', 'areas as in the file'], ['accent', 'areas each ink really shows'], ['gold', 'your setting', { dot: true }]] });
  const data = withPrint(v), idx = M.bytes(MONET.bytes), pal = M.bytes(MONET.palette), rgb = Array.from({ length: 256 }, (_, i) => [...pal.slice(3 * i, 3 * i + 3)]), weight = new Float64Array(256); idx.forEach((i) => { weight[i] += 1 / idx.length; });
  const GAIN = 2.2, job = { want: [], range: [], area: null }, pick = P.handle(0.5, 0.5, { color: 'gold', r: 8 }), curves = { file: [], own: [] }; let timer = 0, live = true; v.onCleanup(() => { live = false; clearTimeout(timer); });
  const step = () => { timer = 0; const p = data.p, t0 = performance.now(); if (!live || !p) return; // slow tables are built a few at a time so the page never freezes
    if (mode.value === 'test') { while (curves.own.length < 25 && performance.now() - t0 < 25) { const c = curves.file.length <= curves.own.length ? 'file' : 'own', n = 1 + curves[c].length / 8; curves[c].push([n, M.testModel(p, n, c === 'own').mean]); } }
    else while (job.range.length < 256 && performance.now() - t0 < 25) { const w = M.target(rgb[job.range.length], p, GAIN); job.want.push(w); job.range.push(M.blackRange(p, w)); }
    v.invalidate(); };
  const need = () => { if (!timer) timer = setTimeout(step, 0); };
  const separated = memo((p, kind, share) => { const C = job.area ||= M.areaCurves(p, 1); return rgb.map((c, i) => { if (kind === 'recipe') { const t = M.recipe(gained(c), share); return { tone: t, area: t.map((x, b) => M.interp(C[b], x)) }; } const a = M.separate(p, job.want[i], job.range[i], share); return { area: a, tone: a.map((x, b) => clamp(M.interp(C[b], x, true))) }; }); });
  const gained = (c) => c.map((x) => 255 * encode(Math.min(1, GAIN * decode(x / 255)))), result = memo((f) => f()), dotsOf = memo((f) => f()), testOf = memo((p, n, o) => M.testModel(p, n, o)), over = memo((f) => f());
  let read = '';
  v.render(() => {
    const m = mode.value, p = data.p; legend(m); vis([how, g, ...plates, orig], m === 'plates'); vis([...tones, ang], m === 'overlap'); vis([slip], m === 'overlap' && ang.value === 'same'); vis([nn, own], m === 'test'); show([D, E, I], m === 'plates'); show([O, B], m === 'overlap'); show([P, A], m === 'test'); pick.visible = m === 'test' && !!p;
    if (!p) { ({ plates: [D, E, I], overlap: [O, B], test: [P, A] })[m].forEach((s) => s.corner(data.note, 'tl')); read = data.note; return; }
    if (m === 'plates') {
      if (job.range.length < 256) { need(); [D, E, I].forEach((s) => s.corner(`Separating the colours: ${Math.round((100 * job.range.length) / 256)}%`, 'tl')); read = 'Finding the inks for the 256 colours of the picture…'; return; }
      const on = plates.map((t) => t.value), S = separated(`${how.value}|${g.value}`, p, how.value, g.value / 100), key = `${how.value}|${g.value}|${on}`, all = on.every(Boolean), w = MONET.w, h = MONET.h;
      const R = result(key, () => S.map(({ area, tone }, i) => { const a = area.map((x, b) => (on[b] ? x : 0)), X = M.neugebauer(p.prim, a); return { a, lin: M.toLinear(X, p.paper), ink: 100 * tone.reduce((s, x, b) => s + (on[b] ? x : 0), 0), d: M.de76(M.labOf(X), M.labOf(job.want[i])) }; }));
      const DEG = [15, 75, 0, 45], X = dotsOf(key, () => { const T = [0, 1, 2, 3].map((b) => Float32Array.from(idx, (c) => R[c].a[b])); return M.overprint(w, h, [0, 1, 2, 3].filter((b) => on[b]).map((b) => M.plate(b, 'square', 1 / 6, DEG[b], (n) => T[b][n])), p.lin, 8); });
      picture(D, key, w, h, colour(X.rgb)); picture(E, `${key}|${orig.value}`, w, h, (d) => { const c = R.map((r, i) => rgbOf(orig.value ? M.toLinear(job.want[i], p.paper) : r.lin)); for (let n = 0; n < idx.length; n++) { const q = c[idx[n]]; d[4 * n] = q[0]; d[4 * n + 1] = q[1]; d[4 * n + 2] = q[2]; d[4 * n + 3] = 255; } }); E.setTitle(orig.value ? 'The painting, as the target for print' : 'From afar: the dots fused');
      const bins = new Float64Array(40); let mean = 0, most = 0, err = 0, over3 = 0; R.forEach((r, i) => { bins[Math.min(39, Math.floor(r.ink / 10))] += 100 * weight[i]; mean += weight[i] * r.ink; if (weight[i]) most = Math.max(most, r.ink); err += weight[i] * r.d; if (r.ink > 300) over3 += weight[i]; });
      const top = Math.max(10, 1.15 * Math.max(...bins)); I.setView([0, 400], [0, top]); bins.forEach((b, i) => { if (b) I.rect(10 * i, 0, 10 * i + 10, b, { fill: 'accent', fillAlpha: 0.6, stroke: false }); }); LIMITS.forEach((x) => I.vline(x, { color: 'red', dash: true, width: 2 }));
      const names = ['cyan', 'magenta', 'yellow', 'black'].filter((_, b) => on[b]);
      read = `Total ink: mean **${mean.toFixed(0)}%**, largest **${most.toFixed(0)}%**${over3 > 0.0005 ? `; ${pct(over3, 1)}% of the picture is above 300%` : most <= 300 ? ', nowhere above 300%' : ''}. ${!on[3] ? '' : how.value === 'match' ? `Black carries ${g.value}% of what it could carry.` : `Black takes ${g.value}% of the smallest of the three inks.`}\n${all ? `Mean colour error against the target (by Neugebauer’s model): **${err.toFixed(1)}** CIELAB units. ${how.value === 'recipe' ? 'The recipe treats inks as if they were a screen’s primaries, and the colours shift.' : err < 1 ? 'The colour stays while the inks change places.' : 'The darkest parts need more black.'}` : names.length ? `On show: ${names.join(', ')}. Switch the other plates on to compare the colours.` : 'All plates are off: bare paper.'}`;
      return;
    }
    if (m === 'overlap') {
      const t = tones.map((s) => s.value / 100), same = ang.value === 'same', deg = same ? [45, 45, 45] : [15, 75, 0], n = 240, key = `${t}|${ang.value}|${same ? slip.value : 0}`, X = over(key, () => M.overprint(n, n, [0, 1, 2].map((b) => M.plate(b, 'square', 1 / 20, deg[b], t[b], b === 1 && same ? [slip.value, 0] : [0, 0])), p.lin, 13)), w = M.demichel([...t, 0]); picture(O, key, n, n, colour(X.rgb));
      const top = 5 * Math.ceil((110 * Math.max(...X.share, ...w)) / 5); B.setView([-0.6, 7.6], [0, top]); for (let i = 0; i < 8; i++) { if (X.share[i]) B.rect(i - 0.35, 0, i + 0.35, 100 * X.share[i], { fill: 'accent', fillAlpha: 0.55, stroke: false }); B.dot(i, 100 * w[i], { color: 'orange', r: 5 }); }
      const mix = (s) => M.labOf([0, 1, 2].map((c) => p.prim.reduce((z, q, b) => z + s[b] * q[c], 0))), dE = M.de76(mix(X.share), mix(w)), worst = Math.max(...Array.from({ length: 8 }, (_, i) => Math.abs(X.share[i] - w[i])));
      read = `Largest gap between a counted area and Demichel’s product: **${pct(worst, 1)} points**. The mean colour of the two differs by **${dE.toFixed(1)}** CIELAB units.\n${worst < 0.015 ? same ? 'With these settings the products happen to fit, though the dots do not overlap at random.' : 'These turned screens overlap as if at random, so the products fit, and a small slip of a plate would change nothing.' : same ? 'With equal angles the dots keep step. The overlaps are not random, and the colour changes when a plate slips.' : 'The products miss slightly: the picture holds only about 140 cells.'}`;
      return;
    }
    if (curves.own.length < 25) need();
    const n = nn.value, o = own.value, R = testOf(`${n}|${o}`, p, n, o), cols = 42, rows = 39, w = cols * 6, h = rows * 6, G = picture(P, `${n}|${o}`, w, h, (d) => { R.out.forEach((q, k) => { const a = rgbOf(M.toLinear(q.M, p.paper)), b = rgbOf(M.toLinear(q.X, p.paper)), x = (k % cols) * 6, y = Math.floor(k / cols) * 6; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const c = i < 3 ? a : b, z = 4 * ((y + j) * w + x + i); d[z] = c[0]; d[z + 1] = c[1]; d[z + 2] = c[2]; d[z + 3] = 255; } }); });
    const cx = clamp(Math.floor(G.i(pick.x) / 6), 0, cols - 1), cy = clamp(Math.floor(G.j(pick.y) / 6), 0, rows - 1), k = Math.min(1616, cy * cols + cx), q = R.out[k]; pick.set(G.X((k % cols) * 6 + 3), G.Y(Math.floor(k / cols) * 6 + 3));
    if (curves.file.length > 1) A.path(curves.file, { color: 'muted', width: 2.5 }); if (curves.own.length > 1) A.path(curves.own, { color: 'accent', width: 2.5 }); A.dot(n, R.mean, { color: 'gold', r: 7 });
    const f = (X) => M.labOf(X).map((x) => num(Math.round(x))).join(', ');
    read = `Mean difference over the 1617 patches: **${R.mean.toFixed(2)}** CIELAB units, worst ${R.max.toFixed(1)}. ${!o && n === 1 ? 'Plain Neugebauer with the areas of the file is far too light.' : o ? 'The dot areas come from the single-ink ramps in the same data, so part of this agreement is a fit.' : 'One number $n$ now does the work of all dot gain.'}\nAt the ring, C M Y K = ${q.ink.slice(0, 4).join(', ')}%: measured $L^*a^*b^*$ ${f(q.M)}, computed ${f(q.X)}, difference ${q.d.toFixed(1)}.`;
  });
  v.readout(() => read);
}
