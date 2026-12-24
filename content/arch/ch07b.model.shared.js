// Models for ARCH 7.4 (natural periods), 7.5 (earthquake response), 7.6 (base isolation) and 7.7 (tuned mass dampers). No drawing here.
import { SCT, DAMAGE, EL_CENTRO } from './ch07b.data.shared.js';

export const TAU = 2 * Math.PI, G0 = 9.81;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

/* ── 7.4: a stack of N equal floors on columns that only shear ── */
/** Stiffness ÷ mass of one storey (1/s²) that gives ten equal storeys a longest period of 1 s: our choice. */
export const KM = (TAU / (2 * Math.sin(Math.PI / 42))) ** 2;
/** Mode n (1, 2, …) of N floors of mass 1 on storeys of stiffness 1, the lowest storey having the share `soft` of it: {w2, shape} with the largest sway 1. */
export function shearMode(N, n, soft = 1) {
  const d = (i) => (i ? 1 : soft) + (i < N - 1 ? 1 : 0); // diagonal of the stiffness matrix; off the diagonal it is −1
  const below = (x) => { let c = 0, q = 1; for (let i = 0; i < N; i++) { q = d(i) - x - (i ? 1 / q : 0); if (Math.abs(q) < 1e-300) q = -1e-300; if (q < 0) c++; } return c; };
  let a = 0, b = 4.0001; for (let k = 0; k < 70; k++) { const m = (a + b) / 2; if (below(m) >= n) b = m; else a = m; }
  const w2 = (a + b) / 2, u = [1]; if (N > 1) u.push(d(0) - w2); for (let i = 1; i < N - 1; i++) u.push((d(i) - w2) * u[i] - u[i - 1]);
  const top = Math.max(...u.map(Math.abs)), s = Math.sign(u[N - 1]) || 1; return { w2, shape: u.map((x) => (s * x) / top) };
}
/** Period (s) of mode n of the frame; `stiff` multiplies the stiffness of every storey. */
export const framePeriod = (N, n = 1, stiff = 1, soft = 1) => TAU / Math.sqrt(KM * stiff * shearMode(N, n, soft).w2);
/** The closed form for equal storeys. */
export const frameExact = (N, n = 1, stiff = 1) => TAU / (Math.sqrt(KM * stiff) * 2 * Math.sin(((2 * n - 1) * Math.PI) / (2 * (2 * N + 1))));
/** Roots of cos x cosh x = −1: a uniform upright beam, clamped at the foot, that only bends. */
export const BETA = [1.8751040687119611, 4.694091132974174, 7.854757438237613];
/** Its period with the same mass and bending stiffness per metre at every height; ten storeys again get 1 s. */
export const wallPeriod = (N, n = 1, stiff = 1) => ((N / 10) ** 2 * (BETA[0] / BETA[n - 1]) ** 2) / Math.sqrt(stiff);
/** Its shape at the share s of the height, the top being 1. */
export function wallShape(s, n = 1) { const b = BETA[n - 1], k = (Math.cosh(b) + Math.cos(b)) / (Math.sinh(b) + Math.sin(b)), f = (x) => Math.cosh(b * x) - Math.cos(b * x) - k * (Math.sinh(b * x) - Math.sin(b * x)); return f(s) / f(1); }

