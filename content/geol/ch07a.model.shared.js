// Models for GEOL 7.1 (P and S waves on a grid; the first records), 7.2 (Rayleigh and Love waves) and 7.6 (dispersion). No data here: see ch07.data.shared.js.
export const TAU = 2 * Math.PI, RAD = Math.PI / 180;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const bisect = (f, a, b, n = 60) => { let fa = f(a); for (let i = 0; i < n; i++) { const m = (a + b) / 2, fm = f(m); if (fm === 0) return m; if (fa < 0 === fm < 0) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };

/* ── 7.1 ── speeds */
/** Speeds (km/s) from bulk modulus K and shear modulus mu (GPa) and density rho (g/cm³). */
export const speeds = (K, mu, rho) => ({ a: Math.sqrt((K + (4 / 3) * mu) / rho), b: Math.sqrt(mu / rho) });
/** Moduli (GPa) of a layer of an Earth model from its speeds (km/s) and density (g/cm³). */
export const moduli = (a, b, rho) => ({ K: rho * (a * a - (4 / 3) * b * b), mu: rho * b * b, lambda: rho * (a * a - 2 * b * b), rho });
export const poisson = (a, b) => (0.5 * a * a - b * b) / (a * a - b * b);

/**
 * A square block of an elastic solid, struck in the middle (plane strain, so the blow falls on a line that runs through the picture).
 * Scheme: velocity and stress on staggered grids, fourth order in space, second in time. Stable for a·dt/h < 6/(7√2) = 0.606, a the P speed; used: 0.5.
 * The blow gives a round patch of width s (Gaussian) a sudden velocity: kind 'push' (one direction), 'burst' (outwards), 'twist' (round and round).
 * The patch also fixes the shortest wave, about 2s = 8 grid steps, whatever the shear speed. Outside the block 28 more cells damp the waves.
 * Every fourth step, divergence and curl of the velocity are kept on every second grid point, and the displacement on a coarser mesh.
 */
export const BLOCK = { size: 1000, half: 500, width: 20, cells: 200, pad: 28, keep: 4 };
export class Block {
  constructor({ a, b, kind = 'push', angle = 0, time, cells = BLOCK.cells, courant = 0.5 }) {
    const h = BLOCK.size / cells, pad = Math.round((BLOCK.pad * cells) / BLOCK.cells), n = cells + 2 * pad + 1, s = BLOCK.width / h; Object.assign(this, { a, b, h, n, pad, cells, s, kind }); // a, b in m/ms = km/s; h in m; time in ms
    const keep = (this.keep = BLOCK.keep); this.steps = Math.ceil((time * a) / (courant * h) / keep) * keep; this.dt = time / this.steps; this.time = time; this.done = 0; this.snaps = 0;
    const N = n * n, F = () => new Float32Array(N); this.vx = F(); this.vy = F(); this.xx = F(); this.yy = F(); this.xy = F(); this.c = (n - 1) / 2;
    const ca = Math.cos(angle), sa = Math.sin(angle), R = Math.ceil(6 * s), c = this.c, e = Math.exp(0.5);
    for (let j = c - R; j <= c + R; j++) for (let i = c - R; i <= c + R; i++) { const g = (x, y) => Math.exp(-(x * x + y * y) / (2 * s * s)), k = j * n + i, x = i - c, y = j - c, q = g(x, y), p = g(x + 0.5, y + 0.5); // vx sits on (i, j), vy on (i+½, j+½)
      if (kind === 'push') { this.vx[k] = ca * q; this.vy[k] = sa * p; } else if (kind === 'burst') { this.vx[k] = (e * x * q) / s; this.vy[k] = (e * (y + 0.5) * p) / s; } else { this.vx[k] = (-e * y * q) / s; this.vy[k] = (e * (x + 0.5) * p) / s; } }
    this.m = cells / 2 + 1; const S = this.steps / keep + 1; this.div = new Float32Array(S * this.m * this.m); this.curl = new Float32Array(S * this.m * this.m); this.count = S; this.mesh = cells / 4 + 1; this.ux = new Float32Array(S * this.mesh ** 2); this.uy = new Float32Array(S * this.mesh ** 2);
    this.damp = Float32Array.from({ length: n }, (_, i) => { const d = Math.max(0, pad - i, i - (n - 1 - pad)); return Math.exp(-((0.09 * BLOCK.pad * d) / (pad * BLOCK.pad)) * (d / pad) * 2.2); });
    this.store();
  }
  /** Divergence and curl of the velocity at whole grid points, from the same staggered differences the scheme uses. */
  store() {
    const { n, m, h, vx, vy, pad, snaps: q, mesh } = this, o = q * m * m, dn = n; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const k = (pad + 2 * j) * n + pad + 2 * i;
      this.div[o + j * m + i] = ((vx[k + 1] - vx[k - 1]) / 2 + (vy[k] + vy[k - 1] - vy[k - dn] - vy[k - dn - 1]) / 2) / h; this.curl[o + j * m + i] = ((vy[k] + vy[k - dn] - vy[k - 1] - vy[k - dn - 1]) / 2 - (vx[k + dn] - vx[k - dn]) / 2) / h; }
    if (q > 0) { const w = mesh * mesh, dt = this.dt * this.keep; for (let j = 0; j < mesh; j++) for (let i = 0; i < mesh; i++) { const k = (pad + 4 * j) * n + pad + 4 * i, c = j * mesh + i; this.ux[q * w + c] = this.ux[(q - 1) * w + c] + vx[k] * dt; this.uy[q * w + c] = this.uy[(q - 1) * w + c] + ((vy[k] + vy[k - 1] + vy[k - n] + vy[k - n - 1]) / 4) * dt; } }
    this.snaps++;
  }
  /** Do up to `count` steps; true when finished. The loops cover only the square that the fastest wave can have reached. */
  run(count = Infinity) {
    const { n, vx, vy, xx, yy, xy, a, b, dt, h, c, s, damp, pad } = this, A = 9 / 8, B = -1 / 24, r = dt / h, n2 = 2 * n;
    for (let q = 0; q < count && this.done < this.steps; q++) {
      const w = this.done ? r : r / 2, L2 = a * a * w, L = (a * a - 2 * b * b) * w, G = b * b * w; // stress lives half a step between the velocities, so its first step is a half one
      const reach = Math.ceil(7 * s + 6 + ((this.done + 1) * a * dt) / h), lo = Math.max(2, c - reach), hi = Math.min(n - 3, c + reach);
      for (let j = lo; j <= hi; j++) for (let k = j * n + lo, e = j * n + hi; k <= e; k++) { // normal stress on (i+½, j), shear stress on (i, j+½); density is 1, so stress is in units of density × speed²
        const ex = A * (vx[k + 1] - vx[k]) + B * (vx[k + 2] - vx[k - 1]), ey = A * (vy[k] - vy[k - n]) + B * (vy[k + n] - vy[k - n2]); xx[k] += L2 * ex + L * ey; yy[k] += L * ex + L2 * ey;
        if (b > 0) xy[k] += G * (A * (vx[k + n] - vx[k]) + B * (vx[k + n2] - vx[k - n]) + A * (vy[k] - vy[k - 1]) + B * (vy[k + 1] - vy[k - 2])); }
      for (let j = lo; j <= hi; j++) for (let k = j * n + lo, e = j * n + hi; k <= e; k++) {
        vx[k] += r * (A * (xx[k] - xx[k - 1] + xy[k] - xy[k - n]) + B * (xx[k + 1] - xx[k - 2] + xy[k + n] - xy[k - n2])); vy[k] += r * (A * (yy[k + n] - yy[k] + xy[k + 1] - xy[k]) + B * (yy[k + n2] - yy[k - n] + xy[k + 2] - xy[k - 1])); }
      if (hi > n - 1 - pad) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const g = damp[i] * damp[j]; if (g === 1) continue; const k = j * n + i; vx[k] *= g; vy[k] *= g; xx[k] *= g; yy[k] *= g; xy[k] *= g; }
      if (++this.done % this.keep === 0) this.store();
    }
    return this.done >= this.steps;
  }
  /** Value of 'div' or 'curl' (per second·blow speed) at x, y metres from the middle, in snapshot q. */
  at(field, q, x, y) {
    const m = this.m, u = clamp((x + BLOCK.half) / (2 * this.h), 0, m - 1.0001), w = clamp((y + BLOCK.half) / (2 * this.h), 0, m - 1.0001), i = u | 0, j = w | 0, p = u - i, r = w - j, f = this[field], k = q * m * m + j * m + i; return (1 - r) * ((1 - p) * f[k] + p * f[k + 1]) + r * ((1 - p) * f[k + m] + p * f[k + m + 1]);
  }
  trace(field, x, y) { return Float64Array.from({ length: this.snaps }, (_, q) => this.at(field, q, x, y)); }
  get gap() { return this.dt * this.keep; }
}
/** Time (in samples) and size of the largest swing of a record, with a parabola through the top. */
export function peakOf(y, from = 0) { let k = from; for (let i = from; i < y.length; i++) if (Math.abs(y[i]) > Math.abs(y[k])) k = i; const inside = k > from && k < y.length - 1; if (!inside) return { at: k, size: Math.abs(y[k]), inside }; const [p, q, r] = [y[k - 1], y[k], y[k + 1]].map(Math.abs); return { at: k + (0.5 * (p - r)) / (p - 2 * q + r), size: q, inside }; }
/** Shift (in samples) that best lays record x over record y. */
export function lagOf(x, y) { const n = x.length, r = []; for (let l = 0; l < n; l++) { let s = 0; for (let i = l; i < n; i++) s += y[i] * x[i - l]; r.push(s); } const p = peakOf(r.map((q) => Math.max(q, 0))); return p.at; }

