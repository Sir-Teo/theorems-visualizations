// Models for Control Theory 7.6–7.9: loops given by their zeros and poles, their crossings, margins and unstable closed-loop
// poles, step responses, and loops with a limited controller output. Sign convention of the chapter: critical point −1,
// contour clockwise and indented to the right, N clockwise turns, Z = N + P.
import { polyRoots } from '../../assets/js/viz/math.js';

export const DEG = 180 / Math.PI;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const db = (x) => 20 * Math.log10(x);
export const undb = (x) => 10 ** (x / 20);
/** Angle brought into (−180°, 180°]. */
export const wrap = (a) => { const r = ((((a + 180) % 360) + 360) % 360) - 180; return r === -180 ? 180 : r; };

/* ── loops ── */
const pairUp = (roots) => roots.flatMap(([re, im]) => (im ? [[re, im], [re, -im]] : [[re, 0]]));
/** Real polynomial (ascending) with these roots, conjugates included. */
export function polyOf(roots) { let c = [1]; for (const [re, im] of roots) { if (im < 0) continue; const f = im ? [re * re + im * im, -2 * re, 1] : [-re, 1], n = new Array(c.length + f.length - 1).fill(0); c.forEach((a, i) => f.forEach((b, j) => { n[i + j] += a * b; })); c = n; } return c; }
/** Angle of iω − r in degrees, continuous in ω for a root off the axis; for a root on the axis the contour passes it on the right. */
const angle = (w, [re, im]) => (re < 0 ? Math.atan((w - im) / -re) * DEG : re > 0 ? 180 - Math.atan((w - im) / re) * DEG : w >= im ? 90 : -90);
/**
 * L(s) = k·∏(s − z)/∏(s − p)·e^(−τs) with k > 0 or < 0. zeros and poles: [re, im] with im ≥ 0; a conjugate is added when im > 0.
 * low is the sign of L(s) for small real s > 0 (its low-frequency gain); it fixes the branch of the phase.
 * at(ω) gives size and unwrapped phase (degrees), summed root by root, so it needs no unwrapping.
 */
