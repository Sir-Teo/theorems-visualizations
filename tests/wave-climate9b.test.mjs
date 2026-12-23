import test from 'node:test'; import assert from 'node:assert/strict';
import * as B from '../content/climate/ch09b.model.shared.js'; import * as V from '../content/climate/ch09b.viz.js';
import { AR6, DRIVERS, POTSDAM, RECORDS } from '../content/climate/ch09b.data.shared.js'; import chapter from '../content/climate/ch09-b.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));

test('normal tail and the factors of a moved or widened bell', () => {
  near(B.normTail(0), 0.5, 1e-7); near(B.normTail(1.959964), 0.025, 1e-7); near(B.normTail(-1), 0.8413447, 1e-6); near(B.normTail(4) / 3.167124e-5, 1, 1e-5);
  [3.2, 7.0, 16.9].forEach((x, i) => near(B.bellTail(i + 1, 1, 1) / B.normTail(i + 1), x, 0.05)); [1.14, 1.52, 2.37].forEach((x, i) => near(B.bellTail(i + 1, 0, 1, 0.1) / B.normTail(i + 1), x, 0.01)); says('9.7', '3.2, 7.0 and 17 times');
  // pooling: the mixture of bells with normally scattered centres, summed directly, is the wider bell used in the view
  let p = 0, w = 0; for (let q = -6; q <= 6; q += 0.05) { const g = B.normPdf(q); w += g; p += g * B.bellTail(7, 1 + 1.5 * q, 2.5); } near(p / w / B.bellTail(7, 1, 2.5, 0, 1.5), 1, 1e-4);
});
test('GEV: density integrates to the tail, and levels invert it', () => {
  for (const f of Object.values(B.FAMILIES)) { let s = 0; for (let x = 1; x < 40; x += 0.001) s += f.pdf(x + 0.0005) * 0.001; near(s, f.tail(1), 2e-5); for (const p of [0.1, 0.02]) near(f.tail(f.level(p)), p, 1e-6); }
  near(B.FAMILIES.bounded.top * 1.78, 6.36, 0.01); assert.equal(B.FAMILIES.bounded.tail(3.6), 0);
});
test('one moved law against the AR6 table', () => {
  const o = { family: 'bounded', scale: 1.78 }, want = { f10: [2.59, 4.0, 5.54, 8.05, 9.4], f50: [4.5, 8.78, 14.7, 28.3, 39.8] }; for (const k of ['f10', 'f50']) AR6[k].forEach(([w], i) => near(B.extremes(w, o)[k] / want[k][i], 1, 0.004));
  assert.equal(B.bestScale('bounded'), 1.78); near(B.misfit(o), 0.04, 0.001); near(B.misfit({ family: 'bell', scale: B.bestScale('bell') }), 0.064, 0.002); assert.ok(B.misfit({ family: 'gumbel', scale: B.bestScale('gumbel') }) > 0.25); near(B.misfit({ family: 'bell', scale: 1.63, wide: 0.05 }), 0.039, 0.002);
  for (const w of [0, 0.7, 2, 4]) for (const wide of [-0.05, 0, 0.1]) { const e = B.extremes(w, { ...o, wide }); near(e.loc + e.s * e.f.level(0.1) - e.old10, B.rise10(w), 1e-9); assert.ok(e.f10 <= 10 && e.f50 <= 50); } near(B.extremes(0, o).f50, 1, 1e-9);
  near(1 - (49 / 50) ** 50, 0.64, 0.005); says('9.7', '2.8 at 1 °C', '4.1 at 1.5 °C', '5.6 at 2 °C and 9.4 at 4 °C', '4.8, 8.6, 13.9 and 39.2', 'by about 6%', '64%');
});
test('Potsdam: complete data and the published counts', () => {
  assert.equal(POTSDAM.length, 133); assert.ok(POTSDAM.every((r) => r.length === 184)); const a = B.summerDays(1951), b = B.summerDays(1996); near(a.mean, 23.08, 0.005); near(a.sd, 4.43, 0.005); near(b.mean, 24.65, 0.005); near(b.sd, 4.64, 0.005); near(b.max, 38.9, 1e-9);
  const row = (T) => [B.daysAbove(a, T), B.daysAbove(a, T, b.mean), B.daysAbove(a, T, b.mean, b.sd / a.sd), B.daysAbove(b, T)].map((x) => x / 92); [0.075, 0.122, 0.136, 0.138].forEach((x, i) => near(row(30)[i], x, 6e-4)); [0.0022, 0.0101, 0.017, 0.0149].forEach((x, i) => near(row(35)[i], x, 6e-5));
  near(row(30)[1] * 92, 11.2, 0.05); near(row(30)[2] * 92, 12.5, 0.05); assert.equal(Math.round(row(35)[0] * 2760), 6); assert.equal(Math.round(row(35)[3] * 2760), 41); near(b.mean - a.mean, 1.58, 0.005); const n = B.hotDaysByYear(30); near(n.slice(58, 88).reduce((x, y) => x + y) / 30, B.daysAbove(a, 30), 1e-9);
  assert.ok(B.summerDays(1931).mean > a.mean);
});
test('trend scatter: formula, simulated worlds, published chances', () => {
  for (const L of [5, 10, 30]) near(B.slopeSD(L, B.fading(0)), 10 * Math.sqrt(12 / (L ** 3 - L)), 1e-12); const y = Array.from({ length: 40 }, (_, i) => Math.sin(i * i)), t = B.windowTrends(y, 12); t.forEach((q, i) => near(q, B.line(y, i, 12).decade, 1e-9));
  for (const [phi, L, p] of [[0.3, 5, 28.1], [0.3, 10, 6.9], [0.3, 15, 0.42], [0, 10, 3.5], [0.6, 10, 10.3], [0.6, 15, 1.9]]) near(100 * B.windowChance(L, 0, 0.2, 0.1, B.fading(phi)), p, 0.06);
  const big = (phi, L, worlds, years) => { let c = 0; for (let w = 0; w < worlds; w++) { const e = B.whiteNoise(years, 77000 + w), z = []; for (let i = 0; i < years; i++) z.push(i ? phi * z[i - 1] + Math.sqrt(1 - phi * phi) * e[i] : e[0]); if (Math.min(...B.windowTrends(z.map((q, i) => 0.02 * i + 0.1 * q), L)) <= 0) c++; } return (100 * c) / worlds; }; // separate recursion and seeds
  near(big(0.3, 10, 12000, 50), 82, 1.5); near(big(0, 10, 12000, 50), 64, 1.5); const m = B.manyWorlds(B.fading(0.3), [10, 15]); near(100 * B.anyChance(m, 10, 0, 0.2, 0.1), big(0.3, 10, 12000, 51), 2.5); near(100 * B.anyChance(m, 15, 0, 0.2, 0.1), big(0.3, 15, 12000, 51), 1.8); near(big(0.3, 10, 12000, 51), 84, 1.2); near(big(0.3, 15, 12000, 51), 8.4, 0.8);
  says('9.9', 'chance 7%', '**84%**', '0.4% and about 8%');
  // Rahmstorf, Foster & Cahill 2017, Table 1: 31% and 73% for any window of 43 years, about 2% and 7% for one fixed in advance
  for (const [b, x, all, one] of [[0.172, 0.03, 30, 1.9], [0.173, 0.074, 73, 7.2]]) { near(100 * B.windowChance(14, x, b, 0.103, B.fading(0)), one, 0.3); let c = 0; for (let w = 0; w < 6000; w++) if (Math.min(...B.windowTrends(B.whiteNoise(43, 5e5 + w).map((q, i) => (b * i) / 10 + 0.103 * q), 14)) <= x) c++; near(c / 60, all, 2.5); }
});
test('El Niño swing: stationary covariance of the chapter 6 oscillator', () => {
  const s = B.swing(), { P, M } = s, [p, q, r] = P, step = (a, b) => M[a][0] * (M[b][0] * p + M[b][1] * q) + M[a][1] * (M[b][0] * q + M[b][1] * r), Q = [p - step(0, 0), q - step(0, 1), r - step(1, 1)]; assert.ok(Q[0] > 0 && Q[2] > 0 && Q[0] * Q[2] > Q[1] ** 2, 'what the kicks add each year is a covariance');
  let T = 1, h = 0, a = 0, b = 0, c = 0; const n = 400000, dt = 0.02, e = B.whiteNoise(n, 5), rho1 = [], keep = []; T = h = 0; for (let i = 0; i < n; i++) { const dT = (-0.35 * T + 1.5 * h) * dt + Math.sqrt(dt) * e[i], dh = (-1.5 * T - 0.2 * h) * dt; T += dT; h += dh; if (i > 2000 && i % 50 === 0) keep.push(T); } for (let i = 2; i < keep.length; i++) { a += keep[i] ** 2; b += keep[i] * keep[i - 1]; c += keep[i] * keep[i - 2]; } near(b / a, s.rho(1), 0.05); near(c / a, s.rho(2), 0.05); near(s.period, 4.2, 0.02);
  const calm = B.anyChance(B.manyWorlds(s.rho, [10]), 10, 0, 0.2, 0.1); near(calm, 0.095, 0.02); assert.ok(B.anyChance(B.manyWorlds(B.fading(0), [10]), 10, 0, 0.2, 0.1) > 5 * calm);
});
test('measured records and the removal of known causes', () => {
  const tr = (k, y0, n) => B.line(RECORDS[k], y0 - 1975, n).decade; near(tr('hadcrut', 1998, 15), 0.122, 6e-4); near(tr('gistemp', 1998, 15), 0.136, 6e-4); near(tr('measured', 1998, 15), 0.07, 6e-4); near(tr('hadcrut', 1975, 51), 0.209, 6e-4); near(tr('gistemp', 1975, 51), 0.2075, 6e-4); near(B.steady(RECORDS.hadcrut).phi, 0.24, 0.005); near(B.steady(RECORDS.gistemp).phi, 0.32, 0.005);
  const t = B.windowTrends(RECORDS.hadcrut, 10); assert.equal(t.filter((x) => x <= 0).length, 1); assert.equal(1975 + t.findIndex((x) => x <= 0), 1977); near(Math.min(...B.windowTrends(RECORDS.hadcrut, 15)), 0.076, 6e-4);
  const y = RECORDS.hadcrut, E = B.explain(y), z = E.without({ nino: 1, volcano: 1, sun: 1 }); near(B.line(z, 23, 15).decade, 0.199, 1e-3); const res = z.map((v, i) => v - B.steady(z).at(1975 + i)); for (const k in DRIVERS) near(res.reduce((s, v, i) => s + v * DRIVERS[k][i], 0), 0, 1e-9, 'normal equations'); near(E.coef.nino, 0.111, 0.002); // published monthly rerun: 0.084 °C per K at 3 months lag, 0.11 with yearly means
  const back = B.explain(y.map((_, i) => 0.02 * i + 0.1 * DRIVERS.nino[i] + 0.15 * DRIVERS.volcano[i])); near(back.coef.nino, 0.1, 1e-9); near(back.coef.volcano, 0.15, 1e-9); near(back.coef.sun, 0, 1e-9); near(back.decade, 0.2, 1e-9);
});

