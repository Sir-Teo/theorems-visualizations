import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { createHash } from 'node:crypto';
import * as M from '../content/art/ch07b.model.shared.js'; import { NADAR, MONET } from '../content/art/ch07b.data.shared.js'; import { encode, decode } from '../content/art/ch05.shared.js';
import chapter from '../content/art/ch07-b.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b} ± ${e}`), FILE = new URL('../content/art/FOGRA39L.txt', import.meta.url), raw = fs.readFileSync(FILE), p = M.printer(M.parseFogra(raw.toString('latin1'))), item = (n) => chapter.items.find((i) => i.num === n);
const lin = p.prim.map((X) => M.toLinear(X, p.paper));

test('data: Fogra’s file is byte for byte the original; pictures have the stated sizes', () => {
  assert.equal(createHash('sha256').update(raw).digest('hex'), '20b2aabb4aba58d9d20971e39e2d71a2b4185243774a39d933e5562306fba382'); assert.equal(p.rows.length, 1617); assert.equal(1617 - new Set(p.rows.map((r) => r.slice(0, 4).join())).size, 29);
  assert.equal(M.bytes(NADAR.bytes).length, 160 * 192); assert.equal(M.bytes(MONET.bytes).length, 240 * 288); assert.equal(M.bytes(MONET.palette).length, 768);
  for (const [i, X] of [[0, [84.48, 87.62, 74.57]], [3, [5.67, 4.1, 15.67]], [7, [3.66, 3.8, 3.13]], [8, [2.02, 2.1, 1.73]], [15, [0.93, 0.97, 0.69]]]) assert.deepEqual(p.prim[i], X);
  near(M.labOf(p.prim[7])[0], 23, 0.05); near(M.labOf(p.prim[8])[0], 16, 0.05); near(Math.hypot(...M.labOf(p.prim[7]).slice(1)), 0, 0.2);
});
test('screens: the dots cover exactly the area asked for, whatever the shape, angle and ruling', () => {
  for (const shape of Object.keys(M.SPOTS)) for (const [a, angle, period] of [[0.1, 45, 8], [0.5, 20, 5.3], [0.83, 75, 11]]) near(M.mean(M.halftone(new Float32Array(240 * 240).fill(a), 240, 240, { period, angle, shape })), a, 0.012, shape);
  const [a, b] = M.linkUps('chain'); near(a, 0.4, 0.01); near(b, 0.6, 0.01); near(M.linkUps('square')[0], 0.5, 0.01); near(M.linkUps('round')[0], Math.PI / 4, 0.02); // ISO 12647-2: first link no lower than 40%, second no higher than 60%
  for (const a of [0, 1]) assert.equal(M.mean(M.halftone(new Float32Array(400).fill(a), 20, 20, { period: 7 })), a);
  const x = Float32Array.from({ length: 900 }, (_, i) => (i * 37) % 11), y = M.blur(x, 30, 30, 2.5); near(M.mean(x), M.mean(y), 1e-4); assert.ok(Math.max(...y) < Math.max(...x));
  near(M.cyclesPerDegree(85 / 25.4, 0.3), 17.5, 0.05); near(M.cyclesPerDegree(150 / 25.4, 0.3), 30.9, 0.05);
});
test('ripple after the blur of the eye comes from the screen, not from the sampling', () => {
  // an independent sampler: 24 × 24 regular points in every pixel, y upwards
  const W = 240, H = 288, dense = (tone, period, angle, shape, S = 24) => { const T = M.screen(shape), C = M.CELL, c = Math.cos((angle * Math.PI) / 180) / period, s = Math.sin((angle * Math.PI) / 180) / period; return Float32Array.from(tone, (a, k) => { const i = k % W, j = (k - i) / W; let n = 0; for (let q = 0; q < S * S; q++) { const x = i + ((q % S) + 0.5) / S, y = -(j + (Math.floor(q / S) + 0.5) / S), u = x * c + y * s, v = y * c - x * s; if (T[Math.floor((v - Math.floor(v)) * C) * C + Math.floor((u - Math.floor(u)) * C)] < a) n++; } return n / S / S; }); };
  const ramp = Float32Array.from({ length: W * H }, (_, k) => (k % W) / (W - 1)), ripple = (X, d) => { const s = M.eyeSigma(d) / (25.4 / W), Y = M.blur(X, W, H, s), Z = M.blur(ramp, W, H, s); return (100 * Math.sqrt(Y.reduce((t, y, i) => t + (y - Z[i]) ** 2, 0) / Y.length)) / (1 - M.mean(Z)); };
  for (const [lpi, angle, shape] of [[85, 45, 'square'], [85, 45, 'round'], [85, 17, 'line'], [60, 45, 'square']]) { const X = M.halftone(ramp, W, H, { period: W / lpi, angle, shape }), D = dense(ramp, W / lpi, angle, shape); for (const d of [1.2, 1.5, 2, 3]) near(ripple(X, d), ripple(D, d), 0.1, `${lpi} ${angle} ${shape} ${d} m`); }
});
test('paper that spreads light: Murray–Davies without spread, Yule–Nielsen n = 2 with full spread, between in between', () => {
  const [P, S] = [p.paper[1], p.prim[8][1]];
  for (const shape of ['round', 'square', 'chain', 'line']) for (const a of [0.2, 0.5, 0.8]) {
    const c = M.edgeDistance(shape, a), k = c.map((d) => (d < 0 ? 1 : 0)), A = M.mean(k), R = (l) => M.reflectance(k, l, P, S); near(R(0), M.murray(A, P, S), 1e-9); near(R(200), M.yule(A, P, S, 2), 0.02); let q = R(0); for (const l of [0.03, 0.1, 0.3, 1]) { assert.ok(R(l) < q); q = R(l); }
    near(M.mean(M.lightMap(k, 0.3, P, S)), R(0.3), 1e-8); // two routes: spectrum and picture
    // direct sum over a periodic exponential kernel, without any Fourier transform
    if (shape === 'square' && a === 0.5) { const G = M.G, l = 0.1, t = Math.sqrt(S / P), T = k.map((x) => 1 - (1 - t) * x), K = new Float64Array(G * G); let s = 0; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) K[j * G + i] += Math.exp(-Math.hypot(i / G + u, j / G + v) / l); s += K[j * G + i]; } let z = 0; for (let y = 0; y < G; y += 4) for (let x = 0; x < G; x += 4) for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) z += (T[y * G + x] * K[j * G + i] * T[((y + j) % G) * G + ((x + i) % G)]) / s / 256; near(P * z, R(l), 0.6); }
  }
  for (const g of [0.02, 0.05]) { const c = M.edgeDistance('round', 0.3), r = Math.sqrt(0.3 / Math.PI); near(M.mean(M.grown(c, g)), Math.PI * (r + g) ** 2, 0.012); } // a disc grows by a ring
  near(M.yule(0.5, 0.8, 0.05, 1.7), 0.3337, 1e-4); near(M.yule(0.5, 0.8, 0.05, 2), 0.3125, 1e-9);
});
test('measured dot gain agrees with the published table, and the fits quoted in the text', () => {
  const g = (b, t) => 100 * (M.interp(p.gain[b], t) - t); [[15, 13.7, 14.4, 17.2], [14, 12.3, 13.1, 16]].forEach((row, i) => row.forEach((x, b) => near(g(b, [0.5, 0.4][i]), x, 0.051)));
  for (const [b, n] of [[3, 1.88], [2, 2.13], [1, 3.06]]) { near(M.fitN(p.ramps[b])[0], n, 0.011); assert.ok(item('7.4').scope.includes(String(n))); } near(M.fitN(p.ramps[3])[1], 0.24, 0.01);
});
test('two screens: the period found on the pixels is 1/|f1 − f2| for products, and nothing is there for sums', () => {
  for (const [a, r, soft] of [[8, 1, false], [5, 1, false], [20, 1.1, false], [0, 1.15, false], [12, 0.85, true], [45, 1.25, false]]) {
    const f = [1 / 6, 0], g = M.vec(r / 6, a), d = [f[0] - g[0], f[1] - g[1]], q = Math.hypot(...d), look = (mode) => M.peak(M.spectrum(M.overlay(256, 256, f, g, { soft, mode }), 256), 256, d, 0.01), x = look('multiply'); near(Math.hypot(...x.f) / q, 1, 0.02, `${a} ${r}`); near(x.amp, soft ? 1 / 16 : 1 / Math.PI ** 2, soft ? 0.004 : 0.015); assert.ok(look('add').amp < 0.006, 'sum ' + look('add').amp);
  }
  const T = (deg) => 1 / (2 * Math.sin((deg * Math.PI) / 360)); near(T(30), 1.93, 0.005); near(T(15), 3.83, 0.005); near(1 / Math.hypot(1 - Math.cos(0.3), Math.sin(0.3)), 1 / (2 * Math.sin(0.15)), 1e-12);
});
test('three screens: exact closure, bands of 19 cm at 3 minutes, and the mean colour agrees with counted dots', () => {
  assert.ok(Math.hypot(...M.residual(M.closing())) < 1e-15); near(1 / Math.hypot(...M.residual(M.closing(0.05))) / 60, 19.1, 0.05); near(1 / Math.hypot(...M.residual(M.closing(0.5))) / 6, 19.1, 0.05); near(1 / Math.hypot(...M.residual(M.closing(0, 0.01))), 100, 1e-6);
  const a = 0.5, tab = M.tripleTable('square', [a, a, a], 48, 5), n = 400, f = 1 / 9.3;
  for (const ph of [[0, 0], [0.5, 0.5], [0.3, 0.1]]) { const X = M.overprint(n, n, [M.plate(0, 'square', f, 15, a, ph), M.plate(1, 'square', f, 75, a), M.plate(3, 'square', f, 45, a)], lin, 5), w = M.tripleShares([a, a, a], tab(...ph)); w.forEach((x, i) => near(X.share[i], x, 0.005, `${ph} ${i}`)); near(w.reduce((s, x) => s + x, 0), 1, 1e-9); }
  for (const a2 of [0.1, 0.5, 0.9]) { const t = M.tripleTable('square', [a2, a2, a2], 48, 5); for (let i = 0; i < 48; i++) for (let j = 0; j < 48; j += 3) assert.ok(M.tripleShares([a2, a2, a2], t(i / 48, j / 48)).every((x) => x > -0.002)); let s = 0; for (let i = 0; i < 48 * 48; i++) s += t((i % 48) / 48, Math.floor(i / 48) / 48) / 2304; near(s, a2 ** 3, 1e-4); }
});
test('three screens: the pattern that meets the third screen, and how far the triple overlap leaves Demichel’s product', () => {
  const V = M.vec, len = (...v) => Math.hypot(v.reduce((s, x) => s + x[0], 0), v.reduce((s, x) => s + x[1], 0)); near(1 / len(V(1, 15), V(1, 225)), 1.93, 0.005); near(len(V(1, 15), V(1, 135)), 1, 1e-12); near(len(V(1, 15), V(1, 135), V(1, 255)), 0, 1e-12);
  const t = M.tripleTable('square', [0.5, 0.5, 0.5], 48, 5), all = Array.from({ length: 2304 }, (_, i) => 100 * t((i % 48) / 48, Math.floor(i / 48) / 48)), s = item('7.6').scope; near(Math.min(...all), 9.4, 0.05); near(Math.max(...all), 15.6, 0.05); assert.ok(s.includes('9.4%') && s.includes('15.6%'));
});
test('stretched sheet: the strain found from the displacement follows from Kirsch’s published stresses by Hooke’s law', () => {
  const nu = 0.35, e = 0.01, h = 1e-4; for (const [x, y] of [[1.2, 0.3], [0.2, 1.1], [1.5, 1.5], [3, 0.5], [-0.7, 2], [0, 1.001]]) {
    const r2 = x * x + y * y, q = 1 / r2, t = Math.atan2(y, x), C = Math.cos(2 * t), S = Math.sin(2 * t), rr = (1 - q) / 2 + ((1 + 3 * q * q - 4 * q) / 2) * C, tt = (1 + q) / 2 - ((1 + 3 * q * q) / 2) * C, rt = (-(1 - 3 * q * q + 2 * q) / 2) * S, c = Math.cos(t), s = Math.sin(t);
    const xx = rr * c * c + tt * s * s - 2 * rt * s * c, yy = rr * s * s + tt * c * c + 2 * rt * s * c; near((M.holeShift(x + h, y, e, nu) - M.holeShift(x - h, y, e, nu)) / (2 * h), e * (xx - nu * yy), 1e-6, `${x}, ${y}`);
  }
});
test('stretched sheet: Kirsch field has a free hole edge, three-fold strain, and the fringes read it', () => {
  const e = 0.01, h = 1e-4, u = (x, y) => M.holeShift(x, y, e); near((u(h, 1.0001) - u(-h, 1.0001)) / (2 * h), 3 * e, 2e-5); near(u(500, 3), 500 * e, 1e-3); near((u(0.001, 40) - u(-0.001, 40)) / 0.002, e, 2e-5);
  for (const s of [0.03, 0.06, 0.1]) { const { img } = M.holeFringes(256, 4, 40, s), Y = M.blur(img.map((x) => (x < 0 ? 0.25 : x)), 256, 256, 4); for (const j of [6, 30, 78]) { const fr = M.fringes(Array.from({ length: 256 }, (_, i) => Y[j * 256 + i])).filter(([x]) => x < 122); assert.ok(fr.length >= 1); fr.forEach(([x, kind], i) => { near((u(x / 40, (127.5 - j) / 40) * (s / e) * 40) / 4, (i + 1) / 2, 0.07, `${s} ${j} ${i}`); assert.equal(kind, i % 2 ? 'bright' : 'dark'); }); } }
});
test('overprints: Demichel holds for turned screens and fails for equal angles; Neugebauer errors as quoted', () => {
  const w = M.demichel([0.5, 0.4, 0.4, 0.2]); near(w.reduce((s, x) => s + x, 0), 1, 1e-12); near(w[0], 0.5 * 0.6 * 0.6 * 0.8, 1e-12); near(w[9], 0.5 * 0.6 * 0.6 * 0.2, 1e-12);
  const run = (deg, slip) => M.overprint(400, 400, [0, 1, 2].map((b) => M.plate(b, 'square', 1 / 9, deg[b], [0.5, 0.4, 0.4][b], [b === 1 ? slip : 0, 0])), lin, 5).share, D = M.demichel([0.5, 0.4, 0.4, 0]); run([15, 75, 0], 0).forEach((x, i) => near(x, D[i], 0.01)); near(run([45, 45, 45], 0)[7], 0.4, 0.01); assert.ok(run([45, 45, 45], 0.5)[7] < 0.2);
  const s = item('7.6').scope; for (const [n, own, text] of [[1, false, '9.90'], [2, false, '2.96'], [1, true, '2.33']]) { near(M.testModel(p, n, own).mean, +text, 0.006); assert.ok(s.includes(text)); }
  near(M.neugebauer(p.prim, [0.3, 0.2, 0.7, 0.1], 1.6)[1], M.mixer(p.prim, 1.6)([0.3, 0.2, 0.7, 0.1])[1], 1e-9);
});
test('separation: black replaces grey at constant colour with less ink; the plain recipe moves the colour', () => {
  const C = M.areaCurves(p, 1), ink = (a) => a.reduce((s, x, b) => s + M.interp(C[b], x, true), 0), grey = M.target([128, 128, 128], p), R = M.blackRange(p, grey), a = M.separate(p, grey, R, 0), b = M.separate(p, grey, R, 1); for (const q of [a, b]) assert.ok(M.de76(M.labOf(M.neugebauer(p.prim, q)), M.labOf(grey)) < 0.6); assert.ok(ink(b) < 0.6 * ink(a), `${ink(a)} ${ink(b)}`); assert.equal(a[3], 0);
  assert.deepEqual(M.recipe([255, 255, 255], 1), [0, 0, 0, 0]); assert.deepEqual(M.recipe([0, 0, 0], 1), [0, 0, 0, 1]);
});

