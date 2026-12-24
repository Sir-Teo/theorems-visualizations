// Visualizations for CG 7.1, 7.3, 7.4 and 7.5. Models: ch07a.model.shared.js.
import * as H from './ch07a.model.shared.js';

const { seq, clamp } = H;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean)); // v.legend skips a redraw when the content is the same
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const fixed = (x, d = 2) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const big = (x) => Math.round(x).toLocaleString('en-US');
const pt = (p, d = 2) => `(${fixed(p[0], d)}, ${fixed(p[1], d)})`;
const power = (x, d = 1) => { const [m, e] = Math.abs(x).toExponential(d).split('e'); return `${x < 0 ? '-' : ''}${m}\\times10^{${Number(e)}}`; };
/** Three figures; very small values as a power of ten. */
const sig = (x) => (x === 0 ? '0' : Math.abs(x) >= 0.0095 ? fixed(x, clamp(2 - Math.floor(Math.log10(Math.abs(x)) + 1e-9), 0, 4)) : `$${power(x)}$`);
/** Two nearly equal sizes, printed with enough digits to tell them apart. */
const twoSigs = (a, b) => { if (sig(a) !== sig(b) || Math.abs(a - b) <= 1e-6 * Math.abs(b)) return [sig(a), sig(b)]; let d = 2; while (d < 8 && power(a, d) === power(b, d)) d++; return [a, b].map((x) => (x >= 0.0095 ? fixed(x, d + Math.max(0, Math.ceil(-Math.log10(x)))) : `$${power(x, d)}$`)); };
const keyOf = (P) => P.map((p) => p.join()).join(';');
const SET = ['orange', 'teal', 'purple', 'pink', 'green', 'red', 'muted'];
const arrow = (s, p, d, o) => { if (Math.hypot(s.X(p[0] + d[0]) - s.X(p[0]), s.Y(p[1] + d[1]) - s.Y(p[1])) > 5) s.arrow(p[0], p[1], p[0] + d[0], p[1] + d[1], { head: 8, width: 2.5, ...o }); };

/** Handles for control points, movable by pointer or by a button and two sliders. */
function points(v, stage, groups, X, Y) {
  const G = groups.map(({ at, color, label }) => at.map(([x, y], i) => stage.handle(x, y, { color: typeof color === 'function' ? color(i) : color, r: 7, label: label ? `${label}${'₀₁₂₃₄₅₆₇'[i]}` : undefined, labelPos: 'n', constrain: { x: X, y: Y } })));
  let active = G[0], chosen = 0; const pick = () => active[Math.min(chosen, active.length - 1)];
  const on = v.toggle('move points without dragging', false), next = v.button('choose the next point', () => { chosen = (Math.min(chosen, active.length - 1) + 1) % active.length; v.invalidate(); });
  const across = v.slider('chosen point: across', X[0], X[1], G[0][0].x, { step: 0.05, decimals: 2, onChange: (x) => pick().set(x, pick().y) }), up = v.slider('chosen point: up', Y[0], Y[1], G[0][0].y, { step: 0.05, decimals: 2, onChange: (y) => pick().set(pick().x, y) });
  v.shareState('chosen point', { get: () => chosen, set: (x) => { chosen = x; }, validate: (x) => Number.isInteger(x) && x >= 0 && x < 9 });
  return {
    G, on,
    /** Call at the start of every draw with the points in use ([] for none). */
    use(list, control = true) { G.flat().forEach((h) => { h.visible = list.includes(h); }); active = list.length ? list : G[0]; const open = control && list.length > 0; vis([on], open); vis([next, across, up], open && on.value); if (open && on.value) { const h = pick(); if (across.value !== h.x) across.value = h.x; if (up.value !== h.y) up.value = h.y; stage.dot(h.x, h.y, { hollow: true, r: 12, color: 'ink' }); } const mid = list.reduce((a, h) => a + h.y, 0) / list.length; list.forEach((h) => { h.labelPos = h.y >= mid ? 'n' : 's'; }); return list.map((h) => [h.x, h.y]); },
    row: () => on.value && ['ink', 'chosen point (ring)', { dot: true }],
  };
}
const curveOf = (P, n = 120) => seq(0, 1, n, (t) => H.bez(P, t));
/** A button that runs a slider once from its start to its end; it gives way when the reader moves the slider or changes the mode. */
function runner(v, slider, seconds, label, mode) {
  let frame = 0; const stop = () => { if (frame) cancelAnimationFrame(frame); frame = 0; }, page = globalThis.window; page?.addEventListener?.('vizpause', stop); v.onCleanup(() => { stop(); page?.removeEventListener?.('vizpause', stop); });
  return v.button(label, () => { stop(); if (typeof window === 'undefined' || window.__vizStill) return; let t0 = null, last = slider.value; const from = mode.value, step = (now) => { if (slider.value !== last || mode.value !== from) { frame = 0; return; } t0 ??= now; const p = Math.min(1, (now - t0) / 1000 / seconds); slider.set(p); last = slider.value; frame = p < 1 ? requestAnimationFrame(step) : 0; }; frame = requestAnimationFrame(step); });
}