export function loop({ k = 1, zeros = [], poles = [], delay = 0 }) {
  const Zs = pairUp(zeros), Ps = pairUp(poles), num = polyOf(Zs).map((a) => a * k), den = polyOf(Ps), order = Ps.filter(([a, b]) => a === 0 && b === 0).length;
  const mag = (w) => { let m = Math.abs(k); for (const [a, b] of Zs) m *= Math.hypot(a, w - b); for (const [a, b] of Ps) m /= Math.hypot(a, w - b); return m; };
  const raw = (w) => { let f = k < 0 ? -180 : 0; for (const z of Zs) f += angle(w, z); for (const p of Ps) f -= angle(w, p); return f - w * delay * DEG; };
  // choose the branch: with no root at 0 the phase starts at 0° (L(0) > 0) or −180° (L(0) < 0); each pole at 0 takes 90° more
  const base = raw(1e-9), dc = num[0] / (den.find((a) => a !== 0) ?? 1), want = (dc < 0 ? -180 : 0) - 90 * order, shift = 360 * Math.round((want - base) / 360), ph = (w) => raw(w) + shift;
  const P = Ps.filter(([a]) => a > 0).length, proper = Ps.length > Zs.length, low = Math.sign(dc), dc0 = order ? Infinity : num[0] / den[0];
  // frequencies worth looking at closely: near every lightly damped root
  const near = [...Zs, ...Ps].filter(([, b]) => b > 0);
  const grid = [1e-3, ...near.flatMap(([a, b]) => Array.from({ length: 81 }, (_, i) => b + Math.sinh((i - 40) / 7) * (Math.abs(a) || 0.01) * 0.6))].filter((w) => w > 1e-3 && w < 1e3);
  for (let i = 0; i <= 900; i++) grid.push(10 ** (-3 + (i * 6) / 900)); grid.sort((a, b) => a - b);
  return { k, zeros: Zs, poles: Ps, num, den, order, delay, mag, ph, P, proper, low, dc0, grid, at: (w) => { const m = mag(w), f = ph(w); return { w, m, f, re: m * Math.cos(f / DEG), im: m * Math.sin(f / DEG) }; } };
}
const bis = (f, a, b) => { let fa = f(a); for (let i = 0; i < 80; i++) { const m = (a + b) / 2, fm = f(m); if (fm === 0) return m; if (fa > 0 === fm > 0) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
/** Frequencies where f changes sign on the loop's grid (jumps of the phase on an axis pole are left out). */
function signChanges(grid, f, jump = Infinity) { const out = []; let a = grid[0], fa = f(a); for (let i = 1; i < grid.length; i++) { const b = grid[i], fb = f(b); if (fa === 0) out.push([a, Math.sign(fb)]); else if (fa * fb < 0 && Math.abs(fa - fb) < jump) out.push([bis(f, a, b), Math.sign(fb)]); a = b; fa = fb; } return out; }
/** Crossings of size 1/g: [{w, m, f, pm}], pm the lag (or, if negative, the lead) that brings the point to −1, after an extra lag. */
export const gainCrossings = (L, g = 1, lag = 0) => signChanges(L.grid, (w) => Math.log(g * L.mag(w))).map(([w, dir]) => { const f = L.ph(w) - lag; return { w, dir, m: 1, f, pm: wrap(f + 180) }; });
/** Crossings of −180° + 360°·j by the phase after an extra lag: size there, and dir = −1 where the phase falls. */
export function phaseCrossings(L, g = 1, lag = 0) {
  const out = [], f = (w) => L.ph(w) - lag; let lo = Infinity, hi = -Infinity; for (const w of L.grid) { const x = f(w); lo = Math.min(lo, x); hi = Math.max(hi, x); }
  for (let j = Math.ceil((lo + 180) / 360); j <= Math.floor((hi + 180) / 360); j++) { const t = -180 + 360 * j; for (const [w, dir] of signChanges(L.grid, (x) => f(x) - t, 170)) out.push({ w, dir, m: g * L.mag(w), f: t }); }
  return out.filter((c) => c.w < 999 && c.w > 1.001e-3).sort((a, b) => a.w - b.w);
}
/** Start of the curve on the negative real axis: L(0) = −c, passed once by the closed curve. */
const startCrossing = (L, g) => (L.dc0 < 0 && Number.isFinite(L.dc0) ? [{ w: 0, dir: L.ph(1e-2) > -180 ? 1 : -1, m: -g * L.dc0, f: -180 }] : []);
/** End of the curve of a loop that does not fall to 0: L(∞) = −c. The closed curve passes this point once. */
const endCrossing = (L, g) => { if (L.proper || L.delay) return []; const c = L.num[L.num.length - 1] / L.den[L.den.length - 1]; return c < 0 ? [{ w: Infinity, dir: (L.ph(1e6) + 180) % 360 > 0 ? -1 : 1, m: -g * c, f: -180 }] : []; };
/**
 * Unstable closed-loop poles by counting: Z = N + P. N is the sum over all crossings of the axis left of −1 (+1 where the phase falls);
 * every crossing at ω > 0 has a twin at −ω. The arc of a pole at 0 runs from −φ to φ, through 0° if L > 0 for small real s > 0 and through
 * −180° if L < 0 there, which is one crossing more. A constant extra lag is mirrored for ω < 0.
 */
export function count(L, g = 1, lag = 0) {
  const own = phaseCrossings(L, g, lag), start = lag ? [] : [...startCrossing(L, g), ...endCrossing(L, g)]; let N = 0;
  for (const c of own) if (c.m > 1) N -= 2 * c.dir; for (const c of start) if (c.m > 1) N -= c.dir;
  if (L.order) { const mid = L.low < 0 ? 180 : 0, a = lag - L.ph(1.0001e-3) - mid; if (mid) N += 1; for (let t = mid ? 360 : 180; t < a; t += 360) N += 2; }
  return { N, P: L.P, Z: N + L.P, edge: [...own, ...start].some((c) => Math.abs(Math.log(c.m)) < 1e-9) };
}
/** Closed-loop poles: roots of D + gN (loops without delay). */
export function closedPoles(L, g = 1) { if (L.delay) return null; const n = Math.max(L.num.length, L.den.length), c = Array.from({ length: n }, (_, i) => (L.den[i] ?? 0) + g * (L.num[i] ?? 0)); return polyRoots(c).map((z) => [z.re, Math.abs(z.im) < 1e-9 ? 0 : z.im]).sort((a, b) => b[0] - a[0] || b[1] - a[1]); }
/** Smallest distance |1 + gL(iω)e^(−i lag)| and where; finite grid, then golden section. The end ω = ∞ of a proper loop counts too. */
export function nearest(L, g = 1, lag = 0) {
  const d = (w) => { const m = g * L.mag(w), f = (L.ph(w) - lag) / DEG; return Math.hypot(1 + m * Math.cos(f), m * Math.sin(f)); }; let j = 0, best = Infinity; L.grid.forEach((w, i) => { const x = d(w); if (x < best) { best = x; j = i; } });
  let a = L.grid[Math.max(0, j - 1)], b = L.grid[Math.min(L.grid.length - 1, j + 1)]; const q = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 70; i++) { const c = b - q * (b - a), e = a + q * (b - a); if (d(c) < d(e)) b = e; else a = c; }
  const w = (a + b) / 2, z = L.at(w), m = g * z.m, f = (z.f - lag) / DEG; return { w, d: d(w), re: m * Math.cos(f), im: m * Math.sin(f) };
}
/** Margins of a loop: factors up and down, lag and lead, and the delay margin (s). null where no such limit exists. */
export function margins(L, g = 1, lag = 0) {
  const cross = [...(lag ? [] : startCrossing(L, g)), ...phaseCrossings(L, g, lag), ...(lag ? [] : endCrossing(L, g))], gain = gainCrossings(L, g, lag), up = cross.filter((c) => c.m < 1).sort((a, b) => b.m - a.m)[0], down = cross.filter((c) => c.m > 1).sort((a, b) => a.m - b.m)[0];
  const lagAt = gain.filter((c) => c.pm > 0).sort((a, b) => a.pm - b.pm)[0], lead = gain.filter((c) => c.pm < 0).sort((a, b) => b.pm - a.pm)[0];
  // a delay turns each crossover by ω·τ: wait until the angle pm (taken in 0…360°) is used up
  let wait = null; for (const c of gain) { const a = c.pm > 0 ? c.pm : c.pm + 360, t = a / DEG / c.w; if (!wait || t < wait.t) wait = { t, w: c.w }; }
  return { cross, gain, up: up ? { x: 1 / up.m, ...up } : null, down: down ? { x: 1 / down.m, ...down } : null, lag: lagAt ?? null, lead: lead ?? null, wait };
}
/** Points of the curve for ω > 0, with extra gain and lag, inside a box around −1 (null breaks the line outside it). */
export function curve(L, { g = 1, lag = 0, box = [-20, 20, -20, 20], w0 = 1e-3, w1 = 1e3 } = {}) {
  const out = [], pt = (w) => { const m = g * L.mag(w), f = (L.ph(w) - lag) / DEG; return [m * Math.cos(f), m * Math.sin(f)]; }, dx = 0.4 * (box[1] - box[0]), dy = 0.4 * (box[3] - box[2]), inside = ([x, y]) => x > box[0] - dx && x < box[1] + dx && y > box[2] - dy && y < box[3] + dy;
  let last = null; for (const w of L.grid) { if (w < w0 || w > w1) continue; const p = pt(w); if (inside(p)) { if (!last && out.length === 0) out.push(p); else out.push(p); last = p; } else { if (last) out.push(null); last = null; } } return out;
}
/** Ranges of the gain factor on [a, b] with the number of unstable closed-loop poles in each. */
export function gainRanges(L, a, b) { const cut = [...startCrossing(L, 1), ...phaseCrossings(L)].map((c) => 1 / c.m).filter((x) => x > a && x < b).sort((x, y) => x - y), e = [a, ...cut, b]; return e.slice(1).map((hi, i) => ({ from: e[i], to: hi, Z: count(L, Math.sqrt(e[i] * hi)).Z })); }
/** Smallest factor k > 1/|L| on the boundary for a given extra lag: the loop is stable below it (loops with P = 0, |lag| < 90°). */
export const limitAt = (L, lag) => { const m = Math.max(0, ...phaseCrossings(L, 1, lag).map((c) => c.m)); return m ? 1 / m : Infinity; };

/* ── the loops of these pages ── */
const res = (z, w) => [-z * w, w * Math.sqrt(1 - z * z)], quad = (b, c) => [-b / 2, Math.sqrt(c - (b * b) / 4)];
export const LOOPS = {
  lags: loop({ k: 1, poles: [[-1, 0], [-1, 0], [-1, 0]] }), // × K
  scanner: loop({ k: 1, poles: [[0, 0], res(0.1, 1)] }), // × ki; Åström–Murray Example 10.9 with ω0 = 1, ζ = 0.1
  motor: loop({ k: 1, poles: [[0, 0], [-1, 0], [-1, 0]] }), // × k; limit 2
  cond: loop({ k: 3, zeros: [[-6, 0], [-6, 0]], poles: [[0, 0], [-1, 0], [-1, 0]] }), // Example 10.6
  plant: loop({ k: 1, zeros: [[-2, 0]], poles: [[1, 0], [-1, 0]] }), // × k; Example 10.5
  sharp: loop({ k: 0.5, zeros: [quad(0.4, 4)], poles: [[0, 0], [-1, 0], quad(0.04, 4)] }),
  lead: loop({ k: 0.5, zeros: [[-1, 0]], poles: [[0, 1]] }),
  near: loop({ k: 0.38, zeros: [quad(0.1, 0.55)], poles: [[0, 0], [-1, 0], quad(0.06, 0.5)] }), // Example 10.8
  delayed: loop({ k: 2, poles: [[1, 0]], delay: 0.3 }),
  flat: loop({ k: -2, zeros: [[0.25, 0]], poles: [[-1, 0]] }), // 0.5(1 − 4s)/(1 + s)
  triple: loop({ k: 4, zeros: [[-1, 0], [-1, 0]], poles: [[0, 0], [0, 0], [0, 0]] }),
};

/* ── one-way bounds from the peak of |S| (stable closed loop) ── */
export const promise = (Ms) => ({ up: Ms > 1 ? Ms / (Ms - 1) : Infinity, down: Ms / (Ms + 1), pm: 2 * Math.asin(Math.min(1, 1 / (2 * Ms))) * DEG });

/* ── time responses ── */
/** Response of y to a unit step of the reference in the closed loop g·N/(D + g·N); RK4 on the chain form. Rows [t, y]. Stops above `stop`. */
export function stepResponse(L, g, end, n = 1600, stop = 1e6) {
  const m = L.den.length - 1, a = L.den.map((d, i) => d + g * (L.num[i] ?? 0)), c = L.num.map((x) => x * g), sub = Math.max(1, Math.ceil((end / n) / 0.02)), h = end / n / sub, x = new Float64Array(m), k = [0, 1, 2, 3].map(() => new Float64Array(m)), u = new Float64Array(m), out = [[0, 0]];
  const f = (q, d) => { let s = 1; for (let i = 0; i < m; i++) s -= a[i] * q[i]; for (let i = 0; i < m - 1; i++) d[i] = q[i + 1]; d[m - 1] = s / a[m]; };
  for (let j = 1; j <= n; j++) { for (let q = 0; q < sub; q++) { f(x, k[0]); for (let i = 0; i < m; i++) u[i] = x[i] + (h / 2) * k[0][i]; f(u, k[1]); for (let i = 0; i < m; i++) u[i] = x[i] + (h / 2) * k[1][i]; f(u, k[2]); for (let i = 0; i < m; i++) u[i] = x[i] + h * k[2][i]; f(u, k[3]); for (let i = 0; i < m; i++) x[i] += (h / 6) * (k[0][i] + 2 * k[1][i] + 2 * k[2][i] + k[3][i]); } let y = 0; for (let i = 0; i < c.length; i++) y += c[i] * x[i]; out.push([(j * end) / n, y]); if (Math.abs(y) > stop) break; }
  return out;
}
/**
 * Three equal lags 1/(s+1)³ driven by u = −K·y, held between ±limit (limit = Infinity: no limit). x = the three stages, start: a small push.
 * Rows [t, demand −K·y, delivered u, y].
 */
export function limited(K, { end = 80, dt = 0.02, start = 0.02, limit = 1, keep = 2 } = {}) {
  let a = start, b = 0, c = 0; const n = Math.round(end / dt), out = [], sat = (x) => clamp(x, -limit, limit), f = (p, q, r) => [sat(-K * r) - p, p - q, q - r];
  for (let i = 0; i <= n; i++) { const v = -K * c; if (i % keep === 0) out.push([i * dt, v, sat(v), c]); const k1 = f(a, b, c), h = dt / 2, k2 = f(a + h * k1[0], b + h * k1[1], c + h * k1[2]), k3 = f(a + h * k2[0], b + h * k2[1], c + h * k2[2]), k4 = f(a + dt * k3[0], b + dt * k3[1], c + dt * k3[2]); a += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); b += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); c += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]); }
  return out;
}
/** Settled oscillation of the limited loop, from a start near its final size: amplitude of the demand, of y, and the frequency (rad/s). */
export function settled(K, { dt = 0.01, end = 160 } = {}) {
  if (K <= 8) return { v: 0, y: 0, w: 0 };
  const run = limited(K, { end, dt, start: 0.9, keep: 1 }), tail = run.slice(Math.floor(run.length * 0.6)); let top = 0, y = 0; const up = []; for (let i = 1; i < tail.length; i++) { top = Math.max(top, Math.abs(tail[i][1])); y = Math.max(y, Math.abs(tail[i][3])); if (tail[i - 1][1] < 0 && tail[i][1] >= 0) up.push(tail[i - 1][0] + (dt * -tail[i - 1][1]) / (tail[i][1] - tail[i - 1][1])); }
  return { v: top, y, w: up.length > 1 ? (2 * Math.PI * (up.length - 1)) / (up[up.length - 1] - up[0]) : 0 };
}
/**
 * The loop 4(s+1)²/s³ whose error signal is held between ±1 before it enters: y = g·4(s+1)²/s³·sat(r − y), from rest, step r = size.
 * Rows [t, error r − y]; limit = Infinity gives the linear loop. `far` tells that the error passed 40 times the step.
 */
