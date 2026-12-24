// Visualizations for VCALC 7.9 to 7.11. Models and readings: ch07c.model.shared.js.
import * as M from './ch07c.model.shared.js';

const { TAU } = M;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 320, minWidth: 285, ...o });
const plane = (v, title, o = {}) => v.stage({ title, axes: false, equal: true, height: 340, minWidth: 285, ...o });
const show = (stages, on) => stages.forEach((s) => { s.el.style.display = on ? '' : 'none'; });
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n, i));
const fixed = (x, d = 3) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const commas = (s) => s.replace(/^(−?\d+)/, (t) => t.replace(/\B(?=(\d{3})+$)/g, ','));
/** Three figures or so, no exponent form, commas for thousands. */
const short = (x) => { const a = Math.abs(x); return a === 0 ? '0' : commas(fixed(x, a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : clamp(2 - Math.floor(Math.log10(a)), 2, 7))); };
/** The same without zeros at the end. */
const tidy = (x) => short(x).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
/** A complex number, a + bi. */
const cx = ([a, b], d = 3) => `${commas(fixed(a, d))} ${b < 0 && Number(Math.abs(b).toFixed(d)) ? '−' : '+'} ${commas(Math.abs(b).toFixed(d))}i`;
const word = (s, t, x, y, o = {}) => s.text(t, x, y, { size: 13, align: 'center', baseline: 'middle', color: 'ink', ...o });
/** A window that holds all values, with room to spare. */
const room = (list, least = 0.2, pad = 0.12) => { const a = Math.min(...list), b = Math.max(...list), d = Math.max(b - a, least), m = (a + b) / 2; return [m - d * (0.5 + pad), m + d * (0.5 + pad)]; };
/** Lets a finger scroll the page over a picture with nothing to drag. */
const touch = (s, on) => { if (s.canvas?.style) s.canvas.style.touchAction = on ? 'none' : 'pan-y'; };
/** Small arrows of equal length that show the direction of a flow. */
const vanes = (s, flow, [x0, x1], [y0, y1], n, m, size, keep = () => true) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / n, y = y0 + ((y1 - y0) * (j + 0.5)) / m; if (!keep(x, y)) continue; const q = flow(x, y); if (!q) continue; const l = Math.hypot(...q); if (!(l > 1e-6)) continue; const a = (q[0] / l) * size, b = (q[1] / l) * size; s.arrow(x - a, y - b, x + a, y + b, { color: 'muted', width: 1.2, head: 5 }); } };
const strokes = (s, list, color, width, alpha = 1) => { const pts = []; for (const [a, b] of list) pts.push(a, b, null); if (pts.length) s.path(pts, { color, width, alpha }); };

