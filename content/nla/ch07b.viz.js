// Views for NLA 7.5–7.7. Models: ch07b.model.shared.js.
import * as H from './ch07b.model.shared.js';

const { clamp, seq } = H;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 330, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let old = ''; return (rows) => { rows = rows.filter(Boolean); const key = JSON.stringify(rows); if (key !== old) { old = key; v.legend(rows); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const sup = (n) => [...String(n)].map((c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])).join('');
const comma = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, ',');
const fixed = (x, d = 2) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
/** Three figures; small and large numbers with a power of ten. */
const three = (x) => { if (x === 0) return '0'; const a = Math.abs(x), sign = x < 0 ? '−' : ''; if (a >= 999.5 && a < 1e5) return sign + comma(Math.round(a)); if (a >= 0.001 && a < 999.5) return fixed(x, clamp(2 - Math.floor(Math.log10(a) + 1e-12), 0, 5)); const [m, e] = a.toExponential(1).split('e'); return `${sign}${m}·10${sup(Number(e))}`; };
/** A share below 1 is never rounded up to 1. */
const share = (x) => (x < 1 && x > 0.9995 ? (x > 0.999995 ? '1.00000' : x.toFixed(Math.ceil(-Math.log10(1 - x)) + 1)) : three(x));
/** In 7.6 smaller shares are lost in rounding, so they are not printed. */
const LOST = 1e-13, seenShare = (x) => (x > 0 && x < LOST ? 'below 10⁻¹³' : share(x));
/** Lets a finger scroll the page over a picture; only a touch near a visible handle belongs to the picture. */
function letScroll(s) { if (!s.canvas) return; s.canvas.style.touchAction = 'pan-y'; s.canvas.addEventListener('touchstart', (e) => { const r = s.canvas.getBoundingClientRect(), t = e.touches[0], X = t.clientX - r.left, Y = t.clientY - r.top; if (s.handles.some((h) => h.visible !== false && Math.hypot(s.X(h.x) - X, s.Y(h.y) - Y) < 28)) e.preventDefault(); }, { passive: false }); }
/** Level curves of (y − c)ᵀ G (y − c) = l² for G = [[p, q], [q, r]]. */
function ovals(s, [p, q, r], levels, [cx, cy], o) { const D = Math.hypot(p - r, 2 * q), big = (p + r + D) / 2, low = (p + r - D) / 2, t = Math.atan2(2 * q, p - r) / 2, c = Math.cos(t), z = Math.sin(t); for (const l of levels) { const a = l / Math.sqrt(big), b = l / Math.sqrt(low); s.path(seq(0, 2 * Math.PI, 120, (w) => { const u = a * Math.cos(w), e = b * Math.sin(w); return [cx + u * c - e * z, cy + u * z + e * c]; }), o); } }
/** A residual history on a log axis: dots while it is positive, a fall through the floor when it reaches 0. */
function history(s, vals, floor, color, o = {}) { const end = vals.findIndex((x) => x === 0), m = end < 0 ? vals.length : end, pts = vals.slice(0, m).map((x, k) => [k, x]); s.path(end < 0 ? pts : [...pts, [end, floor / 1e6]], { color, width: 2.5, ...o }); if (!o.bare) s.dots(pts, { color, r: 3.2 }); }

