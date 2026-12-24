import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/geol/ch08c.model.shared.js'; import * as V from '../content/geol/ch08c.viz.js'; import { CAPS, MINERALS, PREM, ROCKS } from '../content/geol/ch08c.data.shared.js'; import chapter from '../content/geol/ch08-c.js';
const near = (a, b, tol, m = '') => assert.ok(Math.abs(a - b) <= tol, `${m} ${a} is not ${b} ± ${tol}`);
const uniform = M.shells([[0, 5], [1500, 5]]);

test('8.7 rays: uniform ball, a law with closed form, critical fall', () => {
  for (const d of [10, 40, 70]) { const p = (M.R / 5) * Math.cos((d / 2) * M.RAD), q = M.trace(uniform, p); near(q.deg, d, 1e-9); near(q.t, (2 * M.R * Math.sin((d / 2) * M.RAD)) / 5, 1e-6); near(q.z, M.R * (1 - Math.cos((d / 2) * M.RAD)), 1e-6); }
  // p is the slope of the travel-time curve, also below a slow zone
  const S = M.shells(M.slowZone(80, 200, 4)), a = M.trace(S, 1300), b = M.trace(S, 1300.01), c = M.trace(S, 1299.99); near((b.t - c.t) / ((b.deg - c.deg) * M.RAD), 1300, 0.05); near(a.z, M.look(M.fan(S).rows[1].map((x) => [-x[3], x[2]]), -1300), 1);
  // v proportional to r: nothing turns, whatever p
  const crit = M.shells([[0, 4.5], [100, (4.5 * (M.R - 100)) / M.R], [101, 9]], 2); near(crit[10].e0, crit[30].e0, 0.02); assert.ok(M.trace(crit, crit[0].e0 - 1).z > 99);
});
test('8.7 the gap: published check values, independent of steps', () => {
  for (const [vmin, to] of [[4.55, 20.8], [4.4, 16.3], [4.2, 13.7]]) { const g = M.gapOf(M.fan(M.shells(M.slowZone(80, 200, 100 * (1 - vmin / 4.6))))); near(g.from, 11.0, 0.05); near(g.to, to, 0.06); assert.ok(g.open); }
  assert.equal(M.gapOf(M.fan(M.shells(M.slowZone(80, 200, 0.4)))), null); assert.equal(M.gapOf(M.fan(M.shells(M.slowZone(80, 200, 0.9)))), null); assert.ok(M.gapOf(M.fan(M.shells(M.slowZone(80, 200, 1)))).open); assert.equal(M.gapOf(M.fan(M.shells(M.premS()))), null);
  near(V.thresholdDrop(80, 200), 0.95, 0.01); for (const low of [4.4, 4.5]) { const g = [1, 4].map((s) => M.gapOf(M.fan(M.shells(M.pacific(low), s), 900, s))); near(g[0].to, g[1].to, 0.01); }
  let last = 99; for (let d = 1; d <= 9; d++) { const g = M.gapOf(M.fan(M.shells(M.slowZone(80, 200, d)))); assert.ok(g.to < last); last = g.to; }
});
test('8.7 Love waves: a layer over a half-space, step size, proportion', () => {
  const flat = [[0, 3.5], [30, 3.5], [30, 4.5], [1200, 4.5]], C = M.column(flat, 2.5); for (const T of [20, 30]) { const { c } = M.love(C, T), k = M.TAU / T / c, s = k * Math.sqrt((c / 3.5) ** 2 - 1), q = k * Math.sqrt(1 - (c / 4.5) ** 2), mu = (M.look(PREM, 40, 3) * 4.5 ** 2) / (3.38 * 3.5 ** 2); near(Math.tan(s * 30) / ((mu * q) / s), 1, 0.12, `T=${T}`); } // flat law, 1–2% off in speed for a round Earth
  for (const T of [20, 60, 200]) near(M.love(M.column(M.slowZone(80, 200, 4), 5), T).c, M.love(M.column(M.slowZone(80, 200, 4), 2.5, 1600), T).c, 0.004);
  const c = (d) => M.love(M.column(M.slowZone(80, 200, d)), 60).c, one = 1 - c(1) / c(0); near((1 - c(4) / c(0)) / one, 4, 0.2); assert.ok(1 - c(0.5) / c(0) > 5e-4);
});
test('minerals: zero-pressure values, thermodynamic identities, PREM pressure', () => {
  for (const [k, rho, p] of [['forsterite', 3.227, 8.58], ['fayalite', 4.402, 6.79], ['stishovite', 4.286, 11.9], ['periclase', 3.586, 9.66], ['wustite', 5.957, 6.0]]) { const q = M.mineral(MINERALS[k], 0); near(q.rho, rho, 0.001); near(M.speeds(q).p, p, 0.05, k); near(q.G, MINERALS[k].G, 1e-6); }
  for (const k of ['forsterite', 'wadsleyite', 'ringwoodite', 'bridgmanite', 'periclase', 'pyrope']) for (const [P, T] of [[0, 300], [14, 1800], [23, 1900]]) { const m = MINERALS[k], q = M.mineral(m, P, T), a = M.mineral(m, P + 0.05, T), b = M.mineral(m, P - 0.05, T), KT = (-q.V * 0.1) / (a.V - b.V), g = (q.K / KT - 1) / (q.alpha * T); near(q.K / KT, 1 + q.alpha * T * g, 1e-9); assert.ok(g > 0.2 && g < 1.8, `${k} ${P} ${T}: Grüneisen ${g}`); const h = M.mineral(m, P, T + 5), l = M.mineral(m, P, Math.max(300, T - 5)); near((h.V - l.V) / q.V / (T + 5 - Math.max(300, T - 5)) / q.alpha, 1, 0.03, k); }
  near(M.pressure(410), 13.78, 0.03); near(M.pressure(660), 23.5, 0.05); near(43.6 / 40.51 - 1, 0.0763, 1e-4);
});
test('8.7 cooling floor: numbers in the text', () => {
  const q = M.readFloor(M.floor(80, 10)), z = M.readFloor(M.floor(80, 0)); assert.equal(q.low[0], z.low[0]); assert.ok(z.open && !q.open); assert.ok(M.readFloor(M.floor(180, 10)).low[0] > M.readFloor(M.floor(20, 10)).low[0]); for (let a = 5; a <= 180; a += 25) { const r = M.readFloor(M.floor(a, 5)); assert.ok(r.back !== null && r.back < 400 && r.fall > 0.75, `${a}`); }
});
test('8.8 lines, planes and the core', () => {
  const S = M.SOLIDS, light = S.filter((s) => s.m < 21.5), f = M.fitLine(light.map((s) => [s.rho, s.p])); assert.equal(light.length, 12); near(f.a, -1.44, 0.006); near(f.b, 3.08, 0.006); near(f.rms, 0.25, 0.006); near(f.r, 0.98, 0.005); const miss = (k) => { const s = S.find((q) => q.key === k); return s.p - f.at(s.rho); }; near(miss('diopside'), -0.8, 0.05); near(miss('grossular'), -0.33, 0.03); near(miss('wustite'), -10.9, 0.05); near(M.meanMass(MINERALS.forsterite), 20.1, 0.01); near(M.meanMass(MINERALS.fayalite), 29.1, 0.02);
  const w = M.fitLine(S.map((s) => [s.rho, s.p])); assert.ok(w.r < 0); const A = V.asked('all'), core = A.rows.filter((q) => q[1] >= 2891 && q[2] > 9 && q[2] < 12.5); near(core[0][0], 46.3, 0.1); near(core.at(-1)[0], 50.5, 0.1); const rock = A.rows.filter((q) => q[2] < 6 && q[1] >= 670); assert.ok(rock.every((q) => q[0] > 18.6 && q[0] < 21)); assert.ok(V.asked('none').rows.at(-1)[0] > 140);
  for (const s of S) { const line = A.B.at(s.rho, s.m); near(s.bulk, line, 1); } // the plane is a least-squares fit: residuals orthogonal
  for (const k of ['rho', 'm']) near(S.reduce((q, s) => q + s[k] * (s.bulk - A.B.at(s.rho, s.m)), 0), 0, 1e-8);
  near((-2.24 + 1.15 * 12.7636) / 11.0283, 1.13, 0.01); near((-2.24 + 1.15 * 13.0885) / 11.2622, 1.14, 0.01);
  let a = 11; const u = () => (a = (a * 16807) % 2147483647) / 2147483647, out = []; for (let i = 0; i < 2000; i++) { const T = S.map(() => S[Math.floor(u() * 19)]), B = M.fitPlane(T.map((s) => [s.rho, s.bulk, s.m])); out.push((core[0][3] - B.a - B.b * core[0][2]) / B.c); } out.sort((x, y) => x - y); near(out[50], 43, 1.2); near(out[1950], 55, 1.8);
});
test('8.8 the ring has the density of the reader’s olivine, and both are on the chart', () => {
  for (const x of [0.01, 0.3, 0.6, 0.7, 0.8, 1]) for (const p of [0, 4.5, 13.5, 20, 25]) { const you = M.squeezed(M.olivine(x), p), t = M.squeezed(MINERALS.forsterite, M.pressureFor(you.rho)); near(t.rho, you.rho, 1e-6, `${x} ${p}`); assert.ok(t.p > you.p); }
  near(M.pressureFor(M.squeezed(M.olivine(1), 25).rho), 149, 0.5); const b = reader(V.birchViz); assert.match(b.at({ iron: 100, pressure: 25 }), /5\.06 g.*by 149 GPa: 13\.22 km\/s/);
});
test('8.7 the printed gap adds up', () => {
  assert.match(V.gapWords(M.gapOf(M.fan(M.shells(M.pacific(4.4))))), /15\.74°.*16\.06°.*0\.32°\*\*, about 36 km/); assert.match(V.gapWords({ from: 15.1712, to: 15.1724 }), /less than 0\.01/);
  for (let d = 1; d <= 9; d += 0.25) for (const [a, b] of [[80, 200], [110, 200], [90, 160]]) { const g = M.gapOf(M.fan(M.shells(M.slowZone(a, b, d)))); if (!g?.open) continue; const n = V.gapWords(g).match(/[\d.]+(?=°)/g).map(Number); if (n[1] !== 0.01) near(n[1] - n[0], n[2], 1e-9); }
});
test('8.8 rocks', () => {
  assert.equal(ROCKS.length, 64); ROCKS.forEach((r, i) => assert.ok(!i || r[2] >= ROCKS[i - 1][2])); assert.ok(ROCKS.every((r) => r[6] > r[3]));
  for (const [k, n, r, s] of [[3, 64, 0.711, 0.743], [4, 28, 0.843, 0.435], [5, 64, 0.868, 0.367], [6, 64, 0.881, 0.342]]) { const q = ROCKS.filter((x) => x[k] !== null), f = M.fitLine(q.map((x) => [x[2], x[k]])); assert.equal(q.length, n); near(f.r, r, 0.001); near(f.rms, s, 0.001); const last = ROCKS[63], e = last[k] - f.at(last[2]); assert.ok(e < -1, 'Mooihoek stays far below'); }
});
test('8.9 boundaries: the law, the two reactions, the picture', () => {
  near(M.edge4(M.adiabat(418) - 500, 2.5) - 418, -34.5, 0.01); near(M.edge6(M.adiabat(659) - 500, -2) - 659, 23.8, 0.01); near(M.aki(M.CROSS), M.spinel(M.CROSS), 1e-12); near(M.edgeA(900), 731, 0.5); near((M.spinel(1650) - M.spinel(1640)) * 100, -0.1, 1e-9); near((M.spinel(2010) - M.spinel(2000)) * 100, -0.9, 1e-9); near((M.aki(1250) - M.aki(1240)) * 100, -8.1, 1e-9); near((M.aki(1750) - M.aki(1740)) * 100, -3.2, 1e-9);
  const col = (d, s, l) => M.seq(0, 800, 160, (x) => M.crossings(x, d, s, l)); for (const d of [-1000, -500, 0, 300]) for (const s of [1, 4]) for (const l of [-4, 0, 1, 'two']) for (const q of col(d, s, l).map((w) => w.slice(0, 3))) assert.ok(q.every(Number.isFinite) && q[0] < q[1] && q[2] <= q[1], `${d} ${s} ${l}: ${q}`);
  assert.ok(col(-500, 2.5, 'two').every((q) => q[1] - q[2] < 1.5)); assert.ok(col(-1000, 2.5, 'two').some((q) => q[1] - q[2] > 55 && q[1] > 720));
  // the readout's depth obeys the depth law at the temperature found there
  const z = Math.max(...col(-500, 2.5, -2).map((q) => q[1])); let best = 9; for (let x = 0; x <= 800; x++) best = Math.min(best, Math.abs(M.edge6(M.field(x, z, -500), -2) - z)); assert.ok(best < 1);
});
test('8.9 jumps and caps', () => {
  const D = M.deep(); near(M.jumps(0, D.four)[0], 0, 1e-12); for (let x = 0.1; x <= 1; x += 0.1) assert.ok(M.jumps(x, D.four)[0] > M.jumps(x - 0.1, D.four)[0]); const off = (x) => { const [r, p] = M.jumps(x, D.four); return r - 6.3 + 0.7 * p; }; let a = 0, b = 1; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (off(c) < 0) a = c; else b = c; } near(a, 0.55, 0.03, 'share on the green line');
  const at = (k, y) => { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; if (M.jumps(c, D.six)[k] < y) lo = c; else hi = c; } return lo; }; assert.ok(at(0, 4.1) > at(2, 4.8) && at(2, 4.8) > at(1, 2), 'no share serves all three');
  const rows = M.descend(0.6), i = rows.findIndex((q, j) => j && q[0] === rows[j - 1][0]); near((200 * (rows[i][1] - rows[i - 1][1])) / (rows[i][1] + rows[i - 1][1]), M.jumps(0.6, D.four)[0], 0.15); assert.equal(rows.filter((q, j) => j && q[0] === rows[j - 1][0]).length, 3);
  const sum = (x) => x.reduce((p, q) => p + q, 0); assert.equal(sum(CAPS.counts.flat()), 415); assert.equal(sum(CAPS.thick), 415); near(sum(CAPS.counts.flatMap((r) => r.map((n, k) => n * (CAPS.x0 + (k + 0.5) * CAPS.dx)))) / 415, 418.1, 0.3); near(sum(CAPS.counts.flatMap((r, j) => r.map((n) => n * (CAPS.y0 + (j + 0.5) * CAPS.dy)))) / 415, 659.4, 0.4);
  near(M.cloud(50, 0, 2.5, -2, true).r, -0.13, 0.006); near(M.cloud(50, 0, 2.5, -2, false).r, -1, 1e-12); assert.ok(M.cloud(50, 5, 2.5, -2, true).r > 0.1); near(M.cloud(50, 0, 2.5, -2, true).thick, M.cloud(50, 9, 2.5, -2, true).thick, 1e-12);
  const n = V.normals(3, 40000); near(sum([...n]) / 40000, 0, 0.02); near(sum([...n].map((x) => x * x)) / 40000, 1, 0.03);
});
const reader = (view) => { const ctl = {}, shares = {}, stages = []; let draw, read, legend; const add = (label, value, o = {}, lim) => (ctl[label] = { value, lim, step: o?.step, fmt: o?.fmt, el: {}, set(x) { this.value = x; o?.onChange?.(x); } }), noop = () => {};
  view({ rgb: () => [1, 2, 3, 1], select: (l, _, x, o) => add(l, x, o), toggle: (l, x, o) => add(l, x, o), slider: (l, a, b, x, o) => add(l, x, o, [a, b]), button: () => ({}), invalidate: noop, shareState: (k, o) => { shares[k] = o; }, stage: (o) => { const s = { el: { style: {} }, o, calls: [] }; stages.push(s); const p = new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { t.calls.push([k, ...a]); if (k === 'setView') { t.o.x = a[0]; t.o.y = a[1]; } if (k === 'raster') a[0](500, -500); return p; }) }); return p; }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  return { ctl, shares, stages, at(set = {}) { for (const [k, x] of Object.entries(set)) { const l = Object.keys(ctl).find((q) => q.startsWith(k)); assert.ok(l, k); ctl[l].set(x); } stages.forEach((s) => { s.calls = []; }); draw(0); const r = read(), live = stages.filter((s) => s.el.style.display !== 'none'), shown = live.flatMap((s) => s.calls); assert.doesNotMatch(r, /NaN|undefined|null|Infinity|e[-+]\d|−0(\.0+)?[ %]/, JSON.stringify(set) + r); assert.ok(r.length <= 300, `${r.length}: ${r}`); const used = JSON.stringify(shown) + (shown.some((c) => c[0] === 'raster') ? '"green""blue""orange""purple"' : ''); for (const [c, l] of legend) assert.ok(used.includes(`"${c}"`), `${JSON.stringify(set)}: legend ${l}`);
    for (const s of live) if (s.o.yticks) assert.ok(s.o.yticks.filter(([z]) => z >= s.o.y[0] && z <= s.o.y[1]).length > 3, `${s.o.title}: numbers on the axis`), assert.ok(s.o.yticks.every((q) => !String(q[1]).startsWith('-')));
    for (const s of live) for (const c of s.calls) { if (['dot', 'rect', 'line'].includes(c[0])) assert.ok(c.slice(1, c[0] === 'dot' ? 3 : 5).every(Number.isFinite), `${s.o.title} ${c.slice(0, 5)}`); if (c[0] === 'dot') { const [x0, x1] = s.o.x, [y0, y1] = [...s.o.y].sort((p, q) => p - q); assert.ok(c[1] >= x0 && c[1] <= x1 && c[2] >= y0 - 1e-9 && c[2] <= y1, `${JSON.stringify(set)} ${s.o.title}: dot off the chart ${c[1]}, ${c[2]} in ${y0}–${y1}`); } } return r; } }; };
