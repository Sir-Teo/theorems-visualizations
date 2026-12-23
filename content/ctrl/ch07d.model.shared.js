// Models for Control Theory 7.14–7.18: scrambled loops, relay cycles, sectors, Nyquist's examples, Bode's cutoff.
// Polynomials are ascending; a complex number is [re, im]; every loop is closed with negative feedback unless a name says otherwise.
import { cadd, cmul, cdiv, cabs, carg, cexp, padd, pmul, pscale, pvalC, pfromRoots, logspace } from './ch01.shared.js';
import { polyRoots, rng, eig } from '../../assets/js/viz/math.js';
import { FIG10, LOW_END, HIGH_END } from './ch07d.data.shared.js';
export { cabs, carg, cmul, logspace, pvalC };

const { PI, sin, cos, sqrt, log10, abs, max, min, hypot } = Math;
export const DEG = 180 / PI;
/** e^{At} for a small matrix, Taylor series with squaring. Same values as matrixExponential of chapter 6 (tested), about 20 times as fast. */
export function expm(A, t) {
  const n = A.length, N = n * n; let big = 0; for (const r of A) for (const x of r) big = max(big, abs(x)); const s = max(0, Math.ceil(Math.log2(max(1e-9, big * n * abs(t)) / 0.25))), q = t / 2 ** s, B = new Float64Array(N); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) B[i * n + j] = A[i][j] * q;
  const mul = (X, Y) => { const Z = new Float64Array(N); for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const v = X[i * n + k]; if (v) for (let j = 0; j < n; j++) Z[i * n + j] += v * Y[k * n + j]; } return Z; };
  let T = B.slice(); const E = B.slice(); for (let i = 0; i < n; i++) E[i * n + i] += 1; for (let k = 2; k < 14; k++) { T = mul(T, B); for (let i = 0; i < N; i++) { T[i] /= k; E[i] += T[i]; } } let R = E; for (let i = 0; i < s; i++) R = mul(R, R); return A.map((_, i) => Array.from(R.subarray(i * n, i * n + n)));
}
export const at = (L, w) => cdiv(pvalC(L.num, [0, w]), pvalC(L.den, [0, w]));
export const times = (L, Q, k = 1) => ({ num: pscale(pmul(L.num, Q.num), k), den: pmul(L.den, Q.den) });
/** Roots of den + k num, rightmost first. */
export const closedRoots = (L, k = 1) => polyRoots(padd(L.den, pscale(L.num, k))).map((z) => [z.re, z.im]).sort((a, b) => b[0] - a[0]);
/** Bisection of f between a and b, where the signs differ. */
export function bisect(f, a, b, n = 60) { let fa = f(a); for (let i = 0; i < n; i++) { const m = (a + b) / 2, fm = f(m); if (fm === 0) return m; if (fa * fm < 0) b = m; else { a = m; fa = fm; } } return (a + b) / 2; }

