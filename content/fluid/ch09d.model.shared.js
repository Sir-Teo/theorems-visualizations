// Extra models for fluid 9.12–9.15. ch09.shared.js holds the basic shock and nozzle relations.
import * as F from './ch09.shared.js';
const { TAU, clamp, root } = F;

/* ── 9.12 Burgers' equation u_t + uu_x = νu_xx, by the Cole–Hopf formula ── */
/** Starting waves: u(x, 0) = f, its integral G, the steepest downward slope's breaking time, and where the curve lies. */
export const WAVES = {
  sine: { f: (x) => Math.sin(x), G: (x) => 1 - Math.cos(x), breaks: 1, reach: [-1, TAU + 1], from: Math.PI },
  pulse: { f: (x) => 1 / Math.cosh(x) ** 2, G: (x) => Math.tanh(x), breaks: (3 * Math.sqrt(3)) / 4, reach: [-14, 14], from: Math.atanh(1 / Math.sqrt(3)) },
};
/** Exact viscous solution at one point: a weighted average of (x − y)/t. */
export function coleHopf(wave, x, t, nu, n = 200) {
  if (t <= 0) return wave.f(x);
  const { G } = wave, w = 7.5 * Math.sqrt(2 * nu * t), a = x - 1.05 * t - w, step = (1.05 * t * 2 + 2 * w) / n, e = new Float64Array(n + 1); // |u₀| ≤ 1, so the action is lowest within t of x
  let low = Infinity, p = 0, q = 0;
  for (let i = 0; i <= n; i++) { const y = a + i * step; e[i] = ((x - y) ** 2 / (2 * t) + G(y)) / (2 * nu); if (e[i] < low) low = e[i]; }
  for (let i = 0; i <= n; i++) { const d = e[i] - low; if (d < 40) { const g = Math.exp(-d); p += g; q += g * (x - a - i * step); } }
  return q / (p * t);
}
/** Shock of the curve without viscosity, from equal areas (equal action on both sides): place, states on the two sides and starting points. Null before breaking. */
export function equalArea(wave, t) {
  if (t <= wave.breaks * 1.0005) return null;
  const X = (s) => s + t * wave.f(s), slope = (s) => (X(s + 1e-5) - X(s - 1e-5)) / 2e-5;
  let a = wave.from, b = wave.from; while (slope(a) < 0) a -= 0.02; while (slope(b) < 0) b += 0.02; // the fold lies between the two turning points
  const top = X(root(slope, a, a + 0.02)), low = X(root(slope, b - 0.02, b)), left = (x) => root((s) => X(s) - x, a - 1.2 * t - 4, a), right = (x) => root((s) => X(s) - x, b, b + 1.2 * t + 4);
  const act = (s, x) => wave.G(s) + (x - s) ** 2 / (2 * t), x = root((q) => act(left(q), q) - act(right(q), q), low + 1e-9, top - 1e-9, 50), l = left(x), r = right(x);
  return { x, l, r, ul: wave.f(l), ur: wave.f(r) };
}
/** Complementary error function times exp(z²), for z ≥ 0 (Chebyshev fit, relative error 1.2·10⁻⁷). */
export function erfcx(z) { const t = 1 / (1 + z / 2); return t * Math.exp(-1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); }
const logErfc = (z) => (z >= 0 ? Math.log(erfcx(z)) - z * z : Math.log(2 - erfcx(-z) * Math.exp(-z * z)));
/** Exact solution from a step at x = 0: u1 on the left, u2 on the right. */
export function stepWave(x, t, u1, u2, nu) {
  if (t <= 0) return x < 0 ? u1 : u2; const s = Math.sqrt(4 * nu * t), q = logErfc(-(x - u2 * t) / s) - logErfc((x - u1 * t) / s) + ((u1 - u2) * (x - ((u1 + u2) / 2) * t)) / (2 * nu);
  return u2 + (u1 - u2) / (1 + Math.exp(clamp(q, -700, 700)));
}
/** Weak shock in a monatomic gas: maximum-slope thickness in upstream mean free paths (hard-sphere definition, Prandtl number 2/3). */
export const ARGON = 4 * (4 / 3 + (5 / 3 - 1) / (2 / 3)) / (1.2766 * Math.sqrt(5 / 3));
export const shockThickness = (M) => ARGON / (M - 1 / M);
/** Distance (m) at which a loud plane tone breaks in air without losses; level in dB (rms, re 20 µPa). */
export const breakingDistance = (dB, freq = 1000, a = 343, rho = 1.204, g = 1.4) => { const u = (20e-6 * Math.SQRT2 * 10 ** (dB / 20)) / (rho * a); return (a * a) / (freq * Math.PI * (g + 1) * u); };