export function triple(size, g = 1, { end = 60, dt = 0.005, limit = 1, keep = 4 } = {}) {
  let a = 0, b = 0, c = 0, far = false; const n = Math.round(end / dt), out = [], err = (p, q, r) => size - 4 * g * (p + 2 * q + r), f = (p, q, r) => [q, r, clamp(err(p, q, r), -limit, limit)], roof = 40 * Math.abs(size);
  for (let i = 0; i <= n; i++) { const e = err(a, b, c); if (i % keep === 0) out.push([i * dt, e]); if (Math.abs(e) > roof) { far = true; break; } const k1 = f(a, b, c), h = dt / 2, k2 = f(a + h * k1[0], b + h * k1[1], c + h * k1[2]), k3 = f(a + h * k2[0], b + h * k2[1], c + h * k2[2]), k4 = f(a + dt * k3[0], b + dt * k3[1], c + dt * k3[2]); a += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); b += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); c += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]); }
  return { rows: out, far };
}
/** Real part, frequency and complex amplitude of the slowest pair in the unit-step response of g·N/(D + g·N): y ≈ 1 + size·e^(σt)·cos(…). */
export function slowMode(L, g) { const p = closedPoles(L, g).find((z) => z[1] > 0); if (!p) return null; const c = L.den.map((d, i) => d + g * (L.num[i] ?? 0)), pol = (q, [x, y]) => { let re = 0, im = 0; for (let i = q.length - 1; i >= 0; i--) [re, im] = [re * x - im * y + q[i], re * y + im * x]; return [re, im]; }, n = Math.hypot(...pol(L.num, p)) * g, dd = Math.hypot(...pol(c.slice(1).map((a, i) => a * (i + 1)), p)); return { rate: p[0], w: p[1], size: (2 * n) / (Math.hypot(...p) * dd) }; }

