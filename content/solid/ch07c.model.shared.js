// Models for SOLID 7.9–7.11: beam vibration, two published footbridge models, thin plates. No drawing here.
// Convention of chapter 6: y up, loads positive downward, sagging moment positive, so EI v'' = +M.
export const TAU = 2 * Math.PI, RAD = Math.PI / 180;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function bisect(f, a, b, n = 60) { let fa = f(a); for (let i = 0; i < n; i++) { const c = (a + b) / 2, fc = f(c); if (fa * fc <= 0) b = c; else { a = c; fa = fc; } } return (a + b) / 2; }

/* ── 7.9 slender beams ── x runs from 0 to 1 along the bar, m is the dimensionless wave number: ω = m² √(EI/ρA) / L² */
export const CASES = {
  cf: { name: 'clamped – free', left: 'c', right: 'f', f: (m) => Math.cos(m) + 1 / Math.cosh(m) },
  hh: { name: 'hinged – hinged', left: 'h', right: 'h', f: (m) => Math.sin(m) },
  ch: { name: 'clamped – hinged', left: 'c', right: 'h', f: (m) => Math.sin(m) - Math.cos(m) * Math.tanh(m) },
  cc: { name: 'clamped – clamped', left: 'c', right: 'c', f: (m) => Math.cos(m) - 1 / Math.cosh(m) },
  ff: { name: 'free – free', left: 'f', right: 'f', f: (m) => Math.cos(m) - 1 / Math.cosh(m) },
};
/** The first n positive roots of the frequency equation. */
export function roots(kind, n = 5) { const { f } = CASES[kind], out = []; for (let i = 0; out.length < n; i++) { const a = 1 + i * 0.05, b = a + 0.05; if (f(a) * f(b) < 0) out.push(bisect(f, a, b)); } return out; }
/** Two shapes that already obey the left end, as coefficients of cosh, sinh, cos, sin of m x. */
const LEFT = { c: [[1, 0, -1, 0], [0, 1, 0, -1]], h: [[0, 0, 0, 1], [0, 1, 0, 0]], f: [[1, 0, 1, 0], [0, 1, 0, 1]] };
/** End conditions on the right: [order made zero, order left over]. */
export const RIGHT = { c: [0, 1], h: [0, 2], f: [2, 3] };
const derive = (c, k) => { let [a, b, p, q] = c; for (let i = 0; i < k; i++) [a, b, p, q] = [b, a, q, -p]; return [a, b, p, q]; };
const value = (c, u) => c[0] * Math.cosh(u) + c[1] * Math.sinh(u) + c[2] * Math.cos(u) + c[3] * Math.sin(u);
/** The shape at any trial m that obeys three of the four end conditions, largest deflection 1, and what the fourth one misses (divided by m^k). */
export function trial(kind, m, n = 80) {
  const { left, right } = CASES[kind], [zero, rest] = RIGHT[right], [p, q] = LEFT[left], a = value(derive(p, zero), m), b = value(derive(q, zero), m), s = Math.hypot(a, b), c = p.map((x, i) => (x * b - q[i] * a) / s);
  const w = new Float64Array(n + 1); let top = 0; for (let i = 0; i <= n; i++) { w[i] = value(c, (m * i) / n); top = Math.max(top, Math.abs(w[i])); }
  for (let i = 0; i <= n; i++) w[i] /= top; return { w, left: value(derive(c, rest), m) / top, coef: c.map((x) => x / top) };
}
/** Mode shape number i as a function of x, scaled so that the mean of its square is 1. */
export function mode(kind, m) { const { coef } = trial(kind, m, 40); let s = 0; const N = 400; for (let i = 0; i <= N; i++) s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * value(coef, (m * i) / N) ** 2; const k = 1 / Math.sqrt(s / (3 * N)); return (x) => k * value(coef, m * x); }
export function modes(kind, n = 5) { const r = roots(kind, n); return r.map((m) => { const f = mode(kind, m), nodes = []; for (let i = 1; i < 200; i++) { const a = i / 200 - 0.0025, b = a + 0.005; if (f(a) * f(b) < 0) nodes.push(bisect(f, a, b, 40)); } return { m, f, nodes, ratio: (m / r[0]) ** 2 }; }); }
/** Steel strip, 20 mm wide. The bar speed is Rayleigh's for steel; the density is assumed. */
export const STEEL = { c: 5237, rho: 7800, width: 0.02 };
export const frequency = (m, L, h, c = STEEL.c) => ((m * m) / (TAU * L * L)) * c * (h / Math.sqrt(12));
/** Share of a half-sine push of length tau that a mode of frequency f feels; 1 for a very short push. */
export function pushFactor(f, tau) { const x = 2 * f * tau, d = 1 - x * x; return Math.abs(d) < 1e-6 ? Math.PI / 4 : Math.cos((Math.PI * x) / 2) / d; }
/** A tap of impulse J at x = s: displacement amplitude of each mode per unit shape, and its share of the energy of the listed modes. */
export function tap(list, L, h, s, tau, J) { const M = STEEL.rho * STEEL.width * h * L, rows = list.map((q) => { const f = frequency(q.m, L, h), g = q.f(s) * pushFactor(f, tau); return { f, amp: (J * g) / (M * TAU * f), e: g * g }; }), sum = rows.reduce((a, r) => a + r.e, 0); rows.forEach((r) => { r.share = sum > 1e-12 ? r.e / sum : 0; }); return { rows, any: sum > 1e-12 }; }

