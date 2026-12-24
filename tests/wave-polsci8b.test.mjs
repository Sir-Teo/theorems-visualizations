import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/polsci/ch08b.model.shared.js';
import part from '../content/polsci/ch08-b.js';

const { CENSUS: C, sum } = M, TOTAL = { 1820: 8972396, 1900: 74562608, 2020: 331108434 };
const at = (c, name) => c.names.indexOf(name), text = JSON.stringify(part.items.map(({ viz, ...rest }) => rest));
/** Slow independent rule: one seat at a time, compared with exact fractions. */
const SQ = { jefferson: (a) => [(a + 1n) ** 2n, 1n], webster: (a) => [(2n * a + 1n) ** 2n, 4n], hill: (a) => [a * (a + 1n), 1n], dean: (a) => [(2n * a * (a + 1n)) ** 2n, (2n * a + 1n) ** 2n], adams: (a) => [a * a, 1n] };
function slow(p, h, rule, min) { const a = p.map(() => min); const wins = (i, j) => { const [n, m] = SQ[rule](BigInt(a[i])), [k, l] = SQ[rule](BigInt(a[j])); if (!n || !k) return !n && !k ? p[i] > p[j] : !n; return BigInt(p[i]) ** 2n * m * k > BigInt(p[j]) ** 2n * l * n; }; for (let n = sum(a); n < h; n++) { let b = 0; for (let i = 1; i < p.length; i++) if (wins(i, b)) b = i; a[b]++; } return a; }

