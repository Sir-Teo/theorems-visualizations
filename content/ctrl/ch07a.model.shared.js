// Control Theory 7.1–7.5: loops as transfer functions with an optional delay, closed Nyquist contours with an adaptive count of turns,
// a simulated sine test on the cut loop, a noisy test on the closed loop, Bode factors with their straight lines.
// Conventions of the chapter: negative feedback, critical point −1, clockwise turns positive, N = Z − P.
import { cadd, cmul, cdiv, cabs, carg, cexp, pvalC, realize, ssMatrices, ssOut, fitSine } from './ch01.shared.js';
import { loopModel, polynomialRoots, matrixExponential, stepResponse } from './ch06.shared.js';

export { cadd, cmul, cdiv, cabs, carg, cexp, stepResponse };
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const DEG = 180 / Math.PI, TAU = 2 * Math.PI;
export const dB = (g) => 20 * Math.log10(g);
export const wrap = (a) => a - TAU * Math.round(a / TAU);
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const logseq = (a, b, n, f = (x) => x) => seq(Math.log10(a), Math.log10(b), n, (q) => f(10 ** q));

/* ── loops ── */
/** L(s) = K n(s)/d(s) · e^(−τs); coefficients ascending. Returns a function of s = [re, im]. */
export const loopAt = ({ n, d, tau = 0 }, K = 1) => (s) => { const q = cdiv(pvalC(n, s), pvalC(d, s)), z = tau ? cmul(q, cexp([-tau * s[0], -tau * s[1]])) : q; return [K * z[0], K * z[1]]; };
/** Loops of 7.4 and 7.5. `poles`: poles of L; `axis`: heights of the poles on the imaginary axis; `P`: poles with Re s > 0. */
export const LOOPS = {
  lags: { n: [1], d: [1, 3, 3, 1], poles: [[-1, 0], [-1, 0], [-1, 0]], axis: [], P: 0 },
  cond: { n: [108, 36, 3], d: [0, 1, 2, 1], poles: [[0, 0], [-1, 0], [-1, 0]], axis: [0], P: 0 },
  unstable: { n: [2, 1], d: [-1, 0, 1], poles: [[1, 0], [-1, 0]], axis: [], P: 1 },
  int1: { n: [1], d: [0, 1, 2, 1], poles: [[0, 0], [-1, 0], [-1, 0]], axis: [0], P: 0, order: 1 },
  int2: { n: [1, 1], d: [0, 0, 1], poles: [[0, 0], [0, 0]], axis: [0], P: 0, order: 2 },
  int3: { n: [1, 2, 1], d: [0, 0, 0, 1], poles: [[0, 0], [0, 0], [0, 0]], axis: [0], P: 0, order: 3 },
  pair: { n: [1, 1], d: [1, 0, 1], poles: [[0, 1], [0, -1]], axis: [-1, 1], P: 0, order: 1 },
  pairlag: { n: [1], d: [1, 1, 1, 1], poles: [[0, 1], [0, -1], [-1, 0]], axis: [-1, 1], P: 0, order: 1 },
};
/** Closed-loop poles: places from a root finder, numbers right of and on the axis from chapter 6’s exact Routh count of the given coefficients. */
export function closedLoop({ n, d }, K) { const m = loopModel(d, n, K); return { roots: m.roots, right: m.routh.right, axis: m.routh.axis }; }