/* shear and rotary inertia (Timoshenko's beam) */
const mul4 = (a, b) => { const c = new Float64Array(16); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const x = a[i * 4 + k]; if (x) for (let j = 0; j < 4; j++) c[i * 4 + j] += x * b[k * 4 + j]; } return c; };
function expm4(A) { const s = 7, k = 2 ** -s; let T = Float64Array.from([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), E = T.slice(); const B = A.map((x) => x * k); for (let n = 1; n <= 9; n++) { T = mul4(T, B).map((x) => x / n); E = E.map((x, i) => x + T[i]); } for (let i = 0; i < s; i++) E = mul4(E, E); return E; }
/** Zero at a natural frequency. slim = h/L; state: deflection, rotation, moment, shear. */
export function thickDet(kind, m, slim, nu, kappa) {
  const w2 = m ** 4, r2 = (slim * slim) / 12, E = expm4(Float64Array.from([0, 1, 0, (2 * (1 + nu) * r2) / kappa, 0, 0, 1, 0, 0, -r2 * w2, 0, -1, -w2, 0, 0, 0]));
  const free = { c: [2, 3], h: [1, 3], f: [0, 1] }[CASES[kind].left], zero = { c: [0, 1], h: [0, 2], f: [2, 3] }[CASES[kind].right], [a, b] = zero, [p, q] = free; return (E[a * 4 + p] * E[b * 4 + q] - E[a * 4 + q] * E[b * 4 + p]) / Math.cosh(m);
}
/** Frequencies of modes 1–n divided by the slender-beam values, for a list of h/L that starts near 0. */
export function thickRatios(kind, slims, n = 3, nu = 0.33, kappa = 5 / 6) {
  const r0 = roots(kind, n), last = r0.slice(); return slims.map((s) => r0.map((m0, i) => { if (!s) return 1; const f = (m) => thickDet(kind, m, s, nu, kappa); let hi = last[i] * 1.0005, lo = hi - 0.02; const fh = f(hi); while (f(lo) * fh > 0 && lo > 0.3) lo -= 0.02; last[i] = bisect(f, lo, hi - 0, 24); return (last[i] / m0) ** 2; }));
}

/* ── 7.10 a crowd on a footbridge ── */
/** Strogatz, Abrams, McRobie, Eckhardt & Ott 2005: parameters as printed. */
export const S05 = { M: 1.13e5, K: 4.73e6, B: 1.10e4, G: 30, C: 16, mean: 6.47, sd: 0.63 };
S05.w0 = Math.sqrt(S05.K / S05.M); S05.zeta = S05.B / (2 * Math.sqrt(S05.K * S05.M));
const PEAK = 1 / (S05.sd * Math.sqrt(TAU));
/** Threshold of the endless crowd: Nc = (4ζ/π) K / (G C P(Ω0)). */
export const criticalCrowd = (zeta) => ((4 * zeta) / Math.PI) * S05.K / (S05.G * S05.C * PEAK);
/** Steady amplitude (m) of the endless crowd from the self-consistency equation; 0 below the threshold. */
export function steadyAmplitude(N, zeta) {
  const { G, C, K, sd } = S05, g = (A) => { let s = 0; const n = 60; for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n - 0.5) * Math.PI, w = C * A * Math.sin(t); s += Math.cos(t) ** 2 * PEAK * Math.exp((-w * w) / (2 * sd * sd)); } return (N * G * C * s * Math.PI) / (n * K) - 2 * zeta; }; return g(0) <= 0 ? 0 : bisect(g, 0, 2, 50);
}
export function normals(r) { let keep = null; return () => { if (keep !== null) { const x = keep; keep = null; return x; } const a = Math.sqrt(-2 * Math.log(1 - r())), b = TAU * r(); keep = a * Math.sin(b); return a * Math.cos(b); }; }
/** A small seeded generator, so that a seed means the same crowd in the browser, in the test and in the saved table. */
export function seeded(seed) { let a = (seed * 2654435761 + 1013904223) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Speed and place of the deck in its own swing, on one scale; a deck at rest counts as just starting upward. */
const beat = (S, Om) => (Math.hypot(S.x, S.v / Om) < 1e-9 ? [1, 0] : [S.v / Om, S.x]);
/**
 * Walkers who shift their timing. Full equations with Runge–Kutta; no trigonometry is needed:
 * with c = cos Θ, s = sin Θ and α = π/2 the shift C A sin(Ψ − Θ + α) is C (c V/Ω0 + s X).
 */
export function phaseCrowd(N, zeta, seed, dt = 0.05) {
  const { M, K, G, C, w0, mean, sd } = S05, B = 2 * zeta * Math.sqrt(K * M), r = seeded(seed), g = normals(r), w = new Float64Array(N), c = new Float64Array(N), s = new Float64Array(N); for (let i = 0; i < N; i++) { w[i] = mean + sd * g(); const t = TAU * r(); c[i] = Math.cos(t); s[i] = Math.sin(t); }
  const S = { N, dt, t: 0, x: 0, v: 0, c, s, w };
  S.step = () => {
    const { x, v } = S; let S1 = 0, S2 = 0, S3 = 0, S4 = 0; for (let i = 0; i < N; i++) S1 += s[i];
    const h = dt / 2, acc = (F, X, V) => (G * F - B * V - K * X) / M, k1x = v, k1v = acc(S1, x, v), x2 = x + h * k1x, v2 = v + h * k1v;
    // stage by stage for every walker; the bridge needs the crowd's sum of each stage first
    const { c2, s2, a1, b1, c3, s3, a2, b2, c4, s4, a3, b3 } = S.buf;
    for (let i = 0; i < N; i++) { const o = w[i] + C * ((c[i] * v) / w0 + s[i] * x); a1[i] = -s[i] * o; b1[i] = c[i] * o; c2[i] = c[i] + h * a1[i]; s2[i] = s[i] + h * b1[i]; S2 += s2[i]; }
    const k2x = v2, k2v = acc(S2, x2, v2), x3 = x + h * k2x, v3 = v + h * k2v;
    for (let i = 0; i < N; i++) { const o = w[i] + C * ((c2[i] * v2) / w0 + s2[i] * x2); a2[i] = -s2[i] * o; b2[i] = c2[i] * o; c3[i] = c[i] + h * a2[i]; s3[i] = s[i] + h * b2[i]; S3 += s3[i]; }
    const k3x = v3, k3v = acc(S3, x3, v3), x4 = x + dt * k3x, v4 = v + dt * k3v;
    for (let i = 0; i < N; i++) { const o = w[i] + C * ((c3[i] * v3) / w0 + s3[i] * x3); a3[i] = -s3[i] * o; b3[i] = c3[i] * o; c4[i] = c[i] + dt * a3[i]; s4[i] = s[i] + dt * b3[i]; S4 += s4[i]; }
    const k4x = v4, k4v = acc(S4, x4, v4);
    for (let i = 0; i < N; i++) { const o = w[i] + C * ((c4[i] * v4) / w0 + s4[i] * x4), C1 = c[i] + (dt / 6) * (a1[i] + 2 * a2[i] + 2 * a3[i] - s4[i] * o), S5 = s[i] + (dt / 6) * (b1[i] + 2 * b2[i] + 2 * b3[i] + c4[i] * o), n = 1 / Math.sqrt(C1 * C1 + S5 * S5); c[i] = C1 * n; s[i] = S5 * n; }
    S.x = x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x); S.v = v + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v); S.t += dt;
  };
  S.buf = Object.fromEntries(['c2', 's2', 'a1', 'b1', 'c3', 's3', 'a2', 'b2', 'c4', 's4', 'a3', 'b3'].map((k) => [k, new Float64Array(N)]));
  S.amp = () => Math.hypot(S.x, S.v / w0); S.order = () => { let a = 0, b = 0; for (let i = 0; i < N; i++) { a += c[i]; b += s[i]; } return Math.hypot(a, b) / N; };
  S.withDeck = (i) => { const [V, X] = beat(S, w0); return s[i] * V - c[i] * X > 0; }; S.keep = () => [S.t, S.x, S.v, Float32Array.from(c), Float32Array.from(s)]; S.back = (k) => { [S.t, S.x, S.v] = k; c.set(k[3]); s.set(k[4]); }; return S;
}

