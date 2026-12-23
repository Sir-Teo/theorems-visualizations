import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/psych/ch07b.model.shared.js'; import * as D from '../content/psych/ch07b.data.shared.js'; import * as V from '../content/psych/ch07b.viz.js'; import chapter from '../content/psych/ch07-b.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));

test('7.4: crossing, average and the published slow model', () => {
  const A = { th: -20, s: 1, c: 1 }, B = { th: -60, s: 0.3, c: 1 }, v = M.crossing(A, B); near(v[0], 1.188, 0.001); near(v[1], 0.339, 0.001); assert.ok(M.average(A, B)[1] < 0); assert.equal(M.crossing({ th: 10, s: 1 }, { th: -170, s: 1 }), null); for (const g of [A, B]) { const n = M.unit(g.th); near(n[0] * v[0] + n[1] * v[1], g.s, 1e-12); }
  // values recomputed by the checker of the facts, r = 0.01
  [[0.05, 0.2], [0.1, 0.5], [0.2, 0.8], [0.4, 0.94], [1, 0.99]].forEach(([c, s]) => near(M.slow([{ th: 0, s: 1, c }]).v[0], s, 0.005)); const II = (c) => [48.2, 70.5].map((th) => ({ th, s: Math.cos((th * Math.PI) / 180), c }));
  [[0.05, 53.9], [0.1, 49.2], [0.2, 35.6], [0.4, 15.8], [0.8, 4.7], [1, 3.1]].forEach(([c, d]) => near(M.heading(M.slow(II(c)).v), d, 0.06)); near(M.heading(M.average(...II(1))), 55.6, 0.06);
  // limits: high contrast → crossing, low contrast → direction of the average; peak of the belief is the best guess
  const hi = M.slow([{ ...A, c: 1e3 }, { ...B, c: 1e3 }]).v; near(hi[0], v[0], 1e-4); const lo = M.slow([{ ...A, c: 1e-3 }, { ...B, c: 1e-3 }]).v; near(M.heading(lo), M.heading(M.average(A, B)), 0.02); const m = M.slow([A, B]); assert.equal(M.belief(m, ...m.v), 1); assert.ok(M.belief(m, m.v[0] + 0.1, m.v[1]) < 1);
  // the belief is prior times likelihood: compare log ratios computed from scratch
  const L = (x, y) => -0.5 * ([A, B].reduce((s, g) => { const n = M.unit(g.th); return s + (g.c * (n[0] * x + n[1] * y - g.s)) ** 2; }, 0) / M.RATIO + x * x + y * y); near(Math.log(M.belief(m, 0.9, 0.5) / M.belief(m, 1, 0.2)), L(0.9, 0.5) - L(1, 0.2), 1e-9);
});
test('7.4: the four judged directions', () => {
  near(M.averageRule(10), 25, 0.6); near(M.averageRule(40), 21.5, 0.5); near(M.misfit(() => 0), 10, 0.05); near(M.misfit(M.averageRule), 15.5, 0.06); near(M.misfit(M.slowRule(0.51)), 0.8, 0.05); assert.ok(M.misfit(M.slowRule(0.4)) > 1 && M.misfit(M.slowRule(0.65)) > 1);
});
test('7.4: films behind the window', () => {
  const us = [-1, -0.5, 0, 0.35, 1].map((x) => [0.4, x]), closed = M.filmMap([0.4, 0.35], 1.5, false, us); assert.ok(Math.max(...closed) < 1e-9, 'long bars: identical for every slip'); const dots = M.filmMap([0.4, 0.35], 1.5, true, us); near(dots[3], 0, 1e-12); assert.ok(dots[0] > 0.2 && dots[2] > 0.2 && dots[4] > 0.2); const ends = M.filmMap([0.4, 0.35], 4, false, us); assert.ok(ends[0] > 0.1 && ends[3] < 1e-12); assert.ok(M.filmMap([0.4, 0.35], 1.5, false, [[0.5, 0.35]])[0] > 0.05);
  // more sample points do not change the map
  near(M.filmMap([0.4, 0.35], 1.5, true, us, 60)[2], M.filmMap([0.4, 0.35], 1.5, true, us, 3000)[2], 0.06);
});
test('7.4: the range of equal films is the geometric one, and the film played obeys it', () => {
  const S = Array.from({ length: 41 }, (_, i) => -1 + i / 20); for (const q of [-0.5, 0, 0.35, 0.5]) for (let j = 15; j <= 40; j++) { const R = j / 10, D = M.slips([0.4, q], R, S), same = S.filter((_, i) => D[i] < 0.01), far = R + (M.CLIP / 2) * Math.abs(q);
    if (far <= M.HALF + 1e-9) { const u = Math.min(1, Math.floor((20 * (M.HALF - R)) / (M.CLIP / 2) + 1e-6) / 20); near(same[0], -u, 1e-9, `R ${R} q ${q}`); near(same.at(-1), u, 1e-9); } else { assert.equal(same.length, 1, `ends show at ${R}, ${q}: one speed only`); near(same[0], q, 1e-9); } }
  const a = M.slips([0.4, 0.35], 2.5, S), b = M.filmMap([0.4, 0.35], 2.5, false, S.map((s) => [0.4, s]), 2000); a.forEach((x, i) => near(x, b[i], 1e-9)); for (const n of [2000, 8000]) assert.equal(M.slips([0.4, 0.35], 2.5, S, n).filter((x) => x < 0.01).length, 23);
  const g = [-1, -0.2, 0.4, 2.1]; for (const dots of [false, true]) { const A = M.filmGrid([0.4, 0.35], 3, dots, g, g), B = M.filmMap([0.4, 0.35], 3, dots, g.flatMap((s) => g.map((p) => [p, s])), 60); A.forEach((x, i) => near(x, B[i], 1e-9)); }
  // no second valley on the chart: a wrong speed across the bars never looks right because of the moments sampled
  const c = Array.from({ length: 47 }, (_, i) => -2.3 + i / 10); for (const p of [0, 0.4, 0.6]) M.filmGrid([p, 0.3], 1.5, false, c, c).forEach((x, i) => { if (Math.abs(c[i % 47] - p) > 0.25) assert.ok(x > 0.35, `${p}, ${c[i % 47]}: ${x}`); });
});
test('7.4: bar ends, counted', () => {
  for (const [a, th] of [[3, 45], [1, 20], [5, 80], [2, 63]]) { const P = M.pole(a, th), [nx, ny] = M.unit(th); let long = 0, short = 0; const K = 4000; // average over many positions of the bars
    for (let k = 0; k < K; k++) for (let j = -9; j <= 9; j++) { const p = j + k / K; for (const y of [-P.W / 2, P.W / 2]) if (Math.abs((p - y * ny) / nx) <= P.L / 2) long++; for (const x of [-P.L / 2, P.L / 2]) if (Math.abs((p - x * nx) / ny) <= P.W / 2) short++; }
    near(long / K, P.long, 0.01); near(short / K, P.short, 0.01); near(P.ratio, long / short, 0.02); near(M.heading([P.long * P.fast[0], P.short * P.fast[1]]), P.mean, 1e-9, 'average over ends is the diagonal'); near(P.L * P.W, 20, 1e-9); }
});
test('7.5: the walker', () => {
  assert.equal(M.JOINTS.length, 12); for (const r of Object.values(D.WALKER)) { assert.equal(r.length, 3); r.forEach((a) => { assert.equal(a.length, 9); assert.ok(a.every(Number.isFinite)); }); }
  // right-handed: with x forward and z up, the left side has the larger y; left and right limbs are equally long
  for (const j of ['shoulder', 'hip', 'ankle', 'wrist']) assert.ok(M.joint(`L_${j}`, 0.3)[1] > M.joint(`R_${j}`, 0.3)[1], j); const len = (s, a, b) => { let d = 0; for (let k = 0; k < 50; k++) d += Math.hypot(...M.joint(`${s}_${a}`, k / 50).map((x, i) => x - M.joint(`${s}_${b}`, k / 50)[i])) / 50; return d; }; for (const [a, b] of [['shoulder', 'elbow'], ['hip', 'knee'], ['knee', 'ankle']]) near(len('L', a, b), len('R', a, b), 0.015); near(len('L', 'hip', 'knee'), 0.37, 0.01);
  // legs in opposite phase, and the stance foot goes back at walking speed
  let c = 0; for (let k = 0; k < 40; k++) c += M.joint('L_ankle', k / 40)[0] * M.joint('R_ankle', k / 40)[0]; assert.ok(c < 0); const sp = Array.from({ length: 200 }, (_, k) => (M.joint('L_ankle', (k + 1) / 200)[0] - M.joint('L_ankle', k / 200)[0]) / (D.CYCLE / 200)).sort((a, b) => a - b); near(-sp[40], D.SPEED, 0.25, 'stance speed');
  const mix = M.shifts(3), o = (x) => ({ turn: 0, down: false, places: 0, times: 0, mix, ...x }); near(100 * M.stiffness(o()), 1.1, 0.05); near(100 * M.stiffness(o({ turn: 90 })), 8.7, 0.06); says('7.5', '1.1%', '8.7%', '1.33 m/s', '1.01 s');
  for (let s = 1; s < 40; s++) { const mix = M.shifts(s); assert.ok(M.stiffness(o({ mix, places: 0.4 })) > 0.04); assert.ok(M.stiffness(o({ mix, times: 1 })) > 0.04); assert.equal(M.facing(o({ mix, places: 0.6, times: 1 })).says, 'right'); assert.equal(M.facing(o({ mix, places: 0.6, times: 1, turn: 180 })).says, 'left'); assert.equal(M.facing(o({ mix, times: 1, down: true })).says, 'left'); }
  assert.equal(M.facing(o({ turn: 90 })).says, 'none'); for (let a = 0; a <= 180; a += 5) if (a !== 90) assert.equal(M.facing(o({ turn: a })).says, a < 90 ? 'right' : 'left', a);
});
test('7.5: published percentages', () => {
  D.LIGHTS.forEach((x) => { const a = x.by.filter((y) => y != null); near(a.reduce((p, q) => p + q, 0) / a.length, x.mean, 0.76, x.name); }); assert.equal(Math.max(...D.LIGHTS.map((x) => Math.max(...x.by) - Math.min(...x.by.filter((y) => y != null)))), 25); assert.deepEqual([D.LIGHTS[0].mean, D.LIGHTS[6].mean], [54, 70]); near([32, 67, 64, 62, 73, 81].reduce((a, b) => a + b) / 6, 63, 0.3); says('7.5', '66%', '71%', '79%', '32%', '25 points');
});
test('7.6: sampled wheel', () => {
  [[1.4, 1.4], [1.6, -1.4], [2.9, -0.1], [3, 0], [3.1, 0.1], [2.6, -0.4]].forEach(([R, s]) => near(M.alias(R, 8, 24).seen, s, 1e-9)); assert.ok(M.alias(1.5, 8, 24).tie && !M.alias(1.45, 8, 24).tie);
  // the seen speed gives exactly the same set of spokes in every picture
  for (const [R, N, F] of [[2.6, 8, 24], [5.35, 5, 13], [0.7, 16, 60]]) { const a = M.alias(R, N, F); for (let k = 0; k < 30; k++) { const d = (N * (R - a.seen) * k) / F; near(d, Math.round(d), 1e-9); } assert.ok(Math.abs(a.seen) <= F / N / 2 + 1e-9); }
  // contrast after an exposure, against direct averaging
  for (const [x, e] of [[0.87, 0.6], [2, 0.5], [0.3, 1]]) { let c = 0, s = 0; for (let i = 0; i < 4000; i++) { const u = 2 * Math.PI * x * e * ((i + 0.5) / 4000); c += Math.cos(u) / 4000; s += Math.sin(u) / 4000; } near(M.sharp(x, e), Math.hypot(c, s), 1e-6); }
  // a sampler turns 10 per second around exactly for rates between 10 and 20
  for (let F = 5; F <= 30; F += 0.5) { const s = M.seenRate(10, F); if (F > 10 && F < 20) assert.ok(s < 0, F); if (F > 20) assert.ok(s > 0); }
});
test('7.6: made-up record', () => {
  let rev = 0, both = 0, n = 0; for (let s = 1; s <= 400; s++) { const a = M.timeline(s, 0.15), b = M.timeline(s + 20011, 0.15); rev += M.total(a); both += M.overlap(a, b); n += a.length; assert.ok(a.length); for (let i = 1; i < a.length; i++) assert.ok(a[i][0] > a[i - 1][1]); assert.equal(M.alone(a, a), 0); near(M.overlap(a, a), M.total(a), 1e-9); }
  near(rev / 400 / 120, 0.15, 0.012); near(both / rev, 0.15, 0.02, 'independent records overlap by the share'); near(rev / n, 2, 0.1);
  // drawn independently, most reversals are alone over the whole range of the slider
  for (const p of [0.05, 0.1, 0.2]) { let lone = 0, all = 0; for (let s = 1; s <= 400; s++) { const a = M.timeline(s, p); lone += M.alone(a, M.timeline(s + 20011, p)); all += a.length; } assert.ok(lone / all > 0.6, `${p}: ${lone / all}`); }
});

