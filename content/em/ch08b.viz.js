// Visualizations for EM 8.4 (bound currents), 8.5 (magnetised sphere), 8.6 (H and Ampère's law in matter), 8.8 (boundary conditions). Models: ch08b.model.shared.js.
// Colours: B accent, H teal, M pink; current out of the page orange, into the page purple; the reader's own mark gold.
import * as D from './ch08b.model.shared.js';

const { TAU, RAD, clamp } = D;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const show = (stages, on) => stages.forEach((s) => { s.el.style.display = on ? '' : 'none'; });
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const key = JSON.stringify(rows); if (key !== shown) { shown = key; v.legend(rows); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, d > 2 ? '' : ','); return (x < 0 && Number(s.replace(/,/g, '')) ? '−' : '') + s; };
const sig = (x, n = 3) => { const a = Math.abs(Number(x.toPrecision(n))); if (a < 1e-12) return '0'; return fixed(x, Math.max(0, n - 1 - Math.floor(Math.log10(a) + 1e-9))); };
const px = (s, n) => [Math.abs(n / (s.X(1) - s.X(0))), Math.abs(n / (s.Y(1) - s.Y(0)))]; // n pixels in data units
/** A current seen end-on: a dot in a ring for out of the page, a cross in a ring for into it. */
const wire = (s, x, y, out, r = 6, color = out ? 'orange' : 'purple') => { if (r < 3) { s.dot(x, y, { r, color }); return; } s.dot(x, y, { r, hollow: true, color }); if (out) s.dot(x, y, { r: r * 0.36, color }); else { const [a, b] = px(s, r * 0.55); s.line(x - a, y - b, x + a, y + b, { color, width: 1.7 }); s.line(x - a, y + b, x + a, y - b, { color, width: 1.7 }); } };
/** Arrow head at (x, y) along (u, w), size in pixels. */
const head = (s, x, y, u, w, o = {}) => { const l = Math.hypot(u, w); if (!l) return; const [a, b] = px(s, 8); s.arrow(x - (a * u) / l, y - (b * w) / l, x + (a * u) / l, y + (b * w) / l, { width: 2, head: 12, ...o }); };
/** Run fn with drawing kept inside (or outside) a closed outline given in data units. */
const within = (s, outline, fn, out = false) => { const c = s.ctx; if (!c) { fn(); return; } c.save(); c.beginPath(); if (out) c.rect(0, 0, s.width, s.height); outline.forEach(([x, y], i) => (i ? c.lineTo(s.X(x), s.Y(y)) : c.moveTo(s.X(x), s.Y(y)))); c.closePath(); c.clip(out ? 'evenodd' : 'nonzero'); fn(); c.restore(); };
const OUT = ['orange', 'current out of the page (dot)', { dot: true }], INTO = ['purple', 'current into the page (cross)', { dot: true }];

