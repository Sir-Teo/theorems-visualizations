// Models for GEOL 8.4 (Lehmann's inner core), 8.5 (Adams–Williamson equation) and 8.6 (moment of inertia).
import { AK135_FULL } from './ch08.data.shared.js';
import { AK135_INNER, PREM, WA1923 } from './ch08b.data.shared.js';

export const RAD = Math.PI / 180, EARTH = 6371, CMB = 3480;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const root = (x) => Math.sqrt(Math.max(0, x)), acos = (x) => Math.acos(clamp(x, -1, 1)), fold = (d) => (d > 180 ? 360 - d : d);

/* ── 8.4 a: Lehmann's globe of 1936, three balls of constant speed; rays are straight in each. p is in s per radian. ── */
export const GLOBE = { r: (EARTH * 5) / 9, v: 10, c: 8, inner: 8.6 };
export const STATIONS = [['Irkutsk', 110.8], ['Sverdlovsk', 135.0], ['Baku', 137.4]];
/** One wave: kind 'P' (mantle only), 'K' (outer core, missing the inner), 'back' (thrown back by the inner core) or 'in' (through it). Returns the unfolded distance in degrees, the time in s and the corners [angle in radians, radius]. */
export function lehmannRay(kind, p, ri, vi) {
  const { r, v, c } = GLOBE, e0 = EARTH / v;
  if (kind === 'P') { const a = acos(p / e0); return { delta: (2 * a) / RAD, time: 2 * root(e0 * e0 - p * p), corners: [[0, EARTH], [2 * a, EARTH]] }; }
  const a = acos(p / e0) - acos((p * v) / r), t = root(e0 * e0 - p * p) - root((r / v) ** 2 - p * p);
  if (kind === 'K') { const b = acos((p * c) / r), D = 2 * (a + b); return { delta: D / RAD, time: 2 * (t + root((r / c) ** 2 - p * p)), corners: [[0, EARTH], [a, r], [a + 2 * b, r], [D, EARTH]] }; }
  const b = acos((p * c) / r) - acos((p * c) / ri), s = root((r / c) ** 2 - p * p) - root((ri / c) ** 2 - p * p), q = kind === 'in' ? acos((p * vi) / ri) : 0, u = kind === 'in' ? root((ri / vi) ** 2 - p * p) : 0, half = a + b + q, D = 2 * half;
  return { delta: D / RAD, time: 2 * (t + s + u), corners: [[0, EARTH], [a, r], [a + b, ri], ...(kind === 'in' ? [[a + b + 2 * q, ri]] : []), [D - a, r], [D, EARTH]] };
}
/** Share of the energy thrown back when a P wave meets the inner core; two fluids of equal density. */
export function bounce(p, ri, vi) { const s1 = (p * GLOBE.c) / ri, s2 = (p * vi) / ri; if (s2 >= 1) return 1; const a = vi * root(1 - s1 * s1), b = GLOBE.c * root(1 - s2 * s2); return ((a - b) / (a + b)) ** 2; }
/** The branches of the travel-time curve for an inner core of radius ri and speed vi: rows [distance, seconds, p]; `total` are the reflections with nothing lost. */
export function lehmannCurve(ri, vi, n = 260) {
  const { r, v, c } = GLOBE, none = !(ri > 0) || Math.abs(vi - c) < 1e-9, top = r / v, touch = none ? 0 : ri / c, edge = none ? 0 : Math.min(touch, ri / vi);
  const run = (kind, a, b) => (b - a < 1e-9 ? [] : seq(0, 1, n, (u) => { const p = a + (b - a) * 0.5 * (1 - Math.cos(Math.PI * u)), w = lehmannRay(kind, p, ri, vi); return [fold(w.delta), w.time, p]; }));
  return { none, touch, edge, P: run('P', top, EARTH / v), K: run('K', touch, top), in: none ? [] : run('in', 0, edge), total: none ? [] : run('back', edge, touch), part: none ? [] : run('back', 0, edge) };
}
const reach = (rows) => rows.reduce((q, [d]) => [Math.min(q[0], d), Math.max(q[1], d)], [Infinity, -Infinity]);
/** Where P ends, where the first wave through or fully thrown back by the core comes up, and how far partial reflections go. */
export function lehmannGap(curve) { const from = reach(curve.P)[1], to = Math.min(...['K', 'in', 'total'].map((k) => reach(curve[k])[0])); return { from, to, open: Math.max(0, to - from), part: curve.part.length ? reach(curve.part)[1] : 0 }; }
/** All waves that reach the distance d: { kind, time, p }, sorted by time. Each branch may pass d more than once. */
export function arrivals(curve, d) {
  const out = []; for (const kind of ['P', 'K', 'in', 'total', 'part']) { const y = curve[kind]; for (let i = 1; i < y.length; i++) { const [a, ta, pa] = y[i - 1], [b, tb, pb] = y[i]; if (a !== b && (d - a) * (d - b) <= 0 && d !== a) { const f = (d - a) / (b - a); out.push({ kind, time: ta + f * (tb - ta), p: pa + f * (pb - pa) }); } } }
  return out.sort((a, b) => a.time - b.time);
}

