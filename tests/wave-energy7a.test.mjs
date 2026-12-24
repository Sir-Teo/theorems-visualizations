import test from 'node:test'; import assert from 'node:assert/strict';
import * as H from '../content/energy/ch07a.model.shared.js'; import * as V from '../content/energy/ch07.viz.js'; import chapter from '../content/energy/ch07.js'; import syllabus from '../content/energy/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...s) => s.forEach((x) => assert.ok(text[n].includes(x), `${n}: ${x}`));

test('plan is kept', () => { const c = syllabus.chapters.find((q) => q.n === 7); assert.equal(chapter.title, c.title); assert.deepEqual(chapter.items.map((i) => i.num).slice(0, 3), ['7.1', '7.2', '7.3']); for (const i of chapter.items.slice(0, 3)) { const p = c.items.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); } });

test('7.1 worked table, limits, energy balance', () => {
  for (const [kV, I, MW, eta] of [[35, 1649.6, 24.49, 80.33], [69, 836.7, 6.301, 94.07], [110, 524.9, 2.479, 97.58], [230, 251.0, 0.567, 99.44], [400, 144.3, 0.1875, 99.81]]) { const z = H.line({ P: 1e8, V: kV * 1e3, R: 3 }); near(z.I, I, 0.06); near(z.loss / 1e6, MW, 0.006); near((100 * 1e8) / z.sent, eta, 0.01); }
  for (const [kV, MW] of [[35, 75], [69, 7.248], [110, 2.61]]) near(H.line({ P: 1e8, V: kV * 1e3, R: 3, hold: 'station' }).loss / 1e6, MW, 0.001); near(H.line({ P: 1e8, V: 20e3, R: 3, hold: 'station' }).most / 1e6, 33.33, 0.01); assert.equal(H.line({ P: 1e8, V: 20e3, R: 3, hold: 'station' }).ok, false);
  for (const pf of [0.7, 0.9, 1]) for (const kV of [60, 110, 300]) for (const far of [false, true]) { const z = H.line({ P: 1e8, V: kV * 1e3, R: 3, pf, hold: 'station', far }); near(z.station / (kV * 1e3), 1, 1e-9); near(z.loss, z.sent - H.SQ3 * z.town * z.I * pf, 1e-3 * 1e8 * 1e-3); near(z.at(1).V, z.town, 1e-6); near(z.at(1).P, 1e8, 1e-3);
    const phase = Math.acos(pf), Vs = Math.hypot(z.town / H.SQ3 + z.I * 3 * Math.cos(phase), z.I * 3 * Math.sin(phase)) * H.SQ3; near(Vs / (kV * 1e3), 1, 1e-9); } // phasors, independently
  const m = H.leastStation(1e8, 3); near(m, 34641, 0.5); near(H.line({ P: 1e8, V: m * (1 + 1e-9), R: 3, hold: 'station' }).loss / 1e8, 1, 1e-3); says('7.1', '\\frac{V^2}{4R}', 'half of the power sent is lost');
  const a = H.line({ P: 1e8, V: 7e4, R: 3 }), b = H.line({ P: 1e8, V: 3.5e4, R: 3 }); near(b.loss / a.loss, 4, 1e-12);
});
test('7.1 Kelvin: his own numbers, the least cost, equal halves, no length', () => {
  near(H.bestSection(21) * 1e4, 0.4, 0.01); near(1 / (H.bestSection(1) * 1e4), 53, 0.3); near(H.bestDensity() / 1e6, 0.53, 0.005); near(2 * Math.sqrt(H.bestSection(21) / Math.PI) * 100, 0.71, 0.005); says('7.1', '1/53', '0.53 A/mm²');
  for (const dear of [0.2, 1, 5]) for (const L of [1e4, 5e5]) { const I = 500, A = H.bestSection(I, dear), y = H.yearly({ A, I, L, dear }); near(y.metal / y.heat, 1, 1e-12); for (const k of [0.8, 0.99, 1.01, 1.3]) assert.ok(H.yearly({ A: A * k, I, L, dear }).sum > y.sum); }
});
test('7.2 copper, reach, transformers, covering', () => {
  for (const [q, mm2, kg] of [[{ V: 110, L: 800 }, 2274, 32600], [{ V: 110, L: 1609 }, 4574, 131900], [{ V: 1000, L: 1609, kind: 'high' }, 55.35, 1596], [{ V: 3000, L: 1609, kind: 'high' }, 6.15, 177.3]]) { const z = H.feeder({ P: 1e5, f: 0.1, ...q }); near(z.A * 1e6 / mm2, 1, 1e-3); near(z.mass / kg, 1, 1e-3); }
  const two = H.feeder({ P: 1e5, f: 0.1, V: 110, L: 800 }), three = H.feeder({ P: 1e5, f: 0.1, V: 110, L: 800, kind: 'three' }); near(three.mass / two.mass, 0.375, 1e-12); says('7.2', '37.5%');
  near(H.reach(110, 0.1, 1e6), 320, 0.5); near(H.reach(110, 0.1, 2e6), 160, 0.5); says('7.2', '320 m', '160 m');
  for (const t of [0, 0.02, 0.05]) for (const f of [0.1, 0.2]) { const z = H.feeder({ P: 1e5, f, V: 3000, L: 2000, t, kind: 'high' }); if (!z.ok) { assert.ok(1.1 * 0.95 ** 2 < 1); continue; } near(z.sent / 1e5, 1 + f, 1e-12); near((2 * H.COPPER.rho * 2000 * z.I ** 2) / z.A, z.g * (1e5 / (1 - t)), 1e-6); } assert.ok(H.wireShare(0.1, 0.05) < 0); assert.ok(H.wireShare(0.11, 0.05) > 0);
  for (const r of [90, 160, 320, 501, 640, 1200, 2200, 3000, 4472, 4473, 9000]) { const c = H.cover(8000, 4000, r), p = c.points(); assert.equal(p.length, c.count); for (let x = 0; x <= 8000; x += 100) for (let y = 0; y <= 4000; y += 100) assert.ok(p.some((q) => Math.hypot(q[0] - x, q[1] - y) <= r + 1e-6), `${r}: ${x} ${y}`); assert.ok(c.count >= 32e6 / (Math.PI * r * r)); }
  let last = Infinity; for (let r = 80; r < 5000; r *= 1.02) { const n = H.cover(8000, 4000, r).count; assert.ok(n <= last * 1.02, `${r} ${n} ${last}`); last = Math.min(n, last); } assert.equal(H.cover(8000, 4000, 4473).count, 1);
});
test('7.2 the line of 1891', () => {
  near(H.lauffenWire(), 232.7, 0.05); near((3 * 170e3 * Math.PI * 0.002 ** 2 * H.COPPER.density) / 1e3, 57.4, 0.1); const [a, b] = H.LAUFFEN.tests.map((t) => H.lauffen(180 * 735.5, t.V, t.mean)); near(a.x, 0.1605, 2e-4); near(b.x, 0.0493, 1e-4); for (const z of [a, b]) { near(z.total + z.line + z.ends, 1, 1e-12); near(z.end * z.end * z.wire, z.total, 1e-12); }
  for (const hp of [50, 300]) for (const t of H.LAUFFEN.tests) assert.ok(H.lauffen(hp * 735.5, t.V, t.mean).end < 1);
});
test('7.3 star load: identity, cut neutral against Kirchhoff, published cases', () => {
  for (const [g, N, m] of [[[1, 1, 1], 0, 3], [[1, 1, 0.5], 0.5, 2.5], [[1, 0.5, 0], 0.866, 1.5], [[1, 1, 0], 1, 2], [[1, 0, 0], 1, 1]]) { const z = H.star(g); near(z.neutral, N, 1e-3); near(z.ripple, N, 1e-3); near(z.mean, m, 1e-12); }
  for (const g of [[1, 1, 1], [0.3, 0.9, 0.55], [1, 0.05, 0], [0, 1, 1]]) for (const phi of [0, 0.7, 1.3]) for (const n of [true, false]) { const z = H.star(g, phi, n), T = H.seq(0, 2 * Math.PI, 3600, (t) => z.power(t).total), hi = Math.max(...T), lo = Math.min(...T); near((hi - lo) / 2, z.ripple, 1e-5); near((hi + lo) / 2, z.mean, 1e-5); if (!n) near(z.neutral, 0, 1e-12); else near(z.neutral, z.ripple, 1e-12); if (new Set(g).size === 1) near(z.ripple, 0, 1e-12); }
  const s = H.star([1, 0, 0], Math.PI / 3); near(Math.max(...H.seq(0, 6.2832, 2000, (t) => s.power(t).total)), 1.5, 1e-4); near(Math.min(...H.seq(0, 6.2832, 2000, (t) => s.power(t).total)), -0.5, 1e-4);
  near(H.star([1, 1, 0], 0, false).volts[0], Math.sqrt(3) / 2, 1e-12); near(H.star([1, 0, 0], 0, false).volts[0], 0, 1e-12);
});
test('7.3 unequal loads with different angles can keep one of the two conclusions, never both', () => {
  const run = (Y) => { const at = (k) => Y.reduce((s, [g, b], j) => { const t = (-2 * Math.PI * k * j) / 3; return [s[0] + g * Math.cos(t) - b * Math.sin(t), s[1] + g * Math.sin(t) + b * Math.cos(t)]; }, [0, 0]); return [1, 2].map((k) => Math.hypot(...at(k))); }; // neutral current, swing of the power
  const r = 1 / Math.sqrt(3), a = run([[1, 0], [0, -r], [0, r]]), b = run([[1, 0], [0, r], [0, -r]]); near(a[0], 0, 1e-12); near(a[1], 2, 1e-12); near(b[0], 2, 1e-12); near(b[1], 0, 1e-12); says('7.3', 'at least one of the two fails', 'between −1 and 3 times');
  const T = H.seq(0, 2 * Math.PI, 720, (t) => [[1, 0], [0, -r], [0, r]].reduce((s, [g, q], k) => { const x = t - H.THETA[k]; return s + 2 * Math.cos(x) * (g * Math.cos(x) - q * Math.sin(x)); }, 0)); near(Math.min(...T), -1, 1e-4); near(Math.max(...T), 3, 1e-4);
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 300; i++) { const Y = [0, 1, 2].map(() => [rnd(), rnd() - 0.5]); assert.ok(Math.max(...run(Y)) > 1e-4); }
});
test('7.3 numbers of phases, third harmonic, metal table', () => {
  for (const [n, back] of [[1, 1], [2, Math.SQRT2], [3, 0], [4, 0], [6, 0]]) { const z = H.equalLoads(n); near(z.backShare, back, 1e-12); near(z.hi - z.lo, n === 1 ? 2 : 0, 1e-12); near(z.total(0.3) - n * (n === 1 ? 2 * Math.cos(0.3) ** 2 : 1), 0, 1e-12); }
  const h = H.equalLoads(3, 0.3); near(h.hi - h.lo, 0, 1e-12); near(h.backShare, 0.9 / Math.sqrt(1.09), 1e-12); assert.ok(H.equalLoads(2, 0.3).hi - H.equalLoads(2, 0.3).lo > 1);
  for (const [span, size, row] of [['earth', 'peak', [1, 1, 4, 2.914, 0.5]], ['earth', 'rms', [1, 1, 4, 2.914, 1]], ['wires', 'rms', [1, 4 / 3, 4 / 3, 1.943, 4 / 3]], ['wires', 'peak', [1, 4 / 3, 4 / 3, 1.943, 2 / 3]]]) ['three', 'one', 'earthed', 'two', 'dc'].forEach((s, i) => near(H.metal(s, span, size), row[i], 1e-3));
  { const c = H.wireCurrents('two', 'earth', 'peak'); near((3 * c.reduce((s, x) => s + x * x, 0)), 3, 1e-12); says('7.3', '3.00 instead of 2.91', '3/4 of the metal'); }
  // power check: currents times voltages give unit power
  near(3 * H.wireCurrents('three', 'wires', 'rms')[0] / H.SQ3, 1, 1e-12); near(2 * H.wireCurrents('two', 'wires', 'rms')[0] / Math.SQRT2, 1, 1e-12); near(H.wireCurrents('dc', 'earth', 'peak')[0] * 2 * Math.SQRT2, 1, 1e-12);
});