/* ── 7.5 ── */
const cell = (x) => (Math.abs(x) < 5e-13 ? '0' : Math.abs(x - Math.round(x)) < 1e-9 ? fixed(x, 0) : fixed(x, 2));
/** The small problem in blocks: H times y, set against β e₁, and what is left. K columns are reserved. */
function blocks(s, { H: h, y, beta, rest, K, ended }) {
  const k = y.length, rows = K + 1, xs = { y: K + 0.45, b: K + 2.1, r: K + 3.75 }, W = xs.r + 1; s.setView([-0.15, W + 0.15], [-rows - 0.25, 1.05]); const size = clamp(s.sx * 0.34, 12, 15), top = Math.max(1, beta, ...h.flat().map(Math.abs));
  const box = (x, i, val, color) => { s.rect(x + 0.04, -i - 0.96, x + 0.96, -i - 0.04, val === null ? { color: 'faint', width: 1, dash: true, radius: 3 } : { fill: color, fillAlpha: val === 0 || Math.abs(val) < 5e-13 ? 0.05 : 0.14 + 0.36 * Math.min(1, Math.abs(val) / top), color, width: 1, alpha: 0.5, radius: 3 }); if (val !== null) s.text(cell(val), x + 0.5, -i - 0.5, { align: 'center', size, color: 'ink' }); };
  for (let i = 0; i < rows; i++) for (let j = 0; j < K; j++) if (i <= j + 1) box(j, i, j < k && i <= k ? h[i][j] : null, 'accent');
  for (let i = 0; i < K; i++) box(xs.y, i, i < k ? y[i] : null, 'gold'); for (let i = 0; i < rows; i++) { const on = i <= k; box(xs.b, i, on ? (i ? 0 : beta) : null, 'purple'); box(xs.r, i, on ? rest[i] : null, 'red'); }
  const head = (t, x, c) => s.text(t, x, 0.42, { align: 'center', size: 13.5, color: c, weight: 600 }); head(ended ? 'H (ended)' : 'H', K / 2, 'accent'); head('y', xs.y + 0.5, 'gold'); head('β e₁', xs.b + 0.5, 'purple'); head('left', xs.r + 0.5, 'red');
}
const NAMES = [{ value: 'sym', label: 'symmetric, 3 × 3' }, { value: 'tri', label: 'triangular, 3 × 3' }, { value: 'ring', label: 'cyclic shift, 6 × 6' }];
export function gmresViz(v) {
  const mode = v.select('show', [{ value: 'beat', label: 'beat the small problem' }, { value: 'steps', label: 'step by step' }, { value: 'grid', label: '400 unknowns' }], 'beat');
  const kind = v.select('system', NAMES, 'sym'), which = v.select('system', [...NAMES, { value: 'error', label: 'residual against error' }, { value: 'stuck', label: 'singular' }], 'sym'), load = v.select('right-hand side b', [{ value: 'all', label: '1 at every point' }, { value: 'corner', label: '1 at one point' }], 'all'), what = v.select('map', [{ value: 'x', label: 'solution so far' }, { value: 'r', label: 'what is left of b' }], 'x');
  const y1 = v.slider('y₁', -8, 8, 4, { step: 0.01, decimals: 2, onChange: () => P.set(y1.value, P.y) }), y2 = v.slider('y₂', -8, 8, 2, { step: 0.01, decimals: 2, onChange: () => P.set(P.x, y2.value) }), solver = v.button('take the solver’s y', () => { P.set(...second(kind.value, kind.value).best); }), none = v.button('y = 0', () => { P.set(0, 0); });
  const step = v.slider('step k', 0, 6, 1, { int: true }), far = v.slider('step k', 0, 80, 12, { int: true });
  const Y = panel(v, 'Choose the two numbers y₁, y₂', { x: [-8, 8], y: [-8, 8], equal: true, height: 350, xlabel: 'y₁', ylabel: 'y₂' }), B = v.stage({ title: 'The small problem', axes: false, height: 350, minWidth: 285, x: [0, 8], y: [-4, 1] }), E = panel(v, 'Residual and error after each step', { x: [0, 3], y: [0, 9], height: 350, xlabel: 'step k', ylabel: 'length' });
  const G = v.stage({ title: 'The grid', axes: false, equal: true, height: 380, minWidth: 285, x: [0, H.SIDE], y: [-0.2, H.SIDE + 0.2] }), C = panel(v, 'Lengths as shares of the start', { x: [0, 80], y: [1e-15, 2], ylog: true, height: 380, xlabel: 'step k', ylabel: 'share' });
  const P = Y.handle(4, 2, { color: 'gold', r: 8, constrain: (a, b) => [clamp(a, -8, 8), clamp(b, -8, 8)] }); letScroll(Y);
  const second = memo((k) => H.secondStep(k)), little = memo((k) => H.solveSmall(k)), grids = {}, legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value, beat = m === 'beat', steps = m === 'steps', grid = m === 'grid'; vis([kind, y1, y2, solver, none], beat); vis([which, step], steps); vis([load, what, far], grid); show(Y, beat); show(B, !grid); show(E, steps); show(G, grid); show(C, grid); P.visible = beat;
    if (beat) {
      const S = second(kind.value, kind.value), y = [P.x, P.y]; if (y1.value !== y[0]) y1.value = y[0]; if (y2.value !== y[1]) y2.value = y[1];
      const rest = S.rest(y), mine = H.norm(rest), full = H.norm(S.full(y)), g = [0, 1].map((a) => [0, 1].map((b) => S.H.reduce((t, r) => t + r[a] * r[b], 0))), top = Math.ceil(H.norm(S.rest([8, 8])));
      Y.heat((a, b) => H.norm(S.rest([a, b])), { range: [0, 80], cmap: 'theme', key: kind.value, res: 4 }); ovals(Y, [g[0][0], g[0][1], g[1][1]], seq(1, 9, 8, (j) => (kind.value === 'ring' ? 1.2 : 2.5) * j), S.best, { color: 'muted', width: 1, alpha: 0.6 }); Y.axes(); Y.dot(0, 0, { color: 'ink', r: 4, hollow: true }); Y.dot(...S.best, { color: 'green', r: 6 });
      B.setTitle('The small problem at step 2'); blocks(B, { H: S.H, y, beta: S.run.beta, rest, K: 2 });
      legend([['gold', 'your y', { dot: true }], ['green', 'the solver’s y', { dot: true }], ['ink', 'y = 0: no step', { dot: true }], ['muted', 'equal residual'], ['purple', 'β e₁', { area: true }], ['red', 'left: β e₁ − H y', { area: true }]]);
      const gap = mine - S.least; read = `Left with your y: **${three(mine)}**. The solver leaves ${three(S.least)}${gap < 1e-9 ? '; this is the same y.' : gap < 0.0005 ? ', less by a hair.' : '.'}\nCheck in the full space: x = Qy leaves b − Ax of length ${three(full)}.${kind.value === 'ring' ? ' Here the best step is no step.' : ''}`;
    } else if (steps) {
      const S = little(which.value, which.value), n = S.n; if (step.value > n) step.value = n; const k = step.value, used = Math.min(k, S.run.steps), h = H.small(S.run, used), y = S.run.y(used), rest = h.map((r, i) => (i ? 0 : S.run.beta) - r.reduce((t, x, j) => t + x * y[j], 0)), row = S.rows[k], prev = S.rows[k - 1];
      B.setTitle(`The small problem after step ${used}`); blocks(B, { H: h, y, beta: S.run.beta, rest: used ? rest : [S.run.beta], K: n, ended: S.run.end === used && used > 0 });
      const top = Math.max(...S.rows.flatMap((r) => [r.res, r.err])); E.setView([-0.15, n + 0.15], [0, 1.12 * top]); E.setTicks(seq(0, n, n), undefined); E.vline(k, { color: 'muted', width: 6, alpha: 0.22 }); E.path(S.rows.map((r) => [r.k, r.err]), { color: 'teal', width: 2.5, dash: true }); E.dots(S.rows.map((r) => [r.k, r.err]), { color: 'teal', r: 4.5 }); E.path(S.rows.map((r) => [r.k, r.res]), { color: 'red', width: 2.5 }); E.dots(S.rows.map((r) => [r.k, r.res]), { color: 'red', r: 3.5 }); E.dot(k, row.res, { color: 'red', r: 7, hollow: true });
      legend([['accent', 'H', { area: true }], ['gold', 'y', { area: true }], ['purple', 'β e₁', { area: true }], ['red', 'left, and its length: the residual'], ['teal', 'error: distance to the solution', { dash: true }]]);
      const zero = row.res < 1e-12, flat = prev && Math.abs(prev.res - row.res) < 1e-12, worse = prev && row.err > prev.err + 1e-12;
      read = `Step ${k}: residual **${zero ? '0' : three(row.res)}**, error ${row.err < 1e-12 ? '0' : three(row.err)}${zero ? ' (up to rounding)' : ''}.\n${which.value === 'stuck' && k > 0 ? 'Ab = 0, so the space never grows and nothing is gained, although x = (0, 1) solves the system.' : k === 0 ? 'The start x = 0: the residual is b itself.' : zero ? 'The last corner entry of H is 0: the space holds the solution.' : flat ? 'No gain in this step. Never up is promised; down is not.' : worse ? 'The residual fell while the error **rose**: GMRES watches only the residual.' : 'The residual fell.'}`;
    } else {
      const R = (grids[load.value] ??= H.gridRun(load.value, 80)), k = far.value, row = R.rows[k], n = H.SIDE, solution = what.value === 'x', a = solution ? row.x : (() => { const q = H.laplace(n)(row.x); return Float64Array.from(R.b, (t, i) => t - q[i]); })(), big = solution ? Math.max(...R.sol) : Math.max(1e-300, ...Array.from(a, Math.abs)), corner = load.value === 'corner';
      const px = Math.max(1, G.sx * 0.96); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const t = a[i * n + j]; if (solution && t === 0) G.dot(j + 0.5, n - i - 0.5, { color: 'faint', r: 1.5 }); else { const u = Math.sqrt(Math.min(1, Math.abs(t) / big)); G.rect(j + 0.02, n - i - 0.98, j + 0.98, n - i - 0.02, { fill: t < 0 ? 'orange' : 'accent', fillAlpha: 0.06 + 0.94 * u, stroke: false }); } }
      G.setTitle(solution ? `x after ${k} ${k === 1 ? 'step' : 'steps'}` : `b − Ax after ${k} ${k === 1 ? 'step' : 'steps'}`);
      C.vline(k, { color: 'muted', width: 6, alpha: 0.22 }); C.path(R.rows.map((r) => [r.k, r.err]), { color: 'teal', width: 2.5, dash: true }); C.path(R.rows.map((r) => [r.k, r.res]), { color: 'red', width: 2.5 }); C.dot(k, row.res, { color: 'red', r: 5 }); C.dot(k, row.err, { color: 'teal', r: 5 });
      const holes = solution && a.some((t) => t === 0), minus = a.some((t) => t < 0);
      legend([(k > 0 || !solution) && ['accent', solution ? `x up to ${three(big)}` : `above 0, up to ${three(big)}`, { area: true }], minus && ['orange', 'below 0', { area: true }], holes && ['faint', 'still exactly 0', { dot: true }], ['red', 'residual ÷ first residual'], ['teal', 'error ÷ first error', { dash: true }]]);
      const floor = !corner && k >= 44;
      read = `Step ${k}: residual **${three(row.res)}** of the start, error ${three(row.err)}.\n${corner ? (row.filled < 400 ? `${row.filled} of the 400 points ${row.filled === 1 ? 'is' : 'are'} reached. One step carries b only to neighbours.` : `All 400 points are reached. The residual is below 10⁻⁶ from step ${R.rows.findIndex((r) => r.res < 1e-6)}.`) : floor ? 'Rounding stops the fall here: more steps no longer help.' : `10⁻⁶ takes ${R.rows.findIndex((r) => r.res < 1e-6)} steps, 10⁻¹⁰ takes ${R.rows.findIndex((r) => r.res < 1e-10)}, for 400 unknowns.`}`;
    }
  });
  v.readout(() => read);
}

