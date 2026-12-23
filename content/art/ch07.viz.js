// Visualizations for ART 7.1, 7.2, 7.3 and 7.9 (mixing by eye, divided touches, contrast sensitivity, sampling). Models: ch07a.model.shared.js.
import * as M from './ch07a.model.shared.js';
import { TARDIF, JATTE } from './ch07.data.shared.js';

const { clamp } = M;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const picture = (v, title, o = {}) => v.stage({ title, axes: false, x: [0, 1], y: [0, 1], height: 330, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { c.el.hidden = !on; });
const num = (x, p = 3) => (Math.abs(x) >= 100 ? x.toFixed(0) : String(Number(x.toPrecision(p)))).replace('-', '−');
const count = (x, one, p = 3) => { const n = num(x, p); return `${n} ${n === '1' ? one : one.replace(/^(cycle|arcminute|pixel|sample|\S+ pixel)/, '$1s')}`; }; // 1 arcminute, 2 arcminutes, 1 cycle per degree
const legends = (v, sets) => { let shown; return (key) => { if (key !== shown) { shown = key; v.legend(sets[key]); } }; }; // one legend per mode
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };

/* Pictures are drawn pixel by pixel. One image pixel covers a whole number of screen pixels (about one CSS pixel), without smoothing. */
const ratio = () => Math.min(3, globalThis.devicePixelRatio || 1);
const grain = (s) => { const d = ratio(), k = Math.max(1, Math.round(d)); return { d, k, w: Math.floor((s.W * d) / k), h: Math.floor((s.H * d) / k) }; };
const stores = new WeakMap();
/** Draw make() → {data, w, h} (RGBA) at image pixel (x, y); remade only when `key` changes. k = screen pixels per image pixel. */
function blit(s, id, key, make, { x = 0, y = 0, k = grain(s).k } = {}) {
  let store = stores.get(s); if (!store) stores.set(s, (store = new Map())); let e = store.get(id);
  if (!e || e.key !== key) {
    const m = make(); e = { ...m, key, data: null };
    if (typeof document !== 'undefined') { e.canvas = document.createElement('canvas'); e.canvas.width = m.w; e.canvas.height = m.h; e.canvas.getContext('2d').putImageData(new ImageData(m.data, m.w, m.h), 0, 0); }
    store.set(id, e);
  }
  const c = s.ctx; if (c && e.canvas) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(e.canvas, Math.round(x * k), Math.round(y * k), e.w * k, e.h * k); c.restore(); }
  return e;
}
const flat = (light, w, h) => { const q = M.code(light), data = new Uint8ClampedArray(4 * w * h); for (let i = 0; i < data.length; i += 4) { data[i] = q[0]; data[i + 1] = q[1]; data[i + 2] = q[2]; data[i + 3] = 255; } return { data, w, h }; };

