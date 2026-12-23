// Models for FLUID 9.9 (dead water, vertical modes, lee waves), 9.10 (planetary waves) and 9.11 (sound in a tube). SI units.
import { G, OMEGA, RGAS, TAU, clamp, haurwitz, interfaceSpeed, interfaceWave, legendre, root } from './ch09.shared.js';

/* ── 9.9 Dead water ── */
/** Interface height ÷ hull depth for one wavenumber (hull shape cos kx on the lid, water passing at speed U). Its denominator vanishes where c(k) = U. */
export const hullResponse = (k, U, L) => ({ top: (L.r1 * U * U * k) / Math.sinh(k * L.h1), bottom: U * U * k * (L.r1 / Math.tanh(k * L.h1) + L.r2 / Math.tanh(k * L.h2)) - G * (L.r2 - L.r1) });
/** Steady interface behind a shallow hull (draft d, half-width s, bell-shaped) towed at speed U over two layers. Two-dimensional, linear, rigid lid.
 *  x runs astern. Waves have energy slower than their crests, so the wave with c(k) = U is found only at x > 0. */
export function deadWater({ U, L, s = 0.05, d = 0.005 }, x0 = -0.6, x1 = 2.4, n = 240) {
  const c0 = interfaceSpeed(L), V = Math.abs(U / c0 - 1) < 1e-3 ? c0 * (U < c0 ? 0.999 : 1.001) : U, wave = (U) => (U < c0 ? root((k) => interfaceWave(k, L).c - U, 1e-3, 5000) : null);
  const top = (k) => -hullResponse(k, V, L).top * d * s * Math.sqrt(TAU) * Math.exp(-((k * s) ** 2) / 2), bottom = (k) => hullResponse(k, V, L).bottom;
  const p = wave(V), m = p ? Math.max(20, Math.ceil(p / 0.25)) : 0, dk = p ? p / m : 0.2, K = Math.max(p ? 2 * p : 0, Math.min(8 / s, 1200)), N = Math.ceil(K / dk), eta = new Float64Array(n + 1), dx = (x1 - x0) / n;
  for (let j = 0; j < N; j++) { // midpoints sit symmetrically about the pole, which gives the principal value
    const k = (j + 0.5) * dk, g = ((top(k) / bottom(k)) * dk) / Math.PI; if (!(Math.abs(g) > 1e-9)) continue; let c = g * Math.cos(k * x0), q = g * Math.sin(k * x0); const cd = Math.cos(k * dx), sd = Math.sin(k * dx);
    for (let i = 0; i <= n; i++) { eta[i] += c; const t = c * cd - q * sd; q = q * cd + c * sd; c = t; }
  }
  let R = 0; if (p) { const e = 1e-5 * p; R = (top(p) * 2 * e) / (bottom(p + e) - bottom(p - e)); for (let i = 0; i <= n; i++) eta[i] -= R * Math.sin(p * (x0 + i * dx)); } // cancels the wave ahead, doubles it astern
  const k = wave(U); return { c0, k, length: k ? TAU / k : null, train: 2 * Math.abs(R), eta, x0, dx, near: V !== U };
}

/* ── 9.9 Vertical modes, constant N between a floor at z = 0 and a lid at z = H ── */
export const modeWave = (N, H, n, length) => { const k = TAU / length, m = (n * Math.PI) / H, w = (N * k) / Math.hypot(k, m); return { k, m, w, c: w / k, period: TAU / w, longest: (N * H) / (n * Math.PI) }; };

/* ── 9.9 Wind over a ridge ── */
/** Wavenumbers of trapped lee waves: large stability parameter l1 below height H, small l2 above. */
export function trapped(l1, l2, H) {
  const out = [], q = Math.sqrt(Math.max(0, l1 * l1 - l2 * l2)), f = (m) => m * Math.cos(m * H) + Math.sqrt(Math.max(0, q * q - m * m)) * Math.sin(m * H);
  for (let j = 1; ((j - 0.5) * Math.PI) / H < q; j++) { const m = root(f, ((j - 0.5) * Math.PI) / H, Math.min((j * Math.PI) / H, q)); out.push(Math.sqrt(l1 * l1 - m * m)); } return out;
}
/** Height change ζ (per metre of ridge height) of air that began at level z, on a grid. Uniform wind U over the ridge 1/(1 + x²/a²); N1 below H, N2 above.
 *  Fourier integral with weak friction (rate fr), upper layer radiating or decaying. */
