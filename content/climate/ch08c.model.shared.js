// Models for CLIMATE 8.6, 8.8 and 8.11: records and correlations, the glacial forcing budget, the heat reservoir and the two-state ocean.
import { stommelRhs, stommelEquilibria } from './ch05.shared.js';

/** Linear interpolation in a table of rows sorted by column i. */
export function look(R, x, i = 0, j = 1) {
  let a = 0, b = R.length - 1; if (x <= R[0][i]) return R[0][j]; if (x >= R[b][i]) return R[b][j];
  while (b - a > 1) { const m = (a + b) >> 1; if (R[m][i] > x) b = m; else a = m; }
  return R[a][j] + ((R[b][j] - R[a][j]) * (x - R[a][i])) / (R[b][i] - R[a][i]);
}
export const mean = (a) => { let s = 0; for (const x of a) s += x; return s / a.length; };
/** Correlation, slope of y on x, means and spreads. */
export function fit(x, y) {
  const n = x.length; if (n < 3) return null; const mx = mean(x), my = mean(y); let u = 0, v = 0, w = 0;
  for (let i = 0; i < n; i++) { u += (x[i] - mx) * (y[i] - my); v += (x[i] - mx) ** 2; w += (y[i] - my) ** 2; }
  return v > 0 && w > 0 ? { r: u / Math.sqrt(v * w), slope: u / v, mx, my, sx: Math.sqrt(v / n), sy: Math.sqrt(w / n), n } : null;
}
/** Means of the regular temperature series and of the CO2 samples over cells of w kyr between ages a and b. */
export function cells(temp, co2, a, b, w) {
  const out = [], first = Math.ceil(a / w - 1e-9), last = Math.floor(b / w + 1e-9); let k = 0;
  for (let c = first; c < last; c++) {
    const lo = c * w, hi = lo + w, q = []; while (k < co2.length && co2[k][0] < lo) k++; for (let j = k; j < co2.length && co2[j][0] < hi; j++) q.push(co2[j][1]);
    const t = temp.slice(Math.round(lo / 0.2), Math.round(hi / 0.2)); if (q.length && t.length) out.push([mean(t), mean(q), lo + w / 2]);
  }
  return out;
}
/** Correlation of temperature at age t with CO2 at age t − lag, for a table of lags. Positive lag: the CO2 curve comes later. */
export function lagCurve(temp, co2, a, b, lags) {
  const g0 = Math.round(co2[0][0] / 0.1), n = Math.floor(co2.at(-1)[0] / 0.1 + 1e-9) - g0 + 1, G = new Float64Array(n); for (let i = 0, k = 0; i < n; i++) { const x = (g0 + i) * 0.1; while (k < co2.length - 2 && co2[k + 1][0] < x) k++; const p = co2[k], q = co2[k + 1]; G[i] = p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0] || 1); }
  const i0 = Math.max(0, Math.ceil((a - 0.1) / 0.2 - 1e-9)), i1 = Math.min(temp.length - 1, Math.floor((b - 0.1) / 0.2 + 1e-9));
  return lags.map((L) => {
    const off = 1 - Math.round(10 * L) - g0; let m = 0, x = 0, y = 0, xx = 0, yy = 0, xy = 0;
    for (let i = i0; i <= i1; i++) { const q = off + 2 * i; if (q < 0 || q >= n) continue; const t = temp[i], c = G[q] - 230; m++; x += t; y += c; xx += t * t; yy += c * c; xy += t * c; }
    return [L, (m * xy - x * y) / Math.sqrt((m * xx - x * x) * (m * yy - y * y))];
  });
}
/** A world whose causes are known. An outside push S of unit size and period P drives temperature T; carbon C follows T with memory tc;
 *  C warms T with strength g: tt T' = S + g C − T, tc C' = T − C. Returns the exact swings and the exact delay of C behind T. */
export function knownWorld(g, tc, P = 100, tt = 1) {
  const w = (2 * Math.PI) / P, d = 1 + (w * tc) ** 2, cr = 1 / d, ci = (-w * tc) / d, re = 1 - g * cr, im = w * tt - g * ci, T = 1 / Math.hypot(re, im), pT = Math.atan2(-im, re);
  return { T, C: T * Math.sqrt(cr), lag: Math.atan(w * tc) / w, at: (t) => [Math.cos(w * t), T * Math.cos(w * t + pT), T * Math.sqrt(cr) * Math.cos(w * t + pT - Math.atan(w * tc))] };
}

