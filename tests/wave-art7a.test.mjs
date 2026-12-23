import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/art/ch07a.model.shared.js'; import { MAXWELL, ROOD, TARDIF, JATTE } from '../content/art/ch07.data.shared.js';
import * as V from '../content/art/ch07.viz.js'; import chapter from '../content/art/ch07.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), red = [1, 0, 0], green = [0, 1, 0], item = (n) => chapter.items.find((i) => i.num === n);
const says = (n, ...texts) => { const all = JSON.stringify(item(n)); for (const t of texts) assert.ok(all.includes(t), `${n} should say ${t}`); };

test('7.1: means of light, means of codes, and pictures that keep the light', () => {
  assert.deepEqual(M.code(M.mixLight(red, green, 0.5)), [188, 188, 0]); near(M.lum(M.mixLight(red, green, 0.5)), 0.4639, 1e-4); near(M.lum(M.mixCodes(red, green, 0.5)) / 0.4639, 0.43, 0.005);
  assert.deepEqual(M.code(M.mixLight([0, 0, 1], [1, 1, 0], 0.5)), [188, 188, 188]);
  for (const kind of ['dots', 'stripes']) for (const share of [0.05, 0.5, 0.75]) for (const pitch of [64, 9.7, 2.3, 0.8]) {
    const o = { kind, share, a: red, b: green, pitch }, w = 500, h = 300, Y = (codes) => M.meanLight(M.dotField({ ...o, w, h, codes }), w, h, pitch), mean = M.lum(M.mixLight(red, green, share));
    near(Y(false) / mean, 1, 0.012, `${kind} ${share} ${pitch}`); // the law, measured in the drawn pixels
    const c = Y(true); assert.ok(c <= mean * 1.012 && c >= M.lum(M.mixCodes(red, green, share)) - 0.02); if (pitch < 1) near(c, M.lum(M.mixCodes(red, green, share)), 3e-3); // dots within a pixel: the full mistake
  }
  let last = 2; for (const pitch of [2.6, 2.4, 2.2, 2, 1.7, 1.3, 1.1, 0.8]) { const d = M.dotField({ kind: 'dots', share: 0.5, a: [1, 1, 1], b: [0, 0, 0], pitch, w: 300, h: 200 }).filter((_, i) => i % 4 === 0), lo = M.DEC[Math.min(...d)], hi = M.DEC[Math.max(...d)], c = (hi - lo) / (hi + lo); assert.ok(c <= last + 0.02 && (pitch > 2 || c < 0.006), `${pitch} ${c}`); last = c; } // stepping back never brings a pattern back
});
test('7.1: Maxwell’s equation, and Rood’s luminosities as an independent check', () => {
  const { vermilion: v, ultramarine: u, emerald: g, white, black } = MAXWELL; near(v + u + g, 1, 1e-12); near(white + black, 1, 1e-12); const z = M.disc(v, u, white); for (const x of z.miss) near(x, 0, 1e-9); assert.ok(Object.values(M.PAPERS).flat().every((x) => x >= 0 && x <= 1));
  near(v * ROOD.vermilion + u * ROOD.ultramarine + g * ROOD.emerald, 29.1, 0.05); near(white * 100 + black * ROOD.black, 31.7, 0.05); near(M.lum(M.PAPERS.vermilion) * 100, ROOD.vermilion, 1); near(M.lum(M.PAPERS.ultramarine) * 100, ROOD.ultramarine, 2);
  assert.ok(z.Y < z.sum / 2 && z.Y < M.lum(M.PAPERS.emerald)); says('7.1', '29.1', '31.7', '5.2%');
});
test('7.2: angles, palettes, and complementary greys', () => {
  near(M.arcmin(1, 3438), 1, 1e-3); near(M.arcmin(1, 1000), 3.4377, 1e-3); near(4 * 3.4377, 14, 0.3); near(JATTE.mm / 1000, 0.41, 0.002); near(2.35482 * M.spotMm(1), 0.2909, 1e-3);
  const img = M.decodeImage(JATTE); assert.equal(img.data.length, 3 * 160 * 160);
  for (const n of [25, 156, 249]) { const a = M.mixError(M.paint(img, n, M.PALETTES.many, M.PREFER.many)), b = M.mixError(M.paint(img, n, M.PALETTES.three)); assert.ok(a < 6.5 && b > 15, `${n} ${a} ${b}`); }
  const chroma = (p, q, s) => { const l = M.labOf(M.mixLight(M.lin(M.PIGMENTS[p]), M.lin(M.PIGMENTS[q]), s)); return Math.hypot(l[1], l[2]); }, least = (p, q) => Math.min(...Array.from({ length: 101 }, (_, i) => chroma(p, q, i / 100)));
  assert.ok(least('red', 'teal') < 3 && least('yellow', 'blue') < 8 && least('orange', 'sky') < 20 && least('red', 'yellow') > 60);
  const mix = M.labOf(M.mixLight(M.lin(M.PIGMENTS.yellow), M.lin(M.PIGMENTS.blue), 0.33)); assert.ok(mix[1] > -3, 'yellow and blue light do not make green');
  const L = M.touches({ cols: 40, rows: 40, w: 160, h: 160, pickAt: (i, j) => (i + j) % 2, P: [[1, 1, 1], [0, 0, 0]] }), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length; near(mean(L), 0.5, 0.03); near(mean(M.blur(L, 160, 160, 2.2)), mean(L), 0.005);
  const whole = M.blur(L, 160, 160, 3.1), part = M.blurPart(L, 160, 160, 3.1, 70, 90); assert.equal(part.length, 3 * 90 * 70); for (let y = 0; y < 70; y++) for (let x = 0; x < 90; x++) near(part[3 * (y * 90 + x)], whole[3 * ((y + 90) * 160 + x + 70)], 1e-6);
  const widths = []; for (let c = 0; c < 9; c++) { const I = 1 + (c % 3), J = 1 + ((c / 3) | 0), one = M.touches({ cols: 5, rows: 5, w: 200, h: 200, pickAt: (i, j) => (i === I && j === J ? 1 : 0), P: [[0, 0, 0], [1, 1, 1]] }); let wide = 0; for (let x = 0; x < 200; x++) { let any = 0; for (let y = 0; y < 200; y++) any = Math.max(any, one[3 * (y * 200 + x)]); wide += any > 0.5; } widths.push(wide); } assert.ok(Math.max(...widths) <= 40 * M.OVERLAP + 1 && Math.max(...widths) > 40 * M.OVERLAP - 5, `${widths}`); // a touch that its neighbours do not cover is drawn as wide as stated
});
test('7.3: published values of the sensitivity formulas', () => {
  near(M.barten(4, 20, 60, { d: 2.1 }), 360.8691122, 1e-6); const p = (L, X) => M.peakOf((f) => M.barten(f, L, X)); near(p(100, 60)[1], 722, 1); near(p(1, 60)[1], 365, 1); near(p(100, 10)[0], 3.2, 0.1); near(p(100, 10)[1], 682, 1); assert.ok(p(0.1, 10)[0] < p(100, 10)[0] / 1.5);
  near(M.peakOf(M.watson)[1], 217.4, 0.1); near(M.cutoff(M.watson), 47.2, 0.1); near(M.cutoff((f) => M.logParabola(f, TARDIF.adults.chart)), 19, 0.1); near(M.cutoff((f) => M.logParabola(f, TARDIF.adults.quest)), 59.1, 0.1);
  near(M.pixelsPerDegree(50, 200 * 25.4 / 96), 33, 0.05); near(100 * M.ROUND_LIMIT, 0.59, 0.005); says('7.3', '0.59%');
});
test('7.3: the letter has the contrast of the statement', () => {
  for (const C of [0.005, 0.2, 0.5, 1]) { const e = M.letterE(60, 8, C); let lo = 9, hi = 0; for (const x of e) { lo = Math.min(lo, x); hi = Math.max(hi, x); } near((hi - lo) / (hi + lo), C, 1e-6); }
});
test('7.3: the drawn chart has the stated contrast, frequency and mean light', () => {
  const w = 3000, h = 200, o = { w, h, f0: 1 / 160, f1: 1 / 3, c0: 0.5, c1: 0.001 }, amp = (d, row, rows) => { // least-squares amplitude of the known phase pattern
    let s = 0, n = 0, m = 0; const g = Math.log(o.f1 / o.f0); for (let j = row; j < row + rows; j++) for (let i = 0; i < w; i++) { const p = Math.sin(((2 * Math.PI * o.f0 * w) / g) * (Math.exp((g * (i + 0.5)) / w) - 1)), L = M.DEC[d[4 * (j * w + i)]] / M.DEC[M.GREY]; s += p * (L - 1); n += p * p; m += L; } return [s / n, m / (w * rows)]; };
  const a = M.chart({ ...o, dither: true }), b = M.chart({ ...o, dither: false }), c = (j) => 0.001 * 500 ** ((j + 0.5) / h); near(amp(a, 199, 1)[0], c(199), 0.01); near(amp(a, 60, 20)[0], c(69.5), 0.0012); near(amp(a, 0, 40)[1], 1, 1e-4); near(amp(b, 0, 40)[0], 0, 1e-12); assert.ok(c(40) < M.ROUND_LIMIT && amp(a, 30, 20)[0] > 0.002, 'dither keeps what rounding loses');
});
test('7.9: folding, filters and light in the shrunk wall', () => {
  near(M.gain('box', 0.5), 0.6366, 1e-3); near(M.gain('sinc', 0.2), 1, 0.02); near(M.gain('sinc', 1), 0, 0.02); assert.deepEqual([0.23 * 4, 0.17 * 4].map((f) => Number(M.fold(f).toFixed(2))), [-0.08, -0.32]);
  const c = M.wallCells(720, 480), coded = c.map((u) => M.srgbEnc(u) / 255), mean = (s) => { let Y = 0; for (let i = 0; i < s.length; i += 3) Y += M.lum([s[i], s[i + 1], s[i + 2]]); return Y / (s.length / 3); };
  for (const f of ['point', 'box', 'sinc']) for (const r of [3.3, 6.2, 7.2]) { const s = M.shrink(c, 720, 480, r, 90, 60, f), L = M.linesAfter(r, f), l = L.filter((x) => x.out).sort((a, b) => b.amp - a.amp)[0]; near(M.measure(s, 90, 60, l.A), l.amp, 0.02 + 0.05 * l.amp, `${f} ${r}`); } // the false pattern lies where folding says, as strong as the Fourier series and the filter say
  for (const r of [3.3, 7.2]) { near(mean(M.shrink(c, 720, 480, r, 90, 60, 'box')) / M.WALL_LINES.mean, 1, 0.02); assert.ok(mean(M.shrink(c, 720, 480, r, 90, 60, 'box', coded)) < 0.94 * M.WALL_LINES.mean); }
  for (const r of [1, 1.1, 3.3, 7.9]) near(mean(M.shrink(c, 720, 480, r, 90, 60, 'box')) / M.cropMean(c, 720, 90 * r, 60 * r), 1, 1e-4); // the square mean keeps the light of its own piece of wall exactly
});
test('7.9: filtered subpixels halve the colour error at least; raw ones are worst for thin strokes', () => {
  for (const width of [0.3, 1, 2, 4]) for (const slope of [0.1, 0.3, 0.8]) { const e = (m) => M.subpixelErrors({ x0: 12 - 6 * slope - width / 2, slope, width }, 24, 12, m, 0.6); const w = e('whole'), r = e('raw'), f = e('filtered'); assert.ok(f.colour < 0.6 * r.colour, `${width} ${slope}`); if (width < 0.5) assert.ok(r.colour > w.colour); }
});