/* ── 9.13 Sonic boom ── */
export const NMI = 1852, FOOT = 0.3048, PSF = 47.88;
/** Standard atmosphere up to 32 km: sound speed at height z (m). */
export const isaSound = (z) => Math.sqrt(1.4 * 287.0529 * (z < 11000 ? 288.15 - 0.0065 * z : z < 20000 ? 216.65 : 216.65 + 0.001 * (z - 20000)));
export const cutoff = (h) => isaSound(0) / isaSound(h);
/** Straight rays: time after passing overhead (s) and distance of the aircraft by then (m), for a listener under the track. */
export const boomDelay = (M, h, a) => (M > 1 ? { time: (h / a) * Math.sqrt(1 - 1 / (M * M)), ahead: h * Math.sqrt(M * M - 1) } : null);
/** Half-width (m) of ground reached by the boom: rays bent by the standard atmosphere, no wind, sea-level ground. Zero below the cut-off speed. */
export function carpet(M, h, n = 400) {
  const V = M * isaSound(h), g = 1 / isaSound(0) ** 2, s2 = g - 1 / (V * V); if (s2 <= 0) return 0;
  let y = 0; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n; y += (2 * h * q) / (n * Math.sqrt(1 / isaSound(h * q * q) ** 2 - g)); } return y * Math.sqrt(s2);
}
/** Rays with |tilt| below this value (see boomRay) reach the ground; 0 if none does. */
export const landing = (M, h) => { const w = 1 / (M * isaSound(h)) ** 2; return Math.sqrt(Math.max(0, (1 / isaSound(0) ** 2 - w) / (1 / isaSound(h) ** 2 - w))); };
/** One ray seen from behind the aircraft: sideways distance and height (m). tilt from −1 to 1 runs over all downward rays; still = same sound speed everywhere. */
export function boomRay(M, h, tilt, still = false, n = 60) {
  const a0 = isaSound(h), c = (z) => (still ? a0 : isaSound(z)), V = M * a0, sy = tilt * Math.sqrt(Math.max(0, 1 / (a0 * a0) - 1 / (V * V))), k = 1 / (V * V) + sy * sy, slow = 1 / Math.sqrt(k), turns = c(0) > slow, zt = turns ? root((z) => c(z) - slow, 0, h) : 0, pts = [[0, h]];
  let y = 0; for (let i = n; i > 0; i--) { const q = (i - 0.5) / n; y += ((h - zt) * 2 * q * sy) / (n * Math.sqrt(Math.max(1e-16, 1 / c(zt + (h - zt) * q * q) ** 2 - k))); pts.push([y, zt + (h - zt) * ((i - 1) / n) ** 2]); }
  if (turns) for (let i = n - 1; i >= 0; i--) pts.push([2 * y - pts[i][0], pts[i][1]]);
  return { pts, lands: !turns, low: zt };
}
/** Pressure signature of a made-up slender aircraft of length 1, nose at y = 0. H is the integral of the near-field signature f from the tail forward. */
const BUMPS = [[1, -0.5, 0.3], [0.17, -0.07, 0.04], [0.16, -0.36, 0.05], [0.13, -0.62, 0.05], [0.2, -0.93, 0.05]]; // weight, place, width
export const SIGN = {
  f: (y) => { let s = 0; for (const [a, c, w] of BUMPS) { const z = (y - c) / w; s += ((2 * a * z) / w) * Math.exp(-z * z); } return 0.1 * s; },
  H: (y) => { let s = 0; for (const [a, c, w] of BUMPS) s -= a * Math.exp(-(((y - c) / w) ** 2)); return 0.1 * s; },
};
/** Signature after ageing s without viscosity: the starting point with least action wins (this puts every shock where equal areas do). Returns [y, value] pairs. */
export function aged(s, y0, y1, n = 420, m = 1350) {
  const out = [], a = -1.7, b = 0.7, /* the signature has died away at both ends */ Y = new Float64Array(m + 1), H = new Float64Array(m + 1); for (let j = 0; j <= m; j++) { Y[j] = a + ((b - a) * j) / m; H[j] = SIGN.H(Y[j]); }
  let from = 0; for (let i = 0; i <= n; i++) {
    const y = y0 + ((y1 - y0) * i) / n; let best = 0, at = y, j0 = from; // starting points move forward with y
    for (let j = from; j <= m; j++) { const d = y - Y[j], e = H[j] + (d * d) / (2 * s); if (e < best) { best = e; at = Y[j]; j0 = j; } } from = j0;
    if (at !== y && j0 > 0 && j0 < m) { const e = (j) => H[j] + (y - Y[j]) ** 2 / (2 * s), l = e(j0 - 1), r = e(j0 + 1), c = l - 2 * e(j0) + r; if (c > 0) at += (clamp((l - r) / (2 * c), -0.5, 0.5) * (b - a)) / m; } // place between table entries
    out.push([y, at === y ? 0 : (y - at) / s]);
  } return out;
}
/** Ageing at distance r (body lengths): the integral of dr/√r, times a constant that sets how strong the aircraft is. */
export const age = (r) => 0.12 * Math.sqrt(r);
/** Peak of the signature at distance r, and the number of shocks with a jump above the given share of it. Starting points off the lower convex hull of H(Y) + Y²/2s have run into a shock, so each long hull edge ΔY is one shock, with jump ΔY/s. */
export function fronts(r, share = 0.2, m = 4000) {
  const s = age(r), step = 2.4 / m, hull = [], edges = []; let peak = 0;
  for (let j = 0; j <= m; j++) { const Y = -1.7 + j * step, E = SIGN.H(Y) + (Y * Y) / (2 * s); let k = hull.length; while (k > 1 && (hull[k - 1][1] - hull[k - 2][1]) * (Y - hull[k - 1][0]) >= (E - hull[k - 1][1]) * (hull[k - 1][0] - hull[k - 2][0])) { hull.pop(); k--; } hull.push([Y, E]); }
  for (let i = 1; i < hull.length; i++) { const [Y, E] = hull[i - 1], d = hull[i][0] - Y, long = d > 3 * step; peak = Math.max(peak, (hull[i][1] - E) / d - (long ? Y : Y + d / 2) / s); if (long) edges.push(d / s); }
  return { peak, count: edges.filter((d) => d > share * peak).length };
}
/** At a given ageing the final N-wave has this front pressure and half-length. */
const DEEP = Math.max(...Array.from({ length: 1401 }, (_, i) => -SIGN.H(-1.2 + i / 1000)));
export const nWave = (s) => { const q = DEEP; return { peak: Math.sqrt((2 * q) / s), half: Math.sqrt(2 * q * s) }; };

