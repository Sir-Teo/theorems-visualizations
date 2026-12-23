// Models for GEO 7.2 and 7.3: Eady's wave, its two edge waves, the same layer with beta, and growth rates from measured winds.
import { BETA, DIGITS, FINE, LATS, LEVELS, WIND, ZONAL } from './ch07b.data.shared.js';

export const TAU = 2 * Math.PI, RAD = Math.PI / 180, DAY = 86400, G = 9.80665, OMEGA = 7.2921e-5;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const coriolis = (lat) => 2 * OMEGA * Math.sin(lat * RAD);

/* ── Eady's layer. Heights in units of H, speeds in units of the wind difference dU, K = horizontal wavenumber times Ld = NH/f. ── */
/** Square of the wave's speed relative to the mid-level wind: negative for a growing wave. */
export const c2 = (K) => (K < 0.02 ? -1 / 12 + (K * K) / 45 : 0.25 - 1 / (K * Math.tanh(K)) + 1 / (K * K));
/** Growth rate in units of f Uz / N; zero for a wave that does not grow. */
export const growth = (K) => K * Math.sqrt(Math.max(0, -c2(K)));
const solve = (f, a, b) => { const up = f(b) > 0; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m) > 0 === up) b = m; else a = m; } return (a + b) / 2; };
const CUT = solve(c2, 2, 3), BEST = solve((K) => growth(K + 1e-5) - growth(K - 1e-5) > 0 ? -1 : 1, 1, 2);
/** cutoff and fastest K, largest growth, fastest wavelength in units of Ld. */
export const EADY = { cutoff: CUT, K: BEST, peak: growth(BEST), length: TAU / BEST };

/** Structure of one of the two waves of wavenumber K. second = false: the growing one (or, beyond the cutoff, the wave that lives at the ground).
 *  at(z) = [Re psi, Im psi, Re T, Im T]; T stands for the temperature, d psi / dz. Scaled so that the largest |psi| is 1. */
export function wave(K, second = false) {
  const q = c2(K), s = Math.sqrt(Math.abs(q)) * (second ? -1 : 1), cr = q < 0 ? 0.5 : 0.5 - s, ci = q < 0 ? s : 0, d = K * (cr * cr + ci * ci), br = -cr / d, bi = ci / d;
  const raw = (z) => { const C = Math.cosh(K * z), S = Math.sinh(K * z); return [C + br * S, bi * S, K * (S + br * C), K * bi * C]; };
  const size = (z) => { const p = raw(z); return Math.hypot(p[0], p[1]); }, top = Math.max(size(0), size(1)), at = (z) => raw(z).map((x) => x / top);
  return { K, cr, ci, at, sigma: K * ci };
}
/** Northward heat flux of a wave: mean of v times T over one wavelength, v = i K psi; and the most the two amplitudes would allow. */
export const flux = (K, [a, b, c, d]) => ({ flux: (K * (a * d - b * c)) / 2, most: (K * Math.hypot(a, b) * Math.hypot(c, d)) / 2 });
/** Vertical wind of the wave (units of f dU / N^2 ... only its shape is used): i K (psi - (z - c) T). */
export const rising = (w, z) => { const [a, b, c, d] = w.at(z), u = z - w.cr, re = a - (u * c + w.ci * d), im = b - (u * d - w.ci * c); return [-w.K * im, w.K * re]; };
/** Where the crest of cos(k x + phase) lies, as an angle east of x = 0, unwrapped upwards from the ground. */
export function axis(w, part, n = 60) {
  const out = []; let last = null;
  for (let j = 0; j <= n; j++) { const p = w.at(j / n), a = Math.hypot(p[part], p[part + 1]); let e = -Math.atan2(p[part + 1], p[part]); if (last !== null) e = last + Math.atan2(Math.sin(e - last), Math.cos(e - last)); out.push([e, j / n, a]); last = e; }
  return out;
}

