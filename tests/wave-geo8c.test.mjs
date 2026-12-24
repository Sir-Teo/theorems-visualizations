import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/geo/ch08c.model.shared.js'; import * as V from '../content/geo/ch08c.viz.js'; import { MONSOON, YEAR, SECTION, ENSO } from '../content/geo/ch08c.data.shared.js'; import chapter from '../content/geo/ch08-c.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`);
const statement = (num) => { const i = chapter.items.find((x) => x.num === num); return [i.statement, i.idea, i.caption, i.scope].join(' '); };

test('8.7 data: published values and the statements about the months', () => {
  [0.4, 0.3, 0.5, 1.0, 2.7, 7.3, 9.8, 8.2, 6.6, 4.2, 2.6, 1.3].forEach((x, i) => near(YEAR.rain[i], x, 0.051));
  const days = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], mm = YEAR.rain.map((x, i) => x * days[i]), all = mm.reduce((a, b) => a + b); near(all, 1368, 1); near(mm.slice(5, 9).reduce((a, b) => a + b) / all, 0.71, 0.005);
  const c = V.SUSPECTS.ground.of; near(c[4], 8.9, 0.05); near(c[7], 3.0, 0.05); assert.equal(c.indexOf(Math.max(...c)), 4); assert.equal(YEAR.rain.indexOf(Math.max(...YEAR.rain)), 6);
  const r = (k, l) => M.laggedCycle(V.SUSPECTS[k].of, YEAR.rain, l); assert.ok(r('ground', 0) < 0.35 && r('ground', 2) > 0.94 && r('aloft', 0) > 0.98 && r('jet', 0) > 0.96); for (let l = 0; l < 5; l++) assert.ok(r('ground', 2) >= r('ground', l));
  assert.equal(MONSOON.rain.length, 12); MONSOON.rain.forEach((x) => assert.equal(x.length, MONSOON.rainLat.length * MONSOON.rainLon.length)); assert.equal(MONSOON.u[0].length, 12 * 17);
});
test('8.7 model: energy closes, the sun’s mean is right, the grid does not matter', () => {
  let s = 0, w = 0; for (let i = 0; i < 180; i++) { const la = -89.5 + i, c = Math.cos((la * Math.PI) / 180); for (let d = 0; d < 365; d += 5) { s += c * M.sunlight(la, d); w += c; } } near(s / w, 1361 / 4, 0.3);
  const Y = M.slabYear(5, 10), { A, B } = M.EBM; let inn = 0, out = 0; Y.T.forEach((row, d) => row.forEach((T, i) => { const c = Math.cos((Y.lat[i] * Math.PI) / 180); inn += c * M.taken(Y.lat[i]) * M.sunlight(Y.lat[i], d); out += c * (A + B * T); })); near(out / inn, 1, 1e-9);
  // The equation itself at one place and day, by finite differences.
  const i = 95, d = 100, h = Math.PI / 180, cs = (x) => Math.cos((x * Math.PI) / 180), T = Y.T, flux = (k) => (M.EBM.D * cs(Y.lat[k] + 0.5) * (T[d][k + 1] - T[d][k])) / h, lhs = (Y.C[i] * (T[d + 1][i] - T[d - 1][i])) / (2 * 86400), rhs = M.taken(Y.lat[i]) * M.sunlight(Y.lat[i], d) - A - B * T[d][i] + (flux(i) - flux(i - 1)) / (cs(Y.lat[i]) * h); near(lhs, rhs, 0.5);
  for (const [a, e] of [[1, null], [20, null], [20, 10], [20, 40]]) near(M.beltFacts(M.slabYear(a, e).belt).north, M.beltFacts(M.slabYear(a, e, 360).belt).north, 0.35);
  near(M.beltFacts(M.slabYear(20).belt).north, 7, 0.4); near(M.beltFacts(M.slabYear(1).belt).north, 27, 0.4); assert.ok(M.beltFacts(M.slabYear(20, 10).belt).jump > 10); assert.ok(M.beltFacts(M.slabYear(20, 40).belt).north < 10); assert.ok(M.beltFacts(M.slabYear(20, 30).belt).jump > 10);
  const b = M.slabYear(3).belt; near(Math.max(...b), -Math.min(...b), 0.05);
});
test('8.8 data and rule', () => {
  const P = V.COLUMNS.filter((c) => c.sst !== null && c.pacific), S = V.COLUMNS.filter((c) => c.sst !== null); assert.equal(P.length, 33); assert.equal(S.length, 61); assert.equal(V.score(P, 27.7), 32); assert.equal(V.score(S, 27.7), 57);
  const o = SECTION.omega[SECTION.lev.indexOf(500)], up = -o.filter((x) => x < 0).reduce((a, b) => a + b), down = o.filter((x) => x > 0).reduce((a, b) => a + b); near(up / down, 3.73, 0.05); near(Math.max(...SECTION.sst.filter(Boolean)) - SECTION.sst[SECTION.sstLon.indexOf(260)], 4.4, 0.01);
  assert.equal(SECTION.lev[0], 1000); near(M.LOOP.wind * 4.4, -Math.min(...SECTION.u[0].filter((_, i) => SECTION.lon[i] >= 120 && SECTION.lon[i] <= 280)) / 10, 0.05);
  const n = ENSO.nino.map((x) => x / 100), s = ENSO.soi.map((x) => x / 10); assert.equal(n.length, 900); near(M.pearson(n, s), -0.712, 0.001); const y = (a) => Array.from({ length: 75 }, (_, i) => M.mean(a.slice(12 * i, 12 * i + 12))); near(M.pearson(y(n), y(s)), -0.896, 0.001); assert.equal(n[31 * 12 + 11], 2.2); near(s[31 * 12 + 11], -2.2, 1e-9);
});
test('8.8 loop: steady states are balanced, stable ones attract, runs end where the law says', () => {
  near(M.steady(3, 0.6, false)[0].D, 7.5, 1e-9); near(M.steady(3, 0.6)[0].D, 4.4, 0.05); near(M.steady(0, 2).at(-1).D, 4.85, 1e-9); assert.equal(M.steady(3, 1, false).length, 0); near(M.steady(-1, 2)[1].D, 1.41, 0.01);
  const S = M.DEEPEST, fold = -(S * 1) / 8; assert.equal(M.steady(fold + 0.01, 2).length, 3); assert.equal(M.steady(fold - 0.01, 2).length, 1);
  for (const lim of [true, false]) for (let g = 0; g <= 3.001; g += 0.25) for (let D0 = -3; D0 <= 6; D0 += 0.5) { const all = M.steady(D0, g, lim); for (const s of all) { near(M.loopRate(s.D, D0, g, lim), 0, 1e-9, `${D0} ${g} ${lim}`); if (s.D !== 0) { const f = (M.loopRate(s.D + 1e-5, D0, g, lim) - M.loopRate(s.D - 1e-5, D0, g, lim)) / 2e-5; assert.equal(f < 0, s.stable, `${D0} ${g} ${lim} ${s.D}`); } }
    for (const D of [-3, 0.7, 9]) { const e = M.goal(D, D0, g, lim), end = M.loopRun(D, D0, g, lim, 60).at(-1)[1]; if (Number.isFinite(e)) near(end, e, 0.15, `${D} ${D0} ${g} ${lim}`); else assert.ok(Math.abs(end) > 9.5, `${D} ${D0} ${g} ${lim} ${end}`); } }
});

function mount(viz) {
  const controls = {}, order = []; let draw, out, rows = [];
  const stage = (o) => { const s = { title: o.title, el: { style: {} }, width: 300, height: 220, x: o.x, y: o.y, X: (x) => ((x - s.x[0]) / (s.x[1] - s.x[0])) * 300, Y: (y) => 220 - ((y - s.y[0]) / (s.y[1] - s.y[0])) * 220, setView(x, y) { s.x = x; s.y = y; }, setLabels() {}, setTitle() {}, setTicks() {}, heat(f) { for (const p of [0.01, 0.5, 0.99]) for (const q of [0.01, 0.5, 0.99]) assert.ok(Number.isFinite(f(s.x[0] + p * (s.x[1] - s.x[0]), s.y[0] + q * (s.y[1] - s.y[0]))), o.title); } };
    const me = new Proxy(s, { get: (q, k) => (k in q ? q[k] : (...a) => { if (k === 'path') a[0].forEach((p) => p && p.forEach((z) => assert.ok(Number.isFinite(z), o.title))); else a.forEach((z) => typeof z === 'number' && assert.ok(Number.isFinite(z), `${o.title} ${k}`)); if (k === 'dot') assert.ok(a[0] >= s.x[0] - 1e-9 && a[0] <= s.x[1] + 1e-9 && a[1] >= s.y[0] - 1e-9 && a[1] <= s.y[1] + 1e-9, `off the chart: ${o.title} ${a[0]}, ${a[1]}`); if (k === 'text') assert.ok(!/NaN|undefined|null/.test(a[0])); return me; }) }); return me; };
  const add = (l, c) => { c.el = {}; controls[l] = c; order.push(c); return c; };
  const linreg = (x, y) => { const a = M.mean(x), b = M.mean(y); let p = 0, q = 0; x.forEach((z, i) => { p += (z - a) * (y[i] - b); q += (z - a) ** 2; }); return { predict: (z) => b + (p / q) * (z - a) }; };
  const v = { M: { linreg }, geo: (k) => (k === 'land' ? [] : { clipLine: () => [] }), stage, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { out = f; }, slider: (l, lo, hi, value, o = {}) => add(l, { value, opts: [lo, (lo + hi) / 2, hi].map((x) => (o.int ? Math.round(x) : x)), o }), toggle: (l, value) => add(l, { value, opts: [false, true] }), select: (l, o, value) => add(l, { value, opts: o.map((q) => q.value) }) };
  viz(v); return { controls, put: (l, x) => { const k = Object.keys(controls).find((q) => q.startsWith(l)); assert.ok(k, l); controls[k].value = x; }, draw: () => { draw(); return out(); }, rows: () => rows, order };
}
test('8.7: the day of the jump is printed as computed, before and after the longest day', () => {
  const f = mount(V.monsoonViz); f.put('show', 'planet'); f.put('add land', true); for (const [d, e, on] of [[20, 10, '14 May'], [20, 29, '4 July'], [50, 27, '16 July']]) { f.put('depth', d); f.put('land begins', e); assert.match(f.draw(), new RegExp(`On ${on} it \\*\\*jumps`)); assert.doesNotMatch(f.draw(), /spring/); }
  for (const e of [10, 26, 31]) { const b = M.slabYear(20, e).belt, q = M.beltFacts(b); near(b[q.on] - b[q.on - 1], q.jump, 1e-12); }
  near(M.taken(0), 0.78, 1e-12); near(M.taken(90), 0.48, 1e-12); assert.match(statement('8.7'), /78% of the sunlight at the equator, falling to 48%/);
});
test('8.8 loop: readout and legend for every kind of balance without the limit', () => {
  const g = mount(V.walkerViz), at = (G, D0, D) => { g.put('loop gain', G); g.put('contrast without', D0); g.put('contrast at', D); return g.draw(); }, legend = () => JSON.stringify(g.rows()); g.put('show', 'loop'); g.put('limit', false);
  assert.match(at(2, -1, 4), /grows without end.*below 1\.00 °C it would settle at −1\.0 °C/); assert.match(at(2, -1, 0.9), /goes to \*\*−1\.0/); assert.match(at(2, -1, 1), /nudge would move it off\.\n.*against/); assert.match(at(2, 0, 0), /nudge up would move it off\.\n/); assert.match(at(2, 0, 1), /only balance, 0\.0/); assert.match(at(1, 3, 1), /no steady state/);
  assert.equal(M.steady(0, 1, false)[0].stable, null); for (const D of [0, 3]) { assert.match(at(1, 0, D), new RegExp(`stays \\*\\*${D}\\.0.*\\n.*neither grows nor fades`)); assert.match(legend(), /neither grows nor fades/); assert.doesNotMatch(legend(), /a nudge grows/); }
  assert.match(at(0.8, 6, 1), /30\.0 °C.*\n.*limit is needed/); assert.match(legend(), /its end is above/); assert.match(at(0.6, 3, 1), /7\.5 °C.*\n.*2\.50\.$/); assert.match(legend(), /the run and its end/);
  for (let G = 0; G <= 60; G++) for (let D0 = -30; D0 <= 60; D0 += 3) for (const D of [-3, 0, 1, 9]) { const t = at(G / 20, D0 / 10, D); assert.ok(!/ \.|NaN|undefined|−0\.0/.test(t), t); assert.ok(t.length < 290, t); }
});
test('every combination of ends draws, and the readouts stay short and whole', () => {
  let longest = '', slow = 0; const plain = (t) => t.replace(/\*\*|\$/g, '');
  for (const viz of [V.monsoonViz, V.walkerViz]) { const f = mount(viz); for (const m of f.order[0].opts) { f.order[0].value = m; f.draw(); const live = f.order.slice(1).filter((c) => !c.el.hidden); let combos = [[]]; for (const c of live) combos = combos.flatMap((q) => c.opts.map((x) => [...q, x])); for (const q of combos) { live.forEach((c, i) => { c.value = q[i]; }); const t0 = performance.now(), t = f.draw(); slow = Math.max(slow, performance.now() - t0); assert.ok(!/NaN|undefined|null|Infinity|−0(\.0+)?\b(?!\.)/.test(t), t); if (plain(t).length > longest.length) longest = plain(t); } } }
  console.log('longest', longest.length, longest, '\nslowest draw', slow.toFixed(0), 'ms'); assert.ok(longest.length <= 270);
});
test('the steps of the captions, in order', () => {
  const f = mount(V.monsoonViz); f.put('month', 5); assert.match(f.draw(), /\+8\.9 °C; rain 2\.7/); f.put('month', 8); assert.match(f.draw(), /\+3\.0 °C; rain 8\.2/); f.put('take the rain', 2); assert.match(f.draw(), /0\.9[45]/); f.put('take the rain', 0); f.put('compare', 'aloft'); assert.match(f.draw(), /0\.98/); f.put('compare', 'jet'); assert.match(f.draw(), /same month.*0\.96/);
  f.put('show', 'planet'); assert.match(f.draw(), /20 m deep, no land.*7°N/); f.put('depth', 1); assert.match(f.draw(), /27°N/); f.put('depth', 20); f.put('add land', true); assert.match(f.draw(), /jumps/); f.put('land begins', 40); assert.doesNotMatch(f.draw(), /jumps/);
  const g = mount(V.walkerViz); assert.match(g.draw(), /150°E.*rises/); g.put('look at longitude', 250); assert.match(g.draw(), /110°W.*sinks/); g.put('rule', 27.7); assert.match(g.draw(), /32 of 33/); g.put('test it', 'all'); assert.match(g.draw(), /57 of 61/);
  g.put('show', 'loop'); assert.match(g.draw(), /4\.4 °C/); g.put('wind cools', false); assert.match(g.draw(), /\*\*3\.0 °C/); g.put('wind cools', true); g.put('loop gain', 1); g.draw(); g.put('limit', false); assert.match(g.draw(), /grows without end/); g.put('limit', true); g.put('contrast without', 0); g.put('loop gain', 0.6); assert.match(g.draw(), /\*\*0\.0 °C/); g.put('loop gain', 2); assert.match(g.draw(), /4\.[89] °C.*\n.*keeps itself/); g.put('contrast without', -1); assert.match(g.draw(), /−1\.0 °C\*\*/); g.put('contrast at', 4); assert.match(g.draw(), /3\.4 °C\*\*/);
  g.put('show', 'record'); assert.match(g.draw(), /−0\.71/); g.put('average', 12); assert.match(g.draw(), /−0\.9/); g.put('take the pressure', 1); g.draw(); g.put('average', 1); g.put('take the pressure', 0); g.put('only where', true); assert.match(g.draw(), /396 months with the sea less than 0\.5 °C from normal: \*\*−0\.39/); assert.match(statement('8.8'), /−0\.71 for months and −0\.90/);
});
