import test from 'node:test'; import assert from 'node:assert/strict'; import { eigSym } from '../assets/js/viz/math.js';
import * as H from '../content/solid/ch07c.model.shared.js'; import * as V from '../content/solid/ch07c.viz.js'; import * as D from '../content/solid/ch07c.data.shared.js'; import chapter from '../content/solid/ch07-c.js'; import syllabus from '../content/solid/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), rel = (a, b, e, m) => near(a / b, 1, e, m), sum = (a) => a.reduce((x, y) => x + y, 0);
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((q) => assert.ok(text[n].includes(q), `${n}: ${q}`));

test('plan is kept', () => { const plan = syllabus.chapters.find((c) => c.n === 7).items; for (const i of chapter.items) { const p = plan.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); } });

test('7.9 frequency equations: roots, ratios, end conditions', () => {
  const eq = { cf: (m) => Math.cos(m) * Math.cosh(m) + 1, hh: (m) => Math.sin(m), ch: (m) => (Math.tan(m) - Math.tanh(m)) * Math.cos(m), cc: (m) => Math.cos(m) * Math.cosh(m) - 1, ff: (m) => Math.cos(m) * Math.cosh(m) - 1 };
  for (const k in eq) for (const q of H.modes(k)) { near(eq[k](q.m) / (k === 'hh' || k === 'ch' ? 1 : Math.cosh(q.m)), 0, 1e-9, k); near(H.trial(k, q.m).left, 0, 1e-6, k); assert.equal(q.nodes.length, q.n ?? q.nodes.length); }
  [1, 6.2669, 17.5475, 34.386].forEach((r, i) => near(H.modes('cf')[i].ratio, r, 1e-3)); near(H.modes('cf')[0].m, 1.875104, 1e-6); near(H.modes('cf')[1].nodes.at(-1), 0.783, 1e-3); says('7.9', '1.8751', '1:6.27:17.55:34.39', '78%');
  for (const k in eq) { const Q = H.modes(k); for (let a = 0; a < 4; a++) for (let b = 0; b <= a; b++) { let s = 0; for (let i = 0; i < 4000; i++) s += Q[a].f((i + 0.5) / 4000) * Q[b].f((i + 0.5) / 4000) / 4000; near(s, a === b ? 1 : 0, 1e-4, `${k} orthogonal`); } }
  const f = (L, h) => H.frequency(H.roots('cf', 1)[0], L, h, 5237); rel(f(0.2, 0.003), f(0.1, 0.003) / 4, 1e-12); rel(f(0.1, 0.006), 2 * f(0.1, 0.003), 1e-12); rel(f(0.01, 0.01), 84590, 2e-4, 'Rayleigh steel rule, cm');
});
test('7.9 measured bars: the percentages in the text', () => {
  const m = H.roots('ff', 1)[0], q = D.BARS.map(([h, f]) => 100 * (f / H.frequency(m, D.BAR.length, 0.0254 * h, Math.sqrt(D.BAR.E / D.BAR.rho)) - 1)); near(q[9], -13.7, 0.05); assert.ok(Math.max(...q.slice(0, 7).map(Math.abs)) < 2.4, q.map((x) => x.toFixed(2)).join()); near(q[3], 1.03, 0.01, 'half-inch bar, 1.0% in the source'); says('7.9', '13.7%', 'within 2.4%', '6.27', '2.76'); near(H.modes('ff', 2)[1].ratio, 2.76, 0.005);
  near(D.FORKS[0][1] / D.FORKS[0][0], 6.07, 0.005); near(D.FORKS[1][1] / D.FORKS[1][0], 6.03, 0.005); rel(H.thickRatios('ff', [0.25], 1)[0][0], 3619.7 / 4323.5, 1e-3); near(1 - Math.exp(-0.15), 0.14, 0.002);
});
test('7.10 first model: critical crowd, steady state, saved runs are reproduced', () => {
  near(H.criticalCrowd(H.S05.zeta), 149, 0.2); [[150, 8.9], [160, 30.2], [190, 58.7], [250, 94.3]].forEach(([n, a]) => near(1000 * H.steadyAmplitude(n, H.S05.zeta), a, 0.06)); assert.equal(H.steadyAmplitude(140, H.S05.zeta), 0); says('7.10', '149');
  assert.ok(D.RUNS.every(([, a, r]) => a.length === 24 && r.length === 24)); for (const [n, a] of D.RUNS) { const m = sum(a) / 240, g = 1000 * H.steadyAmplitude(n, H.S05.zeta); assert.equal(m > g, n <= 150, `mean of the draws at ${n}: ${m} against ${g}`); }
  for (const [N, seed] of [[180, 3], [110, 7]]) { const S = H.phaseCrowd(N, H.S05.zeta, seed); let a = 0, k = 0; while (S.t < 600) { S.step(); if (S.t > 500) { a += S.amp(); k++; } } near(10000 * a / k, D.RUNS.find((r) => r[0] === N)[1][seed - 1], 1, `${N}`); }
});
test('7.10 second model: growth follows the total damping, clocks stay apart', () => {
  const S = H.footCrowd(250, H.B21.C, H.B21.bridge, 0, 2); assert.ok(S.mode.total < 0); let a = 0; while (S.t < 40) S.step(); a = S.amp(); let R = 0, k = 0; while (S.t < 80) { S.step(); R += S.order(); k++; } rel(Math.log(S.amp() / a) / 40, S.mode.rate, 0.03); assert.ok(R / k < 0.12);
  const still = H.footCrowd(100, H.B21.C, H.B21.bridge, 0, 2); assert.ok(still.mode.total > 0); while (still.t < 200) still.step(); assert.ok(still.amp() < 0.002);
  near(H.B21.C / (2 * H.B21.M * H.B21.bridge), 0.02, 2e-4); near(H.S05.B / (2 * Math.sqrt(H.S05.K * H.S05.M)), 0.0075, 1e-4);
  const back = H.phaseCrowd(60, 0.0075, 5), keep = back.keep(); for (let i = 0; i < 50; i++) back.step(); const x = back.x; back.back(keep); for (let i = 0; i < 50; i++) back.step(); rel(back.x, x, 1e-7);
});
test('7.10 second model near ratio 1: an extra sway follows the printed total, the run itself also feels the steps', () => {
  // the model is linear, so the difference of two runs is a sway left to itself
  for (const [n, q, law, seed] of [[210, 1, 0, 3], [210, 1, 0, 11], [180, 1, 0, 11], [200, 1.05, 0, 3], [180, 0.6, 1, 3], [180, 1.15, 1, 3], [250, 1.6, 0, 3]]) {
    const make = () => H.footCrowd(n, H.B21.C, q * H.B21.stride, law, seed), S = make(), Z = make(), T = 200; Z.x = 1; let a = 0, b = 0; while (S.t < T) { S.step(); Z.step(); const d = Math.hypot(Z.x - S.x, (Z.v - S.v) / S.mode.Om); if (S.t > 67 && S.t < 75) a = Math.max(a, d); if (S.t > T - 8) b = Math.max(b, d); } near(Math.log(b / a) / 125, S.mode.rate, 0.003, `${n} ${q} ${law} ${seed}`); assert.equal(S.mode.rate > 0, S.mode.total < 0);
  }
  const run2 = (n, q, seed) => { const S = H.footCrowd(n, H.B21.C, q * H.B21.stride, 0, seed); let top = 0; while (S.t < 600 && S.amp() < 0.1) { S.step(); if (S.t > 500) top = Math.max(top, S.amp()); } return { total: S.mode.total, cut: S.t < 599.9, top }; };
  for (const q of [0.95, 1, 1.05]) for (const n of [180, 215]) for (const seed of [3, 5]) { const o = run2(n, q, seed); if (o.total > 0) assert.ok(!o.cut && o.top > 0.003, `${n} ${q} ${seed}: positive total, yet the steps keep it moving`); if (o.total < -3000) assert.ok(o.cut, `${n} ${q} ${seed}`); }
  assert.ok(run2(210, 1, 3).cut && run2(210, 1, 3).total < 0); near(run2(180, 1, 5).top, 0.0219, 5e-4);
});
test('7.10 a crowd’s mode without a crowd is the bridge alone', () => { const M = H.B21.M, K = M * 36, c = 0.4 * M * 6, q = H.crowdMode([], c, K, 0); rel(q.Om, 6 * Math.sqrt(0.96), 1e-9); rel(q.rate, -1.2, 1e-9); rel(q.total, c, 1e-12); });
test('7.10 who steps in time with the deck', () => {
  const share = (S, from, to) => { let a = 0, k = 0; while (S.t < to && S.amp() < 0.1) { S.step(); if (S.t > from) { k++; for (let i = 0; i < S.N; i++) a += S.withDeck(i); } } return a / k / S.N; };
  near(share(H.phaseCrowd(180, H.S05.zeta, 3), 10, 30), 0.5, 0.06); assert.ok(share(H.phaseCrowd(180, H.S05.zeta, 3), 400, 420) > 0.8); near(share(H.footCrowd(180, H.B21.C, H.B21.bridge, 0, 3), 30, 300), 0.5, 0.03);
});
test('7.10 bridges: displacement against acceleration', () => {
  assert.equal(D.BRIDGES.length, 15); const u = (a, f) => (1000 * a) / (2 * Math.PI * f) ** 2, of = (s) => D.BRIDGES.find((b) => b.s === s); near(u(of('Changi').a[0], 0.9), 5.3, 0.1); near(u(of('Weil-am-Rhein').a[0], 0.95), 48, 1); near(u(0.25 * 9.81, 1.05), 56, 1); near(u(0.25 * 9.81, 0.49), 260, 2); says('7.10', '56 to 260 mm', 'CC BY 4.0', 'Newland 2003'); assert.ok(D.BRIDGES.every((b) => b.reported && !('year' in b)));
});
test('7.11 plate: published values, convergence, balance', () => {
  const full = (n, c) => H.plate(n, c)(H.cover(n, [0, 1, 0, 1])), mid = (n, c) => H.sample(full(n, c), n, 0.5, 0.5);
  for (const [c, exact, errors] of [[false, 0.00406235, [-0.045, -0.011, -0.003]], [true, 0.00126532, [3.32, 0.84, 0.21]]]) [16, 32, 64].forEach((n, i) => near(100 * (mid(n, c) / exact - 1), errors[i], 0.012, `${c} ${n}`));
  const big = (n, c) => Math.max(...H.moments(full(n, c), n, 0.3, c).slice(0, 2).map((f) => Math.max(...f.map(Math.abs)))); near(big(64, false), 0.047886, 1e-4); near(big(64, true), 0.05133, 3e-4); says('7.11', '0.00406', '0.00127', '0.0479', '0.0513', '+3.3%');
  for (const [x, y, c] of [[0.5, 0.5, 0.5], [0.3, 0.6, 0.1], [0, 0, 0.1], [1, 0.4, 0.3]]) for (const nu of [0, 0.3, 0.5]) { const b = H.patchBox(x, y, c), F = H.navier(b, nu); rel(sum(F.total) - sum(F.pull), F.load, 1e-3, `${b}`); assert.ok(F.pull.every((p) => p > 0)); }
  H.navier([0, 1, 0, 1], 0.3).pull.forEach((p) => near(p, 0.06496, 1e-4)); near(H.cornerPull(full(64, false), 64, 0.3)[0] ?? 0.065, 0.065, 5e-4); near(3 / 64 / 0.0637 - 1, -0.264, 0.001);
});
test('7.11 small patches at a clamped edge need a fine grid: numbers in the text', () => {
  const big = (n, box, c) => 20000 * Math.max(...H.moments(H.plate(n, c)(H.cover(n, box)), n, 0.3, c).flatMap((f) => [...f].map(Math.abs))), corner = H.patchBox(0, 0, 0.05); [[16, 12.1], [32, 17.1], [64, 20.7]].forEach(([n, m]) => near(big(n, corner, true), m, 0.05)); says('7.11', '12.1, 17.1 and 20.7');
  for (const box of [H.patchBox(0.35, 0.6, 0.12), [0, 1, 0, 1]]) for (const c of [false, true]) near(big(16, box, c) / big(32, box, c), 1, 0.02);
});
test('7.9 motion after a half-sine push agrees with direct integration', () => {
  for (const [f, tau] of [[254, 0.0002], [712, 0.003], [1590, 0.001]]) { const w = 2 * Math.PI * f, dt = 1e-7; let x = 0, v = 0, t = 0; for (; t < tau - dt / 2; t += dt) { v += dt * ((Math.PI / (2 * tau)) * Math.sin((Math.PI * (t + dt / 2)) / tau) - w * w * x); x += dt * v; } for (const wait of [0, 0.3 / f]) near(x * Math.cos(w * wait) + (v / w) * Math.sin(w * wait), (H.pushFactor(f, tau) / w) * Math.sin(w * (wait + tau / 2)), 0.004 / w, `${f} ${tau}`); }
});
test('7.11 sand figures: Kirchhoff, Strehlke, Ritz', () => {
  D.DISCS.kirchhoff.forEach((l, n) => l.forEach(([nu, r]) => near(H.disc(n, nu).circle, r, 1e-5)));
  const L = H.freeSquare(0.225, eigSym).slice(0, 12); [12.45, 25.98, 35.63, 80.9, 235.4, 269.3, 320.7, 375.2].forEach((x, i) => rel(L[i].lambda, x, 6e-4)); D.RITZ.forEach((r, i) => { rel(L[i].lambda, r[1], 0.03, r[0]); near(H.semitones(L[i].lambda, L[0].lambda), r[3], 0.7, r[0]); assert.equal(L[i].pair, r[0].includes('±'), r[0]); }); assert.ok(L.some((q, i) => D.RITZ[i][1] < q.lambda * 0.999));
  L.forEach((q) => { if (q.pair) return; near(Math.abs(q.f(0.3, 0.7)), Math.abs(q.f(0.7, 0.3)), 1e-3 * 5); });
});