/* ── closed contours ── */
/** Pieces of the contour round the right half-plane, run clockwise: up the axis, small half-circles round the poles on it, back along the big arc. */
export function pieces({ axis = [], side = 'right', r = 1e-3, R = 1e3 } = {}) {
  const out = [], at = [...axis].sort((a, b) => a - b), dir = side === 'right' ? 1 : -1;
  // spacing: fine near both ends of a stretch and near zero
  const line = (a, b) => { const k = 9, u0 = Math.asinh(a * 200), u1 = Math.asinh(b * 200); out.push({ kind: 'axis', from: a, to: b, n: k * 12, at: (u) => [0, u <= 0 ? a : u >= 1 ? b : Math.sinh(u0 + (u1 - u0) * u) / 200] }); };
  let low = -R; for (const c of at) { line(low, c - r); out.push({ kind: 'small', centre: c, n: 60, at: (u) => { const th = -Math.PI / 2 + dir * Math.PI * u; return [r * Math.cos(th), c + r * Math.sin(th)]; } }); low = c + r; }
  line(low, R); out.push({ kind: 'big', n: 60, at: (u) => { const th = Math.PI / 2 - Math.PI * u; return [R * Math.cos(th), R * Math.sin(th)]; } });
  return out;
}
/** The radial map ρ → 2ρ/(1+ρ): the whole plane in a disc of radius 2. Angles seen from 0 and the unit circle stay, so −1 stays. */
export const squash = (z) => { const r = Math.hypot(z[0], z[1]); if (!Number.isFinite(r)) return [0, 0]; const k = 2 / (1 + r); return [z[0] * k, z[1] * k]; };
/**
 * Run f along the pieces and follow the angle of f(s) − c. Steps are halved until the angle turns by less than 0.2 rad
 * and the picture moves by less than 0.06. Rows: { s, z, u, kind, turn } with u the share of the way and turn the clockwise turns so far.
 */
export function trace(f, list, { c = [-1, 0], weights = { axis: 2, small: 1, big: 1 } } = {}) {
  const total = list.reduce((a, p) => a + weights[p.kind], 0), rows = [], starts = []; let base = 0, turned = 0, last = null, worst = 0;
  const see = (z) => Math.atan2(z[1] - c[1], z[0] - c[0]);
  const push = (p, u, s, z) => { const a = see(z); if (last !== null) { const step = wrap(a - last); worst = Math.max(worst, Math.abs(step)); turned -= step; } last = a; rows.push({ s, z, u: base + (u * weights[p.kind]) / total, kind: p.kind, turn: turned / TAU }); };
  for (const p of list) {
    starts.push({ kind: p.kind, u: base }); let u0 = 0, s0 = p.at(0), z0 = f(s0); push(p, 0, s0, z0);
    for (let i = 1; i <= p.n; i++) {
      const stack = [i / p.n];
      while (stack.length) {
        const u = stack[stack.length - 1], s = p.at(u), z = f(s), a = squash(z0), b = squash(z);
        if (u - u0 > 1e-8 && (Math.abs(wrap(see(z) - see(z0))) > 0.2 || Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.06)) { stack.push((u0 + u) / 2); continue; }
        stack.pop(); push(p, u, s, z); u0 = u; z0 = z;
      }
    }
    base += weights[p.kind] / total;
  }
  const raw = turned / TAU; return { rows, starts, raw, N: Math.round(raw) + 0, worst };
}
/** Signed passages through the real axis left of −1: +1 upward (clockwise round −1), −1 downward. Their sum is N. */
export function crossings(rows) {
  const out = []; for (let i = 0; i < rows.length; i++) { const a = rows[i].z, b = rows[(i + 1) % rows.length].z; if ((a[1] < 0) === (b[1] < 0)) continue; const x = a[0] + ((b[0] - a[0]) * -a[1]) / (b[1] - a[1]); if (x < -1) out.push({ x, sign: b[1] >= 0 ? 1 : -1, u: rows[i].u }); } return out;
}
/** The passages gathered by place: mirror halves of the curve cross the axis at the same point. */
export function passages(list) { const out = []; for (const { x, sign } of list) { const g = out.find((q) => Math.abs(q.x / x - 1) < 0.01); if (g) { g.sum += sign; g.count++; } else out.push({ x, sum: sign, count: 1 }); } return out.sort((a, b) => b.x - a.x); }
/** The row nearest to a share u of the way. */
export const rowAt = (rows, u) => { let lo = 0, hi = rows.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (rows[m].u <= u) lo = m; else hi = m; } return u - rows[lo].u <= rows[hi].u - u ? rows[lo] : rows[hi]; };
/** Clockwise turns so far of the arrow from the fixed point p to the moving s, along given rows. */
export function turning(rows, p) { let last = null, sum = 0; return rows.map(({ s }) => { const a = Math.atan2(s[1] - p[1], s[0] - p[0]); if (last !== null) sum -= wrap(a - last); last = a; return sum / TAU; }); }

