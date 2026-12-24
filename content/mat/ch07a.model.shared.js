// Materials Science 7.1–7.4: nuclei with strain energy and shape, published Al–Cu cluster energies, nuclei on walls, faces, edges and corners,
// a C-curve from nucleation and growth, and transformations simulated by arrival times in one, two and three dimensions.
import { PEARLITE, T_E } from './ch07.data.shared.js';

export const PI = Math.PI, KB = 1.380649e-23, KEV = 8.617333262e-5, R = 8.314462618;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const logseq = (a, b, n, f = (x) => x) => seq(Math.log(a), Math.log(b), n, (q) => f(Math.exp(q)));
/** Small seeded generator (mulberry32): the same numbers in every browser. */
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 7.1 strain energy and shape. Units: mJ/m² for interfaces, MJ/m³ for energies per volume, nm, kT at 463.15 K. ── */
export const T_AGE = 463.15, KT = KB * T_AGE, NU = 1 / 3, ATOMS = 60.2; // atoms per nm³ of aluminium: 4 in a cube of 0.405 nm
/** Surface of an oblate spheroid of aspect ratio A ≥ 1 divided by the surface of the sphere of equal volume. */
export function skin(A) { if (A < 1 + 1e-6) return 1; const e = Math.sqrt(1 - 1 / (A * A)); return 0.5 * A ** (2 / 3) * (1 + (Math.atanh(e) * (1 - e * e)) / e); }
/** Averages of t² and t⁴ over a sphere of directions pulled back to the spheroid; t is the cosine to the short axis. */
export function moments(A) { const k = A * A - 1; if (Math.abs(k) < 1e-3) return [1 / 3 + (2 * k) / 15, 1 / 5 + (4 * k) / 35]; const q = Math.atan(Math.sqrt(k)) / Math.sqrt(k), a = (A * A) / k; return [a * (1 - q), a * a * (1 - 2 * q + 0.5 * (1 / (1 + k) + q))]; }
const elastic = (A, f, nu) => { const [m, n] = moments(A), b = 1 - f, eb = 1 - b * m, eb2 = 1 - 2 * b * m + b * b * n; return f * f + eb2 + 2 * nu * f * eb; };
/** Coherency strain energy per volume of a disc, divided by that of a sphere. Misfit 1 along the short axis, f along the two others; isotropic, equal stiffness inside and out (Eshelby). */
export const strainFactor = (A, f, nu = NU) => elastic(A, f, nu) / elastic(1, f, nu);
/** One kind of particle. gamma in mJ/m², drive and strain in MJ/m³; skin factor s. Returns r (radius of the equal-volume sphere, nm) and barrier (J), or Infinity. */
export function critical(gamma, drive, strain, s = 1) { const net = (drive - strain) * 1e6, g = gamma * 1e-3 * s; if (!(net > 0)) return { r: Infinity, barrier: Infinity }; return { r: (2 * g) / net * 1e9, barrier: (16 * PI * g ** 3) / (3 * net * net) }; }
/** Free energy (J) of a particle whose volume is that of a sphere of radius r nm. */
export const energy = (r, gamma, drive, strain, s = 1) => 4 * PI * (r * 1e-9) ** 2 * gamma * 1e-3 * s - (4 / 3) * PI * (r * 1e-9) ** 3 * (drive - strain) * 1e6;
export const discBarrier = (A, { gamma, drive, strain, f }) => critical(gamma, drive, strain * strainFactor(A, f), skin(A));
/** The aspect ratio between 1 and top with the lowest barrier; Infinity if no disc has one. */
export function bestDisc(o, top = 1000) { let best = 1, low = discBarrier(1, o).barrier; for (const A of logseq(1, top, 400)) { const b = discBarrier(A, o).barrier; if (b < low * (1 - 1e-12)) { low = b; best = A; } } if (Number.isFinite(low) && best > 1 && best < top) { let a = Math.log(best) - 0.02, c = Math.log(best) + 0.02; for (let i = 0; i < 40; i++) { const x = a + (c - a) / 3, y = c - (c - a) / 3; if (discBarrier(Math.exp(x), o).barrier < discBarrier(Math.exp(y), o).barrier) c = y; else a = x; } best = Math.max(1, Math.exp((a + c) / 2)); low = discBarrier(best, o).barrier; } return { A: best, barrier: low }; }
/** Two rivals: coherent (gc, strain) and less coherent (gi, no strain). Radius where their total energies cross, and the driving force where their barriers are equal. */
export const crossing = (gc, gi, strain) => (strain > 0 && gi > gc ? (3 * (gi - gc)) / strain : Infinity);
export const evenDrive = (gc, gi, strain) => (gi > gc ? strain / (1 - (gc / gi) ** 1.5) : Infinity);

