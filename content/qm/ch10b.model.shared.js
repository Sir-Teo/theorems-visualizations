// Models for QM 10.5 (bunching), 10.6 (two-particle interference at a beam splitter) and 10.7 (spin and statistics). Pure functions; no drawing.
export const KINDS = ['labelled', 'bosons', 'fermions'];
export const SIGN = { labelled: 0, bosons: 1, fermions: -1 };
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n, i));
/** Small seeded generator (mulberry32), so that a run can be repeated from its length alone. */
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 10.5: two particles in a box of length 1, or one in each half of it ── */
const S2 = Math.SQRT2, PI = Math.PI;
export const PAIRS = { '12': [1, 2], '13': [1, 3], '23': [2, 3], '24': [2, 4], halves: null };
export function orbitals(key) {
  if (key === 'halves') return [(x) => (x < 0.5 ? 2 * Math.sin(2 * PI * x) : 0), (x) => (x > 0.5 ? -2 * Math.sin(2 * PI * x) : 0)];
  const [a, b] = PAIRS[key]; return [(x) => S2 * Math.sin(a * PI * x), (x) => S2 * Math.sin(b * PI * x)];
}
/** <a|x|b>, exact: zero when both orbitals have the same mirror symmetry, and when they never meet. */
export function crossing(key) { if (key === 'halves') return 0; const [a, b] = PAIRS[key]; if ((a + b) % 2 === 0) return 0; return (1 / (PI * PI)) * (((-1) ** (a - b) - 1) / (a - b) ** 2 - ((-1) ** (a + b) - 1) / (a + b) ** 2); }
const GRID = 400; // even: Simpson
const simpson = (f, a, b, n = GRID) => { if (b <= a) return 0; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
const tables = new Map();
/** Densities of the separation d = |x1 - x2| on 401 points: p = base + sign * swap. */
export function separation(key) {
  if (tables.has(key)) return tables.get(key);
  const [a, b] = orbitals(key), base = [], swap = [], d = seq(0, 1, GRID);
  for (const s of d) { // the integrands of the box are smooth; for the half boxes they have kinks at 1/2 and 1/2 - s, so the range is cut there
    const cuts = [0, 0.5, 0.5 - s, 1 - s].filter((q) => q >= 0 && q <= 1 - s).sort((x, y) => x - y), sum = (f) => { let t = 0; for (let i = 1; i < cuts.length; i++) t += simpson(f, cuts[i - 1], cuts[i], 36); return t; };
    base.push(sum((x) => (a(x) * b(x + s)) ** 2 + (a(x + s) * b(x)) ** 2)); swap.push(2 * sum((x) => a(x) * b(x) * a(x + s) * b(x + s)));
  }
  const t = { d, base, swap, of: (kind) => base.map((q, i) => Math.max(0, q + SIGN[kind] * swap[i])) }; tables.set(key, t); return t;
}
const over = (values, d, p) => { let s = 0; const n = values.length - 1; for (let i = 0; i <= n; i++) s += (p === 0 ? 1 : d[i] ** p) * values[i] * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); return s / (3 * n); };
/** The mean of d^p. For p < 1 the kink at zero is handled by integrating in u with d = u^2. */
export function moment(key, kind, p) {
  const t = separation(key); if (p >= 1 || p === 0) return over(t.of(kind), t.d, p);
  const v = t.of(kind), at = (s) => { const q = clamp(s, 0, 1) * GRID, i = Math.min(GRID - 1, Math.floor(q)); return v[i] + (q - i) * (v[i + 1] - v[i]); };
  return simpson((u) => 2 * u ** (2 * p + 1) * at(u * u), 0, 1, 800);
}
/** The power mean (mean of d^p)^(1/p): p = 1 the mean distance, p = 2 the root mean square. */
export const average = (key, kind, p) => moment(key, kind, p) ** (1 / p);
/** The first n measured pairs of one kind. Drawn as labelled pairs and kept or thrown away so that the wanted density is left. */
export function measured(key, kind, n, seed = 1) {
  const [a, b] = orbitals(key), r = random(seed * 97 + KINDS.indexOf(kind) * 13 + 5), top = key === 'halves' ? 4 : 2, out = new Float64Array(2 * n), draw = (f) => { for (;;) { const x = r(), q = f(x); if (r() * top < q * q) return x; } };
  for (let i = 0; i < n;) { const x = draw(a), y = draw(b), s = SIGN[kind]; if (s) { const p = (a(x) * b(y)) ** 2 + (a(y) * b(x)) ** 2; if (r() > (1 + (s * 2 * a(x) * b(x) * a(y) * b(y)) / p) / 2) continue; } const flip = r() < 0.5; out[2 * i] = flip ? y : x; out[2 * i + 1] = flip ? x : y; i++; }
  return out;
}
export function summary(pairs, n = pairs.length / 2) { let s = 0, q = 0; for (let i = 0; i < n; i++) { const d = Math.abs(pairs[2 * i] - pairs[2 * i + 1]); s += d; q += d * d; } const mean = s / n; return { n, mean, error: n > 1 ? Math.sqrt(Math.max(0, q / n - mean * mean) / (n - 1)) : NaN }; }

