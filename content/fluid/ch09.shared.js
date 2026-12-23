// FLUID9: water waves and compressible flow. SI units unless a comment says otherwise.
export const G = 9.81, TAU = 2 * Math.PI, RAD = Math.PI / 180, OMEGA = 7.292115e-5;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, s) => a + (b - a) * s;
/** Root of a continuous f on [a, b], where f(a) and f(b) have opposite signs. */
export function root(f, a, b, n = 80) { let fa = f(a); for (let i = 0; i < n; i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; }

/* ── 9.1, 9.2, 9.5  Surface waves: ω² = (gk + σk³/ρ) tanh kh ── */
export function surface(k, h, { g = G, sigma = 0, rho = 1000 } = {}) {
  const kh = k * h, th = Math.tanh(kh), s = (sigma / rho) * k * k, w = Math.sqrt((g + s) * k * th), c = w / k;
  const sech2 = kh > 20 ? 0 : 1 / Math.cosh(kh) ** 2;
  return { w, c, cg: ((g + 3 * s) * th + (g + s) * kh * sech2) / (2 * w), period: TAU / w };
}
/** Wavelength of the wave of frequency w. */
export const waveNumber = (w, h, o) => { let hi = 1; while (surface(hi, h, o).w < w) hi *= 2; return root((k) => surface(k, h, o).w - w, 1e-9, hi); };
/** First-order motion under η = a cos(kx − ωt) with still water at z = 0 and the bed at z = −h. */
export function under(k, h, a, x, z, t) {
  const { w } = surface(k, h), p = k * x - w * t, kh = k * h, e = Math.exp(k * z), r = Math.exp(-2 * k * (z + h)), d = 1 - Math.exp(-2 * kh); // cosh k(z+h)/sinh kh without overflow
  const X = (a * e * (1 + r)) / d, Z = (a * e * (1 - r)) / d;
  return { u: w * X * Math.cos(p), w: w * Z * Math.sin(p), X, Z, dx: -X * Math.sin(p), dz: Z * Math.cos(p) };
}
/** Path of one particle in that velocity field (fourth-order Runge–Kutta): includes the slow forward drift. */
export function path(k, h, a, x0, z0, time, n = 200) {
  const f = (x, z, t) => { const v = under(k, h, a, x, Math.min(z, a), t); return [v.u, v.w]; }, dt = time / n, out = [[x0, z0]]; let x = x0, z = z0;
  for (let i = 0; i < n; i++) { const t = i * dt, A = f(x, z, t), B = f(x + (dt / 2) * A[0], z + (dt / 2) * A[1], t + dt / 2), C = f(x + (dt / 2) * B[0], z + (dt / 2) * B[1], t + dt / 2), D = f(x + dt * C[0], z + dt * C[1], t + dt); x += (dt / 6) * (A[0] + 2 * B[0] + 2 * C[0] + D[0]); z += (dt / 6) * (A[1] + 2 * B[1] + 2 * C[1] + D[1]); out.push([x, z]); }
  return out;
}
export const stokesDrift = (k, h, a, z) => { const { w } = surface(k, h), s = Math.sinh(k * h); return (a * a * w * k * Math.cosh(2 * k * (z + h))) / (2 * s * s); };
/** Slowest capillary–gravity wave on deep water. */
export function slowest({ g = G, sigma, rho }) { const k = Math.sqrt((rho * g) / sigma); return { k, length: TAU / k, c: Math.sqrt(2 * Math.sqrt((g * sigma) / rho)) }; }
/** Waves that stand still in a stream of speed U: long gravity wave and short capillary wave, or null below the minimum speed. */
export function standing(U, { g = G, sigma, rho }) { const q = sigma / rho, d = U ** 4 - 4 * g * q; return d < 0 ? null : { gravity: (U * U - Math.sqrt(d)) / (2 * q), capillary: (U * U + Math.sqrt(d)) / (2 * q) }; }

/* ── 9.4 Ship waves on deep water. Lengths in U²/g; the ship is at the origin and the wake lies at x > 0. ── */
export const KELVIN = Math.asin(1 / 3);
/** Crest curve with phase P: where the wave with wavevector sec²θ (cos θ, sin θ) is seen. Its normal points downstream and back toward the track. */
export const crest = (P, th) => { const c = Math.cos(th), s = Math.sin(th); return [P * c * (1 + s * s), -P * c * c * s]; };
/** The two wave normals seen at angle psi from the track (transverse, divergent), or null outside the wedge. */
export function normals(psi) { const t = Math.tan(Math.abs(psi)); if (t > 1 / Math.sqrt(8) + 1e-12) return null; if (t < 1e-12) return [0, -Math.PI / 2]; const d = Math.sqrt(Math.max(0, 1 - 8 * t * t)); return [-Math.atan((1 - d) / (4 * t)), -Math.atan((1 + d) / (4 * t))]; }
/** Far wake of a Gaussian pressure patch, −∫ p̂(k) sec⁴θ sin k(x cosθ + y sinθ) dθ with k = sec²θ; froude = U/√(gL). Waves finer than the grid are left out. */
export function wake({ froude, x1, y1, nx, ny }) {
  const dx = x1 / nx, dy = y1 / (ny - 1), kMax = Math.min((0.9 * Math.PI) / Math.max(dx, dy), 1 + 20 * froude * froude), T = Math.sqrt(kMax - 1), n = Math.ceil((2 * T * (y1 * 2 * T + x1)) / 0.9) + 60, dt = (2 * T) / n, z = new Float64Array(nx * ny);
  for (let j = 0; j <= n; j++) {
    const t = -T + j * dt, k = 1 + t * t, r = Math.sqrt(k), roll = k > 0.7 * kMax ? 0.5 + 0.5 * Math.cos((Math.PI * (k / kMax - 0.7)) / 0.3) : 1;
    const amp = -k * Math.exp(-((k / (froude * froude * TAU)) ** 2)) * roll * dt * (j && j < n ? 1 : 0.5), cx = Math.cos(r * dx), sx = Math.sin(r * dx);
    for (let i = 0; i < ny; i++) { const p = r * (0.5 * dx + i * dy * t); let c = amp * Math.cos(p), s = amp * Math.sin(p); for (let q = i * nx, e = q + nx; q < e; q++) { z[q] += s; const m = c * cx - s * sx; s = s * cx + c * sx; c = m; } }
  }
  return { z, nx, ny, x1, y1 };
}
/** Angle from the track at which the wake is highest, looking between two distances. */
export function wakeAngle({ z, nx, ny, x1, y1 }, r0 = 0.5, r1 = 0.95) {
  let best = [0, 0]; for (let a = 0; a <= 24; a += 0.25) { let s = 0, m = 0; for (let q = 0; q < 200; q++) { const r = lerp(r0, r1, q / 199) * x1, x = r * Math.cos(a * RAD), y = r * Math.sin(a * RAD), i = Math.round(x / x1 * nx - 0.5), j = Math.round(y / y1 * (ny - 1)); if (i >= 0 && i < nx && j < ny) { s += z[j * nx + i] ** 2 * r; m++; } } if (m && s / m > best[0]) best = [s / m, a]; }
  return best[1];
}

/* ── 9.6 Shallow water: h_t + (hu)_x = 0, (hu)_t + (hu² + gh²/2)_x = 0 ── */
/** Exact dam break: still water of depth hl behind the dam at x = 0 and hr in front. */
export function dam(hl, hr) {
  const c = Math.sqrt(G * hl); if (!(hr > 0)) return { hm: 0, um: 2 * c, front: 2 * c, c, hr: 0, hl };
  const jump = (h) => (h - hr) * Math.sqrt((G * (h + hr)) / (2 * h * hr)), hm = hr >= hl ? hl : root((h) => 2 * (c - Math.sqrt(G * h)) - jump(h), hr, hl), um = 2 * (c - Math.sqrt(G * hm));
  return { hm, um, front: hr >= hl ? c : (hm * um) / (hm - hr), c, hr, hl };
}
export function damAt(d, x, t) {
  if (t <= 0) return x < 0 ? { h: d.hl, u: 0 } : { h: d.hr, u: 0 };
  const s = x / t; if (s <= -d.c) return { h: d.hl, u: 0 }; if (s >= d.front) return { h: d.hr, u: 0 };
  if (s <= d.um - Math.sqrt(G * d.hm)) return { h: (2 * d.c - s) ** 2 / (9 * G), u: (2 / 3) * (d.c + s) }; return { h: d.hm, u: d.um };
}
const flux = (h, q) => { const u = h > 1e-9 ? q / h : 0; return [q, q * u + 0.5 * G * h * h, u, Math.sqrt(G * h)]; };
/** One finite-volume step (Harten–Lax–van Leer fluxes, closed ends). h and q are updated in place; returns the time step. */
export function shallowStep(h, q, dx, limit = 0.9, most = Infinity) {
  const n = h.length, A = new Float64Array(n + 1), B = new Float64Array(n + 1); let top = 1e-9;
  for (let i = 0; i <= n; i++) {
    const hl = i ? h[i - 1] : h[0], ql = i ? q[i - 1] : -q[0], hr = i < n ? h[i] : h[n - 1], qr = i < n ? q[i] : -q[n - 1], [a1, b1, ul, cl] = flux(hl, ql), [a2, b2, ur, cr] = flux(hr, qr);
    const sl = Math.min(ul - cl, hr > 1e-9 ? ur - cr : ul - cl), sr = Math.max(ur + cr, hr > 1e-9 ? ul + cl : ul + 2 * cl); top = Math.max(top, Math.abs(sl), Math.abs(sr));
    if (sl >= 0) { A[i] = a1; B[i] = b1; } else if (sr <= 0) { A[i] = a2; B[i] = b2; } else { A[i] = (sr * a1 - sl * a2 + sl * sr * (hr - hl)) / (sr - sl); B[i] = (sr * b1 - sl * b2 + sl * sr * (qr - ql)) / (sr - sl); }
  }
  const dt = Math.min(most, (limit * dx) / top); for (let i = 0; i < n; i++) { h[i] = Math.max(0, h[i] - (dt / dx) * (A[i + 1] - A[i])); q[i] = h[i] > 1e-9 ? q[i] - (dt / dx) * (B[i + 1] - B[i]) : 0; } return dt;
}

/* ── 9.7 Hydraulic jump on a flat bed ── */
export function hydraulicJump(h1, froude) {
  const u1 = froude * Math.sqrt(G * h1), h2 = (h1 / 2) * (Math.sqrt(1 + 8 * froude * froude) - 1), u2 = (u1 * h1) / h2;
  return { h1, h2, u1, u2, froude2: u2 / Math.sqrt(G * h2), loss: (h2 - h1) ** 3 / (4 * h1 * h2), head1: h1 + u1 * u1 / (2 * G), head2: h2 + u2 * u2 / (2 * G) };
}

/* ── 9.8 Korteweg–de Vries. Scaled form u_t + 6uu_x + u_xxx = 0; on water of depth h, η = (2h/3)u, X = (x − c₀t)/h, T = c₀t/6h. ── */
export function twoSolitons(k1, k2, X, T, d1 = 0, d2 = 0) {
  const A = ((k1 - k2) / (k1 + k2)) ** 2, a = k1 * X - k1 ** 3 * T + d1, b = k2 * X - k2 ** 3 * T + d2, top = Math.max(0, a, b, a + b);
  const e0 = Math.exp(-top), e1 = Math.exp(a - top), e2 = Math.exp(b - top), e3 = A * Math.exp(a + b - top), F = e0 + e1 + e2 + e3, K = k1 + k2, F1 = (k1 * e1 + k2 * e2 + K * e3) / F, F2 = (k1 * k1 * e1 + k2 * k2 * e2 + K * K * e3) / F;
  return 2 * (F2 - F1 * F1);
}
export const solitonShift = (k1, k2) => { const s = 2 * Math.log((k1 + k2) / Math.abs(k1 - k2)); return { fast: s / Math.max(k1, k2), slow: -s / Math.min(k1, k2) }; };
/** In-place radix-2 Fourier transform; sign −1 forward, +1 inverse (unscaled). */
export function fft(re, im, sign = -1) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) { const H = len >> 1, wr = Math.cos(TAU / len), wi = sign * Math.sin(TAU / len); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = i; k < i + H; k++) { const m = k + H, xr = re[m] * cr - im[m] * ci, xi = re[m] * ci + im[m] * cr; re[m] = re[k] - xr; im[m] = im[k] - xi; re[k] += xr; im[k] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
}
/** Zabusky and Kruskal's experiment: u_t + uu_x + δ²u_xxx = 0 on a ring of length 2 from u = cos πx. Fourier method, integrating factor, RK4. */
export function recurrence({ delta = 0.022, end = 3.6 / Math.PI, frames = 180, n = 256, steps = 9000 } = {}) {
  const dt = end / steps, K = Array.from({ length: n }, (_, i) => Math.PI * (i < n / 2 ? i : i === n / 2 ? 0 : i - n)), keep = K.map((k) => Math.abs(k) < (Math.PI * n) / 3), E = K.map((k) => [Math.cos(delta * delta * k ** 3 * dt / 2), Math.sin(delta * delta * k ** 3 * dt / 2)]);
  let a = new Float64Array(n), b = new Float64Array(n); for (let i = 0; i < n; i++) a[i] = Math.cos((TAU * i) / n); fft(a, b); const R = new Float64Array(n), I = new Float64Array(n);
  const N = (ar, ai) => { R.set(ar); I.set(ai); fft(R, I, 1); for (let i = 0; i < n; i++) { const u = R[i] / n; R[i] = (u * u) / 2; I[i] = 0; } fft(R, I); const x = new Float64Array(n), y = new Float64Array(n); for (let i = 0; i < n; i++) if (keep[i]) { x[i] = K[i] * I[i]; y[i] = -K[i] * R[i]; } return [x, y]; };
  const turn = ([x, y], m) => { const p = new Float64Array(n), q = new Float64Array(n); for (let i = 0; i < n; i++) { let [c, s] = E[i]; if (m === 2) [c, s] = [c * c - s * s, 2 * c * s]; p[i] = x[i] * c - y[i] * s; q[i] = x[i] * s + y[i] * c; } return [p, q]; };
  const add = ([x, y], [p, q], s) => [x.map((v, i) => v + s * p[i]), y.map((v, i) => v + s * q[i])], out = [], every = Math.round(steps / frames);
  const save = () => { R.set(a); I.set(b); fft(R, I, 1); out.push(Float64Array.from(R, (v) => v / n)); }; save();
  for (let s = 1; s <= steps; s++) {
    const u = [a, b], half = turn(u, 1), k1 = N(a, b), t1 = turn(k1, 1), k2 = N(...add(half, t1, dt / 2)), k3 = N(...add(half, k2, dt / 2)), full = turn(u, 2), k4 = N(...add(full, turn(k3, 1), dt));
    let r = add(full, turn(k1, 2), dt / 6); r = add(r, turn(k2, 1), dt / 3); r = add(r, turn(k3, 1), dt / 3); [a, b] = add(r, k4, dt / 6); if (s % every === 0) save();
  }
  return { frames: out, n, dt: dt * every };
}