/* ── 7.1 ── the first records: rays through a mantle to a core with a chosen shear speed */
export const CORE = 6371 - 2891.5;
/** Arrival times (minutes) and distances (degrees) of S waves that cross the core at speed v (km/s). `legs`: [p in s per radian, degrees, seconds] from the surface to the core. */
export function throughCore(legs, v) {
  const out = []; if (v <= 0) return out;
  for (const [p, d, t] of legs) { const s = (p * v) / CORE; if (s >= 1) break; const i = Math.asin(s), x = 2 * d + (Math.PI - 2 * i) / RAD; out.push([x > 180 ? 360 - x : x, (2 * t + (2 * CORE * Math.cos(i)) / v) / 60]); }
  return out;
}
/** Earliest arrival at distance x on a curve of [distance, time] pieces, or NaN. */
export function earliest(curve, x) { let t = NaN; for (let i = 1; i < curve.length; i++) { const [a, s] = curve[i - 1], [b, u] = curve[i]; if ((a - x) * (b - x) <= 0 && a !== b) { const w = s + ((x - a) / (b - a)) * (u - s); if (!(w > t)) t = w; } } return t; }
/** Best single factor k in S = k·P, weighted by the smaller number of records, and the typical miss (rms, minutes). */
export function ratioFit(rows) { let a = 0, b = 0, w = 0; const use = rows.filter((r) => r[2] !== null && r[4] !== null); for (const r of use) { const q = Math.min(r[1], r[3]); a += q * r[2] * r[4]; b += q * r[2] * r[2]; w += q; } const k = a / b, miss = (f) => Math.sqrt(use.reduce((s, r) => s + Math.min(r[1], r[3]) * (r[4] - f * r[2]) ** 2, 0) / w); return { k, miss, n: use.length }; }

