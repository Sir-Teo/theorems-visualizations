import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/soc/ch08b.model.shared.js'; import * as D from '../content/soc/ch08b.data.shared.js'; import * as V from '../content/soc/ch08b.viz.js'; import chapter from '../content/soc/ch08-b.js'; import syllabus from '../content/soc/syllabus.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), items = Object.fromEntries(chapter.items.map((i) => [i.num, i])), sum = (a) => a.reduce((x, y) => x + y, 0);
const says = (n, ...parts) => { const t = ['statement', 'idea', 'caption', 'scope'].map((k) => items[n][k]).join('\n'); parts.forEach((p) => assert.ok(t.includes(p), `${n} should say: ${p}`)); };

/** Runs a view without a browser: every drawing call is recorded, every control can be set. */
export function mount(viz) {
  const controls = [], stages = [], shared = {}; let render, read, legend = [];
  const ctl = (o) => { const c = { el: { hidden: false }, set(x) { c.value = x; }, ...o }; controls.push(c); return c; };
  const stage = (o) => { const calls = [], el = { style: {} }, s = { opts: o, calls, el, handles: [], canvas: { style: {}, addEventListener() {} }, view: [o.x, o.y] };
    return stages.push(s), new Proxy(s, { get(t, k) { if (k in t) return t[k]; if (k === 'setView') return (x, y) => { t.view = [x, y]; assert.ok([...x, ...y].every(Number.isFinite) && x[0] < x[1] && y[0] < y[1], `view ${x} ${y}`); }; if (k === 'handle') return (x, y, h) => { const q = { x, y, ...h, visible: true, dragging: false, set(a, b) { q.x = a; q.y = b; } }; t.handles.push(q); return q; }; if (k === 'clip') return (f) => f(); if (k === 'X' || k === 'Y') return (x) => x; return (...a) => { calls.push([k, ...a]); a.forEach((x) => { if (typeof x === 'number') assert.ok(Number.isFinite(x), `${k} ${a}`); }); return s; }; } }); };
  const v = { stage, select: (label, options, value, o = {}) => ctl({ type: 'select', label, value, options: options.map((q) => q.value ?? q), onChange: o.onChange }), slider: (label, min, max, value, o = {}) => ctl({ type: 'slider', label, min, max, value, ...o }), toggle: (label, value) => ctl({ type: 'toggle', label, value }), button: (label, fn) => ctl({ type: 'button', label, fn }), render: (f) => { render = f; }, readout: (f) => { read = f; }, legend: (r) => { legend = r; }, shareState: (k, a) => { shared[k] = a; } };
  viz(v); const find = (l) => { const c = controls.find((q) => q.label === l || q.label.startsWith(l)); assert.ok(c, l); return c; };
  const draw = () => { stages.forEach((s) => { s.calls.length = 0; }); render(); render(); return read(); };
  return { controls, stages, shared, draw, find, legend: () => legend, set: (l, x) => { const c = find(l); assert.ok(!c.el.hidden, `${l} is hidden`); if (c.type === 'slider') { assert.ok(x >= c.min && x <= c.max, `${l} cannot reach ${x}`); near((x - c.min) / c.step, Math.round((x - c.min) / c.step), 1e-6, `${l} step`); } if (c.type === 'select') assert.ok(c.options.includes(x)); c.value = x; c.onChange?.(x); return draw(); }, press: (l) => { const c = find(l); assert.ok(!c.el.hidden); c.fn(); return draw(); } };
}

