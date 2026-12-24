import test from 'node:test'; import assert from 'node:assert/strict';
import * as H from '../content/arch/ch07c.model.shared.js'; import * as V from '../content/arch/ch07c.viz.js'; import * as D from '../content/arch/ch07c.data.shared.js'; import chapter from '../content/arch/ch07-c.js'; import syllabus from '../content/arch/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), rel = (a, b, e, m) => near(a / b, 1, e, m), TAU = 2 * Math.PI;
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...p) => p.forEach((q) => assert.ok(text[n].includes(q), `${n}: ${q}`));

test('plan is kept; curly quotes only', () => { const plan = syllabus.chapters.find((c) => c.n === 7).items; for (const i of chapter.items) { const p = plan.find((q) => q.num === i.num); for (const k of ['kind', 'name']) assert.equal(i[k], p[k]); for (const d of p.deps) assert.ok(i.deps.includes(d)); assert.ok(!/["']/.test(text[i.num]), i.num); } });

test('7.8 readings, formulas and wind speeds', () => {
  assert.equal(D.NORBERG.length, 44); assert.ok(D.NORBERG.every(([R, S], i) => S > 0.11 && S < 0.215 && (!i || R > D.NORBERG[i - 1][0])));
  near(H.roshko(100), 0.167, 5e-4); near(H.roshko(1000), 0.209, 5e-4); for (const [R, S] of D.NORBERG) if (H.roshko(R)) rel(H.roshko(R), S, 0.035, `Roshko ${R}`);
  for (const [R, S] of D.NORBERG) if (R >= 300 && R <= 210349) assert.ok(S >= 0.186 && S <= 0.2141); near(H.strouhal(150, D.NORBERG).S, 0.179, 0.003);
  assert.equal(H.strouhal(30, D.NORBERG).why, 'steady'); assert.equal(H.strouhal(45, D.NORBERG).why, 'onset'); assert.equal(H.strouhal(1e6, D.NORBERG).S, null); assert.equal(H.strouhal(4e6, D.NORBERG).S, 0.27);
  const best = Math.max(...Array.from({ length: 41 }, (_, i) => H.hits(D.NORBERG, 0.1 + 0.005 * i))); assert.equal(best, 22); assert.equal(H.hits(D.NORBERG, 0.205), 22);
  const a = H.criticalWind(8, 0.3, D.NORBERG); near(a.high, 8.89, 0.01); rel(a.R2, 4.74e6, 0.01); const b = H.criticalWind(5, 0.4, D.NORBERG); assert.ok(b.low === null && b.high === null); near(b.U20, 10, 1e-9); near(b.U2, 7.41, 0.01); const c = H.criticalWind(1, 0.8, D.NORBERG); rel((H.strouhal(c.low / H.NU.air, D.NORBERG).S * c.low) / 1, 0.8, 1e-6); assert.equal(c.high, null);
});
test('7.8 the model of the moving body: integration against harmonic balance, step size, hysteresis', () => {
  for (const [w, mu, z] of [[0.8, 100, 0.002], [0.998, 100, 0.002], [1.2, 100, 0.002], [0.97, 5, 0.005], [1.3, 5, 0.005], [0.9995, 100, 0.01]]) { const h = H.harmonic(w, mu, z), r = H.wakeRun(h.U, mu, z, w > 0.99 && w < 1); near(r.w, w, 0.03, `w ${w}`); near(r.Y, h.Y, 0.02, `Y ${w}`); }
  for (const U of [4.5, 5.3, 5.8]) { const a = H.wakeRun(U, 100, 0.002, true), b = H.wakeRun(U, 100, 0.002, true, { dt: 0.025 }), c = H.wakeRun(U, 100, 0.002, true, { T: 9600 }); near(a.w, b.w, 1e-3); near(a.Y, b.Y, 2e-3); near(a.w, c.w, 2e-3); near(a.Y, c.Y, 3e-3, `long ${U}`); }
  const rest = H.wakeRun(5.5, 100, 0.002, false), moving = H.wakeRun(5.5, 100, 0.002, true); near(rest.w, 1.068, 0.002); near(moving.w, 1.002, 0.002); assert.ok(moving.Y > 0.13 && rest.Y < 0.01); assert.ok(H.wakeRun(5.5, 100, 0.01, true).Y < 0.01); near(H.wakeRun(5, 100, 0.01, false).Y, 0.044, 0.002);
});
test('7.8 the computed wake: mirror symmetry of the joined halves, both signs, no broken letters', () => { const W = D.WAKE150, f = H.wakeField(W); assert.equal(W.text.length, 8 * W.nx * W.ny); assert.ok(/^[0-n~]*$/.test(W.text)); let e = 0, m = 0; for (let x = 1; x < 12; x += 0.3) for (let y = -2; y <= 2; y += 0.2) { e += (f(0.499999, x, y) - f(0.4375, x, y)) ** 2; m += (f(0.4375, x, y) - f(0.375, x, y)) ** 2; near(f(0.2, x, y), -f(0.7, x, -y), 1e-4); } rel(e, m, 0.4, 'no jump where the mirrored half begins'); });

test('7.8 the spacing of the vortices that the text names, measured in the shipped wake', () => {
  const f = H.wakeField(D.WAKE150), top = (x) => { let m = -9; for (let y = -2.5; y <= 2.5; y += 0.1) m = Math.max(m, f(0, x, y)); return m; }, peak = (a, b) => { let p = a; for (let x = a; x <= b; x += 0.05) if (top(x) > top(p)) p = x; return p; }, gap = peak(9, 11) - peak(4.5, 6.5);
  near(gap, 4.7, 0.15); const speed = 0.186 * gap; assert.ok(speed > 0.8 && speed < 0.95, `speed ${speed}`); says('7.8', '4.7 in our picture', 'a little less than the speed');
});
test('7.9 the readings of 1941 and the curve through them', () => {
  assert.equal(D.TWIST_TESTS.length, 25); const all = D.TWIST_TESTS.map(([x, y]) => y - H.airDecrement(x)); assert.ok(Math.sqrt(all.reduce((s, e) => s + e * e, 0) / 25) < 1.75); assert.ok(Math.abs(all.reduce((s, e) => s + e, 0) / 25) < 0.4);
  const X = D.TWIST_TESTS.filter(([x]) => x > 4), mx = X.reduce((s, p) => s + p[0], 0) / X.length, my = X.reduce((s, p) => s + p[1], 0) / X.length, k = X.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / X.reduce((s, p) => s + (p[0] - mx) ** 2, 0); near(k, -4, 0.1); near(mx - my / k, 4.18, 0.03);
  for (let x = 0.01; x < 11; x += 0.01) assert.ok(Math.abs(H.airDecrement(x + 0.01) - H.airDecrement(x)) < 0.06, `smooth at ${x}`);
});
test('7.9 numbers of the page', () => {
  const b = H.DECK.b, n = 14 / 60, V = H.DECK.wind; near(H.reduced(V, b, n), 6.8, 0.05); near(H.reduced(V, b, 0.2), 7.9, 0.05); const d = H.twistDecrement(V, b, n, 0.1); near(Math.LN2 / (-d * n), 26, 0.5); assert.ok(H.twistDecrement(11, 11.9, n, 0.1) > 0);
  near(H.growthWind(11.9, n, 0.2), 18.3, 0.05); near(H.growthWind(11.9, 28 / 60, 0.1), 29.9, 0.05); near(H.growthWind(24, n, 0.1), 26.8, 0.05); near(H.growthWind(b, n, 0) / H.MPH, 26, 0.2); near(H.streetFrequency(V), 0.85, 0.01); says('7.9', '26 seconds', '18.3 m/s', '29.9 m/s', '26.8 m/s', '0.85 times');
  for (const [w, s] of [[11, 0.1], [15, 0.05], [18, 0], [24, 0.2]]) { const g = H.growthWind(w, 0.2, s); assert.ok(H.twistDecrement(g * 0.99, w, 0.2, s) > 0 && H.twistDecrement(g * 1.01, w, 0.2, s) < 0); }
  // the driven twist against a direct integration
  for (const U of [4, 5.17, 9]) { const f = H.streetFrequency(U), W = TAU * n, z = 0.1 / TAU, k = 0.05 * (U / V) ** 2 * W * W; let x = 0, v = 0, top = 0; const dt = 0.002; for (let i = 0; i < 400 / dt; i++) { const t = i * dt; v += dt * (k * Math.sin(TAU * f * t) - 2 * z * W * v - W * W * x); x += dt * v; if (t > 370) top = Math.max(top, Math.abs(x)); } rel(top, H.drivenTwist(U, n, 0.1), 0.02, `driven ${U}`); }
  const peak = Array.from({ length: 251 }, (_, i) => i / 10).slice(10).reduce((a, u) => (H.drivenTwist(u, n, 0.1) > H.drivenTwist(a, n, 0.1) ? u : a), 1); near(peak, 5.2, 0.051); near(2 * H.edge(45, n, 60 / 14 / 4).z, 8.4, 0.05); near(H.edgePeak(45, n), 0.83, 0.01);
  const h = 1e-3, z = (t) => H.edge(45, n, t).z; for (const t of [0.4, 1, 2.2]) near((z(t + h) - 2 * z(t) + z(t - h)) / h / h / 9.81, H.edge(45, n, t).g, 1e-4);
});

test('7.10 law, critical crowds and the two estimates of the push', () => {
  const C = H.SPANS.centre; near(H.S05.B / 80, 138, 0.6); near((0.4 * H.modalMass(144) * TAU * 0.49) / 576, 308, 0.5); near(H.counted(1152, 'even'), 576, 1e-6); assert.equal(H.criticalOnSpan(C, 0.2, 308, 'even'), 1152); assert.equal(H.criticalOnSpan(C, 0.007, 138, 'even'), 90); assert.equal(H.criticalOnSpan(C, 0.007, 138, 'mid'), 47); assert.equal(H.criticalOnSpan(C, 0.007, 138, 'ends'), 636);
  for (const s of Object.values(H.SPANS)) for (const z of [0.003, 0.01, 0.25]) for (const k of [50, 200, 350]) for (const w of ['even', 'mid', 'ends']) { const n = H.criticalOnSpan(s, z, k, w), c = H.bridgeDamping(s, z); assert.ok(k * H.counted(n, w) > c && k * H.counted(n - 1, w) <= c * (1 + 1e-9), `${s.name} ${z} ${k} ${w} ${n}`); }
  const top = (r) => 1000 * Math.max(...r.rows.map((p) => p[1])), run = (z, k, w, n, seed) => H.fill(C, z, k, w, n, seed); near(run(0.007, 138, 'even', 173).end, 13.3, 0.05); assert.ok(top(run(0.007, 138, 'even', 81)) < 6.5); near(1000 * run(0.25, 308, 'even', 1152).rows.at(-1)[1], 1, 0.3);
  for (let seed = 1; seed <= 12; seed++) { assert.equal(run(0.007, 138, 'even', 60, seed).end, null); assert.ok(run(0.007, 138, 'even', 173, seed).end > 9); }
  let s = 0; for (let seed = 1; seed <= 40; seed++) s += run(0.007, 138, 'even', 60, seed).rows.slice(1200).reduce((a, p) => a + p[1] ** 2, 0) / 601 / 40; const c = H.bridgeDamping(C, 0.007) - 138 * 30, M = H.modalMass(144); rel(s, (900 * 0.1 * TAU * 30) / (4 * M * M * (TAU * 0.49) ** 2 * (c / M)), 0.15, 'steady size of the random sway');
});
test('7.10 one walker: the work of the simulated steps gives the law', () => {
  for (const k of ['abs', 'rel']) for (const f of [0.33, 0.49, 0.77, 1.03, 1.4]) near(H.longFeed(k, f, 0.02), H.feeds[k](f), 2, `${k} ${f}`);
  // a crowd that shifts its beat: many walkers with the printed spread of beats, small sway
  for (const f of [0.95, 1.03, 1.12]) { let s = 0, n = 0; for (let i = 0; i < 240; i++) { const own = H.S05.mean + H.S05.sd * 3 * ((i + 0.5) / 120 - 1), w = Math.exp(-0.5 * ((own - H.S05.mean) / H.S05.sd) ** 2), { rows } = H.oneWalker('sync', f, 0.004, 1500, 16, own, 0.3), J = rows.reduce((a, r) => a + r.J, 0); s += (w * J) / (rows.at(-1).t1 * 0.5 * (0.004 * TAU * f) ** 2); n += w; } rel(s / n, H.feeds.sync(f), 0.15, `sync ${f}`); }
  near(H.criticalAt('sync', 1.0297, 0.0075), 149, 1); assert.equal(H.criticalAt('rel', 0.49, 0.0075), Infinity); assert.ok(H.feeds.abs(0.49) > 200);
  { let s = 0; for (let i = 0; i < 40; i++) { const f = 0.88 + i * 0.001; s += H.longFeed('abs', f, 0.01, 600) / 40; } near(s, H.feeds.abs(0.9), 12, 'mean near the shared rhythm'); }
  assert.equal(D.SWAYED.length, 15); assert.equal(D.SWAYED.filter((b) => b[3] === 'no').length, 8); says('7.10', 'For 8 of them');
  const [n, c] = H.LONDON; for (const [f, lo, hi] of H.LONDON) assert.ok(H.feeds.abs(f) > lo && H.feeds.abs(f) < hi, `own balance crosses the bar at ${f}`); near(n[1], 69, 0.5); near(n[2], 138, 0.6); near(c[1], 154, 0.5); near(c[2], 308, 0.5); rel(n[1], H.feeds.sync(1.03), 0.08, 'the fitted model and the full count'); says('7.10', '\\approx69', 'counted fully, 154', '*fitted*');
});

/* The views without a browser: every readout at the ends and at awkward combinations. */
function mount(fn) {
  const controls = [], buttons = {}, stages = []; let draw, read, legend, T = 0; const add = (label, value, o = {}) => { const c = { label, value, el: { hidden: false }, ...o, set: (x) => { c.value = o.int ? Math.round(x) : x; } }; controls.push(c); return c; };
  const stage = (o) => { const s = { o, el: { style: {} }, canvas: { style: {} }, xr: o.x ?? [-9, 9], yr: o.y ?? [-9, 9], width: 300, height: 300, get bounds() { return { x: s.xr, y: s.yr }; }, calls: [], setView: (x, y) => { assert.ok([...x, ...y].every(Number.isFinite) && x[1] > x[0] && y[1] > y[0], `${o.title} ${x} ${y}`); s.xr = x; s.yr = y; }, clip: (f) => f(), setLabels: () => {}, heat: (f, q) => { assert.ok(Number.isFinite(f(1, 0.3))); s.calls.push(['heat', [q.neg, q.pos]]); } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (['dot', 'line', 'arrow', 'rect'].includes(k)) assert.ok(a.filter((x) => typeof x === 'number').every(Number.isFinite), `${o.title} ${k} ${a}`); t.calls.push([k, a]); }), set: (t, k, x) => { t[k] = x; return true; } }); };
  fn({ stage, stage3d: stage, color: (c) => c, play() {}, pause() {}, invalidate() {}, onCleanup() {}, shareState() {}, select: (l, o, d) => add(l, d, { options: o.map((q) => q.value) }), slider: (l, a, b, d, o = {}) => add(l, d, { min: a, max: b, fmt: o.fmt, int: o.int, step: o.step }), button: (l, f) => { buttons[l] = f; return { hidden: false }; }, legend: (r) => { legend = r; }, render: (f) => { draw = f; }, animate: (f, o) => { draw = f; T = o.still; }, readout: (f) => { read = f; } });
  const first = controls.map((c) => c.value);
  const go = (set = {}, t = T) => {
    controls.forEach((c, i) => { c.value = first[i]; }); for (const [l, x] of Object.entries(set)) { const c = controls.find((q) => q.label.startsWith(l)); assert.ok(c, l); c.value = x; } stages.forEach((s) => { s.calls = []; }); draw(t); const out = read(), at = JSON.stringify(set) + out, plain = out.replace(/\*\*|\$|\\[a-z]+|\\/g, '');
    assert.ok(!/NaN|undefined|Infinity|null/.test(out), at); assert.ok(plain.length <= 265, `${plain.length} ${at}`); assert.ok(out.split('\n').length <= 3); assert.ok(!/-\d/.test(plain), at);
    const used = JSON.stringify(stages.filter((s) => s.el.style.display !== 'none').flatMap((s) => s.calls)); for (const r of legend) assert.ok(used.includes(`"${r[0]}"`), `legend ${r[1]} ${at}`); return out;
  };
  return Object.assign(go, { controls, stages, legend: () => legend });
}
const cross = (o) => Object.entries(o).reduce((all, [k, xs]) => all.flatMap((s) => xs.map((x) => ({ ...s, [k]: x }))), [{}]);
test('views: 7.8', () => {
  const r = mount(V.streetViz); for (const s of cross({ 'it stands': ['air', 'water'], speed: [0.05, 0.13, 8, 40], 'diameter (mm)': [0.2, 5, 1000], 'your one': [0.1, 0.205, 0.3] })) r(s); for (const s of cross({ show: ['tower'], 'diameter of': [0.5, 1, 5, 8, 12], 'its own': [0.1, 0.3, 0.8, 1.5], 'wind (m/s)': [1, 8.9, 40] })) r(s); for (const s of cross({ show: ['free'], 'wind, as': [3.5, 5, 5.5, 8], mass: [5, 40, 100], damping: [0.2, 3], 'at the': ['0', '1'] })) r(s);
  assert.match(r(), /341 beats.*gives 320/s); assert.match(r({ speed: 40, 'diameter (mm)': 1000 }), /no safe prediction/); { const g = r.controls.find((c) => c.label === 'wind (m/s)'); near((8.9 - g.min) / g.step, Math.round((8.9 - g.min) / g.step), 1e-6, 'the slider reaches the ring'); } assert.match(r({ show: 'tower' }), /\*\*8\.9 m/); assert.match(r({ show: 'tower', 'diameter of': 5, 'its own': 0.4 }), /10\.0 m\/s, S = 0\.27 says 7\.4/); assert.match(r({ show: 'free' }), /Lock-in/); assert.match(r({ show: 'free', 'wind, as': 5.5, 'at the': '1' }), /Lock-in/); assert.doesNotMatch(r({ show: 'free', 'wind, as': 5.5 }), /Lock-in/);
});
test('views: 7.9', () => {
  const r = mount(V.tacomaViz); for (const s of cross({ steady: [1, 11, 15, 18.8, 25], 'own tw': [10, 14, 28, 40], width: [10, 11.9, 30], damping: [0, 0.1, 0.2] })) { const o = r(s), m = /Air (−?)([\d.]+) \+ structure ([\d.]+) ≈ \*\*(−?)([\d.]+)/.exec(o); if (m) { near((m[1] ? -1 : 1) * m[2] + +m[3], (m[4] ? -1 : 1) * m[5], 0.0011, o); if (m[4]) assert.match(o, /doubles|neither/); else assert.match(o, /halves|neither/); } }
  for (const t of [0, 7, 59.9]) { r({}, t); for (let x = 1; x <= 25; x += 0.5) r({ show: 'test', steady: x }, t); for (const s of cross({ show: ['hour'], 'the span': ['up', 'first', 'later'], speed: ['1', '1.5'] })) r(s, t); }
  assert.match(r({ show: 'test', steady: 5.2 }), /Here the rhythms meet/); assert.match(r({ show: 'test' }), /3\.6 times as fast/); assert.match(r(), /doubles every 26 s/); assert.match(r({ damping: 0.2 }), /doubles every 200 s[^]*above 18\.3/);
  const shown = (s) => { r(s); const P = r.stages.find((q) => q.o.title.startsWith('Damping of the twist')), pts = P.calls.find((c) => c[0] === 'dots')[1][0]; assert.ok(pts.every(([x, y]) => x <= P.xr[1] && y >= P.yr[0] && y <= P.yr[1])); const t = r.legend().find((q) => q[0] === 'orange')?.[1] ?? ''; assert.ok(t.includes(pts.length === 25 ? 'the 25 model tests' : pts.length ? `${pts.length} of 25` : ''), t); return pts.length; };
  assert.equal(shown({}), 25); for (const s of cross({ 'own tw': [10, 14, 28, 40], width: [10, 24, 30] })) shown(s);
  const film = r.controls.find((c) => c.label === 'speed'); assert.equal(r({ show: 'hour', 'the span': 'up', speed: '1.5' }), r({ show: 'hour', 'the span': 'up', speed: '1' })); assert.equal(film.el.hidden, true); assert.match(r({ show: 'hour', 'the span': 'later', speed: '1.5' }), /3\.3 s\*\*; in truth it took 5\.0/); assert.equal(film.el.hidden, false);
});
test('views: 7.10', () => {
  const r = mount(V.wobbleViz); for (const s of cross({ span: ['south', 'centre', 'north'], people: [0.04, 0.3, 2], they: ['even', 'mid', 'ends'], push: [50, 350], 'damping of': [0.3, 25], minutes: [0, 7.3, 30] })) r(s); for (const s of cross({ show: ['one'], 'the walker': ['abs', 'rel', 'sync'], sideways: [0.3, 0.49, 0.9, 1.03, 1.5], sway: [1, 20, 50], steps: [1, 24.5, 60] })) r(s); for (const s of cross({ show: ['rival'], sideways: [0.3, 0.49, 0.77, 1.03, 1.3, 1.5], 'damping of the deck': [0.3, 0.7, 25] })) r(s);
  assert.equal(r({ show: 'rival', 'damping of the bridge': 25 }), r({ show: 'rival' }), 'the repair of the first view stays there'); assert.equal(r.controls.find((c) => c.label === 'steps walked').fmt(32.7), '32');
  assert.match(r({ show: 'one', 'the walker': 'sync', sideways: 1.03, steps: 60 }), /60 fed the sway, 0 calmed/); assert.match(r({ minutes: 13.4 }), /Critical crowd: 90.*13\.3 min/s); assert.match(r({ people: 2, push: 308, 'damping of': 20 }), /Critical crowd: 1,152/); assert.match(r({ show: 'one', 'the walker': 'abs', sideways: 0.49 }), /fed/); assert.match(r({ show: 'one', 'the walker': 'rel', sideways: 0.49 }), /calmed\.$/);
});
