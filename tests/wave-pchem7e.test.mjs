import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/pchem/ch07e.model.shared.js';
import { ARGON_1923, HABER, LARSON, LOG_KF, Y1908 } from '../content/pchem/ch07e.data.shared.js';
import chapter from '../content/pchem/ch07-e.js';

const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what ?? ''} ${a} against ${b}`);
const at = (t, p, o) => 100 * M.rest(t + M.C0, p, o), S = M.SYSTEMS;
const text = (n) => { const x = chapter.items.find((i) => i.num === n); return [x.statement, x.idea, x.caption, x.scope].join('\n'); };

test('equilibrium: the 28 measurements of 1923, the published real-gas values, Haber’s table', () => {
  const d = { real: [], ideal: [] }; let bad = 0;
  for (const r of LARSON) [10, 30, 50, 100].forEach((p, i) => { if (r[i + 1] === null) return; const y = r[i + 1] / 100, a = at(r[0], p, { inert: ARGON_1923 }) - r[i + 1]; d.real.push(a); d.ideal.push(at(r[0], p, { ideal: true, inert: ARGON_1923 }) - r[i + 1]); if (Math.abs(a) > (3 * y * (1 - y)) / (1 + y)) bad++; });
  const rms = (x) => Math.sqrt(x.reduce((s, q) => s + q * q, 0) / x.length); assert.equal(d.real.length, 28); near(rms(d.real), 0.106, 0.001); near(rms(d.ideal), 0.349, 0.001); assert.equal(bad, 1); assert.ok(d.ideal.filter((x, i) => Math.abs(x) > Math.abs(d.real[i])).length > 20);
  for (const [t, p, y] of [[450, 100, 16.4], [400, 100, 25.37], [400, 200, 38.82], [450, 200, 27.4], [500, 200, 18.81]]) near(at(t, p), y, 0.02);
  for (const [t, y] of [[400, 36.01], [450, 25.51], [500, 17.63]]) near(at(t, 200, { ideal: true }), y, 0.05);
  for (const r of HABER) [1, 30, 100, 200].forEach((p, i) => near(at(r[0], p, { ideal: true }) / r[i + 1], 1, 0.06, `${r[0]} °C`));
  for (const [i, y] of [0.681, 0.362, 0.214, 0.153].entries()) near(at(Y1908[i][0], 30, { ideal: true }), y, 0.002);
  assert.match(text('7.11'), /27\.4%, the perfect gas 25\.5%/); assert.match(text('7.18'), /18\.8% instead of 17\.6%/);
});

test('the rest state solves its own equation and is what a long bed reaches, from both sides', () => {
  for (const [t, p] of [[400, 200], [600, 30], [520, 300]]) { const y = M.rest(t + M.C0, p), x = M.gas(y); near(x[2] / (Math.sqrt(x[0]) * x[1] ** 1.5 * p) / M.kReal(t + M.C0, p, x), 1, 1e-9); const r = M.rate(t + M.C0, p, y), up = M.rate(t + M.C0, p, y * 0.98), down = M.rate(t + M.C0, p, y * 1.02); assert.ok(up > 0 && down < 0 && Math.abs(r) < 1e-6 * up); }
  near(M.outlet(823, 200, 100), M.rest(823, 200), 1e-3); assert.ok(M.outlet(873, 10, 5000) < 0.02);
});

test('what leaves the bed: only catalyst × contact counts; grid independent; best temperatures of the text', () => {
  near(M.outlet(700, 200, 20000, 10), M.outlet(700, 200, 2000, 1), 1e-12); near(M.outlet(700, 200, 20000, 1, 0.02, 120), M.outlet(700, 200, 20000, 1, 0.02, 4000), 2e-4);
  const best = (a) => { let b = [0, 0]; for (let t = 340; t <= 610; t++) { const y = M.outlet(t + M.C0, 200, 20000, a); if (y > b[1]) b = [t, y]; } return b; };
  const seq50 = () => { let b = [0, 0]; for (let t = 340; t <= 610; t++) { const y = M.outlet(t + M.C0, 200, 100000); if (y > b[1]) b = [t, y]; } return b[0]; }, [w, n, g] = [0.1, 1, 10].map(best); near(n[0], 449, 1); near(n[1], 0.228, 5e-4); const more = seq50(); near(more, 499, 1); assert.ok(g[0] < n[0] && n[0] < w[0] && g[1] > n[1] && n[1] > w[1]);
});

test('beds: heat balance, no overshoot of rest, the runs named in the caption', () => {
  const end = (t, p, s, n) => M.beds(t + M.C0, p, s, n).at(-1).at(-1); near(M.heatPer(0.05) / 100, 18, 0.3);
  near(100 * end(400, 200, 20000, 1)[2], 12, 0.05); const four = end(340, 200, 20000, 4)[2], three = end(340, 200, 20000, 3)[2]; assert.ok(four <= three); assert.ok(end(340, 200, 2000, 4)[2] > end(340, 200, 2000, 3)[2] + 0.02);
  assert.ok(end(400, 200, 20000, 2)[2] > end(400, 200, 20000, 1)[2] && end(400, 200, 20000, 4)[2] > end(400, 200, 20000, 3)[2]);
  for (const p of [10, 60, 300]) for (const t of [340, 480]) for (const s of [2000, 100000]) for (const n of [1, 4]) for (const b of M.beds(t + M.C0, p, s, n)) { const z = b.at(-1); const eq = M.rest(z[1], p); assert.ok(z[2] <= eq + 2e-4 || z[2] < b[0][2] + 1e-9, `${p} ${t} ${s} ${n}: ${z[2]} ${eq}`); assert.ok(b.every((q) => q.every(Number.isFinite))); }
  near(M.beds(673, 200, 20000, 3, 1, 0.02, 400).at(-1).at(-1)[2], M.beds(673, 200, 20000, 3, 1, 0.02, 3000).at(-1).at(-1)[2], 1e-4);
});

test('the note: boiling point, chalk, HI without pressure, gradual CO2, ester', () => {
  near(S.water.at(1), 372.8, 1); near(S.water.at(0.01), 280.1, 0.5); near(S.chalk.at(1), 1161, 1); assert.ok(S.chalk.at(3) < 1250);
  assert.equal(S.hi.share(700, 0.01), S.hi.share(700, 3)); const k = 10 ** S.co2.logK(2600), a = S.co2.share(2600, 0.3); near((a / (1 - a)) * Math.sqrt((a * 0.3) / (2 + a)) / k, 1, 1e-9);
  assert.ok(S.co2.share(2600, 2) < S.co2.share(2600, 1) && S.co2.share(2700, 1) > S.co2.share(2600, 1)); near(M.ESTER_HEAT, 640, 5); near(M.heatOf('water', 373, 25), 41000, 700); near(M.heatOf('co2', 2600), 275000, 8000);
  for (const sp in LOG_KF) for (const [T, x] of LOG_KF[sp]) near(M.logKf(sp, T), x, 1e-9);
});

test('two causes: sign rule against the exact shift, exact zeros, cancelling', () => {
  const P = Object.fromEntries(M.PLANE.map((s) => [s.key, s])); assert.equal(M.push(P.hi, 0, 5), 0); assert.equal(M.push(P.ester, 0, 0.2), 0);
  for (const h of [-0.05, 0.05]) for (const c of [0.3, 0.9, 1.2, 4]) { const d = M.push(P.co2, h, c), x = S.co2.share(2600 * (1 + h), c) - S.co2.share(2600, 1); if (Math.abs(d) > 0.02) assert.equal(Math.sign(d), Math.sign(x)); }
  const c = Math.exp((P.chalk.a * 0.1) / 1.1 / P.chalk.g); near(M.push(P.chalk, 0.1, c), 0, 1e-12); assert.ok(c < 10);
  assert.ok(M.PLANE.every((s) => (s.key === 'carbon') === (M.push(s, 0.05, 1) < 0)));
  const start = M.PLANE.map((s) => Math.sign(M.push(s, 0.05, 2))); assert.ok(start.includes(1) && start.includes(-1));
});

test('chilled CO2: free energy is least at rest and falls all the way', () => {
  for (const [a, b] of [[2800, 300], [3000, 1900], [2000, 300]]) { let last = Infinity; for (let i = 0; i <= 20; i++) { const z = M.chill(a, b, i / 20); assert.ok(z.g < last && z.g >= -1e-9); last = z.g; } near(last, 0, 1e-9); }
});

test('one charge going round: closed form after the first pass, nothing condenses at 30 atm', () => {
  const z = M.charge({ T: 823.15, P: 200, near: 0.35, cold: 253.15 }), r = z.rows, keep = (1 - r[20].caught) / (1 - r[19].caught); for (let i = 5; i < 39; i++) near((1 - r[i + 1].caught) / (1 - r[i].caught), keep, 1e-9); near(100 * z.left, 0.94, 0.01);
  assert.ok(M.charge({ T: 823.15, P: 30, near: 1, cold: 253.15 }).rows.every((q) => q.caught === 0)); assert.ok(M.charge({ T: 823.15, P: 200, near: 0, cold: 253.15 }).rows.every((q) => q.caught === 0 && q.out === 0));
  near(M.charge({ T: 823.15, P: 200, near: 0.37, cold: 253.15 }).rows[3].out, 0.05, 1e-3); near(M.vapour(239.72), 1, 0.02); near(M.vapour(253.15), 1.88, 0.02);
});

test('the loop with argon: the ledger closes at every round, numbers of the caption', () => {
  const o = { T: 773.15, P: 200, near: 0.9, cold: 253.15, passes: 300 };
  for (const [ar, vent] of [[0.01, 0], [0.02, 0.05], [0, 0.01], [0.01, 0.01]]) for (const r of M.loop({ ...o, ar, vent }).rows) near((2 * r.caught + r.lost + r.inside) / r.fresh, 1, 1e-9);
  const a = M.loop({ ...o, ar: 0.01 }).rows[149], b = M.loop({ ...o, ar: 0.01, vent: 0.01 }).rows[149]; near(100 * a.g, 30.2, 0.2); assert.ok(b.got > a.got && b.lost > 0 && a.lost === 0); assert.ok(M.loop(o).rows.every((r) => r.g === 0));
});

test('same share at 1 atm: the degrees named in the text', () => {
  for (const [t, d] of [[500, 309], [400, 250], [600, 371]]) near(t - (M.sameAt(M.rest(t + M.C0, 200, { ideal: true }), 1) - M.C0), d, 1); near(at(500, 200, { ideal: true }) / at(500, 1, { ideal: true }), 136, 1);
});

/** Runs a view without a browser. */
function open(viz) {
  const c = {}, b = {}; let draw, read, legend;
  const stage = () => new Proxy({ el: { style: {} }, canvas: { style: {}, addEventListener() {} }, handles: [] }, { get: (o, k) => (k in o ? o[k] : k === 'X' || k === 'Y' ? (x) => 100 * x : k === 'handle' ? () => ({ set() {} }) : (...a) => { if (k === 'clip') a[0](); assert.ok(a.flat(3).every((x) => !Number.isNaN(x)), `NaN in ${String(k)}`); }) });
  const put = (l, o) => (c[l] = { value: o.first, el: {}, set(x) { this.value = Math.min(o.b ?? x, Math.max(o.a ?? x, x)); }, ...o });
  viz({ stage, select: (l, o, x) => put(l, { first: x, options: o.map((q) => q.value) }), slider: (l, a, z, x) => put(l, { first: x, a, b: z }), button: (l, f) => { b[l] = f; return { el: {} }; }, legend: (r) => { legend = r; }, render: (f) => { draw = () => f(); }, animate: (f) => { draw = () => f(2); }, readout: (f) => { read = f; }, rgb: () => [0, 0, 0, 1], color: () => '#000' });
  return { c, b, look: () => { draw(); return { text: read(), legend: legend.map((r) => r[1]).join('; ') }; } };
}
const view = (n) => open(chapter.items.find((i) => i.num === n).viz);

test('7.17: the button cancels at every temperature for every reaction that has gas to gain; water opens as liquid', () => {
  const w = view('7.17'); assert.match(w.look().text, /CO₂ is split/); w.c['system from the note'].value = 'water'; assert.match(w.look().text, /all of the water is liquid/); w.c['temperature of the water (K)'].value = 380; assert.match(w.look().text, /all of the water is vapour/);
  w.c.show.value = 'two'; const press = Object.values(w.b)[0], p = w.c['pressure, times the old'];
  for (const s of M.PLANE) for (let h = -10; h <= 10; h += 0.5) { w.c['look at'].value = s.key; w.c['temperature raised by (%)'].value = h; p.value = 2; press(); if (s.g) p.value = Number(p.value.toPrecision(4)); const r = w.look(); if (s.g && h) assert.match(r.text, /They cancel/, `${s.key} ${h}`); assert.doesNotMatch(r.text, /about [+−]?0\.00/); }
  p.value = 1; w.c['look at'].value = 'ester'; w.c['temperature raised by (%)'].value = 0.5; assert.match(w.look().text, /Hardly any push/); w.c['temperature raised by (%)'].value = 0; p.value = 2; assert.match(w.look().text, /No push at all/);
});

test('7.18: the caption’s steps in order; the legend names only what is there', () => {
  const w = view('7.18'), near_ = w.c['the catalyst brings the gas this near to rest (%)'], five = Object.values(w.b)[0]; w.c.show.value = 'loop'; five(); w.c['times round'].value = 40; assert.match(w.look().text, /is liquid ammonia/);
  near_.value = 0; const none = w.look(); assert.match(none.text, /no ammonia forms/); assert.doesNotMatch(none.legend, /ammonia|first pass/); five(); w.c['pressure (atm)'].value = 30; const low = w.look(); assert.match(low.text, /nothing will condense/); assert.doesNotMatch(low.legend, /liquid|first pass/);
});

test('7.11: readouts, and the button that sets the caption’s run', () => {
  const w = view('7.11'); assert.match(w.look().text, /by 0\.11 points \(root mean square\); 1 miss is/); w.c['gas law'].value = 'ideal'; assert.match(w.look().text, /by 0\.35 points \(root mean square\); 18 misses are/);
  w.c.show.value = 'time'; const flow = w.c['gas flow, m³ per m³ of catalyst and hour']; assert.match(w.look().text, /does best at \*\*449 °C/); flow.value = 2000; w.c.catalyst.value = '10'; assert.match(w.look().text, /does best at or below 340 °C/);
  w.c.show.value = 'heat'; w.c['pressure (atm)'].value = 300; Object.values(w.b)[0](); assert.match(w.look().text, /One bed: \*\*12\.0% ammonia/);
});
