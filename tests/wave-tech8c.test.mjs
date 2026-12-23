// TECH 8.8, 8.9, 8.10: data against printed totals, models against independent facts, and the views run without a browser at the ends of their sliders.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/tech/ch08c.model.shared.js';
import * as D from '../content/tech/ch08c.data.shared.js';
import { railwayTimeViz, rocketViz, screwViz } from '../content/tech/ch08c.viz.js';
import part from '../content/tech/ch08-c.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} is not within ${tol} of ${b}`), sum = (a) => a.reduce((s, x) => s + x, 0);
const clock = (s) => { const [h, m, q] = s.split(':').map(Number); return h * 3600 + m * 60 + q; };

test('Rainhill runs: sums, clock times and speeds agree with the printed page', () => {
  D.ROCKET_RUNS.forEach((J, j) => {
    near(sum(J.east), J.printedEast, 0); near(sum(J.west), J.printedWest, 1); assert.equal(clock(J.end) - clock(J.start), J.printedTotal);
    const R = M.RUNS.filter((r) => r.j === j); for (let i = 1; i < R.length; i++) { const gap = R[i].at - R[i - 1].at - R[i - 1].s; assert.ok(gap > 110 && gap < 280, `turn ${gap}`); }
    assert.ok(R.at(-1).at + R.at(-1).s < J.printedTotal);
  });
  assert.equal(M.RUNS.length, 40); near(M.speeds().best, 24.1, 0.05); assert.equal(M.RUNS.findIndex((r) => r.mph === M.speeds().best), 38);
  near(M.speeds([0]).east, 14.4, 0.05); near(M.speeds([1]).east, 15.7, 0.05); near(M.speeds([0]).overall, 10.9, 0.06); near(M.speeds([1]).overall, 11.9, 0.06);
  near(sum(D.ROCKET_RUNS.map((j) => j.printedTotal)) / 60, 369, 0.5);
});

test('steam: IAPWS check values, and Britannica’s pull formula', () => {
  near(M.steamAt(373.1243).pa, 101325, 2); near(M.steamAt(373.1243).kg, 0.597586, 1e-5); near(1 / M.densityOf(65), 6.655, 0.01); near(M.pressureOf(M.densityOf(33)), 33, 0.01);
  near((0.85 * 149 / 0.85 * 19 ** 2 * 26) / 75, 18647, 5); near(M.GEAR * M.FULL, 794, 1); near(M.GEAR, 18.7, 0.01);
});

test('three limits: flat, then falling; expansion holds the power up', () => {
  const v = M.runOut(18.24); near(M.waterNeeded(v), 18.24, 1e-9); near(M.waterNeeded(2 * v), 2 * 18.24, 1e-9);
  for (const early of [false, true]) { let last = Infinity; for (let x = 0; x <= 60; x += 0.5) { const p = M.pulls(x, 18.24, 0.2, early).pull; assert.ok(p <= last + 1e-9 && p >= 0); last = p; } }
  const hp = (x, e) => M.horsepower(M.pulls(x, 18.24, 0.3, e).pull, x); assert.ok(hp(40, false) < 0.3 * hp(v, false)); assert.ok(hp(40, true) > hp(v, true));
  assert.equal(M.pulls(0, 18, 0.05).limit, 'rail'); assert.equal(M.pulls(0, 18, 0.3).limit, 'cylinder'); assert.equal(M.balance(120, 18, 0.05), 0);
  const end = M.balance(17, 18.24, 0.2); near(M.pulls(end, 18.24, 0.2).pull, 153, 0.1); assert.ok(end > M.speeds().best, 'the ceiling lies above the best measured run');
});

test('tubes and blast: surfaces, measured engines, stable feedback', () => {
  near(M.tubesOf(25).area, 117.8, 0.05); near(M.tubesOf(1).area, 23.6, 0.05); near(M.tubesOf(100).area / M.tubesOf(25).area, 2, 1e-9);
  const w = (k) => { const e = D.ENGINES.find((x) => x.key === k); return [M.boiled(e.water * e.per, e.fire + e.tubes), e.water]; }; near(...w('rocket'), 0.01); near(...w('old'), 0.01); near(w('pareil')[0], 36, 0.2);
  near(M.steady(25, M.RAINHILL), 18.24, 0.01); near(M.steady(25, M.BETTER), 30, 0.01);
  for (const n of [1, 5, 25, 100]) for (const b of [0, M.RAINHILL, M.BETTER]) { const s = M.steady(n, b), h = 0.01, slope = (M.boiled(M.BARE + b * (s + h), M.areaOf(n)) - M.boiled(M.BARE + b * (s - h), M.areaOf(n))) / (2 * h); assert.ok(slope < 1); }
  const both = M.steady(25, M.BETTER) - M.steady(1, M.BETTER), bare = M.steady(25, 0) - M.steady(1, 0); assert.ok(both > 5 * bare, 'tubes matter most with a hard fire');
});

