// Models for GEOL 8.7 to 8.9: rays and Love waves in a round Earth, elasticity of mantle minerals, phase boundaries.
import { MINERALS, PREM } from './ch08c.data.shared.js';

export const R = 6371, RAD = Math.PI / 180, TAU = 2 * Math.PI, GAS = 8.314462618;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
/** Straight line between rows [x, y…]; at a jump the row that belongs to the side asked for. */
export function look(rows, x, k = 1, below = false) { let i = 1; while (i < rows.length - 1 && (below ? rows[i][0] <= x : rows[i][0] < x)) i++; const a = rows[i - 1], b = rows[i], w = b[0] === a[0] ? 1 : clamp((x - a[0]) / (b[0] - a[0]), 0, 1); return a[k] + w * (b[k] - a[k]); }

/* ── 8.7: rays of S waves ── */
/** The reader's mantle: 4.50 km/s at the surface, 4.60 at the top and at the bottom of the zone, slowest in the middle; below that the test profile of the page. */
export const ZONE = { surface: 4.5, lid: 4.6 };
export const slowZone = (top, bottom, drop) => [[0, ZONE.surface], [top, ZONE.lid], [(top + bottom) / 2, ZONE.lid * (1 - drop / 100)], [bottom, ZONE.lid], [410, 4.87], [660, 5.2], [1500, 6.7]];
/** PREM's S speeds; and old Pacific floor (Takeo et al. 2018, about 4.65 to 60 km, 4.4 or 4.5 from 80 to 150 km), joined by us to PREM from 220 km. */
export const premS = () => PREM.filter((r) => r[0] <= 1571).map((r) => [r[0], r[2]]);
export const pacific = (low) => [[0, 4.65], [60, 4.65], [80, low], [150, low], [220, 4.64391], ...premS().filter((r) => r[0] > 220)];
/** Shells about 2 km thick; in each the speed is a·r^b, so that angle and time have closed forms. eta = r/v in seconds per radian. */
export function shells(rows, step = 2) {
  const out = []; for (let i = 1; i < rows.length; i++) { const [z0, v0] = rows[i - 1], [z1, v1] = rows[i]; if (z1 === z0) continue; const n = Math.ceil((z1 - z0) / step - 1e-9); for (let j = 0; j < n; j++) { const a = z0 + ((z1 - z0) * j) / n, b = z0 + ((z1 - z0) * (j + 1)) / n, va = v0 + ((v1 - v0) * j) / n, vb = v0 + ((v1 - v0) * (j + 1)) / n, r0 = R - a, r1 = R - b; out.push({ z0: a, z1: b, r0, r1, e0: r0 / va, e1: r1 / vb, log: Math.log(r0 / r1) }); } } return out;
}
/** Down-going half of a ray with parameter p (s/rad): total distance in degrees, time in s, turning depth. Pass a list to keep the path of the half ray. */
export function trace(S, p, path = null) {
  if (p > S[0].e0) return null; let d = 0, t = 0; path?.push([0, 0]);
  for (const s of S) {
    if (s.e0 < p) return { deg: (2 * d) / RAD, t: 2 * t, z: s.z0, echo: true }; // the jump above this shell is too fast: total reflection
    const c = Math.log(s.e0 / s.e1) / s.log, q0 = Math.sqrt(Math.max(0, s.e0 * s.e0 - p * p)); // eta ~ r^c
    if (s.e1 <= p) { d += Math.acos(Math.min(1, p / s.e0)) / c; t += q0 / c; const z = R - s.r0 * (p / s.e0) ** (1 / c); path?.push([d / RAD, z]); return { deg: (2 * d) / RAD, t: 2 * t, z, echo: false }; }
    const q1 = Math.sqrt(s.e1 * s.e1 - p * p);
    if (Math.abs(c) < 1e-5) { d += (p * s.log) / q0; t += (s.e0 * s.e0 * s.log) / q0; } else { d += (Math.acos(p / s.e0) - Math.acos(p / s.e1)) / c; t += (q0 - q1) / c; }
    path?.push([d / RAD, s.z1]);
  } return null;
}
/** Depths where no ray can turn: there r/v is above its smallest value higher up. Also the steepest fall of speed, in m/s per km, with v/r at that depth. */
export function closed(S) { let low = Infinity, from = null; const bands = []; let last = 0; for (const s of S) { if (s.e0 >= low && s.e1 >= low) { from ??= s.z0; } else if (s.e1 < low) { if (from !== null) { const z = s.e0 > low ? s.z0 + ((s.z1 - s.z0) * (s.e0 - low)) / (s.e0 - s.e1) : s.z0; bands.push([from, z, low]); from = null; } } low = Math.min(low, s.e0, s.e1); last = s.z1; } if (from !== null) bands.push([from, last, low]); return bands; }
export function steepest(rows, to = 410) { let best = { fall: 0, limit: (1000 * rows[0][1]) / R, z: 0 }; for (let i = 1; i < rows.length; i++) { const [a, v] = rows[i - 1], [b, w] = rows[i]; if (b === a || b > to) continue; const fall = (1000 * (v - w)) / (b - a), limit = (1000 * v) / (R - a); if (fall / limit > best.fall / best.limit) best = { fall, limit, z: a }; } return best; }
/** Every ray that turns above `deep` km, as branches [deg, t, z, p, echo] ordered by falling p; a new branch starts below each closed band. Rays are taken evenly in turning depth. */
export function fan(S, deep = 900, step = 3) {
  const bands = closed(S), rows = [[]], put = (p) => { const q = trace(S, p); if (q && q.z <= deep + 1) rows[rows.length - 1].push([q.deg, q.t, q.z, p, q.echo]); }; let low = Infinity, seen = 0;
  for (let i = 0; i < S.length && S[i].z0 < deep; i++) { const s = S[i];
    if (low < Infinity && s.e0 < low - 1e-9) for (let k = 1; k <= 24; k++) put(low + ((s.e0 - low) * k) / 25); // echoes from a jump
    low = Math.min(low, s.e0); if (s.e1 >= low) continue;
    if (bands[seen] && s.z1 > bands[seen][1] - 1e-9) { seen++; rows.push([]); for (let k = 9; k >= 2; k--) put(low * (1 - 10 ** -k)); }
    const n = Math.max(1, Math.round((s.z1 - s.z0) / step)); for (let k = 1; k <= n; k++) { const p = low + ((s.e1 - low) * k) / n; put(p); } low = s.e1; }
  return { rows, bands };
}
/** Distances up to `far` degrees that no ray of the fan reaches: the gap behind the branch that ends at a closed band. */
export function gapOf(F) { if (!F.bands.length || F.rows.length < 2) return null; const upper = Math.max(...F.rows[0].map((q) => q[0])), lower = Math.min(...F.rows.slice(1).flat().map((q) => q[0])); return { from: upper, to: lower, open: lower > upper }; }

