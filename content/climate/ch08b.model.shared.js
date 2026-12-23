// Models for CLIMATE 8.4 (oxygen isotopes), 8.5 (spectra of dated records) and 8.7 (the 100,000-year problem).
// Time runs in thousand years before present ("ka"); arrays indexed by age unless said otherwise.
import { CALORIC, CORE, JUNE, LR04, SEA, TILT } from './ch08b.data.shared.js';

const TAU = 2 * Math.PI;
const mean = (a) => { let s = 0; for (const x of a) s += x; return s / a.length; };
export const sd = (a) => { const m = mean(a); let s = 0; for (const x of a) s += (x - m) ** 2; return Math.sqrt(s / a.length); };
export const correlation = (a, b, n = Math.min(a.length, b.length)) => { let x = 0, y = 0; for (let i = 0; i < n; i++) { x += a[i]; y += b[i]; } x /= n; y /= n; let p = 0, q = 0, r = 0; for (let i = 0; i < n; i++) { p += (a[i] - x) ** 2; q += (b[i] - y) ** 2; r += (a[i] - x) * (b[i] - y); } return p > 0 && q > 0 ? r / Math.sqrt(p * q) : 0; };
/** Linear interpolation on increasing xs; the end values continue outside. */
export function interp(xs, ys) { let j = 0; return (x) => { const n = xs.length; if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1]; while (j > 0 && xs[j] > x) j--; while (xs[j + 1] < x) j++; return ys[j] + (ys[j + 1] - ys[j]) * (x - xs[j]) / (xs[j + 1] - xs[j]); }; }
export const OLDEST = 2000;
/** Zero mean and unit spread over the last million years. */
export const unit = (a, n = 1001) => { const b = a.slice(0, n), m = mean(b), s = sd(b); return Float64Array.from(a, (x) => (x - m) / s); };
/** Small seeded generator with normal deviates. */
export function noise(seed) { let a = (seed * 2654435761) >>> 0; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(TAU * u()); }

/* ── 8.4: two causes, one number ── */
export const DEPTH = 3682; // mean depth of the ocean (m)
export const PER_KELVIN = 0.25; // ‰ per °C, slope of T = 16.9 − 4.0 (δ_shell − δ_water + 0.27)
/** Rise of δ18O of sea water (‰) when `drop` metres of ocean become ice of isotopic value `ice` (‰, sea water = 0 at the start). */
export const oceanShift = (drop, ice) => (-ice * drop) / (DEPTH - drop);
export const shellShift = (drop, ice, cooling) => oceanShift(drop, ice) + PER_KELVIN * cooling;
export const temperatureOf = (shell, water) => 16.9 - 4 * (shell - water + 0.27);
/** Temperature (°C) from Mg/Ca in Uvigerina, Mg/Ca = 1 + 0.1 T, and the sea water value that then explains the shell. */
export const fromMagnesium = (mg) => (mg - 1) / 0.1;
export const waterOf = (shell, T) => shell + 0.27 - (16.9 - T) / 4;
/** Unpack a shell's anomaly: a share goes to ice at k ‰ per metre, the rest to temperature. */
export const unpack = (anomaly, share, k) => ({ level: (-share * anomaly) / k, warm: (-(1 - share) * anomaly) / PER_KELVIN });
export const stackAt = interp(LR04.age, LR04.d);
export const STACK = Float64Array.from({ length: 2501 }, (_, i) => stackAt(i)); // LR04 every kyr
export const TODAY = LR04.d[0];
/** Root-mean-square distance (m) between the unpacked sea level and the sea-level stack, 0–798 ka. */
export function levelMisfit(share, k, from = 0, to = SEA.m.length - 1) { let s = 0; for (let i = from; i <= to; i++) s += (unpack(STACK[i] - TODAY, share, k).level - SEA.m[i]) ** 2; return Math.sqrt(s / (to - from + 1)); }
/** Share of ice that fits the sea-level stack best at k ‰/m (least squares through today's value). */
export function bestShare(k, from = 0, to = SEA.m.length - 1) { let a = 0, b = 0; for (let i = from; i <= to; i++) { const x = -(STACK[i] - TODAY) / k; a += x * SEA.m[i]; b += x * x; } return a / b; }
/** Sea-water value of the core "today": mean of the samples younger than 11,000 years. */
export const coreToday = () => mean(CORE.filter((r) => r.age < 11 && r.d === r.d && r.mg === r.mg).map((r) => waterOf(r.d, fromMagnesium(r.mg))));
/** Modern deep water at the five sites of the temperature stack (Thomas and colleagues 2026, table 1: U1385, 607, 1123, 1208, 1094), the freezing point
 *  of sea water of salinity 35 at the surface, and the change from today at which the deep sea would freeze. `slack`: standard error of the five-site
 *  mean (0.50) joined with 0.06 ‰ on the shell difference (0.24 °C), rounded up to 0.1 °C. */