/* ── 7.1: a sine on the cut loop ── */
export const TESTS = {
  lags: { n: [3], d: [1, 3, 3, 1], stable: true }, // 3/(s+1)³
  ringing: { n: [0.25], d: [1, 0.15, 1], stable: true }, // 0.25/(s² + 0.15 s + 1): the free swing dies with a time constant of 13.3 s
  runaway: { n: [2, 1], d: [-1, 0, 1], stable: false }, // (s+2)/(s² − 1): grows by e in 1 s
};
/**
 * Switch on x = sin ωt at t = 0 on the cut loop at rest, wait, then fit a sine to one period of the returned signal z (which carries the comparator’s minus sign).
 * The step from sample to sample is the matrix exponential of the loop joined to a sine generator; L(iω) is not used.
 */
export function sineTest(sys, w, wait, { per = 48, jump = false } = {}) {
  const b = realize({ num: sys.n, den: sys.d }), { A, B } = ssMatrices(b), n = b.n, T = TAU / w, before = jump ? (wait > 0 ? 1 : 0) : Math.ceil((wait / T) * per), h = before ? wait / before : T / per; // `jump`: one exact step over the whole wait
  const aug = [...A.map((row, i) => [...row, B[i], 0]), [...new Array(n + 1).fill(0), w], [...new Array(n).fill(0), -w, 0]]; // last two: sin, cos
  const step = (E, x) => E.map((row) => row.reduce((s, q, j) => s + q * x[j], 0)), E = matrixExponential(aug, h), F = matrixExponential(aug, T / per);
  let q = [...new Array(n).fill(0), 0, 1], t = 0; const ts = [0], zs = [0], xs = [0], put = () => { ts.push(t); xs.push(q[n]); zs.push(-ssOut(b, q.slice(0, n), q[n])); };
  for (let i = 1; i <= before; i++) { q = step(E, q); t = i * h; put(); } const start = ts.length - 1, t0 = t; for (let i = 1; i <= per; i++) { q = step(F, q); t = t0 + (i * T) / per; put(); }
  const fit = fitSine(ts.slice(start, -1), zs.slice(start, -1), w), a = fit.phase + Math.PI / 2; // x = cos(ωt − 90°)
  return { t: ts, x: xs, z: zs, start, t0, T, L: [-fit.amp * Math.cos(a), -fit.amp * Math.sin(a)] };
}
/** Largest transient left in the period that was read, as a share of |L|: the returned signal minus the steady sine that belongs to L. */
export const leftover = ({ t, z, start }, L, w) => { let most = 0; for (let i = start; i < t.length; i++) most = Math.max(most, Math.abs(z[i] + L[0] * Math.sin(w * t[i]) + L[1] * Math.cos(w * t[i]))); return most / cabs(L); };

/* ── 7.1: closed loop with noise ── */
export function random(seed) { let a = (seed * 0x9e3779b9) >>> 0; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return Object.assign(u, { normal: () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(TAU * u()) }); }
/**
 * Fourier values of one frequency in many records. Injected r, loop noise v (independent, complex Gaussian, power ratio rho = noise ÷ test signal);
 * x = (r − v)/(1+L) goes into the loop, y = (Lr + v)/(1+L) comes back. `plain` = Syx/Sxx, `cross` = Syr/Sxr, after each number of records.
 */
export function closedTest(L, rho, count, seed) {
  const g = random(seed), back = cdiv([1, 0], [1 + L[0], L[1]]), k = Math.sqrt(rho), conj = (z) => [z[0], -z[1]], out = []; let yx = [0, 0], xx = 0, yr = [0, 0], xr = [0, 0];
  for (let i = 0; i < count; i++) { const r = [g.normal(), g.normal()], v = [k * g.normal(), k * g.normal()], x = cmul([r[0] - v[0], r[1] - v[1]], back), y = cmul(cadd(cmul(L, r), v), back); yx = cadd(yx, cmul(y, conj(x))); xx += x[0] ** 2 + x[1] ** 2; yr = cadd(yr, cmul(y, conj(r))); xr = cadd(xr, cmul(x, conj(r))); out.push({ plain: [yx[0] / xx, yx[1] / xx], cross: cdiv(yr, xr) }); }
  return out;
}
/** Where `plain` goes with ever more records: (L − ρ)/(1 + ρ). */
export const plainLimit = (L, rho) => [(L[0] - rho) / (1 + rho), L[1] / (1 + rho)];