test('clocks: 4 minutes per degree, printed offsets, journeys', () => {
  near(-M.offset(M.place('reading').lon), 3.89, 0.05); near(-M.offset(M.place('bridgwater').lon), 12, 0.05); near(M.bestRate(), 4.3, 0.01); assert.equal(M.NOTICE.length, 7);
  for (let k = 0; k < 8; k++) { const s = M.stopsOf(k); assert.equal(s[0].key, 'paddington'); assert.equal(s.at(-1).key, 'bassett'); for (let i = 1; i < s.length; i++) assert.ok(s[i].at > s[i - 1].at && s[i].lon < s[i - 1].lon); assert.ok(s.at(-1).at - s[0].at <= 180); const r = M.reversed(s); near(r.at(-1).at - r[0].at, s.at(-1).at - s[0].at, 0); }
  near(M.stopsOf(0).at(-1).at - 480, 173, 0); const city = (n, y) => M.clockNow(D.CITIES.find((c) => c.name === n), y); near(city('New York', 1890).gap, -(3 + 58 / 60), 0.01); near(city('Chicago', 1890).gap, -9.4, 0.01); near(city('Dublin', 1920).gap, 25.35, 0.01); assert.ok(city('Dublin', 1900).own); near(city('Bristol', 1850).gap, 10.39, 0.01); near(city('Berlin', 1900).gap, 6.53, 0.01);
});

test('ships: Bourne’s table, momentum theory, coal', () => {
  for (const t of D.TRIALS) near(M.usefulHp(t.thrust, t.knots), t.printed, 0.01 * t.printed, t.name);
  const T = 10505, V = 2.8 * M.KNOT, w = M.induced(T, 2.8, 9); near(2 * M.SEA * (Math.PI / 4) * 81 * (V + w) * w, T, 1e-6); near(M.idealShare(T, 2.8, 9), 0.512, 0.003); near(M.idealShare(T, 2.8, 9), 2 / (1 + Math.sqrt(1 + M.loading(T, 2.8, 9))), 1e-9); near(M.idealHp(T, 0, 9), 123, 1);
  near(M.idealHp(8 * T, 0, 9) / M.idealHp(T, 0, 9), 8 ** 1.5, 1e-9); for (const t of D.TRIALS) assert.ok(M.usefulHp(t.thrust, t.knots) / t.ihp < M.idealShare(t.thrust, t.knots, 9));
  near(M.drift(299.8, 140.7), 2.8, 1e-4); near(M.screwPull(299.8, 2.8), 10505, 0.1); near(M.drift(M.holdRatio() * 200, 200), 0, 0.02); assert.ok(M.OPEN[0] < 1 && M.OPEN[1] > 1 && M.OPEN[1] < 299.8 / 140.7); near(M.OPEN[0], 0.92, 0.01); near(M.OPEN[1], 1.32, 0.01);
  for (const r of [60, 200, 400]) for (const a of [60, 200, 400]) { const d = M.drift(r, a), p = d > 0 ? M.usefulHp(M.screwPull(r, d), d) / r : M.usefulHp(M.paddlePull(a, -d), -d) / a; assert.ok(p < M.LOSS, 'no more work out than in'); }
  near(M.coalFor(1340, 3220, 8.66, 4.7), 600, 1e-9); near(M.coalFor(2680, 1000, 9, 2) / M.coalFor(1340, 1000, 9, 2), 1.587, 0.001);
  const y = D.TONNAGE.find((r) => r[2] > r[1]); assert.equal(y[0], 1883); assert.equal(D.TONNAGE.reduce((a, r) => (r[1] > a[1] ? r : a))[0], 1865);
});

