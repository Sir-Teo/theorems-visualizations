// Models for POPGEN 7.6 to 7.10: clines, waves of advance, valley crossing, growing fronts and tension zones.
// Conventions used in all five lessons: sigma^2 is the variance, along one axis, of the distance between parent and offspring in one generation; D = sigma^2/2.
// In a stepping stone with one unit between demes a share m of each deme leaves, m/2 to each side, so sigma^2 = m.
import { binom } from './ch02.shared.js';
import { selStep } from './ch04.shared.js';

export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const sum = (a) => a.reduce((s, x) => s + x, 0);
/** mulberry32: uniform numbers in [0, 1) from a whole-number seed. */
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const mix = (a, b) => (Math.imul(a ^ 0x9e3779b9, 2654435761) ^ Math.imul(b + 1, 1597334677)) >>> 0;
export function erf(x) { // series near 0, continued fraction outside
  const z = Math.abs(x); if (z > 6) return Math.sign(x);
  if (z < 2.5) { let t = z, s = z; for (let n = 1; n < 60; n++) { t *= (-z * z) / n; s += t / (2 * n + 1); } return Math.sign(x) * (2 / Math.sqrt(Math.PI)) * s; }
  let f = 0; for (let k = 60; k >= 1; k--) f = k / 2 / (z + f); return Math.sign(x) * (1 - Math.exp(-z * z) / Math.sqrt(Math.PI) / (z + f));
}

/* ── 7.6 clines ── */
export const STEP0 = Math.atanh(Math.sqrt(2 / 3)); // 1.1462158
/** Shapes with centre 0 and maximum slope 1, so the argument is the distance in widths. */
export const SHAPE = {
  step: (z) => { const q = 1.5 * Math.tanh(Math.abs(z) * Math.sqrt(1.5) + STEP0) ** 2 - 0.5; return z >= 0 ? q : 1 - q; },
  het: (z) => 1 / (1 + Math.exp(-4 * z)),
  mix: (z) => 0.5 * (1 + erf(Math.sqrt(Math.PI) * z)),
};
export const CONST = { step: Math.sqrt(3), het: Math.sqrt(8), mix: Math.sqrt(2 * Math.PI) };
/** Width = 1/(maximum slope). `q` is the selection s, or for plain mixing the number of generations since contact. */
export const width = (kind, sigma, q) => (kind === 'mix' ? CONST.mix * sigma * Math.sqrt(q) : (CONST[kind] * sigma) / Math.sqrt(q));
const kernel = (dx) => { const n = Math.ceil(5 / dx), k = new Float64Array(n + 1); let t = 0; for (let i = 0; i <= n; i++) { k[i] = Math.exp(-((i * dx) ** 2) / 2); t += i ? 2 * k[i] : k[i]; } return k.map((x) => x / t); };
function disperse(p, k) { const n = p.length, r = k.length - 1, out = new Float64Array(n); for (let i = 0; i < n; i++) { let a = p[i] * k[0]; for (let j = 1; j <= r; j++) a += k[j] * (p[Math.max(0, i - j)] + p[Math.min(n - 1, i + j)]); out[i] = a; } return out; }
/** The real thing in units of sigma: whole generations of selection, then Gaussian dispersal, run until nothing changes. No diffusion approximation. */
export function settleCline(kind, s) {
  const L = 1 / Math.sqrt(s), dx = Math.min(1, L / 8), half = Math.ceil((7 * L) / dx), k = kernel(dx), w = [1, 1 - s, 1]; const x = seq(0, 2 * half - 1, 2 * half - 1, (i) => (Math.round(i) - half + 0.5) * dx); let p = Float64Array.from(x, (y) => SHAPE[kind](y / width(kind, 1, s))), gens = 0;
  for (; gens < 6000; gens++) { const q = p.map((y, i) => (kind === 'step' ? (x[i] > 0 ? (y * (1 + s)) / (1 + s * y) : y / (1 + s * (1 - y))) : selStep(y, w))), next = disperse(q, k); let d = 0; for (let i = 0; i < next.length; i++) d = Math.max(d, Math.abs(next[i] - p[i])); p = next; if (d < 1e-8) break; }
  return { x, p, gens, width: dx / (p[half] - p[half - 1]) };
}
/** A favourable patch of length `len` between unfavourable land without end (same s, opposite sign). Diffusion equilibrium by quadrature: highest frequency `top` in the patch.
 *  Works in units L = sigma/sqrt(s). The allele holds only if len > pi/(2 sqrt 2). */
