import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/bighist/ch07c.model.shared.js'; import * as D from '../content/bighist/ch07c.data.shared.js'; import * as V from '../content/bighist/ch07c.viz.js'; import chapter from '../content/bighist/ch07-c.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = (n) => { const i = chapter.items.find((x) => x.num === n); return [i.statement, i.idea, i.caption, i.scope].join(' '); };
test('records: sources, rows, dates and coordinates', () => {
  for (const e of D.EVENTS) { const row = D.ROWS.find((r) => r[0] === e[0]); assert.ok(row && D.SOURCES[e[7]], e.join()); assert.ok(e[1] <= e[2] && e[2] <= 1800 && Math.abs(e[3]) <= 180 && Math.abs(e[4]) < 75, e.join()); }
  for (const r of D.ROWS) assert.ok(D.EVENTS.some((e) => e[0] === r[0])); const at = (k, p) => D.EVENTS.find((e) => e[0] === k && e[5].includes(p))[1];
  assert.equal(at('potato', 'Canary'), 1567); assert.equal(at('potato', 'Prussia'), 1744); assert.equal(at('smallpox', 'Hispaniola'), 1518); assert.equal(at('measles', 'Mexico'), 1531); assert.equal(at('tomato', 'Italy'), 1544); assert.ok(at('taken', 'Hispaniola') < at('smallpox', 'Hispaniola'), 'forced labour before smallpox');
});
test('slave trade: totals, gap, rates', () => {
  const T = D.TRADE, s = (a, i) => a.reduce((x, r) => x + r[i], 0); near(s(T.centuries, 2), 12509, 2); near(s(T.africa, 3), T.embarked, 40); near(s(T.landing, 3) + 160 + 10, T.landed, 50); near((T.embarked - T.landed) / T.embarked, 0.1452, 0.001); near(4860 / T.landed, 0.454, 0.002);
  const r = T.centuries.map(M.yearlyRate); near(r[0], 2770, 10); near(r[1], 18770, 10); near(r[2], 64810, 10); near(r[3], 57820, 20); near(M.embarkedBy(1867), 12509, 1); assert.equal(M.embarkedBy(1500), 0); near(M.embarkedBy(1700), 2154, 1);
});
test('potato: working-paper share and Guinnane’s four samples', () => {
  const p = M.potatoEffect(1.364); near(p.share, 0.1206, 1e-4); near(p.factor, 1.112, 1e-3); assert.equal(M.potatoEffect(0).share, 0);
  const want = { all: [0.010, 0.055, 2.80, true], afr: [-0.004, 0.063, 1.72, false], clone: [0.017, 0.098, 2.75, true], noafr: [-0.015, 0.057, 1.12, false] }; for (const [k, , e, se] of D.RERUN) { const q = M.interval(e, se), w = want[k]; near(q.lo, w[0], 6e-4); near(q.hi, w[1], 6e-4); near(q.t, w[2], 0.01); assert.equal(q.clear, w[3]); }
});
test('one epidemic: final size, SEIR against it, conservation, and vaccination threshold', () => {
  for (const [r, z] of [[3.5, 96.6], [4.3, 98.6], [5, 99.3], [6, 99.8]]) near(100 * M.attack(r), z, 0.06); near(M.attack(5, 0.3), 0.3 * (1 - Math.exp(-5 * M.attack(5, 0.3))), 1e-9); assert.equal(M.attack(5, 0.2), 0);
  for (const [R0, immune] of [[3.5, 0], [5, 0.4], [8, 0]]) { const e = M.seir({ R0, immune, f: 0.3 }); near(e.infected, M.attack(R0, 1 - immune), 0.004); for (const q of e.rows) near(q.S + q.ill + q.R + q.D + immune, 1, 1e-9); near(e.dead, 0.3 * e.infected, 0.002); }
});
test('a century: brute-force yearly bookkeeping agrees; quoted landmarks', () => {
  const list = M.schedule('record'), f = 0.35, g = -0.004; let S = {}, P = 1; for (let y = 1518; y <= 1605; y++) for (let k = 0; k < 200; k++) { const t = y + k / 200; if (t >= 1605) break; if (k === 0) for (const [Y, d] of list) if (Y === y) { const im = S[d] ?? 0, z = M.attack(5, 1 - im / P), dead = f * z * P; for (const q in S) if (q !== d) S[q] *= 1 - f * z; S[d] = im + (1 - f) * z * P; P -= dead; } const b = M.BIRTHS, dd = b - g; P += (P * (b - dd)) / 200; for (const q in S) S[q] -= (S[q] * dd) / 200; }
  near(M.waves(list, f, g).left, P, 0.002); near(1 - M.waves(M.schedule('new', 12).slice(0, 8), 0.3, 0).left, 0.942, 0.003); // 8 diseases × 30%: 94%
  const back = (T) => { const w = M.waves([[1520, 'a', ''], [1520 + T, 'a', '']], 0, 0); return w.hits[1].infected; }; for (const [T, z] of [[5, 0.002], [12, 0.34], [20, 0.56], [40, 0.82]]) near(back(T), z, 0.012, 'gap ' + T);
  near(M.RECORD_LEFT, 0.0427, 1e-4); for (const k of ['record', 'same', 'new']) for (const G of [0, 0.01]) { const s = M.schedule(k, 15), q = M.fatalityFor(s, G, 0.2); near(M.waves(s, q, G).left, 0.2, 1e-6); }
});
test('estimates: falls follow from the numbers', () => {
  near(M.loss(60.5, 6), 90, 0.2); near(M.loss(54, 6), 89, 0.2); near(M.loss(112, 6), 94.6, 0.1); near(M.loss(8.4, 6), 29, 0.6); near(M.loss(40.5, 6), 85, 0.3);
  near(M.loss(200, 12), 94, 0.01); near(M.loss(300, 12), 96, 0.01); for (const r of D.MEXICO) { const lo = M.loss(r[2], r[5]), hi = M.loss(r[3], r[4]); if (r[0] !== 'Cook & Borah') assert.ok(Math.abs(r[6] - lo) < 9 && r[7] <= hi + 5, r[0]); } near(M.loss(18, 1.4), 92, 0.3); near(M.loss(30, 1.4), 95, 0.4); assert.equal(D.MEXICO.filter((r) => r[7] < 50).length, 1);
});
test('ice cores: falls, filters, smoothing', () => {
  const law = M.dip(M.smoothed(0)); near(law.low[1], 272.6, 0.05); near(law.low[0], 1615, 2); for (const k of ['wais', 'sky']) { const d = M.dip((t) => M.co2(k, t)); near(d.fall, D.CORES[k].fall, 0.15, k); near(M.AGES[k].w.reduce((a, b) => a + b, 0), 1, 1e-9); }
  const w = M.AGES.sky.w, m = Math.max(...w), i = w.findIndex((x) => x > m / 2), j = w.findLastIndex((x) => x > m / 2), cross = (a, b) => a + (m / 2 - w[a]) / (w[b] - w[a]); near(2 * (j + (w[j] - m / 2) / (w[j] - w[j + 1]) - cross(i - 1, i)), 27, 0.8); // width at half height
  const d = M.dip(M.smoothed(27)); assert.ok(d.low[1] > 274.1 && d.low[1] < 274.7, d.low); assert.ok(d.rebound > 1.5); const climb = (g) => g(1660) - g(1610); assert.ok(climb(M.smoothed(19)) > 2.5 && climb((t) => M.co2('wais', t)) < 0 && climb((t) => M.co2('sky', t)) < 0); assert.equal(D.SKYTRAIN.length, 31);
});
test('people to ppm: published chain, impulse response, linearity', () => {
  const o = { dead: 54.5, ha: 1.04, tc: 132, ramp: 50 }, r = M.carbon(o); near(r.area, 56.7, 0.05); near(r.total, 7.48, 0.01); near(r.total / M.PGC_PER_PPM, 3.53, 0.01); near(r.at(1620).air, 1.58, 0.02); near(r.at(1670).cum, r.total, 1e-6);
  near(M.airborne(0), 1, 2e-3); let s = 0; for (let t = 0.5; t < 100; t++) s += M.airborne(t); near(s, 52.36, 0.1); near(M.carbon({ ...o, ha: 2.08 }).at(1620).air, 2 * r.at(1620).air, 1e-9); near(D.HECTARES.at(-1)[1] / D.HECTARES[0][1], 35, 1); near(M.cooling(0.15, 55), 0.083, 0.001);
  for (const n of [40]) near((M.carbon({ ...o, ha: 1.04 * (n / 7.48) }).at(1620).air), 8.42, 0.12); // independent run of the fact file
});
test('numbers quoted in the text', () => { for (const [n, ...q] of [['7.7', '12.5 million', '10.7 million', '1.364', '0.88'], ['7.8', '97 to 99.8%', '60.5 million', '44.8 to 78.2', '14.6 and 8.6'], ['7.9', '1.6 ppm', '6.7 to 9.9', '3.5 ppm', '35 times']]) for (const s of q) assert.ok(text(n).includes(s), n + ' ' + s); near(1 / M.SMALLPOX.alpha, 14.6, 0.01); near(1 / M.SMALLPOX.gamma, 8.62, 0.01); });
/** Runs a view without a browser: controls hold values, stages accept every call. */
function fake(viz) {
  const C = {}; let draw, out, key = []; const noop = () => px, px = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : k === 'scale' ? 100 : k === 'width' ? 400 : k === 'text' ? (s) => { assert.ok(!/NaN|undefined|Infinity/.test(s), s); } : k === 'fn' ? (f) => { for (let x = 0.2; x < 8; x += 0.5) assert.ok(Number.isFinite(f(x))); } : k === 'dot' ? (x, y) => { assert.ok(Number.isFinite(x) && Number.isFinite(y), `dot ${x} ${y}`); } : k === 'clip' ? (f) => f?.() : k === 'path' ? (a) => { for (const q of a) assert.ok(q === null || (Number.isFinite(q[0]) && Number.isFinite(q[1])), 'path'); } : k === 'el' ? { style: {} } : noop), set: () => true });
  const c = (label, value, o = {}) => (C[label] = { value, o, el: {}, set(x) { this.value = x; } });
  viz({ stage: () => px, globe: () => new Proxy({}, { get: (t, k) => (k === 'project' ? (a, b) => [a / 57.3, b / 57.3] : noop), set: () => true }), select: (l, opts, x) => Object.assign(c(l, x), { options: opts.map((q) => q.value) }), slider: (l, a, b, x, o) => Object.assign(c(l, x, o), { min: a, max: b }), toggle: (l, x) => c(l, x), button: (l, f) => ({ el: {}, press: f }), legend: (k) => { key = k.map((q) => q[1]).join('; '); }, render: (f) => { draw = f; }, readout: (f) => { out = f; } });
  return { C, legend: () => key, read: () => { draw(); const t = out(); assert.ok(!/NaN|undefined|Infinity|null/.test(t), t); return t; } };
}
test('views: every mode at every slider end gives finite marks and a clean text', () => {
  for (const viz of [V.exchangeViz, V.epidemicViz, V.orbisViz]) { const { C, read } = fake(viz), all = Object.values(C), sel = all.filter((c) => c.options), sl = all.filter((c) => 'min' in c), tg = all.filter((c) => typeof c.value === 'boolean'), base = all.map((c) => c.value), reset = () => all.forEach((c, i) => (c.value = base[i]));
    const each = (i, f) => { if (i === sel.length) return f(); for (const o of sel[i].options) { sel[i].value = o; each(i + 1, f); } }; let n = 0; reset(); each(0, () => { const keep = sel.map((c) => c.value); for (let k = 0; k < 2 + 2 * sl.length; k++) { reset(); sel.forEach((c, i) => (c.value = keep[i])); if (k < 2) sl.forEach((c) => (c.value = k ? c.max : c.min)); else { const c = sl[(k - 2) >> 1]; c.value = k % 2 ? c.max : c.min; } tg.forEach((c) => (c.value = !!(k % 3))); read(); n++; } }); assert.ok(n > 40); }
});
test('views: readouts at chosen settings', () => {
  let { C, read } = fake(V.exchangeViz); C.year.value = 1492; assert.match(read(), /No record/); C.year.value = 1518; assert.match(read(), /smallpox/); C.show.value = 'potato'; assert.match(read(), /12\.1%/); C['Guinnane’s sample'].value = 'noafr'; assert.match(read(), /includes zero/);
  ({ C, read } = fake(V.epidemicViz)); assert.match(read(), /99\.3%/); C['already immune (%)'].value = 85; assert.match(read(), /no epidemic can grow/); C.show.value = 'count'; C['people left in 1600 (million)'].value = 12; assert.match(read(), /impossible from Kroeber/);
  ({ C, read } = fake(V.orbisViz)); C['smooth Law Dome over (years)'].value = 27; assert.match(read(), /should still be seen/); C.show.value = 'chain'; assert.match(read(), /only \*\*1\.6 ppm/);
});
test('7.8: 1595 estimates are compared with the model in 1595, 1605 with 1605', () => {
  const w = M.waves(M.schedule('new', 14), 0.3, 0); near(w.mid, 0.12, 0.001); near(w.left, 0.084, 0.001); near(M.waves([], 0.3, -0.01).mid, Math.exp(-0.77), 1e-12); near(M.waves(M.schedule('record'), 0.12, -0.02).mid, 0.121, 0.001);
  const s = M.schedule('new', 14); near(M.waves(s, M.fatalityFor(s, 0, 0.36, 'mid'), 0).mid, 0.36, 1e-6); const d = M.schedule('same', 15); near(M.waves(d, 0.3, 0).mid, M.waves(d, 0.3, 0).left, 1e-12); // the epidemic of 1595 itself counts
  const { C, read } = fake(V.epidemicViz); C.show.value = 'many'; C.epidemics.value = 'new'; C['years between them'].value = 14; C['growth in quiet years (% a year)'].value = 0; assert.match(read(), /\*\*12%\*\* of that of 1518 in 1595, and \*\*8\.4%\*\* in 1605\. .*reaching 36% by 1595 needs/s);
  C.epidemics.value = 'same'; C['years between them'].value = 40; C['growth in quiet years (% a year)'].value = 1.5; assert.match(read(), /147%\*\* in 1605: it has more than recovered/);
});
test('7.7: every record of the chosen year is named, people first; the legend lists what is drawn', () => {
  const { C, read, legend } = fake(V.exchangeViz); C.year.value = 1493; assert.equal(read().split('\n').length, 7); assert.match(read(), /^\*\*1493–1518, Hispaniola: people coerced/); assert.ok(!/microbe/.test(legend()) && /later records/.test(legend()), legend());
  C.year.value = 1495; read(); assert.match(legend(), /microbe, origin debated/); C.year.value = 1800; read(); assert.ok(!/later/.test(legend()) && /true place/.test(legend())); C.year.value = 1492; read(); assert.equal(legend(), 'your year; later records');
  C['records of'].value = 'out'; C.year.value = 1509; assert.match(read(), /shown and counted in every choice/);
  C.show.value = 'potato'; C['effect of potato land β'].value = 0.001; C['land suited to potatoes (%)'].value = 0.01; assert.match(read(), /<0\.001\$.*less than 0\.1% larger.*\*\*less than 0\.1%\*\* of/);
});
test('7.9: the verdicts agree with the printed numbers and the cores', () => {
  const { C, read, legend } = fake(V.orbisViz); C.show.value = 'cause'; const at = (t) => { C['cooling (°C)'].value = t; return read(); };
  assert.match(at(0.6), /gives 0\.47, enough for Law Dome, WAIS Divide and Skytrain\./); assert.match(at(0.3), /gives 0\.20, only within the error of WAIS Divide and Skytrain\./); assert.match(at(0.23), /gives 0\.14, only within the error of WAIS Divide\./); assert.match(at(0.22), /gives 0\.13, too little for any core/); assert.match(at(0), /Without cooling/); assert.ok(!/cooling/.test(legend()));
  C['fewer people by 1600 (million)'].value = 5; assert.match(at(0), /No mixture on the right-hand chart/); C['fewer people by 1600 (million)'].value = 54.5; assert.match(at(0.15), /one core’s sink exactly/);
  C.show.value = 'chain'; assert.match(read(), /value of Koch et al\. Dashed/); C.show.value = 'cores'; const w = (x) => { C['smooth Law Dome over (years)'].value = x; return read(); };
  assert.match(w(1), /over 1 year falls/); assert.match(w(8), /about 11 years, less than/); assert.match(w(28), /should still be seen/); assert.match(w(29), /1\.1 times/); assert.match(w(80), /3 times/);
  const f = D.FILTERS.wais, m = Math.max(...f) / 2, i = f.findIndex((x) => x > m), j = f.findLastIndex((x) => x > m); near(2 * (j - i + (f[j] - m) / (f[j] - f[j + 1]) + (f[i] - m) / (f[i] - f[i - 1])), 24.5, 0.3); // the "about 24 years" of the text
});
