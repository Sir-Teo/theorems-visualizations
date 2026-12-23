// Models for Control 7.10–7.13: phase from gain, delay with several crossings, the decibel–phase plane, peak and overshoot.
// Frequencies in rad/s, gains as ratios unless a name says dB, angles in radians unless a name says Deg.
// A loop is { num, den, delay } with ascending coefficients; negative unity feedback, critical point −1.
import { pvalC, cdiv, pmul, padd, pval, realize, ssMatrices, clamp } from './ch02.shared.js';
import { polyRoots, expm } from '../../assets/js/viz/math.js';

export { clamp, pmul, padd };
export const DEG = 180 / Math.PI, TAU = 2 * Math.PI;
export const dB = (x) => 20 * Math.log10(x), ratio = (d) => 10 ** (d / 20);
const roots = (p) => polyRoots(p).map((z) => [z.re, z.im]);

/* ── loops ── */
export const loop = (num, den, delay = 0) => ({ num, den, delay });
export const times = (L, k) => ({ ...L, num: L.num.map((c) => c * k) });
export function at(L, w) { const z = cdiv(pvalC(L.num, [0, w]), pvalC(L.den, [0, w])); if (!L.delay) return z; const c = Math.cos(w * L.delay), s = Math.sin(w * L.delay); return [z[0] * c + z[1] * s, z[1] * c - z[0] * s]; }
export const abs = (z) => Math.hypot(z[0], z[1]);
export const closed = (z) => cdiv(z, [1 + z[0], z[1]]);
/** Clockwise angle from a point of the loop curve to −1, in [0, 2π): the lag that would carry it there. */
export const lagTo = (z) => { const a = Math.atan2(z[1], z[0]) + Math.PI; return a >= TAU ? a - TAU : a; };
/** |P(iω)|² as a polynomial in ω². */
function square(p) { const e = [], o = []; p.forEach((c, k) => { const s = (k >> 1) % 2 ? -c : c; (k % 2 ? o : e).push(s); }); return padd(pmul(e, e), o.length ? pmul([0, 1], pmul(o, o)) : [0]); }
/** Every frequency with |L| = 1, rising; `up` tells that the gain rises there. A delay changes none of them. */
export function crossovers(L) {
  const q = padd(square(L.num), square(L.den).map((c) => -c)), d = q.slice(1).map((c, j) => c * (j + 1));
  return roots(q).filter((z) => z[0] > 1e-12 && Math.abs(z[1]) < 1e-7 * z[0]).map((z) => Math.sqrt(z[0])).sort((a, b) => a - b).map((w) => ({ w, lag: lagTo(at({ ...L, delay: 0 }, w)), up: pval(d, w * w) > 0 }));
}
/** Without delay: number of closed-loop roots with positive real part, and the rightmost real part. */
export function closedPoles(L) { const r = roots(padd(L.num, L.den)); return { right: r.filter((z) => z[0] > 0).length, worst: Math.max(...r.map((z) => z[0])), roots: r }; }

