// Visualizations for DG 7.1 to 7.4. Models: ch07a.model.shared.js. Signs: S = −dN, H = (k1 + k2)/2, as in dg-6.7.
import * as M from './ch07a.model.shared.js';

const { seq, clamp, add, sub, mul, mid, TAU } = M;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const space = (v, title, o = {}) => v.stage3d({ title, axes: false, persp: 9, height: 400, minWidth: 300, weight: 1.35, ...o });
const show = (on, ...stages) => stages.forEach((s) => { s.el.style.display = on ? '' : 'none'; });
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean));
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const fixed = (x, d = 2) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
/** Two figures of a percentage; tiny values are not called zero. */
const percent = (x) => { const p = 100 * x; return p < 1e-3 ? 'less than 0.001%' : `${p >= 10 ? p.toFixed(0) : p.toFixed(clamp(1 - Math.floor(Math.log10(p)), 1, 4))}%`; };
const signed = (x, d = 2) => { const s = fixed(x, d); return Number(x.toFixed(d)) > 0 ? '+' + s : s; };
const rad = (d) => (d * TAU) / 360;
/** A blend of two palette colours in 40 steps, so that the runtime's colour cache stays small. */
const blend = (v, a, b, t) => v.mix(a, b, Math.round(40 * clamp(t, 0, 1)) / 40);
const lift = { bias: -0.12 };
/** Centre and scale that keep these points inside the 3D panel at every turn round the vertical. */
const fit = (A, pts) => M.fitView(pts, { W: A.W, H: A.H, range: A.o.range, persp: A.o.persp, pitch: A.pitch ?? A.o.pitch });
/** Three decimals, and more while a number other than 1 would be printed as 1. */
const ratio = (x) => { let d = 3; while (d < 8 && Number(x.toFixed(d)) === 1) d++; return fixed(x, d); };

