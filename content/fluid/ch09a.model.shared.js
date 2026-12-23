// Extra models for FLUID 9.1, 9.2, 9.4 and 9.5. SI units unless a comment says otherwise. The core functions are in ch09.shared.js.
import { G, TAU, RAD, KELVIN, clamp, surface } from './ch09.shared.js';

/* ── 9.1 ── */
/** Paths of particles that start in one column, in the linear velocity field plus an even current. Returns Float64Arrays x and z, one row of steps + 1 values per start height. */
export function dye(k, h, a, x0, heights, periods, { current = 0, per = 48 } = {}) {
  const { w } = surface(k, h), T = TAU / w, n = periods * per, dt = T / per, m = n + 1, X = new Float64Array(heights.length * m), Z = new Float64Array(heights.length * m), E = Math.exp(-2 * k * h), aw = (a * w) / (1 - E);
  let u, q; const vel = (x, z, t) => { const e = Math.exp(k * Math.min(z, a)), r = E / (e * e), p = k * x - w * t; u = current + aw * (e + e * r) * Math.cos(p); q = aw * (e - e * r) * Math.sin(p); };
  heights.forEach((z0, j) => {
    let x = x0, z = z0; X[j * m] = x; Z[j * m] = z;
    for (let i = 0; i < n; i++) { const t = i * dt; vel(x, z, t); const u1 = u, q1 = q; vel(x + (dt / 2) * u1, z + (dt / 2) * q1, t + dt / 2); const u2 = u, q2 = q; vel(x + (dt / 2) * u2, z + (dt / 2) * q2, t + dt / 2); const u3 = u, q3 = q; vel(x + dt * u3, z + dt * q3, t + dt); x += (dt / 6) * (u1 + 2 * u2 + 2 * u3 + u); z += (dt / 6) * (q1 + 2 * q2 + 2 * q3 + q); X[j * m + i + 1] = x; Z[j * m + i + 1] = z; }
  });
  const count = heights.length, drift = heights.map((_, j) => (X[j * m + n] - X[j * m]) / (periods * T)), level = heights.map((_, j) => { let s = 0; for (let i = 0; i < n; i++) s += Z[j * m + i]; return s / n; }); // mean speed and mean height
  return { X, Z, m, per, T, count, drift, level };
}
/** Depth average of the Stokes drift: a closed tank must carry this much back. */
export const meanDrift = (k, h, a) => (a * a * surface(k, h).w) / (2 * h * Math.tanh(k * h));
/** Measured frequency ÷ law − 1 for each channel wave, and the root mean square. */
export function misfit(points, h, sigma, rho = 998.2) { const e = points.map(({ f, k }) => (TAU * f) / surface(k, h, { sigma, rho }).w - 1); return { e, rms: Math.sqrt(e.reduce((s, x) => s + x * x, 0) / e.length) }; }

/* ── 9.2 ── */
export const greatCircle = ([la, lo], [mu, nu]) => 6371 * Math.acos(clamp(Math.sin(la * RAD) * Math.sin(mu * RAD) + Math.cos(la * RAD) * Math.cos(mu * RAD) * Math.cos((lo - nu) * RAD), -1, 1)); // km
/** Hours that deep-water energy of 1 Hz would need for 1 km; the travel time is this × frequency × distance. */
export const SLOWNESS = (4 * Math.PI * 1000) / G / 3600;
/** Distance (km) of each buoy that fits its arrivals best when the swell left at hour t0. */
export const ranges = (buoys, t0) => buoys.map((b) => { let a = 0, c = 0; for (const [f, t] of b.ridge) { a += f * (t - t0); c += f * f; } return a / c / SLOWNESS; });
/** Distance and start hour from one buoy alone: the slope and foot of the straight line through its arrivals. */
export function alone(b) { const n = b.ridge.length; let a = 0, c = 0, d = 0, e = 0; for (const [f, t] of b.ridge) { a += f; c += t; d += f * f; e += f * t; } const m = (n * e - a * c) / (n * d - a * a); return { km: m / SLOWNESS, t0: (c - m * a) / n }; }
/** Search for the place whose distances fit all arrivals best. search(t0) gives {lat, lon, rms (h)}; without t0 the best start hour is found too. */
export function locator(buoys, { lat = [28, 54], lon = [-182, -148], step = 0.25 } = {}) {
  const P = []; for (let a = lat[0]; a <= lat[1]; a += step) for (let o = lon[0]; o <= lon[1]; o += step) P.push([a, o]);
  const S = P.map((p) => Float64Array.from(buoys, (b) => SLOWNESS * greatCircle(p, [b.lat, b.lon]))), sums = buoys.map((b) => b.ridge.reduce((s, [f, t]) => [s[0] + 1, s[1] + f, s[2] + t, s[3] + f * f, s[4] + f * t, s[5] + t * t], [0, 0, 0, 0, 0, 0]));
  return (t0) => {
    let best = Infinity, at = 0, when = 0;
    for (let i = 0; i < P.length; i++) { let n = 0, r = 0, q = 0; for (let j = 0; j < sums.length; j++) { const s = sums[j], d = S[i][j]; n += s[0]; r += s[2] - d * s[1]; q += s[5] - 2 * d * s[4] + d * d * s[3]; } const m = t0 ?? r / n, v = q - 2 * m * r + n * m * m; if (v < best) { best = v; at = i; when = m; } }
    return { lat: P[at][0], lon: P[at][1], t0: when, rms: Math.sqrt(best / sums.reduce((s, x) => s + x[0], 0)) };
  };
}

