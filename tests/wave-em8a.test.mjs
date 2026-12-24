import test from 'node:test'; import assert from 'node:assert/strict'; import { statSync } from 'node:fs';
import * as M from '../content/em/ch08a.model.shared.js'; import * as V from '../content/em/ch08.viz.js'; import * as D from '../content/em/ch08.data.shared.js'; import chapter from '../content/em/ch08.js'; import syllabus from '../content/em/syllabus.js';
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} is not ${b} ± ${tol}`), item = (n) => chapter.items.find((i) => i.num === n), says = (n, ...w) => { const i = item(n), all = [i.statement, i.idea, i.caption, i.scope].join('\n'); for (const x of w) assert.ok(all.includes(x), `${n}: ${x}`); };

test('plan: numbers, kinds, names, deps, refs; size of the data', () => {
  const S = syllabus.chapters.find((c) => c.n === 8); assert.equal(chapter.title, S.title); for (const i of chapter.items) { const p = S.items.find((q) => q.num === i.num); assert.equal(i.name, p.name); assert.equal(i.kind, p.kind); for (const d of p.deps) assert.ok(i.deps.includes(d)); const w = i.statement.replace(/\$\$[\s\S]*?\$\$/g, '').split(/\s+/).length; assert.ok(w >= 60 && w <= 150, `${i.num} ${w}`); }
  assert.ok(statSync(new URL('../content/em/ch08.data.shared.js', import.meta.url)).size < 150000);
});
test('8.1 area of a disc in a box: closed form against counting; whole windows', () => {
  const count = (x, y, n = 1500) => { let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = -1 + (2 * (i + 0.5)) / n, b = -1 + (2 * (j + 0.5)) / n; if (a * a + b * b < 1 && a < x && b < y) s++; } return (4 * s) / n / n; };
  for (const [x, y] of [[0, 0], [0.3, 0.4], [-0.5, 0.2], [0.6, -0.7], [-0.9, -0.8], [0.9, 0.8], [-0.2, -0.3], [2, 0.1], [0.95, -0.1], [-0.95, 0.9]]) near(M.corner(x, y), count(x, y), 2e-3, `${x} ${y}`);
  const S = M.sheet(40, false); let all = 0; for (let j = 20; j < 60; j++) for (let i = 60; i < 100; i++) all += S.m[j * M.NX + i]; near(M.windowMean(S, 20, 10, 10), all / 1600, 1e-9);
  const T = M.sheet(5, true); for (const w of [0.1, 0.26, 0.77, 3.1]) { const n = 900; let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const X = (16.03 + w * ((i + 0.5) / n - 0.5)) / M.CELL, Y = (10.125 + w * ((j + 0.5) / n - 0.5)) / M.CELL, a = Math.floor(X), b = Math.floor(Y); if ((X - a - 0.5) ** 2 + (Y - b - 0.5) ** 2 < M.LOOP ** 2) s += T.m[b * M.NX + a] / (Math.PI * M.LOOP ** 2); } near(M.windowMean(T, 16.03, 10.125, w), s / n / n, 3e-3, `window ${w}`); }
  near(M.M0, 594, 0.6); says('8.1', '594 kA/m');
});
test('8.1 a window needs room between the atoms and the change', () => {
  const range = (wave, holes, x = 20) => { const S = M.sheet(wave, holes); return M.plateau(Array.from({ length: 120 }, (_, i) => { const w = 0.1 * 200 ** (i / 119); return [w, ...M.spread(S, x, 10.125, w)]; })); }, ok = (p) => !!p && p[1] / p[0] >= 2;
  assert.ok(ok(range(40, false))); for (const x of [10, 15, 20, 25, 30]) assert.ok(!ok(range(3, false, x)), `3 nm at ${x}`); assert.ok(range(40, true)[0] > 2 * range(40, false)[0]);
});
test('8.1 the printed useful range survives a much finer slide and sizes between those of the table', () => {
  for (const [wave, holes, xs] of [[40, false, [12, 20, 20.05, 20.2]], [20, false, [20]], [10, false, [20, 20.1]], [40, true, [20]]]) { const S = M.sheet(wave, holes), ranges = []; for (const x of xs) {
    const p = M.plateau(Array.from({ length: 120 }, (_, i) => { const w = 0.1 * 200 ** (i / 119); return [w, ...M.spread(S, x, 10.125, w)]; })); ranges.push(p);
    for (let i = 0; i <= 45; i++) { const w = p[0] * (p[1] / p[0]) ** (i / 45); for (let a = 0; a <= 40; a++) for (let b = 0; b <= 40; b++) { const u = x - 0.5 + a / 40, q = M.windowMean(S, u, 9.625 + b / 40, w) / M.planned(u, wave, holes); assert.ok(q > 0.895 && q < 1.105, `${wave} ${holes} ${x} side ${w}: ${q}`); } } }
    if (wave === 40 && !holes) for (const p of ranges) near(p[0], ranges[0][0], 1e-9, 'lower end moves with the place'); }
});
test('8.1 one set of currents, many counts', () => {
  const W = M.wires(1); near(M.wireMoment(W), 30, 1e-12); for (const s of [0, 0.35, 0.5, 1]) { const Q = M.wires(s); Q.forEach((q, i) => near(q[4], W[i][4], 1e-12)); near(M.wireMoment(Q), 30, 1e-9); near((M.BX * M.BY * (2 * s - 1)) / 2 + (1 - s) * M.BX * M.BY, 30, 1e-12); }
  const at = new Map(); for (const [x, y, u, w, I] of W) { at.set(`${x},${y}`, (at.get(`${x},${y}`) ?? 0) - I); at.set(`${u},${w}`, (at.get(`${u},${w}`) ?? 0) + I); } for (const z of at.values()) near(z, 0, 1e-12, 'current piles up');
});
test('8.1 magnets of Derby and Olbert', () => {
  const m = D.MAGNETS.map(([q, , u]) => u / ((Math.PI / 4) * D.MAGNET_D ** 3 * q)); [1.375, 1.229, 1.261, 1.302, 1.244, 0.914].forEach((b, i) => near(M.MU0 * m[i], b, 6e-4)); assert.ok(Array.from({ length: 141 }, (_, g) => g * 1e4).some((g) => m.filter((q) => Math.abs(g / q - 1) <= 0.1).length === 5)); assert.ok(m[5] < 0.9 * Math.min(...m.slice(0, 5)));
});
test('8.2 the orbit: exact law for the angular momentum, first-order law, and what goes without the electric field', () => {
  near(M.bohrShare(1), 2.127e-6, 2e-9); says('8.2', '2.1 millionths'); near(M.larmor(1) / 2 / Math.PI / 1e9, 14.0, 0.01);
  for (const b of [-0.1, -0.05, 0.03, 0.1]) for (const s of [1, -1]) { const P = M.orbit(b, s), n = M.LAPS * M.STEPS; for (const i of [500, 1000, n]) { const r2 = P[5 * i] ** 2 + P[5 * i + 1] ** 2; near(M.orbitMoment(P, i) + s, -P[5 * i + 4] * r2, 1e-6, 'exact law'); } near(M.orbitMoment(P, n) + s, -b, 0.03 * Math.abs(b), 'first order'); const Q = M.orbit(b, s, false); assert.ok(Math.abs(M.orbitMoment(Q, n) + s) < 0.35 * Math.abs(b)); assert.ok((M.orbitMoment(Q, n) + s) * s > 0, 'opposite signs'); }
});
test('8.2 the box: classical equilibrium has no moment', () => {
  for (const w of [0.2, 1, 3, 6, 10]) { const S = M.boxSum(w); assert.ok(Math.abs(S.sum) < 1e-4 && S.wall > 2e-4 && S.whole < -2e-4); } const deep = [3, 3.64, 5].map((w) => M.boxSum(w, 60, 90, 40).whole); assert.ok(deep[1] < deep[0] && deep[1] < deep[2]); says('8.2', 'near 3.6'); near(M.boxSum(3).whole, M.boxSum(3, 60, 90, 40).whole, 3e-3);
  // one bouncing electron followed step by step: it stays inside, and its mean moment is the closed form
  const e = M.boxed(0.8, 0.7, 1.1, 2), n = 400000, q = 2000; assert.ok(!e.whole); let s = 0, far = 0, last = M.boxedAt(e, 0); near(last[0], 0.8, 1e-9); near(last[1], 0, 1e-9); for (let i = 1; i <= n; i++) { const p = M.boxedAt(e, (q * i) / n); s += last[0] * p[1] - last[1] * p[0]; far = Math.max(far, Math.hypot(...p)); assert.ok(Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.01); last = p; } assert.ok(far <= 1 + 1e-9); near((-s * 2) / q, e.moment, 2e-3);
  const a = M.boxedAt(e, 0), b = M.boxedAt(e, 1e-5); near(Math.atan2(b[1] - a[1], b[0] - a[0]), 0.7, 1e-4);
});
test('8.2 measured values and units', () => {
  near(M.neededRadius(D.MATTER.water) * 1e10, 0.678, 2e-3); near(D.MATTER.bismuth.chi, -1.66e-4, 1e-6); for (const s of Object.values(D.MATTER)) near(M.orbitChi(s, M.neededRadius(s)) / s.chi, 1, 1e-12); near(D.MATTER.bismuth.chi * M.UNITS.gram[1](D.MATTER.bismuth), -1.355e-6, 1e-15); near(D.MATTER.water.chi * M.UNITS.gram[1](D.MATTER.water), -0.72e-6, 1e-8); near(0.79 / 0.72, 1.1, 0.01);
  assert.deepEqual(Object.keys(D.MATTER).filter((k) => M.neededRadius(D.MATTER[k]) > M.evenRadius(D.MATTER[k])), ['graphite']);
});
test('8.3 the kicked gas finds L(x), at every setting', () => {
  for (const x of [0, 0.3, 0.95, 3, 9.5]) { const g = M.gas(x, 2000), late = Array.from(g.mean.slice(60)); near(late.reduce((a, b) => a + b, 0) / late.length, M.lean(x), 0.02, `x ${x}`); near(g.mean[10], 0, 0.05); } for (const x of [0.01, 0.5, 9.5]) { let v = 0; for (let i = 0; i < 2000; i++) { const z = -1 + (i + 0.5) / 1000; v += M.between(x, z - 5e-4, z + 5e-4) * (z - M.lean(x)) ** 2; } near(M.scatter(x), Math.sqrt(v), 1e-4); } near(M.lean(1e-4), 1e-4 / 3, 1e-12); near(M.lean(0.0011), 0.0011 / 3, 1e-8); let s = 0; for (let i = 0; i < 10; i++) s += M.between(2, -1 + 0.2 * i, -0.8 + 0.2 * i); near(s, 1, 1e-12);
  near(M.pull(1, 1, 300), 0.00224, 1e-5); near(M.pull(M.O2, 1, 300), 0.0063, 5e-5); near(M.lean(M.pull(M.O2, 1, 300)), 0.0021, 2e-5); near(1 / Math.sqrt(3000), 0.018, 5e-4); near(M.NAV / 32 / 1e22, 2, 0.2); says('8.3', '0.0022', '0.0063', '0.0021', '0.018');
});
test('8.3 oxygen and erbium sulphate', () => {
  const O = D.OXYGEN.filter((q) => !q[2]).map(([t, k]) => [t + 273, k]), C = M.curie(O, 0); near(100 * C.spread, 0.77, 0.01); near(M.bestOffset(O)[0], 7.6, 0.06); near(100 * M.straightRival(O), 7.6, 0.06); const mu = M.momentFrom(C.mean * 1e-6 * M.SI_MASS, 31.998); near(mu / M.O2, 1.045, 1e-3); says('8.3', '+7.6 K', '7.6%', '4.5%');
  const E = D.ERBIUM.warm, F = M.curie(E, 1.9); near(F.mean, 26.47e-3 * 1e3, 0.02); near(M.momentFrom(F.mean * 1e-3 * M.SI_MASS, D.ERBIUM.molar), 9.0, 0.02); near(M.bestOffset(E)[0], 2.0, 0.06); assert.ok(M.curie(E, 0).spread > 5 * F.spread); near(1.2 * Math.sqrt(63.75), 9.58, 2e-3);
  // printed products and printed moments follow from the typed numbers
  [26.4, 26.9, 26.73, 26.85, 26.53, 26.17, 26.19, 26.39, 26.37, 26.46, 26.46, 26.41, 26.31, 26.51, 26.43, 26.45, 26.37].forEach((p, i) => near(F.q[i], p, 0.011)); const chi = [[11.87, 11.82, 12.03, 11.98, 11.87], [12.98, 12.98, 13.04, 13.1, 12.93], [14.35, 14.51, 14.62, 14.56, 14.35], [16.31, 16.21, 16.21, 16.18]]; D.ERBIUM.cold.forEach(([, rows], k) => rows.forEach(([h, s], i) => near(s / (h * 0.1), chi[k][i], 0.012 * chi[k][i])));
  const J = 7.5, B = (x) => ((2 * J + 1) / (2 * J)) / Math.tanh(((2 * J + 1) * x) / (2 * J)) - 1 / (2 * J) / Math.tanh(x / (2 * J)), x = M.pull(9, 1.65, 16.24); near(1 - B(x) / (((J + 1) / (3 * J)) * x), 0.03, 0.005);
});
test('8.7 iron wire of 1899', () => {
  const q = D.IRON.ordinary.map(([h, b]) => b / h); assert.equal(Math.round(Math.max(...q)), 1136); assert.equal(Math.round(q.at(-1)), 401); near(q[1], 200, 5); near(M.reading(D.IRON.ordinary, 0.64), 126, 1e-9); near(M.reading(D.IRON.shaken, 0.64), 319, 1e-9); near(M.reading(D.IRON.alternating, 0.64), 3940, 1e-9); near(0.64 * M.OE, 51, 0.1); near(5.11 * M.OE, 407, 0.5); assert.equal(M.reading(D.IRON.ordinary, 0.1), null);
  near(M.siIron(D.IRON.ordinary).at(-1)[2] / 1e6, 1.16, 5e-3); near(36.5 * M.OE * 3.6e-4, 1.0, 0.05); for (const k of Object.keys(D.IRON)) { const [mu, n] = M.bestMu(D.IRON[k]); assert.equal(M.meets(D.IRON[k], Number(mu.toPrecision(3))), n); for (let u = 100; u < 20000; u *= 1.01) assert.ok(M.meets(D.IRON[k], u) <= n); assert.ok(n < D.IRON[k].length / 2); } says('8.7', '1,136', '401', '11,600', '0.013 T', '0.032 T', '0.394 T', '1.16 million', '407 A/m');
});

/** Run a view without a browser: numbers finite, dots and text on the panel, legend colours drawn, readouts short. */
function run(viz) {
  const ctl = {}, used = new Set(); let draw, read, rows = [];
  const pen = new Proxy({}, { get: () => () => {}, set: () => true });
  const stage = (o) => { const t = { el: { style: {} }, view: [o.x, o.y], ctx: pen, X: (x) => 40 * x, Y: (y) => -40 * y, setTitle() {}, setLabels() {}, handle: (x, y) => ({ x, y, set(a, b) { this.x = a; this.y = b; } }), setView(x, y) { assert.ok([...x, ...y].every(Number.isFinite) && x[1] > x[0] && y[1] > y[0], `${o.title} view ${x} ${y}`); t.view = [x, y]; } }; Object.defineProperty(t, 'bounds', { get: () => ({ x: t.view[0], y: t.view[1] }) });
    return new Proxy(t, { get: (s, k) => { if (k in s || k === 'rt') return s[k]; return (...a) => { if (s.el.style.display === 'none') return; const bad = JSON.stringify(a, (q, z) => (typeof z === 'number' && !Number.isFinite(z) ? 'BAD' : z)); assert.ok(!/BAD|NaN|undefined|Infinity/.test(bad), `${o.title} ${String(k)} ${bad.slice(0, 200)}`); const st = a.at(-1); if (k !== 'corner' && st && typeof st === 'object') [st.color, st.fill].forEach((c) => typeof c === 'string' && used.add(c)); if (k === 'dot') { const [[x0, x1], [y0, y1]] = s.view, e = 1e-9; assert.ok(a[0] >= x0 - e && a[0] <= x1 + e && a[1] >= y0 * (o.ylog ? 1 - e : 1) - (o.ylog ? 0 : e) && a[1] <= y1 * (1 + e) + e, `${o.title}: dot off the chart ${a[0]} ${a[1]} view ${s.view}`); } }; } }); };
  const add = (l, value, extra) => (ctl[l] = { value, el: {}, set(x) { this.value = x; }, ...extra });
  viz({ stage, color: () => { used.add('orange'); return ''; }, select: (l, o, x) => add(l, x, { options: o.map((q) => q.value ?? q) }), slider: (l, a, b, x, o = {}) => { if (o.fmt) assert.equal(typeof o.fmt(x), 'string'); return add(l, x, { min: a, max: b, log: o.log }); }, toggle: (l, x) => add(l, x), legend: (r) => { rows = r; }, render: (f) => { draw = f; }, animate: (f) => { draw = f; }, readout: (f) => { read = f; } });
  return { ctl, rows: () => rows, by: (s) => ctl[Object.keys(ctl).find((k) => k.startsWith(s))], go(t = 9) { used.clear(); draw(t); const out = read(); assert.ok(!/NaN|undefined|Infinity|null|−0(?![.\d])/.test(out), out); assert.ok(out.replace(/\*\*|\$/g, '').length <= 300 && out.split('\n').length <= 3, `${out.length}: ${out}`); for (const [c, l] of rows) assert.ok(used.has(c), `legend "${l}" (${c}) is not drawn: ${out}`); assert.equal(new Set(rows.map((r) => r[0] + JSON.stringify(r[2] ?? 0))).size, rows.length, 'two legend entries look the same'); return out; } };
}
const ends = (c, n = 3) => Array.from({ length: n }, (_, i) => (c.log ? c.min * (c.max / c.min) ** (i / (n - 1)) : c.min + ((c.max - c.min) * i) / (n - 1)));
test('8.1 view at the ends', () => {
  const R = run(V.windowViz), c = R.ctl; for (const h of [false, true]) for (const L of [1, 3, 20, 40]) for (const x of [10, 20, 30]) for (const w of ends(R.by('side'), 4)) for (const W of [1.5, 8, 40]) { R.by('leave').value = h; R.by('M repeats').value = L; R.by('its place').value = x; R.by('side').value = w; R.by('width').value = W; const s = R.go(); if (L <= 3) assert.ok(s.includes('No useful range'), s); if (L === 40 && !h) assert.ok(s.includes('stays within 10%'), s); }
  c.show.value = 'count'; for (const s of [0, 5, 50, 95, 100]) { R.by('current counted').value = s; const o = R.go(); assert.ok(o.includes('**30** loops')); assert.equal(o.includes('rim: none'), s === 100); } c.show.value = 'magnets'; for (const g of [0, 700, 1020, 1400]) for (const n of [1, 6]) { R.by('one M').value = g; c.magnet.value = n; assert.equal(R.go().includes('**5 of 6**'), g === 1020); }
});
test('8.2 view at the ends', () => {
  const R = run(V.orbitViz), c = R.ctl; for (const b of [-0.1, 0, 0.01, 0.1]) for (const e of [true, false]) for (const t of [0, 3, 7, 14]) { R.by('final').value = b; R.by('include').value = e; const s = R.go(t); if (Math.abs(b) !== 0.01) assert.equal(s.includes('No field'), b === 0 || t < 2.81, s); const p = [...s.matchAll(/\*\*([+−]?)(\d\.\d{3})\*\*/g)]; if (b && t > 3) assert.equal(p.length, 2, s); if (e && t === 14 && b) p.forEach((q) => assert.equal(q[1], b > 0 ? '−' : '+')); }
  c.show.value = 'box'; for (const w of ends(R.by('field (radius'), 7)) for (const t of [0, 6, 14]) { R.by('field (radius').value = w; assert.ok(R.go(t).includes('zero, to within 0.0001')); }
  c.show.value = 'size'; for (const k of c.substance.options) for (const u of c['give χ in'].options) for (const r of ends(R.by('distance'), 5)) { c.substance.value = k; c['give χ in'].value = u; R.by('distance').value = r; assert.equal(R.go().includes('cannot do it'), k === 'graphite'); }
});
test('8.3 view at the ends', () => {
  const R = run(V.leanViz), c = R.ctl; for (const b of [0, 0.1, 5, 10]) for (const T of [2, 10, 300, 600]) for (const n of ['100', '2,000']) for (const t of [0, 1.5, 5, 12]) { R.by('field B').value = b; R.by('temperature').value = T; c.moments.value = n; const s = R.go(t); if (b === 0) assert.ok(s.includes('**0**') && !s.includes('smaller') && s.includes('without a field')); if (t === 12) assert.ok(!s.includes('still turning'), s); if (b && t === 12) assert.ok(s.includes('once settled'), s); }
  R.by('field B').value = 10; R.by('temperature').value = 2; c.moments.value = '1,000'; assert.ok(R.go(1.2).includes('before the field')); const fresh = R.go(1.8); assert.ok(fresh.includes('still turning') && !fresh.includes('chance'), fresh); assert.ok(R.go(9).includes('once settled'));
  R.by('field B').value = 5; R.by('temperature').value = 300; c.moments.value = '1,000'; assert.ok(R.go().includes('is smaller than that')); c.show.value = 'curie'; for (const g of c.substance.options) for (const d of [-10, -0.1, 0, 1.9, 30]) for (const k of [false, true]) { c.substance.value = g; R.by('offset').value = d; R.by('show only').value = k; const s = R.go(), l = R.rows().find((q) => q[0] === 'green')[1]; assert.equal(l.includes('all 17'), k && g === 'erbium'); assert.ok(s.includes('(rms) over all')); }
  c.show.value = 'field'; const miss = c['plot the moment against'].options.map((a) => { c['plot the moment against'].value = a; return Number(/\*\*([\d.]+)%\*\*/.exec(R.go())[1]); }); assert.ok(miss[0] > 5 * miss[1] && miss[1] > 1.9 * miss[2], miss.join());
});
test('8.7 view at the ends', () => {
  const R = run(V.linearViz), c = R.ctl; for (const h of [40, 470, 480, 2900]) for (const o of [false, true]) for (const a of c['pushed away'].options) for (const b of c['drawn in'].options) { R.by('field H').value = h; R.by('one scale').value = o; c['pushed away'].value = a; c['drawn in'].value = b; R.go(); }
  c.show.value = 'iron'; for (const k of c['how the wire was treated'].options) for (const u of ends(R.by('your'), 9)) { c['how the wire was treated'].value = k; R.by('your').value = u; R.go(); }
});