/** Formation energies (eV) of a cluster of n Cu atoms in Al, fitted by Miyoshi, Kimizuka, Ishii and Ogata 2021, Table 2 and eq. 12. */
export const GP = { one: { nbar: 10, A: -1.708057, B: -0.164865, C: 0.299807, D: -0.124505, p: 0.978498 }, two: { nbar: 40, A: -2.47248, B: -0.192079, C: 0.647037, D: -0.865633, p: 0.987501 } };
export const enthalpy = (g, n) => (n <= g.nbar ? g.A * (n - n ** g.p) : g.B * n + g.C * Math.sqrt(n) + g.D);
export const atomShare = (wt) => { const cu = wt / 63.546, al = (100 - wt) / 26.982; return cu / (cu + al); };
export const clusterEnergy = (g, n, T, x) => enthalpy(g, n) - (n - 1) * KEV * T * Math.log(x);
/** Top of the hill: the size where d(enthalpy)/dn = kT ln x. None if even a very large cluster gains less per atom than it costs to take the atom out of solution. */
export function clusterBarrier(g, T, x) { const mix = KEV * T * Math.log(x), gap = mix - g.B; if (!(gap > 0)) return { n: Infinity, barrier: Infinity }; let n = (g.C / (2 * gap)) ** 2; if (n < g.nbar) n = ((1 - mix / g.A) / g.p) ** (1 / (g.p - 1)); return { n, barrier: clusterEnergy(g, n, T, x) }; }
export const topTemperature = (g, x) => g.B / (KEV * Math.log(x));
/** Temperature at which both barriers are equal. */
export function balanceT(x) { let lo = 250, hi = topTemperature(GP.one, x) - 0.01; const d = (T) => clusterBarrier(GP.one, T, x).barrier - clusterBarrier(GP.two, T, x).barrier; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (d(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; }

/* ── 7.2 nuclei on walls, faces, edges, corners ── */
export const SITES = ['bulk', 'face', 'edge', 'corner'];
/** Largest k = γ_boundary/(2γ_interface) for which a nucleus of this kind exists. */
export const LIMIT = { face: 1, edge: Math.sqrt(3) / 2, corner: Math.sqrt(2 / 3) };
/** Cap on a flat wall, contact angle th in radians, as a share of the sphere. */
export const capShare = (th) => { const c = Math.cos(th); return ((2 + c) * (1 - c) ** 2) / 4; };
/** Areas and volume of a cap cut from a unit sphere, straight from its geometry. */
export const capParts = (th) => { const h = 1 - Math.cos(th); return { dome: 2 * PI * h, base: PI * Math.sin(th) ** 2, volume: (PI * h * h * (3 - h)) / 3 }; };
/** Centres of the unit balls whose common part is the nucleus: 2k apart, as many as there are grains that meet. */
export const CENTRES = { bulk: [[0, 0, 0]], face: [[0, 0, -1], [0, 0, 1]], edge: seq(0, 2, 2, (i) => [(2 / Math.sqrt(3)) * Math.cos((2 * PI * i) / 3 + PI / 2), (2 / Math.sqrt(3)) * Math.sin((2 * PI * i) / 3 + PI / 2), 0]), corner: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((p) => p.map((x) => x / Math.SQRT2)) };
/** Barrier factor, closed forms of Clemm and Fisher as reprinted by Blaschke, Hunter and Preston 2025, eqs 2.79–2.88. Zero once the site is wetted. */
export function siteFactor(site, k) {
  if (site === 'bulk') return 1; if (k >= LIMIT[site]) return 0; if (k <= 0) return 1;
  if (site === 'face') return (2 - 3 * k + k ** 3) / 2;
  if (site === 'edge') { const a = Math.asin(1 / (2 * Math.sqrt(1 - k * k))), b = Math.acos(clamp(k / Math.sqrt(3 * (1 - k * k)), -1, 1)); return Math.max(0, (k * k * Math.sqrt(3 - 4 * k * k) + 3 * k * (k * k - 3) * b + 3 * PI - 6 * a) / (2 * PI)); }
  return cornerVolume(k);
}
const GAUSS = (() => { const n = 24, x = [], w = []; for (let i = 0; i < n; i++) { let z = Math.cos((PI * (i + 0.75)) / (n + 0.5)), d = 0; for (let q = 0; q < 50; q++) { let a = 1, b = 0; for (let j = 0; j < n; j++) [a, b] = [((2 * j + 1) * z * a - j * b) / (j + 1), a]; d = (n * (z * a - b)) / (z * z - 1); z -= a / d; } x.push((1 - z) / 2); w.push(1 / ((1 - z * z) * d * d)); } return { x, w }; })();
/** Common part of four unit balls as a share of the ball: t³/3 summed over one of the 24 equal wedges, from the middle of a face to the middle of an edge to a tip. */
function cornerVolume(k) {
  const c = CENTRES.corner, add = (...q) => [0, 1, 2].map((i) => -q.reduce((s, v) => s + v[i], 0)), u = add(c[0]), v = add(c[0], c[1]).map((x) => x / 2), w = add(c[0], c[1], c[2]).map((x) => x / 3);
  const det = Math.abs(u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0])); let s = 0;
  GAUSS.x.forEach((a, i) => GAUSS.x.forEach((b, j) => { const q = [0, 1, 2].map((e) => u[e] * (1 - a) + a * (v[e] * (1 - b) + w[e] * b)), n = Math.hypot(...q); s += GAUSS.w[i] * GAUSS.w[j] * a * (reach(c, k, q.map((x) => x / n)).t / n) ** 3; }));
  return (24 * det * s) / (4 * PI);
}
/** Distance from the middle to the skin of the nucleus in the unit direction d, and the ball it belongs to. */
export function reach(balls, k, d) { let best = Infinity, who = 0; balls.forEach((c, i) => { const b = k * (c[0] * d[0] + c[1] * d[1] + c[2] * d[2]), cc = k * k * (c[0] ** 2 + c[1] ** 2 + c[2] ** 2), t = b + Math.sqrt(Math.max(0, b * b + 1 - cc)); if (t < best) { best = t; who = i; } }); return { t: best, who }; }
/** Volume over sphere volume from n even directions (golden spiral): ∫ t³ dΩ / 4π. */
export function coneVolume(site, k, n = 20000) { if (site !== 'bulk' && k >= LIMIT[site]) return 0; const balls = CENTRES[site], g = PI * (3 - Math.sqrt(5)); let s = 0; for (let i = 0; i < n; i++) { const z = 1 - (2 * i + 1) / n, q = Math.sqrt(1 - z * z); s += reach(balls, k, [q * Math.cos(g * i), q * Math.sin(g * i), z]).t ** 3; } return s / n; }
/** Boundary area, edge length and corners per volume for bcc-type grains (truncated octahedra) a distance D apart: 3.348/D, 8.485/D², 12/D³. */
export const DENSITY = { bulk: 1, face: 3.348, edge: 8.485, corner: 12 }, ORDER = { bulk: 0, face: 1, edge: 2, corner: 3 };
/** Share of the atoms that sit on a site of this kind; boundary thickness delta (same unit as D). */
export const siteShare = (site, D, delta) => DENSITY[site] * (delta / D) ** ORDER[site];
/** log10 of the nucleation rate on each kind of site, relative to a bulk without a barrier. wall = homogeneous barrier over kT. */
export const siteRates = (k, wall, D, delta = 1) => Object.fromEntries(SITES.map((s) => [s, Math.log10(siteShare(s, D, delta)) - (siteFactor(s, k) * wall) / Math.LN10]));
export const fastest = (r) => SITES.reduce((a, s) => (r[s] > r[a] ? s : a), 'bulk');

