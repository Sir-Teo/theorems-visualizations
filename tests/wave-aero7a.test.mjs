import test from 'node:test'; import assert from 'node:assert/strict'; import { statSync } from 'node:fs';
import * as M from '../content/aero/ch07a.model.shared.js'; import * as V from '../content/aero/ch07.viz.js'; import { F1, ICAO, J57_TABLE } from '../content/aero/ch07.data.shared.js'; import chapter from '../content/aero/ch07.js'; import syllabus from '../content/aero/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));
const rms = (a) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length);

test('plan: title, numbers, kinds, names and deps are the frozen ones', () => {
  const plan = JSON.parse(JSON.stringify(syllabus)).chapters.find((c) => c.n === 7); assert.equal(chapter.title, plan.title);
  for (const i of chapter.items) { const p = plan.items.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d), `${i.num} ${d}`)); }
});
test('data: sizes, ranges, published rows', () => {
  assert.ok(statSync(new URL('../content/aero/ch07.data.shared.js', import.meta.url)).size < 150000); assert.equal(J57_TABLE.length, 15); assert.equal(ICAO.length, 389);
  const r = J57_TABLE.find((q) => q.run === 27); assert.deepEqual([r.Fn_lb, r.Fj_lb, r.Wa_lb_s, r.Wf_lb_hr], [2668, 4255, 63.41, 2716]); assert.equal(J57_TABLE.find((q) => q.run === 4).eta_c, 0.85);
  for (const e of ICAO) assert.ok(e.bpr > 0 && e.bpr < 13.5 && e.opr >= 10 && e.opr < 62 && e.fuel > 5 && e.fuel < 20 && e.year >= 1970 && e.year <= 2026, JSON.stringify(e));
  const jt = ICAO.find((e) => e.name === 'JT8D-15A'); near(jt.fuel, 16.2, 0.05); near(ICAO.find((e) => e.name.startsWith('PW1127G')).fuel, 6.64, 0.02); near(ICAO.find((e) => e.name === 'CFM56-7B26E').fuel, 10.4, 0.05); assert.equal(F1.vacuum - F1.sea, 226000);
});
test('7.1 terms add up to the table; leaving one out does not', () => {
  for (const r of M.J57) { near(M.predicted(r, true, true) / r.net, 1, 0.0015); const t = M.terms(r); near(t.gross, r.jet, 1e-6 * r.jet); near((r.jet - r.air * r.V0) / M.LBF, r.net / M.LBF, 2.8); assert.ok(r.pe >= r.p0); }
  near(M.ruleError(false, true), 1.01, 0.01); near(M.ruleError(true, false), 0.38, 0.005); const q = M.J57.find((r) => r.run === 27); near((q.air * q.V0) / q.jet, 0.37, 0.005); assert.deepEqual(M.J57.filter((r) => !r.choked).map((r) => r.run), [5, 16]);
  // independent: the nozzle area must be able to pass the gas, choked mass flow with gamma 1.34
  const g = 1.34, flow = q.P9 * q.Ae * Math.sqrt(g / (287 * q.T9)) * (2 / (g + 1)) ** ((g + 1) / (2 * (g - 1))); near((q.air + q.fuel) / flow, 1, 0.05);
});
test('7.1 the force on the tube: momentum balance equals the pressure added up', () => {
  for (const V0 of [50, 100, 245, 290]) for (const a of [10, 29, 45]) for (const s of [0.4, 0.8, 1]) near(M.wallForce(V0, a, 0, s), M.preEntry(V0, a, s), 1e-3 * a * V0 + 1);
  for (const a of [10, 45]) near(M.wallForce(0, a, 0.02, 1), M.preEntry(0, a, 1) - M.preEntry(0, a, 0.02), 40);
  for (let V0 = 0; V0 <= 290; V0 += 5) for (let a = 10; a <= 45; a++) assert.ok(M.lipSpeed(V0, a) !== null, `${V0} ${a}`);
  near(M.f1Thrust(M.ATM) / M.F1SI.sea, 1, 0.001); const q = M.tube(245, 29, 0); near(q.A * q.rho * q.V, 29, 1e-9); near(q.push, 0, 1e-6);
});
test('7.2 efficiency: limits, both definitions, areas', () => {
  for (const [r, e] of [[1.5, 0.8], [2, 2 / 3], [3, 0.5]]) { near(M.jet(1e4, 200, 200 * (r - 1), 0.36).eta, e, 1e-12); near(M.carried(1 / r, 0).eta, e, 1e-12); } near(M.carried(0.5, 1).eta, 0.8, 1e-12); near(M.carried(1, 1).eta, 1, 1e-12);
  for (const s of [0, 0.3, 1]) for (const x of [0.2, 0.7, 1.3]) { const c = M.carried(x, s); near(c.total, 1 + x * x * (2 * s - 1), 1e-12); } // energy: exhaust kinetic energy, less the air's, seen with the propellant's own
  for (const w of [15, 400, 900]) { const j = M.jet(12e3, 245, w, 0.36); near(j.useful + j.wake, 0.5 * j.flow * (j.Ve ** 2 - 245 ** 2), 1e-6 * j.useful); near(j.useful / (j.useful + j.wake), j.eta, 1e-12); }
  const b = M.budget(M.J57.find((r) => r.run === 27)), c = M.budget(M.J57.find((r) => r.run === 29)); near(b.pr, 0.551, 6e-4); near(c.pr, 0.719, 6e-4); near(b.th, 0.355, 6e-4); near(c.th, 0.229, 6e-4); near(b.all, 0.196, 6e-4); near(c.all, 0.164, 6e-4); near(b.froude, 0.548, 6e-4); says('7.2', '55.1%', '54.8%', '0.80, 0.67 and 0.50');
  for (const km of new Set(M.J57.map((r) => r.km))) { const set = M.J57.filter((r) => r.km === km).map((r) => M.budget(r)); for (let i = 1; i < set.length; i++) assert.ok(set[i].pr > set[i - 1].pr && set[i].th < set[i - 1].th, `${km}`); assert.ok(set.at(-1).all < set[0].all); }
});
test('7.5 gas and cycle: tables, closed energy, ideal limit', () => {
  near(M.heatCapacity(300) / 1005, 1, 0.005); near(M.heatCapacity(1000) / 1142, 1, 0.01); near(M.heatCapacity(1500) / 1211, 1, 0.01);
  const g = M.REAL_GAS; for (const T of [220, 400, 900, 1600]) { near(g.T(g.h(T)), T, 1e-5); const Z = g.after(T, 0.3); near(g.ratio(T, Z), 0.3, 1e-9); }
  for (const parts of [M.REAL, M.IDEAL]) for (const pi of [3, 14, 40]) for (const Ma of [0, 0.8, 1]) { const c = M.turbojet({ M: Ma, pi, T4: 1500, parts }), m = 1 + c.f; assert.ok(!c.fail); near(c.f * M.FUEL * c.burnt * (parts === M.IDEAL ? 0 : 1) + (parts === M.IDEAL ? c.q : 0) + c.h0 + (c.V ** 2) / 2, m * c.h9 + (m * c.Ve ** 2) / 2, 1e-3 * c.q, 'energy'); near(m * (c.gas.h(c.T4) - c.gas.h(c.T5)), c.gas.h(c.T3) - c.gas.h(c.T2), 1); // shaft
    let S = -1; for (const [T, P] of V.processPath(c)) { const s = M.entropy(c, T, P); assert.ok(s >= S - 1e-6, 'entropy never falls inside the engine'); S = s; } const e = V.processPath(c).at(-1); near(e[0], c.T9, 0.01); near(e[1], 1, 1e-9); }
  for (const pi of [5, 20, 80]) { const c = M.turbojet({ M: 0.8, pi, T4: 1500, parts: M.IDEAL }); near(c.th, 1 - 220 / c.T3, 1e-9); near(c.th, 1 - (pi * c.P2) ** (-0.4 / 1.4), 1e-9); }
  for (const T4 of [1100, 1400, 1700]) { const b = M.bestRatio('F', { M: 0.8, T4, parts: M.IDEAL }, 3000), c = M.turbojet({ M: 0.8, T4, pi: b.pi, parts: M.IDEAL }); near(c.T3, Math.sqrt(220 * T4), 2); } near(M.bestRatio('F', { M: 0.8, T4: 1400, parts: M.IDEAL }, 3000).pi, 16.7, 0.1);
  const o = { M: 0.8, T4: 1400 }; near(M.bestRatio('F', o).pi, 14.2, 0.3); near(M.bestRatio('th', o).pi, 62, 1); assert.ok(M.bestRatio('all', o).end); says('7.5', 'near a compressor ratio of 14', 'best near 62', 'still rises at 100'); assert.equal(M.turbojet({ M: 0.8, T4: 1000, pi: 100 }).fail !== undefined, true, 'the caption: the engine fails');
});
test('7.5 constant heat capacities move the thermal peak to about 50, as the scope says', () => {
  const CPH = 1148, f = (pi) => { const T2 = 248.16, V = M.turbojet({ M: 0.8, pi, T4: 1400 }).V, T3 = T2 * (1 + (pi ** (2 / 7) - 1) / 0.86), fuel = (CPH * 1400 - M.CP * T3) / (0.99 * M.FUEL - CPH * 1400), T5 = 1400 - (M.CP * (T3 - T2)) / (CPH * (1 + fuel)), T5s = 1400 - (1400 - T5) / 0.9, P5 = 1.128 ** 3.5 * pi * 0.95 * (T5s / 1400) ** 4, Ve2 = 2 * CPH * 0.98 * T5 * (1 - P5 ** -0.25); return ((1 + fuel) * Ve2 - V * V) / 2 / (fuel * M.FUEL); };
  let b = 2; for (let p = 2; p < 100; p += 0.5) if (f(p) > f(b)) b = p; near(b, 50, 2);
});
test('7.5 against the J57', () => {
  near(M.J57_FIT.ec, 0.83, 0.005); near(M.J57_FIT.et, 0.85, 0.005); const p = { ec: 0.83, et: 0.85, dp: 0.055 }, res = M.J57.map((r) => M.predictJ57(r, p)), e = (k, q) => rms(res.map((z, i) => z[k] / M.J57[i][q] - 1)); near(e('jet', 'jet'), 0.034, 0.002); near(e('T9', 'T9'), 0.012, 0.002); near(e('P9', 'P9'), 0.07, 0.003);
  const ideal = M.J57.map((r) => M.predictJ57(r, { ec: 1, et: 1, dp: 0 })); assert.ok(rms(ideal.map((z, i) => z.jet / M.J57[i].jet - 1)) > 0.15); near(rms(ideal.map((z, i) => z.T9 / M.J57[i].T9 - 1)), 0.012, 0.002);
  const bare = M.J57.map((r) => M.predictJ57(r, { ...p, cv: 1 })); near(e('net', 'net'), 0.073, 0.0005); near(rms(bare.map((z, i) => z.jet / M.J57[i].jet - 1)), 0.058, 0.0005); near(rms(bare.map((z, i) => z.net / M.J57[i].net - 1)), 0.12, 0.0005); says('7.5', '0.975', '5.8%', '12%', '15 of the report’s 54 runs');
});
test('7.5 taking the losses away never costs thrust or efficiency when nothing else changes', () => {
  for (const T4 of [1000, 1200, 1500, 1700]) for (const Ma of [0, 0.5, 0.8, 1]) for (const pi of [1.5, 3, 6, 12, 30, 60, 100]) { const a = M.turbojet({ M: Ma, T4, pi }), b = M.turbojet({ M: Ma, T4, pi, parts: M.IDEAL, ideal: false }); if (!a.fail) assert.ok(b.F > a.F && b.th > a.th, `${T4} ${Ma} ${pi}`); }
  const F = (T4, parts) => M.bestRatio('F', { M: 0.8, T4, parts }).value; assert.ok(F(1650, M.IDEAL) < F(1650, M.REAL) && F(1500, M.IDEAL) > F(1500, M.REAL)); says('7.5', 'above about 1600 K');
});
test('7.6 split: best share, closed energy, noise, size', () => {
  const k = M.core(); for (const B of [0.5, 2, 6, 12, 30]) for (const eta of [0.7, 0.85, 1]) { const x = M.bestShare(k, B, eta), s = M.split(k, B, x, eta); if (x > 0) near(s.Vf, eta * s.Vc, 1e-6); for (const y of [0, 0.3, 0.6, 0.9, x - 0.01, x + 0.01]) if (y >= 0 && y < 1) assert.ok(M.split(k, B, y, eta).F <= s.F + 1e-9); for (const y of [0.2, 0.7]) { const z = M.split(k, B, y, eta); near(z.useful + z.wake + z.lost, z.gain, 1e-6 * z.gain); } }
  let last = 0; for (let B = 0; B <= 30; B += 0.5) { const F = M.split(k, B, M.bestShare(k, B, 0.85), 0.85).F; assert.ok(F > last); last = F; }
  const still = M.core({ M: 0, T0: 288, p0: 101325 }), T = (B) => M.split(still, B, M.bestShare(still, B, 0.85), 0.85).F; near(T(0) / T(6), 1 / Math.sqrt(1 + 0.85 * 6), 1e-9); near(M.noise(0, 0.85), 0, 1e-12); near(60 * Math.log10(0.5), -18, 0.1);
  const lb = (o) => M.sized(o, 6.8, 0.85, 0, 0).bare * 3600 * M.G0; near(lb(k), 0.554, 0.002); assert.ok(M.sized(k, 6.8, 0.85, 0, 0).fpr > 1.64); says('7.6', '0.529', '0.55.');
  const o = M.bestBypass(k, 0.85, 0.05, 0.5); near(M.sized(k, o.B, 0.85, 0.05, 0.5).fpr, 1.46, 0.02); assert.ok(M.bestBypass(k, 0.85, 0, 0).end); for (const B of [0, 5, 20]) { const s = M.sized(k, B, 0.85, 0.05, 0.5); near(s.flow * s.F - s.drag - s.weightDrag, M.NET, 1e-6 * M.NET); }
  // the assumed Mach number at the fan face: costs scale with the area needed
  const face = (m) => m / (1 + 0.2 * m * m) ** 3, best = (m) => { const g = face(0.6) / face(m), q = M.bestBypass(k, 0.85, 0.05 * g, 0.5 * g); return [q.B, M.sized(k, q.B, 0.85, 0.05 * g, 0.5 * g).fpr]; }; for (const [m, B, p] of [[0.5, 13, 1.51], [0.6, 14.3, 1.46], [0.7, 15.2, 1.43]]) { const [x, y] = best(m); near(x, B, 0.06); near(y, p, 0.006); } near(Math.sqrt(k.c.T9 / M.CORE.T0), 1.67, 0.01); near(k.c.T9, 611, 1); says('7.6', 'from 14.3 to 13.0 or 15.2', 'from 1.46 to 1.51 or 1.43', '1.7 times');
});
test('7.6 the databank trend', () => {
  const all = M.engines(true, 0, 99), t = M.trend(all); assert.equal(all.length, 287); near(t.slope, -0.473, 0.002); assert.equal(V.LOW.length, 4); // Spearman-free check of confounding: bypass and pressure ratio rise together
  const a = all.map((r) => Math.log(1 + r.bpr)), b = all.map((r) => Math.log(r.opr)), c = (x) => x.reduce((s, q) => s + q, 0) / x.length, ma = c(a), mb = c(b); assert.ok(a.reduce((s, q, i) => s + (q - ma) * (b[i] - mb), 0) / Math.sqrt(a.reduce((s, q) => s + (q - ma) ** 2, 0) * b.reduce((s, q) => s + (q - mb) ** 2, 0)) > 0.6); assert.ok(rms(all.map((r) => Math.log(r.fuel / V.onlyBypass(r.bpr)))) < 0.08);
});