/* ── 8.7: Love waves of the same Earth ── */
/** Stress left at the surface of a round Earth for waves of angular order l at w rad/s, with the motion on the way. Below `deep` the ground is held fixed. */
function swing(M, w, l, keep = null) {
  let u = 0, s = 1; const a = (l - 1) * (l + 2); let crossed = 0;
  for (let i = 0; i < M.length; i++) { const { r, h, mu, rho } = M[i], du = (u1, s1, q) => u1 / q + s1 / mu, ds = (u1, s1, q) => ((mu * a) / (q * q) - rho * w * w) * u1 - (3 * s1) / q; const k1 = du(u, s, r), m1 = ds(u, s, r), k2 = du(u + (h * k1) / 2, s + (h * m1) / 2, r + h / 2), m2 = ds(u + (h * k1) / 2, s + (h * m1) / 2, r + h / 2), k3 = du(u + (h * k2) / 2, s + (h * m2) / 2, r + h / 2), m3 = ds(u + (h * k2) / 2, s + (h * m2) / 2, r + h / 2), k4 = du(u + h * k3, s + h * m3, r + h), m4 = ds(u + h * k3, s + h * m3, r + h); const v = u + (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6; s += (h * (m1 + 2 * m2 + 2 * m3 + m4)) / 6; if (i && u * v < 0) crossed++; u = v; const big = Math.abs(u); if (big > 1e30) { u /= big; s /= big; if (keep) keep.forEach((q) => { q[1] /= big; }); } keep?.push([R - r - h, u]); }
  return { s, crossed };
}
/** Layers of h km from `deep` upward; density from PREM below the Moho (3.38 above that: no crust). Units km, km/s, g/cm³. */
export function column(rows, h = 5, deep = 1200) { const M = []; for (let i = Math.round(deep / h); i > 0; i--) { const z = (i - 0.5) * h, v = look(rows, z), rho = z < 30 ? 3.38 : look(PREM, z, 3); M.push({ r: R - i * h, h, mu: rho * v * v, rho }); } return M; }
/** Phase speed (km/s) of the fundamental Love wave of period T (s): the largest l for which the surface is free. */
export function love(M, T) { const w = TAU / T; let a = (w * R) / 7.5, b = (w * R) / 3.6; // s changes sign once between: many nodes at small l
  for (let i = 0; i < 40; i++) { const l = (a + b) / 2, q = swing(M, w, l); if (q.crossed || q.s < 0) a = l; else b = l; } const l = (a + b) / 2; return { c: (w * R) / (l + 0.5), l }; }
export function loveShape(M, T, l) { const k = []; swing(M, TAU / T, l, k); const top = k[k.length - 1][1]; return k.map(([z, u]) => [z, u / top]); }

/* ── Minerals at pressure and temperature: Stixrude and Lithgow-Bertelloni (2005) ── */
const MASS = [24.305, 55.845, 28.0855, 15.9994, 26.9815, 40.078];
export const mass = (m) => m.atoms.reduce((s, n, i) => s + n * MASS[i], 0), count = (m) => m.atoms.reduce((s, n) => s + n, 0), meanMass = (m) => mass(m) / count(m);
/** Debye integral D(x) = 3/x³ ∫₀ˣ t³/(eᵗ−1) dt. */
const debye = (x) => { let s = 0; const n = 24; for (let i = 0; i <= n; i++) { const t = (x * i) / n, f = t < 1e-9 ? 0 : t ** 3 / Math.expm1(t); s += f * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); } return (3 / x ** 3) * ((s * x) / n / 3); };
const heat = (n, T, th) => { const x = th / T, D = debye(x); return { U: 3 * n * GAS * T * D, C: 3 * n * GAS * (4 * D - (3 * x) / Math.expm1(x)) }; };
function state(m, f, T) {
  const n = count(m), x = 1 + 2 * f, A = 6 * m.gamma, B = -12 * m.gamma + 36 * m.gamma ** 2 - 18 * m.q * m.gamma, ratio = 1 + A * f + 0.5 * B * f * f, th = m.theta * Math.sqrt(ratio), V = m.V / x ** 1.5, g = (x * (A + B * f)) / (6 * ratio), hot = heat(n, T, th), cold = heat(n, 300, th), dU = (hot.U - cold.U) / V / 1000, dCT = (hot.C * T - cold.C * 300) / V / 1000; // GPa
  return { x, V, g, ratio, dU, dCT, hot, B, P: 3 * m.K * f * x ** 2.5 * (1 + 1.5 * (m.K1 - 4) * f) + g * dU };
}
/** Density (g/cm³), adiabatic bulk modulus and shear modulus (GPa), volume (cm³/mol) at P GPa and T K. */
export function mineral(m, P, T = 300) {
  let a = -0.06, b = 0.2; for (let i = 0; i < 32; i++) { const f = (a + b) / 2; if (state(m, f, T).P < P) a = f; else b = f; } const f = (a + b) / 2, s = state(m, f, T), k = 3 * m.K;
  const q = (18 * s.g - 6 - (0.5 * s.x * s.x * s.B) / s.ratio / s.g) / 9, eta = -s.g + (s.x * s.x * (m.gamma + m.eta)) / s.ratio;
  const KT = s.x ** 2.5 * (m.K + (k * m.K1 - 5 * m.K) * f + 13.5 * (m.K * m.K1 - 4 * m.K) * f * f) + (s.g + 1 - q) * s.g * s.dU - s.g ** 2 * s.dCT, K = KT + (s.g ** 2 * s.hot.C * T) / s.V / 1000;
  const G = s.x ** 2.5 * (m.G + (k * m.G1 - 5 * m.G) * f + (6 * m.K * m.G1 - 24 * m.K - 14 * m.G + 4.5 * m.K * m.K1) * f * f) - eta * s.dU;
  return { rho: mass(m) / s.V, K, G, V: s.V, alpha: (s.g * s.hot.C) / (KT * 1000 * s.V) };
}
export const speeds = ({ rho, K, G }) => ({ p: Math.sqrt((K + (4 / 3) * G) / rho), s: Math.sqrt(G / rho), bulk: Math.sqrt(K / rho) });
/** Mean of the Voigt and Reuss averages; parts: [volume share, state]. */
export function mix(parts) { const total = parts.reduce((s, q) => s + q[0], 0), w = parts.map((q) => [q[0] / total, q[1]]), hill = (k) => (w.reduce((s, [x, q]) => s + x * q[k], 0) + 1 / w.reduce((s, [x, q]) => s + x / q[k], 0)) / 2; return { rho: w.reduce((s, [x, q]) => s + x * q.rho, 0), K: hill('K'), G: hill('G') }; }