/* Two packets that meet. Only the distance r = x1 - x2 matters; units with hbar = m = 1, so H = -d²/dr² + push(r). */
export const FILM = { L: 26, N: 520, dt: 0.025, steps: 240, every: 4, r0: 10, k: 2, width: 1.5, reach: 0.4 };
/** Crank–Nicolson film of the amplitude in r. Returns the density at every fourth step and the mean energy of motion. */
export function meeting(kind, push, o = FILM) {
  const { L, N, dt, steps, every, r0, k, width, reach } = o, h = (2 * L) / N, n = N + 1, x = seq(-L, L, N), re = new Float64Array(n), im = new Float64Array(n), s = SIGN[kind];
  const lump = (q, dir) => { const g = Math.exp(-((q + dir * r0) ** 2) / (4 * width * width)); return [g * Math.cos(dir * k * q), g * Math.sin(dir * k * q)]; };
  for (let i = 1; i < N; i++) { const [a, b] = lump(x[i], 1), [c, d] = s ? lump(x[i], -1) : [0, 0]; re[i] = a + s * c; im[i] = b + s * d; }
  let norm = 0; for (let i = 0; i < n; i++) norm += (re[i] ** 2 + im[i] ** 2) * h; norm = Math.sqrt(norm); for (let i = 0; i < n; i++) { re[i] /= norm; im[i] /= norm; }
  const V = x.map((q) => push * Math.exp(-(q * q) / (2 * reach * reach))), off = -dt / (2 * h * h), frames = [], energy = [], pushed = [];
  const note = () => { const p = new Float64Array(n); let T = 0, U = 0, close = 0; for (let i = 0; i < n; i++) { p[i] = re[i] ** 2 + im[i] ** 2; U += p[i] * V[i] * h; if (i) T += ((re[i] - re[i - 1]) ** 2 + (im[i] - im[i - 1]) ** 2) / h; } frames.push(p); energy.push(T); pushed.push(U); };
  // (1 + i dt H/2) new = (1 - i dt H/2) old; off-diagonal entries i*off, diagonal 1 + i*D
  const D = V.map((q) => dt / (h * h) + (dt * q) / 2), cr = new Float64Array(n), ci = new Float64Array(n), mr = new Float64Array(n), mi = new Float64Array(n), br = new Float64Array(n), bi = new Float64Array(n);
  for (let i = 1; i < N; i++) { const wr = 1 + off * (i > 1 ? ci[i - 1] : 0), wi = D[i] - off * (i > 1 ? cr[i - 1] : 0), q = wr * wr + wi * wi; mr[i] = wr / q; mi[i] = -wi / q; cr[i] = -off * mi[i]; ci[i] = off * mr[i]; }
  note();
  for (let t = 1; t <= steps; t++) {
    for (let i = 1; i < N; i++) { const sr = re[i - 1] + re[i + 1], si = im[i - 1] + im[i + 1]; let a = re[i] + D[i] * im[i] + off * si, b = im[i] - D[i] * re[i] - off * sr; if (i > 1) { a += off * bi[i - 1]; b -= off * br[i - 1]; } br[i] = a * mr[i] - b * mi[i]; bi[i] = a * mi[i] + b * mr[i]; }
    re[N - 1] = br[N - 1]; im[N - 1] = bi[N - 1]; for (let i = N - 2; i > 0; i--) { re[i] = br[i] - (cr[i] * re[i + 1] - ci[i] * im[i + 1]); im[i] = bi[i] - (cr[i] * im[i + 1] + ci[i] * re[i + 1]); }
    if (t % every === 0) note();
  }
  return { x, h, frames, energy, pushed, time: seq(0, steps * dt, steps / every), low: Math.min(...energy) / energy[0] };
}