/* ── changes of a loop, for 7.7 ── */
/** Number of sign changes in Routh's first column: roots of an ascending polynomial with positive real part (no zero pivots expected). */
export function routh(poly) { const n = poly.length - 1, d = [...poly].reverse(); let a = d.filter((_, i) => i % 2 === 0), b = d.filter((_, i) => i % 2 === 1), signs = [a[0]]; for (let r = 1; r <= n; r++) { const p = b[0] || 1e-300; signs.push(p); const c = []; for (let i = 0; i < a.length - 1; i++) c.push((p * a[i + 1] - a[0] * (b[i + 1] ?? 0)) / p); a = b; b = c; } let k = 0; for (let i = 1; i < signs.length; i++) if (signs[i] * signs[i - 1] < 0) k++; return k; }
const mul = (p, q) => { const r = new Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; }, add = (p, q) => Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (p[i] ?? 0) + (q[i] ?? 0));
/**
 * A change Δ(s) = ±(a − s)/(a + s)·(s² − bs + c²)/(s² + bs + c²): stable, size exactly 1 at every frequency, only the phase turns.
 * Multiplied by r it moves every point of the curve by exactly r.
 */
export const change = (sign, a, b, c) => ({ num: mul([a, -1], [c * c, -b, 1]).map((x) => x * sign), den: mul([a, 1], [c * c, b, 1]) });
/** The change that points from the nearest point of the curve straight at −1: all three factors but the first are 1. */
export function aimed(L, g) { const q = nearest(L, g), want = Math.atan2(-q.im, -1 - q.re); let t = want, sign = 1; while (t > 0) t -= 2 * Math.PI; while (t <= -2 * Math.PI) t += 2 * Math.PI; if (t <= -Math.PI) { t += Math.PI; sign = -1; } const a = q.w / Math.tan(-t / 2 || 1e-9); return { num: [a * sign, -sign], den: [a, 1] }; }
/** Unstable closed-loop poles of gL + rΔ. */
export const broken = (L, g, D, r) => routh(add(mul(L.den, add(D.den, D.num.map((x) => x * r))), mul(L.num.map((x) => x * g), D.den)));
/** Value of the change at iω, [re, im]. */
export function changeAt(D, w) { const ev = (p) => { let re = 0, im = 0; for (let i = p.length - 1; i >= 0; i--) [re, im] = [-im * w + p[i], re * w]; return [re, im]; }, [a, b] = ev(D.num), [c, d] = ev(D.den), m = c * c + d * d; return [(a * c + b * d) / m, (b * c - a * d) / m]; }