/* ── 7.9 ── */
const START = [0.8, 0.6], EDDY = [-0.8, 7.1], TALL = [-1.15, 4.25], LINE = 2.4;
export function streamViz(v) {
  const mode = v.select('show', [{ value: 'path', label: 'build ψ from flux' }, { value: 'gate', label: 'equal steps, equal flux' }, { value: 'hole', label: 'a hole in the plane' }], 'path');
  const leak = v.slider('leak: divergence $a$ everywhere (1/s)', 0, 0.5, 0, { step: 0.05, decimals: 2 }), up = v.slider('push path 1 to the left (m)', -1.2, 1.2, 1, { step: 0.1, decimals: 1 }), low = v.slider('push path 2 to the left (m)', -1.2, 1.2, -0.8, { step: 0.1, decimals: 1 });
  const qx = v.slider('$Q$ across (m)', 1, 6, 4.6, { step: 'any', decimals: 2 }), qy = v.slider('$Q$ up (m)', 0.2, 2.9, 2.1, { step: 'any', decimals: 2 });
  const same = v.button('put Q on the contour through P', () => { const c = M.eddyPsi(...START), t = c / Math.sin(qx.value), x = t > 0 && t <= 1 ? qx.value : 2.2; qx.set(x); qy.set(Math.PI - Math.asin(c / Math.sin(x))); });
  const squeeze = v.slider('narrowing of the channel', 0, 0.7, 0.55, { step: 0.05, fmt: (x) => `${Math.round(100 * x)}%` }), place = v.slider('gate at $x$ (m)', -1.8, 1.8, -1.2, { step: 0.05, decimals: 2 }), slant = v.slider('slant of the gate (m)', -0.5, 0.5, 0, { step: 0.05, decimals: 2 }), tube = v.slider('stream tube', 1, 8, 6, { int: true });
  const m = v.slider('source $m$ (m²/s)', -1, 1, 1, { step: 0.25, decimals: 2 }), g = v.slider('circulation $\\Gamma$ (m²/s)', -1, 1, 0, { step: 0.25, decimals: 2 }), cen = v.slider('centre of the walk (m)', 0, 2, 0, { step: 0.1, decimals: 1 }), walk = v.slider('angle walked', 0, 720, 360, { step: 15, int: true, fmt: (x) => `${x}°` }), cut = v.toggle('cut the plane along the negative axis', false);
  const F = plane(v, 'The flow, and two paths from P to Q', { x: EDDY, y: TALL, weight: 1.35 }), R = panel(v, 'Flux collected on the way', { x: [0, 1], y: [-1, 1], xlabel: 'share of the path walked', ylabel: 'm²/s', xticks: [[0, '0'], [0.5, '½'], [1, '1']] });
  const G = plane(v, 'Channel with eight stream tubes', { x: [-LINE, LINE], y: [-1.25, 1.25], weight: 1.35 }), T = panel(v, 'As the gate moves along its tube', { x: [-1.8, 1.8], y: [0, 4], xlabel: 'gate at x (m)', ylabel: 'times the value far upstream' });
  const H = plane(v, 'A walk near the hole', { x: [-1.7, 3.2], y: [-1.7, 1.7] }), W = panel(v, 'Collected on the walk', { x: [0, 720], y: [-1, 1], xlabel: 'angle walked', ylabel: 'm²/s', xticks: [[0, '0°'], [180, '180°'], [360, '360°'], [540, '540°'], [720, '720°']] });
  const Q = F.handle(qx.value, qy.value, { color: 'gold', constrain: { x: [1, 6], y: [0.2, 2.9] } }); Q.onDrag = (h) => { if (h.dragging) { qx.set(h.x); qy.set(h.y); } };
  const profile = memo((c, k, s) => { const lo = -1 + (k - 1) / 4, base = 0.25; return seq(-1.8, 1.8, 72, (x) => { const q = M.gate(c, lo, lo + base, x, s); return [x, q.length / base, q.speed, q.flux / base]; }); }), round = memo((a, b, c) => M.walkRound(a, b, c, 720));
  let read = '';
  v.render(() => {
    const k = mode.value, P1 = k === 'path', P2 = k === 'gate', P3 = k === 'hole'; vis([leak, up, low, qx, qy, same], P1); vis([squeeze, place, slant, tube], P2); vis([m, g, cen, walk, cut], P3); show([F, R], P1); show([G, T], P2); show([H, W], P3);
    if (P1) {
      const a = leak.value, end = [qx.value, qy.value]; if (!Q.dragging) Q.set(...end); vis([same], a === 0);
      const flow = M.eddyFlow(a), one = M.bentPath(START, end, up.value), two = M.bentPath(START, end, low.value), f1 = M.fluxAlong(flow, one), f2 = M.fluxAlong(flow, two), A = f1.at(-1), B = f2.at(-1), d = M.eddyPsi(...end) - M.eddyPsi(...START), c0 = M.eddyPsi(...START);
      v.legend([!a && ['blue', 'contours of ψ, 0.2 m²/s apart'], !a && ['gold', 'contour through P'], ['orange', 'path 1 and its flux'], ['purple', 'path 2 and its flux', { dash: true }], !a && ['green', 'ψ(Q) − ψ(P)', { dash: true }], ['muted', 'direction of the flow']].filter(Boolean));
      F.clip(() => {
        if (!a) { [0, 1, 2].forEach((j) => F.line(j * Math.PI, -9, j * Math.PI, 9, { color: 'blue', width: 1.4, alpha: 0.75 })); [0, 1].forEach((j) => F.line(-9, j * Math.PI, 12, j * Math.PI, { color: 'blue', width: 1.4, alpha: 0.75 })); F.contour(M.eddyPsi, [-0.8, -0.6, -0.4, -0.2, 0.2, 0.4, 0.6, 0.8], { color: 'blue', width: 1.4, alpha: 0.75, res: 90 }); F.contour(M.eddyPsi, [c0], { color: 'gold', width: 2.6, res: 90 }); }
        vanes(F, flow, EDDY, TALL, 11, 7, 0.17);
        F.path(seq(0, 1, 80, (t) => two.at(t)), { color: 'purple', width: 3, dash: [7, 4] }); F.path(seq(0, 1, 80, (t) => one.at(t)), { color: 'orange', width: 3 });
      });
      F.dot(...START, { color: 'ink', r: 5.5 }); word(F, 'P', START[0] - 0.32, START[1] - 0.2, { weight: 700, plate: true, size: 14 }); word(F, 'Q', end[0] + 0.34, end[1] + 0.24, { weight: 700, plate: true, size: 14 });
      const all = [...f1, ...f2, 0, ...(a ? [] : [d])]; R.setView([0, 1.04], room(all, 0.4)); R.hline(0, { color: 'faint' }); if (!a) R.hline(d, { color: 'green', width: 2, dash: true });
      R.path([...f2].map((y, i) => [i / 120, y]), { color: 'purple', width: 2.6, dash: [7, 4] }); R.path([...f1].map((y, i) => [i / 120, y]), { color: 'orange', width: 2.6 }); R.dot(1, B, { color: 'purple', r: 5 }); R.dot(1, A, { color: 'orange', r: 5 });
      const area = M.areaBetween(one, two), close = up.value === low.value;
      read = `Flux across path 1: **${fixed(A)}** m²/s; across path 2: **${fixed(B)}** m²/s.\n${a ? `${close ? 'The two paths are the same path. Pull them apart.' : `Difference ${fixed(A - B)} = $a$ × signed area between the paths, ${fixed(a, 2)} × ${fixed(area, 3)}. ${Math.abs(A - B) < 5e-4 ? 'The two parts of the area cancel here; other paths differ.' : 'The flux depends on the path: there is no ψ.'}`}` : `$\\psi(Q)-\\psi(P)=${fixed(d).replace('−', '-')}$ m²/s: ${Math.abs(d) < 5e-4 ? '**P and Q lie on one contour, and no net flux passes between them.**' : 'one number for every path.'}`}`;
    } else if (P2) {
      const c = squeeze.value, h = M.half(c), n = tube.value, lo = -1 + (n - 1) / 4, q = M.gate(c, lo, lo + 0.25, place.value, slant.value), rows = profile(`${c}|${n}|${slant.value}`, c, n, slant.value), top = Math.max(...rows.map((r) => Math.max(r[1], r[2])), 1.2) * 1.08;
      v.legend([['blue', 'contours of ψ, 0.25 m²/s apart'], ['gold', 'chosen stream tube', { area: true }], ['orange', 'the gate; its length'], ['teal', 'mean speed through the gate', { dash: true }], ['green', 'flux through the gate']]);
      const wall = (s) => seq(-LINE, LINE, 80, (x) => [x, s * h(x)]);
      [1, -1].forEach((s) => { G.poly([[-LINE, s * 4], ...wall(s), [LINE, s * 4]], { fill: 'muted', fillAlpha: 0.22, stroke: false }); });
      G.poly([...seq(-LINE, LINE, 80, (x) => [x, lo * h(x)]), ...seq(LINE, -LINE, 80, (x) => [x, (lo + 0.25) * h(x)])], { fill: 'gold', fillAlpha: 0.38, stroke: false });
      for (let i = 0; i <= 8; i++) G.path(seq(-LINE, LINE, 80, (x) => [x, (-1 + i / 4) * h(x)]), { color: 'blue', width: i % 8 ? 1.4 : 2.6 });
      const f = M.channelFlow(c); [-2, -1, 0, 1, 2].forEach((x) => [-0.625, -0.125, 0.375, 0.875].forEach((p) => { const y = p * h(x), [a, b] = f(x, y), l = 0.13; G.arrow(x, y, x + a * l, y + b * l, { color: 'muted', width: 1.3, head: 5 }); }));
      G.path(seq(0, 1, 30, (t) => q.at(t)), { color: 'orange', width: 4 }); G.dot(...q.a, { color: 'orange', r: 3.5 }); G.dot(...q.b, { color: 'orange', r: 3.5 });
      T.setView([-1.9, 1.9], [0, top]); [[1, 'orange', false], [2, 'teal', true], [3, 'green', false]].forEach(([i, color, dash]) => T.path(rows.map((r) => [r[0], r[i]]), { color, width: i === 3 ? 3 : 2.4, dash: dash ? [7, 4] : undefined })); [[q.length / 0.25, 'orange'], [q.speed, 'teal'], [q.flux / 0.25, 'green']].forEach(([y, color]) => T.dot(place.value, y, { color, r: 5.5 }));
      read = `Gate ${fixed(q.length)} m long, mean speed through it ${fixed(q.speed)} m/s; the product, computed as an integral over the gate, is the flux **${fixed(q.flux)} m²/s**.\nIt equals the step of ψ. ${slant.value ? 'The slant changes the length and the mean speed through the gate, not the flux.' : c ? 'Where the contours crowd, the water is fast.' : 'The channel is straight: the speed is 1 m/s everywhere.'}`;
    } else {
      const S = m.value, C = g.value, c = cen.value, on = Math.abs(c - 1) < 1e-9, round1 = c < 1, stop = cut.value && round1 ? 180 : 720, deg = Math.min(walk.value, stop), d = on ? null : round(`${S}|${C}|${c}`, S, C, c);
      v.legend([(S || C) && ['muted', 'lines of the flow'], ['gold', 'the walk', { dot: true }], !on && ['blue', 'flux ψ, from inside to outside'], !on && ['orange', 'circulation φ', { dash: true }], cut.value && ['red', 'the cut']].filter(Boolean));
      H.clip(() => {
        if (S || C) for (let i = 0; i < 16; i++) { const t = (TAU * i) / 16; if (S) { const lim = Math.abs(1 / S); H.path(seq(-2.6 * lim, 1.5 * lim, 160, (s) => { const r = Math.exp(S * s), a = t + C * s; return [r * Math.cos(a), r * Math.sin(a)]; }), { color: 'muted', width: 1.1, alpha: 0.75 }); } else H.circle(0, 0, 0.22 * (i + 1), { color: 'muted', width: 1.1, alpha: 0.75 }); }
        if (S || C) for (let i = 0; i < 8; i++) { const a = (TAU * (i + 0.5)) / 8, r = 1.35, x = r * Math.cos(a), y = r * Math.sin(a), [u, w] = M.hole(S, C)(x, y), l = 0.13 / Math.hypot(u, w); H.arrow(x - u * l, y - w * l, x + u * l, y + w * l, { color: 'muted', width: 1.8, head: 7 }); }
        if (cut.value) H.line(-5, 0, 0, 0, { color: 'red', width: 3.5, dash: [8, 5] });
      });
      H.circle(c, 0, 1, { color: 'gold', width: 1.4, alpha: 0.6 }); const turn = Math.min(deg, 360) * (TAU / 360); if (deg && !on) H.path(seq(0, turn, 90, (t) => [c + Math.cos(t), Math.sin(t)]), { color: 'gold', width: 4.5 });
      H.dot(0, 0, { color: 'ink', r: 6, hollow: true, width: 2 }); const t = deg * (TAU / 360); if (!on) { H.dot(c + 1, 0, { color: 'ink', r: 3.5 }); H.dot(c + Math.cos(t), Math.sin(t), { color: 'gold', r: 7 }); } word(H, 'hole', 0, 0.3, { plate: true });
      const vals = d ? [...d.flux.subarray(0, stop + 1), ...d.circ.subarray(0, stop + 1), 0] : [0]; W.setView([0, 745], room(vals, 1)); W.hline(0, { color: 'faint' }); [180, 360, 540].forEach((x) => W.vline(x, { color: 'faint', dash: true }));
      if (d) { const line = (y, o) => { W.path([...y.subarray(0, stop + 1)].map((z, i) => [i, z]), { ...o, alpha: 0.35 }); W.path([...y.subarray(0, deg + 1)].map((z, i) => [i, z]), o); W.dot(deg, y[deg], { color: o.color, r: 5.5 }); }; line(d.flux, { color: 'blue', width: 3 }); line(d.circ, { color: 'orange', width: 2.6, dash: [7, 4] }); } else word(W, 'The walk meets the hole.', 360, 0, { size: 14 });
      const turns = deg / 360, whole = deg && Number.isInteger(turns);
      const verdict = () => { if (cut.value && round1) return 'The walk must stop at the cut. No loop goes round the hole, so ψ and φ have one value each.'; if (!round1) return `The loop does not go round the hole: after each turn both ${whole ? 'are' : 'come'} back at 0.`; if (!S && !C) return 'There is no flow: both stay 0.'; const a = `ψ ${S ? `changes by $m$ = ${fixed(S, 2)}` : 'comes back'}`, b = `φ ${C ? `changes by Γ = ${fixed(C, 2)}` : 'comes back'}`; return `Each turn round the hole ${a} and ${b}. ${S && C ? 'Neither is a function on the whole region.' : S ? 'So this flow has no single-valued ψ.' : 'So this flow has no single-valued φ, but it has a ψ.'}`; };
      read = on ? !S && !C ? 'There is no flow. This walk runs into the hole, which is not part of the region. Move the centre.' : 'This walk runs into the hole, where the speed is infinite. Neither number exists. Move the centre.' : `After ${deg}°: flux ${fixed(d.flux[deg])}, circulation ${fixed(d.circ[deg])} m²/s.\n${verdict()}`;
    }
    touch(F, true);
  });
  v.readout(() => read);
}