test('the shipped tables add up to the printed totals', () => {
  for (const [y, P] of Object.entries(TOTAL)) assert.equal(sum(C[y].p), P);
  for (const c of Object.values(C)) { assert.equal(sum(c.law), c.house); assert.ok(c.p.every((x, i) => !i || x <= c.p[i - 1])); assert.ok(c.names.every((n) => M.CODE[n])); }
  assert.deepEqual([1820, 1890, 1900, 1940, 2020].map((y) => C[y].p.length), [24, 44, 45, 48, 50]); assert.equal(M.OKLAHOMA.territories1900, 733071);
});
test('divisor rules agree with a slow exact count, and their divisors give the seats back', () => {
  for (const [y, h] of [[1820, 165], [1820, 213], [1900, 391], [1940, 435], [2020, 435]]) for (const rule of Object.keys(SQ)) for (const min of [0, 1]) {
    const z = M.divisor(C[y].p, h, rule, min); assert.deepEqual(z.a, slow(C[y].p, h, rule, min), `${y} ${rule}`); assert.ok(z.lo < z.hi);
    if (!min) { const x = (z.lo + z.hi) / 2; assert.deepEqual(C[y].p.map((p) => M.roundAt(rule, p, x)), z.a); }
  }
  const J = M.divisor(C[1820].p, 213, 'jefferson'); assert.deepEqual(J.a, C[1820].law); assert.equal(J.lo, 39773); assert.ok(Math.abs(J.hi - 40161) < 1e-6);
  for (const y of [1940, 2020]) assert.deepEqual(M.divisor(C[y].p, 435, 'hill', 1).a, C[y].law);
  assert.deepEqual([45000, 42124, 40161, 40000, 39000].map((x) => ['jefferson', 'webster', 'adams'].map((r) => sum(C[1820].p.map((p) => M.roundAt(r, p, x))))), [[188, 198, 212], [200, 212, 224], [213, 224, 236], [213, 225, 237], [220, 229, 244]]);
  const w = M.divisor(C[1820].p, 213, 'webster'), a = M.divisor(C[1820].p, 213, 'adams'); assert.deepEqual([w.lo, w.hi, a.lo, a.hi].map(Math.round), [42029, 42116, 44726, 44765]); assert.ok(J.hi < w.lo && w.hi < a.lo);
});
test('8.4: reversals under Hamilton only', () => {
  const p0 = [73, 23, 4].map((x) => 200 * x), p1 = [73 * 200, M.grown(23, 50), M.grown(4, 90)], a = M.hamilton(p0, 10).a, b = M.hamilton(p1, 10).a; assert.deepEqual([a, b], [[7, 2, 1], [7, 3, 0]]); assert.deepEqual(M.reversals(p0, a, p1, b), [[2, 1]]);
  for (const base of [[73, 23, 4], [53, 43, 4], [82, 13, 5]]) for (let h = 5; h <= 30; h++) { for (const r of ['webster', 'hill']) assert.ok(!M.growthMap(base, h, r, -40, 160).includes(2)); if (h === 10) assert.ok(M.growthMap(base, h, 'hamilton', -40, 160).includes(2)); }
  // the fast map says the same as the general functions
  for (const r of ['hamilton', 'webster', 'hill']) { const m = M.growthMap([53, 43, 4], 11, r, -40, 160), q0 = [53, 43, 4].map((x) => 200 * x), s0 = M.seatsOf(q0, 11, r); for (let k = 0; k < 201 * 201; k += 97) { const q = [q0[0], M.grown(43, (k % 201) - 40), M.grown(4, Math.floor(k / 201) - 40)], s = M.seatsOf(q, 11, r), v = s.tie ? -1 : M.reversals(q0, s0.a, q, s.a).length ? 2 : s.a.some((x, i) => x !== s0.a[i]) ? 1 : 0; assert.equal(m[k], v, `${r} ${k}`); } }
  const c = C[1900], V = at(c, 'Virginia'), E = at(c, 'Maine'), seats = (t, r) => M.seatsOf(M.projected(t), 386, r, 1).a; assert.equal((100 * (M.RATE[V] - 1)).toFixed(2), '1.14'); assert.equal((100 * (M.RATE[E] - 1)).toFixed(2), '0.49');
  assert.deepEqual([0, 1, 2, 3].map((t) => { const a = seats(t, 'hamilton'); return [a[V], a[E]]; }), [[10, 3], [9, 4], [9, 4], [9, 3]]);
  for (let h = 350; h <= 400; h++) for (let t = 1; t <= 10; t++) for (const r of ['webster', 'hill']) assert.equal(M.reversals(c.p, M.seatsOf(c.p, h, r, 1).a, M.projected(t), M.seatsOf(M.projected(t), h, r, 1).a).length, 0);
});
test('8.5: a newcomer moves old seats under Hamilton only', () => {
  const toy = [670, 280, 50], z = M.join(toy, 8, 90, 1, 'hamilton'); assert.deepEqual([z.before, z.after, z.got, z.kind], [[5, 2, 1], [6, 2, 0], 1, 'moved']);
  for (const r of ['webster', 'hill']) { for (let q = 10; q <= 600; q++) for (let m = 1; m <= 6; m++) assert.notEqual(M.join(toy, 8, q, m, r).kind, 'moved'); for (let q = 5e5; q <= 1.6e6; q += 9973) for (let m = 2; m <= 9; m++) assert.notEqual(M.join(C[1900].p, 386, q, m, r, 1).kind, 'moved'); }
  const c = C[1900], N = at(c, 'New York'), E = at(c, 'Maine'), go = (q, m) => M.join(c.p, 386, q, m, 'hamilton', 1), only = (j) => j.kind === 'moved' && j.moved[N] === -1 && j.moved[E] === 1 && j.moved.filter(Boolean).length === 2;
  assert.ok([990000, 1000000, 1078000].every((q) => only(go(q, 5)))); assert.ok(!only(go(989000, 5)) && !only(go(1079000, 5))); assert.equal(go(733071, 4).kind, 'same'); assert.ok(only(go(1414177, 7)));
  assert.equal(M.fairSeats(c.p, 386, 1414177), 7); assert.equal(M.fairSeats(c.p, 386, 733071), 4); assert.equal(M.fairShare(c.p, 386, 1414177).toFixed(2), '7.32'); assert.equal(M.fairShare(c.p, 386, 733071).toFixed(2), '3.80');
});
test('8.6: each rule is best for its own goal, by full search on small cases and by transfers in 1820', () => {
  const p = [27, 14, 9, 5];
  for (const h of [6, 9, 13]) { const best = { jefferson: Infinity, webster: Infinity, adams: Infinity }; for (let a = 1; a < h; a++) for (let b = 1; a + b < h; b++) for (let c = 1; a + b + c < h; c++) for (const g in best) best[g] = Math.min(best[g], M.GOALS[g](p, [a, b, c, h - a - b - c])); for (const g in best) assert.ok(M.GOALS[g](p, M.divisor(p, h, g, 1).a) <= best[g] * (1 + 1e-12), `${g} ${h}`); }
  for (let h = 165; h <= 265; h += 1) for (const g of ['jefferson', 'webster', 'adams']) { const own = M.divisor(C[1820].p, h, g, 1).a; assert.ok(M.transfers(C[1820].p, own, g).every((t) => t.d >= 0)); for (const r of ['jefferson', 'webster', 'adams']) { const w = M.walk(C[1820].p, M.divisor(C[1820].p, h, r, 1).a, g); assert.ok(w.length < 60); assert.ok(M.GOALS[g](C[1820].p, w.at(-1).a) <= M.GOALS[g](C[1820].p, own) * (1 + 1e-9)); } }
});
test('8.7: priorities of 2020 and 1940, and the pair tests', () => {
  const c = C[2020], L = M.priorityList(c.p, 'hill', 51, 445), row = (n) => { const z = L[n - 51]; return [c.names[z.i], z.seat, z.value.toFixed(1)]; };
  assert.deepEqual([51, 52, 53, 54].map((n) => [c.names[L[n - 51].i], Math.round(L[n - 51].value)]), [['California', 27984993], ['Texas', 20635702], ['California', 16157143], ['Florida', 15252666]]);
  assert.deepEqual([435, 436, 437, 438].map(row), [['Minnesota', 8, '762997.7'], ['New York', 27, '762994.4'], ['Ohio', 16, '762257.9'], ['Texas', 39, '758071.5']]); assert.equal(M.peopleNeeded(c.p, 435, 'hill', at(c, 'New York'), 1, 1e5), 89);
  const d = M.divisor(c.p, 435, 'webster', 1).a.flatMap((s, i) => (s === c.law[i] ? [] : [`${c.names[i]} ${s - c.law[i]}`])).sort(); assert.deepEqual(d, ['Montana -1', 'New York 1', 'Ohio 1', 'Rhode Island -1']);
  const f = C[1940], w = M.divisor(f.p, 435, 'webster', 1).a; assert.deepEqual(w.flatMap((s, i) => (s === f.law[i] ? [] : [[f.names[i], s]])), [['Michigan', 18], ['Arkansas', 6]]);
  const A = 1949387, B = 5256106, q = M.MEASURES; assert.equal((100 * q.relative(A, 6, B, 18)).toFixed(2), '11.26'); assert.equal((100 * q.relative(A, 7, B, 17)).toFixed(2), '11.02'); assert.ok(q.size(A, 7, B, 17) < q.size(A, 6, B, 18) && q.share(A, 7, B, 17) > q.share(A, 6, B, 18));
  for (const y of [1820, 1900, 1940, 2020]) for (const [rule, k] of [['dean', 'size'], ['hill', 'relative'], ['webster', 'share']]) { const a = M.divisor(C[y].p, C[y].house, rule, 1).a, g = q[k], P = C[y].p; a.forEach((x, i) => x > 1 && a.forEach((z, j) => { if (i !== j) assert.ok(g(P[i], x - 1, P[j], z + 1) >= g(P[i], x, P[j], z) * (1 - 1e-12)); })); }
});