/* ── Pressure in PREM (GPa) ── */
const PRESSURE = (() => { const G = 6.6743e-11, out = [[0, 0]]; let m = 5.9722e24, p = 0; for (let z = 0; z < 1500; z += 5) { const rho = look(PREM, z + 2.5, 3) * 1000, r = (R - z - 2.5) * 1000; m -= 4 * Math.PI * r * r * rho * 2500; p += (rho * G * m * 5000) / (r * r) / 1e9; m -= 4 * Math.PI * r * r * rho * 2500; out.push([z + 5, p]); } return out; })();
export const pressure = (z) => look(PRESSURE, z);

/* ── 8.7: heat against pressure under a cooling sea floor ── */
const erf = (x) => { const t = 1 / (1 + 0.5 * x), y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return 1 - y; };
/** The mantle of 8.7 and 8.9: 1600 K if brought to the surface, warmer by 0.45 K per km of depth. */
export const HOT = { top: 1600, rise: 0.45, sea: 273 }; export const adiabat = (z, top = HOT.top) => top + HOT.rise * z;
/** Half-space cooling (4.3): kappa = 1e-6 m²/s, age in million years. */
export const seaT = (z, age) => HOT.sea + (adiabat(z) - HOT.sea) * erf((z * 1000) / (2 * Math.sqrt(1e-6 * age * 3.15576e13)));
export const CREEP = { E: 500e3 }; // J/mol, the value of 6.7
/** Rows [depth, T, S speed of forsterite, log10 of stiffness against creep relative to the softest depth] to 400 km, every 5 km. */
export function floor(age, volume) { const rows = seq(5, 400, 79, (z) => { const T = seaT(z, age), P = pressure(z), v = speeds(mineral(MINERALS.forsterite, P, T)).s; return [z, T, v, ((CREEP.E + P * volume * 1000) / (GAS * T)) * Math.LOG10E]; }), least = Math.min(...rows.map((q) => q[3])); rows.forEach((q) => { q[3] -= least; }); return rows; }
/** What the rows show: the slowest depth, how much slower than the fastest depth above, and the depths softer than ten times the least. */
export function readFloor(rows) { let k = 1; while (k < rows.length - 1 && rows[k + 1][2] < rows[k][2]) k++; const top = rows[0], low = rows[k], weak = rows.filter((q) => q[3] <= 1), soft = rows.reduce((a, b) => (b[3] < a[3] ? b : a)); let fall = 0; for (let i = 1; i <= k; i++) fall = Math.max(fall, (1000 * (rows[i - 1][2] - rows[i][2])) / (rows[i][0] - rows[i - 1][0])); const back = rows.slice(k).find((q) => q[2] > low[2] * 1.01), front = rows.find((q) => q[2] <= low[2] * 1.01); return { top, low, front: front[0], drop: 100 * (1 - low[2] / top[2]), fall, back: back ? back[0] : null, weak: [weak[0][0], weak[weak.length - 1][0]], open: weak[weak.length - 1][0] >= 400, soft: soft[0] }; }

