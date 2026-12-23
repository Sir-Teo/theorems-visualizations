import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import * as M from '../content/geog/ch09d.model.shared.js';
import * as D from '../content/geog/ch09d.data.shared.js';
import { US_GROWTH, UN_GROWTH } from '../content/geog/ch09d.growth.shared.js';
import { rankViz, growthViz, gainLimit } from '../content/geog/ch09d.viz.js';
import chapter from '../content/geog/ch09-d.js';

const near = (a, b, tol, m = '') => assert.ok(Math.abs(a - b) <= tol, `${m} ${a} against ${b}`);
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length, pareto = (R, n, z = 1) => Float64Array.from({ length: n }, () => (1 - R()) ** (-1 / z)).sort().reverse();
const places = M.unpack(D.PLACES[0]), un = (c, y) => M.unpack(D.UN[c][y][0], 100), fit = (s, n = s.length) => M.fitTop(M.tailFits(s), n), [nine, ten] = chapter.items;

test('data: counts, order, size of the files', () => {
  assert.equal(places.length, 19475); assert.deepEqual([...places.slice(0, 3)], [8478072, 3878704, 2721308]); assert.equal(places.at(-1), 1); assert.equal(M.unpack(D.METROS[0]).length, 387); assert.equal(M.unpack(D.METROS[0])[0], 19940274);
  for (const s of [places, un('CHN', 2025), un('THA', 1975)]) for (let i = 1; i < s.length; i++) assert.ok(s[i] <= s[i - 1]);
  assert.equal(un('CHN', 2025).length, 2082); assert.equal(un('FRA', 2025)[0], 9381900); assert.equal(D.AUERBACH[0].length, 94);
  for (const f of ['data', 'growth']) assert.ok(statSync(new URL(`../content/geog/ch09d.${f}.shared.js`, import.meta.url)).size < 150000);
  const g = M.unpackGrowth(US_GROWTH); assert.equal(g.size.length, 19352); near(g.g[g.g.length - 1], Math.log(8804190 / 8175133), 0.02, 'New York'); // census counts 2010 and 2020
});
test('estimators: published and independently computed values', () => {
  const A = Float64Array.from(D.AUERBACH[0]), software = (x) => { const n = x.length, X = [...x].map(Math.log), Y = X.map((_, i) => Math.log(i + 1)), a = mean(X), b = mean(Y), sxx = X.reduce((s, u) => s + (u - a) ** 2, 0), k = X.reduce((s, u, i) => s + (u - a) * (Y[i] - b), 0) / sxx; return { z: -k, se: Math.sqrt(Y.reduce((s, y, i) => s + (y - b - k * (X[i] - a)) ** 2, 0) / (n - 2) / sxx) }; };
  near(software(A).z, 1.149, 1e-3, 'Ciccone: 1.15'); near(fit(A).rank, 1.219, 1e-3); near(fit(A).rankSe, 0.178, 1e-3); near(fit(A).hill, 1.009, 1e-3); const products = D.AUERBACH[0].map((p, i) => (p * (i + 1)) / 1000).slice(14); assert.ok(Math.min(...products) > 4.5 && Math.max(...products) < 5.35);
  for (const [s, r, e, h, f] of [[un('CHN', 2025), 1.088, 0.034, 0.987, 0.022], [un('IND', 2025), 1.104, 0.034, 1.035, 0.023], [un('FRA', 2025), 1.073, 0.18, 0.921, 0.112], [un('THA', 2025), 1.02, 0.193, 1.09, 0.15], [places.subarray(0, 135), 1.459, 0.178, 1.433, 0.125], [places.subarray(0, 5000), 0.955, 0.019, 0.761, 0.011]]) { const z = fit(s); near(z.rank, r, 1.1e-3); near(z.rankSe, e, 1.1e-3); near(z.hill, h, 1.1e-3); near(z.hillSe, f, 1.1e-3); }
  const R = M.rng32(3), runs = Array.from({ length: 1500 }, () => { const p = pareto(R, 135); return [fit(p), software(p), p[0] / p[1]]; }), sd = (a) => Math.sqrt(mean(a.map((x) => (x - mean(a)) ** 2)));
  near(mean(runs.map((r) => r[0].rank)), 1, 0.02); near(mean(runs.map((r) => r[0].hill)), 1, 0.02); near(sd(runs.map((r) => r[0].rank)), Math.sqrt(2 / 135), 0.012); near(sd(runs.map((r) => r[0].hill)), 1 / Math.sqrt(132), 0.008); const times = Math.sqrt(2 / 135) / mean(runs.map((r) => r[1].se)); assert.ok(times > 8 && times < 13, `software error ${times} times too small`);
  near(mean(runs.map((r) => (r[2] > 7.8 ? 1 : 0))), 1 / 7.8, 0.03, 'chance of a ratio as large as Paris to Lyon'); near(mean(runs.map((r) => (r[2] > 2 ? 1 : 0))), 0.5, 0.05);
});
test('the lognormal and the bend', () => {
  near(M.upper(1.959964), 0.025, 1e-8); near(M.upper(-1), 0.8413447461, 1e-9); near(M.upper(5), 2.866515719e-7, 1e-15); near(M.lnZ(0, 0.5), Math.log(Math.sqrt(Math.PI / 2)), 1e-12); near(M.lnZ(2, 1e-9), -Math.LN2, 1e-6);
  const w = M.logMoments(places); near(w.mean, 7.237, 1e-3); near(w.sd, 1.922, 1e-3);
  let last = 0; for (let n = 20; n < 2000; n++) if (M.bendTop(places, n).gain <= gainLimit(n)) last = n; assert.equal(last, 772); assert.match(nine.caption, /largest 772 places/);
  // a true power law passes the limit in about 5% of samples; a cut lognormal is found
  const R = M.rng32(8); for (const n of [20, 135, 1000]) { let c = 0; for (let k = 0; k < 1500; k++) { let m = 0, q = 0; for (let i = 0; i < n; i++) { const x = -Math.log(1 - R()); m += x; q += x * x; } if (M.bend(n, m / n, q / n).gain > gainLimit(n)) c++; } assert.ok(c / 1500 > 0.03 && c / 1500 < 0.07, `${n}: ${c / 15}%`); }
  const z = Array.from({ length: 20000 }, (_, i) => M.normalQuantile((i + 0.5) / 40000)), b = M.bend(20000, mean(z), mean(z.map((x) => x * x))); near(b.b, 0.5, 0.01, 'half a normal curve'); near(b.a, 0, 0.02);
});
const grown = ({ steps = 160, s, f, seed }) => { const L = M.cityLuck({ steps, seed }); return { held: M.heldCities(L, s, f), free: M.freeCities(L, s, steps) }; };
test('random growth: lognormal without a floor, 1/(1 − floor/mean) with one', () => {
  near(M.floorExponent(0.2), 1.25, 1e-12); near(M.finiteExponent(0.2, 1e12), 1.25, 2e-3); near(M.finiteExponent(0.5, 2400), 2, 5e-3); assert.ok(M.finiteExponent(0.02, 2400) < 0.8);
  for (const f of [0.05, 0.2, 0.4]) { const z = []; for (let seed = 1; seed <= 8; seed++) { const r = grown({ s: Math.sqrt(9 / 160), f, seed }), top = Float32Array.from(r.held[160]).sort().reverse(); z.push(M.topSlope(top, 240)); near(mean([...r.held[160]].map(Math.exp)), 1, 0.02, 'mean size'); assert.ok(top.at(-1) >= Math.log(f) - 1e-6); if (seed === 1) { const x = [...r.free], a = mean(x); near(a, -4.5, 0.2); near(Math.sqrt(mean(x.map((u) => (u - a) ** 2))), 3, 0.15); } } near(mean(z), M.finiteExponent(f, 2400), 0.1, `floor ${f}`); }
  // finer steps give the same balance
  const fine = [1, 2, 3, 4].map((seed) => M.topSlope(Float32Array.from(grown({ steps: 640, s: Math.sqrt(9 / 640), f: 0.2, seed }).held[640]).sort().reverse(), 240)); near(mean(fine), M.finiteExponent(0.2, 2400), 0.12);
  near(M.normalSlope(4), M.normalSlope(1) / 2, 1e-12); assert.ok(M.normalSlope(0.45 ** 2 * 100, 0.1, 2400) < 1 && M.normalSlope(0.11 ** 2 * 100, 0.1, 2400) > 1.5);
  const slow = [1, 2, 3, 4].map((seed) => M.topSlope(Float32Array.from(grown({ s: Math.sqrt(0.7 / 160), f: 0.1, seed }).held[160]).sort().reverse(), 240)); assert.ok(mean(slow) > 2, 'equal starts are far from Zipf at 0.7'); const five = [1, 2, 3, 4].map((seed) => M.topSlope(Float32Array.from(grown({ s: Math.sqrt(5 / 160), f: 0.1, seed }).held[160]).sort().reverse(), 240)); near(mean(five), 1.05, 0.12);
});
test('cutoffs, starts and errors named in the text', () => {
  const agree = (c, y, cut) => { const s = un(c, y), z = fit(s, M.countAbove(s, cut)); return [M.covers(z.rank, z.rankSe), M.covers(z.hill, z.hillSe)]; };
  for (const c of ['CHN', 'IND']) { for (let cut = 5e4; cut <= 2.5e5; cut += 1e4) { const [line, hill] = agree(c, 2025, cut); assert.equal(line, false, `${c} ${cut}`); if (cut === 5e4) assert.equal(hill, true); if (cut >= 7e4 && cut <= 2e5) assert.equal(hill, false, `${c} ${cut}`); } }
  for (const c of ['CHN', 'IND', 'NGA']) assert.deepEqual(agree(c, 1975, 5e4), [false, false]); for (const c of Object.keys(D.UN)) if (!['CHN', 'IND'].includes(c)) assert.deepEqual(agree(c, 2025, 5e4), [true, true], c);
  const R = M.rng32(12); for (const [n, times] of [[100, 10], [2000, 30]]) near(Math.sqrt(2 / n) / mean(Array.from({ length: 200 }, () => M.naiveFit(pareto(R, n), n).se)), times, times * 0.1, 'printed error');
  // the lognormal through all places: too few large ones, and outside its band almost everywhere
  const w = M.logMoments(places), N = places.length, p = (x) => M.upper((Math.log(x) - w.mean) / w.sd); for (const x of [1e4, 1e5, 1e6]) assert.ok(N * p(x) < M.countAbove(places, x)); let miss = 0; for (let n = 20; n <= N; n++) { const q = p(places[n - 1]); if (Math.abs(n - N * q) > 1.96 * Math.sqrt(N * q * (1 - q))) miss++; } assert.equal(miss, 17374);
  // σ²t = 0.7 from other starts, by a separate program: plain reflection in small steps, floor at 0.05 of the mean
  const normal = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R()), n = 10000, after = (start) => { const m = mean(start), low = Math.log(0.05); let h = start.map((x) => Math.max(low, Math.log(x / m))); for (let k = 0; k < 14; k++) { h = h.map((x) => { const y = x + Math.sqrt(0.05) * normal() - 0.025; return y < low ? 2 * low - y : y; }); const c = Math.log(mean(h.map(Math.exp))); h = h.map((x) => Math.max(low, x - c)); } return M.topSlope(Float64Array.from(h).sort().reverse(), n / 10); }, many = (f) => Array.from({ length: n }, f);
  for (const start of [many(() => 1), many(() => (1 - R()) ** (-1 / 20)), many(() => Math.max(0.02, 1 + 0.3 * normal()))]) { const z = after(start); assert.ok(z > 2.3 && z < 3.2, `thin start ${z}`); } assert.ok(after(many(() => (1 - R()) ** (-1 / 1.5))) < 1.7);
  // when the cities have settled: above the balance by more than the error in few runs afterwards, in most runs well before
  const late = {}; for (let seed = 1; seed <= 12; seed++) { const L = M.cityLuck({ seed }), s2 = 0.25 * 0.625; for (const f of [0.02, 0.05, 0.08, 0.1]) { const H = M.heldCities(L, Math.sqrt(s2), f); for (const V of [M.settled(f), 0.6 * M.settled(f)]) { const z = M.topSlope(Float32Array.from(H[Math.ceil(V / s2)]).sort().reverse(), 240); (late[`${f}|${V === M.settled(f)}`] ??= []).push(z - M.finiteExponent(f, 2400) > 1.96 * M.rankError(z, 240) ? 1 : 0); } } }
  for (const [k, a] of Object.entries(late)) assert.ok(k.endsWith('true') ? mean(a) <= 0.17 : mean(a) >= 0.5, `${k}: ${mean(a)}`);
});
test('the ladder: balance and conservation', () => {
  const a = M.ladder(1 / 3, 3000); for (let i = 0; i < 9; i++) near(a[i], 0.5 ** (i + 1), 1e-6); near(M.ladderExponent(1 / 3), 1, 1e-12); near(M.ladder(0.4, 77).reduce((x, y) => x + y), 1, 1e-12); near(M.ladderExponent(0.2), 2, 1e-12); assert.ok(M.ladderDistance(a, 1 / 3) < 1e-6); near(M.ladderDistance(M.ladder(14 / 30, 12), 14 / 30), 0.31, 0.01); assert.equal(M.ladderDistance(a, 0.5), 1);
});
test('growth against size: the values in the text', () => {
  const g = M.unpackGrowth(US_GROWTH), x = Float64Array.from(g.size, Math.log), all = M.regress(x, g.g); near(100 * all.slope, 3.33, 0.01); near(100 * all.se, 0.071, 1e-3); near(all.r2, 0.102, 1e-3);
  const from = g.size.findIndex((s) => s >= 50000), big = M.regress(x, g.g, from); assert.equal(big.n, 705); near(100 * big.slope, -0.39, 0.01); assert.ok(Math.abs(big.slope) < 1.96 * big.robust); const d = M.groups(x, g.g, 10); near(100 * d[0].y, -11.9, 0.05); near(100 * d[9].y, 8.36, 0.05);
  const sig = (c) => { const q = M.unpackGrowth(UN_GROWTH[c]), r = M.regress(Float64Array.from(q.size, Math.log), q.g.map((u) => 4 * u)); return [r.slope, r.robust, r.se]; };
  for (const [c, s, e] of [['CHN', 0.207, 0.032], ['IND', 0.073, 0.037], ['NGA', 0.285, 0.073], ['BRA', -0.032, 0.049], ['JPN', 0.045, 0.038], ['GBR', 0.026, 0.038]]) { const r = sig(c); near(r[0], s, 2e-3); near(r[2], e, 1.1e-3); assert.equal(Math.abs(r[0]) > 1.96 * r[1], ['CHN', 'IND', 'NGA'].includes(c), c); }
  // points per doubling of size at other cutoffs: 1 clearly above zero, 0 not
  const at = (c, cut) => { const q = M.unpackGrowth(UN_GROWTH[c]), i = q.size.findIndex((s) => s >= cut), r = M.regress(Float64Array.from(q.size, Math.log), q.g.map((u) => 4 * u), i); return r.slope > 1.96 * r.robust ? 1 : 0; };
  for (const [c, want] of [['NGA', [0, 0, 0]], ['IND', [1, 1, 1]], ['JPN', [1, 1, 1]]]) assert.deepEqual([1e5, 1.5e5, 2.5e5].map((k) => at(c, k)), want, c);
  for (const [c, number, largest] of [['CHN', 150, 85800], ['IND', 103, 128400], ['NGA', 1, 81200], ['BRA', 3, 54100], ['JPN', 21, 75300], ['GBR', 1, 50600]]) { const { lost } = M.unpackGrowth(UN_GROWTH[c]); assert.equal(lost.length, number); assert.equal(lost[0], largest); } assert.equal(g.lost.length, 63); assert.equal(g.lost[0], 47255);
  const erfc = (z) => 2 * M.upper(z * Math.SQRT2), above = (s) => (795 / 2) * erfc(1.013 * Math.log10(s - 5000) - 3.632); near(above(10000), 346, 0.6); near(above(1e5), 18.3, 0.1);
});