/* ── 8.4 ── */
export function boundViz(v) {
  const mode = v.select('show', [{ value: 'cells', label: 'cancel the neighbours' }, { value: 'count', label: 'count the current' }], 'cells');
  const shape = v.select('M', [{ value: 'slope', label: 'weaker to the left' }, { value: 'hump', label: 'weaker to all edges' }], 'slope'), uneven = v.slider('how uneven (0 = uniform)', 0, 100, 0, { step: 5, int: true, fmt: (x) => `${x}%` }), nx = v.slider('cells across', 6, 18, 9, { step: 3, int: true }), left = v.toggle('show only what is left over', false);
  const kind = v.select('M in the block', [{ value: 'even', label: 'uniform' }, { value: 'right', label: 'grows to the right' }, { value: 'up', label: 'grows upwards' }, { value: 'hump', label: 'fades to both sides' }], 'right'), x1 = v.slider('left side of the rectangle (cm)', -5, 5, -2, { step: 0.25, decimals: 2 }), x2 = v.slider('right side of the rectangle (cm)', -5, 5, 2, { step: 0.25, decimals: 2 }), rad = v.slider('radius of a loop (cm)', 0.2, 0.6, 0.3, { step: 0.05 }); let seed = 1; const again = v.button('new loops', () => { seed = (seed % 999) + 1; v.invalidate(); });
  v.shareState('loops', { get: () => seed, set: (x) => { seed = x; }, validate: (x) => Number.isInteger(x) && x > 0 && x < 1000 });
  const S = v.stage({ title: 'A plate seen from above: M points at you', x: [-0.35, 6.35], y: [-0.35, 4.35], equal: true, axes: false, height: 330, minWidth: 285, weight: 1.3 }), P = panel(v, 'Current through the cut, added up from the left', { x: [-0.6, 6.6], y: [-11, 3], xlabel: 'place along the cut (cm)', ylabel: 'sum so far (kA per cm of thickness)', height: 330 });
  const B = panel(v, 'One thin slice through the block: M points up', { x: [-5.3, 5.3], y: [-3, 3], xlabel: 'x (cm)', ylabel: 'z (cm)', height: 330, weight: 1.3 }), R = panel(v, 'Net current in the rectangle so far', { x: [-5, 5], y: [-20, 20], xlabel: 'counted up to x (cm)', ylabel: 'into the page (A)', height: 330 });
  const legend = legends(v), many = memo((k, r, s) => D.manySlices(k, r, s)); let read = '';
  v.render(() => {
    const m = mode.value === 'cells'; vis([shape, uneven, nx, left], m); vis([kind, x1, x2, rad, again], !m); show([S, P], m); show([B, R], !m);
    if (m) {
      const u = uneven.value / 100, C = D.cells(shape.value, u, nx.value), { d, ny } = C, { L, W, M0 } = D.PLATE, mid = Math.floor(ny / 2), yc = (mid + 0.5) * d; // the cut runs through the middle of a row
      S.raster((x, y) => (x < 0 || x > L || y < 0 || y > W ? null : v.ramp(0.12 + 0.5 * D.plateM(shape.value, u, x, y), 'pink')), { res: 2, key: `${shape.value}|${u}` });
      if (!left.value) for (let j = 0; j < ny; j++) for (let i = 0; i < nx.value; i++) {
        const q = C.m[j][i]; if (q < 0.01) continue; const e = 0.12 * d, a = i * d + e, b = (i + 1) * d - e, c = j * d + e, t = (j + 1) * d - e, o = { color: 'ink', width: 0.6 + 2.2 * q }; S.path([[a, c], [b, c], [b, t], [a, t]], { close: true, ...o }); const k = clamp(0.3 * Math.abs(S.X(d) - S.X(0)), 5, 13); head(S, b, (c + t) / 2, 0, 1, { ...o, head: k }); head(S, a, (c + t) / 2, 0, -1, { ...o, head: k });
      } else {
        const bar = (xa, ya, xb, yb, q, face) => { if (Math.abs(q) < 0.002) return; const o = { color: face ? 'orange' : 'accent', width: 1 + 7 * Math.abs(q), head: 6 + 8 * Math.sqrt(Math.abs(q)) }; if (q > 0) S.arrow(xa, ya, xb, yb, o); else S.arrow(xb, yb, xa, ya, o); }, g = 0.07 * d;
        for (let j = 0; j < ny; j++) for (let i = 0; i <= nx.value; i++) bar(i * d, j * d + g, i * d, (j + 1) * d - g, C.up[j][i], i === 0 || i === nx.value); for (let j = 0; j <= ny; j++) for (let i = 0; i < nx.value; i++) bar(i * d + g, j * d, (i + 1) * d - g, j * d, C.right[j][i], j === 0 || j === ny);
      }
      S.line(-0.3, yc, L + 0.3, yc, { color: 'gold', dash: true, width: 2.5 });
      const row = C.up[mid], steps = [[-0.6, 0]]; let sum = 0; row.forEach((q, i) => { steps.push([i * d, M0 * sum]); sum += q; if (i < row.length - 1) steps.push([i * d, M0 * sum]); }); const total = M0 * sum; steps.push([L, total], [6.6, total]);
      P.hline(0, { color: 'faint' }); P.path([[0, 0], ...seq(0, L, 120, (x) => [x, -M0 * D.plateM(shape.value, u, x, yc)]), [L, 0]], { color: 'pink', width: 6, alpha: 0.6 }); P.path(steps, { color: 'gold', width: 2.5 });
      const r2 = (q) => Math.round(q * 100) / 100, inner = row.slice(1, -1), any = C.up.some((r) => r.slice(1, -1).some((q) => Math.abs(q) >= 0.002)), eL = r2(-row[0] * M0), eR = r2(row.at(-1) * M0), up = r2(M0 * inner.reduce((s, q) => s + Math.max(q, 0), 0)), down = r2(eR + up - eL - total); // the last figure takes up the rounding, so that the printed ones add up to the computed total
      const face = row[0] < -0.002 || row.at(-1) > 0.002 || C.right[0].some((q) => Math.abs(q) >= 0.002) || C.right[ny].some((q) => Math.abs(q) >= 0.002);
      legend([['pink', 'M in the plate (deeper = stronger); in the plot: −M', { area: true }], ...(left.value ? [...(face ? [['orange', 'left over at the edge: Kb']] : []), ...(any ? [['accent', 'left over between cells: Jb']] : [])] : [['ink', 'one loop of current per cell (thicker = more)']]), ['gold', 'the cut; in the plot: sum over the loops']]);
      read = `Along the cut, in kA per cm of thickness: left edge **${fixed(eL, 2)} down**, right edge **${fixed(eR, 2)} up**.\n${up + down < 0.005 ? 'Between equal neighbours nothing is left.' : `Between the cells: ${[up > 0.005 ? `${fixed(up, 2)} up` : '', down > 0.005 ? `${fixed(down, 2)} down` : ''].filter(Boolean).join(', ')}.`} Total: **${fixed(total, 2)}**.`;
    } else {
      const k = kind.value, r = rad.value, a = Math.min(x1.value, x2.value), b = Math.max(x1.value, x2.value), Q = many(`${k}|${r}|${seed}`, k, r, seed), z = D.BLOCK.z, toBin = (x) => Math.round((x + D.EDGE) * D.BINS / (2 * D.EDGE)), i0 = toBin(a), i1 = toBin(b);
      B.raster((x, y) => { const q = D.blockM(k, x, y); return Math.abs(x) > 4 || Math.abs(y) > 2.5 ? null : v.ramp(0.05 + 0.45 * q, 'pink'); }, { res: 2, key: k });
      const s = clamp(0.045 * Math.abs(B.X(1) - B.X(0)), 1.5, 2.8); for (const [x, c, y] of Q.first) { B.line(x - c, y, x + c, y, { color: 'muted', width: 1, alpha: 0.6 }); B.dot(x - c, y, { r: s, color: 'orange' }); B.dot(x + c, y, { r: s, color: 'purple' }); }
      B.rect(a, -z, b, z, { color: 'gold', width: 3 }); { const h = px(B, 9)[1], w = px(B, 9)[0]; B.arrow(a, -h, a, h, { color: 'gold', width: 3, head: 13 }); B.arrow(b, h, b, -h, { color: 'gold', width: 3, head: 13 }); if (b - a > 1) B.arrow((a + b) / 2 - w, z, (a + b) / 2 + w, z, { color: 'gold', width: 3, head: 13 }); }
      const x = (i) => (i * 2 * D.EDGE) / D.BINS - D.EDGE, first = new Float64Array(D.BINS); D.spots(Q.first, first); const one = D.running(first, i0), mean = new Float64Array(D.BINS); let s1 = 0, s2 = 0; for (const g of Q.G) { let t = 0; for (let i = 0; i < D.BINS; i++) { mean[i] += g[i] / Q.count; if (i >= i0 && i < i1) t += g[i]; } s1 += t; s2 += t * t; }
      const avg = D.running(mean, i0), here = s1 / Q.count, err = Math.sqrt((s2 / Q.count - here * here) / (Q.count - 1)), m0 = D.lineM(k, a, r), law = m0 - D.lineM(k, b, r), run = (T) => { const p = []; for (let i = i0; i <= i1; i++) p.push([x(i), T[i]]); return p; }, A = run(one), G = run(avg), T = seq(a, b, 80, (q) => [q, m0 - D.lineM(k, q, r)]), all = [...A, ...G, ...T].map((q) => q[1]), top = Math.max(5, 1.15 * Math.max(...all.map(Math.abs)));
      R.setView([-5.3, 5.3], [-top, top]); R.hline(0, { color: 'faint' }); R.path(A, { color: 'muted', width: 1.4 }); R.path(G, { color: 'accent', width: 3 }); R.path(T, { color: 'green', dash: true, width: 2.5 }); R.dot(b, one[i1], { color: 'gold', r: 5 });
      legend([['pink', 'M (deeper = stronger)', { area: true }], ['orange', 'loop cut here: 1 A out of the page', { dot: true }], ['purple', 'its other side: 1 A into the page', { dot: true }], ['gold', 'rectangle, 4 cm high'], ['muted', 'loops in the slice; in the plot: count in this slice'], ['accent', `mean of ${Q.count} slices`], ['green', '∮ M·dl, no counting', { dash: true }]]);
      read = `Inside the rectangle: this slice ${fixed(one[i1], 0)} A net into the page; mean of ${Q.count} slices **${fixed(here, err < 0.05 ? 2 : 1)} ± ${fixed(err, err < 0.05 ? 2 : 1)} A**.\n$\\oint\\mathbf M\\cdot d\\mathbf l$ along its edge: **${fixed(law, err < 0.05 ? 2 : 1)} A**.`;
    }
  });
  v.readout(() => read);
}