/* ── 7.3 an invented alloy: a film that transforms below T0 = 1000 K ── */
export const ALLOY = { T0: 1000, Tref: 750, I: 0.0035, G: 0.55, side: 100 }; // at 750 K: births per µm² and s, µm/s; window in µm
/** Nucleation: exp(−Q/RT) · exp(−B/(T ΔT²)); growth: ΔT · exp(−Q/RT). Q in kJ/mol, B in 10⁸ K³; both rates pinned at 750 K for the first settings. */
export function rates(T, Q, B) { const { T0, Tref } = ALLOY, d = T0 - T, d0 = T0 - Tref, arr = Math.exp(((-Q * 1000) / R) * (1 / T - 1 / Tref)); return d <= 0 ? { I: 0, G: 0 } : { I: ALLOY.I * arr * Math.exp(-B * 1e8 / (T * d * d) + (3e8) / (Tref * d0 * d0)), G: (ALLOY.G * arr * d) / d0 }; }
/** Time (s) at which a share X of the film is done: X = 1 − exp(−(π/3) I G² t³). */
export const timeTo = (X, { I, G }) => (I > 0 ? Math.cbrt((-3 * Math.log(1 - X)) / (PI * I * G * G)) : Infinity);
export const done = (t, { I, G }) => -Math.expm1((-PI / 3) * I * G * G * t ** 3);
/** Grains per window in the end: Γ(4/3) (3/π)^{1/3} (I/G)^{2/3} per area. */
export const FILM = 0.8929795115692493 * Math.cbrt(3 / PI);
export const grainsAt = ({ I, G }) => FILM * (I / G) ** (2 / 3) * ALLOY.side ** 2;
/** Highest point of f on [a, b], with a flag if it sits at an end. */
export function peak(f, a, b, n = 800) { let at = a, top = -Infinity; for (const x of seq(a, b, n)) { const y = f(x); if (y > top) { top = y; at = x; } } const h = (b - a) / n; if (at <= a || at >= b) return { at, edge: true }; let lo = at - h, hi = at + h; for (let i = 0; i < 50; i++) { const p = lo + (hi - lo) / 3, q = hi - (hi - lo) / 3; if (f(p) < f(q)) lo = p; else hi = q; } return { at: (lo + hi) / 2, edge: false }; }
/** Pearlite: rate law V = a ΔT^m exp(−Q/RT), a fitted to the measured speeds for the given m and Q (kJ/mol), each point weighted by its stated error in temperature (a relative error in ΔT counts twice in V, as V grows about as ΔT²). */
export const WITH_T = PEARLITE.filter((q) => q[1] !== null);
export function fitSpeed(m, Q) {
  const g = (d) => m * Math.log(d) - (Q * 1000) / (R * (T_E + 273.15 - d)), e = WITH_T.map(([V, d, s]) => [Math.log(V) - g(d), (d / (2 * s)) ** 2]), W = e.reduce((s, x) => s + x[1], 0), la = e.reduce((s, x) => s + x[0] * x[1], 0) / W, at = (d) => Math.exp(la + g(d));
  // a point is met if the curve passes its speed somewhere within its stated error in temperature
  const met = WITH_T.filter(([V, d, s]) => { const y = seq(d - s, d + s, 40, at); return V >= Math.min(...y) && V <= Math.max(...y); }).length;
  return { at, met, chi: e.reduce((s, x) => s + (x[0] - la) ** 2 * x[1], 0) };
}
/** The power m with the least weighted squares for a given Q, in steps of 0.01. */
export const bestPower = (Q) => seq(1, 5, 400).reduce((a, m) => (fitSpeed(m, Q).chi < fitSpeed(a, Q).chi ? m : a), 1);
/** Undercooling of the fastest rate of ΔT^m exp(−Q/RT) below Te (K): T0 − T = m R T²/Q. */
export function noseOf(m, Q, Te) { if (!(Q > 0)) return Infinity; const a = (m * R) / (Q * 1000), T = (-1 + Math.sqrt(1 + 4 * a * Te)) / (2 * a); return Te - T; }