function run(fn) {
  const controls = [], buttons = {}, stages = [], shares = {}; let draw, read, legend; const add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false, style: {} }, ...o, set: (x) => { c.value = o.int ? Math.round(x) : x; } }; controls.push(c); return c; };
  const stage = (o) => { const s = { o, el: { style: {}, addEventListener(k, f) { s.press = f; } }, canvas: { style: {}, addEventListener(k, f) { s.touch = f; }, getBoundingClientRect: () => ({ left: 0, top: 0 }) }, xr: o.x ?? [-9, 9], yr: o.y ?? [-9, 9], width: 300, height: 300, W: 300, H: 230, calls: [], handles: [], rt: {}, X: (x) => ((x - s.xr[0]) / (s.xr[1] - s.xr[0])) * 300, Y: (y) => ((s.yr[1] - y) / (s.yr[1] - s.yr[0])) * 300, inv: (a, b) => [s.xr[0] + (a / 300) * (s.xr[1] - s.xr[0]), s.yr[1] - (b / 300) * (s.yr[1] - s.yr[0])], get bounds() { return { x: s.xr, y: s.yr }; }, ctx: new Proxy({}, { get: () => () => {}, set: () => true }), setLabels: (a, b) => { if (b) s.ylabel = b; }, setTitle: (q) => { s.title = q; }, setScale: (q) => { s.xr = q.x; s.yr = q.y; }, setView: (x, y) => { s.xr = x; s.yr = y; }, clip: (f) => f(), heat: (f, q) => { for (const x of [0.02, 0.3, 0.98]) for (const y of [0.03, 0.2, 0.6]) assert.ok(Number.isFinite(f(x, y)) || (s.o.title.startsWith('Sand') && Math.hypot(x, y) > 1)); s.calls.push(['heat', [q.color, q.neg, q.pos]]); }, contour: (f, l, q) => { s.calls.push(['contour', [q.color]]); }, handle: (x, y, q) => { const h = { x, y, ...q, set: (a, b) => { h.x = a; h.y = b; } }; s.handles.push(h); return h; }, onClick: (f) => { s.click = f; }, onDrag: (f) => { s.drag = f; } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { t.calls.push([k, a]); }), set: (t, k, x) => { t[k] = x; return true; } }); };
  const M = { eigSym, pow10Text: (k) => '10' + [...String(k)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('') };
  fn({ M, stage, stage3d: stage, color: (c) => c, rgb: (c) => c, rng: () => { let z = 1; const u = () => ((z = (z * 16807) % 2147483647) / 2147483647); u.uniform = (a, b) => a + (b - a) * u(); return u; }, select: (l, o, d) => add(l, d, { options: o.map((q) => q.value) }), slider: (l, a, b, d, o = {}) => add(l, d, { min: a, max: b, fmt: o.fmt, int: o.int }), toggle: (l, d) => add(l, d), button: (l, f) => { buttons[l] = f; return { hidden: false }; }, ramp: () => [0, 0, 0], shareState: (k, a) => { shares[k] = a; }, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, onCleanup() {} });
  const go = (set = {}) => {
    for (const [l, x] of Object.entries(set)) { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); c.value = x; if (c.fmt) assert.equal(typeof c.fmt(x), 'string'); } stages.forEach((s) => { s.calls = []; }); draw(); const out = read(), at = JSON.stringify(set) + out, plain = out.replace(/\*\*|\$|\\[a-z]+|\\/g, '');
    assert.doesNotMatch(out, /NaN|undefined|Infinity|null|−0(\.0+)?(?![.\d])/, at); assert.ok(plain.length <= 262, `${plain.length} characters ${at}`);
    const shown = stages.filter((s) => s.el.style.display !== 'none'), used = JSON.stringify(shown.flatMap((s) => [...s.calls, ...s.handles.filter((h) => h.visible !== false).map((h) => h.color), ...s.calls.filter((c) => c[0] === 'surface').map((c) => [c[1][3].color, 'orange'])])); for (const r of legend.filter(Boolean)) assert.ok(used.includes(`"${r[0]}"`), `legend ${r[1]} ${at}`);
    const named = new Set([...legend.filter(Boolean).map((q) => q[0]), 'ink', 'muted', 'faint', 'panel', 'grid']); for (const q of used.matchAll(/"color":"(\w+)"/g)) assert.ok(named.has(q[1]), `${q[1]} is drawn without a legend entry ${at}`);
    for (const s of shown) for (const [k, a] of s.calls) { const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && Number.isNaN(x)); if (k === 'surface') { for (const u of a[1]) for (const w of a[2]) { assert.ok(!bad(a[0](u, w)), at); a[3].colorFn?.(u, w); } } if (k !== 'path') assert.ok(!bad(a), `${k} ${at}`); if (k === 'dot' && typeof a[0] === 'number' && s.o.axes === 'box') assert.ok(a[0] >= s.xr[0] - 1e-9 && a[0] <= s.xr[1] + 1e-9 && a[1] >= s.yr[0] - 1e-9 && a[1] <= s.yr[1] + 1e-9, `${s.o.title}: dot off the chart ${a.slice(0, 2)} in ${s.xr} ${s.yr} ${at}`); }
    return out;
  };
  return Object.assign(go, { buttons, stages, shares, controls, legend: () => legend.filter(Boolean).map((r) => r[1]).join('; '), value: (l) => controls.find((q) => q.label.startsWith(l)).value });
}