const ends = (view, choices) => { for (const c of choices) { const r = reader(view); r.at(c); const sliders = Object.entries(r.ctl).filter(([, q]) => q.lim && !q.el.hidden); for (const [l, q] of sliders) { const keep = q.value; for (const x of q.lim) r.at({ [l]: x }); r.at({ [l]: keep }); } for (const pick of [0, 1]) { sliders.forEach(([, q]) => q.set(q.lim[pick])); r.at(); } for (let k = 1; k < 4; k++) { sliders.forEach(([, q], i) => { const t = ((k * 0.37 + i * 0.29) % 1) * (q.lim[1] - q.lim[0]); q.set(Number((q.lim[0] + Math.round(t / q.step) * q.step).toFixed(3))); }); r.at(); } } };
test('readouts, legends and dots at the ends of every slider', () => {
  ends(V.slowViz, [{}, { mantle: 'prem' }, { mantle: 'a' }, { mantle: 'b' }, { show: 'love' }, { show: 'cool' }]);
  ends(V.birchViz, [{}, ...[0, 1, 2, 3].map((k) => ({ show: 'rocks', squeezed: k })), ...['all', 'wu', 'none'].map((u) => ({ show: 'core', 'minerals used': u }))]);
  ends(V.boundaryViz, [{}, { '660 boundary': 'two' }, ...[1, 2, 3].map((k) => ({ show: 'share', profile: k })), { show: 'caps' }, { show: 'caps', errors: false }]);
});
test('the captions, done in order', () => {
  const s = reader(V.slowViz); assert.match(s.at({ 'speed drop': 0.9 }), /\*\*No gap\.\*\* A slow zone/); assert.match(s.at({ 'speed drop': 1 }), /a gap of/); const gap = (r) => Number(r.match(/a gap of ([\d.]+)/)[1]); assert.ok(gap(s.at()) > 9); assert.ok(gap(s.at({ 'speed drop': 9 })) < 3); assert.match(s.at({ mantle: 'prem' }), /No gap/); assert.match(s.at({ mantle: 'a' }), /a gap of/); assert.match(s.at({ mantle: 'b' }), /a gap of/);
  assert.match(s.at({ show: 'love', 'speed drop': 0.5 }), /0\.1\d% slower.*below/s); assert.match(s.at({ show: 'cool' }), /Soft: 120 km to 380 km/); assert.match(s.at({ age: 180 }), /and beyond/); assert.match(s.at({ age: 80 }), /to 380 km/); assert.match(s.at({ 'how strongly': 0 }), /slowest at 150 km.*and beyond/s);
  const b = reader(V.birchViz); assert.match(b.at(), /below the line/); assert.match(b.at({ iron: 0, pressure: 20 }), /within its scatter/); assert.match(b.at({ fit: 5 }), /correlation −0\.17/); for (const k of [0, 1, 2, 3]) assert.match(b.at({ show: 'rocks', squeezed: k }), /Mooihoek.*[12]\.\d\d below/s); assert.match(b.at({ show: 'core', 'mean atomic': 46.5 }), /it fits there/); assert.match(b.at(), /\*\*46 to 50\*\*/); assert.match(b.at({ 'minerals used': 'none' }), /far beyond iron/);
  const c = reader(V.boundaryViz); assert.match(c.at({ core: -500 }), /410 rises \*\*3\d km\*\*, the 660 sinks \*\*2\d km/); assert.match(c.at({ core: 200 }), /410 sinks.*660 rises/); assert.match(c.at({ 'slope of the 660': 0, core: -700 }), /660 stays where it is/); assert.match(c.at({ '660 boundary': 'two', core: -500 }), /Nowhere cold/); assert.match(c.at({ core: -1000 }), /sinks \*\*6\d km\*\*.*double/s);
  assert.match(c.at({ show: 'share', olivine: 55 }), /on the green line/); assert.match(c.at({ olivine: 30 }), /2\.8 points below/); assert.match(c.at({ olivine: 60 }), /density 3\.0%: \*\*0\.6 points above/); assert.match(c.at({ show: 'caps' }), /\*\*0\.00\*\*/); assert.match(c.at({ errors: false }), /With slope 0.*no meaning/); assert.match(c.at({ errors: true, 'slope of the 660': -2 }), /\*\*−0\.13\*\*/); assert.match(c.at({ errors: false }), /\*\*−1\.00\*\*/); assert.match(c.at({ errors: true, common: 5 }), /\*\*\+0\.\d\d\*\*; the caps/); assert.match(c.at({ spread: 0, common: 0, errors: false }), /no meaning/);
  const q = c.shares['sample number']; assert.ok(q.validate(q.get()) && !q.validate(0) && !q.validate('1'));
});
test('the lessons keep the plan', async () => {
  const plan = JSON.parse(JSON.stringify((await import('../content/geol/syllabus.js')).default)).chapters.flatMap((c) => c.items); for (const i of chapter.items) { const p = plan.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); for (const d of p.deps) assert.ok(i.deps.includes(d)); const words = i.statement.replace(/\$\$[\s\S]*?\$\$/g, ' ').split(/\s+/).length; assert.ok(words >= 60 && words <= 135, `${i.num}: ${words} words`); }
});

test('8.9 the wedge above akimotoite is outlined only where it exists', () => { const col = (d, l) => M.seq(0, 800, 160, (x) => M.crossings(x, d, 2.5, l)); for (const [d, l, some] of [[-1000, 'two', true], [-500, 'two', false], [-1000, -2, false]]) { const q = col(d, l).filter((r) => r[3] !== null); assert.equal(q.length > 0, some, `${d} ${l}`); for (const r of q) assert.ok(r[2] < r[3] && r[3] < r[1]); } });
