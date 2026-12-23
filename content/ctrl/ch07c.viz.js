// Visualizations for Control 7.10–7.13. Models: ch07c.model.shared.js; tables computed with them: ch07c.data.shared.js.
// Frequencies in rad/s, angles in degrees on the page. Negative unity feedback, critical point −1.
import * as H from './ch07c.model.shared.js';
import { stepExact } from './ch02.shared.js';
import { CLOUD, FAMILIES } from './ch07c.data.shared.js';

const { clamp, DEG, dB } = H;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, x: [0, 1], y: [0, 1], ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const logs = (a, b, n) => seq(Math.log(a), Math.log(b), n, Math.exp);
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean));
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
/** n significant figures without an exponent. */
const sig = (x, n = 3) => { if (Math.abs(x) < 1e-9) return '0'; const r = Number(x.toPrecision(n)), e = Math.floor(Math.log10(Math.abs(r))); return fixed(r, clamp(n - 1 - e, 0, 9)); };
const snap = (x, step) => Number((Math.round(x / step) * step).toFixed(6));
const signed = (x, d = 1) => { const s = fixed(x, d); return Number(s.replace('−', '-')) > 0 ? `+${s}` : s; };
const RAD = 'rad/s';
/** Only a touch near a visible handle belongs to the picture; elsewhere a finger scrolls the page. */
function letScroll(s) { s.canvas.style.touchAction = 'pan-y'; s.canvas.addEventListener('touchstart', (e) => { const r = s.canvas.getBoundingClientRect(), t = e.touches[0], X = t.clientX - r.left, Y = t.clientY - r.top; if (s.handles.some((h) => h.visible !== false && Math.hypot(s.X(h.x) - X, s.Y(h.y) - Y) < 28)) e.preventDefault(); }, { passive: false }); }
/** A point at a distance in pixels from data coordinates. */
const off = (s, x, y, dx, up) => s.inv(s.X(x) + dx, s.Y(y) - up);
/** Keep the parts of a curve inside the panel's height; where it leaves, the line ends at the edge. */
const within = (s, pts) => pts.map((p) => (p && p[1] >= s.yr[0] && p[1] <= s.yr[1] ? p : null));
const turns = (lo, hi, step) => { const out = []; for (let a = Math.ceil(lo / step) * step; a <= hi + 1e-9; a += step) out.push([a, `${a < 0 ? '−' : ''}${Math.abs(a)}°`]); return out; };

