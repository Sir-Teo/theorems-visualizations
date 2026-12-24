import test from 'node:test'; import assert from 'node:assert/strict';
import * as H from '../content/mathbio/ch07a.model.shared.js'; import * as V from '../content/mathbio/ch07.viz.js'; import { BED, BED_DATES, BOYS, ILL } from '../content/mathbio/ch07.data.shared.js'; import chapter from '../content/mathbio/ch07.js'; import syllabus from '../content/mathbio/syllabus.js'; import * as M from '../assets/js/viz/math.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`)), sum = (a) => a.reduce((s, x) => s + x, 0);

test('plan: title, numbers, kinds, names and deps are the frozen ones', () => {
  const plan = JSON.parse(JSON.stringify(syllabus)).chapters.find((c) => c.n === 7); assert.equal(chapter.title, plan.title);
  assert.deepEqual(chapter.items.map((i) => i.num), ['7.1', '7.2', '7.3', '7.4']); for (const i of chapter.items) { const p = plan.items.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d))); }
});
test('7.1 the equations: conserved quantities, early growth, the turning day', () => {
  for (const [beta, gamma, s0, i0] of [[0.5, 0.2, 0.99, 0.01], [2, 0.05, 0.7, 0.3], [0.05, 1, 0.99, 0.01], [2, 1, 0.999, 0.001]]) {
    const T = H.lengthOf(beta, gamma, s0, i0), z = H.sir({ beta, gamma, s0, i0, T }), q = (k) => z.S[k] + z.I[k] - (gamma / beta) * Math.log(z.S[k]);
    for (const k of [150, 300, 600]) { near(z.S[k] + z.I[k] + z.R[k], 1, 1e-12); near(q(k), q(0), 2e-6); } const t = H.turning(z, beta, gamma), top = Math.max(...z.I); if (t === null) assert.equal(top, z.I[0]); else near(H.at(z, z.I, t), top, 5e-4);
  }
  const a = H.sir({ beta: 0.5, gamma: 0.2, s0: 1 - 1e-6, i0: 1e-6, T: 10 }); near(Math.log(a.I[600] / a.I[0]), 3, 1e-3);
  assert.equal(H.turning(H.sir({ beta: 0.5, gamma: 0.5, s0: 0.99, i0: 0.01, T: 50 }), 0.5, 0.5), null); assert.notEqual(H.turning(H.sir({ beta: 0.5, gamma: 0.49, s0: 0.99, i0: 0.01, T: 50 }), 0.5, 0.49), null); says('7.1', 'from 0.50 on');
});
test('7.1 the school: published totals and an independent fit', () => {
  assert.equal(BED.length, 14); assert.equal(BED_DATES.length, 14); assert.equal(sum(BED), 1540); near(ILL / BOYS, 0.67, 0.002); near(sum(BED) / ILL, 3.0, 0.02); const f = H.schoolFit(0); near(f.beta, 1.787, 2e-3); near(f.gamma, 0.459, 1e-3); near(f.beta / f.gamma, 3.89, 0.01); near(H.schoolTotal(f.beta, f.gamma, 0, f.i0), 746, 0.6); near(f.error * Math.sqrt(13 / 14), 16.6, 0.03, '14 days'); near(H.schoolError(f.beta, f.gamma, 0, f.i0, 80), f.error, 1e-3);
  for (const d of [-1, 1]) { assert.ok(H.schoolError(f.beta * (1 + 0.02 * d), f.gamma, 0, f.i0) > f.error); assert.ok(H.schoolError(f.beta, f.gamma * (1 + 0.02 * d), 0, f.i0) > f.error); }
  const g = H.schoolFit(249); near(H.schoolTotal(g.beta, g.gamma, 249, g.i0), 512, 2); assert.ok(g.error > f.error + 4); for (const [m, i0] of [[0, 2], [200, 0.5]]) near(H.schoolTotal(H.ratioFor(ILL, m, i0), 1, m, i0), ILL, 1e-6); assert.equal(H.ratioFor(ILL, 252, 0.3), null);
  // along the whole line that infects 512 of 763 no pair of rates comes near the beds, whatever the start
  let best = 1e9; for (const i0 of [0.02, 0.3, 2, 10]) { const r = H.ratioFor(ILL, 0, i0); for (let b = 0.5; b <= 4.5; b += 0.05) best = Math.min(best, H.schoolError(b, b / r, 0, i0)); } assert.ok(best > 60, `${best}`); says('7.1', 'infects 746', '1,540', '3.0 days', '2.2 days'); near(1 / f.gamma, 2.2, 0.03);
});
test('7.2 offspring laws, extinction and the shares of the most infectious', () => {
  for (const [R, k] of [[2, Infinity], [2, 1], [1.5, 0.16], [3, 5]]) { const p = H.offspringLaw(R, k, 1500), m = sum(p.map((x, j) => j * x)); near(sum(p), 1, 1e-9); near(m, R, 1e-8); near(sum(p.map((x, j) => j * j * x)) - m * m, R * (1 + R / k), 1e-6); }
  near(H.offspringLaw(2, 1, 1)[0], 1 / 3, 1e-12); near(H.offspringLaw(2, Infinity, 1)[0], 0.135, 1e-3); for (const [k, q] of [[Infinity, 0.0595], [1, 1 / 3], [0.16, 0.7622]]) { near(H.extinction(3, k), q, 1e-4); near(H.introductions(3, k, 6000, 8), q, 0.02); } for (const k of [0.05, 0.16, 1, Infinity]) assert.equal(H.extinction(1, k), 1); assert.equal(H.introductions(0.8, 0.3, 500, 2), 1);
  for (const random of [false, true]) { const z = H.manyCases(5, 0.1, 4, random, 0, 40000, 3), p = H.offspringLaw(2, random ? 1 : Infinity, 8); near(z.mean, 2, 0.05); p.forEach((x, j) => near(z.counts[j] / 40000, x, 0.01)); } near(H.manyCases(5, 0.1, 4, true, 0.5, 40000, 3).mean, 1, 0.03);
  let hits = 0, all = 0; const r = H.rng(5); for (let j = 0; j < 4000; j++) { const d = H.diary(r, 5, 0.1, 4, 0.25); all += d.length; hits += d.filter((x) => x.kind === 'infected').length; } near(all / 4000, 20, 0.3); near(hits / 4000, 1.5, 0.06);
  const top = (k) => { let lo = 1e-30, hi = 1e3; for (let i = 0; i < 200; i++) { const m = Math.sqrt(lo * hi); if (M.gammaQ(k, k * m) > 0.2) lo = m; else hi = m; } return M.gammaQ(k + 1, k * lo); }; near(top(0.16), 0.883, 2e-3); near(top(0.11), 0.94, 5e-3); near(top(0.64), 0.60, 5e-3); says('7.2', '88%', '60% and 94%', '0.060', '0.333', '0.762');
  for (const [R, k] of [[4, Infinity], [1.5, 0.16], [0.2, 1]]) for (let s = 1; s < 60; s++) { const t = H.tree(R, k, 8, s); assert.equal(t.total, sum(t.gens.map((g) => g.length))); assert.ok(t.total <= 700); H.radial(t.gens); for (let g = 0; g + 1 < t.gens.length; g++) assert.equal(sum(t.gens[g].map((a) => a.kids)), t.gens[g + 1].length); }
});
test('7.3 the rise follows one law; small towns: exact law against a simulation and the limit', () => {
  for (const R0 of [0.6, 1.3, 2.5, 5]) for (const s0 of [0.1, 0.3, 0.55, 0.79]) for (const i0 of [0.005, 0.2]) { const z = H.sir({ beta: R0, gamma: 1, s0, i0, T: 60, n: 4000 }), rise = Math.max(...z.I) - i0; near(rise / s0, H.riseLaw(R0 * s0), 6e-5); if (R0 * s0 <= 1) assert.equal(rise, 0); }
  near(H.riseLaw(1.1), 0.0043, 1e-4); for (const N of [2, 10, 100, 200]) for (const R0 of [0.2, 1, 3]) near(sum(H.townLaw(N, R0)), 1, 1e-12); near(H.townLaw(2, 2)[1], 0.5, 1e-12); // two people: recovery 1 against infection 2 · 1/2
  const r = H.rng(4), big = (P, n) => sum(P.filter((_, j) => j > 0.2 * n)), P = H.townLaw(100, 2); let hit = 0; for (let i = 0; i < 4000; i++) if (H.townRun(100, 2, r, 10).total > 20) hit++; near(hit / 4000, big(P, 100), 0.025); near(big(P, 100), 0.48, 5e-3); near(big(H.townLaw(1500, 2), 1500), 0.5, 3e-3); assert.ok(big(H.townLaw(10, 0.8), 10) > 0.25); near(-Math.log(0.8) / 0.2, 1.12, 0.005); says('7.3', '48%', '1.12', '0.4%');
});
test('7.4 one equation, many diseases; two groups break it', () => {
  for (const [R, z] of [[1.5, 0.5828], [2, 0.7968], [3, 0.9405], [5, 0.9930]]) near(H.finalSize(R), z, 6e-5); assert.equal(H.finalSize(1), 0); assert.equal(H.finalSize(2, 0.5), 0);
  for (const R0 of [0.4, 1, 2, 6]) for (const s0 of [0.2, 0.5, 0.8]) for (const i0 of [0.005, 0.2]) { const Z = H.finalSize(R0, s0, i0); near(Z, s0 * (1 - Math.exp(-R0 * (Z + i0))), 1e-13); assert.ok(Z > 0 && Z < s0); const z = H.sir({ beta: R0, gamma: 1, s0, i0, T: 200, n: 400 }); near(z.S[0] - z.S[400], Z, 2e-5); }
  for (const [L, m] of [[0, 1], [3, 1], [0, 10], [5, 10], [1.5, 3]]) { near(H.course({ R0: 2, L, m, T: 640, h: 0.04 }).Z.at(-1), H.finalSize(2, 1 - 1e-4, 1e-4), 1e-6); const p = H.infectiousness(2, L, m, 60, 3000); near(sum(p.map((q) => q[1])) * 0.02 - 0.01 * (p[0][1]), 2, 0.012); }
  const care = [[0, 1], [3, 1], [0, 10]].map(([L, m]) => H.course({ R0: 2, L, m, care: 20, T: 640, h: 0.04 }).Z.at(-1)); assert.ok(Math.max(...care) < 0.66 && Math.max(...care) - Math.min(...care) > 0.1);
  for (const R0 of [1.1, 2, 5]) for (const p of [0.05, 0.2, 0.5]) for (const ratio of [1, 6, 20]) for (const own of [0, 0.5, 0.9]) { const o = { R0, p, ratio, own }, g = H.groups(o), [[a, b], [c, d]] = g.K, rho = (a + d) / 2 + Math.sqrt(((a - d) / 2) ** 2 + b * c); near(rho, R0, 1e-10); assert.ok(g.total <= H.finalSize(R0) + 1e-9); if (ratio === 1) near(g.total, H.finalSize(R0), 1e-8); near(H.groupsRun(o, 1e-6, 0.03).total, g.total, 2e-4, JSON.stringify(o)); }
  near(H.groups({ R0: 2, p: 0.2, ratio: 6, own: 0 }).total, 0.377, 6e-4); near(-Math.log(1 - 512 / 763) / (512 / 763), 1.66, 0.004); says('7.4', '37.7%', '79.7%', '1.66', '58.3%', '99.3%');
});