/* ── 7.6 ── */
const OWN = { far: seq(0, 7, 7, (j) => [2.6 + 0.8 * Math.cos(j * 2.4) * Math.sqrt((j + 1) / 8), 0.8 * Math.sin(j * 2.4) * Math.sqrt((j + 1) / 8)]), sides: seq(0, 7, 7, (j) => [(j < 4 ? -2 : 1.1) + (j % 4) * 0.3, 0]), round: seq(0, 7, 7, (j) => [1.2 * Math.cos((j * Math.PI) / 4 + 0.2), 1.2 * Math.sin((j * Math.PI) / 4 + 0.2)]) };
for (const k in OWN) OWN[k] = OWN[k].map((p) => p.map((x) => Math.round(100 * x) / 100));
const SPAN = [[-2.4, 4.6], [-2.2, 2.2]];
export function polynomialViz(v) {
  const mode = v.select('show', [{ value: 'ring', label: '16 on a ring' }, { value: 'own', label: 'move them yourself' }, { value: 'tilt', label: 'not normal' }], 'ring');
  const mid = v.slider('centre c', 0.4, 2.5, 1, { step: 0.05, decimals: 2 }), rad = v.slider('radius r', 0.05, 2, 0.5, { step: 0.05, decimals: 2 });
  const presets = [['far from 0', 'far'], ['on both sides of 0', 'sides'], ['around 0', 'round']].map(([l, k]) => v.button(l, () => { OWN[k].forEach((p, i) => pts[i].set(...p)); }));
  const pick = v.slider('eigenvalue no.', 1, 8, 1, { int: true }), re = v.slider('its real part', -2.2, 4.4, 2.4, { step: 0.01, decimals: 2, onChange: () => { const h = pts[pick.value - 1]; h.set(re.value, h.y); } }), im = v.slider('its imaginary part', -2, 2, 0, { step: 0.01, decimals: 2, onChange: () => { const h = pts[pick.value - 1]; h.set(h.x, im.value); } });
  const tilt = v.slider('entries s above the diagonal', 0, 2, 1, { step: 0.05, decimals: 2 }), step = v.slider('step k', 0, 16, 4, { int: true }), back = v.select('start b', [{ value: 'ones', label: 'all ones' }, { value: 'draw', label: 'random' }, { value: 'worst', label: 'worst for this k' }], 'ones'), side = v.select('start b', [{ value: 'sign', label: '1, −1, 1, −1, …' }, { value: 'ones', label: 'all ones' }, { value: 'draw', label: 'random' }], 'sign'), again = v.button('new random b', () => { seed = (seed % 9999) + 1; v.invalidate(); });
  let seed = 1; v.shareState('random start', { get: () => ({ seed }), validate: (d) => Number.isInteger(d?.seed) && d.seed > 0 && d.seed < 1e4, set: (d) => { seed = d.seed; } });
  const A = panel(v, 'Eigenvalues in the complex plane', { x: SPAN[0], y: SPAN[1], equal: true, height: 360, minWidth: 400, weight: 1.25, xlabel: 'real part', ylabel: 'imaginary part' }), C = panel(v, 'Residual as a share of the start', { x: [0, 16], y: [1e-6, 2], ylog: true, height: 360, xlabel: 'step k', ylabel: 'share' });
  const pts = OWN.far.map((p) => A.handle(...p, { color: 'accent', r: 7, constrain: (x, y) => { const a = clamp(x, -2.2, 4.4), b = clamp(y, -2, 2); return Math.hypot(a, b) < 0.03 ? [0, 0] : [a, b]; } })); letScroll(A);
  const bound = memo((z) => seq(0, z.length, z.length, (k) => H.bestPoly(z, k, 0.002))), normals = memo((s, n) => { const r = v.rng(s); return Array.from({ length: n }, () => r.normal()); }), field = memo((s) => { const nx = 70, ny = 22, t = new Float64Array((nx + 1) * (ny + 1)); for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) t[j * (nx + 1) + i] = Math.log10(Math.max(1e-9, H.leastSingular(s, -2.41 + (7.03 * i) / nx, 0.004 + (2.3 * j) / ny))); return (x, y) => { const a = clamp(((x + 2.41) * nx) / 7.03, 0, nx - 1e-9), b = clamp((Math.abs(y) - 0.004) * ny / 2.3, 0, ny - 1e-9), i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j, w = nx + 1; return (1 - q) * ((1 - p) * t[j * w + i] + p * t[j * w + i + 1]) + q * ((1 - p) * t[(j + 1) * w + i] + p * t[(j + 1) * w + i + 1]); }; });
  const line = memo(() => bound2(H.LINE.map((x) => [x, 0]))), bound2 = (z) => seq(0, z.length, z.length, (k) => H.bestPoly(z, k, 0.002).high), legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value, ring = m === 'ring', own = m === 'own', skew = m === 'tilt', n = ring ? 16 : 8; vis([mid, rad], ring); vis([...presets, pick, re, im], own); vis([tilt, side], skew); vis([back], !skew); vis([again], (skew ? side : back).value === 'draw'); pts.forEach((h) => { h.visible = own; }); if (step.value > n) step.value = n; const k = step.value;
    const g = normals(`${seed}/${n}`, seed, n);
    if (own) { const h = pts[pick.value - 1]; if (re.value !== h.x) re.value = h.x; if (im.value !== h.y) im.value = h.y; }
    if (!skew) {
      const z = ring ? H.ringPoints(mid.value, rad.value) : pts.map((h) => [h.x, h.y]), key = z.join('/'), B = bound(key, z), law = ring && rad.value < mid.value ? rad.value / mid.value : null, tight = (b, j) => (law ? Math.min(b.high, b.low < LOST ? law ** j : Math.max(b.low, law ** j)) : b.high), best = { ...B[k], high: tight(B[k], k) }, w = back.value === 'ones' || (ring && back.value === 'worst' && best.high > 0 && best.high < LOST) ? z.map(() => 1 / n) : back.value === 'draw' ? (() => { const t = g.reduce((a, x) => a + x * x, 0); return g.map((x) => (x * x) / t); })() : best.w, run = H.diagRun(z, w), kinds = H.distinct(z).length, dead = z.some((p) => p[0] === 0 && p[1] === 0), top = B.map(tight), outline = best.high > 1e-12 && best.deg > 0;
      A.heat((x, y) => clamp(Math.log10(Math.max(1e-9, H.polyAt(best.rec, k, x, y))), -3, 3), { range: [-3, 3], cmap: 'theme-diverging', neg: 'teal', pos: 'orange', key: `${key}|${k}`, res: 4 });
      if (outline) A.contour((x, y) => Math.log10(Math.max(1e-12, H.polyAt(best.rec, k, x, y))), [Math.log10(best.high)], { color: 'red', width: 1.6, res: 90 });
      A.axes(); A.dot(0, 0, { color: 'ink', r: 5, hollow: true }); z.forEach((p, i) => { const r = (2.5 + 11 * Math.sqrt(w[i])) * clamp(A.sx / 75, 0.55, 1); if (ring) A.dot(...p, { color: 'accent', r }); else A.circle(...p, (6 + r) / A.sx, { color: 'accent', width: 2 }); }); if (own) A.text(String(pick.value), pts[pick.value - 1].x, pts[pick.value - 1].y, { dx: 12, dy: -14, size: 13, color: 'ink', plate: true });
      const least = Math.min(...[...top, ...run].filter((x) => x > 0)), floor = 10 ** Math.max(-12, Math.floor(Math.log10(least) - 0.05)); C.setView([-0.3, n + 0.3], [Math.min(0.1, floor), 2]);
      C.vline(k, { color: 'muted', width: 6, alpha: 0.22 }); history(C, top, floor, 'red', { width: 5.5 }); history(C, run, floor, 'accent'); if (law) C.path(seq(0, n, n, (j) => [j, law ** j]), { color: 'purple', dash: true, width: 2 });
      legend([['accent', own ? 'eigenvalues; wider ring: more of b' : 'eigenvalues, larger where b has more', { dot: true }], ['accent', 'GMRES for this b'], ['ink', 'the point 0, where p = 1', { dot: true }], ['red', `worst b for each k${outline ? '; in the plane: |p| equal to it at step k' : ''}`], law && ['purple', '(r/c)ᵏ', { dash: true }], k > 0 && !(own && dead) && ['teal', '|p| below 1', { area: true }], k > 0 && !dead && ['orange', '|p| above 1', { area: true }]]);
      const lead = k >= kinds && !dead ? `Step ${k}: every eigenvalue is a zero of p, so the residual is **0** for every b.` : `Step ${k}: GMRES leaves **${seenShare(run[k])}** of b, the worst b would leave ${seenShare(best.high)}.${best.high < floor ? ' That is below the chart.' : ''}`;
      read = `${lead}\n${dead ? `One eigenvalue is 0, so A is singular and p(0) = 1 holds there too: the residual never falls below ${three(run[n])} for this b.` : k >= kinds ? '' : ring ? rad.value < mid.value ? `0 lies outside the circle: (r/c)ᵏ = ${share(law ** k)}.` : best.high > 0.995 ? '0 lies inside the circle: no polynomial of this degree gets below about 1.' : '0 lies inside the circle; the bound falls only because 16 points are not a whole circle.' : best.high < LOST ? 'Smaller numbers are lost in rounding here.' : back.value === 'worst' ? 'This b touches the red curve at step k; elsewhere it lies on it or under it.' : 'The blue curve lies on the red one or under it.'}`.trim();
    } else {
      const s = tilt.value, top = line('x'), kappa = H.eigenvectorCondition(s), b = side.value === 'sign' ? H.LINE.map((_, i) => (i % 2 ? -1 : 1)) : side.value === 'ones' ? H.LINE.map(() => 1) : g, M8 = H.tilted(s), G = H.gmres((x) => H.times(M8, x), b, 8), run = seq(0, 8, 8, (j) => (j === 8 ? 0 : G.est[j] / G.beta)), near = H.leastSingular(s, 0, 0, H.LINE, 60), f = field(s, s);
      A.heat((x, y) => -f(x, y), { range: [-0.5, 3], cmap: 'theme', color: 'gold', key: `t${s}`, res: 4 }); A.contour(f, [Math.log10(near)], { color: 'gold', width: 2.2, res: 70 }); A.axes(); A.dot(0, 0, { color: 'ink', r: 5, hollow: true }); A.dots(H.LINE.map((x) => [x, 0]), { color: 'accent', r: 5 });
      const roof = kappa * 1.6; C.setView([-0.2, 8.2], [1e-6, Math.max(2, roof)]); C.vline(k, { color: 'muted', width: 6, alpha: 0.22 }); const promise = top.map((x) => x * kappa); C.hline(1, { color: 'muted', width: 1 }); if (kappa > 1.0000001) history(C, promise, 1e-6, 'purple', { dash: true }); history(C, top, 1e-6, 'red'); history(C, run, 1e-6, 'accent');
      legend([['accent', 'eigenvalues 1 to 2', { dot: true }], ['accent', 'GMRES for this b'], ['ink', 'the point 0', { dot: true }], ['gold', 'stronger: a smaller change of A reaches it', { area: true }], ['gold', 'reach of the change that makes A singular'], ['red', 'worst b if A were normal'], kappa > 1.0000001 && ['purple', 'guarantee: κ(V) times red', { dash: true }]]);
      const say = promise.findIndex((x, j) => j > 0 && x < 1);
      read = k === 8 ? `Step 8: the residual is **0**, as for every nonsingular 8 × 8 matrix.\nκ(V) = ${three(kappa)}. A change of A of size ${three(near)} can make it singular.` : `Step ${k}: GMRES leaves **${share(run[k])}**; a normal matrix with these eigenvalues at most ${share(top[k])}.\nκ(V) = ${three(kappa)}: the guarantee ${say === 1 ? 'says something from step 1 on' : say < 8 ? `says nothing before step ${say}` : 'says nothing before the last step'}. A change of size ${three(near)} can make A singular.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.7 ── */
const SETS = [{ value: 'ones', label: 'all six are 1' }, { value: 'near', label: '1, 1.1, …, 1.5' }, { value: 'wide', label: '1, 2, …, 6' }, { value: 'ring', label: 'ring around 0' }], FIRST = [1, 1, 0.5, 0.1, 0.05], RANDOM = ['0', '0.000001', '0.00001', '0.0001', '0.001', '0.01', '0.1', '1', '10', '100'], LOWEST = 0.01, SEEN = 1e-4, DRAWS = 30;
/** A table of numbers, tinted by size; `faint(i, j)` marks cells that carry a second colour. */
function table(s, A, rowsBelow, gold = () => false) {
  const n = A.length, extra = rowsBelow ? 1.55 : 0; s.setView([-0.1, n + 0.1], [-n - extra - 0.1, 0.1]); const top = Math.log10(1 + Math.max(...A.flat().map(Math.abs))), size = clamp(s.sx * 0.27, 12, 14.5);
  const put = (x, i, j, c) => { const val = Math.abs(x) < 5e-10 ? 0 : x, t = Math.log10(1 + Math.abs(val)) / (top || 1); s.rect(j + 0.03, -i - 0.97, j + 0.97, -i - 0.03, { fill: c ?? (val < 0 ? 'orange' : 'accent'), fillAlpha: val === 0 ? 0.03 : 0.1 + 0.42 * Math.min(1, t), stroke: false, radius: 3 }); const a = Math.abs(val); s.text(val === 0 ? '0' : a >= 999.5 ? (val < 0 ? '−' : '') + comma(Math.round(a)) : a >= 99.5 ? fixed(val, 0) : a >= 9.95 ? fixed(val, 1) : Math.abs(val - Math.round(val)) < 1e-9 ? fixed(val, 0) : a < 0.005 ? (val < 0 ? '−0.00' : '0.00') : fixed(val, 2), j + 0.5, -i - 0.5, { align: 'center', size, color: val === 0 ? 'muted' : 'ink' }); };
  A.forEach((r, i) => r.forEach((x, j) => put(x, i, j, gold(i, j) ? 'gold' : undefined))); if (rowsBelow) { s.text('b (written as a row)', 0.05, -n - 0.28, { size: 12.5, color: 'purple' }); rowsBelow.forEach((x, j) => put(x, n + 0.52, j, 'purple')); }
}
export function anyCurveViz(v) {
  const mode = v.select('show', [{ value: 'draw', label: 'draw the curve' }, { value: 'start', label: 'same matrix, other b' }, { value: 'fade', label: 'same eigenvalues, nearer to normal' }], 'draw');
  const set = v.select('six eigenvalues', SETS, 'near'), which = v.slider('step to change', 1, 5, 3, { int: true }), level = v.slider('residual after that step', LOWEST, 1, 0.5, { log: true, fmt: (x) => three(x), onChange: () => move(which.value, level.value) });
  const shapes = [['no gain until step 6', [1, 1, 1, 1, 1]], ['steady fall', [0.4, 0.16, 0.064, 0.0256, 0.01024]], ['late fall', FIRST]].map(([l, f]) => v.button(l, () => { f.forEach((y, i) => knobs[i].set(i + 1, y)); }));
  const part = v.slider('part of b that is random', 0, RANDOM.length - 1, RANDOM.length - 1, { int: true, fmt: (i) => `${RANDOM[i]}%` }), again = v.button('draw 30 new b', () => { seed = (seed % 9999) + 1; v.invalidate(); }), keep = v.slider('part above the diagonal that is kept (%)', 0, 100, 50, { int: true });
  let seed = 1; v.shareState('random starts', { get: () => ({ seed }), validate: (d) => Number.isInteger(d?.seed) && d.seed > 0 && d.seed < 1e4, set: (d) => { seed = d.seed; } });
  const L = panel(v, 'Residual after each step', { x: [-0.25, 6.3], y: [SEEN, 1.7], ylog: true, height: 370, xlabel: 'step k', ylabel: 'share of the start', xticks: [0, 1, 2, 3, 4, 5, 6] }), T = v.stage({ title: 'The matrix', axes: false, height: 370, minWidth: 285, x: [0, 6], y: [-8, 0] }), S = panel(v, 'Share of |b|² that each step takes away', { x: [0.4, 6.6], y: [0, 1.05], height: 370, xlabel: 'step', ylabel: 'share', xticks: [1, 2, 3, 4, 5, 6] });
  const knobs = FIRST.map((y, i) => L.handle(i + 1, y, { color: 'gold', r: 8, constrain: (_, q) => [i + 1, clamp(q, LOWEST, 1)], onDrag: (h) => { if (h.dragging) { move(i + 1, h.y); which.value = i + 1; } } })); letScroll(L);
  function move(j, y) { knobs.forEach((h, i) => { h.set(i + 1, i + 1 < j ? Math.max(h.y, y) : i + 1 > j ? Math.min(h.y, y) : y); }); }
  const pair = memo((f, s) => { const P = H.build(f, H.SPECTRA[s]), run = H.gmres((x) => H.times(P.A, x), P.b, 6), res = seq(0, 6, 6, (k) => (k === 6 ? 0 : H.norm(run.res(k)))); return { ...P, res, tri: H.triangular(P), off: Math.max(...res.slice(0, 6).map((x, k) => Math.abs(x - f[k]))) }; }), limit = memo((s) => seq(0, 6, 6, (k) => H.bestPoly(H.SPECTRA[s], k, 0.002).high));
  const draws = memo((P, p, s) => { const r = v.rng(s); return Array.from({ length: DRAWS }, () => { const u = Array.from({ length: 6 }, () => r.normal()), q = H.norm(u), b = P.b.map((x, i) => (1 - p) * x + (p * u[i]) / q), z = H.norm(b), run = H.gmres((x) => H.times(P.A, x), b.map((x) => x / z), 6); return seq(0, 6, 6, (k) => (k === 6 ? 0 : run.est[k])); }); });
  const legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value, draw = m === 'draw', start = m === 'start', fade = m === 'fade'; vis([which, level, ...shapes], draw); vis([part], start); vis([again], start && part.value > 0); vis([keep], fade); show(T, !start); show(S, start); knobs.forEach((h) => { h.visible = draw; });
    const f = [1, ...knobs.map((h) => h.y)]; for (let i = 1; i < 6; i++) f[i] = Math.min(f[i], f[i - 1]); if (level.value !== f[which.value]) level.value = f[which.value];
    const key = `${f}|${set.value}`, P = pair(key, f, set.value), top = limit(set.value, set.value), name = SETS.find((q) => q.value === set.value).label;
    const cut = (vals) => vals.some((x) => x > 0 && x < SEEN);
    if (draw) {
      history(L, top, SEEN, 'red', { dash: true }); history(L, P.res, SEEN, 'accent'); T.setTitle('The matrix A, and b'); table(T, P.A, P.b);
      legend([['gold', 'the residuals you ask for', { dot: true }], ['accent', 'GMRES run on A and b'], ['red', 'limit for a normal matrix with these eigenvalues', { dash: true }], ['purple', 'b', { area: true }]]);
      const over = f.findIndex((x, k) => k > 0 && x > top[k] * 1.0001);
      read = `The run follows your curve to within ${P.off < 1e-15 ? '10⁻¹⁵' : three(P.off)}; step 6 gives 0.\n${over < 0 ? 'A normal matrix with these eigenvalues is not excluded by its limit at any step.' : `At step ${over} you ask for ${three(f[over])}. No normal matrix with these eigenvalues can leave more than ${top[over] === 0 ? '0' : three(top[over])}.`}`;
    } else if (start) {
      const p = RANDOM[part.value] / 100, all = draws(`${key}|${p}|${seed}`, P, p, seed), five = all.map((r) => r[5]).sort((a, b) => a - b), mid = (five[14] + five[15]) / 2, one = all[0];
      if (p > 0) { all.slice(1).forEach((r) => history(L, r, SEEN, 'teal', { bare: true, width: 1.2, alpha: 0.4 })); history(L, one, SEEN, 'teal'); } history(L, P.res, SEEN, 'accent');
      const took = (r) => seq(1, 6, 5, (k) => r[k - 1] ** 2 - r[k] ** 2); S.bars(took(P.res), { x0: 0.8, dx: 1, barWidth: 0.36, color: 'accent' }); if (p > 0) S.bars(took(one), { x0: 1.2, dx: 1, barWidth: 0.36, color: 'teal' });
      legend([['accent', 'the b made for this curve'], p > 0 && ['teal', '30 other b; the bars show the one with dots']]);
      read = p === 0 ? 'Nothing random yet: b is the one made for the curve. Raise the random part; A stays the same.' : `Same A, 30 other b. After step 5 the made b leaves ${three(P.res[5])}; ${three(five[0]) === three(five[29]) ? `each of the 30 leaves **${three(mid)}**, the same to three figures` : `the middle of the 30 is **${three(mid)}**, from ${three(five[0])} to ${three(five[29])}`}.\nThe curve belongs to the pair (A, b), not to A.`;
    } else {
      const t = keep.value / 100, r = H.faded(P.tri, t).res, vals = seq(0, 6, 6, (k) => (k === 6 ? 0 : r[k] > 1e-13 ? r[k] : 0)); const F = P.tri.T.map((row, i) => row.map(([a, b], j) => (i === j ? a : i < j ? t * Math.hypot(a, b) : 0)));
      history(L, top, SEEN, 'red', { dash: true }); history(L, P.res, SEEN, 'muted', { bare: true, width: 2 }); history(L, vals, SEEN, 'accent'); const cplx = set.value === 'ring'; T.setTitle(cplx ? 'Triangular form (real parts on the diagonal, sizes above)' : 'The same matrix in triangular form'); table(T, cplx ? F : P.tri.T.map((row, i) => row.map(([a], j) => (i === j ? a : i < j ? t * a : 0))), null, (i, j) => i === j);
      legend([['muted', 'your curve (100% kept)'], ['accent', 'GMRES now, same b'], ['red', 'limit for a normal matrix', { dash: true }], ['gold', cplx ? 'eigenvalues, real parts' : 'the eigenvalues, unchanged', { area: true }]]);
      const over = vals.findIndex((x, k) => k > 0 && x > top[k] * 1.001 + 1e-9), upper = t * Math.hypot(...P.tri.T.flatMap((row, i) => row.filter((_, j) => j > i).map((z) => Math.hypot(...z))));
      read = `Kept: ${keep.value}%. The part above the diagonal has size ${three(upper)}; the eigenvalues have not moved.\n${upper < 1e-9 ? `The matrix is **normal** and obeys the limit at every step.` : over < 0 ? 'The run stays within the limit for normal matrices, though the matrix is not normal.' : `Not normal: step ${over} leaves **${share(vals[over])}**, over the limit ${top[over] === 0 ? '0' : three(top[over])}.`}`;
    }
  });
  v.readout(() => read);
}
export { SETS, FIRST, OWN, three, share };