/* ── 7.10 ── */
const bridge = (r) => { const g = dB(r), k = 40 * Math.log10(1 / r / 0.03); return [[0.03, g + k], [1 / r, g], [1, 0], [r, -g], [1 / 0.03, -g - k]]; };
const SHAPES = { one: [0.03, 0.2, 1, 5, 1 / 0.03].map((w) => [w, -dB(w)]), short: bridge(2), long: bridge(5), step: [[0.03, 12], [0.3, 12], [1, 0], [1 / 0.3, -12], [1 / 0.03, -12]] };
const FORMULAS = {
  lag: { L: H.loop([1], [1, 1]), label: '$1/(s+1)$', start: 0 }, three: { L: H.loop([3], [1, 3, 3, 1]), label: '$3/(s+1)^3$', start: 0 },
  peak: { L: H.loop([1], [1, 0.2, 1]), label: '$1/(s^2+0.2s+1)$', start: 0 }, lead: { L: H.loop([10, 10], [10, 1]), label: '$10(s+1)/(s+10)$', start: 0 },
};
const W0 = 0.01, W1 = 100, PERDEC = (Math.LN10 * DEG) / Math.PI; // degrees per decade for slope 1 and weight 1
export function gainPhaseViz(v) {
  const mode = v.select('show', [{ value: 'draw', label: 'bend a gain curve' }, { value: 'loops', label: 'loops with a formula' }, { value: 'twins', label: 'same gain, more lag' }], 'draw');
  let pts = SHAPES.short.map((p) => p.slice());
  const near = (i, w, g) => { const lo = i ? pts[i - 1][0] * 1.25 : 0.02, hi = i < 4 ? pts[i + 1][0] / 1.25 : 50; pts[i] = [clamp(w, Math.max(0.02, lo), Math.min(50, hi)), clamp(g, -60, 60)]; };
  const start = Object.entries({ short: 'short −20 section', long: 'long −20 section', one: 'one slope', step: 'a step down' }).map(([k, label]) => v.button(label, () => { pts = SHAPES[k].map((p) => p.slice()); }));
  const pick = v.select('point to move', [1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) })), 2);
  const px = v.slider('its frequency (rad/s)', 0.02, 50, pts[1][0], { log: true, decimals: 2, onChange: (x) => near(pick.value - 1, x, pts[pick.value - 1][1]) }), py = v.slider('its gain (dB)', -60, 60, pts[1][1], { step: 0.5, decimals: 1, onChange: (y) => near(pick.value - 1, pts[pick.value - 1][0], y) });
  const which = v.select('loop', Object.entries(FORMULAS).map(([value, f]) => ({ value, label: f.label })), 'peak'), per = v.slider('gain samples in each decade', 1, 20, 8, { step: 1, int: true });
  const twin = v.select('hidden in the loop', [{ value: 'zero', label: 'a zero in the right half-plane' }, { value: 'delay', label: 'a delay' }, { value: 'pole', label: 'a pole in the right half-plane' }], 'zero');
  const z = v.slider('zero at s = (rad/s)', 0.2, 10, 1, { log: true }), th = v.slider('delay (s)', 0.05, 3, 0.5, { step: 0.05, decimals: 2 }), a = v.slider('pole at s = (rad/s)', 0.2, 5, 1, { log: true });
  const probe = v.slider('gold frequency ω (rad/s)', 0.05, 20, 1, { log: true }), probe2 = v.slider('gold frequency (rad/s)', 0.05, 20, 0.3, { log: true });
  const G = panel(v, 'Gain', { xlog: true, x: [W0, W1], y: [-65, 65], xlabel: 'frequency (rad/s)', ylabel: 'gain (dB)', weight: 1.2 }), P = panel(v, 'Phase', { xlog: true, x: [W0, W1], y: [-270, 0], xlabel: 'frequency (rad/s)', ylabel: 'phase', weight: 1.2 });
  const S = panel(v, 'The phase at the gold frequency, as an area', { x: [-1.5, 1.5], xlabel: 'decades from the gold frequency', ylabel: 'slope × weight (° per decade)' }), T = panel(v, 'Unit step into the loop itself (not closed)', { xlabel: 'time (s)', ylabel: 'output' });
  const hs = pts.map((p, i) => { const h = G.handle(p[0], p[1], { color: 'accent', r: 7 }); h.onDrag = () => { if (h.dragging) { near(i, h.x, h.y); pick.set(i + 1); } }; return h; });
  letScroll(G); const legend = legends(v); let read = '';
  v.shareState('gain curve', { get: () => pts.map((p) => p.slice()), validate: (d) => Array.isArray(d) && d.length === 5 && d.every((p, i) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && p[0] >= 0.02 && p[0] <= 50 && Math.abs(p[1]) <= 60 && (!i || p[0] > d[i - 1][0])), set: (d) => { pts = d.map((p) => p.slice()); } });
  const sampled = memo((L, n) => H.sampleGain(L, n)), exactCurve = memo((L, ws, s) => H.phaseCurve(L, ws, s));
  /** The slopes around ω, each times its weight: the coloured area is the phase. `rule`: the slopes that the rule of thumb takes to the left and to the right. */
  const area = (list, w, rule, phase) => {
    const n = (d) => H.slopesAt(list, w * 10 ** d)[d < 0 ? 0 : 1], us = [...logs(1e-4, 1.5, 200)], y = (d, k) => k * H.weight(d * Math.LN10) * PERDEC;
    // the tip at the middle has no end: the scale follows what lies further out than 0.03 decades
    const seen = us.filter((d) => d > 0.03).flatMap((d) => [y(d, rule[0]), y(d, rule[1]), y(d, n(d)), y(d, n(-d))]), lo = Math.min(...seen), hi = Math.max(...seen), big = Math.max(20, hi - lo); S.setView([-1.5, 1.5], [lo - 0.08 * big, hi + 0.08 * big]); S.vline(0, { color: 'gold', width: 1.5 });
    for (const q of [-1, 1]) { const line = us.map((d) => [q * d, clamp(y(d, n(q * d)), S.yr[0], S.yr[1])]); S.poly([[0, 0], ...[[0, line[0][1]]], ...line, [q * 1.5, 0]], { fill: 'accent', fillAlpha: 0.3, stroke: false }); S.path(line, { color: 'accent', width: 2 }); S.path(us.map((d) => [q * d, clamp(y(d, rule[q < 0 ? 0 : 1]), S.yr[0], S.yr[1])]), { color: 'orange', width: 2, dash: true }); }
    S.hline(0, { color: 'muted', width: 1 }); const side = -S.yr[0] > S.yr[1] ? 'b' : 't';
    S.corner(`area ${fixed(phase, 1)}°`, `${side}l`, { color: 'accent', weight: 600, plate: true }); if (rule[0] === rule[1]) S.corner(`dashed ${fixed(90 * rule[0], 1)}°`, `${side}r`, { color: 'orange', weight: 600, plate: true });
  };
  const frame = (w, g, list) => { const all = list.filter(Number.isFinite), lo = Math.min(-190, Math.floor((Math.min(...all) - 12) / 45) * 45), hi = Math.max(10, Math.ceil((Math.max(...all) + 8) / 45) * 45); P.setView([W0, W1], [lo, hi]); P.setTicks(undefined, turns(lo, hi, [45, 90, 180, 360, 720, 1440, 2880].find((d) => turns(lo, hi, d).length <= 7))); P.hline(-180, { color: 'muted', width: 1.3, dash: true }); G.hline(0, { color: 'muted', width: 1.3, dash: true }); for (const s of [G, P]) s.vline(w, { color: 'gold', width: 1.5 }); };
  v.render(() => {
    const m = mode.value, dr = m === 'draw', lo = m === 'loops', tw = m === 'twins', w = (lo ? probe2 : probe).value, ws = logs(W0, W1, 240); vis([probe], !lo); vis([probe2], lo); vis([...start, pick, px, py], dr); vis([which, per], lo); vis([twin], tw); vis([z], tw && twin.value === 'zero'); vis([th], tw && twin.value === 'delay'); vis([a], tw && twin.value === 'pole'); show(S, !tw); show(T, tw);
    hs.forEach((h, i) => { h.visible = dr; h.set(...pts[i]); }); px.set(pts[pick.value - 1][0]); py.set(pts[pick.value - 1][1]);
    if (dr) {
      const curve = ws.map((x) => [x, H.leastPhase(pts, x)]), n = H.slopes(pts), at = H.leastPhase(pts, w), [s0, s1] = H.slopesAt(pts, w), bend = 20 * Math.abs(s1 - s0) >= 0.05, rule = [], ends = [W0, pts[1][0], pts[2][0], pts[3][0], W1]; n.forEach((k, i) => rule.push([ends[i], 90 * k], [ends[i + 1], 90 * k]));
      legend([['accent', 'your gain curve, and the least phase that goes with it'], ['accent', 'slope × weight at every place: the area is the phase', { area: true }], ['orange', 'rule of thumb: 90° for every 20 dB per decade of slope at that place', { dash: true }], ['gold', 'the frequency looked at'], ['muted', '0 dB and −180°', { dash: true }]]);
      G.setView([W0, W1], [-65, 65]); frame(w, 0, [...curve.map((p) => p[1]), ...rule.map((p) => p[1])]);
      G.path([[W0, H.gainOf(pts, W0)], ...pts, [W1, H.gainOf(pts, W1)]], { color: 'accent', width: 3 }); pts.forEach((p, i) => G.text(String(i + 1), p[0], p[1], { size: 13, dx: p[1] > 50 ? -13 : 0, dy: p[1] > 50 ? 5 : -13, align: 'center', color: i + 1 === pick.value ? 'accent' : 'muted', weight: i + 1 === pick.value ? 700 : 400 }));
      P.path(rule, { color: 'orange', width: 2, dash: true }); P.path(curve, { color: 'accent', width: 3 }); P.dot(w, at, { color: 'gold', r: 6 }); const gw = H.gainOf(pts, w); if (Math.abs(gw) <= 65) G.dot(w, gw, { color: 'gold', r: 5 }); area(pts, w, bend ? [s0, s1] : [s1, s1], at);
      const { cross: c, touch, flat } = H.zeroes(pts), place = (q) => `${sig(q)} ${RAD}`, spot = (q) => (q < 1e-3 || q > 1e3 ? 'far outside the picture' : `at ${place(q)}`), hidden = c.filter((q) => q.w < W0 || q.w > W1).length;
      const slope = bend ? `At ${place(w)} the curve has a corner: ${fixed(20 * s0, 1)} dB per decade before, ${fixed(20 * s1, 1)} after. The rule gives ${fixed(90 * s0, 1)}° or ${fixed(90 * s1, 1)}°` : `At ${place(w)} the curve ${Math.abs(s1) < 0.0025 ? 'is flat' : `${s1 < 0 ? 'falls' : 'rises'} by ${fixed(20 * Math.abs(s1), 1)} dB per decade`}. The rule says ${fixed(90 * s1, 1)}°`;
      const zero = flat.length ? `The curve runs along 0 dB ${flat[0][0] === 0 ? (flat[0][1] === Infinity ? 'everywhere' : `up to ${place(flat[0][1])}`) : flat[0][1] === Infinity ? `from ${place(flat[0][0])} on` : `from ${sig(flat[0][0])} to ${place(flat[0][1])}`}: no single crossover.` : c.length > 1 ? `The curve crosses 0 dB ${c.length} times${hidden ? ` (${hidden} outside the picture)` : ''}: no single crossover.` : c.length ? (c[0].up ? `The curve crosses 0 dB once, ${spot(c[0].w)}, on its way up.` : `The curve crosses 0 dB ${spot(c[0].w)}; the phase margin there is **${fixed(180 + H.leastPhase(pts, c[0].w), 1)}°**.`) : touch.length ? '' : 'The curve never crosses 0 dB, so there is no phase margin.';
      read = `${slope}; the exact least phase is **${fixed(at, 1)}°**.\n${zero}${touch.length && !flat.length ? `${zero ? ' It also touches' : 'The curve only touches'} 0 dB at ${touch.map((q) => sig(q)).join(' and ')} ${RAD}.` : ''}`; return;
    }
    if (lo) {
      const f = FORMULAS[which.value], list = sampled(which.value + per.value, f.L, per.value), ex = exactCurve(which.value, f.L, ws, f.start), rule = ws.map((x) => [x, 90 * H.slopeAt(f.L, x)]), at = H.leastPhase(list, w), run = logs(W0, w, 160), truth = H.phaseCurve(f.L, run, f.start).at(-1), sl = 90 * H.slopeAt(f.L, w), dots = logs(W0, W1, 40).map((x) => [x, H.leastPhase(list, x)]), gs = list.filter((p) => p[0] >= W0 * 0.999 && p[0] <= W1 * 1.001);
      legend([['accent', 'gain and phase from the formula'], ['accent', 'slope between samples × weight: the area is the phase', { area: true }], ['green', 'gain samples, and the phase found from them alone', { dot: true }], ['orange', 'rule of thumb from the slope at that place', { dash: true }], ['gold', 'the frequency looked at'], ['muted', '0 dB and −180°', { dash: true }]]);
      const top = Math.max(...gs.map((p) => p[1])) + 8, bot = Math.max(-65, Math.min(...gs.map((p) => p[1]))) - 5; G.setView([W0, W1], [bot, top]); frame(w, 0, [...ex, ...rule.map((p) => p[1]), ...dots.map((p) => p[1])]);
      G.path(within(G, ws.map((x) => [x, dB(H.abs(H.at(f.L, x)))])), { color: 'accent', width: 3 }); gs.forEach((p) => { if (p[1] >= bot) G.dot(p[0], p[1], { color: 'green', r: per.value > 12 ? 2.2 : 3.2 }); }); const gw = dB(H.abs(H.at(f.L, w))); if (gw > bot) G.dot(w, gw, { color: 'gold', r: 5 });
      P.path(rule, { color: 'orange', width: 2, dash: true }); P.path(ws.map((x, i) => [x, ex[i]]), { color: 'accent', width: 3 }); dots.forEach((p) => P.dot(p[0], p[1], { color: 'green', r: 3 })); P.dot(w, truth, { color: 'gold', r: 6 }); area(list, w, [sl / 90, sl / 90], at);
      const wrong = Math.min(Math.abs(sl), Math.abs(truth)) > 1 && sl * truth < 0;
      read = `At ${sig(w)} ${RAD}, from the gain samples alone: **${fixed(at, 1)}°**. From the formula of the loop: **${fixed(truth, 1)}°**.\nThe rule of thumb gives ${fixed(sl, 1)}°${wrong ? ', with the wrong sign' : ''}.`; return;
    }
    const k = twin.value, base = k === 'pole' ? H.loop([a.value], [a.value, 1]) : H.loop([1], [1, 1]), other = k === 'zero' ? H.loop([z.value, -1], H.pmul([z.value, 1], [1, 1])) : k === 'delay' ? H.loop([1], [1, 1], th.value) : H.loop([a.value], [-a.value, 1]), least = ws.map((x) => [x, -Math.atan(k === 'pole' ? x / a.value : x) * DEG]);
    const extra = (x) => (k === 'zero' ? 2 * Math.atan(x / z.value) : k === 'delay' ? x * th.value : 2 * Math.atan(a.value / x)) * DEG, lag = extra(w), here = -Math.atan(k === 'pole' ? w / a.value : w) * DEG, true2 = least.map((p) => [p[0], p[1] - extra(p[0])]), end = 6;
    legend([['accent', 'the loop with the least phase'], ['red', 'its twin with the same gain', { dash: true }], ['gold', 'the frequency looked at'], ['muted', '0 dB and −180°', { dash: true }]]);
    G.setView([W0, W1], [-65, 20]); frame(w, 0, [...least.map((p) => p[1]), ...true2.map((p) => Math.max(p[1], -400))]); G.path(within(G, ws.map((x) => [x, dB(H.abs(H.at(base, x)))])), { color: 'accent', width: 5 }); G.path(within(G, ws.map((x) => [x, dB(H.abs(H.at(other, x)))])), { color: 'red', width: 2.2, dash: true }); const g0 = dB(H.abs(H.at(base, w))); G.dot(w, g0, { color: 'gold', r: 5 });
    P.path(least, { color: 'accent', width: 3 }); P.path(within(P, true2), { color: 'red', width: 2.5, dash: true }); if (lag > 3 && here - lag >= P.yr[0]) P.arrow(w, here, w, here - lag, { color: 'gold', width: 3, head: 9 }); P.dot(w, here, { color: 'accent', r: 5 }); if (here - lag >= P.yr[0]) P.dot(w, here - lag, { color: 'red', r: 5 });
    T.setView([0, end], [-1.1, 2.6]); T.hline(0, { color: 'muted', width: 1 }); const st = (L, d = 0) => { const y = stepExact(v.M, { num: L.num, den: L.den }, end, 240); return y.t.map((t, i) => [t + d, y.y[i]]).filter((p) => p[0] <= end); }; T.path(st(base), { color: 'accent', width: 3 }); T.path(within(T, k === 'delay' ? [[0, 0], ...st({ ...other, delay: 0 }, th.value)] : st(other)), { color: 'red', width: 2.5, dash: true });
    if (k === 'pole' && Math.exp(a.value * end) - 1 > 2.6) T.corner('the twin runs off the chart', 'br', { color: 'red' });
    read = `At ${sig(w)} ${RAD} both loops have the gain ${fixed(g0, 1)} dB. The least phase is ${fixed(here, 1)}°, the twin’s is **${fixed(here - lag, 1)}°**.\nThe other ${fixed(lag, 1)}° of lag cannot be seen in the gain.`;
  });
  v.readout(() => read);
}