/* ── 7.10 ── */
const chi = (x) => { let s = 0, p = x; for (let k = 1; k < 400; k += 2) { const t = p / (k * k); s += t; if (t < 1e-17) break; p *= x * x; } return s; };
/** Phase (radians) at x = ω/ω_corner of a gain that is flat below the corner and rises by 20 dB per decade above it: (Li₂(x) − Li₂(−x))/π for x ≤ 1. */
export function corner(x) {
  if (x <= 0) return 0; if (x > 1) return Math.PI / 2 - corner(1 / x);
  const y = (1 - x) / (1 + x); return (2 / Math.PI) * (x < 0.4142 ? chi(x) : Math.PI ** 2 / 8 + (x < 1 ? 0.5 * Math.log(x) * Math.log((1 + x) / (1 - x)) : 0) - chi(y));
}
/** ln coth(|u|/2): how much the slope at ω′ = ω eᵘ counts for the phase at ω. */
export const weight = (u) => -Math.log(Math.tanh(Math.abs(u) / 2));
/** Share of the whole weight within a factor r on either side. */
export const share = (r) => 1 - (4 / Math.PI) * corner(1 / r);
/** Straight pieces through [frequency, dB]; the first and last go on for ever. Slopes in units of 20 dB per decade. */
export const slopes = (pts) => pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / (20 * Math.log10(p[0] / pts[i][0])));
export function gainOf(pts, w) { const n = slopes(pts); let i = 0; while (i < n.length - 1 && w > pts[i + 1][0]) i++; return pts[i][1] + n[i] * 20 * Math.log10(w / pts[i][0]); }
/** Slopes just below and just above ω; they differ only at a corner. */
export function slopesAt(pts, w) { const n = slopes(pts); let i = 0; while (i < n.length - 1 && w > pts[i + 1][0] * (1 + 1e-9)) i++; return i < n.length - 1 && Math.abs(w / pts[i + 1][0] - 1) < 1e-9 ? [n[i], n[i + 1]] : [n[i], n[i]]; }
/** Least phase (degrees) that goes with the pieces. */
export function leastPhase(pts, w) { const n = slopes(pts); let s = (n[0] * Math.PI) / 2; for (let i = 1; i < n.length; i++) if (n[i] !== n[i - 1]) s += (n[i] - n[i - 1]) * corner(w / pts[i][0]); return s * DEG; }
/**
 * Where the pieces meet 0 dB, decided by the signs of the given gains and not by a rounded frequency.
 * `cross`: one entry for each change of sign; `touch`: single points at 0 dB with the same sign on both sides;
 * `flat`: whole stretches [from, to] that lie on 0 dB.
 */
export function zeroes(pts) {
  const n = slopes(pts), last = pts.length - 1, cross = [], touch = [], flat = [], sign = (x) => (x > 0 ? 1 : x < 0 ? -1 : 0);
  const nodes = [{ w: 0, s: n[0] ? -sign(n[0]) : sign(pts[0][1]) }, ...pts.map((p) => ({ w: p[0], s: sign(p[1]) })), { w: Infinity, s: sign(n.at(-1)) || sign(pts[last][1]) }];
  let before = 0, on = [];
  nodes.forEach((q, k) => {
    if (!q.s) { on.push(q.w); return; }
    if (on.length > 1) flat.push([on[0], on.at(-1)]);
    else if (on.length) (before === q.s ? touch.push(on[0]) : cross.push({ w: on[0], up: q.s > 0 }));
    else if (before && before !== q.s) { const i = Math.min(Math.max(k - 2, 0), n.length - 1); cross.push({ w: pts[i][0] * 10 ** (-pts[i][1] / (20 * n[i])), up: q.s > 0 }); }
    before = q.s; on = [];
  });
  if (on.length) flat.push([on[0], on.at(-1)]);
  return { cross, touch, flat };
}
/** Gain samples of a loop, `per` in each decade, from 10⁻⁴ to 10⁴. */
export const sampleGain = (L, per) => Array.from({ length: 8 * per + 1 }, (_, i) => { const w = 10 ** (-4 + i / per); return [w, dB(abs(at(L, w)))]; });
export const slopeAt = (L, w) => (dB(abs(at(L, w * 1.0005))) - dB(abs(at(L, w / 1.0005)))) / (40 * Math.log10(1.0005));
/** Phase in degrees, followed without jumps from low frequency; `start` is its value there. */
export function phaseCurve(L, ws, start) { let last = start; return ws.map((w) => { let a = Math.atan2(...at(L, w).reverse()) * DEG; a += 360 * Math.round((last - a) / 360); last = a; return a; }); }

