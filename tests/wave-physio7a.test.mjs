import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/physio/ch07a.model.shared.js'; import * as D from '../content/physio/ch07.data.shared.js'; import * as V from '../content/physio/ch07.viz.js'; import chapter from '../content/physio/ch07.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} vs ${b}`);
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((x) => assert.ok(text[n].includes(x), `${n} should say ${x}`));

test('7.1: figure readings agree with the shares printed in the paper, and balance', () => {
  const back = (k) => 100 * (1 - D.FLOWS[k].q[1] / D.FLOWS[k].q[0]); [['Na', 72], ['Cl', 68], ['HCO3', 84], ['K', 67]].forEach(([k, p]) => near(back(k), p, 0.7, k));
  near(100 * D.FLOWS.K.q[6] / D.FLOWS.K.q[0], 11, 0.3); near(100 * D.FLOWS.Na.q[6] / D.FLOWS.Na.q[0], 0.3, 0.05); const W = D.FLOWS.water.q;
  [['Na', 73], ['K', 72], ['Cl', 69]].forEach(([k, c]) => near(M.conc(D.FLOWS[k].q[6], W[6]), c, 1, k)); near(M.conc(D.FLOWS.urea.q[6], W[6]), 280, 1); near(100 * D.FLOWS.urea.q[6] / D.FLOWS.urea.q[0], 34, 0.1); says('7.3', '34% of the filtered urea', '3.6% of the filtered water but 91% of the urea'); near(100 * W[5] / W[0], 3.6, 0.05); near(100 * D.FLOWS.urea.q[5] / D.FLOWS.urea.q[0], 91, 0.5);
  for (const f of Object.values(D.FLOWS)) { assert.equal(f.q.length, 7); const r = M.returned(f.q); near(r.reduce((s, x) => s + x, 0) + f.q[6], f.q[0], 1e-12); if (f.plasma) near(M.conc(f.q[0], W[0]), f.plasma, 0.02 * f.plasma + 0.1); }
  assert.ok(M.returned(D.FLOWS.urea.q)[1] < 0 && D.FLOWS.urea.q[2] > D.FLOWS.urea.q[0]); near(100 * D.FLOWS.K.q[3] / D.FLOWS.K.q[0], 7, 0.1); says('7.1', '7% of what was filtered');
});
test('7.1: small change and nephron counts', () => {
  const p0 = 1 - 23.5 / 102, u0 = 0.62 / 102, day = 1.44; near(M.urineAfter(115, p0, { p0, u0 }, 'share') * day, 1.007, 0.01); near(M.urineAfter(115, p0, { p0, u0 }, 'amount'), M.urineAfter(115, p0, { p0, u0 }, 'share'), 1e-9);
  near(M.urineAfter(115, 0.74, { p0, u0 }, 'amount') * day, 5.9, 0.05); near(M.urineAfter(115, 0.74, { p0, u0 }, 'share') * day, 1.14, 0.02); near(115 * day, 166, 0.5);
  near(M.meanOfRatios(115e6, 2 * 860000, 0), 66.9, 0.1); near(M.meanOfRatios(115e6, 2 * 860000, 0.43), 79.2, 0.1); const c = M.people(1e5, 115, 860000, 0.43); near(c.reduce((s, x) => s + x.N, 0) / 1e5, 860000, 50); near(c.reduce((s, x) => s + x.sn, 0) / 1e5, 79.23, 0.03);
  const left = Math.sqrt(0.43 ** 2 - 0.33 ** 2); near(left, 0.28, 0.005); near(M.meanOfRatios(115e6, 2 * 860000, 0.28), 72, 0.3); says('7.1', 'about 28% is left, which gives 72');
  D.DONOR_AGES.forEach((d) => near(M.meanOfRatios(d.GFR * 1e6, 2 * d.N, d.sd / d.N), d.sn, 0.06 * d.sn, d.age)); assert.equal(D.DONOR_AGES.reduce((s, d) => s + d.n, 0), 1388);
});
test('7.2: capillary', () => {
  // values recomputed by the checker of the facts with 200,000 steps
  [[2.4, 24.31, 3.98], [4.8, 27.99, 0.34], [9.6, 28.29, 0]].forEach(([Kf, S, net]) => { const c = M.capillary({ QA: 80, Kf, dP: 35, CA: 5.5 }); near(c.S, S, 0.006); near(c.net, net, 0.006); }); near(M.balanceProtein(35), 8.509, 0.001); near(M.ceiling({ dP: 35, CA: 5.5 }), 0.354, 0.0005);
  for (const QA of [20, 80, 400]) for (const Kf of [0.5, 4.8, 15]) for (const dP of [22, 39, 70]) for (const CA of [3, 5.6]) { const o = { QA, Kf, dP, CA }, a = M.capillary(o), b = M.capillary(o, 6000); near(a.S, b.S, 1e-3 * b.S + 1e-9, JSON.stringify(o)); assert.ok(a.S <= QA * M.ceiling(o) + 1e-6); if (M.capillary(o).S > 0) near(M.weight(o, 'QA') + M.weight(o, 'Kf'), 1, 1e-4); }
  const two = M.capillary({ QA: 160, Kf: 9.6, dP: 39, CA: 5.6 }).S; near(two, 2 * M.capillary({ QA: 80, Kf: 4.8, dP: 39, CA: 5.6 }).S, 1e-9); assert.equal(M.capillary({ QA: 80, Kf: 5, dP: 10, CA: 5.6 }).S, 0);
  // the caption, step by step
  const at = (QA, Kf) => M.capillary({ QA, Kf, dP: 39, CA: 5.6 }).net; assert.ok(at(80, 4.8) < 0.5 && at(200, 4.8) > 0.5 && at(200, 12) < 0.5); const w = (QA) => M.weight({ QA, Kf: 4.8, dP: 39, CA: 5.6 }, 'QA'); assert.ok(w(40) > 0.99 && w(400) < 0.3); near(D.KF_DEEN, 4.8, 1e-9); near(D.KF_BRENNER, 3.59, 0.01);
});
test('7.2: six groups of rats', () => {
  const real = D.RATS.map((r) => r.S), one = (k) => M.miss(D.RATS.map((r) => M.capillary({ QA: r.QA, Kf: k, dP: r.P - r.PB, CA: r.CA }).S), real), share = (f) => M.miss(D.RATS.map((r) => f * r.QA), real); let best = [0, 1e9]; for (let k = 1; k <= 10; k += 0.05) if (one(k) < best[1]) best = [k, one(k)];
  near(best[0], 3.3, 0.1); near(best[1], 21, 0.5); near(share(0.305), 2.5, 0.1); const ff = D.RATS.map((r) => (100 * r.S) / r.QA); near(Math.min(...ff), 29.7, 0.05); near(Math.max(...ff), 31.7, 0.05); const top = D.RATS.map((r) => 100 * M.ceiling({ dP: r.P - r.PB, CA: r.CA })); near(Math.min(...top), 38, 0.5); near(Math.max(...top), 46, 0.5);
  D.RATS.forEach((r) => { const o = { QA: r.QA, dP: r.P - r.PB, CA: r.CA }, Kf = M.kfFor(r.S, o), c = M.capillary({ ...o, Kf }); near(c.S, r.S, 0.01); assert.ok(c.net > 5, 'none at balance'); });
});
test('7.3: clearance', () => {
  for (const free of [0, 0.4, 1]) for (const back of [0, 0.6, 1]) for (const add of [0, 0.5, 1]) for (const P of [0.05, 1, 3]) { const h = M.handle({ G: 105, R: 600, P, free, back, add }); near(h.filtered - h.taken + h.secreted, h.out, 1e-9); assert.ok(h.C >= -1e-9 && h.C <= 600 + 1e-9); near(h.C, M.handle({ G: 105, R: 600, P: 1, free, back, add }).C, 1e-9); }
  const C = (V, o = {}) => M.ureaClearance(V, { ...M.UREA, ...o }); const F = D.FLOWS, low = (F.water.q[6] / F.water.q[0]) * 105, goal = F.urea.q[6] / F.urea.q[0]; near(C(low) / 105, goal, 0.002);
  // the scope: what the chosen start does to the curve, with the leak kept and with the leak set anew
  near(C(2), 46, 0.5); near(C(2, { W0: 10 }), 35, 0.5); near(C(2, { W0: 30 }), 54, 0.5); says('7.3', '35 or 54 instead of 46', 'between 45 and 48'); for (const W0 of [4, 10, 18, 30]) { let a = 0, b = 20; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (M.ureaClearance(low, { ...M.UREA, W0, A: m }, 500) / 105 > goal) a = m; else b = m; } const c = C(2, { W0, A: a }); assert.ok(c > 44.9 && c < 48.1, `${W0} ${c}`); }
  for (const V of [0.3, 2, 15]) near(C(V, { A: 0 }), 78.75, 1e-9); let last = 0; for (const V of [0.05, 0.3, 1, 2, 5, 15]) { assert.ok(C(V) > last); last = C(V); near(M.ureaClearance(V, M.UREA, 400), M.ureaClearance(V, M.UREA, 20000), 0.3); }
  // the rows shown are consistent: half the sum of the two medians is close to the published median of the mean
  D.URINE_TESTS.forEach((g) => near((g.creat[0] + g.urea[0]) / 2, g.mean[0], 0.6, g.group)); assert.ok(Math.abs((-15 + 6) / 2 - 2) > 5, 'the row 45 to 59 is not');
});
test('7.4: conditions, test and ages', () => {
  for (const G of [20, 105, 150]) for (const P of [0.1, 1, 4]) near(M.marker('none', 0.5, G, P).C, G, 1e-9); const c = (k, P) => M.marker(k, 0.4, 105, P).C; near(c('both', 1), 105, 1e-9); assert.ok(Math.abs(c('both', 0.3) - 105) > 5 && Math.abs(c('both', 3) - 105) > 2); near(c('bound', 0.1), c('bound', 4), 1e-9); near(c('lost', 0.1), 63, 1e-9); assert.ok(c('back', 0.1) < c('back', 4) && c('add', 0.1) > c('add', 4));
  // mass balance of the infusion: given = in the body + filtered, against a direct Euler sum
  const o = { G: 80, Vd: 15000, I: 105, start: 0.2 }; near(105 * 300, 15000 * (M.plasmaAt(300, o) - 0.2) + M.filteredBetween(0, 300, o), 1e-6); let p = 0.2, f = 0; for (let i = 0; i < 300000; i++) { f += 80 * p * 0.001; p += ((105 - 80 * p) / 15000) * 0.001; } near(f, M.filteredBetween(0, 300, o), 0.05); near(p, M.plasmaAt(300, o), 1e-5);
  assert.equal(D.AGES.reduce((s, a) => s + a.men[0] + a.women[0], 0), 633); const g = D.AGES.flatMap((a) => [a.men, a.women].filter((r) => r[2]).map((r) => ({ x: a.age, y: r[1], se: r[2] / Math.sqrt(r[0]) }))), L = M.lineFit(g); near(M.inErrors(g, M.RULES.bent), 2.0, 0.05); near(M.inErrors(g, (x) => L.a + L.b * x), 2.4, 0.05); for (const d of [0.5, -0.5]) assert.ok(M.inErrors(g, (x) => L.a + d + L.b * x) > M.inErrors(g, (x) => L.a + L.b * x)); near(M.inErrors(g, M.RULES.old), 15.8, 0.1); assert.ok(g.every((r) => r.y < 120));
});

/** A stand-in for the page: controls and stages that only record and check. */
function mount(viz) {
  const C = {}, stages = [], used = new Set(); let draw, read, legend = []; const ctl = (label, value, extra) => (C[label] = { label, value, el: { hidden: false }, set(x) { this.value = x; }, ...extra });
  const stage = (o) => { const t = { el: { style: {} }, width: 300, height: 250, view: [o.x, o.y], X: (x) => 100 * x, Y: (y) => -100 * y, inv: (x, y) => [x / 100, -y / 100] }, s = new Proxy(t, { get: (_, k) => { if (k in t) return t[k]; if (k === 'setView') return (x, y) => { assert.ok(x[1] > x[0] && y[1] > y[0], `${o.title} ${x} ${y}`); t.view = [x, y]; }; return (...a) => { if (k === 'clip') return a[0](); if (t.el.style.display === 'none') return; const j = JSON.stringify(a, (q, z) => (typeof z === 'number' && !Number.isFinite(z) ? 'BAD' : z)); assert.ok(!/BAD|NaN|undefined|Infinity/.test(j), `${o.title} ${String(k)} ${j.slice(0, 150)}`); const st = a.find((z) => z && !Array.isArray(z) && typeof z === 'object') ?? {}; [st.color, st.fill].forEach((c) => typeof c === 'string' && used.add(c)); if (k === 'dot' || k === 'text') { const [x, y] = k === 'dot' ? a : [a[1], a[2]], [[x0, x1], [y0, y1]] = t.view; assert.ok(x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9, `${o.title}: ${String(k)} off the chart ${x} ${y} in ${t.view}`); } }; } }); stages.push(t); return s; };
  viz({ stage, select: (l, o, d) => ctl(l, d, { all: o.map((x) => x.value ?? x) }), slider: (l, a, b, d) => ctl(l, d, { all: [a, d, b] }), toggle: (l, d) => ctl(l, d, { all: [false, true] }), button: (l, fn) => (C[l] = { fn, hidden: false }), legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, shareState() {} });
  return { C, go(set = {}) { for (const [k, x] of Object.entries(set)) C[k].value = x; used.clear(); draw(); const r = read(); assert.ok(!/NaN|undefined|Infinity|null|−−|\+−/.test(r), r); for (const [c, label] of legend) assert.ok(used.has(c), `legend “${label}” has nothing on screen: ${r}`); const named = new Set(legend.map((l) => l[0])); for (const c of used) if (!['ink', 'faint', 'muted', 'panel'].includes(c)) assert.ok(named.has(c) || (c === 'red' && /Part|Filtered/.test(r)), `${c} is not explained: ${r}`); return r; } };
}
test('every view at its ends', () => {
  let n = 0; for (const f of ['nephronViz', 'glomerulusViz', 'clearanceViz', 'inulinViz']) { const m = mount(V[f]); for (const mode of m.C.show.all) { m.go({ show: mode }); const on = Object.values(m.C).filter((c) => c.all && c !== m.C.show); const defaults = on.map((c) => c.value);
    // every pair of controls at all their ends, then random corners
    for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) { if (on[i].el.hidden) continue; for (const a of on[i].all) for (const b of on[j].all) { on[i].value = a; on[j].value = b; m.go(); n++; } on.forEach((c, k) => { c.value = defaults[k]; }); }
    let s = 7; for (let k = 0; k < 400; k++) { on.forEach((c) => { s = (s * 16807) % 2147483647; c.value = c.all[s % c.all.length]; }); m.go(); n++; } on.forEach((c, k) => { c.value = defaults[k]; }); } } assert.ok(n > 3000);
});
test('verdicts at awkward settings', () => {
  let m = mount(V.nephronViz), r = m.go({ substance: 'urea', 'follow it to the': 2 }); assert.match(r, /0\.566 mmol\/min\*\* of urea is in the tubule, 111% of the 0\.511 filtered/); assert.match(r, /0\.511 filtered \+ 0\.055 added \(net\) ≈ 0\.566 in the tubule/); assert.match(r, /\*\*4\*\* distal convoluted tubule/);
  for (const what of m.C.substance.all) for (let k = 0; k <= 6; k++) assert.doesNotMatch(m.go({ substance: what, 'follow it to the': k }), /≈ −|−\S+ returned/); assert.match(m.go({ substance: 'urea' }), /0\.174 of 0\.511 .*34%.*280 mmol/);
  const cv = 'spread of nephron number between people (%)'; for (let k = 0; k <= 60; k++) { const t = m.go({ show: 'count', [cv]: k }), hit = t.match(/from ([\d.]+) to \*\*([\d.]+)/); if (hit) assert.ok(hit[2] - hit[1] > 0.9); else assert.match(t, /within 1 nL|the same number/); } assert.match(m.go({ [cv]: 43 }), /66\.9 to \*\*79\.2.*33%/);
  // 7.2: no "balance" when there was no push to use up; shares above the ceiling are named
  m = mount(V.glomerulusViz); for (const show of ['along', 'knob']) { r = m.go({ show, 'capillary pressure (mmHg)': 31.5 }); assert.match(r, /from the start/); assert.doesNotMatch(r, /Balance|command|A pressure change/); r = m.go({ 'capillary pressure (mmHg)': 52 }); assert.match(r, /Balance/); }
  for (let P = 30; P <= 70; P += 1) for (const Q of [20, 80, 400]) for (const K of [0.5, 4.8, 15]) { const t = m.go({ show: 'knob', 'capillary pressure (mmHg)': P, 'plasma flow in (nL/min)': Q, 'leakiness $K_f$ (nL/(min·mmHg))': K }); if (/Balance is reached/.test(t)) assert.match(t, /\*\*flow\*\* is in command|not quite balance/, t); }
  const part = 'share of the plasma filtered (%)', tops = D.RATS.map((q) => 100 * M.ceiling({ dP: q.P - q.PB, CA: q.CA })); for (let f = 15; f <= 50; f += 0.5) { const n = tops.filter((c) => c <= f).length, t = m.go({ show: 'rats', 'predict from': 'share', [part]: f }); if (n) assert.ok(t.includes(n === 6 ? 'all 6 groups' : `${n} of the 6 groups`), t); else assert.doesNotMatch(t, /more than the pressures/); }
  // 7.3: the share left is never rounded to 0% or 100% while something is removed or left
  m = mount(V.clearanceViz); const back = 'taken back (% of what is filtered)', add = 'secreted (% of what was not filtered)', free = 'free to be filtered (%, the rest is bound to protein)'; assert.match(m.go({ [back]: 1, [add]: 100 }), /less than 1% of its load/); assert.match(m.go({ [back]: 99, [add]: 0 }), /more than 99% of its load/); assert.match(m.go({ [back]: 0, [add]: 100 }), /all 600 mL are emptied/); assert.match(m.go({ [free]: 1, [back]: 1 }), /less than 1%/); assert.match(m.go({ [free]: 100, [back]: 100, [add]: 0 }), /no part of it loses any/);
  // 7.4
  m = mount(V.inulinViz); r = m.go(); assert.equal(m.C.broken.value, 'back'); assert.match(r, /climbs/); const P = 'concentration in plasma (mg/mL)', s = 'how strongly (%)', G = 'true filtration rate (mL/min)';
  for (const g of [20, 25, 60, 105, 150]) for (const w of [2, 5, 10, 20, 30, 40, 60]) for (const p of [0.1, 0.7, 1, 1.8, 3, 4]) { const t = m.go({ broken: 'both', [G]: g, [s]: w, [P]: p }); if (/agrees here/.test(t)) { let far = 0; for (let i = 1; i <= 40; i++) far += Math.abs(M.marker('both', w / 100, g, i / 10).C / g - 1) > 0.02; assert.ok(far > 10 && Math.abs(M.marker('both', w / 100, g, p).C / g - 1) < 0.01, t); } }
  assert.match(m.go({ [G]: 105, [s]: 2, [P]: 3 }), /too little to notice/); assert.match(m.go({ [s]: 40, [P]: 1 }), /agrees here/); assert.match(m.go({ [P]: 3 }), /right only near 1\.0/); assert.match(m.go({ [G]: 20 }), /cancel at 5\.3 mg\/mL, beyond/); assert.match(m.go({ broken: 'back', [G]: 105, [s]: 1 }), /too little to notice/); assert.match(m.go({ broken: 'bound', [s]: 40 }), /curve is flat/);
  r = m.go({ show: 'test', 'start collecting after (min)': 10, 'collect for (min)': 180, 'take blood at the': 0 }); assert.match(r, /729\.8 mL\/min\*\*; the true rate is 105 \(\+595\.1%\), off the chart/);
  const se = 16.5 / Math.sqrt(126); assert.ok((107.3 - 103.7) / se > 1.96); assert.match(m.go({ show: 'age', rule: 'flat' }), /up to 40 years, is already a little high at 40 to 50/); says('7.4', '171 patients with diseases of the glomeruli');
});
test('verdicts in the readouts', () => {
  let m = mount(V.clearanceViz); m.C['Like glucose'].fn(); assert.match(m.go(), /= 0, nothing leaves/); m.C['Like inulin'].fn(); assert.match(m.go(), /the same as the filtration rate/); m.C['Like PAH'].fn(); assert.match(m.go(), /must have been secreted/);
  m = mount(V.glomerulusViz); assert.match(m.go(), /Balance reached/); assert.match(m.go({ 'plasma flow in (nL/min)': 200 }), /No balance/); assert.match(m.go({ 'capillary pressure (mmHg)': 30 }), /nothing is filtered/);
  m = mount(V.inulinViz); assert.match(m.go({ broken: 'both' }), /agrees here/); assert.match(m.go({ show: 'test', 'start collecting after (min)': 0, 'take blood at the': 0 }), /P = 0/);
});
