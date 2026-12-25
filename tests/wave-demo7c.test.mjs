// DEMO 7.8 to 7.10: models against published UN values, closed forms and limits; the text against the models; the views run without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/demo/ch07c.model.shared.js';
import { AGE_YEARS, GROWTH, LONG, PAST, PEOPLE, US } from '../content/demo/ch07c.data.shared.js';
import * as V from '../content/demo/ch07c.viz.js';
import chapter from '../content/demo/ch07-c.js';

const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} against ${b}`);
const item = (num) => chapter.items.find((i) => i.num === num), text = (num) => ['statement', 'idea', 'caption', 'scope'].map((k) => item(num)[k]).join('\n');

test('7.8: stable populations: corners, the law, and fertility always ages', () => {
  const [lo, hi] = M.E0; near(lo, 35.5, 0.05); near(hi, 84.6, 0.05);
  for (const [f, a, b] of [[6, [3.0, 18.8], [3.5, 15.5]], [2.1, [16.1, 42.0], [23.9, 42.0]], [1, [33.0, 56.8], [50.7, 65.4]]]) [[lo, a], [hi, b]].forEach(([e, [old, med]]) => { const S = M.stable(f, e); near(S.old, old, 0.051); near(S.median, med, 0.051); });
  for (let e = 36; e <= 84; e += 4) { let p = null; for (let f = 1; f <= 7; f += 0.25) { const S = M.stable(f, e); if (p) assert.ok(S.r > p.r && S.median < p.median && S.old < p.old); p = S; } }
  for (const f of [1, 2.1, 4, 7]) { let p = -1; for (let e = 36; e <= 84; e += 4) { const r = M.stable(f, e).r; assert.ok(r > p); p = r; } }
  for (const [f, e] of [[3, 50], [1.4, 80]]) { const S = M.stable(f, e), T = M.tableAt(e), c = (a) => S.women[a] / (T.w[a] * Math.exp(-S.r * (5 * a + 2.5))); near(c(3), c(16), 1e-12); near((M.sum(T.w) + 1.055 * M.sum(T.m)) / 2.055 / 2000, e, 1e-9); }
});
test('7.8: counterfactuals and ratios', () => {
  const end = (a, y, f, m) => M.counterfactual(a, y, f, m).at(-1).old;
  for (const [a, y, want] of [['World', 1950, [4.5, 7.2, 5.6, 9.1]], ['Japan', 1950, [6.3, 18.1, 10.6, 28.4]], ['Japan', 1990, [25.0, 25.5, 28.1, 28.7]]]) [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([f, m], i) => near(end(a, y, f, m), want[i], 0.055));
  near(PAST.World.seen.at(-1), 9.3, 0.051); near(PAST.Japan.seen.at(-1), 28.9, 0.051); assert.ok(end('Nigeria', 1950, 0, 1) < end('Nigeria', 1950, 0, 0) && end('Nigeria', 1950, 1, 1) < end('Nigeria', 1950, 1, 0));
  const want = { World: [8.4, 25.8, 40.2], Africa: [6.0, 9.2, 22.9], Asia: [6.9, 29.1, 50.9], Europe: [12.1, 49.5, 57.7], 'Latin America and the Caribbean': [5.8, 29.3, 57.5], 'Northern America': [12.3, 38.4, 50.2], Oceania: [11.4, 29.9, 41.7] };
  for (const [r, w] of Object.entries(want)) { const q = Object.fromEntries(M.ratios(r, 65, 0)); [1950, 2050, 2100].forEach((y, i) => near(q[y], w[i], 0.06, r)); }
  for (const r of Object.keys(PEOPLE)) M.steady(r, 65).forEach(([, x], i) => near(M.oldRatio(PEOPLE[r][i], x, 15), M.oldRatio(PEOPLE[r][0], 65, 15), 1e-6));
  const q = Object.fromEntries(M.ratios('World', 65, 0.8)); near(q[2023], 8.4, 0.5); assert.ok(q[2100] > 1.8 * q[1950]); assert.equal(AGE_YEARS.length, PEOPLE.World.length);
});
test('7.9: waves, the limit, and both answers', () => {
  const T = M.threshold(6); near(T.beta, 2.24, 0.005); near(T.period, 54.4, 0.05); near(1 - 1.1 ** -T.beta, 0.19, 0.005); near(M.threshold(2).beta, 2, 0.03); near(1 + Math.exp((36 * (Math.PI / 27) ** 2) / 2), 2.276, 1e-3);
  near(M.wave(0, 6).period, 28.1, 0.1); near(M.wave(0.5, 6).period, 29, 0.15); assert.equal(M.wave(1, 6), null); near(M.wave(1.5, 6).period, 56.4, 0.3); near(M.wave(2, 6).period, 54.6, 0.4);
  const swing = (b, form, sd = 6, boom = 0.2) => { const z = M.births(b, sd, form, boom, 4000); return z.left !== null ? Infinity : Math.max(...z.path.slice(-150)) - Math.min(...z.path.slice(-150)); };
  for (const form of ['level', 'power']) for (const boom of [0.05, 0.2, 0.5]) for (const b of [0, 0.5, 1, 1.5, 2, 2.15]) assert.ok(swing(b, form, 6, boom) < 1e-3, `${form} ${b}`);
  near(swing(2.4, 'level'), 0.37, 0.01); assert.ok(swing(3, 'level') < 1); assert.equal(swing(2.4, 'power'), Infinity); assert.equal(swing(2.2, 'level', 8) < 1e-3, true); assert.ok(swing(2.2, 'level', 2) > 0.1); assert.ok(M.births(3, 6, 'power', 0.2).left > 0);
  const z = M.births(1, 6, 'power', 0.2).path; assert.ok(z.slice(5).every((x) => Math.abs(x - 1) < 1e-9)); for (const k of ['level', 'power']) near((M.answer(1.0001, 1.7, k) - 1) / 1e-4, -1.7, 1e-3);
  for (let sd = 2; sd <= 8; sd++) for (let b = 0; b <= 60; b++) { const w = M.wave(b / 20, sd); assert.equal(w === null, b === 20); if (w) { assert.equal(w.factor >= 1, b / 20 > M.threshold(sd).beta); if (w.factor > 0.045) assert.equal(w.period > 40, b > 20); } }
});
test('7.9: the American record', () => {
  const at = (y) => US[y - 1950]; near(at(1950)[1], 3.09, 5e-3); near(at(1958)[1], 3.75, 5e-3); near(at(1976)[1], 1.79, 6e-3); near(at(2007)[0], 0.7, 1e-3); const L = M.usFit(1979); near(L.r, -0.953, 1e-3); near(L.after, 0.036, 1e-3); near(L.at(at(2007)[0]), 4.09, 5e-3); near(L.at(at(1990)[0]), 2.65, 5e-3); near(M.fit(US.slice(0, 30).map((_, i) => i), US.slice(0, 30).map((q) => q[1])).r, -0.87, 5e-3); near(M.usFit(1990).r, -0.95, 0.01); assert.ok(M.usFit(2018).r > -0.25); near(Math.min(...US.slice(0, 30).map((q) => q[0])), 0.78, 0.005); near(Math.max(...US.slice(0, 30).map((q) => q[0])), 1.13, 0.005);
});
test('7.10: peaks, the budget of the world, the falling rate and the hyperbola', () => {
  const w = M.record(false), o = M.record(true), top = (r, k) => M.top(r, k); near(top(w, 'rate').rate, 2.283, 1e-3); assert.equal(top(w, 'rate').year, 1963); assert.equal(top(w, 'add').year, 1990); near(top(w, 'add').add, 93.67, 0.01); assert.equal(top(w, 'people').year, 2084); near(top(w, 'people').people, 10289, 2); near(w[10].rate, 1.584, 1e-3); near(w[73].rate, 0.871, 1e-3); near(w[73].people, 8092, 1);
  w.forEach((q, i) => near(q.add, GROWTH.world.b[i] - GROWTH.world.d[i], 0.02)); o.slice(8, 15).forEach((q) => assert.ok(q.rate > 2.005 && q.rate < 2.055)); near(top(o, 'rate').rate, 2.05, 5e-3); near(w[40].rate / w[13].rate, 0.77, 0.01); near(w[40].people / w[13].people, 1.67, 0.01);
  const p0 = w[13].people / 1000, C = M.falling(p0, 1963, 2.283, 0); near(C.people(2023), 12.56, 0.01); near(C.people(2100), 72.9, 0.1);
  for (const [r, k] of [[2.283, 0.235], [2.283, 0.6], [1.5, 0.1], [0, 0.1], [3, 0.6]]) { const Z = M.falling(p0, 1963, r, k); let a = 1963, b = 1963, day = 0.02; for (let t = 1963; t < 2400; t += day) { if (Z.add(t) > Z.add(a)) a = t; if (Z.people(t) > Z.people(b)) b = t; } near(a, Z.addTop, 0.03); near(b, Z.peopleTop, 0.03); assert.ok(1963 <= Z.addTop && Z.addTop <= Z.peopleTop); near((Z.people(2000.001) - Z.people(1999.999)) / 0.002, Z.add(2000), 1e-6); }
  const Z = M.falling(p0, 1963, 2.283, 0.235); assert.deepEqual([Z.addTop, Z.peopleTop].map(Math.round), [1995, 2060]);
  const H = M.hyperbola(0.5955, 1700, 0.55); near(H.end, 2005.3, 0.1); near((H.at(1900.01) - H.at(1899.99)) / 0.02 / H.at(1900), 0.0055 * H.at(1900), 1e-6); const long = Object.fromEntries(LONG); near(100 * Math.log(long[1800] / long[1700]) / 100, 0.5, 0.005); near(100 * Math.log(long[1900] / long[1800]) / 100, 0.5, 0.005);
});
test('the form of each lesson', () => {
  for (const i of chapter.items) { const n = i.statement.replace(/\$\$[^]*?\$\$/g, ' ').split(/\s+/).filter(Boolean).length; assert.ok(n >= 60 && n <= 150, `${i.num}: ${n} words`); assert.ok(!/["']/.test(['statement', 'idea', 'caption', 'scope'].map((k) => i[k].replace(/\$\$[^]*?\$\$/g, '').replace(/\$[^$]*\$/g, '')).join('')), `${i.num}: straight quotes`); }
  assert.ok(text('7.10').includes('38 years'));
});

/* ── the views without a browser ── */
function mount(viz, width = 600) {
  const controls = [], stages = []; let draw, read; const out = { legend: [], texts: [] };
  const add = (label, value, extra = {}) => { const c = { label, value, el: { hidden: false }, set(x) { c.value = x; }, ...extra }; controls.push(c); return c; };
  const flat = (a, t) => { for (const q of a) { if (typeof q === 'number') assert.ok(Number.isFinite(q), `${t}: not a number`); else if (Array.isArray(q)) flat(q, t); } };
  const stage = (o) => { const s = { o, el: { style: {} }, canvas: { style: {}, addEventListener() {} }, handles: [], width, bounds: { x: o.x, y: o.y }, X: (x) => { const g = o.xlog ? Math.log : (q) => q, [a, b] = s.bounds.x; return (width * (g(x) - g(a))) / (g(b) - g(a)); }, Y: (y) => 300 - (300 * (y - s.bounds.y[0])) / (s.bounds.y[1] - s.bounds.y[0]), setView: (x, y) => { flat([x, y], o.title); assert.ok(x[0] < x[1] && y[0] < y[1], `${o.title}: empty view`); s.bounds = { x, y }; }, clip: (f) => f(), handle: (x, y) => { const h = { x, y, set(a, b) { h.x = a; h.y = b; } }; s.handles.push(h); return h; }, dots: [] };
    s.dots = (p) => flat(p, o.title); s.dot = (x, y, style = {}) => { flat([x, y], o.title); const b = s.bounds, tol = 1e-6; const r = Math.min(4, style.r ?? 4), left = s.X(x); assert.ok(left >= r && left <= width - r, `${o.title}: dot at ${x} is cut at the side`); assert.ok(o.title.startsWith('People through') || (x >= b.x[0] - tol && x <= b.x[1] + tol && y >= b.y[0] - tol && y <= b.y[1] + tol) || o.title.startsWith('All children'), `${o.title}: dot ${x}, ${y} off the chart ${JSON.stringify(b)}`); };
    return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { flat(a, `${o.title} ${String(k)}`); if (k === 'text') inside(s, ...a); if (k === 'fn' || k === 'between') [0.4, 1, 1.6].forEach((x) => { if (k === 'fn') flat([a[0](x)], o.title); }); }) }); };
  const inside = (s, t, x, y, q = {}) => { const px = s.X(x) + (q.dx ?? 0), wide = t.length * 6.5, a = q.align === 'center' ? px - wide / 2 : q.align === 'right' ? px - wide : px; assert.ok(a >= 0 && a + wide <= width, `${s.o.title}: label ${t} is cut`); out.texts.push([s.o.title, t, x, y]); };
  const v = { stage: (o) => { const s = stage(o); stages.push(s); return s; }, slider: (l, lo, hi, x, o = {}) => add(l, x, { lo, hi, step: o.step ?? 1 }), select: (l, opts, x) => add(l, x, { opts: opts.map((q) => q.value ?? q) }), toggle: (l, x) => add(l, x, { flag: true }), render: (f) => { draw = f; }, readout: (f) => { read = f; }, legend: (r) => { out.legend = r; }, ramp: () => [0, 0, 0] };
  viz(v); const at = (l) => controls.find((c) => c.label.startsWith(l) && !c.el.hidden) ?? controls.find((c) => c.label.startsWith(l));
  return { controls, out, go(ch = {}) { for (const [l, x] of Object.entries(ch)) { const c = at(l); assert.ok(c, l); c.value = x; } out.texts = []; draw(); const r = read(); assert.ok(!/NaN|undefined|Infinity|null|−0(\.0+)?\b(?!\.)/.test(r), r); assert.ok(r.length <= 340, `${r.length}: ${r}`); return r; } };
}
for (const name of ['ageingViz', 'easterlinViz', 'growthViz']) test(`${name}: every mode at both ends and at mixed settings`, () => {
  const A = mount(V[name], 230); let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const m of A.controls[0].opts) { A.go({ show: m }); for (let k = 0; k < 220; k++) { for (const c of A.controls) { if (c === A.controls[0] || c.el.hidden || rnd() < 0.3) continue; if (c.opts) c.value = c.opts[Math.floor(rnd() * c.opts.length)]; else if (c.flag) c.value = rnd() < 0.5; else { const q = rnd(); c.value = q < 0.2 ? c.lo : q > 0.8 ? c.hi : c.lo + Math.round((rnd() * (c.hi - c.lo)) / c.step) * c.step; } } const r = A.go(); if (process.env.SHOW && k % 12 === 0) console.log(`[${m}] ${r.replace(/\n/g, ' // ')}`); } }
});
test('the steps of the captions, in order and without resetting', () => {
  const inc = (r, s) => assert.ok(r.includes(s), `${s} not in: ${r}`), med = (r) => Number(/Median age \*\*([\d.]+)/.exec(r)[1]);
  let A = mount(V.ageingViz); inc(A.go(), 'from 18.8 to **15.5**'); assert.ok(med(A.go({ life: 36 })) > med(A.go({ life: 84 }))); inc(A.go({ fertility: 2.1 }), 'from 42.0 to **42.0**'); inc(A.go({ fertility: 1 }), 'from 56.8 to **65.4**');
  A.go({ show: 'past' }); inc(A.go({ 'change of mortality': 0 }), '**7.2%**'); inc(A.go({ 'change of fertility': 0, 'change of mortality': 100 }), '**5.6%**'); inc(A.go({ 'change of fertility': 100 }), '+2.7 points if it is counted first, +3.5 if second'); inc(A.go({ area: 'Japan' }), 'UN: 28.9%'); inc(A.go({ start: '1990' }), 'UN: 28.9%'); inc(A.go({ area: 'Nigeria', start: '1950' }), 'mortality −0.4 if first');
  A.go({ show: 'old' }); const r = A.go({ 'and rises': 0.8 }); inc(r, 'in 2023'); near(Number(/\*\*([\d.]+)\*\* in 2023/.exec(r)[1]), 8.4, 0.5);
  A = mount(V.easterlinViz); inc(A.go(), '28 years, **one'); inc(A.go({ strength: 0.5 }), 'each'); inc(A.go({ strength: 1 }), 'no wave'); inc(A.go({ strength: 2 }), '**two generations**'); inc(A.go({ strength: 3 }), 'never die out'); inc(A.go({ answer: 'power' }), 'stops in year 184, when births fall below a third'); A.go({ answer: 'level' }); inc(A.go({ strength: 2.2 }), 'Small waves'); inc(A.go({ spread: 2 }), 'never die out'); inc(A.go({ spread: 8 }), 'Small waves'); A.go({ show: 'us' }); inc(A.go(), '4.09'); inc(A.go({ last: 1990 }), '4.03'); inc(A.go({ last: 2018 }), '**−0.2');
  A = mount(V.growthViz); inc(A.go(), '2.28%'); inc(A.go({ year: 1990 }), '93.7 million'); inc(A.go({ year: 2084 }), '10.29 billion'); inc(A.go({ leave: true, year: 1964 }), '2.05%'); A.go({ show: 'fall' }); inc(A.go(), '12.56'); inc(A.go({ 'it falls': 0.235 }), 'peak in **1995**, the total in **2060**'); inc(A.go(), 'in 2100 **8.0 billion** (UN projection: 10.2)'); inc(A.go({ 'it falls': 0.6 }), 'at once, in 1963, the total in **2001**'); inc(A.go({ show: 'long' }), 'infinity in 2005');
});
test('7.8: every line of the map carries its number', () => {
  const A = mount(V.ageingViz, 230);
  for (const [colour, want] of [['median', ['16', '20', '25', '30', '40', '50']], ['old', ['3', '5', '10', '20', '40']]]) { A.go({ colour }); const seen = A.out.texts.filter(([t]) => t.startsWith('Every pair')); assert.deepEqual(seen.map((q) => q[1]), want); for (const [, t, x, y] of seen) near(M.stable(x, y)[colour], Number(t), 0.35); }
});
test('7.9: at strength 3 the levelling answer settles, the other leaves the chart', () => {
  const crests = (p) => p.map((x, i) => [x, i]).filter(([x, i]) => i > 20 && x > 1 && x > p[i - 1] && x >= p[i + 1]).map(([x]) => x), c = crests(M.births(3, 6, 'level', 0.2, 330).path);
  assert.equal(c.length, 6); assert.ok(c[1] > c[0] && Math.max(...c.slice(2)) < c[1]); for (let i = 3; i < 6; i++) assert.ok(Math.abs(c[i] - c[i - 1]) < Math.abs(c[i - 1] - c[i - 2])); near(c[5], Math.max(...M.births(3, 6, 'level', 0.2, 4000).path.slice(-150)), 0.02); assert.equal(M.births(3, 6, 'power', 0.2, 330).left, 184);
});
test('7.10: how near the falling line and the law of size come to the figures', () => {
  const w = M.record(false), Z = M.falling(w[13].people / 1000, 1963, 2.283, 0.235), off = (y) => Z.people(y) / (w[y - 1950].people / 1000) - 1;
  for (let y = 1963; y <= 2050; y++) assert.ok(Math.abs(off(y)) < 0.03, String(y)); near(off(2100), -0.21, 0.005);
  const ratio = (e) => e.rate / (0.55 * e.people / 1000), pick = (a, b) => M.eras.filter((e) => e.from >= a && e.to <= b);
  assert.ok(ratio(M.eras[0]) > 8 && ratio(M.eras[0]) < 9); pick(0, 1700).forEach((e) => assert.ok(ratio(e) < 0.5)); pick(1700, 1970).forEach((e) => assert.ok(ratio(e) > 0.55 && ratio(e) < 1.35)); assert.ok(ratio(M.eras.at(-1)) < 0.25);
  const [a, b] = [M.eras[0], M.eras.find((e) => e.to === -3000)]; assert.ok(M.eras.filter((e) => e.to <= -3000).every((e) => e.rate < 2 * a.rate)); near(LONG.find((q) => q[0] === -3000)[1] / LONG[0][1], 9.9, 0.1); assert.ok(b.rate / a.rate > 1.8);
  const H = M.hyperbola(0.5955, 1700, 0.55); for (const [y, p] of LONG) if (y >= 1700 && y <= 1910) assert.ok(Math.abs(H.at(y) / (p / 1000) - 1) < 0.1, String(y)); near(H.at(1950) / (w[0].jan / 1000) - 1, 0.333, 0.005);
});