/* ── 7.11 ── */
const twoLoops = (c) => H.loop([100, 0.2, 1 + c], [0, 100, 0.2, 1]); // 1/s + c s/(s² + 0.2 s + 100)
const little = (x) => (x < 0.05 ? sig(x, 1) : fixed(x, 1));
const secs = (t) => (t >= 100 ? 'more than 100' : sig(t, 4));
export function delayViz(v) {
  const mode = v.select('show', [{ value: 'one', label: 'one crossing' }, { value: 'many', label: 'a loop with a resonance' }], 'one');
  const K = v.slider('gain K of K/(s+1)³', 0.5, 7.5, 3, { step: 0.1, decimals: 1 }), t1 = v.slider('delay θ (s)', 0, 3, 0.4, { step: 0.02, decimals: 2 });
  const c = v.slider('strength c of the resonance', 0, 0.8, 0.4, { step: 0.01, decimals: 2 }), t2 = v.slider('delay θ in the loop (s)', 0, 1.7, 0.1, { step: 0.01, decimals: 2 });
  const N = panel(v, 'The loop curve L(iω), ω from 0 up', { x: [-2.6, 2.6], y: [-2.3, 2.3], equal: true, height: 360, xlabel: 'real part', ylabel: 'imaginary part' }), A = panel(v, 'Angle left before −1', { height: 360, xlabel: 'delay θ (s)', ylabel: 'phase margin (°)' }), B = panel(v, 'Which crossing does the delay reach first?', { height: 360, weight: 1.3, x: [0, 12], y: [0, 1080], xlabel: 'crossover frequency (rad/s)', ylabel: 'clockwise angle to −1' });
  const R = panel(v, 'Unit step into the closed loop, with this delay', { full: true, height: 230, xlabel: 'time (s)', ylabel: 'output' });
  const legend = legends(v); let read = '';
  const step1 = memo((L, T, n) => H.stepDelayed(L, T, n)), cross = memo((L) => H.crossovers(L)), curve1 = memo((L) => logs(1e-3, 60, 900).map((w) => [w, H.at(L, w)])), curve2 = memo((L) => [...logs(0.2, 8, 160), ...seq(8.02, 12, 420, (w) => w), ...logs(12.05, 60, 90)].map((w) => [w, H.at(L, w)]));
  const turned = (list, th) => list.map(([w, z]) => { const q = Math.cos(w * th), s = Math.sin(w * th); return [z[0] * q + z[1] * s, z[1] * q - z[0] * s]; });
  const plane = (list, th) => { N.curve((a) => [Math.cos(a), Math.sin(a)], 0, H.TAU, { color: 'muted', width: 1.3, dash: true }); N.hline(0, { color: 'faint', width: 1 }); N.vline(0, { color: 'faint', width: 1 }); if (th) N.path(list.map((p) => p[1]), { color: 'purple', width: 2, dash: true }); N.path(turned(list, th), { color: 'accent', width: 3 }); N.dot(-1, 0, { color: 'red', r: 6 }); };
  /** The arc from a point on the unit circle clockwise to −1. */
  const arc = (z, left) => { const from = Math.atan2(z[1], z[0]); if (Math.abs(left) > 0.02) N.curve((u) => [1.0 * Math.cos(from - u), Math.sin(from - u)], 0, left, { color: left > 0 ? 'green' : 'red', width: 5, alpha: 0.75 }); };
  const respond = (y, T, end) => { const lo = Math.min(...y), hi = Math.max(...y), top = clamp(hi, 1.4 * end, 3.2), bot = clamp(lo, -1.8, -0.15); R.setView([0, T], [bot - 0.1, top + 0.15]); R.hline(end, { color: 'muted', width: 1.2, dash: true }); const pts = Array.from(y, (q, i) => [(i * T) / (y.length - 1), q]); R.path(within(R, pts), { color: 'accent', width: 2.5 }); if (hi > R.yr[1] || lo < R.yr[0]) R.corner('leaves the chart', 'tr', { color: 'accent', plate: true }); };
  /** Every crossing at its angle (and full turns more), a ray from the corner to it, and the delay that is the slope of that ray. */
  const marks = (x, roof, first) => {
    const all = x.flatMap((q) => { const out = []; for (let a = q.lag; a * DEG <= roof; a += H.TAU) out.push({ w: q.w, y: a * DEG, t: a / q.w, color: q.up ? 'green' : 'red' }); return out; });
    x.forEach((q) => B.line(q.w, 0, q.w, roof, { color: 'muted', width: 1, dash: [2, 4] })); all.forEach((q) => B.line(0, 0, q.w, q.y, { color: q.color, width: q.t === first ? 2.5 : 1, alpha: q.t === first ? 0.9 : 0.55 })); all.forEach((q) => B.dot(q.w, q.y, { color: q.color, r: 5.5 }));
    // the two crossings near 10 rad/s share one column of labels; labels too close to each other are moved apart
    const near10 = all.filter((q) => q.w > 5).sort((p, q) => p.y - q.y), edge = near10.length ? B.X(Math.min(...near10.map((q) => q.w))) - 13 : 0; let floor = B.Y(0) - 10;
    for (const q of near10) { const Y = Math.min(floor, B.Y(q.y)); floor = Y - 22; if (Y > B.Y(roof) + 8) B.text(`${sig(q.t)} s`, B.inv(edge, Y)[0], B.inv(edge, Y)[1], { size: 13, color: q.color, align: 'right', baseline: 'middle', plate: true }); }
    for (const q of all) if (q.w <= 5 && B.Y(q.y) > B.Y(roof) + 8) B.text(`${sig(q.t)} s`, q.w, q.y, { size: 13, color: q.color, dx: 13, baseline: 'middle', plate: true });
  };
  v.render(() => {
    const one = mode.value === 'one'; vis([K, t1], one); vis([c, t2], !one); show(A, one); show(B, !one);
    if (one) {
      const k = K.value, th = t1.value, L = H.loop([k], [1, 3, 3, 1]), x = cross(`a${k}`, L), list = curve1(k, L), lim = x.length ? x[0].lag / x[0].w : Infinity, y = step1(`${k}|${th}`, { ...L, delay: th }, 40, 2000), has = x.length > 0, left = has ? x[0].lag - th * x[0].w : 0;
      legend([th > 0 && ['purple', 'the loop without delay', { dash: true }], ['accent', 'the loop with the delay, and its response'], has && ['gold', 'the crossover, where |L| = 1', { dot: true }], has && ['green', 'the angle left before −1'], ['red', has && lim < 3 ? 'the critical point −1, and angles gone past it' : 'the critical point −1', { dot: true }], ['muted', 'unit circle; final value', { dash: true }]]);
      plane(list, th); if (has) { const z = H.at({ ...L, delay: th }, x[0].w); arc(z, clamp(left, -Math.PI, 2 * Math.PI)); N.dot(z[0], z[1], { color: 'gold', r: 6.5 }); }
      if (has) { const top = x[0].lag * DEG, low = top - 3 * x[0].w * DEG, lo = Math.min(-30, low); A.setTitle('Angle left before −1'); A.setView([0, 3], [lo * 1.08, top + 15]); A.setTicks(undefined, turns(lo * 1.08, top + 15, top - lo > 270 ? 90 : 45)); A.hline(0, { color: 'red', width: 1.5 }); if (lim < 3) { A.line(0, top, lim, 0, { color: 'green', width: 3 }); A.line(lim, 0, 3, low, { color: 'red', width: 3 }); } else A.line(0, top, 3, low, { color: 'green', width: 3 }); A.dot(th, left * DEG, { color: 'gold', r: 7 }); } else { A.setTitle('No crossover: no angle to lose'); A.setView([0, 3], [0, 1]); A.setTicks(undefined, []); A.vline(th, { color: 'accent', width: 2 }); A.text('|L| stays below 1:', 1.5, 0.62, { size: 14, align: 'center', color: 'ink', plate: true }); A.text('every delay is harmless', 1.5, 0.5, { size: 14, align: 'center', color: 'ink', plate: true }); }
      respond(y, 40, k / (1 + k));
      read = !has ? `With K = ${fixed(k, 1)} the gain of the loop is ${k === 1 ? 'never above 1 at any frequency ω > 0' : 'below 1 at every frequency'}. No delay, however long, makes this loop unstable.` : `Crossover at ${sig(x[0].w)} ${RAD}, phase margin ${fixed(x[0].lag * DEG, 1)}° without delay. The delay takes ${fixed(th * x[0].w * DEG, 1)}°; ${left > 0 ? `**${little(left * DEG)}°** are left` : `the crossover is **${little(-left * DEG)}°** past −1`}.\nDelay margin **${secs(lim)} s**: ${left > 0 ? 'the closed loop is stable.' : 'the closed loop is unstable.'}`; return;
    }
    const s = c.value, th = t2.value, L = twoLoops(s), x = cross(`b${s}`, L), list = curve2(s, L), m = H.delayMargin(x), ev = H.delayEvents(x, 1.7), n = H.rightRoots(x, th), y = step1(`${s}|${th}`, { ...L, delay: th }, 20, 2000), first = x[0], back = x.some((q) => q.up);
    legend([['accent', 'the loop with the delay, and its response'], th > 0 && ['purple', 'the loop without delay', { dash: true }], th > 0 && ['orange', 'angle the delay takes at each frequency, ω θ', { dash: true }], ['gold', 'crossings of the unit circle', { dot: true }], ['red', 'the point −1; crossings where a root pair becomes unstable, and at which delay', { dot: true }], back && ['green', 'crossings where a root pair becomes stable again, and at which delay', { dot: true }], ['muted', 'unit circle; each crossover frequency; final value', { dash: true }]]);
    plane(list, th); x.forEach((q) => { const z = H.at({ ...L, delay: th }, q.w); N.dot(z[0], z[1], { color: 'gold', r: 5.5 }); });
    const need = Math.max(12 * th, ...x.map((q) => q.lag)) * DEG, roof = [270, 360, 720].find((q) => q >= need) ?? 1200; B.setView([0, 12], [0, roof]); B.setTicks(undefined, turns(0, roof, roof <= 360 ? 90 : 180)); if (th) B.poly([[0, 0], [12, 12 * th * DEG], [12, 0]], { fill: 'orange', fillAlpha: 0.16, stroke: false }); if (th) B.line(0, 0, 12, 12 * th * DEG, { color: 'orange', width: 3, dash: true }); marks(x, roof, m.t);
    respond(y, 20, 1);
    const next = ev.find((e) => e.t > th && H.rightRoots(x, e.t + 1e-9) === 0), again = ev.find((e) => !e.into);
    read = `${x.length === 1 ? 'One crossing' : `${x.length === 2 ? 'Two' : 'Three'} crossings`}. Delay margin **${sig(m.t, 4)} s**, set at ${sig(m.w)} ${RAD}${x.length > 1 ? `; the lowest crossing alone would promise ${sig(first.lag / first.w)} s` : ''}.\nAt θ = ${fixed(th, 2)} s the closed loop has **${n || 'no'} root${n === 1 ? '' : 's'}** in the right half-plane${n ? `: unstable${next && again ? ` (stable again after ${sig(next.t, 4)} s)` : ''}` : th > m.t ? ': stable again, past the margin' : ': stable'}.`;
  });
  v.readout(() => read);
}