/* ── 10.6: one particle in each input of a lossless beam splitter that reflects the share R ── */
export const PORTS = ['both above', 'one each', 'both below'];
/** Chances of (2 above, one each, 2 below); same is |g|², the share in which the two are alike. */
export function splitter(kind, R, same = 1) { const T = 1 - R, s = SIGN[kind] * same, two = R * T * (1 + s); return [two, T * T + R * R - 2 * R * T * s, two]; }
/** Two classical waves of equal strength and random relative phase, slow detectors: coincidences as a share of those without interference. */
export const waves = (R, same = 1) => 1 - 2 * R * (1 - R) * same;
export const relative = (kind, R, same) => splitter(kind, R, same)[1] / (R * R + (1 - R) ** 2);
export const depth = (R) => (2 * R * (1 - R)) / (R * R + (1 - R) ** 2);
const C = 299792458, WAVELENGTH = 810e-9;
/** Angular width (rad/s, standard deviation of the intensity spectrum) of a Gaussian filter of the given full width in nm. */
export const spread = (nm) => (2 * PI * ((C * nm * 1e-9) / WAVELENGTH ** 2)) / (2 * Math.sqrt(2 * Math.log(2)));
export const alike = (fs, nm, angle = 0) => Math.exp(-((spread(nm) * fs * 1e-15) ** 2)) * Math.cos((angle * PI) / 180) ** 2;
export const dipWidth = (nm) => (2 * Math.sqrt(Math.log(2)) * 1e15) / spread(nm); // fs
export function fire(chances, n, seed = 3) { const r = random(seed), out = [0, 0, 0]; let last = -1; for (let i = 0; i < n; i++) { const u = r(); last = u < chances[0] ? 0 : u < chances[0] + chances[1] ? 1 : 2; out[last]++; } return { counts: out, last }; }

/* The measured dip as a clock: an exponential decay seen through a Gaussian pulse of width s. */
export function erfc(x) { const z = Math.abs(x), t = 1 / (1 + 0.5 * z), y = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : 2 - y; }
export function shape(t, s, life) { if (life === null) return Math.exp(-(t * t) / (2 * s * s)); const e = (s * s) / (2 * life * life) - t / life, u = (s / life - t / s) / S2; if (e > 600) return 0; return Math.min(1, 0.5 * Math.exp(e) * erfc(u)); }
/** Straight level plus depth × shape, by weighted least squares for given x0, s, life. */
export function linear(rows, x0, s, life) {
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
  for (const [t, y, e] of rows) { const w = 1 / (e * e), f = [1, t / 40, -shape(t - x0, s, life)]; for (let i = 0; i < 3; i++) { b[i] += w * f[i] * y; for (let j = 0; j < 3; j++) A[i][j] += w * f[i] * f[j]; } }
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const q = A[j][i] / A[i][i]; for (let k = i; k < 3; k++) A[j][k] -= q * A[i][k]; b[j] -= q * b[i]; }
  const c = [0, 0, 0]; for (let i = 2; i >= 0; i--) { let q = b[i]; for (let j = i + 1; j < 3; j++) q -= A[i][j] * c[j]; c[i] = q / A[i][i]; }
  let misfit = 0; const curve = (t) => c[0] + (c[1] * t) / 40 - c[2] * shape(t - x0, s, life); for (const [t, y, e] of rows) misfit += ((y - curve(t)) / e) ** 2;
  return { misfit, curve, level: c[0], size: c[2], x0, s, life };
}
/** Best curve for a given lifetime (null: a symmetric dip): the arrival x0 and the width s are searched, first on a grid, then finer. */
export function fitDip(rows, life) {
  let best = null; const from = life === null ? -2 : -4; const look = (x0, s) => { if (s < 0.1 || s > 8) return; const q = linear(rows, x0, s, life); if (q.size > 0 && (!best || q.misfit < best.misfit)) best = q; };
  for (let x0 = from; x0 <= 9; x0 += 1) for (const s of [0.3, 0.8, 1.6, 2.6, 4, 5.5]) look(x0, s);
  let a = 0.6, b = 0.6; for (let i = 0; i < 40; i++) { const { x0, s, misfit } = best; for (const [p, q] of [[a, 0], [-a, 0], [0, b], [0, -b], [a, b], [-a, -b], [a, -b], [-a, b]]) look(x0 + p, s + q); if (best.misfit >= misfit) { a /= 2; b /= 2; } if (a < 1e-3) break; }
  let low = 1; for (let t = -6; t < 14; t += 0.05) low = Math.min(low, 1 - best.size * shape(t - best.x0, best.s, life)); return { ...best, depth: 1 - low };
}
/** From a table of rows [lifetime, x0, s, misfit]: the best lifetime and the range in which the misfit, scaled so that the best fit counts one per free value, rises by at most 4 (about two standard errors). */
export function allowed(table, count) { const best = table.reduce((a, b) => (b[3] < a[3] ? b : a)), free = count - 6, scale = Math.max(1, best[3] / free), inside = table.filter((q) => (q[3] - best[3]) / scale <= 4); return { best: best[0], misfit: best[3], scale, free, low: inside[0][0], high: inside.at(-1)[0] }; }
/** How far a misfit lies from the best one, in standard errors: the root of its rise, after the same stretching of the errors. The range of allowed() ends at 2. */
export const away = (range, misfit) => Math.sqrt(Math.max(0, misfit - range.misfit) / range.scale);