/* ── 7.1 ── */
export function motionViz(v) {
  const mode = v.select('show', [{ value: 'clock', label: 'same road, other clock' }, { value: 'cusp', label: 'a cusp from smooth formulas' }, { value: 'joint', label: 'two pieces meet' }], 'clock');
  const kind = v.select('clock', [{ value: 'bent', label: 'set by the slider' }, { value: 'even', label: 'constant speed' }], 'bent'), a = v.slider('bend of the clock, $a$', -1, 1, 0.6, { step: 0.05, decimals: 2 }), b = v.slider('$b$ in the formula', -0.6, 0.6, 0.3, { step: 0.02, decimals: 2 });
  const shape = v.select('shape', [{ value: 'arcs', label: 'two arcs of a circle' }, { value: 'bend', label: 'line, then arc' }, { value: 'corner', label: 'corner' }], 'arcs'), clock = v.select('timing', [{ value: 'even', label: 'steady' }, { value: 'fast', label: 'second piece twice as fast' }, { value: 'rest', label: 'second piece starts from rest' }, { value: 'stop', label: 'both stop at the joint' }], 'rest');
  const go = v.slider('share of the run', 0, 1, 0.3, { step: 0.005, fmt: (x) => `${fixed(100 * x, 1)}%` }), run = runner(v, go, 6, 'run once', mode);
  const R = v.stage({ title: 'The road', x: [-0.4, 4.9], y: [-1.9, 1.9], equal: true, axes: false, height: 310, minWidth: 285 }), S = panel(v, 'Speed against time', { x: [0, 1], y: [0, 16.5], xlabel: 'time $t$', ylabel: 'speed' });
  const C = v.stage({ title: 'The curve $(t^3+bt,\\ t^2)$', x: [-1.75, 1.75], y: [-0.55, 1.6], equal: true, axes: false, height: 310, minWidth: 285 }), V = panel(v, 'All its velocities, drawn from one point', { x: [-1, 4], y: [-2.4, 2.4], xlabel: 'velocity across', ylabel: 'velocity up' });
  const J = v.stage({ title: 'Two pieces, joined at the ring', x: [-1.75, 1.75], y: [-0.75, 1.6], equal: true, axes: false, height: 310, minWidth: 285 }), D = panel(v, 'By the clock: velocity', { x: [0, 2], y: [-5, 5], xlabel: 'time $t$', ylabel: 'velocity' }), T = panel(v, 'By the road: direction', { x: [0, Math.PI], y: [-100, 100], xlabel: 'length along the road', ylabel: 'direction (degrees)', yticks: [-90, 0, 90] });
  const legend = legends(v), speeds = memo((c) => { const f = (t) => H.ride(c, t), y = seq(0, 1, 200, (t) => [t, H.len(f(t).vel)]); return { y, area: H.simpson((t) => H.len(f(t).vel), 0, 1, 400) }; }); let read = '';
  v.render(() => {
    const m = mode.value, p = go.value; vis([kind], m === 'clock'); vis([a], m === 'clock' && kind.value === 'bent'); vis([b], m === 'cusp'); vis([shape, clock], m === 'joint'); [R, S].forEach((s) => show(s, m === 'clock')); [C, V].forEach((s) => show(s, m === 'cusp')); [J, D, T].forEach((s) => show(s, m === 'joint'));
    if (m === 'clock') {
      const even = kind.value === 'even', c = even ? H.evenClock : H.bentClock(a.value), z = H.ride(c, p), sp = speeds(even ? 'even' : `a${a.value}`, c), stop = H.len(z.vel) === 0;
      legend([['blue', 'road'], ['gold', `moving point; small dots: every 1/20 of the time`, { dot: true }], ['green', stop ? 'speed' : 'velocity (arrow, drawn 1:8) and its size, the speed'], ['muted', 'velocity (arrow) and speed (dashed) of the plain clock, $u=t$']]);
      R.path(seq(0, 1, 200, H.road), { color: 'blue', width: 3 }); for (let i = 0; i <= 20; i++) { const [x, y] = H.road(c(i / 20)[0]); R.dot(x, y, { color: 'gold', r: 3.5 }); }
      arrow(R, z.at, H.mul(1 / 8, z.plain), { color: 'muted', width: 7, alpha: 0.5, head: 12 }); arrow(R, z.at, H.mul(1 / 8, z.vel), { color: 'green' }); R.dot(...z.at, { color: 'gold', r: 8 });
      S.poly([[0, 0], ...sp.y, [1, 0]], { fill: 'green', fillAlpha: 0.14, stroke: false }); S.path(seq(0, 1, 200, (t) => [t, H.len(H.road1(t))]), { color: 'muted', width: 2.5, dash: true }); S.path(sp.y, { color: 'green', width: 3 }); S.vline(p, { color: 'gold', width: 1.5 }); S.dot(p, H.len(z.vel), { color: 'green', r: 6 });
      const plainArea = H.ROAD_LENGTH;
      read = stop ? `The clock stands still here: velocity zero, so this formula is **not regular** at $t=${p}$. The road is as smooth as before.\nArea under both speed curves: ${fixed(sp.area)}, the length of the road.`
        : `Speed **${fixed(H.len(z.vel))}** ≈ clock rate $u'$ (${fixed(z.rate, 3)}) × ${fixed(H.len(z.plain), 2)}, the plain clock’s speed at this place.\nArea under both speed curves: ${fixed(sp.area)} and ${fixed(plainArea)}, the length. Curvature here (left turns positive) from either motion: ${fixed(H.curvature(z.vel, z.acc))} and ${fixed(H.curvature(z.plain, H.road2(z.u)))}.`;
    } else if (m === 'cusp') {
      const t = 2 * p - 1, B = Math.round(b.value * 50) / 50, z = H.cusp(B, t), zero = B === 0 && t === 0, loop = B < 0;
      legend([['blue', 'curve'], ['gold', 'moving point', { dot: true }], !zero && ['green', 'velocity (on the curve drawn 1:4)'], ['orange', 'acceleration (drawn 1:8)'], ['teal', 'tips of all velocity arrows'], ['ink', 'velocity zero', { dot: true }], loop && ['purple', 'the curve crosses itself', { dot: true }]]);
      C.path(seq(-1, 1, 240, (x) => H.cusp(B, x).at), { color: 'blue', width: 3 }); if (loop) C.dot(0, -B, { color: 'purple', r: 5 });
      arrow(C, z.at, H.mul(1 / 8, z.acc), { color: 'orange' }); arrow(C, z.at, H.mul(1 / 4, z.vel), { color: 'green' }); C.dot(...z.at, { color: 'gold', r: 8 });
      V.line(-1, 0, 4, 0, { color: 'grid', width: 1 }); V.line(0, -2.4, 0, 2.4, { color: 'grid', width: 1 }); V.path(seq(-1, 1, 160, (x) => H.cusp(B, x).vel), { color: 'teal', width: 3 }); arrow(V, [0, 0], z.vel, { color: 'green' }); if (!zero) V.dot(...z.vel, { color: 'green', r: 5 }); V.dot(0, 0, { color: 'ink', r: 6 });
      read = `At $t=${fixed(t)}$: velocity ${pt(z.vel)}, speed ${fixed(H.len(z.vel))}.\n${B === 0 ? 'The velocity curve runs **through zero**. The point arrives at $t=0$ straight down and leaves straight up: a **cusp**.' : `The slowest moment is $t=0$, with speed **${fixed(Math.abs(B))}**: the velocity curve misses zero. The curve is ${loop ? 'smooth and makes a loop' : 'a smooth bend'}; at $t=0$ the radius of curvature is $b^2/2=${sig(B * B / 2).replace(/\$/g, '')}$.`}`;
    } else {
      const s = shape.value, c = clock.value, end = H.CLOCKS[c][2], all = 1 + end, t = p * all, z = H.jointState(s, c, t), o = H.jointOrders(s, c), va = o.arrive.vel, vb = o.leave.vel, moving = H.len(z.vel) > 1e-9;
      legend([['blue', 'first piece'], ['purple', 'second piece'], ['gold', 'moving point; small dots: equal times', { dot: true }], moving && ['green', 'velocity (drawn 1:4)'], ['green', 'velocity across'], ['teal', 'velocity up', { dash: true }], ['pink', 'direction of the road'], ['ink', 'joint', { dash: true }]].filter((x, i, L) => x && !(x[1] === 'velocity across' && moving)).map((x) => (x[1] === 'velocity (drawn 1:4)' ? ['green', 'velocity (arrow, drawn 1:4); its part across'] : x)));
      J.dot(0, 1, { hollow: true, color: 'ink', r: 13 }); [0, 1].forEach((k) => J.path(seq(0, H.PIECE, 60, (x) => H.SHAPES[s][k](x)[0]), { color: k ? 'purple' : 'blue', width: 4 })); for (let i = 0; i <= 10 * all + 1e-9; i++) J.dot(...H.jointState(s, c, i / 10).at, { color: 'gold', r: 3.5 }); 
      arrow(J, z.at, H.mul(1 / 4, z.vel), { color: 'green' }); J.dot(...z.at, { color: 'gold', r: 8 });
      D.setView([0, all], [-5, 5]); D.line(0, 0, all, 0, { color: 'grid', width: 1 }); D.vline(1, { color: 'ink', dash: true, width: 1.5 }); T.vline(H.PIECE, { color: 'ink', dash: true, width: 1.5 }); T.line(0, 0, Math.PI, 0, { color: 'grid', width: 1 });
      [0, 1].forEach((k) => { const q = seq(0, k ? end : 1, 60, (w) => [k + w, H.pieceState(s, c, k, w)]); D.path(q.map(([x, y]) => [x, y.vel[0]]), { color: 'green', width: 3 }); D.path(q.map(([x, y]) => [x, y.vel[1]]), { color: 'teal', width: 3, dash: [6, 4] }); T.path(q.map(([, y]) => [y.length, (180 / Math.PI) * Math.atan2(y.tangent[1], y.tangent[0])]), { color: 'pink', width: 3 }); });
      D.vline(t, { color: 'gold', width: 1.5 }); T.vline(z.length, { color: 'gold', width: 1.5 });
      const names = ['a **jump**: only $C^0$', '**$C^1$**, not $C^2$', '**$C^2$**'], roads = ['a **corner**: only $G^0$', '**$G^1$**, not $G^2$: the curvature jumps', '**$G^2$**'];
      read = `At the joint the velocity arrives as ${pt(va)} and leaves as ${pt(vb)}. By the clock: ${names[o.C]}.\nBy the road: ${roads[o.G]}.${o.C > o.G ? ' The point **stands still** there, so smooth timing proves nothing.' : o.C < o.G ? ' The road is smoother than its timing.' : ''}`;
    }
  });
  v.readout(() => read);
}