export const PATCH = Math.PI / (2 * Math.SQRT2);
const F = (p) => (p * p) / 2 - (p * p * p) / 3;
const solveF = (y, hi) => { let a = 0, b = hi; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (F(m) > y) b = m; else a = m; } return (a + b) / 2; };
/** Length of the patch whose equilibrium has the peak `top`, with the frequency at its edge; the substitution p = top - u^2 removes the root at the peak. */
export function patchOf(top) { const edge = solveF(F(top) / 2, top), U = Math.sqrt(top - edge), n = 200, g = (u) => { const p = top - u * u, d = F(top) - F(p); return u < 1e-9 ? 1 / Math.sqrt(top * (1 - top)) : u / Math.sqrt(d); }; let s = 0; for (let i = 0; i <= n; i++) s += g((U * i) / n) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); return { length: 2 * ((s * U) / n / 3), edge }; }
export function patchTop(len) { if (len <= PATCH) return 0; let a = 1e-9, b = 1 - 1e-13; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (patchOf(m).length > len) b = m; else a = m; } return (a + b) / 2; }
/** Frequency at distance y (units L) from the middle of the patch, by stepping the equation outwards. */
export function patchCline(len, reach = 6, n = 600) {
  const top = patchTop(len); if (!top) return { top, p: null }; const h = reach / n, half = len / 2, rate = (y, p) => 2 * (y < half ? 1 : -1) * p * (1 - p); let p = top, v = 0; const out = [[0, p]];
  // inside: integrate; outside: use the conserved quantity v = -2 sqrt(F(p)), which cannot run away
  for (let i = 0; i < n; i++) { const y = i * h; if (y + h <= half) { const f = (P, V, Y) => [V, -rate(Y, P)]; const [a1, b1] = f(p, v, y), [a2, b2] = f(p + (h / 2) * a1, v + (h / 2) * b1, y + h / 2), [a3, b3] = f(p + (h / 2) * a2, v + (h / 2) * b2, y + h / 2), [a4, b4] = f(p + h * a3, v + h * b3, y + h - 1e-12); p += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4); v += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4); } else { if (y < half) p = patchOf(top).edge; const from = Math.max(y, half), d = y + h - from, g = (P) => -2 * Math.sqrt(Math.max(0, F(P))), k1 = g(p), k2 = g(p + (d / 2) * k1), k3 = g(p + (d / 2) * k2), k4 = g(p + d * k3); p += (d / 6) * (k1 + 2 * k2 + 2 * k3 + k4); } out.push([y + h, Math.max(0, p)]); }
  return { top, p: out };
}
/** Stops early once the allele is as good as gone. The same patch in whole generations (units of sigma), started with the allele fixed in the patch and absent outside. `coast` closes the habitat at the left edge of the patch. */
export function patchRun({ s, len, coast = false, gens }) {
  const L = 1 / Math.sqrt(s), dx = Math.min(1, L / 8, len / 4), nIn = Math.max(2, Math.round((coast ? len : len / 2) / dx)), h = (coast ? len : len / 2) / nIn, n = nIn + Math.ceil((8 * L) / h), k = kernel(h), r = k.length - 1; let p = new Float64Array(n); p.fill(1, 0, nIn);
  // the middle of an open patch, like a coast, is a mirror: index -1 - i reads cell i
  for (let g = 0; g < gens; g++) { const q = new Float64Array(n); for (let i = 0; i < n; i++) q[i] = i < nIn ? (p[i] * (1 + s)) / (1 + s * p[i]) : p[i] / (1 + s * (1 - p[i])); const o = new Float64Array(n); for (let i = 0; i < n; i++) { let a = q[i] * k[0]; for (let j = 1; j <= r; j++) { const l = i - j; a += k[j] * (q[l < 0 ? Math.min(n - 1, -1 - l) : l] + (i + j < n ? q[i + j] : 0)); } o[i] = a; } p = o; if (p[0] < 1e-9) break; }
  return { x: Array.from(p, (_, i) => (i + 0.5) * h), p };
}
/** Deviance of a cline with this shape, centre and width for rows [km, melanic copies, copies]. */
export function deviance(rows, shape, c, w) { let d = 0; for (const [x, k, n] of rows) { const p = Math.min(1 - 1e-12, Math.max(1e-12, SHAPE[shape]((x - c) / w))), f = k / n; d += 2 * ((k ? k * Math.log(f / p) : 0) + (k < n ? (n - k) * Math.log((1 - f) / (1 - p)) : 0)); } return d; }
/** Best centre and width by repeated search on a shrinking grid. */
export function fitCline(rows, shape) { let c = 240, w = 120, dc = 120, dw = 1.6; for (let r = 0; r < 60; r++) { let best = [Infinity, c, w]; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const C = c + (i * dc) / 4, W = w * dw ** (j / 4), d = deviance(rows, shape, C, W); if (d < best[0]) best = [d, C, W]; } [, c, w] = best; dc *= 0.7; dw = dw ** 0.7; } return { centre: c, width: w, deviance: deviance(rows, shape, c, w) }; }