/* ── 8.8 ── */
export function fitLine(pts) { const n = pts.length, mx = pts.reduce((s, q) => s + q[0], 0) / n, my = pts.reduce((s, q) => s + q[1], 0) / n; let xx = 0, xy = 0, yy = 0; for (const [x, y] of pts) { xx += (x - mx) ** 2; xy += (x - mx) * (y - my); yy += (y - my) ** 2; } const b = xy / xx, a = my - b * mx; return { n, a, b, r: xy / Math.sqrt(xx * yy), rms: Math.sqrt(Math.max(0, yy - b * xy) / n), at: (x) => a + b * x }; }
/** Least squares of v = a + b·rho + c·m. */
export function fitPlane(pts) { const n = pts.length, mean = [0, 1, 2].map((k) => pts.reduce((s, q) => s + q[k], 0) / n), S = (i, j) => pts.reduce((s, q) => s + (q[i] - mean[i]) * (q[j] - mean[j]), 0), xx = S(0, 0), zz = S(2, 2), xz = S(0, 2), xy = S(0, 1), zy = S(2, 1), det = xx * zz - xz * xz, b = (xy * zz - zy * xz) / det, c = (zy * xx - xy * xz) / det, a = mean[1] - b * mean[0] - c * mean[2], at = (x, m) => a + b * x + c * m; return { a, b, c, at, rms: Math.sqrt(pts.reduce((s, q) => s + (q[1] - at(q[0], q[2])) ** 2, 0) / n) }; }
/** The 19 minerals at 300 K and no pressure, computed from the table. */
export const SOLIDS = Object.entries(MINERALS).map(([key, m]) => { const q = mineral(m, 0), v = speeds(q); return { key, name: m.name, m: meanMass(m), rho: q.rho, p: v.p, bulk: v.bulk }; });
/** Olivine with a share x of iron: every number of the table taken in proportion between forsterite and fayalite. */
export function olivine(x) { const a = MINERALS.forsterite, b = MINERALS.fayalite, w = (k) => a[k] + x * (b[k] - a[k]); return { name: 'olivine', atoms: a.atoms.map((n, i) => n + x * (b.atoms[i] - n)), ...Object.fromEntries(['V', 'K', 'K1', 'theta', 'gamma', 'q', 'G', 'G1', 'eta'].map((k) => [k, w(k)])) }; }
export const squeezed = (m, P) => { const q = mineral(m, P); return { rho: q.rho, m: meanMass(m), p: speeds(q).p, P }; };
/** Pressure (GPa) at which iron-free olivine reaches the density rho, up to 5.2 g/cm³ (165 GPa; pure fayalite at 25 GPa needs 149). */
export function pressureFor(rho) { let a = 0, b = 165; for (let i = 0; i < 40; i++) { const P = (a + b) / 2; if (mineral(MINERALS.forsterite, P).rho < rho) a = P; else b = P; } return (a + b) / 2; }
export const bulkRows = (from, to) => PREM.filter((q) => q[0] >= from && q[0] <= to).map((q) => [q[3], Math.sqrt(q[1] ** 2 - (4 / 3) * q[2] ** 2), q[0]]);