export const SITES_NOW = [3.3, 2.6, 1.3, 1.5, 0.5], DEEP_NOW = mean(SITES_NOW), FREEZES = -1.9, ICY = { change: FREEZES - DEEP_NOW, slack: 0.6 };
/** Is a change of the deep sea possible? 'yes', 'close' (inside the error of the freezing line) or 'no'. */
export const possible = (warm) => (warm < ICY.change - ICY.slack ? 'no' : warm < ICY.change + ICY.slack ? 'close' : 'yes');
/** The core's samples with both measurements, joined into bins of `width` kyr: age, shell, temperature, water, count. */
export function coreBins(width = 4, half = width / 2) {
  const both = CORE.filter((r) => r.d === r.d && r.mg === r.mg), out = [];
  for (let c = half; c < 800; c += width) { const g = both.filter((r) => r.age >= c - half && r.age < c + half); if (!g.length) continue; const d = mean(g.map((r) => r.d)), T = fromMagnesium(mean(g.map((r) => r.mg))); out.push({ age: c, d, T, w: waterOf(d, T), n: g.length }); }
  return out;
}

/* ── 8.5: spectra ── */
/** In-place radix-2 FFT. */
export function fft(re, im) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, cr = Math.cos(TAU / L), ci = -Math.sin(TAU / L); let wr = 1, wi = 0; for (let k = 0; k < h; k++) { for (let i = k; i < n; i += L) { const p = i + h, x = re[p] * wr - im[p] * wi, y = re[p] * wi + im[p] * wr; re[p] = re[i] - x; im[p] = im[i] - y; re[i] += x; im[i] += y; } const t = wr * cr - wi * ci; wi = wr * ci + wi * cr; wr = t; } }
}
export function detrend(y) { const n = y.length, m = mean(y), c = (n - 1) / 2; let p = 0, q = 0; for (let i = 0; i < n; i++) { p += (i - c) * (y[i] - m); q += (i - c) ** 2; } const b = p / q; return Float64Array.from(y, (x, i) => x - m - b * (i - c)); }
export const lagOne = (r) => { let a = 0, b = r[0] ** 2; for (let i = 1; i < r.length; i++) { a += r[i] * r[i - 1]; b += r[i] ** 2; } return a / b; };
/** 95% point of a mean of K squared pairs of normals (χ² with 2K degrees of freedom, divided by 2K). */
const CHI95 = { 1: 2.996, 5: 1.831 };
/** Spectrum of an even record. shape: 'plain' (cut-out piece), 'smooth' (Hann taper), 'five' (mean over five sine tapers).
 *  Returns f (cycles per kyr), p (share of variance per unit f), red and white 95% levels, and the lag-one correlation. */