/* ── 8.4 b: how the radius is read from times. Mantle and outer core of ak135, below them a ball of radius ri with one speed vi. ── */
export const ICB = 1217.5, OUTER_END = 10.289;
/** Shells of ak135 above the inner core, in each v = A r^B: radii r1 > r2, r/v at both (e1, e2), k = 1 − B, and v at the top. The last one goes on inwards with the speed 10.289. */
const cut = (r1, v1, r2, v2) => { const k = 1 - Math.log(v1 / v2) / Math.log(r1 / r2); return { r1, r2, v1, B: 1 - k, k, e1: r1 / v1, e2: r2 / v2 }; };
const LAYERED = [...AK135_FULL, [EARTH, OUTER_END]].flatMap(([z, v], i, rows) => (i && z > rows[i - 1][0] ? [cut(EARTH - rows[i - 1][0], rows[i - 1][1], Math.max(1, EARTH - z), v)] : []));
function above(ri, p) { // angle (radians) and time (s) from the surface down to ri, one way; null if the ray turns before
  let D = 0, T = 0, last = NaN, a2 = 0, q2 = 0; for (const s of LAYERED) {
    if (s.r1 <= ri) break; const e2 = s.r2 < ri ? ri / (s.v1 * (ri / s.r1) ** s.B) : s.e2; if (s.e1 < p || e2 < p) return null; const same = s.e1 === last, a1 = same ? a2 : acos(p / s.e1), q1 = same ? q2 : root(s.e1 * s.e1 - p * p);
    a2 = acos(p / e2); q2 = root(e2 * e2 - p * p); last = e2; D += (a1 - a2) / s.k; T += (q1 - q2) / s.k; }
  return [D, T];
}
export const speedAbove = (ri) => { const s = LAYERED.find((q) => ri <= q.r1 && ri >= q.r2); return s.v1 * (ri / s.r1) ** s.B; };
/** The ray that grazes a ball of radius ri: its slope p, its distance (radians) and time. No ray through the ball comes up nearer than that. */
export function grazing(ri, vi) { const p = Math.min(ri / vi, ri / speedAbove(ri)) * (1 - 1e-9), q = above(ri, p); return { p, delta: 2 * (q[0] + acos((p * vi) / ri)), time: 2 * (q[1] + root((ri / vi) ** 2 - p * p)) }; }
/** Time of the wave through a ball of radius ri, speed vi, at the distance d (degrees); NaN where no such ray comes up. */
export function throughTime(ri, vi, d) {
  if (d >= 180) return 2 * (above(ri, 0)[1] + ri / vi);
  const at = (p) => { const q = above(ri, p); return [2 * (q[0] + acos((p * vi) / ri)), 2 * (q[1] + root((ri / vi) ** 2 - p * p))]; }, top = Math.min(ri / vi, ri / speedAbove(ri)) * (1 - 1e-9), D = d * RAD; if (at(top)[0] > D) return NaN;
  let a = 0, b = top; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (at(m)[0] > D) a = m; else b = m; } const q = at(b); return q[1] + b * (D - q[0]); // the last step along the slope dT/dΔ = p
}
/** The way of that wave: [angle in radians, radius] from the shock to the station; empty where there is none. */
export function throughPath(ri, vi, d) {
  const top = Math.min(ri / vi, ri / speedAbove(ri)) * (1 - 1e-9), half = (d * RAD) / 2, D = (p) => above(ri, p)[0] + acos((p * vi) / ri); if (d < 180 && D(top) > half) return [];
  let a = 0, b = d < 180 ? top : 0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (D(m) > half) a = m; else b = m; } const way = seq(EARTH, ri, 40, (r) => [r >= EARTH ? 0 : above(r, a)[0], r]); return [...way, ...way.slice().reverse().map(([q, r]) => [2 * half - q, r])];
}
/** Echo from the top of the ball, straight down and back. */
export const echoTime = (ri) => 2 * above(ri, 0)[1];
/** The same three times in ak135 itself, whose inner core gets faster downwards. */
export function akTimes() {
  const inner = AK135_INNER;
  const leg = (p) => { let D = 0, T = 0; for (let i = 0; i < inner.length - 1; i++) { const r1 = EARTH - inner[i][0], r2 = Math.max(1e-6, EARTH - inner[i + 1][0]), v1 = inner[i][1], v2 = inner[i + 1][1], k = 1 - Math.log(v1 / v2) / Math.log(r1 / r2), e1 = r1 / v1, e2 = r2 / v2; if (e1 <= p) break; const turn = e2 < p; D += (acos(p / e1) - (turn ? 0 : acos(p / e2))) / k; T += (root(e1 * e1 - p * p) - (turn ? 0 : root(e2 * e2 - p * p))) / k; if (turn) break; } return [D, T]; };
  const at = (p) => { const a = above(ICB, p), b = leg(p); return [2 * (a[0] + b[0]), 2 * (a[1] + b[1])]; }; let a = 1e-6, b = (ICB / 11.0427) * (1 - 1e-9); for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (at(m)[0] > 135 * RAD) a = m; else b = m; }
  return { echo: echoTime(ICB), side: at(a)[1], far: at(1e-9)[1] };
}

