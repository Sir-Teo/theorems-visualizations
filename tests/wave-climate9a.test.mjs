import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/climate/ch09a.model.shared.js'; import { GRID } from '../content/climate/ch09a.grid.shared.js';
import { YEARLY, SEA, PAIRS, ERRORS, PUBLISHED, CMIP, FACTORS, CONTROL, FORCING } from '../content/climate/ch09.data.shared.js'; import * as V from '../content/climate/ch09.viz.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), S = (a) => Float64Array.from(a, (x) => x / 1000), late = (a) => M.mean(a.slice(160)), F = M.unpack(GRID);
const half = (R, i) => 1.645 * Math.sqrt(R.V[i][i]), span = (y, a, b) => y.slice(a - 1850, b - 1849), rise = (y, a, b) => M.mean(span(y, a, b)) - M.mean(span(y, 1850, 1900));
test('grid: cells, spreads and trend quoted in the text; zero mean over the base period', () => {
  assert.equal(F.cells.length, 2219); const sd = (f) => { const m = F.cells.reduce((s, _, k) => s + F.w[k] * f(k), 0); return Math.sqrt(F.cells.reduce((s, _, k) => s + F.w[k] * (f(k) - m) ** 2, 0)); };
  near(sd((k) => F.clim[k]), 14.5, 0.05); near(sd((k) => F.A[k * 65 + 63]), 0.72, 0.005); near(10 * M.slope(F.full), 0.203, 0.001); near(M.mean(F.full.slice(0, 30)), 0, 0.01);
});
test('networks: the error table is reproduced and falls as 1/√n; a fixed network gets the same change from readings as from anomalies', () => {
  for (const [n, a, b, c, d] of ERRORS.filter((e) => [10, 40, 160].includes(e[0]))) { const e = [0, 0, 0, 0]; for (let s = 1000; s < 1100; s++) { const o = M.drawOrder(F, s).slice(0, n); [1, 0.8].forEach((q, i) => { const R = M.network(F, o, q, s); e[2 * i] += M.rms(R.anomaly.map((x, t) => x - F.full[t])) ** 2 / 100; e[2 * i + 1] += M.rms(R.absolute.map((x, t) => x - F.full[t] - F.level)) ** 2 / 100; }); } [a, b, c, d].forEach((x, i) => near(Math.sqrt(e[i]) / x, 1, 0.16, `n=${n} ${i}`)); near((b * Math.sqrt(n)) / 14.5, 1, 0.1); }
  const R = M.network(F, M.drawOrder(F, 5).slice(0, 50)); near(M.trend(R.anomaly), M.trend(R.absolute), 1e-9); near(M.trend([0, NaN, 2, 3]), 1, 1e-12);
});
test('distance, ring and correlation map', () => {
  near(M.distance(0, 0, 0, 90), 10007.5, 1); for (const p of M.ring(50, 170, 1200)) if (p) near(M.distance(50, 170, p[1], p[0]), 1200, 1e-6);
  for (const d of [true, false]) { const Z = M.standard(F, d), k = F.at(12, 52), r = M.correlationMap(F, Z, k); near(r[k], 1, 1e-5); const y = (j) => { const q = Array.from({ length: 65 }, (_, t) => F.A[j * 65 + t]), s = d ? M.slope(q) : 0; return q.map((v, t) => v - s * t); }; near(r[700], M.correlation(y(k), y(700)), 1e-4); }
  const r12 = (z) => (PAIRS[z][4][1] + PAIRS[z][5][1]) / 2; near(r12('44.4,64.2'), 0.5, 0.07); near(r12('0,23.6'), 0.33, 0.08); near(PAIRS['0,23.6'][0][1], 0.7, 0.03);
});
test('records: sea corrections and values quoted in the text', () => {
  const raw = S(SEA.raw), ok = S(SEA.corrected); near(ok[81] - raw[81], 0.37, 0.005); near(raw[91] - ok[91], 0.13, 0.005); assert.ok(rise(raw, 2016, 2025) > rise(ok, 2016, 2025)); assert.ok(M.slope(span(raw, 1997, 2015)) < M.slope(span(ok, 1997, 2015)));
  near(rise(S(YEARLY.hadcrut), 2025, 2025), 1.43, 0.005); near(rise(S(YEARLY.igcc), 2016, 2025), 1.26, 0.01); near(rise(S(YEARLY.noaa), 2024, 2024), 1.43, 0.005); near(rise(S(YEARLY.igcc), 2025, 2025), PUBLISHED.find((p) => p[0].startsWith('IGCC'))[3][0], 0.005); assert.equal(YEARLY.gistemp[29], null); assert.ok(YEARLY.gistemp[30] !== null && YEARLY.era5[89] === null && YEARLY.era5[90] !== null);
});
const X = Object.fromEntries(['obs', 'all', 'ghg', 'aer', 'nat'].map((k) => [k, S(CMIP[k])])), three = [X.ghg, X.aer, X.nat], CTL = { phi: 0.55, sd: 0.113 };
test('regression: whitening equals the full covariance formula, and known factors are recovered', () => {
  const n = 12, x = [three[0].slice(-n), three[2].slice(-n)], y = X.obs.slice(-n), C = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => CTL.sd ** 2 * CTL.phi ** Math.abs(i - j))), I = M.invert(C), q = (a, b) => a.reduce((s, u, i) => s + b.reduce((r, w, j) => r + u * I[i][j] * w, 0), 0), P = M.invert(x.map((a) => x.map((b) => q([...a], [...b])))), b = x.map((a) => q([...a], [...y])), R = M.gls(y, x, CTL.phi, CTL.sd);
  P.forEach((r, i) => { near(R.beta[i], r[0] * b[0] + r[1] * b[1], 1e-8); near(R.V[i][i], P[i][i], 1e-8); }); const E = M.fit(X.ghg.map((g, i) => 0.7 * g + 1.3 * X.aer[i]), [X.ghg, X.aer], CTL); near(E.beta[0], 0.7, 1e-9); near(E.beta[1], 1.3, 1e-9);
});
test('fits agree with the independent rerun in the fact file, and with the numbers in the text', () => {
  const R = M.fit(X.obs, three, 'fit'); [[0.91, 0.095], [0.6, 0.18], [0.57, 0.275]].forEach(([b, e], i) => { near(R.beta[i], b, 0.006); near(half(R, i), e, 0.01); }); near(R.phi, 0.46, 0.006); near(R.sd, 0.106, 0.001); near(M.fit(X.obs, [X.nat], 'white').beta[0], 2.24, 0.01); near(M.fit(X.obs, [X.nat], 'fit').sd, 0.415, 0.002);
  near(M.correlation(X.ghg, X.aer), -0.89, 0.005); near(late(X.obs), 1.06, 0.005); const D = M.fit(X.obs, three, CTL); near(D.beta[1], 0.57, 0.005); near(half(D, 1), 0.21, 0.005); near(M.fit(X.obs, [X.ghg, X.nat], CTL).beta[0], 0.63, 0.01); const net = M.combine(D, [late(X.ghg), late(X.aer), 0]), g = M.combine(D, [late(X.ghg), 0, 0]); assert.ok(net[1] < 0.5 * g[1]);
  const med = (k) => CONTROL.map((r) => r[k]).sort((a, b) => a - b)[22]; assert.equal(CONTROL.length, 45); assert.equal(med(1), 0.113); assert.equal(med(2), 0.55); assert.equal(FACTORS.length, 14); near(FACTORS.at(-1)[7], 0.7, 1e-9); assert.deepEqual(FACTORS.filter((f) => f[1] < 0 || f[7] < 0).map((f) => f[0]), ['GFDL-ESM4', 'MIROC6']); assert.deepEqual(FACTORS.filter((f) => f[4] < 0).map((f) => f[0]), ['MRI-ESM2-0']);
});
test('attributed human warming in 2025 does not depend on λ in the two-layer set-up', () => {
  const y0 = S(YEARLY.igcc), b0 = M.mean(y0.slice(0, 51)), y = y0.map((x) => x - b0), c = (a) => { const m = M.mean(a); return a.map((x) => x - m); }, h = Float64Array.from(FORCING.ghg, (x, i) => (x + FORCING.other[i]) / 1000), n = c(Float64Array.from(FORCING.sun, (x, i) => (x + FORCING.volcano[i]) / 1000));
  for (const [l, b] of [[0.9, 0.76], [1.2, 0.9], [1.6, 1.09]]) { const H = M.respond(h, 1750, l), R = M.fit(y, [H, M.respond(n, 1750, l), y.map(() => 1)], 'fit'); near(R.beta[0], b, 0.01); near(R.beta[0] * H.at(-1), 1.36, 0.01); }
  const sun = M.fit(y, [M.respond(c(S(FORCING.sun)), 1750, 1.2), y.map(() => 1)], 'white'); assert.ok(sun.beta[0] > 5 && sun.sd > 0.3); const m = (a, b) => M.mean(FORCING.sun.slice(a - 1750, b - 1749)); assert.ok(m(2009, 2019) < m(1954, 1964)); // whole cycles
});
/** Run a view without a browser. */
const reader = (view) => { const ctl = {}, stages = []; let draw, read, legend; const add = (label, value, o = {}) => (ctl[label] = { value, el: {}, set(x) { this.value = x; o.onChange?.(x); } });
  view({ select: (l, _, x, o) => add(l, x, o), slider: (l, a, b, x, o) => add(l, x, o), toggle: (l, x, o) => add(l, x, o), button: (l, f) => ((ctl[l] = { el: {}, set: () => f() }), ctl[l].el), geo: (k) => (k === 'land' ? [] : {}), rgb: () => [0, 0, 0, 1], diverge: () => [0, 0, 0], shareState() {}, invalidate() {}, legend: (x) => { legend = x; }, render: (f) => { draw = f; }, readout: (f) => { read = f; },
    stage: () => { const s = { el: { style: {} }, view: null, marks: [], click: null, h: null, handle: (x, y, o) => { const h = { set(a, b) { [h.x, h.y] = typeof o.constrain === 'function' ? o.constrain(a, b) : [a, b]; } }; h.set(x, y); s.h = h; return h; }, onClick: (f) => { s.click = f; } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'setView') t.view = a; if (k === 'dot') t.marks.push(a); }) }); } });
  return (set = {}, act) => { for (const [k, x] of Object.entries(set)) ctl[Object.keys(ctl).find((l) => l.startsWith(k))].set(x); act?.(stages); for (const s of stages) s.marks.length = 0; draw(0); const text = read(); assert.doesNotMatch(text, /NaN|undefined|Infinity|−0\.0+(?!\d)/, text); for (const s of stages) if (s.view) for (const [x, y] of s.marks) { const [[a, b], [c, d]] = s.view; assert.ok(x >= a && x <= b && y >= c && y <= d, `mark ${x}, ${y} outside ${s.view}`); } return Object.assign(new String(text), { stages, legend }); }; };