/* ── 7.11 ── */
/** Delays at which a pair of closed-loop roots crosses the imaginary axis: `into` the right half-plane where |L| falls, back where it rises. */
export function delayEvents(cross, most) { const out = []; for (const c of cross) for (let t = c.lag / c.w; t <= most; t += TAU / c.w) out.push({ t, w: c.w, into: !c.up }); return out.sort((a, b) => a.t - b.t); }
export const delayMargin = (cross) => cross.reduce((m, c) => (c.lag / c.w < m.t ? { t: c.lag / c.w, ...c } : m), { t: Infinity });
/** Closed-loop roots in the right half-plane at delay t, for a loop that is stable without delay. */
export const rightRoots = (cross, t) => 2 * delayEvents(cross, t).reduce((s, e) => s + (e.into ? 1 : -1), 0);
/**
 * Unit step into the closed loop with the loop's delay. The input r − y(t − θ) is taken as straight between samples,
 * and the linear part is stepped exactly for such inputs. L must be strictly proper.
 */
export function stepDelayed(L, T, N) {
  const b = realize({ num: L.num, den: L.den }), { A, B } = ssMatrices(b), n = b.n, h = T / N, m = n + 2;
  const E = expm(Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i < n ? (j < n ? A[i][j] * h : j === n ? B[i] * h : 0) : i === n && j === n + 1 ? 1 : 0))));
  const y = new Float64Array(N + 1), shift = (L.delay ?? 0) / h; let x = new Float64Array(n), nx = new Float64Array(n);
  const G0 = E.slice(0, n).map((r) => r[n] - r[n + 1]), G1 = E.slice(0, n).map((r) => r[n + 1]), C = b.C, cg = C.reduce((s, c, i) => s + c * G1[i], 0);
  const past = (k) => { if (k <= 0) return 0; const i = Math.floor(k), f = k - i; return y[i] * (1 - f) + (f ? y[i + 1] * f : 0); };
  let u = 1;
  for (let k = 0; k < N; k++) {
    let free = 0; for (let i = 0; i < n; i++) { let s = G0[i] * u; for (let j = 0; j < n; j++) s += E[i][j] * x[j]; nx[i] = s; free += C[i] * s; }
    // the new input contains the new output itself when the delay is shorter than one step
    const q = k + 1 - shift, own = shift < 1 ? 1 - shift : 0, r = own ? 1 - (1 - own) * y[k] : 1 - past(q), u1 = (r - own * free) / (1 + own * cg);
    for (let i = 0; i < n; i++) nx[i] += G1[i] * u1;
    y[k + 1] = free + cg * u1; u = u1; [x, nx] = [nx, x];
  }
  return y;
}