/* ── 8.5: density from the speeds ── */
const G = 6.6743e-11, poly = (c, x) => c.reduceRight((s, a) => s * x + a, 0);
export const MASS = 5.9722e24, R_EQ = 6378.137; // kg; km
/** Mean moment of inertia over M a² with the equatorial radius a (Williams 1994), and the same moment over M R² for a sphere of the mean radius 6371 km. */
export const WILLIAMS = 0.3299789, TARGET = WILLIAMS * (R_EQ / EARTH) ** 2;
export const premRow = (r, below = false) => PREM.find(([a, b]) => (below ? r > a && r <= b : r >= a && r < b)) ?? PREM[r <= 0 ? 0 : PREM.length - 1];
export const prem = (r, below = false) => { const q = premRow(r, below), x = r / EARTH; return { rho: poly(q[2], x), a: poly(q[3], x), b: poly(q[4], x) }; };
/** K/ρ in km²/s² from the two speeds. */
export const phi = ({ a, b }) => a * a - (4 / 3) * b * b;
const EDGES = [0, 1221.5, 3480, 3630, 5600, 5701, 5771, 5971, 6151, 6346.6, 6356, 6371];
/** Radii with both sides of every jump listed: columns r, Φ and PREM's density, from the centre outwards. */
const GRID = (() => { const r = [], f = [], rho = []; for (let i = 1; i < EDGES.length; i++) { const [a, b] = [EDGES[i - 1], EDGES[i]], n = Math.max(2, Math.ceil((b - a) / 25)); for (let j = 0; j <= n; j++) { const x = a + ((b - a) * j) / n, q = prem(clamp(x, a + 1e-6, b - 1e-6)); r.push(x); f.push(phi(q)); rho.push(q.rho); } } return { r, f, rho }; })();
const powers = new WeakMap();
/** Mass (kg) and I/(M R²) of a table of densities (g/cm³), straight lines between the rows. */
export function weigh(r, rho) {
  let P = powers.get(r); if (!P) powers.set(r, P = r.map((b, i) => { if (!i || b <= r[i - 1]) return null; const a = r[i - 1], p = [a, b].map((x) => { const c = x * x * x; return [c, c * x, c * x * x, c * c]; }); return [b - a, (p[1][0] - p[0][0]) / 3, (p[1][1] - p[0][1]) / 4, (p[1][2] - p[0][2]) / 5, (p[1][3] - p[0][3]) / 6]; }));
  let m = 0, I = 0; const inside = [0], q = 4e12 * Math.PI, n = r.length; for (let i = 1; i < n; i++) { const d = P[i]; if (d) { const s = (rho[i] - rho[i - 1]) / d[0], c = rho[i - 1] - s * r[i - 1]; m += q * (c * d[1] + s * d[2]); I += q * (c * d[3] + s * d[4]); } inside.push(m); }
  const R = r[n - 1]; return { mass: m, factor: (2 * I) / (3 * m * R * R), inside };
}
/** An Earth pressed together by its own weight. `top`: density under the crust; `upper`, `core`: density added at 660 (PREM: 670) km and at the core boundary. Repeats the passes of 1923 until nothing changes. */
export function pressed({ top, upper = 0, core = 0 }) {
  const { r, f } = GRID, n = r.length, crust = r.indexOf(6346.6), rho = GRID.rho.map((x, i) => (i > crust ? x : top)); let W = weigh(r, rho), step = 1, passes = 0;
  for (; passes < 120 && step > 1e-7 && W.mass < 30 * MASS; passes++) {
    const next = rho.slice(); next[crust] = top; step = 0;
    for (let i = crust; i > 0; i--) { const h = r[i] - r[i - 1]; if (h > 0) { const g = (k) => (r[k] > 0 ? (G * W.inside[k]) / (r[k] * r[k] * 1e6) : 0) / (f[k] * 1e6); next[i - 1] = next[i] * Math.exp(0.5 * (g(i) + g(i - 1)) * h * 1e3); } else next[i - 1] = next[i] + (r[i] === 5701 ? upper : 0) + (r[i] === CMB ? core : 0); }
    for (let i = 0; i < n; i++) { step = Math.max(step, Math.abs(next[i] - rho[i])); rho[i] = next[i]; } W = weigh(r, rho);
  }
  return { r, rho, mass: W.mass / MASS, factor: W.factor, inertia: (W.factor * W.mass) / (TARGET * MASS), passes, settles: step <= 1e-7, coreTop: rho[r.indexOf(CMB)], mantleEnd: rho[r.indexOf(CMB) + 1], centre: rho[0] };
}
/** Regula falsi with the Illinois rule; a sign change between a and b is required. */
function solve(f, a, b, tol = 1e-6) { let fa = f(a), fb = f(b); if (fa * fb > 0) return null; for (let i = 0; i < 40; i++) { const m = (a * fb - b * fa) / (fb - fa), fm = f(m); if (Math.abs(fm) < tol) return m; if (fm * fb < 0) { a = b; fa = fb; } else fa /= 2; b = m; fb = fm; } return b; }
/** The density under the crust that alone gives the Earth's mass, or its moment of inertia. */
export const topFor = (key) => solve((top) => pressed({ top })[key] - 1, 3, 5.5);
/** The jump at the core boundary that gives the Earth's mass; null if none between 0 and 12 does. */
export const coreFor = (top, upper = 0) => solve((core) => pressed({ top, upper, core }).mass - 1, 0, 12);
/** Both jumps, so that mass and moment fit; null if a jump would have to be negative. */
export function bothFor(top) { const f = (upper) => { const core = coreFor(top, upper); return core === null ? 1 : pressed({ top, upper, core }).inertia - 1; }, upper = f(0) >= 0 ? null : solve(f, 0, 1.3, 1e-5); return upper === null ? null : { upper, core: coreFor(top, upper) }; }
export const premWeight = () => { const W = weigh(GRID.r, GRID.rho); return { mass: W.mass / MASS, factor: W.factor }; };

