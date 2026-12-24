// Models for EM 8.1, 8.2, 8.3 and 8.7: averages over small current loops, orbits in a growing field, charges in a box, moments kicked by heat, straight-line laws.
export const MU0 = 1.25663706127e-6, MUB = 9.2740100657e-24, KB = 1.380649e-23, NAV = 6.02214076e23, QE = 1.602176634e-19, ME = 9.1093837139e-31, A0 = 5.29177210544e-11, TAU = 2 * Math.PI;
export const OE = 1000 / (4 * Math.PI); // 1 oersted in A/m
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/** Small seeded generator (mulberry32). */
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 8.1 a sheet of loops ── */
export const CELL = 0.25, NX = 160, NY = 80, LOOP = 0.35; // nm; cells across and up; radius of a loop in cells
export const M0 = MUB / (CELL * 1e-9) ** 3 / 1000; // kA/m: one Bohr magneton per cell
const H = (t) => 0.5 * (t * Math.sqrt(Math.max(0, 1 - t * t)) + Math.asin(clamp(t, -1, 1))), left = (x) => (x <= -1 ? 0 : x >= 1 ? Math.PI : 2 * H(x) + Math.PI / 2);
/** Area of the unit disc in the quarter plane X < x, Y < y. */
export function corner(x, y) {
  if (x <= -1 || y <= -1) return 0; if (x >= 1) return left(y); if (y >= 1) return left(x);
  if (x * x + y * y >= 1) return x <= 0 && y <= 0 ? 0 : x > 0 && y > 0 ? left(x) + left(y) - Math.PI : x <= 0 ? left(x) : left(y);
  const s = Math.sqrt(1 - y * y), part = y * (x + s) + H(x) - H(-s); return y > 0 ? part + left(-s) : part;
}
const inBox = (x0, x1, y0, y1) => corner(x1, y1) - corner(x0, y1) - corner(x1, y0) + corner(x0, y0);
/** The planned magnetization at x (nm), in units of M0, times the share of filled places. */
export const planned = (x, wave, holes) => (holes ? 0.5 : 1) * (1 + 0.5 * Math.cos((TAU * x) / wave));
/** The sheet: each cell holds one loop, or none. P is a summed table of the moments. */
export function sheet(wave, holes) {
  const m = new Float64Array(NX * NY), P = new Float64Array((NX + 1) * (NY + 1)), r = random(81);
  for (let j = 0; j < NY; j++) { let row = 0; for (let i = 0; i < NX; i++) { const u = r(), z = holes && u < 0.5 ? 0 : 1 + 0.5 * Math.cos((TAU * (i + 0.5) * CELL) / wave); m[j * NX + i] = z; row += z; P[(j + 1) * (NX + 1) + i + 1] = P[j * (NX + 1) + i + 1] + row; } }
  return { m, P, wave, holes };
}
/** Moment per volume in a square window with middle (x, y) and side w (nm), in units of M0. Exact: loops cut by the rim count with the part that lies inside. */
export function windowMean(S, x, y, w) {
  const x0 = (x - w / 2) / CELL, x1 = (x + w / 2) / CELL, y0 = (y - w / 2) / CELL, y1 = (y + w / 2) / CELL, i0 = Math.max(0, Math.floor(x0)), i1 = Math.min(NX - 1, Math.ceil(x1) - 1), j0 = Math.max(0, Math.floor(y0)), j1 = Math.min(NY - 1, Math.ceil(y1) - 1), Q = NX + 1;
  const strip = (a, b, c, d) => (b < a || d < c ? 0 : S.P[(d + 1) * Q + b + 1] - S.P[c * Q + b + 1] - S.P[(d + 1) * Q + a] + S.P[c * Q + a]);
  const full = 1 / Math.PI, f = (i, j) => inBox((x0 - i - 0.5) / LOOP, (x1 - i - 0.5) / LOOP, (y0 - j - 0.5) / LOOP, (y1 - j - 0.5) / LOOP) * full;
  let s = strip(i0 + 1, i1 - 1, j0 + 1, j1 - 1); const J = j1 > j0 ? [j0, j1] : [j0], I = i1 > i0 ? [i0, i1] : [i0], mi = Math.min(i0 + 1, i1), mj = Math.min(j0 + 1, j1);
  if (i1 - 1 >= i0 + 1) for (const j of J) s += f(mi, j) * strip(i0 + 1, i1 - 1, j, j); if (j1 - 1 >= j0 + 1) for (const i of I) s += f(i, mj) * strip(i, i, j0 + 1, j1 - 1);
  for (const j of J) for (const i of I) s += f(i, j) * S.m[j * NX + i];
  return s / ((w / CELL) ** 2);
}
/** Places from c − 0.5 to c + 0.5 nm: both ends and every multiple of g between. */
const slides = (c, g) => { const out = [c - 0.5, c + 0.5]; for (let i = Math.ceil((c - 0.5) / g); i * g <= c + 0.5; i++) out.push(i * g); return out; };
/** For windows of side w slid up to half a nanometre each way: lowest and highest mean, each divided by the planned value at its own place. The extremes sit where the middle of the window lies on the middle or the rim of a cell, so the slides must hit those places: a grid tied to the cells does. Without holes all rows are alike, and two half-cell steps upwards show everything. */
export function spread(S, x, y, w) { let lo = Infinity, hi = -Infinity; const X = slides(x, CELL / 4), Y = S.holes ? slides(y, CELL / 2) : slides(y, CELL / 4).filter((q) => q >= y && q <= y + CELL / 2 + 1e-9); for (const u of X) { const p = planned(u, S.wave, S.holes); for (const q of Y) { const z = windowMean(S, u, q, w) / p; lo = Math.min(lo, z); hi = Math.max(hi, z); } } return [lo, hi]; }
/** The longest stretch of window sides, from a list of [side, low, high], in which every one of the slid windows stays within tol of the planned value. */
export function plateau(list, tol = 0.1) { let best = null, a = -1; for (let i = 0; i <= list.length; i++) { const ok = i < list.length && list[i][1] >= 1 - tol && list[i][2] <= 1 + tol; if (ok && a < 0) a = i; if (!ok && a >= 0) { if (!best || list[i - 1][0] / list[a][0] > best[1] / best[0]) best = [list[a][0], list[i - 1][0]]; a = -1; } } return best; }

