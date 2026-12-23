// Models for CLIMATE 9.5 (grids, time steps, sub-grid cloud) and 9.6 (vapour against rain). Plain functions, no drawing.
import * as R from './ch02.shared.js';

export const KM = 111.195; // km per degree of latitude on a sphere of radius 6371 km

/* ── 9.5 a: mean height of real terrain on a chosen grid ── */
/** Decode one box of TOPO and prepare running sums, so that the mean over any rectangle costs four look-ups. */
export function terrain(T) {
  const s = atob(T.b64), { rows, cols, lat0, lon0, d } = T, h = new Float32Array(rows * cols), S = new Float64Array((rows + 1) * (cols + 1)), W = new Float64Array(S.length);
  for (let i = 0; i < h.length; i++) h[i] = s.charCodeAt(i) * 25;
  for (let j = 0; j < rows; j++) for (let i = 0, a = 0, w = 0; i < cols; i++) { a += h[j * cols + i]; w += h[j * cols + i] ? 1 : 0; const k = (j + 1) * (cols + 1) + i + 1; S[k] = S[k - cols - 1] + a; W[k] = W[k - cols - 1] + w; }
  const at = (A, x, y) => { x = Math.max(0, Math.min(cols, x)); y = Math.max(0, Math.min(rows, y)); const i = Math.min(cols - 1, Math.floor(x)), j = Math.min(rows - 1, Math.floor(y)), p = x - i, q = y - j, k = j * (cols + 1) + i; return (1 - q) * ((1 - p) * A[k] + p * A[k + 1]) + q * ((1 - p) * A[k + cols + 1] + p * A[k + cols + 2]); };
  const mean = (A, w, e, a, b) => { const x0 = (w - lon0) / d, x1 = (e - lon0) / d, y0 = (a - lat0) / d, y1 = (b - lat0) / d; return (at(A, x1, y1) - at(A, x0, y1) - at(A, x1, y0) + at(A, x0, y0)) / ((x1 - x0) * (y1 - y0)); };
  return { ...T, h, height: (lon, lat) => h[Math.min(rows - 1, Math.max(0, Math.floor((lat - lat0) / d))) * cols + Math.min(cols - 1, Math.max(0, Math.floor((lon - lon0) / d)))], mean: (w, e, a, b) => mean(S, w, e, a, b), land: (w, e, a, b) => mean(W, w, e, a, b) };
}
/** Square cells of side dx (km) that cover the box [w, e] × [s, n]; `shift` slides the grid east and `up` north, by a share of a cell. */
export function gridCells(ter, [w, e], [s, n], dx, shift = 0, up = shift) {
  const dy = dx / KM, rows = []; let peak = 0, high = 0, count = 0;
  for (let j = 0, a = s - up * dy; a < n - 1e-9; j++, a += dy) {
    const b = a + dy, dl = dy / Math.cos(((a + b) / 2) * (Math.PI / 180)), h = [], land = []; let x = w - shift * dl;
    for (; x < e - 1e-9; x += dl) { const z = ter.mean(x, x + dl, a, b); h.push(z); land.push(ter.land(x, x + dl, a, b)); peak = Math.max(peak, z); high += z > 2000 ? 1 : 0; count++; }
    rows.push({ a, b, dl, x0: w - shift * dl, h, land });
  }
  return { rows, peak, high, count, at: (lon, lat) => { const r = rows[Math.max(0, Math.min(rows.length - 1, Math.floor((lat - s + up * dy) / dy)))], i = Math.max(0, Math.min(r.h.length - 1, Math.floor((lon - r.x0) / r.dl))); return { h: r.h[i], land: r.land[i] }; } };
}
export const SHIFTS = 8, SPACINGS = [10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250]; // choices offered by the sliders, km
/** Views and section lines of the two mountain boxes: [west, east], [south, north]. */
export const BOXES = { alps: { name: 'the Alps', box: [[3.5, 16.5], [42.5, 49.5]], cut: 45.9 }, andes: { name: 'the central Andes', box: [[-74, -62], [-33, -15]], cut: -20 } };
/** Lowest and highest value of the highest cell (m) over all 8 × 8 positions of the grid, per entry of SPACINGS. Slow to make, so stored; the test recomputes it. */
export const makeBand = (ter, box) => SPACINGS.map((dx) => { let lo = Infinity, hi = 0; for (let k = 0; k < SHIFTS; k++) for (let m = 0; m < SHIFTS; m++) { const p = gridCells(ter, ...box, dx, k / SHIFTS, m / SHIFTS).peak; lo = Math.min(lo, p); hi = Math.max(hi, p); } return [Math.floor(lo), Math.ceil(hi)]; });
export const BAND = { alps: [[2961, 3284], [2880, 3150], [2803, 3057], [2673, 2962], [2557, 2909], [2411, 2825], [2306, 2640], [2217, 2450], [2123, 2288], [1985, 2254], [1770, 2150], [1671, 2020], [1465, 1826], [1130, 1621], [1000, 1383]], andes: [[5645, 5947], [5586, 5857], [5441, 5761], [5380, 5619], [5206, 5489], [5036, 5404], [4873, 5247], [4784, 5094], [4744, 4989], [4662, 4813], [4573, 4722], [4443, 4687], [4320, 4615], [4106, 4401], [3816, 4328]]};

