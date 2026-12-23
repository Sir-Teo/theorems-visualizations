import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/soc/ch07a.model.shared.js'; import * as V from '../content/soc/ch07.viz.js'; import { CARDS, OX, PRINTED } from '../content/soc/ch07.data.shared.js'; import chapter from '../content/soc/ch07.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));
const share = (f) => CARDS.reduce((k, x) => k + (f(x) ? 1 : 0), 0) / CARDS.length;

test('data: Galton’s cards agree with Wallis 2014 and, to 3 lb, with the table printed in 1907', () => {
  assert.equal(CARDS.length, 787); assert.equal(CARDS[393], 1208); assert.equal(CARDS[196], 1162); assert.equal(CARDS[590], 1236); assert.equal(CARDS[352], OX); assert.equal(CARDS.filter((x) => x === 1197).length, 1); assert.ok(!CARDS.includes(PRINTED.ox)); assert.equal(CARDS[0], 896); assert.equal(CARDS[786], 1516); assert.equal(new Set(CARDS).size, 253);
  const kurt = CARDS.reduce((s, x) => s + (x - M.CROWD.mean) ** 4, 0) / 787 / M.CROWD.sd ** 4; near(kurt, 6.01, 0.005, 'kurtosis printed by Wallis');
  [1074, 1109, 1126, 1148, 1162, 1174, 1181, 1188, 1197, 1207, 1214, 1219, 1225, 1230, 1236, 1243, 1254, 1267, 1293].forEach((x, i) => near(CARDS[Math.round(787 * 0.05 * (i + 1)) - 1], x, 3));
});
test('7.1: numbers in the text', () => {
  near(M.CROWD.mean, 1196.7, 0.05); near(M.CROWD.sd, 73.5, 0.05); near(11 / OX, 0.009, 5e-4); near(share((x) => Math.abs(x - OX) > 11), 0.87, 0.005); near(share((x) => Math.abs(x - OX) <= 0.05 * OX), 0.68, 0.005); near(share((x) => Math.abs(x - OX) <= 0.01 * OX), 0.135, 5e-4); near(M.LUCK, 2.6, 0.05); near(M.hitChance(OX - M.CROWD.mean, 0), 0.09, 0.003); near(M.hitChance(0.01 * OX, 50), 0.19, 0.003); says('7.1', '1,197 lb', '87%', '73.5', '2.6 lb', '9 times in 100', '19%');
  near(M.erf(1), 0.8427007929, 2e-7); near(M.erf(0.3), 0.3286267595, 2e-7);
});
test('7.1: exact misses against drawn groups and the square-root law', () => {
  for (const n of M.SIZES) { const q = M.typicalMiss(n, OX), S = M.drawGroups(n, 4000, 9); near(M.rms(S.means, OX) / q.mean, 1, 0.04, `mean ${n}`); near(M.rms(S.medians, OX) / q.median, 1, 0.05, `median ${n}`); }
  const one = M.typicalMiss(1, OX); near(one.mean, one.median, 1e-9); assert.ok(M.typicalMiss(5, OX).median < M.typicalMiss(5, OX).mean && M.typicalMiss(9, OX).median < M.typicalMiss(9, OX).mean && M.typicalMiss(787, OX).median > 10); near(M.typicalMiss(101, OX).median, 11.9, 0.1);
});
test('7.2: the identity for any list, the ways to widen and the numbers in the text', () => {
  const R = M.rng(3); for (let k = 0; k < 200; k++) { const x = Array.from({ length: 1 + ((R() * 9) | 0) }, () => 200 * R() - 100), T = 300 * R() - 150, s = M.split(x, T); near(s.crowd, s.average - s.diversity, 1e-9 * (1 + s.average)); }
  for (const [T, q] of [[1197, [0.0839, 5408.216, 5408.1321]], [1198, [1.6633, 5409.7954, 5408.1321]]]) { const s = M.split(CARDS, T); near(s.crowd, q[0], 6e-5); near(s.average, q[1], 6e-5); near(s.diversity, q[2], 6e-5); }
  const at = (w, a) => M.split(M.widen(w, a), M.TRUTH10), z = at('stretch', 0); for (let a = 1; a <= 10; a++) { near(at('stretch', a).crowd, z.crowd, 1e-9); assert.ok(at('wild', a).crowd > at('wild', a - 1).crowd); near(at('turn', a).average, z.average, 1e-9); assert.ok(at('wild', a).diversity > z.diversity); } near(at('turn', 5).crowd, 0, 0.05); for (let a = 0; a <= 10; a++) if (a !== 5) assert.equal(Math.sign(at('turn', a).m - 100), a < 5 ? 1 : -1, `mirror ${a}`); near(at('turn', 10).diversity, z.diversity, 1e-9); assert.ok(Math.min(...[1, 2, 3, 4, 6, 7, 8, 9].map((a) => at('turn', a).diversity)) > z.diversity);
  const two = (a, b) => M.split([a, b], 0.5); near(two(0.25, 0.65).diversity, 0.04, 1e-9); near(two(0.25, 0.65).crowd, 0.0025, 1e-9); assert.ok(M.closer(CARDS, 1300, M.CROWD.mean) > 787 / 2); assert.equal(M.closer(CARDS, OX, M.CROWD.mean), 1);
});
test('7.3 a: averages, logs and the turning point', () => {
  for (const [s, g] of [[0.8, 0.3], [0.3, 1], [1.4, 0.1], [1.5, 0.3], [2.6, 1]]) { const R = M.rounds(s, g), L = M.TEAMS * M.ROUNDS; for (let k = 0; k < L; k += 5) { near(R.rawMean[k + 4], R.rawMean[k], 1e-9 * R.rawMean[k]); near(R.rawVar[k + 4], R.rawVar[k] * (1 - g) ** 8, 1e-8 * R.rawVar[k] + 1e-9); assert.ok(R.logMean[k + 4] >= R.logMean[k] - 1e-12 && R.logVar[k + 4] < R.logVar[k]); }
    const b = M.turning(R).bias, e = (q, t) => M.scores(R, q, t, true).error; near(e(b, 0), e(b, 4), 1e-9); assert.ok(e(b - 0.1, 4) < e(b - 0.1, 0) && e(b + 0.1, 4) > e(b + 0.1, 0)); assert.ok(-b > M.turning(R).shift / 2 * 0.98 && -b < 0.75 * M.turning(R).shift, 'about half the climb'); }
  assert.equal(M.turning(M.rounds(0.8, 0)), null); // cited values: geometric mean over truth in the six questions
  assert.equal(M.bracket([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 2, 3, 4, 5, 6, 7]), 6); assert.equal(M.bracket(Array(12).fill(2)), 0); assert.equal(M.bracket(Array(12).fill(1)), 6);
  const p = M.paths(3, -0.4, 0.8, 0.3); near(M.mean(p[4]), M.mean(p[0]), 1e-12); says('7.3', '0.45 to 0.88'); near(6039 / 9272, 0.65, 0.005); near(285 / 639, 0.45, 0.005); near(174 / 198, 0.88, 0.002);
});
test('7.3 a: at the spreads of the real questions the simple rule predicts harm in at least four of six, at any step', () => {
  const s = M.SIX.map(M.impliedSpread), starts = M.SIX.map(([t, , g]) => g / t); near(Math.min(...s), 1.54, 0.01); near(Math.max(...s), 2.49, 0.01); near(Math.min(...starts), 0.45, 0.005); near(Math.max(...starts), 0.88, 0.005); const above = M.SIX.map(([t, a]) => a / t); near(Math.min(...above), 1.6, 0.05); near(Math.max(...above), 14.6, 0.05);
  for (const g of [0.05, 0.1, 0.3, 0.6, 1]) { const worse = M.SIX.filter((_, i) => { const R = M.rounds(s[i], g), b = Math.log(starts[i]); return M.scores(R, b, 4, true).error > 1.05 * M.scores(R, b, 0, true).error; }); assert.ok(worse.length >= 4 && worse.length < 6, `step ${g}`); }
  const R = M.rounds(1.5, 0.3), at = (x, t) => M.scores(R, Math.log(x), t, true).error; near(at(0.58, 4) / at(0.58, 0), 1, 0.03, 'opening setting'); assert.ok(at(0.45, 4) < 0.7 * at(0.45, 0) && M.meanBracket(Math.log(0.45), 1.5, 0.3, 4) < M.meanBracket(Math.log(0.45), 1.5, 0.3, 0) - 1, 'less central although better'); says('7.3', 'about 1.5 to 2.5', '1.6 to 14.6', 'at least four of the six');
});
test('7.3 b: networks', () => {
  let sum = 0; for (const s of [0.4, 0.8]) for (const b of [-0.8, -0.4, 0]) { const q = M.netScores('ring', b, s, 0.5, 0).all; assert.ok(q[0] > -1, 'random firmness does not improve the mean'); assert.ok(M.netScores('ring', b, s, 0.5, 1).all[0] < q[0] - 3); sum += q[3]; } assert.ok(sum < -200);
  const n = M.network(5, 'ring', -0.4, 0.4, 0.8, 1); near(M.mean(n.own), 0.8, 1e-9); assert.ok(Math.min(...n.own) >= 0.64 - 1e-9 && Math.max(...n.own) <= 0.96 + 1e-9);
  const best = M.netScores('ring', Math.log(0.67), 0.4, 0.8, 1).all; best.forEach((x, i) => near(x, M.BECKER.ring[i], 4)); const hub = M.netScores('star', Math.log(0.67), 0.4, 0.8, 1); near(hub.toward[0], -43, 5); near(hub.away[0], 19, 9); assert.ok(hub.toward[1] > -48 + 10 && hub.away[1] < 32 - 15, 'misses the median');
});
test('7.3 c: the median miss prefers the loud voice where the rms miss does not', () => {
  for (const [s, b, w, loud, equal] of [[1, 1, 0.35, 0.446, 0.614], [2, 1, 0.35, 3.76, 4.81], [0.5, 1, 1, 0.326, 0.129]]) { const S = M.loudSample(s); near(M.loudMedian(S, Math.log(b), w) / loud, 1, 0.06); near(M.loudMedian(S, Math.log(b), 0) / equal, 1, 0.06); } // independent run in Python, 100,000 crowds
  assert.ok(M.loudMiss(1, 0, 0.35) > M.loudMiss(1, 0, 0));
});
test('7.3 c: loud voice against the checker’s values and the exact miss', () => {
  for (const [s, p] of [[0.2, 0.278], [0.5, 0.474], [1, 0.675], [2, 0.808]]) near(M.loudWins(M.loudSample(s), 0, 1 / 3), p, 0.03);
  const S = M.loudSample(0.4), f = Math.exp(-0.2); for (const w of [0, 0.35, 1]) near(M.rms(Array.from(S.avg, (a, j) => f * (w * S.one[j] + (1 - w) * a)), 1) / M.loudMiss(0.4, -0.2, w), 1, 0.05); for (const s of [0.15, 1, 2.4]) for (const b of [-0.9, 0, 0.47]) for (const w of [0.05, 0.5, 1]) assert.ok(M.loudMiss(s, b, w) > M.loudMiss(s, b, 0));
});