/* ── 7.1 ── */
const FULL = 0.08; // strain drawn in full red
export function sheetViz(v) {
  const mode = v.select('show', [{ value: 'bend', label: 'bend a flat sheet' }, { value: 'lean', label: 'lean the lines' }], 'bend');
  const kind = v.select('bend it into', [{ value: 'cylinder', label: 'cylinder' }, { value: 'cone', label: 'cone' }, { value: 'tangent', label: 'tangent developable' }], 'tangent');
  const bend = v.slider('bend (%)', 0, 100, 70, { step: 1, int: true }), line = v.slider('gold line (%)', 0, 100, 65, { step: 1, int: true });
  const base = v.select('lines stand on a', [{ value: 'circle', label: 'circle' }, { value: 'helix', label: 'helix' }], 'circle');
  const side = v.slider('lean sideways (degrees)', -50, 50, 35, { step: 1, int: true }), out = v.slider('lean outwards (degrees)', -30, 30, 0, { step: 1, int: true });
  const turn = v.slider('turn from tangent to normal (degrees)', 0, 90, 60, { step: 1, int: true }), size = v.slider('size of the piece (%)', 20, 100, 100, { step: 1, int: true });
  const A = space(v, 'In space', { range: 1.6, yaw: -1, pitch: 0.5 }), F = v.stage({ title: 'The same sheet, flat', x: [-2.3, 2.3], y: [-1.4, 1.4], equal: true, axes: false, height: 400, minWidth: 285 });
  const C = panel(v, 'Bending along the gold line', { x: [0, 2], y: [-0.2, 2.5], xlabel: 'place on the gold line', ylabel: 'curvature', height: 250, full: true });
  const D = panel(v, 'Turn of the tangent plane along the gold line', { x: [-0.7, 0.7], y: [-60, 60], xlabel: 'place on the gold line, from its middle', ylabel: 'degrees', height: 250, full: true });
  const legend = legends(v), flat = memo(M.flatten); let read = '';
  v.render(() => {
    const b = mode.value === 'bend', ring = base.value === 'circle'; vis([kind, bend, line], b); vis([base, size], !b); vis([side, out], !b && ring); vis([turn], !b && !ring); show(b, C); show(!b, D);
    F.setTitle(b ? 'The same sheet, flat' : 'The strip pressed flat: best map the search found');
    if (b) {
      const key = kind.value, s = bend.value / 100, S = M.SHEETS[key], X = (a, q) => S.X(a, q, s), a0 = S.A[0] + (S.A[1] - S.A[0]) * line.value / 100;
      legend([['accent', 'the sheet'], ['gold', 'gold line: stays straight; its curvature'], ['teal', 'curvature across the gold line'], ['orange', 'pencil line, straight on the flat sheet'], ['purple', 'the two end edges']]);
      const grid = seq(0, 6, 6).flatMap((i) => seq(0, 4, 4, (j) => [S.A[0] + (S.A[1] - S.A[0]) * i / 6, S.B[0] + (S.B[1] - S.B[0]) * j / 4])), fits = seq(0, 1, 5).map((e) => fit(A, grid.map((g) => S.X(...g, e)))), size1 = Math.min(...fits.map((e) => e.k)), c = fit(A, grid.map((g) => X(...g))).c, put = (p) => mul(sub(p, c), size1), Y = (a, q) => put(X(a, q)); // one scale for every bend: the sheet must not seem to stretch
      A.surface(Y, S.A, S.B, { nu: 48, nv: 12, color: 'accent', alpha: 0.96 }); for (const a of seq(S.A[0], S.A[1], 16)) A.path(seq(S.B[0], S.B[1], 12, (q) => Y(a, q)), { color: 'panel', width: 1.2, alpha: 0.6, bias: -0.08 });
      for (const a of S.A) A.path(seq(S.B[0], S.B[1], 12, (q) => Y(a, q)), { color: 'purple', width: 3.5, ...lift }); A.path(seq(S.B[0], S.B[1], 12, (q) => Y(a0, q)), { color: 'gold', width: 5, ...lift });
      const P = M.pencil(key, s); A.path(P.pts.filter((_, i) => i % 10 === 0).map(put), { color: 'orange', width: 3, ...lift });
      const f = (a, q) => S.flat(a, q), rim = [...seq(S.A[0], S.A[1], 60, (a) => f(a, S.B[0])), ...seq(S.A[1], S.A[0], 60, (a) => f(a, S.B[1]))]; F.setView(...({ cylinder: [[-2.2, 2.2], [-1.3, 1.3]], cone: [[-2.3, 2.3], [-2.25, 1.35]], tangent: [[-1.6, 2.5], [-0.2, 3.4]] })[key]);
      F.poly(rim, { fill: 'accent', fillAlpha: 0.35, color: 'accent', width: 1.5 }); for (const a of seq(S.A[0], S.A[1], 16)) F.path([f(a, S.B[0]), f(a, S.B[1])], { color: 'panel', width: 1, alpha: 0.8 });
      for (const a of S.A) F.path([f(a, S.B[0]), f(a, S.B[1])], { color: 'purple', width: 3.5 }); F.path([f(a0, S.B[0]), f(a0, S.B[1])], { color: 'gold', width: 5 }); F.path(P.ends, { color: 'orange', width: 3 });
      const L = S.B[1] - S.B[0], marks = seq(0, L, 40, (t) => { const z = M.measure(X, a0, S.B[0] + t), big = Math.abs(z.k1) > Math.abs(z.k2) ? z.k1 : z.k2; return [t, Math.abs(big), Math.abs(z.k1 + z.k2 - big), Math.abs(z.K)]; });
      C.setView([0, L], [-0.15, 2.4]); C.path(marks.map((m) => [m[0], m[2]]), { color: 'gold', width: 5 }); C.path(marks.map((m) => [m[0], m[1]]), { color: 'teal', width: 2.5 }); // teal on top: both are 0 on the flat sheet
      let K = 0; for (const [a, q] of grid) { const z = M.measure(X, clamp(a, S.A[0] + 0.01, S.A[1] - 0.01), clamp(q, S.B[0] + 0.01, S.B[1] - 0.01)); K = Math.max(K, Math.abs(z.K)); }
      const top = Math.max(...marks.map((m) => m[1])), low = Math.min(...marks.map((m) => m[1]));
      read = `Pencil line: ${fixed(P.sheet, 3)} long when flat, **${fixed(P.space, 3)} in space**; its ends are ${fixed(P.gap, 3)} apart.\nCurvature across the gold line ${top - low < 5e-3 ? `is ${fixed(top)}` : `goes from ${fixed(marks[0][1])} to ${fixed(marks[40][1])}`}, along it 0. $|K|$ at 35 points: ${K < 1e-6 ? 'below 0.000001' : fixed(K, 6)}.${s === 1 && key !== 'tangent' ? ' The purple edges now meet: to unroll, cut there.' : ''}`;
    } else {
      const a = ring ? Math.tan(rad(side.value)) : rad(turn.value), o = ring ? Math.tan(rad(out.value)) : 0, R = M.ruled(base.value, a, o), q = size.value / 100, c = ring ? 0 : 1.1, S = [-1.05 * q, 1.05 * q], half = (ring ? 0.7 : 0.4) * q, T = [c - half, c + half], none = ring ? side.value === 0 : turn.value === 0;
      const z = flat([base.value, a, o, q].join(), R, S, T), nu = 24, nv = 12, W = seq(S[0], S[1], nu, (s) => seq(T[0], T[1], nv, (t) => ({ X: M.ruledPoint(R, s, t), ...z.at(s, t) })));
      legend([['accent', 'lengths right', { area: true }], ['red', `lengths wrong by ${100 * FULL}% or more; mixed colours: less`, { area: true }], ['gold', 'gold line: one straight line of the strip'], ['teal', 'direction square to the strip; its turn'], ring && ['muted', 'the other lines of the whole band']]);
      const wrong = (p) => Math.max(Math.abs(p.big - 1), Math.abs(p.small - 1)), full = ring ? 0.7 : 0.4, long = ring ? 0.42 : 0.29, tip = (t) => { const { b1, d, d1 } = M.ruledFrame(R, 0); return add(M.ruledPoint(R, 0, t), mul(M.unit(M.cross(add(b1, mul(d1, t)), d)), long)); },
        core = fit(A, [...seq(ring ? -TAU / 2 : -1.05, ring ? TAU / 2 : 1.05, 24, (s) => [c - full, c, c + full].map((t) => M.ruledPoint(R, s, t))).flat(), tip(c - full), tip(c + full)]), Y = (p) => mul(sub(p, core.c), core.k), cell = (i, j) => blend(v, 'accent', 'red', (wrong(W[i][j]) + wrong(W[i + 1][j]) + wrong(W[i][j + 1]) + wrong(W[i + 1][j + 1])) / 4 / FULL);
      const ds = (S[1] - S[0]) / nu, dt = (T[1] - T[0]) / nv; A.surface((s, t) => Y(M.ruledPoint(R, s, t)), S, T, { nu, nv, alpha: 0.96, shade: false, colorFn: (s, t) => cell(clamp(Math.round((s - S[0]) / ds), 0, nu - 1), clamp(Math.round((t - T[0]) / dt), 0, nv - 1)) });
      for (let i = 0; i <= nu; i += 2) A.path(W[i].map((p) => Y(p.X)), { color: 'panel', width: 1.2, alpha: 0.6, bias: -0.08 });
      if (ring) for (let i = 0; i < 24; i++) { const s = S[1] + ((TAU - 2 * S[1]) * (i + 0.5)) / 24; A.line(Y(M.ruledPoint(R, s, T[0])), Y(M.ruledPoint(R, s, T[1])), { color: 'muted', width: 1.2, alpha: 0.55 }); }
      A.path(seq(T[0], T[1], nv, (t) => Y(M.ruledPoint(R, 0, t))), { color: 'gold', width: 5, ...lift });
      for (const t of seq(T[0], T[1], 4)) A.arrow(Y(M.ruledPoint(R, 0, t)), Y(tip(t)), { color: 'teal', width: 3, bias: -0.3 });
      let xs = W.flat().map((p) => p.p[0]), ys = W.flat().map((p) => p.p[1]); const g = (Math.min(...xs) + Math.max(...xs)) / 2, h = (Math.min(...ys) + Math.max(...ys)) / 2, P = ([x, y]) => [x - g, y - h], wide = 0.56 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); F.setView([-wide, wide], [-wide, wide]);
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const col = cell(i, j); F.poly([W[i][j], W[i + 1][j], W[i + 1][j + 1], W[i][j + 1]].map((p) => P(p.p)), { fill: col, fillAlpha: 0.95, color: col, width: 0.8 }); }
      for (let i = 0; i <= nu; i += 2) F.path(W[i].map((p) => P(p.p)), { color: 'panel', width: 1, alpha: 0.8 }); F.path(W[nu / 2].map((p) => P(p.p)), { color: 'gold', width: 5 });
      const at = seq(-half, half, 60), deg = at.map((t) => M.planeTurn(R, 0, c, c + t)), top = Math.max(...deg.map(Math.abs)), lim = top > 58 ? 100 : 60; D.setView([-half, half], [-lim, lim]); D.hline(0, { color: 'ink', width: 1, alpha: 0.5 }); D.path(at.map((t, i) => [t, deg[i]]), { color: 'teal', width: 3 });
      let worst = 0; W.flat().forEach((p) => { worst = Math.max(worst, wrong(p)); }); const N = none ? 0 : M.twist(R), K = none ? 0 : M.ruledK(R, 0, c), total = none ? 0 : Math.abs(deg[60] - deg[0]);
      const few = (x) => (Math.abs(x) < 5e-4 ? 'below 0.001 in size' : fixed(x, 3));
      read = none ? `$\\det(\\beta',\\delta,\\delta')$ = 0 and $K$ = 0: the tangent plane does not turn along the gold line. The strip is flat${ring ? out.value === 0 ? ', a piece of a cylinder' : ', a piece of a cone' : ', a piece of a tangent developable'}, and it presses flat with **no strain** (measured: ${percent(z.rms)}).`
        : `$\\det(\\beta',\\delta,\\delta')$ is ${few(N)}, $K$ in the middle of the gold line is ${few(K)}; the tangent plane turns along it by ${total < 0.05 ? 'less than 0.1' : fixed(total, 1)}°.\nBest flattening the search found: lengths wrong by **${percent(z.rms)}** (root mean square), ${percent(worst)} at the worst place.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.2 ── */
const NAMES = { cylinder: 'cylinder', cone: 'cone', tangent: 'tangent developable' };
export function flatViz(v) {
  const mode = v.select('show', [{ value: 'types', label: 'three types' }, { value: 'mixed', label: 'where the list fails' }], 'types');
  const kind = v.select('sheet', [{ value: 'cylinder', label: 'sheet A' }, { value: 'cone', label: 'sheet B' }, { value: 'tangent', label: 'sheet C' }], 'cone'), odd = v.select('sheet', [{ value: 'two', label: 'two cones joined' }, { value: 'flaps', label: 'triangle with three flaps' }], 'flaps');
  const px = v.slider('point, left to right', -1, 1, 0.2, { step: 0.01, decimals: 2 }), py = v.slider('point, front to back', -1, 1, 0.1, { step: 0.01, decimals: 2 }), eps = v.slider('spoil the flatness', -0.4, 0.4, 0, { step: 0.02, decimals: 2 });
  const row = { height: 380, minWidth: 285, weight: 1 }, A = space(v, 'In space', { ...row, range: 1.3, yaw: -0.45, pitch: 0.62, weight: 1.15 }), P = v.stage({ title: 'Seen from above', x: [-1.7, 1.7], y: [-1.6, 1.8], equal: true, axes: false, ...row });
  const G = panel(v, '1/H along the line: where would it reach 0?', { ...row, x: [-2, 3], y: [-0.4, 2], xlabel: 'distance from the marked point', ylabel: '1/H, marked point = 1' });
  const C = panel(v, 'H on a cut from left to right', { ...row, x: [-1, 1], y: [0, 1], xlabel: 'left to right', ylabel: 'mean curvature H' });
  const h = P.handle(0.2, 0.1, { color: 'gold', r: 8 }); h.onDrag = () => { if (h.dragging) { px.set(clamp(h.x, -1, 1)); py.set(clamp(h.y, -1, 1)); } };
  const legend = legends(v); let read = '';
  /** Lines through a net of seeds; seeds that lie close to a line already drawn are skipped. */
  const fan = memo((S, jet, flat) => { const out = [], used = [], n1 = S.disc ? 19 : 9, d = 1.92 / (n1 - 1); for (let k = 0; k < n1 * n1; k++) { const x = -0.96 + (k % n1) * d, y = -0.96 + Math.floor(k / n1) * d; if (!M.onSheet(S, x, y)) continue; const n = flat ? 1 : 2; for (let w = 0; w < n; w++) { if (used.some(([a, b, c]) => c === w && Math.hypot(a - x, b - y) < 0.11)) continue; const f = M.follow(S, jet, x, y, flat, w, 0.04); if (!f.pts) continue; out.push(f); f.pts.forEach((p) => used.push([p[0], p[1], w])); } } return out; });
  const most = memo((S, jet) => { let m = 0; for (let i = 0; i <= 60; i++) for (let j = 0; j <= 60; j++) { const x = i / 30 - 1, y = j / 30 - 1; if (M.onSheet(S, x, y)) m = Math.max(m, M.graphCurvature(jet(x, y)).H); } return m; });
  v.render(() => {
    const types = mode.value === 'types'; vis([kind, eps], types); vis([odd], !types); const key = types ? kind.value : odd.value, S = M.FLATS[key], e = types ? Math.round(eps.value * 50) / 50 : 0, jet = M.spoiled(S, e), z = (x, y) => jet(x, y)[0];
    // the marked point, kept on the sheet
    let x = Math.round(px.value * 100) / 100, y = Math.round(py.value * 100) / 100; if (S.disc) { const r = Math.hypot(x, y); if (r > 0.98) { x *= 0.98 / r; y *= 0.98 / r; } } else { x = clamp(x, -S.box[0] + 0.02, S.box[0] - 0.02); y = clamp(y, -S.box[1] + 0.02, S.box[1] - 0.02); } h.set(x, y);
    const flat = e === 0, rim3 = S.disc ? seq(0, TAU, 48, (t) => [Math.cos(t), Math.sin(t)]) : seq(0, 8, 8).flatMap((i) => seq(0, 8, 8, (j) => [S.box[0] * (i / 4 - 1), S.box[1] * (j / 4 - 1)])), frame = fit(A, [[0, 0], ...rim3].map(([a, b]) => [a, b, z(a, b)])), Y = (p) => mul(sub(p, frame.c), frame.k), lines = fan(`${key},${e}`, S, jet, flat);
    const up = (q) => Y([q[0], q[1], z(q[0], q[1])]), corners = [[1, 2], [2, 0], [0, 1]].map(([a, b]) => [M.FLAPS[a][0] + M.FLAPS[b][0], M.FLAPS[a][1] + M.FLAPS[b][1]]);
    if (S.disc) { // the plane triangle, then each flap by its own straight lines
      const [a, b, c] = corners; A.surface((p, q) => up(mid(mid(a, b, p), c, q)), [0, 1], [0, 1], { n: 16, alpha: 1, color: 'muted' });
      for (const d of M.FLAPS) A.surface((l, q) => { const w = Math.sqrt(Math.max(0, 1 - l * l)) * q; return up([d[0] * l - d[1] * w, d[1] * l + d[0] * w]); }, [0.5, 1], [-1, 1], { nu: 12, nv: 20, alpha: 0.96, color: 'accent' });
    }
    else A.surface((a, b) => up([a, b]), [-S.box[0], S.box[0]], [-S.box[1], S.box[1]], { nu: 32, nv: 22, alpha: 0.96, color: 'accent' });
    const rim = S.disc ? seq(0, TAU, 90, (t) => [Math.cos(t), Math.sin(t)]) : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * S.box[0], b * S.box[1]]); P.setView(...((flat && { cylinder: [[-1.2, 1.2], [-1.2, 1.2]], cone: [[-1.1, 1.1], [-1.6, 1]], tangent: [[-1.1, 1.1], [-1, 2.12]] }[key]) || [[-1.15, 1.15], [-1.15, 1.15]]));
    P.poly(rim, { fill: 'accent', fillAlpha: 0.16, color: 'accent', width: 1.5 });
    const seam = key === 'two' ? [[[0, -0.6], [0, 0.6]]] : key === 'flaps' ? [[0, 1], [1, 2], [2, 0]].map(([a, b]) => [corners[a], corners[b]]) : [];
    if (key === 'flaps') P.poly(corners, { fill: 'muted', fillAlpha: 0.45, stroke: false });
    for (const f of lines) { P.path(f.pts, { color: 'accent', width: 1.3, alpha: 0.75 }); A.path(f.space.map(Y), { color: 'panel', width: 1.2, alpha: 0.75, bias: -0.08 }); }
    for (const s of seam) { P.path(s, { color: 'purple', width: 3 }); A.path(seq(0, 1, 12, (t) => up(mid(...s, t))), { color: 'purple', width: 3.5, ...lift }); }
    if (key === 'tangent' && flat) P.path(seq(0, TAU, 80, S.edge), { color: 'red', width: 1.2, alpha: 0.7 });
    const c = flat ? M.classify(S, jet, x, y) : null, path = flat ? c.path : M.follow(S, jet, x, y, false), here = M.graphCurvature(jet(x, y)), more = [];
    if (flat && c.path) for (const q of [-0.16, 0.16]) { const p = [x - c.dir[1] * q, y + c.dir[0] * q]; if (!M.onSheet(S, ...p)) continue; const f = M.follow(S, jet, ...p, true); if (f.pts) more.push({ path: f, f: M.focal(jet, f) }); }
    const draw = (f, q, col, w) => { P.path(q.pts, { color: col, width: w }); A.path(q.space.filter((_, i) => i % 4 === 0 || i === q.space.length - 1).map(Y), { color: col, width: w, ...lift }); if (f?.point) { const a = q.pts[0], b = q.pts[q.pts.length - 1], g = f.point, near = Math.hypot(a[0] - g[0], a[1] - g[1]) < Math.hypot(b[0] - g[0], b[1] - g[1]) ? a : b; P.path([near, g], { color: col, width: w * 0.6, dash: true }); P.dot(g[0], g[1], { color: 'red', r: col === 'gold' ? 6 : 4 }); } };
    if (path?.pts) { more.forEach((m) => draw(m.f, m.path, 'orange', 2.2)); draw(c?.f, path, 'gold', 4); if (!flat) { const other = M.follow(S, jet, x, y, false, 1); if (other.pts) draw(null, other, 'gold', 2); } } A.dot(up([x, y]), { color: 'gold', r: 7, bias: -0.15 });
    // three types: 1/H along the line; where the list fails: H across the pieces
    const near = types && c?.path && M.focal(jet, c.path); show(!!near, G); show(!types, C);
    if (near) {
      const i0 = c.path.i0, flip = near.parallel || near.zero > 0 ? 1 : -1, unitH = near.y[i0], rows = [[c.path, near, 'gold', 4], ...more.map((m) => [m.path, m.f, 'orange', 2.2])], pts = rows.map(([p, f, col, w]) => { const s = (p.pts[p.pts.length - 1][0] - p.pts[0][0]) * c.dir[0] + (p.pts[p.pts.length - 1][1] - p.pts[0][1]) * c.dir[1] < 0 ? -flip : flip; return { col, w, dots: p.arc.map((a, i) => [s * a, f.y[i] / unitH]), zero: f.parallel ? null : s * f.zero }; });
      const xs = pts.flatMap((q) => q.dots.map((d) => d[0]).concat(q.zero ?? [])), hi = Math.max(1.5, ...pts.flatMap((q) => q.dots.map((d) => d[1]))); G.setView([Math.min(...xs) - 0.1, Math.max(...xs) + 0.25], [-0.12 * hi, 1.08 * hi]); G.hline(0, { color: 'ink', width: 1, alpha: 0.5 });
      for (const q of pts.reverse()) { G.path(q.dots, { color: q.col, width: q.w }); if (q.zero !== null) { const end = q.dots.reduce((a, b) => (Math.abs(b[0] - q.zero) < Math.abs(a[0] - q.zero) ? b : a)); G.path([end, [q.zero, 0]], { color: q.col, width: 1.5, dash: true }); G.dot(q.zero, 0, { color: 'red', r: q.col === 'gold' ? 6 : 4 }); } } G.dot(0, 1, { color: 'gold', r: 6 });
    }
    if (!types) {
      const w = S.disc ? Math.sqrt(1 - y * y) : S.box[0], cut = seq(-w, w, 240, (t) => [t, Math.abs(M.graphCurvature(jet(t, y)).H)]), top = most(key, S, jet), at = key === 'two' ? [0] : M.FLAPS.filter((d) => Math.abs(d[0]) > 0.1).map((d) => (0.5 - d[1] * y) / d[0]).filter((t) => M.FLAPS.every((d) => d[0] * t + d[1] * y < 0.5 + 1e-9));
      P.line(-w, y, w, y, { color: 'teal', width: 1.8, dash: true }); C.setView([-1.05, 1.05], [-0.05 * top, 1.08 * top]); C.hline(0, { color: 'ink', width: 1, alpha: 0.4 }); for (const t of at) C.vline(t, { color: 'purple', width: 2, dash: true }); C.path(cut, { color: 'teal', width: 3 }); C.dot(x, Math.abs(here.H), { color: 'gold', r: 7 });
    }
    const focus = flat && c.path && !c.f.parallel;
    legend([['gold', c?.path || path?.pts ? 'marked point and its line' : 'marked point'], more.length > 0 && ['orange', more.length === 1 ? 'a line beside it' : 'two lines beside it'], !types && ['teal', 'cut from left to right through the point; H on it'], (focus || (key === 'tangent' && flat)) && ['red', key === 'tangent' ? 'where 1/H would reach 0; the curve the lines touch' : 'where 1/H would reach 0'], ['accent', lines.length > 0 ? 'the sheet, with more lines of zero normal curvature' : 'the sheet'], key === 'flaps' && ['muted', 'plane part: every second derivative is 0'], seam.length > 0 && ['purple', key === 'two' ? 'seam, a line of planar points' : 'edge of the plane part']]);
    const place = `At (${fixed(x)}, ${fixed(y)})`;
    if (!flat) read = `${place} $K$ ${Math.abs(here.K) < 5e-4 ? 'is smaller than 0.001 in size, but not 0 all over' : `= ${fixed(here.K, 3)}`}: the sheet is **no longer flat**, and the theorem says nothing about it. ${path.pts ? `Two lines of zero normal curvature cross here. The thick one leaves its chord by ${path.bow < 5e-4 ? 'less than 0.001' : fixed(path.bow, 3)} (seen from above).` : 'No direction has normal curvature 0, so there is no line to follow.'}`;
    else if (c.type === 'planar') { const inside = key === 'flaps' && M.FLAPS.every((d) => d[0] * x + d[1] * y < 0.5 - 1e-3); read = inside ? `${place} the second derivatives are 0: a **planar point**, and every direction has normal curvature 0. Here a whole neighbourhood is a piece of a **plane**.` : `${place} the second derivatives are 0: a planar point on the seam, so the test is **undecided**. No neighbourhood of it is a piece of one plane, cylinder, cone or tangent developable.`; }
    else if (c.type === 'mixed') read = `${place} the three closest lines do not agree in type: too near the seam to decide.`;
    else read = `${place} $K$ = 0 and $H$ = ${Math.abs(here.H) < 5e-5 ? 'a number below 0.0001' : fixed(here.H, 4)}. ${c.type === 'cylinder' ? '1/H keeps its value along each line: the lines are parallel.' : c.type === 'cone' ? '1/H would reach 0 at the same point for all neighbouring lines: they meet there.' : `The place where 1/H would reach 0 moves from line to line, and it moves along the line itself: the lines touch a curve.`}\nNear this point the sheet is a piece of a **${NAMES[c.type]}**.`;
  });
  v.readout(() => read);
}

/* ── 7.3 ── */
const SURFACES = [['catenoid', 'catenoid'], ['helicoid', 'helicoid'], ['enneper', 'Enneper'], ['scherk', 'Scherk'], ['sphere', 'sphere'], ['torus', 'torus']];
export function minimalViz(v) {
  const mode = v.select('show', [{ value: 'map', label: 'map of H' }, { value: 'cuts', label: 'two crossing cuts' }], 'map');
  const kind = v.select('surface', SURFACES.map(([value, label]) => ({ value, label })), 'catenoid'), q = v.slider('stretch upwards (factor)', 0.6, 1.6, 0.6, { step: 0.02, decimals: 2 }), flip = v.toggle('normal on the other side', false);
  const a = v.slider('marked point, first way (%)', 0, 100, 80, { step: 1, int: true }), b = v.slider('marked point, second way (%)', 0, 100, 60, { step: 1, int: true }), phi = v.slider('turn the cuts (degrees)', 0, 180, 30, { step: 1, int: true });
  const A = space(v, 'H on the surface', { range: 1.85, yaw: -0.6, pitch: 0.42, height: 440, weight: 1.5 }), K = panel(v, 'Every point by its principal curvatures', { x: [-1.5, 1.5], y: [-1.5, 1.5], equal: true, xlabel: 'larger curvature k₁', ylabel: 'smaller curvature k₂', height: 440 });
  const N = panel(v, 'Curvature of the cut in every direction', { x: [0, 180], y: [-1.5, 1.5], xlabel: 'angle from the k₁ direction (°)', ylabel: 'normal curvature', height: 440, xticks: [0, 45, 90, 135, 180] });
  const legend = legends(v), map = memo(M.mapOf); let read = '';
  /** Blue below 0, red above, a middle grey at 0; full colour at |H| = 1. */
  const hue = (H) => blend(v, blend(v, 'panel', 'muted', 0.45), H < 0 ? 'blue' : 'red', Math.abs(H) < 1e-6 ? 0 : 0.12 + 0.88 * Math.min(1, Math.abs(H)));
  v.render(() => {
    const m = mode.value === 'map', key = kind.value, S = M.MAPS[key], s = Math.round(q.value * 50) / 50, side = flip.value ? -1 : 1, Z = map([key, s, side].join(), key, s, side), X = M.stretched(key, s); vis([phi], !m); show(m, K); show(!m, N);
    const u = S.U[0] + ((S.U[1] - S.U[0]) * (0.5 + 0.98 * (a.value / 100 - 0.5))), w = S.V[0] + ((S.V[1] - S.V[0]) * clamp(b.value / 100, 0.02, 0.98)), z = M.measure(X, u, w, side * S.side), du = (S.U[1] - S.U[0]) / S.nu, dv = (S.V[1] - S.V[0]) / S.nv;
    const reach = Math.max(...seq(S.U[0], S.U[1], 8, (x) => Math.max(...S.V.map((y) => M.len(X(x, y)))))), k = Math.min(1, 1.78 / reach), Y = (p) => mul(p, k); // tall forms are drawn smaller to fit
    A.surface((x, y) => Y(X(x, y)), S.U, S.V, { nu: S.nu, nv: S.nv, alpha: 1, wire: true, colorFn: (x, y) => hue(Z.H[clamp(Math.round((y - S.V[0]) / dv), 0, S.nv - 1) * S.nu + clamp(Math.round((x - S.U[0]) / du), 0, S.nu - 1)]) });
    const t = m ? 0 : rad(phi.value), e1 = add(mul(z.d1, Math.cos(t)), mul(z.d2, Math.sin(t))), e2 = add(mul(z.d1, -Math.sin(t)), mul(z.d2, Math.cos(t))), c1 = M.normalCurvature(z, t), c2 = 2 * z.H - c1;
    A.path(M.sectionArc(z, e1, c1).map(Y), { color: 'orange', width: 4, bias: -0.25 }); A.path(M.sectionArc(z, e2, c2).map(Y), { color: 'teal', width: 4, bias: -0.25 }); A.arrow(Y(z.p), Y(add(z.p, mul(z.N, 0.6))), { color: 'purple', width: 3, bias: -0.25 }); A.dot(Y(z.p), { color: 'gold', r: 6, bias: -0.3 });
    // the map is measured at the middles of its cells; the marked point can lie beyond them
    const lo = Math.min(Z.lo, z.H), hi = Math.max(Z.hi, z.H), size = Math.max(Math.abs(lo), Math.abs(hi)), zero = size < 1e-6, blue = lo < -1e-6, red = hi > 1e-6, val = (x) => (Math.abs(x) < 1e-6 ? '0' : fixed(x, Math.abs(x) < 5e-4 ? 1 - Math.floor(Math.log10(Math.abs(x))) : 3)), here = Math.abs(z.H) < 1e-6, up = z.N[2], points = S.normal ? S.normal[flip.value ? 1 : 0] : Math.abs(up) < 5e-3 ? 'level here' : up > 0 ? 'up here' : 'down here', even = hi - lo < 1e-6;
    const all = Z.k.flat().concat(z.k1, z.k2), L = 1.12 * Math.max(1, ...all.map(Math.abs));
    if (m) {
      K.setView([-L, L], [-L, L]); K.raster((x, y) => (y > x ? null : String(hue((x + y) / 2)).match(/\d+/g).map(Number)), { res: 3, key: `${L},${v.color('panel')}` }); K.text('no points here: k₂ ≤ k₁', -0.42 * L, 0.9 * L, { color: 'muted', size: 12 }); K.line(-2 * L, 2 * L, 2 * L, -2 * L, { color: 'green', width: 2.5 }); K.dots(Z.k.filter((_, i) => i % Math.max(1, Math.floor(Z.k.length / 260)) === 0), { r: 2.6, color: 'ink' }); K.dot(z.k1, z.k2, { color: 'gold', r: 7 });
    } else {
      N.setView([0, 180], [-L, L]); N.hline(0, { color: 'ink', width: 1, alpha: 0.4 }); N.fn((x) => M.normalCurvature(z, rad(x)), { color: 'accent', width: 2.5 }); N.hline(z.H, { color: 'green', width: 2.5 }); const other = (phi.value + 90) % 180; N.dot(phi.value, c1, { color: 'orange', r: 7 }); N.dot(other, c2, { color: 'teal', r: 7 });
    }
    legend([!zero && blue && ['blue', 'H below 0, full colour from −1', { area: true }], !zero && red && ['red', 'H above 0, full colour from 1', { area: true }], ['muted', 'H = 0', { area: true }], ['orange', m ? 'cut that bends with k₁' : 'first cut'], ['teal', m ? 'cut that bends with k₂' : 'second cut, square to the first'], ['purple', 'normal N'], ['gold', 'marked point', { dot: true }], m ? ['green', 'line where k₁ + k₂ = 0'] : ['green', 'H at this point, the average'], m ? ['ink', 'points of the surface', { dot: true }] : ['accent', 'every other direction']]);
    if (m) read = `At the marked point $k_1$ = ${val(z.k1)}, $k_2$ = ${val(z.k2)}, so $H$ = **${val(z.H)}** (N ${points}). ${zero ? `$H$ = 0 to six decimals at all ${Z.nu * Z.nv} places of the map: **a minimal surface**${S.zero === 'all' && s !== 1 ? ', at this stretch too' : ''}.` : even ? `$H$ is ${val(lo)} at every place of the map: constant, but not 0, so **not minimal**.` : `Over the map $H$ runs from ${val(lo)} to ${val(hi)}: **not minimal**.${lo < 0 && hi > 0 ? ' It is 0 only on some lines.' : ''}`}`;
    else read = `First cut ${val(c1)}, second cut ${val(c2)}; half their sum is **${val(z.H)}**, whichever way the pair is turned. ${here ? `At this point the two always bend equally and to opposite sides (or not at all)${zero ? '' : ', but not everywhere: this is no minimal surface'}.` : Math.abs(z.H) < 5e-4 ? 'They miss cancelling by very little, but they miss: this is no minimal surface.' : 'They do not cancel, so this is no minimal surface.'}`;
  });
  v.readout(() => read);
}

/* ── 7.4 ── */
const SHAPES = [['catenoid', 'catenoid'], ['cylinder', 'cylinder'], ['cone', 'cone'], ['barrel', 'sphere belt']], BELT = 0.8;
export function areaViz(v) {
  const mode = v.select('show', [{ value: 'first', label: 'press a bump' }, { value: 'second', label: 'film between rings' }, { value: 'discs', label: 'film or two discs' }], 'first');
  const kind = v.select('surface', SHAPES.map(([value, label]) => ({ value, label })), 'catenoid'), t = v.slider('push t', -0.4, 0.4, 0.25, { step: 0.01, decimals: 2 });
  const place = v.slider('bump: low to high (%)', -100, 100, 0, { step: 5, int: true }), width = v.slider('bump: half-width', 0.3, 0.8, 0.6, { step: 0.02, decimals: 2 }), waves = v.slider('bump: waves round the axis', 0, 6, 0, { step: 1, int: true });
  const h = v.slider('half the distance of the rings', 0.3, 1.6, 1.4, { step: 0.01, decimals: 2 }), shape = v.slider('push: flat-topped to peaked', -0.3, 0.6, 0.3, { step: 0.02, decimals: 2 }), round = v.slider('push: waves round the axis', 0, 3, 0, { step: 1, int: true });
  const A = space(v, 'In space', { range: 1.75, yaw: -0.5, pitch: 0.38, height: 430, weight: 1.2, minWidth: 420 }), B = panel(v, 'Change of area against the push', { x: [-0.4, 0.4], y: [-1, 1], xlabel: 'push t', ylabel: 'change of area', height: 430, minWidth: 380 });
  const R = panel(v, 'What a push costs over what it saves', { x: [0.28, 1.62], y: [0.4, 100], height: 430, minWidth: 380, ylog: true, xlabel: 'half the distance of the rings', ylabel: 'cost / saving (log scale)' }), Q = panel(v, 'Film against two flat discs', { x: [0.28, 1.62], y: [0.5, 1.3], height: 430, minWidth: 380, xlabel: 'half the distance of the rings', ylabel: 'film area / area of the discs' });
  const legend = legends(v), setup = memo(M.pressSetup), rowsOf = memo(M.waveRows), hs = seq(0.3, 1.6, 65), best = memo(() => hs.map(M.bestRatio)); let read = '';
  const cells = (v2, x) => blend(v, blend(v, 'panel', 'muted', 0.45), x < 0 ? 'blue' : 'red', Math.min(1, Math.abs(x) / 0.4));
  v.render(() => {
    const first = mode.value === 'first', film = mode.value === 'second', discs = mode.value === 'discs', T = discs ? 0 : Math.round(t.value * 100) / 100; vis([t], !discs); vis([kind, place, width, waves], first); vis([h], !first); vis([shape, round], film); show(first, B); show(film, R); show(discs, Q);
    const wide = Math.round(width.value * 50) / 50, H = first ? BELT : h.value, prof = first ? kind.value : 'catenoid', b = { c: (place.value / 100) * (BELT - wide), w: wide, q: waves.value, m: waves.value ? 0.7 : 0 }, f = M.wave(H, shape.value), push = first ? M.bump(b) : (z, th) => { const [p, d] = f(z); return [p * Math.cos(round.value * th), d * Math.cos(round.value * th), -round.value * p * Math.sin(round.value * th)]; };
    const rows = first ? setup(JSON.stringify([prof, b]), prof, b) : rowsOf([H, shape.value, round.value].join(), H, shape.value, round.value), law = M.firstLaw(rows), slope = M.slopeOf(rows), second = M.secondLaw(rows), dA = M.areaChange(rows, T), whole = M.bandArea(prof, H), k = first ? 1 : 1.35 / Math.cosh(H);
    // surface of revolution with the push along N; colour: local change of area
    const X = (th, z) => { const P = M.profileData(prof, z), [p] = push(z, th), r = P.r + (T * p) / P.w; return [k * r * Math.cos(th), k * r * Math.sin(th), k * (z - (T * p * P.d) / P.w)]; }, nu = 60, nv = 26;
    const local = (th, z) => { const P = M.profileData(prof, z), [p, pz, pt] = push(z, th), a = 1 - T * p * P.ku, c = 1 - T * p * P.kv, d = (T * pt) / P.r, e = (T * pz) / P.w; return Math.sqrt(a * a * c * c + c * c * d * d + a * a * e * e) - 1; };
    A.surface(X, [0, TAU], [-H, H], { nu, nv, alpha: 0.97, wire: true, colorFn: (th, z) => discs ? 'muted' : cells(v, local(th + Math.PI / nu, z + H / nv)) }); for (const z of [-H, H]) A.path(seq(0, TAU, 60, (th) => X(th, z)), { color: 'purple', width: 4, bias: -0.04 });
    const least = Math.abs(law) < 1e-9, zero = (x, d = 3) => (Math.abs(x) < 1e-7 ? '0' : Math.abs(x) < 0.5 * 10 ** -d ? `less than ${(10 ** -d).toFixed(d)} in size` : fixed(x, d)), grow = T === 0 ? 'Push the surface with t.' : `Push ${fixed(T)}: area ${fixed(whole, 3)} changes by ${zero(dA)}.`;
    const hues = [['blue', 'area lost here (full colour: 40%)', { area: true }], ['red', 'area gained here (full colour: 40%)', { area: true }]];
    if (first) { // change of area, tangent line, parabola
      const ts = seq(-0.4, 0.4, 80), exact = ts.map((x) => M.areaChange(rows, x)), bend = (x) => law * x + (second * x * x) / 2, lo = Math.min(0, ...exact), hi = Math.max(0, ...exact), gap = Math.max(hi - lo, 1e-3); B.setView([-0.42, 0.42], [lo - 0.12 * gap, hi + 0.12 * gap]); B.hline(0, { color: 'ink', width: 1, alpha: 0.4 });
      B.fn((x) => law * x, { color: 'orange', width: 2.5 }); B.fn(bend, { color: 'teal', width: 2.5, dash: true }); B.path(ts.map((x, i) => [x, exact[i]]), { color: 'accent', width: 3 }); B.dot(T, dA, { color: 'gold', r: 7 });
      legend([...(T === 0 ? [] : hues), ['purple', 'fixed edges'], ['accent', 'measured change of area'], ['orange', 'first-order law: −2t∫Hφ'], ['teal', 'with the second-order term'], ['gold', 'your push', { dot: true }]]);
      read = `${grow} Slope of the measured curve at $t=0$: **${zero(slope)}**; $-2\\int H\\varphi\\,dA$ = **${zero(law)}**.\n${least ? 'The first change is 0 for this bump, as for every bump on a minimal surface; what is left is of second order.' : '$H$ is not 0, so a small push one way gains area and a small push the other way loses it.'}`;
    } else if (film) {
      const c = M.balance(H, shape.value, round.value), top = M.bestRatio(H); legend([...(T === 0 ? [] : hues), ['purple', 'rings; last distance with a stable film'], ['gold', 'your push'], ['green', 'the best push there is']]);
      R.hline(1, { color: 'ink', width: 1.5, alpha: 0.6 }); R.vline(M.LAST, { color: 'purple', width: 2, dash: true }); R.path(hs.map((x) => [x, M.balance(x, shape.value, round.value).ratio]), { color: 'gold', width: 2.5 }); R.path(hs.map((x, i) => [x, best('all')[i]]), { color: 'green', width: 3 }); R.dot(H, c.ratio, { color: 'gold', r: 7 }); R.dot(H, top, { color: 'green', r: 5 });
      const verdict = H < M.LAST ? 'Every push that keeps the rings costs area to second order: **stable**.' : c.second < 0 ? 'Small pushes of this kind save area in both directions: **unstable**, not even a local minimum.' : 'A small push of this kind costs area, but the best kind saves some: **unstable** all the same.';
      read = `${grow} For small pushes of this kind $A'(0)$ = 0, $A''(0)$ = **${zero(c.second, 2)}**.\nCost over saving is ${ratio(c.ratio)}, for the best push ${ratio(top)}. ${verdict}`;
    } else {
      const D = M.discRatio(H), r = k * Math.cosh(H); legend([['muted', 'film', { area: true }], ['pink', 'two flat discs; film area over their area'], ['purple', 'rings; last distance with a stable film'], ['gold', 'your rings', { dot: true }]]);
      for (const z of [-H, H]) A.surface((x, th) => [x * r * Math.cos(th), x * r * Math.sin(th), k * z], [0, 1], [0, TAU], { nu: 6, nv: 48, color: 'pink', alpha: 0.4, shade: false });
      Q.hline(1, { color: 'ink', width: 1.5, alpha: 0.6 }); Q.vline(M.LAST, { color: 'purple', width: 2, dash: true }); Q.fn(M.discRatio, { color: 'pink', width: 3 }); Q.dot(H, D, { color: 'gold', r: 7 });
      read = `The film has area ${fixed(whole, 3)}, the two discs together ${fixed(TAU * Math.cosh(H) ** 2, 3)}: **${ratio(D)}** times as much.\n${D < 1 ? 'The film has less area than the discs, and it is stable.' : H < M.LAST ? 'The discs have less area, yet the film is **stable**: it is a local minimum, not the least.' : 'The discs have less area, and the film is not even stable.'}`;
    }
  });
  v.readout(() => read);
}