test('syllabus: number, kind, name, paper and planned dependencies are kept', () => {
  const plan = syllabus.chapters.find((c) => c.n === 8).items; assert.deepEqual(chapter.items.map((i) => i.num), ['8.4', '8.5', '8.11', '8.13']);
  for (const it of chapter.items) { const p = plan.find((x) => x.num === it.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); assert.deepEqual(it.deps, p.deps); assert.deepEqual(it.paper, p.paper); assert.deepEqual(it.introduces, p.introduces); p.refs.forEach((r) => assert.ok(it.refs.includes(r))); }
  for (const it of chapter.items) for (const k of ['statement', 'idea', 'caption', 'scope']) { assert.ok(!/(^|[\s(])["']|[A-Za-z]'[a-z]/.test(it[k].replace(/\$[^$]*\$/g, '').replace(/\$\$[^]*?\$\$/g, '')), `${it.num} ${k}: straight quotes`); }
});
test('8.4: published tables', () => {
  assert.equal(sum(D.PRINCIPLES.map((p) => p.pro)), 539); assert.equal(sum(D.PRINCIPLES.map((p) => p.con)), 104); says('8.4', '539', '104');
  // the parts of every row add up to the 69 cases, and to the printed per cent
  const N = [69, 24, 20, 25], shown = [76, 87, 58, 65, 75, 74, 73, 56, 75, 77, 75]; D.PRINCIPLES.forEach((p, i) => { p.gaps.forEach((g, j) => assert.equal(sum(g), N[j], p.key)); [0, 1, 2].forEach((k) => assert.equal(p.gaps[0][k], p.gaps[1][k] + p.gaps[2][k] + p.gaps[3][k], p.key)); near(100 * M.presence(p.gaps[0]).known, shown[i], 0.5, p.key); });
  for (const T of [D.BY_NUMBER.all, D.BY_NUMBER.complete]) for (let n = 0; n < 12; n++) { const parts = [1, 2, 3].map((r) => T[r][n]).filter((x) => x !== null), all = T[0][n]; assert.equal(all === null, !parts.length); if (parts.length) assert.ok(all >= Math.min(...parts) - 1 && all <= Math.max(...parts) + 1, `${n}`); }
  for (let k = 1; k <= 11; k++) { assert.equal(M.breaks(D.BY_NUMBER.all, 'enough', k).length === 0, k >= 10); assert.ok(M.breaks(D.BY_NUMBER.all, 'needed', k).length > 0); assert.equal(M.breaks(D.BY_NUMBER.complete, 'needed', k).length === 0, k <= 9); }
});
test('8.4: the fishery', () => {
  assert.equal(M.catchesNeeded(50, 20, 1), 0); assert.equal(M.catchesNeeded(25, 40, 1), 0); assert.equal(M.catchesNeeded(25, 35, 1), Infinity); assert.equal(M.catchesNeeded(25, 10, 2), 2); assert.equal(M.catchesNeeded(0, 60, 2), Infinity); assert.equal(M.catchesNeeded(5, 5, 2), 6);
  // the stock closes its account in every season; members stop after need/q seasons on average
  let wait = 0, n = 0; for (let seed = 1; seed <= 400; seed++) { const r = M.commons({ percent: 25, first: 10, growth: 2, quota: 4, open: false, seed }); for (let t = 0; t < 60; t++) { const left = r.stock[t] - r.taken[t]; near(r.stock[t + 1], left + 0.4 * left * (1 - left / 100), 1e-9); near(r.taken[t], r.cells[t].reduce((a, c) => a + (c ? 0.4 : 0.2), 0), 1e-9); } assert.equal(r.stopped, 20); wait += r.mean; n++; } near(wait / n, 8, 0.15);
  assert.equal(M.MSY, 10); assert.equal(M.commons({ percent: 100, first: 60, growth: 1, quota: 10, open: false, seed: 1 }).gone, null); assert.ok(M.commons({ percent: 100, first: 60, growth: 1, quota: 12, open: false, seed: 1 }).gone > 0);
});
test('8.5: the laboratory game', () => {
  assert.equal(M.BEST, 36); assert.equal(M.NASH, 64); assert.equal(M.TOP, 324); near(M.share(64), 0.395, 5e-4); near(M.share(72), 0, 1e-12); assert.equal(M.reply(56), 8); assert.equal(M.reply(31.5), 20.25);
  // payoffs of the original form u = w(e − x) + x/X·F(X) give the same net gains
  for (const [x, rest] of [[4.5, 31.5], [8, 56], [20.25, 31.5], [25, 0]]) { const X = x + rest, F = 23 * X - 0.25 * X * X; near(5 * (25 - x) + (x / X) * F - 5 * 25, M.own(x, rest), 1e-9); } near(8 * M.own(8, 56), M.net(64), 1e-9);
  for (let x = 0; x <= 25; x += 0.25) assert.ok(M.own(x, 40) <= M.own(M.reply(40), 40) + 1e-12);
  const p = { start: 68, kept: 0, bite: 0.05, cost: 20 }; near(M.fined(p, 0).gross, 0.21, 5e-4); assert.ok(M.fined(p, 8).gross > 0.6 && M.fined(p, 8).net < M.fined(p, 0).net); assert.ok(M.fined({ ...p, cost: 5 }, 8).net > M.fined(p, 0).net); assert.equal(M.bestFines({ ...p, kept: 0.8 }, 20), 0);
  const mean = (a) => sum(a) / a.length; assert.equal(D.EFFORT_TALK.length, 501); near(mean(D.RESOURCE_SILENT) / 10, 18.43, 0.01); near(mean(D.RESOURCE_TALK) / 10, 43.94, 0.01); near(mean(D.EFFORT_SILENT) / 100, 6.54, 0.006); near(mean(D.EFFORT_TALK) / 100, 4.5, 0.006); assert.ok(Math.min(...D.RESOURCE_TALK) > Math.max(...D.RESOURCE_SILENT)); assert.ok(Math.max(...D.EFFORT_TALK) < Math.min(...D.EFFORT_SILENT));
});
test('8.11: hidden quality, scores, one cheat', () => {
  M.lemons(0, 1.5, 4).prices.forEach((p, i) => near(p, 1.5 * 0.75 ** i, 1e-12)); near(M.lemons(0.5, 1.5, 0).limit, 1.5, 1e-12); near(M.nextPrice(1.5, 0.5, 1.5), 1.5, 1e-12); assert.equal(M.lemons(0, 2, 5).prices[5], 2);
  near(M.feedback(0.5, 0.5).honest, 0.5, 1e-12); near(M.feedback(0.7, 0.5).honest, 0.58, 1e-12); near(M.feedback(0.9, 0.5).honest, 0.82, 1e-12); near(M.feedback(0.9, 0.5).bad, 0.18, 1e-12);
  for (const a of [0.5, 0.74, 1]) for (const h of [0.05, 0.5, 0.95]) for (const u of [0, 0.1, 0.9]) for (const r of [0, 0.5, 1]) { const Z = M.feedback(a, h, u, r); near(h * Z.honest + (1 - h) * Z.bad, h, 1e-12, 'money only moves'); near(sum(Object.values(Z.mass)), 1, 1e-12); assert.ok(Z.honest >= h - 1e-12); }
  near(M.accuracyNeeded(0.6, 0.5, 0, 0), 0.7236, 1e-4);
  // g ≤ q m (d + d² + …), so d ≥ g/(g + m) when all is reported and the name is lost for ever
  for (const m of [0.05, 0.25, 0.6]) near(M.cheatLoss(m, 1 / (1 + m), 1, Infinity), 1, 1e-9); let s = 0; for (let i = 1; i <= 7; i++) s += 0.9 ** i; near(M.sales(0.9, 7), s, 1e-12);
  // interval worked back from one-sided P = 0.0346 with 197 degrees of freedom: t = 1.8268 by numerical integration
  const g = (t) => (1 + (t * t) / 197) ** -99, area = (a, b) => { let q = 0; for (let i = 0; i < 20000; i++) q += g(a + ((b - a) * (i + 0.5)) / 20000); return (q * (b - a)) / 20000; }, whole = 2 * area(0, 60), inv = (P) => { let lo = 0, hi = 9; for (let i = 0; i < 45; i++) { const c = (lo + hi) / 2; if (area(c, 60) / whole > P) lo = c; else hi = c; } return lo; }; const se = 0.0734 / inv(0.0346), w = inv(0.025) * se; near(0.0734 - w, -0.0059, 2e-4); near(0.0734 + w, 0.1527, 2e-4); near(Math.exp(0.0734) - 1, 0.076, 5e-4); near(Math.exp(0.1527) - 1, 0.165, 5e-4);
});
test('8.13: herders, villages, Nepal', () => {
  assert.deepEqual([M.herders(0, 1, 0, 0), M.herders(2, 1, 0, 0)].map((z) => [z.CC, z.CD, z.DC, z.DD]), [[10, -1, 11, -0], [10, -1, 9, -2]].map((r) => r.map((x) => x)), 'games 1 and 2 of the book');
  for (const f of [0, 1, 2, 3, 6]) for (const y of [0, 0.5, 1]) for (const x of [0, 0.3, 1]) { const z = M.herders(f, y, x, 2.5); near(z.CC - z.DC, z.edge, 1e-12); near(z.CD - z.DD, z.edge, 1e-12); }
  near(M.fisher(3, 1, 1, 3), 0.4857, 1e-4); near(M.fisher(10, 2, 3, 15), 0.000537, 3e-5); near(M.fisher(5, 5, 5, 5), 1, 1e-9); const [l, u] = M.wilson(10, 23); near(l, 0.256, 2e-3); near(u, 0.632, 2e-3);
  const V1 = M.villages(75, 40, 40, 2); assert.equal(V1.a + V1.b, 150); assert.equal(V1.lasted + V1.failed, 200); let low = 0; for (let s = 1; s <= 600; s++) if (M.villages(75, 40, 40, s).p < 0.05) low++; assert.ok(low / 600 < 0.07, `false alarms ${low}`);
});

const MODES = [['principlesViz', ['record', 'count', 'watch']], ['labViz', ['play', 'fines', 'bremen']], ['reputationViz', ['hide', 'score', 'cheat']], ['governingViz', ['game', 'lasted', 'nepal']]];
test('readouts stay short and sane at the ends and at mixed settings', () => {
  for (const [name, modes] of MODES) for (const mode of modes) {
    const sorted = [], w = mount(V[name]); w.set('show', mode); const R = M.rng(7); let longest = '';
    for (let i = 0; i < 700; i++) {
      for (const c of w.controls) { if (c.el.hidden || c.label === 'show') continue; if (c.type === 'button') { if (R() < 0.3) c.fn(); } else if (c.type === 'select') { c.value = c.options[Math.floor(R() * c.options.length)]; c.onChange?.(c.value); } else if (c.type === 'toggle') c.value = R() < 0.5; else { const u = R(), x = u < 0.25 ? c.min : u < 0.5 ? c.max : c.min + c.step * Math.floor(((c.max - c.min) / c.step) * R() + 1e-9); c.set(Number(x.toFixed(6))); c.onChange?.(c.value); } }
      const t = w.draw(), at = `${mode}: ${w.controls.filter((c) => !c.el.hidden).map((c) => c.value).join(' ')}: ${t}`; assert.ok(!/NaN|undefined|null|Infinity|−0(\.0+)?(?![\d.])/.test(t), at); if (t.length > longest.length) longest = t; if (process.env.SHOW) sorted.push(t.replace(/\*/g, '')); assert.ok(t.replace(/\*/g, '').length <= 285, `${t.length} ${at}`); assert.ok(w.legend().length > 0);
      for (const s of w.stages) if (s.el.style.display !== 'none') for (const c of s.calls) if (c[0] === 'dot') assert.ok(c[1] >= s.view[0][0] - 1e-9 && c[1] <= s.view[0][1] + 1e-9 && c[2] >= s.view[1][0] - 1e-9 && c[2] <= s.view[1][1] + 1e-9, `dot off ${s.opts.title} ${c.slice(1, 3)} ${s.view} ${at}`);
    }
    if (process.env.SHOW) console.log(mode, [...new Set(sorted)].sort((a, b) => b.length - a.length).slice(0, 3).map((x) => `${x.length} ${x}`).join('\n   '));
  }
});
test('edge states: no fine, a fine of exactly 1, starting again', () => {
  let w = mount(V.principlesViz); w.set('show', 'watch'); assert.match(w.set('first fine', 0), /there is no fine: nobody stops/); assert.ok(w.legend().some((r) => r[1] === 'broke it and was seen') && !w.legend().some((r) => /fined/.test(r[1]))); w.set('first fine', 5); assert.ok(w.legend().some((r) => r[1] === 'broke it and was fined'));
  w = mount(V.governingViz); for (const [f, on] of [[0.5, false], [1, false], [1.5, true]]) { assert.equal(/A fine of 1 or less/.test(w.set('fine', f)), !on); assert.equal(w.legend().some((r) => r[0] === 'green'), on); }
  w = mount(V.labViz); const open = w.draw(); w.press('Take my'); assert.notEqual(w.draw(), open); assert.equal(w.press('Start again'), open);
  near(M.own(M.reply(31.5), 31.5) - M.own(4.5, 31.5), 62, 0.02); near(M.own(8, 56), M.own(M.reply(56), 56), 1e-12); says('8.5', 'gain 62 more');
});
test('captions, done in order without a reset', () => {
  let w = mount(V.principlesViz); w.draw(); assert.match(w.set('unpublished', 1), /All 11/); assert.match(w.set('unpublished', 1.5), /10 of the 11/); assert.match(w.set('later cases', '2'), /fisheries.*coded in 8 of 20/s);
  assert.match(w.set('show', 'count'), /Broken/); assert.match(w.set('number', 9), /Broken/); assert.match(w.set('number', 10), /Not broken/); w.set('my rule', 'needed'); assert.match(w.set('number', 1), /Broken/); assert.match(w.set('only the 27', true), /Not broken/); assert.match(w.set('number', 9), /Not broken/); assert.match(w.set('number', 10), /Broken/);
  assert.match(w.set('show', 'watch'), /gone/); assert.match(w.set('chance', 25), /lasts/); assert.match(w.set('each further', '1'), /gone/); assert.match(w.set('first fine', 40), /lasts/); assert.match(w.set('outsiders', true), /gone/); assert.match(w.set('outsiders', false), /lasts/); assert.match(w.set('allowed', 12), /nobody breaks.*gone.*Even if/s);
  w = mount(V.labViz); assert.match(w.draw(), /36 tokens.*100%/); assert.match(w.press('Take my'), /cannot do better/); w.set('the others', 'self'); for (let i = 0; i < 12; i++) { w.press('Play a round'); w.press('Take my'); } assert.match(w.draw(), /Together \*\*6[34](\.\d)? tokens.*Nash/s);
  const s = JSON.parse(JSON.stringify(w.shared.rounds.get())); assert.ok(w.shared.rounds.validate(s)); w.shared.rounds.set(s); assert.match(w.draw(), /Nash/); for (let i = 0; i < 100; i++) w.press('Play a round'); assert.match(w.draw(), /over/);
  assert.match(w.set('show', 'fines'), /less than the 21\.0%/); assert.match(w.set('cost', 5), /more than/); w.set('cost', 20); assert.match(w.set('overuse given up', 80), /is none/);
  w = mount(V.reputationViz); w.draw(); assert.match(w.set('rounds', 20), /almost nothing/); assert.match(w.set('worst', 0.5), /67% of the goods/); assert.match(w.set('a buyer', 2), /no harm/); w.set('a buyer', 1.5); w.set('worst', 0); assert.match(w.set('goods with', 50), /20 of them with a mark|2\d of 40/);
  w.set('show', 'score'); assert.match(w.set('feedback', 74), /\*\*stay\*\*/); assert.match(w.set('sellers who', 100), /\*\*leave\*\*/); assert.match(w.set('honest', 60), /without any feedback/);
  assert.match(w.set('show', 'cheat'), /one cheat pays/); assert.match(w.set('chance', 93), /honesty pays/); assert.match(w.set('cheats', 50), /one cheat pays/); w.set('cheats', 100); assert.match(w.set('a new name', true), /one cheat pays.*5 sales/s);
  w = mount(V.governingViz); assert.match(w.draw(), /without any watch/); assert.match(w.set('fine', 2), /\*\*10\*\*/); w.set('overgrazers', 70); assert.match(w.set('rule-keepers', 30), /harm/); assert.match(w.set('fine', 3), /9\.1/); assert.match(w.set('cost', 10), /−0\.9.*harm/s);
  assert.match(w.set('show', 'lasted'), /7\d%/); assert.match(w.set('look at', true), /No clear difference.*nothing/s); assert.match(w.set('of these', 70), /goes with lasting/);
  assert.match(w.set('show', 'nepal'), /88%.*below 0\.001/s); assert.match(w.set('season', '1'), /p = 0\.0/); assert.match(w.set('season', '2'), /not clear/); assert.match(w.set('headworks of the farmers', '1'), /outweigh/);
});
