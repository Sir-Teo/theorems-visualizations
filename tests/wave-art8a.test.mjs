import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/art/ch08a.model.shared.js'; import * as D from '../content/art/ch08.data.shared.js';
import * as V from '../content/art/ch08.viz.js'; import chapter from '../content/art/ch08.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), item = (n) => chapter.items.find((i) => i.num === n);
const says = (n, ...texts) => { const all = JSON.stringify(item(n)); for (const t of texts) assert.ok(all.includes(t), `${n} should say ${t}`); };
const P = M.prepare(M.toLight(D.ginevra())), C = M.prepare(M.toLight(D.cliffs()));
const face = (f) => M.prepare(M.level(M.toLight(f()), 0.32, 0.5)), A = face(D.faceA), B = face(D.faceB);

test('8.1: the sum of gratings is exact, energies add, correlation is the root of the share', () => {
  assert.equal(M.PAIRS.length, M.GRATINGS); assert.equal(M.GRATINGS, 32769);
  let pixels = 0; for (const x of P.img) pixels += (x - P.mean) ** 2; near(P.total / M.SIZE / pixels, 1, 1e-12);
  const E = M.PAIRS.reduce((s, k) => s + (P.mean * M.amplitude(P, k)) ** 2 * M.SIZE * (M.twin(k) === k ? 1 : 0.5), 0); near(E / pixels, 1, 1e-12); // the statement's E_k
  const back = new Float64Array(M.SIZE); let sum = 0;
  for (const [a, b] of [[1, 8], [8, 32], [32, 182]]) { const q = M.splitRing(P, a, b); sum += q.share; near(M.correlation(q.ring, P.img), Math.sqrt(q.share), 1e-9); for (let i = 0; i < M.SIZE; i++) back[i] += q.ring[i]; } near(sum, 1, 1e-12);
  assert.ok(M.maxGap(back.map((x) => x + P.mean), P.img) < 1e-14);
  const O = M.ordering(P, 'strong'), g = M.grating(P, O.list[0]).img, one = M.partial(P, O, 1); assert.ok(M.maxGap(g, one) < 1e-14); near(M.maxGap(M.partial(P, O, M.GRATINGS).map((x) => x + P.mean), P.img), 0, 1e-13);
  for (const kind of ['coarse', 'random']) { const o = M.ordering(P, kind); for (let n = 0; n <= M.GRATINGS; n += 7) assert.ok(o.share[n] <= O.share[n] + 1e-12); }
});
test('8.1: energy does not say what is seen; numbers in the text', () => {
  const T = M.TURNS(3), at = (a, b) => { const q = M.splitRing(P, a, b, T); near((M.rms(q.ring) / M.rms(P.img)) ** 2, q.share, 1e-10); return [q.share, M.correlation(q.ring.map((x, i) => x + q.rest[i]), P.img)]; };
  let [s, c] = at(1, 8); near(s, 0.86, 0.005); near(c, 0.15, 0.005); [s, c] = at(8, 32); near(s, 0.11, 0.005); near(c, 0.89, 0.005); says('8.1', '86%', '0.15', '11%', '0.89');
  for (const X of [P, C]) { const k = M.fallOff(X).slope; assert.ok(k > 1.3 && k < 1.6, k); }
  const z = M.chimera(C, P); assert.ok(M.correlation(z, P.img) > 0.55 && M.correlation(z, C.img) < 0.25); assert.ok(M.maxGap(M.chimera(P, P).map((x) => x + P.mean), P.img) < 1e-12);
});
test('8.2: averaging equals multiplying for one kernel on a picture that wraps, and only then', () => {
  for (const [k, p] of [['gauss', 2], ['gauss', 3], ['gauss', 6], ['box', 1], ['box', 12], ['disc', 1], ['disc', 6], ['disc', 12]]) { const two = M.multiply(P, k, p); assert.ok(M.maxGap(M.convolve(P.img, k, p), two.img) < (k === 'gauss' && p < 3 ? 1e-8 : 1e-13), `${k} ${p}`); assert.ok(M.maxGap(M.convolve(P.img, k, p, { edge: 'mirror' }), two.img) > 0.05); assert.ok(M.maxGap(M.convolve(P.img, k, p, { grow: true }), two.img) > 0.05); for (const u of [3, 40, 128]) near(two.G[u], M.gain(k, p, u / 256), 1e-12); }
  assert.ok(M.maxGap(M.convolve(M.convolve(P.img, 'gauss', 3), 'gauss', 4), M.convolve(P.img, 'gauss', 5)) < 1e-9);
  near(M.HALF, 0.187, 5e-4); near(M.gaussGain(M.HALF / 4, 4), 0.5, 1e-12); near(1 / M.gaussGain(0.25, 2), 139, 0.5); near(1 / M.gaussGain(0.5, 2) / 1e8, 3.7, 0.05);
  const off = (s) => { const e = new Float64Array(M.SIZE); e[0] = 1; const G = M.transform(M.convolve(e, 'gauss', s)).re; let w = 0; for (let u = 0; u <= 128; u++) w = Math.max(w, Math.abs(G[u] - M.gaussGain(u / 256, s))); return w; }; near(off(1), 0.007, 3e-4); near(off(1.5), 1.5e-5, 1e-6); assert.ok(off(2) < 1e-8);
  const lum = (c) => ((c / 255 + 0.055) / 1.055) ** 2.4; near(lum(188), 0.5, 0.005); near(lum(128), 0.22, 0.005);
});
test('8.2: the star follows the gain; swaps for disc and square, never for a Gaussian', () => {
  const S = M.star(); near(M.starFrequency(45), 0.1415, 1e-3);
  for (const [k, p] of [['gauss', 1], ['gauss', 3], ['gauss', 6], ['disc', 1], ['disc', 6], ['disc', 12], ['box', 4], ['box', 12]]) { const z = M.convolve(S, k, p, { edge: 'mirror', tail: 5 }); let low = 1; for (let r = 16; r <= 124; r += 4) { const c = M.onCircle(z, r); if (process.env.SHOW && Math.abs(c - M.roundGain(k, p, M.starFrequency(r))) > 0.012) console.log(k, p, r, c, M.roundGain(k, p, M.starFrequency(r))); near(c, M.roundGain(k, p, M.starFrequency(r)), 0.022, `${k} ${p} ${r}`); low = Math.min(low, c); } if (k === 'gauss') assert.ok(low > -0.012); else if (p > 1) assert.ok(low < -0.02, `${k} ${p} ${low}`); }
});
test('8.2: the gap between star and straight gratings stays below the bound in the text; small disc = small square', () => {
  const S = M.star(); let gap = 0; for (const k of ['disc', 'box']) for (let p = 1; p <= 12; p++) { const z = M.convolve(S, k, p, { edge: 'mirror' }); for (let r = 16; r <= 124; r++) gap = Math.max(gap, Math.abs(M.onCircle(z, r) - M.roundGain(k, p, M.starFrequency(r)))); } assert.ok(gap > 0.025 && gap < 0.03, gap); says('8.2', 'within about 0.03');
  assert.deepEqual(M.discRows(1), [1, 1, 1]); assert.notDeepEqual(M.discRows(2), [2, 2, 2, 2, 2]);
});
test('8.2: the fast averaging agrees with the plain definition, for every kernel and edge', () => {
  const wrap = (i) => ((i % 256) + 256) % 256, mirror = (i) => { const m = ((i % 512) + 512) % 512; return m < 256 ? m : 511 - m; };
  for (const [kind, p] of [['gauss', 1], ['gauss', 6], ['box', 5], ['disc', 5], ['disc', 12]]) for (const edge of ['wrap', 'mirror']) for (const grow of [false, true]) { const at = edge === 'wrap' ? wrap : mirror, z = M.convolve(P.img, kind, p, { edge, grow }), short = kind === 'gauss' ? M.convolve(P.img, kind, p, { edge, grow, tail: 5 }) : z;
    for (const [x, y] of [[0, 0], [3, 250], [128, 77], [255, 255]]) { const q = grow ? (2 * p * (x + 0.5)) / 256 : p, s = kind === 'gauss' ? Math.max(0.3, q) : Math.round(q), R = kind === 'gauss' ? Math.ceil(9 * s) : s; let a = 0, n = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const w = kind === 'gauss' ? Math.exp(-(i * i + j * j) / (2 * s * s)) : kind === 'box' ? 1 : i * i + j * j <= (s + 0.5) ** 2 ? 1 : 0; a += w * P.img[at(y + j) * 256 + at(x + i)]; n += w; } near(z[y * 256 + x], a / n, 1e-12, `${kind} ${p} ${edge} ${grow} ${x}`); near(short[y * 256 + x], a / n, 1e-6); } }
});
test('8.1: for even N three gratings are their own mirror image, and they are not the three finest', () => { const own = Array.from(M.PAIRS).filter((k) => M.twin(k) === k); assert.deepEqual(own, [128, 128 * 256, 128 * 257]); assert.ok(Array.from(M.PAIRS).filter((k) => M.RADIUS[k] > 128).length > 7000); assert.doesNotMatch(item('8.1').statement, /finest/); assert.match(item('8.1').statement, /\$N\$ even/); });
test('8.2: undoing a blur, error from the plane equals error in the pixels', () => {
  for (const [s, codes] of [[1, true], [2, true], [2, false], [4, true]]) { const Z = M.store(P, s, codes); for (const j of [Z.best, 20]) { const d = M.unblur(Z, j).map((x, i) => x - P.img[i]); near(M.rms(d, 0) / M.rms(P.img) / Z.error[j], 1, 0.02); } assert.ok(Z.error[Z.best] < Z.blurred); if (codes) assert.ok(Z.error[95] > 4); }
});
test('8.5: filters, angles, distance; the average does not switch', () => {
  for (const f of [8, 24]) near(M.cutGain(f, f), 0.5, 1e-12); const same = M.hybrid(A, A, 16, 16); assert.ok(M.maxGap(M.look(same, null), A.img) < 1e-13); assert.ok(M.maxGap(M.look(M.hybrid(A, A, 8, 24), null), A.img) > 0.05);
  const loss = (H) => ['low', 'high'].map((k) => 1 - M.visible(H[k], H.mean, 60) / M.visible(H[k], H.mean, 4)), h = loss(M.hybrid(A, B, 8, 24)), b = loss(M.hybrid(A, B, 8, 24, true)); assert.ok(h[0] < 0.02 && h[1] > 0.8 && Math.max(...b) < 0.2, `${h} ${b}`);
  near(M.angle(1.9 / 0.109), 3.29, 0.01); near(30 / M.angle(1.9 / 0.109), 9.1, 0.05); near(55 / M.angle(1.9 / 0.109), 16.7, 0.05);
  near(M.crossing(D.BRADY.one.points, 50), 1.9, 0.01); near(M.crossing(D.BRADY.two.points, 50), 2.47, 0.01); near(M.between(D.BRADY.one.points, 1.9 + 1.069), 23, 2); near(M.between(D.BRADY.two.points, 2.47 + 1.094), 24, 3); // the paper prints 23% and 24%
  const r = M.reduce(A.img, 77); near(M.mean(r), M.mean(A.img), 1e-12);
});
test('chapter data follow the plan', () => { assert.equal(chapter.title, 'Spatial frequency, shading and the painter’s tricks'); assert.deepEqual(chapter.items.map((i) => i.num), ['8.1', '8.2', '8.5']); });

