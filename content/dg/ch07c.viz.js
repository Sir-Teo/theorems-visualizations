// Visualizations for DG 7.6, 7.7 and 7.11. Models and the z-buffer renderer: ch07c.model.shared.js.
import * as M from './ch07c.model.shared.js';

const { PI, TAU, ROOT3 } = M, DEG = PI / 180;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 400, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean)); // v.legend skips a redraw when the content is the same
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const sig = (x, n = 3) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9); return fixed(x, Math.max(0, Math.min(8, n - 1 - e))); };
const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const circle = (r, n = 120) => seq(0, TAU, n, (t) => [r * Math.cos(t), r * Math.sin(t)]);

/**
 * A 3D panel that draws meshes with exact hidden parts. Turn it by dragging or with the two sliders, which follow each other.
 * The picture is drawn at double resolution; while it moves, at single resolution.
 */
function solid(v, o) {
  const S = v.stage3d({ axes: false, persp: 0, range: 1, height: 400, minWidth: 300, weight: 1.35, ...o }), keep = {}; let canvas = null, image = null, last = '', at = 0, timer = 0, fit = 1, mid = [0, 0, 0], scale = 1;
  const norm = (a) => a - TAU * Math.round(a / TAU), turn = v.slider('turn (degrees)', -180, 180, norm(S.yaw) / DEG, { step: 1, fmt: (x) => fixed(x, 0), onChange: (x) => { S.yaw = x * DEG; } }), tilt = v.slider('tilt (degrees)', -87, 87, S.pitch / DEG, { step: 1, fmt: (x) => fixed(x, 0), onChange: (x) => { S.pitch = x * DEG; } });
  v.onCleanup?.(() => clearTimeout(timer));
  const place = (p) => [(p[0] - mid[0]) * fit, (p[1] - mid[1]) * fit, (p[2] - mid[2]) * fit];
  return {
    S, controls: [turn, tilt],
    /** Draw a packed mesh, after `under()`; `wide` and `high(tilt)` are the lengths that must fit between the centre and the side or the top. `id` names mesh and colours. */
    draw(mesh, id, base, { wide = 1, high = () => 1, center = [0, 0, 0], under = null, ...opts } = {}) {
      const a = norm(S.yaw) / DEG, b = S.pitch / DEG; if (Math.abs(turn.value - a) > 1e-9) turn.value = a; if (Math.abs(tilt.value - b) > 1e-9) tilt.value = Math.max(-87, Math.min(87, b));
      const small = Math.min(S.W, S.H) || 1; fit = Math.min(S.W / wide, S.H / high(S.pitch)) / small || 1; mid = center; if (typeof document === 'undefined' || !S.W) return;
      const now = performance.now(), quick = !window.__vizStill && now - at < 160, q = quick ? 1 : 2, key = [id, S.yaw, S.pitch, S.zoom, S.W, S.H, fit, center, v.rgb('accent'), v.rgb('panel')].join();
      if (key !== last || scale < q) {
        at = now; last = key; scale = q; canvas ??= document.createElement('canvas'); const W = S.W * q, H = S.H * q; if (canvas.width !== W || canvas.height !== H || !image) { canvas.width = W; canvas.height = H; image = canvas.getContext('2d').createImageData(W, H); }
        M.raster(mesh, { W, H, k: (small / 2) * S.zoom * q * fit, yaw: S.yaw, pitch: S.pitch, center }, image.data, base, { ...opts, lines: (opts.lines ?? []).map((e) => ({ ...e, w: e.w * q })) }, keep); canvas.getContext('2d').putImageData(image, 0, 0);
        clearTimeout(timer); if (quick) timer = setTimeout(() => { at = 0; v.invalidate(); }, 220);
      }
      under?.();
      S.ctx.drawImage(canvas, 0, 0, S.W, S.H);
    },
    /** A curve in space: full where it is seen, faint where the surface hides it. */
    curve(pts, { color = 'ink', width = 2.5, ghost = 0.3, slack = 0.012 } = {}) {
      const c = S.ctx, P = pts.map((p) => S.project(place(p))), seen = (p) => { if (!keep.depth) return true; const x = Math.floor(p[0] * scale), y = Math.floor(p[1] * scale), W = S.W * scale; return x < 0 || y < 0 || x >= W || y >= S.H * scale || p[2] / fit <= keep.depth[y * W + x] + slack / fit; };
      const on = P.map(seen); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = width; for (const part of [false, true]) { c.strokeStyle = v.color(color, part ? 1 : ghost); c.beginPath(); for (let i = 1; i < P.length; i++) if ((on[i] || on[i - 1]) === part) { c.moveTo(P[i - 1][0], P[i - 1][1]); c.lineTo(P[i][0], P[i][1]); } c.stroke(); }
    },
    /** A flat patch behind everything: for `under`. */
    patch(pts, color, alpha = 0.25) { const c = S.ctx; c.beginPath(); pts.forEach((p, i) => { const [x, y] = S.project(place(p)); if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); c.fillStyle = v.color(color, alpha); c.fill(); c.lineWidth = 1.5; c.strokeStyle = v.color(color); c.stroke(); },
    dot(p, color, r = 5) { const c = S.ctx, [x, y] = S.project(place(p)); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = v.color(color); c.fill(); c.lineWidth = 1.5; c.strokeStyle = v.color('panel'); c.stroke(); },
    label(str, p, o = {}) { S.text(str, place(p), { size: 13, ...o }); },
  };
}
const two = (v, front, back) => { const F = v.rgb(front), B = v.rgb(back); return (a, b, c, l, m, n, side, out) => { const q = side ? F : B; out[0] = q[0]; out[1] = q[1]; out[2] = q[2]; }; };
const dark = (v) => v.rgb('panel')[0] < 90;
/** Vertex normals from the triangles, weighted by area: for meshes whose formula gives none. */
function smooth({ verts, tris }) { const N = verts.map(() => [0, 0, 0]); for (const [a, b, c] of tris) { const p = verts[a], q = verts[b], r = verts[c], u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], w = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const i of [a, b, c]) for (let k = 0; k < 3; k++) N[i][k] += n[k]; } return { tris, verts: verts.map((p, i) => { const l = Math.hypot(...N[i]) || 1; return [p[0], p[1], p[2], N[i][0] / l, N[i][1] / l, N[i][2] / l, ...p.slice(6)]; }) }; }