/* ── 7.12 ── */
const PLANTS = {
  lags: { L: H.loop([1], [0, 1, 2, 1]), label: '$k/(s(s+1)^2)$', grab: 0.7, w: [0.05, 10] },
  double: { L: H.loop([1, 1], [0, 0, 1, 0.1]), label: '$k(s+1)/(s^2(0.1s+1))$', grab: 1.2, w: [0.1, 60] },
  light: { L: H.times(H.RESONANT, 1 / 0.38), label: 'light resonance', grab: 0.5, w: [0.03, 5] },
};
const LEVELS = [12, 6, 3, 1, 0, -3, -6, -12, -20].map((d) => [d, H.mContour(H.ratio(d))]), LEFT = -300, RIGHT = -50;
export function nicholsViz(v) {
  const mode = v.select('show', [{ value: 'slide', label: 'slide the loop' }, { value: 'map', label: 'where the contours come from' }, { value: 'rule', label: 'a design rule of 1947' }], 'slide');
  const which = v.select('loop', Object.entries(PLANTS).map(([value, p]) => ({ value, label: p.label })), 'lags'), gain = v.slider('gain k (dB)', -20, 20, -2, { step: 0.1, decimals: 1 });
  const Md = v.slider('closed-loop gain M (dB)', -12, 12, 3, { step: 0.1, decimals: 1 }), psi = v.slider('closed-loop phase (°)', -350, -10, -110, { step: 1, int: true });
  const len = v.slider('length of the −20 section (dB)', 6, 40, 15, { step: 1, int: true }), place = v.slider('crossover: share of the section from its high end (%)', 0, 100, 60, { step: 1, int: true });
  const C = panel(v, 'Loop gain against loop phase', { height: 400, weight: 1.35, x: [LEFT, RIGHT], y: [-28, 28], xlabel: 'phase of L', ylabel: 'gain of L (dB)' });
  const T = panel(v, 'Closed-loop gain |T|', { height: 400, xlog: true, xlabel: 'frequency (rad/s)', ylabel: '|T| (dB)' }), Z = panel(v, 'The same in the plane of L', { height: 400, equal: true, xlabel: 'real part of L', ylabel: 'imaginary part of L' }), Q = panel(v, 'Peak for each place of the crossover', { height: 400, x: [0, 100], xlabel: 'crossover, % from the high end', ylabel: 'closed-loop peak (dB)' });
  const hg = C.handle(-150, 0, { color: 'gold', r: 8, constrain: 'y' }), hp = C.handle(-150, 0, { color: 'gold', r: 8 });
  hg.onDrag = () => { if (hg.dragging) gain.set(clamp(snap(hg.y - dB(H.abs(H.at(PLANTS[which.value].L, PLANTS[which.value].grab))), 0.1), -20, 20)); };
  hp.onDrag = () => { if (hp.dragging) { const r = H.ratio(hp.y), z = [r * Math.cos(hp.x / DEG), r * Math.sin(hp.x / DEG)], t = H.closed(z); Md.set(clamp(snap(dB(H.abs(t)), 0.1), -12, 12)); psi.set(clamp(Math.round(H.wrap(Math.atan2(t[1], t[0]) * DEG)), -350, -10)); } };
  letScroll(C); const legend = legends(v); let read = '';
  const paths = memo((L, w) => logs(w[0] / 5, w[1] * 5, 2400).map((x) => [x, H.at(L, x)])), best = memo((n) => { let b = { M: Infinity }; const pts = []; for (let i = 0; i <= 100; i += 2) { const M = H.peakOf(H.section(n, i / 100).L, 0.02, 50 * n, 240).M; pts.push([i, dB(M)]); if (M < b.M) b = { M, f: i }; } for (let f = b.f - 2; f <= b.f + 2; f += 0.25) { if (f < 0 || f > 100) continue; const M = H.peakOf(H.section(n, f / 100).L, 0.02, 50 * n, 240).M; if (M < b.M) b = { M, f }; } return { pts, ...b }; });
  /** One contour in the chart's window, shifted from (−360°, 0°]. */
  const inside = (list) => list.map((p) => (p && p[0] >= C.xr[0] && p[0] <= C.xr[1] && p[1] >= C.yr[0] && p[1] <= C.yr[1] ? p : null));
  const chart = () => { C.setTicks(turns(LEFT, RIGHT, 60), undefined); C.vline(-180, { color: 'faint', width: 1 }); C.hline(0, { color: 'faint', width: 1 }); for (const [, list] of LEVELS) C.path(inside(list), { color: 'purple', width: 1.2, alpha: 0.75 }); C.dot(-180, 0, { color: 'red', r: 5.5 }); };
  /** The numbers sit on their own contours, spread out so that they stay apart on a narrow screen; none is written within 24 px of a point in `keep`. */
  const numbers = (...keep) => { for (const [d, x] of [[12, -180], [6, -180], [3, -225], [1, -180], [0, -259], [-3, -70], [-6, -90], [-12, -105], [-20, -118]]) { const y = H.contourLevel(H.ratio(d), x); if (d === 12 && Math.abs(C.Y(H.contourLevel(H.ratio(6), x)) - C.Y(y)) < 19) continue; if (keep.every((p) => Math.hypot(C.X(x) - C.X(p[0]), C.Y(y) - C.Y(p[1])) > 24)) C.text(fixed(d, 0), x, y, { size: 13, color: 'purple', align: 'center', baseline: 'middle', plate: true }); } };
  const trace = (list, w0 = 0) => { const out = []; let last = null; for (const [, z] of list) { const p = H.chartPoint(z); if (last && Math.abs(p[0] - last[0]) > 180) out.push(null); out.push(p); last = p; } return inside(out); };
  v.render(() => {
    const m = mode.value, sl = m === 'slide', mp = m === 'map', ru = m === 'rule'; vis([which, gain], sl); vis([Md, psi], mp); vis([len, place], ru); show(T, sl); show(Z, mp); show(Q, ru); hg.visible = sl; hp.visible = mp;
    if (mp) {
      const M = H.ratio(Md.value), a = psi.value / DEG, z = H.fromClosed(M, a), p = H.chartPoint(z), R = Math.max(2.4, 1.15 * H.abs(z)), straight = Md.value === 0, half = psi.value === -180, col = Math.abs(p[1]) > 27 ? Math.abs(p[1]) + 3 : 28;
      legend([['purple', `closed-loop gain ${fixed(Md.value, 1)} dB (thin: 12, 6, 3, 1, 0, −3 … −20 dB)`], ['teal', `closed-loop phase ${fixed(psi.value, 0)}° (dashed: ${fixed(psi.value > -180 ? psi.value - 180 : psi.value + 180, 0)}°)`], ['gold', 'the loop value L with both', { dot: true }], ['red', 'the point −1: 0 dB, −180°', { dot: true }]]);
      C.setView([-360, 0], [-col, col]); C.setTicks(turns(-360, 0, 90), undefined); C.vline(-180, { color: 'faint', width: 1 }); C.hline(0, { color: 'faint', width: 1 }); for (const [, list] of LEVELS) C.path(inside(list), { color: 'purple', width: 1, alpha: 0.45 }); C.path(inside(H.mContour(M, 720)), { color: 'purple', width: 3.5 }); C.path(inside(H.nContour(a)), { color: 'teal', width: 3 }); C.path(inside(H.nContour(a + Math.PI)), { color: 'teal', width: 1.8, dash: true }); C.dot(-180, 0, { color: 'red', r: 5.5 }); hp.set(...p);
      Z.setView([-R, R], [-R, R]); Z.hline(0, { color: 'faint', width: 1 }); Z.vline(0, { color: 'faint', width: 1 }); const ring = (x, y, r, st, from = 0, to = H.TAU) => Z.curve((u) => [x + r * Math.cos(u), y + r * Math.sin(u)], from, to, { n: 400, ...st }), mc = (q, st) => { if (q === 1) Z.vline(-0.5, st); else ring(-(q * q) / (q * q - 1), 0, q / Math.abs(q * q - 1), st); };
      for (const [d] of LEVELS) mc(H.ratio(d), { color: 'purple', width: 1, alpha: 0.45 }); mc(M, { color: 'purple', width: 3.5 });
      if (half) { Z.line(-1, 0, 0, 0, { color: 'teal', width: 3 }); Z.line(-R * 2, 0, -1, 0, { color: 'teal', width: 1.8, dash: true }); Z.line(0, 0, R * 2, 0, { color: 'teal', width: 1.8, dash: true }); } else { const n = Math.tan(a), cy = 1 / (2 * n), r = Math.sqrt(0.25 + cy * cy); const s0 = Math.atan2(-cy, 0.5), s1 = Math.atan2(-cy, -0.5), mid = [-0.5, Math.sin(a) > 0 ? cy + r : cy - r]; let e = s1; const on = (from, to) => { const u = (from + to) / 2; return Math.abs(cy + r * Math.sin(u) - mid[1]) < 1e-6 * r; }; if (e < s0) e += H.TAU; const st = { color: 'teal', width: 3 }, sd = { color: 'teal', width: 1.8, dash: true }; ring(-0.5, cy, r, on(s0, e) ? st : sd, s0, e); ring(-0.5, cy, r, on(s0, e) ? sd : st, e, s0 + H.TAU); }
      Z.dot(-1, 0, { color: 'red', r: 5.5 }); Z.dot(z[0], z[1], { color: 'gold', r: 7 });
      const o = (M * M) / (M * M - 1);
      read = `L = ${fixed(z[0], 3)} ${z[1] < 0 ? '−' : '+'} ${fixed(Math.abs(z[1]), 3)}i lies at ${fixed(p[1], 1)} dB and ${fixed(p[0], 1)}°. The closed loop there has ${fixed(Md.value, 1)} dB and ${fixed(psi.value, 0)}°.\n${straight ? 'The 0 dB contour is the straight line “real part −1/2”.' : `The gain contour is a circle: centre ${sig(-o)}, radius ${sig(M / Math.abs(M * M - 1))}.`}`; return;
    }
    if (sl) {
      const P = PLANTS[which.value], k = H.ratio(gain.value), L = H.times(P.L, k), poles = H.closedPoles(L), ok = poles.worst < 0, list = paths(which.value, P.L, P.w).map(([w, z]) => [w, [z[0] * k, z[1] * k]]), pk = H.peakOf(L, P.w[0] / 50, P.w[1] * 20, 700), flat = pk.M <= 1.0005, Mp = dB(pk.M), x = H.crossovers(L);
      legend([['accent', ok ? 'the loop, and its closed-loop gain' : 'the loop'], !ok && ['red', '|L/(1+L)|: no response, the closed loop is unstable', { dash: true }], ['purple', 'contours of equal closed-loop gain (dB); the innermost is 12'], ok && !flat && ['green', 'the highest contour the loop touches'], ['gold', 'pull here to change the gain', { dot: true }], ['red', 'the point −1: 0 dB, −180°', { dot: true }]]);
      C.setView([LEFT, RIGHT], [-28, 28]); const gz = H.chartPoint(H.at(L, P.grab)); chart(); const tp = H.chartPoint(H.at(L, pk.w)); if (ok && !flat) C.path(inside(H.mContour(pk.M, 720)), { color: 'green', width: 3 }); numbers(gz, ...(ok && !flat ? [tp] : [])); C.path(trace(list), { color: 'accent', width: 3.5 }); if (ok && !flat && Math.abs(tp[1]) < 28) C.dot(tp[0], tp[1], { color: 'green', r: 6 });
      hg.set(gz[0], clamp(gz[1], -28, 28)); hg.visible = Math.abs(gz[1]) <= 28;
      const ys = list.filter((q) => q[0] >= P.w[0] && q[0] <= P.w[1]).map(([w, z]) => [w, dB(H.abs(H.closed(z)))]), top = Math.max(8, Math.min(Mp + 4, 40)); T.setView(P.w, [-40, top]); T.hline(0, { color: 'faint', width: 1 }); T.path(within(T, ys), { color: ok ? 'accent' : 'red', width: 3, dash: !ok }); if (ok && !flat) { T.hline(Mp, { color: 'green', width: 2 }); if (Mp <= top) T.dot(clamp(pk.w, P.w[0], P.w[1]), Mp, { color: 'green', r: 6 }); }
      const pm = x.length ? Math.min(...x.map((q) => q.lag)) * DEG : null;
      read = !ok ? `The curve passes the point −1 on the wrong side: at ${fixed(gain.value, 1)} dB the closed loop is **unstable**. The contours still give |L/(1+L)|, but no steady response has this gain.` : flat ? `At ${fixed(gain.value, 1)} dB the loop meets no contour above 0 dB: the closed loop has no resonance peak.` : `The highest contour touched is **${fixed(Mp, Mp < 1 ? 2 : 1)} dB**, at ${sig(pk.w)} ${RAD}. The curve |T| has its top at the same height.\n${pm === null ? 'The loop gain is below 0 dB everywhere.' : `Phase margin ${fixed(pm, 1)}°; a peak of ${fixed(Mp, Mp < 1 ? 2 : 1)} dB promises at least ${fixed(H.promised(pk.M).phase * DEG, 1)}°.`}`; return;
    }
    const n = 10 ** (len.value / 20), f = place.value / 100, { L, w } = H.section(n, f), pk = H.peakOf(L, 0.02, 50 * n, 500), b = best(len.value, n), list = logs(0.02, 50 * n, 500).map((x) => [x, H.at(L, x)]), Mp = dB(pk.M), low = dB(b.M), hi = Math.max(...b.pts.map((q) => q[1]), Mp);
    legend([['accent', 'the loop: slopes −40, −20, −40 dB per decade; its peak'], ['purple', 'contours of equal closed-loop gain (dB); the innermost is 12'], ['green', 'the highest contour touched'], ['orange', 'the rule of 1947: a third from the high end', { dash: true }], ['teal', 'the lowest peak possible with this length', { dot: true }], ['red', 'the point −1: 0 dB, −180°', { dot: true }]]);
    C.setView([LEFT, RIGHT], [-28, 28]); chart(); const tp = H.chartPoint(H.at(L, pk.w)); C.path(inside(H.mContour(pk.M, 720)), { color: 'green', width: 3 }); numbers(tp); C.path(trace(list), { color: 'accent', width: 3.5 }); C.dot(tp[0], clamp(tp[1], -28, 28), { color: 'green', r: 6 });
    Q.setView([0, 100], [0, hi * 1.12]); Q.vline(100 / 3, { color: 'orange', width: 2, dash: true }); Q.path(b.pts, { color: 'accent', width: 3 }); Q.dot(b.f, low, { color: 'teal', r: 7 }); Q.dot(place.value, Mp, { color: 'accent', r: 7 }); const third = dB(H.peakOf(H.section(n, 1 / 3).L, 0.02, 50 * n, 300).M);
    read = `Crossover ${place.value}% of the way from the high end: peak **${fixed(Mp, 2)} dB**. At one third it is ${fixed(third, 2)} dB.\nThe lowest possible is ${fixed(low, 2)} dB, at about ${fixed(b.f, 0)}%.`;
  });
  v.readout(() => read);
}