/* ── the quick rule for the Bode plot ── */
/** Conditions of the quick rule that the loop g·L breaks: P = 0, falls to 0, L > 0 for small real s > 0, one crossover downward, phase inside ±180° up to it (counted from −90° per pole at 0). */
export function ruleBreaks(L, g = 1) {
  const gain = gainCrossings(L, g), out = []; if (L.P) out.push('P'); if (!L.proper) out.push('fall'); if (L.low < 0) out.push('sign'); if (gain.length !== 1) out.push(gain.length ? 'many' : 'none'); else if (gain[0].dir > 0) out.push('up');
  const end = gain.length ? gain[gain.length - 1].w : 0; if (L.grid.some((w) => w < end && Math.abs(L.ph(w)) >= 180)) out.push('phase'); return out;
}

/* ── a measured curve, straight between its points on a logarithmic frequency axis ── */
const between = (pts, w) => { for (let i = 1; i < pts.length; i++) if (w <= pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + ((y - x) * Math.log(w / a)) / Math.log(b / a); } return pts[pts.length - 1][1]; };
/** Reading of a measured loop with the gain raised by `shift` dB. gain, phase: [ω, dB] and [ω, degrees], both rising in ω. */
export function readCurve(gain, phase, shift = 0) {
  const w0 = Math.max(gain[0][0], phase[0][0]), w1 = Math.min(gain[gain.length - 1][0], phase[phase.length - 1][0]), n = 600, at = (i) => w0 * (w1 / w0) ** (i / n), find = (f) => { const o = []; for (let i = 1; i <= n; i++) { const a = f(at(i - 1)), b = f(at(i)); if (a === 0 || a * b < 0) o.push(bis(f, at(i - 1), at(i))); } return o; };
  const G = (w) => between(gain, w) + shift, F = (w) => between(phase, w), cross = find(G), flips = find((w) => F(w) + 180); let near = { d: Infinity }; for (let i = 0; i <= n; i++) { const w = at(i), m = undb(G(w)), f = F(w) / DEG, d = Math.hypot(1 + m * Math.cos(f), m * Math.sin(f)); if (d < near.d) near = { d, w }; }
  return { w0, w1, G, F, over: cross.map((w) => ({ w, pm: F(w) + 180 })), flips: flips.map((w) => ({ w, db: G(w) })), near };
}
/** The same curve carried on beyond both ends with its last slopes, to w = 0.7 of the first and 1.3 of the last frequency. */
const longer = (pts) => { const go = ([a, x], [b, y], w) => [w, y + ((y - x) * Math.log(w / b)) / Math.log(b / a)], n = pts.length; return [go(pts[1], pts[0], 0.7 * pts[0][0]), ...pts, go(pts[n - 2], pts[n - 1], 1.3 * pts[n - 1][0])]; };
/**
 * How far the margins of a measured loop may lie from their readings, if the gain curve is off by ±e.db, the phase by ±e.deg, and each of the two
 * by its own ±e.f in frequency. Returns [smallest, largest] of: down (dB the gain may fall), up (dB it may rise), pm (degrees; null without crossover).
 * For a falling gain curve and one rising and one falling −180° crossing. An error may reach just past the last reading; there the last slope is kept.
 */