/* ── 8.5 ── */
/** Lines of B or H of a pile of rings, for the half plane and its mirror image. */
function bodyLines(v, S, body, map, field, key, top, flux = map.own) {
  const mag = field === 'B' ? (x, z) => Math.hypot(map.Bz(x, z), map.Br(x, z)) : (x, z) => Math.hypot(map.Bz(x, z) - (D.inside(body, x, z) ? 1 : 0), map.Br(x, z)), color = field === 'B' ? 'accent' : 'teal';
  S.raster((x, z) => v.ramp(clamp(mag(x, z), 0, 1) * 0.8, color), { res: 3, key: `${key}|${top}` });
  const edge = [...seq(-body.b, body.b, 80, (z) => [body.r(z), z]), ...seq(body.b, -body.b, 80, (z) => [-body.r(z), z])], most = map.psi(body.a, 0), lev = [0.08, 0.28, 0.5, 0.72, 0.92].map((k) => k * most), o = { color: 'ink', width: 1.3, alpha: 0.8, res: 110 };
  // H inside carries its own, much smaller flux: levels are shares of its greatest value, measured at 0.9 of the width because the rings themselves disturb the wall
  const own = Math.max(...seq(0, 0.9 * body.b, 18, (z) => flux(0.9 * body.r(z), z))) / 0.81, levH = [0.04, 0.12, 0.3, 0.5, 0.7, 0.9].map((k) => k * own);
  within(S, edge, () => S.contour((x, z) => map.psi(x, z), lev, o), true); within(S, edge, () => (field === 'B' ? S.contour((x, z) => map.psi(x, z), lev, o) : S.contour((x, z) => flux(x, z), levH, o)));
  S.path(edge, { close: true, color: 'ink', width: 2 });
  // arrows: across the middle inside, and outside at the height 0
  for (const x of [0.45, 0]) for (const k of x ? [1, -1] : [1]) head(S, k * x * body.a, 0, 0, field === 'B' ? 1 : -1, { color: 'ink' }); for (const k of [1, -1]) { const x = body.a + (top - body.a) * 0.42; head(S, k * x, 0, 0, -1, { color: 'ink' }); } head(S, 0, body.b + 0.45, 0, 1, { color: 'ink' }); // top is at least body.b + 0.8
}
export function sphereViz(v) {
  const mode = v.select('show', [{ value: 'rings', label: 'build it from rings' }, { value: 'shape', label: 'change the shape' }], 'rings'), field = v.select('field', [{ value: 'B', label: 'B ÷ µ₀' }, { value: 'H', label: 'H' }], 'B');
  const N = v.slider('number of rings', 2, 60, 6, { step: 2, int: true }), dir = v.select('read along', [{ value: 'axis', label: 'the axis' }, { value: 'side', label: 'the equator' }], 'axis'), far = v.slider('distance from the centre (radii)', 0, 2.5, 0, { step: 0.05, decimals: 2 });
  const q = v.slider('length ÷ width', 0.1, 4, 1, { log: true, sig: 3 }), square = v.toggle('cut the ends off square (cylinder)', false);
  const S = panel(v, 'Cut through the magnet: M points up', { x: [-2.6, 2.6], y: [-2.6, 2.6], equal: true, xlabel: 'distance from the axis (sphere radii)', ylabel: 'along the axis', height: 400 }), P = panel(v, 'Along the gold line', { x: [0, 2.6], y: [-1.1, 1.1], xlabel: 'distance from the centre (sphere radii)', ylabel: 'part along M, in units of M', height: 400 });
  const legend = legends(v), rings = memo((n) => { const body = D.BODY.sphere(), p = D.pile(body, n); return { body, p, map: D.pileMap(p), side: seq(0, 2.6, 130, (x) => [x, D.pileAt(p, x, 0)[0]]) }; }), form = memo((k, sq) => { const body = sq ? D.BODY.cylinder(k) : D.BODY.spheroid(k); return { body, map: D.pileMap(D.pile(body, 40), 50, 6), fine: D.pile(body, 1500) }; }); let read = '';
  v.render(() => {
    const m = mode.value === 'rings', f = field.value, H = f === 'H'; vis([N, dir, far], m); vis([q, square], !m);
    if (m) {
      S.setView([-2.6, 2.6], [-2.6, 2.6]);
      const { body, p, map, side } = rings(N.value, N.value), s = far.value, axis = dir.value === 'axis', at = (x) => (axis ? D.axisAt(p, x) : D.pileAt(p, x, 0)[0]), exact = (x) => (axis ? D.sphereB(0, x)[0] : D.sphereB(x, 0)[0]);
      bodyLines(v, S, body, map, f, `r|${N.value}|${f}`, 2.6); const size = clamp((0.36 * p.h * Math.abs(S.X(1) - S.X(0))), 2, 7); p.z.forEach((z, i) => { wire(S, -p.a[i], z, true, size); wire(S, p.a[i], z, false, size); }); // M up: anticlockwise from above, so out of the page on the left
      S.line(0, 0, axis ? 0 : 2.6, axis ? 2.6 : 0, { color: 'gold', dash: true, width: 2 }); S.dot(axis ? 0 : s, axis ? s : 0, { color: 'gold', r: 6 });
      const pts = axis ? seq(0, 2.6, 130, (x) => [x, D.axisAt(p, x)]) : side, hi = Math.max(1.05, ...pts.map((c) => 1.08 * c[1])), lo = Math.min(-1.1, ...pts.map((c) => 1.08 * (c[1] - (c[0] < 1 ? 1 : 0)))); P.setView([-0.06, 2.6], [Math.max(lo, -3), Math.min(hi, 3)]); P.hline(0, { color: 'faint' }); P.vline(1, { color: 'ink', width: 1.5 });
      const cut = (g) => pts.map((c) => (Math.abs(c[1]) > 2.9 ? null : [c[0], g(c)])), ex = (g) => [...seq(0, 0.9999, 2, (x) => [x, g(x, 1)]), null, ...seq(1.0001, 2.6, 80, (x) => [x, g(x, 0)])]; P.path(cut((c) => c[1]), { color: 'accent', width: 6, alpha: 0.7 }); P.path(cut((c) => c[1] - (c[0] < 1 ? 1 : 0)).flatMap((c, i, A) => (c && A[i - 1] && c[0] >= 1 && A[i - 1][0] < 1 ? [null, c] : [c])), { color: 'teal', width: 3 }); for (const g of [(x) => exact(x), (x, i) => exact(x) - i]) P.path(ex(g), { color: 'green', dash: true, width: 2 });
      const b = at(s), e = exact(s), on = Math.abs(s - 1) < 1e-9, inn = s < 1; P.dot(s, clamp(b, -2.9, 2.9), { color: 'gold', r: 5 }); if (!on) P.dot(s, clamp(b - (inn ? 1 : 0), -2.9, 2.9), { color: 'gold', r: 5 });
      legend([[H ? 'teal' : 'accent', `${H ? 'H' : 'B ÷ µ₀'}: strength (deeper = stronger), and curve in the plot`, { area: true }], ['ink', `lines of ${H ? 'H' : 'B'}; outline`], OUT, INTO, [H ? 'accent' : 'teal', `in the plot: ${H ? 'B ÷ µ₀' : 'H'}`], ['green', 'exact sphere, both fields', { dash: true }], ['gold', 'where you read', { dot: true }]]);
      read = on ? `At the surface itself ${axis ? '$B/\\mu_0$ is the same on both sides, 0.667 M. $H$ jumps from −0.333 M to 0.667 M' : '$H$ is the same on both sides, −0.333 M. $B/\\mu_0$ jumps from 0.667 M to −0.333 M'} (exact sphere).\n${N.value} rings give $B/\\mu_0$ = ${fixed(b, 3)} M there.` : `${s ? `${inn ? 'Inside' : 'Outside'}, ${fixed(s, 2)} radii from the centre,` : 'At the centre'} ${N.value} rings give $B/\\mu_0$ = **${fixed(b, 3)} M** along M; the exact sphere has ${fixed(e, 3)} M.\n${inn ? `There $H=B/\\mu_0-M$ = **${fixed(b - 1, 3)} M**: against M.` : 'There is no M here, so $H=B/\\mu_0$.'}`;
    } else {
      const k = q.value, sq = square.value, { body, map, fine } = form(`${k}|${sq}`, k, sq), ax = (z) => (sq ? D.cylinderAxis(k, z / body.b) : D.axisAt(fine, z)), mid = ax(0), near = ax(0.8 * body.b), n = D.factor(k), top = Math.max(2.6, body.b + 0.8); S.setView([-top, top], [-top, top]);
      bodyLines(v, S, body, map, f, `s|${k}|${sq}|${f}`, top, sq ? map.own : (x) => (n * x * x) / 2); /* inside an ellipsoid −H = NM exactly */ S.line(0, 0, 0, top, { color: 'gold', dash: true, width: 2 });
      P.setView([-0.06, top], [-1.1, 1.1]); P.hline(0, { color: 'faint' }); P.vline(body.b, { color: 'ink', width: 1.5 }); const pts = seq(0, top, 260, (z) => [z, ax(z)]); P.path(pts, { color: 'accent', width: 6, alpha: 0.7 }); P.path(pts.flatMap((c, i) => [...(i && c[0] >= body.b && pts[i - 1][0] < body.b ? [[body.b, ax(body.b) - 1], null, [body.b, ax(body.b)]] : []), [c[0], c[1] - (c[0] < body.b ? 1 : 0)]]), { color: 'teal', width: 3 }); if (!sq) P.line(0, 1 - n, body.b, 1 - n, { color: 'green', dash: true, width: 2.5 }), P.line(0, -n, body.b, -n, { color: 'green', dash: true, width: 2.5 });
      legend([[H ? 'teal' : 'accent', `${H ? 'H' : 'B ÷ µ₀'}: strength (deeper = stronger), and curve in the plot`, { area: true }], ['ink', `lines of ${H ? 'H' : 'B'}; outline`], [H ? 'accent' : 'teal', `in the plot: ${H ? 'B ÷ µ₀' : 'H'}`], ...(sq ? [] : [['green', 'formula: 1 − N and −N', { dash: true }]]), ['gold', 'the axis']]);
      const same = fixed(mid, 3) === fixed(near, 3); read = sq ? `Cylinder: $B/\\mu_0$ on the axis is **${fixed(mid, 3)} M** in the middle and **${fixed(near, 3)} M** 80% of the way to the end. The inside field is not uniform.` : `${Math.abs(k - 1) < 0.005 ? 'Sphere' : k > 1 ? 'Long ellipsoid' : 'Flat ellipsoid'}, $N$ = ${fixed(n, 3)}: $B/\\mu_0$ on the axis is **${fixed(mid, 3)} M** in the middle and ${same ? 'the same' : `${fixed(near, 3)} M`} 80% of the way to the end.\n$H$ inside is **${fixed(mid - 1, 3)} M**.`;
    }
  });
  v.readout(() => read);
}

