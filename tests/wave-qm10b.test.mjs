// QM 10.5–10.7: models against independent facts, numbers quoted in the text, and every readout run without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/qm/ch10b.model.shared.js';
import { DIP_NARROW as ALL_N, DIP_WIDE as ALL_W, FIT_TO, LIFETIMES, SYMMETRIC } from '../content/qm/ch10b.data.shared.js';
import { bunchViz, homViz, spinViz } from '../content/qm/ch10b.viz.js';
import chapter from '../content/qm/ch10-b.js';

const DIP_NARROW = ALL_N.filter((q) => q[0] < FIT_TO), DIP_WIDE = ALL_W.filter((q) => q[0] < FIT_TO);
const close = (a, b, e, what = '') => assert.ok(Math.abs(a - b) <= e, `${what}: ${a} against ${b}`);

test('10.5 separations: published table, exact law, yardsticks', () => {
  close(M.crossing('12'), -16 / (9 * Math.PI ** 2), 1e-12); const table = { 12: [[0.2700, 0.1574, 0.3826], [0.10334, 0.03845, 0.16823]], 13: [[0.2770, 0.2454, 0.3087], [0.11038, 0.11038, 0.11038]] };
  for (const [k, [a, b]] of Object.entries(table)) M.KINDS.forEach((q, i) => { close(M.moment(k, q, 1), a[i], 6e-5); close(M.moment(k, q, 2), b[i], 6e-6); });
  [0.02768, 0.03634, 0.01902].forEach((x, i) => close(M.moment('13', M.KINDS[i], 4), x, 6e-6));
  for (const k of Object.keys(M.PAIRS)) { const x = M.crossing(k), [f, g] = M.orbitals(k); let s = 0, o = 0; for (let i = 0; i < 4000; i++) { const y = (i + 0.5) / 4000; s += f(y) * g(y) * y / 4000; o += f(y) * g(y) / 4000; } close(s, x, 1e-6, k); close(o, 0, 1e-9);
    M.KINDS.forEach((q) => { close(M.moment(k, q, 0), 1, 3e-6); close(M.moment(k, q, 2), M.moment(k, 'labelled', 2) - 2 * M.SIGN[q] * x * x, 3e-6, k); });
    for (let p = 0.25; p < 2; p += 0.25) { const gap = M.moment(k, 'fermions', p) - M.moment(k, 'bosons', p); assert.ok(k === 'halves' ? Math.abs(gap) < 1e-9 : gap > 1e-3, `${k} ${p}`); } }
  for (const k of ['12', '23']) for (let p = 2; p <= 6; p += 0.25) assert.ok(M.moment(k, 'fermions', p) > M.moment(k, 'bosons', p)); for (const k of ['13', '24']) for (let p = 2.25; p <= 6; p += 0.25) assert.ok(M.moment(k, 'fermions', p) < M.moment(k, 'bosons', p));
});
test('10.5 drawn pairs follow the exact density', () => {
  for (const k of Object.keys(M.PAIRS)) for (const q of M.KINDS) { const s = M.summary(M.measured(k, q, 20000)); close(s.mean, M.moment(k, q, 1), 4 * s.error, `${k} ${q}`); }
  const a = M.measured('12', 'bosons', 20), b = M.measured('12', 'bosons', 500); a.forEach((x, i) => assert.equal(x, b[i]));
  const s = Object.fromEntries(M.KINDS.map((q) => [q, M.summary(M.measured('12', q, 12)).mean])); assert.ok(s.labelled < s.bosons, 'the caption: with 12 pairs the order is partly wrong');
});
test('10.5 free packets keep their energy of motion; a short push is felt most by bosons', () => {
  for (const k of M.KINDS) { const f = M.meeting(k, 0); f.energy.forEach((e) => close(e / f.energy[0], 1, 1e-9)); close(f.energy[0], 4.111, 0.02); }
  for (let s = 5; s <= 150; s += 5) { const [l, b, f] = M.KINDS.map((k) => M.meeting(k, 0.04111 * s).low); assert.ok(b < l && l < f && f < 1, `push ${s}`); }
  const f = M.meeting('fermions', 4.11), mid = (f.x.length - 1) / 2; f.frames.forEach((p) => close(p[mid], 0, 1e-12)); f.energy.forEach((e, i) => close(e + f.pushed[i], f.energy[0] + f.pushed[0], 1e-6)); f.frames.forEach((p) => close(p.reduce((a, b) => a + b) * f.h, 1, 1e-9));
  const fine = M.meeting('bosons', 4.11, { ...M.FILM, N: 1040, dt: 0.0125, steps: 480, every: 8 }); close(fine.low, M.meeting('bosons', 4.11).low, 0.01, 'grid');
});
test('10.6 the splitter: amplitudes, chances, dip width, waves', () => {
  for (let r = 0; r <= 1.0001; r += 0.05) for (const g of [0, 0.3, 1]) { M.KINDS.forEach((k) => close(M.splitter(k, r, g).reduce((a, b) => a + b), 1, 1e-12)); close(M.splitter('bosons', r, 1)[1], (1 - 2 * r) ** 2, 1e-12); close(M.splitter('fermions', r, 1)[1], 1, 1e-12); assert.ok(M.waves(r, g) >= 0.5 - 1e-12); }
  for (const [r, v] of [[0.5, 1], [0.4, 0.9231], [0.3, 0.7241], [0.1, 0.2195]]) close(M.depth(r), v, 5e-5); close(M.splitter('bosons', 0.3)[1], 0.16, 1e-12);
  // independent: average of two waves over the phase, amplitudes added
  for (const r of [0.5, 0.3]) for (const g of [1, 0.6]) { let a = 0; const n = 720; for (let i = 0; i < n; i++) { const x = 2 * Math.sqrt(r * (1 - r) * g) * Math.sin((2 * Math.PI * i) / n); a += ((1 + x) * (1 - x)) / n; } close(a, M.waves(r, g), 1e-9); }
  close(M.dipWidth(10), 137, 0.6); close(M.dipWidth(10) * 0.2998, 41, 0.1); close(M.alike(M.dipWidth(10) / 2, 10), 0.5, 1e-9);
  const f = M.fire(M.splitter('labelled', 0.3), 100000); [0.21, 0.58, 0.21].forEach((p, i) => close(f.counts[i] / 1e5, p, 0.007)); const first = M.fire(M.splitter('labelled', 0.5), 1001).counts[1] / 1001; close(first, 0.5, 0.04);
});
test('10.6 the measured dip: stored fits are the best fits, and the quoted numbers', () => {
  for (const [k, rows] of [['narrow', DIP_NARROW], ['wide', DIP_WIDE]]) { assert.equal(rows.length, k === 'narrow' ? 177 : 170); assert.equal(ALL_N.length + ALL_W.length, 400); for (const i of [0, 6, 27, 47, 100, 130]) { const [q, x0, s, m] = LIFETIMES[k][i], f = M.fitDip(rows, q); close(f.misfit, m, 0.02); close(M.linear(rows, x0, s, q).misfit, m, 0.05); } const [x0, s, m] = SYMMETRIC[k]; close(M.linear(rows, x0, s, null).misfit, m, 0.05); for (const [all, l] of [[ALL_N, 6.5], [ALL_W, 6.2]]) { const best = [l - 0.3, l, l + 0.3].map((q) => M.fitDip(all, q).misfit); assert.ok(best[1] < best[0] && best[1] < best[2], 'with every point'); } assert.ok(m > 1.3 * Math.min(...LIFETIMES[k].map((z) => z[3]))); }
  const a = M.allowed(LIFETIMES.narrow, 177), b = M.allowed(LIFETIMES.wide, 170); assert.deepEqual([a.low, a.best, a.high, b.low, b.best, b.high], [5.2, 5.7, 6.3, 5.2, 6, 7]); close(a.misfit / a.free, 1.3, 0.02); for (const q of [a, b]) assert.ok(6.23 > q.low && 6.23 < q.high && 3.66 < q.low);
  for (const [rows, q, d] of [[DIP_NARROW, 5.7, 0.8], [DIP_WIDE, 6, 0.42]]) close(100 * M.fitDip(rows, q).depth, d, 0.02);
  for (const t of [-3, 0, 2, 7]) { let s = 0; const w = 1.3, life = 4, h = 0.002; for (let u = h / 2; u < 60; u += h) s += Math.exp(-u / life) * Math.exp(-((t - u) ** 2) / (2 * w * w)) * h; close(M.shape(t, w, life), s / (w * Math.sqrt(2 * Math.PI)), 1e-4); }
});
test('10.7 turns, Bessel functions and the field', () => {
  for (const J of [0, 1, 2, 3]) { const l = M.levelsOf(J); assert.equal(l.length, J + 1); assert.equal(l[0], J); assert.equal(l.at(-1), J ? -J : 0); for (const m of l) assert.equal(M.halfTurn(m, m), J % 2 ? '−1' : '1'); for (const a of l) for (const b of l) { const q = 2 * Math.PI * M.turnPhase(a, b, 180), z = { 1: [1, 0], i: [0, 1], '−1': [-1, 0], '−i': [0, -1] }[M.halfTurn(a, b)]; close(Math.cos(q), z[0], 1e-9); close(Math.sin(q), z[1], 1e-9); } }
  close(M.bessel0(2.404825557695773), 0, 1e-9); close(M.bessel0(1), 0.7651976866, 1e-8); close(M.neumann0(1), 0.0882569642, 1e-8); close(M.neumann0(3), 0.3768500100, 1e-8); close(M.macdonald0(1), 0.4210244382, 1e-8); close(M.macdonald0(0.1), 2.4270690247, 1e-6);
  // independent: the field's sum over momenta, damped, at one distant and one near pair
  const sum = (x, t) => { let c = 0, s = 0; const h = 0.002, e = 0.002; for (let k = -1500 + h / 2; k < 1500; k += h) { const w = Math.sqrt(1 + k * k), d = (Math.exp(-e * w) * h) / (4 * Math.PI * w); c += 2 * d * Math.cos(w * t - k * x); s += 2 * d * Math.sin(w * t - k * x); } return [c, s]; };
  for (const [x, t] of [[2, 0.5], [0.5, 2]]) { const [c, s] = sum(x, t); close(M.fieldPair('plus', x, t).value, c, 0.003); close(M.fieldPair('minus', x, t).value, s, 0.003, 'commutator over i'); }
});
test('10.7 energies: a floor only with the exclusion rule', () => {
  assert.equal(M.store('shut', 'aaAA').energy.length, 3); close(M.store('shut', 'aA').total, 2, 1e-12); for (let n = 1; n < 40; n++) close(M.store('open', 'a'.repeat(n)).total, -n, 1e-9);
  let s = 5; for (let i = 0; i < 300; i++) { let q = ''; for (let k = 0; k < 30; k++) { s = (s * 16807) % 2147483647; q += 'ABCDabcd'[s % 8]; } assert.ok(Math.min(...M.store('shut', q).energy) >= 0); }
});