/** A stand-in for the runtime: controls hold values, stages swallow drawing and record points that leave the panel. */
function run(viz) {
  const ctl = {}, off = []; let draw, say, legend = [];
  const stage = (o) => { let [x, y] = [o.x, o.y]; const s = { el: { style: {} }, setView: (a, b) => { x = a; y = b; }, dot: (a, b) => { assert.ok(Number.isFinite(a) && Number.isFinite(b), 'dot not finite'); const e = 1e-6; if (a < x[0] - e || a > x[1] + e || b < y[0] - e || b > y[1] + e) off.push([o.title, a, b, x, y]); }, path: (p) => p.forEach((q) => assert.ok(q === null || q.every(Number.isFinite), 'path')), dots: (p) => p.forEach((q) => assert.ok(q.every(Number.isFinite))) }; return new Proxy(s, { get: (t, k) => t[k] ?? ((...a) => { a.forEach((z) => { if (typeof z === 'number') assert.ok(!Number.isNaN(z), `${o.title} ${String(k)}`); if (typeof z === 'string') assert.ok(!/NaN|undefined|Infinity/.test(z), z); }); }) }); };
  const make = (name, c) => { c.el = {}; ctl[name] = c; return c; };
  const v = { stage, slider: (n, lo, hi, x) => make(n, { lo, hi, value: x, set(q) { this.value = q; } }), toggle: (n, x) => make(n, { value: x, flags: [false, true] }), select: (n, o, x) => make(n, { value: x, options: o.map((q) => q.value ?? q) }), button: (n, f) => make(n, { click: f }), onCleanup() {}, invalidate() {}, shareState() {}, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { say = f; } };
  viz(v); const go = () => { off.length = 0; draw(); const t = say(); assert.ok(t.length > 40 && !/NaN|undefined|Infinity|−0\b(?!\.)|(?<![.\d])1 minutes\b/.test(t), t); assert.deepEqual(off, [], `points outside: ${JSON.stringify(off[0])} ${t}`); for (const r of legend) assert.ok(r[0] && r[1] && !/undefined|NaN/.test(r[1])); return t; };
  return { ctl, go, legend: () => legend };
}
for (const [name, viz] of [['rocket', rocketViz], ['railway time', railwayTimeViz], ['screw', screwViz]]) test(`${name}: every mode, choice and slider end draws and speaks`, () => {
  const { ctl, go } = run(viz), modes = ctl.show.options, all = Object.entries(ctl).filter(([n]) => n !== 'show');
  for (const m of modes) { ctl.show.value = m; const base = all.map(([, c]) => c.value); go(); for (const [, c] of all) for (const [, d] of all) { const vals = (z) => z.options ?? z.flags ?? (z.lo === undefined ? [] : [z.lo, (z.lo + z.hi) / 2, z.hi].map((q) => (Number.isInteger(z.lo) && Number.isInteger(z.hi) && z.hi - z.lo < 200 ? Math.round(q) : q))); for (const p of vals(c)) for (const q of vals(d)) { c.value = p; d.value = q; go(); } all.forEach(([, z], i) => { z.value = base[i]; }); } }
});

test('readouts say what the text says', () => {
  const R = run(rocketViz); R.ctl.show.value = 'runs'; assert.match(R.go(), /3 min 44 s.*24\.1 mph/); R.ctl.show.value = 'pull'; R.ctl['grip of the wheels on the rail (share of the weight on them)'].value = 0.05; assert.match(R.go(), /\*\*grip\*\*/);
  const L = run(railwayTimeViz); const t = L.go(); assert.match(t, /2 h 46 min/); assert.match(t, /2 h 53 min/); assert.match(t, /Steventon/); L.ctl['turn the train round (made up)'].value = true; assert.match(L.go(), /3 h/);
  const S = run(screwViz); assert.match(S.go(), /10,505 lb.*2\.8 knots.*2\.13 times/s); S.ctl['Give both the same power'].click(); assert.match(S.go(), /too close to call.*fair pull/s); S.ctl.show.value = 'coal'; assert.match(S.go(), /45%/);
});

