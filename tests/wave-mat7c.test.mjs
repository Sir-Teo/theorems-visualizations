import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/mat/ch07c.model.shared.js'; import * as D from '../content/mat/ch07c.data.shared.js';
import * as V from '../content/mat/ch07c.viz.js'; import chapter from '../content/mat/ch07-c.js'; import * as MATH from '../assets/js/viz/math.js';
const near = (a, b, tol, why) => assert.ok(Math.abs(a - b) <= tol, `${why ?? ''} ${a} against ${b}`), text = (n) => { const i = chapter.items.find((q) => q.num === n); return i.statement + i.idea + i.caption + i.scope; };

test('7.9: lines through two pulls foretell the third and most of the cycles', () => {
  near(M.FORTH.at(40), 616, 0.5); near(M.BACK.at(40), 341.5, 0.5); near(M.FORTH.slope, 5.2, 0.05); near(M.BACK.slope, 6.4, 0.05); near(M.BACK.zero, -13, 0.1);
  for (const T of [23, 40, 80]) { const l = D.LOOPS[T], top = l.reduce((b, p, i) => (p[0] > l[b][0] ? i : b), 0); near(M.interp(l.slice(0, top + 1), 4), M.PULLS[T][0], 8); near(M.interp(l.slice(top).reverse(), 4), M.PULLS[T][1], 8); }
  for (const s of [600, 700, 800]) { near(M.halfway(D.CYCLES[s][0]), M.FORTH.when(s), 9.1); near(M.halfway(D.CYCLES[s][1]), M.BACK.when(s), 9.1); }
  near(M.FORTH.when(400) - M.halfway(D.CYCLES[400][0]), 37, 0.6); near(M.FORTH.when(500) - M.halfway(D.CYCLES[500][0]), 22, 0.6);
  near(M.interp(D.RETURNED.map((f, i) => [25 + i, f]), 47.5), 0.5, 0.05);
});
test('7.9: the wire', () => {
  assert.ok(M.letGo(D.PULL, 0.2) >= 0); let old = 0; for (let e = 0.1; e < 14; e += 0.1) { const s = M.letGo(D.PULL, e); assert.ok(s >= old - 1e-9 && s < e, `${e}`); old = s; } near(M.letGo(D.PULL, 6.58), 5.32, 0.02);
  near(M.freeBend((y) => 3 * y), 3, 1e-12); assert.equal(M.heated(5, 1), 0); near(M.heated(9, 1), 2, 1e-12); assert.equal(M.heated(5, 0), 5);
  const ring = M.wireShape(() => 0.1); near(Math.hypot(ring.at(-1)[0] - ring[0][0], ring.at(-1)[1] - ring[0][1]), 20 * Math.sin(0.6), 0.01);
  for (let T = -40; T <= 90; T += 5) for (const e of [0.5, 2, 6, 7.5]) { const q = M.pullLoop(T, e); assert.ok(q.pts.every((p) => p[0] >= -1e-9 && p[1] >= -1e-9 && p[1] < 960), `${T} ${e}`); assert.equal(q.stay > 0, q.share > 0 && T < -13.03); }
});
test('7.10: late laws, volume, independence of step and number', () => {
  for (const law of ['diffusion', 'interface']) { let a = 0, b = 0, c = 0; const h = 1e-4; for (let x = h / 2; x < 2.3; x += h) { const f = M.lateShape(law, x) * h; a += f; b += x * f; c += x * x * f; } near(a, 1, 1e-6); near(b, 1, 1e-6); near(Math.sqrt(c - 1), law === 'diffusion' ? 0.215 : 0.354, 5e-4); }
  for (const kind of ['narrow', 'broad', 'two']) for (const law of ['diffusion', 'interface']) { const end = law === 'diffusion' ? 200 : 60, r = M.ripening(kind, law); r.build(end); for (const q of r.log) near(q.volume, 1, 0.0125, kind); if (kind !== 'broad') { const p = M.LATE[law].power, a = r.log[45], b = r.log[59]; near((b.mean ** p - a.mean ** p) / (b.t - a.t), M.LATE[law].slope, 0.07, `${kind} ${law}`); } }
  const a = M.ripening('broad', 'diffusion'), b = M.ripening('broad', 'diffusion', 12000, 0.005), c = M.ripening('broad', 'diffusion', 30000, 0.01); for (const r of [a, b, c]) r.build(200);
  near(a.at(200).mean, b.at(200).mean, 0.02); near(a.at(200).mean, c.at(200).mean, 0.03); assert.ok(b.at(200).volume - 1 < 0.004); const l = a.log; assert.ok(l[59].N < 120 && (l[59].mean ** 3 - l[55].mean ** 3) / (l[59].t - l[55].t) > 0.5);
  const s = a.at(20), i = s.radii.findIndex((x) => x > s.critical); assert.ok(i > 0); near(s.critical, s.mean, 1e-9);
});
test('7.10: the fits quoted', () => { const f = (k, m) => M.bestCoarse(D.RADII[k], m); near(f('zr', 3).miss, 0.7, 0.05); near(f('zr', 4).miss, 1.1, 0.05); near(f('zr', 2).miss, 2.3, 0.05); near(f('zr', 3).K, 49, 0.5); assert.ok(f('none', 4).miss < f('none', 3).miss); for (const k of ['zr', 'none']) for (const h of [10, 100, 1000]) assert.equal(Buffer.from(D.PICTURES[k][h], 'base64').subarray(0, 2).toString('hex'), 'ffd8'); });

