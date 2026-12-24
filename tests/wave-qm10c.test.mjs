import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/qm/ch10c.model.shared.js'; import * as D from '../content/qm/ch10c.data.shared.js'; import * as V from '../content/qm/ch10c.viz.js'; import chapter from '../content/qm/ch10-c.js'; import syllabus from '../content/qm/syllabus.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), EV = M.HARTREE, text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));

test('entries match the plan', () => { const plan = syllabus.chapters.find((c) => c.n === 10).items; assert.deepEqual(chapter.items.map((i) => i.num), ['10.8', '10.9', '10.10']); for (const i of chapter.items) { const p = plan.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); for (const d of p.deps) assert.ok(i.deps.includes(d)); for (const r of p.refs) assert.ok(i.refs.some((x) => x.startsWith(r))); assert.ok(!/[^\\]'s |"/.test([i.statement, i.idea, i.caption, i.scope].join(' ')), 'curly quotes'); } });

/* ── 10.8 ── */
test('10.8: radial integrals against exact values', () => {
  // charge Z = 2 in both: J(1s2s) = 17/81 Z, K(1s2s) = 16/729 Z, J(1s2p) = 59/243 Z, K(1s2p) = 112/6561 Z hartree
  const s = M.heOrbitals(2, 0, 2), p = M.heOrbitals(2, 1, 2); near(s.J, 34 / 81, 2e-5); near(s.K, 32 / 729, 1e-5); near(p.J, 118 / 243, 2e-5); near(p.K, 224 / 6561, 1e-5); near(s.S, 0, 1e-6); near(s.h, -0.5, 1e-9);
  for (const { n, l } of M.PAIRS) for (const z of [0.8, 1.3, 2]) { const o = M.heOrbitals(n, l, z); assert.ok(o.K > 0 && o.J > o.K, `${n}${l}`); }
});
test('10.8: levels, splittings and quoted numbers', () => {
  [0.79616, 0.25392, 0.20185, 0.07994, 0.00042, 0.07961, 0.03418].forEach((x, i) => near(M.PAIRS[i].split, x, 1e-5)); M.PAIRS.forEach((p) => assert.ok(p.triplet < p.singlet));
  near(M.heModel(2, 0, 2).twoK, 2.389, 0.001); says('10.8', '2.4 eV for 1s2s, measured are 0.80'); near(M.heModel(2, 1, 1.06).twoK, 0.254, 0.006); assert.ok(M.PAIRS[0].split / M.heModel(2, 0, 1.06).twoK > 10);
  // no single charge brings all nine within a factor of two
  for (let z = 0.8; z <= 2; z += 0.02) assert.ok(M.PAIRS.some((p) => { const q = M.heModel(p.n, p.l, z).twoK / p.split; return q > 2 || q < 0.5; }));
  const z3 = M.best2p('triplet'), z1 = M.best2p('singlet'), a = M.parts2p(z3, 'triplet'), b = M.parts2p(z1, 'singlet'); near(z3, 1.088, 5e-4); near(z1, 0.965, 5e-4); says('10.8', '1.088 and 0.965'); near(-(a.Vn + a.Ve) / a.T, 2, 0.01); near(-(b.Vn + b.Ve) / b.T, 2, 0.01); assert.ok(a.Ve > b.Ve && a.Vn < b.Vn); near((a.E - b.E) * EV, -0.225, 0.001);
  for (const [q, s] of [[a, 'triplet'], [b, 'singlet']]) assert.ok((q.E + 2) * EV > M.PAIRS[1][s], 'variational bound'); const same = M.parts2p(2, 'triplet'), o = M.parts2p(2, 'singlet'); near(same.T, o.T, 1e-12); near((same.Ve - o.Ve) * EV, -1.858, 0.001);
});
test('10.8: distributions of the distance', () => {
  near(M.meanOf('acc3', 'pair'), 4.446, 0.002); near(M.meanOf('acc1', 'pair'), 5.284, 0.003); near(M.meanOf('acc3', 'nuc'), 2.55, 0.004); near(M.meanOf('acc1', 'nuc'), 2.98, 0.004); assert.ok(M.meanOf('same3', 'pair') > M.meanOf('same1', 'pair') + 0.03);
  for (const k of ['same3', 'same1', 'acc3', 'acc1']) for (const w of ['pair', 'nuc']) near(M.shareBelow(k, w, 20), 1, 2e-3, k); for (const [t, s] of [['same3', 'same1'], ['acc3', 'acc1']]) assert.ok(M.shareBelow(t, 'pair', 1) < M.shareBelow(s, 'pair', 1)); assert.ok(M.shareBelow('acc3', 'pair', 3) > 1.5 * M.shareBelow('acc1', 'pair', 3));
  // the 1/r12 mean of the table is the repulsion of the variational calculation
  for (const [k, x] of [['acc3', 0.2682], ['acc1', 0.2494]]) { const f = M.smooth(D.PAIR.u, D.PAIR[k].pair); let s = 0; for (let i = 0; i < 4000; i++) { const u = (i + 0.5) / 200; s += f(u) / u / 200; } near(s, x, 4e-4); }
});

/* ── 10.9 ── */
test('10.9: orders, exceptions, best fixed order', () => {
  const count = (o) => M.TABLE.filter((a) => M.same(M.fill(o, a.Z), a.occ)).length; M.TABLE.forEach((a) => assert.equal(Object.values(a.occ).reduce((x, y) => x + y, 0), a.Z, a.symbol)); assert.equal(count(M.SUBS), 88); assert.equal(count(M.HYDROGEN), 27); says('10.9', '27 of 108', 'reaches 88');
  assert.equal(M.TABLE.filter((a) => !M.same(M.fill(M.SUBS, a.Z), a.occ)).map((a) => a.symbol).join(' '), 'Cr Cu Nb Mo Ru Rh Pd Ag La Ce Gd Pt Au Ac Th Pa U Np Cm Lr'); assert.equal(M.TABLE.find((a) => !M.same(M.fill(M.HYDROGEN, a.Z), a.occ)).symbol, 'K');
  const n = 19, cap = M.SUBS.map(M.room), occ = M.TABLE.map((a) => M.SUBS.map((s) => a.occ[s] ?? 0)), best = new Int16Array(1 << n).fill(-1); best[0] = 0; let top = 0; // all orders, by dynamic programming over the sets of full subshells
  for (let m = 0; m < 1 << n; m++) { if (best[m] < 0) continue; let N = 0; for (let i = 0; i < n; i++) if ((m >> i) & 1) N += cap[i]; top = Math.max(top, best[m]); if (N >= 108) continue; for (let i = 0; i < n; i++) if (!((m >> i) & 1)) { let c = 0; for (let Z = N + 1; Z <= Math.min(108, N + cap[i]); Z++) { let ok = 1; for (let j = 0; j < n && ok; j++) ok = occ[Z - 1][j] === (j === i ? Z - N : (m >> j) & 1 ? cap[j] : 0); c += +ok; } const q = m | (1 << i); best[q] = Math.max(best[q], best[m] + c); } }
  assert.equal(top, 88); const cells = new Set(M.TABLE.map((a) => M.cell(a.Z).join())); assert.equal(cells.size, 108); assert.deepEqual(M.cell(57), [2, 7.3]); assert.deepEqual(M.cell(72), [3, 5]); assert.deepEqual(M.cell(86), [17, 5]); assert.deepEqual(M.cell(103), [16, 8.3]);
});
test('10.9: Hund’s rules against the listed levels', () => {
  const run = (b) => M.TABLE.map((a) => ({ a, ...M.hundTest(a, b) })).filter((r) => r.ok !== null && r.open.length), good = (b) => run(b).filter((r) => r.ok).length; assert.equal(run(0).length, 84); assert.equal(good(0), 83); assert.equal(run(0).find((r) => !r.ok).a.symbol, 'Ce'); says('10.9', '83 of 84', 'the 12 atoms with two open'); assert.equal(run(0).filter((r) => r.open.length === 2).length, 12); for (const b of [1, 2, 3]) assert.ok(good(b) < 60);
  for (const b of [0, 1, 2, 3]) for (const a of M.TABLE) { const h = M.hund(a.occ, b); for (const s of h.boxes) { assert.equal(s.up.length + s.down.length, a.occ[s.s]); assert.ok(new Set(s.up).size === s.up.length && [...s.up, ...s.down].every((m) => Math.abs(m) <= s.l)); } if (h.open.length) assert.equal(h.boxes.reduce((x, s) => x + s.up.length - s.down.length, 0), h.S2, a.symbol + b); assert.ok(!h.term.includes('undefined')); }
  assert.equal(M.hund(M.parse('[Ne] 3s2 3p2'), 1).term, '1D'); assert.equal(M.hund(M.parse('[Ar] 3d3 4s2'), 2).term, '4P');
});
test('10.9: ionisation energies', () => {
  const nm = (a) => M.falls(a).map((z) => M.TABLE[z - 1].symbol).join(' '); assert.equal(nm(M.MEASURED), 'He Be N Ne Mg P Ar Ti Fe Co Zn As'); near(M.meanError(M.ionCurve('spin')), 0.31, 0.005); assert.equal(nm(M.ionCurve('spin')), 'He Be N Ne Mg Ar Ni Zn'); assert.ok(!nm(M.ionCurve('mean')).split(' ').includes('N')); assert.ok(nm(M.ionCurve('mean')).includes('Be'));
  const s = M.ionCurve('slater'); near(s[0], 13.61, 0.01); near(s[1], 24.22, 0.06); near(s[35], 26.62, 0.01); near(M.meanError(s), 4.08, 0.03); const b = M.ionCurve('slater', 0.33, 0.93); near(M.meanError(b), 1.67, 0.01); assert.ok(!/Be|N /.test(nm(b).replace('Ne', 'x').replace('Ni', 'x'))); says('10.9', '0.33 and 0.93', '1.7 eV', '0.31 eV');
});

/* ── 10.10 ── */
test('10.10: closed forms and exact curves', () => {
  const r0 = M.bestR(1); near(r0, 2.4928, 1e-3); near(-(M.lcao(r0, 1, 1).E + 0.5) * EV, 1.764, 1e-3); let best = [9]; for (let R = 1.9; R < 2.1; R += 0.002) { const z = M.bestZ(R, 1), e = M.lcao(R, z, 1).E; if (e < best[0]) best = [e, R, z]; } near(best[1], 2.0033, 0.003); near(best[2], 1.238, 0.002); near(-(best[0] + 0.5) * EV, 2.354, 0.002); says('10.10', '1.238', '2.35 eV', '63%', '1.76 eV');
  const re = M.least((R) => M.exact(R, 1).E, 1, 4); near(re, 1.997, 0.004); near(M.exact(2, 1).E, -0.602634214, 1e-6); near(M.exact(2, -1).E, -0.167534392, 1e-6); const q = M.exact(1.997, 1); near(-q.V / q.T, 2, 2e-3); near(M.exact(12.5, -1).E + 0.5, -0.0000608, 1e-6); near(1.764 / 2.793, 0.63, 0.003);
  for (let R = 1; R <= 8; R += 0.1) { for (const s of [1, -1]) { assert.ok(M.lcao(R, M.bestZ(R, s), s).E >= M.exact(R, s).E - 1e-7); assert.ok(M.lcao(R, M.bestZ(R, s), s).E <= M.lcao(R, 1, s).E + 1e-9); } assert.ok(M.lcao(R, 1, -1).E > -0.5); near(M.lcao(R, 1, 0).E + 0.5, Math.exp(-2 * R) * (1 + 1 / R), 1e-12); assert.ok(M.lcao(R, M.bestZ(R, 0), 0).E >= -0.5 - 1e-9); }
  // virial theorem along the exact curve: 2T + V + R dE/dR = 0
  for (const s of [1, -1]) for (const R of [1.5, 3, 5, 9, 14]) { const e = M.exact(R, s), d = (M.exact(R + 0.01, s).E - M.exact(R - 0.01, s).E) / 0.02; near(e.T + e.E + R * d, 0, 5e-4, `virial ${R} ${s}`); } near(M.exact(20, 1).E + 0.5, M.FAR(20), 1e-6);
  const x = (R) => [(M.exact(R, 1).T - 0.5) * EV, (M.exact(R, 1).V + 1) * EV]; assert.ok(x(4)[0] < -1 && x(4)[1] > 0); assert.ok(x(2)[0] > 2 && x(2)[1] < -5); near(x(1.997)[1], -5.59, 0.02); for (const k of [1, M.bestZ(4, 1)]) { const p = M.lcao(4, k, 1); assert.ok(p.T < 0.5 && p.V > -1); } assert.ok(M.lcao(2, 1, 1).T < 0.5 && M.lcao(2, M.bestZ(2, 1), 1).T > 0.5);
});
test('10.10: densities are normalised and the share between the planes is right', () => {
  for (const s of [1, -1, 0]) for (const [R, z] of [[1, 1], [2, 1.24], [5, 0.7]]) { let all = 0, mid = 0; const h = 0.05; for (let x = -15 + h / 2; x < 15; x += h) for (let y = h / 2; y < 15; y += h) { const w = M.density(x, y, R, z, s) * 2 * Math.PI * y * h * h; all += w; if (Math.abs(x) < R / 2) mid += w; } near(all, 1, 0.003); near(M.between(R, z, s), mid, 0.004, `${R} ${z} ${s}`); }
});

/* ── every state of every view, without a browser ── */
function run(viz) {
  const controls = {}, order = []; let draw, readout, legend = []; const noop = () => {}; const stage = () => new Proxy({ el: { style: {} }, width: 300, height: 300, X: (x) => 30 * x, Y: (y) => -30 * y }, { get: (t, k) => (k in t ? t[k] : k === 'handle' ? () => ({ set: noop, dragging: false }) : (...a) => { for (const q of a.flat(3)) if (typeof q === 'number') assert.ok(!Number.isNaN(q), `NaN in ${String(k)}`); }) });
  const add = (label, c) => { c.el = {}; controls[label] = c; order.push(c); return c; };
  const v = { stage, slider: (l, a, b, x, o = {}) => { const c = add(l, { type: 'slider', min: a, max: b, value: x, set(y) { this.value = y; }, label: () => (o.fmt ? o.fmt(c.value) : '') }); return c; }, select: (l, o, x) => add(l, { type: 'select', options: o.map((q) => q.value), value: x, set(y) { this.value = y; } }), button: (l, f) => add(l, { type: 'button', press: f }), toggle: (l, x) => add(l, { type: 'toggle', value: x }), shareState: noop, invalidate: noop, render: (f) => { draw = f; }, readout: (f) => { readout = f; }, legend: (r) => { legend = r; }, ramp: () => [0, 0, 0] };
  viz(v); return { controls, order, read: () => { draw(); const r = readout(); assert.ok(r && !/NaN|undefined|null|Infinity|--|−0\.?0* /.test(r), r); assert.ok(r.replace(/\$[^$]*\$/g, 'xxxxx').length < 270, `${r.length}: ${r}`); assert.ok(!/undefined/.test(JSON.stringify(legend))); return r; } };
}
for (const [name, viz] of [['heliumViz', V.heliumViz], ['tableViz', V.tableViz], ['ionViz', V.ionViz]]) test(`${name}: readouts at the ends and in all combinations`, () => {
  const { order, read } = run(viz), sel = order.filter((c) => c.type === 'select'), rec = (i) => { if (i === sel.length) { for (const c of order.filter((q) => q.type === 'slider')) { const keep = c.value; for (const x of [c.min, c.max, keep]) { c.set(x); c.label(); read(); } } return; } for (const o of sel[i].options) { sel[i].value = o; rec(i + 1); } }; rec(0); for (const b of order.filter((q) => q.type === 'button')) for (let i = 0; i < 25; i++) { b.press(); read(); }
});
test('the captions, step by step', () => {
  const h = run(V.heliumViz), c = h.controls, set = (o, k, x) => { o[k].value = x; }; assert.match(h.read(), /1\.86 eV.*7\.3 times too large/); set(c, 'nuclear charge the outer electron feels', 1.06); assert.match(h.read(), /close to it/); set(c, 'pair', 1); assert.match(h.read(), /times too small/);
  set(c, 'show', 'why'); assert.match(h.read(), /repulsion \*\*−1\.86.*\n.*less/); c['lowest energy for each'].press(); assert.match(h.read(), /repulsion \*\*\+0\.59\*\*, total \*\*−0\.22.*measured −0\.25.*\n.*more/); c['singlet = triplet charge'].press(); assert.match(h.read(), /less/);
  set(c, 'show', 'far'); assert.match(h.read(), /\*\*3\.13\*\*, singlet \*\*3\.08/); set(c, 'wave functions', 'acc'); assert.match(h.read(), /triplet \*\*0\.2%\*\*, singlet \*\*2\.0%.*\n.*4\.45\*\*, singlet \*\*5\.28/); set(c, 'distance between the electrons (Bohr radii)', 3); assert.match(h.read(), /21\.9%.*11\.1%/);
  const t = run(V.tableViz), d = t.controls; assert.match(t.read(), /27 of 108.*\n.*\*\*K\*\*/); d['fill it later'].press(); assert.match(t.read(), /\*\*3[0-9] of 108|\*\*4[0-9] of 108/); d['n + l order'].press(); assert.match(t.read(), /88 of 108.*\n.*Cr/); set(d, 'show', 'ion'); set(d, 'screening by the same shell', 0.33); set(d, 'screening by the next shell in', 0.93); assert.match(t.read(), /1\.67 eV/); set(d, 'model', 'mean'); assert.match(t.read(), /Step to O: −0\.92, model \*\*\+2\.85/); set(d, 'model', 'spin'); assert.match(t.read(), /model \*\*−0\.95/); set(d, 'show', 'hund'); assert.match(t.read(), /83 of 84/);
  const i = run(V.ionViz), e = i.controls, R = 'distance of the protons (Bohr radii)'; assert.match(i.read(), /−0\.52 eV/); set(e, R, 2); set(e, 'electron', -1); assert.match(i.read(), /no bond/); set(e, 'electron', 0); assert.match(i.read(), /no bond/); set(e, 'electron', 1); e['best charge here'].press(); assert.match(i.read(), /−2\.35 eV\*\*; exact −2\.79/); near(e['charge of the orbitals (larger = tighter)'].value, 1.24, 0.002);
  set(e, 'show', 'why'); for (const w of ['fixed', 'best', 'exact']) { set(e, 'orbitals', w); set(e, R, 4); assert.match(i.read(), /from the \*\*motion/); set(e, R, 2); assert.match(i.read(), w === 'fixed' ? /from the \*\*motion/ : /from the \*\*potential/); } set(e, 'show', 'far'); assert.match(i.read(), /odd \*\*−1\.65\*\*.*\n.*below/);
});