/** Run a view without a browser: set controls by the start of their label, get the readout, legend and what was drawn. */
const reader = (view) => { const ctl = {}, stages = [], buttons = {}, shared = {}; let draw, read, legend; const add = (label, value, o = {}) => { const c = { value, el: {}, set(x) { this.value = x; o?.onChange?.(x); } }; (ctl[label] ??= []).push(c); return c; };
  view({ select: (l, _, x, o) => add(l, x, o), toggle: (l, x, o) => add(l, x, o), slider: (l, a, b, x, o) => { const c = add(l, x, o); c.min = a; c.max = b; return c; }, button: (l, f) => { buttons[l] = f; return {}; }, shareState(k, o) { shared[k] = o; }, legend: (r) => { legend = r; }, readout: (f) => { read = f; }, render: (f) => { draw = f; },
    stage: (o) => { const s = { el: { style: {} }, view: [o.x, o.y], calls: [], handles: [], width: 300, height: 300, title: o.title }; stages.push(s); const px = new Proxy(s, { get: (t, k) => (k in t ? t[k] : k === 'handle' ? (x, y, h) => { const q = { x, y, ...h }; t.handles.push(q); return q; } : k === 'clip' ? (f) => f() : (...a) => { if (k === 'setView') t.view = a; else if (!k.startsWith('set')) t.calls.push([k, ...a]); return px; }) }); return px; } });
  const run = (set = {}) => { for (const [k, x] of Object.entries(set)) { const l = Object.keys(ctl).find((q) => q === k) ?? Object.keys(ctl).find((q) => q.startsWith(k)); assert.ok(l, k); ctl[l][0].set(x); } stages.forEach((s) => { s.calls = []; }); draw(); return Object.assign(new String(read()), { stages, legend }); }; return Object.assign(run, { press: (l) => buttons[l](), ctl, shared, stages }); };