test('9.1 readouts at the ends', () => {
  const r = reader(V.anomalyViz); for (const n of [3, 400]) for (const w of ['world', 'north', 'tropics']) for (const g of [true, false]) for (const a of ['anomaly', 'absolute']) { const t = String(r({ stations: n, 'stations lie': w, 'each rep': g, average: a, year: 1961 })); assert.match(t, new RegExp(`^${n} stations`)); assert.equal(/both means give the same change/.test(t), !g); }
  r({ stations: 3, 'stations lie': 'world' }); const order = M.drawOrder(F, 4).slice(0, 3); let t; order.forEach((k, i) => { t = String(r({}, (s) => s[0].click(F.cells[k][1], F.cells[k][0]))); if (i === 1) assert.match(t, /^1 station\. /); }); assert.match(t, /No station is left/); assert.ok(r({}).legend.every((e) => e[1] !== 'station'));
  for (const f of [true, false]) for (const [x, y] of [[0, 90], [100, -10], [0, -70], [-179, 10]]) { const q = r({ show: 'reach', remove: f }, (s) => s[3].h.set(x, y)); assert.equal(/No station dots/.test(q), !q.legend.some((e) => /real station/.test(e[1]))); }
  // The comparison with the station pairs of the belt must follow the two numbers printed before it, at every place that has station data.
  const spot = (x, y, f) => { const q = String(r({ show: 'reach', remove: f }, (s) => s[3].h.set(x, y))), z = (m) => m && Number(m[1].replace('−', '-')); return { q, near: z(q.match(/mean correlation \*\*(−?[\d.]+)/)), at: z(q.match(/km apart: \*\*(−?[\d.]+)/)) }; }; let less = 0;
  for (const f of [true, false]) F.cells.forEach(([la, lo], k) => { if (k % 23 && !(la === -32.5 && lo === 22.5)) return; const { q, near: g, at } = spot(lo, la, f); const below = at !== null && g < at; if (below) less++; assert.equal(/grid gives less than/.test(q), below, q); assert.equal(/overstate/.test(q), !below, q); });
  assert.ok(less > 5); const Karoo = spot(22.5, -32.5, true); assert.deepEqual([Karoo.near, Karoo.at], [0.25, 0.34]);
  // HadCRUT5 against NOAA, the two single records; IGCC is a mean that includes both.
  for (const [b, now, then] of [['1850–1900', '0.14', '0.08'], ['1951–1980', '0.06', '0.15'], ['1991–2020', '0.02', '0.20']]) { const q = String(r({ show: 'records', zero: b })); assert.match(q, new RegExp(`HadCRUT5 and NOAA differ by \\*\\*${now} °C\\*\\* in 2025 and ${then} °C in 1850`)); }
});
test('regional networks: 100 stations or more stay far above the error lines for stations anywhere', () => {
  const [, , , line] = ERRORS.find((e) => e[0] === 80); for (const n of [100, 400]) for (const ok of [(la) => la > 30, (la) => Math.abs(la) < 30]) for (let s = 1; s < 11; s++) { const R = M.network(F, M.drawOrder(F, s, ok).slice(0, n), 0.8, s); assert.ok(M.rms(R.anomaly.map((x, t) => x - F.full[t])) > 1.4 * line); }
});
test('9.2 readouts at the ends', () => {
  const r = reader(V.fingerprintViz); for (const w of ['control', 'fit', 'white']) for (let i = 0; i < 8; i++) { const t = String(r({ natural: w, greenhouse: !!(i & 1), aerosols: !!(i & 2), 'sun and': !!(i & 4) })); assert.equal(/Too large to be natural/.test(t), !(i & 1), `${w} ${i}`); }
  // The scale of the bars in this mode must not depend on what was done in another one.
  const bars = () => r({ show: 'hold' }).stages[3].view[0], first = bars(); r({ show: 'split' }, (s) => s[2].h.set(1.98, 2.55)); assert.deepEqual(bars(), first);
  // Detection asks for an interval above 0: without greenhouse gases the aerosol interval excludes 0 from below.
  const E = M.fit(X.obs, [X.aer, X.nat], CTL); assert.ok(E.beta[0] + half(E, 0) < 0);
  for (const y of [1950, 1985, 2019]) for (const [a, b] of [[0.02, -0.95], [1.98, -0.95], [0.02, 2.55], [1.98, 2.55]]) assert.match(String(r({ show: 'split', 'use the': y }, (s) => s[2].h.set(a, b))), /rejects it/);
  assert.match(String(r({ 'use the': 2019 }, (s) => s[2].h.set(0.9, 0.57))), /allows it/); assert.match(String(r({ 'use the': 1980 })), /2010–2019 at 1\.19 ± 0\.34/);
  for (const l of [0.6, 1.2, 2]) for (const g of [0, 1.4]) for (const w of ['human', 'nature', 'sun']) { const t = String(r({ show: 'physics', explain: w, climate: l, exchange: g })); if (w === 'human') { const x = Number(t.match(/which gives \*\*([\d.]+)/)[1]); near(x, 1.36, 0.04); } else assert.ok(Number(t.match(/leftover is \*\*([\d.]+)/)[1]) > 0.3); }
  for (const y of [1900, 1960, 1990]) assert.match(String(r({ explain: 'bent', 'the line': y })), /attributes nothing/);
});