/** Run a view without a browser. Returns controls and a function that draws and checks what it says and shows. */
function bench(viz) {
  const ctl = {}, buttons = {}, shared = {}; let draw, read, rows = [], used = new Set(), views = [];
  const add = (k, value, o = {}) => (ctl[k] = { value, el: { hidden: false }, ...o, set(x) { this.value = x; } });
  const stage = (o) => { const t = { el: { style: {} }, view: [o.x, o.y], title: o.title, equal: o.equal, ylog: o.ylog }; views.push(t);
    return new Proxy(t, { get: (_, k) => { if (k in t) return t[k]; if (k === 'X' || k === 'Y') return (x) => 30 * x; if (k === 'ctx') return new Proxy({}, { get: () => () => {}, set: () => true });
      return (...a) => { const bad = JSON.stringify(a, (q, z) => (typeof z === 'number' && !Number.isFinite(z) ? 'BAD' : z)); if (k !== 'path' && k !== 'fn') assert.ok(!bad.includes('BAD'), `${o.title} ${String(k)} ${bad}`); assert.ok(!/NaN|undefined/.test(bad), bad);
        if (k === 'setView') { t.view = a; return; } if (t.el.style.display === 'none') return; const style = a.at(-1); if (style && typeof style === 'object') for (const c of [style.color, style.fill]) if (typeof c === 'string') used.add(c); if (k === 'raster') { a[0](1, 2); a[0](2, 1); used.add('raster'); }
        if ((k === 'dot') && !t.equal) { const [x, y] = a; assert.ok(x >= t.view[0][0] - 1e-9 && x <= t.view[0][1] + 1e-9 && y >= t.view[1][0] - 1e-9 && y <= t.view[1][1] + 1e-9, `${o.title}: dot ${x}, ${y} is off ${JSON.stringify(t.view)}`); } }; } }); };
  viz({ stage, shareState: (k, a) => { shared[k] = a; }, ramp: (t, c) => { used.add(c); return [0, 0, 0]; }, diverge: (t, p, q) => { used.add(p); used.add(q); return [0, 0, 0]; }, rgb: (c) => { used.add(c); return [0, 0, 0]; }, select: (l, o, x, e) => add(l, x, { options: o.map((q) => q.value ?? q), ...e }), slider: (l, a, b, x, o = {}) => add(l, x, { min: a, max: b, ...o }), toggle: (l, x) => add(l, x, { options: [false, true] }), button: (l, f) => (buttons[l] = Object.assign(f, { hidden: false })), legend: (r) => { rows = r; }, render: (f) => { draw = f; }, animate: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, play() {}, pause() {}, t: 0, playing: false });
  const seen = new Set();
  return { ctl, buttons, shared, seen, go(t = 5, what = '') { used = new Set(); draw(t); const s = read(); seen.add(s); const where = `${what} ${JSON.stringify(Object.fromEntries(Object.entries(ctl).map(([k, c]) => [k, c.value])))}\n${s}`; assert.ok(s && !/NaN|undefined|Infinity|null|−0\.0*(?!\d)/.test(s), where); assert.ok(s.replace(/\*\*/g, '').length <= 330, `${s.length} signs: ${where}`);
    for (const [c, label] of rows) assert.ok(used.has(c), `legend “${label}” (${c}) has nothing on screen: ${where}`); const named = new Set(rows.map((r) => r[0])); for (const c of used) assert.ok(named.has(c) || ['ink', 'muted', 'panel', 'raster', 'faint', 'grid', 'accent', 'orange', 'purple'].includes(c), `${c} is not explained: ${where}`); return s; } };
}