export function spectrum(y, dt = 1, shape = 'five', fmax = 0.07, size = 8192) {
  const n = y.length, r = detrend(y); let v = 0; for (const x of r) v += x * x; v /= n; const s = v > 0 ? 1 / Math.sqrt(v) : 0, K = shape === 'five' ? 5 : 1, m = Math.floor(fmax * size * dt), p = new Float64Array(m + 1);
  for (let k = 1; k <= K; k++) {
    const re = new Float64Array(size), im = new Float64Array(size); let e = 0;
    for (let i = 0; i < n; i++) { const w = shape === 'plain' ? 1 : shape === 'smooth' ? Math.sin((Math.PI * (i + 1)) / (n + 1)) ** 2 : Math.sin((Math.PI * k * (i + 1)) / (n + 1)); re[i] = r[i] * s * w; e += w * w; }
    fft(re, im); for (let j = 0; j <= m; j++) p[j] += (2 * dt * (re[j] ** 2 + im[j] ** 2)) / (e * K);
  }
  const f = Float64Array.from(p, (_, j) => j / (size * dt)), rho = lagOne(r), red = Float64Array.from(f, (q) => (CHI95[K] * 2 * dt * (1 - rho * rho)) / (1 + rho * rho - 2 * rho * Math.cos(TAU * q * dt)));
  return { f, p, red, white: CHI95[K] * 2 * dt, rho, width: (shape === 'plain' ? 1 : shape === 'smooth' ? 2 : 6) / (n * dt) };
}
/** Largest value of p, or of p over a level, for periods between two limits. */
export function peak(S, short, long, level) { let best = -1, at = 0, j0 = 0; for (let j = 1; j < S.f.length; j++) { const q = 1 / S.f[j]; if (q < short || q > long) continue; const x = S.p[j] / (level ? (level.length ? level[j] : level) : 1); if (x > best) { best = x; at = q; j0 = j; } } return { ratio: best, period: at, inside: j0 > 0 && j0 < S.p.length - 1 && S.p[j0] >= S.p[j0 - 1] && S.p[j0] >= S.p[j0 + 1] }; }
export const BANDS = { 100: [80, 125], 41: [37, 45], 23: [21.5, 25.5], 19: [18, 20] };

/** A made record whose rhythms are known: 100, 41 and 23 kyr, plus a little noise with memory. n values, one per kyr. */
export const TRUE_LINES = [[100, 1, 0.6], [41, 0.8, 2.1], [23, 0.6, 4.0]];
export const trueSignal = (t) => TRUE_LINES.reduce((s, [P, a, ph]) => s + a * Math.cos((TAU * t) / P + ph), 0);
export function redNoise(n, rho, seed) { const r = noise(seed), e = Math.sqrt(1 - rho * rho), y = new Float64Array(n); y[0] = r(); for (let i = 1; i < n; i++) y[i] = rho * y[i - 1] + e * r(); return y; }
/** Error of the age scale (kyr), one value per kyr. wander: a smooth random error of standard deviation `size` that is
 *  nearly forgotten after 40 kyr; stretch: every age wrong by `size` per cent; mud: the sediment builds up `size` per cent faster and slower in step with a 100-kyr cycle. */
export function ageError(kind, size, n = 800, seed = 1) {
  if (kind === 'stretch') return Float64Array.from({ length: n }, (_, i) => (size / 100) * i);
  if (kind === 'mud') return Float64Array.from({ length: n }, (_, i) => ((size / 100) * 100 / TAU) * Math.sin((TAU * i) / 100));
  const r = noise(seed), pad = 60, raw = Float64Array.from({ length: n + 2 * pad }, r), out = new Float64Array(n), w = 15; let norm = 0; const g = []; for (let k = -pad; k <= pad; k++) { const q = Math.exp(-(k * k) / (2 * w * w)); g.push(q); norm += q * q; } norm = Math.sqrt(norm);
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k <= 2 * pad; k++) s += g[k] * raw[i + k]; out[i] = (size * s) / norm; }
  return out;
}
/** Bessel function J0 by its integral. */
export const besselJ0 = (x) => { let s = 0; for (let i = 0; i < 64; i++) s += Math.cos(x * Math.sin((Math.PI * (i + 0.5)) / 64)); return s / 64; };
/** Share of a rhythm's power left at its own period P: the law for each kind of error. */
export function kept(kind, size, P, n = 800) { if (kind === 'wander') return Math.exp(-(((TAU * size) / P) ** 2)); if (kind === 'mud') return besselJ0((size / 100) * 100 / P) ** 2; const x = (Math.PI * n * size) / 100 / P; return x === 0 ? 1 : (Math.sin(x) / x) ** 2; }
/** The same share measured: line strength at P of a pure rhythm read at wrong ages, averaged over several error histories. */
export function keptMeasured(errors, P) { let s = 0; for (const e of errors) { let c = 0, q = 0; for (let i = 0; i < e.length; i++) { const a = (TAU * e[i]) / P; c += Math.cos(a); q += Math.sin(a); } s += (c * c + q * q) / e.length ** 2; } return s / errors.length; }