/** Belykh and coauthors 2021, Table 3 (Model 1): means and spreads among walkers. */
export const B21 = { g: 9.81, L: 1.17, m: 76.9, b: 0.0157, C: 29251, M: 1.13e5, stride: 5.655, bridge: 6.503, sdL: 0.092, sdm: 10, sdb: 0.002, sdw: 0.1 };
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cd = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, ca = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1]], cs = (a, k) => [a[0] * k, a[1] * k], cis = (t) => [Math.cos(t), Math.sin(t)];
/**
 * Average damping (N s/m) that one walker adds to a deck swaying as cos Ωt; negative = the walker feeds the sway.
 * Exact linear response: the walker's answer repeats from step to step with the factor e^{iΩT}. law 0: foot placed by velocity
 * relative to the deck, 1: by absolute velocity. Not valid exactly at Ω = stride frequency.
 */
export const walkerDamping = (Om, stride, law, L = B21.L, m = B21.m) => -(m * walkerPush(Om, stride, law, L)[1]) / Om; // force m H e^{iΩt} on the deck, deck velocity iΩ e^{iΩt}
/** The same linear answer in full: sideways push of one walker per kg and per unit sway e^{iΩt}, a complex number. */
export function walkerPush(Om, stride, law, L = B21.L) {
  const n2 = B21.g / L, n = Math.sqrt(n2), T = Math.PI / stride, ch = Math.cosh(n * T), sh = Math.sinh(n * T), z = cis(Om * T), a = [(-Om * Om) / (Om * Om + n2), 0], ia = [0, Om * a[0]];
  // just before a step the body is at y0 with v0 = n u0; the foot goes to p = y0 + u0 + law·iΩ/n; then y − p = c1 cosh nt + c2 sinh nt + a e^{iΩt}
  const k = [0, (law * Om) / n], base = cs(ca(k, a), -1), d1 = cs(ia, -1 / n); // c1 = y0 − p − a = −u0 + base; c2 = u0 + d1
  // y1 = p + c1 ch + c2 sh + a z = z y0 ; u1 = c1 sh + c2 ch + (iΩ a / n) z = z u0
  const r2 = cs(ca(ca(cs(base, sh), cs(d1, ch)), cs(cm(ia, z), 1 / n)), -1), A22 = ca([ch - sh, 0], z, -1), u0 = cd(r2, A22), c1 = ca(cs(u0, -1), base), c2 = ca(u0, d1);
  // mean over one step of (p − y) e^{−iΩt}
  const e = (s) => { const q = [s * n, -Om], E = ca(cs(cm(cis(-Om * T), [Math.exp(s * n * T), 0]), 1), [1, 0], -1); return cs(cd(E, q), 1 / T); }, E1 = e(1), E2 = e(-1), mean = cs(ca(cm(cs(ca(c1, c2), 0.5), E1), cm(cs(ca(c1, c2, -1), 0.5), E2)), -1), H = cs(ca(mean, a, -1), n2);
  return H;
}
/**
 * How a sway of the deck with this crowd on it behaves when left to itself: M x'' + c x' + K x = Σ m H(Ω) x, solved for the sway frequency Om
 * (the crowd's inertia shifts it) and the rate at which the sway grows. total: damping of bridge and crowd at that frequency.
 */