/* ── 7.5, 7.6: one mass on one spring, shaken at its foot ── */
export const DT = 0.02;
export const PEAK_SCT = 0.168; // g, east-west (NBS BSS 165, Table 3.3)
/** Equal cycles of a sine, then rest: made up by us, not a record. */
export function train(n, P, tail = 8) { const m = Math.round((n * P + tail) / DT), end = n * P; return Float64Array.from({ length: m + 1 }, (_, i) => (i * DT < end ? PEAK_SCT * Math.sin((TAU * i * DT) / P) : 0)); }
export const elCentro = () => Float64Array.from([...EL_CENTRO, ...Array(Math.round(32 / DT) + 1 - EL_CENTRO.length).fill(0)]);
/** Exact step for a ground acceleration (g) that runs straight between its samples. Returns the greatest sway D (m), A = (2π/T)²·D (g), the greatest acceleration `abs` (g) felt by the mass and, if asked, both histories. */
export function respond(ag, T, z, keep = false) {
  const sub = Math.max(1, Math.ceil((24 * DT) / T)), h = DT / sub, w = TAU / T, wd = w * Math.sqrt(1 - z * z), E = Math.exp(-z * w * h), S = Math.sin(wd * h) * E, C = Math.cos(wd * h) * E, w2 = w * w, c = 2 * z * w;
  const n = ag.length, u = keep ? new Float64Array(n) : null, acc = keep ? new Float64Array(n) : null; let x = 0, v = 0, D = 0, abs = 0, at = 0;
  for (let i = 0; i < n - 1; i++) { const slope = (-(ag[i + 1] - ag[i]) * G0) / DT, B = slope / w2; for (let j = 0; j < sub; j++) { const p0 = -ag[i] * G0 + slope * j * h, A0 = (p0 - c * B) / w2, c1 = x - A0, c2 = (v - B + z * w * c1) / wd; x = c1 * C + c2 * S + A0 + B * h; v = (-z * w * c1 + wd * c2) * C + (-z * w * c2 - wd * c1) * S + B; const a = Math.abs(c * v + w2 * x) / G0; if (Math.abs(x) > D) { D = Math.abs(x); at = i * DT + (j + 1) * h; } if (a > abs) abs = a; } if (keep) { u[i + 1] = x; acc[i + 1] = -(c * v + w2 * x) / G0; } }
  return { D, A: (w2 * D) / G0, abs, at, u, acc };
}
export const peakOf = (ag) => ag.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
/** Greatest value of n full cycles at exactly the period of the mass, small damping: a(1 − e^(−2πzn)) / 2z. */
export const buildUp = (n, z, a = PEAK_SCT) => (a * (1 - Math.exp(-TAU * z * n))) / (2 * z);
/** Greatest value of the spectrum of Mexico City (SCT, read off the figure) between two periods. */
export function sctAt(T) { let i = 1; while (i < SCT.length - 1 && SCT[i][0] < T) i++; const [a, y] = SCT[i - 1], [b, z] = SCT[i]; return T >= b ? z : y + ((z - y) * (T - a)) / (b - a); }
export const sctMax = (a, b) => { const last = SCT.at(-1)[0], lo = Math.min(a, last), hi = Math.min(b, last); return Math.max(sctAt(lo), sctAt(hi), ...SCT.filter(([t]) => t > lo && t < hi).map((p) => p[1])); };
/** The five height classes of the damage table: periods before and after softening, greatest spectral value met on the way. OPEN is our upper end for "more than 12 storeys". */
export const OPEN = 20;
export const classes = (perStorey, longer) => DAMAGE.map(([lo, hi, share]) => { const top = hi ?? OPEN, a = lo * perStorey, b = top * perStorey, c = b * longer; return { lo, hi, share, a, b, c, met: sctMax(a, c), before: sctMax(a, b) }; });
/** Sway at the top of a soft layer (thickness h m, wave speed c m/s, damping x) ÷ sway of the rigid ground under it, for shaking of period T: complex [re, im]; s = share of the height. */
export function layer(T, h, c, x, s = 1) { // cos(k h s) in height z from the foot: cos(k(h − z)) / cos(k h), k = (2π/T) / (c √(1 + 2ix))
  const m = (1 + 4 * x * x) ** 0.25, ph = Math.atan(2 * x) / 2, k = (TAU / T / c) * h / m, kr = k * Math.cos(ph), ki = -k * Math.sin(ph), cs = (r, i) => [Math.cos(r) * Math.cosh(i), -Math.sin(r) * Math.sinh(i)], [a, b] = cs(kr * (1 - s), ki * (1 - s)), [p, q] = cs(kr, ki), d = p * p + q * q;
  return [(a * p + b * q) / d, (b * p - a * q) / d];
}
/** Steady shaking of a block on springs and a damper: movement of the block ÷ movement of the ground, complex; r = own period ÷ period of the shaking. */
export function passed(r, z) { const a = 1 - r * r, b = 2 * z * r, d = a * a + b * b; return [(a + b * b) / d, (b * a - b) / d]; }
export const size = ([a, b]) => Math.hypot(a, b);

