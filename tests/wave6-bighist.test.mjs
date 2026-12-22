// Models behind Big History chapter 6, checked by other methods: integration, brute force, and figures typed from the sources.
import test from 'node:test'; import assert from 'node:assert/strict';
import * as H from '../content/bighist/ch06.shared.js';
import { ENGLAND, EUROPE_SUMMER, WORLD_EST, WORLD_NOW, CITIES } from '../content/bighist/ch06.data.shared.js';
import chapter from '../content/bighist/ch06.js';
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b} ± ${tol}`);
const text = (n) => { const i = chapter.items.find((x) => x.num === '6.' + n); return [i.statement, i.idea, i.caption, i.scope].join('\n'); };
const m = { B: 32, D: 36, beta: 6, delta: 8, c: 0.4 };

test('6.1–6.2 closed forms agree with Runge–Kutta integration of the stated equations', () => {
  for (const c of [0.1, 0.25, 0.4, 0.9]) for (const y0 of [0.5, 1, 1.7]) for (const g of [0, 0.0005, 0.002]) {
    const q = { ...m, c }; let lnN = 0; // births minus deaths, with y = y0 e^{gt} N^{-c}
    const f = (t, n) => { const y = y0 * Math.exp(g * t - c * n); return (H.birth(q, y) - H.death(q, y)) / 1000; };
    const h = 0.5;
    for (let i = 0; i < 1000; i++) { const t = i * h, a = f(t, lnN), b = f(t + h / 2, lnN + h * a / 2), d = f(t + h / 2, lnN + h * b / 2), e = f(t + h, lnN + h * d); lnN += h * (a + 2 * b + 2 * d + e) / 6; }
    const got = H.malthus(q, y0, 500, g);
    near(Math.log(got.N), lnN, 1e-9, 'population'); near(got.y, y0 * Math.exp(g * 500 - c * lnN), 1e-9, 'income');
  }
});
test('6.1–6.2 resting income ignores technology and land share; population settles at J^(1/c)', () => {
  near(H.birth(m, H.restIncome(m)), H.death(m, H.restIncome(m)), 1e-12);
  for (const c of [0.2, 0.4, 0.8]) for (const J of [1.1, 2]) { const end = H.techShock({ ...m, c }, J, 0, 2e4); near(end.y, H.restIncome(m), 1e-9); near(end.N / J ** (1 / c), 1, 1e-9); }
  near(H.halfLife(m), 124, 0.5); assert.match(text(1), /about 124 years/);
  near(0.01 / (0.25 * 0.014), 2.86, 0.005); near(Math.exp(2.86), 17, 0.6);
});
test('6.3 wage-curve elasticities and the claims made from them', () => {
  const craft = H.decades('craft'), fit = H.wageCurve(craft, 1240, 1600);
  near(fit.b, -0.56, 0.005); near(fit.r, -0.89, 0.005); near(1.1 ** fit.b, 0.95, 0.005);
  assert.ok(H.wageCurve(craft, 1600, 1800).b > 0.2); assert.ok(H.wageCurve(H.decades('labour'), 1240, 1600).b < fit.b, 'labourers steeper');
  const top = craft.filter((d) => d.year < 1800).sort((a, b) => b.wage - a.wage).slice(0, 8); assert.ok(top.every((d) => d.year >= 1400 && d.year < 1550));
  for (const d of craft) if (d.year >= 1650 && d.year < 1800) assert.ok(d.wage > Math.exp(fit.a + fit.b * Math.log(d.pop)), d.year + ' above the early curve');
  // slope and correlation are invariant to scale and match a direct normal-equation solution
  const x = fit.rows.map((d) => Math.log(d.pop)), y = fit.rows.map((d) => Math.log(d.wage)), n = x.length, s = (f) => x.reduce((t, _, i) => t + f(i), 0);
  near((n * s((i) => x[i] * y[i]) - s((i) => x[i]) * s((i) => y[i])) / (n * s((i) => x[i] ** 2) - s((i) => x[i]) ** 2), fit.b, 1e-9);
});
test('6.4 and 6.11 fits beat a brute-force grid and reproduce the published 1960 formula', () => {
  const pts = WORLD_EST.map(([t, lo, hi]) => [t, Math.sqrt(lo * hi)]), best = H.bestHyperbola(pts); let grid = Infinity;
  for (let t0 = 1951; t0 < 2300; t0 += 0.5) for (let k = 0.3; k < 1.6; k += 0.01) { const x = pts.map(([t, N]) => Math.log(N) + k * Math.log(t0 - t)), a = H.mean(x); grid = Math.min(grid, Math.sqrt(H.mean(x.map((v) => (v - a) ** 2)))); }
  assert.ok(best.rms <= grid + 1e-9); near(best.rms, grid, 1e-4); near(best.t0, 1991, 0.6); near(best.k, 0.70, 0.005);
  near(H.hyperbola(1.79e5, 2026.87, 0.99, 2023) / 1000, 47, 0.6);
  const now = new Map(WORLD_NOW), ratio = (t) => now.get(t) / H.hyperbola(1.79e5, 2026.87, 0.99, t); assert.ok(ratio(1994) > 1 && ratio(1995) < 1); near(1 - 1 / Math.max(...WORLD_NOW.map(([t]) => ratio(t))), 0.12, 0.005); near(1 / ratio(2000), 1.12, 0.005);
  assert.equal(new Date(Date.UTC(2026, 10, 13)).getUTCDay(), 5);
  // N' / N = N / C for the k = 1 curve, and doubling takes half the remaining time
  const N = (t) => H.hyperbola(2e5, 2027, 1, t); near((N(1900.001) - N(1899.999)) / 0.002 / N(1900), N(1900) / 2e5, 1e-8); near(N(1900 + 127 / 2) / N(1900), 2, 1e-12);
});
test('6.5 epidemic model conserves people, matches the final-size relation and the stated score', () => {
  const run = H.plague({ R0: 1.6, days: 14, sea: 300, land: 150, coupling: 0.001 }), z = H.finalSize(1.6);
  near(z, 1 - Math.exp(-1.6 * z), 1e-12); near(z, 0.642, 0.0005);
  for (const f of run.frames) f.S.forEach((s, i) => assert.ok(s >= 0 && f.I[i] >= 0 && s + f.I[i] <= 1 + 1e-12));
  run.attack.forEach((a, i) => assert.ok(a > z - 1e-6 && a < z + 0.003, CITIES[i][0] + ' ' + a));
  const recorded = CITIES.map((c) => c[3]); assert.equal(CITIES.length, 32);
  assert.equal(run.arrive.filter((d, i) => d !== null && Math.floor(H.yearOf(d)) === recorded[i]).length, 19); assert.equal(recorded.filter((y) => y === 1348).length, 19);
  assert.equal(H.finalSize(1), 0); assert.equal(H.finalSize(0.8), 0);
  assert.equal(new Set(H.LINKS.map((l) => [l.a, l.b, l.kind].sort().join())).size, H.LINKS.length); assert.ok(H.LINKS.every((l) => l.a >= 0 && l.b >= 0 && l.km > 0));
});
test('6.6 plague arithmetic quoted in the lesson', () => {
  near(H.england(1348).pop, 4.8, 0.05); near(H.england(1351).pop, 2.6, 0.05);
  const at = (who, y) => { const d = H.decompose(who, y); near(d.real, d.nominal - d.prices, 1e-12); return d; };
  near(Math.exp(at('labour', 1450).real), 2, 0.15); near(Math.exp(at('craft', 1450).real), 1.7, 0.03);
  const premium = (y) => H.average('craft', y - 5, y + 5) / H.average('labour', y - 5, y + 5); near(premium(1342), 1.8, 0.01); near(premium(1450), 1.46, 0.005);
  const nineties = (who) => H.realWage(who, 1590, 1599) / H.realWage(who, 1340, 1347); near(nineties('labour'), 1, 0.02); near(nineties('craft'), 5 / 6, 0.015);
});
test('6.7 births equal a direct year-by-year integral and the quoted totals', () => {
  const rate = (a) => a < 25 ? 0.43 : a < 30 ? 0.39 : a < 35 ? 0.32 : a < 40 ? 0.24 : 0.15;
  for (const M of [16, 19, 22.5, 25.2, 31]) { let s = 0; const n = 200000, h = (45 - M) / n; for (let i = 0; i < n; i++) s += rate(M + (i + 0.5) * h) * h; near(H.marriedBirths(M), s, 1e-4); }
  const e = H.marriagePattern(25.2, 0.12); near(e.all, 4.8, 0.05); near(e.averted, 0.5, 0.015); near(e.late / e.max, 0.42, 0.005); near(9.2 / 29, 0.32, 0.005); near(e.all + e.single + e.late, e.max, 1e-12); near(H.marriagePattern(19, 0.01).all, 8.0, 0.05);
});
test('6.8 trait recursion equals a head count, and vanishes without transmission', () => {
  for (const p of [0.1, 0.5, 0.9]) for (const w of [0.7, 1, 1.3, 2]) for (const h of [0, 0.3, 1]) {
    const carriers = p * w, others = 1 - p, children = carriers + others; // faithful children keep the type; the rest draw at rate p
    near(H.transmit(p, w, h), (carriers * (h + (1 - h) * p) + others * (1 - h) * p) / children, 1e-12);
    near(H.transmit(p, w, h) - p, h * p * (1 - p) * (w - 1) / (1 + p * (w - 1)), 1e-12);
  }
  // Table D.1's reproduction column is the product of its margins, to the table's rounding
  for (const g of H.GROUPS) near(g.m * g.nz * g.b * g.nd / g.n, 1, 0.025, g.name);
  assert.equal(H.GROUPS.toSorted((a, b) => a.n - b.n)[0].name, 'Upper class'); assert.equal(H.GROUPS.toSorted((a, b) => b.nbar - a.nbar)[0].name, 'Upper class');
});
test('6.9 quoted correlations, and a perfect link is recognised', () => {
  near(H.correlate(H.climateBins(1500, 1800, 10), 'revolts').r, 0.08, 0.005);
  const r = Array.from({ length: 19 }, (_, i) => H.correlate(H.climateBins(1500 + 10 * i, 1620 + 10 * i, 10), 'revolts').r);
  near(Math.min(...r), -0.19, 0.005); near(Math.max(...r), 0.40, 0.005); assert.match(text(9), /\$-0\.19\$ to \$\+0\.40\$/);
  const fake = [3, 1, 4, 1.5, 9, 2.6, 5].map((t) => ({ temp: t, revolts: -2 * t })), c = H.correlate(fake, 'revolts'); near(c.r, -1, 1e-12); assert.deepEqual([c.hits, c.shifts], [0, 6]);
  assert.ok(H.REVOLTS.every(([y]) => y >= 1500 && y < 1800));
});
test('6.10 the index is 100 over its base period and the basket is a weighted mean', () => {
  const rows = H.centuries(), base = rows.filter((r) => r.year >= 1451 && r.year <= 1475); near(H.mean(base.map((r) => r.wage)), 100, 1e-9); near(H.mean(base.map((r) => r.price)), 100, 1e-9);
  for (const r of rows) near(r.real, 100 * r.wage / r.price, 1e-9);
  near(H.basket([20, 60, 20], [2, 1.4, 1.1]), 1.46, 1e-12); near(H.basket([1, 0, 0], [2, 1.4, 1.1]), 2, 1e-12);
});
test('data arrays cover the years they claim, with no invalid values', () => {
  for (const k of ['pop', 'craft', 'labour', 'cost']) { assert.equal(ENGLAND[k].length, 1869 - ENGLAND.start + 1, k); assert.ok(ENGLAND[k].every((x) => x === null || x > 0), k); }
  assert.equal(EUROPE_SUMMER.start + EUROPE_SUMMER.jja.length - 1, 1900); assert.ok(EUROPE_SUMMER.jja.every(Number.isFinite));
  assert.ok(WORLD_EST.every(([, lo, hi], i) => lo > 0 && lo <= hi && (!i || WORLD_EST[i - 1][0] < WORLD_EST[i][0]))); assert.deepEqual(WORLD_NOW.map((r) => r[0]), Array.from({ length: 74 }, (_, i) => 1950 + i));
});
test('6.5 one-day Runge–Kutta agrees with a tenth-day solution of the printed equations', () => {
  const p = { R0: 1.6, days: 6, sea: 1200, land: 400, coupling: 0.01 }, run = H.plague(p), n = CITIES.length, g = 1 / p.days, h = 0.1;
  const w = H.LINKS.map((l) => p.coupling * Math.exp(-l.km / (l.kind === 'sea' ? p.sea : p.land))), arrive = Array(n).fill(null); let y = Array.from({ length: 2 * n }, (_, i) => (i < n ? 1 : 0));
  const c = CITIES.findIndex((x) => x[0] === 'Constantinople'); y[c] -= 1e-4; y[n + c] = 1e-4;
  const f = (u) => { const F = u.slice(n); H.LINKS.forEach((l, j) => { F[l.a] += w[j] * u[n + l.b]; F[l.b] += w[j] * u[n + l.a]; }); return u.map((x, i) => (i < n ? -p.R0 * g * x * F[i] : p.R0 * g * u[i - n] * F[i - n] - g * x)); };
  const add = (u, k, s) => u.map((x, i) => x + s * k[i]);
  for (let s = 0; s < 21900; s++) { for (let i = 0; i < n; i++) if (arrive[i] === null && 1 - y[i] >= 1e-3) arrive[i] = s * h; const a = f(y), b = f(add(y, a, h / 2)), d = f(add(y, b, h / 2)), e = f(add(y, d, h)); y = y.map((x, i) => x + (h * (a[i] + 2 * b[i] + 2 * d[i] + e[i])) / 6); }
  run.arrive.forEach((d, i) => assert.ok(d - arrive[i] > -0.01 && d - arrive[i] < 1.01, CITIES[i][0])); run.attack.forEach((a, i) => near(a, 1 - y[i], 1e-4, CITIES[i][0]));
});