/* ── 7.14 small gain ── */
export const PLANTS = {
  swing: { num: [0.5], den: [1, 0.2, 1], tex: 'P=\\dfrac{0.5}{s^2+0.2s+1}' },
  lags: { num: [2.4], den: [1, 3, 3, 1], tex: 'P=\\dfrac{2.4}{(s+1)^3}' },
};
/** Largest |L(iω)| over ω ≥ 0 and where it is reached: grid, then golden section. */
export function peak(L) {
  const g = (w) => cabs(at(L, w)), W = [0, ...logspace(1e-3, 1e3, 1201)]; let j = 0; W.forEach((w, i) => { if (g(w) > g(W[j])) j = i; }); if (!j) return { w: 0, g: g(0) };
  let a = W[j - 1], b = W[j + 1]; const r = (sqrt(5) - 1) / 2; for (let i = 0; i < 70; i++) { const c = b - r * (b - a), d = a + r * (b - a); if (g(c) > g(d)) b = d; else a = c; } const w = (a + b) / 2; return { w, g: g(w) };
}
/** A stable all-pass block of size 1: a random sign, one to three first-order sections and sometimes one of second order. */
export function scramble(seed) {
  const r = rng(7919 * seed + 13); for (let i = 0; i < 5; i++) r(); let num = [r() < 0.5 ? -1 : 1], den = [1]; const n = 1 + Math.floor(3 * r());
  for (let i = 0; i < n; i++) { const a = 10 ** (-1 + 2 * r()); num = pmul(num, [a, -1]); den = pmul(den, [a, 1]); }
  if (r() < 0.4) { const w = 10 ** (-0.6 + 1.2 * r()), z = 0.05 + 0.9 * r(); num = pmul(num, [w * w, -2 * z * w, 1]); den = pmul(den, [w * w, 2 * z * w, 1]); }
  return { num, den };
}
export const WGRID = logspace(1e-2, 1e2, 500);
/** Smallest k > 0 at which 1 + kL first has a root on the imaginary axis (L stable): the least 1/|L| over all places where L is negative real. */
export function firstCritical(L) {
  let best = Infinity, w = null; const take = (q, x) => { const z = at(L, q); if (z[0] < 0 && 1 / cabs(z) < best) { best = 1 / cabs(z); w = q; } }; if (at(L, 0)[0] < 0) take(0);
  const f = (q) => at(L, q)[1]; let a = WGRID[0], fa = f(a); for (let i = 1; i < WGRID.length; i++) { const b = WGRID[i], fb = f(b); if (fa * fb < 0) take(bisect(f, a, b, 40)); a = b; fa = fb; } return { k: best, w };
}
/** The block of size 1 that turns P(iω₀) onto the negative real axis: ±(a−s)/(a+s). Returns a, the sign and the block. */
export function turner(P, w0) {
  const need = ((PI - carg(at(P, w0))) % (2 * PI) + 2 * PI) % (2 * PI); // wanted angle of the block in [0, 2π)
  // +(a−iω)/(a+iω) has angle −2 atan(ω/a) in (−π, 0); the minus sign adds π
  const neg = need > 0 && need <= PI, t = neg ? (PI - need) / 2 : (2 * PI - need) / 2, sg = neg ? -1 : 1;
  if (need === 0 || t < 1e-12) return { a: Infinity, sign: need === 0 ? 1 : -1, block: { num: [need === 0 ? 1 : -1], den: [1] } };
  const a = w0 / Math.tan(t); return { a, sign: sg, block: { num: [sg * a, -sg], den: [a, 1] } };
}
/** e = u − Δ(P e) with P = product·swing/peak and a block Δ of gain at most 1; a short burst u. Running root-mean-square sums ‖e‖, ‖u‖. */
export function signalLoop(product, block, { T = 80, dt = 0.01, every = 10 } = {}) {
  const g = product / peak(PLANTS.swing).g / 2, n = Math.round(T / dt), lag = Math.round(1.6 / dt), Y = new Float64Array(n + 2), rows = []; let x = 0, v = 0, E = 0, U = 0, D = 0; // P = product·(0.5/…)/peak
  const burst = (t) => (t < 4 ? sin(PI * t / 4) ** 2 * cos(t) : 0);
  const delta = (y, vy, i) => (block === 'gain' ? y : block === 'delay' ? (i >= lag ? Y[i - lag] : 0) : -abs(y) * Math.sign(vy));
  for (let i = 0; i <= n; i++) {
    const t = i * dt, y = 2 * g * x; Y[i] = y; const d = delta(y, v, i), u = burst(t), e = u - d; E += e * e * dt; U += u * u * dt; D += d * d * dt; if (i % every === 0) rows.push([t, u, e, sqrt(E), sqrt(U)]);
    // x'' + 0.2x' + x = 0.5 e, P e = (product/peak) x·… : half step for e, then exact order-2 (midpoint)
    const f = (X, V, s) => { const yy = 2 * g * X, dd = block === 'delay' ? (i >= lag ? (Y[i - lag] + (i > lag ? Y[min(i, i - lag + 1)] : Y[i - lag])) / 2 : 0) : delta(yy, V, i); return 0.5 * (burst(t + s) - dd) - 0.2 * V - X; };
    const a1 = f(x, v, 0), xm = x + (dt / 2) * v, vm = v + (dt / 2) * a1, a2 = f(xm, vm, dt / 2); x += dt * vm; v += dt * a2; if (!(abs(x) < 1e6)) break;
  }
  return rows;
}

