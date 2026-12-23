// Visualizations for Control Theory 7.6–7.9. Models: ch07b.model.shared.js; data: ch07b.data.shared.js.
import * as M from './ch07b.model.shared.js';
import { LARGEST, RANDOM, X29_GAIN, X29_MODELS, X29_PHASE } from './ch07b.data.shared.js';

const { DEG, LOOPS, clamp, db, undb } = M;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, x: [0, 1], y: [0, 1], ...o });
const plane = (v, title, x, y, o = {}) => v.stage({ title, x, y, equal: true, axes: true, grid: false, height: 330, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const logs = (a, b, n, f) => seq(Math.log(a), Math.log(b), n, (u) => f(Math.exp(u)));
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const q = rows.filter(Boolean), key = JSON.stringify(q); if (key !== shown) { shown = key; v.legend(q); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
/** n significant figures without an exponent. */
const sig = (x, n = 3) => { if (!x) return '0'; const e = Math.floor(Math.log10(Math.abs(Number(x.toPrecision(n))))); return fixed(Number(x.toPrecision(n)), clamp(n - 1 - e, 0, 6)); };
const signed = (x, d = 1) => (Number(Math.abs(x).toFixed(d)) && x > 0 ? '+' : '') + fixed(x, d);
const poles = (n) => `${n} unstable pole${n === 1 ? '' : 's'}`;
/** A factor; close to 1 with one more digit. */
const fac = (x) => sig(x, Math.abs(x - 1) < 0.02 ? 4 : 3);
const LOG = { log: true, sig: 3, fmt: (x) => sig(x) };
const OMEGA = 'frequency ω (rad/s)';
/** Only a touch near a visible handle belongs to the picture; elsewhere a finger scrolls the page. */
function letScroll(s) { s.canvas.style.touchAction = 'pan-y'; s.canvas.addEventListener('touchstart', (e) => { const r = s.canvas.getBoundingClientRect(), t = e.touches[0], X = t.clientX - r.left, Y = t.clientY - r.top; if (s.handles.some((h) => h.visible !== false && Math.hypot(s.X(h.x) - X, s.Y(h.y) - Y) < 28)) e.preventDefault(); }, { passive: false }); }

/* ── drawing a loop ── */
const boxOf = (s) => [...s.bounds.x, ...s.bounds.y], within = (s, x, y) => { const [a, b, c, d] = boxOf(s); return x >= a && x <= b && y >= c && y <= d; };
const dotIn = (s, x, y, o) => { if (within(s, x, y)) s.dot(x, y, o); };
/** The point −1, drawn as a cross. */
function critical(s) { const [px, py] = [s.X(-1), s.Y(0)], a = s.inv(px - 6, py + 6), b = s.inv(px + 6, py - 6); s.line(a[0], a[1], b[0], b[1], { color: 'ink', width: 3 }); s.line(a[0], b[1], b[0], a[1], { color: 'ink', width: 3 }); s.text('−1', -1, 0, { dx: -9, dy: -15, align: 'right', size: 13, weight: 700, color: 'ink', plate: true }); }
/** The curve for ω > 0 with an arrow towards rising ω, and its mirror image for ω < 0. */
function nyquist(s, L, { g = 1, lag = 0, color = 'blue', circle = true, twin = true, width = 3 } = {}) {
  const [x0, x1, y0, y1] = boxOf(s), pts = M.curve(L, { g, lag, box: [x0, x1, y0, y1] });
  if (circle) s.path(seq(0, 2 * Math.PI, 90, (t) => [Math.cos(t), Math.sin(t)]), { color: 'muted', width: 1.2 });
  if (twin) s.path(pts.map((p) => p && [p[0], -p[1]]), { color, width: 1.4, dash: true, alpha: 0.7 }); s.path(pts, { color, width });
  // the arrow stands where the curve is about 0.42 of the window's height away from the origin
  const want = 0.42 * (y1 - y0); let best = -1, miss = Infinity; pts.forEach((p, i) => { const q = pts[i + 1]; if (p && q && within(s, ...p) && Math.hypot(q[0] - p[0], q[1] - p[1]) > 0) { const d = Math.abs(Math.hypot(...p) - want); if (d < miss) { miss = d; best = i; } } });
  if (best >= 0) { const p = pts[best], q = pts[best + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = 1 / Math.abs(s.X(1) - s.X(0)), a = ((q[0] - p[0]) / l) * u, b = ((q[1] - p[1]) / l) * u; s.poly([[p[0] + 9 * a, p[1] + 9 * b], [p[0] - 5 * a - 7 * b, p[1] - 5 * b + 7 * a], [p[0] - 5 * a + 7 * b, p[1] - 5 * b - 7 * a]], { fill: color, fillAlpha: 1, stroke: false }); }
}
/** Two lines in the corner about crossings of the axis to the left of the window. */
const farLeft = (s, off) => { if (off.length) [`← further left, the curve${off.every((z) => z.w === Infinity) ? '' : ' also'}`, `${off.every((z) => z.w === Infinity) ? 'ends on' : 'crosses'} the axis at ${off.map((z) => `−${sig(z.m)}`).join(' and ')}`].forEach((t, i) => s.text(t, s.bounds.x[0], s.bounds.y[1], { dx: 8, dy: 16 + 19 * i, size: 13, color: 'ink', plate: true })); };
const arc = (from, to, r = 1) => seq(from / DEG, to / DEG, 40, (t) => [r * Math.cos(t), r * Math.sin(t)]);
/** A phase margin on the unit circle: the arc from −180° to the curve's point, and the ray to it. */
function phaseArc(s, pm, r = 1) { s.path(arc(-180, -180 + pm, r), { color: 'purple', width: 5 }); const t = (-180 + pm) / DEG; s.line(0, 0, Math.cos(t), Math.sin(t), { color: 'purple', width: 1.5 }); dotIn(s, Math.cos(t), Math.sin(t), { color: 'purple', r: 5 }); }
const gainLine = (L, a, b, g = 1, n = 260) => { const ws = [...logs(a, b, n, (w) => w), ...L.grid.filter((w) => w > a && w < b)].sort((x, y) => x - y); return ws.map((w) => [w, db(g * L.mag(w))]); };
const phaseLine = (L, a, b, lag = 0, n = 260) => { const ws = [...logs(a, b, n, (w) => w), ...L.grid.filter((w) => w > a && w < b)].sort((x, y) => x - y); return ws.map((w) => [w, L.ph(w) - lag]); };
const DEGS = [-360, -270, -180, -90, 0, 90, 180].map((d) => [d, `${fixed(d, 0)}°`]);

/* ── 7.6 ── */
const SEVERAL = { cond: { label: 'low gain is the danger', x: [-5.6, 2.2], y: [-3.4, 3.4] }, plant: { label: 'unstable plant', x: [-3, 1.4], y: [-1.9, 1.9] }, sharp: { label: 'sharp resonance', x: [-2.2, 1.2], y: [-1.6, 1.4] }, lead: { label: 'lead can hurt too', x: [-2.6, 2.2], y: [-2.1, 2.1] } };
/**
 * Pairs [extra lag, extra gain] of the near miss that keep it stable. Every ω > 0 gives one pair that puts its point on −1: (phase + 180°, 1/|L|).
 * This line does not cross itself, so the pairs that can be reached from (0, 1) without touching it lie on its left.
 */
export const STABLE = [[0, 1e-3], ...LOOPS.near.grid.filter((w) => w < 300).map((w) => [LOOPS.near.ph(w) + 180, 1 / LOOPS.near.mag(w)]), [0, 1e6]];
export function marginsViz(v) {
  const mode = v.select('show', [{ value: 'read', label: 'one crossing each' }, { value: 'several', label: 'several crossings' }, { value: 'near', label: 'a near miss' }], 'read');
  const which = v.select('loop', [{ value: 'lags', label: 'three equal lags' }, { value: 'scanner', label: 'weakly damped' }], 'lags'), K = v.slider('gain K', 0.5, 12, 3, { step: 0.1 }), ki = v.slider('gain kᵢ', 0.02, 0.3, 0.08, { step: 0.005, decimals: 3 }), lag = v.slider('extra lag at every frequency (degrees)', 0, 90, 0, { step: 0.5 }), mark = v.slider('frequency mark (rad/s)', 0.1, 10, 0.6, LOG);
  const kind = v.select('example', Object.entries(SEVERAL).map(([value, q]) => ({ value, label: q.label })), 'cond'), factor = v.slider('gain factor', 0.03, 20, 1, LOG);
  const extra = v.slider('extra gain (factor)', 0.3, 5, 1, LOG), turn = v.slider('extra lag (degrees)', 0, 90, 0, { step: 1, int: true }), both = v.button('a little of both: ×1.1 and 30°', () => { extra.set(1.1); turn.set(30); });
  const N = plane(v, 'Nyquist plot', [-2.3, 3.2], [-2.3, 2.3]), G = panel(v, 'Bode plot: gain', { x: [0.1, 10], y: [-50, 30], xlog: true, xlabel: OMEGA, ylabel: '|L| (dB)', height: 330 }), F = panel(v, 'Bode plot: phase', { x: [0.1, 10], y: [-370, 10], xlog: true, xlabel: OMEGA, ylabel: 'phase of L', height: 330 });
  const Q = plane(v, 'Nyquist plot', [-5.6, 2.2], [-3.4, 3.4], { height: 350 }), R = panel(v, 'What each gain factor does', { x: [0.027, 22.5], y: [-0.25, 3], xlog: true, xlabel: 'gain factor', ylabel: 'unstable closed-loop poles', height: 350, yticks: [0, 1, 2] });
  const A = panel(v, 'Gain and lag changed together', { x: [-2, 92], y: [0.28, 5.4], ylog: true, xlabel: 'extra lag (degrees)', ylabel: 'extra gain (factor)', height: 350, weight: 1.15 }), B = plane(v, 'Nyquist plot, close to −1', [-1.9, 0.6], [-1.4, 0.9], { height: 350 });
  const legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value, lags = which.value === 'lags'; vis([which, lag, mark], m === 'read'); vis([K], m === 'read' && lags); vis([ki], m === 'read' && !lags); vis([kind, factor], m === 'several'); vis([extra, turn, both], m === 'near'); [N, G, F].forEach((s) => show(s, m === 'read')); [Q, R].forEach((s) => show(s, m === 'several')); [A, B].forEach((s) => show(s, m === 'near'));
    if (m === 'read') {
      const L = LOOPS[which.value], g = lags ? K.value : ki.value, q = M.margins(L, g, lag.value), c = M.count(L, g, lag.value), up = q.cross.filter((z) => z.w > 0).sort((a, b) => b.m - a.m)[0], last = q.gain.filter((x) => x.pm > 0).sort((a, b) => a.pm - b.pm)[0], ok = !c.edge && !c.Z, w = mark.value, w0 = lags ? 0.1 : 0.01, z = L.at(w);
      const gm = up && within(N, -up.m, 0), pm = last && ok;
      legend([['blue', 'the loop, ω > 0 (dashed: ω < 0)'], up && ['orange', ok ? 'gain margin: from the crossing of −180° to size 1' : 'from size 1 to the crossing of −180°'], pm && ['purple', 'phase margin: from −180° to the curve, where |L| = 1'], ['gold', 'frequency mark', { dot: true }]]);
      N.setView(lags ? [-2.3, 3.2] : [-2.3, 1.7], lags ? [-2.3, 2.3] : [-1.8, 1.8]); nyquist(N, L, { g, lag: lag.value });
      if (pm) phaseArc(N, last.pm); if (up) { if (gm) { N.line(-1, 0, -up.m, 0, { color: 'orange', width: 5 }); N.dot(-up.m, 0, { color: 'orange', r: 5 }); } } critical(N);
      const t = (z.f - lag.value) / DEG; dotIn(N, g * z.m * Math.cos(t), g * z.m * Math.sin(t), { color: 'gold', r: 6 });
      G.hline(0, { color: 'muted', width: 1.5 }); F.hline(-180, { color: 'muted', width: 1.5 }); F.setTicks(undefined, DEGS); G.setView([w0, 11], [-50, 32]); F.setView([w0, 11], [-370, 10]); G.path(gainLine(L, w0, 11, g), { color: 'blue', width: 3 }); F.path(phaseLine(L, w0, 11, lag.value), { color: 'blue', width: 3 });
      if (up && up.w < 10) { G.vline(up.w, { color: 'orange', width: 1, dash: true }); F.vline(up.w, { color: 'orange', width: 1, dash: true }); G.line(up.w, 0, up.w, clamp(db(up.m), -50, 32), { color: 'orange', width: 5 }); F.dot(up.w, -180, { color: 'orange', r: 5 }); }
      if (pm) { G.vline(last.w, { color: 'purple', width: 1, dash: true }); F.vline(last.w, { color: 'purple', width: 1, dash: true }); F.line(last.w, -180, last.w, -180 + last.pm, { color: 'purple', width: 5 }); G.dot(last.w, 0, { color: 'purple', r: 5 }); }
      dotIn(G, w, db(g * z.m), { color: 'gold', r: 6 }); dotIn(F, w, z.f - lag.value, { color: 'gold', r: 6 });
      read = `${c.edge ? 'The curve runs exactly through −1: the closed loop is **on its limit**, and both margins are used up.' : c.Z ? `The curve has gone round −1: ${poles(c.Z)}. **The closed loop is unstable**, so there is no margin left to state.${up && up.m > 1 ? ` It takes a gain factor below ${fac(1 / up.m)} to bring it back.` : ''}` : `Stable. **Gain margin ${fac(1 / up.m)}** (${fixed(-db(up.m), 1)} dB), read at ${sig(up.w)} rad/s. ${last ? `**Phase margin ${fixed(last.pm, 1)}°**, read at ${sig(last.w)} rad/s.` : 'The size of L is below 1 at every ω > 0, so no lag alone can reach −1.'}`}\nAt the mark: |L| = ${sig(g * z.m)} = ${fixed(db(g * z.m), 1)} dB, phase ${fixed(z.f - lag.value, 1)}°.`;
    } else if (m === 'several') {
      const o = SEVERAL[kind.value], L = LOOPS[kind.value], g = factor.value, q = M.margins(L, g), c = M.count(L, g), ranges = M.gainRanges(L, 0.03, 20), ok = !c.edge && !c.Z, limits = ranges.slice(1).map((r) => r.from), bad = ranges.some((r) => r.Z);
      Q.setView(o.x, o.y); const [left] = Q.bounds.x, seen = q.cross.filter((z) => z.m > 0 && -z.m >= left), off = q.cross.filter((z) => -z.m < left), turns = ok ? q.gain : [];
      legend([['blue', 'the loop, ω > 0 (dashed: ω < 0)'], (seen.length || limits.length) && ['orange', 'crossings of the axis at −180°, and the gain factors that bring them to −1'], turns.length && ['purple', 'lag or lead that brings a point of size 1 to −1'], ['green', 'gain factors with a stable closed loop'], bad && ['red', 'gain factors with an unstable one'], ['gold', 'your gain factor', { dot: true }]]);
      nyquist(Q, L, { g }); turns.forEach((z, i) => phaseArc(Q, z.pm, turns.length > 1 ? 1 + 0.07 * i * (o.x[1] - o.x[0]) / 4 : 1)); for (const z of seen) Q.dot(-z.m, 0, { color: 'orange', r: 6 }); critical(Q);
      farLeft(Q, off);
      for (const r of ranges) { R.rect(r.from, 0, r.to, r.Z || 0.001, { fill: r.Z ? 'red' : 'green', fillAlpha: 0.2, stroke: false }); R.line(r.from, r.Z, r.to, r.Z, { color: r.Z ? 'red' : 'green', width: 6 }); } for (const x of limits) R.vline(x, { color: 'orange', width: 2, dash: true });
      R.vline(g, { color: 'gold', width: 1.5 });
      // labels stand on plates over the gold line; a word that does not fit into its strip stands to the right of it
      limits.forEach((x, i) => R.text(`×${sig(x)}`, x, 2.82 - 0.4 * (i % 2), { size: 13, align: x > 6 ? 'right' : 'left', dx: x > 6 ? -5 : 5, color: 'ink', plate: true }));
      for (const word of ['unstable', 'stable']) { const wide = (q) => R.X(q.to) - R.X(q.from), z = ranges.filter((q) => (word === 'stable') === !q.Z).sort((a, b) => wide(b) - wide(a))[0]; if (!z) continue; const fits = wide(z) > 70; R.text(fits || word === 'stable' ? word : `← ${word}`, fits ? Math.sqrt(z.from * z.to) : z.to, z.Z ? z.Z / 2 : 0, { size: 13, align: fits ? 'center' : 'left', dx: fits ? 0 : 5, dy: z.Z ? 0 : -16, color: 'ink', plate: true }); }
      R.dot(g, c.edge ? 0 : c.Z, { color: 'gold', r: 7 });
      const lagTxt = [q.lag && `${fixed(q.lag.pm, 1)}° of lag at ${sig(q.lag.w)} rad/s`, q.lead && `${fixed(-q.lead.pm, 1)}° of lead at ${sig(q.lead.w)} rad/s`].filter(Boolean).join(', or '), span = `${q.down ? `may fall to ×${fac(q.down.x)} (${fixed(db(q.down.x), 1)} dB)` : 'may fall as far as you like'} and ${q.up ? `rise to ×${fac(q.up.x)} (${signed(db(q.up.x), 1)} dB)` : 'rise without limit'}`;
      read = c.edge ? `At this factor the curve runs through −1: the loop is on its limit.` : c.Z ? `N = ${fixed(c.N, 0)}, P = ${c.P}, so Z = ${c.Z}: ${poles(c.Z)}. **Unstable**: no margins to state.\n${q.down && q.up && Number.isFinite(q.up.w) ? `A lower gain (below ×${fac(q.down.x)} of this) or a higher one (above ×${fac(q.up.x)}) would bring stability back.` : q.down ? `Only a lower gain helps: below ×${fac(q.down.x)} of this.` : `Only a higher gain helps: above ×${fac(q.up.x)} of this.`}` : `N = ${fixed(c.N, 0)}, P = ${c.P}, so Z = 0: **stable**. From here the gain ${span}.\n${lagTxt ? `−1 is reached by ${lagTxt}. A pure delay of ${sig(q.wait.t)} s is enough.` : 'The size of L is below 1 at every ω > 0: no change of phase alone can reach −1.'}`;
    } else {
      const L = LOOPS.near, g = extra.value, t = turn.value, c = M.count(L, g, t), q = M.margins(L), near = M.nearest(L, g, t), alone = [M.count(L, g, 0).Z, M.count(L, 1, t).Z], bad = c.Z > 0;
      legend([['blue', 'the loop as built'], (g !== 1 || t !== 0) && ['gold', 'your changed loop, and its place in the map'], ['green', 'pairs that keep the closed loop stable'], ['teal', 'limit: pairs that put a point of the curve on −1'], ['orange', 'gain alone: no limit'], ['purple', `lag alone: up to ${fixed(q.lag.pm, 1)}°`]].filter(Boolean));
      A.poly(STABLE.map(([x, y]) => [clamp(x, 0, 90), clamp(y, 0.3, 5)]), { fill: 'green', fillAlpha: 0.28, stroke: false });
      A.path(L.grid.filter((w) => w > 0.05 && w < 60).map((w) => { const x = L.ph(w) + 180, y = 1 / L.mag(w); return x >= -4 && x <= 94 && y > 0.2 && y < 8 ? [x, y] : null; }), { color: 'teal', width: 3 });
      A.line(0, 1, 0, 5, { color: 'orange', width: 5 }); A.line(0, 1, q.lag.pm, 1, { color: 'purple', width: 5 }); A.text('stable', 12, 0.45, { size: 14, color: 'ink' }); A.text('unstable', 50, 2.6, { size: 14, color: 'ink', align: 'center' });
      const moved = g !== 1 || t !== 0; nyquist(B, L, { twin: false, circle: true, width: moved ? 2 : 3 }); if (moved) { nyquist(B, L, { g, lag: t, color: 'gold', twin: false, circle: false }); A.dot(t, g, { color: 'gold', r: 8 }); } B.line(-1, 0, near.re, near.im, { color: 'teal', width: 3 }); critical(B);
      read = `${moved ? `Gain ×${sig(g)}, lag ${t}°: ` : 'The loop as built: '}${bad ? `**unstable**, ${poles(c.Z)}.` : `**stable**, but its curve passes −1 at a distance of ${fixed(near.d, 2)}, near ${sig(near.w)} rad/s.`}${bad ? (!alone[0] && !alone[1] && g !== 1 && t ? ' Each of the two changes alone would have left it stable.' : alone[1] ? ' This lag alone is already too much.' : '') : ''}\nAlone, the gain may rise without limit and the lag may grow by ${fixed(q.lag.pm, 1)}°. Together, ×1.05 and 35° are enough to break it.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.7 ── */
const NEAR = { Ms: 1 / M.nearest(LOOPS.near).d, pm: M.margins(LOOPS.near).lag.pm };
const floor = (x, d) => fixed(Math.floor(x * 10 ** d + 1e-9) / 10 ** d, d), ceil = (x, d) => fixed(Math.ceil(x * 10 ** d - 1e-9) / 10 ** d, d);
export const CHANGES = (() => { let a = 77; const r = () => { a = (a * 48271) % 2147483647; return a / 2147483647; }, lg = (p, q) => p * (q / p) ** r(); return Array.from({ length: 200 }, () => { const s = r() < 0.5 ? -1 : 1, p = lg(0.1, 20), w = lg(0.2, 8), z = lg(0.1, 1); return M.change(s, p, 2 * z * w, w); }); })();
export function peakViz(v) {
  const mode = v.select('show', [{ value: 'circle', label: 'distance and peak' }, { value: 'bound', label: 'what the peak promises' }, { value: 'change', label: 'change the loop' }], 'circle');
  const which = v.select('loop', [{ value: 'lags', label: 'three equal lags' }, { value: 'near', label: 'near miss of 7.6' }], 'lags'), K = v.slider('gain K', 0.5, 14, 3, { step: 0.1 }), g2 = v.slider('gain factor', 0.2, 5, 1, LOG), mark = v.slider('frequency mark (rad/s)', 0.1, 20, 0.5, LOG);
  const ms = v.slider('peak of |S|', 1.05, 5, 2, { step: 0.05, decimals: 2 }), nasa = v.toggle('six models of the X-29', true), dice = v.toggle('240 random stable loops', true);
  const K3 = v.slider('gain K ', 1, 7, 3, { step: 0.5 }), size = v.slider('size of the change', 0, 0.9, 0.3, { step: 0.005, decimals: 3 }), pick = v.slider('which random change', 1, 200, 12, { step: 1, int: true }), aim = v.toggle('aim the change at −1', false);
  const N = plane(v, 'Nyquist plot', [-2.4, 3.2], [-2.3, 2.3], { height: 350 }), S = panel(v, 'Size of the sensitivity S', { x: [0.1, 20], y: [0, 3], xlog: true, xlabel: OMEGA, ylabel: '|S| = 1/|1 + L|', height: 350 });
  const P = panel(v, 'Smallest phase margin', { x: [0.97, 5.05], y: [0, 180], xlabel: 'peak of |S|', ylabel: 'degrees', height: 350, yticks: [0, 30, 60, 90, 120, 150, 180] }), U = panel(v, 'Gain limits', { x: [0.97, 5.05], y: [-46, 38], xlabel: 'peak of |S|', ylabel: 'dB', height: 350 });
  const T = plane(v, 'The loop in a tube', [-2.1, 1.4], [-1.7, 1.2], { height: 350 }), H = panel(v, 'How many of 200 random changes break the loop', { x: [0, 0.93], y: [-3, 100], xlabel: 'size of the change', ylabel: '% of the 200', height: 350 });
  const legend = legends(v), share = memo((K0) => { const safe = M.nearest(LOOPS.lags, K0).d; return [[0, 0], [safe, 0], ...seq(0, 0.9, 60, (r) => r).filter((r) => r > safe).map((r) => [r, CHANGES.reduce((n, D) => n + (M.broken(LOOPS.lags, K0, D, r) > 0), 0) / 2])]; }); let read = '';
  v.render(() => {
    const m = mode.value, lags = which.value === 'lags'; vis([which, mark], m === 'circle'); vis([K], m === 'circle' && lags); vis([g2], m === 'circle' && !lags); vis([ms, nasa, dice], m === 'bound'); vis([K3, size, aim], m === 'change'); vis([pick], m === 'change' && !aim.value); [N, S].forEach((s) => show(s, m === 'circle')); [P, U].forEach((s) => show(s, m === 'bound')); [T, H].forEach((s) => show(s, m === 'change'));
    if (m === 'circle') {
      const L = LOOPS[which.value], g = lags ? K.value : g2.value, c = M.count(L, g), near = M.nearest(L, g), edge = c.edge, peak = edge ? Infinity : 1 / near.d, w = mark.value, z = L.at(w), px = g * z.re, py = g * z.im, d = Math.hypot(1 + px, py), Ns = within(N, px, py);
      legend([['blue', 'the loop, ω > 0'], !edge && ['teal', 'closest point: smallest distance and highest |S|'], ['gold', 'frequency mark: its distance from −1, and |S| there'], ['pink', 'distance 1: |S| = 1', { dash: true }]]);
      N.setView(lags ? [-2.4, 3.2] : [-2.3, 1.4], lags ? [-2.3, 2.3] : [-1.8, 1.5]); N.path(seq(0, 2 * Math.PI, 90, (t) => [-1 + Math.cos(t), Math.sin(t)]), { color: 'pink', width: 1.8, dash: true }); nyquist(N, L, { g, circle: false, twin: false });
      if (!edge) { N.poly(seq(0, 2 * Math.PI, 72, (t) => [-1 + near.d * Math.cos(t), near.d * Math.sin(t)]), { fill: 'teal', fillAlpha: 0.2, color: 'teal', width: 2 }); N.line(-1, 0, near.re, near.im, { color: 'teal', width: 3 }); N.dot(near.re, near.im, { color: 'teal', r: 5 }); }
      N.line(-1, 0, px, py, { color: 'gold', width: 2.5 }); if (Ns) N.dot(px, py, { color: 'gold', r: 6 }); critical(N);
      const top = clamp(1.2 * Math.max(peak, 1 / d), 2.5, 14); S.setView([0.094, 21.5], [0, top]); S.hline(1, { color: 'pink', width: 1.8, dash: true }); S.path([...logs(0.1, 20, 300, (x) => x), ...L.grid.filter((x) => x > 0.1 && x < 20)].sort((a, b) => a - b).map((x) => { const q = L.at(x); return [x, Math.min(top * 1.2, 1 / Math.hypot(1 + g * q.re, g * q.im))]; }), { color: 'blue', width: 3 });
      if (!edge) { if (peak < top) S.dot(near.w, peak, { color: 'teal', r: 6 }); S.vline(near.w, { color: 'teal', width: 1.2, dash: true }); } if (peak > top) S.text('the peak is above the chart', 0.13, top, { dy: 16, size: 13, color: 'ink', plate: true }); if (1 / d < top) { S.line(w, 0, w, 1 / d, { color: 'gold', width: 2.5 }); S.dot(w, 1 / d, { color: 'gold', r: 6 }); }
      read = `${edge ? 'The curve runs through −1: the distance is 0, |S| has no finite peak, and the closed loop is on its limit.' : `Smallest distance **${sig(near.d)}**, at ${sig(near.w)} rad/s. So the peak of |S| is 1/${sig(near.d)} ≈ **${sig(peak)}**.${c.Z ? ` But the closed loop has ${poles(c.Z)}: **distance and peak promise nothing here.**` : ''}`}\nAt the mark the distance is ${sig(d)}, so |S| ≈ ${sig(1 / d)}: ${Math.abs(d - 1) < 0.0005 ? 'at the boundary' : c.Z || edge ? (d > 1 ? 'outside the dashed circle' : 'inside the dashed circle') : d > 1 ? 'feedback makes a disturbance of this frequency smaller' : 'feedback makes a disturbance of this frequency larger'}.`;
    } else if (m === 'bound') {
      const x = ms.value, q = M.promise(x), xs = seq(1.0001, 5, 160, (t) => t), rnd = RANDOM.filter((r) => r[1] >= 1);
      legend([['teal', 'the bound: no stable loop lies beyond it'], ['red', 'impossible for a stable closed loop', { area: true }], ['ink', 'your peak'], nasa.value && ['gold', 'six linear models of the X-29 (NASA)', { dot: true }], dice.value && ['blue', 'random stable loops (computed)', { dot: true }], ['pink', 'near miss of 7.6', { dot: true }]]);
      P.poly([[1, 0], ...xs.map((t) => [t, M.promise(t).pm]), [5, 0]], { fill: 'red', fillAlpha: 0.2, stroke: false }); U.poly([...xs.map((t) => [t, Math.min(38, db(M.promise(t).up))]), ...xs.slice().reverse().map((t) => [t, db(M.promise(t).down)])], { fill: 'red', fillAlpha: 0.2, stroke: false });
      if (dice.value) { P.dots(rnd.map((r) => [r[1], r[2]]), { color: 'blue', r: 3, alpha: 0.7 }); U.dots(rnd.flatMap((r) => [[r[1], r[3]], [r[1], r[4]]]).filter((r) => r[1] !== null), { color: 'blue', r: 3, alpha: 0.7 }); }
      P.path(xs.map((t) => [t, M.promise(t).pm]), { color: 'teal', width: 3 }); U.path(xs.map((t) => [t, Math.min(39, db(M.promise(t).up))]), { color: 'teal', width: 3 }); U.path(xs.map((t) => [t, db(M.promise(t).down)]), { color: 'teal', width: 3 }); U.hline(0, { color: 'muted', width: 1 });
      if (nasa.value) for (const [, M0, lo, hi, pm] of X29_MODELS) { P.line(M0 - 0.05, pm, M0 + 0.05, pm, { color: 'gold', width: 2.5 }); P.dot(M0, pm, { color: 'gold', r: 5 }); for (const y of [lo, hi]) { U.line(M0 - 0.05, y, M0 + 0.05, y, { color: 'gold', width: 2.5 }); U.dot(M0, y, { color: 'gold', r: 5 }); } }
      P.dot(NEAR.Ms, NEAR.pm, { color: 'pink', r: 7 }); P.vline(x, { color: 'ink', width: 1.5 }); U.vline(x, { color: 'ink', width: 1.5 }); U.text('may rise at least to the line', 4.95, 31, { size: 12, color: 'ink', align: 'right', plate: true }); U.text('may fall at least to the line', 4.95, -30, { size: 12, color: 'ink', align: 'right', plate: true });
      read = `If a closed loop is stable and |S| never exceeds **${fixed(x, 2)}**, then the gain may rise at least to ×${floor(q.up, 2)} and fall at least to ×${ceil(q.down, 3)}, and the phase margin is at least **${floor(q.pm, 1)}°**.\nThe near miss of 7.6 has ${fixed(NEAR.pm, 1)}° of phase margin and still a peak of ${fixed(NEAR.Ms, 2)}: good margins do not promise a low peak.`;
    } else {
      const L = LOOPS.lags, g = K3.value, r = size.value, near = M.nearest(L, g), D = aim.value ? M.aimed(L, g) : CHANGES[Math.round(pick.value) - 1], n = r ? M.broken(L, g, D, r) : 0, all = r ? CHANGES.reduce((k, q) => k + (M.broken(L, g, q, r) > 0), 0) : 0, px = Math.abs(T.X(1) - T.X(0)), safe = r < near.d;
      legend([['blue', 'the loop'], r > 0 && ['teal', 'tube of this size round the curve', { area: true }], ['orange', aim.value ? 'the loop with a change aimed at −1' : 'the loop with this change'], ['red', 'random changes that break the closed loop'], ['purple', 'smallest distance from −1'], ['gold', 'your size', { dot: true }]]);
      const box = boxOf(T), pts = M.curve(L, { g, box }); if (r > 0) T.path(pts, { color: 'teal', width: 2 * r * px, alpha: 0.22 }); T.line(-1, 0, near.re, near.im, { color: 'purple', width: 3 }); nyquist(T, L, { g, circle: false, twin: false });
      T.path(L.grid.filter((w) => w > 0.004 && w < 400).map((w) => { const q = L.at(w), [a, b] = M.changeAt(D, w), x = g * q.re + r * a, y = g * q.im + r * b; return x > box[0] - 2 && x < box[1] + 2 && y > box[2] - 2 && y < box[3] + 2 ? [x, y] : null; }), { color: 'orange', width: 2.5 }); critical(T);
      const line = share(g, g); H.path(line, { color: 'red', width: 3 }); H.vline(near.d, { color: 'purple', width: 2.5 }); H.vline(r, { color: 'gold', width: 1.5 }); H.dot(r, all / 2, { color: 'gold', r: 7 });
      read = `A change of size ${fixed(r, 3)} at every frequency; the curve’s smallest distance from −1 is ${fixed(near.d, 3)}. This change ${n ? `**breaks the loop** (${poles(n)})` : 'leaves the closed loop **stable**'}; of the 200 random ones ${all === 0 ? 'none breaks it' : all === 1 ? 'one breaks it' : `${all} break it`}.\n${safe ? 'The tube does not reach −1, so no stable change of this size can break it.' : 'The tube covers −1, so some change of this size breaks the loop. Not every one does.'}`;
    }
  });
  v.readout(() => read);
}

/* ── 7.8 ── */
const THREE = M.loop({ k: 3, poles: [[-1, 0], [-1, 0], [-1, 0]] });
/** reach: how far to the left the curve meets the negative axis at factor 1 (the nearer crossing if there are two); it sets the window. */
const CASES = {
  plant: { L: M.loop({ k: 0.3, zeros: [[-2, 0]], poles: [[1, 0], [-1, 0]] }), label: 'no crossover', y: [-50, 30], f: [-200, 20], reach: 0.6 },
  delayed: { L: LOOPS.delayed, label: 'unstable plant with delay', y: [-40, 30], f: [-560, 20], reach: 2 },
  flat: { L: LOOPS.flat, label: 'gain that does not fall', y: [-40, 30], f: [-200, 20], reach: 2 },
  sharp: { L: LOOPS.sharp, label: 'sharp resonance', y: [-50, 30], f: [-200, 20], reach: 0.97 },
  cond: { L: LOOPS.cond, label: 'gain above 1 at −180°', y: [-30, 60], f: [-290, 20], reach: 4.5 },
};
const WHY = { P: 'L has an unstable pole', fall: 'L does not fall to 0', sign: 'L is negative at low frequency', none: 'no crossover', up: '|L| rises through 1 instead of falling', many: 'more than one crossover', phase: 'the phase leaves the range ±180° before the crossover' };
const ASKED = { db: 3, deg: 22.5 };
/** A range printed no narrower than it is: dB to 0.1, degrees to 0.5. */
const span = ([a, b], q) => `${fixed(Math.floor(a / q + 1e-9) * q, 1)} to ${fixed(Math.ceil(b / q - 1e-9) * q, 1)}`;
export function bodeViz(v) {
  const mode = v.select('show', [{ value: 'line', label: 'move the gain line' }, { value: 'flight', label: 'a loop measured in flight' }, { value: 'wrong', label: 'where the quick reading fails' }], 'line');
  const which = v.select('loop', [{ value: 'three', label: 'three equal lags' }, { value: 'motor', label: 'with an integrator' }], 'three'), up = v.slider('raise the gain by (dB)', -15, 20, 0, { step: 0.1, decimals: 1 }), fly = v.slider('raise the measured gain by (dB)', -12, 12, 0, { step: 0.1, decimals: 1 });
  const kase = v.select('case', Object.entries(CASES).map(([value, q]) => ({ value, label: q.label })), 'plant'), factor = v.slider('gain factor', 0.1, 10, 1, LOG);
  const G = panel(v, 'Gain', { full: true, height: 270, x: [0.05, 20], y: [-55, 35], xlog: true, xlabel: OMEGA, ylabel: '|L| (dB)' }), F = panel(v, 'Phase', { full: true, height: 230, x: [0.05, 20], y: [-285, 15], xlog: true, xlabel: OMEGA, ylabel: 'phase of L' });
  const g3 = panel(v, 'Gain', { x: [0.05, 50], y: [-50, 30], xlog: true, xlabel: OMEGA, ylabel: '|L| (dB)', height: 420 }), f3 = panel(v, 'Phase', { x: [0.05, 50], y: [-200, 20], xlog: true, xlabel: OMEGA, ylabel: 'phase of L', height: 420 }), n3 = plane(v, 'Nyquist plot of the same loop', [-1.6, 1.3], [-1.4, 1.4], { height: 420 });
  const h = G.handle(0.09, 0, { color: 'gold', r: 9, constrain: 'y' }); h.onDrag = () => { if (h.dragging) (mode.value === 'flight' ? fly : up).set(clamp(Math.round(-h.y * 10) / 10, ...(mode.value === 'flight' ? [-12, 12] : [-15, 20]))); }; letScroll(G);
  const legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value; vis([which, up], m === 'line'); vis([fly], m === 'flight'); vis([kase, factor], m === 'wrong'); [G, F].forEach((s) => show(s, m !== 'wrong')); [g3, f3, n3].forEach((s) => show(s, m === 'wrong')); h.visible = m !== 'wrong';
    if (m === 'line') {
      const L = which.value === 'three' ? THREE : LOOPS.motor, x = up.value, g = undb(x), gain = M.gainCrossings(L, g)[0], flip = M.phaseCrossings(L, g)[0], c = M.count(L, g), room = -db(flip.m), ok = !c.Z && !c.edge;
      G.setView([0.05, 20], [-55, 35]); F.setView([0.05, 20], [-285, 15]); F.setTicks(undefined, DEGS); h.set(0.075, -x);
      legend([['blue', 'the loop: these two curves never move'], ['gold', `gain line, where |L| counts as 1${x ? ' after the change' : ''}`], gain && ['purple', 'crossover, and the phase margin read there'], ['orange', ok ? 'gain margin, read where the phase is −180°' : 'from the line up to the curve where the phase is −180°']]);
      if (gain) { G.vline(gain.w, { color: 'purple', width: 1.5, dash: true }); F.vline(gain.w, { color: 'purple', width: 1.5, dash: true }); } G.vline(flip.w, { color: 'orange', width: 1.2, dash: true }); F.vline(flip.w, { color: 'orange', width: 1.2, dash: true }); F.hline(-180, { color: 'muted', width: 1.5 });
      G.path(gainLine(L, 0.05, 20), { color: 'blue', width: 3 }); F.path(phaseLine(L, 0.05, 20), { color: 'blue', width: 3 }); G.hline(-x, { color: 'gold', width: 3 }); G.line(flip.w, -x, flip.w, db(flip.m) - x, { color: 'orange', width: 6 }); F.dot(flip.w, -180, { color: 'orange', r: 5 });
      if (gain) { G.dot(gain.w, -x, { color: 'purple', r: 6 }); F.line(gain.w, -180, gain.w, gain.f, { color: 'purple', width: 6 }); F.dot(gain.w, gain.f, { color: 'purple', r: 6 }); }
      const room1 = fixed(Math.abs(room), 1), pm1 = gain && signed(gain.pm, 1);
      read = `${x ? `Gain ${x > 0 ? 'raised' : 'lowered'} by ${fixed(Math.abs(x), 1)} dB (×${sig(g)}). ` : 'The loop as it is. '}${gain ? `Crossover at ${sig(gain.w)} rad/s, phase there ${fixed(gain.f, 1)}°: **phase margin ${pm1}°**.` : 'The curve lies below the line everywhere: no crossover, and no phase margin to read.'}\nThe phase is −180° at ${sig(flip.w)} rad/s, and there the curve is ${room1} dB ${room > 0 ? 'below' : 'above'} the line${ok ? `: **gain margin ${room1} dB**. The closed loop is stable.` : c.Z ? '. **The closed loop is unstable.**' : '.'}`;
    } else if (m === 'flight') {
      const x = fly.value, r = M.readCurve(X29_GAIN, X29_PHASE, x), o = r.over[0], [lo, hi] = r.flips, e = M.readRange(X29_GAIN, X29_PHASE, x), past = e.down[1] < 0 || e.up[1] < 0, sure = e.down[0] > 0 && e.up[0] > 0;
      G.setView([0.3, 26], [-14, 24]); F.setView([0.3, 26], [-245, -115]); F.setTicks(undefined, [-240, -210, -180, -150, -120].map((d) => [d, `${fixed(d, 0)}°`])); h.set(0.37, -x);
      legend([['blue', 'measured in flight, read off the printed figure, band: ±0.5 dB and ±4°'], ['gold', 'gain line'], o && ['purple', 'crossover, and the phase margin read there'], ['orange', 'from the line to the curve where the phase is −180°'], ['green', `accepted minimum: ${ASKED.db} dB and ${ASKED.deg}°`]]);
      G.hband(-x - ASKED.db, -x + ASKED.db, { color: 'green', alpha: 0.18 }); F.hband(-180, -180 + ASKED.deg, { color: 'green', alpha: 0.18 }); F.hline(-180, { color: 'muted', width: 1.5 });
      const band = (s, pts, e) => s.poly([...pts.map(([w, y]) => [w, y + e]), ...pts.slice().reverse().map(([w, y]) => [w, y - e])], { fill: 'blue', fillAlpha: 0.2, stroke: false }); band(G, X29_GAIN, 0.5); band(F, X29_PHASE, 4);
      if (o) { G.vline(o.w, { color: 'purple', width: 1.5, dash: true }); F.vline(o.w, { color: 'purple', width: 1.5, dash: true }); } for (const q of r.flips) { G.vline(q.w, { color: 'orange', width: 1.2, dash: true }); F.vline(q.w, { color: 'orange', width: 1.2, dash: true }); }
      G.path(X29_GAIN, { color: 'blue', width: 2.5 }); F.path(X29_PHASE, { color: 'blue', width: 2.5 }); G.dots(X29_GAIN, { color: 'blue', r: 3 }); F.dots(X29_PHASE, { color: 'blue', r: 3 }); G.hline(-x, { color: 'gold', width: 3 }); for (const q of r.flips) { G.line(q.w, -x, q.w, q.db - x, { color: 'orange', width: 6 }); F.dot(q.w, -180, { color: 'orange', r: 5 }); }
      if (o) { G.dot(o.w, -x, { color: 'purple', r: 6 }); F.line(o.w, -180, o.w, -180 + o.pm, { color: 'purple', width: 6 }); F.dot(o.w, -180 + o.pm, { color: 'purple', r: 6 }); }
      const all = [[e.down, ASKED.db], [e.up, ASKED.db], [e.pm ?? [-180, 180], ASKED.deg]], kept = all.every(([q, a]) => q[0] >= a), broken = all.some(([q, a]) => q[1] < a);
      read = `${x ? `Gain ${x > 0 ? 'raised' : 'lowered'} by ${fixed(Math.abs(x), 1)} dB. ` : 'As flown. '}${o ? `Crossover near ${fixed(o.w, o.w < 10 ? 1 : 0)} rad/s, phase margin about ${signed(o.pm, 0)}°${e.pm ? ` (${span(e.pm, 0.5)})` : ''}. ` : 'No crossover where both curves were read. '}${past ? '**Past a limit**: with one unstable pole in the aircraft, the closed loop is unstable.' : sure ? `The gain could fall by about ${fixed(lo.db, 0)} dB (${span(e.down, 0.1)}) or rise by about ${fixed(-hi.db, 0)} dB (${span(e.up, 0.1)}).\n${kept ? 'The accepted minimum is **kept**, whatever the reading errors.' : broken ? 'The accepted minimum is **not kept**.' : '**Too close to the accepted minimum** for these readings to decide.'}` : `**Too close to a limit** for these readings to decide whether the loop is stable.${broken ? ' The accepted minimum is not kept.' : ''}`}`;
    } else {
      const o = CASES[kase.value], L = o.L, g = factor.value, gain = M.gainCrossings(L, g), cross = M.margins(L, g).cross, c = M.count(L, g), why = M.ruleBreaks(L, g), first = gain[0], big = cross.filter((q) => q.m > 1), drawn = big.filter((q) => q.w >= 0.05 && q.w <= 50), falls = drawn.filter((q) => q.dir < 0), rises = drawn.filter((q) => q.dir > 0), seen = gain.filter((q) => q.w >= 0.05 && q.w <= 50);
      legend([['blue', 'the loop'], seen.length && ['purple', 'crossovers and the angles read there'], falls.length && ['red', 'phase falls through −180° while |L| > 1: a turn for −1, clockwise'], rises.length && ['green', 'phase rises through it while |L| > 1: a turn the other way']]);
      g3.setView([0.05, 50], o.y); f3.setView([0.05, 50], o.f); f3.setTicks(undefined, [...DEGS, ...[-540, -450].map((d) => [d, `${fixed(d, 0)}°`])]); const zoom = clamp(0.8 * o.reach * g, 1, 3.2); n3.setView([-1.6 * zoom, 1.3 * zoom], [-1.4 * zoom, 1.4 * zoom]);
      g3.hline(0, { color: 'muted', width: 1.5 }); for (let a = -180; a > o.f[0]; a -= 360) f3.hline(a, { color: 'muted', width: 1.5 });
      for (const q of seen) { g3.vline(q.w, { color: 'purple', width: 1, dash: true }); f3.vline(q.w, { color: 'purple', width: 1, dash: true }); } g3.path(gainLine(L, 0.05, 50, g), { color: 'blue', width: 3 }); f3.path(phaseLine(L, 0.05, 50), { color: 'blue', width: 3 });
      for (const q of seen) { g3.dot(q.w, 0, { color: 'purple', r: 5 }); if (q.f > o.f[0]) { f3.line(q.w, q.f - q.pm, q.w, q.f, { color: 'purple', width: 5 }); f3.dot(q.w, q.f, { color: 'purple', r: 5 }); } }
      const step = (o.f[1] - o.f[0]) * 0.09; for (const q of drawn) if (q.f > o.f[0]) f3.arrow(q.w, q.f - q.dir * step, q.w, q.f + q.dir * step, { color: q.dir < 0 ? 'red' : 'green', width: 4, head: 11 });
      nyquist(n3, L, { g }); critical(n3); farLeft(n3, cross.filter((q) => -q.m < n3.bounds.x[0]));
      const over = !first && g * L.mag(1) > 1, looks = !first ? '|L| never passes 1, so nothing seems at risk' : `the first crossover shows a phase margin of ${signed(first.pm, 1)}°`, says = !first || first.pm > 0, edge = c.edge, right = says === !c.Z;
      const end = big.some((q) => q.w === 0) || big.some((q) => q.w === Infinity) ? ` (one turn at ω ${big.some((q) => q.w === 0) ? '= 0' : '→ ∞'})` : '';
      read = `Quick reading: ${over ? 'none. |L| is above 1 at every ω > 0, so there is no crossover and no phase margin to read.' : `${looks}, “${says ? 'stable' : 'unstable'}”.`} ${edge ? 'In truth the loop is exactly on its limit.' : `Full count: N = ${fixed(c.N, 0)}${end}, P = ${c.P}, Z = ${c.Z}: **${c.Z ? 'unstable' : 'stable'}**.${over ? '' : ` The quick reading is ${right ? 'right here' : '**wrong**'}.`}`}\n${why.length ? `Conditions of the rule not met: ${why.map((k) => WHY[k]).join('; ')}.` : 'All conditions of the rule are met.'}`;
    }
  });
  v.readout(() => read);
}

/* ── 7.9 ── */
export function pastViz(v) {
  const mode = v.select('show', [{ value: 'step', label: 'raise the gain' }, { value: 'limit', label: 'a controller with a limit' }, { value: 'less', label: 'when less gain breaks it' }], 'step');
  const k = v.slider('gain k', 0.2, 3.5, 1, { step: 0.01, decimals: 2 }), K = v.slider('gain K', 4, 40, 10, { step: 0.5 }), size = v.slider('size of the step', 1, 20, 12, { step: 0.5 }), part = v.slider('gain factor', 0.1, 4, 1, LOG);
  const Y = panel(v, 'Step response of the closed loop', { full: true, height: 350, x: [0, 40], y: [-1, 3], xlabel: 'time (s)', ylabel: 'output y' }), N = plane(v, 'Nyquist plot at the same gain', [-2.3, 1], [-1.6, 1.6], { height: 300 }), R = panel(v, 'Growth rate of the oscillation', { x: [0.12, 3.6], y: [-0.4, 0.15], xlabel: 'gain k', ylabel: '1/s', height: 300 });
  const V = panel(v, 'What the controller asks for, and what it can give', { full: true, height: 350, x: [0, 80], y: [-3, 3], xlabel: 'time (s)', ylabel: 'control signal' }), D = panel(v, 'Size of the lasting oscillation', { x: [3.3, 41.5], y: [-0.25, 7], xlabel: 'gain K', ylabel: 'amplitude of the demand', height: 300 }), N2 = plane(v, 'Nyquist plot at the same gain', [-5.6, 2.5], [-3.2, 3.2], { height: 300 });
  const E = panel(v, 'Error after a step, as a share of the step', { full: true, height: 350, x: [0, 20], y: [-2, 2], xlabel: 'time (s)', ylabel: 'error ÷ step' }), J = panel(v, 'Which steps does it survive?', { x: [0.092, 4.4], y: [0.88, 66], xlog: true, ylog: true, xlabel: 'gain factor', ylabel: 'size of the step', height: 300 }), N3 = plane(v, 'Nyquist plot at the same gain', [-3.2, 1.6], [-1.8, 1.8], { height: 300 });
  const legend = legends(v), rate = memo(() => seq(0.2, 3.5, 66, (x) => [x, M.slowMode(LOOPS.motor, x)?.rate ?? null])), step = memo((g) => M.stepResponse(LOOPS.motor, g, 40, 800)), lim = memo((g) => [M.limited(g, { end: 80 }), M.limited(g, { end: 80, limit: Infinity })]), sizes = memo(() => [[4, 0], [8, 0], ...[8.03, 8.15, 8.4, 9, 10, 12, 15, 20, 25, 30, 35, 40].map((x) => [x, M.settled(x, { end: 110 }).v])]), now = memo((g) => M.settled(g)), trip = memo((r, g) => [M.triple(r, g), M.triple(r, g, { limit: Infinity, end: 40 })]);
  /** Largest step survived: log-log straight between the computed points. */
  const largest = (g) => { if (g <= 0.125) return 0; for (let i = 1; i < LARGEST.length; i++) if (g <= LARGEST[i][0]) { const [a, x] = LARGEST[i - 1], [b, y] = LARGEST[i]; return x * (y / x) ** (Math.log(g / a) / Math.log(b / a)); } return LARGEST[LARGEST.length - 1][1]; }; let read = '';
  v.render(() => {
    const m = mode.value; vis([k], m === 'step'); vis([K], m === 'limit'); vis([size, part], m === 'less'); [Y, N, R].forEach((s) => show(s, m === 'step')); [V, D, N2].forEach((s) => show(s, m === 'limit')); [E, J, N3].forEach((s) => show(s, m === 'less'));
    if (m === 'step') {
      const L = LOOPS.motor, g = k.value, c = M.count(L, g), q = M.slowMode(L, g), rows = step(g, g), edge = c.edge, out = rows.find((r) => r[1] > 3 || r[1] < -1), env = (s) => seq(0, 40, 200, (t) => [t, clamp(1 + s * q.size * Math.exp((edge ? 0 : q.rate) * t), -1.4, 3.4)]);
      legend([['blue', 'the loop, and its step response'], ['green', 'the target, 1'], ['orange', 'envelope: grows or fades at the rate of the slowest pole pair'], ['gold', 'your gain', { dot: true }]]);
      Y.hline(1, { color: 'green', width: 1.5 }); Y.path(env(1), { color: 'orange', width: 1.8, dash: true }); Y.path(env(-1), { color: 'orange', width: 1.8, dash: true }); Y.path(rows.map(([t, y]) => [t, clamp(y, -1.6, 3.6)]), { color: 'blue', width: 2.5 }); if (out) Y.text(`leaves the chart after ${fixed(out[0], 0)} s`, 39.5, 3, { align: 'right', dy: 16, size: 13, color: 'ink', plate: true });
      nyquist(N, L, { g }); critical(N); R.hline(0, { color: 'muted', width: 1.5 }); R.path(rate('r').filter((r) => r[1] !== null), { color: 'orange', width: 3 }); R.vline(2, { color: 'muted', width: 1.2, dash: true }); R.dot(g, edge ? 0 : q.rate, { color: 'gold', r: 7 }); R.text('limit k = 2', 2, -0.4, { dx: 6, dy: -12, size: 12, color: 'ink' });
      const per = 2 * Math.PI / q.w, dbl = Math.LN2 / Math.abs(q.rate);
      read = `${edge ? 'k = 2: the curve runs exactly through −1. The oscillation neither grows nor fades.' : c.Z ? `The curve has gone round −1 (N = 2, P = 0): **${poles(c.Z)}**. The swing grows at ${sig(q.rate)} per second and doubles every ${sig(dbl)} s, or every ${sig(dbl / per, 2)} swings.` : `The curve passes to the right of −1: **stable**. The swing fades at ${sig(-q.rate)} per second and halves every ${sig(dbl)} s. The gain could still grow by the factor ${sig(2 / g)}.`}\nOne swing takes ${sig(per)} s.`;
    } else if (m === 'limit') {
      const g = K.value, [a, b] = lim(g, g), s = now(g, g), top = Math.max(1.6, 1.25 * (s.v || 0)), c = M.count(LOOPS.lags, g), gone = b.find((r) => Math.abs(r[1]) > top), cut = gone ? b.slice(0, b.indexOf(gone) + 1) : b, late = a.slice(Math.floor(a.length * 0.85)).reduce((x, r) => Math.max(x, Math.abs(r[1])), 0);
      legend([['blue', 'what the controller asks for'], ['green', 'what it delivers: never beyond ±1'], ['orange', `the same loop without a limit${gone ? ', until it leaves the chart' : ''}`, { dash: true }], ['red', 'lasting amplitude for each gain'], ['gold', 'your gain', { dot: true }], ['purple', 'Nyquist curve of the linear loop']]);
      V.setView([0, 80], [-top, top]); V.path(cut.map((r) => [r[0], clamp(r[1], -1.3 * top, 1.3 * top)]), { color: 'orange', width: 1.6, dash: true }); V.path(a.map((r) => [r[0], r[2]]), { color: 'green', width: 5, alpha: 0.55 }); V.path(a.map((r) => [r[0], r[1]]), { color: 'blue', width: 2.2 });
      if (gone) { const right = gone[0] > 40, y = Math.sign(gone[1]) * top; V.text(right ? 'without a limit →' : '← without a limit', gone[0], y, { align: right ? 'right' : 'left', dx: right ? -6 : 6, dy: 14 * Math.sign(gone[1]), size: 13, color: 'ink', plate: true }); }
      D.path(sizes('s'), { color: 'red', width: 3 }); D.dot(g, s.v, { color: 'gold', r: 7 }); D.text('limit K = 8', 8, 6.6, { size: 12, color: 'ink', dx: 6 }); D.vline(8, { color: 'muted', width: 1.2, dash: true }); nyquist(N2, LOOPS.lags, { g, color: 'purple' }); critical(N2);
      read = c.edge ? 'K = 8, the limit itself: the small swing keeps its size, whatever that size is, as long as the demand stays below 1.' : c.Z ? `The linear loop is unstable, and without a limit the swing would grow for ever${gone ? ` (off the chart after ${fixed(gone[0], 0)} s)` : ''}. With the limit it settles at a demand of **±${fixed(s.v, 2)}** and ${fixed(s.w, 2)} rad/s; the output then swings by ±${fixed(s.y, 3)}.${late < 0.97 * s.v ? ' At the end of the chart it is still growing towards that.' : ''}` : `Below the limit K = 8 the push of 0.02 dies away, and the demand stays below 1, so the limit is never touched.`;
    } else {
      const r = size.value, g = part.value, c = M.count(LOOPS.triple, g), [a, b] = trip(`${r}|${g}`, r, g), most = largest(g), settle = !a.far && Math.abs(a.rows[a.rows.length - 1][1]) < 0.02 * r, high = 1.25 * Math.max(1, ...a.rows.filter((q) => q[0] <= 40).map((q) => Math.min(1.8, Math.abs(q[1] / r))));
      legend([['blue', 'without a limit: the linear loop'], ['red', 'with its error signal held between ±1'], ['green', 'steps the limited loop survives', { area: true }], ['gold', 'your setting', { dot: true }]]);
      // 20 s show the whole story unless one of the two curves is still on its way then
      const still = (rows) => rows.findLast((q) => Math.abs(q[1]) > 0.05 * r)?.[0] ?? 0, gone = a.rows.find((q) => Math.abs(q[1] / r) > high), end = Math.max(still(b.rows), gone ? gone[0] : still(a.rows)) > 19.5 ? 40 : 20;
      E.setView([0, end], [-high, high]); E.hline(0, { color: 'muted', width: 1.5 }); E.path(b.rows.map((q) => [q[0], clamp(q[1] / r, -2 * high, 2 * high)]), { color: 'blue', width: 2.2 }); E.path(a.rows.map((q) => [q[0], clamp(q[1] / r, -2 * high, 2 * high)]), { color: 'red', width: 2.8 }); if (gone && gone[0] < end) E.text(`red leaves the chart after ${fixed(gone[0], 0)} s`, 0.01 * end, -high, { dy: -14, size: 13, color: 'ink', plate: true });
      const edgeLine = [[0.127, 1], ...LARGEST]; J.poly([[0.127, 1], ...LARGEST, [4, 1]], { fill: 'green', fillAlpha: 0.3, color: 'green', width: 2 }); J.vline(0.125, { color: 'muted', width: 1.5, dash: true }); J.dot(g, r, { color: 'gold', r: 7 }); J.text('settles', 1.6, 3, { size: 13, color: 'ink' }); J.text('runs away', 0.32, 28, { size: 13, color: 'ink', align: 'center' }); nyquist(N3, LOOPS.triple, { g }); critical(N3);
      read = `${c.edge ? 'Factor 1/8: the linear loop is on its limit.' : c.Z ? `Factor ${sig(g)} is below 1/8: even the linear loop has ${poles(c.Z)}. **Too little gain has broken it.**` : `Linear loop: stable for every step, phase margin ${fixed(M.margins(LOOPS.triple, g).lag.pm, 1)}°.`}\nLimited loop, step ${fixed(r, 1)}: ${a.far ? '**the error grows without end in this model**' : settle ? 'the error dies out' : 'not settled after 60 s'}. ${most ? `The largest step it survives at this factor is about ${sig(most)}.` : ''}`;
    }
  });
  v.readout(() => read);
}