/** Run a view without a browser: set controls by the start of their label, get the readout, legend and what was drawn. */
const reader = (view) => { const ctl = {}, stages = [], buttons = {}; let draw, read, legend; const add = (label, value, o = {}) => (ctl[label] = { value, o, el: {}, input: {}, set(x) { this.value = x; o?.onChange?.(x); } });
  view({ select: (l, _, x, o) => add(l, x, o), toggle: (l, x, o) => add(l, x, o), slider: (l, a, b, x, o) => add(l, x, o), button: (l, f) => { buttons[l] = f; return {}; }, shareState() {}, stage: () => { const s = { el: { style: {} }, view: null, calls: [] }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'setView') t.view = a; t.calls.push([k, ...a]); }) }); }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const run = (set = {}) => { for (const [k, x] of Object.entries(set)) { const l = Object.keys(ctl).find((q) => q.startsWith(k)); assert.ok(l, k); ctl[l].set(x); } stages.forEach((s) => { s.calls = []; }); draw(); return Object.assign(new String(read()), { stages, legend }); }; return Object.assign(run, { press: (l) => buttons[l](), ctl }); };
const grab = (r, re) => { const m = String(r).match(re); assert.ok(m, `${re} in ${r}`); return m.slice(1).map((x) => Number(x.replace('−', '-'))); };
const clean = (r, m) => { assert.doesNotMatch(String(r), /NaN|undefined|Infinity|e[-+]\d|−0(\.0+)? /, m + ': ' + r); const shown = r.stages.filter((s) => s.el.style.display !== 'none').flatMap((s) => s.calls), used = JSON.stringify(shown); for (const [c, l] of r.legend) assert.ok(used.includes(`"${c}"`), `${m}: legend ${l}`); const bad = (x) => Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x); assert.ok(!shown.some((c) => bad(c)), m + ': a non-finite point'); };
test('9.7 readouts at the ends and in awkward combinations', () => {
  const r = reader(V.extremesViz);
  for (const w of [0, 4]) for (const s of [1, 6]) for (const t of [0, 4]) for (const k of [-20, 0, 30]) for (const p of [0, 0.1, 3]) clean(r({ show: 'bell', 'warming of': w, usual: s, threshold: t, change: k, 'warming differs': p }), [w, s, t, k, p].join());
  assert.match(String(r({ 'warming of': 0, change: 0, 'warming differs': 0 })), /As often as before.*\n.*Nothing has been changed/s); assert.match(String(r({ 'warming of': 1, usual: 2.5, threshold: 2.8 })), /3\.21 times as often/); assert.match(String(r({ 'warming differs': 1.5 })), /17% wider than before, although \*\*no single place/);
  for (const f of ['bounded', 'bell', 'gumbel']) for (const w of [0, 0.1, 1.5, 4]) for (const s of [0.6, 1.78, 3]) for (const g of [-5, 0, 10]) { const x = r({ show: 'land', shape: f, global: w, 'spread of': s, 'spread grows': g }); clean(x, [f, w, s, g].join()); for (const c of x.stages.flatMap((q) => q.calls).filter((q) => q[0] === 'dot')) assert.ok(c[2] >= 0.8 && c[2] <= 70); }
  assert.match(String(r({ shape: 'bounded', 'spread of': 1.78, 'spread grows': 0, global: 2 })), /5\.54 times as often\*\*, once in 1\.8 years; AR6 5\.57 \(3\.77–6\.03\)/);
  for (const T of [25, 30, 38]) for (const a of [1893, 1951, 1996]) for (const b of [1893, 1970, 1996]) clean(r({ show: 'town', 'a hot': T, early: a, late: b }), [T, a, b].join()); assert.match(String(r({ 'a hot': 30, early: 1951, late: 1951 })), /Choose two different/); assert.match(String(r({ late: 1980 })), /share 1 summer\./);
});
test('9.9 readouts at the ends and in awkward combinations', () => {
  const r = reader(V.pauseViz);
  for (const kind of ['fading', 'swing']) for (const phi of [0, 0.8]) for (const s of [0.02, 0.2]) for (const b of [0, 0.4]) for (const L of [5, 30]) clean(r({ show: 'worlds', noise: kind, likeness: phi, size: s, steady: b, length: L }), [kind, phi, s, b, L].join());
  r.press('Another world'); assert.match(String(r({ size: 0.02, steady: 0.4, length: 30, noise: 'fading' })), /none of 2,000 simulated worlds.*Of the 2 worlds you opened, none has one/s); assert.match(String(r({ likeness: 0.3, size: 0.1, steady: 0.2, length: 10 })), /chance \*\*6\.9%\*\*.*84% of worlds/s);
  for (const k of ['hadcrut', 'gistemp', 'measured']) for (const L of [10, 15, 20, 30]) for (const a of [1975, 1998, 2016]) clean(r({ show: 'record', record: k, window: L, first: a }), [k, L, a].join());
  assert.match(String(r({ record: 'hadcrut', window: 30, first: 2016 })), /1996–2025/); const x = String(r({ window: 15, first: 1998 })); assert.match(x, /0\.122 °C per decade.*number 3 from the bottom of 37.*\*\*13%\*\*.*\*\*9[01]%\*\*/s); r.press('Find the lowest trend'); assert.match(String(r()), /1980–1994.*the lowest of 37/); assert.match(String(r({ record: 'gistemp', window: 10 })), /GISTEMP/);
  for (const n of [true, false]) for (const v of [true, false]) for (const s of [true, false]) for (const a of [1975, 2016]) clean(r({ show: 'causes', 'take out El': n, 'take out vol': v, 'take out the': s, first: a }), [n, v, s, a].join()); assert.match(String(r()), /Nothing is taken out/); assert.match(String(r({ record: 'hadcrut', 'take out El': true, 'take out vol': true, 'take out the': true, first: 1998 })), /0\.122.*0\.199.*0\.209 → 0\.196.*0\.105 → 0\.062/s);
});
test('9.7: what the spread adds is said with the right sign, or not at all', () => {
  const r = reader(V.extremesViz); r({ show: 'bell', 'warming differs': 0, usual: 2.5 });
  assert.match(String(r({ 'warming of': 0, threshold: 0, change: 20 })), /As often as before.*\nThe mean has not moved\. At this threshold the wider spread makes no difference\.$/s); assert.match(String(r({ threshold: 2 })), /The change comes from the wider spread alone\.$/); assert.match(String(r({ change: -20 })), /narrower spread alone/);
  for (const w of [0.1, 1, 4]) for (const t of [0, 0.4, 1, 2.8, 4]) for (const k of [-20, -1, 1, 20]) { const s = String(r({ 'warming of': w, threshold: t, change: k })), [only] = grab(s, /Moving alone would give ([\d.]+) times/), f = /As often as before/.test(s) ? null : grab(s, /\*\*([\d.]+) times as often/)[0]; if (f !== null) assert.ok(s.endsWith(f === only ? 'hardly changes that here.' : f > only ? 'raises that.' : 'lowers that.'), s); }
  for (let t = 0; t <= 4; t += 0.1) for (const k of [-20, 0, 30]) assert.doesNotMatch(String(r({ threshold: t, change: k })), / 1 (days|summers)\b/);
  assert.match(String(r({ 'warming of': 1, threshold: 0, change: 20 })), /1\.26 times as often.*1\.31 times; the wider spread lowers that/s);
});
test('9.7: the reason given for the Gumbel misfit', () => {
  const g = B.extremes(1, { family: 'gumbel', scale: B.bestScale('gumbel') }); near(g.f10, 2.9, 0.05); near(g.f50, 3.2, 0.05); says('9.7', '3.2 against 2.9 times; AR6 has 4.8 against 2.8');
  for (const p of [1e-4, 1e-6]) { const f = B.FAMILIES.gumbel, z = f.level(p); near(f.tail(z - 1) / p, Math.E, 1e-3); } // every rare level gains the same factor
});
test('9.7: Potsdam ratios near one, and periods without hot days', () => {
  const r = reader(V.extremesViz); assert.match(String(r({ show: 'town', 'a hot': 38, early: 1893, late: 1893 })), /1893–1922: no days of 38/); assert.match(String(r({ 'a hot': 25, late: 1905 })), /25\.8.*26\.8\*\* \(1\.04 times\)/);
  for (const T of [25, 30, 33, 38]) for (let a = 1893; a <= 1996; a += 7) for (let b = 1893; b <= 1996; b += 5) assert.doesNotMatch(String(r({ 'a hot': T, early: a, late: b })), /\((1|1\.00) times\)|[+−]?0\.00 °C, the spread|none days/);
});
test('9.9: how much a swing and a strong likeness really change trends', () => {
  const r = reader(V.pauseViz), swing = B.swing(); for (const L of [5, 8, 10, 15, 30]) { const [q] = grab(r({ show: 'worlds', noise: 'swing', length: L }), /only (\d+)% as much as independent noise/); near(q, (100 * B.slopeSD(L, swing.rho)) / (10 * Math.sqrt(12 / (L ** 3 - L))), 0.51); } near(B.slopeSD(10, swing.rho) / B.slopeSD(10, B.fading(0)), 0.64, 0.005); says('9.9', 'about a third less');
  for (const L of [10, 15, 20, 30]) for (const p of [0.1, 0.3, 0.6, 0.8]) assert.ok(B.slopeSD(L, B.fading(p)) > B.slopeSD(L, B.fading(0))); const c = (p) => B.windowChance(5, 0, 0.2, 0.1, B.fading(p)); assert.ok(c(0.4) > c(0) && c(0.8) < c(0)); says('9.9', 'trends over a decade or more scatter more', 'Over only 5 years a very strong likeness lowers');
});
test('9.9: high windows get both chances, checked with separate worlds', () => {
  const r = reader(V.pauseViz), y = RECORDS.hadcrut, s = B.steady(y), T = B.line(y, 36, 15).decade, n = 6000; let c = 0; for (let w = 0; w < n; w++) { const e = B.whiteNoise(51, 9e6 + w), z = []; for (let i = 0; i < 51; i++) z.push(i ? s.phi * z[i - 1] + Math.sqrt(1 - s.phi ** 2) * e[i] : e[0]); if (Math.max(...B.windowTrends(z.map((q, i) => s.slope * i + s.sd * q), 15)) >= T) c++; }
  const [one, any] = grab(r({ show: 'record', record: 'hadcrut', window: 15, first: 2011 }), /at or above yours has chance \*\*([\d.]+)%\*\*.*\*\*([\d.]+)%\*\* of 51-year/); near(one, 2, 0.1); near(any, (100 * c) / n, 2.5);
  for (const k of ['hadcrut', 'gistemp', 'measured']) for (const L of [10, 15, 20, 30]) for (let a = 1975; a <= 2026 - L; a++) assert.match(String(r({ record: k, window: L, first: a })), /has chance \*\*.*%\*\* if.*but \*\*.*%\*\* of 51-year/);
});
test('9.9: every position of the start slider is a different window', () => {
  const r = reader(V.pauseViz), start = Object.values(r.ctl).find((c) => c.value === 1998); for (const L of [10, 15, 20, 30]) { r({ show: 'record', window: L }); assert.equal(Number(start.input.max), 2026 - L); assert.match(String(r({ 'first year': 2026 - L })), new RegExp(`${2026 - L}–2025`)); r({ 'first year': 1998 }); }
  r({ window: 30 }); assert.match(String(r({ window: 15 })), /1998–2012/); r({ window: 30, show: 'causes' }); assert.equal(start.input.max, '2011');
});
test('9.9: shares of the causes add up, and their errors', () => {
  const y = RECORDS.hadcrut, E = B.explain(y); near(E.error.sun, 0.18, 0.001); near(E.error.sun / E.coef.sun, 0.25, 0.01); const noisy = Array.from({ length: 4000 }, (_, w) => { const e = B.whiteNoise(51, 3e6 + w); return B.explain(Array.from(e, (q) => 0.06 * q)).coef.sun; }), sd = Math.sqrt(B.mean(noisy.map((x) => x * x))), scale = Math.sqrt(B.mean(Array.from({ length: 400 }, (_, w) => B.explain(Array.from(B.whiteNoise(51, 3e6 + w), (q) => 0.06 * q)).error.sun ** 2))); near(sd / scale, 1, 0.05, 'error formula against repeated fits');
  const r = reader(V.pauseViz), s = r({ show: 'causes', record: 'hadcrut', first: 1998 }), g = (k) => grab(s, new RegExp(`${k} ([+−]?\\d+\\.\\d+) ± (\\d+\\.\\d+)`)), a = ['Niño', 'volcanoes', 'Sun'].map(g), [r0, r1] = grab(s, /trend \*\*([\d.]+)\*\*.*\*\*([\d.]+)\*\* after/); near(r0 - r1, a[0][0] + a[1][0] + a[2][0], 0.0021); near(a[2][0], -0.047, 6e-4); near(a[2][1], 0.012, 6e-4); near(B.line(E.without({ sun: 1 }), 23, 15).decade, 0.169, 6e-4); says('9.9', '0.122 to 0.169');
});
test('a slider step stays quick', () => { B.manyWorlds(B.fading(0.2), [10]); const L = Array.from({ length: 26 }, (_, i) => i + 5), t = [0.1, 0.5, 0.7].map((p) => { const a = performance.now(); B.manyWorlds(B.fading(p), L); return performance.now() - a; }); console.log('many worlds, ms:', t.map((x) => x.toFixed(0)).join(' ')); assert.ok(Math.min(...t) < 400); });