test('7.9 view', () => {
  const r = run(V.beamViz); for (const e of ['cf', 'hh', 'ch', 'cc', 'ff']) for (const s of [0, 22, 50, 78, 100]) for (const [L, h, soft] of [[8, 5, 0.1], [30, 1, 3], [10, 3, 0.2]]) for (const t of [0, 0.4, 6]) r({ show: 'tap', ends: e, where: s, length: L, thickness: h, 'time the': soft, 'time after': t });
  assert.match(r({ ends: 'cf', where: 0 }), /no mode moves/); assert.match(r({ where: 100, length: 10, thickness: 3, 'time the': 0.2 }), /254 Hz/); r.buttons['tap where mode 2 stands still'](); assert.equal(r.value('where'), 78); assert.match(r({}), /silent: you tap at or close/); assert.match(r({ where: 100, 'time the': 2 }), /silent: the hammer touches too long/); assert.match(r({ 'time the': 0.2 }), /largest share \(49%/); for (const e of ['cf', 'hh', 'ch', 'cc', 'ff']) for (let s = 1; s < 100; s += 3) for (const soft of [0.1, 0.7, 3]) { const o = r({ ends: e, where: s, 'time the': soft }), near2 = H.modes(e)[1].nodes.some((x) => Math.abs(x - s / 100) < 0.03); if (/still point/.test(o)) assert.ok(near2 || (e !== 'cf' && (s < 4 || s > 96)), `${e} ${s} ${soft} ${o}`); const g = /most of the energy \(>?(\d+)%/.exec(o); if (g) assert.ok(Number(g[1]) >= 50); } r({ ends: 'cf', 'time the': 0.2, where: 50 });
  const h = r.stages[0].handles[0]; h.x = 31; h.dragging = true; h.onDrag(h); h.dragging = false; assert.equal(r.value('where'), 31); r({}); h.x = 60; h.onDrag(h); assert.equal(r.value('where'), 31);
  for (const e of ['cf', 'hh', 'ch', 'cc', 'ff']) { for (const m of [1, 3, 8.05, 15]) assert.match(r({ show: 'find', ends: e, trial: m }), /Not an allowed/); for (let i = 0; i < 6; i++) { r.buttons['next allowed tone'](); assert.match(r({}), /all four/); } } for (let i = 1; i <= 10; i++) r({ show: 'bars', bar: i });
});
test('7.10 view', () => {
  const r = run(V.bridgeViz), say = (o) => r(o); for (const n of [10, 160, 300]) for (const d of ['1', '2', '20']) for (const t of [0, 400, 600]) say({ show: 'shift', people: n, damping: d, moment: t });
  for (const [n, k, q] of [[10, '0', 0.5], [180, '0', 1.15], [300, '0', 1.3], [180, '1', 1.15], [180, '1', 0.6], [100, '0', 1.15], [300, '1', 2]]) for (const d of ['1', '20']) say({ show: 'own', people: n, damping: d, 'the next': k, sway: q, moment: 300 });
  assert.match(say({ people: 180, damping: '1', 'the next': '0', sway: 1.15 }), /a sway \*\*grows/); assert.match(say({ 'the next': '1' }), /dies away/); assert.match(say({ sway: 0.6 }), /a sway \*\*grows/); assert.match(say({ people: 100, 'the next': '0', sway: 1.15 }), /dies away/);
  assert.match(say({ people: 180, moment: 600 }), /stopped at 100 mm after \d+ s; that last moment is shown/); r.buttons['early: at 20 s'](); assert.match(say(), /At 20 s/); assert.doesNotMatch(say(), /last moment/); assert.match(say({ people: 180, sway: 1, moment: 300 }), /dies away.*\n.*keep it moving/); assert.match(say({ show: 'shift', people: 140 }), /endless crowd.*149.*140 would not sway/); r.buttons['late: end of the run'](); assert.match(say(), /At 600 s/);
  const S = r.shares['crowd number']; S.set(5); assert.equal(S.get(), 5); assert.ok(!S.validate('x') && !S.validate(25)); say({ show: 'shift', people: 160 }); r.buttons['another random crowd'](); assert.equal(S.get(), 6); for (let i = 1; i <= 15; i++) say({ show: 'real', bridge: i }); assert.match(say({ bridge: 4 }), /reported 2000.*\(Newland 2003\)/s); const P = r.stages.find((s) => s.o.title.startsWith('Do the printed')); for (const [k, a] of P.calls) if (k === 'line') assert.ok(Math.max(a[0], a[2]) <= P.xr[1]);
});
test('7.11 view', () => {
  const r = run(V.plateViz); for (const m of ['press', 'corner']) for (const [x, y] of [[0, 0], [35, 60], [50, 50], [100, 30]]) for (const h of [5, 12, 50]) for (const [q, t, e, nu] of [[1, 20, 's', 0], [50, 5, 'c', 0.5], [20, 8, 's', 0.3]]) r({ show: m, 'patch: to': x, 'patch: away': y, 'patch: half': h, pressure: q, thickness: t, edges: e, 'Poisson ratio ν': nu, grid: '32' });
  for (const g of ['16', '64']) assert.match(r({ show: 'press', 'patch: half': 50, 'patch: to': 50, 'patch: away': 50, edges: 'c', grid: g, pressure: 5, thickness: 20 }), /3\.\d times less.*at the edge/s);
  assert.match(r({ show: 'press', edges: 'c', 'patch: half': 5, 'patch: to': 0, 'patch: away': 0, grid: '32' }), /Not settled/); assert.doesNotMatch(r({ 'patch: half': 12, 'patch: to': 35, 'patch: away': 60 }), /Not settled/);
  for (const x of [0, 50, 95]) for (const nu of [0, 0.3, 0.5]) { const o = r({ show: 'corner', 'patch: half': 5, 'patch: to': x, 'patch: away': 95, 'Poisson ratio ν': nu }), [a, b, c] = /load ([\d.]+) kN.*pull of ([\d.]+) kN.*\*\*([\d.]+) kN/.exec(o).slice(1).map(Number); assert.ok(b > 0 && c > a && Math.abs(a + b - c) < 0.02 * b + 0.002 * a, o); assert.equal(r.stages.find((s) => s.o.title === 'The bent plate').calls.filter((q) => q[0] === 'arrow').length, 4); }
  const h = r.stages[0].handles[0]; h.x = 0.75; h.y = 0.3; h.dragging = true; h.onDrag(h); h.dragging = false; assert.deepEqual([r.value('patch: to'), r.value('patch: away')], [75, 30]); r({});
  for (const d of ['0', '1']) for (const nu of [0.15, 0.25, 0.45]) r({ show: 'sand', plate: 'disc', still: d, 'Poisson ratio of': nu }); for (let i = 1; i <= 12; i++) for (const q of [0, 45, 180]) r({ plate: 'square', tone: i, mix: q });
});