/** Independent check: the linearised melt solved step by step in space and time, without the formula. */
function measured(a, s, lam) { const { D: d, k, m, gamma } = a, q = (2 * Math.PI) / lam, CL = s.C / k, Gc = (-s.V * (1 - k) * CL) / d, S = (1 - k) * CL, n = 240, h = 0.05 / q, dt = (0.2 * h * h) / d, c = new Float64Array(n + 1), w = new Float64Array(n + 1), b = (s.G + gamma * q * q) / m - Gc; let e = 1, last = 0, rate = 0; for (let i = 0; i <= n; i++) c[i] = b * Math.exp(-q * i * h);
  for (let j = 0; j < 9000; j++) { const cz = (-3 * c[0] + 4 * c[1] - c[2]) / (2 * h), v = (s.V * Gc * e - s.V * (1 - k) * (Gc * e + c[0]) - d * cz) / S; for (let i = 1; i < n; i++) w[i] = c[i] + dt * (d * ((c[i + 1] - 2 * c[i] + c[i - 1]) / (h * h) - q * q * c[i]) + (s.V * (c[i + 1] - c[i - 1])) / (2 * h)); e += dt * v; w[0] = b * e; rate = v / e; last = e; c.set(w); if (e > 1e6) { for (let i = 0; i <= n; i++) c[i] /= e; e = 1; } } return rate; }
test('7.11: limits and ripples', () => {
  const a = M.ALLOY.scn, s = { G: 1e-3, C: 0.5 }, v = M.pileUp(a, { ...s, V: 1 }).vCrit; near(v, 0.119, 0.0005); near(M.firstSpeed(a, s), 0.1195, 0.0002); near(M.pileUp({ ...a, m: -2.16 }, { ...s, V: 1 }).vCrit / v, 1.134, 0.002);
  const r = M.ripples(a, { ...s, V: 50 * v }); near(r.short, 7.25, 0.02); near(r.best, r.short * Math.sqrt(3), 0.1);
  for (const lam of [r.best, 30, 5]) { const f = M.growthRate(a, { ...s, V: 50 * v }, (2 * Math.PI) / lam); near(measured(a, { ...s, V: 50 * v }, lam) / f, 1, 0.02, `${lam}`); }
  const al = M.ALLOY.alcu, p = M.pileUp(al, { V: 1, G: 0.01, C: 2 }); near(p.dT, 31.94, 0.01); near(p.vCrit, 0.94, 0.005); assert.ok(M.firstSpeed(al, { G: 0.01, C: 2 }) / p.vCrit < 1.01);
  const q = M.pileUp(a, { ...s, V: 1 }); near(q.at(q.end).under, 0, 1e-6); assert.ok(q.at(q.where).under >= q.at(q.where * 1.01).under); near(M.pileUp(a, { ...s, V: v }).r, 1, 1e-12);
  const t = M.tip(1); near(t.V, 187, 1); near(t.R, 13.1, 0.05); near(M.tip(0.1).V, 0.653, 0.002);
});
test('7.11: the crystal keeps its heat and needs a preference for arms', () => {
  const run = (o) => { const c = M.crystal(o); c.build(); return c.frames; }, a = run({ heat: 1.6, aniso: 0.04, arms: 4 }), b = run({ heat: 1.6, aniso: 0, arms: 4 }), c = run({ heat: 0.8, aniso: 0.04, arms: 4 });
  for (const f of a) near(f.warm - 1.6 * (f.solid - a[0].solid), 0, 1e-9); const at = (z, t) => z.find((f) => Math.abs(f.t - t) < 1e-9); assert.ok(at(a, 0.18).along > 2 * at(a, 0.18).between); near(at(b, 0.18).along / at(b, 0.18).between, 1, 0.1); assert.ok(c.at(-1).solid > 0.5);
});