/* one set of wire currents, counted as loops in different ways */
export const BX = 10, BY = 6;
export const dark = (i, j) => (i + j) % 2 === 0;
/** Wires of a chessboard in which every dark cell carries the loop current 1 (anticlockwise): [x, y, x2, y2, current from the first to the second end]. share: part counted on the dark cells; the rest is −1 on the light cells and +1 round the rim. */
export function wires(share = 1) {
  const cell = (i, j) => (i < 0 || j < 0 || i >= BX || j >= BY ? 0 : dark(i, j) ? share : share - 1), rim = 1 - share, out = [];
  for (let j = 0; j <= BY; j++) for (let i = 0; i < BX; i++) out.push([i, j, i + 1, j, cell(i, j) - cell(i, j - 1) + (j === 0 ? rim : j === BY ? -rim : 0)]);
  for (let i = 0; i <= BX; i++) for (let j = 0; j < BY; j++) out.push([i, j, i, j + 1, cell(i - 1, j) - cell(i, j) + (i === BX ? rim : i === 0 ? -rim : 0)]);
  return out;
}
/** Moment of a set of straight wires, ½ Σ r × I Δl. */
export const wireMoment = (W) => W.reduce((s, [x, y, u, w, I]) => s + 0.5 * I * (x * w - y * u), 0);