/* ── 9.4 ── */
/** Strength of the push of a smooth hull on the wave with k = 1 + t² (t = tan of its direction, lengths in U²/g) ÷ its push on the wave straight behind: an elliptical Gaussian patch, aspect = length ÷ width. */
export const push = (t, froude, aspect = 1) => { const k = 1 + t * t; return Math.exp((1 - k - (k * t * t) / (aspect * aspect)) / (TAU * froude * froude) ** 2); };
/** Direction (rad) beyond which that push, for a round patch, is below 5%: crest lines are drawn up to here. */
export const reach = (froude) => Math.acos((1 + Math.log(20) * (TAU * froude * froude) ** 2) ** -0.25);
/** Same field as wake() in ch09.shared.js, for a hull of any aspect and made faster: waves are first gathered on an even grid of along-track wavenumbers (cubic spline), then each row is one short sum. */
export function fastWake({ froude, aspect = 1, x1, y1, nx, ny, fine = 0.9 }) { // waves shorter than 2/fine grid steps are left out
  const dx = x1 / nx, dy = y1 / (ny - 1), kMax = Math.min((fine * Math.PI) / Math.max(dx, dy), 1 + 20 * froude * froude * aspect), T = Math.sqrt(kMax - 1), n = Math.ceil((T * (y1 * 2 * T + x1)) / 0.8) + 40, dt = T / n, low = -2 * Math.exp(-1 / (TAU * froude * froude) ** 2);
  const dr = TAU / (5 * x1), r0 = 1 - 2 * dr, M = Math.ceil((Math.sqrt(kMax) - r0) / dr) + 3, C = new Float64Array(M * ny), z = new Float64Array(nx * ny);
  for (let j = 0; j <= n; j++) {
    const t = j * dt, k = 1 + t * t, r = Math.sqrt(k), roll = k > 0.7 * kMax ? 0.5 + 0.5 * Math.cos((Math.PI * (k / kMax - 0.7)) / 0.3) : 1, amp = low * k * push(t, froude, aspect) * roll * dt * (j && j < n ? 1 : 0.5);
    const p = (r - r0) / dr, m = Math.floor(p), f = p - m, g = 1 - f, w0 = (g * g * g) / 6, w3 = (f * f * f) / 6, w1 = 2 / 3 - f * f + (f * f * f) / 2, w2 = 1 - w0 - w1 - w3, c1 = Math.cos(r * t * dy), s1 = Math.sin(r * t * dy); let c = amp, s = 0;
    for (let i = 0, o = m - 1; i < ny; i++, o += M) { C[o] += w0 * c; C[o + 1] += w1 * c; C[o + 2] += w2 * c; C[o + 3] += w3 * c; const q = c * c1 - s * s1; s = s * c1 + c * s1; c = q; }
  }
  const row = Array.from({ length: M }, (_, m) => { const a = new Float64Array(nx), k = r0 + m * dr; for (let q = 0; q < nx; q++) { const x = (q + 0.5) * dx, u = (dr * x) / 2; a[q] = Math.sin(k * x) * (u / Math.sin(u)) ** 4; } return a; });
  for (let i = 0; i < ny; i++) for (let m = 0; m < M; m++) { const c = C[i * M + m], a = row[m], o = i * nx; for (let q = 0; q < nx; q++) z[o + q] += c * a[q]; }
  return { z, nx, ny, x1, y1 };
}
/** Bilinear reader of such a field, even in y; 0 ahead of the boat. */
export const reader = ({ z, nx, ny, x1, y1 }) => (x, y) => { const u = (x / x1) * nx - 0.5, w = (Math.abs(y) / y1) * (ny - 1); if (x <= 0 || u >= nx - 1 || w >= ny - 1) return 0; const i = Math.max(0, Math.floor(u)), j = Math.floor(w), p = clamp(u - i, 0, 1), q = w - j, o = j * nx + i; return (1 - q) * ((1 - p) * z[o] + p * z[o + 1]) + q * ((1 - p) * z[o + nx] + p * z[o + nx + 1]); };
/** Typical wave height (root mean square) along each direction from the track, 0° to 30°, with the spreading 1/√r taken out, between half and 0.95 of `far` wavelengths λ₀ behind the hull. Largest value 1.
 *  Summed directly along each ray, so it depends on neither a grid nor a window. */