/* ── glacial forcing (W/m²), means over 19–23 ka: Sherwood et al. 2020 as listed by Cooper et al. 2024; CO2 with 4.0 W/m² per doubling ── */
export const DOUBLING = 4, CO2_ICE = 188.3, CO2_WARM = 280.4;
export const PARTS = { orbit: 0.01, ice: -3.2, co2: DOUBLING * Math.log2(CO2_ICE / CO2_WARM), gases: -0.85, dust: -1, plants: -1.1 };
/** Sum of the chosen parts, its cooling for sensitivity S, and one standard deviation of the forcing (±2 on all parts except CO2, shared in proportion). */
export function budget(on, S) {
  let F = 0, other = 0; for (const k of Object.keys(PARTS)) if (on[k]) { F += PARTS[k]; if (k !== 'co2' && k !== 'orbit') other += PARTS[k]; }
  const sd = (2 * Math.abs(other)) / 6.15; return { F, T: (S * F) / DOUBLING, sd: (S * sd) / DOUBLING, sdF: sd };
}
/** The loop: T = S/4 (F + F_CO2) and CO2 = 280 exp(kT/280), so F_CO2 = 4kT/(280 ln 2) and T = T0/(1 − g). */
export function loop(push, S, k) { const T0 = (S * push) / DOUBLING, g = (S * k) / (280 * Math.LN2), T = T0 / (1 - g); return { T0, g, T, C: 280 * Math.exp((k * T) / 280), round: (n) => (T0 * (1 - g ** (n + 1))) / (1 - g) }; }

/* ── 8.11 ── */
/** Three-piece ramp y0 → y1 between t0 and t1 (ages, t0 older) with the least squared error. */
export function ramp(P) {
  let best = null; const n = P.length, a = new Float64Array(n + 1), b = new Float64Array(n + 1); P.forEach((p, i) => { a[i + 1] = a[i] + p[1]; b[i + 1] = b[i] + p[1] ** 2; });
  for (let i = 4; i < n - 5; i++) for (let j = i + 1; j < Math.min(n - 4, i + 16); j++) { // P runs from young to old: warm before i, cold after j
    const y1 = a[i + 1] / (i + 1), y0 = (a[n] - a[j]) / (n - j); let e = b[i + 1] - y1 ** 2 * (i + 1) + b[n] - b[j] - y0 ** 2 * (n - j); for (let k = i + 1; k < j; k++) e += (P[k][1] - y1 - ((y0 - y1) * (k - i)) / (j - i)) ** 2;
    if (!best || e < best.e) best = { e, t1: P[i][0], t0: P[j][0], y0, y1 };
  }
  return best;
}
/** Gaussian running mean of an evenly spaced series; s in steps. */
export function smooth(y, s, from = 0, to = y.length) {
  const m = Math.ceil(3 * s), n = y.length, w = new Float64Array(2 * m + 1), Y = Float64Array.from(y), out = new Float64Array(to - from); for (let i = -m; i <= m; i++) w[i + m] = Math.exp(-0.5 * (i / s) ** 2);
  for (let i = from; i < to; i++) { let a = 0, b = 0; for (let j = Math.max(0, i - m), e = Math.min(n - 1, i + m); j <= e; j++) { const q = w[j - i + m]; a += q * Y[j]; b += q; } out[i - from] = a / b; }
  return out;
}
/** The southern reservoir dTs/dt = (−Tn − Ts)/tau, exact for steps; the series runs from young to old. tau = 0 is the plain mirror image. */
export function reservoir(north, tau, h) { const out = Float64Array.from(north, (x) => -x); if (!(tau > 0)) return out; const q = Math.exp(-h / tau); let x = -mean(north.slice(-60)); for (let i = north.length - 1; i >= 0; i--) { x = x * q - north[i] * (1 - q); out[i] = x; } return out; }

export const FLOW = { delta: 1 / 6, lambda: 0.2 };
/** Two-box ocean of climate 5.8 under a slowly swinging freshwater ratio, with optional wobble. strength = −f; the wobble has a memory of 5 units; flips are counted on the salinity contrast x. */
export function ocean({ mid, swing, period, wobble, seed = 5, cycles = 3, memory = 20 }) {
  const dt = 0.04, end = cycles * period, start = stommelEquilibria(mid)[0]; let { x, y } = start, s = seed, ou = 0, S = 0, on = start.f < 0;
  const u = () => { s = (s * 1664525 + 1013904223) % 4294967296; return (s + 0.5) / 4294967296; }, q = Math.exp(-(5 * dt) / 5), a = Math.sqrt(1 - q * q), R0 = mid, path = [], flips = []; let top = -Infinity; const every = Math.max(1, Math.round(end / dt / 900)); S = -(-start.f - 0.6);
  for (let i = 0, n = Math.round(end / dt); i <= n; i++) {
    const t = i * dt; if (wobble && i % 5 === 0) ou = q * ou + wobble * a * Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
    const R = R0 + swing * Math.sin((2 * Math.PI * t) / period) + ou, k = stommelRhs(x, y, R); if (R > top) top = R; if (i % every === 0) path.push([t, R, -k.f, S]);
    x += dt * k.dx; y += dt * k.dy; S += (dt * (0.6 + k.f - S)) / memory; if (on && x > 0.35) { on = false; flips.push([t, 'off']); } else if (!on && x < 0.2) { on = true; flips.push([t, 'on']); }
  }
  return { path, flips, top };
}