/* ── 7.7: a small mass on a spring and a damper, fixed to a big one ── */
/** Good settings for a small device by the classical formulas (building without damping, steady push): tuning and the damper's own damping. */
export const tuned = (mu) => ({ f: 1 / (1 + mu), z: Math.sqrt((3 * mu) / (8 * (1 + mu))) });
/** Steady push of frequency g (building alone = 1): sway of the building and of the device, both ÷ the sway under the same push at rest, complex. zb, z: damping of building and device, each by its own frequency; f: frequency of the device ÷ that of the building. */
export function absorber(g, mu, f, zb, z) {
  const k = mu * f * f, c = 2 * z * mu * f * g, ar = 1 - g * g + k, ai = 2 * zb * g + c, er = k - mu * g * g, dr = ar * er - ai * c - (k * k - c * c), di = ar * c + ai * er - 2 * k * c, d = dr * dr + di * di;
  return { x: [(er * dr + c * di) / d, (c * dr - er * di) / d], y: [(k * dr + c * di) / d, (c * dr - k * di) / d] };
}
export const alone = (g, zb) => 1 / Math.hypot(1 - g * g, 2 * zb * g);
/** The two frequencies at which the pair would swing without any damping. */
export const splits = (mu, f) => { const s = 1 + f * f * (1 + mu), r = Math.sqrt(s * s - 4 * f * f); return [Math.sqrt((s - r) / 2), Math.sqrt((s + r) / 2)]; };
/** Greatest steady sway of the building over all frequencies: {g, x}; x is Infinity if nothing in the pair takes energy out. */
export function worst(mu, f, zb, z) {
  if (zb === 0 && z === 0) return { g: splits(mu, f)[0], x: Infinity }; const F = (g) => size(absorber(g, mu, f, zb, z).x); let best = { g: 0, x: 1 };
  const N = 700, X = (i) => 0.3 + (1.7 * i) / N, v = seq(0, N, N, (i) => F(X(i))); const near = [...splits(mu, f)].map((s) => [s - 0.004, s + 0.004]); for (let i = 1; i < N; i++) if (v[i] >= v[i - 1] && v[i] >= v[i + 1]) near.push([X(i - 1), X(i + 1)]);
  for (let [a, b] of near) { for (let k = 0; k < 45; k++) { const p = a + 0.382 * (b - a), q = a + 0.618 * (b - a); if (F(p) > F(q)) b = q; else a = p; } const g = (a + b) / 2, x = F(g); if (x > best.x) best = { g, x }; } return best;
}
/** The two points through which every curve of an undamped building passes, whatever the piston: {g, x}. */
export function fixedPoints(mu, f) { const a = 1 + mu / 2, b = -(1 + f * f * (1 + mu)), c = f * f, r = Math.sqrt(Math.max(0, b * b - 4 * a * c)); return [(-b - r) / (2 * a), (-b + r) / (2 * a)].map((g2) => { const g = Math.sqrt(g2); return { g, x: size(absorber(g, mu, f, 0, 5000).x) }; }); }
/** Movement in time, clock in periods of the building alone. `kick`: a start speed that would swing the bare, undamped building to 1. `steady`: a push at the building's own frequency, sway counted in units of the sway under the same push at rest. */
export function history(load, mu, f, zb, z, end = 40, per = 80) {
  const h = TAU / per, n = end * per, x = new Float64Array(n + 1), y = new Float64Array(n + 1), k = mu * f * f, c = 2 * z * mu * f, on = mu > 0; let s = [0, load === 'kick' ? 1 : 0, 0, 0];
  const F = (t, [a, u, b, w]) => { const P = on ? k * (b - a) + c * (w - u) : 0; return [u, (load === 'kick' ? 0 : Math.sin(t)) - a - 2 * zb * u + P, w, on ? -P / mu : 0]; }, add = (p, q, e) => p.map((v, i) => v + e * q[i]);
  for (let i = 0; i < n; i++) { const t = i * h, a = F(t, s), b = F(t + h / 2, add(s, a, h / 2)), d = F(t + h / 2, add(s, b, h / 2)), e = F(t + h, add(s, d, h)); s = s.map((v, j) => v + (h / 6) * (a[j] + 2 * b[j] + 2 * d[j] + e[j])); x[i + 1] = s[0]; y[i + 1] = s[2] - s[0]; }
  return { x, y, per, end };
}
/** Largest |value| in each half period: [middle in periods, value]. */
export function envelope(a, per) { const m = per / 2, out = []; for (let i = 0; i + m < a.length; i += m) { let top = 0; for (let j = i; j <= i + m; j++) top = Math.max(top, Math.abs(a[j])); out.push([(i + m / 2) / per, top]); } return out; }
/** Ten equal storeys (each way of swinging with damping zb) with a device on the roof, steady push at the roof. Frequencies in units of the lowest one of the bare tower. share: mass of the device ÷ mass of the tower. aim: the mode it is tuned to. */
export function tower(zb = 0.01, N = 10) {
  const modes = Array.from({ length: N }, (_, i) => shearMode(N, i + 1)), w1 = modes[0].w2, M = modes.map(({ w2, shape }) => { const p = shape.map((u) => u / shape[N - 1]); return { w: Math.sqrt(w2 / w1), p, m: p.reduce((s, u) => s + u * u, 0) / N }; }); // m: moving mass of the mode ÷ mass of the tower, roof sway 1
  const still = M.reduce((s, q) => s + 1 / (q.m * q.w * q.w), 0);
  const set = (share, aim) => { const q = M[aim - 1], t = tuned(share / q.m); return { share, w: q.w * t.f, z: t.z, mu: share / q.m }; };
  const roof = (g) => M.reduce((s, q) => { const a = q.w * q.w - g * g, b = 2 * zb * q.w * g, d = q.m * (a * a + b * b); return [s[0] + a / d, s[1] - b / d]; }, [0, 0]);
  /** Pull of the device on the roof ÷ roof sway. */
  const pull = (g, o) => { const k = o.w * o.w, c = 2 * o.z * o.w * g, a = k - g * g, d = a * a + c * c, f = o.share * g * g; return [(f * (k * a + c * c)) / d, (f * (c * a - k * c)) / d]; };
  /** Roof sway ÷ roof sway under the same push at rest. */
  const sway = (g, o) => { const a = roof(g); if (!o) return [a[0] / still, a[1] / still]; const p = pull(g, o), r = 1 - (a[0] * p[0] - a[1] * p[1]), i = -(a[0] * p[1] + a[1] * p[0]), d = r * r + i * i; return [(a[0] * r + a[1] * i) / d / still, (a[1] * r - a[0] * i) / d / still]; };
  /** Movement of every floor from the ground up, and of the device (last), in the same units; complex. */
  const floors = (g, o) => { const H = Array.from({ length: N }, (_, j) => M.reduce((s, q) => { const a = q.w * q.w - g * g, b = 2 * zb * q.w * g, d = q.m * (a * a + b * b); return [s[0] + (q.p[j] * a) / d, s[1] - (q.p[j] * b) / d]; }, [0, 0])), x = sway(g, o), p = o ? pull(g, o) : [0, 0], net = [1 / still + p[0] * x[0] - p[1] * x[1], p[0] * x[1] + p[1] * x[0]], out = H.map(([a, b]) => [a * net[0] - b * net[1], a * net[1] + b * net[0]]); if (o) { const k = o.w * o.w, c = 2 * o.z * o.w * g, a = k - g * g, d = a * a + c * c, r = [(k * a + c * c) / d, (c * a - k * c) / d]; out.push([r[0] * x[0] - r[1] * x[1], r[0] * x[1] + r[1] * x[0]]); } return out; };
  const top = (o, lo, hi) => { let b = 0, at = lo; for (let i = 0; i <= 1500; i++) { const g = lo + ((hi - lo) * i) / 1500, x = size(sway(g, o)); if (x > b) { b = x; at = g; } } for (const q of M) if (q.w > lo && q.w < hi) { const x = size(sway(q.w, o)); if (x > b) { b = x; at = q.w; } } return { x: b, g: at }; };
  return { M, still, set, sway, floors, top };
}