export function fan(froude, aspect = 1, { far = 10, step = 0.25, m = 48 } = {}) {
  const out = [], R = TAU * far, r0 = R / 2, dr = (0.45 * R) / (m - 1), z = new Float64Array(m); let T = 0.2; while ((1 + T * T) * push(T, froude, aspect) > 1e-4) T += 0.05;
  for (let a = 0; a <= 30; a += step) {
    const c = Math.cos(a * RAD), q = Math.sin(a * RAD), n = Math.ceil((T * R * (2 * T * q + 1)) / 2.4) + 40, dt = T / n; z.fill(0);
    for (let j = -n; j <= n; j++) {
      const t = j * dt, k = 1 + t * t, p = Math.sqrt(k) * (c + t * q), A = k * push(t, froude, aspect) * dt, cs = Math.cos(p * dr), sn = Math.sin(p * dr); let x = A * Math.cos(p * r0), y = A * Math.sin(p * r0);
      for (let i = 0; i < m; i++) { z[i] += y; const w = x * cs - y * sn; y = y * cs + x * sn; x = w; }
    }
    let s = 0; for (let i = 0; i < m; i++) s += z[i] * z[i] * (r0 + i * dr); out.push([a, Math.sqrt(s / m)]);
  }
  const top = Math.max(...out.map((p) => p[1])); return out.map(([a, h]) => [a, h / top]);
}
export const peak = (list) => list.reduce((a, p) => (p[1] > a[1] ? p : a))[0];
/** Phases at which stationary phase puts the crests of that field: 2πN − 3π/4 on the transverse arcs, 2πN − π/4 on the divergent arcs. */
export const CREST = { transverse: -0.75 * Math.PI, divergent: -0.25 * Math.PI };
/** Largest wave: wave normals up to 35.26° make transverse crests, steeper ones divergent crests. */
export const TURN = Math.asin(1 / Math.sqrt(3));
/** Where the energy of the wave sent at angle th from a point the boat left a time ago now lies, for a boat path of length 1, and the angle seen from the boat; ratio = group speed ÷ phase speed. */
export const sent = (th, ratio) => { const c = Math.cos(th), s = Math.sin(th), behind = 1 - ratio * c * c, side = ratio * c * s; return { crest: [c * c, c * s], energy: [ratio * c * c, side], angle: Math.atan2(side, behind) }; };
export const wedge = (ratio) => (ratio >= 1 ? null : Math.asin(ratio / (2 - ratio)));
/** Models of the angle of the brightest waves against the hull Froude number U/√(gL), in radians. */
export const cutoff = (F) => (F <= Math.sqrt(3 / (4 * Math.PI)) ? KELVIN : Math.atan(Math.sqrt(TAU * F * F - 1) / (4 * Math.PI * F * F - 1))); // Rabaud & Moisy 2013, eqs. 3a, 3b
export const twoEnds = (F, aspect) => Math.min(KELVIN, Math.max(0.073 / (F * F), 0.22 / (F * Math.sqrt(aspect)))); // Moisy & Rabaud 2014, eqs. 4, 5; aspect = length ÷ beam