/* Tuning. */
export const PIN = { m: 32.5, ka: 780 }; // Brunhes–Matuyama reversal at Site 1123: shipboard depth and age (Leg 181 Initial Reports, table T11)
const normal = (a) => { const m = mean(a), s = sd(a); return Float64Array.from(a, (x) => (x - m) / s); };
const STEP = 2, COUNT = 391, FINE = 4; // tuning works on 0, 2, …, 780 ka; the record itself is held FINE times finer, so that moving a date does not average neighbours
/** Record held every 0.5 kyr, normalised, trend removed; and its values every 2 kyr, moved to the ages given by `at` (default: where they are). */
const fineGrid = (xs, ys) => { const g = interp(xs, ys); return normal(detrend(Float64Array.from({ length: (COUNT - 1) * FINE + 1 }, (_, i) => g((STEP * i) / FINE)))); };
export const sampled = (fine, at = (t) => t) => normal(detrend(Float64Array.from({ length: COUNT }, (_, i) => { const q = Math.min(Math.max((at(STEP * i) * FINE) / STEP, 0), fine.length - 1), j = Math.min(Math.floor(q), fine.length - 2); return fine[j] + (fine[j + 1] - fine[j]) * (q - j); })));
/** Red noise held every 0.5 kyr whose 2-kyr values have lag-one correlation rho. */
export const fineNoise = (rho, seed) => redNoise((COUNT - 1) * FINE + 1, rho ** (1 / FINE), seed);
const good = CORE.filter((r) => r.d === r.d).sort((a, b) => a.m - b.m);
export const CORE_FINE = fineGrid(good.map((r) => (r.m * PIN.ka) / PIN.m), good.map((r) => r.d)), CORE_BY_DEPTH = sampled(CORE_FINE);
/** The curve to tune to: the simple ice model of LR04 (Imbrie form, T = 15 kyr, b = 0.6) driven by June sunlight. */
export const TARGET = (() => { const y = imbrie(JUNE, 15, 0.6); return normal(Float64Array.from({ length: COUNT }, (_, i) => y[STEP * i])); })();
/** Shift every sample by at most `most` kyr, without ever reversing order (between half and one-and-a-half times the first rate), so that the
 *  record matches the target as well as it can. The young end stays fixed. Takes the record held
 *  every 0.5 kyr; returns the shifts and the re-dated record every 2 kyr. */