/* ── The same waves seen as two temperature waves, one on the ground (0) and one on the lid (1). ── */
/** Rates of the pair: d/dt (t0, t1) = i K [[-own, other], [-other, own - 1]] (t0, t1), time in units of N/(f Uz). */
export const pair = (K) => ({ own: 1 / (K * Math.tanh(K)), other: 1 / (K * Math.sinh(K)) });
/** Exact state after time t. coupled = false: neither wave feels the other. Returns [re0, im0, re1, im1]. */
export function edges(K, start, t, coupled = true) {
  const { own, other: b } = pair(K), other = coupled ? b : 0, [a, b0, c, d] = start;
  // relative to the mean rate -iK/2 the matrix is iK [[m, other], [-other, -m]], m = 1/2 - own; its square is q times the identity
  const m = 0.5 - own, q = -K * K * (m * m - other * other), r = Math.sqrt(Math.abs(q)), C = q < 0 ? Math.cos(r * t) : Math.cosh(r * t), S = r * t < 1e-6 ? t : (q < 0 ? Math.sin(r * t) : Math.sinh(r * t)) / r;
  const x = [m * a + other * c, m * b0 + other * d], y = [-other * a - m * c, -other * b0 - m * d];
  return [C * a - S * K * x[1], C * b0 + S * K * x[0], C * c - S * K * y[1], C * d + S * K * y[0]]; // seen from the mid-level wind
}
/** How far (degrees) the warmest place of the lid wave lies east of that of the ground wave. */
export const offset = ([a, b, c, d]) => (Math.atan2(b, a) - Math.atan2(d, c)) / RAD;
export const wrap = (x) => ((((x + 180) % 360) + 360) % 360) - 180;
/** Offset of the growing pair; null beyond the cutoff. The decaying pair has the opposite sign. */
export const locked = (K) => { if (K >= EADY.cutoff) return null; const p = wave(K), a = p.at(0), b = p.at(1); return wrap(offset([a[2], a[3], b[2], b[3]])); };
/** Speeds of the two warm crests relative to the mid-level wind (units of dU), and how fast each wave is growing (units of f Uz/N). */
export function pushes(K, [a, b, c, d], coupled = true) {
  const { own, other: o } = pair(K), other = coupled ? o : 0, m = 0.5 - own, n0 = a * a + b * b, n1 = c * c + d * d, re = a * c + b * d, im = a * d - b * c; // t1/t0 = (re + i im)/n0
  return { v0: -(m + (other * re) / n0), v1: m + (other * re) / n1, g0: (-K * other * im) / n0, g1: (-K * other * im) / n1 };
}