/* ── 7.12 ── */
/** The loop value whose closed loop is M e^{iψ}. */
export function fromClosed(M, psi) { const t = [M * Math.cos(psi), M * Math.sin(psi)]; return cdiv(t, [1 - t[0], -t[1]]); }
/** Phase in degrees within (from − 360, from]. */
export const wrap = (deg, from = 0) => { let a = (deg - from) % 360; if (a > 0) a -= 360; return a + from; };
export const chartPoint = (z, from = 0) => [wrap(Math.atan2(z[1], z[0]) * DEG, from), dB(abs(z))];
/** One contour |T| = M in the decibel–phase plane, with null where it leaves one 360° section. */
export function mContour(M, n = 360, from = 0) {
  const out = []; let last = null;
  for (let i = 0; i <= n; i++) { const psi = (TAU * (i + 0.5 * (M === 1))) / n, z = fromClosed(M, psi); if (!Number.isFinite(z[0])) { out.push(null); last = null; continue; } const p = chartPoint(z, from); if (last && Math.abs(p[0] - last[0]) > 180) out.push(null); out.push(p); last = p; }
  return out;
}
/** Height in dB of the contour |T| = M at a phase in degrees; of two heights the upper one. */
export function contourLevel(M, deg) { const c = Math.cos(deg / DEG), q = 1 / M / M - 1; if (M === 1) return dB(-1 / (2 * c)); const r = Math.sqrt(Math.max(0, c * c + q)); return dB(q < 0 ? (c - r) / q : (c + r) / q); }
/** Contour arg T = ψ: M from very small to very large. */
export function nContour(psi, from = 0) { const out = []; let last = null; for (let i = 0; i <= 300; i++) { const v = i / 150 - 1 + 1e-6, p = chartPoint(fromClosed(10 ** (3 * v * v * v), psi), from); if (last && Math.abs(p[0] - last[0]) > 180) out.push(null); out.push(p); last = p; } return out; }
/** Margins that a closed-loop peak of at most M promises, whatever the loop. */
export const promised = (M) => ({ phase: 2 * Math.asin(Math.min(1, 1 / (2 * M))), up: 1 + 1 / M, down: M > 1 ? 1 - 1 / M : 0 });
/** Largest |T(iω)| over [lo, hi]: a scan in log ω, then golden sections. */
export function peakOf(L, lo = 1e-3, hi = 1e3, n = 400) {
  const f = (u) => abs(closed(at(L, Math.exp(u)))), a = Math.log(lo), d = (Math.log(hi) - a) / n; let best = 0, k = 0;
  for (let i = 0; i <= n; i++) { const y = f(a + i * d); if (y > best) { best = y; k = i; } }
  let p = a + Math.max(0, k - 1) * d, q = a + Math.min(n, k + 1) * d; const g = 0.6180339887498949;
  for (let i = 0; i < 40; i++) { const r = q - g * (q - p), s = p + g * (q - p); if (f(r) > f(s)) q = s; else p = r; }
  const w = Math.exp((p + q) / 2), M = f((p + q) / 2); return M > best ? { M, w } : { M: best, w: Math.exp(a + k * d) };
}
/** −40, −20, −40 dB per decade with corners at 1 and n, and gain 1 at the frequency n^(1−f). */
export function section(n, f) { const w = n ** (1 - f), L = loop([1, 1], [0, 0, 1, 1 / n]); return { L: times(L, 1 / abs(at(L, w))), w }; }

/* ── 7.13 ── */
/** ωₙ²/(s(s + 2ζωₙ)) with ωₙ = 1, given its phase margin φ (radians, below π/2). */
export function secondOrder(phi) {
  const c = Math.cos(phi), z = Math.sin(phi) / (2 * Math.sqrt(c));
  return { zeta: z, wc: Math.sqrt(c), peak: z < Math.SQRT1_2 ? 1 / (2 * z * Math.sqrt(1 - z * z)) : 1, wr: z < Math.SQRT1_2 ? Math.sqrt(1 - 2 * z * z) : 0, wb: Math.sqrt(1 - 2 * z * z + Math.sqrt(2 - 4 * z * z + 4 * z ** 4)), over: overshoot(z) };
}
export const overshoot = (z) => (z >= 1 ? 0 : Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z)));
/** |T| at the crossover itself: no peak can be lower. */
export const floor = (phi) => 1 / (2 * Math.sin(phi / 2));
/**
 * Peak, bandwidth and overshoot of a stable closed loop, all measured against the final value T(0).
 * `wc` is the crossover used as the unit of frequency. Null where the loop is unstable.
 */