/* ── 7.4 and the film of 7.3: arrival times ── */
export const BALL = [1, 2, PI, (4 * PI) / 3];
/** Extended share for growth r = g·age^m in d dimensions: n0 sites at the start and `rate` births per time, in a unit box. */
export const extended = ({ d, m = 1, g, n0, rate }, t) => BALL[d] * g ** d * (n0 * t ** (d * m) + (rate * t ** (d * m + 1)) / (d * m + 1));
/** Places in the unit box: random, in clumps, or on a square grid. */
export function places(kind, n, d, r) {
  if (kind === 'even') { const k = Math.round(Math.sqrt(n)); return Array.from({ length: k * k }, (_, i) => [((i % k) + 0.5) / k, (Math.floor(i / k) + 0.5) / k]); }
  if (kind === 'clumps') { const c = Math.max(3, Math.round(n / 16)), mid = Array.from({ length: c }, () => [r(), r()]); return Array.from({ length: n }, () => { const m = mid[Math.floor(r() * c)], a = 2 * PI * r(), q = 0.18 / Math.sqrt(c) * Math.sqrt(-2 * Math.log(1 - r())); return [(((m[0] + q * Math.cos(a)) % 1) + 1) % 1, (((m[1] + q * Math.sin(a)) % 1) + 1) % 1]; }); }
  return Array.from({ length: n }, () => Array.from({ length: d }, () => r()));
}
/** Births: sites at the start plus a steady random stream until time end. Sorted by time; a grid is filled in random order. */
export function births({ d, n0 = 0, rate = 0, end, seed = 1, kind = 'random' }) { const r = rng(seed), first = places(kind, n0, d, r).map((p) => ({ p, t: 0 })), times = []; if (rate > 0) for (let t = -Math.log(1 - r()) / rate; t < end; t -= Math.log(1 - r()) / rate) times.push(t); const later = places(kind, times.length, d, r); if (kind === 'even') for (let i = later.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [later[i], later[j]] = [later[j], later[i]]; } return [...first, ...times.map((t, i) => ({ p: later[i % Math.max(1, later.length)], t }))]; }
/** Nuclei as flat arrays, sorted by birth, and listed by the cells of a grid with K cells a side (K odd). */
function flat(list, d) {
  const n = list.length, c = [0, 1, 2].map((i) => Float64Array.from(list, (q) => (i < d ? q.p[i] : 0))), K = Math.max(1, 2 * Math.floor((n / 2) ** (1 / d) / 2) + 1), cell = (i) => { let k = 0; for (let e = d - 1; e >= 0; e--) k = k * K + Math.min(K - 1, Math.floor(c[e][i] * K)); return k; };
  const start = new Int32Array(K ** d + 1), order = new Int32Array(n); for (let i = 0; i < n; i++) start[cell(i) + 1]++; for (let k = 0; k < K ** d; k++) start[k + 1] += start[k]; const at = start.slice(); for (let i = 0; i < n; i++) order[at[cell(i)]++] = i;
  return { t: Float64Array.from(list, (q) => q.t), x: c[0], y: c[1], z: c[2], n, K, start, order };
}
const hit = { t: Infinity, who: -1 };
/** First arrival at (x, y, z) in a unit box that repeats itself, or (wrap = false) in a piece cut off at its edges. Searches the cells ring by ring and stops when no farther cell can be earlier. */
function first(f, x, y, z, d, g, m, wrap) {
  const { K } = f, inv = 1 / m, i0 = Math.min(K - 1, Math.floor(x * K)), j0 = d > 1 ? Math.min(K - 1, Math.floor(y * K)) : 0, k0 = d > 2 ? Math.min(K - 1, Math.floor(z * K)) : 0, far = wrap ? (K - 1) / 2 : K - 1; let best = Infinity, who = -1;
  for (let r = 0; r <= far; r++) {
    if (r > 1 && (m === 1 ? (r - 1) / (K * g) : ((r - 1) / (K * g)) ** inv) >= best) break;
    const rk = d > 2 ? r : 0, rj = d > 1 ? r : 0;
    for (let c = -rk; c <= rk; c++) { let k = k0 + c; if (k < 0 || k >= K) { if (!wrap) continue; k = (k + K) % K; } for (let b = -rj; b <= rj; b++) { let j = j0 + b; if (j < 0 || j >= K) { if (!wrap) continue; j = (j + K) % K; } const step = Math.abs(c) === r && d > 2 ? 1 : Math.abs(b) === r && d > 1 ? 1 : Math.max(1, 2 * r); for (let a = -r; a <= r; a += step) {
      let i = i0 + a; if (i < 0 || i >= K) { if (!wrap) continue; i = (i + K) % K; } const q = (k * K + j) * K + i;
      for (let o = f.start[q]; o < f.start[q + 1]; o++) { const e = f.order[o], t = f.t[e]; if (t >= best) break; let u = Math.abs(x - f.x[e]), s; if (wrap && u > 0.5) u = 1 - u; s = u * u; if (d > 1) { u = Math.abs(y - f.y[e]); if (wrap && u > 0.5) u = 1 - u; s += u * u; } if (d > 2) { u = Math.abs(z - f.z[e]); if (wrap && u > 0.5) u = 1 - u; s += u * u; } const w = Math.sqrt(s) / g, v = t + (m === 1 ? w : w ** inv); if (v < best) { best = v; who = e; } }
    } } }
  }
  hit.t = best; hit.who = who; return hit;
}
/** The births that really start a region: those that fall on ground which no earlier region has reached. */
export function settle(list, { d, g, m = 1, wrap = true }) {
  // at constant speed a birth on taken ground can never be ahead of the region it fell into, so all births can be asked at once
  if (m === 1) { const f = flat(list, d); return list.filter((_, i) => first(f, f.x[i], f.y[i], f.z[i], d, g, 1, wrap).who === i); }
  const X = [], Y = [], Z = [], S = [], gg = g * g, gap = (a) => { const u = Math.abs(a); return wrap && u > 0.5 ? 1 - u : u; };
  return list.filter(({ p, t }) => { const x = p[0], y = d > 1 ? p[1] : 0, z = d > 2 ? p[2] : 0; for (let j = 0; j < S.length; j++) if (gap(x - X[j]) ** 2 + gap(y - Y[j]) ** 2 + gap(z - Z[j]) ** 2 < gg * (t - S[j]) ** (2 * m)) return false; X.push(x); Y.push(y); Z.push(z); S.push(t); return true; });
}
/** Arrival times on an N×N raster of a flat cut (third coordinate 1/2 in three dimensions). */
export function cut(list, N, d, g, m = 1, wrap = true) { const f = flat(list, d), t = new Float64Array(N * N), who = new Int32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = first(f, (i + 0.5) / N, (j + 0.5) / N, 0.5, d, g, m, wrap); t[j * N + i] = a.t; who[j * N + i] = a.who; } return { t, who, N }; }
/** The film of 7.3 on an N×N raster. Time is counted in units of (I G² side)^(−1/3), `unit` per second, so that the pattern depends only on the number of grains. */
export function filmOf({ I, G }, N, seed) { const g = G / ALLOY.side, rate = I * ALLOY.side ** 2, unit = Math.cbrt(rate * g * g), speed = g / unit, births1 = rate / unit; if (!(unit > 0) || !(births1 > 1e-12)) return { ...cut([], N, 2, 1), unit: 0 }; // at time 2.6 a point is still free with the chance e^(−18); a window with few grains needs the time to cross it
  const end = births1 > 25 ? 2.6 : 6 / births1 + 1 / speed, all = births({ d: 2, rate: births1, end, seed }); return { ...cut(all, N, 2, speed), unit }; }