export function ridgeFlow({ N1, N2, U, a, H, fr = 5e-5 }, [x0, x1], nx, zs) {
  const l1 = N1 / U, l2 = N2 / U, dx = (x1 - x0) / nx, far = Math.max(-x0, x1), kMax = 9 / a, out = zs.map(() => new Float64Array(nx + 1)), parts = [];
  const seg = (p, q, n) => { q = Math.min(q, kMax); if (q > p) parts.push([p, (q - p) / n, n]); }; if (l2 > 0) seg(0, l2, 220); seg(l2, Math.max(l1, l2 + 1e-9), 450); seg(Math.max(l1, l2), kMax, Math.ceil(clamp((kMax - l1) * far * 0.8, 60, 1500)));
  const sqrt = (re, im) => { const r = Math.hypot(re, im), p = Math.sqrt((r + re) / 2), q = Math.sqrt((r - re) / 2); return im < 0 ? [p, -q] : [p, q]; }, mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const r = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / r, (a[1] * b[0] - a[0] * b[1]) / r]; };
  const cs = ([p, q], z) => { const e = Math.exp(q * z), f = 1 / e, c = Math.cos(p * z), s = Math.sin(p * z); return [[(c * (e + f)) / 2, (-s * (e - f)) / 2], [(s * (e + f)) / 2, (c * (e - f)) / 2]]; };
  for (const [p, dk, n] of parts) for (let i = 0; i < n; i++) {
    const k = p + (i + 0.5) * dk, g = a * Math.exp(-k * a) * dk; if (g < 1e-7) break;
    const t = fr / (U * k), r = 1 / (1 + t * t), m1 = sqrt(l1 * l1 * r - k * k, l1 * l1 * r * t); let m2 = sqrt(l2 * l2 * r - k * k, l2 * l2 * r * t); if (m2[1] < 0) m2 = [-m2[0], -m2[1]];
    // below H: ζ = cos m₁z + A sin m₁z; above: ζ(H) e^{i m₂(z − H)}. ζ and ζ_z match at H.
    const deep = m1[1] * H > 18, [C, S] = cs(m1, deep ? 0 : H), im2 = [-m2[1], m2[0]], A = deep ? [0, 1] : div([mul(m1, S)[0] + mul(im2, C)[0], mul(m1, S)[1] + mul(im2, C)[1]], [mul(m1, C)[0] - mul(im2, S)[0], mul(m1, C)[1] - mul(im2, S)[1]]);
    const low = (z) => { if (deep) { const e = Math.exp(-m1[1] * z); return [e * Math.cos(m1[0] * z), e * Math.sin(m1[0] * z)]; } const [c, s] = cs(m1, z), q = mul(A, s); return [c[0] + q[0], c[1] + q[1]]; }, edge = low(H);
    const c0 = Math.cos(k * x0), s0 = Math.sin(k * x0), cd = Math.cos(k * dx), sd = Math.sin(k * dx);
    zs.forEach((z, j) => {
      let v; if (z <= H) v = low(z); else { const e = Math.exp(-m2[1] * (z - H)), b = m2[0] * (z - H); v = mul(edge, [e * Math.cos(b), e * Math.sin(b)]); }
      if (Math.abs(v[0]) + Math.abs(v[1]) < 1e-3) return; let c = g * (v[0] * c0 - v[1] * s0), s = g * (v[0] * s0 + v[1] * c0); const row = out[j]; for (let q = 0; q <= nx; q++) { row[q] += c; const w = c * cd - s * sd; s = c * sd + s * cd; c = w; }
    });
  }
  return out;
}

/** Largest squeeze −∂ζ/∂z in a ridgeFlow table. Drawn with ripples × s, the layers keep a share 1 − s·(ridge height)·squeeze of their spacing; below 0 they would cross. */
export const squeeze = (Z, zs) => { let m = 0; for (let j = 1; j < zs.length; j++) Z[j].forEach((q, i) => { m = Math.max(m, (Z[j - 1][i] - q) / (zs[j] - zs[j - 1])); }); return m; };