/* ── 7.15 describing functions ── */
/** Controllable canonical form of a strictly proper loop. */
export function canon(L) { const n = L.den.length - 1, l = L.den[n], A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i < n - 1 ? +(j === i + 1) : -L.den[j] / l))), C = Array.from({ length: n }, (_, j) => (L.num[j] ?? 0) / l); return { n, A, C, cb: C[n - 1] }; }
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
/** Exact step over h with a constant input: x → E x + G u. */
export function hold(S, h) { const { n, A } = S, M = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i < n ? (j < n ? A[i][j] : +(i === n - 1)) : 0))), X = expm(M, h); return { E: X.slice(0, n).map((r) => r.slice(0, n)), G: X.slice(0, n).map((r) => r[n]) }; }
const step = (H, x, u) => H.E.map((r, i) => dot(r, x) + H.G[i] * u);
/** Solve a small real system by elimination with pivoting. */
export function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (abs(M[j][i]) > abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; for (let j = i + 1; j < n; j++) { const f = M[j][i] / M[i][i]; for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k]; } } const x = Array(n); for (let i = n - 1; i >= 0; i--) x[i] = (M[i][n] - dot(M[i].slice(i + 1, n), x.slice(i + 1))) / M[i][i]; return x; }
/** State at the moment a symmetric cycle of half-period h switches from u = +1 to −1. */
const turnState = (S, h) => { const H = hold(S, h); return { H, x: solve(H.E.map((r, i) => r.map((q, j) => q + (i === j))), H.G) }; };
/** y over the half-period with u = +1 that starts at −x*. */
export function halfWave(S, h, x, n = 200) { const H = hold(S, h / n), out = []; let q = x.map((s) => -s); for (let i = 0; i <= n; i++) { out.push([i * h / n, dot(S.C, q)]); q = step(H, q, 1); } return out; }
/** All symmetric cycles with two switches a period, relay ±1 with hysteresis c: C x*(h) = c, y stays below c until the switch. */
export function exactCycles(L, c = 0, { lo = 0.05, hi = 12, n = 120 } = {}) {
  const S = canon(L), f = (h) => dot(S.C, turnState(S, h).x) - c, hs = logspace(lo, hi, n), out = []; let a = hs[0], fa = f(a);
  for (let i = 1; i < n; i++) { const b = hs[i], fb = f(b); if (fa * fb < 0) { const h = bisect(f, a, b, 46), { H, x } = turnState(S, h), w = S.A.map((r, k) => dot(r, x) + (k === S.n - 1)), wave = halfWave(S, h, x), good = wave.slice(1, -1).every((q) => q[1] < c + 1e-9) && dot(S.C, w) > 0;
      if (good) { const cw = dot(S.C, w), W = H.E.map((r, k) => r.map((q, j) => q - (w[k] * S.C.reduce((s, ci, m) => s + ci * H.E[m][j], 0)) / cw)); out.push({ h, T: 2 * h, w: PI / h, a: max(...wave.map((q) => abs(q[1]))), rho: max(...eig(W).values.map((z) => z.abs())), x }); } } a = b; fa = fb; }
  return out;
}
/** The loop with u = −relay(y), switched at the exact instants. Ends in rest on y = 0 if both signs push back (sliding). */
export function relayRun(L, x0, { c = 0, T = 40, dt = 0.02 } = {}) {
  const S = canon(L), H = hold(S, dt); const fine = Array.from({ length: 44 }, (_, k) => hold(S, dt / 2 ** (k + 1))); let x = x0.slice(), y = dot(S.C, x), u = y >= 0 ? -1 : 1, t = 0, slide = null; const rows = [[0, y, u]], sw = [], tops = []; let top = 0;
  while (t < T - 1e-9) {
    const x1 = step(H, x, u), y1 = dot(S.C, x1), hit = u < 0 ? y1 < -c : y1 > c;
    if (!hit) { x = x1; y = y1; t += dt; top = max(top, abs(y)); rows.push([t, y, u]); continue; }
    let d = 0; for (let k = 0; k < fine.length; k++) { const q = step(fine[k], x, u), z = dot(S.C, q); if (u < 0 ? z >= -c : z <= c) { x = q; d += dt / 2 ** (k + 1); } } t += d; sw.push(t); tops.push(top); top = 0; const v = dot(S.C, S.A.map((r) => dot(r, x))); rows.push([t, dot(S.C, x), u]);
    if (!c && S.cb > 0 && abs(v) <= S.cb) { slide = t; rows.push([t, 0, 0], [T, 0, 0]); break; } u = -u; rows.push([t, dot(S.C, x), u]); if (sw.length > 4000) break;
  }
  const late = sw.slice(-9), T2 = late.length > 4 ? (2 * (late.at(-1) - late[0])) / (late.length - 1) : null; return { rows, sw, tops, slide, T: T2, a: tops.length > 3 ? max(...tops.slice(-4)) : null };
}
/** Describing functions: relay ±1 (hysteresis c), saturation of slope 1 and limit 1, dead zone of half-width 1. */
export const N = { sat: (a) => (a <= 1 ? 1 : (2 / PI) * (Math.asin(1 / a) + sqrt(1 - 1 / (a * a)) / a)), dead: (a) => 1 - N.sat(a), relay: (a) => 4 / (PI * a) };
export const minusInverse = (a, c = 0) => [-(PI / 4) * sqrt(max(0, a * a - c * c)), -(PI / 4) * c];
/** Frequencies where Im L(iω) = level and Re L < 0. */
export function crossings(L, level = 0) { const f = (w) => at(L, w)[1] - level, out = [], W = logspace(1e-2, 1e2, 1600); let a = W[0], fa = f(a); for (let i = 1; i < W.length; i++) { const b = W[i], fb = f(b); if (fa * fb < 0) { const w = bisect(f, a, b), z = at(L, w); if (z[0] < 0) out.push({ w, z }); } a = b; fa = fb; } return out; }
export const relayPrediction = (L, c = 0) => crossings(L, -(PI / 4) * c).map(({ w, z }) => ({ w, z, a: hypot(c, (4 * z[0]) / PI) }));
/** Share of the third harmonic in y, relative to the first, if u is a square wave. */
export const thirdShare = (L, w) => cabs(at(L, 3 * w)) / (3 * cabs(at(L, w)));
export const RELAY_LOOPS = {
  three: { num: [3], den: [1, 3, 3, 1], tex: '3/(s+1)^3', G0: 3 }, four: { num: [1], den: [1, 4, 6, 4, 1], tex: '1/(s+1)^4', G0: 1 }, back: { num: [1, -1], den: [2, 3, 1], tex: '(1-s)/((s+1)(s+2))', G0: 0.5 },
};
export const falseLoop = (z) => ({ num: [z * z, 2 * z, 1], den: [1, 3, 3, 1] });
/** K/(s+1)³ against a saturation or dead zone: predicted amplitude at ω = √3, where |G| = 1/8. Null if −1/N is not met. */
export function softPrediction(kind, K) { const want = 8 / K; if (!(want < 1)) return null; const f = (a) => N[kind](a) - want; return bisect(f, 1 + 1e-12, 1e4, 80); }
/** The same loop simulated: y'' chain of three lags, started on the swing a₀ sin √3t. RK4. */
export function softRun(kind, K, a0, { T = 40, dt = 0.01, every = 4 } = {}) {
  const nl = kind === 'sat' ? (e) => max(-1, min(1, e)) : (e) => Math.sign(e) * max(0, abs(e) - 1), r = sqrt(3); let x = [-2 * a0, r * a0, 0]; // y = x₃ = 0 rising with slope √3a₀; x₂ = y + y', x₁ = x₂ + x₂'
  x[1] = r * a0; x[0] = x[1] + (r * a0 + 0); const f = (q) => [-K * nl(q[2]) - q[0], q[0] - q[1], q[1] - q[2]], n = Math.round(T / dt), rows = [[0, 0]], tops = []; let top = 0, last = 0;
  for (let i = 1; i <= n; i++) { const a = f(x), b = f(x.map((v, j) => v + (dt / 2) * a[j])), c = f(x.map((v, j) => v + (dt / 2) * b[j])), d = f(x.map((v, j) => v + dt * c[j])), y0 = x[2]; x = x.map((v, j) => v + (dt / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); const y = x[2]; top = max(top, abs(y)); if (y0 * y < 0) { const t = (i - y / (y - y0)) * dt; tops.push([t, top, t - last]); last = t; top = 0; } if (i % every === 0) rows.push([i * dt, y]); if (abs(y) > 1e4) break; }
  return { rows, tops };
}

/* ── 7.16 circle criterion ── */
export const SECTOR_LOOPS = {
  lags: { num: [1], den: [1, 3, 3, 1], unstable: 0, range: [-1, 8], tex: '\\dfrac{1}{(s+1)^3}' }, swing: { num: [1], den: [1, 0.6, 1], unstable: 0, range: [-1, Infinity], tex: '\\dfrac{1}{s^2+0.6s+1}' }, up: { num: [1], den: [-1, 1], unstable: 1, range: [1, Infinity], tex: '\\dfrac{1}{s-1}' },
};
export const disc = (al, be) => ({ c: -(1 / al + 1 / be) / 2, r: abs(1 / al - 1 / be) / 2 });
const WC = [0, ...logspace(1e-3, 1e3, 900)];
/** Net clockwise turns of the closed curve G(iω), ω from −∞ to ∞, around the real point c (G vanishes at infinity). */
export function turns(L, c, W = WC) { let s = 0, last = null; for (const w of W) { const z = at(L, w), p = Math.atan2(z[1], z[0] - c); if (last !== null) { let d = p - last; d -= 2 * PI * Math.round(d / (2 * PI)); s += d; } last = p; } const end = Math.atan2(0, -c); let d = end - last; d -= 2 * PI * Math.round(d / (2 * PI)); s += d; return -(2 * s) / (2 * PI); }
/** Test of the sector [al, be] (be > 0): how far the curve stays on its safe side (negative: it does not), and the count of turns where it is needed. */
export function circleTest(L, al, be) {
  if (al === 0) { const gap = min(1 / be, ...WC.map((w) => at(L, w)[0] + 1 / be)); return { kind: 'line', gap, turns: 0, need: 0, ok: !L.unstable && gap > 0 }; }
  const { c, r } = disc(al, be), d = [...WC.map((w) => { const z = at(L, w); return hypot(z[0] - c, z[1]); }), abs(c)]; // the last entry is the point at infinite frequency
  if (al < 0) { const gap = r - max(...d); return { kind: 'inside', c, r, gap, turns: 0, need: 0, ok: !L.unstable && gap > 0 }; }
  const gap = min(...d) - r, n = gap > 0 ? Math.round(turns(L, c)) : null; return { kind: 'outside', c, r, gap, turns: n, need: -L.unstable, ok: gap > 0 && n === -L.unstable };
}
/** Six fixed curves inside the sector (random smooth slopes), as functions of |y|. */
export function sectorCurves(seed) { const r = rng(104729 * seed + 5); for (let i = 0; i < 5; i++) r(); return Array.from({ length: 6 }, () => { const p = 2 * PI * r(), q = 1 + 5 * r(), b = 2 * r() - 1; return (y) => { const s = 0.5 + 0.5 * sin(p + q * Math.log(1 + 3 * abs(y))) ; return min(1, max(0, s + 0.35 * b)); }; }); }
/** Runs of the loop u = −ψ(y, t) for slopes al + (be−al)·share: constant ends, the six curves, and three that switch among all eight at random times. */
export function sectorRuns(L, al, be, seed, { T = 40, dt = 0.02, every = 5 } = {}) {
  const S = canon(L), curves = [() => 0, () => 1, ...sectorCurves(seed)], r = rng(7 * seed + 3), out = [];
  for (let j = 0; j < 11; j++) {
    let x = Array(S.n).fill(0); x[0] = 1 / S.C[0]; let which = j, next = Infinity; if (j > 7) { which = Math.floor(8 * r()); next = 0.3 + 2.5 * r(); } const rows = [[0, 1]], n = Math.round(T / dt); let size = 1;
    for (let i = 1; i <= n; i++) {
      const t = i * dt; if (t > next) { which = Math.floor(8 * r()); next = t + 0.3 + 2.5 * r(); } const f = (q) => { const y = dot(S.C, q), u = -y * (al + (be - al) * curves[which](y)); return S.A.map((row, k) => dot(row, q) + (k === S.n - 1 ? u : 0)); };
      const a = f(x), b = f(x.map((v, k) => v + (dt / 2) * a[k])), c = f(x.map((v, k) => v + (dt / 2) * b[k])), d = f(x.map((v, k) => v + dt * c[k])); x = x.map((v, k) => v + (dt / 6) * (a[k] + 2 * b[k] + 2 * c[k] + d[k])); size = hypot(...x); if (i % every === 0) rows.push([t, dot(S.C, x)]); if (size > 1e6) break;
    }
    out.push({ kind: j < 2 ? 'ends' : j < 8 ? 'curve' : 'switch', rows, size: size * abs(S.C[0]) });
  }
  return out;
}
/** 1/(s+1)³ with a gain that is 0 for t0 and k for t1, again and again. Growth factor of the state per round (spectral radius). */
const LAG3 = [[-1, 0, 0], [1, -1, 0], [0, 1, -1]], mm = (A, B) => A.map((r) => B[0].map((_, j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
export const rest = (t) => expm(LAG3, t), push = (k, t) => expm([[-1, 0, -k], [1, -1, 0], [0, 1, -1]], t);
/** Largest modulus of the eigenvalues of a real 3×3 matrix, from its cubic. */
export function radius3(M) {
  const t = M[0][0] + M[1][1] + M[2][2], m = M[0][0] * M[1][1] - M[0][1] * M[1][0] + M[0][0] * M[2][2] - M[0][2] * M[2][0] + M[1][1] * M[2][2] - M[1][2] * M[2][1], d = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
  const p = m - (t * t) / 3, q = (-2 * t ** 3) / 27 + (t * m) / 3 - d, D = (q * q) / 4 + p ** 3 / 27; let r; if (D <= 0) r = p ? 2 * sqrt(-p / 3) * cos(Math.acos(max(-1, min(1, (3 * q) / (2 * p) * sqrt(-3 / p)))) / 3) : 0; else { const s = sqrt(D); r = Math.cbrt(-q / 2 + s) + Math.cbrt(-q / 2 - s); } r += t / 3; for (let i = 0; i < 2; i++) { const f = ((r - t) * r + m) * r - d, g = (3 * r - 2 * t) * r + m; if (g) r -= f / g; }
  const b = r - t, c = m + r * b, e = b * b - 4 * c; return max(abs(r), e < 0 ? sqrt(max(0, c)) : (abs(b) + sqrt(e)) / 2);
}
/** Smallest k (0.0001) for which some two-step switching between 0 and k grows, from worstSwitch. */
export const SWITCH_FROM = 5.8007;
export const growth = (k, t0, t1) => radius3(mm(push(k, t1), rest(t0)));
export const DWELL = Array.from({ length: 40 }, (_, i) => 0.0375 + 0.075 * i); // cell centres, 0 to 3 s
let RESTS = null;
export function growthMap(k) { RESTS ??= DWELL.map(rest); const P = DWELL.map((t) => push(k, t)); return P.map((p) => RESTS.map((r) => radius3(mm(p, r)))); }
/** Dwell times that let this kind of switching grow fastest per round, by a map and then a pattern search. Kept away from the trivial corner. */
export function worstSwitch(k) { const G = growthMap(k); let b = [1.16, 1.37], g = 0; G.forEach((row, i) => row.forEach((x, j) => { if (DWELL[i] >= 0.5 && DWELL[j] >= 0.5 && x > g) { g = x; b = [DWELL[j], DWELL[i]]; } })); for (let h = 0.04; h > 1e-4; h /= 2) for (let go = true; go;) { go = false; for (const [p, q] of [[h, 0], [-h, 0], [0, h], [0, -h]]) { const x = growth(k, b[0] + p, b[1] + q); if (x > g + 1e-12 && b[0] + p <= 3 && b[1] + q <= 3) { g = x; b = [b[0] + p, b[1] + q]; go = true; } } } return { t0: b[0], t1: b[1], g }; }
export function switchRun(k, t0, t1, T = 60, dt = 0.05) { const f = (q, on) => [-(on ? k : 0) * q[2] - q[0], q[0] - q[1], q[1] - q[2]]; let x = [0, 0, 1]; const rows = [[0, 1, 0]], P = t0 + t1, cuts = []; for (let i = 0; i * P < T; i++) cuts.push([i * P + t0, 0], [i * P + P, 1]); let t = 0; for (const [end, on] of cuts) { const stop = min(end, T), n = max(1, Math.ceil((stop - t) / dt)), h = (stop - t) / n; if (h <= 0) break; for (let i = 0; i < n; i++) { const a = f(x, on), b = f(x.map((v, j) => v + (h / 2) * a[j]), on), c = f(x.map((v, j) => v + (h / 2) * b[j]), on), d = f(x.map((v, j) => v + h * c[j]), on); x = x.map((v, j) => v + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); t += h; rows.push([t, x[2], on ? 1 : 0]); } } return rows; }
/** The four-state loop of Fitts' type, slopes of ψ between 0 and 20: ψ(y) = tanh(20y). Starts at `scale` times the published point. */
export const KALMAN = { b: 0.03, start: [-0.62520516, -3.73240971, 0, 3.47541697], den: pmul([0.03 ** 2 + 0.81, 0.06, 1], [0.03 ** 2 + 1.21, 0.06, 1]), num: [0, 0, 1] };
export function kalmanRun(scale, { T = 300, dt = 0.01, block = 10 } = {}) {
  const [a0, a1, a2, a3] = KALMAN.den, n = Math.round(T / dt), per = Math.round(block / dt), rows = [], g = (p, q, r, s) => -a0 * p - a1 * q - a2 * r - a3 * s - Math.tanh(20 * r); let [p, q, r, s] = KALMAN.start.map((x) => x * scale), top = 0; const wave = [], all = [[0, r]];
  for (let i = 1; i <= n; i++) {
    const h = dt / 2, k1 = g(p, q, r, s), p2 = p + h * q, q2 = q + h * r, r2 = r + h * s, s2 = s + h * k1, k2 = g(p2, q2, r2, s2), p3 = p + h * q2, q3 = q + h * r2, r3 = r + h * s2, s3 = s + h * k2, k3 = g(p3, q3, r3, s3), p4 = p + dt * q3, q4 = q + dt * r3, r4 = r + dt * s3, s4 = s + dt * k3, k4 = g(p4, q4, r4, s4);
    p += (dt / 6) * (q + 2 * q2 + 2 * q3 + q4); q += (dt / 6) * (r + 2 * r2 + 2 * r3 + r4); r += (dt / 6) * (s + 2 * s2 + 2 * s3 + s4); s += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); top = max(top, abs(r)); if (i % 10 === 0) all.push([i * dt, r]); if (i > n - 2000 && i % 10 === 0) wave.push([i * dt, r]); if (i % per === 0) { rows.push([i * dt - block / 2, top]); top = 0; }
  }
  return { rows, wave, all };
}

/* ── 7.17 Nyquist 1932 and the amplifier of 1934 ── */
/** The whole curve in order of frequency: [angle°, dB, part], part 0 and 2 the dashed ends; position s counts the points read. */
export const LOOP34 = [...LOW_END.slice(0, -1).map((p) => [p[0], p[1], 0]), ...FIG10.map((p) => [p[0], p[1], 1, p[2]]), ...HIGH_END.slice(1).map((p) => [p[0], p[1], 2])];
/** Finely joined curve in angle and dB; below 0 dB the end runs straight to the origin (ratio 0). Points [x, y] of AJ with `att` dB of extra loss. */
export function amplifier(att, per = 8) { const out = [[0, 0, 0]]; for (let i = 0; i + 1 < LOOP34.length; i++) for (let j = 0; j < per; j++) { const [a, d] = LOOP34[i], [b, e] = LOOP34[i + 1], q = j / per, ang = (a + (b - a) * q) / DEG, r = 10 ** ((d + (e - d) * q - att) / 20); out.push([r * cos(ang), r * sin(ang), i + q]); } const l = LOOP34.at(-1), r = 10 ** ((l[1] - att) / 20); out.push([r * cos(l[0] / DEG), r * sin(l[0] / DEG), LOOP34.length - 1], [0, 0, LOOP34.length - 1]); return out; }
/** Angle through which the line from the point 1 to the curve has turned (degrees), all along the curve. */
export function turning(pts) { let s = 0, last = null; return pts.map(([x, y, q]) => { const p = Math.atan2(y, x - 1); if (last !== null) { let d = p - last; d -= 2 * PI * Math.round(d / (2 * PI)); s += d; } last = p; return [q, s * DEG]; }); }
/** Gains at which the curve crosses the zero-phase axis, in dB: the predicted limits of the regions A to D. */
export const LIMITS = (() => { const out = []; for (let i = 0; i + 1 < LOOP34.length; i++) { const [a, d] = LOOP34[i], [b, e] = LOOP34[i + 1]; for (const m of [0, 360]) if ((a < m && b >= m) || (a > m && b <= m)) out.push(d + ((e - d) * (m - a)) / (b - a)); } return out.sort((x, y) => x - y); })();
/** Nyquist's examples: AJ = ±bⁿ/(1+iω)ⁿ with time in units of 1/a, b = B/a; example 8 with and without stray capacity. */
export const EXAMPLES = { 1: { n: 1, s: 1 }, 2: { n: 1, s: -1 }, 3: { n: 2, s: 1 }, 4: { n: 2, s: -1 }, 5: { n: 4, s: 1 }, 6: { n: 4, s: -1 } };
export const exampleLoop = (k, b) => { const { n, s } = EXAMPLES[k]; let den = [1]; for (let i = 0; i < n; i++) den = pmul(den, [1, 1]); return { num: [s * b ** n], den }; };
export const exampleEight = (A, stray) => ({ num: [A, A], den: pmul([1, 2], stray ? [1, 0.02] : [1]) });
/** Net clockwise turns of AJ(iω), ω from −∞ to ∞, around the point 1; the curve closes at its value for infinite frequency. */
export function ownTurns(L) { const top = L.num.length === L.den.length ? L.num.at(-1) / L.den.at(-1) : 0; let s = 0, last = null; for (const [x, y] of [...WC.map((w) => at(L, w)), ...logspace(1e3, 1e6, 60).map((w) => at(L, w)), [top, 0]]) { const p = Math.atan2(y, x - 1); if (last !== null) { let d = p - last; d -= 2 * PI * Math.round(d / (2 * PI)); s += d; } last = p; } return Math.round(-s / PI) || 0; }
/** Roots of 1 − AJ = 0 (Nyquist closes the loop without a sign reversal). */
export const ownRoots = (L) => closedRoots(L, -1);
/** Printed responses s(t), divided by B; t in 1/a. */
export function response(k, b, t) { const e = Math.exp(-t), x = b * t; return k === 1 ? Math.exp((b - 1) * t) : k === 2 ? -Math.exp(-(1 + b) * t) : k === 3 ? (Math.exp(x - t) - Math.exp(-x - t)) / 2 : k === 4 ? -e * sin(x) : k === 5 ? (Math.exp(x - t) - Math.exp(-x - t)) / 4 - (e * sin(x)) / 2 : ((c) => -((Math.exp(c - t) + Math.exp(-c - t)) * sin(c) - (Math.exp(c - t) - Math.exp(-c - t)) * cos(c)) / (2 * Math.SQRT2))(x / Math.SQRT2); }
/** Examples 1 and 2: the wave itself and its first m round trips, in time (divided by B). f_j = (±1)^{j+1} e^{−t}(bt)^j/j!. */
export function trips(sg, b, m, t) { let q = Math.exp(-t) * sg, s = q; for (let j = 1; j <= m; j++) { q *= (sg * b * t) / j; s += q; } return s; }
/** Time (units of 1/a) up to which the sum of the first m round trips stays within `share` of the full s(t). With x = bt the trips left out weigh |Σ_{j>m} (±x)^j/j!| against e^{±x}; summed directly, so nothing cancels. */
export function goodUntil(sg, b, m, share = 0.01) { const off = (x) => { let q = 1, s = 0; for (let j = 1; j <= m + 400; j++) { q *= (sg * x) / j; if (j > m) { s += q; if (abs(q) < 1e-18 * abs(s)) break; } } return abs(s) * Math.exp(-sg * x) - share; }; let hi = 0.02; while (off(hi) < 0) hi *= 1.5; return bisect(off, 0, hi, 60) / b; }

/* ── 7.18 Bode 1940 ── */
/** Phase lag of one corner of slope change 1 (20 dB per decade), as a share of its final 90°: x = f/corner. From Bode's integral; Legendre's chi function. */
const chi = (x) => { let s = 0, q = x; for (let k = 1; k < 60; k += 2) { s += q / (k * k); q *= x * x; if (q < 1e-17) break; } return s; };
export function cornerShare(x) { if (x === 1) return 0.5; if (x > 1) return 1 - cornerShare(1 / x); if (x <= 0) return 0; const X = x < 0.41421356 ? chi(x) : (PI * PI) / 8 + (Math.log(x) * Math.log((1 + x) / (1 - x))) / 2 - chi((1 - x) / (1 + x)); return (4 / (PI * PI)) * X; }
/** Loop gain (dB) made of straight pieces over octaves: corners [octave, change of slope in units of 20 dB/decade]. */
const UNIT = 20 * log10(2); // dB per octave for slope 1
export const polyGain = (A, corners, u) => corners.reduce((s, [q, k]) => s - k * UNIT * max(0, u - q), A);
export const polyLag = (corners, u) => corners.reduce((s, [q, k]) => s + 90 * k * cornerShare(2 ** (u - q)), 0);
/** Corners of the reader's curve: A up to octave 0, the levels at octaves 1 to 5, then `last` (slope units). */
export function readerCorners(A, levels, last) { const all = [A, ...levels], out = []; let old = 0; for (let i = 0; i < all.length; i++) { const k = i + 1 < all.length ? (all[i] - all[i + 1]) / UNIT : last; out.push([i, k - old]); old = k; } return out; }
/** Ideal cutoff A + iB = K + k log[√(1−f²)+if]: gain above f = 1, lag in degrees; k slope units. */
export const idealGain = (A, k, f) => (f <= 1 ? A : A - 20 * k * log10(f + sqrt(f * f - 1)));
export const idealLag = (k, f) => k * (f < 1 ? Math.asin(f) * DEG : 90);
export const slopeOf = (margin) => 2 * (1 - margin / 180);
/** Octaves from the edge of the band to loop gain 1: ideal cutoff, and the same slope drawn as a straight line. */
export const octavesIdeal = (A, k) => Math.log2(Math.cosh((A * Math.LN10) / (20 * k))), octavesLine = (A, k) => A / (k * UNIT);
/** Bode's formulas (7) and (9): greatest feedback without margins, and with margins of x dB and `margin` degrees. */
export const mostFeedback = (fa, n) => 40 * log10((4 * fa) / n);
export const withMargins = (Am, n, x, margin) => { const y = margin / 180; return Am - ((Am + 17.4) * y + ((n - 2) / n) * x + (2 / n) * x * y); };
/** The curve itself: ideal cutoff down to −x dB at fd, level until fc, then the asymptote of slope n through 0 dB at fa (band edge f = 1). */
export function build(Am, n, x, margin) {
  const k = slopeOf(margin), fa = (n * 10 ** (Am / 40)) / 4, fc = fa * 10 ** (x / (20 * n)), fd = (fc * k) / n, A = 20 * k * log10(fd + sqrt(fd * fd - 1)) - x;
  const gain = (f) => idealGain(A, k, f) + (f > fd ? 20 * k * log10(f / fd) : 0) - (f > fc ? 20 * n * log10(f / fc) : 0), lag = (f) => idealLag(k, f) - 90 * k * cornerShare(f / fd) + 90 * n * cornerShare(f / fc); return { k, fa, fc, fd, A, gain, lag };
}
/** Where a loop given by gain (dB) and lag (degrees) meets 0 dB and an odd multiple of 180° (`half`, with that multiple as `at`), on a grid of octaves;
 *  the net clockwise turns around −1 of the whole curve; and `most`, the lag of largest size (a lead is negative) while the gain is at least 1.
 *  Rising gain forces a lead, so −180°, 540° and so on count as much as 180°. The range must reach the last fall through 0 dB. */
export function judge(gain, lag, u0 = -3, u1 = 12, n = 900) {
  const zero = [], half = [], up1 = (g) => g > -1e-9, cell = (l) => Math.ceil((l - 180) / 360); let a = u0, gp = gain(a), lp = lag(a), most = up1(gp) ? lp : 0; const worse = (l) => { if (abs(l) > abs(most)) most = l; };
  for (let i = 1; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n, g = gain(u), l = lag(u); if (up1(g)) worse(l);
    if (up1(gp) !== up1(g)) { const q = bisect((t) => gain(t) + 1e-9, a, u, 40); zero.push({ u: q, lag: lag(q), down: !up1(g) }); worse(lag(q)); }
    for (let c = cell(lp), d = Math.sign(cell(l) - c); c !== cell(l); c += d) { const at = 360 * (d > 0 ? c : c - 1) + 180, q = bisect((t) => lag(t) - at, a, u, 40); half.push({ u: q, at, gain: gain(q), in: d > 0 }); }
    gp = g; lp = l; a = u;
  }
  return { zero, half, most, turns: 2 * half.reduce((s, h) => s + (up1(h.gain) ? (h.in ? 1 : -1) : 0), 0) };
}
/** The reader's curve, judged over a range that contains its last fall through gain 1; the stretches with gain above 1, and the smallest phase margin. */
export function judgeReader(A, levels, last) {
  const cs = readerCorners(A, levels, last), gain = (u) => polyGain(A, cs, u), lag = (u) => polyLag(cs, u), u1 = 6 + max(0, levels.at(-1)) / (UNIT * last), J = judge(gain, lag, -8, u1, Math.ceil(100 * (u1 + 8))), above = []; let from = -Infinity;
  for (const z of J.zero) if (z.down) above.push([from, z.u]); else from = z.u; return { ...J, gain, lag, above, end: J.zero.at(-1), margin: 180 - abs(J.most) };
}