/** Run a view without a browser: set controls by the start of their label, read the text, the legend and what was drawn. */
const reader = (view) => { const ctl = {}, stages = [], buttons = {}, shared = {}; let draw, read, legend, playing = true; const add = (label, value, o = {}) => (ctl[label] = { value, o, el: {}, set(x) { this.value = x; o?.onChange?.(x); } });
  view({ get playing() { return playing; }, play() { playing = true; }, pause() { playing = false; }, select: (l, _, x, o) => add(l, x, o), toggle: (l, x, o) => add(l, x, o), slider: (l, a, b, x, o) => Object.assign(add(l, x, o), { a, b }), button: (l, f) => { buttons[l] = f; return {}; }, shareState: (k, o) => { shared[k] = o; }, ramp: () => [0, 0, 0],
    stage: () => { const s = { el: { style: {} }, calls: [] }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'setView') t.view = a; t.calls.push([k, ...a]); }) }); }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, animate: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const run = (set = {}, t = 11) => { for (const [k, x] of Object.entries(set)) { const l = Object.keys(ctl).find((q) => q.startsWith(k)); assert.ok(l, k); ctl[l].set(x); } stages.forEach((s) => { s.calls = []; }); draw(t); return Object.assign(new String(read()), { stages, legend, playing }); }; return Object.assign(run, { ctl, shared, press: (l) => buttons[l]() }); };