/* ── 7.1: moths ── */
export const pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i] / 1000, flat[2 * i + 1] / 1000]);
export const mean = (zs) => zs.reduce((s, z) => [s[0] + z[0] / zs.length, s[1] + z[1] / zs.length], [0, 0]);
export const openFrom = (H) => cdiv(H, [1 - H[0], -H[1]]);
/** Draw the animals again with replacement; L from the mean H of each draw, and the middle 95% of |L|. */
export function resampled(zs, draws = 400, seed = 7) { const g = random(seed), Ls = Array.from({ length: draws }, () => openFrom(mean(zs.map(() => zs[Math.floor(g() * zs.length)])))), m = Ls.map(cabs).sort((a, b) => a - b); return { Ls, lo: m[Math.floor(0.025 * draws)], hi: m[Math.ceil(0.975 * draws) - 1] }; }

/* ── 7.2: Bode factors. gain in dB, phase in degrees; `line` are the straight lines ── */
const slope = (w, a) => (w > a ? 20 * Math.log10(w / a) : 0), ramp = (w, a) => clamp(45 * (Math.log10(w / a) + 1), 0, 90);
export const FACTORS = {
  gain: (K) => ({ gain: () => dB(K), phase: () => 0, gainLine: () => dB(K), phaseLine: () => 0 }),
  integrators: (m) => { const g = (w) => -20 * m * Math.log10(w), p = () => -90 * m; return { gain: g, phase: p, gainLine: g, phaseLine: p }; },
  lags: (a, m) => ({ gain: (w) => -10 * m * Math.log10(1 + (w / a) ** 2), phase: (w) => -m * Math.atan(w / a) * DEG, gainLine: (w) => -m * slope(w, a), phaseLine: (w) => -m * ramp(w, a) }),
  zero: (b) => ({ gain: (w) => 10 * Math.log10(1 + (w / b) ** 2), phase: (w) => Math.atan(w / b) * DEG, gainLine: (w) => slope(w, b), phaseLine: (w) => ramp(w, b) }),
  delay: (tau) => ({ gain: () => 0, phase: (w) => -w * tau * DEG, gainLine: () => 0, phaseLine: (w) => -w * tau * DEG }), // no straight line exists: the exact curve
  /** (ω0²)/(s² + 2ζω0 s + ω0²), or its inverse with sign = +1. */
  swing: (w0, zeta, sign = -1) => ({ gain: (w) => { const x = w / w0; return sign * 10 * Math.log10((1 - x * x) ** 2 + (2 * zeta * x) ** 2); }, phase: (w) => { const x = w / w0; return sign * Math.atan2(2 * zeta * x, 1 - x * x) * DEG; }, gainLine: (w) => sign * 2 * slope(w, w0), phaseLine: (w) => (w > w0 ? sign * 180 : 0) }),
};
export const sumOf = (list) => Object.fromEntries(['gain', 'phase', 'gainLine', 'phaseLine'].map((k) => [k, (w) => list.reduce((s, f) => s + f[k](w), 0)]));
/** Piezo drive of an atomic force microscope, fitted model printed by Åström and Murray, p. 9-38. Frequencies in kHz, delay in ms. */
export const AFM = { k: 5, f: [2.4, 2.6, 6.5, 8.3, 9.3], zeta: [0.03, 0.03, 0.042, 0.025, 0.032], up: [0, 3], delay: 0.1 };
export const afm = () => sumOf([FACTORS.gain(AFM.k), ...AFM.f.map((f, i) => FACTORS.swing(f, AFM.zeta[i], AFM.up.includes(i) ? 1 : -1)), FACTORS.delay(TAU * AFM.delay)]);
/** (s+1)/((s+0.1)(s+10)) and what a mirrored zero, a mirrored pole or a delay makes of it. */
export const TWINS = { none: { n: [1, 1], p: [-0.1, -10] }, zero: { n: [1, -1], p: [-0.1, -10] }, pole: { n: [1, 1], p: [0.1, -10] }, delay: { n: [1, 1], p: [-0.1, -10] } };
export const twinAt = (k, tau = 0) => { const { n, p } = TWINS[k], q = p[0], r = p[1]; return loopAt({ n, d: [q * r, -q - r, 1], tau: k === 'delay' ? tau : 0 }); };
/** Phase without jumps along rising frequencies, started at the value nearest to `from`. */
export function unwrapped(f, ws, from = 0) { let a = null; return ws.map((w) => { const q = carg(f([0, w])) * DEG; a = q + 360 * Math.round(((a ?? from) - q) / 360); return a; }); }
/** Step response of a twin from rest, by partial fractions. */
export function twinStep(k, tau, t) { const { n, p: [a, b] } = TWINS[k], u = k === 'delay' ? t - tau : t; if (u < 0) return 0; const N = (s) => n[0] + n[1] * s; return N(0) / (a * b) + (N(a) / (a * (a - b))) * Math.exp(a * u) + (N(b) / (b * (b - a))) * Math.exp(b * u); }