/* ── 9.5 b: a pressure pulse on a square grid ── */
export const C0 = 300, HALF = 4000, PULSE = 800, MEAN = 9174; // wave speed m/s, half-width of the box and radius of the hump in km, depth m with √(gH) = 300 m/s
const hump = (r) => (r < PULSE ? 100 * Math.cos((Math.PI * r) / (2 * PULSE)) ** 2 : 0);
/** Largest stable step (s) of the explicit scheme on squares of side dx (km). */
export const stepLimit = (dx) => (dx * 1000) / (C0 * Math.SQRT2);
/** How far a stable run on squares of side dx (km) may overshoot the true wave through its grid error alone (the test measures it). Growth counts as visible only above this factor. */
export const gridSlack = (dx) => 1.25 + 2 * (dx / 1000) ** 2;
/**
 * Linear gravity waves h_t = −H(u_x+v_y), u_t = −g h_x, v_t = −g h_y in one quarter of a symmetric square (n × n cells), staggered grid.
 * explicit: forward–backward steps. implicit: velocities and heights averaged over the old and new time (Crank–Nicolson), solved exactly in cosine modes.
 */
export function pulse(n, dt, T, implicit = false) {
  const dx = (HALF * 1000) / n, G = 9.81, H = (C0 * C0) / G, steps = Math.max(1, Math.round(T / dt)), a = (G * dt) / dx, b = (H * dt) / dx, N = n + 1;
  let h = new Float64Array(n * n); const u = new Float64Array(N * n), v = new Float64Array(n * N), frames = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[j * n + i] = hump(Math.hypot(i + 0.5, j + 0.5) * (dx / 1000));
  // cosine modes make the implicit equations separate: one pair (height, potential) per mode, brought back to the grid only for the frame that is asked for
  const C = implicit && Array.from({ length: n }, (_, k) => Float64Array.from({ length: n }, (_, i) => Math.sqrt((k ? 2 : 1) / n) * Math.cos((Math.PI * k * (i + 0.5)) / n)));
  const turn = (x, fwd) => { const y = new Float64Array(n * n); for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) { let q = 0; if (fwd) { const c = C[k]; for (let i = 0; i < n; i++) q += x[j * n + i] * c[i]; } else for (let i = 0; i < n; i++) q += x[j * n + i] * C[i][k]; y[k * n + j] = q; } return y; }; // transform and transpose
  if (implicit) {
    h = turn(turn(h, true), true); const f = new Float64Array(n * n), w = Float64Array.from({ length: n * n }, (_, i) => 4 * (Math.sin((Math.PI * (i % n)) / (2 * n)) ** 2 + Math.sin((Math.PI * Math.floor(i / n)) / (2 * n)) ** 2)); frames.push(h.slice());
    for (let k = 0; k < steps; k++) { for (let i = 0; i < n * n; i++) { const m = (a * b * w[i]) / 4, z = ((1 - m) * h[i] + b * w[i] * f[i]) / (1 + m); f[i] -= (a * (h[i] + z)) / 2; h[i] = z; } frames.push(h.slice()); }
  } else {
    frames.push(h.slice());
    for (let k = 0; k < steps; k++) {
      for (let j = 0; j < n; j++) for (let i = 1; i < n; i++) { u[j * N + i] -= a * (h[j * n + i] - h[j * n + i - 1]); v[i * n + j] -= a * (h[i * n + j] - h[(i - 1) * n + j]); }
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[j * n + i] -= b * (u[j * N + i + 1] - u[j * N + i] + v[(j + 1) * n + i] - v[j * n + i]);
      frames.push(h.slice());
    }
  }
  const done = [], frame = (k) => (implicit ? (done[k] ||= turn(turn(frames[k], false), false)) : frames[k]), peak = (k) => { let p = 0; for (const x of frame(k)) p = Math.max(p, Math.abs(x)); return p; };
  const at = (k, x, y) => frame(k)[Math.min(n - 1, Math.floor((Math.abs(y) / HALF) * n)) * n + Math.min(n - 1, Math.floor((Math.abs(x) / HALF) * n))];
  return { n, dx: dx / 1000, dt, steps, frame, peak, at };
}
/** The same pulse without a grid error to speak of: rings in the distance r, `cells` of them. Returns h(r, t). */
export function exactPulse(T, cells = 480) {
  const dr = (HALF * 1000) / cells, G = 9.81, H = (C0 * C0) / G, dt = (0.5 * dr) / C0, steps = Math.ceil(T / dt), h = Float64Array.from({ length: cells }, (_, i) => hump(((i + 0.5) * dr) / 1000)), u = new Float64Array(cells + 1), keep = 8, out = [h.slice()];
  for (let k = 1; k <= steps + keep; k++) { for (let i = 1; i < cells; i++) u[i] -= ((G * dt) / dr) * (h[i] - h[i - 1]); for (let i = 0; i < cells; i++) h[i] -= ((H * dt) / dr) * ((u[i + 1] * (i + 1) - u[i] * i) / (i + 0.5)); if (k % keep === 0) out.push(h.slice()); }
  return (r, t) => { const f = out[Math.min(out.length - 1, Math.round(t / (dt * keep)))], x = Math.max(0, (Math.abs(r) * 1000) / dr - 0.5), i = Math.min(cells - 2, Math.floor(x)); return f[i] + (x - i) * (f[i + 1] - f[i]); };
}