/* ── 9.5 ── */
/** Surface tension of water against its vapour (N/m), IAPWS R1-76(2014); T in °C. */
export const tension = (T) => { const u = 1 - (T + 273.15) / 647.096; return 0.2358 * u ** 1.256 * (1 - 0.625 * u); };
/** Density of air-free water (kg/m³), Kell 1975; T in °C, 0 to 100. The reprint in NIST J. Res. 97, 335 (1992) prints the last coefficient as 16.897850e-3, a slip: only 16.87985e-3 gives the values of its own table (998.203 at 20 °C). */
export const density = (T) => (999.83952 + T * (16.945176 + T * (-7.9870401e-3 + T * (-46.170461e-6 + T * (105.56302e-9 - T * 280.54253e-12))))) / (1 + 16.87985e-3 * T);
/** Steady waves round a thin upright line at the origin, on deep water flowing toward +x at speed U, seen from above. A wave at angle th to the stream stands still if (q + 4i nu U1) k² − U1² k + g = 0
 *  with U1 = U cos th and q = sigma/rho. The root with positive imaginary part lies downstream, the other upstream. Directions with U1 below the slowest wave have waves that fade within a few
 *  millimetres; they are needed, because without them the sum has a sharp edge that shows up as false crossing crests.
 *  size (m) is the width of the smooth pressure patch that stands for the line. Grid: x from x0 to x1, y from 0 to y1. Returns null when U is below the slowest wave. */
export function lineWaves(U, { sigma, rho, nu = 1e-6, size = 0.001 }, { x0, x1, y1, nx, ny, n = 120, edge = 30 }) {
  const q = sigma / rho, slow = Math.sqrt(2 * Math.sqrt(G * q)); if (U <= slow) return null;
  const top = Math.acos(slow / U), z = new Float64Array(nx * ny), dx = (x1 - x0) / nx, dy = y1 / (ny - 1);
  const run = (k, fade, c, s, p, r, side) => { // adds Re[(p + ir) exp((ik − fade)|ξ|)] where ξ = x c + y s has the sign of side
    const grow = Math.exp(-fade * c * dx), cr = grow * Math.cos(k * c * dx), ci = grow * Math.sin(k * c * dx);
    for (let i = 0; i < ny; i++) {
      const y = i * dy, at = (-y * s / c - x0) / dx - 0.5, j = side > 0 ? Math.max(0, Math.ceil(at)) : Math.min(nx - 1, Math.floor(at)); if (j < 0 || j >= nx) continue;
      const d = Math.abs((x0 + (j + 0.5) * dx) * c + y * s), f = Math.exp(-fade * d); if (f < 1e-6) continue; let a = f * Math.cos(k * d), b = f * Math.sin(k * d);
      for (let o = i * nx + j, e = side > 0 ? i * nx + nx : i * nx - 1; o !== e; o += side) { z[o] += p * a - r * b; const t = a * cr - b * ci; b = b * cr + a * ci; a = t; }
    }
  };
  const wave = (th, w) => {
    const c = Math.cos(th), s = Math.sin(th), U1 = U * c, V = U1 * U1, qi = 4 * nu * U1, er = V * V - 4 * G * q, ei = -4 * G * qi, m = Math.hypot(er, ei), Rr = Math.sqrt(Math.max(0, (m + er) / 2)), Ri = -Math.sqrt(Math.max(0, (m - er) / 2)), den = 2 * (q * q + qi * qi), RR = Rr * Rr + Ri * Ri;
    for (const g of [-1, 1]) { // k = (V + gR) / 2(q + i qi)
      const a = V + g * Rr, b = g * Ri, kr = (a * q + b * qi) / den, ki = (b * q - a * qi) / den, u = (-(kr * kr - ki * ki) * size * size) / 4, v = (-2 * kr * ki * size * size) / 4, h = (w * Math.exp(u)) / RR;
      const A = kr * Math.cos(v) - ki * Math.sin(v), B = kr * Math.sin(v) + ki * Math.cos(v), X = h * (A * Rr + B * Ri), Y = h * (B * Rr - A * Ri), side = ki > 0 ? 1 : -1; // k exp(−k² size²/4) / R = X + iY
      if (side > 0) run(kr, ki, c, s, -Y, X, 1); else run(-kr, -ki, c, s, -Y, X, -1); // Re[i (X + iY) exp(ikξ)]
    }
  };
  for (let j = 0; j < n; j++) { const ph = ((j + 0.5) / n - 0.5) * Math.PI; wave(top * Math.sin(ph), (top * Math.cos(ph) * Math.PI) / n); }
  for (let j = 0; j < edge; j++) { const s = (j + 0.5) / edge, span = Math.PI / 2 - top, th = top + span * s * s, w = (2 * span * s) / edge; wave(th, w); wave(-th, w); }
  return { z, nx, ny, x0, x1, y1 };
}