/* ── 8.6 ── */
export function ampereViz(v) {
  const mode = v.select('show', [{ value: 'bar', label: 'a magnet and a wire' }, { value: 'ring', label: 'cut a ring magnet' }], 'bar'), field = v.select('field', [{ value: 'H', label: 'H' }, { value: 'B', label: 'B ÷ µ₀' }], 'H');
  const cx = v.slider('centre of the loop, x (cm)', -3.5, 4.5, 0.5, { step: 0.1 }), cy = v.slider('centre of the loop, y (cm)', -2, 2, 1, { step: 0.1 }), rr = v.slider('radius of the loop (cm)', 0.3, 3.5, 1.2, { step: 0.1 }), I = v.slider('current in the wire (A)', -2000, 2000, 1000, { step: 100, int: true, fmt: (x) => fixed(x, 0) });
  const gap = v.slider('gap cut into the ring (°)', 0, 60, 20, { step: 2, int: true }), rad = v.slider('radius of the ring loop (cm)', 1, 4.5, 2.75, { step: 0.05, decimals: 2 }), NI = v.slider('current in the winding (A)', -6000, 6000, 0, { step: 500, int: true, fmt: (x) => fixed(x, 0) });
  const S = panel(v, 'A long bar magnet and a wire, seen end-on', { x: [-5, 5.4], y: [-3.6, 3.6], equal: true, xlabel: 'x (cm)', ylabel: 'y (cm)', height: 380, weight: 1.25 }), T = panel(v, 'A long ring magnet, seen end-on', { x: [-4.8, 4.8], y: [-4.8, 4.8], equal: true, xlabel: 'cm', ylabel: 'cm', height: 380, weight: 0.8 }), P = panel(v, 'Two counters along the gold loop', { x: [0, 360], y: [-1, 1], xlabel: 'way round the loop (°)', ylabel: 'line sum so far (A)', xticks: [0, 90, 180, 270, 360], height: 380 });
  const h = S.handle(0.5, 1, { color: 'gold', constrain: (x, y) => [clamp(Math.round(x * 10) / 10, -3.5, 4.5), clamp(Math.round(y * 10) / 10, -2, 2)] }); h.onDrag = (g) => { if (g.dragging) { cx.set(g.x); cy.set(g.y); } };
  const legend = legends(v), M = 1000, lines = memo((g, ni, B) => D.ringLines(M, g, ni, B)); let read = '';
  v.render(() => {
    const bar = mode.value === 'bar', f = field.value, H = f === 'H', color = H ? 'teal' : 'accent'; vis([cx, cy, rr, I], bar); vis([gap, rad, NI], !bar); show([S], bar); show([T], !bar); h.visible = bar; let o, c, cuts = [];
    const strength = [color, `${H ? 'H' : 'B ÷ µ₀'}: strength (deeper = stronger), and curve in the plot`, { area: true }], plot = [H ? 'accent' : 'teal', `in the plot: ${H ? 'B ÷ µ₀' : 'H'}`];
    if (bar) {
      if (!h.dragging) h.set(cx.value, cy.value); const { w, h: b, wire: X, core } = D.BAR, i = I.value, x0 = cx.value, y0 = cy.value, r = rr.value, edge = [[-w, -b], [w, -b], [w, b], [-w, b]], F = (x, y) => D.barAt(x, y, M, i), tall = Math.max(3.6, Math.abs(y0) + r + 0.25), wideX = Math.max(5.2, Math.abs(x0) + r + 0.25);
      S.setView([-wideX, wideX], [-tall, tall]);
      S.raster((x, y) => { const e = F(x, y); return v.ramp(clamp((H ? Math.hypot(e.hx, e.hy) : Math.hypot(e.bx, e.by)) / 900, 0, 1) ** 0.7 * 0.8, color); }, { res: 3, key: `${i}|${f}|${tall}|${wideX}` });
      const lev = seq(-1500, 1500, 20, (q) => q + 37), st = { color: 'ink', width: 1.1, alpha: 0.7, res: 96 }; within(S, edge, () => S.contour((x, y) => F(x, y).A, lev, st), true); within(S, edge, () => S.contour((x, y) => F(x, y).A - (H ? M * y : 0), lev, st)); S.path(edge, { close: true, color: 'ink', width: 2 });
      for (const [x, y] of [[-1, 0.3], [1, -0.3], [0, 2.1], [0, -2.1], [-3.2, 0.4]]) { const e = F(x, y); head(S, x, y, H ? e.hx : e.bx, H ? e.hy : e.by, { color: 'ink' }); }
      const u = px(S, 26)[0]; S.arrow(-u, 0, u, 0, { color: 'pink', width: 4, head: 12 });
      if (!H) for (let k = 0; k < 10; k++) { const x = -1.8 + 0.4 * k; wire(S, x, b, true, 5, 'purple'); wire(S, x, -b, false, 5, 'purple'); }
      if (i) wire(S, X, 0, i > 0, clamp(core * Math.abs(S.X(1) - S.X(0)), 5, 12), 'orange'); else S.dot(X, 0, { r: 6, hollow: true, color: 'muted' });
      S.circle(x0, y0, r, { color: 'gold', width: 3 }); for (const g of [45, 225]) head(S, x0 + r * Math.cos(g * RAD), y0 + r * Math.sin(g * RAD), -Math.sin(g * RAD), Math.cos(g * RAD), { color: 'gold', width: 3, head: 13 });
      cuts = D.barCuts(x0, y0, r); o = D.around(F, x0, y0, r, cuts); c = D.barCount(x0, y0, r, M, i);
      legend([strength, ['ink', `lines of ${H ? 'H' : 'B'}; outline of the magnet`], ['pink', 'M, 1,000 A per cm'], ...(H ? [] : [['purple', 'bound current in the faces', { dot: true }]]), ...(i ? [['orange', `free current ${i > 0 ? 'out of' : 'into'} the page`, { dot: true }]] : []), ['gold', 'the loop'], plot, ['orange', 'in the plot: free current inside', { dash: true }]]);
      const cut = c.share > 0.001 && c.share < 0.999;
      read = `$\\oint\\mathbf H\\cdot d\\mathbf l$ = **${fixed(o.H, 0)} A**; free current inside: ${fixed(c.free, 0)} A${cut ? ' (the loop cuts through the wire)' : ''}.\n$\\oint\\mathbf B\\cdot d\\mathbf l/\\mu_0$ = **${fixed(o.B, 0)} A**; free plus bound: ${fixed(c.free, 0)} ${c.bound < -0.5 ? '−' : '+'} ${fixed(Math.abs(c.bound), 0)} A.`;
    } else {
      const g = gap.value, ni = NI.value, r = rad.value, a = (g * RAD) / 2, { r1, r2 } = D.RING, F = (x, y) => D.ringAt(x, y, M, g, ni), arc = (R, p, q, n = 90) => seq(p, q, n, (t) => [R * Math.cos(t), R * Math.sin(t)]), edge = g ? [...arc(r2, a, TAU - a), ...arc(r1, TAU - a, a)] : null;
      T.raster((x, y) => { const e = F(x, y); return v.ramp(clamp((H ? Math.hypot(e.hx, e.hy) : Math.hypot(e.bx, e.by)) / 1100, 0, 1) ** 0.7 * 0.8, color); }, { res: 3, key: `${g}|${ni}|${f}` });
      T.clip(() => { for (const [pts, d] of lines(`${g}|${ni}|${f}`, g, ni, !H)) { T.path(pts, { color: 'ink', width: 1.1, alpha: 0.75 }); let j = Math.min(pts.length - 2, Math.round(pts.length * 0.5)); while (j > 3 && Math.hypot(...pts[j]) > 4.4) j--; if (j > 3) head(T, ...pts[j], d * (pts[j + 1][0] - pts[j][0]), d * (pts[j + 1][1] - pts[j][1]), { color: 'ink', head: 8 }); } });
      if (edge) T.path(edge, { close: true, color: 'ink', width: 2 }); else { T.circle(0, 0, r1, { color: 'ink', width: 2 }); T.circle(0, 0, r2, { color: 'ink', width: 2 }); }
      for (const q of [90, 270]) { const s = Math.sin(q * RAD), u = px(T, 20)[0]; T.arrow(u * s, 2.75 * s, -u * s, 2.75 * s, { color: 'pink', width: 4, head: 12 }); }
      if (ni) for (let q = 7.5; q < 360; q += 15) for (const [R, out] of [[r1 - 0.14, ni > 0], [r2 + 0.14, ni < 0]]) wire(T, R * Math.cos(q * RAD), R * Math.sin(q * RAD), out, 4, 'orange');
      T.circle(0, 0, r, { color: 'gold', width: 3 }); for (const q of [45, 225]) head(T, r * Math.cos(q * RAD), r * Math.sin(q * RAD), -Math.sin(q * RAD), Math.cos(q * RAD), { color: 'gold', width: 3, head: 13 });
      const on = r > r1 + 0.001 && r < r2 - 0.001, face = !on && r > r1 - 0.001 && r < r2 + 0.001, R = face ? (r < 2.5 ? r - 1e-6 : r + 1e-6) : r; o = D.around(F, 0, 0, R, [a, -a], Math.PI); c = D.ringCount(R, M, g, ni);
      const at = (t) => { const e = F(-2.75 * t, 0); return -e.hy * t; }, deep = at(1), slot = at(-1);
      legend([[color, `strength of ${H ? 'H' : 'B ÷ µ₀'} (deeper = stronger)`, { area: true }], ...(H && !g && !ni ? [['ink', 'outline of the magnet']] : [['ink', `lines of ${H ? 'H' : 'B'}; outline of the magnet`]]), ['pink', 'M, 1,000 A per cm'], ...(ni ? [['orange', 'free current in the winding', { dot: true }]] : []), ['gold', 'the loop'], ['teal', 'in the plot: line sum of H'], ['orange', 'in the plot: free current inside', { dash: true }]]);
      read = `$\\oint\\mathbf H\\cdot d\\mathbf l$ = **${fixed(o.H, 0)} A**; free current inside: ${fixed(c.free, 0)} A.${face ? ' (Loop on the surface of the ring, read just outside.)' : ''}\n${g ? `${ni ? "" : "Yet "}$H$ round the ring, 2.75 cm from the centre, is ${fixed(deep, 0)} A/cm opposite the gap and ${fixed(slot, 0)} A/cm in it.` : `$H$ round the ring, 2.75 cm from the centre, is ${fixed(deep, 0)} A/cm everywhere.`}`;
    }
    const rows = o.rows.map((q) => [q[0] / RAD, q[1], q[2]]), all = [c.free, ...rows.flatMap((q) => (bar ? [q[1], q[2]] : [q[1]]))], lo = Math.min(-100, ...all), hi = Math.max(100, ...all), e = 0.1 * (hi - lo); P.setView([-6, 366], [lo - e, hi + e]); P.hline(0, { color: 'faint' }); P.hline(c.free, { color: 'orange', dash: true, width: 2 });
    P.setTitle(bar ? 'Two counters along the gold loop' : 'Line sum of H along the gold loop'); if (bar) { P.path(rows.map((q) => [q[0], q[2]]), { color: 'accent', width: 6, alpha: 0.7 }); P.dot(360, o.B, { color: 'accent', r: 7 }); } P.path(rows.map((q) => [q[0], q[1]]), { color: 'teal', width: 3 }); P.dot(360, o.H, { color: 'teal', r: 4 });
  });
  v.readout(() => read);
}