export function readRange(gain, phase, shift = 0, e = { db: 0.5, deg: 4, f: 0.05 }) {
  const g = longer(gain), p = longer(phase), G = (w) => between(g, w) + shift, F = (w) => between(p, w), wide = (1 + e.f) / (1 - e.f), top = p.reduce((a, b) => (b[1] > a[1] ? b : a))[0], a = p[0][0], b = Math.min(g[g.length - 1][0], p[p.length - 1][0]);
  const at = (t, u, v) => bis((w) => F(w) - t, u, v), l = [at(-180 - e.deg, a, top), at(-180 + e.deg, a, top)], h = [at(-180 + e.deg, top, b), at(-180 - e.deg, top, b)];
  const down = [G(l[1] * wide) - e.db, G(l[0] / wide) + e.db], up = [-G(h[0] / wide) - e.db, -G(h[1] * wide) + e.db], u = [e.db, -e.db].map((d) => (G(a) + d > 0 && G(b) + d < 0 ? bis((w) => G(w) + d, a, b) : null)); let pm = null;
  if (u[0] && u[1]) { const u0 = Math.min(...u) / wide, u1 = Math.max(...u) * wide, f = [F(u0), F(u1), ...p.filter(([w]) => w > u0 && w < u1).map(([, y]) => y)]; pm = [180 + Math.min(...f) - e.deg, 180 + Math.max(...f) + e.deg]; }
  return { down, up, pm };
}

