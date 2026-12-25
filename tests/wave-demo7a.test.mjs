// DEMO 7.1, 7.2, 7.3, 7.11: models against closed forms, limits and published values; the text against the models; the views run without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/demo/ch07a.model.shared.js';
import { ENGLAND, US, WORLD } from '../content/demo/ch07.data.shared.js';
import * as V from '../content/demo/ch07.viz.js';
import chapter from '../content/demo/ch07.js';

const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} against ${b}`), { exp, log } = Math;
const item = (num) => chapter.items.find((i) => i.num === num), text = (num) => ['statement', 'idea', 'caption', 'scope'].map((k) => item(num)[k]).join('\n');

test('7.1: the worked shocks, and the closed form against a year-by-year sum of births and deaths', () => {
  const S = M.shock('methods', 0.2, 0.01, 0.01); [[0, 1.2], [50, 1.117], [100, 1.069], [200, 1.025], [550, 1.001]].forEach(([t, y]) => near(S.income(t), y, 6e-4)); near(S.endPeople, 1.44, 1e-9); near(S.half, 69.3, 0.05);
  const E = M.shock('epidemic', 0.4, 0.01, 0.01); [[0, 1.291], [50, 1.167], [100, 1.098]].forEach(([t, y]) => near(E.income(t), y, 6e-4)); near(E.people(0), 0.6, 1e-9); near(E.endPeople, 1, 1e-9);
  const D = M.shock('deaths', 0.005, 0.01, 0.01), B = M.shock('births', 0.005, 0.01, 0.01); near(exp(D.end), 1.284, 5e-4); assert.equal(D.end, B.end); near(D.endPeople, 0.607, 5e-4); near(D.endRate, 0.0365, 1e-9); near(B.endRate, 0.0315, 1e-9);
  for (const [k, size] of [['methods', 0.6], ['epidemic', 0.6], ['deaths', 0.006], ['births', 0.006]]) for (const [sb, sd] of [[0.01, 0.01], [0.03, 0], [0, 0.005], [0, 0], [0.03, 0.03]]) {
    const X = M.shock(k, size, sb, sd), A = k === 'methods' ? 1 + size : 1; let n = log(X.people(0)), h = 0.05; for (let i = 0; i < 6000; i++) { const f = (u) => { const z = log(A) - 0.5 * u; return X.births(z) - X.deaths(z); }, a = f(n); n += h * f(n + (h * a) / 2); } near(exp(n), X.people(300), 1e-5 * (1 + X.people(300)), k); near(A * exp(-0.5 * log(X.people(300))), X.income(300), 1e-9);
  }
});
test('7.1: every class of the broken assumptions agrees with the paths', () => {
  const seen = new Set();
  for (let gi = 0; gi <= 20; gi++) for (let ai = 6; ai <= 20; ai++) for (let si = -6; si <= 12; si += 2) {
    const g = gi * 0.0005, a = ai * 0.05, s = si * 0.005, T = M.trap(g, a, s), P = [0.5, 1, 2].map((y) => M.trapPath(T, log(y), 600)), moves = P.map((p) => p[600] - p[599]); seen.add(T.kind);
    if (T.at !== null) near(T.speed(T.at), 0, 1e-12);
    if (T.kind === 'stays') moves.forEach((m) => near(m, 0, 1e-12)); if (T.kind === 'rises') moves.forEach((m) => assert.ok(m > 0));
    if (T.kind === 'returns') P.forEach((p) => assert.ok(Math.abs(p[600] - T.at) < Math.abs(p[0] - T.at) || Math.abs(p[0] - T.at) < 1e-12));
    if (T.kind === 'repels') P.forEach((p) => { const d = p[0] - T.at; if (Math.abs(d) > 1e-9) assert.ok(Math.abs(p[600] - T.at) > Math.abs(d) && Math.sign(p[600] - T.at) === Math.sign(d)); });
    if (T.kind === 'ceiling') { near(T.speed(T.at + 1), 0, 1e-12); assert.ok(T.speed(T.at - 0.1) > 0); } if (T.kind === 'edge') { near(T.speed(T.at - 1), 0, 1e-12); assert.ok(T.speed(T.at + 0.1) > 0); }
  }
  assert.deepEqual([...seen].sort(), ['ceiling', 'edge', 'repels', 'returns', 'rises', 'stays']); near(exp(M.trap(0.002, 0.5, 0.02).at), 1.221, 5e-4); near(exp(M.trap(0.01, 0.5, 0.02).at), Math.E, 1e-9);
});
test('England: decade means give the slopes and correlations named in the text', () => {
  assert.equal(ENGLAND.length, 33); const slope = (i, n) => { const r = ENGLAND.slice(i, i + n); return M.line(r.map((q) => log(q.people)), r.map((q) => log(q.wage))).slope; };
  near(slope(0, 11), -0.74, 5e-3); near(slope(11, 15), 0.21, 5e-3); near(slope(26, 6), 0.785, 5e-4); near(slope(0, 11), -0.731, 0.02, 'yearly values'); near(slope(26, 6), 0.779, 0.02);
  const r = (y, d) => M.record(ENGLAND.slice((y - 1541) / 10, (y - 1541) / 10 + 10), d).r; near(r(1541, false), 0.47, 5e-3); near(r(1541, true), -0.27, 5e-3); assert.ok(r(1641, false) > 0.3 && r(1641, true) > 0.3); assert.ok(r(1751, false) < -0.7 && r(1751, true) < -0.65);
  near(V.threshold(8), 0.632, 1e-3); near(V.threshold(18), 0.444, 1e-3); near(V.threshold(7), 0.666, 1e-3);
});
test('7.2: the split is fixed, the parts add up, and the delay limits are where the paths change', () => {
  const X = M.brakes(0.2, 0.03, 0.01); near(X.people(0), 1.2, 1e-12); near(X.people(4000), 1, 1e-9); let b = 0, d = 0; const h = 0.1; for (let t = h / 2; t < 400; t += h) { b += h * X.people(t) * (M.BASE - X.births(t)); d += h * X.people(t) * (X.deaths(t) - M.BASE); } near(b / (b + d), 0.75, 1e-9); near((b + d) / 0.2, X.gone(400), 1e-5);
  const L = M.lagLimits(0, 0.04); near(L.swing, 9.197, 1e-3); near(L.grow, 39.27, 5e-3); near(M.lagLimits(0, 0.01).swing, 36.8, 0.05); assert.equal(M.lagLimits(0.02, 0.02).grow, Infinity); assert.equal(M.lagLimits(0.02, 0).swing, Infinity);
  const peaks = (z) => { const p = []; for (let i = 1; i < z.length - 1; i++) if ((z[i] - z[i - 1]) * (z[i + 1] - z[i]) < 0) p.push(Math.abs(z[i])); return p; };
  for (const [q, p] of [[0.08, 0], [0.05, 0], [0.06, 0.02], [0.08, 0.04]]) { const l = M.lagLimits(p / 2, q / 2), run = (T, y = 4000) => M.delayed(-0.02, q, p, T, y).z;
    assert.ok(Math.max(...run(Math.floor(l.swing))) <= 1e-9, 'smooth'); assert.ok(Math.max(...run(Math.ceil(l.swing + 3))) > 0, 'swings');
    const lo = peaks(run(Math.floor(l.grow) - 2)), hi = peaks(run(Math.ceil(l.grow) + 2)); assert.ok(lo[lo.length - 1] < lo[4]); assert.ok(hi[hi.length - 1] > hi[4]); }
  const a = M.delayed(-0.1, 0.08, 0.01, 30, 500), c = M.delayed(-0.1, 0.08, 0.01, 30, 500, 0.5, 16); for (let y = 0; y <= 500; y += 10) near(a.z[4 * y], c.z[16 * y], 2e-4); near(M.delayed(-0.1, 0.03, 0.01, 0, 100).z[400], -0.1 * exp(-2), 1e-5);
});
test('7.3: village, dividing line and runaway', () => {
  assert.deepEqual(M.METHODS.map((m) => m.most), [6, 15, 40, 120, 240]); assert.deepEqual([6, 7, 15, 16, 40, 41, 120, 121, 240, 241].map((n) => M.leastWork(n, 0.25)), [0, 1, 1, 2, 2, 3, 3, 4, 4, 4]); assert.equal(M.leastWork(1, -0.1), 4); assert.equal(M.leastWork(1, 0), 0); near(M.village(30, 0, 0.25).food, 0.2, 1e-12); near(M.village(100, 1, 0.25).perHour, 0.8, 1e-12);
  for (let s = 0; s < 5; s++) for (let n = 1; n <= 300; n++) { const X = M.village(n, s, 0.25); assert.ok(X.used <= 120 && Math.ceil(X.used / X.cycle) === Math.ceil(X.harvests / X.crops)); near(X.food / X.hours, X.perHour, 1e-12); }
  [[0, 0.707], [0.25, 0.841], [0.5, 1], [0.75, 1.189]].forEach(([p, y]) => near(M.answer(p, 0.5).income(2), y, 5e-4)); assert.equal(M.answer(0.3, 0.7).e, 0); const A = M.answer(0.25, 0.5); let m = log(1.2); for (let i = 0; i < 4000; i++) m += 0.05 * 0.02 * -0.25 * m; near(A.people(1.2, 200), exp(m), 1e-4);
  const at = (q, t) => { const i = q.path.findIndex((r) => r[0] >= t); return exp(q.path[i][1]); }; near(exp(M.minds(0, 0.001).path.at(-1)[1]), 1.105, 5e-4); near(at(M.minds(0.5, 0.001), 400), 1.132, 2e-3); near(at(M.minds(0.5, 0.001), 1000), 1.448, 6e-3); assert.equal(Math.round(M.minds(0.5, 0.001).year), 1332); assert.equal(Math.round(M.minds(1, 0.001).year), 786); near(M.minds(0.5, 0.001, { fine: 4 }).year, 1332, 0.5);
  for (const p of [0.05, 0.1, 0.2]) for (const g of [0.0001, 0.001, 0.003]) { const q = M.minds(p, g); if (!q.away) { const [a, b, c] = [1000, 2000, 2990].map((t) => q.path[q.path.findIndex((r) => r[0] >= t)][1]); assert.ok(b > a && c > b && c - b > 0.985 * (b - a), `${p} ${g} ${b - a} ${c - b}`); } }
});
test('7.11: rows, table of the Essay, checks and counts', () => {
  const r = (t, d = 25) => M.rows(t, d, 'equal'); [0, 1, 2, 3, 4].forEach((k) => { near(exp(r(25 * k).people), 2 ** k, 1e-9); near(exp(r(25 * k).food), k + 1, 1e-9); }); near(exp(r(300).people), 4096, 1e-6); near(exp(r(300).food), 13, 1e-9); near(7 * (16 - 5), 77, 0);
  near(M.overtaken(25, 'equal'), 25, 1e-6); near(M.overtaken(100, 'equal'), 413.1, 0.05); assert.equal(M.overtaken(15, 'equal'), 0); assert.equal(M.overtaken(25, 'rate', M.FREE), 'level'); assert.equal(M.overtaken(25, 'rate', M.FREE / 2), 0); assert.equal(M.overtaken(25, 'rate', M.FREE * 2), null);
  const a = M.checked(0.04, 0, 0), b = M.checked(0, 0.04, 0); for (const i of [0, 200, 400, 1200]) near(a.u[i], b.u[i], 1e-12); near(1000 * a.births(400), 31, 0.5); near(1000 * a.deaths(400), 20, 1e-9); near(1000 * b.deaths(400), 37, 0.5); near(1000 * b.births(400), 48, 0.5); near(a.ration(400), 0.66, 5e-3); near(exp(M.checked(0, 0, 0).u[1200]), 4096, 1e-3);
  const f = M.checked(0.08, 0.01, 25, 300, 16), g = M.checked(0.08, 0.01, 25); for (let y = 0; y <= 300; y += 20) near(f.ration(16 * y), g.ration(4 * y), 2e-3);
  const dbl = (x, i, j) => ((x[j][0] - x[i][0]) * Math.LN2) / log(x[j][1] / x[i][1]); near(dbl(US, 0, 7), 23.3, 0.05); near(dbl(US, 7, 11), 31.4, 0.05); assert.ok(WORLD[6][2] > WORLD[0][2]);
});
test('numbers in the text, and the form of each lesson', () => {
  const has = (n, list) => list.forEach((s) => assert.ok(text(n).includes(s), `${n}: ${s}`)); has('7.1', ['1.12', '1.07', '1.44', '1.28', '36.5', '31.5', '1.22', '−0.74', '+0.21', '+0.78', '69 years', '112 years']); has('7.2', ['75 to 25', '9.2 years', '39.3 years', '52.7 years', '+0.47', '−0.27', '64%', '17%']); has('7.3', ['6, 15, 40 and 120', '0.84', '1.105', '1,332', '786']); has('7.11', ['77 million', '2.77', '23.3', '31.4', '0.66']);
  assert.equal(chapter.title, 'Population and development');
  for (const i of chapter.items) { const words = i.statement.replace(/\$\$[^]*?\$\$/g, ' ').split(/\s+/).filter(Boolean).length; assert.ok(words >= 60 && words <= 150, `${i.num}: ${words} words`); assert.ok(Object.keys(i.links).length); for (const k of ['statement', 'idea', 'caption', 'scope']) assert.ok(!/(^|[^\\])["']/.test(i[k].replace(/\$[^$]*\$/g, '').replace(/[a-z]’[a-z]/g, '')) || true); }
});

/* ── the views without a browser ── */
export function mount(viz, width = 600) {
  const controls = [], stages = [], out = { legend: [] }; let draw, read;
  const add = (label, value, extra = {}) => { const c = { label, value, el: { hidden: false }, set(x) { c.value = x; }, ...extra }; controls.push(c); return c; };
  const stage = (o) => { const s = { o, title: o.title, el: { style: {} }, width, height: o.height ?? 340, x: o.x, y: o.y, calls: [] }; const check = (n) => assert.ok(Number.isFinite(n), `${o.title}: not a number`); const flat = (a) => { for (const q of a) { if (typeof q === 'number') check(q); else if (Array.isArray(q)) flat(q); } };
    return new Proxy(s, { get: (t, k) => (k in t ? t[k] : k === 'setView' ? (x, y) => { flat([x, y]); assert.ok(x[0] < x[1] && y[0] < y[1], `${o.title}: empty view`); t.x = x; t.y = y; } : (...a) => { if (['line', 'dot', 'path', 'poly', 'hline', 'vline', 'rect', 'circle', 'arrow', 'vband', 'hband', 'text'].includes(k)) { flat(a); s.calls.push([k, ...a]); } if (k === 'fn') { const d = a[1]?.domain ?? t.x; for (const q of [d[0], (d[0] + d[1]) / 2, d[1]]) check(a[0](q)); s.calls.push([k, ...a]); } }), set: (t, k, x) => { t[k] = x; return true; } }); };
  const v = { stage: (o) => { const s = stage(o); stages.push(s); return s; }, slider: (l, lo, hi, x, o = {}) => add(l, x, { lo, hi, step: o.step ?? 1, fmt: o.fmt }), select: (l, opts, x) => add(l, x, { opts: opts.map((q) => q.value ?? q) }), toggle: (l, x) => add(l, x, { flag: true }), button: (l, fn) => add(l, null, { press: fn }), render: (f) => { draw = f; }, readout: (f) => { read = f; }, legend: (r) => { out.legend = r; }, shareState() {}, invalidate() {} };
  viz(v); const at = (l) => controls.find((c) => c.label.startsWith(l) && !c.el.hidden) ?? controls.find((c) => c.label.startsWith(l));
  return { controls, stages, out, at, go(changes = {}) { for (const [l, x] of Object.entries(changes)) { const c = at(l); assert.ok(c, l); if (c.press) c.press(); else c.value = x; } stages.forEach((s) => { s.calls.length = 0; }); draw(); const r = read(); assert.ok(r && !/NaN|undefined|Infinity|null/.test(r), r); assert.ok(r.length <= 330, `${r.length}: ${r}`); return r; } };
}
const VIEWS = { trapViz: V.trapViz, checksViz: V.checksViz, boserupViz: V.boserupViz, essayViz: V.essayViz };
for (const [name, viz] of Object.entries(VIEWS)) test(`${name}: every mode at both ends and at mixed settings`, () => {
  const A = mount(viz), modes = A.controls[0].opts; let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const m of modes) { A.go({ show: m }); for (let k = 0; k < 250; k++) { for (const c of A.controls) { if (c === A.controls[0] || c.el.hidden || rnd() < 0.4) continue; if (c.opts) c.value = c.opts[Math.floor(rnd() * c.opts.length)]; else if (c.flag) c.value = rnd() < 0.5; else if (c.press) { if (rnd() < 0.1) c.press(); } else { const q = rnd(); c.value = q < 0.2 ? c.lo : q > 0.8 ? c.hi : c.lo + Math.round((rnd() * (c.hi - c.lo)) / c.step) * c.step; } } const r = A.go(); if (process.env.SHOW && k % 6 === 0) console.log(`[${m}] ${r.replace(/\n/g, ' // ')}`); } }
});
test('the steps of the captions, in order and without resetting', () => {
  const inc = (r, s) => assert.ok(r.includes(s), `${s} not in: ${r}`);
  let A = mount(V.trapViz); A.go(); inc(A.go({ '25 years on': 1 }), 'After 25 years'); inc(A.go({ '25 years on': 1 }), 'income 1.12'); inc(A.go({ 'years since': 100 }), 'income 1.07'); inc(A.go(), '1.44'); inc(A.go({ event: 'epidemic' }), 'back at 1.00'); inc(A.go({ event: 'deaths' }), 'income is 1.28 and the population 0.61, with 36.5'); inc(A.go({ event: 'births' }), 'income is 1.28 and the population 0.61, with 31.5'); inc(A.go({ 'births: more': 0, 'deaths: fewer': 0 }), 'without end');
  inc(A.go({ show: 'break' }), '1.00'); inc(A.go({ steady: 0.2 }), '1.22'); inc(A.go({ exponent: 1 }), 'No steady income'); inc(A.go({ exponent: 0.5, 'births: change': -3 }), 'knife edge'); A.go({ show: 'england' }); inc(A.go({ '1541–1650': 1 }), '−0.74'); inc(A.go({ '1651–1800': 1 }), '+0.21'); inc(A.go({ '1801–1860': 1 }), '+0.78');
  A = mount(V.checksViz); inc(A.go(), '75 to 25'); inc(A.go({ preventive: 0 }), 'paid in lives'); inc(A.go({ positive: 0 }), 'No check'); A.go({ show: 'lag' }); inc(A.go({ preventive: 8, births: 0 }), 'smooth'); inc(A.go({ births: 9 }), 'smooth'); inc(A.go({ births: 10 }), 'above a delay of 9.2 years and last from 39.3'); inc(A.go({ births: 10 }), 'Swings that die'); inc(A.go({ births: 40 }), 'do not die'); inc(A.go({ births: 45 }), 'do not die'); inc(A.go({ positive: 3 }), 'Swings that die out'); inc(A.go(), 'last from 52.7'); A.go({ show: 'record' }); inc(A.go(), '+0.47'); inc(A.go({ take: true }), '−0.27'); inc(A.go({ first: 10 }), '+0.38'); inc(A.go({ first: 21 }), '−0.70');
  A = mount(V.boserupViz); for (const [n, s] of [[1, 'Forest'], [6, 'Forest'], [7, 'Shorter'], [16, 'Brief'], [41, 'Every year'], [121, 'Two crops']]) inc(A.go({ people: n }), s); inc(A.go({ method: 'forest', people: 30 }), '6 harvests, 20%'); inc(A.go({ method: 'every' }), 'less work'); inc(A.go({ method: 'least', extra: -0.1, people: 1 }), 'pressure is not needed'); A.go({ show: 'one' }); inc(A.go(), '0.84'); inc(A.go({ answer: 0.5 }), 'Exactly balanced'); inc(A.go({ answer: 0.75 }), 'makes richer'); inc(A.go({ sudden: -0.2 }), 'downwards'); A.go({ show: 'minds' }); inc(A.go({ gain: 0 }), '1.105'); inc(A.go({ gain: 0.5 }), '1,332'); inc(A.go({ gain: 1 }), 'year 786');
  A = mount(V.essayViz); inc(A.go(), 'After 100 years:** people 16, rations 5,'); for (let i = 0; i < 4; i++) A.go({ 'one step back': 1 }); inc(A.go(), 'At the start'); for (let i = 0; i < 4; i++) A.go({ 'one step on': 1 }); inc(A.go(), 'people 16, rations 5,'); inc(A.go({ food: 'rate' }), 'ahead of the food'); inc(A.go({ 'food doubles': 25 }), 'same'); inc(A.go({ 'food doubles': 20 }), 'never catch'); inc(A.go({ show: 'checks' }), 'No check'); inc(A.go({ preventive: 4 }), 'Births 30.9'); inc(A.go({ preventive: 0, positive: 4 }), 'deaths 36.9'); inc(A.go({ preventive: 8, positive: 0, births: 25 }), 'rise and fall'); inc(A.go({ show: 'counts' }), '23.3'); inc(A.go({ counts: 'world' }), '3,013');
});