/* ── 7.7 waves of advance ── */
/** Growth rate of a tail e^{-k x} in the stepping stone: one generation of genic selection (1+s) while rare, then migration m/2 to each side. */
export const omega = (k, s, m) => Math.log1p(s) + Math.log(1 - m + m * Math.cosh(k));
export const tailSpeed = (k, s, m) => omega(k, s, m) / k;
/** Steepness with the least speed, that speed, and D = omega''/2 there. */
export function frontLaw(s, m) {
  let a = 1e-4, b = 12; for (let i = 0; i < 200; i++) { const c = a + (b - a) * 0.382, d = a + (b - a) * 0.618; if (tailSpeed(c, s, m) < tailSpeed(d, s, m)) b = d; else a = c; }
  const k = (a + b) / 2, h = 1e-3, D = (omega(k + h, s, m) - 2 * omega(k, s, m) + omega(k - h, s, m)) / (2 * h * h); return { k, v: tailSpeed(k, s, m), D, fisher: Math.sqrt(2 * m * s) };
}
/** Speed at time t predicted by Ebert and van Saarloos for a steep start; meant for D k^2 t well above 1. */
export const relaxing = (law, t) => law.v - 3 / (2 * law.k * t) + ((3 * Math.sqrt(Math.PI)) / 2) * law.D * law.k / (law.D * law.k * law.k * t) ** 1.5;
/** Brunet and Derrida: a cut at the frequency eps slows the front (curvature of the speed at its least value). */
export function cutSpeed(s, m, eps) { const L = frontLaw(s, m), h = 1e-3, v2 = (tailSpeed(L.k + h, s, m) - 2 * L.v + tailSpeed(L.k - h, s, m)) / (h * h); return L.v - (Math.PI ** 2 * L.k ** 2 * v2) / (2 * Math.log(eps) ** 2); }
/** One wave. The first `block` demes start fixed; with `tail` the rest starts at e^{-tail x}. Each generation: selection, migration, then (N > 0) N diploid adults per deme drawn at random.
 *  Returns a picture every `every` generations and the place of the front (frequencies added up over the demes) after every generation. */
export function wave({ s, m, gens, demes, every = 1, N = 0, seed = 1, tail = null, block = 10 }) {
  let p = Float64Array.from({ length: demes }, (_, i) => (i < block ? 1 : tail === null ? 0 : Math.exp(-tail * (i - block + 1)))), q = new Float64Array(demes); const r = random(seed);
  const film = [Float32Array.from(p)], place = new Float64Array(gens + 1); place[0] = sum(p); let lo = 0, hi = tail === null ? block : demes; // below lo all is 1, from hi on all is 0
  for (let g = 1; g <= gens; g++) {
    while (lo < demes && p[lo] === 1) lo++; while (hi > 0 && p[hi - 1] < 1e-290) hi--; const a = Math.max(0, lo - 1), b = Math.min(demes, hi + 1); let total = a;
    for (let i = a; i < hi; i++) p[i] = (p[i] * (1 + s)) / (1 + s * p[i]);
    q.fill(1, 0, a); q.fill(0, b); for (let i = a; i < b; i++) { let x = (1 - m) * p[i] + (m / 2) * ((i ? p[i - 1] : p[0]) + (i < demes - 1 ? p[i + 1] : p[demes - 1])); if (N) x = binom(r, 2 * N, x) / (2 * N); q[i] = x; total += x; }
    const o = p; p = q; q = o; lo = 0; while (lo < demes && p[lo] === 1) lo++; hi = b; place[g] = total; if (g % every === 0) film.push(Float32Array.from(p));
  }
  return { film, place, every };
}
/** Mean speed between two generations. */
export const speedOf = (run, a, b) => (run.place[b] - run.place[a]) / (b - a);

