import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/tech/ch08a.model.shared.js'; import * as V from '../content/tech/ch08.viz.js';
import { RATES, COUNTS, EIGHTIES } from '../content/tech/ch08.data.shared.js'; import chapter from '../content/tech/ch08.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), sum = (a) => a.reduce((x, y) => x + y, 0), text = (n, f) => chapter.items.find((i) => i.num === n)[f];

test('8.1: cloth law, Allen’s calico, and what the contested chain needs', () => {
  near(M.cloth(100, 36), (100 / 50) * 36 * 60 / 1296, 1e-12); near(M.calicoPicks(), M.PPI, 0.3); near(M.loomNeed(), 101.2, 0.1); // hanks a day
  const yards = ((3.66 / 5) * 3.68 * 18 * 840), picks = 65 * 9.5 * 60; near(yards / picks * 36, 40, 1); // weft per pick: about the width of a yard-wide cloth
  assert.equal(M.throwers(46, 46), 1); assert.equal(M.throwers(48, 46), 2);
  const at = (start) => M.want(1764, { start, gain: 2, growth: 1 }); assert.ok(at(1733)[0] > at(1733)[1]); assert.ok(at(1760)[0] < at(1760)[1]); // the caption’s contrast
  assert.equal(M.spread(1783, 1760), 1); assert.equal(M.spread(1738, 1760), 0); near(M.want(1790, { start: 1760, gain: 2, growth: 0 })[2], 2, 1e-12);
});
test('8.2: published products and the 36 published returns', () => {
  near(M.timesWheel(RATES.jenny), 3.2, 1e-9); near(M.timesWheel(RATES.jenny90), 9.3, 1e-9); near(M.timesWheel(RATES.frame), 6.4, 1e-9); near(M.timesWheel(RATES.mule), 5, 1e-9);
  const pub = [[2, .3, 12.3, -21.7, 44.6, 6.8], [2, .4, 24, -8.2, 63.9, 17.9], [2, .5, 34.6, .2, 82.8, 27.5], [3, .3, 24, -8.2, 101.5, 36.5], [3, .4, 38, 2.5, 138.8, 53.5], [3, .5, 51.2, 10.7, 176, 70], [4, .3, 29.4, -3.7, 157.4, 61.8], [4, .4, 44.7, 6.8, 213.2, 86.2], [4, .5, 59.2, 15.3, 269, 110.2]], E = M.priceDays('England'), F = M.priceDays('France'); let off = 0;
  near(E, 134.4, 1e-9); near(F, 311.1, 0.02);
  for (const [P, D, a, b, c, d] of pub) [[E, 'output', a], [F, 'output', b], [E, 'labour', c], [F, 'labour', d]].forEach(([k, f, x]) => { const e = Math.abs(100 * M.rate(k, P, D, f) - x); assert.ok(e < 0.3); if (e > 0.1) off++; }); assert.equal(off, 1);
  assert.equal(M.rate(800, 1.2, 0.2, 'output'), null); // yearly gain below the upkeep
  const r = M.rate(200, 3, 0.4, 'output'); near(sum(Array.from({ length: 10 }, (_, t) => (250 * 0.4 * (2 / 3) - 20) / (1 + r) ** (t + 1))), 200, 1e-6);
});
test('8.3: draft law from counted fibres; spacing changes evenness, not the mean; gearing fixes the twist', () => {
  for (const [d, g, s] of [[2, 1, 0], [4, 1.1, 0.15], [4, 1.8, 0.4], [6, 0.65, 0], [0.7, 1.1, 0.15]]) near(M.drawn(d, g, s).mean * d, 1, 0.02, `${d} ${g} ${s}`);
  const a = M.drawn(4, 1, 0), b = M.drawn(4, 1.4, 0), c = M.drawn(4, 1, 0.4); assert.ok(a.cv < 0.03 && b.cv > 0.12 && c.cv > 0.12); assert.equal(a.both + a.floats, 0); assert.ok(c.both > 0.3 && c.floats > 0.3); assert.equal(M.drawn(4, 0.65, 0).both, 1);
  near(M.drawn(4, 1.4, 0, 60, 20).cv, M.drawn(4, 1.4, 0, 240, 40).cv, 0.03); // window and bins do not make the effect
  for (let g = 0.65; g <= 1.8; g += 0.05) { const R = M.drawn(4, g, 0.4); assert.ok(R.both + R.floats > 0.99); }
  near((125 / 100) * (175 / 125) * (275 / 175), 2.75, 1e-12); // Nasmith’s drawing frame
  near(M.NORMAL * 720 / 36 / 840, 1.6, 1e-12); near(M.needTwist(24), 19.6, 0.01); near(M.needTwist(40), 25.3, 0.01);
  const o = { speed: 0.5, swing: 0.5, gear: 62 }, fixed = M.twistAlong({ ...o, geared: true }).map((q) => q[1]), free = M.twistAlong({ ...o, geared: false }).map((q) => q[1]); near(Math.max(...fixed), 62 / Math.PI, 1e-9); near(Math.min(...fixed), 62 / Math.PI, 1e-9);
  near(Math.min(...free), 62 / Math.PI / 0.75, 0.01); near(Math.max(...free), 62 / Math.PI / 0.25, 0.05);
  for (const speed of [0.3, 1.5]) assert.ok(M.twistAlong({ speed, swing: 0.5, gear: 62, geared: false }).at(-1)[0] > 35.8);
});
test('8.4: the stretch evens only for p > 1, whatever the thread; mass and length; hours and miles', () => {
  for (const seed of [1, 2, 7, 40]) for (const p of [0, 0.6, 1, 1.4, 2]) {
    const J = M.jack(M.rove(seed), p, 5), a = J.frames[0], b = J.frames[J.stop], r = M.uneven(b.m, b.len) / M.uneven(a.m, a.len);
    near(M.uneven(a.m, a.len), 0.18, 1e-9); near(sum(b.m.map((x, i) => x * b.len[i])), sum(a.m.map((x, i) => x * a.len[i])), 1e-9); if (J.parted < 0) near(sum(b.len), 59, 0.01);
    if (p === 1) near(r, 1, 1e-9); else assert.ok(p > 1 ? r < 0.85 : r > 1.1, `${seed} ${p} ${r}`);
    const t = M.settle(b.m, b.len, p); near(sum(t.map((x, i) => x * b.len[i])), sum(b.len), 1e-9);
  }
  const H = (k, c) => M.hours(c, M.perWorker(RATES[k])); near(H('wheel', 80), 120, 1e-9); near(H('mule', 80), 24, 1e-9); near(H('mule90', 80), 6.8, 0.05); near(H('power', 80), 1.16, 0.01); near(EIGHTIES[0][1] / H('wheel', 80), 4.2, 0.05); near(H('wheel', 16), 24, 1e-9);
  near(M.miles(350), 167, 0.1); const [, , j, u, w] = COUNTS[2]; near(u / (j + w), 9, 0.01); near(COUNTS[0][2] / sum(COUNTS[0].slice(2)), 0.83, 0.005); near(j / (j + u + w), 0.03, 0.005);
});
/** Run a view without a browser: returns readout, legend and the calls made on each visible stage. */
const reader = (view) => { const ctl = {}, stages = [], share = {}; let draw, read, rows, period; const add = (label, value, range) => (ctl[label] = { value, range, el: {} });
  view({ select: (l, o, x) => add(l, x, o.map((q) => q.value)), slider: (l, a, b, x) => add(l, x, [a, b]), toggle: (l, x) => add(l, x, [true, false]), button: (l, f) => (ctl[l] = { value: 0, range: null, press: f, el: {} }), shareState: (k, o) => { share[k] = o; }, stage: (o) => { const s = { el: { style: {} }, o, view: [o.x, o.y], calls: [] }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'setView') t.view = a; t.calls.push([k, a]); }) }); }, legend: (r) => { rows = r; }, animate: (f, o) => { draw = f; period = o.period; }, readout: (f) => { read = f; } });
  return { ctl, stages, share, get period() { return period; }, run(set, t) { for (const [k, x] of Object.entries(set)) { const l = Object.keys(ctl).find((q) => q.startsWith(k)); assert.ok(l, k); ctl[l].value = x; } stages.forEach((s) => { s.calls = []; }); draw(t); return { text: read(), rows, seen: stages.filter((s) => s.el.style.display !== 'none') }; } }; };