/* ── 10.7: a pair turned about the axis through its middle, and the two field-theory tests ── */
/** Phase of the pair, in turns, after a turn by the angle (degrees); m1 and m2 are given doubled (whole numbers). */
export const turnPhase = (twice1, twice2, degrees) => { const q = (-(twice1 + twice2) * degrees) / 720; return q - Math.floor(q); };
/** Exact factor of the half turn as a power of i: exp(-i pi (m1+m2)). */
export const halfTurn = (twice1, twice2) => ['1', '−i', '−1', 'i'][(((twice1 + twice2) % 4) + 4) % 4];
export const levelsOf = (twiceJ) => seq(0, twiceJ, Math.max(1, twiceJ), (q) => twiceJ - 2 * Math.round(q)).slice(0, twiceJ + 1);

export function bessel0(x) { return simpson((q) => Math.cos(x * Math.sin(q)), 0, PI, 200) / PI; }
export function neumann0(x) { // Y0 for x > 0: the series below 8, the asymptotic form above
  if (x < 8) { let term = 1, h = 0, s = 0; const z = (x * x) / 4; for (let k = 1; k < 40; k++) { term *= -z / (k * k); h += 1 / k; s -= term * h; } let j = 1, t = 1; for (let k = 1; k < 40; k++) { t *= -z / (k * k); j += t; } return (2 / PI) * ((Math.log(x / 2) + 0.5772156649015329) * j + s); }
  const u = x - PI / 4, a = 1 - 9 / (128 * x * x), b = -1 / (8 * x) + 75 / (1024 * x ** 3); return Math.sqrt(2 / (PI * x)) * (Math.sin(u) * a + Math.cos(u) * b);
}
export function macdonald0(x) { return simpson((t) => Math.exp(-x * Math.cosh(t)), 0, Math.acosh(1 + 40 / x), 200); } // K0
/** Commutator over i (rule minus) or anticommutator (rule plus) of a free field of spin 0 at the origin and at (dx, dt), with one space dimension; distances in hbar/mc, times in hbar/mc². Two measurements, dx apart in space and dt in time. */
export function fieldPair(rule, dx, dt) {
  const gap = Math.abs(dx) - Math.abs(dt); // exact for the slider values, which are eighths
  if (gap === 0) return { place: 'cone', value: rule === 'minus' ? NaN : Infinity };
  const s = Math.sqrt(Math.abs(dx * dx - dt * dt)); if (gap > 0) return { place: 'apart', value: rule === 'minus' ? 0 : macdonald0(s) / PI };
  return { place: 'reach', value: rule === 'minus' ? (Math.sign(dt) * bessel0(s)) / 2 : -neumann0(s) / 2 };
}

/** Energies (in mc²) of the states a spin-½ field can hold, one spin direction, on a ring: momentum 0, 1, 2, 3 in steps of 0.8 mc. */
export const MOMENTA = [0, 1, 2, 3], quantum = (n) => Math.sqrt(1 + (0.8 * n) ** 2);
/** Replays the moves: capitals are particles, small letters the other kind. rule 'shut' allows one of each per state, 'open' any number. */
export function store(rule, moves) { const a = [0, 0, 0, 0], b = [0, 0, 0, 0], energy = [0]; let E = 0; for (const c of moves) { const n = 'ABCDabcd'.indexOf(c), kind = n < 4 ? a : b, i = n % 4; if (rule === 'shut' && kind[i]) { continue; } kind[i]++; E += (n < 4 || rule === 'shut' ? 1 : -1) * quantum(i); energy.push(E); } return { a, b, energy, total: E }; }