export function tune(fine, most, target = TARGET) {
  const y = sampled(fine), M = Math.round(most), S = 2 * M + 1, n = y.length, g = (t) => { const q = Math.min(Math.max(t / STEP, 0), COUNT - 1), i = Math.min(Math.floor(q), COUNT - 2); return target[i] + (target[i + 1] - target[i]) * (q - i); };
  let old = new Float64Array(S).fill(-Infinity); old[M] = 0; const from = new Int8Array(n * S);
  for (let i = 1; i < n; i++) { const now = new Float64Array(S).fill(-Infinity); for (let s = 0; s < S; s++) { let best = -Infinity, b = 0; for (let d = -1; d <= 1; d++) { const q = s + d; if (q >= 0 && q < S && old[q] - 0.02 * d * d > best) { best = old[q] - 0.02 * d * d; b = d; } } if (best > -Infinity) { now[s] = best + y[i] * g(STEP * i + s - M); from[i * S + s] = b; } } old = now; }
  const shift = new Float64Array(n); let s = M; for (let i = n - 1; i > 0; i--) { shift[i] = s - M; s += from[i * S + s]; }
  const back = interp(Float64Array.from(shift, (q, i) => STEP * i + q), Float64Array.from(shift, (_, i) => STEP * i));
  return { shift, y: sampled(fine, back) };
}
/** A curve with no orbit in it: red noise with the memory of the target. The control for tuning. */
export const blindTarget = (seed) => sampled(fineNoise(lagOne(detrend(TARGET)), seed));
/** Many noise records with the memory of the core: how often does the power near 100, 41 and 23 kyr pass the 95% level untuned, tuned to the orbital target,
 *  and tuned to a curve without any orbit? r1: mean correlation with the orbital target after tuning. */
export function tunedNoise(most, rho, worlds = 40, first = 1000) {
  const hit = { before: [0, 0, 0], orbit: [0, 0, 0], blind: [0, 0, 0] }; let r1 = 0; const count = (k, q) => { const S = spectrum(q, STEP, 'smooth', 0.06, 2048); [100, 41, 23].forEach((P, i) => { if (peak(S, ...BANDS[P], S.red).ratio > 1) hit[k][i]++; }); };
  for (let w = 0; w < worlds; w++) { const f = fineNoise(rho, first + w), z = tune(f, most).y; count('before', sampled(f)); count('orbit', z); count('blind', tune(f, most, blindTarget(first + 5000 + w)).y); r1 += correlation(z, TARGET) / worlds; }
  return { ...hit, r1, worlds };
}

/* ── 8.7: models of the ice ages ── */
/** Ice that chases the sunlight with a lag: dy/dt = (1 ∓ b)(x − y)/T, slower (1 − b) while it grows. x is minus the normalised light. */
export function imbrie(light, T, b, start = OLDEST) { const x = unit(light), y = new Float64Array(start + 1); let v = 0; for (let k = start; k >= 0; k--) { for (let q = 0; q < 10; q++) { const x0 = -(k < start ? x[k + 1] + (x[k] - x[k + 1]) * (q + 0.5) / 10 : x[k]), d = x0 - v; v += (0.1 * (d > 0 ? 1 - b : 1 + b) * d) / T; } y[k] = v; } return y; }
/** Leloup & Paillard (2022): ice grows by dv/dt = −I/9 + 1/30, melts by −I/9 − v/12; melting starts when I + v > V0 (here only while I > 0) and ends when I < 0.
 *  `limit` is a number or a function of age. Returns ice v, the start ages of the meltings and the state. */