test('timetable: every printed stop of the eight through trains', () => {
  const page = { drayton: '- - - 12:26 - - - 21:21', slough: '8:35 9:35 10:35 12:38 14:35 16:35 19:35 21:33', maidenhead: '- - 10:47 12:50 14:47 16:47 - 21:45', twyford: '- 10:03 - 13:09 15:05 17:05 - -', reading: '9:13 10:15 11:15 13:21 15:17 17:17 20:13 22:13', pangbourne: '9:26 - - 13:34 - 17:30 20:25 -', goring: '9:34 - - - 15:37 - 20:33 -', wallingford: '- 10:39 - 13:48 - 17:44 20:41 22:37', steventon: '9:59 10:59 11:57 14:08 16:01 18:03 21:01 22:57', challow: '10:17 11:16 12:14 14:26 16:19 18:21 21:19 23:14', shrivenham: '10:34 - 12:31 - 16:36 - 21:36 -', bassett: '10:53 11:50 12:50 15:00 16:55 18:55 21:55 23:48' };
  for (const [key, row] of Object.entries(page)) assert.deepEqual(M.place(key).times, row.split(' ').map((z) => (z === '-' ? null : clock(`${z}:0`) / 60)), key);
  assert.deepEqual(D.PLACES.filter((p) => p.times).map((p) => p.key), ['paddington', ...Object.keys(page)]);
  const L = run(railwayTimeViz); L.ctl['train from London'].value = 3; L.ctl['minutes since departure'].value = 5; assert.match(L.go(), /next stop West Drayton, due at 12:26/); L.ctl['minutes since departure'].value = 45; assert.match(L.go(), /next stop Maidenhead, due at 12:50/);
});

test('latitude is tested by its own best line, not by the longitude slider', () => {
  const f = M.latitudeFit(), rms = (a, b) => M.rootMean(M.NOTICE.map((p) => p.printed - a - b * p.lat)), a = f.at(0);
  for (const [da, db] of [[0.1, 0], [-0.1, 0], [0, 0.002], [0, -0.002]]) assert.ok(rms(a + da, f.slope + db) > f.rms); near(rms(a, f.slope), f.rms, 1e-9); near(f.rms, 2.28, 0.005); assert.ok(f.rms > 2 * M.rootMean(M.longitudeMiss()));
  const L = run(railwayTimeViz), hide = L.ctl['minutes of time per degree']; L.ctl.show.value = 'rule'; hide.value = 5; assert.match(L.go(), /At 5\.00 minutes/); L.ctl['compare with'].value = 'lat'; const t = L.go(); assert.doesNotMatch(t, /5\.00/); assert.match(t, /2\.3 minutes.*misses by 1\.0/s); assert.ok(hide.el.hidden); assert.ok(!L.legend().some((r) => /your rule/.test(r[1])));
});

test('country by country: the legend names only what is drawn; Sweden is not called a law', () => {
  const L = run(railwayTimeViz), y = L.ctl.year, bars = () => L.legend().some((r) => /ahead/.test(r[1])); L.ctl.show.value = 'world'; assert.equal(y.lo, 1836); for (const [q, want] of [[1836, false], [1840, false], [1841, true], [1920, true]]) { y.value = q; L.go(); assert.equal(bars(), want, String(q)); }
  assert.equal(D.STEPS.find((s) => s.land === 'Sweden').kind, 'open'); assert.ok(L.legend().some((r) => r[0] === 'muted'));
});

test('the captions about Sans Pareil and about thrust for each horsepower follow from the numbers', () => {
  const s = D.ENGINES.find((e) => e.key === 'pareil'), at = (n) => M.boiled(s.water * s.per, M.areaOf(n)); assert.ok(s.water < 0.6 * at(25)); assert.ok(s.water > at(1) && s.water < at(1) + 3); near((s.fire + s.tubes) / M.areaOf(1), 2, 0.1);
  const order = D.TRIALS.slice().sort((a, b) => b.thrust / b.ihp - a.thrust / a.ihp), share = (t) => M.usefulHp(t.thrust, t.knots) / t.ihp; assert.deepEqual(order.slice(0, 2).map((t) => t.tag), ['6 knots', '9, pull']); near(order[0].thrust / order[0].ihp, 38, 0.5); near(order[1].thrust / order[1].ihp, 35, 0.5); assert.ok(order[0].thrust < order[1].thrust / 2); assert.equal(D.TRIALS.reduce((a, t) => (share(t) < share(a) ? t : a)).tag, '9, pull');
  for (const T of [4000, 10505]) for (let k = 0; k < 14; k++) assert.ok(T / M.idealHp(T, k + 1, 9) < T / M.idealHp(T, k, 9)); near(-4 * M.place('bath').lon, 9.4, 0.05);
});

test('items: frozen numbers, names and dependencies', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../content/tech/syllabus.js', import.meta.url), 'utf8');
  for (const it of part.items) { const row = src.split('\n').find((l) => l.includes(`num: '${it.num}'`)); assert.ok(row.includes(`kind: '${it.kind}', name: '${it.name}'`)); const deps = row.match(/deps: \[([^\]]*)\]/)[1].match(/[a-z]+-[\d.]+/g) ?? []; for (const d of deps) assert.ok(it.deps.includes(d)); }
});