/* ── 8.9 ── */
/** Mean depths of the caps (km), and km per GPa there. */
export const EDGE = { z4: 418, z6: 659, k4: 27.6, k6: 23.8 };
/** Pressure (GPa) by which the ringwoodite breakdown and the akimotoite reaction lie above the first one in ordinary mantle; slopes of Chanyshev et al. (2022), joined by us with straight changes between them. */
const area = (T, knots) => { let s = 0; for (let i = 0; i < knots.length; i++) { const [a, g] = knots[i], [b, h] = knots[i + 1] ?? [Infinity, g]; const to = Math.min(T, b); if (to <= a) break; const end = b === Infinity ? g : g + ((h - g) * (to - a)) / (b - a); s += ((g + end) / 2) * (to - a); } return s / 1000; };
const SPINEL = [[0, -0.1], [1700, -0.1], [2000, -0.9]], AKI = [[0, -8.1], [1300, -8.1], [1600, -3.2]];
export const CROSS = 1260;
const T6 = adiabat(EDGE.z6), T4 = adiabat(EDGE.z4);
export const spinel = (T) => area(T, SPINEL) - area(T6, SPINEL), aki = (T) => area(T, AKI) - area(CROSS, AKI) + spinel(CROSS);
/** Depth (km) of each boundary at temperature T; law: a number (one slope in MPa/K) or 'two' (the two reactions of 2022). */
export const edge4 = (T, slope) => EDGE.z4 + ((slope * (T - T4)) / 1000) * EDGE.k4;
export const edge6 = (T, law) => EDGE.z6 + EDGE.k6 * (law === 'two' ? spinel(T) : (law * (T - T6)) / 1000);
export const edgeA = (T) => EDGE.z6 + EDGE.k6 * aki(T); // akimotoite to bridgmanite; matters only where it is the deeper one
/** Which minerals: 0 olivine, 1 its two denser forms, 2 bridgmanite and ferropericlase, 3 akimotoite and periclase. */
export function phase(z, T, slope, law) { if (z < edge4(T, slope)) return 0; if (z < edge6(T, law)) return 1; return law === 'two' && T < CROSS && z < edgeA(T) ? 3 : 2; }
/** A cold sheet sinking at 50°, or a hot column (dT > 0): temperature at x, z (km). Gaussian across, 45 km half-width, the same strength at every depth. */
export const DIP = 50, WIDE = 45;
export function field(x, z, dT) { const d = dT <= 0 ? (x - (z - 300) / Math.tan(DIP * RAD) - 130) * Math.sin(DIP * RAD) : x - 400; return adiabat(z) + dT * Math.exp(-((d / WIDE) ** 2)); }
/** Every depth at which the column x crosses a boundary: that of olivine, the last one into bridgmanite, the end of ringwoodite, and (where a warm roof lies over the cold core) the one from bridgmanite down into akimotoite. */
export function crossings(x, dT, slope, law) { let a = null, b = null, c = null, e = null, was = phase(300, field(x, 300, dT), slope, law); for (let z = 301; z <= 850; z++) { const now = phase(z, field(x, z, dT), slope, law); if (now !== was) { if (was === 0) a = z - 0.5; if (was === 1 || (was === 0 && now !== 1)) c ??= z - 0.5; if (was === 2 && now === 3) e ??= z - 0.5; if (now === 2) b = z - 0.5; } was = now; } return [a, b, c, e]; }
/** Per cent jumps [density, P, S], as difference over mean, when olivine is a share x of the volume and the rest is pyrope garnet that does not change. */
const jumpOf = (u, w) => { const a = speeds(u), b = speeds(w), j = (p, q) => (200 * (q - p)) / (p + q); return [j(u.rho, w.rho), j(a.p, b.p), j(a.s, b.s)]; };
export function deep(top = HOT.top) { const M4 = pressure(410), M6 = pressure(660), t4 = adiabat(410, top), t6 = adiabat(660, top), at = (k, P, T) => mineral(MINERALS[k], P, T), low = at('bridgmanite', M6, t6), fp = at('periclase', M6, t6); return { four: [at('forsterite', M4, t4), at('wadsleyite', M4, t4), at('pyrope', M4, t4)], six: [at('ringwoodite', M6, t6), mix([[low.V, low], [fp.V, fp]]), at('pyrope', M6, t6)] }; }
export function jumps(x, [u, w, rest]) { const grown = (x * u.rho) / w.rho; return jumpOf(mix([[x, u], [1 - x, rest]]), mix([[grown, w], [1 - x, rest]])); } // the same mass takes less room afterwards
/** The rock on its way down the adiabat: states of its parts every 10 km, computed once. The mass shares stay as they are at 300 km. */
let path = null;
export function descent() {
  if (path) return path; const at = (k, z) => mineral(MINERALS[k], pressure(z), adiabat(z)), rows = [], F = at('forsterite', 300).rho, P = at('pyrope', 300).rho, put = (z, names) => { const q = names.map((k) => at(k, z)); rows.push({ z, own: q.length > 1 ? mix(q.map((s) => [s.V, s])) : q[0], rest: at('pyrope', z) }); };
  const run = (a, b, names) => { put(a, names); for (let z = Math.ceil(a / 10 + 0.01) * 10; z < b; z += 10) put(z, names); put(b, names); }; run(200, EDGE.z4, ['forsterite']); run(EDGE.z4, 520, ['wadsleyite']); run(520, EDGE.z6, ['ringwoodite']); run(EDGE.z6, 850, ['bridgmanite', 'periclase']); return (path = { rows, F, P });
}
/** Rows [depth, density, P, S] for a rock with the volume share x of olivine at 300 km. */
export function descend(x) { const { rows, F, P } = descent(); return rows.map(({ z, own, rest }) => { const r = mix([[(x * F) / own.rho, own], [((1 - x) * P) / rest.rho, rest]]), v = speeds(r); return [z, r.rho, v.p, v.s]; }); }
/** What the law predicts for the caps: spread of temperature sT (K), a common error of depth c (km), and single errors e4, e6 (km). */
export function cloud(sT, c, g4, g6, single) { const a = (g4 * EDGE.k4) / 1000, b = (g6 * EDGE.k6) / 1000, [e4, e6] = single ? [6.8, 7.7] : [0, 0], s4 = Math.sqrt((a * sT) ** 2 + c * c + e4 * e4), s6 = Math.sqrt((b * sT) ** 2 + c * c + e6 * e6), cov = a * b * sT * sT + c * c; return { a, b, s4, s6, r: s4 * s6 > 1e-12 ? cov / (s4 * s6) : null, thick: Math.sqrt(((a - b) * sT) ** 2 + e4 * e4 + e6 * e6), heat: Math.abs(a - b) * sT }; }