export function crowdMode(P, c, K, law) {
  const M = B21.M, sum = (w) => { const h = [0, 0]; for (const q of P) { const a = walkerPush(w, q.w, law, q.L); h[0] += q.m * a[0]; h[1] += q.m * a[1]; } return h; };
  // Newton's method for the complex frequency w = Om − i·rate; the bridge is exact, the crowd's answer is continued from the real axis by its slope
  let w = [Math.sqrt(K / M), 0], h; const e = 1e-3;
  for (let k = 0; k < 15; k++) {
    h = sum(w[0]); const slope = cs(ca(sum(w[0] + e), sum(w[0] - e), -1), 0.5 / e), D = ca(ca([K, 0], cm(w, w), -M), ca(cm([0, c], w), ca(h, cm(slope, [0, w[1]])), -1)), step = cd(D, ca(ca(cs(w, -2 * M), [0, c]), slope, -1)); w = ca(w, step, -1); if (Math.hypot(...step) < 1e-7) break;
  }
  return { Om: w[0], rate: -w[1], total: c - h[1] / w[0] };
}
/** Walkers with their own clocks. The deck's inertia acts on them; their foot forces act on the deck. */
export function footCrowd(N, damping, Om, law, seed, dt = 0.025) {
  const r = seeded(seed), g = normals(r), P = Array.from({ length: N }, () => ({ w: B21.stride + B21.sdw * g(), m: B21.m + B21.sdm * g(), L: B21.L + B21.sdL * g(), b: B21.b + B21.sdb * g(), ph: r() })), F = () => new Float64Array(N), y = F(), v = F(), p = F(), n2 = F(), ml = F(), next = F(), side = new Int8Array(N), K = B21.M * Om * Om, B = B21.M;
  P.forEach((q, i) => { n2[i] = B21.g / q.L; ml[i] = q.m * n2[i]; const n = Math.sqrt(n2[i]), T = Math.PI / q.w, D = q.b * Math.exp((n * T) / 2), t0 = q.ph * T; side[i] = r() < 0.5 ? 1 : -1; // steady walk on a still deck, t0 seconds after a step
    p[i] = side[i] * D * Math.cosh((n * T) / 2); y[i] = p[i] - side[i] * D * Math.cosh(n * (t0 - T / 2)); v[i] = -side[i] * D * n * Math.sinh(n * (t0 - T / 2)); next[i] = T - t0; });
  const S = { N, dt, t: 0, x: 0, v: 0, P };
  const ky = [F(), F(), F(), F()], kv = [F(), F(), F(), F()], Y = F(), V = F();
  S.step = () => {
    for (let i = 0; i < N; i++) if (next[i] <= S.t + dt / 2) { const n = Math.sqrt(n2[i]); side[i] = -side[i]; p[i] = y[i] + (v[i] + law * S.v) / n + side[i] * P[i].b; next[i] += Math.PI / P[i].w; }
    let x = S.x, w = S.v; const kx = [0, 0, 0, 0], kw = [0, 0, 0, 0];
    for (let q = 0; q < 4; q++) { const h = q === 0 ? 0 : q === 3 ? dt : dt / 2; let f = 0; if (q) { const a = ky[q - 1], b = kv[q - 1]; for (let i = 0; i < N; i++) { Y[i] = y[i] + h * a[i]; V[i] = v[i] + h * b[i]; } } else { Y.set(y); V.set(v); } for (let i = 0; i < N; i++) f += ml[i] * (p[i] - Y[i]); const X = x + h * (q ? kx[q - 1] : 0), W = w + h * (q ? kw[q - 1] : 0), acc = (f - damping * W - K * X) / B; kx[q] = W; kw[q] = acc; const a = ky[q], b = kv[q]; for (let i = 0; i < N; i++) { a[i] = V[i]; b[i] = -n2[i] * (p[i] - Y[i]) - acc; } }
    for (let i = 0; i < N; i++) { y[i] += (dt / 6) * (ky[0][i] + 2 * ky[1][i] + 2 * ky[2][i] + ky[3][i]); v[i] += (dt / 6) * (kv[0][i] + 2 * kv[1][i] + 2 * kv[2][i] + kv[3][i]); }
    S.x = x + (dt / 6) * (kx[0] + 2 * kx[1] + 2 * kx[2] + kx[3]); S.v = w + (dt / 6) * (kw[0] + 2 * kw[1] + 2 * kw[2] + kw[3]); S.t += dt;
  };
  S.amp = () => Math.hypot(S.x, S.v / Om);
  const clockOf = (i) => Math.PI * (1 - (next[i] - S.t) / (Math.PI / P[i].w)) + (side[i] > 0 ? 0 : Math.PI);
  /** Agreement of the step clocks: 1 if all feet come down together on the same side. */
  S.order = () => { let a = 0, b = 0; for (let i = 0; i < N; i++) { const f = clockOf(i); a += Math.cos(f); b += Math.sin(f); } return Math.hypot(a, b) / N; };
  /** Does the steady push of walker i, by its step clock, go the way the deck is moving, averaged over a sway? */
  S.withDeck = (i) => { const [V, X] = beat(S, Om), f = clockOf(i); return Math.sin(f) * V - Math.cos(f) * X > 0; }; S.mode = crowdMode(P, damping, K, law);
  S.keep = () => [S.t, S.x, S.v, Float64Array.from(y), Float64Array.from(v), Float64Array.from(p), Float64Array.from(next), Int8Array.from(side)]; S.back = (k) => { [S.t, S.x, S.v] = k; y.set(k[3]); v.set(k[4]); p.set(k[5]); next.set(k[6]); side.set(k[7]); }; return S;
}