/** Run a view without a browser: drawn numbers finite, dots and texts on the panel, curves not cut above, legend colours drawn and distinct. */
function run(viz) {
  const ctl = {}, used = new Set(), texts = []; let draw, read, rows = [];
  const stage = (o) => { const s = { el: { style: {} }, view: [o.x, o.y], width: 400 }; return new Proxy(s, { get: (t, k) => { if (k in t) return t[k]; if (k === 'X') return (x) => ((x - t.view[0][0]) / (t.view[0][1] - t.view[0][0])) * 280; if (k === 'setView') return (x, y) => { assert.ok([...x, ...y].every(Number.isFinite) && x[1] > x[0] && y[1] > y[0], `${o.title} view ${x} ${y}`); t.view = [x, y]; };
    return (...a) => { if (t.el.style.display === 'none' || k === 'setTitle' || k === 'setTicks' || k === 'setLabels') return; const bad = JSON.stringify(a, (q, z) => (typeof z === 'number' && !Number.isFinite(z) ? 'BAD' : z)); assert.ok(!bad.includes('BAD') && !/NaN|undefined|Infinity/.test(bad), `${o.title} ${String(k)} ${bad.slice(0, 200)}`); const st = a.find((z) => z && !Array.isArray(z) && typeof z === 'object') ?? {}, [[x0, x1], [y0, y1]] = t.view, on = (x, y) => x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9; if (!((k === 'path' || k === 'dots') && !a[0].length)) [st.color, st.fill].forEach((c) => typeof c === 'string' && used.add(c)); if (k === 'text') { assert.ok(on(a[1], a[2]), `${o.title}: text off the chart ${a}`); texts.push(a[0]); } if (k === 'dot') assert.ok(on(a[0], a[1]), `${o.title}: dot off the chart ${a[0]} ${a[1]}`); if (k === 'dots') a[0].forEach((p) => assert.ok(on(...p), `${o.title}: ${p}`)); if (k === 'arrow') assert.ok(on(a[0], a[1]) && on(a[2], a[3]), `${o.title}: arrow leaves ${a.slice(0, 4)}`); if (k === 'path') a[0].forEach((p) => assert.ok(!p || on(...p), `${o.title}: curve cut at ${p} view ${t.view}`)); }; } }); };
  const add = (l, value, extra) => (ctl[l] = { value, el: {}, set(x) { this.value = x; }, ...extra });
  viz({ stage, select: (l, o, x) => add(l, x), slider: (l, a, b, x) => add(l, x, { min: a, max: b }), toggle: (l, x) => add(l, x), button: (l, f) => add(l, null, { press: f }), legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  return { ctl, texts, by: (s) => ctl[Object.keys(ctl).find((k) => k.includes(s))], rows: () => rows, go() { used.clear(); texts.length = 0; draw(0); const out = read(); assert.ok(!/NaN|undefined|Infinity|null|−0(\.0+)?\b(?!\.?\d)/.test(out), out); const seen = new Set(); for (const [c, l, f] of rows) { assert.ok(used.has(c), `legend "${l}" (${c}) is not drawn: ${out}`); const id = c + JSON.stringify(f ?? {}); assert.ok(!seen.has(id), `two swatches ${id}`); seen.add(id); } return out; } };
}
const grid = (R, spec, f) => { const keys = Object.keys(spec), walk = (i) => { if (i === keys.length) return f(R.go()); for (const x of spec[keys[i]]) { R.by(keys[i]).value = x; walk(i + 1); } }; walk(0); };
test('7.1 view', () => {
  const R = run(V.thrustViz); grid(R, { 'test of': M.J57.map((_, i) => i), 'air coming': [true, false], 'pressure at the exit': [true, false] }, (s) => { if (s.includes('Sum:')) { const [a, b] = s.match(/Sum: \*\*([\d.]+) kN\*\*; the report gives ([\d.]+)/).slice(1); assert.equal(a, b); } });
  R.by('show').value = 'box'; grid(R, { 'front face': [0, 0.05, 0.5, 1], 'flight speed': [0, 5, 100, 245, 290], 'air taken': [10, 29, 45], 'exit speed': [100, 240, 290, 900], 'exit pressure': [0.6, 1, 2.5] }, (s) => { const m = s.match(/net thrust \*\*(−?[\d.]+) kN/)[1]; if (m.startsWith('−')) assert.ok(!s.includes('takes back'));
    const V0 = R.by('flight speed').value, Ve = R.by('exit speed').value, neg = m.startsWith('−'); assert.equal(s.includes('less momentum than'), neg && Ve < V0, s); assert.equal(s.includes('carries off more momentum'), neg && Ve >= V0 && V0 > 0, s); assert.equal(s.includes('more than the momentum of the jet gives'), neg && V0 === 0, s); // the cause named is the one that acts
    assert.ok(!s.includes('hardly')); assert.equal(R.rows().some(([c]) => c === 'red'), /pushes backward/.test(s) || (R.by('front face').value === 0 && neg), s); const sums = s.match(/holds pushes (forward|backward) with ([\d.]+) kN\. .*forward with ([\d.]+) kN\. Together again (−?[\d.]+)/); if (sums) near((sums[1] === 'forward' ? 1 : -1) * sums[2] + Number(sums[3]), Number(sums[4].replace('−', '-')), 0.11); });
  R.by('front face').value = 0.4; R.by('flight speed').value = 10; R.by('air taken').value = 10; R.by('exit speed').value = 460; R.by('exit pressure').value = 1; assert.match(R.go(), /moves at 19 m\/s.*less than 0\.05 kN/);
  R.by('show').value = 'air'; for (const p of [0, 0.1, 0.5, 5, 50, 101.2, 101.3]) { R.by('outside pressure').value = p; const s = R.go(); assert.equal(s.startsWith('Empty'), p === 0); assert.equal(s.startsWith('At sea level'), p === 101.3); }
});
test('7.2 view', () => {
  const R = run(V.efficiencyViz); grid(R, { 'speed added': [15, 60, 400, 900], 'flight speed (m/s)': [100, 245, 280], 'thrust (kN)': [5, 12, 30] }, (s) => { const [a, b, e] = s.match(/Useful: ([\d.]+) MW; left behind as wind: ([\d.]+) MW\. Propulsive efficiency \*\*([\d.]+)%/).slice(1).map(Number); near((100 * a) / (a + b), e, 0.7); });
  R.by('speed added').value = 900; R.by('flight speed (m/s)').value = 100; R.by('thrust (kN)').value = 5; R.go(); assert.ok(!R.texts.includes('0.50 MW'), 'no label wider than its bar'); R.by('speed added').value = 400; R.by('flight speed (m/s)').value = 245; R.go(); assert.ok(R.texts.includes('+15') && R.texts.includes('1.23 MW'));
  R.by('show').value = 'own'; grid(R, { share: [0, 1, 37, 50, 99, 100], 'flight speed / exhaust': [0.05, 0.5, 0.99, 1, 1.01, 1.59, 1.6] }, (s) => { assert.ok(!(s.includes('No forward') && s.includes('**100')), s); });
  R.by('show').value = 'real'; grid(R, { 'test of': M.J57.map((_, i) => i), heat: [42, 43.5, 45] }, () => {});
});
test('7.5 view', () => {
  const R = run(V.turbojetViz); grid(R, { 'compressor pressure': [1.5, 12, 50, 100], hottest: [1000, 1200, 1700], Mach: [0, 0.05, 0.8, 1], 'stop at': [0, 1, 2, 3, 4, 5], parts: ['real', 'perfect', 'ideal'] }, (s) => assert.equal(s.includes('cannot run'), !R.rows().some((r) => r[0] === 'red')));
  R.by('show').value = 'choose'; grid(R, { 'compressor pressure': [1.5, 12, 50, 100], hottest: [1000, 1100, 1200, 1300, 1500, 1700], Mach: [0, 0.05, 0.8, 1], parts: ['real', 'perfect', 'ideal'] }, (s) => { if (R.by('parts').value !== 'real') assert.ok(s.includes('thermal efficiency: **still rising at 100**'), s); });
  R.by('show').value = 'test'; grid(R, { 'compressor eff': [70, 83, 100], 'turbine eff': [70, 85, 100], 'pressure lost': [0, 5.5, 12], 'look at': [0, 3, 14] }, (s) => { if (s.includes('no test can run')) assert.ok(s.includes('cannot run with')); }); R.by('perfect').press(); R.go(); R.by('means').press(); assert.match(R.go(), /the 15 tests shown: jet thrust \*\*3\.4%\*\*, net thrust 7\.3%/);
});
test('7.6 view', () => {
  const R = run(V.turbofanViz); grid(R, { bypass: [0, 0.5, 1, 6, 20, 30], energy: [0, 5, 40, 78, 98], keep: [70, 85, 100] }, () => {});
  R.by('show').value = 'size'; grid(R, { bypass: [0, 0.5, 6, 14.5, 30], keep: [70, 85, 100], nacelle: [0, 0.005, 0.05, 0.1], weight: [0, 0.05, 0.5, 1] }, (s) => assert.ok(s.includes('kN') || s.includes('eat all'), s));
  R.by('bypass').value = 30; R.by('keep').value = 70; R.by('nacelle').value = 0.1; R.by('weight').value = 1; assert.match(R.go(), /0\.915 kg\/s\. The/); // on the chart, whose top moves up
  R.by('show').value = 'data'; grid(R, { 'ratio from': [10, 12, 20, 30, 40, 45], 'to: that': [5, 10, 45], 'only engines': [true, false] }, (s) => { const listed = [...s.split('\n')[0].matchAll(/\((\d+)\)/g)].reduce((n, q) => n + Number(q[1]), 0); assert.equal(listed, Number(s.match(/^\d+/)[0]), s); });
});
