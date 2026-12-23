import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/climate/ch07d.model.shared.js';
import { ARCHER, bern, BERN, BAND, PATHS, ASSESSED, HOLES } from '../content/climate/ch07d.data.shared.js';
import { archerAt, bandAt, boreholes, loopEnd, tailViz, rockViz, frostViz } from '../content/climate/ch07d.viz.js';
import { irfInt } from '../content/climate/ch03.shared.js';
import part from '../content/climate/ch07-d.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b} ± ${tol}`);
const air = (P, t, o) => 100 * M.atTime(M.tail(P, o), 'air', t);

/** Run a view without a browser: controls by label, last readout, last legend, and the points that were drawn. */
function mount(viz) {
  const controls = {}, log = { nan: 0 }; let draw, reader, legend;
  const stage = (o) => new Proxy({ el: { style: {} }, bounds: { x: o.x, y: o.y } }, { get: (t, k) => (k in t ? t[k] : (...a) => { const flat = (x) => { if (typeof x === 'number') { if (Number.isNaN(x)) log.nan++; } else if (Array.isArray(x)) x.forEach(flat); }; if (k === 'clip') a[0](); else a.forEach(flat); return undefined; }) });
  const add = (label, value, extra = {}) => (controls[label] = { value, el: { hidden: false }, set(x) { this.value = x; }, ...extra });
  viz({ slider: (l, a, b, x, o = {}) => add(l, x, { a, b, fmt: o.fmt }), toggle: (l, x) => add(l, x), select: (l, o, x) => add(l, x, { options: o.map((q) => q.value) }), button: (l) => add(l, 0), stage, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { reader = f; }, onCleanup() {}, invalidate() {} });
  return { controls, log, read(set = {}) { for (const [k, x] of Object.entries(set)) { assert.ok(controls[k], k); controls[k].value = x; } draw(); const s = reader(); assert.ok(!/NaN|undefined|Infinity|null|object/.test(s), s); assert.equal(log.nan, 0, `NaN drawn: ${s}`); for (const c of Object.values(controls)) if (c.fmt) assert.ok(!/NaN|undefined/.test(c.fmt(c.value))); return s; }, legend: () => legend.map((r) => r[1]) };
}