/* ── 9.10 One Rossby–Haurwitz wave, exact at any strength ── */
export const EARTH = 6.371e6, DAY = 86400;
/** Vorticity ζ̂ P(sin φ) cos m(λ − ct) on air turning at rate alpha. strength 1: contours of f + ζ begin to overturn (latitudes below 64°). */
export function haurwitzWave(n, m, strength, alpha = 0) {
  const P = legendre(n, m), e = 1e-5, dP = (u) => (P(Math.min(1, u + e)) - P(Math.max(-1, u - e))) / (Math.min(1, u + e) - Math.max(-1, u - e)); let steep = 0, best = [0, 0];
  for (let u = -0.9; u <= 0.9; u += 0.005) steep = Math.max(steep, Math.abs(dP(u))); for (let u = 0.3; u <= 0.85; u += 0.005) if (Math.abs(P(u)) > best[0]) best = [Math.abs(P(u)), u];
  const zeta = (strength * 2 * OMEGA) / steep, c = haurwitz(n, alpha), L = n * (n + 1), spin = 2 * (OMEGA + alpha), q0 = spin * best[1];
  const relative = (la, mu, t) => zeta * P(mu) * Math.cos(m * (la - c * t)), total = (la, mu, t) => spin * mu + relative(la, mu, t); // total = f + ζ
  const flow = (la, mu, t) => [(zeta / L) * dP(mu) * Math.cos(m * (la - c * t)) + alpha, (zeta / L) * m * P(mu) * Math.sin(m * (la - c * t))]; // dλ/dt, d(sin φ)/dt
  const line = (la, t) => root((mu) => total(la, mu, t) - q0, -0.97, 0.97, 40); // latitude (sine) where f + ζ = q0
  let wind = 0; for (let u = -0.98; u <= 0.98; u += 0.01) { const w = Math.sqrt(1 - u * u); wind = Math.max(wind, ((zeta * EARTH) / L) * Math.max(Math.abs(dP(u)) * w, (m * Math.abs(P(u))) / w)); }
  /** Follow one column with the flow alone. Returns [time, longitude, sin latitude]. */
  const follow = (la, mu, end, steps = 600) => { const out = [[0, la, mu]], h = end / steps; for (let i = 0; i < steps; i++) { const t = i * h, a = flow(la, mu, t), b = flow(la + (h / 2) * a[0], mu + (h / 2) * a[1], t + h / 2), d = flow(la + (h / 2) * b[0], mu + (h / 2) * b[1], t + h / 2), f = flow(la + h * d[0], mu + h * d[1], t + h); la += (h / 6) * (a[0] + 2 * b[0] + 2 * d[0] + f[0]); mu += (h / 6) * (a[1] + 2 * b[1] + 2 * d[1] + f[1]); out.push([t + h, la, mu]); } return out; };
  return { P, zeta, c, spin, q0, mu0: best[1], relative, total, flow, line, follow, wind };
}
/** Period in solar days of the simple formula, −2Ωm/(n(n+1)). */
export const simplePeriod = (n, m) => (TAU * n * (n + 1)) / (2 * OMEGA * m) / DAY;
/** Westward planetary waves of a shallow layer of depth h on the rotating sphere (Laplace's tidal equations as a symmetric matrix over spherical harmonics).
 *  eig must return {values (largest first), vecs}. Result for n − m = 0…4: period in days, and the pressure as amplitudes of normalised harmonics. */
export function tidalModes(m, h, eig, terms = 11) {
  const eps = (4 * OMEGA * OMEGA * EARTH * EARTH) / (G * h), e = (n) => Math.sqrt(((n * n - m * m) * (n * n - 1)) / (4 * n * n - 1)) / n, out = [];
  for (const odd of [0, 1]) { // ψ at n = m + odd, m + odd + 2, …; divergence and height at the other degrees
    const A = Array.from({ length: terms }, (_, i) => m + odd + 2 * i), B = Array.from({ length: terms }, (_, i) => m + 1 - odd + 2 * i), N = 3 * terms, M = Array.from({ length: N }, () => new Array(N).fill(0));
    A.forEach((n, i) => { M[i][i] = -m / (n * (n + 1)); B.forEach((q, j) => { if (Math.abs(q - n) === 1) M[i][terms + j] = M[terms + j][i] = e(Math.max(n, q)); }); });
    B.forEach((n, j) => { M[terms + j][terms + j] = -m / (n * (n + 1)); M[terms + j][2 * terms + j] = M[2 * terms + j][terms + j] = -Math.sqrt((n * (n + 1)) / eps); });
    const E = eig(M); A.forEach((n, i) => { if (n > m + 4) return; const q = 2 * terms - 1 - i; out[n - m] = { n, period: TAU / (2 * OMEGA * -E.values[q]) / DAY, sigma: E.values[q], pressure: B.map((d, j) => [d, E.vecs[q][2 * terms + j]]) }; }); // `terms` fast westward gravity waves lie below, one per divergence degree
  }
  return out;
}
/** Σ cₙ P̄ₙᵐ(μ) with P̄ normalised over the sphere, scaled to a largest value of 1. */
export function harmonicSum(m, coef) {
  const top = Math.max(...coef.map(([n]) => n)), e = (n) => Math.sqrt((n * n - m * m) / (4 * n * n - 1)), F = (mu) => { let p = 1; const s = Math.sqrt(Math.max(0, 1 - mu * mu)); for (let i = 1; i <= m; i++) p *= s * Math.sqrt((2 * i + 1) / (2 * i)); const v = { [m]: p }; let a = 0, b = p; for (let n = m + 1; n <= top; n++) { const c = (mu * b - e(n - 1) * a) / e(n); v[n] = c; a = b; b = c; } return coef.reduce((q, [n, c]) => q + c * v[n], 0); };
  const T = Float64Array.from({ length: 401 }, (_, i) => F(-1 + i / 200)), big = T.reduce((q, x) => (Math.abs(x) > Math.abs(q) ? x : q), 0); return (mu) => { const u = clamp((mu + 1) * 200, 0, 399.999), i = Math.floor(u); return ((1 - u + i) * T[i] + (u - i) * T[i + 1]) / big; };
}