/* ── 7.6 ── */
/** Enneper's piece over the disc of radius R, pushed by t: [x, y, z, normal, u, v]. */
function enneperMesh(R, t = 0, nr = 34, nt = 120) {
  const verts = [], tris = []; for (let i = 0; i <= nr; i++) for (let j = 0; j < nt; j++) { const r = (R * i) / nr, a = (TAU * j) / nt, u = r * Math.cos(a), w = r * Math.sin(a); verts.push([...M.pushed(u, w, R, t), ...M.enneperNormal(u, w), u, w]); }
  for (let i = 0; i < nr; i++) for (let j = 0; j < nt; j++) { const p = i * nt + j, r = i * nt + ((j + 1) % nt); if (i) tris.push([p, p + nt, r + nt], [p, r + nt, r]); else tris.push([p, p + nt, r + nt]); }
  const mesh = { verts, tris }; return M.pack(t ? smooth(mesh) : mesh);
}
const BOARD = seq(-1, 1, 2).flatMap((m) => seq(-1, 1, 2).filter((n) => (m + n) % 2 === 0).map((n) => [m, n]));
export function classicViz(v) {
  const mode = v.select('show', [{ value: 'grow', label: 'grow Enneper’s disc' }, { value: 'push', label: 'push the film' }, { value: 'board', label: 'Scherk’s chessboard' }], 'grow');
  const R = v.slider('radius $R$ of the disc', 0.3, 2.2, 1.9, { step: 0.01, decimals: 2 }), push = v.slider('push $t$ along the normal', -0.4, 0.4, 0.3, { step: 0.01, decimals: 2 }), c = v.slider('height factor $c$', 0.4, 1.8, 1, { step: 0.01, decimals: 2 }), cut = v.slider('cut the surface at height ±', 0.5, 4, 2.2, { step: 0.1 }), all = v.toggle('several squares', true);
  const G = solid(v, { title: 'The surface', yaw: 0.55, pitch: 0.42 }), D = panel(v, 'The disc of parameters', { x: [-2.4, 2.4], y: [-2.4, 2.4], equal: true, xlabel: 'u', ylabel: 'v' }), A = panel(v, 'Area gained or lost by the push', { x: [-0.4, 0.4], y: [-0.1, 0.1], xlabel: 'push t', ylabel: 'change of area' }), N = v.stage({ title: 'All normals of the piece, seen from the side', x: [-1.35, 1.35], y: [-1.35, 1.35], equal: true, axes: false, height: 400, minWidth: 240, weight: 0.8 });
  const B = panel(v, 'The board from above', { x: [-1.5 * PI, 1.5 * PI], y: [-1.5 * PI, 1.5 * PI], equal: true, xlabel: 'x', ylabel: 'y', xticks: [[-PI, '−π'], [0, '0'], [PI, 'π']], yticks: [[-PI, '−π'], [0, '0'], [PI, 'π']] });
  const legend = legends(v), mesh = memo((r, t) => enneperMesh(r, t)), area = memo((r) => { const a = seq(0, 0.4, 20, (t) => [t, M.pushedArea(r, t)]); return [...a.slice(1).reverse().map(([x, y]) => [-x, y]), ...a]; });
  const tiles = memo((k, h, many) => { const one = M.scherkTile(k, h, 16, 12), verts = [], tris = []; (many ? BOARD : [[0, 0]]).forEach(([m, n]) => { const s = verts.length, q = m % 2 ? -1 : 1; one.verts.forEach((p) => verts.push([p[0] + m * PI, p[1] + n * PI, p[2], q * p[3], q * p[4], q * p[5], p[6]])); one.tris.forEach((t) => tris.push(q > 0 ? t.map((i) => i + s) : [t[0] + s, t[2] + s, t[1] + s])); }); return M.pack({ verts, tris }); });
  const worst = memo((k) => { let a = 0; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) a = Math.max(a, Math.abs(M.curvatures((x, y) => [x, y, M.scherk(x, y, k)], 0.2 * i, 0.2 * j).H)); return a; });
  let read = '';
  v.render(() => {
    const m = mode.value, grow = m === 'grow', film = m === 'push', board = m === 'board', r = R.value, t = push.value; vis([R], !board); vis([push], film); vis([c, cut, all], board); show(D, grow); show(A, film); show(N, film); show(B, board);
    const line = dark(v) ? [10, 12, 18] : [30, 28, 24], enn = { wide: 1.03 * M.enneperReach(r), high: (p) => Math.max(1.03 * M.enneperHalf(r, p), film ? Math.abs(t) + 0.12 : 0), lines: [{ slot: 6, step: 0.25, rgb: line, w: 0.9, a: 0.4 }, { slot: 7, step: 0.25, rgb: line, w: 0.9, a: 0.4 }] }, wire = seq(0, TAU, 240, (a) => M.enneper(r * Math.cos(a), r * Math.sin(a)));
    if (grow) {
      const reach = M.crossingReach(r), touch = reach !== null;
      legend([['accent', 'one side of the surface', { area: true }], ['orange', 'the other side', { area: true }], ['ink', 'edge of the piece'], ['purple', '$r=1$: least area up to here', { dash: true }], touch ? ['red', 'points that share their place with another'] : ['red', '$r=\\sqrt3$: no crossing before', { dash: true }]]);
      G.draw(mesh(`${r},0`, r, 0), `e${r}`, two(v, 'accent', 'orange'), enn); G.curve(wire, { color: 'ink', width: 2 });
      D.poly(circle(r), { fill: 'accent', fillAlpha: 0.16, color: 'ink', width: 2 }); D.path(circle(1), { color: 'purple', dash: true, width: 2 }); if (!touch) D.path(circle(ROOT3), { color: 'red', dash: true, width: 2 });
      if (touch) {
        const arc = seq(-reach, reach, 40), y = (u) => Math.sqrt(3 + 3 * u * u); for (const s of [1, -1]) { D.path(arc.map((u) => [u, s * y(u)]), { color: 'red', width: 3 }); D.path(arc.map((u) => [s * y(u), u]), { color: 'red', width: 3 }); }
        G.curve(arc.map((u) => M.enneper(u, y(u))), { color: 'red', width: 3.5, ghost: 0.45, slack: 0.03 }); G.curve(arc.map((u) => M.enneper(y(u), u)), { color: 'red', width: 3.5, ghost: 0.45, slack: 0.03 });
        const u = reach / 2; D.dot(u, y(u), { color: 'red', r: 6 }); D.dot(u, -y(u), { color: 'red', r: 6 }); G.dot(M.enneper(u, y(u)), 'red', 6);
      }
      read = `$R=${fixed(r, 2)}$, area ${sig(M.enneperArea(r), 4)}. ${touch ? '**The piece meets itself**, and it is past $R=1$, so not of least area either. The two red dots of the disc, one above the other, are one point of the surface.' : r <= 1 ? 'No two points of the disc share a place, and among disc-shaped films on this wire none has less area.' : `No two points of the disc share a place: the piece is **embedded**. But $R>1$: some push makes it **smaller**.`}`;
    } else if (film) {
      const pts = area(r, r), dA = M.pushedArea(r, t), top = Math.max(...pts.map((p) => p[1])), low = Math.min(...pts.map((p) => p[1])), span = Math.max(top - low, 1e-3), cap = 2 * Math.atan(r);
      legend([['accent', 'one side of the film', { area: true }], ['orange', 'the other side', { area: true }], ['ink', 'the wire'], ['green', 'area against push'], ['gold', 'your push', { dot: true }], ['purple', 'normals of the piece'], ['muted', 'a half sphere', { dash: true }]]);
      G.draw(mesh(`${r},${t}`, r, t), `p${r},${t}`, two(v, 'accent', 'orange'), enn); G.curve(wire, { color: 'ink', width: 4 });
      A.setView([-0.42, 0.42], [low - 0.12 * span, top + 0.12 * span]); A.line(-0.42, 0, 0.42, 0, { color: 'muted', width: 1 }); A.path(pts, { color: 'green', width: 3 }); A.dot(t, dA, { color: 'gold', r: 7 });
      N.poly(circle(1), { fill: 'muted', fillAlpha: 0.08, color: 'faint', width: 1.5 }); N.line(-1.25, 0, 1.25, 0, { color: 'muted', dash: true, width: 1.5 }); const arc = seq(-cap, cap, 80, (a) => [Math.sin(a), -Math.cos(a)]); N.poly(arc, { fill: 'purple', fillAlpha: 0.22, stroke: false }); N.path(arc, { color: 'purple', width: 5 }); N.arrow(0, 0, Math.sin(cap), -Math.cos(cap), { color: 'purple', width: 2 }); N.arrow(0, 0, -Math.sin(cap), -Math.cos(cap), { color: 'purple', width: 2 });
      read = `$R=${fixed(r, 2)}$, push ${fixed(t, 2)}: the area changes by **${t === 0 ? '0' : Math.abs(dA) < 1e-6 ? `${dA > 0 ? '+' : '−'} less than a millionth` : `${dA > 0 ? '+' : ''}${sig(dA, 3)}`}** (it was ${sig(M.enneperArea(r), 4)}).\n${r < 1 ? 'The normals fill less than a half sphere, and every small push that keeps the wire costs area.' : r === 1 ? 'The normals fill exactly a half sphere: a small push costs only an amount like $t^4$.' : 'The normals fill more than a half sphere. A small push of this shape saves area: this is not the film a wire would hold.'}`;
    } else {
      const k = c.value, h = cut.value, many = all.value, curved = k !== 1, P = v.rgb('purple'), T = v.rgb('teal'), F = v.rgb('accent'), O = v.rgb('orange'), half = many ? 1.5 * PI : PI / 2;
      legend([['accent', 'one side of the surface', { area: true }], ['orange', 'the other side', { area: true }], ['ink', 'vertical lines over the corners'], ['muted', 'lines of equal height'], ['gold', many ? 'the squares of one colour' : 'the square', { area: true }], ...(many ? [['faint', 'no surface over these squares', { area: true }]] : []), ...(curved ? [['purple', '$H>0$', { area: true }], ['teal', '$H<0$', { area: true }]] : [])]);
      const full = 0.35, mesh3 = tiles(`${k},${h},${many}`, k, h, many), V = mesh3.V;
      G.draw(mesh3, `s${k},${h},${many}`, (a, b, d, l, q, n, side, out) => { const base = side ? F : O, H = l * V[a + 6] + q * V[b + 6] + n * V[d + 6], w = Math.min(0.9, Math.abs(H) / full), to = H > 0 ? P : T; for (let i = 0; i < 3; i++) out[i] = base[i] + w * (to[i] - base[i]); }, { wide: many ? 6.8 : 2.35, high: (p) => 1.04 * M.cylinderHalf(half * Math.SQRT2, h, p), under: () => (many ? BOARD : [[0, 0]]).forEach(([a, b]) => { const z = G.S.pitch < 0 ? h : -h; G.patch([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => [(a + p / 2) * PI, (b + q / 2) * PI, z]), 'gold'); }), lines: [{ slot: 2, step: 0.5, rgb: line, w: 0.9, a: 0.45 }] });
      const posts = new Set(); (many ? BOARD : [[0, 0]]).forEach(([a, b]) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([p, q]) => posts.add(`${2 * a + p},${2 * b + q}`))); posts.forEach((s) => { const [a, b] = s.split(',').map(Number); G.curve(seq(-h, h, 40, (z) => [(a * PI) / 2, (b * PI) / 2, z]), { color: 'ink', width: 3, slack: 0.02 }); });
      B.setView([-half * 1.04, half * 1.04], [-half * 1.04, half * 1.04]);
      if (curved) B.raster((x, y) => { const cx = Math.cos(x), cy = Math.cos(y); if (cx * cy <= 1e-4 || Math.abs(x) > half || Math.abs(y) > half) return null; const H = M.scherkH(x, y, k) * (cx < 0 ? 1 : 1), w = Math.min(0.9, Math.abs(H) / full), to = H > 0 ? P : T, base = v.rgb('panel'); return [0, 1, 2].map((i) => base[i] + w * (to[i] - base[i])); }, { res: 3, key: `${k},${many},${v.rgb('panel')}` });
      seq(-1, 1, 2).forEach((a) => seq(-1, 1, 2).forEach((b) => { if (!many && (a || b)) return; const x = a * PI, y = b * PI, s = PI / 2; if ((a + b) % 2) B.rect(x - s, y - s, x + s, y + s, { fill: 'faint', fillAlpha: 0.35, stroke: false, hatch: 'muted', hatchAlpha: 0.35 }); else { B.rect(x - s, y - s, x + s, y + s, { fill: 'gold', fillAlpha: curved ? 0 : 0.2, color: 'gold', width: 2 }); for (const z of [-2, -1, -0.5, 0.5, 1, 2]) for (const q of [1, -1]) { const u = z / k, pts = seq(-s, s, 40, (w) => { const o = q * Math.acos(Math.exp(-Math.abs(u)) * Math.max(0, Math.cos(w))); return u < 0 ? [x + w, y + o] : [x + o, y + w]; }); B.path(pts, { color: 'muted', width: 1.2 }); } for (const q of [1, -1]) B.line(x - s, y - q * s, x + s, y + q * s, { color: 'muted', width: 1.8 }); } }));
      posts.forEach((s) => { const [a, b] = s.split(',').map(Number); B.dot((a * PI) / 2, (b * PI) / 2, { color: 'ink', r: 5 }); });
      if (!many) { B.text('z → +∞', PI / 2, 0, { align: 'right', dx: -4, size: 13, color: 'ink', plate: true }); B.text('z → −∞', 0, PI / 2, { align: 'center', dy: 16, size: 13, color: 'ink', plate: true }); }
      const big = worst(k, k);
      read = curved ? `$c=${fixed(k, 2)}$: **not minimal**. At 169 points of one square the largest $|H|$ is ${fixed(big, 3)}. Only on the diagonals does $H=0$ survive.` : `$c=1$: at 169 points of one square, differences of the drawn formula give $|H|<10^{-7}$: rounding error. The formula gives exactly 0.\nThe surface goes on to ±∞ over the sides; here it is cut at height ±${fixed(h, 1)}.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.7 ── */
const ENDS = [['green', 'flat middle end'], ['orange', 'lower catenoid end'], ['accent', 'upper catenoid end'], ['purple', 'part around the saddle']];
const LOOPS = [seq(0, 1, 160, (t) => [-0.25 + t, -0.25]), seq(0, 1, 160, (t) => [-0.25, -0.25 + t])];
export function costaViz(v) {
  const mode = v.select('show', [{ value: 'whole', label: 'the surface' }, { value: 'slice', label: 'slice it' }, { value: 'close', label: 'close the gaps' }], 'whole');
  const far = v.slider('cut at distance $\\rho$ from the axis', 3, 14, 5, { step: 0.1 }), loops = v.toggle('two loops of the torus', false), h = v.slider('height of the plane', -3, 3, 0.4, { step: 0.05, decimals: 2 }), away = v.toggle('take away what is above', true), s = v.slider('factor $s$ on the Gauss map', 0.6, 1.5, 1.25, { step: 0.01, decimals: 2 });
  const G = solid(v, { title: 'Costa’s surface, cut off', yaw: 0.5, pitch: 0.38, weight: 1.6 }), T = panel(v, 'The square that makes the surface', { x: [-0.27, 0.77], y: [-0.27, 0.77], equal: true, xlabel: 'u', ylabel: 'v', xticks: [[-0.25, '−¼'], [0, '0'], [0.5, '½'], [0.75, '¾']], yticks: [[-0.25, '−¼'], [0, '0'], [0.5, '½'], [0.75, '¾']] }), E = panel(v, 'How the three ends run out', { x: [3, 100], y: [-8, 8], xlog: true, xlabel: 'distance from the axis', ylabel: 'height' });
  const P = panel(v, 'The curve in the plane, from above', { x: [-6, 6], y: [-6, 6], equal: true, xlabel: 'x', ylabel: 'y' }), O = panel(v, 'How far the edges stay apart', { x: [0.56, 1.54], y: [-1.2, 2.2], xlabel: 'factor s', ylabel: 'gap' });
  const legend = legends(v), base = memo(() => M.costaBase(17)), mesh = memo((k) => M.pack(M.costaMesh(base(0), k))), tall = memo((me, r) => { let z = 0; for (let i = 0; i < me.V.length; i += me.w) if (me.V[i + 6] <= r) z = Math.max(z, Math.abs(me.V[i + 2])); return z; }), rims = memo((r) => [0, 1, 2].map((c) => M.costaRim(c, r, 64))), sum = memo((r) => M.costaCurvature(r)), profile = memo(() => seq(Math.log(3), Math.log(100), 24, (q) => { const z = [0, 1, 2].map((c) => M.costaRim(c, Math.exp(q), 16).map((a) => a.p[2])); return [Math.exp(q), ...z.map((a) => [Math.min(...a), Math.max(...a)])]; })), cutAt = memo((z) => M.costaSlice(z)), step = memo((k) => [M.loopShift(k), M.loopShift(k, 'imag')]), lines3 = memo((k) => LOOPS.map((l, i) => [l, l.map(([a, b]) => (i ? [a + 1, b] : [a, b + 1]))].map((q) => q.map(([a, b]) => M.costa(a, b, k)))));
  let read = '';
  v.render(() => {
    const m = mode.value, whole = m === 'whole', slice = m === 'slice', open = m === 'close', r = open ? 4 : far.value, k = open ? s.value : 1; vis([far], !open); vis([loops], whole); vis([h, away], slice); vis([s], open); show(T, !slice); show(E, whole); show(P, slice); show(O, open);
    const me = mesh(k, k), V = me.V, cols = ENDS.map(([c]) => v.rgb(c)), line = dark(v) ? [10, 12, 18] : [30, 28, 24], shut = Math.abs(k - 1) < 1e-12;
    legend([...(open ? [['accent', 'surface', { area: true }], ...(shut ? [['green', 'edges that meet: closed']] : [['red', 'edges that should meet: left and right'], ['gold', 'edges that should meet: bottom and top']]), ['ink', 'gap, exact'], ['purple', 'gap at your s, added up along each loop', { dot: true }]] : ENDS.map(([c, l]) => [c, l, { area: true }])), ...(whole && loops.value ? [['red', 'loop along v'], ['gold', 'loop along u']] : []), ...(whole ? [['ink', 'where the picture is cut', { dash: true }]] : []), ...(slice ? [['ink', 'where the plane cuts'], ['muted', 'the plane, as far as the picture goes']] : [])]);
    const pale = open ? [v.rgb('accent'), v.rgb('accent')] : null;
    G.draw(me, `c${k},${r},${open},${slice && away.value ? h.value : ''}`, (a, b, c, l, q, n, side, out) => { const p = pale ? pale[0] : cols[V[a + 9]], w = side ? 1 : 0.72, g = side ? 0 : 50; for (let i = 0; i < 3; i++) out[i] = p[i] * w + g; }, { wide: 1.03 * r + 0.1, high: (p) => 0.1 + 1.02 * M.cylinderHalf(r, tall(`${k},${r}`, me, r), p), clip: [{ slot: 6, max: r }, ...(slice && away.value ? [{ slot: 2, max: h.value }] : [])], lines: [{ slot: 2, step: 0.5, rgb: line, w: 0.9, a: 0.4 }] });
    // the square with its three holes: exactly the points whose image lies beyond the cylinder
    if (!slice) { M.CELLS.forEach(({ at: [a, b] }, i) => T.rect(a - 0.25, b - 0.25, a + 0.25, b + 0.25, { fill: open ? 'accent' : ENDS[i][0], fillAlpha: 0.3, stroke: false })); }
    if (whole) {
      const rim = rims(r, r); rim.forEach((q, i) => { T.poly(q.map((a) => a.w), { fill: 'panel', fillAlpha: 1, color: ENDS[i][0], width: 2.5 }); G.curve([...q, q[0]].map((a) => a.p), { color: ENDS[i][0], width: 3.5, slack: 0.03 }); }); [[0, 0], [0.5, 0], [0, 0.5]].forEach(([a, b]) => T.dot(a, b, { color: 'ink', r: 2.5 }));
      if (loops.value) { const L = lines3(1, 1); [['gold', 0], ['red', 1]].forEach(([c, i]) => { T.path(LOOPS[i], { color: c, width: 4 }); T.path(LOOPS[i].map(([a, b]) => (i ? [a + 1, b] : [a, b + 1])), { color: c, width: 4 }); G.curve(L[i][0], { color: c, width: 4, slack: 0.03 }); }); }
      const F = profile(0); [0, 1, 2].forEach((i) => { E.poly([...F.map((q) => [q[0], q[i + 1][0]]), ...F.slice().reverse().map((q) => [q[0], q[i + 1][1]])], { fill: ENDS[i][0], fillAlpha: 0.35, color: ENDS[i][0], width: 2.5 }); }); E.vline(r, { color: 'ink', dash: true, width: 1.5 });
      const z = rim.map((q) => q.map((a) => a.p[2])), mean = z[2].reduce((a, b) => a + b, 0) / 64, K = sum(r, r).part / PI;
      read = `Cut at distance ${fixed(r, 1)}: the upper rim is near height ${fixed(mean, 2)}, the lower one near ${fixed(-mean, 2)}, the middle rim stays within ±${fixed(Math.max(...z[0]), 2)}.\nThe visible part has total curvature $${fixed(K, 2)}\\,\\pi$; the whole surface has $-12\\,\\pi$.`;
    } else if (slice) {
      const z = Math.abs(h.value) < 1e-9 ? 0 : h.value, C = cutAt(z, z), w = 1.04 * r; P.setView([-w, w], [-w, w]); P.path(circle(r), { color: 'muted', width: 2 });
      const cross = z === 0 ? [1, -1].map((q) => [[(-r * Math.SQRT1_2), -q * r * Math.SQRT1_2], [r * Math.SQRT1_2, q * r * Math.SQRT1_2]]) : null;
      G.curve(circle(r).map(([a, b]) => [a, b, z]), { color: 'muted', width: 2, ghost: 0.5 });
      if (cross) cross.forEach((q) => { P.path(q, { color: 'ink', width: 3 }); G.curve(seq(0, 1, 80, (t) => [q[0][0] + t * (q[1][0] - q[0][0]), q[0][1] + t * (q[1][1] - q[0][1]), 0]), { color: 'ink', width: 4, slack: 0.03 }); });
      else { const pts = C.map((q) => (Math.hypot(q[2], q[3]) <= r ? q : null)); let run = []; const flush = () => { if (run.length > 1) { P.path(run.map((q) => [q[2], q[3]]), { color: 'ink', width: 3 }); G.curve(run.map((q) => [q[2], q[3], z]), { color: 'ink', width: 4, slack: 0.03 }); } run = []; }; pts.forEach((q) => { if (q) run.push(q); else flush(); }); flush(); }
      const dist = C ? C.map((q) => Math.hypot(q[2], q[3])) : [], reach = Math.max(...dist), nearest = Math.min(...dist);
      read = z === 0 ? 'Height 0: the plane meets the surface in **two straight lines** at right angles. They run on for ever, out along the flat end.' : `Height ${fixed(z, 2)}: **one closed curve**, reaching ${fixed(reach, Math.abs(reach - r) < 0.006 ? 3 : 2)} from the axis. ${nearest > r ? 'Here it lies beyond the cut, so nothing of it is drawn.' : reach > r ? 'It closes beyond the cut; only the part inside is drawn.' : 'All of it is inside the cut.'}`;
    } else {
      const L = lines3(k, k), gap = M.opening(k), [a, b] = step(k, k), pair = ['gold', 'red']; L.forEach((two2, i) => { two2.forEach((q) => { let run = []; for (const p of [...q, null]) { if (p && Math.hypot(p[0], p[1]) <= r) run.push(p); else { if (run.length > 1) G.curve(run, { color: shut ? 'green' : pair[i], width: 4, slack: 0.03 }); run = []; } } }); [LOOPS[i], LOOPS[i].map(([x, y]) => (i ? [x + 1, y] : [x, y + 1]))].forEach((q) => T.path(q, { color: shut ? 'green' : pair[i], width: 4 })); });
      M.CELLS.slice(0, 3).forEach(({ at: [x, y] }, i) => { const name = ['flat end', 'lower end', 'upper end'][i]; T.dot(x, y, { color: 'ink', r: 4 }); T.text(name, x, y, { dy: -10, size: 12.5, align: 'center', color: 'ink' }); });
      O.line(0.56, 0, 1.54, 0, { color: 'muted', width: 1 }); O.path(seq(0.6, 1.5, 60, (x) => [x, M.opening(x)]), { color: 'ink', width: 2.5 }); O.dot(k, a[0], { color: 'purple', r: 7 });
      read = shut ? '$s=1$: both gaps are 0. The left edge meets the right one, the bottom meets the top: the square closes up into a **torus with three holes**.' : `$s=${fixed(k, 2)}$: added up along the loops, the gaps are ${fixed(a[0], 4)} in $x$ and ${fixed(b[1], 4)} in $y$; exactly $\\tfrac{\\pi}{2}(s^2-1)=${fixed(gap, 4)}$. Still $H=0$ at every point, but the piece **does not close**.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.11 ── */
const BOUND = (R) => M.SHARP / (R * R);
/** The same as sig, but never below x: for bounds. */
const above = (x, n = 3) => { const e = 10 ** (n - 1 - Math.floor(Math.log10(x) + 1e-9)); return sig(Math.ceil(x * e - 1e-9) / e, n); };
/** A value and a bound (rounded up), with as many figures as it takes to show which is larger. */
const apart = (a, b) => { for (let n = 3; n < 8; n++) if (Math.sign(Number(sig(a, n)) - Number(above(b, n))) === Math.sign(a - b)) return [sig(a, n), above(b, n)]; return [sig(a, 8), above(b, 8)]; };
export function bernsteinViz(v) {
  const mode = v.select('show', [{ value: 'disc', label: 'grow the disc' }, { value: 'scherk', label: 'borrow Scherk’s surface' }, { value: 'cone', label: 'eight dimensions' }], 'disc');
  const R = v.slider('radius $R$ of the disc', 1, 20, 3, { log: true, fmt: (x) => sig(x, 3) }), beta = v.slider('slope angle at the rim (degrees)', 10, 80, 65, { step: 1, int: true }), want = v.slider('curvature wanted at the centre, $|K|$', 0.01, 10, 0.4, { log: true, fmt: (x) => sig(x, 3) }), dim = v.slider('$k$, for the cone in $\\R^k\\times\\R^k$', 2, 6, 3, { step: 1, int: true });
  const G = solid(v, { title: 'The minimal graph', yaw: 0.6, pitch: 0.5 }), C = panel(v, 'The middle of it, one unit each way', { x: [-1.05, 1.05], y: [-0.9, 0.9], equal: true, xlabel: 'distance from the centre', ylabel: 'height' }), Q = panel(v, 'Disc and square from above', { x: [-1, 1], y: [-1, 1], equal: true, xlabel: 'x', ylabel: 'y' }), K = panel(v, 'What a disc allows', { x: [0.85, 40], y: [5e-5, 15], xlog: true, ylog: true, xlabel: 'radius of the disc', ylabel: '|K| at the centre' });
  const W = panel(v, 'Minimal surfaces beside the cone', { x: [0, 4], y: [0, 4], equal: true, xlabel: '|x|', ylabel: '|y|', weight: 0.8 }), L = panel(v, 'Their distance from the cone, magnified', { x: [1, 50], y: [-0.4, 1], xlog: true, xlabel: 'distance r from the tip', ylabel: 'distance × power of r', weight: 1.2 });
  const legend = legends(v), graph = memo((b) => { const S = M.rimGraph(b * DEG); const raw = M.rimMesh(S, 28, 16), edge = raw.verts.slice(-128); return { S, mesh: M.pack(raw), top: M.rimPoint(S, 1, 0)[2], rim: [...edge, edge[0]] }; }), middle = memo((S, r) => seq(-1, 1, 40, (x) => [x, r * M.rimAxis(S, Math.min(1, Math.abs(x) / r))])), tile = memo(() => { const t = M.scherkTile(1, 2.4, 26, 18); t.verts.forEach((p) => { p[6] = Math.hypot(p[0], p[1]); }); return M.pack(t); }), cap = memo((a) => M.pack(M.scherkCap(a))), leaf = memo((k) => M.leaf(k));
  let read = '';
  v.render(() => {
    const m = mode.value, disc = m === 'disc', sch = m === 'scherk', cone = m === 'cone', r = R.value, line = dark(v) ? [10, 12, 18] : [30, 28, 24]; vis([R], !cone); vis([beta], disc); vis([want], sch); vis([dim], cone); vis(G.controls, !cone); show(G.S, !cone); show(C, disc); show(Q, sch); show(K, !cone); show(W, cone); show(L, cone);
    if (!cone) { K.poly([[0.85, 15], [0.85, BOUND(0.85)], [40, BOUND(40)], [40, 15]], { fill: 'red', fillAlpha: 0.14, stroke: false }); K.line(0.85, BOUND(0.85), 40, BOUND(40), { color: 'red', width: 3 }); }
    if (disc) {
      const { S, mesh, top, rim } = graph(beta.value, beta.value), c = -S.K / (r * r), stop = Math.sqrt(M.SHARP / c), prof = middle(`${beta.value},${r}`, S, r), end = Math.min(40, stop);
      legend([['accent', 'upper side of the graph', { area: true }], ['orange', 'lower side', { area: true }], ['ink', 'rim'], ...(r > 1.02 ? [['gold', 'one unit from the centre']] : []), ['gold', 'this graph', { dot: true }], ['teal', 'uphill direction'], ['purple', 'downhill direction'], ['red', 'no minimal graph has this much'], ['muted', 'same curvature, larger disc', { dash: true }]]);
      const lens = seq(0, TAU, 90, (a) => { const x = Math.cos(a), y = Math.sin(a); let q = 1 / r, w = a; for (let i = 0; i < 12; i++) { const p = M.rimPoint(S, q, w), g = Math.hypot(p[0], p[1]) * r, e = Math.atan2(y * p[0] - x * p[1], x * p[0] + y * p[1]); q = Math.min(1, q / g); w += e; } const p = M.rimPoint(S, q, w); return p; });
      G.draw(mesh, `b${beta.value},${r}`, two(v, 'accent', 'orange'), { wide: 1.05, high: (p) => 1.03 * M.cylinderHalf(1, top, p), lines: [{ slot: 0, step: 1 / r, rgb: line, w: 0.9, a: 0.4 }, { slot: 1, step: 1 / r, rgb: line, w: 0.9, a: 0.4 }] });
      G.curve(rim, { color: 'ink', width: 2.5 }); if (r > 1.02) G.curve(lens, { color: 'gold', width: 3.5, slack: 0.03 }); 
      C.setView([-1.05, 1.05], [-1, 1].map((q) => q * Math.max(0.9, 1.05 * prof[0][1]))); C.line(-1.05, 0, 1.05, 0, { color: 'faint', width: 1 }); C.path(prof, { color: 'teal', width: 3 }); C.path(prof.map(([x, y]) => [x, -y]), { color: 'purple', width: 3 });
      K.line(r, c, end, c, { color: 'muted', dash: true, width: 2 }); K.dot(r, c, { color: 'gold', r: 7 }); if (stop <= 40) K.dot(stop, c, { color: 'red', r: 5, hollow: true });
      read = `$R=${sig(r, 3)}$, rim slope ${beta.value}°: at the centre $|K|=${sig(c)}$. The bound for this disc is ${above(BOUND(r))}; the graph uses ${fixed((100 * -S.K) / M.SHARP, 0)}% of it, at any size.\nA minimal graph with this same central curvature exists only over discs of radius below **${above(stop)}**.`;
    } else if (sch) {
      const k = want.value, c = Math.sqrt(k), half = PI / (2 * c), share = M.coverage(c, r), used = k * r * r, P = v.rgb('accent'), O = v.rgb('orange'), small = r * c < 1.3, t = small ? cap(r * c, r * c) : tile(0);
      legend([['accent', 'Scherk’s graph', { area: true }], ['orange', 'its other side', { area: true }], ['ink', 'rim of the disc'], share < 1 && ['purple', 'part of the disc not covered', { area: true }], ['red', 'no minimal graph has this much', { area: true }], ['green', 'most that Scherk’s graph reaches over a full disc'], ['gold', 'your disc and curvature', { dot: true }]]);
      G.draw(t, `t${k},${r}`, (a, b, d, l, q, n, side, out) => { const p = side ? P : O; out[0] = p[0]; out[1] = p[1]; out[2] = p[2]; }, { wide: 1.05 * r * c, high: (p) => 1.03 * Math.max(M.cylinderHalf(r * c, 0, p), M.cylinderHalf(Math.min(r * c, PI / Math.SQRT2), small ? -Math.log(Math.cos(r * c)) : 2.4, p)), clip: small ? [] : [{ slot: 6, max: r * c }], lines: [{ slot: 2, step: 0.5, rgb: line, w: 0.9, a: 0.4 }] }); G.curve(circle(r * c, 200).map(([x, y]) => [x, y, 0]), { color: 'ink', width: 2.5, ghost: 0.45 });
      Q.setView([-1.1 * r, 1.1 * r], [-1.1 * r, 1.1 * r]); if (share < 1) Q.poly(circle(r), { fill: 'purple', fillAlpha: 0.45, stroke: false }); Q.clip(() => { const pts = circle(r, 240).map(([x, y]) => [Math.max(-half, Math.min(half, x)), Math.max(-half, Math.min(half, y))]); Q.poly(pts, { fill: 'panel', fillAlpha: 1, stroke: false }); Q.poly(pts, { fill: 'accent', fillAlpha: 0.4, stroke: false }); Q.rect(-half, -half, half, half, { color: 'accent', width: 2.5 }); }); Q.path(circle(r), { color: 'ink', width: 2.5 });
      K.line(0.85, BOUND(0.85) / 2, 40, M.SHARP / 3200, { color: 'green', width: 2.5 }); K.dot(r, k, { color: 'gold', r: 7 });
      const [asked, most] = apart(k, BOUND(r));
      read = share === 1 ? `The square of side $\\pi/\\sqrt{|K|}=${sig(2 * half)}$ holds the whole disc: a minimal graph with $|K|=${sig(k)}$ at the centre. Beyond $R=${sig(half)}$ the square no longer holds it.` : used < M.SHARP ? `The square covers ${share > 0.995 ? 'more than 99' : `only ${fixed(100 * share, 0)}`}% of the disc; at its sides the graph runs off to infinity. The bound, ${most}, still allows $|K|=${asked}$: ${used <= 3.148 ? '“grow the disc” has such a graph' : 'a graph steeper at the rim than “grow the disc” goes'}.` : `**Impossible:** over a disc of radius ${sig(r, 3)} every minimal graph has $|K|<${most}$ at the centre, and you ask for ${asked}. Scherk’s square covers ${share < 0.01 ? 'less than 1' : fixed(100 * share, 0)}% of the disc.`;
    } else {
      const k = dim.value, F = leaf(k, k), power = M.coneDecay(k), N = 2 * k, shown = `Magnified here: distance × $r^{${sig(power, power % 1 ? 3 : 1)}}$`;
      legend([['ink', 'the cone $|x|=|y|$'], ['accent', 'smooth minimal surfaces that start above it'], ['orange', 'their mirror images'], ...(F.cross ? [['red', 'first crossing', { dot: true }]] : [])]);
      W.clip(() => { for (const q of [0.25, 0.5, 1, 1.75, 2.75]) { const pts = F.pts.filter((p, i) => i % 3 === 0 && Math.hypot(p[0], p[1]) * q < 6.2).map((p) => [q * p[0], q * p[1]]), o = { width: q === 1 ? 3 : 1.6 }; W.path(pts, { color: 'accent', ...o }); W.path(pts.map(([a, b]) => [b, a]), { color: 'orange', ...o }); } W.line(0, 0, 4.4, 4.4, { color: 'ink', width: 2.5 }); }); if (F.cross && F.cross.p < 4) W.dot(F.cross.p, F.cross.q, { color: 'red', r: 6 });
      const d = F.pts.map(([p, q]) => { const s = Math.hypot(p, q); return [s, ((q - p) / Math.SQRT2) * s ** power]; }).filter((p) => p[0] <= 50), hi = Math.max(...d.map((p) => p[1])), lo = Math.min(...d.map((p) => p[1])); L.setView([1, 50], [Math.min(lo, 0) - 0.08 * (hi - lo), hi + 0.08 * (hi - lo)]); L.line(1, 0, 50, 0, { color: 'ink', width: 2.5 }); L.path(d, { color: 'accent', width: 3 }); if (F.cross) L.dot(F.cross.R, 0, { color: 'red', r: 6 });
      read = F.cross ? `$\\R^{${N}}$: the smooth surface crosses the cone at $r=${fixed(F.cross.R, 2)}$. Up to there it has ${fixed(100 * (1 - F.cross.ratio), k === 2 ? 1 : 3)}% **less area** than the cone with the same edge. So this cone does not have least area. ${shown}.` : `$\\R^{${N}}$: the surfaces never reach the cone; their scaled copies fill both sides. So the cone has **least area**. ${k === 4 ? 'On it rests the first known entire minimal graph that is not flat, over $\\R^8$.' : `Over $\\R^{${N}}$ too there are entire minimal graphs that are not flat.`} ${shown}, which levels off above 0.`;
    }
  });
  v.readout(() => read);
}
