// ECOL 7.4, 7.5, 7.7, 7.9: models against independent facts, numbers quoted in the text, and every readout run without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/ecol/ch07b.model.shared.js';
import { LIDET, K_CLASS, BROOK, SOIL_N, BUDGETS } from '../content/ecol/ch07b.data.shared.js';
import { cycleViz, turnoverViz, litterViz, carbonViz } from '../content/ecol/ch07b.viz.js';
import chapter from '../content/ecol/ch07-b.js';

const close = (a, b, e, what = '') => assert.ok(Math.abs(a - b) <= e, `${what}: ${a} against ${b}`);
const sum = (a) => a.reduce((s, x) => s + x, 0);
const item = (n) => chapter.items.find((i) => i.num === n), text = (n) => { const i = item(n); return [i.statement, i.idea, i.caption, i.scope].join('\n'); };

test('the plan is kept', () => {
  assert.deepEqual(Object.keys(chapter).sort(), ['chapter', 'collection', 'items']);
  assert.deepEqual(chapter.items.map((i) => [i.num, i.kind, i.name, i.deps.join()]), [['7.4', 'Model', 'Box models of nutrient cycling', ''], ['7.5', 'Concept', 'Residence time and turnover', 'ecol-7.4'], ['7.7', 'Model', 'Exponential litter decomposition (Olson)', 'ecol-7.4'], ['7.9', 'Model', 'Global carbon-cycle box model', 'ecol-7.4']]);
  for (const i of chapter.items) for (const k of ['statement', 'idea', 'caption', 'scope']) { assert.ok(!/['"]/.test(i[k].replace(/\$[^$]*\$/g, '')), `${i.num} ${k}: straight quotes`); assert.equal((i[k].match(/\$/g) ?? []).length % 2, 0); }
});
test('7.4 closed cycle: conservation, the state of rest and the quoted numbers', () => {
  const e = M.resting({}, 1000); close(e[0], 934.6, 0.05); close(e[1], 62.3, 0.05); close(e[2], 3.1, 0.05); close(M.slowest({}), 1 / 0.3215, 0.002);
  const [a, b] = M.nitrogen({}, [1000, 0, 0, 0], [5, 10]); close(a[1], 49.81, 0.01); close(b[1], 59.8, 0.01); close(M.resting({ up: 0.04 }, 1000)[1], 117, 0.05); close(M.resting({ graze: 0.1 }, 1000)[1], 53.8, 0.05);
  for (const p of [{}, { per: 3e-4 }, { bury: 0.01 }, { up: 0.1, die: 1, graze: 0.3, waste: 3 }, { per: 8e-4, die: 0.05, graze: 0.01, waste: 0.2 }]) for (const x of [[1000, 0, 0, 0], [0, 1000, 0, 0], [400, 300, 300, 0]]) { const R = M.nitrogen(p, x, [0.1, 3, 40, 1000, 20000]); for (const q of R) { close(sum(q), 1000, 1e-6, 'total'); assert.ok(q.every((z) => z >= -1e-9)); } if (!(p.per && !x[1])) M.resting(p, 1000).forEach((z, i) => close(R[4][i], z, 0.5, JSON.stringify(p))); }
  // half the longest step gives the same answer
  const f = M.nitrogen({ waste: 3 }, [0, 1000, 0, 0], M.seq(0, 5, 500)); const g = M.nitrogen({ waste: 3 }, [0, 1000, 0, 0], [5]); f.at(-1).forEach((z, i) => close(z, g[0][i], 0.02));
});
test('7.4 other rules, the leak and the real forest', () => {
  for (const [N, s, p, a] of [[900, 900, 0, 0], [1000, 1000, 0, 0], [1500, 1000, 476.2, 23.8]]) { const e = M.resting({ per: 3e-4 }, N); close(e[0], s, 0.05); close(e[1], p, 0.05); close(e[2], a, 0.05); }
  const o = { input: 7, leach: 0.001 }; close(sum(M.resting(o, 0)), 7490, 0.01); close(M.slowest(o), 1070, 1); close(sum(M.resting({ input: 7, leach: 0.002 }, 0)), 3745, 0.01); assert.equal(M.resting({ input: 7 }, 1000), null); for (const x of [200, 20000]) close(sum(M.nitrogen(o, [x, 0, 0, 0], [10000])[0]), 7490, 2);
  assert.ok(text('7.4').includes('7,490 kg')); for (const b of BROOK) close(sum(b.slice(1, 6)), b[6], 0.11, b[0]); close(M.visible(60), 730, 1e-9); close(SOIL_N.detect / 14, 52, 0.2);
});
test('7.5 washout: mean stay and age by integration', () => {
  for (const [kind, a, b] of [['mixed'], ['pipe'], ['pools', 6 / 56, 14 / 15], ['pools', 0.3, 0.6]]) { const T = 1500 / 56, n = 2e5, end = 6000, h = end / n; let I = 0, J = 0; for (let i = 0; i < n; i++) { const t = (i + 0.5) * h, w = M.washout(kind, t, T, a, b); I += w * h; J += t * w * h; } const c = M.clocks(kind, T, a, b); close(I, T, 0.02, `${kind} mean stay = area under the washout`); close(c.exit, T, 1e-9); close(J / I, c.age, 0.05, `${kind} age`); }
  close(M.clocks('pools', 1500 / 56, 6 / 56, 14 / 15).age, 218, 0.2); close(M.washout('pools', 10, 1500 / 56, 6 / 56, 14 / 15), 0.109, 0.001); close(M.bestLine('pipe', 20).gap, 0.5, 0.002); assert.ok(M.bestLine('mixed', 20).gap < 1e-3); assert.ok(M.bestLine('pools', 1500 / 56, 0.107, 0.933).gap > 0.08);
  close(M.growing(20, 0.02, 400).byIn, 14.29, 0.01); close(M.growing(20, -0.05, 100).byIn, 120, 1e-6); let S = 20; for (let i = 0; i < 50000; i++) S += 0.001 * (Math.exp(0.02 * i * 0.001) - S / 20); close(M.growing(20, 0.02, 50).stock, S, 0.01);
});
test('7.7 litter: cohorts add up, forecasts and data', () => {
  for (const k of [0.05, 0.25, 5]) for (const end of [Infinity, 12]) for (const t of [0.5, 12, 37]) close(sum(Array.from({ length: 60 }, (_, j) => (j < end ? M.layer(5, k, t, j, j + 1) : 0))), M.store(5, k, t, end), 1e-9, 'bands');
  close(M.store(5, 0.25, Math.log(20) / 0.25), 19, 1e-9); const m = (t) => M.twoKinds(0.3, 1, 0.1, t); close(M.fitK(m, 1), 0.637, 0.001); close(1 / M.fitK(m, 1), 1.57, 0.005); close(M.fitK((t) => Math.exp(-0.7 * t), 6), 0.7, 1e-12);
  assert.equal(LIDET.length, 27); const z = Object.fromEntries(LIDET.map((r) => [r[0], r])); assert.deepEqual([z.LUQ[4], z.SEV[4], z.BNZ[4], z.JRN[4], z.GSF[4]], [15.97, 35.74, 30.87, 0.11, 52.16]); for (let i = 1; i < 27; i++) assert.ok(LIDET[i][2] >= LIDET[i - 1][2]);
  for (const l of Object.keys(M.LITTERS)) for (const c of [2, 3]) assert.ok(M.lidetLine(l, c).r2 < 0.35); assert.equal(sum(K_CLASS.map((c) => c[2])), 210); close(M.kLine(-2.2), 0, 0.002); close(M.kLog(10) / M.kLog(0), 2.27, 0.01);
});
test('7.9 carbon: conservation and the quoted shares', () => {
  const e = M.emissions(0.02, 'fall', 0, 250); close(sum([...e]), 700, 1e-6); const R = M.carbon(e); for (const y of [1, 100, 250]) close(sum(R[y]) - sum(M.START), sum([...e.slice(0, y)]), 1e-6, 'carbon');
  close(R[174][0], 905, 0.6); close(R[184][0], 856, 1); close(R[224][0], 788, 0.5); assert.ok(M.yearOf(R, 224).land < -0.5); close(M.carbon(M.emissions(0.02, 'hold', 0, 250))[224][0], 1172, 0.6);
  close((R[174][0] - 591) / 700, 0.45, 0.002); close((M.carbon(e, { plant: 0 })[174][0] - 591) / 700, 0.66, 0.002); close((M.carbon(e, { buffer: 1 })[174][0] - 591) / 700, 0.234, 0.001);
  const h = M.emissions(0.02, 'hold', 0, 250), H = M.carbon(h); close(M.yearOf(H, 224).air / h[223], 0.33, 0.005);
  const L = M.landLag(0.2, 0, 0); close(L.end, 420, 1e-9); [[0, 11.3], [20, 7.49], [50, 2.8], [100, 0.51]].forEach(([y, s]) => close(L.rows[y].sink, s, 0.01)); const D = M.landLag(0.2, 0.2, 0); close(D.rows[250].plants, 450, 1e-6); close(D.end, 330, 1e-9); for (const r of [L, D]) { let s = 0; for (let y = 0; y < 250; y++) s += (r.rows[y].sink + r.rows[y + 1].sink) / 2; close(s, r.rows[250].more, 0.6, 'sink adds up to the store'); }
  for (const b of Object.values(BUDGETS)) assert.ok(Math.abs(b.fossil[0] - b.air[0] - b.sea[0] - b.land[0]) < 0.11);
});

test('7.9 the yearly share under steady growth: fixed in the linear limit, climbing in the model', () => {
  const e = M.emissions(0.02, 'grow', 0, 250), part = (x) => { const run = M.carbon(x); return (y) => M.yearOf(run, y).air / x[y - 1]; }, model = part(e), linear = part(e.map((x) => x * 1e-3)); // small emissions: the logarithm is a straight line
  for (let y = 50; y <= 174; y++) assert.ok(model(y) > 0.425 && model(y) < 0.47); for (let y = 40; y <= 145; y++) close(model(y), 0.44, 0.012); assert.ok(model(224) > 0.52 && model(250) > model(224)); for (let y = 100; y <= 250; y++) close(linear(y), linear(174), 0.008);
  const hold = M.emissions(0.02, 'hold', 0, 250), after = part(hold); assert.ok(after(223) < 1 / 3 + 0.001 && after(224) < 1 / 3 && after(222) > 1 / 3); for (let y = 176; y <= 250; y++) assert.ok(after(y) < after(y - 1));
});

/** Run a view without a browser. */
function bench(viz) {
  const ctl = {}, buttons = {}; let draw, read, rows = [], used = new Set(), n = 0;
  const add = (k, value, o = {}) => (ctl[ctl[k] ? `${k} #2` : k] = { value, el: { hidden: false }, ...o, set(x) { this.value = o.max === undefined ? x : Math.min(o.max, Math.max(o.min, x)); } });
  const stage = (o) => { const t = { el: { style: {} }, view: [o.x, o.y], title: o.title, equal: o.equal }; const note = (c) => { if (typeof c === 'string') used.add(c); };
    return new Proxy(t, { get: (_, k) => { if (k in t) return t[k]; if (k === 'X' || k === 'Y') return (x) => 30 * x; if (k === 'ctx') return { fillRect() {}, set fillStyle(c) { note(c); } }; if (k === 'handle') return (x, y, q) => ({ x, y, set() { note(q.color); } });
      return (...a) => { const bad = JSON.stringify(a, (q, z) => (typeof z === 'number' && !Number.isFinite(z) ? 'BAD' : z)); assert.ok(!/BAD|NaN|undefined/.test(bad), `${o.title} ${String(k)} ${bad.slice(0, 300)}`);
        if (k === 'setView') { assert.ok(a[0][1] > a[0][0] && a[1][1] > a[1][0], `${o.title} ${bad}`); t.view = a; return; } if (k === 'setTicks' || k === 'setLabels') return; assert.notEqual(t.el.style.display, 'none', `${o.title} is hidden but drawn`); const style = a.at(-1); if (style && typeof style === 'object') { if (style.stroke !== false) note(style.color); note(style.fill); }
        if (k === 'rect' && t.view[1][1] !== 4) for (const y of [a[1], a[3]]) assert.ok(y >= t.view[1][0] - 1e-9 && y <= t.view[1][1] + 1e-9, `${o.title}: bar ${bad} is off ${JSON.stringify(t.view)}`);
        if (k === 'dot' && !t.equal) { const [x, y] = a; assert.ok(x >= t.view[0][0] - 1e-9 && x <= t.view[0][1] + 1e-9 && y >= t.view[1][0] - 1e-9 && y <= t.view[1][1] + 1e-9, `${o.title}: dot ${x}, ${y} is off ${JSON.stringify(t.view)}\n${JSON.stringify(Object.fromEntries(Object.entries(ctl).map(([k, c]) => [k, c.value])))}`); } }; } }); };
  const rng = () => { let s = 12345; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  viz({ stage, rng, color: (c) => c, select: (l, o, x, e) => add(l, x, { options: o.map((q) => q.value), ...e }), slider: (l, a, b, x, o = {}) => add(l, x, { ...o, min: a, max: b }), toggle: (l, x) => add(l, x, { options: [false, true] }), button: (l, f) => { buttons[l] = f; return { hidden: false }; }, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, animate: (f) => { draw = f; }, readout: (f) => { read = f; }, shareState() {}, invalidate() {}, play() {}, pause() {}, t: 0, playing: false });
  const seen = new Set();
  return { ctl, buttons, seen, count: () => n, go(t = 5) { n++; used = new Set(); draw(t); const s = read(); seen.add(s); const where = `${JSON.stringify(Object.fromEntries(Object.entries(ctl).filter(([, c]) => !c.el.hidden).map(([k, c]) => [k, c.value])))}\n${s}`; assert.ok(s && !/NaN|undefined|Infinity|null|[−+]0(\.0*)?(?![\d.])/.test(s), where); const plain = s.replace(/\*\*|\$/g, ''); assert.ok(plain.length <= 330, `${plain.length} signs: ${where}`);
    for (const [c, label] of rows) assert.ok(used.has(c), `legend “${label}” (${c}) has nothing on screen: ${where}`); const named = new Set(rows.map((r) => r[0])); for (const c of used) assert.ok(named.has(c) || ['ink', 'muted', 'grid'].includes(c), `${c} is not explained: ${where}`); return s; } };
}
const vals = (c) => c.options ?? [...new Set([c.min, c.value, c.log ? Math.sqrt(c.min * c.max) : (c.min + c.max) / 2, c.max].map((x) => (c.int ? Math.round(x) : Math.round(x * 1000) / 1000)))];
/** Every visible control to its ends alone, and all pairs of ends. */
function sweep(b, mode, extra = {}) { b.ctl.show.value = mode; Object.entries(extra).forEach(([k, x]) => { b.ctl[k].value = x; }); b.go(); const live = Object.entries(b.ctl).filter(([k, c]) => k !== 'show' && !(k in extra) && !c.el.hidden), base = live.map(([, c]) => c.value); live.forEach(([, c], i) => { for (const x of vals(c)) { c.value = x; b.go(); live.slice(i + 1).forEach(([, d], j) => { for (const y of vals(d)) { d.value = y; b.go(); } d.value = base[i + 1 + j]; }); } c.value = base[i]; }); return b.go(); }

test('7.4 every readout is true at the ends', () => {
  const b = bench(cycleViz), c = b.ctl; for (const r of ['linear', 'plants', 'dead']) for (const s of ['soil', 'plants', 'even']) sweep(b, 'closed', { 'uptake by plants': r, 'at the start': s });
  const N = 'nitrogen in all (kg per hectare)', U = 'uptake by plants'; c[U].value = 'plants'; c['at the start'].value = 'plants'; c[N].value = 1500; assert.match(b.go(), /ends at \*\*1,000 kg\*\*.*476 and 23\.8/); c[N].value = 900; assert.match(b.go(), /die out/); c[N].value = 1000; assert.match(b.go(), /die out/); c['at the start'].value = 'soil'; assert.match(b.go(), /Nothing moves.*end here as well/); c[N].value = 900; assert.match(b.go(), /Nothing moves.*end here as well/); c[N].value = 1500; assert.match(b.go(), /soil 1,500, plants 0, animals 0.*\n.*Nothing moves.*end elsewhere: soil 1,000, plants 476, animals 23\.8/); c[N].value = 1000; c[U].value = 'linear'; c['uptake (share of soil N a year)'].value = 0.04; assert.match(b.go(), /plants 117/);
  sweep(b, 'leak'); c['years since the start #2'].value = 10000; assert.match(b.go(), /ends at \*\*7,490 kg\*\*.*1,070 years/); c['leak: washed out (share of soil N a year)'].value = 0; assert.match(b.go(), /no state of rest/); sweep(b, 'brook'); c['soil pits dug each time'].value = 1000; assert.match(b.go(), /With 1,000 pits/);
});
test('7.5 every readout is true at the ends', () => {
  const b = bench(turnoverViz), c = b.ctl, put = b.buttons['set the line to stock ÷ flow']; for (const k of ['mixed', 'pipe', 'pools']) { sweep(b, 'dye', { 'inside the tank': k }); for (const t of [0, 0.5, 2.8, 14]) b.go(t); put(); assert.match(b.go(), k === 'mixed' ? /Your line fits/ : k === 'pipe' ? /better than 50/ : /better than (9|10)\./); }
  c['inflow that goes to the slow part (%)'].value = 50; c['stock that sits in the slow part (%)'].value = 50; const s = b.go(); assert.match(s, /one mixed tank/); assert.match(s, /Your line fits/); sweep(b, 'grow'); c['inflow changes by (% a year)'].value = -5; assert.match(b.go(), /without limit/); assert.match(b.go(), /too long/); assert.match(b.go(), /says \*\*70\.0 years/); c['inflow changes by (% a year)'].value = 2; assert.match(b.go(), /14\.3 years/);
});
test('7.7 every readout is true at the ends', () => {
  const b = bench(litterViz), c = b.ctl; sweep(b, 'store'); c['year'].value = 40; c['litter stops falling after year'].value = 30; assert.match(b.go(), /No litter has fallen since year 30/); sweep(b, 'bags'); assert.match(b.go(), /k = \*\*0\.64\*\*.*0\.2%.*11%/); assert.match(b.go(), /1\.57.*3\.70.*2\.4 times/); c['part of the litter that rots slowly (%)'].value = 0; assert.match(b.go(), /one year is enough/);
  c.show.value = 'sites'; for (const l of Object.keys(M.LITTERS)) for (const a of [2, 3]) for (let i = 1; i <= 27; i++) { c['leaves of'].value = l; c['set against'].value = a; c['site, from the coldest to the warmest'].value = i; const s = b.go(); assert.equal(/impossible/.test(s), LIDET[i - 1][2] < -2.18); assert.ok(!/\*\*0(\.0+)?%/.test(s), s); }
});
test('7.9 every readout is true at the ends', () => {
  const b = bench(carbonViz), c = b.ctl; for (const a of ['grow', 'hold', 'fall']) sweep(b, 'emit', { 'after year 174 they': a }); assert.match(b.go(), /land now gives carbon back/); c.year.value = 174; assert.match(b.go(), /\*\*45%\*\*/); c['buffer factor of sea water'].value = 1; assert.match(b.go(), /\*\*23%\*\*/); c['buffer factor of sea water'].value = 10; c['plants respond to CO₂ (growth per e-fold, %)'].value = 0; assert.match(b.go(), /\*\*66%\*\*/);
  c.year.value = 1; const first = b.go(); assert.match(first, /1: 0\.45 Gt C emitted.*\n.*all 0\.45 Gt C/); c['plants respond to CO₂ (growth per e-fold, %)'].value = 40; c['after year 174 they'].value = 'hold'; c.year.value = 224; assert.match(b.go(), /that year’s carbon: 33%/); c.year.value = 250; assert.match(b.go(), /that year’s carbon: 31%/);
  sweep(b, 'lag'); sweep(b, 'close'); for (const k of Object.keys(b.buttons)) { b.buttons[k](); const s = b.go(); assert.match(s, /budget closes/); }
});