/* ── 7.3: `poles` on the real axis and `top`, so that |L(iω)| = top ÷ product of the distances from the poles ── */
export const CURVES = {
  delay: { n: [1.4], d: [1, 2, 1], tau: 1, poles: [-1, -1], top: 1.4 }, // 1.4 e^(−s)/(s+1)²
  lags: { n: [3], d: [1, 3, 3, 1], poles: [-1, -1, -1], top: 3 }, // 3/(s+1)³
  motor: { n: [1], d: [0, 1, 2], poles: [0, -0.5], top: 0.5 }, // 1/(2s² + s)
};
export const FAR = { strict: { n: [3], d: [1, 3, 3, 1], end: 0 }, direct: { n: [3, 1], d: [1, 1], end: 1 }, improper: { n: [0.5, 0.5], d: [1], end: Infinity } };
/** The same loop run `speed` times as fast: L(s/speed). */
export const faster = ({ n, d, tau = 0 }, speed) => ({ n: n.map((q, i) => q / speed ** i), d: d.map((q, i) => q / speed ** i), tau: tau / speed });

/* ── 7.4: a pole that the controller cancels ── */
/**
 * Plant 1/(s−1), controller (s−a)/(s(s+2)), unity feedback, reference step 1 and a constant push `push` at the plant input.
 * States: plant output y and the two of the controller. Exact steps by the matrix exponential.
 */
export function hidden(a, push, { end = 10, samples = 200 } = {}) {
  // controller: c1' = c2, c2' = −2 c2 + (1 − y), u = c2 − a c1; plant: y' = y + u + push
  const A = [[1, -a, 1, push], [0, 0, 1, 0], [-1, 0, -2, 1], [0, 0, 0, 0]], h = end / samples, E = matrixExponential(A, h); let q = [0, 0, 0, 1]; const out = [[0, 0]];
  for (let i = 1; i <= samples; i++) { q = E.map((row) => row.reduce((s, x, j) => s + x * q[j], 0)); out.push([i * h, q[0]]); } return out;
}
export const hiddenPoly = (a) => [-a, -1, 1, 1]; // (s−1)s(s+2) + (s − a)
export const hiddenLoop = (a) => (a === 1 ? { n: [1], d: [0, 2, 1], axis: [0], P: 0 } : { n: [-a, 1], d: [0, -2, 1, 1], axis: [0], P: 1 });
export const rootsOf = (c) => polynomialRoots(c).roots;

/* ── 7.5: double integrator with (2ζs + 1)/s² ── */
export function doubled(zeta) {
  const f = loopAt({ n: [1, 2 * zeta], d: [0, 0, 1] }), g = Math.sqrt(2 * zeta * zeta + Math.sqrt(4 * zeta ** 4 + 1)), z = f([0, g]); // |L| = 1: ω⁴ = 1 + 4ζ²ω²
  let near = { d: Infinity, w: 0 }; for (let i = 0; i <= 4000; i++) { const w = 10 ** (-1 + (2.5 * i) / 4000), q = f([0, w]), d = Math.hypot(1 + q[0], q[1]); if (d < near.d) near = { d, w }; }
  return { f, cross: g, margin: 180 + carg(z) * DEG - (carg(z) > 0 ? 360 : 0), near };
}