// The density map takes its colour from v.ramp, so 'accent' is added for it.
const clean = (r, m) => { assert.doesNotMatch(String(r), /NaN|undefined|Infinity|e[-+]\d|−0(\.0+)? /, `${m}: ${r}`); const shown = r.stages.filter((s) => s.el.style.display !== 'none').flatMap((s) => s.calls), used = JSON.stringify(shown) + (shown.some((c) => c[0] === 'raster') ? '"accent"' : ''); for (const [c, l] of r.legend) assert.ok(used.includes(`"${c}"`), `${m}: legend ${l}`); for (const c of new Set(used.match(/"(accent|gold|muted|green|orange|teal|red|purple|pink)"/g).map((x) => x.slice(1, -1)))) if (c !== 'muted') assert.ok(r.legend.some((l) => l[0] === c), `${m}: ${c} unexplained`); const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x)); assert.ok(!shown.some(bad), `${m}: a non-finite point`); };
test('9.9 readouts at the ends and in awkward combinations', () => {
  const r = reader(rankViz); for (const c of [...Object.keys(D.UN), 'A']) for (const year of ['1975', '2025']) for (const cut of [5e4, 2e5, 1e6]) for (const p of [false, true]) { const q = r({ show: 'world', country: c, year, 'smallest city': cut, multiply: p }); clean(q, `${c} ${year} ${cut}`); const S = q.stages[0], F = q.stages[1]; for (const call of S.calls.filter((k) => k[0] === 'dot')) assert.ok(call[1] < S.view[0][1] && call[2] > S.view[1][0] && call[2] < S.view[1][1], 'largest city on the chart'); for (const call of F.calls.filter((k) => k[0] === 'line')) assert.ok(call[3] <= F.view[0][1] && call[1] >= 0, `interval on the chart ${call}`); }
  assert.match(String(r({ country: 'FRA', year: '2025', 'smallest city': 5e4 })), /1\.07 ± 0\.35.*0\.92 ± 0\.22[\s\S]*7\.80 times as large as Lyon[\s\S]*13%[\s\S]*Without Paris the line gives 1\.26/); assert.match(String(r({ country: 'CHN' })), /Only Hill’s formula agrees/); assert.match(String(r({ country: 'THA' })), /29\.0 times as large as Chiang Mai[\s\S]*3\.4%/); assert.match(String(r({ country: 'THA', year: '1975', 'smallest city': 1e6 })), /1 city of 1,000,000/);
  for (const d of ['legal', 'metro', 'un']) for (const n of [20, 135, 387, 5000, 19475]) clean(r({ show: 'def', 'a city is': d, largest: n }), `${d} ${n}`); assert.match(String(r({ 'a city is': 'metro', largest: 135 })), /1\.11 ± 0\.27[\s\S]*1\.46 for as many legal places/);
  for (const n of [20, 300, 772, 773, 5000, 19475]) clean(r({ show: 'curve', largest: n }), `curve ${n}`); assert.match(String(r({ largest: 19475 })), /down to 1 person\.[\s\S]*to 19,475\)/); assert.match(String(r({ show: 'def', 'a city is': 'legal' })), /down to 1 person:/); r({ show: 'curve' }); assert.match(String(r({ largest: 772 })), /good enough/); assert.match(String(r({ largest: 900 })), /rejected/);
});
test('9.10 readouts at the ends and in awkward combinations', () => {
  const r = reader(growthViz); for (const f of [0.02, 0.2, 0.6]) for (const s of [0.1, 0.3, 0.5]) for (const t of [0, 0.05, 2, 11, 13.9]) clean(r({ show: 'floor', 'floor ÷': f, spread: s }, t), `${f} ${s} ${t}`); assert.match(String(r({}, 0)), /start equal/); assert.match(String(r({}, 0.05)), /After 0\.6 decades/); assert.match(String(r({}, 0.1)), /After 0\.6 decades|After 1\.3 decades/);
  for (let k = 0; k < 6; k++) { assert.doesNotMatch(String(r({ 'floor ÷': 0.02, spread: 0.5 }, 2.2)), /lies above it/); r.press('New luck'); } r.shared['growth seed'].set(1);
  const a = String(r({ 'floor ÷': 0.2, spread: 0.3 })); r.press('New luck'); const b = String(r({})); assert.notEqual(a, b); r.shared['growth seed'].set(1); assert.equal(String(r({})), a); assert.ok(!r.shared['growth seed'].validate(0.5));
  for (const p of [6, 9, 10, 11, 14, 15]) for (const t of [0, 0.14, 5, 11]) clean(r({ show: 'ladder', chance: p }, t), `${p} ${t}`); assert.match(String(r({ chance: 10 })), /= \*\*1\.00\*\*: \*\*Zipf’s law/); assert.match(String(r({ chance: 15 })), /no balance/); assert.match(String(r({ chance: 10 })), /: nearly in balance\./); for (const t of [1.65, 11]) assert.doesNotMatch(String(r({ chance: 14 }, t)), /: nearly in balance/); assert.match(String(r({ chance: 14 }, 11)), /nearly cancel, but/);
  for (const c of ['US', ...Object.keys(UN_GROWTH)]) for (const cut of [1, 5e4, 2.5e5]) { const q = r({ show: 'real', cities: c, 'smallest starting': cut }); clean(q, `${c} ${cut}`); assert.equal(q.playing, false); for (const s of q.stages.slice(5)) for (const k of s.calls.filter((x) => x[0] === 'dot')) assert.ok(k[2] > s.view[1][0] && k[2] < s.view[1][1], `${c}: ${k}`); }
  assert.match(String(r({ cities: 'US', 'smallest starting': 5e4 })), /705 places[\s\S]*No dependence/); assert.match(String(r({ 'smallest starting': 1 })), /Larger\*\*|Larger/); assert.equal(r({ show: 'ladder' }).playing, true);
  const real = (c, cut) => String(r({ show: 'real', cities: c, 'smallest starting': cut })); assert.match(real('US', 1), /361 lie above[\s\S]*63 more/); assert.match(real('US', 1e4), /16 lie above[\s\S]*7 more/); assert.doesNotMatch(real('US', 5e4), /the chart|more of this size/); assert.match(real('US', 1), /1 person or more/);
  assert.match(real('CHN', 1), /\n[^\n]*1 lies above or below the chart but counts[^\n]*Another 150 of this size[^\n]*too high/); assert.doesNotMatch(real('CHN', 7e4), /too high/); assert.doesNotMatch(real('CHN', 2.5e5), /left the list/); assert.match(real('IND', 1e5), /Another 6 of this size had left the list by 2025\./);
});
test('names follow the plan', () => {
  assert.deepEqual(chapter.items.map((i) => [i.num, i.kind, i.name]), [['9.9', 'Law', 'Zipf’s law for city sizes (rank–size rule)'], ['9.10', 'Model', 'Gibrat’s law of proportionate growth']]); assert.deepEqual(ten.deps, ['geog-9.9']);
  assert.match(readFileSync(new URL('../content/geog/ch09d.data.shared.js', import.meta.url), 'utf8'), /CC BY 3\.0 IGO/);
});