/* ── 7.13 ── */
const YS = { peak: { i: 1, title: 'Closed-loop peak against phase margin', label: 'peak of |T| ÷ T(0)', y: [0.9, 7] }, over: { i: 2, title: 'Overshoot against phase margin', label: 'overshoot (% of the final value)', y: [0, 100] }, wide: { i: 3, title: 'Bandwidth ÷ crossover frequency', label: 'ratio', y: [1, 2.6] } };
const NAMES = { lag2: '$k/(s(s+1)^2)$', lag3: '$k/(s+1)^3$', slow: '$k(s+0.1)/(s^2(0.02s+1))$, low gain', fast: 'the same, high gain', dead: '$k\\,e^{-s}/s$', res: 'a light resonance' };
export function bandwidthViz(v) {
  const mode = v.select('show', [{ value: 'second', label: 'the second-order loop' }, { value: 'many', label: 'many other loops' }], 'second');
  const pm = v.slider('phase margin (°)', 5, 80, 45, { step: 1, int: true });
  const kind = v.select('loop', Object.entries(NAMES).map(([value, label]) => ({ value, label })), 'lag3'), what = v.select('compare', [{ value: 'over', label: 'overshoot' }, { value: 'peak', label: 'peak' }, { value: 'wide', label: 'bandwidth' }], 'over');
  const D = panel(v, 'Overshoot against phase margin', { weight: 1.25, x: [0, 80], xlabel: 'phase margin (°)' });
  const T = panel(v, 'Closed-loop gain', { xlog: true, x: [0.05, 10], xlabel: 'frequency ÷ crossover frequency', ylabel: '|T| ÷ T(0) (dB)' }), S = panel(v, 'Step response', { xlabel: 'time × crossover frequency', ylabel: 'output ÷ final value' }), Z = panel(v, 'Damping ratio against phase margin', { x: [0, 80], y: [0, 1.25], xlabel: 'phase margin (°)', ylabel: 'damping ratio ζ' });
  const legend = legends(v); let read = '';
  const made = memo((k, deg) => { if (k === 'second') { const s = H.secondOrder(deg / DEG), L = H.loop([1], [0, 2 * s.zeta, 1]); return { L, wc: s.wc, s, m: H.measure(L, s.wc, { span: 30, steps: 1500 }) }; } if (k === 'res') { const w = H.crossovers(H.RESONANT)[0]; return { L: H.RESONANT, wc: w.w, deg: w.lag * DEG, m: H.measure(H.RESONANT, w.w, { span: 80, steps: 2000 }) }; } const q = H.SHAPES[k].make(deg / DEG); return { ...q, deg, m: H.measure(q.L, q.wc, { span: 80, steps: 2000 }) }; });
  const pc = (x) => `${100 * x < 0.05 && x > 1e-12 ? 'under 0.1' : fixed(100 * x, 1)}%`;
  /** The closed loop against the crossover frequency and the final value; `part` is the quantity compared, or 'all'. */
  const both = (o, part) => {
    const { L, wc, m } = o, all = part === 'all';
    if (part !== 'over') {
      const f = (u) => dB(H.abs(H.closed(H.at(L, u * wc))) / m.T0), us = logs(0.05, 10, 400), top = Math.max(4, dB(m.peak) + 3); T.setView([0.05, 10], [-24, top]); T.hline(0, { color: 'faint', width: 1 }); if (part !== 'peak') T.hline(-3.0103, { color: 'muted', width: 1.3, dash: true }); T.vline(1, { color: 'gold', width: 1.5 }); T.path(within(T, us.map((u) => [u, f(u)])), { color: 'accent', width: 3 });
      if (part !== 'peak') T.dot(m.wb / wc, -3.0103, { color: 'teal', r: 6 }); if (part !== 'wide') { if (m.wr) T.dot(clamp(m.wr / wc, 0.05, 10), dB(m.peak), { color: 'red', r: 8 }); T.dot(1, dB(H.floor(o.deg / DEG) / m.T0), { color: 'green', r: 5 }); }
    }
    if (part === 'over' || all) {
      const end = all ? 30 : 40, N = m.y.length - 1, pts = []; for (let i = 0; i <= N && (i * m.T * wc) / N <= end; i++) pts.push([(i * m.T * wc) / N, m.y[i] / m.T0]); S.setView([0, end], [0, 2]); S.hline(1, { color: 'muted', width: 1.3, dash: true }); S.path(pts, { color: 'accent', width: 3 }); const i = pts.reduce((b, p, j) => (p[1] > pts[b][1] ? j : b), 0); if (m.over > 0.002) { S.line(pts[i][0], 1, pts[i][0], pts[i][1], { color: 'red', width: 3 }); S.dot(pts[i][0], pts[i][1], { color: 'red', r: 5.5 }); }
    }
  };
  v.render(() => {
    const sec = mode.value === 'second', k = kind.value; vis([kind, what], !sec); vis([pm], sec || k !== 'res'); show(D, !sec); show(Z, sec); show(T, sec || what.value !== 'over'); show(S, sec || what.value === 'over');
    const o = made(`${sec ? 'second' : k}${k === 'res' && !sec ? '' : pm.value}`, sec ? 'second' : k, pm.value), { m } = o; if (sec) o.deg = pm.value; const phi = o.deg / DEG, seen = m.over > 0.002 || m.wr > 0;
    if (sec) {
      const z = o.s.zeta, rule = pm.value / 100;
      legend([['accent', 'the closed loop; its damping ratio'], seen && ['red', 'peak and overshoot', { dot: true }], ['green', '|T| at the crossover, 1/(2 sin(φ/2)): the peak is never lower', { dot: true }], ['teal', 'bandwidth: |T| falls to 0.707', { dot: true }], ['gold', 'crossover frequency'], ['orange', 'rule of thumb ζ = φ/100', { dash: true }], ['muted', 'final value; 0.707, or −3 dB', { dash: true }]]);
      both(o, 'all'); Z.line(0, 0, 80, 0.8, { color: 'orange', width: 2.5, dash: true }); Z.path(within(Z, seq(0, 80, 160, (d) => [d, d ? H.secondOrder(d / DEG).zeta : 0])), { color: 'accent', width: 3 }); Z.dot(pm.value, rule, { color: 'orange', r: 5.5 }); Z.dot(pm.value, z, { color: 'accent', r: 7 });
      read = `Phase margin ${pm.value}°: damping ratio **${fixed(z, 3)}** (the rule says ${fixed(rule, 2)}). ${o.s.peak > 1 ? `The peak is **${fixed(o.s.peak, 2)}** at ${fixed(o.s.wr / o.s.wc, 2)} $\\omega_c$` : 'There is no resonance peak'}; the step ${o.s.over ? `overshoots by **${pc(o.s.over)}**` : 'does not overshoot'}.\nBandwidth ${fixed(o.s.wb / o.s.wc, 2)} $\\omega_c$.`; return;
    }
    const Y = YS[what.value], i = Y.i, val = [0, m.peak, 100 * m.over, m.wb / o.wc][i], cap = (y) => y <= Y.y[1], ref = seq(5, 80, 75, (d) => { const s = H.secondOrder(d / DEG); return [d, [0, s.peak, 100 * s.over, s.wb / s.wc][i]]; }), dots = CLOUD.map((q) => [q[0], i === 2 ? 100 * q[2] : q[i]]);
    const w = what.value, whole = Math.abs(m.T0 - 1) < 1e-9;
    legend([['accent', k === 'res' ? 'the chosen loop' : 'the chosen loop, and its shape at other gains'], ['orange', 'second-order loop'], ['muted', `${CLOUD.length} random loops of a stated recipe`, { dot: true }],
      w === 'peak' && ['green', `1/(2 sin(φ/2)), below every peak${whole ? '' : '; on the closed-loop curve divided by T(0)'}`, { dot: true }], w === 'over' && m.over > 0.002 && ['red', 'overshoot', { dot: true }], w === 'peak' && m.wr > 0 && ['red', 'peak', { dot: true }], w === 'wide' && ['teal', 'bandwidth: |T| falls to 0.707 T(0)', { dot: true }], w !== 'over' && ['gold', 'crossover frequency'],
      w === 'over' && ['muted', 'final value', { dash: true }], w === 'wide' && ['muted', '0.707, or −3 dB', { dash: true }]]);
    D.setTitle(Y.title); D.setLabels('phase margin (°)', Y.label); D.setView([0, 80], Y.y); dots.forEach((p) => { if (cap(p[1])) D.dot(p[0], p[1], { color: 'muted', r: 3, alpha: 0.6 }); }); if (i === 1) D.path(within(D, seq(5, 80, 150, (d) => [d, H.floor(d / DEG)])), { color: 'green', width: 7, alpha: 0.6 }); D.path(within(D, ref), { color: 'orange', width: 3 });
    if (k !== 'res') D.path(within(D, FAMILIES[k].map((q) => [q[0], i === 2 ? 100 * q[2] : q[i]])), { color: 'accent', width: 2.5 }); const over = !cap(val); D.dot(o.deg, over ? Y.y[1] : val, { color: 'accent', r: 8, hollow: over }); if (dots.some((p) => !cap(p[1])) || over) D.corner(over ? 'your loop lies above the chart' : 'a few loops lie above the chart', 'tr', { color: 'muted', plate: true });
    both(o, what.value); const s = H.secondOrder(phi);
    read = `Phase margin ${fixed(o.deg, k === 'res' ? 1 : 0)}°. This loop: peak **${fixed(m.peak, 2)}**, overshoot **${pc(m.over)}**, bandwidth ${fixed(m.wb / o.wc, 2)} $\\omega_c$. The second-order loop: ${fixed(s.peak, 2)}, ${pc(s.over)} and ${fixed(s.wb / s.wc, 2)}.\nWith this margin its peak cannot be below ${!whole && H.floor(phi) > m.T0 ? `${fixed(H.floor(phi), 2)} ÷ T(0) = ` : ''}${fixed(Math.max(1, H.floor(phi) / m.T0), 2)}.`;
  });
  v.readout(() => read);
}