/* ── the views themselves, without a browser: a stage that accepts every call, controls that can be set ── */
globalThis.document = { documentElement: { dataset: {} }, createElement: () => { const cv = { getContext: () => ({ createImageData: (w, h) => ({ w, h, data: new Uint8ClampedArray(w * h * 4) }), putImageData(im) { cv.image = im; } }) }; return cv; } };
globalThis.fetch = async () => ({ ok: true, text: async () => raw.toString('latin1') });
async function mount(viz, W = 517) {
  const ctl = {}, legends = [], stage = (o) => { const s = { o, W, H: 500, canvas: { width: W, height: 500 }, el: { style: {} }, ctx: new Proxy({}, { get: () => () => {}, set: () => true }), view: { x: o.x, y: o.y }, pts: [] }; Object.assign(s, { setView: (x, y) => { s.view = { x, y }; }, dot: (x, y) => s.pts.push([x, y]), dots: (a) => s.pts.push(...a), handle: (x, y) => ({ x, y, set(a, b) { this.x = a; this.y = b; } }), raster: (f) => { f(0.1, 0.1); }, fn: (f) => { assert.ok(Number.isFinite(f(s.view.x[1] * 0.4))); }, textPx() {} }); return new Proxy(s, { get: (t, k) => (k in t || k === '_pic' ? t[k] : () => {}), set: (t, k, x) => { t[k] = x; return true; } }); }, stages = [];
  let draw, read; const c = (label, value) => (ctl[label] = { value, el: {} }), v = { select: (l, o, x) => c(l, x), slider: (l, a, b, x) => Object.assign(c(l, x), { a, b }), toggle: (l, x) => c(ctl[l] ? l + '#2' : l, x), stage: (o) => { const s = stage(o); stages.push(s); return s; }, legend: (l) => legends.push(l), render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, onCleanup() {}, rgb: () => [0, 0, 0, 1], ramp: () => [0, 0, 0] };
  viz(v); await new Promise((r) => setTimeout(r, 30)); const go = (set = {}) => { for (const [k, x] of Object.entries(set)) { assert.ok(ctl[k], k); ctl[k].value = x; } stages.forEach((s) => { s.pts.length = 0; }); draw(); const t = read(); assert.ok(!/NaN|undefined|Infinity|−0(?![.\d])/.test(t), t); for (const s of stages) if (s.el.style.display !== 'none' && s.o.axes === 'box') for (const [x, y] of s.pts) assert.ok(x >= s.view.x[0] && x <= s.view.x[1] && y >= s.view.y[0] - 0.4 && y <= s.view.y[1], `${s.o.title}: ${x}, ${y} outside ${s.view.x} ${s.view.y}`); return t; };
  return { go, ctl, image: (title) => stages.find((s) => s.o.title === title)._pic.cv.image };
}
const number = (t, re) => { const m = t.match(re); assert.ok(m, `${re} in ${t}`); return +m[1].replace('−', '-'); };
test('7.4 view: readouts at the ends', async () => {
  const { go } = await mount(item('7.4').viz); const base = go(); near(number(base, /wanted ([\d.]+)%/), number(base, /dots \*\*([\d.]+)%/), 0.4);
  for (const lpi of [12, 85]) for (const d of [0.2, 6]) for (const sh of ['round', 'line']) for (const o of ['photo', 'ramp']) { const t = go({ 'lines per inch': lpi, 'viewing distance (m)': d, 'dot shape': sh, original: o }); if (d === 6 && lpi === 85) assert.match(t, /have fused/, `${sh} ${o}`); if (d === 0.2 && lpi === 12) assert.match(t, /dots show/); }
  for (const sh of ['round', 'square']) assert.match(go({ 'lines per inch': 85, 'viewing distance (m)': 1.2, 'dot shape': sh, original: 'ramp' }), /have fused/);
  const L = number(go({ original: 'photo' }), /wanted ([\d.]+)%/); assert.ok(number(go({ 'use the code values as dot areas (a mistake)': true }), /dots \*\*([\d.]+)%/) > L + 10);
  let best = []; for (const t of [5, 50, 95]) for (const g of [0, 12]) for (const l of [0, 200]) for (const sh of ['square', 'line']) go({ show: 'why', 'dot area asked for (%)': t, 'dot edge spreads by (µm)': g, 'light spreads in the paper by (µm)': l, 'dot shape': sh });
  const why = (t, g, l, sh) => go({ show: 'why', 'dot area asked for (%)': t, 'dot edge spreads by (µm)': g, 'light spreads in the paper by (µm)': l, 'dot shape': sh }), N = /needs \$n\$ = \*\*([\d.]+)/;
  near(number(why(95, 12, 200, 'round'), N), 2, 0.005); near(number(why(95, 12, 50, 'square'), N), 1.97, 0.011); assert.match(why(90, 12, 100, 'line'), /solid ink, so \$n\$ no longer matters/); assert.match(why(95, 0, 0, 'round'), /Murray–Davies is exact/);
  for (const g of [0, 1, 2, 3, 4, 5]) for (let l = 0; l <= 80; l += 5) if (/good match/.test(go({ 'dot shape': 'round', 'dot area asked for (%)': 50, 'dot edge spreads by (µm)': g, 'light spreads in the paper by (µm)': l }))) best.push([g, l]); assert.ok(new Set(best.map(([g]) => g)).size >= 2, 'two different mixtures match: ' + JSON.stringify(best)); console.log('matches', JSON.stringify(best));
  for (const b of [1, 2, 3]) for (const n of [1, 4]) go({ show: 'paper', ink: b, 'Yule–Nielsen exponent n': n }); assert.match(go({ ink: 3 }), /30\.2%.*44\.9%/);
});
test('7.5 view: readouts at the ends', async () => {
  const { go, image } = await mount(item('7.5').viz); const A = 'angle between the screens (°)', R = 'ruling of the second ÷ first';
  for (const how of ['multiply', 'add']) for (const s of [0, 1]) for (const a of [0, 0.5, 3, 8, 22, 45]) for (const r of [0.8, 0.99, 1, 1.25]) { const t = go({ [A]: a, [R]: r, 'combine as': how, profile: s, 'blur the lines away': a === 8 }); if (!a && r === 1) assert.match(t, /identical/); else if (how === 'add') { assert.match(t, /varies by (less than 0\.1|0\.[1234])% .*no band exists/); assert.ok(!/Measured on|too long|wider than/.test(t), t); } else if (/Measured on/.test(t)) near(number(t, /Measured on the pixels: \*\*([\d.]+)/) / number(t, /bands \*\*([\d.]+)/), 1, 0.03, `${a} ${r} ${s}`); else assert.match(t, number(t, /bands \*\*([\d.]+)/) < 42.7 ? /ount them by eye/ : /wider than this picture/); }
  // a sum of lights, blurred, is grey right up to the edge of the picture
  for (const [a, r] of [[8, 1], [3, 0.9], [2.5, 1], [0, 0.95]]) { go({ [A]: a, [R]: r, 'combine as': 'add', profile: 0, 'blur the lines away': true }); const c = image('The two screens together').data.filter((_, i) => i % 4 === 0); assert.ok(Math.max(...c) - Math.min(...c) <= 1, `${a} ${r}: ${Math.min(...c)}–${Math.max(...c)}`); }
  for (const e of [0, 1, 60]) for (const r of [-0.5, 0, 0.5]) for (const s of [0, 1]) for (const a of [10, 90]) { const t = go({ show: 'three', 'angle error of cyan (minutes of arc)': e, 'ruling error of cyan (%)': r, 'shift of cyan (fraction of a cell)': s, 'area of each ink (%)': a }); assert.equal(/exactly zero/.test(t), !e && !r); assert.equal(/Shifting a plate can/.test(t), !e && !r); assert.equal(/From the darkest/.test(t), !!(e === 60 || r), t); assert.equal(/only part of a band/.test(t), e === 1 && !r, t); }
  // the bands painted on the print stand across the residual vector (y upwards), and cyan's dots stand at 15°, not at 75°
  go({ show: 'three', 'angle error of cyan (minutes of arc)': 40, 'ruling error of cyan (%)': 0, 'shift of cyan (fraction of a cell)': 0, 'area of each ink (%)': 50 });
  const wave = ({ w, h, data }, [fx, fy], ch) => { let re = 0, im = 0, m = 0; for (let k = 0; k < w * h; k++) m += data[4 * k + ch] / (w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = 2 * Math.PI * (fx * (i - w / 2) + fy * (h / 2 - j)), g = Math.exp(-(((i - w / 2) / w) ** 2 + ((j - h / 2) / h) ** 2) * 8), z = (data[4 * (j * w + i) + ch] - m) * g; re += z * Math.cos(p); im += z * Math.sin(p); } return Math.hypot(re, im); };
  const [rx, ry] = M.residual(M.closing(40 / 60)).map((x) => (x * 6 * 200) / 240), print = image('20 cm of print, dots fused'), dots = image('Two millimetres at the ring, enlarged'); assert.ok(wave(print, [rx, ry], 1) > 5 * wave(print, [rx, -ry], 1)); assert.ok(wave(dots, M.vec(12 / 240, 15 + 40 / 60), 0) > 2 * wave(dots, M.vec(12 / 240, 75), 0));
  for (const e of [2, 2.5]) assert.match(go({ show: 'strain', 'stretch of the sheet (%)': e }), /there is \*\*one\*\* turning point, a dark one.*0\.5 pitch\*\*/);
  for (const e of [0, 0.5, 6, 10]) for (const ref of [true, false]) go({ show: 'strain', 'stretch of the sheet (%)': e, 'lay the reference grating on top': ref, 'mark equal displacement (theory)': true });
});
test('7.6 view: readouts at the ends', async () => {
  const { go } = await mount(item('7.6').viz); for (let i = 0; i < 400 && /Finding/.test(go()); i++) await new Promise((r) => setTimeout(r, 1));
  const ink = (t) => number(t, /mean \*\*(\d+)%/), G = 'grey carried by black (%)', a = go({ [G]: 0 }), b = go({ [G]: 100 }); console.log(a, '\n', b); assert.ok(ink(b) < 0.75 * ink(a)); assert.ok(number(b, /model\): \*\*([\d.]+)/) < 1);
  for (const g of [0, 100]) assert.ok(number(go({ 'separate by': 'recipe', [G]: g }), /model\): \*\*([\d.]+)/) > 3); console.log(go()); go({ 'cyan plate': false }); assert.match(go({ 'magenta plate': false, 'yellow plate': false, 'black plate': false }), /mean \*\*0%.*bare paper/s);
  for (const ang of ['turned', 'same']) for (const c of [0, 50, 100]) for (const y of [0, 100]) go({ show: 'overlap', 'screen angles': ang, 'cyan area (%)': c, 'yellow area (%)': y }); assert.match(go({ 'cyan area (%)': 50, 'yellow area (%)': 40, 'screen angles': 'same' }), /not random/);
  assert.ok(M.testModel(p, 2, false).max < 8 && M.testModel(p, 1, true).max > 5 && M.testModel(p, 4, false).mean > M.testModel(p, 2, false).mean + 1.5);
  for (const n of [1, 4]) for (const o of [true, false]) go({ show: 'test', 'Yule–Nielsen exponent n': n, 'use the dot areas each ink really shows': o });
});