const clean = (r, m) => { assert.doesNotMatch(String(r), /NaN|undefined|Infinity|e[-+]\d|−0(\.0+)?\b(?![.\d])/, `${m}: ${r}`); const on = r.stages.filter((s) => s.el.style.display !== 'none'), used = JSON.stringify(on.map((s) => [s.calls, s.handles.map((h) => h.color)])); for (const [c, l] of r.legend) assert.ok(used.includes(`"${c}"`), `${m}: legend ${l}`);
  for (const s of on) for (const c of s.calls) { assert.ok(!JSON.stringify(c).includes('null'), `${m}: ${s.title} ${c[0]}`); if (c[0] === 'dot') assert.ok(c[1] >= s.view[0][0] && c[1] <= s.view[0][1] && c[2] >= s.view[1][0] && c[2] <= s.view[1][1], `${m}: dot ${c.slice(1, 3)} outside ${s.title} ${s.view}`); } };
test('7.1 readouts at the ends', () => {
  const r = reader(V.oxViz); for (const o of [false, true]) for (const g of [850, 1000, 1196, 1197, 1198, 1208, 1550]) clean(r({ show: 'guess', 'your guess': g, turn: o }), `${g} ${o}`); assert.doesNotMatch(String(r({ turn: false })), /1,197|1,208/, 'the answer stays hidden'); assert.match(String(r({ turn: true, 'your guess': 1197 })), /exactly.*nobody was/s); assert.match(String(r({ 'your guess': 1196 })), /1 of the 787 was/);
  for (let i = 1; i < 11; i++) { const q = r({ show: 'draw', 'cards in each': i }), n = M.SIZES[i], c = M.typicalMiss(n, OX), [lo, hi] = q.stages.find((s) => /1,000 groups/.test(s.title)).view[0]; assert.match(String(q), n <= 9 ? /practically level/ : n === 15 ? /both improve/ : n <= 51 ? /begins to lag/ : /settles near 11/); if (n <= 9) assert.ok(Math.abs(c.mean / c.median - 1) < 0.02); if (n === 15) near(c.median * Math.sqrt(n) / 73.5, 1, 0.05); const poly = q.stages.find((s) => /1,000 groups/.test(s.title)).calls.find((k) => k[0] === 'poly')[1], w = poly[2][0] - poly[1][0]; near(w % 2, 1, 1e-9, 'odd whole bins'); near(Math.abs(lo % 1), 0.5, 1e-9); assert.ok(hi > lo); }
  for (let i = 0; i < 11; i++) { clean(r({ show: 'draw', 'cards in each': i }), `n ${i}`); r.press('Draw again'); } for (const s of [0, 1, 30, 100]) for (const k of [1, 2, 10]) { clean(r({ show: 'luck', 'error shared': s, 'good hits': k }), `${s} ${k}`); r.press('Other fairs'); } assert.match(String(r({ 'error shared': 0, 'good hits': 1 })), /more than 99.9%.*13\.5%/s);
  assert.ok(r.shared.groups.validate({ k: 3 }) && !r.shared.groups.validate({ k: 0 }) && !r.shared.fairs.validate({ k: 1.5 }) && !r.shared.fairs.validate(null));
});
const number = (x) => Number(x.replace(/,/g, '').replace('−', '-')), adds = (q, m) => { const t = String(q).match(/^crowd (\S+) = average (\S+) − diversity (\S+)\. /) ?? (() => { const u = String(q).match(/: (\S+) − (\S+) = \*\*(\S+) lb²/); return u && [0, u[3], u[1], u[2]]; })(); assert.ok(t, `${m}: ${q}`); near(number(t[2]) - number(t[3]), number(t[1]), 1e-8, `${m}: ${q}`); };
test('7.2 printed numbers add up in their own digits', () => {
  const r = reader(V.diversityViz), h = r.stages[0].handles, R = M.rng(41); r({ show: 'drag', crowd: 'mean' }); let none = 0; for (let k = 0; k < 3000; k++) { h.forEach((q) => { q.x = 1 + 98 * R(); }); const q = r(); if (/≈/.test(q)) none++; else adds(q, k); } assert.ok(none < 10, `${none} without digits`);
  for (let t = 1000; t <= 1400; t++) adds(r({ show: 'ox', suppose: t }), t);
});
test('7.2 readouts at the ends', () => {
  const r = reader(V.diversityViz), h = r.stages[0].handles, place = (t, x) => { h[0].x = t; x.forEach((q, i) => { h[i + 1].x = q; }); };
  for (const [t, x] of [[50, [22, 78, 47, 66, 35, 88]], [50, [50, 50, 50, 50, 50, 50]], [99, [1, 1, 1, 1, 1, 1]], [1, [99, 1, 99, 1, 99, 1]], [50, [40, 60, 40, 60, 40, 60]], [30.123, [30.1, 30.2, 30.3, 30.4, 30.5, 30.6]]]) for (const k of ['mean', 'less', 'median']) { place(t, x); const q = r({ show: 'drag', crowd: k }); clean(q, `${t} ${x} ${k}`); if (k === 'mean') assert.doesNotMatch(String(q), /fails/); }
  place(50, [22, 78, 47, 66, 35, 88]); assert.match(String(r({ crowd: 'median' })), /fails.*6\.50/s); assert.match(String(r({ crowd: 'less' })), /fails/);
  for (const w of ['stretch', 'wild', 'turn']) for (let a = 0; a <= 10; a++) clean(r({ show: 'widen', how: w, 'how much': a }), `${w} ${a}`); for (const t of [1000, 1196, 1197, 1198, 1300, 1400]) clean(r({ show: 'ox', suppose: t }), `truth ${t}`);
});
test('7.3 readouts at the ends', () => {
  const r = reader(V.influenceViz); let slow = 0; for (const g of [0, 0.05, 0.3, 1]) for (const s of [0.3, 0.65, 1, 1.6]) for (const w of [0.2, 0.8, 1.5, 2.6]) for (const k of ['logs', 'raw']) { const q = r({ show: 'rounds', 'how far': g, 'where the crowd': s, 'spread of the first guesses (on': w, measure: k }); clean(q, [g, s, w, k].join()); if (k === 'raw' && g) assert.match(String(q), /cannot move/); }
  for (const g of [0.05, 0.3]) for (const w of [0.2, 0.5, 1.5]) for (let s = 0.3; s < 1.6; s += 0.02) { const q = String(r({ show: 'rounds', 'how far': g, 'where the crowd': s, 'spread of the first guesses (on': w, measure: 'logs' })), t = q.match(/error (falls|rises) from \*\*(\S+)\*\* to \*\*(\S+)\*\*/); if (t) assert.ok(t[2] !== t[3], q); }
  r({ show: 'firm' }); for (const n of ['ring', 'star']) for (const l of [0, 0.5, 1]) for (const o of [0.1, 0.8, 0.9]) for (const b of [0.3, 0.67, 1.6]) for (const s of [0.2, 0.4, 1]) { const t = performance.now(), q = r({ 'who sees': n, accurate: l, 'average weight': o, 'typical first': b, 'spread of the first guesses': s }); slow = Math.max(slow, performance.now() - t); clean(q, [n, l, o, b, s].join()); } assert.ok(slow < 300, `${slow} ms`);
  { r({ show: 'firm', 'who sees': 'ring', accurate: 1, 'average weight': 0.8, 'spread of the first guesses': 1 }); assert.match(String(r({ 'typical first': 0.48 })), /does not help the mean/); assert.match(String(r({ 'typical first': 0.67, 'spread of the first guesses': 0.4 })), /moves the mean toward/); }
  { const u = M.rng(8); for (let k = 0; k < 250; k++) { const q = String(r({ show: 'loud', 'judge by': 'often', 'spread of the guesses': 0.15 + 0.05 * ((u() * 46) | 0), 'typical guess': 0.4 + 0.01 * ((u() * 121) | 0), extra: 0.05 * (1 + ((u() * 20) | 0)) })); assert.doesNotMatch(q, /less often than not[^]*Yet/); const t = q.match(/larger: \*\*(\S+?)\*\* against \*\*(\S+?)\*\*/); assert.ok(number(t[1]) > number(t[2]), q); } }
  for (const j of ['often', 'middle', 'size']) for (const s of [0.15, 1, 2.4]) for (const b of [0.4, 1, 1.6]) for (const p of [0.05, 0.35, 1]) clean(r({ show: 'loud', 'judge by': j, 'spread of the guesses': s, 'typical guess': b, extra: p }), [j, s, b, p].join());
});
test('the plan is kept: numbers, kinds, names and prerequisites', async () => {
  const plan = (await import('../content/soc/syllabus.js')).default, rows = plan.chapters.find((c) => c.n === 7).items; for (const i of chapter.items) { const p = rows.find((q) => q.num === i.num); assert.deepEqual([i.kind, i.name], [p.kind, p.name]); for (const d of p.deps) assert.ok(i.deps.includes(d)); const n = i.statement.replace(/\$\$[^]*?\$\$/g, '').split(/\s+/).length; assert.ok(n <= 135, `${i.num} ${n} words`); }
});
