import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/agri/ch01b.model.shared.js';
import part from '../content/agri/ch01-b.js';
import syllabus from '../content/agri/syllabus.js';
import { rng } from '../assets/js/viz/math.js';

const near = (a, b, e = 1e-9, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} against ${b}`), pct = (x) => Math.round(100 * x);
const day = (d, m) => M.dayOf([d, m]);

test('number, kind, name and planned deps are those of the syllabus', () => {
  const plan = syllabus.chapters[0].items; for (const it of part.items) { const p = plan.find((q) => q.num === it.num); assert.equal(it.name, p.name); assert.equal(it.kind, p.kind); for (const d of p.deps) assert.ok(it.deps.includes(d)); }
});
test('1.5: shares', () => {
  for (const j of [0.5, 0]) for (const u of M.UNITS) { const a = M.RULES.map((r) => M.share(M.APART, r, u, j)); a.forEach((x) => near(x, a[0])); }
  assert.equal(pct(M.share(M.DIARY, 'hours', 'kg')), 80); assert.ok(Math.min(...M.allShares(M.DIARY, 0)) < 0.1);
  // a slow independent sum in kilograms
  const hers = M.DIARY.reduce((s, p) => s + (p.kg * p.W) / (p.W + p.M), 0) / M.DIARY.reduce((s, p) => s + p.kg, 0); near(hers, M.share(M.DIARY, 'hours', 'kg'));
  // fact file: 60 of 100 hours, the man owns and decides, 1,000 kg
  const toy = [{ kg: 1000, kcal: 100, W: 60, M: 40, holds: 'M' }]; near(M.share(toy, 'hours', 'kg'), 0.6); near(M.share(toy, 'holds', 'kg'), 0);
  const get = (id) => M.SHARES.find((r) => r.id === id); near(get('world').workers, (100 * 376.06931) / 928.72011, 0.05); near(get('uganda').workers, (100 * 7507.17) / 14366.35, 0.05); near(get('niger').workers, (100 * 4056.45) / 8405.09, 0.05); near(get('usa').holders[0], (100 * 1224726) / 3374044, 0.05);
  const h = M.SHARES.filter((r) => r.hours && r.id !== 'six').map((r) => r.hours); assert.deepEqual([h.length, Math.min(...h), Math.max(...h)], [6, 24, 56]); assert.ok(M.SHARES.every((r) => r.food === undefined));
});
test('1.6: seasons of the rule', () => {
  const S = M.STATIONS, run = (k, o) => M.runs(M.season(S[k], o)).sort((a, b) => b[1] - a[1]);
  assert.deepEqual(['kano', 'maradi', 'cusco', 'ludhiana', 'sapporo'].map((k) => Math.round(M.sum(S[k].rain))), [1149, 524, 666, 791, 1146]); assert.deepEqual(['kano', 'maradi', 'cusco'].map((k) => Math.round(M.sum(S[k].et0))), [1973, 2554, 1493]);
  assert.deepEqual(run('kano', {}), [[day(1, 6), 122]]); assert.deepEqual(run('kano', { store: 100 }), [[day(1, 6), 143]]); assert.deepEqual(run('maradi', {}), [[day(1, 7), 62]]);
  assert.deepEqual(run('cusco', { store: 100 }), [[day(1, 12), 121]]); assert.deepEqual(run('cusco', { store: 100, frac: 0.49 }), [[day(1, 11), 151]]); assert.ok(S.cusco.rain[10] < S.cusco.et0[10] / 2); near(S.cusco.et0[10] / 2, 72.05);
  assert.deepEqual(run('sapporo', { store: 100 }), [[day(1, 4), 214]]); assert.equal(run('sapporo', { store: 100, cold: 0 })[0][1], 275); const L = run('ludhiana', { store: 100, irrigation: 45 }); assert.equal(L[0][1], 304); assert.equal(L[0][0], day(1, 6));
  // more store, more water or a lower line never shortens the growing year
  for (const k of Object.keys(S)) { const n = (o) => M.season(S[k], { store: 50, frac: 0.5, irrigation: 20, ...o }).filter((x) => x === 1 || x === 2).length; assert.ok(n({ store: 150 }) >= n({}) && n({ irrigation: 60 }) >= n({}) && n({ frac: 0.4 }) >= n({}) && n({ cold: 0 }) >= n({})); }
});
test('1.6: the water budget closes, and the best dates', () => {
  for (const [k, c] of Object.entries(M.CROPS)) for (const o of [{}, { late: 30 }, { irrigation: 80 }]) for (let d = 0; d < 365; d += 23) { const w = M.water(M.STATIONS[k], c, d, c.days, o); near(w.W0 + w.came, w.used + w.lost + w.W1, 1e-7); assert.ok(w.ratio >= 0 && w.ratio <= 1 + 1e-12); }
  const best = (k, o) => M.sowing(M.STATIONS[k], M.CROPS[k], M.CROPS[k].days, o).reduce((a, b) => (b[1].ratio > a[1].ratio ? b : a)), at = (k, d, o) => M.water(M.STATIONS[k], M.CROPS[k], d, M.CROPS[k].days, o).ratio;
  assert.deepEqual(Object.values(M.CROPS).map((c) => M.wrap(M.dayOf(c.sow[1]) - M.dayOf(c.sow[0])) + 1), [60, 91, 45]);
  assert.ok(M.inWindow(best('maradi')[0], M.CROPS.maradi.sow)); assert.ok(M.inWindow(best('cusco')[0], M.CROPS.cusco.sow)); assert.ok(!M.inWindow(best('ludhiana')[0], M.CROPS.ludhiana.sow));
  near(at('ludhiana', day(1, 11), {}), 0.54, 0.01); assert.ok(at('ludhiana', day(1, 11), { irrigation: 45 }) > 0.98);
  // late rain never helps
  for (const k of Object.keys(M.CROPS)) for (let d = 0; d < 365; d += 31) assert.ok(at(k, d, { late: 30 }) <= at(k, d, {}) + 1e-12);
});
test('1.6: the larder keeps the budget M = 12 − H + L', () => {
  for (const harvest of [4, 6.5, 9, 12]) for (const early of [0, 0.3, 0.6]) for (const loss of [0, 0.5, 2, 6]) for (const f of [M.larder, M.evenLarder]) { const z = f({ harvest, early, loss }); near(z.missing, 12 - harvest + z.lost, 1e-6, JSON.stringify([harvest, early, loss, f.name])); near(z.from, z.to, 1e-6); assert.ok(z.level.every((x) => x >= -1e-9)); }
  near(M.larder({ harvest: 9 }).empty, 365 / 4, 1); near(M.larder({ harvest: 9, loss: 2 }).lost, 0.73, 0.01); near(M.evenLarder({ harvest: 9 }).ration, 0.75, 1e-9);
  // the closed form for steady losses: t = ln(1 + H λ) / λ months
  const l = -Math.log(0.98); near(M.larder({ harvest: 9, loss: 2 }).eaten, Math.log(1 + 9 * l) / l, 0.02);
});
test('1.7: laws of the measured slope', () => {
  const d = M.draws(rng(1911), 1000), mean = (o) => { const s = M.slopes(d, o); return M.sum([...s]) / s.length; };
  near(mean({ how: 'scale' }), 0, 0.01); near(mean({ how: 'near', sack: 50 }), 0, 0.015); near(mean({ how: 'up', sack: 50 }), -0.09, 0.015); near(mean({ how: 'up', sack: 100 }), -0.15, 0.015);
  for (const b of [-0.2, 0, 0.3]) for (const pull of [0.3, 0.7]) near(mean({ how: 'pull', pull, b }), (1 + b) * (1 - pull) - 1, 0.01);
  const V = Math.log(40) ** 2 / 12; for (const b of [-0.3, 0, 0.2]) near(mean({ how: 'scale', guess: 0.5, b }), ((1 + b) * V) / (V + 0.25) - 1, 0.015);
  near(M.nearest(75, 50) + M.upward(76, 50) + M.upward(100, 50), 100 + 100 + 100); near(100 * (2 / 1.5 - 1), 33.3, 0.05); near(100 * (12 / 11.5 - 1), 4.3, 0.05);
  near(M.meanSlope((A) => M.rimFactor(A, 2, 1.5)), -0.033, 0.002); near(M.meanSlope((A) => M.rimFactor(A, 2, 2)), -0.06, 0.002); near(M.rimFactor(0.04, 100, 2), 2);
  const o = { w: 0, k: 1, a: 0.5, g: 0.4 }; near(M.meanSlope((A) => M.real(A, o).land), -0.2); near(M.meanSlope((A) => M.real(A, o).day), 0.3);
  const gap = (o) => M.sum(M.gaps(o)) / 6; assert.ok(gap({ b: 0, pull: 0.72 }) < 0.11 && gap({ b: -0.7, pull: 0 }) > 0.5 && gap({ b: 0.1, pull: 0.74 }) < gap({ b: 0, pull: 0.72 }));
  near(2634 / 1064, 2.5, 0.05); near(1838 / 731, 2.5, 0.05);
});

/** A page without a browser: checks every number drawn and lets the test read the text. */
function page(viz) {
  const ctl = {}, shared = {}; let draw, read, legend; const put = (label, c) => { let k = label; while (ctl[k]) k += "'"; return (ctl[k] = c); }, c = (label, value, o = {}) => put(label, { value, el: {}, ...o, set(x) { this.value = x; } });
  const stage = (o) => { const s = { o, width: 300, el: { style: {} }, handles: [], canvas: { style: {}, addEventListener() {} }, bounds: { x: o.x, y: o.y }, X: (x) => 300 * x, Y: (y) => -100 * y, setView(x, y) { assert.ok(x[1] > x[0] && y[1] > y[0], o.title); s.bounds = { x, y }; }, handle: (x, y) => { const h = { x, y, set(a, b) { h.x = a; h.y = b; } }; s.handles.push(h); return h; }, fn(f, q = {}) { const [a, b] = q.domain ?? s.bounds.x; for (let i = 0; i <= 20; i++) { const y = f(a * (b / a) ** (i / 20)); assert.ok(y >= s.bounds.y[0] && y <= s.bounds.y[1], `${o.title}: curve at ${y}`); } }, dot(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y), o.title); if (s.el.style.display !== 'none') assert.ok(x >= s.bounds.x[0] - 1e-9 && x <= s.bounds.x[1] + 1e-9 && y >= s.bounds.y[0] - 1e-9 && y <= s.bounds.y[1] + 1e-9, `${o.title}: point ${x}, ${y} outside ${JSON.stringify(s.bounds)}`); } }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const z of a.flat(3)) if (typeof z === 'number') assert.ok(Number.isFinite(z), `${String(k)} in ${o.title}`); else if (typeof z === 'string') assert.ok(!/NaN|undefined|Infinity/.test(z), z); }) }); };
  viz({ stage, rng, select: (l, opts, x, o = {}) => { const z = c(l, x, o); z.opts = opts.map((q) => q.value ?? q); return z; }, slider: (l, a, b, x, o = {}) => c(l, x, { a, b, ...o }), toggle: (l, x) => c(l, x), button: (l, f) => put(l, { press: f, el: {} }), shareState(k, a) { shared[k] = a; }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {} });
  const out = () => { draw(); const s = read(); assert.ok(s && !/NaN|undefined|Infinity|null/.test(s), s); const plain = s.replace(/\*\*/g, ''); assert.ok(plain.length <= 270 && s.split('\n').length <= 3, `${plain.length}: ${s}`); for (const [, l] of legend) assert.ok(l && !/undefined/.test(l)); return plain; };
  return { ctl, shared, out, legend: () => legend, press: (l) => { ctl[l].press(); return out(); }, set: (o) => { for (const [k, x] of Object.entries(o)) { ctl[k].value = x; ctl[k].onChange?.(x); } return out(); } };
}
const [women, calendar, size] = part.items.map((i) => i.viz);
test('1.5 page', () => {
  const p = page(women); assert.match(p.out(), /By holder of the plot, counted in kilograms, the woman grew 15% of this invented harvest/); assert.match(p.set({ 'a crop belongs to': 'hours' }), /By days worked, counted in kilograms, the woman grew 80%/);
  for (const w of p.ctl['the household'].opts) for (const j of p.ctl['a plot run by both'].opts) for (const r of M.RULES) for (const u of M.UNITS) { const t = p.set({ 'the household': w, 'a plot run by both': j, 'a crop belongs to': r, 'count it in': u }); assert.equal(/All four rules agree/.test(t), w === 'apart'); }
  p.set({ show: 'claim' }); assert.match(p.out(), /women give 60–80% of the hours of crop work in Africa\.\nNo figure for this place/); assert.match(p.set({ in: 'uganda' }), /Too high: the source gives 56%/);
  for (const c of p.ctl['women’s share of'].opts) for (const r of p.ctl.in.opts) for (const [a, b] of [[0, 0], [0, 100], [100, 0], [40, 40], [100, 100]]) { const t = p.set({ 'women’s share of': c, in: r, 'from (%)': a, 'to (%)': b }); if (c === 'food') assert.match(t, /No source used here/); }
  assert.match(p.press('a second claim of 1991'), /grow 50% of the food in the world/);
  p.set({ show: 'trail' }); assert.match(p.out(), /Mark what changed/); assert.match(p.press('check against the texts'), /in 0 of 3 rows.*all three rows differ/s);
  const saved = p.shared['marks checked'].get(), q = page(women); q.set({ show: 'trail' }); q.shared['marks checked'].set(saved); assert.equal(q.out(), p.out());
  assert.match(p.set({ with: '2' }), /Mark what changed/); assert.match(p.press('check against the texts'), /two of the three rows differ.*The number stayed/s); p.set({ with: '4' }); assert.match(p.press('check against the texts'), /in 2 of 3 rows.*one of the three rows differs/s); p.set({ with: '0' }); assert.match(p.press('check against the texts'), /in 3 of 3.*with itself/s);
});
test('1.6 page', () => {
  const p = page(calendar), N = { frac: 'rain needed, part of $ET_0$', store: 'water kept in the soil (mm)', cold: 'coldest useful mean (°C)', irr: 'irrigation (mm a month)', need: 'days the crop needs', irr2: "irrigation (mm a month)'" };
  assert.match(p.out(), /Kano: longest season 122 days, 1 Jun to 30 Sep\.\nA crop of 120 days fits/); assert.match(p.set({ [N.store]: 100 }), /143 days, 1 Jun to 21 Oct/); assert.match(p.set({ 'climate of': 'cusco' }), /121 days, 1 Dec to 31 Mar/); assert.match(p.set({ [N.frac]: 0.49 }), /151 days, 1 Nov/); assert.match(p.set({ [N.frac]: 0.5, 'climate of': 'ludhiana', [N.irr]: 45 }), /304 days, 1 Jun to 31 Mar/); assert.match(p.set({ 'climate of': 'sapporo', [N.irr]: 0 }), /214 days, 1 Apr to 31 Oct/);
  for (const k of p.ctl['climate of'].opts) for (const f of [0.2, 0.5, 1]) for (const s of [0, 200]) for (const c of [0, 15]) for (const i of [0, 150]) for (const n of [60, 210]) p.set({ 'climate of': k, [N.frac]: f, [N.store]: s, [N.cold]: c, [N.irr]: i, [N.need]: n });
  p.set({ show: 'sow' }); assert.match(p.press('sow on the best date'), /Sown 3 June.*sorghum gets 78%.*Best: 3 June, 78%\.\nSown inside FAO’s window, ripe 29 days before its harvest window \(30 Oct to 30 Nov\)/s); assert.match(p.set({ 'rains start later by (days)': 30 }), /gets 52%/); p.set({ 'rains start later by (days)': 0, 'climate and crop': 'cusco' }); assert.match(p.press('sow on the best date'), /Sown 2 November.*90%.*Sown inside FAO’s window, ripe inside its harvest window/s);
  p.set({ 'climate and crop': 'ludhiana', 'sowing date': day(1, 11) }); assert.match(p.out(), /1 November.*wheat gets 53%.*Most: 100%, on 9 dates \(longest run from 1 June\).*Sown inside FAO’s window, ripe inside/s); assert.match(p.set({ [N.irr2]: 45 }), /gets (99|100)%/);
  for (const k of p.ctl['climate and crop'].opts) for (const L of [80, 200]) for (const l of [0, 45]) for (const i of [0, 150]) { p.set({ 'climate and crop': k, 'days in the field': L, 'rains start later by (days)': l, [N.irr2]: i }); for (const d of [0, 181, 364]) p.set({ 'sowing date': d }); }
  p.set({ show: 'hunger' }); assert.match(p.out(), /3\.0 hungry months\.\nFood missing over the year: 12 − 9\.0 \+ 0\.00 lost = 3\.00/);
  for (const h of [4, 9, 12]) for (const e of [0, 30, 60]) for (const l of [0, 0.5, 6]) for (const u of [false, true]) { const t = p.set({ 'harvest (months of food)': h, 'part from an early crop, 1 August (%)': e, 'lost in store (% a month)': l, 'small meals that last all year': u }); if (h === 12 && l === 0) assert.match(t, /no hungry month|Full meals last/); const [, H, L, X] = t.match(/12 − ([\d.]+) \+ ([\d.]+) lost = ([\d.]+)/).map(Number); near(12 - H + L, X, 0.0101); }
});
test('1.7 page', () => {
  const p = page(size); assert.match(p.out(), /^True slope 0\.00.*is inside/s); assert.match(p.set({ 'the harvest': 'pull' }), /show −0\.7\d.*is outside/s); assert.match(p.set({ 'the harvest': 'up' }), /to 0\.00\. The true slope is at the edge/s);
  for (const h of p.ctl['the harvest'].opts) for (const a of ['gps', 'eye']) for (const b of [-0.6, 0, 0.4]) for (const s of [10, 100]) for (const q of [0, 100]) p.set({ 'the harvest': h, 'the area': a, 'true slope $b$': b, 'sack (kg)': s, 'memory pulled to 300 kg (%)': q, 'error of the eye (log scale)': 0.6 });
  for (let i = 0; i < 100; i++) p.ctl['forty other farms'].press(); p.out(); const s = p.shared.farms.get(); assert.ok(p.shared.farms.validate(s));
  p.set({ show: 'real' }); assert.match(p.out(), /−0\.03/); assert.match(p.set({ 'extra work on small plots $a$': 0.5 }), /the large plot wins/); for (const w of [0, 5]) for (const k of [0.5, 1, 3]) for (const a of [0, 0.9]) for (const g of [0, 0.9]) p.set({ 'width of the rim (m)': w, 'yield of the rim, times the inside': k, 'extra work on small plots $a$': a, 'what extra work adds $g$': g });
  p.set({ show: 'uganda' }); assert.deepEqual(M.UGANDA.map((r) => r.how === 'report'), [true, true, false, false, false, false]); assert.match(p.press('all of it real'), /four blue rows 0\.80, in all six 0\.54/); assert.match(p.press('all of it memory'), /four blue rows 0\.14, in all six 0\.10; the largest, 0\.27, at “satellite, 2015”/); for (const b of [-0.8, 0.4]) for (const q of [0, 100]) p.set({ "true slope $b$'": b, 'memory pulled to the usual (%)': q });
});
