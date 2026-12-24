import test from 'node:test'; import assert from 'node:assert/strict'; import { statSync } from 'node:fs';
import * as M from '../content/art/ch08c.model.shared.js'; import { CHEEK, craters, face } from '../content/art/ch08c.data.shared.js'; import { light } from '../content/art/ch07c.model.shared.js'; import part from '../content/art/ch08-c.js'; import syllabus from '../content/art/syllabus.js';
import * as math from '../assets/js/viz/math.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(part.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...s) => s.forEach((x) => assert.ok(text[n].includes(x), `${n}: ${x}`));

test('plan is kept', () => { const c = syllabus.chapters.find((q) => q.n === 8); assert.deepEqual(part.items.map((i) => i.num), ['8.7', '8.8', '8.9']); for (const i of part.items) { const p = c.items.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); } assert.ok(statSync(new URL('../content/art/ch08c.data.shared.js', import.meta.url)).size < 150e3); });

test('8.7 cosine law, Oren–Nayar values, lit share, mean of a frontally lit disc', () => {
  assert.equal(M.lambert(90), 0); assert.equal(M.lambert(120), 0); near(M.lambert(60), 0.5, 1e-12);
  for (const [s, a, b] of [[0, 0.5, 0.259], [20, 0.724, 0.538], [40, 0.906, 0.764]]) [[60, a], [75, b]].forEach(([t, w]) => { const n = [Math.sin(t * M.RAD), 0, Math.cos(t * M.RAD)]; near(M.shade(n, [0, 0, 1], s) / M.shade([0, 0, 1], [0, 0, 1], s), w, 6e-4); }); says('8.7', '0.91 of the central', '0.50');
  let sum = 0, all = 0, lit = 0; const N = 400, L = M.lampAt(45, 30); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (2 * i + 1) / N - 1, y = (2 * j + 1) / N - 1, r = x * x + y * y; if (r < 1) { const n = [x, y, Math.sqrt(1 - r)]; all++; sum += M.shade(n, [0, 0, 1]); if (M.shade(n, L) > 0) lit++; } } near(sum / all, 2 / 3, 1e-3); near(lit / all, M.litShare(45), 2e-3); near(M.litShare(45), 0.8536, 1e-4);
  const ti = 40, tr = 65, dphi = 35, R = M.RAD, n = [Math.sin(tr * R), 0, Math.cos(tr * R)], t1 = [-Math.cos(tr * R), 0, Math.sin(tr * R)], Ls = [0, 1, 2].map((k) => Math.cos(ti * R) * n[k] + Math.sin(ti * R) * (Math.cos(dphi * R) * t1[k] + Math.sin(dphi * R) * [0, 1, 0][k])), { A, B } = M.roughness(30); near(M.shade(n, Ls, 30), Math.cos(ti * R) * (A + B * Math.cos(dphi * R) * Math.sin(tr * R) * Math.tan(ti * R)), 1e-12); // a skew direction, from the printed formula
});
test('8.7 ball: a dark band needs a second light with a direction', () => {
  for (let g = 0; g <= 150; g += 5) { for (const fill of ['none', 'even']) assert.equal(M.ballCut({ g, a: 10, fill, f: 0.2 }).band, false, `${fill} ${g}`); const z = M.ballCut({ g, a: 10, fill: 'far', f: 0.2 }); if (g >= 30) { assert.ok(z.band, `far ${g}`); assert.ok(z.low.x > -1 && z.low.sum < z.rim.sum); } near(z.edge, g ? -Math.cos(g * M.RAD) : -1, 1e-12); }
  for (const fill of ['none', 'even', 'far']) for (const sigma of [0, 20, 40]) for (let g = 0; g <= 150; g += 2) assert.ok(M.ballCut({ g, a: 0, fill, f: 0.3, gloss: true, sigma }).top.sum <= 1.55 + 1e-9); /* the chart and white end at 1.6 */ const rim = (g, s) => M.ballCut({ g, a: 0, sigma: s }).pts.at(-1).main; near(rim(60, 0), 0.866, 5e-4); near(rim(60, 40), 0.798, 5e-4); near(rim(30, 40), 0.68, 5e-4); near(rim(90, 40), 0.702, 5e-4); const e = M.ballCut({ g: 90, a: 0, fill: 'even', f: 0.1 }); near(e.top.sum / e.low.sum, 11, 1e-3); near(Math.log2(11), 3.46, 0.005);
});
test('8.7 cheek: samples agree with the shipped picture; many lamps fit', () => {
  const p = face(); assert.equal(p.length, 120000); const L = (x, y) => { const i = 3 * (y * 200 + x); return 0.2126 * light(p[i]) + 0.7152 * light(p[i + 1]) + 0.0722 * light(p[i + 2]); }; CHEEK.y.forEach((y, i) => { const cx = (CHEEK.first + 10 * i - 880) / 4; let s = 0, n = 0; for (let q = 100; q < 106; q++) for (let r = Math.round(cx - 1.25); r < cx + 1.25; r++) { s += L(r, q); n++; } near(s / n, y, 0.03, String(i)); });
  const xs = CHEEK.y.map((_, i) => (CHEEK.first + 10 * i - M.FACE.centre) / M.FACE.half); near(M.line(xs, CHEEK.y).rms, 0.0328, 1e-4); const r = [0.3, 0.6, 1, 1.5, 2].map((q) => M.bestLamp(xs, CHEEK.y, q)); near(r[2].rms, 0.027, 5e-4); near(r[0].rms, 0.0295, 5e-4); near(r[4].rms, 0.0197, 5e-4); assert.ok(r[0].l - r[4].l > 45); says('8.7', '0.033', '0.027'); near(M.FACE.half * M.FACE.mm, 57, 0.5);
  for (const b of r) for (let k = 0; k < 40; k++) { const A = Math.abs(Math.sin(k)) * 2, F = Math.abs(Math.cos(3 * k)) * 0.3; let e = 0; b.m.forEach((u, i) => { e += (A * u + F - CHEEK.y[i]) ** 2; }); assert.ok(Math.sqrt(e / 31) >= b.rms - 1e-12); }
});

