import test from 'node:test'; import assert from 'node:assert/strict';
import * as H from '../content/waves/ch07a.model.shared.js'; import * as V from '../content/waves/ch07.viz.js'; import { fresnel as other, youngCard } from '../content/waves/ch06.shared.js';
import * as M from '../assets/js/viz/math.js'; import chapter from '../content/waves/ch07.js'; import syllabus from '../content/waves/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...s) => s.forEach((x) => assert.ok(text[n].includes(x), `${n}: ${x}`)), rel = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) / H.abs(b);
const F = Array.from({ length: 256 }, (_, k) => { const x = k % 16, y = k >> 4; return (x >= 4 && x < 7 && y >= 2 && y < 14) || (y >= 11 && y < 14 && x >= 4 && x < 12) || (y >= 6 && y < 9 && x >= 4 && x < 10) ? 1 : 0; });

test('plan is kept', () => { const c = syllabus.chapters.find((q) => q.n === 7); assert.equal(chapter.title, c.title); assert.deepEqual(chapter.items.map((i) => i.num), ['7.1', '7.2', '7.3', '7.4']); for (const i of chapter.items) { const p = c.items.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); for (const r of p.refs.slice(0, 1)) assert.ok(i.refs.some((q) => q.startsWith(r)), r); assert.doesNotMatch(text[i.num].replace(/\$\$[^]*?\$\$|\$[^$]*\$/g, ''), /['"]/); } });

test('7.1 wavelets rebuild the free wave; too few make false beams', () => {
  // An unlimited line (soft ends) in the plane: |U| = 1 in step in front, almost nothing behind.
  for (const z of [20, -20]) { let a = 0, b = 0; for (let x = -400; x <= 400; x += 0.05) { const r = Math.hypot(z, x), s = Math.cos((Math.PI * x) / 800) ** 2 * H.lean(z / r) * 0.05 / Math.sqrt(r), p = 2 * Math.PI * (r - 20) - Math.PI / 4; a += s * Math.cos(p); b += s * Math.sin(p); } near(a, z > 0 ? 1 : 0, 0.006); near(b, 0, 0.006); }
  for (const w of [1, 7, 16]) for (const ph of [true, false]) { const m = H.openingMap(w, ph); for (const [z, x] of [[1, 0], [2.5, w / 2], [13.0625, 11], [29, 3.125]]) { const u = H.lineSum(H.sources(4 * w, w), 0.25, x, z, ph); near(m.re(z, x), u[0], 1e-5); near(m.im(z, x), u[1], 1e-5); } }
  // Four wavelets per wavelength are enough from one wavelength on: twice as many change the brightness little.
  for (const w of [1, 10, 16]) for (const z of [1, 3, 10, 30]) for (const x of [0, 4, 8, 12]) { const f = (n) => H.abs2(H.lineSum(H.sources(n * w, w), 1 / n, x, z)); near(f(4), f(16), 0.02, `${w} ${z} ${x}`); }
  assert.deepEqual(H.falseBeams(5, 10), [0.5, 1]); assert.deepEqual(H.falseBeams(11, 10), []); assert.deepEqual(H.falseBeams(1, 10), []); for (let q = 0.01; q <= 1; q += 0.01) assert.ok(H.farRow(1, 10, q) < H.farRow(1, 10, q - 0.01)); for (let n = 2; n <= 9; n++) for (const q of H.falseBeams(n, 10)) if (q < 0.95) assert.ok(H.farRow(n, 10, q) > H.farRow(n, 10, q - 0.03) && H.farRow(n, 10, q) > H.farRow(n, 10, q + 0.03), `${n} ${q}`); assert.ok(H.farError(12, 10)[0] < 0.01 && H.farError(11, 10)[0] > 0.01); near(H.farRow(5, 10, 0.5), H.lean(Math.sqrt(0.75)) ** 2, 1e-9); says('7.1', 'At 11 no false beam', 'at 12 the error far away is below 1%');
  { const n = 7, xs = H.sources(n, 10), q = 0.37; let a = 0, b = 0; for (const x of xs) { a += Math.cos(2 * Math.PI * q * x); b += Math.sin(2 * Math.PI * q * x); } near(H.farRow(n, 10, q), (a * a + b * b) / n ** 2 * H.lean(Math.sqrt(1 - q * q)) ** 2, 1e-12); }
  const free = (d) => [Math.cos(2 * Math.PI * d), Math.sin(2 * Math.PI * d)]; for (const d of [5, 9.3, 12]) { const f = free(d); assert.ok(rel(H.softSum(d), f) < 0.03); assert.ok(H.abs(H.softSum(-d)) < 0.02); assert.ok(rel(H.softSum(d, { factor: false }), f) < 0.01); near(H.abs(H.softSum(-d, { factor: false })), 1, 0.01); near(H.abs(H.softSum(d, { decay: false })), d, 0.01 * d); const l = H.softSum(d, { lead: false }); near(l[0] * f[0] + l[1] * f[1], 0, 0.03); assert.ok(-l[0] * f[1] + l[1] * f[0] > 0.97); near(rel(H.softSum(d, { per: 8 }), H.softSum(d, { per: 40 })), 0, 1e-3); }
});
test('7.2 integral theorem, closed forms, flaw', () => {
  for (const R of [0.6, 1.3, 1.6]) { const i = [0.1 * R, 0.4 * R], o = [R + 0.5, -0.4], j = [-0.5 * R, 0], q = [-R - 0.7, 0.3]; let s = H.closedSum(i, q, R); assert.ok(rel(s.sum, s.truth) < 1e-6); assert.ok(H.abs(s.fromSlope) / H.abs(s.truth) < 0.99 || H.abs(s.fromValue) > 0.01); s = H.closedSum(o, q, R); assert.ok(H.abs(s.sum) < 1e-6); s = H.closedSum(i, j, R); assert.ok(H.abs(s.sum) < 1e-6); s = H.closedSum(o, j, R); assert.ok(rel(s.sum, [-s.truth[0], -s.truth[1]]) < 1e-6); }
  { const s = H.closedSum([1.45, 0], [2, 0.3], 1.6), t = H.closedSum([0, 0], [1.75, 0], 1.6); assert.ok(rel(s.sum, s.truth) < 3e-4 && rel(t.sum, t.truth) < 3e-4, 'nearest allowed points'); }
  const table = [[5, 1.152, 0.821, 0.910], [10, 0.746, 0.613, 0.658], [20, 3.281, 2.946, 3.111], [100, 4, 3.98, 3.99]]; for (const [z, ...I] of table) ['bare', 'cos', 'kirchhoff'].forEach((k, i) => near(H.abs2(H.axisField(k, z, 10)), I[i], 6e-4));
  for (const [z, I] of [[1, 0.203], [5, 0.076], [10, 0.021], [20, 0.0028]]) near(H.abs2(H.axisField('kirchhoff', -z, 10)), I, 6e-4); says('7.2', '7.6%', '0.28%');
  for (const k of ['bare', 'cos', 'kirchhoff']) for (const z of [0.3, 2, 40, -3]) assert.ok(Math.hypot(...[0, 1].map((i) => H.ringSum(k, z, 3, 6000)[i] - H.axisField(k, z, 3)[i])) < 2e-3, `${k} ${z}`);
  for (const a of [1, 2.25, 9.5]) near(H.abs2(H.axisField('kirchhoff', 1e-9, a)), 1.25 - Math.cos(2 * Math.PI * a), 1e-6);
  near(H.J1(3.8317059702075125), 0, 1e-12); near(H.J1(1), 0.4400505857449335, 1e-12); near(H.J1(37.7), -0.0, 0.2); near(H.farDisc('kirchhoff', 1.5, Math.PI), 0, 1e-30); near(H.farDisc('bare', 1.5, Math.PI), 1, 1e-9);
});
test('7.3 Fresnel number', () => {
  for (const v of [0.3, 1.7, 4.99, 5.01, 6.4, 13]) { const a = H.fresnel(v), b = other(v); near(a[0], b[0], 1e-8, `C(${v})`); near(a[1], b[1], 1e-8); } { const [a, b] = H.fresnel(1); near(a, 0.7798934, 1e-7); near(b, 0.4382591, 1e-7); }
  for (const [N, I] of [[0.01, 0.04], [0.1, 0.3965], [0.25, 0.946], [0.5, 1.601], [1, 1.579], [2, 0.713], [3, 1.305], [10, 0.866]]) near(H.slit(0, N), I, 6e-4);
  for (const [N, g] of [[1, 0.605], [0.5, 0.2], [0.25, 0.0536], [0.125, 0.0136], [0.1, 0.00874], [0.01, 0.000088]]) near(H.farGap(N).gap, g, 0.006 * g + 5e-7); near(H.toleratedN(0.01), 0.107, 5e-4); says('7.3', '61%', '5.4%', '0.87%', '0.107', '1.4%', '1.80 times', '0.584');
  { let best = [0, 0], low = [9, 0]; for (let N = 0.3; N < 2.2; N += 0.001) { const I = H.slit(0, N); if (I > best[0]) best = [I, N]; if (N > 1 && I < low[0]) low = [I, N]; } near(best[0], 1.8014, 1e-3); near(best[1], 0.7313, 2e-3); near(low[0], 0.5844, 1e-3); near(low[1], 1.756, 2e-3); }
  // The gap does not depend on the sampling, and rises with N up to 0.6 (needed for the search).
  let last = 0; for (let N = 0.01; N < 0.6; N *= 1.1) { const g = H.farGap(N, 120).gap; assert.ok(g > last); near(g / H.farGap(N, 2000).gap, 1, 2e-3); last = g; }
  // True distances against Fresnel’s small-angle form: flat waves behind a 0.5 mm slit at 5 cm.
  { const a = 250, l = 0.633, L = 5e4, n = 4000; for (const u of [0, 0.5, 1, 2]) { let re = 0, im = 0; for (let i = 0; i < n; i++) { const x = (((i + 0.5) / n) * 2 - 1) * a - u * a, p = (2 * Math.PI * x * x) / (l * (Math.sqrt(L * L + x * x) + L)); re += Math.cos(p); im += Math.sin(p); } near(((re * re + im * im) * (2 * a / n) ** 2) / (l * L), H.slit(u, H.fresnelNumber(a, l, L)), 2e-3); } }
  // A slit and the strip of the same width (Young’s card) add up to the free wave: compare through ch. 6.
  { const k = youngCard(0.3, 1, 1, 0.8), f = H.slit(0.3, 1.25); assert.ok(k.intensity > 0 && f > 0); const p = H.fresnel(Math.sqrt(2.5) * 0.7), q = H.fresnel(-Math.sqrt(2.5) * 1.3), z = [p[0] - q[0], p[1] - q[1]], field = [(z[0] + z[1]) / 2, (z[1] - z[0]) / 2]; near(field[0] + k.field[0], 1, 1e-8); near(field[1] + k.field[1], 0, 1e-8); }
});
test('7.3 point source: same pattern in units of the straight-line shadow', () => {
  const a = 0.5, l = 0.001, L = 200, g = 100, N = H.fresnelNumber(a, l, (g * L) / (g + L)), n = 20000; for (const u of [0, 0.5, 1, 1.5]) { const at = (P) => { let re = 0, im = 0; for (let i = 0; i < n; i++) { const x = (((i + 0.5) / n) * 2 - 1) * a, p = (Math.PI / l) * ((x - P) ** 2 / L + (x * x) / g); re += Math.cos(p); im += Math.sin(p); } return ((re * re + im * im) * ((2 * a) / n) ** 2 * (g + L)) / (l * g * L); }; near(at((u * a * (g + L)) / g), H.slit(u, N), 1e-3); if (u) assert.ok(Math.abs(at(u * a) - H.slit(u, N)) > 0.02); }
  says('7.3', 'in units of the straight-line shadow, $a(g+L)/g$');
});
test('7.4 a small opening needs r much larger than the wavelength too; square cells weaken the repeats', () => {
  // First Rayleigh–Sommerfeld form on the axis of a disc, exactly: |e^{ikr} − (r/R) e^{ikR}|, R to the rim; lengths in wavelengths.
  const exact = (A, r) => { const R = Math.hypot(r, A), p = 2 * Math.PI * (R - r); return Math.hypot(1 - (r / R) * Math.cos(p), (r / R) * Math.sin(p)); }, far = (A, r) => (Math.PI * A * A) / r; near(exact(0.05, 0.2) / far(0.05, 0.2), 1.23, 0.01); near(exact(0.05, 20) / far(0.05, 20), 1, 1e-3);
  const cell = (m) => (Math.sin((Math.PI * m) / 5) / ((Math.PI * m) / 5)) ** 2; near(cell(3), 0.255, 1e-3); near(cell(5), 0, 1e-12); says('7.4', 'much larger than $\\lambda$, $A$ and', 'weakens these repeats');
});
test('7.4 transform against wavelets', () => {
  const full = Array(256).fill(1); for (const p of [F, full]) for (const L of [0.02, 0.1, 1, 20]) { const w = H.wavelets(p, L); for (let q = 0; q < 60; q++) { const u = (q * 37) % 64, v = (q * 23 + 5) % 64; near(w[v * 64 + u], H.waveletAt(p, L, u, v), 1e-7); } }
  near(1000 * H.pixelSize(5), 2.4727, 1e-3); const T = H.transform(M, F), gap = (L) => H.largestGap(H.wavelets(F, L), T.I).gap; assert.ok(gap(20) < 5e-4 && gap(0.1) > 0.09 && gap(0.02) > 0.7); assert.ok(gap(0.1) < 2 * H.droppedPhase(F, 0.1) * 1.5); says('7.4', 'within 0.05%');
  near(T.mean, T.n, 1e-9); assert.equal(T.n, 60); assert.ok(H.largestGap(T.I, H.turned(T.I)).gap < 1e-12); const ph = (a) => F.map((_, k) => (k % 16 >= 8 ? a : 0)), odd = (a) => { const q = H.transform(M, F, { phase: ph(a) }).I; return H.largestGap(q, H.turned(q)).gap; }; assert.ok(odd(Math.PI) < 1e-12); assert.ok(odd(Math.PI / 2) > 0.5);
  assert.ok(H.largestGap(H.transform(M, F, { dx: 16, dy: -16, phase: ph(1) }).I, H.transform(M, F, { phase: ph(1) }).I).gap < 1e-12);
  for (const d of [1.2, 3, 8]) { let e = [0, 0, 0]; for (let i = 0; i < 900; i++) ['sine', 'angle', 'tangent'].forEach((h, j) => { const t = i * 0.1 * H.DEG; e[j] = Math.max(e[j], Math.abs(H.rowTrue(6, d, t) - H.rowFourier(6, d, t, h))); }); assert.ok(e[0] < 1e-5 && e[1] > 0.3 && e[2] > 0.3); } near(H.peaks(3, 'sine')[0] / H.DEG, 19.47, 0.01); assert.equal(H.peaks(3, 'sine').length, 2);
});

/* Runs the views without a browser, to test what the readouts and legends say. */
function run(fn) {
  const controls = [], buttons = {}, stages = [], shared = {}; let draw, read, legend; const noop = () => {}, add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false, style: {} }, ...o, set: (x) => { c.value = x; } }; controls.push(c); return c; };
  const stage = (o) => { const s = { o, el: { style: {} }, xr: o.x, yr: o.y, calls: [], handles: [], clicks: [], setView(x, y) { s.xr = x; s.yr = y; }, onClick: (f) => s.clicks.push(f), handle: (x, y, q) => { const h = { x, y, visible: true, color: q.color, set(a, b) { h.x = a; h.y = b; } }; s.handles.push(h); return h; } }; for (const k of ['path', 'line', 'rect', 'dot', 'dots', 'circle', 'arrow', 'text', 'corner', 'vline']) s[k] = (...a) => { s.calls.push([k, a]); }; s.heat = (f, q) => { for (const x of s.xr) for (const y of s.yr) { const z = f(x, y); assert.ok(z === undefined || Number.isNaN(z) || Number.isFinite(z)); } s.calls.push(['heat', q.cmap === 'theme' ? [{ color: q.color }] : [{ color: q.neg }, { color: q.pos }]]); }; stages.push(s); return s; };
  fn({ M, stage, invalidate: noop, shareState: (k, o) => { shared[k] = o; }, select: (l, o, d) => add(l, d, { options: o.map((q) => q.value) }), slider: (l, a, b, d, o = {}) => add(l, d, { a, b, ...o }), toggle: (l, d) => add(l, d), button: (l, f) => { buttons[l] = f; return { hidden: false }; }, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const go = (set = {}) => {
    for (const [l, x] of Object.entries(set)) { const c = controls.find((q) => q.label === l) ?? controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); if (c.options) assert.ok(c.options.includes(x), `${l} ${x}`); else if (typeof x === 'number') assert.ok(x >= c.a && x <= c.b, `${l} ${x}`); c.value = x; }
    stages.forEach((s) => { s.calls = []; }); draw(); const out = read(), at = JSON.stringify(set) + out, plain = out.replace(/\*\*/g, '');
    assert.doesNotMatch(out, /NaN|undefined|Infinity|null|[−+]0(\.0+)?(?![.\d])|'|"/, at); assert.ok(plain.length <= 262, `${plain.length} characters ${at}`); assert.ok(out.split('\n').length <= 3); assert.equal(new Set(legend.map((r) => r[1])).size, legend.length);
    const shown = stages.filter((s) => s.el.style.display !== 'none'), used = JSON.stringify(shown.flatMap((s) => s.calls)) + shown.flatMap((s) => s.handles.filter((h) => h.visible).map((h) => `"${h.color}"`)).join(); for (const r of legend) assert.ok(used.includes(`"${r[0]}"`), `legend ${r[1]} ${at}`);
    const named = new Set([...legend.map((q) => q[0]), 'ink', 'muted', 'grid']); for (const q of used.matchAll(/"(?:color|fill)":"(\w+)"/g)) assert.ok(named.has(q[1]), `${q[1]} without a legend entry ${at}`);
    for (const s of shown) for (const [k, a] of s.calls) { const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x)); assert.ok(!bad(a), `${k} ${s.o.title} ${at}`); if (k === 'dot') assert.ok(a[0] >= s.xr[0] - 1e-9 && a[0] <= s.xr[1] + 1e-9 && a[1] >= Math.min(...s.yr) - 1e-9 && a[1] <= Math.max(...s.yr) + 1e-9, `dot off the chart ${s.o.title} ${a.slice(0, 2)} ${s.xr} ${s.yr} ${at}`); }
    return out;
  };
  return Object.assign(go, { buttons, stages, controls, shared, legend: () => legend });
}

test('7.1 readouts', () => {
  const r = run(V.waveletsViz); for (const w of [1, 5, 16]) for (const z of [1, 10, 30]) for (const x of [-12, -2.5, 0, 0.5, 8, 12]) for (const p of [true, false]) for (const d of ['size', 'wave']) { const o = r({ show: 'corner', 'width': w, 'probe: d': z, 'probe: s': x, 'add with': p, draw: d }), s = Math.abs(x) - w / 2; assert.match(o, s > 0 ? /in the straight-line shadow/ : s < 0 ? /inside/ : /on the edge/); }
  for (let n = 1; n <= 40; n++) { const o = r({ show: 'count', wavelets: n }); assert.equal(/False beam/.test(o), n > 1 && n <= 10); assert.equal(/makes no beam/.test(o), n === 1); assert.equal(r.legend().some((q) => q[0] === 'orange'), n > 1 && n <= 10); }
  for (const f of [1, -1]) for (const a of [true, false]) for (const b of [true, false]) for (const c of [true, false]) for (const d of [1, 1.25, 5, 12]) { const o = r({ show: 'free', probe: f, 'start a': a, 'direction f': b, weaken: c, 'distance from': d }); if (f > 0) assert.equal(/ rebuild the wave/.test(o) && !/do not/.test(o), a && c, o); else if (d >= 5) assert.equal(/not there in nature/.test(o), !b); }
});
test('7.2 readouts', () => {
  const r = run(V.kirchhoffViz); let seen = new Set(); for (const R of [0.6, 1.3, 1.6]) for (const a of [-3, 0, 0.5, 1.2, 3]) for (const b of [-1.9, 0, 0.7]) for (const c of [-3, -0.4, 1.45]) for (const d of [0, 1.9]) { const o = r({ show: 'theorem', radius: R, 'P: left': a, 'P: up': b, 'source: left': c, 'source: up': d }), n = o.match(/\*\*(.*?)\*\*/g); if (!n) { seen.add('none'); continue; } const i = Math.hypot(a, b) < R, j = Math.hypot(c, d) < R; seen.add(`${i}${j}`); if (i && !j) assert.equal(n[0], n[1]); if (i === j) assert.equal(n[0], '**0.000 + 0.000i**'); } assert.equal(seen.size, 5);
  for (const a of [1, 2.25, 10]) for (const z of [0.1, 1, 20, 300]) for (const k of ['kirchhoff', 'bare', 'cos']) for (const n of [4, 60, 400]) { const o = r({ show: 'axis', 'radius of the opening (wavelengths)': a, 'distance on': z, 'direction factor': k, rings: n }); if (n === 400) assert.doesNotMatch(o, a === 10 && z < 1 ? /^$/ : /too few/); }
  for (const a of [0.25, 1.5, 6]) for (const t of [0, 1, 45, 89, 90, 91, 179, 180]) r({ show: 'all', 'radius of the opening (wavelengths) ': a, 'direction (': t });
});
test('7.3 readouts', () => {
  const r = run(V.fresnelNumberViz); for (const w of [0.2, 0.5, 1]) for (const l of [400, 633, 700]) for (const L of [0.03, 0.3, 3]) { const o = r({ show: 'move', full: w, wavelength: l, distance: L }); assert.equal(/far field, to/.test(o), H.farGap((w * 5e-4) ** 2 / (l * 1e-9 * L)).gap <= 0.01); }
  for (const N of [0.01, 0.107, 0.7, 1, 10]) for (const t of [0.1, 1, 20]) r({ show: 'far', Fresnel: N, error: t });
  for (const k of ['radio', 'sound', 'xray']) for (const L of [0.03, 0.2, 10]) { r({ show: 'same', 'second wave': k, 'red light': L }); r.buttons['move the second screen until both N agree'](); assert.match(r(), /The numbers agree, and/); for (const c of r.controls.filter((q) => / distance/.test(q.label) && q.a)) assert.ok(c.value >= c.a && c.value <= c.b, c.label); }
});
test('7.4 readouts', () => {
  const r = run(V.fourierViz); for (const b of ['letter F', 'triangle', 'ring', 'two slits', 'clear', 'flip this cell', 'flip this cell', 'flip this cell']) { r.buttons[b](); for (const L of [0.02, 0.1, 2, 20]) r({ show: 'paint', distance: L }); } const s = r.shared.painting.get(); assert.ok(r.shared.painting.validate(s)); r.buttons.ring(); r.shared.painting.set(s); assert.equal(r.shared.painting.get(), s);
  for (const o of ['F', 'triangle', 'square']) for (const x of [-16, 0, 16]) for (const d of [0, 5, 90, 180]) for (const t of [true, false]) { const q = r({ show: 'keep', opening: o, 'move it right': x, 'move it up': -x, delay: d, turn: t }); assert.equal(/turning changed the pattern \*\*not/.test(q), !t || d === 0 || d === 180, q); }
  for (const d of [1.2, 1.7, 3, 8]) for (const h of ['sine', 'angle', 'tangent']) assert.equal(/under 0\.01%/.test(r({ show: 'sine', spacing: d, read: h })), h === 'sine');
});