export function measure(L, wc, { span = 80, steps = 1600 } = {}) {
  if (!L.delay && closedPoles(L).worst >= 0) return null;
  const T0 = L.den[0] === 0 ? 1 : L.num[0] / (L.num[0] + L.den[0]), p = peakOf(L, wc / 1e3, wc * 100, 500), y = stepDelayed(L, span / wc, steps); let top = 0; for (const q of y) if (q > top) top = q;
  const over = Math.max(0, top / T0 - 1), f = (w) => abs(closed(at(L, w))) / T0 - Math.SQRT1_2; let hi = wc * 100, w = hi; while (w > wc / 1e3 && f(w) < 0) { hi = w; w /= 1.02; }
  let lo = w; for (let i = 0; i < 40; i++) { const m = Math.sqrt(lo * hi); if (f(m) > 0) lo = m; else hi = m; }
  return { T0, peak: Math.max(1, p.M / T0), wr: p.M / T0 > 1 + 1e-9 ? p.w : 0, wb: lo, over, y, T: span / wc };
}
/** Loop shapes of the comparison: `make(φ)` gives the loop with gain 1 at ω = `wc` and phase margin φ there. */
const solve = (f, lo, hi) => { const up = f(hi) > f(lo); for (let i = 0; i < 80; i++) { const m = Math.sqrt(lo * hi); if (f(m) > 0 === up) hi = m; else lo = m; } return Math.sqrt(lo * hi); };
const withMargin = (L, lo, hi) => (phi) => { const g = (w) => lagTo(at(L, w)) - phi, w = solve(g, lo, hi); return { L: times(L, 1 / abs(at(L, w))), wc: w }; };
const LEAD = loop([0.1, 1], [0, 0, 1, 0.02]), TOP = Math.sqrt(0.1 * 50);
export const SHAPES = {
  lag2: { name: '1/(s(s+1)²)', tex: 'k/(s(s+1)^2)', make: withMargin(loop([1], [0, 1, 2, 1]), 1e-4, 1) },
  lag3: { name: '1/(s+1)³', tex: 'k/(s+1)^3', make: withMargin(loop([1], [1, 3, 3, 1]), 1e-3, Math.sqrt(3)) },
  slow: { name: '(s+0.1)/(s²(0.02s+1)), low gain', tex: 'k(s+0.1)/(s^2(0.02s+1))', make: withMargin(LEAD, 1e-4, TOP) },
  fast: { name: '(s+0.1)/(s²(0.02s+1)), high gain', tex: 'k(s+0.1)/(s^2(0.02s+1))', make: withMargin(LEAD, TOP, 1e4) },
  dead: { name: 'e^{−s}/s', tex: 'k\\,e^{-s}/s', make: (phi) => { const w = Math.PI / 2 - phi; return { L: loop([w], [0, 1], 1), wc: w }; } },
};
/** The light resonance of Åström and Murray's Example 10.8. */
export const RESONANT = loop([0.38 * 0.55, 0.38 * 0.1, 0.38], pmul([0, 1, 1], [0.5, 0.06, 1]));
/**
 * Random stable loops by a stated recipe: two to four real poles, one of them at 0 in half of the loops, the others and
 * (in half of the loops) one zero spread evenly in log ω over 0.1 … 10; the gain sets a random phase margin of 10° to 75°.
 */
export function cloud(r, count) {
  const out = [], any = () => 10 ** r.uniform(-1, 1); let tries = 0;
  while (out.length < count && tries++ < 40 * count) {
    const n = r.int(2, 4), zero = r() < 0.5, whole = r() < 0.5; let den = whole ? [0, 1] : [1, 1 / any()]; for (let i = 1; i < n; i++) den = pmul(den, [1, 1 / any()]);
    const base = loop(zero ? [1, 1 / any()] : [1], den), phi = r.uniform(10, 75) / DEG; if (den.length - base.num.length < 1) continue;
    let w = 0; for (let u = 1e-3; u < 1e4; u *= 1.1) if (lagTo(at(base, u)) > phi && lagTo(at(base, u * 1.1)) <= phi && lagTo(at(base, u)) < Math.PI) { w = solve((q) => lagTo(at(base, q)) - phi, u, u * 1.1); break; }
    if (!w) continue; const L = times(base, 1 / abs(at(base, w))); if (crossovers(L).length !== 1) continue; const m = measure(L, w, { span: 60, steps: 700 }); if (m) out.push({ phi, peak: m.peak, over: m.over, wide: m.wb / w });
  }
  return out;
}