/* ── the views without a browser ── */
function mount(viz, W = 400, log = null) {
  const ctl = {}, stages = []; let legend, draw, read, opts, still = 0; const c = (l, x, extra = {}) => (ctl[l] = { value: x, el: {}, ...extra });
  const stage = (o) => { const s = { o, width: W, X: (x) => x, Y: (y) => y, el: { style: {} }, view: { x: o.x, y: o.y }, pts: [], ctx: new Proxy({}, { get: () => () => {}, set: () => true }), setView: (x, y) => { s.view = { x, y }; }, dot: (x, y) => s.pts.push([x, y]), clip: (f) => f(), heat: (f) => { for (let i = 0; i < 5; i++) assert.ok(Number.isFinite(f(s.view.x[0] + (i / 4) * (s.view.x[1] - s.view.x[0]), 0.3))); }, get bounds() { return s.view; } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { log?.push([o.title, k, a]); for (const z of a.flat(3)) if (typeof z === 'number') assert.ok(Number.isFinite(z), `${String(k)} in ${o.title}`); }) }); };
  viz({ stage, playing: false, select: (l, o, x) => c(l, x), slider: (l, a, b, x) => c(l, x, { a, b }), toggle: (l, x) => c(l, x), button: () => ({}), shareState() {}, legend: (l) => { legend = l; }, animate: (f, o) => { draw = f; opts = o; still = o.still; }, readout: (f) => { read = f; }, invalidate() {}, onCleanup() {}, fmt: (x) => String(x), fix: (x, d) => x.toFixed(d) });
  const go = (set = {}, t = still) => { for (const [k, x] of Object.entries(set)) { assert.ok(ctl[k], k); ctl[k].value = x; } stages.forEach((s) => { s.pts.length = 0; }); draw(t); const r = read(); assert.ok(!/NaN|undefined|Infinity|−0(\.0+)?(?![.\d])/.test(r), r); for (const s of stages) if (s.el.style.display !== 'none' && s.o.axes === 'box') for (const [x, y] of s.pts) assert.ok(x >= s.view.x[0] - 1e-9 && x <= s.view.x[1] + 1e-9 && y >= s.view.y[0] - 1e-9 && y <= s.view.y[1] + 1e-9, `${s.o.title}: ${x}, ${y} outside ${s.view.x} ${s.view.y}`); return r; };
  assert.equal(opts.autoplay, false); assert.equal(opts.once, true); return { go, ctl, legend: () => legend.map((x) => x[1]).join('|') };
}
/** Every pair of end values of the visible sliders, at the start, middle and end of the clock. */
const ends = (m, names, extra = {}) => { for (const a of names) for (const b of names) for (const p of ['a', 'b']) for (const q of ['a', 'b']) for (const t of [0, 2.7, 8]) m.go({ ...extra, [a]: m.ctl[a][p], [b]: m.ctl[b][q] }, t); };
test('7.4 view: ends and special states', () => {
  const m = mount(V.apertureViz), S = 'hidden speed along the bars', R = 'radius of the window (bar spacings)', P = 'speed across the bars (bars per second)', d = 'paint dots on the bars'; assert.match(m.go(), /−1\.00 to 1\.00\*\*, the whole range/); assert.match(m.go({ [R]: 2.5 }), /−0\.55 to 0\.55.*faster/); assert.match(m.go({ [R]: 3 }), /Only/); assert.match(m.go({ [d]: true }), /Only a speed along the bars of \*\*0\.35/); assert.match(m.go({ [d]: false, [R]: 4 }), /Only .*0\.35.*bar ends/); assert.match(m.go({ [R]: 1.5, [S]: 0, [P]: 0 }), /nowhere/); ends(m, [S, R, P, 'direction across the bars (°)']);
  for (const x of [-0.5, 0, 0.5]) for (const p of [0, 0.6]) assert.match(m.go({ [S]: x, [P]: p, [R]: 1.5 }), /whole range/);
  const C = 'contrast given to the model'; assert.match(m.go({ show: 'two' }), /16° above right, speed 1\.24.*\n.*29° below right.*12° above right/); assert.match(m.go({ [C]: 0.03 }), /Model at contrast 0\.03: 2\d° below right/); assert.match(m.go({ plaid: 'type', [C]: 0.51 }), /24° off.*\n.*10\.0°.*15\.5°.*0\.8°/); ends(m, [C, 'angle between the gratings (°)']);
  const [a, s, b, z] = ['direction of the blue grating (°)', 'speed of the blue grating', 'direction of the purple grating (°)', 'speed of the purple grating']; m.go({ plaid: 'own', [C]: 0.5 }); ends(m, [a, s, b, z, C]); assert.match(m.go({ [a]: 20, [b]: 20, [s]: 0.5, [z]: 0.5 }), /this is one grating/); assert.match(m.go({ [z]: 0.6 }), /never cross/); assert.match(m.go({ [a]: 90, [b]: -90, [s]: 0.5, [z]: 0.5 }), /never cross/); assert.match(m.go({ [s]: 0, [z]: 0 }), /this is one grating.*\n.*no motion/); assert.match(m.go({ [a]: 20, [b]: 22, [s]: 1, [z]: 0.2 }), /outside this chart/); assert.ok(!/crossing/.test(m.legend()));
  const L = 'length ÷ width of the window', T = 'motion of the bars, from the long side (°)', A = 'your arrow: the way you see it go (° from the long side)', U = 'turn the whole display (°): 0 lying, 90 standing'; assert.match(m.go({ show: 'pole' }), /there are 3\.0 on the long.*72°.*18°/s); assert.match(m.go({ [T]: 80 }), /\*\*short\*\* sides win/); assert.match(m.go({ [L]: 1, [T]: 45 }), /square.*draw/); ends(m, [L, T, A, U]); assert.match(m.go({ [L]: 3, [T]: 45, [A]: 0, [U]: 0 }), /more ends win, and the long side/); assert.match(m.go({ [U]: 90 }), /standing window/); assert.match(m.go({ [U]: 45 }), /All four rules turn/);
});
test('7.5 view: ends and special states', () => {
  const m = mount(V.walkerViz), T = 'direction of walking (°): 0 right, 90 towards you, 180 left', X = 'scramble the places by up to (cm)', Y = 'scramble the timing by up to (% of a step cycle)', U = 'upside down'; assert.match(m.go(), /1\.1%.*rigid.*\n.*facing \*\*right\*\*. Correct\./); assert.match(m.go({ [U]: true }), /lower.*facing \*\*left\*\*. Wrong: turning/); for (let a = 0; a <= 180; a += 5) { const r = m.go({ [T]: a, [U]: false, [X]: 60, [Y]: 100 }, 1.3); if (/no left or right/.test(r)) assert.equal(a, 90); else assert.match(r, /Correct, scrambled or not/); } ends(m, [T, X, Y], { [U]: true });
  // the sentence follows from the two printed numbers
  for (const a of [0, 45, 90, 180]) for (const x of [0, 5, 60]) for (const y of [0, 5, 50, 100]) { if (!x && !y) continue; const r = m.go({ [T]: a, [U]: false, [X]: x, [Y]: y }), [, here, whole] = r.match(/\*\*([\d.]+)%\*\*.*Unscrambled, this view gives ([\d.]+)%/).map(Number); assert.equal(/not made the distances less steady/.test(r), here <= whole, r); assert.equal(/no longer keep/.test(r), here - whole >= 1 - 1e-9 && here >= 3, r); }
  assert.match(m.go({ [T]: 0, [X]: 0, [Y]: 5 }), /weak/); for (let k = 1; k <= 7; k++) { const r = m.go({ show: 'judge', 'lights that are on': k }); assert.equal(/lost/.test(r), k <= 3); assert.equal(/wrongly more/.test(r), k === 1 || k === 3); }
});
test('7.6 view: ends and special states', () => {
  const m = mount(V.wheelViz), R = 'real speed (turns per second)', N = 'number of spokes', F = 'film (pictures per second)', O = 'shutter open (% of the time between pictures)'; assert.match(m.go(), /0\.87 spoke gaps.*\*\*backwards\*\* at 0\.40.*3\.00/s); assert.match(m.go({ [R]: 3 }), /standing still/); assert.match(m.go({ [R]: 1.5 }), /either way/); assert.match(m.go({ [R]: 3, [O]: 100 }), /grey disc/); assert.match(m.go({ [R]: 2.9, 'paint one spoke': true, [O]: 10 }), /backwards\*\* at 0\.10.*painted.*forwards\*\* at 2\.90/s); ends(m, [R, N, F, O]); m.go({ [R]: 6, [N]: 16, [F]: 8 }, 12); m.go({ show: 'live' }); ends(m, [R, N, F]);
  // the boxed picture and the large wheel show the same marks all through the run
  for (let t = 0; t <= 12; t += 0.4) { const log = [], z = mount(V.wheelViz, 700, log); log.length = 0; z.go({ [R]: 2.6 }, t); const lines = (s) => log.filter((x) => x[0] === s && x[1] === 'line').map((x) => x[2]), big = lines('The same film, two pictures a second'), strip = lines('Eight pictures in a row'), box = log.find((x) => x[0] === 'Eight pictures in a row' && x[1] === 'rect')[2], cx = (box[0] + box[2]) / 2, i = Math.round(cx / 2.6 - 0.5), turn = ([a, b, c, d]) => Math.atan2(d - b, c - a); assert.equal(strip.length, 16); for (const j of [0, 1]) near(Math.cos(turn(strip[2 * i + j]) - turn(big[j])), 1, 1e-9, `t ${t}`); }
  const w = 'time seen reversed (%), made up', S = 'samples per second', K = 'finding to read'; assert.match(m.go({ show: 'light' }), /\*\*0 of them alone\*\*; 100%/); for (const account of ['one', 'each', 'rivals']) ends(m, [w, S, K], { account }); assert.match(m.go({ account: 'each', [S]: 13 }), /cannot tell them apart.*\*\*reversed\*\*/); assert.match(m.go({ [S]: 20 }), /exactly half-way/); assert.match(m.go({ [S]: 10 }), /standing still/); assert.match(m.go({ [S]: 30 }), /the true way/); for (let k = 1; k <= 7; k++) m.go({ [K]: k });
});