/* ── 7.8 valley crossing and export ── */
/** Fitness of AA, Aa, aa: the higher peak 1 + t, the valley 1 - s, the lower peak 1. */
export const peaks = (s, t) => [1 + t, 1 - s, 1];
/** Exact chance that ONE copy of A in a deme of N adults ends fixed, times 2N (a neutral copy has 1). Solves the Wright-Fisher chain with selection before sampling. */
export function crossing(N, s, t = 0) {
  const n = 2 * N, d = n - 1, w = peaks(s, t), lf = new Float64Array(n + 1); for (let i = 2; i <= n; i++) lf[i] = lf[i - 1] + Math.log(i);
  const A = [], b = new Float64Array(d); for (let i = 1; i < n; i++) { const x = selStep(i / n, w), l = Math.log(x), k = Math.log1p(-x), row = new Float64Array(d); for (let j = 1; j < n; j++) row[j - 1] = -Math.exp(lf[n] - lf[j] - lf[n - j] + j * l + (n - j) * k); row[i - 1] += 1; b[i - 1] = Math.exp(n * l); A.push(row); }
  // I - Q is diagonally dominant enough for elimination without pivots; eliminate from the last row so that the first unknown comes out directly
  for (let c = d - 1; c > 0; c--) { const P = A[c], q = P[c]; for (let i = 0; i < c; i++) { const R = A[i], f = R[c] / q; if (f === 0) continue; for (let j = 0; j < c; j++) R[j] -= f * P[j]; b[i] -= f * b[c]; } }
  return (n * b[0]) / A[0][0];
}
/** The same from the diffusion equation, for the curve. */
export function crossingDiffusion(N, s, t = 0, n = 400) { const w = peaks(s, t), g = (x) => { const y = selStep(x, w) - x; return x <= 0 || x >= 1 ? (x <= 0 ? w[1] / w[2] - 1 : 1 - w[1] / w[0]) : y / (x * (1 - x)); }; let E = 0, prev = g(0), S = 0, last = 1; for (let i = 1; i <= n; i++) { const now = g(i / n); E += (prev + now) / (2 * n); prev = now; const G = Math.exp(-4 * N * E); S += (last + G) / (2 * n); last = G; } return 1 / S; }
/** Demes that begin with one copy: frequency paths until loss or fixation (or `cap`). */
export function copies({ N, s, t, runs, seed, cap = 2000 }) { const r = random(mix(seed, N)), w = peaks(s, t), n = 2 * N; return Array.from({ length: runs }, () => { let k = 1; const path = [k / n]; while (k > 0 && k < n && path.length <= cap) { k = binom(r, n, selStep(k / n, w)); path.push(k / n); } return { path, fixed: k === n, lost: k === 0 }; }); }
/** How far a deme has risen above the lower peak: 0 while its mean fitness is at most 1, and 1 at the higher peak. */
export const risen = (p, s, t) => (t > 0 ? Math.max(0, (t * p * p - 2 * s * p * (1 - p)) / t) : 0);
/** One generation of migration among n demes. A deme sends out 1 + b * risen(p) times as many migrants as a deme at the lower peak (b = 0: all alike). */
export function migrate(p, m, shape, b, out, s = 0, t = 0) {
  const n = p.length, e = b ? Float64Array.from(p, (x) => 1 + b * risen(x, s, t)) : null; if (shape === 'ring') for (let i = 0; i < n; i++) { const l = (i + n - 1) % n, r = (i + 1) % n, x = (m / 2) * (e ? e[l] : 1), y = (m / 2) * (e ? e[r] : 1); out[i] = ((1 - m) * p[i] + x * p[l] + y * p[r]) / (1 - m + x + y); }
  else { let E = 0, G = 0; const k = m / (n - 1); for (let i = 0; i < n; i++) { const f = e ? e[i] : 1; E += f; G += f * p[i]; } for (let i = 0; i < n; i++) { const f = e ? e[i] : 1; out[i] = ((1 - m) * p[i] + k * (G - f * p[i])) / (1 - m + k * (E - f)); } }
  return out;
}
/** Phase III without chance: one of n demes starts at the higher peak. Runs until nothing changes any more; `film` keeps pictures at the listed generations. */
export function exportRun({ shape, n = 20, m, s, t, b = 0, cap = 200000, film = null }) {
  const w = peaks(s, t), q = new Float64Array(n), old = new Float64Array(n), shots = []; let p = new Float64Array(n), g = 0, k = 0, end = false; p[0] = 1;
  const shoot = () => { while (film && k < film.length && film[k] <= g) { shots.push(Float64Array.from(p)); k++; } }; shoot();
  while (g < cap && !end) {
    for (let i = 0; i < n; i++) q[i] = selStep(p[i], w); migrate(q, m, shape, b, p, s, t); g++; shoot(); let lo = 1, hi = 0, d = 0; for (let i = 0; i < n; i++) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); } end = hi < 1e-3 || lo > 0.999;
    if (g % 50 === 0) { for (let i = 0; i < n; i++) { d = Math.max(d, Math.abs(p[i] - old[i])); old[i] = p[i]; } if (g > 50 && d < 1e-9) end = true; }
  }
  while (film && k < film.length) { shots.push(Float64Array.from(p)); k++; }
  const lo = Math.min(...p), hi = Math.max(...p); return { p, g, mean: sum(p) / n, shots, end: hi < 0.01 ? 'lost' : lo > 0.99 ? 'spread' : 'confined', settled: end };
}
/** All three phases with chance: n demes of N adults, mutation mu from a to A, selection, migration, sampling. Returns a table of frequencies, one row every `every` generations. */
export function balance({ shape = 'ring', n = 20, N, m, s, t, b = 0, mu = 0, gens, every = 1, seed = 1 }) {
  const w = peaks(s, t), r = random(mix(seed, 77)), c = 2 * N; let p = new Float64Array(n), q = new Float64Array(n), o = new Float64Array(n); const rows = [Float32Array.from(p)]; let all = null, first = null;
  for (let g = 1; g <= gens; g++) { for (let i = 0; i < n; i++) q[i] = selStep(p[i] + mu * (1 - p[i]), w); migrate(q, m, shape, b, o, s, t); let mean = 0, top = 0; for (let i = 0; i < n; i++) { const x = o[i] < 1e-12 ? 0 : binom(r, c, o[i]) / c; p[i] = x; mean += x / n; top = Math.max(top, x); } if (first === null && top > 0.9) first = g; if (all === null && mean > 0.9) all = g; if (g % every === 0) rows.push(Float32Array.from(p)); }
  return { rows, first, all, p };
}