const values = (c) => c.options ?? [c.min, c.min + 1, 0, (c.min + c.max) / 2, c.max].filter((x) => x >= c.min && x <= c.max && (c.step !== 5 || x % 5 === 0) && (!c.int || Number.isInteger(x)));
function walk(b, controls, what) { const go = (i) => { if (i === controls.length) return void b.go(0, what); const c = b.ctl[controls[i]]; for (const x of values(c)) { c.value = x; c.onChange?.(x); go(i + 1); } }; go(0); }
const pick = (b, s) => { const k = Object.keys(b.ctl).find((q) => q.includes(s)); assert.ok(k, s); return k; };
test('10.5 every readout', () => {
  const b = bench(bunchViz); let s = b.go(); assert.match(s, /12 pairs/); assert.match(s, /which is chance/);
  for (let i = 0; i < 100; i++) b.buttons['measure 500 more'](); s = b.go(); assert.match(s, /20,000 pairs/); assert.match(s, /labelled ones between/); for (const o of Object.keys(M.PAIRS)) { b.ctl['states used'].value = o; for (const n of [12, 13, 512, 5012, 20000]) { b.shared['pairs measured'].set(n); s = b.go(); if (o === 'halves') assert.match(s, /exact averages are equal/); } }
  b.ctl.show.value = 'yard'; walk(b, ['states used', pick(b, 'yardstick')], 'yard'); b.ctl['states used'].value = '13'; const p = b.ctl[pick(b, 'yardstick')]; p.value = 1; assert.match(b.go(), /Fermions are farther/); p.value = 2; assert.match(b.go(), /All three equal/); p.value = 4; assert.match(b.go(), /order is reversed/);
  b.ctl.show.value = 'force'; walk(b, ['particles', pick(b, 'real push')], 'force');
  for (let p = 5; p <= 150; p += 5) { b.ctl[pick(b, 'real push')].value = p; const [l, o, f] = ['labelled', 'bosons', 'fermions'].map((k) => Number(b.go().match(new RegExp(`${k} ([\\d.]+)%`))[1])); assert.ok(o < l && l < f, `the printed numbers show the order at ${p}%`); }
});
test('10.6 every readout, and the caption in order', () => {
  const b = bench(homViz), R = pick(b, 'reflected'), g = pick(b, 'how alike'), many = b.buttons['send 1,000 pairs']; many(); assert.match(b.go(), /1,001 pairs/); b.ctl.particles.value = 'bosons'; assert.match(b.go(), /always leave together/); b.ctl.particles.value = 'fermions'; assert.match(b.go(), /always leave apart/);
  for (const n of [1, 1001, 100000]) { b.shared['pairs sent'].set(n); walk(b, ['particles', R, g], 'send'); }
  b.ctl.show.value = 'scan'; walk(b, [R, pick(b, 'delay'), pick(b, 'colour filter'), pick(b, 'polarisations')], 'scan'); b.ctl[R].value = 50; b.ctl[pick(b, 'polarisations')].value = 45; assert.match(b.go(), /50% deep.*Not more than 50%/); b.ctl[pick(b, 'polarisations')].value = 0; b.ctl[R].value = 30; assert.match(b.go(), /72% deep.*More than 50%/);
  b.ctl.show.value = 'clock'; const life = b.ctl[pick(b, 'fading time')]; for (const f of ['narrow', 'wide']) { b.ctl.filter.value = f; for (const d of ['even', 'decay']) { b.ctl.dip.value = d; for (let q = 10; q <= 140; q++) { life.value = q / 10; const s = b.go(); if (d === 'decay') { assert.equal(/It fits/.test(s), q >= 52 && q <= (f === 'narrow' ? 63 : 70)); const e = s.match(/([\d.]+) standard errors from/); const z = e ? Number(e[1]) : 0; assert.ok(/It fits/.test(s) ? z <= 2 : /Just outside/.test(s) ? z > 2 && z <= 3 : z >= 3, s); } } } }
});
test('10.7 every readout', () => {
  const b = bench(spinViz), j = b.ctl['spin $j$'], a = b.ctl[pick(b, 'turn of the pair')], w = b.ctl[pick(b, 'assume')]; for (const J of [0, 1, 2, 3]) { j.value = J; j.onChange(); for (let k = 0; k < (J + 1) ** 2; k++) { for (const d of [0, 5, 90, 180, 270, 355, 360]) for (const q of [false, true]) { a.value = d; w.value = q; const s = b.go(); assert.equal(w.el.hidden, !/Nothing else differs/.test(s), 'the switch shows only where it acts'); if (d === 180) assert.equal(/not the swapped pair/.test(s), !/Nothing else differs/.test(s)); } if (J) { b.buttons['change $m_1$'](); if (k % (J + 1) === J) b.buttons['change $m_2$'](); } } }
  b.ctl.show.value = 'place'; walk(b, [pick(b, 'rule for the field'), pick(b, 'distance'), pick(b, 'time between')], 'place');
  b.ctl.show.value = 'floor'; for (const l of ['open', 'shut']) { b.ctl[pick(b, 'rule for the quanta')].value = l; for (const q of ['', 'a', 'aaaa', 'ABCDabcd', 'd'.repeat(100), 'Dd'.repeat(1000)]) { b.shared['quanta added'].set(q); for (const m of [0, 3]) { b.ctl['momentum state'].value = m; b.go(); } } }
});
test('plan and text', () => { assert.deepEqual(chapter.items.map((i) => i.num), ['10.5', '10.6', '10.7']); for (const i of chapter.items) { const text = JSON.stringify(i); assert.ok(!/[A-Za-z]'[a-z]/.test(text.replace(/[pxt]'/g, '')), `${i.num}: straight apostrophe`); assert.ok(i.statement && i.idea && i.caption && i.scope); } });