/* ── 9.9 Internal waves ── */
/** Interface between a light layer (h1, r1) over a heavy one (h2, r2) under a rigid lid. */
export function interfaceWave(k, { h1, h2, r1, r2 }) { const w = Math.sqrt((G * k * (r2 - r1)) / (r2 / Math.tanh(k * h2) + r1 / Math.tanh(k * h1))); return { w, c: w / k }; }
export const interfaceSpeed = ({ h1, h2, r1, r2 }) => Math.sqrt((G * (r2 - r1) * h1 * h2) / (r1 * h2 + r2 * h1));
/** Height of the streamline that began at z, in steady flow U with constant N over the hill H/(1 + x²/a²). Linear; energy leaves upward. */
export function lee({ N, U, a, H }, x, z, n = 240) {
  const l = N / U, top = Math.max(12 / a, 0), dk = top / n; let s = 0;
  for (let i = 0; i < n; i++) { const k = (i + 0.5) * dk, A = Math.exp(-k * a) * dk; s += k < l ? A * Math.cos(k * x + Math.sqrt(l * l - k * k) * z) : A * Math.exp(-Math.sqrt(k * k - l * l) * z) * Math.cos(k * x); }
  return H * a * s;
}

/* ── 9.10 Rossby–Haurwitz waves on a sphere ── */
/** Associated Legendre function, scaled to a largest value of 1. */
export function legendre(n, m) {
  const P = (mu) => { let p = 1; const s = Math.sqrt(Math.max(0, 1 - mu * mu)); for (let i = 1; i <= m; i++) p *= (2 * i - 1) * s; if (n === m) return p; let q = mu * (2 * m + 1) * p; for (let l = m + 2; l <= n; l++) { const r = ((2 * l - 1) * mu * q - (l + m - 1) * p) / (l - m); p = q; q = r; } return q; };
  let top = 0; for (let i = 0; i <= 2000; i++) top = Math.max(top, Math.abs(P(-1 + i / 1000))); return (mu) => P(mu) / top;
}
/** Eastward turning rate (rad/s, relative to the ground) of a pattern of degree n when the air itself turns at rate alpha. */
export const haurwitz = (n, alpha = 0, Om = OMEGA) => alpha - (2 * (Om + alpha)) / (n * (n + 1));