test('7.8 carbonate chemistry: residual, buffer factor, amount of carbon', () => {
  const k = M.constants(276), z = M.carbonate(M.D0, 2370, k); near(z.p, 280, 1e-6); near(M.SEA_CARBON, 34700, 60); near(z.pH, 8.18, 0.005);
  assert.ok(M.REVELLE > 11 && M.REVELLE < 16); // cold water: about 15 in Archer 2005
  const h = z.h, hco3 = (M.D0 * k[1] * h) / (h * h + k[1] * h + k[1] * k[2]); near(hco3 + 2 * z.c + (416 * k[3]) / (k[3] + h), 2370, 1e-6);
  near(10 ** -5.847, M.constants(298.15)[1], 5e-8); // Lueker et al.: pK1 = 5.847 at 25 °C, S = 35
});
test('7.8 with the carbonate ion held fixed, dissolved carbon grows about as the square root of CO2', () => {
  // two unknowns (dissolved carbon D, alkalinity A), solved by Newton's method for p = 560 and an unchanged carbonate ion
  const k = M.constants(276), base = M.carbonate(M.D0, 2370, k);
  const hold = (p) => { let D = M.D0, A = 2370; const f = (d, a) => { const z = M.carbonate(d, a, k); return [Math.log(z.p / p), z.c - base.c]; }; for (let i = 0; i < 60; i++) { const [u, w] = f(D, A), a = f(D + 0.01, A), b = f(D, A + 0.01), m = [(a[0] - u) / 0.01, (b[0] - u) / 0.01, (a[1] - w) / 0.01, (b[1] - w) / 0.01], q = m[0] * m[3] - m[1] * m[2], dD = (m[3] * u - m[1] * w) / q, dA = (m[0] * w - m[2] * u) / q, s = Math.min(1, 100 / Math.hypot(dD, dA)); D -= s * dD; A -= s * dA; } const [u, w] = f(D, A); near(u, 0, 1e-6); near(w, 0, 1e-4); return D; };
  near(Math.log(hold(560) / M.D0) / Math.LN2, 0.5, 0.05);
});
test('7.8 carbon is conserved and no share is negative', () => {
  for (const P of [100, 1000, 5000]) for (const o of [{}, { land: false }, { warming: false }, { rock: false }, { floor: false, rock: false }, { sea: false, floor: false, rock: false }]) for (const r of M.tail(P, o)) { near(r.air + r.land + r.sea + r.lime + r.rock, 1, 1e-9); for (const k of ['air', 'land', 'sea', 'lime', 'rock']) assert.ok(r[k] > -1e-6, `${P} ${JSON.stringify(o)} ${k} ${r[k]}`); }
});
test('7.8 the result does not depend on the time step', () => { for (const t of [30, 1e3, 1e4, 1e5]) near(air(2000, t), air(2000, t, { per: 80 }), 0.15); });
test('7.8 model against published values', () => {
  for (const t of [10, 100, 1e3]) near(air(500, t), 100 * bern(t), 4, `Bern ${t}`); // adjusted to it
  for (const P of [300, 1000, 2000, 5000]) [1e3, 1e4, 1e5].forEach((t, i) => near(air(P, t), ARCHER.all[P][i], 1.9, `Archer ${P} ${t}`)); // not adjusted to it
  near(100 * bern(1e5), 1.8, 0.06); near(BERN.reduce((s, b) => s + b[0], 0), 0.995, 1e-9); assert.deepEqual(archerAt('all', 1000), ARCHER.all[1000]); assert.equal(archerAt('all', 200), null);
  near(irfInt(100), 52.4, 0.1);
});
test('7.8 numbers in the text', () => {
  near(air(1000, 1e3), 20, 1.5); near(air(1000, 1e4), 10, 1.5); assert.ok(air(1000, 1e5) > 2 && air(1000, 1e5) < 7); near((100 * 560) / (560 + 2500), 18, 0.5);
  const no = { floor: false, rock: false }; near(air(1000, 1e3, no), air(1000, 9e5, no), 0.6);
  const sum = (P) => { const r = M.tail(P, { end: 100, per: 60 }); let s = 0; for (let i = 1; i < r.length; i++) s += ((r[i].t - r[i - 1].t) * (r[i].air + r[i - 1].air)) / 2; return s; }; near(sum(5000) / sum(100), 1.6, 0.05);
  assert.ok(air(500, 1e5, { strength: 6 }) < 2.6);
  // best single lifetime misses by more than a quick part with a lasting share
  const miss = (P, f) => Math.max(...M.tail(P).filter((r) => r.t > 0.9).map((r) => Math.abs(100 * r.air - f(r.t)))); for (const P of [100, 1000, 5000]) { let best = 99; for (let x = 1; x < 5; x += 0.02) best = Math.min(best, miss(P, (t) => 100 * Math.exp(-t / 10 ** x))); assert.ok(best > 18, `${P}: ${best}`); }
});
test('7.9 balance, stability and the published steady states', () => {
  for (const [o, T, ppm] of [[{ V: 2, Te: 9.2 }, 3.89], [{ V: 2 }, 4.87, 863], [{ V: 2, Te: 34 }, 7.02], [{ w: 2 }, -4.87, 90.9]]) { const b = M.balance(o); near(b.T, T, 0.01); if (ppm) near(280 * b.p, ppm, 1); near(M.weathering(b.p, o), o.V ?? 1, 1e-9); assert.ok(M.weathering(b.p * 1.1, o) > (o.V ?? 1)); near(M.settle(o, { end: 12, n: 1200 }).at(-1).T, b.T, 0.02); }
  near(M.recovery({}), 514, 3); near(M.warmth(1, { sun: 1 }), 1.8, 0.03);
  const mountain = M.settle({ w: 2 }); near(mountain[0].W, 2, 1e-9); near(mountain.at(-1).W, 1, 0.01);
  assert.equal(M.balance({ V: 3, max: 2.5 }), null); assert.equal(M.balance({ V: 2, Te: Infinity, alpha: 0 }), null); const c = M.balance({ V: 2, max: 2.5 }); near(M.weathering(c.p, { V: 2, max: 2.5 }), 2, 1e-9);
  const p = M.settle({ V: 1.1 }), b = M.balance({ V: 1.1 }), i = p.findIndex((q) => b.T - q.T < b.T / Math.E); near(p[i].t * 1000, M.recovery({ V: 1.1 }), 45);
});
test('7.9 the 1981 model', () => {
  near(M.whak(1, 1).T, 0, 1e-9); near(4.6 * 2 ** 0.364 - 4.6, 1.3, 0.03); near(M.whak(0.75).T, -18, 0.4); near(M.whak(0.75, 1, false).T, -36, 1); near(M.whak(0.75).T, -17.7, 0.05); near(M.whak(0.75, 1, false).T, -35.1, 0.05); near(M.whak(1, 2).T, 3.34, 0.01); near(M.whak(1, 0.5).p, 0.169, 0.001);
  near(M.yearsToBar(1, 5.9e12) / 1e6, 20, 0.2); near(34 * Math.LN2, 23.6, 0.05); near(45 * Math.LN2, 31, 0.5); near(23 * Math.LN2, 16, 0.5);
});
test('7.14 the thaw model: conservation, starting thaw depths, published ranges', () => {
  near(M.activeLayer(-0.5), 2.5, 1e-9); near(M.activeLayer(-5), 0.7, 1e-9); near(M.activeLayer(-10), 0.2, 1e-9); near(M.pathway(2.5)(2015), 1.09, 1e-9); near(M.pathway(2.5)(2100), 2.5, 1e-9); near(M.pathway(2.5)(2300), 2.5, 1e-9);
  for (const W of [1.5, 1.6, 2, 2.5, 5]) { const f = M.pathway(W); for (let y = 1901; y <= 2300; y++) assert.ok(f(y) >= f(y - 1) - 1e-9 && f(y) <= W + 1e-9, `path ${W} in ${y}: ${f(y)}`); }
  for (const W of [1.5, 2.5, 5]) for (const abrupt of [true, false]) { const r = M.permafrost(M.pathway(W), { abrupt }); for (let i = 1; i < r.co2.length; i++) { assert.ok(r.co2[i] >= r.co2[i - 1] && r.co2[i] + r.ch4[i] <= 0.475 * r.thawed[i] + 1e-9 && r.thawed[i] <= r.frozen); } }
  const r = M.permafrost(M.pathway(2.5)), low = M.permafrost(M.pathway(1.7)), high = M.permafrost(M.pathway(4.3)); near(r.frozen, 710, 1);
  PATHS.years.forEach((t, i) => { for (const [q, k] of [[low, 'low'], [high, 'high']]) { const [, a, b] = PATHS[k].co2[i]; if (!(k === 'low' && t > 2150)) assert.ok(q.at(q.co2, t) > a && q.at(q.co2, t) < b, `${k} ${t} ${q.at(q.co2, t)}`); } });
  const per = r.at(r.co2, 2100) / 2.5; assert.ok(per > ASSESSED.co2[1] && per < ASSESSED.co2[2]); near(per, 18, 3);
  const off = M.permafrost(M.pathway(2.5), { abrupt: false }); near(off.at(off.co2, 2100), r.at(r.co2, 2100), 3); assert.ok(off.at(off.ch4, 2100) < 0.25 * r.at(r.ch4, 2100));
});
test('7.14 stored band, loop and boreholes', () => {
  for (const W of [1.5, 2.5, 4.5]) { const r = M.permafrost(M.pathway(W)); for (const [y, a, b] of bandAt(true, W, 'lo', 'hi')) if (y >= 2020) assert.ok(r.at(r.co2, y) > a && r.at(r.co2, y) < b); }
  assert.equal(BAND.on.length, BAND.W.length); near(18 * 1.65e-3, 0.03, 0.001); near(1000 / 1.65, 606, 0.1); near(606 / 41, 15, 0.3);
  assert.equal(HOLES.length, 20); const d = boreholes.find((h) => h.name === 'Deadhorse'); assert.equal(d.all[0][1], -8.68); assert.equal(d.all.at(-1)[1], -5.6); const g = boreholes.find((h) => h.name === 'Gulkana'); assert.equal(g.all[0][0], 1983); assert.equal(g.all.at(-1)[1], -0.68);
});
test('7.8 readouts at the ends', () => {
  globalThis.window = { __vizStill: true }; const v = mount(tailViz), P = 'CO₂ released at once (PgC)', t = 'time after the release';
  for (const p of [100, 299, 500, 5000]) for (const x of [1, 9.96, 995, 1e6]) for (const bits of [31, 15, 23, 27, 29, 30, 7, 0]) { const s = v.read({ show: 'fate', [P]: p, [t]: x, 'the sea': !!(bits & 1), 'land plants and soil': !!(bits & 2), 'limestone and sea-floor lime': !!(bits & 4), 'silicate rock': !!(bits & 8), 'warming of the sea': !!(bits & 16) }); assert.match(s, /in the air/); }
  assert.match(v.read({ [t]: 1 }), /1 year\*\* after/); assert.match(v.read({ [t]: 1e6 }), /1 million years/);
  for (const p of [100, 5000]) for (const tau of [10, 300, 1e5]) for (const a of [0, 25, 40]) v.read({ show: 'life', [P]: p, 'one lifetime to try (years)': tau, 'share that stays for ever (%)': a });
  for (const k of [0.5, 1, 6]) assert.match(v.read({ show: 'size', 'response of weathering to CO₂ (× standard)': k }), /100,000 years/);
});
test('7.9 readouts at the ends', () => {
  const v = mount(rockViz), base = { show: 'balance' };
  for (const what of ['V', 'w', 'sun']) for (const rule of ['both', 'co2', 'none', 'cap']) for (const x of [0, 0.01, 1, 3]) for (const e of [0, 0.5, 1]) { const s = v.read({ ...base, change: what, 'weathering follows': rule, 'time after the change (million years)': x, 'CO₂ from volcanoes (× today)': [0.25, 1, 4][e * 2], 'ease of weathering (× today)': [0.25, 1, 4][e * 2], 'sunlight (change, %)': [-6, 0, 6][e * 2] }); if (e === 0.5) assert.match(s, /Nothing has changed/); if (what === 'sun' && rule === 'none' && e !== 0.5) assert.match(s, /nothing pulls the climate back/); }
  for (const c of [1.2, 2.5, 5]) for (const V of [1.2, 2.49, 2.5, 4]) { const s = v.read({ change: 'V', 'weathering follows': 'cap', 'most that the rock supply allows (× today)': c, 'CO₂ from volcanoes (× today)': V }); assert.equal(/No balance exists/.test(s), V >= c, s); }
  for (const s of [70, 75, 93, 100, 110]) for (const V of [0.25, 1, 5]) { const x = v.read({ show: 'sun', 'sunlight (% of today)': s, 'CO₂ from volcanoes (× that of 1981)': V }); assert.equal(/Below the freezing/.test(x), M.whak(s / 100, V).T < -12); }
  for (const V of [0.25, 1, 4]) for (const T of [5, 20, 50]) for (const a of [0, 0.5]) for (const S of [1.5, 6]) v.read({ show: 'strong', 'CO₂ from volcanoes (× today)': V, 'warming for 2.7 × weathering (K)': T, 'direct effect of CO₂ (exponent)': a, 'warming for doubled CO₂ (K)': S });
});
test('7.14 readouts at the ends', () => {
  const v = mount(frostViz);
  for (const W of [1.5, 5]) for (const y of [1950, 2000, 2100, 2300]) for (const ab of [true, false]) for (const s of [0.5, 1.5]) v.read({ show: 'thaw', 'global warming in 2100 (°C)': W, year: y, 'sudden collapse in places': ab, 'speed of thaw (× standard)': s, 'decay time of the slow carbon at 5 °C (years)': s === 0.5 ? 10 : 40 });
  for (const g of [1, 18, 41, 600, 606.0606, 1000]) for (const n of [0, 1, 18, 40]) for (const k of [1, 1.65, 2.3]) { const s = v.read({ show: 'loop', 'released per °C (PgC)': g, 'extra uptake by new plants per °C (PgC)': n, 'warming per 1000 PgC (°C)': k }); assert.equal(/never ends/.test(s), ((g - n) * k) / 1000 >= 0.9999, s); }
  for (let i = 1; i <= 20; i++) v.read({ show: 'seen', 'borehole, from warm to cold': i });
});
test('7.8 without lime: the text says when the sea is still mixing', () => {
  const v = mount(tailViz), set = (P, t, land) => ({ show: 'fate', 'CO₂ released at once (PgC)': P, 'time after the release': t, 'limestone and sea-floor lime': false, 'land plants and soil': land });
  for (const P of [100, 1000, 5000]) for (const land of [true, false]) { for (const t of [1, 10, 100]) { const s = v.read(set(P, t, land)); assert.match(s, /still mixing/); const end = +s.match(/about (\d+)% would stay/)[1], now = +s.match(/\*\*([\d.]+)% in the air/)[1]; assert.ok(end < now, s); } for (const t of [3e3, 1e6]) assert.match(v.read(set(P, t, land)), land ? /Sea water and land plants have come into balance/ : /Sea water has come into balance/); }
});
test('7.9 the text names the larger cause, and never praises a feedback that does not help', () => {
  const v = mount(rockViz), at = (s, q) => v.read({ show: 'sun', 'sunlight (% of today)': s, 'CO₂ from volcanoes (× that of 1981)': q });
  for (const [s, q] of [[110, 1.25], [107, 1.25], [110, 2], [95, 1.25]]) assert.match(at(s, q), /the Sun matters more/); assert.match(at(100, 2), /whole change comes from the volcanoes/); assert.match(at(98, 5), /volcanoes matter more/); assert.match(at(110, 1), /takes away 2\.6 K/); assert.match(at(101, 1), /differ little/);
  assert.match(at(90, 0.25), /even colder than with CO₂ held fixed/); assert.match(at(85, 0.25), /nearly the same/); assert.match(at(75, 1), /problem of a faint Sun smaller/);
  for (let s = 70; s <= 110; s++) for (let q = 0.25; q <= 5; q += 0.25) assert.equal(/problem of a faint Sun smaller/.test(at(s, q)), M.whak(s / 100, q).T < -12 && M.whak(s / 100, q).T > M.whak(s / 100, 1, false).T + 1);
});
test('7.9 no absurd CO2 level is printed; recovery times in the caption; easier and harder weathering', () => {
  const v = mount(rockViz), at = (V, T, a) => v.read({ show: 'strong', 'CO₂ from volcanoes (× today)': V, 'warming for 2.7 × weathering (K)': T, 'direct effect of CO₂ (exponent)': a });
  for (const [V, T, a] of [[4, 50, 0], [4, 34, 0], [0.25, 50, 0]]) { const s = at(V, T, a); assert.match(s, /no realistic balance/); assert.doesNotMatch(s, /Recovery takes/); } assert.match(at(2, 13.7, 0.3), /860 ppm of CO₂\. /);
  for (const V of [2, 4]) assert.ok(M.recovery({ V, Te: 34 }) > M.recovery({ V, Te: 13.7 })); assert.ok(M.recovery({ V: 0.25, Te: 34 }) < M.recovery({ V: 0.25, Te: 9.1 })); near(M.ROCKS.C0 / M.ROCKS.F0, 633e3, 1e3);
  const w = (x) => v.read({ show: 'balance', change: 'w', 'ease of weathering (× today)': x }); assert.match(w(0.25), /unchanged: it fell to 0\.25/); assert.match(w(4), /did not raise the final flow: it jumped to 4\.00/);
});
test('7.14 the loop never releases more than the region holds, and its two sentences agree', () => {
  const v = mount(frostViz);
  for (const T0 of [1, 2, 5]) for (const gam of [1, 18, 300, 400, 600, 605, 606, 607, 1000]) for (const green of [0, 40]) for (const k of [1, 1.65, 2.3]) {
    const o = loopEnd(T0, gam, green, k / 1000), from = o.out(o.end) + green * o.end; assert.ok(from <= 1530 + 1e-6); near(T0 + (k / 1000) * o.out(o.end), o.end, 1e-9); // the end lies on both lines
    const s = v.read({ show: 'loop', 'warming from people alone (°C)': T0, 'released per °C (PgC)': gam, 'extra uptake by new plants per °C (PgC)': green, 'warming per 1000 PgC (°C)': k }); assert.equal(/never ends/.test(s), /Running away starts at/.test(s), s); assert.equal(/1530 PgC are gone/.test(s), o.gone); if (!/never ends/.test(s)) assert.doesNotMatch(s, /returns \*\*100/);
  }
  assert.ok(loopEnd(5, 300, 0, 1.65e-3).gone); near(loopEnd(2, 18, 0, 1.65e-3).end, 2 / (1 - 0.0297), 1e-9);
});
test('7.14 boreholes near 0 °C: the range quoted', () => { const w = boreholes.filter((h) => h.mean > -2), t = w.map((h) => h.trend); near(Math.min(...t), 0.02, 0.005); near(Math.max(...t), 0.66, 0.005); assert.equal(w.find((h) => h.trend > 0.5).name, 'Bolvansky 54'); });
test('syllabus identities', () => { assert.deepEqual(part.items.map((i) => i.num), ['7.8', '7.9', '7.14']); });
test('7.8 the key names the published points exactly when they are drawn, whatever was shown before', () => {
  globalThis.window = { __vizStill: true }; const v = mount(tailViz), P = 'CO₂ released at once (PgC)', has = () => /Archer 2005, read from a table/.test(String(v.legend()));
  for (const [p, want] of [[1000, true], [200, false], [300, true], [5000, true], [5000.0000001, true], [299, false], [2000, true]]) { v.read({ show: 'fate', [P]: p }); assert.equal(has(), want, String(p)); }
});