/* ── 7.2 ── Rayleigh waves on a uniform half-space (wavenumber 1; z downwards) */
export const squeeze = (nu) => (1 - 2 * nu) / (2 - 2 * nu); // (S speed / P speed)²
/** Pressure left over at the free surface once the shear stress there is zero, for a trial speed c (in units of the S speed), divided by c² so that "no wave" (c = 0) is not counted. */
export const leftover = (c, nu) => { const x = c * c, g = squeeze(nu); if (x < 1e-6) return -2 * (1 - g); return ((2 - x) ** 2 - 4 * Math.sqrt(1 - g * x) * Math.sqrt(1 - x)) / x; };
export const rayleighSpeed = (nu) => bisect((c) => leftover(c, nu), 0.3, 1 - 1e-12);
/** Size of the motion at depth z (in wavelengths): [along the ground, upwards]; along = first·sin(ωt − kx), up = −second·cos(ωt − kx). */
export function rayleighMotion(nu, z, c = rayleighSpeed(nu)) { const x = c * c, r = Math.sqrt(1 - squeeze(nu) * x), s = Math.sqrt(1 - x), k = TAU * z, p = 2 - x, er = Math.exp(-r * k), es = Math.exp(-s * k); return [er - ((2 * r * s) / p) * es, r * ((2 / p) * es - er)]; }
export const rayleighNode = (nu) => { const c = rayleighSpeed(nu); return bisect((z) => rayleighMotion(nu, z, c)[0], 0, 1); };