/* Runs the views without a browser, to test what readouts and legends say. */
function run(fn) {
  const controls = [], buttons = {}, stages = []; let draw, read, legend, opts; const add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false, style: {} }, ...o, set: (x) => { c.value = o.int ? Math.round(x) : x; } }; controls.push(c); return c; };
  const ctx = new Proxy({}, { get: () => (...a) => { assert.ok(a.every((x) => typeof x !== 'number' || Number.isFinite(x))); }, set: () => true });
  const stage = (o) => { const s = { o, ctx, el: { style: {} }, canvas: { style: {}, addEventListener() {} }, xr: o.x ?? [-9, 9], yr: o.y ?? [-9, 9], calls: [], get bounds() { return { x: s.xr, y: s.yr }; }, X: (x) => ((x - s.xr[0]) / (s.xr[1] - s.xr[0])) * 300, Y: (y) => ((s.yr[1] - y) / (s.yr[1] - s.yr[0])) * 300, setLabels() {}, setTicks() {}, setTitle() {}, setView: (x, y) => { assert.ok([...x, ...y].every(Number.isFinite) && x[1] > x[0] && y[1] > y[0], `${o.title} ${x} ${y}`); s.xr = x; s.yr = y; } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { t.calls.push([k, a]); }) }); };
  let named = []; fn({ stage, color: (c) => { named.push(c); return c; }, select: (l, o, d) => add(l, d, { options: o.map((q) => q.value ?? q) }), slider: (l, a, b, d, o = {}) => add(l, d, { min: a, max: b, int: o.int }), button: (l, f) => { buttons[l] = f; return { hidden: false }; }, invalidate() {}, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, animate: (f, o) => { draw = f; opts = o; }, readout: (f) => { read = f; } });
  const go = (set = {}, time = opts?.still ?? 0) => {
    for (const [l, x] of Object.entries(set)) { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); if (c.options) assert.ok(c.options.includes(x), x); else assert.ok(x >= c.min && x <= c.max, `${l} ${x}`); c.value = x; } stages.forEach((s) => { s.calls = []; }); named = []; draw(time); const out = read(), at = JSON.stringify(set) + out, plain = out.replace(/\*\*|\$|\\[a-z]+|\\/g, '');
    assert.doesNotMatch(out, /NaN|undefined|Infinity|null|−0(\.0+)?(?![.\d])/, at); assert.ok(plain.length <= 300, `${plain.length} characters ${at}`);
    const shown = stages.filter((s) => s.el.style.display !== 'none'), used = JSON.stringify(shown.flatMap((s) => s.calls)) + named.map((c) => `"${c}"`).join();
    for (const r of legend) assert.ok(used.includes(`"${r[0]}"`), `legend ${r[1]} ${at}`); const names = new Set([...legend.map((q) => q[0]), 'ink', 'muted', 'faint', 'grid']); for (const q of used.matchAll(/"color":"(\w+)"/g)) assert.ok(names.has(q[1]) || q[1] === 'red', `${q[1]} without a legend entry ${at}`);
    for (const s of shown) for (const [k, a] of s.calls) { const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x)); if (k !== 'path') assert.ok(!bad(a), `${k} ${at}`); if (k === 'dot') assert.ok(a[0] >= s.xr[0] - 1e-9 && a[0] <= s.xr[1] + 1e-9 && a[1] >= s.yr[0] - 1e-9 && a[1] <= s.yr[1] + 1e-9, `${s.o.title}: dot off the chart ${a.slice(0, 2)} in ${s.xr} ${s.yr} ${at}`); }
    return out;
  };
  return Object.assign(go, { buttons, stages, controls, value: (l) => controls.find((q) => q.label.startsWith(l)).value });
}
const REAL = (o, re) => { const q = re.exec(o); assert.ok(q, `${re} in ${o}`); return Number(q[1].replace('−', '-').replace(/,/g, '')); };
test('7.1 view: readouts everywhere, the caption done in order', () => {
  const r = run(V.highVoltageViz); for (const hold of ['town', 'station']) for (const V of [10, 34, 35, 50, 120, 400, 500]) for (const P of [10, 100, 200]) for (const c of [0.7, 0.95, 1]) r({ show: 'line', 'voltage is held': hold, 'line voltage': V, 'power the town': P, 'power factor': c });
  const o = r({ 'voltage is held': 'town', 'line voltage': 35, 'power the town': 100, 'power factor': 1 }); near(REAL(o, /\*\*([\d.]+) MW are lost/), 24.5, 0.01); assert.match(o, /\*\*4\.00\*\*, as the law says/); near(REAL(r({ 'line voltage': 70 }), /\*\*([\d.]+) MW are/), 6.12, 0.01); near(REAL(r({ 'voltage is held': 'station', 'line voltage': 35 }), /\*\*([\d.]+) MW are/), 75, 0.05); assert.match(r({ 'line voltage': 34.6 }), /at most 99\.8 MW/); assert.match(r({ 'line voltage': 34 }), /need at least 34\.7 kV/);
  { const A = (o) => REAL(o, /([\d,]+) A flow/), one = A(r({ 'voltage is held': 'town' })); assert.ok(A(r({ 'power factor': 0.7 })) > 1.4 * one); }
  for (const P of [10, 200]) for (const c of [0.7, 1]) { r({ 'voltage is held': 'station', 'power the town': P, 'power factor': c, 'line voltage': 500 }); const s = r.stages.find((q) => q.o.title === 'Heat lost against voltage'); for (const [k, a] of s.calls) if (k === 'path') for (const [, y] of a[0]) assert.ok(!(y > s.yr[1]) && !(y < s.yr[0]), `curve leaves the chart ${y}`); }
  for (const V of [10, 35, 110, 500]) for (const A of [20, 300, 10000]) for (const L of [10, 500]) for (const d of [0.2, 1, 5]) r({ show: 'wire', 'line voltage': V, 'section of': A, 'length of': L, 'price of': d });
  for (const V of [10, 35, 110, 500]) for (const d of [0.2, 1, 5]) { r({ 'line voltage': V, 'price of': d }); r.buttons['take the cheapest wire'](); assert.ok(r.value('section of') >= 20 && r.value('section of') <= 30000, `${V} ${d} ${r.value('section of')}`); }
});
test('7.2 view: readouts everywhere, the caption done in order', () => {
  const r = run(V.warOfCurrentsViz); assert.match(r(), /320 m.*135 stations/s); assert.match(r({ system: 'three' }), /640 m.*40 stations/s); assert.match(r({ system: 'high' }), /\*\*1 station\*\*/); assert.match(r({ 'loss in each': 5 }), /Nothing is left/); assert.match(r({ 'loss allowed': 11 }), /\*\*549 stations/); assert.match(r({ 'loss allowed': 17 }), /\*\*1 station\*\*/); says('7.2', '549 stations', 'at 17% one');
  for (const s of ['two', 'three', 'high']) for (const V of [500, 3000, 10000]) for (const f of [5, 10, 11, 20]) for (const t of [0, 2, 2.5, 5]) for (const J of [0.5, 1, 2]) r({ system: s, 'high voltage': V, 'loss allowed': f, 'loss in each': t, 'current density': J });
  r({ system: 'high', 'high voltage': 3000, 'loss allowed': 11, 'loss in each': 5, 'current density': 1 }); { const s = r.stages.find((q) => q.o.title === 'Stations needed'); for (const [k, a] of s.calls) if (k === 'path') for (const [, y] of a[0]) assert.ok(!(y > s.yr[1]), `stations curve leaves the chart ${y}`); }
  for (const V of [500, 3000, 10000]) for (const f of [5, 10, 20]) for (const t of [0, 2, 5]) for (const L of [0.1, 1.6, 10]) r({ show: 'copper', 'high voltage': V, 'loss allowed': f, 'loss in each': t, 'distance': L });
  { const q = (o) => r({ show: 'copper', 'high voltage': 3000, 'loss allowed': 10, 'loss in each': 2, distance: 1.6, ...o }); assert.doesNotMatch(q(), /Too thin/); assert.match(q({ 'high voltage': 10000, distance: 0.1 }), /160 A\/mm².*Too thin.*\(three wires, high voltage\)/s); assert.match(q({ distance: 0.1, 'loss allowed': 20 }), /110 V, three wires, high voltage/); assert.match(q({ 'high voltage': 500, 'loss allowed': 11, 'loss in each': 5 }), /multiplies the bill by 3\.1/); near(H.feeder({ P: 1e5, L: 100, V: 1e4, f: 0.2, kind: 'high' }).J / 1e6, 581.4, 0.1); }
  for (const L of [0.1, 0.3, 1, 10]) { r({ show: 'copper', distance: L }); const s = r.stages.find((q) => q.o.title.startsWith('Copper wires')), [, m] = s.calls.find((c) => c[0] === 'measure'), label = s.calls.find((c) => c[0] === 'text' && c[1][1] === m[2])[1][0]; assert.equal(Number(label.replace(' mm', '').replace(',', '')), Number((m[2] - m[0]).toPrecision(6))); assert.ok(m[2] - m[0] > 0.1 * s.xr[1]); }
  for (const h of [50, 180, 300]) for (const k of [5, 14, 25, 30]) r({ show: 'river', 'power leaving': h, 'voltage between': k });
});
test('7.3 view: readouts everywhere, the caption done in order', () => {
  const r = run(V.threePhaseViz); assert.match(r(), /no swing at all.*carries \*\*nothing/s); assert.match(r({ 'load angle': 60 }), /no swing/); assert.match(r({ 'load angle': 0, 'lamps on phase c': 0.5 }), /±0\.50, that is \*\*20%.*\*\*0\.50\*\*/s); assert.match(r({ 'neutral wire': 'off' }), /a 92%, b 92%, c 120%/);
  for (const a of [0, 0.05, 1]) for (const b of [0, 0.5, 1]) for (const c of [0, 1]) for (const p of [0, 45, 80]) for (const n of ['on', 'off']) for (const t of [0, 1.1, 12]) r({ show: 'load', 'lamps on phase a': a, 'lamps on phase b': b, 'lamps on phase c': c, 'load angle': p, 'neutral wire': n }, t);
  for (const n of ['1', '2', '3', '4', '6']) for (const h of [0, 5, 50]) { const o = r({ show: 'count', phases: n, 'third harmonic': h }); assert.equal(/stands still/.test(o), +n === 3 || +n === 6 || (h === 0 && +n > 1), o); assert.equal(/\*\*nothing/.test(o), +n === 4 || +n === 6 || (+n === 3 && !h), o); }
  for (const s of ['wires', 'earth']) for (const z of ['rms', 'peak']) for (const y of ['one', 'earthed', 'two', 'dc']) { for (const m of [0.25, 1, 6]) r({ show: 'metal', 'same voltage': s, 'counted as': z, rival: y, metal: m }); r.buttons['match the loss'](); assert.match(r(), /\*\*as much\*\*/); }
});