/* ── 9.11 A pulse in a closed tube, from Newton's law for thin slices of gas ── */
/** The mark sits where even the slowest gas offered (carbon dioxide at 200 K, fixed temperature) brings the echo back before `end`. The stroke is small, so that steepening (9.12) adds only about 0.02 m/s. */
export const TUBE = { length: 3, push: 1e-3, stroke: 1e-5, near: 0.5, far: 2, mark: 2.3, end: 0.02 };
/** Slices of gas with p = p₀(ρ/ρ₀)^power; the piston moves in by `stroke` during `push`. About `frames` moments are kept. No sound speed is put in: `safe` only sets the time step. */
export function gasTube({ p0, rho0, power }, want = 280) {
  const { length: X, push, stroke, near, far, end } = TUBE, safe = Math.sqrt((power * p0) / rho0) * 1.02, n = clamp(Math.ceil((28 * X) / (push * safe)), 120, 400), dx = X / n, need = (end * safe) / dx, per = Math.max(1, Math.floor(need / want)), frames = Math.ceil(need / per), steps = per * frames, dt = end / steps, x = new Float64Array(n + 1), v = new Float64Array(n + 1), p = new Float64Array(n), P = new Float32Array((frames + 1) * n), S = new Float32Array((frames + 1) * (n + 1));
  const g2 = (power * (power + 1)) / 2, g3 = (g2 * (power + 2)) / 3, law = (e) => p0 * e * (-power + e * (g2 - e * g3)); // p₀[(1 + e)^−power − 1] for stretch |e| < 0.01, to about one part in a million
  const drive = (t) => { const s = clamp(t / push, 0, 1); return stroke * (s - Math.sin(TAU * s) / TAU); }, ears = [near, far].map((q) => Math.round(q / dx - 0.5)), top = [0, 0], at = [0, 0], done = [false, false], last = [0, 0], prev = [0, 0];
  for (let s = 1; s <= steps; s++) {
    for (let i = 0; i < n; i++) p[i] = law((x[i + 1] - x[i]) / dx);
    ears.forEach((c, j) => { if (done[j]) return; const q = p[c]; if (last[j] > 5e-6 * p0 && last[j] > q) { const a = prev[j] - 2 * last[j] + q; at[j] = (s - 2 + (0.5 * (prev[j] - q)) / a) * dt; top[j] = last[j]; done[j] = true; } prev[j] = last[j]; last[j] = q; }); // time of the first pressure peak
    for (let i = 1; i < n; i++) { v[i] += ((p[i - 1] - p[i]) / (rho0 * dx)) * dt; x[i] += v[i] * dt; } x[0] = drive(s * dt);
    if (s % per === 0) { const f = s / per; for (let i = 0; i < n; i++) P[f * n + i] = law((x[i + 1] - x[i]) / dx); S.set(x, f * (n + 1)); }
  }
  return { n, frames, dt: end / frames, dx, P, S, top: top[0], speed: done[1] ? ((ears[1] - ears[0]) * dx) / (at[1] - at[0]) : null, at };
}
export const density = (M, p, T) => (p * M) / (RGAS * T);
