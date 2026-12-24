// Visualizations for NLA 7.8, 7.9 and 7.10. Models: ch07c.model.shared.js.
import * as H from './ch07c.model.shared.js';

const { clamp, seq } = H;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 330, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean)); // v.legend itself skips a redraw when the content is the same
const memo = (make, keep = 1) => { const store = new Map(); return (key, ...args) => { if (!store.has(key)) { if (store.size >= keep) store.delete(store.keys().next().value); store.set(key, make(...args)); } return store.get(key); }; };
const fixed = (x, d = 2) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const comma = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ',');
const many = (n, one, more = one + 's') => `${comma(n)} ${n === 1 ? one : more}`;
const sup = (k) => [...String(k)].map((c) => ({ '-': '⁻' })[c] ?? '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
/** Two or three figures; very small and very large numbers with a power of ten. */
const three = (x) => { if (x === 0) return '0'; const a = Math.abs(x); if (a >= 1e6 || a < 0.001) { const [m, e] = a.toExponential(1).split('e'); return `${x < 0 ? '−' : ''}${m}·10${sup(Number(e))}`; } if (a >= 1000) return `${x < 0 ? '−' : ''}${comma(a)}`; return fixed(x, clamp(2 - Math.floor(Math.log10(a)), 0, 5)); };
const FLOOR = 1e-17, onLog = (y) => Math.max(y, FLOOR);
/** A round end for an axis that must hold x. */
const roundUp = (x) => { const p = 10 ** Math.floor(Math.log10(x)); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((q) => q * p).find((q) => q >= x * 1.0001) ?? 10 * p; };
/** Lets a finger scroll the page over a picture; only a touch near a visible handle belongs to the picture. */
function letScroll(s) { if (!s.canvas) return; s.canvas.style.touchAction = 'pan-y'; s.canvas.addEventListener('touchstart', (e) => { const r = s.canvas.getBoundingClientRect(), t = e.touches[0], X = t.clientX - r.left, Y = t.clientY - r.top; if (s.handles.some((h) => h.visible !== false && Math.hypot(s.X(h.x) - X, s.Y(h.y) - Y) < 28)) e.preventDefault(); }, { passive: false }); }
/** A whole-number seed with its button; saved in share links. */
function draws(v, label, key) { let seed = 1; const button = v.button(label, () => { seed = (seed % 9999) + 1; v.invalidate(); }); v.shareState(key, { get: () => ({ seed }), validate: (d) => Number.isInteger(d?.seed) && d.seed >= 1 && d.seed <= 9999, set: (d) => { seed = d.seed; } }); return { button, get seed() { return seed; } }; }

/* ── 7.8 ── */
const LENGTHS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 35, 40], ONES = new Float64Array(400).fill(1), STEPS = 60;
export function restartViz(v) {
  const mode = v.select('show', [{ value: 'wind', label: 'a windy plate' }, { value: 'three', label: 'Embree’s 3 × 3 systems' }], 'wind');
  const m = v.slider('restart after m =', 1, 40, 20, { int: true }), wind = v.slider('wind β', 0, 40, 20, { step: 5, int: true }), cost = v.select('count', [{ value: 'products', label: 'products' }, { value: 'work', label: 'all arithmetic' }], 'products'), k = v.slider('moment of the map (% of the run)', 0, 100, 40, { int: true });
  const sys = v.select('system', [{ value: 'one', label: 'first' }, { value: 'two', label: 'second' }], 'one', { onChange: () => { if (mode.value === 'three') { x.set(H.EMBREE[sys.value].b[0]); y.set(H.EMBREE[sys.value].b[1]); } } }), len = v.select('map for', [{ value: '1', label: 'm = 1' }, { value: '2', label: 'm = 2' }], '2'), s = v.slider('add s to the diagonal', 0, 1, 0, { step: 0.05, decimals: 2 }), x = v.slider('b₁', -6, 6, 2, { step: 0.05, decimals: 2 }), y = v.slider('b₂', -6, 6, -4, { step: 0.05, decimals: 2 });
  const M = panel(v, 'What is left of b on the plate', { x: [0, 20], y: [0, 20], equal: true, height: 360, axes: false, gutter: false }), G = panel(v, 'Residual', { x: [0, 100], y: [1e-9, 2], ylog: true, height: 360, xlabel: 'products', ylabel: 'residual / start' }), C = panel(v, 'Cost to reach 10⁻⁸', { x: [0, 41], y: [0, 200], height: 360, xlabel: 'restart length m', ylabel: 'products' });
  const P = panel(v, 'Which starts b = (b₁, b₂, 1) get stuck', { x: [-6, 6], y: [-6, 6], equal: true, height: 420, weight: 1.2, xlabel: 'b₁', ylabel: 'b₂' }), Q = panel(v, 'Residual from the chosen start', { x: [0, 30], y: [1e-9, 2], ylog: true, height: 420, xlabel: 'products', ylabel: 'residual / start' });
  const h = P.handle(2, -4, { color: 'gold', r: 8, constrain: (a, b) => (h?.dragging ? [a, b].map((q) => clamp(Math.round(q * 20) / 20, -6, 6)) : [a, b]) }); h.onDrag = () => { if (h.dragging) { x.set(h.x); y.set(h.y); } }; letScroll(P);
  const legend = legends(v), matrix = memo((w) => H.windMatrix(20, w, w)), run = memo((A, q) => H.gmres(A, ONES, q).hist, 60), rest = memo((A, q, stop) => H.gmres(A, ONES, q, { stop })); let read = '';
  v.render(() => {
    const plate = mode.value === 'wind'; vis([m, wind, cost, k], plate); vis([sys, len, s, x, y], !plate); [M, G, C].forEach((q) => show(q, plate)); [P, Q].forEach((q) => show(q, !plate)); h.visible = !plate; h.set(x.value, y.value);
    if (plate) {
      const w = wind.value, A = matrix(w, w), all = (q) => run(`${w}/${q}`, A, q), work = cost.value === 'work', at = (q, i) => (work ? H.gmresWork(A, q, i) / 1e6 : i), mine = all(m.value), full = all(Infinity), n = mine.length - 1, N = full.length - 1, own = at(m.value, n), best = at(Infinity, N), steps = Math.round((k.value / 100) * n);
      M.setTitle(`What is left of b after ${many(steps, 'product')}`);
      const R = rest(`${w}/${m.value}/${steps}`, A, m.value, steps), top = Math.max(...R.r.map(Math.abs)); M.raster((a, b) => { const i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i > 19 || j > 19) return null; const q = R.r[j * 20 + i] / top; return v.ramp(Math.abs(q) * 0.95, q < 0 ? 'blue' : 'orange'); }, { res: 2, key: `${w}/${m.value}/${steps}`, rect: [0, 0, 20, 20] }); M.rect(0, 0, 20, 20, { color: 'muted', width: 1 });
      if (w) { const q = 1.5 + w / 10; M.arrow(1.5, 1.5, 1.5 + q, 1.5 + q, { color: 'ink', width: 3 }); M.text('wind', 2.2 + q, 1.6 + q * 0.6, { color: 'ink', plate: true, size: 13 }); }
      const curve = (q, hist) => hist.map((z, i) => [at(q, i), z]); G.setView([0, roundUp(Math.max(own, best))], [1e-9, 2]); G.setLabels(work ? 'million additions and multiplications' : 'products'); G.hline(1e-8, { color: 'muted', dash: true, width: 1.2 }); G.path(curve(Infinity, full), { color: 'green', width: 2.5 }); G.path(curve(m.value, mine), { color: 'accent', width: 2.8 }); const ends = seq(1, Math.floor(n / m.value), Math.floor(n / m.value) - 1).filter((q) => q >= 1); if (n / m.value <= 45) G.dots(ends.map((q) => [at(m.value, q * m.value), mine[q * m.value]]), { color: 'accent', r: 3.5 }); G.dot(at(m.value, steps), mine[steps], { color: 'gold', r: 7 });
      const list = [...new Set([...LENGTHS, m.value])].map((q) => [q, at(q, all(q).length - 1)]), high = Math.max(...list.map((q) => q[1]), best); C.setView([0, 41], [0, roundUp(high * 1.03)]); C.setLabels(undefined, work ? 'millions' : 'products'); C.hline(best, { color: 'green', width: 2.5 }); C.dots(list, { color: 'muted', r: 4 }); C.dot(m.value, own, { color: 'accent', r: 7 });
      legend([['accent', `GMRES(${m.value})${n / m.value <= 45 ? '; dots: restarts' : ''}`], ['green', 'no restart'], ['gold', 'moment of the map', { dot: true }], R.r.some((q) => q > 0.02 * top) && ['orange', 'residual above 0 (each map is scaled to its largest value)', { area: true }], R.r.some((q) => q < -0.02 * top) && ['blue', 'residual below 0', { area: true }], ['muted', 'other restart lengths', { dot: true }], ['muted', 'target 10⁻⁸', { dash: true }]]);
      const beat = list.filter((q) => q[0] < m.value && q[1] < own), low = beat.length ? beat.reduce((a, b) => (b[1] < a[1] ? b : a)) : null, unit = (q) => (work ? `${three(q)} million operations` : many(q, 'product'));
      read = `GMRES(${m.value}) needs **${unit(own)}** and keeps ${m.value + 1} basis vectors. Without restart: ${unit(best)}, but ${N + 1} vectors.\n${low ? `Here the **shorter** m = ${low[0]} is cheaper: ${unit(low[1])}.` : m.value === 1 ? 'No shorter restart exists.' : 'Of the lengths shown, no shorter one is cheaper.'}`;
    } else {
      const E = H.EMBREE[sys.value], A = H.shifted(E.A, s.value), q = Number(len.value), g = H.guarantee(A), b = [x.value, y.value, 1], runs = [1, 2, 3].map((z) => H.small(A, b, z, STEPS)), end = runs.map((z) => z[STEPS]);
      P.raster((a, c) => { const t = clamp(1 + H.smallEnd(A, a, c, q, STEPS) / 8, 0, 1); return v.ramp(t * 0.9, 'red'); }, { res: 2, key: `${sys.value}/${s.value}/${q}`, id: 'stuck' });
      if (Math.hypot(x.value - E.b[0], y.value - E.b[1]) > 0.3) P.dot(...E.b, { color: 'ink', r: 5, hollow: true });
      Q.hline(1e-8, { color: 'muted', dash: true, width: 1.2 }); [['green', 2, 5], ['orange', 1, 3], ['accent', 0, 2.5]].forEach(([color, i, width]) => { const pts = runs[i].slice(0, 31).map((z, j) => [j, z]), stop = pts.findIndex((z) => z[1] < 1e-9), seen = stop < 0 ? pts : pts.slice(0, stop); Q.path(stop < 0 ? seen : [...seen, [stop, 1e-9]], { color, width }); Q.dots(seen, { color, r: 3 }); });
      legend([['red', `stronger red: more is left after ${STEPS} products of GMRES(${q})`, { area: true }], ['gold', 'chosen start', { dot: true }], Math.hypot(x.value - E.b[0], y.value - E.b[1]) > 0.3 && ['ink', 'Embree’s start', { dot: true }], ['accent', 'GMRES(1)'], ['orange', 'GMRES(2)'], ['green', 'GMRES(3), no restart needed'], ['muted', 'target 10⁻⁸', { dash: true }]]);
      const word = (z) => (z < 1e-8 ? 'solved' : `**${three(z)}** left`);
      read = `After ${STEPS} products from this start: GMRES(1) ${word(end[0])}, GMRES(2) ${word(end[1])}.\nSmallest eigenvalue of the symmetric part: ${fixed(g.low, 2)}. ${g.factor === null ? 'Not positive, so the theorem promises nothing.' : `Positive, so every start converges for every m: each product multiplies residual² by at most ${fixed(Math.ceil(g.factor * 1e5) / 1e5, 5)}, on average over the run.`}`;
    }
  });
  v.readout(() => read);
}