/* Runs the views without a browser, to test what readouts and legends say. */
function run(fn) {
  const controls = [], buttons = {}, stages = []; let draw, read, legend; const add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false, style: {} }, ...o, set: (x) => { c.value = o.int ? Math.round(x) : x; } }; controls.push(c); return c; };
  const stage = (o) => { const s = { o, el: { style: {} }, xr: o.x, yr: o.y, calls: [], handles: [], X: (x) => ((x - s.xr[0]) / (s.xr[1] - s.xr[0])) * 300, Y: (y) => ((s.yr[1] - y) / (s.yr[1] - s.yr[0])) * 300, setTicks() {}, setTitle: (q) => { s.title = q; }, setView: (x, y) => { assert.ok([...x, ...y].every(Number.isFinite) && x[1] > x[0] && y[1] > y[0], `${o.title} ${x} ${y}`); s.xr = x; s.yr = y; }, heat: (f, q) => { for (const x of s.xr) for (const y of s.yr) assert.ok(Number.isFinite(f(x, y))); s.calls.push(['heat', [{ color: q.color }]]); }, contour: (f, l, q) => { s.calls.push(['contour', [q]]); }, field: () => {}, handle: (x, y, q) => { const h = { x, y, ...q, set: (a, b) => { h.x = a; h.y = b; } }; s.handles.push(h); return h; } }; s.ctx = new Proxy({}, { get: () => () => {}, set: (t, k, x) => { if (k === 'fillStyle') s.calls.push(['ctx', [{ color: x }]]); return true; } }); stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { t.calls.push([k, a]); }), set: (t, k, x) => { t[k] = x; return true; } }); };
  let time = 5; fn({ M, stage, color: (c) => c, select: (l, o, d) => add(l, d, { options: o.map((q) => q.value ?? q) }), slider: (l, a, b, d, o = {}) => add(l, d, { min: a, max: b, int: o.int }), button: (l, f) => { buttons[l] = f; return { hidden: false }; }, invalidate() {}, shareState() {}, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, animate: (f) => { draw = () => f(time); }, readout: (f) => { read = f; } });
  const go = (set = {}, t = 5) => {
    time = t; for (const [l, x] of Object.entries(set)) { const q = controls.filter((c) => c.label.includes(l)), c = q.find((e) => !e.el.hidden) ?? q[0]; assert.ok(c, l); if (c.options) assert.ok(c.options.includes(x), x); else assert.ok(x >= c.min && x <= c.max, `${l} ${x}`); c.value = x; if (l === 'show') draw(); } stages.forEach((s) => { s.calls = []; }); draw(); const out = read(), at = JSON.stringify(set) + out, plain = out.replace(/\*\*|\$|\\[a-z]+|\\/g, '');
    assert.doesNotMatch(out, /NaN|undefined|Infinity|null|−0(\.0+)?(?![.\d])/, at); assert.ok(plain.length <= 300, `${plain.length} characters ${at}`);
    const shown = stages.filter((s) => s.el.style.display !== 'none'), used = JSON.stringify(shown.flatMap((s) => [...s.calls, ...s.handles.map((h) => ({ color: h.color }))]));
    for (const r of legend) assert.ok(used.includes(`"${r[0]}"`), `legend ${r[1]} ${at}`); const named = new Set([...legend.map((q) => q[0]), 'ink', 'muted', 'faint', 'grid']); for (const q of used.matchAll(/"(?:color|fill)":"(\w+)"/g)) assert.ok(named.has(q[1]), `${q[1]} without a legend entry ${at}`);
    for (const s of shown) { for (const [k, a] of s.calls) { const bad = (x) => (Array.isArray(x) ? x.some(bad) : typeof x === 'number' && !Number.isFinite(x)); assert.ok(!bad(a), `${k} ${at}`); if (k === 'dot') assert.ok(a[0] >= s.xr[0] - 1e-9 && a[0] <= s.xr[1] + 1e-9 && a[1] >= s.yr[0] - 1e-9 && a[1] <= s.yr[1] + 1e-9, `${s.o.title}: dot off the chart ${a.slice(0, 2)} in ${s.xr} ${s.yr} ${at}`); } for (const h of s.handles) assert.ok(h.x >= s.xr[0] && h.x <= s.xr[1] && h.y >= s.yr[0] && h.y <= s.yr[1], at); }
    return out;
  };
  return Object.assign(go, { buttons, stages, controls, set legend(x) {}, get legend() { return legend; } });
}
test('7.1 readouts', () => {
  const r = run(V.sirViz); for (const b of [0.05, 0.5, 2]) for (const g of [0.05, 0.2, 1]) for (const i of [1, 10, 300]) for (const t of [0, 5, 23.99]) { const o = r({ 'transmission rate': b, 'recovery rate': g, 'infected at the start': i }, t); if (b * (1000 - i) <= 1000 * g) assert.match(o, /win from the first moment/); else assert.match(o, /equal once/); }
  assert.match(r({ show: 'school' }), /746 boys/); for (const m of [0, 100, 249, 300]) { r({ 'boys immune': m }); r.buttons['best fit for this number of immune boys'](); r(); for (const b of [0.5, 4.5]) for (const g of [0.1, 1.2]) for (const i of [0.02, 10]) r({ 'transmission rate': b, 'recovery rate': g, 'infectious boys': i }); }
  r({ 'boys immune': 249 }); r.buttons['best fit for this number of immune boys'](); assert.match(r(), /513 boys/); const f = H.schoolFit(249); near(f.beta / f.gamma, 10.2, 0.05); near(f.error, 22, 0.5); near(H.schoolFit(0).error, 17, 0.5); says('7.1', '= 10.2 instead of 8.14', 'error of 22 boys', 'the error is 17');
});
test('7.2 readouts', () => {
  const r = run(V.r0Viz); for (const c of [1, 5, 10]) for (const p of [1, 10, 20]) for (const d of [1, 10]) for (const l of ['same', 'random']) for (const s of [0, 50, 90]) r({ 'meetings per day': c, 'chance of infection': p, 'days infectious': d, 'length of the': l, 'already immune': s });
  r({ show: 'tree' }); for (const R of [0.2, 1, 1.5, 4]) for (const l of ['alike', 'random', 'few']) for (const g of [1, 4, 8]) for (let i = 0; i < 6; i++) { r({ R_0: R, 'cases differ': l, generations: g }); r.buttons['another tree'](); }
  r({ show: 'few' }); for (const R of [0.5, 0.9, 1, 1.1, 5]) for (const k of [0.05, 0.16, 1, 10]) { const o = r({ R_0: R, evenness: k }); if (R <= 1) assert.match(o, /chance \*\*1\*\*/); if (k === 0.16) assert.match(o, /\*\*88%\*\*/); }
});
test('7.3 readouts', () => {
  const r = run(V.thresholdViz); for (const R of [0.5, 1, 1.25, 2, 5]) for (const m of [0, 20, 49, 75]) for (const i of [0.5, 1, 20]) { const o = r({ R_0: R, 'immune at': m, 'infected at': i }), x = (R * (100 - m - i)) / 100; assert.match(o, Math.abs(x - 1) < 1e-9 ? /exactly 1/ : x > 1 ? /first \*\*rises/ : /only falls/, `${x}`); }
  { r({ R_0: 2.5, 'immune at': 20, 'infected at': 2 }); const dots = r.stages[0].calls.filter((c) => c[0] === 'dot').map((c) => c[1]); assert.equal(dots.length, 10, 'ten other starts'); assert.ok(dots.every(([x, y]) => Math.hypot(x - 0.78, y - 0.02) > 0.05)); says('7.3', 'eleven starts'); }
  assert.match(r({ R_0: 2, 'immune at': 49, 'infected at': 1 }), /exactly 1/); r({ show: 'towns' }); for (const n of [10, 20, 40, 100, 200]) for (const R of [0.2, 0.8, 2, 5]) r({ 'people in the town': n, R_0: R });
  r({ show: 'dense' }); for (const l of ['dens', 'same']) for (const R of [0.4, 1, 1.25, 3]) for (const m of [0, 40, 80]) r({ 'meetings per person': l, 'per km': R, 'immune in every': m }); r({ 'meetings per person': 'dens', 'per km': 3, 'immune in every': 0 });
});
test('7.4 readouts: equation and integration agree at every setting', () => {
  const r = run(V.finalViz), two = (o, re) => { const q = re.exec(o); assert.ok(q, o); return q.slice(1).map(Number); }; for (const R of [0.3, 1, 1.05, 2, 6]) for (const m of [0, 50, 80]) for (const i of [0, 5, 20]) { const o = r({ R_0: R, 'immune at': m, 'infected at': i }), q = /\*\*([\d.]+)%\*\* of all.*\*\*(?:less than )?([\d.]+)%\*\*/.exec(o); if (q) near(+q[1], +q[2], 0.011, o); }
  r({ show: 'course' }); for (const R of [1.2, 2, 5]) for (const L of [0, 5]) for (const m of [1, 10]) for (const c of [0, 1, 50]) { const o = r({ R_0: R, 'latent time': L, 'infectious stages': m, caution: c }); if (!c) { const q = [...o.matchAll(/([\d.]+)%/g)].map((e) => +e[1]); assert.equal(new Set(q).size, 1, o); } }
  r({ show: 'groups' }); for (const R of [1.1, 2, 5]) for (const p of [5, 50]) for (const x of [1, 6, 20]) for (const w of [0, 90]) { const o = r({ R_0: R, 'busy group': p, 'busy person': x, 'own group': w }), [a, b] = two(o, /together reach \*\*([\d.]+)%\*\* \(integration in time: ([\d.]+)%/); near(a, b, 0.11, o); }
});
