import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/epi/ch07b.model.shared.js'; import * as V from '../content/epi/ch07b.viz.js'; import * as D from '../content/epi/ch07b.data.shared.js'; import chapter from '../content/epi/ch07-b.js'; import syllabus from '../content/epi/syllabus.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`)), all = (T) => M.sum(T.flat());
/** The odds ratio at which the expected counts equal the seen ones: the maximum-likelihood common odds ratio, found without Newton steps. */
const common = (T) => { let a = 0.01, b = 100; for (let i = 0; i < 100; i++) { const m = Math.sqrt(a * b); if (M.sum(T.map((t) => { const e = M.expected(t, m); return e ? t[0] - e.x : 0; })) > 0) a = m; else b = m; } return a; };

test('entries match the plan', () => { const plan = syllabus.chapters.find((c) => c.n === 7).items; for (const i of chapter.items) { const p = plan.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); for (const d of p.deps) assert.ok(i.deps.includes(d)); for (const r of p.refs) assert.ok(i.refs.includes(r)); } });
test('data: totals and published margins', () => {
  assert.equal(all(D.WHICKHAM.T), 1314); assert.deepEqual(M.addTables(D.ESOPH.T), [96, 109, 104, 666]); assert.equal(all(D.BIRTH.T), 189); assert.deepEqual(M.addTables(D.BIRTH.T), [30, 44, 29, 86]); assert.equal(M.sum(D.TUMOUR), 79); assert.equal(D.PAIRS.psychology.length, 73); assert.equal(D.PAIRS.social.length, 21);
  for (const A of [D.WHICKHAM, D.ESOPH, D.BIRTH]) assert.equal(A.names.length, A.T.length); says('7.3', '1,314 women'); says('7.4', '189 births', '59 were light', 'only 26 women', '79 cancers', 'seen in 13', '17 of the other 66'); assert.equal(M.sum(D.BIRTH.T[1]), 26);
});
test('distributions against printed tables', () => { near(M.chiLimit(1), 3.841, 1e-3); near(M.chiLimit(5), 11.07, 1e-2); near(M.chiLimit(2), 5.991, 1e-3); near(2 * M.upper(1.959964), 0.05, 1e-7); near(M.upper(-1), 0.841345, 1e-6); near(M.zOf(0.001), 3.2905, 1e-4); near(M.zOf(1e-6), 4.8916, 1e-4); });
test('7.3: published values', () => {
  const e = M.mantelHaenszel(D.ESOPH.T); near(e.or, 5.158, 5e-4); near(e.lo, 3.562, 1e-3); near(e.hi, 7.468, 1e-3); near(e.chi, 85.01, 0.005); near(M.sum(e.parts.map((p) => p.r)), 58.439, 1e-3); near(M.sum(e.parts.map((p) => p.s)), 11.33, 1e-3); near(M.orOf(M.addTables(D.ESOPH.T)), 5.64, 1e-3); near(common(D.ESOPH.T), 5.312, 1e-3);
  const h = M.homogeneity(D.ESOPH.T, e.or), l = M.homogeneity(D.ESOPH.T, common(D.ESOPH.T)); near(l.chi, 9.32, 0.002); near(h.chi, 9.32, 0.005); assert.equal(h.df, 5); near(M.chiTail(h.chi, 5), 0.097, 1e-3);
  const w = M.mantelHaenszel(D.WHICKHAM.T), c = M.woolf(M.addTables(D.WHICKHAM.T)); [[c.or, 0.685], [c.lo, 0.535], [c.hi, 0.876], [w.or, 1.528], [w.lo, 1.081], [w.hi, 2.159]].forEach(([a, b]) => near(a, b, 1e-3)); near(w.chi, 5.84, 0.005); const wh = M.homogeneity(D.WHICKHAM.T, w.or); near(wh.chi, 2.37, 0.005); assert.equal(wh.df, 5); assert.equal(wh.rows[6], null);
  const b = M.mantelHaenszel(D.BIRTH.T); near(b.or, 3.086, 1e-3); near(M.homogeneity(D.BIRTH.T, b.or).chi, 3.126, 1e-3); assert.deepEqual(D.BIRTH.T.map(M.orOf).map((x) => x.toFixed(2)), ['5.76', '3.30', '1.25']); near(M.sum(b.parts.map((p) => p.w * p.or)), b.or, 1e-12, 'weighted mean'); near(M.standardise(D.WHICKHAM.T).or, 1.245, 1e-3); near(M.standardise(D.WHICKHAM.T).rr, 1.17, 1e-3);
  const cut = M.joinStrata(D.WHICKHAM.T, [4]); assert.equal(cut.length, 2); near(M.mantelHaenszel(cut.map((x) => x.t)).or, 1.53, 5e-3); says('7.3', '0.685', '1.53', 'One cut, at 65', '9.32', 'p = 0.21');
  // expected counts reproduce margins and odds ratio; matched pairs: MH = b/c, plain maximum likelihood its square
  for (const psi of [0.3, 1, 7]) { const [a, bb, cc, d] = D.BIRTH.T[0], x = M.expected(D.BIRTH.T[0], psi).x; near((x * (cc + d - (a + cc - x))) / ((a + bb - x) * (a + cc - x)), psi, 1e-9); }
  const pairs = [...Array(20).fill([1, 0, 0, 1]), ...Array(10).fill([0, 1, 1, 0]), ...Array(30).fill([1, 1, 0, 0])]; near(M.mantelHaenszel(pairs).or, 2, 1e-12); near(common(pairs), 4, 1e-6);
});
test('7.3: mixtures', () => {
  const x = M.mixing(4, 0.2, 0.5, 0.5, 0.5); near(x.crude, 3.449, 1e-3); near(x.std, x.crude, 1e-12); for (const r of Object.values(x.rd)) near(r, 0.3, 1e-12); near(x.crude, M.orOf([130, 70, 70, 130]), 1e-12); says('7.3', '3.45', '0.30'); const y = M.mixing(4, 0.1, 0.7, 0.61, 0.4); near(Math.log(y.crude / 4), 0, 0.03); assert.ok(y.rd.crude - y.rd.std > 0.1);
  for (const o of [0.3, 1, 5]) for (const s of [0.1, 0.6]) { const z = M.mixing(o, 0.05, 0.6, s, s); near(z.rd.crude, (1 - s) * z.rd.a + s * z.rd.b, 1e-12, 'risk differences average'); if (o !== 1) assert.ok(Math.abs(Math.log(z.crude)) < Math.abs(Math.log(o)), 'nearer to 1'); else near(z.crude, 1, 1e-12); }
});
test('7.4: Newton steps and published fits', () => {
  const p = M.newton(M.plainRows(M.addTables(D.BIRTH.T)), [0, 0], 4).path; [[0.6129, -115.0035], [0.7019, -114.9024], [0.7041, -114.9023]].forEach(([b, l], i) => { near(p[i + 1].b[1], b, 6e-5); near(p[i + 1].l, l, 6e-5); }); near(Math.exp(p[4].b[1]), M.orOf(M.addTables(D.BIRTH.T)), 1e-9);
  const b = M.fit(M.strataRows(D.BIRTH.T)); near(b.b[0], 1.116, 5e-5); near(b.l, -109.987, 5e-4); near(Math.exp(b.b[0] - M.Z * b.se[0]), 1.48, 1e-3); near(Math.exp(b.b[0] + M.Z * b.se[0]), 6.294, 1e-3); const r = M.modelRisks(D.BIRTH.T, b.b); near(r.m1, 0.4577, 5e-5); near(r.m0, 0.2286, 5e-5); near(r.rr, 2.002, 5e-4); near(r.or, 2.847, 5e-4); says('7.4', '2.02', '3.05', '3.09', '45.8%', '22.9%', '2.00', '5.31', '5.16');
  const e = M.fit(M.strataRows(D.ESOPH.T)); near(e.b[0], 1.67, 5e-4); near(e.se[0], 0.19, 5e-4); near(Math.exp(e.b[0]), common(D.ESOPH.T), 1e-6, 'two routes to the same estimate'); const g = M.scoreInfo(M.strataRows(D.ESOPH.T), e.b).g; g.forEach((x) => near(x, 0, 1e-9, 'seen = expected'));
  const far = M.newton(M.plainRows(M.addTables(D.BIRTH.T)), [2, 0], 12); assert.ok(Math.max(...far.path.map((q) => Math.abs(q.b[0]))) > 1000 || far.lost); for (const s of [[2, 0], [4, 4], [-5, -4], [-5, 4], [0, 3]]) for (const T of [M.addTables(D.BIRTH.T), D.TUMOUR.map((x) => x + 0.5)]) { const q = M.newton(M.plainRows(T), s, 12, true).path; near(q.at(-1).b[1], Math.log(M.orOf(T)), 1e-4, 'halving saves ' + s); for (let i = 1; i < q.length; i++) assert.ok(q[i].l >= q[i - 1].l - 1e-9); }
});
test('7.4: separation and Firth', () => {
  const p = M.newton(M.plainRows(D.TUMOUR), [0, 0], 14).path; for (let i = 6; i < 14; i++) near(p[i + 1].b[1] - p[i].b[1], 1, 0.02); near(p[14].l, 17 * Math.log(17 / 66) + 49 * Math.log(49 / 66), 1e-3);
  // Firth: likelihood times the square root of the determinant of the information matrix, maximised by a grid
  let best = [-Infinity]; const rows = M.plainRows(D.TUMOUR); for (let a = -1.2; a < -0.9; a += 0.005) for (let b = 4; b < 4.7; b += 0.005) { const { H } = M.scoreInfo(rows, [a, b]), l = M.logLik(rows, [a, b]) + 0.5 * Math.log(H[0][0] * H[1][1] - H[0][1] ** 2); if (l > best[0]) best = [l, a, b]; } const h = M.newton(M.plainRows(D.TUMOUR, 0.5), [0, 0], 12).path.at(-1).b; near(best[2], h[1], 0.006); near(best[1], h[0], 0.006); near(h[1], 4.34, 0.005); says('7.4', '4.34', '2.93');
});
test('7.8: formula, ceilings, exact p, replication', () => {
  const T4 = [[1, 0.8, 0.1, 0.85], [2, 0.95, 0.3, 0.85], [1 / 3, 0.8, 0.4, 0.41], [0.2, 0.2, 0.2, 0.23], [0.2, 0.2, 0.8, 0.17], [0.1, 0.8, 0.3, 0.2], [0.1, 0.2, 0.3, 0.12], [0.001, 0.2, 0.8, 0.001], [0.001, 0.2, 0.2, 0.0015]]; for (const [R, w, u, x] of T4) near(M.ppv(R, w, 0.05, u), x, x < 0.01 ? 6e-5 : 0.006);
  near(M.ppv(0.1, 1, 0.05, 0.3), 0.1 / 0.435, 1e-12); near(M.ppv(0.1, 1, 0, 0.3), 0.25, 1e-12); near(M.ppv(0.1, 1, 0.05), 2 / 3, 1e-12); for (const w of [0.1, 1]) for (const a of [0, 0.05]) assert.ok(M.odds(M.ppv(0.1, w, a, 0.1)) / 0.1 <= 10 + 1e-9);
  const d = M.effectFor(0.8); near(d, 2.8016, 1e-3); [[0.05, 2.395, 0.193], [0.01, 13.45, 0.574], [0.001, 99.6, 0.909]].forEach(([p, l, c]) => { near(M.likelihoodRatio(p, d), l, l * 1e-3); near(M.exactChance(0.1, p, d), c, 1e-3); }); near(M.likelihoodRatio(0.03, d), (M.phi(M.zOf(0.03) - d) + M.phi(M.zOf(0.03) + d)) / (2 * M.phi(M.zOf(0.03))), 1e-9); near(M.likelihoodRatio(0.01, 0), 1, 1e-12);
  [0.182, 0.4202, 0.7369].forEach((x, i) => near(M.ppvReplicated(0.1, 0.2, 0.05, i + 1, 10), x, 6e-5)); says('7.8', '19%, 57% and 91%', '18%, 42% and 74%', '20 true and 50 false', 'at most tenfold'); near(1100 / 11 * 0.2, 20, 1e-9); near(1000 * 0.05, 50, 1e-9);
});
test('7.8: the p-value mixture', () => {
  const t = M.betaShares(0.15); near(M.sum(t), 1, 1e-12); M.pShares(0).forEach((x) => near(x, 0.01, 1e-9)); near(M.sum(M.pShares(1, 1, 5)), 1, 1e-12);
  // shares of the smallest of k p-values: compare with direct simulation of the closed form 1 - (1 - p)^k
  const k = 5, q = M.pShares(0, 1, k); near(q[0], (1 - (1 - 0.0005) ** k) / (1 - 0.95 ** k), 1e-9);
  for (const s of [0, 0.14, 0.5, 0.9]) near(M.fitMixture(t.map((x) => (1 - s) * x + s * 0.01)).f, s, 2e-3, 'right when its assumption holds'); for (const b of [0.5, 1, 2]) { const f = M.pShares(b), g = M.fitMixture(t.map((x, i) => 0.6 * x + 0.4 * f[i])); assert.ok(g.f < 0.4 - 0.05 * b); for (const a of [0.05, 0.3, 0.6, 0.9]) { const q2 = M.betaShares(a), best = (h) => M.sum(t.map((x, i) => (0.6 * x + 0.4 * f[i]) * Math.log(h * 0.01 + (1 - h) * q2[i]))); for (const h of [0, 0.2, 0.5]) assert.ok(best(h) <= g.l + 1e-9, 'maximum'); } }
  // sampling error: refit samples of 4000
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, mix = t.map((x) => 0.6 * x + 0.004), cum = []; mix.reduce((s, x, i) => (cum[i] = s + x), 0); const fs = Array.from({ length: 80 }, () => { const n = Array(100).fill(0); for (let i = 0; i < 4000; i++) { const u = rnd(); let j = cum.findIndex((c) => c > u); if (j < 0) j = 99; n[j] += 1 / 4000; } return M.fitMixture(n).f; }), m = M.sum(fs) / 80, sd = Math.sqrt(M.sum(fs.map((x) => (x - m) ** 2)) / 79); near(sd / M.mixtureError(M.fitMixture(mix), 4000), 1, 0.3); near(m, 0.4, 0.01);
});
test('7.8: pairs and cancer table', () => {
  const q = D.PAIRS.psychology.map(M.asPair), mean = (f, a = q) => M.sum(a.map(f)) / a.length; near(mean((x) => x.r0), 0.422, 1e-3); near(mean((x) => x.r1), 0.195, 1e-3); assert.equal(q.filter((x) => x.r1 < x.r0).length, 62); const s = D.PAIRS.social.map(M.asPair); near(mean((x) => x.r0, s), 0.46, 1e-3); near(mean((x) => x.r1, s), 0.249, 1e-3); assert.equal(s.filter(M.CRITERIA[1].test).length, 13, 'the published 13 of 21');
  assert.deepEqual(D.CANCER.effects.map(([a, b]) => Math.round((100 * a) / b)), [79, 43, 18, 43, 58, 62, 3]); assert.deepEqual(D.CANCER.papers.map(([a, b]) => Math.round((100 * a) / b)), [89, 42, 26, 26, 32, 79, 5]);
});

/* ── the views without a browser ── */
function reader(view) {
  const ctl = {}, buttons = {}, stages = []; let draw, read, legend; const add = (l, x, o = {}) => (ctl[l] = { el: {}, value: x, set(y) { this.value = y; }, o, label: l });
  view({ select: (l, opts, x) => Object.assign(add(l, x), { opts }), toggle: (l, x) => add(l, x), slider: (l, a, b, x, o) => { assert.ok(x >= a && x <= b, l); return Object.assign(add(l, x, o), { a, b }); }, button: (l, f) => (buttons[l] = Object.assign({}, { f })), shareState() {}, ramp: () => [0, 0, 0], stage: (o) => { const s = { el: { style: {} }, view: { x: o.x, y: o.y }, title: o.title, calls: [] }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'setView') t.view = { x: a[0], y: a[1] }; t.calls.push([k, ...a]); }) }); }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const run = (set = {}) => { for (const [k, x] of Object.entries(set)) { const c = ctl[k] ?? Object.values(ctl).find((q) => q.label.startsWith(k)); assert.ok(c, k); c.set(x); c.o?.fmt?.(x); } stages.forEach((s) => { s.calls = []; }); draw(); return Object.assign(new String(read()), { stages: stages.filter((s) => s.el.style.display !== 'none'), legend }); }; return Object.assign(run, { press: (l) => buttons[l].f(), ctl });
}
const clean = (r, m) => {
  assert.doesNotMatch(String(r), /NaN|undefined|Infinity|e[-+]\d|−0(\.0+)?(?![.\d])|null/, m + ': ' + r); const calls = r.stages.flatMap((s) => s.calls), used = JSON.stringify(calls); for (const [c, l] of r.legend) assert.ok(c === 'accent' || used.includes(`"${c}"`), `${m}: legend ${l}`);
  for (const s of r.stages) for (const c of s.calls) { for (const x of c.slice(1, 5)) if (typeof x === 'number') assert.ok(Number.isFinite(x), `${m}: ${c.slice(0, 5)}`); if (c[0] === 'dot') assert.ok(c[1] >= s.view.x[0] - 1e-9 && c[1] <= s.view.x[1] + 1e-9 && c[2] >= s.view.y[0] - 1e-9 && c[2] <= s.view.y[1] + 1e-9, `${m}: ${s.title} dot ${c.slice(1, 3)} outside ${JSON.stringify(s.view)}`); }
};
test('7.3 readouts everywhere', () => {
  const r = reader(V.stratifyViz); for (const k of ['smoke', 'drink']) for (let n = 1; n <= (k === 'smoke' ? 7 : 6); n++) { const x = r({ show: 'pool', study: k, 'number of age bands': n, 'number of age bands kept': n }); clean(x, k + n); if (k === 'smoke' && n > 1) assert.match(String(x), /Crude \*\*0\.685\*\*.*died less often\. Pooled.*they died more often/); if (n > 1) assert.match(String(x), /p (= 0\.0|below 0\.001)/); }
  for (const k of ['smoke', 'drink', 'birth']) for (const o of [0.3, 1, 3, 30]) for (const s of [1, 2, 5]) clean(r({ show: 'common', 'table set': k, 'one odds': o, 'same per': s }), [k, o, s].join()); assert.match(String(r({ 'table set': 'birth', 'same per': 2 })), /past the 5% limit.*2 times/); assert.match(String(r({ 'same per': 1 })), /does \*\*not\*\* show/);
  for (const o of [0.25, 1, 4, 10]) for (const a of [0.02, 0.5, 0.9]) for (const b of [0.02, 0.5, 0.9]) for (const e of [0, 0.5, 1]) for (const f of [0, 0.5, 1]) clean(r({ show: 'mix', 'odds ratio inside': o, 'risk without exposure, group A': a, 'risk without exposure, group B': b, 'share of group B among the exposed': e, 'share of group B among the unexposed': f }), [o, a, b, e, f].join());
  r.press('two errors cancel'); assert.match(String(r()), /Yet crude and pooled odds ratio agree/); r.press('same mix'); assert.match(String(r()), /no confounding/); r.press('mixed up'); assert.match(String(r()), /whole crude association/);
});
test('7.4 readouts everywhere', () => {
  const r = reader(V.logisticViz); for (const t of ['birth', 'tumour']) for (const f of [false, true]) for (const h of [false, true]) for (const a of [-5, -3, 0, 1, 2, 4]) for (const b of [-4, -1.5, 0, 4]) for (const n of [0, 1, 2, 5, 12]) { const x = r({ show: 'climb', table: t, 'Firth': f, halve: h, 'start: β₀': a, 'start: β₁': b, 'steps taken': n }); clean(x, [t, f, h, a, b, n].join()); if (h && n === 12 && (t === 'birth' || f)) assert.match(String(x), /They agree|we are there/); if (h) assert.doesNotMatch(String(x), /ran away|lower/, [t, f, a, b, n].join()); }
  assert.match(String(r({ table: 'birth', halve: false, 'start: β₀': 2, 'start: β₁': 0, 'steps taken': 5 })), /ran away/); says('7.4', 'Start at $\\beta_0=2$ and the steps run away'); for (let b = -4; b <= 4; b += 0.5) assert.match(String(r({ 'start: β₁': b, 'steps taken': 12 })), /ran away/, 'from every slope ' + b); for (let n = 5; n <= 12; n++) assert.match(String(r({ table: 'tumour', Firth: false, halve: false, 'start: β₀': 0, 'start: β₁': 0, 'steps taken': n })), /no summit/);
  for (const s of ['birth', 'drink']) for (const m of ['one', 'common', 'own']) clean(r({ show: 'adjust', study: s, model: m }), s + m); assert.match(String(r({ study: 'drink', model: 'own' })), /11\.04/, 'G of Breslow and Day, Table 6.2');
  for (const s of [-5, -2, 0, 3]) for (const o of [0.2, 1, 3, 10]) clean(r({ show: 'risk', 'move every': s, 'odds ratio of smoking': o }), [s, o].join());
});
test('7.8 readouts everywhere', () => {
  const r = reader(V.findingsViz); for (const R of [0.001, 0.1, 2]) for (const n of [0.1, 1, 10]) for (const p of [1e-6, 0.01, 0.05]) for (const u of [0, 0.01, 0.1, 0.8]) clean(r({ show: 'one', 'odds of': R, 'study size': n, observed: p, 'bias u': u }), [R, n, p, u].join()); assert.match(String(r({ 'odds of': 0.1, 'study size': 10, observed: 0.05, 'bias u': 0.1 })), /speaks against/); assert.match(String(r({ observed: 1e-6 })), /bias \$u\$ = 0\.10: \*\*50%\*\*/);
  for (const s of [0, 0.01, 0.4, 0.95]) for (const b of [0, 0.5, 1, 3]) for (const k of [1, 5, 20]) clean(r({ show: 'journals', real: s, hidden: b, analyses: k }), [s, b, k].join()); assert.match(String(r({ real: 0.4, hidden: 0, analyses: 1 })), /reports \*\*40%\*\*: right/);
  for (const f of ['psychology', 'social']) for (const c of M.CRITERIA) clean(r({ show: 'again', field: f, 'success means': c.key }), f + c.key);
});
test('speed: no input step may freeze the page', () => { const r = reader(V.findingsViz); r({ show: 'journals' }); const t = performance.now(); for (let i = 0; i < 10; i++) r({ hidden: 0.1 + i / 10 }); assert.ok((performance.now() - t) / 10 < 120, 'curve of 25 fits'); });

/* ── faults found in review ── */
const mix = (o, a, b, e, f) => ({ show: 'mix', 'odds ratio inside': o, 'risk without exposure, group A': a, 'risk without exposure, group B': b, 'share of group B among the exposed': e, 'share of group B among the unexposed': f });
test('7.3: equal mixes and cancelling steps are named only where they are', () => {
  const r = reader(V.stratifyViz); for (const e of [0, 1]) { const x = String(r(mix(4, 0.2, 0.5, e, e))); assert.match(x, /Only one group is left/); assert.match(x, /Crude \*\*4\.00\*\*, standardised \*\*4\.00\*\*/); } assert.match(String(r(mix(1.003, 0.2, 0.5, 0.5, 0.5))), /too small to see/); assert.match(String(r(mix(4, 0.2, 0.5, 0.5, 0.5))), /Still the crude/);
  for (const a of [[4, 0.2, 0.22, 0.5, 0.6], [1.1, 0.2, 0.21, 0.5, 0.6], [4, 0.3, 0.4, 0.5, 0.4]]) assert.match(String(r(mix(...a))), /Both steps are small here/, a.join()); r.press('two errors cancel'); assert.match(String(r()), /two steps cancel/);
  for (const o of [0.25, 0.5, 1.003, 1.1, 2, 4, 10]) for (const a of [0.02, 0.2, 0.5, 0.9]) for (const b of [0.02, 0.22, 0.7]) for (const e of [0, 0.3, 0.6, 1]) for (const f of [0, 0.3, 0.5, 1]) { const x = String(r(mix(o, a, b, e, f))), m = M.mixing(o, a, b, e, f), one = Math.log(m.std / m.crude), two = Math.log(o / m.std), [, p, c] = x.match(/pooled \*\*(.*?)\*\*\. Crude \*\*(.*?)\*\*/);
    if (/Still the crude/.test(x)) assert.notEqual(p, c); if (/two steps cancel/.test(x)) assert.ok(one * two < 0 && Math.min(Math.abs(one), Math.abs(two)) > 0.05); if (/Both steps are small/.test(x)) assert.ok(Math.max(Math.abs(one), Math.abs(two)) < 0.13, [o, a, b, e, f].join()); assert.doesNotMatch(x, /off by 0\.000/); }
});
test('7.3: the axis is wider than the slider; no common odds ratio gives 9.28', () => {
  const r = reader(V.stratifyViz); for (const o of [0.3, 30]) { const [x0, x1] = r({ show: 'common', 'one odds': o }).stages[1].view.x; assert.ok(Math.log(o / x0) > 0.15 && Math.log(x1 / o) > 0.15); }
  let low = Infinity; for (let o = 3; o < 9; o += 0.002) low = Math.min(low, M.homogeneity(D.ESOPH.T, o).chi); near(low, 9.315, 5e-4); says('7.3', 'smaller than 9.31', 'p. 250');
});
test('7.4: rare, common and near 1', () => {
  const r = reader(V.logisticViz), at = (s, o) => String(r({ show: 'risk', 'move every': s, 'odds ratio of smoking': o })); for (const s of [0, 3]) assert.match(at(s, 1.04), /close although the outcome is not rare/); assert.match(at(-5, 3), /rare here/);
  for (let s = -5; s <= 3; s += 0.25) for (const o of [0.2, 0.5, 0.9, 1.04, 1.2, 3, 10]) { const x = at(s, o), top = Math.max(...x.match(/on average ([\d.]+)%.*?([\d.]+)% if/).slice(1).map(Number)); if (/rare here/.test(x)) assert.ok(top <= 10, x); if (/is common/.test(x)) assert.ok(top >= 20, x); }
});
test('7.4: empty cell, "about 1 per step" only when it is so, and no summit is mentioned', () => {
  const r = reader(V.logisticViz); const x = String(r({ show: 'climb', table: 'tumour', Firth: false, halve: false, 'start: β₀': -3, 'start: β₁': 1, 'steps taken': 4 })); assert.doesNotMatch(x, /about 1 to/);
  for (let a = -5; a <= 4; a += 1) for (let b = -4; b <= 4; b += 1) for (let n = 0; n <= 12; n++) { const y = String(r({ 'start: β₀': a, 'start: β₁': b, 'steps taken': n })); assert.doesNotMatch(y, /one summit/); if (/about 1 to/.test(y)) { const p = M.newton(M.plainRows(D.TUMOUR), [a, b], n).path; near(p[n].b[1] - p[n - 1].b[1], 1, 0.1); assert.ok(p[n].l - p[n - 1].l < 0.1); } }
  assert.match(String(r({ 'start: β₀': -5, 'start: β₁': 4, 'steps taken': 12 })), /has no summit/); assert.match(String(r({ show: 'adjust', study: 'drink', model: 'own' })), /11\.04: p = 0\.051\. The Breslow–Day test of 7\.3 asks the same question and gives 9\.32, p = 0\.097/); assert.doesNotMatch(String(r({ study: 'birth' })), /Breslow–Day/);
});
test('7.8: a stricter limit pays only up to a point; tenfold does not mean even odds', () => {
  const d = M.effectFor(0.8), best = (u, n) => { let q = [0, 0]; for (let l = -6; l <= Math.log10(0.05); l += 0.002) { const p = 10 ** l, x = M.ppv(0.1, M.powerOf(d * Math.sqrt(n), p), p, u); if (x > q[0]) q = [x, p]; } return q; }; near(best(0.1, 1)[0], 0.377, 1e-3); near(best(0.1, 1)[1], 0.022, 1e-3); near(best(0.01, 1)[1], 0.0036, 2e-4); assert.ok(best(0.1, 3)[1] < best(0.1, 1)[1] / 3); assert.ok(M.ppv(0.1, M.powerOf(d, 1e-6), 1e-6, 0.1) < 0.11);
  assert.ok(M.ppv(0.2, 0.8, 0.05, 0.1) > 0.5); assert.doesNotMatch(text['7.8'], /So only designs/); says('7.8', "Ioannidis's own table of examples", '5,322');
});
/** Shares per bin of a Beta(a, b) cut off at 0.05, by the substitution v = (p/0.05)^a: the shape Jager and Leek fit. */
const beta2 = (a, b) => { const q = Array.from({ length: 100 }, (_, i) => { const u = (i / 100) ** a, w = ((i + 1) / 100) ** a, K = i ? 4 : 60; let s = 0; for (let k = 0; k < K; k++) s += (1 - 0.05 * (u + ((w - u) * (k + 0.5)) / K) ** (1 / a)) ** (b - 1); return (s * (w - u)) / K; }), t = M.sum(q); return q.map((x) => x / t); };
test('7.8: the second assumption carries the result too', () => {
  const real = M.pShares(M.effectFor(0.8)), at = (s) => real.map((x) => (1 - s) * x + s * 0.01); near(M.fitMixture(at(0.4)).f, 0.225, 1e-3); near(M.fitMixture(at(0.2)).f, 0, 1e-6); near(M.fitMixture(at(0.6)).f, 0.475, 1e-3);
  // two-parameter curve: best flat weight on a grid around its maximum
  const sh = at(0.4); let top = [-Infinity]; for (let a = 0.24; a < 0.41; a += 0.02) for (let b = 1; b <= 121; b += 10) { const q = beta2(a, b); for (let f = 0; f < 0.8; f += 0.01) { let l = 0; for (let i = 0; i < 100; i++) l += sh[i] * Math.log(f * 0.01 + (1 - f) * q[i]); if (l > top[0]) top = [l, f, a, b]; } } near(top[1], 0.49, 0.025); says('7.8', 'about 23% when 40% are false', 'about 49%');
  const r = reader(V.findingsViz), g = (s, b, k, e) => String(r({ show: 'journals', real: s, hidden: b, analyses: k, 'real effects': e })); assert.match(g(0.4, 0, 1, 'curve'), /real ones follow the assumed curve, so it works/); assert.match(g(0.4, 0, 1, 'power'), /reports \*\*23%\*\*: too few.*\n.*80% power do not follow/); for (const s of [0, 0.01, 0.4, 0.95]) for (const b of [0, 1, 3]) for (const k of [1, 20]) clean(r({ real: s, hidden: b, analyses: k, 'real effects': 'power' }), [s, b, k].join());
});
test('7.8: first results that were not significant are counted openly', () => {
  const q = D.PAIRS.psychology.map(M.asPair), weak = q.filter((x) => !M.firstSignificant(x)); assert.equal(weak.length, 8); assert.equal(weak.filter(M.CRITERIA[1].test).length, 3); assert.equal(q.filter(M.CRITERIA[1].test).length, 24); assert.equal(D.PAIRS.social.map(M.asPair).filter((x) => !M.firstSignificant(x)).length, 0); says('7.8', 'Eight of the 73', 'three of the eight count among the 24');
  const r = reader(V.findingsViz); assert.match(String(r({ show: 'again', field: 'psychology', 'success means': 'significant' })), /In 8 of the 73 pairs.*3 of them are among the 24/); assert.doesNotMatch(String(r({ field: 'social' })), /first result was itself/); assert.ok(!M.CRITERIA.some((c) => /again/.test(c.label)));
});