/* ── 7.2, 7.6 ── Love waves: a layer (S speed b1, density r1, thickness H) on a half-space (b2, r2) */
/** Sideways pull left over at the free surface, as a share of motion and pull together (−1 … 1), for a trial speed c < b2 and wavenumber k. */
export function loveLeftover(c, k, { b1, b2, r1, r2, H }) {
  const m1 = r1 * b1 * b1, m2 = r2 * b2 * b2, down = k * Math.sqrt(Math.max(0, 1 - (c * c) / (b2 * b2))), q = k * k * ((c * c) / (b1 * b1) - 1), pull = (m2 * down) / m1; let l, d;
  if (q > 1e-14) { const s = Math.sqrt(q); l = Math.cos(s * H) + (pull / s) * Math.sin(s * H); d = -s * Math.sin(s * H) + pull * Math.cos(s * H); } else if (q < -1e-14) { const s = Math.sqrt(-q); l = 1 + (pull / s) * Math.tanh(s * H); d = s * Math.tanh(s * H) + pull; } else { l = 1 + pull * H; d = pull; } // for q < 0 both are divided by cosh(sH)
  return d / k / Math.hypot(l, d / k);
}
/** Number of Love waves at wavenumber k: n·π·b1/√(b2² − b1²) < kH counts them (Love 1911). */
export const loveCount = (k, { b1, b2, H }) => (b1 < b2 ? 1 + Math.floor((k * H * Math.sqrt(b2 * b2 - b1 * b1)) / (Math.PI * b1) - 1e-12) : 0);
/** Speed of the lowest Love wave from sT = X (0 … π/2), as Love wrote it: k·H and c. */
const loveFrom = (X, { b1, b2, r1, r2 }) => { const D = b2 * b2 - b1 * b1, q = (r1 * b1 * b1) / (r2 * b2 * b2), t = Math.tan(X), kH = X * Math.sqrt((b1 * b1) / D + (q * q * b2 * b2 * t * t) / D); return [kH, b1 * Math.sqrt(1 + (X / kH) ** 2)]; };
/** Lowest Love wave at period T (s): phase speed c, group speed U (from the energy integrals), wavenumber k, and what its shape needs. Null if there is none. */
export function love(T, L) {
  const { b1, b2, r1, r2, H } = L; if (!(b1 < b2)) return null;
  const w = TAU / T, X = bisect((x) => { const [kH, c] = loveFrom(x, L); return (kH * c) / H - w; }, 1e-9, Math.PI / 2 - 1e-9, 50), [kH, c] = loveFrom(X, L), k = kH / H, s = X / H, down = k * Math.sqrt(Math.max(0, 1 - (c * c) / (b2 * b2))), base = Math.cos(X);
  const inside = H / 2 + Math.sin(2 * X) / (4 * s), below = (base * base) / (2 * down), m1 = r1 * b1 * b1, m2 = r2 * b2 * b2, E = r1 * inside + r2 * below; return { T, k, c, U: (m1 * inside + m2 * below) / (c * E), s, down, base, share: (r1 * inside) / E };
}
export const loveShape = (q, z, H) => (z <= H ? Math.cos(q.s * z) : q.base * Math.exp(-q.down * (z - H)));
/** Lowest Love wave at a given wavenumber. */
export const loveAt = (k, L) => (L.b1 < L.b2 ? loveFrom(bisect((x) => loveFrom(x, L)[0] - k * L.H, 1e-9, Math.PI / 2 - 1e-9), L)[1] : null);
/** Slowest group speed between two periods: the Airy phase of the layer. */
export function airy(L, from = 2, to = 300) { let best = null; for (let i = 0; i <= 160; i++) { const q = love(from * (to / from) ** (i / 160), L); if (q && (!best || q.U < best.U)) best = q; } if (!best) return null; let lo = best.T / 1.05, hi = best.T * 1.05; for (let i = 0; i < 40; i++) { const x = lo + (hi - lo) / 3, y = hi - (hi - lo) / 3; if (love(x, L).U < love(y, L).U) hi = y; else lo = x; } return love((lo + hi) / 2, L); }