/* ── 7.3 ── */
const START = [[1, 1.2], [2, 5.6], [5.6, 6.2], [8.8, 3.6], [6.6, 1], [4.2, 2.6], [3.4, 4.2]];
export function cascadeViz(v) {
  const mode = v.select('show', [{ value: 'cascade', label: 'the cascade' }, { value: 'arrows', label: 'Bézier’s arrows' }, { value: 'digits', label: 'what rounding does' }], 'cascade');
  const n = v.slider('degree', 2, 6, 3, { step: 1, int: true }), t = v.slider('$t$', 0, 1, 0.4, { step: 0.005, decimals: 3 }), run = runner(v, t, 6, 'sweep t once', mode), deg = v.slider('degree of the polynomial', 2, 20, 20, { step: 1, int: true }), at = v.slider('look near $t$', 0.01, 0.99, 0.75, { step: 0.005, decimals: 3 });
  const A = v.stage({ title: 'Control points and curve', x: [0, 10], y: [0, 7], equal: true, axes: false, height: 330, minWidth: 285, weight: 1.4 }), B = panel(v, 'How much each point counts', { x: [-0.6, 3.6], y: [0, 1.05], xlabel: 'control point', ylabel: 'share', height: 330 }), F = panel(v, 'How much of each arrow is used', { x: [0, 1], y: [0, 1.05], xlabel: '$t$', ylabel: 'part of the arrow', height: 330 });
  const E = panel(v, 'Error of the computed value', { x: [0, 1], y: [1e-30, 1], ylog: true, xlabel: '$t$', ylabel: 'size', height: 330 }), Z = panel(v, 'Close-up: computed values', { x: [0.746, 0.754], y: [-1, 1], xlabel: '$t$', ylabel: 'value', height: 330 });
  const P = points(v, A, [{ at: START, color: (i) => SET[i], label: 'P' }], [0.4, 9.6], [0.4, 6.4]), legend = legends(v), poly = memo((k) => { const w = H.wilkinson(k); return { w, r: H.routes(w, H.betweenRoots(k)) }; }), zoom = memo((w, x) => H.routes(w, seq(x - 0.004, x + 0.004, 160))); let read = '';
  v.render(() => {
    const m = mode.value, digits = m === 'digits', N = n.value, x = t.value; vis([n, t, run], !digits); vis([deg, at], digits); show(A, !digits); show(B, m === 'cascade'); show(F, m === 'arrows'); [E, Z].forEach((s) => show(s, digits));
    const Q = P.use(digits ? [] : P.G[0].slice(0, N + 1));
    if (m === 'cascade') A.path(Q, { color: 'muted', width: 1.5, dash: true });
    if (m === 'cascade') {
      const rows = H.cascade(Q, x), end = rows.at(-1)[0], share = seq(0, N, N, (i) => H.bern(N, i, x)), sum = H.blend(Q, share), last = rows.at(-2), names = ['', 'first', 'second', 'third', 'fourth', 'fifth'];
      A.path(curveOf(Q), { color: 'blue', width: 3.5 }); rows.slice(1, -1).forEach((r, k) => { A.path(r, { color: 'ink', width: 2 - 0.2 * k, alpha: 0.85 - 0.12 * k }); r.forEach((q) => A.dot(...q, { color: 'ink', r: 4 })); }); A.segment(last[0], last[1], { color: 'green', width: 3.5 }); A.dot(...end, { color: 'gold', r: 8 });
      legend([['blue', 'curve'], ['muted', 'control polygon', { dash: true }], ['ink', 'cascade: dots cut every segment at the same share $t$', { dot: N === 2 }], ['green', 'last segment; it lies on the tangent'], ['gold', 'point of the curve', { dot: true }], ...seq(0, N, N, (i) => [SET[i], `$P_${i}$ and its share`, { dot: true }]), P.row()]);
      B.setView([-0.6, N + 0.6], [0, 1.05]); B.setTicks(seq(0, N, N, (i) => [i, `P${'₀₁₂₃₄₅₆'[i]}`]), null); share.forEach((y, i) => { if (y > 0) B.rect(i - 0.34, 0, i + 0.34, y, { color: SET[i], fill: SET[i], fillAlpha: 0.45, width: 1.5 }); });
      read = `**${(N * (N + 1)) / 2} interpolations** at $t=${fixed(x, 3)}$ end at ${pt(end, 3)}.\nThe mean of the ${N + 1} points with the shares on the bars: ${pt(sum, 3)}. Velocity, ${N} × the green segment: ${pt(H.mul(N, H.sub(last[1], last[0])))}.`;
    } else if (m === 'arrows') {
      let q = Q[0]; const f = seq(1, N, N - 1, (i) => H.tail(N, i, x)), end = H.bez(Q, x); A.path(curveOf(Q), { color: 'blue', width: 3.5 });
      for (let i = 1; i <= N; i++) { const d = H.sub(Q[i], Q[i - 1]); arrow(A, Q[i - 1], d, { color: SET[i], width: 1.5, alpha: 0.55 }); arrow(A, q, H.mul(f[i - 1], d), { color: SET[i], width: 4 }); q = H.add(q, d, f[i - 1]); F.path(seq(0, 1, 100, (y) => [y, H.tail(N, i, y)]), { color: SET[i], width: 3 }); }
      A.dot(...q, { color: 'gold', r: 8 }); F.vline(x, { color: 'gold', width: 1.5 }); f.forEach((y, i) => F.dot(x, y, { color: SET[i + 1], r: 6 }));
      legend([['blue', 'curve'], ['gold', 'end of the chain', { dot: true }], ...seq(1, N, N - 1, (i) => [SET[i], `arrow $a_${i}$: thin whole, thick shortened`]), ['orange', 'start $P_0$', { dot: true }], P.row()]);
      read = `At $t=${fixed(x, 3)}$ the arrows are cut to about ${f.map((y) => fixed(y, 3)).join(', ')} of their length. Laid end to end from $P_0$ they reach ${pt(q, 3)}.\nThe cascade gives ${pt(end, 3)}.`;
    } else {
      const k = deg.value, { w, r } = poly(k, k), x0 = at.value, z = zoom(`${k},${x0}`, w, x0), lo = 1e-30, line = (s, f, o) => s.path(r.map((q) => { const y = Math.abs(f(q)); return y >= lo && y <= 1 ? [q.t, y] : null; }), o), names = [['red', 'Horner’s rule, powers of $t$', 'h', 'eh'], ['orange', 'de Casteljau, converted from the rounded powers', 'k', 'ek'], ['blue', 'de Casteljau, true coefficients', 'b', 'eb']];
      E.vband(x0 - 0.004, x0 + 0.004, { color: 'gold', alpha: 0.35 }); line(E, (q) => q.p, { color: 'ink', width: 2 }); names.forEach(([c, , , e]) => line(E, (q) => q[e], { color: c, width: 1.6 }));
      const top = 1.08 * Math.max(...z.map((q) => Math.max(Math.abs(q.p), Math.abs(q.h), Math.abs(q.k), Math.abs(q.b)))), e = Math.floor(Math.log10(top)), u = 10 ** e; Z.setView([x0 - 0.004, x0 + 0.004], [-top / u, top / u]); Z.setTicks([[x0 - 0.003, fixed(x0 - 0.003, 3)], [x0, fixed(x0, 3)], [x0 + 0.003, fixed(x0 + 0.003, 3)]], null); Z.setLabels(undefined, `value, in units of 10${[...String(e)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? '⁻').join('')}`); Z.line(x0 - 0.004, 0, x0 + 0.004, 0, { color: 'grid', width: 1.5 });
      names.slice(0, 2).forEach(([c, , y]) => Z.path(z.map((q) => [q.t, q[y] / u]), { color: c, width: 1.6 })); Z.path(z.map((q) => [q.t, q.b / u]), { color: 'blue', width: 4 }); Z.path(z.map((q) => [q.t, q.p / u]), { color: 'ink', width: 1.4 });
      legend([['ink', 'true size of $p(t)$'], ...names.map(([c, l]) => [c, l]), ['gold', 'part shown in the close-up', { area: true }]]);
      const live = z.filter((q) => q.p !== 0), wrong = (y) => live.filter((q) => q[y] * q.p <= 0).length, worst = (y) => Math.max(...r.map((q) => Math.abs(q[y]))), say = (y) => (y ? `${big(y)}` : 'none');
      read = `Degree ${k}. Wrong sign among ${live.length} values in the close-up: Horner **${say(wrong('h'))}**, converted **${say(wrong('k'))}**, de Casteljau **${say(wrong('b'))}**.\nLargest error among the plotted values: $${power(worst('eh'))}$, $${power(worst('ek'))}$, $${power(worst('eb'))}$.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.4 ── */
const FRAME = [0, 0, 10, 7], ROOT = Math.SQRT1_2;
export function hullViz(v) {
  const mode = v.select('show', [{ value: 'hull', label: 'try to leave the hull' }, { value: 'weight', label: 'a negative weight' }, { value: 'box', label: 'boxes for a quick no' }], 'hull');
  const basis = v.select('shares', [{ value: 'bern', label: 'Bernstein (Bézier)' }, { value: 'cat', label: 'Catmull–Rom' }], 'bern'), over = v.slider('let $t$ run past 0 and 1 by', 0, 0.4, 0, { step: 0.02, decimals: 2 }), w = v.slider('weight of $P_1$, $w$', -0.75, 3, 1, { step: 0.05, decimals: 3 }), plus = v.button('w = √2/2', () => w.set(ROOT)), minus = v.button('w = −√2/2', () => w.set(-ROOT)), spot = v.slider('look at', 0, 1, 0.5, { step: 0.01, fmt: (x) => `${fixed(100 * x, 0)}% of the run` });
  const wx = v.slider('window: across', 0.8, 9.2, 2.2, { step: 0.1, decimals: 1 }), wy = v.slider('window: up', 0.8, 6.2, 5, { step: 0.1, decimals: 1 }), size = v.slider('window: width', 0.6, 3, 1.4, { step: 0.1, decimals: 1 });
  const A = v.stage({ title: 'The hull of the control points', x: [0, 10], y: [0, 7], equal: true, axes: false, height: 330, minWidth: 285, weight: 1.4 }), G = v.stage({ title: 'Three points, weights 1, $w$, 1', x: [-1.9, 1.9], y: [-1.7, 1.7], equal: true, axes: false, height: 330, minWidth: 285 });
  const S = panel(v, 'Shares of the control points', { x: [0, 1], y: [-0.6, 1.3], xlabel: '$t$', ylabel: 'share', height: 330 }), B = panel(v, 'Window positions let through', { x: [0.4, 5.6], y: [0, 100], xticks: [[1, 'box'], [2, 'turned'], [3, 'exact'], [4, 'hull'], [5, 'curve']], ylabel: '% of positions', height: 330 });
  const P = points(v, A, [{ at: [[1.2, 2.2], [2.6, 6.2], [7.4, 5.8], [8.8, 1.6]], color: (i) => SET[i], label: 'P' }, { at: [[1, 1.8], [2, 0.6], [7.6, 6.4], [8.8, 5]], color: 'muted' }], [0.4, 9.6], [0.4, 6.4]), K = [[1, 0], [1, 1], [0, 1]].map(([x, y], i) => G.handle(x, y, { color: SET[i], label: `P${'₀₁₂'[i]}`, labelPos: ['se', 'ne', 'nw'][i], constrain: { x: [-1.3, 1.3], y: [-1.3, 1.3] } }));
  const legend = legends(v), count = memo((Q, h) => H.census(Q, h, FRAME)); let read = '';
  /** Curve, hull and the shares of its points; the parts outside the hull are red. */
  const test = (s, Q, share, a, b) => {
    const hull = H.hullOf(Q), T = seq(a, b, 240), Y = T.map(share), at = Y.map((y) => H.blend(Q, y)), out = at.map((q) => H.outside(hull, q)), far = Math.max(...out), low = Math.min(...Y.flat());
    s.poly(hull, { fill: 'teal', fillAlpha: 0.14, color: 'teal', width: 1.5 }); s.path(Q, { color: 'muted', width: 1.5, dash: true }); s.path(at, { color: 'blue', width: 3.5 }); s.path(at.map((q, i) => (out[i] > 1e-9 ? q : null)), { color: 'red', width: 3.5 }); return { T, Y, at, far, low, left: far > 1e-9 };
  };
  const drawShares = (z, k, t, y) => { const top = Math.max(...z.Y.flat()), lo = Math.min(-0.1, 1.15 * z.low); S.setView([z.T[0], z.T.at(-1)], [lo, Math.max(1.08, 1.1 * top)]); if (z.low < -1e-12) S.poly([[z.T[0], 0], [z.T.at(-1), 0], [z.T.at(-1), lo], [z.T[0], lo]], { fill: 'red', fillAlpha: 0.12, stroke: false }); S.line(z.T[0], 0, z.T.at(-1), 0, { color: 'muted', width: 1.5 }); for (let i = 0; i < k; i++) { S.path(z.T.map((x, j) => [x, z.Y[j][i]]), { color: SET[i], width: 3 }); S.dot(t, y[i], { color: SET[i], r: 5 }); } S.vline(t, { color: 'gold', width: 1.5 }); };
  v.render(() => {
    const m = mode.value, box = m === 'box'; vis([basis, over], m === 'hull'); vis([w, plus, minus], m === 'weight'); vis([spot], !box); vis([wx, wy, size], box); show(A, m !== 'weight'); show(G, m === 'weight'); show(S, !box); show(B, box);
    if (!box) {
      const conic = m === 'weight', cat = !conic && basis.value === 'cat', Q = conic ? K.map((h) => [h.x, h.y]) : P.use(P.G[0]), W = w.value, e = conic ? 0 : over.value, share = conic ? H.conicShares(W) : cat ? H.catmull : H.bernShares(3), s = conic ? G : A; if (conic) { P.use([], false); G.circle(0, 0, 1, { color: 'muted', width: 1.5, dash: true }); } else A.setTitle('The hull of the control points');
      const z = test(s, Q, share, -e, 1 + e), t = -e + spot.value * (1 + 2 * e), y = share(t), q = H.blend(Q, y); s.dot(...q, { color: 'gold', r: 8 }); drawShares(z, Q.length, t, y); const neg = z.low < -1e-12, { x: [x0, x1], y: [y0, y1] } = s.bounds, lost = ([c, d]) => c < x0 || c > x1 || d < y0 || d > y1, off = z.at.some(lost), gone = lost(q);
      legend([['blue', 'curve'], z.left && ['red', 'curve outside the hull'], ['teal', 'convex hull of the points', { area: true }], conic && ['muted', 'unit circle', { dash: true }], ['gold', 'the place looked at', { dot: !gone }], ...Q.map((_, i) => [SET[i], `share of $P_${i}$`]), neg && ['red', 'negative shares', { area: true }], !conic && P.row()]);
      const r = z.at.map(H.len), rlo = Math.min(...r), rhi = Math.max(...r), circle = rhi - rlo < 1e-9;
      const first = `Here the shares are about ${y.map((u) => fixed(u, 3)).join(', ')}; before rounding they add up to ${fixed(y.reduce((u, k) => u + k, 0), 3)}.`, verdict = !neg ? '**No share is negative** on the whole run, so the curve has to stay in the hull.' : `Some shares are negative (down to ${sig(z.low)}). ${z.left ? `The curve leaves the hull by up to **${sig(z.far)}**.` : 'This curve stays in the hull all the same.'}`;
      read = `${first}${conic && circle ? ` All points lie ${fixed(rlo, 3)} from the centre.` : ''}\n${verdict}${off ? ' Part of it runs off the picture.' : ''}`;
    } else {
      A.setTitle('Can the curve show in the window?'); const Q = P.use(P.G[1]), h = size.value / 2, rect = [wx.value - h, wy.value - h, wx.value + h, wy.value + h], R = H.corners(rect), b0 = H.corners(H.boxOf(Q)), b1 = H.turnedBox(Q), b2 = H.corners(H.exactBox(Q)), hull = H.hullOf(Q), { x: [x0, x1], y: [y0, y1] } = A.bounds, off = b1.some(([x, y]) => x < x0 || x > x1 || y < y0 || y > y1), c = count(`${keyOf(Q)},${h}`, Q, h);
      const pass = [b0, b1, b2, hull].map((q) => H.convexMeet(q, R)), hit = H.curveMeets(Q, rect), names = ['the box', 'the turned box', 'the exact box', 'the hull'], hues = ['orange', 'purple', 'green', 'teal', 'blue'];
      A.poly(hull, { fill: 'teal', fillAlpha: 0.12, color: 'teal', width: 1.5 }); A.poly(b0, { color: 'orange', width: 6 }); A.poly(b1, { color: 'purple', width: 2.5 }); A.poly(b2, { color: 'green', width: 2.5 }); A.path(curveOf(Q), { color: 'blue', width: 3.5 }); A.poly(R, { color: 'ink', fill: 'gold', fillAlpha: 0.35, width: 2.5 });
      legend([['blue', 'curve'], ['gold', 'window', { area: true }], ['orange', 'box of the control points'], ['purple', 'box turned along the chord'], ['green', 'exact box of the curve'], ['teal', 'hull', { area: true }], ['muted', 'control points', { dot: true }], P.row()]);
      B.setView([0.4, 5.6], [0, 100]); c.forEach((x, i) => { if (x > 0) B.rect(i + 0.66, 0, i + 1.34, 100 * x, { color: hues[i], fill: hues[i], fillAlpha: 0.45, width: 1.5 }); B.text(`${fixed(100 * x, 0)}%`, i + 1, 100 * x, { align: 'center', dy: x > 0.9 ? 14 : -8, size: 13, color: 'ink' }); });
      const no = names.filter((_, i) => !pass[i]), yes = names.filter((_, i) => pass[i]), list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0]);
      read = (hit ? 'The window meets the **curve**, and so it meets every box and the hull too: no test may say no.' : `The window misses the curve. ${no.length ? `This is **proved** by ${list(no)}.` : '**No test proves it.**'}${yes.length ? ` The window still meets ${list(yes)}: ${yes.length > 1 ? 'false alarms' : 'a false alarm'}.` : ''}`) + (off ? '\nThe turned box runs off the picture.' : '');
    }
  });
  v.readout(() => read);
}

/* ── 7.5 ── */
export function divideViz(v) {
  const mode = v.select('show', [{ value: 'cut', label: 'cut again and again' }, { value: 'bound', label: 'how far off is the polygon?' }, { value: 'cross', label: 'where do two curves cross?' }], 'cut');
  const level = v.slider('rounds of cutting', 0, 6, 1, { step: 1, int: true }), at = v.slider('cut at $t$', 0.2, 0.8, 0.5, { step: 0.05, decimals: 2 }), deg = v.slider('degree', 2, 7, 4, { step: 1, int: true }), depth = v.slider('rounds of halving', 0, 8, 3, { step: 1, int: true });
  const A = v.stage({ title: 'Control polygons', x: [0, 10], y: [0, 7], equal: true, axes: false, height: 330, minWidth: 285, weight: 1.4 }), L = panel(v, 'Distance from polygon to curve', { x: [-0.3, 6.3], y: [1e-4, 10], ylog: true, xlabel: 'rounds of cutting', ylabel: 'largest distance', height: 330 }), D = panel(v, 'Distance at equal $t$', { x: [0, 1], y: [0, 1], xlabel: '$t$', ylabel: 'distance', height: 330 }), C = panel(v, 'Work in each round', { x: [-0.5, 8.5], y: [0.7, 1e5], ylog: true, xlabel: 'rounds of halving', ylabel: 'pairs of pieces', height: 330 });
  const P = points(v, A, [{ at: [[1.2, 1.2], [3, 6.3], [6.6, 0.8], [8.8, 5]], color: 'ink' }, { at: [[0.8, 1.6], [1.8, 5.8], [4.4, 6.2], [5.6, 1.2], [8, 1], [9.2, 4.8], [7, 6], [6, 4]], color: 'ink' }, { at: [[1, 1.2], [3.2, 7], [5.6, -0.6], [9, 5.6]].map(([x, y]) => [x, clamp(y, 0.4, 6.4)]), color: 'orange' }, { at: [[1, 4.6], [3.6, 0.6], [6.4, 6.4], [9.2, 1.4]], color: 'teal' }], [0.4, 9.6], [0.4, 6.4]);
  const equal = v.button('make all second differences equal', () => { H.evenBend(deg.value).forEach(([x, y], i) => P.G[1][i].set(x, y)); v.invalidate(); });
  const legend = legends(v), fall = memo((Q, t) => H.descent(Q, t, 6)), far = memo((Q) => ({ g: H.gap(Q), near: H.nearest(Q) })), tree = memo((Q, R) => { const T = H.pairs(Q, R, 8); const X = H.crossings(Q, R, T); return { T, X, stuck: H.apart(T.levels[8].pairs, X, 8) }; }); let read = '';
  v.render(() => {
    const m = mode.value; vis([level, at], m === 'cut'); vis([deg, equal], m === 'bound'); vis([depth], m === 'cross'); show(L, m === 'cut'); show(D, m === 'bound'); show(C, m === 'cross');
    A.setTitle(m === 'cut' ? 'Curve and control polygons' : m === 'bound' ? 'Curve and polygon, tied at equal $t$' : 'Two curves and the pieces still in play');
    if (m === 'cut') {
      const Q = P.use(P.G[0]), t = at.value, k = level.value, S = H.cutAll(Q, t, k), z = fall(`${keyOf(Q)},${t}`, Q, t), sure = 1 / Math.max(t, 1 - t) ** 2, flat = z[0].bound < 1e-9, now = z[k], was = z[k - 1];
      A.path(curveOf(Q), { color: 'blue', width: k > 2 ? 7 : 4, alpha: k > 2 ? 0.45 : 1 }); if (k > 0) A.path(Q, { color: 'muted', width: 1.5, dash: true }); if (k === 1) { const rows = H.cascade(Q, t); A.path(rows[1], { color: 'muted', width: 1.5 }); }
      S.forEach((p, i) => { A.path(p, { color: k === 0 ? 'orange' : i % 2 ? 'teal' : 'orange', width: 2.5 }); p.forEach((q) => A.dot(...q, { color: k === 0 ? 'orange' : i % 2 ? 'teal' : 'orange', r: k > 3 ? 2.2 : 4 })); }); if (k === 1) A.dot(...S[1][0], { color: 'gold', r: 7 });
      legend([['blue', 'curve'], ['orange', k ? 'polygons of the 1st, 3rd, … piece' : 'control polygon'], k > 0 && ['teal', k > 1 ? 'polygons of the 2nd, 4th, … piece' : 'polygon of the 2nd piece'], k > 0 && ['muted', k === 1 ? 'first polygon and its cascade' : 'first polygon', { dash: k > 1 }], k === 1 && ['gold', 'the cut', { dot: true }], !flat && ['pink', 'measured distance', { dot: true }], !flat && ['red', 'bound: ⅓ × largest second difference', { dash: true }], ['ink', 'points to move', { dot: true }], P.on.value && ['ink', 'ring: chosen point', { dot: true }]].map((x) => (x && k === 1 && x[1] === 'polygons of the 1st, 3rd, … piece' ? ['orange', 'polygon of the 1st piece'] : x)));
      if (flat) L.text('The polygon is the curve: distance 0', 3, 0.03, { align: 'center', color: 'ink', size: 13 }); else { const hi = 10 ** Math.ceil(Math.log10(z[0].bound * 1.2)), lo = 10 ** Math.floor(Math.log10(Math.max(1e-14, Math.min(...z.map((x) => x.gap)) * 0.8))); L.setView([-0.3, 6.3], [lo, hi]); L.path(z.map((x) => [x.level, x.bound]), { color: 'red', width: 2, dash: true }); L.path(z.map((x) => [x.level, x.gap]), { color: 'pink', width: 1.5 }); z.forEach((x) => L.dot(x.level, x.gap, { color: 'pink', r: 5 })); L.vline(k, { color: 'gold', width: 1.5 }); }
      const f = (x) => fixed(Math.floor(x * 100 + 1e-7) / 100);
      read = flat ? 'The control points lie evenly spaced on one line: the polygon **is** the curve, and cutting changes nothing.' : `${S.length} ${S.length > 1 ? 'pieces' : 'piece'}: largest distance at equal $t$ **${twoSigs(now.gap, now.bound)[0]}**, bound ${twoSigs(now.gap, now.bound)[1]}.\n${k ? `The last round divided the distance by **${fixed(was.gap / now.gap)}** and the bound by ${fixed(was.bound / now.bound)}. With cuts at ${fixed(t)}, division of the bound by ${f(sure)} or more is certain.` : 'Now cut.'}`;
    } else if (m === 'bound') {
      const n = deg.value, Q = P.use(P.G[1].slice(0, n + 1)), { g, near } = far(keyOf(Q), Q), top = H.constant(n) * H.bend(Q), flat = top < 1e-9;
      for (let i = 1; i < 48; i++) A.segment(H.bez(Q, i / 48), H.onPolygon(Q, i / 48), { color: 'muted', width: 1 }); A.path(Q, { color: 'orange', width: 2.5 }); A.path(curveOf(Q), { color: 'blue', width: 3.5 }); if (!flat) { const p = H.bez(Q, g.at), q = H.onPolygon(Q, g.at); A.segment(p, q, { color: 'pink', width: 4 }); }
      legend([['blue', 'curve'], ['orange', 'control polygon'], ['muted', 'ties: same $t$ on both'], !flat && ['pink', 'distance; thick: the longest tie'], ['red', 'bound', { dash: true }], ['ink', 'points to move', { dot: true }], P.on.value && ['ink', 'ring: chosen point', { dot: true }]]);
      D.setView([0, 1], [0, flat ? 1 : 1.12 * top]); D.line(0, top, 1, top, { color: 'red', width: 2.5, dash: true }); D.path(seq(0, 1, 24 * n, (t) => [t, H.len(H.sub(H.bez(Q, t), H.onPolygon(Q, t)))]), { color: 'pink', width: 3 }); if (!flat) D.dot(g.at, g.value, { color: 'pink', r: 6 });
      read = flat ? 'All second differences are zero: polygon and curve are the same.' : `Longest tie **${sig(g.value)}**. Bound: $N(${n})=${H.CONSTANT[n]}$ times the largest second difference ${sig(H.bend(Q))} gives **${sig(top)}**. ${1 - g.value / top < 1e-9 ? 'They are **equal**.' : `The tie uses ${g.value / top > 0.995 ? 'over 99' : fixed((100 * g.value) / top, 0)}% of it.`}\nTo the *nearest* polygon point the distance is at most about ${sig(near)}.`;
    } else {
      const Q = P.use([...P.G[2], ...P.G[3]]), U = Q.slice(0, 4), W = Q.slice(4), { T, X, stuck } = tree(keyOf(Q), U, W), k = depth.value, live = T.levels[k].pairs, good = H.holds(live, X, k), all = T.levels.slice(0, k + 1).reduce((a, x) => a + x.tested, 0);
      const I = new Set(live.map((x) => x[0])), O = new Set(live.map((x) => x[1])); [[I, T.A, 'orange'], [O, T.B, 'teal']].forEach(([set, tr, c]) => { A.path(curveOf(tr[0][0].p), { color: 'muted', width: 2 }); for (const i of set) { const { p, b } = tr[k][i]; A.rect(...b, { color: c, fill: c, fillAlpha: 0.13, width: 1.2 }); A.path(curveOf(p, 16), { color: c, width: 3.5 }); } }); X.forEach((x) => A.dot(...x.at, { color: 'green', r: 6 }));
      legend([['orange', 'first curve: its control points, pieces kept and boxes'], ['teal', 'second curve: the same'], ['muted', 'given up'], X.length && ['green', 'crossing', { dot: true }], ['purple', 'pairs kept', { area: true }], ['pink', 'pairs tested', { dot: true }], ['ink', 'all pairs of pieces', { dash: true }], P.row()].filter((x) => x && !(x[1] === 'given up' && I.size === 2 ** k && O.size === 2 ** k)));
      T.levels.forEach((x, i) => { if (x.pairs.length) C.rect(i - 0.34, 0.7, i + 0.34, x.pairs.length, { color: 'purple', fill: 'purple', fillAlpha: i <= k ? 0.5 : 0.12, width: 1 }); if (x.tested) C.dot(i, x.tested, { color: 'pink', r: 5 }); }); C.path(T.levels.map((_, i) => [i, 4 ** i]), { color: 'ink', width: 2, dash: true }); C.vline(k, { color: 'gold', width: 1.5 });
      const last = T.levels[8].pairs.length, N = X.length;
      read = `After ${k} round${k === 1 ? '' : 's'}: ${big(live.length)} of ${big(4 ** k)} pairs of pieces kept, after ${big(all)} box test${all === 1 ? '' : 's'}.\n${last === 0 ? (live.length ? 'All of them turn out to be false alarms.' : '**Proved: the curves do not meet.**') : N ? `**${N} clean crossing${N === 1 ? '' : 's'}** found. ${stuck ? `Elsewhere ${big(stuck)} pair${stuck === 1 ? ' is' : 's are'} still left after round 8: there the curves touch, nearly touch or run together.` : live.length > good ? `${big(live.length - good)} of the kept pairs ${live.length - good === 1 ? 'holds' : 'hold'} none.` : 'Every pair kept holds one.'}` : `Eight rounds leave ${big(last)} pair${last === 1 ? '' : 's'}, but no clean crossing: the curves touch, nearly touch or run together.`}`;
    }
  });
  v.readout(() => read);
}