/* ── 9.11 Sound ── */
export const RGAS = 8.314462618;
export const GASES = { air: { M: 0.0289652, gamma: 1.4 }, helium: { M: 0.0040026, gamma: 5 / 3 }, argon: { M: 0.039948, gamma: 5 / 3 }, 'carbon dioxide': { M: 0.0440095, gamma: 1.29 } };
export const soundSpeed = ({ M, gamma }, T) => Math.sqrt((gamma * RGAS * T) / M);

/* ── 9.12 Steepening: u_t + uu_x = νu_xx ── */
/** Exact solution from u(x, 0) = sin x by the Cole–Hopf formula, a ratio of two Gaussian averages. */
export function burgers(x, t, nu, n = 900) {
  if (t <= 0) return Math.sin(x); const w = Math.min(Math.PI + 1.2, 1.2 * t + 7 * Math.sqrt(2 * nu * t)), E = (y) => (x - y) ** 2 / (4 * nu * t) + (1 - Math.cos(y)) / (2 * nu); let low = Infinity, a = 0, b = 0;
  const e = new Float64Array(n + 1); for (let i = 0; i <= n; i++) { e[i] = E(x - w + (2 * w * i) / n); if (e[i] < low) low = e[i]; }
  for (let i = 0; i <= n; i++) { const g = Math.exp(low - e[i]) * (i && i < n ? 1 : 0.5); a += g; b += g * (w - (2 * w * i) / n); } return b / (a * t);
}
/** Without viscosity: every point carries its own u. The curve folds over after t = 1. */
export const folded = (t, n = 400) => Array.from({ length: n + 1 }, (_, i) => { const x = -Math.PI + (TAU * i) / n; return [x + t * Math.sin(x), Math.sin(x)]; });
export const steadyShock = (x, t, u1, u2, nu) => { const m = (u1 + u2) / 2, d = u1 - u2; return m - (d / 2) * Math.tanh((d * (x - m * t)) / (4 * nu)); };