/* ── Eady's layer with beta (b = beta Ld^2 / dU): (z - c)(psi'' - K^2 psi) + b psi = 0, (z - c) psi' = psi at z = 0, 1. ── */
const K0 = 0.35, DK = 0.05;
/** The computed points [K, c_r, c_i] of each b, in order of K: the even grid and the extra points at the sharp bend. */
const NODES = BETA.map((row, b) => { const out = []; for (let i = 0; i < row.length / 2; i++) out.push([K0 + i * DK, row[2 * i] * 1e-4, row[2 * i + 1] * 1e-4]); for (let i = 0; i < FINE[b].length; i += 3) out.push([FINE[b][i] * 1e-6, FINE[b][i + 1] * 1e-4, FINE[b][i + 2] * 1e-4]); return out.sort((p, q) => p[0] - q[0]); });
/** Index of the last point at or below K (never the very last point). */
const below = (N, K) => { let a = 0, b = N.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (N[m][0] <= K) a = m; else b = m; } return a; };
/** Growth rate (units f Uz/N) of the fastest mode; b is a multiple of 0.1 between 0 and 2, K between 0.35 and 5.3. */
export function growthBeta(b, K) {
  if (b < 0.05) return growth(K); const N = NODES[Math.round(b * 10)], i = below(N, K), [k0, , c0] = N[i], [k1, , c1] = N[i + 1], w = clamp((K - k0) / (k1 - k0), 0, 1); return (1 - w) * k0 * c0 + w * k1 * c1;
}
/** Integrate upwards from the ground for a trial c; every = store the profile. */
function shoot(K, b, cr, ci, n, keep) {
  const h = 1 / n, d0 = cr * cr + ci * ci; let p = 1, q = 0, r = -cr / d0, s = ci / d0; const out = keep ? [[p, q, r, s]] : null;
  const acc = (z, a, e) => { const u = z - cr, m = (b / (u * u + ci * ci)), Qr = K * K - m * u, Qi = -m * ci; return [Qr * a - Qi * e, Qr * e + Qi * a]; };
  for (let i = 0; i < n; i++) {
    const z = i * h, A = acc(z, p, q), r2 = r + (h / 2) * A[0], s2 = s + (h / 2) * A[1], B = acc(z + h / 2, p + (h / 2) * r, q + (h / 2) * s), r3 = r + (h / 2) * B[0], s3 = s + (h / 2) * B[1], C = acc(z + h / 2, p + (h / 2) * r2, q + (h / 2) * s2), r4 = r + h * C[0], s4 = s + h * C[1], D = acc(z + h, p + h * r3, q + h * s3);
    p += (h / 6) * (r + 2 * r2 + 2 * r3 + r4); q += (h / 6) * (s + 2 * s2 + 2 * s3 + s4); r += (h / 6) * (A[0] + 2 * B[0] + 2 * C[0] + D[0]); s += (h / 6) * (A[1] + 2 * B[1] + 2 * C[1] + D[1]); if (keep) out.push([p, q, r, s]);
  }
  const u = 1 - cr; return { out, re: u * r + ci * s - p, im: u * s - ci * r - q };
}
/** Below this growth rate (units f Uz/N) the layer where the wave moves with the wind is too thin for the integration here. */
export const SLOW = 0.004;
/** Correct a first guess of c until the condition at the lid holds (secant steps); null if it does not settle. */
function settle(K, b, x0, y0, n) {
  let x1 = x0 + 1e-4, y1 = y0 + 1e-4, f0 = shoot(K, b, x0, y0, n), f1 = shoot(K, b, x1, y1, n);
  for (let it = 0; it < 30 && Math.hypot(x1 - x0, y1 - y0) > 1e-9; it++) { const gr = f1.re - f0.re, gi = f1.im - f0.im, g = gr * gr + gi * gi; if (!g) break; const dx = x1 - x0, dy = y1 - y0, qr = (f1.re * gr + f1.im * gi) / g, qi = (f1.im * gr - f1.re * gi) / g; let sx = qr * dx - qi * dy, sy = qr * dy + qi * dx; const l = Math.hypot(sx, sy); if (l > 0.03) { sx *= 0.03 / l; sy *= 0.03 / l; } x0 = x1; y0 = y1; f0 = f1; x1 -= sx; y1 -= sy; f1 = shoot(K, b, x1, y1, n); }
  return y1 > 0 && Math.hypot(f1.re, f1.im) < 1e-5 ? [x1, y1] : null;
}
/** The fastest mode at (b, K): { c, sigma, rows: [z, flux, most] }, or null if it grows more slowly than SLOW. Fluxes are scaled like those of wave().
 *  The search starts between the two neighbouring points of the table, then at each of them, and keeps only the mode whose growth rate the table gives. */
export function modeBeta(b, K, n = 500) {
  const want = growthBeta(b, K); if (want < SLOW) return null;
  const N = NODES[Math.round(b * 10)], i = below(N, K), p = N[i], q = N[i + 1], w = (K - p[0]) / (q[0] - p[0]), starts = [[p[1] + w * (q[1] - p[1]), want / K], [p[1], p[2]], [q[1], q[2]]];
  let c = null; for (const s of starts) { c = settle(K, b, ...s, n); if (c && Math.abs(K * c[1] - want) < 0.001) break; c = null; } if (!c) return null;
  const { out } = shoot(K, b, ...c, n, true), top = Math.max(...out.map((r) => Math.hypot(r[0], r[1]))) ** 2, every = n / 100;
  return { c, sigma: K * c[1], rows: out.filter((_, j) => j % every === 0).map((r, j) => { const F = flux(K, r); return [j / 100, F.flux / top, F.most / top]; }) };
}