/** One layer of PREM: start with its density at the top and use the equation downwards, inside PREM's own mass. `tau`: K per km beyond the adiabat; `alpha`: expansion per K. */
export const LAYERS = { lid: [6346.6, 5971], zone: [5971, 5701], lower: [5701, 3480], outer: [3480, 1221.5] };
const premMass = weigh(GRID.r, GRID.rho).inside, insideAt = (r) => { let i = 1; while (GRID.r[i] < r) i++; const a = GRID.r[i - 1], b = GRID.r[i], u = b > a ? (r ** 3 - a ** 3) / (b ** 3 - a ** 3) : 0; return premMass[i - 1] + u * (premMass[i] - premMass[i - 1]); };
const inward = (r, lo) => prem(Math.max(r - 1e-6, lo + 1e-6));
export function layerTest(name, tau = 0, alpha = 0, n = 200) {
  const [hi, lo] = LAYERS[name], h = (hi - lo) / n, out = []; let rho = inward(hi, lo).rho;
  const rate = (r) => ((G * insideAt(r)) / (r * r * 1e6)) / (phi(inward(r, lo)) * 1e6) * 1e3 - alpha * tau;
  for (let i = 0; i <= n; i++) { const r = hi - i * h; out.push([r, rho, inward(r, lo).rho]); if (i < n) rho *= Math.exp((h / 6) * (rate(r) + 4 * rate(r - h / 2) + rate(r - h))); }
  return out;
}

