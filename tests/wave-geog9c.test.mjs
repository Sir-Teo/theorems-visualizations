import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/geog/ch09c.model.shared.js'; import * as V from '../content/geog/ch09c.viz.js'; import * as D from '../content/geog/ch09c.data.shared.js';
import chapter from '../content/geog/ch09-c.js'; import syllabus from '../content/geog/syllabus.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), sum = (a) => a.reduce((x, y) => x + y, 0), count = (x) => M.MOVES.filter((y) => y === x).length, ix = (c) => D.STATES.findIndex((s) => s[0] === c);
test('frozen fields follow the syllabus', () => { const plan = syllabus.chapters.find((c) => (c.n ?? c.num ?? c.chapter) === 9).items; for (const it of chapter.items) { const p = plan.find((q) => q.num === it.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); p.deps.forEach((d) => assert.ok(it.deps.includes(d))); } });
test('US matrix: counts, totals, single published cells', () => {
  assert.equal(M.N, 48); assert.equal(M.MOVES.length, 2304); assert.equal(count(-1), 213); assert.equal(count(0), 197); assert.equal(sum([...M.SHOWN]), 2043); assert.equal(M.TOTAL, 6850308);
  assert.equal(M.MOVES[ix('CA') * 48 + ix('TX')], 77161); assert.equal(M.ERROR[ix('AZ') * 48 + ix('AL')], 1402); assert.equal(M.MOVES[ix('CT') * 48 + ix('AL')], -1);
  assert.equal(M.MOVES.filter((x, k) => x >= 0 && M.ERROR[k] >= x).length, 507); assert.equal(sum(D.STATES.map((s) => s[7])), 25148); near(25148 / sum(D.STATES.map((s) => s[5])), 0.004, 5e-4); near(M.km([0, 0], [0, 90]), 10007.6, 0.1);
});
test('fits agree with the fact checker’s independent program', () => {
  for (const [l, t, b, c] of [['power', 'none', 0.713, 0.723], ['power', 'out', 0.902, 0.76], ['power', 'both', 0.997, 0.814], ['exp', 'both', 0.675, 0.77]]) { const x = M.bestBeta(l, t); near(x, b, 0.002); near(M.overlap(M.predict(l, x, t).M), c, 6e-4); }
  near(M.overlap(M.predict('radiation', 0, 'out').M), 0.506, 6e-4); near(M.overlap(M.predict('radiation', 0, 'both').M), 0.574, 6e-4); near(M.meanKm(M.MOVES), 1319.1, 0.1);
  for (const [l, b] of [['power', 3], ['power', 0], ['exp', 2], ['radiation', 0]]) { const { M: F, rounds } = M.predict(l, b, 'both'); assert.ok(rounds < 400); for (let i = 0; i < 48; i++) { let r = 0, c = 0; for (let j = 0; j < 48; j++) { if (M.SHOWN[i * 48 + j]) r += F[i * 48 + j]; if (M.SHOWN[j * 48 + i]) c += F[j * 48 + i]; } near(r / M.OUT[i], 1, 1e-6); near(c / M.IN[i], 1, 1e-6); } }
  const G = M.predict('power', M.bestBeta('power', 'both'), 'both').M; let held = 0; G.forEach((x, k) => { if (M.MOVES[k] === -1) held += x; }); assert.ok(held > 80000 && held < 90000);
  near(M.logBeta('drop'), 1.07, 0.005); near(M.logBeta(1), 1.65, 0.005); near(M.logBeta(0.01), 2.19, 0.005); near(M.logBeta(100), M.logBeta(1) + 2 * (M.logBeta(10) - M.logBeta(1)), 1e-6);
});
test('four towns: pair rule, fixed leavers, radiation and its fourth power', () => {
  const T = [{ x: 0, y: 0, p: 100 }, { x: 50, y: 0, p: 100 }, { x: 30, y: 5, p: 300 }]; for (const b of [0, 2, 4]) near(M.townFlows('pair', T, b)[0][1], 1000, 1e-6);
  for (const r of ['leavers', 'radiation']) { const F = M.townFlows(r, T, 2); F.forEach((q, i) => near(sum([...q]), 20 * T[i].p, 1e-6)); assert.ok(F[0][1] < M.townFlows(r, T.slice(0, 2), 2)[0][1]); }
  const f = (r) => { const s = Math.PI * r * r; return 1 / ((1 + s) * (2 + s)); }; near(f(20) / f(40), 16, 0.1);
});
test('breaking point, circle and Huff shares', () => {
  for (const [a, b, d, e, x] of [[21345, 10525, 26, 2, 15.27], [432927, 21345, 38, 2, 31.10], [400000, 200000, 80, 2, 46.86]]) { const q = d - M.breakFromB(a, b, d, e); near(q, x, 0.01); near(M.shareA(a, b, q, d - q, e), 0.5, 1e-12); } near(M.breakFromB(432927, 21345, 38, 3), 10.2, 0.01);
  const c = M.apollonius(2, 10); for (let t = 0; t < 6; t++) { const x = c.x + c.r * Math.cos(t), y = c.r * Math.sin(t); near(Math.hypot(x, y) / Math.hypot(x - 10, y), 2, 1e-12); near(M.huff([4, 1], [Math.hypot(x, y), Math.hypot(x - 10, y)], 1, 2)[0], 0.5, 1e-12); } assert.ok(c.x > 10);
  for (const [l, w] of [[1, [0.3846, 0.3077, 0.3077]], [2, [0.3333, 0.5333, 0.1333]], [3, [0.2273, 0.7273, 0.0455]]]) M.huff([50, 20, 80], [10, 5, 20], 1, l).forEach((p, i) => near(p, w[i], 1e-4));
});
test('migration: numbers quoted in the text', () => {
  const r = D.STATES.map((_, j) => { const q = M.recruits(j); return M.rankCorrelation(q.open.map((o) => o.km), q.open.map((o) => o.rate)); }); assert.ok(r.every((x) => x < 0)); near(M.median(r), -0.51, 0.005); near(M.rankCorrelation([1, 2, 3, 4], [9, 7, 7, 1]), -0.9487, 1e-4);
  for (let j = 0; j < 48; j++) { const q = M.recruits(j).open, part = (f) => sum(q.filter((o) => o.km <= 800).map(f)) / sum(q.map(f)); assert.ok(part((o) => o.movers) > part((o) => M.PEOPLE[o.i]), D.STATES[j][0]); }
  const uk = M.streams(12, (i, j) => D.UK_FLOW[i][j]); assert.equal(uk.length, 66); near(M.median(uk.map((s) => s.back / s.main)), 0.85, 0.005); assert.equal(sum(D.UK_FLOW.flat()), 1645925); near(M.median(uk.map((s) => (s.main - s.back) / (s.main + s.back))), 0.083, 5e-4);
  const men = sum(D.MOVES_BY_AGE.map((a) => a[1])), women = sum(D.MOVES_BY_AGE.map((a) => a[2])); assert.deepEqual([men, women], [1639406, 1792664]); const e = D.NATIVES[0]; assert.equal(e[1] + e[2] + e[3] + e[4], 25017027); near(e[1] / 25017027, 0.75, 0.005); near(e[2] / (e[2] + e[3] + e[4]), 0.52, 0.005);
  const u = D.US_MOVERS; near(D.STAYED[0][2], (100 * e[1]) / 25017027, 0.005); assert.deepEqual(D.SEX_1881[0], ['England and Wales', 104, 112, 81]); near(u.all.within / 24330, 0.569, 5e-4); near(u.all.state / 24330, 0.185, 5e-4); for (const k of ['people', 'movers', 'within', 'county', 'abroad']) near(u.men[k] + u.women[k], u.all[k], 2);
});
/** Run a view without a browser: controls by the start of their label. Records dots and checks that every number is finite. */
function run(view, W = 285, H = 310) {
  const ctl = {}, handles = []; let draw, read, legend, dots, words; const add = (l, x) => (ctl[l] = { value: x, el: {}, set(y) { this.value = y; } });
  view({ select: (l, _, x) => add(l, x), toggle: (l, x) => add(l, x), slider: (l, a, b, x, o) => Object.assign(add(l, x), { a, b, o }), geo: () => [], rgb: () => [0, 0, 0, 1], ramp: () => [0, 0, 0], diverge: () => [0, 0, 0], legend: (x) => { legend = x; }, render: (f) => { draw = f; }, readout: (f) => { read = f; },
    stage: (o) => { const s = { el: { style: {} }, w: [o.x, o.y], title: o.title, width: W, height: H, setTitle(x) { s.title = x; } }; return new Proxy(s, { get: (t, k, me) => (k in t ? t[k] : k === 'X' || k === 'Y' ? (x) => { const [a, b] = t.w[k === 'X' ? 0 : 1], c = Math.min(W / Math.abs(t.w[0][1] - t.w[0][0]), H / Math.abs(t.w[1][1] - t.w[1][0])), z = o.equal ? c * Math.sign(b - a) : (k === 'X' ? W : H) / (b - a); return k === 'X' ? W / 2 + z * (x - (a + b) / 2) : H / 2 - z * (x - (a + b) / 2); } : k === 'clip' ? (f) => f() : k === 'handle' ? (x, y) => { const h = { x, y }; handles.push(h); return h; } : (...a) => { if (k === 'setView') { assert.ok(a.flat().every(Number.isFinite) && a[0][0] < a[0][1], 'window'); t.w = a; } if (k === 'dot') { assert.ok(Number.isFinite(a[0]) && Number.isFinite(a[1]), `${t.title} dot`); dots.push([t.title, t.w, a]); } if (k === 'text') words.push([me, a]); if (k === 'path' || k === 'poly') a[0].forEach((p) => p && assert.ok(p.every(Number.isFinite), `${t.title} path`)); }) }); } });
  const key = (n) => Object.keys(ctl).find((k) => k.startsWith(n)); return { handles, ctl, go(set) { for (const [k, x] of Object.entries(set)) ctl[key(k)].value = x; dots = []; words = []; draw(); const t = read(); assert.ok(!/NaN|undefined|Infinity|null|−0(?![.\d])/.test(t), t); for (const [n, w, [x, y]] of dots) { const lo = Math.min(...w[1]), hi = Math.max(...w[1]); assert.ok(x >= w[0][0] && x <= w[0][1] && y >= lo && y <= hi, `${n}: dot off the chart ${x},${y} in ${JSON.stringify(w)}`); } return { text: t, legend: legend.map((q) => q[1]), dots, words }; } };
}
test('9.6: no expected number is moved from the right edge', () => {
  const R = run(V.gravityViz), nj = V.ORDER.indexOf(ix('NJ')); const at = (b) => R.go({ show: 'moves', law: 'power', 'totals made': 'none', 'exponent β': b, follow: nj }).dots.filter((d) => d[0] === 'Leavers of New Jersey');
  for (const b of [0, 1.2, 2, 3]) { const F = M.predict('power', b, 'none').M, want = D.STATES.map((_, j) => ix('NJ') * 48 + j).filter((k) => M.SHOWN[k]).map((k) => Math.max(12, F[k])); assert.deepEqual(at(b).map((d) => d[2][0]), want); } near(Math.max(...at(2).map((d) => d[2][0])), 489254, 1);
  let top = 0; for (const [l, bs] of [['power', [0, 1, 2, 3]], ['exp', [0, 1, 2]], ['radiation', [0]]]) for (const t of ['none', 'out', 'both']) for (const b of bs) M.predict(l, b, t).M.forEach((x, k) => { if (M.SHOWN[k]) top = Math.max(top, x); }); assert.ok(top < 1.1e6);
  near(M.logBeta(0.01), 2.2, 0.05); near(M.logBeta(100), 1.1, 0.05);
});
test('9.6 readouts at the ends', () => {
  const R = run(V.gravityViz); for (const rule of ['pair', 'leavers', 'radiation']) for (const b of [0, 2, 4]) for (const [p, c] of [[10, 1000], [1000, 10], [1000, 1000]]) R.go({ rule, 'distance exponent': b, 'people in B': p, 'people in C': c });
  assert.match(R.go({ rule: 'pair' }).text, /C makes no difference/); assert.match(R.go({ rule: 'leavers', 'distance exponent': 2 }).text, /takes away/); R.handles[1].x = R.handles[0].x; R.handles[1].y = R.handles[0].y; assert.match(R.go({ rule: 'pair', 'distance exponent': 4 }).text, /more people than live there/); R.go({ rule: 'radiation' });
  for (const law of ['power', 'exp', 'radiation']) for (const t of ['none', 'out', 'both']) for (const e of [0, 2]) for (const who of [0, 20, 47]) R.go({ show: 'moves', law, 'totals made': t, 'exponent β': e, 'decay β': e, follow: who });
  assert.match(R.go({ law: 'power', 'totals made': 'both', 'exponent β': 1 }).text, /81%.*No other β fits better/); for (let i = 0; i < 11; i++) for (const x of [1, 10]) for (const z of [0.01, 100]) R.go({ show: 'which', flow: i, 'times farther': x, 'number written': z });
  assert.ok(V.ORDER.every((i) => i >= 0) && new Set(V.ORDER).size === 48);
});
test('9.7 readouts at the ends', () => {
  const R = run(V.retailViz); for (const towns of ['mckinney', 'dallas', 'book']) for (const b of [1, 4]) for (const s of [0, 50, 100]) for (const w of [false, true]) R.go({ towns, 'distance exponent': b, 'a village': s, 'turn the': w }); for (const [a, b] of [[1000, 1e6], [1e6, 1000], [5000, 5000]]) for (const L of [5, 200]) R.go({ towns: 'own', 'people in A': a, 'people in B': b, miles: L });
  assert.match(R.go({ 'people in A': 5000, 'people in B': 5000 }).text, /half-way.*no harm/s);
  assert.match(R.go({ show: 'plane' }).text, /Both borders coincide/); assert.match(R.go({ size: 200, 'distance exponent λ': 3 }).text, /part/); for (const a of [10, 1000]) for (const b of [10, 1000]) for (const g of [0.5, 1.5]) for (const l of [0.5, 4]) for (const c of [false, true]) R.go({ 'size of A': a, 'size of B': b, 'size exponent': g, 'distance exponent λ': l, 'a third': c });
  const T = R.go({ 'size of A': 10, 'size of B': 1000, 'size exponent': 1.5, 'distance exponent λ': 0.5 }); assert.match(T.text, /too small to draw/); assert.ok(!T.legend.some((x) => x.startsWith('Huff'))); R.handles[1].x = R.handles[0].x; R.handles[1].y = R.handles[0].y; R.handles[3].x = R.handles[0].x; R.handles[3].y = R.handles[0].y; R.go({});
  for (const l of [0, 4]) for (const w of [0, 1, 2]) for (const t of [2, 30]) { const x = R.go({ show: 'twin', 'time exponent': l, 'twin of': w, minutes: t }).text; assert.match(x, /Shop \d stays [\d.,]+ times as likely as shop \d|equally likely/); assert.ok(!/ 0\.\d* times|to 1\./.test(x), x); }
  assert.match(R.go({ 'time exponent': 4, 'twin of': 2, minutes: 2 }).text, /Shop 2 stays 250 times as likely as shop 1/); assert.match(R.go({ 'time exponent': 2, 'twin of': 1, minutes: 5 }).text, /Shop 1 stays 2\.5 times as likely as shop 3/);
});
test('9.8: net gain or loss of a state follows the published totals', () => {
  const R = run(V.migrationViz); let turned = 0; for (let i = 0; i < 48; i++) { const s = D.STATES[V.ORDER[i]], x = R.go({ show: 'back', moves: 'us', 'follow the state': i }).text, net = s[6] - s[5], q = V.ORDER[i]; assert.ok(x.includes(`net ${net > 0 ? 'gain' : 'loss'} ${String(Math.abs(net)).replace(/\B(?=(\d{3})+$)/g, ',')} ±`), x); assert.equal(/which may be chance/.test(x), Math.abs(net) <= Math.hypot(s[9], s[10]), s[1]); if (Math.sign(net) !== Math.sign(M.IN[q] - M.OUT[q])) turned++; } assert.equal(turned, 4);
  assert.deepEqual(D.STATES[ix('MD')].slice(5, 7), [159125, 164424]);
});
test('9.8: which US pairs can be compared, and what sampling error alone would do', () => {
  let held = 0, none = 0, all = 0; for (let i = 0; i < 48; i++) for (let j = 0; j < i; j++) { const a = M.MOVES[i * 48 + j], b = M.MOVES[j * 48 + i]; all++; if (a < 0 || b < 0) held++; else if (!(a + b)) none++; } assert.deepEqual([all, held, none], [1128, 189, 39]);
  const us = M.streams(48, (i, j) => M.MOVES[i * 48 + j], (i, j) => M.ERROR[i * 48 + j]), mid = (q) => M.median(q.map((s) => s.back / s.main)), big = us.filter((s) => s.main + s.back > 1e4); assert.equal(us.length, 900); near(mid(us), 0.61, 0.005); assert.equal(big.length, 181); near(mid(big), 0.75, 0.005);
  let seed = 1; const u = () => (seed = (seed * 48271) % 2147483647) / 2147483647, bell = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()), runs = [];
  for (let r = 0; r < 200; r++) runs.push(M.median(us.flatMap((s) => { const m = (s.main + s.back) / 2, [a, b] = [[s.i, s.j], [s.j, s.i]].map(([i, j]) => Math.max(0, m + (bell() * M.ERROR[i * 48 + j]) / 1.645)); return a + b ? [Math.min(a, b) / Math.max(a, b)] : []; }))); near(M.median(runs), V.NOISE / 100, 0.01);
});
test('9.8: state codes on the stream map hit no other code, dot or list', () => {
  for (const [w, h] of [[285, 310], [630, 430]]) { const R = run(V.migrationViz, w, h); for (let i = 0; i < 48; i++) { const { words, dots } = R.go({ show: 'back', moves: 'us', 'follow the state': i }), here = words.filter(([s]) => s.title.startsWith('Streams of')), px = ([s, [t, x, y, st]]) => ({ t, x: s.X(x) + (st.dx ?? 0), y: s.Y(y) + (st.dy ?? 0), st });
    const all = here.map(px), codes = all.filter((q) => q.st.plate), list = all.filter((q) => !q.st.plate); assert.ok(codes.length >= 2, `${i} ${codes.length}`); all.forEach((q) => assert.ok(q.x > 0 && q.x < w && q.y > 5 && q.y < h - 5, `${i} ${q.t}`)); codes.forEach((a, k) => codes.slice(0, k).forEach((b) => assert.ok(Math.abs(a.x - b.x) >= 33.9 || Math.abs(a.y - b.y) >= 21.9, `${w} ${i}: ${a.t} on ${b.t}`))); if (list.length) { const top = Math.min(...list.map((q) => q.y)) - 11, right = Math.max(...list.map((q) => q.x)); codes.forEach((a) => assert.ok(a.y + 11 <= top + 0.1 || a.x - 17 >= right, `${w} ${i}: ${a.t} on the list`)); }
    const s = here[0][0]; dots.filter((d) => d[0] === s.title).forEach(([, , [x, y]]) => { if (list.length) { const top = Math.min(...list.map((q) => q.y)) - 11, right = Math.max(...list.map((q) => q.x)); assert.ok(s.Y(y) + 3 <= top || s.X(x) - 3 >= right, `${w} ${i}: dot under the list`); } codes.forEach((a) => assert.ok(Math.abs(a.x - s.X(x)) >= 17 || Math.abs(a.y - s.Y(y)) >= 11, `${w} ${i}: ${a.t} on a dot`)); }); } }
});
test('9.8: the three codes on the map of origins stand apart', () => {
  for (const [w, h] of [[285, 280], [630, 390]]) { const R = run(V.migrationViz, w, h); for (let i = 0; i < 48; i++) for (const draw of ['rate', 'count']) { const c = R.go({ show: 'far', 'movers into': i, draw }).words.filter(([s]) => s.title === 'Where they came from').map(([s, [t, x, y, st]]) => [s.X(x) + st.dx, s.Y(y) + st.dy, t]); assert.equal(c.length, 3, `${w} ${i} ${draw}`); c.forEach((a, k) => c.slice(0, k).forEach((b) => assert.ok(Math.abs(a[0] - b[0]) >= 33.9 || Math.abs(a[1] - b[1]) >= 21.9, `${w} ${i}`))); } }
});
test('9.8 readouts at the ends', () => {
  const R = run(V.migrationViz); for (let i = 0; i < 48; i++) for (const d of [100, 4000]) for (const draw of ['rate', 'count']) R.go({ show: 'far', 'movers into': i, 'call it': d, draw });
  assert.match(R.go({ show: 'far', 'movers into': V.ORDER.indexOf(ix('WA')), draw: 'rate' }).text, /exception: .* per 10,000, above/); for (let i = 0; i < 48; i++) assert.ok(!/per 10,000/.test(R.go({ 'movers into': i, draw: 'count' }).text));
  for (const s of ['uk', 'us']) for (const b of [10, 100]) for (let i = 0; i < 48; i++) R.go({ show: 'back', moves: s, follow: Math.min(i, 11), 'follow the state': i, 'counter-stream': b }); assert.match(R.go({}).text, /195 of 900/); assert.match(R.go({ moves: 'uk', follow: 6 }).text, /349,297 left, 255,303 came, net loss 93,994/);
  for (const a of [0, 7, 18]) for (const b of [0, 13, 18]) for (const h of [false, true]) R.go({ show: 'sex', youngest: a, oldest: b, 'US: allow': h }); assert.match(R.go({ youngest: 7, oldest: 13 }).text, /35 to 69.*fewer women/s); assert.match(R.go({ youngest: 18, oldest: 18 }).text, /ages 90 and over/);
});
