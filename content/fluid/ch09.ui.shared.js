// Drawing helpers shared by the FLUID9 views (ch09.viz.js, ch09b.viz.js, ch09c.viz.js, ch09d.viz.js).
import { clamp } from './ch09.shared.js';
/** A boxed panel with the chapter's standard size. */
export const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
export const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
export const vis = (controls, on) => controls.forEach((c) => { c.el.hidden = !on; });
export const HEAT = { cmap: 'theme-diverging', neg: 'blue', pos: 'orange', res: 3 };
/** A number with p significant digits, a true minus sign and no exponent for ordinary sizes. */
export const num = (x, p = 3) => (Math.abs(x) >= 100 ? x.toFixed(0) : String(Number(x.toPrecision(p)))).replace('-', '−');
/** One legend per mode: call the returned function with the mode at the start of every draw. */
export const legends = (v, sets) => { let shown; return (key) => { if (key !== shown) { shown = key; v.legend(sets[key]); } }; };
/** Remember the last value made for a key. */
export const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
/** Sample fn (which returns an array) on a grid once; return a bilinear reader. */
export function sample(fn, [x0, x1], [y0, y1], nx, ny) {
  const T = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => fn(x0 + ((x1 - x0) * i) / nx, y0 + ((y1 - y0) * j) / ny)));
  return (x, y) => {
    const u = clamp(((x - x0) / (x1 - x0)) * nx, 0, nx - 1e-9), w = clamp(((y - y0) / (y1 - y0)) * ny, 0, ny - 1e-9), i = Math.floor(u), j = Math.floor(w), p = u - i, q = w - j, a = T[j][i], b = T[j][i + 1], c = T[j + 1][i], d = T[j + 1][i + 1];
    return a.map((_, m) => (1 - q) * ((1 - p) * a[m] + p * b[m]) + q * ((1 - p) * c[m] + p * d[m]));
  };
}