/* ── 7.9 ── */
const PROBLEMS = { calm: [20, 0, 0], breeze: [20, 20, 20], side: [20, 100, 0], storm: [30, 500, 0] };
const NAMES = [['gmres', 'accent', 'GMRES'], ['bicg', 'orange', 'BiCG'], ['stab', 'purple', 'BiCGSTAB']];
export function bicgViz(v) {
  const mode = v.select('show', [{ value: 'race', label: 'the race' }, { value: 'pairs', label: 'two families' }, { value: 'plane', label: 'near the imaginary axis' }], 'race');
  const prob = v.select('wind', [{ value: 'calm', label: 'none' }, { value: 'breeze', label: '(20, 20)' }, { value: 'side', label: '(100, 0)' }, { value: 'storm', label: '(500, 0)' }], 'breeze'), cost = v.select('count', [{ value: 'products', label: 'products' }, { value: 'steps', label: 'steps' }, { value: 'work', label: 'all arithmetic' }], 'products'), luck = draws(v, 'another right-hand side', 'right-hand side');
  const w = v.slider('wind β', 0, 40, 10, { step: 5, int: true }), n = v.slider('steps', 2, 40, 16, { int: true });
  const d = v.slider('distance d from the axis', 0, 4, 0.05, { step: 0.05, decimals: 2 }), sh = v.select('shadow vector', [{ value: 'same', label: 's₀ = r₀' }, { value: 'other', label: 's₀ random' }], 'same'), step = v.slider('BiCGSTAB step', 1, 45, 1, { int: true });
  const R = panel(v, 'Residual', { x: [0, 130], y: [1e-9, 100], ylog: true, height: 380, weight: 1.3, xlabel: 'products', ylabel: 'residual / start' }), T = panel(v, 'How far from the best in the same space', { x: [0, 60], y: [0.5, 1e6], ylog: true, height: 380, xlabel: 'dimension of the space', ylabel: 'residual / smallest possible' });
  const F = panel(v, 'Shadows r̃ᵢ (rows) with residuals rⱼ (columns)', { x: [0, 16], y: [0, 16], equal: true, height: 360, axes: false, gutter: false }), S = panel(v, 'Residuals rᵢ (rows) with rⱼ (columns)', { x: [0, 16], y: [0, 16], equal: true, height: 360, axes: false, gutter: false });
  const Z = panel(v, 'What one smoothing factor does', { x: [-2, 8], y: [-6, 6], equal: true, height: 400, weight: 1.1, xlabel: 'real part', ylabel: 'imaginary part' }), L = panel(v, 'Residual', { x: [0, 90], y: [1e-9, 100], ylog: true, height: 400, xlabel: 'products', ylabel: 'residual / start' });
  const legend = legends(v); let read = '';
  const race = memo((name, seed) => { const [N, bx, by] = PROBLEMS[name], A = H.windMatrix(N, bx, by), b = H.randomVector(A.n, seed); return { A, gmres: H.gmres(A, b, Infinity).hist, bicg: H.bicg(A, b).hist, stab: H.stab(A, b).hist }; }), fam = memo((q) => { const A = H.windMatrix(10, q, q); return H.bicg(A, H.randomVector(100, 3), { keep: 41, max: 40, tol: 1e-30 }); });
  const near = memo((q, own) => { const A = H.blocks(q, H.TURNS), b = new Float64Array(10).fill(1), shadow = own ? b : H.randomVector(10, 1); return { gmres: H.gmres(A, b, Infinity), bicg: H.bicg(A, b, { shadow }), stab: H.stab(A, b, { shadow }) }; });
  v.render(() => {
    const g = mode.value; vis([prob, cost, luck.button], g === 'race'); vis([w, n], g === 'pairs'); vis([d, sh], g === 'plane'); [[R, 'race'], [T, 'race'], [F, 'pairs'], [S, 'pairs'], [Z, 'plane'], [L, 'plane']].forEach(([q, on]) => show(q, g === on));
    if (g !== 'plane') vis([step], false);
    if (g === 'race') {
      const D = race(`${prob.value}/${luck.seed}`, prob.value, luck.seed), c = cost.value, A = D.A, at = { gmres: (i) => (c === 'work' ? H.gmresWork(A, Infinity, i) / 1e6 : i), bicg: (i) => (c === 'work' ? H.bicgWork(A, i) / 1e6 : c === 'steps' ? i : 2 * i), stab: (i) => (c === 'work' ? H.stabWork(A, i) / 1e6 : c === 'steps' ? i / 2 : i) }, end = Object.fromEntries(NAMES.map(([q]) => [q, at[q](D[q].length - 1)]));
      const tall = Math.max(...D.bicg, ...D.stab), deep = 10 ** Math.floor(Math.log10(Math.min(D.gmres.at(-1), D.bicg.at(-1), D.stab.at(-1)) * 0.7)); R.setView([0, roundUp(Math.max(...Object.values(end)))], [deep, Math.max(10, 10 ** Math.ceil(Math.log10(tall * 1.2)))]); R.setLabels(c === 'work' ? 'million additions and multiplications' : c === 'steps' ? 'steps of the method' : 'products'); R.hline(1, { color: 'muted', width: 1 }); R.hline(1e-8, { color: 'muted', dash: true, width: 1.2 });
      for (const [q, color] of [NAMES[2], NAMES[1], NAMES[0]]) { R.path(D[q].map((z, i) => [at[q](i), z]), { color, width: q === 'gmres' ? 3 : 1.9 }); R.dot(end[q], D[q].at(-1), { color, r: 5 }); }
      const N = D.gmres.length - 1, off = { bicg: D.bicg.slice(1, N + 1).map((z, i) => [i + 1, z / D.gmres[i + 1]]), stab: D.stab.slice(1, N + 1).map((z, i) => [i + 1, z / D.gmres[i + 1]]) }, high = Math.max(10, ...off.bicg.map((z) => z[1]), ...off.stab.map((z) => z[1])); T.setView([0, N + 2], [0.5, 10 ** Math.ceil(Math.log10(high * 1.1))]); T.hline(1, { color: 'accent', width: 3 }); T.path(off.stab, { color: 'purple', width: 2 }); T.path(off.bicg, { color: 'orange', width: 2 });
      legend(NAMES.map(([, color, name]) => [color, name]).concat([['muted', 'target 10⁻⁸', { dash: true }]]));
      const ups = D.bicg.slice(1).filter((z, i) => z > D.bicg[i]).length, unit = c === 'work' ? ' million operations' : ` ${c}`, txt = (q) => (c === 'work' ? three(end[q]) : comma(Math.ceil(end[q])));
      read = `To 10⁻⁸: GMRES ${txt('gmres')}, BiCG ${txt('bicg')}, BiCGSTAB ${txt('stab')}${unit}.\nBiCG went up in ${ups} of ${D.bicg.length - 1} steps. GMRES ended with ${N + 1} stored basis vectors; the other two keep fewer than ten vectors, however long they run.`;
    } else if (g === 'pairs') {
      const D = fam(w.value, w.value), len = Math.min(n.value, D.fam.length), cos = (a, b) => Math.log10(Math.max(1e-17, Math.abs(H.dot(a, b)))), cells = (a) => a.slice(0, len).map((p) => D.fam.slice(0, len).map((q) => cos(p, q))), one = cells(D.sham), two = cells(D.fam), off = (t) => 10 ** Math.max(-17, ...t.flatMap((r, i) => r.filter((_, j) => j !== i)));
      for (const [s, t, id] of [[F, one, 'a'], [S, two, 'b']]) { s.setView([0, len], [0, len]); s.raster((a, b) => { const i = Math.floor(len - b), j = Math.floor(a); if (i < 0 || j < 0 || i >= len || j >= len) return null; return v.ramp(clamp(1 + t[i][j] / 16, 0, 1), 'orange'); }, { res: 2, key: `${w.value}/${len}`, id, rect: [0, 0, len, len] }); s.rect(0, 0, len, len, { color: 'muted', width: 1 }); }
      legend([['orange', 'size of the cosine of the angle between two vectors: strongest 1, no colour 10⁻¹⁶ or less (logarithmic)', { area: true }]]);
      const a = off(one), b = off(two); read = `Largest value off the diagonal, over ${many(len, 'vector')} of each family: **${three(a)}** on the left, **${b > 0.9995 ? 'over 0.999' : three(b)}** on the right.\n${w.value === 0 ? 'No wind: the matrix is symmetric, both families are the same, and BiCG is conjugate gradients.' : b < 1e-3 ? 'So far both tables are almost diagonal.' : a < 1e-6 ? 'The left table is diagonal up to rounding; the residuals themselves are not perpendicular.' : 'Rounding has begun to spoil the left table too.'}`;
    } else {
      const q = d.value, D = near(`${q}/${sh.value}`, q, sh.value === 'same'), om = D.stab.omega, have = om.length > 0; vis([step], have); if (have && step.value > om.length) step.set(om.length); const k = Math.min(step.value, om.length), o = om[k - 1];
      if (have) { Z.raster((a, b) => { const t = Math.log2(Math.hypot(1 - o * a, o * b)) / 0.5; return v.ramp(Math.sqrt(clamp(Math.abs(t), 0, 1)) * 0.8, t < 0 ? 'teal' : 'pink'); }, { res: 3, key: `${q}/${sh.value}/${k}`, id: 'f' }); Z.circle(1 / o, 0, 1 / o, { color: 'ink', width: 1.6 }); } else Z.corner('no factor', 'br', { color: 'red' });
      Z.line(0, -40, 0, 40, { color: 'muted', width: 1.2 }); for (const t of H.TURNS) for (const y of [t, -t]) Z.dot(q, y, { color: 'gold', r: 6 }); if (have && 1 / o < Z.bounds.x[1]) Z.dot(1 / o, 0, { color: 'ink', r: 5, label: '1/ω', labelPos: 'n' });
      const mv = { gmres: 1, bicg: 2, stab: 1 }, tall = Math.max(...D.bicg.hist, ...D.stab.hist), far = Math.max(...NAMES.map(([z]) => mv[z] * (D[z].hist.length - 1))); L.setView([0, roundUp(far)], [3e-18, Math.max(10, 10 ** Math.ceil(Math.log10(tall * 1.2)))]); L.hline(1, { color: 'muted', width: 1 }); L.hline(1e-8, { color: 'muted', dash: true, width: 1.2 });
      for (const [z, color] of [NAMES[2], NAMES[1], NAMES[0]]) { const pts = D[z].hist.map((r, i) => [mv[z] * i, onLog(r)]); L.path(pts, { color, width: z === 'gmres' ? 3 : 2 }); L.dot(...pts.at(-1), { color: D[z].broke ? 'red' : color, r: D[z].broke ? 8 : 5 }); }
      const broken = D.bicg.broke || D.stab.broke; legend([['gold', 'eigenvalues d ± i t, t = 1, …, 5', { dot: true }], have && ['teal', 'this factor shrinks', { area: true }], have && ['pink', 'this factor magnifies', { area: true }], have && ['ink', 'circle where |1 − ωz| = 1'], ...NAMES.filter(([z]) => D[z].hist.length > 1).map(([, color, name]) => [color, name]), ['muted', 'target 10⁻⁸', { dash: true }], broken && ['red', 'division by zero', { dot: true }]]);
      const say = (z, name) => (D[z].broke ? `**${name} divides by zero** in step ${mv[z] === 2 ? D[z].hist.length : Math.ceil(D[z].hist.length / 2)}` : `${name} ${mv[z] * (D[z].hist.length - 1)}`);
      read = `Products to 10⁻⁸: GMRES ${D.gmres.hist.length - 1}. ${say('bicg', 'BiCG')}. ${say('stab', 'BiCGSTAB')}.\n${have ? `Smoothing factor of step ${k}: ω = ${three(o)}. It multiplies the part at d ± 5i by ${fixed(Math.hypot(1 - o * q, 5 * o), 5)} and the part at d ± i by ${fixed(Math.hypot(1 - o * q, o), 5)}.` : D.stab.broke === 'omega' ? 'Here ω = 0: for d = 0 every residual is perpendicular to its image, whatever the shadow vector is.' : 'For d = 0 every vector is perpendicular to its image, so with s₀ = r₀ the first divisor is 0.'}`;
    }
  });
  v.readout(() => read);
}