/* ── 7.9 growing fronts ── */
/** Rows of a growing edge. Every place copies one of the two nearest places of the row before; if the edge grows longer, evenly spread extra places copy a neighbour as well.
 *  `grow` = places added to the edge per row (0: straight front). kinds: numbers of the founders' colours. Walls = places where neighbours differ (the edge is closed). */
export function edge({ start, rows, grow = 0, seed = 1, keep = true }) {
  const r = random(mix(seed, grow ? 5 : 3)); let a = Int16Array.from(start); const out = keep ? [a] : null, walls = [count(a)];
  for (let t = 1; t <= rows; t++) {
    const L = a.length, b = new Int16Array(L); for (let i = 0; i < L; i++) { const k = r() < 0.5 ? i : t % 2 ? i + 1 : i - 1; b[i] = a[(k + L) % L]; }
    const M = Math.round(start.length + grow * t), x = M - L; let c = b; if (x > 0) { c = new Int16Array(M); let j = 0; const twice = new Uint8Array(L); for (let e = 0; e < x; e++) { const lo = Math.floor((e * L) / x), hi = Math.floor(((e + 1) * L) / x); twice[lo + Math.floor(r() * (hi - lo))]++; } for (let i = 0; i < L; i++) { c[j++] = b[i]; for (let q = 0; q < twice[i]; q++) c[j++] = b[i]; } }
    a = c; if (keep) out.push(a); walls.push(count(a));
  }
  return { rows: out, walls };
}
const count = (a) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== a[(i + 1) % a.length]) n++; return n; };
/** Founders: `share` of kind 0 and the rest kind 1, in random order; or every founder its own kind. */
export function founders(L, share, seed) { if (share === null) return Array.from({ length: L }, (_, i) => i); const r = random(mix(seed, 11)), n = Math.round(share * L), a = Array.from({ length: L }, (_, i) => (i < n ? 0 : 1)); for (let i = L - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Chance that the two lines behind neighbours on a straight front have not met after t rows: a walk with steps -1, 0, 1 (chances 1/4, 1/2, 1/4) from 1, stopped at 0. */
export function unmet(rows) { let p = new Float64Array(rows + 3); p[1] = 1; const out = [1]; for (let t = 1; t <= rows; t++) { const q = new Float64Array(rows + 3); let s = 0; for (let i = 1; i <= rows + 1; i++) { q[i] = p[i] / 2 + (p[i - 1] * (i > 1 ? 1 : 0) + p[i + 1]) / 4; s += q[i]; } p = q; out.push(s); } return out; }
/** The smaller of K and a Poisson number with mean l, from one uniform number. */
const poissonTo = (r, l, K) => { if (l <= 0) return 0; const u = r(); let p = Math.exp(-l), c = p, k = 0; while (u > c && k < K) { k++; p *= l / k; c += p; } return k; };
export const LAND = { wide: 15, long: 60, K: 10, grow: 1.8, m: 0.4, at: 12, stay: 110 };
/** One neutral mutant in a population that spreads from the left end over wide x long demes. Every individual leaves Poisson(1.8) offspring, 40% of them go to a neighbouring deme, then each deme is cut at random to K.
 *  When the front first reaches column `at`, one individual `behind` columns behind it is marked. `full`: the land is occupied from the start, one individual in column `at` is marked at once and `stay` generations are run, as many as a surviving mutant sees on average while empty land is settled.
 *  The cut to K takes individuals at random, so the number kept is min(K, Poisson) and each of them is a mutant with the same chance. */
export function* spread({ seed, behind = 0, full = false, o = LAND }) {
  const { wide: R, long: C, K, grow: g, m, at } = o, n = R * C, r = random(mix(seed, 1009)); let A = new Uint8Array(n), B = new Uint8Array(n), a2 = new Uint8Array(n), b2 = new Uint8Array(n), marked = false, gen = 0; const nb = [], deg = new Uint8Array(n);
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const i = y * C + x, q = []; if (y) q.push(i - C); if (y < R - 1) q.push(i + C); if (x) q.push(i - 1); if (x < C - 1) q.push(i + 1); nb.push(q); deg[i] = q.length; }
  if (full) A.fill(K); else for (let y = 0; y < R; y++) A[y * C] = K; let front = 0;
  for (;;) {
    let total = 0; front = 0; const send = m * g, stay = (1 - m) * g;
    for (let i = 0; i < n; i++) { let la = stay * A[i], lb = stay * B[i]; for (const j of nb[i]) { la += (send * A[j]) / deg[j]; lb += (send * B[j]) / deg[j]; } const k = poissonTo(r, la + lb, K); let b = 0; if (lb > 0) { const q = lb / (la + lb); for (let j = 0; j < k; j++) if (r() < q) b++; } a2[i] = k - b; b2[i] = b; total += b; if (k) front = Math.max(front, i % C); }
    [A, a2] = [a2, A]; [B, b2] = [b2, B]; gen++;
    if (!marked && front >= at) { const x = full ? at : front - behind, have = []; for (let y = 0; y < R; y++) if (A[y * C + x]) have.push(y * C + x); if (have.length) { let w = 0; for (const i of have) w += A[i]; let u = r() * w, i = 0; while ((u -= A[have[i]]) >= 0) i++; A[have[i]]--; B[have[i]]++; marked = true; total = 1; } }
    yield { A, B, gen, front, marked, total }; if (marked && total === 0) return; if (full) { if (gen > o.stay) return; continue; } if (front === C - 1) { let full = 0; for (let y = 0; y < R; y++) full += A[y * C + C - 1] + B[y * C + C - 1] > 0; if (full === R) return; } if (gen > 2000) return;
  }
}
/** End of one run: number of mutants, their share of all individuals and of the last ten columns, and their mean column. */
export function outcome(opts) { let z = null; for (z of spread(opts)); const { wide: R, long: C } = opts.o ?? LAND; let all = 0, mut = 0, far = 0, farM = 0, col = 0; for (let i = 0; i < z.A.length; i++) { const x = i % C, k = z.A[i] + z.B[i]; all += k; mut += z.B[i]; col += z.B[i] * x; if (x >= C - 10) { far += k; farM += z.B[i]; } } return { mut, share: mut / all, tip: far ? farM / far : 0, column: mut ? col / mut : null, gens: z.gen, reached: z.front === C - 1, wide: R }; }
export const CLASSES = [0.01, 10 ** -1.5, 0.1, 10 ** -0.5]; // the limits of Edmonds and others: 1, 3.2, 10, 31.6 per cent
export const classOf = (x) => CLASSES.filter((c) => x > c).length;

/* ── 7.10 tension zones (lengths in metres, times in generations) ── */
export const SIGMA = 100, HET = 0.1; // Barton's example: sigma = 100 m, heterozygotes lose 10%
/** Speeds along the line. Homozygote fitness 1 + 2S against 1, heterozygote 1 - s + S; `slope` = (d rho/dx)/rho; `radius` = radius of a disc of type A. */
export const pushS = (S, sigma = SIGMA, s = HET) => (S / 2) * Math.sqrt((2 * sigma * sigma) / s);
export const pushSlope = (slope, sigma = SIGMA) => sigma * sigma * slope;
export const pushCurve = (radius, sigma = SIGMA) => (sigma * sigma) / (2 * radius);
/** Dominant pattern with predators that spare the common pattern (Mallet 1986, s1 = s2 = s): change of the dominant allele's frequency in one generation of weak selection. */
export const colour = (p, s) => { const q = 1 - p, r = q * q, w = 1 - 2 * s * r * (1 - r); return (p * (1 - s * r)) / w - p; };
/** One line of land, p = frequency of A (on the left). Explicit steps on a grid of `dx`; the growth term is a function of p. The land runs from `left` to `left + long`; keep the zone well inside. Returns the place where p = 1/2 at the times asked for, and the profiles. */
export function zone({ S = 0, s = HET, sigma = SIGMA, slope = 0, radius = null, term = null, left = 0, long = 8000, dx = 80, x0 = 4000, times }) {
  const n = Math.round(long / dx), D = (sigma * sigma) / 2, dt0 = (0.2 * dx * dx) / D, w = Math.sqrt((2 * sigma * sigma) / s), at = radius ?? x0, x = Float64Array.from({ length: n }, (_, i) => left + (i + 0.5) * dx); let p = Float64Array.from(x, (y) => 0.5 * (1 - Math.tanh((y - at) / w))), q = new Float64Array(n), t = 0; const out = [], pics = [];
  const f = term ?? ((z) => z * (1 - z) * (s * (2 * z - 1) + S)), read = () => { for (let i = 1; i < n; i++) if (p[i - 1] >= 0.5 && p[i] < 0.5) return x[i - 1] + (dx * (p[i - 1] - 0.5)) / (p[i - 1] - p[i]); return p[0] < 0.5 ? left : left + long; };
  const G = x.map((y) => (2 * D * slope + (radius === null ? 0 : D / y)) / (2 * dx));
  for (const T of times) { const k = Math.max(0, Math.ceil((T - t) / dt0 - 1e-9)), dt = k ? (T - t) / k : 0; const a = (dt * D) / (dx * dx); for (let j = 0; j < k; j++) { for (let i = 0; i < n; i++) { const z = p[i], l = i ? p[i - 1] : z, r = i < n - 1 ? p[i + 1] : z; q[i] = z + a * (l - 2 * z + r) + dt * (G[i] * (r - l) + f(z)); } const o = p; p = q; q = o; } t = T; out.push(read()); pics.push(Float64Array.from(p)); }
  return { x, places: out, pics };
}
/** The land that is computed reaches far beyond the picture, so that its mirror edges do not pull at a zone. A straight border is the same in every row: one row is enough. */
export const MAP = { left: -3000, long: 16000, low: -8000, wide: 16000, dx: 160 }, ROW = { ...MAP, low: 0, wide: 160 };
/** Share of the normal density at place x: a strip of poor land around `at` where the density falls by `depth`. */
export const density = (x, at, depth, half = 800) => 1 - depth * Math.exp(-(((x - at) / half) ** 2));
/** Steepest rise of ln(density) at the strip, per metre. */
export const steepest = (depth, half = 800) => { let b = 0; for (let i = 0; i <= 400; i++) { const x = (i / 400) * 3 * half, r = density(x, 0, depth, half); b = Math.max(b, (depth * 2 * x * Math.exp(-((x / half) ** 2))) / half / half / r); } return b; };
/** The advantage that balances a density slope: S = sqrt(2 sigma^2 s) (rho'/rho). */
export const balanceS = (slope, sigma = SIGMA, s = HET) => Math.sqrt(2 * sigma * sigma * s) * slope;
/** The map: type A holds the ground where start(x, y) is positive (metres inside its border). One generation = `sub` explicit steps. */
export function mapZone({ S, s = HET, sigma = SIGMA, at, depth, start, o = MAP }) {
  const nx = o.long / o.dx, ny = o.wide / o.dx, D = (sigma * sigma) / 2, sub = Math.ceil(D / (0.2 * o.dx * o.dx)), a = D / (o.dx * o.dx * sub), w = Math.sqrt((2 * sigma * sigma) / s); let p = new Float64Array(nx * ny), q = new Float64Array(nx * ny), gen = 0; const R = Float64Array.from({ length: nx }, (_, i) => density(o.left + (i + 0.5) * o.dx, at, depth)), E = new Float64Array(nx), W = new Float64Array(nx);
  for (let i = 0; i < nx; i++) { const e = i < nx - 1 ? Math.log(R[i + 1] / R[i]) : 0, v = i ? Math.log(R[i] / R[i - 1]) : 0; E[i] = a * (1 + e); W[i] = a * (1 - v); } // weights of the two neighbours along the slope: together a second-order form of p'' + 2 (rho'/rho) p'
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) p[y * nx + x] = 0.5 * (1 + Math.tanh(start(o.left + (x + 0.5) * o.dx, o.low + (y + 0.5) * o.dx) / w));
  const step = () => { for (let k = 0; k < sub; k++) { for (let y = 0; y < ny; y++) { const up = y < ny - 1 ? nx : 0, dn = y ? nx : 0; for (let x = 0, i = y * nx; x < nx; x++, i++) { const z = p[i]; q[i] = z + E[x] * (p[x < nx - 1 ? i + 1 : i] - z) + W[x] * (p[x ? i - 1 : i] - z) + a * (p[i + up] + p[i - dn] - 2 * z) + (z * (1 - z) * (s * (2 * z - 1) + S)) / sub; } } [p, q] = [q, p]; } gen++; };
  return { nx, ny, step, get p() { return p; }, get gen() { return gen; }, share() { let t = 0; for (const z of p) t += z; return t / p.length; },
    /** Mean place of the border when type A holds the left side; radius of a disc as large as the ground where A has the majority; highest frequency of A at the edge of the land. */
    border() { return o.left + this.share() * o.long; }, radius() { let t = 0; const cut = (a, b) => (a > 0.5 && b > 0.5 ? 1 : a > 0.5 || b > 0.5 ? (Math.max(a, b) - 0.5) / Math.abs(a - b) : 0); for (let y = 1; y < ny; y++) for (let x = 1, i = y * nx + 1; x < nx; x++, i++) t += cut(p[i], p[i - 1]) + cut(p[i], p[i - nx]); return o.dx * Math.sqrt(t / 2 / Math.PI); }, rim() { let t = 0; for (let x = 0; x < nx; x++) t = Math.max(t, p[x], p[(ny - 1) * nx + x]); for (let y = 0; y < ny; y++) t = Math.max(t, p[y * nx], p[y * nx + nx - 1]); return t; } };
}
/** What becomes of a straight border in 4,000 generations. S > 0: the type on the left is fitter. Verdicts: 'still' (nothing pushes), 'free' (pushed on even land), and with a strip at `at`:
 *  'middle' (put there, unpushed), 'far' (too far away to be drawn in), 'drawn' (reaches the middle), 'coming' (on its way), 'held' (rests against a fitter type), 'broken' (stronger than the limit), 'away' (starts beyond the strip and leaves it). */