/* ── 7.11 thin plates ── side 1, stiffness D = 1, pressure 1; w is the sinking (positive downward). Real sinking = w · q a⁴ / D. */
/** Solves the 13-point equations for a square with n intervals per side. The factor is kept, so a new load costs little. */
export function plate(n, clamped) {
  const k = n - 1, size = k * k, band = 2 * k, w = band + 1, A = new Float64Array(size * w), at = (i, j) => (i - 1) * k + j - 1, sign = clamped ? 1 : -1; // A[r·w + (c − r + band)], lower part
  const put = (r, c, x) => { if (c <= r) A[r * w + c - r + band] += x; };
  for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) { const r = at(i, j); for (const [a, b, c] of STAR) { let p = i + a, q = j + b, s = 1; if (p === 0 || p === n || q === 0 || q === n) continue; if (p < 0) { p = 1; s = sign; } if (p > n) { p = n - 1; s = sign; } if (q < 0) { q = 1; s = sign; } if (q > n) { q = n - 1; s = sign; } put(r, at(p, q), c * s); } }
  for (let r = 0; r < size; r++) { const lo = Math.max(0, r - band); for (let c = lo; c <= r; c++) { let s = A[r * w + c - r + band]; const from = Math.max(lo, c - band), ro = r * w - r + band, co = c * w - c + band; for (let q = from; q < c; q++) s -= A[ro + q] * A[co + q]; A[r * w + c - r + band] = c === r ? Math.sqrt(s) : s / A[c * w + band]; } }
  const h4 = n ** -4;
  /** load(i, j): share of the cell round node (i, j) that is pressed. Returns the sinking on the (n+1)² nodes. */
  return (load) => { const f = new Float64Array(size); for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) f[at(i, j)] = load(i, j) * h4; for (let r = 0; r < size; r++) { let s = f[r]; for (let c = Math.max(0, r - band); c < r; c++) s -= A[r * w + c - r + band] * f[c]; f[r] = s / A[r * w + band]; } for (let r = size - 1; r >= 0; r--) { f[r] /= A[r * w + band]; const x = f[r]; for (let c = Math.max(0, r - band); c < r; c++) f[c] -= A[r * w + c - r + band] * x; } const W = new Float64Array((n + 1) ** 2); for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) W[i * (n + 1) + j] = f[at(i, j)]; return W; };
}
const STAR = [[0, 0, 20], [1, 0, -8], [-1, 0, -8], [0, 1, -8], [0, -1, -8], [1, 1, 2], [1, -1, 2], [-1, 1, 2], [-1, -1, 2], [2, 0, 1], [-2, 0, 1], [0, 2, 1], [0, -2, 1]];
/** Patch with centre (x, y) and half side c, moved inside the plate: [x0, x1, y0, y1]. */
export const patchBox = (x, y, c) => { const p = (u) => clamp(u, c, 1 - c); return [p(x) - c, p(x) + c, p(y) - c, p(y) + c]; };
/** Share of each grid cell that the patch covers. */
export const cover = (n, [x0, x1, y0, y1]) => { const o = (i, a, b) => clamp(Math.min(b * n, i + 0.5) - Math.max(a * n, i - 0.5), 0, 1); return (i, j) => o(i, x0, x1) * o(j, y0, y1); };
/** Height at any point between the nodes (bilinear). */
export const sample = (W, n, x, y) => { const X = clamp(x, 0, 1) * n, Y = clamp(y, 0, 1) * n, i = Math.min(n - 1, Math.floor(X)), j = Math.min(n - 1, Math.floor(Y)), a = X - i, b = Y - j, q = n + 1; return (1 - a) * (1 - b) * W[i * q + j] + a * (1 - b) * W[(i + 1) * q + j] + (1 - a) * b * W[i * q + j + 1] + a * b * W[(i + 1) * q + j + 1]; };
/** Bending moments Mx, My (sagging positive, in units of q a²) at every node; on the edges from the mirror rule of the support. */
export function moments(W, n, nu, clamped) { const q = n + 1, h2 = n * n, g = clamped ? 1 : -1, at = (i, j) => { let s = 1; if (i < 0) { i = -i; s *= g; } if (i > n) { i = 2 * n - i; s *= g; } if (j < 0) { j = -j; s *= g; } if (j > n) { j = 2 * n - j; s *= g; } return s * W[i * q + j]; }, X = new Float64Array(q * q), Y = new Float64Array(q * q); for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const o = at(i, j), a = -(at(i + 1, j) - 2 * o + at(i - 1, j)) * h2, b = -(at(i, j + 1) - 2 * o + at(i, j - 1)) * h2; X[i * q + j] = a + nu * b; Y[i * q + j] = b + nu * a; } return [X, Y]; }
/** Pull on the four corners [00, 10, 01, 11], 2(1 − ν) w_xy, from the grid; positive = the support must hold the corner down. */
export const cornerPull = (W, n, nu) => { const k = 2 * (1 - nu) * n * n, q = n + 1; return [W[q + 1], W[(n - 1) * q + 1], W[q + n - 1], W[(n - 1) * q + n - 1]].map((x) => k * x); };
/** Navier's double sine series for the patch on simple supports: sinking, corner pulls and the push of the edges. */
export function navier(box, nu, N = 80) {
  const [x0, x1, y0, y1] = box, P = Math.PI, S = (a, b) => Float64Array.from({ length: N + 1 }, (_, m) => (m ? (2 * (Math.cos(m * P * a) - Math.cos(m * P * b))) / (m * P) : 0)), sx = S(x0, x1), sy = S(y0, y1);
  const coef = (m, n) => (sx[m] * sy[n]) / (P ** 4 * (m * m + n * n) ** 2);
  const w = (x, y) => { let s = 0; for (let m = 1; m <= N; m++) { const a = Math.sin(m * P * x); if (sx[m]) for (let n = 1; n <= N; n++) s += coef(m, n) * a * Math.sin(n * P * y); } return s; };
  const pull = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => { let s = 0; for (let m = 1; m <= N; m++) for (let n = 1; n <= N; n++) s += coef(m, n) * m * n * P * P * (i && m % 2 ? -1 : 1) * (j && n % 2 ? -1 : 1); return 2 * (1 - nu) * s; }).map((x, k) => (k === 1 || k === 2 ? -x : x));
  // Push of an edge, term by term along it: the load times the shape the strip takes when that edge alone is moved by 1 (reciprocity); closed form across the plate.
  const line = (along, s0, s1) => { const b = new Float64Array(N + 1); for (let n = 1; n <= N; n++) { const k = n * P, sh = Math.sinh(k), B = (-(1 - nu) * k) / (2 * sh), A = (1 - B * Math.cosh(k)) / sh, F = (s) => (A * Math.cosh(k * s)) / k + B * ((s * Math.sinh(k * s)) / k - Math.cosh(k * s) / (k * k)); b[n] = along[n] * (F(s1) - F(s0)); } return b; };
  const edges = [line(sy, 1 - x1, 1 - x0), line(sy, x0, x1), line(sx, 1 - y1, 1 - y0), line(sx, y0, y1)]; // x = 0, x = 1, y = 0, y = 1
  return { w, pull, push: (e, t) => { let s = 0; for (let n = 1; n <= N; n++) s += edges[e][n] * Math.sin(n * P * t); return s; }, total: edges.map((b) => b.reduce((s, x, n) => (n % 2 ? s + (2 * x) / (n * P) : s), 0)), load: (x1 - x0) * (y1 - y0) };
}