/** A page without a browser: checks every number drawn and lets the test read the text. */
function page(viz) {
  const ctl = {}, shared = {}; let draw, read, legend; const put = (label, c) => { let k = label; while (ctl[k]) k += "'"; return (ctl[k] = c); }, c = (label, value, o = {}) => put(label, { value, el: {}, ...o, set(x) { this.value = x; } });
  const stage = (o) => { const s = { o, el: { style: {} }, handles: [], canvas: { style: {}, addEventListener() {} }, bounds: { x: o.x, y: o.y }, X: (x) => 100 * x, Y: (y) => -100 * y, setView(x, y) { assert.ok(x[1] > x[0] && y[1] > y[0], o.title); s.bounds = { x, y }; }, handle: (x, y) => { const h = { x, y, set(a, b) { h.x = a; h.y = b; } }; s.handles.push(h); return h; }, fn(f) { for (let i = 0; i <= 20; i++) assert.ok(Number.isFinite(f(s.bounds.x[0] + (i / 20) * (s.bounds.x[1] - s.bounds.x[0])))); }, raster(f) { for (let i = 0; i < 100; i++) f(s.bounds.x[0] + ((i % 10) / 9) * (s.bounds.x[1] - s.bounds.x[0]), s.bounds.y[0] + (Math.floor(i / 10) / 9) * (s.bounds.y[1] - s.bounds.y[0])); }, dot(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y), o.title); if (s.el.style.display !== 'none') assert.ok(x >= s.bounds.x[0] - 1e-9 && x <= s.bounds.x[1] + 1e-9 && y >= s.bounds.y[0] - 1e-9 && y <= s.bounds.y[1] + 1e-9, `${o.title}: point ${x}, ${y} outside ${JSON.stringify(s.bounds)}`); } }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { for (const z of a.flat(3)) if (typeof z === 'number') assert.ok(Number.isFinite(z), `${String(k)} in ${o.title}`); else if (typeof z === 'string') assert.ok(!/NaN|undefined|Infinity/.test(z), z); }) }); };
  viz({ stage, select: (l, opts, x, o = {}) => { const z = c(l, x, o); z.opts = opts.map((q) => q.value ?? q); return z; }, slider: (l, a, b, x, o = {}) => c(l, x, { a, b, ...o }), toggle: (l, x) => c(l, x), button: (l, f) => put(l, { press: f, el: {} }), shareState(k, a) { shared[k] = a; }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, color: () => '#000', rgb: () => [1, 2, 3], ramp: () => [1, 2, 3], onCleanup() {} });
  const out = () => { draw(); const s = read(); assert.ok(s && !/NaN|undefined|Infinity|null/.test(s), s); const plain = s.replace(/\*\*/g, ''); assert.ok(plain.length <= 330 && s.split('\n').length <= 3, `${plain.length}: ${s}`); for (const [, l] of legend) assert.ok(l && !/undefined/.test(l)); return plain; };
  return { ctl, shared, out, legend: () => legend, press: (l) => { ctl[l].press(); return out(); }, set: (o) => { for (const [k, x] of Object.entries(o)) { ctl[k].value = x; ctl[k].onChange?.(x); } return out(); } };
}
const [growth, join, line, hill] = part.items.map((i) => i.viz);
test('8.4 page: the text is true at awkward settings', () => {
  const p = page(growth); assert.match(p.out(), /7, 2, 1 at the start, 7, 3, 0 after.*\nReversal: state 3 \(\+45\.0%\) loses a seat while state 2 \(\+25\.0%\) gains one/s); assert.match(p.set({ rule: 'webster' }), /No pair of growth rates/);
  for (const r of p.ctl.rule.opts) for (const s of ['a', 'b', 'c']) for (const h of [5, 10, 30]) for (const [x, y] of [[-20, -20], [80, 80], [0, 0], [-20, 80], [80, -20], [10.5, 40]]) { const t = p.set({ rule: r, 'people at the start (thousands)': s, seats: h, 'growth of state 2 (%)': x, 'growth of state 3 (%)': y }); if (x === 0 && y === 0 && !/draw/.test(t)) assert.match(t, /No seat moved/); if (r !== 'hamilton') assert.doesNotMatch(t, /Reversal/); }
  p.set({ show: 'years', rule: 'hamilton' }); assert.match(p.out(), /1901, projected.*Virginia 9 \(10 in 1900\), Maine 4 \(3\)\.\nOne reversal: Virginia grew faster \(1\.14% a year\) and loses; Maine \(0\.49%\) gains/s);
  for (const r of p.ctl.rule.opts) for (const h of [350, 371, 386, 400]) for (let y = 1900; y <= 1910; y++) { const t = p.set({ rule: r, 'seats in the House': h, year: y }); if (r !== 'hamilton') assert.doesNotMatch(t, /(One|\d+) reversals?:/); if (y === 1900) assert.match(t, /Move the year/); }
  // no state moves by more than three seats, so names fit the right plot
  for (const r of p.ctl.rule.opts) for (let h = 350; h <= 400; h++) { const a = M.seatsOf(C[1900].p, h, r, 1).a; for (let t = 1; t <= 10; t++) assert.ok(M.seatsOf(M.projected(t), h, r, 1).a.every((x, i) => Math.abs(x - a[i]) <= 3)); }
  p.set({ show: 'map', rule: 'hamilton', seats: 10, 'people at the start (thousands)': 'a' }); assert.ok(p.legend().some((l) => /at least as fast/.test(l[1])));
});
test('8.5 page: the paradox is named only when the newcomer gets the added seats', () => {
  const p = page(join); assert.match(p.out(), /Fair share 0\.72; 1 seat added: 8 → 9.*New states paradox: the newcomer takes just the added seats, yet State 3 loses, State 1 gains/s);
  for (const mode of ['toy', 'okla']) for (const r of p.ctl.rule.opts) for (const own of ['fair', 'own']) for (const [a, b, m, n] of [[1, 5e5, 1, 2], [60, 1.6e6, 6, 9], [9, 1e6, 6, 2], [24.9, 1414177, 1, 9]]) { const t = p.set({ show: mode, rule: r, 'seats added to the house': own, "seats added to the house'": own, 'people in the new state (thousands)': a, 'assumed people in Oklahoma': b, 'seats added': m, "seats added'": n }); if (r !== 'hamilton') assert.doesNotMatch(t, /paradox/); }
  p.set({ show: 'okla', rule: 'hamilton', 'seats added to the house': 'own', "seats added to the house'": 'fair' }); assert.match(p.press('a round million'), /New York loses, Maine gains/); assert.match(p.press('1907: 1,414,177'), /7 seats added.*New York loses, Maine gains/s); assert.match(p.press('1900: 733,071'), /All old states keep/);
});
test('8.6 page: totals, intervals, ties and transfers', () => {
  const p = page(line); assert.match(p.out(), /Jefferson, divisor 42,124: 200 seats, 13 too few.*39,773 to 40,161/s); assert.match(p.press('find a divisor that fits'), /just the 213 wanted/); assert.match(p.set({ 'divisor (people per seat)': 40000 }), /213 seats, just/);
  for (const r of p.ctl.rule.opts) for (const h of [165, 213, 265]) for (const x of [30000, 60000, 40161]) { const t = p.set({ rule: r, 'seats wanted': h, 'divisor (people per seat)': x }); assert.doesNotMatch(t, /No divisor/); assert.match(p.press('find a divisor that fits'), /just the/); assert.ok(p.ctl['find a divisor that fits'].el.hidden || p.ctl['find a divisor that fits'].hidden); }
  p.set({ states: 'twins' }); const none = []; for (const r of p.ctl.rule.opts) for (let h = 7; h <= 24; h++) { const t = p.set({ rule: r, "seats wanted'": h }); if (/No divisor/.test(t)) { none.push([r, h]); assert.match(t, /B and C cross together/); } else { p.press('find a divisor that fits'); assert.match(p.press('find a divisor that fits'), /just the/, `${r} ${h}`); } } for (const q of ['jefferson,10', 'webster,11', 'adams,12']) assert.ok(none.some((z) => z.join() === q), q);
  p.set({ show: 'goal', rule: 'jefferson', 'seats wanted': 213, goal: 'webster' }); for (let i = 0; i < 4; i++) p.press('make the best transfer'); assert.match(p.out(), /after 4 transfers.*This is Webster’s allotment/s); const saved = p.shared['transfers made'].get(); assert.ok(p.shared['transfers made'].validate(saved));
  const q = page(line); q.set({ show: 'goal' }); q.shared['transfers made'].set(saved); assert.equal(q.out(), p.out()); assert.match(p.set({ rule: 'adams' }), /^Adams, 213 seats\. /);
  for (const r of p.ctl.rule.opts) for (const g of p.ctl.goal.opts) for (let h = 165; h <= 265; h++) p.set({ rule: r, goal: g, 'seats wanted': h }); // every dot stays on the chart
  for (const r of p.ctl.rule.opts) for (const g of p.ctl.goal.opts) for (const h of [165, 200, 265]) { p.set({ rule: r, goal: g, 'seats wanted': h }); for (let i = 0; i < 20; i++) p.press('make the best transfer'); assert.match(p.out(), /No single transfer improves/); }
});
test('8.7 page: queue, pair and table', () => {
  const p = page(hill); assert.match(p.out(), /seat 435 goes to Minnesota \(its 8th\), priority 762,997\.7\. Next in line: New York \(27th\), 762,994\.4.*26 seats\. All states as in/s); assert.match(p.press('just enough to win a seat'), /goes to New York \(its 27th\).*27 seats, not 26/s); assert.equal(p.ctl['change (people)'].value, 89);
  for (const y of ['2020', '1940']) for (const r of p.ctl.rule.opts) for (const s of [0, 1, 2, 3]) for (const d of [-1e5, 0, 1e5]) { p.set({ census: y, rule: r, 'change the people of': p.ctl['change the people of'].opts[s], "change the people of'": ['Arkansas', 'Michigan'][s % 2], 'change (people)': d }); for (const b of ['just enough to win a seat', 'just enough to lose a seat']) if (!p.ctl[b].hidden && !p.ctl[b].el.hidden) assert.match(p.press(b), /, not \d+/); }
  p.set({ show: 'pair' }); assert.match(p.out(), /32,892 against 30,699; relative difference 11\.26% against 11\.02%; seats per million people 0\.347 against 0\.357\.\n7 and 17 wins by people per seat and relative difference; 6 and 18 by seats per person/); assert.match(p.set({ 'people in Arkansas': 19e5 }), /All three measures choose 6 and 18/); assert.match(p.set({ 'people in Arkansas': 2e6 }), /All three measures choose 7 and 17/);
  p.set({ show: 'all' }); for (const y of ['1820', '1900', '1940', '2020']) for (const r of p.ctl.rule.opts) { const t = p.set({ "census'": y, rule: r }); assert.equal(/By each of the three/.test(t), r === 'adams' || r === 'jefferson'); }
});
test('numbers quoted in the text', () => { for (const s of ['40,161 down to 39,773', '200 of 213', '733,071', '1,414,177', '331,108,434', '89 more people', '1.333, 1.414 and 1.5']) assert.ok(text.includes(s), s); assert.deepEqual(['dean', 'hill', 'webster'].map((r) => M.point(r, 1).toFixed(3)), ['1.333', '1.414', '1.500']); });