/* ── 8.2 an electron on its orbit while the field grows ── */
export const LAPS = 10, STEPS = 200;
export const ramp = (t) => { const u = clamp((t - 2) / 6, 0, 1); return u * u * (3 - 2 * u); };
const rampRate = (t) => { const u = clamp((t - 2) / 6, 0, 1); return (6 * u * (1 - u)) / 6; };
/** Orbit about a fixed charge, unit radius and unit angular speed. b = eB/2m in units of that speed, reached between turn 2 and turn 8. sense +1: anticlockwise. induced: keep the electric field of the changing B. Rows: x, y, vx, vy, b. */
export function orbit(b, sense, induced = true) {
  const n = LAPS * STEPS, dt = TAU / STEPS, out = new Float64Array(5 * (n + 1)); let q = [1, 0, 0, sense];
  const F = ([x, y, vx, vy], t) => { const c = b * ramp(t / TAU), d = induced ? (b * rampRate(t / TAU)) / TAU : 0, k = -1 / Math.hypot(x, y) ** 3; return [vx, vy, k * x - 2 * c * vy - d * y, k * y + 2 * c * vx + d * x]; }, go = (p, k, h) => p.map((z, i) => z + h * k[i]);
  for (let i = 0; i <= n; i++) { const t = i * dt; out.set([...q, b * ramp(t / TAU)], 5 * i); const k1 = F(q, t), k2 = F(go(q, k1, dt / 2), t + dt / 2), k3 = F(go(q, k2, dt / 2), t + dt / 2), k4 = F(go(q, k3, dt), t + dt); q = q.map((z, j) => z + (dt / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); }
  return out;
}
/** Moment along B of the electron in row i, in units of the first one (its charge is negative, hence the sign). */
export const orbitMoment = (P, i) => -(P[5 * i] * P[5 * i + 3] - P[5 * i + 1] * P[5 * i + 2]);
/** eB/2m for B in tesla, and the share by which 1 T changes an orbit with the Bohr radius. */
export const larmor = (B) => (QE * B) / (2 * ME);
export const bohrShare = (B) => larmor(B) / ((QE * QE) / (4 * Math.PI * 8.8541878188e-12 * 1.054571817e-34) / A0);

/* ── 8.2 classical electrons in a round box with hard walls ── */
/** One electron, box radius 1: place (r, 0), speed v in the direction a, turning rate w (anticlockwise, field towards the reader). Its moment averaged over its whole motion is in units of ½eR times the rms speed. */
export function boxed(r, a, v, w) {
  const rho = v / w, cx = r - rho * Math.sin(a), cy = rho * Math.cos(a), d = Math.hypot(cx, cy), psi = Math.atan2(cy, cx), start = Math.atan2(-Math.cos(a), Math.sin(a)) - psi;
  if (d + rho <= 1) return { whole: true, rho, d, psi, start, moment: -v * rho };
  const f0 = Math.acos(clamp((1 - d * d - rho * rho) / (2 * d * rho), -1, 1)), span = TAU - 2 * f0;
  return { whole: false, rho, d, psi, f0, span, beta: Math.atan2(rho * Math.sin(f0), d + rho * Math.cos(f0)), start, moment: -v * (rho - (d * Math.sin(f0)) / (Math.PI - f0)) };
}
/** Place after turning through the angle q along its arcs; every bounce turns the arc by the same step. */
export function boxedAt(e, q) {
  if (e.whole) { const f = e.start + q + e.psi; return [e.d * Math.cos(e.psi) + e.rho * Math.cos(f), e.d * Math.sin(e.psi) + e.rho * Math.sin(f)]; }
  let s = (((e.start - e.f0) % TAU) + TAU) % TAU; s += q; const n = Math.floor(s / e.span), f = e.f0 + (s - n * e.span), p = e.psi - 2 * e.beta * n; return [e.d * Math.cos(p) + e.rho * Math.cos(p + f), e.d * Math.sin(p) + e.rho * Math.sin(p + f)];
}
/** Mean moment for places spread evenly over the box, directions spread evenly and Maxwell speeds (rms speed 1): from whole circles, from those that meet the wall, and the share of whole circles. */
export function boxSum(w, nr = 40, na = 60, nv = 24) {
  let whole = 0, wall = 0, count = 0; const n = nr * na * nv;
  for (let k = 0; k < nv; k++) { const v = Math.sqrt(-Math.log(1 - (k + 0.5) / nv)); for (let i = 0; i < nr; i++) { const r = Math.sqrt((i + 0.5) / nr); for (let j = 0; j < na; j++) { const e = boxed(r, (TAU * (j + 0.5)) / na, v, w); if (e.whole) { whole += e.moment; count++; } else wall += e.moment; } } }
  return { whole: whole / n, wall: wall / n, sum: (whole + wall) / n, share: count / n };
}

/* ── 8.2 the size of orbits that a measured value asks for ── */
export const perVolume = (s) => ((s.rho * 1e6) / s.molar) * NAV;
/** χ (SI, volume) of n atoms with z electrons each, all held on orbits with rms distance r (m) from the middle, all directions equally common. */
export const orbitChi = (s, r) => (-MU0 * perVolume(s) * s.z * QE * QE * r * r) / (6 * ME);
export const neededRadius = (s) => Math.sqrt((-6 * ME * s.chi) / (MU0 * perVolume(s) * s.z * QE * QE));
/** rms distance if the electrons filled a ball with the volume of one atom (or molecule) evenly. */
export const evenRadius = (s) => Math.sqrt(3 / 5) * Math.cbrt(3 / (4 * Math.PI * perVolume(s)));
export const UNITS = { si: ['SI, per volume', () => 1], cgs: ['cgs, per volume', () => 1 / (4 * Math.PI)], gram: ['cgs, per gram', (s) => 1 / (4 * Math.PI * s.rho)] };

/* ── 8.3 moments kicked by heat ── */
export const O2 = Math.sqrt(8); // Bohr magnetons, g√(S(S+1)) for S = 1
export const pull = (m, B, T) => (m * MUB * B) / (KB * T);
export const lean = (x) => (Math.abs(x) < 1e-3 ? x / 3 : 1 / Math.tanh(x) - 1 / x);
/** Standard deviation of cosθ for one moment. */
export const scatter = (x) => (x < 0.02 ? Math.sqrt(1 / 3) : Math.sqrt(1 / (x * x) - 1 / Math.sinh(x) ** 2));
/** Share of moments with cosθ between a and b. */
export const between = (x, a, b) => (x < 1e-6 ? (b - a) / 2 : (Math.exp(x * (b - 1)) - Math.exp(x * (a - 1))) / (1 - Math.exp(-2 * x)));
export const RATE = 12, TIME = 12, ON = 1.5;
let TURNS; // 16,384 random directions in opposite pairs, so that they favour no side; used again and again, which is faster than fresh ones
const turns = () => { if (TURNS) return TURNS; const r = random(8), D = new Float64Array(3 * 16384); for (let i = 0; i < 16384; i += 2) { const z = 2 * r() - 1, f = TAU * r(), s = Math.sqrt(1 - z * z); D.set([s * Math.cos(f), s * Math.sin(f), z, -s * Math.cos(f), -s * Math.sin(f), -z], 3 * i); } return (TURNS = D); };
/** n moments of fixed size. Each step proposes a random small turn. A turn is taken if it lowers the energy −m·B, and otherwise with the chance e^(−ΔE/kT). The field comes on at ON. */
export function gas(x, n, seed = 83) {
  const K = TIME * RATE + 1, w = 3 * n, P = new Float32Array(w * K), mean = new Float64Array(K), r = random(seed), D = turns(), g = 0.8; for (let i = 0; i < n; i++) { const d = 3 * ((r() * 16384) | 0); P[3 * i] = D[d]; P[3 * i + 1] = D[d + 1]; P[3 * i + 2] = D[d + 2]; }
  for (let k = 0; k < K; k++) {
    let s = 0; const y = k / RATE > ON ? x : 0, o = w * k;
    if (k) for (let i = o; i < o + w; i += 3) { const d = 3 * ((r() * 16384) | 0), u = r(), a = P[i - w] + g * D[d], b = P[i - w + 1] + g * D[d + 1], c = P[i - w + 2] + g * D[d + 2], l = 1 / Math.sqrt(a * a + b * b + c * c), up = c * l - P[i - w + 2], yes = up >= 0 || u < Math.exp(y * up); P[i] = yes ? a * l : P[i - w]; P[i + 1] = yes ? b * l : P[i - w + 1]; P[i + 2] = yes ? c * l : P[i - w + 2]; }
    for (let i = o + 2; i < o + w; i += 3) s += P[i]; mean[k] = s / n;
  }
  return { P, mean, n };
}
/** χ(T + offset) for a table of [T, χ]: mean, single values, rms spread as a share of the mean. */
export function curie(rows, offset) { const q = rows.map(([T, X]) => X * (T + offset)), mean = q.reduce((a, b) => a + b, 0) / q.length; return { q, mean, spread: Math.sqrt(q.reduce((s, z) => s + (z / mean - 1) ** 2, 0) / q.length) }; }
export function bestOffset(rows, a = -60, b = 60, step = 0.1) { let best = [0, Infinity]; for (let i = 0; i <= Math.round((b - a) / step); i++) { const d = a + i * step, s = curie(rows, d).spread; if (s < best[1]) best = [d, s]; } return best; }
/** Spread left by the simpler rival χ = a + bT (least squares), as a share. */
export function straightRival(rows) { const n = rows.length, x = rows.reduce((s, r) => s + r[0], 0) / n, y = rows.reduce((s, r) => s + r[1], 0) / n, b = rows.reduce((s, r) => s + (r[0] - x) * (r[1] - y), 0) / rows.reduce((s, r) => s + (r[0] - x) ** 2, 0); return Math.sqrt(rows.reduce((s, r) => s + ((y + b * (r[0] - x)) / r[1] - 1) ** 2, 0) / n); }
/** Moment in Bohr magnetons from C = χT, with χ per kilogram in SI (m³/kg) and the molar mass in g/mol. */
export const momentFrom = (C, molar) => Math.sqrt((3 * KB * C * molar * 1e-3) / (MU0 * NAV)) / MUB;
export const SI_MASS = 4 * Math.PI * 1e-3; // 1 cm³/g (cgs) = 4π·10⁻³ m³/kg

/* ── 8.7 ── */
/** Value of a table at h, straight between readings on log scales; null outside the table. */
export function reading(rows, h) { if (h < rows[0][0] || h > rows.at(-1)[0]) return null; let i = 1; while (rows[i][0] < h) i++; const [a, c] = rows[i - 1], [b, d] = rows[i], u = Math.log(h / a) / Math.log(b / a); return c * (d / c) ** u; }
/** SI: H in A/m, B in T, M in A/m. */
export const siIron = (rows) => rows.map(([h, b]) => [h * OE, b * 1e-4, (b * 1e-4) / MU0 - h * OE]);
/** How many readings lie within tol of B = mu·H (cgs: mu = B/H), and the number that meets most of them, taken in the middle of the widest range that does. */
export const meets = (rows, mu, tol = 0.1) => rows.filter(([h, b]) => Math.abs((mu * h) / b - 1) <= tol).length;
export function bestMu(rows, tol = 0.1) { const E = rows.flatMap(([h, b]) => [(b / h) * (1 - tol), (b / h) * (1 + tol)]).sort((a, b) => a - b); let best = [0, 0, 1]; for (let i = 1; i < E.length; i++) { const mu = Math.sqrt(E[i - 1] * E[i]), n = meets(rows, mu, tol), w = E[i] / E[i - 1]; if (n > best[1] || (n === best[1] && w > best[2])) best = [mu, n, w]; } return best; }