/* The views run without a browser: every mode, both ends of every slider, every option. */
function mount(viz, W = 600) {
  const controls = [], reads = [], legend = [], dots = new Set(); let draw; const el = () => ({ hidden: false, style: {} });
  const stage = (o) => { const S = { el: el(), W, H: o.height, view: { x: o.x, y: o.y }, handles: [], X: (x) => { const g = o.xlog ? Math.log : (z) => z; return 42 + ((W - 54) * (g(x) - g(S.view.x[0]))) / (g(S.view.x[1]) - g(S.view.x[0])); }, Y: (y) => { const g = o.ylog ? Math.log : (z) => z; return S.H - 42 - ((S.H - 76) * (g(y) - g(S.view.y[0]))) / (g(S.view.y[1]) - g(S.view.y[0])); }, setView: (x, y) => { S.view = { x: x || S.view.x, y: y || S.view.y }; }, handle: (x, y, h) => { const fix = (a, b) => (typeof h.constrain === 'function' ? h.constrain(a, b) : [a, b]), H = { ...h, visible: true, set: (a, b) => { [H.x, H.y] = fix(a, b); } }; H.set(x, y); S.handles.push(H); return H; } };
    const px = new Proxy(S, { get: (t, k) => (k in t ? t[k] : k === 'ctx' ? undefined : (...a) => { for (const z of a) if (typeof z === 'number') assert.ok(Number.isFinite(z), `${String(k)} got ${z}`); if (k === 'dot') dots.add(a[2].color), assert.ok(a[0] >= t.view.x[0] && a[0] <= t.view.x[1] && a[1] >= t.view.y[0] && a[1] <= t.view.y[1], `dot off the panel ${a[0]} ${a[1]} in "${o.title}"`); return px; }) }); S.px = px; return px; };
  const add = (c) => { controls.push(c); return c; };
  const v = { stage, color: () => '#000', select: (label, options, value) => add({ type: 'select', label, options: options.map((o) => o.value ?? o), value, el: el() }), slider: (label, min, max, value) => add({ type: 'slider', label, min, max, value, el: el(), set(x) { this.value = x; } }), toggle: (label, value) => add({ type: 'toggle', label, value, el: el() }), button: () => ({ hidden: false }), legend: (l) => legend.push(l), render: (f) => { draw = f; }, readout: (f) => reads.push(f) };
  viz(v); assert.equal(reads.length, 1); return { controls, legend, dots, run: () => { dots.clear(); draw(); const t = reads[0](); assert.ok(t.length > 60 && !/NaN|undefined|Infinity|null|e-\d/.test(t), t); assert.ok(t.split('\n').length <= 3, t); return t; } };
}
for (const [name, viz] of Object.entries(V)) test(`${name}: true at the ends of every control`, () => {
  const { controls, run } = mount(viz), [mode, ...rest] = controls;
  for (const m of mode.options) { mode.value = m; run(); const seen = rest.filter((c) => !c.el.hidden); for (const c of seen) { const old = c.value; for (const x of c.type === 'slider' ? [c.min, c.max] : c.type === 'toggle' ? [true, false] : c.options) { c.value = x; run(); } c.value = old; }
    for (const end of ['min', 'max']) { const old = seen.map((c) => c.value); seen.forEach((c) => { if (c.type === 'slider') c.value = c[end]; }); const t = run(); if (process.env.SHOW) console.log(m, end, '\n', t); seen.forEach((c, i) => { c.value = old[i]; }); } }
});
test('readouts say the right thing in special states', () => {
  let a = mount(V.mixingViz); const set = (k, l, x) => { const c = k.controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); c.value = x; }; set(a, 'show', 'disc'); assert.match(a.run(), /Too red/); set(a, 'vermilion', 37); set(a, 'ultramarine', 27); set(a, 'white', 28); assert.match(a.run(), /A match/); set(a, 'white', 60); assert.match(a.run(), /grey, but darker/);
  a = mount(V.sensitivityViz); assert.match(a.run(), /show nothing yet/); set(a, 'dither', false); assert.match(a.run(), /169/); set(a, 'show', 'letter'); set(a, 'stroke', 0.5); assert.match(a.run(), /beyond it/);
  a = mount(V.samplingViz); assert.match(a.run(), /reappears 10 pixels apart/); set(a, 'shrink', 1); assert.match(a.run(), /Not shrunk[^]*No false[^]*nothing is averaged/); set(a, 'shrink', 8); assert.match(a.run(), /Detail 1 pixel apart has folded exactly \*\*onto zero/);
  set(a, 'shrink', 7.9); assert.match(a.run(), /detail 1\.01 pixels apart \*\*reappears as broad bands 80 pixels apart\*\*, more than this picture can hold, with a predicted contrast of 40%/); set(a, 'shrink', 7.8); assert.match(a.run(), /reappears 40 pixels apart/); set(a, 'shrink', 3.9); assert.match(a.run(), /detail 1\.03 pixels apart \*\*reappears 40 pixels apart/);
  for (const f of ['point', 'box', 'sinc']) for (const light of ['light', 'codes']) for (let k = 10; k <= 80; k += 1) { set(a, 'each new', f); set(a, 'average', light); set(a, 'shrink', k / 10); const t = a.run(); assert.ok(!/−[\d.]+% too/.test(t), t); assert.equal(/One point per pixel/.test(t) && f !== 'point', false, t); assert.deepEqual([...a.dots].sort(), a.legend.at(-1).filter((l) => l[2].dot).map((l) => l[0]).sort(), `${f} ${light} ${k}`); }
  a = mount(V.sensitivityViz); set(a, 'show', 'letter'); set(a, 'stroke', 1); assert.match(a.run(), /A stroke of 1 arcminute belongs to the 6\/6/); set(a, 'your distance', 160); set(a, 'stroke', 0.5); assert.match(a.run(), /cannot draw it properly either[^]*beyond it/); set(a, 'mean lum', 500); set(a, 'your distance', 60); assert.match(a.run(), /fails before the eye/);
  set(a, 'your distance', 60); set(a, 'mean lum', 10); set(a, 'stroke', 1.5); set(a, 'contrast', 3); assert.match(a.run(), /need a contrast of 2[^]*sees/);
  set(a, 'show', 'real'); set(a, 'spatial', 1); assert.match(a.run(), /At 1 cycle per degree: chart/);
  a = mount(V.pointillismViz); set(a, 'viewing', 13.75); assert.match(a.run(), /spans \*\*1 arcminute\*\*/);
  a = mount(V.mixingViz); for (const how of ['light', 'codes']) for (const p of ['rg', 'by', 'wb']) for (const d of [0.5, 0.7, 1.9, 6, 12, 25]) { set(a, 'each pixel', how); set(a, 'colours', p); set(a, 'viewing', d); const t = a.run(); if (process.env.SHOW) console.log(how, p, d, t.split('\n')[1]); if (how === 'light') assert.ok(/the same to 0.1%/.test(t) || +/\*\*, ([\d.]+)% (less|more)/.exec(t)[1] < 1.5, t); }
});