test('8.8 the two stories give one picture until shadows fall', () => {
  near(M.NOSHADOW, 0.839, 1e-3); says('8.8', 'above 0.84'); for (const s of [0.2, 0.6, 0.8]) { const a = M.tile(1, s, 1), b = M.tile(-1, s, -1); assert.equal(M.largest(a, b), 0); assert.ok(Math.min(...a) > 0); assert.ok(M.largest(a, M.tile(-1, s, 1)) > 0.2); } assert.ok(M.largest(M.tile(1, 1.2, 1), M.tile(-1, 1.2, -1)) > 0.3);
  let steep = 0; for (let r = 0; r < 1; r += 1e-3) steep = Math.max(steep, Math.abs(M.relief(r + 1e-6, 0.7) - M.relief(r, 0.7)) / 1e-6); near(steep, 0.7, 1e-3);
  const big = M.tile(1, 1.6, 1), n = 96; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r = Math.hypot(i + 0.5 - n / 2, j + 0.5 - n / 2) / (n / 2); if (r > 1.42 / 1.5) near(big[j * n + i], Math.cos(50 * M.RAD), 1e-6, 'shadow leaves the tile'); }
});
test('8.8 answers, chance, vector sum', () => {
  const yes = M.DIRS.map((d) => (Math.cos((d + 20) * M.RAD) > 0 ? 1 : -1)), z = M.tally(yes); near(z.length, 2 / Math.sin(Math.PI / 16), 1e-9); assert.equal(z.agree, 16); near(M.chance(z.length), 16 / 65536, 1e-12); assert.equal(M.chance(0), 1); assert.equal(M.tally(Array(16).fill(1)).angle, null);
  for (const L of [3, 6]) { let c = 0; for (let b = 0; b < 65536; b++) { let x = 0, y = 0; for (let i = 0; i < 16; i++) { const a = b & (1 << i) ? 1 : -1; x += a * Math.sin(i * 22.5 * M.RAD); y += a * Math.cos(i * 22.5 * M.RAD); } if (Math.hypot(x, y) >= L - 1e-9) c++; } near(M.chance(L), c / 65536, 1e-12); }
  near(M.heard(0, 90, 0.13).angle, 82.6, 0.05); near(M.heard(0, 90, 1.1).angle, 42.3, 0.05); assert.equal(M.heard(0, 180, 1).angle, null); assert.equal(craters().length, 65536);
});

test('8.9 disparity, steps, floor, votes', () => {
  near(M.disparity(5, 5, 0.065) / M.ARCMIN, 22.35, 0.01); const w = 10 * M.ARCSEC; near(M.squareLaw(1, 0.065, w), 0.000746, 1e-6); near(M.smallestStep(10, 0.065, w), 0.0752, 2e-4); near(M.smallestStep(100, 0.065, w), 8.06, 0.01); near(M.reach(0.065, w), 1341, 1); assert.ok(M.reach(0.075, 2 * M.ARCSEC) < 1e4); assert.equal(M.smallestStep(1400, 0.065, w), Infinity); for (const D of [0.5, 20, 900]) near(M.disparity(D, M.smallestStep(D, 0.065, w), 0.065) / w, 1, 1e-9);
  for (const [D, b, a] of [[2, 38.7, 11.1], [4, 21.8, 6.6], [8, 11.3, 3.5], [16, 5.7, 1.8]]) { const t = M.tileAngles(D); near(t.below, b, 0.05); near(t.across, a, 0.051); }
  const on = { eyes: true, head: true, focus: true }, z = M.votes(1, 5, on); near(Object.values(z.share).reduce((a, b) => a + b), 1, 1e-12); near(M.votes(z.even, 5, on).share.picture, 0.5, 1e-9); near(z.even, 58.8, 0.05); assert.equal(M.votes(1, 5, {}).depth, 5); near(M.votes(1, 5, { focus: true }).even, 2.887, 1e-3);
});

