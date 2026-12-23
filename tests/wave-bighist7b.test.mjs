import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/bighist/ch07b.model.shared.js'; import * as V from '../content/bighist/ch07b.viz.js';
import { CONFLICT, CHINA_WAR, USA, SESHAT, EFFECTS } from '../content/bighist/ch07b.data.shared.js';
import { ENGLAND } from '../content/bighist/ch06.data.shared.js'; import part from '../content/bighist/ch07-b.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), sum = (a) => a.reduce((x, y) => x + y, 0), text = (n) => { const i = part.items.find((q) => q.num === n); return [i.statement, i.idea, i.caption, i.scope].join('\n'); };

test('data: totals agree with the published counts', () => {
  assert.equal(CONFLICT.length, 39); assert.equal(sum(M.conflictYears()), 109); assert.equal(sum(M.conflictYears(true)), 88); CONFLICT.forEach(([a, b], i) => assert.ok(a <= b && (!i || CONFLICT[i - 1][1] < a)));
  for (const y of [1413, 1486, 1487, 1495, 1554, 1587, 1589, 1605, 1607, 1628, 1631, 1661, 1685]) assert.ok(CONFLICT.some(([a, b]) => a <= y && y <= b), `Brecke lists a conflict in England in ${y}`);
  assert.equal(CHINA_WAR.index.length, 216); assert.equal(CHINA_WAR.index[(30 + 220) / 10], 33.8); assert.equal(CHINA_WAR.index[(1380 + 220) / 10], 32.7);
  for (const k of ['events', 'lynch', 'deaths']) assert.equal(USA[k].length, 230); assert.equal(sum(USA.events), 1588); assert.equal(sum(USA.lynch.slice(102, 185)), 270); USA.events.forEach((e, i) => assert.ok(USA.lynch[i] <= e && USA.deaths[i] >= e));
  assert.deepEqual([...M.bins(USA.events, 5)].slice(15, 20), [60, 42, 132, 103, 55]);
  for (const t of [SESHAT.coded2018, SESHAT.coded2020]) assert.equal(sum([...t.below, ...t.above]), 874); assert.equal(SESHAT.coded2018.below[2] + SESHAT.coded2018.above[2], 533); near(533 / 874, 0.61, 0.005);
});
test('lags in the record: values quoted in 7.3', () => {
  const one = (other, trend, split = false, from = 1450) => M.lagStudy({ other, from, trend, split }, 40).top;
  assert.deepEqual(M.TRENDS.map((t) => one('war', t).lag), [49, 21, 11, 58]); assert.deepEqual(M.TRENDS.map((t) => one('war', t, true).lag), [21, 14, 7, 38]);
  const w = M.TRENDS.map((t) => one('wage', t)); assert.deepEqual(w.map((q) => q.lag), [-9, -8, -5, -17]); near(Math.min(...w.map((q) => q.r)), -0.94, 0.005); near(Math.max(...w.map((q) => q.r)), -0.72, 0.005);
  for (const t of M.TRENDS) assert.ok(Math.abs(one('wage', t, false, 1250).lag) <= 6);
  // without the smaller entries the first lag would be 93 years
  const small = [1413, 1486, 1554, 1587, 1589, 1605, 1607, 1628, 1661, 1685], on = new Float64Array(ENGLAND.pop.length); for (const [a, b] of CONFLICT) if (!small.includes(a)) for (let y = a === 1495 ? 1497 : a; y <= b; y++) on[y - ENGLAND.start] = 1;
  const rest = (x) => M.detrend(M.slice(x, 1450, 1800), 'linear').rest; assert.equal(M.best(M.lagCurve(rest(M.england().pop), rest(M.smooth(on, 'exp', 20)), -150, 150), -150, 1, 0).lag, 93);
  // the running-total formula equals the plain definition, and a copy moved by 17 steps is found at lag 17
  const r = M.rand(1), x = M.smooth(Float64Array.from({ length: 300 }, () => r.normal()), 'gauss', 4), y = Float64Array.from({ length: 283 }, (_, i) => x[i]), z = x.slice(17); const c = M.lagCurve(z, y, -40, 40); assert.equal(M.best(c, -40, 1).lag, 17); near(c[57], 1, 1e-9);
  const pairs = (l) => { const a = [], b = []; for (let i = 0; i < 283; i++) if (i + l >= 0 && i + l < 283) { a.push(z[i]); b.push(y[i + l]); } const ma = M.mean(a), mb = M.mean(b); return sum(a.map((v, i) => (v - ma) * (b[i] - mb))) / Math.sqrt(sum(a.map((v) => (v - ma) ** 2)) * sum(b.map((v) => (v - mb) ** 2))); }; for (const l of [-33, 0, 8]) near(c[l + 40], pairs(l), 1e-9);
});
test('chance test of 7.3: which links pass, as the scope says', () => {
  const p = (other, from, trend, split = false) => { const s = M.lagStudy({ other, from, trend, split }); return s.hits / s.count; };
  const w = M.TRENDS.map((t) => p('wage', 1450, t)); near(Math.min(...w), 0.10, 0.01); near(Math.max(...w), 0.67, 0.01); for (const t of ['quadratic', 'cubic']) assert.ok(p('wage', 1250, t) <= 0.02); for (const t of ['linear', 'band']) assert.ok(p('wage', 1250, t) > 0.1);
  for (const y of [1450, 1250]) for (const s of [false, true]) for (const t of M.TRENDS) assert.equal(p('war', y, t, s) <= 0.05, y === 1450 && !s && t === 'cubic'); near(p('war', 1450, 'cubic'), 0.01, 0.001); near(p('war', 1450, 'cubic', true), 0.06, 0.01);
});
test('published type of fit, with random dates and a one-sided kernel: percentages in the scope of 7.3', () => {
  const lp = M.detrend(Float64Array.from(ENGLAND.pop.slice(241, 592), Math.log), 'linear').rest, n = lp.length, all = M.conflictYears().slice(241, 592), P = Array.from({ length: 36 }, (_, i) => lp[i * 10]);
  const fit = (on, past) => { const w = M.detrend(M.smooth(on, 'exp', 50, past).map((v) => Math.log(v + 1e-3)), 'linear').rest, W = Array.from({ length: 36 }, (_, i) => w[i * 10]), r2 = (A, B) => { const y = A.slice(3), m = M.mean(y), f = M.lsq(y.map((_, i) => [1, A[i], B[i]]), y); return [1 - f.rss / sum(y.map((v) => (v - m) ** 2)), f.c[2]]; }; return [r2(P, W), r2(W, P)]; };
  const o = fit(all, false); near(o[0][0], 0.89, 0.006); near(o[1][0], 0.85, 0.006); assert.ok(o[0][1] < 0 && o[1][1] > 0); near(fit(all, true)[1][0], 0.49, 0.01);
  const r = M.rand(9), R = Array.from({ length: 400 }, () => { const z = new Float64Array(n); for (const [a, b] of CONFLICT) if (b >= 1450) { const L = b - a + 1, s = Math.floor(r.u() * (n - L + 1)); for (let i = s; i < s + L; i++) z[i] = 1; } return fit(z, false).map((q) => q[0]); }), med = (k) => M.quantile(R.map((q) => q[k]).sort((a, b) => a - b), 0.5); near(med(0), 0.64, 0.03); near(med(1), 0.65, 0.03); near(R.filter((q) => q[1] >= o[1][0]).length / R.length, 1 / 9, 0.03);
});
test('lag uncertainty shrinks with cycles; waves come out of a filter', () => {
  const range = (c, z) => { const l = M.noisePairs(c, 300, 5).map((p) => M.lagRun(p, z).lag).sort((a, b) => a - b); return [M.quantile(l, 0.05), M.quantile(l, 0.95)]; };
  const w = [1.5, 2.5, 5, 10].map((c) => range(c, 0.7)), s = w.map(([a, b]) => b - a); assert.ok(s[0] > s[1] && s[1] > s[2] && s[2] > s[3]); near(w[3][0], 47, 4); near(w[3][1], 72, 4); near(range(10, 0)[0], 60, 1.5); near(range(10, 0)[1], 60, 1.5);
  near(M.favourite(20, 100), 242, 2); const r = M.rand(3), L = M.filterMany(Array.from({ length: 300 }, () => M.wander(133, 1, r)), 20, 100); near(M.quantile(L, 0.5), 203, 15);
  const fine = M.rand(8), F = M.filterMany(Array.from({ length: 80 }, () => M.wander(330, 1, fine)), 20, 100, 2); near(M.quantile(F, 0.5), 200, 30); // a finer grid gives the same waves
  const ch = Float64Array.from(CHINA_WAR.index), q = M.rand(3), C = M.filterMany(Array.from({ length: 300 }, () => M.wander(216, M.unbiased(ch), q)), 20, 100, 10); near(M.waves(M.bandpass(ch, 20, 100, 10), 10).length, 159, 0.6); near(M.quantile(C, 0.5), 158, 3);
  const z = M.rand(3), Z = Array.from({ length: 300 }, () => M.wander(216, M.unbiased(ch), z)), short = [60, 100, 140, 200].map((l) => { const real = M.waves(M.bandpass(ch, 10, l, 10), 10).length, made = M.filterMany(Z, 10, l, 10); assert.ok(made.filter((t) => t >= real).length <= 0.02 * made.length, `long ${l}`); return real; }); near(Math.min(...short), 125, 0.6); near(Math.max(...short), 163, 0.6);
  // a Gaussian average really halves a sine of the period that the page names
  const h = 20, T = M.HALF_GAIN * h; near(T, 107, 0.5); near(M.HALF_GAIN * 100, 534, 0.5); const wave = Float64Array.from({ length: 1201 }, (_, t) => Math.cos((2 * Math.PI * (t - 600)) / T)); near(M.smooth(wave, 'gauss', h)[600], 0.5, 0.001);
});
test('periodogram: Parseval, a pure wave, and the published shares', () => {
  const S = M.spectrum(46, 5), x = M.bins(USA.events, 5), p = S.read(x); near(sum(p), 1, 1e-12); near(S.periods[4], 46, 1e-12); near(p[4], 0.092, 0.002); near(p[0], 0.35, 0.007); near(p[3], 0.057, 0.002);
  const w = S.read(Float64Array.from({ length: 46 }, (_, t) => Math.sin((2 * Math.PI * 5 * t) / 46 + 0.4))); near(w[4], 1, 1e-12); const cut = S.read(x, 2); near(sum(cut), 1, 1e-12); near(cut[4], 0.18, 0.01);
  const Y = M.spectrum(230, 1).read(Float64Array.from(USA.events)), full = M.spectrum(230, 1, 2).read(Float64Array.from(USA.events)); assert.equal(Y.length, 23); near(sum(full), 1, 1e-12); near(Y[4], full[4], 1e-14); // leaving out fast waves changes nothing below them
});
test('p-values of 7.4: from below 0.001 to above 0.9; a true wave of noise size is missed about half the time', () => {
  const p = (x, dt, kind, skip = 0, lo = 40, hi = 60) => { const t = M.peakTest(M.nullStudy(x, dt, kind, skip, 11).add(2000), lo, hi, skip); return t.hits / t.count; }, five = M.bins(USA.events, 5), yr = Float64Array.from(USA.events);
  near(p(five, 5, 'shuffle'), 0.23, 0.03); near(p(five, 5, 'red'), 0.46, 0.05); near(p(yr, 1, 'shuffle'), 0.002, 0.002); near(p(yr, 1, 'red'), 0.34, 0.05); near(p(yr.map(Math.log1p), 1, 'red'), 0.88, 0.03); near(p(five, 5, 'shuffle', 2), 0.025, 0.012);
  const more = USA.events.map((e, i) => e + (i >= 102 && i <= 184 ? 10 * USA.lynch[i] : 0)); assert.ok(p(M.bins(more, 5), 5, 'shuffle') > 0.9);
  assert.ok(p(yr, 1, 'shuffle', 2) < 0.001); { const t = M.peakTest(M.nullStudy(yr, 1, 'red', 2, 11).add(2000), 10, 1e4, 2); near(t.period, 46, 1e-9); assert.ok(t.hits / t.count > 0.93); }
  // calibration: red noise tested against red noise is 'found' about 5% of the time
  const b = M.powerBench(230).add(600); near(b.power(0), 0.055, 0.03); near(b.power(1), 0.5, 0.05); near(b.power(2), 0.98, 0.02); assert.ok(b.power(0.5) < 0.25); assert.ok(M.powerBench(1000).add(300).power(1) > 0.99);
  for (const y of [100, 230, 460, 1000]) { const q = M.powerBench(y); q.limitsOf(1500, M.rand(77)).forEach((l, i) => near(l, q.limits[i], 0.09 * l, `stored limit, ${y} years`)); }
});
test('invented world: what each treatment of the unknown can and cannot recover', () => {
  const at = (lead, lit, noted, how) => M.half(M.readWorld(M.world(lead, lit, noted), how));
  for (const lead of [4, 6, 10]) { near(at(lead, 0.4, 0.05, 'absent'), 0.46, 0.02); assert.ok(at(lead, 0.4, 0.05, 'truth') < 0.28); } near(at(-8, 0.4, 0.05, 'absent'), at(-8, 0.4, 0.05, 'truth'), 0.05);
  for (const lead of [-10, 0, 10]) near(at(lead, 0, 1, 'drop'), at(lead, 0, 1, 'truth'), 0.02);
  assert.equal(at(6, 0.4, 1, 'drop'), null); near(at(6, 0.4, 1, 'absent'), 0.46, 0.01); assert.ok(at(6, 0, 0.05, 'drop') < 0.1 && at(6, 0, 1, 'truth') > 0.17); // from the default setting either change alone fails
  assert.equal(at(6, 0.4, 0.05, 'drop'), null);
  const f = M.logit([0, 1, 2, 3, 4, 5], [0, 0, 1, 0, 1, 1], 0), g = [0, 1, 2, 3, 4, 5].map((x, i) => [0, 0, 1, 0, 1, 1][i] - f.at(x)); near(sum(g), 0, 1e-6); near(sum(g.map((e, x) => e * x)), 0, 1e-6);
  for (const q of Object.values(EFFECTS)) for (const e of q) if (e) assert.ok(e[1] < e[0] && e[0] < e[2]); near(M.scalePath({ yieldT: 2, level: 0, arrive: 0, steps: 80 })[80], 5.5, 0.05); near(M.scalePath({ yieldT: 2, level: 2, arrive: 0, steps: 80 })[80], 6.65, 0.05);
});
/* run a view without a browser: controls are plain objects, stages accept every call */
function mount(viz) {
  const ctl = {}, list = []; let draw, read, legend, dirty = true; const el = () => ({ style: {}, hidden: false }), stage = () => { const s = new Proxy({ el: el(), X: (x) => x, Y: (y) => y }, { get: (t, k) => (k in t ? t[k] : (...a) => { const bad = JSON.stringify(a, (q, z) => (typeof z === 'number' && !Number.isFinite(z) ? 'BAD' : z)); assert.ok(!bad.includes('BAD'), `${String(k)} ${bad.slice(0, 120)}`); return s; }) }); return s; };
  const add = (label, c) => { list.push([label, c]); return c; };
  viz({ stage, slider: (l, lo, hi, value) => add(l, { lo, hi, value, el: el() }), select: (l, o, value) => add(l, { options: o.map((q) => q.value), value, el: el() }), toggle: (l, value) => add(l, { options: [false, true], value, el: el() }), button: (l, fn) => { const b = el(); b.fn = fn; return b; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, legend: (q) => { legend = q; }, onCleanup: () => {}, invalidate: () => { dirty = true; } });
  return { list, legend: () => legend, get: (part, k = 0) => list.filter(([l]) => l.includes(part))[k][1], run: () => { draw(); const t = read(); assert.ok(t && !/NaN|undefined|null|Infinity|--/.test(t), t); assert.ok(legend.length); return t; } };
}
test('7.3 view: readouts at the ends and at awkward settings', () => {
  const m = mount(V.lagViz); m.run(); for (const o of ['war', 'wage']) for (const y of [1450, 1250]) for (const t of M.TRENDS) for (const s of [-150, 0, 150]) { m.get('compare').value = o; m.get('years', 0).value = y; m.get('trend').value = t; m.get('move the second').value = s; const r = m.run(); assert.equal(/no lag has been found/.test(r), o === 'war' && y === 1250 && t !== 'cubic', r); }
  m.get('show').value = 'sure'; for (const c of [1.5, 10]) for (const z of [0, 1.5]) { m.get('cycles').value = c; m.get('noise').value = z; const r = m.run(); if (!z && c === 10) assert.match(r, /from \*\*60 to 60/); }
  m.get('show').value = 'filter'; for (const k of ['england', 'china']) for (const a of [10, 40]) for (const b of [60, 200]) { m.get('record', 2).value = k; m.get('short average').value = a; m.get('long average').value = b; const r = m.run(); assert.ok(r.startsWith(k === 'china' ? 'China' : 'England')); assert.equal(m.legend().some((e) => e[0] === 'gold'), !/no complete wave, from/.test(r)); }
});
test('7.4 view: every combination of choices', async () => {
  const m = mount(V.fiftyViz), seen = new Set(); for (const w of ['events', 'deaths', 'china']) for (const b of [5, 1]) for (const g of [0, 1]) for (const c of [0, 2]) for (const k of ['shuffle', 'red']) for (const l of ['fifty', 'wide', 'any']) { m.get('record').value = w; m.get('added').value = b; m.get('use').value = g; m.get('slowest').value = c; m.get('chance').value = k; m.get('look').value = l; m.get('lynchings').value = w === 'events' ? 11 : 1; const r = m.run(); seen.add(r); if (l === 'any') assert.match(r, w === 'china' ? /plotted, 25 to 2,160/ : c ? /plotted, 10 to 77/ : /plotted, 10 to 230/); if (/\*\*None\*\*/.test(r)) assert.ok(!m.legend().some((e) => e[0] === 'red')); } assert.ok(seen.size > 100);
  m.get('show').value = 'power'; for (const y of [100, 230, 460, 1000]) for (const a of [0, 1, 2.5]) { m.get('length').value = y; m.get('true 50').value = a; let r; for (let i = 0; i < 5; i++) r = m.run(); assert.match(r, /of 600 made-up records/); assert.ok(!/so far/.test(r)); const words = m.legend().map((e) => e[1]).join(); assert.equal(/false alarm|rightly/.test(words), a === 0); assert.equal(/hidden/.test(words), a > 0); }
});
test('7.6 view: verdicts agree with the numbers beside them', () => {
  const m = mount(V.databaseViz); for (const c of ['absent', 'drop', 'open', 'later']) for (let i = 0; i < 5; i++) { m.get('unknown', 0).value = c; m.get('first record').value = i; m.run(); }
  m.get('show').value = 'world'; for (const h of ['absent', 'drop', 'open']) for (const a of [-10, 0, 1, 6, 10]) for (const b of [0, 0.1, 0.4, 0.7, 0.8]) for (const c of [0, 0.05, 0.5, 1]) {
    m.get('unknown', 1).value = h; m.get('really starts').value = a; m.get('records begin').value = b; m.get('written').value = c; const r = m.run(), w = M.world(a, b, c), t = M.half(M.readWorld(w, 'truth'));
    if (h === 'open') { const q = [M.half(M.readWorld(w, 'present')) ?? 0, M.half(M.readWorld(w, 'absent'))].sort((x, y) => x - y); assert.equal(/outside both/.test(r), t < q[0] - 0.005 || t > q[1] + 0.005, r); }
    const none = w.filter((q) => q.first < 0).length; assert.equal(none > 0, /never record it/.test(r), r); if (none) assert.ok(r.includes(`the other ${none} never`));
    if (/about right/.test(r)) assert.ok(Math.abs(M.half(M.readWorld(w, h)) - t) <= 0.08 + 1e-9, r); if (h === 'absent') assert.ok(!/below any seen/.test(r), r);
  }
  m.get('show').value = 'effects'; for (const p of ['alone', 'three', 'four']) for (const n of ['a', 'n']) for (const l of [false, true]) for (const y of [0.5, 3]) for (const c of [0, 1, 2]) { m.get('predictors').value = p; m.get('centuries used').value = n; m.get('own level').value = l; m.get('yield').value = y; m.get('cavalry').value = c; const r = m.run(); if (p === 'four') assert.ok(!/clear of zero: [^.]*religion/.test(r)); }
});
test('every number in the text that comes from a table is there', () => {
  assert.match(text('7.3'), /49, 21, 11 or 58/); assert.match(text('7.4'), /442 people/); assert.match(text('7.4'), /at least 4,745/); assert.match(text('7.6'), /874 rows/); assert.match(text('7.6'), /17 regions/);
});