/** Runs a view without a browser and gives its readout for a list of settings. */
function stand(make) {
  const ctl = {}, el = () => ({ hidden: false, style: {} }); let draw, read, legend = [];
  const stage = () => { const s = { el: el(), ctx: { drawImage() {} } }; return new Proxy(s, { get: (o, k) => (k in o ? o[k] : k === 'X' || k === 'Y' ? (x) => x : k === 'clip' ? (f) => { f(); return s; } : (...args) => { for (const x of args) if (typeof x === 'number') assert.ok(Number.isFinite(x), `${String(k)} got ${x}`); else if (Array.isArray(x)) for (const p of x) if (Array.isArray(p)) for (const z of p) if (typeof z === 'number') assert.ok(Number.isFinite(z), `${String(k)} path got ${z}`); return s; }) }); };
  const add = (label, o) => (ctl[label] = { el: el(), set(x) { this.value = x; }, ...o }), v = { M: MATH, stage, select: (l, options, value) => add(l, { value, options: options.map((o) => o.value ?? o) }), slider: (l, min, max, value, o = {}) => add(l, { value, min, max, o }), toggle: (l, value) => add(l, { value, options: [false, true] }), button: (l, press) => add(l, { press }), legend: (r) => { legend = r; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, shareState() {}, onCleanup() {}, invalidate() {}, rgb: () => [0, 0, 0, 1], rng: MATH.rng };
  make(v); return { ctl, get(set = {}) { for (const [k, x] of Object.entries(set)) ctl[k].value = x; draw(); const s = read(); assert.ok(s && !/NaN|undefined|Infinity|null/.test(s), s); assert.ok(s.replace(/[$*\\]/g, '').length < 260, `long: ${s}`); assert.ok(legend.length > 0); return s; } };
}
const sweep = (make) => { const s = stand(make); let n = 0; for (const m of s.ctl.show.options) { s.get({ show: m }); const live = Object.entries(s.ctl).filter(([k, c]) => k !== 'show' && !c.el.hidden && !c.press); for (const [k, c] of live) { const was = c.value; for (const x of c.options ?? [c.min, c.max]) { s.get({ [k]: x }); n++; if (m !== 'crystal') for (const [j, d] of live) if (j !== k && !d.el.hidden) { const w = d.value; for (const y of d.options ?? [d.min, d.max]) { s.get({ [j]: y }); n++; } d.value = w; } } c.value = was; } } return n; };
test('every pair of settings gives finite drawings and a short readout', () => { assert.ok(sweep(V.memoryViz) > 40); assert.ok(sweep(V.dendriteViz) > 200); assert.ok(sweep(V.ripeningViz) > 60); });
test('what the captions promise', () => {
  let s = stand(V.memoryViz); assert.match(s.get({ step: 'hot' }), /set shape is back/); assert.match(s.get({ 'heat to (°C)': 45 }), /Not hot enough/); assert.match(s.get({ 'heat to (°C)': 80, 'bend: strain at the surface (%)': 12 }), /what is left is slip/);
  assert.match(s.get({ show: 'pull', 'temperature of the wire (°C)': -14 }), /shape memory/); assert.match(s.get({ 'temperature of the wire (°C)': -13 }), /superelastic/);
  s = stand(V.dendriteViz); s.get({ show: 'ripple', 'speed of the front $V$ (µm/s)': 6, 'start with': 'one' }); const l = 'its wavelength (µm)'; assert.match(s.get({ [l]: 5 }), /dies out/); assert.match(s.get({ [l]: 13 }), /grows/); assert.match(s.get({ [l]: 1000 }), /grows/); assert.match(s.get({ 'start with': 'rough', 'surface tension': false }), /finest ripple/); assert.match(s.get({ 'surface tension': true, 'speed of the front $V$ (µm/s)': 0.1 }), /stays flat/);
  s = stand(V.ripeningViz); s.get({ show: 'alloy' }); s.ctl['best line for this rule'].press(); assert.match(s.get(), /by \*\*0\.7 nm/); assert.match(text('7.10'), /49 nm³\/h/);
});

const LAMBDAS = [1, 10, 100, 1000, 3000, 10000], SETTINGS = { scn: [0.01, 0.5, 2], alcu: [0.05, 2, 4] };
test('7.11: every ripple has a finite rate, also where two rates join into a complex pair', () => {
  let pairs = 0; for (const k of ['scn', 'alcu']) for (const V of [0.01, 1, 30, 100, 1000]) for (const G of [1, 10, 100, 1000]) for (const C of SETTINGS[k]) for (const on of [1, 0]) for (const lam of LAMBDAS) {
    const a = M.ALLOY[k], s = { V, G: G / 1e4, C, gamma: on * a.gamma }, q = (2 * Math.PI) / lam, { rate, swing } = M.rippleMode(a, s, q); assert.ok(Number.isFinite(rate) && Number.isFinite(swing), `${k} ${V} ${G} ${C} ${lam}`); if (!swing) continue; pairs++; assert.ok(rate < 0);
    // Put height exp(wt), solute b exp(wt − pz) into the melt and front equations of measured(); both must close, in complex numbers.
    const CL = C / a.k, Gc = (-V * (1 - a.k) * CL) / a.D, S = (1 - a.k) * CL, b = (s.G + s.gamma * q * q) / a.m - Gc, pr = 0.5 * (V / a.D + b / S), pi = swing / (a.D * (2 * pr - V / a.D)); assert.ok(pr > V / (2 * a.D));
    const size = Math.hypot(rate, swing); near(a.D * (pr * pr - pi * pi - (V / a.D) * pr - q * q), rate, 1e-6 * size + 1e-9); near((V * Gc - V * (1 - a.k) * (Gc + b) + a.D * b * pr) / S, rate, 1e-6 * size + 1e-9); near((a.D * b * pi) / S, swing, 1e-6 * size + 1e-9);
  } assert.ok(pairs > 30, `${pairs}`);
  const a = M.ALLOY.scn, s = { V: 30, G: 0.1, C: 0.5 }, w = M.ripples(a, s), f = (l) => M.growthRate(a, s, (2 * Math.PI) / l); near(w.short, 4.12, 0.01); near(w.long, 989, 1); assert.ok(f(1000) < 0 && f(2000) < 0 && f(980) > 0);
  const wide = M.ripples(M.ALLOY.alcu, { V: 0.01, G: 1e-4, C: 4 }); assert.ok(wide.long > 1e6 && wide.long < 1e8, `${wide.long}`);
});
test('7.11: the ripple readout is true for all settings together', () => {
  const s = stand(V.dendriteViz), sV = 'speed of the front $V$ (µm/s)', sG = 'temperature gradient $G$ (K/cm)'; s.get({ show: 'ripple' });
  for (const k of ['scn', 'alcu']) for (const v of [0.01, 6, 230, 1000]) for (const g of [1, 10, 320, 1000]) for (const C of SETTINGS[k]) for (const on of [true, false]) {
    const a = M.ALLOY[k], set = { V: v, G: g / 1e4, C, gamma: on ? a.gamma : 0 }, all = { alloy: k, [sV]: v, [sG]: g, [k === 'scn' ? 'acetone $C_0$ (mol%)' : 'copper $C_0$ (% by weight)']: C, 'surface tension': on }, why = JSON.stringify(all), r = s.get({ ...all, 'start with': 'rough' });
    if (!on) { const [, x, u] = r.match(/finest one drawn here is ([\d.,]+) (nm|µm|mm|cm)/), l = Number(x.replace(',', '')) * { nm: 1e-3, 'µm': 1, mm: 1e3, cm: 1e4 }[u], up = M.growthRate(a, set, (2 * Math.PI) / l) > 0; assert.equal(/finest ripple always wins/.test(r), up, why + r); if (!up) assert.equal(/even without/.test(r), M.pileUp(a, set).r <= 1, why); }
    else if (/grows fastest/.test(r)) assert.match(r, /between .* and .* grow;/);
    for (const lam of LAMBDAS) { const q = s.get({ 'start with': 'one', 'its wavelength (µm)': lam }), up = M.growthRate(a, set, (2 * Math.PI) / lam) > 0; assert.equal(/\*\*grows\*\*/.test(q), up, why + q); }
  }
  assert.match(s.get({ alloy: 'scn', [sV]: 230, [sG]: 320, 'acetone $C_0$ (mol%)': 0.01, 'start with': 'rough', 'surface tension': false }), /finest ripple always wins/);
  assert.match(s.get({ show: 'front', [sV]: 0.12, [sG]: 10, 'acetone $C_0$ (mol%)': 0.5 }), /by less than 0.001 K everywhere/);
  for (const h of [0.8, 1.6, 2]) assert.doesNotMatch(s.get({ show: 'crystal', 'latent heat ÷ heat the cold melt can take': h, 'preferred directions (%)': 0, 'time (scaled)': 0.18 }), /\*\*arms/); assert.equal(s.ctl['latent heat ÷ heat the cold melt can take'].max, 2);
});
test('7.9: heated and cooled again, at every bend and temperature', () => {
  const s = stand(V.memoryViz), e = 'bend: strain at the surface (%)', h = 'heat to (°C)';
  for (let b = 0.5; b <= 12; b += 0.5) for (const t of [30, 45, 52, 53, 57, 58, 80]) { const back = D.RETURNED[t - 25], slip = M.letGo(D.PULL, b) > M.WIRE.limit, hot = s.get({ step: 'hot', [e]: b, [h]: t }), cold = s.get({ step: 'cold' }), why = `${b} ${t} `; assert.equal(/set shape is back/.test(hot), back === 1 && !slip, why + hot); assert.equal(/what is left is slip/.test(hot), back === 1 && slip, why + hot); if (back < 1) assert.doesNotMatch(hot, /100%/); assert.equal(/lean both ways again/.test(cold), back >= 0.985, why + cold); assert.equal(/slip stays/.test(cold), back >= 0.985 && slip, why + cold); }
  assert.match(s.get({ show: 'cycle', 'constant stress (MPa)': '500' }), /22 K below/); assert.match(s.get({ 'constant stress (MPa)': '400' }), /37 K below/); assert.match(text('7.9'), /by 22 and 37 K/);
});
test('7.11: on a grid twice as fine the tips run about 12% faster, as the scope says', () => {
  const v = (n, dx, dt, every) => { const c = M.crystal({ heat: 1.6, aniso: 0.04, arms: 4, n, dx, dt, steps: Math.round(0.12 / dt), every }); c.build(); const at = (t) => c.frames.find((f) => Math.abs(f.t - t) < 1e-9).along; return (at(0.12) - at(0.06)) / 0.06; };
  near(v(130, 0.015, 5e-5, 400) / v(100, 0.03, 2e-4, 100), 1.12, 0.02); assert.match(text('7.11'), /about 12% faster/);
});