/** Time by which all but a millionth of the body is transformed, by the law; at most `top`. */
export const fullBy = (o, top) => { let t = 1; while (t < top && extended(o, t) < 14) t += 0.05; return Math.min(t, top); };
/** Sorted arrival times at N×N points of a sheet, one at a random place in each cell of a grid. */
export function scatter(list, N, g, seed, wrap = true) { const r = rng(seed + 90007), f = flat(list, 2), out = new Float64Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) out[j * N + i] = first(f, (i + r()) / N, (j + r()) / N, 0, 2, g, 1, wrap).t; return out.sort(); }
/** Sorted arrival times at n scattered points of the body. The points come from another random stream than the nuclei. */
export function probes(list, n, { d, g, m = 1, seed = 5 }) { const r = rng(seed + 50021), f = flat(list, d), out = new Float64Array(n); for (let i = 0; i < n; i++) out[i] = first(f, r(), r(), r(), d, g, m, true).t; return out.sort(); }
/** Share of the sorted times that lie at or before t. */
export function shareBy(sorted, t) { let lo = 0, hi = sorted.length; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] <= t) lo = m + 1; else hi = m; } return lo / sorted.length; }
export const avrami = (X) => Math.log(-Math.log(1 - X));
/** Slope of ln(−ln(1−X)) against ln t for X between lo and hi, at shares spaced evenly in ln(−ln(1−X)). */
export function slope(sorted, lo = 0.05, hi = 0.95, n = 40) { const pts = seq(avrami(lo), avrami(hi), n, (y) => [Math.log(sorted[clamp(Math.ceil((1 - Math.exp(-Math.exp(y))) * sorted.length) - 1, 0, sorted.length - 1)]), y]), mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length; let a = 0, b = 0; for (const [x, y] of pts) { a += (x - mx) * (y - my); b += (x - mx) ** 2; } return a / b; }
/** Largest distance between the measured share and 1 − exp(−extended). */
export function worstGap(sorted, ext) { let w = 0; const n = sorted.length; for (let i = 0; i < n; i += Math.max(1, Math.floor(n / 500))) { const y = 1 - Math.exp(-ext(sorted[i])); w = Math.max(w, Math.abs((i + 0.5) / n - y)); } return w; }
/** Kolmogorov 1937, eq. 7a with the exponent 3/4: grains per volume for steady births (a per volume and time) and speed c. */
export const GRAIN = (3 / PI) ** 0.25 * 0.9064024770554771;
/** Grains really formed in a unit box in 3D: births that fall on matrix still untransformed. */
export function countGrains(a, seed) {
  const end = ((3 * Math.log(1e4)) / (PI * a)) ** 0.25, list = births({ d: 3, rate: a, end, seed });
  return { kept: settle(list, { d: 3, g: 1 }), births: list.length, end };
}
/** Exponent of the pure processes: d dimensions, sites at the start (0) or steady births (1), radius ∝ age^m. */
export const PURE = [1, 2, 3].flatMap((d) => [0, 1].flatMap((b) => [1, 0.5].map((m) => ({ d, b, m, n: b + d * m }))));