/* The views run without a browser: every mode, both ends of every slider, every option. */
function mount(viz, W = 600) {
  const controls = [], reads = [], legends = []; let draw; const el = () => ({ hidden: false, style: {} });
  const stage = (o) => { const S = { el: el(), W, H: o.height, view: { x: o.x, y: o.y }, X: (x) => x, Y: (y) => y, setView: (x, y) => { S.view = { x, y }; }, clip: (f) => f(), handle: (x, y, h) => { const H = { visible: true, set: (a, b) => { [H.x, H.y] = h.constrain(a, b); } }; H.set(x, y); return H; } };
    const px = new Proxy(S, { set: (t, k, x) => ((t[k] = x), true), get: (t, k) => (k in t ? t[k] : k === 'ctx' ? undefined : (...a) => { for (const z of a) if (typeof z === 'number') assert.ok(Number.isFinite(z), `${String(k)} got ${z}`); if (k === 'dot' && o.gutter) assert.ok(a[0] >= t.view.x[0] && a[0] <= t.view.x[1] && a[1] >= t.view.y[0] && a[1] <= t.view.y[1], `dot off the panel ${a[0]} ${a[1]} in "${o.title}"`); return px; }) }); return px; };
  const make = (type, label, value, more) => { const c = { type, label, value, el: el(), set(x) { if (this.value !== x) { this.value = x; more.onChange?.(x); } }, ...more }; controls.push(c); return c; };
  const v = { stage, color: () => '#000', sci: (x, d) => { const [m, e] = x.toExponential(d - 1).split('e'); return `${m}\\times10^{${+e}}`; }, select: (l, o, x, q = {}) => make('select', l, x, { ...q, options: o.map((z) => z.value ?? z) }), slider: (l, min, max, x, q = {}) => make('slider', l, x, { ...q, min, max }), toggle: (l, x, q = {}) => make('toggle', l, x, q), button: () => ({ hidden: false }), legend: (l) => legends.push(l), render: (f) => { draw = f; }, readout: (f) => reads.push(f) };
  viz(v); assert.equal(reads.length, 1); const plainText = (t) => t.replace(/\$[^$]*\$/g, 'xxxxxxx').replace(/\*\*/g, '');
  const run = () => { draw(); const t = reads[0](); assert.ok(t.length > 40 && !/NaN|undefined|Infinity|null|\de[-+]\d/.test(t), t); assert.ok(t.split('\n').length <= 3 && plainText(t).length <= 285, `${plainText(t).length}: ${t}`); return t; };
  return { controls, run, set: (label, x) => { const c = controls.find((q) => q.label.startsWith(label)); assert.ok(c, label); c.set(x); } };
}
for (const [name, viz] of Object.entries(V)) test(`${name}: readable at the ends of every control`, () => {
  const { controls, run } = mount(viz), [mode, ...rest] = controls;
  for (const m of mode.options) { mode.value = m; run(); const seen = rest.filter((c) => !c.el.hidden); for (const c of seen) { const old = seen.map((q) => q.value); for (const x of c.type === 'slider' ? [c.min, c.max] : c.type === 'toggle' ? [true, false] : c.options) { c.set(x); run(); } seen.forEach((q, i) => { q.value = old[i]; }); } }
});
test('readouts say the right thing in special states', () => {
  let a = mount(V.gratingsViz); a.set('inner', 0); a.set('outer', 14); a.set('keep', 'rest'); assert.match(a.run(), /32,769 of 32,769[^]*\*\*100%[^]*an even grey is left/); a.set('keep', 'whole'); a.set('shuffle', true); a.run(); a.set('outer', 1); assert.equal(a.controls.find((c) => c.label.startsWith('inner')).value, 0);
  a.set('show', 'sum'); a.set('number', M.GRATINGS); assert.match(a.run(), /All gratings together are the painting/); a.set('number', 1); assert.match(a.run(), /^One grating/); a.set('show', 'swap'); a.set('amplitudes', 'portrait'); assert.match(a.run(), /this is that painting/); a.set('phases replaced', 100); assert.match(a.run(), /No phase is left/);
  a = mount(V.blurViz); assert.match(a.run(), /same picture/); a.set('width', 1); assert.match(a.run(), /too coarsely/); a.set('neighbours', 'mirror'); assert.match(a.run(), /two ways differ/); a.set('neighbours', 'grow'); assert.match(a.run(), /No single factor/);
  a.set('width', 1); a.set('neighbours', 'wrap'); assert.match(a.run(), /σ = 1 pixel:/); a.set('show', 'star'); a.set('pixels on', 1); assert.match(a.run(), /^Disc 3 pixels wide \(same as the square\)/); a.set('pixels on', 2); assert.doesNotMatch(a.run(), /same as the square/); a.set('pixels on', 6); assert.match(a.run(), /changed places/); a.set('radius', 124); assert.match(a.run(), /Light stays light/); a.set('average over ', 'gauss'); assert.match(a.run(), /no stripes swap/); a.set('show', 'undo'); assert.match(a.run(), /This is the best limit/); a.set('undo up', 95); assert.match(a.run(), /made it worse/);
  a = mount(V.hybridViz); a.set('viewing', 60); assert.match(a.run(), /the fine part \*\*8\d%/); a.set('mix', 'blend'); assert.match(a.run(), /hardly picks one/); a.set('mix', 'twice'); assert.match(a.run(), /not the face/); a.set('fine part', 8); assert.match(a.run(), /Equal cuts/); a.set('show', 'data'); a.set('distance', 7); assert.match(a.run(), /not measured/);
});