/* ── 7.10 ── */
const LAST = 60;
export function iramViz(v) {
  const mode = v.select('show', [{ value: 'plate', label: 'a chemical plate' }, { value: 'walk', label: 'a walk on a triangle' }], 'plate');
  const shape = v.select('plate', [{ value: '2', label: 'twice as long as wide' }, { value: '1', label: 'square' }], '2'), mp = v.slider('basis vectors m', 6, 40, 12, { int: true });
  const key = v.select('wanted', [{ value: 'right', label: 'five rightmost' }, { value: 'modulus', label: 'six largest in size' }], 'right'), from = v.select('start', [{ value: 'any', label: 'random' }, { value: 'zero', label: 'total mass 0' }, { value: 'exact', label: 'mass 0, rounding removed' }], 'any'), mw = v.slider('basis vectors m', 8, 40, 12, { int: true });
  const r = v.slider('restarts done', 0, LAST, 3, { int: true }), next = v.button('next restart', () => { r.set(Math.min(LAST, r.value + 1)); }), draw5 = v.slider('draw wanted vector no.', 1, 5, 1, { int: true }), draw6 = v.slider('draw wanted vector no.', 1, 6, 1, { int: true }), luck = draws(v, 'another start', 'start vector');
  const A = panel(v, 'The whole spectrum and the filter of the next restart', { x: [-34, 3.2], y: [-3, 3], height: 230, full: true, xlabel: 'real part', ylabel: 'imaginary part' }), B = panel(v, 'The right end, enlarged', { x: [-1.7, 0.7], y: [-2.2, 2.2], height: 350, xlabel: 'real part', ylabel: 'imaginary part' });
  const T = panel(v, 'Wanted vector on the triangle', { x: [-0.8, 15.8], y: [-0.8, 15.8], equal: true, height: 350, xlabel: 'i', ylabel: 'j' }), F = panel(v, 'The filter of the next restart', { x: [-1.05, 1.05], y: [-6, 3], height: 350, xlabel: 'eigenvalue', ylabel: 'power of ten' }), G = panel(v, 'Largest residual of the wanted values', { x: [0, 200], y: [1e-12, 10], ylog: true, height: 350, xlabel: 'products', ylabel: 'relative residual' });
  const legend = legends(v), plates = { 1: H.plate(1), 2: H.plate(2) }, W = H.walk(), run = memo((...q) => H.iram(...q), 4), plain = memo((...q) => H.plainArnoldi(...q), 4); let read = '';
  const top = (rec) => Math.max(...rec.res.map((q, i) => q / Math.max(Math.hypot(...rec.vals[i]), 1e-3)));
  const complex = (z) => Math.abs(z[1]) > 1e-9, ritz = (z, d) => (complex(z) ? `${fixed(z[0], 4)} ± ${three(Math.abs(z[1]))}i` : fixed(z[0], d));
  const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
  v.render(() => {
    const plate = mode.value === 'plate'; vis([shape, mp], plate); vis([key, from, mw], !plate); vis([draw5], !plate && key.value === 'right'); vis([draw6], !plate && key.value !== 'right'); show(A, plate); show(B, plate); show(T, !plate); show(F, !plate);
    const M = plate ? plates[shape.value] : W, k = plate ? 4 : key.value === 'right' ? 5 : 6, m = plate ? mp.value : mw.value, o = plate ? 'right' : key.value, mass = plate ? 'any' : from.value;
    const id = `${mode.value}/${plate ? shape.value : `${o}/${mass}`}/${luck.seed}`; let v0 = H.randomVector(M.n, luck.seed); if (mass !== 'any') { const mean = v0.reduce((a, b) => a + b, 0) / M.n; v0 = v0.map((q) => q - mean); }
    const D = run(`${id}/${m}`, mass === 'exact' ? H.massless(M) : M, v0, k, m, { key: o, max: LAST, vectors: !plate }), end = D.builds.length - 1; if (r.value > end) r.set(end); const i = Math.min(r.value, end), now = D.builds[i], got = now.vals.slice(0, now.keep), rest = now.vals.slice(now.keep), filt = now.shifts.length > 0;
    const truth = plate ? M.eig : H.WALK_VALUES.map((q) => [q, 0]), distinct = truth.filter((z, a) => !truth.slice(0, a).some((y) => same(y, z))), goal = o === 'right' ? distinct.slice(0, k) : [1, -1, 0.9748209, -0.9748209, 0.9146291, -0.9146291].map((q) => [q, 0]), free = mass === 'any' ? plain(id, M, v0, goal, 130) : null;
    const base = filt ? Math.min(...got.map((z) => H.filterLog(rest, ...z))) : 0, gain = (x, y = 0) => H.filterLog(rest, x, y) - base;
    // residual history
    const pts = D.builds.map((q) => [q.products, onLog(top(q))]), wide = Math.max(pts.at(-1)[0], free?.at(-1)[0] ?? 0); const sizes = pts.concat(free ?? []).map((q) => q[1]); G.setView([0, roundUp(wide)], [Math.min(1e-13, 10 ** Math.floor(Math.log10(Math.min(...sizes) * 0.25))), Math.max(100, 10 ** Math.ceil(Math.log10(Math.max(...sizes) * 4)))]); G.hline(1e-10, { color: 'muted', dash: true, width: 1.2 }); if (free) G.path(free, { color: 'gold', width: 2.5 }); G.path(pts, { color: 'accent', width: 1.6, alpha: 0.6 }); G.dots(pts, { color: 'accent', r: 3 }); G.dot(...pts[i], { color: 'accent', r: 8 });
    const done = D.done && i === end, lost = done ? goal.filter((z) => !now.vals.slice(0, k).some((y) => Math.hypot(y[0] - z[0], y[1] - z[1]) < 1e-5)) : [];
    const state = `${i === 0 ? 'Before any restart' : `After ${many(i, 'restart')}`}: ${now.products} products, never more than ${m} basis vectors. Largest residual ${three(top(now))}.`;
    if (plate) {
      A.setView([shape.value === '1' ? -34.5 : -23, 2.5], [-3, 3]);
      for (const s of [A, B]) {
        if (filt) s.raster((x, y) => { const g = gain(x, y); return v.ramp(Math.sqrt(clamp(Math.abs(g) / 4, 0, 1)) * 0.75, g < 0 ? 'teal' : 'pink'); }, { res: 3, key: `${id}/${m}/${i}`, id: s === A ? 'a' : 'b' });
        const inside = (z) => z[0] > s.bounds.x[0] && z[0] < s.bounds.x[1] && Math.abs(z[1]) < s.bounds.y[1]; truth.filter(inside).forEach((z) => s.dot(...z, { color: 'ink', r: s === A ? 4 : 6, stroke: true, hollow: true, width: 1.3 }));
        rest.filter(inside).forEach((z) => cross(s, z, filt ? 'red' : 'muted')); got.filter(inside).forEach((z) => s.dot(...z, { color: 'green', r: s === A ? 3.5 : 4.5 })); }
      const out = got.concat(rest).filter((z) => z[0] > 0.7 || Math.abs(z[1]) > 2.2).length; if (out) B.corner(`${out} more outside`, 'tl', { color: 'muted', plate: true });
      legend([['ink', 'true eigenvalues', { dot: true }], ['green', 'wanted Ritz values, kept', { dot: true }], rest.length > 0 && [filt ? 'red' : 'muted', filt ? 'unwanted ones, used as shifts (×)' : 'other Ritz values (×)', { dot: true }], filt && ['teal', 'damped against the wanted ones', { area: true }], filt && ['pink', 'magnified', { area: true }], ['accent', 'restarted, m vectors'], ['gold', 'no restart, all vectors kept'], ['muted', 'target 10⁻¹⁰', { dash: true }]]);
      const twice = shape.value === '1' ? now.vals.slice(0, k).filter((z) => Math.abs(z[0] + 0.3069349) < 1e-5).length : 0;
      read = `${state}\n${done ? (shape.value === '1' ? `Finished. But −0.3069 is a **double** eigenvalue of the square plate, and it was found ${twice === 1 ? 'only once' : 'twice: rounding brought in the second copy'}.` : lost.length ? '**Finished with wrong values**: one of the rightmost four is missing.' : `Finished: the four values agree with the exact ones. Without restart: ${free.at(-1)[0]} products, as many vectors.`) : i === end ? `**Not finished** after ${LAST} restarts; the run stops here.` : `The next restart uses ${many(rest.length, 'shift')} and keeps ${now.keep} vectors.`}`;
    } else {
      const j = (o === 'right' ? draw5 : draw6).value - 1, x = now.vecs[j], big = Math.max(...x.map(Math.abs)), sign = x[x.map(Math.abs).indexOf(big)] < 0 ? -1 : 1, value = now.vals[j]; x.forEach((q, a) => { const [p, y] = W.places[a], s = (q * sign) / big; T.dot(p, y, { color: 'muted', r: 1.2 }); if (Math.abs(s) > 0.002) T.dot(p, y, { color: s < 0 ? 'blue' : 'orange', r: 9 * Math.sqrt(Math.abs(s)) }); }); T.setTitle(`Vector no. ${j + 1}${complex(value) ? ' (real part)' : ''}, Ritz value ${ritz(value, 6)}`);
      F.setView([-1.05, 1.05], [-6, filt ? Math.max(3, Math.ceil(Math.max(...seq(-1.05, 1.05, 420).map((q) => gain(q))) + 0.3)) : 3]); F.hline(0, { color: 'muted', width: 1 }); if (filt) { F.fn((q) => gain(q), { color: 'teal', width: 2.2, n: 900 }); }
      distinct.forEach((z) => F.line(z[0], -6, z[0], -5.65, { color: 'ink', width: 1.2 })); rest.forEach((z) => { if (Math.abs(z[0]) <= 1.05) cross(F, [z[0], -5.2], filt ? 'red' : 'muted'); }); got.forEach((z) => F.dot(z[0], filt ? gain(z[0]) : 0, { color: 'green', r: 6 })); if (!filt) F.corner('finished: no further filter', 'tl', { color: 'muted' });
      const minus = x.some((q) => (q * sign) / big < -0.002); legend([['orange', 'positive entries (area)', { dot: true }], minus && ['blue', 'negative entries', { dot: true }], ['ink', 'ticks: true eigenvalues'], ['green', 'wanted Ritz values, kept', { dot: true }], [filt ? 'red' : 'muted', filt ? 'unwanted ones, used as shifts (×)' : 'other Ritz values (×)', { dot: true }], filt && ['teal', 'size of the filter, 0 = weakest wanted value'], ['accent', 'restarted, m vectors'], free && ['gold', 'no restart, all vectors kept'], ['muted', 'target 10⁻¹⁰', { dash: true }]]);
      read = `${state}\n${done ? (lost.length ? `Finished and **wrong**: the eigenvalue ${lost.map((z) => (Math.abs(z[0]) === 1 ? fixed(z[0], 0) : fixed(z[0], 4))).join(', ')} is missing, and no residual tells you.` : mass === 'zero' ? 'Finished with the right values: rounding errors gave the start a little mass, and the filter magnified it.' : `Finished with the right values.${free ? ` Without restart: ${free.at(-1)[0]} products, as many vectors.` : ''}`) : i === end ? `**Not finished** after ${LAST} restarts; the run stops here.` : `The next restart uses ${many(rest.length, 'shift')}. Rightmost Ritz value now: ${ritz(now.vals.reduce((a, z) => (z[0] > a[0] ? z : a)), 6)}.`}`;
    }
  });
  v.readout(() => read);
}
/** A cross of fixed pixel size. */
function cross(s, z, color) { const X = s.X(z[0]), Y = s.Y(z[1]); for (const q of [-4, 4]) s.path([s.inv(X - 4, Y - q), s.inv(X + 4, Y + q)], { color, width: 2 }); }