/* ── 9.13, 9.14, 9.15 Compressible flow of a perfect gas ── */
export const machAngle = (M) => Math.asin(1 / M);
export function normalShock(M, g = 1.4) {
  const m = M * M, p = 1 + ((2 * g) / (g + 1)) * (m - 1), r = ((g + 1) * m) / ((g - 1) * m + 2), M2 = Math.sqrt(((g - 1) * m + 2) / (2 * g * m - g + 1)), s = Math.log(p) / (g - 1) - (g / (g - 1)) * Math.log(r); // entropy rise / specific gas constant
  return { p, r, T: p / r, M2, s, total: Math.exp(-s) };
}
export const isentropic = (M, g = 1.4) => { const T = 1 / (1 + ((g - 1) / 2) * M * M); return { T, p: T ** (g / (g - 1)), r: T ** (1 / (g - 1)) }; }; // static ÷ total
export const areaRatio = (M, g = 1.4) => (1 / M) * ((2 / (g + 1)) * (1 + ((g - 1) / 2) * M * M)) ** ((g + 1) / (2 * (g - 1)));
export const machOf = (A, supersonic, g = 1.4) => (A <= 1 ? 1 : supersonic ? root((M) => areaRatio(M, g) - A, 1, 60) : root((M) => A - areaRatio(M, g), 1e-6, 1));
/** Quasi-one-dimensional nozzle: area(s) for 0 ≤ s ≤ 1, smallest (= 1) at s = throat. back = outside pressure ÷ reservoir pressure. */
export function nozzle(area, throat, back, g = 1.4) {
  const Ae = area(1), sub = isentropic(machOf(Ae, false, g), g).p, sup = machOf(Ae, true, g), design = isentropic(sup, g).p, atExit = design * normalShock(sup, g).p, base = { sub, atExit, design, sup };
  const plain = (star, fast) => (s) => { const M = machOf(area(s) / star, fast && s > throat, g); return { M, p: isentropic(M, g).p }; };
  if (back >= 1) return { ...base, regime: 'still', flow: 0, at: () => ({ M: 0, p: 1 }) };
  if (back >= sub) { const Me = Math.sqrt((2 / (g - 1)) * (back ** (-(g - 1) / g) - 1)), star = Ae / areaRatio(Me, g); return { ...base, regime: 'subsonic', flow: star, at: plain(star, false) }; }
  if (back < atExit) return { ...base, regime: back > design * 1.0001 ? 'overexpanded' : back < design / 1.0001 ? 'underexpanded' : 'design', flow: 1, at: plain(1, true) };
  const exit = (s) => { const n = normalShock(machOf(area(s), true, g), g), star = 1 / n.total; return isentropic(machOf(Ae / star, false, g), g).p * n.total; }, shock = root((s) => exit(s) - back, throat + 1e-9, 1), n = normalShock(machOf(area(shock), true, g), g), before = plain(1, true);
  return { ...base, regime: 'shock', flow: 1, shock, strength: n, at: (s) => { if (s <= shock) return before(s); const M = machOf(area(s) * n.total, false, g); return { M, p: isentropic(M, g).p * n.total }; } };
}