/* ── 9.5 c: cloud inside one cell ── */
/** Two shapes for the spread of total water q (vapour plus cloud, in units of saturation) inside a cell, equal in standard deviation. half = 1 − RHc. */
export const SHAPES = {
  even: { water: (cloud, half) => 1 + half * (2 * cloud - 1), cloud: (m, half) => Math.max(0, Math.min(1, (m + half - 1) / (2 * half))), liquid: (m, half) => { const a = m + half - 1; return a <= 0 ? 0 : a >= 2 * half ? m - 1 : (a * a) / (4 * half); }, value: (p, m, half) => m + half * (2 * p - 1) },
  skew: { cloud: (m, half) => { const w = half * Math.sqrt(6), u = m + (2 * w) / 3 - 1; return u <= 0 ? 0 : u >= w ? 1 : (u / w) ** 2; }, liquid: (m, half) => { const w = half * Math.sqrt(6), u = m + (2 * w) / 3 - 1; return u <= 0 ? 0 : u >= w ? m - 1 : u ** 3 / (3 * w * w); }, value: (p, m, half) => { const w = half * Math.sqrt(6); return m - w / 3 + w * (1 - Math.sqrt(1 - p)); } },
};
/** Mean total water that leaves the mean relative humidity (vapour ÷ saturation) at rh. */
export function waterFor(shape, rh, half) { const S = SHAPES[shape]; let a = rh, b = 1 + 3 * half; for (let k = 0; k < 50; k++) { const m = (a + b) / 2; if (m - S.liquid(m, half) < rh - 1e-12) a = m; else b = m; } return (a + b) / 2; }
/** Cloud fraction at mean relative humidity rh. */
export const cloudShare = (shape, rh, half) => (rh >= 1 ? 1 : SHAPES[shape].cloud(waterFor(shape, rh, half), half));
/** The formula of the even spread, as printed. */
export const evenFormula = (rh, crit) => (rh <= crit ? 0 : 1 - Math.sqrt(Math.max(0, 1 - rh) / (1 - crit)));
/** A smooth random pattern on m × m points, given as ranks between 0 and 1 (each value equally common). */
export function ranks(m, rng) {
  const waves = Array.from({ length: 70 }, () => { const k = 1 + Math.floor(rng() * 9), l = Math.floor(rng() * 19) - 9, f = Math.hypot(k, l); return [k, l, f ** -1.35, rng() * 2 * Math.PI]; }), z = new Float64Array(m * m);
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { let s = 0; for (const [k, l, a, p] of waves) s += a * Math.cos((2 * Math.PI * (k * i + l * j)) / m + p); z[j * m + i] = s; }
  const order = Array.from(z.keys()).sort((p, q) => z[p] - z[q]), out = new Float64Array(m * m); order.forEach((k, r) => { out[k] = (r + 0.5) / (m * m); }); return out;
}