test('readouts: every combination of the ends is short, finite and in words', async () => {
  const V = await import('../content/art/ch08c.viz.js'); let count = 0;
  for (const [name, viz] of Object.entries(V)) {
    const ctl = [], buttons = []; let draw, read, legend; const st = () => new Proxy({ el: { style: {} } }, { get: (t, k) => (k in t ? t[k] : ['ctx', 'bounds', 'W'].includes(k) ? undefined : k === 'handle' ? () => ({ set() {} }) : k === 'clip' ? (f) => f() : () => null) }), mk = (o) => (ctl.push({ el: {}, set(x) { this.value = x; }, ...o }), ctl.at(-1));
    viz({ stage: st, select: (l, o, v) => mk({ l, value: v, all: o.map((q) => q.value ?? q) }), slider: (l, a, b, v) => mk({ l, value: v, all: [v, a, b, (a + b) / 2].map((x) => (b - a >= 25 ? Math.round(x * 100) / 100 : x)) }), toggle: (l, v) => mk({ l, value: v, all: [false, true] }), button: (l, f) => { const b = { hidden: false, f, l }; buttons.push(b); return b; }, rng: math.rng, onCleanup() {}, shareState() {}, invalidate() {}, legend: (x) => (legend = x), render: (f) => (draw = f), readout: (f) => (read = f), color: () => '', ramp: () => [0, 0, 0], rgb: () => [0, 0, 0] });
    const look = (why) => { draw(); const s = read(); count++; assert.ok(s && !/NaN|undefined|Infinity|null|\b1 (bumps|dents)/.test(s), `${name} ${why}: ${s}`); assert.ok(s.replace(/\*\*/g, '').length <= 330, `${name} ${why} ${s.length}: ${s}`); assert.ok(legend.length && legend.every((r) => Array.isArray(r))); };
    const mode = ctl[0]; for (const m of mode.all) { mode.value = m; look(m); const live = ctl.slice(1).filter((c) => !c.el.hidden), keep = live.map((c) => c.value); live.forEach((c, i) => live.forEach((d, j) => { if (j <= i) return; for (const x of c.all) for (const y of d.all) { c.value = x; d.value = y; look(`${m} ${c.l}=${x} ${d.l}=${y}`); } c.value = keep[i]; d.value = keep[j]; })); live.forEach((c, i) => { c.value = keep[i]; }); for (const b of buttons.filter((q) => !q.hidden)) for (let k = 0; k < 17; k++) { b.f(); look(`${m} ${b.l}`); } }
  }
  assert.ok(count > 500, String(count));
});

/** A view without a browser: set(label, value), press(label), and the readout. */
async function page(name) {
  const V = await import('../content/art/ch08c.viz.js'), ctl = new Map(), press = new Map(); let draw, read; const mk = (l, value) => { const c = { el: {}, value, set(x) { this.value = x; } }; ctl.set(l, c); return c; };
  const st = () => new Proxy({ el: { style: {} } }, { get: (t, k) => (k in t ? t[k] : ['ctx', 'bounds', 'W'].includes(k) ? undefined : k === 'handle' ? () => ({ set() {} }) : k === 'clip' ? (f) => f() : () => null) });
  V[name]({ stage: st, select: (l, o, v) => mk(l, v), slider: (l, a, b, v) => mk(l, v), toggle: mk, button: (l, f) => { press.set(l, f); return {}; }, rng: math.rng, onCleanup() {}, shareState() {}, invalidate() {}, legend() {}, render: (f) => (draw = f), readout: (f) => (read = f), color: () => '', ramp: () => [0, 0, 0], rgb: () => [0, 0, 0] });
  return (set = {}, button) => { for (const [l, x] of Object.entries(set)) { assert.ok(ctl.has(l), l); ctl.get(l).value = x; } if (button) press.get(button)(); draw(); return read(); };
}
test('sentences follow the numbers', async () => {
  const c = await page('cosineViz'), R = 'roughness (° spread of slopes)', G = 'lamp, away from you (°)';
  assert.match(c({ show: 'ball', [R]: 40 }), /lowers its light from 0\.87 to 0\.80/); assert.match(c({ [G]: 30 }), /raises its light from 0\.50 to 0\.68/); assert.match(c({ [G]: 90 }), /lowers its light from 1\.00 to 0\.70/); assert.match(c({ [G]: 5 }), /reaches \*\*99\.8%/); assert.match(c({ [G]: 1 }), /more than 99\.9%/);
  const place = 'your place, from the normal (°)'; assert.match(c({ show: 'board', 'board turned from the light (°)': 50, [place]: 20 }), /stays \*\*0\.643/); assert.match(c({ polished: true, [place]: -50 }), /adds 0\.500/); // the caption, in order
  const a = await page('aboveViz'); a({ show: 'you' }); for (let k = 0; k < 3; k++) assert.match(a({}, 'Let a made-up observer answer'), /Average direction .* answers agree with it/);
  const d = await page('depthViz'); const s = d({ show: 'vote', 'picture hangs at (m)': 100, 'depth shown in it (m)': 0.2, 'close one eye': true, 'hold the head still': true }); assert.match(s, /more than 99\.9%/); assert.ok(!s.includes('100.0%'));
});
