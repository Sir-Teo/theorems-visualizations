import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/soc/ch07b.model.shared.js'; import * as V from '../content/soc/ch07b.viz.js'; import * as D from '../content/soc/ch07b.data.shared.js'; import chapter from '../content/soc/ch07-b.js'; import syllabus from '../content/soc/syllabus.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} should say: ${p}`));

test('syllabus: number, kind, name and planned dependencies are kept', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7).items; for (const it of chapter.items) { const p = plan.find((x) => x.num === it.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); p.deps.forEach((d) => assert.ok(it.deps.includes(d))); }
});
test('7.4: the house', () => {
  // published example: 10 points move 50% to about 55%, 100 points to 82% (b = 100)
  near(M.push(0.5, 1, 10, 100), 0.548, 5e-4); near(M.push(0.5, 1, 100, 100), 0.816, 5e-4); const T = M.trade(0.5, 0.8, 100); near(T.shares, 138.63, 0.01); near(T.pay, 91.63, 0.01);
  for (const b of [20, 100, 200]) for (const [p0, p1] of [[0.5, 0.8], [0.3, 0.02], [0.98, 0.1]]) { // cost = area under the price curve, by the trapezium rule; buying no and selling yes are the same bet
    const q0 = M.sharesAt(p0, b), q1 = M.sharesAt(p1, b), n = 20000; let s = 0; for (let i = 0; i < n; i++) s += M.lmsrPrice(q0 + ((i + 0.5) * (q1 - q0)) / n, b); near((s * (q1 - q0)) / n, M.lmsrCost(q0, q1, b), 1e-5 * b); const t = M.trade(p0, p1, b); near(t.ifYes, (t.yes ? t.shares : 0) - t.pay, 1e-9 * b); near(t.ifNo, (t.yes ? 0 : t.shares) - t.pay, 1e-9 * b); assert.ok(t.pay > 0);
    for (const q of [0.1, 0.6]) { near(M.expectedGain(q, p0, p1, b), q * t.ifYes + (1 - q) * t.ifNo, 1e-9 * b); assert.ok(M.expectedGain(q, p0, q, b) >= M.expectedGain(q, p0, p1, b) - 1e-12); near(M.expectedGain(q, p0, q, b), b * M.divergence(q, p0), 1e-9 * b); }
    near(M.push(p0, 1, t.yes ? t.pay : 0, b), t.yes ? p1 : p0, 1e-9); }
  for (const p of [0.01, 0.5, 0.99]) { const L = M.houseLoss(p, 100); assert.ok(L.yes <= L.most && L.no <= L.most); const q = M.sharesAt(p, 100); near(L.yes, q - M.lmsrCost(0, q, 100), 1e-9); near(L.no, -M.lmsrCost(0, q, 100), 1e-9); }
});
test('7.4: the market that clears', () => {
  const u = { beliefs: Array.from({ length: 3001 }, (_, i) => 0.05 + (0.3 * (i + 0.5)) / 3001), wealth: Array(3001).fill(1 / 3001) }; [[0.5, 0.2137], [1, 0.2], [2, 0.1918], [5, 0.1865]].forEach(([g, p]) => near(M.clearing(u, g), p, 2e-4));
  for (const c of [M.crowd(0.2, 2, 0.7), M.crowd(0.9, 0.3, -1), M.crowd(0.5, 1, 0)]) { near(c.wealth.reduce((a, b) => a + b, 0), 1, 1e-12); near(M.clearing(c, 1), c.weighted, 1e-9, 'log price is the weighted mean'); for (const g of [0.5, 1, 5]) { const s = M.sides(c, M.clearing(c, g), g); near(s.buy, s.sell, 1e-6 * s.buy); } }
  for (const m of [0.05, 0.2, 0.5, 0.95]) for (const s of [0.1, 1, 2.5]) { const c = M.crowd(m, s, 0), p = M.clearing(c, 'purse'), [a, b] = M.priceBounds(c.mean); assert.ok(p > a - 0.01 && p < b + 0.01, 'Manski'); near(M.clearing(c, 1), c.mean, 1e-9); }
  for (const g of ['purse', 0.5, 5]) near(M.clearing(M.crowd(0.5, 1, 0), g), 0.5, 1e-6, 'balanced crowd'); assert.ok(M.clearing(M.crowd(0.2, 1, 0), 0.5) > M.crowd(0.2, 1, 0).mean && M.clearing(M.crowd(0.2, 1, 0), 5) < M.crowd(0.2, 1, 0).mean);
  // best demand by brute force: expected utility for gamma = 2 and 5
  for (const g of [0.5, 2, 5]) { const q = 0.7, p = 0.5, x0 = M.demand(q, p, g), U = (x) => (q * (1 + x * (1 - p)) ** (1 - g) + (1 - q) * (1 - x * p) ** (1 - g)) / (1 - g); assert.ok(U(x0) > U(x0 + 0.01) && U(x0) > U(x0 - 0.01)); }
});
test('7.4: the record', () => {
  const p = M.pooled(); assert.deepEqual([p.n, p.came, p.market, p.survey], [103, 50, 75, 68]); near(p.price, 0.627, 0.001); near(p.belief, 0.61, 0.001); near(M.gapTest(75, 68, 103), 0.29, 0.002); says('7.4', '75 times in 103', 'survey 68', 'p = 0.29', '63% expected, 49% came true', '0.384', '0.423', '74% of 964');
  near(M.twoSided(1.96), 0.05, 1e-4); near(M.twoSided(0), 1, 1e-6); assert.equal(M.constantCall(p).right, 53); assert.ok(M.gapTest(75, 68, 103, 3) > 0.05 && M.gapTest(75, 68, 103, 4) < 0.05);
  for (const [d, m, o] of [[100, 4, 0], [40, 6, 0.4], [0, 0, 0.8], [200, 8, 0.2]]) { const c = M.contest(d, m, o), r = M.rng(9), t = M.RACE.result, s = Math.sqrt(M.RACE.poll ** 2 + (m * m * d) / 100), e = o ? t * Math.sqrt((1 - o) / o) : 0; let a = 0, b = 0, ra = 0; const n = 60000; for (let i = 0; i < n; i++) { const x = t * M.gauss(r), poll = x + s * M.gauss(r), sig = o ? x + e * M.gauss(r) : 0, mk = c.a * poll + c.c * sig, k = c.k * poll; a += Math.abs(mk - x) < Math.abs(poll - x); b += Math.abs(mk - x) < Math.abs(k - x); ra += (poll - x) ** 2; } near(c.beatsRaw, a / n, 0.008); if (o) near(c.beatsCut, b / n, 0.008); else assert.equal(c.beatsCut, null); near(c.rawError, Math.sqrt(ra / n), 0.06); assert.ok(c.beatsRaw > 0.5); }
});
test('7.5: wealth is a posterior', () => {
  const y = Uint8Array.from([...Array(10).fill(1), ...Array(5).fill(0)]), Z = M.market(y); near(Z.price[15], 11 / 17, 1e-6, 'published run'); near(Z.regret[15], 1.232, 0.002);
  // step by step, trading each race
  const r = M.races(0.3, 400, 8, 200), A = M.market(r); let w = Array(100).fill(0.01), loss = 0; const own = Array(100).fill(0); for (let t = 0; t <= 400; t++) { const p = w.reduce((s, x, i) => s + x * M.BELIEFS[i], 0); near(A.price[t], p, 1e-9); near(A.wealth[t * 100 + 40], w[40], 1e-9); near(A.regret[t], loss - Math.min(...own), 1e-8); assert.ok(A.regret[t] <= Math.log(100) + 1e-9 && A.regret[t] >= -1e-9); if (t === 400) break; loss -= Math.log(r[t] ? p : 1 - p); w = w.map((x, i) => { const b = M.BELIEFS[i]; own[i] -= Math.log(r[t] ? b : 1 - b); return x * (r[t] ? b / p : (1 - b) / (1 - p)); }); }
  near(M.betaDensity(0, 0, 0.4), 1, 1e-12); let s = 0; for (let i = 0; i < 2000; i++) s += M.betaDensity(33, 60, (i + 0.5) / 2000) / 2000; near(s, 1, 1e-6);
});
test('7.5: the least wrong wins, slowly; spending turns it round', () => {
  near(M.divergence(0.6, 0.55), 0.00509, 1e-5); near(M.divergence(0.6, 0.7), 0.02258, 1e-5); near(Math.log(100) / (M.divergence(0.6, 0.7) - M.divergence(0.6, 0.55)), 263, 0.5); near(0.02258 - 0.00509, 0.0175, 1e-4); says('7.5', '263 races', '0.0175'); assert.ok(M.divergence(0.6, 0.5) < M.divergence(0.6, 0.7), 'equally far, but 50 wins');
  let lead = 0; for (let i = 0; i < 4000; i++) { const l = M.duel(0.6, 0.55, 0.7, 100, i + 1).at(-1)[1]; lead += l < 0; } near(M.upset(0.6, 0.55, 0.7, 100), lead / 4000, 0.025); assert.ok(M.upset(0.6, 0.55, 0.7, 100) > 0.25 && M.upset(0.6, 0.55, 0.7, 5000) < 1e-4); near(M.upset(0.6, 0.6, 0.6, 50), 0.5, 1e-9); near(M.upset(0.5, 0.4, 0.6, 300), 0.5, 1e-6);
  const c = -Math.log(1 - 0.03); assert.ok(M.divergence(0.6, 0.7) < c); assert.ok(M.upset(0.6, 0.6, 0.7, 5000, c) > 0.95); assert.ok(M.upset(0.6, 0.6, 0.7, 5000, -Math.log(1 - 0.005)) < 0.01);
});
test('7.6: the search, against a plain second version', () => {
  assert.equal(M.RULES.length, 1320); for (const gap of [1, 5]) { const V = M.landscape(gap, 3); assert.ok(V.every((x) => x >= 0 && x <= 100)); const plain = (h, p) => { let j = 0, f = 0; while (f < 3) { const q = (p + h[j]) % 2000; if (V[q] > V[p]) { p = q; f = 0; } else f++; j = (j + 1) % 3; } return p; }; for (const h of [M.RULES[0], M.RULES[777]]) for (let p = 0; p < 2000; p += 7) assert.equal(M.stop(V, ...h, p), plain(h, p));
    const T = M.randomTeam(4), stuck = (p) => T.every((h) => h.every((s) => V[(p + s) % 2000] <= V[p])); for (let p = 0; p < 2000; p += 31) { const trail = [], e = M.relay(V, T, p, trail); assert.ok(stuck(e)); assert.equal((p + trail.reduce((s, t) => s + t.step, 0)) % 2000, e); } }
  const d = M.diversity([[5, 6, 9], [9, 5, 6]]); assert.equal(d.place, 1); assert.equal(d.steps, 0); assert.equal(d.sets, 1); let place = 0; for (let i = 0; i < 300; i++) place += M.diversity(M.randomTeam(i)).place / 300; near(place, 11 / 12, 0.005, 'published expected diversity');
});
test('7.6: shipped averages follow from the model, and the text from them', () => {
  const run = (g, n) => { const out = [[], [], []]; for (let t = 1; t <= n; t++) { const A = M.landscape(g, 31000 + t), a = M.scorer(A), B = M.landscape(g, 61000 + t), b = M.scorer(B); a.run(); b.run(); const o = M.order(a.scores), R = M.teamScore(A, M.randomTeam(400 + t)); out[0].push(R - M.teamScore(A, M.bestTeam(o))); out[1].push(R - M.teamScore(A, M.bestTeam(o, true))); out[2].push(R - M.teamScore(A, M.bestTeam(M.order(b.scores)))); } return out; };
  for (const [g, n] of [[1, 12], [6, 12]]) run(g, n).forEach((x, i) => { const row = D.SWEEP[['same', 'sets', 'other'][i]][g - 1]; near(M.meanOf(x), row[1], (4 * row[2]) / Math.sqrt(n), `smoothness ${g}, team ${i}`); });
  for (const k of ['same', 'sets', 'other']) { assert.deepEqual(D.SWEEP[k].map((r) => r[0]), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); assert.ok(D.SWEEP[k][0][1] > 0 && D.SWEEP[k].slice(4).every((r) => r[1] < 0)); } near(D.SWEEP.same[0][1], 2.0, 0.05); near(D.SWEEP.sets[0][1], 0.5, 0.05); near(D.SWEEP.same[3][1], 0, 0.1); D.SWEEP.same.slice(4).forEach((r) => near(-r[1], 0.45, 0.16)); says('7.6', 'from 2.0 to 0.5 points', 'tie near smoothness 4', 'about half a point');
});
test('7.6: the theorem on four states', () => {
  const { fine, tie, twins } = M.EXAMPLES; [0.75, 0.6875, 0.6875].forEach((x, i) => near(M.solo(fine, i), x, 1e-12)); [5 / 6, 3 / 4, 3 / 4].forEach((x, i) => near(M.solo(tie, i), x, 1e-12)); near(M.solo(twins, 0), M.solo(twins, 1), 1e-12);
  const f = M.assumptions(fine), t = M.assumptions(tie), w = M.assumptions(twins); assert.ok(Object.values(f).every(Boolean)); assert.ok(t.neverWorse && t.difficult && t.someoneMoves && t.uniqueBest && !t.distinct && !t.someoneGains); assert.ok(w.distinct && w.neverWorse && w.someoneMoves && !w.uniqueBest);
  // random draws, by simulation
  for (const E of [fine, tie, twins]) for (const n of [1, 3, 6]) { const r = M.rng(5); let s = 0; const N = 30000; for (let i = 0; i < N; i++) { const team = [...new Set(Array.from({ length: n }, () => Math.floor(r() * 3)))]; s += E.value[M.teamPath(E, team, Math.floor(r() * 4)).end] / N; } near(M.drawnScore(E, n), s, 0.008); }
  assert.ok(M.drawnScore(fine, 40) > 0.999); for (let n = 1; n < 60; n++) { assert.ok(M.drawnScore(tie, n) < 5 / 6); assert.ok(M.drawnScore(twins, n) < 1); } near(M.setScore(twins, [0, 1]), 1, 1e-12); assert.ok(M.teamPath(tie, [0, 1, 2], 1).loop); assert.equal(M.teamPath(fine, [0, 1, 2], 0).end, 3);
  assert.equal(M.teamPath(tie, [], 1).end, 1);
});

/* ── the views, run without a browser ── */
function mount(view) {
  const ctl = {}, buttons = {}, shared = {}, stages = []; let draw, read, legend; const add = (l, x, o) => { assert.ok(!(l in ctl), l); const c = { value: x, el: {}, set(y) { this.value = y; } }; Object.defineProperty(c, 'go', { value: (y) => { c.value = y; o?.onChange?.(y); } }); return (ctl[l] = c); };
  const v = { M: { pow10Text: (k) => `10^${k}` }, invalidate() { v.dirty = true; }, onCleanup() {}, select: (l, _, x, o) => add(l, x, o), toggle: (l, x, o) => add(l, x, o), slider: (l, a, b, x, o) => add(l, x, o), button: (l, f) => { buttons[l] = f; return {}; }, shareState(k, o) { shared[k] = o; }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; },
    stage: (o) => { const s = { o, el: { style: {} }, view: [o.x, o.y], calls: [], X: (x) => 40 * x, Y: (y) => 300 - 250 * y, inv: (x, y) => [x / 40, (300 - y) / 250], clip: (f) => f(), handle: (x, y, h) => { const p = { x, y, set(a, b) { [p.x, p.y] = h.constrain(a, b); } }; s.h = p; return p; } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'setView') t.view = a; t.calls.push([k, ...a]); }) }); } };
  view(v);
  const look = () => {
    stages.forEach((s) => { s.calls = []; }); draw(); const r = read(); assert.ok(!/undefined|NaN|Infinity|null|−0(?![.\d])|−0\.0+(?!\d)/.test(r), r);
    const on = stages.filter((s) => s.el.style.display !== 'none'), used = new Set(on.some((s) => s.h?.visible) ? ['gold'] : []); for (const s of on) for (const [k, ...a] of s.calls) { const o = a.at(-1); if (o && typeof o === 'object' && !Array.isArray(o)) { if (o.color) used.add(o.color); if (typeof o.fill === 'string') used.add(o.fill); } if (k === 'dot') { const [x, y] = a, [X, Y] = s.view, e = 1e-6; assert.ok(x >= X[0] - e && x <= X[1] + e && y >= Y[0] - e && y <= Y[1] + e, `dot off "${s.o.title}": ${x}, ${y} in ${s.view} | ${r}`); } if (k === 'path') a[0].forEach((p) => assert.ok(p.every(Number.isFinite), s.o.title)); if (k === 'setView') assert.ok(a[0][1] > a[0][0] && a[1][1] > a[1][0]); }
    legend.forEach(([c, l]) => assert.ok(used.has(c), `legend without a mark: ${c} ${l} | ${r}`)); const shown = new Set(legend.map((x) => x[0])); used.forEach((c) => assert.ok(shown.has(c) || ['muted', 'grid', 'ink', 'red', 'green'].includes(c), `mark without a legend: ${c} | ${r}`)); return r;
  };
  return { v, ctl, buttons, shared, stages, look, legend: () => legend };
}
const product = (lists) => lists.reduce((a, l) => a.flatMap((x) => l.map((y) => [...x, y])), [[]]);
test('7.4 view: readouts, legends and marks at the ends of every slider', () => {
  const m = mount(V.marketViz), c = m.ctl, set = (o) => { for (const k in o) { assert.ok(c[k], k); c[k].go(o[k]); } };
  for (const [q, p, b] of product([[5, 50, 95], [2, 50, 98], [20, 200]])) { set({ 'depth of the market, b': b, 'your belief that it will happen (%)': q, 'push the price to (%)': p }); const r = m.look(); if (p === 50) assert.match(r, /nothing to trade/); assert.match(r, /never lose more than/); m.buttons.Trade(); m.look(); m.buttons['Ten visitors trade'](); m.look(); }
  for (let i = 0; i < 30; i++) m.buttons['Ten visitors trade'](); assert.match(m.look(), /closed after 200/); assert.equal(m.shared.trades.get().trades.length, 200); assert.ok(JSON.stringify(m.shared.trades.get()).length < 9000); assert.ok(m.shared.trades.validate(m.shared.trades.get())); assert.ok(!m.shared.trades.validate({ trades: [[2, 0]] }));
  m.buttons['Start again'](); set({ 'depth of the market, b': 100, 'your belief that it will happen (%)': 70, 'push the price to (%)': 80 }); assert.match(m.look(), /buy 139 yes-shares for 91\.6/); m.buttons.Trade(); assert.match(m.look(), /loses 47\.0 if it happens and gains 91\.6 if not/);
  set({ show: 'clear' }); for (const [q, s, t, a] of product([[5, 20, 50, 95], [0.1, 1, 2.5], [-1, 0, 0.1, 1], ['purse', 'bold', 'log', 'wary']])) { set({ 'belief of the middle trader (%)': q, 'spread of the beliefs': s, 'the rich believe it more (−: less)': t, 'attitude to risk': a }); const r = m.look(); if (a === 'log' && t === 0) assert.match(r, /exactly the mean/); }
  set({ show: 'record' }); for (const [p, k] of product([['all', 'rpp', 'eerp', 'ml2', 'ssrp'], [1, 5, 10]])) { set({ project: p, 'same hit rates, but this many times the findings': k }); const r = m.look(); if (p === 'eerp' || p === 'ssrp') assert.match(r, /no gap to test/); }
  set({ record: 'polls' }); for (const [d, w, o] of product([[0, 5, 200], [0, 4, 8], [0, 5, 80]])) { set({ 'days before the election': d, 'typical change of opinion in 100 days (points)': w, 'result the market can foresee without polls (%)': o }); for (let i = 0; i < 4; i++) { m.look(); m.buttons['Another race'](); } }
});
test('7.5 view: the same, and no verdict that contradicts itself', () => {
  const m = mount(V.wealthViz), c = m.ctl, set = (o) => { for (const k in o) { assert.ok(c[k], k); c[k].go(o[k]); } }, T = 'true chance of horse A (%)', A = 'belief of Blue (%)', B = 'belief of Orange (%)', N = 'length of the season (races)', S = 'Blue spends after each race (% of wealth)';
  for (const [q, t, w] of product([[5, 50, 95], [0, 1, 2, 200, 201, 400], [true, false]])) { set({ [T]: q, 'races run': t, 'swap the horses’ chances after race 200': w }); assert.match(m.look(), /never more than ln 100 = 4\.61/); }
  set({ show: 'two' }); for (const [q, a, b, n] of product([[5, 50, 60, 95], [5, 50, 55, 95], [5, 45, 70, 95], [20, 400, 5000]])) { set({ [T]: q, [A]: a, [B]: b, [N]: n }); const r = m.look(), da = M.divergence(q / 100, a / 100), db = M.divergence(q / 100, b / 100); if (a === b) assert.match(r, /stay equal/); else if (Math.abs(da - db) < 1e-9) assert.match(r, /neither wins/); else assert.match(r, new RegExp(`\\*\\*${da < db ? 'Blue' : 'Orange'}\\*\\* gets it all`)); }
  set({ show: 'spend' }); for (const [q, b, s, n] of product([[5, 60, 95], [5, 60, 70, 95], [0, 0.5, 2.25, 3], [20, 5000]])) { set({ [T]: q, [B]: b, [S]: s, [N]: n }); m.look(); } set({ [T]: 60, [B]: 70, [S]: 2.25, [N]: 400 }); assert.match(m.look(), /\*\*Orange\*\* gets all.*price goes to 70%, though the true chance is 60%/s); set({ [S]: 2.2 }); assert.match(m.look(), /\*\*Blue\*\* gets all.*60%, the true chance/s);
  const h = m.stages.find((s) => s.h).h; h.x = 30; h.y = 1; h.dragging = false; h.onDrag(); assert.equal(c[B].value, 70, 'a restored handle changes nothing'); h.dragging = true; h.onDrag(); assert.equal(c[B].value, 30); assert.equal(c[S].value, 1);
});
test('7.6 view: three modes, and scoring in slices', async () => {
  const m = mount(V.teamsViz), c = m.ctl, set = (o) => { for (const k in o) { assert.ok(c[k], k); c[k].go(o[k]); } }, G = 'smoothness: mean distance between random heights'; const wait = async () => { m.v.dirty = false; m.stages.forEach((s) => { s.calls = []; }); try { m.look(); } catch (e) { if (!/legend without a mark/.test(e.message)) throw e; } for (let i = 0; i < 400 && !m.v.dirty; i++) await new Promise((r) => setTimeout(r, 5)); let r; for (let i = 0; i < 400; i++) { try { r = m.look(); if (!/^Scoring/.test(r)) return r; } catch (e) { if (!/legend without a mark/.test(e.message)) throw e; } await new Promise((q) => setTimeout(q, 5)); } throw new Error('never ready'); };
  for (const g of [1, 4, 10]) for (const p of ['same', 'sets', 'other']) { set({ [G]: g, 'blue team': p }); const r = await wait(); assert.match(r, /random team \*\*[\d.]+\*\*/); if (p === 'sets') assert.match(r, /has 10 sets/); for (const s of [1, 341, 1990, 2000]) { set({ 'start at point': s }); m.look(); } }
  set({ show: 'expert' }); for (const g of [1, 2]) { set({ [G]: g }); const r = await wait(); assert.match(r, g === 1 ? /mostly luck/ : /carries over/); }
  set({ show: 'proof' }); const on = [1, 2, 3].map((i) => `agent ${i} in the team`); for (const [e, s, n, a, b, d] of product([['fine', 'tie', 'twins'], [0, 1, 2, 3], [1, 2, 30], [true, false], [true, false], [true, false]])) { set({ example: e, 'start in state': s, 'agents drawn at random': n, [on[0]]: a, [on[1]]: b, [on[2]]: d }); const r = m.look(); if (e === 'tie') assert.match(r, /no size helps/); if (!a && !b && !d) assert.match(r, /empty/); }
});

/* ── faults found in review ── */
const setter = (m) => (o) => { for (const k in o) { assert.ok(m.ctl[k], k); m.ctl[k].go(o[k]); } };
test('7.4: how much discounting pays depends on how opinion moves', () => {
  // the view: swings die out. The other story: opinion wanders forward to the result, whose spread stays 4 points.
  const forward = (d, move) => { const swing = (move * move * d) / 100, now = M.RACE.result ** 2 - swing, n2 = M.RACE.poll ** 2, k = now / (now + n2), r = M.rng(11); let c = 0; const N = 60000; for (let i = 0; i < N; i++) { const o = Math.sqrt(now) * M.gauss(r), x = o + Math.sqrt(swing) * M.gauss(r), poll = o + M.RACE.poll * M.gauss(r); c += Math.abs(k * poll - x) < Math.abs(poll - x); } return c / N; };
  for (const [d, m] of [[0, 4], [100, 1], [50, 2], [200, 2], [100, 3], [170, 3], [50, 4], [100, 4]]) { const f = forward(d, m); assert.ok(f > 0.532 && f < 0.57, `${d} days, ${m} points: ${f}`); assert.ok(M.contest(d, m, 0).beatsRaw > f - 0.008); }
  assert.ok(M.contest(100, 4, 0).beatsRaw > 0.65); says('7.4', 'swings of opinion die out', '54 to 56% of races');
  const m = mount(V.marketViz); setter(m)({ show: 'record', record: 'polls' }); assert.match(m.look(), /where swings of opinion die out/);
});
test('7.4 view: "exactly the mean" only where it is proved', () => {
  const m = mount(V.marketViz), set = setter(m); set({ show: 'clear' });
  for (const [q, s, t, a] of product([[5, 8, 20, 49, 50, 51, 95], [0.1, 0.2, 0.3, 1, 2.5], [-0.1, 0, 0.1], ['purse', 'bold', 'log', 'wary']])) {
    set({ 'belief of the middle trader (%)': q, 'spread of the beliefs': s, 'the rich believe it more (−: less)': t, 'attitude to risk': a }); const r = m.look(), exact = t === 0 && (a === 'log' || q === 50); assert.equal(/exactly the mean/.test(r), exact, r);
    if (exact) assert.equal(r.match(/Mean belief ([\d.]+)%/)[1], r.match(/clears at \*\*([\d.]+)%/)[1], r); if (q !== 50) assert.ok(!/away from 50%/.test(r), r); if (/visible difference\. Spread/.test(r)) assert.ok(s < 2.5, r);
  }
});
test('7.4 view: three verdicts on the gap, and small trades', () => {
  const m = mount(V.marketViz), set = setter(m); set({ show: 'record' });
  for (const [p, k] of product([['all', 'rpp', 'ml2'], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]])) { set({ project: p, 'same hit rates, but this many times the findings': k }); const r = m.look(), P = p === 'all' ? M.pooled() : D.PROJECTS.find((x) => x.key === p), pv = M.gapTest(P.market, P.survey, P.n, k); assert.match(r, pv < 0.05 ? /count as a clear/ : pv < 0.15 ? /suggestive/ : /easily/); }
  const q = 'your belief that it will happen (%)', to = 'push the price to (%)', b = 'depth of the market, b'; set({ show: 'trade', [b]: 20, [q]: 70, [to]: 51 }); assert.match(m.look(), /50% → 51%: you buy 0\.80 yes-shares for 0\.40/);
  for (const [depth, own, rounds] of product([[20, 100, 200], [5, 68, 70, 95], [1, 2, 3]])) { m.buttons['Start again'](); set({ [b]: depth, [q]: own }); for (let i = 0; i < rounds; i++) m.buttons['Ten visitors trade'](); for (let x = 2; x <= 98; x++) { set({ [to]: x }); const r = m.look(), z = r.match(/Price (\S+) → (\S+):/); if (z) assert.notEqual(z[1], z[2], r); else { assert.match(r, /nothing to trade/); const n = m.shared.trades.get().trades.length; m.buttons.Trade(); assert.equal(m.shared.trades.get().trades.length, n); } assert.ok(!/\b0\.0+ (on|yes|no)|(?<![\d.])[+−]?0\.0+\*\*|buy 0(\.0+)? /.test(r), r); } }
});
test('7.5 view: the swap, and costs that print alike', () => {
  const m = mount(V.wealthViz), set = setter(m), T = 'true chance of horse A (%)', swap = 'swap the horses’ chances after race 200'; for (const [q, t] of product([[5, 50, 60, 95], [150, 200, 201, 300, 400]])) { set({ [T]: q, 'races run': t, [swap]: true }); const r = m.look(); assert.ok(!/were right/.test(r)); assert.equal(/turns slowly/.test(r), t > 200 && q !== 50); }
  set({ show: 'spend', [swap]: false, 'length of the season (races)': 400 }); for (const [q, b, s] of [[5, 8, 0.7], [5, 12, 2.85]]) { set({ [T]: q, 'belief of Orange (%)': b, 'Blue spends after each race (% of wealth)': s }); const r = m.look(), [x, y] = [r.match(/on average, ([\d.]+)%/)[1], r.match(/spending costs ([\d.]+)%/)[1]]; assert.notEqual(x, y); assert.ok(r.includes(`**${Number(x) > Number(y) ? 'Blue' : 'Orange'}** gets all`), r); }
  let close = 0; for (let q = 5; q <= 95; q += 5) for (let b = 5; b <= 95; b++) { const l = 100 * (1 - Math.exp(-M.divergence(q / 100, b / 100))), s = Math.round(20 * l) / 20; if (s > 3 || l.toFixed(2) !== s.toFixed(2) || b === q) continue; close++; set({ [T]: q, 'belief of Orange (%)': b, 'Blue spends after each race (% of wealth)': s }); const r = m.look(); assert.notEqual(r.match(/on average, ([\d.]+)%/)[1], r.match(/spending costs ([\d.]+)%/)[1], r); } assert.ok(close > 40, `${close}`);
  set({ show: 'two' }); for (let q = 11; q < 50; q++) { set({ [T]: q, 'belief of Blue (%)': q - 1, 'belief of Orange (%)': q + 1 }); const z = m.look().match(/relative entropy ([\d.]+) thousandths.*?: ([\d.]+)\.\n/s); assert.notEqual(z[1], z[2]); }
});
test('7.6: the statement does not assert the printed theorem as true', () => {
  const s = chapter.items.find((i) => i.num === '7.6').statement; for (const p of ['The claim: almost surely', 'can fail when two states are equally good', 'finitely many states', 'positive chance']) assert.ok(s.includes(p), p);
  for (let n = 1; n <= 30; n++) near(M.drawnScore(M.EXAMPLES.tie, n), 7 / 9, 1e-12); near(M.solo(M.EXAMPLES.tie, 0), 5 / 6, 1e-12);
});