/* ── 9.6 ── */
export const LV = 2.5e6, DAY = 86400, RAIN0 = 2.97, VAPOUR0 = 24.3; // means of the ten models, 1995–2014: rain mm/day, vapour kg/m²
export const HEAT0 = (RAIN0 * LV) / DAY;
const column = (dT, co2) => { const T = R.standardT(288 + dT, 6.5, 200), q = R.humidity(T), L = R.longwave(T, 288 + dT, R.opticalDepths(T, { co2, q })); return { cool: L.olr - (L.up[0] - L.down[0]), water: q.reduce((s, x, i) => s + (x * R.GRID.dp[i] * 100) / R.G0, 0) }; };
/** Column results at 0, 2.5 and 5 K: longwave cooling of the air (W/m²) for 400, 800 and 1600 ppm, and vapour (kg/m²). The test recomputes them. */
export const makeTable = () => ({ cool: [400, 800, 1600].map((c) => [0, 2.5, 5].map((x) => +column(x, c).cool.toFixed(3))), water: [0, 2.5, 5].map((x) => +column(x, 400).water.toFixed(4)) });
export const TABLE = { cool: [[142.799, 149.44, 156.671], [139.609, 146.032, 153.065], [136.667, 142.861, 149.676]], water: [16.9762, 20.0927, 23.7086]};
const COOL = TABLE.cool.map((r) => r.map((x) => x - TABLE.cool[0][0])), WATER = TABLE.water.map((x) => Math.log(x / TABLE.water[0]));
/** Clear-sky column at fixed relative humidity and lapse rate: % more vapour, and extra longwave cooling of the air (W/m²), for dT kelvin and CO₂ × times 400 ppm. */
export function airColumn(dT, times) {
  const x = dT / 2.5, L = [((x - 1) * (x - 2)) / 2, x * (2 - x), (x * (x - 1)) / 2], y = Math.log2(times), M = [((y - 1) * (y - 2)) / 2, y * (2 - y), (y * (y - 1)) / 2];
  return { vapour: 100 * (Math.exp(L.reduce((s, l, i) => s + l * WATER[i], 0)) - 1), cooling: M.reduce((s, m, j) => s + m * L.reduce((q, l, i) => q + l * COOL[j][i], 0), 0) };
}
/** Budget at a warming: rain is what the extra cooling pays for, with sensible heat and absorbed sunlight held fixed. */
export function budget(dT, times) { const a = airColumn(dT, times), rain = (100 * a.cooling) / HEAT0, need = (HEAT0 * a.vapour) / 100; return { ...a, rain, need, stay0: VAPOUR0 / RAIN0, stay: (VAPOUR0 * (1 + a.vapour / 100)) / (RAIN0 * (1 + rain / 100)) }; }
export const bandArea = (lat) => Math.sin(((lat + 2.5) * Math.PI) / 180) - Math.sin(((lat - 2.5) * Math.PI) / 180);
/** Weighted comparison of the simulated change with the scaling rate/7 % × hs. Land leaves out Antarctica (south of 60° S). */
export function test(model, where, bands, rate = 7) {
  const S = model[where], use = [], f = rate / 7; bands.forEach((b, i) => { if (S.pe[i] === null || (where === 'land' && b < -60)) return; const share = where === 'land' ? model.share[i] : where === 'ocean' ? 1 - model.share[i] : 1; if (share > 0.01) use.push({ lat: b, pe: S.pe[i], x: S.hs[i] * f, y: S.d[i], w: bandArea(b) * share }); });
  const W = use.reduce((s, p) => s + p.w, 0), av = (g) => use.reduce((s, p) => s + p.w * g(p), 0) / W, mx = av((p) => p.x), my = av((p) => p.y), xy = av((p) => (p.x - mx) * (p.y - my)), xx = av((p) => (p.x - mx) ** 2), yy = av((p) => (p.y - my) ** 2);
  return { use, mx, my, pe: av((p) => p.pe), r: f ? xy / Math.sqrt(xx * yy) : NaN, miss: Math.sqrt(av((p) => (p.x - p.y) ** 2)), best: (rate * av((p) => p.x * p.y)) / av((p) => p.x * p.x) };
}
/** Least-squares line through points k0…k1 of a 4×CO₂ run. */
export function fitLine(X, Y, k0 = 0, k1 = X.length) { let n = 0, a = 0, b = 0, c = 0, d = 0; for (let i = k0; i < k1; i++) { n++; a += X[i]; b += Y[i]; c += X[i] * X[i]; d += X[i] * Y[i]; } const slope = (n * d - a * b) / (n * c - a * a); return { slope, icept: (b - slope * a) / n }; }