/* free plates: nodal lines */
function besselPair(n, x) { let t = (x / 2) ** n, J = 0, I = 0, dJ = 0, dI = 0; if (n > 1) for (let k = 2; k <= n; k++) t /= k; for (let k = 0; k < 40; k++) { const s = k % 2 ? -1 : 1, d = (t * (2 * k + n)) / x; J += s * t; I += t; dJ += s * d; dI += d; t *= (x * x) / 4 / ((k + 1) * (k + 1 + n)); } return { J, I, dJ, dI }; }
/** Lowest mode with one nodal circle and n nodal diameters of a free disc of radius 1: wave number and shape along a radius (Kirchhoff's two edge conditions). */
export function disc(n, nu) {
  const ends = (k) => { const { J, I, dJ, dI } = besselPair(n, k), c = 1 - nu; return [-k * k * J - c * (k * dJ - n * n * J), k * k * I - c * (k * dI - n * n * I), -(k ** 3) * dJ - c * n * n * (k * dJ - J), k ** 3 * dI - c * n * n * (k * dI - I)]; }, f = (k) => { const [a, b, c, d] = ends(k); return (a * d - b * c) / Math.exp(k); };
  let lo = n === 1 ? 3 : 2; while (f(lo) * f(lo + 0.05) > 0) lo += 0.05; const k = bisect(f, lo, lo + 0.05), [a, b] = ends(k), C = -a / b, w = (r) => { const q = besselPair(n, Math.max(1e-9, k * r)); return q.J + C * q.I; };
  let r = 0.3; while (w(r) * w(r + 0.01) > 0) r += 0.01; return { k, lambda: k * k, w, circle: bisect(w, r, r + 0.01) };
}
/** Free square, half side 1, by Ritz's method with polynomials: the lowest modes with λ = ω² ρh/D. */
export function freeSquare(nu, eig, P = 12) {
  const deg = [0, 1].map((o) => Array.from({ length: P / 2 }, (_, i) => 2 * i + o)), X = [], Wt = []; { const n = 2 * P; for (let i = 0; i < n; i++) { let x = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5)), d = 1; for (let k = 0; k < 30; k++) { let a = 1, b = x; for (let j = 2; j <= n; j++) [a, b] = [b, ((2 * j - 1) * x * b - (j - 1) * a) / j]; d = (n * (a - x * b)) / (1 - x * x); x -= b / d; } X.push(x); Wt.push(2 / ((1 - x * x) * d * d)); } }
  const T = X.map((x) => legendre(x, P)), int = (a, i, b, j) => X.reduce((s, _, q) => s + Wt[q] * T[q][a][i] * T[q][b][j], 0), out = [];
  for (const [ox, oy, tag] of [[0, 0, 'ee'], [1, 1, 'oo'], [0, 1, 'eo']]) {
    const dx = deg[ox], dy = deg[oy], list = dx.flatMap((i) => dy.map((j) => [i, j])), tab = (d, p, q) => d.map((i) => d.map((j) => int(p, i, q, j))), Ax = tab(dx, 2, 2), Bx = tab(dx, 2, 0), Cx = tab(dx, 1, 1), Ay = tab(dy, 2, 2), By = tab(dy, 2, 0), Cy = tab(dy, 1, 1), K = list.map((_, r) => list.map((__, c) => { const nY = dy.length, i = Math.floor(r / nY), k = Math.floor(c / nY), j = r % nY, l = c % nY, e = i === k ? 1 : 0, f = j === l ? 1 : 0; return Ax[i][k] * f + e * Ay[j][l] + nu * (Bx[i][k] * By[l][j] + Bx[k][i] * By[j][l]) + 2 * (1 - nu) * Cx[i][k] * Cy[j][l]; }));
    const { values, vecs } = eig(K); values.forEach((lambda, i) => { if (lambda > 0.5) out.push({ lambda, tag, list, vec: vecs[i], pair: tag === 'eo' }); });
  }
  return out.sort((a, b) => a.lambda - b.lambda).map((q) => { const f = (x, y) => { const a = legendre(x, P)[0], b = legendre(y, P)[0]; let s = 0; for (let i = 0; i < q.list.length; i++) s += q.vec[i] * a[q.list[i][0]] * b[q.list[i][1]]; return s; }; return { ...q, f }; });
}
/** Normalised Legendre polynomials of degree 0…P−1 and their first two derivatives at x. */
function legendre(x, P) { const p = [1, x], d = [0, 1], e = [0, 0]; for (let j = 2; j < P; j++) { p[j] = ((2 * j - 1) * x * p[j - 1] - (j - 1) * p[j - 2]) / j; d[j] = d[j - 2] + (2 * j - 1) * p[j - 1]; e[j] = e[j - 2] + (2 * j - 1) * d[j - 1]; } return [p, d, e].map((a) => a.map((z, j) => z * Math.sqrt((2 * j + 1) / 2))); }
/** Semitones of a tone above the lowest one: the frequency goes as √λ. */
export const semitones = (lambda, first) => 6 * Math.log2(lambda / first);