const VIEWS = { shuttleViz: ['loom', 'yarn'], jennyViz: ['work', 'pay'], frameViz: ['draw', 'shaft'], muleViz: ['draw', 'hours', 'census'] };
test('every corner of the controls: finite drawing, clean readouts, every legend colour on screen', () => {
  for (const [name, modes] of Object.entries(VIEWS)) for (const m of modes) {
    const r = reader(V[name]); r.run({ show: m }, 0); const live = Object.entries(r.ctl).filter(([l, c]) => l !== 'show' && c.range && !c.el.hidden), n = 2 ** live.length;
    for (let b = 0; b < n; b++) { live.forEach(([, c], i) => { c.value = c.range[(b >> i) & 1]; }); for (const t of [0, 0.95, 4.4, 7.3, 9.1, 11.7]) {
      const { text: s, rows, seen } = r.run({}, t), where = `${name} ${m} ${live.map(([l, c]) => l.slice(0, 12) + '=' + c.value)} t=${t}`; assert.doesNotMatch(s, /NaN|undefined|Infinity|null|−0 |−0%/, where + s);
      const used = new Set(); for (const st of seen) for (const [k, a] of st.calls) { const flat = JSON.stringify(a, (_, x) => (typeof x === 'number' && !Number.isFinite(x) ? 'BAD' : x)); assert.ok(!flat.includes('BAD'), `${where} ${k} ${flat.slice(0, 200)}`); a.forEach((o) => { if (o && typeof o === 'object' && !Array.isArray(o)) [o.color, o.fill].forEach((c) => used.add(c)); }); }
      for (const [c, label] of rows) if (!/floating|both pairs/.test(label) && !(t < 5 && /from step 2/.test(label))) assert.ok(used.has(c), `${where}: ${label} (${c})`);
    } }
  }
});
test('verdicts at the edges', () => {
  let r = reader(V.shuttleViz); const L = (o) => r.run({ show: 'loom', ...o }, 1).text;
  assert.match(L({ shuttle: 'hand', width: 46, widest: 46 }), /by one weaver/); assert.match(L({ width: 48 }), /two weavers/); assert.match(L({ width: 36, 'picks a minute, by': 50, 'picks a minute, fly': 100 }), /\*\*2 times\*\*/);
  const Y = (o) => r.run({ show: 'yarn', ...o }, 1).text; assert.match(Y({}), /smaller cause/); assert.match(Y({ year: 1733 }), /larger cause here\*\*, but only because/); assert.match(Y({ year: 1780, growth: 0 }), /nothing has changed/); assert.match(Y({ year: 1738 }), /in the year the spread starts/);
  r = reader(V.jennyViz); const W = (o) => r.run({ show: 'work', ...o }, 1).text; assert.match(W({ spindles: 93, 'hanks from': 1.2, people: 1.5 }), /9\.3 times\*\*/); assert.match(W({ spindles: 1, 'hanks from': 8, people: 1 }), /^1 spindle × 8/); assert.match(W({ spindles: 1, 'hanks from': 0.5 }), /below the chart/);
  const P = (o) => r.run({ show: 'pay', ...o }, 1).text; assert.match(P({}), /England 38% a year, France 2\.5% a year.*England 139% a year, France 53\.5%/); assert.match(P({}), /disagree about France/); assert.match(P({ 'yarn per': 8, share: 1 }), /Both readings beat/); assert.match(P({ 'yarn per': 1.2, share: 0.2, spinners: 0.4 }), /never even covers its upkeep.*none of the four/s);
  r = reader(V.frameViz); const F = (o) => r.run({ show: 'draw', ...o }, 1).text; assert.match(F({ distance: 1, spread: 0 }), /exactly the length of every fibre/); assert.match(F({ distance: 0.65 }), /too close/); assert.match(F({ distance: 1.8 }), /too far apart/); assert.match(F({ turns: 1, front: 1 }), /nothing is drawn/); assert.match(F({ turns: 1, front: 0.7 }), /pile up/);
  const S = (o) => r.run({ show: 'shaft', ...o }, 1).text; assert.match(S({}), /Within 10% of it\./); assert.match(S({ speed: 0.3 }), /Within 10% of it\./); assert.match(S({ flyers: false }), /Not within/); assert.match(S({ unsteadiness: 0, speed: 1 }), /right only at one speed/);
  r = reader(V.muleViz); const D = (o) => r.run({ show: 'draw', ...o }, 7).text; assert.match(D({}), /evens itself/); assert.match(D({ how: 1 }), /nothing improves/); assert.match(D({ how: 0 }), /parts at a thin place/); assert.match(D({ stretch: 0 }), /keeps the faults/);
  const C = (k) => r.run({ show: 'census', jennies: k }, 1).text; assert.match(C(1), /90%.*still leads/s); assert.match(C(9), /tie/); assert.match(C(9.5), /no longer/);
  assert.match(text('8.4', 'caption'), /four times above/); assert.match(text('8.2', 'idea'), /134 days.*311/);
});
test('8.1: the blame laid on an early start is tested against a start in 1760; nothing is “1 times”', () => {
  const r = reader(V.shuttleViz), Y = (o) => r.run({ show: 'yarn', ...o }, 1).text;
  for (const year of [1733, 1748, 1754, 1757, 1760, 1770]) for (const g of [0, 0.25, 0.5, 0.75, 1, 3]) for (const gain of [1, 1.1, 2, 2.5]) {
    const s = Y({ year, growth: g, 'cloth per': gain }), at60 = M.want(1764, { start: 1760, gain, growth: g }); assert.doesNotMatch(s, /(?<![\d.])1\*{0,2} times/, s);
    if (/but only because/.test(s)) assert.ok(year < 1760 && at60[0] - at60[1] < 0.02, `${year} ${g} ${gain}`); if (/still would be/.test(s)) assert.ok(year < 1760 && at60[0] > at60[1]);
  }
  assert.match(Y({ year: 1754, growth: 0.25, 'cloth per': 2 }), /larger cause here\*\*\. With these settings it still would be/); assert.match(Y({ year: 1754, growth: 0.75 }), /larger cause here\*\*, but only because/);
  assert.match(Y({ year: 1760, growth: 0, 'cloth per': 1 }), /want \*\*no more than\*\* the yarn of 1733\. The shuttle alone would give no change, other growth alone no change/);
  assert.match(r.run({ show: 'loom', width: 36, 'picks a minute, by': 80, 'picks a minute, fly': 80 }, 1).text, /\*\*as much cloth as\*\* the hand throw/); const j = reader(V.jennyViz); assert.match(j.run({ show: 'work', spindles: 1, 'hanks from': 8, people: 1 }, 1).text, /\*\*the same as\*\* the wheel/);
});
test('8.3: the feed’s own unevenness is told apart; the twist sum adds up in both drives', () => {
  const r = reader(V.frameViz), F = (o) => r.run({ show: 'draw', ...o }, 1).text, parts = (s) => s.match(/comes out: \*\*([\d.]+)%\*\*; of the feed itself: ([\d.]+)%/).slice(1).map(Number);
  for (const spread of [0, 0.15, 0.4]) { const [out, feed] = parts(F({ turns: 1.25, front: 0.8, distance: 1.8, spread })); assert.equal(out, feed); near(feed, 100 * M.drawn(1, 0.65, spread).cv, 0.051); } // nothing drawn, nothing added, whatever the gap
  assert.deepEqual(parts(F({ turns: 4, front: 1, distance: 1.1, spread: 0.15 })), [15.2, 3.5]);
  const S = (o) => r.run({ show: 'shaft', unsteadiness: 0, ...o }, 1).text; assert.match(S({}), /Twist: 62 flyer turns for one turn of the front roller ÷ 3\.14 in of thread = \*\*19\.7\*\*/);
  for (const flyers of [true, false]) for (const speed of [0.3, 0.5, 1, 1.5]) for (const k of [30, 62, 100]) { const s = S({ flyers, speed, 'flyer turns': k }), [, n, t] = s.match(/Twist: ([\d.]+) flyer.*= \*\*([\d.]+)\*\* turns/); near(n / Math.PI / t, 1, 0.01, s); near(n / (flyers ? k : k / speed), 1, 0.01, s); if (!flyers) assert.doesNotMatch(s, /gearing/); }
  assert.match(text('8.3', 'scope'), /front roller, 1 inch across/); assert.match(text('8.3', 'scope'), new RegExp(`about ${M.FEED} fibres`));
});
test('8.4: the whole twist curve is on the chart; the thread is plotted only as far as it is made', () => {
  const r = reader(V.muleViz); let high = 0;
  for (const seed of [2, 3, 151, 356, 700]) for (const how of [0, 1, 2]) for (const stretch of [0, 5, 10]) { r.share.thread.set(seed);
    for (const t of [0, 1, 3, 4.9, 5.5, 7.3, 11]) { const E = r.run({ show: 'draw', how, stretch }, t).seen[1], top = E.view[1][1], run = t < 5 ? Math.max(0.5, 54 * (t / 5) ** 2 * (3 - 2 * t / 5)) : 64;
      const lines = E.calls.filter(([k]) => k === 'path').map(([, a]) => a), teal = lines.some((a) => a[1].color === 'teal'); assert.equal(teal, t >= 5 && stretch > 0); assert.equal(lines.length, teal ? 3 : 2);
      for (const [q] of lines) for (const [x, y] of q) { assert.ok(y <= top && y >= 0 && x >= 0 && x <= run, `${seed} ${how} ${t}: ${x} ${y} ${top}`); high = Math.max(high, y); } } }
  assert.ok(high > 5); // thread 356 would be cut at 2.6
  const J = M.jack(M.rove(2), 2, 5), b = J.frames.at(-1); assert.equal(M.YIELD, 6); near(M.uneven(b.m, b.len), 0.12, 0.005); assert.match(text('8.4', 'scope'), /s\^\{-6\}/);
  const g = M.jack(M.rove(2), 2, 5, 48, 1).frames.at(-1); near(M.uneven(g.m, g.len), 0.165, 0.0005); // the gentler rule quoted in the scope
  for (const sharp of [1, 2, 12]) for (const seed of [2, 9]) for (const p of [0.6, 1.4]) { const K = M.jack(M.rove(seed), p, 5, 48, sharp), f = K.frames[K.stop]; assert.equal(M.uneven(f.m, f.len) < 0.18, p > 1); }
});