/* ── 7.6 ── records and narrow filters */
/** In-place radix-2 transform; sign −1 forward, +1 back (not divided by n). */
export function fft(re, im, sign = -1) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) { const half = len >> 1, wr = Math.cos(TAU / len), wi = sign * Math.sin(TAU / len); let cr = 1, ci = 0; for (let k = 0; k < half; k++) { for (let i = k; i < n; i += len) { const j = i + half, x = re[j] * cr - im[j] * ci, y = re[j] * ci + im[j] * cr; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } const q = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = q; } }
}
/** A record y with spacing dt, ready for narrow filters; `room` leaves empty space after it (1 for a computed record that is already quiet at both ends). */
export function spectrumOf(y, dt, room = 1.5) { let n = 1; while (n < room * y.length) n *= 2; const re = new Float64Array(n), im = new Float64Array(n), mean = y.reduce((a, b) => a + b, 0) / y.length; y.forEach((x, i) => { re[i] = x - mean; }); fft(re, im); return { re, im, dt, n, length: y.length }; }
/** The part of a record near period T, as a complex signal (real part: the filtered record; size: its envelope). Filter exp(−α(fT − 1)²). */
export function narrow(S, T, alpha = 30) { const { n, dt } = S, re = new Float64Array(n), im = new Float64Array(n), w = Math.sqrt(12 / alpha), lo = Math.max(1, Math.ceil(((1 - w) * n * dt) / T)), hi = Math.min(n / 2 - 1, Math.floor(((1 + w) * n * dt) / T)); for (let k = lo; k <= hi; k++) { const g = (2 * Math.exp(-alpha * ((k * T) / (n * dt) - 1) ** 2)) / n; re[k] = g * S.re[k]; im[k] = g * S.im[k]; } fft(re, im, 1); return { re, im }; }
/** Time of the largest envelope between two times (s after the start of the record), with a parabola. */
export function arrival(z, dt, from, to) { const e = (i) => Math.hypot(z.re[i], z.im[i]), a = Math.max(1, Math.ceil(from / dt)), b = Math.floor(to / dt); let k = a; for (let i = a; i <= b; i++) if (e(i) > e(k)) k = i; const p = e(k - 1), q = e(k), r = e(k + 1), d = p - 2 * q + r; return { t: (k + (d < 0 ? clamp((0.5 * (p - r)) / d, -0.5, 0.5) : 0)) * dt, size: q, index: k, edge: k === a || k === b }; }
/** Vertical against outward motion near period T at the strongest moment: how far up lags behind outwards (degrees) and the ratio of the sizes. */
export function orbit(R, Z, T, from, to, alpha = 30) { const r = narrow(R, T, alpha), z = narrow(Z, T, alpha), top = arrival(z, Z.dt, from, to), i = top.index, lag = (Math.atan2(r.im[i], r.re[i]) - Math.atan2(z.im[i], z.re[i])) / RAD; return { r, z, ...top, lag: ((lag % 360) + 360) % 360, ratio: Math.hypot(z.re[i], z.im[i]) / Math.hypot(r.re[i], r.im[i]) }; }
/** Seismogram x km away from a sudden shock, made only of the lowest Love wave of layer L: every period keeps its size and is delayed by kx. Periods 8–250 s, faded in and out at the ends. */
export function train(L, x, dt = 2, n = 4096) {
  const re = new Float64Array(n), im = new Float64Array(n), table = tableOf(L); if (!table) return null;
  for (let j = 1; j < n / 2; j++) { const f = j / (n * dt), T = 1 / f; if (T < 8 || T > 250) continue; const g = Math.min(1, (T - 8) / 6) * Math.min(1, (250 - T) / 100), k = table(f), a = -k * x; re[j] = g * Math.cos(a); im[j] = g * Math.sin(a); re[n - j] = re[j]; im[n - j] = -im[j]; }
  fft(re, im, 1); const y = re.map((q) => q / n); return y;
}
/** Wavenumber of the lowest Love wave as a function of frequency, by a smooth (Hermite) table: value c·k = ω and slope dk/df = 2π/U. */
export function tableOf(L, from = 1 / 260, to = 1 / 7.5, m = 160) {
  if (!(L.b1 < L.b2)) return null; const h = (to - from) / m, K = [], D = []; for (let i = 0; i <= m; i++) { const q = love(1 / (from + i * h), L); K.push(q.k); D.push((TAU / q.U) * h); }
  return (f) => { const u = clamp((f - from) / h, 0, m - 1e-9), i = Math.floor(u), t = u - i, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * K[i] + (t3 - 2 * t2 + t) * D[i] + (3 * t2 - 2 * t3) * K[i + 1] + (t3 - t2) * D[i + 1]; };
}
