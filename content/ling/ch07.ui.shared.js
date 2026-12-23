// Drawing helpers shared by the LING7 views.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** A boxed panel with the chapter's standard size. */
export const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
/** A panel without axes for signs, tablets and maps. Its coordinates are CSS pixels when x and y ranges are left to `fit`. */
export const board = (v, title, o = {}) => v.stage({ title, axes: false, grid: false, x: [0, 100], y: [0, 100], height: 310, minWidth: 285, ...o });
export const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
export const vis = (controls, on) => controls.forEach((c) => { c.el.hidden = !on; });
/** A number with p significant digits and a true minus sign. */
export const num = (x, p = 3) => (Math.abs(x) >= 100 ? x.toFixed(0) : String(Number(x.toPrecision(p)))).replace('-', '−');
/** One legend per mode: call the returned function with the mode at the start of every draw. */
export const legends = (v, sets) => { let shown; return (key) => { if (key !== shown) { shown = key; v.legend(sets[key]); } }; };
/** Remember the last value made for a key. */
export const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };

const paths = new Map(); const path = (d) => { if (!paths.has(d)) paths.set(d, new Path2D(d)); return paths.get(d); };
/** Draw a sign (made by glyphs.py) on stage s, in canvas pixels.
 *  px, py: anchor in pixels (use s.X(x), s.Y(y)); size: pixels per em; color: palette name, or a function (character index) → name.
 *  fit: 'box' centres the ink box on the anchor and scales it into a square of `size` pixels; otherwise the anchor is the middle of the baseline. Returns the drawn box in pixels. */
export function sign(v, s, g, px, py, { size = 40, color = 'ink', alpha = 1, fit = 'box', flip = false, outline = false } = {}) {
  const c = s.ctx, [x0, y0, x1, y1] = g.b, k = fit === 'box' ? size / Math.max(x1 - x0, y1 - y0, 1) : size / 1000, ox = fit === 'box' ? (x0 + x1) / 2 : g.w / 2, oy = fit === 'box' ? (y0 + y1) / 2 : 0;
  c.save(); c.translate(px, py); c.scale(flip ? -k : k, k); c.translate(-ox, -oy);
  for (const [i, d] of g.p) { const name = typeof color === 'function' ? color(i) : color; if (outline) { c.strokeStyle = v.color(name, alpha); c.lineWidth = 1.5 / k; c.stroke(path(d)); } else { c.fillStyle = v.color(name, alpha); c.fill(path(d)); } }
  c.restore(); const w = (x1 - x0) * k, h = (y1 - y0) * k, l = px + (x0 - ox) * k, t = py + (y0 - oy) * k; return { x: l, y: t, w, h };
}
/** Draw a row of signs on one baseline; returns the centre x of each in pixels. signs: [[glyph, colour], …]. */
export function signRow(v, s, signs, px, py, { size = 40, gap = 0.1, rtl = false, align = 'center', alpha = 1 } = {}) {
  const k = size / 1000, w = signs.map(([g]) => (g.b[2] - g.b[0]) * k), total = w.reduce((a, b) => a + b, 0) + gap * size * (signs.length - 1); let x = align === 'center' ? px - total / 2 : align === 'right' ? px - total : px; const at = [];
  for (const i of rtl ? [...signs.keys()].reverse() : signs.keys()) { const [g, color = 'ink'] = signs[i], c = s.ctx; c.save(); c.translate(x - g.b[0] * k, py); c.scale(k, k); for (const [j, d] of g.p) { c.fillStyle = v.color(typeof color === 'function' ? color(j) : color, alpha); c.fill(path(d)); } c.restore(); at[i] = x + w[i] / 2; x += w[i] + gap * size; }
  return at;
}
