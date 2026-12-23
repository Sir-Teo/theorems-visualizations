import test from 'node:test'; import assert from 'node:assert/strict';
import * as A from '../content/bighist/ch07a.model.shared.js'; import * as V from '../content/bighist/ch07.viz.js';
import { PHASES, EXAMS, ENTRY, US, DYNASTIES } from '../content/bighist/ch07.data.shared.js';
import { rng } from '../assets/js/viz/math.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const war = (o = {}, dt = 0.2, T = 6000) => A.run('nsw', { ...A.NSW, ...o }, [1, 0, 0], T, { dt, keep: Math.round(1 / dt) });
test('7.1 with war: the published cycle, step size, and the quoted periods', () => {
  for (const dt of [0.02, 0.1, 0.2]) near(A.period(war({}, dt)), 235.5, 1.2, 'dt ' + dt);
  for (const [o, P] of [[{ r: 0.008 }, 426], [{ r: 0.01 }, 344], [{ r: 0.02 }, 181], [{ r: 0.03 }, 127], [{ beta: 0.15 }, 345], [{ beta: 0.6 }, 102], [{ c: 0 }, 122], [{ c: 3 }, 272]]) { assert.equal(Math.round(A.period(war(o, 0.1))), P, JSON.stringify(o)); near(A.period(war(o, 0.05)), P, 0.6); near(A.period(war(o, 0.5, 5000)), P, 1.2, 'coarse'); } assert.equal(A.period(war({ beta: 0.8 })), null);
  const q = war(), late = q.N.slice(1000); near(Math.min(...late), 1.13, 0.02); near(Math.max(...late), 2.8, 0.02); assert.ok(Math.min(...q.S) === 0 && Math.min(...q.W) === 0);
  const strain = A.phases(q).filter((z) => z[0] === 'strain').at(-2); near(q.N[strain[1]], 3 * (1 - 0.25), 0.02); // reserves peak where revenue meets spending
});
test('7.1 without war: one rise and fall, restart only after a loss above beta; the rival model cycles past k0 = 2.095', () => {
  const run = (o, blow) => A.run('dfm', { ...A.DFM, ...o }, [0.5, 0, 0], 1500, { dt: 0.2, keep: 5, blow }), q = run({}), gone = q.S.findIndex((s, i) => i && s === 0); near(gone, 246, 2); near(q.N.at(-1), 1, 1e-3); assert.equal(Math.max(...q.S.slice(gone)), 0);
  for (const beta of [0.15, 0.25, 0.4]) { assert.ok(Math.max(...run({ beta }, { t: 700, share: beta - 0.03 }).S.slice(702)) < 0.02); assert.ok(Math.max(...run({ beta }, { t: 700, share: beta + 0.1 }).S.slice(702)) > 0.1); }
  assert.ok(A.wealthRest({ ...A.DWM, k0: 2.09 }).growth < 0 && A.wealthRest({ ...A.DWM, k0: 2.1 }).growth > 0);
  const swing = (k0, dt) => { const n = A.run('dwm', { ...A.DWM, k0 }, [0.5, 0.01, 0], 16000, { dt, keep: Math.round(4 / dt) }).N.slice(-150); return Math.max(...n) - Math.min(...n); }; assert.ok(swing(1.8, 0.4) < 1e-3); for (const k of [2.2, 2.4, 2.6]) near(swing(k, 0.1), A.wageAt(A.SWING, k), 0.01, 'k0 ' + k);
  near(A.wealthRest({ ...A.DWM, k0: A.HOPF }).growth, 0, 1e-9); for (const k of [1, 1.8, 2.05]) assert.equal(A.wageAt(A.SWING, k), 0); // the lasting swing at 2.1 lies between a run started inside the cycle and one started outside
  for (const [side, y0] of [[-1, 0.12], [1, 0.5]]) { const e = A.wealthRest({ ...A.DWM, k0: 2.1 }), n = A.run('dwm', { ...A.DWM, k0: 2.1 }, [e.N + side * y0 / 2, e.S, 0], 40000, { dt: 0.2, keep: 5 }).N.slice(-1000), z = Math.max(...n) - Math.min(...n); assert.ok(side * (z - 0.186) > -0.005, `${z}`); }
  for (const b of [0.15, 0.25, 0.4]) near(A.lifetime({ ...A.DFM, beta: b }), A.lifetime({ ...A.DFM, beta: b }, 1200, 0.05), 1.5); near(A.lifetime(A.DFM), 246, 1.5);
});
test('7.1 record: means of the source, one direction, and what a history without any cause shows', () => {
  const eu = PHASES.filter((p) => p[1] !== 'China'), cn = PHASES.filter((p) => p[1] === 'China'); assert.deepEqual([eu.length, cn.length], [7, 8]); near(mean(eu.map((p) => p[5])), 0.63, 0.01); near(mean(eu.map((p) => p[6])), 3.85, 0.05); near(mean(cn.map((p) => p[5])), 3.44, 0.02); near(mean(cn.map((p) => p[6])), 11.29, 0.02);
  for (const p of PHASES) assert.ok(p[2] < p[3] && p[3] < p[4] && p[6] > p[5]); const r = PHASES.map((p) => p[6] / p[5]).sort((a, b) => a - b); near(r[7], 5.2, 0.05);
  const more = (d) => { const c = A.nullCycles(rng, d, 400); return c.filter((z) => z[1] > z[0]).length / c.length; }; assert.ok(more(0) < 0.55); assert.ok(more(0.03) > 0.7); assert.ok(more(0.06) > more(0.01)); A.NULL_MORE.forEach((p, d) => near(p, more(d / 100), 0.07, 'share ' + d));
});
test('7.2: elite equations, frozen factors, exam counts, and the objection', () => {
  const path = [[0, 1], [12, 0.9], [24, 0.75], [36, 0.7], [48, 0.85], [60, 0.98]], z = A.elitePath(path).at(-1), fine = A.elitePath(path, { sub: 200 }).at(-1); near(z.e, 2.25, 0.02); near(z.full, 5.05, 0.05); near(z.full, fine.full, 0.02);
  let sum = 1; for (let i = 0; i < 60000; i++) { const w = A.wageAt(path, (i + 0.5) / 1000); sum += (0.1 * (1 - w)) / w / 1000; } near(z.e, sum, 1e-3);
  near(A.elitePath(path, { hold: 'wage' }).at(-1).psi, z.full * 0.98, 0.01); for (const q of A.elitePath(path.map(([t]) => [t, 1]))) near(q.psi, 1, 1e-9);
  assert.ok(Math.min(...A.elitePath(path.map(([t]) => [t, 1.15])).map((q) => q.e)) > 0.2);
  EXAMS.forEach(([, n, d], i) => near(n / d, [16.2, 15.6, 19.3, 28.7, 18.3][i], 0.06)); ENTRY.forEach((e) => assert.ok(e[1] + e[2] < 100));
  const grow = (y, m) => A.product(A.usFactors(US.at(-1), m)) / A.product(A.usFactors(US[y - 1967], m)); assert.equal(US.at(-1)[0], 2011); near(grow(1969, 0), 21.9, 0.2); near(grow(1969, 1), 21.1, 0.2); near(grow(1990, 0), 7.1, 0.1); near(grow(1990, 1), 2.8, 0.1);
  const eps = US.map((q) => q[7]), top = US.map((q) => q[9]); assert.ok(eps.at(-1) < eps[13] && top.at(-1) > top[13]);
});
test('7.5: threshold b = h/4, closed cycle, lifetimes, dynasties', () => {
  const p = A.ASAB, end = (o, S = 0.25, dt) => A.asabiya({ ...p, ...o }, 0.2, S, 400, dt).end; near(end({}), 49.1, 0.2); near(end({}, 0.25, 0.005), end({}), 0.1); near(end({ b: 0.1 }), 28.4, 0.2);
  for (const b of [0.1, 0.18, 0.24]) for (const a of [0.02, 0.03, 0.05]) { const e = A.rest({ ...p, a, b }); assert.ok(e.re > 0); near(e.re, 0.5 * e.S * (1 - 4 * b), 1e-9); }
  for (const S of [0.15, 0.25, 0.4, 0.7]) for (const b of [0.1, 0.15, 0.2, 0.23]) assert.ok(A.asabiya({ ...p, b }, 0.2, S, 3000).end !== null, `falls ${S} ${b}`);
  assert.equal(end({ b: 0.25 }), null); assert.equal(end({ b: 0.3 }), null); near(A.asabiya({ ...p, b: 0.3 }, 0.2, 0.25, 1500).A.at(-1), 0.6, 0.01); near(A.rest({ ...p, b: 0.25 }).re, 0, 1e-12);
  const q = A.asabiya({ ...p, b: 0.25 }, 0.2, 0.25, 2000), pk = A.turns(q.t, q.A, 0.02).filter((z) => z.kind === 'peak'); near(pk[1].x, pk.at(-1).x, 0.005);
  const L = DYNASTIES.map((d) => d[2] - d[1]).sort((a, b) => a - b); assert.equal(L.length, 14); assert.equal(L.filter((x) => x <= 120).length, 5); near((L[6] + L[7]) / 2, 132, 0.6);
});
test('7.5 map: rules keep solidarity in range, shares add to one, reach decides the size of the largest polity', () => {
  const big = (h) => mean([1, 2, 3].map((s) => { const R = A.frontier(h, s, rng), out = []; for (let i = 0; i < 400; i++) { R.step(); if (i > 100) { const st = [...A.stats(R.Es.at(-1), R.Ss.at(-1), 21).values()]; out.push(Math.max(...st.map((z) => z.size)) / 441); assert.ok(st.reduce((a, z) => a + z.size, 0) <= 441); } } for (const S of R.Ss) for (const x of S) assert.ok(x >= 0 && x <= 1); return mean(out); })); const a = big(1), b = big(2); near(a, 0.235, 0.03); near(b, 0.58, 0.05);
  const empty = (h) => Array.from({ length: 20 }, (_, s) => { const R = A.frontier(h, s + 1, rng); for (let i = 0; i < 500; i++) R.step(); return R.Es.at(-1).some((e) => e) ? 0 : 1; }).reduce((x, y) => x + y); assert.equal(empty(3), 10); assert.equal(empty(2), 0);
});
/* A headless page: controls can be set, drawings are swallowed, the readout is returned as text. */
function reader(view) {
  const c = {}, buttons = {}, handles = []; let draw, text, legend, bad = [];
  const check = (args) => { for (const a of args.flat(3)) if (typeof a === 'number' && !Number.isFinite(a)) bad.push(a); };
  const stage = () => new Proxy({ el: { style: {} }, ctx: new Proxy({}, { get: () => () => {}, set: () => true }) }, { get: (o, k) => (k in o ? o[k] : k === 'X' || k === 'Y' ? (x) => 10 * x : k === 'handle' ? (x, y) => { const h = { x, y, set(a, b) { h.x = a; h.y = b; }, onDrag() {} }; handles.push(h); return h; } : k === 'clip' ? (f) => f?.() : (...a) => { if (['path', 'dot', 'dots', 'rect', 'vline', 'hline', 'setView'].includes(k)) check(a.filter((z) => z)); }) });
  view({ select: (n, opts, d, o = {}) => (c[n] = { value: d, el: {}, opts, set(x) { this.value = x; o.onChange?.(x); } }), slider: (n, min, max, d) => (c[n] = { value: d, min, max, el: {}, set(x) { this.value = x; } }), button: (n, f) => { buttons[n] = f; return { el: {} }; }, stage, legend: (l) => { legend = l; }, animate: (f, o) => { draw = () => { f(o.still); f(0); f(o.period); f(o.still); }; }, render: (f) => { draw = f; }, readout: (f) => { text = f; }, rng, color: () => '#000' });
  return { c, buttons, handles, read: (o = {}) => { for (const [k, x] of Object.entries(o)) { const n = Object.keys(c).find((q) => q.startsWith(k)); assert.ok(n, k); c[n].set(x); } bad = []; draw(); const t = text(); if (process.env.SHOW) console.log(JSON.stringify(o), '\n  ' + t.replace('\n', '\n  ')); assert.doesNotMatch(t, /NaN|Infinity|undefined|null|e[+-]\d|—/); assert.equal(bad.length, 0, JSON.stringify(o)); assert.ok(t.split('\n').length <= 3 && legend.length >= 2); return t; } };
}
test('readout 7.1: true at the ends of every control', () => {
  const R = reader(V.secularViz); assert.match(R.read(), /every \*\*236 years/); for (const r of [0.8, 3]) for (const b of [0.15, 0.4, 0.8]) for (const c of [0, 3]) { const t = R.read({ population: r, 'state spending': b, land: c }), P = A.period(war({ r: r / 100, beta: b, c }, 0.1)); assert.match(t, P ? new RegExp(`\\*\\*${Math.round(P)} years`) : /No lasting cycle/); }
  R.read({ show: 'two', population: 2, 'state spending': 0.25 }); for (const r of [0.8, 2, 3]) for (const b of [0.15, 0.25, 0.45, 0.5, 0.8]) for (const x of [0, 25, 60]) { const t = R.read({ population: r, 'state spending': b, 'people lost': x }); if (b >= 0.5) assert.match(t, /no state forms/); }
  // the sentence about the blow agrees with the run, also where population has not yet come back to 1
  for (const r of [0.8, 1, 1.2, 2, 3]) for (const b of [0.15, 0.2, 0.25, 0.3, 0.49]) { const p = { ...A.DFM, r: r / 100, beta: b }, go = (blow) => A.run('dfm', p, [0.5, 0, 0], 1200, { dt: 0.2, keep: 5, blow }), S = go().S; if (S[700] > 0) continue;
    for (let x = 5; x <= 60; x += 5) { const t = R.read({ population: r, 'state spending': b, 'people lost': x }), rises = Math.max(...go({ t: 700, share: x / 100 }).S.slice(701)) > 0, said = +t.match(/(?:more than) ([\d.]+)%/)[1]; assert.equal(/a new state rises/.test(t), rises, `${r} ${b} ${x}`); assert.equal(/is not enough/.test(t), x <= said); } }
  assert.match(R.read({ population: 0.8, 'state spending': 0.25, 'people lost': 55 }), /more than 58%[^]*1\.78/); assert.match(R.read({ 'state spending': 0.15, 'people lost': 30 }), /still stands when the blow strikes/);
  for (const k of [1, 2, 2.05, 2.1, 2.6]) assert.match(R.read({ 'two equations': 'wealth', 'people the land': k }), k > 2.095 ? /do not die out/ : /die out/); for (const l of [0, 6]) for (const i of [1, 15]) R.read({ show: 'data', invented: l, cycle: i }); for (const [l, x] of [[1, /less than 0\.1%/], [2, /about 1%/], [3, /about 4%/], [6, /about 25%.*weak evidence/]]) assert.match(R.read({ invented: l }), x);
});
test('readout 7.2: true at the ends of every control', () => {
  const R = reader(V.eliteViz); assert.match(R.read(), /2\.25.*5\.05[^]*year 60/); for (const b of Object.values(R.buttons)) { b(); for (const h of ['none', 'wage', 'numbers', 'income']) for (const s of [-1, 0, 1.5]) R.read({ hold: h, growth: s }); } R.read({ hold: 'none', growth: 0 }); for (const y of [0.6, 1.15]) { R.handles.forEach((h) => { h.y = y; }); R.read(); }
  R.buttons.rise(); assert.doesNotMatch(R.read({ growth: -1 }), /stays below 1/); R.buttons.level(); assert.match(R.read(), /as many elite people per head as before[^]*Fewer posts alone multiply the index by 1\.82.*the wage plays no part/); R.read({ growth: 0 });
  [0.97, 1, 0.95, 0.68, 1.07, 0.82].forEach((y, i) => { R.handles[i].y = y; }); assert.doesNotMatch(R.read({ growth: 0.4 }), /stays below 1/); assert.doesNotMatch(R.read({ growth: 0 }), /stays below 1/);
  R.read({ show: 'qing' }); for (let i = 1; i <= 5; i++) for (let j = 1; j <= 5; j++) R.read({ compare: i, with: j }); assert.match(R.read({ compare: 3, with: 4 }), /fewer degrees/); assert.equal(R.read({ compare: 4, with: 3 }), R.read({ compare: 3, with: 4 })); for (const y of [1967, 1969, 1980, 2000]) R.read({ show: 'us', 'set everything': y }); assert.match(R.read(), /measured ×1\.03/);
});
test('readout 7.5: true at the ends of every control', () => {
  const R = reader(V.khaldunViz); assert.match(R.read(), /120 years\*\*\. 5 of/); for (const g of [2, 5]) for (const y of [20, 50]) R.read({ generations: g, years: y }); R.read({ show: 'pair' }); const h = R.handles[0];
  for (const [x, y] of [[0.2, 0.25], [0.05, 0.05], [0.95, 0.95], [0.05, 0.95]]) for (const b of [0.1, 0.24, 0.25, 0.26, 0.4]) for (const a of [0.01, 0.03, 0.06]) { h.set(x, y); const t = R.read({ width: b, pressure: a }), end = A.asabiya({ ...A.ASAB, a, b }, x, y).end; assert.equal(/gone at time/.test(t), end !== null); if (end !== null) { const q = A.asabiya({ ...A.ASAB, a, b }, x, y); assert.equal(/only shrinks/.test(t), Math.max(...q.A) <= x + 1e-9, `${x} ${y} ${b} ${a}`); } }
  h.set(0.2, 0.25); assert.match(R.read({ width: 0.1, pressure: 0.06 }), /only shrinks and is gone at time \*\*6\.12/);
  for (const r of [1, 2, 3]) for (const s of [1, 3, 5]) R.read({ show: 'map', reach: r, history: s }); assert.doesNotMatch(R.read({ reach: 1.25, history: 1 }), /no polity grows large/);
});
