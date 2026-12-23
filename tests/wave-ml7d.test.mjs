import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/ml/ch07d.model.shared.js'; import { COUNTS, TOP } from '../content/ml/ch07d.data.shared.js';
import { unseen as lawOf75a } from '../content/ml/ch07b.model.shared.js'; import { nflLaw, unseenLaw } from '../content/ml/ch05.shared.js'; import chapter from '../content/ml/ch07-d.js'; import syllabus from '../content/ml/syllabus.js';
const near = (a, b, e = 1e-9, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));

/** Runs a view without a browser. Drawing does nothing, but every number given to a stage must be finite. */
function mount(viz) {
  const controls = [], shared = {}, stages = []; let draw, read, rows = [], calls = 0;
  const stage = (o) => { const st = { x: o.x, y: o.y }, real = { el: { style: {} }, clicks: [], width: 450, height: 330, onClick(f) { this.clicks.push(f); }, setView(x, y) { for (const q of [...x, ...y]) assert.ok(Number.isFinite(q)); assert.ok(x[1] > x[0] && y[1] > y[0]); st.x = x; st.y = y; }, setTicks() {}, X: (x) => 40 + (400 * (x - st.x[0])) / (st.x[1] - st.x[0]), Y: (y) => 310 - (300 * (y - st.y[0])) / (st.y[1] - st.y[0]), ctx: new Proxy({}, { get: () => (...a) => { a.forEach((q) => { if (typeof q === 'number') assert.ok(Number.isFinite(q)); }); }, set: () => true }) };
    const s = new Proxy(real, { get: (t, k) => t[k] ?? ((...a) => { calls++; for (const q of a.flat(3)) if (typeof q === 'number') assert.ok(Number.isFinite(q), `${String(k)} got ${q}`); if (k === 'dot' && real.el.style.display !== 'none') assert.ok(a[0] >= st.x[0] && a[0] <= st.x[1] && a[1] >= st.y[0] && a[1] <= st.y[1], `dot ${a.slice(0, 2)} outside ${st.x} ${st.y}`); }) }); stages.push(s); return s; };
  const add = (label, value, o = {}) => { const c = { label, value, el: {}, set(x) { this.value = x; }, ...o }; controls.push(c); return c; };
  viz({ stage, select: (l, options, value) => add(l, value, { options: options.map((q) => q.value) }), slider: (l, min, max, value, o = {}) => { if (o.fmt) for (const q of [min, value, max]) assert.ok(!/NaN|undefined/.test(o.fmt(q))); return add(l, value, { min, max }); }, toggle: (l, value) => add(l, value, { options: [false, true] }), button: (l, f) => add(l, null, { press: f }), shareState: (k, o) => { shared[k] = o; }, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, color: () => '#000' });
  const by = (l) => { const c = controls.find((q) => q.label === l) ?? controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); return c; };
  return { controls, stages, shared, by, rows: () => rows, run(o = {}) { for (const [l, x] of Object.entries(o)) by(l).value = x; draw(); const s = read(); assert.ok(s && !/NaN|undefined|Infinity|null/.test(s), s); assert.ok(s.replace(/[*]/g, '').length <= 260 && s.split('\n').length <= 3, `${s.length}: ${s}`); assert.ok(!/\b1 (examples|points|words|decimals)\b/.test(s.replace(/[\d,.]1 /g, '')), s); const names = rows.map((r) => r[1]); assert.equal(new Set(names).size, names.length); return s; } };
}
const corners = (lists) => lists.reduce((all, l) => all.flatMap((a) => l.map((x) => [...a, x])), [[]]);