/* ── 7.10 ── */
const WX = [-2.2, 2.2], WY = [-1.7, 1.7];
const PRESETS = [['uniform stream', 'z'], ['corner', 'z^2'], ['cylinder', 'z + 1/z'], ['source', 'log(z)'], ['vortex', '-i log(z)'], ['not holomorphic', 'z^2 + 0.5 conj(z)']];
const clean = (t) => String(t).replace(/[$*_\\`<>\n]/g, (c) => (c === '*' ? '·' : '')).slice(0, 40);
/** A speed in words that stay true for very small and very large values. */
const pace = (x) => (x > 1e7 ? 'above 10,000,000' : x === 0 ? '0' : x < 1e-6 ? 'below 0.000001' : short(x));
/** One side of an equation that should be 0, with its sign of relation: a small miss is never printed as 0. */
const slight = (x, size) => { const a = Math.abs(x); return a <= 1e-9 * size ? '= 0' : a > 1e7 ? `is ${x < 0 ? 'below −' : 'above '}10,000,000` : a < 1e-6 ? 'is not 0, but below 0.000001 in size' : `= ${a >= 0.01 ? commas(fixed(x)) : short(x)}`; };
export function potentialViz(v) {
  const mode = v.select('show', [{ value: 'type', label: 'type your own w(z)' }, { value: 'corner', label: 'speed at a corner' }, { value: 'body', label: 'cylinder against measurement' }], 'type');
  const field = v.input('w(z) =', 'z^2', { width: 190, placeholder: 'z + 1/z' }), pre = PRESETS.map(([n, t]) => v.button(n, () => field.set(t)));
  const px = v.slider('probe across', -2, 2, 1, { step: 0.05, decimals: 2 }), py = v.slider('probe up', -1.5, 1.5, 0.5, { step: 0.05, decimals: 2 });
  const alpha = v.slider('angle filled by the fluid', 60, 360, 90, { step: 5, int: true, fmt: (x) => `${x}°` }), dist = v.slider('distance from the corner', 0.001, 1.4, 0.5, { log: true, sig: 2, fmt: tidy });
  const spin = v.slider('clockwise circulation Γ, in units of $\\pi$', -5, 5, 0, { step: 0.25, decimals: 2 }), spot = v.slider('angle from the front', 0, 180, 60, { step: 5, int: true, fmt: (x) => `${x}°` }), still = v.button('no circulation', () => spin.set(0));
  const N = plane(v, 'Contours of φ and ψ, the same step for both', { x: WX, y: WY, weight: 1.3 }), Z = plane(v, 'Under the microscope: 0.1 round the probe', { x: [-1.05, 1.05], y: [-1.05, 1.05] });
  const K = plane(v, 'Flow in the corner', { x: [-1.5, 1.5], y: [-1.5, 1.5] }), S = panel(v, 'Speed on the way to the corner', { x: [0.001, 1.4], y: [0.001, 40], xlog: true, ylog: true, xlabel: 'distance r from the corner', ylabel: 'speed', height: 340 });
  const Y = plane(v, 'Stream round a circle', { x: [-2.6, 2.6], y: [-2.35, 2.35] }), E = panel(v, 'Speed² on the surface', { x: [0, 180], y: [0, 4.4], height: 340, xlabel: 'angle from the front', ylabel: 'S = 1 − pressure coefficient', xticks: [[0, '0°'], [45, '45°'], [90, '90°'], [135, '135°'], [180, '180°']] });
  const p = N.handle(px.value, py.value, { color: 'gold', constrain: (x, y) => [Math.round(clamp(x, -2, 2) * 20) / 20, Math.round(clamp(y, -1.5, 1.5) * 20) / 20] }); p.onDrag = (h) => { if (h.dragging) { px.set(h.x); py.set(h.y); } };
  let good = 'z^2'; v.shareState('last readable formula', { get: () => good, validate: (t) => { try { M.parseComplex(t); return typeof t === 'string'; } catch { return false; } }, set: (t) => { good = t; } });
  const parsed = memo((t) => { try { const w = M.parseComplex(t); w([0.3, 0.4]); return { w }; } catch (e) { return { error: e.message }; } });
  const wide = memo((w) => { const step = M.roundStep(0.28 * M.middleSpeed(w, WX, WY) || 0.2); return { step, ...M.net(w, WX, WY, 88, 68, step) }; });
  const lens = memo((w, z) => { const q = M.look(w, z); if (q.state !== 'still' && q.state !== 'moves') return { q }; const rho = 0.1, size = q.state === 'still' ? Math.max(...seq(0, TAU, 24, (t) => { const u = w([z[0] + rho * Math.cos(t), z[1] + rho * Math.sin(t)]), d = Math.hypot(u[0] - q.w[0], u[1] - q.w[1]); return Number.isFinite(d) ? d : 0; })) : rho * Math.max(q.speed, Math.hypot(q.qx, q.qy)); return { q, ...M.net(([a, b]) => { const u = w([z[0] + rho * a, z[1] + rho * b]); return [u[0] - q.w[0], u[1] - q.w[1]]; }, [-1, 1], [-1, 1], 60, 60, size / 3) }; });
  const round = memo((G) => M.net(M.cylinder(G, 0.8), [-2.6, 2.6], [-2.35, 2.35], 84, 76, 0.4)); let read = '';
  v.render(() => {
    const k = mode.value, A = k === 'type', B = k === 'corner', D = k === 'body'; vis([field, ...pre, px, py], A); vis([alpha, dist], B); vis([spin, spot], D); vis([still], D && spin.value !== 0); show([N, Z], A); show([K, S], B); show([Y, E], D);
    if (A) {
      const tried = parsed(field.value, field.value), error = tried.error; if (!error) good = field.value; const w = error ? M.parseComplex(good) : tried.w, z = [px.value, py.value].map((x) => Math.round(x * 20) / 20); if (!p.dragging) p.set(...z);
      const X = wide(good, w), L = lens(`${good}|${z}`, w, z), q = L.q, share = X.bad.length / Math.max(1, X.cells), step = X.step, moves = q.state === 'moves' && q.speed > 1e-9 * q.size;
      v.legend([X.psi.length && ['blue', 'ψ = imaginary part'], X.phi.length && ['orange', 'φ = real part'], X.cut.length && ['red', 'w jumps here: a cut, not a wall', { dot: true }], X.dense.length && ['muted', 'too crowded to draw', { area: true }], share > 0 && ['pink', 'Cauchy–Riemann equations fail', { area: true }], ['gold', 'probe', { dot: true }], moves && ['green', 'velocity, the slope of φ']].filter(Boolean));
      N.clip(() => { const spots = (list, color, a) => list.forEach(([x, y]) => N.rect(x, y, x + X.hx * 1.04, y + X.hy * 1.04, { fill: color, fillAlpha: a, stroke: false }));
      if (share > 0.98) N.rect(WX[0], WY[0], WX[1], WY[1], { fill: 'pink', fillAlpha: 0.16, stroke: false }); else spots(X.bad, 'pink', 0.25); spots(X.dense, 'muted', 0.35);
      strokes(N, X.phi, 'orange', 1.5, 0.9); strokes(N, X.psi, 'blue', 1.7, 0.9); X.cut.forEach(([x, y]) => N.dot(x, y, { color: 'red', r: 1.8 })); }, WX, WY); N.rect(WX[0], WY[0], WX[1], WY[1], { color: 'grid', width: 1.5, fill: false });
      if (moves) { const l = clamp(0.32 * Math.sqrt(q.speed), 0.35, 0.75) / q.speed; N.arrow(z[0], z[1], z[0] + q.px * l, z[1] + q.py * l, { color: 'green', width: 3, head: 9 }); }
      Z.circle(0, 0, 1, { color: 'grid', width: 1.5, fill: false }); if (L.phi) { const inside = (l) => l.filter(([a, b]) => Math.hypot(...a) < 1.01 && Math.hypot(...b) < 1.01); strokes(Z, inside(L.phi), 'orange', 2.2); strokes(Z, inside(L.psi), 'blue', 2.2); }
      Z.dot(0, 0, { color: 'gold', r: 6 }); if (!L.phi) word(Z, { none: 'w is infinite or has no value here', jump: 'w jumps here', steep: 'the slopes are infinite here', kink: 'w has no derivative here', flat: 'w does not change here' }[q.state], 0, 0.35, { plate: true, size: 14 });
      if (error) read = `**Cannot read this formula:** ${clean(error)}. The picture still shows w = ${clean(good)}.`;
      else if (q.state === 'none') read = 'At the probe w is infinite or has no value, so there is no velocity. Move the probe a little.';
      else if (q.state === 'jump') read = 'The probe sits on a cut: w jumps from one value to another. The flow itself may be smooth here. Move the probe a little.';
      else if (q.state === 'steep') read = 'At the probe w has no derivative: its slopes grow without bound towards this point, so there is no finite velocity. Move the probe a little.';
      else if (q.state === 'kink') read = 'At the probe w has a value but no derivative, so the equations cannot be tested here. Move the probe a little.';
      else if (q.state === 'flat') read = 'w does not change here: all slopes are 0, and nothing flows.';
      else {
        const meet = q.state === 'still' ? (q.k ? `Stagnation point: the speed is 0 and the two families meet at **${tidy(90 / q.k)}°**.` : q.around ? 'The speed is 0 here, but a cut of w ends at this point: the rule for the angle does not apply.' : 'All slopes are 0 at the probe.') : q.angle === null ? 'One of the two has slope 0 here, so there is no crossing angle.' : `Speed ${pace(q.speed)}; the contours cross at **${fixed(q.angle, 1)}°**.`;
        const part = (x) => (q.holds ? '= 0' : slight(x, q.size)), cr = `$\\varphi_x-\\psi_y$ ${part(q.px - q.qy)}, $\\varphi_y+\\psi_x$ ${part(q.py + q.qx)}`;
        read = `${meet}\nCauchy–Riemann at the probe: ${cr}. ${!q.holds ? `**They fail**${q.angle !== null && Math.abs(q.angle - 90) < 0.05 ? ' although the angle is right' : ''}: ψ is not the stream function of φ.` : q.around ? 'Both are 0, so φ and ψ belong to one flow.' : 'Both are 0 at this point, but **the equations fail around it**: φ and ψ do not belong to one flow.'}`;
      }
    } else if (B) {
      const a = alpha.value, n = M.power(a), r = dist.value, s = M.cornerSpeed(a, r), top = 1.5 ** n * 1.9, step = 1.5 ** n / 6, lift = Math.PI / 2, half = (a * Math.PI) / 360;
      const ends = [M.cornerSpeed(a, 0.001), M.cornerSpeed(a, 1.4)], range = [Math.min(...ends, 0.1) / 2, Math.max(...ends, 10) * 2];
      v.legend([['blue', 'ψ = constant: streamlines'], ['orange', 'φ = constant'], ['muted', 'wall', { area: a < 360 }], ['green', 'this corner'], a !== 180 && ['faint', '180°: a flat wall', { dash: true }], ['gold', 'your distance', { dot: true }]].filter(Boolean));
      K.clip(() => {
        const far = 3, rim = seq(lift + half, lift - half + TAU, 60, (t) => [far * Math.cos(t), far * Math.sin(t)]); if (a < 360) K.poly([[0, 0], ...rim], { fill: 'muted', fillAlpha: 0.4, stroke: false });
        [half, -half].forEach((t) => K.line(0, 0, far * Math.cos(lift + t), far * Math.sin(lift + t), { color: 'muted', width: 4 }));
        for (let i = 1; i * step < top; i++) K.path(seq(-1, 1, 160, (t) => M.cornerPoint(a, top * t ** 3, i * step)), { color: 'blue', width: 1.7 }); for (let i = -20; i <= 20; i++) if (Math.abs(i * step) < top) K.path(seq(0, 1, 90, (t) => M.cornerPoint(a, i * step, top * t ** 3)), { color: 'orange', width: 1.4 });
      }, [-1.5, 1.5], [-1.5, 1.5]);
      K.rect(-1.5, -1.5, 1.5, 1.5, { color: 'grid', width: 1.5, fill: false }); K.dot(0, r, { color: 'gold', r: 7 });
      S.setView([0.0008, 1.8], range); if (a !== 180) S.hline(1, { color: 'faint', width: 2, dash: true }); S.path([0.001, 1.4].map((x) => [x, M.cornerSpeed(a, x)]), { color: 'green', width: 3 }); S.dot(r, s, { color: 'gold', r: 7 });
      read = `$w=z${a === 180 ? '' : `^{${tidy(n)}}`}$. At distance ${tidy(r)} the speed is **${short(s)}**; ten times closer it is ${a === 180 ? 'the same' : `${tidy(10 ** Math.abs(1 - n))} times ${a < 180 ? 'smaller' : 'larger'}`}.\n${a < 180 ? 'Inner corner: the water comes to rest in it.' : a === 180 ? 'A flat wall: the speed is 1 everywhere.' : 'Outer corner: the ideal speed grows without bound. A real fluid cannot follow.'}`;
    } else {
      const G = spin.value * Math.PI, X = round(String(spin.value), G), t0 = spot.value, zero = spin.value === 0, rad = Math.PI / 180, upper = M.skin(G, Math.PI - t0 * rad), lower = M.skin(G, -(Math.PI - t0 * rad)), st = M.stagnation(G), F = M.force(G);
      v.legend([['blue', zero ? 'ψ; ideal speed², 4 sin²θ' : 'ψ; speed², upper side'], !zero && ['teal', 'speed², lower side', { dash: true }], ['orange', 'φ = constant'], !zero && ['red', 'cut of φ', { dash: true }], ['green', 'where the speed is 0', { dot: true }], ['muted', 'direction of the flow'], ['gold', 'your angle', { dot: true }], zero && ['purple', 'measured, Re 200,000', { dot: true }], zero && ['pink', 'measured, Re 377,000', { dot: true }], !zero && ['ink', 'force']].filter(Boolean));
      Y.clip(() => { strokes(Y, X.phi, 'orange', 1.2, 0.7); strokes(Y, X.psi, 'blue', 1.8, 0.95); vanes(Y, (x, y) => { const q = M.slopes(M.cylinder(G, 0.8), [x, y]); return q && [q.qy, -q.qx]; }, [-2.6, 2.6], [-2.35, 2.35], 6, 4, 0.15, (x, y) => Math.hypot(x, y) > 1.3); if (!zero) Y.line(1, 0, 2.6, 0, { color: 'red', width: 3, dash: [7, 5] }); }, [-2.6, 2.6], [-2.35, 2.35]);
      Y.circle(0, 0, 1, { color: 'panel', fill: 'panel', fillAlpha: 1, width: 1 }); Y.circle(0, 0, 1, { color: 'ink', fill: 'muted', fillAlpha: 0.3, width: 2 }); if (!zero) { const l = 0.12 * F[1]; Y.arrow(0, 0, 0, l, { color: 'ink', width: 4, head: 11 }); }
      st.forEach((q) => Y.dot(...q, { color: 'green', r: 6 })); const at = (Math.PI - t0 * rad); Y.dot(Math.cos(at), Math.sin(at), { color: 'gold', r: 6.5 }); if (!zero) Y.dot(Math.cos(at), -Math.sin(at), { color: 'gold', r: 5, hollow: true });
      const curve = (s) => seq(0, 180, 180, (t) => [t, M.skin(G, s * (Math.PI - t * rad))]), one = curve(1), two = curve(-1), max = zero ? 4.4 : Math.max(...one.map((q) => q[1]), ...two.map((q) => q[1])) * 1.08; E.setView([-4, 186], [0, max]);
      if (!zero) E.path(two, { color: 'teal', width: 2.6, dash: [7, 4] }); E.path(one, { color: 'blue', width: 3 }); if (zero) [['low', 'purple'], ['high', 'pink']].forEach(([n, color]) => { E.path(M.NACA[n].rows, { color, width: 1, alpha: 0.5 }); M.NACA[n].rows.forEach((q) => E.dot(...q, { color, r: 3.8 })); });
      E.vline(t0, { color: 'gold', width: 1.2, dash: true }); E.dot(t0, upper, { color: 'gold', r: 6 }); if (!zero) E.dot(t0, lower, { color: 'gold', r: 5, hollow: true });
      const mis = (n, a, b) => M.misfit(M.NACA[n].rows, a, b).toFixed(2), dg = (n) => M.dragOf(M.NACA[n].rows).toFixed(2);
      read = zero ? `Ideal S at ${t0}°: ${fixed(upper, 2)}. Typical (r.m.s.) miss at Re 200,000 | 377,000: front, 0–60°, **${mis('low', 0, 60)} | ${mis('high', 0, 60)}**; back, 90–180°, **${mis('low', 90, 180)} | ${mis('high', 90, 180)}**.\nDrag coefficient from the readings ${dg('low')} | ${dg('high')}; from the ideal flow 0.` : `Force across the stream **${fixed(F[1], 2)}** (Γ = ${fixed(G, 2)}, ${G > 0 ? 'up' : 'down'}); along it **${fixed(F[0], 2)}**, for density, speed and radius 1.\n${Math.abs(spin.value) < 4 ? 'Two stagnation points on the circle.' : Math.abs(spin.value) === 4 ? 'The two stagnation points have met.' : 'The stagnation point has left the circle.'} The measured cylinder did not turn, so its readings are not shown.`;
    }
    touch(Y, false); touch(K, false); touch(Z, false);
  });
  v.readout(() => read);
}

/* ── 7.11 ── */
const NAMES = Object.entries(M.CASES).map(([value, K]) => ({ value, label: `$${K.tex}$` })), REACH = 36;
const isOn = (K, s) => K.poles.find((p) => Math.abs(p.s - s) < 1e-9);
export function cauchyViz(v) {
  const mode = v.select('show', [{ value: 'two', label: 'two paths, same ends' }, { value: 'sum', label: 'his definition: a sum' }, { value: 'gap', label: 'straight through the pole' }], 'two');
  const which = v.select('$f(z)$', NAMES, 'inv'), at = (x) => fixed(x / 20, 2), s1 = v.slider('path 1: position $s$', -REACH, REACH, -16, { int: true, fmt: at }), s2 = v.slider('path 2: position $s$', -REACH, REACH, -6, { int: true, fmt: at });
  const n = v.slider('steps on each half of path 1', 1, 200, 8, { log: true, int: true, sig: 3 }), e = v.slider('gap before the middle, $\\varepsilon$', 0.0001, 0.3, 0.1, { log: true, sig: 2, fmt: (x) => String(Number(x.toPrecision(2))) }), ratio = v.select('gap behind the middle', [{ value: 0.5, label: 'ε/2' }, { value: 1, label: 'ε' }, { value: 2, label: '2ε' }, { value: 4, label: '4ε' }], 2);
  const A = plane(v, 'The plane of z', { x: [-2.2, 2.2], y: [-2.2, 2.2], height: 360 }), B = panel(v, 'The integral for every position of the path', { x: [-1.8, 1.8], y: [-4, 4], height: 360, xlabel: 'position s of the path' });
  const U = plane(v, 'Adding the steps head to tail', { x: [-1, 1], y: [-1, 1], axes: 'box', gutter: true, height: 360 });
  const C = plane(v, 'The straight path near its middle', { x: [-2.2, 2.2], y: [-2.2, 2.2], height: 360 }), D = panel(v, 'What is left of the integral', { x: [0.0001, 0.3], y: [-4, 4], xlog: true, height: 360, xlabel: 'gap ε', xticks: [[0.0001, '0.0001'], [0.001, '0.001'], [0.01, '0.01'], [0.1, '0.1']] });
  const snap = (K, x, y) => { const m = M.corner(K, 0), t = clamp((y - m[1] - (x - m[0])) / 2, -1.8, 1.8); return M.corner(K, Math.round(t * 20) / 20); }, K0 = () => M.CASES[which.value];
  const h2 = A.handle(...M.corner(K0(), -0.3), { color: 'orange', constrain: (x, y) => snap(K0(), x, y) }), h1 = A.handle(...M.corner(K0(), -0.8), { color: 'blue', constrain: (x, y) => snap(K0(), x, y) });
  [[h1, s1], [h2, s2]].forEach(([h, s]) => { h.onDrag = (q) => { if (q.dragging) s.set(Math.round((q.y - M.corner(K0(), 0)[1]) * 20)); }; });
  const swap = v.button('put path 2 on the other side of the middle', () => s2.set(s2.value === 0 ? 6 : -s2.value));
  const sweep = memo((K) => { const cuts = [-1.8, ...K.poles.map((p) => p.s), 1.8]; return cuts.slice(1).map((b, i) => seq(cuts[i], b, 40, (s, j) => { const x = j === 0 && i ? s + 1e-6 : j === 40 && i < cuts.length - 2 ? s - 1e-6 : s; return [s, M.along(K, x)]; })); });
  let read = '';
  const ground = (S, K, cy) => { const [a, b] = [K.from, K.to]; S.rect(a[0], a[1], b[0], b[1], { fill: 'muted', fillAlpha: 0.1, color: 'muted', width: 1.2, dash: true }); S.line(-7, 0, 7, 0, { color: 'grid', width: 1.5 }); S.line(0, cy - 4, 0, cy + 4, { color: 'grid', width: 1.5 }); word(S, '1', 1.14, -0.17, { color: 'muted' }); word(S, 'i', -0.16, 1.19, { color: 'muted' }); };
  const ends = (S, K) => { S.dot(...K.from, { color: 'ink', r: 5 }); S.dot(...K.to, { color: 'ink', r: 5 }); word(S, 'start', K.from[0] - 0.36, K.from[1] - 0.24, { plate: true }); word(S, 'end', K.to[0] + 0.32, K.to[1] + 0.24, { plate: true }); };
  const cross = (S, K, list = K.poles) => list.forEach((p) => { S.dot(...p.at, { color: 'red', r: 6 }); S.dot(...p.at, { color: 'panel', r: 2 }); });
  v.render(() => {
    const k = mode.value, P1 = k === 'two', P2 = k === 'sum', P3 = k === 'gap', K = K0(); vis([s1], !P3); vis([s2, swap], P1); vis([n], P2); vis([e, ratio], P3); show([A], !P3); show([B], P1); show([U], P2); show([C, D], P3); touch(C, false);
    const a = s1.value / 20, b = s2.value / 20, cy = M.corner(K, 0)[1], W1 = M.corner(K, a), W2 = M.corner(K, b), pole = K.poles.length > 0; h2.visible = P1; if (!h1.dragging) h1.set(...W1); if (!h2.dragging) h2.set(...W2);
    if (!P3) A.setView([-2.2, 2.2], [cy - 2.2, cy + 2.2]);
    if (P1) {
      const I1 = M.along(K, a), I2 = M.along(K, b), simple = K.poles.filter((p) => p.order === 1), bits = sweep(which.value, K), vals = bits.flat().flatMap((q) => q[1]);
      v.legend([['blue', 'path 1'], ['orange', 'path 2', { dash: true }], a !== b && ['pink', 'region between the paths', { area: true }], ['muted', 'Cauchy’s rectangle', { area: true }], pole && ['red', 'where f is infinite', { dot: true }], ['teal', 'real part'], ['purple', 'imaginary part', { dash: true }], simple.length && ['gold', 'principal value on the pole', { dot: true }]].filter(Boolean));
      ground(A, K, cy); if (a !== b) A.poly([K.from, W1, K.to, W2], { fill: 'pink', fillAlpha: 0.2, stroke: false });
      A.path([K.from, W2, K.to], { color: 'orange', width: 3, dash: [8, 5] }); A.path([K.from, W1, K.to], { color: 'blue', width: 3.2 }); cross(A, K); ends(A, K);
      B.setView([-1.85, 1.85], room([...vals, 0], 1)); B.hline(0, { color: 'faint' }); K.poles.forEach((p) => B.vline(p.s, { color: 'red', width: 1.4, dash: true }));
      [[1, 'purple', [7, 4]], [0, 'teal', undefined]].forEach(([i, color, dash]) => bits.forEach((q) => B.path(q.map(([s, z]) => [s, z[i]]), { color, width: 2.8, dash }))); simple.forEach((p) => { const l = M.along(K, p.s - 0.01), r = M.along(K, p.s + 0.01); [0, 1].forEach((i) => B.dot(p.s, (l[i] + r[i]) / 2, { color: 'gold', r: 5 })); });
      [[b, I2, 'orange'], [a, I1, 'blue']].forEach(([s, z, color]) => { if (z) z.forEach((y) => B.dot(s, y, { color, r: 6 })); });
      const name = (i, z, s) => (z ? `path ${i}: ${cx(z)}` : isOn(K, s).order > 1 ? `path ${i} runs through the pole: **infinite**` : `path ${i} runs through the pole: no integral, only a principal value`), first = `${name(1, I1, a)}; ${name(2, I2, b)}.`.replace('path', 'Path');
      const d = I1 && I2 ? [I1[0] - I2[0], I1[1] - I2[1]] : null, J = M.between(K, a, b), gone = K.poles.filter((p) => p.s > Math.min(a, b) && p.s < Math.max(a, b));
      read = `${first}\n${!d ? 'Move that path off the pole to compare.' : a === b ? 'Both paths are the same. Pull them apart.' : which.value === 'bar' ? `Difference ${cx(d)} = 2i × signed area ${fixed(d[1] / 2, 2)} between them. No pole here: $\\bar z$ has no complex derivative.` : gone.length ? `Difference ${cx(d)}. ${gone.length > 1 ? `${['', '', 'Two', 'Three'][gone.length]} poles lie` : 'One pole lies'} between them; 2πi × ${gone.length > 1 ? 'the sum of the residues' : 'its residue'} gives ${cx(J)}.` : `Difference ${cx(d)}. ${pole ? 'No pole lies between them.' : 'This f has no pole anywhere.'}`}`;
    } else if (P2) {
      const N = n.value, X = M.sums(K, a, N), I = M.along(K, a), last = X.walk.at(-1), dots = N <= 40;
      v.legend([['blue', 'path 1 with its points $z_k$'], ['muted', 'Cauchy’s rectangle', { area: true }], pole && ['red', 'where f is infinite', { dot: true }], !X.hit && ['purple', 'steps $(z_{k+1}-z_k)\\,f(z_k)$, added up'], I && ['green', 'the integral', { dot: true }]].filter(Boolean));
      ground(A, K, cy); A.path([K.from, W1, K.to], { color: 'blue', width: dots ? 1.6 : 3.2 }); if (dots) X.pts.forEach((q) => A.dot(...q, { color: 'blue', r: 3.6 })); cross(A, K); ends(A, K);
      const w = X.hit ? [[0, 0]] : X.walk, pts = I ? [...w, I] : w; U.setView(room(pts.map((q) => q[0]), 0.8, 0.14), room(pts.map((q) => q[1]), 0.8, 0.14)); U.line(-99, 0, 99, 0, { color: 'faint' }); U.line(0, -99, 0, 99, { color: 'faint' });
      if (!X.hit) { if (N <= 12) w.slice(1).forEach((q, i) => U.arrow(...w[i], ...q, { color: 'purple', width: 2.2, head: 7 })); else U.path(w, { color: 'purple', width: 2.4 }); } if (I) U.dot(...I, { color: 'green', r: 7 }); U.dot(0, 0, { color: 'ink', r: 4 }); if (!X.hit) U.dot(...last, { color: 'purple', r: 5 });
      const miss = I && !X.hit ? Math.hypot(last[0] - I[0], last[1] - I[1]) : 0;
      read = X.hit ? 'One of the points $z_k$ falls on the pole, where f is infinite: this sum does not exist.\nMove the path, then take more steps.' : I ? `${2 * N} steps give ${cx(last)}.\nThe integral is ${cx(I)}: the sum misses by **${miss < 1e-12 ? '0' : short(miss)}**.` : `${2 * N} steps give ${cx(last)}.\nThe path runs through the pole. The points only straddle it, and what the sums do depends on where they fall.`;
    } else {
      const E = e.value, r = ratio.value, X = M.gapped(K, E, r), p = K.poles.find((q) => q.s === 0), big = p?.order > 1, lim = M.gapLimit(K, r), mid = M.corner(K, 0), wide = 5 * E * Math.max(1, r), H = wide > 0.85 ? clamp(wide, 1.3, 2.2) : wide; // the two ends are never cut in half at the edge
      v.legend([['blue', 'the path, with its gap'], p && ['red', 'where f is infinite', { dot: true }], big ? ['purple', 'size $|I(\\varepsilon)|$'] : ['teal', 'real part'], !big && ['purple', 'imaginary part', { dash: true }], lim && ['green', 'limit for ε → 0', { area: true }], ['gold', 'your gap', { dot: true }]].filter(Boolean));
      C.setTitle(`The straight path near its middle: ${tidy(2 * H)} wide`); C.setView([mid[0] - H, mid[0] + H], [mid[1] - H, mid[1] + H]);
      C.clip(() => { C.line(...K.from, ...X.a, { color: 'blue', width: 3.5 }); C.line(...X.b, ...K.to, { color: 'blue', width: 3.5 }); }); C.dot(...X.a, { color: 'blue', r: 5 }); C.dot(...X.b, { color: 'blue', r: 5 }); if (p) cross(C, K, [p]); C.dot(...K.from, { color: 'ink', r: 5 }); C.dot(...K.to, { color: 'ink', r: 5 });
      const o = H * 0.13, mean = (q, z) => [(q[0] + z[0]) / 2, (q[1] + z[1]) / 2], g1 = mean(X.a, mid), g2 = mean(mid, X.b); word(C, 'ε', g1[0] - o, g1[1] + o, { size: 15 }); word(C, { 0.5: 'ε/2', 1: 'ε', 2: '2ε', 4: '4ε' }[r], g2[0] - o, g2[1] + o, { size: 15 });
      const rows = seq(Math.log(0.0001), Math.log(0.3), 90, (t) => { const q = clamp(Math.exp(t), 0.0001, 0.3); return [q, M.gapped(K, q, r).value]; });
      if (big) { D.setScale({ ylog: true, x: [0.00007, 0.5], y: [0.5, 50000] }); D.path(rows.map(([x, z]) => [x, Math.hypot(...z)]), { color: 'purple', width: 3 }); D.dot(E, Math.hypot(...X.value), { color: 'gold', r: 6.5 }); }
      else { D.setScale({ ylog: false, x: [0.00007, 0.5], y: room([...rows.flatMap((q) => q[1]), ...lim, 0], 1) }); D.hline(0, { color: 'faint' }); lim.forEach((y) => D.hline(y, { color: 'green', width: 9, alpha: 0.35 })); D.path(rows.map(([x, z]) => [x, z[0]]), { color: 'teal', width: 2.8 }); D.path(rows.map(([x, z]) => [x, z[1]]), { color: 'purple', width: 2.8, dash: [7, 6] }); X.value.forEach((y) => D.dot(E, y, { color: 'gold', r: 6 })); }
      const where = `With this gap: **${cx(X.value)}**.`;
      read = !p ? `${where}\nNothing is infinite on this path. The gap leaves out a piece without a pole; as ε shrinks, the value tends to the full integral ${cx(lim)}.` : big ? `${where} Its size is ${short(Math.hypot(...X.value))}.\nA double pole: the value grows without bound as ε shrinks, whichever of these gaps you choose.` : `${where} Limit: ${cx(lim)}.\n${r === 1 ? `Equal gaps give the principal value, half-way between ${cx(M.along(K, -0.5))} below and ${cx(M.along(K, 0.5))} above.` : 'Unequal gaps give another limit: the principal value minus residue × ln(gap behind ÷ gap before).'}`;
    }
  });
  v.readout(() => read);
}