/* ── Growth from measured winds ── */
/** Eady's estimate: N and shear in 1/s, depth H in m. Growth per day, e-folding time in days, Ld and fastest wavelength in km. */
export function estimate(lat, N, shear, H) { const f = Math.abs(coriolis(lat)), sigma = (EADY.peak * f * Math.abs(shear) * DAY) / N, Ld = (N * H) / f / 1e3; return { f, sigma, days: 1 / sigma, Ld, length: EADY.length * Ld }; }
export const ROWS = [...Array.from({ length: 25 }, (_, i) => 80 - 2.5 * i), ...Array.from({ length: 25 }, (_, i) => -20 - 2.5 * i)], COLS = 144;
const LEFT = 8099, value = Object.fromEntries([...DIGITS].map((c, i) => [c, i]));
let FIELD = null;
/** Unpacked maps: per season N, shear (1/s) and growth per day; NaN where high ground is left out. */
export function winds() {
  if (FIELD) return FIELD; FIELD = {};
  for (const s of ['DJF', 'JJA']) { const n = ROWS.length * COLS, N = new Float64Array(n), S = new Float64Array(n), sigma = new Float64Array(n), read = (t, i) => value[t[2 * i]] * 90 + value[t[2 * i + 1]]; for (let i = 0; i < n; i++) { const q = read(WIND[s].N, i); N[i] = q === LEFT ? NaN : q * 1e-5; S[i] = q === LEFT ? NaN : (read(WIND[s].S, i) - 1200) * 2e-6; sigma[i] = estimate(ROWS[Math.floor(i / COLS)], N[i], S[i], 1e4).sigma; } FIELD[s] = { N, S, sigma }; }
  return FIELD;
}
/** Nearest grid point: index into the maps, latitude and longitude (degrees east, -180 to 180). */
export function cell(lon, lat) { let j = 0; ROWS.forEach((q, i) => { if (Math.abs(q - lat) < Math.abs(ROWS[j] - lat)) j = i; }); const i = ((Math.round(lon / 2.5) % COLS) + COLS) % COLS, l = i * 2.5; return { i: j * COLS + i, lat: ROWS[j], lon: l >= 180 ? l - 360 : l }; }
/** Storm-track boxes [south, north, west, east]. */
export const BOXES = { 'North Atlantic': [30, 50, -80, -30], 'North Pacific': [30, 50, 140, 180], 'Southern Ocean': [-55, -40, 0, 120] };
/** Mean over a box of one of the maps, weighted by area. */
export function boxMean(season, name, part = 'sigma') { const [a, b, w, e] = BOXES[name], F = winds()[season][part]; let s = 0, m = 0; ROWS.forEach((lat, j) => { if (lat < a || lat > b) return; for (let lon = w; lon <= e; lon += 2.5) { const x = F[j * COLS + (((lon / 2.5) % COLS) + COLS) % COLS]; if (x === x) { const c = Math.cos(lat * RAD); s += c * (part === 'S' ? Math.abs(x) : x); m += c; } } }); return s / m; }
/** Averages round the latitude circle: column of ten levels at LATS[j]. */
export const LAT_LIST = LATS, LEVEL_LIST = LEVELS;
export const column = (season, j) => LEVELS.map((p, l) => { const Z = ZONAL[season], k = j * LEVELS.length + l; return { p, u: Z.u[k], T: Z.T[k], z: Z.z[k], theta: Z.T[k] * (1000 / p) ** (287.05 / 1004.6) }; });
/** N, shear and Eady estimate from two levels a < b of a column. */
export function layer(season, j, a, b, H = 1e4) { const C = column(season, j), dz = C[b].z - C[a].z, N2 = (G * Math.log(C[b].theta / C[a].theta)) / dz, shear = (C[b].u - C[a].u) / dz, N = Math.sqrt(Math.max(1e-7, N2)); return { ...estimate(LATS[j], N, shear, H), N, shear, z0: C[a].z, z1: C[b].z }; }