/* ── 7.1 ── */
export function mixingViz(v) {
  const mode = v.select('show', [{ value: 'dots', label: 'dots at a distance' }, { value: 'disc', label: 'Maxwell’s disc' }], 'dots');
  const PAIRS = { rg: ['red', [1, 0, 0], 'green', [0, 1, 0]], by: ['blue', [0, 0, 1], 'yellow', [1, 1, 0]], wb: ['white', [1, 1, 1], 'black', [0, 0, 0]] };
  const pair = v.select('colours', [{ value: 'rg', label: 'red on green' }, { value: 'by', label: 'blue on yellow' }, { value: 'wb', label: 'white on black' }], 'rg'), kind = v.select('pattern', ['dots', 'stripes'], 'dots');
  const share = v.slider('area of the first colour (%)', 5, 75, 50, { step: 1 }), far = v.slider('viewing distance (m)', 0.5, 25, 1.5, { log: true }), how = v.select('each pixel averages', [{ value: 'light', label: 'the light' }, { value: 'codes', label: 'code values (mistake)' }], 'light');
  const red = v.slider('vermilion on the rim (%)', 0, 60, 50, { step: 1 }), blue = v.slider('ultramarine on the rim (%)', 0, 40, 15, { step: 1 }), white = v.slider('white in the centre (%)', 0, 100, 50, { step: 1 });
  const answer = v.button('Set Maxwell’s shares', () => { red.set(37); blue.set(27); white.set(28); });
  const A = picture(v, 'The wall; middle square: its average', { weight: 1.6 }), L = panel(v, 'Light sent out by the wall', { height: 330, x: [0, 100], y: [0, 1], xlabel: 'area of the first colour (%)', ylabel: 'mean luminance (screen white = 1)' });
  const D = picture(v, 'The disc at rest, and the same disc spinning fast', { weight: 1.6 }), B = panel(v, 'Luminance (white paper = 1)', { height: 330, x: [0.4, 6.6], y: [0, 1], xticks: [[1, 'red'], [2, 'blue'], [3, 'green'], [4, 'rim'], [5, 'centre'], [6, 'sum']], xlabel: 'papers, mixtures and sum' });
  const legend = legends(v, {
    dots: [['green', 'average of the light'], ['red', 'average of the code values', { dash: true }], ['gold', 'this wall, from its pixels', { dot: true }]],
    disc: [['red', 'vermilion paper', { area: true }], ['blue', 'ultramarine paper', { area: true }], ['green', 'emerald green paper', { area: true }], ['ink', 'mean on the rim', { area: true }], ['gold', 'mean in the centre', { area: true }], ['purple', 'sum: three beams on one spot', { area: true }]] });
  let read = '';
  v.render(() => {
    const m = mode.value; legend(m); vis([pair, kind, share, far, how], m === 'dots'); vis([red, blue, white], m === 'disc'); answer.hidden = m !== 'disc'; [A, L].forEach((s) => show(s, m === 'dots')); [D, B].forEach((s) => show(s, m === 'disc'));
    if (m === 'dots') {
      const [an, a, bn, b] = PAIRS[pair.value], s = share.value / 100, codes = how.value === 'codes', angle = M.arcmin(4, far.value * 1000), pitch = angle * 2.33, g = grain(A), o = { kind: kind.value, share: s, a, b, pitch, codes };
      const { Y } = blit(A, 'field', JSON.stringify([o, g.w, g.h]), () => { const data = M.dotField({ ...o, w: g.w, h: g.h }); return { data, w: g.w, h: g.h, Y: M.meanLight(data, g.w, g.h, pitch) }; }); const q = Math.round(Math.min(g.w, g.h) * 0.3), mean = M.mixLight(a, b, s); blit(A, 'mean', JSON.stringify([mean, q]), () => flat(mean, q, q), { x: (g.w - q) >> 1, y: (g.h - q) >> 1 });
      const Ya = M.lum(a), Yb = M.lum(b), Ym = M.lum(mean); L.setView([0, 100], [0, 1.04 * Math.max(Ya, Yb)]);
      L.line(0, Yb, 100, Ya, { color: 'green', width: 3 }); L.path(seq(0, 1, 60, (x) => [100 * x, M.lum(M.mixCodes(a, b, x))]), { color: 'red', dash: true, width: 2.5 }); L.dot(100 * s, Y, { color: 'gold', r: 7 });
      const short = 100 * (1 - Y / Ym);
      read = `From ${num(far.value)} m, ${kind.value} 4 mm apart are **${count(angle, 'arcminute')}** apart. Luminance: ${an} ${num(Ya)}, ${bn} ${num(Yb)}; their average by area is **${num(Ym)}**, screen colour (${M.code(mean).join(', ')}).\nMeasured over whole periods, the pixels of this wall send out **${num(Y)}**, ${Math.abs(short) < 0.1 ? 'the same to 0.1%' : `${num(Math.abs(short), 2)}% ${short > 0 ? 'less' : 'more'}${codes ? '' : ' (codes are whole numbers)'}`}. ${codes ? short < 1.5 ? 'Few pixels hold both colours yet, so the mistake hardly shows. Step back.' : 'Averaging code values has lost that light.' : 'Stepping back changes no light, only the detail.'}`;
    } else {
      const r = red.value / 100, u = blue.value / 100, w = white.value / 100, z = M.disc(r, u, w), P = M.PAPERS, g = grain(D), R = Math.floor(Math.min(g.w / 4.3, g.h / 2.1)), n = 2 * R;
      const face = (spin) => () => { // supersampled 3 × 3; the edge fades into the panel
        const data = new Uint8ClampedArray(4 * n * n), out = [P.vermilion, P.ultramarine, P.emerald]; for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++) { const t = [0, 0, 0]; let c = 0; for (let q = 0; q < 9; q++) { const x = (i + ((q % 3) + 0.5) / 3) / R - 1, y = 1 - (j + (((q / 3) | 0) + 0.5) / 3) / R, d = x * x + y * y; if (d > 0.995) continue; c++; const inner = d < 0.25, f = spin ? 0 : ((Math.atan2(x, y) / (2 * Math.PI)) + 1) % 1, p = spin ? (inner ? z.inner : z.outer) : inner ? (f < w ? P.white : P.black) : out[f < r ? 0 : f < r + u ? 1 : 2]; for (let e = 0; e < 3; e++) t[e] += p[e]; } for (let e = 0; e < 3; e++) data[k++] = c ? M.enc(t[e] / c) : 0; data[k++] = (255 * c) / 9; } return { data, w: n, h: n }; };
      const key = `${r}|${u}|${w}|${n}`, y = (g.h - n) >> 1, gap = (g.w - 2 * n) / 3; blit(D, 'rest', key, face(false), { x: gap, y }); blit(D, 'spin', key, face(true), { x: 2 * gap + n, y });
      [[1, M.lum(P.vermilion), 'red'], [2, M.lum(P.ultramarine), 'blue'], [3, M.lum(P.emerald), 'green'], [4, z.Y, 'ink'], [5, z.Yin, 'gold'], [6, z.sum, 'purple']].forEach(([x, h, c]) => B.rect(x - 0.34, 0, x + 0.34, h, { fill: c, fillAlpha: 0.75, color: c }));
      const [dr, dg, db] = z.miss, worst = Math.max(...z.miss.map(Math.abs)), mid = (dr + dg + db) / 3, tint = Math.max(dr, dg, db) - Math.min(dr, dg, db), big = [dr, dg, db].indexOf(Math.max(dr, dg, db));
      read = `Rim: ${Math.round(100 * r)}% vermilion, ${Math.round(100 * u)}% ultramarine, ${Math.round(100 * z.g)}% emerald green. Its red, green and blue light are ${z.outer.map((x) => num(x, 2)).join(', ')}; the centre has ${num(z.inner[0], 2)} of each.\n${worst < 0.03 ? '**A match**, to within 3% in each kind of light.' : tint < 0.06 ? `The rim is grey, but ${mid > 0 ? 'lighter' : 'darker'} than the centre. Change the white.` : `Too ${['red', 'green', 'blue'][big]} for a grey.`} Mean luminance of the rim: **${num(z.Y)}**, between its darkest and lightest paper. Three full beams on one spot would add up to ${num(z.sum)}.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.2 ── */
export function pointillismViz(v) {
  const mode = v.select('show', [{ value: 'paint', label: 'repaint a detail' }, { value: 'pair', label: 'mix two colours' }], 'paint');
  const pal = v.select('palette', [{ value: 'many', label: 'eight colours' }, { value: 'three', label: 'only red, yellow, blue' }], 'many');
  const pairs = { rg: ['red', 'teal'], ob: ['orange', 'sky'], yb: ['yellow', 'blue'], ry: ['red', 'yellow'] }, words = { sky: 'blue', teal: 'blue-green' };
  const pair = v.select('colours', [{ value: 'rg', label: 'red + blue-green' }, { value: 'ob', label: 'orange + blue' }, { value: 'yb', label: 'yellow + blue' }, { value: 'ry', label: 'red + yellow' }], 'rg'), share = v.slider('share of the first colour (%)', 0, 100, 50, { step: 1 });
  const dab = v.slider('width of a touch (mm)', 2.5, 25, 4, { log: true, sig: 2 }), far = v.slider('viewing distance (m)', 1, 40, 10, { log: true }), split = v.toggle('right half: the source picture', false);
  const A = picture(v, 'The touches', { height: 360 }), B = picture(v, 'After the model eye', { height: 360 }), T = panel(v, 'How wide a touch looks', { height: 360, x: [0.92, 44], y: [0.1, 100], xlog: true, ylog: true, xlabel: 'viewing distance (m)', ylabel: 'width of a touch (arcminutes)' });
  const W = picture(v, 'Apart at the sides, mingled in the middle', { height: 360, weight: 1.6 }), C = panel(v, 'Where the mixture lies', { equal: true, x: [-90, 90], y: [-90, 90], xlabel: 'a*: green to red', ylabel: 'b*: blue to yellow', height: 360 });
  const legend = legends(v, {
    paint: [['accent', 'touch of this width'], ['orange', 'touches of 1.2 to 4 mm', { area: true }], ['red', '1 arcminute', { dash: true }], ['gold', 'here and now', { dot: true }]],
    pair: [['accent', 'all mixtures of the two'], ['ink', 'the two colours', { dot: true }], ['gold', 'this mixture', { dot: true }], ['muted', 'grey, at the centre']] });
  const source = memo(() => M.decodeImage(JATTE)), painted = memo((n, p) => { const q = M.paint(source('x'), n, M.PALETTES[p], M.PREFER[p]); return { ...q, err: M.mixError(q) }; }), canvas = memo((q, n, w) => M.touches({ cols: n, rows: n, w, h: w, pickAt: (i, j) => q.pick[j * n + i], P: q.P }));
  const enlarge = memo((w) => { const { size, data } = source('x'), out = new Float32Array(3 * w * w); for (let j = 0, k = 0; j < w; j++) for (let i = 0; i < w; i++) { const x = clamp(((i + 0.5) * size) / w - 0.5, 0, size - 1.001), y = clamp(((j + 0.5) * size) / w - 0.5, 0, size - 1.001), a = x | 0, b = y | 0, p = x - a, q = y - b, z = 3 * (b * size + a); for (let c = 0; c < 3; c++) out[k++] = (1 - q) * ((1 - p) * data[z + c] + p * data[z + 3 + c]) + q * ((1 - p) * data[z + 3 * size + c] + p * data[z + 3 * size + 3 + c]); } return out; });
  const strip = memo((cols, rows, w, h, s, P) => { // left quarter: first colour; right quarter: second; middle: mingled so that every small area has the right shares
    const a = Math.round(cols / 4), b = cols - a, pick = new Uint8Array(cols * rows), e = new Float32Array((cols + 2) * (rows + 1)); let first = 0, count = 0;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = j * (cols + 2) + i + 1; if (i < a || i >= b) { pick[j * cols + i] = i < a ? 0 : 1; continue; } const t = s + e[k] + 0.12 * (M.hash(i, j) - 0.5), one = t > 0.5 ? 1 : 0, d = s + e[k] - one; pick[j * cols + i] = 1 - one; first += one; count++; e[k + 1] += (d * 7) / 16; e[k + cols + 1] += (d * 3) / 16; e[k + cols + 2] += (d * 5) / 16; e[k + cols + 3] += d / 16; }
    return { light: M.touches({ cols, rows, w, h, pickAt: (i, j) => pick[j * cols + i], P }), got: count ? first / count : s }; });
  let read = '';
  v.render(() => {
    const m = mode.value, d = dab.value, D = far.value, angle = M.arcmin(d, D * 1000), keep = M.keeps(d, D); legend(m); vis([pal, split], m === 'paint'); vis([pair, share], m === 'pair'); [A, B, T].forEach((s) => show(s, m === 'paint')); [W, C].forEach((s) => show(s, m === 'pair'));
    const eye = `From ${num(D)} m a touch ${num(d)} mm wide spans **${count(angle, 'arcminute')}**. The model eye keeps ${keep < 0.005 ? 'less than 1' : num(100 * keep, 2)}% of the contrast of stripes that wide`;
    if (m === 'paint') {
      const n = Math.round((M.OVERLAP * JATTE.mm) / d), q = painted(`${n}|${pal.value}`, n, pal.value), g = grain(A), w = Math.min(g.w, g.h), mm = JATTE.mm / w, key = `${n}|${pal.value}|${w}`, light = canvas(key, q, n, w), at = { x: (g.w - w) >> 1, y: (g.h - w) >> 1 };
      A.setTitle('The touches, close up (0.41 m of canvas)'); B.setTitle(`Seen from ${num(D)} m, enlarged to the same size`);
      blit(A, 'near', key, () => ({ data: M.toRGBA(light), w, h: w }), at);
      blit(B, 'far', `${key}|${D}|${split.value}`, () => { const s = M.spotMm(D) / mm; if (!split.value) return { data: M.toRGBA(M.blur(light, w, w, s)), w, h: w }; const half = w >> 1, r = Math.min(w, half + Math.ceil(3 * s)), left = new Float32Array(3 * r * w), out = new Float32Array(3 * w * w); // blur no more than is shown
        for (let j = 0; j < w; j++) left.set(light.subarray(3 * j * w, 3 * (j * w + r)), 3 * j * r); const a = M.blur(left, r, w, s), b = M.blurPart(enlarge(w, w), w, w, s, half, 0), e = w - half; for (let j = 0; j < w; j++) { out.set(a.subarray(3 * j * r, 3 * (j * r + half)), 3 * j * w); out.set(b.subarray(3 * j * e, 3 * (j + 1) * e), 3 * (j * w + half)); } return { data: M.toRGBA(out), w, h: w }; }, at);
      T.poly([...seq(0, 1, 20, (s) => { const x = 40 ** s; return [x, M.arcmin(1.2, x * 1000)]; }), ...seq(1, 0, 20, (s) => { const x = 40 ** s; return [x, M.arcmin(4, x * 1000)]; })], { fill: 'orange', fillAlpha: 0.35, stroke: false }); T.path(seq(0, 1, 40, (s) => { const x = 40 ** s; return [x, M.arcmin(d, x * 1000)]; }), { color: 'accent', width: 3 }); T.hline(1, { color: 'red', dash: true, width: 2.5 }); T.dot(D, angle, { color: 'gold', r: 7 });
      read = `${eye}: ${angle > 1 ? 'the touches stay visible' : keep > 0.02 ? 'the touches are blending' : 'the touches have blended'}. They span 1 arcminute at ${num(d * 3.4377)} m.\nAveraged over blocks of 6 × 6 touches, the paint misses the source by a mean colour difference ΔE of **${num(q.err, 2)}**. ${pal.value === 'three' ? 'Blue and yellow touches average to a grey, not a green, so this palette cannot make the greens of grass and trees.' : 'Eight colours, their tints and white are enough, because the light averages.'}`;
    } else {
      const [p, q] = pairs[pair.value], P = [p, q].map((c) => M.lin(M.PIGMENTS[c])), g = grain(W), rows = Math.max(4, Math.round((M.OVERLAP * g.h) / d)), cols = Math.round((rows * g.w) / g.h), s = share.value / 100, key = [cols, rows, g.w, g.h, s, pair.value].join('|'), Z = strip(key, cols, rows, g.w, g.h, s, P);
      blit(W, 'pair', `${key}|${D}`, () => { const half = g.h >> 1, out = Z.light.slice(); out.set(M.blurPart(Z.light, g.w, g.h, M.spotMm(D), 0, half), 3 * g.w * half); return { data: M.toRGBA(out), w: g.w, h: g.h }; });
      W.setTitle('Top: the touches. Bottom: after the model eye'); const lab = (x) => M.labOf(M.mixLight(P[0], P[1], x)), [a, b, c] = [1, 0, s].map(lab), chroma = (z) => Math.hypot(z[1], z[2]);
      C.hline(0, { color: 'muted' }); C.vline(0, { color: 'muted' }); C.path(seq(0, 1, 60, (x) => lab(x).slice(1)), { color: 'accent', width: 3 }); [a, b].forEach((z) => C.dot(z[1], z[2], { color: 'ink', r: 6 })); C.dot(c[1], c[2], { color: 'gold', r: 7 });
      const names = [p, q].map((x) => words[x] || x), least = Math.min(...seq(0, 1, 100, (x) => chroma(lab(x)))), pure = s === 0 || s === 1;
      read = `${pure ? `Only ${names[s ? 0 : 1]} touches: nothing is mixed.` : `Mixture of ${share.value}% ${names[0]} and ${100 - share.value}% ${names[1]}: chroma **${num(chroma(c), 2)}**, against ${num(chroma(a), 2)} and ${num(chroma(b), 2)} for the colours apart (0 is grey). Luminance ${num(M.lum(M.mixLight(P[0], P[1], s)), 2)}, between ${P.map((x) => M.lum(x)).sort((x, y) => x - y).map((x) => num(x, 2)).join(' and ')}.`} Lowest chroma of any mixture of this pair: ${num(least, 2)}.\n${eye}.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.3 ── */
export function sensitivityViz(v) {
  const mode = v.select('show', [{ value: 'chart', label: 'the chart' }, { value: 'letter', label: 'a letter and the model' }, { value: 'real', label: 'chart against measurement' }], 'chart');
  const cm = v.slider('your distance from the screen (cm)', 20, 400, 60, { log: true }), bar = v.slider('length of the bar on your screen (mm)', 20, 70, 53, { step: 1 }), dither = v.toggle('dither (random rounding)', true);
  const stroke = v.slider('stroke of the letter (arcminutes)', 0.5, 5, 2, { step: 0.1 }), dark = v.slider('contrast of the letter (%)', 0.5, 100, 20, { log: true, sig: 2 }), lumi = v.slider('mean luminance (cd/m²)', 0.1, 500, 10, { log: true, fmt: (x) => num(x) });
  const who = v.select('observers', [{ value: 'adults', label: '96 adults' }, { value: 'children', label: '74 children' }], 'adults'), probe = v.slider('spatial frequency (cycles per degree)', 0.5, 40, 3, { log: true });
  const LO = 1 / 160, HI = 1 / 3, START = 30, ppd = () => M.pixelsPerDegree(cm.value, bar.value), at = [0.12, 0.31, 0.5, 0.69, 0.88].map((s) => LO * (HI / LO) ** s);
  const A = panel(v, 'Drag the five points to the edge where the stripes vanish', { x: [0.2, 12], y: [2, 1000], xlog: true, ylog: true, xlabel: 'spatial frequency (cycles per degree)', ylabel: 'sensitivity = 1 ÷ contrast', weight: 1.7, height: 380 });
  const E = picture(v, 'The letter in screen pixels, enlarged, and at its true size', { height: 380, weight: 1.2 });
  const S = panel(v, 'Contrast sensitivity', { x: [0.1, 200], y: [0.7, 5000], xlog: true, ylog: true, xlabel: 'spatial frequency (cycles per degree)', ylabel: 'sensitivity = 1 ÷ contrast', height: 380 });
  const Q = panel(v, 'Chart ÷ measurement', { height: 380, x: [0.2, 60], y: [0.05, 5], xlog: true, ylog: true, xlabel: 'spatial frequency (cycles per degree)', ylabel: 'ratio of the two sensitivities' });
  const points = at.map((f) => A.handle(f * ppd(), START, { color: 'gold', r: 7, constrain: (_, y) => [f * ppd(), clamp(y, 2.1, 950)] }));
  const legend = legends(v, {
    chart: [['gold', 'the edge you traced'], ['accent', 'Barten’s formula, 100 cd/m², 10° field'], ['purple', 'Watson’s formula, typical values', { dash: true }], ['ink', 'bar to measure: 200 CSS pixels']],
    letter: [['accent', 'Barten’s formula at this luminance, 10° field'], ['muted', 'the same at 100 cd/m²', { dash: true }], ['gold', 'stripes as fine as the strokes', { dot: true }], ['ink', 'bar to measure: 200 CSS pixels']],
    real: [['orange', 'edge traced on the chart (first run)'], ['accent', 'thresholds measured one by one (QUEST)'], ['purple', 'chart ÷ measurement'], ['gold', 'chosen frequency'], ['muted', 'equal', { dash: true }]] });
  const ruler = () => { const x = S.X(0.1) + 6, y = S.Y(2800), c = S.ctx; if (!c) return; c.fillStyle = v.color('ink'); c.fillRect(x, y - 1.5, 200, 3); c.fillRect(x, y - 6, 2, 12); c.fillRect(x + 198, y - 6, 2, 12); };
  let read = '';
  v.render(() => {
    const m = mode.value, p = ppd(), d = ratio(); legend(m); vis([cm, bar], m !== 'real'); vis([dither], m === 'chart'); vis([stroke, dark, lumi], m === 'letter'); vis([who, probe], m === 'real'); show(A, m === 'chart'); show(S, true); show(E, m === 'letter'); show(Q, m === 'real');
    const model = (L) => (f) => M.barten(f, L, 10), curve = (f, a = 0.1, b = 200) => seq(0, 1, 160, (s) => { const u = a * (b / a) ** s; return [u, f(u)]; }).filter((q) => q[1] > 0.7);
    if (m === 'chart') {
      A.setView([LO * p, HI * p], [2, 1000]); points.forEach((h, i) => { h.visible = true; h.set(at[i] * p, h.y); });
      const X = (x) => Math.round(A.X(x) * d), Y = (y) => Math.round(A.Y(y) * d), x0 = X(LO * p), y0 = Y(1000), w = X(HI * p) - x0, h = Y(2) - y0; blit(A, 'chart', `${w}|${h}|${dither.value}`, () => ({ data: M.chart({ w, h, f0: LO / d, f1: HI / d, c0: 0.5, c1: 0.001, dither: dither.value }), w, h }), { x: x0, y: y0, k: 1 });
      S.path(curve(model(100)), { color: 'accent', width: 3 }); S.path(curve(M.watson), { color: 'purple', dash: true, width: 2.5 }); const moved = points.some((q) => Math.abs(q.y - START) > 1e-6); S.path(points.map((q) => [q.x, q.y]), { color: 'gold', width: 3 }); points.forEach((q) => S.dot(q.x, q.y, { color: 'gold', r: 5 }));
      const top = points.reduce((a, b) => (b.y > a.y ? b : a)), bad = 1 / M.ROUND_LIMIT;
      read = `At ${num(cm.value)} cm one degree covers **${num(p)} CSS pixels**, so this chart runs from ${num(LO * p, 2)} to ${num(HI * p, 2)} cycles per degree. ${moved ? `Your traced edge peaks at **${count(top.x, 'cycle per degree', 2)}** and contrast ${num(100 / top.y, 2)}%.` : 'The five points are still where they started; they show nothing yet.'}\n${dither.value ? 'Each pixel is rounded up or down at random, so that the mean light is right even for stripes fainter than one code step.' : `Plain rounding: stripes fainter than ${num(100 * M.ROUND_LIMIT, 2)}% leave every pixel at code ${M.GREY}. Above a sensitivity of ${num(bad)} the chart is blank, whoever looks.`}`;
    } else points.forEach((h) => { h.visible = false; });
    if (m === 'letter') {
      const a = stroke.value, f = 30 / a, C = dark.value / 100, g = grain(E), px = (a / 60) * p * d, n = Math.ceil(5 * px) + 4, W = Math.floor(E.W * d), H = Math.floor(E.H * d), room = Math.floor(Math.min((W - n - 24 * d) / n, H / n)), key = `${px}|${C}`, img = () => ({ data: M.toRGBA(M.letterE(n, px, C)), w: n, h: n });
      const z = Math.max(1, room); E.setTitle(room > 1 ? 'The letter in screen pixels, enlarged, and at its true size' : 'The letter at its true size'); if (room > 1) { const left = Math.max(0, Math.floor((W - n * (z + 1) - 24 * d) / 2)); blit(E, 'big', key, img, { x: left / z, y: ((H - n * z) >> 1) / z, k: z }); blit(E, 'true', key, img, { x: left + n * z + 24 * d, y: (H - n) >> 1, k: 1 }); } else blit(E, 'true', key, img, { x: (W - n) >> 1, y: (H - n) >> 1, k: 1 });
      const s = model(lumi.value); S.path(curve(model(100)), { color: 'muted', dash: true, width: 2 }); S.path(curve(s), { color: 'accent', width: 3 }); const need = 1 / s(f); S.dot(f, 1 / C, { color: 'gold', r: 7 }); const peak = M.peakOf(s), cut = M.cutoff(s), screen = (p * d) / 2; // finest stripes of the screen: half a cycle per screen pixel
      read = `A stroke of ${count(a, 'arcminute')} belongs to the 6/${num(6 * a)} line of an eye chart, and is as fine as stripes of **${count(f, 'cycle per degree')}**. On your screen it is ${count(px / d, 'CSS pixel', 2)} wide${px < 1 ? `, less than one screen pixel: the screen ${screen < cut ? 'fails before the eye' : 'cannot draw it properly either'}` : ''}.\nAt ${num(lumi.value)} cd/m² the formula peaks at ${num(peak[1])}, near ${count(peak[0], 'cycle per degree', 2)}, and falls to 1 at ${num(cut)}. ${need >= 1 ? 'Stripes this fine are beyond it at any contrast.' : `Stripes this fine need a contrast of ${num(100 * need, 2)}%; you chose ${num(dark.value, 2)}%, so the model eye **${C >= need ? 'sees' : 'misses'}** them.`}`;
    } else if (m === 'real') {
      const { n, chart, quest } = TARDIF[who.value], a = (f) => M.logParabola(f, chart), b = (f) => M.logParabola(f, quest), f = probe.value; Q.setView([0.2, 60], [0.05, 5]);
      for (const [o, c] of [[chart, 'orange'], [quest, 'accent']]) { S.line(o.fmax, o.ymax - o.sd, o.fmax, o.ymax + o.sd, { color: c, width: 6, alpha: 0.35 }); S.dot(o.fmax, o.ymax, { color: c, r: 5 }); } S.path(curve(a), { color: 'orange', width: 3 }); S.path(curve(b), { color: 'accent', width: 3 }); S.vline(f, { color: 'gold', width: 2 });
      Q.hline(1, { color: 'muted', dash: true }); Q.path(seq(0, 1, 160, (s) => { const u = 0.2 * 300 ** s; return [u, a(u) / b(u)]; }).filter((q) => q[1] > 0.04), { color: 'purple', width: 3 }); Q.vline(f, { color: 'gold', width: 2 });
      const r = a(f) / b(f), z = (x) => (x < 1 ? 'below 1, so not visible' : num(x));
      read = `Curves drawn from the mean parameters of ${n} ${who.value}. Peak on the chart ${num(chart.ymax)} ± ${num(chart.sd)} at ${num(chart.fmax)} cycles per degree; measured threshold by threshold ${num(quest.ymax)} ± ${num(quest.sd)} at ${num(quest.fmax)} (± and pale bars: spread between people).\nAt ${count(f, 'cycle per degree')}: chart **${z(a(f))}**, measurement **${z(b(f))}**. The chart ${r > 1.02 ? `gives ${num(r, 2)} times too much` : r < 0.98 ? `gives only ${num(100 * r, 2)}% of it` : 'agrees here'}. The curves reach 1 at ${num(M.cutoff(a), 2)} and ${num(M.cutoff(b), 2)} cycles per degree.`;
    }
    if (m !== 'real') ruler();
  });
  v.readout(() => read);
}

/* ── 7.9 ── */
export function samplingViz(v) {
  const mode = v.select('show', [{ value: 'wall', label: 'shrink a brick wall' }, { value: 'fold', label: 'one stripe pattern' }, { value: 'sub', label: 'inside the pixel' }], 'wall');
  const filter = v.select('each new pixel takes', [{ value: 'point', label: 'one point' }, { value: 'box', label: 'the mean of its square' }, { value: 'sinc', label: 'a windowed sinc' }], 'point'), r = v.slider('shrink by a factor', 1, 8, 7.2, { step: 0.1 }), how = v.select('average', [{ value: 'light', label: 'the light' }, { value: 'codes', label: 'code values (mistake)' }], 'light');
  const method = v.select('stroke drawn by', [{ value: 'whole', label: 'whole pixels' }, { value: 'raw', label: 'raw subpixels' }, { value: 'filtered', label: 'filtered subpixels' }], 'raw'), lean = v.slider('lean of the stroke (pixels per row)', 0, 0.8, 0.3, { step: 0.05 }), width = v.slider('width of the stroke (pixels)', 0.3, 4, 1, { step: 0.1 }), eye = v.slider('blur of the eye (pixels)', 0.4, 1.5, 0.6, { step: 0.05 });
  const A = picture(v, 'The wall in 90 × 60 new pixels', { weight: 1.5, height: 340 }), F = panel(v, 'Its stripe patterns, before and after', { equal: true, x: [-1.2, 1.2], y: [-1.2, 1.2], xlabel: 'cycles per new pixel, across', ylabel: 'and up', height: 340 });
  const O = picture(v, 'Left: the stripes. Right: their samples', { weight: 1.5, height: 340 }), G = panel(v, 'Drag the pattern', { equal: true, x: [-1.5, 1.5], y: [-1.5, 1.5], xlabel: 'cycles per sample, across', ylabel: 'and up', height: 340 });
  const P = picture(v, 'The lit stripes of 15 × 12 pixels', { weight: 1.2, height: 310 }), R = picture(v, 'The same light, blurred by the eye', { weight: 1.2, height: 310 }), Z = panel(v, 'Light along the middle row', { x: [0, 24], y: [0, 1.15], xlabel: 'position (pixels)', ylabel: 'light (white = 1)' });
  const wave = G.handle(0.2, 0.85, { color: 'gold', r: 8, constrain: { x: [-1.45, 1.45], y: [-1.45, 1.45] } });
  const legend = legends(v, {
    wall: [['green', 'patterns the new pixels can carry', { dot: true }], ['orange', 'patterns too fine for them', { dot: true }], ['red', 'where those reappear', { dot: true }], ['blue', 'reach of the new pixels', { area: true }]],
    clean: [['green', 'patterns the new pixels can carry', { dot: true }], ['orange', 'patterns too fine for them', { dot: true }], ['blue', 'reach of the new pixels', { area: true }]],
    fold: [['gold', 'the stripes you choose', { dot: true }], ['red', 'the stripes the samples show', { dot: true }], ['purple', 'grid points, and the step to the nearest'], ['blue', 'reach of the samples', { area: true }]],
    sub: [['red', 'red light'], ['green', 'green light'], ['blue', 'blue light'], ['ink', 'the ideal stroke, equally blurred', { dash: true }]] });
  // the picture is too small to measure patterns broader than 33 pixels: those keep the predicted strength
  const scene = memo(() => { const c = M.wallCells(720, 480); return { c, coded: c.map((u) => M.srgbEnc(u) / 255) }; }), small = memo((k, f, codes) => { const { c, coded } = scene('x'), s = M.shrink(c, 720, 480, k, 90, 60, f, codes ? coded : null); let Y = 0; for (let i = 0; i < s.length; i += 3) Y += M.lum([s[i], s[i + 1], s[i + 2]]) / 5400; const real = M.cropMean(c, 720, 90 * k, 60 * k), inside = [], L = M.linesAfter(k, f).map((l) => { if (!l.out) inside.push(l.F); return l; }); for (const l of L) { const reach = Math.hypot(...l.A), own = !inside.some((q) => Math.min(Math.hypot(q[0] - l.A[0], q[1] - l.A[1]), Math.hypot(q[0] + l.A[0], q[1] + l.A[1])) < 0.03); l.zero = l.out && reach < 1e-6; l.broad = reach < 0.03; l.got = !l.out || !own || l.zero ? 0 : l.broad ? l.amp : M.measure(s, 90, 60, l.A); } return { s, Y, L, real }; });
  const errors = memo((shape, sigma) => Object.fromEntries(['whole', 'raw', 'filtered'].map((k) => [k, M.subpixelErrors(shape, 24, 12, k, sigma)])));
  const size = (a) => 2 + 9 * Math.sqrt(a), square = (s) => { s.rect(-0.5, -0.5, 0.5, 0.5, { fill: 'blue', fillAlpha: 0.16, color: 'blue', width: 1.5 }); };
  let read = '';
  v.render(() => {
    const m = mode.value; if (m !== 'wall') legend(m); vis([filter], m !== 'sub'); vis([r], m === 'wall'); vis([how], m === 'wall' && filter.value !== 'point'); vis([method, lean, width, eye], m === 'sub'); [A, F].forEach((s) => show(s, m === 'wall')); [O, G].forEach((s) => show(s, m === 'fold')); [P, R, Z].forEach((s) => show(s, m === 'sub')); wave.visible = m === 'fold';
    if (m === 'wall') {
      const f = filter.value, codes = how.value === 'codes' && f !== 'point', k = r.value, q = small(`${k}|${f}|${codes}`, k, f, codes), g = grain(A), W = A.W * g.d, H = A.H * g.d, z = Math.max(1, Math.floor(Math.min(W / 90, H / 60))); blit(A, 'wall', `${k}|${f}|${codes}`, () => ({ data: M.toRGBA(q.s), w: 90, h: 60 }), { x: (W - 90 * z) / 2 / z, y: (H - 60 * z) / 2 / z, k: z });
      square(F); const L = q.L, best = L.filter((l) => l.got > 0.01).sort((a, b) => b.amp - a.amp)[0], flat = L.filter((l) => l.zero && l.amp > (best?.amp ?? 0.01)).sort((a, b) => b.amp - a.amp)[0], both = (l, p, o) => { for (const s of [1, -1]) if (Math.max(Math.abs(p[0]), Math.abs(p[1])) < 1.2) F.dot(s * p[0], s * p[1], o); };
      if (best) for (const s of [1, -1]) if (Math.abs(best.F[1]) < 1.15) F.arrow(s * best.F[0], s * best.F[1], s * best.A[0], s * best.A[1], { color: 'red', width: 1.5, head: 7, alpha: 0.6 });
      for (const l of L) if (l.out) both(l, l.F, { color: 'orange', r: size(M.WALL_LINES[L.indexOf(l)].amp) }); for (const l of L) if (l.out && l.got > 0.01) both(l, l.A, { color: 'red', r: size(l.got) }); for (const l of L) if (!l.out && l.amp > 0.01) both(l, l.F, { color: 'green', r: size(l.amp) });
      legend(best ? 'wall' : 'clean'); const apart = (x) => `${count(x, 'pixel')} apart`, crowd = best && L.some((l) => l !== best && l.out && l.amp > 0.2 * best.amp && [1, -1].some((o) => Math.hypot(l.A[0] - o * best.A[0], l.A[1] - o * best.A[1]) < 0.045)), true_ = 1 / Math.hypot(...(best?.F || [1, 0])), seen = 1 / Math.hypot(...(best?.A || [1, 0])), off = 100 * (1 - q.Y / q.real), whole = best && Math.abs(best.A[0]) * 90 < 1 && Math.abs(best.A[1]) * 60 < 1;
      read = `${k === 1 ? 'Not shrunk: one new pixel for each unit of the scene.' : `Courses of bricks now lie ${apart(8 / k)}; closer than 2 cannot be shown.`} ${flat ? `Detail ${apart(1 / Math.hypot(...flat.F))} has folded exactly **onto zero**: no pattern is left of it, only a change of the mean. ` : ''}${best ? `Strongest false pattern${flat ? ' left' : ''}: detail ${apart(true_)} **reappears ${whole ? 'as broad bands ' : ''}${apart(seen)}**${whole ? ', more than this picture can hold' : ''}, with a ${best.broad ? 'predicted' : 'measured'} contrast of ${num(100 * best.got, 2)}%${crowd ? ' (several false patterns overlap there)' : ''}.` : 'No false pattern stronger than 1%.'}\nMean luminance ${num(q.Y)}; the same piece of the real wall has ${num(q.real)}. ${k === 1 ? 'Each new pixel copies one unit of the scene, so nothing is averaged.' : codes ? `Averaging code values makes the wall ${num(off, 2)}% too dark.` : Math.abs(off) < 2 ? (f === 'point' ? 'Here the mean happens to be right within 2%.' : 'The light is kept.') : `One point per pixel does not even keep the mean: it is ${num(Math.abs(off), 2)}% too ${off > 0 ? 'dark, because the points fall mostly on brick' : 'light, because the points fall too often on joints'}.`}`;
    } else if (m === 'fold') {
      const f = [wave.x, wave.y], a = f.map(M.fold), w = Math.abs(M.gain(filter.value, f[0]) * M.gain(filter.value, f[1])), sign = Math.sign(M.gain(filter.value, f[0]) * M.gain(filter.value, f[1])) || 1, g = grain(O), u = 8, nx = Math.floor(g.w / u / 2) * 2, ny = Math.floor(g.h / u), iw = nx * u, ih = ny * u, half = iw / 2, key = `${f}|${filter.value}|${iw}|${ih}`;
      const value = (x, y) => 0.5 * (1 + 0.9 * Math.cos(2 * Math.PI * (f[0] * (x - nx / 2) + f[1] * (y - ny / 2)))), sample = (i, j) => 0.5 + sign * w * (value(i + 0.5, j + 0.5) - 0.5);
      blit(O, 'fold', key, () => { const data = new Uint8ClampedArray(4 * iw * ih); for (let y = 0, k = 0; y < ih; y++) for (let x = 0; x < iw; x++) { const q = M.enc(x < half ? value((x + 0.5) / u, (ih - y - 0.5) / u) : sample(Math.floor(x / u), ny - 1 - Math.floor(y / u))); data[k++] = q; data[k++] = q; data[k++] = q; data[k++] = 255; } return { data, w: iw, h: ih }; }, { x: (g.w - iw) >> 1, y: (g.h - ih) >> 1 });
      square(G); const base = f.map(Math.round), out = base.some((x) => x); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) G.dot(i, j, { color: 'purple', r: 2.5 }); if (out) G.arrow(0, 0, base[0], base[1], { color: 'purple', width: 2, head: 8 }); G.dot(a[0], a[1], { color: 'red', r: w > 0.005 ? size(w) : 2 });
      let gap = 0; for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) { const c = (q) => Math.cos(2 * Math.PI * (q[0] * i + q[1] * j)); gap = Math.max(gap, Math.abs(c(f) - c(a))); } const period = (q) => { const n = Math.hypot(...q); return n < 0.02 ? 'no stripes at all' : `stripes ${count(1 / n, 'sample')} apart`; };
      read = `Chosen: (${num(f[0], 2)}, ${num(f[1], 2)}) cycles per sample, ${period(f)}. ${out ? `Subtract the nearest grid point (${num(base[0])}, ${num(base[1])}): the samples show **(${num(a[0], 2)}, ${num(a[1], 2)})**, ${period(a)}.` : 'It lies inside the square, so the samples show it as it is.'}\n${out ? `At 576 sample points the two patterns differ by at most ${gap < 1e-6 ? '0.000' : gap.toFixed(3)}: no later step can tell them apart.` : 'Push the point out of the square to see it fold.'} This filter leaves **${num(100 * w, 2)}%** of the contrast${out ? w > 0.02 ? ', all of it false' : ', so almost nothing false is left' : w < 0.95 ? ' of these honest stripes' : ''}.`;
    } else {
      const shape = { slope: lean.value, width: width.value, x0: 12 - 6 * lean.value - width.value / 2 }, k = method.value, sub = M.subpixels(shape, 24, 12, k), key = JSON.stringify([shape, k]), g = grain(P), z = Math.max(1, Math.floor(Math.min((P.W * g.d) / 45, (P.H * g.d) / 36)));
      const place = (s) => ({ x: (s.W * g.d - 45 * z) / 2 / z, y: (s.H * g.d - 36 * z) / 2 / z, k: z }); blit(P, 'lit', key, () => { const data = new Uint8ClampedArray(4 * 45 * 36); for (let y = 0, o = 0; y < 36; y++) for (let x = 0; x < 45; x++, o += 4) { data[o + (x % 3)] = M.enc(sub[72 * (11 - ((y / 3) | 0)) + x + 12]); data[o + 3] = 255; } return { data, w: 45, h: 36 }; }, place(P));
      const fine = Math.max(1, Math.floor(Math.min((R.W * g.d) / 135, (R.H * g.d) / 108))); blit(R, 'seen', `${key}|${eye.value}`, () => { const data = new Uint8ClampedArray(4 * 135 * 108); for (let j = 0; j < 12; j++) { const s = M.seen(sub, 24, 11 - j, eye.value, shape); for (let y = 0; y < 9; y++) for (let x = 0; x < 135; x++) { const o = 4 * ((9 * j + y) * 135 + x); for (let c = 0; c < 3; c++) data[o + c] = M.enc(s.C[c][x + 36]); data[o + 3] = 255; } } return { data, w: 135, h: 108 }; }, { x: (R.W * g.d - 135 * fine) / 2 / fine, y: (R.H * g.d - 108 * fine) / 2 / fine, k: fine });
      const s = M.seen(sub, 24, 6, eye.value, shape), c0 = shape.x0 + shape.slope * 6.5 + shape.width / 2; Z.setView([c0 - 5, c0 + 5], [0, 1.15]); ['red', 'green', 'blue'].forEach((c, i) => Z.path(Array.from(s.C[i], (y, x) => [(x + 0.5) / 9, y]), { color: c, width: 2.5 })); Z.path(Array.from(s.ideal, (y, x) => [(x + 0.5) / 9, y]), { color: 'ink', dash: true, width: 2 });
      const e = errors(`${JSON.stringify(shape)}|${eye.value}`, shape, eye.value), pct = (x) => num(100 * x, 2), row = (n) => `${pct(e[n].light)}% and ${pct(e[n].colour)}%`;
      read = `Typical error in lightness and in colour, as shares of white, after the eye’s blur: whole pixels ${row('whole')}; raw subpixels ${row('raw')}; filtered subpixels ${row('filtered')}.\nFiltering leaves **${num((100 * e.filtered.colour) / e.raw.colour, 2)}%** of the raw colour error.`;
    }
  });
  v.readout(() => read);
}