/* 1923: the passes of Williamson and Adams with their own column K/ρ, their G and mass (cgs) */
const G23 = 6.66e-8, M23 = 5.98e27;
export const laplace = (r) => { const q = 3.727e-9 * r * 1e8; return (10.25 * Math.sin(q)) / q; }; // r in 1000 km
const kOverRho = (r) => { const y = WA1923; for (let i = 1; i < y.length; i++) if (r >= y[i][0]) { const u = (r - y[i][0]) / (y[i - 1][0] - y[i][0]); return y[i][3] + u * (y[i - 1][3] - y[i][3]); } return y[y.length - 1][3]; };
/** passes[0] is Laplace's law; each later one uses the mass inside of the one before. Rows [radius in 1000 km, density]; `inner` is the mean density left for the ball below 3000 km. */
export function passes1923(start, count, n = 337) {
  const R = 6.37, h = (R - 3) / n, rs = seq(R, 3, n); let rho = rs.map(laplace); const all = [];
  for (let k = 0; ; k++) {
    let m = M23; const inside = [m]; for (let i = 1; i <= n; i++) { m -= 2 * Math.PI * h * 1e24 * (rho[i] * rs[i] ** 2 + rho[i - 1] * rs[i - 1] ** 2); inside.push(m); }
    all.push({ rows: rs.map((r, i) => [r, rho[i]]), inner: m / ((4 / 3) * Math.PI * 27e24), left: m / M23 }); if (k === count) return all;
    const g = rs.map((r, i) => (G23 * inside[i]) / (r * r * 1e16) / (kOverRho(r) * 1e12)); let s = Math.log(start); rho = rs.map((_, i) => { if (i) s += 0.5 * (g[i] + g[i - 1]) * h * 1e8; return Math.exp(s); });
  }
}

/* ── 8.6: moment of inertia ── */
export const MEAN = 5.514; // mean density of the Earth in g/cm³
/** Two shells of the Earth's mass: core of radius x (share of R) and density c. */
export function twoShell(x, c) { const s = (MEAN - c * x ** 3) / (1 - x ** 3); return { shell: s, factor: (0.4 * (s + (c - s) * x ** 5)) / MEAN }; }
/** The core density that gives the factor f with a core of radius x. */
export function coreOn(x, f = TARGET) { const d = (MEAN * (1 - f / 0.4)) / (x ** 3 - x ** 5), shell = MEAN - d * x ** 3; return { core: shell + d, shell }; }
/** Shells of equal thickness with the weights w from the centre outwards, scaled to the Earth's mean density. */
export function layered(w) { const n = w.length, cube = w.reduce((s, y, i) => s + (y * ((i + 1) ** 3 - i ** 3)) / n ** 3, 0); if (!(cube > 0)) return null; const rho = w.map((y) => (y * MEAN) / cube), five = rho.reduce((s, y, i) => s + (y * ((i + 1) ** 5 - i ** 5)) / n ** 5, 0); return { rho, factor: (0.4 * five) / MEAN, top: Math.max(...rho), falling: rho.every((y, i) => !i || y <= rho[i - 1] * (1 + 1e-12)) }; }
/** Least possible greatest density for a factor f ≤ 0.4: no body of this mass and size with a smaller one has such a small moment. */
export const leastTop = (f) => MEAN / (f / 0.4) ** 1.5;
/** The same border for every factor: a full ball of radius a (f ≤ 0.4), or a full shell outside a (f ≥ 0.4). Rows [f, density]. */
export const border = (n = 120) => [...seq(0.18, 1, n, (a) => [0.4 * a * a, MEAN / a ** 3]), ...seq(0, 0.998, n, (a) => [(0.4 * (1 - a ** 5)) / (1 - a ** 3), MEAN / (1 - a ** 3)])];
/** Roche's law ρ = ρ₀(1 − k r²/R²) with the factor f. */
export function roche(f = TARGET) { const q = f / 0.4, k = (1 - q) / (5 / 7 - (3 / 5) * q), rho0 = MEAN / (1 - 0.6 * k); return { k, rho0, surface: rho0 * (1 - k), at: (x) => rho0 * (1 - k * x * x) }; }
/** Rolling without slipping down a slope of angle a (degrees) and length L (m) from rest: seconds. */
export const rollTime = (f, L = 2, a = 5) => Math.sqrt((2 * L * (1 + f)) / (9.81 * Math.sin(a * RAD)));