export function threshold(light, limit, start = OLDEST, v0 = 0.5) {
  const I = unit(light), v = new Float64Array(start + 1), melting = new Uint8Array(start + 1), ends = []; let y = v0, s = 0;
  for (let k = start; k >= 0; k--) { const V = typeof limit === 'function' ? limit(k) : limit; for (let q = 0; q < 10; q++) { const i = k < start ? I[k + 1] + (I[k] - I[k + 1]) * (q + 1) / 10 : I[k]; if (!s && i > 0 && i + y > V) { s = 1; ends.push(k + 1 - (q + 1) / 10); } else if (s && i < 0) s = 0; y = Math.max(0, y + 0.1 * (-i / 9 + (s ? -y / 12 : 1 / 30))); } v[k] = y; melting[k] = s; }
  return { v, ends, melting };
}
/** Huybers (2007): ice grows by 1 each kyr until it passes a·t + b − c·(normalised tilt), t < 0 in the past; then it falls to zero in 10 kyr. */
export function counting(a = 0.05, b = 126, c = 20, start = OLDEST, v0 = 0) { const o = unit(TILT, 2001), v = new Float64Array(start + 1), ends = []; let y = v0, left = 0, fall = 0; for (let k = start; k >= 0; k--) { if (left > 0) { y = Math.max(0, y - fall); left--; } else { y += 1; if (y >= -a * k + b - c * o[k]) { ends.push(k); fall = y / 10; left = 10; } } v[k] = y; } return { v, ends }; }
/** Saltzman & Maasch (1991) as printed by Crucifix (2013): ice x, CO₂ y, deep ocean z, one time unit 10 kyr; u is the pull of the sunlight. */
export function oscillator(u, start = OLDEST, from = [1, 1, 1]) { const F = unit(JUNE), o = new Float64Array(start + 1); let [x, y, z] = from; const h = 0.005; for (let k = start; k >= 0; k--) { for (let q = 0; q < 20; q++) { const dx = -x - y - 0.2 * z - u * F[k], dy = -z + 1.3 * y - 0.6 * y * y - y ** 3, dz = -2.5 * (x + z); x += h * dx; y += h * dy; z += h * dz; } o[k] = x; } return o; }
/** Two starting states (ice, CO₂, deep sea) for the clock, and the age since which two runs agree within `tol` (0: they still differ today). */
export const STARTS = { a: [1, 1, 1], b: [-1, 0, 0] };
export const sameSince = (p, q, tol = 0.1) => { let k = 0; while (k < p.length && Math.abs(p[k] - q[k]) < tol) k++; return k === 0 ? 0 : k - 1; };
/** Ages where a curve falls from high to low ice: middle of each large drop (from a peak to the next trough at least `depth` lower). */
export function drops(v, depth) { const out = []; let hi = v[v.length - 1], at = v.length - 1, lo = Infinity, la = at, down = false; for (let k = v.length - 1; k >= 0; k--) { if (!down) { if (v[k] >= hi) { hi = v[k]; at = k; } else if (hi - v[k] >= depth) { down = true; lo = v[k]; la = k; } } if (down) { if (v[k] <= lo) { lo = v[k]; la = k; } else if (v[k] - lo >= depth || k === 0) { const half = (hi + lo) / 2; let q = at; while (q > la && v[q] > half) q--; out.push(q); down = false; hi = v[k]; at = k; } } } if (down) { const half = (hi + lo) / 2; let q = at; while (q > la && v[q] > half) q--; if (out[out.length - 1] !== q) out.push(q); } return out; }
/** Local maxima of the sunlight between two ages: every local maximum. */
export const maxima = (a, from, to) => { const out = []; for (let k = Math.max(1, from); k <= Math.min(to, a.length - 2); k++) if (a[k] > a[k - 1] && a[k] >= a[k + 1]) out.push(k); return out; };
/** Share of the variance in four period bands (Hann window, periods under 600 kyr). */
export const SHARES = [[80, 130], [33, 55], [17, 27], [350, 460]];
export function shares(y) { const S = spectrum(y, 1, 'smooth', 0.12), t = [0, 0, 0, 0]; let all = 0; for (let j = 1; j < S.f.length; j++) { const P = 1 / S.f[j]; if (P > 600) continue; all += S.p[j]; SHARES.forEach(([a, b], i) => { if (P >= a && P <= b) t[i] += S.p[j]; }); } return t.map((x) => x / all); }
/** Terminations I to VII: ages (ka) from table 3 of Lisiecki & Raymo (2005). */
export const TERMINATIONS = [14, 130, 243, 337, 424, 533, 621];
/** Spectrogram: for each centre, the share of variance per unit of ln(period) in a sliding window. */
export function spectrogram(y, span, centres, periods) { return centres.map((c) => { const a = Math.round(c - span / 2), S = spectrum(y.slice(a, a + span + 1), 1, 'smooth', 0.08, 4096), df = S.f[1]; return Float64Array.from(periods, (P) => { const q = 1 / P / df, j = Math.floor(q), x = S.p[j] + (S.p[j + 1] - S.p[j]) * (q - j); return x / P; }); }); }
