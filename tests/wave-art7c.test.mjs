import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/art/ch07c.model.shared.js'; import { portrait, kerchief, blueNoise, WALLACE } from '../content/art/ch07c.data.shared.js'; import * as V from '../content/art/ch07c.viz.js'; import ch from '../content/art/ch07-c.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), N = 256, X = Float32Array.from(portrait(), M.light);
test('pictures unpack to the expected size and tone', () => { assert.equal(portrait().length, N * N); assert.equal(kerchief().length, 3 * 192 * 192); near(M.mean(portrait()), 105.7493, 1e-3); near(M.mean(X), 0.16232, 1e-4); near(M.light(128), 0.2159, 1e-4); near(M.code(0.5), 187.5, 0.51); });
test('Bayer arrays: published 4 × 4 and 8 × 8, permutations, error bound', () => {
  assert.deepEqual(M.bayer(4), [5, 9, 6, 10, 13, 1, 14, 2, 7, 11, 4, 8, 15, 3, 12, 0]); assert.deepEqual(M.bayer(8).slice(0, 8), [21, 37, 25, 41, 22, 38, 26, 42]);
  for (const n of [2, 4, 8]) { const tones = new Set(); assert.equal(new Set(M.bayer(n)).size, n * n); for (let g = 0; g <= 1; g += 0.0007) { const m = M.mean(M.ordered(new Float64Array(n * n).fill(g), n, n, M.bayer(n), n)); tones.add(m); assert.ok(Math.abs(m - g) <= 0.5 / n / n + 1e-9); } assert.equal(tones.size, n * n + 1); }
});
test('void-and-cluster: stored ranks are the algorithm’s output; little coarse grain', () => {
  const v = M.voidCluster(64); assert.deepEqual([...v], blueNoise()); assert.equal(new Set(v).size, 4096); assert.deepEqual([...M.voidCluster(8, { start: 1 / 64 })].filter((r, i) => i % 4 === 0 && (i >> 3) % 4 === 0).sort((a, b) => a - b), [0, 1, 2, 3]);
  const low = (o) => M.coarseShare(M.grain([o], 64), 64).filter((p) => p[0] <= 0.2).at(-1)[1], g = new Float64Array(4096).fill(0.125); assert.ok(low(M.ordered(g, 64, 64, v, 64)) < 0.02); near(low(M.against(g, M.randomThresholds(4096))), Math.PI * 0.04, 0.03); near(M.mean(M.grain([M.against(g, M.randomThresholds(4096))], 64)), 1, 1e-3);
});
test('error diffusion: checkerboard, published means, balance, bound, divergence, single steps', () => {
  const flat = (g, o) => M.diffuse(new Float64Array(128 * 128).fill(g), 128, 128, o); flat(0.5).out.forEach((y, i) => assert.equal(y, ((i % 128) + (i >> 7)) % 2 ? 0 : 1));
  for (const [g, m] of [[0.02, 0.01752], [0.25, 0.24634], [0.5, 0.5]]) near(M.mean(flat(g).out), m, 1e-5); assert.equal(flat(0.02).out.indexOf(1) >> 7, 14); near(flat(1.1).worst, 22.75, 0.01); assert.ok(flat(0.02, { jitter: 0.3 }).worst <= 0.8);
  for (const o of [{}, { serpentine: true }, { jitter: 0.4 }, { weights: [16, 0, 0, 0] }, { weights: [7, 3, 5, 0] }, { weights: [9, 4, 5, 1] }]) { const r = M.diffuse(X, N, N, o); near(r.sum, r.lost + r.unpassed, 1e-8); if (!o.jitter && (!o.weights || o.weights[0] === 16)) assert.ok(r.worst <= 0.5); }
  for (let k = 1; k <= 54; k++) { const r = M.diffuse(X.slice(0, 54), 9, 6, { stop: k, serpentine: k % 2 > 0 }); near(r.sum, r.pending + r.lost, 1e-12); }
  const rms = (o, b) => M.rmsDiff(M.blocks(X, N, N, b), M.blocks(o, N, N, b)), fs = M.diffuse(X, N, N).out, b4 = M.ordered(X, N, N, M.bayer(4), 4); assert.ok(rms(fs, 64) < rms(fs, 16) / 2); assert.ok(rms(b4, 64) > rms(b4, 16) / 2, 'a small array keeps its error'); near(rms(fs, 16), 0.0057, 1e-4);
});
test('random thresholds: the expected block error drawn in 7.8 is typical of many draws', () => {
  const draws = Array.from({ length: 40 }, (_, s) => M.against(X, M.randomThresholds(N * N, 100 + s))), fs = M.diffuse(X, N, N).out;
  for (const b of [4, 16, 64, 128]) { const p = M.blocks(X, N, N, b), z = Math.sqrt(M.mean(draws.map((o) => M.rmsDiff(p, M.blocks(o, N, N, b)) ** 2))); near(z / M.randomMiss(X, b), 1, b > 32 ? 0.2 : 0.03, `side ${b}`); assert.ok(M.rmsDiff(p, M.blocks(fs, N, N, b)) < M.randomMiss(X, b)); }
});
test('JPEG: transform, tables, published 31-bit block', () => {
  const a = Float64Array.from(WALLACE.samples, (s) => s - 128), F = M.dct(a, new Float64Array(64)), b = M.idct(F, new Float64Array(64)); a.forEach((s, i) => near(b[i], s, 1e-10)); near(F[0], 235.6, 0.05); near(F[2], -12.1, 0.05); near(F[24], -7.082, 1e-3);
  assert.deepEqual(M.ZIGZAG.slice(0, 10), [0, 1, 8, 16, 9, 2, 3, 10, 17, 24]); assert.deepEqual(M.quantTable(M.QY, 75).slice(0, 8), [8, 6, 5, 8, 12, 20, 26, 31]); assert.deepEqual(M.quantTable(M.QY, 10).slice(0, 8), [80, 55, 50, 80, 120, 200, 255, 255]); assert.ok(M.quantTable(M.QY, 100).every((q) => q === 1));
  const K = new Int16Array(64), s = (k) => M.words(k, 0, 12, M.HUFFMAN.dcY, M.HUFFMAN.acY).map((w) => w.code + w.bits).join(''); for (const [i, q] of Object.entries(WALLACE.printed)) K[i] = q; assert.equal(s(K), WALLACE.bits); assert.equal(s(M.quantise(F, M.QY)).length, 34);
});
test('JPEG files: header, stuffing, sizes and PSNR against libjpeg on the same crop, monotone', () => {
  const S = M.prepare(portrait(), N, N, 1); for (const [q, size, db] of [[10, 1720, 32.5], [50, 3729, 38.7], [75, 5759, 40.7], [95, 16479, 46.1]]) { const r = M.saveJpeg(S, q); near(r.size / size, 1, 0.013, 'q' + q); near(r.psnr, db, 0.06); }
  const f = M.saveJpeg(S, 50).bytes, at = 328; assert.deepEqual([...f.slice(0, 4)], [255, 216, 255, 224]); assert.deepEqual([...f.slice(-2)], [255, 217]); assert.deepEqual([...f.slice(at - 10, at - 8)], [255, 218]); for (let i = at; i < f.length - 2; i++) if (f[i] === 255) assert.equal(f[i + 1], 0);
  for (const sub of [false, true]) { const C = M.prepare(kerchief(), 192, 192, 3, sub); let last = 0; for (const q of [5, 25, 50, 90]) { const r = M.saveJpeg(C, q); assert.ok(r.size > last); last = r.size; } }
  const c = M.saveJpeg(M.prepare(kerchief(), 192, 192, 3, false), 50), h = M.saveJpeg(M.prepare(kerchief(), 192, 192, 3, true), 50); assert.ok(h.size < c.size && h.psnr < c.psnr);
});
test('saving again: comes to rest, but not with a moving grid', () => { let A = portrait(), B = portrait(), first; const save = (P) => M.saveJpeg(M.prepare(P, N, N, 1), 75).px; for (let n = 1; n <= 8; n++) { const a = save(A); if (n > 1) assert.deepEqual(a, A); A = a; B = M.roll(save(M.roll(B, N, N, n)), N, N, N - n); if (n === 1) first = M.psnr(portrait(), B); } assert.ok(M.psnr(portrait(), B) < first - 3); });
test('energy compaction quoted in the idea: AR(1), correlation 0.95', () => {
  const C = Array.from({ length: 8 }, (_, u) => Array.from({ length: 8 }, (_, x) => (u ? 0.5 : Math.SQRT1_2 / 2) * Math.cos(((2 * x + 1) * u * Math.PI) / 16))), v = C.map((c) => { let s = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) s += c[i] * c[j] * 0.95 ** Math.abs(i - j); return s; }), gain = (w) => 10 * Math.log10(w.reduce((a, b) => a + b) / 8 / Math.exp(w.reduce((a, b) => a + Math.log(b), 0) / 8)); near(gain(v), 8.83, 0.005); near((v[0] + v[1]) / 8, 0.95, 0.001);
  const f = Array.from({ length: 8 }, (_, k) => { let s = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) s += 0.95 ** Math.abs(i - j) * Math.cos((2 * Math.PI * k * (i - j)) / 8); return s / 8; }); near(gain(f), 7.59, 0.005); near(-10 * Math.log10((1 - 0.95 ** 2) ** (7 / 8)), 8.85, 0.005);
});
/* run the views without a browser */
function run(viz) {
  const ctl = {}, st = () => new Proxy({ el: { style: {} } }, { get: (t, k) => (k in t ? t[k] : k === 'ctx' || k === 'at' || k === 'pics' ? null : () => null) }); let draw, read, legend; const mk = (l, value, extra) => (ctl[l] = { value, el: {}, set(x) { this.value = x; }, ...extra });
  viz({ stage: st, select: (l, o, v) => mk(l, v, { options: o.map((q) => q.value ?? q) }), slider: (l, a, b, v) => mk(l, v, { min: a, max: b }), button: () => ({}), onCleanup() {}, shareState() {}, invalidate() {}, legend: (x) => (legend = x), render: (f) => (draw = f), readout: (f) => (read = f), color: () => '' });
  return { ctl, text(set = {}) { for (const [k, x] of Object.entries(set)) { assert.ok(ctl[k], k); ctl[k].value = x; } draw(); const s = read(); assert.ok(legend.length && s.length > 20); assert.ok(!/NaN|undefined|null|\d[eE][+-]?\d/.test(s), s); return s; } };
}
test('readouts stay true at the ends and in awkward combinations', () => {
  let r = run(V.bayerViz); for (const t of ['1', '2', '4', '8', 'random', 'blue']) for (const e of [-2, 0, 1.5]) for (const c of ['light', 'code']) r.text({ thresholds: t, 'exposure (stops)': e, compare: c }); assert.match(r.text({ thresholds: '2', 'exposure (stops)': 0, compare: 'light' }), /5 tones/); assert.match(r.text({ compare: 'code' }), /too light/);
  for (const n of [2, 4, 8]) for (const g of [0, 0.03125, 0.5, 1]) r.text({ show: 'array', size: n, 'tone g (share of full light)': g }); assert.match(r.text({ 'tone g (share of full light)': 1 }), /64 cells of 64|64 cells/); for (const k of ['8', 'blue', 'random']) for (const g of [0.01, 0.5, 0.99]) r.text({ show: 'grain', array: k, 'flat tone g': g }); 
  r = run(V.diffusionViz); for (const p of ['flat', 'ramp', 'face']) for (const n of [1, 9, 54]) for (const s of ['raster', 'serpentine']) for (const w of ['fs', 'right', 'own']) r.text({ show: 'step', picture: p, 'pixels decided': n, scan: s, weights: w });
  for (const q of [0, 12]) { for (const k of ['next', 'below, behind', 'below', 'below, ahead']) r.ctl[`${k} (sixteenths)`].value = q; const s = r.text({ weights: 'own', 'pixels decided': 54 }); assert.match(s, q ? /let errors grow/ : /forget/); for (const d of ['light', 'code']) r.text({ show: 'photo', diffuse: d }); assert.match(r.text({}), q ? /run away/ : /0\/16/); r.ctl.show.value = 'step'; }
  for (const b of [1, 7]) for (const d of ['light', 'code']) r.text({ show: 'photo', weights: 'fs', diffuse: d, 'block side (pixels)': b }); for (const g of [-0.05, 0, 0.005, 0.5, 0.97, 1, 1.05]) for (const j of [0, 0.5]) r.text({ show: 'flat', 'flat tone g': g, 'random part of the threshold (±)': j });
  r = run(V.jpegViz); for (const q of [1, 50, 100]) for (const k of [1, 2, 64]) for (const b of [1, 32]) r.text({ show: 'block', block: 'own', quality: q, 'coefficients kept, in zigzag order': k, 'block, across': b, 'block, down': b }); assert.match(r.text({ block: 'paper', 'one coefficient': 'printed' }), /\*\*31 bits\*\*.*[\s\S]*exactly the 31/); assert.match(r.text({ 'one coefficient': 'rounded' }), /\*\*34 bits\*\*/);
  for (const w of ['grey', 'colour', 'half']) for (const q of [1, 50, 100]) r.text({ show: 'whole', picture: w, quality: q }); for (const f of ['same', 'shift', 'alter']) r.text({ show: 'again', 'between saves': f });
});
test('sentences that were once false at the ends', () => {
  let r = run(V.bayerViz), s = r.text({ thresholds: '1', compare: 'code' }); assert.match(s, /means code 128.*more pixels turn white/); assert.doesNotMatch(s, /average \*code/); assert.doesNotMatch(r.text({ 'exposure (stops)': -2 }), /more pixels/); near(M.light(128), 0.22, 0.005);
  assert.match(r.text({ thresholds: '8', 'exposure (stops)': 0 }), /average \*code\*, 0\.4147/); assert.match(r.text({ thresholds: '4', compare: 'light' }), /even grey falls on a step of 1\/16/);
  r = run(V.diffusionViz); const own = (q) => Object.fromEntries(['next', 'below, behind', 'below', 'below, ahead'].map((k) => [`${k} (sixteenths)`, q]));
  assert.match(r.text({ show: 'photo', diffuse: 'code' }), /balance now holds for code values.*2\.6 times the light/); for (const q of [0, 12]) { s = r.text({ weights: 'own', ...own(q) }); assert.doesNotMatch(s, /balance now|too much/); assert.match(s, /The dots send out/); }
  const J = 'random part of the threshold (±)'; for (const g of [0, 1]) for (const j of [0, 0.1, 0.5]) assert.match(r.text({ show: 'flat', 'flat tone g': g, [J]: j }), /nothing has to be diffused/);
  assert.match(r.text({ 'flat tone g': 0.03, [J]: 0.2 }), /loosens the lines/); assert.match(r.text({ 'flat tone g': 0.5 }), /loosens the regular patterns\./); assert.match(r.text({ [J]: 0.01 }), /too small to change/); assert.match(r.text({ [J]: 0.05 }), /only in the scan “to and fro”/);
  r = run(V.jpegViz); const at = (x, y, q, k) => r.text({ 'block, across': x, 'block, down': y, quality: q, 'coefficients kept, in zigzag order': k }); assert.match(at(1, 1, 25, 64), /first block, so the file stores its difference from 0/); assert.match(at(2, 1, 25, 64), /block before/); assert.match(at(26, 9, 100, 64), /1 of 64 coefficients is zero/);
  assert.match(at(1, 1, 1, 1), /steps of 255 ÷ 8 = 31\.88 code steps/); assert.match(at(1, 1, 100, 1), /within one code step/);
});
test('chapter part: numbers, kinds and links', () => { assert.deepEqual(ch.items.map((i) => i.num), ['7.7', '7.8', '7.10']); for (const i of ch.items) for (const u of Object.values(i.links)) assert.match(u, /^https:/); });