/* ── random loops, for 7.7 ── */
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** One random strictly proper loop: 2–4 poles (some with an integrator, an unstable pole or a sharp resonance), 0–1 zero in the left half-plane. */
export function randomLoop(seed) {
  const r = rng(seed), lg = (a, b) => a * (b / a) ** r(), poles = [], zeros = []; const kind = r();
  if (kind < 0.35) poles.push([0, 0]); else if (kind < 0.6) poles.push([lg(0.1, 1), 0]); else poles.push([-lg(0.1, 3), 0]);
  poles.push([-lg(0.3, 10), 0]); if (r() < 0.4) poles.push([-lg(1, 20), 0]); if (r() < 0.45) { const w = lg(0.3, 5), z = lg(0.02, 0.6); poles.push([-z * w, w * Math.sqrt(1 - z * z)]); if (r() < 0.6) { const q = w * lg(0.8, 1.3), y = lg(0.03, 0.6); zeros.push([-y * q, q * Math.sqrt(1 - y * y)]); } }
  if (r() < 0.5) zeros.push([-lg(0.3, 5), 0]); const raw = loop({ k: 1, zeros, poles }), w = lg(0.3, 6);
  return loop({ k: 1 / raw.mag(w), zeros, poles });
}
/** Peak of |S|, smallest phase margin in either direction, upper and lower gain margin in dB of a stable random loop; null if unstable. */
export function sample(seed) { const L = randomLoop(seed); if (routh(add(L.den, L.num))) return null; const m = margins(L), pm = Math.min(...m.gain.map((c) => Math.abs(c.pm))); return { Ms: 1 / Math.min(1, nearest(L).d), pm: Number.isFinite(pm) ? pm : null, up: m.up ? db(m.up.x) : null, down: m.down ? db(m.down.x) : null }; }