/* ── 8.8 ── */
const mufmt = (x) => fixed(x, x < 9.95 ? 1 : 0);
export function boundaryViz(v) {
  const mode = v.select('show', [{ value: 'cross', label: 'cross the surface' }, { value: 'ball', label: 'round an iron ball' }], 'cross');
  const m1 = v.slider('µr below the surface', 1, 10000, 1000, { log: true, fmt: mufmt }), m2 = v.slider('µr above the surface', 1, 10000, 1, { log: true, fmt: mufmt }), low = v.slider('angle of B below, from the surface (°)', 0.01, 90, 10, { log: true, fmt: (x) => fixed(x, x < 1 ? 2 : x < 9.95 ? 1 : 0) }), K = v.slider('free current in the surface (A/m)', -1000, 1000, 0, { step: 50, int: true });
  const cause = v.select('field from', [{ value: 'field', label: 'outside: a uniform field' }, { value: 'coil', label: 'inside: a coil at the centre' }], 'field'), mu = v.slider('µr of the ball', 1, 10000, 100, { log: true, fmt: mufmt }), th = v.slider('place on the surface, from the pole (°)', 0, 90, 60, { step: 1, int: true });
  const S = v.stage({ title: 'Lines of B through a flat surface', x: [-3, 3], y: [-2.2, 2.2], equal: true, axes: false, height: 340, minWidth: 285 }), P = panel(v, 'Angle above, for every angle below', { x: [0.008, 110], y: [-4, 94], xlog: true, xlabel: 'below: angle from the surface (°)', ylabel: 'above: angle from the normal (°)', yticks: [0, 30, 60, 90], xticks: [[0.01, '0.01'], [0.1, '0.1'], [1, '1'], [10, '10'], [90, '90']], height: 340 });
  const T = panel(v, 'Cut through the ball', { x: [-2.4, 2.4], y: [-2.4, 2.4], equal: true, xlabel: 'ball radii', ylabel: 'along the axis', height: 380 }), Q = panel(v, 'Angle between B and the normal', { x: [-3, 93], y: [-4, 94], xlabel: 'place on the surface, from the pole (°)', ylabel: 'angle from the normal (°)', yticks: [0, 30, 60, 90], xticks: [0, 30, 60, 90], height: 380 });
  const legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value === 'cross'; vis([m1, m2, low, K], m); vis([cause, mu, th], !m); show([S, P], m); show([T, Q], !m);
    if (m) {
      const a = m1.value, b = m2.value, g = low.value, k = K.value, top = (x) => 1 / Math.max(1, D.cross(a, b, 1, x).B2), e = D.cross(a, b, top(g), g, k), deep = (x) => 0.06 + 0.1 * Math.log10(x), X0 = S.bounds?.x[0] ?? -3, [Y0, Y1] = [-2.2, 2.2];
      S.rect(-9, -9, 9, 0, { fill: 'muted', fillAlpha: deep(a), stroke: false }); S.rect(-9, 0, 9, 9, { fill: 'muted', fillAlpha: deep(b), stroke: false });
      const step = 0.55, dots = Math.abs(S.Y(1) - S.Y(0)), gapPx = (n, t) => (step * dots * n) / (Math.abs(t) + 1e-12), half = [[e.n, e.t1, -1], [e.n, e.t2, 1]], dense = half.map(([n, t]) => gapPx(n, t) < 3); // equal steps along the surface: the same flux on both sides
      half.forEach(([n, t, up], q) => { const run = (2.4 * t) / n; if (dense[q]) S.rect(-9, 0, 9, 9 * up, { fill: 'accent', fillAlpha: 0.4, stroke: false }); else for (let i = Math.floor(-(4.5 + Math.abs(run)) / step); i <= (4.5 + Math.abs(run)) / step; i++) if (i) S.line(i * step, 0, i * step + up * run, up * 2.4, { color: 'accent', width: 1.4, alpha: 0.45 }); const l = Math.hypot(n, t), len = Math.min(9, (2.4 * l) / n); S.line(0, 0, (up * len * t) / l, (up * len * n) / l, { color: 'accent', width: 3 }); });
      S.line(-9, 0, 9, 0, { color: 'ink', width: 2.5 }); S.line(0, Y0, 0, Y1, { color: 'muted', dash: true, width: 1.5 }); const mark = (n, t, up) => { const l = Math.hypot(n, t); head(S, (1.35 * up * t) / l, (1.35 * up * n) / l, t, n, { color: 'accent', width: 3, head: 14 }); }; mark(e.n, e.t1, -1); mark(e.n, e.t2, 1);
      if (k) for (let i = -5; i <= 4; i++) wire(S, i * 0.55 + 0.275, 0, k > 0, 5); S.text(`µr = ${mufmt(b)}`, X0 + 0.15, Y1 - 0.25, { size: 13, color: 'ink', plate: true }); S.text(`µr = ${mufmt(a)}`, X0 + 0.15, Y0 + 0.25, { size: 13, color: 'ink', plate: true });
      const f = (kk) => seq(Math.log(0.01), Math.log(89.999), 240, (q) => { const x = Math.exp(q); return [x, Math.abs(D.cross(a, b, top(x), x, kk).beta)]; }); P.path(f(k), { color: 'accent', width: 3 }); P.path(seq(Math.log(0.01), Math.log(90), 120, (q) => [Math.exp(q), 90 - Math.exp(q)]), { color: 'muted', dash: true, width: 1.5 }); P.dot(g, Math.abs(e.beta), { color: 'gold', r: 6 });
      legend([['accent', 'line of B; in the plot: angle above'], ['ink', 'the surface'], ['muted', 'the normal; in the plot: no bend', { dash: true }], ...(dense.some(Boolean) ? [['accent', 'lines too close to draw', { area: true }]] : []), ...(k > 0 ? [OUT] : k < 0 ? [INTO] : []), ['gold', 'your setting', { dot: true }]]);
      const deg = (x) => `${fixed(x, (x > 0 && x < 0.995) || (x > 89.94 && x < 89.9995) ? 3 : 1)}°`, bt = Math.abs(e.beta), off = Math.abs(e.alpha) , lean = e.beta < 0 && bt > 0.0005 ? ', leaning the other way' : '';
      read = `From the normal: **${deg(off < 0.0005 ? 0 : off)}** below, **${deg(bt)}** above${lean}.\nAcross the surface $B$ = ${sig(e.n)} T on both sides. Along it $H$ = ${sig(e.h1)} A/m below${k ? ` and ${sig(e.h2)} A/m above: a jump of ${fixed(Math.abs(k), 0)} A/m` : ' and above'}; $B$ goes from ${sig(e.t1)} to ${sig(e.t2)} T.`;
    } else {
      const u = mu.value, kind = cause.value, coil = kind === 'coil', E = D.iron(kind, u), t = th.value, c = seq(0, TAU, 120, (q) => [Math.cos(q), Math.sin(q)]), size = coil ? 4 * Math.max(1, u / 40) : Math.max(1, E.D * 1.2);
      T.raster((x, y) => { const r = Math.hypot(x, y); if (r < 0.05) return v.ramp(0.8, 'accent'); const w = E.at(r, Math.atan2(Math.abs(x), y)); return v.ramp(clamp(Math.hypot(...w) / size, 0, 1) ** 0.5 * 0.8, 'accent'); }, { res: 3, key: `${u}|${kind}` });
      const lev = coil ? [0.1, 0.3, 0.5, 0.7, 0.9].map((q) => q * E.D) : seq(0.25, 2.3, 8, (x) => E.psi(x, 2.4)), st = { color: 'ink', width: 1.3, alpha: 0.8, res: 130 }; within(T, c, () => T.contour((x, y) => E.psi(x, y, 'out'), lev, st), true); within(T, c, () => T.contour((x, y) => { const r = Math.hypot(x, y), q = coil && r < 0.1 ? 0.1 / (r || 1e-9) : 1; return r ? E.psi(x * q, y * q, 'in') / (q * q) : 0; }, coil ? D.coilLevels(u, E.D) : lev, { ...st, res: 220 })); T.circle(0, 0, 1, { color: 'ink', width: 2.5 });
      if (coil) { T.line(-0.09, 0, 0.09, 0, { color: 'orange', width: 5 }); T.arrow(0, 0, 0, 0.3, { color: 'pink', width: 3, head: 9 }); }
      const x = Math.sin(t * RAD), y = Math.cos(t * RAD), out = E.at(1, t * RAD, 'out'), inn = E.at(1, t * RAD, 'in'), arrow = ([n, s], from, len, color) => { const l = Math.hypot(n, s) || 1, p = (n * x + s * y) / l, q = (n * y - s * x) / l; if (from) T.arrow(x, y, x + len * p, y + len * q, { color, width: 3, head: 12 }); else T.arrow(x - len * p, y - len * q, x, y, { color, width: 3, head: 12 }); };
      T.line(x, y, 1.9 * x, 1.9 * y, { color: 'muted', dash: true, width: 2 }); arrow(out, out[0] >= -1e-12, 0.7, 'gold'); T.arrow(...D.innerArrow(t * RAD, inn), { color: 'purple', width: 3, head: 12 }); T.dot(x, y, { color: 'ink', r: 4 });
      const ang = (s, q) => (q === 90 && !coil ? 90 : D.fromNormal(E.at(1, q * RAD, s))), curve = (s) => [...seq(0, 89, 178, (q) => [q, ang(s, q)]), ...seq(89, 89.999, 60, (q) => [q, ang(s, q)])]; Q.path(curve('in'), { color: 'purple', width: 3 }); Q.path(curve('out'), { color: 'gold', width: 3 }); Q.hline(5, { color: 'green', dash: true, width: 1.5 }); const ao = ang('out', t), ai = ang('in', t); Q.dot(t, ai, { color: 'purple', r: 6 }); Q.dot(t, ao, { color: 'gold', r: 6 });
      legend([['accent', 'strength of B (deeper = stronger)', { area: true }], ['ink', coil && u > 10 ? 'lines of B (inside only those that close there); surface of the ball' : 'lines of B; surface of the ball'], ['muted', 'the normal at your place', { dash: true }], ['gold', 'B just outside, and its angle'], ['purple', 'B just inside, and its angle'], ['green', '5° from the normal', { dash: true }], ...(coil ? [['orange', 'the coil'], ['pink', 'its moment']] : [])]);
      const w = (q) => `${fixed(q, q > 0 && q < 0.95 ? 2 : 1)}°`, wideOut = coil ? null : u > 1.0001 ? Math.atan(u * Math.tan(5 * RAD)) / RAD : 5; read = `At ${t}° from the pole $B$ makes **${w(ao)}** with the normal just outside and **${w(ai)}** just inside.\n${coil ? 'Outside, µr changes only the strength, not the direction.' : `Outside it stays within 5° of the normal up to ${fixed(Math.floor(wideOut * 100) / 100, 2)}° from the pole.`}`;
    }
  });
  v.readout(() => read);
}