export function verdict({ S, x0, at = 3000, depth, limit, gens = 4000 }) {
  if (!depth) return Math.abs(S) < 1e-9 ? 'still' : 'free'; const z = mapZone({ S, at, depth, start: (x) => x0 - x, o: ROW }); while (z.gen < gens) z.step(); const x = z.border(), near = Math.abs(x - at) < 700;
  if (Math.abs(S) < 1e-9) return Math.abs(x0 - at) < 20 ? 'middle' : Math.abs(x - at) < 50 ? 'drawn' : Math.abs(x - x0) < 20 ? 'far' : 'coming';
  if (near && Math.abs(S) < limit) return 'held'; const towards = S > 0 ? x0 < at : x0 > at; return !towards && Math.abs(S) < limit ? 'away' : Math.abs(S) >= limit ? 'broken' : 'coming';
}
/** Width and speed of Mallet's cline in units of sigma/sqrt(s) and sigma sqrt(s). */
export function dominanceDrive() { const s = 0.01, sigma = 100, L = sigma / Math.sqrt(s), z = zone({ s, sigma, term: (p) => colour(p, s), long: 60 * L, dx: L / 10, x0: 20 * L, times: [20 / s, 60 / s] }), p = z.pics[1]; let g = 0; for (let i = 1; i < p.length; i++) g = Math.max(g, (p[i - 1] - p[i]) / (L / 10)); return { slope: g * L, speed: (z.places[1] - z.places[0]) / (40 / s) / (sigma * Math.sqrt(s)) }; }
/** The two constants rounded, as used on the page. */
export const DRIVE = { slope: 0.2503, speed: 0.1124 };
/** What a cline of width w moving at c by dominance drive alone says about dispersal and selection. */
export const fromDrive = (w, c, k = { slope: 0.282, speed: 0.1037 }) => { const sigma = Math.sqrt((c * w * k.slope) / k.speed), s = (c / (k.speed * sigma)) ** 2; return { sigma, s }; };