test('entries keep the frozen fields of the plan', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7).items.filter((q) => q.num.startsWith('7.8')); assert.deepEqual(plan.map((p) => p.num), chapter.items.map((i) => i.num));
  plan.forEach((p, k) => { const it = chapter.items[k]; assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); assert.equal(it.verify, p.verify); for (const d of p.deps) assert.ok(it.deps.includes(d)); for (const r of p.refs) assert.ok(it.refs.includes(r)); const n = it.statement.replace(/\$\$[\s\S]*?\$\$/g, ' ').replace(/\$[^$]*\$/g, 'x').split(/\s+/).length; assert.ok(n >= 60 && n <= 135, `${it.num}: ${n} words`); });
});
test('unseen points: the chain agrees with chapter 5, with counting and with simulation', () => {
  for (const [K, m] of [[8, 4], [20, 10], [12, 30]]) { const law = unseenLaw(K, m); for (const free of [0, 1, 3]) near(M.failLaw(K, K, free, 1e-12)[m] ?? 0, law.slice(free + 1).reduce((a, b) => a + b, 0), 1e-12); }
  for (let m = 0; m < 20; m++) near(M.failLaw(19, 1, 0, 1e-9)[m], (18 / 19) ** m, 1e-12);
  // every sequence of 5 draws from 4 points, two of them marked
  let n = Array(3).fill(0); for (let c = 0; c < 4 ** 5; c++) { const s = new Set(); for (let t = 0, q = c; t < 5; t++, q = q >> 2) s.add(q & 3); n[2 - [0, 1].filter((x) => s.has(x)).length]++; } M.unseenAmong(4, 2, 5).forEach((p, u) => near(p, n[u] / 1024, 1e-12));
  const r = M.rng(3); let bad = 0; const m = M.needed(200, 200, 0.05, 0.05); for (let k = 0; k < 4000; k++) { const s = new Set(); for (let t = 0; t < m; t++) s.add(Math.floor(200 * r())); if (200 - s.size > 10) bad++; } near(bad / 4000, 0.05, 0.012);
  for (const K of [1, 7, 50, 400]) { const a = M.failLaw(K, K, M.allowed(K, 0.1)); for (let i = 1; i < a.length; i++) assert.ok(a[i] <= a[i - 1] + 1e-12); }
});
test('7.8: sizes, the certain failure and the guarantee', () => {
  assert.deepEqual([5, 50, 200, 500].map((K) => M.needed(K, K, 0.05, 0.05)), [21, 201, 685, 1640]);
  for (const K of [1, 2, 10, 300]) for (const e of [0.01, 0.05, 0.3]) for (const d of [0.01, 0.3]) { const m = M.needed(K, K, e, d); assert.ok(m >= (1 - e) * K - 1e-9); const f = M.failLaw(K, K, M.allowed(K, e), 1e-6); assert.ok((f[m] ?? 0) <= d && f[m - 1] > d); assert.ok(M.guarantee(K, e, d) >= m); }
  const T = M.promiseTable(); T.forEach((r) => r.forEach((m, j) => { if (j < 8) assert.ok(m <= M.guarantee(M.SHAPES[j], 0.05, 0.05)); if (j) assert.ok(m >= r[j - 1]); })); T.forEach((r, i) => { if (i) assert.ok(r.at(-1) > T[i - 1].at(-1)); }); assert.equal(T.at(-1)[7], 0); assert.equal(M.guarantee(1, 0.05, 0.05), 60);
  // the guarantee also holds for unequal masses: worst of many random distributions of 5 ones
  const r = M.rng(9), g = M.guarantee(5, 0.05, 0.05); let worst = 0; for (let k = 0; k < 40; k++) { const w = Array.from({ length: 5 }, () => r() ** 3 * 0.2); let bad = 0; for (let q = 0; q < 300; q++) { const left = w.reduce((s, p) => s + (r() < (1 - p) ** g ? p : 0), 0); if (left > 0.05) bad++; } worst = Math.max(worst, bad / 300); } assert.ok(worst <= 0.05);
});
test('7.8: Memorize behind a stubborn rule', () => {
  const o = { odd: 4, noise: 0 }, at = (m) => M.GRID.indexOf(m), ok = (x, m) => x.excess.filter((e) => e[at(m)] <= M.EPS + 1e-9).length;
  const base = M.trick({ ...o, learner: 'base' }), tight = M.trick({ ...o, learner: 'both', limit: 'tight' }), fixed = M.trick({ ...o, learner: 'both', limit: 'fixed' }), mem = M.trick({ ...o, learner: 'memorize' });
  assert.equal(ok(base, 10000), 0); near(base.excess[5].at(-1), 0.1); assert.equal(ok(tight, 10000), 30); assert.equal(ok(mem, 10000), 30); assert.ok(ok(fixed, 501) >= 29); assert.equal(ok(fixed, 10000), 0); says('7.8', 'stuck at 0.10', 'limit at 0.15');
  // the bound fails no more often than promised: at most 1/m of runs
  let miss = 0; for (let s = 1; s <= 5; s++) { const x = M.trick({ odd: 12, noise: 0.1, learner: 'base', runs: 1, seed: s }); x.train.forEach((t, i) => { if (M.GRID[i] >= 100 && x.risk[i] > t + M.slack(M.GRID[i])) miss++; }); } assert.equal(miss, 0);
  { const turn = Array.from({ length: 30000 }, (_, i) => i + 1).filter((m) => 3 / 40 + M.slack(m) <= m ** -0.25).at(-1); assert.ok(turn > 11500 && turn < 12500, `${turn}`); assert.ok(M.GRID.at(-1) === 31623); says('7.8', 'near 12,000', '31,623'); }
  near(2 * Math.exp(-2 * 500 * M.slack(500) ** 2), 1 / 500, 1e-12); // two rules, Hoeffding
  for (const odd of [0, 1, 2, 3, 5, 10, 20]) for (const noise of [0, 0.1, 0.2, 0.4]) assert.ok(M.trick({ odd, noise, learner: 'both', limit: 'tight' }).excess.every((e) => e.at(-1) <= 0.05 + 1e-9), `${odd} ${noise}`);
});
test('7.8a: published values, tails and the size of the proof', () => {
  for (const [q, v, size] of [[0.5, [0.1312, 0.0143, 0.00144], 28], [0.9, [0.6095, 0.094, 0.0095], 189], [0.99, [0.9512, 0.63, 0.0994], 1989], [0.999, [0.995, 0.9516, 0.6319], 19989]]) { const D = M.geometric(q); [10, 100, 1000].forEach((m, i) => { near(M.unseen(D, m), v[i], 6e-5); near(M.unseen(D, m), D.p.reduce((s, w) => s + w * (1 - w) ** m, 0), 5e-6, 'sum and integral'); }); assert.equal(M.meanSize(D, 0.05), size); near(D.p.reduce((a, b) => a + b, 0) + D.rest, 1, 1e-9); }
  const W = M.words(); assert.equal(M.TOKENS, 219054); assert.equal(M.TYPES, 16956); assert.equal(COUNTS[0][1], 7373); [10, 100, 1000, 1e4, 1e5].forEach((m, i) => near(M.unseen(W, m), [0.9213, 0.6835, 0.4071, 0.1939, 0.0435][i], 5e-5)); TOP.forEach(([, c], i) => near(W.p[i], c / M.TOKENS, 1e-12));
  near(M.zeta(2), Math.PI ** 2 / 6, 1e-10); near(M.zeta(1.3), 3.93194921, 1e-7); for (const a of [1.3, 2]) { const A = M.power(a, 12000), B = M.power(a, 40000); for (const m of [0, 10, 1e4, 1e5]) { near(M.unseen(A, m), M.unseen(B, m), 1e-12, 'size of the table'); if (a === 2) near(M.unseen(A, m), B.p.reduce((s, w) => s + w * (1 - w) ** m, 0) + B.rest * (m ? Math.exp(-m * B.p.at(-1) / 3) : 1), 2e-6, 'plain sum'); } near(M.unseen(A, 0), 1, 1e-6); }
  // ratio 0.5, ε = δ = 0.05: exact need 68 by inclusion and exclusion over 12 points and one remainder
  const p = [...Array.from({ length: 12 }, (_, i) => 2 ** -(i + 1)), 2 ** -12], n = 13, F = (m) => { const f = new Float64Array(1 << n), w = new Float64Array(1 << n); for (let s = 0; s < 1 << n; s++) { for (let i = 0; i < n; i++) if (s >> i & 1) w[s] += p[i]; f[s] = Math.max(0, 1 - w[s]) ** m; } for (let i = 0; i < n; i++) for (let s = 0; s < 1 << n; s++) if (!(s >> i & 1)) f[s] -= f[s | (1 << i)]; let bad = 0; for (let s = 0; s < 1 << n; s++) if (w[s] > 0.05) bad += f[s]; return bad; };
  assert.ok(F(68) <= 0.05 && F(67) > 0.05); assert.equal(M.proofSize(M.geometric(0.5), 0.05, 0.05), 148); says('7.8a', '148 examples', 'need is 68', '19,989', 'about 19%', '219,054', '16,956', '7,373');
});
test('7.8a: samples and tiles', () => {
  for (const D of [M.geometric(0.9), M.power(1.5), M.words()]) { const a = Array(30).fill(0); for (let s = 1; s <= 30; s++) { const run = M.firstSeen(D, s), i = M.MARKS.indexOf(1000); a[s - 1] = run.left[i]; near(M.stateAt(D, run, 1000).unseen, run.left[i], 1e-9); } const mean = a.reduce((x, y) => x + y) / 30, sd = Math.sqrt(a.reduce((x, y) => x + (y - mean) ** 2, 0) / 29 / 30); near(mean, M.unseen(D, 1000), 4 * sd + 1e-4); }
  const w = M.geometric(0.8).p, T = M.tiles(w, 1.5, 1); let area = 0; w.forEach((p, i) => { const [x, y, a, b] = T.slice(4 * i, 4 * i + 4); near(a * b, 1.5 * p / w.reduce((q, z) => q + z, 0), 1e-12); assert.ok(x >= -1e-9 && y >= -1e-9 && x + a <= 1.5 + 1e-9 && y + b <= 1 + 1e-9); area += a * b; }); near(area, 1.5, 1e-9);
  { const D = M.power(1.3), q = M.rng(8); let out = 0; for (let k = 0; k < 40000; k++) if (D.draw(q) >= 12000) out++; near(out / 40000, D.rest, 0.004, 'draws beyond the table'); }
  const s = M.rng(5); for (const [D, q] of [[M.power(1.5), 1 / M.zeta(1.5)], [M.geometric(0.7), 0.3]]) { let one = 0; for (let k = 0; k < 40000; k++) if (D.draw(s) === 0) one++; near(one / 40000, q, 0.01); }
});
test('7.8a: noisy labels', () => {
  const x = M.noisy(0.8); near(x.vote[8], 0.3003, 5e-5); near(x.vote[40], 0.0719, 5e-5); near(x.vote[200], 0.0006, 5e-5); near(x.last[1000], 0.12, 1e-9); for (const h of [0.5, 0.65, 1]) { const y = M.noisy(h); near(y.vote[0], 2 * h - 1); near(y.last[1000], (1 - h) * (2 * h - 1), 1e-9); }
  assert.ok(x.last[3] <= x.vote[3] && x.last[40] > x.vote[40]); let a = 0, b = 0; for (let s = 1; s <= 3000; s++) { const t = M.tally(0.8, 24, s); t.ones.forEach((o, i) => { if (o <= t.zeros[i]) a++; if (t.last[i] !== 1) b++; }); } near((0.6 * a) / 24000, x.vote[24], 0.006); near((0.6 * b) / 24000, x.last[24], 0.006);
  assert.equal(x.last.findLastIndex((q, m) => q < x.vote[m] - 1e-9), 21); assert.ok(x.last.every((q, m) => m < 2 || m > 21 || q < x.vote[m])); says('7.8a', 'up to about 20 examples at 0.80');
  // a tie broken by the last label: count every sequence of n labels; the majority is then never worse than one label
  for (const h of [0.55, 0.8]) for (let n = 1; n <= 12; n++) { let good = 0; for (let c = 0; c < 1 << n; c++) { let ones = 0; for (let i = 0; i < n; i++) ones += c >> i & 1; if (2 * ones > n || (2 * ones === n && c & 1)) good += h ** ones * (1 - h) ** (n - ones); } assert.ok(good >= h - 1e-12); }
  // the same rule Memorize in 7.5a: position i has probability (1/x)(1 − 1/x)^(i−1)
  for (const x10 of [2, 10]) for (const m of [1, 100, 5000]) near(lawOf75a(x10, m), M.unseen(M.geometric(1 - 1 / x10), m), 1e-6);
});
test('7.8a: rounding makes the domain finite', () => {
  const x = M.uniform(1); assert.equal(new Set(x).size, x.length); assert.ok(x.every((q) => q >= 0 && q < 1)); for (const d of [1, 2, 3, 4]) { near(M.seenCells(x, 1e5, d).error, M.lineError(d, 1e5), 0.002); near(M.lineError(d, 0), 0.5); } assert.equal(M.lineError(M.FULL, 1e5), 0.5);
});
test('7.8b: the board, the two orders and the average', () => {
  const B = M.board(); for (let j = 0; j <= 12; j++) assert.equal(B[j + 1][j], 1, 'you first: it wins'); for (let k = 0; k <= 11; k++) { assert.ok(B[k].at(-1) <= M.CHANCE, 'it first: you win'); for (let j = 1; j < 14; j++) assert.ok(B[k][j] <= B[k][j - 1] + 1e-12); assert.ok(M.winSize(2 ** k) <= 2 ** 13); }
  for (const k of [3, 5, 9]) for (const j of [k, k + 1]) { const law = unseenLaw(2 ** k, 2 ** j); near(B[k][j], law.reduce((s, p, u) => s + (8 * u >= 2 ** k ? p : 0), 0), 1e-6); } near(M.failLaw(1024, 1024, M.below(1024), 1e-12, 1024)[1024], 1, 1e-9);
  [[10, 0.2994, 0.5987], [100, 0.3029, 0.6058], [1000, 0.3032, 0.6065]].forEach(([m, avg, one]) => { near(M.meanRisk(2 * m, m, m), avg, 5e-5); near(M.meanRisk(2 * m, 2 * m, m), one, 5e-5); }); near(M.overLabelings(10).mean, 0.2994, 5e-5); near(nflLaw(6).reduce((s, p, k) => s + (p * k) / 12, 0), 0.5 * (11 / 12) ** 6, 1e-12); says('7.8b', '0.2994', '0.5987');
  // average over all 2^6 labellings for some fixed guesses, by brute force
  let s = 0; for (let f = 0; f < 64; f++) { const wrong = [0, 1, 1, 0, 1, 0].filter((g, i) => g !== ((f >> i) & 1)).length; s += M.meanRisk(6, wrong, 3) / 64; } near(s, M.overLabelings(3).mean, 1e-12);
  // the equality needs a rule that repeats the labels it has seen: “always 0” has mean risk 1/2 over all labellings
  let zero = 0, memo = 0; for (let f = 0; f < 64; f++) for (let c = 0; c < 216; c++) { const got = new Set([c % 6, Math.floor(c / 6) % 6, Math.floor(c / 36)]); for (let i = 0; i < 6; i++) if (f >> i & 1) { zero++; if (!got.has(i)) memo++; } } near(zero / (64 * 216 * 6), 0.5); near(memo / (64 * 216 * 6), M.overLabelings(3).mean, 1e-12); says('7.8b', 'is at least\n', 'with equality for a rule');
  for (const [K, m] of [[1, 1], [64, 32], [8192, 4096], [16, 4096]]) { const x = M.hits(K, m, 1); assert.equal(x.unseen, x.seen.filter((q) => !q).length); assert.ok(x.unseen >= K - m && x.unseen < K); } for (let m = 1; m < 200; m++) assert.ok(M.meanRisk(2 * m, m, m) >= 0.25 - 1e-12);
});
test('7.8: every state reads true', () => {
  const V = mount(chapter.items[0].viz); for (const [K, e, d, q] of corners([[1, 2, 5, 13, 2000], [0.01, 0.05, 0.3], [0.01, 0.3], [false, true]])) { const s = V.run({ show: 'sizes', 'your distribution': K, 'ε': e, 'δ': d, 'add the mean': q }); assert.ok(s.includes(`${M.needed(K, K, e, d) === 1 ? '1 example**' : ' examples**'}`)); }
  for (const p of ['one', 'finite', 'all']) for (let i = 0; i < 8; i++) for (let j = 0; j < 12; j += p === 'finite' ? 1 : 3) V.run({ show: 'map', 'functions to': p, 'number of 1s': i, 'points that share': j });
  for (const [l, k, o, z] of corners([['base', 'both', 'memorize'], ['tight', 'fixed'], [0, 4, 20], [0, 0.4]])) for (const g of [0, 20, 40]) V.run({ show: 'trick', rule: l, 'go back': k, 'points with the other': o, 'share of labels': z, 'examples m': Math.min(g, M.GRID.length - 1) });
  V.by('show').value = 'map'; V.by('functions to').value = 'finite'; V.stages[2].clicks[0](4.5, 7.5); assert.equal(V.by('number of 1s').value, 4); assert.equal(V.by('points that share').value, 7);
});
test('7.8a: every state reads true', () => {
  const V = mount(chapter.items[1].viz); for (const m of [1, 2, 100, 1e5]) { for (let i = 0; i < 10; i += 3) V.run({ show: 'area', domain: 'geo', 'mass of each': i, 'examples m': m }); for (const a of [1.3, 2, 3]) V.run({ domain: 'power', 'exponent a': a, 'examples m': m }); V.run({ domain: 'words', 'examples m': m }); }
  for (const [r, h, m] of corners([['vote', 'last'], [0.5, 0.55, 0.8, 1], [1, 40, 1000]])) { const s = V.run({ show: 'noise', 'answer at': r, probability: h, 'examples m ': m }); if (h === 0.5) assert.ok(s.includes('0.500')); }
  for (const [d, z, m] of corners([[1, 3, 4, 5], [1, 30, 1e6], [1, 1000, 1e5]])) { const s = V.run({ show: 'line', 'decimals kept': d, zoom: z, 'examples m': m }); assert.equal(s.includes('50%** for every m'), d === 5); assert.equal(s.includes('0%** (mean') && !/\d0%\*\*|\.\d+%\*\* \(/.test(s), s.includes('has been seen')); assert.ok(!(s.includes('has been seen') && s.includes('goes to 0'))); }
  for (let seed = 1; seed <= 80; seed++) { V.shared.sample.set(seed); assert.ok(!V.run({ show: 'line', 'decimals kept': 5, zoom: 1e6, 'examples m': 1 }).includes(': 0 stored'), `seed ${seed}`); }
  V.run({ show: 'line', 'decimals kept': 1, zoom: 1, 'examples m': 1e5 }); assert.ok(!V.rows().some((r) => /not stored/.test(r[1]))); V.run({ 'decimals kept': 5, 'examples m': 100 }); assert.equal(V.rows().filter((r) => /not stored/.test(r[1])).length, 2); V.run({ 'examples m': 1e5 }); assert.ok(!V.rows().some((r) => /not stored/.test(r[1])));
  const S = V.shared.sample; assert.ok(S.validate(7) && !S.validate(0) && !S.validate(1.5)); S.set(7); assert.equal(S.get(), 7);
});
test('7.8b: every state reads true', () => {
  const V = mount(chapter.items[2].viz); const B = M.board(); for (let j = 0; j <= 12; j++) for (let k = 0; k <= 13; k++) { const s = V.run({ 'who moves': 'you', 'your m, first': j, 'its reply': k }); assert.equal(s.includes('At least half'), k > j); if (k > j) assert.ok(s.includes('100% of') && s.includes('the adversary wins')); else assert.ok(!s.includes(' 100%')); assert.equal(s.includes('you win'), B[k][j] <= M.CHANCE); assert.equal(V.rows().some((r) => r[1].startsWith('never seen')), !s.includes('misses 0 of')); }
  for (let k = 0; k <= 11; k++) for (let j = 0; j <= 13; j++) { const s = V.run({ 'who moves': 'it', 'its distribution': k, 'your m, in reply': j }), win = M.winSize(2 ** k); assert.equal(s.includes('you win'), 2 ** j >= win, s); }
  for (const l of ['against', 'coin', 'with']) for (const m of [3, 7, 10]) for (let q = 0; q < 3; q++) { V.by('Mix').press(); V.by('Toss').press(); V.by('New').press(); const s = V.run({ 'who moves': 'any', 'true labels': l, 'examples m (on': m }); if (l === 'against') assert.ok(s.includes('100%')); if (l === 'with') assert.ok(s.includes('in **0%**')); }
  const C = V.shared.cards; V.by('Guess 0').press(); for (let q = 0; q < 1100; q++) { const old = C.get(); V.by('Mix').press(); const now = C.get(); assert.notDeepEqual(now.guess.slice(0, 6), old.guess.slice(0, 6), `press ${q}`); assert.ok(C.validate(now)); }
  const x = C.get(); assert.ok(!C.validate({ ...x, mixes: -1 }) && !C.validate({ ...x, mixes: undefined })); assert.ok(C.validate(x)); assert.ok(!C.validate({ ...x, guess: [1] }) && !C.validate({ ...x, toss: 0 })); C.set({ ...x, guess: Array(20).fill(1) }); assert.deepEqual(C.get().guess, Array(20).fill(1));
});