/* ── 9.14 ── */
/** State behind a shock whose density ratio r is only a guess: mass and momentum are kept, energy may not be. Upstream p = ρ = 1. */
export function guess(M, r, g = 1.4) { const m = g * M * M, p = 1 + m * (1 - 1 / r), h = g / (g - 1), e1 = h + m / 2, e2 = (h * p) / r + m / (2 * r * r); return { p, r, T: p / r, u: 1 / r, m, h, energy: e2 / e1 }; }
/** Mach number of the gas behind a shock, seen by someone at rest in the gas ahead. */
export const dragged = (M, g = 1.4) => { const n = F.normalShock(M, g); return (M * (1 - 1 / n.r)) / Math.sqrt(n.T); };
/** Hugoniot curve and isentrope through (v, p) = (1, 1), v = specific volume. */
export const hugoniot = (v, g = 1.4) => ((g + 1) - (g - 1) * v) / ((g + 1) * v - (g - 1));
export const isentrope = (v, g = 1.4) => v ** -g;

/* ── 9.15 ── */
export const nozzleShape = (exit, throat = 0.4, inlet = 2.5) => (s) => (s < throat ? 1 + (inlet - 1) * (1 - Math.cos((Math.PI * (throat - s)) / throat)) / 2 : 1 + (exit - 1) * (1 - Math.cos((Math.PI * (s - throat)) / (1 - throat))) / 2);
export const prandtlMeyer = (M, g = 1.4) => { const k = Math.sqrt((g + 1) / (g - 1)), b = Math.sqrt(Math.max(0, M * M - 1)); return k * Math.atan(b / k) - Math.atan(b); };
/** First wave outside a flat nozzle whose exit Mach number is M and pressure p (÷ reservoir), into pressure back. Angles in radians. */
export function plume(M, p, back, g = 1.4) {
  const x = back / p; if (Math.abs(x - 1) < 1e-3) return { kind: 'none', turn: 0, M2: M };
  if (x > 1) { const n2 = ((g + 1) * x + g - 1) / (2 * g), wave = Math.asin(Math.min(1, Math.sqrt(n2) / M)), k = ((g - 1) * n2 + 2) / ((g + 1) * n2), turn = wave - Math.atan(k * Math.tan(wave)), u = Math.sqrt(((g - 1) * n2 + 2) / (2 * g * n2 - g + 1)); return { kind: 'shock', wave, turn, M2: u / Math.sin(wave - turn) }; }
  const M2 = Math.sqrt((2 / (g - 1)) * (back ** (-(g - 1) / g) - 1)), turn = prandtlMeyer(M2, g) - prandtlMeyer(M, g); return { kind: 'fan', turn, M2, first: Math.asin(1 / M), last: Math.asin(1 / M2) - turn };
}
/** Flow in a duct with the shock put at a chosen place, whatever the exit pressure needs. area is relative to the throat; the last station is x1. */
export function placedShock(area, x1, xs, g = 1.4) { const M = F.machOf(area(xs), true, g), n = F.normalShock(M, g), at = (x) => { if (x <= xs) { const m = F.machOf(area(x), x > 0, g); return { M: m, p: F.isentropic(m, g).p }; } const m = F.machOf(Math.max(area(x) * n.total, 1), false, g); return { M: m, p: F.isentropic(m, g).p * n.total }; }; return { M, total: n.total, exit: at(x1).p, at }; }
