import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/pchem/ch07d.model.shared.js'; import chapter from '../content/pchem/ch07-d.js'; import syllabus from '../content/pchem/syllabus.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`), Ka = 10 ** -M.PKA;
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));

test('numbers, kinds, names, planned deps and refs are those of the syllabus', () => {
  const plan = (syllabus.chapters ?? syllabus).find((c) => c.n === 7).items; assert.deepEqual(chapter.items.map((i) => i.num), ['7.12', '7.13', '7.14', '7.15']);
  for (const i of chapter.items) { const p = plan.find((x) => x.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d))); p.refs.forEach((d) => assert.ok(i.refs.some((x) => x.startsWith(d)))); }
});
test('7.12: exact balance, dilution, temperature', () => {
  for (const [c, pH, a] of [[0.1, 2.881, 0.013], [1e-3, 3.907, 0.124], [1e-5, 5.148, 0.711], [1e-7, 6.793, 0.991], [1e-9, 6.998, 0.9943]]) { const r = M.dilute(c, Ka); near(r.pH, pH, 6e-4); near(r.a, a, 6e-4); near((r.h ** 3 + Ka * r.h ** 2 - (M.KW + Ka * c) * r.h - Ka * M.KW) / r.h ** 3, 0, 1e-9); }
  near(M.dilute(1e-8, M.STRONG).pH, 6.978, 5e-4); near(M.dilute(1e-8, M.STRONG, false).pH, 8, 1e-9); let last = [0, 0]; for (let e = 0; e <= 9; e += 0.1) for (const K of [Ka]) { const r = M.dilute(10 ** -e, K); assert.ok(r.pH < 7 && r.pH > last[0] && r.a > last[1]); last = [r.pH, r.a]; }
  for (const [t, pKw] of [[0, 14.938], [25, 13.995], [50, 13.275], [75, 12.712]]) near(M.pKwAt(t), pKw, 0.0015, `Marshall and Franck table, ${t}`); near(M.density(25), 0.99705, 1e-5);
  M.HARNED.forEach(([t, p]) => near(M.pKat(t), p, 0.005)); assert.ok(Math.abs(M.pKat(60, -410, 0) - 4.812) > 0.04); near(M.pKwAt(60) / 2, 6.52, 0.005); says('7.12', '1.3%', '71%', '99.4%', '6.98', '6.52', '13.995');
});
test('7.13: buffer, collapse, choice of acid, dilution', () => {
  for (const [n, pH] of [[0, 4.756], [0.01, 4.669], [0.05, 4.279], [0.09, 3.492], [0.099, 2.845], [0.1, 2.73], [0.11, 1.986]]) near(M.buffer(0.1, 0.1, n, Ka).pH, pH, 6e-4); near(M.formula(0.1, 0.1, 0.099, M.PKA), 2.457, 5e-4); near(M.formula(0.1, 0.1, 0.09, M.PKA), 3.477, 5e-4); assert.equal(M.formula(0.1, 0.1, 0.1, M.PKA), null);
  near(M.buffer(1e-4, 1e-4, 0, Ka).pH, 4.873, 5e-4); near(M.buffer(1e-6, 1e-6, 0, Ka).pH, 6.04, 5e-4); for (const at of [5, 7.4, 9]) { near(M.bestPKa(at, 0.1, 1e-4), at, 0.01); assert.ok(M.bestPKa(at, 0.1, 0.03) < at - 0.1); }
  { const h = 10 ** -4.5, e = 1e-6, b = M.solve(M.KW / h - h + 0.1 * M.ionised(Ka, h) + e, 0.1, Ka).pH, a = M.solve(M.KW / h - h + 0.1 * M.ionised(Ka, h) - e, 0.1, Ka).pH; near((2 * e) / (b - a) / M.capacity(h, 0.1, Ka), 1, 1e-4); }
  says('7.13', '4.67', '3.49', '2.73', '1.99', '0.39');
});
test('7.14: titration, volumes, indicators, unknowns', () => {
  for (const [V, w, s] of [[0, 2.881, 1], [12.5, 4.756, 1.477], [24.9, 7.152, 3.698], [25, 8.728, 7], [25.1, 10.3, 10.3]]) { near(M.titrate(V, 0.1, 0.1, Ka).pH, w, 6e-4); near(M.titrate(V, 0.1, 0.1, M.STRONG).pH, s, 6e-4); } near(M.titrate(25, 1e-3, 1e-3, Ka).pH, 7.735, 6e-4); near(M.titrate(24.9, 1e-3, 1e-3, Ka).pH, 7.14, 0.005); near(M.titrate(25.1, 1e-3, 1e-3, Ka).pH, 8.33, 0.005);
  for (const K of [Ka, M.STRONG, 1e-9]) for (const V of [3, 20, 25, 40]) near(M.volumeAt(M.titrate(V, 0.02, 0.02, K).pH, 0.02, 0.02, K), V, 1e-5);
  assert.equal(M.INDICATORS.length, 10); for (const k of 'ABC') { const u = M.UNKNOWN[k], rows = M.readings(k), Ve = (u.ca * M.VA) / M.BASE, late = M.slopes(rows).filter((r) => r[0] > 5).reduce((a, b) => (b[1] > a[1] ? b : a)); assert.equal(rows.length, 81); near(late[0], Ve, 0.5, k); near(M.pKaFrom(M.readAt(rows, Ve / 2), Ve / 2, Ve), u.pKa, 0.03, k); }
  near(M.readAt(M.readings('B'), 6.5) - 2.2, 0.17, 0.02); assert.ok(M.slopes(M.readings('C'))[0][1] > 3); says('7.14', '8.73', '7.15', '10.30', '7.14 to 8.33', 'about 0.2');
});
test('7.15: product, floor, minimum, measurements, balance', () => {
  near(M.KSP, 1.78e-10, 1e-12); near(M.dissolve(0, 'ksp').S, 1.333e-5, 1e-8); near(M.dissolve(0).S, 1.367e-5, 1e-8); const [c, S] = M.least(); near(c, 2.31e-3, 2e-5); near(S, 4.85e-7, 1e-9); const [c2, S2] = M.least('all', 'minteq'); near(c2, 2.37e-3, 2e-5); near(S2, 5.13e-7, 1e-9); near(M.dissolve(1).S, 1.2e-4, 1e-5);
  for (const x of [0, 1e-5, 0.01, 1]) { const r = M.dissolve(x), f = r.f; near((r.c + f[1] + 2 * f[2] + 3 * f[3] + 4 * f[4]) / (x + r.S), 1, 1e-9); }
  const q = M.FORBES.map(([x, y]) => y / M.dissolve(x).S); q.slice(0, 3).forEach((r) => near(r, 1.4, 0.03)); near(q[7], 0.68, 0.01); near(M.FORBES[5][1] / M.dissolve(0.3556, 'all', 'wateq4f', true).S, 0.47, 0.01); near(M.FORBES[0][1] / M.dissolve(M.FORBES[0][0], 'ksp').S, 16, 0.5);
  const m = M.mix(4e-5, 2e-5); near((m.ag * m.cl) / M.KSP, 1, 1e-9); near(m.ag - m.cl, 2e-5, 1e-15); assert.equal(M.mix(1e-5, 1e-5).solid, 0); says('7.15', '13.7', '0.48', '70%', '0.33');
});

/** Runs a view without a browser. */
function open(viz) {
  const sel = [], sl = [], tog = []; let draw, read, legend; const nums = [];
  const stage = () => new Proxy({ el: { style: {} } }, { get: (o, k) => (k in o ? o[k] : k === 'X' || k === 'Y' ? (x) => { nums.push(x); return 100 * x; } : (...a) => { a.flat(3).forEach((x) => { if (typeof x === 'number') nums.push(x); }); }) });
  const page = { stage, select: (l, o, x) => { const c = { l, value: x, options: o.map((q) => q.value ?? q), el: {} }; sel.push(c); return c; }, slider: (l, a, b, x, o = {}) => { const c = { l, a, b, step: o.step, value: x, first: x, el: {}, fmt: o.fmt, set(y) { this.value = y; } }; sl.push(c); return c; }, toggle: (l, x) => { const c = { l, value: x, el: {} }; tog.push(c); return c; }, button: (l, f) => ({ press: f, el: {} }), legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, mix: () => '#000' }; viz(page);
  return { sel, sl, tog, go() { nums.length = 0; draw(); assert.ok(nums.every((x) => !Number.isNaN(x)), 'NaN drawn'); return { text: read(), legend }; } };
}
test('every readout stays short and free of broken numbers, at the ends and between', () => {
  const plainLen = (s) => s.replace(/\\mathrm|\\times|[${}*\\]/g, '').length; let longest = 0;
  for (const item of chapter.items) {
    const w = open(item.viz), [mode, ...others] = w.sel, look = () => { const r = w.go(); assert.ok(!/NaN|undefined|null|Infinity/.test(r.text + JSON.stringify(r.legend)), `${item.num}: ${r.text}`); const n = plainLen(r.text); assert.ok(n <= 290, `${item.num} ${n}: ${r.text}`); longest = Math.max(longest, n); if (process.env.SHOW) console.log(item.num, mode.value, others.map((o) => o.value).join(), w.sl.filter((s) => !s.el.hidden).map((s) => s.value).join(' '), '|', r.text.replace(/\n/g, ' // ')); };
    for (const m of mode.options) { mode.value = m; const spin = (k) => { if (k === others.length) { for (const on of w.tog.length ? [false, true] : [false]) { w.tog.forEach((t) => { t.value = on; }); look(); for (const s of w.sl) { if (s.el.hidden) continue; for (const x of [s.a, s.b, s.a + s.step * Math.round((s.b - s.a) * 0.37 / s.step)]) { s.value = x; look(); } s.value = s.first; } } return; } for (const o of others[k].options) { others[k].value = o; spin(k + 1); } }; spin(0); }
  }
  assert.ok(longest > 100);
});

test('7.14: a change that starts early or is not finished is said in plain words, without absurd volumes', () => {
  const w = open(chapter.items[2].viz); w.sel[0].value = 'which'; const [own, c] = w.sl, ind = w.sl.find((s) => s.l === 'indicator');
  const read = (acid, pK, conc, i) => { w.sel[1].value = acid; own.value = pK; c.value = conc; ind.value = i; return w.go().text; };
  assert.match(read('acetic', 8, -4, 9), /begins at 104\.0%, is not finished even with ten times the right volume: \*\*not\*\*/); assert.match(read('own', 8, -1, 3), /begins at once, ends before 1%/); assert.match(read('own', 12, -1, 9), /begins before 1%, ends at 1%/);
  for (const acid of ['acetic', 'strong', 'own']) for (let pK = 1; pK <= 12; pK += 0.5) for (let e = -4; e <= 0; e += 0.5) for (let i = 0; i < 10; i++) { const t = read(acid, pK, e, i); assert.doesNotMatch(t, /at at|at under|,\d{3}%|never,/); }
});
test('7.12 and 7.15: the caption’s last steps are true in order, and the point stays on the chart', () => {
  assert.ok(M.dilute(1e-9, 1e-10).a < 0.0011 && M.dilute(1e-9, 1e-10, false).a > 0.2); assert.match(text['7.12'], /Switch the ions back on/); assert.ok(1e6 * M.dissolve(1, 'ksp').S > 1e-4);
});
